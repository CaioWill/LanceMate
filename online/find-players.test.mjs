// SPDX-License-Identifier: AGPL-3.0-only
// The search while typing (033), only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

const read=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8");

test("033: procurar jogador enquanto se digita, nos amigos e na equipe",async()=>{
  const db=new PGlite(),rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
  const find=async(actor,typed)=>(await rows("select public.lance_find_players($1,$2) as p",[actor,typed]))[0].p.map(({username,state})=>[username,state]);
  const signIn=async id=>{await db.exec("reset role;set role authenticated;");await rows("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
    [id,JSON.stringify({sub:id,session_id:id.replace(/^a/,"b"),aal:"aal2",amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)}]})]);};
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    await rows("insert into auth.sessions(id,user_id) values($1,$2)",[ana.replace(/^a/,"b"),ana]);
    await rows("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[ana]);
    for(const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"])await db.exec(await read("migrations",name));
    await rows("select lance_admin.bootstrap_owner($1)",[ana]);
    await db.exec(await read("optional","028_admin_people.sql"));
    for(const [id,name,shown] of [[ana,"ana",true],[bia,"bia_lima",true],[carla,"lima",true],[dan,"dan_lima",false]])
      await rows("insert into public.player_profiles(player_id,username,avatar,discoverable) values($1,$2,'knight',$3)",[id,name,shown]);
    await db.exec(await read("optional","033_find_players.sql"));

    // The equal name first, then who starts like that, then the middle; who chose not to appear stays out.
    assert.deepEqual(await find(ana,"lima"),[["lima",null],["bia_lima",null]]);
    assert.deepEqual(await find(ana,"B"),[["bia_lima",null]]);
    assert.deepEqual(await find(bia,"an"),[["ana",null]]);
    assert.deepEqual(await find(ana,"ana"),[],"never the person itself");
    for(const typed of ["","%","_%","a b","x".repeat(25),null])assert.deepEqual(await find(ana,typed),[]);
    assert.deepEqual(Object.keys((await rows("select public.lance_find_players($1,'bia') as p",[ana]))[0].p[0]).sort(),["avatar","place","state","username"]);
    // Contacts say what they are, also the hidden one; a block in either direction takes the person out.
    const social=(actor,command,username)=>rows("select public.lance_social($1,$2,$3) as r",[actor,command,JSON.stringify({username})]);
    await social(ana,"friendRequest","bia_lima");
    assert.deepEqual(await find(ana,"bia"),[["bia_lima","sent"]]);assert.deepEqual(await find(bia,"ana"),[["ana","received"]]);
    await social(bia,"friendAccept","ana");assert.deepEqual(await find(ana,"bia"),[["bia_lima","friend"]]);
    await social(dan,"friendRequest","ana");assert.deepEqual(await find(ana,"dan"),[["dan_lima","received"]]);
    await social(carla,"playerBlock","ana");assert.deepEqual(await find(ana,"lima"),[["bia_lima","friend"],["dan_lima","received"]]);assert.deepEqual(await find(carla,"ana"),[]);
    // Only the server function calls it.
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);await assert.rejects(find(ana,"bia"),error=>error.code==="42501");}
    // The team: from the first letter, also in the middle; hidden people only by the complete name.
    await signIn(ana);
    assert.deepEqual((await rows("select username,member_role from public.lance_admin_find('a')")).map(row=>row.username),["ana","bia_lima","lima"]);
    assert.deepEqual((await rows("select username from public.lance_admin_find('dan')")),[]);
    assert.equal((await rows("select user_id from public.lance_admin_find('dan_lima')"))[0].user_id,dan);
    // 036: who handles reports searches too, without seeing the role of anyone; other grants still cannot.
    await db.exec("reset role");await db.exec(await read("optional","036_find_for_moderation.sql"));
    await rows("insert into auth.sessions(id,user_id) values($1,$2),($3,$4)",[bia.replace(/^a/,"b"),bia,carla.replace(/^a/,"b"),carla]);
    await rows("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified'),($2,'totp','verified')",[bia,carla]);
    await rows("insert into lance_admin.members(user_id,role,permissions) values($1,'moderator',array['reports.review']),($2,'moderator',array['community.review'])",[bia,carla]);
    await signIn(bia);assert.deepEqual(await rows("select username,member_role from public.lance_admin_find('an')"),[{username:"ana",member_role:null}]);
    await signIn(carla);await assert.rejects(rows("select * from public.lance_admin_find('an')"),error=>error.code==="42501");
    await signIn(dan).catch(()=>{});await assert.rejects(rows("select * from public.lance_admin_find('an')"),error=>error.code==="42501");
    await signIn(ana);assert.equal((await rows("select member_role from public.lance_admin_find('bia')"))[0].member_role,"moderator");
    await db.exec("reset role");await db.exec(await read("optional","036_find_for_moderation.down.sql"));
    await signIn(bia);await assert.rejects(rows("select * from public.lance_admin_find('an')"),error=>error.code==="42501");
    await db.exec("reset role");await db.exec(await read("optional","033_find_players.down.sql"));
    await signIn(ana);assert.deepEqual(await rows("select * from public.lance_admin_find('a')"),[]);
    await db.exec("reset role");await assert.rejects(find(ana,"bia"),error=>error.code==="42883");
  } finally {await db.close();}
});
