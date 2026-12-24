// SPDX-License-Identifier: AGPL-3.0-only
// Sign-in, authenticator setup and ownership recovery of the web panel. The administration screens
// themselves are the app's own (app/core/admin-panel.js), with the same order, names and behaviour.
const byId = id => document.getElementById(id);
const PANEL_TEXT={
  "Administração":["Administration","Administración"],
  "Idioma":["Language","Idioma"],
  "Tema":["Theme","Tema"],
  "Sistema":["System","Sistema"],
  "Claro":["Light","Claro"],
  "Escuro":["Dark","Oscuro"],
  "Tamanho do texto":["Text size","Tamaño del texto"],
  "Padrão":["Default","Predeterminado"],
  "Grande":["Large","Grande"],
  "Muito grande":["Extra large","Muy grande"],
  "Sair":["Sign out","Salir"],
  "Entrar":["Sign in","Entrar"],
  "E-mail":["Email","Correo"],
  "Senha":["Password","Contraseña"],
  "Use a mesma conta do jogo.":["Use the same account as the game.","Usa la misma cuenta del juego."],
  "Preparar esta conta para ser a proprietária":["Prepare this account to be the owner","Preparar esta cuenta para ser la propietaria"],
  "Configurar o autenticador":["Set up the authenticator","Configurar el autenticador"],
  "Antes de entrar, ligue um aplicativo autenticador à sua conta.":["Before entering, connect an authenticator app to your account.","Antes de entrar, conecta una aplicación de autenticación a tu cuenta."],
  "Gerar chave":["Create key","Crear clave"],
  "Adicione esta chave no autenticador, como código baseado em tempo. Não mostre a ninguém.":["Add this key to the authenticator as a time-based code. Do not show it to anyone.","Añade esta clave en el autenticador como código basado en tiempo. No la muestres a nadie."],
  "Código do autenticador":["Authenticator code","Código del autenticador"],
  "Confirme a configuração no autenticador":["Confirm the setup in the authenticator","Confirma la configuración en el autenticador"],
  "Seis números":["Six digits","Seis números"],
  "Autenticador":["Authenticator","Autenticador"],
  "Autenticador {number}":["Authenticator {number}","Autenticador {number}"],
  "Confirmar":["Confirm","Confirmar"],
  "Cancelar":["Cancel","Cancelar"],
  "Autenticador confirmado":["Authenticator confirmed","Autenticador confirmado"],
  "Deixe esta tela aberta enquanto a conta é definida no servidor, em até cinco minutos.":["Keep this screen open while the account is set on the server, within five minutes.","Deja esta pantalla abierta mientras se define la cuenta en el servidor, en un máximo de cinco minutos."],
  "Abrir o painel":["Open the panel","Abrir el panel"],
  "Processando…":["Processing…","Procesando…"],
  "E-mail ou senha não conferem.":["Email or password do not match.","El correo o la contraseña no coinciden."],
  "Confirme o e-mail da conta de jogo antes de entrar.":["Confirm the game account's email before signing in.","Confirma el correo de la cuenta de juego antes de entrar."],
  "Código errado ou vencido. Tente com o código que aparece agora.":["Wrong or expired code. Try the code shown now.","Código incorrecto o vencido. Prueba con el código que aparece ahora."],
  "Muitas tentativas. Espere um pouco e tente de novo.":["Too many attempts. Wait a little and try again.","Demasiados intentos. Espera un poco e inténtalo de nuevo."],
  "Não deu certo. Confira os dados e tente de novo.":["That did not work. Check the details and try again.","No funcionó. Comprueba los datos e inténtalo de nuevo."],
  "Sem internet. Tente de novo quando a conexão voltar.":["No internet. Try again when the connection is back.","Sin internet. Inténtalo de nuevo cuando vuelva la conexión."],
  "Você saiu aqui, mas o servidor não confirmou.":["You signed out here, but the server did not confirm it.","Saliste aquí, pero el servidor no lo confirmó."],
  "Não foi possível abrir a sessão.":["Could not open the session.","No se pudo abrir la sesión."],
  "Não foi possível confirmar agora.":["Could not confirm right now.","No se pudo confirmar ahora."],
  "Não foi possível preparar o autenticador.":["Could not set up the authenticator.","No se pudo preparar el autenticador."],
  "Digite os seis números do autenticador.":["Type the six digits from the authenticator.","Escribe los seis números del autenticador."],
  "Você saiu.":["You signed out.","Saliste."],
  "Falta a configuração deste painel. Veja online/README.md.":["This panel is not configured. See online/README.md.","Falta la configuración de este panel. Consulta online/README.md."]
};
const locale=()=>byId("admin-language").value;
const tr=(key,values={})=>{
  const phrase=locale()==="pt-BR"?key:PANEL_TEXT[key]?.[locale()==="en"?0:1]??key;
  return phrase.replace(/\{(\w+)\}/g,(match,name)=>Object.hasOwn(values,name)?String(values[name]):match);
};
const show=(id,visible)=>{byId(id).hidden=!visible;};
let statusMessage="";
const status=message=>{statusMessage=message;byId("status").textContent=tr(message);};
const uuid=value=>typeof value==="string"&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const authMessages=new Map([
  ["invalid_credentials","E-mail ou senha não conferem."],
  ["email_not_confirmed","Confirme o e-mail da conta de jogo antes de entrar."],
  ["mfa_verification_failed","Código errado ou vencido. Tente com o código que aparece agora."],
  ["mfa_challenge_expired","Código errado ou vencido. Tente com o código que aparece agora."]
]);

let config,token,factors=[],unverifiedFactor=null,pendingAction=null,busy=false,preparingRecovery=false,panel=null,lifecycle=new AbortController(),screenTitle="";
function translatePanel() {
  document.documentElement.lang=locale();
  for(const node of document.querySelectorAll("[data-tr]"))node.textContent=tr(node.dataset.tr);
  if(statusMessage)byId("status").textContent=tr(statusMessage);
  if(panel)panel.redraw();else title("");
}
function title(text) {
  screenTitle=text;byId("panel-title").textContent=text||tr("Administração");
  document.title=(text&&text!==tr("Administração")?text+" · ":"")+tr("Administração")+" · LanceMate";
}

async function request(path,{method="POST",body,session=token}={}) {
  const headers={apikey:config.key};
  if(session)headers.Authorization="Bearer "+session;
  if(body!==undefined)headers["Content-Type"]="application/json";
  const response=await fetch(config.origin+path,{
    method,headers,body:JSON.stringify(body),credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",
    signal:AbortSignal.any([lifecycle.signal,AbortSignal.timeout(12000)])
  });
  if(!response.ok){
    const failure=await response.json().catch(()=>null);
    throw Object.assign(new Error("Falha no serviço"),{status:response.status,code:failure?.code??failure?.error_code});
  }
  if(response.status===204)return null;
  const payload=await response.text();
  return payload?JSON.parse(payload):null;
}
const own=()=>{try{return JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub??null;}catch(_){return null;}};

function resetSession() {
  lifecycle.abort();lifecycle=new AbortController();
  panel?.close();panel=null;token=null;factors=[];unverifiedFactor=null;pendingAction=null;preparingRecovery=false;
  for(const id of ["logout","enrollment","setup-key","verify","recovery","console"])show(id,false);
  byId("setup-key").querySelector("code").textContent="";byId("verify").reset();
  byId("login").elements.recovery.checked=false;byId("enroll").disabled=false;
  show("login",Boolean(config));history.replaceState(null,"",location.pathname);title("");
}
async function closeSession() {
  const session=token;resetSession();
  if(!session)return;
  try{await request("/auth/v1/logout?scope=local",{session});}
  catch(error){if(error.status!==401)throw new Error("Você saiu aqui, mas o servidor não confirmou.");}
}
async function run(operation) {
  if(busy)return;
  busy=true;
  const buttons=document.querySelectorAll("button:not(:disabled)");
  for(const button of buttons)button.setAttribute("aria-disabled","true");
  status("Processando…");
  try{await operation();}
  catch(error){
    if(error.name==="AbortError")return;
    status(error.status===429?"Muitas tentativas. Espere um pouco e tente de novo.":error.status?authMessages.get(error.code)??"Não deu certo. Confira os dados e tente de novo."
      :error instanceof TypeError||error.name==="TimeoutError"?"Sem internet. Tente de novo quando a conexão voltar.":error.message);
  }finally{
    for(const button of buttons)button.removeAttribute("aria-disabled");
    busy=false;if(statusMessage==="Processando…")status("");
  }
}
function acceptToken(result) {
  const candidate=result?.access_token;
  if(typeof candidate!=="string"||candidate.length>8192||!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(candidate))throw new Error("Não foi possível abrir a sessão.");
  token=candidate;
}
async function elevate(factor,code) {
  const path="/auth/v1/factors/"+factor,challenge=await request(path+"/challenge",{body:{}});
  if(!uuid(challenge?.id))throw new Error("Não foi possível confirmar agora.");
  acceptToken(await request(path+"/verify",{body:{challenge_id:challenge.id,code}}));
}
function startVerification(heading,action) {
  pendingAction=action;
  const select=byId("verify").elements.factor,available=unverifiedFactor?[unverifiedFactor]:factors;
  select.replaceChildren(...available.map((factor,index)=>new Option(factor.friendly_name||tr("Autenticador {number}",{number:index+1}),factor.id)));
  byId("verify-title").dataset.tr=heading;byId("verify-title").textContent=tr(heading);
  show("factor-label",available.length>1);show("verify",true);byId("verify").elements.code.focus();
}
function finishSignIn() {
  if(preparingRecovery){show("recovery",true);byId("recovery-complete").focus();}
  else openPanel();
}
// The address keeps the open area, so the browser's Back button works as in the app.
const area=()=>/^#\/(\w+)(?:\/(\w+))?$/.exec(location.hash)?.slice(1)??[null,null];
function openPanel() {
  show("recovery",false);show("login",false);show("console",true);
  panel=createAdminPanel(byId("admin-panel"),{
    language:locale,user:own(),confirmed:true,factors:factors.map(factor=>({id:factor.id,label:factor.friendly_name})),
    rpc:(name,body)=>request("/rest/v1/rpc/lance_admin_"+name,{body}),elevate,
    title(text,focus,place) {
      title(text);if(focus)byId("panel-title").focus({preventScroll:true});scrollTo(0,0);
      const next=place.area?"#/"+place.area+(place.step?"/"+place.step:""):"";
      if(location.hash!==next)history.pushState(null,"",location.pathname+next);
    },
    leave:null,tests:null,capacityWrites:true,
    lost(message) {void closeSession().catch(()=>{}).then(()=>{statusMessage="";byId("status").textContent=message;});}
  });
}
addEventListener("popstate",()=>{if(panel&&!panel.closed)panel.go(...area(),{focus:true});});

byId("admin-language").onchange=translatePanel;
byId("admin-theme").onchange=event=>{document.documentElement.dataset.theme=event.target.value;};
byId("admin-text").onchange=event=>{document.documentElement.dataset.text=event.target.value;};
byId("login").addEventListener("submit",event=>{
  event.preventDefault();
  const form=event.currentTarget;
  void run(async()=>{
    const body={email:form.elements.email.value.trim(),password:form.elements.password.value};
    preparingRecovery=form.elements.recovery.checked;form.elements.password.value="";
    acceptToken(await request("/auth/v1/token?grant_type=password",{body}));
    try{
      const user=await request("/auth/v1/user",{method:"GET"});
      factors=(user.factors??[]).filter(factor=>factor.status==="verified"&&factor.factor_type==="totp"&&uuid(factor.id));
    }catch(error){await closeSession().catch(()=>{});throw error;}
    show("login",false);show("logout",true);
    if(factors.length)startVerification("Código do autenticador",finishSignIn);
    else{show("enrollment",true);byId("enroll").focus();}
  });
});
byId("enroll").addEventListener("click",()=>run(async()=>{
  const factor=await request("/auth/v1/factors",{body:{factor_type:"totp"}});
  if(!uuid(factor.id)||!/^[A-Z2-7]{16,128}$/.test(factor.totp?.secret))throw new Error("Não foi possível preparar o autenticador.");
  unverifiedFactor={id:factor.id,friendly_name:"LanceMate"};
  byId("setup-key").querySelector("code").textContent=factor.totp.secret;byId("enroll").disabled=true;show("setup-key",true);
  startVerification("Confirme a configuração no autenticador",finishSignIn);
}));
// Pasted text may bring spaces; the sixth digit already confirms.
byId("verify").elements.code.addEventListener("input",event=>{
  const digits=event.target.value.replace(/\D/g,"").slice(0,6);if(event.target.value!==digits)event.target.value=digits;
  if(digits.length===6)byId("verify").requestSubmit();
});
byId("verify").addEventListener("submit",event=>{
  event.preventDefault();
  void run(async()=>{
    const form=byId("verify"),factor=form.elements.factor.value,code=form.elements.code.value;
    form.elements.code.value="";
    if(!(unverifiedFactor?[unverifiedFactor]:factors).some(entry=>entry.id===factor)||!/^\d{6}$/.test(code)||!pendingAction)throw new Error("Digite os seis números do autenticador.");
    await elevate(factor,code);
    if(unverifiedFactor)factors=[unverifiedFactor];
    unverifiedFactor=null;byId("setup-key").querySelector("code").textContent="";
    show("setup-key",false);show("enrollment",false);show("verify",false);
    const action=pendingAction;pendingAction=null;await action();
  });
});
byId("cancel").addEventListener("click",()=>run(closeSession));
byId("recovery-complete").addEventListener("click",()=>{preparingRecovery=false;openPanel();});
byId("logout").addEventListener("click",()=>run(async()=>{await closeSession();status("Você saiu.");byId("login").elements.email.focus();}));
addEventListener("pagehide",resetSession);

translatePanel();
try{
  const response=await fetch("./.env.panel.json",{cache:"no-store",redirect:"error"});
  if(!response.ok)throw new Error("config");
  const source=await response.json(),url=new URL(source.url);
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url.href)||!/^sb_publishable_[A-Za-z0-9_-]{15,180}$/.test(source.publishableKey))throw new Error("config");
  config={origin:url.origin,key:source.publishableKey};resetSession();
}catch(_){status("Falta a configuração deste painel. Veja online/README.md.");}
