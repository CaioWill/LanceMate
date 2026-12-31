// SPDX-License-Identifier: AGPL-3.0-only
const {backToTutorReview,chooseBoardOption,goToAppTab,openHistory,openSettings,openWorkspace,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,chromiumSandbox:true});
  try {
    const errors=[];
    async function learner() {
      const context=await browser.newContext({viewport:{width:390,height:850}});
      const page=await context.newPage();
      page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,url);
      await page.waitForFunction(()=>navigator.serviceWorker.controller);
      await context.setOffline(true);
      await page.reload();await page.evaluate(()=>historyReady);
      return page;
    }
    const training=async page=>{
      await goToAppTab(page,"aprender");
      await openLearnSection(page,"training");
    };
    const move=async(page,from,to)=>{
      await page.locator('[data-square="'+from+'"]').click();
      await page.locator('[data-square="'+to+'"]').click();
      await page.waitForFunction(()=>!studio?.saving);
    };
    const next=page=>page.locator("#diagnosticNext").click();

    const page=await learner();
    const initialRating=await page.evaluate(()=>JSON.stringify({bot:RT,puzzles:progressData.rating}));
    const card=page.locator("#trainingDiagnostic");
    await training(page);
    // Without games, no skill is judged: each one says how many are missing.
    await page.locator('[data-tutor-tab="competence"]').click();
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll("[data-skill]")].map(node=>node.dataset.state)),Array(6).fill("watching"));
    await page.locator('[data-tutor-tab="plan"]').click();
    await page.locator("#diagnosticStart").click();
    assert.match(await page.locator("#msg").textContent(),/roque curto/);
    await page.locator("#diagnosticSkip").click();
    // "I don't know yet" goes straight on, says where to see the solution and offers the rules.
    await page.waitForFunction(()=>studio?.index===1&&!studio.saving);
    assert.match(await page.locator("#learnActivity").textContent(),/Posição 1 pulada\. Você revê a solução no fim\./);
    assert.equal(await page.locator("#diagnosticRules").count(),1);
    await move(page,"c3","e5");
    assert.equal(await page.evaluate(()=>g.in_check()),false);
    assert.deepEqual(await page.evaluate(()=>diagnosticAnswers()),["skipped","found"]);
    assert(await page.evaluate(()=>{
      const state=()=>JSON.stringify([g.fen(),g.history(),diagnosticAnswers()]);
      const before=state();
      back(); step(); go(0);
      return state()===before;
    }));
    await page.reload();await page.evaluate(()=>historyReady);
    await training(page);
    assert.match(await card.textContent(),/2 de 6 posições/);
    await page.locator("#diagnosticStart").click();
    assert.equal(await page.locator("#studyPositionHeading h2").textContent(),"Posição 3 de 6");
    await move(page,"e1","e7");
    assert.equal(await page.evaluate(()=>g.in_checkmate()),false);
    await next(page);
    await move(page,"f5","d6");
    await next(page);
    await move(page,"f4","e4");
    await next(page);
    await move(page,"h6","h4");
    await next(page);
    // A diagnosis just finished opens on the suggestion, with the focus there; the answers are one tap away.
    await page.waitForFunction(()=>document.activeElement===document.querySelector("#tutorNext h2"));
    assert.equal(await page.locator("#tutorDiagnosticAnswers").count(),1);
    // Back from the answers, by the button of the device too, the suggestion still offers them.
    await page.locator("#tutorDiagnosticAnswers").click();await page.waitForFunction(()=>studio?.review);
    await page.evaluate(()=>window.lanceNativeBack());await page.locator("#tutorDiagnosticAnswers").waitFor();
    assert.match(await card.textContent(),/Comece a revisão por regras/);
    assert.match(await card.textContent(),/Regras: 1 de 2 resolvidas, 1 sem resposta/);
    assert.match(await card.textContent(),/Tática: 1 de 2 resolvidas, 0 sem resposta/);
    assert.match(await card.textContent(),/Finais: 1 de 2 resolvidas, 0 sem resposta/);
    const answers=["skipped","found","missed","found","found","missed"];
    assert.deepEqual(await page.evaluate(async()=>validateBackup(backupEnvelope({lch:null,lcStudyScope:await playerStudy.backup(playerStudy.capture())}))
      .lcStudyScope.curriculum[DIAGNOSTIC_ID].answers),answers);
    assert.equal(await page.evaluate(()=>JSON.stringify({bot:RT,puzzles:progressData.rating})),initialRating);
    await page.locator("#diagnosticStart").click();
    assert.match(await page.locator("#learnActivity").textContent(),/Sem resposta/);
    await page.locator("#diagnosticSolution").click();
    assert.equal(await page.evaluate(()=>g.history()[0]),"O-O");
    for (let index=0;index<5;index++) await next(page);
    assert.equal(await page.locator("#diagnosticAlternative").count(),0);
    await page.locator("#diagnosticSolution").press("Enter");
    assert.equal(await page.evaluate(()=>document.activeElement.id),"diagnosticSolution");
    for (const [index,rank] of [1,2,3,1].entries()) {
      const sample=await page.evaluate(()=>({
        history:g.history(),turn:$("#curriculumSessionTurn").textContent,
        message:$("#msg .bb").textContent,record:diagnosticAnswers()
      }));
      assert.deepEqual(sample.history,["Rh"+rank]);
      assert.equal(sample.turn,"Último lance: Th"+rank+".");
      assert(sample.message.startsWith("Solução "+rank+" de 3 · Th"+rank+"."));
      assert.deepEqual(sample.record,answers);
      if(index<3){
        await page.locator("#diagnosticAlternative").press("Enter");
        assert.equal(await page.evaluate(()=>document.activeElement.id),"diagnosticAlternative");
      }
    }
    await page.locator("#diagnosticSolution").press("Enter");
    assert.equal(await page.locator("#diagnosticAlternative").count(),0);
    assert.equal(await page.evaluate(()=>g.fen()===DIAGNOSTIC_TASKS[5].fen),true);
    await page.locator("#diagnosticLesson").click();
    assert.equal(await page.evaluate(()=>studio.curriculum),"philidor-third-rank");
    await page.locator("#curriculumReturn").click();
    assert.equal(await page.locator("#studyPositionHeading h2").textContent(),"Posição 6 de 6");
    assert.deepEqual(await page.evaluate(()=>diagnosticAnswers()),answers);
    await page.locator("#reviewFocusBack").click();
    // The focus goes back to where the review started one frame after the page is drawn: a key pressed before that lands on the other button.
    await page.waitForFunction(()=>document.activeElement?.id==="diagnosticStart");
    const last=page.locator('[data-diagnostic-review="5"]');
    await last.press("Enter");
    await page.locator("#reviewFocusBack").click();
    await page.waitForFunction(()=>document.activeElement?.dataset.diagnosticReview==="5");
    await goToAppTab(page,"aprender");
    await page.locator('[data-learn-action="diagnostic"]').press("Enter");
    assert.deepEqual(await page.evaluate(()=>[studio.index,studio.review,diagnosticAnswers()]),[0,true,answers]);
    assert.equal(await page.evaluate(()=>JSON.stringify({bot:RT,puzzles:progressData.rating})),initialRating);
    for (const [language,title] of [["en","Initial assessment"],["es","Evaluación inicial"]]) {
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref="language"]').selectOption(language);
      await training(page);
      assert.equal(await card.locator("h2").textContent(),title);
      await page.locator("#diagnosticStart").click();
      assert.equal(await page.locator("#msg span").getAttribute("lang"),language);
    }

    const advanced=await learner();
    // The tutor would also read the assessment game played here; this suite counts only the games it analyses itself.
    await advanced.evaluate(()=>{prefs.autoAnalysis="off";savePrefs();});
    await training(advanced);
    await advanced.locator("#diagnosticStart").click();
    for (const [from,to] of [["e1","g1"],["c3","e5"],["e1","e8"],["f5","d6"],["f4","g5"],["h6","h2"]]) {
      await move(advanced,from,to);
      await next(advanced);
    }
    assert.deepEqual(await advanced.evaluate(()=>diagnosticAnswers()),Array(6).fill("found"));
    await advanced.locator("#diagnosticPlay").click();
    assert.deepEqual(await advanced.evaluate(()=>[tab,mode,clock.left,matchOpen]),["jogar","diagnostic",{w:900000},true]);
    assert.deepEqual(await advanced.evaluate(()=>[diagnosticAnswers().length,playerStudy.available()]),[6,false]); // the study stays, the tutor is off during the match
    assert.match(await advanced.locator("#match").textContent(),/Partida diagnóstica · Sem rating/);
    await move(advanced,"e2","e4");
    await advanced.waitForFunction(()=>!lock&&g.history().length===2);
    assert.deepEqual(await advanced.evaluate(()=>{
      const snapshot=()=>JSON.stringify([g.fen(),clock,outcome,BS.assessment]);
      const before=snapshot();
      back();step();go(0);
      return [snapshot()===before,BS.assessment.plies[1],BS.engine];
    }),[true,"maia","Maia-3 5M"]);
    await advanced.evaluate(async()=>{
      tickClock(clock.stamp+clock.left.w+1);
      await historyWrites;
    });
    assert.deepEqual(await advanced.evaluate(()=>{
      const game=H[0];
      const backedUp=validateBackup(backupEnvelope({lch:[game]})).lch[0];
      return [game.variant,game.finish.reason,game.ratingAfter,validDiagnosticMatch(backedUp),
        trainingGameEligible(game),statsMatch(game),
        trainingGameEligible({...game,assessment:{...game.assessment,plies:[game.assessment.plies[0],"stockfish"]}})];
    }),["diagnostic","Tempo esgotado",undefined,true,true,null,false]);
    assert.equal(await advanced.evaluate(()=>JSON.stringify({bot:RT,puzzles:progressData.rating})),initialRating);
    await advanced.reload();await advanced.evaluate(()=>historyReady);
    await training(advanced);
    assert.deepEqual(await advanced.evaluate(()=>diagnosticAnswers()),Array(6).fill("found"));
    await advanced.locator("#diagnosticReviewMatch").click();
    await backToTutorReview(advanced);
    assert.match(await advanced.locator("#analysisStatus").textContent(),/Lances do Maia: 1 · Reserva: 0/);
    assert.deepEqual(await advanced.evaluate(()=>[R.g.variant,R.g.mv.length,R.g.assessment.plies.length]),["diagnostic",2,2]);
    await advanced.locator("#reviewFocusBack").click();
    await advanced.waitForFunction(()=>tab==="aprender"&&learnSection==="training"&&document.activeElement.id==="diagnosticReviewMatch");
    await advanced.locator("#diagnosticPlay").click();
    await advanced.evaluate(()=>{
      const engine=maiaMove;
      maiaMove=()=>Promise.reject(new Error("Falha simulada do Maia"));
      window.restoreMaiaForTest=()=>{maiaMove=engine;};
    });
    await move(advanced,"e2","e4");
    await advanced.waitForFunction(()=>!lock&&g.history().length===2);
    assert.deepEqual(await advanced.evaluate(async()=>{
      window.restoreMaiaForTest();
      tickClock(clock.stamp+clock.left.w+1);
      await historyWrites;
      const game=H[0];
      return [game.engine,game.assessment.plies[1],validDiagnosticMatch(game),trainingGameEligible(game)];
    }),["Stockfish 19 (reserva)","stockfish",true,false]);
    async function analyzeMiss(target,first="f3",second="g4",reply="e5") {
      const moves=[first,reply,second,"Nc6","h3","Qh4#"];
      await target.evaluate(async mv=>{
        const position=new Chess();
        for (const san of mv) if (!position.move(san)) throw Error(san);
        if (!position.in_checkmate()) throw Error("A partida precisa terminar em mate.");
        await addHistoryGame({m:"2p",variant:"2p",r:"Pretas venceram",d:"Ensaio do tutor",
          playedAt:Date.now(),mine:"b",mv});
      },moves);
      await openHistory(target);
      await target.waitForFunction(line=>historyPageGames[0]?.mv.join(" ")===line,moves.join(" "));
      await target.locator(".history-open").first().click();
      await backToTutorReview(target);
      await target.locator("#analysisLevel").selectOption(reply==="e6"?"deep":"full");
      await target.locator("#runAnalysis").click();
      await target.waitForFunction(()=>R.an&&!R.loading);
      assert.equal(await target.evaluate(()=>R.an[3].theme),"missed");
      assert.deepEqual(await target.evaluate(()=>[R.an[3].b?.san,R.an[3].provisional]),["Dh4#",false]);
      await training(target);
      await target.locator("#trainingHistory").waitFor();
    }
    await openSettings(page,"settingsAccess");
    await page.locator('[data-pref="language"]').selectOption("pt-BR");
    await analyzeMiss(page);
    await page.locator("#diagnosticFollowUp").click();
    assert.deepEqual(await page.evaluate(()=>g.moves().filter(san=>san.endsWith("#")).sort()),["Qe8#","Qg7#"]);
    await move(page,"g6","g5");
    assert.match(await page.locator("#learnActivity").textContent(),/Resposta a rever/);
    assert.match(await page.locator("#msg").textContent(),/De8 é mate/);
    await next(page);
    assert.equal(await page.evaluate(async()=>{
      const complete=DIAGNOSTIC_TASKS.map(()=>"found");
      return diagnosticGameEvidence(await loadTrainingGames(),complete,null).priority?.probeAnswer;
    }),"missed");
    await page.locator("#trainingPrioritySource").filter({hasText:"Ver lance de origem"}).click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.r,R.g.mv[3]]),["rev",4,"Pretas venceram","Nc6"]);
    await chooseBoardOption(page,"play");
    await page.locator("#reviewFocusBack").click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.br,R.idx]),["rev",false,4]);
    await page.locator("#reviewFocusBack").click();
    await page.waitForFunction(()=>tab==="aprender"&&learnSection==="training"&&document.activeElement.id==="trainingPrioritySource");
    await page.locator('[data-tutor-tab="evidence"]').click();
    const source=page.locator("#tutorEvidencePanel article button").first();
    assert(await source.evaluate(b=>b.closest("article").contains(document.getElementById(b.getAttribute("aria-describedby")))));
    await source.click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[3],document.activeElement===$("#ml .cur")]),["rev",4,"Nc6",true]);
    await page.evaluate(()=>window.lanceNativeBack());
    await page.waitForFunction(()=>tab==="aprender"&&learnSection==="training"&&
      document.querySelector('[data-tutor-tab="evidence"]').getAttribute("aria-pressed")==="true"&&
      document.activeElement===document.querySelector("#tutorEvidencePanel article button"));
    await analyzeMiss(advanced);
    async function assertMateObservationOnly(expectedProbe) {
      const signal=await advanced.evaluate(async()=>{
        const {priority,observation}=trainingEvidence(await loadTrainingGames());
        return [priority,observation?.probe,observation?.probeAnswer,observation?.count,observation?.ply];
      });
      assert.deepEqual(signal,[null,"mate-in-one",expectedProbe,1,4]);
    }
    await assertMateObservationOnly(null);
    assert.equal(await advanced.locator("#trainingPrioritySource").filter({hasText:"Ver lance de origem"}).count(),0);
    await advanced.locator("#diagnosticObserve").click();
    assert.deepEqual(await advanced.evaluate(()=>[tab,R.idx]),["rev",4]);
    await training(advanced);
    await advanced.locator("#diagnosticFollowUp").click();
    assert.match(await advanced.locator("#studyPositionHeading h2").textContent(),/Posição complementar/);
    await advanced.locator("#diagnosticSkip").click();await advanced.waitForFunction(()=>!studio?.saving);
    assert.deepEqual(await advanced.evaluate(async()=>{
      const games=await loadTrainingGames();
      const answers=diagnosticAnswers().map((answer,index)=>index===2?"skipped":answer);
      const {priority,observation}=diagnosticGameEvidence(games,answers,null);
      return [priority,observation?.count];
    }),[null,1]);
    await advanced.locator("#diagnosticFollowUp").click();
    await move(advanced,"g6","g7");
    assert.equal(await advanced.evaluate(()=>g.in_checkmate()),true);
    assert.match(await advanced.locator("#learnActivity").textContent(),/Resposta encontrada/);
    await advanced.reload();await advanced.evaluate(()=>historyReady);
    await training(advanced);
    await advanced.locator("#diagnosticFollowUp").filter({hasText:"Rever posição complementar"}).click();
    await advanced.locator("#diagnosticSolution").click();
    assert.equal(await advanced.evaluate(()=>g.history()[0]),"Qe8#");
    await next(advanced);
    assert.deepEqual(await advanced.evaluate(async()=>validateBackup(backupEnvelope({lch:null,lcStudyScope:await playerStudy.backup(playerStudy.capture())}))
      .lcStudyScope.curriculum["training-diagnostic-probe-mate-in-one-v1"]),{answer:"found"});
    await assertMateObservationOnly("found");
    assert.equal(await advanced.locator("#trainingPrioritySource").filter({hasText:"Ver lance de origem"}).count(),0);
    await analyzeMiss(advanced,"g4","f3");
    assert.deepEqual(await advanced.evaluate(async()=>{
      const {priority,observation,count}=trainingEvidence(await loadTrainingGames());
      return [priority,observation?.count,count];
    }),[null,1,2]);
    await analyzeMiss(advanced,"g4","f3","e6");
    assert.deepEqual(await advanced.evaluate(async()=>{
      const {priority,count}=trainingEvidence(await loadTrainingGames());
      return [priority?.count,count];
    }),[2,3]);
    await advanced.locator("#trainingPrioritySource").filter({hasText:"Ver lance de origem"}).click();
    assert.deepEqual(await advanced.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",4,"g4"]);
    assert.deepEqual(await advanced.evaluate(async()=>{
      const games=(await loadTrainingGames()).map(game=>({...game,variant:"pgn"}));
      return diagnosticGameEvidence(games,diagnosticAnswers(),null);
    }),{priority:null,observation:null});
    // A reserve game stays reviewable without becoming a Maia observation.
    const latest=await advanced.evaluate(async()=>{
      const match=H.find(game=>game.variant==="diagnostic");
      for(let i=0;i<50;i++)await addHistoryGame({m:"2p",d:"Teste",r:"Empate",mv:["d4","d5"]});
      return historyIds.get(match);
    });
    await advanced.reload();await advanced.evaluate(()=>historyReady);await training(advanced);
    const lookup=advanced.locator("#diagnosticReviewMatch");
    await lookup.waitFor();
    assert.equal(await lookup.textContent(),"Buscar partida diagnóstica no histórico");
    await lookup.click();await advanced.locator("#engineReview").waitFor();
    assert.deepEqual(await advanced.evaluate(()=>[historyIds.get(R.g),R.g.assessment.plies[1],trainingGameEligible(R.g),H.length,basicHistoryReady]),
      [latest,"stockfish",false,50,false]);
    const timed=await learner();
    assert.deepEqual(await timed.evaluate(async()=>{
      await historyReady;
      function sample(mv) {
        const position=new Chess(), clocks=[800000,600000,19000,15000,10000,5000];
        const an=mv.map((san,index)=>{
          const move=position.moves({verbose:true}).find(candidate=>candidate.san!==san);
          if (!position.move(san)||!move) throw Error("Posição inválida no cenário de relógio");
          return {san,cls:index===6?5:2,sure:1,source:STOCKFISH_SOURCE,provisional:false,
            b:{from:move.from,to:move.to,san:pt(move.san)},bestLine:[]};
        });
        return {m:"bot",variant:"diagnostic",c:"w",r:"Empate",d:"Diagnóstico de relógio",mv,an,av:ANALYSIS_VERSION,
          assessment:{model:"Maia-3 5M",botInput:1500,playerInput:1500,initialMs:900000,
            plies:mv.map((_,index)=>index%2?"maia":clocks[index/2])}};
      }
      const first=sample(["e4","e5","Nf3","Nc6","Bc4","Nf6","d3","Bc5","Nc3","d6","O-O"]);
      const second=sample(["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O","Nf3"]);
      const copy=diagnosticTimeEvidence([first,structuredClone(first)]);
      const both=diagnosticTimeEvidence([first,second]);
      const provisional=structuredClone(second);
      provisional.an[6].provisional=true;
      const uncertain=diagnosticTimeEvidence([first,provisional]);
      await addHistoryGame(first);
      await addHistoryGame(second);
      return [copy.games,copy.repeat,both.games,both.low,both.enough,both.repeat?.ply,uncertain.repeat];
    }),[1,null,2,{total:6,errors:2},{total:6,errors:0},7,null]);
    await training(timed);
    assert.match(await timed.locator("#trainingClockEvidence").textContent(),/2 de 6.*0 de 6/);
    await timed.locator("#trainingHistory").filter({hasText:"Recalcular sem relógio"}).click();
    assert.deepEqual(await timed.evaluate(()=>[tab,R.exercise.k,g.history().length]),["rev",6,6]);
    assert.match(await timed.locator("#msg").textContent(),/Calcule sem relógio/);
    assert.deepEqual(errors,[]);
    console.log("Diagnóstico offline: regras, tática e finais, retomada, respostas puladas, revisão recomendada, três idiomas e ratings preservados.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
