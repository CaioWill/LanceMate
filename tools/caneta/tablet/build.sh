#!/bin/bash
# SPDX-License-Identifier: AGPL-3.0-only
# APK exclusivamente local, chave de laboratório. Nenhum acesso à assinatura do app.
set -eu
src=$(cd "$(dirname "$0")" && pwd)
jar=$ANDROID_HOME/platforms/android-35/android.jar
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/build-tools/35.0.0:$PATH
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir "$out/assets" "$out/classes"
cp "$1" "$out/assets/caneta.html"
cp "$src"/{AndroidManifest.xml,Pauta.java} "$out/"
if test "${QA_ONLY:-}" = yes; then
  sed -i 's/caneta.lab142/caneta.lab142qa/g;s/Caneta 142/Caneta QA/g' "$out"/{AndroidManifest.xml,Pauta.java}
  sed -i '/web=new InkView/i\        WebView.setWebContentsDebuggingEnabled(true);' "$out/Pauta.java"
fi
javac -source 8 -target 8 -encoding UTF-8 -cp "$jar" -d "$out/classes" "$out/Pauta.java"
d8 --lib "$jar" --min-api 26 --output "$out" $(find "$out/classes" -name '*.class')
aapt2 link -I "$jar" --manifest "$out/AndroidManifest.xml" -A "$out/assets" -o "$out/base.apk"
(cd "$out";zip -q base.apk classes.dex)
zipalign -f 4 "$out/base.apk" "$out/aligned.apk"
if ! test -f lab142.jks; then
  keytool -genkeypair -alias lab -keystore lab142.jks -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 365 -dname CN=Laboratorio
fi
apksigner sign --ks lab142.jks --ks-pass pass:android --out "$2" "$out/aligned.apk"
apksigner verify "$2"
aapt dump badging "$2" |head -3
