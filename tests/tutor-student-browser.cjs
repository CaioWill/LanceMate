/* SPDX-License-Identifier: AGPL-3.0-only */
// The tutor on the board and with the student: the line move by move, stepped hints, three lines after a game,
// skills, before and after studying, and the game with the tutor.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROMIUM});
  const player=async(language="pt-BR",viewport={width:360,height:740})=>{
    const context=await browser.newContext({viewport}), page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,url);
    await page.evaluate(language=>{
      prefs.autoAnalysis="off";prefs.language=language;applyUILanguage(language);DAY_=86400000;
      // A saved game with the numbers the analysis would keep.
      window.keep=async(moves,rows,days,extra={})=>{
        const board=new Chess(), mv=moves.split(" "), an=mv.map((san,index)=>{const move=board.move(san), given=rows[index]??{};
          return {san,from:move.from,to:move.to,b:{from:move.from,to:move.to,san:pt(san)},cls:1,acc:99,drop:0,theme:"position",change:0,gain:0,actual:[],bestLine:[pt(san)],depth:[12,12],provisional:false,before:20,after:20,source:STOCKFISH_SOURCE,sure:1,...given};});
        const game={m:"bot",variant:"bot",c:"w",r:"Pretas venceram",time:"10+0",d:"",playedAt:Date.now()-days*DAY_,mv,av:ANALYSIS_VERSION,an,...extra};
        await addHistoryGame(game); return game;
      };
      const loose=(from,to,best)=>({cls:6,before:30,after:-600,theme:"material",change:-300,b:best,bestLine:[best.san],actual:["Dxc7"]});
      window.looseBishop=days=>keep("d4 d5 Bf4 Nc6 Bxc7 Qxc7 e3 e6",{4:{cls:6,before:30,after:-280,theme:"material",change:-200,b:{from:"e2",to:"e3",san:"e3"},bestLine:["e3","e6"],actual:["Dxc7","e3","e6"]}},days);
      window.clean=days=>keep("e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7",{},days);
    },language);
    return {context,page,errors};
  };

  for (const language of ["pt-BR","en","es"]) {
    const {context,page,errors}=await player(language);
    await page.evaluate(async()=>{const game=await looseBishop(1);await historyReady;selectTab("hist");openHistoryGame(game);R.self=false;R.tutor=true;go(5);});
    // The explanation names what happened, the board shows it, numbers stay folded.
    const told=await page.evaluate(()=>({text:$("#msg").innerText,arrows:arrows.map(item=>item.slice(0,2).join("")),buttons:[...document.querySelectorAll("#msg button")].filter(node=>node.checkVisibility()&&!node.classList.contains("av")).map(node=>node.getBoundingClientRect().height)}));
    assert.match(told.text,/c7/); assert.deepEqual(told.arrows,["d8c7","e2e3"]);
    assert.doesNotMatch(told.text,/-2,8|-2\.8|undefined|[{}]/); assert(told.buttons.length>=3&&told.buttons.every(height=>height>=44),JSON.stringify(told.buttons));
    if (language!=="pt-BR") assert.doesNotMatch(told.text,/você|Ver o que|lance melhor/);
    // Move by move, forwards and back, then to the explanation again.
    await page.locator("#tutorSeeReply").click();
    const steps=[];
    for (let index=0;index<9;index++) {
      steps.push(await page.evaluate(()=>[R.demo.at,g.fen().split(" ")[0],$("#msg").innerText]));
      if (await page.locator("#tutorDemoNext").isDisabled()) break;
      await page.locator("#tutorDemoNext").click();
    }
    assert.deepEqual(steps.map(step=>step[0]),[1,2,3,4]);
    assert.match(steps[1][2],{"pt-BR":/Pretas: Dxc7 Captura o bispo em c7/,en:/Black: Qxc7 .*bishop on c7/i,es:/Negras: Dxc7 .*alfil en c7/i}[language]);
    assert.match(steps.at(-1)[2],{"pt-BR":/menos material/,en:/less material/,es:/menos material/}[language]);
    await page.locator("#tutorDemoBack").click();
    assert.equal(await page.evaluate(()=>R.demo.at),3);
    await page.locator("#tutorDemoEnd").click();
    assert.equal(await page.evaluate(()=>[R.demo,R.idx,document.activeElement.id].join()),",5,tutorSeeReply");
    await page.locator("#tutorSeeBetter").click();
    assert.equal(await page.evaluate(()=>arrows[0].slice(0,2).join("")),"e2e3");
    await page.locator("#tutorDemoEnd").click();
    // The three ways of explaining, chosen by the player.
    await page.locator("#msg .tutor-details summary").click();
    const said=[];
    for (const voice of ["simple","ideas","lines"]) {await page.locator("#tutorVoice").selectOption(voice);said.push(await page.evaluate(()=>$("#msg .reading-prose p").innerText));}
    assert.equal(new Set(said).size,3); assert.match(said[2],/c7/);
    assert(await page.evaluate(()=>Object.values(localStorage).some(value=>value.includes('"tutorVoice":"lines"'))),"the choice is saved");
    // Trying again: three hints, one at a time.
    await page.locator("#tutorRedo").click();
    for (const [count,shown] of [[1,null],[2,["e2","e2"]],[3,["e2","e3"]]]) {
      await page.locator("#exerciseHint").click();
      assert.deepEqual(await page.evaluate(()=>[R.exercise.hints,hint?.slice(0,2)??null,R.exercise.miss]),[count,shown,count>1]);
    }
    assert.equal(await page.locator("#exerciseHint").count(),0);
    assert.deepEqual(errors,[]); await context.close();
  }

  // A wrong try says what it allows, without giving the answer away.
  {
    const {context,page,errors}=await player();
    await page.evaluate(async()=>{const game=await looseBishop(1);selectTab("hist");openHistoryGame(game);R.self=false;R.tutor=true;go(5);startExercise(5);});
    await page.evaluate(()=>submitMove(g.moves({verbose:true}).find(move=>move.san==="Bxc7")));
    await page.waitForFunction(()=>/Tente outra resposta/.test($("#msg").textContent)&&!lock,null,{timeout:60000});
    const said=await page.evaluate(()=>$("#msg").innerText);
    assert.match(said,/c7/); assert.doesNotMatch(said,/e3/);
    // Puzzle hints go in steps too.
    await page.evaluate(()=>{endExercise();selectTab("aprender");openLearn("puzzles");pickPuzzle("beginner","fork");});
    await page.waitForFunction(()=>puzzle?.id);
    const marks=[];
    for (let count=0;count<3;count++) {await page.locator("#puzzleHint").click();marks.push(await page.evaluate(()=>hint?.slice(0,2).join("")??null));}
    const code=await page.evaluate(()=>Object.keys(puzzle.node)[0]);
    assert.deepEqual(marks,[null,code.slice(0,2).repeat(2),code.slice(0,4)]);
    assert.deepEqual(errors,[]); await context.close();
  }

  // Skills: too few games say how many are missing; improvement needs enough games on both sides.
  {
    const {context,page,errors}=await player();
    const early=await page.evaluate(async()=>{await looseBishop(30);await clean(29);return tutorSkills(tutorOwnGames()).map(({id,state,missing})=>[id,state,missing].join());});
    assert(early.includes("threats,watching,3")&&early.includes("endings,watching,5"),early.join(" "));
    const change=async()=>page.evaluate(()=>tutorEvolution(tutorOwnGames()).map(item=>[item.id,item.state,item.before,item.after].join()));
    await page.evaluate(async()=>{for (let i=0;i<8;i++) await looseBishop(28-i);});
    await page.evaluate(()=>{const real=tutorRefState;tutorRefState=ref=>ref[1]==="loose-pieces"?{first:Date.now()-15*DAY_,last:Date.now()-15*DAY_,missed:0,started:true}:real(ref);});
    assert.deepEqual(await change(),["loose-piece,early,10,0"]);
    await page.evaluate(async()=>{for (let i=0;i<9;i++) await clean(12-i);});
    assert.deepEqual(await change(),["loose-piece,better,10,9"]);
    await page.evaluate(()=>{selectTab("aprender");openLearn("training");});
    await page.locator('[data-tutor-tab="competence"]').click();
    // The page is drawn again when the analysis of a game ends: the player stays on the same tab.
    await page.evaluate(()=>renderLearnMenu());
    await page.waitForFunction(()=>document.querySelector('[data-tutor-tab="competence"]')?.getAttribute("aria-pressed")==="true");
    const panel=await page.evaluate(()=>({text:$("#tutorCompetencePanel").innerText,skills:document.querySelectorAll("[data-skill]").length,over:document.documentElement.scrollWidth-innerWidth}));
    assert.equal(panel.skills,6); assert.match(panel.text,/Você melhorou neste ponto/); assert.match(panel.text,/Antes da aula: 0,9 por partida em 10 partidas/); assert(panel.over<=1);
    // The week, and the reminder that can be turned off.
    await page.locator('[data-tutor-tab="plan"]').click();
    await page.locator("#tutorMore > summary").click();
    assert.match(await page.locator("#tutorWeek").innerText(),/Você jogou \d partidas/);
    assert.deepEqual(errors,[]); await context.close();
  }

  // A game with the tutor: warned before losing the queen, free to go back or to insist; no rating, no achievements.
  {
    const {context,page,errors}=await player();
    const rating=await page.evaluate(()=>{maiaMove=async(fen,moves)=>window.reply?moves.find(move=>move.san===window.reply)??moves[0]:moves[0];return RT.me;});
    await page.evaluate(()=>{selectTab("jogar");});
    await page.locator('[data-m="coached"]').click();
    await page.locator("[data-level]").first().click();
    await page.waitForFunction(()=>matchOpen&&coach.on);
    assert.deepEqual(await page.evaluate(()=>[mode,timeChoice[0],exam]),["fixed",0,null]);
    const play=async(san,reply)=>{await page.evaluate(([san,reply])=>{window.reply=reply;submitMove(g.moves({verbose:true}).find(move=>move.san===san));},[san,reply]);};
    if (await page.evaluate(()=>BS.c)!=="w") await page.evaluate(()=>{BS.c="w";lock=false;TK++;g.reset();draw();});
    await play("e4","e5"); await page.waitForFunction(()=>g.history().length===2&&!lock,null,{timeout:60000});
    await play("Qh5","Nc6"); await page.waitForFunction(()=>g.history().length===4&&!lock||(boardCard.key==="tutor"),null,{timeout:60000});
    assert.equal(await page.evaluate(()=>(boardCard.key==="tutor")),false,"an early queen move loses nothing");
    await play("Qxe5+","Nxe5"); await page.waitForFunction(()=>(boardCard.key==="tutor"),null,{timeout:60000});
    assert.match(await page.locator("#boardCardText").innerText(),/Se você jogar Dxe5\+: .*e5/);
    await page.locator('#boardCard [data-value="back"]').click({delay:450});
    await page.waitForFunction(()=>coach.back===1);
    assert.deepEqual(await page.evaluate(()=>[g.history().length,coach.warned,coach.back,lock]),[4,1,1,false]);
    await play("Qxe5+","Nxe5"); await page.waitForFunction(()=>(boardCard.key==="tutor"),null,{timeout:60000});
    await page.locator('#boardCard [data-value="play"]').click({delay:450});
    await page.waitForFunction(()=>g.history().length===6&&!lock,null,{timeout:60000});
    await page.evaluate(()=>finishMatch("b","Abandono"));
    const saved=await page.evaluate(async()=>{await historyReady;return [H[0].coached,H[0].dl??null,RT.me,statsMatch(H[0]),historyTitle(H[0]),$("#gameResultSummary").textContent];});
    assert.deepEqual(saved.slice(0,4),[1,null,rating,null]); assert.match(saved[4],/^Partida com tutor/); assert.match(saved[5],/O tutor avisou 2 vezes; você voltou atrás em 1/);
    // Never in other kinds of game.
    assert.deepEqual(await page.evaluate(()=>{const seen=[];leaveGame();for (const other of ["bot","2p","mirror","diagnostic"]) {coach.on=true;mode=other;seen.push(coach.active());}coach.on=false;return seen;}),[false,false,false,false]);
    assert.deepEqual(errors,[]); await context.close();
  }

  // Three lines after a game, with the step of the plan.
  {
    const {context,page,errors}=await player();
    const lines=await page.evaluate(async()=>{const game=await looseBishop(2);await looseBishop(1);
      const box=document.createElement("div"), focus=tutorNextStep(tutorOwnGames());box.innerHTML=tutorAfterGame(game,focus);
      return {items:[...box.querySelectorAll("li")].map(node=>node.dataset.after),text:box.innerText||box.textContent,same:journeyNext(tutorOwnGames()).title===focus.title,good:tutorGoodMove(await clean(0)).text};});
    assert.deepEqual(lines.items,["good","worst","next"]); assert.match(lines.text,/Lance 3: .*c7/); assert(lines.same); assert.match(lines.good,/deixou o rei protegido cedo/);
    assert.deepEqual(errors,[]); await context.close();
  }
  await browser.close();
  console.log("OK • tutor no tabuleiro: linha lance a lance, dicas em três passos, três vozes, habilidades, evolução, partida com tutor");
})().catch(error=>{console.error(error);process.exit(1);});
