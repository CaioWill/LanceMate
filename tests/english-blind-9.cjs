// SPDX-License-Identifier: AGPL-3.0-only
// Prova da 1.3: 116 erros e 7 acertos novos, uma frase de cada unidade, escritos só com o português e a nota à vista.
// Medida antes de qualquer ajuste: 5 explicações erradas ou confusas, 1 erro sem explicação e 3 explicações repetidas. As dez abaixo são elas.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={"+":0,"-":0};
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-9.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);n[k]++;const r=T.analyze(x,s),c=T.causes(s,r);
  if(k==="+"){assert.equal(r.state,"certa",x);continue;}
  assert.notEqual(r.state,"certa","resposta errada aceita: "+x);assert(c.length||r.tip||r.spell?.length,"erro sem nenhuma explicação: "+x);
  assert(c.length<2||c[0].p!==c[1].p,"a mesma explicação duas vezes: "+x);
}
for(const [id,x,yes,no,many=1] of [
  ["7.E1","Today is colder then yesterday.",/Na comparação é \*than\*/,/do que/],["13.L3","I had never saw this actor.",/had never seen/,/não \*saw\*/],["29.B6","This necklace was of my grandmother.",/grandmother's/,/Sobrou/],
  ["15.L6","He explained me all the details.",/não leva a pessoa logo depois/,/Sobrou/],["19.Q1","He asked if did Alba still work there.",/if Alba still/,/alba/],["20.L6","We have plenty of spaces.",/não se conta/,/um só/],
  ["24.E11","It's never too late for study.",/late to study/,/Entre os verbos/],["39.E7","I am writing about of your advertisement.",/\*about\*/,/uma palavra só/],["45.D17","It's time to us call it a day.",/antes da pessoa/,/A frase existe/],
  ["46.D3","The conclusion should have been wrote by someone else.",/been written/,/have written/]
]){const s=by.get(id),r=T.analyze(x,s),c=T.causes(s,r),m=c.map(c=>c.msg).join(" ");assert.equal(r.state,"errada",x);assert.match(m,yes,x+" → "+m);assert.doesNotMatch(m,no,x+" → "+m);assert.equal(c.length,many,x);}
// estas existem em inglês: continuam sem ser erro
for(const [id,x] of [["45.D17","It is time to call it a day."],["45.D17","It is time for us to call it a day."]])assert.notEqual(T.analyze(x,by.get(id)).state,"errada",x);
console.log(`Prova 9 do tutor: ${n["-"]} erros explicados, ${n["+"]} acertos aceitos.`);
