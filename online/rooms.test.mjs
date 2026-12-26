import assert from "node:assert/strict";
import test from "node:test";
import {Chess} from "chess.js";
import {applyAction,cannotMateOnTime,clockAt,forgotten,GameConflict} from "./supabase/functions/rooms/game.mjs";

function initial() {
  return {white_id:"white",black_id:null,status:"waiting", revision:0,white_ms:60000,
    black_ms:60000,increment_ms:2000,turn:"w",turn_since:null,moves:[]};
}
test("two participants, illegal action and optimistic revision",()=>{
  let state=applyAction(initial(),"black",{type:"join",revision:0},1000);
  assert.equal(state.status,"playing");
  assert.throws(()=>applyAction(state,"observer",{type:"state"},2000),GameConflict);
  assert.throws(()=>applyAction(state,"black",{type:"move",revision:1,uci:"e7e5"},2000),GameConflict);
  assert.throws(()=>applyAction(state,"white",{type:"move",revision:1,uci:"e2e5"},2000),GameConflict);
  state=applyAction(state,"white",{type:"move",revision:1,uci:"e2e4"},5000);
  assert.equal(state.white_ms,58000);
  assert.equal(state.turn,"b");
  assert.equal(clockAt(state,6000).b,59000);
  assert.throws(()=>applyAction(state,"white",{type:"move",revision:1,uci:"e2e4"},6000),GameConflict);
});
test("checkmate, time and draw remain authoritative",()=>{
  let game=applyAction(initial(),"black",{type:"join",revision:0},1000);
  let time=1000;
  for (const uci of ["f2f3","e7e5","g2g4","d8h4"])
    game=applyAction(game,game.turn==="w"?"white":"black",{type:"move",revision:game.revision,uci},time+=300);
  assert.equal(game.result,"0-1");
  assert.equal(game.reason,"xeque-mate");
  game=applyAction(initial(),"black",{type:"join",revision:0},1000);
  assert.equal(applyAction(game,"black",{type:"state"},61001).reason,"tempo");
  game=applyAction(game,"white",{type:"offer",revision:1},1001);
  assert.equal(applyAction(game,"black",{type:"accept",revision:2},1002).result,"1/2-1/2");
});

test("only the host can cancel a waiting room",()=>{
  const waiting=initial();
  assert.throws(()=>applyAction(waiting,"observer",{type:"cancel",revision:0},1000),GameConflict);
  const closed=applyAction(waiting,"white",{type:"cancel",revision:0},1000);
  assert.equal(closed.status,"over");
  assert.equal(closed.result,null);
  assert.throws(()=>applyAction(closed,"black",{type:"join",revision:0},2000),GameConflict);
});

test("agreed draws and resignations freeze the active clock at the action time",()=>{
  const game=applyAction(initial(),"black",{type:"join",revision:0},1000);
  const resignation=applyAction(game,"black",{type:"resign",revision:1},5000);
  assert.equal(resignation.result,"1-0");
  assert.deepEqual(clockAt(resignation,7000),{w:56000,b:60000});
  const offer=applyAction(game,"white",{type:"offer",revision:1},1200);
  const agreement=applyAction(offer,"black",{type:"accept",revision:2},8000);
  assert.equal(agreement.result,"1/2-1/2");
  assert.deepEqual(clockAt(agreement,9000),{w:53000,b:60000});
  const timeout=applyAction(offer,"black",{type:"accept",revision:2},61000);
  assert.equal(timeout.result,"0-1");
  assert.equal(timeout.reason,"tempo");
  assert.deepEqual(clockAt(timeout,62000),{w:0,b:60000});
});

test("flag fall handles bare kings and bishops on a single color",()=>{
  const bishops=new Chess("4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1");
  assert(cannotMateOnTime(bishops,"w"));
  assert(cannotMateOnTime(bishops,"b"));
  const rook=new Chess("4kr2/8/8/8/8/8/8/4K3 w - - 0 1");
  assert(cannotMateOnTime(rook,"w"));
  assert(!cannotMateOnTime(rook,"b"));
  const pair=new Chess("4kbn1/8/8/8/8/8/8/4K3 w - - 0 1");
  assert(!cannotMateOnTime(pair,"b"));
});
test("a forgotten room stops counting among the four open ones",()=>{
  const day=86400000,at=Date.UTC(2026,11,25),room={...initial(),created_at:new Date(at).toISOString()};
  assert.equal(forgotten(room,at+day-1),null,"an invitation waits a whole day");
  const closed=forgotten(room,at+day+1);assert.deepEqual([closed.status,closed.result,closed.revision],["over",null,1]);
  assert.equal(forgotten({...room,simul_id:"s"},at+9*day),null,"a simul closes whole, by its owner");
  const game=applyAction(room,"black",{type:"join",revision:0},at+1000);
  assert.equal(forgotten(game,at+30000),null,"a game with time left is never touched");
  const lost=forgotten(game,at+2*day);assert.deepEqual([lost.status,lost.reason,lost.revision],["over","tempo",game.revision+1]);
});
