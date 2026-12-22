#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."

android=${LANCE_ANDROID_BUILD_TOOLS:-../android-build/android-15}
platform=${LANCE_ANDROID_JAR:-../android.jar}
compiler=${LANCE_ECJ_JAR:-../stability/ecj.jar}
keystore=${LANCE_KEYSTORE:-../lance-certo-aprender.p12}
key_password=${LANCE_KEY_PASSWORD_FILE:-../lance-certo-pass}
key_alias=${LANCE_KEY_ALIAS:-lance-certo-aprender}
expected_cert=95971c60af9288393dfaab957ab69c9e85b120990b254c80e051a7ca1be90fee

temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-startup-test.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
mkdir -p "$temp/classes" "$temp/dex" release
source_file=android/tests/br/com/lancecerto/test/StartupCheck.java
if command -v javac >/dev/null; then
  javac --release 8 -cp "$platform" -d "$temp/classes" "$source_file"
else
  java -jar "$compiler" -8 -cp "$platform" -d "$temp/classes" "$source_file"
fi
mapfile -t classes < <(find "$temp/classes" -name '*.class' | sort)
"$android/d8" --lib "$platform" --min-api 26 --output "$temp/dex" "${classes[@]}"
"$android/aapt2" link --manifest android/tests/AndroidManifest.xml -I "$platform" -o "$temp/test.apk"
zip -qj "$temp/test.apk" "$temp/dex/classes.dex"
"$android/zipalign" -f 4 "$temp/test.apk" "$temp/aligned.apk"
"$android/apksigner" sign --ks "$keystore" --ks-key-alias "$key_alias" \
  --ks-pass "file:$key_password" --v1-signing-enabled false --v4-signing-enabled false \
  --out "$temp/signed.apk" "$temp/aligned.apk"
verification=$("$android/apksigner" verify --print-certs "$temp/signed.apk")
if ! grep -Fxq "Signer #1 certificate SHA-256 digest: $expected_cert" <<< "$verification"; then
  echo 'O verificador precisa do mesmo certificado da edição Aprender.' >&2
  exit 1
fi
mv "$temp/signed.apk" release/startup-check.apk
