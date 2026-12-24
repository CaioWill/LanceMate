// SPDX-License-Identifier: AGPL-3.0-only
// The achievements only the server can check and the badge of the team (035), only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

const read=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8");

test("035: conquistas conferidas pelo servidor e distintivo da equipe",async()=>{
  const db=new PGlite(),rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
  const ask=async id=>(await rows("select public.lance_recognition($1) as r",[id]))[0].r;
  const won=async id=>Object.keys((await ask(id)).awards).sort();
  let number=0;
  const game=(white,black,plies,result="1-0",status="over")=>rows("insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,moves,result) values($1,$2,$3,$4,60000,60000,0,$5,$6)",
    [(++number).toString(16).padStart(24,"0"),white,black,status,Array(plies).fill("e4"),result]);
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    for(const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql"])await db.exec(await read("migrations",name));
    await rows("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[ana]);
    await rows("select lance_admin.bootstrap_owner($1)",[ana]);
    await rows("insert into lance_admin.members(user_id,role,permissions) values($1,'moderator',array['reports.review']),($2,'contributor',array[]::text[])",[bia,carla]);
    await db.exec(await read("optional","035_recognition.sql"));

    // Without a profile, nothing at all; with one, the first places are permanent.
    assert.deepEqual(await ask(dan),{badge:null,counts:{online:0,competitivo:0,comunidade:0,qualidade:0,legado:0,pioneiro:0},awards:{}});
    await rows("insert into public.player_profiles(player_id,username,avatar,discoverable) values($1,'ana','knight',true),($2,'bia','rook',true),($3,'carla','rook',true),($4,'dan','pawn',true)",[ana,bia,carla,dan]);
    assert.deepEqual(await won(dan),["pioneiro"]);
    // Five games with the same person stop at four; short, open and unfinished ones do not count.
    for(let i=0;i<5;i++)await game(dan,bia,12);
    await game(dan,carla,9);await game(dan,carla,40,null,"playing");
    assert.equal((await ask(dan)).counts.online,4);assert.deepEqual(await won(dan),["pioneiro"]);
    await game(carla,dan,10,"1/2-1/2");assert.equal((await ask(dan)).counts.online,6);assert.deepEqual(await won(dan),["online","pioneiro"]);
    // An award does not go away with the games.
    const before=await ask(dan);await db.exec("delete from public.private_rooms");
    const after=await ask(dan);assert.equal(after.counts.online,0);assert.deepEqual(after.awards,before.awards);
    await rows("insert into public.player_ratings(player_id,pace,games) values($1,'blitz',2),($1,'rapid',1)",[dan]);assert.deepEqual(await won(dan),["competitivo","online","pioneiro"]);
    const suggest=(category,state)=>rows("insert into lance_admin.contributions(author,request_id,category,title,description,state) values($1,gen_random_uuid(),$2,'Um título','Uma descrição com tamanho certo',$3)",[dan,category,state]);
    await suggest("bug","accepted");assert.deepEqual(await won(dan),["competitivo","online","pioneiro"]);
    await suggest("idea","implemented");assert.deepEqual(await won(dan),["competitivo","comunidade","online","pioneiro"]);
    await suggest("bug","implemented");await suggest("code","implemented");assert.deepEqual(await won(dan),["competitivo","comunidade","legado","online","pioneiro","qualidade"]);
    // The 300 places end.
    await db.exec("insert into auth.users select ('c0000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,299) n;insert into lance_admin.awards(player_id,award) select id,'pioneiro' from auth.users where id::text like 'c0000000%'");
    assert.deepEqual(await won(bia),[]);assert.deepEqual((await won(dan)).includes("pioneiro"),true);
    // Badges say what the person is, never the permissions; nobody else has one.
    assert.deepEqual([(await ask(ana)).badge,(await ask(bia)).badge,(await ask(carla)).badge,(await ask(dan)).badge],["owner","team","contributor",null]);
    assert.deepEqual((await rows("select public.lance_badges($1) as b",[["ana","bia","dan","ninguem"]]))[0].b,{ana:"owner",bia:"team"});
    await db.exec("set role service_role");assert.deepEqual((await rows("select public.lance_badges(array['carla']) as b"))[0].b,{carla:"contributor"});await ask(dan);
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);
      for(const sql of ["public.lance_badges(array['ana'])","public.lance_recognition('"+ana+"')"])await assert.rejects(rows("select "+sql),error=>error.code==="42501");
      await assert.rejects(rows("select * from lance_admin.awards"),error=>error.code==="42501");}
    await db.exec("reset role");await db.exec(await read("optional","035_recognition.down.sql"));await assert.rejects(ask(dan),error=>error.code==="42883");
  } finally {await db.close();}
});
