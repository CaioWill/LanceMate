// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que a pessoa escreveu não some porque ela tocou em voltar.
const {openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await (await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:800}})).newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");await page.evaluate(()=>historyReady);const bad=[];
    const notes=()=>page.evaluate(()=>notebookItems().map(x=>x.note)),ask=page.locator("dialog.app-ask[open]"),form=page.locator("dialog.notebook-dialog[open]");
    const open=item=>page.evaluate(first=>{void editNotebook(first?notebookItems()[0]:null,"8/8/8/4k3/8/4K3/4P3/8 w - - 0 1","");},item);

    /* 1. Caderno: sair com texto novo pergunta; sem texto novo, só fecha. */
    await open();await form.waitFor();await page.keyboard.press("Escape");await form.waitFor({state:"detached",timeout:3000});assert.equal(await ask.count(),0,"perguntou sem nada escrito");
    for (const leave of [()=>page.keyboard.press("Escape"),()=>form.locator("[data-notebook-cancel]").click()]) {
      await open();await form.waitFor();await form.locator("[name=title]").fill("Final de peão");await form.locator("[name=note]").fill("texto comprido");await leave();
      if (!await ask.waitFor({timeout:2500}).then(()=>true,()=>false)) {bad.push("Caderno: o texto sumiu sem perguntar");continue;}
      await page.waitForTimeout(450);await ask.locator("button:not(.main)").click();assert.equal(await form.locator("[name=note]").inputValue(),"texto comprido","ficar não manteve o texto");
      await leave();await ask.waitFor();await page.waitForTimeout(450);await ask.locator(".main").click();await form.waitFor({state:"detached",timeout:3000});assert.deepEqual(await notes(),[]);
    }

    /* 2. Minha análise da partida: grava sozinha, saindo por onde for. */
    await page.evaluate(async()=>{await addHistoryGame({d:"1",playedAt:Date.now(),m:"bot",variant:"bot",bot:900,c:"w",r:"Empate",mv:["e4","e5","Nf3"],fav:0});});
    const written=()=>page.evaluate(async()=>(await savedHistory()).entries[0].game.notes?.[0]??null);
    const ways={"voltar do Android":()=>page.evaluate(()=>history.back()),"troca de aba":()=>page.evaluate(()=>selectTab("jogar")),"app fechado":async()=>{await page.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));});await page.waitForTimeout(400);await page.reload();await page.evaluate(()=>historyReady);}};
    for (const [name,leave] of Object.entries(ways)) {
      await page.evaluate(async()=>{selectTab("hist");await loadHistory();openHistoryGame(H[0]);});await page.waitForTimeout(400);await page.evaluate(()=>switchReview(true));
      await page.locator("#studyNote").waitFor();await page.locator("#studyNote").click();await page.locator("#studyNote").press("End");await page.keyboard.type(" "+name);await leave();await page.waitForTimeout(700);
      if (!(await written())?.includes(name)) bad.push("Minha análise: perdeu o texto ("+name+")");
    }
    assert.deepEqual(bad,[]);assert.deepEqual(errors,[]);console.log("PASS o que foi escrito não some ao voltar");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
