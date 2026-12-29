#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# As telas, até 3 por vez, sem encher a memória. O que falhar roda de novo sozinho no fim.
#   bash tools/test-browser-tres.sh PASTA tudo            todas as telas
#   bash tools/test-browser-tres.sh PASTA admin visual    grupos do tools/test-browser.sh, ou nomes de telas
# PASTA guarda um registro por tela e o resultado.txt. Chamar de novo com a mesma pasta e o mesmo código continua de onde parou.
# - Abaixo de LANCE_TEST_FREE_MB livres (4000), passa a uma por vez até o fim.
# - Uma trava só no computador (LANCE_TEST_LOCK): duas rodadas nunca correm juntas.
# - Para medir ou gravar sem ninguém atrapalhar: crie o arquivo da trava com ".pausa" no fim e apague depois. As telas que já começaram terminam;
#   nenhuma outra começa. Pausa esquecida há mais de LANCE_TEST_PAUSE_MIN minutos (60) não segura.
# - O que os navegadores guardam enquanto rodam vai para LANCE_TEST_TMP, no disco, e some no fim: em muitos Linux o /tmp ocupa a memória.
# Sai com 0 se tudo passou, mesmo que alguma só na segunda vez; com 1 se alguma falhou duas vezes.
set -uo pipefail
cd "$(dirname "$0")/.."
(($# >= 2)) || { sed -n '4,5p' "$0" | cut -c3- >&2; exit 2; }
folder=$1; shift
mkdir -p "$folder" && folder=$(cd "$folder" && pwd) || exit 2
run=${LANCE_TEST_RUN:-bash tools/test-browser.sh}
lock=${LANCE_TEST_LOCK:-$HOME/.cache/lancemate-testes.lock}; pause=$lock.pausa
free_floor=${LANCE_TEST_FREE_MB:-4000}; most=${LANCE_TEST_JOBS:-3}; pause_min=${LANCE_TEST_PAUSE_MIN:-60}
meminfo=${LANCE_TEST_MEMINFO:-/proc/meminfo}; result=$folder/resultado.txt
[[ "$most" =~ ^[1-3]$ ]] || { printf 'LANCE_TEST_JOBS vai de 1 a 3.\n' >&2; exit 2; }

known=$($run list) || exit 2
wanted=()
for name in "$@"; do
  case "$name" in
    tudo) mapfile -t -O "${#wanted[@]}" wanted <<<"$known";;
    jogo|dados|aprender|online|admin|visual|ingles) mapfile -t -O "${#wanted[@]}" wanted < <($run list "$name");;
    *) grep -qxF -- "$name" <<<"$known" || { printf 'Tela ou grupo desconhecido: %s\n' "$name" >&2; exit 2; }; wanted+=("$name");;
  esac
done
# Cada tela uma vez, e as de mais de 100 segundos primeiro, da mais longa para a mais curta: nenhuma fica sozinha no fim.
long="english-layout-browser english-tutor-all-browser device-tests-browser english-series-browser english-study-browser hostile-backup-browser hostile-english-browser appearance-layout-browser
  tutor-path-complete-browser board-flat-browser english-book-browser call-browser english-reading-browser position-studies-browser
  tournament-layout-browser journey-browser regression"
mapfile -t wanted < <(printf '%s\n' "${wanted[@]}" | awk -v long="$long" 'BEGIN{n=split(long,l," ");for(i=1;i<=n;i++)at[l[i]]=i} NF && !seen[$0]++ {print ($0 in at?at[$0]:999),$0}' | sort -s -n -k1,1 | cut -d' ' -f2)

mkdir -p "$(dirname "$lock")"; exec 9>"$lock"
flock -n 9 || { printf 'Outra rodada está em andamento. Esperando a vez.\n'; flock -w "${LANCE_TEST_WAIT:-600}" 9; } || { printf 'A outra rodada não terminou a tempo. Tente de novo mais tarde.\n' >&2; exit 75; }

scrap=${LANCE_TEST_TMP:-$HOME/.cache/lancemate-testes.tmp}; mkdir -p "$scrap" && scrap=$(mktemp -d "$scrap/rodada-XXXXXX") || exit 2
export TMPDIR=$scrap; trap 'rm -rf -- "$scrap"' EXIT

# O código testado: o commit e o que ainda não entrou nele. Mudou, começa do zero.
code=$( { git rev-parse HEAD; git diff HEAD; git ls-files -o --exclude-standard -z | xargs -0r sha256sum; } | sha256sum | cut -c1-16)
[[ -f "$folder/codigo" && "$(<"$folder/codigo")" == "$code" ]] || { : > "$result"; printf '%s\n' "$code" > "$folder/codigo"; }
touch "$result"

# Parar no meio leva junto o navegador e o servidor de cada tela que estava correndo, e nada mais.
fell() { local child; for child in $(pgrep -P "$1"); do fell "$child"; done; kill "$1" 2>/dev/null; }
stop() { local job; trap - INT TERM; for job in $(jobs -rp); do fell "$job"; done; wait; exit 130; }
trap stop INT TERM
now=$most; least=
memory() {
  local free; free=$(awk '/MemAvailable/{print int($2/1024)}' "$meminfo" 2>/dev/null)
  [[ -n "$free" ]] || return 0
  [[ -n "$least" ]] && ((free >= least)) || least=$free
  if ((free < free_floor && now > 1)); then now=1; printf 'Memória livre em %s MB: uma tela por vez até o fim.\n' "$free"; fi
}
paused() { [[ -e "$pause" && -n "$(find "$pause" -mmin "-$pause_min" 2>/dev/null)" ]]; }
running() { jobs -rp | wc -l; }
one() { # tela, vez
  local start=$SECONDS code=0
  $run um "$1" > "$folder/$1.$2.log" 2>&1 || code=$?
  printf '%s %s %s %ss\n' "$1" "$2" "$code" "$((SECONDS-start))" >> "$result"
  printf '%s %s %ss%s\n' "$([[ $code = 0 ]] && echo passou || echo FALHOU)" "$1" "$((SECONDS-start))" "$([[ $2 = 1 ]] || echo ' (de novo, sozinha)')"
}
passed() { grep -q "^$1 [12] 0 " "$result"; }
room() { # espera a vez: quantas podem correr agora
  local said=
  while memory; paused || (($(running) >= $1 || $(running) >= now)); do
    if paused && [[ -z "$said" ]]; then said=1; printf 'Pausa pedida: nenhuma tela nova começa.\n'; fi
    sleep "${LANCE_TEST_TICK:-1}"
  done
}
left() { local suite; for suite in "${wanted[@]}"; do passed "$suite" || printf '%s\n' "$suite"; done; }

began=$SECONDS; mapfile -t first < <(left)
printf '%s telas, %s já tinham passado neste código. Registros em %s\n' "${#wanted[@]}" "$((${#wanted[@]}-${#first[@]}))" "$folder"
for suite in "${first[@]}"; do
  room "$most"
  one "$suite" 1 9>&- &
  sleep "${LANCE_TEST_TICK:-1}"
done
room 1
mapfile -t again < <(left)
if ((${#again[@]})); then
  printf '\n%s para rodar de novo, uma por vez: %s\n' "${#again[@]}" "${again[*]}"
  for suite in "${again[@]}"; do room 1; one "$suite" 2 9>&- & wait $!; done
fi
wait

mapfile -t bad < <(left)
unsteady=(); for suite in "${wanted[@]}"; do ! passed "$suite" || ! grep -q "^$suite 1 [1-9]" "$result" || unsteady+=("$suite"); done
{
  printf '\nPassaram %s de %s em %s min. Menor memória livre: %s MB.\n' "$((${#wanted[@]}-${#bad[@]}))" "${#wanted[@]}" "$(((SECONDS-began+59)/60))" "${least:-?}"
  ((${#unsteady[@]}==0)) || { printf 'Só na segunda vez (oscilam, vale achar a causa):\n'; printf '  %s\n' "${unsteady[@]}"; }
  ((${#bad[@]}==0)) || { printf 'Falharam duas vezes:\n'; printf '  %s\n' "${bad[@]}"; }
} | tee "$folder/resumo.txt"
((${#bad[@]}==0))
