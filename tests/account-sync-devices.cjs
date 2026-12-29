// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos de verdade para o app (duas janelas do navegador, cada uma com os seus dados) e o servidor de contas deste computador.
// Aqui ficam os aparelhos e o que uma pessoa faz neles; os casos estão em account-sync-devices-browser.cjs.
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process"),path=require("node:path");
/* O app de uma versão passada, lido do git na hora: a mesma origem, os mesmos dados guardados e o código antigo. */
const old=new Map(),KINDS={html:"text/html",js:"text/javascript",css:"text/css",json:"application/json",svg:"image/svg+xml",png:"image/png",webp:"image/webp",woff2:"font/woff2",wasm:"application/wasm"};
function past(version,file) {const key=version+":app/"+(file||"index.html");if (!old.has(key)) {let body=null;try {body=execFileSync("git",["show",key],{cwd:path.join(__dirname,".."),maxBuffer:64e6,stdio:["ignore","pipe","ignore"]});} catch (_) {}old.set(key,body);}return old.get(key);}
const host="https://testlance.supabase.co",FEN="8/8/8/4k3/8/4K3/4P3/8 w - - 0 1";
// waitForFunction não espera o resultado de um predicado async: a promessa já vale como verdadeira,
// e um "false" volta na primeira tentativa. Aqui o resultado é aguardado antes de decidir.
async function until(page,read,ms=30000) {
  const end=Date.now()+ms;
  for (;;) {
    try {const value=await page.evaluate(read);if (value) return value;}
    catch (error) {if (!/context was destroyed|navigation/i.test(error.message)) throw error;}
    if (Date.now()>end) throw new Error("não ficou pronto em "+ms/1000+" s");
    await page.waitForTimeout(100);
  }
}
async function openDevices({without=[],rooms=false,files=false,port=0}={}) {
  const {startAccountServer}=await import("../online/local-account-server.mjs"),server=await startAccountServer({without,rooms,files,port,origins:[new URL(process.env.LANCE_TEST_URL).origin]});
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox","--mute-audio"]}),errors=[],all=[];
  async function device(name,{viewport={width:390,height:800},skew=0,touch=false,base=process.env.LANCE_TEST_URL,prepare,value,version=null,made=null}={}) {
    // made: um aparelho de verdade, que já traz a página e a própria rede.
    const context=made?.context??await browser.newContext({serviceWorkers:"block",viewport,...(touch?{hasTouch:true,isMobile:true}:{})}),page=made?.page??await context.newPage(),net={off:false};
    if(process.env.VER)page.on("console",m=>/COFRE/.test(m.text())&&console.log(name,m.text()));page.on("pageerror",e=>errors.push(name+": "+e.message));
    // As perguntas do app são respondidas com o botão principal, menos as da sincronização: essas ficam anotadas e valem o que o teste mandar.
    await context.addInitScript(()=>{window.asked=[];new MutationObserver(()=>{const q=document.querySelector("dialog.app-ask[open]:not([data-seen])");if(!q)return;q.dataset.seen=1;const title=q.getAttribute("aria-label")||q.querySelector("h2")?.textContent||"",ours=/progresso|Continuar guardando/.test(title);
      if(ours)window.asked.push(title);const yes=!ours||localStorage.getItem("teste-resposta")!=="no";setTimeout(()=>(yes?q.querySelector(".main"):[...q.querySelectorAll("button")].find(b=>!b.matches(".main"))).click(),30);}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});});
    if (skew) await context.addInitScript(skew=>{const Real=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(Real.now()+skew);}static now(){return Real.now()+skew;}};},skew);
    await context.addInitScript(()=>{window.born=Math.random();});
    await context.route(host+"/**",async route=>{
      if (net.off) return route.abort("internetdisconnected");
      const url=new URL(route.request().url());
      try {await route.fulfill({response:await route.fetch({url:server.url+url.pathname+url.search})});} catch (_) {await route.abort("connectionreset").catch(()=>{});}
    });
    let running=version;const here=new URL(base).origin;
    await context.route(u=>u.origin===here,async route=>{
      const file=decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
      if (!running||file==="raw/online.json") return route.fallback();
      const body=past(running,file);return body?route.fulfill({body,contentType:KINDS[file.split(".").at(-1)]??(file?"application/octet-stream":"text/html")}):route.fulfill({status:404,body:""});
    });
    await context.route("**/raw/online.json",r=>r.fulfill({json:{url:host,publishableKey:"sb_publishable_test_only_0000000000000",realtime:true}}));
    const lines=new Set();
    await context.routeWebSocket(/\/realtime\/v1\/websocket/,ws=>{
      if (net.off) return ws.close();
      const url=new URL(ws.url()),far=new WebSocket(server.url.replace("http","ws")+url.pathname+url.search),wait=[];lines.add(ws);
      far.onopen=()=>{for (const m of wait.splice(0)) far.send(m);};far.onmessage=e=>ws.send(e.data);far.onclose=()=>{lines.delete(ws);ws.close().catch(()=>{});};far.onerror=()=>{};
      ws.onMessage(m=>far.readyState===1?far.send(m):wait.push(m));ws.onClose(()=>{lines.delete(ws);far.close();});
    });
    if (made) await made.open();else await openWorkspace(page,base.replace(/\/$/,""));if (prepare) await page.evaluate(prepare,value);
    // Sem internet o app abre do mesmo jeito, porque os arquivos dele estão no aparelho: corta-se a conta e a página fica sabendo.
    const online=()=>page.evaluate(off=>{if(off)Object.defineProperty(navigator,"onLine",{configurable:true,value:false});else delete navigator.onLine;window.dispatchEvent(new Event(off?"offline":"online"));},net.off);
    const d={name,page,context,
      async offline(off) {net.off=off;if (made) return made.offline(off);if (off) for (const ws of [...lines]) await ws.close().catch(()=>{});await online();},
      async signIn(person) {
        await page.waitForFunction(()=>typeof selectTab==="function"&&typeof onlineRoom!=="undefined"&&!document.documentElement.dataset.startup);await page.evaluate(()=>selectTab("online",{account:true}));await page.locator("#roomLogin [name=email]").fill(person+"@example.org");await page.locator("#roomLogin [name=password]").fill("senha-apenas-no-teste");
        await page.locator("#roomLogin button[type=submit]").click();await page.waitForFunction(()=>typeof onlineRoom!=="undefined"&&Boolean(onlineRoom.session?.userId),null,{timeout:20000}); // the page may be reloading at this very moment
      },
      asked:()=>page.evaluate(()=>window.asked),answers:say=>page.evaluate(say=>localStorage.setItem("teste-resposta",say),say),
      on:()=>page.waitForFunction(()=>accountSync.mine(),null,{timeout:20000}),
      signOut:async()=>{await page.evaluate(()=>roomLogout());await page.waitForFunction(()=>!onlineRoom.session,null,{timeout:20000});},
      async update() {running=null;await d.reopen();},
      reopen:async()=>{await page.reload();if (net.off) await online();await page.waitForFunction(()=>typeof historyLoaded==="undefined"||historyLoaded,null,{timeout:20000}).catch(()=>{});},
      away:()=>page.evaluate(()=>{Object.defineProperty(document,"visibilityState",{configurable:true,value:"hidden"});Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));}),
      back:()=>page.evaluate(()=>{delete document.visibilityState;delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));window.dispatchEvent(new Event("focus"));}),
      born:()=>page.evaluate(()=>window.born),
      game:(id,points=5)=>page.evaluate(async([id,points])=>{RT={me:RT.me+points,n:RT.n+1,form:RT.form??RT.me};const x={d:"25/12/2026",playedAt:Date.now(),m:"bot",variant:"bot",r:"Empate",mv:["e4","e5","Nf3"],fav:0,c:"w",opponent:id,dl:points,ratingAfter:{...RT}};await addHistoryGame(x);localStorage.setItem("lcr",JSON.stringify(x.ratingAfter));},[id,points]),
      famous:()=>page.evaluate(()=>addHistoryGame({...pgnEntry('[White "Morphy"]\n[Black "Duque"]\n[Date "1858.11.02"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 1-0'),opponent:"famosa"})),
      gameNote:(id,ply,text)=>page.evaluate(async([id,ply,text])=>{await loadHistory();const x=H.find(x=>x.opponent===id);await updateHistoryGame(x,{notes:{...x.notes,[ply]:text}});},[id,ply,text]),
      dropGame:id=>page.evaluate(async id=>{await loadHistory();const x=H.find(x=>x.opponent===id);await removeHistoryGame(x);},id),
      puzzle:(number,ok=true)=>page.evaluate(([n,ok])=>{const ids=[...puzzleBaseEntries().keys()],id=ids[n%ids.length];if (!id) throw Error("puzzle "+n);return registerPuzzle({id,rating:1000,theme:"mate",marks:[ok?"correct":"wrong"]});},[number,ok]),
      async note(text,title="Posição") {
        await page.evaluate(([fen])=>{void editNotebook(null,fen,"");},[FEN]);const form=page.locator("dialog.notebook-dialog[open]");await form.locator("[name=title]").fill(title);await form.locator("[name=note]").fill(text);await form.locator("button[type=submit]").click();await form.waitFor({state:"detached"});
      },
      async editNote(from,text) {
        await page.evaluate(from=>{void editNotebook(notebookItems().find(x=>x.note===from));},from);const form=page.locator("dialog.notebook-dialog[open]");await form.locator("[name=note]").fill(text);await form.locator("button[type=submit]").click();await form.waitFor({state:"detached"});
      },
      dropNote:text=>page.evaluate(text=>removeNotebookItem(notebookItems().find(x=>x.note===text)),text),
      choose:(key,value)=>page.evaluate(([key,value])=>{prefs[key]=value;savePrefs(null);},[key,value]),
      async course() {await page.evaluate(async()=>{openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));const w=document.querySelector("#englishFrame").contentWindow;w.EnglishStore.data.began=true;w.stamp??=Math.random();});},
      /* uma frase respondida: entra no que o curso guarda, e a pessoa abre e fecha um exercício, que é quando o curso grava e avisa */
      async sentence(id) {
        await d.course();const frame=page.frameLocator("#englishFrame");
        await page.evaluate(id=>{const D=document.querySelector("#englishFrame").contentWindow.EnglishStore.data;D.M.done[id]={ok:true,ts:Date.now(),times:1};D.cards["w"+id]={lv:1,due:Date.now()+864e5,n:1,err:0,last:Date.now()};},id);
        await page.evaluate(()=>{const c=document.querySelector("#englishFrame").contentWindow.EnglishCourse;c.tab("cartoes");});await frame.locator("[data-a=tab],.en-page").first().waitFor({state:"attached"});
        await page.evaluate(()=>{const w=document.querySelector("#englishFrame").contentWindow;w.EnglishCourse.tab("aprender");w.EnglishCourse.visible(false);w.EnglishCourse.visible(true);});
      },
      // EnglishStore starts blank. Only EnglishCourse loads the saved answers and signals readiness.
      // Wait for initialization, never for a particular answer or account to appear.
      has:async()=>{
        return until(page,async()=>{
          if(typeof historyReady==="undefined")return false;
          await historyReady;
          if(document.querySelector("#englishFrame")&&!appShell.ready())return false;
          const list=(await historyStore.snapshot({includeAnalysis:false})).entries.map(x=>x.game??x);
          const frame=document.querySelector("#englishFrame");
          if(frame&&!appShell.ready())return false;
          const e=frame?frame.contentWindow.EnglishStore.data:readSaved("lcEnglish",null),p=readSaved("lcPuzzles",{})??{};
          const rating=readSaved("lcr",null);
          return {
            games:list.map(g=>g.opponent).sort(),
            notes:Object.fromEntries(list.filter(g=>g.notes&&Object.keys(g.notes).length).map(g=>[g.opponent,g.notes])),
            rating:rating&&{me:rating.me,n:rating.n},shown:{me:RT.me,n:RT.n},
            puzzles:[...puzzleResultList(p)].length,puzzleRating:p.rating??null,
            notebook:(readSaved("lcNotebook",[])??[]).map(n=>n.note).sort(),prefs:readSaved("lcPrefs",{}),
            english:Object.keys(e?.M?.done??{}).sort(),days:Object.keys(readSaved("lcDays",null)?.days??{})
          };
        });
      },
      /* espera algo aparecer sozinho e diz quantos milissegundos levou */
      async sees(what,test,ms=30000) {const start=Date.now();for (;;) {const now=await d.has();if (test(now)) return Date.now()-start;if (Date.now()-start>ms) assert.fail(name+": não chegou em "+ms/1000+" s: "+what+"\n"+JSON.stringify(now).slice(0,900));await page.waitForTimeout(100);}}
    };
    all.push(d);return d;
  }
  return {server,device,errors,all,close:async()=>{await browser.close();await server.close();}};
}
module.exports={openDevices,FEN,until};
