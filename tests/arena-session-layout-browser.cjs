// SPDX-License-Identifier: AGPL-3.0-only
const assert=require('node:assert/strict');
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||'playwright');
const {acceptQuestions}=require('./navigation-helpers.cjs');
const url=process.env.LANCE_TEST_URL||'http://127.0.0.1:3780/',origin=new URL(url).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox']});try{
for(const [width,height] of [[320,640],[390,820],[844,390],[800,1000],[1080,690],[1280,850]])for(const theme of ['dark','light'])for(const language of ['pt-BR','en','es']){
const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',colorScheme:theme});
await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await acceptQuestions(p);
try{
await p.goto(url);await p.evaluate(async({theme,language})=>{await historyReady;document.querySelector('#welcomeOffline')?.click();document.querySelector('#welcomeSkip')?.click();prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab('arena')},{theme,language});
const choose=(id,val)=>p.locator('#'+id).selectOption(val);
await choose('arenaCount','3');await choose('arenaColors','w');await choose('arenaTime','5+3');
await p.locator('#arenaCustom summary').click();await choose('arenaBoardTime1','0');await choose('arenaBoardRating2','1400');
const before=await p.evaluate(()=>JSON.stringify(RT));await p.locator('#arenaStart').click();
const geometry=async()=>{const m=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),visible=e=>e.getClientRects().length>0,main=document.querySelector('#appMain'),group=document.querySelector('.arena-session-actions'),gr=r(group),rs=[...group.querySelectorAll('button')].filter(visible).map(r),min=21*parseFloat(getComputedStyle(document.documentElement).fontSize);
return {overflow:document.documentElement.scrollWidth-innerWidth,main:main.scrollWidth-main.clientWidth,board:[...document.querySelectorAll('#board,.arena-mini')].map(e=>{const t=r(e);return [t.width,t.height]}),bad:[...document.querySelectorAll('#arenaControls button,#arenaBoards button,#arenaBoards summary')].filter(visible).filter(e=>r(e).height<43||e.scrollWidth-e.clientWidth>2).map(e=>[e.id,e.textContent,r(e).height,e.scrollWidth-e.clientWidth]),symmetry:rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<2);return row.length===1?Math.abs(x.width-gr.width)<=2:gr.width>=min-1&&row.length===2&&Math.abs(row[0].width-row[1].width)<=2&&Math.abs(row[0].height-row[1].height)<=2;})};});assert(m.overflow<=1&&m.main<=1&&m.symmetry&&!m.bad.length&&m.board.every(([w,h])=>w>0&&Math.abs(w-h)<=1),JSON.stringify(m));};
await geometry();
const headerGeometry=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),h=r(document.querySelector("#competitionHeading")),b=r(document.querySelector("#competitionBack")),selects=[...document.querySelectorAll(".arena-session-filters select")].map(r),summary=r(document.querySelector(".arena-session-filters summary"));return {header:b.right<=h.right+1&&b.left>=h.left-1,aligned:innerWidth<=700||document.documentElement.dataset.boardFlat&&selects.length===2&&selects.every(s=>s.height>=44&&s.right<=innerWidth)&&summary.height>=44||selects.every(s=>Math.abs(s.top-summary.top)<=3&&Math.abs(s.bottom-summary.bottom)<=3)&&summary.left>=selects.at(-1).right,board:(()=>{const a=r(document.querySelector("#board")),b=r(document.querySelector("#sidePanel"));return Math.min(a.right,b.right)-Math.max(a.left,b.left)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<=1;})()}});assert(headerGeometry.header&&headerGeometry.aligned&&headerGeometry.board,JSON.stringify(headerGeometry));
assert.equal(await p.locator('.arena-mini').count(),3);
assert.equal(await p.locator('.arena-card.selected [data-arena-index]').getAttribute('aria-pressed'),'true');
assert(await p.locator('#arenaClock0 [data-clock-side=w]').evaluate(e=>e.classList.contains('running')));
await p.locator('[data-arena-index="1"]').click();assert.equal(await p.locator('#arenaActiveClock').getAttribute('data-arena-clock'),'1');assert(await p.locator('#arenaActiveClock .arena-untimed').isVisible());assert(await p.locator('#arenaActiveClock .arena-clock-pair').isHidden());
await p.locator('[data-arena-index="2"]').click();assert.equal(await p.locator('#arenaActiveClock').getAttribute('data-arena-clock'),'2');assert(await p.locator('#arenaActiveClock .arena-clock-pair').isVisible());assert.equal(await p.locator('.arena-card.selected [data-arena-index]').getAttribute('data-arena-index'),'2');
await p.locator('.arena-session-filters summary').click();await p.evaluate(()=>arenaControls());assert(await p.locator('.arena-session-filters details').evaluate(e=>e.open));assert(await p.locator('.arena-session-filters summary').evaluate(e=>e===document.activeElement));
await p.locator('#arenaPauseBack').click();assert.equal(await p.evaluate(()=>tab),'jogar');const frozen=await p.evaluate(()=>arena.session.boards.map(b=>[b.anchor,arenaClock(b),b.chess.fen()]));
assert(frozen.every(([anchor])=>anchor===null));await p.waitForTimeout(100);assert.deepEqual(await p.evaluate(()=>arena.session.boards.map(b=>[b.anchor,arenaClock(b),b.chess.fen()])),frozen);
await p.locator('#playOpenArena').click();assert.equal(await p.evaluate(()=>arena.selected),2);assert(await p.evaluate(()=>arena.session.boards.every(b=>b.anchor!==null)));assert.equal(await p.evaluate(()=>JSON.stringify(RT)),before);
await p.evaluate(()=>{prefs.textSize='extra';applyPrefs();arenaDraw()});await geometry();
await p.evaluate(()=>{const s=arena.session;for(const b of s.boards){b.chess.load('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');arenaMoveOn(b,b.chess.moves({verbose:true}).find(m=>m.san.endsWith('#')))}arenaDraw()});assert.equal(await p.locator('#arenaFinalReport li').count(),3);assert(await p.locator('#arenaPauseBack').isHidden());assert.equal(await p.evaluate(()=>JSON.stringify(RT)),before);await geometry();
await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#arenaStop').click();await p.waitForFunction(()=>!arena.session);assert.equal(await p.locator('#arenaSavedReport li').count(),3);assert(await p.locator('#arenaSavedReport h2').evaluate(e=>e===document.activeElement));assert.deepEqual(errors,[]);console.log('PASS',width,height,theme,language);
}catch(e){console.log('FAIL',width,height,theme,language,e.message);if(process.env.EVIDENCE)await p.screenshot({path:process.env.EVIDENCE+'/falha-'+width+'-'+theme+'-'+language+'.png'}).catch(()=>{});process.exitCode=1;}finally{await ctx.close()}
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
