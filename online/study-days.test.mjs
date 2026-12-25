// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 047, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Proposta 047: dias de estudo na conta, com versão, limite e volta atrás",async()=>{
  const db=new PGlite(),apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const call=async(id,command,revision=null,progress=null)=>(await db.query("select public.lance_days_sync($1,$2,$3,$4) as value",[id,command,revision,progress])).rows[0].value;
  try {
    await init(db);await apply("047_study_days.sql");await db.exec("set role service_role");
    assert.deepEqual(await call(ana,"daysRead"),{revision:0,updated_at:null,progress:null});
    const copy={v:1,from:20800,days:{"2026-12-25":[1,29433600,29433600,-12]}};
    assert.equal((await call(ana,"daysWrite",0,copy)).revision,1);
    // A device with an old copy is refused, and another person sees nothing.
    assert.match((await call(ana,"daysWrite",0,copy)).error,/outro dispositivo/);
    assert.deepEqual((await call(ana,"daysRead")).progress,copy);assert.equal((await call(bia,"daysRead")).progress,null);
    for(const bad of [null,[],"x",{},{v:2,days:{}},{v:1,days:[]},{v:1},{...copy,from:"x"},{...copy,name:"x"},{v:1,days:{"ontem":[1,0,0,0]}},{v:1,days:{"2026-12-25":"nota"}},{v:1,days:{"2026-12-25":[1,0,0]}},{v:1,days:{"2026-12-25":[1,0,0,"nota"]}}])
      assert.match((await call(ana,"daysWrite",1,JSON.stringify(bad))).error,/inválidos/,JSON.stringify(bad));
    assert.match((await call(ana,"daysWrite",1,{v:1,days:{["ü".repeat(140000)]:[1,0,0,0]}})).error,/limite/);
    assert.match((await call(ana,"englishRead")).error,/inválida/);
    // Deleting keeps the count, so an old device does not write over it.
    assert.equal((await call(ana,"daysDelete",1)).revision,2);assert.deepEqual((await call(ana,"daysRead")).progress,{});
    assert.match((await call(ana,"daysWrite",1,copy)).error,/outro dispositivo/);
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);
      await assert.rejects(()=>db.query("select * from public.study_days"),/permission denied/);await assert.rejects(()=>call(ana,"daysRead"),/permission denied/);}
    await db.exec("reset role");await db.query("delete from auth.users where id=$1",[ana]);
    assert.equal((await db.query("select count(*)::int c from public.study_days")).rows[0].c,0,"the copy goes with the account");
    await apply("047_study_days.down.sql");assert.equal((await db.query("select to_regclass('public.study_days') t")).rows[0].t,null);
    await apply("047_study_days.sql");
  } finally {await db.close();}
});
