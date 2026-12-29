/* SPDX-License-Identifier: AGPL-3.0-only */
// As salas que um celular guarda (app/core/lan-host.js) seguem as mesmas regras do servidor (game.mjs), lance a lance.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
import {applyAction,clockAt,GameConflict} from "./supabase/functions/rooms/game.mjs";
import {Chess} from "chess.js";

const page=name=>readFile(new URL("../app/"+name,import.meta.url),"utf8");
async function house() {
  const context=vm.createContext({crypto,performance,Uint8Array});context.window=context;context.top=context;
  vm.runInContext(/<script id="chessRules">([\s\S]*?)<\/script>/.exec(await page("index.html"))[1],context);
  vm.runInContext(await page("core/lan-host.js"),context);
  const inside=vm.runInContext("lanHouse",context);
  return (token,action,now)=>{const [status,answer]=inside.handle(token,typeof action==="string"?action:JSON.stringify(action),now);return [status,JSON.parse(JSON.stringify(answer))];};
}
const enter=(ask,now)=>ask("",{type:"session"},now)[1].token;

test("celular anfitrião: sessão, sala, convite e limites",async()=>{
  const ask=await house(),now=1000;
  assert.equal(ask("","nada",now)[0],400);assert.equal(ask("","null",now)[0],400);assert.equal(ask("0".repeat(48),{type:"state"},now)[0],401);
  const [ana,bia,eva]=[1,2,3].map(()=>enter(ask,now));assert.match(ana,/^[0-9a-f]{48}$/);
  assert.equal(ask(ana,{type:"create",speed:"turbo",side:"w"},now)[0],400);assert.equal(ask(ana,{type:"create",speed:"constructor",side:"w"},now)[0],400);
  const [,room]=ask(ana,{type:"create",speed:"blitz",side:"w"},now);assert.match(room.code,/^[0-9a-f]{24}$/);assert.equal(ask(ana,{type:"create",speed:"blitz",side:"w"},now)[0],409);
  assert.equal(ask(bia,{type:"state",code:room.code},now)[0],404,"quem está de fora não vê");
  const [status,joined]=ask(bia,{type:"join",code:room.code,revision:0},now);assert.equal(status,200);assert.deepEqual([joined.side,joined.status],["b","playing"]);
  assert.equal(ask(eva,{type:"join",code:room.code,revision:0},now)[0],409);assert(!JSON.stringify(joined).includes(ana),"a sessão do outro não sai");
  assert.equal(ask(ana,{type:"apagar",code:room.code},now)[0],400);
  assert.equal(ask(bia,{type:"state",code:room.code},now+2*3600000)[0],404,"uma hora parada, a sala acaba");
  for (let index=0;index<61;index++) enter(ask,now);assert.equal(ask("",{type:"session"},now)[0],200,"one that asks for every place does not close the door");
});

test("celular anfitrião: mesmas respostas do servidor em partidas sorteadas",async()=>{
  let seed=7;const random=limit=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*limit);};
  const ends=new Map();let actions=0;
  for (let play=0;play<44;play++) {
    const ask=await house(),ids=[enter(ask,0),enter(ask,0)],speed=["bullet","blitz"][play%2],fast=play%3===0;
    let now=10,mine=ask(ids[0],{type:"create",speed,side:"w"},now)[1];const code=mine.code;
    let room={code,white_id:ids[0],black_id:null,moves:[],white_ms:mine.clock.w,black_ms:mine.clock.b,increment_ms:{bullet:1000,blitz:2000}[speed],turn:"w",turn_since:null,pace:speed,revision:0,status:"waiting",draw_offer:null,result:null,reason:null};
    ask(ids[1],{type:"join",code,revision:0},now);room=applyAction(room,ids[1],{type:"join",revision:0},now);
    const chess=new Chess();
    for (let step=0;step<180&&room.status==="playing";step++) {
      now+=random(fast?9000:900);
      const user=room.draw_offer&&random(2)?ids[room.draw_offer==="w"?1:0]:random(12)?ids[room.turn==="w"?0:1]:ids[random(2)],kind=random(90),moves=chess.moves({verbose:true}),best=moves.filter(move=>move.captured||move.promotion),pick=(best.length&&random(3)?best:moves)[random(best.length&&random(3)?best.length:moves.length)]??moves[0];
      const action=room.draw_offer&&!random(4)?{type:random(3)?"decline":"accept"}:kind===0?{type:"offer"}:kind===1?{type:"accept"}:kind===2?{type:"decline"}:kind===3&&step>120?{type:"resign"}:kind===4?{type:"move",uci:"e1e8"}:kind===5?{type:"move",uci:pick.from+pick.to+"q"}:kind===6?{type:"state"}:{type:"move",uci:pick.from+pick.to+(pick.promotion??"")};
      if (action.type!=="state") action.revision=random(40)?room.revision:room.revision-1;
      let wanted=[200];
      try {const next=applyAction(room,user,action,now);if (next.moves.length>room.moves.length) chess.move({from:action.uci.slice(0,2),to:action.uci.slice(2,4),promotion:action.uci[4]});room=next;}
      catch (error) {if (!(error instanceof GameConflict)) throw error;wanted=[409,error.message];}
      const [status,answer]=ask(user,{...action,code},now);actions++;
      assert.deepEqual([status,...(status===409?[answer.error]:[])],wanted,JSON.stringify(action)+" "+chess.fen());
      if (status===200) assert.deepEqual([answer.status,answer.turn,answer.revision,answer.moves,answer.clock,answer.result,answer.reason,answer.draw_offer],[room.status,room.turn,room.revision,room.moves,clockAt(room,now),room.result,room.reason,room.draw_offer]);
    }
    ends.set(room.reason,(ends.get(room.reason)??0)+1);
  }
  assert(actions>3000,"ações conferidas: "+actions);assert(ends.has("tempo")&&ends.has("acordo"),JSON.stringify([...ends]));
  // Finais certos: mate, afogamento e a repetição que começa depois de um peão andar duas casas.
  for (const [line,reason,result] of [["f2f3 e7e5 g2g4 d8h4","xeque-mate","0-1"],["e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6","regras","1/2-1/2"],["e2e4 g8f6 g1f3 f6g8 f3g1 g8f6 g1f3 f6g8 f3g1","regras","1/2-1/2"]]) {
    const ask=await house(),ids=[enter(ask,0),enter(ask,0)],{code}=ask(ids[0],{type:"create",speed:"rapid",side:"w"},0)[1];ask(ids[1],{type:"join",code,revision:0},0);
    let last;line.split(" ").forEach((uci,index)=>{last=ask(ids[index%2],{type:"move",code,uci,revision:index+1},index)[1];});
    assert.deepEqual([last.status,last.reason,last.result],["over",reason,result]);
  }
});
