// SPDX-License-Identifier: AGPL-3.0-only
const assert=require('node:assert/strict');
const {checkRoomAction}=require('./room-action-contrast.cjs');
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||'playwright');
const url=process.env.LANCE_TEST_URL||'http://127.0.0.1:3780/',origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox']});try{
for(const [width,height] of [[320,640],[390,820],[844,390],[800,1000],[1080,690],[1280,850]])for(const theme of ['dark','light'])for(const language of ['pt-BR','en','es']){
const c=await b.newContext({viewport:{width,height},serviceWorkers:'block',colorScheme:theme});await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
await p.goto(url);await p.evaluate(async({theme,language})=>{await historyReady;document.querySelector('#welcomeOffline')?.click();document.querySelector('#welcomeSkip')?.click();prefs.appearance=theme;prefs.language=language;applyPrefs();tab='online';onlineRoom.config={community:true};onlineRoom.session={userId:'fixture'};onlineRoom.simulSetup=true;onlineRoom.connected=true;roomRender()},{theme,language});
const geometry=async()=>{const m=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),v=e=>e.getClientRects().length>0,main=document.querySelector('main'),groups=[...document.querySelectorAll('.simul-setup .action-grid,#roomControls .room-action-group,.simul-session .action-grid')].filter(v);return {overflow:document.documentElement.scrollWidth-innerWidth,main:main.scrollWidth-main.clientWidth,bad:[...document.querySelectorAll('.simul-setup button,.simul-setup select,#roomControls button')].filter(v).filter(e=>r(e).height<43||e.scrollWidth-e.clientWidth>2).map(e=>[e.id,e.textContent.slice(0,45),r(e).height,e.scrollWidth-e.clientWidth]),symmetry:groups.every(g=>{const gr=r(g),rs=[...g.querySelectorAll(':scope>button')].filter(v).map(r);return (getComputedStyle(g).position==='sticky'&&document.documentElement.dataset.boardFlat)||rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<2);return row.length===1?Math.abs(x.width-gr.width)<=2:row.length===2&&Math.abs(row[0].width-row[1].width)<=2&&Math.abs(row[0].height-row[1].height)<=2})}),boards:[...document.querySelectorAll('.simul-boards .arena-mini')].filter(v).map(e=>[r(e).width,r(e).height,e.children.length])}});assert(m.overflow<=1&&m.main<=1&&m.symmetry&&!m.bad.length&&m.boards.every(([w,h,n])=>w>0&&Math.abs(w-h)<=1&&n===64),JSON.stringify(m));};
await geometry();await p.locator('#simulCount').selectOption('4');assert.equal(await p.locator('.simul-pref').count(),4);await p.locator('[data-simul-speed="1"]').selectOption('classic');await p.locator('[data-simul-side="1"]').selectOption('w');await geometry();await p.evaluate(()=>{onlineRoom.pending=true;roomRender()});assert(await p.locator('#simulCreate').isDisabled());await p.evaluate(()=>{onlineRoom.pending=false;roomRender()});assert.equal(await p.locator('[data-simul-speed="1"]').inputValue(),'classic');
await p.evaluate(()=>{const state=onlineRoom;const rooms=Array.from({length:4},(_,i)=>({code:String(i+1).padStart(24,'0'),side:i%2?'b':'w',status:i===0?'waiting':i===3?'over':'playing',revision:3,turn:i===1?'b':'w',moves:i===1?['e2e4']:[],pace:['blitz','classic','rapid','bullet'][i],clock:{w:60000,b:59000},simul_id:'fixture',simul_board:i+1,simul_side:i%2?'b':'w',result:i===3?'1/2-1/2':null,reason:i===3?'acordo':null,occupied:{w:true,b:i!==0},matchmaking:false,rated:false}));simulReceive(rooms,true);roomRender()});
await geometry();assert.equal(await p.locator('[data-simul-board]').count(),4);assert.equal(await p.locator('[data-simul-board][aria-pressed=true]').count(),1);await p.locator('[data-simul-board="0"]').click();assert.equal(await p.evaluate(()=>onlineRoom.room.code),'1'.padStart(24,'0'));await p.locator('[data-simul-board="1"]').click();assert(await p.evaluate(()=>flip));assert.equal(await p.evaluate(()=>onlineRoom.room.code),'2'.padStart(24,'0'));await p.locator('#simulAuto').uncheck();
if(width===1280){
 for(const size of ['normal','large','extra']){
  await p.evaluate(size=>{prefs.textSize=size;applyPrefs();onlineRoom.room.draw_offer=onlineRoom.room.side==='w'?'b':'w';roomRender()},size);
  const action=(selector,label,disabled=false)=>checkRoomAction(p,p.locator(selector),['simul',theme,language,size,label].join('/'),{disabled});
  await action('[data-room-action=accept]','accept');
  await action('[data-room-action=decline]','decline');
  await action('[data-room-action=resign]','resign');
  await p.evaluate(()=>{onlineRoom.connected=false;roomRender()});
  await action('[data-room-action=accept]','accept-disabled',true);
  await p.evaluate(()=>{onlineRoom.connected=true;roomRender()});
 }
 await p.evaluate(()=>{prefs.textSize='normal';applyPrefs();onlineRoom.room.draw_offer=null;roomRender()});
 console.log('PASS contrast simul',width,theme,language);
}
await p.evaluate(()=>{onlineRoom.connected=false;roomRender()});assert.equal(await p.locator('.simul-clock.running').count(),0);assert(await p.locator('[data-room-action="resign"]').isDisabled());await geometry();
await p.evaluate(()=>{onlineRoom.connected=true;for(const b of onlineRoom.simultaneous){b.room.status='over';b.room.result='1/2-1/2';b.room.reason='acordo'}roomRender();prefs.textSize='extra';applyPrefs();roomRender()});assert.equal(await p.locator('#simulFinalReport li').count(),4);await require('./navigation-helpers.cjs').closeEndCard(p);await geometry();await p.locator('#simulClose').click();assert(await p.locator('#simulForm').isVisible());assert(await p.locator('#simulResume').evaluate(e=>e===document.activeElement));assert.deepEqual(errors,[]);console.log('PASS',width,height,theme,language);
}catch(e){console.log('FAIL',width,height,theme,language,e.message);if(process.env.EVIDENCE)await p.screenshot({path:process.env.EVIDENCE+'/falha-'+width+'-'+theme+'-'+language+'.png'}).catch(()=>{});process.exitCode=1;}finally{await c.close()}
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
