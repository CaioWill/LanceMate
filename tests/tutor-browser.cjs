// SPDX-License-Identifier: AGPL-3.0-only
const {openHistory,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,chromiumSandbox:true});
  try {
    const context=await browser.newContext({viewport:{width:910,height:840}});
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,url);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);

    const facts=await page.evaluate(()=>{
      const position=(fen,san,extra={})=>tutorEvidence(fen,{san,...extra});
      const initial=new Chess().fen();
      return {
        fork:position("4k3/5r2/8/5N2/8/8/8/4K3 w - - 0 1","Nd6+").plan,
        discovered:position("4k3/5q2/8/8/4N3/8/8/4R1K1 w - - 0 1","Ng5+").plan,
        passed:position("4k3/8/4p3/3P4/8/8/8/4K3 w - - 0 1","dxe6").plan,
        alternative:position("4k3/8/4p3/3P4/8/8/8/4K3 w - - 0 1","d6",
          {b:{from:"d5",to:"e6",san:"dxe6"}}).alternative,
        enPassant:position("4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1","e4").plan,
        openFile:position("4k3/7p/8/8/P7/8/8/R3K3 w - - 0 1","Rb1").plan,
        opposition:position("8/4k3/8/8/4K3/8/4P3/8 w - - 0 1","Ke5").plan,
        center:position(initial,"e4").plan,
        defended:position("4k3/8/8/8/8/3q4/7P/3RK3 w - - 0 1","h3",{actual:["Dxd1+"]}).reply,
        uncertain:position("4k3/8/8/8/8/3q4/7P/3R2K1 w - - 0 1","h3",{actual:["Dxd1+"],provisional:true}).reply,
        illegal:position(initial,"e4",{actual:["Dxe1#"]}).reply,
        disagreement:new StockfishClient().result({
          options:{count:1,minDepth:8},depths:new Map([[14,[{u:"e2e4",cp:38,depth:14,mate:null}]]])
        },"d2d4").provisional
      };
    });
    assert.match(facts.fork,/xeque de d6 e também ataca a torre em f7/);
    assert.equal(facts.discovered,"");
    assert.match(facts.passed,/cria um peão passado em e6/);
    assert.match(facts.alternative,/cria um peão passado em e6/);
    assert.doesNotMatch(facts.enPassant,/peão passado/);
    assert.match(facts.openFile,/coluna “b”, livre de peões/);
    assert.match(facts.opposition,/oposição direta/);
    assert.match(facts.center,/controla d5 e f5/);
    assert.match(facts.defended,/captura a torre em d1/);
    assert.doesNotMatch(facts.defended,/sem recaptura/);
    assert.equal(facts.uncertain,"");
    assert.equal(facts.illegal,"");
    assert.equal(facts.disagreement,true);

    const pgn='[White "Análise de teste"]\n[Black "Defesa"]\n[SetUp "1"]\n'+
      '[FEN "4k3/8/8/8/8/3q4/7P/3R2K1 w - - 0 1"]\n[Result "*"]\n\n1. h3 Qxd1+ 2. Kh2 *';
    await openSettings(page,"settingsAccount");
    await page.locator("#pgnOpen").click();
    await page.locator("#localImport").setInputFiles({
      name:"tutor.pgn",mimeType:"text/plain",buffer:Buffer.from(pgn)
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
    // Two true reasons live here (the rook hangs, the queen could be taken). When the two readings disagree, the tutor names none.
    await page.locator("#msg").getByText(/A torre em d1 já estava sob ataque, e h3 não resolve isso: permite Dxd1\+|Txd3 era bem melhor do que h3, mas o motivo não cabe em uma frase/).waitFor();
    assert.match(await page.locator("#msg").textContent(),/Melhor era Txd3|Txd3 era bem melhor/);
    assert.equal(await page.locator("#reviewOpposition").count(),0);
    await page.getByRole("button",{name:"Refazer posição"}).click();

    await page.evaluate(()=>{
      window.originalExerciseEvaluation=evalFen;
      evalFen=async()=>({source:STOCKFISH_SOURCE,cp:-R.an[0].before,provisional:true});
    });
    const square=coordinate=>page.locator('#board [data-square="'+coordinate+'"]');
    await square("h2").click();
    await square("h4").click();
    await page.locator("#msg").getByText(/busca ficou inconclusiva/).waitFor();
    assert.deepEqual(await page.evaluate(()=>[g.history().length,R.exercise.miss,Boolean(R.g.drills?.[0])]),[0,false,false]);
    await page.evaluate(()=>{
      evalFen=window.originalExerciseEvaluation;
      delete window.originalExerciseEvaluation;
    });
    await square("d1").click();
    await square("d3").click();
    await page.getByRole("button",{name:"Concluir exercício"}).waitFor();
    assert.equal(await page.evaluate(()=>R.g.drills[0].level),1);
    await page.getByRole("button",{name:"Concluir exercício"}).click();
    for (const [language,engine,annotation,comparison,reply,provisional] of [
      ["en","Tutor’s review","Note saved.",/Better was Rxd3|Rxd3 was much better/,/The rook on d1 was already under attack, and h3 does not deal with it|the reason does not fit in one sentence/,/Provisional evaluation/],
      ["es","Revisión del tutor","Nota guardada.",/Mejor era Txd3|Txd3 era mucho mejor/,/La torre en d1 ya estaba bajo ataque, y h3 no lo resuelve|el motivo no cabe en una frase/,/Evaluación provisional/]
    ]) {
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref="language"]').selectOption(language);
      await openHistory(page);
      await page.locator(".history-open").first().click();
      await page.locator("#selfReview").click();
      await page.locator("#studyNote").fill("Nota original");
      await page.locator("#studyNote").blur();
      await page.getByText(annotation,{exact:true}).waitFor();
      await page.getByRole("button",{name:engine,exact:true}).click();
      await page.locator("#ml button").first().click();
      assert.equal(await page.locator("#msg").getAttribute("lang"),language);
      assert.match(await page.locator("#msg").textContent(),comparison);
      assert.match(await page.locator("#msg").textContent(),reply);
      assert.match(await page.locator("#msg").textContent(),/Nota original/);
      const voice=await page.evaluate(()=>{
        const prior=VOZ, speak=speechSynthesis.speak, row=R.an[0];
        const canonical=row.b.san;
        const voice={canonical};
        try {
          VOZ=1;
          speechSynthesis.speak=utterance=>{voice.language=utterance.lang;};
          go(1);
        } finally {
          VOZ=prior;
          speechSynthesis.speak=speak;
        }
        return voice;
      });
      assert.deepEqual(voice,{canonical:"Txd3",language});
      const pending=await page.evaluate(()=>{
        const row=R.an[0];
        return explainMove(fenAt(0),{...row,cls:null,provisional:true});
      });
      assert.match(pending,language==="en"?/remains unclassified/:/sigue sin clasificar/);
      assert.doesNotMatch(pending,reply);
      await page.evaluate(()=>{R.an=[{...R.an[0],cls:null,provisional:true},...R.an.slice(1)];go(1);});
      assert.match(await page.locator("#msg").textContent(),provisional);
    }
    await openSettings(page,"settingsAccess");
    await page.locator('[data-pref="textSize"]').selectOption("extra");
    await openHistory(page);
    await page.locator(".history-open").first().click();
    await page.getByRole("button",{name:"Revisión del tutor",exact:true}).click();
    await page.locator("#ml button").first().click();
    for (const width of [320,360,800,1180]) {
      await page.setViewportSize({width,height:840});
      await page.evaluate(()=>document.fonts.ready);
      const overflow=await page.evaluate(()=>({
        page:document.documentElement.scrollWidth-innerWidth,
        menu:(nav=>Math.max(0,...[...nav.querySelectorAll("button,button svg,button span")].filter(item=>item.getClientRects().length)
          .map(item=>Math.ceil(item.getBoundingClientRect().right-nav.getBoundingClientRect().right-1))))(document.querySelector("nav"))
      }));
      assert.deepEqual(overflow,{page:0,menu:0},`Spanish review at ${width}px with extra-large text`);
    }
    assert.deepEqual(errors,[]);
    console.log("Tutor offline: fatos de posição, resposta Stockfish, alternativa provisória, anotações e voz em inglês e espanhol.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
