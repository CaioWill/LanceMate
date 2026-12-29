/* SPDX-License-Identifier: AGPL-3.0-only */
/* The rooms of the house kept by this phone, without a computer. LanHouse.java listens on the private address and only takes
 * /lan-api; each request comes here, and the answer goes back. The rules are the ones of online/lan.mjs and game.mjs, with the
 * same limits: online/lan-host.test.mjs plays both side by side and does not let them differ.
 * Nothing here is saved: closing the app ends the rooms, as on the computer. */
const lanHouse=(()=>{
  const bridge=window===window.top?window.LanceLanHost:null, HOUR=3600000;
  const PACES={bullet:[60000,1000],blitz:[180000,2000],rapid:[600000,0],classic:[1800000,15000]};
  const sessions=new Map(), rooms=new Map();
  const conflict=message=>Object.assign(new Error(message),{conflict:true});
  const rival=color=>color==="w"?"b":"w", winner=color=>color==="w"?"1-0":"0-1";
  const over=(room,result,reason)=>({...room,status:"over",result,reason,turn_since:null,draw_offer:null});
  const random=bytes=>Array.from(crypto.getRandomValues(new Uint8Array(bytes)),byte=>byte.toString(16).padStart(2,"0")).join("");
  function clockAt(room,now) {
    const left={w:room.white_ms,b:room.black_ms};
    if (room.status==="playing"&&Number.isFinite(room.turn_since)) left[room.turn]=Math.max(0,left[room.turn]-Math.max(0,now-room.turn_since));
    return left;
  }
  const uciMove=uci=>({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
  /* The third time of a position ends the game. The rules of the page count a pawn that just walked two squares as another
     position even when nobody can take it in passing; the server does not, and neither do the rules of chess. */
  function replay(room) {
    const chess=new Chess(), times=new Map();
    let again=0;
    const see=()=>{
      const [board,turn,castling,passing]=chess.fen().split(" "), column=passing.charCodeAt(0), row=turn==="w"?5:4;
      const taker=passing!=="-"&&[column-1,column+1].some(at=>{const piece=at>96&&at<105?chess.get(String.fromCharCode(at)+row):null;return piece?.type==="p"&&piece.color===turn;});
      const key=[board,turn,castling,taker?passing:"-"].join(" ");
      again=(times.get(key)??0)+1;times.set(key,again);
    };
    const move=uci=>{const done=chess.move(uciMove(uci));if (done) see();return done;};
    see();
    for (const uci of room.moves) move(uci);
    return {chess,move,drawn:()=>again>2||Number(chess.fen().split(" ")[4])>=100||chess.in_stalemate()||chess.insufficient_material()};
  }
  /* Proves only that no mate is possible; without a proof the flag loses. */
  function cannotMate(position,side) {
    let budget=64;
    const impossible=depth=>{
      if (--budget<0) return false;
      if (position.in_checkmate()) return position.turn()===side;
      if (position.insufficient_material()||!position.board().some(row=>row.some(piece=>piece?.color===side&&piece.type!=="k"))||position.in_stalemate()) return true;
      if (!depth) return false;
      const moves=position.moves();
      if (moves.length>budget) return false;
      for (const move of moves) {
        position.move(move);
        let none;
        try {none=impossible(depth-1);} finally {position.undo();}
        if (!none) return false;
      }
      return moves.length>0;
    };
    return impossible(2);
  }
  function timedLoss(room,now) {
    const clock=clockAt(room,now);
    if (room.status!=="playing"||clock[room.turn]>0) return room;
    const other=rival(room.turn), {chess,drawn}=replay(room);
    if (chess.in_checkmate()) return over(room,winner(rival(chess.turn())),"xeque-mate");
    if (drawn()) return over(room,"1/2-1/2","regras");
    const draw=cannotMate(chess,other);
    return over({...room,white_ms:clock.w,black_ms:clock.b},draw?"1/2-1/2":winner(other),"tempo");
  }
  function act(room,user,action,now) {
    if (action.type==="join") {
      if (room.status!=="waiting"||room.revision!==action.revision) throw conflict("Convite indisponível.");
      if (room.white_id===user||room.black_id===user) return room;
      return {...room,[room.white_id?"black_id":"white_id"]:user,status:"playing",turn_since:now,revision:room.revision+1};
    }
    const side=room.white_id===user?"w":room.black_id===user?"b":"";
    if (!side) throw conflict("Você precisa participar da partida.");
    const expired=timedLoss(room,now);
    if (expired!==room) return {...expired,revision:room.revision+1};
    if (action.type==="state") return room;
    if (action.type==="cancel"&&room.status==="waiting"&&room.revision===action.revision) return {...over(room,null,"Convite cancelado"),revision:room.revision+1};
    if (room.revision!==action.revision||room.status!=="playing") throw conflict("Posição desatualizada.");
    const next={...room,revision:room.revision+1}, left=clockAt(room,now), frozen={...next,white_ms:left.w,black_ms:left.b};
    if (action.type==="resign") return over(frozen,winner(rival(side)),"desistência");
    if (action.type==="offer") return {...next,draw_offer:side};
    if (action.type==="decline"&&room.draw_offer===rival(side)) return {...next,draw_offer:null};
    if (action.type==="accept"&&room.draw_offer===rival(side)) return over(frozen,"1/2-1/2","acordo");
    if (action.type!=="move"||room.turn!==side||!/^([a-h][1-8]){2}[qrbn]?$/.test(action.uci)) throw conflict("Lance inválido ou fora da vez.");
    const {chess,move:play,drawn}=replay(room), move=play(action.uci);
    if (!move) throw conflict("Lance ilegal.");
    if (Boolean(move.promotion)!==Boolean(action.uci[4])) throw conflict("Promoção inválida.");
    left[side]+=room.increment_ms;
    Object.assign(next,{moves:[...room.moves,action.uci],white_ms:left.w,black_ms:left.b,turn:chess.turn(),turn_since:now,draw_offer:null});
    if (chess.in_checkmate()) return over(next,winner(side),"xeque-mate");
    return drawn()?over(next,"1/2-1/2","regras"):next;
  }
  function prune(now) {
    for (const [id,session] of sessions) if (now-session.last>12*HOUR) sessions.delete(id);
    for (const [id,room] of rooms) {const age=now-(room.turn_since??room.updated);if (age>(room.status==="waiting"?HOUR/2:HOUR)) rooms.delete(id);}
  }
  const view=(room,user,now)=>({code:room.code,side:room.white_id===user?"w":"b",status:room.status,turn:room.turn,revision:room.revision,moves:room.moves,
    clock:clockAt(room,now),pace:room.pace,result:room.result,reason:room.reason,draw_offer:room.draw_offer,rematch:"unavailable"});
  const playing=user=>[...rooms.values()].some(room=>room.status!=="over"&&(room.white_id===user||room.black_id===user));
  /* One request of a device of the house: [status,answer]. */
  function handle(token,text,now=Math.trunc(performance.now())) {
    let action=null;
    try {action=JSON.parse(text);} catch (_) {}
    if (!action||typeof action.type!=="string") return [400,{error:"Pedido inválido."}];
    prune(now);
    if (action.type==="session") {
      // Full: the oldest one that is not in a room gives its place, so nobody closes the door by asking for all of them.
      if (sessions.size>=64) {const idle=[...sessions].filter(([id])=>!playing(id)).sort((a,b)=>a[1].last-b[1].last)[0];if (idle) sessions.delete(idle[0]);}
      if (sessions.size>=64) return [429,{error:"Limite de sessões desta rede."}];
      const id=random(24);sessions.set(id,{last:now});
      return [200,{token:id}];
    }
    const session=sessions.get(token);
    if (!session) return [401,{error:"Abra uma sessão local."}];
    session.last=now;
    if (action.type==="create") {
      if (!Object.hasOwn(PACES,action.speed)||!["w","b"].includes(action.side)) return [400,{error:"Ritmo ou cor inválidos."}];
      if (playing(token)||rooms.size>=64) return [409,{error:"Já existe uma sala aberta ou o servidor atingiu o limite."}];
      const [base,increment_ms]=PACES[action.speed];
      const room={code:random(12),white_id:action.side==="w"?token:null,black_id:action.side==="b"?token:null,moves:[],white_ms:base,black_ms:base,increment_ms,
        turn:"w",turn_since:null,pace:action.speed,updated:now,revision:0,status:"waiting",draw_offer:null,result:null,reason:null};
      rooms.set(room.code,room);
      return [200,view(room,token,now)];
    }
    const room=rooms.get(action.code), member=Boolean(room)&&(room.white_id===token||room.black_id===token);
    if (!room||!member&&action.type!=="join") return [404,{error:"Sala indisponível."}];
    if (!["join","state","cancel","resign","offer","accept","decline","move"].includes(action.type)) return [400,{error:"Pedido inválido."}];
    if (!member&&playing(token)) return [409,{error:"Já existe uma sala aberta para esta sessão."}];
    try {
      let next=act(room,token,action,now);
      if (next!==room) {
        if (next.moves.length>=700&&next.status==="playing") next={...next,status:"over",turn_since:null,result:null,reason:"Limite técnico de lances atingido."};
        rooms.set(room.code,{...next,updated:now});
      }
      return [200,view(next,token,now)];
    } catch (error) {
      if (!error.conflict) throw error;
      return [409,{error:error.message}];
    }
  }
  window.lanceLanAsk=(id,token,text)=>{
    let status=500, answer={error:"Falha no servidor local."};
    try {[status,answer]=handle(token,text);} catch (_) {}
    bridge?.answer(id,status,JSON.stringify(answer));
  };
  let address="";
  const read=text=>{let value={};try {value=JSON.parse(text);} catch (_) {}address=typeof value.address==="string"?value.address:"";return {address,addresses:Array.isArray(value.addresses)?value.addresses:[]};};
  const forget=()=>{sessions.clear();rooms.clear();};
  // The page opened again: the rooms it kept are gone, so the door closes too.
  if (bridge) bridge.stop();
  return Object.freeze({handle,get open() {return Boolean(address);},
    // The same three words the computer program has (desktop/lan-host.cjs).
    host:bridge?Object.freeze({state:async()=>read(bridge.state()),start:async wanted=>{if (!address) forget();return read(bridge.start(wanted||""));},stop:async()=>{forget();return read(bridge.stop());}}):null});
})();
