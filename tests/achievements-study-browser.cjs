// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The study achievements: each one is won by its real activity and refused with a hint, a mistake, a
// repetition or progress made before this version.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {recognitionRoutes,signRecognition,openRecognition}=require("./recognition-helpers.cjs");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    await recognitionRoutes(context,base);
    const page=await context.newPage(),errors=[];page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,base);
    await page.evaluate(()=>{
      window.wait=async(read,text)=>{const limit=performance.now()+20000;for(;;){const value=await read();if(value)return value;if(performance.now()>limit)throw new Error("timeout "+text);await new Promise(done=>setTimeout(done,20));}};
      window.awards=async()=>(await recognitionTransaction(recognitionScope())).awards.map(item=>item.id).sort();
      window.count=async id=>(await recognitionTransaction(recognitionScope())).events.filter(item=>item.criteria.includes(id)).length;
      window.reaches=async(id,total)=>wait(async()=>await count(id)===total,id+" "+total+" (now "+await count(id)+")");
      window.solve=async(entry,{hint=false,wrong=false}={})=>{
        if(tab!=="aprender")selectTab("aprender");openLearn("puzzles");startPuzzleEntry(entry);
        await wait(()=>!lock&&$("#puzzleHint"),"puzzle");
        if(hint)$("#puzzleHint").click();
        if(wrong)puzzle.marks[0]="retry";
        while(!puzzle.done){await wait(()=>!lock,"reply");const code=Object.keys(puzzle.node)[0];submitMove(g.moves({verbose:true}).find(move=>moveCode(move)===code));}
        await wait(()=>!puzzle.saving,"saved");
      };
      window.study=async(kind,id,{hint=false,wrong=false}={})=>{
        if(!await openGuide(kind,id,{card:0}))throw new Error(id);
        for(let card=0;card<studio.guide.cards.length;card++){
          const data=studio.guide.cards[card];
          if(data.k==="ask"){
            if(hint&&!studio.guide.helped)$("#guideHint").click();
            if(wrong&&!studio.guide.wrong)studioMove(g.moves({verbose:true}).find(move=>!data.ok[move.san]));
            studioMove(g.moves({verbose:true}).find(move=>data.ok[move.san]));$("#guideNext").click();
          }else if(data.k==="play"){guidePlayEnd(true,"Exercício");$("#guideNext").click();}
          else{for(const _ of data.moves??[])$("#guideNext").click();$("#guideNext").click();}
        }
        await guideQueue;
      };
    });
    // Visitors and earlier progress are never awarded.
    await page.evaluate(async()=>{await loadPuzzleBand(1);window.forks=[...puzzleBands.get(1).values()].filter(entry=>entry[5]==="fork");await solve(forks[0]);});
    await signRecognition(page,"a",true);
    assert.deepEqual(await page.evaluate(()=>awards()),[]);
    // Garfo: three new puzzles; a hint, a mistake, an old puzzle and a repetition do not count.
    await page.evaluate(async()=>{
      await solve(forks[0]);await solve(forks[1],{hint:true});await solve(forks[2],{wrong:true});
      const plain=forks.slice(3).filter(entry=>new Chess(entry[1]).get(Object.keys(entry[4])[0].slice(0,2))?.type!=="n");
      await solve(plain[0]);await reaches("garfo",1);await solve(plain[0]);await solve(plain[1]);await reaches("garfo",2);
      if((await awards()).includes("garfo"))throw new Error("early");
      await solve(plain[2]);await reaches("garfo",3);
    });
    assert.deepEqual(await page.evaluate(()=>awards()),["garfo"]);
    // Defesa and Dança dos cavalos (three themes; the same theme twice counts once).
    await page.evaluate(async()=>{
      const all=[...puzzleBands.get(1).values()],knight=entry=>new Chess(entry[1]).get(Object.keys(entry[4])[0].slice(0,2))?.type==="n";
      const defence=all.filter(entry=>entry[5]==="defensiveMove"&&!knight(entry)).slice(0,3);
      for(const [index,entry] of defence.entries()){await solve(entry);await reaches("defesa",index+1);}
      const themes=new Map();for(const entry of all.filter(knight))if(!themes.has(entry[5]))themes.set(entry[5],entry);
      const [first,second,third]=[...themes.values()],twin=all.find(entry=>entry!==first&&knight(entry)&&entry[5]===first[5]);
      await solve(first);await reaches("cavalos",1);await solve(twin);await solve(second);await reaches("cavalos",2);await solve(third);await reaches("cavalos",3);
    });
    // Endings: a hint or a mistake spoils the attempt; the practice is played against the real engine once.
    await page.evaluate(async()=>{
      selectTab("aprender");openLearn("endings");
      await study("ending","quadrado",{hint:true});await study("ending","quadrado",{wrong:true});if(await count("finais"))throw new Error("finais with help");
      for(const [index,id] of ["quadrado","oposicao","lucena","philidor"].entries()){await study("ending",id);await reaches("finais",index+1);}
    });
    const practice=await page.evaluate(async()=>{
      const before=[await count("mate"),await count("impossivel")];
      for(const id of ["escada","philidor"]){
        await openGuide("ending",id,{card:0});guideCard(studio.guide.cards.findIndex(card=>card.k==="play"));
        for(let turn=0;turn<75&&!studio.done;turn++){const best=(await evalFen(g.fen(),"deep")).best;studioMove(g.moves({verbose:true}).find(move=>moveCode(move)===best));await wait(()=>!lock,"engine");}
        if(!studio.guide.solved)throw new Error("practice "+id);
      }
      await reaches("mate",before[0]+1);await reaches("fundamentos",1);
      return [before,[await count("mate"),await count("impossivel")]];
    });
    assert.equal(practice[1][0],practice[0][0]+1);
    await page.evaluate(async()=>{
      // The end of the practice is reached through the same function, from positions already decided.
      const finish=async(id,fen)=>{await openGuide("ending",id,{card:0});guideCard(studio.guide.cards.findIndex(card=>card.k==="play"));if(fen)g.load(fen);guidePlayEnd(true,"Xeque-mate. Exercício concluído.");};
      const mated="7k/6Q1/6K1/8/8/8/8/8 b - - 0 1";
      await finish("dama",mated);await reaches("mate",2);await finish("dama",mated);await finish("torre",mated);await reaches("mate",3);
      const start=await count("impossivel");await finish("vancura");await finish("defesa-frontal");await finish("defesa-lateral");await wait(async()=>(await awards()).includes("impossivel"),"impossivel "+start);
    });
    // Strategy book: three chapters, the final review chapter is not one of them.
    await page.evaluate(async()=>{
      openLearn("book");await study("book","clear-strategy/review");if(await count("estrategia"))throw new Error("review chapter");
      for(const [index,id] of ["outposts","files","breaks"].entries()){await study("book","clear-strategy/"+id);await reaches("estrategia",index+1);}
    });
    // Lessons: application and review have one attempt.
    await page.evaluate(async()=>{
      const play=async san=>{studioMove(g.moves({verbose:true}).find(move=>move.san===san));await wait(()=>!studio?.saving,"saving");};
      const lesson=async(id,stage)=>{openLearn("curriculum");openCurriculumStage(id,stage);await play(CURRICULUM_LESSONS[id][stage].solutions[0]);};
      await lesson("answer-check","transfer");await reaches("fundamentos",2);await lesson("answer-check","transfer");
      await lesson("special-moves","transfer");await reaches("fundamentos",3);
      // Review before the day does not count; on the day it does.
      await lesson("loose-pieces","transfer");await lesson("loose-pieces","recall");if(await count("revisao"))throw new Error("early review");
      const due=async id=>{const progress={...curriculumProgress(id),due:Date.now()-1000};delete progress.recalledAt;await saveCurriculumProgress(id,progress,playerStudy.capture());};
      for(const [index,id] of ["loose-pieces","double-attack","answer-check"].entries()){await due(id);await lesson(id,"recall");await reaches("revisao",index+1);}
    });
    // Calculation without moving pieces, then the other two positions of the same lesson.
    await page.evaluate(async()=>{
      const wrong={visualization:{firstCorrect:false}};recognitionLesson(MATE_CALCULATION_ID,"visualization",wrong);
      recognitionLesson(MATE_CALCULATION_ID,"visualization",{});await reaches("calculo",1);
      recognitionLesson(MATE_CALCULATION_ID,"transfer",{});await reaches("calculo",2);recognitionLesson(MATE_CALCULATION_ID,"recall",{due:Date.now()+9999});
      recognitionLesson(MATE_CALCULATION_ID,"recall",{due:Date.now()-1});await reaches("calculo",3);
    });
    // Games: the Najdorf by its move order; an opening studied before the game; a mistake that stopped.
    await page.evaluate(async()=>{
      for(let round=0;round<3;round++){
        selectTab("jogar");mode="2p";timeChoice=[0,0];newGame();
        for(const san of ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Bc4","Bd7","Qf3","Ng8","Qxf7#"]){
          const move=g.moves({verbose:true}).find(item=>item.san===san);if(!move)throw new Error("Najdorf "+san+" "+g.fen());fmove(san);}
        if(!g.in_checkmate())throw new Error("no mate");
        await savedHistory();await reaches("najdorf",round+1);gameOptions();
      }
      const opening=OP.find(item=>item.lado==="w"),line=opening.b.mv.map(([san])=>san),moves=line.slice(0,16);
      const board=new Chess();for(const san of moves)board.move(san);while(moves.length<16){const next=board.moves()[0];board.move(next);moves.push(next);}
      const row=(ply,drop)=>({san:moves[ply],b:null,before:0,after:-drop,drop,cls:drop>200?5:2,mate:null});
      const add=async(at,bad)=>{const game={m:"2p",mine:"w",variant:"2p",r:"Empate",mv:moves,playedAt:at,an:moves.map((_,ply)=>row(ply,bad&&ply===4?300:0)),av:ANALYSIS_VERSION,analysisLevel:"rapid"};await addHistoryGame(game);return game;};
      const now=Date.now();
      let game=await add(now-1000);recognitionAnalysed(game);if(await count("aplicacao"))throw new Error("not studied");
      selectTab("aprender");openLearn("openings");const first=[...document.querySelectorAll("[data-opening]")].length;if(!first)throw new Error("openings");
      await new Promise(done=>setTimeout(done,300));await playerStudy.ensure();const key=guideKey("opening",opening.id),progress=curriculumProgress(key);await saveCurriculumProgress(key,{...progress,doneAt:now-500,lastAt:now-500},playerStudy.capture());
      recognitionAnalysed(game);if(await count("aplicacao"))throw new Error("game before the study");
      recognitionAnalysed(await add(now+1000,true));if(await count("aplicacao"))throw new Error("game with a mistake");
      recognitionAnalysed(await add(now+2000));await reaches("aplicacao",1);recognitionAnalysed({...await add(now+3000),variant:"pgn"});recognitionAnalysed(await add(now+4000));await reaches("aplicacao",2);
      const real=tutorPaths;tutorPaths=()=>({active:[],watch:[],done:[{id:"fork-missed",games:2,finished:now-600},{id:"once",games:1,finished:now-600},{id:"exchange-lost",games:3,finished:now-600}]});
      try{recognitionAnalysed(H[0]);await reaches("evolucao",2);}finally{tutorPaths=real;}
    });
    const all=["aplicacao","calculo","cavalos","defesa","estrategia","evolucao","finais","fundamentos","garfo","impossivel","mate","najdorf","revisao"];
    const won=await page.evaluate(()=>awards());
    assert.deepEqual(all.filter(id=>!won.includes(id)),[]);
    // Rewards become available and nothing says "future implementation" any more.
    await openRecognition(page);
    assert.equal(await page.locator("#achievementsPage").getByText("Implementação futura").count(),0);
    await page.locator("#recognitionCollection").click();
    assert.equal(await page.locator("#recognition-title-explorador").isDisabled(),false);
    assert.equal(await page.evaluate(()=>rewardOwned("board:pinho")&&rewardOwned("board:crepusculo")),true);
    // The other account starts empty.
    await signRecognition(page,"b");assert.deepEqual(await page.evaluate(()=>awards()),[]);
    assert.deepEqual(errors,[]);
    console.log("Conquistas de estudo: as 13 ganhas pela atividade real, recusadas com dica, erro, repetição, progresso antigo e na outra conta.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
