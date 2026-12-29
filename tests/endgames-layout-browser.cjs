// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  for (const [width,height] of [[320,640],[390,820],[844,390],[800,1000],[1080,690],[1280,850]])
  for (const theme of ["dark","light"]) for (const language of ["pt-BR","en","es"]) {
    const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",colorScheme:theme});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage(), errors=[];
    page.setDefaultTimeout(8000); page.on("pageerror",error=>errors.push(error.message));
    try {
      await page.goto(url);
      await page.evaluate(async({language,theme})=>{
        await historyReady;
        document.querySelector("#welcomeOffline")?.click(); document.querySelector("#welcomeSkip")?.click();
        prefs.language=language; prefs.appearance=theme; applyPrefs(); selectTab("aprender"); openLearn("endings");
      },{language,theme});
      const geometry=async(board=false)=>{
        const m=await page.evaluate(()=>{
          const main=document.querySelector("#appMain"), box=document.querySelector("#board").getBoundingClientRect();
          const buttons=[...document.querySelectorAll("#learnActivity button,#learnMenu button,#reviewFocusHeader button")].filter(node=>node.getClientRects().length);
          return {overflow:document.documentElement.scrollWidth-innerWidth,main:main.scrollWidth-main.clientWidth,board:[box.width,box.height],
            bad:buttons.filter(node=>node.scrollWidth-node.clientWidth>2||node.getBoundingClientRect().height<43).map(node=>[node.id,node.innerText?.slice(0,70)])};
        });
        assert(m.overflow<=1&&m.main<=1,JSON.stringify(m)); assert.deepEqual(m.bad,[]);
        if (!board) return;
        assert(Math.abs(m.board[0]-m.board[1])<=1);
        assert.equal(await page.locator("#board [data-square]").count(),64);
        assert.equal(await page.evaluate(()=>document.body.dataset.focusView),"endgame");
        assert(await page.locator("#boardDescription").isVisible());
      };
      const move=async(from,to)=>{for (const square of [from,to]) await page.locator(`[data-square="${square}"]`).click();};
      const open=(id,card=0)=>page.evaluate(([id,card])=>openGuide("ending",id,{card}),[id,card]);
      const back=()=>page.evaluate(()=>window.lanceNativeBack());
      await geometry();
      const ids=await page.locator(".endgame-list [data-study]").evaluateAll(nodes=>nodes.map(node=>node.dataset.study));
      assert.equal(ids.length,40); assert.equal(new Set(ids).size,40);
      const before=await page.evaluate(()=>JSON.stringify([RT,progressData.rating]));
      if (width===390&&theme==="dark"&&language==="pt-BR") {
        for (const id of ids) {
          await page.locator(`.endgame-list [data-study="${id}"]`).click();
          await page.waitForFunction(id=>studio?.guide?.id===id,id);
          await back();
        }
        await page.evaluate(()=>openLearn("encyclopedia"));
        const links=await page.locator(".concept-entry [data-study]").evaluateAll(nodes=>nodes.map(node=>node.dataset.study));
        assert.equal(links.length,9);
        for (let index=0;index<links.length;index++) {
          await page.locator(".concept-entry [data-study]").nth(index).click();
          await page.waitForFunction(id=>studio?.guide?.id===id,links[index]);
          await back();
        }
        await page.evaluate(()=>openLearn("endings"));
      }
      await open("philidor"); await geometry(true);
      assert(await page.evaluate(()=>flip));
      const start=await page.evaluate(()=>g.fen());
      await page.locator("#guideNext").click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),"guideNext");
      await page.locator("#guidePrevious").click();
      assert.equal(await page.evaluate(()=>g.fen()),start);
      await open("philidor",3); await geometry(true);
      const exercise=await page.evaluate(()=>g.fen());
      await move("a6","a5");
      assert.equal(await page.evaluate(()=>g.fen()),exercise);
      await geometry(true);
      await move("a6","a1");
      assert(await page.evaluate(()=>studio.guide.solved)); await geometry(true);
      if (process.env.EVIDENCE&&language==="pt-BR") await page.screenshot({path:process.env.EVIDENCE+`/complete-${width}x${height}-${theme}.png`});
      await page.locator("#guideNext").click();
      assert(await page.evaluate(()=>studio.guide.ended)); await geometry(true);
      await page.locator("#guideLesson").click();
      assert(await page.evaluate(()=>studio.curriculum===PHILIDOR_ID));
      await page.evaluate(()=>openLearn("endings"));
      await open("torre",1); await geometry(true);
      if (width===390&&theme==="dark"&&language==="pt-BR") {
        await move("a2","a7"); await page.waitForFunction(()=>!lock);
        assert.equal(await page.evaluate(()=>g.history().length),2);
      }
      await back(); assert.equal(await page.evaluate(()=>studio),null);
      await page.evaluate(()=>openLearn("encyclopedia"));
      assert.equal(await page.locator(".concept-entry").count(),9); await geometry();
      // The index leads to the concept, and the concept leads back to its line in the index.
      await page.locator(".concept-index summary").click(); await page.locator('[data-concept="6"]').click();
      assert(await page.evaluate(()=>{const entry=document.querySelectorAll(".concept-entry")[6],box=entry.querySelector("h2").getBoundingClientRect();return document.activeElement===entry.querySelector("h2")&&box.top>=0&&box.bottom<=innerHeight;}));
      await page.locator(".concept-back").nth(6).click();
      assert(await page.evaluate(()=>{const box=document.activeElement.getBoundingClientRect();return document.activeElement.dataset.concept==="6"&&box.top>=0&&box.bottom<=innerHeight;})); await geometry();
      await page.locator('[data-study="cavalo-sacrificio"]').click(); await page.waitForFunction(()=>studio?.guide);
      await back(); assert.equal(await page.evaluate(()=>learnSection),"encyclopedia");
      await page.evaluate(()=>{prefs.textSize="extra";applyPrefs();openLearn("endings");}); await geometry();
      await open("philidor"); await geometry(true);
      assert.equal(await page.evaluate(()=>JSON.stringify([RT,progressData.rating])),before);
      assert.deepEqual(errors,[]);
      console.log("PASS",width,height,theme,language);
    } catch (error) {
      console.log("FAIL",width,height,theme,language,error.message);
      if (process.env.EVIDENCE) await page.screenshot({path:process.env.EVIDENCE+`/falha-${width}-${theme}-${language}.png`}).catch(()=>{});
      process.exitCode=1;
    } finally {await context.close();}
  }
  await browser.close();
})().catch(error=>{console.error(error);process.exitCode=1;});
