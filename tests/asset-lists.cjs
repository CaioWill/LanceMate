// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Every script and style the page loads must be listed by the offline cache and the LAN server.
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
  for (const file of lanAssets) assert.ok(fs.existsSync(path.join(root,"app",file)),"LAN lists a missing file: "+file);
  console.log("Listas de arquivos: "+loaded.length+" recursos da página no cache offline e na rede local.");
})().catch(error=>{console.error(error.message);process.exitCode=1;});
