/* SPDX-License-Identifier: AGPL-3.0-only */
/* A game in the house. A computer or an Android phone (lan-host.js) keeps the rooms. A page that came from it talks to it directly; the Android app and the
   computer program have their own road (NativeLan.java, desktop/lan-host.cjs), which only reaches a private address, only the
   game service, and only with the session of the house: the account never goes there. */
Object.assign(UI_MESSAGES,{
  "Entrar pelo endereço":["Join by address","Entrar con la dirección"],"Endereço do outro aparelho":["Address of the other device","Dirección del otro aparato"],
  "No outro aparelho, abra o LanceMate, toque em Jogar, Mesma rede, e em Abrir salas aqui. Ele mostra o endereço.":["On the other device, open LanceMate, tap Play, Same network, and Open rooms here. It shows the address.","En el otro aparato, abre LanceMate, toca Jugar, Misma red, y Abrir salas aquí. Muestra la dirección."],
  "Conectar":["Connect","Conectar"],"Conectando…":["Connecting…","Conectando…"],
  "Abrir as salas neste aparelho":["Open the rooms on this device","Abrir las salas en este aparato"],"Abrir salas aqui":["Open rooms here","Abrir salas aquí"],
  "Os outros aparelhos da mesma rede entram pelo endereço que vai aparecer.":["The other devices on the same network join with the address that will appear.","Los otros aparatos de la misma red entran con la dirección que aparecerá."],
  "Endereço para os outros aparelhos":["Address for the other devices","Dirección para los otros aparatos"],
  "No app, digite este endereço. Sem o app, abra {address} no navegador.":["In the app, type this address. Without the app, open {address} in the browser.","En la app, escribe esta dirección. Sin la app, abre {address} en el navegador."],
  "Deixe o LanceMate aberto neste celular até o fim da partida. Se ele sair da tela por muito tempo, o Android para as salas.":["Keep LanceMate open on this phone until the end of the game. If it leaves the screen for long, Android stops the rooms.","Deja LanceMate abierto en este móvil hasta el final de la partida. Si sale de la pantalla mucho tiempo, Android detiene las salas."],
  "No outro aparelho, em Mesma rede, digite este endereço.":["On the other device, in Same network, type this address.","En el otro aparato, en Misma red, escribe esta dirección."],
  "Fechar as salas":["Close the rooms","Cerrar las salas"],"Fechar as salas?":["Close the rooms?","¿Cerrar las salas?"],"As partidas abertas nesta rede acabam sem resultado.":["The games open on this network end without a result.","Las partidas abiertas en esta red terminan sin resultado."],
  "Trocar de endereço":["Change address","Cambiar de dirección"],"Conectado a {address}":["Connected to {address}","Conectado a {address}"],"Rede deste aparelho":["Network of this device","Red de este aparato"],
  "Digite só os números que o outro aparelho mostra, como 192.168.0.10.":["Type only the numbers the other device shows, such as 192.168.0.10.","Escribe solo los números que muestra el otro aparato, como 192.168.0.10."],
  "Não achei o LanceMate nesse endereço. Confira se as salas estão abertas no outro aparelho e se os dois estão no mesmo Wi‑Fi. Uma rede de visitantes ou o firewall do computador também podem barrar.":["LanceMate was not found at that address. Check that the rooms are open on the other device and that both are on the same Wi‑Fi. A guest network or the firewall of a computer can also block it.","No encontré LanceMate en esa dirección. Comprueba que las salas estén abiertas en el otro aparato y que los dos estén en el mismo Wi‑Fi. Una red de invitados o el firewall del ordenador también pueden bloquearlo."],
  "Esse endereço respondeu, mas não é uma sala do LanceMate.":["That address answered, but it is not a LanceMate room.","Esa dirección respondió, pero no es una sala de LanceMate."],
  "Este aparelho não está em uma rede da casa. Ligue o Wi‑Fi ou o cabo e tente de novo.":["This device is not on a home network. Turn on the Wi‑Fi or plug in the cable and try again.","Este aparato no está en una red de la casa. Activa el Wi‑Fi o conecta el cable e inténtalo de nuevo."],
  "Não foi possível abrir as salas neste aparelho.":["The rooms could not be opened on this device.","No fue posible abrir las salas en este aparato."],
  "O outro aparelho fechou as salas ou foi reiniciado. Conecte de novo.":["The other device closed the rooms or was restarted. Connect again.","El otro aparato cerró las salas o se reinició. Conéctate de nuevo."],
  "O navegador não deixa o site conversar com a rede da casa. Use o app do Android ou do computador, ou abra aqui o endereço que o computador mostrar.":["The browser does not let the website talk to the network of the house. Use the Android or the computer app, or open here the address the computer shows.","El navegador no deja que el sitio hable con la red de la casa. Usa la app de Android o del ordenador, o abre aquí la dirección que muestre el ordenador."],
  "Um dos dois aparelhos abre as salas, e pode ser um celular. Os dois jogam pelo mesmo Wi‑Fi, sem internet.":["One of the two devices opens the rooms, and it can be a phone. Both play over the same Wi‑Fi, without internet.","Uno de los dos aparatos abre las salas, y puede ser un móvil. Los dos juegan por el mismo Wi‑Fi, sin internet."]
});
const lanRoad=(()=>{
  const calls=new Map(), desktop=window.LanceDesktopLan, android=window.LanceLan, host=desktop??lanHouse.host, KEYS={address:"lcLanAddress",token:"lcLanToken"};
  let next=0, address="", draft="", own={address:"",addresses:[]}, busy=false, error="";
  window.lanceLanReady=(id,status,text)=>{const done=calls.get(id);calls.delete(id);done?.({status,text});};
  const app=Boolean(desktop||android);
  // Of a page that came from the computer, each tab is a player; in the app the game has to survive Android closing it.
  const shelf=()=>app?localStorage:sessionStorage;
  const read=key=>{try {return shelf().getItem(key)||"";} catch (_) {return "";}};
  const write=(key,value)=>{try {if (value) shelf().setItem(key,value);else shelf().removeItem(key);} catch (_) {}};
  /* "http://192.168.0.10:8780/" as a person may paste it, in the form the road takes. */
  function clean(typed) {
    const text=String(typed).trim().replace(/^http:\/\//i,"").replace(/\/+$/,"").replace(/,/g,".").replace(/:8780$/,"");
    const parts=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?::(\d{4,5}))?$/.exec(text);
    if (!parts) return "";
    const [first,second,third,last]=parts.slice(1,5).map(Number), port=Number(parts[5]??8780);
    const house=first===10||first===192&&second===168||first===172&&second>=16&&second<=31;
    return house&&Math.max(second,third,last)<256&&port>=1024&&port<=65535?[first,second,third,last].join(".")+(parts[5]?":"+port:""):"";
  }
  function send(where,token,body,signal) {
    if (desktop) return desktop.send(where,token,body);
    return new Promise((ready,fail)=>{
      const id=++next, stop=()=>{if (calls.delete(id)) {android.cancel(id);fail(new DOMException("Cancelado.","AbortError"));}};
      if (signal?.aborted) return fail(new DOMException("Cancelado.","AbortError"));
      calls.set(id,answer=>{signal?.removeEventListener("abort",stop);ready(answer);});
      signal?.addEventListener("abort",stop,{once:true});
      if (!android.send(id,where,token,body)) {calls.delete(id);ready({status:0,text:""});}
    });
  }
  async function post(data,signal,token="") {
    const {status,text}=await send(address,token,JSON.stringify(data),signal);
    if (signal?.aborted) throw new DOMException("Cancelado.","AbortError");
    if (!status) throw new Error("Rede local indisponível.");
    return {ok:status>=200&&status<300,status,json:async()=>JSON.parse(text)};
  }
  /* One touch: is it LanceMate, and a session of this device there. The session kept from before goes on when it still counts. */
  async function connect(typed) {
    const state=onlineRoom, epoch=state.epoch, where=clean(typed);
    draft=String(typed);error="";
    if (!where) {error="Digite só os números que o outro aparelho mostra, como 192.168.0.10.";roomRender();return false;}
    busy=true;roomRender();
    try {
      const {status,text}=await send(where,"","");
      let known=false;try {known=status===200&&JSON.parse(text).protocol===1;} catch (_) {}
      if (epoch!==state.epoch||!state.lan) return false;
      if (!known) {error=status?"Esse endereço respondeu, mas não é uma sala do LanceMate.":"Não achei o LanceMate nesse endereço. Confira se as salas estão abertas no outro aparelho e se os dois estão no mesmo Wi‑Fi. Uma rede de visitantes ou o firewall do computador também podem barrar.";return false;}
      const same=read(KEYS.address)===where, kept=same?read(KEYS.token):"";
      if (!same) {write(KEYS.token,"");roomRemember("");}
      address=where;draft="";write(KEYS.address,where);
      state.session=/^[0-9a-f]{48}$/.test(kept)?{token:kept}:null;
      state.lanReady=true;state.error="";
      if (!state.session) await lanConnect();
      if (!state.session) {state.lanReady=false;error=state.error||"Não foi possível entrar no servidor local.";state.error="";}
      return state.lanReady&&Boolean(state.session);
    } catch (_) {error="Não achei o LanceMate nesse endereço. Confira se as salas estão abertas no outro aparelho e se os dois estão no mesmo Wi‑Fi. Uma rede de visitantes ou o firewall do computador também podem barrar.";return false;}
    finally {busy=false;if (epoch===state.epoch) {if (state.lanReady&&state.session) void roomEnterLan();else roomRender();}}
  }
  async function open(wanted) {
    if (busy) return;
    busy=true;error="";roomRender();
    const already=Boolean(own.address);
    try {own=await host.start(wanted||"");} catch (_) {}
    busy=false;
    // Rooms just opened know nobody: the session kept from another time does not count there.
    if (own.address&&!already) {write(KEYS.token,"");roomRemember("");}
    if (own.address) return connect(own.address);
    error=own.addresses.length?"Não foi possível abrir as salas neste aparelho.":"Este aparelho não está em uma rede da casa. Ligue o Wi‑Fi ou o cabo e tente de novo.";roomRender();
  }
  async function close() {
    if (!await appWindows.ask({title:"Fechar as salas?",text:"As partidas abertas nesta rede acabam sem resultado.",yes:"Fechar as salas"})) return;
    own=await host.stop();roomPause();onlineRoom.pending=false;leave();
  }
  function leave(message="") {
    const state=onlineRoom;
    if (state.pending&&!message) return;
    draft=read(KEYS.address);error=message;address="";write(KEYS.token,"");roomRemember("");
    state.session=null;state.room=state.position=null;state.lanReady=false;state.error="";
    roomRender();
  }
  /* The door: where the rooms are. */
  function door(target,back) {
    const field=draft||read(KEYS.address);
    target.innerHTML='<div class="lan-door">'+(host?'<section class="settings-card lan-card"><h2>'+uiText("Abrir as salas neste aparelho")+'</h2><p>'+uiText("Os outros aparelhos da mesma rede entram pelo endereço que vai aparecer.")+'</p>'+
      (own.addresses.length>1?'<label>'+uiText("Rede deste aparelho")+'<select id="lanOwn">'+own.addresses.map(item=>'<option>'+escapeHTML(item)+'</option>').join("")+'</select></label>':"")+
      '<button type="button" class="primary" id="lanHost">'+uiText("Abrir salas aqui")+'</button></section>':"")+
      '<form class="settings-card lan-card" id="lanDoor" novalidate><h2>'+uiText("Entrar pelo endereço")+'</h2><p id="lanHelp">'+uiText("No outro aparelho, abra o LanceMate, toque em Jogar, Mesma rede, e em Abrir salas aqui. Ele mostra o endereço.")+'</p>'+
      '<label>'+uiText("Endereço do outro aparelho")+'<input id="lanAddress" type="text" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="192.168.0.10" aria-describedby="lanHelp lanError"></label>'+
      '<p class="lan-error" id="lanError" role="alert">'+(error?uiText(error):"")+'</p><button class="'+(host?"":"primary")+'" id="lanJoin">'+uiText(busy?"Conectando…":"Conectar")+'</button>'+
      '<p class="lan-note">'+uiText("Use uma rede de confiança. A partida passa pelo aparelho que abriu as salas, sem criptografia.")+'</p></form></div>'+back;
    const input=$("#lanAddress");input.value=field;input.oninput=()=>{draft=input.value;$("#lanError").textContent="";input.removeAttribute("aria-invalid");};
    if (error) input.setAttribute("aria-invalid","true");
    target.querySelectorAll("#lanHost,#lanJoin").forEach(button=>{button.disabled=busy;});
    if ($("#lanHost")) $("#lanHost").onclick=()=>open($("#lanOwn")?.value);
    $("#lanDoor").onsubmit=event=>{event.preventDefault();if (!busy) void connect(input.value);};
  }
  /* Above the rooms: where this device is, and the address to give the others. */
  function bar() {
    if (!app) return "";
    const hosting=own.address&&own.address===address, whole="http://"+address+(address.includes(":")?"":":8780");
    return hosting?'<section class="settings-card lan-card lan-host"><h2>'+uiText("Endereço para os outros aparelhos")+'</h2><output class="lan-address">'+escapeHTML(address)+'</output><p>'+(desktop?uiText("No app, digite este endereço. Sem o app, abra {address} no navegador.",{address:'<b>'+escapeHTML(whole)+'</b>'}):uiText("No outro aparelho, em Mesma rede, digite este endereço.")+" "+uiText("Deixe o LanceMate aberto neste celular até o fim da partida. Se ele sair da tela por muito tempo, o Android para as salas."))+'</p><button type="button" id="lanClose">'+uiText("Fechar as salas")+'</button></section>':
      '<div class="lan-where"><span>'+uiText("Conectado a {address}",{address:escapeHTML(address)})+'</span><button type="button" id="lanLeave">'+uiText("Trocar de endereço")+'</button></div>';
  }
  function bindBar() {if ($("#lanClose")) $("#lanClose").onclick=()=>void close();if ($("#lanLeave")) $("#lanLeave").onclick=()=>leave();}
  /* Coming to the screen: the computer of the last time is tried by itself, without a word when it does not answer. */
  async function enter() {
    if (host) try {own=await host.state();} catch (_) {}
    const where=address||own.address||(read(KEYS.token)?read(KEYS.address):"");
    if (where) await connect(where);else roomRender();
  }
  return {app,shelf,KEYS,read,write,clean,post,connect,enter,leave,door,bar,bindBar,get address() {return address;}};
})();
async function lanFetch(data,signal,token) {
  const headers={"Content-Type":"application/json"};
  if (token) headers.Authorization="Bearer "+token;
  const response=lanRoad.app?await lanRoad.post(data,signal,token):await fetch("./lan-api",{method:"POST",headers,body:JSON.stringify(data),signal,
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
    lanRoad.write(lanRoad.KEYS.token,token);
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
      uiText("Use uma rede de confiança. A partida passa pelo aparelho que abriu as salas, sem criptografia.")+'</p>'+
      '<button class="primary" id="lanConnect"'+(state.pending?' disabled':'')+'>'+uiText("Entrar na rede local")+'</button></section>'+alert+buttonBack;
    $("#lanConnect").onclick=lanConnect;
    return;
  }
  target.innerHTML=lanRoad.bar()+'<section class="settings-card lan-card"><h2>'+uiText("Nova partida")+'</h2>'+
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
  bindRoomInvite();lanRoad.bindBar();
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
      time:ONLINE_PACES[roomPace(room)]||(lan?"Mesma rede":"Online"),
      ...lan?{}:{finish:{w:room.result==="1-0"?"w":room.result==="0-1"?"b":null,headline:result,reason:chessEndInfo(position)?.t||{"desistência":"Desistência",acordo:"Acordo",tempo:"Tempo esgotado"}[room.reason]}}});
    if (tab==="online"&&onlineRoom.room?.code===room.code&&!roomBusy()) roomRender(); // now it can be reviewed
  } catch (_) {
    savedRooms.delete(room.code);
    historyStatus();
  }
}
