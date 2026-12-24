// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migrations 028, 029, 038 and 039, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

test("Propostas 028 e 029: denúncia própria, nomes, pendências, quem decidiu, aviso e suspensão",async()=>{
  const db=new PGlite(),names={[ana]:"ana",[bia]:"bia",[carla]:"carla",[dan]:"dan_oculto"};
  const session=id=>id.replace(/^a/,"b"),rows=async(sql,args=[])=>(await db.query(sql,args)).rows,denied=error=>error.code==="42501",code=value=>error=>error.code===value;
  const signIn=async(id,age=0)=>{await db.exec("reset role;set role authenticated;");await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
    [id,JSON.stringify({sub:id,session_id:session(id),aal:"aal2",amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]})]);};
  const apply=async(folder,name)=>db.exec(await readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8"));
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    for(const id of [ana,bia,carla,dan]){await db.query("insert into auth.sessions(id,user_id) values($1,$2)",[session(id),id]);await db.query("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[id]);await db.query("insert into public.player_profiles(player_id,username,discoverable) values($1,$2,$3)",[id,names[id],id!==dan]);}
    for(const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"])await apply("migrations",name);
    await db.query("select lance_admin.bootstrap_owner($1)",[ana]);
    const room=(code,white,black)=>db.query("insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,turn_since) values($1,$2,$3,'playing',60000,60000,0,10)",[code,white,black]);
    const report=(code,from,about)=>db.query("insert into public.player_reports(code,reporter,reported,category,note) values($1,$2,$3,'abuse','Texto privado')",[code,from,about]);
    const room1="0".repeat(23)+"1",room2="0".repeat(23)+"2";
    await room(room1,bia,dan);await room(room2,carla,bia);await report(room1,bia,dan);await report(room2,carla,bia);
    await signIn(ana);
    await db.query("select public.lance_admin_set_member($1,'moderator',array['reports.review'])",[bia]);
    await db.query("select public.lance_admin_set_member($1,'administrator',array['reports.review','audit.read','community.review'])",[carla]);
    // The hole that exists today: the accused moderator reads and decides the own case.
    await signIn(bia);
    assert.equal((await rows("select * from public.lance_admin_reports()")).length,2);
    const own=(await rows("select * from public.lance_admin_reports()")).find(row=>row.reported===bia).case_id;
    await db.exec("reset role");await apply("optional","028_admin_people.sql");
    await signIn(bia);
    assert.deepEqual((await rows("select reported from public.lance_admin_reports()")).map(row=>row.reported),[dan]);
    await assert.rejects(rows("select public.lance_admin_review_report($1,0,'dismissed','eu mesmo')",[own]),code("P0422"));
    assert.deepEqual(await rows("select * from public.lance_admin_reports($1)",[own]),[]);
    assert.deepEqual((await rows("select public.lance_admin_pending() as p"))[0].p,{reports:1,contributions:0,features:["names","find","queue"]});
    const [waiting]=await rows("select * from public.lance_admin_report_queue()");
    assert.deepEqual([waiting.reported_name,waiting.decision,waiting.decided_by],["dan_oculto","open",null]);
    assert.equal(JSON.stringify(waiting).includes(bia),false,"the reporter stays out");
    await assert.rejects(rows("select * from public.lance_admin_find('ana')"),denied);
    assert.deepEqual(await rows("select * from public.lance_admin_names($1)",[[dan]]),[{user_id:dan,username:"dan_oculto"}]);
    // Someone else decides; the case moves to the resolved list with the name of who decided.
    await signIn(carla);
    await rows("select public.lance_admin_review_report($1,0,'substantiated','Ofensa clara')",[own]);
    const [done]=await rows("select * from public.lance_admin_report_queue(true)");
    assert.deepEqual([done.case_id,done.decided_by_name,done.reported_name,done.revision],[own,"carla","bia",1]);
    assert.deepEqual((await rows("select public.lance_admin_pending() as p"))[0].p.reports,1);
    await signIn(bia);assert.deepEqual(await rows("select * from public.lance_admin_report_history($1)",[own]),[]);assert.deepEqual(await rows("select * from public.lance_admin_report_queue(true)"),[]);
    // Search: owner only, no e-mail, hidden people only by the complete name.
    await signIn(ana);
    assert.deepEqual(await rows("select * from public.lance_admin_find('car')"),[{user_id:carla,username:"carla",avatar:"knight",member_role:"administrator"}]);
    assert.deepEqual(await rows("select * from public.lance_admin_find('dan')"),[]);assert.equal((await rows("select * from public.lance_admin_find('DAN_oculto ')")).length,1);
    assert.deepEqual(await rows("select * from public.lance_admin_find('%%%')"),[]);assert.deepEqual(await rows("select * from public.lance_admin_find('a')"),[]);
    await signIn(dan);for(const sql of ["lance_admin_pending()","lance_admin_names(array[]::uuid[])","lance_admin_find('ana')","lance_admin_report_queue()"])await assert.rejects(rows("select * from public."+sql),denied);
    await db.exec("reset role;set role anon;");await assert.rejects(rows("select public.lance_admin_pending()"),denied);

    // ---- 029
    await db.exec("reset role");await apply("optional","029_player_measures.sql");
    const measure=(person,days,why="Ofensa repetida")=>rows("select public.lance_admin_measure($1,$2,$3) as id",[person,days,why]);
    await signIn(bia);
    await assert.rejects(measure(carla,3),code("P0422")); // a moderator never touches an administrator
    await assert.rejects(measure(ana,null),code("P0422")); // nor the owner
    await assert.rejects(measure(bia,1),code("P0422"));await assert.rejects(measure(dan,31),code("22023"));await assert.rejects(measure(dan,3," "),code("22023"));
    await signIn(bia,301);await assert.rejects(measure(dan,3),denied);
    await signIn(carla);await assert.rejects(measure(ana,3),code("P0422"));
    // Waiting in the queue and with an open invitation when the suspension arrives.
    await db.exec("reset role");const search=(who,stamp)=>rows("select public.lance_match_queue($1,'matchmake','rapid',$2,false) as t",[who,stamp]),invite="0".repeat(23)+"6";
    assert.equal((await search(dan,1000))[0].t,"waiting");
    await db.query("insert into public.private_rooms(code,white_id,status,white_ms,black_ms,increment_ms) values($1,$2,'waiting',60000,60000,0)",[invite,dan]);
    await signIn(bia);await measure(dan,null,"Cuidado com as palavras");
    await db.exec("reset role");assert.equal((await rows("select 1 from public.match_queue where player_id=$1",[dan])).length,1,"a warning changes nothing online");
    await signIn(bia);const [{id}]=await measure(dan,3);
    await db.exec("reset role");
    assert.equal((await search(ana,2000))[0].t,"waiting","who searches after the suspension keeps searching, without an error");
    assert.equal((await search(carla,3000))[0].t.length,24,"and still finds someone else");
    await db.exec("delete from public.match_queue");
    await assert.rejects(db.query("update public.private_rooms set black_id=$2,status='playing' where code=$1",[invite,carla]),code("P0409"));
    await db.query("update public.private_rooms set status='over' where code=$1",[invite]);
    // Suspended: the running game continues, a new seat and the queue do not.
    await db.exec("reset role");
    await db.query("update public.private_rooms set white_ms=1 where code=$1",[room1]);
    await assert.rejects(room("0".repeat(23)+"3",dan,carla),code("P0409"));
    await db.query("insert into public.private_rooms(code,white_id,status,white_ms,black_ms,increment_ms) values($1,$2,'waiting',60000,60000,0)",["0".repeat(23)+"4",ana]);
    await assert.rejects(db.query("update public.private_rooms set black_id=$2 where code=$1",["0".repeat(23)+"4",dan]),code("P0409"));
    const queue=()=>db.query("insert into public.match_queue(player_id,speed,queued_at,seen_at) values($1,'blitz',10,10)",[dan]);
    await assert.rejects(queue(),code("P0409"));
    // The player reads the reason, never who applied it, and answers once.
    await signIn(dan);const mine=await rows("select * from public.lance_my_measures()");
    assert.equal(mine.length,2);assert.equal(mine[0].reason,"Ofensa repetida");assert.equal("created_by" in mine[0],false);assert.deepEqual(mine.map(row=>row.active),[true,false]);
    await rows("select public.lance_reply_measure($1,'Não fui eu.')",[id]);await assert.rejects(rows("select public.lance_reply_measure($1,'De novo')",[id]),code("P0409"));
    await assert.rejects(rows("select public.lance_admin_lift($1,'eu tiro')",[id]),denied);
    await signIn(carla);assert.deepEqual(await rows("select * from public.lance_my_measures()"),[]);
    assert.equal((await rows("select * from public.lance_admin_measures($1)",[dan]))[0].reply,"Não fui eu.");
    await rows("select public.lance_admin_lift($1,'Foi engano')",[id]);await assert.rejects(rows("select public.lance_admin_lift($1,'outra vez')",[id]),code("P0404"));
    assert.deepEqual((await rows("select action from public.lance_admin_audit() limit 2")).map(row=>row.action),["player.lift","player.measure"]);
    await db.exec("reset role");await queue();
    // ---- 038: the answer waits for the team until someone reads it, and never shows to who received the measure.
    await db.exec("reset role");await db.query("insert into lance_admin.measures(target,kind,reason,created_by,reply,replied_at) values($1,'warning','Aviso','"+ana+"','Entendi.',now())",[bia]);
    const pending=async()=>(await rows("select public.lance_admin_pending() p"))[0].p,replies=()=>rows("select * from public.lance_admin_measure_replies()");
    await signIn(carla);const before=(await pending()).reports;await db.exec("reset role");await apply("optional","038_measure_replies.sql");
    await signIn(carla);assert.equal((await pending()).reports,before+2);assert((await pending()).features.includes("replies"));
    let unread=await replies();assert.deepEqual(unread.map(row=>[row.username,row.kind,row.reply]),[["dan_oculto","suspension","Não fui eu."],["bia","warning","Entendi."]]);assert.equal("created_by" in unread[0],false);
    await signIn(bia);assert.deepEqual((await replies()).map(row=>row.username),["dan_oculto"],"not the answer to the own measure");
    await rows("select public.lance_admin_reply_seen($1)",[unread[1].id]);await rows("select public.lance_admin_reply_seen($1)",[unread[0].id]);await rows("select public.lance_admin_reply_seen($1)",[unread[0].id]);
    await signIn(carla);assert.deepEqual((await replies()).map(row=>row.username),["bia"]);assert.equal((await pending()).reports,before+1);
    await signIn(dan);await assert.rejects(replies(),denied);await assert.rejects(rows("select public.lance_admin_reply_seen($1)",[unread[1].id]),denied);
    // ---- 039: the API opens a read-only transaction for a STABLE function, as this test now does; the check of the access locks a row, which it forbids.
    const readOnly=async()=>{await db.exec("reset role");const names=(await rows("select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.provolatile<>'v' and p.proname like 'lance_admin%' order by 1")).map(row=>row.proname),fall=[];
      const call={lance_admin_names:"array['"+dan+"']::uuid[]",lance_admin_find:"'ana'",lance_admin_measures:"'"+dan+"'::uuid"};await signIn(ana);
      for(const name of names){await db.exec("begin transaction read only");try{await rows("select * from public."+name+"("+(call[name]||"")+")");}catch(error){fall.push([name,error.code]);}await db.exec("rollback");}
      return fall;};
    const six=["find","measure_replies","measures","names","pending","report_queue"].map(name=>["lance_admin_"+name,"25006"]);
    assert.deepEqual(await readOnly(),six,"the defect of 1.2.0");
    await db.exec("reset role");await apply("optional","039_panel_reads.sql");await apply("optional","039_panel_reads.sql");assert.deepEqual(await readOnly(),[]);
    await signIn(carla);assert.equal((await pending()).reports,before+1);
    await db.exec("reset role");await apply("optional","039_panel_reads.down.sql");assert.deepEqual(await readOnly(),six);
    await db.exec("reset role");await apply("optional","038_measure_replies.down.sql");await signIn(carla);assert.equal((await pending()).reports,before);await assert.rejects(replies(),code("42883"));
    await db.exec("reset role");await apply("optional","038_measure_replies.sql");await apply("optional","038_measure_replies.down.sql");
    // Undoing both proposals leaves the database as before.
    for(const name of ["029_player_measures.down.sql","028_admin_people.down.sql"])await db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
    await room("0".repeat(23)+"5",dan,carla);await signIn(ana);await assert.rejects(rows("select public.lance_admin_pending()"),code("42883"));assert.equal((await rows("select * from public.lance_admin_reports()")).length,2);
  } finally {await db.close();}
});
