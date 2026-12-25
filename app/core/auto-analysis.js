/* SPDX-License-Identifier: AGPL-3.0-only */
// After a game, the tutor reads it alone, in the background, and then the older ones up to the latest 20.
// It stops when another activity starts, when the app leaves the screen or when the battery is low, and goes on later.

/* Only what the deep search confirms is taught, and only those moves are searched again */
const CONFIRM_LEVEL="deep", CONFIRM_DROP=80;
// Moves of the player that still need the deeper look. An exercise already started is never taken away.
function unconfirmedMistakes(game,rows=game.an) {
  const color=historyColor(game);
  if (!color||!rows) return [];
  return rows.flatMap((row,ply)=>row.cls>=4&&!row.provisional&&row.sure===undefined&&row.san===game.mv[ply]&&
    recordTurn(game,ply)===color&&!game.drills?.[ply]?[ply]:[]);
}
// The review shows both sides: its names are only final when the moves of the opponent were read again too.
const unreadRows=(game,rows)=>(rows??[]).flatMap((row,ply)=>row.cls>=4&&!row.provisional&&row.sure===undefined&&row.san===game.mv[ply]&&!game.drills?.[ply]?[ply]:[]);
// Same cause, about the same piece. Without a piece, the point is enough.
const sameCause=(a,b)=>Boolean(a&&b)&&a.point===b.point&&(!a.piece||!b.piece||a.piece===b.piece)&&(!a.square||!b.square||a.square===b.square||a.piece===b.piece);
/* The move, the line after it and the line of the best move, each searched to the full depth.
   When the difference gets small, or the two readings do not tell the same story, the position is only called hard.
   Returns null when it was interrupted, and {row,known} otherwise; the reading also says when the two stories were unlike. */
async function confirmMistake(fen,san,book,signal,{lines=true}={}) {
  const {unlike,...first}=await readMistake(fen,san,book,signal,{lines})??{};
  if (!first.row) return null;
  if (!unlike||signal?.aborted) return first;
  // The two readings told different stories about a real loss: they are read once more, looking at one more move each time.
  // Only a second pair that agrees may speak. A difference that got small stays small.
  const {unlike:still,...again}=await readMistake(fen,san,book,signal,{lines,wide:3})??{};
  if (signal?.aborted) return null;
  const told=again.known&&!still&&!again.row.doubt&&again.row.cls>=4?tutorCause(new Chess(fen),again.row):null;
  return told&&told.point!=="unclear"?again:first;
}
async function readMistake(fen,san,book,signal,{lines,wide=2}) {
  const position=new Chess(fen), move=position.move(san);
  if (!move) return null;
  const search=board=>board.game_over()||board.in_draw()?terminalEvaluation(board):evalFen(board.fen(),CONFIRM_LEVEL,signal,wide);
  const before=await search(new Chess(fen)), after=before&&await search(position);
  if (!before||!after||signal?.aborted) return null;
  const row=judgeE(fen,san,before,after,book);
  if (row.provisional) return {row,known:false};
  if (row.cls<4||!before.best) return {row,known:true};
  const first=tutorCause(new Chess(fen),row);
  if (!first||first.point==="unclear"||!lines) return {row,known:true};
  // A mate already on the board needs no second reading.
  if (Math.abs(before.cp)>=9000&&Math.abs(after.cp)<9000||after.pv.length===1&&after.cp>=9000) return {row,known:true};
  const better=new Chess(fen);better.move(U(before.best));
  const kept=await search(better), reply=after.pv[0]&&new Chess(position.fen());
  reply?.move(U(after.pv[0]));
  const answered=reply&&await search(reply);
  if (!kept||reply&&!answered||signal?.aborted) return null;
  const second=judgeE(fen,san,{...before,cp:-kept.cp,pv:[before.best,...kept.pv],provisional:false},answered?{...after,cp:-answered.cp,pv:[after.pv[0],...answered.pv],provisional:false}:after,book);
  // The smallest difference of the two readings is the one that counts.
  const low=Math.min(row.before,second.before), high=Math.max(row.after,second.after);
  const mate=["mate","missed"].includes(row.theme)&&second.theme===row.theme;
  const given=row.given&&second.given;
  const small=!given&&(low-high<CONFIRM_DROP||moveCost(low,high)<MOVE_CUTS[0]);
  if (!mate&&small||!sameCause(first,tutorCause(new Chess(fen),second))) {
    const shared=mate||small?null:tutorShared(new Chess(fen),[row,second]);
    delete row.why;
    if (shared) row.shared=shared;
    else {row.doubt=1;tutorSoften(new Chess(fen),row);if (!small||mate) return {row,known:true,unlike:true};}
  }
  return {row,known:true};
}
const bookMove=async(game,ply,fen)=>{const db=game.initialFen?null:await getOpenings();return Boolean(db&&(ply<=40&&db[positionKey(fen)]||inBook(ply,game.mv)));};
// Without a clear answer the first reading stays in the review, and the tutor says nothing about it.
const confirmedRow=(old,{row,known})=>known?{...row,sure:1}:{...old,sure:0};
async function confirmMistakes(game,rows,signal,status=()=>{}) {
  const wanted=unconfirmedMistakes(game,rows);
  if (!wanted.length) return rows;
  const position=recordStart(game.initialFen), found=new Map();
  for (const [ply,san] of game.mv.entries()) {
    const fen=position.fen();
    if (!position.move(san)) return null;
    if (!wanted.includes(ply)) continue;
    status(found.size+1,wanted.length);
    const seen=await confirmMistake(fen,san,await bookMove(game,ply,position.fen()),signal);
    if (!seen||signal?.aborted) return null;
    found.set(ply,confirmedRow(rows[ply],seen));
    await new Promise(done=>setTimeout(done));
  }
  // A move opened in the review may have been confirmed meanwhile.
  return (game.an?.length===rows.length?game.an:rows).map((row,ply)=>found.get(ply)??row);
}
// Before that look, the tutor does not say why a move was a mistake.
const tutorTaught=row=>row.sure===1;

/* The mistake open in the review is confirmed first, of either side; then, with the review open, all the others,
   so that a name on the table does not change later just because the move was opened. */
const reviewConfirm={
  row:null, controller:null,
  stop() {this.controller?.abort();this.row=this.controller=null;},
  rest() {
    clearTimeout(this.timer);
    this.timer=setTimeout(()=>{
      if (this.row||tab!=="rev"||!R?.an||R.self||R.loading||R.exercise||R.br||document.hidden) return;
      // The background analysis is on this very game: one search at a time.
      const next=unreadRows(R.g,R.an)[0];
      if (next!==undefined) autoAnalysis.state().current===R.g?this.rest():void this.ask(next);
    },700);
  },
  async ask(ply) {
    const game=R?.g, row=R?.an?.[ply];
    if (!row||row.sure!==undefined||row.provisional||!(row.cls>=4)||row===this.row||R.loading) return;
    this.stop();this.row=row;
    const controller=this.controller=new AbortController(), fen=fenAt(ply), next=new Chess(fen);next.move(row.san);
    // Another screen needs the engine more than this move.
    const watch=setInterval(()=>{if (tab!=="rev"||R?.g!==game||R.exercise||R.br||R.loading) controller.abort();},300);
    let seen=await confirmMistake(fen,row.san,await bookMove(game,ply,next.fen()),controller.signal).catch(()=>null);
    clearInterval(watch);
    if (this.controller!==controller) return;
    this.row=this.controller=null;
    if (controller.signal.aborted||R?.g!==game||R.an?.[ply]!==row) return;
    // Without an engine answer the move is only called hard, until the game is opened again.
    const refresh=()=>{
      // Only what is on the screen is written again; opened details of another move stay as they are.
      if (tab==="rev"&&!R.exercise&&!R.br) {if (!R.self&&(!R.idx||R.idx===ply+1)) show(); else draw();}
      this.rest();
    };
    if (!seen) {R.an=R.an.map((item,at)=>at===ply?{...row,sure:0}:item);refresh();return;}
    const an=R.an.map((item,at)=>at===ply?confirmedRow(row,seen):item);
    if (game.an===R.an) updateHistoryGame(game,{an});
    R.an=an;
    refresh();
  }
};

const autoAnalysis=(()=>{
  let controller=null, running=false, timer=0, current=null, left=0, found=0, resting="";
  const enabled=()=>prefs.autoAnalysis!=="off";
  // Reading a screen is fine, the result of a game too; playing, solving and studying are not disturbed.
  const busy=()=>document.hidden||!playerStudy.available()||matchOpen&&!outcome||onlineRoom.room||arena.session||appShell.full()||appShell.busy()||puzzle||studio||master||openingLessonActive()||
    $("#physicalClock")?.open||updateFileOperations||typeof deviceTests!=="undefined"&&deviceTests.running||R&&tab==="rev"&&(R.loading||R.exercise||R.br);
  async function power() {
    let state={};
    try {
      if (window.LanceFiles?.deviceState) state=JSON.parse(window.LanceFiles.deviceState()||"{}");
      else if (navigator.getBattery) {const battery=await navigator.getBattery();state={battery:Math.round(battery.level*100),charging:battery.charging};}
    } catch (_) {}
    if (state.lowMemory||state.hot) return "device";
    return Number.isFinite(state.battery)&&state.battery>=0&&state.battery<20&&!state.charging?"battery":"";
  }
  // A game that cannot be read must not hold the others.
  const unreadable=new WeakSet();
  const needs=game=>!unreadable.has(game)&&(!validAnalysis(game)||unconfirmedMistakes(game).length>0);
  async function pending() {
    await historyReady; await historyWrites;
    const games=H.filter(trainingGameEligible).slice(0,TRAINING_GAME_LIMIT);
    await loadGameAnalyses(games);
    return games.filter(needs);
  }
  const mistakes=game=>tutorGameMistakes(game).length;
  function text() {
    if (!enabled()||!left&&!found) return "";
    const seen=found?" "+uiText(found===1?"Até agora, achei 1 lance para trabalhar.":"Até agora, achei {count} lances para trabalhar.",{count:found}):"";
    if (!left) return uiText("Suas partidas já foram analisadas.")+seen;
    if (resting==="battery") return uiText("A análise volta quando a bateria carregar.")+seen;
    return uiText(left===1?"Analisando a sua última partida.":"Analisando suas partidas: faltam {count}.",{count:left})+seen;
  }
  function paint() {
    for (const node of document.querySelectorAll("[data-auto-analysis]")) {
      const said=text();
      node.hidden=!said;
      if (node.textContent!==said) node.textContent=said;
    }
  }
  function schedule(delay=1500) {clearTimeout(timer);timer=setTimeout(run,delay);}
  async function run() {
    if (running||prefs.autoAnalysis==="off") return;
    // Whatever is in the way now ends without a notice: only the player's choice stops it for good.
    if (!enabled()||busy()) return schedule(4000);
    running=true;
    const work=controller=new AbortController(), watch=setInterval(()=>{if (busy()||!enabled()) work.abort();},400);
    let again=0;
    try {
      resting=await power();
      if (resting) {left=left||1;paint();again=60000;return;}
      const games=await pending();
      left=games.length;paint();
      if (!left||work.signal.aborted) {again=work.signal.aborted?3000:0;return;}
      const game=current=games[0];
      let ok=validAnalysis(game)||Boolean(await analyzeGame(game,null,()=>{},"rapid",work.signal));
      if (ok&&unconfirmedMistakes(game).length) {
        const rows=await confirmMistakes(game,game.an,work.signal);
        ok=Boolean(rows);
        if (rows) await updateHistoryGame(game,{an:rows});
      }
      if (ok) {left--;found+=mistakes(game);finished(game);}
      else if (!work.signal.aborted) {left--;unreadable.add(game);}
      again=200;
    } catch (_) {again=300000;}
    finally {
      clearInterval(watch); running=false; controller=current=null;
      paint();
      if (again) schedule(again);
    }
  }
  function finished(game) {
    if (R?.g===game&&tab==="rev"&&!R.loading) {
      R.an=game.an;
      // A note, an exercise or a variation is never redrawn: leaving it already shows the finished analysis.
      if (R.self) draw(); else if (!R.exercise&&!R.br) show();
    }
    document.dispatchEvent(new CustomEvent("tutor-game-read",{detail:game}));
    if (!left&&tab==="aprender"&&["home","training"].includes(learnSection)&&!document.querySelector("dialog[open]")&&!$("#learnMenu")?.contains(document.activeElement)) renderLearnMenu();
  }
  return {
    start(delay) {schedule(delay);},
    stop() {controller?.abort();clearTimeout(timer);left=found=0;paint();},
    // For the screen: a line that keeps itself up to date.
    line:()=>'<p class="auto-analysis" role="status" data-auto-analysis'+(text()?"":" hidden")+'>'+escapeHTML(text())+'</p>',
    state:()=>({enabled:enabled(),running,left,found,resting,current}), text, busy:()=>Boolean(busy())
  };
})();
document.addEventListener("visibilitychange",()=>{if (!document.hidden) autoAnalysis.start(3000);});
Object.assign(UI_MESSAGES,{
  "O tutor está lendo a partida. A revisão aparece aqui em instantes.":["The tutor is reading the game. The review will appear here shortly.","El tutor está leyendo la partida. La revisión aparecerá aquí en breve."],
  "Toque em Analisar, logo abaixo, para ver a revisão.":["Tap Analyze, just below, to see the review.","Toca Analizar, justo abajo, para ver la revisión."],
  "O tutor está conferindo este lance com calma.":["The tutor is checking this move carefully.","El tutor está revisando esta jugada con calma."],
  "Até agora, achei 1 lance para trabalhar.":["So far I found 1 move to work on.","Hasta ahora encontré 1 jugada para trabajar."],
  "Até agora, achei {count} lances para trabalhar.":["So far I found {count} moves to work on.","Hasta ahora encontré {count} jugadas para trabajar."],
  "Suas partidas já foram analisadas.":["Your games have been analysed.","Tus partidas ya fueron analizadas."],
  "A análise volta quando a bateria carregar.":["Analysis resumes when the battery charges.","El análisis vuelve cuando cargue la batería."],
  "Analisando a sua última partida.":["Analysing your last game.","Analizando tu última partida."],
  "Analisando suas partidas: faltam {count}.":["Analysing your games: {count} to go.","Analizando tus partidas: faltan {count}."],
  "Conferindo os seus erros com mais calma: {index} de {total}.":["Checking your mistakes more carefully: {index} of {total}.","Revisando tus errores con más calma: {index} de {total}."],
  "Análise automática das partidas":["Automatic game analysis","Análisis automático de las partidas"],
  "Depois de cada partida, o tutor analisa sozinho e em silêncio. Ele para quando você joga ou estuda, com bateria fraca e com o app fechado.":["After each game the tutor analyses it alone, quietly. It stops while you play or study, on low battery and when the app is closed.","Después de cada partida, el tutor la analiza solo y en silencio. Se detiene cuando juegas o estudias, con poca batería y con la app cerrada."]
});
