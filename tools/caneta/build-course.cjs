// SPDX-License-Identifier: AGPL-3.0-only
// Apenas para regenerar o leitor distribuído. O app não precisa de compilação.
const fs=require("node:fs"),path=require("node:path"),es=require("esbuild");
if(es.version!=="0.25.12")throw Error("Use esbuild 0.25.12");
const out=es.buildSync({absWorkingDir:__dirname,entryPoints:["course-worker.js"],bundle:true,write:false,format:"iife",target:"es2020",charset:"utf8"});
fs.writeFileSync(path.join(__dirname,"../../app/core/english-ink-worker.js"),
 "// FineNotes © Joost, GPL-3.0-or-later, 47f9017. Adaptador LanceMate, AGPL-3.0-only. Fontes e alterações em tools/caneta.\n"+out.outputFiles[0].text);
