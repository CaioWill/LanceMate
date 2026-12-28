// SPDX-License-Identifier: AGPL-3.0-only
// B35.3 policy: recognition is scoped to new attributable evidence.
// Previous anonymous aggregate policy is historical at 40bc8fd.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {recognitionRoutes,signRecognition,openRecognition,realLocalMatch}=require("./recognition-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let n=0;const pass=name=>{n++;console.log("PASS",name)};
try{
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
 const state=await recognitionRoutes(c,base),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await openWorkspace(p,base);
 const panel=p.locator("#achievementsPage"),card=id=>panel.locator('[data-achievement="'+id+'"]');
 const count=async()=>p.evaluate(async()=>{const d=await recognitionTransaction(recognitionScope());return d.awards.map(a=>a.id).sort()});
 const poll=async(fn,wanted)=>{for(let i=0;i<100;i++){const value=await fn();if(JSON.stringify(value)===JSON.stringify(wanted))return;await p.waitForTimeout(50)}assert.deepEqual(await fn(),wanted)};
 const checkEarned=ids=>poll(count,ids);
 await p.evaluate(()=>selectTab("achievements"));await panel.locator("#recognitionCatalog").waitFor();assert.equal(await panel.locator(".achievement-card").count(),45);pass("visitor catalogue on this device");
 await realLocalMatch(p);assert.equal(await p.evaluate(()=>recognitionScope()),null);pass("visitor legal game");
 await p.evaluate(async()=>{await addHistoryGame({variant:"pgn",mv:["e4","e5"],r:"Empate"});registerPuzzle({id:"legacy-fork",theme:"fork",marks:["correct"],rating:1200});});
 await signRecognition(p,"a",true);await openRecognition(p);
 assert.equal(await panel.locator(".achievement-card").count(),45);assert.equal(await panel.locator(".achievement-card progress").count(),39);assert.equal(await panel.locator(".achievement-hero progress").getAttribute("value"),"0");assert.equal(await card("pioneiro").locator("progress").count(),0);pass("real login fixture and no legacy retrocredit");
 await panel.locator('[data-achievement-filter="earned"]').click();assert.equal(await panel.locator(".achievement-card").count(),0);assert(await panel.locator('[data-achievement-filter="earned"]').evaluate(e=>e===document.activeElement));
 await panel.locator('[data-achievement-filter="future"]').click();assert.equal(await panel.locator(".achievement-card").count(),6);assert.equal(await panel.locator(".achievement-card progress").count(),0);pass("future filters no fake progress");
 // What the server checks: progress and rewards come from its answer, are kept for this account only and are celebrated once.
 state.recognition={badge:"team",counts:{online:2,competitivo:3,comunidade:0,qualidade:0,legado:0,pioneiro:0},awards:{competitivo:"2026-12-24T03:00:00Z",pioneiro:"2026-12-20T12:00:00Z"}};
 await p.evaluate(()=>selectTab("profile"));await openRecognition(p);await p.locator("#recognitionNotice").waitFor();
 assert.equal(await p.locator("#recognitionNotice .recognition-notice-item").count(),2);
 assert.equal(await panel.locator('[data-achievement-filter="future"]').count(),0);assert.equal(await panel.locator(".achievement-card progress").count(),45);
 assert.match(await card("competitivo").textContent(),/Concluída/);assert.match(await card("online").textContent(),/2 de 5/);assert.match(await card("pioneiro").textContent(),/Concluída/);
 await panel.locator("#recognitionCollection").click();assert.equal(await panel.locator("#recognition-title-explorador").isDisabled(),false);
 await panel.locator("#recognition-title-explorador").click();await panel.locator("#recognition-title-explorador[aria-pressed=true]").waitFor();
 await panel.locator("#showcase-pioneiro").click();await panel.locator("#showcase-pioneiro[aria-pressed=true]").waitFor();
 state.recognition=null;await p.evaluate(()=>selectTab("profile"));await openRecognition(p);assert.equal(await p.locator("#recognitionNotice").count(),0);
 await panel.locator("#recognitionCollection").click();assert.equal(await panel.locator("#recognition-title-explorador").getAttribute("aria-pressed"),"true");
 // Without the kept answer, what depended on it goes back to the default instead of breaking the page.
 await p.evaluate(()=>{localStorage.removeItem("lcServerAwards");selectTab("profile")});await openRecognition(p);await panel.locator("#recognitionCollection").click();
 assert.equal(await panel.locator("#recognition-title-none").getAttribute("aria-pressed"),"true");assert.equal(await panel.locator("#showcase-pioneiro").count(),0);await panel.locator("#recognitionCatalog").click();pass("server awards and safe fallback");
 // The thank you of who supports the project: shown, without a reward, outside the total and never something left to do; gone when there is no way to support.
 const total=()=>panel.locator(".achievement-hero progress").evaluate(bar=>[bar.value,bar.max]),counts={online:0,competitivo:0,comunidade:0,qualidade:0,legado:0,pioneiro:0},again=async()=>{await p.evaluate(()=>selectTab("profile"));await openRecognition(p);},thanks=panel.locator('[data-achievement=apoiador],[data-achievement=patrocinador]');
 state.recognition={badge:"",counts:{...counts,apoiador:0,patrocinador:0},awards:{}};await again();await thanks.first().waitFor();
 assert.deepEqual(await total(),[0,45]);assert.equal(await thanks.count(),2);assert.equal(await panel.locator(".achievement-card").count(),47);assert.equal(await thanks.locator("progress").count(),0);assert.match(await card("apoiador").textContent(),/Opcional.*Não conta no total/);assert.doesNotMatch(await card("apoiador").textContent(),/Recompensa|undefined/);assert.equal(await card("apoiador").locator(".achievement-medal.locked").count(),1);
 await panel.locator('[data-achievement-filter="open"]').click();assert.equal(await thanks.count(),0);await panel.locator('[data-achievement-filter="all"]').click();
 await p.evaluate(()=>writeSaved("lcSupport",{shown:false,at:Date.now()}));await again();assert.equal(await panel.locator(".achievement-card").count(),45);await p.evaluate(()=>localStorage.removeItem("lcSupport"));
 state.recognition={badge:"sponsor",counts:{...counts,apoiador:1,patrocinador:1},awards:{apoiador:"2026-12-24T12:00:00Z",patrocinador:"2026-12-24T12:00:00Z"}};await again();await p.locator("#recognitionNotice").waitFor();assert.equal(await p.locator("#recognitionNotice .recognition-notice-item").count(),2);
 assert.deepEqual(await total(),[0,45],"giving completes nothing");assert.match(await card("patrocinador").textContent(),/Recebida em 24\/12\/2026/);assert.equal(await panel.locator(".achievement-hero-medal").count(),2);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("lcRewards")).rewards.length),0,"no reward");
 await panel.locator("#recognitionCollection").click();assert.equal(await panel.locator(".recognition-reward-list").getByText(/undefined|Apoiador/).count(),0);assert.equal(await panel.locator("#showcase-apoiador").count(),1);await panel.locator("#recognitionCatalog").click();
 state.recognition=null;await p.evaluate(()=>{localStorage.removeItem("lcServerAwards");recognitionClearNotice();});await again();assert.equal(await thanks.count(),0,"a server without it shows nothing");pass("thank you of who supports");
 // A tournament counts when the person played it to the end, each one once. The second adds to the same medal, and brings no other.
 assert.equal(await p.evaluate(()=>recognitionTournament(1790000000000)),true);assert.deepEqual(await count(),["torneio"]);const cups=()=>p.evaluate(async()=>{const data=await recognitionTransaction(recognitionScope());return [recognitionTold(data,"torneio"),data.awards.filter(award=>award.id==="torneio").length];});
 assert.deepEqual(await cups(),[1,1]);assert.equal(await p.evaluate(()=>recognitionTournament(1790000000000)),false,"the same one");assert.deepEqual(await cups(),[1,1]);
 assert.equal(await p.evaluate(()=>recognitionTournament(1790000000001)),true);assert.deepEqual(await cups(),[2,1]);assert.equal(await p.evaluate(()=>recognitionTournament(1790000000001)),false,"the same one, again");assert.deepEqual(await cups(),[2,1]);
 await p.evaluate(async()=>{await recognitionTransaction(recognitionScope(),data=>{data.events=[];data.awards=[];return {changed:true,result:null}})});pass("tournament");
 await realLocalMatch(p);await checkEarned(["primeiro"]);assert.equal(await p.locator("#recognitionNotice").count(),0);pass("actual match and protected result");
 await openRecognition(p);await p.locator("#recognitionNotice").waitFor();
 assert.equal(await p.locator("#recognitionNotice .recognition-notice-item").count(),1);await p.locator("#recognitionNotice .app-notice-open").click();await panel.locator(".recognition-showcase").waitFor();
 await panel.locator("#showcase-primeiro").click();await panel.locator("#showcase-primeiro[aria-pressed=true]").waitFor();
 await panel.locator("#recognition-avatar-dama").click();await panel.locator("#recognition-avatar-dama[aria-pressed=true]").waitFor();
 assert(await panel.locator("#recognition-avatar-cavalo").isDisabled());pass("celebration and scoped cosmetic unlock");
 await p.reload();await p.evaluate(()=>historyReady);await p.waitForFunction(()=>Boolean(recognitionScope()));assert.equal(await p.locator("#recognitionNotice").count(),0);
 await openRecognition(p);await panel.locator("#recognitionCollection").click();assert.equal(await panel.locator("#recognition-avatar-dama").getAttribute("aria-pressed"),"true");assert.equal(await panel.locator("#showcase-primeiro").getAttribute("aria-pressed"),"true");assert.equal(await p.locator("#recognitionNotice").count(),0);pass("reload no repeated celebration and showcase preserved");
 await panel.locator("#recognitionCelebrate").uncheck();await poll(()=>p.evaluate(async()=>(await recognitionTransaction(recognitionScope())).celebrate),false);
 await p.evaluate(async()=>{selectTab("aprender");openLearn("masters");await loadGames();openMaster(MASTER_GAMES[0],true);submitMove(g.moves({verbose:true}).find(m=>m.san==="Qb8+"))});await checkEarned(["biblioteca","primeiro"]);
 await openRecognition(p);assert.equal(await p.locator("#recognitionNotice").count(),0);pass("disabled celebrations do not queue old awards");
 // Actual restore mechanism only accepts ordinary saved data. Ledger isn't a backup source.
 await p.evaluate(async()=>{await applySavedValues({lch:[{m:"2p",variant:"2p",mv:["e4","e5"],r:"Empate"}],lcLibrary:{"0":{answered:true}},recognition:{awards:[{id:"pioneiro"}]}})});
 assert.deepEqual(await count(),["biblioteca","primeiro"]);pass("actual restore excludes recognition");
 await p.evaluate(()=>{onlineRoom.session=null});await panel.getByText("Sem conta, suas conquistas ficam só neste aparelho.",{exact:false}).waitFor();assert.equal(await panel.locator(".recognition-showcase").count(),0);assert.equal(await panel.locator('[data-achievement="biblioteca"].earned').count(),0);pass("logout clears private UI");
 await signRecognition(p,"b",true);await openRecognition(p);assert.equal(await panel.locator(".achievement-hero progress").getAttribute("value"),"0");
 await panel.locator("#recognitionCollection").click();assert(await panel.locator("#recognition-avatar-dama").isDisabled());assert.equal(await panel.locator("[data-recognition-showcase]").count(),0);pass("B cannot use A rewards");
 // Source-level exercise of Maia provenance using deterministic legal engine fixtures.
 const playBot=async fallback=>{
   await p.evaluate(async fallback=>{
     const originalMaia=maiaMove,originalEval=evalFen;
     try{
       selectTab("jogar");mode="bot";timeChoice=[0,0];RT.n=0;
       maiaMove=async(fen,moves)=>{
         if(fallback&&g.history().length===1)throw Error("fixture fallback");
         return moves.find(m=>m.san===(g.history().length===1?"e5":"Qh4#"));
       };
       evalFen=async()=>({best:"e7e5"});
       newGame();await fmove("f3");await fmove("g4");await historyWrites;
     }finally{maiaMove=originalMaia;evalFen=originalEval}
   },fallback);
   assert(await p.evaluate(()=>g.in_checkmate()));
 };
 await playBot(false);await checkEarned(["maia","primeiro"]);
 assert.equal(await p.locator("#recognitionNotice").count(),0);
 await openRecognition(p);await p.locator("#recognitionNotice").waitFor();
 assert.equal(await p.locator("#recognitionNotice .recognition-notice-item").count(),2);
 await p.locator("#recognitionNotice .app-notice-close").click();pass("Maia provenance and grouped celebration");
 await signRecognition(p,"a");
 await playBot(true);
 await poll(()=>p.evaluate(async()=>{const d=await recognitionTransaction(recognitionScope());return d.events.filter(e=>e.criteria.includes("veterano")).length}),2);
 assert.deepEqual(await count(),["biblioteca","primeiro"]);pass("fallback engine excludes Maia award");
 // Test the exact veteran boundary with 49 explicitly synthetic prior events
 // and one real game through the existing terminal/save path.
 await p.evaluate(async()=>{
   await recognitionTransaction(recognitionScope(),d=>{
     const date=Date.now();d.events=d.events.filter(e=>e.source==="library-exercise");
     for(let i=0;i<49;i++)d.events.push({id:(i+100).toString(16).padStart(32,"0"),source:"local-game",criteria:i?["veterano"]:["primeiro","veterano"],version:1,authority:"local",state:"confirmed-local",date,conditions:{mode:"2p",terminal:true,plies:4,maia:0},provenance:"issued-grant+authenticated-read+source-v1",dependencies:["rules-engine","history-write"]});
     return {changed:true,result:null};
   });
 });
 assert.deepEqual(await count(),["biblioteca","primeiro"]);
 await realLocalMatch(p,false);await checkEarned(["biblioteca","primeiro","veterano"]);
 await openRecognition(p);await panel.locator("#recognitionCollection").click();
 assert(await panel.locator("#recognition-frame-bronze").isEnabled());pass("veteran exact 49 to 50 boundary");
 state.denied=true;await p.evaluate(()=>renderAchievements());await panel.locator("#recognitionSignIn").waitFor();assert.equal(await panel.locator(".achievement-card").count(),0);pass("server denial removes recognition UI");
 state.denied=false;await signRecognition(p,"a");await openRecognition(p);
 state.unavailable=true;await p.evaluate(()=>renderAchievements());await panel.locator("#recognitionRetry").waitFor();assert.equal(await panel.locator(".achievement-card").count(),0);state.unavailable=false;await panel.locator("#recognitionRetry").click();await panel.locator("#recognitionCatalog").waitFor();pass("unavailable verification hides; retry restores");
 await c.setOffline(true);await panel.locator("#recognitionRetry").waitFor();assert.equal(await panel.locator(".achievement-card").count(),0);await realLocalMatch(p,false);await c.setOffline(false);pass("offline activity remains local");
 assert.deepEqual(errors,[]);
 assert(state.calls.some(x=>x.type==="ratingSummary"&&x.id==="a")&&state.calls.some(x=>x.type==="ratingSummary"&&x.id==="b"));
 console.log("TOTAL",n,"recognition UI/identity scenarios");await c.close();
 // Preserve previous offline app coverage using actual SW with visitor policy.
 const offline=await b.newContext({viewport:{width:360,height:740}}),q=await offline.newPage();
 await openWorkspace(q,base);await q.waitForFunction(()=>navigator.serviceWorker.controller);
 await offline.setOffline(true);await q.reload();await q.evaluate(()=>selectTab("achievements"));await q.locator("#recognitionCatalog").waitFor();
 await realLocalMatch(q,false);assert(await q.evaluate(()=>g.in_checkmate()));console.log("PASS visitor service-worker offline reload");await offline.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
