// SPDX-License-Identifier: AGPL-3.0-only
// Terceira prova da 1.3: outras 44 frases do curso Seguinte, erros escritos só com o português e a nota à vista.
// Medida antes de qualquer ajuste: uma resposta errada aceita, uma explicação errada e quatro erros comuns sem explicação. São os casos de baixo.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={"+":0,"-":0},quiet=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-11.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);n[k]++;const r=T.analyze(x,s),c=T.causes(s,r);
  if(k==="+"){assert.equal(r.state,"certa",x);continue;}
  assert.notEqual(r.state,"certa","resposta errada aceita: "+x);if(!(c.length||r.tip||r.spell?.length)){assert.equal(r.state,"talvez",x);quiet.push(x);}
  assert(c.length<2||c[0].p!==c[1].p,"a mesma explicação duas vezes: "+x);
}
for(const [id,x,yes,no,many=1] of [
  ["13.L1","We have had rehearsed.",/só \*had\*/,/Faltou/],["12.D15","My grandfather has never have a driver's license.",/has had/,/no meio/],["6.E10","The plane is delayed. We have waiting for hours.",/have been waiting/,/Sobrou/],
  ["16.L3","This is the book who I told you about.",/só para pessoas/,/Sobrou/],["28.E10","Are you going be home in the afternoon?",/going to be/,/Sobrou/],["40.E5","Don't let me waiting.",/keep me waiting/,/Sobrou/]
]){const s=by.get(id),r=T.analyze(x,s),c=T.causes(s,r),m=c.map(c=>c.msg).join(" ");assert.equal(r.state,"errada",x);assert.match(m,yes,x+" → "+m);assert.doesNotMatch(m,no,x+" → "+m);assert.equal(c.length,many,x);}
// parecidas com as regras novas, mas certas em inglês: não podem virar erro por elas
for(const x of ["We have had a rehearsal.","We have training for the race.","The girl who I met is here.","I am going home now.","Let me wait."])for(const id of ["13.L1","6.E10","16.L3","28.E10","40.E5"])assert.doesNotMatch(T.causes(by.get(id),T.analyze(x,by.get(id))).map(c=>c.msg).join(" "),/só \*had\*|Faltou o \*been\*|só para pessoas|Faltou o \*to\*|esperando é com/,x);
// sem certeza, o tutor diz que não sabe em vez de inventar um motivo: isso não pode crescer
assert(quiet.length<=3,"mais erros sem explicação: "+quiet.join(" | "));
console.log(`Prova 11 do tutor: ${n["-"]} erros, ${quiet.length} deles sem explicação, ${n["+"]} acertos aceitos.`);
