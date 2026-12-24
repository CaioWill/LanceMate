// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {openWorkspace,openSettingsSection}=require("./navigation-helpers.cjs");
const {sections}=require("./settings-geometry.cjs");
async function verifySettingsLayout(p,{url,width,height,theme,language,errors=[],axeSource}){
 await openWorkspace(p,url);await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab("config")},{theme,language});
 const at=id=>openSettingsSection(p,id);
 if(axeSource)await p.addScriptTag({path:axeSource});
 for(const mode of ["bot","fixed","online"]){
 await at("settingsPlay");await p.locator('[data-pref="quickMode"]').selectOption(mode);
 assert.equal(await p.locator("#quickBotRow").isVisible(),mode==="fixed");assert.equal(await p.locator("#quickTimeRow").isVisible(),mode!=="online");
 await at("settingsHelp");
 // The copy actions belong to an explicitly opened preview.
 assert(await p.locator("#settingsTech").isHidden());
 await p.locator("#settingsTechPreview").click();
 assert(await p.locator("#settingsTech").isVisible());
 assert.equal(await p.locator("#settingsTechPreview").getAttribute("aria-expanded"),"true");
 // Each subject has its own screen: the same measures in each one, and the counts of all of them together.
 const m={count:0,iconCount:0};
 for(const id of sections){await at(id);if(id==="settingsHelp"&&await p.locator("#settingsTech").isHidden())await p.locator("#settingsTechPreview").click();
 const part=await p.evaluate(()=>{const r=n=>n.getBoundingClientRect(),panel=document.querySelector("#settings"),visible=n=>n.getClientRects().length>0;
 const grids=[...panel.querySelectorAll(".settings-action-grid")].filter(visible),dividers=[...panel.querySelectorAll(".settings-preferences:not(.notify-settings,.layout-settings) > label + label,.settings-subgroup + .settings-subgroup,.settings-preferences:not(.notify-settings,.layout-settings) > div:not([hidden])")].filter(visible);
 return {overflow:Math.max(document.documentElement.scrollWidth-innerWidth,panel.scrollWidth-panel.clientWidth),
 groups:grids.every(g=>{const b=r(g),rs=[...g.children].map(r);return rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<1);return Math.abs(row[0].left-b.left)<=1&&Math.abs(row.at(-1).right-b.right)<=1&&row.every(y=>Math.abs(y.width-x.width)<=1&&Math.abs(y.height-x.height)<=1)&&x.height>=44;});}),
 dividers:dividers.every(e=>{const s=getComputedStyle(e,"::before"),w=parseFloat(s.width);return s.content!=="none"&&parseFloat(s.borderTopWidth)===1&&Math.abs(w-r(e).width*.9)<=3&&Math.abs(parseFloat(s.left)-r(e).width*.05)<=3&&Math.abs(parseFloat(s.right)-r(e).width*.05)<=3;}),
 icons:[...panel.querySelectorAll(".settings-label-copy")].filter(visible).every(e=>{const i=e.querySelector("svg"),t=e.lastElementChild,label=e.closest("label"),c=label.querySelector("input,select"),a=r(i),b=r(t),d=r(c),l=r(label);return a.width===18&&a.height===18&&getComputedStyle(i).position==="static"&&i.getAttribute("aria-hidden")==="true"&&i.getAttribute("focusable")==="false"&&i.children.length>0&&b.left-a.right>=7&&b.right<=l.right+1&&t.scrollWidth<=t.clientWidth+1&&((d.left>=b.right-1)||(d.top>=b.bottom-1));}),
 iconCount:[...panel.querySelectorAll(".settings-label-copy")].filter(visible).length,
 appearance:[...panel.querySelectorAll(".appearance-section")].filter(visible).every(e=>parseFloat(getComputedStyle(e).borderTopWidth)===0)&&[...panel.querySelectorAll(".appearance-picker:not(.voice-line)")].filter(visible).every(e=>{const s=getComputedStyle(e,"::before");return (s.content==="none"||s.content==="normal")&&parseFloat(getComputedStyle(e).borderTopWidth)>0;})&&[...panel.querySelectorAll(".appearance-pickers > .appearance-picker + .appearance-picker,.appearance-section > label + .appearance-picker")].filter(visible).every(e=>r(e).top-r(e.previousElementSibling).bottom>=7), count:dividers.length,hidden:[...panel.querySelectorAll(".settings-preferences > div[hidden]")].every(e=>!visible(e)),controls:[...panel.querySelectorAll(".settings-action")].filter(visible).every(e=>r(e).height>=44&&parseFloat(getComputedStyle(e).borderTopWidth)>0&&e.scrollWidth<=e.clientWidth+1)};
 });assert(part.overflow<=1&&part.groups&&part.dividers&&part.icons&&part.appearance&&part.hidden&&part.controls,id+JSON.stringify(part));m.count+=part.count;m.iconCount+=part.iconCount;
 // The mode of the quick game only changes the subject "Jogo": the others are looked at once.
 if(axeSource&&(mode==="fixed"||id==="settingsPlay")){const v=await p.evaluate(async()=>(await axe.run({include:[["#settings"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));assert.deepEqual(v,[],JSON.stringify(v));console.log("PASS axe",width,height,theme,language,mode,id);}}
 assert(m.iconCount===(mode==="fixed"?17:mode==="bot"?16:15)+(width<1100?4:3)&&m.count===(mode==="fixed"?7:mode==="bot"?6:5)+(width<1100?3:2),JSON.stringify(m));
 await p.locator("#settingsTechClose").click();
 assert(await p.locator("#settingsTech").isHidden());
 assert.equal(await p.locator("#settingsTechText").inputValue(),"");
 assert(await p.locator("#settingsTechPreview").evaluate(n=>document.activeElement===n));
 }
 for(const id of ["quickPlayReset","settings [data-entry-open=new]","settingsOpenAccount","backupExport","backupOpen","pgnOpen","settingsTechPreview","settingsHelpOpen"]){
 await at({quickPlayReset:"settingsPlay",settingsTechPreview:"settingsHelp",settingsHelpOpen:"settingsHelp"}[id]||"settingsAccount");const btn=p.locator("#"+id);await btn.scrollIntoViewIfNeeded();await p.mouse.move(0,0);
 const before=await btn.evaluate(e=>getComputedStyle(e).backgroundColor);
 await btn.hover();const after=await btn.evaluate(e=>({background:getComputedStyle(e).backgroundColor,cursor:getComputedStyle(e).cursor}));
 assert.notEqual(after.background,before,id);assert.equal(after.cursor,"pointer",id);
 await p.mouse.move(0,0);await btn.focus();await p.keyboard.press("Tab");await p.keyboard.press("Shift+Tab");
 assert(await btn.evaluate(e=>e.matches(":focus-visible")&&getComputedStyle(e).outlineStyle!=="none"),id);
 }
 // Revisão 30.1: only the external headings receive the same inset.
 // On a phone that name is the title of the screen, so it is not repeated inside.
 for(const id of sections){
  await at(id);
  const h=await p.locator("#"+id).evaluate(e=>{if(!e.checkVisibility())return null;const card=e.parentElement.querySelector(".settings-card"),r=e.getBoundingClientRect(),c=card.getBoundingClientRect(),s=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);const text=range.getBoundingClientRect();return {inset:text.left-c.left,padding:parseFloat(s.paddingInlineStart),right:text.right<=r.right-13,overflow:e.scrollWidth<=e.clientWidth+1};});
  if(width<850){assert.equal(h,null,id);assert.equal(await p.locator("#ttl").textContent(),await p.locator("#"+id).textContent());}
  else assert(Math.abs(h.inset-14)<=1&&h.padding===14&&h.right&&h.overflow,id+JSON.stringify(h));
 }
 console.log("PASS headings",width,height,theme,language);
 // BLOCO 30: verify real file entry points, accessible confirmation and non-destructive cancellation.
 await at("settingsAccount");
 const data=p.locator(".local-data-card"), groups=data.locator(".local-data-group");
 assert.equal(await groups.count(),2);
 assert.equal(await groups.nth(0).locator("button").count(),2);
 assert.equal(await groups.nth(1).locator("button").count(),1);
 assert.equal(await p.locator("#syncRecoveryCard").isVisible(),false);
 assert.equal(await p.locator("#androidUpdates").count(),0);
 const backup={name:"layout.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({app:"Lance Certo",format:1,values:{lch:[]}}))};
 const original=await p.evaluate(async()=>({history:(await savedHistory()).entries,settings:localStorage.getItem("lcPrefs")}));
 const openRestore=async()=>{await p.locator("#backupOpen").click();await p.locator("#localImport").setInputFiles(backup);await p.locator("#localRestoreDialog").waitFor();};
 await openRestore();
 const modal=p.locator("#localRestoreDialog");
 const titles={"pt-BR":"Restaurar backup?",en:"Restore backup?",es:"¿Restaurar copia de seguridad?"};
 assert.equal(await modal.locator("h2").textContent(),titles[language]);
 assert.equal(await modal.locator("button[value=cancel]").evaluate(e=>document.activeElement===e),true);
 const geometry=await modal.evaluate(e=>{const r=n=>n.getBoundingClientRect(),b=r(e),g=e.querySelector("form"),a=r(g.children[0]),c=r(g.children[1]);return b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1&&Math.abs(a.width-c.width)<=1&&Math.abs(a.height-c.height)<=1&&a.height>=44&&(a.right<=c.left||a.bottom<=c.top);});
 assert(geometry,"Restore dialog geometry");
 if(axeSource){const v=await p.evaluate(async()=>(await axe.run({include:[["#localRestoreDialog"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));assert.deepEqual(v,[]);console.log("PASS axe restore",width,height,theme,language);}
 await modal.locator("button[value=cancel]").click();await modal.waitFor({state:"detached"});
 assert(await p.locator("#backupOpen").evaluate(e=>document.activeElement===e));
 await openRestore();await p.keyboard.press("Escape");await modal.waitFor({state:"detached"});
 assert(await p.locator("#backupOpen").evaluate(e=>document.activeElement===e));
 await openRestore();assert(await p.evaluate(()=>window.lanceNativeBack()));await modal.waitFor({state:"detached"});
 assert.deepEqual(await p.evaluate(async()=>({history:(await savedHistory()).entries,settings:localStorage.getItem("lcPrefs")})),original);
 console.log("PASS local data",width,height,theme,language);
 await at("settingsPlay");await p.locator("#quickPlayPosition").selectOption("0,0");await p.locator("#quickPlayReset").click();assert.equal(await p.locator("#quickPlayPosition").inputValue(),"1,1");
 await at("settingsAccount");await p.locator("#appProfile").click();assert.equal(await p.evaluate(()=>tab),"profile");assert.deepEqual(errors,[]);
 console.log("PASS settings",width,height,theme,language);
}
module.exports={verifySettingsLayout};

if(require.main===module){
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,chromiumSandbox:true});try{
const looks=[[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]].flatMap(size=>["dark","light"].flatMap(theme=>["pt-BR","en","es"].map(language=>[...size,theme,language])));
await Promise.all([0,1,2].map(async lane=>{for(const [index,[width,height,theme,language]] of looks.entries()){if(index%3!==lane)continue;
 const c=await b.newContext({viewport:{width,height},serviceWorkers:"block"});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
 await c.route("**/raw/online.json",route=>route.fulfill({json:{url:"https://fixture.supabase.co",publishableKey:"sb_publishable_test_only_0000000000000"}}));
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(12000);
 try{
 await verifySettingsLayout(p,{url,width,height,theme,language,errors,axeSource:process.env.LANCE_AXE_SOURCE});
 }finally{await c.close()}
}}));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
}
