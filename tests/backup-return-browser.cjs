// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Restaurar um backup troca o que está no aparelho. A pessoa pode voltar atrás, e uma partida estragada não leva o resto do arquivo junto.
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await (await browser.newContext({serviceWorkers:"block"})).newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    const game=(name,at,extra={})=>({d:"25/12/2026",playedAt:at,m:"bot",variant:"bot",r:"Empate",mv:["e4","e5"],fav:0,c:"w",opponent:name,...extra});
    const note=(id,text)=>({id:id.repeat(32),fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",title:"T",note:text,question:"",updatedAt:1});
    await page.evaluate(async([games,notes])=>{await historyReady;await historyStore.replace(games,(await savedHistory()).revision);writeSaved("lcNotebook",notes);writeSaved("lcr",{me:640,n:2,form:640});writeSaved("lcDays",{v:1,days:{"2026-12-20":[1,29500000,29500000,-12]}});},
      [[game("minha nova",3000),game("nos dois, com nota minha",2000,{notes:{1:"escrita hoje"}})],[note("a","minha nota")]]);
    await page.reload();await page.evaluate(()=>historyReady);
    const has=()=>page.evaluate(async()=>({partidas:(await savedHistory()).entries.map(({game})=>game.opponent+(game.notes?.[1]?" · "+game.notes[1]:"")).sort(),notas:(readSaved("lcNotebook",[])??[]).map(x=>x.note),rating:readSaved("lcr",null)?.me??null,dias:Object.keys(readSaved("lcDays",null)?.days??{})}));
    const before=await has();assert.equal(before.partidas.length,2);
    const file=(lch,more={})=>({name:"b.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({app:"Lance Certo",format:1,created:"2026-12-01T00:00:00.000Z",values:{lch,lcr:{me:510,n:1},lcNotebook:[note("b","nota do backup")],...more}}))});
    const choose=async data=>{await openSettings(page,"settingsAccount");await page.locator("#backupOpen").click();await page.locator("#localImport").setInputFiles(data);};
    const load=async work=>{const wait=page.waitForEvent("load",{timeout:20000});await work();await wait;await page.evaluate(()=>historyReady);};

    /* 1. só partidas estragadas: nada muda, e a mensagem diz por quê */
    await choose(file([game("ruim",1,{mv:["e4","Qh8"]})]));await page.waitForFunction(()=>/inválid|ilegal|danificad/i.test(document.querySelector("#fileStatus").textContent));assert.equal(await page.locator("#localRestoreDialog").count(),0);assert.deepEqual(await has(),before);

    /* 2. uma estragada no meio: o app conta, deixa de fora só ela, e avisa que dá para voltar */
    await choose(file([game("do backup",1500),game("estragada",1400,{mv:["e4","Qh8"]}),game("nos dois, com nota minha",2000)]));
    const dialog=page.locator("#localRestoreDialog");await dialog.waitFor({timeout:8000});const text=await dialog.innerText();assert.match(text,/1 partida/,"não disse que uma partida fica de fora: "+text);assert.match(text,/voltar atrás/,"não disse que dá para voltar: "+text);
    await load(()=>dialog.locator('button[value="restore"]').click());
    const after=await has();assert.deepEqual(after.partidas,["do backup","nos dois, com nota minha"]);assert.deepEqual([after.notas,after.rating],[["nota do backup"],510]);

    /* 3. volta atrás, e o mesmo botão desfaz a volta */
    const undo=async()=>{await openSettings(page,"settingsAccount");const card=page.locator("#syncRecoveryCard");await card.waitFor({timeout:8000});assert.match(await card.innerText(),/backup/i,"o cartão fala de sincronização, e foi um backup");await page.locator("#syncUndo").click();const ask=page.locator("dialog[open].app-ask");await ask.waitFor();await page.waitForTimeout(450);/* a janela não conta o segundo toque de um toque duplo */assert.doesNotMatch(await ask.innerText(),/sincroniza/i,"sem conta, a pergunta falou de sincronização");await load(()=>ask.locator(".main").click());};
    await undo();assert.deepEqual(await has(),before,"não voltou ao que era");
    await undo();assert.deepEqual(await has(),after,"o mesmo botão não desfez");
    assert.deepEqual(errors,[]);console.log("PASS restaurar backup: volta atrás, desfaz a volta, e uma partida estragada não leva o resto");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
