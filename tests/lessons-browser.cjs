// SPDX-License-Identifier: AGPL-3.0-only
// Walks every written lesson on the board: example, contrast, practice with three misses, application and review.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [language,name,nextLabel] of [["pt-BR","Aulas","Começar aula"],["en","Lessons","Start lesson"],["es","Clases","Empezar clase"]]) {
      const context=await browser.newContext({viewport:{width:390,height:820}}), page=await context.newPage(), errors=[];
      page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");await closeLessonCards(page);
      await page.evaluate(language=>{prefs.language=language;applyPrefs();selectTab("aprender");openLearn("home");},language);
      assert.match(await page.locator('#learnMenu [data-section="curriculum"]').textContent(),new RegExp(name));
      await openLearnSection(page,"curriculum");
      assert.equal(await page.locator(".curriculum-head h1").textContent(),name);
      assert.equal(await page.locator("#lessonNext").textContent(),nextLabel);
      assert.equal(await page.locator("[data-curriculum]").count(),20);
      assert(!/curr[ií]cul|unidade|study unit/i.test(await page.locator("#appMain").innerText()));
      const ids=await page.evaluate(()=>STUDY_LESSONS.map(item=>item.id));
      const message=()=>page.locator("#msg").textContent();
      const play=async san=>{
        const {from,to,promotion}=await page.evaluate(san=>g.moves({verbose:true}).find(move=>move.san===san),san);
        await page.locator('[data-square="'+from+'"]').click();await page.locator('[data-square="'+to+'"]').click();
        if (promotion) await page.locator('#promotion [data-piece="'+promotion+'"]').click();
        await page.waitForFunction(()=>!studio?.saving);
      };
      for (const id of language==="pt-BR"?ids:ids.slice(0,3)) {
        await page.evaluate(id=>{openLearn("curriculum");openCurriculumStage(id,"example");},id);
        const next=()=>page.locator("#curriculumContinue").click();
        const steps=await page.evaluate(id=>CURRICULUM_LESSONS[id].example.moves.length,id);
        for (let step=0;step<steps;step++) await next();
        assert.equal(await page.evaluate(()=>g.history().join(" ")),await page.evaluate(id=>CURRICULUM_LESSONS[id].example.moves.map(([san])=>san).join(" "),id),id);
        // Back and forth keeps the text and the position together.
        await page.locator("#curriculumPrevious").click();
        const before=await message();await next();assert.notEqual(await message(),before,id);
        assert(!/[{}]/.test(await message()),id+": raw notation");
        await next();
        assert.equal(await page.evaluate(()=>studio.stage),"contrast",id);
        await next();
        assert.equal(await page.evaluate(()=>studio.stage),"practice",id);
        const wrong=await page.evaluate(id=>{const {solutions}=CURRICULUM_LESSONS[id].practice;return g.moves({verbose:true}).find(move=>!solutions.includes(move.san)&&!move.promotion)?.san;},id);
        const best=await page.evaluate(id=>CURRICULUM_LESSONS[id].practice.solutions[0],id);
        const shown=await page.evaluate(id=>[guideWords(CURRICULUM_LESSONS[id].practice.hint),guideWords(CURRICULUM_LESSONS[id].practice.answer)],id);
        await play(wrong);const first=await message();assert(!first.includes(shown[0])&&!first.includes(shown[1]),id);
        await play(wrong);assert((await message()).includes(shown[0]),id+": hint on the second miss");
        await play(wrong);assert((await message()).includes(shown[1]),id+": answer on the third miss");
        assert.equal(await page.evaluate(id=>curriculumProgress(id).practiceAt,id),undefined);
        await play(best);
        assert(await page.evaluate(id=>Number.isFinite(curriculumProgress(id).practiceAt),id),id);
        await next();
        assert.equal(await page.evaluate(()=>studio.stage),"transfer",id);
        await play(await page.evaluate(id=>CURRICULUM_LESSONS[id].transfer.solutions[0],id));
        assert.equal(await page.evaluate(id=>curriculumProgress(id).transfer,id),true,id);
        await page.evaluate(id=>openCurriculumStage(id,"recall"),id);
        await play(await page.evaluate(id=>CURRICULUM_LESSONS[id].recall.solutions[0],id));
        assert(await page.evaluate(id=>Number.isFinite(curriculumProgress(id).recalledAt)&&lessonStep(id).state==="done",id),id);
      }
      await page.evaluate(()=>{selectTab("aprender");openLearn("curriculum");});
      const next=await page.evaluate(()=>nextLesson());
      assert.equal(next.id,language==="pt-BR"?"mate-two-calculation":"double-attack");
      assert.match(await page.locator("#lessonCount").textContent(),language==="pt-BR"?/^15 de 20/:/^3 (of|de) 20/);
      assert.equal(await page.locator('[data-curriculum="'+next.id+'"] h3').textContent(),await page.locator(".lesson-next strong").textContent());
      assert.deepEqual(errors,[]);
      await context.close();
    }
    console.log("Aulas: 15 percorridas do exemplo à revisão, dica no segundo erro, resposta no terceiro, caminho e três idiomas.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
