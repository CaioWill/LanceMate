// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Simulated players: a beginner, an intermediate one and one that always repeats the same mistake.
// The path must quote a real move, ignore a single slip, follow the study records and change when the mistake returns.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
// moves, side, {ply:[best, best line, reply line, score before, score after]} seen by the side that moves.
const GAMES={
  looseQueen:["e4 e5 Qh5 Nc6 Qxe5+ Nxe5",{5:["g1f3","g1f3 g8f6","c6e5 d2d4",30,-900]}],
  looseBishop:["d4 d5 Bf4 Nf6 Bxc7 Qxc7",{5:["e2e3","e2e3 e7e6","d8c7 e2e3",20,-330]}],
  looseKnight:["e4 e5 Nf3 Nc6 Nxe5 Nxe5",{5:["f1b5","f1b5 a7a6","c6e5 d2d4",30,-280]}],
  foolsMate:["f3 e5 g4 Qh4#",{3:["e2e4","e2e4 d7d5","d8h4",-120,-9999]}],
  missedMate:["e4 e5 Bc4 Nc6 Qh5 Nf6 Nf3 Nxh5",{7:["h5f7","h5f7","f6h5 d2d4",9999,-850]}],
  earlyQueen:["e4 e5 Qg4 Nf6 Qf3 d5",{3:["g1f3","g1f3 b8c6","g8f6 g4f3",30,-40]}],
  movedKing:["e4 e5 Ke2 Nf6 d3 d5",{3:["g1f3","g1f3 b8c6","g8f6 d2d3",30,-110]}],
  clean:["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6",{}]
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const player=async({width=390,language="pt-BR"}={})=>{
    const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(url);
    await page.evaluate(async language=>{await historyReady;await playerStudy.ensure?.();document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();applyUILanguage(language);},language);
    await page.evaluate(games=>{
      window.playGame=async(name,daysAgo)=>{
        const [moves,mistakes]=games[name], board=new Chess(), an=[];
        for (const [index,san] of moves.split(" ").entries()) {
          const fen=board.fen(), move=board.move(san), bad=mistakes[index+1], code=moveCode(move);
          const before={best:bad?.[0]??code,cp:bad?.[3]??15,pv:bad?.[1].split(" ")??[code],source:STOCKFISH_SOURCE,depth:14};
          an.push({...judgeE(fen,move.san,before,{best:null,cp:-(bad?.[4]??15),pv:bad?.[2].split(" ")??[],source:STOCKFISH_SOURCE,depth:14},false),sure:1});
        }
        const at=Date.now()-daysAgo*DAY;
        await addHistoryGame({m:"bot",c:"w",opponent:"Maia",r:"Pretas venceram",mv:board.history(),an,av:ANALYSIS_VERSION,playedAt:at,d:new Date(at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})});
        await historyWrites; return an;
      };
      window.pathNow=()=>{const paths=tutorPaths(H.filter(game=>trainingGameEligible(game)&&validAnalysis(game)).slice(0,TRAINING_GAME_LIMIT));
        const brief=item=>({id:item.id,games:item.games,again:item.again,why:item.why,facts:item.facts,next:item.next?.kind??null,ref:item.next?.ref?.join(":")??null,steps:item.steps?.map(step=>step.kind+(step.done?"+":"")).join(" "),quiet:item.quiet});
        return {active:paths.active.map(brief),watch:paths.watch.map(brief),done:paths.done.map(brief)};};
      window.finishRef=async(kind,id,at,extra={})=>{
        if (kind==="lesson") await saveCurriculumProgress(id,{practiceAt:at,transfer:true,due:Date.now()+3*DAY,...extra});
        else {guideStore(guideKey(kind,id),{at:0,doneAt:guideProgress(kind,id).doneAt??at,lastAt:at,box:0,due:Date.now()+3*DAY,ok:3,...extra},playerStudy.capture());await guideQueue;}
      };
    },GAMES);
    return {page,context,errors};
  };

  // Beginner: one slip of each kind is only watched; the repeated one becomes the plan.
  {
    const {page,context,errors}=await player();
    await page.evaluate(()=>playGame("foolsMate",9));
    let now=await page.evaluate(()=>pathNow());
    assert.deepEqual([now.active.length,now.watch.map(item=>item.id)],[0,["mate-allowed"]]);
    assert.match(now.watch[0].facts[0],/lance 2\. g4 permite mate em um: Dh4#/);
    assert.notEqual(await page.evaluate(()=>journeyNext(H).kind),"path","a single mistake must not lead the plan");
    await page.evaluate(async()=>{await playGame("missedMate",8);await playGame("earlyQueen",7);await playGame("movedKing",6);await playGame("looseQueen",5);await playGame("looseBishop",4);});
    now=await page.evaluate(()=>pathNow());
    assert.equal(now.active[0].id,"loose-piece");
    assert.deepEqual(now.watch.map(item=>item.id).sort(),["mate-allowed","mate-one-missed","reply-missed"]);
    assert.match(now.active[0].facts[1],/Maia \(\d\d\/\d\d\), lance 3\. Bxc7 leva o bispo para c7, uma casa atacada, e permite Dxc7, sem recaptura possível\./);
    assert.match(now.active[0].facts[2],/leva a dama para e5, uma casa atacada/);
    assert.deepEqual([now.active[0].ref,now.active[0].steps],["lesson:loose-pieces","lesson practice puzzles book review"]);
    const home=await page.evaluate(()=>{selectTab("aprender");openLearn("home");const next=journeyNext(H);return {kind:next.kind,title:next.title,reason:next.reason,card:document.querySelector(".startband").textContent};});
    assert.equal(home.kind,"path"); assert.match(home.reason,/lance 3\. .*Próximo passo: aula “/); assert(home.card.includes(home.title)&&home.card.includes("Bxc7"));
    await page.locator('[data-learn-action="journey-next"]').click();
    assert.equal(await page.evaluate(()=>studio.curriculum+":"+studio.stage),"loose-pieces:example");
    await page.evaluate(()=>window.lanceNativeBack());
    assert.equal(await page.evaluate(()=>learnSection),"home");
    // Lesson done: own position. Position done: puzzles of the same theme. Then the chapter, then the review.
    await page.evaluate(()=>finishRef("lesson","loose-pieces",Date.now()-DAY));
    assert.equal((await page.evaluate(()=>pathNow())).active[0].next,"practice");
    await page.evaluate(()=>{openLearn("home");document.querySelector('[data-learn-action="journey-next"]').click();});
    assert.deepEqual(await page.evaluate(()=>[tab,R.exercise.k,R.exercise.fromTutor]),["rev",4,true]);
    await page.evaluate(async()=>{const game=R.g;await updateHistoryPosition(game,"drills",4,{level:1,due:Date.now()+DAY});selectTab("aprender");openLearn("home");});
    assert.equal((await page.evaluate(()=>pathNow())).active[0].next,"puzzles");
    await page.evaluate(()=>document.querySelector('[data-learn-action="journey-next"]').click());
    await page.waitForFunction(()=>puzzle?.id);
    for (let count=0;count<5;count++) {
      assert.equal(await page.evaluate(()=>puzzle.theme),"hangingPiece");
      await page.evaluate(async()=>{await registerPuzzle({...puzzle,marks:["correct"]});const old=puzzle.id;pickPuzzle(learnPick,puzzle.trainingTheme);for (let i=0;i<100&&puzzle.id===old;i++) await new Promise(done=>setTimeout(done,20));});
    }
    now=await page.evaluate(()=>pathNow());
    assert.deepEqual([now.active[0].next,now.active[0].ref],["book","book:tactics-zero/loose"]);
    await page.evaluate(()=>{openLearn("home");document.querySelector('[data-learn-action="journey-next"]').click();});
    await page.waitForSelector(".guide-work");
    assert.equal(await page.evaluate(()=>studio.guide.id),"tactics-zero/loose");
    await page.evaluate(()=>window.lanceNativeBack());
    assert.equal(await page.evaluate(()=>learnSection),"home","leaving the chapter returns to Learn");
    await page.evaluate(()=>finishRef("book","tactics-zero/loose",Date.now()-1000));
    now=await page.evaluate(()=>pathNow());
    assert.deepEqual([now.active.map(item=>item.id),now.done.map(item=>item.id)],[[],["loose-piece"]]);
    assert.notEqual(await page.evaluate(()=>journeyNext(H).kind),"path","a finished path frees the next step");
    // Days later the review comes back, and passing it closes the path again.
    await page.evaluate(()=>finishRef("lesson","loose-pieces",Date.now()-4*86400000,{due:Date.now()-1000}));
    now=await page.evaluate(()=>pathNow());
    assert.deepEqual([now.active[0].next,await page.evaluate(()=>journeyNext(H).action)],["review","Fazer revisão"]);
    assert.deepEqual(errors,[]); await context.close();
  }

  // The same mistake after the lesson: another explanation, an easier stop, and never the same text twice in a row.
  {
    const {page,context,errors}=await player();
    await page.evaluate(async()=>{await playGame("looseQueen",9);await playGame("looseBishop",8);await playGame("looseKnight",7);});
    const first=(await page.evaluate(()=>pathNow())).active[0];
    assert.deepEqual([first.games,first.again],[3,0]);
    await page.evaluate(async()=>{await finishRef("lesson","loose-pieces",Date.now()-6*DAY);await playGame("looseQueen",3);});
    const second=(await page.evaluate(()=>pathNow())).active[0];
    assert.deepEqual([second.again,second.ref],[1,"book:first-steps/look"]);
    assert.notEqual(second.why,first.why);
    assert.match(await page.evaluate(()=>{selectTab("aprender");openLearn("home");return document.querySelector(".startband").textContent;}),/Voltou a acontecer depois da aula/);
    await page.evaluate(async()=>{await finishRef("book","first-steps/look",Date.now()-2.5*DAY);});
    const eased=await page.evaluate(()=>{const step=tutorPaths(H).active[0].steps.find(step=>step.kind==="puzzles"), at=[];const original=pickPuzzle;pickPuzzle=(level,theme)=>{at.push(level,theme);};step.start();pickPuzzle=original;
      return [...at,puzzleTarget({min:100,max:4000},"easier")<puzzleTarget({min:100,max:4000},"tutor")];});
    assert.deepEqual(eased,["easier","hangingPiece",true]);
    await page.evaluate(()=>playGame("looseBishop",1));
    const third=(await page.evaluate(()=>pathNow())).active[0];
    assert.equal(third.again,2); assert.equal(new Set([first.why,second.why,third.why]).size,3);
    assert.equal(third.ref,"book:first-steps/look","a new slip reopens the simpler stop");
    assert.deepEqual(errors,[]); await context.close();
  }

  // Intermediate: clean games, weak at fork puzzles. The study records alone change the next step.
  for (const language of ["pt-BR","en","es"]) {
    const {page,context,errors}=await player({language,width:320});
    await page.evaluate(async()=>{await playGame("clean",3);await playGame("clean",2);await playGame("clean",1);});
    assert.deepEqual((await page.evaluate(()=>pathNow())).active,[]);
    await page.evaluate(async()=>{
      const forks=[...puzzleBaseEntries().values()].filter(entry=>entry[5]==="fork").slice(0,5);
      for (const [index,entry] of forks.entries()) await registerPuzzle({id:entry[0],fen:entry[1],rating:entry[2],theme:"fork",themes:entry[6],marks:[index<3?"wrong":"correct"]});
    });
    const now=(await page.evaluate(()=>pathNow())).active[0];
    assert.deepEqual([now.id,now.games,now.ref],["fork-missed",0,"lesson:double-attack"]);
    assert.match(now.facts[0],{"pt-BR":/Nos puzzles de garfo, você errou 3 de 5/,en:/In fork puzzles, you missed 3 of 5/,es:/En los puzzles de .+, fallaste 3 de 5/}[language]);
    // One wrong answer in a chapter is not a weakness; two are.
    await page.evaluate(()=>finishRef("book","clear-strategy/files",Date.now(),{miss:3,box:0}));
    const chapter=await page.evaluate(()=>finishRef("book","king-attack/counter",Date.now(),{miss:1,box:0}).then(()=>pathNow()));
    assert(!chapter.active.some(item=>item.id==="trade-worse"));
    assert((await page.evaluate(()=>finishRef("book","king-attack/counter",Date.now(),{miss:2,box:0}).then(()=>pathNow()))).active.some(item=>item.id==="trade-worse"));
    // The plan page: one next step, the rest folded, 44 px targets, no overflow, nothing left untranslated.
    await page.evaluate(async()=>{await playGame("looseQueen",.5);await playGame("looseKnight",.4);selectTab("aprender");openLearn("training");});
    await page.waitForSelector(".tutor-path");
    const top=await page.evaluate(()=>({steps:document.querySelectorAll("#tutorPlanPanel .primary").length&&[...document.querySelectorAll("#tutorPlanPanel .primary")].filter(node=>node.checkVisibility()).length,open:document.querySelectorAll("#tutorPlanPanel details[open]").length,
      title:document.querySelector("#tutorNext h2").textContent,tabs:new Set([...document.querySelectorAll("[data-tutor-tab]")].map(node=>node.offsetTop)).size}));
    assert.deepEqual([top.steps,top.open],[1,0]);
    assert.equal(top.title,await page.evaluate(()=>journeyNext(H).title),"home and plan show the same step");
    await page.locator(".tutor-path summary").first().click();
    const view=await page.evaluate(()=>({open:document.querySelectorAll(".tutor-path[open]").length,cards:document.querySelectorAll(".tutor-path").length,text:document.querySelector(".tutor-paths").innerText,
      small:[...document.querySelectorAll(".tutor-paths button, .tutor-paths summary")].filter(node=>node.offsetParent&&node.getBoundingClientRect().height<44).length,over:document.documentElement.scrollWidth-innerWidth}));
    assert.equal(view.open,1); assert(view.cards>=2); assert.equal(view.small,0); assert(view.over<=1); assert.doesNotMatch(view.text,/[{}]|undefined|null/);
    if (language!=="pt-BR") assert.doesNotMatch(view.text,/você|O caminho deste ponto|Próximo/);
    await page.locator(".tutor-path .primary").first().click();
    assert.equal(await page.evaluate(()=>studio.curriculum),"loose-pieces");
    // From a reviewed game, each recognised mistake has its lesson and a way back to the move.
    await page.evaluate(()=>{const game=H.find(game=>game.mv[4]==="Nxe5");selectTab("hist");openHistoryGame(game);R.self=false;go(5);});
    await page.locator("#reviewStudy").click();
    assert.equal(await page.evaluate(()=>studio.curriculum),"loose-pieces");
    await page.evaluate(()=>document.querySelector("#studioBack")?.click()??window.lanceNativeBack());
    assert.deepEqual(errors,[]); await context.close();
  }

  // Every explanation, fact and link works in the three languages.
  {
    const {page,context,errors}=await player();
    const report=await page.evaluate(()=>{
      const bad=[], game={mv:["e4"],m:"bot",c:"w",r:"Pretas venceram",playedAt:Date.now()};
      for (const language of ["pt-BR","en","es"]) {
        applyUILanguage(language);
        for (const [id,path] of Object.entries(TUTOR_PATHS)) {
          for (const fact of path.facts?Object.keys(path.facts):[undefined]) {
            const text=tutorFact({point:id,fact,game,ply:1,move:"Nf3",best:"Bb5",reply:"Qxf2+",mate:"Qxf7#",piece:"n",square:"f3",won:"p",guard:["n","f6"],front:["k","e1"],by:["b","b5"],checks:["Qh5+","Qf7+"],targets:[["k","e1"],["r","a1"]]});
            if (/[{}]|undefined/.test(text)) bad.push(language+" "+text);
          }
          for (const ref of [path.lesson,path.then,path.back]) if (!tutorRefTitle(ref)) bad.push(id+" "+ref);
        }
      }
      return bad;
    });
    assert.deepEqual(report,[]);
    const speed=await page.evaluate(async()=>{for (let i=0;i<20;i++) await playGame(["looseQueen","clean","looseBishop","movedKing"][i%4],20-i);tutorPaths(H);const from=performance.now();for (let i=0;i<20;i++) tutorPaths(H);return (performance.now()-from)/20;});
    assert(speed<60,"path choice took "+speed+" ms");
    assert.deepEqual(errors,[]); await context.close();
    console.log("escolha do caminho com 20 partidas:",speed.toFixed(1),"ms");
  }
  await browser.close();
  console.log("OK • iniciante, intermediário e erro repetido: motivo com partida e lance, etapas em ordem, outro texto na volta do erro, três idiomas");
})().catch(error=>{console.error(error);process.exit(1);});
