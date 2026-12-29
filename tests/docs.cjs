// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The documents and the site: every link inside the project leads somewhere, both READMEs say the same,
// the numbers match the content and no language is missing. LANCE_DOCS_WEB=1 also asks the outside links.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const root=path.join(__dirname,".."),read=file=>fs.readFileSync(path.join(root,file),"utf8");
const listed=execFileSync("git",["ls-files","--cached","--others","--exclude-standard"],{cwd:root,encoding:"utf8"}).split("\n").filter(file=>file&&fs.existsSync(path.join(root,file)));
const pages=listed.filter(file=>file.endsWith(".md")),problems=[],outside=new Set();
const plain=text=>text.replace(/```[\s\S]*?```/g,"").replace(/`[^`\n]*`/g,"");
const anchor=text=>text.trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[^\p{L}\p{N}\s_-]/gu,"").replace(/\s/g,"-");
const anchors=file=>new Set(read(file).replace(/```[\s\S]*?```/g,"").split("\n").filter(line=>/^#{1,6} /.test(line)).map(line=>anchor(line.replace(/^#+ /,"").replace(/`/g,""))));
const REPOSITORY="https://github.com/CaioWill/LanceMate";
function check(from,link) {
  const own=new RegExp("^"+REPOSITORY+"/blob/main/(.+)$").exec(link);
  if (/^https?:/.test(link)&&!own) {outside.add(link);return;}
  if (/^mailto:/.test(link)) {problems.push(from+": e-mail "+link);return;}
  const [target,part]=(own?own[1]:link).split("#"),file=own?target:path.posix.normalize(path.posix.join(path.posix.dirname(from),decodeURIComponent(target||path.posix.basename(from))));
  if (!fs.existsSync(path.join(root,file))) {problems.push(from+": "+link);return;}
  if (part&&file.endsWith(".md")&&!anchors(file).has(decodeURIComponent(part))) problems.push(from+": "+link+" (título não existe)");
}
let links=0;
for (const file of pages) for (const match of plain(read(file)).matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {links++;check(file,match[1]??match[2]);}

// The site, with its marks filled in as the builder does.
const site=read("website/index.html").replaceAll("{{github}}",REPOSITORY).replaceAll("{{site}}","https://caiowill.github.io/LanceMate/");
for (const [,link] of site.matchAll(/(?:src|href)="([^"]+)"/g)) {
  links++;
  if (link.startsWith("#")) {if (link!=="#"&&!site.includes('id="'+link.slice(1)+'"')) problems.push("website: "+link);}
  else if (/^https?:/.test(link)) check("website/index.html",link);
  else if (!fs.existsSync(path.join(root,link.startsWith("app/")?link:"website/"+link))) problems.push("website: "+link);
}
const script=read("website/assets/site.js"),strings=JSON.parse(script.slice(script.indexOf("{"),script.indexOf("\n};")+2));
for (const [key,value] of Object.entries(strings)) if (value.length!==3||value.some(text=>!text)) problems.push("site.js: "+key);
for (const [,key] of site.matchAll(/data-(?:i|aria|shot)="([^"]+)"/g)) if (!strings[key]) problems.push("site.js sem "+key);
for (const [,name] of site.matchAll(/data-shot="([^"]+)"/g)) for (const language of ["pt-BR","en","es"]) for (const theme of ["light","dark"])
  if (!fs.existsSync(path.join(root,"website/assets/"+name+"-"+language+"-"+theme+".webp"))) problems.push("foto "+name+" "+language+" "+theme);
assert.deepEqual(problems,[],"links e textos");

// The numbers come from the same check that validates the content.
const table=execFileSync("node",["tools/check-chess-content.cjs"],{cwd:root,encoding:"utf8"});
const counted=name=>Number(new RegExp("\\| "+name+" \\| (\\d+)").exec(table)?.[1]);
const count={puzzles:counted("Puzzles"),lessons:counted("Aulas"),openings:counted("Aberturas"),endings:counted("Finais"),books:counted("Livros"),games:counted("Partidas comentadas")};
if (process.env.LINHAS) console.log(count);
for (const [,name,shown] of site.matchAll(/data-count="([^"]+)">([^<]+)</g)) assert.equal(Number(shown.replace(/\D/g,"")),count[name],"número de "+name+" no site");
const WORDS={puzzles:"puzzles",lessons:["aulas","lessons"],openings:["aberturas","openings"],endings:["finais","endings"],books:["livros","books"],games:["partidas comentadas","annotated games"]};
for (const [index,file] of ["README.md","README.en.md"].entries()) for (const [name,words] of Object.entries(WORDS)) {
  const word=Array.isArray(words)?words[index]:words,found=new RegExp("([\\d.,]+) "+word).exec(read(file));
  assert(found,file+" sem o número de "+word);assert.equal(Number(found[1].replace(/\D/g,"")),count[name],"número de "+word+" em "+file);
}
// The English course is counted from its own files, and every page that states a number has to agree.
{
  const raw=path.join(root,"app/raw"),B=require(path.join(raw,"english-points.js"));
  for (const file of fs.readdirSync(raw).filter(name=>/^english-lesson-c?\d+\.js$/.test(name))) require(path.join(raw,file));
  const index=require(path.join(raw,"english-index.js")),units=(Array.isArray(index)?index:globalThis.EnglishIndex).length;
  const course={unidades:units,frases:B.units.reduce((sum,unit)=>sum+unit.S.length,0),palavras:B.words.length+new Function(read("app/raw/english-more-index.js")+";return EnglishMoreSets;")().reduce((n,[x])=>n+x,0)};
  if (process.env.LINHAS) console.log(course);
  const near={unidades:/([\d.,]+) (?:short )?(?:unidades|units)/g,frases:/([\d.,]+) (?:frases|sentences)/g,palavras:/([\d.,]+) (?:palavras|palabras|words)/g};
  const said={"README.md":3,"README.en.md":3,"app/core/help.js":9,"website/index.html":1,"website/assets/site.js":3};
  for (const [file,least] of Object.entries(said)) {
    let seen=0;
    for (const line of read(file).split("\n").filter(line=>/A1/.test(line)&&/C1/.test(line))) for (const [name,re] of Object.entries(near)) for (const [,shown] of line.matchAll(re)) {seen++;assert.equal(Number(shown.replace(/\D/g,"")),course[name],"número de "+name+" do inglês em "+file);}
    assert(seen>=least,file+" sem os números do inglês: "+seen);
  }
}
const shape=file=>[(read(file).match(/^## /gm)??[]).length,(read(file).match(/^(- |\d\. )/gm)??[]).length,(read(file).match(/<img /g)??[]).length,(read(file).match(/```/g)??[]).length];
assert.deepEqual(shape("README.en.md"),shape("README.md"),"os dois README têm as mesmas partes");
console.log("Documentos: "+pages.length+" páginas, "+links+" ligações, "+outside.size+" endereços de fora, "+Object.keys(strings).length+" frases do site em três idiomas.");
if (process.env.LANCE_DOCS_WEB) (async()=>{
  let bad=0;
  for (const link of outside) {
    if (/shields\.io|creativecommons/.test(link)) continue;
    const answer=await fetch(link,{redirect:"follow",headers:{"user-agent":"LanceMate"},signal:AbortSignal.timeout(20000)}).catch(error=>({status:error.name}));
    if (![200,203].includes(answer.status)) {bad++;console.log(answer.status,link);}
  }
  console.log("Endereços de fora com problema: "+bad);
})();
