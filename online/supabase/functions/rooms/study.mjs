/* SPDX-License-Identifier: AGPL-3.0-only */
import {Chess} from "chess.js";

const codePattern=/^[a-f0-9]{24}$/;
const square=/^[a-h][1-8]$/;
const movePattern=/^([a-h][1-8]){2}[qrbn]?$/;
const noteId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const colors=new Set(["green","blue","red"]);
const command=new Map([["studyCreate","create"],["studyJoin","join"],["studyState","state"],["studyList","list"],["studyDelete","delete"]]);
export const studyActions=new Set([...command.keys(),"studyWrite"]);
const accepted=data=>({status:200,data});
const refused=(error,status=409)=>({status,data:{error}});
const rude=error=>error?.code==="P0451"?refused("Há palavrão no texto. Reescreva para enviar."):null;
const clean=(value,length)=>{
  if (typeof value!=="string") return null;
  const text=value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"").trim();
  return text.length&&text.length<=length?text:null;
};

export function studyPosition(fen) {
  if (typeof fen!=="string"||fen.length>120) throw Error("Posição FEN inválida.");
  const board=new Chess(fen);
  const other=board.turn()==="w"?"b":"w";
  const king=[];
  board.board().forEach((row,y)=>row.forEach((piece,x)=>{
    if (piece?.color===other&&piece.type==="k") king.push("abcdefgh"[x]+(8-y));
  }));
  if (king.length!==1||board.isAttacked(king[0],board.turn())) throw Error("Posição FEN inválida.");
  return board;
}

function applyUci(board,uci) {
  if (typeof uci!=="string"||!movePattern.test(uci)) throw Error("Lance inválido.");
  const played=board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
  if (Boolean(played.promotion)!==Boolean(uci[4])) throw Error("Promoção inválida.");
  return played.san;
}

export function validatedStudyChange(room,change) {
  if (!change||typeof change!=="object"||Array.isArray(change)) throw Error("Ação de estudo inválida.");
  switch (change.kind) {
    case "move": {
      if (room.ply!==room.moves.length||room.moves.length>=240) throw Error("Vá ao último lance para continuar o estudo.");
      const board=studyPosition(room.initialFen);
      for (const uci of room.moves) applyUci(board,uci);
      try {applyUci(board,change.uci);}
      catch (_) {throw Error("Lance ilegal nesta posição.");}
      return {kind:"move",uci:change.uci};
    }
    case "cursor":
      if (!Number.isInteger(change.ply)||change.ply<0||change.ply>room.moves.length) throw Error("Lance fora do estudo.");
      return {kind:"cursor",ply:change.ply};
    case "arrow":
      if (![change.from,change.to].every(value=>typeof value==="string"&&square.test(value))||
          change.from===change.to||!colors.has(change.color)) throw Error("Seta inválida.");
      return {kind:"arrow",from:change.from,to:change.to,color:change.color};
    case "note": {
      const text=clean(change.text,650);
      if (!text) throw Error("Escreva uma anotação de até 650 caracteres.");
      return {kind:"note",text};
    }
    case "variation": {
      if (!Array.isArray(change.moves)||!change.moves.length||change.moves.length>8) throw Error("Variante inválida.");
      const board=studyPosition(room.initialFen);
      for (const uci of room.moves.slice(0,room.ply)) applyUci(board,uci);
      try {return {kind:"note",text:"Variante de estudo · "+change.moves.map(uci=>applyUci(board,uci)).join(" ")};}
      catch (_) {throw Error("A variante contém um lance ilegal.");}
    }
    case "removeNote":
      if (typeof change.id!=="string"||!noteId.test(change.id)) throw Error("Anotação inválida.");
      return {kind:"removeNote",id:change.id};
    case "close":
      if (!room.owner) throw Error("Somente quem criou a sala pode encerrá-la.");
      return {kind:"close"};
    default: throw Error("Ação de estudo inválida.");
  }
}

export async function handleStudy(db,actor,action) {
  const code=action.code;
  if (!["studyCreate","studyList"].includes(action.type)&&(typeof code!=="string"||!codePattern.test(code))) {
    return refused("Código de estudo inválido.",400);
  }
  async function access(kind,title=null,initial=null) {
    return db.rpc("lance_study_access",{actor,command:kind,room_code:code??null,title,starting_fen:initial});
  }
  if (action.type!=="studyWrite") {
    let title=null,fen=null;
    if (action.type==="studyCreate") {
      title=clean(action.title,72);
      if (!title) return refused("Dê um nome de até 72 caracteres ao estudo.",400);
      try {fen=action.fen?studyPosition(action.fen).fen():new Chess().fen();}
      catch (_) {return refused("Posição FEN inválida.",400);}
    }
    const {data,error}=await access(command.get(action.type),title,fen);
    if (error||!data) return rude(error)??refused("Não foi possível consultar o estudo.",503);
    return data.error?refused(data.error):accepted(data);
  }

  if (!Number.isInteger(action.revision)||action.revision<0||action.revision>2147483646) return refused("Revisão inválida.",400);
  const {data:room,error:readError}=await access("state");
  if (readError||!room) return refused("Não foi possível consultar o estudo.",503);
  if (room.error) return refused(room.error);
  if (room.revision!==action.revision) return accepted({conflict:true,room});
  let change;
  try {change=validatedStudyChange(room,action.change);}
  catch (error) {return refused(error.message);}
  const {data,error}=await db.rpc("lance_study_write",{actor,room_code:code,expected:action.revision,change});
  if (error||!data) return rude(error)??refused("Não foi possível atualizar o estudo.",503);
  return data.error?refused(data.error):accepted(data);
}
