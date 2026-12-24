// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Baixador dos pacotes no computador (desktop/packs.cjs), com um servidor daqui: pausa, continuação, SHA-256 e erros.
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{createHash,randomBytes}=require("node:crypto");
const {packStore,readList}=require("../desktop/packs.cjs"),root=path.resolve(__dirname,"..");
const ok=text=>console.log("ok "+text),sha=data=>createHash("sha256").update(data).digest("hex");
(async()=>{
  /* a lista: a mesma para a página, o Android, o computador e o site */
  const list=readList(fs.readFileSync(path.join(root,"app/core/packs-list.js"),"utf8"));
  for(const [id,pack] of Object.entries(list)){
    assert.match(id,/^[a-z0-9-]+$/);assert(!pack.site||/^[a-z0-9/-]+$/.test(pack.site));assert(pack.files.length);
    for(const [name,size,sum] of pack.files){assert.match(name,/^[A-Za-z0-9][\w.-]*$/);assert(Number.isSafeInteger(size)&&size>0&&size<2**31,"o GitHub aceita até 2 GB por arquivo");assert.match(sum,/^[0-9a-f]{64}$/);}
  }
  const java=fs.readFileSync(path.join(root,"android/java/br/com/lancecerto/app/AppPacks.java"),"utf8"),desk=fs.readFileSync(path.join(root,"desktop/packs.cjs"),"utf8");
  assert.equal(java.match(/RELEASES="([^"]+)"/)[1],desk.match(/RELEASES="([^"]+)"/)[1],"o mesmo endereço no Android e no computador");
  ok("lista dos pacotes");
  const big=randomBytes(900000),small=Buffer.from("fim"),mode={};let asked=[];
  const server=http.createServer((q,r)=>{
    const from=Number(/bytes=(\d+)-/.exec(q.headers.range||"")?.[1]||0);asked.push(from);
    if(mode.missing){r.writeHead(404).end();return;}
    let all=q.url.endsWith("/grande")?big:small;if(mode.bad){all=Buffer.from(all);all[0]^=1;}if(mode.long)all=Buffer.concat([all,small]);
    const part=mode.whole?all:all.subarray(from);r.writeHead(from&&!mode.whole?206:200,mode.long?{}:{"Content-Length":part.length});
    if(mode.cut)return r.write(part.subarray(0,mode.cut),()=>setTimeout(()=>r.destroy(),20));
    if(mode.slow){let at=0;const go=()=>{if(r.destroyed)return;if(at>=part.length)return r.end();r.write(part.subarray(at,at+=50000));setTimeout(go,10);};return go();}
    r.end(part);
  });
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"pacotes-")),base=`http://127.0.0.1:${server.address().port}/`;
  const packs={p:{files:[["grande",big.length,sha(big)],["pequeno",3,sha(small)]]}},store=packStore(dir,packs,{base,wait:1});
  const run=(until=()=>false)=>new Promise(done=>{const seen=[];store.start("p",(id,what,value)=>{seen.push(value);if(what!=="progress")done([what,value,seen]);else if(until(value))Promise.resolve(store.pause("p")).then(()=>done(["paused",value,seen]));});});
  try{
    assert.deepEqual(await store.state("p"),{ready:false,got:0,running:false});
    mode.slow=true;assert.equal((await run(value=>value>250000))[0],"paused");const kept=(await store.state("p")).got;assert(kept>=250000&&kept<big.length);assert.equal(await store.file("p","grande"),null);
    mode.slow=false;asked=[];mode.cut=200000;const end=await run();assert.equal(end[0],"done");assert.equal(asked[0],kept);assert(asked.length>3,"cortado várias vezes: "+asked);
    assert.deepEqual(await store.state("p"),{ready:true,got:big.length+3,running:false});assert(fs.readFileSync(await store.file("p","grande")).equals(big));assert.equal(await store.file("p","../p/grande"),null);assert.equal(await store.file("p","grande.parte"),null);
    ok("pausa e continua do mesmo ponto, mesmo com a internet caindo");
    mode.cut=0;asked=[];assert.equal((await run())[0],"done");assert.equal(asked.length,0,"pronto não baixa de novo");
    await store.erase("p");assert.equal((await store.state("p")).got,0);assert(!fs.existsSync(path.join(dir,"p")));
    mode.slow=true;await run(value=>value>250000);mode.slow=false;mode.whole=true;assert.equal((await run())[0],"done","servidor que não continua: começa de novo");await store.erase("p");mode.whole=false;
    for(const [key,want] of [["bad","damaged"],["long","damaged"],["missing","absent"]]){mode[key]=true;assert.deepEqual((await run()).slice(0,2),["error",want]);assert.equal((await store.state("p")).got,0,key);mode[key]=false;}
    server.closeAllConnections();await new Promise(done=>server.close(done));assert.deepEqual((await run()).slice(0,2),["error","network"]);
    ok("com defeito, não publicado e sem internet");
    console.log("Baixador dos pacotes: aprovado.");
  }finally{fs.rmSync(dir,{recursive:true,force:true});server.close();}
})().catch(error=>{console.error(error);process.exit(1);});
