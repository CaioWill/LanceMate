// SPDX-License-Identifier: AGPL-3.0-only
// The migration 046: the rate of the dollar comes from the Central Bank once a day. Local database, pretend answers.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {buildDb} from "./security/attack-suite.mjs";

const no={code:"42501"},file=name=>readFile(new URL("supabase/"+name,import.meta.url),"utf8"),ref=n=>String(n).padStart(64,"0");
const day=(shift=0)=>new Date(Date.now()-3*3600000+shift*86400000).toISOString().slice(0,10); // as in São Paulo
// As the Central Bank writes it
const quote=(rate,shift=0)=>({cotacaoVenda:rate,dataHoraCotacao:day(shift)+" 13:09:22.115922"}),answer=(...value)=>JSON.stringify({"@odata.context":"x",value});
async function stage() {
  const s=await buildDb(),{db,rows,asUser,asService,ids:{ana}}=s;
  const one=async(sql,args)=>Object.values((await rows(sql,args))[0])[0];
  const inside=async(sql,args)=>{await asService();return one(sql,args);};
  const take=text=>inside("select lance_admin.support_rate_take($1)",[text]),read=()=>inside("select lance_admin.support_rate_read()");
  const as=async(id,name,...args)=>{await asUser(id);return one(`select public.${name}(${args.map((_,i)=>"$"+(i+1)).join(",")})`,args);};
  const look=()=>as(ana,"lance_admin_support"),gift=(n,usd=1000)=>inside("select public.lance_support_github('created',$1,$1,$2,false,now())",[ref(n),usd]);
  // The web, inside the database: says what it was asked and gives back what the test wants
  await db.exec(`create schema extensions;create table extensions.asked(url text);create table extensions.web(status int,content text,broken boolean);
    create function extensions.http_set_curlopt(text,text) returns boolean language plpgsql as $$ begin if $1<>'CURLOPT_TIMEOUT_MS' then raise exception 'curl option is not available'; end if;return true; end $$;
    create function extensions.http_get(url text) returns table(status int,content text) language plpgsql as $$ begin insert into extensions.asked values(url);
      if (select w.broken from extensions.web w) then raise exception 'timeout'; end if;return query select w.status,w.content from extensions.web w; end $$;`);
  const web=async(status,content,broken=false)=>{await asService();await db.exec("delete from extensions.web;delete from extensions.asked");await db.query("insert into extensions.web values($1,$2,$3)",[status,content,broken]);};
  return {...s,one,inside,take,read,as,look,gift,web};
}

test("dólar: nenhuma mudança sem where",async()=>{
  const found=(await file("optional/046_dollar_rate.sql")).replace(/--.*$/gm,"").match(/\b(?:update lance_admin\.|delete from )[^;]*;/g);assert(found.length>=5);for(const line of found)assert.match(line,/\bwhere\b/,line);
});

test("dólar: a do dia vale para as próximas, e o que entrou não muda",async()=>{
  const s=await stage(),{ids:{ana}}=s;
  try {
    let now=await s.look();assert.deepEqual([now.dollar,now.rate.auto,now.rate.bank,now.rate.day],[null,true,false,null]);
    // It waited for a rate, and the first one brings it in
    assert.equal(await s.gift(1),"waiting");assert.equal(await s.take(answer(quote(5.6779))),"ok");now=await s.look();
    assert.deepEqual([now.dollar,now.raised,now.github.waiting,now.rate.auto,now.rate.bank,now.rate.day],[56779,5678,0,true,true,day()]);
    assert.equal(await s.take(answer(quote(5.70))),"ok","same day, corrected");assert.equal(await s.gift(2),"counted");assert.equal(await s.gift(2),"repeated");now=await s.look();
    assert.deepEqual([now.raised,now.entries.map(e=>e.cents).sort()],[5678+5700,[5678,5700]]);
    assert.deepEqual((await s.inside("select json_agg(dollar order by dollar) from lance_admin.support_entries")),[56779,57000],"each keeps its own rate");
    // Weekend: the newest of what comes, in any order; and an older one never takes its place
    await s.asService();await s.db.exec("update lance_admin.support_settings set bank_day=null where one");
    assert.equal(await s.take(answer(quote(5.60,-4),quote(5.65,-2),quote(5.55,-3))),"ok");now=await s.look();assert.deepEqual([now.dollar,now.rate.day],[56500,day(-2)]);
    assert.equal(await s.take(answer(quote(5.60,-3))),"old");assert.equal((await s.look()).dollar,56500);
    // The hand of the owner, kept while the bank goes on, and back
    now=await s.as(ana,"lance_admin_support_dollar",60000);assert.deepEqual([now.dollar,now.rate.auto,now.rate.bank,now.rate.day],[60000,false,false,day()]);
    assert.equal(await s.take(answer(quote(5.68))),"ok");now=await s.look();assert.deepEqual([now.dollar,now.rate.last,now.rate.last_day],[60000,56800,day()]);assert.equal(await s.gift(3),"counted");
    now=await s.as(ana,"lance_admin_support_rate");assert.deepEqual([now.dollar,now.rate.auto,now.rate.bank,now.rate.day],[56800,true,true,day()]);assert.equal(now.raised,5678+5700+6000);
    await s.as(ana,"lance_admin_support_rate");assert.equal(await s.inside("select count(*)::int from lance_admin.audit where action='support.rate'"),1,"the second tap changes nothing");
  } finally {await s.db.close();}
});

test("dólar: resposta estranha, vazia ou nenhuma fica com a última boa",async()=>{
  const s=await stage(),{ids:{ana}}=s,kept=async why=>{const now=await s.look();assert.equal(now.dollar,56500,why);assert.equal(now.rate.auto,true,why);return now;};
  try {
    // The one he wrote before this migration is the first measure
    await s.asService();await s.db.exec("update lance_admin.support_settings set dollar=56500 where one");assert.equal((await kept("before")).rate.bank,false);
    for(const [text,why] of [[answer(),"empty"],[null,"empty"],["","bad"],["{","bad"],["[]","empty"],["<html>","bad"],['{"value":{}}',"bad"],['{"value":[7]}',"bad"],[answer({cotacaoVenda:null,dataHoraCotacao:day()+" 1"}),"bad"],
      [answer(quote("5.65")),"bad"],[answer({cotacaoVenda:5.65}),"bad"],[answer({cotacaoVenda:5.65,dataHoraCotacao:"2026-13-45 13:00"}),"bad"],[answer(quote(5.65,1)),"bad"],[answer(quote(5.65,-21)),"bad"],
      [answer(quote(0)),"odd"],[answer(quote(-5.65)),"odd"],[answer(quote(0.565)),"odd"],[answer(quote(56.5)),"odd"],[answer(quote(5650)),"odd"],[answer(quote(1e300)),"odd"],[answer(quote(4.80)),"odd"],[answer(quote(6.50)),"odd"]]){
      assert.equal(await s.take(text),why,String(text).slice(0,70));await kept(text);}
    const odd=await kept("shown to the owner");assert.deepEqual([odd.rate.odd,odd.rate.odd_day],[6.5,day()]);assert.equal(await s.gift(1),"counted");assert.equal((await s.look()).raised,5650,"the donation comes in with the last good one");
    // It really jumped: the owner writes it, the bank is close to that, and the automatic one goes on alone
    await s.as(ana,"lance_admin_support_dollar",65000);assert.equal(await s.take(answer(quote(6.51))),"ok");let now=await s.as(ana,"lance_admin_support_rate");assert.deepEqual([now.dollar,now.rate.odd],[65100,null]);
    // A slip of the finger by hand does not spoil the measure
    await s.as(ana,"lance_admin_support_dollar",651000);assert.equal(await s.take(answer(quote(6.6))),"ok");now=await s.as(ana,"lance_admin_support_rate");assert.equal(now.dollar,66000);
  } finally {await s.db.close();}
});

test("dólar: uma vez por dia, só as datas saem, e tenta de novo só quando falhou",async()=>{
  const s=await stage(),asked=()=>s.inside("select count(*)::int from extensions.asked");
  try {
    for(const args of [[500,"x"],[200,null],[200,"x".repeat(20001)],[null,null],[200,answer(quote(5.6)),true]]){await s.web(...args);assert.equal(await s.read(),"failed",JSON.stringify(args).slice(0,40));}
    await s.web(200,answer());assert.equal(await s.read(),"empty");assert.equal((await s.look()).rate.seen,null,"it will try again");
    await s.web(200,answer(quote(5.6)));assert.equal(await s.read(),"ok");assert.equal(await s.read(),"done");assert.equal(await asked(),1);assert.equal((await s.look()).dollar,56000);
    const us=text=>text.slice(5)+"-"+text.slice(0,4),url=await s.inside("select url from extensions.asked");
    assert.equal(url,"https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=%27"+us(day(-15))+"%27&@dataFinalCotacao=%27"+us(day())+"%27&$orderby=dataHoraCotacao%20desc&$top=1&$format=json&$select=cotacaoVenda,dataHoraCotacao");
    await s.asService();await s.db.exec("update lance_admin.support_settings set bank_at=bank_at-interval '1 day' where one");await s.web(200,answer(quote(5.7)));assert.equal(await s.read(),"ok");assert.equal((await s.look()).dollar,57000);
    // Without the extension at all
    await s.asService();await s.db.exec("update lance_admin.support_settings set bank_at=null where one;drop schema extensions cascade");assert.equal(await s.read(),"failed");assert.equal((await s.look()).dollar,57000);
  } finally {await s.db.close();}
});

test("dólar: só o servidor sozinho e só o dono à mão, e volta atrás",async()=>{
  const s=await stage(),{db,rows,asUser,asGuest,asService,ids:{ana,bia,carla}}=s;
  try {
    await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'administrator',array['reports.review','community.review','audit.read'])",[carla]);
    for(const who of [bia,carla])for(const attack of [["lance_admin_support_dollar",50000],["lance_admin_support_rate"]])await assert.rejects(s.as(who,...attack),no,attack[0]);
    for(const sql of ["select public.lance_admin_support_dollar(50000)","select public.lance_admin_support_rate()"]){await asUser(ana,600);await assert.rejects(rows(sql),no,"old code");await asGuest();await assert.rejects(rows(sql),no,"no account");}
    for(const enter of [()=>asGuest(),()=>asUser(bia),()=>asUser(ana),async()=>{await asService();await db.exec("set role service_role");}]){await enter();
      for(const inner of ["support_rate_read()","support_rate_take('{}')","support_rate_use(50000,current_date,true)","support_dollar_before_046(50000)","support_now_before_046()","support_now()"])await assert.rejects(rows("select lance_admin."+inner),no,inner);}
    assert.equal(await s.inside("select count(*)::int from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'lance_admin_support%' and p.provolatile<>'v'"),0);
    // Back: the rate and the money stay, and the server is as before
    const code="select json_object_agg(p.oid::regprocedure::text,md5(p.prosrc||coalesce(p.proacl::text,'')) order by p.oid::regprocedure::text) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','lance_admin')";
    assert.equal(await s.take(answer(quote(5.6))),"ok");await s.gift(1);await asService();await db.exec(await file("optional/046_dollar_rate.down.sql"));const before=await s.inside(code);
    let now=await s.look();assert.deepEqual([now.dollar,now.raised,"rate" in now],[56000,5600,false]);assert.equal((await s.as(ana,"lance_admin_support_dollar",50000)).dollar,50000);await assert.rejects(s.as(bia,"lance_admin_support_dollar",50000),no);
    await asService();await db.exec(await file("optional/046_dollar_rate.sql"));now=await s.look();assert.deepEqual([now.dollar,now.rate.auto,now.rate.bank,now.rate.day],[50000,true,false,null]);
    await asService();await db.exec(await file("optional/046_dollar_rate.down.sql"));assert.deepEqual(await s.inside(code),before,"back twice: nothing is left over");
    assert.equal(Object.keys(before).filter(name=>/046|support_rate/.test(name)).length,0);
  } finally {await db.close();}
});
