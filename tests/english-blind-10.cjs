// SPDX-License-Identifier: AGPL-3.0-only
// Segunda prova da 1.3: outras 58 frases, uma de cada unidade, erros escritos só com o português e a nota à vista.
// Medida antes de qualquer ajuste: 7 explicações erradas ou confusas, e um jeito certo de dizer a frase que ganhava bronca. São os casos de baixo.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={"+":0,"-":0},quiet=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-10.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);n[k]++;const r=T.analyze(x,s),c=T.causes(s,r);
  if(k==="+"){assert.equal(r.state,"certa",x);continue;}
  assert.notEqual(r.state,"certa","resposta errada aceita: "+x);if(!(c.length||r.tip||r.spell?.length)){assert.equal(r.state,"talvez",x);quiet.push(x);}
  assert(c.length<2||c[0].p!==c[1].p,"a mesma explicação duas vezes: "+x);
}
for(const [id,x,yes,no,many=1] of [
  ["c3.C10","Your friends is at school?",/não \*is\*/,/Faltou/,2],["c5.L3","We dinner at seven.",/Faltou o verbo \*have\*/,/am, is|to be/],["c5.L3","We dinner in seven.",/Faltou o verbo \*have\*/,/am, is|to be/],
  ["12.B13","Guess who is come to dinner!",/is coming/,/“vou”/],["14.L4","I don't have practiced lately.",/não entra \*do\*/,/vem depois/],["18.L5","The flight took of at ten.",/dois \*f\*/,/tirar/],
  ["32.L1","I would like make a question.",/would like to ask/,/to make/]
]){const s=by.get(id),r=T.analyze(x,s),c=T.causes(s,r),m=c.map(c=>c.msg).join(" ");assert.equal(r.state,"errada",x);assert.match(m,yes,x+" → "+m);assert.doesNotMatch(m,no,x+" → "+m);assert.equal(c.length,many,x);}
// sem certeza, o tutor diz que não sabe em vez de inventar um motivo: isso não pode crescer
assert(quiet.length<=3,"mais erros sem explicação: "+quiet.join(" | "));
console.log(`Prova 10 do tutor: ${n["-"]} erros, ${quiet.length} deles sem explicação, ${n["+"]} acertos aceitos.`);
