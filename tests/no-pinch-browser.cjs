// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois dedos não aumentam a página, no xadrez nem no inglês. O tamanho da letra continua nas Configurações.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for(const course of ["chess","english"]){
      const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:"block"});
      await context.addInitScript(course=>{localStorage.lcFirstAccess='"done"';localStorage.lcCourse=JSON.stringify(course);},course);
      const page=await context.newPage();await page.goto(base);await page.waitForFunction(()=>!document.documentElement.dataset.startup);
      if(course==="english")await page.waitForFunction(()=>document.querySelector("#englishFrame")?.contentWindow?.EnglishCourse);
      await page.waitForTimeout(500);
      const cdp=await context.newCDPSession(page),scale=()=>page.evaluate(()=>visualViewport.scale);
      assert.equal(await scale(),1);
      const at=d=>[{x:195-d,y:420,id:1},{x:195+d,y:420,id:2}],send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
      await send("touchStart",at(30));for(let d=36;d<=140;d+=8){await send("touchMove",at(d));await page.waitForTimeout(16);}await send("touchEnd",[]);
      await page.waitForTimeout(400);
      assert.equal(await scale(),1,course+": two fingers changed the size of the page");
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await context.close();console.log("ok "+course);
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
