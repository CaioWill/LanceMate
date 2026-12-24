// SPDX-License-Identifier: AGPL-3.0-only
// Actual shared renderer and both CSS contexts. All data fictional; no provider calls.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {capacityFixture}=require("./capacity-fixture.cjs");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base="https://capacity.test",root=path.resolve(__dirname,"../app");
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
(async()=>{const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
try{for(const mode of ["desktop","mobile"]){
 const context=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:844}});
 await context.route("**/*",async r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base)return r.abort();
  if(mode==="desktop"){
   if(u.pathname==="/")return r.fulfill({contentType:"text/html; charset=utf-8",body:'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAP-01 — dados simulados</title><link rel="stylesheet" href="/panel.css"><link rel="stylesheet" href="/admin-panel.css"><script src="/capacity-admin.js"></script><main><div id="fixture" class="adm"></div></main></html>'});
   const f=u.pathname==="/panel.css"?path.resolve(__dirname,"../online/admin/panel.css"):["/capacity-admin.js","/admin-panel.css"].includes(u.pathname)?path.join(root,"core",u.pathname):null;
   return f?r.fulfill({contentType:mime[path.extname(f)]+"; charset=utf-8",body:await fs.readFile(f)}):r.fulfill({status:404});
  }
  if(u.pathname==="/raw/online.json")return r.fulfill({status:404});
  const f=path.resolve(root,"."+ (u.pathname==="/"?"/index.html":u.pathname));
  if(!f.startsWith(root+path.sep))return r.fulfill({status:404});
  try{return await r.fulfill({contentType:mime[path.extname(f)]||"application/octet-stream",body:await fs.readFile(f)});}catch{return r.fulfill({status:404});}
 });
 const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
 if(mode==="desktop")await p.goto(base);else{
  await openWorkspace(p,base);
  await p.evaluate(async()=>{await adminLoadScreens();tab="admin";draw();const fixture=document.createElement("div");fixture.id="fixture";fixture.className="adm";$("#mobileAdmin").replaceChildren(fixture);});
 }
 if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
 for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]])for(const theme of ["dark","light"])for(const locale of ["pt-BR","en","es"]){
  await p.setViewportSize({width,height});await p.emulateMedia({colorScheme:theme});
  await p.evaluate(({mode,theme,locale,data})=>{
   document.documentElement.lang=locale;
   if(mode==="mobile"){prefs.appearance=theme;prefs.language=locale;applyPrefs();}
   renderCapacityAdmin(document.getElementById("fixture"),data,{locale,simulated:true,refresh:()=>{},read:()=>{},
    ...(mode==="desktop"?{change:()=>{},measure:()=>{},plan:()=>{}}:{})});
  },{mode,theme,locale,data:capacityFixture()});
  const panel=p.locator("#fixture");
  assert.equal(await panel.locator(".capacity-section[open]").count(),1); // only the unread alerts
  await panel.locator(".capacity-section:not([open])>summary").evaluateAll(nodes=>nodes.forEach(node=>node.click()));
  assert.equal(await panel.locator(".capacity-card").count(),18);
  assert.equal(await panel.locator(".capacity-grid progress").count(),7);
  assert.equal(await panel.locator(".capacity-alert progress").count(),2);
  assert.equal(await panel.locator(".capacity-state[data-availability=unknown]").count(),3);
  assert.equal(await panel.locator(".capacity-grid .capacity-card").nth(4).locator(".capacity-value").first().textContent(),"—");
  assert(await panel.getByText(({ "pt-BR":"O orçamento por jogador refere-se ao servidor; não limita o armazenamento local.",en:"The player budget applies to the server; it does not limit local storage.",es:"El presupuesto por jugador se refiere al servidor; no limita el almacenamiento local."})[locale],{exact:true}).isVisible());

  assert(await panel.getByText(({ "pt-BR":"Dados simulados — não são medições do projeto hospedado.",en:"Simulated data — not hosted-project measurements.",es:"Datos simulados — no son mediciones del proyecto alojado."})[locale],{exact:true}).isVisible());
  if(mode==="desktop")await panel.locator(".capacity-settings > summary").click();
  const geometry=await panel.evaluate(e=>{
   const bounds=e.getBoundingClientRect(), controls=[...e.querySelectorAll("button,input:not([type=checkbox]),select")].filter(n=>n.getClientRects().length);
   return {overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),
    bounds:bounds.left>=-1&&bounds.right<=innerWidth+1,
    controls:controls.every(n=>{const r=n.getBoundingClientRect();return r.height>=44&&r.left>=bounds.left-1&&r.right<=bounds.right+1&&n.scrollWidth<=n.clientWidth+1;})};
  });
  assert(geometry.overflow<=1&&geometry.bounds&&geometry.controls,JSON.stringify({mode,width,height,theme,locale,geometry}));
  if(process.env.LANCE_AXE_SOURCE){
   const violations=await p.evaluate(async()=> (await axe.run({include:[["#fixture"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   assert.deepEqual(violations,[],JSON.stringify({mode,width,height,theme,locale,violations}));console.log("PASS axe",mode,width,height,theme,locale);
  }
  if(process.env.LANCE_CAP_REVIEW_DIR&&locale==="pt-BR"&&[390,800,1280].includes(width)){
   await p.evaluate(()=>scrollTo(0,0));
   await p.screenshot({path:process.env.LANCE_CAP_REVIEW_DIR+"/"+mode+"-"+theme+"-"+width+".png"});
   if(width===390){await panel.locator(".capacity-grid").scrollIntoViewIfNeeded();await p.screenshot({path:process.env.LANCE_CAP_REVIEW_DIR+"/"+mode+"-"+theme+"-resources.png"});}
  }
  console.log("PASS capacity layout",mode,width,height,theme,locale);
 }
 assert.deepEqual(errors,[]);
 }finally{await context.close()}
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
