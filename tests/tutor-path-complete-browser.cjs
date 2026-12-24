// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// No point of the plan may hold a person for good: each one is studied with the buttons on screen until it
// leaves the plan, again when the review is due, and by the other way when the mistake returns.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const installPerson=require("./student-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin, only=process.env.LANCE_PATH_ONLY?.split(",");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  // Everyone starts without records: a new person for each point.
  const newPerson=async errors=>{
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage();
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(url);
    await page.evaluate(async()=>{await historyReady;await playerStudy.ensure?.();document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();prefs.autoAnalysis="off";autoAnalysis.stop();});
    await installPerson(page);
    await page.evaluate(()=>{
      // One real game with a mistake that can be practised; the test only chooses which point it belongs to.
      window.slip=async(point,minutesAgo,{provisional=false}={})=>{
        const board=new Chess(), an=[];
        for (const [index,san] of "e4 e5 Nf3 Nc6 Nxe5 Nxe5".split(" ").entries()) {
          const fen=board.fen(), move=board.move(san), bad=index===4, code=moveCode(move);
          an.push({...judgeE(fen,move.san,{best:bad?"f1b5":code,cp:bad?30:15,pv:bad?["f1b5","a7a6"]:[code],source:STOCKFISH_SOURCE,depth:14},
            {best:null,cp:bad?280:-15,pv:bad?["c6e5","d2d4"]:[],source:STOCKFISH_SOURCE,depth:14},false),sure:1});
        }
        if (provisional) an[4]={...an[4],b:null};
        const at=Date.now()-minutesAgo*60000;
        await addHistoryGame({m:"bot",c:"w",opponent:"Maia",r:"Pretas venceram",mv:board.history(),an,av:ANALYSIS_VERSION,playedAt:at,d:new Date(at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})});
        await historyWrites; H[0].testPoint=point;
      };
      const original=tutorGameMistakes;
      tutorGameMistakes=game=>game.testPoint===""?[]:game.testPoint?[{point:game.testPoint,game,ply:5,at:matchDate(game),drop:30,move:"Nxe5",best:game.an[4].b?"Bb5":null,reply:"Nxe5",mate:"Qxf7#",piece:"n",square:"e5",won:"p",guard:["n","f6"],front:["k","e1"],by:["b","b5"],checks:["Qh5+","Qf7+"],targets:[["k","e1"],["r","a1"]],...(TUTOR_PATHS[game.testPoint].facts?{fact:Object.keys(TUTOR_PATHS[game.testPoint].facts)[0]}:{})}]:original(game);
      window.stateOf=point=>{const paths=tutorPaths(tutorOwnGames().slice(0,TRAINING_GAME_LIMIT)),item=paths.active.find(item=>item.id===point);
        return item?"active "+item.next.kind+(item.again?" again":""):paths.done.some(item=>item.id===point)?"done":"none";};
    });
    return page;
  };
  const errors=[], failed=[];
  const page=await newPerson(errors);
  const ids=(await page.evaluate(()=>Object.keys(TUTOR_PATHS))).filter(id=>!only||only.includes(id));
  await page.context().close();
  const attend=async([index,id])=>{
    let page;
    const started=Date.now();
    try {
      page=await newPerson(errors);
      // Every other one misses the first try of all puzzles.
      const report=await page.evaluate(async({id,misses})=>{
        const need=(ok,text)=>{if (!ok) throw new Error(id+": "+text);}, brief=steps=>steps.map(step=>step.kind+(step.count>1?"×"+step.count:"")).join(" ");
        personMiss=()=>misses;
        await slip(id,3000); await slip(id,2900);
        need(stateOf(id).startsWith("active"),"not on the plan");
        const first=await personStudy(id);
        need(stateOf(id)==="done","still on the plan: "+stateOf(id));
        need(!(await personPlan()).includes(id),"still on the screen");
        // A review a day is enough to keep up.
        let reviews=0;
        for (let day=0;day<12;day++) {
          dayShift+=DAY; const due=await personStudy(id);
          need(due.every(step=>step.kind==="review"),"day "+day+" asked for more than a review: "+brief(due)); reviews+=due.length;
        }
        await slip("",60); await slip("",50);
        need(tutorPaths(tutorOwnGames()).done.find(item=>item.id===id).quiet===2,"the games without the mistake were not counted");
        need(reviews,"no review in twelve days"); need(stateOf(id)==="done","review did not close: "+stateOf(id));
        // The mistake returns, and the newest one has no position to practise.
        await slip(id,30); await slip(id,20,{provisional:true});
        need(/ again$/.test(stateOf(id)),"the point did not return: "+stateOf(id));
        dayShift+=3600000;
        const again=await personStudy(id);
        need(stateOf(id)==="done","after returning: "+stateOf(id));
        dayShift+=DAY*2;
        return {first:brief(first),reviews,again:brief(again)};
      },{id,misses:index%2===1});
      console.log("PASS",id,"|",report.first,"| revisões",report.reviews,"| voltou:",report.again,"|",Math.round((Date.now()-started)/1000)+"s");
    } catch (error) {failed.push(id);console.log("FAIL",id,error.message.split("\n")[0]);}
    await page?.context().close();
  };
  // Three people at a time in the same browser: they do not share any record.
  const queue=[...ids.entries()];
  await Promise.all([0,1,2].map(async()=>{while (queue.length) await attend(queue.shift());}));
  assert.deepEqual(errors,[]); await browser.close();
  assert.deepEqual(failed,[]);
  console.log("OK • "+ids.length+" pontos do plano estudados pelos botões até sair, revisados e refeitos na volta do erro");
})().catch(error=>{console.error(error);process.exit(1);});
