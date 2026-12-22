/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";

test("A rematch requires consent and opens one reversed game with fresh clocks",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    const old="abcdeabcdeabcdeabcdeabcd";
    await db.query(`insert into public.private_rooms(code,white_id,black_id,status,turn,white_ms,black_ms,increment_ms,
      result,matchmaking,rated,pace,moves) values($1,$2,$3,'over','w',28000,11000,2000,'1/2-1/2',true,true,'blitz',$4)`,
    [old,ana,bia,["d2d4","d7d5"]]);
    const ask=async (player,command)=>(await db.query("select public.lance_rematch($1,$2,$3) as result",[player,old,command])).rows[0].result;
    assert.deepEqual(await ask(carla,"offer"),{state:"unavailable"});
    assert.deepEqual(await ask(ana,"offer"),{state:"sent"});
    assert.match((await ask(ana,"accept")).error,/outra pessoa/);
    assert.deepEqual(await ask(bia,"status"),{state:"received"});
    const accepted=await ask(bia,"accept");
    assert.match(accepted.next_code,/^[a-f0-9]{24}$/);
    assert.deepEqual(await ask(ana,"status"),accepted);
    assert.deepEqual(await ask(bia,"accept"),accepted);
    const {rows:[fresh]}=await db.query("select * from public.private_rooms where code=$1",[accepted.next_code]);
    assert.equal(fresh.white_id,bia);
    assert.equal(fresh.black_id,ana);
    assert.equal(fresh.white_ms,180000);
    assert.equal(fresh.black_ms,180000);
    assert.equal(fresh.increment_ms,2000);
    assert.equal(fresh.pace,"blitz");
    assert.equal(fresh.rated,true);
    assert.deepEqual(fresh.moves,[]);
    assert.equal(fresh.revision,0);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>ask(ana,"status"),/permission denied/);
    await assert.rejects(()=>db.query("select * from public.room_rematches"),/permission denied/);
  } finally {await db.close();}
});
