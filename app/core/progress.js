/* SPDX-License-Identifier: AGPL-3.0-only */
const PUZZLE_THEMES = {
  mate:["Mate","Retire as casas de fuga e procure xeques forçados.","Quais casas perto do rei já estão ocupadas ou sob ataque?"],
  fork:["Garfo","Encontre uma peça que possa atacar dois alvos de uma vez.","Escolha dois alvos. De que casa uma peça sua atacaria os dois?"],
  pin:["Cravada","Explore uma peça que não pode sair sem expor um alvo mais valioso.","Siga a linha até o rei ou a dama. Que peça está no caminho?"],
  skewer:["Espeto","Ataque a peça de maior valor para liberar acesso à peça atrás dela.","Se a peça da frente sair, qual alvo ficará exposto na mesma linha?"],
  discoveredAttack:["Ataque descoberto","Mova uma peça para liberar o ataque de outra.","Que peça sua bloqueia uma torre, um bispo ou a dama? Ela pode sair com uma ameaça?"],
  sacrifice:["Sacrifício","Calcule a resposta adversária e o que recupera em seguida.","Se o adversário aceitar a oferta, que linha se abre ou que defensor se afasta?"],
  promotion:["Promoção","Calcule a corrida de peões e escolha a peça adequada.","Quem controla a casa de promoção? Conte os tempos de ambos os lados."],
  defensiveMove:["Defesa","Ache a ameaça do adversário antes de escolher uma resposta.","Imagine que o adversário joga de novo. O que você precisa impedir?"],
  hangingPiece:["Ganho de material","Procure peças soltas e confira todas as recapturas.","Depois da captura, quem pode retomar? Confira se essa peça tem liberdade para se mover."],
  endgame:["Final","Use a atividade do rei e calcule os peões passados.","Qual rei pode chegar primeiro à casa decisiva? Conte também os lances de peão."],
};
function puzzleHintText(activity,board){
  if(board.in_check())return uiText("Seu rei está em xeque. É possível capturar o atacante, bloquear o xeque ou mover o rei?");
  if(activity.index>0){
    const last=board.history().at(-1);
    if(last)return uiText("Depois de {move}, o que mudou na defesa? Volte a comparar xeques e capturas.",{move:localizedNotation(last)});
  }
  return uiText(PUZZLE_THEMES[activity.theme||"mate"][2]);
}
function puzzleOutcome(activity,summary=false){
  if(activity.marks.includes("revealed"))return "Puzzle concluído";
  if(activity.assisted)return "Concluído com dica";
  if(!activity.marks.every(mark=>mark==="correct"))return "Puzzle concluído";
  return summary?"Perfeito!":"Puzzle resolvido";
}
const progressData=readSaved("lcPuzzles",{})||{};
let puzzleTheme="all", puzzleLength=0, puzzleCollection="all";
let puzzleMinRating="", puzzleMaxRating="";
const puzzleProgress=()=>progressData;
function puzzleStats(data=puzzleProgress()) {
  const progressData=data;
  const attempts=[...puzzleResultList(progressData)].map(([,result])=>result);
  if (!attempts.length) return uiText("Nenhum exercício avaliado");
  return (Number.isFinite(progressData.rating)?progressData.rating:1000)+" · "+
    uiText("{correct} de {total} na primeira tentativa",{
      correct:attempts.filter(result=>result.solved).length,total:attempts.length
    });
}
function puzzlePool(collection=puzzleCollection) {
  return [...puzzleBaseEntries(collection).values()];
}
function startPuzzleEntry(entry,review=false) {
  if(entry.length<3)return startLibraryReview(entry[0],review);
  const [id,fen,rating,total,tree,theme="mate",themes]=entry;
  startPuzzle({id,fen,rating,total,tree,theme,themes,review});
}
function nextPracticeReview(previous,correct,now=Date.now()) {
  const step=correct?Math.max(0,Math.min(3,(Number.isInteger(previous?.step)?previous.step:-1)+1)):-1;
  const interval=correct?[1,3,7,14][step]*DAY:10*60*1000;
  return {step,due:now+interval};
}
function updatePuzzleProgress(progressData,p) {
  const correct=p.marks.every(value=>value==="correct");
  progressData.results||={};
  const previous=puzzleResult(progressData,p.id);
  if (Number.isFinite(previous?.due)&&!reviewDue(previous.due)) return false;
  if (!previous) {
    const initial=Number.isFinite(progressData.rating)?progressData.rating:1000;
    const expected=1/(1+10**((p.rating-initial)/400));
    progressData.rating=Math.max(100,Math.round(initial+26*(Number(correct)-expected)));
  }
  const solvedAt=previous?previous.solvedAt:correct?Date.now():undefined;
  forgetPackedPuzzle(progressData,p.id);
  progressData.results[p.id]={solved:previous?.solved??correct,solvedAt,at:Date.now(),...puzzleStoredTheme(p),...nextPuzzleReview(previous,correct)};
  compactPuzzleResults(progressData);
  return true;
}
function registerPuzzle(p) {
  const authority=p.studyAuthority??playerStudy.capture();
  if(!playerIdentity.deviceCurrent(authority))return Promise.reject(Error("STUDY_SCOPE_UNAVAILABLE"));
  // Só publique o novo rating depois da gravação. Outra aba pode ter
  // atualizado ou apagado o histórico desde a abertura deste treino.
  const next=JSON.parse(localStorage.getItem("lcPuzzles")??"{}");
  if(!record(next)||JSON.stringify(next)!==JSON.stringify(progressData)||
     (next.results!==undefined&&!record(next.results)))throw Error("PUZZLE_PROGRESS_CHANGED");
  if(updatePuzzleProgress(next,p)){
    writeSaved("lcPuzzles",next);
    Object.assign(progressData,next);
    recordTraining("puzzles");
    syncTouch("chess");
  }
}
function duePuzzles(scheduled=false,now=Date.now()) {
  const progressData=puzzleProgress();
  // The plan uses dated attempts across available collections. A manual
  // review keeps its own filter and support for older, undated progress.
  const collection=scheduled?"all":puzzleCollection,base=puzzleBaseEntries(collection);
  return duePuzzleIds(progressData,now).filter(([id,attempt])=>
    (!scheduled||Number.isSafeInteger(attempt.due)&&attempt.due>0)&&
    (base.has(id)||collection==="all"&&Number.isInteger(attempt.b)&&!puzzleMissing.has(id)))
    .map(([id])=>base.get(id)??puzzleEntry(id)??[id]);
}
function openTrainingPuzzleReview(){
  const next=duePuzzles(true)[0];
  if(!next){renderLearnMenu();return;}
  contextualDirectActivity(()=>{openLearn("puzzles");startPuzzleEntry(next,true);});
}
function tutorPuzzleOrigin(){
  const origin=contextualActivityOrigin?.section;
  return puzzle?.review&&(origin==="training"||origin==="home")?origin:null;
}
function nextTrainingPuzzle(){
  return !puzzle.saving&&!puzzle.saveIssue&&duePuzzles(true).find(([id])=>id!==puzzle.id);
}
function reviewNextPuzzle() {
  if(tutorPuzzleOrigin()){
    if(!playerStudy.personalCurrent(puzzle.studyAuthority))return;
    const next=nextTrainingPuzzle();
    if(next)return startPuzzleEntry(next,true);
    if(!contextualBack())openLearn("home");
    return;
  }
  const next=duePuzzles()[0];
  if (next) startPuzzleEntry(next,true);
  else openLearn("puzzles");
}
function puzzleVerificationBoard(initialFen,history,fen) {
  const board=new Chess(initialFen);
  for (const san of history) if (!board.move(san)) return null;
  return board.fen()===fen?board:null;
}

function puzzleSolutionTree(codes) {
  let tree={[codes.at(-1)]:null};
  for (let index=codes.length-3;index>=0;index-=2) tree={[codes[index]]:[codes[index+1],tree]};
  return tree;
}

async function verifyPuzzleMate(initialFen,history,fen,move,remaining,signal) {
  const board=puzzleVerificationBoard(initialFen,history,fen);
  if (!board||!board.move(move)) return null;
  if (board.game_over()) return {tree:null};
  const result=await evalFen(board.fen(),"full",signal);
  if (!result||result.provisional||result.source!==STOCKFISH_SOURCE) return null;
  const distance=-result.mate;
  if (!Number.isInteger(distance)||distance<1||distance>remaining) return {tree:null};
  const continuation=result.pv.slice(0,distance*2);
  if (continuation.length!==distance*2) return null;
  for (const uci of continuation) {
    if (board.game_over()||!board.move(U(uci))) return null;
  }
  if (!board.in_checkmate()) return null;
  return {moves:distance+1,tree:puzzleSolutionTree([moveCode(move),...continuation])};
}

function puzzleReferenceLine(board,node,remaining) {
  const codes=[];
  let next=node;
  for (let index=0;index<remaining;index++) {
    const code=Object.keys(next)[0];
    if (!code||board.game_over()||!board.move(U(code))) return null;
    codes.push(code);
    const response=next[code];
    if (response===null) return codes;
    const [reply,continuation]=response;
    if (board.game_over()||!board.move(U(reply))) return null;
    codes.push(reply);
    next=continuation;
  }
  return null;
}

function puzzleStableScore(result) {
  if (!result||result.provisional||![STOCKFISH_SOURCE,"regras"].includes(result.source)||
    !Number.isFinite(result.cp)||result.wdl?.length!==3) return false;
  return result.wdl.every(value=>Number.isInteger(value)&&value>=0&&value<=1000)&&
    result.wdl.reduce((total,value)=>total+value,0)===1000;
}

function puzzleComparableScore(candidate,reference) {
  if (reference.mate<0&&!(candidate.mate<0)||candidate.mate>0&&!(reference.mate>0)) return false;
  const expected=score=>(score.wdl[0]+score.wdl[1]/2)/1000;
  const bounded=score=>Math.min(700,Math.max(-700,score.cp));
  return expected(candidate)-expected(reference)<=.035&&bounded(candidate)-bounded(reference)<=60;
}

async function verifyPuzzleAlternative(active,history,fen,move,remaining,signal) {
  const reference=puzzleVerificationBoard(active.fen,history,fen);
  const candidate=puzzleVerificationBoard(active.fen,history,fen);
  if (!reference||!candidate||!candidate.move(move)) return null;
  const canonical=puzzleReferenceLine(reference,active.node,remaining);
  if (!canonical) return null;
  const first=puzzleVerificationBoard(active.fen,history,fen);
  first.move(U(canonical[0]));
  if (first.in_checkmate()) return {tree:null};
  const score=board=>board.game_over()?terminalEvaluation(board):evalFen(board.fen(),"full",signal);
  const [played,expected]=await Promise.all([score(candidate),score(first)]);
  if (signal.aborted||!puzzleStableScore(played)) return null;
  // The solution is known to win. When its own reading did not finish, a move that is far behind it is still a mistake.
  if (!puzzleStableScore(expected)) return expected?.wdl?.length===3&&Number.isFinite(expected.cp)&&played.cp-expected.cp>120&&!puzzleComparableScore(played,expected)?{tree:null}:null;
  if (!puzzleComparableScore(played,expected)) return {tree:null};

  const codes=[moveCode(move)], player=move.color, plies=canonical.length-1;
  let promoted=Boolean(move.promotion);
  for (const code of (played.pv||[]).slice(0,plies)) {
    if (candidate.game_over()) break;
    const next=candidate.move(U(code));
    if (!next) return null;
    if (next.color===player&&next.promotion) promoted=true;
    codes.push(code);
  }
  if (codes.length%2===0||codes.length<canonical.length&&!candidate.game_over()) return null;
  let explanation=uiText("A avaliação se manteve próxima da solução cadastrada diante da resposta calculada.");
  if (!candidate.in_checkmate()) {
    const theme=PUZZLE_THEME_BASE[active.theme]??active.theme;
    if (theme==="promotion") {
      if (!promoted) return null;
      explanation=uiText("A linha calculada mantém a promoção do peão.");
    } else if (theme!=="defensiveMove"&&theme!=="endgame") {
      const initial=mat(new Chess(fen),player), target=mat(reference,player);
      // Tactical equivalence needs a material gain visible in the legal continuation.
      const final=mat(candidate,player);
      if (target-initial<90||final<target) return null;
      const gain=((final-initial)/100).toLocaleString(uiLanguage,{maximumFractionDigits:2});
      explanation=uiText("A linha calculada mantém o ganho de material. O saldo melhora {gain} pontos.",{gain});
    }
  }
  return {moves:(codes.length+1)/2,tree:puzzleSolutionTree(codes),explanation};
}
function renderPuzzleReview(menu) {
  const due=duePuzzles().length;
  if (!due) return;
  const button=document.createElement("button");
  button.textContent=uiText("Revisar puzzles · {count} disponíveis",{count:due});
  button.onclick=reviewNextPuzzle;
  button.className="primary puzzle-review";
  menu.append(button);
}
// The filters fold: what starts a puzzle comes first. They stay open while the player uses them.
let puzzleFiltersOpen=false;
const puzzleFiltersUsed=()=>[puzzleTheme!=="all"&&uiText(PUZZLE_THEMES[puzzleTheme][0]),puzzleLength&&uiText("Lances do jogador")+": "+puzzleLength,
  (puzzleMinRating||puzzleMaxRating)&&uiText("Rating")+" "+(puzzleMinRating||"100")+"–"+(puzzleMaxRating||"4000"),puzzleCollection!=="all"&&uiText("Coleção")].filter(Boolean).join(" · ");
function puzzleFilters(menu) {
  const lengths=[...new Set([...puzzlePool().map(([, , ,total])=>total),...(puzzleCollection==="all"?[1,2,3,4,5]:[])])].sort((a,b)=>a-b);
  if (puzzleLength&&!lengths.includes(puzzleLength)) puzzleLength=0;
  menu.insertAdjacentHTML("beforeend",'<details class="settings-card tutor-section puzzle-filters" id="puzzleFilters"'+(puzzleFiltersOpen||puzzleFiltersUsed()?" open":"")+'><summary><div><h2>'+uiText("Filtros")+'</h2><span id="puzzleFilterUsed"></span></div></summary><div class="puzzle-filters-body"><label>'+uiText("Tema")+'<select id="filterTheme"><option value="all">'+uiText("Todos")+'</option>'+
    puzzleThemeOptions()+
    '</select></label><label>'+uiText("Lances do jogador")+'<select id="filterLength"><option value="0">'+uiText("Qualquer")+'</option>'+
    lengths.map(n=>'<option value="'+n+'">'+n+'</option>').join("")+'</select></label>'+
    '<div class="row"><label>'+uiText("Rating mínimo")+'<input id="filterMinRating" type="number" inputmode="numeric" min="100" max="4000" step="1"></label>'+
    '<label>'+uiText("Rating máximo")+'<input id="filterMaxRating" type="number" inputmode="numeric" min="100" max="4000" step="1"></label></div>'+
    (collectionItems("puzzles").length?'<label>'+uiText("Coleção")+'<select id="filterCollection"><option value="all">'+uiText("Todas")+'</option>'+
      COLLECTION_CATALOG.filter(spec=>spec.type==="puzzles"&&installedCollections.has(spec.id)).map(spec=>
        '<option value="'+spec.id+'">'+escapeHTML(uiText(spec.title))+'</option>').join("")+'</select></label>':"")+
    '<button type="button" id="puzzleClearFilters">'+uiText("Limpar filtros")+'</button></div></details>');
  $("#puzzleFilters").ontoggle=event=>{if(event.target.isConnected)puzzleFiltersOpen=event.target.open;};
  $("#filterTheme").value=puzzleTheme; $("#filterLength").value=puzzleLength;
  $("#filterMinRating").value=puzzleMinRating; $("#filterMaxRating").value=puzzleMaxRating;
  $("#filterMinRating").oninput=event=>{puzzleMinRating=event.target.value;updatePuzzleFilterStatus();};
  $("#filterMaxRating").oninput=event=>{puzzleMaxRating=event.target.value;updatePuzzleFilterStatus();};
  $("#filterTheme").onchange=event=>{puzzleTheme=event.target.value;updatePuzzleFilterStatus();};
  $("#filterLength").onchange=event=>{puzzleLength=Number(event.target.value);updatePuzzleFilterStatus();};
  if ($("#filterCollection")) {
    $("#filterCollection").value=installedCollections.has(puzzleCollection)?puzzleCollection:"all";
    $("#filterCollection").onchange=event=>{puzzleCollection=event.target.value;renderLearnMenu();$("#filterCollection")?.focus({preventScroll:true});};
  }
  $("#puzzleClearFilters").onclick=()=>{
    puzzleTheme="all";puzzleLength=0;puzzleCollection="all";puzzleMinRating="";puzzleMaxRating="";
    renderLearnMenu();$("#puzzleClearFilters")?.focus({preventScroll:true});
  };
}
const TRAINING_ACTIVITY={puzzles:"Puzzles",reviews:"Revisão de lances",openings:"Aberturas",endings:"Finais",library:"Biblioteca"};

function trainingDate(now,offset=0) {
  const date=new Date(now);
  date.setDate(date.getDate()+offset);
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}

function nextTrainingDays(previous,activity,now=Date.now()) {
  const today=trainingDate(now), cutoff=trainingDate(now,-89);
  const days=record(previous)?Object.fromEntries(Object.entries(previous).filter(([date])=>
    /^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=cutoff&&date<=today)):{};
  const activities=record(days[today])?days[today]:{};
  const count=Number.isSafeInteger(activities[activity])&&activities[activity]>=0?activities[activity]:0;
  days[today]={...activities,[activity]:Math.min(count+1,999)};
  return days;
}
function recordTraining(activity,now=Date.now(),opening) {
  // Explicit device exercises (history, exam, endings) keep their existing
  // installation counters. Never infer individual ownership from completion.
  const saved=save({activity,now},opening);
  if(saved)studyDays.done("chess");
  return saved;
}

function recordOwnedTraining(activity,authority){
  if(!authority||!playerIdentity.deviceCurrent(authority))return;
  recordTraining(activity);
}
function trainingTotals(now=Date.now()) {
  const days=readSaved("lc",null)?.$training;
  const total=(offset,length)=>{
    const counts=Object.fromEntries(Object.keys(TRAINING_ACTIVITY).map(type=>[type,0]));
    let active=0;
    for (let day=offset;day>offset-length;day--) {
      const completed=days?.[trainingDate(now,day)];
      if (!record(completed)) continue;
      let countForDay=0;
      for (const type of Object.keys(counts)) {
        const count=completed[type];
        if (!Number.isSafeInteger(count)||count<1||count>999) continue;
        countForDay+=count;
        counts[type]+=count;
      }
      if (countForDay) active++;
    }
    return {counts,active,done:Object.values(counts).reduce((sum,count)=>sum+count,0)};
  };
  return {today:total(0,1),week:total(0,7),previous:total(-7,7)};
}

function trainingHistory() {
  const {today,week,previous}=trainingTotals();
  const summary=data=>uiText("{count} atividades em {active} de 7 dias",{count:data.done,active:data.active});
  return '<section class="settings-card"><h2>'+uiText("Atividades concluídas")+'</h2>'+
    '<p>'+uiText("Hoje · {count}",{count:today.done})+'</p>'+
    '<p>'+uiText("Últimos 7 dias · {summary}",{summary:summary(week)})+'</p>'+
    '<p>'+uiText("7 dias anteriores · {summary}",{summary:summary(previous)})+'</p>'+
    (week.done?'<ul>'+Object.entries(TRAINING_ACTIVITY).filter(([type])=>week.counts[type]).map(([type,label])=>
      '<li>'+uiText(label)+' · '+week.counts[type]+'</li>').join("")+'</ul>':'')+'</section>';
}

const TRAINING_GAME_LIMIT=20;

function trainingGameEligible(game) {
  if (game.variant==="diagnostic") return validDiagnosticMatch(game)&&
    ["Empate","Brancas venceram","Pretas venceram"].includes(game.r)&&
    game.assessment.plies.includes("maia")&&!game.assessment.plies.includes("stockfish");
  return Boolean(historyColor(game)&&game.variant!=="prova"&&game.mv?.length);
}

function trainingSquareApplications(reviewed) {
  const practiced=curriculumProgress(SQUARE_RULE_ID).practiceAt;
  if (!Number.isFinite(practiced)||practiced<=0) return null;
  const observations=[];
  for (const game of reviewed) {
    if (game.variant==="pgn"||game.initialFen||!Number.isFinite(game.playedAt)||game.playedAt<=practiced||
        !["Empate","Brancas venceram","Pretas venceram"].includes(game.r)) continue;
    const memory=tutorMemory.of(game), seen=memory.get("square",()=>{
      const color=historyColor(game);
      for (const [index,row] of game.an.entries()) {
        if (recordTurn(game,index)!==color||row?.san!==game.mv[index]||row.provisional||row.source!==STOCKFISH_SOURCE) continue;
        const position=memory.board(index);
        if (!position) break;
        const held=[1,2].includes(row.cls);
        const evidence=held?tutorSquareDecision(position,row,true):tutorSquareOpportunity(position,row);
        if (evidence) return {ply:index+1,held,key:diagnosticPositionKey(position)};
      }
      return null;
    });
    if (seen) observations.push({game,...seen});
  }
  return observations;
}

function renderSquareApplications(menu,observations) {
  if (!observations) return;
  const held=observations.filter(item=>item.held).length;
  const missed=observations.length-held;
  menu.insertAdjacentHTML("beforeend",'<section class="settings-card" id="trainingSquareApplications"><h2>'+
    uiText("Regra do quadrado em partidas")+'</h2><p>'+
    (observations.length?uiText("Defesas encontradas: {held}. Oportunidades perdidas: {missed}.",{held,missed}):
      uiText("Ainda não há uma corrida de peão identificada nas partidas analisadas após a prática."))+
    '</p><p>'+uiText("Amostra de até {count} partidas recentes com análise. Conta a primeira corrida identificada em cada partida.",{
      count:TRAINING_GAME_LIMIT
    })+'</p><div class="row"></div></section>');
  const actions=menu.lastElementChild.querySelector(".row");
  for (const item of [observations.find(item=>item.held),observations.find(item=>!item.held)].filter(Boolean)) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=uiText(item.held?"Rever defesa encontrada":"Rever oportunidade perdida");
    button.onclick=()=>openTrainingEvidence(item);
    actions.append(button);
  }
}

function openTutorHistoryExercise(game,ply,prompt="",goal=""){
  if(!playerStudy.available()||!trainingGameEligible(game)||!validAnalysis(game))return;
  contextualDirectActivity(()=>{openHistoryGame(game,{review:false});startExercise(ply,false,prompt,true,goal);});
}

// A diagnostic priority is a study action, not a new evaluation.
function tutorPriorityPracticeEligible(item,now=Date.now()){
  const game=item?.game,ply=item?.ply;
  if(!playerStudy.available()||!game||!Number.isInteger(ply)||ply<1||
    !trainingGameEligible(game)||!validAnalysis(game)||ply>game.mv.length)return false;
  const row=game.an[ply-1],due=game.drills?.[ply-1]?.due;
  if(Number.isFinite(due)&&!reviewDue(due,now)||!row||row.provisional||row.source!==STOCKFISH_SOURCE||
    row.san!==game.mv[ply-1]||recordTurn(game,ply-1)!==historyColor(game))return false;
  const kind=tutorMemory.of(game).get("practice:"+ply,()=>{
    try{
      const position=validatedRecordMoves(game.mv.slice(0,ply-1),game.initialFen);
      const reference=tutorReferenceMove(position,row.b);
      if(position.game_over()||!reference)return "";
      position.move(reference);
      return position.in_checkmate()?"mate":"move";
    }catch(_){return "";}
  });
  return item.probe==="mate-in-one"?kind==="mate":Boolean(kind);
}
function openTutorPriorityPractice(item){
  if(!tutorPriorityPracticeEligible(item))return;
  if(item.probe==="mate-in-one")return openTutorHistoryExercise(item.game,item.ply,"",item.probe);
  openTutorHistoryExercise(item.game,item.ply,uiText("Recalcule esta posição antes de consultar a solução. Compare a sua escolha com a referência."));
}

function openTutorHistoryReview(game,{position=0,engine=false}={}) {
  contextualDirectActivity(()=>{
    openHistoryGame(game);
    R.fromTutor=true;
    R.self=!engine;
    if(position||engine)go(position);else show(); // the screen says what was chosen
    if(engine)$("#ml .cur")?.focus();
  });
}

function openTrainingEvidence({game,ply}) {
  openTutorHistoryReview(game,{position:ply,engine:true});
}

function trainingEvidence(history=H) {
  const localOnly=playerStudy.available();
  const reviewed=(localOnly?history:[]).filter(game=>trainingGameEligible(game)&&validAnalysis(game)).slice(0,TRAINING_GAME_LIMIT);
  const recommendations=new Map();
  const now=Date.now();
  const pending=CURRICULUM_RECOMMENDATIONS.filter(unit=>unit.personal||curriculumPendingStage(curriculumProgress(unit.id))||
    reviewed.some(game=>curriculumRecurrenceEligible(curriculumProgress(unit.id),game,now)));
  for (const game of reviewed) {
    const color=historyColor(game);
    const mateReviews=mateReviewStates(game);
    const reviewedMates=new Set([...mateReviews].filter(([,state])=>state.recent).map(([ply])=>ply));
    const candidates=pending.filter(unit=>!recommendations.has(unit.id)&&
      game.an.some((row,ply)=>unit.candidate(row)&&recordTurn(game,ply)===color&&
        (unit.personal?!reviewedMates.has(ply+1):curriculumGameStage(unit,game,ply+1,now))));
    if (!candidates.length) continue;
    const memory=tutorMemory.of(game);
    let legal=true;
    for (const [ply,row] of game.an.entries()) {
      if (recordTurn(game,ply)===color) {
        for (const unit of candidates) {
          if (recommendations.has(unit.id)||unit.personal&&reviewedMates.has(ply+1)) continue;
          const stage=unit.personal?null:curriculumGameStage(unit,game,ply+1,now);
          if(!unit.personal&&(!stage||stage==="revisit"&&row?.san!==game.mv[ply]))continue;
          if(!unit.candidate(row))continue;
          const evidence=memory.get("unit:"+unit.id+":"+ply,()=>{
            const position=memory.board(ply);
            if(!position)return undefined;
            // A lesson is only suggested by a mistake the tutor itself recognises.
            if(row.cls>=4&&!curriculumUnitFits(unit,row,tutorTaught(row)?tutorCause(position,row):null))return null;
            return unit.match(position,row);
          });
          if(evidence===undefined){legal=false;break;}
          if (evidence) recommendations.set(unit.id,{unit,evidence,game,ply:ply+1,...(unit.personal?{mateReview:mateReviews.get(ply+1)}:{stage})});
        }
      }
      if (!legal||candidates.every(unit=>recommendations.has(unit.id))) break;
    }
    if (recommendations.size===pending.length) break;
  }
  const puzzleData=puzzleProgress(),attempts=[...puzzleResultList(puzzleData)].map(([,result])=>result);
  const puzzleDue=attempts.some(a=>Number.isSafeInteger(a.due)&&a.due>0&&reviewDue(a.due,now))&&duePuzzles(true,now).length>0;
  const usePuzzles=attempts.length>=6&&Number.isFinite(puzzleData.rating);
  const useBot=localOnly&&RT.n>=5&&Number.isFinite(RT.me);
  const level=usePuzzles?puzzleTier(puzzleData.rating):useBot?puzzleTier(RT.me):"beginner";
  const source=usePuzzles?"Rating local de puzzles":useBot?"Rating local do bot adaptativo":"Nível inicial enquanto a amostra cresce";
  const squareApplications=trainingSquareApplications(reviewed);
  // Games the tutor could not use yet: waiting for the analysis, or imported without saying which side was the player's.
  const waiting=localOnly&&!reviewed.length?H.filter(trainingGameEligible).length:0;
  const sideless=localOnly&&!reviewed.length&&!waiting?H.filter(game=>game.variant==="pgn"&&game.mv?.length&&!historyColor(game)).length:0;
  const answers=diagnosticAnswers();
  const diagnosticReview=diagnosticLessonReview(answers);
  const application=pendingCurriculumApplication(recommendations,diagnosticReview,now);
  return {level,source,puzzleDue,count:reviewed.length,waiting,sideless,recommendations,
    squareApplications,answers,diagnosticReview,application,paths:tutorPaths(reviewed,now),guideDue:guideDueList(now),timeEvidence:diagnosticTimeEvidence(reviewed),...diagnosticGameEvidence(reviewed,answers,squareApplications)};
}

async function confirmTrainingTime(time){
  if(!["10","20","40"].includes(time.value))return false;
  if(!await playerStudy.configure(time))return false;
  const confirm=$("#trainingTimeConfirm");
  if(confirm){if(document.activeElement===confirm)time.focus({preventScroll:true});confirm.remove();}
  return true;
}
// Percurso e Plano de hoje escolhem a mesma atividade. Tempo e idioma
// alteram a apresentação, sem selecionar um segundo caminho de estudo.
function trainingFocus(data,dueUnits,library,opening){
  const {priority,answers,timeEvidence,diagnosticReview,application,observation}=data;
  const topic=label=>uiText("revisão de {theme}",{theme:uiText(label).toLocaleLowerCase(uiLanguage)});
  // A study that is two days late goes first; otherwise the repeated mistake that costs most does.
  const guide=data.guideDue?.[0], path=data.paths?.active.length?tutorPathFocus(data.paths):null, late=Math.min(dueUnits[0]?.due??Infinity,guide?.due??Infinity)<Date.now()-2*DAY;
  // The mate the diagnosis points at is the same mistake: it is retried on the board of the game.
  if(path&&!late&&!(priority&&data.paths.active[0].id==="mate-one-missed"))return path;
  if(priority){
    const direct=tutorPriorityPracticeEligible(priority);
    return {kind:"priority",title:uiText(priority.label),reason:diagnosticDecisionReason(priority),activity:topic(priority.label),
      action:direct?"Refazer posição":"Rever a oportunidade na partida",source:direct,
      start:()=>direct?openTutorPriorityPractice(priority):openTrainingEvidence(priority)};
  }
  if(answers.length>0&&answers.length<DIAGNOSTIC_TASKS.length&&curriculumProgress(PATH_RECORD).rules!==true){
    return {kind:"diagnostic",title:uiText("Continuar diagnóstico"),action:"Continuar diagnóstico",
      reason:uiText("{count} de {total} posições respondidas ou puladas.",{count:answers.length,total:DIAGNOSTIC_TASKS.length}),
      start:()=>contextualDirectActivity(()=>{openLearn("training");openDiagnosticProgress();})};
  }
  const timed=timeEvidence.repeat;
  if(timed){
    const reason=uiText("Calcule sem relógio e compare a sua decisão com a da partida.");
    return {kind:"clock",title:uiText("Uso do relógio no diagnóstico"),reason,action:"Recalcular sem relógio",
      activity:uiText("recalcular uma decisão tomada com pouco tempo"),start:()=>openTutorHistoryExercise(timed.game,timed.ply,reason)};
  }
  const due=dueUnits[0];
  if(due){
    const title=lessonText(due.lesson.title);
    return {kind:"recall",title,action:"Fazer revisão",activity:uiText("Revisar {lesson}",{lesson:title}),
      reason:uiText("Esta lição tem uma revisão disponível. Resolva a posição antes de consultar a explicação."),
      start:()=>openCurriculumRecall(due.id)};
  }
  if(guide)return {kind:"guide-review",title:tutorRefTitle([guide.kind,guide.id]),action:"Fazer revisão",activity:tutorRefTitle([guide.kind,guide.id]),
    reason:uiText("Está na hora de rever “{title}”.",{title:tutorRefTitle([guide.kind,guide.id])}),start:()=>openTutorRef([guide.kind,guide.id])};
  if(diagnosticReview){
    const transfer=diagnosticReview.stage==="transfer",title=diagnosticReview.title;
    return {kind:"diagnostic-review",title,reason:diagnosticLessonReason(diagnosticReview),
      action:transfer?"Aplicar em outra posição":"Rever posição do diagnóstico",
      activity:uiText(transfer?"aplicação em outra posição: {lesson}":"revisão do diagnóstico: {lesson}",{lesson:title}),
      start:()=>openDiagnosticLessonReview(diagnosticReview)};
  }
  const game=data.recommendations.values().next().value;
  if(game){
    const title=lessonText(CURRICULUM_LESSONS[game.unit.id].title),action=curriculumRecommendationAction(game);
    return {kind:"recommendation",title,action,reason:curriculumRecommendationReason(game),
      activity:uiText("{action}: {lesson}",{action:uiText(action),lesson:title}),start:()=>openCurriculumRecommendation(game)};
  }
  if(application)return {kind:"application",title:application.title,action:"Aplicar em outra posição",reason:curriculumApplicationReason(),
    activity:uiText("aplicação em outra posição: {lesson}",{lesson:application.title}),start:()=>openCurriculumApplication(application)};
  if(diagnosticCanCheck(observation))return {kind:"probe",title:uiText("Verificar em outra posição"),action:"Verificar em outra posição",
    activity:uiText("verificar {topic} em outra posição",{topic:uiText(observation.label).toLocaleLowerCase(uiLanguage)}),
    reason:diagnosticDecisionReason(observation),start:()=>openDiagnosticCheck(observation)};
  if(library)return {kind:"library",title:libraryName(library),reason:uiText("Revisão da Biblioteca"),action:"Revisar partida comentada",
    start:()=>openTrainingLibrary(library,true)};
  if(data.puzzleDue)return {kind:"puzzle-review",title:uiText("Revisão de puzzles"),action:"Revisar puzzles",
    reason:uiText("Já é hora de rever uma posição. Tente resolver o puzzle antes de pedir uma dica."),start:openTrainingPuzzleReview};
  if(opening)return {kind:"opening-review",title:opening.title,action:"Revisar abertura",
    reason:uiText("Reveja a linha “{line}”. Quando quiser jogar de memória, escolha Prova.",{line:opening.name}),
    start:()=>openTrainingOpening(opening)};
  return null;
}

function trainingOpeningReview(now=Date.now()){
  let personal=null;
  for(const group of repertoireItems())for(const line of group.lines){
    const key=group.id+":"+line.id,progress=openingProgress(key);
    if(!progress.pv||Number.isFinite(progress.due)&&!reviewDue(progress.due,now)||personal&&personal.due<=(progress.due||0))continue;
    personal={key,group,line,due:progress.due||0,title:group.title,name:line.title};
  }
  const next=dueLessons(now)[0];
  if(!next||personal&&personal.due<=(next.p.due||0))return personal;
  const opening=OP[next.k];
  return {key:opening.id+":"+(next.li<0?"base":next.li),opening,index:next.li,
    title:openingPassage(opening.nome).text,name:openingPassage(next.v.n).text};
}

function openTrainingOpening(review){
  const current=trainingOpeningReview();
  if(!current||current.key!==review.key){renderLearnMenu();return;}
  // Review opens the study board. Only the explicit exam control starts a game.
  contextualDirectActivity(()=>{
    if(current.group)launchRepertoire(current.group,current.line);
    else{
      openLearn("openings");
      CO=current.opening;openingVariantMatches=null;
      openLine(current.index);
    }
    if(openingLessonActive())focusTrainingOpening();
  });
}
function focusTrainingOpening(){
  const title=$("#reviewFocusTitle");
  title.tabIndex=-1;
  title.focus({preventScroll:true});
}

function openTrainingLibrary(game,review=false){
  const origin=learnSection;
  contextualDirectActivity(()=>{openLearn("masters");openMaster(game,review,origin);});
}

// What the plan opens with: what the tutor asks for, then the next step of the course path (course-path.js).
// Without any evidence yet, the start is the short diagnosis.
function tutorPrimaryStep(evidence,focus,path=coursePath(evidence.level)){
  if(focus)return focus;
  const step=pathStep(path);
  if(evidence.waiting){
    const on=autoAnalysis.state().enabled, reason=uiText(evidence.waiting===1?"Você tem 1 partida sem análise.":"Você tem {count} partidas sem análise.",{count:evidence.waiting});
    return on?{kind:"reading",title:uiText("O tutor está lendo suas partidas"),action:step?"Seguir o percurso enquanto isso":"Resolver puzzles enquanto isso",reason:reason+" "+uiText("Ele lê sozinho quando você não está jogando, e o plano muda com o que encontrar."),
      start:step?.start??(()=>contextualDirectActivity(()=>{openLearn("puzzles");pickPuzzle(evidence.level,"all");}))}:
      {kind:"reading",title:uiText("Deixe o tutor ler suas partidas"),action:"Analisar minhas partidas",reason:reason+" "+uiText("A análise automática está desligada. Sem ela, o tutor não sabe o que ensinar."),
      start:()=>{prefs.autoAnalysis="on";savePrefs();autoAnalysis.start(0);openLearn("training");}};
  }
  if(evidence.sideless&&!path.begun)return {kind:"side",title:uiText("Diga de que lado você jogou"),action:"Abrir minhas partidas",reason:uiText("As partidas que você trouxe não dizem se você era Brancas ou Pretas. Abra uma e escolha o seu lado."),
    start:()=>selectTab("hist")};
  if(!evidence.answers.length&&!evidence.count&&!path.begun)return {kind:"start",title:uiText("Descubra por onde começar"),action:"Começar diagnóstico",
    reason:uiText("São seis posições curtas. Jogar uma partida também ajuda: o tutor analisa sozinho."),start:()=>openDiagnosticProgress()};
  // Before the first games are read, the diagnosis is what the tutor knows: the plan starts where it says.
  const from=diagnosticStartPoint(evidence.answers);
  const doubt=from.complete&&!evidence.count?evidence.answers.findIndex((answer,index)=>answer!=="found"&&!(DIAGNOSTIC_TASKS[index].lesson&&lessonStudied(DIAGNOSTIC_TASKS[index].lesson))):-1;
  // A doubt about the rules starts at the first chapters, not at a single lesson.
  if(doubt>=0&&DIAGNOSTIC_TASKS[doubt].area==="Regras"&&step)return pathStep(path,uiText("No diagnóstico, as regras ainda deixaram dúvida."));
  if(doubt>=0){
    const task=DIAGNOSTIC_TASKS[doubt], area=uiText(task.area), lesson=Boolean(task.lesson&&CURRICULUM_LESSONS[task.lesson]);
    return {kind:"diagnosis",title:uiText("Comece por {area}",{area:area.toLocaleLowerCase(uiLanguage)}),action:lesson?"Abrir a aula":"Rever respostas",
      reason:uiText("No diagnóstico, foi aqui que apareceu a primeira dúvida. Jogue uma partida quando quiser: o tutor lê e ajusta o plano."),
      start:()=>contextualDirectActivity(()=>{if(lesson){openLearn("curriculum");openCurriculumStage(task.lesson,"example");}else{openLearn("training");openDiagnosticProgress();}})};
  }
  if(step)return step;
  return {kind:"free",title:uiText("Treinar no seu nível"),action:"Treinar puzzles",reason:uiText("Nada se repetiu nas suas partidas. Puzzles do seu nível mantêm o olho treinado."),
    start:()=>contextualDirectActivity(()=>{openLearn("puzzles");pickPuzzle(evidence.level,"all");})};
}
// The sections below the next step stay as the player left them while the app is open.
const tutorOpenSections=new Set();
let tutorTabOpen={};
function tutorSection(menu,id,title,detail){
  const section=document.createElement("details");
  section.className="settings-card tutor-section";section.id=id;section.open=tutorOpenSections.has(id);
  section.innerHTML='<summary><div><h2>'+uiText(title)+'</h2>'+(detail?'<span>'+escapeHTML(detail)+'</span>':"")+'</div></summary><div class="tutor-section-body"></div>';
  section.ontoggle=()=>{if(section.open)tutorOpenSections.add(id);else tutorOpenSections.delete(id);};
  menu.append(section);
  return section.lastElementChild;
}

function renderTraining(menu,games) {
  const authority=playerStudy.capture();
  const evidence=trainingEvidence(games);
  const {level,source,count,recommendations,squareApplications,answers,priority,observation,timeEvidence}=evidence;
  const outer=menu;
  outer.insertAdjacentHTML("beforeend",'<div class="readingpage tutorpage"><header class="learnhead tutor-head"><div><div class="eyebrow">'+uiText("Tutor")+'</div><h1>'+uiText("Meu plano")+'</h1></div></header><div class="tabs tutor-tabs" role="group" aria-label="'+uiText("Seções")+'">'+
    [["plan","Plano"],["evidence","Por quê"],["competence","Habilidades"]].map(([id,label])=>'<button type="button" data-tutor-tab="'+id+'" aria-pressed="'+(id==="plan")+'">'+uiText(label)+'</button>').join("")+
    '</div><div id="tutorPlanPanel" class="tutor-panel"></div><div id="tutorEvidencePanel" class="tutor-panel" hidden></div><div id="tutorCompetencePanel" class="tutor-panel" hidden></div></div>');
  const page=outer.querySelector(".tutorpage"), heading=page.querySelector(".tutor-head"), back=outer.querySelector("#learnHome");
  learnBackIcon(back);heading.prepend(back);
  menu=page.querySelector("#tutorPlanPanel");
  const panels={plan:menu,evidence:page.querySelector("#tutorEvidencePanel"),competence:page.querySelector("#tutorCompetencePanel")};
  // When the analysis of a game ends, the page is drawn again: the player stays on the tab they were reading.
  const activate=id=>{
    tutorTabOpen={visit:TK,id};
    for (const [key,panel] of Object.entries(panels)) panel.hidden=key!==id;
    page.querySelectorAll("[data-tutor-tab]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.tutorTab===id)));
  };
  page.querySelectorAll("[data-tutor-tab]").forEach(button=>button.onclick=()=>activate(button.dataset.tutorTab));
  if (tutorTabOpen.visit===TK) activate(tutorTabOpen.id);
  const top=evidence.paths.active[0], opens=Boolean(top?.id.startsWith("opening"));
  const tacticsTheme=evidence.paths.active.find(item=>item.path.puzzles)?.path.puzzles||"all";
  const opening=trainingOpeningReview();
  const dueUnits=curriculumReviewDue(),dueLibrary=dueLibraryGames()[0];
  const selected=trainingFocus(evidence,dueUnits,dueLibrary,opening);
  // Tactics and opening reviews already have their own time slots.
  const focus=["puzzle-review","opening-review"].includes(selected?.kind)?null:selected;
  const library=focus?.kind==="library"?null:dueLibrary;
  const lesson=opening?.group?uiText("revisão do repertório {title}",{title:opening.title}):
    opening?uiText("revisão de abertura")+" · "+opening.title:
    uiText(library?"revisão da Biblioteca":opens?"estudo de abertura":"prática de final");
  const tier=PUZZLE_LEVELS.find(([id])=>id===level)[1];
  const step=tutorPrimaryStep(evidence,selected);
  if(diagnosticAnswersOpen){diagnosticAnswersOpen=false;diagnosticEnded=TK;}
  menu.insertAdjacentHTML("beforeend",'<section class="startband tutor-plan-card" id="tutorNext"><div class="eyebrow">'+uiText("Seu próximo passo")+'</div><h2>'+escapeHTML(step.title)+'</h2><p id="tutorNextReason">'+escapeHTML(step.reason??"")+
    '</p><button type="button" class="primary" id="tutorNextStart">'+escapeHTML(uiText(step.action))+'</button>'+(step.source?'<button type="button" class="quiet" id="trainingPrioritySource">'+uiText("Ver lance de origem")+'</button>':diagnosticEnded===TK?'<button type="button" class="quiet" id="tutorDiagnosticAnswers">'+uiText("Rever respostas")+'</button>':"")+'</section>'+autoAnalysis.line());
  if($("#tutorDiagnosticAnswers"))$("#tutorDiagnosticAnswers").onclick=()=>{if(playerStudy.personalCurrent(authority)){diagnosticAnswersOpen=true;openDiagnosticProgress();}};
  $("#tutorNextStart").onclick=event=>{if(playerStudy.personalCurrent(authority))step.start(event.currentTarget,authority);};
  if($("#trainingPrioritySource"))$("#trainingPrioritySource").onclick=()=>{if(playerStudy.personalCurrent(authority))openTrainingEvidence(priority);};
  renderTutorPaths(menu,evidence.paths);
  const today=tutorSection(menu,"tutorToday","Plano de hoje",uiText("{count} minutos",{count:prefs.trainingMinutes}));
  today.innerHTML='<label for="trainingMinutes"><span>'+uiText("Tempo disponível")+'</span><select id="trainingMinutes" aria-label="'+uiText("Tempo disponível")+'">'+[10,20,40].map(minutes=>
      '<option value="'+minutes+'">'+uiText("{count} minutos",{count:minutes})+'</option>').join("")+
    '</select></label>'+(prefs.trainingConfigured!=="yes"?'<button type="button" class="quiet" id="trainingTimeConfirm" aria-label="'+escapeHTML(uiText("Salvar")+" · "+uiText("Tempo disponível"))+'">'+uiText("Salvar")+'</button>':"")+'<div id="trainingDetails"></div><p>'+uiText(source)+' · '+uiText(tier)+'. '+
      uiText(count===1?"1 partida recente analisada.":"{count} partidas recentes analisadas.",{count})+'</p>';
  // Everything else stays one tap away, below the next step.
  menu=tutorSection(menu,"tutorMore","Mais do tutor",uiText("Diagnóstico, revisões e semana"));
  menu.insertAdjacentHTML("beforeend",'<section class="settings-card" id="tutorWeek"><h2>'+uiText("Sua semana")+'</h2>'+tutorWeek(games).map(text=>'<p>'+escapeHTML(text)+'</p>').join("")+'</section>');
  renderDiagnostic(menu,answers,priority,observation);
  const time=$("#trainingMinutes");
  time.value=prefs.trainingMinutes;
  playerStudy.bindPlan(time);
  const update=()=>{
    const total=Number(time.value);
    const tactics=Math.round(total*(focus ? .35 : level==="beginner" ? .5 : .4)), review=Math.round(total*(focus ? .45 : .3));
    const freeReview=focus?null:libraryGames().find(game=>libraryLesson(game));
    const reviewActivity=focus?.activity??focus?.title??uiText(freeReview?"estudo livre de uma partida comentada":"prática de final");
    const reasonId=["recall","recommendation","application"].includes(focus?.kind)?"trainingCurriculumReason":
      ["diagnostic","diagnostic-review"].includes(focus?.kind)?"trainingDiagnosticReason":null;
    $("#trainingDetails").innerHTML='<ol><li>'+uiText(evidence.puzzleDue?"{count} min de revisão de puzzles":"{count} min de puzzles",{count:tactics})+
      (evidence.puzzleDue||tacticsTheme==="all"?"":" · "+uiText(PUZZLE_THEMES[tacticsTheme][0]))+'.</li><li>'+
      escapeHTML(uiText("{count} min · {activity}",{count:review,activity:reviewActivity}))+'</li><li>'+
      escapeHTML(uiText("{count} min de {activity}",{count:total-tactics-review,activity:lesson}))+'.</li></ol>'+
      (reasonId?'<p id="'+reasonId+'">'+escapeHTML(focus.reason)+'</p>':"")+
      '<div class="row"><button class="primary" id="trainingPuzzles">'+uiText(evidence.puzzleDue?"Revisar puzzles":"Treinar puzzles")+'</button>'+
      '<button id="trainingHistory">'+uiText(focus?.action??(freeReview?"Estudar partida comentada":"Treinar finais"))+'</button>'+
      '<button id="trainingFinals">'+uiText(opening?"Revisar abertura":library?"Revisar partida comentada":
      opens?"Estudar aberturas":"Treinar finais")+'</button></div>';
    $("#trainingPuzzles").onclick=()=>{
      if(!playerStudy.personalCurrent(authority))return;
      if(evidence.puzzleDue)return openTrainingPuzzleReview();
      contextualDirectActivity(()=>{openLearn("puzzles");pickPuzzle(level,tacticsTheme);});
    };
    $("#trainingHistory").onclick=event=>{
      if(!playerStudy.personalCurrent(authority))return;
      if(focus)return focus.start(event.currentTarget,authority);
      if(freeReview)openTrainingLibrary(freeReview);
      else openLearn("endings");
    };
    $("#trainingFinals").onclick=()=>{
      if(!playerStudy.personalCurrent(authority))return;
      if (opening) openTrainingOpening(opening);
      else if (library) openTrainingLibrary(library,true);
      else openLearn(opens?"openings":"endings");
    };
  };
  time.onchange=async()=>{if(await confirmTrainingTime(time)&&time.isConnected)update();};
  if($("#trainingTimeConfirm"))$("#trainingTimeConfirm").onclick=()=>time.onchange();
  update();
  renderDiagnosticTime(menu,timeEvidence);
  renderNotebookQuestions(menu);
  if (dueUnits.length) {
    menu.insertAdjacentHTML("beforeend",'<section class="settings-card"><h2>'+uiText("Revisão disponível.")+
      '</h2>'+dueUnits.map(({id,lesson})=>'<p><button data-training-lesson="'+id+'">'+uiText("Revisar {lesson}",{
        lesson:escapeHTML(lessonText(lesson.title))
      })+'</button></p>').join("")+'</section>');
    menu.lastElementChild.querySelectorAll("[data-training-lesson]").forEach(button=>{
      button.onclick=()=>{if(playerStudy.personalCurrent(authority))openCurriculumRecall(button.dataset.trainingLesson);};
    });
  }
  for (const item of recommendations.values()) {
    const {unit}=item;
    menu.insertAdjacentHTML("beforeend",'<section class="settings-card"><h2>'+escapeHTML(lessonText(CURRICULUM_LESSONS[unit.id].title))+
      '</h2><p>'+escapeHTML(curriculumRecommendationReason(item))+
      '</p><button id="training'+unit.suffix+'">'+uiText(curriculumRecommendationAction(item))+'</button></section>');
    menu.lastElementChild.querySelector("button").onclick=()=>{if(playerStudy.personalCurrent(authority))openCurriculumRecommendation(item);};
  }
  renderSquareApplications(menu,squareApplications);
  menu.insertAdjacentHTML("beforeend",trainingHistory());
  menu.lastElementChild.id="tutorTrainingHistory";
  renderTutorEvidence(panels.evidence,evidence,step);
  renderTutorCompetences(panels.competence,games);
  contentReportAction(panels.plan.querySelector(".tutor-plan-card"),()=>tab==="aprender"&&learnSection==="training"&&panels.plan.isConnected&&!panels.plan.hidden?crIncomplete("tutor","plan-guidance"):null);
  contentReportAction(panels.evidence.querySelector(".tutor-reason"),()=>tab==="aprender"&&learnSection==="training"&&panels.evidence.isConnected?crIncomplete("tutor","evidence-explanation"):null);
  contentReportAction(panels.competence.querySelector(".tutor-reason"),()=>tab==="aprender"&&learnSection==="training"&&panels.competence.isConnected?crIncomplete("tutor","competence-guidance"):null);
  outer.insertBefore(quickConventional,page);
}

/* tutorPlan()/tutorWhy() from proposta2.js. These panels show actual current
   evidence, not the prototype's fictional change log or mastery scores. */
function renderTutorEvidence(panel,{count,priority,observation,recommendations,answers,timeEvidence,diagnosticReview,application,paths},step=null) {
  const authority=playerStudy.capture();
  panel.innerHTML='<section class="tutor-reason"><div class="eyebrow">'+uiText("Guardado neste aparelho")+'</div><h2>'+uiText("Por que esta sugestão?")+'</h2><p>'+uiText(count===1?"1 partida recente analisada.":"{count} partidas recentes analisadas.",{count})+' '+uiText("{count} de {total} posições respondidas ou puladas.",{count:answers.length,total:DIAGNOSTIC_TASKS.length})+'</p><p class="insight">'+uiText(playerStudy.available()?"O tutor usa as partidas e os exercícios guardados neste aparelho.":"Avaliações provisórias não confirmam uma dificuldade. Prática registrada não equivale a domínio.")+'</p></section>';
  for (const {title,facts} of paths.active.slice(0,3)) panel.insertAdjacentHTML("beforeend",'<section class="tutor-event"><div><strong>'+escapeHTML(title)+'</strong>'+facts.map(fact=>'<p>'+escapeHTML(fact)+'</p>').join("")+'</div></section>');
  const items=[];
  if (priority) items.push({item:priority,title:uiText(priority.label),label:"Prioridade do plano",reason:diagnosticDecisionReason(priority)});
  if (observation) items.push({item:observation,title:uiText(observation.label),
    label:observation.reviewUnconfirmed?"Registro de partida":observation.deferred?"Revisão programada":"Hipótese a verificar",
    reason:observation.deferred&&!observation.reviewUnconfirmed?curriculumReviewStatus({due:observation.reviewDue}):diagnosticDecisionReason(observation)});
  for (const item of recommendations.values()) items.push({item,title:lessonText(CURRICULUM_LESSONS[item.unit.id].title),label:"Recomendação de estudo",reason:curriculumRecommendationReason(item)});
  if (timeEvidence.example) items.push({item:timeEvidence.example,title:uiText("Uso do relógio no diagnóstico"),label:"Registro de partida"});
  for (const [index,{item,title,label,reason}] of items.entries()) {
    const {game,ply}=item;
    const info="tutorSourceInfo"+index;
    panel.insertAdjacentHTML("beforeend",'<article class="tutor-event"><div id="'+info+'"><span class="eyebrow">'+uiText(label)+'</span><strong>'+escapeHTML(title)+'</strong><p>'+escapeHTML(recordMoveNumber(game,ply-1)+localizedNotation(game.mv[ply-1]))+'</p>'+(reason?'<p>'+escapeHTML(reason)+'</p>':'')+'</div><button type="button" id="tutorSourceAction'+index+'" aria-describedby="'+info+'">'+uiText("Ver lance de origem")+'</button></article>');
    if(item.reviewUnconfirmed)panel.lastElementChild.id="tutorPendingReview";
    if(item.mateReview?.unconfirmed)panel.lastElementChild.id="tutorPendingCalculation";
    panel.lastElementChild.querySelector("button").onclick=()=>{if(playerStudy.personalCurrent(authority))openTrainingEvidence(item);};
  }
  if(diagnosticReview){
    panel.insertAdjacentHTML("beforeend",'<article class="tutor-event"><div><span class="eyebrow">'+uiText("Recomendação de estudo")+'</span><strong>'+escapeHTML(diagnosticReview.title)+'</strong><p>'+escapeHTML(diagnosticLessonReason(diagnosticReview))+'</p></div><button type="button" id="tutorDiagnosticReview">'+uiText(diagnosticReview.stage==="transfer"?"Aplicar em outra posição":"Rever posição do diagnóstico")+'</button></article>');
    panel.lastElementChild.querySelector("button").onclick=()=>{if(playerStudy.personalCurrent(authority))openDiagnosticLessonReview(diagnosticReview);};
  }
  if(application){
    panel.insertAdjacentHTML("beforeend",'<article class="tutor-event"><div><span class="eyebrow">'+uiText("Prática registrada")+'</span><strong>'+escapeHTML(application.title)+'</strong><p>'+escapeHTML(curriculumApplicationReason())+'</p></div><button type="button" id="tutorPendingApplication">'+uiText("Aplicar em outra posição")+'</button></article>');
    panel.lastElementChild.querySelector("button").onclick=()=>{if(playerStudy.personalCurrent(authority))openCurriculumApplication(application);};
  }
  renderTutorPathEvidence(panel,paths);
  if (!items.length&&!diagnosticReview&&!application&&!paths.active.length&&!paths.watch.length) panel.insertAdjacentHTML("beforeend",'<p class="small">'+escapeHTML(step?.kind==="path-step"?uiText("A sugestão segue a ordem do percurso: {title}. Quando um erro se repetir nas suas partidas, ele passa na frente.",{title:step.title}):uiText("Ainda não há evidências suficientes para recomendar uma mudança específica no plano."))+'</p>');
  const link=document.createElement("button");link.type="button";link.className="task tutor-reference";link.id="tutorEvidenceHistory";link.innerHTML='<span class="taskicon">'+learnIcon("history")+'</span><span class="tasktext"><strong>'+uiText("Ver histórico")+'</strong></span>'+learnIcon("chevron",true);link.onclick=()=>selectTab("hist");panel.append(link);
}

function renderTutorCompetences(panel,games) {
  const own=tutorOwnGames(), known=own.length?own:games, skills=tutorSkills(known), strong=skills.filter(({state})=>state==="strong"), changes=tutorEvolution(known);
  const studied=lessonOrder().filter(id=>lessonStudied(id)).length;
  panel.innerHTML='<section class="tutor-reason"><div class="eyebrow">'+uiText("O que as suas partidas mostram")+'</div><h2>'+uiText("Suas habilidades")+'</h2><p>'+
    (strong.length?uiText("Pontos fortes: {list}.",{list:strong.map(({name})=>uiText(name).toLocaleLowerCase(uiLanguage)).join(", ")}):uiText("O tutor conta erros nas partidas analisadas. Não é nota nem rating."))+'</p></section>'+
    skills.map(skill=>'<article class="tutor-event tutor-skill" data-skill="'+skill.id+'" data-state="'+skill.state+'"><div><strong>'+uiText(skill.name)+' · '+uiText(SKILL_STATE[skill.state])+'</strong><p>'+uiText(skill.detail)+'</p><p>'+escapeHTML(tutorSkillText(skill))+'</p></div></article>').join("")+
    (changes.length?'<div class="sectionhead"><h2>'+uiText("Antes e depois de estudar")+'</h2></div>'+changes.map(change=>'<article class="tutor-event" data-change="'+change.state+'"><div><strong>'+escapeHTML(change.title)+'</strong><p>'+escapeHTML(tutorEvolutionText(change))+'</p></div></article>').join(""):"")+
    learnTask("learn","Ver as aulas","Abrir a lista de aulas","","lessons");
  const lessons=panel.lastElementChild;
  lessons.querySelector(".tasktext > span").textContent=uiText("{count} de {total} estudadas",{count:studied,total:lessonOrder().length});
  lessons.onclick=()=>openLearn("curriculum");
}

let statsPeriod="all";
const STATS_PERIODS={all:"Todo o histórico","30":"Últimos 30 dias","90":"Últimos 90 dias"};

function matchDate(game) {
  if (Number.isFinite(game.playedAt)&&game.playedAt>0) return game.playedAt;
  if (game.variant==="pgn") return null;
  const parts=String(game.d||"").match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:,? (\d{1,2}):(\d{2}))?$/);
  if (!parts) return null;
  const day=Number(parts[1]), month=Number(parts[2])-1, year=Number(parts[3])+(parts[3].length===2?2000:0);
  const date=new Date(year,month,day,Number(parts[4]||0),Number(parts[5]||0));
  return date.getFullYear()===year&&date.getMonth()===month&&date.getDate()===day?date.getTime():null;
}

function statsMatch(game) {
  const color=historyColor(game);
  if (!["w","b"].includes(color)||["prova","diagnostic"].includes(game.variant)||game.coached) return null;
  const winner=game.r==="Brancas venceram"?"w":game.r==="Pretas venceram"?"b":null;
  const result=winner?(winner===color?0:2):game.r==="Empate"?1:
    game.r==="Abandono"&&game.m==="bot"?2:null;
  if (result===null) return null;
  return {game,color,result,date:matchDate(game)};
}

function statsTally(matches) {
  const result=[0,0,0];
  for (const match of matches) result[match.result]++;
  return result;
}

function statsGroup(matches, key) {
  const groups=new Map();
  for (const match of matches) {
    const label=key(match);
    if (!label) continue;
    if (!groups.has(label)) groups.set(label,[0,0,0]);
    groups.get(label)[match.result]++;
  }
  return [...groups].sort((a,b)=>b[1].reduce((n,count)=>n+count,0)-a[1].reduce((n,count)=>n+count,0)).slice(0,12);
}

function statTable(title, rows, note="") {
  if (!rows.length) return "";
  const labels=["Vitórias","Empates","Derrotas"];
  return '<details class="stats-breakdown"><summary>'+uiText(title)+'</summary><table class="sm stats-table" role="table" aria-label="'+uiText(title)+'"><thead role="rowgroup"><tr role="row">'+
    ["Grupo",...labels].map(label=>'<th role="columnheader" scope="col">'+uiText(label)+'</th>').join("")+'</tr></thead><tbody role="rowgroup">'+
    rows.map(([name,counts])=>'<tr role="row"><th role="rowheader" scope="row">'+escapeHTML(name)+'</th>'+
      counts.map((count,index)=>'<td role="cell"><span class="stats-cell-label" aria-hidden="true">'+uiText(labels[index])+'</span><strong>'+count+'</strong></td>').join("")+'</tr>').join("")+'</tbody></table>'+
    (note?'<p>'+uiText(note)+'</p>':"")+'</details>';
}

// Only fixed bots record their strength with the game. The level is the app's
// nominal label, so it is never presented as a calibrated human rating.
function statsBotLevels(matches) {
  const tiers=new Map();
  matches=matches.filter(({game})=>!game.coached);
  for (const level of BOT_LEVELS) {
    if (!tiers.has(level.tier)) tiers.set(level.tier,[]);
    tiers.get(level.tier).push(level.rating);
  }
  return [...tiers].flatMap(([tier,ratings])=>{
    const games=matches.filter(({game})=>game.variant==="fixed"&&ratings.includes(game.bot));
    return games.length?[[uiText(tier)+" · "+Math.min(...ratings)+"–"+Math.max(...ratings),statsTally(games)]]:[];
  });
}

// Time spent per move is not recorded. This reports only games ended by the clock.
function statsClock(matches) {
  const timed=matches.filter(({game})=>game.time&&game.time!=="Sem relógio");
  if (!timed.length) return "";
  const [wins,,losses]=statsTally(timed.filter(({game})=>game.finish?.reason==="Tempo esgotado"));
  return '<p data-clock-results>'+uiText("No relógio · derrotas por tempo: {losses} · vitórias por tempo: {wins} · partidas com relógio: {games}",
    {losses,wins,games:timed.length})+'</p>';
}

function statsTrend(values,dates=null) {
  const accuracy=Boolean(dates);
  const lo=accuracy?0:Math.min(...values),hi=accuracy?100:Math.max(...values);
  const points=values.map((value,index)=>(6+288*index/(values.length-1))+","+
    (hi===lo?40:68-(value-lo)*56/(hi-lo))).join(" ");
  const start=values[0],end=values.at(-1),unit=accuracy?"%":"";
  const label=uiText(accuracy?"Precisão por partida de {start}% a {end}%":"Rating adaptativo de {start} a {end}",{start,end});
  let detail="";
  if(accuracy){
    const format=new Intl.DateTimeFormat(uiLanguage,{year:"numeric",month:"short",day:"numeric"});
    detail='<details><summary>'+uiText("Ver precisão por data")+'</summary><ol>'+
      dates.map((date,i)=>'<li>'+escapeHTML(format.format(date))+' · <strong>'+values[i]+'%</strong></li>').join("")+
      '</ol></details>';
  }
  return '<div class="stats-rating"'+(accuracy?' data-accuracy-chart':'')+'><h3>'+uiText(accuracy?"Precisão por partida":"Rating adaptativo")+
    '</h3><div class="stats-rating-values"><span>'+uiText("Início")+' <strong>'+start+unit+'</strong></span><span>'+
    uiText(accuracy?"Mais recente":"Último rating")+' <strong>'+end+unit+'</strong></span></div>'+
    '<svg class="rating-chart" role="img" aria-label="'+escapeHTML(label)+'" viewBox="0 0 300 75"><polyline points="'+points+'"/></svg>'+
    (accuracy?'<p>'+uiText("Cada ponto representa uma partida com data, da mais antiga à mais recente. Até 60 partidas.")+'</p>'+detail:"")+'</div>';
}

function statsAccuracy(selected) {
  if(!analysesReady||!selected.length)return "";
  let games=0,moves=0,sum=0;
  const dated=[],points=new Map(),now=Date.now();
  for(const {game,color,date} of selected){
    if(!validAnalysis(game)||!Array.isArray(game.an))continue;
    const rated=ratedMoves(game,color),count=rated.length,played=accuracyOf(rated);
    if(!count)continue;
    games++;moves+=count;sum+=played*count;
    if(date!==null&&date<=now)dated.push({date,count,accuracy:Math.round(played)});
    for(const [point] of tutorPointsOf(game))points.set(point,(points.get(point)||0)+1);
  }
  const recurring=[...points].filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]);
  const recent=dated.sort((a,b)=>b.date-a.date).slice(0,60).reverse();
  const summary=games>=3&&moves>=20?
    uiText("Precisão média · {accuracy}% em {games} partidas analisadas.",{accuracy:Math.round(sum/moves),games}):
    uiText("Para mostrar a precisão, são necessários 20 lances classificados em pelo menos 3 partidas. Lances disponíveis no período · {moves}.",{moves});
  return '<p data-accuracy-status>'+summary+'</p>'+
    (recent.length>=3&&recent.reduce((n,g)=>n+g.count,0)>=20?statsTrend(recent.map(g=>g.accuracy),recent.map(g=>g.date)):"")+
    (recurring.length?'<details><summary>'+uiText("Erros recorrentes no período")+'</summary>'+recurring.map(([point,count])=>
      '<p>'+escapeHTML(tutorTitle(point))+' · '+uiText("{count} partidas",{count})+'</p>').join("")+'</details>':"");
}

// Fase da posição antes do lance: abertura até o 8º lance (o mesmo corte dos temas de erro);
// final com até seis damas, torres, bispos e cavalos no tabuleiro. Nada é gravado.
const PHASE_GAMES=60, gamePhases=new WeakMap();
function plyPhases(game) {
  let cached=gamePhases.get(game);
  if(cached)return cached;
  cached=[];
  try{
    const chess=recordStart(game.initialFen),fields=chess.fen().split(" ");
    let pieces=(fields[0].match(/[qrbn]/gi)||[]).length,number=Number(fields[5]);
    for(const san of game.mv){
      const turn=chess.turn(),phase=number<=8?0:pieces<=6?2:1,move=recordMove(chess,san);
      cached.push(phase);
      if(!move)break;
      if(move.captured&&move.captured!=="p")pieces--;
      if(move.promotion)pieces++;
      if(turn==="b")number++;
    }
  }catch(_){}
  gamePhases.set(game,cached);
  return cached;
}
function statsPhases(selected) {
  if(!analysesReady)return "";
  const analyzed=selected.filter(({game})=>validAnalysis(game)&&Array.isArray(game.an))
    .sort((a,b)=>(b.date||0)-(a.date||0)).slice(0,PHASE_GAMES);
  const phases=[["Abertura",[]],["Meio-jogo",[]],["Finais",[]]];
  for(const {game,color} of analyzed){
    const phase=plyPhases(game);
    for(const move of ratedMoves(game,color))if(phase[move[2]]!==undefined)phases[phase[move[2]]][1].push(move);
  }
  if(!phases.some(([,rated])=>rated.length))return "";
  return '<details data-phase-accuracy><summary>'+uiText("Precisão por fase")+'</summary>'+phases.map(([name,rated])=>[name,rated,rated.length]).map(([name,rated,moves])=>
    '<p>'+(moves>=20?uiText("{phase} · {accuracy}% em {moves} lances",{phase:uiText(name),accuracy:Math.round(accuracyOf(rated)),moves}):
      uiText("{phase} · amostra insuficiente: {moves}",{phase:uiText(name),moves}))+'</p>').join("")+
    '<p>'+uiText("Abertura até o 8º lance; final com até 6 damas, torres, bispos e cavalos. Considera as 60 partidas analisadas mais recentes do período.")+'</p></details>';
}

function statsSentence(wins,draws,losses,games) {
  const result=[[wins,"1 vitória","{count} vitórias"],[draws,"1 empate","{count} empates"],[losses,"1 derrota","{count} derrotas"]]
    .map(([count,one,many])=>uiText(count===1?one:many,{count})).join(" · ");
  return uiText(games===1?"{result} em 1 partida.":"{result} em {count} partidas.",{result,count:games});
}
function statsContent() {
  const matches=H.map(statsMatch).filter(Boolean), now=Date.now();
  const windowDays=Number(statsPeriod), cutoff=now-windowDays*DAY;
  const selected=windowDays?matches.filter(({date})=>date!==null&&date>=cutoff&&date<=now):matches;
  const previous=windowDays?matches.filter(({date})=>date!==null&&date<cutoff&&date>=cutoff-windowDays*DAY):[];
  const [wins,draws,losses]=statsTally(selected);
  const values=selected.map(({game})=>game.ratingAfter?.me).filter(Number.isFinite).slice(0,60).reverse();
  const chart=values.length>=2?statsTrend(values):"";
  const comparison=windowDays?
    '<p>'+uiText("Período anterior de {days} dias · {games} partidas",{days:windowDays,games:previous.length})+
      (selected.length>=5&&previous.length>=5?
        ' · '+uiText("vitórias {previous}% → {current}%",{
          previous:Math.round(statsTally(previous)[0]*100/previous.length),current:Math.round(wins*100/selected.length)
        }):"")+'</p>':"";
  const unknown=windowDays&&matches.filter(({date})=>date===null).length;
  const message=selected.length?
    statsSentence(wins,draws,losses,selected.length):
    uiText("Nenhuma partida concluída neste período para a sua cor.");
  const outcomes=selected.length?'<div class="stats-outcomes">'+[["Vitórias",wins,"wins"],["Empates",draws,"draws"],["Derrotas",losses,"losses"]].map(([label,count,kind])=>
    '<div class="stats-outcome '+kind+'"><span>'+uiText(label)+'</span><strong>'+count+'</strong></div>').join("")+'</div><div class="stats-resultbar" aria-hidden="true">'+[wins,draws,losses].map((count,index)=>'<span class="'+["wins","draws","losses"][index]+'" style="flex-grow:'+count+'"></span>').join("")+'</div>':"";
  return '<p>'+message+'</p>'+outcomes+comparison+
    (unknown?'<p>'+uiText("{count} partidas antigas sem data reconhecida aparecem em Todo o histórico.",{count:unknown})+'</p>':"")+
    chart+statsAccuracy(selected)+statsPhases(selected)+statsClock(selected)+
    statTable("Resultados por cor e ritmo",statsGroup(selected,({game,color})=>
      uiText(color==="w"?"Brancas":"Pretas")+" · "+(game.time?uiText(game.time):uiText("Ritmo não registrado"))))+
    statTable("Resultados por adversário",statsGroup(selected,({game,color})=>game.m==="bot"?
      (game.variant==="fixed"?game.opponent||uiText("Bot fixo"):botOpponent(game)):game.players?.[color==="w"?1:0]||uiText("Jogo local")))+
    statTable("Resultados por nível do bot",statsBotLevels(selected),"Níveis nominais dos bots fixos, sem equivalência com rating humano. Partidas contra outros adversários não entram.")+
    statTable("Resultados por abertura",statsGroup(selected,({game,color})=>Array.isArray(game.eco)?
      game.eco.join(" · ")+" · "+uiText(color==="w"?"Brancas":"Pretas"):null));
}

function localStats(prefix="stats") {
  return '<section class="settings-card local-evolution" lang="'+uiLanguage+'"><h2>'+uiText("Evolução local")+'</h2>'+
    '<label for="'+prefix+'Period"><span>'+uiText("Período")+'</span><select id="'+prefix+'Period" aria-label="'+uiText("Período")+'">'+Object.entries(STATS_PERIODS).map(([value,label])=>
      '<option value="'+value+'"'+(statsPeriod===value?' selected':'')+'>'+uiText(label)+'</option>').join("")+
    '</select></label><div id="'+prefix+'Content">'+statsContent()+'</div>'+
    '<p>'+uiText("Puzzles")+' · '+puzzleStats(progressData)+'</p></section>';
}

function bindStats(prefix="stats") {
  $("#"+prefix+"Period").onchange=event=>{
    statsPeriod=event.target.value;
    $("#"+prefix+"Content").innerHTML=statsContent();
  };
}
