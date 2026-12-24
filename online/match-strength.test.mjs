/* SPDX-License-Identifier: AGPL-3.0-only */
// Proposta 034: a fila junta primeiro quem tem força parecida e abre com a espera. Tudo num banco local.
import {test} from "node:test";
import assert from "node:assert/strict";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";
import {database,file} from "./reports-fixture.mjs";

const CODE=/^[a-f0-9]{24}$/;

test("Proposta 034: força parecida primeiro, faixa que abre, ninguém preso, e a volta atrás",async()=>{
  const db=new PGlite();
  try {
    await init(db);await db.exec(await file("optional","034_match_strength.sql"));
    const ticket=async(id,command,pace,stamp,rated=true)=>(await db.query("select public.lance_match_queue($1,$2,$3,$4,$5) as t",[id,command,pace,stamp,rated])).rows[0].t;
    const players=async code=>{const {rows:[room]}=await db.query("select * from public.private_rooms where code=$1",[code]);return {room,who:new Set([room.white_id,room.black_id])};};
    const clean=()=>db.exec("delete from public.match_queue;delete from public.private_rooms;");
    const rating=(id,value,pace="rapid")=>db.query("insert into public.player_ratings(player_id,pace,rating) values($1,$2,$3) on conflict(player_id,pace) do update set rating=excluded.rating",[id,pace,value]);
    for(const [id,name] of [[ana,"ana"],[bia,"bia"],[carla,"carla"],[dan,"dan"]])await db.query("select public.lance_social($1,'profileSave',$2)",[id,JSON.stringify({username:name,avatar:"rook",discoverable:true})]);
    await rating(ana,1500);await rating(bia,2100);await rating(carla,1560);await rating(dan,1380);

    // Quem chegou primeiro, mas é muito mais forte, espera; a pessoa parecida entra na frente.
    assert.equal(await ticket(bia,"matchmake","rapid",1000),"waiting");
    assert.equal(await ticket(ana,"matchmake","rapid",2000),"waiting");
    let code=await ticket(carla,"matchmake","rapid",3000);assert.match(code,CODE);
    let {room,who}=await players(code);assert.deepEqual(who,new Set([ana,carla]));
    assert.deepEqual([room.status,room.rated,room.pace,room.white_ms,room.black_ms,room.increment_ms,Number(room.turn_since)],["playing",true,"rapid",600000,600000,0,3000]);
    assert.equal(await ticket(ana,"matchState",null,4000),code,"quem esperava recebe a mesma partida");

    // Entre duas pessoas possíveis, a mais próxima; no empate, quem espera há mais tempo.
    await clean();await rating(bia,1620);
    await ticket(bia,"matchmake","rapid",1000);await ticket(dan,"matchmake","rapid",1001);
    assert.equal((await db.query("select count(*)::int n from public.private_rooms")).rows[0].n,0,"240 pontos ainda é longe");
    ({who}=await players(await ticket(ana,"matchmake","rapid",1002)));assert.deepEqual(who,new Set([ana,bia]),"empate: o primeiro da fila");

    // A faixa abre só com o tempo, e quem espera encontra alguém sem que ninguém novo chegue.
    for(const [gap,wait] of [[290,10000],[590,20000],[1500,30000]]){
      await clean();await rating(ana,1000);await rating(bia,1000+gap);
      assert.equal(await ticket(ana,"matchmake","rapid",100000),"waiting");assert.equal(await ticket(bia,"matchmake","rapid",100500),"waiting");
      for(let at=6000;at<wait;at+=6000){assert.equal(await ticket(ana,"matchState",null,100000+at),"waiting",gap+" pontos antes de "+wait);assert.equal(await ticket(bia,"matchState",null,100000+at),"waiting");}
      assert.equal(await ticket(bia,"matchState",null,100000+wait-1),"waiting");
      code=await ticket(bia,"matchState",null,100000+wait);assert.match(code,CODE,"vale a espera de quem está há mais tempo");
      ({room,who}=await players(code));assert.deepEqual(who,new Set([ana,bia]));assert.equal(room.white_ms,600000);assert.equal(room.rated,true);
      assert.equal(await ticket(ana,"matchState",null,100000+wait+10),code);
    }

    // Cada ritmo tem o seu rating; sem rating vale 1500; ritmo e modalidade nunca se misturam, nem depois de abrir.
    await clean();await rating(ana,2000,"blitz");
    assert.equal(await ticket(ana,"matchmake","blitz",1000),"waiting");assert.equal(await ticket(carla,"matchmake","blitz",1001),"waiting","2000 contra 1500");
    await clean();await ticket(ana,"matchmake","rapid",1000);await ticket(bia,"matchmake","blitz",1000);await ticket(carla,"matchmake","rapid",1000,false);
    for(let at=1000;at<=61000;at+=6000)for(const id of [ana,bia,carla])assert.equal(await ticket(id,"matchState",null,at),"waiting");
    await clean();await ticket(ana,"matchmake","classic",1000,false);({room}=await players(await ticket(dan,"matchmake","classic",1001,false)));assert.deepEqual([room.rated,room.white_ms,room.increment_ms],[false,1800000,15000]);

    // Bloqueio continua valendo na busca de quem espera; sair, vencer o prazo e voltar também.
    await clean();await rating(ana,1500);await rating(bia,1500);await db.query("insert into public.player_blocks(actor,target) values($1,$2)",[ana,bia]);
    await ticket(ana,"matchmake","rapid",1000);await ticket(bia,"matchmake","rapid",1000);
    for(let at=7000;at<=61000;at+=6000)for(const id of [ana,bia])assert.equal(await ticket(id,"matchState",null,at),"waiting","bloqueados nunca se encontram");
    assert.equal(await ticket(ana,"matchCancel",null,62000),"idle");assert.equal(await ticket(ana,"matchState",null,62001),"idle");
    assert.equal(await ticket(bia,"matchState",null,61000+45001),"idle","sem sinal por 45 segundos, sai da fila");
    // Trocar de ritmo recomeça a espera: a faixa volta ao começo.
    await clean();await db.exec("delete from public.player_blocks");await rating(ana,1000);await rating(bia,1900);
    await ticket(ana,"matchmake","blitz",1000);await ticket(ana,"matchState",null,31000);await ticket(ana,"matchmake","rapid",40000);assert.equal(await ticket(bia,"matchmake","rapid",40001),"waiting");

    // Só o servidor chama; quem está de fora não vê a faixa nem a fila.
    await db.exec(`set role authenticated; set request.jwt.claim.sub='${ana}';`);
    await assert.rejects(()=>ticket(ana,"matchmake","rapid",50000),/permission denied/);await assert.rejects(()=>db.query("select public.lance_match_range(0)"),/permission denied/);
    await db.exec("reset role");await clean();await db.exec("set role service_role");assert.equal(await ticket(ana,"matchmake","rapid",1000),"waiting","a função do servidor consegue");await db.exec("reset role");

    // Volta atrás: de novo, quem chegou primeiro.
    await db.exec(await file("optional","034_match_strength.down.sql"));await clean();await ticket(bia,"matchmake","rapid",1000);
    ({who}=await players(await ticket(ana,"matchmake","rapid",1001)));assert.deepEqual(who,new Set([ana,bia]));
    await db.exec(await file("optional","034_match_strength.sql"));
  } finally {await db.close();}
});

test("Proposta 034 junto com a 029: quem está suspenso sai da fila e não volta",async()=>{
  const {db,rows,signIn}=await database();
  try {
    await db.exec(await file("optional","029_player_measures.sql"));await db.exec(await file("optional","034_match_strength.sql"));
    const ticket=async(id,command,stamp)=>(await rows("select public.lance_match_queue($1,$2,'rapid',$3,false) as t",[id,command,stamp]))[0].t;
    assert.equal(await ticket(dan,"matchmake",1000),"waiting");await db.query("insert into public.player_ratings(player_id,pace,rating) values($1,'rapid',2400)",[bia]);assert.equal(await ticket(bia,"matchmake",1000),"waiting");
    await signIn(ana);await rows("select public.lance_admin_measure($1,$2,$3)",[dan,7,"Ofensa repetida"]);await db.exec("reset role");
    assert.equal(await ticket(bia,"matchState",40000),"waiting","a pessoa suspensa não é achada");assert.equal(await ticket(dan,"matchState",40000),"idle");await assert.rejects(()=>ticket(dan,"matchmake",40001),/suspensa/);
    assert.match(await ticket(carla,"matchmake",41000),CODE,"quem esperou joga com a próxima pessoa");
  } finally {await db.close();}
});
