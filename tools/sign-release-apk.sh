#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail

if [[ $# != 4 ]]; then
  echo 'Uso: bash tools/sign-release-apk.sh APK_SEM_ASSINATURA proprietário/repo NOTAS.txt NOVO_DIRETÓRIO' >&2
  exit 2
fi

: "${LANCE_UPDATE_SEQUENCE:?Informe serial monotônico}"
: "${LANCE_UPDATE_ISSUED:?Informe emissão}"
: "${LANCE_UPDATE_EXPIRES:?Informe expiração}"
: "${LANCE_UPDATE_COMMIT:?Informe SHA da build}"
: "${LANCE_UPDATE_STATE:?Informe estado}"
[[ "$LANCE_UPDATE_STATE" == active ]]
apk=$(realpath "$1")
repository=$2
notes=$(realpath "$3")
delivery=$(realpath -m "$4")
android=${LANCE_ANDROID_BUILD_TOOLS:-../android-build/android-15}
key=${LANCE_KEYSTORE:?Informe o caminho da chave local}
password=${LANCE_KEY_PASSWORD_FILE:?Informe o arquivo local da senha}
alias=${LANCE_KEY_ALIAS:-lance-certo-aprender}
expected=95971c60af9288393dfaab957ab69c9e85b120990b254c80e051a7ca1be90fee

[[ ! -e "$delivery" && ! -L "$delivery" ]]
[[ "$repository" =~ ^[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}$ ]]
[[ "$(unzip -p "$apk" assets/update-repository)" == "$repository" ]]
"$android/zipalign" -c 4 "$apk"
package=$("$android/aapt" dump badging "$apk" | sed -n '1p')
[[ "$package" == "package: name='br.com.lancecerto.aprender' "* ]]
version=$(sed -n "s/^package: .*versionName='\([^']*\)'.*/\1/p" <<< "$package")
[[ "$version" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?(-beta[0-9]+)?$ ]]
channel=stable
if [[ "$version" == *-beta* ]]; then channel=beta; fi

stage=$(mktemp -d "$(dirname "$delivery")/lance-publish.XXXXXXXX")
trap 'rm -r -- "$stage"' EXIT
name="Lance_Certo_Aprender_${version}.apk"
"$android/apksigner" sign --ks "$key" --ks-key-alias "$alias" --ks-pass "file:$password" \
  --v1-signing-enabled false --v4-signing-enabled false --out "$stage/$name" "$apk"
verification=$("$android/apksigner" verify --print-certs "$stage/$name")
[[ "$verification" == *"Signer #1 certificate SHA-256 digest: $expected"* &&
   "$verification" != *"Signer #2 certificate"* ]]
bash "$(dirname "$0")/write-update-manifest.sh" "$stage/$name" "$repository" "$channel" "$notes" \
  > "$stage/Lance_Certo_Atualizacao.lcu"
(cd "$stage" && sha256sum "$name" > SHA256SUMS.txt)
mv -T "$stage" "$delivery"
trap - EXIT
