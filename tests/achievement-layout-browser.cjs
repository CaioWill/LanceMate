// SPDX-License-Identifier: AGPL-3.0-only
// B35.3: same 7-state, 36-combination axe coverage, updated for account recognition.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {recognitionRoutes,signRecognition,openRecognition,seedRecognitionPresentation}=require("./recognition-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
 const c=await b.newContext({viewport:{width,height},serviceWorkers:"block"});await recognitionRoutes(c,url);
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(15000);
 try{
 await openWorkspace(p,url);await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab("achievements")},{theme,language});
 const panel=p.locator("#achievementsPage"),card=id=>panel.locator('[data-achievement="'+id+'"]');
 if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
 const check=async state=>{
  await p.waitForFunction(()=>[...document.querySelectorAll("#achievementsPage img")].every(i=>i.complete&&i.naturalWidth));
  const m=await panel.evaluate(e=>{
   const r=n=>n.getBoundingClientRect(),groups=[...e.querySelectorAll(".achievement-segments,.achievement-grid")],cards=[...e.querySelectorAll(".achievement-card")];
   return {overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),short:[...e.querySelectorAll("button")].filter(n=>n.getClientRects().length).filter(n=>r(n).height<43||n.scrollWidth>n.clientWidth+1).map(n=>n.textContent),
    equal:groups.every(g=>{const rs=[...g.children].map(r);return rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<1);return row.length===1||row.every(y=>Math.abs(y.width-x.width)<=1&&Math.abs(y.height-x.height)<=1)})}),
    art:cards.every(n=>{const i=n.querySelector("img");return i.complete&&i.naturalWidth>0&&r(i).width===64&&r(i).height===64;}),
    bars:cards.every(n=>{const g=n.querySelector(".achievement-card-progress");if(!g)return Boolean(n.querySelector(".recognition-future"))&&!n.querySelector("progress");const bar=g.querySelector("progress");return Math.abs(r(bar).width-g.clientWidth)<=1&&Math.abs(r(g).width-(n.clientWidth-parseFloat(getComputedStyle(n).paddingLeft)-parseFloat(getComputedStyle(n).paddingRight)))<=1;}),
    prose:cards.every(n=>getComputedStyle(n.querySelector(".achievement-criterion")).textAlign==="start"),count:cards.length};
  });
  assert(m.overflow<=1&&!m.short.length&&m.equal&&m.art&&m.bars&&m.prose,JSON.stringify({state,m}));
  if(process.env.LANCE_AXE_SOURCE){const v=await p.evaluate(async()=>(await axe.run({include:[["#achievementsPage"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));assert.deepEqual(v,[],state+JSON.stringify(v));console.log("PASS axe",width,height,theme,language,state);}
 };
 await panel.locator("#recognitionCatalog").waitFor();assert.equal(await panel.locator(".achievement-card").count(),47);await check("visitor");
 await signRecognition(p,"a");await openRecognition(p);
 assert.equal(await panel.locator(".achievement-card").count(),47);assert.equal(await panel.locator(".achievement-hero progress").getAttribute("value"),"0");assert.equal(await panel.locator(".achievement-card progress").count(),42);await check("empty");
 // Presentation fixtures only: actual source/identity verified by achievements-browser and gate A.
 await seedRecognitionPresentation(p,2);await openRecognition(p);assert.equal(await panel.locator(".achievement-hero progress").getAttribute("value"),"2");await check("mixed");
 const picks=await panel.evaluate(e=>{const r=n=>n.getBoundingClientRect(),[a,b]=[...e.querySelectorAll(".achievement-pick select")],first=e.querySelector(".achievement-card");
  // The longest choice of each list, measured with the letters of the field: no word may be cut.
  const fits=n=>{const s=getComputedStyle(n),c=document.createElement("canvas").getContext("2d");c.font=s.fontWeight+" "+s.fontSize+" "+s.fontFamily;return Math.max(...[...n.options].map(o=>c.measureText(o.text).width))<=n.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);};
  return {order:[...a.options].map(o=>o.value),side:Math.abs(r(a).top-r(b).top)<=1&&Math.abs(r(a).width-r(b).width)<=1&&r(b).left>r(a).right,tall:r(a).height>=44&&r(b).height>=44,fits:fits(a)&&fits(b),names:[a,b].every(n=>n.labels.length===1),after:r(first).top-r(a).top,clear:e.querySelector(".achievement-picked").hidden};});
 assert.deepEqual(picks.order,["all","participation","learning","competition","community","english"]);assert(picks.side&&picks.tall&&picks.fits&&picks.names&&picks.clear&&picks.after<130,JSON.stringify(picks));
 await panel.locator("#achievementState").selectOption("progress");assert.equal(await panel.locator(".achievement-card").count(),2);assert(await card("platina-lancemate").isVisible());assert(await card("veterano").isVisible());assert(await panel.locator("#achievementState").evaluate(e=>e===document.activeElement));await check("progress");
 await panel.locator("#achievementState").selectOption("earned");assert.equal(await panel.locator(".achievement-card").count(),2);await check("earned");
 await panel.locator("#achievementState").selectOption("future");assert.equal(await panel.locator(".achievement-card").count(),5);assert.equal(await panel.locator(".achievement-card progress").count(),0);await check("future");
 // No-results state retained in the new policy.
 await panel.locator("#achievementState").selectOption("earned");await panel.locator("#achievementCategory").selectOption("community");assert.equal(await panel.locator(".achievement-card").count(),0);
 await panel.locator("#achievementClear").click();assert.deepEqual(await panel.evaluate(()=>[achievementCategory,achievementFilter]),["all","all"]);await panel.locator("#achievementState").selectOption("open");assert.equal(await panel.locator(".achievement-card").count(),40);
 await panel.locator("#achievementState").selectOption("all");
 // Every possible legitimate award-count presentation, including the maximum 4.
 for(let n=0;n<=4;n++){
  await seedRecognitionPresentation(p,n);await openRecognition(p);
  await p.waitForFunction(()=>[...document.querySelectorAll("#achievementsPage img")].every(i=>i.complete&&i.naturalWidth));
  const layout=await panel.evaluate(e=>{const strip=e.querySelector(".achievement-hero-badges"),copy=e.querySelector(".achievement-hero-copy"),r=n=>n.getBoundingClientRect();if(!strip)return {count:0,valid:true};const b=r(strip),slots=[...strip.children],rs=slots.map(r);
   return {count:slots.length,valid:b.top>=r(copy).bottom&&Math.abs(b.width-r(copy).width)<=1&&strip.scrollWidth<=strip.clientWidth+1&&rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<=1);return Math.abs(row[0].left-b.left)<=1&&Math.abs(row.at(-1).right-b.right)<=1&&row.every(y=>Math.abs(y.width-x.width)<=1);})&&slots.every(s=>{const z=r(s),i=r(s.querySelector("img"));return i.width===56&&i.height===56&&Math.abs((i.left+i.right-z.left-z.right)/2)<=1;})};});
  assert.equal(layout.count,n);assert(layout.valid,JSON.stringify({n,width,layout}));console.log("PASS medals",width,height,theme,language,n);
 }
 await panel.locator("#recognitionCollection").click();assert.equal(await panel.locator("[data-recognition-showcase]").count(),4);
 await p.evaluate(()=>{prefs.textSize="extra";applyPrefs()});await check("collection-extra");
 if(process.env.EVIDENCE&&language==="pt-BR"&&[320,1280].includes(width))await p.screenshot({path:process.env.EVIDENCE+"/collection-"+width+"-"+theme+".png"});
 await p.locator("#achievementsBack").click();assert.equal(await p.evaluate(()=>tab),"profile");assert.deepEqual(errors,[]);console.log("PASS achievements",width,height,theme,language);
 }finally{await c.close()}
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
