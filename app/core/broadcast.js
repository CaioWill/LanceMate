/* SPDX-License-Identifier: AGPL-3.0-only */
const BROADCAST_ORIGIN="https://lichess.org", LIVE_FIRST=3;
const broadcast={epoch:0,tours:[],tour:null,round:null,games:[],game:null,index:0,
  following:true,flipped:false,timer:0,stream:null,streaming:false,last:null,catalogLast:null,tourId:null,loading:false,error:"",branch:null,analysis:null,evaluation:null,
  // The lists (broadcast-live.js): the open tab, the rounds being played, the search, and where each list was.
  section:"live",top:null,live:[],liveShown:LIVE_FIRST,places:new Map(),typed:"",search:{query:"",rows:[],next:null,error:"",loading:false},pastNext:null,pastLoading:false,pastError:"",
  fromLive:false,direct:false,
  // The clocks: when each last move was made, and when the source last spoke.
  heard:new Map(),heardAt:0,openedAt:0,ticker:0};
const id8 = value => typeof value==="string" && /^[A-Za-z0-9]{8}$/.test(value);

async function lichessFetch(path, format) {
  const endpoint=window.LanceFiles?"./live"+path:BROADCAST_ORIGIN+path;
  let response;
  try {
    response=await fetch(endpoint,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
    if (response.ok) return await (format==="pgn"?response.text():response.json());
  } catch (_) {
    // Network and parsing errors share the same user-facing message.
  }
  throw Object.assign(new Error(response?.status===429?"Limite temporário do Lichess. Aguarde um minuto.":"As transmissões não abriram. Confira a internet e tente de novo."),{status:response?.status??0});
}
function cancelBroadcastAnalysis() {
  broadcast.analysis?.abort();
  broadcast.analysis=null;
  broadcast.evaluation=null;broadcast.evaluationFen=null;
}
function stopBroadcast() {
  cancelBroadcastAnalysis();
  broadcast.branch=null;
  clearTimeout(broadcast.timer);
  clearInterval(broadcast.ticker);broadcast.ticker=0;broadcast.heard.clear();
  stopBroadcastStream();
  broadcast.epoch++;
  broadcast.loading=false;
}
function broadcastUpdate() {
  if (tab!=="broadcast") return;
  if (broadcast.game) showBroadcastBoard();
  else { draw(); renderBroadcast(); }
}
async function fetchBroadcastTourList(fresh=ROUND_FRESH) {
  stopBroadcast();
  const run=broadcast.epoch;
  Object.assign(broadcast,{tour:null,tourId:null,round:null,game:null,games:[],fromLive:false,direct:false,error:"",loading:true,last:broadcast.catalogLast});
  broadcastUpdate();
  try {
    const top=await readBroadcastTop(fresh);
    if (run!==broadcast.epoch) return;
    // Who opens this wants to watch now: what is being played comes first.
    broadcast.tours=sortBroadcastTours(top);
    broadcast.live=broadcastLiveRows(top);broadcast.liveShown=LIVE_FIRST;
    broadcast.pastNext=top.next;broadcast.pastError="";
    broadcast.last=broadcast.catalogLast=new Date();
  } catch (error) {
    if (run===broadcast.epoch) broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    if (run===broadcast.epoch) { broadcast.loading=false; broadcastUpdate(); if (broadcast.section==="live") void loadLiveRounds(fresh); }
  }
}
async function openBroadcastTour(id) {
  if (!id8(id)) return;
  if (!broadcast.tour) keepBroadcastPlace();
  stopBroadcast();
  const run=broadcast.epoch;
  Object.assign(broadcast,{tour:{tour:{},rounds:[]},tourId:id,round:null,games:[],game:null,loading:true,error:"",last:null});
  broadcastUpdate();
  try {
    const data=await lichessFetch("/api/broadcast/"+id);
    if (run===broadcast.epoch) { broadcast.tour=data; broadcast.last=new Date(); }
  } catch (error) {
    if (run===broadcast.epoch) broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    if (run===broadcast.epoch) { broadcast.loading=false; broadcastUpdate(); }
  }
}
function parseBroadcastPGN(pgn) {
  return pgn.trim().split(/\n\s*\n(?=\[Event\s)/).flatMap((source,n)=>{
    if (!source.trim()) return []; // a round that did not begin comes empty
    const c=new Chess();
    if (!c.load_pgn(source.trim())) return [];
    const headers=c.header(), moves=c.history();
    const start=headers.FEN||new Chess().fen();
    const [,turn,,,,fullmove]=start.split(/\s+/);
    const firstPly=(Number(fullmove)-1)*2+Number(turn==="b");
    const clockByPly={};
    const movetext=source.replace(/^\[[^\r\n]*\][ \t]*$/gm,"");
    let variationDepth=0, ply=0;
    for (const token of movetext.match(/\{[^}]*\}|;[^\r\n]*|[()]|\d+\.+|[^\s{}();]+/g)||[]) {
      if (token==="(") { variationDepth++; continue; }
      if (token===")") { variationDepth--; continue; }
      if (variationDepth) continue;
      if (token.startsWith("{")) {
        const clock=token.match(/\[%clk (\d+:\d\d(?::\d\d)?)\]/);
        if (ply&&clock) clockByPly[ply]=clock[1];
      } else if (token.replace(/[!?]+$/,"")===moves[ply]) {
        ply++;
      }
    }
    const identity=headers.GameURL?.split("/").pop();
    return [{id:id8(identity)?identity:String(n),headers,moves,start,firstPly,clockByPly}];
  });
}
/* pick: the game to open as soon as the round arrives. */
async function fetchBroadcastRound(round, refresh=false, pick="") {
  if (!id8(round.id)) return;
  if(refresh) stopBroadcastStream();
  if (!refresh) {
    if (!broadcast.fromLive) keepBroadcastPlace();
    stopBroadcast();
    Object.assign(broadcast,{round,games:[],game:null,last:null});
  }
  const run=broadcast.epoch;
  broadcast.loading=true;
  broadcast.error="";
  broadcastUpdate();
  try {
    const text=await lichessFetch("/api/broadcast/round/"+round.id+".pgn","pgn");
    if (run!==broadcast.epoch) return;
    const parsed=parseBroadcastPGN(text);
    broadcast.games=parsed;
    broadcast.last=new Date();
    if (pick) {
      const wanted=parsed.find(game=>game.id===pick);
      if (wanted) {broadcast.loading=false;broadcast.direct=true;selectBroadcastGame(pick);return;}
      broadcast.error="Esta partida não está mais nesta transmissão.";
    }
    if (broadcast.game) {
      const game=parsed.find(g=>g.id===broadcast.game.id);
      if (game) {
        broadcast.game=game;
        broadcast.index=broadcast.following?game.moves.length:Math.min(game.moves.length,broadcast.index);
      }
    }
  } catch (error) {
    if (run===broadcast.epoch) broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    if (run===broadcast.epoch) {
      broadcast.loading=false;
      broadcastUpdate();
      if (!pick && !round.finished && broadcast.game) scheduleLiveRound();
    }
  }
}
function stopBroadcastStream() {
  const stream=broadcast.stream;
  broadcast.stream=null;
  broadcast.streaming=false;
  stream?.abort();
}
function liveRoundActive() {
  return tab==="broadcast"&&broadcast.game&&broadcast.round&&!broadcast.round.finished;
}
function scheduleLiveRound(retry=false) {
  clearTimeout(broadcast.timer);
  if(!liveRoundActive()||broadcast.stream) return;
  if(retry||broadcast.error||!id8(broadcast.game.id)) {
    broadcast.timer=setTimeout(()=>fetchBroadcastRound(broadcast.round,true),broadcast.error?65000:30000);
    return;
  }
  // One round connection for all boards, not one per game.
  streamBroadcastRound();
}
function mergeBroadcastPacket(source) {
  const items=parseBroadcastPGN(source);
  let changed=false;
  for(const item of items) {
    // Lichess provides a stable GameURL. Never merge by packet ordinal.
    if(!id8(item.id)) continue;
    const i=broadcast.games.findIndex(game=>game.id===item.id), before=broadcast.games[i]?.moves.length??-1;
    // A new move on a settled connection was made just now. Right after connecting it may be old: the summary of the round tells.
    if(broadcast.streaming&&Date.now()-broadcast.openedAt>4000&&before>=0&&item.moves.length>before) broadcast.heard.set(item.id,{ply:item.moves.length,since:Date.now()});
    if(i<0) broadcast.games.push(item);
    else broadcast.games[i]=item;
    if(broadcast.game?.id===item.id) {
      broadcast.game=item;
      broadcast.index=broadcast.following?item.moves.length:Math.min(item.moves.length,broadcast.index);
    }
    changed=true;
  }
  return changed;
}
async function streamBroadcastRound() {
  if(!liveRoundActive()||broadcast.stream||!id8(broadcast.round.id)) return;
  const controller=new AbortController(),run=broadcast.epoch,id=broadcast.round.id;
  broadcast.stream=controller;
  const valid=()=>broadcast.stream===controller&&broadcast.epoch===run&&liveRoundActive()&&broadcast.round.id===id;
  const path="/api/stream/broadcast/round/"+id+".pgn";
  let reader,idle;
  const resetIdle=()=>{clearTimeout(idle);idle=setTimeout(()=>controller.abort(),90000);};
  try {
    resetIdle();
    const response=await fetch(window.LanceFiles?"./live"+path:BROADCAST_ORIGIN+path,{signal:controller.signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!response.ok||!response.body?.getReader) throw new Error(response.status===429?"Limite temporário do Lichess. Aguarde um minuto.":"As transmissões não abriram. Confira a internet e tente de novo.");
    if(!valid()) return;
    reader=response.body.getReader();
    const decoder=new TextDecoder();
    let buffer="";
    broadcast.streaming=true;
    broadcast.openedAt=broadcast.heardAt=Date.now();
    broadcast.error="";
    broadcastUpdate();
    setTimeout(()=>{if(valid()) void syncBroadcastClocks();},1500);
    for(;;) {
      const {value,done}=await reader.read();
      if(!valid()) return;
      resetIdle();
      broadcast.heardAt=Date.now();
      buffer+=done?decoder.decode():decoder.decode(value,{stream:true});
      // Retain incomplete PGN records, ignore whitespace keepalives.
      const packets=buffer.split(/\r?\n[ \t]*\r?\n[ \t]*\r?\n/);
      buffer=packets.pop();
      if(done&&buffer.trim()) {packets.push(buffer);buffer="";}
      if(buffer.length>8*1024*1024) throw new Error("As transmissões não abriram. Confira a internet e tente de novo.");
      let changed=false;
      for(const packet of packets) {
        if(packet.length>8*1024*1024) throw new Error("As transmissões não abriram. Confira a internet e tente de novo.");
        if(packet.trim()) changed=mergeBroadcastPacket(packet.trim())||changed;
      }
      if(changed) {
        broadcast.last=new Date();
        broadcast.error="";
        broadcastUpdate();
      }
      if(done) break;
    }
  } catch(error) {
    if(valid()) broadcast.error=error.message==="Limite temporário do Lichess. Aguarde um minuto."?error.message:"As transmissões não abriram. Confira a internet e tente de novo.";
  } finally {
    clearTimeout(idle);
    if(reader) {try {await reader.cancel();} catch(_){}}
    if(broadcast.stream===controller) {
      broadcast.stream=null;
      broadcast.streaming=false;
      if(liveRoundActive()&&broadcast.epoch===run) {
        broadcastUpdate();
        scheduleLiveRound(true);
      }
    }
  }
}
function selectBroadcastGame(id) {
  const item=broadcast.games.find(game=>game.id===id);
  if (!item) return;
  if (!broadcast.game&&!broadcast.direct) keepBroadcastPlace();
  cancelBroadcastAnalysis();
  broadcast.branch=null;
  broadcast.game=item;
  broadcast.following=true;
  broadcast.flipped=false;
  broadcast.index=item.moves.length;
  showBroadcastBoard();
  scheduleLiveRound();
}
function showBroadcastBoard() {
  if (!broadcast.game) return;
  const {game,index}=broadcast;
  const previous=g.fen();
  if (broadcast.branch) g=broadcast.branch;
  else {
    g=new Chess(game.start);
    for (const san of game.moves.slice(0,index)) g.move(san);
  }
  if (previous!==g.fen()) cancelBroadcastAnalysis();
  sel=null; hint=null; arrows=[]; AN=null; flip=Boolean(broadcast.flipped);
  $("#msg").replaceChildren(); // the panel of the broadcast says where the board is
  draw();
  renderBroadcast();
}
function broadcastSubmit(move) {
  if (!broadcast.branch?.move(move)) return;
  cancelBroadcastAnalysis();
  showBroadcastBoard();
}
function renderBroadcastEvaluation() {
  const target=$("#liveEvalText"), meter=$("#liveWdl");
  if (!target || !meter) return;
  const result=broadcast.evaluation;
  renderBoardEvaluation();
  meter.hidden=!result?.wdl;
  if (result?.wdl) {
    const [win,drawn,loss]=g.turn()==="w"?result.wdl:[...result.wdl].reverse();
    meter.value=(win+drawn/2)/10;
    meter.title=uiText("Expectativa das brancas pelo Stockfish");
    meter.setAttribute("aria-valuetext",uiText("Brancas {win}% · empates {draw}% · pretas {loss}%",
      {win:win/10,draw:drawn/10,loss:loss/10}));
  }
  target.textContent=broadcast.analysis?uiText("Consultando Stockfish 19…"):result?
    (result.provisional?uiText("Provisória")+" · ":"")+
    (result.mate!==null&&result.mate!==undefined?
      uiText((result.mate>0)===(g.turn()==="w")?"Mate em {moves} para as brancas":"Mate em {moves} para as pretas",
        {moves:Math.abs(result.mate)}):
      result.source==="regras"?uiText(g.in_checkmate()?"Xeque-mate":"Empate"):uiText("Brancas")+" "+fmt(g.turn()==="w"?result.cp:-result.cp)):
    "";
  const variants=$("#liveVariants");
  variants.replaceChildren();
  for (const candidate of result?.candidates||[]) {
    if (!candidate.pv?.length) continue;
    const item=document.createElement("li");
    item.textContent=line(g.fen(),candidate.pv,8,localizedNotation).s.join(" ");
    variants.append(item);
  }
}
function broadcastGameName(game) {
  return [game.headers.White,game.headers.Black].map(personName).filter(Boolean).join(" × ")||uiText("Partida sem identificação");
}
/* When a round is: being played, over, or the day and the hour it begins. */
function broadcastWhen(round,label="Começa {when}") {
  if (!round) return "";
  if (round.finished) return uiText("Encerrada");
  if (round.ongoing) return uiText("Ao vivo agora");
  if (!Number.isFinite(round.startsAt)) return "";
  const when=new Date(round.startsAt).toLocaleString(uiLanguage,{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  return round.startsAt>Date.now()?uiText(label,{when}):when;
}
/* The list of moves is also the way to go to one of them: by touch, or with the arrows, Home and End.
 * Only the chosen move is a stop of the Tab key, so a long game does not hold who is passing by. */
function broadcastMoveGrid(game,index) {
  const cell=(ply,text)=>'<button type="button" data-live-ply="'+ply+'" tabindex="'+(ply===index?0:-1)+'"'+(ply===index?' class="active" aria-current="step"':'')+'>'+text+'</button>';
  const moves=game.moves.map((move,i)=>{
    const ply=game.firstPly+i, number='<span class="small">'+(Math.floor(ply/2)+1)+'.</span>';
    return (ply%2===0?number:i===0?number+'<span>—</span>':'')+cell(i+1,escapeHTML(localizedNotation(move)));
  }).join("");
  return '<div class="moves" role="group" aria-label="'+uiText("Histórico de lances")+'">'+cell(0,uiText("Início"))+moves+'</div>';
}
/* "12. Cf3" or "12… Cf6". */
function moveName(game,index) {
  const ply=game.firstPly+index-1;
  return Math.floor(ply/2)+1+(ply%2?"… ":". ")+localizedNotation(game.moves[index-1]);
}
function moveKey(key,index,last) {
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[key];
  return key==="Home"?0:key==="End"?last:step?Math.min(last,Math.max(0,index+step)):null;
}
function renderBroadcast() {
  const panel=$("#liveArea");
  const {tour,round,game}=broadcast;
  panel.hidden=tab!=="broadcast";
  if (panel.hidden) return;
  panel.hidden=Boolean(game);
  if (game) {
    panel.replaceChildren();
    const header=game.headers,index=broadcast.index;
    const name=side=>escapeHTML([header[side+"Title"],personName(header[side])].filter(Boolean).join(" ")||uiText(side==="White"?"Brancas":"Pretas"));
    const now=broadcastClockNow();
    for(const [id,side] of [["livePlayerTop",broadcast.flipped?"White":"Black"],["livePlayerBottom",broadcast.flipped?"Black":"White"]]) {
      const white=side==="White", number=white?0:1, clock=broadcastClock(game,number,now), node=document.getElementById(id), player=broadcastFollow.headerPlayer(header,side);
      const held=node.contains(document.activeElement);
      node.innerHTML='<span class="live-color '+(white?"white":"black")+'" aria-hidden="true"></span><div class="live-player-name"><strong>'+name(side)+'</strong><small><span>'+uiText(white?"Brancas":"Pretas")+'</span>'+(header[side+"Elo"]?'<span> · </span>'+escapeHTML(header[side+"Elo"]):"")+'</small></div>'+broadcastFollow.button(player)+
        '<div class="live-recorded-clock" data-side="'+number+'" data-state="'+clock.state+'"><small>'+uiText(CLOCK_WORDS[clock.state])+'</small><strong>'+escapeHTML(clock.text)+'</strong></div>';
      const follow=node.querySelector(".live-follow");
      if (follow) {
        follow.onclick=()=>{if (broadcastFollow.toggle(player,game.id)) {renderBroadcast();document.querySelector("#"+id+" .live-follow")?.focus({preventScroll:true});}};
        if (held) follow.focus({preventScroll:true});
      }
    }
    const box=$("#liveControls");
    const tools=$("#liveBoardTools");
    const focus=box.contains(document.activeElement)||tools.contains(document.activeElement)?document.activeElement:null;
    const result=header.Result&&header.Result!=="*"?header.Result:"", over=Boolean(result||round?.finished), last=game.moves.length;
    const status=result||(over?uiText("Encerrada"):round?.finished===false?uiText("Ao vivo"):"");
    box.innerHTML='<section class="panel live-score-panel" aria-labelledby="liveEventTitle"><div class="row between live-event-heading"><h2 id="liveEventTitle" tabindex="-1">'+
      escapeHTML(tour?.tour?.name||header.Event||uiText("Transmissões"))+'</h2>'+
      (status?'<span class="tag">'+escapeHTML(status)+'</span>':'')+'</div>'+(round?.name?'<p class="live-round-name">'+escapeHTML(round.name)+'</p>':'')+
      '<p class="live-follow-status" role="status">'+uiText(broadcast.branch?"Sua variante: mova as peças dos dois lados.":broadcast.following?over?"Posição final":"Acompanhando ao vivo":index?"Revendo {move}":"Revendo a posição inicial",{move:escapeHTML(moveName(game,index))})+'</p>'+
      broadcastMoveGrid(game,index)+
      '<div class="action-grid live-analysis-action"><button class="primary" id="liveEval">'+learnIcon("analysis")+uiText("Analisar posição")+'</button></div>'+
      '<p id="liveEvalText" role="status"></p><meter id="liveWdl" min="0" max="100" aria-label="'+uiText("Avaliação das brancas")+'" hidden></meter><ol id="liveVariants"></ol>'+
      '</section>'+
      broadcastCatalogStatus(broadcast,true)+broadcastCredit(broadcast,!over&&!broadcast.streaming?"Reconectando à partida…":"");
    tools.innerHTML='<div class="actions live-transport">'+
      [["livePrev","previous","Lance anterior"],["liveNext","next","Próximo lance"],["liveFlip","turn","Inverter tabuleiro"]].map(([id,icon,name])=>
        '<button class="secondary live-step" id="'+id+'" aria-label="'+uiText(name)+'" title="'+uiText(name)+'"'+(id==="liveFlip"?' aria-pressed="'+Boolean(broadcast.flipped)+'"':"")+'>'+learnIcon(icon)+'</button>').join("")+
      '<button class="secondary" id="liveBranch">'+uiText(broadcast.branch?"Sair da variante":"Explorar variante")+'</button>'+
      // Last in the group: when it comes and goes, the other buttons stay under the finger.
      '<button class="secondary" id="liveReturn"'+(broadcast.following&&!broadcast.branch?" hidden":"")+'>'+uiText(over?"Ir ao último lance":"Voltar ao vivo")+'</button></div>';
    const go=n=>{cancelBroadcastAnalysis();broadcast.branch=null;broadcast.index=Math.min(game.moves.length,Math.max(0,n));broadcast.following=broadcast.index===game.moves.length;showBroadcastBoard();};
    $("#liveFlip").onclick=()=>{broadcast.flipped=!broadcast.flipped;showBroadcastBoard();};
    $("#livePrev").disabled=!index&&!broadcast.branch;$("#liveNext").disabled=index===last&&!broadcast.branch;
    $("#livePrev").onclick=()=>go(index-1);
    $("#liveNext").onclick=()=>go(index+1);
    $("#liveReturn").onclick=()=>go(game.moves.length);
    box.querySelectorAll("[data-live-ply]").forEach(button=>button.onclick=()=>go(Number(button.dataset.livePly)));
    box.querySelector(".moves").onkeydown=event=>{
      const to=moveKey(event.key,Number(event.target.dataset.livePly),game.moves.length);
      if (to===null||event.altKey||event.ctrlKey||event.metaKey) return;
      event.preventDefault();go(to);
      $("#liveControls").querySelector('[data-live-ply="'+to+'"]')?.focus({preventScroll:true});
    };
    $("#liveBranch").onclick=()=>{
      if (broadcast.branch) { go(index); return; }
      broadcast.following=false;
      broadcast.branch=new Chess(g.fen());
      showBroadcastBoard();
    };
    $("#liveEval").onclick=async()=>{
      cancelBroadcastAnalysis();
      const controller=new AbortController(), fen=g.fen();
      broadcast.analysis=controller;
      renderBroadcastEvaluation();
      const result=await evalFen(fen,"rapid",controller.signal);
      if (broadcast.analysis!==controller||tab!=="broadcast"||g.fen()!==fen) return;
      broadcast.analysis=null;
      broadcast.evaluation=result;broadcast.evaluationFen=fen;
      renderBroadcastEvaluation();
      if (!result) $("#liveEvalText").textContent=uiText("Análise indisponível.");else revealBoardEvaluation("liveEval");
    };
    renderBroadcastEvaluation();
    const scores=box.querySelector(".moves");
    const current=scores.querySelector('[aria-current="step"]');
    if (current) scores.scrollTop=Math.max(0,current.offsetTop-scores.offsetTop-scores.clientHeight+current.offsetHeight);
    if (focus?.id) {
      const same=document.getElementById(focus.id);
      (same&&!same.hidden&&!same.disabled?same:$(focus.id==="liveNext"?"#livePrev":"#liveNext:not(:disabled)")||$("#livePrev"))?.focus({preventScroll:true});
    }
    if (focus?.dataset.livePly) box.querySelector('[data-live-ply="'+focus.dataset.livePly+'"]')?.focus({preventScroll:true});
    tickBroadcastClocks();
    return;
  }
  $("#liveControls").replaceChildren();
  $("#liveBoardTools").replaceChildren();
  renderBroadcastCatalog(panel);
}
/* What went wrong comes before the list; where the data is from and when it was read come after it. A new reading of a
   list that is already there is said below, so that nothing moves under the finger. */
function broadcastCatalogStatus({loading,error},hasRows) {
  return '<div class="live-catalog-status" tabindex="-1" aria-live="polite">'+(loading&&!hasRows?'<p role="status">'+uiText("Consultando o Lichess…")+'</p>':"")+
    (error?'<p class="err" role="status">'+escapeHTML(uiText(error))+(hasRows?" "+uiText("Exibindo os últimos dados recebidos."):"")+'</p>':"")+'</div>';
}
function broadcastCredit({loading,last},note="") {
  return '<p class="learn-credit live-credit">'+(loading?uiText("Consultando o Lichess…"):(note?uiText(note)+" ":"")+uiText("Dados do Lichess, que podem chegar com atraso.")+
    (last?" "+escapeHTML(uiText("Atualizado às {time}.",{time:last.toLocaleTimeString(uiLanguage,{hour:"2-digit",minute:"2-digit"})})):""))+'</p>';
}
function catalogTask(id,kind,icon,title,description="") {
  return '<button type="button" class="task" data-live-'+kind+'="'+escapeHTML(id)+'"><span class="taskicon">'+learnIcon(icon)+
    '</span><span class="tasktext"><strong>'+escapeHTML(title)+'</strong>'+(description?'<span>'+escapeHTML(description)+'</span>':"")+
    '</span>'+learnIcon("chevron",true)+'</button>';
}
function catalogGameRows(games) {
  const order={playing:0,waiting:1,unknown:2,over:3}, state=item=>order[broadcastGameState(item.headers.Result,broadcast.round,item.moves.length>0)];
  return [...games].sort((a,b)=>state(a)-state(b)).map(item=>{
    const h=item.headers;
    const state=LIVE_STATES[broadcastGameState(h.Result,broadcast.round,item.moves.length>0)];
    const details=[state?uiText(state):"",h.WhiteElo&&h.BlackElo?h.WhiteElo+" / "+h.BlackElo:"",
      h.Result&&h.Result!=="*"?h.Result:""].filter(Boolean).join(" · ");
    return catalogTask(item.id,"game","board",broadcastGameName(item),details);
  }).join("");
}
function renderBroadcastCatalog(panel) {
  const {tour,round,games,error,loading}=broadcast;
  const focus=panel.contains(document.activeElement)?document.activeElement:null;
  const rounds=Array.isArray(tour?.rounds)?tour.rounds.filter(item=>id8(item.id)).sort((a,b)=>Boolean(b.ongoing)-Boolean(a.ongoing)):[];
  const events=broadcast.tours;
  const hasRows=round?games.length:tour?rounds.length:events.length;
  const button=(id,label,primary=false)=>'<button type="button" id="'+id+'" class="'+(primary?"primary":"secondary")+'">'+uiText(label)+'</button>';
  const heading=(title,subtitle="")=>'<header class="live-catalog-heading"><h2 id="liveCatalogTitle" tabindex="-1">'+escapeHTML(title)+'</h2>'+
    (subtitle?'<p class="lede">'+escapeHTML(subtitle)+'</p>':"")+'</header>';
  const status=broadcastCatalogStatus(broadcast,hasRows);
  const empty=message=>!loading&&!error?'<p class="live-catalog-empty">'+uiText(message)+'</p>':"";
  panel.classList.add("live-catalog");
  if(round) {
    panel.innerHTML=heading(round.name,tour?.tour?.name||"")+status+
      '<section class="panel live-catalog-section" aria-labelledby="liveGamesTitle"><h3 id="liveGamesTitle">'+uiText("Partidas")+
      '</h3><div class="live-catalog-rows">'+catalogGameRows(games)+'</div>'+(!games.length?round.startsAt>Date.now()?empty("Esta rodada ainda não começou.")+(loading||error?"":'<p class="live-catalog-empty">'+escapeHTML(broadcastWhen(round))+"</p>"):empty("Nenhuma partida disponível nesta rodada."):"")+'</section>'+broadcastCredit(broadcast)+
      '<div class="action-grid live-catalog-actions">'+button("liveUpdate","Atualizar")+'</div>';
    $("#liveUpdate").disabled=loading;
    $("#liveUpdate").onclick=()=>fetchBroadcastRound(round,true);
    panel.querySelectorAll("[data-live-game]").forEach(button=>button.onclick=()=>selectBroadcastGame(button.dataset.liveGame));
  } else if(tour) {
    const retry=error&&broadcast.tourId;
    panel.innerHTML=heading(tour.tour?.name||uiText("Campeonato"),tour.tour?.info?.players||"")+status+
      (retry?'<div class="action-grid live-catalog-actions">'+button("liveRetryTour","Tentar novamente",true)+'</div>':"")+
      '<section class="panel live-catalog-section" aria-labelledby="liveRoundsTitle"><h3 id="liveRoundsTitle">'+uiText("Rodadas")+
      '</h3><div class="live-catalog-rows">'+rounds.map(item=>catalogTask(item.id,"round","clock",item.name,broadcastWhen(item))).join("")+
      '</div>'+(!rounds.length?empty("Nenhuma rodada disponível neste campeonato."):"")+'</section>'+broadcastCredit(broadcast);
    if(retry) $("#liveRetryTour").onclick=()=>openBroadcastTour(broadcast.tourId);
    panel.querySelectorAll("[data-live-round]").forEach(button=>button.onclick=()=>fetchBroadcastRound(rounds.find(item=>item.id===button.dataset.liveRound)));
  } else {
    const failed=Boolean(error)&&!events.length;
    if(failed&&!loading) {
      panel.replaceChildren();
      appWindows.notice(panel,{title:"Transmissões indisponíveis agora",text:error,buttons:[{id:"liveReload",label:"Tentar de novo",main:true,act:()=>fetchBroadcastTourList()}]});
    } else renderBroadcastLists(panel,status);
  }
  if(focus) {
    const replacement=focus.classList.contains("live-catalog-status")?panel.querySelector("#liveReload:not(:disabled)")||panel.querySelector(".live-catalog-status"):focus.id?document.getElementById(focus.id):
      ["tour","round","game","whole","section"].filter(kind=>focus.hasAttribute("data-live-"+kind)).map(kind=>panel.querySelector("[data-live-"+kind+'="'+focus.getAttribute("data-live-"+kind)+'"]'))[0];
    if(replacement&&!replacement.disabled) {replacement.focus({preventScroll:true});if(replacement.id==="liveQuery") replacement.setSelectionRange(replacement.value.length,replacement.value.length);}
    else (panel.querySelector("#liveCatalogTitle")||panel.querySelector(".live-catalog-status"))?.focus({preventScroll:true});
  }
}
