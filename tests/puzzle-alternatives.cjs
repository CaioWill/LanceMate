// SPDX-License-Identifier: AGPL-3.0-only
const {openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const fen="7k/8/8/8/R2r4/8/K7/3R4 w - - 0 1";
const tree={d1d4:["h8g8",{d4d7:null}]};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:820}});
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,url);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);

    const start=async id=>page.evaluate(data=>{
      openLearn("puzzles");
      startPuzzle(data);
    },{id,fen,rating:1400,total:2,tree,theme:"hangingPiece"});
    const move=async (from,to)=>{
      await page.locator('#board [data-square="'+from+'"]').click();
      await page.locator('#board [data-square="'+to+'"]').click();
    };
    await start("equivalent-capture");
    await move("a4","d4");
    await page.waitForFunction(()=>!lock&&g.history().length===2);
    const resumed=await page.evaluate(()=>({
      moves:g.history(),marks:puzzle.marks,solution:Object.keys(puzzle.node)[0]
    }));
    assert.equal(resumed.moves[0],"Raxd4");
    assert.deepEqual(resumed.marks,["correct","pending"]);
    await move(resumed.solution.slice(0,2),resumed.solution.slice(2,4));
    await page.getByText("Perfeito!",{exact:true}).waitFor();
    assert.match(await page.locator("#msg").textContent(),/Alternativa confirmada pelo Stockfish/);
    assert.match(await page.locator("#msg").textContent(),/ganho de material/);
    const firstRating=await page.evaluate(()=>progressData.rating);
    assert.equal(await page.evaluate(()=>progressData.results["equivalent-capture"].solved),true);

    // The card under the board repeats the short words of the tutor, leads to the next puzzle, and never with the second tap of a hurried move.
    const card=page.locator("#boardCard[open]");await card.waitFor();
    assert.equal(await card.locator(".board-card-actions button").count(),1);assert.match(await card.locator("#boardCardText").textContent(),/Alternativa confirmada pelo Stockfish/);
    assert.equal(await page.evaluate(()=>{const card=document.querySelector(".board-card-panel").getBoundingClientRect(),board=document.querySelector("#board").getBoundingClientRect();return card.top>=board.bottom;}),true,"o cartão não cobre o tabuleiro");
    assert.deepEqual(await page.evaluate(()=>{
      const real=document.querySelector("#nextPuzzle").onclick;let taps=0;
      document.querySelector("#nextPuzzle").onclick=()=>taps++;
      const now=performance.now.bind(performance);let clock=0;performance.now=()=>clock;boardCard.hide("lesson");learningResultDismissed=false;return new Promise(done=>{renderLearningCompletion();setTimeout(()=>{
        const again=document.querySelector("#boardCard .main"),press=()=>again.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:1}));
        clock=100;press();const hurried=taps;clock=400;press();performance.now=now;document.querySelector("#nextPuzzle").onclick=real;done([again.textContent,hurried,taps,Boolean(document.querySelector("#boardCard"))]);
      },50);});
    }),["Próximo puzzle",0,1,false]);
    // Closed, what stays is the sign with the words above the board; the card does not come back by itself.
    assert.equal(await page.evaluate(()=>{draw();return document.querySelector("#boardCard");}),null);
    assert.equal(await page.locator("#learningCompletionText").textContent(),"Puzzle resolvido");
    await page.locator("#retryPuzzle").click();
    assert.deepEqual(await page.evaluate(()=>puzzle.node),tree);
    await move("d1","d4");
    await page.waitForFunction(()=>!lock&&g.history().length===2);
    await move("d4","d7");
    await page.getByText("Perfeito!",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>progressData.rating),firstRating);
    assert.equal(await page.evaluate(()=>trainingTotals().today.counts.puzzles),1);

    await start("inferior-move");
    await move("a2","a1");
    // The tutor names the reply and what it takes in this position.
    await page.locator("#msg").getByText(/Depois de Ra1, o adversário joga Txd1\+ e captura a torre em d1/).waitFor();
    assert.deepEqual(await page.evaluate(()=>[g.fen(),puzzle.marks]),[fen,["retry","pending"]]);

    await start("inconclusive-move");
    await page.evaluate(()=>{
      window.originalPuzzleEvaluation=evalFen;
      evalFen=async()=>({source:STOCKFISH_SOURCE,provisional:true,cp:0,wdl:[0,1000,0],pv:[]});
    });
    await move("a4","d4");
    await page.locator("#msg").getByText(/Não deu para confirmar esse lance/).waitFor();
    assert.deepEqual(await page.evaluate(()=>[g.fen(),puzzle.marks,progressData.rating]),[fen,["pending","pending"],firstRating]);
    assert.equal(await page.evaluate(()=>Boolean(progressData.results["inconclusive-move"])),false);

    const preservesPromotion=await page.evaluate(async()=>{
      const promotion="k7/6P1/8/8/8/8/4K3/8 w - - 0 1";
      const chess=new Chess(promotion);
      const quiet=chess.moves({verbose:true}).find(move=>move.san==="Ke3");
      evalFen=async()=>({source:STOCKFISH_SOURCE,provisional:false,cp:-500,wdl:[0,0,1000],pv:[]});
      try {
        return await verifyPuzzleAlternative({fen:promotion,node:{g7g8q:null},theme:"promotion"},[],promotion,quiet,1,
          new AbortController().signal);
      } finally { evalFen=window.originalPuzzleEvaluation; delete window.originalPuzzleEvaluation; }
    });
    assert.equal(preservesPromotion,null);
    // The reading of the solution did not finish: a move far behind it is a mistake, a close one is not judged.
    const unfinished=await page.evaluate(async({fen,tree})=>{
      const original=evalFen, chess=new Chess(fen), quiet=chess.moves({verbose:true}).find(move=>move.san==="Ka1");
      const judge=async cp=>{
        evalFen=async board=>board.startsWith("7k/8/8/8/R2R4")?{source:STOCKFISH_SOURCE,provisional:true,cp:-283,wdl:[0,100,900],pv:[]}:{source:STOCKFISH_SOURCE,provisional:false,cp,wdl:cp>-100?[0,1000,0]:[0,120,880],pv:[]};
        return verifyPuzzleAlternative({fen,node:tree,theme:"fork"},[],fen,quiet,2,new AbortController().signal);
      };
      try {return [await judge(-20),await judge(-260)];} finally {evalFen=original;}
    },{fen,tree});
    assert.deepEqual(unfinished,[{tree:null},null]);
    // The name of the tactic waits for the end, unless the player chose to train it.
    const told=await page.evaluate(({fen,tree})=>{
      const title=extra=>{startPuzzle({id:"theme",fen,rating:1400,total:2,tree,theme:"fork",...extra});return document.querySelector("#puzzleBoardHeader h2").textContent;};
      const seen=[title({}),title({trainingTheme:"fork"})];
      title({});puzzle.done=true;puzzlePanel();seen.push(document.querySelector("#puzzleBoardHeader h2").textContent);
      return seen;
    },{fen,tree});
    assert.deepEqual(told,["Ache o melhor lance","Garfo","Garfo"]);

    await start("cancelled-move");
    await page.evaluate(()=>{
      window.originalPuzzleEvaluation=evalFen;
      evalFen=(fen,level,signal)=>new Promise(resolve=>{
        signal.addEventListener("abort",()=>{window.puzzleSearchCancelled=true;resolve(null);},{once:true});
      });
    });
    await move("a4","d4");
    await page.locator("#msg").getByText(/Conferindo o seu lance/).waitFor();
    await page.locator("#backToLearnList").click();
    await page.waitForFunction(()=>window.puzzleSearchCancelled&&puzzle===null&&!lock);
    assert.equal(await page.evaluate(()=>Boolean(progressData.results["cancelled-move"])),false);
    assert.deepEqual(errors,[]);
    console.log("Puzzles offline: alternativa tática com Stockfish, defesa legal, objetivo, rejeição, cancelamento e rating preservado.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
