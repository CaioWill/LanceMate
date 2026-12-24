// SPDX-License-Identifier: AGPL-3.0-only
// The migration 042, only in a local database.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {buildDb} from "./security/attack-suite.mjs";

test("042: só o dono vê e muda o cadastro, e a cópia que cresce para perto do fim do banco",async()=>{
  const {db,rows,asService,asUser,asGuest,ids:{ana,bia}}=await buildDb(),no={code:"42501"};
  const read=async()=>(await rows("select public.lance_admin_signups() r"))[0].r,set=async(...args)=>(await rows("select public.lance_admin_signups_set($1,$2,$3,$4) r",args))[0].r;
  try {
    for (const enter of [()=>asGuest(),()=>asUser(bia)]) {await enter();await assert.rejects(read(),no);await assert.rejects(set(true,true,false,false),no);}
    // Everyone on the team but the owner
    await asService();await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'administrator',array['reports.review','community.review','audit.read'])",[bia]);
    await asUser(bia);await assert.rejects(read(),no);await assert.rejects(set(true,true,false,false),no);
    await asUser(ana);let now=await read();
    assert.deepEqual([now.google,now.email,now.hour,now.hourly,now.day,now.daily,now.email_hourly,now.full],[false,false,0,60,0,200,25,false]);
    // An old code reads, but does not change
    await asUser(ana,600);await read();await assert.rejects(set(true,true,false,false),no);
    await asUser(ana);now=await set(true,false,false,false);assert.deepEqual([now.google,now.email],[true,false]);
    await assert.rejects(set(true,true,false,false),{code:"P0409"},"the screen was old");await assert.rejects(set(null,true,true,false),{code:"22023"});
    now=await set(false,false,false,false);assert.deepEqual([now.google,now.email],[false,false],"closing never waits for a fresh screen");
    await asService();const audit=await rows("select details from lance_admin.audit where action='signup.rules' order by id");
    assert.deepEqual(audit.map(row=>row.details),[{before:{google:false,email:false},after:{google:true,email:false}},{before:{google:true,email:false},after:{google:false,email:false}}]);

    // The numbers: who was admitted and who is really in
    const event=JSON.stringify({metadata:{ip_address:"203.0.113.7"},user:{email:"n@x.org",phone:"",is_anonymous:false,app_metadata:{provider:"email",providers:["email"]},user_metadata:{}}});
    const ask=async()=>(await rows("select lance_admin.before_user_created($1) r",[event]))[0].r.error?.message??"ok";
    await db.exec("update lance_admin.signup_rules set email=true");assert.equal(await ask(),"ok");await asUser(ana);now=await read();assert.deepEqual([now.hour,now.email_hour,now.day],[1,1,1]);

    // The database near its end: no new accounts first, then no growing copies
    await asService();await db.exec("update lance_admin.signup_rules set full_at=1");assert.equal(await ask(),"lance_signup_busy");
    await asUser(ana);assert.equal((await read()).full,true);await asService();
    const chess=(command,expected,changes)=>rows("select public.lance_sync($1,$2,$3,$4) r",[bia,command,expected,changes&&JSON.stringify(changes)]).then(([row])=>row.r);
    const english=(command,expected,progress)=>rows("select public.lance_english_sync($1,$2,$3,$4) r",[bia,command,expected,progress&&JSON.stringify(progress)]).then(([row])=>row.r);
    const settings=text=>({settings:{lcPrefs:text,lcv:null}});
    assert.equal((await chess("syncWrite",0,settings("um texto comprido"))).revision,1);assert.equal((await english("englishWrite",0,{v:2,unit:"12"})).revision,1);
    await db.exec("update lance_admin.signup_rules set pause_at=1");
    await assert.rejects(chess("syncWrite",1,settings("um texto bem mais comprido do que antes")),{code:"P0001"});await assert.rejects(english("englishWrite",1,{v:2,unit:"123"}),{code:"P0001"});
    assert.equal((await chess("syncRead",null,null)).revision,1);assert.equal((await english("englishRead",null,null)).progress.unit,"12","nothing was lost");
    assert.equal((await chess("syncWrite",1,settings("curto"))).revision,2);assert.equal((await english("englishWrite",1,{v:2,unit:"1"})).revision,2);
    assert.equal((await english("englishDelete",2,null)).revision,3);assert(!(await chess("syncDelete",2,null)).error);

    // Undone and done again
    await db.exec(await readFile(new URL("supabase/optional/042_accounts_control.down.sql",import.meta.url),"utf8"));
    assert.equal((await english("englishWrite",3,{v:2,unit:"9"})).revision,4);
    await db.exec(await readFile(new URL("supabase/optional/042_accounts_control.sql",import.meta.url),"utf8"));
  } finally {await db.close();}
});
