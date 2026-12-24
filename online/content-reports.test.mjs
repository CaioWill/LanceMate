// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 030, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {ana,bia,carla,dan} from "./db-fixture.mjs";
import {database,file} from "./reports-fixture.mjs";

let serial=0;
const person=n=>"c0000000-0000-4000-8000-"+String(n).padStart(12,"0"),id=()=>(++serial).toString(16).padStart(16,"0");
const base=(more={})=>({v:1,id:id(),curso:"ingles",unidade:"c1",item:"c1.A1",parte:"frase",categoria:"portugues",trecho:"Eu sou estudante.",esperado:"I am a student.",texto:"",versao:"1.2.0",idioma:"pt-BR",...more});
const denied=error=>error.code==="42501",code=value=>error=>error.code===value;

test("Proposta 030: qualquer pessoa manda, ninguém de fora lê, e cada limite vale",async()=>{
  const {db,rows,guest,signIn}=await database();
  const send=async(who,report)=>(await rows("select public.lance_report_content($1,$2) as r",[person(who),JSON.stringify(report)]))[0].r;
  try {
    await db.exec(await file("optional","030_content_reports.sql"));
    await guest();
    const first=base({categoria:"resposta",resposta:"I'm a student"});
    assert.deepEqual(await send(1,first),{status:"sent"});assert.deepEqual(await send(1,first),{status:"repeated"},"o mesmo envio duas vezes conta uma");
    // Só acrescentar: nem ler, nem mudar, nem apagar, nem chamar o painel.
    for(const table of ["content_reports","report_blocks","report_days","report_origins"])for(const sql of [`select * from lance_admin.${table}`,`delete from lance_admin.${table}`])await assert.rejects(rows(sql),denied,sql);
    const panel=["lance_admin_content_reports()","lance_admin_report_blocks()","lance_admin_content_waiting()",`lance_admin_decide_content(array['${person(1)}'::uuid],'resolved')`,`lance_admin_block_reporter('${person(1)}','x',1)`,`lance_admin_unblock_reporter('${person(1)}')`];
    for(const call of panel)await assert.rejects(rows("select * from public."+call),denied,call);
    await assert.rejects(rows("select lance_admin.prune_content_reports(current_date)"),denied);
    // Uma conta comum também não abre o painel.
    await signIn(dan);for(const call of panel)await assert.rejects(rows("select * from public."+call),denied,call);await guest();
    // Formato: nada além do combinado entra.
    for(const [name,bad] of Object.entries({
      "campo desconhecido":base({audio:"AAAA"}),"e-mail":base({email:"a@b.c"}),"sem item":base({item:""}),"número no texto":base({texto:5}),"falta campo":(({versao,...x})=>x)(base()),
      "curso":base({curso:"frances"}),"categoria":base({categoria:"nada"}),"idioma":base({idioma:"xx"}),"versão":base({v:2}),"identificador":base({id:"1"}),
      "resposta sem permissão":base({resposta:"I am"}),"texto grande":base({texto:"a".repeat(501)}),"texto enorme":base({texto:"a".repeat(5e6)}),"trecho grande":base({trecho:"b".repeat(301)}),"controle":base({texto:"a\u0007b"}),"zero":base({texto:"a\u0000b"})
    }))await assert.rejects(send(1,bad),error=>["22023","22P05"].includes(error.code),name);
    for(const bad of ["[]","null","5",'"x"'])await assert.rejects(rows("select public.lance_report_content($1,$2)",[person(1),bad]),code("22023"));
    // Texto com código entra como texto, sem efeito.
    const evil="'); drop table lance_admin.content_reports; -- <img src=x onerror=alert(1)> \\u0001 \\\\u0007";
    assert.equal((await send(1,base({texto:evil,item:"c1.A2"}))).status,"sent");
    // Cinco por dia para cada pessoa; o recusado não ocupa lugar e vai no dia seguinte.
    for(let i=0;i<3;i++)assert.equal((await send(1,base())).status,"sent");
    const sixth=base();assert.deepEqual(await send(1,sixth),{status:"daily"});assert.equal((await send(2,base())).status,"sent","outra pessoa continua");
    await db.exec("reset role;update lance_admin.content_reports set received_at=received_at-interval '1 day'");await guest();assert.equal((await send(1,sixth)).status,"sent");
    // Trocar de número não dá envio sem fim: a mesma rede para em 40, outra segue.
    let sent=0,full=0;for(let i=0;i<45;i++){const {status}=await send(100+i,base({item:"c2.B1"}));status==="sent"?sent++:full++;}
    assert.ok(sent<=40&&full>=5);await guest("203.0.113.8");assert.equal((await send(300,base())).status,"sent");
    // Nada do endereço fica guardado, nem legível, nem depois do dia.
    await db.exec("reset role");
    const kept=JSON.stringify([await rows("select * from lance_admin.content_reports"),await rows("select day,encode(secret,'hex') s from lance_admin.report_days"),await rows("select day,encode(code,'hex') c,total from lance_admin.report_origins")]);assert.doesNotMatch(kept,/203\.0\.113|198\.51/);
    await db.exec("update lance_admin.report_days set day=day-1 where false;insert into lance_admin.report_days values(current_date-3,'\\x00');insert into lance_admin.report_origins values(current_date-3,'\\x01',9)");
    // Limite geral.
    await db.query(`insert into lance_admin.content_reports(sender,request,team,course,unit,item,part,category,excerpt,expected,note,app_version,language)
      select gen_random_uuid(),lpad(to_hex(n+1000000),16,'0'),false,'xadrez','','p'||n,'','outro','','','','1','pt-BR' from generate_series(1,500) n`);
    await guest("203.0.113.9");assert.deepEqual(await send(400,base()),{status:"full"});
    await db.exec("reset role");assert.equal((await rows("select count(*)::int n from lance_admin.report_days where day<current_date-1"))[0].n,0,"códigos de dias passados somem");
    // A equipe não tem limite.
    await db.query("insert into lance_admin.members values($1,'contributor',array[]::text[])",[carla]);
    for(const who of [ana,carla]){await signIn(who);for(let i=0;i<8;i++)assert.equal((await send(500,base({item:"c3.A1"}))).status,"sent");}
  } finally {await db.close();}
});

test("Proposta 030: painel, decisão, bloqueio com prazo e desfazer",async()=>{
  const {db,rows,guest,signIn}=await database();
  const send=async(who,report)=>(await rows("select public.lance_report_content($1,$2) as r",[person(who),JSON.stringify(report)]))[0].r;
  try {
    await db.exec(await file("optional","030_content_reports.sql"));await guest();
    await send(1,base({categoria:"resposta",resposta:"I'm a student",texto:"Eu usei a forma curta"}));await send(2,base({texto:"b"}));await send(2,base({item:"c1.A2"}));await send(3,base({curso:"xadrez",unidade:"",item:"puzzle:00a1",parte:"solution",categoria:"solucao"}));
    await signIn(ana);
    const list=await rows("select * from public.lance_admin_content_reports()");
    assert.deepEqual(list.map(r=>[r.course,r.item,Number(r.total),Number(r.people)]),[["ingles","c1.A1",2,2],["xadrez","puzzle:00a1",1,1],["ingles","c1.A2",1,1]],"o mais repetido vem primeiro");
    const detail=list[0].reports.find(r=>r.answer);assert.deepEqual([detail.answer,detail.expected,detail.excerpt,detail.note],["I'm a student","I am a student.","Eu sou estudante.","Eu usei a forma curta"]);
    assert.doesNotMatch(JSON.stringify(list),/c0000000-0000/,"o número de quem mandou não sai do banco");
    assert.deepEqual((await rows("select * from public.lance_admin_content_reports('new','xadrez')")).map(r=>r.course),["xadrez"]);assert.deepEqual(await rows("select * from public.lance_admin_content_reports('new',null,1)"),[]);
    assert.equal(Number((await rows("select public.lance_admin_content_waiting() n"))[0].n),4);
    const ids=list[0].reports.map(r=>r.id),decide=async(l,s)=>(await rows("select public.lance_admin_decide_content($1,$2) n",[l,s]))[0].n;
    assert.equal(await decide(ids,"resolved"),2);assert.equal(await decide(ids,"resolved"),0,"repetir não muda nada");assert.equal((await rows("select * from public.lance_admin_content_reports('resolved')"))[0].item,"c1.A1");
    assert.equal(await decide(ids,"new"),2,"reabrir");assert.equal(await decide([ids[0]],"declined"),1);
    for(const [l,s] of [[[],"resolved"],[ids,"apagar"],[null,"resolved"],[[null],"new"]])await assert.rejects(decide(l,s),code("22023"));
    // Bloqueio: pede o autenticador, tem motivo e prazo, vale só para relatos daquela pessoa e desfaz.
    const target=list.find(r=>r.item==="c1.A2").reports[0].id,block=(t,why,days)=>rows("select public.lance_admin_block_reporter($1,$2,$3) b",[t,why,days]);
    await signIn(ana,9999);await assert.rejects(block(target,"ofensa",7),denied);await signIn(ana);
    for(const [t,w,d,c] of [[target,"  ",7,"22023"],[target,"x",0,"22023"],[target,"x",999,"22023"],[person(9),"x",1,"P0404"]])await assert.rejects(block(t,w,d),code(c));
    const [{b}]=await block(target,"Mandou ofensas",7);
    await guest();const held=base({item:"c4.A1"}),answer=await send(2,held);assert.equal(answer.status,"blocked");assert.ok(Math.abs(new Date(answer.until)-Date.now()-7*864e5)<6e4);assert.equal((await send(1,base())).status,"sent","os outros continuam");
    await signIn(ana);assert.deepEqual((await rows("select * from public.lance_admin_report_blocks()")).map(r=>[r.id,r.reason]),[[b,"Mandou ofensas"]]);
    assert.ok((await rows("select * from public.lance_admin_content_reports('new','ingles')")).flatMap(r=>r.reports).find(r=>r.id===target).block_id===b);
    assert.equal((await rows("select public.lance_admin_unblock_reporter($1) ok",[b]))[0].ok,true);assert.equal((await rows("select public.lance_admin_unblock_reporter($1) ok",[b]))[0].ok,false);
    await guest();assert.equal((await send(2,held)).status,"sent","o que ficou guardado vai depois");
    // Prazo vencido solta sozinho.
    await signIn(ana);await block(target,"de novo",1);await db.exec("reset role;update lance_admin.report_blocks set until=now()-interval '1 minute'");await guest();assert.equal((await send(2,base())).status,"sent");
    // Relato da equipe não vira bloqueio; tudo fica no histórico.
    await signIn(ana);await send(9,base({item:"c9.A1"}));const own=(await rows("select * from public.lance_admin_content_reports('new','ingles')")).find(r=>r.item==="c9.A1").reports[0].id;await assert.rejects(block(own,"x",1),code("P0422"));
    assert.deepEqual((await rows("select action from public.lance_admin_audit()")).map(r=>r.action).filter(a=>/^content/.test(a)).sort(),["content.block","content.block","content.review","content.review","content.review","content.unblock"]);
    // Quem só cuida de denúncias não vê relatos.
    await rows("select public.lance_admin_set_member($1,'moderator',array['reports.review'])",[bia]);await signIn(bia);await assert.rejects(rows("select * from public.lance_admin_content_reports()"),denied);
    // Resolvido há mais de 180 dias some; o que espera, fica.
    await db.exec("reset role;update lance_admin.content_reports set received_at=now()-interval '400 days',decided_at=case when decided_at is not null then now()-interval '181 days' end");
    const before=(await rows("select count(*)::int n from lance_admin.content_reports where state='new'"))[0].n;await signIn(ana);await rows("select * from public.lance_admin_content_reports()");await db.exec("reset role");
    assert.deepEqual((await rows("select state,count(*)::int n from lance_admin.content_reports group by 1")),[{state:"new",n:before}]);
    // Desfazer com dados dentro, aplicar de novo, e o resto do painel segue igual.
    const shape=()=>rows("select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' f from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','lance_admin') order by 1");
    await db.exec(await file("optional","030_content_reports.down.sql"));const without=(await shape()).map(r=>r.f);assert(!without.some(f=>/content_report|report_block|reporter|decide_content|content_waiting|report_content/.test(f)));
    await signIn(ana);assert.ok((await rows("select * from public.lance_admin_audit()")).length>0);await db.exec("reset role");
    await db.exec(await file("optional","030_content_reports.sql"));await guest();assert.equal((await send(1,base())).status,"sent");
  } finally {await db.close();}
});

test("028, 029 e 030 juntas: cada uma entra e sai sem mexer nas outras, com dados dentro",async()=>{
  const {db,rows,guest,signIn}=await database();
  const send=async()=>{await guest();return (await rows("select public.lance_report_content($1,$2) as r",[person(1),JSON.stringify(base())]))[0].r.status;};
  const waiting=async()=>{await signIn(ana);const total=(await rows("select public.lance_admin_content_waiting() as r"))[0].r;await db.exec("reset role");return total;};
  const shape=()=>rows("select p.oid::regprocedure::text f,pg_get_functiondef(p.oid) d,p.proacl::text a from pg_proc p where p.pronamespace in ('public'::regnamespace,'lance_admin'::regnamespace) and p.prokind='f' order by 1");
  try {
    const today=await shape();
    for(const name of ["028_admin_people.sql","029_player_measures.sql","030_content_reports.sql"])await db.exec(await file("optional",name));
    assert.equal(await send(),"sent");await signIn(ana);const [{r:measure}]=await rows("select public.lance_admin_measure($1,null,'Aviso de teste') as r",[dan]);assert(measure);await db.exec("reset role");
    await db.exec(await file("optional","029_player_measures.down.sql"));assert.equal(await send(),"sent");assert.equal(await waiting(),2);
    await db.exec(await file("optional","028_admin_people.down.sql"));assert.equal(await send(),"sent");assert.equal(await waiting(),3);
    await db.exec(await file("optional","030_content_reports.down.sql"));assert.deepEqual(await rows("select tablename from pg_tables where schemaname='lance_admin' and tablename in ('content_reports','report_blocks','report_days','report_origins','measures')"),[]);
    assert.deepEqual(await shape(),today,"as funções e permissões voltam exatamente ao que são hoje");
    // Voltar a pôr funciona, e o painel de hoje continua de pé.
    for(const name of ["030_content_reports.sql","028_admin_people.sql","029_player_measures.sql"])await db.exec(await file("optional",name));assert.equal(await send(),"sent");
    await signIn(ana);assert.equal((await rows("select member_role from public.lance_admin_access()"))[0].member_role,"owner");
  } finally {await db.close();}
});
