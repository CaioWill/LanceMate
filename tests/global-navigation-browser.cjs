// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {chooseQuickCorner,openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height,touch] of [[320,640,true],[390,844,true],[844,390,true],[800,1280,true],[1280,800,true],[1440,900,false]])for(const theme of ["dark","light"]){
const c=await b.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(8000);
try{
await openWorkspace(p,url);await chooseQuickCorner(p);
await p.evaluate(theme=>{prefs.appearance=theme;applyPrefs();selectTab("aprender")},theme);
const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
const active=async expected=>{const x=await p.locator("#appNav [aria-current=page]:visible").evaluateAll(es=>es.map(e=>e.dataset.t));assert.deepEqual(x,[expected]);};
const safe=async()=>{await settle();const m=await p.evaluate(()=>{
 const r=e=>e.getBoundingClientRect(),q=id=>document.querySelector(id),fab=r(q("#quickPlay")),nav=r(q("#appNav")),header=r(q("#appHeader")),bounds=quickPlayBounds();
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
 return {visible:!q("#quickPlay").hidden&&getComputedStyle(q("#quickPlay")).visibility!=="hidden",covers:tab!=="aprender"&&tab!=="jogar"&&quickPlayDropped!==tab&&quickPlayCovers(),noRoom:(()=>{
  // Outside Learn and Play it may leave until the next scroll, only when nowhere near is free.
  const point=quickPlayPositions[quickPlayCorner()];return tab!=="aprender"&&tab!=="jogar"&&!q("#quickPlay").hidden&&Boolean(point)&&freeQuickPlay(clearQuickPlay(point,bounds),bounds)===null;})(),size:[fab.width,fab.height],radius:getComputedStyle(q("#quickPlay")).borderRadius,
 shellCollision:overlap(fab,header)||overlap(fab,nav),edge:Math.min(Math.abs(fab.left-bounds.left),Math.abs(fab.left-bounds.left-bounds.width)),inside:fab.top>=bounds.top-1&&fab.top<=bounds.top+bounds.height+1,noDock:!q("#quickDock")&&!document.body.classList.contains("quick-docked"),overflow:document.documentElement.scrollWidth-innerWidth,navOverflow:Math.max(0,...[...q("#appNav").querySelectorAll("button,button svg,button span")].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect()).flatMap(b=>[b.right-nav.right,nav.left-b.left]))};
});assert((m.visible?!m.covers:m.noRoom)&&m.size.every(v=>v===56)&&m.radius==="50%"&&!m.shellCollision&&m.edge<=1&&m.inside&&m.noDock&&m.overflow<=1&&m.navOverflow<=1,JSON.stringify(m));return m;};

await active("aprender");await safe();
const originalLayout=await p.evaluate(()=>JSON.stringify(quickPlayPositions));
await p.evaluate(()=>document.querySelector("#appMain").scrollTop=180);await safe();
assert.equal(await p.evaluate(()=>JSON.stringify(quickPlayPositions)),originalLayout);
await p.evaluate(()=>document.querySelector("#appMain").scrollTop=0);await safe();
await p.evaluate(()=>openLearn("masters"));await settle();await active("aprender");await safe();
await p.setViewportSize({width:width>=1100?800:1280,height:900});await settle();await active("aprender");await safe();
await p.setViewportSize({width,height});await settle();await active("aprender");
await p.locator('#appNav [data-t="jogar"]').click();await active("jogar");await safe();
await p.locator('[data-m="bot"]').click();await settle();assert(await p.locator("#quickPlay").isHidden());assert.equal(await p.locator("#quickDock").count(),0);
await p.evaluate(()=>selectTab("analysis"));await active("analysis");await safe();
await p.evaluate(()=>selectTab("hist"));await active("analysis");await safe();
await p.evaluate(()=>selectTab("profile"));await active(width>=1100?"profile":"more");await safe();
await p.evaluate(()=>selectTab("achievements"));await active(width>=1100?"achievements":"more");await safe();
await p.evaluate(()=>selectTab("more"));await active("more");await safe();
await p.evaluate(()=>selectTab("config"));await active(width>=1100?"config":"more");
await p.evaluate(()=>settingsPages.open("settingsPlay"));
await p.locator("#quickPlayStyle").selectOption("normal");await settle();assert(await p.locator("#quickPlay").isHidden());assert(await p.locator("#quickConventional").isVisible());
await p.locator("#quickPlayStyle").selectOption("floating");await safe();
await p.locator("#quickPlayPosition").selectOption("0,0");await safe();assert.deepEqual(await p.evaluate(()=>quickPlayPositions[quickPlayCorner()]),[0,0]);
await p.locator("#quickPlayReset").click();assert.equal(await p.evaluate(()=>JSON.stringify(quickPlayPositions)),"{}");await chooseQuickCorner(p);await safe();
await p.evaluate(()=>selectTab("aprender"));await settle();
// A dense page must not introduce a dock or reflow.
const measure=()=>p.evaluate(()=>{const m=document.querySelector("#appMain"),r=m.getBoundingClientRect();return [r.x,r.y,r.width,r.height,m.clientWidth,m.clientHeight]});
await p.evaluate(()=>{const main=document.querySelector("#appMain"),fill=document.createElement("button");fill.id="fixtureDenseContent";fill.type="button";fill.textContent="Fixture densa";fill.style.cssText="display:block;width:100%;height:100vh;min-height:100vh";main.prepend(fill);main.scrollTop=0;});
await settle();const denseBefore=await measure();await safe();assert.deepEqual(await measure(),denseBefore);
await p.evaluate(()=>document.querySelector("#fixtureDenseContent").remove());
// Real mouse drag to each half: edge snap preserves vertical release coordinate.
for(const side of [0,1]){
 // The button may be stepping aside from a "!" button: hold it only after it stops.
 await p.waitForFunction(()=>{const top=document.querySelector("#quickPlay").getBoundingClientRect().top,now=performance.now();if(window.stillTop!==top){window.stillTop=top;window.stillAt=now;}return now-window.stillAt>300;});
 const start=await p.locator("#quickPlay").boundingBox(),bounds=await p.evaluate(()=>quickPlayBounds());
 const x=bounds.left+bounds.width*(side?.65:.35)+28,y=bounds.top+bounds.height*.42+28;
 await p.mouse.move(start.x+28,start.y+28);await p.mouse.down();await p.mouse.move(x,y,{steps:5});await p.mouse.up();
 await p.waitForFunction(side=>{const r=document.querySelector("#quickPlay").getBoundingClientRect(),b=quickPlayBounds(),point=quickPlayPositions[quickPlayCorner()];return point?.[0]===side&&Math.abs(r.left-(b.left+b.width*side))<=1&&Math.abs(point[1]-.42)<.03},side);
 assert.deepEqual(await p.evaluate(()=>[tab,matchOpen]),["aprender",false]);await safe();
}
await p.evaluate(()=>{const d=document.createElement("dialog");d.id="fixtureModal";d.innerHTML="<p>Teste isolado</p><button>Voltar</button>";document.body.append(d);d.showModal()});await settle();assert(await p.locator("#quickPlay").isHidden());assert.equal(await p.locator("#quickDock").count(),0);
await p.evaluate(()=>document.querySelector("#fixtureModal").close());await safe();await p.evaluate(()=>document.querySelector("#fixtureModal").remove());
await p.evaluate(()=>{prefs.quickMode="2p";prefs.quickTime="3+2";selectTab("jogar")});await safe();
await p.locator("#quickPlay").press("Enter");await settle();assert.deepEqual(await p.evaluate(()=>[mode,matchOpen,timeChoice]),["2p",true,[3,2]]);assert(await p.locator("#quickPlay").isHidden());assert.equal(await p.locator("#quickDock").count(),0);
// Standing, the three dots are the options of the game; lying down and on the computer those buttons are already in sight. The main menu is not there.
if(await p.locator("#workspaceOptions").isVisible()){await p.locator("#workspaceOptions").click();assert.deepEqual(await p.locator(".game-menu [data-for]").evaluateAll(list=>list.map(e=>e.dataset.for)),["flipGame","pen","focusBoard"]);assert(await p.locator("#appNav").isHidden());await p.keyboard.press("Escape");assert(await p.locator("#workspaceOptions").evaluate(e=>e===document.activeElement));}
else assert(await p.locator("#flipGame").isVisible()&&await p.locator("#pen").isVisible());
await p.evaluate(()=>window.lanceNativeBack());assert(await p.locator("#leaveDialog").isVisible());await p.locator("#cancelLeave").click();assert(await p.evaluate(()=>matchOpen&&!outcome));
assert.deepEqual(errors,[]);console.log("PASS navigation",width,height,theme);
}finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
