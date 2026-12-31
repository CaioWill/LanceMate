/* SPDX-License-Identifier: AGPL-3.0-only */
// The tutor on the board: arrows and marked squares, the line move by move, and hints that come one at a time.
const TUTOR_MISSED=new Set(["mate-one-missed","mate-missed","capture-missed","combination-missed","fork-missed"]);
const TUTOR_INK={move:"#C2410C",better:"#1F9D55",threat:"#B91C1C"};
// Shown on the position after the move: the threat it allows, the pieces at risk and the better move.
function tutorMarks(position,row,entry) {
  const better=row.b?[[row.b.from,row.b.to,TUTOR_INK.better]]:[], moved=[row.from,row.to,TUTOR_INK.move];
  const played=position.moves({verbose:true}).find(move=>move.san===row.san);
  if (!entry||entry.point==="unclear"||!played) return [moved,...better];
  const board=new Chess(position.fen());
  if (TUTOR_MISSED.has(entry.point)) {
    const at=entry.square&&position.get(entry.square)&&entry.square!==row.b?.to?[[entry.square,entry.square,TUTOR_INK.better]]:[];
    return [moved,...better,...at];
  }
  board.move(played);
  const reply=tutorStoredMove(board,row.actual?.[0]);
  const risk=[...(entry.targets??[]).map(([,square])=>square),entry.square].filter((square,index,all)=>square&&all.indexOf(square)===index&&
    board.get(square)?.color===played.color&&square!==reply?.to);
  return [reply?[reply.from,reply.to,TUTOR_INK.threat]:moved,...better,...risk.map(square=>[square,square,TUTOR_INK.threat])];
}

/* The line, move by move */
function tutorDemoLine(row,better) {
  const line=better?row.bestLine?.length?row.bestLine:[row.b.san]:row.actual??[];
  let end=Math.min(line.length,SHOWN_PLIES);
  const key=better||!(row.shared??row.why)?.key?-1:line.indexOf(pt((row.shared??row.why).key));
  end=Math.max(end,key+1);
  // An exchange is shown to its end.
  while (end<line.length&&/x/.test(line[end])&&line[end].match(/[a-h][1-8]/g)?.at(-1)===line[end-1].match(/[a-h][1-8]/g)?.at(-1)) end++;
  return line.slice(0,end);
}
function tutorDemoStart(better) {
  const ply=R.idx, row=R.an?.[ply-1];
  if (tab!=="rev"||!row||R.br||R.exercise) return;
  R.demo={ply,row,better,at:1,line:[...(better?[]:[null]),...tutorDemoLine(row,better)]};
  tutorDemoShow();
}
function tutorDemoSaid(move,board) {
  const what=move.captured?uiText("captura {piece} em {square}.",{piece:pzPiece(move.captured),square:tutorTakenAt(move)}):
    /[kq]/.test(move.flags)?uiText("o rei roca."):move.promotion?uiText("o peão vira {piece}.",{piece:pzPiece(move.promotion)}):"";
  return [what&&pzCap(what),board.in_checkmate()?uiText("Xeque-mate."):board.in_check()?uiText("O rei fica em xeque."):""].filter(Boolean).join(" ");
}
function tutorDemoShow(focus) {
  const {ply,row,better,line,at}=R.demo, board=new Chess(fenAt(ply-1)), color=board.turn(), base=tutorBalance(board,color);
  let move=null;
  for (const [index,san] of line.slice(0,at).entries()) {
    const next=index||better?tutorStoredMove(board,san):board.moves({verbose:true}).find(item=>item.san===row.san);
    if (!next) {R.demo.line=line.slice(0,index);R.demo.at=Math.min(at,index);break;}
    move=board.move(next);
  }
  TK++; g=board; sel=null; hint=null; AN=move&&focus!=="tutorDemoBack"?{from:move.from,to:move.to}:null;
  arrows=move?[[move.from,move.to,better?TUTOR_INK.better:move.color===color?TUTOR_INK.move:TUTOR_INK.threat]]:[];
  const last=R.demo.at>=R.demo.line.length, change=tutorBalance(board,color)-base, side=uiText(color==="w"?"as brancas":"as pretas");
  const total=!last||board.in_checkmate()?"":uiText(change<=-1?"No fim da linha, {side} ficaram com menos material.":change>=1?"No fim da linha, {side} ficaram com mais material.":"No fim da linha, o material continua igual.",{side});
  reviewShow('<div class="tutor-demo"><p class="eyebrow">'+uiText(better?"O melhor lance":"O que acontece")+' · '+uiText("{done} de {total}",{done:R.demo.at,total:R.demo.line.length})+'</p><p>'+(move?'<b>'+uiText(move.color==="w"?"Brancas":"Pretas")+': '+escapeHTML(localizedNotation(move.san))+'</b> '+escapeHTML(tutorDemoSaid(move,board)):uiText("A posição antes do lance."))+
    (total?' '+escapeHTML(total):"")+'</p><div class="action-grid"><button type="button" id="tutorDemoBack"'+(R.demo.at?"":" disabled")+'>'+uiText("Lance anterior")+'</button><button type="button" id="tutorDemoNext" class="primary"'+(last?" disabled":"")+'>'+uiText("Próximo lance")+
    '</button><button type="button" id="tutorDemoEnd">'+uiText("Voltar à explicação")+'</button></div></div>');
  const step=(id,by)=>{$(id).onclick=()=>{if (!R?.demo) return;R.demo.at+=by;tutorDemoShow(id.slice(1));};};
  step("#tutorDemoBack",-1); step("#tutorDemoNext",1);
  $("#tutorDemoEnd").onclick=()=>{const from=R.demo.better;show();$(from?"#tutorSeeBetter":"#tutorSeeReply")?.focus({preventScroll:true});};
  draw();
  const target=focus&&$("#"+focus);
  (target&&!target.disabled?target:$(last?"#tutorDemoEnd":"#tutorDemoNext")).focus({preventScroll:true});
}

/* Below the explanation in the review */
function tutorExplainActions(row,own,ply) {
  return '<div class="action-grid tutor-see">'+(row.actual?.length?'<button type="button" id="tutorSeeReply">'+uiText("Ver o que acontece")+'</button>':"")+
    (row.b?'<button type="button" id="tutorSeeBetter">'+uiText("Ver o melhor lance")+'</button>':"")+
    (own&&row.b?'<button type="button" id="tutorRedo" class="primary" data-page-action="redo" data-value="'+ply+'">'+uiText("Refazer posição")+'</button>':"")+'</div>';
}
const TUTOR_VOICE_NAMES=[["auto","Automático"],["simple","Simples"],["ideas","Com a ideia"],["lines","Com a linha"]];
function tutorBindExplain() {
  if ($("#tutorSeeReply")) $("#tutorSeeReply").onclick=()=>tutorDemoStart(false);
  if ($("#tutorSeeBetter")) $("#tutorSeeBetter").onclick=()=>tutorDemoStart(true);
  const details=$("#msg .tutor-details");
  if (!details) return;
  details.insertAdjacentHTML("beforeend",'<label class="tutor-voice"><span>'+uiText("Como o tutor explica")+'</span><select id="tutorVoice">'+TUTOR_VOICE_NAMES.map(([id,label])=>'<option value="'+id+'"'+(prefs.tutorVoice===id?" selected":"")+'>'+uiText(label)+'</option>').join("")+'</select></label>');
  $("#tutorVoice").onchange=event=>{prefs.tutorVoice=event.target.value;savePrefs(event.target);show();const next=$("#msg .tutor-details");if (next) next.open=true;$("#tutorVoice")?.focus({preventScroll:true});};
}

/* Trying the position again: hints in three steps, and what a wrong try allows */
function exerciseHint() {
  const exercise=R?.exercise;
  if (!exercise||exercise.done||lock) return;
  const row=R.an[exercise.k], entry=tutorTaught(row)?tutorCause(new Chess(fenAt(exercise.k)),row):null;
  exercise.hints=Math.min(3,(exercise.hints??0)+1);
  // Being told where to look is still finding the move; being told the piece is not.
  if (exercise.hints>1) exercise.miss=true;
  hint=exercise.hints===1?null:exercise.hints===2?[row.b.from,row.b.from,TUTOR_INK.better]:[row.b.from,row.b.to,TUTOR_INK.better];
  msg('<b>'+uiText("Dica {count} de 3",{count:exercise.hints})+'</b><br>'+escapeHTML(exercise.hints===1?entry&&entry.point!=="unclear"?tutorLook(entry):uiText(TIPS[row.theme]||"Olhe xeques, capturas e ameaças dos dois lados."):
    exercise.hints===2?uiText("Procure um lance com {piece}.",{piece:pzAt(g.get(row.b.from).type,row.b.from)}):uiText("Leve {piece} para {square}.",{piece:pzPiece(g.get(row.b.from).type),square:row.b.to}))+exerciseActions());
  draw();
}
function exerciseActions() {
  const exercise=R.exercise;
  return '<div class="action-grid">'+((exercise.hints??0)<3?'<button type="button" id="exerciseHint" data-page-action="hint">'+uiText(exercise.hints?"Mais uma dica":"Dica")+'</button>':"")+
    (exercise.miss||exercise.hints?'<button type="button" data-page-action="solution">'+uiText("Ver solução")+'</button>':"")+'</div>';
}
// The move that was tried, judged like any other: what it lets the opponent do.
async function exerciseReply(fen,move,after) {
  const before=await evalFen(fen,R.level);
  if (!before?.best||before.provisional) return "";
  const quick=tutorCause(new Chess(fen),judgeE(fen,move.san,before,after,false));
  if (!quick||quick.point==="unclear") return "";
  const seen=await confirmMistake(fen,move.san,false), entry=seen?.known&&seen.row.cls>=4?tutorCause(new Chess(fen),seen.row):null;
  // The better move stays hidden: it is what the player is looking for.
  return entry&&entry.point!=="unclear"&&!TUTOR_MISSED.has(entry.point)&&!/\{best\}/.test(tutorFactText(entry))?tutorSentence(tutorHappened(entry)):"";
}
function puzzleHintStep() {
  const move=new Chess(g.fen()).move(U(Object.keys(puzzle.node)[0]));
  if (puzzle.hintAt!==puzzle.index) {puzzle.hintAt=puzzle.index;puzzle.hints=0;}
  puzzle.hints=Math.min(3,puzzle.hints+1);
  hint=puzzle.hints===1||!move?null:[move.from,puzzle.hints===2?move.from:move.to,TUTOR_INK.better];
  learningMessage(puzzle.hints===1||!move?puzzleHintText(puzzle,g):puzzle.hints===2?uiText("Procure um lance com {piece}.",{piece:pzAt(move.piece,move.from)}):uiText("Leve {piece} para {square}.",{piece:pzPiece(move.piece),square:move.to}));
  draw();
  $("#puzzleHint")?.focus({preventScroll:true});
}

Object.assign(UI_MESSAGES,{
  "o rei roca.":["the king castles.","el rey se enroca."],"o peão vira {piece}.":["the pawn becomes {piece}.","el peón se convierte en {piece}."],
  "Xeque-mate.":["Checkmate.","Jaque mate."],"O rei fica em xeque.":["The king is in check.","El rey queda en jaque."],
  "as brancas":["White","las blancas"],"as pretas":["Black","las negras"],
  "No fim da linha, {side} ficaram com menos material.":["At the end of the line, {side} has less material.","Al final de la línea, {side} quedaron con menos material."],
  "No fim da linha, {side} ficaram com mais material.":["At the end of the line, {side} has more material.","Al final de la línea, {side} quedaron con más material."],
  "No fim da linha, o material continua igual.":["At the end of the line, material is still equal.","Al final de la línea, el material sigue igual."],
  "O melhor lance":["The better move","La mejor jugada"],"O que acontece":["What happens","Qué pasa"],"A posição antes do lance.":["The position before the move.","La posición antes de la jugada."],
  "Voltar à explicação":["Back to the explanation","Volver a la explicación"],"Ver o que acontece":["See what happens","Ver qué pasa"],"Ver o melhor lance":["See the better move","Ver la mejor jugada"],
  "Como o tutor explica":["How the tutor explains","Cómo explica el tutor"],"Simples":["Simple","Sencillo"],"Com a ideia":["With the idea","Con la idea"],"Com a linha":["With the line","Con la línea"],
  "Dica {count} de 3":["Hint {count} of 3","Pista {count} de 3"],"Mais uma dica":["One more hint","Otra pista"],"Olhe xeques, capturas e ameaças dos dois lados.":["Look at checks, captures and threats for both sides.","Mira jaques, capturas y amenazas de los dos lados."],
  "Procure um lance com {piece}.":["Look for a move with {piece}.","Busca una jugada con {piece}."],"Leve {piece} para {square}.":["Take {piece} to {square}.","Lleva {piece} a {square}."],
  "{done} de {total}":["{done} of {total}","{done} de {total}"],"Marca em {square}.":["Mark on {square}.","Marca en {square}."]
});
