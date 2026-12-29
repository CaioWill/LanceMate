// SPDX-License-Identifier: AGPL-3.0-only
const {goToAppTab,openHistory,openSettings,openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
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
    await page.reload();await page.evaluate(()=>historyReady);
    const start=()=>openLearnSection(page,"curriculum");
    const opposition=page.locator("[data-curriculum=king-pawn-opposition]");
    const squareRule=page.locator("[data-curriculum=pawn-square]");
    const lucena=page.locator("[data-curriculum=lucena-bridge]");
    const philidor=page.locator("[data-curriculum=philidor-third-rank]");
    const next=()=>page.locator("#curriculumContinue").click();
    const move=async(from,to)=>{
      await page.locator('[data-square="'+from+'"]').click();
      await page.locator('[data-square="'+to+'"]').click();
      await page.waitForFunction(()=>!studio?.saving);
    };
    const analyzeEndgame=async (fen,side,moveText)=>{
      const pgn='[White "Teste"]\n[Black "Defesa"]\n[SetUp "1"]\n'+
        '[FEN "'+fen+'"]\n[Result "*"]\n\n'+moveText+' *';
      await openSettings(page,"settingsAccount");
      await page.locator("#pgnOpen").click();
      await page.locator("#localImport").setInputFiles({
        name:"final.pgn",mimeType:"text/plain",buffer:Buffer.from(pgn)
      });
      await page.waitForFunction(fen=>H[0]?.initialFen===fen,fen);
      await openHistory(page);
      await page.waitForFunction(fen=>historyPageGames[0]?.initialFen===fen,fen);
      await page.getByLabel("Minha cor").first().selectOption(side);
      await page.locator(".history-open").first().click();
      await page.locator("#engineReview").click();
      await page.locator("#analysisLevel").selectOption("full");
      await page.locator("#runAnalysis").click();
      await page.waitForFunction(()=>Boolean(R.an)&&!R.loading);
      await page.locator("#ml button").first().click();
      // The tutor only teaches after a second, careful look at the move.
      await page.waitForFunction(()=>R.an[0].sure!==undefined||R.an[0].cls<4);
    };
    const pgn='[White "Teste"]\n[Black "Defesa"]\n[SetUp "1"]\n'+
      '[FEN "8/3k4/8/4K3/3P4/8/8/8 w - - 0 1"]\n[Result "*"]\n\n1. d5 *';
    await openSettings(page,"settingsAccount");
    await page.locator("#pgnOpen").click();
    await page.locator("#localImport").setInputFiles({
      name:"oposicao.pgn",mimeType:"text/plain",buffer:Buffer.from(pgn)
    });
    await page.waitForFunction(()=>H[0]?.variant==="pgn");
    await openHistory(page);
    await page.getByLabel("Minha cor").selectOption("w");
    await page.locator(".history-open").first().click();
    await page.locator("#engineReview").click();
    await page.locator("#analysisLevel").selectOption("full");
    await page.locator("#runAnalysis").click();
    await page.waitForFunction(()=>Boolean(R.an)&&!R.loading);
    await page.locator("#ml button").first().click();
    // The tutor only teaches after a second, careful look at the move.
    await page.waitForFunction(()=>R.an[0].sure!==undefined||R.an[0].cls<4);
    assert.deepEqual(await page.evaluate(()=>{
      const row=R.an[0],position=new Chess(R.g.initialFen);
      return [row.b?.san, tutorOppositionOpportunity(position,row),
        tutorOppositionOpportunity(position,{...row,provisional:true}),
        tutorOppositionOpportunity(position,{...row,b:{from:"e5",to:"f6",san:"Rf6"}}),
        tutorOppositionOpportunity(position,{...row,b:{from:"e5",to:"d5",san:"Rd5"},san:"Kd5"})];
    }),["Rd5",true,false,false,false]);
    await page.evaluate(()=>{R.g.mine="b";go(1);});
    assert.equal(await page.locator("#reviewOpposition").count(),0);
    assert.equal(await page.evaluate(()=>trainingEvidence().recommendations.has(OPPOSITION_ID)),false);
    await page.evaluate(()=>{R.g.mine="w";go(1);});
    await page.locator("#reviewOpposition").click();
    await next();
    await page.locator("#curriculumReturn").click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,"d5"]);
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingOpposition").click();
    await page.locator("#curriculumReturn").click();
    assert.equal(await page.evaluate(()=>R.idx),1);
    await goToAppTab(page,"aprender");
    await start();
    await opposition.locator("[data-lesson-stage=example]").click();
    assert.equal(await page.evaluate(()=>g.turn()),"b");
    await next();
    await next();
    assert.deepEqual(await page.evaluate(()=>g.history()),["Kd7","Kf6"]);
    await next();
    assert.equal(await page.evaluate(()=>g.turn()),"w");
    await next();
    await move("d4","d5");
    assert.match(await page.locator("#msg").textContent(),/deixa escapar a vitória/);
    assert.equal(await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).practiceAt),undefined);
    await move("e5","d5");
    assert.equal(await page.evaluate(()=>g.history()[0]),"Kd5");
    assert.equal(await page.evaluate(()=>trainingEvidence().recommendations.get(OPPOSITION_ID)?.stage),"transfer");
    await next();
    assert.equal(await page.evaluate(()=>flip),true);
    await move("e7","d7");
    assert.equal(await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).transfer),true);
    const due=await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).due);
    await next();
    assert.equal(await opposition.locator("[data-lesson-stage=recall]").count(),0);

    await page.reload();await page.evaluate(()=>historyReady);
    await start();
    assert.equal(await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).due),due);
    assert.equal(await opposition.locator("[data-lesson-stage=recall]").count(),0);
    await page.evaluate(time=>{ Date.now=()=>time; },due);
    await page.locator("#learnHome").click();
    await openLearnSection(page,"training");
    await page.locator("[data-training-lesson=king-pawn-opposition]").click();
    await move("e7","d7");
    assert.match(await page.locator("#msg").textContent(),/O empate escapou/);
    const nextDue=await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).due);
    assert.equal(nextDue-due,86400000);
    await next();
    assert.equal(await opposition.locator("[data-lesson-stage=recall]").count(),0);
    await page.evaluate(time=>{ Date.now=()=>time; },nextDue);
    await page.locator("#learnHome").click();
    await start();
    await opposition.locator("[data-lesson-stage=recall]").click();
    await move("e7","f7");
    assert.equal(await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).recalledAt),nextDue);
    const restoredProgress=await page.evaluate(async()=>
      validateBackup(backupEnvelope({lch:null,lcStudyScope:await playerStudy.backup(playerStudy.capture())})).lcStudyScope.curriculum[OPPOSITION_ID]);
    assert.equal(restoredProgress.recalledAt,nextDue);
    await next();
    assert.match(await page.locator("#learnMenu").textContent(),/Revisão posterior concluída/);
    assert.match(await page.locator("#learnMenu").textContent(),/Aplicação inicial correta/);

    for (const {fen,side,text,pawn,san} of [
      {fen:"k7/8/8/1K3p2/8/8/8/8 w - - 0 1",side:"w",text:"1. Ka5",pawn:"f5",san:"Ka5"},
      {fen:"8/8/8/8/8/5k2/2P5/7K b - - 0 1",side:"b",text:"1... Kf2",pawn:"c2",san:"Kf2"}
    ]) {
      await analyzeEndgame(fen,side,text);
      const evidence=await page.evaluate(()=>{
        const position=new Chess(R.g.initialFen), row=R.an[0];
        const before=position.fen();
        const alternative=tutorReferenceMove(position,row.b);
        return {
          match:tutorSquareOpportunity(position,row), alternative:alternative?.to,
          samePosition:position.fen()===before,
          rejected:[
            tutorSquareOpportunity(position,{...row,provisional:true}),
            tutorSquareOpportunity(position,{...row,source:"Reserva"}),
            tutorSquareOpportunity(position,{...row,from:"a8"}),
            tutorSquareOpportunity(position,{...row,san:alternative.san,from:alternative.from,to:alternative.to})
          ]
        };
      });
      assert.deepEqual(evidence.match,{pawn,square:evidence.alternative});
      assert(evidence.samePosition);
      assert.deepEqual(evidence.rejected,[null,null,null,null]);
      assert.match(await page.locator("#msg").textContent(),new RegExp("peão de "+pawn));
      await page.evaluate(color=>{R.g.mine=color;go(1);},side==="w"?"b":"w");
      assert.equal(await page.locator("#reviewSquare").count(),0);
      await page.evaluate(color=>{R.g.mine=color;go(1);},side);
      await page.locator("#reviewSquare").click();
      await page.locator("#curriculumReturn").click();
      assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,san]);
    }
    assert.equal(await page.evaluate(()=>{
      const position=new Chess("8/3K4/8/2P2k2/8/8/8/8 b - - 0 1");
      return tutorSquareOpportunity(position,{source:STOCKFISH_SOURCE,cls:6,
        san:"Kf4",from:"f5",to:"f4",b:{san:"Re5",from:"f5",to:"e5"}});
    }),null,"entering the square does not stop a pawn protected by its king");
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingSquare").click();
    await page.locator("#curriculumReturn").click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,"Kf2"]);
    await goToAppTab(page,"aprender");
    await start();
    await squareRule.locator("[data-lesson-stage=example]").click();
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),1);
    for (let ply=0;ply<5;ply++) await next();
    assert.deepEqual(await page.evaluate(()=>g.history()),["Ke4","c5","Kd5","c6","Kxc6"]);
    assert(await page.evaluate(()=>g.insufficient_material()));
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),0);
    await next();
    await next();
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),0);
    await move("g4","f3");
    assert.match(await page.locator("#msg").textContent(),/O peão pode escapar/);
    assert.equal(await page.evaluate(()=>curriculumProgress(SQUARE_RULE_ID).practiceAt),undefined);
    await move("g4","g5");
    assert.equal(await page.evaluate(()=>g.history()[0]),"Kg5");
    assert.equal(await page.evaluate(()=>trainingEvidence().recommendations.get(SQUARE_RULE_ID)?.stage),"transfer");
    await next();
    await move("g7","h6");
    const squareProgress=await page.evaluate(()=>curriculumProgress(SQUARE_RULE_ID));
    assert.equal(squareProgress.transfer,true);
    assert.equal(await page.evaluate(()=>curriculumProgress(OPPOSITION_ID).recalledAt),nextDue);
    await next();
    await page.reload();await page.evaluate(()=>historyReady);
    await page.evaluate(time=>{ Date.now=()=>time; },squareProgress.due);
    await openLearnSection(page,"training");
    assert.equal(await page.locator("[data-training-lesson=king-pawn-opposition]").count(),0);
    await page.locator("[data-training-lesson=pawn-square]").click();
    assert.equal(await page.evaluate(()=>flip),false);
    await move("b5","b4");
    assert.equal(await page.evaluate(()=>curriculumProgress(SQUARE_RULE_ID).recalledAt),squareProgress.due);
    await next();

    const analyzeLucena=async (initialFen,side,san,moveText,expectedSquare)=>{
      await analyzeEndgame(initialFen,side,moveText);
      assert.match(await page.locator("#msg").textContent(),new RegExp("bloquear o xeque em "+expectedSquare));
      assert.deepEqual(await page.evaluate(()=>{
        const position=new Chess(R.g.initialFen), row=R.an[0];
        const bridge=position.moves({verbose:true}).find(({from,to})=>from===row.b.from&&to===row.b.to);
        return [
          tutorLucenaOpportunity(position,row),
          tutorLucenaOpportunity(position,{...row,provisional:true}),
          tutorLucenaOpportunity(position,{...row,source:"Reserva"}),
          tutorLucenaOpportunity(position,{...row,b:{...row.b,san:"Ta2"}}),
          tutorLucenaOpportunity(position,{...row,san:bridge.san,from:bridge.from,to:bridge.to}),
          trainingEvidence().recommendations.get(LUCENA_ID)?.ply
        ];
      }),[{square:expectedSquare},null,null,null,null,1]);
      await page.evaluate(color=>{R.g.mine=color;go(1);},side==="w"?"b":"w");
      assert.equal(await page.locator("#reviewLucena").count(),0);
      await page.evaluate(color=>{R.g.mine=color;go(1);},side);
      await page.locator("#reviewLucena").click();
      await page.locator("#curriculumReturn").click();
      assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,san]);
    };
    await analyzeLucena("8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 12 7","w","Ka5","7. Ka5","b4");
    assert.equal(await page.evaluate(()=>{
      const position=new Chess("8/1P6/8/1K6/3R4/2k5/8/1r6 w - - 12 7");
      return tutorLucenaOpportunity(position,R.an[0]);
    }),null, "the opposing king attacks the blocking square, making the recapture illegal");
    await analyzeLucena("5R2/8/8/3r4/5k2/8/2K2p2/8 b - - 0 7","b","Ke4","7... Ke4","f5");
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingLucena").click();
    await page.locator("#curriculumReturn").click();
    assert.equal(await page.evaluate(()=>R.g.mv[0]),"Ke4");
    await goToAppTab(page,"aprender");
    await start();

    await page.locator("#learnHome").click();
    await openLearnSection(page,"endings");
    const lessonFromEnding=async (id,from,to)=>{
      await page.evaluate(id=>openGuide("ending",id,{card:3}),id);
      await move(from,to);
      await page.locator("#guideNext").click();
      await page.locator("#guideLesson").click();
    };
    await lessonFromEnding("lucena","e1","f1");
    await next();
    await next();
    await next();
    assert.match(await page.locator("#msg").textContent(),/Td4 prepara a ponte/);
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),1);
    await page.locator("#curriculumPrevious").press("Enter");
    assert.deepEqual(await page.evaluate(()=>g.history()),["Rd1+","Ke7"]);
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),0);
    for (let ply=2;ply<17;ply++) await next();
    assert.equal(await page.evaluate(()=>g.get("b8").type),"q");
    assert.equal(await page.evaluate(()=>g.in_check()),true);
    await next();
    assert.match(await page.locator("#msg").textContent(),/Txb3\+/);
    await next();
    await move("b5","a5");
    assert.match(await page.locator("#msg").textContent(),/permite o empate/);
    assert.equal(await page.evaluate(()=>curriculumProgress(LUCENA_ID).practiceAt),undefined);
    await move("b5","c6");
    assert.match(await page.locator("#msg").textContent(),/Rc6 mantém a vitória/);
    assert.equal(await page.evaluate(()=>trainingEvidence().recommendations.get(LUCENA_ID)?.stage),"transfer");
    await next();
    assert.equal(await page.evaluate(()=>flip),true);
    await move("d5","f5");
    assert.match(await page.locator("#msg").textContent(),/Tf5 é a ponte/);
    const lucenaProgress=await page.evaluate(()=>curriculumProgress(LUCENA_ID));
    assert.equal(lucenaProgress.transfer,true);
    await page.reload();await page.evaluate(()=>historyReady);
    await page.evaluate(time=>{Date.now=()=>time;},lucenaProgress.due);
    await openLearnSection(page,"training");
    await page.locator("[data-training-lesson=lucena-bridge]").click();
    await move("e3","c3");
    assert.match(await page.locator("#msg").textContent(),/Txc3\+/);
    const retry=await page.evaluate(()=>curriculumProgress(LUCENA_ID).due);
    assert.equal(retry,lucenaProgress.due+86400000);
    await next();
    await page.evaluate(time=>{Date.now=()=>time;},retry);
    await page.locator("#learnHome").click();
    await openLearnSection(page,"training");
    await page.locator("[data-training-lesson=lucena-bridge]").click();
    await move("c5","d6");
    assert.equal(await page.evaluate(()=>curriculumProgress(LUCENA_ID).recalledAt),retry);
    assert.equal(await page.evaluate(async()=>validateBackup(backupEnvelope({
      lch:null,lcStudyScope:await playerStudy.backup(playerStudy.capture())
    })).lcStudyScope.curriculum[LUCENA_ID].recalledAt),retry);
    await next();

    const philidorFen="4k3/7R/1r2P3/5K2/8/8/8/8 b - - 0 2";
    await analyzeEndgame(philidorFen,"b","2... Ra6");
    assert.deepEqual(await page.evaluate(()=>{
      const row=R.an[0], position=new Chess(R.g.initialFen);
      return [tutorPhilidorOpportunity(position,row),
        tutorPhilidorOpportunity(position,{...row,provisional:true}),
        tutorPhilidorOpportunity(new Chess("4k3/7R/1r6/4PK2/8/8/8/8 b - - 0 2"),row)];
    }),[{square:await page.evaluate(()=>R.an[0].b.to),entry:"f6"},null,null]);
    await page.locator("#reviewPhilidor").click();
    await page.locator("#curriculumReturn").click();
    assert.deepEqual(await page.evaluate(()=>[tab,R.idx,R.g.mv[0]]),["rev",1,"Ra6"]);
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    await page.locator("#trainingPhilidor").click();
    await page.locator("#curriculumReturn").click();
    assert.equal(await page.evaluate(()=>R.g.initialFen),philidorFen);
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"endings");
    await page.evaluate(id=>openGuide("ending",id,{card:3}),"philidor");
    await move("a6","a1");
    await page.locator("#guideNext").click();
    await page.locator("#guideLesson").click();
    assert.equal(await page.locator("#ag .curriculum-diagram").count(),1);
    for (let ply=0;ply<9;ply++) await next();
    assert.deepEqual(await page.evaluate(()=>g.history()),
      ["Rb6","e6","Rb1","Kf6","Rf1+","Ke5","Re1+","Kd6","Rd1+"]);
    assert.match(await page.locator("#msg").textContent(),/Td1\+ conserva o empate/);
    await page.locator("#curriculumPrevious").click();
    assert.equal(await page.evaluate(()=>g.history().at(-1)),"Kd6");
    await next();
    await next();
    assert.match(await page.locator("#msg").textContent(),/Ta6\?\? já perde/);
    await next();
    await move("a5","a8");
    assert.equal(await page.evaluate(()=>curriculumProgress(PHILIDOR_ID).practiceAt),undefined);
    await move("a5","a6");
    assert.match(await page.locator("#msg").textContent(),/restabelece o corte/);
    await next();
    assert.deepEqual(await page.evaluate(()=>[g.turn(),flip]),["w",false]);
    await move("h3","h8");
    assert.equal(await page.evaluate(()=>curriculumProgress(PHILIDOR_ID).transfer),true);
    const philidorDue=await page.evaluate(()=>curriculumProgress(PHILIDOR_ID).due);
    await page.reload();await page.evaluate(()=>historyReady);
    await page.evaluate(time=>{Date.now=()=>time;},philidorDue);
    await openLearnSection(page,"training");
    await page.locator("[data-training-lesson=philidor-third-rank]").click();
    await move("h6","h4");
    const philidorRetry=await page.evaluate(()=>curriculumProgress(PHILIDOR_ID).due);
    assert.equal(philidorRetry,philidorDue+86400000);
    await next();
    await page.evaluate(time=>{Date.now=()=>time;},philidorRetry);
    await page.locator("#learnHome").click();
    await start();
    await philidor.locator("[data-lesson-stage=recall]").click();
    await move("h6","h2");
    assert.equal(await page.evaluate(async()=>validateBackup(backupEnvelope({
      lch:null,lcStudyScope:await playerStudy.backup(playerStudy.capture())
    })).lcStudyScope.curriculum[PHILIDOR_ID].recalledAt),philidorRetry);
    await next();

    for (const [language,title] of [["en","Opposition and key squares"],["es","Oposición y casillas clave"]]) {
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref="language"]').selectOption(language);
      await goToAppTab(page,"aprender");
      await start();
      assert.equal(await opposition.locator("h3").textContent(),title);
      assert.equal(await squareRule.locator("h3").textContent(),
        language==="en"?"The rule of the square":"La regla del cuadrado");
      await opposition.locator("[data-lesson-stage=example]").click();
      assert.equal(await page.locator("#msg span[lang]").getAttribute("lang"),language);
      await page.locator("#reviewFocusBack").click();
      assert.deepEqual(await page.evaluate(()=>[tab,learnSection,studio]),["aprender","curriculum",null]);
      assert(await opposition.isVisible());
      await squareRule.locator("[data-lesson-stage=example]").click();
      assert.equal(await page.locator("#msg span[lang]").getAttribute("lang"),language);
      await page.locator("#reviewFocusBack").click();
      assert.deepEqual(await page.evaluate(()=>[tab,learnSection,studio]),["aprender","curriculum",null]);
      assert(await opposition.isVisible());
      assert.equal(await lucena.locator("h3").textContent(),
        language==="en"?"Lucena and the rook bridge":"Lucena y el puente de torre");
      await lucena.locator("[data-lesson-stage=example]").click();
      assert.equal(await page.locator("#msg span[lang]").getAttribute("lang"),language);
      await page.locator("#reviewFocusBack").click();
      assert.deepEqual(await page.evaluate(()=>[tab,learnSection,studio]),["aprender","curriculum",null]);
      assert(await opposition.isVisible());
      assert.equal(await philidor.locator("h3").textContent(),language==="en"
        ?"Philidor and the third-rank defence":"Philidor y la defensa de la tercera fila");
      await philidor.locator("[data-lesson-stage=example]").click();
      await next();
      assert.equal(await page.locator("#msg span[lang]").getAttribute("lang"),language);
      await openHistory(page);
      await page.waitForFunction(()=>document.querySelector(".history-open")&&
        historyPageGames.some(game=>game.mv[0]==="Kf2"));
      const squareIndex=await page.evaluate(()=>historyPageGames.findIndex(game=>game.mv[0]==="Kf2"));
      await page.locator(".history-open").nth(squareIndex).click();
      await page.locator("#engineReview").click();
      await page.locator("#ml button").first().click();
      assert.equal(await page.locator("#reviewSquare").textContent(),
        language==="en"?"Study the rule of the square":"Estudiar la regla del cuadrado");
      assert.match(await page.locator("#msg").textContent(),
        language==="en"?/pawn on c2/:/peón de c2/);
    }
    assert.deepEqual(errors,[]);
    console.log("Currículo offline: recomendação Stockfish, ida e volta ao lance, prática, transferência, revisão e três idiomas.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
