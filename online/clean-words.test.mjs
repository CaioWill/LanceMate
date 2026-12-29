/* SPDX-License-Identifier: AGPL-3.0-only */
// 054: o filtro, com palavras inventadas ("zorbo", "krassa", "vix"), contas fictícias e um banco que só existe durante o teste.
import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,dan,init} from "./db-fixture.mjs";

const file=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8"), rude={code:"P0451"};
test("054: palavrão não chega aos outros, relato chega sempre, e o painel sabe o que cobrir",async()=>{
  const db=new PGlite(), rows=async(sql,args=[])=>(await db.query(sql,args)).rows, root=()=>db.exec("reset role");
  const session=id=>id.replace(/^a/,"b");
  const as=async(id,aal="aal1")=>{await db.exec("reset role;set role authenticated");await rows("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
    [id,JSON.stringify({sub:id,session_id:session(id),aal,amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)}]})]);};
  const found=async body=>(await rows("select lance_words.found($1) r",[body]))[0].r;
  const save=async(id,username,avatar="knight")=>{await root();return (await rows("select public.lance_social($1,'profileSave',$2) r",[id,JSON.stringify({username,avatar,discoverable:true})]))[0].r;};
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    await rows("insert into auth.sessions(id,user_id) values($1,$2)",[session(dan),dan]);
    await rows("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[dan]);
    for (const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"]) await db.exec(await file("migrations",name));
    await rows("select lance_admin.bootstrap_owner($1)",[dan]);await db.exec(await file("optional","052_community_votes.sql"));
    assert.deepEqual(await save(bia,"zorbo_antigo"),{ok:true});
    await root();await db.exec(await file("optional","054_clean_words.sql"));await db.exec("insert into lance_words.list(word) values('zorbo'),('krassa'),('vix')");

    for (const body of ["zorbo","ZORBO!","Zórbô","que zorbo, hein","z.o.r.b.o","z-o-r-b-o","zor.bo","z o r b o","a z o r b o e","z0rb0","zzzorboo","zorbos","zorbo99","_zorbo_","(vix)","kr@$$a","krassssa","zо\u200brbо","ｚｏｒｂｏ","v.i.x","zor\u2063bo","zor\ufe0fbo","zor6o","z0r60"]) assert((await found(body)).length,"passou: "+body);
    for (const body of ["","zorbos-de-nome".replace("zorbos","zorbinhos"),"zorboleta","krasa","v/i","vi x","A55 455 B00 e4 e5","a e i o u","p a z","torre c4, cavalo f3"]) assert.deepEqual(await found(body),[],"barrou: "+body);
    assert.deepEqual(await found("Um ZORBO e outro zorbo"),["ZORBO","zorbo"].sort((a,b)=>a<b?-1:1).sort(),"devolve como a pessoa escreveu");

    // Nome: o novo é recusado, o de antes fica e ainda muda o resto do perfil.
    await assert.rejects(save(ana,"zorbo"),rude);await assert.rejects(save(ana,"z0rb0_1"),rude);assert.deepEqual(await save(ana,"ana"),{ok:true});await assert.rejects(save(ana,"zorbo"),rude);
    assert.deepEqual(await save(bia,"zorbo_antigo","rook"),{ok:true},"o nome de antes travou o perfil");
    for (const name of ["reizorbo","seu_zorbo","xx_z0rb0_xx","filhodazorbo","zorbosking"]) await assert.rejects(save(ana,name),rude,name);
    for (const name of ["zorbeta","prozorbos1x2","anavix","krasa"]) assert.deepEqual(await save(ana,name),{ok:true},name);
    // Estudo compartilhado: título e nota.
    const study=title=>rows("select public.lance_study_access($1,'create',null,$2,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') r",[ana,title]);
    await assert.rejects(study("Final zorbo"),rude);const room=(await study("Final de torre"))[0].r;
    const note=text=>rows("select public.lance_study_write($1,$2,$3,$4) r",[ana,room.code,room.revision,JSON.stringify({kind:"note",text})]);
    await assert.rejects(note("lance de zorbo"),rude);assert(!(await note("bom lance"))[0].r.error);
    // Sugestão: chega à equipe, mas não é mostrada aos outros.
    await as(ana);const send=async text=>(await rows("select public.lance_contribute($1,'idea',$2,'Texto de teste com mais de vinte letras.') id",[randomUUID(),text]))[0].id;
    const bad=await send("Ideia zorbo"),good=await send("Ideia boa");await assert.rejects(rows("select public.lance_share_contribution($1,true)",[bad]),rude);await rows("select public.lance_share_contribution($1,true)",[good]);await rows("select public.lance_share_contribution($1,false)",[good]);
    assert.deepEqual(await rows("select public.lance_rude(array['Ideia boa','um zorbo'])"),[{lance_rude:true}]);assert.deepEqual(await rows("select public.lance_rude(array['Ideia boa',''])"),[{lance_rude:false}]);
    await assert.rejects(rows("select public.lance_rude($1)",[["x".repeat(2001)]]),{code:"22023"});await db.exec("reset role;set role anon");await assert.rejects(rows("select public.lance_rude(array['a'])"),{code:"42501"});await as(ana);
    // Painel: só a equipe pergunta, e ninguém lê a lista.
    for (const sql of ["select * from public.lance_admin_rude(array['zorbo'])","select * from public.lance_admin_rude_names()","select * from lance_words.list","select lance_words.found('zorbo')"]) await assert.rejects(rows(sql),{code:"42501"},sql);
    await as(dan,"aal2");assert.deepEqual(await rows("select * from public.lance_admin_rude(array['bom','um zorbo aqui'])"),[{place:2,bad:["zorbo"]}]);
    assert.deepEqual(await rows("select * from public.lance_admin_rude_names()"),[{user_id:bia,username:"zorbo_antigo"}]);
    await assert.rejects(rows("select * from public.lance_admin_rude($1)",[["x".repeat(4001)]]),{code:"22023"});
    // Desfazer e refazer.
    await root();await db.exec(await file("optional","054_clean_words.down.sql"));assert.deepEqual(await save(ana,"zorbo"),{ok:true});
    await db.exec(await file("optional","054_clean_words.sql"));await db.exec(await file("optional","054_clean_words.down.sql"));
  } finally {await db.close();}
});
