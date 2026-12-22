// SPDX-License-Identifier: AGPL-3.0-only
// CAP-01 candidate is deliberately not a deployed migration.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";
test("CAP-01 owner-only metrics, hysteresis, freshness, settings, atomic budget and local collection",async()=>{
 const db=new PGlite();
 const q=(sql,args=[])=>db.query(sql,args);
 const one=async(sql,args)=>(await q(sql,args)).rows[0];
 const ids=[ana,bia,carla],sessions=ids.map((_,i)=>"b0000000-0000-4000-8000-00000000000"+(i+1));
 const sign=async(i,aal="aal2",age=0)=>{
  await db.exec("reset role;set role authenticated");
  await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
   [ids[i],JSON.stringify({sub:ids[i],session_id:sessions[i],aal,amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]})]);
 };
 const snapshot=async()=>(await one("select public.lance_admin_capacity() as data")).data;
 const measure=async(id,amount,age=0)=>q("select public.lance_admin_capacity_measure($1,$2,statement_timestamp()-make_interval(mins=>$3),null,null,'synthetic fixture')",[id,amount,age]);
 const sample=async(id,amount,age=0)=>q("select lance_capacity.put_sample($1,$2,statement_timestamp()-make_interval(mins=>$3),null,null,'local_sql')",[id,amount,age]);
 const configure=(id,rev,budget,protect=false,a=70,w=80,c=90)=>q("select public.lance_admin_capacity_config($1,$2,$3,$4,$5,$6,15,$7,'test configuration')",[id,rev,budget,a,w,c,protect]);
 try {
 await init(db);
 await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
 create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
 create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
 create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
 for(let i=0;i<3;i++){await q("insert into auth.sessions(id,user_id) values($1,$2)",[sessions[i],ids[i]]);await q("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[ids[i]]);}
 for(const file of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql"])await db.exec(await readFile(new URL("supabase/migrations/"+file,import.meta.url),"utf8"));
 await db.exec(await readFile(new URL("supabase/optional/027_capacity.sql",import.meta.url),"utf8"));
 await q("select lance_admin.bootstrap_owner($1)",[ana]);
 await q("insert into lance_admin.members values($1,'administrator',array['audit.read'])",[bia]);
 await db.exec("set role anon");await assert.rejects(snapshot(),{code:"42501"});
 await sign(2);await assert.rejects(snapshot(),{code:"42501"});
 await sign(1);await assert.rejects(snapshot(),{code:"42501"});
 await sign(0,"aal1");await assert.rejects(snapshot(),{code:"42501"});
 await sign(0,"aal2",301);assert.equal((await snapshot()).estimate.additional,null);
 await assert.rejects(configure("storage",0,100),{code:"42501"});
 await sign(0);
 await assert.rejects(q("select * from lance_capacity.alert"),{code:"42501"});
 await assert.rejects(q("select lance_capacity.collect_local()"),{code:"42501"});
 await assert.rejects(measure("database",0),{code:"22023"});
 await configure("storage",0,100);
 await assert.rejects(configure("storage",0,100),{code:"P0409"});
 await assert.rejects(configure("storage",1,100,false,90,80,70),{code:"23514"});
 await assert.rejects(configure("storage",1,1000000001),{code:"23514"});
 await assert.rejects(configure("storage",1,100,true),{code:"23514"});
 let d;
 const resource=(id)=>d.resources.find(r=>r.id===id);
 for(const [amount,level] of [[69,0],[70,1],[79,1],[80,2],[89,2],[90,3],[100,4]]){
  await measure("storage",amount);d=await snapshot();assert.equal(resource("storage").level,level);assert.equal(resource("storage").percent,amount);
 }
 assert.equal(d.alerts.filter(a=>a.resource_id==="storage"&&a.kind==="level").length,3);
 await measure("storage",100);assert.equal((await snapshot()).alerts.length,d.alerts.length);
 await measure("storage",97);d=await snapshot();assert.equal(resource("storage").level,4);
 await measure("storage",79);d=await snapshot();assert.equal(resource("storage").level,1);
 await measure("storage",80);d=await snapshot();assert.equal(resource("storage").level,2);
 assert(d.alerts.some(a=>a.resource_id==="storage"&&a.kind==="level"&&a.level===2&&a.occurrences===2));
 const before=d.alerts.length;for(const val of [79,80,79,80])await measure("storage",val);
 d=await snapshot();assert.equal(d.alerts.length,before);
 await measure("storage",76);await measure("storage",69);d=await snapshot();assert.equal(resource("storage").level,1);
 await measure("storage",66);d=await snapshot();assert.equal(resource("storage").level,0);
 const alert=d.alerts[0];await q("select public.lance_admin_capacity_read($1)",[alert.id]);d=await snapshot();assert.equal(d.alerts[0].read,true);
 await measure("storage",null);d=await snapshot();assert.equal(resource("storage").availability,"unavailable");assert.equal(resource("storage").used,null);
 await measure("storage",0);d=await snapshot();assert.equal(resource("storage").availability,"fresh");assert.equal(resource("storage").used,0);
 await db.exec("reset role");await db.exec("update lance_capacity.sample set observed_at=now()-interval '2 hours' where resource_id='storage';select lance_capacity.evaluate('storage');");
 await sign(0);d=await snapshot();assert.equal(resource("storage").availability,"stale");
 assert.equal(resource("egress").availability,"unknown");assert.equal(resource("egress").used,null);
 await assert.rejects(measure("egress",1),{code:"22023"});
 await q("select public.lance_admin_capacity_measure('egress',0,statement_timestamp(),now()-interval '1 day',now()+interval '28 days','provider fixture')");
 d=await snapshot();assert.equal(resource("egress").used,0);assert.equal(resource("cached_egress").used,null);
 await db.exec("reset role");await sample("database",150000000);await sample("registered",100);await sample("player_logical_bytes",40000000);
 await sign(0);d=await snapshot();assert.equal(d.estimate.additional,100);assert.equal(d.estimate.existing_gap,100000000);
 await q("select public.lance_admin_capacity_plan(0,1000000,100000000,10000000,20000000,120,'fixture plan')");
 d=await snapshot();assert.equal(d.estimate.additional,20);
 await configure("history_segments",0,100,true);
 await db.exec("reset role");
 const upload="c0000000-0000-4000-8000-000000000001";
 await q("insert into public.account_history_snapshot values($1,$2,'pending',0,3,3,now()+interval '1 hour')",[upload,ana]);
 const part=(i,n)=>q("insert into public.account_history_part(upload_id,part_index,games) values($1,$2,jsonb_build_array(repeat('x',$3)))",[upload,i,n]);
 await part(0,50);
 const used=async()=>Number((await one("select used_bytes from public.account_history_budget")).used_bytes);
 const first=await used();assert(first>50&&first<90);
 await assert.rejects(part(1,50),{code:"P0001"});assert.equal(await used(),first);
 assert.equal(Number((await one("select count(*) n from public.account_history_part")).n),1);
 await q("update public.account_history_part set part_index=2 where upload_id=$1 and part_index=0",[upload]);assert.equal(await used(),first);
 await q("delete from public.account_history_part where upload_id=$1",[upload]);assert.equal(await used(),0);
 await part(1,50);assert.equal(await used(),first);
 // Existing operations not subject to new gate.
 await q("insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,turn_since) values('000000000000000000000001',$1,$2,'playing',60000,60000,0,10)",[ana,bia]);
 assert.equal((await one("select status from public.private_rooms")).status,"playing");
 await db.exec("delete from lance_capacity.sample where resource_id in ('database','registered','player_logical_bytes','history_segments','postgres_connections');select lance_capacity.collect_local();");
 await sign(0);d=await snapshot();assert.equal(resource("registered").used,4);assert.equal(resource("history_segments").used,first);
 assert(resource("database").used>0);
 await db.exec("reset role");await q("update auth.sessions set not_after=now()-interval '1 minute' where id=$1",[sessions[0]]);await sign(0);await assert.rejects(snapshot(),{code:"42501"});
 console.log("PASS owner, seven thresholds, hysteresis, freshness, windows, MFA, config, estimate, counter rollback/reuse/delete, local collection and session expiry");
 }finally{await db.close();}
});
