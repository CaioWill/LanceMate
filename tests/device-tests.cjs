// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Every area of the app needs a line in docs/testes-no-aparelho.md, and every test named there must exist.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {areasOf}=require("../tools/build-test-areas.cjs");
const root=path.join(__dirname,".."),read=file=>fs.readFileSync(path.join(root,file),"utf8");
const list=read("docs/testes-no-aparelho.md"),named=new Set([...list.matchAll(/`([^`]+)`/g)].map(match=>match[1]));
const html=read("app/index.html"),part=(text,start,end)=>{const at=text.indexOf(start);assert(at>=0,"not found: "+start);return text.slice(at,text.indexOf(end,at));};
const needed=new Set([
  ...fs.readdirSync(path.join(root,"app/core")).filter(name=>name.endsWith(".js")),
  ...fs.readdirSync(path.join(root,"android/java/br/com/lancecerto/app")),
  ...[...part(html,"const LEARN_SECTIONS = {","\n};").matchAll(/^ {2}([a-z]+):\[/gm)].map(match=>match[1]),
  ...[...part(html,"const PLAY_MODES = [","\n];").matchAll(/id:"([^"]+)"/g)].map(match=>match[1]),
  ...[...part(read("app/core/settings-pages.js"),"const PAGES={","\n  };").matchAll(/^ {4}(settings[A-Za-z]+):\[/gm)].map(match=>match[1]),
  ...[...part(html,'<nav id="appNav"',"</nav>").matchAll(/data-t="([a-z]+)"/g)].map(match=>match[1]),
  ...[...part(read("app/core/tournaments.js"),"const TOURNAMENT_FORMATS","};").matchAll(/([a-z]+):"/g)].map(match=>match[1]),
  ...[...part(read("app/core/admin-panel.js"),"const ADMIN_AREAS=[","\n];").matchAll(/\["([a-z]+)"/g)].map(match=>match[1])
]);
assert.ok(needed.size>100,"only "+needed.size+" areas found");
assert.deepEqual([...needed].filter(name=>!named.has(name)),[],"areas without a line in docs/testes-no-aparelho.md");
const source=read("app/core/device-tests.js"),tests=[...part(source,"const TESTS=[","].map(").matchAll(/^ {4}\["([a-z.-]+)","[^"]+","(quick|focal|full)",(\d+),/gm)];
const ids=tests.map(match=>match[1]);
assert.ok(ids.length>40&&new Set(ids).size===ids.length);
assert.deepEqual(ids.filter(id=>!named.has(id)),[],"tests that no function mentions");
const areas=[...part(source,"const AREAS=[","]];").matchAll(/\["([a-z]+)"/g)].map(match=>match[1]);
assert.deepEqual([...named].filter(name=>areas.some(area=>name.startsWith(area+".")&&!name.endsWith(".js"))&&!ids.includes(name)),[],"named tests that do not exist");
assert.deepEqual(ids.filter(id=>!areas.includes(id.split(".")[0])),[]);
assert.deepEqual(areas.filter(area=>!ids.some(id=>id.startsWith(area+"."))),[],"areas without a test");
// Each test has its steps, inside the frame or read from the device.
const cases=read("app/core/device-test-cases.js");
assert.deepEqual(ids.filter(id=>id!=="data.untouched"&&!cases.includes('async "'+id+'"(')&&!part(source,"const outside={","\n  };").includes('async "'+id+'"(')),[],"tests without steps");
// The list of what changed belongs to this version and only names known areas.
const changed=JSON.parse(read("app/raw/test-areas.json")),version=/versionName="([^"]+)"/.exec(read("android/AndroidManifest.xml"))[1];
assert.equal(changed.version,version,"run node tools/build-test-areas.cjs for this version");
assert.deepEqual(changed.areas.filter(area=>!areas.includes(area)),[]);
for(const name of fs.readdirSync(path.join(root,"app/core")))assert.ok(areasOf("app/core/"+name).length,"no area for "+name);
// The oldest WebView is the same number in the Android notice and in the test.
assert.equal(/MINIMUM = (\d+)/.exec(read("android/java/br/com/lancecerto/app/WebViewVersion.java"))[1],/OLDEST_WEBVIEW=(\d+)/.exec(cases)[1]);
// Texts in the three languages; nothing here can run received code.
new vm.Script(source);new vm.Script(cases);
assert.doesNotMatch(source+cases+read("app/core/test-area.js"),/\beval\(|new Function|importScripts/);
console.log("Testes no aparelho: "+needed.size+" áreas do app na lista, "+ids.length+" testes com passos.");
