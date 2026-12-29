/* SPDX-License-Identifier: AGPL-3.0-only */
// 052: a Comunidade, com contas fictícias e um banco que só existe durante o teste.
import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

const file=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8");
test("052: só aparece o que o autor deixou e a equipe leu, e cada conta tem um voto",async()=>{
  const db=new PGlite(), rows=async(sql,args=[])=>(await db.query(sql,args)).rows, code=code=>({code});
  const session=id=>id.replace(/^a/,"b");
  const as=async(id,{aal="aal1",age=0}={})=>{await db.exec("reset role;set role authenticated");await rows("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
    [id,JSON.stringify({sub:id,session_id:session(id),aal,amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]})]);};
  const team=options=>as(dan,{aal:"aal2",...options});
  const submit=async(title,kind="idea")=>(await rows("select public.lance_contribute($1,$2,$3,'Texto de teste com mais de vinte letras.') id",[randomUUID(),kind,title]))[0].id;
  const share=(id,on=true)=>rows("select public.lance_share_contribution($1,$2) r",[id,on]);
  const list=(newest=false,skip=0)=>rows("select * from public.lance_community($1,$2)",[newest,skip]);
  const vote=async(id,value=1)=>{const [r]=await rows("select * from public.lance_vote($1,$2::smallint)",[id,value]);return [Number(r.ups),Number(r.downs),r.mine];}, UP=1,DOWN=-1,NONE=0;
  const show=(id,on=true)=>rows("select public.lance_admin_show_contribution($1,$2) r",[id,on]);
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    await rows("insert into auth.sessions(id,user_id) values($1,$2)",[session(dan),dan]);
    await rows("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[dan]);
    for (const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"]) await db.exec(await file("migrations",name));
    await rows("select lance_admin.bootstrap_owner($1)",[dan]);
    // Um envio de antes da proposta: continua só com a equipe.
    await as(ana);const old=await submit("Relato antigo e privado","bug");
    await db.exec("reset role");await db.exec(await file("optional","052_community_votes.sql"));
    await as(bia);assert.deepEqual(await list(),[]);await assert.rejects(vote(old),code("P0404"));
    await team();assert.deepEqual(await rows("select * from public.lance_admin_community()"),[]);await assert.rejects(show(old),code("P0404"));

    await as(ana);const first=await submit("Tabuleiro maior no celular"),second=await submit("Mais finais de torre");
    await share(first);await share(first);await share(second);
    await as(bia);assert.deepEqual(await list(),[],"a equipe ainda não leu");
    await assert.rejects(share(first),code("P0404"),"só quem enviou decide");await assert.rejects(rows("select * from public.lance_admin_community()"),code("42501"));await assert.rejects(show(first),code("42501"));
    for (const table of ["contribution_public","contribution_votes"]) await assert.rejects(rows("select * from lance_admin."+table),code("42501"));
    await team({age:301});await assert.rejects(show(first),code("42501"),"liberar pede o código do autenticador");assert.equal((await rows("select * from public.lance_admin_community()")).length,2);
    await team();await show(first);await show(second);await show(second);

    await as(bia);const seen=await list();assert.equal(seen.length,2);
    assert.deepEqual(Object.keys(seen[0]).sort(),["category","description","downs","id","mine","shown_at","state","title","ups","vote"],"nem autor, nem resposta");
    assert.equal(JSON.stringify(seen).includes(ana),false);
    assert.deepEqual(await vote(first),[1,0,UP]);assert.deepEqual(await vote(first),[1,0,UP],"pedir de novo não soma");
    await as(carla);assert.deepEqual((await list()).map(row=>[row.id,Number(row.ups),Number(row.downs),row.vote,row.mine]),[[first,1,0,NONE,false],[second,0,0,NONE,false]]);
    assert.deepEqual(await vote(first),[2,0,UP]);assert.deepEqual(await vote(first,NONE),[1,0,NONE]);assert.deepEqual(await vote(first,NONE),[1,0,NONE]);
    // Contra é um voto, trocar de lado leva o mesmo voto, e retirar não vira voto contra.
    assert.deepEqual(await vote(first,DOWN),[1,1,DOWN]);assert.deepEqual(await vote(first,DOWN),[1,1,DOWN],"contra também não soma");assert.deepEqual(await vote(first,UP),[2,0,UP]);assert.deepEqual(await vote(first,DOWN),[1,1,DOWN]);
    // A ordem é a diferença: um a favor e um contra dá zero, e um a favor passa à frente.
    await vote(second);assert.deepEqual((await list()).map(row=>row.id),[second,first]);await vote(second,NONE);assert.deepEqual((await list()).map(row=>row.id),[first,second],"empate na diferença: mais a favor antes");
    await vote(second,DOWN);assert.deepEqual((await list()).map(row=>row.id),[first,second],"zero passa na frente de negativo");
    for (const wrong of [2,-2,null]) await assert.rejects(vote(first,wrong),code("22023"));
    // O pedido antigo, "up", não existe: "up: false" retirava o apoio e nunca pode virar voto contra.
    await assert.rejects(rows("select * from public.lance_vote(target=>$1,up=>false)",[first]),code("42883"));
    await vote(first,NONE);await vote(second,NONE);
    // Dois pedidos juntos da mesma conta: a chave guarda um só.
    await Promise.all([vote(second,DOWN),vote(second),vote(second,DOWN),vote(second)]);assert.deepEqual(await vote(second),[1,0,UP]);
    await db.exec("reset role");await assert.rejects(rows("insert into lance_admin.contribution_votes(contribution,voter,value) values($1,$2,-1)",[second,carla]),code("23505"));await assert.rejects(rows("insert into lance_admin.contribution_votes(contribution,voter,value) values($1,$2,5)",[second,bia]),code("23514"));
    await as(ana);for (const value of [UP,DOWN]) await assert.rejects(vote(first,value),code("P0422"),"na própria não");assert.equal((await list())[0].mine,true);
    assert.deepEqual((await rows("select * from public.lance_my_shared()")).map(row=>[row.shown,Number(row.ups),Number(row.downs)]),[[true,1,0],[true,1,0]]);
    assert.equal((await list(true))[0].id,second,"novidade");assert.equal((await list(false,1)).length,1);assert.deepEqual(await list(false,-5),await list(false,null));

    // A decisão da equipe encerra o voto e desce a sugestão; a resposta segue só para quem enviou.
    await team();await rows("select public.lance_admin_review_contribution($1,0,'declined','Resposta só para a Ana.')",[first]);
    await as(bia);assert.deepEqual((await list()).map(row=>[row.id,row.state]),[[second,"received"],[first,"declined"]]);assert.equal(JSON.stringify(await list()).includes("Ana"),false);
    await as(carla);for (const value of [UP,DOWN]) await assert.rejects(vote(first,value),code("P0409"));await as(bia);await assert.rejects(vote(first,DOWN),code("P0409"),"nem trocar de lado");assert.deepEqual(await vote(first,NONE),[0,0,NONE],"retirar sempre pode");
    // O autor volta atrás: some da lista na hora, e nem a equipe mostra de novo sem ele.
    await as(ana);await share(second,false);await as(bia);assert.deepEqual((await list()).map(row=>row.id),[first]);await assert.rejects(vote(second),code("P0404"));
    await team();await show(second,false);await assert.rejects(show(second),code("P0404"));
    await as(ana);await share(second);await team();await show(second);await as(bia);assert.equal(Number((await list())[0].ups),1,"os votos voltam com ela");
    await db.exec("reset role");const logs=await rows("select actor,details from lance_admin.audit where action='community.show'");assert.equal(logs.length,4);
    // A própria sugestão de alguém da equipe pede outra pessoa.
    await team();const own=await submit("Sugestão da equipe");await share(own);await assert.rejects(show(own),code("P0422"));
    // Sem conta, nada. Conta excluída leva os votos e os envios dela.
    await db.exec("reset role;set role anon");for (const call of ["lance_community()","lance_my_shared()","lance_vote(null,1::smallint)","lance_share_contribution(null,true)"]) await assert.rejects(rows("select * from public."+call),code("42501"));
    await db.exec("reset role");await rows("delete from auth.users where id=$1",[carla]);assert.equal((await rows("select * from lance_admin.contribution_votes")).length,0);
    await rows("delete from auth.users where id=$1",[ana]);assert.equal((await rows("select * from lance_admin.contribution_public")).length,1);

    await db.exec(await file("optional","052_community_votes.down.sql"));
    assert.equal((await rows("select * from lance_admin.contributions")).length,1,"voltar atrás não apaga sugestão");
    assert.equal((await rows("select 1 from pg_proc where proname in ('lance_vote','lance_community','lance_my_shared','lance_share_contribution','lance_admin_community','lance_admin_show_contribution')")).length,0);
    await db.exec(await file("optional","052_community_votes.sql"));
  } finally {await db.close();}
});
