// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 048, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Proposta 048: o outro aparelho sabe qual cópia mudou, sem ver o que há nela",async()=>{
  const db=new PGlite(),apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const one=async(sql,values)=>(await db.query(sql,values)).rows[0]?.v;
  const as=async(role,id,work)=>{await db.exec("reset role");await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id??""]);await db.exec("set role "+role);try{return await work();}finally{await db.exec("reset role");}};
  const copy=(id,revision,lcv)=>as("service_role",null,()=>one("select public.lance_sync($1,'syncWrite',$2,$3) v",[id,revision,{settings:{lcPrefs:null,lcv}}]));
  const days=(id,command,revision,progress=null)=>as("service_role",null,()=>one("select public.lance_days_sync($1,$2,$3,$4) v",[id,command,revision,progress]));
  const mine=id=>as("authenticated",id,async()=>(await db.query("select player_id,copy,english,awards,days from public.sync_updates")).rows);
  try {
    await init(db);for(const name of ["032_english_progress.sql","037_local_awards.sql","047_study_days.sql"])await apply(name);
    // A copy from before this migration already has its number.
    assert.equal((await copy(ana,0,1)).revision,1);await apply("048_sync_updates.sql");
    assert.deepEqual(await mine(ana),[{player_id:ana,copy:1,english:0,awards:0,days:0}]);
    assert.deepEqual(await mine(bia),[],"who never saved has no line, and nobody sees the line of another");
    assert.equal((await copy(ana,1,0)).revision,2);assert.equal((await days(ana,"daysWrite",0,{v:1,days:{}})).revision,1);
    const english=await as("service_role",null,()=>one("select public.lance_english_sync($1,'englishWrite',0,$2) v",[ana,{v:2,began:true}]));
    const awards=await as("service_role",null,()=>one("select public.lance_awards_sync($1,'awardsWrite',0,$2) v",[ana,{schema:1,events:[],awards:[]}]));
    assert.equal(english.revision,1,JSON.stringify(english));assert.equal(awards.revision,1,JSON.stringify(awards));
    assert.deepEqual(await mine(ana),[{player_id:ana,copy:2,english:1,awards:1,days:1}]);
    // Refused and repeated writes ring nothing; deleting does.
    assert.match((await copy(ana,1,1)).error,/outro dispositivo/);assert.equal((await copy(ana,2,0)).revision,2);
    assert.equal((await days(ana,"daysDelete",1)).revision,2);
    assert.deepEqual(await mine(ana),[{player_id:ana,copy:2,english:1,awards:1,days:2}]);
    // What the app asks when it opens: the four numbers, only of who asks.
    const asked=id=>as("authenticated",id,()=>one("select public.lance_sync_versions() v"));
    assert.deepEqual(await asked(ana),{copy:2,english:1,awards:1,days:2});assert.deepEqual(await asked(bia),{copy:0,english:0,awards:0,days:0});
    await assert.rejects(()=>as("anon",null,()=>db.query("select public.lance_sync_versions()")),/permission denied/);
    // The person only reads.
    for(const sql of ["update public.sync_updates set copy=99","delete from public.sync_updates","insert into public.sync_updates(player_id) values('"+bia+"')"])
      await assert.rejects(()=>as("authenticated",ana,()=>db.query(sql)),/permission denied/,sql);
    await assert.rejects(()=>as("anon",null,()=>db.query("select * from public.sync_updates")),/permission denied/);
    assert.equal(await one("select count(*)::int v from pg_publication_tables where pubname='supabase_realtime' and tablename='sync_updates'"),1);
    await db.query("delete from auth.users where id=$1",[ana]);assert.equal(await one("select count(*)::int v from public.sync_updates"),0,"the line goes with the account");
    assert.deepEqual((await db.query("select a.attname v from pg_index i join pg_attribute a on a.attrelid=i.indrelid and a.attnum=any(i.indkey) where i.indrelid='public.sync_updates'::regclass and i.indisprimary")).rows,[{v:"id"}],"the notice of a deleted line must not say whose it was");
    // Going back leaves the copies working.
    assert.equal((await copy(bia,0,1)).revision,1);await apply("048_sync_updates.down.sql");
    assert.equal(await one("select to_regclass('public.sync_updates') v"),null);assert.equal((await copy(bia,1,0)).revision,2);
    await apply("048_sync_updates.sql");assert.equal((await mine(bia))[0].copy,2);
  } finally {await db.close();}
});
