// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Position studies: reachable from the Library, answer hidden until requested, static board
// matching the position, lines playable, three languages, no overflow.
const assert=require("node:assert/strict");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height] of [[320,700],[390,820],[844,390],[1280,850]])
    for (const theme of ["light","dark"]) for (const language of ["pt-BR","en","es"]) {
      const label=width+"x"+height+" "+theme+" "+language;
      const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",colorScheme:theme});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      const page=await context.newPage(),errors=[];
      page.setDefaultTimeout(15000);
      page.on("pageerror",error=>errors.push(error.message));
      await page.goto(url);
      await page.evaluate(async language=>{await historyReady;document.querySelector("#welcomeSkip")?.click();applyUILanguage(language);},language);
      await page.evaluate(()=>{selectTab("aprender");openLearn("masters");});
      await page.click('[data-learn-action="library:studies"]');
      await page.waitForSelector(".study-board");
      // Every study renders, keeps its answer hidden and then shows it with playable lines.
      const all=await page.evaluate(()=>{
        const failures=[];
        for (const study of POSITION_STUDIES) {
          positionStudyState={area:"all",id:study.id,revealed:false,line:0,ply:0};renderLearnMenu();
          const answer=positionStudyProse(study.reason),menu=document.querySelector("#learnMenu");
          if (menu.textContent.includes(answer)) failures.push(study.id+" answer visible");
          const pieces=menu.querySelectorAll(".study-board .pc").length;
          if (pieces!==study.fen.split(" ")[0].replace(/[\d/]/g,"").length) failures.push(study.id+" pieces "+pieces);
          document.querySelector("#studyReveal").click();
          if (!menu.textContent.includes(answer)) failures.push(study.id+" answer missing");
          study.lines.forEach((line,index)=>{
            menu.querySelectorAll("[data-study-line]")[index].click();
            const next=menu.querySelector('[data-study-ply="1"]');
            for (let ply=0;ply<line.length;ply++) next.click();
            if (!next.disabled||menu.querySelector("#studyMoveStatus").textContent!==positionStudyLine(line)) failures.push(study.id+" line "+index);
          });
          if (document.documentElement.scrollWidth>innerWidth) failures.push(study.id+" overflow");
          // Moves with the letters of the language: "Nf3" is "Cf3" in Portuguese and Spanish, and "Rd1" is not the king.
          if (uiLanguage!=="en"&&/(?<![\p{L}\d])[NQ][a-h]?[1-8]?x?[a-h][1-8]/u.test(document.querySelector(".study-reading").textContent)) failures.push(study.id+" English notation");
        }
        return {total:POSITION_STUDIES.length,failures:failures.slice(0,8)};
      });
      assert.deepEqual(all.failures,[],label);
      await page.evaluate(()=>{positionStudyState={area:"all",id:POSITION_STUDIES[0].id,revealed:false,line:0,ply:0};renderLearnMenu();});
      await page.click("#studyReveal");
      // Standing up, the button that plays the next move and the board are on the screen together.
      if (height>width) {
        await page.locator('[data-study-ply="1"]').click();
        const both=await page.evaluate(()=>{const b=document.querySelector(".study-board").getBoundingClientRect(),n=document.querySelector('[data-study-ply="1"]').getBoundingClientRect();return n.top-b.bottom;});
        assert.ok(both>=0&&both<=170,label+" board and next move apart by "+both);
      }
      assert.deepEqual(await page.evaluate(()=>["#studyTitle",".study-reading-count"].map(q=>{const e=getComputedStyle(document.querySelector(q));return e.textAlign+(e.textAlignLast==="auto"?"":" "+e.textAlignLast);})),["center","center center"],label+" title and count on the same axis");
      const layout=await page.evaluate(()=>{
        const board=document.querySelector(".study-board").getBoundingClientRect();
        const cells=[...document.querySelectorAll(".study-board .sq")].map(cell=>cell.getBoundingClientRect());
        const shades={};
        for (const cell of document.querySelectorAll(".study-board .sq")) {
          const color=getComputedStyle(cell).backgroundColor;shades[color]=(shades[color]||0)+1;
        }
        const buttons=[...document.querySelectorAll(".study-reading button, .study-reading select")].map(node=>node.getBoundingClientRect().height);
        return {skew:Math.max(...cells.map(r=>Math.abs(r.width-r.height))),cells:cells.length,shades:Object.values(shades),
          square:Math.abs(board.width-board.height),side:board.width,shortest:Math.min(...buttons)};
      });
      const back=await page.evaluate(()=>{const r=document.querySelector("#learnHome svg").getBoundingClientRect();return Math.max(r.width,r.height)});
      assert.ok(back>=14&&back<=24,label+" back icon "+back);
      assert.equal(layout.cells,64,label);
      assert.deepEqual(layout.shades,[32,32],label);
      assert.ok(layout.skew<=1&&layout.square<=1&&layout.side>=240,label+" "+JSON.stringify(layout));
      assert.ok(layout.shortest>=43.5,label+" "+layout.shortest);
      // Navigation, theme filter and the way back.
      const first=await page.locator("#studyTitle + .study-reading-count").textContent();
      await page.click("#studyNext");
      assert.notEqual(await page.locator(".study-reading-count").textContent(),first,label);
      assert.equal(await page.locator(".study-reading-answer").count(),0,label);
      await page.selectOption("#studyArea","e");
      assert.equal(await page.evaluate(()=>positionStudyList().every(item=>item.area==="e")),true,label);
      if (process.env.EVIDENCE&&language==="pt-BR")
        await page.screenshot({path:path.join(process.env.EVIDENCE,"estudos-"+width+"-"+theme+".png"),fullPage:true});
      await page.click("#learnHome");
      assert.equal(await page.locator(".study-reading").count(),0,label);
      assert.deepEqual(errors,[],label);
      console.log("PASS "+label+": "+all.total+" studies");
      await context.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.log("FAIL "+error.message);process.exitCode=1;});
