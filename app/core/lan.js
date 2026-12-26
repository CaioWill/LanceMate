/* SPDX-License-Identifier: AGPL-3.0-only */
async function lanFetch(data,signal,token) {
  const headers={"Content-Type":"application/json"};
  if (token) headers.Authorization="Bearer "+token;
  const response=await fetch("./lan-api",{method:"POST",headers,body:JSON.stringify(data),signal,
    credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
  const result=await response.json();
  if (response.ok) return result;
  const error=new Error(typeof result.error==="string"?result.error.slice(0,180):"O servidor local recusou o pedido.");
  error.status=response.status;
  throw error;
}
async function lanConnect() {
  if(!onlineRoom.lan||!onlineRoom.lanReady||tab!=="online")return;
  const state=onlineRoom, epoch=state.epoch, controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),5000);
  state.pending=true;
  state.request=controller;
  roomRender();
  try {
    const {token}=await lanFetch({type:"session"},controller.signal);
    if (epoch!==state.epoch) return;
    if (!/^[0-9a-f]{48}$/.test(token)) throw new Error("Sessão local inválida.");
    state.session={token};
    try { sessionStorage.setItem("lcLanToken",token); } catch (_) {}
    state.error="";
  } catch (_) {
    if (epoch===state.epoch) state.error="Não foi possível entrar no servidor local.";
  } finally {
    clearTimeout(timeout);
    if (epoch===state.epoch) {state.pending=false;roomRender();}
  }
}
function renderLanLobby(target,alert,buttonBack) {
  const state=onlineRoom;
  if (!state.session) {
    target.innerHTML='<section class="settings-card lan-card"><p>'+
      uiText("Use uma rede de confiança. A partida usa o computador anfitrião e a conexão local sem criptografia.")+'</p>'+
      '<button class="primary" id="lanConnect"'+(state.pending?' disabled':'')+'>'+uiText("Entrar na rede local")+'</button></section>'+alert+buttonBack;
    $("#lanConnect").onclick=lanConnect;
    return;
  }
  target.innerHTML='<section class="settings-card lan-card"><h2>'+uiText("Nova partida")+'</h2>'+
    '<label>'+uiText("Ritmo")+'<select id="roomSpeed"><option value="bullet">'+uiText("Bullet · 1+1")+'</option><option value="blitz">'+uiText("Blitz · 3+2")+'</option>'+
    '<option value="rapid">'+uiText("Rápida · 10+0")+'</option><option value="classic">'+uiText("Clássica · 30+15")+'</option></select></label>'+
    '<label>'+uiText("Cor")+'<select id="roomSide"><option value="w">'+uiText("Brancas")+'</option><option value="b">'+uiText("Pretas")+'</option></select></label>'+
    '<button class="primary" id="roomCreate">'+uiText("Criar convite local")+'</button></section>'+
    '<form id="roomJoin" class="settings-card lan-card"><h2>'+uiText("Entrar por convite")+'</h2>'+
    '<label>'+uiText("Código")+'<input id="roomInput" pattern="[0-9a-f]{24}" autocomplete="off" autocapitalize="none" spellcheck="false" required></label>'+
    '<button>'+uiText("Entrar")+'</button></form>'+alert+buttonBack;
  $("#roomSpeed").value=state.lobby.speed;
  $("#roomSide").value=state.lobby.side;
  $("#roomSpeed").onchange=event=>{state.lobby.speed=event.target.value;};
  $("#roomSide").onchange=event=>{state.lobby.side=event.target.value;};
  $("#roomCreate").onclick=()=>roomSend({type:"create",speed:state.lobby.speed,side:state.lobby.side});
  bindRoomInvite();
  if (state.pending) target.querySelectorAll("#roomCreate,#roomJoin button").forEach(button=>{button.disabled=true;});
}

const savedRooms=new Set();
const savedRoomMatch=code=>H.find(entry=>entry.lanMatch===code&&entry.mv?.length);

// The game against another person goes to the history as the others do, from the house or from the internet.
async function saveRoomMatch(room,position,lan=onlineRoom.lan) {
  const moves=position.history();
  if (!["1-0","0-1","1/2-1/2"].includes(room.result)||!lan&&!moves.length||savedRooms.has(room.code)||
      H.some(entry=>entry.lanMatch===room.code)) return;
  savedRooms.add(room.code);
  try {
    if (historyStore&&await historyStore.hasLanMatch(room.code)) return;
    const result=room.result==="1-0"?"Brancas venceram":room.result==="0-1"?"Pretas venceram":"Empate";
    // The hour of the server: two devices of the same account save the same game, not two.
    const began=lan?NaN:Date.parse(room.created_at), date=new Date(Number.isFinite(began)?began:Date.now());
    await addHistoryGame({lanMatch:room.code,m:"2p",variant:lan?"lan":"online",mine:room.side,r:result,mv:moves,fav:0,
      playedAt:date.getTime(),d:date.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),
      time:ONLINE_PACES[roomPace(room)]||(lan?"Rede local":"Online"),
      ...lan?{}:{finish:{w:room.result==="1-0"?"w":room.result==="0-1"?"b":null,headline:result,reason:chessEndInfo(position)?.t||{"desistência":"Desistência",acordo:"Acordo",tempo:"Tempo esgotado"}[room.reason]}}});
    if (tab==="online"&&onlineRoom.room?.code===room.code&&!roomBusy()) roomRender(); // now it can be reviewed
  } catch (_) {
    savedRooms.delete(room.code);
    historyStatus();
  }
}
