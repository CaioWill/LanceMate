// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {sections}=require("./settings-geometry.cjs");
async function verifyAppearanceLayout(p,{url,width,height,theme,language,errors=[],axeSource}){
 await openWorkspace(p,url);await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;prefs.board="grafite";prefs.pieces="chessnut";prefs.palette="oceano";prefs.botName="Fixture Maia";prefs.premove="on";savePrefs();applyPrefs();selectTab("config")},{theme,language});
 const area=p.locator(".appearance-card"),sel=key=>area.locator('[data-pref="'+key+'"]');
 const check=async()=>{await p.waitForFunction(()=>[...document.querySelectorAll(".appearance-card img")].every(i=>i.complete&&i.naturalWidth>0));const m=await area.evaluate(e=>{const r=n=>n.getBoundingClientRect(),board=e.querySelector("#appearanceFullBoard"),br=r(board),groups=[...e.querySelectorAll(".appearance-gallery")].filter(g=>g.getClientRects().length);return{overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),board:Math.abs(br.width-br.height)<=1&&board.children.length===64&&[...board.children].every(n=>Math.abs(r(n).width-r(n).height)<=1),pieces:board.querySelectorAll(".pc").length,buttons:groups.every(g=>{const rs=[...g.children].map(r);return (g.closest(".unified-themes")?g.closest(".unified-themes").querySelectorAll('[aria-pressed=true]').length===1:g.querySelectorAll('[aria-pressed=true]').length===1)&&rs.every(x=>x.height>=44&&rs.filter(y=>Math.abs(y.top-x.top)<1).every(y=>Math.abs(x.width-y.width)<=1&&Math.abs(x.height-y.height)<=1));}),images:[...e.querySelectorAll("img")].filter(i=>i.getClientRects().length).every(i=>i.naturalWidth>0&&r(i).width>0&&r(i).width<=r(i.parentElement).width+1)};});assert(m.overflow<=1&&m.board&&m.pieces===32&&m.buttons&&m.images,JSON.stringify(m));};
 if(axeSource)await p.addScriptTag({path:axeSource});
 const axe=async(scope,state)=>{if(!axeSource)return;const v=await p.evaluate(async scope=>(await axe.run({include:[[scope]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),scope);assert.deepEqual(v,[],state+JSON.stringify(v));console.log("PASS axe",width,height,theme,language,state);};
 const dialog=p.locator("#appearanceChoiceDialog");
 const picker=key=>area.locator('[data-appearance-open="'+key+'"]');
 const choose=async(key,value)=>{await picker(key).click();await dialog.locator('[data-appearance-value="'+value+'"]').click();if(key==="palette")await dialog.locator("#seasonalUse").click();assert(!await dialog.isVisible());assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem("lcPrefs"))[k],key),value);};
 const index=await p.locator(".settings-index").evaluate(e=>{const r=n=>n.getBoundingClientRect(),b=r(e),rs=[...e.children].map(r);return{count:rs.length,equalHeight:rs.every(x=>Math.abs(x.height-rs[0].height)<=1),full:rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<1);return Math.abs(row[0].left-b.left)<=1&&Math.abs(row.at(-1).right-b.right)<=1&&row.every(y=>Math.abs(x.width-y.width)<=1&&Math.abs(x.height-y.height)<=1)&&x.height>=44;}),overflow:e.scrollWidth-e.clientWidth};});
 assert.deepEqual(await p.locator(".settings-index [data-settings-target]").evaluateAll(nodes=>nodes.map(n=>n.dataset.settingsTarget)),sections);
 assert(index.count===sections.length&&index.equalHeight&&index.full&&index.overflow<=1,JSON.stringify(index));
 assert.equal(await area.locator("[data-appearance-open]").count(),3);
 assert.equal(await area.locator('select[data-pref]:not([data-pref="appearance"],[data-pref="navStyle"])').count(),0);
 assert.equal(await area.locator(".appearance-gallery:visible").count(),0);
 await check();await axe(".appearance-card","initial");
 for(const key of ["palette","board","pieces"]){
  await picker(key).click();
  const values=await dialog.locator("[data-appearance-value]").evaluateAll(ns=>ns.map(n=>n.dataset.appearanceValue));
  assert.equal(values.length,{palette:11,board:11,pieces:6}[key]);
  await check();await axe("#appearanceChoiceDialog",key);
  const before=await p.evaluate(()=>JSON.parse(localStorage.getItem("lcPrefs")));
  await p.locator("#appearanceChoiceBack").click();
  await p.waitForFunction(key=>document.activeElement?.dataset.appearanceOpen===key,key);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("lcPrefs"))),before);
  // Achievement cosmetics stay disabled for a visitor.
  const locked=await dialog.locator("[data-appearance-value]:disabled").evaluateAll(ns=>ns.map(n=>n.dataset.appearanceValue));
  assert.deepEqual(locked,{palette:[],board:["lm-crepusculo","lm-pinho"],pieces:["geometrico"]}[key]);
  for(const value of key==="palette"?values.slice(0,5):values.filter(v=>!locked.includes(v))){await choose(key,value);await picker(key).click();assert.equal(await dialog.locator('[aria-pressed=true]').getAttribute("data-appearance-value"),value);await p.evaluate(()=>window.lanceNativeBack());assert(!await dialog.isVisible());}
 }
 for(const mode of ["light","dark","auto",theme]){await sel("appearance").selectOption(mode);assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),mode==="auto"?theme:mode);}
 await choose("pieces","cburnett");await choose("board","lm-azul");await choose("palette","cobre");await check();await axe(".appearance-card","changed");
 const before=await p.evaluate(()=>JSON.parse(localStorage.getItem("lcPrefs")));
 await area.locator("#appearanceReset").click();await axe("#appearanceResetDialog","reset-dialog");await p.locator("#appearanceResetCancel").click();assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("lcPrefs"))),before);
 await p.reload();await p.evaluate(async()=>{await historyReady;selectTab("config")});assert.deepEqual(await p.evaluate(()=>[prefs.pieces,prefs.board,prefs.palette]),["cburnett","lm-azul","cobre"]);
 await area.locator("#appearanceReset").click();await p.locator("#appearanceResetConfirm").click();const after=await p.evaluate(()=>({saved:JSON.parse(localStorage.getItem("lcPrefs")),defaults:DEFAULT_PREFS,keys:APPEARANCE_KEYS}));for(const key of Object.keys(before))assert.equal(after.saved[key],after.keys.includes(key)?after.defaults[key]:before[key],key);
 await check();await p.locator('[data-pref="textSize"]').selectOption("extra");await check();await p.locator("#settingsProfile").click();assert.equal(await p.evaluate(()=>tab),"profile");assert.deepEqual(errors,[]);console.log("PASS appearance",width,height,theme,language);
}
module.exports={verifyAppearanceLayout};

if(require.main===module){
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,chromiumSandbox:true});try{
for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
 const c=await b.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:"block"});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(8000);
 try{
 await verifyAppearanceLayout(p,{url,width,height,theme,language,errors,axeSource:process.env.LANCE_AXE_SOURCE});
 }finally{await c.close()}
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
}
