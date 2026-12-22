// SPDX-License-Identifier: AGPL-3.0-only
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

test("A equipe administrativa usa sessão ativa, MFA, permissões do banco e auditoria",async()=>{
  const db=new PGlite();
  const code="000000000000000000000001";
  const sessions=new Map([ana,bia,carla,dan].map((id,i)=>[id,`b0000000-0000-4000-8000-00000000000${i+1}`]));
  const denied=error=>error.code==="42501";
  const query=(sql,args=[])=>db.query(sql,args);
  const rows=async(sql,args)=>(await query(sql,args)).rows;
  const member=(id,role,permissions)=>query("select public.lance_admin_set_member($1,$2,$3)",[id,role,permissions]);
  const decision=(id,revision,status,why)=>rows(
    "select public.lance_admin_review_report($1,$2,$3,$4) as revision",[id,revision,status,why]);
  const queue=()=>rows("select * from public.lance_admin_reports()");
  const audit=()=>rows("select * from public.lance_admin_audit()");
  const entry=()=>rows("select * from public.lance_admin_entry()");
  async function signIn(id,{aal="aal2",age=0}={}) {
    await db.exec("reset role; set role authenticated;");
    const claims={sub:id,session_id:sessions.get(id),aal,
      amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]};
    await query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
      [id,JSON.stringify(claims)]);
  }
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),
        aal text, factor_id uuid, not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,
        id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as
        $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    for (const [id,session] of sessions) await query("insert into auth.sessions(id,user_id) values($1,$2)",[session,id]);
    await query("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified'),($2,'totp','unverified')",[ana,bia]);
    for (const filename of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql",
      "202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"]) {
      await db.exec(await readFile(new URL("supabase/migrations/"+filename,import.meta.url),"utf8"));
    }
    await assert.rejects(query("select lance_admin.bootstrap_owner($1)",[bia]),denied);
    await signIn(ana);
    await assert.rejects(query("select lance_admin.bootstrap_owner($1)",[ana]),denied);
    await db.exec("reset role");
    await query("select lance_admin.bootstrap_owner($1)",[ana]);
    await assert.rejects(query("select lance_admin.bootstrap_owner($1)",[ana]),denied);
    await query("update auth.mfa_factors set status='verified' where user_id=$1",[bia]);
    await query("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified'),($2,'totp','verified')",[carla,dan]);
    await assert.rejects(query("delete from auth.users where id=$1",[ana]),{code:"23503"});
    await query(`insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,turn_since)
      values($1,$2,$3,'playing',60000,60000,0,10)`,[code,bia,dan]);
    await query(`insert into public.player_reports(code,reporter,reported,category,note)
      values($1,$2,$3,'fair_play','Relato privado de teste')`,[code,bia,dan]);

    await db.exec("set role anon");
    await assert.rejects(queue(),denied);
    await assert.rejects(entry(),denied);
    await db.exec("reset role");
    const [{id:ownerFactor}]=await rows("select id from auth.mfa_factors where user_id=$1",[ana]);
    await signIn(ana,{aal:"aal1"});
    assert.deepEqual(await entry(),[{factor_id:ownerFactor}]);
    await assert.rejects(audit(),denied);
    await signIn(ana,{age:301});
    assert.deepEqual((await audit()).map(event=>event.action),["owner.bootstrap"]);
    await assert.rejects(member(bia,"administrator",["audit.read"]),denied);

    await signIn(ana);
    assert.equal((await audit()).length,1);
    await db.exec("reset role");
    await query("update auth.sessions set not_after=statement_timestamp()-interval '1 second' where id=$1",[sessions.get(ana)]);
    await signIn(ana);
    await assert.rejects(audit(),denied);
    await assert.rejects(member(bia,"administrator",["audit.read"]),denied);
    await db.exec("reset role");
    await query("update auth.sessions set not_after=statement_timestamp()+interval '1 hour' where id=$1",[sessions.get(ana)]);
    await signIn(ana);
    assert.equal((await audit()).length,1);
    await db.exec("reset role");
    await query("update auth.sessions set not_after=null where id=$1",[sessions.get(ana)]);
    await signIn(ana);
    await assert.rejects(member(ana,null,[]),denied);
    await assert.rejects(member(bia,"owner",[]),{code:"22023"});
    await assert.rejects(member(carla,"moderator",["audit.read"]),{code:"22023"});
    await member(bia,"administrator",["audit.read"]);
    await member(carla,"moderator",["reports.review"]);
    await member(carla,"moderator",["reports.review"]);
    assert.deepEqual(await rows("select * from public.lance_admin_staff()"),[
      {user_id:bia,member_role:"administrator",permissions:["audit.read"]},
      {user_id:carla,member_role:"moderator",permissions:["reports.review"]}
    ]);
    await signIn(dan);
    assert.deepEqual(await entry(),[]);
    await assert.rejects(queue(),denied);
    await assert.rejects(query("select * from public.account_sync"),denied);

    await signIn(bia);
    await assert.rejects(queue(),denied);
    await assert.rejects(member(bia,"administrator",["audit.read","reports.review"]),denied);
    await assert.rejects(member(dan,"moderator",["reports.review"]),denied);
    await assert.rejects(query("select * from lance_admin.audit"),denied);
    await assert.rejects(query("select * from public.player_reports"),denied);
    assert.deepEqual((await audit()).map(event=>event.action),["staff.change","staff.change","owner.bootstrap"]);

    await signIn(carla);
    const [report]=await queue();
    const id=report.case_id;
    assert.deepEqual(Object.keys(report).sort(),
      ["case_id","category","created_at","decision","note","rationale","reported","revision"]);
    assert.equal(report.reported,dan);
    assert.equal(report.decision,"open");
    assert.equal(report.revision,0);
    await assert.rejects(audit(),denied);
    await assert.rejects(decision(id,0,"dismissed"," "),{code:"22023"});
    await signIn(carla,{age:301});
    await assert.rejects(decision(id,0,"dismissed","Evidência insuficiente."),denied);
    await signIn(carla);
    assert.deepEqual(await decision(id,0,"dismissed","Evidência insuficiente."),[{revision:1}]);
    await assert.rejects(decision(id,0,"substantiated","Revisão anterior."),{code:"P0409"});
    assert.deepEqual(await decision(id,1,"open","Nova informação."),[{revision:2}]);
    assert.deepEqual(await decision(id,2,"substantiated","Revisão humana concluída."),[{revision:3}]);
    assert.deepEqual((await queue()).map(r=>[r.revision,r.decision]),[[3,"substantiated"]]);
    assert.deepEqual((await rows("select * from public.lance_admin_report_history($1)",[id]))
      .map(r=>[r.decision,r.rationale]),[
      ["substantiated","Revisão humana concluída."],["open","Nova informação."],["dismissed","Evidência insuficiente."]
    ]);

    await signIn(ana);
    await member(carla,null,[]);
    await signIn(carla);
    await assert.rejects(queue(),denied);
    assert.deepEqual(await entry(),[]);
    await signIn(bia);
    assert.equal((await audit())[0].action,"staff.change");
    assert.equal((await audit()).filter(event=>event.action==="report.review").length,3);
    assert.equal(JSON.stringify(await audit()).includes("Relato privado"),false);
    await db.exec("reset role");
    await query("update auth.mfa_factors set status='unverified' where user_id=$1",[bia]);
    await signIn(bia);
    await assert.rejects(audit(),denied);
    assert.deepEqual(await entry(),[]);

    const recover = (owner,replacement,incident="OPS-TEST-01") =>
      query("select lance_admin.recover_owner($1,$2,$3)",[owner,replacement,incident]);
    for (const role of ["authenticated","anon","service_role"]) {
      await db.exec("reset role; set role "+role);
      await assert.rejects(recover(ana,carla),denied);
    }
    await db.exec("reset role");
    await assert.rejects(recover(ana,carla),denied);
    await query(`update auth.sessions s set aal='aal2',factor_id=f.id
      from auth.mfa_factors f where s.id=$1 and f.user_id=s.user_id`,[sessions.get(carla)]);
    await query("insert into auth.mfa_amr_claims values($1,'totp',now()-interval '6 minutes')",[sessions.get(carla)]);
    await assert.rejects(recover(ana,carla),denied);
    await query("update auth.mfa_amr_claims set updated_at=now() where session_id=$1",[sessions.get(carla)]);
    await assert.rejects(recover(dan,carla),{code:"P0409"});
    await assert.rejects(recover(ana,carla,""),{code:"22023"});
    await recover(ana,carla);
    await assert.rejects(recover(ana,carla),{code:"P0409"});
    assert.deepEqual(await rows("select user_id from lance_admin.owner"),[{user_id:carla}]);
    assert.equal((await rows("select id from auth.users")).length,4);
    await signIn(ana);
    await assert.rejects(audit(),denied);
    await signIn(carla);
    const [recovery] = await audit();
    assert.equal(recovery.actor,null);
    assert.equal(recovery.action,"owner.recover");
    assert.equal(recovery.subject,carla);
    assert.equal(recovery.details.previous_owner,ana);
    assert.equal(recovery.details.incident,"OPS-TEST-01");
    await db.exec("reset role");
    await query("update auth.mfa_factors set status='verified' where user_id=$1",[bia]);
    await query("delete from auth.sessions where id=$1",[sessions.get(bia)]);
    assert.deepEqual(await rows("select status,result from public.private_rooms where code=$1",[code]),
      [{status:"playing",result:null}]);
    await signIn(bia);
    await assert.rejects(audit(),denied);

    const submit=(request,category="accessibility",title="Revisar o foco do tabuleiro")=>rows(
      "select public.lance_contribute($1,$2,$3,'Após cancelar, conferir o foco na casa original.') as id",[request,category,title]);
    const mine=before=>rows("select * from public.lance_my_contributions($1)",[before??null]);
    const contributions=(state="received")=>rows("select * from public.lance_admin_contributions($1)",[state]);
    const review=(target,revision,state)=>query("select public.lance_admin_review_contribution($1,$2,$3,'Resposta para o autor.')",
      [target,revision,state]);
    const request=randomUUID();
    await db.exec("reset role; set role anon");
    await assert.rejects(submit(request),denied);
    await assert.rejects(mine(),denied);
    await signIn(ana,{aal:"aal1"});
    await assert.rejects(submit(request,"security"),{code:"22023"});
    const [{id:contribution}]=await submit(request);
    assert.deepEqual(await submit(request),[{id:contribution}]);
    await assert.rejects(submit(request,"bug"),{code:"P0409"});
    for(let index=0;index<4;index++) await submit(randomUUID());
    await assert.rejects(submit(randomUUID()),{code:"P0429"});
    assert.equal((await mine()).length,5);
    await assert.rejects(contributions(),denied);
    await assert.rejects(query("select * from lance_admin.contributions"),denied);

    await signIn(dan);
    assert.deepEqual(await mine(contribution),[]);
    const [{id:other}]=await submit(request,"idea");
    assert.notEqual(other,contribution);
    await signIn(carla);
    await member(dan,"administrator",["audit.read","reports.review","community.review"]);
    await signIn(dan,{age:301});
    assert.equal((await contributions()).length,6);
    assert.equal(Object.hasOwn((await contributions())[0],"author"),false);
    await assert.rejects(review(contribution,0,"reviewing"),denied);
    await signIn(dan);
    await assert.rejects(review(other,0,"reviewing"),{code:"P0422"});
    await assert.rejects(review(contribution,0,"implemented"),{code:"22023"});
    await review(contribution,0,"reviewing");
    await assert.rejects(review(contribution,0,"declined"),{code:"P0409"});
    await review(contribution,1,"accepted");
    await review(contribution,2,"planned");
    await review(contribution,3,"implemented");
    const logs=(await audit()).filter(entry=>entry.action==="community.review");
    assert.equal(logs.length,4);
    assert.equal(JSON.stringify(logs).includes("Resposta para o autor"),false);
    await signIn(ana,{aal:"aal1"});
    const verified=(await mine()).find(row=>row.id===contribution);
    assert.deepEqual([verified.state,verified.response],["implemented","Resposta para o autor."]);
    assert.equal((await mine()).some(row=>row.id===other),false);
    await signIn(carla);
    await member(dan,"administrator",["audit.read","reports.review"]);
    await signIn(dan);
    await assert.rejects(contributions(),denied);
    await db.exec("reset role");
    await query("delete from auth.sessions where user_id=$1",[ana]);
    await query("delete from auth.mfa_factors where user_id=$1",[ana]);
    await query("delete from auth.users where id=$1",[ana]);
    assert.deepEqual(await rows("select id from lance_admin.contributions"),[{id:other}]);
  } finally {
    await db.close();
  }
});
