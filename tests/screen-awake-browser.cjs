// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The screen is asked to stay on only while a clock, a game or a book is open, and is always given back.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const manifest=fs.readFileSync(path.join(__dirname,"../android/AndroidManifest.xml"),"utf8"),activity=fs.readFileSync(path.join(__dirname,"../android/java/br/com/lancecerto/app/MainActivity.java"),"utf8");
const changes=/configChanges="([^"]+)"/.exec(manifest)[1].split("|");
for(const name of ["fontScale","density","keyboard","navigation","locale","layoutDirection","orientation","screenSize"])assert.ok(changes.includes(name),"the screen is recreated by "+name);
assert.match(activity,/setTextZoom\(Math\.round\(configuration\.fontScale\*100\)\)/,"system text size after the change");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try{
    for(const native of [true,false]){
      const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),page=await context.newPage(),errors=[];page.on("pageerror",error=>errors.push(error.message));
      await page.addInitScript(native=>{
        window.screenOn=false;window.screenAsked=0;
        const change=value=>{window.screenOn=value;window.screenAsked++;};
        if(native)window.addEventListener("DOMContentLoaded",()=>{window.LanceFiles={keepScreenOn:change};});
        else Object.defineProperty(navigator,"wakeLock",{value:{request:async()=>{change(true);const lock=new EventTarget();lock.release=async()=>{change(false);lock.dispatchEvent(new Event("release"));};return lock;}}});
      },native);
      await openWorkspace(page,base);if(native)await page.evaluate(()=>{window.LanceFiles={keepScreenOn:value=>{window.screenOn=value;window.screenAsked++;}};});
      const is=async(value,text)=>page.waitForFunction(value=>window.screenOn===value,value,{timeout:5000}).catch(()=>assert.fail((native?"Android ":"browser ")+text));
      await page.evaluate(()=>selectTab("jogar"));assert.equal(await page.evaluate(()=>window.screenAsked),0,"nothing asked before a game");
      await page.evaluate(async()=>{setup.mode="2p";await startConfiguredGame([5,0]);});await is(true,"game with a clock");
      await page.evaluate(()=>{const turn=value=>{Object.defineProperty(document,"hidden",{configurable:true,value});document.dispatchEvent(new Event("visibilitychange"));};window.turn=turn;turn(true);});await is(false,"hidden");
      await page.evaluate(()=>{turn(false);delete document.hidden;});await is(true,"back");
      await page.evaluate(async()=>{for(const san of ["f3","e5","g4","Qh4#"])await fmove(san);});await is(false,"finished game");
      await page.evaluate(async()=>{gameOptions();setup.mode="2p";await startConfiguredGame([0,0]);});await is(true,"game without a clock");
      await page.evaluate(()=>{recordAbandonment();gameOptions();});await is(false,"abandoned game");
      await page.evaluate(async()=>{selectTab("aprender");await loadGames();openLearn("masters");openMaster(MASTER_GAMES[0]);});await is(true,"book");
      await page.evaluate(()=>selectTab("more"));await is(false,"left the book");
      await page.evaluate(()=>{selectTab("jogar");$("#physicalClockOpen, [data-physical-clock], #openPhysicalClock, #playClock")?.click();});
      if(await page.locator("#physicalClock[open]").count()){
        await page.evaluate(()=>screenAwake.set("clock",true));await is(true,"clock");await page.evaluate(()=>screenAwake.set("clock",false));await is(false,"paused clock");
      }
      // A forgotten game without a clock lets the phone sleep; a touch brings it back.
      await page.evaluate(async()=>{document.querySelectorAll("dialog[open]").forEach(item=>item.close());selectTab("jogar");setup.mode="2p";await startConfiguredGame([0,0]);});await is(true,"another game");
      await page.evaluate(()=>{const real=Date.now;Date.now=()=>real()+700000;screenAwake.set("extra",false);});await is(false,"ten minutes without a touch");
      await page.mouse.click(200,400);await is(true,"touched again");
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Tela acesa em relógio, partida e livro, no Android e no navegador; solta ao terminar, sair, esconder ou esquecer.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
