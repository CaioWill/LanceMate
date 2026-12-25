// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que a página deixa pronto para os widgets do Android, com um Android de mentira: os dias, o próximo passo e o problema do dia.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",locale:"pt-BR"}),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    await page.evaluate(()=>{window.seen={days:[],puzzle:[]};window.wanted="0 ";
      window.LanceNotify={widgetDays:text=>{seen.days.push(JSON.parse(text));return true;},widgetPuzzleWanted:()=>wanted,widgetPuzzle:text=>{const plan=JSON.parse(text);seen.puzzle.push(plan);wanted=plan.from+plan.boards.length-1+" "+plan.look;return true;}};});
    const hide=()=>page.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));Object.defineProperty(document,"hidden",{value:false,configurable:true});});
    const sent=async count=>{await page.waitForFunction(n=>seen.puzzle.length>=n,count,{timeout:15000});return page.evaluate(()=>seen.puzzle.at(-1));};
    // Os dias e o próximo passo, em palavras, assim que o app sai da frente.
    await page.evaluate(()=>selectTab("aprender"));await page.locator("#journeyContent [data-journey-state=initial]").waitFor();await hide();
    assert.equal(await page.evaluate(()=>seen.days.at(-1).next),"","sem plano e sem lição, o widget não inventa um passo");
    await page.evaluate(()=>{recordTraining("puzzles");selectTab("jogar");selectTab("aprender");});await page.waitForFunction(()=>readSaved("lcNextStep",{}).chess,null,{timeout:15000});await hide();
    const days=await page.evaluate(()=>seen.days.at(-1));assert.equal(days.run,1);assert(days.next.length>2,"o próximo passo do xadrez: "+JSON.stringify(days));assert.doesNotMatch(days.next,/[<>{}]|undefined/);
    // Duas semanas de problemas de verdade, com as doze peças da pessoa em imagem.
    const plan=await sent(1);assert.equal(plan.boards.length,14);assert.equal(new Set(plan.boards).size,14,"um problema por dia, sem repetir");
    assert.equal(await page.evaluate(boards=>boards.every(board=>new Chess().load(board+" - - 0 1")),plan.boards),true);
    assert.equal(Object.keys(plan.pieces).length,12);assert.equal(new Set(Object.values(plan.pieces)).size,12,"cada peça tem o seu desenho");for(const data of Object.values(plan.pieces))assert.match(data,/^iVBORw0KGgo/);
    assert(JSON.stringify(plan).length<4e5,"cabe em um recado: "+JSON.stringify(plan).length);
    // Sem novidade, não refaz; outro tabuleiro, refaz com as cores dele.
    await hide();await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>seen.puzzle.length),1);
    const other=await page.evaluate(()=>{const board=BOARD_PALETTES.find(item=>item.id!==prefs.board&&/^#[0-9a-f]{6}$/i.test(item.light));prefs.board=board.id;applyPrefs();return board;});
    await hide();const again=await sent(2);assert.equal(again.light.toLowerCase(),other.light.toLowerCase());assert.equal(again.dark.toLowerCase(),other.dark.toLowerCase());
    // Tocar abre o problema que o widget mostrava hoje.
    await page.evaluate(()=>homeWidgets.go("widgetpuzzle"));await page.waitForFunction(()=>typeof puzzle!=="undefined"&&puzzle,null,{timeout:15000});
    assert.equal(await page.evaluate(()=>g.fen().split(" ").slice(0,2).join(" ")),again.boards[0]);
    // Ninguém pôs o widget: nada é preparado.
    await page.evaluate(()=>{window.wanted="";prefs.board=BOARD_PALETTES[0].id;});await hide();await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>seen.puzzle.length),2);
    assert.deepEqual(errors,[]);console.log("Widgets: dias e próximo passo, duas semanas de problemas com as peças da pessoa, e o toque abre o problema de hoje.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
