// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A Arena continua de onde parou mesmo quando o app é fechado: tabuleiros, relógios, rodada, placar e torneio inteiro.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{acceptQuestions,openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(base).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));await acceptQuestions(page);
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    await openWorkspace(page,base);
    const reopen=async()=>{await page.reload();await page.evaluate(()=>historyReady);};
    const choose=(id,value)=>page.locator("#"+id).selectOption(value);
    const state=()=>page.evaluate(()=>({selected:arena.selected,archive:arena.session.archive.length,round:arena.session.cup?.round,results:arena.session.cup?.results.length,points:arena.session.points,streak:arena.session.streak,
      boards:arena.session.boards.map(board=>({moves:board.chess.history(),human:board.human,rating:board.rating,end:board.end,players:board.players&&[board.players.w.name,board.players.b.name]}))}));
    // O Maia fica quieto: a prova é do que a pessoa deixou, não do que o motor escolhe.
    const quiet=()=>page.evaluate(()=>{window.arenaPump=async()=>{};});

    // Simultânea com relógio e tabuleiros diferentes.
    await page.evaluate(()=>selectTab("arena"));await quiet();
    await choose("arenaCount","3");await choose("arenaColors","w");await choose("arenaTime","5+3");await page.locator("#arenaCustom summary").click();await choose("arenaBoardTime1","0");await choose("arenaBoardRating2","1400");
    await page.locator("#arenaStart").click();
    await page.evaluate(()=>{arena.session.auto=false;for(const [index,line] of [["e4","e5","Nf3"],["d4","d5"],["c4"]].entries())for(const san of line)arenaMoveOn(arena.session.boards[index],san);arena.selected=2;arena.session.boards[0].left.w=100000;arenaDraw();});
    const left=await state();
    await reopen();assert.equal(await page.evaluate(()=>arena.session),null,"nothing runs before the Arena opens");assert.equal(await page.evaluate(()=>playerStudy.available()),true);
    await page.evaluate(()=>selectTab("jogar"));assert.match(await page.locator("#playOpenArena").innerText(),/Sessão em andamento/);
    await page.evaluate(()=>{window.arenaPump=async()=>{};});await page.locator("#playOpenArena").click();
    assert.deepEqual(await state(),left);
    const clocks=await page.evaluate(()=>arena.session.boards.map(board=>[arenaClock(board).w,board.anchor!==null]));
    assert.ok(clocks[0][0]>90000&&clocks[0][0]<=100000,"the clock waits while the app is closed: "+clocks[0][0]);assert.equal(clocks[1][0],null);assert.ok(clocks.every(([,running])=>running));
    assert.equal(await page.locator(".arena-card").count(),3);assert.match(await page.locator("#arenaStatus1").innerText(),/./);

    // Uma partida acabada vai uma vez só para o histórico, mesmo fechando logo depois.
    await page.evaluate(async()=>{const board=arena.session.boards[2];board.human="b";board.chess=new Chess();for(const san of ["f3","e5","g4","Qh4#"])arenaMoveOn(board,san);arenaDraw();await historyWrites;});
    const games=await page.evaluate(()=>H.length);assert.equal(games,1);
    await reopen();await quiet();await page.evaluate(()=>selectTab("arena"));await page.evaluate(()=>historyWrites);
    assert.equal(await page.evaluate(()=>arena.session.boards[2].end),"Vitória");assert.equal(await page.evaluate(()=>H.length),games);
    // Encerrada, não volta mais.
    await require("./navigation-helpers.cjs").closeEndCard(page,false);await page.locator("#arenaStop").click();assert.equal(await page.evaluate(()=>localStorage.getItem("lcArena")),null);await reopen();await page.evaluate(()=>selectTab("arena"));assert.equal(await page.locator("#arenaStart").count(),1);

    // Torneio: fecha entre as rodadas e no meio de uma; o placar e a rodada seguem, e o fim conta uma vez.
    await quiet();await page.evaluate(()=>{const format=document.querySelector("#arenaFormat");format.value="robin";format.onchange();});
    assert.deepEqual(await page.evaluate(()=>["#ttl","#appHeaderTitle"].map(q=>document.querySelector(q).textContent)),["Torneios","Torneios"],"a barra e o título com o mesmo nome");await page.locator("#arenaStart").click();
    // Um tabuleiro só: ele e o relógio cabem na primeira tela do celular, sem a miniatura por cima.
    const first=await page.evaluate(()=>{const main=document.querySelector("#appMain"),r=q=>document.querySelector(q).getBoundingClientRect(),bar=document.querySelector("#appNav").getBoundingClientRect().top;return {n:arena.session.boards.length,scroll:main.scrollTop,top:r("#board").top>=0,board:r("#board").bottom<=bar,clock:r("#arenaActiveClock").bottom<=bar,mini:document.querySelector("#arenaBoards").getClientRects().length};});
    if(first.n===1)assert.deepEqual(first,{n:1,scroll:0,top:true,board:true,clock:true,mini:0});else assert.fail("o torneio de três começou com "+first.n+" tabuleiros");
    // O mesmo nome a sessão inteira, no meio da tela, com a volta à esquerda; "sem relógio" se diz uma vez só.
    const heading=()=>page.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),range=document.createRange(),main=r("#competitionHeading");range.selectNodeContents(document.querySelector("#ttl"));const words=range.getBoundingClientRect();
      return {name:document.querySelector("#ttl").innerText,off:Math.abs(words.left+words.right-main.left-main.right)<=2,back:r("#competitionBack").left-main.left<=2,pace:arenaSelectedHTML(arena.session,{...arena.session.boards[0],time:[0,0]}).includes("arena-pairing")};});
    for(const [width,height] of [[320,640],[800,1280],[1280,800],[390,844]]){await page.setViewportSize({width,height});await page.evaluate(()=>draw());assert.deepEqual(await heading(),{name:"Torneios",off:true,back:true,pace:false},width+"x"+height);
      // O tabuleiro inteiro na primeira tela; em pé, na largura toda, com o resto embaixo.
      const fit=await page.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),nav=document.querySelector("#appNav").getBoundingClientRect(),b=r("#board"),side=r("#sidePanel");return {whole:b.bottom<=(nav.width<innerWidth/2&&nav.height>innerHeight/2?innerHeight:nav.top),wide:innerWidth>innerHeight||b.width>=innerWidth*.85&&side.top>=b.bottom};});
      assert.deepEqual(fit,{whole:true,wide:true},"tabuleiro em "+width+"x"+height);}
    // No tablet de verdade, deitado: a miniatura do único tabuleiro também não aparece ali.
    const touch=await browser.newContext({viewport:{width:1280,height:752},serviceWorkers:"block",hasTouch:true,isMobile:true}),tablet=await touch.newPage();
    await acceptQuestions(tablet);await touch.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());await openWorkspace(tablet,base);
    await tablet.evaluate(()=>{selectTab("arena");window.arenaPump=async()=>{};const format=document.querySelector("#arenaFormat");format.value="robin";format.onchange();document.querySelector("#arenaStart").click();});
    await tablet.waitForFunction(()=>document.documentElement.dataset.boardFlat==="tablet"&&arena.session);assert.equal(await tablet.evaluate(()=>document.querySelector("#arenaBoards").getClientRects().length),0,"miniatura do tabuleiro que já está na tela");await touch.close();
    // Claro e escuro têm botão nesta tela: ele responde também no meio da partida, e as outras escolhas de aparência esperam o fim.
    const look=()=>page.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.lmPalette]),before=await look();
    await page.locator("#appTheme").click();const after=await look();assert.notEqual(after[0],before[0],"o botão de claro e escuro não fez nada");assert.equal(after[1],before[1]);
    await page.locator("#appTheme").click();assert.deepEqual(await look(),before);
    const finish=()=>page.evaluate(()=>{for(const board of arena.session.boards)if(!board.end){board.winner=board.human||"w";board.end="Vitória";board.reason="Xeque-mate";board.anchor=null;}arenaDraw();});
    for(let round=1;;round++){
      const now=await state();assert.equal(now.round,round);
      await reopen();await quiet();await page.evaluate(()=>selectTab("arena"));assert.deepEqual(await state(),now,"round "+round);
      await finish();const scored=await page.evaluate(()=>[arena.session.cup.results.length,JSON.stringify(tournamentTable(arena.session.cup)),arena.session.noticeId]);
      await reopen();await quiet();await page.evaluate(()=>selectTab("arena"));
      assert.deepEqual(await page.evaluate(()=>[arena.session.cup.results.length,JSON.stringify(tournamentTable(arena.session.cup)),arena.session.noticeId]),scored,"a round closed after its end is not counted twice");
      if(await page.evaluate(()=>arena.session.cup.finished))break;
      await require("./navigation-helpers.cjs").closeEndCard(page,false);await page.locator("#arenaRound").click();assert.ok(round<8);
    }
    // Acabada e ainda não fechada: a tela Jogar diz que há resultados, e não que a sessão segue, também depois de reabrir.
    const label=()=>page.evaluate(()=>{selectTab("jogar");return document.querySelector("#playOpenTournamentsDetail").innerText;});
    assert.equal(await label(),"Resultados finais");await reopen();await quiet();assert.equal(await label(),"Resultados finais");await page.evaluate(()=>selectTab("arena"));
    assert.equal(await page.locator("#arenaFinalReport").count(),1);await require("./navigation-helpers.cjs").closeEndCard(page,false);await page.locator("#arenaStop").click();assert.equal(await label(),"Rodadas e classificação");await page.evaluate(()=>selectTab("arena"));

    // Arena por tempo e sobrevivência.
    await page.evaluate(()=>{const format=document.querySelector("#arenaFormat");format.value="timed";format.onchange();});await page.locator("#arenaStart").click();
    await page.evaluate(()=>{arena.session.points=4;arena.session.completed=2;arena.session.deadline-=60000;});await reopen();await quiet();await page.evaluate(()=>selectTab("arena"));
    const timed=await page.evaluate(()=>[arena.session.points,arena.session.completed,timedArenaLeft(arena.session)]);assert.deepEqual(timed.slice(0,2),[4,2]);assert.ok(timed[2]>530000&&timed[2]<=540000,String(timed[2]));
    await require("./navigation-helpers.cjs").closeEndCard(page,false);await page.locator("#arenaStop").click();

    // Registro estragado, de outra versão ou de lances impossíveis: a Arena abre para começar outra, e nada fica no caminho.
    for(const bad of ["{","null",'{"v":2}','{"v":1,"format":"robin","archive":[],"boards":[{}],"durationLeft":0}','{"v":1,"format":"simultaneous","archive":[],"durationLeft":0,"boards":[{"moves":["e5"],"fen":"x","time":[0,0],"human":"w","left":{"w":null,"b":null}}]}']){
      await page.evaluate(bad=>{localStorage.setItem("lcArena",bad);selectTab("jogar");selectTab("arena");},bad);
      assert.equal(await page.locator("#arenaStart").count(),1,bad);assert.equal(await page.evaluate(()=>localStorage.getItem("lcArena")),null,bad);
    }
    // Sem espaço no aparelho: a Arena segue.
    await page.evaluate(()=>{const real=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==="lcArena")throw new DOMException("full","QuotaExceededError");return real.call(this,key,value);};});
    await page.locator("#arenaStart").click();await page.evaluate(()=>arenaMoveOn(arena.session.boards[0],arena.session.boards[0].chess.moves()[0]));assert.equal(await page.evaluate(()=>arena.session.boards[0].chess.history().length),1);
    assert.deepEqual(errors,[]);await context.close();
    console.log("Arena: volta depois de fechar o app, com tabuleiros, relógios, rodadas e placar; nada em dobro e nada estragado no caminho.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
