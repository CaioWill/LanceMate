/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Account deletion purges private data and preserves an anonymized result for the opponent",async()=>{
  const db=new PGlite();
  const waiting="000000000000000000000001",playing="000000000000000000000002",done="000000000000000000000003";
  try {
    await init(db);
    await db.query("insert into public.player_profiles(player_id,username) values($1,'ana'),($2,'bia')",[ana,bia]);
    await db.query("insert into public.player_contacts(first_id,second_id,requested_by) values($1,$2,$1)",[ana,bia]);
    await db.query("insert into public.account_sync(player_id,revision,payload) values($1,1,$2)",[ana,{settings:{lcPrefs:{},lcv:0}}]);
    await db.query("insert into public.private_rooms(code,white_id,white_ms,black_ms,increment_ms) values($1,$2,60000,60000,0)",[waiting,ana]);
    await db.query(`insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,result,turn_since)
      values($1,$2,$3,'playing',60000,60000,0,null,10),($4,$2,$3,'over',59000,58000,0,'1-0',null)`,[playing,ana,bia,done]);
    await db.query("delete from auth.users where id=$1",[ana]);
    assert.deepEqual((await db.query("select recipient,revision from public.social_updates")).rows,
      [{recipient:bia,revision:2}]);
    assert.equal((await db.query("select * from public.account_sync")).rows.length,0);
    assert.deepEqual((await db.query("select username from public.player_profiles")).rows,[{username:"bia"}]);
    const {rows}=await db.query("select code,white_id,black_id,status,result,reason,revision from public.private_rooms order by code");
    assert.deepEqual(rows,[
      {code:playing,white_id:null,black_id:bia,status:"over",result:null,reason:"Conta removida",revision:1},
      {code:done,white_id:null,black_id:bia,status:"over",result:"1-0",reason:null,revision:0}
    ]);
    await db.exec(`set role authenticated; set request.jwt.claim.sub='${bia}';`);
    assert.equal((await db.query("select code from public.private_rooms")).rows.length,2);
    await db.exec("reset role");
    await db.query("delete from auth.users where id=$1",[bia]);
    assert.equal((await db.query("select * from public.private_rooms")).rows.length,0);
  } finally {await db.close();}
});
