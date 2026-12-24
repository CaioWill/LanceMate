// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height,touch] of [[320,640,true],[390,844,true],[800,1280,true],[1280,800,true],[950,790,false],[1440,900,false]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
const c=await b.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
try{
await p.goto(url);await p.evaluate(async({theme,language})=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab("aprender");openLearn("masters")},{theme,language});
const metrics=()=>p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),rows=[...document.querySelectorAll(".library-books>.task,.library-shortcuts>.task")];return {rows:rows.map(e=>{const a=r(e),i=r(e.querySelector(".taskicon")),t=r(e.querySelector(".tasktext")),s=getComputedStyle(e);return {x:a.x,w:a.width,h:a.height,gap:t.left-i.right,border:s.borderBottomWidth}}),heading:r(document.querySelector("#libraryResourcesHeading")).top-r(document.querySelector(".library-books")).bottom,rootOverflow:document.documentElement.scrollWidth-innerWidth,scroll:getComputedStyle(document.querySelector("#appMain")).scrollbarWidth,compact:compactPlayQuery.matches};});
const before=await metrics();assert(before.rows.length>=5);assert(before.rows.every(x=>x.gap>=12&&x.h>=44&&x.border==="1px"&&Math.abs(x.w-before.rows[0].w)<=1&&Math.abs(x.x-before.rows[0].x)<=1),JSON.stringify(before));assert(before.heading>=24&&before.rootOverflow<=1,JSON.stringify(before));if(before.compact)assert.equal(before.scroll,"none");
await p.locator(".library-books>.task").first().focus();const focused=await metrics();assert.deepEqual(focused.rows,before.rows);if(!touch){await p.locator(".library-shortcuts>.task").last().hover();assert.deepEqual((await metrics()).rows,before.rows);}
// Verify the shared separator itself, not just the row bounding rectangles.
await p.keyboard.press("Tab");
const target=p.locator(".library-shortcuts>.task").nth(1);
await target.focus();
const edges=()=>target.evaluate(e=>{const a=getComputedStyle(e),b=getComputedStyle(e.previousElementSibling);return {top:a.borderTopColor,bottom:a.borderBottomColor,previous:b.borderBottomColor,topRadius:a.borderTopLeftRadius,bottomRadius:a.borderBottomLeftRadius};});
const focusedEdges=await edges();
assert.equal(focusedEdges.top,focusedEdges.bottom);
assert.notEqual(focusedEdges.top,"rgba(0, 0, 0, 0)");
assert.equal(focusedEdges.previous,"rgba(0, 0, 0, 0)");
assert.equal(focusedEdges.topRadius,focusedEdges.bottomRadius);
if(!touch){await target.hover();assert.deepEqual(await edges(),focusedEdges);}
assert(await p.locator("#libraryResourcesHeading").isVisible());await p.locator(".library-shortcuts>.task").first().click();assert.equal(await p.evaluate(()=>learnSection),"encyclopedia");
await p.evaluate(()=>{selectTab("jogar");document.querySelector('[data-m="bot"]').click()});
const compact=await p.evaluate(()=>compactPlayQuery.matches);assert.equal(await p.locator("#setupBack").count(),1);if(compact){assert.equal(await p.locator("#playConfigDialog #playConfig > .setup-head > #setupBack.window-back").count(),1);assert.equal(await p.locator("#playConfig #setupBack").count(),1);}
await p.locator('[data-direct-group="1"][data-direct-option="3"]').click();assert.equal(await p.locator("#setupBack").count(),1);await p.locator("#setupBack").click();assert.equal(await p.evaluate(()=>setup.group),null);if(compact){await p.locator("#setupBack").click();assert.equal(await p.evaluate(()=>setup.mode),null);}else{assert(await p.locator("#setupBack").isHidden());assert.equal(await p.evaluate(()=>setup.mode),"bot");}assert.deepEqual(errors,[]);console.log("PASS",width,height,touch,theme,language);
}finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
