#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail

sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}
if [[ ! -r "$sdk/platforms/android-35/android.jar" || ! -x "$sdk/build-tools/35.0.0/apksigner" ]]; then
  tools_dir=$(mktemp -d)
  trap 'rm -r -- "$tools_dir"' EXIT
  curl --fail --silent --show-error --location --retry 2 \
    https://dl.google.com/android/repository/commandlinetools-linux-15859902_latest.zip -o "$tools_dir/tools.zip"
  printf '%s  %s\n' '4e4c464f145a7512b57d088ac6c278c03c9eea610886b35a5e0804e74eedf583' "$tools_dir/tools.zip" | sha256sum -c
  unzip -q "$tools_dir/tools.zip" -d "$tools_dir"
  sdk="$RUNNER_TEMP/lance-android-sdk"
  mkdir -p "$sdk"
  manager="$tools_dir/cmdline-tools/bin/sdkmanager"
  (yes || true) | "$manager" --sdk_root="$sdk" --licenses >/dev/null
  "$manager" --sdk_root="$sdk" 'platforms;android-35' 'build-tools;35.0.0'
fi
printf 'LANCE_ANDROID_JAR=%s/platforms/android-35/android.jar\nLANCE_ANDROID_BUILD_TOOLS=%s/build-tools/35.0.0\n' \
  "$sdk" "$sdk" >> "$GITHUB_ENV"
