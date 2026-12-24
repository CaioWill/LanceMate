/* SPDX-License-Identifier: AGPL-3.0-only */
/* The menu answers at once, even with many analysed games: nothing is replayed at a visit, the tutor still chooses the same
   next activity, and each screen comes back as it was left. */
const assert=require("node:assert/strict"), {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH), {openWorkspace}=require("./navigation-helpers.cjs");
const BASE=process.env.LANCE_TEST_URL, GAMES=40, LIMIT=100;

const seed=async count=>{
  let state=7;const random=()=>(state=(state*16807)%2147483647)/2147483647, pick=list=>list[Math.floor(random()*list.length)];
  for (let index=0;index<count;index++) {
    const board=new Chess(), mv=[], an=[];
    while (mv.length<70&&!board.game_over()) {
      const moves=board.moves({verbose:true}), move=pick(moves), best=moves.find(item=>item.captured)??pick(moves), bad=random()<.25;
      mv.push(move.san);
      an.push({san:move.san,from:move.from,to:move.to,b:{from:best.from,to:best.to,san:pt(best.san)},cls:bad?4+Math.floor(random()*3):1,acc:bad?60:99,drop:bad?20:0,
        theme:bad?"material":"position",change:bad?-200:0,gain:0,actual:[move.san],bestLine:[best.san],depth:[12,12],provisional:false,before:20,after:bad?-200:20,source:STOCKFISH_SOURCE,sure:1});
      board.move(move);
    }
    await addHistoryGame({m:"bot",variant:"bot",c:index%2?"b":"w",r:"Pretas venceram",time:"10+0",d:"",playedAt:Date.now()-index*3e6,mv,av:ANALYSIS_VERSION,an});
  }
  await historyWrites;
};
// From the tap to the first frame with the new screen.
const visit=(page,names)=>page.evaluate(async names=>{
  const seen=[], replay=recordMove, squares=drawSquares;let moves=0, boards=0;
  recordMove=(...args)=>{moves++;return replay(...args);};drawSquares=(...args)=>{boards++;return squares(...args);};
  for (const name of names) {
    moves=boards=0;
    const start=performance.now();
    document.querySelector('#appNav [data-t="'+name+'"]').click();
    const work=performance.now()-start;
    await new Promise(done=>requestAnimationFrame(()=>{const channel=new MessageChannel();channel.port1.onmessage=done;channel.port2.postMessage(0);}));
    const painted=performance.now()-start;
    await new Promise(done=>setTimeout(done,500));
    seen.push({name,work:Math.round(work),painted:Math.round(painted),moves,boards});
  }
  recordMove=replay;drawSquares=squares;
  return seen;
},names);
const middle=list=>[...list].sort((a,b)=>a-b)[Math.floor(list.length/2)];

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const context=await browser.newContext({viewport:{width:390,height:700},hasTouch:true,isMobile:true,serviceWorkers:"block"});
  const page=await context.newPage(), errors=[];page.on("pageerror",error=>errors.push(error.message));
  await openWorkspace(page,BASE);await page.evaluate(()=>historyReady);
  await page.evaluate(seed,GAMES);await page.reload();await page.evaluate(()=>historyReady);
  await page.waitForFunction(()=>journeySample?.games?.length===20);await page.waitForTimeout(500);

  // Speed. The first round only makes each screen once.
  const round=["jogar","analysis","more","aprender"], device=await context.newCDPSession(page);
  await visit(page,round);
  await device.send("Emulation.setCPUThrottlingRate",{rate:6});
  const seen=await visit(page,[...round,...round,...round,...round,...round]);
  await device.send("Emulation.setCPUThrottlingRate",{rate:1});
  for (const name of round) {
    const list=seen.filter(item=>item.name===name), painted=middle(list.map(item=>item.painted));
    console.log(name+": "+painted+" ms até aparecer, com o processador 6 vezes mais lento");
    assert.ok(painted<LIMIT,name+" "+JSON.stringify(list));
    assert.ok(list.every(item=>item.moves===0&&item.boards===0),"nothing is replayed or drawn out of sight: "+JSON.stringify(list));
  }

  // The kept reading gives the same answer as reading everything again.
  const same=await page.evaluate(async()=>{
    const plain=value=>JSON.stringify(value,(key,item)=>typeof item==="function"?undefined:item instanceof Map?[...item]:item);
    const games=await loadJourneyTrainingGames(), read=()=>plain([trainingEvidence(games),journeyNext(games),tutorPaths(games)]);
    const kept=read();games.forEach(tutorMemory.forget);
    const fresh=read();
    for (const game of games.slice(0,6)) game.an=game.an.map(row=>({...row,cls:1,theme:"position",change:0,drop:0}));
    const changed=read();games.forEach(tutorMemory.forget);
    return [kept===fresh,changed===read(),kept!==changed];
  });
  assert.deepEqual(same,[true,true,true],"the memory of the games never changes the answer");

  // The same screen, at the same height; another tap goes to the top.
  await visit(page,["more","aprender"]);
  const height=()=>page.evaluate(()=>Math.round($("#appMain").scrollTop));
  await page.evaluate(()=>{$("#learnPageTitle").kept=true;$("#appMain").scrollTop=180;});
  await visit(page,["jogar"]);assert.equal(await height(),0);
  await page.evaluate(()=>{$("#appMain").scrollTop=90;});
  await visit(page,["aprender"]);
  assert.equal(await height(),180);assert.ok(await page.evaluate(()=>$("#learnPageTitle").kept),"the screen was not made again");
  await visit(page,["jogar"]);assert.equal(await height(),90);
  await visit(page,["jogar"]);assert.equal(await height(),0);
  await visit(page,["aprender"]);await visit(page,["aprender"]);assert.equal(await height(),0);
  await page.click('#learnMenu [data-section="curriculum"]');await visit(page,["aprender"]);
  assert.ok(await page.evaluate(()=>$("#learnPageTitle").kept),"coming back from a section too");

  // What changes is shown: another language, a doubt written down, a new rating on the Play screen.
  await page.evaluate(()=>{writeSaved(NOTEBOOK_KEY,[{id:"q1",title:"Por que este lance?",question:"?",fen:new Chess().fen(),createdAt:1}]);});
  await visit(page,["jogar","aprender"]);
  assert.match(await page.textContent("#journeyContent"),/Por que este lance\?/);
  await page.evaluate(()=>{RT.me=1777;});await visit(page,["jogar"]);
  assert.match(await page.textContent("#playConfig"),/1777/);
  // Another pace was picked and not played: the room opens with the usual one.
  await page.locator("[data-default-pace]").first().evaluate(button=>button.click());
  await visit(page,["more","jogar"]);
  assert.equal(await page.locator("[data-default-pace].selected").textContent(),"10 + 5");

  // The board that was not drawn appears complete when it is needed.
  await page.evaluate(()=>{setup.mode="2p";startConfiguredGame([0,0]);});
  await page.waitForFunction(()=>matchOpen);
  assert.equal(await page.locator("#board .pc").count(),32);
  assert.deepEqual(errors,[]);
  await browser.close();
  console.log("PASS menu-speed-browser");
})().catch(error=>{console.error(error);process.exit(1);});
