/* SPDX-License-Identifier: AGPL-3.0-only */
// 051: a partida e a fila olhadas direto no banco, sem gastar chamada da função.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";

test("051: só quem joga vê a partida, a fila anda, e voltar atrás funciona",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    const apply=async name=>db.exec(await readFile(new URL("./supabase/optional/"+name,import.meta.url),"utf8"));
    const {rows:[{range}]}=await db.query("select to_regprocedure('public.lance_match_range(bigint)') range");
    if (!range) await apply("034_match_strength.sql");
    await apply("051_room_look.sql");
    const as=async(role,id="")=>{await db.exec("reset role");await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);await db.exec("set role "+role);};
    const look=async(id,...room)=>{await as("authenticated",id);return (await db.query("select public.lance_look("+(room.length?"$1":"")+") r",room)).rows[0].r;};
    const code="abcdeabcdeabcdeabcdeabcd",now=Date.now();
    await db.query("insert into public.private_rooms(code,white_id,black_id,status,turn,turn_since,white_ms,black_ms,increment_ms,moves) values($1,$2,$3,'playing','w',$4,28000,11000,2000,$5)",[code,ana,bia,now,["d2d4","d7d5"]]);
    const mine=await look(ana,code),theirs=await look(bia,code);
    assert.deepEqual([mine.side,theirs.side,mine.room.moves,mine.occupied],["w","b",["d2d4","d7d5"],{w:true,b:true}]);
    assert(Math.abs(mine.server_now-Date.now())<5000);
    assert(!/white_id|black_id/.test(JSON.stringify(mine))&&!JSON.stringify(mine).includes(bia),"a conta do outro não vai");
    assert.deepEqual(await look(carla,code),{missing:true});
    assert.deepEqual(await look(ana,"f".repeat(24)),{missing:true});
    for (const role of ["anon","authenticated"]) {await as(role);await assert.rejects(db.query("select public.lance_look($1)",[code]),/permission denied|Entre com sua conta/);}
    // Olhar não julga nem grava: o tempo esgotado continua com a função.
    await db.exec("reset role");await db.query("update public.private_rooms set turn_since=1 where code=$1",[code]);
    const before=(await look(ana,code)).room;assert.equal(before.status,"playing");assert.deepEqual((await look(bia,code)).room,before);
    // A revanche: o estado aparece, e quem abre a partida nova é a função.
    await db.exec("reset role");await db.query("update public.private_rooms set status='over',result='1-0' where code=$1",[code]);
    assert.equal((await look(ana,code)).rematch,"none");
    await as("service_role");await db.query("select public.lance_rematch($1,$2,'offer')",[ana,code]);
    assert.deepEqual([(await look(ana,code)).rematch,(await look(bia,code)).rematch],["sent","received"]);
    await as("service_role");await db.query("select public.lance_rematch($1,$2,'accept')",[bia,code]);assert.equal((await look(ana,code)).rematch,"accepted");
    // A fila: quem só olha não entra nela; quem está mantém o lugar e encontra adversário.
    const calm={queue:"idle",invites:[],requests:0};assert.deepEqual(await look(carla),calm);
    // Quem não está na fila recebe o convite e o pedido de amizade que tem; quem foi bloqueado não aparece, e ninguém vê o do outro.
    await db.exec("reset role");await db.query("insert into public.player_profiles(player_id,username,avatar,discoverable) values($1,'ana_t','knight',true),($2,'carla_t','rook',true)",[ana,carla]);
    await db.query("insert into public.player_contacts(first_id,second_id,requested_by,accepted) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),$1,false)",[ana,carla]);
    await db.query("insert into public.private_rooms(code,white_id,white_ms,black_ms,increment_ms,friend_only) values($1,$2,180000,180000,2000,true)",["1".repeat(24),ana]);await db.query("insert into public.player_invites(code,sender,recipient) values($1,$2,$3)",["1".repeat(24),ana,carla]);
    assert.deepEqual(await look(carla),{queue:"idle",invites:[{code:"1".repeat(24),username:"ana_t",increment_ms:2000}],requests:1});
    assert.deepEqual([await look(ana),await look(bia)],[calm,calm]);
    await db.exec("reset role");await db.query("insert into public.player_blocks(actor,target) values($1,$2)",[carla,ana]);assert.deepEqual(await look(carla),calm);
    await db.exec("reset role");await db.exec("delete from public.player_blocks");await db.exec("delete from public.player_invites");await db.query("delete from public.private_rooms where code=$1",["1".repeat(24)]);
    await db.exec("reset role");await db.query("insert into public.match_queue(player_id,speed,queued_at,seen_at) values($1,'blitz',$2,$2)",[carla,Date.now()-40000]);
    assert.deepEqual(await look(carla),{queue:"waiting"});
    await db.exec("reset role");assert((await db.query("select seen_at from public.match_queue where player_id=$1",[carla])).rows[0].seen_at>Date.now()-5000,"o lugar na fila venceu");
    await db.query("delete from public.private_rooms");await db.query("delete from public.match_queue where player_id=$1",[ana]);
    await db.query("insert into public.match_queue(player_id,speed,queued_at,seen_at) values($1,'blitz',$2,$2)",[ana,Date.now()]);
    assert.deepEqual(await look(carla),{queue:"found"});assert.deepEqual(await look(ana),{queue:"found"});
    await db.exec("reset role");assert.equal((await db.query("select count(*)::int n from public.private_rooms")).rows[0].n,1);
    // Acabada, a partida da fila não volta à tela de quem só abriu o online.
    await db.query("update public.private_rooms set status='over',result='1-0'");assert.deepEqual([(await look(carla)).queue,(await look(ana)).queue],["idle","idle"]);
    await db.exec("reset role");assert.equal((await db.query("select count(*)::int n from public.match_queue")).rows[0].n,0);
    await apply("051_room_look.down.sql");await as("authenticated",ana);await assert.rejects(db.query("select public.lance_look()"),/does not exist/);
  } finally {await db.close();}
});
