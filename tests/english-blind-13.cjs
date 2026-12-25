// SPDX-License-Identifier: AGPL-3.0-only
// Quinta prova da 1.3, ao contrário das outras: 92 respostas certas, ditas de um jeito diferente do que o curso mostra, em 58 frases.
// Medida antes de qualquer ajuste: 69 aceitas, 18 com “não tenho certeza” e 5 com bronca. Bronca em resposta certa é o pior erro do tutor.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={certa:0,talvez:0,erros:0},hard=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-13.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);const r=T.analyze(x,s);
  if(k==="-"){n.erros++;assert.equal(r.state,"errada",x);continue;}
  if(r.state==="certa"||r.state==="talvez")n[r.state]++;else hard.push(x+" → "+T.causes(s,r).map(c=>c.msg).join(" "));
}
// o único que sobra: “the invite” é fala do dia a dia, e o tutor ensina *invitation*
assert(hard.length<=1,"bronca em resposta certa: "+hard.join(" | "));assert(n.certa>=72,"menos respostas certas aceitas: "+n.certa);
// love, hate, prefer, like, start, begin e continue levam as duas formas; com would, só o *to*
assert.equal(T.analyze("She hates to wake up early.",by.get("17.L6")).state,"certa");
for(const s of all)if(/\bwould (like|love|prefer) to \w+/.test(s.model||"")){const x=s.model.replace(/(would (?:like|love|prefer)) to (\w+)/,(m,a,v)=>a+" "+v+"ing");assert.notEqual(T.analyze(x,s).state,"certa",x);}
console.log(`Prova 13 do tutor: ${n.certa} respostas certas aceitas, ${n.talvez} com dúvida, ${hard.length} com bronca; ${n.erros} erros vistos.`);
