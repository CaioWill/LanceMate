// SPDX-License-Identifier: AGPL-3.0-only
// Contra o app: escolher a cor, começar sem relógio com um toque, o voltar sair primeiro da concentração, e jogar de novo no fim.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
(async()=>{const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try {
  const page=await (await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",hasTouch:true})).newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await openWorkspace(page,process.env.LANCE_TEST_URL);await page.evaluate(()=>historyReady);const now=()=>page.evaluate(()=>[matchOpen,mode,BS.c,flip,activeLevel.id,timeChoice.join("+"),g.history().length]);
  // O cartão do fim traz o mesmo botão da página.
  const again=async()=>{await page.waitForTimeout(400);await page.locator("#boardCard").getByRole("button",{name:"Jogar de novo"}).click();};
  const open=async mode=>{await page.evaluate(()=>selectTab("jogar"));await page.locator('[data-m="'+mode+'"]').click();if(mode==="fixed")await page.locator('[data-level="iris"]').click();};
  await open("fixed");await page.locator("#setupSide").selectOption("b");await page.evaluate(()=>{window.maiaMove=async(fen,moves)=>moves[0];});
  await page.locator('[data-direct-group="4"]').click();await page.waitForFunction(()=>matchOpen);let was=await now();assert.deepEqual(was.slice(0,6),[true,"fixed","b",true,"iris","0+0"]);
  await require("./navigation-helpers.cjs").gameTool(page,"#focusBoard");assert.equal(await page.locator("#focusBoard").getAttribute("aria-pressed"),"true");
  await page.evaluate(()=>lanceNativeBack());assert.equal(await page.locator("#focusBoard").getAttribute("aria-pressed"),"false");assert.equal(await page.locator("dialog[open]").count(),0,"o voltar perguntou se abandona");
  await page.evaluate(()=>lanceNativeBack());await page.locator("#leaveDialog[open]").waitFor();await page.locator("#cancelLeave").click();
  await require("./navigation-helpers.cjs").gameTool(page,"#flipGame");assert.equal((await now())[3],false);
  // As pretas dão mate: quem joga de pretas venceu. De novo: mesmo adversário, mesmo tempo, a cor que a pessoa escolheu.
  await page.evaluate(()=>{TK++;lock=false;g.load("6k1/8/8/8/8/8/r7/1r4K1 b - - 0 1");g.load("6k1/8/8/8/8/2r5/r7/6K1 b - - 0 1");flip=true;draw();});
  await page.locator('[data-square="c3"]').click();await page.locator('[data-square="c1"]').click();await page.waitForFunction(()=>outcome);assert.match(await page.locator("#boardCard").innerText(),/Você venceu[\s\S]*Xeque-mate/);
  await again();await page.waitForFunction(()=>matchOpen&&!outcome);assert.deepEqual((await now()).slice(0,6),[true,"fixed","b",true,"iris","0+0"]);
  // Uma cor de cada vez: de novo troca.
  const end=()=>page.evaluate(()=>{TK++;lock=false;g.load("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");finishMatch("w","Tempo esgotado");});
  await page.evaluate(()=>{pieceSide="";});await end();await again();await page.waitForFunction(()=>matchOpen&&!outcome);const one=(await now())[2];await page.evaluate(()=>g.move(g.moves()[0]));await end();
  await again();await page.waitForFunction(()=>matchOpen&&!outcome);assert.notEqual((await now())[2],one,"a cor não trocou");
  assert.deepEqual(errors,[]);console.log("OK contra o app: cor, começo direto, concentração, virar e jogar de novo");
} finally {await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
