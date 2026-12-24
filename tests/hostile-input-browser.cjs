// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Player-supplied text (PGN headers, comments, saved names) is shown as text and never runs.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const attack=name=>'<img src=x onerror="window.__xss=(window.__xss||[]).concat(\''+name+'\')">';
const header=text=>text.replace(/\\/g,"\\\\").replace(/"/g,'\\"');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:820},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(15000);
    page.on("pageerror",error=>errors.push(error.message));
    await require("./navigation-helpers.cjs").acceptQuestions(page);
    await page.goto(url);
    await page.evaluate(async()=>{await historyReady;document.querySelector("#welcomeSkip")?.click();});
    const pgn=["Event","Site","White","Black","ECO","Opening","Annotator"].map(tag=>"["+tag+' "'+header(attack(tag))+'"]').join("\n")+
      '\n[Date "2026.01.01"]\n[Result "1-0"]\n\n1. e4 {'+attack("comment")+'} e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0\n';
    await page.evaluate(async text=>{await importPGN(text,()=>{});},pgn);
    const visit=async what=>{await page.evaluate(what);await page.waitForTimeout(400);};
    await visit(async()=>{selectTab("hist");await hist();});
    assert.ok((await page.locator("body").innerText()).includes("<img src=x"),"the imported name is listed as plain text");
    await page.locator("#appMain").getByText("<img src=x",{exact:false}).first().click();
    await page.waitForTimeout(600);
    for (const tab of ["aprender","config","hist"]) await visit('selectTab("'+tab+'")');
    await visit('selectTab("aprender");openLearn("notebook")');
    await visit('selectTab("aprender");openLearn("training")');
    await visit('notifications.notify("contact",{key:"x",params:{name:'+JSON.stringify(attack("notice"))+'}});notifications.openCenter()');
    assert.deepEqual(await page.evaluate(()=>window.__xss||[]),[]);
    assert.equal(await page.locator("img[src=x]").count(),0);
    assert.deepEqual(errors,[]);
    console.log("PASS hostile PGN headers, comments and names are rendered as text");
  } finally {await browser.close();}
})().catch(error=>{console.log("FAIL "+error.message.slice(0,300));process.exitCode=1;});
