// SPDX-License-Identifier: AGPL-3.0-only
// The migration 041, only in a local database. The same rules against the real account service: security/new-accounts.mjs.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";
import {accountTables} from "./security/attack-suite.mjs";

const file=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8");
const ana="a0000000-0000-4000-8000-000000000001",bia="a0000000-0000-4000-8000-000000000002";

test("041: entra fechada, o gancho escolhe quem nasce, os tetos valem e o Google não junta contas sozinho",async()=>{
  const db=new PGlite(),rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema lance_admin;
      create table auth.users(id uuid primary key);create table auth.sessions(user_id uuid);create table auth.mfa_factors(user_id uuid);`);
    await db.exec(accountTables);
    await db.exec(await file("migrations","202612130024_google_manual_link.sql"));await db.exec(await file("optional","041_new_accounts.sql"));
    const event=(way,email,more={},address="203.0.113.7")=>({metadata:{name:"before-user-created",ip_address:address},user:{email,phone:"",is_anonymous:false,
      app_metadata:{provider:way,providers:[way]},user_metadata:way==="google"?{email,email_verified:true}:{},...more}});
    const ask=async(...args)=>{const [{r}]=await rows("select lance_admin.before_user_created($1) as r",[JSON.stringify(event(...args))]);return r.error?.message??"ok";};
    const rules=text=>db.exec("update lance_admin.signup_rules set "+text),clear=()=>db.exec("delete from lance_admin.signup_admissions");

    // Closed on arrival
    assert.equal(await ask("google","a@x.org"),"lance_signup_closed");assert.equal(await ask("email","a@x.org"),"lance_signup_closed");
    await rules("google=true,email=true");
    assert.equal(await ask("google","a@x.org"),"ok");assert.equal(await ask("email","b@x.org"),"ok");
    // Everything else is refused
    for (const [way,email,more] of [["github","a@x.org"],["email",""],["email","sem-arroba"],["email","a".repeat(250)+"@x.org"],["email","a@x.org",{phone:"5511999990000"}],["email","a@x.org",{is_anonymous:true}],
      ["email","a@x.org",{is_anonymous:undefined}],["email","a@x.org",{user_metadata:{papel:"dono"}}],["email","a@x.org",{app_metadata:{provider:"email",providers:["email","google"]}}],["email","a@x.org",{app_metadata:{}}],
      ["google","a@x.org",{user_metadata:{email:"a@x.org",email_verified:false}}],["google","a@x.org",{user_metadata:{email:"a@x.org"}}],["google","a@x.org",{user_metadata:{email:"b@x.org",email_verified:true}}]])
      assert.equal(await ask(way,email,more),"lance_signup_refused",JSON.stringify([way,more]));
    for (const broken of ["{}","null",'{"user":null}']) assert.equal((await rows("select lance_admin.before_user_created($1) as r",[broken]))[0].r.error.http_code,403);

    // Limits, by address, by hour for messages, by hour and by day for all
    await clear();await rules("origin_hourly=2");
    assert.deepEqual([await ask("email","1@x.org"),await ask("google","2@x.org"),await ask("email","3@x.org"),await ask("email","4@x.org",{},"203.0.113.8")],["ok","ok","lance_signup_busy","ok"]);
    await clear();await rules("origin_hourly=100,email_hourly=1");
    assert.deepEqual([await ask("email","1@x.org"),await ask("email","2@x.org"),await ask("google","3@x.org")],["ok","lance_signup_busy","ok"]);
    await clear();await rules("email_hourly=100,hourly=100,daily=2");await ask("email","1@x.org");await db.exec("update lance_admin.signup_admissions set at=now()-interval '3 hours'");
    assert.deepEqual([await ask("email","2@x.org"),await ask("google","3@x.org")],["ok","lance_signup_busy"]);
    await db.exec("update lance_admin.signup_admissions set at=now()-interval '3 days'");assert.equal(await ask("email","4@x.org"),"ok");
    assert.equal((await rows("select * from lance_admin.signup_admissions")).length,1,"what is older than two days is gone");
    const kept=JSON.stringify(await rows("select encode(origin,'escape') o,encode(person,'escape') p,provider from lance_admin.signup_admissions"));
    assert(!/x\.org|203\.0/.test(kept),"neither the address nor the email stays");
    // Yesterday's secret goes away, so yesterday's codes say nothing
    await db.exec("update lance_admin.signup_days set day=day-1");await rules("daily=100");await ask("email","5@x.org");assert.equal((await rows("select * from lance_admin.signup_days")).length,1);

    // Google: born with it, yes; put into an account that already exists, no
    const born=(id,{email="g@x.org",password=null,verified="true",confirmed=true,phone=null,sso=false,anonymous=false,before=null}={})=>db.transaction(async tx=>{
      await tx.query("insert into auth.users(id,email,encrypted_password,email_confirmed_at,phone,is_sso_user,is_anonymous) values($1,$2,$3,$4,$5,$6,$7)",[id,email,password,confirmed?new Date():null,phone,sso,anonymous]);
      if (before) await before(tx);
      await tx.query("insert into auth.identities(provider,provider_id,user_id,identity_data) values('google',$1,$2,$3)",["g"+id,id,JSON.stringify({email:"g@x.org",email_verified:verified==="true"})]);
    });
    const wipe=()=>db.exec("delete from auth.identities;delete from auth.sessions;delete from auth.mfa_factors;delete from auth.users;");
    await born(ana);await wipe();
    const no={code:"42501"};
    for (const [why,options] of [["senha",{password:"x"}],["Google sem e-mail confirmado",{verified:"false"}],["conta sem confirmar",{confirmed:false}],["outro e-mail",{email:"outro@x.org"}],["telefone",{phone:"55"}],["sso",{sso:true}],["anônima",{anonymous:true}],
      ["outra identidade",{before:tx=>tx.query("insert into auth.identities values('github','z',$1,'{}')",[ana])}],["já entrou antes",{before:tx=>tx.query("insert into auth.sessions(user_id) values($1)",[ana])}],["tem autenticador",{before:tx=>tx.query("insert into auth.mfa_factors(user_id) values($1)",[ana])}]]) {
      await assert.rejects(born(ana,options),no,why);assert.equal((await rows("select * from auth.users")).length,0,why);
    }
    await rules("google=false");await assert.rejects(born(ana),no,"fechado");await rules("google=true");
    await born(ana);await db.query("insert into auth.users(id,email) values($1,'bia@x.org')",[bia]);
    await assert.rejects(db.query("update auth.identities set user_id=$1 where user_id=$2",[bia,ana]),no);

    // Email: without the hook nobody signs up alone; the owner still creates accounts in the dashboard
    const signup=(id,email,{sent=true,invited=false}={})=>db.transaction(async tx=>{
      await tx.query("insert into auth.users(id,email,encrypted_password,confirmation_sent_at,invited_at) values($1,$2,'x',$3,$4)",[id,email,sent?new Date():null,invited?new Date():null]);
      await tx.query("insert into auth.identities(provider,provider_id,user_id,identity_data) values('email',$1,$2,'{}')",["e"+id,id]);
    });
    await wipe();await clear();
    await assert.rejects(signup(bia,"b@x.org"),no);await ask("email","outra@x.org");await assert.rejects(signup(bia,"b@x.org"),no,"a admissão é daquele e-mail");
    await ask("email","B@x.org");await signup(bia,"b@x.org");await wipe();
    await signup(bia,"b@x.org",{sent:false});await signup(ana,"c@x.org",{invited:true});

    // Cleaning: only who signed up alone and never confirmed, after two days
    await wipe();await ask("email","v@x.org");await signup(ana,"v@x.org");await signup(bia,"p@x.org",{sent:false});
    assert.equal((await rows("select lance_admin.prune_pending_accounts() n"))[0].n,0);await db.exec("update auth.users set created_at=now()-interval '3 days'");
    assert.equal((await rows("select lance_admin.prune_pending_accounts() n"))[0].n,1);assert.deepEqual((await rows("select id from auth.users")).map(row=>row.id),[bia]);

    // Out of reach, and undone with accounts inside
    for (const role of ["anon","authenticated","service_role"]) {await db.exec("set role "+role);await assert.rejects(rows("select * from lance_admin.signup_rules"),no);await assert.rejects(rows("select lance_admin.before_user_created('{}')"),no);await db.exec("reset role");}
    await db.exec("set role supabase_auth_admin");await rows("select lance_admin.before_user_created('{}')");await assert.rejects(rows("select * from lance_admin.signup_rules"),no);await db.exec("reset role");
    await wipe();await born(ana);await db.exec(await file("optional","041_new_accounts.down.sql"));
    assert.equal((await rows("select * from auth.identities")).length,1);await assert.rejects(born(bia,{email:"g@x.org"}),no,"de volta: o Google só vincula");
    await db.exec(await file("optional","041_new_accounts.sql"));assert.deepEqual((await rows("select google,email from lance_admin.signup_rules"))[0],{google:false,email:false});
  } finally {await db.close();}
});
