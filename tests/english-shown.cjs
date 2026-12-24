// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que o app mostra de volta: as palavras que a pessoa digitou, sem duas mensagens que se contradizem, e um desenho por unidade.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const raw=path.join(__dirname,"../app/raw");for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=id=>all.find(s=>s.id===id);T.setup(B.words,all,require(raw+"/english-gloss.js"));

/* "Você escreveu": toda frase do curso, com um erro no meio, volta com as palavras digitadas */
const show=(text,s)=>{const r=T.analyze(text,s);return r.e&&r.u?T.written(text,r.u,r.e.map(({k,i})=>({k,i}))):null;};
let n=0;
for(const s of all){
  const w=s.model.replace(/[.!?]+$/,"").trim().split(/\s+/);if(w.length<3)continue;
  for(const text of [w.filter((_,i)=>i!==1).join(" "),[...w.slice(0,-1),"Banana"].join(" ")]){
    const l=show(text,s);if(!l)continue;n++;assert.equal(l.map(x=>x.w).filter(Boolean).join(" "),text,s.id);
  }
}
for(const s of all)for(const p of [s.model,...T.expand(s.en)])assert(!/ [.?!,]|  /.test(p),s.id+": "+p);
assert(n>4000,"frases conferidas: "+n);
const marks=l=>l.map(x=>(x.miss?"^":"")+(x.k==="sub"?"_":x.k==="extra"?"-":"")+x.w).join(" ");
assert.match(marks(show("The man what he don't lives downstairs is plumber",by("1.A1"))),/what.*don't.*\^plumber$/);
assert.equal(marks(T.written("I don't works on Saturday",["i","do","not","works","on","saturday"],[{k:"sub",i:3}])),"I don't _works on Saturday");
assert.equal(marks(T.written("She is my",["she","is","my"],[{k:"miss",i:3}])),"She is my ^");

/* verbo e ordem errados na mesma frase: a segunda mensagem não diz que "as palavras estão certas" */
const two=T.analyze("She am friend my",all.find(s=>s.model==="She is my friend."));assert.equal(two.causes.length,2);
assert(two.causes.every(c=>!/palavras estão certas/.test(c.msg)),JSON.stringify(two.causes));

/* um desenho por unidade, e nenhum nome repetido, que faria um desenho apagar o outro */
const names=[...fs.readFileSync(raw+"/english-art.js","utf8").matchAll(/^([a-z]\w*):/gm)].map(m=>m[1]);assert.deepEqual(names.filter((x,i)=>names.indexOf(x)!==i),[],"desenho com nome repetido");
const covers=[...fs.readFileSync(raw+"/english-index.js","utf8").matchAll(/art:"(\w+)"/g)].map(m=>m[1]);assert.deepEqual(covers.filter((x,i)=>covers.indexOf(x)!==i),[],"capa repetida");
const ART=require(raw+"/english-art.js");for(const c of covers)assert(ART.has(c),c);
console.log(`O que volta para a pessoa: ${n} respostas mostradas como foram digitadas; ${covers.length} capas diferentes.`);
