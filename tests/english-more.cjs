// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Palavras mais usadas: nomes sem repetir, a palavra em toda resposta aceita, e o corretor aceita o gabarito inteiro,
// tanto com uma unidade só aberta quanto com o curso todo (o corretor aprende regras com cada unidade que abre).
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const Gloss=require(path.join(raw,"english-gloss.js"));
globalThis.EnglishMoreSets=new Function(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8")+";return EnglishMoreSets;")();
const M=require("../app/core/english-more.js"),SETS=globalThis.EnglishMoreSets;
const files=fs.readdirSync(raw).filter(f=>/^english-more-\d+\.js$/.test(f));
assert.equal(files.length,SETS.length,"um arquivo para cada conjunto do índice");
SETS.forEach((_,i)=>new Function("EnglishMore",fs.readFileSync(path.join(raw,`english-more-${i+1}.js`),"utf8"))(M));
const words=M.words(),S=M.sentences(),bare=s=>s.toLowerCase();
assert.equal(words.length,1100);SETS.forEach(([n],i)=>assert.equal(M.add("m"+(i+1)).words.length,n));
assert.equal(new Set(words.map(w=>w.en)).size,words.length,"palavra repetida entre os conjuntos");
/* os do dia a dia têm título, e vêm no fim da numeração para não mudar o nome de nenhum cartão guardado */
assert.deepEqual(SETS.map((x,i)=>x[2]&&i+1).filter(Boolean),[41,42,43,44]);
/* cada palavra dos temas tem o seu desenho, sem a própria palavra escrita nele */
{const Art=require("../app/raw/english-art.js");for(const n of [41,42,43,44])require(`../app/raw/english-more-art-${n}.js`);
 const own=words.filter(w=>/^m4[1-4]$/.test(w.unit));assert.equal(own.length,100);
 for(const w of own){assert(Art.has(w.id),"sem desenho: "+w.id);const svg=Art.svg(w.id,"");assert(!/undefined|NaN/.test(svg),w.id);
  assert(!(svg.match(/<text[^>]*>[^<]*/g)||[]).some(t=>new RegExp(w.re.source,"i").test(t.replace(/<text[^>]*>/,""))),"o desenho entrega a palavra: "+w.id);}
 assert.equal(Art.ids.filter(id=>/^m\d+:/.test(id)).length,100);}
const bad=[];
for(const w of words){
  const all=T.expand(w.s.en);
  for(const p of all)if(!w.re.test(bare(p)))bad.push(`${w.id}: a palavra não está em "${p}"`);
  if(!w.s.model.match(new RegExp(w.re.source,"i")))bad.push(`${w.id}: sem lacuna`);
  for(const p of all){const o=T.odd(p);if(o)bad.push(`${w.id}: combinação que não existe, "${o}" em "${p}"`);}
  if(/[—]/.test([w.pt,w.care,w.s.pt,w.s.nota].join("")))bad.push(`${w.id}: travessão`);
}
/* quatro opções de sentido: sobram pelo menos três do mesmo conjunto que não querem dizer o mesmo */
const sense=w=>[w.pt,...w.alt].join(",").toLowerCase().replace(/\([^)]*\)/g,"").split(/[,;]/).map(x=>x.trim());
for(const w of words)assert(words.filter(x=>x!==w&&x.unit===w.unit&&!sense(x).some(t=>sense(w).includes(t))).length>=3,w.id);
const lesson=f=>require(path.join(raw,f)),units=fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f));
const short=s=>s.replace(/\b(do|does|did|is|are|was|were|has|have|should|would) not\b/gi,"$1n't").replace(/\b(?:cannot|can not)\b/g,"can't").replace(/\bI am\b(?! *[.?!])/g,"I'm").replace(/\b(he|she|it|that|there) is\b(?! *[.?!])/gi,"$1's").replace(/\b(I|he|she|we|they|you) will\b(?! *[.?!])/g,"$1'll");
let n=0;
function pass(name){
  T.setup([...B.words,...words],[...B.units.flatMap(B.sentences),...B.R,...S],Gloss);
  for(const s of S)for(const p of T.expand(s.en))for(const v of new Set([p,short(p),bare(p).replace(/[.,?!]/g,"")])){
    n++;const r=T.analyze(v,s);
    if(r.state!=="certa")bad.push(`${name}: ${s.w[0]}: "${v}" saiu ${r.state} ${r.causes?.map(c=>c.p+" "+c.msg).join("; ")||""}`);
    else if(!M.words().find(w=>w.id===s.w[0]).re.test(bare(r.right)))bad.push(`${name}: ${s.w[0]}: a resposta mostrada não tem a palavra: ${r.right}`);
  }
}
lesson("english-lesson-1.js");pass("unidade 1");
for(const f of units)lesson(f);
const course=new Set(B.words.map(w=>w.en));for(const w of words)if(course.has(w.en))bad.push(`${w.id}: já é palavra do curso`);
pass("curso inteiro");
if(bad.length){console.error(bad.slice(0,+process.env.LANCE_MAX||40).join("\n"));console.error(bad.length,"problemas");process.exit(1);}
/* e o que está errado continua errado: sem a palavra, com ela no lugar de outra, ou com o verbo quebrado */
let seen=0;for(const s of S){const w=words.find(x=>x.id===s.w[0]),wrong=s.model.replace(new RegExp(w.re.source,"i"),"banana");if(T.analyze(wrong,s).state!=="certa")seen++;}
assert.equal(seen,S.length,"palavra trocada por banana passou");
/* a busca: o índice tem as 2.550 e está em dia com as unidades e os conjuntos */
{const F=require("../app/core/english-find.js"),text=fs.readFileSync(path.join(raw,"english-find-index.js"),"utf8"),list=F.read(new Function(text+";return EnglishFindIndex;")());
const sets=Object.fromEntries(files.map(f=>[f,fs.readFileSync(path.join(raw,f),"utf8")]).sort((a,b)=>parseInt(a[0].slice(13))-parseInt(b[0].slice(13))));
assert.equal(text,require("../tools/english-more.cjs").index(sets),"índice da busca fora de dia: rode tools/english-more.cjs");
assert.equal(list.length,B.words.length+words.length);assert.equal(new Set(list.map(x=>x.id)).size,list.length);
const first=q=>F.search(list,q)[0]?.en;
for(const x of list){assert(F.search(list,x.en).some(y=>y.en===x.en),x.id+" não se acha pelo inglês");}
assert.deepEqual([first("incluir"),first("INCLUDE"),first("orçamento"),first("orcamento"),first("to run"),first("segunda-feira"),first("casa")],["include","include","budget","budget","run","monday","home"]);
assert.deepEqual(F.search(list,"a"),[]);assert.deepEqual(F.search(list,"xyzw"),[]);assert(F.search(list,"co").length===8);}
console.log(`Palavras mais usadas: ${words.length} palavras em ${SETS.length} conjuntos, ${n} respostas do gabarito aceitas.`);
