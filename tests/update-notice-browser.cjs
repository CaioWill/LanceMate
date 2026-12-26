// SPDX-License-Identifier: AGPL-3.0-only
// The Android update notice asks the page if this is a quiet moment, and Settings has one simple card.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    await context.addInitScript(()=>{
      window.updateCalls=[];
      window.LanceFiles={initialInstallation:()=>true,setLanguage(){},openUpdates(){updateCalls.push("open");},requestUpdateStatus(){window.lanceUpdateStatus("Versão instalada 1.0.1.");}};
    });
    const p=await context.newPage(),errors=[];p.on("pageerror",error=>errors.push(error.message));
    await p.goto(url);await p.waitForFunction(()=>typeof historyReady!=="undefined");await p.evaluate(()=>historyReady);
    await p.locator("#welcomePanel").waitFor();
    assert.equal(await p.evaluate(()=>window.lanceUpdateSafe()),false,"nunca sobre as boas-vindas");
    await openWorkspace(p,url);
    const quiet=()=>p.evaluate(()=>window.lanceUpdateSafe());
    for (const tab of ["aprender","jogar","analysis","more","config"]) {
      await p.evaluate(tab=>{selectTab(tab);draw();},tab);
      await p.waitForFunction(()=>window.lanceUpdateSafe(),null,{timeout:8000});
    }
    const card=p.locator("#androidUpdates");
    assert.equal(await card.textContent(),"Verificar atualizações");
    assert.equal(await p.locator("#androidUpdateStatus").textContent(),"Versão instalada 1.0.1.");
    await p.evaluate(()=>{selectTab("config");settingsPages.open("settingsAccount");});await card.waitFor();
    await card.click();assert.deepEqual(await p.evaluate(()=>updateCalls),["open"]);
    await p.evaluate(()=>{prefs.quickMode="2p";selectTab("jogar");quickPlay();});
    await p.waitForFunction(()=>Boolean(document.body.dataset.focusView));
    assert.equal(await quiet(),false,"nunca no meio de uma partida");
    assert.deepEqual(errors,[]);await context.close();
    /* The windows of the update: the page draws, Java asks and hears one answer for each. */
    const photos=process.env.LANCE_WINDOW_PHOTOS, WINDOW="dialog.app-update[open]", NOTES="A maior atualização até agora.\nXadrez\n• Os avisos flutuam e saem sozinhos.\n• "+"Uma linha bem comprida com muitas palavras ".repeat(5)+"\n• "+Array(20).fill("mais uma").join("\n• ");
    const STATES=[
      {kind:"offer",version:"1.2.1",installed:"1.2.0",mb:54,notes:NOTES},{kind:"checking"},{kind:"downloading",version:"1.2.1",mb:54},{kind:"ready",version:"1.2.1"},{kind:"permission"},
      {kind:"failed",reason:"download",text:"x"},{kind:"failed",reason:"network",text:"x"},{kind:"failed",reason:"other",text:"O GitHub limitou as consultas por enquanto. Tente novamente mais tarde."},{kind:"current",installed:"1.2.1"},{kind:"message",text:"Falta espaço no aparelho para baixar a atualização."}];
    await Promise.all([[390,844,"pt-BR","light","normal"],[320,640,"es","dark","extra"],[844,390,"pt-BR","light","normal"],[1300,800,"en","dark","normal"]].map(async([width,height,language,theme,size])=>{
      const where=width+"x"+height+" "+language, context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      await context.addInitScript(()=>{window.answers=[];window.LanceFiles={initialInstallation:()=>true,setLanguage(){},openUpdates(){},requestUpdateStatus(){},answerUpdate(id,reply){answers.push(id+" "+reply+" "+document.querySelectorAll("dialog[open]").length+" "+window.lanceUpdateSafe());}};});
      const p=await context.newPage(),errors=[];p.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(p,url);await p.evaluate(([language,theme,size])=>{prefs.language=language;prefs.appearance=theme;prefs.textSize=size;savePrefs();applyPrefs();applyUILanguage(language);selectTab("aprender");openLearn("home");},[language,theme,size]);
      await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});await p.waitForFunction(()=>window.lanceUpdateSafe());
      let id=0;
      for (const state of STATES) {
        assert.equal(await p.evaluate(state=>window.lanceUpdateWindow(state),{id:++id,...state}),true);
        if (state.kind==="downloading") await p.evaluate(id=>window.lanceUpdateProgress(id,37),id);
        const seen=await p.evaluate(async selector=>{
          const dialog=document.querySelector(selector),box=dialog.getBoundingClientRect(),body=dialog.querySelector(".app-window-body"),news=dialog.querySelector(".app-update-news");
          const bad=[...dialog.querySelectorAll("h2,p,strong,li,button,small")].filter(node=>node.scrollWidth>node.clientWidth+1||/undefined|\{|—/.test(node.textContent)).map(node=>node.textContent);
          const last=dialog.querySelector(".app-window-buttons").lastElementChild;last.scrollIntoView({block:"nearest"});const foot=last.getBoundingClientRect();
          const scan=await axe.run(dialog);
          return {inside:box.left>=0&&box.right<=innerWidth&&box.top>=0&&box.bottom<=innerHeight+1,reach:foot.bottom<=innerHeight+1&&foot.height>=44,wide:body.scrollWidth<=body.clientWidth+1,bad,axe:scan.violations.map(item=>item.id+" "+item.nodes[0].html.slice(0,120)),focus:document.activeElement.tagName,
            news:!news||news.scrollHeight>news.clientHeight&&news.querySelectorAll("li:not(.plain)").length===22,safe:window.lanceUpdateSafe(),
            texts:[...dialog.querySelectorAll("h2,.app-window-body>p,button,.app-update-steps li")].map(node=>node.textContent)};
        },WINDOW);
        const {texts,...rest}=seen;assert.deepEqual(rest,{inside:true,reach:true,wide:true,bad:[],axe:[],focus:"H2",news:true,safe:true},where+" "+state.kind);
        if (language!=="pt-BR") for (const text of texts) assert(!/ção|você|Baix|Não|Agora|Fechar/.test(text)||text===state.text,where+" "+text);
        if (language==="en"&&state.kind==="offer") assert(texts.includes("Update"));
        // The signed notes are in Portuguese: nobody else gets a list in a language they did not choose.
        if (state.kind==="offer") assert.equal(await p.locator(WINDOW+" .app-update-news").count(),language==="pt-BR"?1:0,where);
        if (photos) await p.screenshot({path:photos+"/atualizar-"+id+"-"+width+"-"+theme+".png"});
      }
      /* another window takes the place of the last one, and that is not an answer */
      assert.deepEqual(await p.evaluate(()=>answers),[]);assert.equal(await p.locator(WINDOW).count(),1);
      const ask=async state=>{await p.evaluate(state=>window.lanceUpdateWindow(state),{id:++id,...state});await p.waitForTimeout(380);}, told=async()=>p.evaluate(()=>answers.splice(0));
      /* yes, no and back: one answer, with the window already closed, and Java may go on */
      await ask(STATES[0]);await p.locator(WINDOW+" .main").click();assert.deepEqual(await told(),[id+" yes 0 true"]);
      await ask(STATES[0]);await p.locator(WINDOW+" .app-window-buttons button").last().click();assert.deepEqual(await told(),[id+" no 0 true"]);
      await ask(STATES[4]);await p.evaluate(()=>window.lanceNativeBack());assert.deepEqual(await told(),[id+" no 0 true"]);
      await p.evaluate(([state,selector])=>{window.lanceUpdateWindow(state);document.querySelector(selector+" .main").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:2}));},[{id:++id,...STATES[0]},WINDOW]);
      assert.equal(await p.locator(WINDOW).count(),1);assert.deepEqual(await told(),[],"double tap");
      /* the download: only its button stops it; the number is for the right window; 100 is not the end */
      await ask(STATES[2]);await p.mouse.click(4,4);await p.evaluate(()=>window.lanceNativeBack());assert.equal(await p.locator(WINDOW).count(),1);assert.deepEqual(await told(),[]);
      await p.evaluate(id=>{window.lanceUpdateProgress(id-1,90);window.lanceUpdateProgress(id,50);},id);
      assert.deepEqual(await p.evaluate(selector=>[document.querySelector(selector+" .app-update-progress strong").textContent,document.querySelector(selector+" [role=progressbar]").getAttribute("aria-valuenow"),/27/.test(document.querySelector(selector+" small").textContent)],WINDOW),["50%","50",true]);
      await p.evaluate(id=>{window.lanceUpdateProgress(id,100);window.lanceUpdateWindowClose(id-1);},id);assert.equal(await p.locator(WINDOW).count(),1);
      await p.evaluate(id=>window.lanceUpdateWindowClose(id),id);assert.equal(await p.locator(WINDOW).count(),0);assert.deepEqual(await told(),[]);
      /* what the page does not know it does not draw: Android's window is the reserve */
      assert.deepEqual(await p.evaluate(()=>[null,{},{id:1},{id:"1",kind:"offer"},{id:1,kind:"toString"},{id:1,kind:"offer",notes:{}},{id:1,kind:"message",text:7}].map(state=>window.lanceUpdateWindow(state))),Array(7).fill(false));
      /* the text of the release is text */
      await ask({...STATES[0],notes:"• <img src=x onerror=answers.push(1)>"});assert.equal(await p.locator(WINDOW+" .app-update-news img").count(),0);await p.keyboard.press("Escape");
      assert.deepEqual(errors,[],where);await context.close();
    }));
    /* The first opening after an update tells it once; a new installation says nothing. */
    for (const [name,first,saved,version,wait] of [["from 1.2.0",false,null,"NEWS",true],["a new installation",true,null,"NEWS",false],["the same version",false,"NEWS","NEWS",false],["without news",false,"1.2.1","9.9.9",true]]) {
      const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      const news=/version:"([\d.]+)"/.exec(require("node:fs").readFileSync(__dirname+"/../app/core/whats-new.js","utf8"))[1], real=value=>value==="NEWS"?news:value;
      await context.addInitScript(([first,saved,version])=>{window.LanceFiles={initialInstallation:()=>first,setLanguage(){},openUpdates(){},requestUpdateStatus(){},deviceState:()=>JSON.stringify({version})};if (saved&&!localStorage.getItem("lcVersionSeen")) localStorage.setItem("lcVersionSeen",JSON.stringify(saved));},[first,real(saved),real(version)]);
      const p=await context.newPage();await openWorkspace(p,url);const notice=p.locator("#updatedNotice");
      if (!wait) {await p.waitForTimeout(1200);assert.equal(await notice.count(),0,name);await context.close();continue;}
      await notice.waitFor();assert.match(await notice.innerText(),new RegExp("App atualizado[\\s\\S]*Você está na "+real(version).replace(/\./g,"\\.")),name);
      await p.waitForTimeout(400);await notice.locator(".app-notice-open").click();
      if (version==="NEWS") {assert.equal(await p.locator(WINDOW+" .app-update-news li").count(),await p.evaluate(()=>LANCE_NEWS.items.length));if (photos) await p.screenshot({path:photos+"/atualizado.png"});await p.waitForTimeout(380);await p.locator(WINDOW+" button").click();}
      assert.equal(await p.locator(WINDOW).count(),0,name);
      await p.reload();await p.waitForFunction(()=>typeof historyReady!=="undefined");await p.waitForTimeout(1500);assert.equal(await notice.count(),0,name+" again");await context.close();
    }
    console.log("PASS aviso de atualização: livre nas telas principais, calado em boas-vindas e partidas; as dez janelas, uma resposta cada, em três línguas; app atualizado, uma vez");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
