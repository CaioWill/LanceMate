// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 050, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Proposta 050: quantos convites esperam, sem gastar chamada de função",async()=>{
  const db=new PGlite(),rows=async(sql,args=[])=>(await db.query(sql,args)).rows,denied=error=>error.code==="42501";
  const apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const as=async(role,id)=>{await db.exec("reset role;set role "+role);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||""]);};
  const waiting=async id=>{await as("authenticated",id);return (await rows("select public.lance_waiting() w"))[0].w;};
  const social=async(actor,command,args={})=>{await db.exec("reset role");return (await rows("select public.lance_social($1,$2,$3) r",[actor,command,JSON.stringify(args)]))[0].r;};
  try {
    await init(db);await apply("050_waiting_invites.sql");
    for (const [id,username] of [[ana,"ana"],[bia,"bia"]]) await social(id,"profileSave",{username,avatar:"knight",discoverable:true});
    await as("anon");await assert.rejects(rows("select public.lance_waiting()"),denied);
    await as("authenticated");await assert.rejects(rows("select public.lance_waiting()"),denied,"nobody signed in");
    const empty=await waiting(bia);assert.deepEqual([empty.invites,empty.contacts],[0,0]);assert.deepEqual(await waiting(bia),empty);
    await social(ana,"friendRequest",{username:"bia"});const one=await waiting(bia);
    assert.deepEqual([one.invites,one.contacts],[0,1]);assert.notEqual(one.contact_mark,empty.contact_mark);assert.equal(JSON.stringify(one).includes("ana"),false);
    assert.equal((await waiting(ana)).contacts,0,"who sent it is not told");
    await social(bia,"friendAccept",{username:"ana"});await social(ana,"friendInvite",{username:"bia",speed:"rapid",side:"w"});
    const two=await waiting(bia);assert.deepEqual([two.invites,two.contacts],[1,0]);assert.notEqual(two.invite_mark,empty.invite_mark);
    await db.exec("reset role");await rows("insert into public.player_blocks(actor,target) values($1,$2)",[bia,ana]);assert.equal((await waiting(bia)).invites,0);
    await db.exec("reset role;delete from public.player_blocks;update public.player_invites set created_at=now()-interval '2 days'");assert.equal((await waiting(bia)).invites,0);
    await db.exec("reset role");await apply("050_waiting_invites.down.sql");await as("authenticated",bia);await assert.rejects(rows("select public.lance_waiting()"),{code:"42883"});
    await db.exec("reset role");await apply("050_waiting_invites.sql");assert.equal((await waiting(ana)).invites,0,"applies again");
  } finally {await db.close();}
});
