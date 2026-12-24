// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Writes app/raw/test-areas.json: which areas of the app changed since a version, so the test by area
// comes already marked. Run before a release: node tools/build-test-areas.cjs [tag or commit]
const {execFileSync}=require("node:child_process");
const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
// First match wins. Every script of app/core has a line here; tests/device-tests.cjs checks it.
const MAP=[
  [/^app\/(core|raw)\/(english|course)/,["english"]],
  [/^app\/core\/call|^android\/java\/.*\/CallBrain/,["english"]],
  [/^app\/core\/(app-shell|help|packs)|^android\/java\/.*\/(AppPacks|PackStore|EnglishVoice)/,["english","look"]],
  [/^app\/core\/device-voice/,["english","learn"]],
  [/^app\/core\/(maia|engines)/,["engines"]],
  [/^app\/runtime\//,["engines"]],
  [/^app\/core\/tutor|^app\/core\/diagnostic|^app\/raw\/(tutor|diagnostic)/,["tutor"]],
  [/^app\/core\/(puzzle|lessons|curriculum|guide|books|games|opening-guides|position-studies|collections|repertoire|notebook|study|learning-home|progress|shared-study|content-report|report-send)/,["learn"]],
  [/^app\/raw\/(book|curriculum|lessons|endings|endgame|games|opening|openings|puzzles|position-studies|collections|content-index)/,["learn"]],
  [/^app\/core\/(arena|tournaments|chess-clock|play-home|open-match|screen-awake|quick-play|premove|rooms|my-measures|room-realtime|lan|broadcast)/,["games"]],
  [/^app\/core\/(history|online-games|player-profile|recognition|achievements)/,["analysis"]],
  [/^app\/raw\/(achievement|recognition)/,["analysis"]],
  [/^app\/core\/(data|sync)/,["data"]],
  [/^app\/core\/(account|android-online|auth|google|identity|password|social|player-find|contributions|welcome|mobile-admin|admin-panel|capacity)/,["account"]],
  [/^app\/core\/notifications|^android\/java\/.*\/(Notif|Notice)/,["notices"]],
  [/^android\/java\/.*\/(AndroidUpdates|UpdateCheck)|^app\/sw\.js|^desktop\/update/,["update"]],
  [/^app\/core\/(navigation|prototype-tokens|layout|screens|seasonal|own-look|i18n)|^app\/raw\/(atelier|geometrico|seasonal|nunito|dejavu|lancemate)/,["look"]],
  [/^app\/core\/(focus-view|touch-press|context-navigation|move-refusal|main-screens)/,["touch","look"]],
  [/^app\/core\/board-editor/,["board"]],
  [/^app\/core\/(test-area|device-test|app-faults)/,["files"]],
  [/^app\/index\.html/,["files","board","look","touch"]],
  [/^android\//,["files"]],
  [/^app\//,["files"]]
];
const areasOf=file=>MAP.find(([pattern])=>pattern.test(file))?.[1]??[];
module.exports={areasOf,MAP};
if(require.main===module){
  const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
  const since=process.argv[2]||git("describe","--tags","--abbrev=0","--match","v*");
  const changed=new Set(git("diff","--name-only",since,"--","app","android","desktop").split("\n").concat(git("ls-files","--others","--exclude-standard","app","android","desktop").split("\n")).filter(Boolean).flatMap(areasOf));
  const version=/versionName="([^"]+)"/.exec(fs.readFileSync(path.join(root,"android/AndroidManifest.xml"),"utf8"))[1];
  const result={version,since,areas:[...changed].sort()};
  fs.writeFileSync(path.join(root,"app/raw/test-areas.json"),JSON.stringify(result)+"\n");
  console.log(JSON.stringify(result));
}
