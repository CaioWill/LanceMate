/* SPDX-License-Identifier: AGPL-3.0-only */
// How much a move really cost and what happened on the board. Rules only: every cause is replayed on the
// board, and a loss is only named when the material or the mate is there at the end of the line.

/* The ruler: chance of winning between people, not between engines */
/* Turned off in this version: in the reviews of the reasons, these were the ones that failed most.
   Their texts and paths stay in the app, so one can come back alone when its rule improves. */
const TUTOR_OFF=new Set(["win-simplified","king-opened","opening-king","tempo-lost","trapped-allowed","opening-time","passed-ignored/runs","passed-ignored/push","passed-ignored/born","passed-ignored/grown","passed-ignored/king"]);
const tutorOn=(point,fact)=>!TUTOR_OFF.has(point)&&!TUTOR_OFF.has(point+"/"+fact);
const MOVE_CUTS=[5,10,15], BOOK_CUT=10, EVAL_CAP=1000;
const CAUSE_PLIES=14, SHOWN_PLIES=6, LOST_EVAL=600;
const humanChance=cp=>wp(Math.max(-EVAL_CAP,Math.min(EVAL_CAP,cp)));
const moveCost=(before,after)=>Math.max(0,humanChance(before)-humanChance(after));
// 2 good, 3 theory, 4 inaccuracy, 5 mistake, 6 blunder.
function moveGrade(cost,book) {
  if (book&&cost<BOOK_CUT) return 3;
  return cost<MOVE_CUTS[0]?2:cost<MOVE_CUTS[1]?4:cost<MOVE_CUTS[2]?5:6;
}
/* How well a side played. Many easy moves must not hide the few that decided the game, so it is half an average
   that weighs each move by how much the game was changing there, and half a harmonic average. */
function moveWeights(rows) {
  const chance=[];
  for (const [k,row] of rows.entries()) chance.push(Number.isFinite(row?.before)?k%2?100-humanChance(row.before):humanChance(row.before):chance.at(-1)??50);
  const last=rows.at(-1);
  chance.push(Number.isFinite(last?.after)?rows.length%2?humanChance(last.after):100-humanChance(last.after):chance.at(-1)??50);
  const size=Math.max(2,Math.min(8,Math.floor(rows.length/10)));
  return rows.map((row,k)=>{
    const at=Math.max(0,Math.min(k+2-size,chance.length-size)), part=chance.slice(at,at+size), mean=part.reduce((sum,value)=>sum+value,0)/part.length;
    return Math.max(.5,Math.min(12,Math.sqrt(part.reduce((sum,value)=>sum+(value-mean)**2,0)/part.length)));
  });
}
const ratedMove=(game,rows,k,color)=>{const row=rows[k];return row?.cls!=null&&!row.provisional&&Number.isFinite(row.acc)&&row.acc>=0&&row.acc<=100&&(!row.san||row.san===game.mv[k])&&recordTurn(game,k)===color;};
// [acc, weight] of each move of one side; accuracyOf turns any list of them into one number.
function ratedMoves(game,color,rows=game.an) {
  const weights=moveWeights(rows);
  return rows.flatMap((row,k)=>ratedMove(game,rows,k,color)?[[row.acc,weights[k],k]]:[]);
}
function accuracyOf(moves) {
  if (!moves.length) return null;
  const weight=moves.reduce((sum,[,w])=>sum+w,0), mean=moves.reduce((sum,[acc,w])=>sum+acc*w,0)/weight;
  return (mean+moves.length/moves.reduce((sum,[acc])=>sum+1/Math.max(1,acc),0))/2;
}
// Mates have their own names. One that only took longer, or came in a lost game, is not a blunder.
const mateGrade=(theme,before,after)=>theme==="mate"&&before>-500?6:Math.max(theme==="missed"&&after<900?5:4,moveGrade(moveCost(before,after)));
/* A piece given away, or left untaken, when the game is already decided. The chance of winning hardly moves there, but the person must know. */
const GIVEN_CLASS=5, GIVEN_DROP=200, GIVEN_EVAL=400;
function tutorGiven(position,row) {
  const cost=moveCost(row.before,row.after);
  // Far behind, the number hardly moves even when a whole piece goes: there the material of the two lines decides.
  const behind=row.before<=-GIVEN_EVAL, dropped=row.before-row.after>=GIVEN_DROP||behind&&row.change<=-GIVEN_DROP&&row.gain-row.change>=GIVEN_DROP;
  if (!(behind||row.before>=LOST_EVAL&&cost<MOVE_CUTS[1])||!dropped||!row.b) return null;
  const played=tutorMoves(position).find(move=>move.san===row.san), best=tutorReferenceMove(position,row.b);
  if (!played||!best||best.san===played.san) return null;
  // A piece the best move took for nothing, left where it was.
  const free=best.captured&&played.to!==best.to?tutorExchange(position,best.to)-(played.captured?PZ_VALUE[played.captured]:0):0;
  if (free>=2) return {point:"capture-missed",move:played.san,best:best.san,piece:best.captured,square:best.to};
  const fall=(start,san,paid)=>{
    const reply=tutorStoredMove(start,san);
    if (!reply?.captured) return null;
    const square=tutorTakenAt(reply), net=reply.flags.includes("e")?1:tutorExchange(start,square);
    return {reply,square,net:net-(played.captured&&played.to===square?paid:0)};
  };
  const after=new Chess(position.fen());after.move(played);
  // Nothing falls at once, but the calculated answer wins a whole piece that the best move kept.
  const later=row.change<=-300&&row.gain-row.change>=300&&row.before-row.after>=2*GIVEN_DROP&&tutorStoredMove(after,row.actual?.[0]);
  const slow=()=>later?{point:"reply-missed",move:played.san,best:best.san,reply:later.san,fact:"trade"}:null;
  const lost=fall(after,row.actual?.[0],PZ_VALUE[played.captured]??0);
  if (!lost||lost.net<2||played.captured&&played.to!==lost.square&&PZ_VALUE[played.captured]>=lost.net) return slow();
  // With the best move the same kind of piece falls too: this move did not give it away.
  const better=new Chess(position.fen());better.move(best);
  if (best.captured&&best.to===played.to||fall(better,row.bestLine?.[1],0)?.net>=lost.net) return slow();
  const step=new Chess(after.fen());step.move(lost.reply);
  const info={move:played.san,best:best.san,reply:lost.reply.san,piece:lost.reply.captured,square:lost.square};
  return tutorCanRetake(step,lost.reply)?{point:"exchange-lost",...info,fact:"retake"}:{point:"loose-piece",...info,fact:tutorLooseKind(position,played,after,lost.reply,lost.square)};
}
function markGiven(position,row) {
  const given=!row.provisional&&(row.cls===2||row.cls===4)&&tutorGiven(position,row);
  if (!given) return;
  // The queen for nothing is the worst name there is, whatever the score says.
  const queen=given.point==="loose-piece"&&given.piece==="q";
  delete row.why; row.given=1; row.cls=queen?6:GIVEN_CLASS; row.drop=Math.max(row.drop,MOVE_CUTS[queen?2:1]); row.acc=accuracy(row.drop);
}
// Games analysed with the old ruler keep their numbers, exercises and reviews; only the name of each move is redone.
const gradedAnalyses=new WeakSet();
function regradeAnalysis(game) {
  if (gradedAnalyses.has(game.an)) return;
  gradedAnalyses.add(game.an);
  const decided=[];
  for (const [index,row] of game.an.entries()) {
    if (!row||row.provisional||!(row.cls===2||row.cls>=4)||!Number.isFinite(row.before)||!Number.isFinite(row.after)||!Number.isFinite(row.drop)) continue;
    if (row.theme==="mate"||row.theme==="missed") {row.cls=mateGrade(row.theme,row.before,row.after);continue;}
    const cost=moveCost(row.before,row.after);
    row.cls=moveGrade(cost,!game.initialFen&&index<40&&inBook(index,game.mv));
    row.drop=cost; row.acc=accuracy(cost);
    if (Math.abs(row.before)>=GIVEN_EVAL&&(row.before-row.after>=GIVEN_DROP||row.gain-row.change>=GIVEN_DROP)) decided.push(index);
  }
  if (!decided.length) return;
  try {
    const board=recordStart(game.initialFen), last=decided.at(-1);
    for (const [index,san] of game.mv.entries()) {
      if (decided.includes(index)&&game.an[index].san===san) markGiven(board,game.an[index]);
      if (index===last||!board.move(san)) break;
    }
  } catch (_) {}
}

/* Counting on the board */
// Listing the moves of a board is what costs time on a phone, and the same boards come back many times.
const tutorMoveLists=new Map();
function tutorMoves(board) {
  const fen=board.fen();
  let moves=tutorMoveLists.get(fen);
  if (!moves) {
    if (tutorMoveLists.size>=300) tutorMoveLists.clear();
    tutorMoveLists.set(fen,moves=board.moves({verbose:true}));
  }
  return moves;
}
const tutorOther=color=>color==="w"?"b":"w";
function tutorBalance(board,color) {
  let sum=0;
  for (const rank of board.board()) for (const piece of rank) if (piece&&piece.type!=="k") sum+=(piece.color===color?1:-1)*PZ_VALUE[piece.type];
  return sum;
}
// What the side to move wins by capturing on one square, with every recapture counted.
function tutorExchange(board,square,depth=0) {
  const target=board.get(square);
  if (!target||depth>8) return 0;
  const takers=tutorMoves(board).filter(move=>move.to===square&&move.captured);
  if (!takers.length) return 0;
  const move=takers.sort((a,b)=>PZ_VALUE[a.piece]-PZ_VALUE[b.piece])[0], next=new Chess(board.fen());
  next.move(move);
  return Math.max(0,PZ_VALUE[target.type]+(move.promotion?PZ_VALUE[move.promotion]-1:0)-tutorExchange(next,square,depth+1));
}
// The same board with the other side to move, to see what was already threatened. Null when somebody is in check.
function tutorPass(board) {
  if (board.in_check()) return null;
  const parts=board.fen().split(" ");
  parts[1]=tutorOther(parts[1]); parts[3]="-";
  const passed=new Chess(parts.join(" "));
  return passed.fen().split(" ")[0]===parts[0]&&passed.turn()===parts[1]?passed:null;
}
// Every step of a saved line, with the balance for `color` once the exchange in progress is over.
function tutorSteps(start,line,color) {
  const board=new Chess(start.fen()), steps=[];
  for (const san of line??[]) {
    const move=tutorStoredMove(board,san);
    if (!move) break;
    const before=new Chess(board.fen());
    board.move(move);
    steps.push({move,before,after:new Chess(board.fen()),balance:tutorBalance(board,color)});
  }
  for (const [index,step] of steps.entries()) {
    const {move}=step, answer=steps[index+1]?.move;
    // Settled: nobody recaptures next, on the line or at the end of it.
    step.settled=answer?!(move.captured&&answer.captured&&answer.to===move.to):true;
    step.value=answer||!move.captured&&!move.promotion?step.balance:step.balance+(move.color===color?-1:1)*tutorExchange(step.after,move.to);
  }
  return steps;
}
// The material at the end of a line and the evaluation tell the same story.
const tutorAgrees=(steps,evaluation)=>steps.length>=2&&Math.abs(steps.at(-1).value-evaluation/100)<=1.5;
// The tail of a calculated line can be careless. Where its material says one thing and the evaluation another, it is left out.
function tutorTrusted(steps,evaluation,color,side) {
  let end=steps.length;
  while (end>1&&Math.abs(evaluation)<900&&(side===color?1:-1)*(steps[end-1].value-evaluation/100)>3) end--;
  steps=steps.slice(0,end);
  // What is still hanging where the line stops belongs to the count: the capture is played too.
  const last=steps.at(-1), hanging=last&&!last.after.game_over()?tutorMoves(last.after).filter(move=>move.captured&&!move.flags.includes("e"))
    .map(move=>({move,wins:tutorExchange(last.after,move.to)})).filter(({move,wins})=>wins>(move.color===side?1:0)&&!steps.some(step=>step.move.to===move.to&&step===last))
    .sort((a,b)=>b.wins-a.wins||PZ_VALUE[a.move.piece]-PZ_VALUE[b.move.piece])[0]:null;
  if (last) last.value=last.balance;
  if (hanging||last?.move.captured&&!last.after.game_over()&&tutorExchange(last.after,last.move.to)) {
    const target=hanging&&hanging.wins>=tutorExchange(last.after,last.move.to)?hanging.move:tutorMoves(last.after).filter(move=>move.to===last.move.to&&move.captured).sort((a,b)=>PZ_VALUE[a.piece]-PZ_VALUE[b.piece])[0];
    const wins=tutorExchange(last.after,target.to), after=new Chess(last.after.fen()), sign=target.color===color?1:-1;
    after.move(target);
    last.settled=target.to!==last.move.to;
    steps.push({move:target,before:last.after,after,balance:tutorBalance(after,color),settled:true,extra:true,value:last.balance+sign*wins});
  }
  return steps;
}
// The capture (or promotion) from which `side` stays ahead by at least a pawn until the end of the line.
function tutorTurningPoint(steps,base,side,color,evaluation) {
  const sign=side===color?1:-1, last=steps.length?sign*(steps.at(-1).value-base):0, half=Math.max(1,last*.5);
  // When most of it comes far away and the evaluation does not confirm it, a piece won earlier may still be the story.
  const near=tutorTurnsAt(steps,base,side,color,evaluation,half)||half>2&&tutorTurnsAt(steps,base,side,color,evaluation,2);
  return near||null;
}
function tutorTurnsAt(steps,base,side,color,evaluation,enough) {
  const sign=side===color?1:-1, won=step=>sign*(step.value-base);
  if (!steps.length||won(steps.at(-1))<1) return null;
  // A single pawn is only named when the evaluation does not contradict it.
  if (won(steps.at(-1))<2&&Math.abs(evaluation)<900&&sign*(steps.at(-1).value-evaluation/100)>1.2) return null;
  // With few pieces left a draw says little about the count, so there the board alone decides.
  const few=pzPieces(steps[0].before).filter(({type})=>!"kp".includes(type)).length<=3;
  // Small change taken on the way is not the turning point: "enough" is most of what is won at the end.
  let start=steps.length, least=Infinity;
  for (let index=steps.length-1;index>=0;index--) {
    if (!steps[index].settled) continue;
    if (won(steps[index])<enough) break;
    start=index; least=Math.min(least,won(steps[index]));
  }
  while (start>=0&&!(steps[start]?.move.color===side&&(steps[start].move.captured||steps[start].move.promotion))) start--;
  if (start<0) return null;
  // The engine has to agree that it was won: with an even evaluation, the piece comes back further on.
  if (!few&&Math.abs(evaluation)<900&&sign*(evaluation/100-base)<least*(least<2||start<=2?.5:.75)) return null;
  // One pawn several moves later, or one that only walked there on the line, is not something to be seen in advance.
  if (least<2&&start&&(start>=(few?7:3)||tutorTrail(steps,start,tutorTakenAt(steps[start].move))[0]!==tutorTakenAt(steps[start].move))) return null;
  // The first capture of an exchange is the one people see.
  const same=(one,two)=>steps[one].move.captured&&steps[one].move.to===steps[two].move.to;
  while (start>1&&same(start-1,start)&&same(start-2,start)) start-=2;
  return {index:start,amount:least};
}
const tutorDefends=(board,from,square)=>pzAttacks(board,from).some(hit=>hit.to===square);

/* How a piece was lost at once */
function tutorLooseKind(position,played,after,reply,square) {
  if (played.to===square) return "walked";
  const mine=played.color, was=position.get(square);
  if (!was||was.color!==mine) return "walked";
  if (!tutorDefends(position,reply.from,square)) return "opened";
  const passed=tutorPass(position);
  if (passed&&tutorExchange(passed,square)>=1) return "threat";
  // It was safe before: the move took its defence away, by leaving or by getting in the way.
  if (tutorDefends(position,played.from,square)) return "guard";
  return pzAttackers(position,square,mine).length>pzAttackers(after,square,mine).length?"blocked":"threat";
}
/* How it was lost a few moves later: only what the capture on the line confirms.
   A pattern that begins more than two answers ahead is not named: nobody finds it on the board. */
const TUTOR_NEAR=2;
function tutorLaterLoss(steps,index,color) {
  const taken=steps[index].move, square=tutorTakenAt(taken), cause=steps[index-2], answer=steps[index-1]?.move, info={piece:taken.captured,square,key:cause.move.san,later:index>2};
  const target=answer.to===square?answer.from:square, {move,before,after}=cause;
  const fork=tutorForkTargets(after,move);
  if (index-2<=TUTOR_NEAR&&fork&&taken.from===move.to&&fork.some(([,at])=>at===target)) return ["fork-allowed",{...info,targets:fork}];
  // The fork may have been played earlier, with a check answered in between.
  for (let at=index-4;at>=0;at-=2) {
    if (at>TUTOR_NEAR) continue;
    const early=steps[at], both=taken.from===early.move.to&&tutorForkTargets(early.after,early.move);
    if (both&&both.some(([,to])=>to===square||to===target)) return ["fork-allowed",{...info,key:early.move.san,later:at>0,targets:both}];
    if (taken.from!==early.move.to&&PZ_LINES[taken.piece]&&early.after.get(square)?.color===color&&early.after.get(square).type===taken.captured&&!tutorDefends(early.before,taken.from,square)&&tutorDefends(early.after,taken.from,square))
      return ["discovered-allowed",{...info,key:early.move.san,later:at>0,by:[taken.piece,taken.from],fact:"line"}];
  }
  if (index-2>TUTOR_NEAR) return tutorTrapLater(steps,index,color,info)??["reply-missed",{...info,fact:"piece"}];
  // The piece that stepped aside attacks, and the one behind gives check.
  const checker=after.in_check()&&taken.from===move.to&&pzAttackers(after,pzKing(after,color),move.color).find(item=>item.square!==move.to);
  if (checker&&tutorDefends(after,move.to,square)) return ["discovered-allowed",{...info,by:[checker.type,checker.square],fact:"check"}];
  for (const item of pzPieces(after,move.color).filter(item=>PZ_LINES[item.type]&&item.square===move.to&&taken.from===move.to))
    for (const hit of pzAttacks(after,item.square,true))
      if (hit.to===square&&hit.behind?.piece.color===color&&hit.piece?.color===color&&answer.from===hit.behind.square&&PZ_VALUE[hit.behind.piece.type]>=PZ_VALUE[hit.piece.type])
        return ["skewer-allowed",{...info,front:[hit.behind.piece.type,hit.behind.square]}];
  if (taken.from!==move.to&&PZ_LINES[taken.piece]&&target===square&&!tutorDefends(before,taken.from,square)&&tutorDefends(after,taken.from,square)) return ["discovered-allowed",{...info,by:[taken.piece,taken.from],fact:"line"}];
  // The guard has to be the one that stood there on the board the player saw.
  const stood=at=>steps.slice(0,index-1).every(step=>step.move.color!==color||step.move.to!==at);
  if (target===square&&before.get(square)?.color===color) {
    if (move.captured&&move.to!==square&&stood(move.to)&&before.get(move.to)&&tutorDefends(before,move.to,square)) return ["defender-lost",{...info,guard:[move.captured,move.to],fact:"taken"}];
    if (answer.from!==square&&stood(answer.from)&&tutorDefends(after,answer.from,square)&&!tutorDefends(steps[index-1].after,answer.to,square)&&(answer.captured&&answer.to===move.to||after.in_check()||pzAttackers(after,answer.from,move.color).length))
      return ["defender-lost",{...info,guard:[answer.piece,answer.from],fact:"lured"}];
  }
  // Attacked, with nowhere to go: it either stayed and fell or ran and fell.
  if (taken.captured!=="p"&&tutorDefends(after,move.to,target)) {
    const free=after.in_check()?true:after.moves({square:target,verbose:true}).some(item=>{
      if (item.captured&&PZ_VALUE[item.captured]>=PZ_VALUE[item.piece]) return true;
      const next=new Chess(after.fen());next.move(item);return !tutorExchange(next,item.to);
    });
    if (!free&&tutorOn("trapped-allowed")) return ["trapped-allowed",{...info,...(taken.captured==="q"?{fact:"queen"}:{fact:"piece"})}];
  }
  return tutorTrapLater(steps,index,color,info)??["reply-missed",{...info,fact:"piece"}];
}
function tutorTrapLater(steps,index,color,info) {
  const taken=steps[index].move, square=info.square;
  const trail=tutorTrail(steps,index,square);
  for (let at=Math.min(index-2,TUTOR_NEAR);tutorOn("trapped-allowed")&&taken.captured!=="p"&&at>=0;at-=2) {
    // Shut in by this move: a piece that never had a way out, like a rook in its corner, was not hunted.
    const free=tutorPass(steps[at].before);
    if (!free||tutorNoWayOut(free,trail[at])||!tutorNoWayOut(steps[at].after,trail[at])) continue;
    return ["trapped-allowed",{...info,key:steps[at].move.san,later:at>0,fact:tutorDefends(steps[at].after,steps[at].move.to,trail[at])?taken.captured==="q"?"queen":"piece":"closed"}];
  }
  return null;
}
// Where the piece that fell was standing after each step of the line, going back from the capture.
function tutorTrail(steps,index,square) {
  const trail=[];
  for (let at=index-1;at>=0;at--) {
    trail[at]=square;
    if (steps[at].move.color!==steps[index].move.color&&steps[at].move.to===square) square=steps[at].move.from;
  }
  return trail;
}
function tutorNoWayOut(board,square) {
  const passed=board.get(square)?.color===board.turn()?board:null;
  if (!passed||board.in_check()) return false;
  return passed.moves({square,verbose:true}).every(item=>{
    if (item.captured&&PZ_VALUE[item.captured]>=PZ_VALUE[item.piece]) return false;
    const next=new Chess(passed.fen());next.move(item);return tutorExchange(next,item.to)>0;
  });
}
// An even exchange that takes away the only guard of something else.
function tutorGuardTaken(after,reply) {
  const color=after.turn()==="w"?"b":"w", mine=pzPieces(after,color).filter(item=>item.type!=="k"&&item.square!==reply.to&&tutorDefends(after,reply.to,item.square)&&pzAttackers(after,item.square,reply.color).length);
  if (!mine.length) return null;
  const board=new Chess(after.fen());board.move(reply);
  const retake=tutorMoves(board).filter(move=>move.to===reply.to&&move.captured).sort((a,b)=>PZ_VALUE[a.piece]-PZ_VALUE[b.piece])[0];
  if (!retake) return null;
  board.move(retake);
  return mine.find(item=>tutorExchange(board,item.square)>=2&&!tutorExchange(after,item.square))??null;
}

// Returns {point, fact?, move, best, reply, piece, square, targets…}, always checked on the board, or null.
function tutorMistake(position,saved) {
  // An analysis saved by an old version may have no lines.
  const row={...saved,actual:saved.actual??[],bestLine:saved.bestLine??[]};
  const color=position.turn(), enemy=tutorOther(color), rights=position.fen().split(" ")[2];
  const played=tutorMoves(position).find(move=>move.san===row.san), best=tutorReferenceMove(position,row.b);
  if (!played) return null;
  const after=new Chess(position.fen());after.move(played);
  const reply=tutorStoredMove(after,row.actual?.[0]);
  // The best move is not a mistake, even when it loses. An already lost game, or a mate that only took longer, teaches nothing new.
  if (best?.san===played.san||row.before<=-LOST_EVAL||row.theme==="missed"&&row.after>=900&&!position.moves().some(san=>san.endsWith("#"))) return null;
  const found=(point,more={})=>({point,move:played.san,best:best?.san,reply:reply?.san,...more});
  // Far behind, the best move is often mated too, only a little later than the engine looked.
  if (row.theme==="mate"&&row.before<=-500&&!reply?.san.endsWith("#")) return null;
  // A piece taken now, with the mate many moves away: what was lost is the piece.
  if (row.theme==="mate"&&best&&PZ_VALUE[reply?.captured]>=3&&Math.abs(row.after)<=9930) {
    const material=tutorMistake(position,{...row,theme:"material"});
    if (material&&!["unclear","advantage-lost"].includes(material.point)) return material;
  }
  if (row.theme==="mate") return !reply?null:found(tutorBackRank(after,row.actual)?"back-rank":"mate-allowed",reply.san.endsWith("#")?{fact:"one"}:{});
  if (!best) return null;
  const better=new Chess(position.fen());better.move(best);
  if (after.in_stalemate()&&row.before>=150) return found("stalemate-given");
  if (row.theme==="missed") return found(better.in_checkmate()?"mate-one-missed":"mate-missed");
  // When both moves take the same piece, that piece is not the difference between them.
  const equal=played.captured&&best.captured&&played.to===best.to;
  const cost=moveCost(row.before,row.after), base=tutorBalance(position,color)+(equal?PZ_VALUE[played.captured]:0);
  const line=tutorTrusted(tutorSteps(after,row.actual,color),row.after,color,enemy), ideal=tutorTrusted(tutorSteps(position,row.bestLine,color),row.before,color,color);
  const loss=tutorTurningPoint(line,base,enemy,color,row.after), gain=tutorTurningPoint(ideal,base,color,color,row.before);
  const lost=loss?.amount??0, won=gain?.amount??0, idealEnd=ideal.length?ideal.at(-1).value-base:0, lineEnd=line.length?line.at(-1).value-base:tutorBalance(after,color)-base;

  // How much of the evaluation each side of the comparison explains.
  const gainShown=row.before/100-base, lossShown=base-row.after/100;
  // Not the cause when the best move loses the same thing.
  const retaken=(steps,from,square)=>steps.slice(from,from+4).some(({move})=>move.color===color&&move.captured&&move.to===square);
  const falls=(from,piece)=>{
    // The same piece, followed from where it stood, also falls after the best move.
    // When the best line is paid for it, that is exactly the difference.
    let at=from, paid=0;
    if (idealEnd-lineEnd>=1&&idealEnd>.5-PZ_VALUE[piece]&&!(piece==="p"&&best.captured)) return false;
    for (const [index,{move,extra}] of ideal.slice(0,8).entries()) {
      if (move.color===color&&move.from===at) {at=move.to;paid+=PZ_VALUE[move.captured]??0;}
      else if (!extra&&paid<PZ_VALUE[piece]&&move.color===enemy&&move.captured===piece&&tutorTakenAt(move)===at) return !retaken(ideal,index+1,move.to)||retaken(line,1,reply?.to);
    }
    return false;
  };
  const replyAt=reply?.captured&&tutorTakenAt(reply), stoodAt=replyAt===played.to?played.from:replyAt;
  // A pawn the best move leaves hanging too is not the difference, even when the line has something better to do.
  // The same exchange after the best move: taken and taken back in both, for as much.
  const traded=Boolean(replyAt)&&ideal.slice(0,8).some(({move},index)=>{
    if (move.color!==enemy||move.captured!==reply.captured) return false;
    const square=tutorTakenAt(move), back=ideal[index+1]?.move, before=index?tutorTrail(ideal,index,square)[0]:square;
    if (before!==stoodAt&&square!==stoodAt||!back?.captured||back.to!==move.to) return false;
    return retaken(line,1,reply.to)&&PZ_VALUE[back.captured]<=PZ_VALUE[reply.piece]||Boolean(played.captured)&&played.to===replyAt&&PZ_VALUE[back.captured]<=PZ_VALUE[played.captured];
  });
  // The best move was still there on the next turn and little changed: nothing was missed for good.
  const postponed=row.before-row.after<150&&line.slice(1,2).some(({move})=>move.color===color&&move.from===best.from&&move.to===best.to&&move.captured===best.captured);
  const same=traded||Boolean(replyAt)&&(falls(stoodAt,reply.captured)||reply.captured==="p"&&best.from!==stoodAt&&stoodAt===replyAt&&tutorExchange(better,replyAt)>=1);
  // Counted to the end, the line of the best move keeps more than this one.
  const total=(board,moves)=>tutorSteps(board,moves,color).at(-1)?.value??base, costs=total(after,row.actual)<=Math.min(base,total(position,row.bestLine))-1;
  const ends=total(after,row.actual), level=ends>=Math.min(base,total(position,row.bestLine));
  /* A piece that falls right away, even when some of it comes back later */
  const direct=()=>{
    const square=tutorTakenAt(reply), taken=reply.flags.includes("e")?1:tutorExchange(after,square);
    const paid=played.captured&&played.to===square?PZ_VALUE[played.captured]:0, net=taken-paid;
    // What the move itself took elsewhere pays for it, and one pawn does not explain a big fall of the evaluation.
    const elsewhere=played.captured&&!paid&&!equal?PZ_VALUE[played.captured]:0, small=net<2&&row.before-row.after>=300&&!tutorEndingPoint(position);
    // A whole piece cannot be gone while the evaluation hardly moves.
    const slight=net>=3&&(row.before-row.after<150||level&&row.before-row.after<net*100);
    if (net-elsewhere>=1&&!slight&&!same&&!(gain?.index===0&&won>net+1&&gainShown>lossShown)&&(net>=2||lineEnd<=-1||lost||cost>=MOVE_CUTS[2]&&!tutorCanRetake(line[0].after,reply))&&!(net<2&&loss?.index>0&&lost>=3)) {
      const retake=tutorCanRetake(line[0].after,reply), info={piece:reply.captured,square}, pinned=tutorPinnedLoss(after,row.actual);
      // Taken back in full further on: the exchange did not cost what it seems to.
      if (retake&&line.length>=4&&(lineEnd>-1&&idealEnd-lineEnd<net||ideal.length>=4&&line[1].move.to===reply.to&&lineEnd>idealEnd-1)) return null;
      const cause=pinned&&pinned[1]===square?found("pin-allowed",info)
        :retake&&paid<2&&!tutorExchange(line[0].after,reply.to)&&line[1]?.move.to!==reply.to?found("loose-piece",{...info,fact:"dear"})
        :retake||paid>=2?found("exchange-lost",retake?{...info,fact:"retake"}:{...info,won:played.captured,fact:"paid"})
        :found("loose-piece",{...info,fact:tutorLooseKind(position,played,after,reply,square)});
      return {cause,small};
    }
    return null;
  };
  const fallen=reply?.captured?direct():null;
  if (fallen&&!fallen.small) return fallen.cause;
  const promoted=line.findIndex(({move})=>move.color===enemy&&move.promotion);
  const promotes=ideal.findIndex(({move})=>move.color===enemy&&move.promotion);
  if (promoted>=0&&(promotes<0||promotes>promoted+3)&&(!loss||loss.index>=promoted)) {
    const pawn=line[promoted].move;
    return found("passed-ignored",{square:pawn.to,key:pawn.san,fact:"theirs"});
  }
  const costly=()=>{
    const guarded=loss.index===0&&tutorExchange(after,reply.to)<1&&tutorGuardTaken(after,reply);
    if (guarded) return found("defender-lost",{piece:guarded.type,square:guarded.square,guard:[reply.captured,reply.to],fact:"taken"});
    if (loss.index===0&&(same||line.length>=4&&ideal.length>=4&&lineEnd>idealEnd-1)) return null;
    if (loss.index===0&&(PZ_VALUE[reply.captured]??0)>=3&&row.before-row.after<150) return null;
    if (loss.index===0) {const info={piece:reply.captured,square:tutorTakenAt(reply)};
      // Bishop for knight is even: what costs comes later on the line.
      if (tutorCanRetake(line[0].after,reply)) return tutorExchange(after,reply.to)>=1?found("exchange-lost",{...info,fact:"retake"}):lost<2||lineEnd>idealEnd-1||!costs?null:found("reply-missed",{fact:"trade",key:reply.san});
      return found("loose-piece",{...info,fact:tutorLooseKind(position,played,after,reply,info.square)});}
    const pinned=loss.index<6&&tutorPinnedLoss(after,row.actual);
    if (pinned&&pinned[1]===tutorTakenAt(line[loss.index].move)&&after.get(pinned[1])?.type===pinned[0]) return found("pin-allowed",{piece:pinned[0],square:pinned[1]});
    // A piece that was paid for did not fall: only the total is said.
    const taken=line[loss.index].move, trail=taken.captured&&tutorTrail(line,loss.index,tutorTakenAt(taken))[0], both=ideal.some(({move})=>move.color===enemy&&move.captured===taken.captured&&move.to===taken.to)||Boolean(trail)&&falls(trail===played.to?played.from:trail,taken.captured);
    // It could already be taken at once; the line only played something in between.
    const start=taken.captured&&!both&&tutorTrail(line,loss.index,tutorTakenAt(taken))[0];
    if (start&&start===taken.to&&after.get(start)?.type===taken.captured&&tutorExchange(after,start)-(played.captured&&played.to===start?PZ_VALUE[played.captured]:0)>=2&&!tutorCanRetake(line[loss.index].after,taken)) {
      const taker=tutorMoves(after).filter(move=>move.to===start&&move.captured).sort((a,b)=>PZ_VALUE[a.piece]-PZ_VALUE[b.piece])[0];
      return found("loose-piece",{piece:taken.captured,square:start,key:taken.san,later:true,fact:tutorLooseKind(position,played,after,taker,start)});
    }
    const [point,info]=tutorLaterLoss(line,loss.index,color), worth=PZ_VALUE[taken.captured??"p"];
    // A piece that falls only on the line, while the evaluation hardly moves, was not really lost.
    if (point==="reply-missed"&&worth>=3&&row.before-row.after<worth*50) return null;
    // One that ran away on the line, taking something or many moves later, did not simply fall.
    const ran=tutorRan(line,loss.index,taken);
    const paid=played.captured&&trail===played.to&&PZ_VALUE[played.captured]>=PZ_VALUE[taken.captured];
    if (both||paid||ran&&point==="reply-missed"||loss.index>4&&point==="reply-missed"||worth>lost+1&&(point==="reply-missed"||lost<2)||worth<lost-1&&point==="reply-missed") return lost<2||lineEnd>idealEnd-1||!costs?null:found("reply-missed",{fact:"trade",key:taken.san});
    return found(point,{...info,...tutorCameFrom(line,loss.index,taken)});
  };
  // A big capture that wins the exchange on its square needs no line to be seen.
  const grab=best.captured&&!postponed&&!(played.captured&&played.to===best.to)?tutorExchange(position,best.to):0;
  if (grab-(played.captured?PZ_VALUE[played.captured]:0)>=2&&row.before-row.after>=grab*60&&!line.slice(0,4).some(({move})=>move.color===color&&move.captured===best.captured&&move.to===best.to)&&!(loss&&loss.index===0&&lost>=grab))
    return found("capture-missed",{piece:best.captured,square:best.to,key:best.san});
  if (loss&&(lost>=won||lost>=2&&(loss.index<gain.index||lossShown>=gainShown))&&(lost>=2||cost<30||row.before-row.after<=lost*250||tutorEndingPoint(position)==="pawn-ending")) {const told=costly();if (told) return told;}
  // Taking a pawn while something bigger hangs is not a pawn for nothing.
  const hanging=gain?.index===0&&tutorHanging(better,color,best.to);
  if (gain&&!postponed&&!(hanging>=2&&hanging>=won)&&lineEnd<=idealEnd-1) {
    const step=ideal[gain.index].move;
    if (step.promotion&&gain.index<=4) return found("passed-ignored",{square:step.to,key:step.san,fact:"mine"});
    // The same piece also falls after the move that was played: only the total tells them apart.
    const ranFrom=tutorCameFrom(ideal,gain.index,step).from, both=step.promotion||Boolean(ranFrom)||tutorRan(ideal,gain.index,step)||[{move:played},...line].some(({move})=>move.color===color&&move.captured===step.captured&&move.to===step.to);
    const square=tutorTakenAt(step), info={piece:step.captured,square,key:step.san,...tutorCameFrom(ideal,gain.index,step)};
    // An even exchange wins nothing, and what could be taken before the best move is not its merit.
    // A pawn that can answer by taking the one that attacked it is not won either.
    const trade=step.captured==="p"&&tutorMoves(better).some(move=>move.from===square&&move.to===best.to), even=trade||won<2&&(gain.index===0?tutorExchange(position,best.to)<1:tutorExchange(position,square)>=1);
    if (gain.index===0&&!even) return both?found("combination-missed",{...info,fact:"now"}):found("capture-missed",info);
    const targets=tutorForkTargets(better,best);
    if (!even&&targets&&step.from===best.to&&gain.index===2&&!tutorCanRetake(better,best)) return found("fork-missed",{...info,targets});
    if (!even&&!both&&gain.index<=4&&Math.abs(PZ_VALUE[step.captured]-won)<=1) return found("combination-missed",{...info,fact:"piece"});
    // A win that only shows after many moves is not what the player could have seen: the ends of the lines are compared instead.
    if (won>=2&&gain.index<=8) return found("combination-missed",{fact:"trade",key:step.san});
  }
  const seen=tutorPositional({position,played,best,after,line,ideal,row,cost,color,enemy,rights,base,found,postponed});
  // A pawn does not tell the whole story, but it is what the line shows and the best move kept.
  if (fallen&&(["unclear","advantage-lost"].includes(seen.point)||["born","grown"].includes(seen.fact))) return fallen.cause;
  if (!["unclear","advantage-lost"].includes(seen.point)) return seen;
  if (loss&&idealEnd>-1) {const told=costly();if (told) return told;}
  // Each line alone does not show it, but side by side they end with a different count, and the evaluation agrees.
  const apart=idealEnd-lineEnd, drop=(row.before-row.after)/100;
  const close=(steps,evaluation)=>tutorAgrees(steps,evaluation)&&Math.abs(steps.at(-1).value-evaluation/100)<=1;
  if (cost>=MOVE_CUTS[2]&&(apart>=2&&drop>=apart*.6&&tutorAgrees(line,row.after)&&tutorAgrees(ideal,row.before)||apart>=1&&drop>=1&&drop<=apart+1.5&&line.length>=4&&ideal.length>=4&&close(line,row.after)&&close(ideal,row.before))) return found("reply-missed",{fact:"apart"});
  return seen;
}
// The check can only be answered with the king: no block and no capture by another piece.
function tutorKingMustMove(board) {
  return board.in_check()&&tutorMoves(board).every(move=>move.piece==="k");
}
// The most that the other side, on turn, can win at once from this colour.
function tutorHanging(board,color,except) {
  return Math.max(0,...pzPieces(board,color).filter(item=>!"pk".includes(item.type)&&item.square!==except).map(item=>tutorExchange(board,item.square)));
}
function tutorRan(steps,index,taken) {
  const {from}=tutorCameFrom(steps,index,taken);
  return Boolean(from)&&(index>4||steps.slice(0,index).some(({move})=>move.color!==taken.color&&move.captured&&move.piece===taken.captured));
}
// A piece that ran before it fell is named by the square where the player still sees it.
function tutorCameFrom(steps,index,taken) {
  const square=tutorTakenAt(taken), from=index?tutorTrail(steps,index,square)[0]:square;
  return from&&from!==square?{from}:{};
}
// The first answer already takes something that is not given back.
function tutorLosesNow(line,base) {
  return Boolean(line[0]?.move.captured)&&line.slice(0,3).every(({value})=>value-base<=-1);
}
// The biggest piece that a move starts to attack: it would be won if nobody answered, and it was not before.
function tutorNewThreat(before,after,move,color) {
  const next=tutorPass(after);
  if (!next||tutorExchange(after,move.to)) return null;
  const passed=before.turn()===color?before:tutorPass(before);
  return pzPieces(after,tutorOther(color)).filter(item=>!"pk".includes(item.type)&&item.type!==move.piece&&tutorExchange(next,item.square)>=2&&(!passed||tutorExchange(passed,item.square)<2))
    .sort((a,b)=>PZ_VALUE[b.type]-PZ_VALUE[a.type])[0]??null;
}
// Nothing was won or lost on the line: only what can be pointed at on the board gets a name.
function tutorPositional({position,played,best,after,line,ideal,row,cost,color,enemy,rights,base,found,postponed}) {
  const home=color==="w"?"1":"8", king=pzKing(position,color), raw=tutorSteps(after,row.actual.slice(0,8),color), checks=raw.filter(({move})=>move.color===enemy&&move.san.includes("+"));
  // An exchange that happens to give check is not a chase, and neither is a sacrifice that does not work.
  const chase=checks.filter(({move})=>!move.captured||!raw.some(other=>other.move.color===color&&other.move.captured&&other.move.to===move.to)), fails=line.length&&line.at(-1).value-base>=1;
  // A pawn next to the king moved and the check that was not there now is.
  const heavy=pzPieces(position,enemy).some(item=>item.type==="q");
  if (heavy&&played.piece==="p"&&!line[0]?.move.captured&&Math.abs(played.from.charCodeAt(0)-king.charCodeAt(0))<=2&&Math.abs(Number(played.from[1])-Number(king[1]))<=2&&line[0]?.move.san.includes("+")) {
    const passed=tutorPass(position), check=line[0].move;
    if (passed&&tutorOn("king-opened")&&!tutorMoves(passed).some(move=>move.from===check.from&&move.to===check.to&&move.san.includes("+"))) return found("king-opened",{fact:"pawn",square:played.from,key:check.san});
  }
  // With queens on the board, two checks that the best move would have avoided.
  const spared=tutorSteps(position,row.bestLine.slice(0,8),color).filter(({move})=>move.color===enemy&&move.san.includes("+")).length;
  const steps=raw.filter(({move})=>move.color===color&&move.piece==="k").length;
  if (tutorOn("king-opened")&&heavy&&!fails&&chase.length>=spared+2&&steps>=2&&!played.san.includes("+")) return found("king-opened",{fact:"chased",checks:chase.slice(0,2).map(({move})=>move.san)});
  // A real fork: two targets, nobody takes the piece back and one of them falls on the next move.
  const forked=(steps,side)=>{
    const [hit,,take]=steps, targets=hit?.move.color===side&&!tutorCanRetake(hit.after,hit.move)&&tutorForkTargets(hit.after,hit.move);
    return targets&&take?.move.captured&&take.move.from===hit.move.to&&targets.some(([,at])=>at===take.move.to)?targets:null;
  };
  // The same fork one move later, when it gives check and the piece that falls is worth more than the one that forks.
  const lateFork=line.length>4&&line[2].move.san.includes("+")&&forked(line.slice(2),enemy);
  if (lateFork&&PZ_VALUE[line[4].move.captured]>PZ_VALUE[line[2].move.piece]&&!forked(ideal.slice(1),enemy)&&!forked(ideal.slice(3),enemy)) return found("fork-allowed",{targets:lateFork,square:line[4].move.to,piece:line[4].move.captured,key:line[2].move.san,later:true});
  const theirFork=forked(line,enemy), myFork=!postponed&&forked(ideal,color);
  if (theirFork) return found("fork-allowed",{targets:theirFork,square:line[2].move.to,piece:line[2].move.captured});
  if (myFork) return found("fork-missed",{targets:myFork,square:ideal[2].move.to,piece:ideal[2].move.captured});
  const ending=tutorEndingPoint(position);
  const equalTrade=played.captured&&line[0]?.move.to===played.to&&line[0].move.captured&&Math.abs(line[0].balance-base)<=1;
  if (tutorOn("win-simplified")&&equalTrade&&row.before>=200&&row.after<=150&&cost>=MOVE_CUTS[2]) return found("win-simplified",{piece:played.captured,square:played.to});
  const taken=steps=>steps.slice(0,6).filter(({move})=>move.captured).length;
  // The exchange may also be offered: the piece is taken where it landed and taken back.
  const offered=!played.captured&&played.piece!=="p"&&line[1]&&line[0].move.to===played.to&&line[1].move.to===played.to&&line[0].move.captured===played.piece&&Math.abs(line[1].balance-base)<=1&&line[2]?.move.to!==played.to;
  if (tutorOn("win-simplified")&&offered&&row.before>=200&&row.after<=50&&cost>=MOVE_CUTS[2]) return found("win-simplified",{piece:played.piece,square:played.to,fact:"offered"});
  if (offered&&row.before<=-80&&base<=-1&&taken(line)>=taken(ideal)+2) return found("trade-worse",{piece:played.piece,square:played.to,fact:"offered"});
  // Exchanging while behind only explains it when the best move really kept more pieces on the board.
  if (equalTrade&&played.captured!=="p"&&row.before<=-80&&base<=-1&&taken(line)+1>=taken(ideal)+2) return found("trade-worse",{piece:played.captured,square:played.to});
  // Passed pawns that run on the line.
  const runs=(steps,side)=>{
    const pushes=steps.filter(({move})=>move.color===side&&move.piece==="p"&&!move.captured);
    return pushes.find(({move,after:board},index)=>tutorPassedPawn(board,move.to,side)&&(side==="w"?Number(move.to[1])>=6:Number(move.to[1])<=3)&&pushes.filter(other=>other.move.to[0]===move.to[0]).length>1&&!steps.slice(steps.indexOf(pushes[index])).some(other=>other.move.color!==side&&other.move.captured==="p"&&other.move.to[0]===move.to[0]))?.move;
  };
  const mine=runs(ideal.slice(0,8),color), theirs=runs(line.slice(0,8),enemy);
  if (theirs&&tutorOn("passed-ignored","runs")&&!runs(ideal,enemy)) return found("passed-ignored",{square:theirs.to,key:theirs.san,fact:"runs"});
  if (mine&&tutorOn("passed-ignored","push")&&best.piece==="p"&&best.to[0]===mine.to[0]&&!runs(line,color)) return found("passed-ignored",{square:best.from,key:mine.san,fact:"push"});
  if (tutorOn("passed-ignored","push")&&best.piece==="p"&&!best.captured&&tutorPassedPawn(position,best.from,color)&&(best.to[1]===(color==="w"?"7":"2")||ending&&tutorPassedPawn(ideal[0].after,best.to,color)&&!tutorExchange(ideal[0].after,best.to)&&played.piece!=="p")) return found("passed-ignored",{square:best.from,key:best.san,fact:"push"});
  // The king had to move in the middle of the opening, and with the best move it did not.
  if (rights&&(color==="w"?/[KQ]/:/[kq]/).test(rights)&&/^e/.test(king)&&played.piece!=="k"&&best.piece!=="k") {
    const walks=steps=>steps.find(({move,before})=>move.color===color&&move.piece==="k"&&!/[kq]/.test(move.flags)&&before.in_check());
    const forced=walks(raw);
    const checking=forced&&raw[raw.indexOf(forced)-1];
    if (forced&&tutorKingMustMove(forced.before)&&row.before-row.after<300&&forced.balance-base>-1&&!walks(tutorSteps(position,row.bestLine.slice(0,8),color))) return found("king-centre",{fact:"forced",key:checking.move.san,square:king});
  }
  // The answer threatens mate in one, which it would not after the best move.
  const mateNext=board=>{const free=tutorPass(board);return free?tutorMoves(free).find(({san})=>san.endsWith("#"))?.san:null;};
  const mating=line[0]&&!line[0].move.captured&&!mateNext(position)&&mateNext(line[0].after);
  if (mating&&!ideal.slice(0,6).some(({move,after:board})=>move.color===enemy&&mateNext(board))) return found("reply-missed",{fact:"mate",mate:mating});
  // A pawn break against the pawns of the castled king, with the queens still there.
  const target=pzKing(position,enemy);
  if (heavy&&cost>=MOVE_CUTS[1]&&best.piece==="p"&&!best.captured&&/^[abcfgh][18]$/.test(target)&&pzPieces(position,color).some(item=>item.type==="q")&&Math.abs(king.charCodeAt(0)-target.charCodeAt(0))>=2) {
    const shield=pzAttacks(ideal[0].after,best.to).find(({to,piece})=>piece?.color===enemy&&piece.type==="p"&&Math.abs(to.charCodeAt(0)-target.charCodeAt(0))<=1&&Math.abs(Number(to[1])-Number(target[1]))<=2);
    if (shield) return found("attack-missed",{square:shield.to});
  }
  // Endings: the king that gets closer to where a passed pawn queens.
  if (ending&&ending!=="pawn-ending"&&best.piece==="k"&&!best.captured) {
    const far=(from,to)=>Math.max(Math.abs(from.charCodeAt(0)-to.charCodeAt(0)),Math.abs(Number(from[1])-Number(to[1]))), stood=pzKing(after,color);
    const run=pzPieces(position).filter(item=>item.type==="p"&&tutorPassedPawn(position,item.square,item.color)).map(item=>({...item,end:item.square[0]+(item.color==="w"?"8":"1")}))
      .filter(item=>far(best.to,item.end)<=3&&far(best.to,item.end)<far(stood,item.end)&&far(item.square,item.end)<=5).sort((a,b)=>far(a.square,a.end)-far(b.square,b.end))[0];
    if (run&&tutorOn("passed-ignored","king")) return found("passed-ignored",{square:run.square,fact:"king"});
  }
  // The best line made the enemy king move before castling, and nothing like it came after the move that was played.
  const theirKing=target.startsWith("e")&&(color==="w"?/[kq]/:/[KQ]/).test(rights);
  if (theirKing&&heavy&&cost>=MOVE_CUTS[2]) {
    const pushed=steps=>steps.slice(0,5).findIndex(({move,before})=>move.color===enemy&&move.piece==="k"&&!/[kq]/.test(move.flags)&&before.in_check());
    const at=pushed(ideal);
    if (at>0&&tutorKingMustMove(ideal[at].before)&&pushed(line)<0&&ideal[at].balance-base>-1) return found("attack-missed",{fact:"castling",one:at===1,key:ideal[at-1].move.san});
  }
  // The best move attacked a piece and the one that was played did not.
  const better=ideal[0]?.after, aim=better&&!postponed&&tutorNewThreat(position,better,best,color), next=aim&&tutorPass(after);
  if (aim&&!tutorLosesNow(line,base)&&(!next||tutorExchange(next,aim.square)<2)&&(!played.captured||tutorExchange(position,played.to)<=1&&!best.captured&&cost>=MOVE_CUTS[1]&&ideal.slice(1,4).some(({move})=>move.from===aim.square||move.captured&&move.to===aim.square))) {
    const targets=tutorForkTargets(better,best);
    return targets&&!tutorCanRetake(better,best)?found("fork-missed",{targets,square:aim.square,piece:aim.type}):found("combination-missed",{piece:aim.type,square:aim.square,fact:"threat"});
  }
  // A check that wins nothing and leaves the king, or its defence, no worse.
  if (played.san.includes("+")&&!played.captured&&line[0]&&!line[0].move.captured&&line.slice(1,4).every(({move})=>move.color!==color||!move.captured)) return found("empty-check",{square:line[0].move.to,fact:line[0].move.piece==="k"?"king":"block"});
  // Something that could be taken for nothing, still ahead a few moves later.
  if (best.captured&&!postponed&&!played.captured&&cost>=MOVE_CUTS[1]&&ideal.length>3&&!tutorCanRetake(ideal[0].after,best)&&ideal.slice(0,4).every(({value})=>value-base>=PZ_VALUE[best.captured])&&!line.some(({move})=>move.color===color&&move.captured===best.captured&&move.to===best.to))
    return found("capture-missed",{piece:best.captured,square:tutorTakenAt(best),key:best.san});
  // Without queens: the two lines end with a different passed pawn that nobody can take.
  if (tutorOn("passed-ignored","born")&&cost>=MOVE_CUTS[2]&&line.length>=5&&ideal.length>=5&&!pzPieces(position).some(item=>item.type==="q")) {
    const far=(square,side)=>side==="w"?Number(square[1])>=5:Number(square[1])<=4;
    const passed=(board,side)=>pzPieces(board,side).filter(item=>item.type==="p"&&tutorPassedPawn(board,item.square,side)).map(item=>item.square);
    const born=(steps,other,side)=>{
      const [end,last]=[steps,other].map(list=>list.filter(step=>!step.extra).at(-1).after), known=[...passed(position,side),...passed(last,side)].map(square=>square[0]);
      return passed(end,side).find(square=>far(square,side)&&!known.includes(square[0])&&tutorExchange(end.turn()===side?tutorPass(end)??end:end,square)<1);
    };
    const own=born(ideal,line,color), their=!own&&born(line,ideal,enemy);
    if (own||their) return found("passed-ignored",{square:own||their,fact:own?"born":"grown"});
  }
  if (ending) return found(ending);
  if (rights&&(color==="w"?/[KQ]/:/[kq]/).test(rights)&&/^e/.test(king)) {
    const open=!pzPieces(position,color).some(item=>item.type==="p"&&item.square[0]==="e");
    if (/[kq]/.test(best.flags)&&!/[kq]/.test(played.flags)&&(open||checks.length)) return found("king-centre",{square:king,key:checks[0]?.move.san});
    if (tutorOn("opening-king")&&heavy&&best.piece!=="k"&&!(color==="w"?/[KQ]/:/[kq]/).test(after.fen().split(" ")[2])&&!/[kq]/.test(played.flags)) return found("opening-king");
  }
  // The answer hits a bigger or undefended piece, and the line has to spend a move saving it.
  const hit=line[0]&&!line[0].move.captured&&line[1]&&!line[1].move.captured&&pzAttacks(line[0].after,line[0].move.to).find(({to,piece})=>to===line[1].move.from&&piece?.color===color&&!"pk".includes(piece.type)&&PZ_VALUE[piece.type]>PZ_VALUE[line[0].move.piece]);
  // Not when the best move allows the same attack.
  const twin=hit&&tutorMoves(ideal[0].after).find(move=>move.from===line[0].move.from&&move.to===line[0].move.to), hitAt=hit&&(hit.to===played.to?played.from:hit.to);
  const possible=twin&&best.from!==hitAt&&!tutorExchange(ideal[0].after,twin.to)&&pzAttacks(line[0].after,twin.to).some(({to})=>to===hitAt);
  const again=possible||hit&&ideal.slice(0,8).some(({move,after:board})=>move.color===enemy&&move.piece===line[0].move.piece&&pzAttacks(board,move.to).some(({piece})=>piece?.color===color&&piece.type===hit.piece.type));
  // Only when the piece really gets away and nothing else falls.
  const away=hit&&line[1].move.to, falls=hit&&(line.at(-1).value-base<=-1||line.slice(2,6).some(({move})=>move.color===enemy&&move.captured&&(move.to===away||move.captured===hit.piece.type)));
  // Losing a move does not explain a fall the size of a piece.
  const small=row.before-row.after<250;
  if (tutorOn("tempo-lost")&&small&&hit&&!falls&&!again&&!pzAttackers(position,hit.to===played.to?played.from:hit.to,enemy).length) return found("tempo-lost",{piece:hit.piece.type,square:hit.to});
  if (tutorOn("opening-time")&&small&&(row.theme==="opening"||Number(position.fen().split(" ")[5])<=10)) {
    // The early queen has to be chased, and the second move has to be a choice, not an escape.
    const chased=line[0]&&!line[0].move.captured&&tutorDefends(line[0].after,line[0].move.to,played.to);
    if (played.piece==="q"&&!played.captured&&chased&&!pzAttackers(position,played.from,enemy).length) return found("opening-time",{fact:"queen"});
    const develops="nb".includes(best.piece)&&best.from[1]===home&&!best.captured||/[kq]/.test(best.flags);
    if ("nbr".includes(played.piece)&&!played.captured&&played.from[1]!==home&&develops&&!pzAttackers(position,played.from,enemy).length) return found("opening-time",{fact:"repeat"});
  }
  const danger=line[0]&&!line[0].move.captured&&tutorNewThreat(after,line[0].after,line[0].move,enemy);
  if (danger&&!possible&&!ideal.slice(0,4).some(({move,before})=>move.color===enemy&&move.from===line[0].move.from&&move.to===line[0].move.to&&before.get(danger.square)?.type===danger.type&&before.get(danger.square).color===color)&&!ideal.slice(0,8).some(({move,before,after:board})=>move.color===enemy&&tutorNewThreat(before,board,move,enemy)?.type===danger.type)) return found("reply-missed",{piece:danger.type,square:danger.square,fact:"threat"});
  if (row.before>=300&&row.after<=100) return found("advantage-lost");
  return found("unclear",{cost:Math.round(cost)});
}

/* The cause goes with the analysis, so a phone does not count the same exchange twice. */
const TUTOR_CAUSE=4;
// Two deep readings may name different causes and still show the same count: two points or more lost after the move,
// or two points or more won by the best move, at the end of both and explaining the fall in both. Then only that is said.
function tutorShared(position,rows) {
  const color=position.turn(), base=tutorBalance(position,color), ends=[];
  for (const row of rows) {
    const played=tutorMoves(position).find(move=>move.san===row.san), after=new Chess(position.fen());
    if (!played||!row.b||row.given||["mate","missed"].includes(row.theme)) return null;
    after.move(played);
    const line=tutorSteps(after,row.actual,color), ideal=tutorSteps(position,row.bestLine,color), tail=steps=>steps.slice(-2).map(({value})=>value-base);
    if (line.length<4||ideal.length<4) return null;
    // What the review shows move by move ends sooner: the count must already be there.
    const shown=steps=>steps[Math.min(SHOWN_PLIES,steps.length)-1].balance-base;
    ends.push({line:tail(line),ideal:tail(ideal),shown:[shown(line),shown(ideal)],drop:(row.before-row.after)/100});
  }
  // Both readings begin with the same free capture, never paid back, and the best move avoids it: the board already tells it, however each line goes on.
  const played=tutorMoves(position).find(move=>move.san===rows[0].san), then=new Chess(position.fen());then.move(played);
  const take=tutorStoredMove(then,rows[0].actual[0]), square=take?.captured&&tutorTakenAt(take), worth=PZ_VALUE[take?.captured], taken=new Chess(then.fen());
  if (square&&!played.captured&&!take.promotion&&taken.move(take)&&!tutorCanRetake(taken,take)&&rows.every(({actual})=>actual[0]===rows[0].actual[0])&&
      ends.every(({line,ideal,drop})=>Math.max(...line)<=-worth&&Math.min(...line)>=-worth-3&&Math.min(...ideal)>=0&&drop>=Math.max(1.5,worth*.6)))
    return {point:"loose-piece",move:played.san,best:tutorReferenceMove(position,rows[0].b)?.san,reply:take.san,piece:take.captured,square,cost:Math.round(moveCost(rows[0].before,rows[0].after)),fact:tutorLooseKind(position,played,then,take,square)};
  const low=Math.min(...ends.map(({line,ideal})=>Math.min(...ideal)-Math.max(...line)));
  if (low<2||ends.some(({drop})=>drop<low*.6)) return null;
  const [row]=rows, best=tutorReferenceMove(position,row.b)?.san, said={move:tutorMoves(position).find(move=>move.san===row.san).san,best,cost:Math.round(moveCost(row.before,row.after)),fact:"trade"};
  const reply=new Chess(position.fen());reply.move(said.move);
  const start=tutorStoredMove(reply,row.actual[0])?.san;
  if (ends[0].shown[0]<=-1&&ends.every(({line,ideal})=>Math.max(...line)<=-2&&Math.min(...ideal)>=-1)) return start?{...said,point:"reply-missed",reply:start,key:start}:null;
  if (ends[0].shown[1]>=1&&ends.every(({line,ideal})=>Math.min(...ideal)>=2&&Math.max(...line)<2)) return {...said,point:"combination-missed",key:best};
  return null;
}
function tutorCause(position,row) {
  if (row.shared) return row.shared;
  // The deep search did not tell the same story twice: nothing is taught about this move.
  if (row.doubt) return {point:"unclear",move:row.san,best:tutorReferenceMove(position,row.b)?.san,cost:Math.round(moveCost(row.before,row.after))};
  if (row.why?.v!==TUTOR_CAUSE) row.why={v:TUTOR_CAUSE,...row.given?tutorGiven(position,row):tutorMistake(position,row)};
  return row.why.point?row.why:null;
}
// "Mistake" is kept for what can be shown on the board. Without a cause, a medium difference is an inaccuracy.
function tutorSoften(position,row) {
  if (row.cls===5&&!row.provisional&&tutorCause(position,row)?.point==="unclear") row.cls=4;
}
// How much it cost, for the order of the plan. A mate always weighs like a lost piece.
const tutorWeight=row=>Math.max(["mate","missed"].includes(row.theme)?20:0,moveCost(row.before,row.after));
