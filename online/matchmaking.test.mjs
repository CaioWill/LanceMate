/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";

import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

test("PostgreSQL matches only equal speeds, expires tickets, and guards queue and room access",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    const ticket=async (id,command,pace,stamp)=>(await db.query(
      "select public.lance_match_queue($1,$2,$3,$4) as ticket",[id,command,pace,stamp])).rows[0].ticket;
    assert.equal(await ticket(dan,"matchmake","bullet",0),"waiting");
    assert.equal(await ticket(dan,"matchState",null,46000),"idle");
    assert.equal(await ticket(ana,"matchmake","rapid",50000),"waiting");
    assert.equal(await ticket(bia,"matchmake","blitz",50001),"waiting");
    assert.equal(await ticket(ana,"matchState",null,50002),"waiting");
    const code=await ticket(carla,"matchmake","rapid",50003);
    assert.match(code,/^[a-f0-9]{24}$/);
    assert.equal(await ticket(ana,"matchCancel",null,50004),code);
    assert.equal(await ticket(ana,"matchmake","rapid",50005),code);
    assert.equal(await ticket(bia,"matchCancel",null,50006),"idle");
    const {rows:[room]}=await db.query("select * from public.private_rooms");
    assert.deepEqual(new Set([room.white_id,room.black_id]),new Set([ana,carla]));
    assert.equal(room.status,"playing");
    assert.equal(room.white_ms,600000);
    assert.equal(room.turn_since,50003);
    assert.equal(room.matchmaking,true);

    await db.exec(`set role authenticated; set request.jwt.claim.sub='${bia}';`);
    assert.equal((await db.query("select * from public.private_rooms")).rows.length,0);
    await assert.rejects(()=>db.query("select * from public.match_queue"),/permission denied/);
    await assert.rejects(()=>ticket(bia,"matchmake","rapid",50010),/permission denied/);
    await db.exec(`set request.jwt.claim.sub='${ana}';`);
    assert.equal((await db.query("select * from public.private_rooms")).rows.length,1);
    await assert.rejects(()=>db.query("update public.private_rooms set status='over'"),/permission denied/);
  } finally {await db.close();}
});

test("Profiles, invitations and moderation are scoped to their actors",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    const send=async (id,command,args={})=>(await db.query(
      "select public.lance_social($1,$2,$3) as result",[id,command,JSON.stringify(args)])).rows[0].result;
    const ticket=async (id,command,pace,stamp)=>(await db.query(
      "select public.lance_match_queue($1,$2,$3,$4) as ticket",[id,command,pace,stamp])).rows[0].ticket;

    const profile=(name,discoverable)=>({username:name,avatar:"rook",discoverable});
    assert.deepEqual(await send(ana,"profileSave",profile("ANA",true)),{ok:true});
    assert.deepEqual(await send(bia,"profileSave",profile("bia",true)),{ok:true});
    assert.deepEqual(await send(carla,"profileSave",profile("carla",false)),{ok:true});
    assert.match((await send(dan,"profileSave",profile("ana",true))).error,/já está em uso/);
    assert.match((await send(ana,"friendRequest",{username:"carla"})).error,/indisponível/);
    assert.deepEqual((await send(ana,"socialState")).profile,profile("ana",true));
    assert.deepEqual(await send(ana,"friendRequest",{username:"bia"}),{ok:true});
    assert.equal((await send(bia,"socialState")).contacts[0].state,"received");
    assert.match((await send(ana,"friendAccept",{username:"bia"})).error,/indisponível/);
    assert.deepEqual(await send(bia,"friendAccept",{username:"ana"}),{ok:true});
    assert.equal((await send(ana,"socialState")).contacts[0].state,"friend");

    const invitation=await send(ana,"friendInvite",{username:"bia",side:"b",speed:"bullet"});
    assert.match(invitation.code,/^[a-f0-9]{24}$/);
    assert.equal((await send(bia,"socialState")).invites[0].code,invitation.code);
    assert.equal((await send(carla,"socialState")).invites.length,0);
    await assert.rejects(()=>db.query("update public.private_rooms set white_id=$1,status='playing' where code=$2",
      [carla,invitation.code]),{code:"P0409"});
    await db.query("update public.private_rooms set white_id=$1,status='playing' where code=$2",[bia,invitation.code]);

    assert.match((await send(carla,"opponentReport",{code:invitation.code,category:"fair_play"})).error,/indisponível/);
    await send(bia,"opponentReport",{code:invitation.code,category:"fair_play",note:"Relato de teste"});
    await send(bia,"opponentReport",{code:invitation.code,category:"other"});
    assert.equal((await db.query("select * from public.player_reports")).rows.length,1);
    assert.deepEqual(await send(bia,"opponentBlock",{code:invitation.code}),{ok:true});
    assert.deepEqual((await send(bia,"socialState")).blocked,["ana"]);
    assert.equal((await send(ana,"socialState")).contacts.length,0);
    assert.match((await send(ana,"friendRequest",{username:"bia"})).error,/indisponível/);
    assert.equal(await ticket(ana,"matchmake","blitz",5000),"waiting");
    assert.equal(await ticket(bia,"matchmake","blitz",5001),"waiting");
    const match=await ticket(carla,"matchmake","blitz",5002);
    assert.match(match,/^[a-f0-9]{24}$/);
    assert.equal(await ticket(bia,"matchState",null,5003),"waiting");
    assert.deepEqual(await send(bia,"playerUnblock",{username:"ana"}),{ok:true});

    await db.exec("reset role; set role authenticated");
    for (const table of ["player_profiles","player_contacts","player_blocks","player_invites","player_reports"]) {
      await assert.rejects(()=>db.query("select * from public."+table),/permission denied/);
    }
    await assert.rejects(()=>send(ana,"socialState"),/permission denied/);
  } finally {await db.close();}
});
