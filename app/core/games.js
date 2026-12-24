/* SPDX-License-Identifier: AGPL-3.0-only */
// Annotated games: comments of raw/games.json (written in content/games-*.txt) and the
// questions asked during the reading. MASTER_GAMES has the titles and the scores.
const libraryReady=game=>!MASTER_GAMES.includes(game)||Boolean(game.chapters);
async function loadGames() {
  const list=await guideFile("games");
  for (const {id,chapters,notes,asks,variations,exercise} of list) {
    const game=MASTER_GAMES.find(entry=>libraryKey(entry)===id);
    if (!game||game.chapters) continue;
    const {ply,length,takeaway,terms}=exercise, ask=asks[ply], moves=game.moves.slice(ply,ply+length);
    // The text that opens a part is read at its first position, after the comment on the move.
    for (const chapter of chapters) notes[chapter.ply]=notes[chapter.ply]?.map((text,index)=>text+" // "+chapter.text[index])??chapter.text;
    Object.assign(game,{notes,asks,variations,chapters,exercise:{ply,moves,question:ask.q,ok:ask.ok,no:ask.no,other:ask.other,
      feedback:ask.ok[moves[0]],comments:moves.map((_,index)=>notes[ply+index+1]??(index?null:ask.ok[moves[0]])),takeaway,terms}});
  }
}
async function openLibraryWhenReady(open) {
  const token=++TK;
  try {await loadGames();}
  catch (_) {if (token===TK) learningMessage("Não foi possível abrir este estudo. Tente novamente.",true);return;}
  if (token===TK) open();
}
// A wrong answer is explained first; then comes the move of the game.
function libraryFeedback(lesson,exercise) {
  if (!lesson.ok||exercise.correct) return lesson.ok?.[exercise.tried]??lesson.feedback;
  const reason=lesson.no?.[exercise.tried]??lesson.other;
  return reason?lesson.feedback.map((text,index)=>reason[index]+" // "+text):lesson.feedback;
}

/* Questions during the reading */
const libraryGuessKey=game=>"game:"+libraryKey(game).replace("/",".");
const libraryQuestion=()=>master&&!master.exercise&&!master.variant&&!master.branch?master.game.asks?.[master.index]:null;
function libraryAsk() {
  if (tab!=="aprender"||!master||master.guess?.solved&&master.guess.ply===master.index) return null;
  return libraryQuestion()||null;
}
function libraryGuessState() {
  if (master.guess?.ply!==master.index) master.guess={ply:master.index,tries:0,solved:false,text:null,error:false};
  return master.guess;
}
function libraryGuessSave(correct) {
  const guess=master.guess, key=libraryGuessKey(master.game);
  if (guess.counted) return;
  guess.counted=true;
  const saved={...playerStudy.curriculum(key),...guidePending.get(key)};
  guideStore(key,{[correct?"ok":"miss"]:(saved[correct?"ok":"miss"]??0)+1,...(correct?{}:{missAt:Date.now(),missPly:guess.ply})},playerStudy.capture());
}
function libraryGuessShow(san) {
  const move=g.moves({verbose:true}).find(candidate=>candidate.san===san);
  arrows=[[move.from,move.to,"#1F9D55"]];
}
function libraryGuess(move) {
  const ask=libraryAsk(), guess=libraryGuessState(), right=ask.ok[move.san];
  libraryGuessSave(Boolean(right));
  if (right) {Object.assign(guess,{solved:true,error:false,text:guideWords(right)});libraryGuessShow(move.san);}
  else {
    guess.tries++;
    const reason=ask.no?.[move.san]??ask.other;
    Object.assign(guess,{error:true,text:localizedNotation(move.san)+": "+guideWords(reason)+(guess.tries>1?" // "+uiText("Pense assim:")+" "+guideWords(ask.hint):"")});
  }
  draw();
  $("#libraryAskStatus")?.scrollIntoView({block:"nearest"});
}
function libraryAskHTML() {
  const ask=libraryQuestion();
  if (!ask) return "";
  const guess=libraryGuessState();
  return '<section class="study-tools bookexercise insight" id="libraryAskCard"><h3>'+escapeHTML(uiText("Antes de avançar"))+'</h3>'+
    '<p>'+libraryPassageHTML(libraryPassage(ask.q))+'</p>'+
    '<p role="status" id="libraryAskStatus">'+(guess.text?libraryPassageHTML({text:guess.text,lang:uiLanguage}):escapeHTML(uiText("Responda com um lance no tabuleiro ou siga a leitura.")))+'</p>'+
    (guess.solved?'':'<div class="action-grid action-grid-adaptive"><button type="button" id="libraryAskHint">'+escapeHTML(uiText("Dica"))+'</button><button type="button" id="libraryAskReveal">'+escapeHTML(uiText("Ver a resposta"))+'</button></div>')+'</section>';
}
function libraryAskActions() {
  if (!$("#libraryAskHint")) return;
  const ask=libraryQuestion(), guess=master.guess;
  $("#libraryAskHint").onclick=()=>{guess.text=guideWords(ask.hint);draw();$("#libraryAskHint")?.focus({preventScroll:true});};
  $("#libraryAskReveal").onclick=()=>{
    const san=ask.ok[master.game.moves[master.index]]?master.game.moves[master.index]:Object.keys(ask.ok)[0];
    libraryGuessSave(false);
    Object.assign(guess,{solved:true,error:false,text:uiText("A resposta era {move}.",{move:localizedNotation(san)})+" "+guideWords(ask.ok[san])});
    libraryGuessShow(san); draw();
    $("#bookFocusSteps [data-step=next]")?.focus({preventScroll:true});
  };
}

Object.assign(UI_MESSAGES,{
  "Pare um momento e olhe a posição.":["Stop for a moment and look at the position.","Detente un momento y mira la posición."],
  "Antes de avançar":["Before you go on","Antes de seguir"],
  "Responda com um lance no tabuleiro ou siga a leitura.":["Answer with a move on the board, or keep reading.","Responde con una jugada en el tablero o sigue leyendo."],
  "Partida comentada · {count} partes":["Annotated game · {count} parts","Partida comentada · {count} partes"]
});
