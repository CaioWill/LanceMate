// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const pages=[
 ["Aprender",()=>{selectTab("aprender");openLearn("home")}, ".journeyaside > .task"],
 ["Explorar",()=>{document.querySelector('[data-learn-mode="explore"]').click()}, ".explorelist > .task"],
 ["Analisar",()=>selectTab("analysis"), "#analysisHub .task"],
 ["Mais",()=>selectTab("more"), "#morePage .task"],
 ["Biblioteca",()=>{selectTab("aprender");openLearn("masters")}, ".library-shortcuts > .task"],
 ["Finais",()=>{selectTab("aprender");openLearn("endings")}, ".study-catalog .task"],
 ["Aberturas",()=>{selectTab("aprender");openLearn("openings")}, "#lib button.task"],
 ["Jogar",()=>selectTab("jogar"), "#playSetup .playextra > .task"],
 ["Modalidades",()=>{}, "#playSetup .playrow"]
];
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height,touch] of [[320,640,true],[390,844,true],[844,390,true],[800,1280,true],[1280,800,true],[1440,900,false]])for(const theme of ["dark","light"]){
const c=await b.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});
await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on("pageerror",e=>errors.push(e.message));
try{
await p.goto(url);await p.evaluate(async theme=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();/* dismissal is asynchronous */for(let i=0;i<100&&getComputedStyle(document.querySelector("#appMain")).display==="none";i++)await new Promise(r=>setTimeout(r,50));prefs.appearance=theme;applyPrefs()},theme);
for(const [name,open,selector] of pages){
 if(name==="Modalidades"&&width<760)continue; // independent cards on phones
 await p.mouse.move(0,0);await p.evaluate(open);await p.keyboard.press("Tab");
 const rows=p.locator(selector+":visible");await rows.nth(1).waitFor().catch(()=>{});const count=await rows.count();assert(count>=2,name+" "+count);
 let target=null;
 for(let i=1;i<count;i++){
  const candidate=rows.nth(i);if(await candidate.evaluate(e=>e.previousElementSibling?.matches(".task,.it,.playrow")&&e.previousElementSibling.getClientRects().length&&!e.previousElementSibling.matches(".selected,[aria-pressed=true],[aria-selected=true]")&&!e.matches(".selected,[aria-pressed=true],[aria-selected=true]"))){target=candidate;break}
 }
 assert(target,name+" no adjacent rows");await target.scrollIntoViewIfNeeded();
 await p.evaluate(()=>document.activeElement?.blur());await p.mouse.move(0,0);
 const edges=()=>target.evaluate(e=>{const a=getComputedStyle(e),prev=e.previousElementSibling,b=getComputedStyle(prev),r=e.getBoundingClientRect(),s=prev.getBoundingClientRect();return {top:a.borderTopColor,bottom:a.borderBottomColor,previous:b.borderBottomColor,radii:[a.borderTopLeftRadius,a.borderBottomLeftRadius],size:[r.width,r.height,s.width,s.height],active:e.matches(":focus-visible,:hover")};});
 const before=await edges();await target.focus();const focus=await edges();
 assert(focus.active,name+" missing focus-visible");
 assert.equal(focus.top,focus.bottom,name);assert.notEqual(focus.top,"rgba(0, 0, 0, 0)",name);assert.equal(focus.previous,"rgba(0, 0, 0, 0)",name);assert.deepEqual(focus.radii,["7px","7px"],name);assert.deepEqual(focus.size,before.size,name);
 if(!touch){await p.evaluate(()=>document.activeElement?.blur());await target.hover();const hover=await edges();assert.equal(hover.top,hover.bottom,name);assert.equal(hover.previous,"rgba(0, 0, 0, 0)",name);assert.deepEqual(hover.radii,["7px","7px"],name);await p.mouse.move(0,0);}
 await p.evaluate(()=>document.activeElement?.blur());assert.notEqual((await edges()).previous,"rgba(0, 0, 0, 0)",name+" divider restore");
 console.log("PASS row",width,height,theme,name);
}
assert.deepEqual(errors,[]);
}finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
