/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,cacheHistoryPartDigests,init} from "./db-fixture.mjs";

test("Account snapshots isolate users, reject stale writes, apply partial changes and enforce size",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    const sync=async (id,type,revision=null,changes=null)=>(await db.query(
      "select public.lance_sync($1,$2,$3,$4) as value",[id,type,revision,changes])).rows[0].value;
    assert.deepEqual(await sync(ana,"syncRead"),{revision:0,updated_at:null,payload:{}});
    const settings={settings:{lcPrefs:{botName:"Teste"},lcv:0}};
    assert.equal((await sync(ana,"syncWrite",0,settings)).revision,1);
    assert.equal((await sync(bia,"syncRead")).revision,0);
    assert.match((await sync(ana,"syncWrite",0,settings)).error,/outro dispositivo/);
    const history={history:{lch:[]}};
    assert.deepEqual((await sync(ana,"syncWrite",1,history)).payload,{...settings,...history});
    assert.match((await sync(ana,"syncWrite",2,{settings:{session:"token"}})).error,/Categorias/);
    assert.match((await sync(ana,"syncWrite",2,{history:"dados"})).error,/Categorias/);
    assert.match((await sync(ana,"syncWrite",2,{notebook:{lcNotebook:{}}})).error,/Categorias/);
    const large={training:{lc:null,lcr:null,lcPuzzles:null,lcRepertoire:null,lcLibrary:{data:"ü".repeat(270000)}}};
    assert.match((await sync(ana,"syncWrite",2,large)).error,/512 KiB/);
    assert.equal((await sync(ana,"syncRead")).revision,2);
    const notebook={notebook:{lcNotebook:[{title:"Estudo"}]}};
    assert.deepEqual((await sync(ana,"syncWrite",2,notebook)).payload,{...settings,...history,...notebook});
    assert.deepEqual((await sync(bia,"syncRead")).payload,{});
    assert.equal((await sync(ana,"syncDelete",3)).revision,4);
    assert.deepEqual((await sync(ana,"syncRead")).payload,{});
    assert.match((await sync(ana,"syncWrite",2,settings)).error,/outro dispositivo/);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>db.query("select * from public.account_sync"),/permission denied/);
    await assert.rejects(()=>sync(ana,"syncRead"),/permission denied/);
  } finally {await db.close();}
});

test("History deltas preserve order and account isolation with a shared revision",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    const sync=async (id,type,revision=null,changes=null)=>(await db.query(
      "select public.lance_sync($1,$2,$3,$4) as value",[id,type,revision,changes])).rows[0].value;
    const delta=async (id,revision,change,changes={})=>(await db.query(
      "select public.lance_sync_history_delta($1,$2,$3,$4) as value",[id,revision,change,changes])).rows[0].value;
    const games=[{mv:["e4"],notes:{0:"Primeira ♟"}},{mv:["d4"]},{mv:["e4"]}];
    const settings={settings:{lcPrefs:{botName:"Teste"},lcv:0}};
    await sync(ana,"syncWrite",0,{history:{lch:games}});
    await sync(bia,"syncWrite",0,{history:{lch:[{mv:["c4"]}]}});
    const changed={start:1,remove:1,insert:[{mv:["Nf3"]},{mv:["c4"]}]};
    const receipt=await delta(ana,1,changed,settings);
    assert.equal(receipt.revision,2);
    assert.equal(Object.hasOwn(receipt,"payload"),false);
    const expected=[games[0],...changed.insert,games[2]];
    assert.deepEqual((await sync(ana,"syncRead")).payload,{...settings,history:{lch:expected}});
    assert.deepEqual((await sync(bia,"syncRead")).payload,{history:{lch:[{mv:["c4"]}]}});
    assert.match((await delta(ana,1,changed)).error,/outro dispositivo/);
    assert.match((await sync(ana,"syncWrite",1,settings)).error,/outro dispositivo/);
    for (const patch of [{...changed,start:12},{...changed,remove:-1},{...changed,start:1.5},{...changed,insert:[null]}]) {
      assert.match((await delta(ana,2,patch)).error,/Alteração de histórico inválida/);
    }
    assert.match((await delta(ana,2,changed,{history:{lch:[]}})).error,/Alteração de histórico inválida/);
    assert.equal((await delta(ana,2,{start:1,remove:1,insert:[expected[1]]})).revision,2);
    const smallEnough={mv:["d4"],notes:{0:"á".repeat(140000)}};
    assert.equal((await delta(ana,2,{start:0,remove:0,insert:[smallEnough]})).revision,3);
    assert.match((await delta(ana,3,{start:0,remove:0,insert:[smallEnough]})).error,/512 KiB/);
    assert.equal((await sync(ana,"syncRead")).revision,3);
    assert.equal((await sync(ana,"syncDelete",3)).revision,4);
    assert.match((await delta(ana,4,changed)).error,/outro dispositivo/);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>delta(bia,1,changed),/permission denied/);
  } finally {await db.close();}
});

test("Conditional reads return only the latest applicable patch and clear it on replacement or deletion",async()=>{
  const db=new PGlite();
  try {
    await init(db);
    await db.exec("set role service_role");
    const value=async (query,args)=>(await db.query(query,args)).rows[0].value;
    const read=(actor,known)=>value("select public.lance_sync_read_since($1,$2) as value",[actor,known]);
    const write=(actor,type,revision,changes)=>value("select public.lance_sync($1,$2,$3,$4) as value",
      [actor,type,revision,changes??null]);
    const record=(actor,revision,delta,changes={})=>value("select public.lance_sync_write_recorded($1,$2,$3,$4) as value",
      [actor,revision,delta,changes]);
    const games=[{mv:["d4"],notes:{0:"♟".repeat(200)}}];
    const change={start:0,remove:0,insert:[{mv:["c4"]}]};
    const settings={settings:{lcPrefs:{botName:"Alterado"},lcv:0}};
    assert.deepEqual(await read(bia,0),{revision:0,updated_at:null,unchanged:true});
    await write(ana,"syncWrite",0,{history:{lch:games}});
    assert.equal((await record(ana,1,change,settings)).revision,2);
    assert.deepEqual((await read(ana,1)).patch,{base:1,history:change,changes:settings});
    assert.equal((await read(ana,2)).unchanged,true);
    assert.deepEqual((await read(ana,0)).payload,{...settings,history:{lch:[...change.insert,...games]}});
    assert.deepEqual((await read(bia,1)).payload,{});
    assert.match((await record(ana,1,change)).error,/outro dispositivo/);
    assert.deepEqual((await read(ana,1)).patch.history,change);
    const settingsLater={settings:{lcPrefs:{botName:"Outro"},lcv:0}};
    assert.equal((await write(ana,"syncWrite",2,settingsLater)).revision,3);
    assert.equal(Object.hasOwn(await read(ana,2),"patch"),false);
    const large={start:0,remove:0,insert:[{mv:["e4"],notes:{0:"a".repeat(17000)}}]};
    assert.equal((await record(ana,3,large)).revision,4);
    assert.equal(Object.hasOwn(await read(ana,3),"patch"),false);
    assert.equal((await record(ana,4,change)).revision,5);
    assert.deepEqual((await read(ana,4)).patch.history,change);
    assert.equal((await write(ana,"syncDelete",5)).revision,6);
    assert.deepEqual((await read(ana,4)).payload,{});
    assert.equal((await db.query("select count(*)::int as count from public.account_sync_delta")).rows[0].count,0);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>read(ana,1),/permission denied/);
  } finally {await db.close();}
});

test("Segmented history activates atomically, respects revisions and keeps old clients safe",async()=>{
  const db=new PGlite();
  const upload="a0000000-0000-4000-8000-000000000010";
  const other="a0000000-0000-4000-8000-000000000011";
  try {
    await init(db);
    await db.exec("set role service_role");
    const value=async (query,args)=>(await db.query(query,args)).rows[0].value;
    const sync=(actor,command,expected,changes=null)=>value("select public.lance_sync($1,$2,$3,$4) as value",
      [actor,command,expected,changes]);
    const segment=(actor,command,expected,{id=upload,part=null,parts=null,count=null,games=null}={})=>
      value("select public.lance_sync_history_segment($1,$2,$3,$4,$5,$6,$7,$8) as value",
        [actor,command,expected,id,part,parts,count,games]);
    const previous={history:{lch:[{mv:["e4"]}]}};
    const settings={settings:{lcPrefs:{botName:"Teste"},lcv:0}};
    await sync(ana,"syncWrite",0,{...previous,...settings});
    const parts=Array.from({length:8},(_,index)=>Array.from({length:100},(_,i)=>({
      d:"Partida "+(index*100+i),mv:["c4","e5"],notes:{0:"♟".repeat(400)+i}
    })));
    assert(Buffer.byteLength(JSON.stringify(parts))>512*1024);
    assert.equal((await segment(ana,"syncHistoryBegin",1,{parts:8,count:800})).upload,upload);
    assert.equal((await segment(ana,"syncHistoryBegin",1,{parts:8,count:800})).upload,upload);
    assert.match((await segment(ana,"syncHistoryBegin",1,{id:other,parts:8,count:800})).error,/andamento/);
    assert.match((await segment(bia,"syncHistoryPut",0,{part:0,games:parts[0]})).error,/expirou/);
    assert.equal((await segment(ana,"syncHistoryPut",1,{part:0,games:parts[0]})).part,0);
    assert.equal((await segment(ana,"syncHistoryPut",1,{part:0,games:parts[0]})).part,0);
    assert.match((await segment(ana,"syncHistoryPut",1,{part:0,games:[{mv:["d4"]}]})).error,/inválida/);
    assert.match((await segment(ana,"syncHistoryPut",1,{part:8,games:parts[0]})).error,/inválida/);
    assert.match((await segment(ana,"syncHistoryCommit",1)).error,/incompleto/);
    assert.deepEqual((await sync(ana,"syncRead",null)).payload,{...previous,...settings});
    for (const [part,games] of parts.entries()) {
      assert.equal((await segment(ana,"syncHistoryPut",1,{part,games})).part,part);
    }
    assert.equal((await segment(ana,"syncHistoryCommit",1)).revision,2);
    assert.deepEqual((await sync(ana,"syncRead",null)).payload,
      {...settings,history:{lch:{segmented:1,snapshot:upload,parts:8,games:800}}});
    assert.match((await sync(ana,"syncWrite",2,previous)).error,/versão com suporte/);
    assert.match((await segment(bia,"syncHistoryPart",0,{id:null,part:0})).error,/inválida/);
    for (const [part,games] of parts.entries()) {
      assert.deepEqual(await segment(ana,"syncHistoryPart",2,{id:null,part}),{revision:2,part,games});
    }
    assert.equal((await segment(ana,"syncHistoryBegin",2,{id:other,parts:1,count:1})).upload,other);
    assert.equal((await segment(ana,"syncHistoryAbort",null,{id:other})).aborted,true);
    assert.equal((await sync(ana,"syncRead",null)).revision,2);
    const nextSettings={settings:{lcPrefs:{botName:"Outro"},lcv:0}};
    assert.equal((await segment(ana,"syncHistoryBegin",2,{id:other,parts:1,count:1})).upload,other);
    assert.equal((await sync(ana,"syncWrite",2,nextSettings)).revision,3);
    assert.match((await segment(ana,"syncHistoryCommit",2,{id:other})).error,/outro dispositivo/);
    assert.match((await segment(ana,"syncHistoryPart",2,{id:null,part:0})).error,/outro dispositivo/);
    assert.equal((await segment(ana,"syncHistoryPart",3,{id:null,part:0})).games.length,100);
    assert.deepEqual((await sync(ana,"syncDelete",3)).payload,{});
    assert.equal((await db.query("select count(*)::int as count from public.account_history_part")).rows[0].count,0);
    assert.equal((await db.query("select count(*)::int as count from public.account_history_snapshot")).rows[0].count,0);
    await db.exec("reset role; set role authenticated");
    await assert.rejects(()=>segment(ana,"syncHistoryPart",4,{id:null,part:0}),/permission denied/);
  } finally {await db.close();}
});

test("The shared budget counts live and pending parts and pruning keeps active snapshots",async()=>{
  const db=new PGlite();
  const active="a0000000-0000-4000-8000-000000000021";
  const pending="a0000000-0000-4000-8000-000000000022";
  const items=[{mv:["e4"],notes:{0:"a".repeat(100)}}];
  try {
    await init(db);
    const value=async (query,args)=>(await db.query(query,args)).rows[0].value;
    const segment=(actor,command,revision,id,partData=null)=>value(
      "select public.lance_sync_history_segment($1,$2,$3,$4,0,1,1,$5) as value",
      [actor,command,revision,id,partData]);
    const budget=()=>value("select used_bytes::int as value from public.account_history_budget");
    await segment(ana,"syncHistoryBegin",0,active);
    await segment(ana,"syncHistoryPut",0,active,items);
    await segment(ana,"syncHistoryCommit",0,active);
    const occupied=await budget();
    assert(occupied>100);
    await db.exec("update public.account_history_budget set limit_bytes=used_bytes*2-1");
    await segment(bia,"syncHistoryBegin",0,pending);
    await assert.rejects(()=>segment(bia,"syncHistoryPut",0,pending,items),/capacidade compartilhada/);
    assert.equal(await budget(),occupied);
    await db.exec("update public.account_history_budget set limit_bytes=used_bytes*2");
    await segment(bia,"syncHistoryPut",0,pending,items);
    assert.equal(await budget(),occupied*2);
    await db.exec("update public.account_history_snapshot set expires_at=now()-interval '1 second'");
    assert.equal(await value("select public.lance_prune_expired_history() as value"),1);
    assert.equal(await value("select public.lance_prune_expired_history() as value"),0);
    assert.equal(await budget(),occupied);
    assert.deepEqual((await segment(ana,"syncHistoryPart",1,null)).games,items);
    await db.exec("set role authenticated");
    await assert.rejects(()=>value("select public.lance_prune_expired_history() as value"),/permission denied/);
    await db.exec("reset role; set role service_role");
    await value("select public.lance_sync($1,'syncDelete',1,null) as value",[ana]);
    await db.exec("reset role");
    assert.equal(await budget(),0);
  } finally {await db.close();}
});

test("Segment reuse moves only owned parts, rolls back an incomplete commit and does not double charge",async()=>{
  const db=new PGlite();
  const first="a0000000-0000-4000-8000-000000000031";
  const next="a0000000-0000-4000-8000-000000000032";
  const games=[{mv:["e4"],notes:{0:"♟"}}];
  try {
    await init(db,{cacheHistoryDigests:false});
    const value=async (query,args)=>(await db.query(query,args)).rows[0].value;
    const segment=(actor,command,revision,id,part,parts,count,items)=>value(
      "select public.lance_sync_history_segment($1,$2,$3,$4,$5,$6,$7,$8) as value",
      [actor,command,revision,id,part,parts,count,items]);
    const reuse=(actor,revision,id,parts)=>value("select public.lance_sync_history_reuse($1,$2,$3,$4,$5) as value",
      [actor,revision,id,parts,{}]);
    const budget=()=>value("select used_bytes::int as value from public.account_history_budget");
    await db.exec("set role service_role");
    await segment(ana,"syncHistoryBegin",0,first,null,2,2,null);
    await segment(ana,"syncHistoryPut",0,first,0,null,null,games);
    await segment(ana,"syncHistoryPut",0,first,1,null,null,games);
    await segment(ana,"syncHistoryCommit",0,first,null,null,null,null);
    await db.exec("reset role");
    await cacheHistoryPartDigests(db);
    const countDigests=()=>value("select count(digest)::int as value from public.account_history_part");
    assert.equal(await countDigests(),0);
    await db.exec("set role service_role");
    assert.match((await reuse(ana,0,null,null)).error,/outro dispositivo/);
    assert.match((await reuse(bia,1,null,null)).error,/outro dispositivo/);
    assert.equal(await countDigests(),0);
    const plan=await reuse(ana,1,null,null);
    assert.deepEqual(plan.parts.map(part=>part.games),[1,1]);
    const digest=createHash("sha256").update('[{"mv":["e4"],"notes":{"0":"♟"}}]').digest("hex");
    assert.deepEqual(plan.parts.map(part=>part.digest),[digest,digest]);
    assert.equal(await countDigests(),2);
    assert.deepEqual(await reuse(ana,1,null,null),plan);
    await segment(ana,"syncHistoryBegin",1,next,null,3,3,null);
    assert.match((await reuse(ana,1,next,[{from:0,to:1},{from:0,to:2}])).error,/inválida/);
    assert.match((await reuse(ana,1,next,[{from:0,to:1},{from:1,to:2}])).error,/incompleto/);
    assert.deepEqual((await segment(ana,"syncHistoryPart",1,null,1,null,null,null)).games,games);
    await segment(ana,"syncHistoryPut",1,next,0,null,null,[{mv:["d4"]}]);
    assert.equal(await countDigests(),3);
    await db.exec("reset role");
    const baseline=await budget();
    await db.exec("update public.account_history_budget set limit_bytes=used_bytes; set role service_role");
    assert.equal((await reuse(ana,1,next,[{from:0,to:1},{from:1,to:2}])).revision,2);
    assert.deepEqual((await segment(ana,"syncHistoryPart",2,null,1,null,null,null)).games,games);
    assert.deepEqual((await reuse(ana,2,null,null)).parts.slice(1).map(part=>part.digest),[digest,digest]);
    assert.match((await reuse(ana,1,next,[{from:0,to:0}])).error,/outro dispositivo/);
    await db.exec("reset role");
    assert.equal(await budget(),baseline);
    await db.exec("set role authenticated");
    await assert.rejects(()=>reuse(ana,2,null,null),/permission denied/);
  } finally {await db.close();}
});
