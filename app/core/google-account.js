/* SPDX-License-Identifier: AGPL-3.0-only */
let googleAttempt;
const GOOGLE_TIMEOUT=5*60*1000;
const ANDROID_GOOGLE_CALLBACK="io.github.caiowill.lancemate://auth/google";
const googleCodePattern=/^[A-Za-z0-9_-]{16,256}$/;

// Official Google brand mark; the provider still uses the existing PKCE flow.
function googleButtonLabel(text="Continuar com Google") {
  return '<img src="./raw/google-signin-mark.png" width="20" height="20" alt="" aria-hidden="true"><span>'+uiText(text)+'</span>';
}
function googleAccountAvailable() {
  return Boolean(onlineRoom.config?.googleOAuth&&location.protocol==="https:"&&isSecureContext&&
    (window.LanceGoogle&&window.LanceOnline||
     !window.LanceFiles&&!window.LanceOnline&&typeof BroadcastChannel==="function"));
}
function googleRandom(size) {
  return googleBase64(crypto.getRandomValues(new Uint8Array(size)));
}
function googleBase64(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function stopGoogleAccount() {
  const attempt=googleAttempt;
  if (!attempt) return;
  googleAttempt=null;
  clearTimeout(attempt.timeout);
  attempt.controller.abort();
  attempt.channel?.close();
  if (attempt.native) window.LanceGoogle.cancel(attempt.flow);
  const cancel=$("#roomGoogleCancel");
  if (cancel) cancel.hidden=true;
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
  const settings=await googleRead(attempt,"/auth/v1/settings");
  if (settings.disable_signup!==true||settings.external?.google!==true) {
    throw new Error("Configuração Google incompatível com este aplicativo");
  }
  if (!attempt.session||attempt.onProof) {
    return attempt.config.url+"/auth/v1/authorize?"+params;
  }
  if (attempt.session.refreshToken&&Date.now()+30000>=attempt.session.expiresAt) {
    await roomRefreshSession(attempt.session);
  }
  params.set("skip_http_redirect","true");
  const result=await googleRead(attempt,"/auth/v1/user/identities/authorize?"+params,attempt.session.token);
  const target=new URL(result.url);
  if (target.origin!=="https://accounts.google.com"||!target.pathname.startsWith("/o/oauth2/")||
      target.username||target.password||target.hash||
      target.searchParams.getAll("redirect_uri").length!==1||
      target.searchParams.get("redirect_uri")!==attempt.config.url+"/auth/v1/callback"||
      target.searchParams.get("response_type")!=="code") throw new Error("Destino Google inválido");
  return target.href;
}
async function finishGoogleAccount(attempt,code) {
  if (attempt.exchangeStarted||googleAttempt!==attempt||onlineRoom.config!==attempt.config) return;
  attempt.exchangeStarted=true;
  try {
    if (typeof code!=="string"||!googleCodePattern.test(code)) throw new Error("Retorno inválido");
    const result=await roomFetch("/auth/v1/token?grant_type=pkce",
      {auth_code:code,code_verifier:attempt.verifier},attempt.controller.signal,undefined,false,attempt.config);
    const session=roomSession(result);
    const current=attempt===googleAttempt&&onlineRoom.session===attempt.session&&onlineRoom.config===attempt.config;
    const valid=session.userId&&session.refreshToken&&session.googleLinked&&
      (!attempt.session||session.userId===attempt.session.userId);
    if (current&&valid&&attempt.onProof) {
      stopGoogleAccount();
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
    stopGoogleAccount();
    if (finishWelcomeAuth()||finishProfileAuth()||finishCommunityAuth()) return;
    roomRender();
    googleStatus(attempt.session?"Conta Google vinculada.":"Você entrou com Google.");
    if (!onlineRoom.accountView) {
      if (onlineRoom.searchIntent) void resumeMatchSearch();
      else void roomEnter();
    }
  } catch (_) {
    if (googleAttempt!==attempt) return;
    stopGoogleAccount();
    googleStatus("Não foi possível concluir a autenticação com Google.",attempt.status);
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
  } catch (_) {
    if (googleAttempt!==attempt) return;
    attempt.channel?.postMessage({type:"failed"});
    stopGoogleAccount();
    googleStatus("Não foi possível concluir a autenticação com Google.",attempt.status);
  }
}
function startGoogleAccount(link) {
  if (!googleAccountAvailable()||onlineRoom.pending||googleAttempt) return;
  const session=onlineRoom.session;
  if (link?(!session?.userId||session.googleLinked):Boolean(session)) return;
  openGoogleAttempt();
}
// Signs in again, without replacing the session in use, to prove who is asking for something serious.
function proveGoogleAccount(onProof,status) {
  if (!googleAccountAvailable()||!onlineRoom.session?.googleLinked) return;
  stopGoogleAccount();
  openGoogleAttempt(onProof,status);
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
      if (data?.type==="return"&&attempt.authorized) finishGoogleAccount(attempt,data.code);
      else if (data?.type==="ready"&&!attempt.started) {
        startGoogleAuthorization(attempt,callback);
      }
    };
    window.open(launcher.href,"_blank","noopener,noreferrer");
  }
  if (!onProof) $("#roomGoogleCancel").hidden=false;
  googleStatus("Conclua a autenticação na janela do Google.",status);
}

window.lanceGoogleResult=(flow,code)=>{
  const attempt=googleAttempt;
  if (attempt?.native&&attempt.authorized&&attempt.flow===flow&&onlineRoom.session===attempt.session) {
    finishGoogleAccount(attempt,code);
  }
};
