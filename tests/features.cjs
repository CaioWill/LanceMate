const {acceptQuestions,goToAppTab,openHistory,openPlayDestination,openSettings,openSettingsSection,openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {readFile}=require("node:fs/promises");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const address=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 try {
 const c=await browser.newContext({viewport:{width:920,height:820}});
 const p=await c.newPage();
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await openWorkspace(p,address);await closeLessonCards(p);
 await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:60000});
 await c.setOffline(true);
 await p.reload();
 assert.deepEqual(await p.evaluate(async()=>{
   const text=await document.fonts.load('700 16px Nunito',"Ação, jaque, niño");
   const pieces=await document.fonts.load('16px "Lance Chess Pieces"',"♚♛♜♝♞♟");
   return [text.length,pieces.length];
 }),[1,1]);

 const result=await p.evaluate(async()=>{
   const chess=new Chess();
   const maiaMoves=[];
   const start=chess.fen();
   const moves=chess.moves({verbose:true});
   const first=await maia.evaluate(start,moves.map(moveCode),600,1000);
   const second=await maia.evaluate(start,moves.map(moveCode),2400,1000);
   for (let i=0;i<12;i++) {
     const available=chess.moves({verbose:true});
     const move=await maiaMove(chess.fen(),available,1300,1500,"equilibrado");
     if (!available.some(candidate=>moveCode(candidate)===moveCode(move))) throw Error("Maia selecionou lance inválido");
     maiaMoves.push(chess.move(move.san).san);
   }
   const evalResult=await evalFen(start,"full");
   const ctrl=new AbortController();
   const running=stockfish.search(chess.fen(),searchOptions("deep",{nodes:40000000,signal:ctrl.signal})).catch(e=>e.name);
   const queued=stockfish.search(start,searchOptions("rapid"));
   setTimeout(()=>ctrl.abort(),100);
   const cancel=await running, resumed=await queued;
   const eco=await getOpenings();
   const sequences=[["d4","d5","Nf3","Nf6","Bf4"],["Nf3","d5","d4","Nf6","Bf4"]];
   return {maiaMoves,change:first.some((n,i)=>n!==second[i]), evalResult,cancel,resumed,
     ecos:sequences.map(moves=>{const x=new Chess();moves.forEach(san=>x.move(san));return eco[positionKey(x.fen())];})};
 });
 assert.equal(result.maiaMoves.length,12);
 assert(result.change);
 assert.equal(result.evalResult.source,"Stockfish 19 Lite");
 assert(result.evalResult.nodes>10000&&result.evalResult.candidates.length>=2);
 assert.equal(result.cancel,"AbortError");
 assert.equal(result.resumed.source,"Stockfish 19 Lite");
 assert.deepEqual(result.ecos[0],result.ecos[1]);
 assert.equal(result.ecos[0][0],"D02");
 console.log("Maia real offline: 12 meios-lances legais e rating altera a política. Stockfish real: variantes, nós, cancelamento, drenagem. ECO: transposição D02.");

 const liveFen=await p.evaluate(async()=>{
   const pgn='[Event "Final"]\n[SetUp "1"]\n[FEN "8/7k/8/8/8/8/8/R5K1 b - - 0 42"]\n\n'+
     '42... Kg6 {[%clk 0:02:01]} 43. Ra5 {[%clk 0:03:02]} (43. Ra6 {[%clk 9:59:59]}) Kf6 {[%clk 0:01:59]} *';
   const [game]=parseBroadcastPGN(pgn);
   tab="broadcast";
   broadcast.game=game;
   broadcast.index=3;
   const render=language=>{
     applyUILanguage(language);
     showBroadcastBoard();
     return {moves:[...document.querySelectorAll("[data-live-ply]")].map(button=>button.textContent),
       clocks:[...document.querySelectorAll("#livePlayerBottom .live-recorded-clock strong,#livePlayerTop .live-recorded-clock strong")].map(node=>node.textContent),
       notation:localizedNotation("Bxa7+"), action:document.querySelector("#liveEval").textContent};
   };
   const originalFetch=window.fetch;
   try {
     const pt=render("pt-BR"), en=render("en"), es=render("es");
     const livePly=document.querySelector('[data-live-ply="1"]');
     livePly.focus();
     livePly.click();
     const rewound=[broadcast.index,g.history().at(-1),document.activeElement.dataset.livePly];
     document.querySelector("#liveReturn").click();
     const followed=[broadcast.index,document.querySelector('[data-live-ply][aria-current="step"]').dataset.livePly];
     window.fetch=async()=>new Response("",{status:429});
     await fetchBroadcastTourList();
     const rateLimit=document.querySelector("#liveArea .page-notice [role=status]").textContent;
     window.fetch=async()=>{throw new TypeError("Failed to fetch");};
     await fetchBroadcastTourList();
     const unavailable=document.querySelector("#liveArea .page-notice [role=status]").textContent;
     return {pt,en,es,rewound,followed,rateLimit,unavailable};
   } finally {
     window.fetch=originalFetch;
     applyUILanguage("pt-BR");
     selectTab("aprender");
   }
 });
 assert.deepEqual(liveFen.pt.moves,["Início","Rg6","Ta5","Rf6"]);
 assert.deepEqual(liveFen.en.moves,["Start","Kg6","Ra5","Kf6"]);
 assert.deepEqual(liveFen.es.moves,["Inicio","Rg6","Ta5","Rf6"]);
 assert.deepEqual([liveFen.pt.notation,liveFen.en.notation,liveFen.es.notation],["Bxa7+","Bxa7+","Axa7+"]);
 for (const {clocks} of [liveFen.pt,liveFen.en,liveFen.es]) assert.deepEqual(clocks,["0:01:59","0:03:02"]);
 assert.deepEqual([liveFen.en.action,liveFen.es.action],["Analyze position","Analizar posición"]);
 assert.deepEqual(liveFen.rewound,[1,"Kg6","1"]);
 assert.deepEqual(liveFen.followed,[3,"3"]);
 assert.match(liveFen.rateLimit,/límite temporal de Lichess/);
 assert.match(liveFen.unavailable,/transmisiones no se abrieron/);

 const idle=await p.evaluate(async()=>{
   const chess=new Chess();
   const fen=chess.fen(),moves=chess.moves({verbose:true});
   const maiaWork=maia.evaluate(fen,moves.map(moveCode),1000,1100);
   const stockfishWork=stockfish.search(fen,searchOptions("rapid"));
   const busyProtected=!maia.releaseIdle()&&!stockfish.releaseIdle();
   await Promise.all([maiaWork,stockfishWork]);
   const cached=await evalFen(fen,"full");
   const originalTimer=window.setTimeout;
   Object.defineProperty(document,"hidden",{configurable:true,value:true});
   try {
     window.setTimeout=(callback,delay,...args)=>originalTimer(callback,callback===releaseBackgroundEngines?20:delay,...args);
     document.dispatchEvent(new Event("visibilitychange"));
     await new Promise(resolve=>originalTimer(resolve,75));
     const released=!maia.worker&&!stockfish.worker;
     const preservedCache=(await evalFen(fen,"full"))===cached&&!stockfish.worker;
     return {busyProtected,released,preservedCache};
   } finally {
     window.setTimeout=originalTimer;
     delete document.hidden;
     document.dispatchEvent(new Event("visibilitychange"));
   }
 });
 assert.deepEqual(idle,{busyProtected:true,released:true,preservedCache:true});
 assert(await p.evaluate(async()=>{
   const chess=new Chess();
   const fen=chess.fen(),moves=chess.moves({verbose:true});
   const move=await maiaMove(fen,moves,1000,1100,"equilibrado");
   const result=await stockfish.search(fen,searchOptions("rapid"));
   return !!move&&result?.source==="Stockfish 19 Lite"&&!!maia.worker&&!!stockfish.worker;
 }));

 await openLearnSection(p,"training");
 await p.locator("#trainingMinutes").selectOption("40");
 await p.waitForFunction(()=>playerStudy.plan().trainingMinutes==="40");
 assert.match(await p.locator("#trainingDetails").textContent(),/20 min de puzzles/);
 const plan=await p.evaluate(()=>{
   const before={history:H,rating:progressData.rating,results:progressData.results};
   const games=Array.from({length:2},()=>({m:"bot",c:"w",mv:["e4"],av:ANALYSIS_VERSION,
     an:[{cls:5,b:{from:"e2",to:"e4"},theme:"material"}]}));
   H=games;
   progressData.rating=1720;
   progressData.results=Object.fromEntries(Array.from({length:6},(_,i)=>["p"+i,{solved:true}]));
   const plan=trainingEvidence();
   H=before.history;progressData.rating=before.rating;progressData.results=before.results;
   return plan;
 });
 assert.deepEqual([plan.count,plan.level,plan.paths.active.length],[2,"advanced",0]);
 await goToAppTab(p,"aprender");

 await openLearnSection(p,"lab");
 await p.locator("#labAdvanced").evaluate(node=>{node.open=true;});
 await p.locator("#studioFen").fill("7k/5Q2/6K1/8/8/8/8/8 w - - 0 1");
 await p.locator("#studioLoad").click();
 assert.match(await p.locator("#studioFen").inputValue(),/^7k\/5Q2/);
 await p.locator("#studioEditor").click();
 await p.locator("#editorEmpty").click();
 await p.locator("#editorApply").click();
 assert.match(await p.locator("#editorStatus").textContent(),/dois reis/);
 const place=async (piece,square)=>{
   await p.locator('[data-editor-piece="'+piece+'"]').click();
   await p.locator('#board [aria-label^="'+square+'"]').click();
 };
 await place("bk","h8");
 await place("wk","h6");
 await place("wq","f7");
 assert.equal(await p.locator("#editorFen").inputValue(),"7k/5Q2/7K/8/8/8/8/8 w - - 0 1");
 await p.locator("#editorSide").selectOption("b");
 assert.match(await p.locator("#editorFen").inputValue(),/ b - - /);
 await p.locator("#editorSide").selectOption("w");
 await p.locator("#editorApply").click();
 assert.equal(await p.locator("#studioFen").inputValue(),"7k/5Q2/7K/8/8/8/8/8 w - - 0 1");
 await p.locator('#board [aria-label^="f7"]').click();
 await p.locator('#board [aria-label^="g7"]').click();
 assert(await p.evaluate(()=>g.in_checkmate()));

 await goToAppTab(p,"aprender");
 await openLearnSection(p,"endings");
 const playSquare=async (from,to)=>{
   await p.locator('#board [aria-label^="'+from+'"]').click();
   await p.locator('#board [aria-label^="'+to+'"]').click();
 };
 // Guided endings: reading, a wrong answer explained, the right one, and the summary.
 await p.locator('[data-study="torre"]').first().click();
 await p.locator("#guideNext").waitFor();
 assert.equal(await p.locator("#studyPositionHeading h2").textContent(),"Mate de torre e rei");
 for (let part=0;part<4;part++) await p.locator("#guideNext").click();
 assert(await p.evaluate(()=>g.in_checkmate()&&studio.guide.index===0));
 await p.evaluate(()=>window.lanceNativeBack());
 const answer=async (id,wrong,right)=>{
   await p.evaluate(id=>openGuide("ending",id,{card:3}),id);
   const start=await p.evaluate(()=>g.fen());
   if (wrong) {
     await playSquare(...wrong);
     assert.equal(await p.evaluate(()=>g.fen()),start);
     assert(await p.locator("#msg .bb.err").count());
   }
   await playSquare(...right);
   assert(await p.evaluate(()=>studio.done&&studio.guide.solved));
   await p.locator("#guideNext").click();
   assert(await p.evaluate(()=>studio.guide.ended));
   await p.evaluate(()=>window.lanceNativeBack());
 };
 await answer("bispo-canto",["f7","e8"],["f7","g7"]);
 await answer("philidor",["a6","a5"],["a6","a1"]);
 await answer("bispos-opostos",["d6","e5"],["d6","c7"]);
 await answer("cavalo-canto",["d3","b4"],["c1","b2"]);
 await answer("dama",["d7","c7"],["d7","b7"]);
 assert.deepEqual(await p.evaluate(()=>["dama","torre"].map(id=>[guideDone("ending",id),guideProgress("ending",id).miss??0,guideProgress("ending",id).due>Date.now()])),[[true,1,true],[false,0,false]]);

 await goToAppTab(p,"aprender");
 await openLearnSection(p,"encyclopedia");
 await p.locator('[data-study="cavalo-sacrificio"]').click();
 await p.locator('[data-guide-part="1"]').click();
 await playSquare("c8","a7");
 assert.deepEqual(await p.evaluate(()=>[studio.done,g.insufficient_material(),g.history()]),[true,true,["Nxa7"]]);
 await p.locator('[data-guide-part="3"]').click();
 await playSquare("b4","a6");
 await p.locator("#guideNext").click();

 await p.reload();
 await openLearnSection(p,"training");
 await p.locator("#trainingMinutes").waitFor();
 assert.equal(await p.getByText("Finais · 6",{exact:true}).count(),1);
 assert.equal(await p.getByText("Hoje · 6",{exact:true}).count(),1);
 assert.deepEqual(await p.evaluate(()=>{
   const now=new Date(2025,1,1,12).getTime(), saved=readSaved("lc",{});
   try {
     writeSaved("lc",{...saved,$training:{"2025-02-01":{endings:2},"2025-01-26":{openings:1},
       "2025-01-25":{puzzles:4},"2025-01-19":{library:1},"2025-01-18":{reviews:7}}});
     const {today,week,previous}=trainingTotals(now);
     return [today.done,week.done,week.active,previous.done,previous.active];
   } finally { writeSaved("lc",saved); }
 }),[2,3,2,5,2]);

 await goToAppTab(p,"aprender");
 await openLearnSection(p,"masters");
 await p.locator('[data-master="0"]').click();
 assert(await p.evaluate(()=>MASTER_GAMES.every(game=>game.variations.length&&game.variations.every(variant=>{
   const position=new Chess();
   return [...game.moves.slice(0,variant.ply),...variant.steps.map(([san])=>san)].every(san=>position.move(san));
 }))));
 await p.locator('#guidedOpen').click();
 assert.equal(await p.locator('.library-reader-score').count(),0);
 const originalFen=await p.evaluate(()=>g.fen());
 assert.equal(await p.evaluate(()=>master.index),14);
 assert.equal(await p.locator('#guidedPrevious').isDisabled(),true);
 await p.keyboard.press('Enter');
 assert.equal(await p.evaluate(()=>g.history().at(-1)),'Qxb7');
 assert.match(await p.locator('#msg').textContent(),/ameaça a torre de a8/);
 const trainingStart=await p.evaluate(()=>({fen:g.fen(),history:g.history(),rating:{...RT},games:H.length}));
 await p.locator('#libraryPlay').click();
 assert.equal(await p.evaluate(()=>g.fen()),trainingStart.fen);
 assert.equal(await p.evaluate(()=>BS.c),'b');
 await playSquare('e7','b4');
 await p.waitForFunction(length=>!lock&&BS.engine==='Maia-3 5M'&&g.history().length===length+2,trainingStart.history.length);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#returnLibrary').click();
 await p.locator('#confirmLeave').click();
 await p.waitForFunction(fen=>Boolean(master)&&g.fen()===fen,trainingStart.fen);
 assert.deepEqual(await p.evaluate(()=>({fen:g.fen(),history:g.history(),rating:{...RT},games:H.length})),trainingStart);
 assert.equal(await p.evaluate(()=>master.variant.cursor),1);
 await p.locator('#guidedNext').click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),'Qb4+');
 await p.locator('#guidedPrevious').click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),'Qxb7');
 await p.locator('#studyBranch').click();
 assert.deepEqual(await p.evaluate(()=>[g.fen(),master.variant]),[originalFen,null]);
 await p.locator('[data-step="end"]').click();
 assert.equal(await p.locator('#libraryPlay').count(),0);
 await p.locator('[data-step="back"]').click();
 await p.locator('#libraryPlay').click();
 await playSquare('d1','d8');
 await p.getByText('Você venceu',{exact:true}).waitFor();
 assert.equal(await p.locator('#openResultReview').isVisible(),false);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#returnLibrary').click();
 await p.waitForFunction(()=>Boolean(master));
 assert.deepEqual(await p.evaluate(()=>[master.index,g.in_checkmate(),H.length,RT]),[32,false,trainingStart.games,trainingStart.rating]);
 if (!await p.locator('#libraryChapters[open]').count()) await p.locator('#libraryChapters summary').click();
 await p.locator('[data-chapter="18"]').click();
 assert(await p.locator('#libraryChapters[open]').count());
 const before=await p.evaluate(()=>g.fen());
 await p.locator("#studyBranch").click();
 await p.evaluate(()=>submitMove(g.moves({verbose:true})[0]));
 assert.notEqual(await p.evaluate(()=>g.fen()),before);
 await p.locator("#studyBranch").click();
 assert.equal(await p.evaluate(()=>g.fen()),before);
 await p.locator("#studyBookmark").click();
 await p.locator("#libraryNote").fill("Comparar a coluna d");
 await p.locator("#libraryNote").blur();
 await p.reload();
 await openLearnSection(p,"masters");
 await p.locator('[data-master="0"]').click();
 assert.equal(await p.locator("#libraryNote").inputValue(),"Comparar a coluna d");

 await p.locator("#libraryExercise").click();
 await p.waitForFunction(()=>master.exercise&&master.index===30);
 assert.equal(await p.locator('.library-reader-score').count(),0);
 assert(await p.evaluate(()=>MASTER_GAMES.every(game=>{
   const position=new Chess(), lesson=libraryLesson(game);
   for (const san of game.moves.slice(0,lesson.ply)) if (!position.move(san)) return false;
   return lesson.moves.every(san=>Boolean(position.move(san)));
 })));
 await p.evaluate(()=>submitMove(g.moves({verbose:true}).find(move=>move.san==="Qb8+")));
 assert.match(await p.locator(".study-tools [role=status]").last().textContent(),/encontrou o lance/);
 const exerciseStart=await p.evaluate(()=>g.fen());
 await p.locator("#watchSolution").click();
 assert.equal(await p.evaluate(()=>g.fen()),exerciseStart);
 assert.equal(await p.locator("#guidedNext").evaluate(button=>button===document.activeElement),true);
 await p.locator("#guidedNext").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Qb8+");
 await p.locator("#guidedNext").click();
 assert.match(await p.locator("#msg").textContent(),/coluna d está aberta/);
 await p.locator("#guidedNext").click();
 assert.equal(await p.evaluate(()=>g.in_checkmate()),true);
 await p.locator("#guidedPrevious").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Nxb8");
 await p.locator("#studyBranch").click();
 assert.deepEqual(await p.evaluate(()=>[g.fen(),master.variant]),[exerciseStart,null]);

 await (await p.locator('#backToLearnList').isVisible()?p.locator('#backToLearnList').click():p.evaluate(()=>window.lanceNativeBack()));
 await p.locator('#libraryTopic').selectOption('endgames');
 assert.equal(await p.locator('[data-master]').count(),1);
 assert.equal(await p.locator('#libraryTopic').evaluate(filter=>filter===document.activeElement),true);
 await p.getByRole('button',{name:/Capablanca × Saviely Tartakower/}).click();
 await p.locator("#libraryChapters summary").click();
 await p.getByRole('button',{name:"Um caminho para o rei",exact:true}).click();
 assert.equal(await p.locator('#ag polygon').count(),3);
 const boardCorner=p.locator('#board button').first();
 const readingPosition=await p.evaluate(()=>g.fen());
 const beforeFlip=await boardCorner.getAttribute("data-square");
 const beforeArrows=await p.locator('#ag polygon').first().getAttribute('points');
 await p.getByRole('button',{name:"Inverter tabuleiro"}).press("Enter");
 assert.equal(await p.locator('#libraryFlip').getAttribute('aria-pressed'),"true");
 assert(await p.locator('#bookFocusLine #libraryFlip').isVisible());
 assert(await p.locator('#bookFocusSteps [data-step="next"]').isVisible());
 assert.notEqual(await boardCorner.getAttribute("data-square"),beforeFlip);
 assert.notEqual(await p.locator('#ag polygon').first().getAttribute('points'),beforeArrows);
 assert.equal(await p.evaluate(()=>g.fen()),readingPosition);
 await p.getByRole('button',{name:"Abrir variante comentada: Contrajogo na ala da dama"}).click();
 assert.equal(await p.evaluate(()=>master.index),71);
 for (let i=0;i<8;i++) await p.locator("#guidedNext").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Rxd5");
 await p.locator("#studyBranch").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Kh4");
 await p.getByRole('button',{name:"Abrir variante comentada: Jogar além do abandono"}).click();
 for (let i=0;i<8;i++) await p.locator("#guidedNext").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Qxc7+");
 await p.locator("#studyBranch").click();
 assert.equal(await p.evaluate(()=>g.fen()),"6k1/2R3P1/1pKP4/8/r7/8/8/8 b - - 0 52");
 assert.equal(await p.getByRole('button',{name:"Abrir variante comentada: Jogar além do abandono"}).evaluate(button=>button===document.activeElement),true);
 await p.locator("#libraryExercise").click();
 assert.equal(await p.locator('[data-chapter="68"]').count(),0);
 await playSquare("f3","f2");
 const firstReview=await p.evaluate(()=>savedChapter(master.game).review);
 assert.equal(firstReview.step,-1);
 assert(firstReview.due>Date.now()+9*60000&&firstReview.due<=Date.now()+600000);
 await (await p.locator('#backToLearnList').isVisible()?p.locator('#backToLearnList').click():p.evaluate(()=>window.lanceNativeBack()));
 assert.equal(await p.locator('#libraryTopic').inputValue(),'endgames');
 assert.equal(await p.locator('#libraryReview').count(),0);
 await p.evaluate(()=>{
   persistChapter(MASTER_GAMES[3],{review:{step:-1,due:1}});
   persistChapter(MASTER_GAMES[2],{answered:true});
 });
 await p.reload();
 await openLearnSection(p,"masters");
 assert.match(await p.locator('#libraryReview').textContent(),/Byrne/);
 assert.equal(await p.getByText('2 exercícios disponíveis.',{exact:true}).count(),1);
 await p.evaluate(()=>persistChapter(MASTER_GAMES[2],{review:{step:0,due:Date.now()+DAY}}));
 await p.locator('#learnHome').click();
 await openLearnSection(p,"training");
 await p.locator('#tutorNextStart').filter({hasText:'Revisar partida comentada'}).click();
 assert.equal(await p.evaluate(()=>master.game.id),'capablanca-tartakower-1924');
 assert.equal(await p.evaluate(()=>master.index),68);
 await playSquare("f3","g3");
 assert.match(await p.locator(".study-tools [role=status]").last().textContent(),/encontrou o lance/);
 const nextReview=await p.evaluate(()=>savedChapter(master.game).review);
 assert.equal(nextReview.step,0);
 assert(nextReview.due>Date.now()+23*3600000&&nextReview.due<=Date.now()+86400000);
 assert.deepEqual(await p.evaluate(()=>{
   const now=1000000;
   const first=nextPracticeReview(null,true,now), second=nextPracticeReview(first,true,now);
   const third=nextPracticeReview(second,true,now), fourth=nextPracticeReview(third,true,now);
   return [first,second,third,fourth,nextPracticeReview(fourth,true,now)].map(entry=>(entry.due-now)/DAY);
 }),[1,3,7,14,14]);
 await p.locator("#watchSolution").click();
 for (let i=0;i<9;i++) await p.locator("#guidedNext").click();
 assert.equal(await p.evaluate(()=>g.history().at(-1)),"Kf6");

 await goToAppTab(p,"aprender");
 await openLearnSection(p,"repertoire");
 await p.locator('#repCreate [name=title]').fill("Centro <principal>");
 await p.locator('#repCreate button').click();
 await p.locator('#repLine [name=title]').fill("Linha do peão do rei");
 await p.locator('#repLine [name=line]').fill("1. e4 e5 2. Qh8");
 await p.locator('#repLine button').first().click();
 assert.match(await p.locator('#repStatus').textContent(),/lance 2 das brancas: Qh8/);
 await p.locator('#repLine [name=line]').fill("1. e4 e5 2. Nf3");
 await p.locator('#repLine button').first().click();
 await p.locator('#repLine [name=title]').fill("Linha do peão da dama");
 await p.locator('#repLine [name=line]').fill("1. d4 d5 2. c4");
 await p.locator('#repLine button').first().click();
 const [repertoireDownload]=await Promise.all([p.waitForEvent("download"),
   p.locator("[data-repertoire-export]").first().click()]);
 assert.match(repertoireDownload.suggestedFilename(),/\.pgn$/);
 await p.locator("[data-repertoire-study]").first().click();
 await p.locator("#next").click();
 assert.equal(await p.evaluate(()=>g.history()[0]),"e4");
 await p.locator('[data-p="prova"]').click();
 await p.waitForFunction(()=>Boolean(exam)&&!lock);
 const ratingBefore=await p.evaluate(()=>JSON.stringify(RT));
 const playFromBoard=async (from,to)=>{
   await p.locator('#board [aria-label^="'+from+'"]').click();
   await p.locator('#board [aria-label^="'+to+'"]').click();
   await p.waitForFunction(()=>!lock);
 };
 await playFromBoard("d2","d4");
 assert.equal(await p.evaluate(()=>g.history()[1]),"d5");
 await playFromBoard("c2","c4");
 assert(await p.evaluate(()=>exam.passed&&pp(exam.key).pv===1&&Number.isFinite(pp(exam.key).due)));
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#returnExam").click();
 await p.locator("#confirmLeave").click();
 assert.equal(await p.evaluate(()=>JSON.stringify(RT)),ratingBefore);
 assert.equal(await p.locator("#ttl").textContent(),"Centro <principal>");
 await p.reload();
 await openLearnSection(p,"repertoire");
 await p.locator('[data-repertoire-group]').click();
 assert.equal(await p.locator('[data-repertoire-study]').count(),2);
 assert(await p.evaluate(async()=>{
   const values=Object.fromEntries(DATA_KEYS.filter(key=>key!==REPERTOIRE_KEY).map(key=>[key,readSaved(key,null)]));
   values.lch=(await savedHistory()).entries.map(({game})=>game);
   await restoreData(validateBackup(JSON.stringify({app:"Lance Certo",format:1,values})));
   return readSaved(REPERTOIRE_KEY,[])[0]?.lines.length===2;
 }));
 console.log("Repertório offline: PGN validado e exportado, prova aceita linha alternativa, revisão cadastrada e dados preservados.");

 const pgn=Buffer.from('[Event "Treino"]\n[White "Ana"]\n[Black "Bia"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0');
 await openSettings(p,"settingsAccount");
 await p.locator("#pgnOpen").click();
 await p.locator("#localImport").setInputFiles({name:"treino.pgn",mimeType:"text/plain",buffer:pgn});
 await p.waitForFunction(()=>H[0]?.variant==="pgn");
 await openHistory(p);
 assert.match(await p.locator(".history-open").first().textContent(),/Ana × Bia/);
 const stats=await p.evaluate(()=>{
   const d=86400000, now=Date.now(), base={m:"bot",c:"w",r:"Brancas venceram",opponent:"Maia teste",mv:["e4"]};
   const fixture=[...Array.from({length:5},(_,i)=>({...base,playedAt:now-(i+1)*d})),
     ...Array.from({length:5},(_,i)=>({...base,r:"Pretas venceram",playedAt:now-(i+35)*d})),
     {...base,variant:"prova",playedAt:now-5*d},{...base,d:"Data antiga"}];
   const actual=H;
   H=fixture;statsPeriod="30";const html=statsContent();
   H=actual;statsPeriod="all";
   return {html,legacy:matchDate({d:"03/09/24, 10:50"}),invalid:matchDate({d:"31/02/24"}),
     importDate:matchDate({variant:"pgn",d:"03/09/24"})};
 });
 assert.match(stats.html,/5 vitórias · 0 empates · 0 derrotas em 5 partidas/);
 assert.match(stats.html,/vitórias 0% → 100%/);
 assert.match(stats.html,/Resultados por adversário/);
 assert.equal(stats.legacy,new Date(2024,8,3,10,50).getTime());
 assert.equal(stats.invalid,null);
 assert.equal(stats.importDate,null);
 await p.locator("[data-history-fold=evolution] > summary").click();
 await p.locator("#statsPeriod").selectOption("30");
 assert.match(await p.locator("#statsContent").textContent(),/Período anterior de 30 dias/);
 await p.locator("#statsPeriod").selectOption("all");
 await p.locator(".history-open").first().click();
 await p.locator("#engineReview").click();
 await p.locator("#analysisLevel").selectOption("full");
 await p.locator("#runAnalysis").click();
 await p.waitForFunction(()=>H[0].av===5&&H[0].analysisLevel==="full");
 assert.equal(await p.evaluate(()=>H[0].an.length),4);
 const startingFen="6k1/8/8/8/8/8/6p1/K7 b - - 0 42";
 const customPgn='[Event "Promoção"]\n[SetUp "1"]\n[FEN "'+startingFen+'"]\n[Result "*"]\n\n42... g1=Q+ 43. Ka2 *';
 await openSettings(p,"settingsAccount");
 await p.locator("#pgnOpen").click();
 await p.locator("#localImport").setInputFiles({name:"promocao.pgn",mimeType:"text/plain",buffer:Buffer.from(customPgn)});
 await p.waitForFunction(fen=>H[0]?.initialFen===fen,startingFen);
 await openHistory(p);
 await p.locator(".history-dots").first().click();
 const [positionDownload]=await Promise.all([p.waitForEvent("download"),p.locator(".pgnExport").first().click()]);
 const positionPgn=await readFile(await positionDownload.path(),"utf8");
 assert(positionPgn.includes('[SetUp "1"]')&&positionPgn.includes('[FEN "'+startingFen+'"]')&&positionPgn.includes('42... g1=Q+'));
 await p.locator(".history-open").first().click();
 assert.equal(await p.evaluate(()=>g.fen()),startingFen);
 await p.locator("#engineReview").click();
 assert.match(await p.locator("#ml button").first().textContent(),/^42… g1=D\+/);
 await p.locator("#runAnalysis").click();
 await p.waitForFunction(()=>H[0].an?.length===2);
 assert.deepEqual(await p.evaluate(()=>[H[0].eco,recordTurn(H[0],0),recordTurn(H[0],1)]),[null,"b","w"]);
 assert.equal(await p.evaluate(pgn=>{try {importPGN(pgn);return false;}catch (_) {return true;}},customPgn.replace('[SetUp "1"]\n','')),true);
 const [download]=await Promise.all([p.waitForEvent("download"),openSettings(p,"settingsAccount").then(()=>p.locator("#backupExport").click())]);
 assert.equal(download.suggestedFilename(),"Lance_Certo_Backup.json");
 const backup=await readFile(await download.path(),"utf8");
 assert.equal(await p.evaluate(content=>validateBackup(content).lc.$training[trainingDate(Date.now())].endings,backup),6);
 assert.equal(await p.evaluate(content=>validateBackup(content).lch[0].initialFen,backup),startingFen);
 await p.evaluate(()=>{window.LanceFiles={save() {}};});
 await p.locator("#backupExport").click();
 await p.locator("#fileStatus").getByText("Escolha onde salvar o backup.").waitFor();
 for (const message of ["Exportação cancelada.","Não foi possível salvar o arquivo.","Arquivo salvo."]) {
   await p.evaluate(value=>window.lanceFileSaveStatus(value),message);
   assert.equal(await p.locator("#fileStatus").textContent(),message);
 }
 await p.evaluate(()=>{delete window.LanceFiles;});
 const previousData=await p.evaluate(()=>DATA_KEYS.map(key=>localStorage.getItem(key)));
 const restoreFile=async content=>{
   await p.locator("#backupOpen").click();
   await p.locator("#localImport").setInputFiles({name:"backup.json",mimeType:"application/json",buffer:Buffer.from(content)});
 };
 await restoreFile('{"app":"Lance Certo","format":1,"values":{"lch":[{}]}}');
 await p.waitForFunction(()=>document.querySelector("#fileStatus").textContent.includes("partida em formato inválido"));
 assert.equal(await p.locator("dialog[open]").count(),0);
 assert.deepEqual(await p.evaluate(()=>DATA_KEYS.map(key=>localStorage.getItem(key))),previousData);
 const replacement=JSON.parse(backup);
 replacement.values.lcr={me:1234,n:2};
 await restoreFile(JSON.stringify(replacement));
 await p.locator('dialog[open] button[value="cancel"]').click();
 assert.deepEqual(await p.evaluate(()=>DATA_KEYS.map(key=>localStorage.getItem(key))),previousData);
 await restoreFile(JSON.stringify(replacement));
 await Promise.all([p.waitForEvent("load"),p.locator('dialog[open] button[value="restore"]').click()]);
 await p.evaluate(()=>historyReady);
 assert.deepEqual(await p.evaluate(()=>[RT.me,H[0].initialFen]),[1234,startingFen]);
 assert.deepEqual(errors,[]);
 console.log("FEN, finais, variante reversível, nota e marcador, importação PGN, análise completa e backup: aprovados no navegador.");

 await openSettings(p,"settingsAccess");
 await p.locator('[data-pref=language]').selectOption('en');
 await openPlayDestination(p,"playOpenArena");
 assert.equal(await p.locator('#arenaFormat option:checked').textContent(),'Simul');
 await p.getByRole('combobox',{name:'Boards',exact:true}).selectOption('3');
 await p.locator("#arenaCustom summary").click();
 await p.locator("#arenaBoardRating1").selectOption("1400");
 await p.locator("#arenaBoardTime1").selectOption("3+2");
 await p.locator("#arenaBoardTime2").selectOption("5+3");
 await p.locator("#arenaTime").selectOption("5");
 await p.locator("#arenaCustom summary").click();
 await p.locator("#arenaStart").click();
 assert.deepEqual(await p.evaluate(()=>arena.session.boards.map(board=>[board.rating,board.left[board.human],board.increment])),
   [[1000,300000,0],[1400,180000,2000],[1000,300000,3000]]);
 await p.waitForFunction(()=>arena.session.boards[1].chess.history().length===1);
 assert.match(await p.locator('.arena-card').nth(1).textContent(),/Board 2.*Black/);
 const runningClocks=await p.evaluate(()=>{
   arenaClocks();
   return [...document.querySelectorAll('[data-arena-clock]')].map(node=>node.textContent);
 });
 assert(runningClocks.every(clock=>!clock.includes('0:00')));
 await p.locator('[data-arena-index="1"]').click();
 const clockAfterMove=await p.evaluate(()=>{
   const board=arena.session.boards[arena.selected];
   board.anchor=performance.now()-500;
   const move=board.chess.moves({verbose:true})[0];
   tap(move.from);tap(move.to);
   return {black:board.left.b,plies:arena.session.boards.map(item=>item.chess.history().length)};
 });
 assert(clockAfterMove.black>181200&&clockAfterMove.black<=181500);
 assert.deepEqual(clockAfterMove.plies,[0,2,0]);
 assert.equal(await p.evaluate(()=>arena.selected),0);
 await p.evaluate(()=>{const first=arena.session.boards[0].chess.moves({verbose:true})[0];arenaSubmit(first);});
 await p.waitForFunction(()=>arena.session.boards[0].chess.history().length===2);
 const boards=await p.evaluate(()=>arena.session.boards.map(board=>board.chess.history().length));
 assert(boards[1]>=2);
 assert.deepEqual([boards[0],boards[2]],[2,0]);
 assert.equal(await p.locator(".arena-boards button").count(),3);
 await openSettings(p,"settingsAccess");
 const remaining=await p.evaluate(()=>arena.session.boards.map(board=>[board.anchor,arenaClock(board)]));
 assert(remaining.every(([anchor])=>anchor===null));
 const previousSize=await p.locator('[data-pref=textSize]').inputValue();
 await p.locator('[data-pref=language]').selectOption('es');
 await p.locator('[data-pref=textSize]').selectOption('extra');
 assert.deepEqual(await p.evaluate(()=>arena.session.boards.map(board=>[board.anchor,arenaClock(board)])),remaining);
 await openPlayDestination(p,"playOpenArena");
 assert.match(await p.locator('#arenaControls h2').textContent(),/^Simultánea$/);
 assert.match(await p.locator('.arena-card').nth(2).textContent(),/Tablero 3.*Blancas/);
 console.log("Simultânea: três tabuleiros, relógios e incrementos independentes, Maia compartilhado, avanço automático e retomada em espanhol.");
 await acceptQuestions(p);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#arenaStop").click();
 await p.locator('#arenaFormat').selectOption('swiss');
 assert.equal(await p.getByRole('combobox',{name:'Rondas del suizo',exact:true}).count(),1);
 await p.locator('#arenaStart').click();
 assert.equal(await p.locator('.arena-table caption').textContent(),'Clasificación');
 assert(await p.locator('.arena-table').getByRole('rowheader',{name:'Tú',exact:true}).isVisible());
 const viewport=p.viewportSize();
 await p.setViewportSize({width:320,height:800});
 await p.evaluate(()=>document.fonts.ready);
 assert(await p.locator('#arenaControls').evaluate(panel=>panel.scrollWidth<=panel.clientWidth+1));
 await p.setViewportSize(viewport);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#arenaStop').click();
 await openSettings(p,"settingsAccess");
 await p.locator('[data-pref=language]').selectOption('pt-BR');
 await p.locator('[data-pref=textSize]').selectOption(previousSize);
 await openPlayDestination(p,"playOpenArena");
 await p.locator("#arenaFormat").selectOption("survival");
 await p.locator("#arenaColors").selectOption("w");
 await p.locator("#arenaStart").click();
 await p.evaluate(()=>{
   const board=arena.session.boards[0];
   board.chess=new Chess("7k/5Q2/6K1/8/8/8/8/8 w - - 0 1");
   arenaDraw();
   const mate=board.chess.moves({verbose:true}).find(move=>move.san.endsWith("#"));
   arenaSubmit(mate);
 });
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#arenaNext").click();
 const survival=await p.evaluate(()=>({count:arena.session.boards.length,elo:arena.session.rating,streak:arena.session.streak,
   moves:arena.session.boards[0].chess.history().length}));
 assert.deepEqual(survival,{count:1,elo:1100,streak:1,moves:0});
 console.log("Sobrevivência offline: vitória legal abre uma nova rodada, com Maia configurado 100 pontos acima.");
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#arenaStop").click();
 await p.locator("#arenaFormat").selectOption("robin");
 await p.locator("#arenaCount").selectOption("4");
 await p.locator("#arenaHuman").uncheck();
 await p.locator("#arenaStart").click();
 await p.waitForFunction(()=>arena.session.boards.every(board=>board.chess.history().length>=2));
 assert.equal(await p.locator(".arena-mini i").count(),128);
 assert(await p.evaluate(()=>arena.session.boards.every(board=>board.human===null)));
 const tournamentResults=await p.evaluate(()=>{
   const entrants=[{id:0,name:"Brancas",rating:1200},{id:1,name:"Pretas",rating:1200}];
   const collect=finish=>{
     const cup=newTournament("robin",entrants);
     const session={cup};
     tournamentBoards(session,tournamentNext(cup));
     const [board]=session.boards;
     finish(board);
     arenaScoreRound(session);
     return {winner:board.winner,status:arenaBoardStatus(board),points:tournamentTable(cup).map(({id,points})=>[id,points])};
   };
   const selected=arena.selected;
   try {
     return [collect(board=>{
       for (const san of ["f3","e5","g4","Qh4#"]) arenaMoveOn(board,san);
     }),collect(board=>arenaFlag(board,"w")),collect(board=>{
       board.chess.load("4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1"); arenaFlag(board,"w");
     })];
   } finally {arena.selected=selected;}
 });
 assert.deepEqual(tournamentResults,[
   {winner:"b",status:"Pretas vencem",points:[[1,1],[0,0]]},
   {winner:"b",status:"Pretas vencem por tempo",points:[[1,1],[0,0]]},
   {winner:null,status:"Empate",points:[[0,.5],[1,.5]]}
 ]);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#arenaStop").click();
 await p.locator("#arenaFormat").selectOption("timed");
 await p.locator("#arenaColors").selectOption("w");
 await p.locator("#arenaStart").click();
 assert.match(await p.evaluate(()=>{arenaClocks();return document.querySelector('#arenaRemaining').textContent;}),/^10:00$/);
 await p.evaluate(()=>{
   const board=arena.session.boards[0];
   board.chess.load("7k/5Q2/5K2/8/8/8/8/8 w - - 0 1");
   arenaDraw();
   arenaSubmit(board.chess.moves({verbose:true}).find(move=>move.san.endsWith("#")));
 });
 await p.waitForFunction(()=>arena.session.points===2);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator("#arenaTimedNext").click();
 await p.evaluate(()=>{arena.session.deadline=performance.now()-1;arenaTick();});
 assert(await p.evaluate(()=>arena.session.timedFinished&&arena.session.completed===1&&arena.session.points===2));
 const arenaReport=p.locator('#arenaFinalReport');
 assert.match(await arenaReport.locator('p').textContent(),/Concluídas: 1 · Interrompidas: 1.*1 vitórias · 0 derrotas · 0 empates.*Pontuação: 2/);
 assert.match(await arenaReport.locator('li').nth(0).textContent(),/Rodada 1.*1-0 · Xeque-mate.*1 lance/);
 assert.match(await arenaReport.locator('li').nth(1).textContent(),/Rodada 2.*Interrompida · Tempo da Arena esgotado/);
 await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#arenaStop').click();
 assert.equal(await p.locator('#arenaSavedReport li').count(),2);
 assert(await p.locator('#arenaSavedReport h2').evaluate(node=>node===document.activeElement));
 await p.locator('#arenaFormat').selectOption('timed');
 await p.locator('#arenaTime').selectOption('3+2');
 await p.locator('#arenaColors').selectOption('w');
 await p.locator('#arenaStart').click();
 await p.evaluate(()=>{
   const now=performance.now(), board=arena.session.boards[0];
   board.anchor=now-2000;
   board.left.w=500;
   arena.session.deadline=now-1000;
   arenaTick();
 });
 assert.match(await arenaReport.locator('li').textContent(),/0-1 · Tempo esgotado.*Relógios finais/);
 assert.match(await arenaReport.locator('p').textContent(),/Concluídas: 1 · Interrompidas: 0/);
 console.log("Arena offline: Maia joga nos dois lados de dois tabuleiros, miniaturas, pontuação e prazo.");
 if (process.env.LANCE_SKIP_LICHESS!=="1") {
  await c.setOffline(false);
  if (process.env.LANCE_LICHESS_CURL==="1") {
    await p.route(/^https:\/\/lichess\.org\/api\/broadcast\//,route=>{
      const url=new URL(route.request().url());
      assert(/^\/api\/broadcast\/(top|[A-Za-z0-9]{8}|round\/[A-Za-z0-9]{8}\.pgn)$/.test(url.pathname));
      const data=execFileSync("curl",["-fsSL","--max-time","18",url.href],{maxBuffer:8*1024*1024});
      return route.fulfill({status:200,contentType:url.pathname.endsWith(".pgn")?"text/plain":"application/json",
        headers:{"access-control-allow-origin":"*"},body:data});
    });
  }
  await openPlayDestination(p,"playOpenLive");
  await p.waitForFunction(()=>broadcast.tours.length>0||Boolean(broadcast.error),{},{timeout:30000});
  if (await p.evaluate(()=>Boolean(broadcast.error))) throw Error(await p.evaluate(()=>broadcast.error));
  const id=await p.evaluate(()=>broadcast.tours.find(item=>item.kind==="Encerrados")?.id||broadcast.tours[0].id);
  await p.locator('[data-live-section="events"]').click();
  await p.locator('[data-live-tour="'+id+'"]').click();
  await p.waitForFunction(()=>broadcast.tour?.rounds?.length>0);
  const round=await p.evaluate(()=>[...broadcast.tour.rounds].reverse().find(item=>item.finished)?.id||broadcast.tour.rounds[0].id);
  await p.locator('[data-live-round="'+round+'"]').click();
  await p.waitForFunction(()=>!broadcast.loading);
  const available=await p.evaluate(()=>broadcast.games.length);
  assert(available>0,"rodada oficial precisa retornar partidas válidas");
  await p.evaluate(()=>{applyUILanguage("es");renderBroadcast();});
  await p.locator("[data-live-game]").first().click();
  await p.getByRole("button",{name:"Analizar posición",exact:true}).waitFor();
  await p.locator("#livePrev").click();
  await p.locator("#liveReturn").click();
  assert(await p.evaluate(()=>broadcast.index===broadcast.game.moves.length));
  await p.locator("#liveBranch").click();
  const original=await p.evaluate(()=>({index:broadcast.index,fen:g.fen(),length:broadcast.game.moves.length}));
  if (await p.evaluate(()=>g.game_over())) {
    await p.locator("#livePrev").click();
    await p.locator("#liveBranch").click();
  }
  const branchStart=await p.evaluate(()=>g.fen());
  await p.evaluate(()=>submitMove(g.moves({verbose:true})[0]));
  assert.notEqual(await p.evaluate(()=>g.fen()),branchStart);
  const branchFen=await p.evaluate(()=>g.fen());
  await p.evaluate(()=>broadcastUpdate());
  assert.equal(await p.evaluate(()=>g.fen()),branchFen);
  await p.locator("#liveEval").click();
  await p.waitForFunction(()=>Boolean(broadcast.evaluation)&&!broadcast.analysis);
  assert(await p.locator("#liveWdl").isVisible());
  await p.locator("#liveReturn").click();
  assert.deepEqual(await p.evaluate(()=>({index:broadcast.index,fen:g.fen(),length:broadcast.game.moves.length})),original);
  assert(await p.evaluate(()=>broadcast.branch===null));
  console.log("Lichess ao vivo: catálogo oficial, PGN real, variante isolada, análise e retorno à transmissão.");
  await p.evaluate(()=>applyUILanguage("pt-BR"));
  await c.setOffline(true);
 }
 await p.evaluate(()=>{ H=[]; });
 await goToAppTab(p,"jogar");
 await p.locator('[data-m="mirror"]').click();
 await p.getByText(/São necessárias cinco partidas concluídas/).waitFor();
 await p.locator("dialog[open].app-say button.main").press("Enter");
 await p.locator("#mirrorAvailability").waitFor({state:"detached"});
 const profileTest=await p.evaluate(async()=>{
   const sequence=["d4","d5","Nf3","Nf6","Bf4","e6","e3","c5"];
   const fixture={m:"bot",variant:"bot",c:"w",r:"Empate",mv:sequence};
   const games=Array.from({length:5},()=>({...fixture}));
   const excluded=[{...fixture,variant:"prova"},{...fixture,variant:"mirror"},
     {...fixture,r:"Abandono"},{...fixture,c:"b",mv:["inexistente",...sequence]}];
   H=[...excluded,...games];
   const profile=historyOpeningProfile(H), board=new Chess(), fen=board.fen();
   const moves=board.moves({verbose:true}), preference=profile.preferences.get(positionKey(fen));
   const evaluate=maia.evaluate, random=Math.random;
   try {
     maia.evaluate=async()=>moves.map(move=>move.san==="e4"?0:move.san==="d4"?-.4:-4);
     Math.random=()=>0;
     const base=(await maiaMove(fen,moves,1400,1400,"equilibrado")).san;
     const biased=(await maiaMove(fen,moves,1400,1400,"equilibrado",preference)).san;
     maia.evaluate=async()=>moves.map(move=>move.san==="e4"?0:move.san==="d4"?-2:-4);
     const guarded=(await maiaMove(fen,moves,1400,1400,"equilibrado",preference)).san;
     return [profile.side,profile.games,preference.move,base,biased,guarded,historyOpeningProfile(excluded)];
   } finally { maia.evaluate=evaluate; Math.random=random; }
 });
 assert.deepEqual(profileTest,["w",5,"d2d4","e4","d4","e4",null]);
 const ratingAtStart=await p.evaluate(()=>({...RT}));
 await p.locator('[data-m="mirror"]').click();
 await p.getByText(/posições recorrentes de brancas/).waitFor();
 await p.locator('[data-group="4"]').click();
 await p.waitForFunction(()=>!lock&&BS.engine==="Maia-3 5M"&&g.history().length===1&&BS.c==="b");
await require("./navigation-helpers.cjs").giveUpGame(p);
 assert.equal(await p.evaluate(()=>H[0].variant),"mirror");
 assert.deepEqual(await p.evaluate(()=>RT),ratingAtStart);
 console.log("Bot de repertório: amostra mínima, influência limitada na política, inferência Maia offline e rating preservado.");
 await p.locator('[data-m="2p"]').click();
 await p.locator('[data-group="1"]').click();
 await p.locator('[data-time="3+2"]').click();
 await p.locator('#startConfigured').click();
 await p.evaluate(()=>{
   g.load("4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1");
   clock.stamp=performance.now()-clock.left.w;
   tickClock();
 });
 await p.waitForFunction(()=>Boolean(outcome));
 assert.deepEqual(await p.evaluate(()=>[outcome.headline,clock.left.b]),["Empate",180000]);

 await c.setOffline(true);
 await openSettings(p,"settingsAccess");
 await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption("en");
 assert.equal(await p.locator("html").getAttribute("lang"),"en");
 await openSettingsSection(p,"settingsAccount");await p.getByRole("button",{name:"Export backup",exact:true}).waitFor();
 await p.getByRole("button",{name:"Play",exact:true}).click();
 await p.getByRole("button",{name:/^Local multiplayer/}).click();
 await p.getByRole("button",{name:"Untimed",exact:true}).click();
 await p.getByRole("button",{name:"e2 white pawn",exact:true}).waitFor();
 await p.getByRole("button",{name:"Focus mode",exact:true}).waitFor();
 await playSquare("f2","f3");
 assert.match(await p.locator("#boardStatus").textContent(),/Black to move/);
 await playSquare("e7","e5");
 await playSquare("g2","g4");
 await playSquare("d8","h4");
 await p.getByText("Black wins",{exact:true}).waitFor();
 assert.deepEqual(await p.evaluate(()=>[H[0].r,H[0].finish.reason,H[0].mv.at(-1)]),
   ["Pretas venceram","Xeque-mate","Qh4#"]);
 await openSettings(p,"settingsAccess");
 await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption("es");
 await p.reload();
 await p.evaluate(()=>historyReady);
 assert.equal(await p.locator("html").getAttribute("lang"),"es");
 await p.getByRole("button",{name:"Jugar",exact:true}).click();
 await p.getByRole("button",{name:/^Multijugador local/}).click();
 await p.getByRole("button",{name:"Sin reloj",exact:true}).click();
 await p.getByRole("button",{name:"e2 peón de las blancas",exact:true}).waitFor();
 await playSquare("e2","e4");
 assert.match(await p.locator("#boardStatus").textContent(),/Juegan las negras/);
 await p.getByRole("button",{name:"Abandonar partida",exact:true}).click();
 await p.getByRole("button",{name:"Seguir jugando",exact:true}).click();
 assert.equal(await p.evaluate(()=>g.history().join()),"e4");
 await p.getByRole("button",{name:"Abandonar partida",exact:true}).click();
 await p.getByRole("button",{name:"Abandonar",exact:true}).click();
 await openSettings(p,"settingsAccess");
 await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption("pt-BR");
 assert.equal(await p.locator("html").getAttribute("lang"),"pt-BR");
 await openSettingsSection(p,"settingsAccount");await p.getByRole("button",{name:"Exportar backup",exact:true}).waitFor();
 for (const [language,section,filterName,back,notes,exercise,correct,solution,next] of [
   ["en","Library","Theme","Return to game","My notes","Review exercise","You found the move played in the game.","Show sequence on the board","Next in variation"],
   ["es","Biblioteca","Tema","Volver a la partida","Mis notas","Repasar ejercicio","Encontraste la jugada de la partida.","Ver secuencia en el tablero","Siguiente en la variante"]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   await goToAppTab(p,"aprender");
   await openLearnSection(p,"masters");
   assert.equal(await p.locator("#ttl").textContent(),section);
   await p.getByRole("combobox",{name:filterName,exact:true}).selectOption("endgames");
   await p.getByRole("button",{name:/Capablanca × Saviely Tartakower/}).click();
   await p.locator("#libraryChapters summary").click();
   await p.getByRole("button",{name:language==="en"?"A route for the king":"Una ruta para el rey",exact:true}).click();
   assert.match(await p.locator('#msg .bb [lang="'+language+'"]').textContent(),language==="en"?/The arrows mark/:/Las flechas marcan/);
   // The chapter text stays available, and can be heard, on the following moves.
   await p.locator('#bookFocusSteps [data-step="next"], .master-controls [data-step="next"]').filter({visible:true}).first().click();
      await p.locator('#learnActivity p span[lang="'+language+'"]').filter({
     hasText:language==="en"?"The arrows mark":"Las flechas marcan"
   }).waitFor();
   const narration=await p.evaluate(()=>{
     const voice=VOZ, original=speechSynthesis.speak;
     let request;
     try {
       speechSynthesis.speak=utterance=>{request={language:utterance.lang,text:utterance.text};};
       VOZ=1;
       const read=document.querySelector("#readChapter");
       const disabled=read.disabled;
       try { read.disabled=false;read.click(); }
       finally { read.disabled=disabled; }
       return request;
     } finally {
       VOZ=voice;
       speechSynthesis.speak=original;
     }
   });
   assert.equal(narration.language,language);
   assert.match(narration.text,language==="en"?/The arrows mark/:/Las flechas marcan/);
   assert(await p.evaluate(()=>MASTER_GAMES.every(game=>{
     const three=text=>Array.isArray(text)&&text.length===3&&libraryPassage(text).lang===uiLanguage;
     return Object.values(game.notes).every(three)&&game.chapters.every(({title,text})=>three(title)&&three(text))&&
       libraryVariations(game).every(({title,intro,steps})=>three(title)&&three(intro)&&steps.every(([,text])=>three(text)))&&
       three(libraryLesson(game).question)&&three(libraryLesson(game).takeaway);
   })));
   await p.locator('[data-library-variation="0"]').click();
   assert.equal(await p.locator("#learnActivity").getAttribute("lang"),language);
   await p.getByRole("button",{name:next,exact:true}).click();
   assert.equal(await p.evaluate(()=>g.history().at(-1)),"a6");
   assert.match(await p.locator('#msg .bb [lang="'+language+'"]').textContent(),
     language==="en"?/pawn|knight|b5|queenside/:/peón|caballo|b5|flanco/);
   await p.getByRole("button",{name:back,exact:true}).click();
   await p.getByRole("textbox",{name:notes,exact:true}).fill("Capablanca");
   await p.getByRole("textbox",{name:notes,exact:true}).blur();
   await p.getByRole("button",{name:exercise,exact:true}).click();
   assert.match(await p.locator('.study-tools p span[lang="'+language+'"]').last().textContent(),
     language==="en"?/\?$/:/¿/);
   await playSquare("f3","g3");
   await p.getByText(correct,{exact:false}).waitFor();
   await p.getByRole("button",{name:solution,exact:true}).click();
   await p.getByRole("button",{name:next,exact:true}).click();
   assert.equal(await p.evaluate(()=>g.history().at(-1)),"Kg3");
   assert.match(await p.locator('#msg .bb [lang="'+language+'"]').textContent(),
     language==="en"?/king/i:/rey/i);
   assert.equal(await p.evaluate(()=>savedChapter(master.game).notes[71]),"Capablanca");
   for (const [name,move,firstComment] of [
     [/Morphy ×/, "Qxb7", language==="en"?/queen wins the pawn/:/dama gana el peón/],
     [/Kieseritzky/, "Qxa1+", null],
     [/Byrne ×/, "Qxc3", null]
   ]) {
     await goToAppTab(p,"aprender");
     await openLearnSection(p,"masters");
     assert.equal(await p.locator("#ttl").textContent(),section);
     await p.locator("#libraryTopic").selectOption("all");
     await p.getByRole("button",{name}).click();
     await p.locator("#libraryChapters summary").click();
     await p.locator("[data-chapter='0']").click();
     await p.locator('#msg .bb [lang="'+language+'"]').first().waitFor();
     await p.locator("#guidedOpen").click();
     await p.locator("#guidedNext").click();
     assert.equal(await p.evaluate(()=>g.history().at(-1)),move);
     if (firstComment) assert.match(await p.locator('#msg .bb [lang="'+language+'"]').textContent(),firstComment);
     else assert.equal(await p.locator('#msg .bb [lang="'+language+'"]').textContent(),await p.evaluate(()=>libraryPassage(master.variant.line.steps[0][1]).text));
     await p.getByRole("button",{name:back,exact:true}).click();
     await p.locator("#libraryExercise").click();
     assert.equal(await p.locator('.study-tools p span[lang="'+language+'"]').last().textContent(),
       await p.evaluate(()=>libraryPassage(libraryLesson(master.game).question).text));
   }
   await openSettings(p,"settingsAccess");
 }
 for (const [language,concept,title,wrong,right] of [
   ["en","Checks from behind","Rooks: the Philidor defence",/must be far away/,/As far away as possible/],
   ["es","Jaques por detrás","Torres: la defensa de Philidor",/debe estar lejos/,/Lo más lejos posible/]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   assert(await p.evaluate(()=>{
     const material=[...STUDIES.map(({title})=>title),...CONCEPTS.flatMap(({title,text})=>[title,text])];
     return material.every(text=>UI_MESSAGES[text]?.length===2&&UI_MESSAGES[text].every(translation=>translation.trim()));
   }));
   await goToAppTab(p,"aprender");
   await openLearnSection(p,"encyclopedia");
   await p.getByRole("heading",{name:concept,exact:true}).waitFor();
   assert.equal(await p.locator("#learnMenu").getAttribute("lang"),language);
   await p.locator('[data-study="philidor"]').click();
   await p.getByRole("heading",{name:title,exact:true}).waitFor();
   await p.locator('[data-guide-part="3"]').click();
   const feedback=p.locator('#msg .bb [lang="'+language+'"]');
   const initial=await p.evaluate(()=>g.fen());
   await playSquare("a6","a5");
   assert.match(await feedback.textContent(),wrong);
   assert.equal(await p.evaluate(()=>g.fen()),initial);
   await playSquare("a6","a1");
   assert.match(await feedback.textContent(),right);
   await p.locator("#guideReset").click();
   assert.equal(await p.evaluate(()=>g.fen()),initial);
   await openSettings(p,"settingsAccess");
 }
 for (const [language,title,king,error,countError,epError] of [
   ["en","Set up position","white king",/Both kings are missing/,/Enter a halfmove count/,/matches the side to move/],
   ["es","Montar posición","rey de las blancas",/Faltan los dos reyes/,/Introduce un contador/,/bando al que le toca jugar/]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   await goToAppTab(p,"aprender");
   await openLearnSection(p,"lab");
   const placement="r3k2r/8/8/3pP3/8/8/8/R3K2R";
   const fen=placement+" w KQkq d6 0 42";
   await p.locator("#labAdvanced").evaluate(node=>{node.open=true;});
   await p.locator("#studioFen").fill(fen);
   await p.locator("#studioLoad").click();
   await p.locator("#studioEditor").click();
   await p.getByRole("heading",{name:title,exact:true}).waitFor();
   assert.equal(await p.locator("#learnActivity").getAttribute("lang"),language);
   assert.equal(await p.locator('[data-editor-piece="wk"]').getAttribute("aria-label"),king);
   await p.locator("#editorEmpty").click();
   assert.equal(await p.evaluate(()=>document.activeElement.id),"editorEmpty");
   await p.locator("#editorApply").click();
   assert.match(await p.locator("#editorStatus").textContent(),error);
   await p.locator("#editorBack").click();
   assert.match(await p.evaluate(()=>window.lanceQuestions.at(-1)),/Discard this position|Descartar la posición/); // answered by the helper of this suite
   await p.locator("#studioEditor").click();
   assert.equal(await p.locator("#editorFen").inputValue(),fen);
   await p.locator("#learnActivity details summary").click();
   await p.locator("#editorFullmove").fill("0");
   await p.locator("#editorApply").click();
   assert.match(await p.locator("#editorStatus").textContent(),countError);
   await p.locator("#editorFullmove").fill("42");
   await p.locator("#editorEP").fill("d3");
   await p.locator("#editorApply").click();
   assert.match(await p.locator("#editorStatus").textContent(),epError);
   await p.locator("#editorEP").fill("");
   await p.locator("#editorHalfmove").fill("17");
   await p.locator("#editorApply").click();
   assert.equal(await p.locator("#studioFen").inputValue(),placement+" w KQkq - 17 42");
   await playSquare("e1","g1");
   assert.deepEqual(await p.evaluate(()=>[g.history()[0],g.fen().split(" ").slice(1)]),
     ["O-O",["b","kq","-","18","42"]]);
   await p.locator("#labAdvanced").evaluate(node=>{node.open=true;});
   await p.locator("#studioFen").fill(fen);
   await p.locator("#studioLoad").click();
   await p.locator("#studioEditor").click();
   await p.locator("#editorApply").click();
   assert.equal(await p.locator("#studioFen").inputValue(),fen);
   await playSquare("e5","d6");
   assert(await p.evaluate(()=>g.history({verbose:true})[0]?.flags.includes("e")&&!g.get("d5")));
   await openSettings(p,"settingsAccess");
 }
 for (const [language,minLabel,random,invalid,title,perfect,review] of [
   ["en","Minimum rating",/^Random/,/Enter a valid rating range/,"Mate in 1","Perfect!",/^Review puzzles/],
   ["es","Rating mínimo",/^Aleatorio/,/Introduce un intervalo de rating válido/,"Mate en 1","¡Perfecto!",/^Repasar problemas/]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   await goToAppTab(p,"aprender");
   await openLearnSection(p,"puzzles");
   if (!await p.locator("#puzzleFilters").evaluate(box=>box.open)) await p.locator("#puzzleFilters > summary").click();
   await p.getByLabel(minLabel,{exact:true}).fill("994");
   await p.locator("#filterMaxRating").fill("993");
   await p.getByRole("button",{name:random}).click();
   await p.locator("#puzzleFilterStatus").getByText(invalid).waitFor();
   await p.locator("#filterMinRating").fill("993");
   await p.locator("#filterTheme").selectOption("mate");
   await p.locator("#filterLength").selectOption("1");
   // A solved puzzle only returns as a review; the second language starts it afresh.
   await p.evaluate(()=>{delete progressData.results?.["0YPQY"];writeSaved("lcPuzzles",progressData);puzzleSkipped.clear();});
   await p.getByRole("button",{name:random}).click();
   await p.waitForFunction(()=>puzzle);
   assert.deepEqual(await p.evaluate(()=>[puzzle.rating,puzzle.total,puzzleIsMate(puzzle)]),[993,1,true]);
   await p.evaluate(()=>startPuzzleEntry(puzzlePool("all").find(([id])=>id==="0YPQY")));
   await p.getByRole("heading",{name:title,exact:true}).waitFor();
   assert.equal(await p.locator("#learnActivity").getAttribute("lang"),language);
   await playSquare("d4","h4");
   await p.getByText(perfect,{exact:true}).waitFor();
   assert(await p.evaluate(()=>g.in_checkmate()));
   const rating=await p.evaluate(()=>progressData.rating);
   await p.evaluate(()=>{progressData.results[puzzle.id].due=1;writeSaved("lcPuzzles",progressData);});
   await (await p.locator('#backToLearnList').isVisible()?p.locator('#backToLearnList').click():p.evaluate(()=>window.lanceNativeBack()));
   await p.getByRole("button",{name:review}).click();
   assert(await p.evaluate(()=>puzzle.review&&puzzle.id==="0YPQY"));
   await playSquare("d4","h4");
   assert.equal(await p.evaluate(()=>progressData.rating),rating);
   await openSettings(p,"settingsAccess");
 }
 await p.evaluate(()=>{
   window.trainingHistoryBackup=H;
   const day=86400000, now=Date.now();
   const game={m:"bot",c:"w",r:"Brancas venceram",time:"Sem relógio",mv:["e4"],av:ANALYSIS_VERSION,
     an:[{cls:5,acc:50,b:{from:"e2",to:"e4"},theme:"material"}]};
   H=[...Array.from({length:5},(_,i)=>({...game,playedAt:now-(i+1)*day,ratingAfter:{me:1210-i*10}})),
     ...Array.from({length:5},(_,i)=>({...game,r:"Pretas venceram",playedAt:now-(35+i)*day}))];
 });
 for (const [language,plan,minutes,stats,period,groups,comparison,chart] of [
   ["en","Today’s plan","Available time","Local progress","Period","Results by opponent",
     /wins 0% → 100%/,"Adaptive rating from 1170 to 1210"],
   ["es","Plan de hoy","Tiempo disponible","Evolución local","Período","Resultados por rival",
     /victorias 0% → 100%/,"Rating adaptativo de 1170 a 1210"]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   await goToAppTab(p,"aprender");
   await openLearnSection(p,"training");
   await p.getByRole("heading",{name:plan,exact:true}).waitFor();
   await p.getByLabel(minutes,{exact:true}).selectOption("20");
   await p.waitForFunction(()=>[...document.querySelectorAll("#trainingDetails li")].map(row=>parseInt(row.textContent,10)).join()==="10,6,4");
   await openHistory(p);
   if(!await p.locator("#statsContent").isVisible())await p.locator('[data-history-fold=evolution] > summary').click();
   await p.getByRole("heading",{name:stats,exact:true}).waitFor();
   await p.getByLabel(period,{exact:true}).selectOption("30");
   assert.match(await p.locator("#statsContent").textContent(),comparison);
   await p.getByRole("img",{name:chart,exact:true}).waitFor();
   await p.locator("#statsContent").getByText(groups,{exact:true}).click();
   assert(await p.locator("#statsContent details[open] table").isVisible());
   await openSettings(p,"settingsAccount");
 }
 await p.evaluate(()=>{H=window.trainingHistoryBackup;statsPeriod="all";});
 await p.locator("#pgnOpen").click();
 await p.locator("#localImport").setInputFiles({name:"localized-history.pgn",mimeType:"application/x-chess-pgn",
   buffer:Buffer.from('[Event "Teste de histórico"]\n[Date "2025.05.24"]\n[White "Helena"]\n[Black "Diego"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0')});
 await p.waitForFunction(()=>H[0]?.players?.[0]==="Helena");
 for (const [language,title,color,favorite,pgnButton,summary,analyzed] of [
   ["en","My mistakes","My side","Favorite","Export PGN",/White wins.*2 moves/,/Your games analyzed:/],
   ["es","Mis errores","Mi color","Favorito","Exportar PGN",/Ganaste.*2 jugadas/,/Tus partidas analizadas:/]
 ]) {
   await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption(language);
   await openHistory(p);
   assert.equal(await p.locator("#hl").getAttribute("lang"),language);
   if (!await p.locator("[data-history-fold=evolution]").evaluate(fold=>fold.open)) await p.locator("[data-history-fold=evolution] > summary").click();
   await p.locator("#hl .profile").waitFor();
   if (await p.locator("#historyLoadProfile").count()) await p.locator("#historyLoadProfile").click();
   await p.getByRole("heading",{name:title,exact:true}).waitFor();
   assert.match(await p.locator("#hl .profile").textContent(),analyzed);
   const card=p.locator(".history-item").filter({hasText:"Helena × Diego"});
   assert.match(await card.textContent(),summary);
   if (!await card.getByLabel(color,{exact:true}).isVisible()) await card.locator(".history-dots").click();
   await card.getByLabel(color,{exact:true}).selectOption("w");
   await card.getByRole("button",{name:favorite,exact:true}).click();
   assert.equal(await card.getByRole("button",{name:favorite,exact:true}).getAttribute("aria-pressed"),"true");
   await card.getByRole("button",{name:favorite,exact:true}).click();
   if (!await card.locator(".history-more").isVisible()) await card.locator(".history-dots").click();
   const [download]=await Promise.all([p.waitForEvent("download"),card.getByRole("button",{name:pgnButton,exact:true}).click()]);
   const savedPGN=await readFile(await download.path(),"utf8");
   assert.match(savedPGN,/\[White "Helena"\][\s\S]*\[Black "Diego"\][\s\S]*\[Result "1-0"\]/);
   await card.locator(".history-open").click();
   assert.deepEqual(await p.evaluate(()=>[tab,R.g.r,R.g.mine,R.g.mv.length]),["rev","Brancas venceram","w",4]);
   await openSettings(p,"settingsAccess");
 }
 await openSettingsSection(p,"settingsAccess");await p.locator('[data-pref="language"]').selectOption("pt-BR");
 console.log("Idiomas offline: puzzles, treino, estatísticas e Histórico com revisão e PGN preservados.");
 assert.deepEqual(errors,[]);
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
