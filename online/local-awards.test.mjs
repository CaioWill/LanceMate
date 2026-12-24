// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 037, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";

test("Proposta 037: conquistas do aparelho na conta, com versão, limite e volta atrás",async()=>{
  const db=new PGlite(),apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const call=async(id,command,revision=null,progress=null)=>(await db.query("select public.lance_awards_sync($1,$2,$3,$4) as value",[id,command,revision,progress])).rows[0].value;
  try {
    await init(db);await apply("037_local_awards.sql");await db.exec("set role service_role");
    assert.deepEqual(await call(ana,"awardsRead"),{revision:0,updated_at:null,progress:null});
    const copy={schema:1,events:[{id:"cup:1796643496312"}],awards:[]};
    assert.equal((await call(ana,"awardsWrite",0,copy)).revision,1);
    // A device with an old copy is refused, and another person sees nothing.
    assert.match((await call(ana,"awardsWrite",0,copy)).error,/outro dispositivo/);
    assert.deepEqual((await call(ana,"awardsRead")).progress,copy);assert.equal((await call(bia,"awardsRead")).progress,null);
    for(const bad of [null,[],"x",{},{schema:2,events:[],awards:[]},{schema:1,events:{},awards:[]},{schema:1,events:[]},{...copy,key:"x"},{...copy,showcase:[]}])
      assert.match((await call(ana,"awardsWrite",1,JSON.stringify(bad))).error,/inválidas/,JSON.stringify(bad));
    assert.match((await call(ana,"awardsWrite",1,{schema:1,events:["ü".repeat(70000)],awards:[]})).error,/limite/);
    assert.match((await call(ana,"englishRead")).error,/inválida/);
    // Deleting keeps the count, so an old device does not write over it.
    assert.equal((await call(ana,"awardsDelete",1)).revision,2);assert.deepEqual((await call(ana,"awardsRead")).progress,{});
    assert.match((await call(ana,"awardsWrite",1,copy)).error,/outro dispositivo/);
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);
      await assert.rejects(()=>db.query("select * from public.local_awards"),/permission denied/);await assert.rejects(()=>call(ana,"awardsRead"),/permission denied/);}
    await db.exec("reset role");await db.query("delete from auth.users where id=$1",[ana]);
    assert.equal((await db.query("select count(*)::int c from public.local_awards")).rows[0].c,0,"the copy goes with the account");
    await apply("037_local_awards.down.sql");assert.equal((await db.query("select to_regclass('public.local_awards') t")).rows[0].t,null);
    await apply("037_local_awards.sql");
  } finally {await db.close();}
});
