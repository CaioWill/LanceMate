// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The tutor reads the games alone: after a game, old ones little by little, pausing for play, study, battery and a hidden app.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
const LINES=["e4 e5 Qh5 Nc6 Qxe5+ Nxe5 d4 Ng6 Nf3 d5 exd5 Qxd5","e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 Nxf7 Qe7 Nxh8 d5","d4 d5 Bf4 Nf6 Bxc7 Qxc7 e3 e6 Nf3 Bd6"];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const context=await browser.newContext({viewport:{width:360,height:780},serviceWorkers:"block"});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  await context.addInitScript(()=>{window.battery={level:.9,charging:false};Object.defineProperty(navigator,"getBattery",{value:async()=>window.battery});});
  const page=await context.newPage(), errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await openWorkspace(page,url);
  const add=lines=>page.evaluate(async lines=>{
    for (const [index,line] of lines.entries()) {
      const at=Date.now()-(lines.length-index)*36e5;
      await addHistoryGame({m:"bot",variant:"bot",c:"w",r:"Pretas venceram",mv:line.split(" "),playedAt:at,d:new Date(at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})});
    }
  },lines);
  const read=()=>page.evaluate(()=>H.map(game=>[validAnalysis(game),unconfirmedMistakes(game).length]));
  // The oldest one has an impossible move: it is skipped and does not hold the queue.
  // A game against the bot comes first: nothing runs behind it.
  await add(["e4 e5 Ke3 Nc6",...LINES]);
  await page.evaluate(()=>{selectTab("jogar");openMatch.start?.();matchOpen=true;outcome=null;autoAnalysis.start(0);});
  await page.waitForTimeout(900);
  assert.deepEqual((await read()).map(([done])=>done),[false,false,false,false],"a match in progress must not share the processor");
  assert.equal(await page.evaluate(()=>autoAnalysis.busy()),true);
  // The game ends: the latest one is read first, and the screen says how many are left.
  await page.evaluate(()=>{matchOpen=false;selectTab("aprender");openLearn("training");autoAnalysis.start(0);});
  await page.waitForFunction(()=>validAnalysis(H[0])&&!unconfirmedMistakes(H[0]).length,null,{timeout:60000});
  // The analysis is saved first and the count follows it.
  await page.waitForFunction(()=>!/faltam 4/.test(autoAnalysis.text()),null,{timeout:10000});
  const status=await page.evaluate(()=>[autoAnalysis.text(),autoAnalysis.state().found]);
  assert.match(status[0],/Analisando suas partidas: faltam 3\.|Analisando a sua última partida\./); assert(status[1]>=1,"the lost bishop is counted");
  // The app leaves the screen in the middle of a game: it stops, and goes on when it is back.
  await page.evaluate(()=>{window.hiddenNow=true;Object.defineProperty(document,"hidden",{configurable:true,get:()=>window.hiddenNow});});
  await page.waitForTimeout(1500);
  const paused=await read(); await page.waitForTimeout(1500);
  assert.deepEqual(await read(),paused,"hidden means stopped"); assert.equal(await page.evaluate(()=>autoAnalysis.state().running),false);
  // Low battery: stopped, with the reason on the screen.
  await page.evaluate(()=>{window.hiddenNow=false;window.battery={level:.12,charging:false};autoAnalysis.start(0);});
  await page.waitForFunction(()=>autoAnalysis.state().resting==="battery");
  assert.match(await page.evaluate(()=>autoAnalysis.text()),/quando a bateria carregar/);
  // Turned off by the player: nothing else is read. Turned on again: it finishes.
  await page.evaluate(()=>{window.battery={level:.12,charging:true};prefs.autoAnalysis="off";autoAnalysis.start(0);});
  await page.waitForTimeout(700); assert.deepEqual(await read(),paused); assert.equal(await page.evaluate(()=>autoAnalysis.text()),"");
  await page.evaluate(()=>{prefs.autoAnalysis="on";autoAnalysis.start(0);});
  await page.waitForFunction(()=>H.slice(0,3).every(game=>validAnalysis(game)&&!unconfirmedMistakes(game).length)&&!autoAnalysis.state().left,null,{timeout:90000});
  // The tutor speaks from those games, and a new visit keeps them.
  const plan=await page.evaluate(()=>tutorPaths(H).active.map(item=>item.id));
  assert(plan.includes("loose-piece"),"plan: "+plan);
  await page.evaluate(()=>historyWrites); await page.reload();
  await page.waitForFunction(()=>typeof historyReady!=="undefined"); await page.evaluate(async()=>{await historyReady;await loadHistoryAnalyses();});
  assert((await read()).slice(0,3).every(([done,open])=>done&&!open),"saved on the device");
  // A reading that ends behind the review never redraws over a note, an exercise or a variation. Leaving them shows it.
  const kept=await page.evaluate(async()=>{
    const out={}, save=updateHistoryGame, ply=H[0].an.findIndex((row,at)=>row.cls>=4&&recordTurn(H[0],at)==="w");
    const checking=()=>/está conferindo este lance/.test($("#msg").textContent);
    for (const kind of ["exercise","variation","note"]) {
      const game=H[0]; game.an=game.an.map(({sure,...row})=>row); game.opened=1; // so that opening it writes nothing
      let release, held; const wait=new Promise(done=>{release=done;}), reached=new Promise(done=>{held=done;});
      updateHistoryGame=async(...rest)=>{held();await wait;return save(...rest);};
      const ended=new Promise(done=>document.addEventListener("tutor-game-read",done,{once:true}));
      openHistoryGame(game); switchReview(true); go(ply+1); // On the notes, where no analysis is asked for.
      const first=unconfirmedMistakes(game).includes(ply); autoAnalysis.start(0); await reached;
      if (kind==="exercise") startExercise(ply+1);
      else if (kind==="variation") {R.idx=0;switchReview(false);$("#br").onclick();}
      else {$("#studyNote").focus();$("#studyNote").value="Cuidado com o bispo";}
      const field=$("#studyNote"), seen=()=>JSON.stringify([g.fen(),$("#msg").textContent,Boolean(R.exercise),R.br,R.self,field?.isConnected,field?.value]), before=seen();
      release(); await ended; updateHistoryGame=save;
      const same=seen()===before;
      if (kind==="exercise") endExercise();
      else if (kind==="variation") {$("#br").onclick();go(ply+1);}
      else {field.blur();field.dispatchEvent(new Event("change"));await historyWrites;switchReview(false);}
      out[kind]=[first,same,checking(),R.an===game.an&&!unconfirmedMistakes(game).length];
    }
    out.saved=Object.values(H[0].notes||{}); selectTab("aprender"); return out;
  });
  assert.deepEqual(kept,{exercise:[true,true,false,true],variation:[true,true,false,true],note:[true,true,false,true],saved:["Cuidado com o bispo"]});
  // The deeper look can clear a move, and what was already an exercise is kept.
  const cleared=await page.evaluate(async()=>{
    const game=H[0], rows=structuredClone(game.an).map(({sure,...row})=>row), judged=rows.findIndex((row,ply)=>row.cls>=4&&recordTurn(game,ply)==="w");
    game.analysisLevel="rapid"; game.drills={[judged]:{level:1,due:Date.now()+DAY}};
    const kept=!unconfirmedMistakes(game,rows).includes(judged); delete game.drills;
    const real=evalFen; evalFen=async(fen,level)=>level==="deep"?{cp:0,best:null,pv:[],candidates:[],source:STOCKFISH_SOURCE,depth:16}:real(fen,level);
    const after=await confirmMistakes(game,rows,new AbortController().signal); evalFen=real;
    return {kept,before:rows[judged].cls,after:after[judged].cls,taught:tutorGameMistakes({...game,an:after}).filter(item=>item.point!=="clock").length};
  });
  // Two deep readings that do not agree: the position is only called hard, and nothing enters the plan.
  const doubt=await page.evaluate(async()=>{
    const real=evalFen, reply=(fen,cp,pv)=>({cp,best:pv[0],pv,candidates:[],source:STOCKFISH_SOURCE,depth:18}), fen="r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3", ask=async kept=>{
      let asked=0;
      evalFen=async()=>[reply(0,20,["b1c3","g8f6"]),reply(0,800,["c6e5","d2d4"]),reply(0,-20,["g8f6"]),reply(0,kept?-800:10,["d2d4"])][asked++];
      const seen=await confirmMistake(fen,"Qxe5+",false);evalFen=real;
      const row=confirmedRow({},seen);return [asked,tutorTitle(tutorCause(new Chess(fen),row).point),explainMove(fen,row).replace(/<[^>]*>/g," ")];
    };
    return [await ask(true),await ask(false),explainMove(fen,{...judgeE(fen,"Qxe5+",reply(0,20,["b1c3"]),reply(0,800,["c6e5"]),false)})];
  });
  assert.equal(doubt[0][0],4); assert.match(doubt[0][2],/Dxe5\+/); assert.notEqual(doubt[0][1],"Posição difícil");
  assert.equal(doubt[1][1],"Posição difícil",JSON.stringify(doubt));
  assert.match(doubt[2],/está conferindo este lance/);
  // Different causes, same count: the review says the count, saves it and shows the key move.
  const counted=await page.evaluate(async([{fen,rows:[one,two]}])=>{
    const real=evalFen, coded=(start,line)=>{const board=new Chess(start);return line.map(san=>{const move=tutorStoredMove(board,san);board.move(move);return moveCode(move);});}, after=new Chess(fen);
    after.move(one.san); const answer=coded(after.fen(),two.actual), best=coded(fen,two.bestLine), reply=(cp,pv)=>({cp,best:pv[0],pv,candidates:[],source:STOCKFISH_SOURCE,depth:18}); let asked=0;
    evalFen=async()=>[reply(one.before,coded(fen,one.bestLine)),reply(-one.after,coded(after.fen(),one.actual)),reply(-two.before,best.slice(1)),reply(two.after,answer.slice(1))][asked++];
    const row=JSON.parse(JSON.stringify(confirmedRow({},await confirmMistake(fen,one.san,false)))); evalFen=real;
    return [asked,row.doubt??null,tutorTitle(tutorCause(new Chess(fen),row).point),explainMove(fen,row).replace(/<[^>]*>/g," "),tutorDemoLine(row,false).includes(pt(row.shared.key))];
  },JSON.parse(require("node:fs").readFileSync(require("node:path").join(__dirname,"fixtures/tutor-shared.json"),"utf8")));
  // Two stories about a real loss: it is read once more, one move wider, and only a second pair that agrees may speak.
  const retold=await page.evaluate(async({fen,rows:[one,two]})=>{
    const real=evalFen, coded=(start,line)=>{const board=new Chess(start);return line.map(san=>{const move=tutorStoredMove(board,san);board.move(move);return moveCode(move);});}, after=new Chess(fen);
    after.move(one.san); const answer=coded(after.fen(),two.actual), best=coded(fen,two.bestLine), reply=(cp,pv)=>({cp,best:pv[0],pv,candidates:[],source:STOCKFISH_SOURCE,depth:18});
    const firstLine=coded(fen,one.bestLine), firstAnswer=coded(after.fen(),one.actual);
    const apart=[reply(one.before,firstLine),reply(-one.after,firstAnswer),reply(-two.before,best.slice(1)),reply(two.after,answer.slice(1))];
    const alike=[apart[0],apart[1],reply(-one.before,firstLine.slice(1)),reply(one.after,firstAnswer.slice(1))];
    const ask=async second=>{const width=[];evalFen=async(board,level,signal,count)=>{width.push(count);return [...apart,...second][width.length-1];};
      const seen=await confirmMistake(fen,one.san,false);evalFen=real;return [width.join(""),seen.row.doubt??0,tutorCause(new Chess(fen),seen.row).point];};
    return {alone:tutorMistake(new Chess(fen),one).point,agree:await ask(alike),differ:await ask(apart)};
  },JSON.parse(require("node:fs").readFileSync(require("node:path").join(__dirname,"fixtures/tutor-shared.json"),"utf8"))[2]);
  assert.notEqual(retold.alone,"unclear");assert.deepEqual(retold.agree,["22223333",0,retold.alone],JSON.stringify(retold));assert.deepEqual(retold.differ,["22223333",1,"unclear"],JSON.stringify(retold));
  assert.deepEqual([counted[0],counted[1],counted[2],counted[4]],[4,null,"A resposta que você não viu",true]); assert.match(counted[3],/Dxe4 permite a sequência que começa com Cxe4 e ganha material\./);
  assert.equal(cleared.kept,true); assert(cleared.before>=4&&cleared.after<4,JSON.stringify(cleared)); assert.equal(cleared.taught,0);
  // Reading never freezes the screen, even on a phone six times slower.
  const client=await context.newCDPSession(page); await client.send("Emulation.setCPUThrottlingRate",{rate:6});
  const longest=await page.evaluate(async()=>{
    const game=H[2]; let worst=0,last=performance.now(),go=true;
    const beat=()=>{const now=performance.now();worst=Math.max(worst,now-last);last=now;if (go) setTimeout(beat);}; beat();
    evaluations.clear(); const rows=await analyzeGame(game,null,()=>{},"rapid",new AbortController().signal); await confirmMistakes(game,rows.map(({sure,...row})=>row),new AbortController().signal); go=false; return Math.round(worst);
  });
  assert(longest<900,"a single step held the screen for "+longest+" ms");
  assert.deepEqual(errors,[]);
  await browser.close();
  console.log("OK • análise sozinha: a mais nova primeiro, para na partida, com o app escondido, com bateria fraca e desligada; volta depois; só o erro confirmado vira ensino; maior parada da tela em aparelho 6x mais lento: "+longest+" ms");
})().catch(error=>{console.error(error);process.exit(1);});
