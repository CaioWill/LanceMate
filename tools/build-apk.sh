#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."

android=${LANCE_ANDROID_BUILD_TOOLS:-../android-build/android-15}
platform=${LANCE_ANDROID_JAR:-../android.jar}
compiler=${LANCE_ECJ_JAR:-../stability/ecj.jar}
source_dir=android
keystore=${LANCE_KEYSTORE:-../lance-certo-aprender.p12}
key_password=${LANCE_KEY_PASSWORD_FILE:-../lance-certo-pass}
key_alias=${LANCE_KEY_ALIAS:-lance-certo-aprender}
profile=${1:-aprender}
repository=${LANCE_UPDATE_REPOSITORY:-}
# Explicit choice for signed Aprender artifacts; unsigned development remains the CI default.
distribution=${LANCE_DISTRIBUTION_PROFILE-development}
if [[ "$profile" == aprender && "${LANCE_UNSIGNED:-0}" != 1 && ! -v LANCE_DISTRIBUTION_PROFILE ]]; then
  echo 'Declare LANCE_DISTRIBUTION_PROFILE=private ou development para assinar Aprender.' >&2
  exit 2
fi
case "$distribution" in
  development) ;;
  private)
    if [[ "$profile" != aprender ]]; then
      echo 'Perfil privado exige Aprender.' >&2; exit 2
    fi ;;
  *) echo 'Perfil de distribuição inválido.' >&2; exit 2 ;;
esac
profile_validator=tools/android-distribution-profile.py
# Self-update stays off unless the repository is named explicitly; the validator checks it inside the APK.
export LANCE_UPDATE_REPOSITORY="$repository"
# The repository ships no server. Put your own in local/online.json (ignored by git) or set LANCE_ONLINE_CONFIG.
baseline=${LANCE_ONLINE_CONFIG:-app/raw/online.json}
[[ -v LANCE_ONLINE_CONFIG || ! -f local/online.json ]] || baseline=local/online.json

case "$profile" in
  aprender)
    expected_cert=95971c60af9288393dfaab957ab69c9e85b120990b254c80e051a7ca1be90fee
    version=$(python3 -c 'from xml.etree import ElementTree; print(ElementTree.parse("android/AndroidManifest.xml").getroot().attrib["{http://schemas.android.com/apk/res/android}versionName"])')
    file="LanceMate-v${version}.apk"
    ;;
  original)
    : "${LANCE_KEYSTORE:?Informe o caminho da chave original do aplicativo}"
    : "${LANCE_KEY_PASSWORD_FILE:?Informe o arquivo local com a senha da chave original}"
    : "${LANCE_KEY_ALIAS:?Informe o alias da chave original}"
    expected_cert=ce60af86dc0d79875d6b255d28f4663bcf15cc39f3930779f876989ecf5cd806
    file=Lance_Certo.apk
    ;;
  *) echo 'Uso: bash tools/build-apk.sh [aprender|original]' >&2; exit 2 ;;
esac

# The app that people download has the call and the Portuguese voices; without their programs both would vanish in silence.
if [[ -n "$repository" && "${LANCE_UNSIGNED:-0}" != 1 && "${LANCE_WITHOUT_NATIVE:-0}" != 1 ]]; then
  if [[ ! -f "${LANCE_CALL_PROGRAM:-}/libllama-server.so" || ! -f "${LANCE_VOICE_LIBRARY:-}/libsherpa-onnx-jni.so" ]]; then
    echo 'Faltam os programas da ligação (LANCE_CALL_PROGRAM) ou das vozes em português (LANCE_VOICE_LIBRARY). Para montar sem eles, use LANCE_WITHOUT_NATIVE=1.' >&2
    exit 2
  fi
fi

temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-apk.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
delivery=release
mkdir -p "$temp/classes" "$temp/dex" "$temp/assets" "$delivery"
cp app/index.html "$temp/assets/index.html"
cp -R app/core app/runtime app/raw app/collections "$temp/assets/"
cp "$baseline" "$temp/assets/raw/online.json"
cp -R legal "$temp/assets/legal"
python3 "$profile_validator" prepare "$distribution" "$profile" "$baseline" "$temp/assets/raw/online.json"
cp "$source_dir/AndroidManifest.xml" "$temp/AndroidManifest.xml"
if [[ "$profile" == original ]]; then
  sed -i 's/br.com.lancecerto.aprender/br.com.lancecerto.app/;s/android:label="LanceMate"/android:label="Lance Certo"/;s|@drawable/ic_lancemate|@drawable/ic_lance|;s|@style/LanceMateTheme|@android:style/Theme.Material.Light.NoActionBar|' "$temp/AndroidManifest.xml"
  python3 - "$temp/AndroidManifest.xml" <<'PY'
from pathlib import Path
import sys
from xml.etree import ElementTree as ET

manifest = Path(sys.argv[1])
android = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", android)
tree = ET.parse(manifest)
for activity in tree.findall("./application/activity"):
    for filters in activity.findall("intent-filter"):
        if any(data.get(f"{{{android}}}scheme") == "io.github.caiowill.lancemate" for data in filters.findall("data")):
            activity.remove(filters)
tree.write(manifest, encoding="unicode")
PY
fi

if [[ -n "$repository" ]]; then
  if [[ ! "$repository" =~ ^[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}$ ]]; then
    echo 'LANCE_UPDATE_REPOSITORY precisa ser o proprietário/repositório oficial.' >&2
    exit 2
  fi
  printf '%s\n' "$repository" > "$temp/assets/update-repository"
else
  sed -i '/android.permission.REQUEST_INSTALL_PACKAGES/d' "$temp/AndroidManifest.xml"
fi
python3 "$profile_validator" check "$distribution" "$profile" "$baseline" "$temp/assets/raw/online.json"
"$android/aapt2" compile --dir "$source_dir/res" -o "$temp/res.zip"
"$android/aapt2" link --manifest "$temp/AndroidManifest.xml" -I "$platform" \
  --java "$temp/generated" --custom-package br.com.lancecerto.app \
  -A "$temp/assets" -o "$temp/unsigned.apk" "$temp/res.zip"
sources=("$source_dir"/java/br/com/lancecerto/app/*.java "$source_dir"/java/com/k2fsa/sherpa/onnx/*.java "$temp/generated/br/com/lancecerto/app/R.java")
if command -v javac > /dev/null; then
  javac --release 8 -cp "$platform" -d "$temp/classes" "${sources[@]}"
else
  java -jar "$compiler" -8 -cp "$platform" -d "$temp/classes" "${sources[@]}"
fi
mapfile -t classes < <(find "$temp/classes" -name '*.class' | sort)
"$android/d8" --lib "$platform" --min-api 26 --output "$temp/dex" "${classes[@]}"
# Keep the ZIP entry independent of the build time and process umask.
TZ=UTC touch -t 198001010000.00 "$temp/dex/classes.dex"
chmod 0644 "$temp/dex/classes.dex"
TZ=UTC zip -Xqj "$temp/unsigned.apk" "$temp/dex/classes.dex"
# The call needs llama.cpp as a program of the app; Android only runs programs from its library folder. The Portuguese
# voices need the sherpa-onnx library. The other processors get an empty mark, so that the app still installs on them.
if [[ -n "${LANCE_CALL_PROGRAM:-}${LANCE_VOICE_LIBRARY:-}" ]]; then
  mkdir -p "$temp/apk/lib/arm64-v8a"
  if [[ -n "${LANCE_CALL_PROGRAM:-}" ]]; then cp "$LANCE_CALL_PROGRAM"/*.so "$temp/apk/lib/arm64-v8a/"; fi
  if [[ -n "${LANCE_VOICE_LIBRARY:-}" ]]; then cp "$LANCE_VOICE_LIBRARY/libsherpa-onnx-jni.so" "$temp/apk/lib/arm64-v8a/"; fi
  for abi in armeabi-v7a x86 x86_64; do mkdir -p "$temp/apk/lib/$abi"; printf 'sem ligacao\n' > "$temp/apk/lib/$abi/libsemligacao.so"; done
  find "$temp/apk" -exec env TZ=UTC touch -t 198001010000.00 {} +
  (cd "$temp/apk" && TZ=UTC zip -XqrD "$temp/unsigned.apk" lib)
fi
python3 "$profile_validator" apk "$distribution" "$profile" "$baseline" "$temp/unsigned.apk"
if [[ "${LANCE_UNSIGNED:-0}" == 1 ]]; then
  "$android/zipalign" -f 4 "$temp/unsigned.apk" "$delivery/Lance_Certo_unsigned.apk"
  python3 "$profile_validator" apk "$distribution" "$profile" "$baseline" "$delivery/Lance_Certo_unsigned.apk"
  "$android/aapt" dump badging "$delivery/Lance_Certo_unsigned.apk"
  exit 0
fi
"$android/zipalign" -f 4 "$temp/unsigned.apk" "$temp/aligned.apk"
python3 "$profile_validator" apk "$distribution" "$profile" "$baseline" "$temp/aligned.apk"
"$android/apksigner" sign --ks "$keystore" --ks-key-alias "$key_alias" --ks-pass "file:$key_password" \
  --v1-signing-enabled false --v4-signing-enabled false --out "$temp/signed.apk" "$temp/aligned.apk"
python3 "$profile_validator" apk "$distribution" "$profile" "$baseline" "$temp/signed.apk"
verify=$("$android/apksigner" verify --verbose --print-certs "$temp/signed.apk")
printf '%s\n' "$verify"
if [[ "$expected_cert" != auto ]] && ! grep -Fxq "Signer #1 certificate SHA-256 digest: $expected_cert" <<< "$verify"; then
  echo 'A chave informada não corresponde à assinatura do APK original.' >&2
  exit 1
fi
"$android/zipalign" -c 4 "$temp/signed.apk"
"$android/aapt" dump badging "$temp/signed.apk"
cmp <(unzip -p "$temp/signed.apk" assets/index.html) app/index.html
mv "$temp/signed.apk" "$delivery/$file"
cp app/index.html "$delivery/index.html"
