/* SPDX-License-Identifier: AGPL-3.0-only */
const BROADCAST_ORIGIN="https://lichess.org";
const broadcast={epoch:0,tours:[],tour:null,round:null,games:[],game:null,index:0,
  following:true,flipped:false,timer:0,stream:null,streaming:false,last:null,catalogLast:null,tourId:null,loading:false,error:"",branch:null,analysis:null,evaluation:null};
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
  throw new Error(response?.status===429?"Limite temporário do Lichess. Aguarde um minuto.":"As transmissões não abriram. Confira a internet e tente de novo.");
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
  stopBroadcastStream();
  broadcast.epoch++;
  broadcast.loading=false;
}
function broadcastUpdate() {
  if (tab!=="broadcast") return;
  if (broadcast.game) showBroadcastBoard();
  else { draw(); renderBroadcast(); }
}
async function fetchBroadcastTourList() {
  stopBroadcast();
  const run=broadcast.epoch;
  Object.assign(broadcast,{tour:null,tourId:null,round:null,game:null,games:[],error:"",loading:true,last:broadcast.catalogLast});
  broadcastUpdate();
  try {
    const results=await lichessFetch("/api/broadcast/top");
    if (run!==broadcast.epoch) return;
    const asList=value=>Array.isArray(value)?value:[];
    const active=asList(results.active), future=asList(results.upcoming), past=asList(results.past?.currentPageResults);
    const unique=new Map();
    for (const [items,kind] of [[active,"Em andamento"],[future,"Próximos"],[past,"Encerrados"]]) {
      for (const row of items) if (id8(row.tour?.id)&&!unique.has(row.tour.id)) unique.set(row.tour.id,{...row.tour,kind:kind==="Em andamento"&&row.tour.dates?.[0]>Date.now()?"Próximos":kind,next:row.round});
    }
    // Who opens this wants to watch now: what is being played comes first.
    broadcast.tours=[...unique.values()].sort((a,b)=>Boolean(b.next?.ongoing)-Boolean(a.next?.ongoing));
    broadcast.last=broadcast.catalogLast=new Date();
  } catch (error) {
    if (run===broadcast.epoch) broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    if (run===broadcast.epoch) { broadcast.loading=false; broadcastUpdate(); }
  }
}
async function openBroadcastTour(id) {
  if (!id8(id)) return;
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
async function fetchBroadcastRound(round, refresh=false) {
  if (!id8(round.id)) return;
  if(refresh) stopBroadcastStream();
  if (!refresh) {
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
      if (!round.finished && broadcast.game) scheduleLiveRound();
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
    const i=broadcast.games.findIndex(game=>game.id===item.id);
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
    broadcast.error="";
    broadcastUpdate();
    for(;;) {
      const {value,done}=await reader.read();
      if(!valid()) return;
      resetIdle();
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
  const last=game.moves[index-1];
  $("#msg").innerHTML=(broadcast.branch?uiText("Variante de espectador · Faça lances para ambos os lados."):
    last?"<b>"+escapeHTML(localizedNotation(last))+"</b> · "+uiText("Lance {index} de {total}",{index,total:game.moves.length}):
    uiText("Posição inicial"));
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
  return [game.headers.White,game.headers.Black].filter(Boolean).join(" × ")||uiText("Partida sem identificação");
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
function broadcastGameRows(games) { return catalogGameRows(games); }
function broadcastMoveGrid(game,index) {
  const moves=game.moves.map((move,i)=>{
    const ply=game.firstPly+i;
    const number='<span class="small">'+(Math.floor(ply/2)+1)+'.</span>';
    const prefix=ply%2===0?number:i===0?number+'<span>—</span>':'';
    return prefix+'<button type="button" data-live-ply="'+(i+1)+'"'+
      (i+1===index?' class="active" aria-current="step"':'')+'>'+escapeHTML(localizedNotation(move))+'</button>';
  }).join("");
  return '<div class="moves" aria-label="'+uiText("Histórico de lances")+'">'+moves+'</div>';
}
function renderBroadcast() {
  const panel=$("#liveArea");
  const {tour,round,game,games}=broadcast;
  panel.hidden=tab!=="broadcast";
  if (panel.hidden) return;
  panel.hidden=Boolean(game);
  if (game) {
    panel.replaceChildren();
    const header=game.headers,index=broadcast.index;
    const name=(side)=>escapeHTML([header[side],header[side+"Elo"]].filter(Boolean).join(" · ")||uiText(side==="White"?"Brancas":"Pretas"));
    const clocks=[0,1].map(side=>{
      for (let i=index;i>0;i--) if ((game.firstPly+i-1)%2===side&&game.clockByPly[i]) return game.clockByPly[i];
      return uiText("não informado");
    });
    for(const [id,side] of [["livePlayerTop",broadcast.flipped?"White":"Black"],["livePlayerBottom",broadcast.flipped?"Black":"White"]]) {
      const white=side==="White", clock=clocks[white?0:1], node=document.getElementById(id);
      node.innerHTML='<span class="live-color '+(white?"white":"black")+'" aria-hidden="true"></span><div class="live-player-name"><strong>'+name(side)+'</strong><small>'+uiText(white?"Brancas":"Pretas")+'</small></div><div class="live-recorded-clock"><small>'+uiText("Relógio registrado")+'</small><strong>'+escapeHTML(clock)+'</strong></div>';
    }
    const box=$("#liveControls");
    const tools=$("#liveBoardTools");
    const focus=box.contains(document.activeElement)||tools.contains(document.activeElement)?document.activeElement:null;
    const jumpOpen=tools.querySelector(".live-move-jump")?.open;
    const otherGames=games.filter(item=>item.id!==game.id);
    const status=round?.finished||header.Result&&header.Result!=="*"?uiText("Encerrada"):
      round?.finished===false?uiText("Em andamento"):"";
    box.innerHTML='<section class="panel live-score-panel" aria-labelledby="liveEventTitle"><div class="row between live-event-heading"><h2 id="liveEventTitle" tabindex="-1">'+
      escapeHTML(tour?.tour?.name||header.Event||uiText("Transmissões"))+'</h2>'+
      (status?'<span class="tag">'+escapeHTML(status)+'</span>':'')+'</div>'+
      '<p>'+(round?.name?escapeHTML(round.name)+' · ':'')+name("White")+" × "+name("Black")+'</p>'+
      '<p class="live-follow-status" role="status">'+uiText(broadcast.branch?"Variante local":broadcast.following?"Posição mais recente":"Revisando lances anteriores")+'</p>'+
      '<p class="small" id="liveClocks">'+(header.Result&&header.Result!=="*"?escapeHTML(header.Result)+" · ":"")+
      (Object.keys(game.clockByPly).length?escapeHTML(uiText("Relógios registrados: {white} / {black}",{white:clocks[0],black:clocks[1]})):"")+'</p>'+
      broadcastMoveGrid(game,index)+
      '<div class="action-grid live-analysis-action"><button class="primary" id="liveEval">'+learnIcon("analysis")+uiText("Analisar posição")+'</button></div>'+
      '<p id="liveEvalText" role="status"></p><meter id="liveWdl" min="0" max="100" aria-label="'+uiText("Avaliação das brancas")+'" hidden></meter><ol id="liveVariants"></ol>'+
      '</section>'+
      (otherGames.length?'<section class="panel live-other-games"><h3>'+uiText("Outros tabuleiros")+'</h3><div class="live-other-rows">'+broadcastGameRows(otherGames)+'</div></section>':'')+broadcastCatalogStatus(broadcast,true)+(!round?.finished?'<p class="live-transport-status">'+uiText(broadcast.streaming?"Atualização contínua":"Atualização automática · reconectando quando necessário")+'</p>':"");
    tools.innerHTML='<div class="actions live-transport"><button class="secondary" id="livePrev">'+uiText("Anterior")+'</button><button class="secondary" id="liveNext">'+uiText("Próximo")+'</button>'+
      '<button class="secondary" id="liveFlip" aria-pressed="'+Boolean(broadcast.flipped)+'">'+learnIcon("flip")+uiText("Inverter tabuleiro")+'</button>'+
      '<button class="secondary" id="liveReturn">'+uiText("Posição mais recente")+'</button><button class="secondary" id="liveBranch">'+
      uiText(broadcast.branch?"Voltar ao lance transmitido":"Explorar variante")+'</button><button class="secondary" id="liveBack">'+
      uiText("Voltar às partidas")+'</button></div>'+
      '<details class="live-move-jump"'+(jumpOpen?' open':'')+'><summary>'+uiText("Ir para um lance")+'</summary><label class="field">'+
      uiText("Histórico de lances")+'<select id="liveMoves"><option value="0">'+uiText("Início")+'</option>'+
      game.moves.map((move,i)=>{
        const ply=game.firstPly+i;
        return '<option value="'+(i+1)+'">'+(Math.floor(ply/2)+1)+(ply%2?"… ":". ")+escapeHTML(localizedNotation(move))+'</option>';
      }).join("")+
      '</select></label></details>';
    const go=n=>{cancelBroadcastAnalysis();broadcast.branch=null;broadcast.index=Math.min(game.moves.length,Math.max(0,n));broadcast.following=broadcast.index===game.moves.length;showBroadcastBoard();};
    $("#liveFlip").onclick=()=>{broadcast.flipped=!broadcast.flipped;showBroadcastBoard();};
    $("#livePrev").onclick=()=>go(index-1);
    $("#liveNext").onclick=()=>go(index+1);
    $("#liveReturn").onclick=()=>go(game.moves.length);
    $("#liveMoves").value=index;
    $("#liveMoves").onchange=event=>go(Number(event.target.value));
    box.querySelectorAll("[data-live-ply]").forEach(button=>button.onclick=()=>go(Number(button.dataset.livePly)));
    box.querySelectorAll("[data-live-game]").forEach(button=>button.onclick=()=>selectBroadcastGame(button.dataset.liveGame));
    $("#liveBranch").onclick=()=>{
      if (broadcast.branch) { go(index); return; }
      broadcast.following=false;
      broadcast.branch=new Chess(g.fen());
      showBroadcastBoard();
    };
    $("#liveBack").onclick=()=>{const id=game.id;stopBroadcast();broadcast.game=null;broadcastUpdate();[...$("#liveArea").querySelectorAll("[data-live-game]")].find(b=>b.dataset.liveGame===id)?.focus({preventScroll:true});};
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
    if (focus?.id) document.getElementById(focus.id)?.focus({preventScroll:true});
    if(focus?.dataset.liveGame) $("#liveEventTitle")?.focus({preventScroll:true});
    if(focus?.matches(".live-move-jump summary")) tools.querySelector("summary")?.focus({preventScroll:true});
    if (focus?.dataset.livePly) box.querySelector('[data-live-ply="'+focus.dataset.livePly+'"]')?.focus({preventScroll:true});
    return;
  }
  $("#liveControls").replaceChildren();
  $("#liveBoardTools").replaceChildren();
  renderBroadcastCatalog(panel);
}
function broadcastCatalogStatus({loading,error,last},hasRows) {
  return '<div class="live-catalog-status" tabindex="-1" aria-live="polite">'+
    (loading?'<p role="status">'+uiText("Consultando o Lichess…")+'</p>':"")+
    (error?'<p class="err" role="status">'+escapeHTML(uiText(error))+'</p>'+
      (hasRows?'<p>'+uiText("Exibindo os últimos dados recebidos.")+'</p>':""):"")+
    (error&&!hasRows?"":'<p class="learn-credit">'+uiText("Dados de transmissões do Lichess. A fonte pode publicar lances com atraso.")+
    (last?' '+escapeHTML(uiText("Última atualização às {time}.",{time:last.toLocaleTimeString(uiLanguage)})):"")+'</p>')+'</div>';
}
function catalogTask(id,kind,icon,title,description="") {
  return '<button type="button" class="task" data-live-'+kind+'="'+escapeHTML(id)+'"><span class="taskicon">'+learnIcon(icon)+
    '</span><span class="tasktext"><strong>'+escapeHTML(title)+'</strong>'+(description?'<span>'+escapeHTML(description)+'</span>':"")+
    '</span>'+learnIcon("chevron",true)+'</button>';
}
function catalogGameRows(games) {
  return games.map(item=>{
    const h=item.headers;
    const details=[h.WhiteElo&&h.BlackElo?h.WhiteElo+" / "+h.BlackElo:"",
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
      '<div class="action-grid live-catalog-actions">'+button("liveUpdate","Atualizar",true)+button("liveBackRound","Voltar às rodadas")+'</div>'+
      '<section class="panel live-catalog-section" aria-labelledby="liveGamesTitle"><h3 id="liveGamesTitle">'+uiText("Partidas")+
      '</h3><div class="live-catalog-rows">'+catalogGameRows(games)+'</div>'+(!games.length?round.startsAt>Date.now()?empty("Esta rodada ainda não começou.")+(loading||error?"":'<p class="live-catalog-empty">'+escapeHTML(broadcastWhen(round))+"</p>"):empty("Nenhuma partida disponível nesta rodada."):"")+'</section>';
    $("#liveUpdate").disabled=loading;
    $("#liveUpdate").onclick=()=>fetchBroadcastRound(round,true);
    $("#liveBackRound").onclick=()=>{stopBroadcast();broadcast.round=null;broadcast.error="";broadcast.last=null;broadcastUpdate();panel.querySelector('[data-live-round="'+round.id+'"]')?.focus();};
    panel.querySelectorAll("[data-live-game]").forEach(button=>button.onclick=()=>selectBroadcastGame(button.dataset.liveGame));
  } else if(tour) {
    const retry=error&&broadcast.tourId;
    panel.innerHTML=heading(tour.tour?.name||uiText("Campeonato"),tour.tour?.info?.players||"")+status+
      '<div class="action-grid live-catalog-actions">'+(retry?button("liveRetryTour","Tentar novamente",true):"")+button("liveBackList","Voltar aos campeonatos")+'</div>'+
      '<section class="panel live-catalog-section" aria-labelledby="liveRoundsTitle"><h3 id="liveRoundsTitle">'+uiText("Rodadas")+
      '</h3><div class="live-catalog-rows">'+rounds.map(item=>catalogTask(item.id,"round","clock",item.name,broadcastWhen(item))).join("")+
      '</div>'+(!rounds.length?empty("Nenhuma rodada disponível neste campeonato."):"")+'</section>';
    if(retry) $("#liveRetryTour").onclick=()=>openBroadcastTour(broadcast.tourId);
    $("#liveBackList").onclick=()=>{const id=broadcast.tourId;stopBroadcast();broadcast.tour=null;broadcast.tourId=null;broadcast.error="";broadcast.last=broadcast.catalogLast;broadcastUpdate();if(id8(id))panel.querySelector('[data-live-tour="'+id+'"]')?.focus();};
    panel.querySelectorAll("[data-live-round]").forEach(button=>button.onclick=()=>fetchBroadcastRound(rounds.find(item=>item.id===button.dataset.liveRound)));
  } else {
    const failed=Boolean(error)&&!events.length;
    if(failed&&!loading) {
      panel.replaceChildren();
      appWindows.notice(panel,{title:"Transmissões indisponíveis agora",text:error,buttons:[{id:"liveReload",label:"Tentar de novo",main:true,act:()=>fetchBroadcastTourList()}]});
    } else {
    panel.innerHTML=status+'<div class="action-grid live-catalog-actions">'+button("liveReload",failed?"Tentar novamente":"Buscar campeonatos",true)+'</div>'+
      '<div class="broadcast-events"'+(failed||loading&&!events.length?' hidden':'')+'>'+["Em andamento","Próximos","Encerrados"].map((kind,i)=>{
        const items=events.filter(item=>item.kind===kind);
        return '<section class="panel live-catalog-section" aria-labelledby="liveCategory'+i+'"><div class="live-category-heading"><h2 id="liveCategory'+i+'">'+uiText(kind)+'</h2>'+
          (items.length||!loading&&!error?'<span class="live-count">'+items.length+'</span>':"")+'</div><div class="live-catalog-rows">'+
          items.map(item=>catalogTask(item.id,"tour","globe",item.name,item.kind==="Encerrados"?item.info?.players||"":broadcastWhen(item.next,"Próxima rodada: {when}"))).join("")+'</div>'+
          (!items.length?empty("Nenhum campeonato retornado nesta seção."):"")+'</section>';
      }).join("")+'</div>';
    $("#liveReload").disabled=loading;
    $("#liveReload").onclick=fetchBroadcastTourList;
    panel.querySelectorAll("[data-live-tour]").forEach(button=>button.onclick=()=>openBroadcastTour(button.dataset.liveTour));
    }
  }
  if(focus) {
    const replacement=focus.classList.contains("live-catalog-status")?panel.querySelector("#liveReload:not(:disabled)")||panel.querySelector(".live-catalog-status"):focus.id?document.getElementById(focus.id):
      ["tour","round","game"].map(kind=>focus.dataset["live"+kind[0].toUpperCase()+kind.slice(1)]).find(Boolean)?
      [...panel.querySelectorAll("[data-live-tour],[data-live-round],[data-live-game]")].find(button=>["liveTour","liveRound","liveGame"].some(key=>focus.dataset[key]&&focus.dataset[key]===button.dataset[key])):null;
    if(replacement&&!replacement.disabled) replacement.focus({preventScroll:true});
    else (panel.querySelector("#liveCatalogTitle")||panel.querySelector(".live-catalog-status"))?.focus({preventScroll:true});
  }
}
