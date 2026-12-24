// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Closing, reloading or killing the app never loses a local match, never counts as a defeat and never
// writes the same match twice. The process is really killed (SIGKILL) and the profile reopened.
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {acceptQuestions,openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",profile=fs.mkdtempSync(path.join(os.tmpdir(),"lance-open-match-"));
const {spawn}=require("node:child_process");
(async()=>{
  let child,browser;
  const errors=[];
  // Started by hand so that it can be killed like Android kills an app.
  async function launch(viewport={width:390,height:844}){
    child=spawn(process.env.LANCE_CHROMIUM||chromium.executablePath(),["--headless=new","--no-sandbox","--no-first-run","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","pipe"]});
    const address=await new Promise((done,fail)=>{let text="";child.stderr.on("data",data=>{text+=data;const found=/ws:\/\/\S+/.exec(text);if(found)done(found[0]);});child.once("exit",()=>fail(new Error("browser did not start")));});
    browser=await chromium.connectOverCDP(address);
    const page=browser.contexts()[0].pages()[0]||await browser.contexts()[0].newPage();
    await page.setViewportSize(viewport);page.setDefaultTimeout(20000);page.on("pageerror",error=>errors.push(error.message));await acceptQuestions(page);
    return page;
  }
  async function kill(){const ended=new Promise(done=>child.once("exit",done));child.kill("SIGKILL");await ended;await browser.close().catch(()=>{});for(const name of fs.readdirSync(profile))if(name.startsWith("Singleton"))fs.rmSync(path.join(profile,name),{force:true});}
  const card=page=>page.locator("#openMatch"),resume=page=>page.locator('#openMatch [data-open-match="resume"]');
  const state=page=>page.evaluate(async()=>{await historyReady;return {tab,open:gameInProgress(),games:H.map(game=>game.r),rating:RT.me,moves:g.history(),mode,left:clock&&{...clock.left}};});
  const start=(page,mode_,time,options={})=>page.evaluate(async([mode_,time,options])=>{
    selectTab("jogar");prefs.botDelay="0";setup.mode=mode_;if(options.bot)setup.bot=BOT_LEVELS.find(level=>level.id===options.bot);await startConfiguredGame(time);
  },[mode_,time,options]);
  const move=(page,san)=>page.evaluate(async san=>{if(botMode()&&g.turn()!==BS.c)throw new Error("not my turn");await fmove(san);},san);
  const reopen=async page=>{await openWorkspace(page,base);await page.evaluate(()=>historyReady);};
  try{
    let page=await launch();await reopen(page);
    assert.equal(await card(page).count(),0,"nothing to continue on a new device");
    // Rated game against Maia with a clock: kill the process in the middle.
    await start(page,"bot",[10,5]);assert.equal(await page.evaluate(()=>BS.c),"w");
    await move(page,"e4");await move(page,"d4").catch(()=>move(page,"a3"));
    const before=await state(page);assert.equal(before.moves.length,4);
    await page.waitForTimeout(1200);await kill();
    page=await launch();await reopen(page);await card(page).waitFor();
    let now=await state(page);
    assert.deepEqual([now.tab,now.open,now.games,now.rating],["aprender",false,[],500],"no defeat, no lost rating and no game opened by itself");
    assert.match(await card(page).textContent(),/Partida em andamento.*Lance 3.*O relógio fica parado/s);
    await page.waitForTimeout(1500);
    // Also in Play, and it continues from the same move with the clock where it was.
    await page.evaluate(()=>selectTab("jogar"));await resume(page).click();
    now=await state(page);assert.deepEqual([now.tab,now.open,now.moves,now.mode],["jogar",true,before.moves,"bot"]);
    assert.ok(now.left.w<=before.left.w&&now.left.w>before.left.w-7500,"clock "+before.left.w+" -> "+now.left.w);
    assert.equal(await card(page).count(),0);
    // Reload with the board open.
    await page.reload();await page.evaluate(()=>historyReady);await card(page).waitFor();assert.deepEqual((await state(page)).games,[]);
    // Starting another asks first; going back keeps it; the choice to abandon is what counts as a defeat.
    await start(page,"2p",[0,0]);const dialog=page.locator("#openMatchDialog");await dialog.waitFor();
    assert.match(await dialog.textContent(),/conta como derrota/);await dialog.getByRole("button",{name:"Voltar"}).click();assert.deepEqual((await state(page)).games,[]);
    await start(page,"2p",[0,0]);await dialog.getByRole("button",{name:"Abandonar e começar outra"}).click();
    now=await state(page);assert.deepEqual([now.games,now.rating,now.open,now.mode,now.moves],[["Abandono"],480,true,"2p",[]]);
    // Two players: closed through the page, then finished once and only once.
    for(const san of ["f3","e5","g4"])await move(page,san);
    await page.close();page=await browser.contexts()[0].newPage();page.setDefaultTimeout(20000);page.on("pageerror",error=>errors.push(error.message));await reopen(page);
    await resume(page).click();assert.deepEqual((await state(page)).moves,["f3","e5","g4"]);await move(page,"Qh4#");
    assert.deepEqual((await state(page)).games,["Pretas venceram","Abandono"]);await page.reload();await page.evaluate(()=>historyReady);await page.waitForTimeout(300);
    assert.deepEqual((await state(page)).games,["Pretas venceram","Abandono"]);assert.equal(await card(page).count(),0);
    // Killed between the end of the game and the history confirming it.
    await page.evaluate(()=>{const real=queueHistoryWrite;window.queueHistoryWrite=()=>new Promise(()=>{});try{queueHistoryWrite=()=>new Promise(()=>{});}catch(_){}void real;});
    await start(page,"2p",[0,0]);for(const san of ["f3","e5","g4","Qh4#"])await move(page,san);await page.waitForTimeout(1200);await kill();
    page=await launch();await reopen(page);await page.waitForFunction(()=>H.length===3);
    assert.deepEqual((await state(page)).games,["Pretas venceram","Pretas venceram","Abandono"]);
    await page.waitForFunction(()=>localStorage.getItem("lcOpenMatch")===null);await page.reload();await page.evaluate(()=>historyReady);await page.waitForTimeout(300);assert.equal((await state(page)).games.length,3);
    // The same finished match offered again (restored backup, old copy) is recognised by its identity.
    await page.evaluate(()=>localStorage.setItem("lcOpenMatch",JSON.stringify({v:1,id:H[0].match,done:H[0]})));await page.reload();await page.evaluate(()=>historyReady);await page.waitForTimeout(300);
    assert.equal((await state(page)).games.length,3);
    // Damaged data: nothing breaks, nobody is punished, and it is said once.
    for(const bad of ["{","null","[]",'{"v":1}','{"v":1,"id":"'+"a".repeat(32)+'","moves":["e4"],"fen":"x","mode":"bot","time":[10,0]}','{"v":1,"id":"'+"a".repeat(32)+'","done":{"mv":["Ke9"]}}']){
      await page.evaluate(bad=>localStorage.setItem("lcOpenMatch",bad),bad);await page.reload();await page.evaluate(()=>historyReady);
      if(bad!=="null"){await card(page).waitFor({timeout:5000}).catch(()=>assert.fail("not explained: "+bad));assert.match(await card(page).textContent(),/Seu rating não mudou/,bad);await page.getByRole("button",{name:"Entendi"}).click();}
      else await page.waitForTimeout(400);
      now=await state(page);assert.deepEqual([now.games.length,now.rating],[3,480],bad);
    }
    // While hidden the clock does not run; when it returns it goes on.
    await start(page,"2p",[1,0]);
    const hidden=await page.evaluate(async()=>{
      const turn=value=>{Object.defineProperty(document,"hidden",{configurable:true,value});document.dispatchEvent(new Event("visibilitychange"));};
      turn(true);const left=clock.left.w;await new Promise(done=>setTimeout(done,900));const still=currentTime("w");turn(false);await new Promise(done=>setTimeout(done,400));const after=currentTime("w");delete document.hidden;return {left,still,after,open:gameInProgress()};
    });
    assert.ok(hidden.open&&hidden.left===hidden.still&&hidden.after<hidden.still,JSON.stringify(hidden));
    // A second window neither offers nor overwrites the match of the first.
    await move(page,"e4");const other=await browser.contexts()[0].newPage();await openWorkspace(other,base);await other.evaluate(()=>historyReady);await other.waitForTimeout(400);
    assert.equal(await card(other).count(),0);await other.close();
    // Opening test: continues with its line; the wrong move is still noticed.
    await page.evaluate(()=>{recordAbandonment();gameOptions();});
    const exam=await page.evaluate(async()=>{
      const opening=OP.find(item=>item.lado==="w");CO=opening;KEY=opening.id;SIDE="w";L.splice(0,L.length,...opening.b.mv);startExam();await fmove(L[0][0]);return {correct:exam.correct,name:exam.name,moves:g.history()};
    });
    await page.reload();await page.evaluate(()=>historyReady);await resume(page).click();
    assert.deepEqual(await page.evaluate(()=>({correct:exam.correct,name:exam.name,moves:g.history()})),exam);assert.ok(await page.locator("#examPanel").isVisible());
    await page.evaluate(()=>{recordAbandonment();gameOptions();});
    // Diagnostic game: continues with its record of times, or ends without punishment.
    await page.evaluate(()=>{selectTab("jogar");mode="diagnostic";timeChoice=[10,0];newGame();});await move(page,"e4");const plies=await page.evaluate(()=>BS.assessment.plies.length);
    await page.reload();await page.evaluate(()=>historyReady);await resume(page).click();assert.equal(await page.evaluate(()=>BS.assessment.plies.length),plies);await move(page,"d4").catch(()=>move(page,"a3"));
    assert.equal(await page.evaluate(()=>BS.assessment.plies.length),plies+2);await page.evaluate(()=>{recordAbandonment();gameOptions();});
    // The abandoned game reaches the history a few milliseconds later, and only then leaves this device.
    await page.waitForFunction(()=>localStorage.getItem("lcOpenMatch")===null);
    const games=(await state(page)).games.length;
    await page.evaluate(()=>localStorage.setItem("lcOpenMatch",JSON.stringify({v:1,diagnosticStopped:true})));await page.reload();await page.evaluate(()=>historyReady);await card(page).waitFor();
    assert.match(await card(page).textContent(),/Ela não conta/);now=await state(page);assert.deepEqual([now.games.length,now.rating],[games,480]);await page.getByRole("button",{name:"Entendi"}).click();
    // A restored backup replaces the history and keeps the match; another account on the device can go on with it.
    await start(page,"2p",[3,2]);for(const san of ["f3","e5","g4"])await move(page,san);await page.reload();await page.evaluate(()=>historyReady);await card(page).waitFor();
    await page.evaluate(()=>applySavedValues({lch:[{m:"2p",variant:"2p",mv:["d4","d5"],r:"Empate",d:"1/1/26",fav:0}],lcr:{me:480,n:1}}));await page.reload();await page.evaluate(()=>historyReady);
    await page.evaluate(()=>{onlineRoom.session={userId:"outra-conta",token:"x",expiresAt:Date.now()+9e5};openMatch.refresh();});await resume(page).click();await page.evaluate(()=>{onlineRoom.session=null;});await move(page,"Qh4#");
    assert.deepEqual((await state(page)).games,["Pretas venceram","Empate"]);await page.waitForTimeout(300);await page.reload();await page.evaluate(()=>historyReady);await page.waitForTimeout(300);assert.equal((await state(page)).games.length,2);assert.equal(await card(page).count(),0);
    // Abandoning from the card, in the three languages, at the narrowest width.
    await page.setViewportSize({width:320,height:640});
    for(const language of ["pt-BR","en","es"]){
      await page.evaluate(language=>{prefs.language=language;savePrefs();applyPrefs();},language);await start(page,"fixed",[5,3],{bot:"leo"});
      if(await page.evaluate(()=>g.turn()===BS.c))await page.evaluate(()=>fmove(g.moves()[0]));await page.waitForFunction(()=>!lock);
      await page.reload();await page.evaluate(()=>historyReady);await card(page).waitFor();
      assert.ok(await page.evaluate(()=>{const box=document.querySelector("#openMatch");return box.scrollWidth<=box.clientWidth&&document.documentElement.scrollWidth<=innerWidth&&[...box.querySelectorAll("button")].every(item=>item.getBoundingClientRect().height>=48);}));
      const count=(await state(page)).games.length;await page.locator('#openMatch [data-open-match="abandon"]').click();await page.locator("#confirmLeave").click();
      now=await state(page);assert.deepEqual([now.games.length,now.games[0],now.open,now.rating],[count+1,"Abandono",false,480]);assert.equal(await card(page).count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log("Partida em andamento: fechar, recarregar, matar, fim interrompido, dado estragado, duas janelas, prova, diagnóstico e abandono, sem perder nem repetir partida.");
  }finally{await browser?.close().catch(()=>{});if(child&&child.exitCode===null&&child.signalCode===null){const ended=new Promise(done=>child.once("exit",done));child.kill("SIGKILL");await ended;}
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:200});}catch(_){/* a helper process of the browser may still be closing */}}
})().catch(error=>{console.error(error);process.exitCode=1;});
