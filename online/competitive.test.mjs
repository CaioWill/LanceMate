/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";

test("Glicko-2 reference, authoritative settlement and independent per-pace ratings",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    // Mark Glickman, Example of the Glicko-2 system, pp. 2–4.
    const {rows:[{updated}]}=await db.query(`select public.lance_glicko2(1500,200,0.06,
      array[1400.,1550.,1700.]::float8[],array[30.,100.,300.]::float8[],array[1.,0.,0.]::float8[]) as updated`);
    for (const [i,expected,tolerance] of [[0,1464.06,0.02],[1,151.52,0.02],[2,0.059996,0.000001]]) {
      assert(Math.abs(updated[i]-expected)<tolerance,JSON.stringify(updated));
    }
    const queue=async (player,pace,rated,stamp)=>(await db.query("select public.lance_match_queue($1,'matchmake',$2,$3,$4) as code",
      [player,pace,stamp,rated])).rows[0].code;
    assert.equal(await queue(ana,"rapid",true,1),"profile_required");
    for (const [id,name] of [[ana,"ana"],[bia,"bia"],[carla,"carla"]]) {
      await db.query("select public.lance_social($1,'profileSave',$2)",[id,{username:name,avatar:"rook",discoverable:false}]);
    }
    assert.equal(await queue(carla,"rapid",false,10),"waiting");
    assert.equal(await queue(ana,"rapid",true,11),"waiting");
    const rapid=await queue(bia,"rapid",true,12);
    assert.match(rapid,/^[a-f0-9]{24}$/);
    assert.equal((await db.query("select rated,pace from public.private_rooms where code=$1",[rapid])).rows[0].rated,true);
    const result=async (code,score,moves)=>db.query(
      "update public.private_rooms set status='over',result=$2,moves=$3 where code=$1",[code,score,moves]);
    await result(rapid,"1-0",["e2e4","e7e5"]);
    await result(rapid,"1-0",["e2e4","e7e5"]);
    const {rows:[event]}=await db.query("select * from public.rating_events where code=$1",[rapid]);
    assert.equal(event.white_before,1500);
    assert(event.white_after>1500&&event.black_after<1500);
    assert((await db.query("select games from public.player_ratings")).rows.every(player=>player.games===1));
    assert.equal(await queue(ana,"blitz",true,20),"waiting");
    const blitz=await queue(bia,"blitz",true,21);
    await result(blitz,"1/2-1/2",["d2d4","d7d5"]);
    assert.deepEqual((await db.query("select round(rating) as rating from public.player_ratings where pace='blitz'")).rows,
      [{rating:1500},{rating:1500}]);
    assert.equal(await queue(ana,"classic",true,22),"waiting");
    await result(await queue(bia,"classic",true,23),"1-0",[]);
    assert.equal((await db.query("select * from public.player_ratings where pace='classic'")).rows.length,0);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>db.query("select * from public.player_ratings"),/permission denied/);
  } finally {await db.close();}
});
