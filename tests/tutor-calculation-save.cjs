// SPDX-License-Identifier: AGPL-3.0-only
// Rule engine, history queue and calculation executor with an isolated store.
// The UI and persistent store are verified separately in a protected browser.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const read=rel=>fs.readFileSync(path.join(__dirname,"../app",rel),"utf8");
const html=read("index.html");
const context=vm.createContext({syncTouch(){},UI_MESSAGES:{},assert,crypto:require("node:crypto").webcrypto,console,$:()=>null});
const run=(s,filename)=>vm.runInContext(s,context,{filename});
run(html.slice(html.indexOf("var Chess = function("),html.indexOf("/* export Chess object")),"Chess");
run(read("core/data.js").split("\n").find(line=>line.startsWith("const record =")),"record");
run(html.split("\n").find(line=>line.startsWith("const PT={K:")),"notation");
for(const f of ["raw/curriculum","raw/lessons","core/lessons","core/history","core/tutor","core/curriculum"])run(read(f+".js"),f);
run(`
const DAY=86400000,playerStudy={personalCurrent:s=>s===owner};
const readSaved=()=>null,fenPosition=fen=>new Chess(fen);
const initial="6Q1/8/8/8/8/8/3K4/5k2 w - - 0 1";
let studio,g,owner=1,shown=0,written=[],fail=false;
const play=m=>assert(g.move(m.san??m));
let release,start,waiting;
historyStatus=()=>{};
curriculumFeedback=(text,error)=>{shown++;studio.text=text;studio.error=error;};
historyStore={
 append:async()=>({value:1}),
 patch:async(id,c,p)=>{
  if(waiting){start();await waiting;}
  if(fail)throw Error("quota");
  written.push(p);
 },
 remove:async()=>{}
};
const block=()=>{waiting=new Promise(r=>release=r);return new Promise(r=>start=r);};
const clearBlock=()=>{release();waiting=null};
const open=game=>{
 g=new Chess(initial);
 studio={stage:"personal",curriculum:MATE_CALCULATION_ID,studyAuthority:owner,
   personal:{...MATE_CALCULATION_LESSON.practice,game,ply:1},done:false};
};
const move=san=>{
 const candidate=g.moves({verbose:true}).find(m=>m.san===san);assert(candidate);
 return curriculumMove(candidate);
};
const mate=async()=>{await move("Ke3");assert.equal(g.history()[1],"Ke1");await move("Qg1#");};
const solve=async game=>{open(game);await mate();};
const values=game=>Object.values(game.mateAttempts??{});
const state=(game,ply=1)=>mateReviewStates(game).get(ply);
const newGame=async()=>{const game={mv:["Qg3"]};await addHistoryGame(game);return game;};
(async()=>{
 // A failed patch for one calculation must not erase a different solved position.
 const game=await newGame();
 game.mv.push("Ke2","Kd3");
 game.mateAttempts={prior:{ply:3,at:Date.now()-100,correct:true,step:"mate"}};
 fail=true;
 await solve(game);
 assert(studio.done&&g.in_checkmate()&&studio.attemptIssue);
 assert.equal(written.length,0);
 assert.equal(state(game).unconfirmed,true);assert.equal(state(game).recent,false);
 assert.equal(state(game,3).recent,true);
 assert.equal(values(game).length,2);
 retryHistoryWrites();await historyWrites;assert.equal(state(game).unconfirmed,true);
 fail=false;retryHistoryWrites();retryHistoryWrites();await historyWrites;
 assert.equal(written.length,1);assert.equal(Object.keys(written[0].mateAttempts).length,1);
 assert.equal(state(game).recent,true);assert(!state(game).unconfirmed);
 fail=true;
 await updateHistoryPosition(game,"drills",0,{due:1}).catch(()=>{});
 assert(state(game).recent&&!state(game).unconfirmed);
 fail=false;retryHistoryWrites();await historyWrites;
 console.log("failed patch, distinct ply, unrelated field, saved retry and idempotence OK");
 const detached=await newGame();await removeHistoryGame(detached);
 await solve(detached);assert(studio.done&&studio.attemptIssue&&g.in_checkmate());
 assert.equal(values(detached).length,0);
 const queued=await newGame();open(queued);await move("Ke3");
 const removing=removeHistoryGame(queued);await move("Qg1#");await removing;
 assert(studio.done&&studio.attemptIssue);assert.equal(values(queued).length,0);
 console.log("detached game and prior queued removal OK");
 const slow=await newGame();open(slow);await move("Ke3");
 const started=block(),before=shown;
 const first=move("Qg1#");await started;await move("Qg1#");
 assert(studio.saving&&!studio.done&&!g.in_checkmate());assert.equal(shown,before);
 assert(state(slow).saving&&!state(slow).recent);
 clearBlock();await first;
 assert(g.in_checkmate()&&studio.done&&!studio.attemptIssue);assert.equal(shown,before+1);
 assert.equal(values(slow).length,1);
 const wrong=await newGame();open(wrong);await move("Qg7");
 assert(!studio.done&&studio.error&&studio.mateCounterexample);
 assert.equal(state(wrong).result,"missed");assert.equal(state(wrong).recent,false);
 await mate();assert(studio.done&&g.in_checkmate());assert.equal(values(wrong).length,2);
 console.log("slow write, double input, counterexample, new attempt OK");
 const away=await newGame();open(away);await move("Ke3");
 const hold=block(),job=move("Qg1#");await hold;
 const count=shown;open(away);clearBlock();await job;
 assert.equal(shown,count);assert.equal(g.fen(),initial);assert(!studio.done);
 const changed=await newGame();open(changed);await move("Ke3");
 const submit=move("Qg1#");owner++;await submit;
 assert.equal(values(changed).length,0);assert(!studio.done&&!studio.saving);
 console.log("exit while saving, change of owner before commit OK");
})()`,"calculation-save").catch(e=>{console.error(e);process.exitCode=1});
