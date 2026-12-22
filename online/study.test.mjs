/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init,studyDatabase} from "./db-fixture.mjs";
import {handleStudy} from "./supabase/functions/rooms/study.mjs";

test("Shared studies authorize members, validate positions and resolve concurrent edits",async()=>{
  const db=new PGlite();
  const send=(actor,action)=>handleStudy(studyDatabase(db),actor,action);
  try {
    await init(db);
    await db.exec("set role service_role");
    assert.equal((await send(ana,{type:"studyCreate",title:"Inválida",fen:"8/8/8/8/8/8/8/8 w - - 0 1"})).status,400);
    const {data:created,status}=await send(ana,{type:"studyCreate",title:"Abertura italiana"});
    assert.equal(status,200);
    assert.equal(created.owner,true);
    const {code}=created;
    const state=actor=>send(actor,{type:"studyState",code});
    const write=(actor,revision,change)=>send(actor,{type:"studyWrite",code,revision,change});
    assert.equal((await state(carla)).status,409);
    assert.equal((await send(bia,{type:"studyJoin",code})).status,200);
    assert.equal((await write(bia,0,{kind:"move",uci:"e2e5"})).status,409);
    const move=await write(bia,0,{kind:"move",uci:"e2e4"});
    assert.deepEqual(move.data.room.moves,["e2e4"]);
    const stale=await write(ana,0,{kind:"note",text:"Lead","external":true});
    assert.equal(stale.data.conflict,true);
    assert.equal(stale.data.room.ply,1);
    assert.equal((await write(ana,1,{kind:"arrow",from:"g8",to:"f6",color:"blue"})).status,200);
    assert.equal((await write(bia,2,{kind:"variation",moves:["e7e5","g1f3"]})).status,200);
    const {data:snapshot}=await state(ana);
    assert.deepEqual(snapshot.arrows,[["g8","f6","blue"]]);
    assert.equal(snapshot.notes[0].text,"Variante de estudo · e5 Nf3");
    assert.equal(snapshot.notes[0].mine,false);
    assert.equal((await write(ana,3,{kind:"removeNote",id:snapshot.notes[0].id})).status,409);
    assert.equal((await write(bia,3,{kind:"removeNote",id:snapshot.notes[0].id})).status,200);
    assert.equal((await write(ana,4,{kind:"cursor",ply:0})).status,200);
    assert.equal((await write(bia,5,{kind:"move",uci:"d2d4"})).status,409);
    assert.deepEqual((await state(ana)).data.arrows,[]);
    assert.equal((await write(ana,5,{kind:"close"})).status,200);
    assert.equal((await write(bia,6,{kind:"cursor",ply:1})).status,200);
    assert.equal((await state(bia)).data.closed,true);
    assert.equal((await send(carla,{type:"studyJoin",code})).status,409);
    assert.equal((await write(bia,7,{kind:"note",text:"Recusada"})).status,409);
    assert.equal((await send(bia,{type:"studyDelete",code})).status,409);

    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>db.query("select * from public.study_rooms"),/permission denied/);
    await assert.rejects(()=>state(ana),/permission denied/);
    const signals=async actor=>{
      await db.query("select set_config('request.jwt.claim.sub',$1,false)",[actor]);
      return (await db.query("select code,revision from public.study_updates")).rows;
    };
    assert.deepEqual(await signals(carla),[]);
    assert.deepEqual(await signals(bia),[{code,revision:7}]);
    await assert.rejects(()=>db.query("update public.study_updates set revision=99"),/permission denied/);
    await db.exec("reset role; set role anon");
    await assert.rejects(()=>db.query("select * from public.study_updates"),/permission denied/);
    await db.exec("reset role; set role service_role");
    await db.query("insert into public.player_blocks(actor,target) values ($1,$2)",[ana,bia]);
    await db.exec("reset role; set role authenticated");
    assert.deepEqual(await signals(bia),[]);
    assert.deepEqual(await signals(ana),[{code,revision:7}]);
    await db.exec("reset role; set role service_role");
    assert.equal((await send(ana,{type:"studyDelete",code})).data.deleted,true);
    assert.equal((await send(bia,{type:"studyList"})).data.rooms.length,0);
  } finally {await db.close();}
});
