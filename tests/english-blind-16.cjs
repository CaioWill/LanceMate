// SPDX-License-Identifier: AGPL-3.0-only
// Prova 16: as 100 frases das palavras do dia a dia, com 200 respostas certas e 200 erros típicos de brasileiro,
// escritos por uma IA que não viu o gabarito. C = certa, E = erro.
// Medida antes de qualquer ajuste: certas, 181 aceitas, 17 com “não tenho certeza” e 2 com bronca; erros, 172 explicados, 27 na dúvida e 1 aceito.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
globalThis.EnglishMoreSets=new Function(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8")+";return EnglishMoreSets;")();const M=require("../app/core/english-more.js");
for(const n of [41,42,43,44])new Function("EnglishMore",fs.readFileSync(path.join(raw,`english-more-${n}.js`),"utf8"))(M);
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R,...M.sentences()],by=new Map(all.map(s=>[s.id,s]));T.setup([...B.words,...M.words()],all,require(path.join(raw,"english-gloss.js")));
const n={C:{certa:0,talvez:0},E:{errada:0,talvez:0,detalhe:0}},hard=[],passed=[];
for(const l of fs.readFileSync(path.join(__dirname,"english-blind-16.txt"),"utf8").trim().split("\n")){
  const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);const r=T.analyze(x,s);
  if(r.state in n[k])n[k][r.state]++;else if(k==="C")hard.push(x+" → "+T.causes(s,r).map(c=>c.msg).join(" "));else passed.push(x);
}
assert.deepEqual(hard,[],"bronca em resposta certa");assert.deepEqual(passed,[],"erro aceito como certo");
assert(n.C.certa>=195,"menos respostas certas aceitas: "+n.C.certa);assert(n.E.errada>=192,"menos erros explicados: "+n.E.errada);
const why=(id,x)=>T.causes(by.get(id),T.analyze(x,by.get(id))).map(c=>c.msg).join(" ");
// sem dizer quem, “Is cloudy today” não vira “Today is cloudy”
assert.match(why("m44.S19","Is cloudy today."),/precisa dizer \*it\*/);for(const x of ["Today is cloudy.","Today it's cloudy.","It's cloudy today."])assert.equal(T.analyze(x,by.get("m44.S19")).state,"certa",x);
assert.match(why("m43.S17","There are twenty sheeps in the field."),/\*Sheep\* não muda no plural/);
assert.match(why("m44.S8","Is gentle with the baby."),/Ordem e pedido usam a forma simples: \*be\*/);
// os padrões novos não pegam o que está certo e se parece com eles
for(const [id,x] of [["m42.S12","Look the word up in the dictionary."],["m41.S6","This bread has too much garlic."]])assert.notEqual(T.analyze(x,by.get(id)).state,"errada",x);
console.log(`Prova 16 do tutor: certas ${JSON.stringify(n.C)}, erros ${JSON.stringify(n.E)}.`);
