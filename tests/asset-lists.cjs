// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Every script and style the page loads must be listed by the offline cache and the LAN server.
// The pages refuse code inside an HTML attribute: a button written with one would stop working in silence.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");

(async()=>{
  const html=read("app/index.html");
  const loaded=[...html.matchAll(/<(?:script src|link rel="stylesheet" href)="(?:\.\/)?((?:core|raw|runtime)\/[^"?]+)/g)].map(match=>match[1]);
  assert.ok(loaded.length>20,"page scripts were not found");
  const cached=new Set([...read("app/sw.js").matchAll(/"\.\/([^"?]+)(?:\?[^"]*)?"/g)].map(match=>match[1]));
  const {lanAssets}=await import("../online/lan-assets.mjs");
  assert.deepEqual(loaded.filter(file=>!cached.has(file)),[],"missing from app/sw.js");
  assert.deepEqual(loaded.filter(file=>!lanAssets.has("/"+file)),[],"missing from online/lan-assets.mjs");
  // The English page opens inside the app and asks for its own files, some only when a unit, a set of words or a book opens.
  const course=[...read("app/raw/english.html").matchAll(/<(?:script src|link rel="stylesheet" href)="([^"?]+)/g)].map(match=>path.posix.join("raw",match[1])).concat(fs.readdirSync(path.join(root,"app/raw")).filter(file=>/^english-.*\.js$/.test(file)).map(file=>"raw/"+file));
  assert.ok(course.length>100,"English files were not found");
  assert.deepEqual(course.filter(file=>!cached.has(file)),[],"English missing from app/sw.js");
  assert.deepEqual(course.filter(file=>!lanAssets.has("/"+file)),[],"English missing from online/lan-assets.mjs");
  for (const file of lanAssets) assert.ok(fs.existsSync(path.join(root,"app",file)),"LAN lists a missing file: "+file);
  const sources=["app","app/core","app/raw","online/admin","website"].flatMap(folder=>fs.readdirSync(path.join(root,folder)).filter(file=>/\.(?:js|mjs|html|svg)$/.test(file)).map(file=>folder+"/"+file));
  assert.deepEqual(sources.filter(file=>/[\s'"]on[a-z]{3,16}=\\?["'`]/.test(read(file))),[],"code inside an HTML attribute never runs: use data-page-action or a listener");
  for (const page of ["app/index.html","app/raw/english.html"]) {const text=read(page),lock=text.indexOf(`content:"script-src-attr 'none'"`);
    assert.ok(lock>0,page+" lost the second lock");
    assert.ok(!/<meta[^>]*Content-Security-Policy/i.test(text),page+": a policy written in the page stops Chrome from fetching the files together");
    assert.ok(lock>text.lastIndexOf("<script src=",page.includes("raw")?text.lastIndexOf("<script src=")-1:undefined),page+": the lock comes after the files and before the app starts");}
  const actions=new Set([...html.match(/const PAGE_ACTIONS=\{([\s\S]*?)\};\n/)[1].matchAll(/(?:^|[,\s])(\w+):(?:\(\)|\w+)=>/g)].map(match=>match[1]));
  const used=new Set(sources.filter(file=>file.startsWith("app/")).flatMap(file=>[...read(file).matchAll(/data-page-action="(\w+)"/g)].map(match=>match[1])));
  assert.ok(used.size>5);assert.deepEqual([...used].filter(name=>!actions.has(name)),[],"button without an action");assert.deepEqual([...actions].filter(name=>!used.has(name)),[],"action without a button");
  // What the first opening after an update tells is about this version, in the three languages.
  const scope={};new Function("window",read("app/core/whats-new.js"))(scope);
  assert.equal("v"+scope.LANCE_NEWS.version,/^## (v[\d.]+)/m.exec(read("CHANGELOG.md"))[1],"app/core/whats-new.js is about another version");
  assert.ok(scope.LANCE_NEWS.items.length<=5&&scope.LANCE_NEWS.items.every(item=>item.length===3&&item.every(text=>text.length>10&&text.length<=90)),"up to five short lines, each in three languages");
  console.log("Listas de arquivos: "+loaded.length+" recursos da página no cache offline e na rede local.");
})().catch(error=>{console.error(error.message);process.exitCode=1;});
