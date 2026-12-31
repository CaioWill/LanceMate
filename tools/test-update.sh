#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."
temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-update-test.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
sources=(android/java/br/com/lancecerto/app/UpdateManifest.java tests/java/UpdateManifestTest.java
  android/java/br/com/lancecerto/app/UpdateTransfer.java android/java/br/com/lancecerto/app/UpdateTiming.java tests/java/UpdatePolicyTest.java
  android/java/br/com/lancecerto/app/OnlinePolicy.java android/java/br/com/lancecerto/app/GoogleOAuthPolicy.java
  tests/java/OnlinePolicyTest.java
  android/java/br/com/lancecerto/app/LanPolicy.java tests/java/LanPolicyTest.java
  android/java/br/com/lancecerto/app/LanHouse.java tests/java/LanHouseTest.java
  android/java/br/com/lancecerto/app/BroadcastPolicy.java tests/java/BroadcastPolicyTest.java
  android/java/br/com/lancecerto/app/NoticePlan.java tests/java/NoticePlanTest.java
  android/java/br/com/lancecerto/app/AccountNotice.java tests/java/AccountNoticeTest.java
  android/java/br/com/lancecerto/app/ShareText.java tests/java/ShareTextTest.java
  android/java/br/com/lancecerto/app/OutsideSearch.java tests/java/OutsideSearchTest.java
  android/java/br/com/lancecerto/app/PackStore.java tests/java/PackStoreTest.java
  android/java/br/com/lancecerto/app/WebViewVersion.java tests/java/WebViewVersionTest.java
  android/java/br/com/lancecerto/app/AdminMoney.java tests/java/AdminMoneyTest.java
  android/java/br/com/lancecerto/app/AdminPlan.java tests/java/AdminPlanTest.java
  android/java/br/com/lancecerto/app/BoardPlan.java tests/java/BoardPlanTest.java
  android/java/br/com/lancecerto/app/DaysPlan.java tests/java/DaysPlanTest.java
  android/java/br/com/lancecerto/app/CallPlan.java tests/java/CallPlanTest.java
  android/java/br/com/lancecerto/app/CallRoute.java tests/java/CallRouteTest.java)
if command -v javac > /dev/null; then
  javac -encoding UTF-8 --release 8 -d "$temp" "${sources[@]}"
else
  java -jar "${LANCE_ECJ_JAR:-../stability/ecj.jar}" -8 -d "$temp" "${sources[@]}"
fi
java -cp "$temp" br.com.lancecerto.app.UpdateManifestTest "$@"
java -cp "$temp" br.com.lancecerto.app.UpdatePolicyTest

java -cp "$temp" br.com.lancecerto.app.OnlinePolicyTest
java -cp "$temp" br.com.lancecerto.app.LanPolicyTest
java -cp "$temp" br.com.lancecerto.app.LanHouseTest
java -cp "$temp" br.com.lancecerto.app.BroadcastPolicyTest
java -cp "$temp" br.com.lancecerto.app.NoticePlanTest
java -cp "$temp" br.com.lancecerto.app.AccountNoticeTest
java -cp "$temp" br.com.lancecerto.app.ShareTextTest
java -cp "$temp" br.com.lancecerto.app.OutsideSearchTest
java -cp "$temp" br.com.lancecerto.app.PackStoreTest
java -cp "$temp" br.com.lancecerto.app.WebViewVersionTest
java -cp "$temp" br.com.lancecerto.app.CallRouteTest
java -cp "$temp" br.com.lancecerto.app.DaysPlanTest
java -cp "$temp" br.com.lancecerto.app.AdminPlanTest
java -cp "$temp" br.com.lancecerto.app.CallPlanTest
java -cp "$temp" br.com.lancecerto.app.AdminMoneyTest
java -cp "$temp" br.com.lancecerto.app.BoardPlanTest
