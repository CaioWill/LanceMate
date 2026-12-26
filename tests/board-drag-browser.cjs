// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Any board where a tap moves a piece also lets the finger carry it: game, puzzle, lesson and review. Where nothing moves, nothing is held.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const base=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/").replace(/\/$/,""),ok=text=>console.log("ok "+text);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:"block"}),page=await context.newPage(),cdp=await context.newCDPSession(page);
  page.setDefaultTimeout(10000);page.on("pageerror",error=>errors.push(error.message));
  const middle=async square=>{const target=page.locator('#board [data-square="'+square+'"]');await target.scrollIntoViewIfNeeded();const box=await target.boundingBox();return {x:box.x+box.width/2,y:box.y+box.height/2};};
  const touch=(type,...points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
  const drag=async(from,to)=>{
    await middle(from);const a=await middle(to),b=await middle(from);let held=false;
    await touch("touchStart",b);
    for(let i=1;i<=6;i++){await touch("touchMove",{x:b.x+(a.x-b.x)*i/6,y:b.y+(a.y-b.y)*i/6});held||=await page.locator("#board .dragging-piece").count()>0;}
    await touch("touchEnd");return held;
  };
  const fen=()=>page.evaluate(()=>g.fen()),free=()=>page.waitForFunction(()=>!lock);
  const best=()=>page.evaluate(()=>{const code=Object.keys(puzzle.node)[0],move=U(code);return [move.from,move.to];});
  try {
    await openWorkspace(page,base);await page.evaluate(()=>puzzleReady?.()).catch(()=>{});
    // Puzzle: the piece goes with the finger, and the right move is accepted as a tap would be.
    await page.evaluate(()=>{openLearn("puzzles");startPuzzleEntry([...puzzleBaseEntries().values()].find(entry=>entry),true);});
    await page.locator("#board").waitFor();await free();
    let [from,to]=await best(),before=await fen();
    assert.equal(await drag(from,to),true,"the piece follows the finger in a puzzle");assert.notEqual(await fen(),before);ok("puzzle");
    // Dropped where it cannot go, or while nothing can be moved: the position is the same.
    await page.evaluate(()=>{openLearn("puzzles");startPuzzleEntry([...puzzleBaseEntries().values()].find(entry=>entry),true);});await free();
    [from,to]=await best();before=await fen();const far=await page.evaluate(from=>g.SQUARES.find(square=>!g.get(square)&&!g.moves({square:from,verbose:true}).some(move=>move.to===square)),from);
    assert.equal(await drag(from,far),true);assert.equal(await fen(),before,"an impossible drop leaves the position as it was");
    await page.evaluate(()=>{puzzle.done=true;draw();});assert.equal(await drag(from,to),false,"a finished puzzle holds nothing");assert.equal(await fen(),before);ok("no move, no drag");
    // Lesson.
    await page.evaluate(()=>{openLearn("curriculum");openCurriculumStage("king-pawn-opposition","practice");});await free();before=await fen();
    const step=await page.evaluate(()=>{const move=g.moves({verbose:true})[0];return [move.from,move.to];});
    assert.equal(await drag(...step),true,"the piece follows the finger in a lesson");await page.waitForFunction(before=>g.fen()!==before||studio.done||/./.test($("#msg").textContent),before);ok("lesson");
    // Review: only after asking to try another way, as with the tap.
    await page.evaluate(async()=>{await addHistoryGame({d:"25/12/2026",playedAt:Date.now(),m:"bot",variant:"bot",r:"Empate",mv:["e4","e5"],fav:0,c:"w",opponent:"Bia",ratingAfter:{...RT}});openHistoryGame(H[0]);});
    await page.waitForFunction(()=>tab==="rev"&&R.g);await page.evaluate(()=>go(2));before=await fen();
    assert.equal(await drag("g1","f3"),false,"reading a game moves nothing");assert.equal(await fen(),before);
    await page.evaluate(()=>$("#br").click());await page.waitForFunction(()=>R.br);
    assert.equal(await drag("g1","f3"),true,"the piece follows the finger in the review");assert.equal(await page.evaluate(()=>g.get("f3")?.type),"n");ok("review");
  } finally {if(process.env.LANCE_DRAG_PHOTO) await page.screenshot({path:process.env.LANCE_DRAG_PHOTO});await browser.close();}
  assert.deepEqual(errors,[]);console.log("Arrastar: aprovado.");
})().catch(error=>{console.error(error);process.exit(1);});
