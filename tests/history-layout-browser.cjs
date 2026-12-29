// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,openHistory}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height,touch] of [[320,640,true],[390,844,true],[844,390,true],[800,1280,true],[1280,800,true],[1440,900,false]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
 const c=await b.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});
 await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(8000);
 try{
 await openWorkspace(p,url);await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab("hist")},{theme,language});
 await p.locator("#historyPlay").waitFor();
 if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
 const axe=async (state,scope="#hl")=>{if(!process.env.LANCE_AXE_SOURCE)return;const v=await p.evaluate(async scope=>(await axe.run({include:[[scope]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),scope);assert.deepEqual(v,[],state+" "+width+" "+theme+" "+language+JSON.stringify(v));console.log("PASS axe",width,height,theme,language,state);};
 const geometry=async()=>{const m=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),panel=document.querySelector("#hl");return {icons:[...panel.querySelectorAll(".history-open svg")].every(n=>getComputedStyle(n).position==="static"&&r(n).width<=20&&r(n).height<=20),overflow:Math.max(document.documentElement.scrollWidth-innerWidth,panel.scrollWidth-panel.clientWidth),short:[...panel.querySelectorAll("button,input:not([type=file]),select,summary")].filter(e=>e.getClientRects().length&&r(e).height<43).map(e=>e.id||e.textContent),pairs:[...panel.querySelectorAll(".history-actions")].filter(e=>e.getClientRects().length).every(g=>{const [a,b]=[...g.children].map(r);return Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1&&a.right<=b.left+1;})};});assert(m.icons&&m.overflow<=1&&!m.short.length&&m.pairs,JSON.stringify(m));};
 await geometry();await axe("empty");
 await p.evaluate(async()=>{const base={m:"bot",c:"w",r:"Brancas venceram",opponent:"Maia Alpha",eco:["C50","Giuoco Piano — variante com nome comprido para teste"],mv:["e4","e5"],time:"10+5",playedAt:Date.now()-86400000,d:"13/12/2026"};await addHistoryGame({...base,ratingAfter:{me:1200,n:1}});await addHistoryGame({...base,r:"Empate",opponent:"Maia Beta com um nome de adversário muito comprido",ratingAfter:{me:1210,n:2}});await addHistoryGame({...base,r:"Pretas venceram",opponent:"Maia Gamma",ratingAfter:{me:1190,n:3},playedAt:Date.now()-45*86400000,fav:1});await historyWrites;selectTab("hist")});
 await p.locator(".history-item").first().waitFor();assert.equal(await p.locator(".history-item").count(),3);
 assert.deepEqual(await p.locator("#hl .stats-outcome strong").allTextContents(),["1","1","1"]);
 assert.equal(await p.locator(".rating-chart").count(),1);await geometry();await axe("populated");
 // The games come first: the growth and the import wait folded, and the first game is already on the first screen of a common phone.
 const first=await p.evaluate(()=>({folds:[...document.querySelectorAll("#hl .history-fold")].map(fold=>fold.open),top:document.querySelector(".history-item").getBoundingClientRect().top+scrollY,screen:innerHeight,more:[...document.querySelectorAll(".history-more")].every(more=>more.hidden),go:document.querySelector(".history-go").checkVisibility()}));
 assert.deepEqual([first.folds,first.more,first.go],[[false,false],true,true]);if(height>=800)assert(first.top<first.screen,JSON.stringify(first));
 await p.locator("[data-history-fold=evolution] > summary").click();
 const expanded=async scope=>{
   const tables=p.locator(scope+" .stats-breakdown");
   assert.equal(await tables.count(),3);
   for(const table of await tables.all())await table.locator("summary").click();
   const m=await p.evaluate(scope=>{
     const area=document.querySelector(scope),rect=e=>e.getBoundingClientRect(),tables=[...area.querySelectorAll(".stats-table")];
     const textFits=e=>{const range=document.createRange();range.selectNodeContents(e);const r=rect(e),rs=[...range.getClientRects()].filter(x=>x.width>0&&x.height>0);return rs.length===1&&rs[0].left>=r.left-1&&rs[0].right<=r.right+1;};
     return {tables:tables.length,valid:tables.every(t=>{
       const b=rect(t),host=rect(t.closest(".stats-breakdown")),compact=getComputedStyle(t).display==="block",labels=[...t.querySelectorAll(compact?".stats-cell-label":"thead th")];
       const rows=[...t.tBodies[0].rows];
       return b.left>=host.left-1&&b.right<=host.right+1&&labels.every(textFits)&&rows.every(row=>{
         const cells=[...row.cells],r=rect(row);
         const numbers=cells.slice(1).map(e=>rect(e).width);
         return cells.length===4&&(b.width<=448||Math.max(...numbers)-Math.min(...numbers)<=2)&&cells.every(e=>rect(e).left>=r.left-1&&rect(e).right<=r.right+1&&e.scrollWidth<=e.clientWidth+1)&&cells.slice(1).every(e=>/^\d+$/.test(e.querySelector("strong").textContent));
       });
     }),overflow:document.documentElement.scrollWidth-innerWidth};
   },scope);
   assert(m.tables===3&&m.valid&&m.overflow<=1,JSON.stringify(m));
   assert.equal(await p.locator(scope+" .stats-table tbody tr").count(),5);
   console.log("PASS expanded",width,height,theme,language,scope);
 };
 if(await p.locator("#historyLoadProfile").count())await p.locator("#historyLoadProfile").click();
 await p.locator("#hl .history-explanation").waitFor();
 assert.equal(await p.locator("#hl .history-explanation").evaluate(e=>getComputedStyle(e).textAlign),"start");
 await expanded("#hl");await axe("expanded");
 await p.evaluate(()=>selectTab("profile"));await p.locator("#profileStats .stats-breakdown").first().waitFor();
 await expanded("#profileStats");await axe("profile-expanded","#playerProfile");
 await openHistory(p);await p.locator("#historyFilterStatus").waitFor();

 await p.locator("#statsPeriod").selectOption("30");assert.deepEqual(await p.locator("#hl .stats-outcome strong").allTextContents(),["1","1","0"]);await p.locator("#statsPeriod").selectOption("all");
 // The star is one drawing of the app: only the outline, or filled in the favorite. The star and the three dots share one column, and the two buttons behind the dots are equal.
 for(const dots of await p.locator(".history-dots").all()){await dots.click();assert.equal(await dots.getAttribute("aria-expanded"),"true");}
 const cards=await p.evaluate(()=>[...document.querySelectorAll(".history-item")].map(item=>{
   const box=node=>node.getBoundingClientRect(),star=item.querySelector(".st"),mark=star.querySelector("svg.icon"),open=box(item.querySelector(".history-open")),at=box(star),ink=mark&&box(mark),[one,two]=[...item.querySelectorAll(".history-actions button")].map(box),entry=box(item.querySelector(".history-entry"));
   const text=item.querySelector(".tasktext"),area=box(text),dots=[...text.querySelectorAll(".history-line i")].filter(dot=>dot.checkVisibility()).map(dot=>{const d=box(dot),fact=dot.parentElement,row=[...fact.parentElement.children].filter(other=>other!==fact&&Math.abs(box(other).top-box(fact).top)<4);return innerWidth>560||row.length>0||d.right<=area.left+1;});
   return {star:star.textContent===""&&Math.abs(at.width-44)<=1&&at.height>=44&&(d=>Math.abs(d.left-at.left)<=1&&d.width===at.width&&d.height>=44&&d.top>=at.bottom&&d.bottom<=open.bottom+1)(box(item.querySelector(".history-dots"))),mark:Boolean(ink)&&Math.abs(ink.left+ink.width/2-at.left-at.width/2)<=1&&Math.abs(ink.top+ink.height/2-at.top-at.height/2)<=1,filled:(getComputedStyle(mark??star).fill!=="none")===(star.getAttribute("aria-pressed")==="true"),
     pair:Math.abs(one.width-two.width)<=1&&Math.abs((one.left-entry.left)-(entry.right-two.right))<=1&&one.height===two.height,dots:dots.every(Boolean),lines:text.querySelectorAll(".history-line").length===3};
 }));
 assert.equal(cards.length,3);for(const card of cards)assert.deepEqual(card,{star:true,mark:true,filled:true,pair:true,dots:true,lines:true},[width,theme,language].join(" "));
 await p.locator("#historySearch").fill("Beta");assert.equal(await p.locator(".history-item:visible").count(),1);await axe("search");await p.locator("#historySearch").fill("");
 await p.locator("#historyFilter").selectOption("favorite");assert.equal(await p.locator(".history-item:visible").count(),1);assert.match(await p.locator(".history-item:visible").textContent(),/Gamma/);await p.locator(".history-item:visible .st").click();assert.equal(await p.locator(".history-item:visible").count(),0);await p.locator("#historyFilter").selectOption("all");
 await p.locator("#historyImportFile").setInputFiles({name:"fixture.pgn",mimeType:"application/x-chess-pgn",buffer:Buffer.from('[Event "Fixture"]\n[White "Ana"]\n[Black "Bia"]\n[Result "1-0"]\n\n1. e4 e5 1-0')});
 await p.waitForFunction(()=>document.querySelectorAll(".history-item").length===4);await p.locator(".history-item").first().locator("select").selectOption("w");await p.waitForFunction(()=>historyPageGames[0].mine==="w");
 await p.locator(".history-item").first().locator(".history-open").click();assert.deepEqual(await p.evaluate(()=>[tab,R.g.players[0],R.g.mv.length,R.g.mine]),["rev","Ana",2,"w"]);
 await openHistory(p);await p.locator(".history-item").first().waitFor();assert.equal(await p.locator(".history-item").count(),4);
 await p.locator(".history-item").first().locator(".history-dots").click();await p.locator(".history-item").first().locator("[data-delete-history]").click();await p.locator("#historyDeleteCancel").click();assert.equal(await p.locator(".history-item").count(),4);
 assert.deepEqual(errors,[]);console.log("PASS history",width,height,theme,language);
 }finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
