// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Aparelhos com a mesma conta e o servidor de contas local (a função de verdade, com banco): a rede do navegador é desviada para ele.
// Precisa de um Node que lê TypeScript; se este não lê, o teste roda de novo no que LANCE_TS_NODE (ou o Electron) disser.
if (!process.features.typescript) {
  const run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(require("node:child_process").spawnSync(run,["--no-warnings",...process.argv.slice(1)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process"),root=path.join(__dirname,"..");
/* Os arquivos de uma versão que já saiu, para o aparelho começar nela de verdade. Sem a etiqueta no repositório, null. */
function published(tag){
  const at=path.join(process.env.LANCE_OLD_DIR||path.join(require("node:os").homedir(),".cache"),"lancemate-old-"+tag);
  try{if(!fs.existsSync(at+"/app/index.html")){const tar=execFileSync("git",["archive",tag,"app"],{cwd:root,maxBuffer:2**30,stdio:["ignore","pipe","ignore"]});const own=at+"-"+process.pid;fs.mkdirSync(own,{recursive:true});execFileSync("tar",["-x","-C",own],{input:tar});try{fs.renameSync(own,at);}catch(e){if(!fs.existsSync(at+"/app/index.html"))throw e;fs.rmSync(own,{recursive:true});}}return at+"/app";}catch(_){return null;}
}
const MIME={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".wasm":"application/wasm",".woff2":"font/woff2",".png":"image/png"};
const base=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/").replace(/\/$/,""),host="https://testlance.supabase.co";
async function syncDevices({without=[],realtime=true}={}){
  const {startAccountServer}=await import("../online/local-account-server.mjs"),server=await startAccountServer({without,origins:[new URL(base).origin]});
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox","--mute-audio"]}),errors=[];
  const device=async(name,viewport={width:390,height:844},prepare=null,value=null,old=null)=>{
    const ctx=await browser.newContext({serviceWorkers:"block",viewport}),page=await ctx.newPage();page.name=name;page.off=false;page.old=old;
    page.on("pageerror",e=>errors.push(name+": "+e.message));if(process.env.DIZ)page.on("console",m=>console.log(name,m.text()));
    // Com page.old, o aparelho está na versão publicada; tirar e recarregar é atualizar.
    if(old)await page.route(base+"/**",async r=>{const name=decodeURIComponent(new URL(r.request().url()).pathname),file=path.join(page.old||"/",name==="/"?"index.html":name);
      if(!page.old)return r.fallback();return fs.existsSync(file)?r.fulfill({contentType:MIME[path.extname(file)]||"application/octet-stream",body:fs.readFileSync(file)}):r.fulfill({status:404,body:""});});
    await page.route("**/raw/online.json",r=>r.fulfill({json:{url:host,publishableKey:"sb_publishable_test_only_0000000000000",realtime}}));
    await page.route(host+"/**",async r=>{
      if(page.off)return r.abort("internetdisconnected");
      const q=r.request(),url=new URL(q.url());
      try{const got=await fetch(server.url+url.pathname+url.search,{method:q.method(),headers:{...Object.fromEntries(Object.entries(q.headers()).filter(([k])=>["authorization","content-type","apikey"].includes(k))),origin:new URL(base).origin},body:q.postData()??undefined});
        await r.fulfill({status:got.status,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*"},body:await got.text()});
      }catch(_){await r.abort("connectionreset").catch(()=>{});}
    });
    await page.routeWebSocket(/testlance\.supabase\.co/,ws=>{if(page.off)return ws.close();const far=new WebSocket(server.url.replace("http","ws")+"/realtime/v1/websocket"),wait=[];
      ws.onMessage(m=>far.readyState===1?far.send(m):wait.push(m));far.onopen=()=>{for(const m of wait)far.send(m);};far.onmessage=e=>ws.send(e.data);far.onclose=()=>ws.close();far.onerror=()=>{};ws.onClose(()=>far.close());});
    await openWorkspace(page,base);if(prepare)await page.evaluate(prepare,value);return page;
  };
  /* Entra como quem digita, sem passar pela tela: a tela de entrada tem os seus próprios testes. */
  const enter=(page,who="ana")=>page.evaluate(async who=>{onlineRoom.config??=roomConfig(await (await fetch("./raw/online.json")).json());const s=roomSession(await roomFetch("/auth/v1/token?grant_type=password",{email:who+"@example.org",password:"senha-apenas-no-teste"},AbortSignal.timeout(9000)));onlineRoom.session=s;keepAccountSession(s);},who);
  const leave=page=>page.evaluate(()=>roomLogout());
  const until=async(page,test,arg,what="",ms=15000)=>{const t=Date.now();await page.waitForFunction(test,arg,{timeout:ms,polling:100}).catch(async()=>{throw new Error(page.name+" não chegou lá: "+what+" "+JSON.stringify(await page.evaluate(()=>({...accountSync.state(),says:accountSync.says(),lcSync:readSaved("lcSync",null)&&{on:readSaved("lcSync",null).on,owner:readSaved("lcSync",null).owner},open:document.querySelector("dialog[open]")?.textContent.slice(0,120)})))+" "+JSON.stringify(server.log.slice(-6)));});return Date.now()-t;};
  const answer=async(page,title,button)=>{const box=page.locator("dialog[open].app-ask");await box.waitFor({timeout:15000}).catch(()=>{throw new Error(page.name+": a pergunta não veio: "+title);});assert.equal(await box.locator("h2").innerText(),title);await page.waitForTimeout(400);await box.getByRole("button",{name:button,exact:true}).click();};
  const calm=page=>until(page,()=>accountSync.state().status==="done"&&!accountSync.state().waiting,null,"sincronizado");
  /* Uma partida de verdade, terminada e guardada pelo caminho do app. */
  const play=(page,moves,result="Brancas venceram")=>page.evaluate(async([moves,result])=>{mode="bot";exam=null;gameSaved=false;BS={br:500,c:"w"};g=new Chess();for(const m of moves)if(!g.move(m))throw Error("lance "+m);outcome={w:"w",headline:"Fim",reason:"Mate",detail:""};saveGame(result);matchOpen=false;await historyWrites;outcome=null;g=new Chess();return AccountMerge.gameId(H[0]);},[moves,result]);
  const view=page=>page.evaluate(async()=>{await historyWrites;const {entries}=await savedHistory({includeAnalysis:false});return JSON.parse(canon({games:entries.map(({game})=>[AccountMerge.gameId(game),game.notes??{},game.fav||0]).map(x=>JSON.stringify(x)).sort(),rating:[RT.n,RT.me],puzzles:[...puzzleResultList(readSaved("lcPuzzles",{}))].map(([id,x])=>[id,x.solved]).sort(),puzzle:readSaved("lcPuzzles",{}).rating??null,
    notebook:notebookItems().map(({id,...x})=>x).sort((a,b)=>a.note<b.note?-1:1),lessons:playerStudy.row().value.curriculum,library:readSaved("lcLibrary",{}),board:prefs.board,days:studyDays.own()?.days??{},english:Object.keys(readSaved("lcEnglish",null)?.M?.done??{}).sort()}));
    function canon(x){return AccountMerge.canon(x);}});
  const equal=async(...pages)=>{const all=[];for(const p of pages)all.push(await view(p));for(let i=1;i<all.length;i++)assert.deepEqual(all[i],all[0],pages[i].name+" e "+pages[0].name+" diferentes");return all[0];};
  const done=async()=>{assert.deepEqual(errors,[]);await browser.close();await server.close();};
  return {server,browser,errors,device,enter,leave,until,answer,calm,play,view,equal,done};
}
module.exports={syncDevices,published,phone:{width:390,height:844},tablet:{width:1280,height:800}};
