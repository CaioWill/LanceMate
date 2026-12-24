// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que o app guarda e manda quando algo dá errado: nada que a pessoa escreveu, nada sem permissão, nada em dobro.
const assert=require("node:assert/strict"),{create,clean,spots,PATH}=require("../app/core/app-faults.js");
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};
const server=()=>{const s={got:[],status:"sent",http:200,code:null,down:false,post:async(path,body,token)=>{assert.equal(path,PATH);if(s.down)throw new TypeError("Failed to fetch");s.got.push({...JSON.parse(body),token});return {ok:s.http<300,status:s.http,json:async()=>s.http<300?{status:s.status}:{code:s.code}};}};return s;};
let time=Date.UTC(2026,11,24,15);
const make=(more={})=>{const store=more.store||memory(),s=server(),app=create({store,now:()=>time,facts:()=>({version:"1.2.1",model:"samsung SM-A356E",system:"Android 16",browser:"Chrome 143"}),config:async()=>({}),transport:()=>s.post,...more});return {app,s,store};};
(async()=>{
  // mensagem limpa
  assert.equal(clean('Unexpected token "minha senha 123" at'),"Unexpected token “…” at");
  assert.equal(clean("can't read 'abacaxi doce' of null"),"can't read “…” of null");
  assert.equal(clean("fale com caio@example.com em https://x.y/z?k=1"),"fale com (e-mail) em (endereço)");
  assert.equal(clean("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc 12345678"),"(código).abc (número)");
  assert.equal(clean("a".repeat(24)+" "+"b ".repeat(400)).length<=160,true);assert.equal(clean("a\u0000\u0007b"),"a b");
  assert.deepEqual(spots("TypeError: x\n    at draw (https://appassets.androidplatform.net/assets/core/rooms.js?v=1:12:3)\n    at https://appassets.androidplatform.net/assets/index.html:40:9\n    at eval (https://fora.example/mal.js:1:1)"),["core/rooms.js:12:3","index.html:40:9"]);
  // sem permissão não sai nada, e a pergunta só existe quando há o que contar
  {const {app,s}=make();assert.equal(app.asks(),false);
    const e=new TypeError('Cannot read properties of null (reading "x")');e.stack="TypeError\n at a (http://h/core/a.js:1:2)";
    app.error(e);app.error(e);assert.equal(app.asks(),true);assert.equal(await app.flush(),"ask");assert.equal(s.got.length,0);
    assert.equal(app.choose(true),true);assert.equal(app.asks(),false);assert.equal(await app.flush(),"sent");assert.equal(s.got.length,1);
    const r=s.got[0].report;assert.equal(r.falhas.length,1);assert.equal(r.falhas[0].vezes,2);assert.equal(r.falhas[0].onde,"core/a.js:1:2");assert.equal(r.falhas[0].nome,"TypeError: Cannot read properties of null (reading “…”)");
    assert.deepEqual(Object.keys(r).sort(),["aparelho","falhas","id","idioma","navegador","origem","sistema","v","versao"]);assert.equal(s.got[0].token,"");assert.equal(await app.flush(),"none");}
  // disse não: apaga o que tinha e não guarda mais
  {const {app,s,store}=make();app.note("error","x");app.choose(false);assert.equal(app.waiting(),false);assert.equal(app.note("error","y"),null);assert.equal(await app.flush(),"none");assert.equal(s.got.length,0);assert.equal(store.getItem("lcFaultSender"),null);}
  // cancelar e ficar sem internet não são defeito
  {const {app}=make();for(const e of [new DOMException("x","AbortError"),new TypeError("Failed to fetch"),Object.assign(new Error("z"),{name:"TimeoutError"})])assert.equal(app.error(e),null);assert.equal(app.waiting(),false);}
  // sem internet espera, não repete e manda com o mesmo número
  {const {app,s}=make();app.choose(true);app.note("closed","O app fechou");s.down=true;assert.equal(await app.flush(),"later");app.note("error","outro");time+=6e5;s.down=false;assert.equal(await app.flush(),"sent");
    assert.equal(s.got.length,2);assert.deepEqual(s.got.map(x=>x.report.falhas[0].nome),["O app fechou","outro"]);assert.notEqual(s.got[0].report.id,s.got[1].report.id);}
  // limite do dia: guarda e tenta no dia seguinte; formato recusado não trava a fila
  {const {app,s}=make();app.choose(true);app.note("error","a");s.status="daily";assert.equal(await app.flush(),"daily");time+=36e5;assert.equal(await app.flush(),"later");time+=864e5;s.status="sent";assert.equal(await app.flush(),"sent");
    app.note("error","b");s.http=400;s.code="22023";assert.equal(await app.flush(),"none");assert.equal(app.waiting(),false);}
  // oito avisos por dia, no máximo, de quem não é da equipe
  {const {app,s}=make();app.choose(true);for(let i=0;i<9;i++){app.note("error","n"+String.fromCharCode(97+i));await app.flush();}assert.equal(s.got.length,8);time+=864e5;await app.flush();assert.equal(s.got.length,9);}
  // teste do app: só com a conta da equipe, e o que passou inteiro também vai
  {let token="";const {app,s}=make({token:()=>token,team:()=>true});app.run(65,66,[{id:"games.bot",area:"games",detail:'no answer in 60 s "x"'}]);app.run(66,66,[]);assert.equal(await app.flush(),"none");assert.equal(s.got.length,0);
    token="a.b.c";assert.equal(await app.flush(),"sent");assert.deepEqual(s.got.map(x=>[x.report.origem,x.report.passou,x.report.total,x.report.falhas.length,x.token]),[["test",65,66,1,"a.b.c"],["test",66,66,0,"a.b.c"]]);assert.equal(s.got[0].report.falhas[0].detalhe,"no answer in 60 s “…”");
    app.run(66,66,[]);s.http=403;assert.equal(await app.flush(),"none");assert.equal(app.waiting(),false);}
  // fechamentos do Android: o que é de antes da primeira abertura não conta, e cada um conta uma vez
  {const {app}=make();const old={at:time-1e6,kind:"closed"};app.exits([old]);assert.equal(app.waiting(),false);
    const list=[old,{at:time+5,kind:"closed",name:"java.lang.NullPointerException",place:"MainActivity.java:12"},{at:time+9,kind:"frozen"},{at:time+10,kind:"outro"}];assert.equal(app.exits(list),2);assert.equal(app.exits(list),0);app.choose(true);}
  // memória estragada não derruba nada
  for(const bad of ["{","[]","5",'{"list":5,"runs":{},"out":3}']){const store=memory();store.setItem("lcFaults",bad);const {app}=make({store});assert.equal(app.waiting(),false);app.note("error","ok");assert.equal(app.waiting(),true);}
  console.log("Falhas do app: limpeza, permissão, fila, limites, testes e fechamentos.");
})().catch(error=>{console.error(error);process.exitCode=1;});
