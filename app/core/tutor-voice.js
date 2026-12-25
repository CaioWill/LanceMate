/* SPDX-License-Identifier: AGPL-3.0-only */
// What the tutor says about a mistake: what happened, why it hurts, what to look at next time and the better move.
// Numbers and engine lines stay in the details. The texts of each point are in raw/tutor-paths.js.
const TUTOR_VOICES=["simple","ideas","lines"];
// The strength decides how the tutor speaks, unless the player chose it.
function tutorRating() {
  const puzzles=puzzleProgress(), solved=[...puzzleResultList(puzzles)].length;
  return RT.n>=5&&Number.isFinite(RT.me)?RT.me:solved>=20&&Number.isFinite(puzzles.rating)?puzzles.rating-300:null;
}
function tutorVoice() {
  if (TUTOR_VOICES.includes(prefs.tutorVoice)) return prefs.tutorVoice;
  const rating=tutorRating();
  return rating===null||rating<1200?"simple":rating<1700?"ideas":"lines";
}
const tutorJoin=text=>tutorArticles(text.replace(/,,/g,",").replace(/,([.:])/g,"$1"));
const tutorArticles=text=>uiLanguage==="es"?text.replace(/\b(a|de) el /g,(whole,word)=>word==="a"?"al ":"del "):uiLanguage==="en"?text:text.replace(/\bde ([oa]) (?=[a-zç]{3})/g,"d$1 ");
const tutorFactText=entry=>JSON.stringify(TUTOR_PATHS[entry.point].facts?.[entry.fact]??TUTOR_PATHS[entry.point].fact??"");
function tutorHappened(entry) {
  if (entry.point==="unclear") return uiText(entry.cost>=MOVE_CUTS[2]?"{best} era bem melhor do que {move}, mas o motivo não cabe em uma frase: compare as duas linhas nos detalhes. Não conta como ponto fraco.":"{best} era melhor do que {move}, mas a diferença parece pequena e é difícil de ver. Não conta como ponto fraco.",{best:localizedNotation(entry.best),move:localizedNotation(entry.move)});
  const path=TUTOR_PATHS[entry.point], said=san=>san&&localizedNotation(san), at=pair=>pair&&pzAt(...pair);
  const start=said(entry.reply), key=said(entry.key);
  const fact=path.facts?.[entry.one?"check":entry.fact]??path.fact??Object.values(path.facts)[0], placed=/\{piece\} em \{square\}/.test(fact[0]);
  return tutorJoin(tutorFill(fact,{
    move:said(entry.move),best:said(entry.best),mate:said(entry.mate),start,reply:entry.later&&key?uiText("{then}, depois de {first},",{first:start,then:key}):key??start,
    piece:entry.piece&&(entry.from?placed?uiText("{piece} de {from}, já",{piece:pzPiece(entry.piece),from:entry.from}):pzAt(entry.piece,entry.from):pzPiece(entry.piece)),square:entry.square,targets:entry.targets&&pzList(entry.targets.map(([type,square])=>pzAt(type,square))),
    won:entry.won&&pzPiece(entry.won),guard:at(entry.guard),front:at(entry.front),by:at(entry.by),checks:entry.checks?.map(said).join(", ")
  }));
}
// The line is what the move allows, not what was played: with the game at hand, the tutor says which of the two it was.
function tutorPlayedNote(entry,next) {
  if (!next||!entry.reply||entry.point==="unclear"||!/\{(reply|start|checks)\}/.test(tutorFactText(entry))) return "";
  const plain=san=>san.replace(/[+#!?]/g,"");
  if (plain(next)===plain(entry.reply)) return uiText("Na partida, foi isso que aconteceu.");
  // The same piece fell on the same square, only to another capturer.
  const taken=san=>/x([a-h][1-8])/.exec(san)?.[1], same=taken(next)&&taken(next)===taken(entry.reply);
  return uiText(same?"Na partida, a peça foi capturada do mesmo jeito: veio {move}.":"Na partida isso não aconteceu: veio {move}.",{move:localizedNotation(next)});
}
const tutorStory=entry=>[tutorSentence(tutorHappened(entry)),tutorPlayedNote(entry,entry.game?.mv[entry.ply])].filter(Boolean).join(" ");
// About a move of the opponent, "the opponent" of the sentence would be the reader.
const TUTOR_SIDES={"pt-BR":[["rei adversário","outro rei"],["adversário","outro lado"]],en:[["enemy king","other king"],["opponent","other side"]],es:[["rey rival","otro rey"],["peón rival","peón del otro lado"],["rival","otro lado"]]};
const tutorOtherSide=text=>(TUTOR_SIDES[uiLanguage]??TUTOR_SIDES["pt-BR"]).reduce((said,[from,to])=>said.replaceAll(from,to),text);
// A sentence may start with a pawn move, which is always written in small letters.
const tutorSentence=text=>text&&(/^[a-h][1-8x]/.test(text)?text:pzCap(text))+(/[.!?…]$/.test(text)?"":".");
const tutorTitle=(point,fact)=>point==="unclear"?uiText("Posição difícil"):point==="combination-missed"&&fact==="threat"?uiText("Ataque a uma peça que passou"):lessonText(TUTOR_PATHS[point].title);
const tutorLook=entry=>lessonText(TUTOR_VOICE[entry.point].looks?.[entry.fact]??TUTOR_VOICE[entry.point].look);
// Why the better move is better, only when the board shows it.
function tutorBetter(position,row,entry) {
  const best=tutorReferenceMove(position,row.b);
  if (!best) return "";
  const said=localizedNotation(best.san), after=new Chess(position.fen());after.move(best);
  const say=(key,values={})=>uiText("Melhor era {move}:",{move:said})+" "+uiText(key,values);
  if (after.in_checkmate()) return say("é mate.");
  const targets=tutorForkTargets(after,best);
  if (targets&&!tutorCanRetake(after,best)) return say("ataca {targets} ao mesmo tempo.",{targets:pzList(targets.map(([type,square])=>pzAt(type,square)))});
  if (/[kq]/.test(best.flags)) return say("o rei fica protegido e a torre entra no jogo.");
  // "Loses nothing" is checked on the whole line, not only on the square: what comes back later was not free.
  const kept=()=>{const base=tutorBalance(position,best.color);return tutorSteps(position,row.bestLine??[],best.color).every(step=>step.value-base>=PZ_VALUE[best.captured]);};
  if (best.captured&&!tutorCanRetake(after,best)&&kept()&&!tutorHanging(after,tutorOther(after.turn()))) return say("captura {piece} em {square} sem perder nada.",{piece:pzPiece(best.captured),square:tutorTakenAt(best)});
  const own=entry?.square&&position.get(entry.square);
  if (own&&own.color===best.color) {
    const passed=tutorPass(position);
    if (best.from===entry.square&&passed&&tutorExchange(passed,best.from)&&!tutorExchange(after,best.to)) return say("tira {piece} do perigo.",{piece:pzPiece(best.piece)});
    if (own.type!=="k"&&!best.captured&&best.from!==entry.square&&tutorDefends(after,best.to,entry.square)&&!tutorDefends(position,best.from,entry.square)) return say("defende {square}.",{square:entry.square});
  }
  if (best.captured) return say(tutorExchange(position,best.to)<1&&PZ_VALUE[best.piece]<=PZ_VALUE[best.captured]?"captura {piece} em {square}, numa troca.":"captura {piece} em {square}.",{piece:pzPiece(best.captured),square:tutorTakenAt(best)});
  // Every legal move answers a check: that is not what makes one better.
  const aim=tutorNewThreat(position,after,best,best.color);
  if (aim) return say("ataca {piece} em {square}.",{piece:pzPiece(aim.type),square:aim.square});
  const plan=position.in_check()||/^(mate|stalemate)/.test(entry?.point)||best.san.includes("+")||best.piece==="p"&&entry?.point!=="passed-ignored"?"":tutorPlan(position,after,best).split(/(?<=\.)\s/)[0];
  return plan?uiText("Melhor era {move}:",{move:said})+" "+(/^\S*\d/.test(plan)?plan:plan[0].toLocaleLowerCase(uiLanguage)+plan.slice(1)):uiText("Melhor era {move}.",{move:said});
}
// {title, text, better, details}: the same words in the review, in the plan and read aloud.
// `own` is false for a move of the opponent, and `next` is the move played after this one.
function tutorExplain(fen,row,{own=null,next=null,voice=tutorVoice()}={}) {
  const position=new Chess(fen), entry=tutorCause(position,row);
  if (!entry) return null;
  const fact=tutorSentence(tutorHappened(entry)), happened=own===false?uiText("Lance do adversário.")+" "+tutorOtherSide(fact):fact, note=tutorPlayedNote(entry,next), idea=lessonText(TUTOR_VOICE[entry.point].ideas?.[entry.fact]??TUTOR_VOICE[entry.point].idea), look=tutorLook(entry), better=tutorBetter(position,row,entry);
  const line=voice==="lines"&&row.actual?.length?uiText("A linha: {line}.",{line:[row.san,...row.actual.slice(0,5).map(san=>san)].map((san,index)=>index?storedNotation(san):localizedNotation(san)).join(" ")}):"";
  // The lesson is for whoever made the mistake.
  const said=entry.point==="unclear"?[happened]:own===false?[happened,note,line]:voice==="simple"?[happened,note,look]:voice==="ideas"?[happened,note,idea,look]:[happened,note,idea,line];
  return {entry,title:tutorTitle(entry.point,entry.fact),text:said.filter(Boolean),better:entry.point==="unclear"?"":better,look};
}
function tutorDetails(row) {
  const shown=moves=>moves.slice(0,SHOWN_PLIES);
  return [Number.isFinite(row.before)&&Number.isFinite(row.after)?uiText("A avaliação passou de {before} para {after}.",{before:fmt(row.before),after:fmt(row.after)}):"",
    row.depth?.some(Boolean)?uiText("Profundidade")+" "+row.depth.map(value=>value??"—").join(" → "):"",
    row.actual?.length?uiText("Depois do lance: {line}.",{line:reviewLine(shown(row.actual))}):"",
    row.bestLine?.length?uiText("Linha melhor: {line}.",{line:reviewLine(shown(row.bestLine))}):""].filter(Boolean);
}
const tutorProse=(told,row)=>'<p>'+told.text.map(escapeHTML).join(" ")+'</p>'+(told.better?'<p><b>'+escapeHTML(told.better)+'</b></p>':"")+
  '<details class="tutor-details"><summary>'+uiText("Ver detalhes")+'</summary>'+tutorDetails(row).map(text=>'<p>'+escapeHTML(text)+'</p>').join("")+'</details>';
Object.assign(UI_MESSAGES,{
  "{best} era melhor do que {move}, mas a diferença parece pequena e é difícil de ver. Não conta como ponto fraco.":["{best} was better than {move}, but the difference looks small and is hard to see. It does not count as a weak point.","{best} era mejor que {move}, pero la diferencia parece pequeña y es difícil de ver. No cuenta como punto débil."],
  "{then}, depois de {first},":["{then}, after {first},","{then}, después de {first},"],
  "Na partida, foi isso que aconteceu.":["That is what happened in the game.","En la partida, eso fue lo que pasó."],"Na partida, a peça foi capturada do mesmo jeito: veio {move}.":["In the game the piece was captured all the same: {move} was played.","En la partida, la pieza fue capturada igualmente: se jugó {move}."],"Na partida isso não aconteceu: veio {move}.":["In the game this did not happen: {move} was played.","En la partida esto no pasó: se jugó {move}."],"Lance do adversário.":["The opponent’s move.","Jugada del rival."],"{piece} de {from}, já":["{piece} from {from}, by then","{piece} de {from}, ya"],
  "ataca {piece} em {square}.":["it attacks {piece} on {square}.","ataca {piece} en {square}."],
  "Ataque a uma peça que passou":["A missed attack on a piece","Un ataque a una pieza que se escapó"],
  "Posição difícil":["Hard position","Posición difícil"],
  "{best} era bem melhor do que {move}, mas o motivo não cabe em uma frase: compare as duas linhas nos detalhes. Não conta como ponto fraco.":["{best} was much better than {move}, but the reason does not fit in one sentence: compare the two lines in the details. It does not count as a weak point.","{best} era mucho mejor que {move}, pero el motivo no cabe en una frase: compara las dos líneas en los detalles. No cuenta como punto débil."],
  "Melhor era {move}:":["Better was {move}:","Mejor era {move}:"],"Melhor era {move}.":["Better was {move}.","Mejor era {move}."],
  "é mate.":["it is mate.","es mate."],"ataca {targets} ao mesmo tempo.":["it attacks {targets} at the same time.","ataca {targets} a la vez."],
  "o rei fica protegido e a torre entra no jogo.":["the king is sheltered and the rook joins the game.","el rey queda protegido y la torre entra en juego."],
  "captura {piece} em {square}, numa troca.":["it takes {piece} on {square}, in an exchange.","captura {piece} en {square}, en un cambio."],
  "captura {piece} em {square} sem perder nada.":["it takes {piece} on {square} and loses nothing.","captura {piece} en {square} sin perder nada."],
  "tira {piece} do perigo.":["it takes {piece} out of danger.","saca {piece} del peligro."],"defende {square}.":["it defends {square}.","defiende {square}."],
  "captura {piece} em {square}.":["it takes {piece} on {square}.","captura {piece} en {square}."],
  "Ver detalhes":["See details","Ver detalles"],"A linha: {line}.":["The line: {line}.","La línea: {line}."],"Depois do lance: {line}.":["After the move: {line}.","Después de la jugada: {line}."],"Linha melhor: {line}.":["Better line: {line}.","Línea mejor: {line}."],
  "A avaliação passou de {before} para {after}.":["The evaluation went from {before} to {after}.","La evaluación pasó de {before} a {after}."]
});
