/* SPDX-License-Identifier: AGPL-3.0-only */
import { Chess } from "chess.js";
export class GameConflict extends Error {}
const colors=["w","b"];
const rival = color => color==="w"?"b":"w";
const userFor = (room,color) => color==="w"?room.white_id:room.black_id;
const winner = color => color==="w"?"1-0":"0-1";
const result = (room, score, reason) => ({...room,status:"over",result:score,reason,turn_since:null,draw_offer:null});

export function clockAt(room, now) {
  const left={w:room.white_ms,b:room.black_ms};
  if (room.status==="playing"&&Number.isFinite(room.turn_since)) {
    left[room.turn]=Math.max(0,left[room.turn]-Math.max(0,now-room.turn_since));
  }
  return left;
}
function replay(room) {
  const chess=new Chess();
  for (const code of room.moves) chess.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]});
  return chess;
}
export function cannotMateOnTime(position,side) {
  // Prove impossibility only: no non-king piece, dead material, stalemate,
  // or ALL legal continuations within a small bounded tree prove impossibility.
  // An unproven branch keeps the existing time-loss policy (not a FIDE proof).
  let budget=64;
  function impossible(depth) {
    if (--budget<0) return false;
    const modern=typeof position.isInsufficientMaterial==="function";
    if (modern?position.isCheckmate():position.in_checkmate()) return position.turn()===side;
    if ((modern?position.isInsufficientMaterial():position.insufficient_material())||
        !position.board().some(row=>row.some(piece=>piece?.color===side&&piece.type!=="k"))||
        (modern?position.isStalemate():position.in_stalemate())) return true;
    if (!depth) return false;
    const moves=position.moves();
    if(moves.length>budget) return false;
    for(const move of moves){
      position.move(move);
      let result;
      try {result=impossible(depth-1);} finally {position.undo();}
      if(!result)return false;
    }
    return moves.length>0;
  }
  return impossible(2);
}
function timedLoss(room, now) {
  const clock=clockAt(room,now);
  if (room.status!=="playing"||clock[room.turn]>0) return room;
  const recipient=rival(room.turn);
  const chess=replay(room);
  if(chess.isCheckmate())return result(room,winner(rival(chess.turn())),"xeque-mate");
  if(chess.isDraw())return result(room,"1/2-1/2","regras");
  const draw=cannotMateOnTime(chess,recipient);
  return result({...room,white_ms:clock.w,black_ms:clock.b},draw?"1/2-1/2":winner(recipient),"tempo");
}
const DAY=86400000;
/* A room nobody came back to: the time ran out with both away, or an invitation nobody answered for a day.
   Returns it closed, or null when it still counts. The boards of a simul close with their simul. */
export function forgotten(room, now) {
  const closed=timedLoss(room,now);
  if (closed!==room) return {...closed,revision:room.revision+1};
  return room.status==="waiting"&&!room.simul_id&&now-Date.parse(room.created_at)>DAY?
    {...result(room,null,"Convite cancelado"),revision:room.revision+1}:null;
}
export function applyAction(room, user, action, now) {
  if (!Number.isSafeInteger(now)||!action||typeof action.type!=="string") throw new GameConflict("Ação inválida.");
  if (action.type==="join") {
    if (room.status!=="waiting"||room.revision!==action.revision) throw new GameConflict("Convite indisponível.");
    if (room.white_id===user||room.black_id===user) return room;
    const side=room.white_id?"b":"w";
    return {...room,[side==="w"?"white_id":"black_id"]:user,status:"playing",turn_since:now,revision:room.revision+1};
  }
  const side=colors.find(color=>userFor(room,color)===user);
  if (!side) throw new GameConflict("Você precisa participar da partida.");
  const expired=timedLoss(room,now);
  if (expired!==room) return {...expired,revision:room.revision+1};
  if (action.type==="state") return room;
  if (action.type==="cancel"&&room.status==="waiting"&&room.revision===action.revision) {
    return {...result(room,null,"Convite cancelado"),revision:room.revision+1};
  }
  if (room.revision!==action.revision||room.status!=="playing") throw new GameConflict("Posição desatualizada.");
  const next={...room,revision:room.revision+1};
  const left=clockAt(room,now);
  const frozen={...next,white_ms:left.w,black_ms:left.b};
  if (action.type==="resign") return result(frozen,winner(rival(side)),"desistência");
  if (action.type==="offer") return {...next,draw_offer:side};
  if (action.type==="decline"&&room.draw_offer===rival(side)) return {...next,draw_offer:null};
  if (action.type==="accept"&&room.draw_offer===rival(side)) return result(frozen,"1/2-1/2","acordo");
  if (action.type!=="move"||room.turn!==side||!/^([a-h][1-8]){2}[qrbn]?$/.test(action.uci)) {
    throw new GameConflict("Lance inválido ou fora da vez.");
  }
  const chess=replay(room);
  const uci=action.uci;
  let move;
  try { move=chess.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]}); }
  catch (_) { throw new GameConflict("Lance ilegal."); }
  if (Boolean(move.promotion)!==Boolean(uci[4])) throw new GameConflict("Promoção inválida.");
  left[side]+=room.increment_ms;
  Object.assign(next,{moves:[...room.moves,uci],white_ms:left.w,black_ms:left.b,
    turn:chess.turn(),turn_since:now,draw_offer:null});
  if (chess.isCheckmate()) return result(next,winner(side),"xeque-mate");
  if (chess.isDraw()) return result(next,"1/2-1/2","regras");
  return next;
}
