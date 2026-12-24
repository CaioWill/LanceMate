// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Falar, sem navegador: palavras faladas de cada frase, parar no silêncio, dicas, o que o tutor guarda e a escolha das frases.
const assert=require("node:assert/strict"),path=require("node:path"),root=path.resolve(__dirname,"..");
global.window=global;
require(root+"/app/core/english-tutor.js");require(root+"/app/raw/english-skills.js");require(root+"/app/raw/english-index.js");
for(const u of global.EnglishIndex)require(`${root}/app/raw/english-lesson-${u.id}.js`);
require(root+"/app/raw/english-points.js");
const S=require(root+"/app/core/english-speech-core.js"),F=require(root+"/app/core/english-speech.js"),B=global.EnglishPoints,all=B.units.flatMap(u=>u.S);
/* 1. todas as frases viram palavras faladas, sem número, sinal ou letra solta que o modelo não conhece */
for(const s of all)for(const t of [s.model,global.EnglishTutor.natural(s.model)]){
  const w=S.spoken(t);assert(w.length>0,t);
  for(const x of w){assert(x.said.length>0,`${t}: ${x.show}`);for(const y of x.said)assert.match(y,/^[a-z']+$/,`${t}: ${x.show} -> ${y}`);}
}
console.log(`ok ${all.length} frases viram palavras faladas`);
/* 2. parar no silêncio */
const rate=48000,size=960,part=v=>Float32Array.from({length:size},(_,i)=>v*Math.sin(i/7)),hear=plan=>{const e=S.listener(rate);let t=0;for(const [v,sec] of plan)for(let i=0;i<sec*50;i++){t+=.02;const r=e.push(part(v*(.8+.4*Math.random())));if(r==="fim"||r==="nada")return {r,t,e};}return {r:"aberto",t,e};};
let h=hear([[.002,1],[.2,2],[.002,5]]);assert.equal(h.r,"fim");assert(h.t>4&&h.t<4.5,"para cerca de 1,2 s depois da fala: "+h.t);assert(Math.abs(h.e.start-1)<.1&&Math.abs(h.e.last-3)<.1);
h=hear([[.002,1],[.2,1],[.002,.8],[.2,1],[.002,5]]);assert(h.t>4.8,"pausa curta no meio não corta: "+h.t);
h=hear([[.002,20]]);assert.equal(h.r,"nada");assert(h.t<6.2);
h=hear([[.012,20]]);assert.equal(h.r,"nada","ruído constante não é fala");
h=hear([[.002,.5],[.2,30]]);assert.equal(h.r,"fim");assert(h.t<=12.03,"nunca passa de 12 s: "+h.t);
h=hear([[.2,2],[.002,5]]);assert.equal(h.r,"fim","quem já começa falando também é ouvido");
console.log("ok começo, pausa, fim, ruído constante e 12 segundos");
/* 3. dicas */
const says=(w,re)=>assert.match(F.tip(w),re,w);
says("three",/entre os dentes/);says("this",/voz vibra/);says("house",/\*h\*/);says("red",/\*r\*/);says("write",/\*r\*/);says("ship",/curto/);says("sheep",/longo/);says("worked",/não ganha sílaba/);says("wanted",/mais uma sílaba/);says("work",/seco/);
for(const w of ["hour","need","find","bread","coffee","night","first","girl","maybe"])assert(!/curto|sílaba|embaça/.test(F.tip(w))&&!(w==="bread"&&/longo/.test(F.tip(w))),w+": "+F.tip(w));
// Sons conferidos palavra por palavra na auditoria: th com voz, i que soa "ai" e "ea" que não é longo.
for(const w of ["although","breathe","brother's","brothers","clothes","father's","grandmother's","mother's","without","weather"])says(w,/a voz vibra/);
for(const w of ["anything","athletes","month","months","truth","through","birthday"])says(w,/só sai ar/);
for(const w of ["climb","crying","frying","lying","spicy","trying","tying"])assert.doesNotMatch(F.tip(w),/curto/,w);for(const w of ["ship","bill","city","bring"])says(w,/curto/);
for(const w of ["beautiful","measure","measuring","sweating","treasure"])assert.doesNotMatch(F.tip(w),/longo/,w);
// O ano faz parte da frase: errar o ano não pode passar em branco.
{const said=t=>S.spoken(t).map(w=>[w.said.join(" "),w.alt?.join(" ")||""]);
  assert.deepEqual(said("in 1990."),[["in",""],["nineteen ninety","one thousand nine hundred ninety"]]);assert.deepEqual(said("since 2015")[1],["twenty fifteen","two thousand fifteen"]);assert.deepEqual(said("2005")[0],["two thousand five",""]);assert.deepEqual(said("1905")[0],["nineteen oh five","one thousand nine hundred five"]);
  for(const s of all)for(const d of s.model.match(/\d+/g)||[])assert(S.spoken(s.model).some(w=>w.show.includes(d)),"número fora da conferência: "+s.model);}
for(const s of all)for(const w of S.spoken(s.model))assert(!/errad|incorret|pronúncia|sotaque/i.test(F.tip(w.show)));
console.log("ok dicas só para os sons combinados");
/* 4. o que fica guardado */
const D={},m=F.memory(D),t0=new Date(2026,11,23,15).getTime(),DAY=864e5,res=(...l)=>({words:l.map(([show,state])=>({show,state}))}),s1=all.find(s=>s.id==="c1.A1");
const W=show=>({show}),st=W("student.");
F.learn(m,res(["student.","nao"]),s1.id,t0,st);assert.deepEqual(m.w,{},"uma falha não vira treino");assert.deepEqual(m.q,{student:1});
F.learn(m,res(["student.","nao"]),s1.id,t0,st);F.learn(m,res(["I","nao"]),s1.id,t0,W("I"));F.learn(m,res(["I","nao"]),s1.id,t0,W("I"));
assert.deepEqual(Object.keys(m.w),["student"],"duas tentativas: treino; a, I e outras palavras mínimas não");assert.deepEqual(m.q,{});m.w.student.bad=1;
{const n=F.memory({});F.learn(n,res(["dog","nao"]),s1.id,t0,W("dog"));F.learn(n,res(["dog","sim"]),s1.id,t0);assert.deepEqual([n.w,n.q],[{},{}],"acertou na segunda: esquece a falha");}
assert.equal(m.w.student.bad,1);assert.deepEqual(F.due(m,t0),[]);assert.deepEqual(F.due(m,t0+DAY),["student"],"volta amanhã");
F.learn(m,res(["student","sim"]),s1.id,t0);assert.equal(m.w.student.run,0,"acertar no mesmo minuto não tira do treino");
F.learn(m,{...res(["student","nao"]),other:true},s1.id,t0,st);F.learn(m,{...res(["student","nao"]),none:true},s1.id,t0,st);assert.equal(m.w.student.bad,1,"barulho, silêncio ou outra frase não contam");
F.learn(m,res(["student","talvez"]),s1.id,t0+DAY);assert.equal(m.w.student.run,0);
let t=t0+DAY;for(const gap of [3,7,21]){F.learn(m,res(["student","sim"]),s1.id,t);assert.equal(m.w.student.due,t+gap*DAY);t=m.w.student.due;}
F.learn(m,res(["student","sim"]),s1.id,t);assert.equal(m.w.student,undefined,"quem firmou sai do treino");
const broken={fala:{w:{a:1,b:{bad:"x"},ok:{bad:1,run:0,due:1,id:"c1.A1"}},done:[]}};assert.deepEqual(Object.keys(F.memory(broken).w),["ok"]);assert.deepEqual(broken.fala.done,{});
console.log("ok o tutor guarda, espaça e solta as palavras");
/* 5. escolha das frases: a palavra que falhou volta primeiro; depois, as ainda não faladas */
for(const u of B.units){
  const m=F.memory({}),first=F.choose(m,u.S,all,10,t0);assert.equal(first.length,10);assert(first.every(s=>s.serie==="A"));
  const w=S.spoken(u.S[70].model).map(x=>F.keyOf(x.show)).sort((a,b)=>b.length-a.length)[0];m.w[w]={bad:1,run:0,due:t0-1,id:u.S[70].id};
  const l=F.choose(m,u.S,all,10,t0);assert.equal(l[0].id,u.S[70].id,u.id+" "+w);assert.equal(new Set(l.map(s=>s.id)).size,10);
}
console.log(`ok sessão nas ${B.units.length} unidades`);
/* 6. som idêntico: "flower" ouvido onde a frase diz "flour" vale; outra palavra parecida não */
{
  const V={list:[],ids:new Map(),longest:0};["▁add","▁flour","▁flower","▁floor","▁now"].forEach((p,i)=>{V.list[i]=p;V.ids.set(p,i);V.longest=Math.max(V.longest,p.length);});
  const say=(...w)=>{const T=w.length*4+2,l=new Float32Array(T*(S.BLANK+1)).fill(-14);for(let t=0;t<T;t++){const k=t%4===2&&w[t>>2];l[t*(S.BLANK+1)+(k?V.ids.get("▁"+k):S.BLANK)]=-.01;}return [l,T];};
  const state=(heard,text)=>S.judge(...say(...heard),text,V).words.map(w=>w.state).join();
  assert.equal(state(["add","flour","now"],"Add flour now."),"sim,sim,sim");assert.equal(state(["add","flower","now"],"Add flour now."),"sim,sim,sim","flour e flower soam igual");
  assert.equal(state(["add","floor","now"],"Add flour now."),"sim,nao,sim","floor é outro som");
  for(const [w,l] of S.SAME)for(const x of l)assert(S.SAME.get(x).includes(w)&&x!==w,w);
}
console.log("ok palavras de som idêntico");
/* 7. tolerância por nível: basta dar para entender a frase, e outra frase não passa */
{
  const w=(show,state="sim",more={})=>({show,state,score:state==="nao"?-20:state==="talvez"?-5:0,small:S.SMALL.has(show.toLowerCase()),...more}),L=S.LEVELS,ok=(words,l)=>S.passes({words},L[l]);
  const five=n=>["Three","dogs","sleep","here","today"].map((x,i)=>w(x,i<n?"nao":"sim")),pass=words=>Object.keys(L).filter(l=>ok(words,l)).join();
  assert.equal(pass(five(0)),"start,next,far,full");assert.equal(pass(five(1)),"start,next,far");assert.equal(pass(five(2)),"start","60% só no Começo");assert.equal(pass(five(3)),"");
  assert.equal(pass([w("She"),w("walks","nao",{ending:true}),w("fast"),w("works","nao",{ending:true}),w("now")]),"start","no Começo, o final -s nunca reprova");
  assert.equal(pass([w("I","nao"),w("am"),w("a","nao"),w("happy"),w("student")]),"start","palavrinhas não reprovam no Começo");
  assert.equal(pass([w("She"),w("is"),w("a"),w("doctor","talvez")]),"start,next,far,full","não ter certeza conta como entendida");
  assert(!ok([w("Good","talvez"),w("morning","talvez")],"start"),"sem nenhuma palavra clara não passa");assert(!S.passes({none:true,words:[]},L.start),"silêncio não passa");
  assert.deepEqual(["c1.A1","c12.B3","1.A1","12.C2","13.A1","22.D4","23.A1"].map(F.tier),["start","start","next","next","far","far","full"]);
  const weak=(words,l="start")=>F.weak({words},l)?.show;
  assert.equal(weak([w("the","nao"),w("cat")]),undefined,"palavrinha não é apontada no Começo");assert.equal(weak([w("the","nao"),w("cat")],"next"),"the");
  assert.equal(weak([w("the","nao"),w("walks","nao",{ending:true}),w("dog","nao")]),"dog","a palavra de peso vem antes do final que faltou");assert.equal(weak([w("walks","nao",{ending:true}),w("home")]),"walks");
  assert.match(F.tip("walks"),/som do \*s\*/);assert.doesNotMatch(F.tip("this")+F.tip("bus")+F.tip("always"),/Termine com o som do \*s\*/);
}
console.log("ok tolerância por nível e uma palavra só para melhorar");
