/* SPDX-License-Identifier: AGPL-3.0-only */
// Following the student: after a game, by skill, before and after studying, and over the week.
// Everything is counted from the saved games. When there are too few, the text says how many are missing.
const TUTOR_SKILLS=[
  {id:"threats",name:"Ver ameaças",detail:"Perceber o que o adversário ataca.",points:["mate-allowed","back-rank","loose-piece","fork-allowed","pin-allowed","skewer-allowed","discovered-allowed","defender-lost","trapped-allowed","reply-missed","king-opened"]},
  {id:"tactics",name:"Tática",detail:"Achar o que dá para ganhar.",points:["capture-missed","combination-missed","fork-missed","exchange-lost","empty-check","attack-missed"]},
  {id:"mate",name:"Mate",detail:"Ver o mate quando ele aparece.",points:["mate-one-missed","mate-missed"]},
  {id:"opening",name:"Abertura",detail:"Desenvolver as peças e proteger o rei.",points:["opening-time","king-centre","opening-king","tempo-lost"]},
  {id:"endings",name:"Finais",detail:"Jogar com poucas peças.",points:["pawn-ending","rook-ending","bishop-ending","knight-ending","queen-ending","mixed-ending","passed-ignored"],where:"partidas que chegaram ao final"},
  {id:"advantage",name:"Vantagem",detail:"Ganhar a partida que já está boa.",points:["advantage-lost","win-simplified","trade-worse","stalemate-given"],where:"partidas em que você teve vantagem"},
  {id:"clock",name:"Relógio",detail:"Chegar ao fim com tempo.",points:["clock"],where:"partidas com relógio"}
];
const SKILL_GAMES=5, PROGRESS_GAMES=8;
// Which games can say something about a skill.
const tutorReached=new WeakMap();
function tutorGameReach(game) {
  const saved=tutorReached.get(game);
  if (saved?.an===game.an) return saved.reach;
  const color=historyColor(game), reach=new Set();
  if (game.time&&game.time!=="Sem relógio") reach.add("clock");
  if (game.an.some((row,index)=>recordTurn(game,index)===color&&row.before>=250)) reach.add("advantage");
  let men=0;
  try {
    const board=recordStart(game.initialFen);
    for (const san of game.mv) if (!recordMove(board,san)) break;
    men=pzPieces(board).filter(({type})=>type!=="k"&&type!=="p").length;
  } catch (_) {men=99;}
  if (men<=4) reach.add("endings");
  tutorReached.set(game,{an:game.an,reach});
  return reach;
}
const tutorOwnGames=()=>playerStudy.available()?H.filter(game=>trainingGameEligible(game)&&validAnalysis(game)).sort((a,b)=>(matchDate(b)??0)-(matchDate(a)??0)):[];
// A game whose mistakes still wait for the careful look says nothing yet, good or bad.
const tutorCheckedGames=games=>games.filter(game=>!unconfirmedMistakes(game).length);
// A skill whose mistakes are mostly turned off could only say that all is well.
function tutorSkills(all) {
  const games=tutorCheckedGames(all);
  return TUTOR_SKILLS.filter(({points})=>points.filter(point=>point==="clock"||tutorOn(point)).length*2>=points.length).map(skill=>{
    const seen=games.filter(game=>!skill.where||tutorGameReach(game).has(skill.id)).slice(0,TRAINING_GAME_LIMIT);
    const slips=seen.flatMap(game=>tutorGameMistakes(game).filter(entry=>skill.points.includes(entry.point)));
    const rate=seen.length?slips.length/seen.length:0, missing=Math.max(0,SKILL_GAMES-seen.length);
    return {...skill,games:seen.length,slips:slips.length,rate,missing,
      state:missing?"watching":rate>=.6||new Set(slips.map(entry=>entry.game)).size>=Math.max(2,seen.length/2)?"work":seen.length>=PROGRESS_GAMES&&rate<=.15?"strong":"steady"};
  });
}
const SKILL_STATE={watching:"Observando",work:"Para trabalhar",steady:"Em ordem",strong:"Ponto forte"};
function tutorSkillText({games,slips,missing,where,state}) {
  const base=games===1?uiText("1 partida observada"):uiText("{count} partidas observadas",{count:games}), of=where?" ("+uiText(where)+")":"";
  if (state==="watching") return base+of+". "+uiText(missing===1?"Falta 1 para o tutor dizer algo.":"Faltam {count} para o tutor dizer algo.",{count:missing});
  return base+of+". "+(slips?uiText(slips===1?"1 erro deste tipo.":"{count} erros deste tipo.",{count:slips}):uiText("Nenhum erro deste tipo."));
}

/* Before and after studying a point: improvement is only claimed when the games can show it */
function tutorEvolution(all) {
  const games=tutorCheckedGames(all);
  const list=[];
  for (const [id,path] of Object.entries(TUTOR_PATHS)) {
    const learned=tutorRefState(path.lesson).first;
    if (!learned||learned<=1) continue;
    const count=group=>group.reduce((sum,game)=>sum+tutorGameMistakes(game).filter(entry=>entry.point===id).length,0);
    const before=games.filter(game=>(matchDate(game)??0)&&matchDate(game)<=learned).slice(0,TRAINING_GAME_LIMIT), after=games.filter(game=>(matchDate(game)??0)>learned).slice(0,TRAINING_GAME_LIMIT);
    const was=count(before), now=count(after);
    if (!was) continue;
    const enough=before.length>=PROGRESS_GAMES&&after.length>=PROGRESS_GAMES, a=was/before.length, b=after.length?now/after.length:0;
    // The gap has to be larger than what luck alone would give between so few games.
    const luck=enough?(a-b)/Math.sqrt(was/before.length**2+Math.max(now,1)/after.length**2):0;
    list.push({id,title:lessonText(path.title),before:before.length,after:after.length,was,now,missing:Math.max(0,PROGRESS_GAMES-after.length),enough,state:!enough?"early":luck>=1.64?"better":luck<=-1.64?"worse":"same"});
  }
  return list;
}
function tutorEvolutionText({before,after,was,now,missing,state}) {
  const each=(count,games)=>(count/games).toLocaleString(uiLanguage,{maximumFractionDigits:1});
  const counts=after?uiText("Antes da aula: {before} por partida em {a} partidas. Depois: {after} por partida em {b}.",{before:each(was,before),a:before,after:each(now,after),b:after}):uiText("Antes da aula: {before} por partida em {a} partidas.",{before:each(was,before),a:before});
  return counts+" "+(state==="early"?missing?uiText(missing===1?"Falta 1 partida depois da aula para comparar.":"Faltam {count} partidas depois da aula para comparar.",{count:missing}):uiText("Havia poucas partidas antes da aula para comparar."):
    uiText(state==="better"?"Você melhorou neste ponto.":state==="worse"?"Está acontecendo mais do que antes. Vale voltar à aula.":"A diferença ainda é pequena para dizer que mudou."));
}

/* Something true and good in the game */
function tutorGoodMove(game) {
  const color=historyColor(game);
  let best=null, top=0, own=0;
  const pick=(index,weight,text)=>{if (weight>(best?.weight??0)) best={index,weight,text};};
  try {
    const board=recordStart(game.initialFen);
    for (const [index,row] of game.an.entries()) {
      const mine=recordTurn(game,index)===color, choices=mine?board.moves().length:0, played=recordMove(board,game.mv[index]);
      if (!played) break;
      if (!mine||row.provisional||row.cls===3||choices<3) continue;
      own++;
      if (row.cls!==0&&row.cls!==1) continue;
      top++;
      const past=game.an[index-1], back=past&&game.an[index-1]&&played.captured&&index&&played.to===past.to;
      const move=localizedNotation(played.san);
      if (board.in_checkmate()) pick(index,100+index/1000,uiText("{move} deu mate.",{move}));
      else if (row.cls===0) pick(index,90,uiText("{move} entregou material e recuperou com juros.",{move}));
      else if (played.captured&&PZ_VALUE[played.captured]>=3&&!tutorCanRetake(board,played)&&!back) pick(index,60+PZ_VALUE[played.captured],uiText("{move} ganhou {piece} de graça.",{move,piece:pzPiece(played.captured)}));
      else if (past?.cls>=5&&row.before>=100&&!back) pick(index,50+Math.min(9,past.drop/10),uiText("{move} aproveitou o erro do adversário.",{move}));
      else if (tutorForkTargets(board,played)&&!tutorCanRetake(board,played)) pick(index,45,uiText("{move} atacou duas peças de uma vez.",{move}));
      else if (/[kq]/.test(played.flags)&&index<24) pick(index,20,uiText("{move} deixou o rei protegido cedo.",{move}));
    }
  } catch (_) {}
  if (best) return {...best,ply:best.index+1};
  return own>=4&&top>=2?{ply:null,text:uiText("Você achou o melhor lance em {count} de {total} jogadas.",{count:top,total:own})}:null;
}
/* What went well and what cost most: one calculation, for the card after a game and for the review. */
function tutorHighlights(game) {
  const good=tutorGoodMove(game), worst=[...tutorGameMistakes(game)].sort((a,b)=>b.drop-a.drop)[0];
  // Without an explained mistake, the heaviest move is still named: the table of the review shows it anyway.
  const color=historyColor(game), heavy=worst?null:game.an.map((row,index)=>({...row,ply:index+1})).filter((row,index)=>row.cls>=5&&recordTurn(game,index)===color).sort((a,b)=>b.drop-a.drop||b.cls-a.cls)[0];
  return {good,worst,heavy};
}
// The same two as positions to open. One move is listed once.
function tutorKeyMoves(game) {
  const {good,worst,heavy}=tutorHighlights(game), moves=[], cost=(worst??heavy)?.ply;
  if (good?.ply) moves.push({ply:good.ply,kind:"good"});
  if (cost&&cost!==good?.ply) moves.push({ply:cost,kind:"worst"});
  return moves;
}
const tutorAfterLine=(id,label,text,ply,action)=>'<li data-after="'+id+'"><div><strong>'+uiText(label)+'</strong><p>'+escapeHTML(text)+'</p></div>'+(action?'<button type="button" data-after-go="'+id+'"'+(ply?' data-ply="'+ply+'"':"")+(id==="next"?' class="primary"':"")+'>'+escapeHTML(action)+'</button>':"")+'</li>';
const tutorNextLine=focus=>focus?tutorAfterLine("next","Próximo passo",focus.title,null,uiText(focus.action)):"";
/* Three lines after a game: what went well, what cost most, what to do now */
function tutorAfterGame(game,focus) {
  const {good,worst,heavy}=tutorHighlights(game);
  const at=ply=>uiText("Lance {number}",{number:recordMoveNumber(game,ply-1).match(/\d+/)[0]});
  return '<ul class="tutor-after">'+tutorAfterLine("good","O que foi bem",good?(good.ply?at(good.ply)+": ":"")+good.text:uiText("Desta vez nenhum lance se destacou. Partida difícil também ensina."),good?.ply,good?.ply?uiText("Ver no tabuleiro"):"")+
    tutorAfterLine("worst","O que mais custou",worst?at(worst.ply)+": "+tutorStory(worst):heavy?at(heavy.ply)+": "+uiText(heavy.sure===undefined?"{move} foi o lance que mais custou. O tutor ainda confere o motivo.":"{move} foi o lance que mais custou. O motivo não cabe em uma frase: veja a linha no tabuleiro.",{move:localizedNotation(heavy.san)}):uiText("Nenhum erro claro. As diferenças foram pequenas."),(worst??heavy)?.ply,worst||heavy?uiText("Ver no tabuleiro"):"")+
    tutorNextLine(focus)+'</ul>';
}
function tutorBindAfter(root,game,focus) {
  root.querySelectorAll("[data-after-go]").forEach(button=>button.onclick=()=>{
    if (button.dataset.afterGo==="next") return focus.start(button,playerStudy.capture());
    const ply=Number(button.dataset.ply);
    if (tab!=="rev"||R?.g!==game) openHistoryGame(game);
    R.self=false; go(ply);
  });
}
// The step shown after a game is the one of the home and of the plan.
const tutorNextStep=games=>{
  try {return trainingFocus(trainingEvidence(games),curriculumReviewDue(),dueLibraryGames()[0],trainingOpeningReview());} catch (_) {return null;}
};
// The hand that asks to wait, drawn with the lines of the other icons.
const TUTOR_MARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10.500V4.500a1.500 1.500 0 0 1 3 0v6M13 10.500v-5a1.500 1.500 0 0 1 3 0V12M16 9a1.500 1.500 0 0 1 3 0v5.500a6.500 6.500 0 0 1-12.300 2.900L4.300 13.600a1.500 1.500 0 0 1 2.700-1.600"/></svg>';
async function renderAfterMatch() {
  const panel=$("#tutorAfter"), game=H[0], shown=tab==="jogar"&&matchOpen&&Boolean(outcome)&&gameSaved&&game?.finish===outcome&&trainingGameEligible(game);
  panel.hidden=!shown;
  if (!shown) {panel.replaceChildren();panel.dataset.state="";return;}
  const ready=validAnalysis(game)&&!unconfirmedMistakes(game).length, state=[game.playedAt,ready,uiLanguage,prefs.autoAnalysis].join();
  if (panel.dataset.state===state) return;
  panel.dataset.state=state;
  if (!ready) {
    panel.innerHTML='<h2>'+uiText("O tutor sobre esta partida")+'</h2><p data-auto-analysis role="status">'+escapeHTML(autoAnalysis.text()||uiText("Abra a revisão para analisar esta partida."))+'</p>';
    return;
  }
  const games=await loadTrainingGames().catch(()=>[]);
  if (panel.dataset.state!==state) return;
  const focus=tutorNextStep(games);
  panel.innerHTML='<h2>'+uiText("O tutor sobre esta partida")+'</h2>'+tutorAfterGame(game,focus);
  tutorBindAfter(panel,game,focus);
}
document.addEventListener("tutor-game-read",()=>{if (tab==="jogar") renderAfterMatch();});

/* The week, inside the app */
function tutorWeek(games,now=Date.now()) {
  const played=H.filter(game=>(matchDate(game)??0)>now-7*DAY&&historyColor(game)&&!["pgn","prova","diagnostic"].includes(game.variant));
  const read=games.filter(game=>(matchDate(game)??0)>now-7*DAY), week=trainingTotals(now).week;
  const count=new Map();
  for (const game of read) for (const {point,drop} of tutorGameMistakes(game)) count.set(point,(count.get(point)??0)+drop);
  const main=[...count].sort((a,b)=>b[1]-a[1])[0]?.[0];
  return [played.length?uiText(played.length===1?"Você jogou 1 partida.":"Você jogou {count} partidas.",{count:played.length}):uiText("Você não jogou nesta semana."),
    week.done?uiText(week.active===1?"Concluiu {count} atividades em 1 dia.":"Concluiu {count} atividades em {days} dias.",{count:week.done,days:week.active}):uiText("Nenhuma atividade concluída."),
    main?uiText("O que mais custou: {title}.",{title:lessonText(TUTOR_PATHS[main].title)}):""].filter(Boolean);
}

/* One reminder before playing, taken from the current focus */
function tutorReminder() {
  if (prefs.tutorReminder==="off"||!analysesReady&&!journeySample) return "";
  const item=tutorPaths(tutorOwnGames().slice(0,TRAINING_GAME_LIMIT)).active.find(({id})=>TUTOR_VOICE[id]);
  return item?lessonText(TUTOR_VOICE[item.id].look):"";
}
function placeTutorReminder(panel) {
  let text="";
  try {text=tutorReminder();} catch (_) {}
  if (!text) return;
  panel.insertAdjacentHTML("afterbegin",'<div class="tutor-reminder"><p><strong>'+uiText("Lembrete do tutor")+'</strong> '+escapeHTML(text)+'</p><button type="button" class="quiet">'+uiText("Não mostrar mais")+'</button></div>');
  panel.querySelector(".tutor-reminder button").onclick=event=>{prefs.tutorReminder="off";savePrefs(event.currentTarget);panel.querySelector(".tutor-reminder").remove();};
}

/* A game with the tutor: only against the app, without rating and without a clock */
const COACH_POINTS=new Set(["mate-allowed","back-rank","loose-piece","exchange-lost","fork-allowed","pin-allowed","skewer-allowed","discovered-allowed","defender-lost","trapped-allowed"]);
const coach={on:false,warned:0,back:0,
  begin() {this.on=setup.mode==="fixed"&&setup.coached===true;this.warned=this.back=0;},
  active() {return this.on&&tab==="jogar"&&mode==="fixed"&&!exam&&!outcome&&matchOpen;},
  // What the move gives away, or null. Without an engine answer, the board alone is asked.
  async look(move) {
    const fen=g.fen(), next=new Chess(fen);
    next.move(move);
    if (next.game_over()) return null;
    const reply=next.moves({verbose:true}).find(item=>item.san.endsWith("#"));
    if (reply) return {text:uiText("{reply} dá mate no seu rei.",{reply:localizedNotation(reply.san)}),square:[reply.from,reply.to]};
    const before=await evalFen(fen), after=before&&await evalFen(next.fen());
    if (!before?.best||!after||before.provisional||after.provisional) return null;
    const row=judgeE(fen,move.san,before,after,false);
    if (!(row.cls>=5)) return null;
    const quick=tutorCause(new Chess(fen),row);
    if (!quick||!COACH_POINTS.has(quick.point)) return null;
    // The warning only comes after the deep search agrees. A phone needs about ten seconds for it.
    if (this.active()&&g.fen()===fen) msg(uiText("Este lance pode custar caro. O tutor está conferindo…"));
    const seen=await confirmMistake(fen,move.san,false), entry=seen?.known&&seen.row.cls>=5?tutorCause(new Chess(fen),seen.row):null;
    if (!entry||!COACH_POINTS.has(entry.point)) return null;
    const answer=tutorStoredMove(next,seen.row.actual[0]);
    return {text:tutorSentence(tutorHappened(entry)),square:answer&&[answer.from,answer.to]};
  },
  async play(move) {
    const token=TK, position=g.fen();
    lock=true; msg(uiText("O tutor está olhando o seu lance…")); draw();
    const danger=await this.look(move).catch(()=>null);
    if (token!==TK||g.fen()!==position||!this.active()) return;
    lock=false;
    if (!danger) {st();return fmove(move.san);}
    this.warned++;
    st(); arrows=danger.square?[[move.from,move.to,TUTOR_INK.move],[...danger.square,TUTOR_INK.threat]]:[]; draw();
    // Only the button plays the move: the ×, a touch outside, Esc and Back are all "go back and think".
    boardCard.show({key:"tutor",mark:TUTOR_MARK,title:uiText("Espere um pouco"),
      lines:[uiText("Se você jogar {move}:",{move:localizedNotation(move.san)})+" "+danger.text],
      actions:[{label:uiText("Voltar e pensar"),value:"back"},{label:uiText("Jogar mesmo assim"),value:"play"}],
      closed:value=>{
        if (token!==TK||g.fen()!==position||!this.active()) return;
        arrows=[];
        if (value==="play") return fmove(move.san);
        this.back++; sel=null; draw(); $("#board")?.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
      }});
  },
  summary() {return !this.warned?uiText("O tutor não precisou avisar nada."):uiText(this.warned===1?"O tutor avisou 1 vez; você voltou atrás em {back}.":"O tutor avisou {count} vezes; você voltou atrás em {back}.",{count:this.warned,back:this.back});}
};

Object.assign(UI_MESSAGES,{
  "Ver ameaças":["Seeing threats","Ver amenazas"],"Este lance pode custar caro. O tutor está conferindo…":["This move may cost you. The tutor is checking…","Esta jugada puede salir cara. El tutor está comprobando…"],"Perceber o que o adversário ataca.":["Noticing what the opponent attacks.","Notar qué ataca el rival."],
  "Achar o que dá para ganhar.":["Finding what can be won.","Encontrar lo que se puede ganar."],"Ver o mate quando ele aparece.":["Seeing the mate when it is there.","Ver el mate cuando aparece."],
  "Desenvolver as peças e proteger o rei.":["Developing the pieces and sheltering the king.","Desarrollar las piezas y proteger el rey."],"Jogar com poucas peças.":["Playing with few pieces.","Jugar con pocas piezas."],
  "Você tem 1 partida sem análise.":["You have 1 game without analysis.","Tienes 1 partida sin análisis."],"Você tem {count} partidas sem análise.":["You have {count} games without analysis.","Tienes {count} partidas sin análisis."],
  "O tutor está lendo suas partidas":["The tutor is reading your games","El tutor está leyendo tus partidas"],"Resolver puzzles enquanto isso":["Solve puzzles meanwhile","Resolver puzzles mientras tanto"],
  "Ele lê sozinho quando você não está jogando, e o plano muda com o que encontrar.":["It reads them by itself while you are not playing, and the plan changes with what it finds.","Las lee solo cuando no estás jugando, y el plan cambia con lo que encuentre."],
  "Deixe o tutor ler suas partidas":["Let the tutor read your games","Deja que el tutor lea tus partidas"],"Analisar minhas partidas":["Analyse my games","Analizar mis partidas"],
  "A análise automática está desligada. Sem ela, o tutor não sabe o que ensinar.":["Automatic analysis is off. Without it, the tutor does not know what to teach.","El análisis automático está desactivado. Sin él, el tutor no sabe qué enseñar."],
  "Diga de que lado você jogou":["Say which side you played","Di con qué lado jugaste"],"Abrir minhas partidas":["Open my games","Abrir mis partidas"],
  "As partidas que você trouxe não dizem se você era Brancas ou Pretas. Abra uma e escolha o seu lado.":["The games you brought in do not say whether you were White or Black. Open one and choose your side.","Las partidas que trajiste no dicen si eras Blancas o Negras. Abre una y elige tu lado."],
  "Descubra por onde começar":["Find out where to start","Descubre por dónde empezar"],"São seis posições curtas. Jogar uma partida também ajuda: o tutor analisa sozinho.":["It is six short positions. Playing a game helps too: the tutor analyses it by itself.","Son seis posiciones cortas. Jugar una partida también ayuda: el tutor la analiza solo."],
  "Treinar no seu nível":["Train at your level","Entrenar a tu nivel"],"Nada se repetiu nas suas partidas. Puzzles do seu nível mantêm o olho treinado.":["Nothing has repeated in your games. Puzzles at your level keep your eye sharp.","Nada se repitió en tus partidas. Los puzzles de tu nivel mantienen el ojo entrenado."],
  "Mais do tutor":["More from the tutor","Más del tutor"],"Diagnóstico, revisões e semana":["Diagnosis, reviews and week","Diagnóstico, repasos y semana"],"Sua semana":["Your week","Tu semana"],
  "O que as suas partidas mostram":["What your games show","Lo que muestran tus partidas"],"Suas habilidades":["Your skills","Tus habilidades"],"Pontos fortes: {list}.":["Strengths: {list}.","Puntos fuertes: {list}."],
  "O tutor conta erros nas partidas analisadas. Não é nota nem rating.":["The tutor counts mistakes in the analysed games. It is neither a grade nor a rating.","El tutor cuenta errores en las partidas analizadas. No es una nota ni un rating."],
  "Antes e depois de estudar":["Before and after studying","Antes y después de estudiar"],"Ver as aulas":["See the lessons","Ver las clases"],"{count} de {total} estudadas":["{count} of {total} studied","{count} de {total} estudiadas"],
  "Vantagem":["Advantage","Ventaja"],"Ganhar a partida que já está boa.":["Winning a game that is already good.","Ganar la partida que ya está bien."],"Chegar ao fim com tempo.":["Reaching the end with time left.","Llegar al final con tiempo."],
  "partidas que chegaram ao final":["games that reached the ending","partidas que llegaron al final"],"partidas em que você teve vantagem":["games where you had an advantage","partidas en las que tuviste ventaja"],"partidas com relógio":["games with a clock","partidas con reloj"],
  "Observando":["Watching","Observando"],"Para trabalhar":["To work on","Para trabajar"],"Em ordem":["In order","En orden"],"Ponto forte":["Strength","Punto fuerte"],
  "1 partida observada":["1 game watched","1 partida observada"],"{count} partidas observadas":["{count} games watched","{count} partidas observadas"],
  "Falta 1 para o tutor dizer algo.":["1 more is needed before the tutor can say anything.","Falta 1 para que el tutor diga algo."],"Faltam {count} para o tutor dizer algo.":["{count} more are needed before the tutor can say anything.","Faltan {count} para que el tutor diga algo."],
  "1 erro deste tipo.":["1 mistake of this kind.","1 error de este tipo."],"{count} erros deste tipo.":["{count} mistakes of this kind.","{count} errores de este tipo."],"Nenhum erro deste tipo.":["No mistakes of this kind.","Ningún error de este tipo."],
  "Antes da aula: {before} por partida em {a} partidas. Depois: {after} por partida em {b}.":["Before the lesson: {before} per game in {a} games. After: {after} per game in {b}.","Antes de la clase: {before} por partida en {a} partidas. Después: {after} por partida en {b}."],
  "Antes da aula: {before} por partida em {a} partidas.":["Before the lesson: {before} per game in {a} games.","Antes de la clase: {before} por partida en {a} partidas."],
  "Falta 1 partida depois da aula para comparar.":["1 more game after the lesson is needed to compare.","Falta 1 partida después de la clase para comparar."],"Faltam {count} partidas depois da aula para comparar.":["{count} more games after the lesson are needed to compare.","Faltan {count} partidas después de la clase para comparar."],
  "Havia poucas partidas antes da aula para comparar.":["There were too few games before the lesson to compare.","Había pocas partidas antes de la clase para comparar."],
  "Você melhorou neste ponto.":["You improved at this point.","Mejoraste en este punto."],"Está acontecendo mais do que antes. Vale voltar à aula.":["It is happening more than before. The lesson is worth another look.","Está pasando más que antes. Vale la pena volver a la clase."],
  "A diferença ainda é pequena para dizer que mudou.":["The difference is still too small to say it changed.","La diferencia todavía es pequeña para decir que cambió."],
  "{move} deu mate.":["{move} gave mate.","{move} dio mate."],"{move} entregou material e recuperou com juros.":["{move} gave up material and got it back with interest.","{move} entregó material y lo recuperó con creces."],
  "{move} ganhou {piece} de graça.":["{move} won {piece} for free.","{move} ganó {piece} gratis."],"{move} aproveitou o erro do adversário.":["{move} made the most of the opponent's mistake.","{move} aprovechó el error del rival."],
  "{move} atacou duas peças de uma vez.":["{move} attacked two pieces at once.","{move} atacó dos piezas a la vez."],"{move} deixou o rei protegido cedo.":["{move} got the king to safety early.","{move} dejó el rey protegido pronto."],
  "Você achou o melhor lance em {count} de {total} jogadas.":["You found the best move in {count} of {total} turns.","Encontraste la mejor jugada en {count} de {total} turnos."],
  "Destaques da partida":["Game highlights","Destacados de la partida"],"Ligar o tutor":["Turn the tutor on","Activar el tutor"],"Tutor na revisão da partida":["Tutor in the game review","Tutor en la revisión de la partida"],"Opções da revisão":["Review options","Opciones de la revisión"],"Revisado":["Reviewed","Revisada"],
  "O que foi bem":["What went well","Lo que salió bien"],"O que mais custou":["What cost most","Lo que más costó"],"Próximo passo":["Next step","Próximo paso"],"Ver no tabuleiro":["See on the board","Ver en el tablero"],
  "Desta vez nenhum lance se destacou. Partida difícil também ensina.":["No move stood out this time. A hard game teaches too.","Esta vez ninguna jugada destacó. Una partida difícil también enseña."],
  "{move} foi o lance que mais custou. O tutor ainda confere o motivo.":["{move} cost the most. The tutor is still checking why.","{move} fue la jugada que más costó. El tutor aún revisa el motivo."],
  "{move} foi o lance que mais custou. O motivo não cabe em uma frase: veja a linha no tabuleiro.":["{move} cost the most. The reason does not fit in one sentence: see the line on the board.","{move} fue la jugada que más costó. El motivo no cabe en una frase: mira la línea en el tablero."],
  "Nenhum erro claro. As diferenças foram pequenas.":["No clear mistake. The differences were small.","Ningún error claro. Las diferencias fueron pequeñas."],
  "O tutor sobre esta partida":["The tutor on this game","El tutor sobre esta partida"],"Abra a revisão para analisar esta partida.":["Open the review to analyse this game.","Abre la revisión para analizar esta partida."],
  "Você jogou 1 partida.":["You played 1 game.","Jugaste 1 partida."],"Você jogou {count} partidas.":["You played {count} games.","Jugaste {count} partidas."],"Você não jogou nesta semana.":["You did not play this week.","No jugaste esta semana."],
  "Concluiu {count} atividades em 1 dia.":["You finished {count} activities on 1 day.","Completaste {count} actividades en 1 día."],"Concluiu {count} atividades em {days} dias.":["You finished {count} activities on {days} days.","Completaste {count} actividades en {days} días."],
  "Nenhuma atividade concluída.":["No activity finished.","Ninguna actividad completada."],"O que mais custou: {title}.":["What cost most: {title}.","Lo que más costó: {title}."],
  "Lembrete do tutor":["Tutor's reminder","Recordatorio del tutor"],"Não mostrar mais":["Do not show again","No mostrar más"],"Lembrete antes de jogar":["Reminder before playing","Recordatorio antes de jugar"],
  "Partida com tutor":["Game with the tutor","Partida con tutor"],"Avisa antes de um erro grave · não vale rating":["Warns before a serious mistake · no rating","Avisa antes de un error grave · sin rating"],
  "O tutor avisa quando um lance perde uma peça ou permite mate, e deixa você voltar. Sem relógio e sem rating.":["The tutor warns you when a move loses a piece or allows mate, and lets you take it back. No clock and no rating.","El tutor avisa cuando una jugada pierde una pieza o permite mate, y te deja volver. Sin reloj y sin rating."],
  "{reply} dá mate no seu rei.":["{reply} mates your king.","{reply} da mate a tu rey."],"O tutor está olhando o seu lance…":["The tutor is looking at your move…","El tutor está mirando tu jugada…"],
  "Se você jogar {move}:":["If you play {move}:","Si juegas {move}:"],"Espere um pouco":["Wait a moment","Espera un momento"],"Voltar e pensar":["Go back and think","Volver y pensar"],"Jogar mesmo assim":["Play it anyway","Jugar igual"],
  "O tutor não precisou avisar nada.":["The tutor had nothing to warn about.","El tutor no tuvo que avisar nada."],"O tutor avisou 1 vez; você voltou atrás em {back}.":["The tutor warned once; you took back {back}.","El tutor avisó 1 vez; volviste atrás en {back}."],
  "O tutor avisou {count} vezes; você voltou atrás em {back}.":["The tutor warned {count} times; you took back {back}.","El tutor avisó {count} veces; volviste atrás en {back}."]
});
