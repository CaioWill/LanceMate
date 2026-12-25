// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Estudo com séries e músicas: o que foi escrito está completo, o que o app carrega é o que foi montado, e a busca fora do app só tem dois lugares.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8"),B=require("../tools/build-english-study.cjs"),T=require("../app/core/english-tutor.js");
const {files,bad,made}=B.all(),names=Object.keys(files).sort();
assert.deepEqual(bad,[]);
assert.deepEqual(fs.readdirSync(path.join(root,"app/raw")).filter(f=>f.startsWith("english-study-")).sort(),names,"rode node tools/build-english-study.cjs");
for(const [f,t] of Object.entries(files)){assert.equal(read("app/raw/"+f),t,f+": rode node tools/build-english-study.cjs");assert.doesNotMatch(t,/https?:/,f+": as fontes e os endereços ficam fora do app");}
for(const [f,write] of B.LISTS)assert.equal(read(f),B.listed(read(f),write,names),f+": rode node tools/build-english-study.cjs");
/* a palavra se acha na frase, com a forma do verbo e o plural, e nunca um pedaço de outra */
for(const [en,s,want] of [["break up","They broke up in May.","broke up"],["wolf","Two wolves ran.","wolves"],["car","Take care of it.",""],["art","The party is fun.",""],["get rid of","I got rid of it.","got rid of"]])assert.equal(B.shown(en,s),want,en);
let words=0,asks=0;const long=[];
for(const [o,x] of made){
  if(o.tipo==="metodo")continue;
  for(const [n,p] of x.partes.entries()){
    for(const [en,pt,ex,,,form] of p.palavras){words++;const f=form||en;assert.match(f,/^[\w' -]+$/,`${x.id}: "${f}" não cabe no cartão`);assert(new RegExp(`\\b${f}\\b`).test(ex),`${x.id}: "${f}" não aparece inteira em "${ex}"`);assert(pt.length<=70,`${x.id}: sentido comprido em ${en}`);}
    asks+=p.perguntas.length;
    /* a certa não pode se entregar por ser sempre a mais comprida */
    if(!p.perguntas.some(([,[a,b,c]])=>a.length<=Math.max(b.length,c.length)))long.push(`${x.id} parte ${n}`);
  }
}
assert.deepEqual(long,[],"a certa é sempre a mais comprida, e se entrega");
assert(made.some(([o])=>o.id==="metodo-series")&&made.some(([o])=>o.id==="metodo-musicas"));
/* os mesmos dois lugares na página, no Android e no computador */
const {PLACES,searchAddress}=require("../desktop/outside-search.cjs"),web=new Function("window",read("app/core/outside-search.js")+";return {OUTSIDE_SEARCH,outsideSearch};")({});
assert.deepEqual(web.OUTSIDE_SEARCH,PLACES);const java=read("android/java/br/com/lancecerto/app/OutsideSearch.java");for(const a of Object.values(PLACES))assert(java.includes(`"${a}"`),a);
assert.equal(searchAddress("spotify","../a?b=1&c#d"),"https://open.spotify.com/search/..%2Fa%3Fb%3D1%26c%23d");
for(const [p,t] of [["https://example.org/","a"],["toString","a"],[["youtube"],"a"],["youtube",""],["youtube","a".repeat(81)],["youtube","a\nb"],["youtube","\ud800"],["youtube",{}]])assert.equal(searchAddress(p,t),null);
for(const [,x] of made)if(x.busca)assert(searchAddress("youtube",x.busca),x.id);
/* o que foi feito em um aparelho não some no outro */
const M=require("../app/core/english-merge.js"),out=M.merge({v:2,estudo:{friends:{seen:1,done:{0:{ok:2}}}}},{v:2,estudo:{friends:{seen:1,done:{0:{ok:4},1:{ok:3}}},abc:{seen:1,done:{0:{ok:1}}}}});
assert.deepEqual(out.estudo,{friends:{seen:1,done:{0:{ok:4},1:{ok:3}}},abc:{seen:1,done:{0:{ok:1}}}});
console.log(`Estudo: ${made.length} arquivos, ${words} palavras e ${asks} perguntas conferidos.`);
