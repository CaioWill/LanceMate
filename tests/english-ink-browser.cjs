// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {inCourse}=require("./english-page.cjs");
const {STATES,studied}=require("./english-states.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
 const problems=[];
 const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:800},hasTouch:true,serviceWorkers:"block"});
  const p=inCourse(await context.newPage());
  p.on("pageerror",e=>problems.push(e.message));p.setDefaultTimeout(9000);
  await context.addInitScript(()=>{
   localStorage.setItem("lcCourse",'"english"');
   const seed=sessionStorage.getItem("seed");
   if(seed){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",seed);}
   window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};
  });
  const pack=process.env.LANCE_INK_PACK;
  const url="https://caiowill.github.io/LanceMate/escrita/en-1/caneta.bin";
  if(pack)await context.route(url,r=>r.fulfill({path:pack,headers:{"access-control-allow-origin":"*"}}));
  await p.goto(base+"raw/english.html");
  async function seed(key){
   const [,data,act]=STATES.find(([name])=>name===key);
   const d=studied();d.began=true;data?.(d);
   await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));
   await p.reload();await p.locator(".en-hero, .en-starts").first().waitFor();await act?.(p);
   await p.locator("#ans").waitFor({state:"attached"});
  }
  await seed("frase-longa");
  assert.equal(await p.locator(".en-ink").count(),0);
  assert.ok(await p.locator("#ans").isVisible());
  if(!pack){console.log("Sem pacote, teclado preservado. Defina LANCE_INK_PACK para testar a escrita.");return;}
  const installed=await p.app.evaluate(async()=>{
   const a=LanceShell.packs,k="escrita-en-1";await a.start(k);return a.state(k);
  });
  assert.ok(installed.ready,JSON.stringify(installed));
  const cdp=await context.newCDPSession(p.app);
  for(const key of ["frase-longa","lembrar","usar","ditado","escrita-livre"]){
   if(key!=="frase-longa")await seed(key);
   const pad=p.locator("#pad");await pad.waitFor();
   await p.waitForFunction(()=>document.querySelector(".en-ink")?.shadowRoot.querySelector("#read").textContent.includes("Escreva"));
   for(const [width,height] of [[844,390],[390,844],[800,1280],[1280,800]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(100);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector(".en-main").scrollWidth<=innerWidth+2),key+" "+width);
   }
   if(key==="frase-longa"){
    await p.locator("#pen").dblclick();
    await p.locator("#colors button").last().click();await p.locator("#hex").fill("#3571ce");
    await p.locator("#setColor").click();await p.locator("#apply").click();
   }
   await pad.scrollIntoViewIfNeeded();
   await p.waitForTimeout(300);
   const b=await pad.boundingBox();
   for(let i=0;i<8;i++) await cdp.send("Input.dispatchMouseEvent",{
    type:i===0?"mousePressed":i===7?"mouseReleased":"mouseMoved",
    x:b.x+80+i,y:b.y+6+i*4,button:"left",buttons:i===7?0:1,pointerType:"pen",force:.5,clickCount:1
   });
   await p.locator("#wrong:enabled").waitFor();
   assert.equal(await p.locator(".en-res").count(),0);
   await p.locator("#wrong").click();await p.locator("#literal").fill("I goed to school.");
   await p.locator("#confirm").click();
   await p.setViewportSize({width:800,height:1280});
   assert.equal(await p.locator("#ans").inputValue(),"I goed to school.");
   assert.equal(await p.locator("#read").innerText(),"I goed to school.");
   assert.equal(await p.locator(".en-res").count(),0);
   await p.locator("#keyboard").click();assert.ok(await p.locator("#ans").isVisible());
   await p.locator(".en-pen-mode").click();await pad.waitFor();
   if(key==="frase-longa"){
    await p.locator("#enNext").click();
    await pad.waitFor({state:"detached"});
   }
   console.log("PASS",key);
  }
  const {courseSettings}=require("./english-page.cjs");
  const page=await courseSettings(p);
  await page.locator("#inkTrain:enabled").waitFor();
  await page.locator("#inkTrain").click();
  await page.locator("#inkTrain",{hasText:"Cancelar"}).click();
  await page.locator("#inkTrain",{hasText:"Ajustar"}).waitFor();
  await page.locator("#inkRemove").click();
  await page.locator("#inkRemove",{hasText:"Confirmar"}).waitFor();
  await page.locator("#inkRemove").click();
  await page.locator("#inkDownload").waitFor().catch(async e=>{console.error(await page.locator("#inkRemove").evaluate(b=>b.parentNode.parentNode.innerText));throw e;});
  assert.equal(await p.app.evaluate(()=>LanceShell.packs.state("escrita-en-1").ready),false);
  console.log("PASS ajustes, cancelamento e remoção");
  assert.deepEqual(problems,[]);
 }catch(e){console.error(problems);throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
