#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail

if [[ $# != 4 ]]; then
  echo 'Uso: bash tools/write-update-manifest.sh APK proprietário/repo stable NOTAS.txt' >&2
  exit 2
fi
apk=$(realpath "$1")
repository=$2
channel=$3
: "${LANCE_UPDATE_SEQUENCE:?Informe serial monotônico do canal}"
: "${LANCE_UPDATE_ISSUED:?Informe epoch UTC de emissão}"
: "${LANCE_UPDATE_EXPIRES:?Informe epoch UTC de expiração}"
: "${LANCE_UPDATE_COMMIT:?Informe SHA completo da build aprovada}"
: "${LANCE_UPDATE_STATE:?Informe active ou suspended}"
notes=$(realpath "$4")
[[ "$channel" == stable ]] || { echo 'O único canal é stable.' >&2; exit 2; }
cd "$(dirname "$0")/.."

android=${LANCE_ANDROID_BUILD_TOOLS:-../android-build/android-15}
compiler=${LANCE_ECJ_JAR:-../stability/ecj.jar}
keystore=${LANCE_KEYSTORE:?Informe o caminho da chave local}
password=${LANCE_KEY_PASSWORD_FILE:?Informe o arquivo local da senha}
alias=${LANCE_KEY_ALIAS:-lance-certo-aprender}

if [[ "$(unzip -p "$apk" assets/update-repository)" != "$repository" ]]; then
  echo 'O APK não foi compilado para o repositório informado.' >&2
  exit 1
fi
badging=$("$android/aapt" dump badging "$apk")
package=$(sed -n "s/^package: name='\([^']*\)'.*/\1/p" <<< "$badging")
code=$(sed -n "s/^package: .*versionCode='\([^']*\)'.*/\1/p" <<< "$badging")
name=$(sed -n "s/^package: .*versionName='\([^']*\)'.*/\1/p" <<< "$badging")
verified=$("$android/apksigner" verify --print-certs "$apk")
fingerprint=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' <<< "$verified")
[[ -n "$fingerprint" && "$verified" != *'Signer #2 certificate'* ]]

temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-update.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
sources=(android/java/br/com/lancecerto/app/UpdateManifest.java tools/java/WriteUpdateManifest.java)
if command -v javac > /dev/null; then
  javac --release 8 -d "$temp" "${sources[@]}"
else
  java -jar "$compiler" -8 -d "$temp" "${sources[@]}"
fi
java -cp "$temp" br.com.lancecerto.app.WriteUpdateManifest "$apk" "$repository" "$channel" "$package" \
  "$code" "$name" "$notes" "$keystore" "$password" "$alias" "$fingerprint" "$LANCE_UPDATE_SEQUENCE" "$LANCE_UPDATE_ISSUED" "$LANCE_UPDATE_EXPIRES" "$LANCE_UPDATE_COMMIT" "$LANCE_UPDATE_STATE"
