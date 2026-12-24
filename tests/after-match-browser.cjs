// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A game played on the screen until its end is read by the tutor alone: on the result, after leaving it,
// after giving up, and again when another game interrupted the reading. Only Maia's replies are chosen here.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,goToAppTab}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const failures=[], errors=[], check=(ok,what)=>{if(!ok)failures.push(what);if(process.env.LANCE_SHOW)console.log(ok?"ok  ":"FALHA",what);};
  async function visit(){
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    await context.addInitScript(()=>Object.defineProperty(navigator,"getBattery",{value:async()=>({level:.9,charging:false})}));
    const page=await context.newPage();page.setDefaultTimeout(20000);page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,url);
    await page.evaluate(()=>{prefs.botDelay="0";const replies=["e5","Qh4#"];maiaMove=async(fen,moves)=>moves.find(move=>move.san===replies.find(san=>moves.some(item=>item.san===san)))||moves[0];});
    return page;
  }
  const tap=async(page,...squares)=>{for(const square of squares)await page.locator('#board [data-square="'+square+'"]').click();};
  async function play(page){
    await goToAppTab(page,"jogar");
    await page.locator('#playSetup [data-m="bot"]').click();
    await page.locator("#playSetup button",{hasText:/Sem relógio/}).first().click();
    if(await page.locator("#startConfigured").isVisible().catch(()=>false))await page.locator("#startConfigured").click();
    await page.waitForFunction(()=>gameInProgress());
    // The start made when the app opens has already happened: only the game itself can call the tutor.
    await page.waitForFunction(()=>performance.now()>9000);
  }
  const mine=page=>page.waitForFunction(()=>!lock&&g.turn()===BS.c);
  async function mate(page){
    await play(page);assert.equal(await page.evaluate(()=>BS.c),"w");await tap(page,"f2","f3");await mine(page);await tap(page,"g2","g4");
    await page.waitForFunction(()=>outcome?.reason==="Xeque-mate");
  }
  const readLatest=(page,ms=25000)=>page.waitForFunction(()=>H[0]&&validAnalysis(H[0])&&!unconfirmedMistakes(H[0]).length,null,{timeout:ms}).then(()=>true,()=>false);
  // 1. The player stays on the result: the tutor reads there, and the three lines appear without a tap.
  let page=await visit();await mate(page);
  await page.waitForTimeout(1500);
  check(await readLatest(page),"lê na tela do resultado");
  check(await page.locator('#tutorAfter [data-after="worst"]').waitFor({timeout:6000}).then(()=>true,()=>false),"mostra o resumo do tutor no resultado");
  const panel=await page.evaluate(()=>[$("#tutorAfter").innerText,$("#tutorAfter").hidden,outcome?.reason,tab,H[0].finish===outcome]);
  if(process.env.LANCE_SHOW)console.log(JSON.stringify(panel));
  const next=await page.evaluate(()=>document.querySelector('#tutorAfter [data-after="next"] p')?.textContent??null);
  await goToAppTab(page,"aprender");
  const home=await page.evaluate(async()=>tutorNextStep(await loadTrainingGames())?.title??null);
  check(next===home,"o próximo passo do resultado é o do início: "+next+" | "+home);
  await page.context().close();
  // 2. The player looks at the result for a while and then opens Learn.
  page=await visit();await mate(page);await page.waitForTimeout(1200);await goToAppTab(page,"aprender");
  check(await readLatest(page),"lê depois de sair do resultado");
  await page.context().close();
  // 3. The player gives the game up.
  page=await visit();await play(page);await tap(page,"f2","f3");await mine(page);
  await goToAppTab(page,"aprender");await page.locator("#confirmLeave").click();
  await page.waitForFunction(()=>H[0]?.r==="Abandono");
  check(await readLatest(page),"lê a partida abandonada");
  // 4. Another game starts in the middle of a reading: it stops, and goes on after that game.
  await page.evaluate(async()=>{const read=evalFen;evalFen=async(...rest)=>{await new Promise(done=>setTimeout(done,500));return read(...rest);};await addHistoryGame({m:"bot",variant:"bot",c:"w",r:"Pretas venceram",mv:"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 Nxf7 Qe7 Nxh8 d5".split(" "),playedAt:Date.now(),d:"hoje"});autoAnalysis.start(0);});
  await page.waitForFunction(()=>autoAnalysis.state().running);
  await play(page);await page.waitForTimeout(6000);
  check(await page.evaluate(()=>!autoAnalysis.state().running&&!validAnalysis(H[0])),"não lê durante a partida");
  await goToAppTab(page,"aprender");await page.locator("#confirmLeave").click().catch(()=>{});
  check(await page.waitForFunction(()=>H.every(game=>!game.mv.length||validAnalysis(game)),null,{timeout:40000}).then(()=>true,()=>false),"volta a ler depois da outra partida");
  // 5. Games brought from outside call it too.
  await page.waitForFunction(()=>!autoAnalysis.state().running);await page.waitForTimeout(1500);
  await page.evaluate(()=>addHistoryGame({m:"bot",variant:"bot",c:"w",r:"Pretas venceram",mv:"d4 d5 Bf4 Nf6 Bxc7 Qxc7".split(" "),playedAt:Date.now(),d:"hoje"}));
  check(await readLatest(page),"lê a partida que chegou de fora");
  await page.context().close();
  // 6. Turned off stays off.
  page=await visit();await page.evaluate(()=>{prefs.autoAnalysis="off";});await mate(page);
  await page.waitForTimeout(6000);
  check(await page.evaluate(()=>!validAnalysis(H[0])&&!autoAnalysis.state().running),"desligada, não lê");
  await browser.close();
  assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
  console.log("OK • partida jogada pela tela é lida sozinha: no resultado, ao sair, no abandono e depois de outra partida; desligada, não");
})().catch(error=>{console.error(error);process.exit(1);});
