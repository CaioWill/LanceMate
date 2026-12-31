// SPDX-License-Identifier: AGPL-3.0-only
const {backToTutorReview,acceptQuestions,goToAppTab,openHistory,openSettings,openWorkspace,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:840}});
    const page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();

    await openLearnSection(page,"notebook");
    await page.locator("#notebookNew").click();
    const dialog=page.getByRole("dialog");
    const save=()=>dialog.getByRole("button",{name:"Salvar",exact:true}).click();
    await dialog.getByLabel("Título da posição").fill("Rota do cavalo");
    await dialog.getByLabel("Posição FEN").fill("FEN inválida");
    await save();
    assert.match(await dialog.locator("#notebookSaveStatus").textContent(),/FEN inválida/);
    const fen="rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2";
    await dialog.getByLabel("Posição FEN").fill(fen);
    await dialog.getByLabel("Minhas notas").fill("Comparar desenvolvimento e pressão no centro.");
    await dialog.getByLabel("Minha dúvida").fill("Qual peça devo desenvolver?");
    await save();
    await page.getByRole("heading",{name:"Rota do cavalo"}).waitFor();
    await page.reload();
    await openLearnSection(page,"notebook");
    await page.getByRole("button",{name:"Editar anotação"}).click();
    await dialog.getByLabel("Título da posição").fill("Desenvolvimento central");
    await save();
    await page.getByRole("button",{name:"Estudar posição"}).click();
    const savedFen=await page.evaluate(()=>notebookItems()[0].fen);
    assert.equal(await page.evaluate(()=>g.fen()),savedFen);
    assert.match(await page.locator("#learnActivity").textContent(),/Qual peça devo desenvolver/);
    await page.locator("#notebookAnalyze").click();
    await page.waitForFunction(()=>document.querySelector("#notebookAnalysisStatus")?.textContent.includes("Stockfish"));
    assert.equal(await page.evaluate(()=>g.fen()),savedFen);
    assert.equal(await page.evaluate(()=>Array.isArray(hint)),true);
    await page.locator("#studioBack").click();
    await page.getByRole("heading",{name:"Desenvolvimento central"}).waitFor();
    const questions=page.locator("#trainingNotebookQuestions");
    const position=page.getByRole("button",{name:"Desenvolvimento central",exact:true});
    await page.locator("#learnHome").click();
    await openLearnSection(page,"training");
    await questions.locator(position).click();
    await page.getByRole("button",{name:"Marcar dúvida como resolvida"}).click();
    assert(Number.isSafeInteger(await page.evaluate(()=>notebookItems()[0].resolvedAt)));
    await page.locator("#studioBack").click();
    await page.locator("#trainingMinutes").waitFor();
    assert.equal(await questions.count(),0);
    await page.reload();
    await openLearnSection(page,"notebook");
    assert.match(await page.locator("#learnMenu").textContent(),/Dúvida resolvida/);
    await page.getByRole("button",{name:"Estudar posição"}).click();
    await page.getByRole("button",{name:"Reabrir dúvida"}).click();
    assert.equal(await page.evaluate(()=>notebookItems()[0].resolvedAt),undefined);
    await page.locator("#studioBack").click();
    await page.locator("#learnHome").click();
    await openLearnSection(page,"training");
    await questions.locator(position).waitFor();

    await openSettings(page,"settingsAccount");
    await page.locator("#pgnOpen").click();
    await page.locator("#localImport").setInputFiles({
      name:"estudo.pgn",mimeType:"text/plain",buffer:Buffer.from('[Result "*"]\n\n1. e4 e5 2. Nf3 *')
    });
    await page.waitForFunction(()=>H.some(game=>game.mv.length===3));
    await openHistory(page);
    await page.locator(".history-open").first().click();
    await backToTutorReview(page);
    await page.locator("#ml button").first().click();
    const positionFromReview=await page.evaluate(()=>g.fen());
    await page.locator("#reviewNotebook").click();
    assert.equal(await dialog.getByLabel("Posição FEN").inputValue(),positionFromReview);
    await dialog.getByLabel("Título da posição").fill("Posição da revisão");
    await save();
    await page.waitForFunction(()=>notebookItems().length===2 && tab==="rev");
    const check=await page.evaluate(async()=>{
      const items=notebookItems();
      const backup=validateBackup(backupEnvelope({lch:null,lcNotebook:items}));
      const old=validateBackup(backupEnvelope({lch:null}));
      await restoreData(old,await historyStore.revision());
      const oldPreserved=notebookItems().length;
      writeSaved(NOTEBOOK_KEY,[]);
      await restoreData(backup,await historyStore.revision());
      return {oldPreserved,backup:notebookItems().map(item=>[item.title,item.fen])};
    });
    assert.deepEqual(check,{oldPreserved:2,backup:[["Posição da revisão",positionFromReview],["Desenvolvimento central",savedFen]]});
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"notebook");
    await acceptQuestions(page);
    await page.locator("#learnMenu section").filter({hasText:"Posição da revisão"}).getByRole("button",{name:"Excluir anotação"}).click();
    await page.waitForFunction(()=>notebookItems().length===1);
    assert.deepEqual(await page.evaluate(()=>notebookItems().map(item=>item.title)),["Desenvolvimento central"]);
    assert.deepEqual(errors,[]);
    console.log("Caderno offline: criação, análise Stockfish, dúvidas no plano, resolução, reabertura, backup e exclusão seletiva.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
