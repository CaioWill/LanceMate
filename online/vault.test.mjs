// SPDX-License-Identifier: AGPL-3.0-only
/* The whole English in the account: the format, the way of writing and the proposed migration 053, in a local database with a small Storage. */
import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,init} from "./db-fixture.mjs";
import {openVault} from "./local-vault.mjs";
import {emptyFiles,handleSweep} from "./supabase/functions/rooms/vault-files.mjs";
import {readFile} from "node:fs/promises";

const need=createRequire(import.meta.url),Format=need("../app/core/vault-format.js"),{createVault,PILE}=need("../app/core/vault.js"),Merge=need("../app/core/english-merge.js");
const DAY=864e5,NOW=Date.UTC(2026,11,28,12),copy=value=>JSON.parse(JSON.stringify(value));
const chance=seed=>()=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0,(seed>>>0)/4294967296);
/* A student as the course keeps one: cards, sentences, 40 tries and 6 errors with their texts in each skill, and the last 300 answers. */
function student({words=120,sentences=200,skills=30,seed=1}={}) {
  const r=chance(seed),n=max=>Math.floor(r()*max),VOCABULARY="house water never because café não 😀 \"quoted\" l'été through yesterday".split(" "),text=()=>Array.from({length:3+n(6)},()=>VOCABULARY[n(VOCABULARY.length)]).join(" ");
  const id=i=>(i%3?"c"+(1+i%60)+".A":(1+i%9)+".E")+(1+Math.floor(i/60)),day=t=>new Date(t).toISOString().slice(0,10).replace(/-0/g,"-"),D={v:2,began:true,unit:"1",steps:{},quiz:{},cards:{},extra:{},short:{},ref:{},reports:[],M:{v:2,pts:{},done:{},log:[],hist:{},n:0,back:{},days:{}}};
  for (let i=0;i<words;i++) D.cards[(i%7?"":"m"+i+":")+"word"+i]={lv:n(6),due:NOW+n(30*DAY),n:1+n(20),err:n(5),run:n(6),last:NOW-n(200*DAY)};
  for (let i=0;i<sentences;i++) D.M.done[id(i)]={ok:r()>.1,ts:NOW-n(300*DAY),times:1+n(5)};
  for (let i=0;i<skills;i++) {
    const at=NOW-n(20*DAY),tr=Array.from({length:1+n(40)},(_,k)=>[at-(41-k)*DAY-n(1e6),n(3)]);
    D.M.pts["skill"+i]={opp:tr.length,err:n(6),days:[day(at-DAY),day(at)],step:n(5)-1,due:at+DAY*n(9),run:n(4),lesson:0,tr,ev:Array.from({length:n(7)},(_,k)=>({ts:at-(7-k)*DAY,id:id(n(sentences)),resp:text(),right:text()}))};
  }
  D.M.log=Array.from({length:Math.min(300,sentences)},(_,k)=>({id:id(n(sentences)),ok:r()>.3,state:"errada",resp:text(),right:text(),p:["skill"+n(skills)],ts:NOW-k*60000-n(50000)}));
  return Merge.full(Merge.merge(copy(D),copy(D),NOW));
}
/* A session of study: some cards, sentences and answers. */
function study(from,step,r=chance(step*7919)) {
  const D=copy(from),at=NOW+step*36e5,words=Object.keys(D.cards),ids=Object.keys(D.M.done),skills=Object.keys(D.M.pts);
  for (let i=0;i<12;i++) {
    const card=D.cards[words[Math.floor(r()*words.length)]];card.n++;card.last=at+i*1000;card.due=Math.max(card.due,card.last)+3*DAY;
    const id=ids[Math.floor(r()*ids.length)],skill=skills[Math.floor(r()*skills.length)];D.M.done[id]={ok:true,ts:at+i*1000,times:D.M.done[id].times+1};
    D.M.n++;D.M.pts[skill].opp++;D.M.pts[skill].tr=[...D.M.pts[skill].tr,[at+i*1000,1]].slice(-40);D.M.log=[{id,ok:true,state:"certa",resp:"answer "+step,right:"answer "+step,p:[skill],ts:at+i*1000},...D.M.log].slice(0,300);
  }
  D.cards["new"+step]={lv:1,due:at+DAY,n:1,err:0,run:1,last:at};return Merge.full(D);
}
async function open() {
  const db=new PGlite();await init(db);
  for (const name of ["032_english_progress","037_local_awards","047_study_days","048_sync_updates"]) await db.exec(await readFile(new URL("./supabase/optional/"+name+".sql",import.meta.url),"utf8"));
  const server=await openVault(db);
  const road=(id,cut={})=>{
    const ask=async(name,method,path,body)=>{
      if (cut.at===name&&!cut.after) {cut.at=null;throw new Error("fell before "+name);}
      const answer=await server.handle(method,path,id,body);
      if (cut.at===name) {cut.at=null;throw new Error("fell after "+name);}
      if (answer.status!==200) throw Object.assign(new Error(answer.value?.message??"refused"),{status:answer.status,code:answer.value?.code,gone:answer.value?.statusCode==="404"});
      return answer;
    };
    return {
      rpc:async(name,data)=>(await ask(name.replace("lance_vault_",""),"POST","/rest/v1/rpc/"+name,Buffer.from(JSON.stringify(data)))).value,
      upload:(path,bytes)=>ask("upload","POST","/storage/v1/object/progresso/"+path,Buffer.from(bytes)),
      download:async path=>new Uint8Array((await ask("download","GET","/storage/v1/object/authenticated/progresso/"+path)).file)
    };
  };
  const vault=(id,cut)=>createVault({area:"english",road:road(id,cut),content:Format});
  const rows=async(sql,values)=>(await db.query(sql,values)).rows,states=async()=>Object.fromEntries((await rows("select state||' '||kind k,count(*)::int n from lance_vault.file group by 1")).map(x=>[x.k,x.n]));
  return {db,server,road,vault,rows,states};
}
const sha=async bytes=>Buffer.from(await crypto.subtle.digest("SHA-256",bytes)).toString("hex");
const refused=(work,status,what)=>assert.rejects(work,error=>{assert.equal(error.status,status,what+": "+error.message);return true;});

test("The format gives back exactly what went in, whatever is inside",async()=>{
  for (let seed=1;seed<=25;seed++) {const x=student({seed,words:seed*20,sentences:seed*30,skills:seed*3});assert.deepEqual(await Format.decode(await Format.encode(x)),x);}
  // What the course may get one day, or a strange value: nothing is lost or changed.
  const x=student({});x.future={a:[1,null,true,-0.5,"x\u0000y"]};x.cards.house={lv:1.5,due:-3,odd:"yes"};x.cards.constructor={lv:1,due:2,n:3,err:0,last:4};x.M.done["not an id"]={ok:"maybe"};x.M.done["c1.A01"]={ok:true,ts:9007199254740991,times:1};x.M.done["c1.A1"]={ok:true,ts:0,times:0};x.M.log.push({});x.M.pts.skill0.ev.push({resp:"\ud800"});x.M.pts["é"]={};x.M.log.push({id:"c1.A1",ok:true,resp:"\ufeffwith a mark",right:"half \udc00",ts:5});x.cards.least={lv:1,due:-9007199254740991,n:3,err:0,last:4};
  const back=await Format.decode(await Format.encode(copy(x)));assert.deepEqual(back,copy(x));assert.equal(Object.getPrototypeOf(back.cards),Object.prototype);
  for (const small of [{v:2},{v:2,cards:{},M:{done:{},pts:{},log:[]}}]) assert.deepEqual(await Format.decode(await Format.encode(small)),small);
});
test("A damaged or newer file is refused, and never read by half",async()=>{
  const bytes=await Format.encode(student({}));
  for (const at of [0,1,4,20,bytes.length>>1,bytes.length-1]) {const bad=bytes.slice();bad[at]^=255;await assert.rejects(Format.decode(bad));}
  await assert.rejects(Format.decode(bytes.slice(0,-5)));await assert.rejects(Format.decode(new Uint8Array()));
});
test("A count made up to fill the memory is refused before anything is made",async()=>{
  const {gzipSync}=await import("node:zlib"),int=n=>{const out=[];let x=n*2;do{const low=x%128;x=Math.floor(x/128);out.push(x?low|128:low);}while(x);return out;};
  const good=Buffer.from(await Format.encode(student({}))),open=Buffer.concat([Buffer.from(int(2000000)),Buffer.alloc(300000)]),file=Buffer.concat([good.subarray(0,4),gzipSync(open)]);
  await assert.rejects(Format.decode(file),error=>error.vault==="damaged");
});
test("A change says only what is there now, and putting it in place makes the whole",()=>{
  let before=student({});
  for (let step=1;step<=30;step++) {
    const now=study(before,step);if (step%5===0) {delete now.cards[Object.keys(now.cards)[step]];delete now.M.done[Object.keys(now.M.done)[step]];now.M["new"+step]=step;}
    if (step===7) delete now.M.new5;if (step===12) now.M.log=now.M.log.slice(0,40);if (step===13) now.M.log=[];
    const was=copy(before),delta=Format.changes(before,now);assert.deepEqual(copy(Format.apply(before,copy(delta))),copy(now),"step "+step);assert.deepEqual(before,was,"it changed what it received");
    if (step<12) assert(JSON.stringify(delta).length<JSON.stringify(now).length/3);before=now;
  }
});
test("Two devices, session after session: the other always gets the same, and a new one too",async()=>{
  const o=await open();try {
    const v=o.vault(ana);let one=await v.write(student({}),null),two=await v.read();two={...two,copy:two.progress};assert.deepEqual(two.copy,one.copy);
    let bases=0;for (let step=1;step<=PILE*2+5;step++) {
      const [me,it]=step%2?[one,two]:[two,one];Object.assign(me,await v.write(study(me.copy,step),me));bases+=me.pile.deltas===0;
      const got=await v.read(it);assert.deepEqual(got.progress,me.copy);Object.assign(it,got,{copy:got.progress});
    }
    assert(bases>=2,"the changes were never put together");assert.deepEqual((await v.read()).progress,one.copy);
    // A device that slept through all of it.
    assert.deepEqual((await v.read({revision:1,copy:student({})})).progress,one.copy);
    const s=await o.states();assert.equal(s["live base"],1);assert.equal(s["reserve base"],1);assert(!s["ticket base"]&&!s["ticket delta"]);
  } finally {await o.db.close();}
});
test("Two at the same time: one goes in, the other is refused, joins and writes",async()=>{
  const o=await open();try {
    const v=o.vault(ana),first=await v.write(student({}),null),a=study(first.copy,1),b=study(first.copy,2),r=await Promise.allSettled([v.write(a,first),v.write(b,{...first})]);
    assert.deepEqual(r.map(x=>x.status).sort(),["fulfilled","rejected"]);assert.equal(r.find(x=>x.reason).reason.status,409);
    const mine=r[0].reason?a:b,got=await v.read(first),both=Merge.full(Merge.merge(copy(mine),copy(got.progress),NOW+9*DAY));await v.write(both,{...got,copy:got.progress});
    const end=(await v.read()).progress;for (const x of [a,b]) for (const id in x.M.done) assert(end.M.done[id].ts>=x.M.done[id].ts);assert(end.cards.new1&&end.cards.new2);
  } finally {await o.db.close();}
});
test("A fall at any point leaves nothing half done, and trying again counts nothing twice",async()=>{
  const o=await open();try {
    let now=await o.vault(ana).write(student({}),null),step=0;
    for (const at of ["ticket","upload","commit"]) for (const after of [false,true]) for (const heavy of [false,true]) {
      if (heavy) now={...now,pile:{...now.pile,heal:true}};
      const next=study(now.copy,++step);await assert.rejects(o.vault(ana,{at,after}).write(next,now),/fell/);
      const got=await o.vault(ana).read(now),there=at==="commit"&&after;assert.deepEqual(got.progress,there?next:now.copy);
      const all=Merge.full(Merge.merge(copy(next),copy(got.progress),NOW+9*DAY));assert.deepEqual(all,next,"it counted twice");
      now=there?{...got,copy:got.progress}:await o.vault(ana).write(next,{...got,copy:got.progress});assert.deepEqual((await o.vault(ana).read()).progress,next);
      await o.db.exec("update lance_vault.file set until=now()-interval '1 day' where state='ticket'");
    }
  } finally {await o.db.close();}
});
test("A damaged file is made again from the reserve",async()=>{
  const o=await open();try {
    const v=o.vault(ana);let now=await v.write(student({}),null),step=0;const one=async()=>{now=await v.write(study(now.copy,++step),now);};
    do await one(); while (now.pile.deltas);for (let i=0;i<3;i++) await one();
    const path=async kind=>(await o.rows("select path from lance_vault.file where state='live' and kind=$1 and revision>$2 order by revision",[kind,step-1]))[0]?.path??(await o.rows("select path from lance_vault.file where state='live' and kind=$1",[kind]))[0].path;
    const harm=(name,how)=>o.server.bytes.set(name,how(Buffer.from(o.server.bytes.get(name))));
    harm(await path("base"),b=>{b[b.length>>1]^=255;return b;});const healed=await v.read();assert.deepEqual(healed.progress,now.copy);assert.equal(healed.pile.heal,true);
    now=await v.write(healed.progress,{...healed,copy:healed.progress});const good=await v.read();assert.deepEqual(good.progress,now.copy);assert.equal(good.pile.heal,false);
    // Without a file at all, and with the reserve gone: it says so, and does not invent an empty progress.
    await o.db.exec("update lance_vault.file set state='trash',until=now()-interval '1 day' where state='reserve'");harm(await path("base"),b=>b.subarray(0,9));await assert.rejects(v.read(),error=>error.vault==="damaged");
  } finally {await o.db.close();}
});
test("A change that is lost comes back: who mends sends only the base, and the device that made it joins again",async()=>{
  for (const how of ["harmed","gone"]) {
    const o=await open();try {
      const v=o.vault(ana),first=await v.write(student({}),null),a=await v.write(study(first.copy,1),first),only=Object.keys(a.copy.cards).find(k=>k==="new1");assert(only);
      const [{path}]=await o.rows("select path from lance_vault.file where kind='delta' and state='live'");
      if (how==="gone") {o.server.bytes.delete(path);await o.db.query("delete from storage.objects where name=$1",[path]);} else o.server.bytes.get(path)[30]^=255;
      const c=await v.read();assert.equal(c.pile.heal,true);assert(!c.progress.cards.new1);const mended=await v.write(study(c.progress,2),{...c,copy:c.progress});
      // The first device: what the account has is without its card, and it can see that.
      const seen=await v.read(a);assert.equal(seen.revision,mended.revision);assert.deepEqual(seen.progress,mended.copy);assert(!seen.progress.cards.new1);
      const all=Merge.full(Merge.merge(copy(a.copy),copy(seen.progress),NOW+9*DAY));await v.write(all,{...seen,copy:seen.progress});const end=(await v.read()).progress;assert(end.cards.new1&&end.cards.new2);
    } finally {await o.db.close();}
  }
});
test("Nothing is brought twice or in vain",async()=>{
  const o=await open();try {
    let now=await o.vault(ana).write(student({}),null);const early=now;let middle=null;for (let step=1;step<=PILE+6;step++) {now=await o.vault(ana).write(study(now.copy,step),now);if (step===PILE-2) middle=now;}
    const counted=async mine=>{const road=o.road(ana),got=[];const r=await createVault({area:"english",content:Format,road:{...road,download:path=>{got.push(path);return road.download(path);}}}).read(mine);assert.deepEqual(r.progress,now.copy);assert.equal(new Set(got).size,got.length,"the same file twice");return got.length;};
    const fresh=await counted(null);assert(fresh<=PILE);assert(await counted(middle)<=8);assert.equal(await counted(now),0);assert(await counted(early)<=fresh,"an old device brought more than a new one");
  } finally {await o.db.close();}
});
test("The licence: of this account, once, in time, with the size and in its own area",async()=>{
  const o=await open();try {
    const mine=o.road(ana),hers=o.road(bia),bytes=Buffer.from(await Format.encode(student({}))),sum=await sha(bytes),ticket=(road,more={})=>road.rpc("lance_vault_ticket",{area:"english",kind:"base",format:1,bytes:bytes.length,sha256:sum,...more}),commit=(road,paths,expected=0,area="english")=>road.rpc("lance_vault_commit",{area,expected,paths});
    const path=await ticket(mine);assert.match(path,new RegExp("^"+ana+"/english/[0-9a-f-]{36}$"));
    await refused(commit(mine,[path]),400,"without the file");await refused(hers.upload(path,bytes),403,"another account");await refused(mine.upload(ana+"/english/"+crypto.randomUUID(),bytes),403,"without a licence");await refused(o.road(null).upload(path,bytes),403,"without an account");
    await mine.upload(path,bytes);await refused(mine.upload(path,bytes),400,"twice the same file");await refused(hers.download(path),400,"reading of another");await refused(commit(hers,[path]),400,"commit of another");await refused(commit(mine,[path],0,"chess"),400,"another area");await refused(commit(mine,[path],3),409,"another revision");
    assert.equal((await commit(mine,[path])).revision,1);await refused(commit(mine,[path],1),400,"twice the same licence");
    for (const how of ["update storage.objects set name='x'","delete from storage.objects"]) assert.equal((await o.db.transaction(async tx=>{await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[ana]);await tx.exec("set local role authenticated");return tx.query(how);})).affectedRows,0,"changed or erased by the app");
    const late=await ticket(mine);await mine.upload(late,bytes);await o.db.exec("update lance_vault.file set until=now()-interval '1 second' where state='ticket'");await refused(commit(mine,[late],1),400,"late");
    const other=await ticket(mine,{bytes:bytes.length-1});await refused(mine.upload(other,bytes),403,"another size");await refused(commit(mine,[other],1),400,"without the file, after another size");
    await mine.upload(other,bytes.subarray(1));await o.db.query("update storage.objects set metadata='{}' where name=$1",[other]);await refused(commit(mine,[other],1),400,"the Storage did not say the size");
    const wrong=await ticket(mine,{sha256:"0".repeat(64)});await mine.upload(wrong,bytes);assert.equal((await commit(mine,[wrong],1)).revision,2);assert.equal((await o.vault(ana).read()).pile.heal,true,"another sum: the one before it comes from the reserve, and it asks to be made again");
    for (const bad of [{bytes:0},{bytes:4000001},{sha256:"x"},{area:"other"},{kind:"other"},{format:0}]) await refused(ticket(mine,bad),400,JSON.stringify(bad));
    await refused(commit(o.road(bia),[]),400,"nothing");await refused(ticket(hers,{kind:"delta"}).then(async p=>{await hers.upload(p,bytes);return commit(hers,[p]);}),400,"a change without a base");
  } finally {await o.db.close();}
});
test("Limits: licences waiting, the account and the whole server; what is there goes on being read",async()=>{
  const o=await open();try {
    const v=o.vault(ana),first=await v.write(student({}),null),ask=(bytes=1000)=>o.road(ana).rpc("lance_vault_ticket",{area:"english",kind:"base",format:1,bytes,sha256:"0".repeat(64)});
    for (let i=0;i<12;i++) await ask();await refused(ask(),429,"one licence too many");await o.db.exec("update lance_vault.file set until=now()-interval '1 second' where state='ticket'");await ask();
    // One byte in the licence and 4 MB in the file: it does not enter.
    await o.db.exec("update lance_vault.file set state='trash' where state='ticket'");
    const tiny=await ask(1);await refused(o.road(ana).upload(tiny,Buffer.alloc(3999999)),403,"hidden file");assert.equal((await o.rows("select count(*)::int n from storage.objects where name=$1",[tiny]))[0].n,0);
    // And if one ever did, what counts for the account is the size that the Storage saw.
    const two=[tiny,await ask(1)];for (const name of two) {await o.road(ana).upload(name,Buffer.alloc(1));await o.db.query("update storage.objects set metadata='{\"size\":3999999}' where name=$1",[name]);}
    await refused(ask(1000),413,"hidden files");await o.db.exec("update storage.objects set metadata='{\"size\":1}' where metadata->>'size'='3999999'");
    await o.db.exec("update lance_vault.rules set account_max=used+500");await refused(ask(),413,"account");
    await o.db.exec("update lance_vault.rules set account_max=8000000,total_max=used+500");await refused(ask(),402,"server");assert.deepEqual((await v.read()).progress,first.copy);
    const [{used,sum}]=await o.rows("select r.used::int,(select sum(bytes)::int from lance_vault.file) sum from lance_vault.rules r");assert.equal(used,sum);
  } finally {await o.db.close();}
});
test("The cleaning takes what no longer counts and nothing else; the account that leaves takes its files",async()=>{
  const o=await open();try {
    const admin={rpc:async(name,args)=>{try {const keys=Object.keys(args),set=name==="lance_vault_sweep",{rows}=await o.db.query("select "+(set?"x v from ":"")+"public."+name+"("+keys.map((k,i)=>k+"=>$"+(i+1)).join(",")+")"+(set?" x":" v"),Object.values(args));return {data:set?rows.map(x=>x.v):rows[0].v,error:null};} catch (error) {return {data:null,error};}},
      storage:{from:bucket=>({remove:async paths=>{assert.equal(bucket,"progresso");for (const path of paths) {o.server.bytes.delete(path);await o.db.query("delete from storage.objects where name=$1",[path]);}return {error:null};}})}};
    const v=o.vault(ana),w=o.vault(bia);let now=await v.write(student({}),null);const hers=await w.write(student({seed:9}),null);
    for (let step=1;step<=PILE*3;step++) now=await v.write(study(now.copy,step),now);
    assert.equal(await emptyFiles(admin),0,"nothing was due yet");await o.db.exec("update lance_vault.file set until=until-interval '1 hour' where state='trash'");
    const gone=await emptyFiles(admin);assert(gone>20);assert(!(await o.states())["trash base"]);assert((await o.states())["reserve base"]);assert.deepEqual((await v.read()).progress,now.copy);
    // A file that arrived after its line was gone.
    await o.db.query("insert into storage.objects values('progresso','lost','{}',now()-interval '3 hours')");assert.equal(await emptyFiles(admin),1);
    const [{sweep_key:key}]=await o.rows("select sweep_key from lance_vault.rules");for (const bad of [null,"","x",crypto.randomUUID()]) assert.equal((await handleSweep(admin,bad)).status,403);assert.deepEqual(await handleSweep(admin,key),{status:200,data:{gone:0}});
    // The deletion took the files and then stopped: the account stays, and the device that is up to date sends everything again, not only the change.
    await emptyFiles(admin,ana);const after=await v.write(study(now.copy,500),now);assert.deepEqual((await v.read()).progress,after.copy);
    await emptyFiles(admin,ana);await o.db.query("delete from auth.users where id=$1",[ana]);assert.equal((await o.rows("select 1 from storage.objects where name like $1",[ana+"%"])).length,0);assert.deepEqual((await w.read()).progress,hers.copy);
    // The Storage was out when the account left: the lines wait, without an owner, for the next hour.
    await o.db.query("delete from auth.users where id=$1",[bia]);assert.equal(await emptyFiles(admin),1);assert.equal(o.server.bytes.size,0);assert.equal((await o.rows("select used::int from lance_vault.rules"))[0].used,0);
    assert.equal(await emptyFiles({rpc:async()=>({data:null,error:{code:"PGRST202"}})}),null,"a server without the vault");
  } finally {await o.db.close();}
});
test("Taking the copy out of the account, and the undo of the migration",async()=>{
  const o=await open();try {
    const v=o.vault(ana),now=await v.write(student({}),null),clear=expected=>o.road(ana).rpc("lance_vault_clear",{area:"english",expected});
    await refused(clear(0),409,"another revision");assert.equal((await clear(1)).revision,2);const empty=await v.read(now);assert.equal(empty.progress,null);assert.equal(empty.revision,2);
    assert.equal((await v.write(now.copy,{...empty,copy:null})).revision,3);assert.deepEqual((await v.read()).progress,now.copy);
    assert.equal((await o.rows("select vault from public.sync_updates where player_id=$1",[ana]))[0].vault,3);
    const down=await readFile(new URL("./supabase/optional/053_vault.down.sql",import.meta.url),"utf8");await assert.rejects(o.db.exec(down),/Ainda há arquivos/);await o.db.exec("rollback");
    await o.db.exec("delete from storage.objects");await o.db.exec(down);assert.equal((await o.rows("select 1 from pg_proc where proname like 'lance_vault%'")).length,0);
  } finally {await o.db.close();}
});
