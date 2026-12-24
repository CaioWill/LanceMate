// SPDX-License-Identifier: AGPL-3.0-only
// The proposed migration 032, only in a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";
const {merge,pack,LIMIT}=createRequire(import.meta.url)("../app/core/english-merge.js");

test("Proposta 032: inglês na conta, separado do xadrez, com versão, limite e volta atrás",async()=>{
  const db=new PGlite(),apply=async name=>db.exec(await readFile(new URL("supabase/optional/"+name,import.meta.url),"utf8"));
  const call=async(id,command,revision=null,progress=null)=>(await db.query("select public.lance_english_sync($1,$2,$3,$4) as value",[id,command,revision,progress])).rows[0].value;
  try {
    await init(db);await apply("032_english_progress.sql");await db.exec("set role service_role");
    assert.deepEqual(await call(ana,"englishRead"),{revision:0,updated_at:null,progress:null});
    const phone={v:2,began:true,unit:"3",M:{done:{"1.A1":{ok:true,ts:10,times:1}}},cards:{milk:{lv:2,err:0,n:2,due:5}}};
    const tablet={v:2,began:true,unit:"1",M:{done:{"1.A2":{ok:true,ts:20,times:2}}},cards:{milk:{lv:1,err:0,n:1,due:3},bread:{lv:1,err:0,n:1,due:3}}};
    assert.equal((await call(ana,"englishWrite",0,pack(phone))).revision,1);
    // The tablet did not know about the phone: refused, reads, joins, and both keep everything.
    assert.match((await call(ana,"englishWrite",0,pack(tablet))).error,/outro dispositivo/);
    const joined=merge(tablet,(await call(ana,"englishRead")).progress);assert.equal((await call(ana,"englishWrite",1,pack(joined))).revision,2);
    const back=merge(phone,(await call(ana,"englishRead")).progress);
    assert.deepEqual([Object.keys(back.M.done).sort(),back.cards.milk.lv,back.cards.bread.lv,back.unit],[["1.A1","1.A2"],2,1,"3"]);
    // Another person sees nothing of it, and the chess copy does not change.
    assert.equal((await call(bia,"englishRead")).progress,null);
    assert.deepEqual((await db.query("select public.lance_sync($1,'syncRead',null,null) as value",[ana])).rows[0].value.payload,{});
    for(const bad of [null,[],"x",{},{v:1},{v:2,ses:{}},{v:2,reports:[]},{v:2,email:"x"}])assert.match((await call(ana,"englishWrite",2,JSON.stringify(bad))).error,/inválido/,JSON.stringify(bad));
    // The limit of the app is below the limit of the database, also with the spaces that jsonb adds.
    const words=n=>({v:2,cards:Object.fromEntries(Array.from({length:n},(_,i)=>["word"+i,{lv:1,due:1796643496312,n:1,err:0}]))});
    let n=1000;while(pack(words(n+250)))n+=250;
    assert.equal((await call(ana,"englishWrite",2,pack(words(n)))).revision,3,n+" cards with "+LIMIT);
    assert.match((await call(ana,"englishWrite",3,{v:2,cards:{x:"ü".repeat(270000)}})).error,/512 KiB/);
    // Deleting keeps the count, so an old device does not write over it.
    assert.equal((await call(ana,"englishDelete",3)).revision,4);assert.deepEqual((await call(ana,"englishRead")).progress,{});
    assert.match((await call(ana,"englishWrite",3,pack(phone))).error,/outro dispositivo/);
    for(const role of ["anon","authenticated"]){await db.exec("reset role;set role "+role);
      await assert.rejects(()=>db.query("select * from public.english_progress"),/permission denied/);await assert.rejects(()=>call(ana,"englishRead"),/permission denied/);}
    await db.exec("reset role");await db.query("delete from auth.users where id=$1",[ana]);
    assert.equal((await db.query("select count(*)::int c from public.english_progress")).rows[0].c,0,"the copy goes with the account");
    await apply("032_english_progress.down.sql");assert.equal((await db.query("select to_regclass('public.english_progress') t")).rows[0].t,null);
    await apply("032_english_progress.sql");
  } finally {await db.close();}
});
