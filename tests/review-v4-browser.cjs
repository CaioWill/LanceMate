// SPDX-License-Identifier: AGPL-3.0-only
// The review of a game: one summary that stays, one button of the voice, the box of the move over it, the highlights, the tutor
// by preference; and in the history, "reviewed" only after the review was opened.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,openHistory}=require("./navigation-helpers.cjs"),url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {for (const [width,height] of [[390,844],[844,390]]) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=width+"x"+height;
    page.on("pageerror",error=>errors.push(error.message));page.setDefaultTimeout(9000);await openWorkspace(page,url);
    await page.evaluate(async()=>{
      prefs.autoAnalysis="off";applyPrefs();
      window.keep=async(line,result,played)=>{
        const board=new Chess(),moves=line.split(" "),cls=[2,2,2,1,1,6,8,1,8,6,0];
        const an=moves.map((san,i)=>{const move=board.move(san),c=cls[i];
          const best=c>=4?(i===9?{from:"g7",to:"g6",san:"g6"}:i===5?{from:"g7",to:"g6",san:"g6"}:{from:"h5",to:"f7",san:"Qxf7#"}):{from:move.from,to:move.to,san:pt(san)};
          return {san,from:move.from,to:move.to,b:best,cls:c,acc:c<4?98:40,drop:c>=4?(i===5?900:500):0,theme:"position",change:0,gain:0,actual:[],bestLine:[best.san],depth:[12,12],provisional:false,before:c===8?10000:30,after:c===6?-9000:30,source:STOCKFISH_SOURCE,sure:1};});
        const game={m:"bot",variant:"bot",c:"w",r:result,time:"10+0",d:"30/12/2026, 23:12",playedAt:played,mv:moves,av:ANALYSIS_VERSION,an};await addHistoryGame(game);return game;
      };
      window.older=await keep("d4 d5 c4 e6 Nc3","Empate",Date.now()-86400000);
      window.newer=await keep("e4 e5 Qh5 Nc6 Bc4 Nf6 d3 d6 Nc3 a6 Qxf7#","Vitória",Date.now());
    });

    // History: analysed is not reviewed; the star and the three dots do not review either.
    await openHistory(page);
    const first=page.locator("#list .history-open, .history-open").first();
    await first.waitFor();
    const label=()=>page.locator(".history-go").first().textContent();
    assert.match(await label(),/Revisar/,where);
    const aligned=await page.evaluate(()=>{const middle=node=>{const box=node.getBoundingClientRect();return box.top+box.height/2;};
      return Math.abs(middle(document.querySelector(".history-side .st"))-middle(document.querySelector(".history-open svg")));});
    assert.ok(aligned<=1,where+" star "+aligned);
    await page.locator(".history-side .st").first().click();
    assert.match(await label(),/Revisar/,where+" after the star");
    await page.locator(".history-side button").nth(1).click();await page.keyboard.press("Escape");
    assert.match(await label(),/Revisar/,where+" after the menu");
    await first.click();await page.waitForFunction(()=>tab==="rev");

    const look=()=>page.evaluate(()=>{
      const msg=document.querySelector("#msg"),note=msg.querySelector(":scope > .review-note"),summary=msg.querySelector(":scope > .review-summary");
      return {summaries:msg.querySelectorAll(".review-summary").length,voices:document.querySelectorAll(".av").length,note:!note.hidden,
        voiceIn:msg.querySelector(".av").closest(".review-card").classList.contains("review-note")?"note":"summary",kept:summary.querySelector(".review-body").firstElementChild===window.mark,
        phrase:/Use Anterior e Próximo/.test(document.body.textContent),titles:[...summary.querySelectorAll("h3")].filter(h=>h.textContent==="Resumo da partida").length};
    });
    await page.evaluate(()=>{window.mark=document.querySelector("#msg .review-body").firstElementChild;});
    assert.deepEqual(await look(),{summaries:1,voices:1,note:false,voiceIn:"summary",kept:true,phrase:false,titles:1},where+" start");
    // Fast walking, back and forth, to the ends.
    for (const ply of [1,2,3,4,5,6,5,11,0,7,7,9,1]) {
      await page.evaluate(n=>go(n),ply);
      assert.deepEqual(await look(),{summaries:1,voices:1,note:ply>0,voiceIn:ply?"note":"summary",kept:true,phrase:false,titles:1},where+" move "+ply);
      if (ply) assert.ok((await page.locator("#msg .review-note .review-title").textContent()).length,where+" title "+ply);
    }
    // The report belongs to the move on the board, inside its box; at the start there is none in the box.
    await page.evaluate(()=>go(6));
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll("#msg .content-report-action")].map(node=>Boolean(node.closest(".review-note .review-head")))),[true],where+" report");

    // Both highlights and the positions to see first, each one going to its own move.
    const jumps=await page.evaluate(()=>[...document.querySelectorAll("#msg .review-jumps button")].map(button=>[Number(button.dataset.value),button.dataset.kind??""]));
    assert.ok(jumps.some(([,kind])=>kind==="good")&&jumps.some(([,kind])=>kind==="worst"),where+" highlights "+JSON.stringify(jumps));
    assert.equal(new Set(jumps.map(([ply])=>ply)).size,jumps.length,where+" no move twice "+JSON.stringify(jumps));
    for (const [ply] of jumps) {
      await page.evaluate(()=>go(0));
      await page.locator('#msg .review-jumps button[data-value="'+ply+'"]').click();
      assert.equal(await page.evaluate(()=>R.idx),ply,where+" jump "+ply);
      await page.waitForFunction(()=>{const box=document.querySelector("#board").getBoundingClientRect();return box.bottom>40&&box.top<innerHeight-40;});
    }

    // The voice reads the move once, says it again when the move is touched again, and never reads the table.
    const spoken=await page.evaluate(()=>{
      const said=[],real=speak,voice=VOZ;speak=text=>said.push(text);VOZ=1;
      go(0);const start=said.length;go(3);const one=said.length;show();const same=said.length;go(3);const again=said.length;
      speak=real;VOZ=voice;return {start,one,same,again,table:said.some(text=>/Precisão|Ótimos|Motor:/.test(text))};
    });
    assert.deepEqual(spoken,{start:0,one:1,same:1,again:2,table:false},where+" voice");

    // A move without a verdict yet: the box says so and the summary stays.
    const open=await page.evaluate(()=>{const real=R.an;R.an=real.map((row,at)=>at===1?{...row,cls:null,provisional:true}:row);go(2);
      const out=[document.querySelector("#msg .review-title").textContent,!document.querySelector("#msg .review-summary").hidden];R.an=real;show();return out;});
    assert.match(open[0],/Avaliação provisória/,where);assert.equal(open[1],true,where);

    // A new analysis redraws the summary of the same game.
    const redrawn=await page.evaluate(()=>{const before=document.querySelector("#msg .review-body").textContent,real=R.g.an;
      R.g.an=R.an=real.map((row,at)=>at===0?{...row,cls:6,drop:950,acc:10}:row);show();
      const after=document.querySelector("#msg .review-body").textContent;R.g.an=R.an=real;show();return [before!==after,document.querySelectorAll("#msg .review-summary").length];});
    assert.deepEqual(redrawn,[true,1],where+" reanalysis");

    // Back in the history: now it says "reviewed", and another game still does not.
    await page.locator("#reviewFocusBack").click();await page.locator(".history-open").first().waitFor();
    assert.match(await label(),/Revisado/,where);
    assert.match(await page.locator(".history-go").nth(1).textContent(),/Revisar/,where+" the other game");

    // Tutor of the review off: it stays off, also through a highlight, until the person turns it on.
    await page.evaluate(()=>{prefs.reviewTutor="off";savePrefs();});
    await page.reload();await page.waitForFunction(()=>typeof historyReady!=="undefined");await page.evaluate(()=>historyReady);
    assert.equal(await page.evaluate(()=>prefs.reviewTutor),"off",where+" preference kept");
    if (await page.locator("#welcomeSkip").isVisible()) await page.locator("#welcomeSkip").click();
    await openHistory(page);await page.locator(".history-open").first().waitFor();
    assert.match(await label(),/Revisado/,where+" after closing the app");
    await page.locator(".history-open").first().click();await page.waitForFunction(()=>tab==="rev");
    assert.equal(await page.evaluate(()=>R.tutor),false,where);
    const jump=page.locator("#msg .review-jumps button").first();
    if (await jump.count()) await jump.click();
    assert.equal(await page.evaluate(()=>R.tutor),false,where+" a highlight does not turn it on");
    await page.locator('#msg [data-page-action="tutorOn"]').click();
    assert.equal(await page.evaluate(()=>R.tutor),true,where);
    assert.equal(await page.locator("#msg .review-summary").count(),1,where);

    // Another game: its own summary, nothing left of the one before.
    const other=await page.evaluate(async()=>{const games=await loadTrainingGames();const game=games.find(item=>item.mv.length===5);openHistoryGame(game);
      return [document.querySelectorAll("#msg .review-summary").length,document.querySelectorAll(".av").length,[...document.querySelectorAll("#msg .review-jumps button")].every(button=>Number(button.dataset.value)<=5),document.querySelector("#msg .review-note").hidden];});
    assert.deepEqual(other,[1,1,true,true],where+" another game");
    assert.deepEqual(errors,[],where);await context.close();console.log("ok",where);
  }} finally {await browser.close();}
  console.log("Revisão v4: um resumo e uma voz, destaques, voz sem tabela, tutor pela preferência e histórico \"revisado\" só depois de abrir.");
})().catch(error=>{console.error(error);process.exitCode=1;});
