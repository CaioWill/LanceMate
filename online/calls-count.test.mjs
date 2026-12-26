// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 049, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Proposta 049: os pedidos ao servidor e as contas ativas se medem sozinhos",async()=>{
  const db=new PGlite(),read=name=>readFile(new URL("supabase/"+name,import.meta.url),"utf8"),apply=async name=>db.exec(await read("optional/"+name));
  const one=async(sql,values)=>(await db.query(sql,values)).rows[0];
  const as=async(role,work)=>{await db.exec("set role "+role);try{return await work();}finally{await db.exec("reset role");}};
  const count=amount=>as("service_role",()=>db.query("select public.lance_count_calls($1)",[amount]));
  const collect=()=>db.exec("delete from lance_capacity.sample;select lance_capacity.collect_local()");
  const used=async id=>(await one("select used::int v from lance_capacity.sample where resource_id=$1",[id]))?.v;
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz,updated_at timestamptz,refreshed_at timestamp);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    for (const file of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql"]) await db.exec(await read("migrations/"+file));
    await apply("027_capacity.sql");await collect();
    assert.equal(await used("edge_invocations"),undefined,"before: nobody measures it, and no alert can ever come");
    await apply("049_calls_count.sql");
    await db.query("insert into auth.sessions(user_id,updated_at) values($1,now()),($1,now()-interval '2 days'),($2,now()-interval '40 days')",[ana,bia]);
    // The session that goes on being renewed may keep an old updated_at.
    await db.query("insert into auth.sessions(user_id,updated_at,refreshed_at) values($1,now()-interval '50 days',(now() at time zone 'utc')-interval '1 day')",[ana]);
    await count(20);await count(20);await collect();
    assert.equal(await used("edge_invocations"),40);assert.equal(await used("mau"),1,"one person with two devices is one, and who left a month ago is not counted");
    assert(Number(await used("database"))>0&&await used("registered")>=2,"what was already measured goes on");
    // The last thirty days, and old days go away.
    await db.exec("insert into lance_capacity.calls values((now() at time zone 'utc')::date-29,5),((now() at time zone 'utc')::date-30,1000),((now() at time zone 'utc')::date-61,1000)");
    await collect();assert.equal(await used("edge_invocations"),45);assert.equal((await one("select count(*)::int v from lance_capacity.calls")).v,3);
    // Near the limit there is an alert, before it ends.
    await db.exec("update lance_capacity.calls set amount=370000 where day=(now() at time zone 'utc')::date");await collect();
    assert.equal((await one("select level::int v from lance_capacity.state where resource_id='edge_invocations'")).v,2);
    assert.equal((await one("select count(*)::int v from lance_capacity.alert where resource_id='edge_invocations' and kind='level'")).v,1);
    // Only the server counts, and only a sane number.
    for (const amount of [0,-1,1001,null]) await assert.rejects(count(amount),{code:"22023"});
    for (const role of ["anon","authenticated"]) await assert.rejects(as(role,()=>db.query("select public.lance_count_calls(20)")),{code:"42501"});
    await assert.rejects(as("service_role",()=>db.query("select * from lance_capacity.calls")),{code:"42501"});
    await apply("049_calls_count.down.sql");await collect();
    assert.equal(await used("edge_invocations"),undefined);assert(Number(await used("database"))>0);
    assert.equal((await one("select source_kind v from lance_capacity.resource where id='mau'")).v,"manual");
    await apply("049_calls_count.sql");await count(20);await collect();assert.equal(await used("edge_invocations"),20);
  } finally {await db.close();}
});
