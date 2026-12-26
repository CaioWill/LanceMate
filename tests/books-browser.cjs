// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Shelf, free chapter order, place kept, review and layout. The text of every chapter is walked in guide-browser.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const context=await browser.newContext({viewport:{width:320,height:640},serviceWorkers:"block"});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const page=await context.newPage(), errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  const ready=()=>page.evaluate(async()=>{await historyReady;await playerStudy.ensure?.();document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();selectTab("aprender");openLearn("masters");});
  await page.goto(url); await ready();
  assert.equal(await page.locator("[data-book]").count(),6);
  assert.equal(await page.locator('[data-learn-action], [data-master]').count()>20,true,"games and tools stay in the Library");

  // Any chapter opens first; leaving in the middle keeps the place.
  await page.locator("[data-book]").nth(2).click();
  assert.match(await page.locator("#learnMenu h1").textContent(),/Finais que decidem/);
  assert.equal(await page.locator(".book-chapters [data-chapter]").count(),10);
  assert.match(await page.locator(".guide-path .primary").textContent(),/^Começar: O rei entra no jogo/);
  await page.locator(".book-chapters [data-chapter]").nth(4).click();
  await page.waitForSelector(".guide-work");
  assert.match(await page.locator("#studyPositionHeading h2, #learnActivity h2").first().textContent(),/peão da torre/);
  while (!await page.locator("#guideHint").count()) await page.locator("#guideNext").click();
  const place=await page.evaluate(()=>studio.guide.index);
  await page.evaluate(()=>guideQueue);
  await page.evaluate(()=>document.querySelector("#studioBack").click());
  assert.equal(await page.evaluate(()=>learnSection+openBookId),"bookdeciding-endings");
  assert.match(await page.locator(".guide-path .primary").textContent(),/^Continuar: O peão da torre/);
  assert.match(await page.locator(".book-chapters [data-chapter]").nth(4).textContent(),/Continuar/);
  await page.reload(); await ready();
  await page.locator("[data-book]").nth(2).click();
  await page.locator(".guide-path .primary").click();
  await page.waitForSelector(".guide-work");
  assert.equal(await page.evaluate(()=>studio.guide.index),place);

  // A wrong answer brings the chapter back sooner than a clean pass.
  await page.evaluate(async()=>{
    const move=g.moves({verbose:true}).find(item=>!guideCurrent().ok[item.san]);
    studioMove(move);
    for (let part=studio.guide.index;part<studio.guide.cards.length;part++) {
      if (studio.guide.index!==part) guideCard(part);
      if (guideCurrent().k==="ask") studioMove(g.moves({verbose:true}).find(item=>guideCurrent().ok[item.san]));
    }
    guideFinish(); await guideQueue;
  });
  assert.match(await page.locator("#msg").textContent(),/na primeira tentativa.*2 dias/);
  assert.match(await page.locator("#guideNext").textContent(),/Torre ativa/,"the next chapter is offered");
  const saved=await page.evaluate(()=>guideProgress("book","deciding-endings/rook-pawn"));
  assert.ok(saved.doneAt&&saved.miss===1&&saved.due>Date.now());
  await page.evaluate(()=>document.querySelector("#studioBack").click());
  assert.match(await page.locator(".guide-path p").textContent(),/1 de 10/);
  // Two days later the tutor has it in the review list.
  assert.deepEqual(await page.evaluate(()=>guideDueList(Date.now()+3*DAY).map(item=>item.kind+" "+item.id)),["book deciding-endings/rook-pawn"]);
  await page.locator("#learnHome").click();
  assert.equal(await page.evaluate(()=>learnSection),"masters");
  assert.match(await page.locator("[data-book]").nth(2).textContent(),/1 de 10 capítulos lidos/);

  for (const lang of ["pt-BR","en","es"]) for (const width of [320,390,800,1280]) {
    await page.setViewportSize({width,height:width<800?700:900});
    await page.evaluate(lang=>{applyUILanguage(lang);openLearn("masters");},lang);
    const check=async name=>assert.deepEqual(await page.evaluate(()=>({
      wide:document.documentElement.scrollWidth>innerWidth,
      small:[...document.querySelectorAll("#learnMenu button, #learnActivity button")].filter(node=>node.getClientRects().length&&node.getBoundingClientRect().height<43.5).map(node=>node.textContent),
      raw:/undefined|\{\w+\}/.test(document.querySelector("#appMain").innerText)
    })),{wide:false,small:[],raw:false},name+" "+lang+" "+width);
    await check("library");
    await page.evaluate(()=>openBook(BOOKS[3].id)); await check("book");
    await page.evaluate(()=>openGuide("book","clear-strategy/weak-pawns",{card:2})); await check("chapter");
  }
  // Who never played finishes the first book and goes straight to a first game, with the tutor and no clock.
  await page.setViewportSize({width:320,height:640});
  await page.evaluate(()=>{applyUILanguage("pt-BR");openBook(BOOKS[0].id);});assert.equal(await page.locator("#firstGame").count(),0,"only at the end of the book");
  await page.evaluate(async()=>{const owner=playerStudy.capture();for (const chapter of BOOKS[0].chapters) guideStore(guideKey("book",bookChapterId(BOOKS[0],chapter)),{doneAt:Date.now(),lastAt:Date.now(),box:0,due:Date.now()+2*DAY},owner);await guideQueue;openBook(BOOKS[0].id);});
  await page.locator("#firstGame").click();await page.waitForFunction(()=>matchOpen);
  assert.deepEqual(await page.evaluate(()=>[mode,activeLevel.id,coach.active(),timeChoice[0]]),["fixed","bia",true,0]);
  assert.deepEqual(errors,[]);
  await browser.close();
  console.log("books-browser OK");
})().catch(error=>{console.error(error);process.exit(1);});
