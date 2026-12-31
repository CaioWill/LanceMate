#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."

# Explicit inventory: each browser suite must belong to exactly one group.
jogo=(regression features match-options-browser title-center-browser chess-clock-browser premove-browser quick-play-browser quick-play-clear-browser screens-browser chess-audit-browser hostile-input-browser hostile-backup-browser board-squares-layout-browser)
dados=(history-store-browser history-pagination-browser backup-browser backup-return-browser pgn-round-trip-browser typed-text-browser restore-recovery-browser session-persistence-browser notifications-browser notices-background-browser update-notice-browser share-browser)
aprender=(curriculum-browser calculation-browser notebook-browser study-file-browser tutor-browser diagnostic-browser training-application-browser collections-browser puzzle-alternatives position-studies-browser guide-browser lessons-browser games-browser books-browser tutor-path-browser tutor-path-complete-browser auto-analysis-browser review-layout-browser review-v4-browser after-match-browser play-again-browser tutor-student-browser)
online=(welcome-browser account-study-browser system-font-browser system-font-english-browser player-profile-browser achievements-browser recognition-v4-browser achievements-device-browser study-days-browser study-day-notice-browser home-widgets-browser achievements-sync-browser achievement-levels-browser achievements-study-browser online-games-browser open-match-browser screen-awake-browser rooms-browser room-calls-browser room-return-browser rewards-browser google-account-browser google-window-browser new-account-browser account-entry-browser password-recovery-browser email-code-browser simultaneous-browser social-browser social-calls-browser contributions-browser sync-browser english-sync-browser sync-course-browser account-sync-browser account-arrival-browser account-sync-devices-browser vault-devices-browser big-saved-browser study-browser lan-browser lan-app-browser broadcast-catalog-browser broadcast-spectator-browser broadcast-stream-browser broadcast-players-browser community-votes-browser three-stories-browser simul-return-browser)
admin=(admin-browser admin-welcome-browser app-faults-browser content-report-browser mobile-admin-browser player-measures-browser device-tests-browser)
visual=(board-drag-browser board-card-browser review-return-browser side-bars-browser site-install-browser text-size-browser no-pinch-browser board-flat-browser account-return-browser settings-pages-browser achievement-layout-browser appearance-layout-browser layout-panels-browser arena-layout-browser arena-return-browser arena-session-layout-browser arena-setup-layout-browser auth-layout-browser board-accessibility-browser capacity-layout-browser compact-shell-browser curriculum-layout-browser diagnostic-layout-browser endgames-layout-browser fen-editor-layout-browser global-list-geometry-browser touch-press-browser global-navigation-browser history-layout-browser journey-browser focus-line-browser menu-speed-browser window-back-browser support-browser support-thanks-browser library-geometry-browser lobby-layout-browser local-game-layout-browser nav-style-browser lesson-foot-browser own-look-browser network-game-layout-browser notebook-layout-browser openings-layout-browser physical-clock-layout-browser clock-log-browser setup-side-browser window-outside-browser online-setup-browser board-build-browser screen-edges-browser play-hub-layout-browser profile-layout-browser puzzle-layout-browser reading-layout-browser settings-layout-browser simul-layout-browser social-layout-browser tournament-layout-browser help-browser app-windows-browser)
ingles=(english-plan-browser english-context-browser english-expressions-browser english-passages-browser english-ink-browser english-rotation-browser english-tutor-all-browser courses-browser one-app-browser hostile-english-browser device-voice-browser voices-browser voices-pt-browser packs-browser site-update-browser call-browser english-browser english-coach-browser english-b2-browser english-layout-browser english-symmetry-browser english-report-browser english-report-send-browser english-audit-browser english-touch-browser english-listen-browser english-reading-browser english-explore-browser english-book-browser english-series-browser english-study-browser english-speech-browser english-path-browser english-more-browser english-sets-browser english-decks-browser english-sound-browser english-look-browser)
all=("${jogo[@]}" "${dados[@]}" "${aprender[@]}" "${online[@]}" "${admin[@]}" "${visual[@]}" "${ingles[@]}")
# Fail on omitted/duplicate/missing browser suite, including future additions.
inventory=$(printf '%s\n' "${all[@]}" | sort)
expected=$( { for f in tests/*-browser.cjs; do basename "$f" .cjs; done; printf '%s\n' regression features puzzle-alternatives; } | sort)
if [[ "$inventory" != "$expected" ]]; then
  diff -u <(printf '%s\n' "$expected") <(printf '%s\n' "$inventory") || true
  printf 'Inventário de suítes divergente.\n' >&2; exit 1
fi
case "${1:-}" in
  jogo) tests=("${jogo[@]}");;
  dados) tests=("${dados[@]}");;
  aprender) tests=("${aprender[@]}");;
  online) tests=("${online[@]}");;
  admin) tests=("${admin[@]}");;
  visual) tests=("${visual[@]}");;
  ingles) tests=("${ingles[@]}");;
  list)
    declare -n group=all; case "${2:-}" in jogo|dados|aprender|online|admin|visual|ingles) declare -n group="$2";; esac
    printf '%s\n' "${group[@]}"; exit 0;;
  # One suite by name, with the same limits and checks as in its group. tools/test-browser-tres.sh uses it.
  um) tests=("${2:-}"); grep -qxF -- "${2:-}" <<<"$inventory" || { printf 'Suíte desconhecida: %s\n' "${2:-}" >&2; exit 2; };;
  *) printf 'Uso: bash tools/test-browser.sh {jogo|dados|aprender|online|admin|visual|ingles|list [grupo]|um nome}\n' >&2; exit 2;;
esac

# Mandatory accessibility dependency, even when a suite has a legacy optional branch.
if [[ -z "${LANCE_AXE_SOURCE:-}" ]]; then
  LANCE_AXE_SOURCE=$(node -p 'require.resolve("axe-core/axe.min.js")')
fi
if [[ ! -s "$LANCE_AXE_SOURCE" ]]; then
  printf 'axe-core indisponível: %s\n' "$LANCE_AXE_SOURCE" >&2; exit 1
fi
export LANCE_AXE_SOURCE

# Port zero lets the kernel choose a free loopback port, including on local runners.
server_log=$(mktemp)
suite_log=$(mktemp)
python3 -u tools/ci-fixture-server.py > "$server_log" 2>&1 &
server_pid=$!

cleanup() {
  local result=$?
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  if ((result != 0)); then tail -15 "$server_log" >&2; fi
  rm -f -- "$server_log" "$suite_log"
}
trap cleanup EXIT

port=
for ((attempt=0;attempt<100;attempt++)); do
  port=$(sed -n 's/^Serving HTTP on 127\.0\.0\.1 port \([0-9]\+\).*/\1/p' "$server_log")
  if [[ -n "$port" ]]; then break; fi
  if ! kill -0 "$server_pid" 2>/dev/null; then break; fi
  sleep .1
done
if [[ -z "$port" ]]; then
  printf 'Servidor HTTP local indisponível.\n' >&2
  exit 1
fi
export LANCE_TEST_URL="http://127.0.0.1:$port/"
export LANCE_TEST_LAN_IP=127.0.0.1
export LANCE_SKIP_LICHESS="${LANCE_SKIP_LICHESS:-1}"

failed=()
for test in "${tests[@]}"; do
  printf '\nIniciando %s\n' "$test"
  start=$SECONDS
  # Larger complete matrices need a bounded but realistic per-suite ceiling.
  limit=240
  case "$test" in device-tests-browser|*layout-browser|english-symmetry-browser|account-return-browser|global-list-geometry-browser|library-geometry-browser|journey-browser|english-series-browser|english-study-browser|english-book-browser|english-touch-browser|english-tutor-all-browser) limit=480;; hostile-*-browser) limit=1200;; esac
  [[ "$test" != english-layout-browser ]] || limit=3600
  [[ "$test" != english-tutor-all-browser ]] || limit=1200 # 58 units, day by day, through the screen
  [[ "$test" != vault-devices-browser ]] || limit=900 # a student with years of course, an old version beside the new one, and waits for silence
  [[ "$test" != account-sync-devices-browser ]] || limit=1200 # eleven stories with two devices, and one of them waits for the clock
  if timeout --kill-after=5s "${limit}s" node "tests/$test.cjs" 2>&1 | tee "$suite_log"; then
    # Every optional axe path must emit its entire expected matrix.
    expected_axe=0
    case "$test" in
      account-return-browser|reading-layout-browser) expected_axe=36;;
      board-accessibility-browser) expected_axe=2;;
      nav-style-browser) expected_axe=22;;
      appearance-layout-browser) expected_axe=216;;
      history-layout-browser) expected_axe=180;;
      profile-layout-browser) expected_axe=144;;
      achievement-layout-browser) expected_axe=252;;
      auth-layout-browser|settings-layout-browser) expected_axe=324;;
      capacity-layout-browser) expected_axe=72;;
      social-layout-browser) expected_axe=576;;
      english-layout-browser) expected_axe=1881;;
    esac
    # The other suites that use axe fail by themselves on a violation and print no matrix.
    if ((expected_axe)) || grep -q 'PASS axe' "tests/$test.cjs"; then
      actual_axe=$(grep -c '^PASS axe' "$suite_log" || true)
      if ((expected_axe==0 || actual_axe!=expected_axe)); then
        printf 'axe-core incompleto em %s: %s/%s\n' "$test" "$actual_axe" "$expected_axe" >&2; failed+=("$test"); continue
      fi
      printf 'axe-core %s: %s/%s\n' "$test" "$actual_axe" "$expected_axe"
    fi
    printf '%s passou em %ss\n' "$test" "$((SECONDS-start))"
  else
    result=$?
    printf '%s falhou após %ss, código %s\n' "$test" "$((SECONDS-start))" "$result" >&2
    failed+=("$test")
  fi
done
# Every suite runs, so one failure never hides the next one.
if ((${#failed[@]})); then
  printf '\nSuítes com falha (%s): %s\n' "${#failed[@]}" "${failed[*]}" >&2; exit 1
fi
