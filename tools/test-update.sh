#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."
temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-update-test.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
sources=(android/java/br/com/lancecerto/app/UpdateManifest.java tests/java/UpdateManifestTest.java
  android/java/br/com/lancecerto/app/UpdateTransfer.java tests/java/UpdatePolicyTest.java
  android/java/br/com/lancecerto/app/OnlinePolicy.java android/java/br/com/lancecerto/app/GoogleOAuthPolicy.java
  tests/java/OnlinePolicyTest.java)
if command -v javac > /dev/null; then
  javac --release 8 -d "$temp" "${sources[@]}"
else
  java -jar "${LANCE_ECJ_JAR:-../stability/ecj.jar}" -8 -d "$temp" "${sources[@]}"
fi
java -cp "$temp" br.com.lancecerto.app.UpdateManifestTest "$@"
java -cp "$temp" br.com.lancecerto.app.UpdatePolicyTest

java -cp "$temp" br.com.lancecerto.app.OnlinePolicyTest
