// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
const c=await b.newContext({viewport:{width,height},serviceWorkers:"block"});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(8000);
try{
 await openWorkspace(p,url);await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;applyPrefs()},{theme,language});
 if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
 // Short text keeps its left edge; what is read at length, the book on the board and the explanations of the settings, has two straight edges.
 // Running text: every visible paragraph with more than a line. A subtitle under a centered title is not running text.
 const edges=async selector=>{const e=p.locator(selector+":visible");await e.first().waitFor();const list=(await e.evaluateAll(nodes=>nodes.filter(e=>e.textContent.trim().length>60&&!e.id&&!e.closest("[role=status],[role=alert],[aria-live]")&&!(getComputedStyle(e).textAlign==="center"&&(e.previousElementSibling?.matches("h1")||e.closest(".learnhead,header")||e.matches(".lede:first-of-type")))).map(e=>{const s=getComputedStyle(e);return {flat:Boolean(document.documentElement.dataset.boardFlat),align:s.textAlign,last:s.textAlignLast,prose:e.matches("#settings :is(.settings-card > p,.settings-subgroup > p,.local-data-group p,.local-data-description,.theme-credits > p),.concept-entry > p"),overflow:e.scrollWidth-e.clientWidth,text:e.textContent.trim().slice(0,40)}})));
  const bad=list.find(m=>!((m.prose?m.align==="justify"&&m.last==="start":m.flat||width<=600||selector!=="#msg .bb"?m.align==="start":m.align==="justify"&&m.last==="start")&&m.overflow<=1));assert(!bad,selector+JSON.stringify(bad));};
 const check=async()=>{const v=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,wrong:[...document.querySelectorAll("#appMain button,#appNav button,#appMain h1,#appMain h2,#appMain [role=status],#appMain td,#appMain th")].filter(e=>e.getClientRects().length&&getComputedStyle(e).textAlign==="justify"&&!e.closest(".reading-prose")).map(e=>e.id||e.className)}));assert(v.overflow<=1&&!v.wrong.length,JSON.stringify(v));};
 const open=async(section)=>p.evaluate(section=>{selectTab("aprender");openLearn(section)},section);
 await open("home");await edges(".startband p");await check();
 await open("curriculum");await p.evaluate(()=>document.querySelectorAll("details.curriculum-unit").forEach(unit=>{unit.open=true;}));await edges(".curriculum-unit > p");await check();
 await open("training");await edges("#learnMenu p");await check();
 await open("notebook");await edges("#learnMenu .lede");await check();
 await open("encyclopedia");await edges("#learnMenu p");await check();
 await open("openings");await edges("#lib p");await check();
 await open("masters");await p.locator("[data-master]:visible").first().click();await edges("#msg .bb");await check();
 // B35: the four playback controls must fit inside the reader, also with enlarged text.
 for(const size of ["normal","extra"]){
  await p.evaluate(size=>{prefs.textSize=size;applyPrefs();draw()},size);
  const m=await p.locator("#bookFocusSteps .master-controls").evaluate(e=>{
   const g=e.getBoundingClientRect(),buttons=[...e.querySelectorAll("button")].map(n=>{const r=n.getBoundingClientRect();return {step:n.dataset.step,width:r.width,height:r.height,left:r.left,right:r.right,y:r.y,overflow:n.scrollWidth-n.clientWidth}}),main=document.querySelector("#appMain");
   return {buttons,paired:e.classList.contains("book-controls-paired"),fit:buttons.every(b=>b.left>=g.left-1&&b.right<=g.right+1&&b.height>=44&&b.width>=44&&b.overflow<=1),main:main.scrollWidth-main.clientWidth};
  });
  const by=Object.fromEntries(m.buttons.map(b=>[b.step,b]));
  assert(m.buttons.length===4&&m.fit&&m.main<=1&&Math.abs(by.back.width-by.next.width)<=1&&Math.abs(by.back.height-by.next.height)<=1,JSON.stringify(m));
  assert.deepEqual(m.buttons.map(b=>b.step),m.paired?["back","next","start","end"]:["start","back","next","end"]);
  assert(Math.abs(by.back.y-by.next.y)<=1&&Math.abs(by.start.y-by.end.y)<=1&&(!m.paired||by.start.y>=by.back.y+by.back.height+7),JSON.stringify(m));
 }
 await p.evaluate(()=>{prefs.textSize="normal";applyPrefs();draw()});

 for(const id of ["settingsLook","settingsPlay","settingsNotify","settingsAccount"]){await p.evaluate(id=>settingsPages.open(id),id);await edges("#appMain .settings-card p");await check();}
 await p.evaluate(async()=>{await addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv:["e4","e5"]});selectTab("hist");});await p.locator("#historyFilterStatus").waitFor();const layout=await p.locator("#hl .history-overview").evaluate(e=>{const [a,b]=[...e.children].map(n=>n.getBoundingClientRect());return {stack:b.top>=a.bottom&&Math.abs(a.width-b.width)<=1,full:Math.abs(a.width-e.clientWidth)<=1}});assert(layout.stack&&layout.full,JSON.stringify(layout));await check();
 if(process.env.LANCE_AXE_SOURCE){const v=await p.evaluate(async()=>(await axe.run({include:[["#hl"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>v.id));assert.deepEqual(v,[]);console.log("PASS axe",width,height,theme,language);}
 await p.evaluate(()=>selectTab("jogar"));await p.locator("#openPhysicalClock").click();await p.locator("#physicalClockSetup button[type=submit]").click();assert.notEqual(await p.locator("#physicalClockStatus").evaluate(e=>getComputedStyle(e).textAlign),"justify");await p.locator("#physicalClockClose").click();
 assert.deepEqual(errors,[]);console.log("PASS reading",width,height,theme,language);
}finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
