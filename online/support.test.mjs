// SPDX-License-Identifier: AGPL-3.0-only
// The migration 044 and the "support" function, only in a local database and against a pretend LivePix.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {buildDb} from "./security/attack-suite.mjs";
import {API,HOLD,TOKEN,amountOf,guarded,handleConnect,handleNotice} from "./supabase/functions/support/support.mjs";

// Supabase refuses an update or a delete without "where"; the database of the tests does not, so the text is checked here.
test("apoio: nenhuma mudança sem where",async()=>{
  const text=(await file("044_support.sql")).replace(/--.*$/gm,""),found=text.match(/\b(?:update lance_admin\.|delete from )[^;]*;/g);
  assert(found.length>8);for(const line of found)assert.match(line,/\bwhere\b/,line);
  for(const line of found.filter(line=>/^update lance_admin\.support_settings/.test(line)))assert.match(line,/\bwhere (s\.)?one\b/,line);
});

const no={code:"42501"},ID="61021c7bdabe5e001225b65d",client={id:"cliente-de-teste",secret:"segredo-de-teste"};
const file=name=>readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8");

// LivePix as documented: a notice says little, the API says the amount.
function pretendLivePix() {
  const s={payments:new Map(),messages:new Map(),hooks:[],calls:[],tokens:0,down:false,expired:false,refuse:false,full:[]};
  // full: what each next request finds, by "GET list" or "POST list", with the seconds LivePix asks to wait
  const answer=(status,json,wait)=>({status,ok:status<300,headers:new Headers(wait===undefined||wait===null?{}:{"Retry-After":String(wait)}),json:async()=>json});
  s.fetch=async(url,options={})=>{
    s.calls.push((options.method??"GET")+" "+url);assert.equal(options.redirect,"error");assert(options.signal);
    if(s.down)throw new TypeError("fetch failed");
    if(url===TOKEN){const body=new URLSearchParams(options.body);assert.equal(body.get("grant_type"),"client_credentials");s.tokens++;return s.refuse?answer(401,{error:"invalid_client"}):answer(200,{access_token:"passe-"+s.tokens,expires_in:3600});}
    assert(url.startsWith(API+"/v2/"));const {pathname}=new URL(url),[, ,list,id]=pathname.split("/");
    if(s.expired||options.headers.authorization!=="Bearer passe-"+s.tokens){s.expired=false;return answer(401,{message:"Invalid authentication"});}
    const full=s.full.findIndex(([what])=>what===(options.method??"GET")+" "+list);if(full>=0)return answer(429,{message:"Too many requests"},s.full.splice(full,1)[0][1]);
    if(list==="webhooks"){if(options.method==="POST"){s.hooks.push({id:"h"+s.hooks.length,...JSON.parse(options.body)});return answer(201,{data:s.hooks.at(-1)});}return answer(200,{data:s.hooks});}
    if(id)return s[list].has(id)?answer(200,{data:s[list].get(id)}):answer(404,{message:"not found"});
    return answer(200,{data:[...s[list].values()].slice(0,1)});
  };
  return s;
}
const give=(amount,more={})=>({id:ID,proof:"p",reference:"r",amount,currency:"BRL",createdAt:new Date().toISOString(),...more});

async function stage() {
  const box=await buildDb(),{db,rows,asService}=box,livepix=pretendLivePix(),slept=[];
  const rpc=async(name,args={})=>{await db.exec("reset role;set role service_role");const keys=Object.keys(args);
    try{return (await rows(`select public.${name}(${keys.map((key,i)=>key+"=>$"+(i+1)).join(",")}) r`,Object.values(args)))[0].r;}finally{await db.exec("reset role");}};
  const key=async()=>(await rpc("lance_support_link")).key;
  const notice=async(body,k)=>guarded(async()=>handleNotice({key:k??await key(),text:typeof body==="string"?body:JSON.stringify(body),rpc,client,fetch:livepix.fetch}));
  const told=(id=ID,more={})=>notice({userId:"u",clientId:client.id,event:"new",resource:{id,reference:"r",type:"payment"},...more});
  const connect=(allowed=true)=>guarded(()=>handleConnect({allowed:async()=>allowed,address:"https://x.supabase.co/functions/v1/support",rpc,client,fetch:livepix.fetch,sleep:async ms=>{slept.push(ms);}}));
  const look=async(address)=>{await box.asGuest(address);const answer=(await rows("select public.lance_support() r"))[0].r;await asService();return answer;};
  const raised=async()=>(await look()).goals.map(goal=>goal.raised);
  const entries=async()=>{await asService();return rows("select source,ref,cents::int,month::text from lance_admin.support_entries order by at,ref");};
  return {...box,livepix,slept,rpc,key,notice,told,connect,look,raised,entries};
}

test("apoio: aviso falso, repetido, trocado e fora do ar",async()=>{
  const s=await stage(),{db,livepix}=s;
  try {
    // Before it is connected nothing counts
    livepix.payments.set(ID,give(5000));assert.equal((await s.told()).body.message,"ignored");
    assert.equal((await s.connect(false)).status,403);assert.equal(livepix.calls.length,0,"who is not the owner makes no request");
    assert.deepEqual(await s.connect(),{status:200,body:{connected:true}});assert.deepEqual(await s.connect(),{status:200,body:{connected:true}});
    assert.equal(livepix.hooks.length,1,"one address, even turning it on twice");assert.equal(livepix.tokens,1,"the pass is reused");
    assert.equal(livepix.hooks[0].url,"https://x.supabase.co/functions/v1/support/"+await s.key());

    // Wrong address: nothing is asked from LivePix and nothing is kept
    const before=livepix.calls.length;for(const wrong of ["","x".repeat(64),(await s.key()).slice(1),(await s.key())+"0"])assert.equal((await s.notice({event:"new",clientId:client.id,resource:{id:ID,type:"payment"}},wrong)).status,404);
    for(const body of ["","{","[]","null",'{"resource":{"id":"../../wallet"}}','{"resource":{"id":7}}',{event:"new",clientId:client.id,resource:{id:ID+"/../x",type:"payment"}}])assert.equal((await s.notice(body)).status,400,JSON.stringify(body));
    for(const more of [{clientId:"outro"},{event:"cancelled"},{resource:{id:ID,type:"message"}}])assert.equal((await s.told(ID,more)).body.message,"ignored");
    assert.equal(livepix.calls.length,before);assert.deepEqual(await s.entries(),[]);

    // The amount written in the notice means nothing
    const lie=await s.told(ID,{amount:99999999,resource:{id:ID,type:"payment",amount:99999999}});assert.equal(lie.body.message,"counted");
    assert.deepEqual((await s.entries()).map(({source,ref,cents})=>[source,ref,cents]),[["livepix","livepix:"+ID,5000]]);
    assert.equal((await s.told()).body.message,"repeated");assert.deepEqual(await s.raised(),[5000,0,0]);
    // An invented identifier, another currency, the donation used to test, an answer about another payment
    assert.equal((await s.told("naoexiste123")).status,404);
    const other=async(id,data)=>{livepix.payments.set(id,data);return (await s.told(id));};
    assert.equal((await other("moeda12345",give(9000,{id:"moeda12345",currency:"USD"}))).body.message,"ignored");
    assert.equal((await other("teste12345",give(9000,{id:"teste12345",createdAt:"2026-12-24T22:00:00-03:00"}))).body.message,"old");
    assert.equal((await other("trocado123",give(9000))).status,503);assert.equal((await other("negativo12",give(-9000,{id:"negativo12"}))).body.message,"ignored");
    assert.deepEqual(await s.raised(),[5000,0,0]);

    // Out of service: LivePix is told to try again, and the donation enters later. An expired pass is changed once
    livepix.payments.set("depois1234",give(1000,{id:"depois1234"}));livepix.down=true;assert.equal((await s.told("depois1234")).status,503);livepix.down=false;
    livepix.expired=true;assert.equal((await s.told("depois1234")).status,503);assert.equal((await s.told("depois1234")).status,503,"twenty seconds between two passes");
    assert.equal(livepix.tokens,1);await db.exec("update lance_admin.support_settings set token_asked_at=now()-interval '1 minute'");
    assert.equal((await s.told("depois1234")).body.message,"counted");assert.equal(livepix.tokens,2);
    // A refused key does not turn into a storm of requests
    await db.exec("update lance_admin.support_settings set token=null,token_asked_at=null");livepix.refuse=true;
    assert.deepEqual(await s.connect(),{status:409,body:{error:"refused"}});for(let i=0;i<5;i++)assert.equal((await s.told("naoexiste9")).status,503);assert.equal(livepix.tokens,3);
    await db.exec("update lance_admin.support_settings set token_asked_at=null,token_asks=40");assert.deepEqual(await s.rpc("lance_support_token"),{wait:true},"40 a day");
    livepix.refuse=false;
    // A flood with the right address stops at 60 a minute
    await db.exec("update lance_admin.support_settings set look_minute=date_trunc('minute',now()),looks=60");assert.equal((await s.told()).status,429);
    // Nothing about the person, anywhere
    await s.asService();const columns=await s.rows("select column_name c from information_schema.columns where table_schema='lance_admin' and table_name='support_entries' order by 1");
    assert.deepEqual(columns.map(row=>row.c),["at","cents","dollar","id","month","ref","source","undoes","usd","way"]);
  } finally {await db.close();}
});

test("apoio: doação que só existe como mensagem, sem guardar nome nem texto",async()=>{
  const s=await stage(),{db,livepix}=s;
  try {
    assert.deepEqual(await s.connect(),{status:409,body:{error:"empty"}},"without a donation to look at, no guess");
    const message=give(2100,{username:"Pessoa Inventada",message:"parabéns",fee:100,coverFees:true,flagged:false});livepix.messages.set(ID,message);
    assert.equal((await s.connect()).status,200);assert.equal((await s.told()).body.message,"ignored","only one kind counts");
    const answer=await s.told(ID,{resource:{id:ID,type:"message"}});assert.deepEqual(answer,{status:200,body:{message:"counted"}});assert.deepEqual(await s.raised(),[2000,0,0]);
    await s.asService();for(const {t} of await s.rows("select table_name t from information_schema.tables where table_schema='lance_admin' and table_name like 'support%'"))
      assert(!JSON.stringify(await s.rows("select * from lance_admin."+t)).match(/Inventada|parabéns/),t);
    assert.equal(amountOf("payment",give(1.5)),null);assert.equal(amountOf("message",give(100,{fee:100,coverFees:true})),null);assert.equal(amountOf("payment",give(1000,{createdAt:"ontem"})),null);
  } finally {await db.close();}
});

test("apoio: o LivePix pede para esperar, e nada se perde nem se repete",async()=>{
  const s=await stage(),{db,livepix,slept}=s,wait=seconds=>({status:409,body:{error:"wait",seconds}}),good={status:200,body:{connected:true}};
  const count=what=>livepix.calls.filter(call=>call.startsWith(what)).length,settings=async()=>{await s.asService();return (await s.rows("select source,connected_at is not null on_ from lance_admin.support_settings"))[0];};
  try {
    // The lists of donations may be full too: that is not "no donation" nor a refused key
    livepix.messages.set(ID,give(100));livepix.full=[["GET payments",30]];assert.deepEqual(await s.connect(),wait(30));
    livepix.full=[["GET messages",30]];assert.deepEqual(await s.connect(),wait(30));assert.deepEqual(await settings(),{source:null,on_:false});
    // A long wait goes to the screen. What was found out stays, and is not asked again
    livepix.full=[["GET webhooks",53]];assert.deepEqual(await s.connect(),wait(53));assert.deepEqual(slept,[]);assert.deepEqual(await settings(),{source:"message",on_:false});
    const asked=count("GET "+API+"/v2/messages");livepix.full=[["GET webhooks",null]];assert.deepEqual(await s.connect(),wait(60),"LivePix did not say how long");
    livepix.full=[["GET webhooks","Wed, 21 Oct 2026 07:28:00 GMT"]];assert.deepEqual(await s.connect(),wait(60));assert.equal(count("GET "+API+"/v2/messages"),asked);
    // The list came and creating did not: the next time creates only one
    livepix.full=[["POST webhooks",40]];assert.deepEqual(await s.connect(),wait(40));assert.equal(livepix.hooks.length,0);assert.equal((await settings()).on_,false);
    // A short wait is held here, once, and creating comes right after listing
    livepix.full=[["GET webhooks",HOLD]];let from=livepix.calls.length;assert.deepEqual(await s.connect(),good);assert.equal(slept.length,1);assert(slept[0]>HOLD*1000&&slept[0]<=HOLD*1000+300);
    assert.deepEqual(livepix.calls.slice(from).map(call=>call.split(" ")[0]),["GET","GET","POST"]);assert.equal(livepix.hooks.length,1);assert.deepEqual(await settings(),{source:"message",on_:true});
    livepix.full=[["GET webhooks",3],["GET webhooks",3]];from=livepix.calls.length;assert.deepEqual(await s.connect(),wait(3));assert.equal(livepix.calls.length-from,2,"never a storm");assert.equal(slept.length,2);
    assert.deepEqual(await s.connect(),good);assert.equal(livepix.hooks.length,1);
    // Being on is not lost when a later try finds LivePix full; a full LivePix makes it send the donation again later
    livepix.full=[["GET webhooks",53]];await s.connect();assert.equal((await settings()).on_,true);
    const tell=()=>s.told(ID,{resource:{id:ID,type:"message"}});livepix.full=[["GET messages",10]];assert.equal((await tell()).status,503);assert.equal((await tell()).body.message,"counted");assert.deepEqual(await s.raised(),[100,0,0]);
    // Two at the same moment may register twice: the donation still enters once
    livepix.hooks.length=0;const both=await Promise.all([s.connect(),s.connect()]);assert.deepEqual(both,[good,good]);for(const _ of livepix.hooks)assert.equal((await tell()).body.message,"repeated");assert.deepEqual(await s.raised(),[100,0,0]);
    // The history keeps one line for all the tries of the same person
    await s.asUser(s.ids.ana);for(let i=0;i<4;i++)await s.rows("select public.lance_admin_support_connect()");await s.asService();
    assert.equal((await s.rows("select count(*)::int n from lance_admin.audit where action='support.connect'"))[0].n,1);
  } finally {await db.close();}
});

test("apoio: metas em ordem, virada do mês, devolução e o que o dono muda",async()=>{
  const s=await stage(),{db,rows,asUser,asGuest,asService,ids:{ana,bia}}=s;
  const read=async()=>(await rows("select public.lance_admin_support() r"))[0].r,save=async(...args)=>(await rows("select public.lance_admin_support_save($1,$2,$3) r",[args[0],args[1],JSON.stringify(args[2])]))[0].r;
  const add=async(cents,request)=>(await rows("select public.lance_admin_support_add($1,$2) r",[cents,request]))[0].r,undo=async id=>(await rows("select public.lance_admin_support_undo($1) r",[id]))[0].r;
  const once=n=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0"),connect=()=>rows("select public.lance_admin_support_connect()");
  // As if the calendar had moved: the open month goes back
  const past=async months=>{await asService();await db.exec(`update lance_admin.support_entries set month=(month-interval '${months} month')::date;update lance_admin.support_settings set open_month=(open_month-interval '${months} month')::date`);};
  try {
    const fresh=await s.look();assert.deepEqual([fresh.shown,fresh.started,fresh.goals.map(goal=>[goal.key,goal.kind,goal.target,goal.raised])],[true,false,[["server","month",15000,0],["play","once",15000,0],["claude","month",59000,0]]]);
    assert.deepEqual(Object.keys(fresh).sort(),["goals","shown","started"]);assert.deepEqual(Object.keys(fresh.goals[0]).sort(),["key","kind","name","raised","target"]);

    // Everyone but the owner, and the owner with an old code
    await asService();await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'administrator',array['reports.review','community.review','audit.read'])",[bia]);
    for(const enter of [()=>asGuest(),()=>asUser(bia)]){await enter();for(const attack of [read,()=>save(1,false,[]),()=>add(100,once(1)),()=>undo(once(1)),connect])await assert.rejects(attack(),no);}
    await asUser(ana,600);await read();for(const attack of [()=>save(1,false,[]),()=>add(100,once(1)),()=>undo(once(1)),connect])await assert.rejects(attack(),no);

    // The money fills one goal at a time
    await asUser(ana);await add(20000,once(1));let now=await add(20000,once(1));assert.equal(now.entries.length,1,"two taps, one donation");
    assert.deepEqual(now.goals.map(goal=>goal.raised),[15000,5000,0]);for(const [cents,request] of [[0,once(2)],[-5,once(2)],[null,once(2)],[100000001,once(2)],[5,null]])await assert.rejects(add(cents,request),{code:"22023"});

    // A new month: the monthly goal starts over, the one-time goal keeps what it has
    await past(1);let seen=await s.look();assert.deepEqual([seen.started,seen.goals.map(goal=>goal.raised)],[false,[0,5000,0]]);
    // What goes over every goal passes to the next month, through empty months too
    await asUser(ana);await add(15000+10000+59000+40000,once(3));assert.deepEqual(await s.raised(),[15000,15000,59000]);
    await past(1);seen=await s.look();assert.deepEqual([seen.started,seen.goals.map(goal=>goal.raised)],[true,[15000,15000,25000]],"40000 were left");
    await past(2);seen=await s.look();assert.deepEqual([seen.started,seen.goals.map(goal=>goal.raised)],[false,[0,15000,0]],"spent in the month it was due");

    // Changing a goal does not rewrite the past; a renamed goal leaves the translated name
    await asUser(ana);now=await read();const [server,play,claude]=now.goals,line=goal=>({id:goal.id,name:goal.name,kind:goal.kind,target:goal.target});
    now=await save(now.revision,true,[line(claude),{...line(server),name:"  Hospedagem  ",target:9000},{name:"Domínio",kind:"once",target:4000}]);
    assert.deepEqual(now.goals.map(goal=>[goal.name,goal.target]),[["Assinatura do Claude",59000],["Hospedagem",9000],["Domínio",4000]]);
    assert.equal(now.goals[0].key,"claude");assert.match(now.goals[1].key,/^g[a-f0-9]{12}$/);assert(!now.goals.some(goal=>goal.id===play.id));
    await assert.rejects(save(now.revision-1,true,[]),{code:"P0409"},"the screen was old");
    for(const bad of [null,{},"x",[{}],[{name:"",kind:"once",target:4000}],[{name:"x".repeat(41),kind:"once",target:4000}],[{name:"a\nb",kind:"once",target:4000}],[{name:"a",kind:"ano",target:4000}],[{name:"a",kind:"once",target:99}],[{name:"a",kind:"once",target:"4000"}],
      [{name:"a",kind:"once",target:1.5}],[{name:"a",kind:"once",target:1e12}],[{...line(play)}],[line(claude),line(claude)],Array(9).fill({name:"a",kind:"once",target:4000})])await assert.rejects(save(now.revision,true,bad),{code:"22023"},JSON.stringify(bad));
    assert.equal((await read()).revision,now.revision,"nothing half done");

    // Given back: once, and in the month of now
    now=await add(5000,once(4));const gift=now.entries[0];now=await undo(gift.id);assert.equal(now.raised,0);assert(now.entries.find(entry=>entry.id===gift.id).undone);
    await assert.rejects(undo(gift.id),{code:"P0409"});await assert.rejects(undo(once(9)),{code:"P0404"});
    const old=now.entries.find(entry=>entry.cents===20000);now=await undo(old.id);assert.equal(now.raised,-20000);seen=await s.look();assert.equal(seen.started,false);assert(seen.goals.every(goal=>goal.raised===0));
    await asUser(ana);now=await add(21000,once(5));assert.deepEqual(now.goals.map(goal=>goal.raised),[1000,0,0]);

    // Hidden: not even the goals come out
    await save(now.revision,false,now.goals.map(line));assert.deepEqual(await s.look(),{shown:false,started:false,goals:[]});
    await asService();const audit=(await rows("select action,count(*)::int n from lance_admin.audit where action like 'support.%' group by 1 order by 1")).map(row=>[row.action,row.n]);
    assert.deepEqual(audit,[["support.add",4],["support.goals",2],["support.undo",2]]);
  } finally {await db.close();}
});

test("apoio: limite de leitura por rede, ninguém chama as funções do servidor, desfazer e refazer",async()=>{
  const s=await stage(),{db,rows,asGuest,asUser,asService,ids:{ana,bia}}=s;
  try {
    for(let i=0;i<30;i++)await s.look("198.51.100.7");await assert.rejects(s.look("198.51.100.7"),{code:"PT429"});assert.equal((await s.look("198.51.100.8")).shown,true);
    await asService();assert(!JSON.stringify(await rows("select encode(code,'escape') c from lance_admin.support_reads")).includes("198.51"));
    await db.exec("update lance_admin.support_reads set minute=minute-interval '1 minute'");assert.equal((await s.look("198.51.100.7")).shown,true);
    for(const enter of [()=>asGuest(),()=>asUser(bia),()=>asUser(ana)]){
      await enter();
      for(const call of ["lance_support_link()","lance_support_linked('payment',true)","lance_support_look()","lance_support_token()","lance_support_keep('x',5)","lance_support_record('abcdefgh1',500,now())"])await assert.rejects(rows("select public."+call),no,call);
      for(const table of ["support_settings","support_goals","support_entries","support_reads"])await assert.rejects(rows("select * from lance_admin."+table),no,table);
      for(const inner of ["support_now()","support_split()","support_close()","support_owner(false)"])await assert.rejects(rows("select lance_admin."+inner),no,inner);
    }
    await asService();await db.exec(await file("046_dollar_rate.down.sql"));await db.exec(await file("045_sponsors.down.sql"));await db.exec(await file("044_support.down.sql"));
    assert.equal((await rows("select count(*)::int n from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname like '%support%' and n.nspname in ('public','lance_admin')"))[0].n,0);
    await db.exec(await file("044_support.sql"));assert.equal((await s.look()).goals.length,3);
  } finally {await db.close();}
});
