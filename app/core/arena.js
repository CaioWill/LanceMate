/* SPDX-License-Identifier: AGPL-3.0-only */
const arena={session:null,report:null,selected:0,timer:0,kept:0};
const arenaColor=color=>uiText(color==="w"?"Brancas":"Pretas");
const arenaName=player=>player.human?uiText("Você"):player.name;
function arenaBudget() {
  // A single thread serves all boards. Small devices start with fewer active clocks.
  const threads=navigator.hardwareConcurrency||2;
  const memory=navigator.deviceMemory||2;
  return Math.max(2,Math.min(8,Math.floor(threads/2)+Math.floor(memory)));
}
function arenaClock(board,now=performance.now()) {
  const time={...board.left};
  if (!board.end&&board.anchor!==null&&time[board.chess.turn()]!==null) {
    time[board.chess.turn()]=Math.max(0,time[board.chess.turn()]-Math.max(0,now-board.anchor));
  }
  return time;
}
function arenaReady(board) { return Boolean(board)&&!board.end&&board.chess.turn()===board.human; }
function arenaResult(board) {
  const result=chessEndInfo(board.chess);
  if (!result) return;
  board.winner=result.w;
  board.reason=result.t;
  board.end=result.w?(result.w===(board.human||"w")?"Vitória":"Derrota"):"Empate";
  arenaSave(board);
}
// A finished game of the player goes to the history, to be reviewed like any other.
function arenaSave(board) {
  if (!board.human||board.saved||!board.chess.history().length) return;
  board.saved=true;
  arenaKeep();
  const now=new Date(), side=board.human, rival=board.players?.[side==="w"?"b":"w"]?.rating??board.rating??arena.session?.rating;
  const headline=board.winner?board.winner==="w"?"Brancas venceram":"Pretas venceram":"Empate";
  void addHistoryGame({m:"bot",variant:"arena",c:side,opponent:"Maia",...Number.isFinite(rival)?{bot:rival}:{},r:headline,mv:board.chess.history(),fav:0,
    playedAt:now.getTime(),d:now.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),time:timeLabel(board.time,true),
    finish:{w:board.winner,headline,reason:board.reason,detail:""}}).catch(()=>{});
}
function arenaMoveOn(board,move) {
  const turn=board.chess.turn(), now=performance.now();
  const left=arenaClock(board,now);
  if (left[turn]===0) {
    arenaFlag(board,turn);
    return false;
  }
  const played=board.chess.move(move);
  if (!played) return false;
  if (left[turn]!==null) left[turn]+=board.increment;
  board.left=left;
  board.anchor=now;
  arenaResult(board);
  if (Date.now()-arena.kept>2000) arenaKeep();
  return true;
}
function arenaFlag(board,turn) {
  if(board.end)return;
  arenaResult(board);
  if(board.end){board.anchor=null;return;}
  const candidate=turn==="w"?"b":"w";
  board.winner=cannotMateOnTime(board.chess,candidate)?null:candidate;
  board.end=board.winner?(board.winner===(board.human||"w")?"Vitória por tempo":"Derrota por tempo"):"Empate por tempo";
  board.reason="Tempo esgotado";
  board.left[turn]=0;
  board.anchor=null;
  arenaSave(board);
}
function arenaTick() {
  if (!arena.session||tab!=="arena") return;
  const now=performance.now();
  if (arena.session.deadline && now>=arena.session.deadline) {
    finishTimedArena();
    return;
  }
  let changed=false;
  for (const board of arena.session.boards) {
    if (!board.end&&arenaClock(board,now)[board.chess.turn()]===0) {
      arenaFlag(board,board.chess.turn());
      changed=true;
    }
  }
  if (changed) { arenaDraw(); arenaPump(); return; }
  arenaClocks(now);
}
function timedArenaLeft(session,now=performance.now()) {
  return session.deadline?Math.max(0,session.deadline-now):session.durationLeft;
}
function arenaClocks(now=performance.now()) {
  const remaining=$("#arenaRemaining");
  if (remaining) remaining.textContent=formatTime(timedArenaLeft(arena.session,now));
  document.querySelectorAll("[data-arena-clock]").forEach(node=>{
    const board=arena.session.boards[Number(node.dataset.arenaClock)];
    if(!board) return;
    const {w,b}=arenaClock(board,now);
    const untimed=node.querySelector(".arena-untimed");
    const clocks=node.querySelector(".arena-clock-pair");
    untimed.hidden=w!==null;
    clocks.hidden=w===null;
    if(w!==null) {
      for(const [side,ms] of [["w",w],["b",b]]) {
        const clock=clocks.querySelector('[data-clock-side="'+side+'"]');
        const value=clock.querySelector("b"),formatted=formatTime(ms);
        if(value.textContent!==formatted) value.textContent=formatted;
        clock.classList.toggle("running",!board.end&&board.anchor!==null&&board.chess.turn()===side);
      }
    }
  });
}
function newArenaBoard([minutes,increment]=[0,0],color,index) {
  const time=minutes?minutes*60000:null;
  return {chess:new Chess(),human:color==="mix"?(index%2?"b":"w"):color,
    time:[minutes,increment],left:{w:time,b:time},increment:increment*1000,
    anchor:performance.now(),end:null,winner:null,reason:null,pending:false,error:""};
}
function tournamentBoards(session,pairs) {
  session.boards=pairs.map(([white,black],index)=>{
    const w=session.cup.entrants[white],b=session.cup.entrants[black];
    const board=newArenaBoard(session.time,"w",index);
    board.human=w.human?"w":b.human?"b":null;
    board.players={w,b};
    return board;
  });
  session.cursor=0;
  arena.selected=Math.max(0,session.boards.findIndex(board=>board.human));
  arenaKeep();
}
function arenaStart({count,rating,time,color,auto,format,tournament,duration,boardOptions}) {
  const boards=Array.from({length:["survival","timed"].includes(format)?1:count},(_,index)=>{
    const options=boardOptions[index];
    const board=newArenaBoard(options?.time??time,options?.color??color,index);
    if (options) board.rating=options.rating;
    return board;
  });
  const session={boards,archive:[],rating,auto,busy:false,format,time,color,streak:0,cursor:0,cup:null,
    points:0,completed:0,deadline:0,durationLeft:duration*60000,timedFinished:false};
  if (format==="timed") session.deadline=performance.now()+session.durationLeft;
  arena.report=null;
  arena.session=session;
  arena.selected=0;
  if (tournament) {
    const {ratings,includeHuman,rounds}=tournament;
    const entrants=ratings.map((elo,id)=>({
      id,rating:elo,human:includeHuman&&id===0,
      name:includeHuman&&id===0?"Você":"Maia "+(includeHuman?id:id+1)+" · "+elo
    }));
    session.cup=newTournament(format,entrants,rounds);
    tournamentBoards(session,tournamentNext(session.cup));
  }
  clearInterval(arena.timer);
  arena.timer=setInterval(arenaTick,200);
  arenaKeep();
  arenaDraw(); arenaPump();$("#appMain").scrollTop=0; // from the end of a long form to the board
}
function arenaScoreRound(session) {
  if (!session?.cup||session.cup.scored||session.replays||!session.boards.every(board=>board.end)) return;
  const replays=tournamentScore(session.cup,session.boards.map(board=>board.winner?Number(board.winner==="w"):0.5));
  if (replays?.length) session.replays=replays;
  session.noticeId??=Date.now();
  arenaKeep();
  if (session.cup.finished&&session.cup.entrants.some(player=>player.human)) void recognitionTournament(session.noticeId);
  notifications.notify(session.cup.finished?"champion":"round",
    {key:"cup:"+session.noticeId+":"+session.cup.round+":"+session.cup.finished,hiddenOnly:true});
}
function arenaNextRound() {
  const session=arena.session;
  if (!session?.cup||session.busy||session.cup.finished||!session.boards.every(board=>board.end)) return;
  session.archive.push(...arenaRoundReport(session));
  const pairs=session.replays||tournamentNext(session.cup);
  session.replays=null;
  tournamentBoards(session,pairs);
  arenaDraw(); arenaPump();
}
function finishTimedArena() {
  const session=arena.session;
  const deadline=session.deadline;
  const board=session.boards[0], turn=board.chess.turn();
  const left=arenaClock(board,deadline);
  const flagAt=board.anchor!==null&&board.left[turn]!==null?board.anchor+board.left[turn]:Infinity;
  if (!board.end&&flagAt<deadline) arenaFlag(board,turn);
  session.timedFinished=true;
  session.durationLeft=0;
  session.deadline=0;
  board.left=left;
  board.anchor=null;
  if (!board.end) {
    board.end="Sessão finalizada";
    board.reason="Tempo da Arena esgotado";
  }
  clearInterval(arena.timer);
  arenaDraw();
}
function arenaTimedScore(session) {
  if (session?.format!=="timed") return;
  const board=session.boards[0];
  if (!board.end||board.scored||board.end==="Sessão finalizada") return;
  board.scored=true;
  session.completed++;
  session.points+=board.end.startsWith("Vitória")?2:board.end.startsWith("Empate")?1:0;
}
function arenaTimedNext() {
  const session=arena.session;
  if (!session||session.format!=="timed"||session.timedFinished||!session.boards[0].end) return;
  if (!timedArenaLeft(session)) { finishTimedArena(); return; }
  session.archive.push(...arenaRoundReport(session));
  session.boards=[newArenaBoard(session.time,session.color,session.completed)];
  arenaDraw(); arenaPump();
}
function arenaAdvance() {
  const session=arena.session;
  if (session?.format!=="survival"||!session.boards[0].end?.startsWith("Vitória")||session.busy) return;
  session.archive.push(...arenaRoundReport(session));
  session.streak++;
  session.rating=Math.min(2600,session.rating+100);
  session.boards=[newArenaBoard(session.time,session.color,session.streak)];
  arenaDraw(); arenaPump();
}
async function arenaStop() {
  const session=arena.session;
  if (!session) return;
  if (session.boards.some(board=>!board.end)) {
    if (!await appAsk({title:session.cup?"Encerrar o torneio?":"Encerrar a Arena?",text:"As partidas abertas param aqui.",yes:"Encerrar",no:"Continuar jogando"})||arena.session!==session) return;
  }
  arena.report={games:session.archive.concat(arenaRoundReport(session)),points:session.format==="timed"?session.points:null,cup:session.cup};
  arena.session=null;
  arenaKeep();
  clearInterval(arena.timer);
  arenaDraw();
  $("#arenaSavedReport h2")?.focus();
}
/* The session waits for the player also after the app is closed: Android ends an app in the background whenever it wants the memory.
   Written on every pause, on a round, when a game ends and while playing; read again when the Arena opens. */
const ARENA_KEY="lcArena";
const ARENA_BOARD=["human","time","increment","end","winner","reason","rating","players","saved","scored"];
const ARENA_SESSION=["archive","rating","auto","format","time","color","streak","cursor","cup","points","completed","timedFinished","noticeId","replays"];
const arenaPick=(source,keys)=>Object.fromEntries(keys.filter(key=>source[key]!==undefined).map(key=>[key,source[key]]));
const arenaOver=({cup,format,timedFinished,boards})=>cup?cup.finished:format==="timed"?timedFinished:
  format==="survival"?Boolean(boards[0].end&&!boards[0].end.startsWith("Vitória")):boards.every(board=>board.end);
// What the Play screen says of the session that waits in the Arena; empty without one.
function arenaWaits(cup=false) {
  try {
    const session=arena.session||JSON.parse(localStorage.getItem(ARENA_KEY));
    return session&&Boolean(session.cup)===cup?arenaOver(session)?"Resultados finais":"Sessão em andamento":"";
  } catch (_) {return "";}
}
function arenaKeep() {
  const session=arena.session;
  arena.kept=Date.now();
  try {
    if (!session) {localStorage.removeItem(ARENA_KEY);return;}
    localStorage.setItem(ARENA_KEY,JSON.stringify({v:1,selected:arena.selected,durationLeft:timedArenaLeft(session),...arenaPick(session,ARENA_SESSION),
      boards:session.boards.map(board=>({...arenaPick(board,ARENA_BOARD),left:arenaClock(board),moves:board.chess.history(),fen:board.chess.fen()}))}));
  } catch (_) {/* Without space the Arena goes on; only the return after closing is lost. */}
}
function arenaRestore() {
  if (arena.session) return;
  const saved=localStorage.getItem(ARENA_KEY);
  if (!saved) return;
  // Taken out first: a record that cannot be opened never stands in the way of a new Arena.
  localStorage.removeItem(ARENA_KEY);
  try {
    const data=JSON.parse(saved), time=value=>value===null||Number.isFinite(value)&&value>=0;
    if (data?.v!==1||!["simultaneous","survival","timed",...Object.keys(TOURNAMENT_FORMATS)].includes(data.format)||Boolean(TOURNAMENT_FORMATS[data.format])!==Boolean(data.cup)||
        !Array.isArray(data.archive)||!Array.isArray(data.boards)||!data.boards.length||data.boards.length>8||!Number.isFinite(data.durationLeft)) throw Error("arena");
    const boards=data.boards.map(board=>{
      const chess=validatedRecordMoves(board.moves);
      if (chess.fen()!==board.fen||!time(board.left?.w)||!time(board.left?.b)||!Array.isArray(board.time)||!["w","b",null].includes(board.human)) throw Error("arena");
      return {end:null,winner:null,reason:null,...arenaPick(board,ARENA_BOARD),left:{w:board.left.w,b:board.left.b},chess,anchor:null,pending:false,error:""};
    });
    if (data.cup) tournamentTable(data.cup);
    arena.report=null;
    arena.selected=boards[data.selected]?data.selected:0;
    arena.session={cup:null,replays:null,...arenaPick(data,ARENA_SESSION),boards,busy:false,deadline:0,durationLeft:data.durationLeft};
    arenaKeep();
  } catch (_) {arena.session=null;}
}
window.addEventListener("pagehide",()=>{if (arena.session) arenaKeep();});
document.addEventListener("visibilitychange",()=>{if (document.hidden&&arena.session) arenaKeep();});
function arenaPause() {
  if (!arena.session) return;
  if (arena.session.deadline) {
    arena.session.durationLeft=timedArenaLeft(arena.session);
    arena.session.deadline=0;
  }
  for (const board of arena.session.boards) {
    board.left=arenaClock(board);
    board.anchor=null;
  }
  clearInterval(arena.timer);
  arenaKeep();
}
function arenaResume() {
  arenaRestore();
  if (arena.session && !arena.session.timedFinished) {
    const now=performance.now();
    if (arena.session.format==="timed") arena.session.deadline=now+arena.session.durationLeft;
    for (const board of arena.session.boards) if (!board.end) board.anchor=now;
    clearInterval(arena.timer);
    arena.timer=setInterval(arenaTick,200);
  }
  arenaDraw(); arenaPump();
}
async function arenaPump() {
  const session=arena.session;
  if (!session||session.busy||tab!=="arena") return;
  const available=session.boards.slice(session.cursor).concat(session.boards.slice(0,session.cursor));
  const board=available.find(item=>!item.end&&!item.error&&item.chess.turn()!==item.human);
  if (!board) return;
  session.cursor=(session.boards.indexOf(board)+1)%session.boards.length;
  session.busy=board.pending=true;
  const fen=board.chess.fen(), legal=board.chess.moves({verbose:true});
  updateArenaBoardStatus(board);
  try {
    const side=board.chess.turn();
    const players=board.players;
    const move=await maiaMove(fen,legal,players?.[side].rating??board.rating??session.rating,
      players?.[side==="w"?"b":"w"].rating??RT.me,"equilibrado");
    if (arena.session===session&&tab==="arena"&&!board.end&&board.chess.fen()===fen) {
      if (session.deadline&&performance.now()>=session.deadline) finishTimedArena();
      else arenaMoveOn(board,move);
    }
  } catch (_) {
    if (arena.session===session&&tab==="arena"&&!board.end&&board.chess.fen()===fen) board.error="Maia indisponível.";
  } finally {
    session.busy=board.pending=false;
    if (arena.session===session&&tab==="arena") {
      if (board===session.boards[arena.selected]) arenaDraw();
      else {
        arenaScoreRound(session);
        updateArenaBoardStatus(board,true);
        if (session.boards.every(item=>item.end)) arenaControls();
      }
      arenaPump();
    }
  }
}
function arenaSubmit(move) {
  const session=arena.session, board=session?.boards[arena.selected];
  if (session?.deadline&&performance.now()>=session.deadline) { finishTimedArena(); return; }
  if (!board||!arenaReady(board)||!arenaMoveOn(board,move)) { arenaDraw(); return; }
  if (session.auto) {
    const next=session.boards.findIndex((item,index)=>index!==arena.selected&&arenaReady(item));
    if (next>=0) arena.selected=next;
  }
  arenaDraw(); arenaPump();
}
function arenaDraw() {
  if (tab!=="arena") return;
  if (arena.session) {
    const board=arena.session.boards[arena.selected];
    g=board.chess; flip=board.human==="b"; sel=null; arrows=[]; hint=null; AN=null;
    msg(escapeHTML(arenaBoardStatus(board)));
  }
  arenaScoreRound(arena.session);
  arenaTimedScore(arena.session);
  draw(); arenaControls();
}
function arenaRoundReport(session) {
  const now=performance.now();
  const round=session.cup?.round??(session.format==="survival"?session.streak+1:
    session.format==="timed"?session.archive.length+1:null);
  return session.boards.map((board,index)=>({
    number:index+1,round,players:board.players,side:board.human,
    rating:board.rating??session.rating,time:board.time,clock:arenaClock(board,now),
    plies:board.chess.history().length,
    result:board.end&&board.end!=="Sessão finalizada"?(board.winner==="w"?"1-0":board.winner==="b"?"0-1":"½–½"):null,
    reason:board.reason??"Sessão encerrada pelo jogador"
  }));
}
function arenaReportHTML({games,points,cup},id) {
  const counts={wins:0,losses:0,draws:0,interrupted:0,white:0,black:0,otherDraws:0};
  let hasPlayer=false;
  for (const game of games) {
    if (game.side) hasPlayer=true;
    if (!game.result) counts.interrupted++;
    else if (game.result==="½–½") counts[game.side?"draws":"otherDraws"]++;
    else if (game.side) counts[game.result===(game.side==="w"?"1-0":"0-1")?"wins":"losses"]++;
    else counts[game.result==="1-0"?"white":"black"]++;
  }
  return '<section id="'+id+'" lang="'+uiLanguage+'" class="arena-report"><h2 tabindex="-1">'+uiText("Resumo da sessão")+'</h2><p>'+
    uiText("Concluídas: {completed} · Interrompidas: {interrupted}",{completed:games.length-counts.interrupted,interrupted:counts.interrupted})+
    (hasPlayer?'<br>'+uiText("{wins} vitórias · {losses} derrotas · {draws} empates",counts):"")+
    (counts.white+counts.black+counts.otherDraws?'<br>'+uiText("Outras partidas: {white} vitórias das brancas · {black} das pretas · {otherDraws} empates",counts):"")+
    (points===null?"":'<br>'+uiText("Pontuação: {points}",{points}))+'</p>'+
    (cup?'<div class="tournament-saved"><h3>'+uiText(TOURNAMENT_FORMATS[cup.format])+'</h3><p>'+escapeHTML(cup.finished?(cup.format==="knockout"?uiText("Campeão: {name}",{name:arenaName(cup.entrants[cup.active[0]])}):uiText("Torneio encerrado")):uiText("Torneio interrompido"))+'</p>'+tournamentStandingsHTML(cup)+'</div>':"")+'<ol>'+games.map(game=>{
      const {number,round,players,side,rating,time,clock,plies,result,reason}=game;
      const board=uiText("Tabuleiro {number}",{number});
      const pairing=players?arenaName(players.w)+" × "+arenaName(players.b):
        arenaColor(side)+(rating===undefined?"":" · Maia "+rating);
      return '<li><strong>'+(round===null?board:uiText("Rodada {round}",{round})+" · "+board)+'</strong> · '+
        escapeHTML(pairing)+'<br>'+escapeHTML((result??uiText("Interrompida"))+" · "+uiText(reason))+
        '<br>'+uiText(plies>0&&plies<3?"1 lance":"{count} lances",{count:Math.ceil(plies/2)})+(time?' · '+timeLabel(time,true):"")+
        (clock.w===null?"":'<br>'+uiText("Relógios finais: {white} / {black}",{
          white:formatTime(clock.w),black:formatTime(clock.b)}))+'</li>';
    }).join("")+'</ol></section>';
}
function arenaClockHTML(index,id="") {
  return '<div class="arena-clock-display" data-arena-clock="'+index+'"'+(id?' id="'+id+'"':'')+'>'+
    '<span class="arena-untimed" hidden>'+uiText("Sem relógio")+'</span>'+
    '<div class="arena-clock-pair" hidden>'+["w","b"].map(side=>
      '<span class="arena-clock-cell" data-clock-side="'+side+'"><span>'+arenaColor(side)+'</span> <b></b></span>').join("")+'</div></div>';
}
function arenaSelectedHTML(session,board) {
  const index=arena.selected;
  const pairing=board.players?arenaName(board.players.w)+" × "+arenaName(board.players.b):
    arenaColor(board.human)+" · Maia "+(board.rating??session.rating);
  return '<section class="panel arena-active" aria-labelledby="arenaActiveTitle"><div class="eyebrow">'+uiText("Tabuleiro ativo")+'</div>'+
    (session.boards.length===1?'<h3 id="arenaActiveTitle">'+escapeHTML(pairing)+'</h3>'+(board.time?.[0]?'<p class="arena-pairing">'+escapeHTML(timeLabel(board.time,true))+'</p>':""):
      '<h3 id="arenaActiveTitle">'+uiText("Tabuleiro {number}",{number:index+1})+' / '+session.boards.length+'</h3><p class="arena-pairing">'+escapeHTML(pairing)+' · '+escapeHTML(timeLabel(board.time,true))+'</p>')+
    '<p id="arenaActiveStatus" class="arena-active-status" role="status">'+escapeHTML(arenaBoardStatus(board))+'</p>'+
    arenaClockHTML(index,"arenaActiveClock")+'</section>';
}
/* The end of a game of the person: the card of every end (boardCard). With another board still waiting for them nothing covers it. */
function arenaEndCard(board) {
  const session=arena.session, mine=session.boards.filter(item=>item.human);
  if (tab!=="arena"||!board?.human||!board.end||board.end==="Sessão finalizada"||board.endSeen||mine.some(item=>!item.end)) return boardCard.hide("arena");
  boardCard.show({key:"arena",mark:board.winner?"♚":"½",title:uiText(board.winner?board.winner===board.human?"Você venceu":"Você perdeu":"Empate"),lines:[uiText(board.reason||"")],
    actions:[{from:"#arenaNext"},{from:"#arenaTimedNext"},{from:"#arenaRound"}],
    closed(){board.endSeen=true;}});
}
function arenaControls() {
  if (tab!=="arena") return;
  const session=arena.session;
  const grid=$("#arenaBoards");
  if (!session) {
    grid.replaceChildren();grid.classList.remove("arena-one");
    arenaSetup();
    return;
  }
  const selected=session.boards[arena.selected];
  const counts=session.boards.reduce((count,board)=>{
    if (board.end?.startsWith("Vitória")) count.wins++;
    else if (board.end?.startsWith("Derrota")) count.losses++;
    else if (board.end?.startsWith("Empate")) count.draws++;
    return count;
  },{wins:0,losses:0,draws:0});
  const survival=session.format==="survival";
  const timed=session.format==="timed";
  const finished=arenaOver(session);
  const area=$("#arenaControls");
  const focus=area.contains(document.activeElement)||grid.contains(document.activeElement)?document.activeElement:null;
  // With one board there is nothing to choose: its picture would only push the real board out of the screen of a phone.
  const single=session.boards.length===1,active=arenaSelectedHTML(session,selected);
  grid.classList.toggle("arena-one",single);
  const individualOpen=grid.querySelector("details")?.open;
  const configFocus=focus?.matches("summary")&&grid.contains(focus);
  area.innerHTML=(single?active:"")+(session.cup?arenaStandings(session):timed?
    '<h2>'+uiText("Arena por tempo")+'</h2><p>'+uiText("{points} pontos · {completed} partidas concluídas",{
      points:session.points,completed:session.completed})+' · <span id="arenaRemaining"></span></p>':survival?
    '<h2>'+uiText("Sobrevivência")+'</h2><p>'+uiText("Rodada {round} · Maia em {rating}",{
      round:session.streak+1,rating:session.rating})+'</p>':
    '<h2>'+uiText("Simultânea")+'</h2><p>'+uiText("{wins} vitórias · {losses} derrotas · {draws} empates",counts)+'</p>')+
    (single?"":active)+
    '<div class="action-grid arena-session-actions">'+(!selected.end&&selected.error?'<button id="arenaRetry">'+uiText("Tentar Maia novamente")+'</button>':"")+
    (survival&&selected.end?.startsWith("Vitória")?'<button id="arenaNext" class="on">'+uiText("Próximo adversário")+'</button>':"")+
    (timed&&selected.end&&!session.timedFinished?'<button id="arenaTimedNext" class="on">'+uiText("Jogar outra partida")+'</button>':"")+
    (session.cup&&!session.cup.finished&&session.boards.every(board=>board.end)&&!session.busy?
      '<button id="arenaRound" class="on">'+uiText(session.replays?"Jogar desempate":"Próxima rodada")+'</button>':"")+
    (!finished?'<button id="arenaPauseBack" class="secondary">'+uiText("Pausar e voltar")+'</button>':"")+
    '<button id="arenaStop" class="secondary">'+uiText("Encerrar sessão")+'</button></div>'+
    (!finished?'<p class="arena-pause-note">'+uiText("Ao voltar, você continua de onde parou.")+'</p>':"")+
    (finished?arenaReportHTML({games:session.archive.concat(arenaRoundReport(session)),points:timed?session.points:null},"arenaFinalReport"):"");
  const summaryFormat=TOURNAMENT_FORMATS[session.format]||
    ({timed:"Arena por tempo",survival:"Sobrevivência",simultaneous:"Simultânea"})[session.format];
  grid.innerHTML='<div class="filters arena-session-filters"><label class="field">'+uiText("Tabuleiros")+
    '<select disabled><option>'+session.boards.length+'</option></select></label><label class="field">'+
    uiText("Formato")+'<select disabled><option>'+uiText(summaryFormat)+'</option></select></label>'+
    '<details'+(individualOpen?' open':'')+'><summary class="secondary">'+uiText("Configuração individual")+'</summary><ul>'+
    session.boards.map((board,index)=>'<li>'+uiText("Tabuleiro {number}",{number:index+1})+' · '+
      escapeHTML(timeLabel(board.time,true))+(board.human?" · "+arenaColor(board.human)+" · Maia "+(board.rating??session.rating):"")+'</li>').join("")+
    '</ul></details></div>'+session.boards.map((board,index)=>{
    const name=uiText("Tabuleiro {number}",{number:index+1});
    const title=board.players?arenaName(board.players.w)+" × "+arenaName(board.players.b):name;
    const active=index===arena.selected;
    return '<section class="panel arena-card'+(active?' selected':'')+'" aria-labelledby="arenaCardTitle'+index+'">'+
      '<div class="row between arena-card-head"><b id="arenaCardTitle'+index+'">'+escapeHTML(title)+'</b><span id="arenaStatus'+index+'" class="arena-status tag'+
      (arenaReady(board)?' good':'')+'">'+escapeHTML(arenaBoardStatus(board))+'</span></div>'+
      '<div class="arena-mini" aria-hidden="true"></div><div class="arena-card-foot">'+
      arenaClockHTML(index,"arenaClock"+index)+'<button type="button" class="secondary" data-arena-index="'+index+
      '" aria-describedby="arenaStatus'+index+' arenaClock'+index+(board.human?' arenaSide'+index:'')+
      '" aria-pressed="'+active+'" aria-label="'+uiText(active?"Selecionado: tabuleiro {number}":"Selecionar tabuleiro {number}",{number:index+1})+'">'+
      uiText(active?"Selecionado":"Selecionar")+'</button></div>'+
      (board.human?'<div class="small" id="arenaSide'+index+'">'+arenaColor(board.human)+(board.rating?" · Maia "+board.rating:"")+'</div>':'')+
      '</section>';
  }).join("");
  grid.querySelectorAll(".arena-card").forEach((card,index)=>{
    arenaThumbnail(card.querySelector(".arena-mini"),session.boards[index]);
    card.querySelector("button").onclick=()=>{
      arena.selected=index;
      arenaDraw();
      $("#board [tabindex='0']")?.focus();
    };
  });
  if ($("#arenaRetry")) $("#arenaRetry").onclick=()=>{selected.error="";arenaPump();};
  $("#arenaStop").onclick=arenaStop;
  if($("#arenaPauseBack")) $("#arenaPauseBack").onclick=()=>openShellDestination("jogar");
  if ($("#arenaNext")) $("#arenaNext").onclick=arenaAdvance;
  if ($("#arenaRound")) $("#arenaRound").onclick=arenaNextRound;
  if ($("#arenaTimedNext")) $("#arenaTimedNext").onclick=arenaTimedNext;
  if (focus?.dataset.arenaIndex!==undefined) grid.querySelector('[data-arena-index="'+focus.dataset.arenaIndex+'"]')?.focus({preventScroll:true});
  else if(configFocus) grid.querySelector("summary")?.focus({preventScroll:true});
  else if (focus?.id) (document.getElementById(focus.id)||$("#arenaStop"))?.focus({preventScroll:true});
  arenaClocks();
  arenaEndCard(selected);
}

/* One name for the screen, from the setup to the last round, whoever draws it. */
function arenaHeading() {
  const cup=arena.session?Boolean(arena.session.cup):Boolean(TOURNAMENT_FORMATS[$("#arenaFormat")?.value]);
  $("#ttl").textContent=$("#appHeaderTitle").textContent=uiText(cup?"Torneios":"Arena");
  $("#competitionEyebrow").textContent=uiText(cup?"Competição":"Modalidade · Arena");
  $("#competitionLead").textContent=uiText(cup?"Formatos de competição, rodadas e classificação.":"Jogue em vários tabuleiros ao mesmo tempo, cada um com sua posição e seu relógio.");
}

function arenaBoardStatus(board) {
  if (board.winner&&board.players&&!board.human) {
    const onTime=board.end.endsWith("tempo");
    return uiText(board.winner==="w"?(onTime?"Brancas vencem por tempo":"Brancas vencem"):
      (onTime?"Pretas vencem por tempo":"Pretas vencem"));
  }
  return uiText(board.end||board.error||(arenaReady(board)?"Sua vez":board.pending?"Maia pensando":"Maia na fila"));
}

function updateArenaBoardStatus(board, thumbnail=false) {
  const index=arena.session?.boards.indexOf(board);
  const button=$('[data-arena-index="'+index+'"]');
  if (!button) return;
  const card=button.closest(".arena-card");
  const status=card.querySelector(".arena-status");
  status.textContent=arenaBoardStatus(board);
  status.classList.toggle("good",arenaReady(board));
  if(index===arena.selected&&$("#arenaActiveStatus")) $("#arenaActiveStatus").textContent=arenaBoardStatus(board);
  if (thumbnail) arenaThumbnail(card.querySelector(".arena-mini"),board);
  if(arena.session?.cup) {
    const progress=$("#arenaControls .tournament-progress"),note=$("#arenaControls .tournament-round-note");
    if(progress&&note&&!arena.session.cup.finished&&!arena.session.replays?.length) {
      const total=arena.session.boards.length,completed=arena.session.boards.filter(item=>item.end).length;
      progress.setAttribute("aria-valuenow",String(completed));
      progress.firstElementChild.style.width=(completed/total*100)+"%";
      note.textContent=uiText("{completed} de {total} partidas concluídas",{completed,total});
    }
  }
}
function arenaThumbnail(container,board) {
  container.replaceChildren();
  const squares=board.chess.board().flat();
  const reversed=board.human==="b";
  if (reversed) squares.reverse();
  for (const [index,piece] of squares.entries()) {
    const cell=document.createElement("i");
    const row=Math.floor(index/8),file=index%8;
    cell.className=(index+row)%2?"arena-dark":"";
    if (!file) cell.dataset.rank=reversed?row+1:8-row;
    if (row===7) cell.dataset.file=(reversed?"hgfedcba":"abcdefgh")[file];
    if (piece) renderPiece(cell,piece.color,piece.type);
    container.append(cell);
  }
}

/* Presentation of the existing tournament model; never infer or modify scores. */
function tournamentRoundLimit(cup) {
  return cup.format==="swiss"?cup.limit:cup.format==="knockout"?Math.log2(cup.entrants.length):
    cup.entrants.length-Number(cup.entrants.length%2===0);
}
function tournamentStandingsHTML(cup) {
  const table=tournamentTable(cup);
  return '<table class="arena-table tournament-table"><caption>'+uiText("Classificação")+'</caption><thead><tr><th scope="col">'+uiText("Participante")+'</th>'+
    '<th scope="col">'+uiText("Pontos")+'</th><th scope="col">'+uiText("Partidas")+'</th>'+
    (cup.format!=="knockout"?'<th scope="col">Buchholz</th>':"")+'</tr></thead><tbody>'+
    table.map(player=>'<tr data-entrant="'+player.id+'"'+(player.human?' class="tournament-human"':'')+'><th scope="row">'+escapeHTML(arenaName(player))+'</th><td>'+player.points.toLocaleString(uiLanguage)+
      '</td><td>'+player.played+'</td>'+(cup.format!=="knockout"?'<td>'+player.buchholz.toLocaleString(uiLanguage)+'</td>':"")+
      '</tr>').join("")+'</tbody></table>';
}
function arenaStandings(session) {
  const {cup}=session, total=tournamentRoundLimit(cup);
  const title=cup.finished?
    cup.format==="knockout"?uiText("Campeão: {name}",{name:arenaName(cup.entrants[cup.active[0]])}):uiText("Torneio encerrado"):
    uiText("Rodada {round} de {total}",{round:cup.round,total});
  const pending=session.replays?.length;
  const completed=session.boards.filter(board=>board.end).length;
  const paired=new Set(session.boards.flatMap(board=>[board.players.w.id,board.players.b.id]));
  // A Swiss bye is awarded by tournamentNext, not by the presentation.
  const bye=cup.format==="swiss"?cup.entrants.find(p=>!paired.has(p.id)):null;
  const roundNote= pending?uiText("Empates aguardam desempate com cores trocadas."):
    cup.finished?uiText("Resultados finais"):uiText("{completed} de {total} partidas concluídas",{completed,total:session.boards.length});
  return '<section class="panel tournament-overview" aria-labelledby="tournamentFormatTitle"><div class="eyebrow">'+uiText("Competição")+'</div>'+
    '<h2 id="tournamentFormatTitle">'+uiText(TOURNAMENT_FORMATS[cup.format])+'</h2><p class="tournament-round-title">'+escapeHTML(title)+'</p>'+
    '<div class="tournament-progress" role="progressbar" aria-label="'+uiText("Partidas concluídas na rodada")+'" aria-valuemin="0" aria-valuemax="'+session.boards.length+'" aria-valuenow="'+completed+'"><span style="width:'+(completed/session.boards.length*100)+'%"></span></div>'+
    '<p class="tournament-round-note">'+escapeHTML(roundNote)+'</p>'+
    (bye?'<p class="tournament-bye">'+escapeHTML(uiText("Folga nesta rodada: {name}",{name:arenaName(bye)}))+'</p>':"")+
    tournamentStandingsHTML(cup)+
    '<p class="tournament-rule-note">'+uiText(cup.format==="knockout"?"No mata-mata, a classificação por pontos é informativa. A vitória no confronto define quem avança.":"Vitória vale 1 ponto, empate ½ e derrota 0. Buchholz é a soma dos pontos dos adversários.")+'</p></section>';
}
function tournamentFormatCards() {
  const descriptions={swiss:"Emparelhamento por pontuação, com rodadas configuráveis.",robin:"Cada participante enfrenta todos os demais uma vez.",knockout:"Eliminação por confronto; empates têm nova partida."};
  return '<section id="tournamentFormats" class="tournament-formats" hidden aria-label="'+uiText("Torneios")+'"><div class="action-grid tournament-format-grid">'+
    Object.entries(TOURNAMENT_FORMATS).map(([id,label])=>'<button type="button" data-cup-format="'+id+'" aria-pressed="false"><strong>'+uiText(label)+'</strong> <span>'+uiText(descriptions[id])+'</span></button>').join("")+'</div></section>';
}
function arenaSetup() {
  const modes={simultaneous:"Simultânea",survival:"Sobrevivência",timed:"Arena por tempo",...TOURNAMENT_FORMATS};
  const ratings=[600,1000,1400,1800,2200,2600];
  const times=[[0,0],...TIME_CONTROLS.flatMap(group=>group.options.filter(([minutes])=>minutes))];
  const timeOptions=times.map(([minutes,increment])=>'<option value="'+(increment?minutes+"+"+increment:minutes)+'">'+
    timeLabel([minutes,increment],true)+'</option>').join("");
  const timeValue=value=>{
    const [minutes,increment=0]=value.split("+").map(Number);
    return [minutes,increment];
  };
  const ratingOptions=elo=>ratings.map(r=>'<option'+(r===elo?' selected':'')+'>'+r+'</option>').join("");
  const colors='<option value="mix">'+uiText("Alternadas")+'</option><option value="w">'+arenaColor("w")+
    '</option><option value="b">'+arenaColor("b")+'</option>';
  $("#arenaArea").innerHTML=(arena.report?arenaReportHTML(arena.report,"arenaSavedReport"):"")+
    tournamentFormatCards()+
    '<div class="arena-setup"><section class="panel arena-setup-main" aria-labelledby="arenaSetupHeading"><h2 id="arenaSetupHeading">'+uiText("Configuração da Arena")+'</h2>'+
    '<div class="arena-fields">'+
    '<label class="field">'+uiText("Formato")+'<select id="arenaFormat">'+Object.entries(modes).map(([id,label])=>
      '<option value="'+id+'">'+uiText(label)+'</option>').join("")+'</select></label>'+
    '<label class="field" id="arenaCountRow"><span id="arenaCountLabel"></span><select id="arenaCount"></select></label>'+
    '<label class="field" id="arenaRatingRow">'+uiText("Rating estimado dos bots")+'<select id="arenaRating">'+ratingOptions(1000)+'</select></label>'+
    '<label class="field">'+uiText("Ritmo")+'<select id="arenaTime">'+timeOptions+'</select></label>'+
    '<label class="field" id="arenaDurationRow">'+uiText("Duração da Arena")+'<select id="arenaDuration">'+[10,20,30].map(n=>
      '<option value="'+n+'">'+uiText("{minutes} min",{minutes:n})+'</option>').join("")+'</select></label>'+
    '<label class="field" id="arenaColorRow">'+uiText("Minhas cores")+'<select id="arenaColors">'+colors+'</select></label>'+
    '<label class="field" id="arenaRoundsRow">'+uiText("Rodadas suíças")+'<select id="arenaRounds"></select></label></div>'+
    '<label class="arena-toggle" id="arenaAutoRow"><input id="arenaAuto" type="checkbox" checked>'+uiText("Ir para o próximo tabuleiro em que é minha vez")+'</label>'+
    '<label class="arena-toggle" id="arenaHumanRow"><input id="arenaHuman" type="checkbox" checked>'+uiText("Participar do torneio")+'</label>'+
    '<div class="arena-fields" id="arenaEntrants"></div>'+
    '<details id="arenaCustom"><summary class="secondary">'+uiText("Configuração individual")+'</summary><p class="lede">'+uiText("Cada tabuleiro pode usar o ritmo, a cor e o rating estimado próprios. Os demais seguem a configuração geral.")+'</p><div id="arenaBoardPrefs"></div></details></section>'+
    '<aside class="panel arena-setup-summary" aria-labelledby="arenaSummaryHeading"><div class="eyebrow">Maia</div><h2 id="arenaSummaryHeading">'+uiText("Resumo da configuração")+'</h2><dl id="arenaSummary"></dl><p id="arenaHint"></p>'+
    '<div class="action-grid arena-start-actions"><button id="arenaStart" type="button" class="primary">'+uiText("Começar")+'</button>'+
    '<button id="arenaSimulOnline" type="button" class="secondary">'+uiText("Simultânea com pessoas online")+'</button></div></aside></div>';
  $("#arenaSimulOnline").onclick=()=>{
    onlineRoom.simulSetup=true;
    selectTab("online");
  };
  const optionList=values=>values.map(n=>'<option>'+n+'</option>').join("");
  const boardOverrides=[];
  const entrantOverrides=new Map();
  const updateSummary=()=>{
    const format=$("#arenaFormat").value,cup=Boolean(TOURNAMENT_FORMATS[format]);
    const count=Number($("#arenaCount").value),one=["survival","timed"].includes(format);
    const selected=id=>$(id).selectedOptions[0]?.textContent||"";
    const entries=[[uiText("Formato"),uiText(modes[format])],
      [uiText(cup?"Participantes":"Tabuleiros"),String(one?1:count)],
      [uiText("Ritmo"),selected("#arenaTime")]];
    if(!cup) entries.push([uiText("Rating estimado dos bots"),selected("#arenaRating")],[uiText("Minhas cores"),selected("#arenaColors")]);
    else entries.push([uiText("Participar do torneio"),uiText($("#arenaHuman").checked?"Sim":"Não")]);
    if(format==="timed") entries.push([uiText("Duração da Arena"),selected("#arenaDuration")]);
    if(format==="swiss") entries.push([uiText("Rodadas suíças"),selected("#arenaRounds")]);
    else if(cup) entries.push([uiText("Rodadas previstas"),String(format==="knockout"?Math.log2(count):count-Number(count%2===0))]);
    if(format==="simultaneous") entries.push([uiText("Configuração individual"),String(boardOverrides.slice(0,count).filter(o=>o&&Object.entries(o).some(([field,value])=>value!==$({Rating:"#arenaRating",Time:"#arenaTime",Color:"#arenaColors"}[field]).value)).length)+" / "+count]);
    $("#arenaSummary").innerHTML=entries.map(([label,value])=>'<div><dt>'+escapeHTML(label)+'</dt><dd>'+escapeHTML(value)+'</dd></div>').join("");
  };
  const renderBoardPrefs=()=>{
    const format=$("#arenaFormat").value,count=Number($("#arenaCount").value);
    $("#arenaCustom").hidden=format!=="simultaneous";
    $("#arenaBoardPrefs").innerHTML=format==="simultaneous"?Array.from({length:count},(_,index)=>
      '<fieldset class="arena-board-pref"><legend>'+uiText("Tabuleiro {number}",{number:index+1})+'</legend>'+
      '<label class="field">'+uiText("Rating estimado")+'<select id="arenaBoardRating'+index+'">'+ratingOptions()+'</select></label>'+
      '<label class="field">'+uiText("Ritmo")+'<select id="arenaBoardTime'+index+'">'+timeOptions+'</select></label>'+
      '<label class="field">'+uiText("Minha cor")+'<select id="arenaBoardColor'+index+'">'+colors+'</select></label></fieldset>').join(""):"";
    for (let index=0;index<count&&format==="simultaneous";index++) {
      const overrides=boardOverrides[index]??(boardOverrides[index]={});
      for (const [field,source] of [["Rating","#arenaRating"],["Time","#arenaTime"],["Color","#arenaColors"]]) {
        const control=$("#arenaBoard"+field+index);
        const defaultValue=$(source).value;
        control.value=overrides[field]??defaultValue;
        control.onchange=()=>{
          if (control.value===defaultValue) delete overrides[field];
          else overrides[field]=control.value;
          updateSummary();
        };
      }
    }
    updateSummary();
  };
  const renderEntrants=(resetRounds=false)=>{
    const format=$("#arenaFormat").value, count=Number($("#arenaCount").value), human=$("#arenaHuman").checked;
    const priorRounds=resetRounds===true?0:Number($("#arenaRounds").value);
    $("#arenaEntrants").innerHTML=TOURNAMENT_FORMATS[format]?Array.from({length:count},(_,id)=>
      human&&id===0?"":'<label class="field">'+uiText("Rating estimado do Maia {number}",{number:human?id:id+1})+'<select data-arena-rating="'+id+'">'+
      ratingOptions(ratings[1+id%4])+'</select></label>').join(""):"";
    $("#arenaRounds").innerHTML=optionList(Array.from({length:Math.max(1,count-1)},(_,n)=>n+1));
    $("#arenaRounds").value=priorRounds?Math.min(priorRounds,count-1):Math.min(3,count-1);
    $("#arenaEntrants").querySelectorAll("select[data-arena-rating]").forEach(control=>{
      const key=control.dataset.arenaRating;
      if(entrantOverrides.has(key)) control.value=entrantOverrides.get(key);
      control.onchange=()=>entrantOverrides.set(key,control.value);
    });
    renderBoardPrefs();
  };
  const change=()=>{
    const format=$("#arenaFormat").value, cup=Boolean(TOURNAMENT_FORMATS[format]);
    const survival=format==="survival", timed=format==="timed";
    $("#tournamentFormats").hidden=!cup;
    $("#arenaFormat").closest("label").hidden=cup;
    $("#tournamentFormats").querySelectorAll("[data-cup-format]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.cupFormat===format)));
    $("#arenaSetupHeading").textContent=uiText(cup?"Configuração do torneio":"Configuração da Arena");
    arenaHeading();
    $("#arenaCountRow").hidden=survival||timed;
    $("#arenaDurationRow").hidden=!timed;
    $("#arenaCountLabel").textContent=uiText(cup?"Participantes":"Tabuleiros");
    $("#arenaCount").innerHTML=optionList(format==="knockout"?[2,4,8].filter(n=>n<=arenaBudget()*2):
      Array.from({length:(cup?Math.min(8,arenaBudget()*2):arenaBudget())-1},(_,n)=>n+2));
    if (cup) $("#arenaCount").value=format==="knockout"?"4":"3";
    $("#arenaColorRow").hidden=$("#arenaRatingRow").hidden=cup;
    $("#arenaAutoRow").hidden=cup||survival||timed;
    $("#arenaHumanRow").hidden=!cup;
    $("#arenaRoundsRow").hidden=format!=="swiss";
    $("#arenaHint").textContent=uiText(survival?
      "Vença para avançar. O Maia sobe 100 pontos na configuração até o limite do modelo.":
      timed?"Vitória vale 2 pontos e empate vale 1. O placar registra partidas concluídas dentro do tempo.":
      format==="knockout"?"Empates geram uma nova partida com as cores trocadas.":
      cup?"Jogue ou acompanhe um campeonato entre bots. Todos compartilham um Maia.":
      "O mesmo Maia joga em todos os tabuleiros.");
    renderEntrants(true);
  };
  $("#arenaFormat").onchange=change;
  $("#tournamentFormats").querySelectorAll("[data-cup-format]").forEach(button=>button.onclick=()=>{
    if($("#arenaFormat").value===button.dataset.cupFormat) return;
    $("#arenaFormat").value=button.dataset.cupFormat; change();
  });
  $("#arenaCount").onchange=$("#arenaHuman").onchange=renderEntrants;
  $("#arenaRating").onchange=$("#arenaTime").onchange=$("#arenaColors").onchange=renderBoardPrefs;
  $("#arenaDuration").onchange=$("#arenaRounds").onchange=updateSummary;
  change();
  $("#arenaStart").onclick=()=>{
    const format=$("#arenaFormat").value, count=Number($("#arenaCount").value);
    const cup=TOURNAMENT_FORMATS[format]?{
      ratings:Array.from({length:count},(_,id)=>Number($('[data-arena-rating="'+id+'"]')?.value||RT.me)),
      includeHuman:$("#arenaHuman").checked,rounds:Number($("#arenaRounds").value)
    }:null;
    const boardOptions=format==="simultaneous"?Array.from({length:count},(_,index)=>({
      rating:Number($("#arenaBoardRating"+index).value),
      time:timeValue($("#arenaBoardTime"+index).value),
      color:$("#arenaBoardColor"+index).value
    })):[];
    arenaStart({count,rating:Number($("#arenaRating").value),time:timeValue($("#arenaTime").value),
      color:$("#arenaColors").value,auto:$("#arenaAuto").checked,format,tournament:cup,
      duration:format==="timed"?Number($("#arenaDuration").value):0,boardOptions});
  };
}
