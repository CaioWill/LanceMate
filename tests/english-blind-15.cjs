// SPDX-License-Identifier: AGPL-3.0-only
// Sétima prova da 1.3: outras 88 respostas certas, ditas de um jeito diferente do que o curso mostra.
// Medida antes de qualquer ajuste: 63 aceitas, 20 com “não tenho certeza” e 5 com bronca.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={certa:0,talvez:0,erros:0},hard=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-15.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);const r=T.analyze(x,s);
  if(k==="-"){n.erros++;assert.equal(r.state,"errada",x);continue;}
  if(r.state==="certa"||r.state==="talvez")n[r.state]++;else hard.push(x+" → "+T.causes(s,r).map(c=>c.msg).join(" "));
}
// a que sobra é a palavra treinada: *clap* está certo, mas a frase treina *applaud*, e o tutor diz isso
assert(hard.length<=1,"bronca em resposta certa: "+hard.join(" | "));assert(n.certa>=72,"menos respostas certas aceitas: "+n.certa);
// “when she's ready”, com a frase invertida, não pode virar aula sobre *has*
for(const x of ["When she's ready, I will call you.","When it's ready, I will call you."])assert.doesNotMatch(T.causes(by.get("8.C9"),T.analyze(x,by.get("8.C9"))).map(c=>c.msg).join(" "),/é “ter”/,x);
console.log(`Prova 15 do tutor: ${n.certa} respostas certas aceitas, ${n.talvez} com dúvida, ${hard.length} com bronca; ${n.erros} erros vistos.`);
