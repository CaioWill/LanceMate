// SPDX-License-Identifier: AGPL-3.0-only
import assert from "node:assert/strict";
import test from "node:test";
import {PGlite} from "@electric-sql/pglite";
import {init,ana,bia,carla,dan} from "./db-fixture.mjs";

test("A simultaneous creates independent casual boards and reserves a single seat per guest",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    const config=[{side:"w",speed:"blitz"},{side:"b",speed:"rapid"}];
    async function session(user,boards=null) {
      const result=await db.query("select public.lance_simultaneous($1,$2) as result",
        [user,boards===null?null:JSON.stringify(boards)]);
      return result.rows[0].result;
    }
    const invalid=await session(ana,[config[0],{side:"b",speed:"invalid"}]);
    assert.match(invalid.error,/Configure/);
    assert.deepEqual(await session(ana),{rooms:[]});

    const {rooms:[first,second]}=await session(ana,config);
    assert.equal(first.simul_id,second.simul_id);
    assert.notEqual(first.code,second.code);
    assert.deepEqual([first.simul_board,second.simul_board],[1,2]);
    assert.deepEqual([first.white_id,first.black_id,second.white_id,second.black_id],[ana,null,null,ana]);
    assert.deepEqual([first.white_ms,first.increment_ms,second.black_ms,second.increment_ms],[180000,2000,600000,0]);
    assert(!first.rated&&!second.rated);
    assert.match((await session(ana,config)).error,/em andamento/);
    assert.deepEqual(await session(bia),{rooms:[]});

    await db.query("update public.private_rooms set black_id=$1, status='playing', turn_since=1 where code=$2",[bia,first.code]);
    await assert.rejects(db.query(
      "update public.private_rooms set white_id=$1, status='playing', turn_since=2 where code=$2",[bia,second.code]
    ),error=>error.code==="P0409");
    await db.query("update public.private_rooms set white_id=$1, status='playing', turn_since=2 where code=$2",[carla,second.code]);
    const resumed=await session(ana);
    assert.deepEqual(resumed.rooms.map(room=>[room.code,room.status,room.turn_since]),[
      [first.code,"playing",1],[second.code,"playing",2]
    ]);
    for (const [reader,visibleCount] of [[ana,2],[bia,1],[carla,1],[dan,0]]) {
      await db.exec("set role authenticated");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)",[reader]);
      const visible=await db.query("select code from public.private_rooms where simul_id=$1",[first.simul_id]);
      assert.equal(visible.rows.length,visibleCount);
      await assert.rejects(db.query("select public.lance_simultaneous($1,null)",[ana]),error=>error.code==="42501");
      await db.exec("reset role");
    }
  } finally { await db.close(); }
});
