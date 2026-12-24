// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Fila dos relatos: não repete, não perde, para no limite e continua no dia seguinte.
const assert=require("node:assert/strict"),R=require("../app/core/report-send.js");
const shop=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
let n=0;const item=(more={})=>({v:1,id:(++n).toString(16).padStart(16,"0"),curso:"ingles",unidade:"c1",item:"c1.A1",parte:"frase",categoria:"outro",trecho:"a",esperado:"b",texto:"",versao:"1.2.0",idioma:"pt-BR",data:"2026-12-23T12:00:00Z",estado:"fila",...more});
/* servidor de mentira com as mesmas respostas da 030 */
function server({limit=5}={}){const got=new Map(),o={got,down:false,answer:null,calls:0,post:async(path,body,token)=>{o.calls++;assert.equal(path,R.PATH);if(o.down)throw new TypeError("Failed to fetch");if(o.answer)return o.answer(token);const {sender_code,report}=JSON.parse(body);const reply=x=>({ok:true,status:200,json:async()=>x});
  if(got.has(report.id))return reply({status:"repeated"});if(!token&&[...got.values()].filter(x=>x.s===sender_code&&x.day===o.day).length>=limit)return reply({status:"daily"});got.set(report.id,{report,s:sender_code,day:o.day});return reply({status:"sent"});},day:1};return o;}
const T=Date.parse("2026-12-23T15:00:00Z"),fail=(status,code)=>async()=>({ok:false,status,json:async()=>({code})});
(async()=>{
  /* o que sai do aparelho: só os campos combinados */
  let x=item({resposta:"não deveria ir",segredo:"x"});assert.deepEqual(Object.keys(R.payload(x)).sort(),["categoria","curso","esperado","id","idioma","item","parte","texto","trecho","unidade","v","versao"]);
  x=item({categoria:"resposta",resposta:"I'm a student"});assert.equal(R.payload(x).resposta,"I'm a student");
  /* seis relatos: cinco vão, o sexto espera e vai amanhã, uma vez só */
  let s=server(),store=shop(),list=Array.from({length:6},()=>item()),saves=0;const go=(t=T,o={})=>R.flush(list,{post:s.post,store,save:()=>saves++,now:()=>t,...o});
  let r=await go();assert.deepEqual([r.sent,r.left,r.why],[5,1,"daily"]);assert.equal(saves,5);assert.equal(R.message({...r}),"Você já mandou 5 hoje. Este fica guardado e vai amanhã.");
  const calls=s.calls;r=await go(T+36e5,{force:true});assert.deepEqual([r.sent,r.why,s.calls],[0,"daily",calls],"não insiste no mesmo dia");
  s.day=2;r=await go(T+864e5);assert.deepEqual([r.sent,r.left,r.why],[1,0,null]);assert.equal(s.got.size,6);assert(list.every(x=>x.estado==="enviado"));
  assert.equal(new Set([...s.got.values()].map(x=>x.s)).size,1,"o mesmo número aleatório");assert.match(store.getItem("lcReportSender"),/^[0-9a-f-]{36}$/);
  /* sem internet: guarda, espera dez minutos, manda quando a pessoa pede ou depois; resposta perdida no caminho não repete */
  s=server();store=shop();list=[item(),item()];s.down=true;r=await go();assert.deepEqual([r.sent,r.left,r.why],[0,2,"later"]);assert.match(R.message(r),/2 relatos guardados neste aparelho. Eles vão quando a conexão voltar/);
  s.down=false;r=await go(T+6e4);assert.equal(r.why,"later");assert.equal(s.got.size,0);r=await go(T+6e4,{force:true});assert.equal(r.sent,2);
  list=[item()];const lost=s.post;let first=true;s.post=async(...a)=>{const o=await lost(...a);if(first){first=false;throw new TypeError("caiu");}return o;};r=await go();assert.equal(r.why,"later");r=await go(T,{force:true});assert.deepEqual([r.sent,s.got.size],[1,3],"já estava lá: conta como enviado, sem repetir");
  /* só vai o que a pessoa mandou enviar */
  s=server();store=shop();list=[item({estado:"guardado"})];r=await go();assert.deepEqual([r.sent,s.calls,r.why],[0,0,null]);
  /* relógio errado: pausa no futuro não prende para sempre */
  s=server();store=shop();list=[item()];s.down=true;await go(T+400*864e5);s.down=false;r=await go(T);assert.equal(r.sent,1);
  store.setItem("lcReportPause","{lixo");list=[item()];r=await go();assert.equal(r.sent,1);
  /* servidor parado, função que ainda não existe e formato recusado */
  for(const f of [fail(503),fail(404,"PGRST202"),fail(540)]){store=shop();list=[item()];s=server();s.answer=f;r=await go();assert.deepEqual([r.why,list[0].estado],["later","fila"]);}
  store=shop();list=[item(),item()];s=server();s.answer=fail(400,"22023");r=await go();assert.deepEqual([list.map(x=>x.estado),r.left],[["recusado","recusado"],0]);
  /* bloqueio com prazo; sessão vencida cai para o envio comum; a equipe não para no limite */
  store=shop();list=[item()];s=server();s.answer=async()=>({ok:true,status:200,json:async()=>({status:"blocked",until:new Date(T+7*864e5).toISOString()})});r=await go();assert.equal(r.why,"blocked");assert.match(R.message(r),/pausado até 30\/12\/2026/);s.answer=null;assert.equal((await go(T+864e5)).why,"blocked");assert.equal((await go(T+8*864e5)).sent,1);
  store=shop();list=[item()];s=server();const plain=s.post;s.post=async(p,b,t)=>t?{ok:false,status:401,json:async()=>null}:plain(p,b,t);assert.equal((await go(T,{token:"a.b.c"})).sent,1);
  store=shop();list=Array.from({length:9},()=>item());s=server();await go();assert.equal((await go(T,{token:"a.b.c"})).sent,4,"a equipe manda o resto na hora");
  /* desligado sem "reports": true, e nunca para outro endereço */
  const cfg=async c=>R.config(async()=>({ok:true,json:async()=>c}));const good={url:"https://abc.supabase.co",publishableKey:"sb_publishable_test_only_0000000000000",reports:true};
  assert.deepEqual(await cfg(good),{url:good.url,key:good.publishableKey});for(const bad of [{...good,reports:undefined},{...good,url:"https://abc.supabase.co.evil.example"},{...good,url:"http://abc.supabase.co"},{...good,publishableKey:"sb_secret_x"},null])assert.equal(await cfg(bad),null);
  assert.equal(await R.config(async()=>{throw new Error("x");}),null);
  console.log("ok relatos: fila, limite diário, sem internet, bloqueio, equipe e envio desligado por padrão");
})().catch(e=>{console.error(e);process.exit(1);});
