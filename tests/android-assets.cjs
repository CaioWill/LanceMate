// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Android serves only listed asset types; every file packaged from app/raw and app/collections must be one of them.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const java=fs.readFileSync(path.join(root,"android/java/br/com/lancecerto/app/MainActivity.java"),"utf8");
const start=java.indexOf("private WebResourceResponse readAppAsset");
const block=java.slice(start,java.indexOf("private final class LocalFiles",start));
// Join Java string concatenations, then undo the Java escaping of each literal.
const source=block.replace(/"\s*\+\s*"/g,"");
const pattern=literal=>new RegExp("^(?:"+literal.replace(/\\\\/g,"\\")+")$");
const literals=method=>[...source.matchAll(new RegExp("path\\."+method+"\\(\"([^\"]+)\"\\)","g"))].map(match=>match[1]);
const paths=literals("matches");
const allowed=pattern(paths.find(literal=>literal.startsWith("/assets/(index")));
const special=paths.filter(literal=>literal.startsWith("/assets/raw/")).map(pattern);
const exact=literals("equals"), extensions=literals("endsWith");
const walk=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>
  entry.isDirectory()?walk(path.join(directory,entry.name)):[path.join(directory,entry.name)]);
const packaged=["app/raw","app/collections"].flatMap(directory=>walk(path.join(root,directory)));
assert.match(fs.readFileSync(path.join(root,"tools/build-apk.sh"),"utf8"),/cp -R app\/core app\/runtime app\/raw app\/collections /);
const refused=packaged.map(file=>"/assets/"+path.relative(path.join(root,"app"),file)).filter(asset=>
  !allowed.test(asset)||!(extensions.some(extension=>asset.endsWith(extension))||exact.includes(asset)||special.some(rule=>rule.test(asset))));
assert.deepEqual(refused,[]);
console.log("Android: todos os arquivos de app/raw e app/collections têm tipo e caminho aceitos.");
