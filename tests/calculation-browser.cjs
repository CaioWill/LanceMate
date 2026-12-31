// SPDX-License-Identifier: AGPL-3.0-only
const {backToTutorReview,goToAppTab,openHistory,openSettings,openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:850}});
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");await closeLessonCards(page);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    const menu=page.locator('[data-section="curriculum"]');
    const lesson=page.locator('[data-curriculum="mate-two-calculation"]');
    const next=page.locator("#curriculumContinue");
    const message=page.locator("#msg");
    const progress=()=>page.evaluate(()=>curriculumProgress(MATE_CALCULATION_ID));
    const moves=()=>page.evaluate(()=>g.history());
    const move=async(from,to)=>{
      await page.locator('[data-square="'+from+'"]').click();
      await page.locator('[data-square="'+to+'"]').click();
    };
    await openLearnSection(page,"curriculum");
    await lesson.locator("[data-lesson-stage=visualize]").click();
    const initial=await page.evaluate(()=>g.fen());
    const candidateSquare=page.locator('[data-square="d7"]');
    assert(await candidateSquare.isDisabled());
    await candidateSquare.press("Enter");
    assert.equal(await page.evaluate(()=>g.fen()),initial);
    const first=page.getByRole("textbox",{name:"Primeiro lance",exact:true});
    const branches=page.getByLabel("Respostas do adversário e mates",{exact:true});
    const verdict=page.locator("#mateVisualizationStatus");
    const submit=page.getByRole("button",{name:"Conferir cálculo"});
    await first.fill("d7g7");
    await branches.fill("h5h6 c2g6");
    await submit.click();
    await page.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector("#mateVisualizationStatus").textContent),"falta calcular");
    await branches.fill("h5h6 c2g6\nh5h6 c2h7");
    await submit.click();
    await page.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector("#mateVisualizationStatus").textContent),"ilegal ou foi repetida");
    await branches.fill("h5h6 c2g6\nh5h4 c2h2");
    await submit.click();
    await page.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector("#mateVisualizationStatus").textContent),"Cálculo correto");
    assert.equal(await page.evaluate(()=>g.fen()),initial);
    // The same answer, written the way the board shows it; and the person has where to go next.
    assert(await page.locator("#mateVisualizationNext").isVisible());
    await first.fill("Tg7");await branches.fill("Rh6 Dg6#\nrh4 dh2");
    assert(await page.locator("#mateVisualizationNext").isHidden());
    await submit.click();
    await page.waitForFunction(()=>/Cálculo correto/.test(document.querySelector("#mateVisualizationStatus").textContent));
    assert.deepEqual(await page.evaluate(()=>{const c=new Chess();return ["Cf3","g1f3","Nf3","cf3","e4","e5","Rf3"].map(t=>writtenMove(c,t)?.san??null);}),["Nf3","Nf3","Nf3","Nf3","e4",null,null]);
    await page.locator("#mateVisualizationNext").click();
    assert.equal(await page.evaluate(()=>studio.stage),"practice");
    await page.evaluate(()=>openCurriculumStage(studio.curriculum,"visualize"));
    const observation=(await progress()).visualization;
    assert.equal(observation.firstCorrect,false);
    assert(Number.isFinite(observation.solvedAt));
    assert.equal((await progress()).practiceAt,undefined);
    await (await page.locator("#curriculumBack:visible").count()?page.locator("#curriculumBack").click():page.evaluate(()=>window.lanceNativeBack()));
    await lesson.locator("[data-lesson-stage=example]").click();
    for (let i=0;i<3;i++) await next.click();
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Rb4","Ka7","Qb7#"]);
    await next.click();
    assert.deepEqual(await page.evaluate(()=>g.moves()),["Ka7","Ka5"]);
    await next.click();
    await move("g2","b7");
    assert.match(await message.textContent(),/Rxb7/);
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),[]);
    await move("g2","b2");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Qb2","Ka8"]);
    await move("f1","a1");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Qb2","Ka8","Ra1#"]);
    assert.equal((await progress()).practiceAt,undefined);
    assert.match(await next.textContent(),/outra defesa/);
    await next.click();
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Qb2","Ka6"]);
    await move("f1","f2");
    assert.match(await message.textContent(),/rei não está em xeque/);
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Qb2","Ka6"]);
    await move("f1","a1");
    await page.waitForFunction(()=>Number.isFinite(curriculumProgress(MATE_CALCULATION_ID).practiceAt));
    await (await page.locator("#curriculumBack:visible").count()?page.locator("#curriculumBack").click():page.evaluate(()=>window.lanceNativeBack()));
    await lesson.locator("[data-lesson-stage=example]").click();
    for (let i=0;i<5;i++) await next.click();
    await move("f1","b1");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Rb1","Ka6"]);
    await move("g2","a2");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Rb1","Ka6","Qa2#"]);
    await next.click();
    await move("g1","b1");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Rb1","Ka7"]);
    await move("h1","b7");
    assert.equal((await progress()).transfer,undefined);
    await next.click();
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Rb1","Ka5"]);
    await move("h1","a8");
    await page.waitForFunction(()=>curriculumProgress(MATE_CALCULATION_ID).transfer===true);
    const {due,transfer}=await progress();
    assert.equal(transfer,true);
    assert(Number.isFinite(due));
    await page.reload();
    await page.waitForFunction(expected=>JSON.stringify(curriculumProgress(MATE_CALCULATION_ID).visualization)===expected,JSON.stringify(observation));
    await page.evaluate(time=>{Date.now=()=>time;},due);
    await openLearnSection(page,"training");
    await page.locator("[data-training-lesson=mate-two-calculation]").click();
    await move("b7","g7");
    await move("f6","h6");
    await next.click();
    await move("f6","h6");
    await page.waitForFunction(due=>curriculumProgress(MATE_CALCULATION_ID).recalledAt===due,due);

    const fen="6Q1/8/8/8/8/8/3K4/5k2 w - - 0 1";
    const pgn='[White "Teste"]\n[Black "Defesa"]\n[SetUp "1"]\n[FEN "'+fen+'"]\n[Result "1/2-1/2"]\n\n1. Qg3 1/2-1/2';
    await openSettings(page,"settingsAccount");
    await page.locator("#pgnOpen").click();
    await page.locator("#localImport").setInputFiles({name:"calculo.pgn",mimeType:"text/plain",buffer:Buffer.from(pgn)});
    await page.waitForFunction(fen=>H.some(game=>game.initialFen===fen),fen);
    await openHistory(page);
    await page.getByLabel("Minha cor").selectOption("w");
    await page.locator(".history-open").click();
    await backToTutorReview(page);
    await page.locator("#analysisLevel").selectOption("full");
    await page.locator("#runAnalysis").click();
    await page.waitForFunction(()=>Boolean(R.an)&&!R.loading);
    await page.locator("#ml button").first().click();
    const recognition=await page.evaluate(()=>{
      const position=new Chess(R.g.initialFen), row=R.an[0];
      return [
        tutorMateCalculationOpportunity(position,row)?.fen,
        tutorMateCalculationOpportunity(position,{...row,provisional:true}),
        tutorMateCalculationOpportunity(position,{...row,san:"Ke3"}),
        position.fen()
      ];
    });
    assert.deepEqual(recognition,[fen,null,null,fen]);
    const curriculumProgressBefore=await progress();
    await page.locator("#reviewMateCalculation").click();
    assert.equal(await page.evaluate(()=>g.fen()),fen);
    await move("g8","g3");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),[]);
    await page.locator("#curriculumReturn").click();
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingMateCalculation").click();
    assert.equal(await page.evaluate(()=>g.fen()),fen);
    // Tentativas no mesmo milissegundo são inconclusivas por decisão do produto; o relógio do ensaio avança.
    await page.evaluate(time=>{Date.now=()=>time;},due+1000);
    await move("d2","e3");
    await page.waitForFunction(expected=>JSON.stringify(g.history())===JSON.stringify(expected),["Ke3","Ke1"]);
    await move("g8","g1");
    await page.waitForFunction(()=>g.in_checkmate());
    assert.deepEqual(await progress(),curriculumProgressBefore);
    await page.locator("#curriculumReturn").click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,"Qg3"]);
    await page.reload();
    const attempts=await page.evaluate(async()=>{
      await historyReady;
      const {entries}=await savedHistory();
      const games=entries.map(entry=>entry.game);
      const restored=validateBackup(backupEnvelope({lch:games})).lch[0];
      return Object.values(restored.mateAttempts);
    });
    assert.deepEqual(attempts.map(({ply,step,correct})=>[ply,step,correct]),
      [[1,"candidate",false],[1,"mate",true]]);
    assert(attempts.every(attempt=>Number.isSafeInteger(attempt.at)));
    await page.evaluate(solvedAt=>{Date.now=()=>solvedAt;},attempts[1].at);
    await openLearnSection(page,"training");
    await page.locator("#trainingMinutes").waitFor();
    assert.equal(await page.locator("#trainingMateCalculation").count(),0);
    await page.evaluate(solvedAt=>{Date.now=()=>solvedAt+7*DAY;},attempts[1].at);
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingMateCalculation").click();
    assert.equal(await page.evaluate(()=>g.fen()),fen);
    assert.deepEqual(errors,[]);
    console.log("Cálculo offline: visualização sem mover peças, todas as defesas, revisão e exercício de partida própria.");
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
