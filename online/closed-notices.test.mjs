// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 031, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";

test("Proposta 031: o código do celular só lê quantidades, pode ser cancelado e some com a conta",async()=>{
  const db=new PGlite(),rows=async(sql,args=[])=>(await db.query(sql,args)).rows,denied=error=>error.code==="42501";
  const apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const signIn=async id=>{await db.exec("reset role;set role authenticated;");await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
  const phone=async()=>{await db.exec("reset role;set role anon;");await db.query("select set_config('request.jwt.claim.sub','',false)");};
  const counts=async code=>{await phone();return (await rows("select public.lance_notice_counts($1) c",[code]))[0].c;},issue=async id=>{await signIn(id);return (await rows("select public.lance_notice_code() c"))[0].c;};
  const social=async(actor,command,args={})=>{await db.exec("reset role");return (await rows("select public.lance_social($1,$2,$3) r",[actor,command,JSON.stringify(args)]))[0].r;};
  try {
    await init(db);await db.exec("create schema if not exists lance_admin");await apply("031_closed_app_notices.sql");
    for(const [id,username] of [[ana,"ana"],[bia,"bia"],[carla,"carla"]])await social(id,"profileSave",{username,avatar:"knight",discoverable:true});
    // Only a signed-in person gets a code; the code itself is not kept.
    await phone();await assert.rejects(rows("select public.lance_notice_code()"),denied);
    const code=await issue(bia);assert.match(code,/^[a-f0-9]{64}$/);
    await db.exec("reset role");assert.equal(JSON.stringify(await rows("select encode(seal,'hex') s from lance_admin.notice_codes")).includes(code),false);
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);await assert.rejects(rows("select * from lance_admin.notice_codes"),denied);}
    const empty=await counts(code);assert.deepEqual([empty.invites,empty.contacts],[0,0]);
    // A request and an invitation arrive; the answer has quantities and marks, nothing else.
    await social(ana,"friendRequest",{username:"bia"});const one=await counts(code);assert.deepEqual([one.invites,one.contacts],[0,1]);assert.notEqual(one.contact_mark,empty.contact_mark);
    assert.deepEqual(Object.keys(one).sort(),["contact_mark","contacts","invite_mark","invites"]);assert.equal(JSON.stringify(one).includes("ana"),false);
    const accepted=await social(bia,"friendAccept",{username:"ana"});assert.equal(accepted.ok,true,JSON.stringify(accepted));
    const invited=await social(ana,"friendInvite",{username:"bia",speed:"rapid",side:"w"});assert.ok(invited.code,JSON.stringify(invited));
    const two=await counts(code);assert.deepEqual([two.invites,two.contacts],[1,0]);assert.deepEqual(await counts(code),two,"asking again changes nothing");
    assert.equal((await counts(await issue(ana))).invites,0,"who sent it is not told");
    // Blocked people do not get through; old invitations do not count.
    await db.exec("reset role");await rows("insert into public.player_blocks(actor,target) values($1,$2)",[bia,ana]);assert.equal((await counts(code)).invites,0);
    await db.exec("reset role;delete from public.player_blocks;update public.player_invites set created_at=now()-interval '2 days'");assert.equal((await counts(code)).invites,0);
    // Wrong, invented or malformed codes answer nothing.
    for(const bad of [null,"","x","0".repeat(64),code.toUpperCase(),code+"0"])assert.equal(await counts(bad),null,String(bad));
    // Five phones; the oldest leaves. Cancelling works without the account.
    const more=[];for(let i=0;i<5;i++)more.push(await issue(bia));assert.equal(await counts(code),null);for(const item of more)assert.ok(await counts(item));
    await phone();await rows("select public.lance_notice_forget($1)",[more[0]]);await rows("select public.lance_notice_forget(null)");assert.equal(await counts(more[0]),null);assert.ok(await counts(more[1]));
    // Unused for 90 days leaves on the next request; the deleted account takes its codes.
    await db.exec("reset role");await rows("update lance_admin.notice_codes set used_at=now()-interval '91 days' where owner=$1",[bia]);await issue(carla);assert.equal(await counts(more[1]),null);
    const last=await issue(bia);await db.exec("reset role");await rows("delete from auth.users where id=$1",[bia]);assert.equal(await counts(last),null);
    await db.exec("reset role");await apply("031_closed_app_notices.down.sql");assert.equal((await rows("select to_regclass('lance_admin.notice_codes') t"))[0].t,null);await phone();await assert.rejects(rows("select public.lance_notice_counts('x')"),error=>error.code==="42883");
    await db.exec("reset role");await apply("031_closed_app_notices.sql");assert.ok(await counts(await issue(ana)),"applies again");
  } finally {await db.close();}
});
