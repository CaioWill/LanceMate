// SPDX-License-Identifier: AGPL-3.0-only
// Cosmetic rewards: unlocked by real local games, per account, never by reserved criteria.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {recognitionRoutes,signRecognition,openRecognition}=require("./recognition-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let n=0;const pass=name=>{n++;console.log("PASS",name)};
try{
 const c=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:"block"});
 await recognitionRoutes(c,base);
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await openWorkspace(p,base);
 const panel=p.locator("#achievementsPage"),dialog=p.locator("#appearanceChoiceDialog");
 const awards=()=>p.evaluate(async()=>(await recognitionTransaction(recognitionScope())).awards.map(a=>a.id).sort());
 const poll=async wanted=>{for(let i=0;i<100;i++){if(JSON.stringify(await awards())===JSON.stringify(wanted))return;await p.waitForTimeout(50)}assert.deepEqual(await awards(),wanted)};
 const match=async time=>{await p.evaluate(async time=>{selectTab("jogar");mode="2p";timeChoice=time;newGame();for(const move of ["e4","c5","Bc4","a6","Qh5","a5","Qxf7#"])await fmove(move);await historyWrites},time)};
 const openChoice=async key=>{await p.evaluate(()=>selectTab("config"));await p.locator('#settings [data-appearance-open="'+key+'"]').click();await dialog.waitFor()};
 const closeChoice=async()=>{await p.evaluate(()=>window.lanceNativeBack());await dialog.waitFor({state:"hidden"})};
 const option=id=>dialog.locator('[data-appearance-value="'+id+'"]');

 assert.deepEqual(await p.evaluate(()=>[
  recognitionOpening(["e4","e5","Nf3","Nc6","Bc4"]),recognitionOpening(["e4","e6","d4"]),recognitionOpening(["d4","e6"]),
  recognitionSpeed("2+1"),recognitionSpeed("15+10"),recognitionSpeed("0+0")]),["italiana","francesa","","bullet","rapida",""]);
 pass("openings and time classes");

 await openChoice("pieces");assert(await option("geometrico").isDisabled());await closeChoice();
 await openChoice("palette");await option("aurora").click();assert(await p.locator("#seasonalUse").isDisabled());await closeChoice();
 pass("visitor sees locked cosmetics and can preview the theme");

 await signRecognition(p,"a",true);
 for(let i=0;i<4;i++)await match([1,0]);
 await poll(["primeiro"]);
 await match([1,0]);
 await poll(["bullet","primeiro","siciliana"]);
 for(let i=0;i<3;i++)await match([30,0]);
 await poll(["bullet","classica","primeiro","siciliana"]);
 pass("five bullet Sicilian games and three classical games unlock");

 await openRecognition(p);await p.locator("#recognitionNoticeClose").click({timeout:3000}).catch(()=>{});
 await panel.locator("#recognitionCollection").click();
 await panel.locator("#recognition-avatar-torre").click();await panel.locator("#recognition-avatar-torre[aria-pressed=true]").waitFor();
 assert(await panel.locator("#recognition-frame-folha").isDisabled());assert(await panel.locator("#recognition-title-estudioso").isDisabled());
 const grid=await panel.locator(".recognition-reward-grid").innerText();
 assert(/Desbloqueada/.test(grid)&&/Bloqueada: /.test(grid)&&/Depende do servidor/.test(grid)&&/Recompensa planejada/.test(grid),grid);
 pass("collection lists unlocked, locked, server and unverified rewards");

 await openChoice("pieces");await option("geometrico").click();
 assert.equal(await p.evaluate(()=>prefs.pieces),"geometrico");
 await openChoice("palette");await option("aurora").click();await p.locator("#seasonalUse").click();
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.lmPalette),"aurora");
 await openChoice("board");assert(await option("lm-crepusculo").isDisabled());await closeChoice();
 await p.evaluate(()=>{selectTab("jogar");mode="2p";timeChoice=[0,0];newGame()});
 await p.waitForFunction(()=>[...document.querySelectorAll("#board img")].some(i=>i.src.includes("geometrico-wp")&&i.complete&&i.naturalWidth>0));
 pass("unlocked pieces and theme apply");

 await c.setOffline(true);await openChoice("pieces");assert(!await option("geometrico").isDisabled());await closeChoice();await c.setOffline(false);
 await p.reload();await p.evaluate(()=>historyReady);await p.waitForFunction(()=>Boolean(onlineRoom.session));
 assert.deepEqual(await p.evaluate(()=>[prefs.pieces,prefs.palette]),["geometrico","aurora"]);
 pass("choice survives offline and reopening");

 await p.evaluate(()=>selectTab("online",{account:true}));await p.locator("#roomLogout:visible").click();await p.locator("#roomLogin").waitFor();
 assert.equal(await p.evaluate(()=>rewardOwned("pieces:geometrico")),false);
 assert.equal(await p.evaluate(()=>prefs.pieces),"geometrico");
 await signRecognition(p,"b",true);
 assert.equal(await p.evaluate(()=>rewardOwned("pieces:geometrico")),false);
 assert.deepEqual(await awards(),[]);
 pass("another account does not inherit unlocks; the applied choice stays");

 assert.deepEqual(errors,[]);
 console.log("TOTAL",n,"reward scenarios");
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
