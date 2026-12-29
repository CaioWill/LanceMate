// SPDX-License-Identifier: AGPL-3.0-only
// Every screen with a board, with the device lying down: the board is whole, uncovered and takes at least
// 90% of the height, whatever the size, theme, language or text size. Turning the device loses nothing.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
const guide=(kind,id,card)=>`contextualDirectActivity(()=>{openLearn(TUTOR_SECTIONS['${kind}']);openGuide('${kind}','${id}',{card:${card}})})`;
const room=variant=>`tab='online';{const over=${variant==="result"};onlineRoom.lan=false;onlineRoom.connected=true;onlineRoom.pending=false;onlineRoom.error='';
  const room={code:'1234567890abcdef12345678',side:'w',status:over?'over':'playing',revision:3,turn:'b',moves:['e2e4','d7d5','e4d5'],pace:'blitz',clock:{w:176000,b:179000},matchmaking:true,rated:true,occupied:{w:true,b:true},players:{w:{username:'Jogador 1'},b:{username:'Jogador 2'}},draw_offer:${variant==="offer"?"'b'":"null"},result:over?'1/2-1/2':null,reason:over?'acordo':null,ratings:over?{white_before:1200,white_after:1204}:null,rematch:over?'received':null};
  const board=roomBoard(room);onlineRoom.room=room;onlineRoom.position=board.position;onlineRoom.received=board.received;g=board.position;flip=false;clearPremove();roomRender();}`;
const bot="selectTab('jogar');mode='bot';setup.mode='bot';timeChoice=[10,0];newGame();BS.c='w';clock.left={w:900000,b:Infinity};flip=false;g=validatedRecordMoves(['e4','e5','Nf3','Nc6','Bc4','Bc5']);lock=false;st();draw()";
const review="openHistoryGame(H.find(x=>x.an));R.self=false;R.tutor=true;await pause(60);";
const scenes={
  "partida contra o app":bot,
  "dois jogadores":"selectTab('jogar');mode='2p';timeChoice=[3,2];newGame();g=validatedRecordMoves(['e4','d5','exd5','Qxd5','Nc3','Qa5','d4','Nf6','Nf3','c6','Bc4','Bf5','O-O','e6']);st();draw()",
  "fim de partida":"selectTab('jogar');mode='2p';timeChoice=[0,0];newGame();for(const m of ['f3','e5','g4','Qh4#'])await fmove(m);await pause(300);for(const d of document.querySelectorAll('dialog[open]'))d.close();boardCard.hide();resultCovered=false;draw()",
  "revisão":review+"go(3)",
  "refazer posição":review+"startExercise(3)",
  "variante":review+"go(3);$('#br').click()",
  "puzzle":"openLearn('puzzles');startPuzzleEntry(puzzlePool()[3])",
  "aula":"contextualDirectActivity(()=>{openLearn('curriculum');openCurriculumStage('loose-pieces','example')})",
  "aula, prática":"contextualDirectActivity(()=>{openLearn('curriculum');openCurriculumStage('loose-pieces','practice')})",
  "abertura":"openLearn('openings');await pause(250);$('#lib [data-opening]').click();await pause(250);$('#lib [data-opening-line]').click()",
  "final":guide("ending","lucena",0),
  "livro":guide("book","first-steps/look",1),
  "livro, exercício":guide("book","tactics-zero/loose",3),
  "partida de mestre":"openLearn('masters');await pause(300);$('[data-master]').click()",
  "diagnóstico":"openDiagnostic(0,false)",
  "laboratório":"openLearn('lab');await pause(150);$('#openStudio').click()",
  "editor":"openLearn('lab');await pause(150);$('#openStudio').click();await pause(100);$('#studioEditor').click()",
  "caderno":"openLearn('notebook');openStudio(null,'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',{id:'nota1',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',title:'Italiana',note:'O bispo olha para f7.',question:'Devo rocar já?',updatedAt:1})",
  "arena":"selectTab('arena');const e=document.querySelector('#arenaCount');e.value='3';e.dispatchEvent(new Event('change'));document.querySelector('#arenaStart').click();await pause(500)",
  "ao vivo":"tab='broadcast';Object.assign(broadcast,{tour:{tour:{name:'Campeonato'}},round:{id:'Round001',name:'Rodada 1',finished:false},games:parseBroadcastPGN(\"[Event \\\"Rodada\\\"]\\n[White \\\"Ana Pereira\\\"]\\n[Black \\\"Bruno Costa\\\"]\\n[WhiteElo \\\"2510\\\"]\\n[BlackElo \\\"2490\\\"]\\n[Result \\\"*\\\"]\\n\\n1. e4 {[%clk 0:05:00]} e5 {[%clk 0:04:59]} 2. Nf3 {[%clk 0:04:58]} Nc6 {[%clk 0:04:57]} *\"),last:new Date()});selectBroadcastGame('0');await pause(200)",
  "online, simultânea":"tab='online';onlineRoom.config={community:true};onlineRoom.session={userId:'fixture'};onlineRoom.simulSetup=true;onlineRoom.connected=true;simulReceive(Array.from({length:4},(_,i)=>({code:String(i+1).padStart(24,'0'),side:i%2?'b':'w',status:i===0?'waiting':i===3?'over':'playing',revision:3,turn:i===1?'b':'w',moves:i===1?['e2e4']:[],pace:'blitz',clock:{w:60000,b:59000},simul_id:'fixture',simul_board:i+1,simul_side:i%2?'b':'w',result:i===3?'1/2-1/2':null,reason:i===3?'acordo':null,occupied:{w:true,b:i!==0},matchmaking:false,rated:false})),true);roomRender();document.querySelector('[data-simul-board=\"1\"]').click();await pause(200)",
  "partida online":room("online"),"online, empate oferecido":room("offer"),"online, resultado":room("result")+";boardCard.hide()" // the card itself: board-card-browser
};
const sizes=[[640,360],[786,360],[915,412]];
const setup=`globalThis.pause=ms=>new Promise(r=>setTimeout(r,ms));globalThis.leave=async()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();
  for(let i=0;i<8&&document.body.dataset.focusView;i++){if(matchOpen){leaveGame();matchOpen=false;}else lanceNativeBack();for(const d of document.querySelectorAll('dialog[open]'))d.close();await pause(50);}
  R=null;puzzle=null;studio=null;master=null;arena.session=null;broadcast.game=null;onlineRoom.room=onlineRoom.position=onlineRoom.simultaneous=null;selectTab('aprender');await pause(50);};prefs.autoAnalysis="off";autoAnalysis.stop();prefs.sound="off";`;
const measure=()=>{
  const seen=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden", box=e=>e.getBoundingClientRect();
  const board=document.querySelector("#board"), side=document.querySelector("#sidePanel"), b=box(board), s=box(side), covered=[], small=[], cut=[];
  for (let row=0;row<8;row++) for (let col=0;col<8;col++) {
    const at=document.elementFromPoint(b.x+b.width*(col+.5)/8,b.y+b.height*(row+.5)/8);
    if (!at?.closest("#boardFrame")) covered.push([row,col,at?.id||at?.className||"fora"]);
  }
  const main=document.querySelector("#appMain");
  for (const control of main.querySelectorAll("button:not(#board *):not(.av):not([data-square])")) {
    if (!seen(control)) continue;
    const c=box(control), name=control.id||control.textContent.trim().slice(0,30);
    if (c.height<43.5||c.width<43.5) small.push([name,Math.round(c.width),Math.round(c.height)]);
    if (control.scrollWidth-control.clientWidth>2||c.right>innerWidth+1) cut.push(name);
  }
  const me=[...document.querySelectorAll("#playerBottom,#livePlayerBottom")].find(seen);
  const foot=[...side.querySelectorAll("*")].filter(e=>seen(e)&&getComputedStyle(e).position==="sticky"&&e.querySelector("button")).map(e=>({name:e.id||e.className,bottom:box(e).bottom,rows:new Set([...e.querySelectorAll(":scope > button")].filter(seen).map(x=>Math.round(box(x).y))).size}));
  const inside=[...main.querySelectorAll("#reviewFocusBack,#gameFocusBack,#workspaceOptions")].filter(seen).map(e=>({id:e.id,...box(e).toJSON()}));
  return {b:b.toJSON(),s:{...s.toJSON(),over:side.scrollWidth-side.clientWidth},covered,small,cut,foot,inside,wide:document.documentElement.scrollWidth-innerWidth,high:document.documentElement.scrollHeight-innerHeight,
    header:seen(document.querySelector("#appHeader")),quick:[...document.querySelectorAll("#quickPlay,#quickPlayConventional")].some(seen),me:seen(me)?box(me).bottom:null,view:document.body.dataset.focusView,theme:document.documentElement.dataset.theme};
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  let looked=0; const found=[];
  try {
    const jobs=[];
    for (const language of ["pt-BR","en","es"]) for (const textSize of ["normal","extra"]) jobs.push(async()=>{
      const context=await browser.newContext({viewport:{width:786,height:360},serviceWorkers:"block",hasTouch:true});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      const page=await context.newPage(), errors=[]; page.on("pageerror",error=>errors.push(error.message));
      await page.goto(url);
      await page.evaluate(async([setup,language,textSize])=>{
        await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();
        (0,eval)(setup);Object.assign(prefs,{language,textSize});applyPrefs();draw();
        const mv=["e4","e5","Qh5","Nc6","Bc4","Nf6","Qxf7#"], board=new Chess(), an=mv.map(move=>{const fen=board.fen();board.move(move);return judgeE(fen,move,{cp:0,pv:[]},{cp:move==="Nf6"?900:0,pv:[]},false);});
        for (const entry of an) entry.sure=1;
        await addHistoryGame({m:"bot",variant:"bot",c:"b",r:"1-0",time:"10+0",d:"",playedAt:Date.now(),mv,an,av:ANALYSIS_VERSION});
      },[setup,language,textSize]);
      for (const [name,code] of Object.entries(scenes)) {
        if (process.env.LANCE_FLAT_ONLY&&!name.includes(process.env.LANCE_FLAT_ONLY)) continue;
        // The theme never changes in the middle of a game, so it is chosen before the screen opens.
        for (const theme of textSize==="normal"?["dark","light"]:["dark"]) {
        await page.setViewportSize({width:786,height:360});
        await page.evaluate("(async()=>{await leave();prefs.appearance='"+theme+"';applyPrefs();"+code+";await pause(150)})()").catch(error=>{throw Error(name+": "+error.message);});
        // Some screens read a file before they open; on a busy computer that takes longer than the pause. One that never opens still fails below.
        await page.waitForFunction(()=>document.body.dataset.focusView&&document.querySelector("#board").getClientRects().length&&!document.querySelector("#appHeader").getClientRects().length,null,{timeout:8000}).catch(()=>{});
        for (const [width,height] of sizes) {
          await page.setViewportSize({width,height});
          await page.waitForTimeout(40);
          const m=await page.evaluate(measure), wrong=[];looked++;
          if (m.theme!==theme) wrong.push("tema "+m.theme);
          if (!(m.b.height>=height*.9)) wrong.push("tabuleiro com "+Math.round(m.b.height/height*100)+"% da altura");
          if (Math.abs(m.b.width-m.b.height)>1) wrong.push("tabuleiro não é quadrado");
          if (m.b.top<0||m.b.left<0||m.b.bottom>height||m.b.right>width) wrong.push("tabuleiro cortado");
          if (m.covered.length) wrong.push("tabuleiro coberto por "+JSON.stringify(m.covered.slice(0,2)));
          if (m.s.left<m.b.right+7||m.s.right>width+1||m.s.width<200) wrong.push("coluna fora do lugar "+Math.round(m.s.left)+" a "+Math.round(m.s.right));
          if (m.wide>0||m.high>1||m.s.over>1) wrong.push("sobra para rolar "+[m.wide,m.high,m.s.over]);
          if (m.header||m.quick) wrong.push("barra do topo ou botão redondo na tela");
          if (m.small.length) wrong.push("toque pequeno "+JSON.stringify(m.small.slice(0,4)));
          if (m.cut.length) wrong.push("texto cortado "+JSON.stringify(m.cut.slice(0,4)));
          if (m.inside.length!==(m.view==="game"?1:2)||m.view==="game"&&m.inside[0].id!=="gameFocusBack"||m.inside.some(x=>x.top<0||x.bottom>64||x.right>width+1)) wrong.push("voltar e menu fora da primeira linha "+JSON.stringify(m.inside.map(x=>x.id)));
          if (m.me!==null&&Math.abs(m.me-m.b.bottom)>1) wrong.push("jogador desalinhado do tabuleiro "+(m.me-m.b.bottom));
          for (const foot of m.foot) if (foot.rows>(textSize==="normal"&&!(width<700&&/^online|ao vivo/.test(name))?1:2)||foot.bottom>height) wrong.push("botões em mais de uma linha "+foot.name);
          if (wrong.length) found.push([name,width+"x"+height,theme,language,textSize,...wrong].join(" | "));
          if (process.env.EVIDENCE) await page.screenshot({path:process.env.EVIDENCE+"/"+[name.replace(/\W+/g,"-"),width,theme,language,textSize].join("_")+".png"});
        }
        }
      }
      assert.deepEqual(errors,[],"erros na página");
      await context.close();
    });
    await Promise.all([1,2,3].map(async()=>{for (let job;(job=jobs.shift());) await job();}));
    assert.equal(found.length,0,found.length+" de "+looked+"\n"+found.slice(0,60).join("\n"));

    // Turning: the same game, selection, clocks and reading point, and the standing layout exactly as before.
    const context=await browser.newContext({viewport:{width:360,height:786},serviceWorkers:"block",hasTouch:true}), page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(url);
    await page.evaluate(async setup=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();(0,eval)(setup);},setup);
    const shape=()=>page.evaluate(()=>{const walk=e=>[...e.children].filter(x=>x.id||x.className).map(x=>(x.id||x.tagName)+(x.id==="board"||x.id==="msg"?"":"("+walk(x)+")")).join();return walk(document.querySelector("#appMain"))+[...document.querySelectorAll("#gameTools button,#reviewTools button")].map(b=>b.id+b.textContent).join();});
    await page.evaluate("(async()=>{await leave();"+bot+"})()");
    await page.locator("#board [data-square=d2]").click();
    const state=()=>page.evaluate(()=>({fen:g.fen(),moves:g.history().join(),sel,left:Math.round(currentTime("w")/1000),marked:document.querySelectorAll("#board .sel").length}));
    const before=await state(), standing=await shape();assert.equal(before.sel,"d2");
    for (let turn=0;turn<3;turn++) {
      await page.setViewportSize({width:786,height:360});await page.waitForTimeout(80);
      const flat=await state();assert.deepEqual({...flat,left:0},{...before,left:0});assert(before.left-flat.left<=4,"relógio");
      assert.equal(await page.locator("#msg").textContent(),"Sua vez");
      assert.equal(await page.locator("#gameScore td.last").textContent(),"Bc5");
      await page.setViewportSize({width:360,height:786});await page.waitForTimeout(80);
      assert.equal(await shape(),standing,"em pé, tudo volta ao lugar");assert.equal((await state()).sel,"d2");
    }
    await page.locator("#board [data-square=d4]").click();assert.equal(await page.evaluate(()=>g.history().length>=7),true);
    // Reading in the middle of a long lesson text.
    await page.evaluate("(async()=>{await leave();openLearn('masters');await pause(300);$('[data-master]').click();await pause(200)})()");
    const read=()=>page.evaluate(()=>{const a=document.querySelector(boardFlat.on?"#sidePanel":"#appMain");return {top:a.scrollTop,max:a.scrollHeight-a.clientHeight};});
    await page.setViewportSize({width:786,height:360});await page.waitForTimeout(80);
    await page.evaluate(()=>{document.querySelector("#sidePanel").scrollTop=120;});await page.waitForTimeout(200);const point=await read();assert(point.top>0,"há o que rolar");
    await page.setViewportSize({width:360,height:786});await page.waitForTimeout(200);
    await page.setViewportSize({width:786,height:360});await page.waitForTimeout(200);
    assert(Math.abs((await read()).top-point.top)<=1,"a rolagem volta ao mesmo ponto");
    // Starting to read standing up: the same text is on the screen lying down, and turning back returns to it.
    const highest=()=>page.evaluate(()=>{const top=document.querySelector(boardFlat.on?"#sidePanel":"#appMain").getBoundingClientRect().top;return [...document.querySelectorAll("#sidePanel :is(p,h2,h3,summary,button,tr,li)")].filter(node=>node.getClientRects().length&&node.getBoundingClientRect().top>=top-3).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0].textContent.trim();});
    for (const start of [250,900]) {
      await page.setViewportSize({width:360,height:786});await page.waitForTimeout(200);
      await page.evaluate(top=>{dispatchEvent(new PointerEvent("pointerdown"));document.querySelector("#appMain").scrollTop=top;},start);await page.waitForTimeout(250);
      const reading=await highest(), standing=await read();assert.equal(standing.top,start);
      await page.setViewportSize({width:786,height:360});await page.waitForTimeout(200);
      assert.equal(await highest(),reading,"deitado, o mesmo trecho");
      await page.setViewportSize({width:360,height:786});await page.waitForTimeout(200);
      assert(Math.abs((await read()).top-start)<=1,"em pé, a mesma posição");
    }

    // A tablet lying down: the same idea, everything on the screen.
    const tablet=await browser.newContext({viewport:{width:1280,height:752},serviceWorkers:"block",hasTouch:true,isMobile:true}), wide=await tablet.newPage();
    await wide.goto(url);await wide.evaluate(async setup=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();(0,eval)(setup);},setup);
    for (const [name,code] of Object.entries(scenes)) if (!/revisão|refazer|variante/.test(name)) for (const [width,height] of [[1280,752],[1024,700]]) {
      await wide.setViewportSize({width,height});await wide.evaluate("(async()=>{await leave();"+code+";await pause(150)})()");
      const m=await wide.evaluate(measure);
      assert.equal(await wide.evaluate(()=>document.documentElement.dataset.boardFlat),"tablet");
      assert(m.b.height>=Math.min(height*.9,width*.58)&&m.b.top>=0&&m.b.bottom<=height&&!m.covered.length,name+" no tablet "+JSON.stringify([width,m.b,m.covered.slice(0,2)]));
      assert(m.s.left>=m.b.right+7&&m.s.right<=width&&m.wide<=0&&m.high<=1&&!m.header&&(m.me===null||m.me<=height-8),name+" no tablet "+JSON.stringify([width,m.s,m.wide,m.high,m.me]));
    }
    assert.deepEqual(errors,[]);
    console.log("OK tabuleiro deitado: "+looked+" telas medidas, giro e tablet");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
