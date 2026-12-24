// SPDX-License-Identifier: AGPL-3.0-only
// The migration 040, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {ana,bia,carla,dan} from "./db-fixture.mjs";
import {database,file} from "./reports-fixture.mjs";

let serial=0;
const person=n=>"d0000000-0000-4000-8000-"+String(n).padStart(12,"0"),id=()=>(++serial).toString(16).padStart(16,"0"),today=()=>new Date().toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"});
const fault=(more={})=>({tipo:"error",nome:"TypeError: x is null",onde:"core/rooms.js:12:3",detalhe:"at draw (core/rooms.js:12:3)",vezes:1,dia:today(),...more});
const use=(falhas=[fault()],more={})=>({v:1,id:id(),origem:"use",versao:"1.2.1",aparelho:"samsung SM-A356E",sistema:"Android 16",navegador:"Chrome 143",idioma:"pt-BR",falhas,...more});
const run=(falhas=[],more={})=>use(falhas,{origem:"test",passou:66-falhas.length,total:66,...more});
const denied=error=>error.code==="42501";

test("040: o app avisa, ninguém de fora lê, e cada limite vale",async()=>{
  const {db,rows,guest,signIn}=await database();
  const send=async(who,report)=>(await rows("select public.lance_report_fault($1,$2) as r",[person(who),JSON.stringify(report)]))[0].r;
  try {
    await db.exec(await file("optional","030_content_reports.sql"));await db.exec(await file("optional","040_app_faults.sql"));
    await guest();
    const first=use();assert.deepEqual(await send(1,first),{status:"sent"});assert.deepEqual(await send(1,first),{status:"repeated"});
    for(const table of ["fault_reports","faults","fault_origins"])for(const sql of [`select * from lance_admin.${table}`,`delete from lance_admin.${table}`])await assert.rejects(rows(sql),denied,sql);
    const panel=["lance_admin_faults()","lance_admin_test_runs()","lance_admin_faults_waiting()",`lance_admin_decide_faults(array['${person(1)}'::uuid],'resolved')`];
    for(const call of panel)await assert.rejects(rows("select * from public."+call),denied,call);
    await assert.rejects(rows("select lance_admin.prune_faults(current_date)"),denied);
    await signIn(dan);for(const call of panel)await assert.rejects(rows("select * from public."+call),denied,call);
    // Teste do app só vale vindo da equipe.
    await assert.rejects(send(1,run()),denied);await guest();await assert.rejects(send(1,run()),denied);
    for(const [name,bad] of Object.entries({
      "campo a mais":use(undefined,{conta:"x"}),"campo a mais na falha":use([fault({texto:"oi"})]),"sem falha":use([]),"falhas demais":use(Array.from({length:21},()=>fault())),
      "tipo":use([fault({tipo:"nada"})]),"tipo de teste no uso":use([fault({tipo:"test"})]),"nome vazio":use([fault({nome:" "})]),"nome grande":use([fault({nome:"a".repeat(161)})]),
      "detalhe grande":use([fault({detalhe:"a".repeat(601)})]),"vezes":use([fault({vezes:0})]),"vezes texto":use([fault({vezes:"1; drop"})]),"dia":use([fault({dia:"ontem"})]),"dia que não existe":use([fault({dia:"2026-02-31"})]),
      "versão":use(undefined,{versao:"<b>"}),"idioma":use(undefined,{idioma:"xx"}),"aparelho grande":use(undefined,{aparelho:"a".repeat(61)}),"passou sem ser teste":use(undefined,{passou:1,total:2}),
      "falha que não é objeto":use(["x"]),"falhas que não é lista":use(undefined,{falhas:{}}),"controle":use([fault({nome:"a\u0007"})]),"versão do formato":use(undefined,{v:2}),"enorme":use([fault({detalhe:"a".repeat(3e6)})]),"identificador":use(undefined,{id:"1"})
    }))await assert.rejects(send(1,bad),error=>["22023","22P05"].includes(error.code),name);
    for(const bad of ["[]","null","5",'"x"'])await assert.rejects(rows("select public.lance_report_fault($1,$2)",[person(1),bad]),error=>error.code==="22023");
    // Código em texto é só texto.
    assert.equal((await send(2,use([fault({nome:"'); drop table lance_admin.faults; -- <img src=x onerror=alert(1)>"})]))).status,"sent");
    // Dia fora do lugar é trazido para perto, sem derrubar o aviso.
    assert.equal((await send(2,use([fault({nome:"relógio",dia:"2099-01-01"})]))).status,"sent");
    // Dez por dia para cada aparelho, quarenta por rede.
    for(let i=0;i<9;i++)assert.equal((await send(1,use())).status,"sent");assert.deepEqual(await send(1,use()),{status:"daily"});
    let sent=0,full=0;for(let i=0;i<40;i++)(await send(100+i,use())).status==="sent"?sent++:full++;assert.equal(sent,28);assert.equal(full,12);
    await guest("203.0.113.9");assert.equal((await send(300,use([fault({vezes:7})],{versao:"1.2.0",aparelho:"motorola"}))).status,"sent");
    await db.exec("reset role");
    const kept=JSON.stringify([await rows("select * from lance_admin.fault_reports"),await rows("select day,encode(code,'hex') c,total from lance_admin.fault_origins")]);
    assert.equal(/203\.0\.113/.test(kept),false,"o endereço não fica");
    // Limite geral do dia.
    await db.query(`insert into lance_admin.fault_reports(sender,request,team,source,app_version,device,system,browser,language) select gen_random_uuid(),lpad(to_hex(n+1000000),16,'0'),false,'use','1.2.1','','','','en' from generate_series(1,500) n`);
    await guest("203.0.113.10");assert.deepEqual(await send(400,use()),{status:"full"});
    // A equipe não para no limite geral, e o teste do app chega com o número certo.
    await signIn(ana);assert.equal((await send(500,run([fault({tipo:"test",nome:"games.bot",onde:"games",detalhe:"O bot não respondeu ao lance."})]))).status,"sent");assert.equal((await send(500,run())).status,"sent");
    await assert.rejects(send(500,run([],{passou:67})),error=>error.code==="22023");
    const runs=await rows("select * from public.lance_admin_test_runs()");assert.deepEqual(runs.map(x=>[x.passed,x.total,x.failed]).sort(),[[65,66,["games.bot"]],[66,66,[]]]);
    // Falhas iguais juntas, com quantas pessoas e em quais versões; o número de quem mandou não sai.
    const list=await rows("select * from public.lance_admin_faults()"),top=list[0];
    assert.equal(top.name,"TypeError: x is null");assert.equal(Number(top.people),30);assert.equal(Number(top.total),10+28+7);assert.deepEqual(top.versions,["1.2.0","1.2.1"]);assert.equal(top.samples.length,5);
    assert.equal(/d0000000/.test(JSON.stringify(list)),false);assert.equal(Number((await rows("select public.lance_admin_faults_waiting() n"))[0].n),4);
    assert.equal((await rows("select * from public.lance_admin_faults('new','1.2.0')")).length,1);
    await assert.rejects(rows("select * from public.lance_admin_faults('x')"),error=>error.code==="22023");
    // Resolver tira da fila e fica no registro; quem só cuida de denúncias não abre.
    assert.equal((await rows("select public.lance_admin_decide_faults($1,'resolved') n",[top.ids]))[0].n,top.ids.length);
    assert.equal(Number((await rows("select public.lance_admin_faults_waiting() n"))[0].n),3);assert.equal((await rows("select * from public.lance_admin_faults('resolved')")).length,1);
    assert.equal((await rows("select action from public.lance_admin_audit() limit 1"))[0].action,"fault.review");
    await db.query("select public.lance_admin_set_member($1,'moderator',array['reports.review'])",[bia]);await db.query("select public.lance_admin_set_member($1,'administrator',array['community.review'])",[carla]);
    await signIn(bia);await assert.rejects(rows("select * from public.lance_admin_faults()"),denied);await signIn(carla);assert.equal((await rows("select * from public.lance_admin_faults()")).length,3);
    // Pela API, função que trava linha não pode ser STABLE.
    await db.exec("reset role");assert.deepEqual(await rows("select proname from pg_proc where proname in ('lance_admin_faults','lance_admin_test_runs','lance_admin_decide_faults','lance_admin_faults_waiting','lance_report_fault') and provolatile<>'v'"),[]);
    // Noventa dias, e desfazer.
    await db.exec("update lance_admin.fault_reports set received_at=now()-interval '91 days'");await guest("203.0.113.11");assert.equal((await send(600,use())).status,"sent");
    await db.exec("reset role");assert.equal(Number((await rows("select count(*) n from lance_admin.faults"))[0].n),1);
    await db.exec(await file("optional","040_app_faults.down.sql"));await guest();assert.equal((await rows("select to_regprocedure('public.lance_report_content(uuid,jsonb)') is not null ok"))[0].ok,true);
    await db.exec("reset role");await db.exec(await file("optional","040_app_faults.sql"));
  } finally {await db.close();}
});
