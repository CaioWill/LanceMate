// SPDX-License-Identifier: AGPL-3.0-only
const assert=require('node:assert/strict');
const {checkRoomAction}=require('./room-action-contrast.cjs');
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||'playwright');
const url=process.env.LANCE_TEST_URL||'http://127.0.0.1:3780/',origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox']});try{
for(const [width,height] of [[320,640],[390,820],[844,390],[800,1000],[1080,690],[1280,850]])for(const theme of ['dark','light'])for(const language of ['pt-BR','en','es']){
const c=await b.newContext({viewport:{width,height},serviceWorkers:'block',colorScheme:theme});
await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
await p.goto(url);await p.evaluate(async({theme,language})=>{await historyReady;document.querySelector('#welcomeOffline')?.click();document.querySelector('#welcomeSkip')?.click();prefs.appearance=theme;prefs.language=language;applyPrefs();tab='online';prefs.premove='on'},{theme,language});
// Optional metric stress uses an installed alternative font, never changes app preferences.
if(process.env.LANCE_TEST_NETWORK_FONT)await p.addStyleTag({content:'#roomControls .room-action-group > button {font-family:'+JSON.stringify(process.env.LANCE_TEST_NETWORK_FONT)+' !important}'});
let currentState='initial';
const state=async(variant)=>{currentState=variant;return p.evaluate(variant=>{onlineRoom.lan=variant==='lan';onlineRoom.lanReady=variant==='lan';onlineRoom.connected=variant!=='disconnect';onlineRoom.pending=false;onlineRoom.error=variant==='disconnect'?'Conexão interrompida. O relógio oficial continua no servidor.':'';const room={code:'1234567890abcdef12345678',side:'w',status:variant.startsWith('result')?'over':variant==='waiting'?'waiting':'playing',revision:3,turn:'b',moves:['e2e4','d7d5','e4d5'],pace:'blitz',clock:{w:176000,b:179000},matchmaking:variant!=='lan'&&variant!=='waiting',rated:variant!=='lan'&&variant!=='waiting',occupied:{w:true,b:variant!=='waiting'},players:{w:{username:'Jogador 1'},b:{username:'Jogador 2'}},draw_offer:variant==='offer'?'b':variant==='sent'?'w':null,result:variant.startsWith('result')?'1/2-1/2':null,reason:variant.startsWith('result')?'acordo':null,ratings:variant.startsWith('result')?{white_before:1200,white_after:1204}:null,rematch:variant==='result'?'received':variant==='result-sent'?'sent':variant==='result-offer'?'available':variant==='result-unavailable'?'unavailable':null};(onlineRoom.endSeen??=new Set()).add(room.code);const board=roomBoard(room);onlineRoom.room=room;onlineRoom.position=board.position;onlineRoom.received=board.received;g=board.position;flip=false;clearPremove();roomRender();},variant);};
const geometry=async()=>{const overlaps=await p.evaluate(()=>{const board=document.querySelector("#board").getBoundingClientRect(),side=document.querySelector("#sidePanel"),panel=side.getBoundingClientRect();return getComputedStyle(side).display!=="contents"&&Math.min(board.right,panel.right)-Math.max(board.left,panel.left)>1&&Math.min(board.bottom,panel.bottom)-Math.max(board.top,panel.top)>1;});assert(!overlaps,"Tabuleiro sobrepõe painel lateral");const m=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),v=e=>e.getClientRects().length>0,board=r(document.querySelector('#board')),groups=[...document.querySelectorAll('#roomControls .room-action-group')],min=21*parseFloat(getComputedStyle(document.documentElement).fontSize);return{rootFont:getComputedStyle(document.documentElement).fontSize,threshold:min,overflow:document.documentElement.scrollWidth-innerWidth,board:[board.width,board.height],bottom:r(document.querySelector('#playerBottom')).bottom,groups:groups.map(g=>{const gr=r(g),buttons=[...g.querySelectorAll(':scope>button')].filter(v),rs=buttons.map(r);const css=getComputedStyle(g);return{group:g.className,width:gr.width,contentWidth:g.clientWidth,display:css.display,alignItems:css.alignItems,gap:css.gap,grid:css.gridTemplateColumns,buttons:buttons.map(x=>{const b=r(x),s=getComputedStyle(x),range=document.createRange();range.selectNodeContents(x);const rects=[...range.getClientRects()];return {id:x.id||x.dataset.roomAction,text:x.textContent,x:b.x,y:b.y,w:b.width,h:b.height,font:s.fontFamily,fontSize:s.fontSize,lineHeight:s.lineHeight,whiteSpace:s.whiteSpace,flex:s.flex,alignSelf:s.alignSelf,textAlign:s.textAlign,padding:s.padding,lines:rects.length,rects:rects.map(q=>[q.x,q.y,q.width,q.height])};}),symmetry:getComputedStyle(g).position==='sticky'||rs.every(x=>{const row=rs.filter(y=>Math.abs(y.top-x.top)<2);return row.length===1?Math.abs(x.width-gr.width)<=2:gr.width>=min-1&&row.length===2&&Math.abs(row[0].width-row[1].width)<=2&&Math.abs(row[0].height-row[1].height)<=2;}),bad:buttons.filter(x=>r(x).height<43||x.scrollWidth-x.clientWidth>2).map(x=>x.id||x.dataset.roomAction)}})}});assert(m.overflow<=1,JSON.stringify(m));assert(Math.abs(m.board[0]-m.board[1])<=1);assert.equal(await p.locator('#board [data-square]').count(),64);assert(m.groups.every(x=>x.symmetry&&!x.bad.length),JSON.stringify({state:currentState,...m}));
for(const group of m.groups){
 // Lying down, the footer keeps its buttons in lines of whole words (board-flat-browser checks it).
 if(await p.evaluate(()=>boardFlat.on)){for(const x of group.buttons)assert(x.h>=43.99&&x.x+x.w<=width+1,JSON.stringify({state:currentState,group}));continue;}
 assert.equal(group.alignItems,'stretch',JSON.stringify({state:currentState,group}));
 assert.equal(group.gap,'8px',JSON.stringify({state:currentState,group}));
 const bs=group.buttons;
 for(let i=0;i<bs.length;){
  const first=bs[i],second=bs[i+1],paired=group.contentWidth>=m.threshold&&!!second;
  assert(first.h>=43.99&&first.textAlign==='center',JSON.stringify({state:currentState,group}));
  if(paired){
   assert(Math.abs(first.y-second.y)<=1&&Math.abs(first.w-second.w)<=1&&Math.abs(first.h-second.h)<=1&&Math.abs(second.x-first.x-first.w-8)<=1&&Math.abs(first.w*2+8-group.contentWidth)<=1,JSON.stringify({state:currentState,group}));
   i+=2;
  }else{
   assert(Math.abs(first.w-group.contentWidth)<=1,JSON.stringify({state:currentState,group}));i++;
  }
 }
}
if(process.env.LANCE_NETWORK_METRICS&&[1080,1280].includes(width)&&['pt-BR','es'].includes(language)&&['lan','offer'].includes(currentState)){
 console.log('METRICS',width,height,theme,language,JSON.stringify({state:currentState,...m}));
 if(process.env.EVIDENCE)await p.screenshot({path:process.env.EVIDENCE+'/'+currentState+'-'+width+'-'+theme+'-'+language+'.png'});
}if(width>=760&&width>height)assert(m.bottom<=height+1,JSON.stringify(m));};
await state('lan');await geometry();assert.equal(await p.locator('#roomCode').count(),0);assert.equal(await p.locator('#playerBottom .player-captures .pc').count(),1);
if(!await p.evaluate(()=>boardFlat.on))await p.locator('#gameScore summary').click();assert.deepEqual(await p.locator('#gameScore tbody td').allTextContents(),['e4','d5','exd5','']);assert.equal(await p.locator('#gameScore tbody button').count(),0);
await state('online');await geometry();assert.equal(await p.locator('#roomCode').count(),0);assert.equal(await p.locator('#roomBlock').count(),1);
await p.locator('#board [data-square=g1]').click();await p.locator('#board [data-square=f3]').click();assert(await p.locator('#cancelPremove').isVisible());await p.locator('#cancelPremove').click();assert.equal(await p.evaluate(()=>premove),null);
await state('offer');await geometry();assert(await p.locator('[data-room-action=accept]').isEnabled());assert(await p.locator('[data-room-action=decline]').isEnabled());
await state('sent');await geometry();assert(await p.locator('[data-room-action=offer]').isDisabled());
await state('disconnect');await geometry();assert(await p.locator('[data-room-action=resign]').isDisabled());assert(await p.locator('#roomRefresh').isEnabled());assert.equal(await p.evaluate(()=>roomCanMove()),false);
await state('result');await geometry();assert.match(await p.locator('#roomControls').textContent(),/1204.*\(\+4\)/);assert.equal(await p.locator('[data-room-action=resign]').count(),0);assert(await p.locator('[data-room-action=rematchAccept]').isVisible());
await state('waiting');await geometry();assert(await p.locator('[data-room-action=cancel]').isVisible());
await state('result-sent');await geometry();assert(await p.locator('[data-room-action=rematchDecline]').isVisible());
await state('result-offer');await geometry();assert(await p.locator('[data-room-action=rematchOffer]').isVisible());
await state('result-unavailable');await geometry();assert.equal(await p.locator('[data-room-action^=rematch]').count(),0);
await state('result');currentState='result-extra';await p.evaluate(()=>{prefs.textSize='extra';applyPrefs();roomRender()});await geometry();
// Check both sides of the actual root-relative threshold, without resizing the whole board.
if(width===1280){
 for(const size of ['normal','large','extra']){
  await p.evaluate(size=>{prefs.textSize=size;applyPrefs();roomRender()},size);
  await state('offer');
  const threshold=await p.evaluate(()=>21*parseFloat(getComputedStyle(document.documentElement).fontSize));
  for(const delta of [-1,0,1]){
   const group=p.locator('#roomControls .game-actions3');
   const metrics=await group.evaluate((g,w)=>{
    g.style.width=w+'px';g.style.maxWidth='none';
    const b=[...g.children].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});
    return {w:g.getBoundingClientRect().width,root:parseFloat(getComputedStyle(document.documentElement).fontSize),b};
   },threshold+delta);
   const {w,b}=metrics;
   if(delta<0)assert(b.every(x=>Math.abs(x.w-w)<=1),JSON.stringify({state:'threshold',size,delta,...metrics}));
   else assert(Math.abs(b[0].w-b[1].w)<=1&&Math.abs(b[0].h-b[1].h)<=1&&Math.abs(b[0].y-b[1].y)<=1&&b.length===4&&Math.abs(b[2].y-b[3].y)<=1&&Math.abs(b[2].w-b[3].w)<=1,JSON.stringify({state:'threshold',size,delta,...metrics}));
   assert(b.every(x=>x.h>=43.99));
   await group.evaluate(g=>{g.style.removeProperty('width');g.style.removeProperty('max-width')});
   console.log('PASS threshold',width,theme,language,size,threshold+delta);
  }
 }
}
// Actual pointer/keyboard states, all languages/themes/text sizes, at a wide viewport.
if(width===1280){
 const action=async(selector,label,disabled=false)=>checkRoomAction(p,p.locator(selector),[theme,language,label].join('/'),{disabled});
 for(const size of ['normal','large','extra']){
  await p.evaluate(size=>{prefs.textSize=size;applyPrefs();roomRender()},size);
  await state('offer');
  for(const key of ['accept','decline','resign'])await action('[data-room-action='+key+']',size+'/'+key);
  await state('result');
  await action('#roomNextOpponent',size+'/nextOpponent');
  await action('[data-room-action=rematchAccept]',size+'/rematchAccept');
  await p.evaluate(()=>{onlineRoom.pending=true;roomRender()});
  await action('#roomNextOpponent',size+'/nextOpponent-disabled',true);
  await p.evaluate(()=>{onlineRoom.pending=false;roomRender()});
  await state('offer');
  await p.evaluate(()=>{onlineRoom.connected=false;roomRender()});
  await action('[data-room-action=accept]',size+'/accept-disabled',true);
  await state('sent');
  await action('[data-room-action=offer]',size+'/offer-disabled',true);
 }
 // The three selectable alternative palettes must not reintroduce the problem.
 for(const palette of ['folha','oceano','cobre']){
  await p.evaluate(palette=>{prefs.palette=palette;prefs.textSize='normal';applyPrefs();roomRender()},palette);
  await state('offer');await action('[data-room-action=accept]',palette+'/accept');
  await state('result');await action('#roomNextOpponent',palette+'/nextOpponent');
 }
 console.log('PASS contrast network',width,theme,language);
}
assert.deepEqual(errors,[]);console.log('PASS',width,height,theme,language);
}catch(e){console.log('FAIL',width,height,theme,language,e.message);if(process.env.EVIDENCE)await p.screenshot({path:process.env.EVIDENCE+'/falha-'+width+'-'+theme+'-'+language+'.png'}).catch(()=>{});process.exitCode=1;}finally{await c.close()}
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
