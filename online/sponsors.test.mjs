// SPDX-License-Identifier: AGPL-3.0-only
// The migration 045: who has the "Patrocinador" badge, where each donation came from and the notices of GitHub Sponsors. Local database, pretend notices.
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {buildDb} from "./security/attack-suite.mjs";
import {guarded,handleGithub} from "./supabase/functions/support/support.mjs";

const no={code:"42501"},bad={code:"22023"},late={code:"P0409"},secret="segredo-de-teste",once=n=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const file=name=>readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8");
const day=(shift=0)=>new Date(Date.now()-3*3600000+shift*86400000).toISOString().slice(0,10); // as in São Paulo
async function stage() {
  const box=await buildDb(),{db,rows,asUser,asService,asGuest}=box;
  const call=async(name,...args)=>(await rows(`select public.${name}(${args.map((_,i)=>"$"+(i+1)).join(",")}) r`,args))[0].r;
  const rpc=async(name,args)=>{await db.exec("reset role;set role service_role");const keys=Object.keys(args);
    try{return (await rows(`select public.${name}(${keys.map((key,i)=>key+"=>$"+(i+1)).join(",")}) r`,Object.values(args)))[0].r;}finally{await db.exec("reset role");}};
  const as=async(id,...args)=>{await asUser(id);return call(...args);};
  const badges=async names=>rpc("lance_badges",{names}),known=async id=>rpc("lance_recognition",{actor:id});
  const raised=async()=>{await asGuest("203.0.113."+Math.floor(Math.random()*250));const r=(await call("lance_support")).goals.map(goal=>goal.raised);await asService();return r;};
  await asService();
  for(const [id,name] of [[box.ids.bia,"bia"],[box.ids.carla,"carla"]])await db.query("insert into public.player_profiles(player_id,username,avatar) values($1,$2,'knight') on conflict (player_id) do update set username=excluded.username",[id,name]);
  return {...box,call,rpc,as,badges,known,raised};
}

test("selo: nenhuma mudança sem where",async()=>{
  for(const name of ["045_sponsors.sql"]){const found=(await file(name)).replace(/--.*$/gm,"").match(/\b(?:update lance_admin\.|delete from )[^;]*;/g);assert(found.length>10);for(const line of found)assert.match(line,/\bwhere\b/,line);}
});

// The API opens a "stable" function in a transaction that only reads, and checking the access of the Administration locks a row.
test("selo: nenhuma função da Administração é só de leitura",async()=>{
  const s=await stage();
  try {
    await s.asService();assert.deepEqual(await s.rows("select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.provolatile<>'v' and (p.proname like 'lance_admin_support%' or p.proname like 'lance_admin_sponsor%')"),[]);
    await s.asUser(s.ids.ana);await s.db.exec("begin read only");assert.equal((await s.call("lance_sponsor")).open,true,"this one only reads");await s.db.exec("rollback");
  } finally {await s.db.close();}
});

test("selo: pedir, confirmar, vencer, renovar e desligar",async()=>{
  const s=await stage(),{db,as,asGuest,asService,rows,call,ids:{ana,bia,carla,dan}}=s;
  try {
    const clean={open:true,visible:true,until:null,request:null};assert.deepEqual(await as(bia,"lance_sponsor"),clean);
    for(const args of [["pix","once",day(-61)],["pix","once",day(2)],["cash","once",day()],["pix","ano",day()],[null,"once",day()],["pix",null,day()],["pix","once",null]])await assert.rejects(as(bia,"lance_sponsor_ask",...args),bad,args.join());
    assert.deepEqual((await as(bia,"lance_sponsor_ask","card","month",day(-1))).request,{way:"card",kind:"month",day:day(-1)});
    await assert.rejects(as(bia,"lance_sponsor_ask","pix","once",day()),late,"one at a time");
    assert.equal((await s.known(bia)).awards.patrocinador,undefined,"asking gives nothing");assert.deepEqual(await s.badges(["bia"]),{});
    // Cancelled, asked again, and the limit of three in thirty days
    assert.deepEqual(await as(bia,"lance_sponsor_cancel"),clean);assert.deepEqual(await as(bia,"lance_sponsor_cancel"),clean);
    await as(bia,"lance_sponsor_ask","pix","once",day());await as(bia,"lance_sponsor_cancel");await as(bia,"lance_sponsor_ask","card","month",day(1));await as(bia,"lance_sponsor_cancel");
    await assert.rejects(as(bia,"lance_sponsor_ask","card","month",day()),{code:"PT429"});await asService();await db.exec("update lance_admin.sponsor_asks set at=at-interval '31 days'");
    await as(bia,"lance_sponsor_ask","card","month",day());await as(carla,"lance_sponsor_ask","pix","once",day());

    // The owner sees the two, in order, without anything written by the person
    let now=await as(ana,"lance_admin_sponsors");assert.deepEqual(now.requests.map(r=>[r.person,r.name,r.way,r.kind,r.day,r.until]),[[bia,"bia","card","month",day(),null],[carla,"carla","pix","once",day(),null]]);assert.equal(now.active,0);
    for(const until of [day(-1),day(401)])await assert.rejects(as(ana,"lance_admin_sponsor_give",bia,until),bad);await assert.rejects(as(ana,"lance_admin_sponsor_give",once(7),null),{code:"P0404"});
    now=await as(ana,"lance_admin_sponsor_give",bia,day(5));assert.deepEqual(now.requests.map(r=>r.name),["carla"]);assert.deepEqual(now.ending,[{person:bia,name:"bia",until:day(5)}]);assert.equal(now.active,1);
    await as(ana,"lance_admin_sponsor_give",carla,null);const one=await s.known(carla),both=await s.known(bia);
    assert.deepEqual([one.badge,Object.keys(one.awards).filter(a=>/^(apoi|patr)/.test(a)),one.counts.apoiador,one.counts.patrocinador],[null,["apoiador"],1,0]);
    assert.deepEqual([both.badge,Object.keys(both.awards).filter(a=>/^(apoi|patr)/.test(a)).sort(),both.counts.apoiador,both.counts.patrocinador],["sponsor",["apoiador","patrocinador"],1,1]);
    assert.equal(both.counts.online,0,"the others are still there");assert.deepEqual(await s.badges(["bia","carla"]),{bia:"sponsor"});
    assert.deepEqual(await as(bia,"lance_sponsor"),{open:true,visible:true,until:day(5),request:null},"the request is gone");

    // The person turns it off and on; the date stays
    assert.equal((await as(bia,"lance_sponsor_show",false)).until,day(5));assert.deepEqual(await s.badges(["bia"]),{});assert.equal((await as(bia,"lance_sponsor_show",true)).visible,true);assert.deepEqual(await s.badges(["bia"]),{bia:"sponsor"});
    await assert.rejects(as(bia,"lance_sponsor_show",null),bad);assert.equal((await as(dan,"lance_sponsor_show",false)).visible,false);
    // One more month, once, even with two taps; and from today when it was already over
    now=await as(ana,"lance_admin_sponsor_renew",bia,day(5));await assert.rejects(as(ana,"lance_admin_sponsor_renew",bia,day(5)),late);assert.deepEqual(now.ending,[]);const far=(await as(bia,"lance_sponsor")).until;assert(far>day(30)&&far<day(40));
    await asService();await db.query("update lance_admin.sponsors set until=$1 where player_id=$2",[day(-1),bia]);assert.deepEqual(await s.badges(["bia"]),{},"over by itself");assert.equal((await as(bia,"lance_sponsor")).until,null);assert.equal((await s.known(bia)).counts.patrocinador,1,"the achievement stays");
    now=await as(ana,"lance_admin_sponsors");assert.deepEqual(now.ending.map(e=>e.until),[day(-1)]);await as(ana,"lance_admin_sponsor_renew",bia,day(-1));assert((await as(bia,"lance_sponsor")).until>=day(27));
    await asService();await db.query("update lance_admin.sponsors set until=$1 where player_id=$2",[day(),bia]);assert.deepEqual(await s.badges(["bia"]),{bia:"sponsor"},"the last day counts");
    // Team first, with one badge
    await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'contributor',array[]::text[])",[bia]);assert.deepEqual(await s.badges(["bia"]),{bia:"contributor"});await db.query("delete from lance_admin.members where user_id=$1",[bia]);
    await as(ana,"lance_admin_sponsor_end",bia);await assert.rejects(as(ana,"lance_admin_sponsor_end",bia),late);assert.deepEqual(await s.badges(["bia"]),{});

    // Given up while the owner was looking: confirming the request gives nothing
    await as(dan,"lance_sponsor_ask","pix","once",day());await as(dan,"lance_sponsor_cancel");await assert.rejects(as(ana,"lance_admin_sponsor_give",dan,day(30),true),late);const none=await s.known(dan);assert.deepEqual([none.badge,none.counts.apoiador],[null,0]);
    await as(dan,"lance_sponsor_ask","pix","once",day());assert.deepEqual((await as(ana,"lance_admin_sponsor_give",dan,null,true)).requests,[]);await asService();await db.query("delete from lance_admin.awards where player_id=$1",[dan]);

    // Refused: back to the start. Closed: nobody asks, and who had one still sees it
    await as(dan,"lance_sponsor_ask","pix","once",day());await as(ana,"lance_admin_sponsor_refuse",dan);await assert.rejects(as(ana,"lance_admin_sponsor_refuse",dan),late);assert.equal((await as(dan,"lance_sponsor")).request,null);
    assert.equal((await as(ana,"lance_admin_sponsor_open",false)).open,false);assert.equal((await as(dan,"lance_sponsor")).open,false);await assert.rejects(as(dan,"lance_sponsor_ask","pix","once",day()),late);await as(ana,"lance_admin_sponsor_open",true);

    // Attacks: giving it to oneself, deciding without being the owner, an old code, no account, a visitor account
    await asService();await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'administrator',array['reports.review','community.review','audit.read'])",[carla]);
    const owner=[["lance_admin_sponsors"],["lance_admin_sponsor_give",dan,day(5)],["lance_admin_sponsor_refuse",dan],["lance_admin_sponsor_renew",dan,day()],["lance_admin_sponsor_end",dan],["lance_admin_sponsor_open",false],
      ["lance_admin_support_gift","pix",100,null,once(1)],["lance_admin_support_dollar",54321],["lance_admin_support_month"]];
    for(const who of [dan,carla])for(const attack of owner)await assert.rejects(as(who,...attack),no,attack[0]);
    for(const attack of owner.slice(1)){await s.asUser(ana,600);await assert.rejects(call(...attack),no,"old code "+attack[0]);}
    for(const attack of [...owner,["lance_sponsor"],["lance_sponsor_ask","pix","once",day()],["lance_sponsor_cancel"],["lance_sponsor_show",true]]){await asGuest();await assert.rejects(call(...attack),no,"no account "+attack[0]);}
    await asService();await db.query("update auth.users set is_anonymous=true where id=$1",[dan]);for(const attack of [["lance_sponsor"],["lance_sponsor_ask","pix","once",day()]])await assert.rejects(as(dan,...attack),no);await assert.rejects(as(ana,"lance_admin_sponsor_give",dan,null),{code:"P0404"});
    for(const id of [bia,ana]){await s.asUser(id);
      for(const inside of ["public.lance_support_github('ping',null,null,null,null,null)","public.lance_recognition(gen_random_uuid())","lance_admin.sponsors_now()","lance_admin.support_now()","lance_admin.support_now_before_045()","lance_admin.recognition_before_045(gen_random_uuid())","lance_admin.support_github_in('x',5)","lance_admin.sponsor_state(gen_random_uuid())"])await assert.rejects(rows("select "+inside),no,inside);
      for(const table of ["sponsors","sponsor_requests","sponsor_asks","support_github","support_monthly","awards"])for(const sql of [`select * from lance_admin.${table}`,`delete from lance_admin.${table}`])await assert.rejects(rows(sql),no,sql);}
    // The history says who decided, never how somebody donated; the account that goes takes everything with it
    await asService();const audit=await rows("select action,details from lance_admin.audit where action like 'sponsor.%'");assert(audit.length>=8);assert(!/pix|card|month|once/.test(JSON.stringify(audit)),"nothing of the request");
    await as(bia,"lance_sponsor_ask","pix","once",day());await asService();await db.query("delete from public.player_profiles where player_id=$1",[bia]);await db.query("delete from auth.users where id=$1",[bia]).catch(()=>null);
    const left=await rows("select (select count(*) from auth.users where id=$1)::int u,(select count(*) from lance_admin.sponsor_requests where player_id=$1)::int+(select count(*) from lance_admin.sponsors where player_id=$1)::int+(select count(*) from lance_admin.sponsor_asks where player_id=$1)::int n",[bia]);if(!left[0].u)assert.equal(left[0].n,0);
    const rules=await rows("select count(*)::int n from pg_constraint c join pg_class t on t.oid=c.conrelid where t.relname in ('sponsors','sponsor_requests','sponsor_asks') and c.contype='f' and c.confdeltype='c'");assert.equal(rules[0].n,3);
  } finally {await db.close();}
});

test("doação por fora: de onde veio e em dólar",async()=>{
  const s=await stage(),{db,as,ids:{ana}}=s,gift=(...args)=>as(ana,"lance_admin_support_gift",...args);
  try {
    let now=await gift("pix",2000,null,once(1));assert.deepEqual(now.entries.map(e=>[e.source,e.way,e.usd,e.cents]),[["hand","pix",null,2000]]);
    now=await gift("github",500,54321,once(2));now=await gift("github",500,54321,once(2));assert.equal(now.entries.length,2);assert.deepEqual([now.entries[0].way,now.entries[0].usd,now.entries[0].cents],["github",500,2716],"5 × 5,4321 = 27,1605");
    now=await gift("other",100,null,once(3));assert.equal(now.raised,4816);assert.deepEqual(await s.raised(),[4816,0,0]);
    now=await gift("pix",9900,null,once(3));assert.equal(now.entries.find(e=>e.cents===100).way,"other","the first tap wins");assert.equal(now.entries.length,3);
    for(const args of [["github",500,null,once(4)],["pix",500,54321,once(4)],["paypal",500,null,once(4)],[null,500,null,once(4)],["pix",0,null,once(4)],["github",500,9999,once(4)],["github",500,1000001,once(4)],["pix",500,null,null],["pix",100000001,null,once(4)]])await assert.rejects(gift(...args),bad,args.join());
    await assert.rejects(gift("github",100000000,1000000,once(5)),bad,"too much in reais");
    now=await as(ana,"lance_admin_support_undo",now.entries.find(e=>e.way==="github").id);assert.equal(now.raised,2100);assert(now.entries.find(e=>e.way==="github").undone);
  } finally {await db.close();}
});

test("GitHub: assinatura, repetição, cotação, meses e o que não é inventado",async()=>{
  const s=await stage(),{db,as,rpc,asService,rows,ids:{ana}}=s;
  const sign=(text,key=secret)=>"sha256="+createHmac("sha256",key).update(text).digest("hex");
  const send=(body,{signature,key=secret}={})=>{const text=typeof body==="string"?body:JSON.stringify(body);return guarded(()=>handleGithub({signature:signature===undefined?sign(text):signature,text,secret:key,rpc}));};
  // As in the public examples of GitHub, with an invented person
  const at=new Date().toISOString(),notice=(action,node,usd,more={},gift={})=>({action,sponsorship:{node_id:node,created_at:at,sponsorable:{login:"dono"},sponsor:{login:"pessoa-inventada",id:77,node_id:"U_77"},privacy_level:"private",
    tier:{node_id:"T"+usd,created_at:"2026-12-01T00:00:00Z",name:"$",monthly_price_in_cents:usd,monthly_price_in_dollars:usd/100,is_one_time:false,is_custom_amount:false,...more},...gift},sender:{login:"pessoa-inventada"}});
  const look=()=>as(ana,"lance_admin_support"),word=async(...args)=>{const r=await send(...args);return r.status===200?r.body.message:r.status;};
  try {
    // Known answer of the manual of GitHub, and whatever is not signed right changes nothing
    assert.equal((await guarded(()=>handleGithub({signature:"sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17",text:"Hello, World!",secret:"It's a Secret to Everybody",rpc}))).status,400,"signed right, but it is not a notice");
    const first=notice("created","S_1",500);for(const signature of [null,"","sha256=","sha256="+"0".repeat(64),sign(JSON.stringify(first),"outro"),sign(JSON.stringify(first)).slice(7),sign(JSON.stringify(first)).toUpperCase(),sign(JSON.stringify(first)+" ")])assert.equal((await send(first,{signature})).status,401,String(signature));
    assert.equal((await send(first,{key:""})).status,503);let now=await look();assert.deepEqual([now.github.seen,now.entries.length,now.github.waiting],[null,0,0]);
    for(const wrong of ["{","[]","null",'{"action":"created"}',notice("created","",500),notice("created","S",1.5),notice("created","S",0),notice("created","S",-5),notice("created","S",500,{is_one_time:"no"}),notice("created","S",500,{},{created_at:"ontem"}),notice("created","S",500,{},{tier:null})])assert.equal((await send(wrong)).status,400,JSON.stringify(wrong).slice(0,60));
    assert.equal(await word({zen:"Keep it logically awesome.",hook_id:1}),"pong");assert((await look()).github.seen);

    // Without a rate nothing is guessed: it waits, and enters when the owner says it
    assert.equal(await word(first),"waiting");assert.equal(await word(first),"repeated");now=await look();assert.deepEqual([now.raised,now.github.waiting,now.github.monthly,now.github.due],[0,500,1,0]);
    await assert.rejects(as(ana,"lance_admin_support_month"),bad);for(const rate of [null,9999,1000001])await assert.rejects(as(ana,"lance_admin_support_dollar",rate),bad);
    now=await as(ana,"lance_admin_support_dollar",50000);assert.deepEqual([now.raised,now.github.waiting,now.dollar,now.entries.map(e=>[e.source,e.way,e.usd,e.cents])],[2500,0,50000,[["github","github",500,2500]]]);
    // One time, private, equal amounts from two people, eight at once, and a new rate that does not touch the past
    assert.equal(await word(notice("created","S_2",1000,{is_one_time:true})),"counted");assert.equal(await word(notice("created","S_3",500)),"counted");await as(ana,"lance_admin_support_dollar",60000);
    const eight=await Promise.all(Array.from({length:8},()=>word(notice("created","S_4",100,{is_one_time:true}))));assert.deepEqual(eight.sort(),["counted",...Array(7).fill("repeated")]);
    now=await look();assert.deepEqual([now.raised,now.github.monthly],[2500+5000+2500+600,2]);
    assert.equal(await word(notice("created","S_5",100,{},{created_at:"2026-12-24T20:00:00-03:00"})),"old");
    for(const action of ["edited","pending_cancellation","pending_tier_change","outra"])assert.equal(await word(notice(action,"S_1",500)),"ignored");
    // A change only counts for the next months
    assert.equal(await word(notice("tier_changed","S_1",2000)),"changed");assert.equal((await look()).raised,10600);

    // Next month: GitHub says nothing, so nothing enters until the owner confirms, once
    await asService();await db.exec("update lance_admin.support_entries set month=(month-interval '1 month')::date;update lance_admin.support_monthly set counted=(counted-interval '1 month')::date");
    now=await look();assert.deepEqual([now.raised,now.github.due,now.github.due_usd],[0,2,2500]);
    now=await as(ana,"lance_admin_support_month");assert.deepEqual([now.raised,now.github.due],[15000,0]);await assert.rejects(as(ana,"lance_admin_support_month"),late);
    // It ended: it leaves the next month, and an old "started" sent again does not bring it back
    assert.equal(await word(notice("cancelled","S_1",2000)),"ended");assert.equal(await word(first),"repeated");assert.equal(await word(notice("cancelled","S_9",300)),"ended");
    assert.equal(await word(notice("created","S_9",300,{},{created_at:new Date(Date.now()-3600000).toISOString()})),"counted","that payment happened");assert.equal((await look()).github.monthly,1,"but it is not monthly any more");
    assert.equal(await word(notice("created","S_1",700,{},{created_at:new Date(Date.now()+60000).toISOString()})),"counted");assert.equal((await look()).github.monthly,2,"started again");

    // Nothing about who donated, anywhere
    await asService();for(const {t} of await rows("select table_name t from information_schema.tables where table_schema='lance_admin' and table_type='BASE TABLE'"))assert(!/pessoa-inventada|U_77|S_1\b/.test(JSON.stringify(await rows("select * from lance_admin."+t))),t);
    // Back and again: what had entered stays, and the server is as before
    const before=await s.raised();await asService();await db.exec(await file("046_dollar_rate.down.sql"));await db.exec(await file("045_sponsors.down.sql"));assert.deepEqual(await s.raised(),before);
    await s.asUser(ana);const old=(await rows("select public.lance_admin_support() r"))[0].r;assert(!("github" in old)&&!("way" in old.entries[0]));await asService();
    assert.equal((await rows("select count(*)::int n from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','lance_admin') and (p.proname like '%sponsor%' or p.proname like '%045%' or p.proname like '%github%')"))[0].n,0);
    const back=await s.known(ana);assert.equal(back.badge,"owner");assert(!("apoiador" in back.counts));
    await db.exec(await file("045_sponsors.sql"));assert.equal((await s.known(ana)).counts.apoiador,0);assert.deepEqual(await s.raised(),before);
  } finally {await db.close();}
});
