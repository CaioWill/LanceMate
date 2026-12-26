// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Baixador dos pacotes no navegador: pausa, continua depois de fechar o app, confere o SHA-256 e diz o que deu errado. E a conversa com o Android.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{createHash,randomBytes}=require("node:crypto");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",ok=text=>console.log("ok "+text),sha=data=>createHash("sha256").update(data).digest("hex");
const big=randomBytes(5*(1<<20)+1234),small=Buffer.from("fim");
const LIST={"fala-en-1":{site:"fala/en-1",files:[["model.int8.onnx",big.length,sha(big)],["tokens.txt",3,sha(small)]]},"so-app":{files:[["x",3,sha(small)]]}};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const start=async init=>{
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),net={mode:"",asked:[]};
    await context.route("**/core/packs-list.js",route=>route.fulfill({contentType:"text/javascript",body:"globalThis.LancePackList="+JSON.stringify(LIST)}));
    await context.route("https://caiowill.github.io/**",route=>{
      const from=Number(/bytes=(\d+)-/.exec(route.request().headers().range||"")?.[1]||0),all=/onnx$/.test(route.request().url())?big:small;net.asked.push(from);
      if(net.mode==="fora"||net.mode==="cai"&&from)return route.abort();if(net.mode==="falta")return route.fulfill({status:404,headers:{"access-control-allow-origin":"*"}});
      let part=net.mode==="inteiro"?all:all.subarray(from);if(net.mode==="ruim"){part=Buffer.from(part);part[0]^=1;}if(net.mode==="longo")part=Buffer.concat([part,small]);
      if((net.mode==="corta"||net.mode==="cai")&&all===big)part=part.subarray(0,(1<<20)*2+500); // a internet cai no meio
      return route.fulfill({status:from&&net.mode!=="inteiro"?206:200,headers:{"access-control-allow-origin":"*"},body:part});
    });
    if(init)await context.addInitScript(init);
    const page=await context.newPage();page.setDefaultTimeout(20000);page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,base);return {page,net,context};
  };
  const now=page=>page.evaluate(async()=>{appPacks.state("fala-en-1");while(!appPacks.state("fala-en-1").known)await new Promise(requestAnimationFrame);const {ready,got,running,error}=appPacks.state("fala-en-1");return {ready,got,running,error};});
  const get=page=>page.evaluate(()=>appPacks.start("fala-en-1")).then(()=>now(page));
  const total=big.length+3;
  try{
    let {page,net,context}=await start();
    assert.deepEqual(await now(page),{ready:false,got:0,running:false,error:""});assert.equal(net.asked.length,0,"nada sem pedir");
    assert.equal(await page.evaluate(()=>appPacks.offered("so-app")),false,"pacote só dos aplicativos não aparece no site");
    net.mode="cai";let state=await get(page);assert.deepEqual(state,{ready:false,got:2<<20,running:false,error:"network"});
    await page.reload();await page.waitForFunction(()=>typeof appPacks!=="undefined"&&!document.documentElement.dataset.startup);assert.equal((await now(page)).got,2<<20,"o que chegou espera o app abrir de novo");
    net.mode="";net.asked.length=0;state=await get(page);assert.deepEqual(state,{ready:true,got:total,running:false,error:""});assert.deepEqual(net.asked,[2<<20,0],"continua do mesmo ponto");
    assert.equal(await page.evaluate(async()=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",await appPacks.read("fala-en-1","model.int8.onnx")))].map(x=>x.toString(16).padStart(2,"0")).join("")),sha(big));
    net.asked.length=0;await get(page);assert.equal(net.asked.length,0,"pronto não baixa de novo");ok("continua depois de cair a internet e fechar o app");
    await page.evaluate(()=>appPacks.erase("fala-en-1"));net.mode="corta";net.asked.length=0;assert.equal((await get(page)).ready,true,"a internet cai várias vezes, e ninguém precisa tocar de novo");
    assert.deepEqual(net.asked,[0,2<<20,4<<20,0]);ok("tenta de novo sozinho");
    await page.evaluate(()=>appPacks.erase("fala-en-1"));assert.equal((await now(page)).got,0);assert.equal(await page.evaluate(()=>appPacks.read("fala-en-1","tokens.txt").then(()=>"leu",()=>"não")),"não");
    net.mode="cai";await get(page);net.mode="inteiro";assert.equal((await get(page)).ready,true,"servidor que não continua: começa de novo");await page.evaluate(()=>appPacks.erase("fala-en-1"));
    for(const [mode,error] of [["ruim","damaged"],["longo","damaged"],["falta","absent"],["fora","network"]]){net.mode=mode;assert.deepEqual(await get(page),{ready:false,got:0,running:false,error},mode);}
    // a internet volta: continua sozinho, menos o que começou no Wi-Fi e ia continuar nos dados do celular
    const back=type=>page.evaluate(async type=>{Object.defineProperty(navigator,"connection",{configurable:true,value:{type}});window.dispatchEvent(new Event("online"));await new Promise(done=>setTimeout(done,300));while(appPacks.state("fala-en-1").running)await new Promise(done=>setTimeout(done,50));},type);
    net.mode="";net.asked.length=0;await back("cellular");assert.equal(net.asked.length,0,"gastou dados do celular");
    await page.evaluate(()=>{window.oldMatch=matchMedia;window.matchMedia=q=>q==="(pointer:coarse)"?{matches:true}:oldMatch(q);});await back("");assert.equal(net.asked.length,0,"celular que não diz a rede baixou sozinho");await page.evaluate(()=>{window.matchMedia=oldMatch;});await back("wifi");assert.equal((await now(page)).ready,true,"não continuou sozinho");
    await page.evaluate(()=>appPacks.erase("fala-en-1"));net.mode="fora";await get(page);
    { // dos dados do celular para o Wi-Fi o aparelho nunca ficou sem internet: só a rede avisa
      const other=await start(()=>{const net=new EventTarget();net.type="cellular";Object.defineProperty(navigator,"connection",{configurable:true,value:net});}),seen=other.page;
      other.net.mode="";await seen.evaluate(()=>{navigator.connection.type="wifi";});other.net.mode="fora";await get(seen);other.net.mode="";
      const change=type=>seen.evaluate(async type=>{navigator.connection.type=type;navigator.connection.dispatchEvent(new Event("change"));await new Promise(done=>setTimeout(done,300));while(appPacks.state("fala-en-1").running)await new Promise(done=>setTimeout(done,50));},type);
      await change("cellular");assert.equal((await now(seen)).ready,false,"gastou dados do celular");await change("wifi");assert.equal((await now(seen)).ready,true,"o Wi-Fi voltou e o download ficou parado");await other.context.close();
    }
    await page.evaluate(()=>appPacks.dismiss("fala-en-1"));assert.equal((await now(page)).error,"");net.mode="";net.asked.length=0;await back("wifi");assert.equal(net.asked.length,0,"quem desistiu não baixa");
    // e nem se a internet voltou no mesmo instante em que a pessoa desistiu
    net.mode="fora";await get(page);net.mode="";await page.evaluate(async()=>{window.dispatchEvent(new Event("online"));appPacks.dismiss("fala-en-1");await new Promise(done=>setTimeout(done,600));});
    {const left=await now(page);assert.deepEqual([left.ready,left.running,left.error],[false,false,""],"quem desistiu não baixa, mesmo com a internet voltando na hora");}ok("com defeito, não publicado e sem internet");
    // pausar no meio e tocar em baixar logo depois
    net.mode="";state=await page.evaluate(async()=>{const seen=[];appPacks.watch((id,info)=>seen.push(info.running));const first=appPacks.start("fala-en-1");await appPacks.pause("fala-en-1");await first;const after={...appPacks.state("fala-en-1")};await appPacks.start("fala-en-1");return {after,end:appPacks.state("fala-en-1").ready,seen:seen.length};});
    assert.equal(state.after.running,false);assert.equal(state.after.error,"","pausar não é erro");assert.equal(state.end,true);assert(state.seen>3);await context.close();ok("pausa");

    /* no Android e no computador, quem baixa é o aplicativo; a página só pede e mostra */
    ({page,net,context}=await start(()=>{window.pedidos=[];window.pronto=false;window.LancePacks={state:id=>JSON.stringify({ready:pronto,got:pronto?0:100,running:false}),start:id=>{pedidos.push("start "+id);},pause:id=>{pedidos.push("pause "+id);},erase:id=>{pedidos.push("erase "+id);}};}));
    assert.equal(await page.evaluate(()=>appPacks.offered("so-app")),true);assert.equal((await now(page)).got,100);
    await page.evaluate(()=>appPacks.start("fala-en-1"));assert.equal((await now(page)).running,true);
    await page.evaluate(()=>lancePack("fala-en-1","progress",500));assert.equal((await now(page)).got,500);
    await page.evaluate(()=>lancePack("fala-en-1","error","room"));assert.deepEqual(await now(page),{ready:false,got:500,running:false,error:"room"});
    await page.evaluate(()=>appPacks.start("fala-en-1"));await page.evaluate(()=>appPacks.pause("fala-en-1"));assert.equal((await now(page)).running,false);
    await page.evaluate(()=>appPacks.start("fala-en-1"));await page.evaluate(()=>lancePack("fala-en-1","done",0));assert.deepEqual(await now(page),{ready:true,got:total,running:false,error:""});
    await page.evaluate(()=>lancePack("outro","done",0));await page.evaluate(()=>appPacks.erase("fala-en-1"));
    assert.deepEqual(await page.evaluate(()=>pedidos.map(x=>x.split(" ")[0])),["start","start","pause","start","pause","erase"]);assert.equal(net.asked.length,0,"a página não baixa nada");await context.close();ok("Android e computador: o aplicativo baixa");
    assert.deepEqual(errors,[]);console.log("Pacotes no navegador: aprovado.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
