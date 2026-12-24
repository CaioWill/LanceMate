/* SPDX-License-Identifier: AGPL-3.0-only */
const ONLINE_PACES={bullet:"Bullet",blitz:"Blitz",rapid:"Rápida",classic:"Clássica"};
const ONLINE_CLOCKS={bullet:"1+1",blitz:"3+2",rapid:"10+0",classic:"30+15"};
const savedOnlineLobby=readSaved("lcOnlineLobby",{});
let accountSignupView=false;
let roomSessionValue=null,lanSessionValue=null;
const onlineRoom={config:null,get session(){return this.lan?lanSessionValue:roomSessionValue},set session(value){
  if(this.lan){if(value!==lanSessionValue){lanSessionValue=value;recognitionBoundary();}return;}
  if(value!==roomSessionValue){const prior=roomSessionValue;roomSessionValue=value;recognitionBoundary();if(value)keepAccountSession(value);if(prior&&prior.userId!==value?.userId&&typeof notifications!=="undefined")notifications.forgetAccount();}
},room:null,position:null,error:"",pending:false,
  poll:0,tick:0,epoch:0,request:null,received:0,connected:false,queued:false,rematchUntil:0,
  simultaneous:null,simulSetup:false,simulAuto:true,simulOptions:[{side:"w",speed:"rapid"},{side:"b",speed:"rapid"}],
  lan:false,lanReady:false,networkOrigin:null,accountView:false,accountReturn:null,searchIntent:false,privateOptions:false,inviteDraft:"",
  lobby:{speed:Object.hasOwn(ONLINE_PACES,savedOnlineLobby.speed) ? savedOnlineLobby.speed : "rapid",
    side:"w",competitive:savedOnlineLobby.competitive===true}};

function saveOnlineLobby() {
  const {speed,competitive}=onlineRoom.lobby;
  try {writeSaved("lcOnlineLobby",{speed,competitive});} catch (_) {}
  applyPrefs();
}

function startMatchSearch() {
  if (!onlineRoom.session||onlineRoom.lan||onlineRoom.accountView||onlineRoom.pending) return;
  if (roomWaits()) {onlineRoom.searchIntent=true;return resumeMatchSearch();}
  const {speed,competitive}=onlineRoom.lobby;
  saveOnlineLobby();
  return roomSend({type:"matchmake",speed,competitive});
}

function roomConfig(config) {
  try {
    const url=new URL(config.url);
    if (url.protocol!=="https:"||!/^([a-z0-9]+)\.supabase\.co$/.test(url.hostname)||
      url.pathname!=="/"||url.search||url.hash||url.port||url.username||url.password||
      !/^sb_publishable_[A-Za-z0-9_-]{15,180}$/.test(config.publishableKey)) return null;
    return {url:url.origin,key:config.publishableKey,allowSignUp:config.allowSignUp===true,realtime:config.realtime===true,
      googleOAuth:config.googleOAuth===true&&config.allowSignUp!==true,
      emailRecovery:config.emailRecovery===true,
      emailSignupCode:config.emailSignupCode===true&&config.allowSignUp===true,
      community:config.community===true};
  } catch (_) { return null; }
}
async function roomFetch(path, data, signal, token, details=false, config=onlineRoom.config) {
  if (onlineRoom.lan||!config) throw new Error("Serviço indisponível.");
  // Native transport is bound to the APK's project, never a dynamic destination.
  if (window.LanceOnline && config!==onlineRoom.config) throw new DOMException("Configuração alterada.","AbortError");
  const {url,key}=config;
  const headers={"Content-Type":"application/json",apikey:key};
  if (token) headers.Authorization="Bearer "+token;
  const body=JSON.stringify(data);
  const response=window.LanceOnline?await nativeOnlineExchange(path,body,signal,token):
    await fetch(url+path,{method:path==="/auth/v1/user"?"PUT":"POST",headers,body,
      signal,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
  if (!response.ok) {
    const error=new Error(({401:"Sua sessão expirou. Entre novamente.",403:"Esta origem não está autorizada.",
      404:"Sala indisponível.",409:"A ação não foi aceita. Confira a posição atual.",
      429:"Limite temporário. Aguarde um pouco."})[response.status]||"O serviço está indisponível.");
    const database=path.startsWith("/rest/v1/rpc/"); // its own codes say what happened
    if (database) {
      const failure=await response.json().catch(()=>null);
      if (typeof failure?.code==="string"&&/^[0-9A-Z]{5}$/.test(failure.code)) error.code=failure.code;
    } else if (details&&(response.status===400||response.status===409||
        (response.status===429&&path==="/functions/v1/rooms?community=1"))) {
      const body=await response.json().catch(()=>null);
      if (typeof body?.error==="string"&&body.error.length<=180) error.message=body.error;
    }
    error.status=response.status; throw error;
  }
  return response.status===204?null:response.json();
}
function roomSession(result) {
  if (typeof result.access_token!=="string"||!result.access_token||result.access_token.length>8192) {
    throw new Error("Sessão indisponível.");
  }
  const session={token:result.access_token};
  const userId=result.user?.id;
  if (typeof userId==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(userId)) {
    session.userId=userId;
  }
  if (Array.isArray(result.user?.identities)) {
    session.googleLinked=result.user.identities.some(identity=>identity?.provider==="google");
  }
  if (typeof result.refresh_token==="string"&&result.refresh_token.length>0&&
      result.refresh_token.length<=2048&&Number.isSafeInteger(result.expires_in)&&result.expires_in>0) {
    session.refreshToken=result.refresh_token;
    session.expiresAt=Date.now()+result.expires_in*1000;
  }
  if(typeof recognitionRememberGrant==="function")recognitionRememberGrant(session);
  return session;
}
// Sessions read back from storage must not overwrite a newer grant.
const restoredSessions=new WeakSet();
function accountGrant(session,config=onlineRoom.config) {
  return {version:1,project:config.url,config,token:session.token,refreshToken:session.refreshToken,
    expiresAt:session.expiresAt,userId:session.userId,googleLinked:session.googleLinked===true};
}
function keepAccountSession(session) {
  if (typeof accountSession!=="undefined"&&session.refreshToken&&session.userId&&onlineRoom.config&&
      !restoredSessions.has(session)) void accountSession.save(accountGrant(session));
}
function authSessionId(token) {
  try {return JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).session_id??null;}
  catch (_) {return null;}
}
// Another tab of the same sign-in already exchanged the refresh token.
function adoptAccountGrant(session,grant,config) {
  if (!grant||grant.userId!==session.userId||grant.project!==config?.url||
      grant.refreshToken===session.refreshToken||authSessionId(grant.token)!==authSessionId(session.token)) return false;
  Object.assign(session,{token:grant.token,refreshToken:grant.refreshToken,expiresAt:grant.expiresAt});
  if(typeof recognitionRememberGrant==="function")recognitionRememberGrant(session);
  return true;
}
async function exchangeRefreshToken(session,config,previous) {
  if (adoptAccountGrant(session,await accountSession.read(),config)&&Date.now()+30000<session.expiresAt) return;
  const used=session.refreshToken;
  let result;
  try {
    result=await roomFetch("/auth/v1/token?grant_type=refresh_token",
      {refresh_token:used},AbortSignal.timeout(10000),undefined,false,config);
  } catch (error) {
    // Only an explicit refusal ends the stored sign-in; a lost network keeps it.
    if (![400,401,403].includes(error.status)) throw error;
    if (adoptAccountGrant(session,await accountSession.read(),config)) return;
    await accountSession.refuse(used);
    throw error;
  }
  const updated=roomSession(result);
  if (!updated.refreshToken||!session.userId||updated.userId!==session.userId||
      onlineRoom.config!==config||onlineRoom.session!==previous) {
    // A response for a different identity must never replace the session.
    if (updated.token!==onlineRoom.session?.token) void revokeAuthGrant(updated,config);
    const invalid=new Error("Sessão indisponível."); invalid.status=401; throw invalid;
  }
  Object.assign(session,updated);
  await accountSession.rotate(used,accountGrant(session,config));
}
async function revokeAuthGrant(session,config) {
  if (!session?.token||session.token===onlineRoom.session?.token) return;
  await roomFetch("/auth/v1/logout?scope=local",{},AbortSignal.timeout(4000),session.token,false,config).catch(()=>{});
}
function roomRefreshSession(session,detached=false) {
  if (onlineRoom.session!==session&&!(detached&&onlineRoom.session===null)) return Promise.reject(new DOMException("Sessão encerrada.","AbortError"));
  if (!session.refreshing) {
    // Auth rotates the refresh token. All requests for this session share the same exchange.
    const config=onlineRoom.config, previous=onlineRoom.session;
    session.refreshing=(async()=>{
      try {
        await accountSession.exclusive(()=>exchangeRefreshToken(session,config,previous));
      } catch (error) {
        if (![400,401,403].includes(error.status)) throw error;
        const expired=new Error("Sua sessão expirou. Entre novamente.");
        expired.status=401;
        throw expired;
      } finally {
        delete session.refreshing;
      }
    })();
  }
  return session.refreshing;
}
async function roomAuthorized(path,data,signal,session,details=false) {
  if(onlineRoom.lan||!session)throw new DOMException("Modalidade incompatível.","AbortError");
  const config=onlineRoom.config;
  function checkSession() {
    signal.throwIfAborted();
    if (onlineRoom.session!==session||onlineRoom.config!==config) throw new DOMException("Sessão encerrada.","AbortError");
  }
  checkSession();
  if (session.refreshToken&&Date.now()+30000>=session.expiresAt) {
    try {await roomRefreshSession(session);}
    catch (error) {if (error.status===401||Date.now()>=session.expiresAt) throw error;}
    checkSession();
  }
  const sentToken=session.token;
  try {
    const result=await roomFetch(path,data,signal,sentToken,details,config); checkSession(); return result;
  } catch (error) {
    if (error.status!==401||!session.refreshToken) throw error;
    // The rooms endpoint authenticates before it processes an action.
    checkSession();
    if (sentToken===session.token) await roomRefreshSession(session);
    checkSession();
    const result=await roomFetch(path,data,signal,session.token,details,config); checkSession(); return result;
  }
}
/* The room of a game by invitation is only found by its code, so the code waits here until the game ends: Android may end the app in
   the middle, and the clock on the server goes on. A room of the local network lives as long as this window. */
const roomShelf=()=>onlineRoom.lan?[sessionStorage,"lcLanRoom"]:[localStorage,"lcRoom"];
function roomRemember(code) {
  try {
    const [shelf,key]=roomShelf();
    if (code) shelf.setItem(key,code); else shelf.removeItem(key);
  } catch (_) {}
}
function roomRemembered() {
  try { const [shelf,key]=roomShelf(),code=shelf.getItem(key)||""; return /^[0-9a-f]{24}$/.test(code)?code:""; }
  catch (_) { return ""; }
}
const roomWaits=()=>!onlineRoom.lan&&Boolean(onlineRoom.session&&roomRemembered());
// True when back in that room, or while the code still waits for the network. Nothing else may take its place before that.
async function roomReturn() {
  const state=onlineRoom, epoch=state.epoch, code=roomRemembered();
  if (!code) return false;
  await roomSend({type:"state",code});
  return state.epoch!==epoch||Boolean(state.room||roomRemembered());
}
async function roomEnter() {
  const state=onlineRoom;
  if (await roomReturn()) return;
  if (tab==="online"&&state.session&&!state.room) {state.error="";await roomSend({type:"matchState"});}
}
function roomPause() {
  accountSignupView=false;
  stopGoogleAccount();
  onlineRoom.searchIntent=false;
  clearPremove();
  if (sharedStudy.active) resetSharedStudy();
  closeSocialDialog();
  onlineRoom.epoch++;
  onlineRoom.request?.abort();
  onlineRoom.pending=false;
  clearTimeout(onlineRoom.poll);
  clearInterval(onlineRoom.tick);
  roomRealtimeClose();
}
async function roomLogout() {
  const session=onlineRoom.session;
  if (!session) return;
  stopGoogleAccount();
  onlineRoom.searchIntent=false;
  const epoch=++onlineRoom.epoch, config=onlineRoom.config;
  // Forget the stored sign-in first, so closing the app now still signs out.
  void accountSession.signOut();
  onlineRoom.session=null;
  onlineRoom.inviteDraft="";
  onlineRoom.room=onlineRoom.position=onlineRoom.simultaneous=null;
  onlineRoom.queued=onlineRoom.simulSetup=onlineRoom.connected=false;
  onlineRoom.rematchUntil=0;
  onlineRoom.error="";
  clearTimeout(onlineRoom.poll);
  roomRealtimeClose();
  roomRemember("");
  roomRender();
  try {
    if (session.refreshing) await session.refreshing.catch(()=>{});
    else if (session.refreshToken&&Date.now()>=session.expiresAt&&onlineRoom.session===null&&onlineRoom.config===config) await roomRefreshSession(session,true);
    if (session.token===onlineRoom.session?.token) return;
    await roomFetch("/auth/v1/logout?scope=local",{},AbortSignal.timeout(8000),session.token,false,config);
  } catch (error) {
    if ([401,403,404].includes(error.status)||onlineRoom.epoch!==epoch||onlineRoom.session||onlineRoom.pending) return;
    onlineRoom.error="O serviço está indisponível.";
    roomRender();
  }
}
// Transport changes are explicit. Do not transfer a cloud bearer or room to LAN.
function roomTransport(lan){
 const state=onlineRoom;
 if(state.lan===lan)return true;
 if(state.room&&state.room.status!=="over"||state.queued||state.simultaneous||state.pending)return false;
 roomPause();
 state.room=state.position=null;state.connected=false;state.error="";state.inviteDraft="";state.privateOptions=false;
 state.lan=lan;state.lanReady=false;
 recognitionBoundary();
 return true;
}
function returnFromNetwork(){
 const origin=onlineRoom.networkOrigin,ret=onlineRoom.networkReturn;
 onlineRoom.networkOrigin=onlineRoom.networkReturn=null;
 selectTab("jogar");
 if(origin&&ret&&playerIdentity.sameReturnOwner(ret.identity,playerIdentity.capture())&&ret.restore===restoreMarker()){
  setup.mode=origin;setupTimes();const target=document.getElementById(ret.focus);
  (target&&!target.disabled&&target.getClientRects().length?target:$("#networkSetupOpen"))?.focus({preventScroll:true});
 }
}
async function roomOpen() {
 const state=onlineRoom,epoch=state.epoch;
 if(state.lan)state.lanReady=false;
 roomRender();
 if(state.lan){
  if(location.protocol==="http:"&&!window.LanceFiles){
   try{
    const response=await fetch("./lan-api",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(2000)});
    const local=response.ok&&(await response.json()).protocol===1;
    if(epoch!==state.epoch||tab!=="online"||!state.lan)return;
    state.lanReady=local;
    if(local&&!state.session){const token=sessionStorage.getItem("lcLanToken");if(/^[0-9a-f]{48}$/.test(token))state.session={token};}
   }catch(_){}
  }
  if(epoch!==state.epoch||tab!=="online"||!state.lan)return;
  if(!state.lanReady){roomRender();return;}
 }else if(!state.config&&(!window.LanceFiles||window.LanceOnline)){
  try{
   const response=await fetch("./raw/online.json");
   const config=roomConfig(await response.json());
   if(epoch===state.epoch&&tab==="online"&&!state.lan&&!state.config)state.config=config;
  }catch(_){}
 }
 if(epoch!==state.epoch)return;
  if (tab!=="online") return;
  if (onlineRoom.accountView) {roomRender();return;}
  onlineRoom.tick=setInterval(roomClocks,200);
  if (onlineRoom.session&&onlineRoom.searchIntent&&!onlineRoom.lan) {
    await resumeMatchSearch();
    return;
  }
  if (onlineRoom.simultaneous) roomSend({type:"simulState"});
  else if (onlineRoom.room) roomSend({type:"state"});
  else if (onlineRoom.lan&&onlineRoom.session) {
    const code=roomRemembered();
    if (code) roomSend({type:"state",code});
    else roomRender();
  }
  else if (onlineRoom.session&&!onlineRoom.simulSetup) roomEnter();
  else roomRender();
}
async function resumeMatchSearch() {
  const state=onlineRoom, epoch=state.epoch;
  if (!state.searchIntent||!state.session||state.lan||state.accountView) return;
  state.searchIntent=false;
  if (state.simultaneous) return roomSend({type:"simulState"});
  if (state.room?.status==="playing"||state.room?.status==="waiting") return roomSend({type:"state"});
  if (!state.room&&await roomReturn()) return;
  state.room=state.position=null;
  const found=await roomSend({type:"matchState"});
  if (state.epoch===epoch&&tab==="online"&&found&&state.session&&!state.queued&&
      (!state.room||state.room.status==="over")) {
    state.room=state.position=null;
    roomRemember("");
    await startMatchSearch();
  }
}
function roomBoard(data) {
  if (!data||!/^[0-9a-f]{24}$/.test(data.code)||!["w","b"].includes(data.side)||
    !["waiting","playing","over"].includes(data.status)||!Number.isSafeInteger(data.revision)||
      (data.simul_board!=null&&(!Number.isInteger(data.simul_board)||data.simul_board<1||data.simul_board>4))||
    !["w","b"].includes(data.turn)||!Array.isArray(data.moves)||data.moves.length>700 ||
    !["w","b"].every(side=>Number.isFinite(data.clock?.[side])&&data.clock[side]>=0)) {
    throw new Error("A sala retornou um estado inválido.");
  }
  const position=new Chess();
  for (const uci of data.moves) {
    if (typeof uci!=="string"||!/^([a-h][1-8]){2}[qrbn]?$/.test(uci)||!position.move(U(uci))) {
      throw new Error("A sala retornou um lance inválido.");
    }
  }
  if (position.turn()!==data.turn) throw new Error("A sala retornou um turno inválido.");
  return {room:data,position,received:performance.now()};
}
// Only tell the player what happened while the app was in the background.
function noticeRoom(previous,room) {
  if (typeof notifications==="undefined"||onlineRoom.lan||room.status!=="playing") return;
  const same=previous?.code===room.code;
  if (same?previous.status==="waiting":onlineRoom.queued) notifications.notify("matched",{key:"matched:"+room.code,hiddenOnly:true});
  else if (same&&room.turn===room.side&&previous.turn!==room.side)
    notifications.notify("turn",{key:"turn:"+room.code+":"+room.revision,hiddenOnly:true});
}
function roomPosition(board) {
  const {room:data,position,received}=board;
  const sameBoard=onlineRoom.room?.code===data.code&&onlineRoom.position?.fen()===position.fen();
  if (onlineRoom.room?.code===data.code&&onlineRoom.room.revision>data.revision) return;
  if (data.code===onlineRoom.room?.code&&data.players===undefined) data.players=onlineRoom.room.players;
  if (data.players&&data.occupied) {
    data.players={w:data.occupied.w?data.players.w:null,b:data.occupied.b?data.players.b:null};
  }
  const previous=onlineRoom.room;
  if (previous?.code!==data.code) clearPremove();
  noticeRoom(previous,data);
  if (data.status==="over"&&data.result&&(
    previous?.code!==data.code||previous.status!=="over"||
    previous.rematch!==data.rematch&&["sent","received"].includes(data.rematch)
  )) onlineRoom.rematchUntil=performance.now()+125000;
  onlineRoom.room=data;
  onlineRoom.position=position;
  onlineRoom.connected=true;
  onlineRoom.received=received;
  if (!onlineRoom.simultaneous) roomRemember(onlineRoom.lan||data.status!=="over"?data.code:"");
  g=position;
  flip=data.side==="b";
  if (!sameBoard) { sel=null;hint=null;arrows=[];AN=null; }
  if (onlineRoom.lan&&data.status==="over") saveLanMatch(data,position);
}
function roomSchedule() {
  clearTimeout(onlineRoom.poll);
  if (sharedStudy.active) return;
  roomRealtimeUpdate();
  if (tab!=="online"||!onlineRoom.session) return;
  const realtime=roomRealtime;
  if (realtime?.topic==="realtime:lance-social") return;
  if (realtime?.dirty) {
    const type=onlineRoom.queued?"matchState":onlineRoom.simultaneous?"simulState":"state";
    onlineRoom.poll=setTimeout(()=>roomSend({type}),200);
    return;
  }
  const fallback=realtime?.ready&&onlineRoom.connected?12000:0;
  if (onlineRoom.queued) onlineRoom.poll=setTimeout(()=>roomSend({type:"matchState"}),fallback||6000);
  else if (onlineRoom.simultaneous) {
    if (onlineRoom.simultaneous.some(board=>board.room.status!=="over")) {
      onlineRoom.poll=setTimeout(()=>roomSend({type:"simulState"}),fallback||(onlineRoom.connected?4000:8500));
    }
  }
  else if (onlineRoom.room&&onlineRoom.room.status!=="over") {
    const delay=onlineRoom.lan?(onlineRoom.connected?1800:3000):fallback||(onlineRoom.connected?5500:8500);
    onlineRoom.poll=setTimeout(()=>roomSend({type:"state"}),delay);
  } else if (onlineRoom.room?.result&&onlineRoom.room.rematch!=="unavailable"&&performance.now()<onlineRoom.rematchUntil) {
    onlineRoom.poll=setTimeout(()=>roomSend({type:"state"}),6500);
  } else if (!onlineRoom.room&&!onlineRoom.connected&&!onlineRoom.accountView&&!onlineRoom.simulSetup&&roomWaits()) {
    onlineRoom.poll=setTimeout(roomEnter,5500); // its clock goes on at the server: keep trying without being asked
  }
}
async function roomSend(action) {
  const state=onlineRoom;
  if (!state.session||state.pending) return;
  if (roomRealtime) roomRealtime.dirty=false;
  clearTimeout(state.poll);
  const epoch=state.epoch, controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  state.request=controller;
  state.pending=true;
  if (!["state","matchState","simulState"].includes(action.type)) roomRender();
  try {
    const request={code:state.room?.code,revision:state.room?.revision,
      details:!state.room?.players||state.room.status==="waiting",...action};
    if(state.lan&&!state.lanReady)throw new Error("Rede local indisponível.");
    const data=state.lan?await lanFetch(request,controller.signal,state.session.token):
      await roomAuthorized("/functions/v1/rooms",request,controller.signal,state.session,
        action.type==="matchmake"||action.type.startsWith("rematch")||action.type.startsWith("simul")||action.type==="state"&&Boolean(action.code));
    if (state.epoch!==epoch) return;
    if (data.queue==="waiting"||data.queue==="idle") {
      const wasQueued=state.queued;
      state.queued=data.queue==="waiting";
      state.connected=true;
      if (data.queue==="idle"&&action.type==="matchState"&&wasQueued) {
        state.error="A busca expirou. Inicie uma nova busca quando quiser.";
        return;
      }
    } else if (action.type==="simulCreate"||action.type==="simulState") {
      simulReceive(data.boards,state.simultaneous===null);
    } else {
      const board=roomBoard(data);
      if (state.simultaneous) {
        const boards=state.simultaneous.map(entry=>entry.room.code===data.code?board:entry);
        simulSelect(boards,action.type==="move"||data.status==="over");
      } else roomPosition(board);
      state.queued=false;
    }
    state.error="";
    if(action.type==="join") state.inviteDraft="";
    return true;
  } catch (error) {
    if (state.epoch!==epoch) return;
    if (error.status===401) {
      state.session=null;
      state.inviteDraft="";
      state.room=null;
      state.position=null;
      state.simultaneous=null;
      state.queued=false;
      if (state.lan) {
        roomRemember("");
        try { sessionStorage.removeItem("lcLanToken"); } catch (_) {}
      }
    } else if (state.lan&&error.status===404) {
      if (action.type==="state") {state.room=state.position=null;roomRemember("");}
    } else if (action.type==="state"&&action.code&&[400,404,409].includes(error.status)&&error.message!=="Outra atualização chegou antes. Atualize a posição.") roomRemember(""); // the room is gone, or was never of this account
    state.error=error.status?errorKey(error):error.name==="AbortError"?"A consulta demorou demais. Tentando novamente.":
      state.room?"Conexão interrompida. O relógio oficial continua no servidor.":"Conexão interrompida.";
    state.connected=false;
  } finally {
    clearTimeout(timeout);
    if (state.epoch===epoch) {
      state.pending=false;
      const queued=tab==="online"&&!state.simultaneous&&!sharedStudy.active?takePremove():null;
      if (queued&&roomCanMove()) {
        void roomSend({type:"move",uci:moveCode(queued)});
      } else {
        roomRender();
        roomSchedule();
      }
    }
  }
}
function roomCanMove() {
  return onlineRoom.connected&&!onlineRoom.pending&&onlineRoom.room?.status==="playing"&&
    onlineRoom.room.turn===onlineRoom.room.side&&roomTime(onlineRoom.room.side)>0;
}
const ROOM_REASONS={tempo:"Tempo esgotado","desistência":"Desistência",acordo:"Empate por acordo",
  "xeque-mate":"Xeque-mate",regras:"Empate pelas regras"};
function roomTitle(room) {
  if (room.matchmaking) return uiText(room.rated?"Partida competitiva":"Partida casual");
  if (room.friend_only) return uiText("Convite entre amigos");
  return uiText(onlineRoom.lan?"Partida em rede local":room.simul_board?"Simultânea · Tabuleiro {number}":"Sala privada casual",
    {number:room.simul_board});
}

function roomPlayerName(room,color) {
  const name=room.players?.[color]?.username;
  if (name) return name;
  if (room.side===color) return uiText("Você");
  return uiText(room.status==="waiting"?"Aguardando jogador":"Adversário");
}
function roomReason(reason) {
  if (uiLanguage==="pt-BR") return reason||"Sala encerrada.";
  return uiText(Object.hasOwn(ROOM_REASONS,reason)?ROOM_REASONS[reason]:reason||"Sala encerrada.");
}
function roomTime(side,{room,received}=onlineRoom) {
  if (!room) return 0;
  const elapsed=room.status==="playing"&&room.turn===side ? performance.now()-received : 0;
  return Math.max(0,room.clock[side]-elapsed);
}
function roomClocks() {
  const room=onlineRoom.room;
  if (tab==="online"&&!onlineRoom.accountView&&!sharedStudy.active&&room) {
    for (const row of [$("#clockTop"),$("#clockBottom")]) {
      if (row.hidden) continue;
      const color=row.dataset.color, ms=roomTime(color);
      row.querySelector("time").textContent=formatTime(ms);
      row.classList.toggle("active",room.status==="playing"&&room.turn===color&&onlineRoom.connected);
      row.classList.toggle("low",ms<LOW_CLOCK_MS);
    }
  }
  if (onlineRoom.simultaneous) {
    for (const board of onlineRoom.simultaneous) {
      for (const side of ["w","b"]) {
        const element=$('[data-simul-clock="'+board.room.code+side+'"]');
        if (element) {
          const value=formatTime(roomTime(side,board));
          if(element.textContent!==value) element.textContent=value;
          element.closest(".simul-clock")?.classList.toggle("running",onlineRoom.connected&&board.room.status==="playing"&&board.room.turn===side);
        }
      }
    }
  }
}
async function roomLogin(form,signUp=false) {
  if (!onlineRoom.config||onlineRoom.pending||signUp&&!onlineRoom.config.allowSignUp) return;
  stopGoogleAccount();
  const data=new FormData(form), epoch=onlineRoom.epoch, config=onlineRoom.config;
  let confirmationEmail=null;
  const active=()=>epoch===onlineRoom.epoch&&config===onlineRoom.config&&!onlineRoom.session;
  onlineRoom.pending=true;
  const controller=new AbortController();
  onlineRoom.request=controller;
  const timeout=setTimeout(()=>controller.abort(),12000);
  form.setAttribute("aria-busy","true");
  form.querySelectorAll("button").forEach(button=>button.disabled=true);
  $("#roomStatus").textContent=uiText(signUp?"Criando conta…":"Entrando…");
  try {
    const result=await roomFetch(signUp?"/auth/v1/signup":"/auth/v1/token?grant_type=password",
      {email:data.get("email"),password:data.get("password")},controller.signal,undefined,false,config);
    if (!active()) {
      if(typeof result?.access_token==="string") void revokeAuthGrant(roomSession(result),config);
      return;
    }
    if (signUp) {
      accountSignupView=false;
      if(typeof result?.access_token==="string") {
        // Signup must not silently bypass email confirmation.
        void revokeAuthGrant(roomSession(result),config);
        onlineRoom.error="Não foi possível concluir o cadastro. Confira os dados e tente novamente.";
      } else {
        onlineRoom.error="Se o cadastro estiver disponível, siga as instruções enviadas ao seu e-mail.";
        if (signupCodeAvailable(config)) {
          confirmationEmail=String(data.get("email")).trim().toLowerCase();
          rememberEmailSend(config,"signup",confirmationEmail);
        }
      }
      return;
    }
    onlineRoom.session=roomSession(result);
    onlineRoom.error="";
    if (finishWelcomeAuth()||finishProfileAuth()||finishCommunityAuth()) return;
  } catch (error) {
    if (active()) onlineRoom.error=signUp?
      "Não foi possível concluir o cadastro. Confira os dados e tente novamente.":error.status===400 ?
      "Confira o e-mail e a senha de uma conta já cadastrada." : "Não foi possível entrar agora.";
  } finally {
    clearTimeout(timeout);
    if (onlineRoom.request===controller) onlineRoom.pending=false;
    if (epoch===onlineRoom.epoch&&config===onlineRoom.config) {
      onlineRoom.pending=false;
      if (onlineRoom.accountView) roomRender();
      else if (onlineRoom.session&&onlineRoom.searchIntent) void resumeMatchSearch();
      else if (onlineRoom.session&&!onlineRoom.simulSetup) roomEnter();
      else roomRender();
      if (confirmationEmail&&active()&&$("#roomLogin")) openSignupConfirmation(confirmationEmail);
    }
  }
}
const ACCOUNT_ACTIONS={
  accountProfile:["Meu perfil",()=>openPlayerProfile()],
  roomSocial:["Perfil e amigos",openSocial],
  roomCommunity:["Comunidade",()=>openShellDestination("community")],
  roomSync:["Sincronização",openSync],
  roomPrivacy:["Privacidade da conta",openAccountPrivacy],
  roomLogout:["Sair da conta",roomLogout],
  accountRatings:["Ratings competitivos",openRatings],
  accountHistory:["Histórico",()=>{
    selectTab("hist");
    $("#ttl").focus({preventScroll:true});
  }]
};
function accountActions(actions=["roomSocial","roomCommunity","roomSync","roomPrivacy","roomLogout"]) {
  return actions.filter(id=>id!=="roomCommunity"||onlineRoom.config.community).map(id=>
    '<button type="button" id="'+id+'">'+uiText(ACCOUNT_ACTIONS[id][0])+'</button>').join("");
}
function bindAccountActions(target) {
  for (const [id,[,action]] of Object.entries(ACCOUNT_ACTIONS)) {
    const button=target.querySelector("#"+id);
    if (button) button.onclick=action;
  }
}
function lobbySelectionText() {
  const {speed,competitive}=onlineRoom.lobby;
  return uiText(ONLINE_PACES[speed])+" · "+ONLINE_CLOCKS[speed].replace("+"," + ")+" · "+uiText(competitive?"Competitiva":"Casual");
}
function renderOnlineLobby(target,alert,buttonBack) {
  const state=onlineRoom, {speed,competitive,side}=state.lobby;
  const option=(name,value,checked,label,detail="")=>'<label class="online-choice">'+
    '<input class="sr-only" type="radio" name="'+name+'" value="'+value+'"'+(checked?" checked":"")+'>'+
    '<span><strong>'+uiText(label)+'</strong>'+(detail?'<small>'+detail+'</small>':"")+'</span></label>';
  target.innerHTML='<div class="online-lobby"><header class="lobby-heading"><div class="eyebrow">'+uiText("Sala de jogo")+'</div><h2 id="onlineLobbyHeading" tabindex="-1">'+uiText("Encontrar partida")+'</h2><p class="lede">'+uiText("Escolha o ritmo e a modalidade da partida online.")+'</p></header><section class="auth-surface lobby-match" aria-labelledby="lobbyMatchHeading">'+
    '<h3 id="lobbyMatchHeading">'+uiText("Nova partida")+'</h3>'+
    '<fieldset><legend>'+uiText("Ritmo")+'</legend><div class="online-paces">'+Object.entries(ONLINE_PACES).map(([id,label])=>
      option("onlinePace",id,id===speed,label,ONLINE_CLOCKS[id])).join("")+'</div></fieldset>'+
    '<fieldset><legend>'+uiText("Modalidade")+'</legend><div class="online-modes">'+
      option("onlineMode","casual",!competitive,"Casual")+option("onlineMode","ranked",competitive,"Competitiva")+'</div></fieldset>'+
    '<p class="lobby-selection" id="lobbySelection" role="status">'+escapeHTML(lobbySelectionText())+'</p><p class="lobby-hint" id="lobbyRatingHint">'+uiText(competitive?"Rating competitivo por ritmo, calculado pelo servidor.":"Partida sem alteração do rating competitivo.")+'</p>'+
    '<button type="button" id="matchFind" class="auth-primary">'+uiText("Buscar adversário")+'</button>'+alert+'</section>'+
    '<details class="auth-surface online-private" id="roomOptions"'+(state.privateOptions?" open":"")+'><summary>'+uiText("Salas e convites")+'</summary>'+
    '<div class="online-secondary"><div class="lobby-private-grid"><section class="lobby-private-card"><h3>'+uiText("Criar sala")+'</h3><p class="lobby-hint">'+uiText("Salas privadas são casuais e usam o ritmo selecionado acima.")+'</p><p class="lobby-selection" id="privatePace">'+escapeHTML(uiText(ONLINE_PACES[speed])+" · "+ONLINE_CLOCKS[speed])+'</p><label>'+uiText("Cor")+' <select id="roomSide"><option value="w">'+uiText("Brancas")+
      '</option><option value="b">'+uiText("Pretas")+'</option></select></label>'+
    '<button type="button" id="roomCreate">'+uiText("Criar sala privada casual")+'</button></section>'+
    '<form id="roomJoin" class="lobby-private-card"><h3>'+uiText("Entrar por convite")+'</h3><label>'+uiText("Código")+
      '<input id="roomInput" maxlength="24" pattern="[0-9a-f]{24}" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><button>'+uiText("Entrar")+'</button></form></div>'+
    '<div class="action-grid"><button id="roomSimul">'+uiText("Simultânea online")+'</button><button id="roomStudy">'+uiText("Salas de estudo")+'</button></div></div></details>'+
    '<section class="auth-surface lobby-account"><h3>'+uiText("Conta e dados")+'</h3><div class="action-grid"><button id="roomRatings">'+uiText("Meus ratings")+'</button>'+accountActions()+'</div></section><div class="action-grid">'+buttonBack+'</div></div>';
  const privateOptions=$("#roomOptions");
  privateOptions.ontoggle=()=>{if (privateOptions.isConnected) state.privateOptions=privateOptions.open;};
  target.querySelectorAll("[name=onlinePace],[name=onlineMode]").forEach(input=>input.onchange=()=>{
    if (input.name==="onlinePace") state.lobby.speed=input.value;
    else state.lobby.competitive=input.value==="ranked";
    saveOnlineLobby();
    $("#lobbySelection").textContent=lobbySelectionText();
    $("#lobbyRatingHint").textContent=uiText(state.lobby.competitive?"Rating competitivo por ritmo, calculado pelo servidor.":"Partida sem alteração do rating competitivo.");
    $("#privatePace").textContent=uiText(ONLINE_PACES[state.lobby.speed])+" · "+ONLINE_CLOCKS[state.lobby.speed];
  });
  $("#roomInput").value=state.inviteDraft;
  $("#roomInput").oninput=event=>{state.inviteDraft=event.target.value;};
  $("#roomSide").value=side;
  $("#roomSide").onchange=event=>{state.lobby.side=event.target.value;};
  $("#matchFind").onclick=startMatchSearch;
  $("#roomCreate").onclick=()=>roomSend({type:"create",speed:state.lobby.speed,side:state.lobby.side});
  $("#roomJoin").onsubmit=event=>{event.preventDefault();roomSend({type:"join",revision:0,code:$("#roomInput").value});};
  $("#roomSimul").onclick=()=>{state.simulSetup=true;roomRender();};
  $("#roomStudy").onclick=startSharedStudies;
  $("#roomRatings").onclick=openRatings;
  bindAccountActions(target);
  target.querySelectorAll("button,input,select").forEach(control=>{
    if (control.id!=="roomBack") control.disabled=state.pending;
  });
  measuresNotice(target.querySelector(".lobby-match"));
}
function roomRender() {
  if (tab!=="online") return;
  if (sharedStudy.active) return renderSharedStudy();
  const state=onlineRoom, room=state.accountView||state.lan&&!state.lanReady?null:state.room;
  const previousOptions=$("#roomOptions");
  if(previousOptions) state.privateOptions=previousOptions.open;
  if (room&&state.position) { g=state.position; flip=room.side==="b"; }
  draw();
  const target=$(room?"#roomControls":"#roomArea");
  const focused=(room||target.querySelector(".online-lobby"))&&target.contains(document.activeElement)?document.activeElement:null;
  $(room?"#roomArea":"#roomControls").replaceChildren();
  const buttonBack='<button type="button" id="roomBack">'+
    uiText(welcomeAuth?"Voltar às boas-vindas":profileAuth?"Voltar ao perfil":state.accountView?"Voltar":"Voltar a Jogar")+'</button>';
  const offlinePlay='<button type="button" class="primary" id="roomOffline">'+uiText("Jogar contra o app")+'</button>';
  const alert='<p id="roomStatus" role="status">'+escapeHTML(uiText(state.error))+'</p>';
  if (room) {
    const status=room.status==="over"?(room.result?uiText("Resultado {result}",{result:room.result})+" · ":"")+roomReason(room.reason):
      uiText(!state.connected?"Reconectando…":room.status==="waiting"?"Aguardando o outro participante.":
        room.turn===room.side?"Sua vez.":"Vez do adversário.")+(state.connected&&room.status==="playing"&&g.in_check()?" "+uiText("Xeque!"):"");
    target.innerHTML='<div class="game-state3" id="roomGameState" tabindex="-1" role="status">'+
      (state.connected&&room.status==="playing"?'<span class="turn-indicator3" aria-hidden="true"></span>':'')+
      '<b>'+escapeHTML(status)+'</b></div>'+
      '<p class="room-connection" data-connected="'+state.connected+'">'+uiText(state.connected?"Conectado ao servidor":"Conexão indisponível")+'</p>'+
      (room.status==="playing"&&room.draw_offer?'<p class="room-notice">'+uiText(room.draw_offer===room.side?"Oferta de empate enviada.":"O adversário ofereceu empate.")+'</p>':"")+
      ratingResult(room)+alert+
      (!room.matchmaking&&!room.friend_only?'<label class="room-invite-field" for="roomCode">'+uiText("Código do convite")+
      '<input id="roomCode" readonly spellcheck="false" value="'+room.code+'"></label>':"")+
      '<div class="game-actions3 room-action-group">'+(room.status==="playing"?
      (room.draw_offer&&room.draw_offer!==room.side?
        '<button class="auth-primary" data-room-action="accept">'+uiText("Aceitar empate")+'</button><button data-room-action="decline">'+uiText("Recusar empate")+'</button>':
        '<button data-room-action="offer"'+(room.draw_offer?' disabled':'')+'>'+uiText("Oferecer empate")+'</button>')+
        '<button data-room-action="resign">'+uiText("Desistir")+'</button>':room.status==="waiting"?'<button data-room-action="cancel">'+uiText("Cancelar convite")+'</button>':"")+
      '<button id="roomRefresh"'+(state.pending?' disabled':'')+'>'+uiText("Atualizar")+'</button>'+buttonBack+'</div>'+
      (room.status==="playing"?'<p class="room-navigation-note">'+uiText("Voltar não encerra a partida. O relógio oficial continua no servidor.")+'</p>':"")+
      (room.status==="over"&&!state.simultaneous?'<section class="room-end">'+rematchControls(room)+'<div class="room-action-group">'+
        (!state.lan&&room.matchmaking?'<button id="roomNextOpponent" class="auth-primary">'+uiText("Buscar outro adversário")+'</button>':"")+
        '<button id="roomExit">'+uiText("Fechar sala")+'</button></div></section>':"")+
      (!state.lan&&(room.occupied===undefined||room.occupied.w&&room.occupied.b)&&(room.status==="playing"||room.status==="over"&&Boolean(room.result))?
        '<div class="room-action-group room-safety"><button id="roomBlock">'+uiText("Bloquear jogador")+'</button><button id="roomReport">'+uiText("Denunciar jogador")+'</button></div>':"");
    if ($("#roomCode")) $("#roomCode").onclick=event=>event.target.select();
    target.querySelectorAll("[data-room-action]").forEach(button=>{
      if (state.pending||!state.connected) button.disabled=true;
      button.onclick=async()=>{
        if (button.dataset.roomAction==="resign") {
          if (!await appAsk({title:"Desistir desta partida?",text:"A vitória fica com o outro jogador.",yes:"Desistir",no:"Continuar jogando"})) return;
          // The game went on behind the question: a request may be on its way, and the game may be over or be another one.
          for (let wait=0;state.pending&&wait<150;wait++) await new Promise(done=>setTimeout(done,100));
          if (state.room?.code!==room.code||state.room.status!=="playing") return;
        }
        roomSend({type:button.dataset.roomAction});
      };
    });
    $("#roomRefresh").onclick=()=>roomSend({type:state.simultaneous?"simulState":"state"});
    if ($("#roomBlock")) $("#roomBlock").onclick=()=>blockOpponent(room);
    if ($("#roomReport")) $("#roomReport").onclick=()=>reportOpponent(room);
    if ($("#roomExit")) {
      const closeRoom=()=>{
        if (state.pending) return;
        clearTimeout(state.poll);
        roomRealtimeClose();
        state.room=state.position=null;
        roomRemember("");
        roomRender();
      };
      $("#roomExit").disabled=state.pending;
      $("#roomExit").onclick=closeRoom;
      if ($("#roomNextOpponent")) {
        $("#roomNextOpponent").disabled=state.pending;
        $("#roomNextOpponent").onclick=()=>{
          if (state.pending) return;
          closeRoom();
          void startMatchSearch();
        };
      }
    }
    if (state.simultaneous) renderSimultaneousBoards(target);
    roomClocks();
  } else if (state.lan&&!state.accountView) {
    if(state.lanReady)renderLanLobby(target,alert,buttonBack);
    else target.innerHTML='<section class="settings-card"><p>'+uiText("Jogar na mesma rede Wi‑Fi não está disponível aqui.")+'</p>'+offlinePlay+'</section>'+buttonBack;
  } else if (!state.config||state.accountView&&state.lan) {
    target.innerHTML=state.accountView?'<section class="settings-card account-unavailable"><h2>'+uiText("Conta indisponível")+'</h2>'+'<p><strong>'+uiText("A conta está indisponível no momento.")+'</strong> '+uiText("Você pode continuar usando os recursos offline.")+'</p></section>'+buttonBack:
      '<section class="settings-card"><p>'+uiText("Jogar pela internet ainda não está disponível. Enquanto isso, jogue contra o app ou com alguém neste aparelho.")+'</p>'+offlinePlay+'</section>'+buttonBack;
  } else if (!state.session) {
    if(accountSignupView&&state.config.allowSignUp) {
      renderDedicatedSignup(target,alert,buttonBack);
      const back=target.querySelector("#roomBack");
      back.textContent=uiText("Voltar à entrada");
      if (!document.body.dataset.entry) screenBack(back);
      back.onclick=()=>{
        accountSignupView=false;
        state.epoch++;state.request?.abort();state.pending=false;
        state.error="";roomRender();
      };
      return;
    }
    target.innerHTML='<div class="auth-shell"><form id="roomLogin" class="auth-surface auth-form"><header class="auth-heading">'+
      '<img src="./raw/lancemate-monogram.svg" width="48" height="48" alt=""><div><span>LanceMate</span><h2>'+
      uiText(state.accountView?"Entrar na sua conta":"Entrar para jogar online")+'</h2></div></header>'+
      (state.searchIntent?'<p class="auth-intent">'+uiText("A busca começa após entrar.")+'</p>':"")+
      '<label>'+uiText("E-mail")+'<input type="email" name="email" autocomplete="email" required></label>'+
      passwordFieldMarkup("Senha","password","current-password")+
      '<button type="submit" class="auth-primary">'+uiText("Entrar")+'</button>'+
      (state.config.allowSignUp?'<button type="button" id="roomSignup">'+uiText("Criar conta")+'</button>':'<p class="auth-intent">'+uiText("Contas novas ainda não estão abertas. Sem conta, você estuda e joga contra o app normalmente.")+'</p>')+
      (googleAccountAvailable()?'<button type="button" id="roomGoogle" class="auth-alternative auth-google-button">'+googleButtonLabel()+'</button>':"")+
      alert+'</form>'+buttonBack+'</div>';
    $("#roomLogin").onsubmit=event=>{event.preventDefault();roomLogin(event.target);};
    if ($("#roomSignup")) $("#roomSignup").onclick=()=>{accountSignupView=true;state.error="";roomRender();};
    if (signupCodeAvailable(state.config)) {
      const confirmation=socialControl("Confirmar e-mail",()=>openSignupConfirmation());
      confirmation.id="roomConfirmEmail";
      confirmation.className="auth-alternative";
      $("#roomSignup").after(confirmation);
    }
    bindPasswordVisibility($("#roomLogin"));
    if ($("#roomGoogle")) {
      const button=$("#roomGoogle");
      button.onclick=()=>startGoogleAccount(false);
      bindGoogleCancel(button);
    }
    if (state.config.emailRecovery&&location.protocol==="https:"&&isSecureContext) {
      const recovery=socialControl("Esqueci minha senha",openPasswordRecovery);
      recovery.id="roomRecover";
      recovery.className="auth-alternative";
      $("#roomLogin").append(recovery);
    }
  } else if (state.accountView) {
    target.innerHTML='<section class="account-hub" aria-labelledby="accountActionsHeading"><div class="account-hub-back">'+
      '<button type="button" id="roomBack">'+learnIcon("back",true)+'<span>'+uiText("Voltar")+'</span></button></div><h2 id="accountActionsHeading">'+
      uiText("Conta e dados")+'</h2><div class="account-hub-groups">'+
      '<section class="settings-card"><h3>'+uiText("Perfil")+'</h3><div class="account-hub-links">'+
      accountActions(["accountProfile","roomSocial","roomCommunity"])+'</div></section>'+
      '<section class="settings-card"><h3>'+uiText("Evolução")+'</h3><div class="account-hub-links">'+
      accountActions(["accountHistory","accountRatings"])+'</div></section>'+
      '<section class="settings-card"><h3>'+uiText("Dados e privacidade")+'</h3><div class="account-hub-links">'+
      accountActions(["roomSync","roomPrivacy"])+'</div></section>'+
      '<section class="settings-card"><h3>'+uiText("Sessão")+'</h3>'+
      (state.session.googleLinked?'<p class="account-provider">'+uiText("Google vinculado")+'</p>':"")+
      '<div class="account-hub-links">'+
      (googleAccountAvailable()&&state.session.userId&&!state.session.googleLinked?
        '<button type="button" id="roomGoogleLink">'+uiText("Vincular conta Google")+'</button>':"")+
      accountActions(["roomLogout"])+'</div></section></div>'+alert+'</section>';
    bindAccountActions(target);
    measuresNotice(target.querySelector(".account-hub-groups"));
    if ($("#roomGoogleLink")) {
      const button=$("#roomGoogleLink");
      button.onclick=()=>startGoogleAccount(true);
      bindGoogleCancel(button);
    }
  } else if (state.queued) {
    target.innerHTML='<div class="online-lobby lobby-queue"><section class="auth-surface online-queue"><div class="eyebrow">'+uiText("Sala de jogo")+'</div><h2 id="queueHeading" tabindex="-1">'+uiText("Buscando adversário")+'</h2>'+
      '<p class="lobby-selection">'+uiText("Seleção neste dispositivo")+": "+escapeHTML(lobbySelectionText())+'</p><div class="queue-state" data-connected="'+state.connected+'" role="status"><span class="queue-indicator" aria-hidden="true"></span><span>'+uiText(!state.connected?"Reconectando…":"Aguardando um jogador no mesmo ritmo.")+'</span></div>'+
      '<p class="lobby-hint">'+uiText("Procuramos primeiro alguém de força parecida. Se demorar, a busca abre para todos.")+'</p>'+
      alert+'<div class="action-grid"><button id="matchCancel">'+uiText("Cancelar busca")+'</button>'+buttonBack+'</div><p class="lobby-hint">'+uiText("Voltar não cancela a busca. Use Cancelar busca para sair da fila.")+'</p></section></div>';
    $("#matchCancel").onclick=()=>roomSend({type:"matchCancel"});
    $("#matchCancel").disabled=state.pending;
  } else if (state.simulSetup) {
    renderSimultaneousSetup(target,alert,buttonBack);
  } else {
    renderOnlineLobby(target,alert,buttonBack);
  }
  target.lang=uiLanguage;
  const back=target.querySelector("#roomBack");
  back.onclick=()=>state.accountView?returnFromAccount():returnFromNetwork();
  if ($("#roomOffline")) $("#roomOffline").onclick=()=>selectTab("jogar");
  // While someone waits in the queue, "back" stays beside "cancel"; in the entry flow there is no title to sit beside.
  if (!room&&!state.queued&&!document.body.dataset.entry) {target.querySelector(".account-hub-back")?.remove();screenBack(back);}
  if (focused) {
    const replacement=focused.id?document.getElementById(focused.id):focused.dataset.roomAction?
      target.querySelector('[data-room-action="'+focused.dataset.roomAction+'"]'):["onlinePace","onlineMode"].includes(focused.name)?target.querySelector('[name="'+focused.name+'"]:checked'):
      focused.dataset.simulBoard!==undefined?target.querySelector('[data-simul-board="'+focused.dataset.simulBoard+'"]'):
      focused.dataset.simulSide!==undefined?target.querySelector('[data-simul-side="'+focused.dataset.simulSide+'"]'):
      focused.dataset.simulSpeed!==undefined?target.querySelector('[data-simul-speed="'+focused.dataset.simulSpeed+'"]'):null;
    if(replacement&&!replacement.disabled) replacement.focus({preventScroll:true});
    else if(room) $("#roomGameState")?.focus({preventScroll:true});
    else if(focused.id==="matchFind"||focused.id==="matchCancel"||focused.id==="queueHeading") {
      ($("#queueHeading")||$("#matchFind")||$("#onlineLobbyHeading"))?.focus({preventScroll:true});
    }
  }
}

function simulReady(board) {
  const {room}=board;
  return room.status==="playing"&&room.side===room.turn&&roomTime(room.side,board)>0;
}

function simulSelect(boards,advance) {
  const state=onlineRoom;
  const selected=Math.max(0,boards.findIndex(entry=>entry.room.code===state.room?.code));
  const ordered=[...boards.slice(selected),...boards.slice(0,selected)];
  state.simultaneous=boards;
  roomPosition(advance&&state.simulAuto?ordered.find(simulReady)||boards[selected]:boards[selected]);
}

function simulReceive(data,initial) {
  if (!Array.isArray(data)||data.length>4||data.some(room=>!room?.simul_board||
      room.simul_id!==data[0].simul_id||room.side!==room.simul_side)) {
    throw new Error("A simultânea retornou tabuleiros inválidos.");
  }
  if (!data.length) {
    const error=new Error("Ainda não há uma simultânea para retomar.");
    error.status=404;
    throw error;
  }
  const boards=data.map(roomBoard), former=onlineRoom.simultaneous||[];
  const newTurn=boards.some(board=>simulReady(board)&&
    !former.some(old=>old.room.code===board.room.code&&simulReady(old)));
  roomRemember("");
  simulSelect(boards,initial||newTurn);
}

const SIMULTANEOUS_TIMES={bullet:[1,1],blitz:[3,2],rapid:[10,0],classic:[30,15]};
function renderSimultaneousSetup(target,alert,buttonBack) {
  const state=onlineRoom;
  target.innerHTML='<div class="online-lobby simul-setup"><form id="simulForm" class="auth-surface" aria-labelledby="simulSetupTitle"><header class="lobby-heading"><div class="eyebrow">'+uiText("Simultâneas")+'</div><h2 id="simulSetupTitle" tabindex="-1">'+uiText("Simultânea online")+'</h2></header>'+
    '<p>'+uiText("Jogue partidas casuais em paralelo. Envie um código diferente para cada adversário. Os tabuleiros usam o limite de quatro salas abertas da conta.")+'</p>'+
    '<label>'+uiText("Tabuleiros")+'<select id="simulCount"><option>2</option><option>3</option><option>4</option></select></label>'+
    '<div class="simul-setup-grid">'+state.simulOptions.map((board,i)=>'<fieldset class="simul-pref"><legend>'+uiText("Tabuleiro {number}",{number:i+1})+'</legend>'+
      '<label>'+uiText("Minha cor")+'<select data-simul-side="'+i+'">'+Object.entries({w:"Brancas",b:"Pretas"})
        .map(([id,label])=>'<option value="'+id+'"'+(id===board.side?" selected":"")+'>'+uiText(label)+'</option>').join("")+'</select></label>'+
      '<label>'+uiText("Ritmo")+'<select data-simul-speed="'+i+'">'+Object.entries(SIMULTANEOUS_TIMES)
        .map(([id,time])=>'<option value="'+id+'"'+(id===board.speed?" selected":"")+'>'+uiText(ONLINE_PACES[id])+" · "+timeLabel(time)+'</option>').join("")+'</select></label></fieldset>').join("")+'</div>'+
    alert+'<button id="simulCreate" class="auth-primary" type="submit">'+uiText("Criar convites")+'</button></form><section class="auth-surface" aria-labelledby="simulResumeTitle"><h3 id="simulResumeTitle">'+uiText("Retomar última simultânea")+'</h3><p class="lobby-hint">'+uiText("Fechar o painel não encerra as partidas. Os relógios oficiais continuam no servidor.")+'</p><div class="action-grid"><button id="simulResume">'+uiText("Retomar última simultânea")+'</button><button id="simulBack">'+uiText("Voltar às salas online")+'</button>'+buttonBack+'</div></section></div>';
  $("#simulCount").value=String(state.simulOptions.length);
  $("#simulCount").onchange=event=>{
    state.simulOptions=Array.from({length:Number(event.target.value)},(_,i)=>state.simulOptions[i]||
      {side:i%2===0?"w":"b",speed:"rapid"});
    roomRender();
    $("#simulCount").focus();
  };
  for (const field of ["side","speed"]) {
    target.querySelectorAll("[data-simul-"+field+"]").forEach(select=>{
      select.onchange=()=>{ state.simulOptions[Number(select.getAttribute("data-simul-"+field))][field]=select.value; };
    });
  }
  $("#simulForm").onsubmit=event=>{event.preventDefault();roomSend({type:"simulCreate",boards:state.simulOptions});};
  $("#simulResume").onclick=()=>roomSend({type:"simulState"});
  $("#simulBack").onclick=()=>{state.simulSetup=false;state.error="";roomRender();};
  target.querySelectorAll("#simulForm button,#simulForm select,#simulResume,#simulBack")
    .forEach(control=>control.disabled=state.pending);
}

function renderSimultaneousBoards(target) {
  const state=onlineRoom, boards=state.simultaneous;
  const counts={win:0,draw:0,loss:0};
  for (const {room} of boards) {
    if (room.result==="1/2-1/2") counts.draw++;
    else if (room.result) counts[room.result===(room.side==="w"?"1-0":"0-1")?"win":"loss"]++;
  }
  const completed=boards.filter(({room})=>room.status==="over").length;
  const waiting=boards.filter(({room})=>room.status==="waiting").length;
  const ready=boards.filter(simulReady).length;
  const summary=[[counts.win,"vitória"],[counts.draw,"empate"],[counts.loss,"derrota"]]
    .map(([count,label])=>uiText(count===1?"1 "+label:"{count} "+label+"s",{count})).join(" · ");
  const report=boards.every(({room})=>room.status==="over")?arenaReportHTML({
    points:null,
    games:boards.map(({room})=>({
      number:room.simul_board,round:null,side:room.side,
      time:Object.hasOwn(SIMULTANEOUS_TIMES,room.pace)?SIMULTANEOUS_TIMES[room.pace]:null,
      clock:room.clock,plies:room.moves.length,
      result:room.result==="1/2-1/2"?"½–½":room.result,
      reason:Object.hasOwn(ROOM_REASONS,room.reason)?ROOM_REASONS[room.reason]:room.reason??"Sala encerrada."
    }))
  },"simulFinalReport"):"";
  target.insertAdjacentHTML("beforeend",'<section class="panel simul-session" aria-labelledby="simulSessionTitle"><div class="eyebrow">'+uiText("Simultâneas")+'</div><h2 id="simulSessionTitle">'+uiText("Simultânea online")+'</h2>'+
    '<p class="simul-summary">'+summary+'</p><p class="simul-progress-note">'+uiText("{completed} de {total} partidas concluídas",{completed,total:boards.length})+' · '+uiText("{count} aguardando adversário",{count:waiting})+'</p>'+
    '<p class="simul-ready">'+uiText(state.connected?"{count} tabuleiros na sua vez":"Reconectando…",{count:ready})+'</p>'+
    '<label class="simul-toggle"><input type="checkbox" id="simulAuto"'+(state.simulAuto?" checked":"")+'>'+uiText("Ir para o próximo tabuleiro em que é minha vez")+'</label>'+
    '<div class="arena-boards simul-boards">'+boards.map(({room},i)=>{
      const selected=room.code===state.room.code;
      const status=room.status==="over"?(room.result||"Encerrado"):!state.connected?"Reconectando…":room.status==="waiting"?"Aguardando adversário":room.side===room.turn?"Sua vez":"Vez do adversário";
      return '<button type="button" data-simul-board="'+i+'" aria-pressed="'+selected+'"'+(state.pending?" disabled":"")+'>'+
        '<strong>'+uiText("Tabuleiro {number}",{number:room.simul_board})+'</strong><span class="simul-board-meta">'+arenaColor(room.side)+' · '+escapeHTML(ONLINE_CLOCKS[room.pace]||"")+'</span><span class="arena-mini" aria-hidden="true"></span>'+
        '<span class="simul-board-status">'+escapeHTML(uiText(status))+'</span><span class="simul-clock-pair">'+["w","b"].map(side=>'<span class="simul-clock">'+arenaColor(side)+' <time data-simul-clock="'+room.code+side+'"></time></span>').join("")+'</span><span class="simul-select-label">'+uiText(selected?"Selecionado":"Selecionar")+'</span></button>';
    }).join("")+'</div>'+report+'<div class="action-grid"><button type="button" id="simulClose"'+(state.pending?" disabled":"")+'>'+uiText("Fechar painel")+'</button></div><p class="simul-close-note">'+uiText("Fechar o painel não encerra as partidas. Os relógios oficiais continuam no servidor.")+'</p></section>');
  target.querySelectorAll("[data-simul-board]").forEach(button=>{
    const board=boards[Number(button.dataset.simulBoard)];
    arenaThumbnail(button.querySelector(".arena-mini"),{chess:board.position,human:board.room.side});
    button.onclick=()=>{
      roomPosition(board);
      roomRender();
      $('[data-simul-board="'+button.dataset.simulBoard+'"]')?.focus();
    };
  });
  $("#simulAuto").onchange=event=>{state.simulAuto=event.target.checked;};
  $("#simulClose").onclick=()=>{
    clearTimeout(state.poll);
    roomRealtimeClose();
    state.simultaneous=state.room=state.position=null;
    state.simulSetup=true;
    state.error="";
    roomRender();
    $("#simulResume")?.focus({preventScroll:true});
  };
}

function rematchControls(room) {
  if (!room.result||room.rematch==="unavailable") return "";
  if (room.rematch==="sent") return '<p>'+uiText("Revanche oferecida.")+'</p><div class="room-action-group"><button data-room-action="rematchDecline">'+uiText("Retirar oferta")+'</button></div>';
  if (room.rematch==="received") return '<p>'+uiText("O adversário ofereceu uma revanche.")+'</p><div class="room-action-group">'+
    '<button data-room-action="rematchAccept">'+uiText("Aceitar revanche")+'</button>'+
    '<button data-room-action="rematchDecline">'+uiText("Recusar revanche")+'</button></div>';
  return '<div class="room-action-group"><button data-room-action="rematchOffer">'+uiText("Oferecer revanche")+'</button></div>';
}

function ratingResult(room) {
  if (!room.rated||room.status!=="over") return "";
  const before=room.ratings?.[room.side==="w"?"white_before":"black_before"];
  const after=room.ratings?.[room.side==="w"?"white_after":"black_after"];
  if (!Number.isInteger(before)||!Number.isInteger(after)) {
    return room.moves.length<2?'<p>'+uiText("O rating permanece igual. Cada lado precisa jogar ao menos um lance.")+'</p>':"";
  }
  const change=after-before;
  return '<p>'+uiText("Rating")+' '+escapeHTML(uiText(ONLINE_PACES[room.pace]||"online"))+' · '+after+' ('+(change>0?"+":"")+change+')</p>';
}

async function openRatings() {
  const modal=openSocialDialog("Ratings competitivos");
  modal.classList.add("social-b32","account-ratings-dialog");
  const data=await socialSend({type:"ratingSummary"},modal);
  if (!data) return;
  const body=modal.querySelector(".social-content");
  body.tabIndex=0;
  body.append(onlineRatingsList(data));
}

function onlineRatingsList(data) {
  const table=document.createElement("dl");
  for (const [id,label] of Object.entries(ONLINE_PACES)) {
    const entry=Array.isArray(data.ratings)?data.ratings.find(value=>value.pace===id):null;
    const term=document.createElement("dt"), description=document.createElement("dd");
    term.textContent=uiText(label);
    description.textContent=Number.isFinite(entry?.rating)?Math.round(entry.rating)+" · "+
      uiText(entry.games===1?"1 partida":"{count} partidas",{count:entry.games})+
      (entry.games<8||entry.deviation>100?" · "+uiText("provisório"):""):uiText("Sem partidas avaliadas");
    table.append(term,description);
  }
  return table;
}

// Restore the stored sign-in after a restart, online or offline.
function roomStoredConfig(config) {return config&&roomConfig({...config,publishableKey:config.key});}
async function roomLoadConfig() {
  try {
    const response=await fetch("./raw/online.json",{signal:AbortSignal.timeout(3000)});
    return response.ok?roomConfig(await response.json()):null;
  } catch (_) {return null;}
}
function roomAccountRedraw() {
  if (tab==="online") void roomOpen();
  else {if (tab==="profile") renderPlayerProfile();if (tab==="community") renderCommunity();draw();}
}
async function roomRestoreSession() {
  const grant=await accountSession.read();
  if (!grant||onlineRoom.session||onlineRoom.lan) return;
  // The APK is bound to its own project; the Web copy also restores while offline.
  const config=onlineRoom.config??await roomLoadConfig()??(window.LanceOnline?null:roomStoredConfig(grant.config));
  if (config?.url!==grant.project||onlineRoom.session||onlineRoom.lan||onlineRoom.pending) return;
  onlineRoom.config??=config;
  const session={token:grant.token,refreshToken:grant.refreshToken,expiresAt:grant.expiresAt,
    userId:grant.userId,googleLinked:grant.googleLinked};
  restoredSessions.add(session);
  if(typeof recognitionRememberGrant==="function")recognitionRememberGrant(session);
  onlineRoom.session=session;
  roomAccountRedraw();
  await roomResumeSession();
}
async function roomResumeSession() {
  const session=onlineRoom.session;
  if (onlineRoom.lan||!session?.refreshToken||Date.now()+30000<session.expiresAt||!navigator.onLine) return;
  try {await roomRefreshSession(session);}
  catch (error) {
    if (error.status!==401||onlineRoom.session!==session) return;
    onlineRoom.session=null;onlineRoom.error=errorKey(error);
  }
  roomAccountRedraw();
}
window.addEventListener("online",()=>void roomResumeSession());
accountSession.onSignedOut(()=>{
  if (onlineRoom.lan||!onlineRoom.session) return;
  roomPause();
  Object.assign(onlineRoom,{session:null,room:null,position:null,simultaneous:null,queued:false,connected:false,error:""});
  roomAccountRedraw();
});
