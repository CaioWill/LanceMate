// SPDX-License-Identifier: AGPL-3.0-only
// Quarta prova da 1.3: 58 frases, uma de cada unidade, erros escritos só com o português e a nota à vista.
// Medida antes de qualquer ajuste: uma resposta certa recusada, um tempo certo dado como erro, três explicações erradas e três erros comuns sem explicação. São os casos de baixo.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const n={"+":0,"-":0},quiet=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-12.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);n[k]++;const r=T.analyze(x,s),c=T.causes(s,r);
  if(k==="+"){assert.equal(r.state,"certa",x);continue;}
  assert.notEqual(r.state,"certa","resposta errada aceita: "+x);if(!(c.length||r.tip||r.spell?.length)){assert.equal(r.state,"talvez",x);quiet.push(x);}
  assert(c.length<2||c[0].p!==c[1].p,"a mesma explicação duas vezes: "+x);
}
for(const [id,x,yes,no,many=1] of [
  ["7.B9","The sale end on Sunday.",/-s\* no verbo/,/mais de um/],["27.C6","He claims to has an agreement.",/to have/,/uma palavra/],["31.E8","I need to do more exercises.",/atividade física/,/já fez o trabalho/],
  ["45.D20","The guy which showed up out of nowhere was my brother.",/the guy who/,/Sobrou/],["15.L3","The news wasn't truth.",/a verdade/,/Confira/],["36.C3","Tidy up this mess, please you.",/termina em \*please\*/,/Sobrou/]
]){const s=by.get(id),r=T.analyze(x,s),c=T.causes(s,r),m=c.map(c=>c.msg).join(" ");assert.equal(r.state,"errada",x);assert.match(m,yes,x+" → "+m);assert.doesNotMatch(m,no,x+" → "+m);assert.equal(c.length,many,x);}
// “não ouvimos” serve para hoje e para ontem: o outro tempo não é erro. “Não temos” e “não fizemos” só têm um tempo
for(const [id,x,state] of [["c8.E19","We didn't hear the phone.","talvez"],["44.C19","Because of a disagreement, we don't sell the boat.","talvez"],["20.A5","We didn't have much space.","errada"],["14.B10","We don't make any progress today.","errada"]])assert.equal(T.analyze(x,by.get(id)).state,state,x);
// parecidas com as regras novas, mas certas em inglês: não podem virar erro por elas
for(const x of ["The person I spoke to has left.","The answer which the man gave is right.","I did it to please you both.","These exercises are hard."])for(const id of ["7.B9","27.C6","31.E8","45.D20","36.C3"])assert.doesNotMatch(T.causes(by.get(id),T.analyze(x,by.get(id))).map(c=>c.msg).join(" "),/to have|who\* ou|termina em \*please|atividade física/,x);
// sem certeza, o tutor diz que não sabe em vez de inventar um motivo: isso não pode crescer
assert(quiet.length<=3,"mais erros sem explicação: "+quiet.join(" | "));
console.log(`Prova 12 do tutor: ${n["-"]} erros, ${quiet.length} deles sem explicação, ${n["+"]} acertos aceitos.`);
