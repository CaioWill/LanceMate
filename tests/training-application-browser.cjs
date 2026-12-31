// SPDX-License-Identifier: AGPL-3.0-only
const {backToTutorReview,goToAppTab,openHistory,openSettings,openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

// A cooperative synthetic game starting from the standard initial position.
const prefix=`f4 c6 Nh3 a6 Ng1 e6 d3 e5 fxe5 g6 b3 Ke7 Kd2 f6 exf6+ Kxf6 Nc3 a5 Rb1 Qb6 g3 Qxg1 Rxg1 Ke6
  a3 Bxa3 Bxa3 Nh6 d4 Rg8 h4 Na6 Kc1 Kf5 Rh1 Rf8 Bxf8 Rb8 Bxh6 d5 Nxd5 cxd5 h5 gxh5 Rxh5+ Ke4 Rxd5 Kxd5
  Bf4 b5 Bxb8 Nxb8 Bg2+ Ke6 Qe1 Kf6 Qxa5 Bg4 Qxb5 Bxe2 Qxb8 Bd1 Kxd1 Kf7 Qg8+ Kxg8 Bb7 Kg7 Bf3 Kg8 Be2 Kf7
  b4 Kf6 Rb3 Ke7 Bd3 Kf8 Bxh7 Kf7 Ke2 Kf6 Bd3 Kf7 Bf5 Kg7 Be6 Kf6 Rb1 Kxe6 d5+ Kxd5 Rb3 Ke5 Re3+ Kd4 Re6 Kc4
  Re7 Kxb4 Rb7+ Kc3 Kf2 Kc4 Rf7 Kd5 Ke2 Ke5 Kf3 Kd6 Kf2 Kc5 Rg7 Kd6 Ra7 Kd5 Rh7 Ke6 Kf1 Kd6 Kg1 Ke6
  Rb7 Kf5 Rh7 Kg4 Re7 Kxg3 Rh7 Kg4 Rh2 Kf4 Rh7 Kg5 Rh4 Kxh4 Kf2 Kg4 Kg1 Kf3 Kh1`.split(/\s+/);
const endings=[
  [["f3","f4"],["c2","c4"],["f4","e4"],["c4","c5"],["e4","d5"],["c5","c6"],["d5","c6"]],
  [["f3","f2"],["c2","c3"],["f2","e3"],["c3","c4"],["e3","d4"],["c4","c5"],["d4","c5"]]
];

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:850}});
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");await closeLessonCards(page);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    const training=async()=>{
      await goToAppTab(page,"aprender");
      await openLearnSection(page,"training");
    };
    const move=async(from,to)=>{
      await page.locator('[data-square="'+from+'"]').click();
      await page.locator('[data-square="'+to+'"]').click();
    };
    const card=page.locator("#trainingSquareApplications");
    await training();
    assert.equal(await card.count(),0);
    await page.locator("#learnHome").click();
    await openLearnSection(page,"curriculum");
    await page.locator('[data-curriculum="pawn-square"] [data-lesson-stage="example"]').click();
    for (let step=0;step<7;step++) await page.locator("#curriculumContinue").click();
    await move("g4","g5");
    await page.waitForFunction(()=>curriculumProgress(SQUARE_RULE_ID).practiceAt);
    await training();
    assert.match(await card.textContent(),/Ainda não há uma corrida de peão/);

    for (const ending of endings) {
      await goToAppTab(page,"jogar");
      await page.locator('[data-m="2p"]').click();
      await page.getByRole("button",{name:/^Livre/}).click();
      assert.equal(await page.evaluate(moves=>{
        for (const san of moves) if (!g.move(san)||g.game_over()) throw Error("Jogada inválida: "+san);
        draw();
        return g.fen().split(" ").slice(0,2).join(" ");
      },prefix),"8/8/8/8/8/5k2/2P5/7K b");
      for (const [from,to] of ending) await move(from,to);
      await page.waitForFunction(length=>H[0]?.mv.length===length&&H[0]?.r==="Empate",prefix.length+ending.length);
      await openHistory(page);
      await page.waitForFunction(length=>historyPageGames[0]?.mv.length===length&&
        historyPageGames[0].playedAt===H[0].playedAt,prefix.length+ending.length);
      await page.getByLabel("Minha cor").first().selectOption("b");
      await page.locator(".history-open").first().click();
      await backToTutorReview(page);
      await page.locator("#runAnalysis").click();
      await page.waitForFunction(()=>R.an&&!R.loading,{},{timeout:120000});
    }

    await page.reload();
    await training();
    assert.match(await card.textContent(),/Defesas encontradas: 1\. Oportunidades perdidas: 1\./);
    assert.deepEqual(await page.evaluate(async()=>{
      const games=await loadTrainingGames(), observations=trainingSquareApplications(games);
      const answers=DIAGNOSTIC_TASKS.map(task=>task.lesson===SQUARE_RULE_ID?"missed":"found");
      const {priority}=diagnosticGameEvidence(games,answers,observations);
      const contrary=diagnosticGameEvidence(games,answers.map(()=>"found"),observations);
      return [priority?.game.mv[priority.ply-1],priority?.count,
        contrary.priority,contrary.observation?.count];
    }),["Kf2",1,null,1]);
    for (const [label,san] of [["Rever defesa encontrada","Kf4"],["Rever oportunidade perdida","Kf2"]]) {
      await card.getByRole("button",{name:label}).click();
      assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.r,R.g.mv[R.idx-1]]),["rev",prefix.length+1,"Empate",san]);
      await training();
    }
    assert.deepEqual(await page.evaluate(async()=>{
      const [game]=await loadTrainingGames();
      return [
        trainingSquareApplications([{...game,variant:"pgn"}]).length,
        trainingSquareApplications([{...game,playedAt:curriculumProgress(SQUARE_RULE_ID).practiceAt}]).length,
        trainingSquareApplications([{...game,r:"Abandono"}]).length,
        trainingSquareApplications([{...game,an:game.an.map(row=>({...row,provisional:true}))}]).length
      ];
    }),[0,0,0,0]);
    for (const [language,text] of [["en","Defences found: 1. Missed opportunities: 1."],
      ["es","Defensas encontradas: 1. Oportunidades perdidas: 1."]]) {
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref="language"]').selectOption(language);
      await training();
      assert.match(await card.textContent(),new RegExp(text.replaceAll(".","\\.")));
    }
    assert.deepEqual(errors,[]);
    console.log("Aplicação após a prática: duas partidas completas analisadas offline, duas decisões diferentes com o mesmo resultado e atalhos para o lance após recarga.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error); process.exitCode=1;});
