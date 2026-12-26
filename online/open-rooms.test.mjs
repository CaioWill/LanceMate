// SPDX-License-Identifier: AGPL-3.0-only
// Four rooms left behind must not close the door for good. The real function of the server, on a local database.
import {test} from "node:test";
import assert from "node:assert/strict";
import {register} from "node:module";
import {PGlite} from "@electric-sql/pglite";
import {ana,init} from "./db-fixture.mjs";

/* What the function asks of the table of the rooms, in the words of the Supabase package. */
function table(db,name) {
  const where=[],values=[],mark=value=>"$"+values.push(value);let head="select *",set=null,row=null,most="",count=false;
  const run=async()=>{
    try {
      const only=where.length?" where "+where.join(" and "):"";
      const sql=row?"insert into public."+name+"("+Object.keys(row).join(",")+") values("+Object.values(row).map(mark).join(",")+") returning *":
        set?"update public."+name+" set "+Object.entries(set).map(([key,value])=>key+"="+mark(value)).join(",")+only+" returning *":head+" from public."+name+only+most;
      const {rows}=await db.query(sql,values);return {data:count?null:rows,count:rows.length,error:null};
    } catch (error) {return {data:null,count:null,error:{code:error.code,message:error.message}};}
  };
  const one=async()=>{const {data,error}=await run();return {data:data?.[0]??null,error};};
  const query={select(_,options) {count=Boolean(options?.head);return query;},insert(value) {row=value;return query;},update(value) {set=value;return query;},limit(n) {most=" limit "+n;return query;},
    eq(key,value) {where.push(key+"="+mark(value));return query;},in(key,list) {where.push(key+" = any("+mark(list)+")");return query;},
    or(text) {where.push("("+text.split(",").map(part=>{const [key,,value]=part.split(".");return key+"="+mark(value);}).join(" or ")+")");return query;},
    single:one,maybeSingle:one,then:(done,fail)=>run().then(done,fail)};
  return query;
}

if (!process.features.typescript) test("quatro salas esquecidas",{skip:"este Node não lê TypeScript"},()=>{});
else test("quem deixou quatro salas para trás consegue criar outra",async()=>{
  const db=new PGlite();await init(db);let handler;
  globalThis.__roomsClient=()=>({auth:{getUser:async()=>({data:{user:{id:ana}},error:null})},from:name=>table(db,name),rpc:async()=>({data:null,error:{message:"not here"}})});
  globalThis.Deno={env:{get:()=>"http://local"},serve:work=>{handler=work;}};
  register("data:text/javascript,"+encodeURIComponent('export async function resolve(name,context,next){if(name==="@supabase/supabase-js")return {url:"data:text/javascript,export const createClient=()=>globalThis.__roomsClient()",shortCircuit:true};return next(name,context);}'));
  await import("./supabase/functions/rooms/index.ts?open-rooms");
  try {
    const ask=async body=>{const answer=await handler(new Request("http://local/functions/v1/rooms",{method:"POST",headers:{authorization:"Bearer t","content-type":"application/json"},body:JSON.stringify(body)}));return {status:answer.status,body:await answer.json()};};
    const create=()=>ask({type:"create",speed:"rapid",side:"w"}),codes=[];
    for (let n=0;n<4;n++) {const made=await create();assert.equal(made.status,201,JSON.stringify(made));codes.push(made.body.code);}
    const full=await create();assert.deepEqual([full.status,full.body.error],[429,"Você já tem quatro salas abertas."]);
    await db.query("update public.private_rooms set created_at=now()-interval '2 days' where code=$1",[codes[0]]);
    assert.equal((await create()).status,201,"the forgotten one gave its place");
    const rows=(await db.query("select code,status from public.private_rooms")).rows;
    assert.equal(rows.find(row=>row.code===codes[0]).status,"over");assert.equal(rows.filter(row=>row.status==="waiting").length,4,"the others were not touched");
    assert.equal((await create()).status,429);
  } finally {await db.close();}
});
