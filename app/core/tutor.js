/* SPDX-License-Identifier: AGPL-3.0-only */
const TUTOR_FILES="abcdefgh";
const TUTOR_TARGETS={p:"o peão",n:"o cavalo",b:"o bispo",r:"a torre",q:"a dama"};

function tutorKnightFork(position,move) {
  if (move.piece!=="n"||!position.in_check()) return "";
  const file=TUTOR_FILES.indexOf(move.to[0]), rank=Number(move.to[1]);
  const targets=[];
  let checksKing=false;
  for (const [dx,dy] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const hitFile=TUTOR_FILES[file+dx], hitRank=rank+dy;
    if (!hitFile||hitRank<1||hitRank>8) continue;
    const square=hitFile+hitRank, target=position.get(square);
    if (target?.color!==position.turn()) continue;
    if (target.type==="k") checksKing=true;
    else if (target.type!=="p") targets.push(uiText("{piece} em {square}",{piece:uiText(TUTOR_TARGETS[target.type]),square}));
  }
  return checksKing&&targets.length?uiText("O cavalo dá xeque de {square} e também ataca {targets}.",{
    square:move.to,targets:targets.join(uiText(" e "))
  }):"";
}

function tutorPassedPawn(position,square,color) {
  const step=color==="w"?1:-1, file=TUTOR_FILES.indexOf(square[0]);
  for (let rank=Number(square[1])+step;rank>=2&&rank<=7;rank+=step) {
    for (let column=Math.max(0,file-1);column<=Math.min(7,file+1);column++) {
      const piece=position.get(TUTOR_FILES[column]+rank);
      if (piece?.type==="p"&&piece.color!==color) return false;
    }
  }
  return true;
}

function tutorDirectOpposition(board,square,opponent) {
  const rank=board.findIndex(row=>row.some(piece=>piece?.type==="k"&&piece.color===opponent));
  if (rank<0) return false;
  const file=board[rank].findIndex(piece=>piece?.type==="k"&&piece.color===opponent);
  const x=TUTOR_FILES.indexOf(square[0]),y=8-Number(square[1]);
  const dx=Math.abs(x-file),dy=Math.abs(y-rank);
  // This lesson needs a free entry square. A pawn between the kings
  // changes the plan even if the two kings are two squares apart.
  return (dx===2&&dy===0||dx===0&&dy===2)&&!board[(y+rank)/2][(x+file)/2];
}

function tutorReferenceMove(position,best) {
  return best&&position.moves({verbose:true}).find(candidate=>
    candidate.from===best.from&&candidate.to===best.to&&pt(candidate.san)===best.san);
}

function mateInTwoDefenses(position,move) {
  position.move(move);
  const replies=position.game_over()?[]:position.moves();
  const refutation=replies.find(reply=>{
    position.move(reply);
    const escapes=position.game_over()||!position.moves().some(candidate=>candidate.endsWith("#"));
    position.undo();
    return escapes;
  });
  position.undo();
  return {replies,refutation};
}

function tutorMateCalculationCandidate(judgment) {
  return Boolean(judgment && !judgment.provisional && judgment.source===STOCKFISH_SOURCE &&
    judgment.cls>=4 && judgment.theme==="missed" && judgment.b);
}

function tutorMateCalculationOpportunity(position,judgment) {
  if (!tutorMateCalculationCandidate(judgment)||position.game_over()||
      position.moves().some(move=>move.endsWith("#"))) return null;
  const best=tutorReferenceMove(position,judgment.b);
  const played=position.moves({verbose:true}).find(move=>move.san===judgment.san);
  if (!best||!played||moveCode(best)===moveCode(played)) return null;
  const reference=mateInTwoDefenses(position,best);
  if (!reference.replies.length||reference.refutation) return null;
  const attempt=mateInTwoDefenses(position,played);
  return !attempt.replies.length||attempt.refutation?{fen:position.fen()}:null;
}

function tutorKingEndgameCandidate(judgment) {
  return Boolean(judgment && !judgment.provisional && judgment.source===STOCKFISH_SOURCE &&
    judgment.cls>=4 && judgment.b?.san?.startsWith("R"));
}

function tutorOppositionOpportunity(position,judgment) {
  if (!tutorKingEndgameCandidate(judgment)) return false;
  const board=position.board();
  const pieces=board.flat().filter(Boolean);
  if (pieces.length!==3||!pieces.some(piece=>piece.type==="p")) return false;
  const reference=tutorReferenceMove(position,judgment.b);
  const played=position.moves({verbose:true}).find(move=>move.san===judgment.san);
  const opponent=position.turn()==="w"?"b":"w";
  return Boolean(reference?.piece==="k" && !reference.captured && played &&
    tutorDirectOpposition(board,reference.to,opponent) &&
    (played.piece!=="k"||!tutorDirectOpposition(board,played.to,opponent)));
}

// Only pawn advances and the king's legal replies are part of this race.
function tutorDirectPawnEscape(position,pawnSquare,pawnColor,memo) {
  const key=position.fen().split(" ",2).join(" ");
  if (memo.has(key)) return memo.get(key);
  const attacker=position.turn()===pawnColor;
  const moves=position.moves(attacker?{square:pawnSquare,verbose:true}:{verbose:true});
  const escapes=moves.length>0&&(attacker?moves.some(move=>{
    if (move.promotion&&move.promotion!=="q") return false;
    position.move(move);
    const survives=move.promotion
      ? !position.moves({verbose:true}).some(reply=>reply.to===move.to)
      : tutorDirectPawnEscape(position,move.to,pawnColor,memo);
    position.undo();
    return survives;
  }):moves.every(move=>{
    if (move.to===pawnSquare) return false;
    position.move(move);
    const survives=tutorDirectPawnEscape(position,pawnSquare,pawnColor,memo);
    position.undo();
    return survives;
  }));
  memo.set(key,escapes);
  return escapes;
}

function tutorSquareOpportunity(position,judgment) {
  if (!tutorKingEndgameCandidate(judgment)) return null;
  return tutorSquareDecision(position,judgment,false);
}

function tutorSquareDecision(position,judgment,applied) {
  const side=position.turn(), pieces=position.board().flat();
  if (pieces.filter(Boolean).length!==3) return null;
  const pawnIndex=pieces.findIndex(piece=>piece?.type==="p"&&piece.color!==side);
  if (pawnIndex<0) return null;
  const rank=8-Math.floor(pawnIndex/8), file=TUTOR_FILES[pawnIndex%8], pawn=file+rank;
  const pawnColor=side==="w"?"b":"w", promotion=pawnColor==="w"?8:1;
  const legal=position.moves({verbose:true});
  const played=legal.find(move=>
    move.san===judgment.san&&move.from===judgment.from&&move.to===judgment.to);
  const defense=applied?played:tutorReferenceMove(position,judgment.b);
  if (defense?.piece!=="k"||defense.captured||played?.piece!=="k"||played.captured) return null;

  function after(move) {
    const result=new Chess(position.fen());
    result.move(move);
    const advances=result.moves({square:pawn,verbose:true});
    if (!advances.length) return null;
    const distance=Math.max(Math.abs(TUTOR_FILES.indexOf(move.to[0])-TUTOR_FILES.indexOf(file)),
      Math.abs(Number(move.to[1])-promotion));
    const turns=Math.abs(promotion-rank)-(advances.some(advance=>advance.flags.includes("b"))?1:0);
    return {result,inside:distance<=turns};
  }

  const corrected=after(defense);
  if (!corrected?.inside) return null;
  const memo=new Map();
  const alternatives=applied?legal:[played];
  const mistake=alternatives.some(move=>{
    if (move.captured||move.to===defense.to) return false;
    const result=after(move);
    return result&&!result.inside&&tutorDirectPawnEscape(result.result,pawn,pawnColor,memo);
  });
  return mistake&&!tutorDirectPawnEscape(corrected.result,pawn,pawnColor,memo)?{square:defense.to,pawn}:null;
}

function tutorRookEndgameCandidate(judgment) {
  return Boolean(judgment && !judgment.provisional && judgment.source===STOCKFISH_SOURCE &&
    judgment.cls>=4 && judgment.b?.san?.startsWith("T"));
}

function tutorLucenaOpportunity(position,judgment) {
  if (!tutorRookEndgameCandidate(judgment)||!position.in_check()) return null;
  const side=position.turn(), direction=side==="w"?1:-1;
  const bridgeRank=side==="w"?4:5;
  const board=position.board(), pieces=[];
  for (const [rank,row] of board.entries()) {
    for (const [file,piece] of row.entries()) {
      if (piece) pieces.push({...piece,square:TUTOR_FILES[file]+(8-rank)});
    }
  }
  if (pieces.length!==5) return null;
  const pawn=pieces.find(piece=>piece.type==="p"&&piece.color===side);
  if (!pawn||Number(pawn.square[1])!==bridgeRank+3*direction) return null;
  const file=pawn.square[0], square=file+bridgeRank, kingSquare=file+(bridgeRank+direction);
  const king=position.get(kingSquare);
  const checkingRook=pieces.find(piece=>piece.type==="r"&&piece.color!==side);
  if (king?.type!=="k"||king.color!==side||!checkingRook||
      checkingRook.square[0]!==file||(Number(checkingRook.square[1])-bridgeRank)*direction>=0) return null;
  const legal=position.moves({verbose:true});
  const best=legal.find(move=>move.from===judgment.b.from&&move.to===square&&move.to===judgment.b.to&&
    move.piece==="r"&&!move.captured&&pt(move.san)===judgment.b.san);
  const played=legal.find(move=>move.san===judgment.san&&move.from===judgment.from&&move.to===judgment.to);
  if (!best||!played||best.san===played.san) return null;
  const line=new Chess(position.fen());
  line.move(best.san);
  if (!line.move({from:checkingRook.square,to:square})||!line.move({from:kingSquare,to:square})) return null;
  return {square};
}

function tutorPhilidorOpportunity(position,judgment) {
  if (!tutorRookEndgameCandidate(judgment)||position.in_check()) return null;
  const side=position.turn(), direction=side==="b"?1:-1, rank=side==="b"?6:3;
  const board=position.board(), pieces=board.flat().filter(Boolean);
  if (pieces.length!==5||pieces.filter(piece=>piece.type==="r").length!==2) return null;
  const file=board[8-rank].findIndex(piece=>piece?.type==="p"&&piece.color!==side);
  if (file<0) return null;
  const defendingKing=position.get(TUTOR_FILES[file]+(rank+2*direction));
  if (defendingKing?.type!=="k"||defendingKing.color!==side) return null;
  const best=tutorReferenceMove(position,judgment.b);
  const played=position.moves({verbose:true}).find(move=>
    move.san===judgment.san&&move.from===judgment.from&&move.to===judgment.to);
  if (best?.piece!=="r"||played?.piece!=="r"||best.captured||played.captured||
      best.from!==played.from||Number(best.from[1])!==rank||Number(played.to[1])!==rank||
      best.from[0]!==best.to[0]||(rank-Number(best.to[1]))*direction<2) return null;

  const actual=new Chess(position.fen()), defense=new Chess(position.fen());
  actual.move(played);
  defense.move(best);
  for (const king of actual.moves({verbose:true})) {
    if (king.piece!=="k"||king.captured||Number(king.from[1])!==rank-direction||Number(king.to[1])!==rank||
        Math.abs(TUTOR_FILES.indexOf(king.to[0])-file)!==1||!defense.move(king)) continue;
    const check=defense.moves({verbose:true,square:best.to}).find(move=>
      move.to===king.to[0]+best.to[1]&&move.san.endsWith("+"));
    defense.undo();
    if (check) return {square:best.to,entry:king.to};
  }
  return null;
}

// Only endings established by the position itself, without inferring a
// repetition, a claim or an agreed result from a single diagram.
function tutorBoardEnding(position) {
  if(position.in_checkmate())return "mate";
  if(position.in_stalemate())return "stalemate";
  return position.insufficient_material()?"material":"";
}

function tutorPlan(before,after,move,ending=tutorBoardEnding(after)) {
  if(ending==="mate")return uiText("Xeque-mate. O xeque encerra a partida porque todas as defesas legais estão cobertas.");
  if(ending==="stalemate")return uiText("Empate por afogamento. O lado que deve jogar está sem lance legal e seu rei não está em xeque.");
  if(ending==="material")return uiText("Empate por material insuficiente. Com as peças que restaram, nenhum dos lados pode dar mate.");
  const fork=tutorKnightFork(after,move);
  if (fork) return fork;
  if (move.piece==="p"&&!move.promotion) {
    const enPassant=move.flags.includes("b")&&after.moves({verbose:true}).some(reply=>reply.flags.includes("e"));
    if (!enPassant&&tutorPassedPawn(after,move.to,move.color)) {
      return uiText(tutorPassedPawn(before,move.from,move.color)?
        "O lance avança um peão passado em {square}. Calcule se o rei ou outra peça pode apoiar o avanço até a promoção.":
        "O lance cria um peão passado em {square}. Calcule se o rei ou outra peça pode apoiar o avanço até a promoção.",{square:move.to});
    }
    if (/^[de][45]$/.test(move.to)) {
      const file=TUTOR_FILES.indexOf(move.to[0]), rank=Number(move.to[1])+(move.color==="w"?1:-1);
      return uiText("O peão ocupa o centro em {square} e controla {left} e {right}.",{
        square:move.to,left:TUTOR_FILES[file-1]+rank,right:TUTOR_FILES[file+1]+rank
      });
    }
  }
  if (move.piece==="r") {
    const file=move.to[0];
    const open=board=>Array.from({length:6},(_,index)=>board.get(file+(index+2))).every(piece=>piece?.type!=="p");
    if (open(after)&&(move.from[0]!==file||!open(before))) {
      return uiText("A torre ocupa a coluna {file}, livre de peões. Procure casas de entrada antes de avançar.",{file:"“"+file+"”"});
    }
  }
  if (move.piece==="k") {
    const board=after.board();
    if (board.flat().filter(Boolean).every(piece=>piece.type==="p"||piece.type==="k")&&
        tutorDirectOpposition(board,move.to,after.turn())) {
      return uiText("Os reis ficam em oposição direta, com uma casa entre eles. Observe quais casas seu rei pode conquistar se o outro rei ceder espaço.");
    }
  }
  return "";
}

function tutorReply(position,localSan) {
  if (!localSan) return "";
  const reply=position.moves({verbose:true}).find(move=>pt(move.san)===localSan);
  if (!reply) return "";
  position.move(reply);
  const fork=tutorKnightFork(position,reply), move=localizedNotation(reply.san);
  if (fork) return uiText("Na linha calculada, o adversário joga {move}.",{move})+" "+fork;
  if (reply.captured) {
    const target=reply.flags.includes("e")?reply.to[0]+reply.from[1]:reply.to;
    const recapture=position.moves({verbose:true}).some(move=>move.to===reply.to&&move.captured);
    return uiText("Na linha calculada, {move} captura {piece} em {square}.",{
      move,piece:uiText(TUTOR_TARGETS[reply.captured]),square:target
    })+(recapture?"":" "+uiText("A peça captora fica em {square} sem recaptura legal imediata.",{square:reply.to}));
  }
  if (position.in_check()) return uiText("A resposta calculada, {move}, dá xeque.",{move});
  return "";
}

function tutorEvidence(fen,analysis) {
  const before=new Chess(fen), after=new Chess(fen), played=after.move(analysis.san);
  if (!played) return null;
  const ending=tutorBoardEnding(after);
  const plan=tutorPlan(before,after,played,ending);
  const mate=ending==="mate",draw=ending==="stalemate"||ending==="material";
  if (analysis.provisional||mate) return {played,mate,draw,plan,reply:"",alternative:""};
  const reply=draw?"":tutorReply(after,analysis.actual?.[0]);
  const best=analysis.b;
  let alternative="";
  if (best) {
    const other=new Chess(fen);
    const move=tutorReferenceMove(other,best);
    if (move&&moveCode(move)!==moveCode(played)) {
      other.move(move);
      alternative=tutorPlan(before,other,move);
    }
  }
  return {played,mate,draw,plan,reply,alternative};
}
