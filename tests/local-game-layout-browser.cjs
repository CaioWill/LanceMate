// SPDX-License-Identifier: AGPL-3.0-only
const assert=require('node:assert/strict');
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||'playwright');
const url=process.env.LANCE_TEST_URL||'http://127.0.0.1:3780/',origin=new URL(url).origin;
const {gameTool}=require('./navigation-helpers.cjs');
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox']});try{
const jobs=[];for(const [width,height] of [[320,640],[390,820],[844,390],[800,1000],[1080,690],[1280,850]])for(const theme of ['dark','light'])for(const language of ['pt-BR','en','es'])jobs.push(async()=>{
const c=await b.newContext({viewport:{width,height},serviceWorkers:'block',colorScheme:theme});
await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
await p.goto(url);
await p.evaluate(async({language,theme})=>{await historyReady;document.querySelector('#welcomeOffline')?.click();document.querySelector('#welcomeSkip')?.click();prefs.language=language;prefs.appearance=theme;applyPrefs();selectTab('jogar')},{language,theme});
const move=async(a,b)=>{await p.locator('[data-square="'+a+'"]').click();await p.locator('[data-square="'+b+'"]').click()};
const geometry=async()=>{const overlaps=await p.evaluate(()=>{const board=document.querySelector("#board").getBoundingClientRect(),side=document.querySelector("#sidePanel"),panel=side.getBoundingClientRect();return getComputedStyle(side).display!=="contents"&&Math.min(board.right,panel.right)-Math.max(board.left,panel.left)>1&&Math.min(board.bottom,panel.bottom)-Math.max(board.top,panel.top)>1;});assert(!overlaps,"Tabuleiro sobrepõe painel lateral");const m=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),v=e=>e.getClientRects().length>0,board=r(document.querySelector('#board')),group=document.querySelector('#gameTools'),gr=r(group),buttons=[...group.querySelectorAll('button')].filter(v),rows=buttons.map(r),clockBottom=r(document.querySelector('#playerBottom')),min=21*parseFloat(getComputedStyle(document.documentElement).fontSize);return{overflow:document.documentElement.scrollWidth-innerWidth,board:[board.width,board.height],cells:[...document.querySelectorAll('#board [data-square]')].map(e=>[r(e).width,r(e).height]),panel:gr.width,threshold:min,bottom:clockBottom.bottom,buttons:buttons.map(e=>({id:e.id,w:r(e).width,h:r(e).height,overflow:e.scrollWidth-e.clientWidth})),symmetry:document.documentElement.dataset.boardFlat?rows.every(x=>Math.abs(x.top-rows[0].top)<2&&Math.abs(x.height-rows[0].height)<2):rows.every(x=>{const row=rows.filter(y=>Math.abs(y.top-x.top)<2);return row.length===1?Math.abs(x.width-gr.width)<=2:gr.width>=min-1&&row.length===2&&Math.abs(row[0].width-row[1].width)<=2&&Math.abs(row[0].height-row[1].height)<=2;})}});assert(m.overflow<=1,JSON.stringify(m));assert(Math.abs(m.board[0]-m.board[1])<=1);assert.equal(m.cells.length,64);assert(m.cells.every(x=>Math.abs(x[0]-x[1])<=1));assert(m.symmetry,JSON.stringify(m));assert(m.buttons.every(x=>x.h>=43&&x.overflow<=2),JSON.stringify(m));if(width>=760&&width>height)assert(m.bottom<=height+1,JSON.stringify(m));};
await p.locator('[data-m="2p"]').click();await p.locator('[data-direct-group="2"][data-direct-option="2"]').click();await p.locator('#startConfigured').click();
await geometry();assert.equal(await p.locator('#playerTop .clock').isVisible(),true);assert.equal(await p.locator('#playerBottom .clock').isVisible(),true);
await move('e2','e4');await move('d7','d5');await move('e4','d5');assert.equal(await p.locator('#playerBottom .player-captures .pc').count(),1);assert.equal(await p.evaluate(()=>g.history().length),3);
if(!await p.evaluate(()=>boardFlat.on))await p.locator('#gameScore summary').click();assert.equal(await p.locator('#gameScore tbody tr').count(),2);
await gameTool(p,'#flipGame');assert.equal(await p.locator('#playerTop .player-captures .pc').count(),1);
await gameTool(p,'#pen');assert.equal(await p.locator('#pen').getAttribute('aria-pressed'),'true');await p.locator('#pen').click();
const fen=await p.evaluate(()=>g.fen());await p.locator('#gameFocusBack').click();await p.locator('#cancelLeave').click();assert.equal(await p.evaluate(()=>g.fen()),fen);
if(!await p.evaluate(()=>boardFlat.on)){await gameTool(p,'#focusBoard');assert(await p.locator('#sidePanel').isHidden());await p.locator('#focusBoard').click();await geometry();}
await require('./navigation-helpers.cjs').giveUpGame(p);assert.equal(await p.evaluate(()=>matchOpen),false);
await p.evaluate(()=>{mode='2p';timeChoice=[0,0];newGame(null,new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1'))});
await move('a7','a8');await p.locator('#promotion').waitFor();assert.equal(await p.locator('#promotion [data-piece]').count(),4);
await p.locator('#promotion form button').click();assert.equal(await p.evaluate(()=>g.get('a7').type),'p');await p.evaluate(()=>{sel=null;draw()});await move('a7','a8');await p.locator('#promotion [data-piece=q]').click();assert.equal(await p.evaluate(()=>g.get('a8').type),'q');
await require('./navigation-helpers.cjs').giveUpGame(p);
await p.evaluate(()=>{mode='2p';timeChoice=[0,0];newGame()});
for(const [a,b] of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']])await move(a,b);
assert(await p.evaluate(()=>g.in_checkmate()&&outcome.w==='b'));await p.waitForTimeout(400);await p.locator('.board-card-close').click();assert(await p.locator('#gameResultSummary').isVisible());
await require("./navigation-helpers.cjs").closeEndCard(p,false);await p.locator('#newOptions').click();await p.evaluate(()=>{prefs.textSize='extra';applyPrefs();mode='2p';timeChoice=[10,5];newGame()});await geometry();
assert.deepEqual(errors,[]);console.log('PASS',width,height,theme,language);
}catch(e){console.log('FAIL',width,height,theme,language,e.message);if(process.env.EVIDENCE)await p.screenshot({path:process.env.EVIDENCE+'/falha-'+width+'-'+theme+'-'+language+'.png'}).catch(()=>{});process.exitCode=1;}finally{await c.close()}
});await Promise.all([1,2,3].map(async()=>{for(let job;(job=jobs.shift());)await job();}));}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
