// SPDX-License-Identifier: AGPL-3.0-only
// The annotated games: loading on demand, reading questions, review exercise and languages.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
    const page=await context.newPage(),errors=[],asked=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.on("request",request=>{if (request.url().endsWith("raw/games.json")) asked.push(request.url());});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    await page.goto(url);
    await page.evaluate(async()=>{
      await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();
      // Progress made with the previous version: numeric keys and the pack identifier.
      libraryState["0"]={last:10,openedAt:1};
      libraryState["xadrez-classico-v1/reti-tartakower-1910"]={last:4,openedAt:2,notes:{4:"minha nota"}};
    });
    assert.deepEqual(asked,[],"os textos não pesam na abertura do app");
    await page.evaluate(()=>{selectTab("aprender");openLearn("masters");});
    assert.equal(await page.locator("[data-master]").count(),20);
    await page.evaluate(()=>loadGames());
    assert.equal(asked.length,1);
    assert.deepEqual(await page.evaluate(()=>[savedChapter(MASTER_GAMES[0]).last,savedChapter(MASTER_GAMES[4]).notes[4]]),[10,"minha nota"]);
    const play=san=>page.evaluate(san=>submitMove(g.moves({verbose:true}).find(move=>move.san===san)),san);
    const card=page.locator("#libraryAskCard"),status=page.locator("#libraryAskStatus");
    await page.evaluate(()=>{openMaster(MASTER_GAMES[0]);showMaster(12);});
    await card.waitFor();
    assert(!(await page.locator("#msg").textContent()).includes("ameaça"),"o comentário não entrega a resposta");
    await play("Bxf7+");
    assert.match(await status.textContent(),/protegido pelo rei/);
    assert.equal(await page.evaluate(()=>master.index),12,"o erro mantém a posição");
    await play("Qb3");
    assert.match(await page.locator("#learnActivity").textContent(),/b7/);
    const record=await page.evaluate(async()=>{await playerStudy.flush?.();return playerStudy.curriculum("game:0");});
    assert.equal(record.miss,1);assert.equal(record.ok,undefined,"acertar depois do erro não conta como acerto de primeira");assert.equal(record.missPly,12);
    // Every question accepts all its good answers and explains each refused one, in the three languages.
    const problems=await page.evaluate(()=>{
      const bad=[];
      MASTER_GAMES.forEach(game=>Object.entries(game.asks).forEach(([ply,ask])=>{
        for (const text of [ask.q,ask.hint,ask.other,...Object.values(ask.ok),...Object.values(ask.no||{})])
          if (text.length!==3||text.some(item=>!libraryPassage(text).text||!item)) bad.push(game.id+" "+ply);
      }));
      return bad;
    });
    assert.deepEqual(problems,[]);
    for (const [language,heading] of [["en","Before you go on"],["es","Antes de seguir"]]) {
      await page.evaluate(language=>{prefs.language=language;applyPrefs();openMaster(MASTER_GAMES[5]);showMaster(32);},language);
      await card.waitFor();
      assert.equal(await card.locator("h2,h3").first().textContent(),heading);
      await page.locator("#libraryAskHint").click();
      assert((await status.textContent()).length>10);
    }
    // The reading questions never interfere with the other boards of the app.
    assert.equal(await page.evaluate(()=>{selectTab("aprender");openLearn("openings");return [master,libraryAsk()].every(item=>!item);}),true);
    // Leaving during the first load does not reopen the reader.
    const second=await context.newPage();
    await second.goto(url);
    await second.evaluate(async()=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();
      selectTab("aprender");openLearn("masters");openMaster(MASTER_GAMES[6]);selectTab("jogar");await loadGames();});
    assert.equal(await second.evaluate(()=>tab),"jogar");
    assert.deepEqual(errors,[]);
    console.log("Partidas comentadas: 20 abertas sob demanda, perguntas, registro e idiomas.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
