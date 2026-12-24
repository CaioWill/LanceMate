// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Every guided study is walked from start to end. The practice against the engine is played by the
// engine itself: a few studies by default, all of them with LANCE_GUIDE_ALL=1 (slow).
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
const all=process.env.LANCE_GUIDE_ALL==="1", only=process.env.LANCE_GUIDE_ONLY?.split(",");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const page=await context.newPage(), errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto(url);
  await page.evaluate(async()=>{
    await historyReady;
    document.querySelector("#welcomeOffline")?.click(); document.querySelector("#welcomeSkip")?.click();
    selectTab("aprender"); openLearn("endings");
    window.walkGuide=async(kind,id,plays)=>{
      const click=name=>document.querySelector("#"+name).click(), result={wrong:0,turns:0};
      const need=(ok,text)=>{if (!ok) throw new Error(kind+" "+id+": "+text+" · "+g.fen());};
      if (!await openGuide(kind,id,{card:0})) throw new Error("not opened: "+id);
      for (let card=0;card<studio.guide.cards.length;card++) {
        const data=studio.guide.cards[card];
        need(studio.guide.index===card,"expected card "+card);
        need(document.querySelector("#msg").textContent.trim().length>20,"no text");
        need([...document.querySelectorAll("[data-guide-part]")].every((part,at)=>part.getAttribute("aria-label").startsWith(at+1+". ")&&part.getAttribute("aria-label").length>5),"a part without a name for the screen reader");
        need(!/[{}]|undefined/.test(document.querySelector("#msg").textContent+document.querySelector("#learnActivity").textContent),"raw text");
        if (data.k==="ask") {
          const start=g.fen(), wrong=g.moves({verbose:true}).filter(move=>!data.ok[move.san]);
          for (const move of wrong.slice(0,3)) {
            studioMove(move); result.wrong++;
            need(g.fen()===start&&!studio.done,"wrong answer accepted "+move.san);
          }
          const right=Object.keys(data.ok)[card%Object.keys(data.ok).length];
          studioMove(g.moves({verbose:true}).find(move=>move.san===right));
          need(studio.guide.solved,"right answer refused "+right);
          click("guideNext");
        } else if (data.k==="play") {
          if (!plays) {guideCard(card+1);continue;}
          const slips=()=>studio.guide.slips??0, before=slips();
          for (let turn=0;turn<75&&!studio.done;turn++) {
            const best=(await evalFen(g.fen(),"deep")).best;
            studioMove(g.moves({verbose:true}).find(move=>moveCode(move)===best)); result.turns++;
            while (lock) await new Promise(done=>setTimeout(done,15));
            need(slips()===before,"a good move was refused: "+best+" "+document.querySelector("#msg").textContent);
          }
          need(studio.guide.solved,"practice not finished: "+document.querySelector("#msg").textContent);
          click("guideNext");
        } else {
          const steps=(data.moves??[]).length;
          for (let step=0;step<steps;step++) click("guideNext");
          need(studio.guide.ply===steps,"line not finished");
          if (data.k==="read"&&steps) {click("guidePrevious");click("guideNext");}
          click("guideNext");
        }
      }
      need(studio.guide.ended,"no summary");
      await guideQueue;need(!guidePending.size&&playerStudy.curriculum(guideKey(kind,id)).doneAt>0&&guideProgress(kind,id).due>Date.now(),"not recorded");
      return result;
    };
  });
  const ids=(await page.evaluate(()=>STUDIES.map(study=>study.id))).filter(id=>!only||only.includes(id));
  const sample=new Set(["torre","philidor","quadrado","dama-torre"]);
  let failed=0;
  for (const id of ids) {
    try {
      const plays=all||Boolean(only)||sample.has(id), started=Date.now();
      const result=await page.evaluate(([id,plays])=>walkGuide("ending",id,plays),[id,plays]);
      console.log("PASS",id,JSON.stringify(result),Math.round((Date.now()-started)/1000)+"s");
    } catch (error) {failed++;console.log("FAIL",id,error.message.split("\n")[0]);}
  }
  for (const id of only?[]:await page.evaluate(()=>BOOKS.flatMap(book=>book.chapters.map(chapter=>bookChapterId(book,chapter))))) {
    try {console.log("PASS",id,JSON.stringify(await page.evaluate(id=>walkGuide("book",id,false),id)));}
    catch (error) {failed++;console.log("FAIL",id,error.message.split("\n")[0]);}
  }
  // The place in the middle of a study survives a reload.
  await page.evaluate(()=>openGuide("ending","vancura",{card:2}));
  await page.waitForTimeout(400);
  await page.reload();
  await page.evaluate(async()=>{await historyReady;await playerStudy.ensure?.();});
  await page.waitForTimeout(500);
  const resumed=await page.evaluate(async()=>{selectTab("aprender");openLearn("endings");await openGuide("ending","vancura");return studio.guide.index;});
  assert.equal(resumed,2);
  // Going back at the very moment the record is written: what was saved also shows on the screen.
  const shown=await page.evaluate(async()=>{
    window.lanceNativeBack();
    const token=playerStudy.capture(), real=historyStore.studyTransaction;
    historyStore.studyTransaction=async function(mode,operation) {
      const row=await real.call(this,mode,operation);
      if (mode==="readwrite") {delete this.studyTransaction;TK++;}
      return row;
    };
    await playerStudy.saveCurriculum("ending:back-at-once",{at:0,doneAt:1700000000000},token);
    const now=guideDone("ending","back-at-once");
    await playerStudy.ensure();
    return [now,guideDone("ending","back-at-once")];
  });
  assert.deepEqual(shown,[true,true],"a finished study must show as finished right away");
  assert.deepEqual(errors,[]);
  await browser.close();
  assert.equal(failed,0);
  console.log("guide-browser",ids.length,"studies");
})().catch(error=>{console.error(error);process.exit(1);});
