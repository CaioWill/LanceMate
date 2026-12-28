/* SPDX-License-Identifier: AGPL-3.0-only */
let googleAttempt;
const GOOGLE_TIMEOUT=5*60*1000;
const ANDROID_GOOGLE_CALLBACK="io.github.caiowill.lancemate://auth/google";
const googleCodePattern=/^[A-Za-z0-9_-]{16,256}$/;

// Official Google brand mark; the provider still uses the existing PKCE flow.
function googleButtonLabel(text="Continuar com Google") {
  return '<img src="./raw/google-signin-mark.png" width="20" height="20" alt="" aria-hidden="true"><span>'+uiText(text)+'</span>';
}
function googleAccountAvailable(config=onlineRoom.config) {
  return Boolean(config?.googleOAuth&&location.protocol==="https:"&&isSecureContext&&
    (window.LanceGoogle&&window.LanceOnline||
     !window.LanceFiles&&!window.LanceOnline&&typeof BroadcastChannel==="function"));
}
function googleRandom(size) {
  return googleBase64(crypto.getRandomValues(new Uint8Array(size)));
}
function googleBase64(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function stopGoogleAccount(outcome="failed") {
  const attempt=googleAttempt;
  if (!attempt) return;
  googleAttempt=null;
  clearTimeout(attempt.timeout);
  clearInterval(attempt.watch);
  attempt.controller.abort();
  // The window closes by itself; if the browser does not let it, it has the words to say how it ended.
  attempt.channel?.postMessage({type:"result",outcome});
  attempt.channel?.close();
  closeGoogleWindow(attempt);
  if (attempt.native) window.LanceGoogle.cancel(attempt.flow);
  const cancel=$("#roomGoogleCancel");
  if (cancel) cancel.hidden=true;
}
function closeGoogleWindow(attempt) {try {attempt.window?.close();} catch (_) {}}
/* In the middle of the window of the app, on the same screen, never larger than it. */
function googleWindowPlace() {
  const own=(size,limit)=>Math.min(size,limit||size), width=own(500,screen.availWidth), height=own(680,screen.availHeight);
  const middle=(start,whole,size,first,limit)=>Math.round(Math.max(first,Math.min(start+(whole-size)/2,first+(limit||size)-size)));
  return "popup=yes,width="+width+",height="+height+
    ",left="+middle(window.screenX||0,window.outerWidth||width,width,screen.availLeft||0,screen.availWidth)+
    ",top="+middle(window.screenY||0,window.outerHeight||height,height,screen.availTop||0,screen.availHeight);
}
/* While a page of the app is open, the window of Google knows there is one to go back to. */
let googleHome=false;
function holdGoogleHome() {
  if (googleHome||!navigator.locks) return;
  googleHome=true;
  navigator.locks.request("lc-google-home",{mode:"shared"},()=>new Promise(()=>{})).catch(()=>{googleHome=false;});
}
function googleStatus(message,status=$("#roomStatus")) {
  if (status) status.textContent=uiText(message);
}
function bindGoogleCancel(container) {
  const button=document.createElement("button");
  button.id="roomGoogleCancel";
  button.type="button";
  button.hidden=!googleAttempt;
  button.textContent=uiText("Cancelar autenticação Google");
  button.onclick=()=>{
    stopGoogleAccount();
    googleStatus("Autenticação Google cancelada.");
    container.focus();
  };
  container.after(button);
}
// The person has five minutes in the Google window; the server has twelve seconds for each answer.
async function googleWait(attempt,task) {
  let late=false;
  const timer=setTimeout(()=>{late=true;attempt.controller.abort();},12000);
  try {return await task;}
  catch (error) {throw late||!error?.status&&!navigator.onLine?Object.assign(new Error("Sem resposta"),{silent:true}):error;}
  finally {clearTimeout(timer);}
}
const googleFailure=error=>error?.silent?"Não deu para falar com o servidor. Confira a internet e tente de novo.":"Não foi possível entrar com o Google. Tente de novo, ou entre com e-mail e senha.";
async function googleRead(attempt,path,token) {
  const {url,key}=attempt.config,signal=attempt.controller.signal;
  const headers={apikey:key};
  if (token) headers.Authorization="Bearer "+token;
  const response=attempt.native?await nativeOnlineExchange(path,"{}",signal,token):
    await fetch(url+path,{headers,cache:"no-store",credentials:"omit",redirect:"error",
      referrerPolicy:"no-referrer",signal});
  if (!response.ok) throw new Error("Configuração Google indisponível");
  return response.json();
}
async function googleAuthorization(attempt,params) {
  const settings=await googleWait(attempt,googleRead(attempt,"/auth/v1/settings"));
  // Whether a new account may be born is decided by the server at that moment; here it only matters that Google is on.
  if (settings.external?.google!==true) {
    throw new Error("Configuração Google incompatível com este aplicativo");
  }
  if (!attempt.session||attempt.onProof) {
    return attempt.config.url+"/auth/v1/authorize?"+params;
  }
  if (attempt.session.refreshToken&&Date.now()+30000>=attempt.session.expiresAt) {
    await roomRefreshSession(attempt.session);
  }
  params.set("skip_http_redirect","true");
  const result=await googleWait(attempt,googleRead(attempt,"/auth/v1/user/identities/authorize?"+params,attempt.session.token));
  const target=new URL(result.url);
  if (target.origin!=="https://accounts.google.com"||!target.pathname.startsWith("/o/oauth2/")||
      target.username||target.password||target.hash||
      target.searchParams.getAll("redirect_uri").length!==1||
      target.searchParams.get("redirect_uri")!==attempt.config.url+"/auth/v1/callback"||
      target.searchParams.get("response_type")!=="code") throw new Error("Destino Google inválido");
  return target.href;
}
// The server says why it did not let someone in. Only these words reach the app; the rest is a plain failure.
const GOOGLE_REFUSALS={
  exists:"Este e-mail já tem conta. Entre com e-mail e senha e depois vincule o Google em Conta.",
  closed:"Contas novas estão fechadas agora. Quem já tem conta entra normalmente.",
  busy:"Muitas contas foram criadas agora há pouco. Tente de novo mais tarde.",
  cancelled:"Autenticação Google cancelada."
};
Object.assign(UI_MESSAGES,{
  "O navegador bloqueou a janela do Google. Permita janelas para este site e toque de novo.":["The browser blocked the Google window. Allow pop-ups for this site and tap again.","El navegador bloqueó la ventana de Google. Permite las ventanas para este sitio y toca de nuevo."],
  "A janela do Google foi fechada. Toque de novo para tentar outra vez.":["The Google window was closed. Tap again to retry.","La ventana de Google se cerró. Toca de nuevo para reintentarlo."],
  "Se você fechou a janela do Google, toque de novo para tentar outra vez.":["If you closed the Google window, tap again to retry.","Si cerraste la ventana de Google, toca de nuevo para reintentarlo."],
  "Este e-mail já tem conta. Entre com e-mail e senha e depois vincule o Google em Conta.":["This email already has an account. Sign in with email and password, then link Google in Account.","Este correo ya tiene una cuenta. Entra con correo y contraseña y luego vincula Google en Cuenta."],
  "Contas novas estão fechadas agora. Quem já tem conta entra normalmente.":["New accounts are closed right now. If you already have one, sign in as usual.","Las cuentas nuevas están cerradas ahora. Si ya tienes una, entra como siempre."],
  "Muitas contas foram criadas agora há pouco. Tente de novo mais tarde.":["Many accounts were created just now. Try again later.","Se crearon muchas cuentas hace poco. Inténtalo más tarde."]
});
async function finishGoogleAccount(attempt,code,reason) {
  if (attempt.exchangeStarted||googleAttempt!==attempt||onlineRoom.config!==attempt.config) return;
  attempt.exchangeStarted=true;
  attempt.channel?.postMessage({type:"received"});
  closeGoogleWindow(attempt);
  if (!code&&Object.hasOwn(GOOGLE_REFUSALS,reason??"")) {
    stopGoogleAccount();
    if (!attempt.session&&accountEntry.refused(reason)) return;
    googleStatus(GOOGLE_REFUSALS[reason],attempt.status);
    return;
  }
  try {
    if (typeof code!=="string"||!googleCodePattern.test(code)) throw new Error("Retorno inválido");
    const result=await googleWait(attempt,roomFetch("/auth/v1/token?grant_type=pkce",
      {auth_code:code,code_verifier:attempt.verifier},attempt.controller.signal,undefined,false,attempt.config));
    const session=roomSession(result);
    const current=attempt===googleAttempt&&onlineRoom.session===attempt.session&&onlineRoom.config===attempt.config;
    const valid=session.userId&&session.refreshToken&&session.googleLinked&&
      (!attempt.session||session.userId===attempt.session.userId);
    if (current&&valid&&attempt.onProof) {
      stopGoogleAccount("done");
      try {await attempt.onProof(session.token);}
      finally {void revokeAuthGrant(session,attempt.config);}
      return;
    }
    // PKCE issues a separate session. Keep the original session after a link,
    // including its MFA assurance, and discard the grant used to prove the link.
    if ((!current||!valid||attempt.session)&&session.token!==onlineRoom.session?.token) {
      void revokeAuthGrant(session,attempt.config);
    }
    if (!current) return;
    if (!valid) {
      throw new Error("Identidade inesperada");
    }
    if (attempt.session) attempt.session.googleLinked=true;
    else onlineRoom.session=session;
    onlineRoom.error="";
    stopGoogleAccount("done");
    if (finishWelcomeAuth()||finishProfileAuth()||finishCommunityAuth()) return;
    roomRender();
    googleStatus(attempt.session?"Conta Google vinculada.":"Você entrou com Google.");
    if (!onlineRoom.accountView) void roomEnter();
  } catch (error) {
    if (googleAttempt!==attempt) return;
    stopGoogleAccount();
    googleStatus(googleFailure(error),attempt.status);
  }
}
async function startGoogleAuthorization(attempt,callback) {
  attempt.started=true;
  try {
    const challenge=googleBase64(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(attempt.verifier))));
    const params=new URLSearchParams({provider:"google",redirect_to:callback.href,
      code_challenge:challenge,code_challenge_method:"s256"});
    const url=await googleAuthorization(attempt,params);
    if (googleAttempt!==attempt||onlineRoom.config!==attempt.config||onlineRoom.session!==attempt.session) return;
    attempt.authorized=true;
    if (attempt.native) {
      if (!window.LanceGoogle.open(url,attempt.flow)) throw new Error("O navegador recusou a autenticação");
    } else attempt.channel.postMessage({type:"navigate",url});
  } catch (error) {
    if (googleAttempt!==attempt) return;
    stopGoogleAccount();
    googleStatus(googleFailure(error),attempt.status);
  }
}
function startGoogleAccount(link) {
  if (!googleAccountAvailable()||onlineRoom.pending||googleAttempt?.exchangeStarted) return;
  const session=onlineRoom.session;
  if (link?(!session?.userId||session.googleLinked):Boolean(session)) return;
  // A second touch brings back the window that is open; when there is none, it starts again.
  if (googleAttempt&&!googleAttempt.native&&googleAttempt.window&&!googleAttempt.window.closed) {googleAttempt.window.focus();return;}
  stopGoogleAccount();
  openGoogleAttempt();
}
// Signs in again, without replacing the session in use, to prove who is asking for something serious.
function proveGoogleAccount(onProof,status) {
  if (!googleAccountAvailable()||!onlineRoom.session?.googleLinked) return;
  stopGoogleAccount();
  openGoogleAttempt(onProof,status);
}
/* Before Google, a closed window is a fact. After, a browser may cut the link between the two and say "closed" of one that is open:
   the attempt goes on being heard, and who is looking at this page is told how to start again. */
function watchGoogleWindow(attempt) {
  if (googleAttempt!==attempt||attempt.exchangeStarted||!attempt.window.closed) return;
  if (!attempt.authorized) {
    stopGoogleAccount();
    googleStatus("A janela do Google foi fechada. Toque de novo para tentar outra vez.",attempt.status);
  } else if (document.hasFocus()) {
    clearInterval(attempt.watch);
    googleStatus("Se você fechou a janela do Google, toque de novo para tentar outra vez.",attempt.status);
  }
}
function openGoogleAttempt(onProof,status) {
  const session=onlineRoom.session;
  const flow=googleRandom(24),native=Boolean(window.LanceGoogle);
  const callback=new URL(native?ANDROID_GOOGLE_CALLBACK:"./raw/google-callback.html",location.href);
  callback.searchParams.set("flow",flow);
  const attempt={config:onlineRoom.config,session,onProof,status,flow,native,verifier:googleRandom(32),controller:new AbortController()};
  googleAttempt=attempt;
  attempt.timeout=setTimeout(()=>{
    if (googleAttempt!==attempt) return;
    stopGoogleAccount();
    googleStatus("A confirmação do Google expirou. Tente novamente.",attempt.status);
  },GOOGLE_TIMEOUT);
  if (native) startGoogleAuthorization(attempt,callback);
  else {
    const launcher=new URL(callback);
    launcher.searchParams.set("start","1");
    launcher.searchParams.set("project",attempt.config.url);
    attempt.channel=new BroadcastChannel("lc-google-"+flow);
    attempt.channel.onmessage=({data})=>{
      if (googleAttempt!==attempt||onlineRoom.session!==session) return;
      if (data?.type==="return"&&attempt.authorized) finishGoogleAccount(attempt,data.code,data.reason);
      else if (data?.type==="ready"&&!attempt.started) {
        startGoogleAuthorization(attempt,callback);
      }
    };
    const season=document.documentElement.dataset.season;
    if (season) launcher.searchParams.set("season",season);
    holdGoogleHome();
    // The handle only serves to bring the window forward and close it: the page there lets go of this one before leaving for Google.
    attempt.window=window.open(launcher.href,"lanceGoogle",googleWindowPlace());
    if (!attempt.window) {
      stopGoogleAccount();
      googleStatus("O navegador bloqueou a janela do Google. Permita janelas para este site e toque de novo.",status);
      return;
    }
    attempt.watch=setInterval(()=>watchGoogleWindow(attempt),500);
  }
  if (!onProof) $("#roomGoogleCancel").hidden=false;
  googleStatus("Conclua a autenticação na janela do Google.",status);
}

window.lanceGoogleResult=(flow,code,reason)=>{
  const attempt=googleAttempt;
  if (attempt?.native&&attempt.authorized&&attempt.flow===flow&&onlineRoom.session===attempt.session) {
    finishGoogleAccount(attempt,code,reason);
  }
};
