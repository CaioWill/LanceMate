// SPDX-License-Identifier: AGPL-3.0-only
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia} from "./db-fixture.mjs";

test("Google só pode ser vinculado por um callback PKCE manual na mesma transação",async()=>{
  const db=new PGlite();
  const denied={code:"42501"};
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create schema lance_admin;
      create table auth.identities(provider text,provider_id text,user_id uuid,primary key(provider,provider_id));
      create table auth.flow_state(id int primary key,user_id uuid,linking_target_id uuid,
        provider_type text,authentication_method text,code_challenge_method text,auth_code_issued_at timestamptz);
      insert into auth.flow_state values
        (1,null,'${ana}','google','oauth','s256',null),(2,null,null,'google','oauth','s256',null),
        (3,null,'${bia}','google','oauth','s256',null),(4,null,'${ana}','google','oauth','plain',null),
        (5,'${ana}','${ana}','google','oauth','s256',now());
      insert into auth.identities values ('email','email','${ana}');`);
    await db.exec(await readFile(new URL("supabase/migrations/202612130024_google_manual_link.sql",import.meta.url),"utf8"));

    const insertGoogle=(tx)=>tx.query("insert into auth.identities values ('google','google-sub',$1)",[ana]);
    const callback=(flow,target=ana)=>db.transaction(async(tx)=>{
      await insertGoogle(tx);
      await tx.query("update auth.flow_state set user_id=$1,auth_code_issued_at=now() where id=$2",[target,flow]);
    });

    // No proof, automatic callback with a pending explicit flow, callback for
    // a different user, prior committed proof, and plain PKCE all fail closed.
    await assert.rejects(db.transaction(insertGoogle),denied);
    await assert.rejects(callback(2),denied);
    await assert.rejects(callback(3,bia),denied);
    await assert.rejects(callback(4),denied);
    await assert.rejects(callback(5,bia),denied);
    assert.deepEqual((await db.query("select provider from auth.identities")).rows,[{provider:"email"}]);
    assert.deepEqual((await db.query("select user_id from auth.flow_state where id=2")).rows,[{user_id:null}]);

    await callback(1);
    assert.deepEqual((await db.query("select distinct user_id from auth.identities")).rows,[{user_id:ana}]);
    await db.query("update auth.identities set user_id=$1 where provider='google'",[ana]);
    await assert.rejects(db.query("update auth.identities set user_id=$1 where provider='google'",[bia]),denied);
    await assert.rejects(db.query("update auth.identities set provider_id='different' where provider='google'"),denied);
    await assert.rejects(db.query("update auth.identities set provider='google' where provider='email'"),denied);
    await db.exec("set role authenticated");
    await assert.rejects(db.query("update auth.flow_state set auth_code_issued_at=now()"),denied);
  } finally {
    await db.close();
  }
});
