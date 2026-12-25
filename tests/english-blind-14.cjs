// SPDX-License-Identifier: AGPL-3.0-only
// Sexta prova da 1.3: outras 81 respostas certas, ditas de um jeito diferente do que o curso mostra.
// Medida antes de qualquer ajuste: 65 aceitas, 13 com “não tenho certeza” e 3 com bronca.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={certa:0,talvez:0,erros:0},hard=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-14.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);const r=T.analyze(x,s);
  if(k==="-"){n.erros++;assert.equal(r.state,"errada",x);continue;}
  if(r.state==="certa"||r.state==="talvez")n[r.state]++;else hard.push(x+" → "+T.causes(s,r).map(c=>c.msg).join(" "));
}
// a que sobra é a lição: “se fosse mais curto” é *if it were*; *had been* é outra ideia, também possível
assert(hard.length<=1,"bronca em resposta certa: "+hard.join(" | "));assert(n.certa>=67,"menos respostas certas aceitas: "+n.certa);
// “which” depois de uma pessoa também pode ser pergunta: “ask the woman which bus…”
for(const x of ["Ask the woman which bus to take.","Tell the people which one you want.","She told her friend which she prefers.","Can you show the doctor which tooth hurts?"])for(const s of all)if(s.id.endsWith(".C1")||s.id==="45.D20")assert.doesNotMatch(T.causes(s,T.analyze(x,s)).map(c=>c.msg).join(" "),/Para pessoas, use/,x);
console.log(`Prova 14 do tutor: ${n.certa} respostas certas aceitas, ${n.talvez} com dúvida, ${hard.length} com bronca; ${n.erros} erros vistos.`);
