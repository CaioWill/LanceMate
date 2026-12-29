// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// What a new person found while using the chess part, one check per finding. The game is the one they played, with the numbers the engine gave.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const truth=require("./fixtures/review-truth.json");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}), failures=[], errors=[];
  const only=process.env.ONLY?.split(",");
  const visit=async(width=384,height=781,letter="normal",language="pt-BR")=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage();page.setDefaultTimeout(9000);page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,url);
    await page.evaluate(({letter,language})=>{prefs.autoAnalysis="off";prefs.coach="off";prefs.botDelay="0";prefs.textSize=letter;prefs.language=language;applyPrefs();},{letter,language});
    return page;
  };
  const check=async(name,body)=>{
    if (only&&!only.includes(name)) return;
    const page=await visit();
    try {await body(page);if (process.env.LANCE_SHOW) console.log("ok   "+name);}
    catch (error) {failures.push(name+": "+error.message.split("\n").slice(0,6).join(" | "));if (process.env.LANCE_SHOW) console.log("FALHA "+failures.at(-1));}
    await page.context().close();
  };
  const tapMove=async(page,...squares)=>{for (const square of squares) await page.locator('#board [data-square="'+square+'"]').click();};
  const start=async(page,mode="2p")=>{
    await page.evaluate(()=>selectTab("jogar"));
    await page.locator('#playSetup [data-m="'+mode+'"]').click();
    await page.locator("#playSetup button",{hasText:/Sem relógio/}).first().click();
    if (await page.locator("#startConfigured").isVisible().catch(()=>false)) await page.locator("#startConfigured").click();
    await page.waitForFunction(()=>gameInProgress());
  };
  const saveGame=(page,rows)=>page.evaluate(async({mv,rows})=>{
    await historyReady;const at=Date.now()-DAY;
    await addHistoryGame({m:"bot",c:"w",opponent:"Maia",r:"Pretas venceram",mv,an:structuredClone(rows),av:ANALYSIS_VERSION,playedAt:at,d:new Date(at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),finish:{headline:"Pretas venceram",reason:"Abandono"}});
    await historyWrites;
  },{mv:truth.mv,rows});
  const seen=page=>page.evaluate(()=>{const box=document.querySelector("#msg").getBoundingClientRect(),nav=document.querySelector("#appNav").getBoundingClientRect(),end=nav.height&&nav.top>300?nav.top:innerHeight;
    return {top:Math.round(box.top),end:Math.round(end),ok:box.top>=0&&box.top+Math.min(box.height,56)<=end+1,text:document.querySelector("#msg").innerText};});

  await check("P1",async page=>{
    await saveGame(page,truth.rows);
    const said=await page.evaluate(()=>{openHistoryGame(H[0]);R.self=false;R.tutor=true;const at=ply=>{go(ply);return document.querySelector("#msg").innerText.replace(/\s+/g," ");};return H[0].mv.map((_,index)=>at(index+1));});
    // Black took the knight's way on move 10: what the engine feared after 9. d3 did not happen, and the text says so.
    assert.match(said[8],/Na partida isso não aconteceu: veio Cg4\./);
    if (process.env.LANCE_SAY) console.log(said.map((text,index)=>truth.mv[index]+": "+text).join("\n"));
    for (const [index,text] of said.entries()) {
      assert.doesNotMatch(text,/fez a captura|Você jogou/,"told as if it had happened: "+truth.mv[index]);
      if (index%2&&truth.rows[index].cls>=4&&truth.rows[index].sure!==undefined) {assert.match(text,/Lance do adversário/,"whose move: "+truth.mv[index]);assert.doesNotMatch(text,/\bvocê\b/i,"blames the reader: "+truth.mv[index]);}
    }
  });
  await check("P2",async page=>{
    // Games already saved are named again too.
    await saveGame(page,truth.rows.map(({given,...row},index)=>given?{...row,cls:2,drop:1,acc:96}:row));
    const rows=await page.evaluate(()=>{validAnalysis(H[0]);return H[0].an.map(row=>row.cls);});
    assert.deepEqual([rows[16],rows[20],rows[18]],[5,5,2]);
  });
  await check("P3",async page=>{
    await saveGame(page,truth.first);
    const text=await page.evaluate(()=>{const game=H[0];validAnalysis(game);const box=document.createElement("div");box.innerHTML=tutorAfterGame(game,null);return box.innerText||box.textContent;});
    assert.doesNotMatch(text,/Nenhum erro claro/);assert.match(text,/Lance \d+: /);
  });
  await check("P4",async page=>{
    for (const [width,height,letter] of [[384,781,"normal"],[320,640,"extra"],[800,1280,"normal"]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(letter=>{prefs.textSize=letter;applyPrefs();selectTab("aprender");openLearn("puzzles");},letter);
      await page.evaluate(()=>pickPuzzle("beginner"));await page.waitForFunction(()=>puzzle&&!lock);
      await page.locator("#puzzleHint").click();await page.waitForTimeout(600);
      let box=await seen(page);assert(box.ok,"hint off the screen at "+width+": "+JSON.stringify(box));
      await tapMove(page,...await page.evaluate(()=>{const good=Object.keys(puzzle.node),move=g.moves({verbose:true}).find(move=>!good.includes(moveCode(move))&&!move.san.endsWith("#")&&!move.captured&&!move.promotion);return [move.from,move.to];}));
      await page.waitForTimeout(1300);
      box=await seen(page);assert(box.ok,"answer off the screen at "+width+": "+JSON.stringify(box));
    }
  });
  const chapter=page=>page.evaluate(async()=>{selectTab("aprender");openBook(BOOKS[0].id);await openGuide("book",BOOKS[0].id+"/"+BOOKS[0].chapters[0].id,{card:0});return studio.guide.cards.findIndex(card=>card.k==="ask");});
  const wrong=page=>page.evaluate(()=>{const card=studio.guide.cards[studio.guide.index];return g.moves({verbose:true}).find(move=>!card.ok[move.san]&&!move.captured&&!move.san.includes("+")).san;});
  await check("P5",async page=>{
    const ask=await chapter(page);await page.evaluate(index=>guideCard(index),ask);
    await page.evaluate(san=>guideMove(g.moves({verbose:true}).find(move=>move.san===san)),await wrong(page));
    const got=await page.evaluate(async()=>{const id=studio.guide.id,right=Object.keys(studio.guide.cards[studio.guide.index].ok)[0];await openGuide("book",id);guideMove(g.moves({verbose:true}).find(move=>move.san===right));return [studio.guide.right,studio.guide.wrong];});
    assert.deepEqual(got,[0,1],"the first answer counts, also after leaving");
  });
  await check("P6",async page=>{
    const ask=await chapter(page);await page.evaluate(index=>guideCard(index),ask);
    await page.evaluate(san=>guideMove(g.moves({verbose:true}).find(move=>move.san===san)),await wrong(page));
    let box=await seen(page);assert.match(box.text,/^\s*(Ainda não|Not yet)/);
    assert(await page.evaluate(()=>document.querySelector("#msg").innerText.replace(/\s+/g," ").includes(guideWords(studio.guide.cards[studio.guide.index].text).replace(/\s+/g," ").slice(0,40))),"the question goes along");
    await page.evaluate(()=>guideMove(g.moves({verbose:true}).find(move=>move.san===Object.keys(studio.guide.cards[studio.guide.index].ok)[0])));
    assert.match((await seen(page)).text,/^\s*(Certo|Isso|Exato|Muito bem|Perfeito)/i);
  });
  await check("P7",async page=>{
    // An answer given on the board, and the summary at the end, are read without looking for them.
    const free=async where=>{await page.waitForTimeout(700);
      const box=await page.evaluate(()=>{const box=document.querySelector("#msg").getBoundingClientRect(),bar=document.querySelector(".guide-actions")?.getBoundingClientRect();return [box.top,Math.min(box.bottom,box.top+90),Math.min(bar?.height?bar.top:innerHeight,innerHeight)].map(Math.round);});
      assert(box[0]>=0&&box[1]<=box[2]+1,"the text is behind the buttons "+where+": "+box);};
    for (const [width,height,letter] of [[384,781,"normal"],[320,640,"extra"]]) {
      await page.setViewportSize({width,height});await page.evaluate(letter=>{prefs.textSize=letter;applyPrefs();},letter);
      const ask=await chapter(page);await page.evaluate(index=>{guideCard(index);document.querySelector("#appMain").scrollTop=0;},ask);
      await tapMove(page,...await page.evaluate(()=>{const card=studio.guide.cards[studio.guide.index],move=g.moves({verbose:true}).find(move=>!card.ok[move.san]&&!move.captured&&!move.san.includes("+"));return [move.from,move.to];}));
      await free("after an answer at "+width);
      await page.evaluate(()=>{guideCard(studio.guide.cards.length-1);if (studio.guide.cards[studio.guide.index].k==="ask") guideReveal();});await page.locator("#guideNext").click();await free("at the end at "+width);
    }
  });
  await check("P8",async page=>{
    await chapter(page);
    const text=await page.evaluate(()=>studio.guide.cards.map(card=>[card.text,...(card.line??[]).map(step=>step.text)].map(part=>part&&guideWords(part)).join(" ")).join(" "));
    assert.match(text,/toque/i);assert.match(text,/torre/i);assert.match(text,/T (é|para)|letra/i);
  });
  await check("P9",async page=>{
    await chapter(page);await page.evaluate(async()=>{guideCard(2);await guideQueue;});
    await page.reload();await page.waitForFunction(()=>typeof openLearn==="function"&&document.documentElement.dataset.startup===undefined);
    await page.evaluate(async()=>{await historyReady;await playerStudy.ensure?.();selectTab("aprender");learnMode="path";openLearn("home");});
    // The chapter left in the middle is the next step of the path: one button, not two.
    assert.equal(await page.locator('[data-learn-action="resume-guide"]').count(),0);
    await page.locator('[data-learn-action="journey-next"]').click();
    await page.waitForFunction(()=>studio?.guide?.kind==="book"&&studio.guide.index===2);
    await page.evaluate(()=>window.lanceNativeBack());await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>LEARN_SECTIONS.curriculum[1]===LEARN_SECTIONS.masters[1]||!/Livros/.test(LEARN_SECTIONS.masters[1])),false,"lessons and books are explained");
  });
  await check("P10",async page=>{
    await page.evaluate(()=>{selectTab("aprender");openLearn("training");openDiagnosticProgress();});
    for (let index=0;index<6;index++) {await page.waitForFunction(at=>studio?.index===at&&!studio.saving,index);await page.locator("#diagnosticSkip").click();}
    await page.waitForFunction(()=>learnSection==="training"&&document.querySelector("#tutorDiagnosticAnswers"));await page.waitForTimeout(300);
    const got=await page.evaluate(()=>{const card=document.querySelector("#tutorNext"),box=card.getBoundingClientRect();return {open:document.activeElement===card.querySelector("h2"),top:box.top<innerHeight&&box.bottom>0,plan:document.querySelector("#tutorNext").innerText};});
    assert(got.open&&got.top,"the suggestion is not what the player sees first");assert.doesNotMatch(got.plan,/Nada se repetiu/);assert.match(got.plan,/diagnóstico/);
  });
  await check("P11",async page=>{
    const sides=await page.evaluate(async()=>{const bad=[];selectTab("aprender");for (const opening of OP.filter(item=>!item.personal&&item.fit)) {openLearn("openings");if (!await openGuide("opening",opening.id,{card:0})) {bad.push(opening.id+"?");continue;}for (let index=0;index<studio.guide.cards.length;index++) {guideCard(index);if (flip!==(opening.lado==="b")) bad.push(opening.id+":"+index);}}return bad;});
    assert.deepEqual(sides,[]);
  });
  await check("P12",async page=>{
    // The rook is handed over: the exercise ends and says why.
    const text=await page.evaluate(async()=>{selectTab("aprender");openLearn("endings");await openGuide("ending","escada",{card:0});guideCard(studio.guide.cards.findIndex(card=>card.k==="play"));
      const replies=["Kc5","Kxb5"];
      evalFen=async fen=>{const board=new Chess(fen),reply=board.move(replies.find(san=>new Chess(fen).move(san)));return {best:moveCode(reply),cp:-50,mate:null,pv:[moveCode(reply)],source:STOCKFISH_SOURCE,depth:12};};
      for (const san of ["Rb4","Rb5+"]) await guidePlayMove(g.moves({verbose:true}).find(move=>move.san===san));
      return [studio.done,document.querySelector("#msg").innerText].join("|");});
    assert.match(text,/^true/);
    assert.match(text,/torre/i);
  });
  await check("P13",async page=>{
    const got=await page.evaluate(async()=>{selectTab("aprender");openLearn("puzzles");const ratings=[];for (let index=0;index<12;index++) {puzzle=null;pickPuzzle("tutor");for (let wait=0;wait<60&&!puzzle;wait++) await new Promise(done=>setTimeout(done,100));ratings.push(puzzle?.rating??null);}return ratings;});
    const known=got.filter(Number.isFinite);assert(known.length>=8,"puzzles: "+got);
    assert(Math.max(...known)<=1080,"above the level: "+known);
  });
  await check("P14",async page=>{
    await start(page,"bot");await page.waitForFunction(()=>!lock&&g.turn()===BS.c);
    const [from,to]=await page.evaluate(()=>{const move=g.moves({verbose:true}).find(item=>item.piece==="p");return [move.from,move.to];});
    await tapMove(page,from,to);await page.waitForFunction(()=>!lock&&g.history().length>=2&&g.turn()===BS.c);
    const before=await page.evaluate(()=>RT.me);
    await page.locator("#abandonGame").click();
    const points=Number((await page.locator("#leaveDialog p").textContent()).match(/cai (\d+)/)?.[1]);
    await page.locator("#confirmLeave").click();await page.locator("#openResultReview").waitFor();
    assert.equal(await page.evaluate(()=>RT.me),before-points,"the warning tells the real price");
    assert.equal(await page.evaluate(()=>[Boolean(outcome),matchOpen,H[0].finish?.reason].join()),"true,true,Abandono");
    await require("./navigation-helpers.cjs").closeEndCard(page,false);await page.locator("#openResultReview").click();await page.waitForFunction(()=>tab==="rev"&&R?.g===H[0]);
  });
  await check("P15",async page=>{
    await start(page);await tapMove(page,"e2","e4");await tapMove(page,"e7","e5");
    await page.locator("#gameFocusBack").click();await page.locator("#pauseLeave").click();
    await page.waitForFunction(()=>!matchOpen);
    assert.equal(await page.evaluate(()=>H.length),0,"nothing goes to the history");
    await page.locator('#openMatch [data-open-match="resume"]').click();await page.waitForFunction(()=>matchOpen);
    assert.deepEqual(await page.evaluate(()=>g.history()),["e4","e5"]);
    await tapMove(page,"g1","f3");assert.equal(await page.evaluate(()=>g.history().length),3);
  });
  await check("P16",async page=>{
    await page.evaluate(()=>selectTab("jogar"));await page.locator('#playSetup [data-m="bot"]').click();
    const text=await page.locator("#playSetup").innerText();
    assert.match(text,/Começando agora\?/);assert.doesNotMatch(text,/começa com 15:00/);
  });
  await check("P17",async page=>{
    await start(page);const marked=()=>page.evaluate(()=>[...document.querySelectorAll("#board .chk")].map(node=>node.dataset.square));
    for (const [from,to] of [["e2","e4"],["f7","f6"]]) await tapMove(page,from,to);
    assert.deepEqual(await marked(),[]);await tapMove(page,"d1","h5");assert.deepEqual(await marked(),["e8"]);
    await tapMove(page,"g7","g6");assert.deepEqual(await marked(),[]);
  });
  await check("P18",async page=>{
    for (const [width,height] of [[384,781],[320,640]]) {
      await page.setViewportSize({width,height});await start(page);
      const top=()=>page.evaluate(()=>{const box=document.querySelector("#board").getBoundingClientRect();return Math.round(box.top+document.querySelector("#appMain").scrollTop);});
      const before=await top();for (const [from,to] of [["e2","e4"],["d7","d5"],["e4","d5"],["d8","d5"]]) await tapMove(page,from,to);
      assert(Math.abs(await top()-before)<=1,"the board moved at "+width+": "+before+" to "+await top());
      await page.evaluate(()=>{TK++;matchOpen=false;outcome=null;selectTab("aprender");});
    }
  });
  await check("P19",async page=>{
    await saveGame(page,truth.rows);
    await page.evaluate(()=>{selectTab("hist");document.querySelector("#appMain").scrollTop=300;openHistoryGame(H[0]);});await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>document.querySelector("#appMain").scrollTop),0);
    await page.evaluate(()=>{R.self=false;R.tutor=true;go(3);});
    const move=page.locator("#ml [data-review-ply]").nth(8);await move.scrollIntoViewIfNeeded();await move.click();await page.waitForTimeout(300);
    const box=await page.evaluate(()=>{const box=document.querySelector("#board").getBoundingClientRect(),area=document.querySelector("#appMain").getBoundingClientRect();return [box.top-area.top,innerHeight-box.bottom].map(Math.round);});
    assert(box[0]>=-1&&box[1]>=-1,"the board is off the screen: "+box);
  });
  await check("P20",async page=>{
    await chapter(page);await page.locator(".content-report-action:visible").first().click();
    const box=page.locator("dialog.content-report-dialog");await box.waitFor();
    assert((await box.locator("[data-kind]").count())<=8);
    const text=await box.innerText();assert.doesNotMatch(text,/Semântica|c812f3d|schema|legacy/);
    // P21: what was typed is still there after going back.
    await box.locator("textarea").fill("A frase ficou estranha.");await box.locator("[data-kind=texto]").click();await box.getByRole("button",{name:"Voltar"}).click();
    await page.locator(".content-report-action:visible").first().click();
    assert.equal(await box.locator("textarea").inputValue(),"A frase ficou estranha.","P21");
    await box.getByRole("button",{name:"Guardar relato"}).click();await box.getByText("Relato guardado").waitFor();
    const [saved]=await page.evaluate(()=>JSON.parse(localStorage.getItem("lcContentReports")));
    assert.deepEqual([saved.categoria,saved.estado],["texto","guardado"]);assert.match(saved.item,/^library:book:/);
    await box.getByRole("button",{name:"Voltar"}).click();await page.evaluate(()=>selectTab("more"));
    await page.locator("#moreReports").click();await box.getByText("A frase ficou estranha.").waitFor();
  });
  await check("P22",async page=>{
    await start(page);await tapMove(page,"e2","e4");
    await page.locator("#match .content-report-action").click();const box=page.locator("dialog.content-report-dialog");await box.waitFor();
    await box.locator("[data-kind=outro]").click();await box.getByRole("button",{name:"Guardar relato"}).click();await box.getByText("Relato guardado").waitFor();
    assert.doesNotMatch(await page.evaluate(()=>JSON.stringify({...JSON.parse(localStorage.getItem("lcContentReports"))[0],id:"",data:""})),/e4|Jogador|rnbq/,"nothing of the game goes along");
  });
  await check("P23",async page=>{
    await page.evaluate(()=>selectTab("more"));await page.locator("#moreCommunity").click();await page.waitForTimeout(500);
    const text=await page.locator("#appMain").innerText();
    assert.match(text,/Comunidade/);assert.match(text,/Sugira conteúdo/);assert.doesNotMatch(text,/Conta indisponível/);
  });
  /* Second pass, with the games two other people played. Numbers of the engine for A, move 6, and B, move 9. */
  const GAME_A="e4 e6 Qh5 Bb4 Nf3 Nc6 Qe5 Nxe5 Nxe5 Nf6 Nxf7 Kxf7 e5 Ne4".split(" "), GAME_B="e4 e5 Nf3 Nf6 Bc4 Nc6 Bxf7+ Kxf7 O-O Bc5 d4 exd4 Ng5+ Kg6 Nxh7 Nxh7 Bg5 Kxg5 Qh5+ Kxh5".split(" ");
  await check("R6",async page=>{
    // Whoever takes, the piece on f2 is gone.
    const said=await page.evaluate(()=>{const [point,path]=Object.entries(TUTOR_PATHS).find(([,path])=>Object.values(path.facts??{fact:path.fact??""}).some(fact=>JSON.stringify(fact).includes("{reply}"))), fact=Object.keys(path.facts??{}).find(name=>JSON.stringify(path.facts[name]).includes("{reply}"))??"";
      return ["Rxf2","Bxf2+","a3","Nxf2"].map(next=>tutorPlayedNote({point,fact,reply:"Nxf2"},next));});
    assert.match(said[0],/do mesmo jeito/);assert.match(said[1],/do mesmo jeito/);assert.match(said[2],/não aconteceu/);assert.match(said[3],/foi isso/);
  });
  await check("R7",async page=>{
    for (const [width,height,letter] of [[384,781,"normal"],[320,640,"extra"],[800,1280,"normal"],[1280,800,"normal"]]) {
      await page.setViewportSize({width,height});
      const bad=await page.evaluate(async letter=>{
        prefs.textSize=letter;applyPrefs();selectTab("aprender");openLearn("openings");await new Promise(done=>setTimeout(done,150));
        [...document.querySelectorAll("#lib button.task")].find(node=>/Italiana/.test(node.textContent)).click();await new Promise(done=>setTimeout(done,250));
        const main=document.querySelector("#appMain").getBoundingClientRect(), box=node=>node.getBoundingClientRect(), out=[];
        const words=node=>{const range=document.createRange();range.selectNodeContents(node);return range.getBoundingClientRect();};
        const title=words(document.querySelector(".opening-detail h1")), report=box(document.querySelector(".opening-detail .content-report-action svg"));
        if (report.left<title.right&&report.right>title.left&&report.top<title.bottom&&report.bottom>title.top) out.push("the ! is over the title");
        for (const node of document.querySelectorAll("#lib p,#openingGuide")) {const {left,right,width}=box(node);if (left<main.left||right>main.right+1) out.push("cut: "+node.textContent.slice(0,20));if (width<Math.min(280,main.width*.7)) out.push("narrow: "+Math.round(width)+" "+node.textContent.slice(0,20));}
        return out;
      },letter);
      assert.deepEqual(bad,[],"at "+width);
    }
  });
  await check("R8",async page=>{
    const got=await page.evaluate(({A,B})=>{
      const at=(game,ply)=>{const board=new Chess();for (const san of game.slice(0,ply)) board.move(san);return board;};
      const row=(san,best,actual,bestLine,numbers)=>({san,from:"",to:"",b:{san:best[0],from:best[1],to:best[2]},cls:2,acc:97,drop:1,actual,bestLine,provisional:false,theme:"material",...numbers});
      const rows=[[at(A,10),row("Nxf7",["Cf3","e5","f3"],["Rxf7","e5","Ce4"],["Cf3","d5"],{before:-664,after:-724,gain:0,change:-220})],
        [at(B,16),row("Bg5",["Bf4","c1","f4"],["Rxg5","Dh5+"],["Bf4","d6"],{before:-515,after:-719,gain:0,change:-330})],
        [at(B,18),row("Qh5+",["h4+","h2","h4"],["Rxh5"],["h4+","Rh6"],{before:-628,after:-2093,gain:0,change:-900})]];
      return rows.map(([board,row])=>{markGiven(board,row);return [row.cls,tutorCause(board,row)?.piece];});
    },{A:GAME_A,B:GAME_B});
    assert.deepEqual(got,[[5,"n"],[5,"b"],[6,"q"]]);
  });
  await check("R13",async page=>{
    const got=await page.evaluate(()=>{
      const box=document.createElement("div"), item=times=>({title:"Peças sem defesa",facts:["Fato."],times});
      return [1,3].map(times=>{box.innerHTML="";renderTutorPathEvidence(box,{watch:[item(times)],active:[],done:[]});return box.textContent;});});
    assert.match(got[0],/Só uma vez/);assert.doesNotMatch(got[1],/Só uma vez|isolado/);assert.match(got[1],/3 vezes/);
  });
  await check("R14",async page=>{
    // The table names the moves of both sides: while one of them may still change, the review says so, and then reads it by itself.
    await saveGame(page,truth.rows.map(({sure,...row},index)=>index%2?row:{...row,sure:row.cls>=4?1:undefined}));
    const waiting=await page.evaluate(()=>{const kept=confirmMistake;confirmMistake=async(fen,san)=>{await new Promise(done=>setTimeout(done,50));const row=structuredClone(R.an.find((item,ply)=>item.san===san&&fenAt(ply)===fen));return {row,known:true};};window.restore=kept;
      openHistoryGame(H[0]);R.self=false;show();return [R.an.filter((row,ply)=>ply%2&&row.cls>=4).length,document.querySelector("#analysisStatus").innerText];});
    assert(waiting[0]>1);assert.match(waiting[1],/ainda confere \d+ lances?/);
    await page.waitForFunction(()=>R.an.every(row=>!(row.cls>=4)||row.sure!==undefined),null,{timeout:20000});
    assert.match(await page.locator("#analysisStatus").innerText(),/Análise concluída/);
  });
  await check("R15",async page=>{
    await saveGame(page,truth.rows);
    const seen=await page.evaluate(async()=>{openG(0);await new Promise(done=>setTimeout(done,300));const box=document.querySelector("#msg").getBoundingClientRect();return {text:document.querySelector("#msg").innerText,top:box.top,note:Boolean(document.querySelector("#studyNote")?.checkVisibility())};});
    assert(!seen.note,"it opens on an empty notebook");assert.match(seen.text,/O que mais custou/i);assert(seen.top<781,"the review is off the screen");
    assert.doesNotMatch(await page.locator("#reviewPhases").innerText(),/motor/i);
  });
  await check("R16",async page=>{
    const got=await page.evaluate(()=>{const review=diagnosticLessonReview(DIAGNOSTIC_TASKS.map(()=>"missed"));return [review.index,DIAGNOSTIC_TASKS[review.index].area,DIAGNOSTIC_TASKS.filter(task=>!CURRICULUM_LESSONS[task.lesson]).length];});
    assert.deepEqual(got,[0,"Regras",0]);
  });
  await check("R17",async page=>{
    const got=await page.evaluate(()=>{
      // Always following the hint, against every defence: mate, never a move of the king, never a rook lost.
      const known=new Map();
      const longest=(fen,path)=>{
        const key=fen.split(" ")[0];if (known.has(key)) return known.get(key);if (path.includes(key)) return Infinity;
        const board=new Chess(fen), move=ladderMove(board);if (move?.piece!=="r") return Infinity;board.move(move);let worst=1;
        if (!board.in_checkmate()) {if (board.game_over()) return Infinity;for (const reply of board.moves({verbose:true})) {if (reply.captured) return Infinity;const next=new Chess(board.fen());next.move(reply);worst=Math.max(worst,1+longest(next.fen(),[...path,key]));}}
        known.set(key,worst);return worst;};
      return ["8/8/8/3k4/8/8/R7/1R4K1 w - - 0 1","8/8/2k5/8/R7/8/8/1R4K1 w - - 0 1","8/8/8/8/3k4/8/1R6/R5K1 w - - 0 1"].map(fen=>longest(fen,[]));});
    assert(got.every(moves=>moves<=12),"moves to mate: "+got);
    const hint=await page.evaluate(async()=>{selectTab("aprender");openLearn("endings");await openGuide("ending","escada",{card:0});guideCard(studio.guide.cards.findIndex(card=>card.k==="play"));await guidePlayHint();return document.querySelector("#msg").innerText;});
    assert.match(hint,/T[a-h]\d/);assert.doesNotMatch(hint,/\bR[a-h]\d/);
  });
  await check("R18",async page=>{
    const got=await page.evaluate(()=>[["4k3/8/8/8/1b6/8/3P4/4K3 w - - 0 1","d2","d4"],["4k3/8/8/8/1b6/8/3P4/4K3 w - - 0 1","d2",null],["4r1k1/8/8/8/8/8/P7/4K3 w - - 0 1","a2","a3"],["6k1/8/8/8/8/8/P7/R3K3 w - - 0 1","a1","c3"],["6k1/8/8/8/8/8/P7/R3K3 w - - 0 1","a1","a4"],["3r2k1/8/8/8/8/8/P7/4K3 w - - 0 1","e1","d1"],["6k1/8/8/8/8/8/P7/R3K3 w - - 0 1","a1","b1"]].map(([fen,from,to])=>moveRefusal(new Chess(fen),from,to)));
    assert.match(got[0],/peão de d2 não pode sair.*bispo de b4/i);assert.equal(got[1],got[0]);assert.match(got[2],/xeque.*torre de e8/);assert.match(got[3],/linha reta/);assert.match(got[4],/no caminho/);assert.match(got[5],/torre de d8 ataca/);assert.equal(got[6],"");
    await start(page);await tapMove(page,"g1","g3");
    const note=page.locator("#moveRefusal");assert.match(await note.innerText(),/em L/);
    assert.equal(await page.evaluate(()=>g.history().length),0);await tapMove(page,"e2");assert.equal(await note.count(),0);
    const before=page.viewportSize();
    for (const [width,height,size] of [[384,800,"normal"],[320,640,"extra"],[844,390,"normal"],[800,1280,"normal"],[1280,800,"normal"]]) {
      await page.setViewportSize({width,height});await page.evaluate(size=>{prefs.textSize=size;applyPrefs();},size);await page.waitForTimeout(250);
      await tapMove(page,"g1","g3");
      const seen=await page.evaluate(()=>{const n=document.querySelector("#moveRefusal"),r=n.getBoundingClientRect(),b=document.querySelector("#board").getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;n.style.pointerEvents="auto";const top=document.elementFromPoint(x,y)===n;
        return {place:n.dataset.place,top,over:Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1,out:r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5,wide:document.documentElement.scrollWidth>innerWidth};});
      if (process.env.LANCE_REFUSAL_PHOTOS) await page.screenshot({path:process.env.LANCE_REFUSAL_PHOTOS+"/recusa-"+width+"x"+height+".png"});
      assert.deepEqual([seen.top,seen.over,seen.out,seen.wide],[true,false,false,false],width+"x"+height+" "+JSON.stringify(seen));
      await tapMove(page,"e2");await tapMove(page,"e2");
    }
    await page.setViewportSize(before);
    // It is about one position of one exercise: leaving by any way takes it along, and it does not come back.
    await page.setViewportSize({width:384,height:832});await page.evaluate(()=>{prefs.textSize="normal";applyPrefs();});
    const lesson=(id,fen)=>page.evaluate(([id,fen])=>startPuzzle({id,fen,rating:600,total:1,tree:{a1a8:null},theme:"mate",themes:["mate"]}),[id,fen]);
    for(const [name,leave] of [["Android back",()=>window.lanceNativeBack()],["browser back",()=>history.back()],["home",()=>openLearn("home")],["another tab",()=>selectTab("jogar")],["another exercise",()=>startPuzzle({id:"r18b",fen:"6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",rating:600,total:1,tree:{d1d8:null},theme:"mate",themes:["mate"]})]]){
      await page.evaluate(()=>{selectTab("aprender");openLearn("training");});await lesson("r18a","6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1");await page.waitForTimeout(450);
      await page.evaluate(()=>{tap("f2");tap("f5");});assert.equal(await note.count(),1,name+": told");
      await page.evaluate(leave);
      for(const wait of [250,900]){await page.waitForTimeout(wait);assert.equal(await page.evaluate(()=>document.querySelector("#moveRefusal")?.checkVisibility()??false),false,name+": it went away");}
    }
  });
  await check("R19",async page=>{
    const got=await page.evaluate(async()=>{
      await historyReady;arena.session={format:"simultaneous",rating:1200};
      for (const human of ["w","b"]) {const board=newArenaBoard([0,0],human,0);board.rating=human==="w"?800:1000;
        for (const san of human==="w"?["e4","e5","Bc4","Nc6","Qh5","Nf6","Qxf7#"]:["f3","e5","g4","Qh4#"]) arenaMoveOn(board,san);}
      arena.session=null;await historyWrites;
      return H.map(game=>[historyTitle(game),game.r,historyColor(game),game.finish.reason,game.mv.length].join("|"));});
    assert.deepEqual(got,["Arena · Maia 1000|Pretas venceram|b|Xeque-mate|4","Arena · Maia 800|Brancas venceram|w|Xeque-mate|7"]);
  });
  await check("R20",async page=>{
    const lessons=()=>page.evaluate(()=>Object.keys(CURRICULUM_LESSONS).filter(id=>Number.isFinite(curriculumProgress(id).practiceAt)).length);
    await page.evaluate(async()=>{for (const id of Object.keys(CURRICULUM_LESSONS).slice(0,3)) await saveCurriculumProgress(id,{practiceAt:Date.now()-DAY});});
    const before=await lessons();assert(before>=3);
    const again=async(key,value)=>{await page.evaluate(([key,value])=>localStorage.setItem(key,value),[key,value]);await page.reload();await page.waitForFunction(()=>typeof openLearn==="function"&&document.documentElement.dataset.startup===undefined);await page.evaluate(()=>historyReady);};
    await again("lcIdentityScopeV1","estragado");
    assert.equal(await lessons(),before,"the progress is still shown");
    assert.equal(await page.evaluate(()=>localStorage.getItem("lcGuardado.lcIdentityScopeV1")),"estragado");
    await again("lc",'{"ver":');
    await page.locator("#noticeBanner").waitFor();assert.match(await page.locator("#noticeBanner").innerText(),/não abriu[\s\S]*cópia de segurança/);
    assert.deepEqual(await page.evaluate(()=>[localStorage.getItem("lcGuardado.lc"),save({activity:"lesson",now:Date.now()})]),['{"ver":',true],"kept aside, and the new one is written");
  });
  await check("R21",async page=>{
    // The queen given on move 4 and almost everything after it, among many easy moves.
    const got=await page.evaluate(()=>{
      const cost=[3,-31,38,59,25,-28,70,747,-710,687,-664,724,-715,741,-623,713,-631,739,-711,744,-654,720,-628,791,-794,861,-772,1095,-714,1042,-1052,1156,-1069,1091,-1111,1960,-2024,2093];
      const board=new Chess(), mv="e4 e6 Qh5 Bb4 Nf3 Nc6 Qe5 Nxe5 Nxe5 Nf6 Nxf7 Kxf7 e5 Ne4 Nc3 Qh4 Nxe4 Qxe4+ Be2 Qxc2 O-O Bxd2 Bh5+ g6 Bxd2 gxh5 Rac1 Qxb2 Rxc7 Qxd2 h3 Qxa2 Rd1 Qa4 Rcxd7+ Bxd7 Rxd7+ Ke8".split(" ");
      const an=mv.map((san,k)=>{const before=cost[k],after=k+1<cost.length?-cost[k+1]:before,drop=moveCost(before,after);return {san,cls:moveGrade(drop),acc:accuracy(drop),drop,before,after};});
      return ["w","b"].map(side=>accuracyOf(ratedMoves({mv,an},side)));});
    assert(got[0]<65,"white: "+got[0]);assert(got[1]>80&&got[1]>got[0]+20,"black: "+got[1]);
  });
  // The score table never breaks "Brancas" or "White", on a computer or on a small phone with the largest letter, and two-line buttons stay centred.
  await check("T1",async()=>{
    for (const [width,height,letter,language] of [[1280,800,"normal","pt-BR"],[320,640,"extra","en"],[360,780,"extra","es"]]) {
      const page=await visit(width,height,letter,language);await saveGame(page,truth.rows);
      const got=await page.evaluate(()=>{
        openHistoryGame(H[0]);const lines=node=>{const range=document.createRange();range.selectNodeContents(node);return new Set([...range.getClientRects()].map(box=>Math.round(box.top))).size;};
        const heads=[...document.querySelectorAll("#msg table.sm th")].filter(cell=>cell.textContent).map(cell=>[cell.textContent,lines(cell)]);
        go(4);const off=[...document.querySelectorAll("#msg .tutor-see button")].map(button=>{const range=document.createRange();range.selectNodeContents(button);const box=button.getBoundingClientRect(),middle=(box.left+box.right)/2;return Math.max(...[...range.getClientRects()].map(line=>Math.abs((line.left+line.right)/2-middle)));});
        return {heads,off};});
      assert.equal(got.heads.length,2);for (const [text,lines] of got.heads) assert.equal(lines,1,width+" "+text+" broken in "+lines);
      assert(got.off.length);for (const value of got.off) assert(value<3,width+" button line "+value+" off centre");
      await page.context().close();
    }
  });
  await browser.close();
  if (errors.length) failures.push("page errors: "+[...new Set(errors)].join(" | "));
  if (failures.length) {console.error(failures.length+" failures\n"+failures.join("\n"));process.exitCode=1;}
  else console.log("PASS: the findings of the chess audit stay fixed.");
})().catch(error=>{console.error(error);process.exitCode=1;});
