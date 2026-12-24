// SPDX-License-Identifier: AGPL-3.0-only
// The migration 043, only in a local database: who hears that they were called to the team.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {buildDb} from "./security/attack-suite.mjs";

test("043: só quem foi chamado e ainda não tem autenticador recebe o convite, e ele não abre nada",async()=>{
  const {db,rows,asService,asUser,asGuest,ids:{ana,bia}}=await buildDb(),file=name=>readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8");
  const invited=async()=>(await rows("select member_role from public.lance_admin_invited()"))[0]?.member_role??null,no={code:"42501"};
  try {
    await asService();if (!(await rows("select to_regprocedure('public.lance_admin_invited()') is not null r"))[0].r) await db.exec(await file("043_admin_welcome.sql"));
    await asGuest();await assert.rejects(invited(),no);
    await asUser(bia);assert.equal(await invited(),null,"nobody called this person");
    await asService();await db.query("delete from auth.mfa_factors where user_id=$1",[bia]);
    await db.query("insert into lance_admin.members(user_id,role,permissions) values($1,'administrator',array['reports.review','audit.read'])",[bia]);
    await asUser(bia);assert.equal(await invited(),"administrator");
    await assert.rejects(rows("select * from public.lance_admin_reports()"),no,"the invitation does not open the reports");await assert.rejects(rows("select * from public.lance_admin_access()"),no);
    // Someone called without any task in the Administration has nothing to open
    await asService();await db.query("update lance_admin.members set role='contributor',permissions='{}' where user_id=$1",[bia]);await asUser(bia);assert.equal(await invited(),null);
    await asService();await db.query("update lance_admin.members set role='administrator',permissions=array['audit.read'] where user_id=$1",[bia]);
    await db.query("insert into auth.mfa_factors(id,user_id,factor_type,status) values(gen_random_uuid(),$1,'totp','unverified')",[bia]);await asUser(bia);assert.equal(await invited(),"administrator","a key without its first code does not count");
    await asService();await db.query("update auth.mfa_factors set status='verified' where user_id=$1",[bia]);await asUser(bia);assert.equal(await invited(),null);
    await asUser(ana);assert.equal(await invited(),null,"the owner is not a guest");
    await asService();await db.exec(await file("043_admin_welcome.down.sql"));await db.exec(await file("043_admin_welcome.sql"));
  } finally {await db.close();}
});
