// SPDX-License-Identifier: AGPL-3.0-only
// Voltar da revisão leva de onde se veio: o resultado da partida, a sala, ou o mesmo ponto da lista. E o caminho até a partida:
// o tempo de verdade antes de começar, um atalho só para Arena e simultâneas, e os lances abertos no computador.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace,closeEndCard}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const open=async(width,height)=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);await page.evaluate(()=>historyReady);
    return {page,end:async()=>{assert.deepEqual(errors,[]);await context.close();}};
  };
  const mate=page=>page.evaluate(async()=>{selectTab("jogar");mode="2p";timeChoice=[10,0];lastGame={setup:{mode:"2p",group:2,time:2,bot:null,profile:null},option:[10,0]};newGame();for(const move of ["f3","e5","g4","Qh4#"])await fmove(move);});
  const way={seta:page=>page.locator("#reviewFocusBack").click(),aparelho:page=>page.evaluate(()=>void lanceNativeBack())};
  const parts=[];
  for (const [width,height] of [[390,844],[844,390],[1366,768]]) for (const name of Object.keys(way)) parts.push(async()=>{
    const {page,end}=await open(width,height);
    // Resultado → revisão → o mesmo resultado, sem o cartão outra vez, com o relógio parado onde estava; e dali jogar de novo.
    await mate(page);const time=await page.evaluate(()=>[clock.left.w,clock.left.b].map(Math.round));
    await page.waitForTimeout(400);await page.locator("#boardCard .main").click();await page.waitForFunction(()=>tab==="rev");await page.evaluate(()=>go(2));
    await way[name](page);await page.waitForFunction(()=>tab==="jogar");
    assert.deepEqual(await page.evaluate(()=>[matchOpen,outcome.reason,g.in_checkmate(),g.history().length,boardCard.key,H.length,$("#gameResultSummary").checkVisibility(),$("#openResultReview").checkVisibility()]),[true,"Xeque-mate",true,4,null,1,true,true]);
    assert.deepEqual(await page.evaluate(()=>[clock.left.w,clock.left.b].map(Math.round)),time);
    await page.locator("#openResultReview").click();await way[name](page);assert.equal(await page.evaluate(()=>tab==="jogar"&&Boolean(outcome)),true,"de novo");
    await page.locator("#playAgain").click();await page.waitForFunction(()=>matchOpen&&!outcome);assert.equal(await page.evaluate(()=>H.length),1);
    await page.evaluate(()=>{recordAbandonment();matchOpen=false;});
    // Histórico: a busca, a página, o ponto da lista e a linha.
    await page.evaluate(async()=>{for(let i=0;i<34;i++)await addHistoryGame({m:"2p",r:"1-0",time:"10+0",d:"",playedAt:Date.now()-i*6e4,mv:["e4","e5","Nf3"]});selectTab("hist");await historyShown;$("#historySearch").value="1";$("#historySearch").dispatchEvent(new Event("input"));});
    await page.waitForTimeout(500);
    const was=await page.evaluate(()=>{const rows=[...document.querySelectorAll(".history-open")].filter(node=>node.getClientRects().length);$("#appMain").scrollTop=rows[6].getBoundingClientRect().top+$("#appMain").scrollTop-200;const at={page:historyPage,search:historySearch,scroll:$("#appMain").scrollTop,row:[...document.querySelectorAll(".history-open")].indexOf(rows[6])};rows[6].click();return at;});
    assert(was.scroll>50);await page.waitForFunction(()=>tab==="rev");await way[name](page);await page.waitForFunction(()=>tab==="hist"&&document.querySelector(".history-open"));await page.waitForTimeout(150);
    assert.deepEqual(await page.evaluate(()=>({page:historyPage,search:$("#historySearch").value,scroll:$("#appMain").scrollTop,row:[...document.querySelectorAll(".history-open")].indexOf(document.activeElement)})),was);
    // Sala: a volta é para a sala que acabou.
    await page.evaluate(async()=>{const room={code:"d".repeat(24),side:"w",status:"over",revision:3,turn:"w",moves:["e2e4","e7e5"],pace:"blitz",clock:{w:176000,b:179000},matchmaking:false,rated:false,occupied:{w:true,b:true},players:{w:{username:"torre"},b:{username:"bispo"}},result:"1-0",reason:"desistência"};
      selectTab("online");Object.assign(onlineRoom,{connected:true,session:null,room,received:performance.now(),position:roomBoard(room).position,endSeen:new Set([room.code])});openHistoryGame(H[0]);});
    await way[name](page);assert.deepEqual(await page.evaluate(()=>[tab,onlineRoom.room?.code]),["online","d".repeat(24)]);
    await end();
  });
  parts.push(async()=>{
    // Antes de começar, o tempo que o relógio vai marcar; e ele marca.
    const {page,end}=await open(390,844);await page.evaluate(()=>selectTab("jogar"));
    await page.locator('[data-m="bot"]').click();await page.locator('[data-direct-group="2"][data-direct-option="2"]').click();
    const text=await page.locator("#timePreview").textContent();assert.match(text,/^(\d+) \+ (\d+) · você joga com .+ min.*, incluindo o bônus/);
    const [,base]=text.match(/^(\d+)/),told=Number(text.match(/joga com (\d+) min/)[1]);assert.equal(told,Math.floor(Number(base)*1.5));
    await page.locator("#startConfigured").click();await page.waitForFunction(()=>matchOpen);assert.equal(await page.evaluate(()=>Math.floor((clock.left[BS.c]+999)/60000)),told);
    await page.evaluate(()=>{leaveGame();matchOpen=false;selectTab("jogar");});
    // Um atalho para Arena e simultâneas, com os seis formatos dentro; Torneios continua abrindo no suíço.
    assert.equal(await page.locator("#playOpenSimultaneous").count(),0);await page.locator("#playOpenArena").click();
    assert.deepEqual(await page.locator("#arenaFormat option").evaluateAll(list=>list.map(node=>node.value)),["simultaneous","survival","timed","robin","swiss","knockout"]);assert.equal(await page.locator("#arenaFormat").inputValue(),"simultaneous");assert(await page.locator("#arenaSimulOnline").count());
    await page.evaluate(()=>selectTab("jogar"));await page.locator("#playOpenTournaments").click();assert.equal(await page.locator("#arenaFormat").inputValue(),"swiss");
    // No celular a lista de lances continua recolhida.
    await mate(page);await closeEndCard(page);assert.equal(await page.evaluate(()=>$("#gameScore").open),false);await end();
  });
  parts.push(async()=>{
    const {page,end}=await open(1366,768);const state=()=>page.evaluate(()=>$("#gameScore").open);
    const start=()=>page.evaluate(async()=>{selectTab("jogar");matchOpen=false;mode="2p";timeChoice=[0,0];newGame();await fmove("e4");});
    await start();assert.equal(await state(),true);assert(await page.locator("#gameScore td.last").isVisible());
    await page.locator("#focusBoard").click();assert(await page.locator("#sidePanel").isHidden());await page.locator("#focusBoard").click();assert.equal(await state(),true);
    await page.locator("#gameScore summary").click();await page.evaluate(()=>fmove("e5"));assert.equal(await state(),false,"quem fecha não vê reabrir a cada lance");
    await page.evaluate(()=>{leaveGame();matchOpen=false;draw();});await start();assert.equal(await state(),false,"nem na partida seguinte");
    await page.locator("#gameScore summary").click();await page.evaluate(()=>{leaveGame();matchOpen=false;draw();});await start();assert.equal(await state(),true);
    // Uma partida longa: a lista rola por dentro, o último lance à vista, e nada empurra a página.
    await page.evaluate(async()=>{for(const move of "e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 c4 c6 cxb5 axb5 Nc3 Bb7 Bg5 b4 Nb1 h6 Bh4 c5 dxe5 Nxe4 Bxe7 Qxe7 exd6 Qf6 Nbd2 Nxd6 Nc4 Nxc4 Bxc4 Nb6 Ne5 Rae8".split(" "))await fmove(move);});
    const long=await page.evaluate(()=>{const list=$("#gameScore .game-score-list"),a=list.getBoundingClientRect(),b=$("#gameScore td.last").getBoundingClientRect();return {moves:g.history().length,seen:b.top>=a.top-1&&b.bottom<=a.bottom+1,rolls:list.scrollHeight>list.clientHeight,end:a.bottom<=innerHeight,main:$("#appMain").scrollTop};});
    assert.deepEqual(long,{moves:46,seen:true,rolls:true,end:true,main:0},JSON.stringify(long));
    await end();
  });
  try {const list=parts.slice(),run=async()=>{for (let part;(part=list.shift());) await part();};await Promise.all([run(),run(),run()]);}
  finally {await browser.close();}
  console.log("OK volta da revisão, tempo antes de começar, Arena e simultâneas, lances no computador");
})().catch(error=>{console.error(error);process.exit(1);});
