/* SPDX-License-Identifier: AGPL-3.0-only */
/* Watching live: what is being played now, the tournaments, and the clocks.
 * The lists read the light summary of a round (about 20 KB); the moves come only with the board that was opened.
 * One request at a time, as the source asks. */
Object.assign(UI_MESSAGES,{
  "Jogando agora":["Playing now","En juego ahora"],
  "Ainda não começou":["Not started yet","Aún no empezó"],
  "Sem resultado publicado":["No result published","Sin resultado publicado"],
  "Nenhuma partida ao vivo agora.":["No live games right now.","No hay partidas en directo ahora."],
  "Próxima rodada prevista: {name}, {when}.":["Next scheduled round: {name}, {when}.","Próxima ronda prevista: {name}, {when}."],
  "Nenhuma partida em andamento nesta rodada.":["No game in progress in this round.","Ninguna partida en curso en esta ronda."],
  "Esta rodada não abriu agora.":["This round did not open just now.","Esta ronda no se abrió ahora."],
  "1 partida agora":["1 game now","1 partida ahora"],
  "{count} partidas agora":["{count} games now","{count} partidas ahora"],
  "Ver a rodada inteira":["See the whole round","Ver la ronda completa"],
  "Mais torneios ao vivo":["More live tournaments","Más torneos en directo"],
  "Buscar torneio":["Search tournaments","Buscar torneo"],
  "Buscar":["Search","Buscar"],
  "Limpar busca":["Clear search","Borrar búsqueda"],
  "Nome ou cidade":["Name or city","Nombre o ciudad"],
  "Resultados para “{query}”":["Results for “{query}”","Resultados de “{query}”"],
  "Nenhum torneio com esse nome. A busca do Lichess usa o nome do torneio, quase sempre em inglês.":["No tournament with that name. The Lichess search uses the tournament name, almost always in English.","Ningún torneo con ese nombre. La búsqueda de Lichess usa el nombre del torneo, casi siempre en inglés."],
  "Mais encerrados":["More finished tournaments","Más torneos finalizados"],
  "Mais resultados":["More results","Más resultados"],
  "A lista do Lichess termina aqui. Para torneios mais antigos, use a busca.":["The Lichess list ends here. For older tournaments, use the search.","La lista de Lichess termina aquí. Para torneos más antiguos, usa la búsqueda."],
  "Pensando":["Thinking","Pensando"],
  "Relógio":["Clock","Reloj"],
  "Sua variante: mova as peças dos dois lados.":["Your variation: move the pieces of both sides.","Tu variante: mueve las piezas de ambos lados."],
  "Posição final":["Final position","Posición final"],
  "Acompanhando ao vivo":["Following live","Siguiendo en directo"],
  "Revendo {move}":["Reviewing {move}","Revisando {move}"],
  "Revendo a posição inicial":["Reviewing the starting position","Revisando la posición inicial"],
  "Voltar ao vivo":["Back to live","Volver al directo"],
  "Ir ao último lance":["Go to the last move","Ir a la última jugada"],
  "Sair da variante":["Leave the variation","Salir de la variante"],
  "Reconectando à partida…":["Reconnecting to the game…","Reconectando con la partida…"],
  "Dados do Lichess, que podem chegar com atraso.":["Data from Lichess, which may arrive late.","Datos de Lichess, que pueden llegar con retraso."],
  "Atualizado às {time}.":["Updated at {time}.","Actualizado a las {time}."],
  "Último registro":["Last recorded","Último registro"],
  "Tempo estimado a partir do último lance recebido":["Time estimated from the last move received","Tiempo estimado desde la última jugada recibida"],
  "Esta partida não está mais nesta transmissão.":["This game is no longer in this broadcast.","Esta partida ya no está en esta transmisión."]
});
/* The source writes the names as FIDE does, "Carlsen, Magnus". On the screen they are read as people say them. */
function personName(name) {
  const parts=/^([^,]+),\s*([^,]+)$/.exec(String(name??"").trim());
  return parts?parts[2].trim()+" "+parts[1].trim():String(name??"").trim();
}
const LIVE_ROUNDS=3, LIVE_ROWS=6, ROUND_FRESH=45000, CATALOG_FRESH=600000;
/* Rounds already read: id -> {at,round,games}. The list, the followed players and the clocks share it. */
const broadcastRounds=new Map();

function broadcastPlayer(player) {
  const fide=Number(player?.fideId);
  return {name:typeof player?.name==="string"?player.name:"",title:typeof player?.title==="string"?player.title:"",
    rating:Number.isFinite(player?.rating)?player.rating:0,fide:Number.isSafeInteger(fide)&&fide>0?fide:0};
}
/* What a game is now, said by the source: over, playing, waiting for the first move, or without an answer. */
function broadcastGameState(result,round,moved) {
  if (result&&result!=="*") return "over";
  if (round?.finished) return "unknown";
  return moved&&round?.ongoing!==false?"playing":"waiting";
}
function broadcastSummary(data,at=Date.now()) {
  const round=data?.round;
  if (!id8(round?.id)||!Array.isArray(data.games)) throw new Error("As transmissões não abriram. Confira a internet e tente de novo.");
  const state={id:round.id,name:String(round.name??""),ongoing:round.ongoing===true,finished:round.finished===true,startsAt:round.startsAt};
  return {at,round:state,games:data.games.filter(game=>id8(game?.id)).map(game=>{
    const [white,black]=[0,1].map(side=>broadcastPlayer(game.players?.[side]));
    return {id:game.id,white,black,fen:typeof game.fen==="string"?game.fen:"",result:game.status||"*",
      think:Number.isFinite(game.thinkTime)&&game.thinkTime>=0?game.thinkTime:null,state:broadcastGameState(game.status,state,Boolean(game.lastMove))};
  })};
}
async function readBroadcastRound(id,fresh=ROUND_FRESH) {
  const known=broadcastRounds.get(id);
  if (known&&Date.now()-known.at<fresh) return known;
  const read=broadcastSummary(await lichessFetch("/api/broadcast/-/-/"+id));
  broadcastRounds.delete(id);broadcastRounds.set(id,read);
  if (broadcastRounds.size>40) broadcastRounds.delete(broadcastRounds.keys().next().value);
  return read;
}
/* The official list. Kept for ten minutes, the time the source itself keeps it. */
async function readBroadcastTop(fresh=0) {
  if (broadcast.top&&Date.now()-broadcast.top.at<fresh) return broadcast.top;
  const data=await lichessFetch("/api/broadcast/top"), rows=value=>(Array.isArray(value)?value:[]).filter(row=>id8(row?.tour?.id));
  broadcast.top={at:Date.now(),active:rows(data.active),upcoming:rows(data.upcoming),past:rows(data.past?.currentPageResults),next:data.past?.nextPage||null};
  return broadcast.top;
}
const broadcastLiveRows=top=>top.active.filter(row=>row.round?.ongoing&&id8(row.round.id)).sort((a,b)=>(b.tour.tier||0)-(a.tour.tier||0));

function sortBroadcastTours(top) {
  const unique=new Map();
  for (const [items,kind] of [[top.active,"Em andamento"],[top.upcoming,"Próximos"],[top.past,"Encerrados"]])
    for (const row of items) if (!unique.has(row.tour.id)) unique.set(row.tour.id,{...row.tour,kind:kind==="Em andamento"&&row.tour.dates?.[0]>Date.now()?"Próximos":kind,next:row.round});
  return [...unique.values()].sort((a,b)=>Boolean(b.next?.ongoing)-Boolean(a.next?.ongoing));
}
/* Reads the rounds on the screen, one by one, and shows each as it arrives. */
async function loadLiveRounds(fresh=ROUND_FRESH) {
  const run=broadcast.epoch,here=()=>run===broadcast.epoch&&tab==="broadcast"&&!broadcast.game&&!broadcast.tour&&broadcast.section==="live";
  for (const row of broadcast.live.slice(0,broadcast.liveShown)) {
    if (!here()) return;
    const known=broadcastRounds.get(row.round.id);
    if (known&&Date.now()-known.at<fresh) continue;
    try {await readBroadcastRound(row.round.id,fresh);row.failed=false;}
    catch (error) {
      row.failed=true;
      if (error.status===429) {broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");if (here()) broadcastUpdate();break;}
    }
    if (here()) broadcastUpdate();
  }
  if (here()) await broadcastFollow.check(false);
  if (here()) scheduleLiveList();
}
/* While the list is on the screen it renews itself, only for the rounds it shows. */
function scheduleLiveList() {
  clearTimeout(broadcast.timer);
  if (tab!=="broadcast"||broadcast.game||broadcast.tour||broadcast.section!=="live") return;
  broadcast.timer=setTimeout(async()=>{
    if (document.hidden) {scheduleLiveList();return;}
    const run=broadcast.epoch;
    try {
      const top=await readBroadcastTop(CATALOG_FRESH);
      if (run!==broadcast.epoch) return;
      broadcast.live=broadcastLiveRows(top);broadcast.last=broadcast.catalogLast=new Date();broadcast.error="";
    } catch (error) {if (run!==broadcast.epoch) return;broadcast.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");broadcastUpdate();}
    void loadLiveRounds();
  },60000);
}

// ---- Where the person was: each list goes back to the same point.
const broadcastPlace=()=>broadcast.game?"":broadcast.round?"round:"+broadcast.round.id:broadcast.tour?"tour:"+broadcast.tourId:"list:"+broadcast.section;
const broadcastScrollers=()=>[document.getElementById("appMain"),document.scrollingElement].filter(Boolean);
function keepBroadcastPlace() {
  const place=broadcastPlace();
  if (place) broadcast.places.set(place,broadcastScrollers().map(node=>node.scrollTop));
}
function backToBroadcastPlace(selector) {
  const at=broadcast.places.get(broadcastPlace());
  const button=selector&&$("#liveArea").querySelector(selector);
  button?.focus({preventScroll:true});
  if (at) broadcastScrollers().forEach((node,index)=>{node.scrollTop=at[index];});
}
function openLiveGame(tourId,roundId,gameId="") {
  const row=[...broadcast.live,...broadcastFollow.rows()].find(item=>item.round.id===roundId);
  if (!row&&!id8(roundId)) return;
  keepBroadcastPlace();
  broadcast.fromLive=true;
  const tour=row?.tour??{id:tourId,name:""}, round=row?.round??broadcastRounds.get(roundId)?.round??{id:roundId,name:""};
  Object.assign(broadcast,{tour:{tour,rounds:[round]},tourId:tour.id});
  return fetchBroadcastRound({...round,finished:broadcastRounds.get(roundId)?.round.finished??round.finished},false,gameId);
}
/* The only way back, for the arrow of the page, of the board and of the phone. False on the first list. */
function broadcastBack() {
  const {game,round,tour,direct,fromLive}=broadcast;
  if (!game&&!round&&!tour) return false;
  stopBroadcast();
  let origin;
  if (game) origin='[data-live-game="'+game.id+'"]';
  else if (round) origin=fromLive?'[data-live-whole="'+round.id+'"]':'[data-live-round="'+round.id+'"]';
  else origin='[data-live-tour="'+broadcast.tourId+'"]';
  broadcast.game=null;broadcast.direct=false;
  if (!game||direct) {
    broadcast.round=null;broadcast.games=[];
    if (fromLive||!round) Object.assign(broadcast,{tour:null,tourId:null,fromLive:false,last:broadcast.catalogLast});
    else broadcast.last=null;
  }
  broadcast.error="";
  broadcastUpdate();
  backToBroadcastPlace(origin);
  // Opened straight from a notice, the lists were never read.
  if (!broadcast.tour&&!broadcast.tours.length) void fetchBroadcastTourList();
  else if (!broadcast.tour&&broadcast.section==="live") void loadLiveRounds();
  return true;
}
function showBroadcastSection(section) {
  if (broadcast.section===section) return;
  keepBroadcastPlace();
  broadcast.section=section;
  broadcastUpdate();
  backToBroadcastPlace('[data-live-section="'+section+'"]');
  if (section==="live") void loadLiveRounds();else clearTimeout(broadcast.timer);
}

// ---- Older tournaments: more pages of the list, and the search of the source.
async function moreBroadcastPast() {
  if (broadcast.pastLoading||!broadcast.pastNext) return;
  const run=broadcast.epoch;
  broadcast.pastLoading=true;broadcast.pastError="";broadcastUpdate();
  try {
    const page=(await lichessFetch("/api/broadcast/top?page="+broadcast.pastNext)).past;
    if (run!==broadcast.epoch) return;
    for (const row of page?.currentPageResults??[]) if (id8(row.tour?.id)&&!broadcast.tours.some(item=>item.id===row.tour.id))
      broadcast.tours.push({...row.tour,kind:"Encerrados",next:row.round});
    broadcast.pastNext=page?.nextPage||null;
  } catch (error) {
    if (run!==broadcast.epoch) return;
    // The source refuses pages that are too old: the list ended there.
    if (error.status===400||error.status===404) broadcast.pastNext=null;
    else broadcast.pastError=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    broadcast.pastLoading=false;
    if (run===broadcast.epoch) broadcastUpdate();
  }
}
async function searchBroadcasts(query,page=1) {
  query=query.trim().slice(0,80);
  const search=page===1?broadcast.search={query,rows:[],next:null,error:"",loading:Boolean(query)}:broadcast.search;
  if (!query) {broadcastUpdate();return;}
  search.loading=true;search.error="";broadcastUpdate();
  try {
    const data=await lichessFetch("/api/broadcast/search?q="+encodeURIComponent(query)+"&page="+page);
    for (const row of data.currentPageResults??[]) if (id8(row.tour?.id)&&!search.rows.some(item=>item.id===row.tour.id))
      search.rows.push({...row.tour,next:row.round});
    search.next=data.nextPage||null;
  } catch (error) {
    if (error.status===400||error.status===404) search.next=null;
    else search.error=errorKey(error,"As transmissões não abriram. Confira a internet e tente de novo.");
  } finally {
    search.loading=false;
    if (broadcast.search===search&&tab==="broadcast"&&!broadcast.game&&!broadcast.tour) broadcastUpdate();
  }
}
function broadcastDates(tour) {
  const at=tour.dates?.[0];
  return Number.isFinite(at)?new Date(at).toLocaleDateString(uiLanguage,{month:"short",year:"numeric"}):"";
}

// ---- The lists
const LIVE_STATES={playing:"Jogando agora",waiting:"Ainda não começou",unknown:"Sem resultado publicado",over:""};
function liveSummaryRow(item,round,tourId) {
  const name=player=>[player.title,personName(player.name)].filter(Boolean).join(" ");
  const details=[LIVE_STATES[item.state]?uiText(LIVE_STATES[item.state]):"",item.result!=="*"?item.result:"",
    item.white.rating&&item.black.rating?item.white.rating+" / "+item.black.rating:""].filter(Boolean).join(" · ");
  const title=[name(item.white),name(item.black)].filter(Boolean).join(" × ")||uiText("Partida sem identificação");
  return catalogTask(item.id,"game","board",title,details).replace("<button ",'<button data-in-round="'+round.id+'" data-in-tour="'+escapeHTML(tourId)+'" ');
}
function liveRoundSection(row,index,pinned) {
  const read=broadcastRounds.get(row.round.id), playing=(read?.games??[]).filter(game=>game.state==="playing"), shown=playing.filter(game=>!pinned.has(game.id)).slice(0,LIVE_ROWS);
  return '<section class="panel live-catalog-section" aria-labelledby="liveNow'+index+'"><div class="live-category-heading"><h2 id="liveNow'+index+'">'+escapeHTML(row.tour.name)+'</h2>'+
    (playing.length?'<span class="live-count">'+uiText(playing.length===1?"1 partida agora":"{count} partidas agora",{count:playing.length})+'</span>':"")+'</div>'+
    '<div class="live-catalog-rows">'+shown.map(game=>liveSummaryRow(game,row.round,row.tour.id)).join("")+'</div>'+
    (read&&!playing.length?'<p class="live-catalog-empty">'+uiText("Nenhuma partida em andamento nesta rodada.")+'</p>':"")+
    (!read?'<p class="live-catalog-empty" role="status">'+uiText(row.failed?"Esta rodada não abriu agora.":"Consultando o Lichess…")+'</p>':"")+
    '<button type="button" class="secondary" data-live-whole="'+row.round.id+'" data-in-tour="'+escapeHTML(row.tour.id)+'">'+uiText("Ver a rodada inteira")+' · '+escapeHTML(row.round.name)+'</button></section>';
}
function liveNowMarkup() {
  const followed=broadcastFollow.playing(), pinned=new Set(followed.map(item=>item.game.id)), rows=broadcast.live.slice(0,broadcast.liveShown);
  const next=broadcast.tours.map(item=>({name:item.name,at:item.next?.startsAt})).filter(item=>item.at>Date.now()).sort((a,b)=>a.at-b.at)[0];
  const checked=rows.every(row=>broadcastRounds.has(row.round.id)), none=!rows.length||checked&&!followed.length&&rows.length===broadcast.live.length&&
    !rows.some(row=>broadcastRounds.get(row.round.id).games.some(game=>game.state==="playing"));
  return broadcastFollow.markup(followed)+
    (none&&!broadcast.loading&&!(broadcast.error&&!broadcast.tours.length)?'<section class="panel live-catalog-section live-none"><h2>'+uiText("Nenhuma partida ao vivo agora.")+'</h2>'+
      (next?'<p>'+escapeHTML(uiText("Próxima rodada prevista: {name}, {when}.",{name:next.name,when:broadcastWhen({startsAt:next.at},"{when}")}))+'</p>':"")+'</section>':"")+
    rows.map((row,index)=>liveRoundSection(row,index,pinned)).join("")+
    (broadcast.live.length>rows.length?'<button type="button" id="liveMore" class="secondary live-more">'+uiText("Mais torneios ao vivo")+'</button>':"");
}
function liveEventsMarkup() {
  const {tours,search,pastNext,pastLoading,pastError}=broadcast, note=text=>'<p class="live-catalog-empty">'+uiText(text)+'</p>', bad=text=>text?'<p class="err" role="status">'+escapeHTML(uiText(text))+'</p>':"";
  const row=(item,past)=>catalogTask(item.id,"tour","globe",item.name,past?[broadcastDates(item),item.info?.location||item.info?.players||""].filter(Boolean).join(" · "):broadcastWhen(item.next,"Próxima rodada: {when}"));
  const form='<form id="liveSearch" class="live-search" role="search"><label class="field" for="liveQuery">'+uiText("Buscar torneio")+'</label><div><input id="liveQuery" type="search" maxlength="80" enterkeyhint="search" autocomplete="off" placeholder="'+uiText("Nome ou cidade")+'" value="'+escapeHTML(broadcast.typed)+'">'+
    '<button type="submit" class="primary">'+uiText("Buscar")+'</button></div></form>';
  if (search.query) return form+'<section class="panel live-catalog-section" aria-labelledby="liveFound"><div class="live-category-heading"><h2 id="liveFound">'+escapeHTML(uiText("Resultados para “{query}”",{query:search.query}))+'</h2></div>'+
    '<div class="live-catalog-rows">'+search.rows.map(item=>row(item,!item.next?.ongoing)).join("")+'</div>'+
    (search.loading?'<p role="status">'+uiText("Consultando o Lichess…")+'</p>':search.error?bad(search.error)+'<button type="button" class="secondary" id="liveSearchAgain">'+uiText("Tentar novamente")+'</button>':
      !search.rows.length?note("Nenhum torneio com esse nome. A busca do Lichess usa o nome do torneio, quase sempre em inglês."):
      search.next?'<button type="button" class="secondary" id="liveSearchMore">'+uiText("Mais resultados")+'</button>':"")+
    '<button type="button" class="secondary" id="liveSearchClear">'+uiText("Limpar busca")+'</button></section>';
  return form+'<div class="broadcast-events">'+["Em andamento","Próximos","Encerrados"].map((kind,index)=>{
    const items=tours.filter(item=>item.kind===kind), past=kind==="Encerrados";
    return '<section class="panel live-catalog-section" aria-labelledby="liveCategory'+index+'"><div class="live-category-heading"><h2 id="liveCategory'+index+'">'+uiText(kind)+'</h2>'+
      (items.length?'<span class="live-count">'+items.length+'</span>':"")+'</div><div class="live-catalog-rows">'+items.map(item=>row(item,past)).join("")+'</div>'+
      (!items.length&&!broadcast.loading?note("Nenhum campeonato retornado nesta seção."):"")+
      (past&&items.length?bad(pastError)+(pastNext?'<button type="button" class="secondary" id="livePastMore"'+(pastLoading?" disabled":"")+'>'+uiText(pastLoading?"Consultando o Lichess…":"Mais encerrados")+'</button>':
        note("A lista do Lichess termina aqui. Para torneios mais antigos, use a busca.")):"")+'</section>';
  }).join("")+'</div>';
}
function renderBroadcastLists(panel,status) {
  const live=broadcast.section==="live";
  panel.innerHTML='<div class="tabs learn-tabs4 live-tabs" role="group" aria-label="'+uiText("Seções")+'">'+[["live","Ao vivo"],["events","Torneios"]].map(([id,name])=>
    '<button type="button" class="'+(id===broadcast.section?"active":"")+'" aria-pressed="'+(id===broadcast.section)+'" data-live-section="'+id+'">'+uiText(name)+'</button>').join("")+'</div>'+status+
    (live?'<div class="live-now">'+liveNowMarkup()+'</div>':liveEventsMarkup())+
    broadcastCredit(broadcast)+'<div class="action-grid live-catalog-actions"><button type="button" id="liveReload" class="secondary"'+(broadcast.loading?" disabled":"")+'>'+uiText("Atualizar")+'</button></div>';
  const on=(selector,act)=>{const node=panel.querySelector(selector);if (node) node.onclick=act;};
  panel.querySelectorAll("[data-live-section]").forEach(button=>button.onclick=()=>showBroadcastSection(button.dataset.liveSection));
  panel.querySelectorAll("[data-live-tour]").forEach(button=>button.onclick=()=>openBroadcastTour(button.dataset.liveTour));
  panel.querySelectorAll("[data-live-game]").forEach(button=>button.onclick=()=>openLiveGame(button.dataset.inTour,button.dataset.inRound,button.dataset.liveGame));
  panel.querySelectorAll("[data-live-whole]").forEach(button=>button.onclick=()=>openLiveGame(button.dataset.inTour,button.dataset.liveWhole));
  on("#liveReload",()=>fetchBroadcastTourList(0));
  on("#liveMore",()=>{broadcast.liveShown+=LIVE_ROUNDS;broadcastUpdate();void loadLiveRounds();});
  on("#livePastMore",()=>void moreBroadcastPast());
  on("#liveSearchMore",()=>void searchBroadcasts(broadcast.search.query,broadcast.search.next));
  on("#liveSearchAgain",()=>void searchBroadcasts(broadcast.search.query,broadcast.search.rows.length&&broadcast.search.next||1));
  on("#liveSearchClear",()=>{broadcast.typed="";void searchBroadcasts("");$("#liveQuery")?.focus();});
  on("#liveFind",()=>broadcastFollow.manage());
  on("#liveFollowed",()=>broadcastFollow.manage(false));
  const form=panel.querySelector("#liveSearch");
  if (form) {
    form.querySelector("input").oninput=event=>{broadcast.typed=event.target.value;};
    form.onsubmit=event=>{event.preventDefault();void searchBroadcasts(broadcast.typed);};
  }
}

/* ---- Clocks. The source gives the time left after each move, with the increment already in it. Between two moves the
 * time of who is thinking is an estimate, so it runs only when the moment of the last move is known and data is arriving.
 * since: when the last move was made (0 if unknown). */
const clockSeconds=text=>{const part=/^(\d+):(\d\d):(\d\d)$/.exec(text??"");return part?part[1]*3600+part[2]*60+Number(part[3]):null;};
const clockText=seconds=>{const all=Math.max(0,Math.floor(seconds));return Math.floor(all/3600)+":"+String(Math.floor(all/60)%60).padStart(2,"0")+":"+String(all%60).padStart(2,"0");};
function broadcastClock(game,side,{index,live,fresh,since,now=Date.now()}) {
  let text="";
  for (let ply=index;ply>0&&!text;ply--) if ((game.firstPly+ply-1)%2===side&&game.clockByPly[ply]) text=game.clockByPly[ply];
  if (!text) return {state:"none",text:uiText("não informado")};
  const thinking=live&&index===game.moves.length&&index>0&&(game.firstPly+index)%2===side;
  if (!thinking) return {state:"recorded",text};
  const seconds=clockSeconds(text), left=seconds===null?0:seconds-Math.max(0,now-since)/1000;
  // At zero the source still has to say what happened: a flag, more time after move 40, or a late move.
  return fresh&&since&&left>0?{state:"running",text:clockText(left)}:{state:"stale",text};
}
const CLOCK_WORDS={running:"Pensando",recorded:"Relógio",stale:"Último registro",none:"Relógio"};
function broadcastClockNow() {
  const {game,round,index,branch}=broadcast, heard=broadcast.heard.get(game.id);
  return {index,live:!branch&&broadcastGameState(game.headers.Result,round,game.moves.length>0)==="playing",
    fresh:broadcast.streaming&&navigator.onLine!==false&&Date.now()-broadcast.heardAt<75000,since:heard?.ply===game.moves.length?heard.since:0};
}
function paintBroadcastClocks() {
  if (!broadcast.game||tab!=="broadcast") return;
  const now=broadcastClockNow();
  for (const node of document.querySelectorAll("#livePlayerTop .live-recorded-clock,#livePlayerBottom .live-recorded-clock")) {
    const clock=broadcastClock(broadcast.game,Number(node.dataset.side),now), words=uiText(CLOCK_WORDS[clock.state]);
    if (node.dataset.state!==clock.state) {node.dataset.state=clock.state;node.querySelector("small").textContent=words;node.title=clock.state==="running"?uiText("Tempo estimado a partir do último lance recebido"):"";}
    node.querySelector("strong").textContent=clock.text;
  }
}
function tickBroadcastClocks() {
  clearInterval(broadcast.ticker);broadcast.ticker=0;
  if (broadcast.game&&broadcastClockNow().live) broadcast.ticker=setInterval(paintBroadcastClocks,1000);
}
/* The summary says how long the side to move has been thinking. It counts only for the same position. */
const samePosition=(a,b)=>{const [x,y]=[a,b].map(fen=>fen.split(" "));return x[0]===y[0]&&x[1]===y[1]&&(!x[5]||x[5]===y[5]);};
function hearBroadcastRound(read) {
  for (const item of read.games) {
    if (item.think===null||item.state!=="playing") continue;
    const game=broadcast.games.find(one=>one.id===item.id);
    if (!game||!item.fen) continue;
    const board=new Chess(game.start);
    for (const san of game.moves) board.move(san);
    if (samePosition(board.fen(),item.fen)) broadcast.heard.set(game.id,{ply:game.moves.length,since:read.at-item.think*1000});
  }
}
async function syncBroadcastClocks(again=true) {
  const run=broadcast.epoch,id=broadcast.round?.id;
  if (!id8(id)) return;
  try {
    const read=await readBroadcastRound(id,0);
    if (run!==broadcast.epoch||broadcast.round?.id!==id) return;
    hearBroadcastRound(read);paintBroadcastClocks();
    // A move came between the two answers: once more, for this position.
    const now=broadcastClockNow();
    if (again&&now.live&&!now.since) setTimeout(()=>{if (run===broadcast.epoch&&broadcast.streaming&&!broadcastClockNow().since) void syncBroadcastClocks(false);},6000);
  } catch (_) {} // Without it the clock simply stays at the last record.
}
document.addEventListener("visibilitychange",()=>{
  if (document.hidden||tab!=="broadcast") return;
  // Back from the background the connection may be dead without saying so.
  if (broadcast.game&&broadcast.streaming&&Date.now()-broadcast.heardAt>75000) broadcast.stream?.abort();
  paintBroadcastClocks();
});
