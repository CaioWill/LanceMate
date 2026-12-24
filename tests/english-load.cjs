// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Abrir uma unidade não pode custar mais só porque já há muitas abertas: conta as comparações, sem medir tempo.
const assert=require("node:assert/strict"),path=require("node:path");
global.window=global;const app=f=>require(path.join(__dirname,"../app",f));
app("core/english-tutor.js");app("raw/english-index.js");
const B=app("raw/english-points.js"),ids=EnglishIndex.map(u=>u.id),last=ids.at(-1);
for(const id of ids)if(id!==last)app("raw/english-lesson-"+id+".js");
let old=0;for(const w of B.words){const re=w.re;w.re={test:t=>{old++;return re.test(t);}};}
const before=B.words.length,had=B.R.length,u=app("raw/english-lesson-"+last+".js")||B.units.find(x=>x.id===last);
const mine=B.sentences(B.units.find(x=>x.id===last)).length+B.R.length-had;
const cost=old;
assert.ok(cost<=before*mine,`a unidade ${last} comparou as palavras antigas ${cost} vezes; bastavam ${before*mine}`);
/* e nada se perde: cada frase conhece todas as palavras que usa, em qualquer ordem de abertura */
const all=[...B.units.flatMap(B.sentences),...B.R];
for(const s of all)assert.deepEqual(s.w,B.words.filter(w=>w.re.test(s.en.toLowerCase())).map(w=>w.id),s.id);
console.log(`Abrir unidade: ${cost} comparações com ${ids.length} unidades abertas; ${all.length} frases com as palavras certas.`);
