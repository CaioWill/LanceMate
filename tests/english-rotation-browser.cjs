// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {inCourse}=require("./english-page.cjs");
const {STATES,studied}=require("./english-states.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:800},hasTouch:true,serviceWorkers:"block"});
  const problems=[],p=inCourse(await context.newPage());
  p.on("pageerror",e=>problems.push(e.message));p.setDefaultTimeout(9000);
  await context.addInitScript(()=>{
   localStorage.setItem("lcCourse",'"english"');
   const seed=sessionStorage.getItem("seed");
   if(seed){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",seed);}
   window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};
  });
  await p.goto(base+"raw/english.html");
  for(const key of ["aprender","cartoes","frase-longa","escrita-livre"]){
   const [,data,act]=STATES.find(([name])=>name===key);
   const d=studied();d.began=true;data?.(d);
   await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));
   await p.reload();await p.locator(".en-hero, .en-starts").first().waitFor();await act?.(p);
   if(key==="cartoes"){
    await p.locator("[data-a=findword]").click();
    assert.equal(await p.evaluate(()=>document.activeElement.id),"enFind");
    continue;
   }
   if(key==="aprender"){
    assert.equal(await p.locator("h1").innerText(),"Aprender");
    await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>document.querySelector("h1").textContent===document.querySelector("h1").dataset.unitTitle);
    await p.setViewportSize({width:1280,height:800});
    continue;
   }
   await p.locator("#ans").fill("I goed");
   await p.evaluate(()=>{window.field=document.querySelector("#ans");field.setSelectionRange(2,4);});
   for(const [width,height] of [[800,1280],[844,390],[390,844],[1280,800]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(wide=>!!document.querySelector(".en-page[data-split]")===wide,width>height,{timeout:4500});
    assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll("#ans").length,field===document.querySelector("#ans"),field.value,field.selectionStart,field.selectionEnd]),[1,true,"I goed",2,4]);
   }
  }
  assert.deepEqual(problems,[]);
  console.log("PASS rotação, unidade, busca, frase e escrita livre sem perder o rascunho ou a seleção.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
