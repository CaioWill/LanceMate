/* SPDX-License-Identifier: AGPL-3.0-only */
function validNewPasswordInput(value) {
  return Array.from(value).length>=15&&new TextEncoder().encode(value).length<=72;
}
let authPasswordFieldSequence=0;
function passwordVisibilityIcon(visible) {
  const path=visible?
    '<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.8 5.2A10.9 10.9 0 0 1 12 5c5.5 0 9 7 9 7a15.8 15.8 0 0 1-2.4 3.2M6.5 6.5C4 8.2 3 12 3 12s3.5 7 9 7a9.3 9.3 0 0 0 4.2-1.1"/>':
    '<path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z"/><circle cx="12" cy="12" r="3"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+path+'</svg>';
}
function passwordFieldMarkup(label,name,autocomplete) {
  const id="auth-password-"+(++authPasswordFieldSequence);
  return '<div class="auth-password-field"><label for="'+id+'">'+uiText(label)+'</label>'+
    '<div class="auth-password-control"><input id="'+id+'" type="password" name="'+name+'" autocomplete="'+autocomplete+'" required>'+
    '<button type="button" class="auth-password-toggle" aria-controls="'+id+'" aria-pressed="false">'+passwordVisibilityIcon(false)+'</button></div></div>';
}
function bindPasswordVisibility(form) {
  for (const group of form.querySelectorAll(".auth-password-field")) {
    const input=group.querySelector("input"),button=group.querySelector("button"),label=group.querySelector("label").textContent;
    function updateVisibility(visible) {
      const text=uiText(visible?"Ocultar senha":"Mostrar senha");
      button.innerHTML=passwordVisibilityIcon(visible);
      button.setAttribute("aria-label",text+" — "+label);
      button.title=text;
      button.setAttribute("aria-pressed",String(visible));
    }
    updateVisibility(false);
    button.onclick=()=>{
      const show=input.type==="password";
      input.type=show?"text":"password";
      updateVisibility(show);
    };
  }
}
function passwordRuleMarkup() {
  return '<p class="auth-hint">'+uiText("Use pelo menos 15 caracteres e no máximo 72 bytes UTF-8. Frases-senha e espaços são permitidos.")+'</p>';
}
function renderDedicatedSignup(target,alert,buttonBack) {
  target.innerHTML='<div class="auth-shell"><form id="roomSignupForm" class="auth-surface auth-form">'+
    '<header class="auth-heading"><img src="./raw/lancemate-monogram.svg" width="48" height="48" alt=""><div><span>LanceMate</span><h2>'+
    uiText("Criar conta")+'</h2></div></header>'+
    '<label>'+uiText("E-mail")+'<input type="email" name="email" autocomplete="email" required></label>'+
    passwordFieldMarkup("Nova senha","password","new-password")+
    passwordFieldMarkup("Confirme a nova senha","confirm","new-password")+passwordRuleMarkup()+
    '<button type="submit" class="auth-primary">'+uiText("Criar conta")+'</button>'+alert+'</form>'+buttonBack+'</div>';
  const form=target.querySelector("#roomSignupForm");
  bindPasswordVisibility(form);
  form.onsubmit=event=>{
    event.preventDefault();
    if(!onlineRoom.config?.allowSignUp||onlineRoom.pending)return;
    const {password,confirm}=form.elements;
    if(!validNewPasswordInput(password.value)){
      target.querySelector("#roomStatus").textContent=uiText("A senha deve ter pelo menos 15 caracteres e no máximo 72 bytes UTF-8.");
      password.focus();return;
    }
    if(password.value!==confirm.value){
      target.querySelector("#roomStatus").textContent=uiText("As senhas não coincidem.");confirm.focus();return;
    }
    // Registration remains conditional on the existing admission policy.
    // Numeric confirmation additionally requires an explicit Web capability.
    roomLogin(form,true);
  };
  form.elements.email.focus({preventScroll:true});
}

// In-memory UX cooldown only; Auth remains authoritative. Separate purpose and
// project, bounded retention. Never persist email, password, or OTP.
const authEmailSendTimes=new WeakMap();
function emailSendAllowed(config,purpose,email) {
  return Date.now()>=(authEmailSendTimes.get(config)?.get(purpose+":"+email)||0);
}
function rememberEmailSend(config,purpose,email) {
  let entries=authEmailSendTimes.get(config);
  if(!entries){entries=new Map();authEmailSendTimes.set(config,entries);}
  for(const [key,until] of entries) if(until<=Date.now())entries.delete(key);
  if(entries.size>=32)entries.delete(entries.keys().next().value);
  entries.set(purpose+":"+email,Date.now()+60000);
}
function signupCodeAvailable(config=onlineRoom.config) {
  // The native bridge has no signup OTP/resend contract yet. Do not broaden it.
  return Boolean(config?.allowSignUp&&config.emailSignupCode&&!window.LanceOnline&&
    location.protocol==="https:"&&isSecureContext);
}
function openSignupConfirmation(initialEmail="") {
  if(!signupCodeAvailable()||onlineRoom.session||onlineRoom.pending||!$("#roomLogin"))return;
  stopGoogleAccount();
  const login=$("#roomLogin"),config=onlineRoom.config,epoch=onlineRoom.epoch;
  const modal=openSocialDialog("Confirmar e-mail");
  modal.classList.add("auth-surface","auth-recovery","auth-signup-confirm");
  const content=modal.querySelector(".social-content"),status=modal.querySelector(".social-status");
  const sameContext=()=>login.isConnected&&!onlineRoom.session&&
    onlineRoom.config===config&&onlineRoom.epoch===epoch&&signupCodeAvailable(config);
  const active=()=>modal.open&&sameContext();
  const neutral="Se o cadastro estiver disponível, siga as instruções enviadas ao seu e-mail.";
  content.innerHTML='<form id="signupConfirm" class="auth-form">'+
    '<p class="auth-hint">'+uiText("Digite o código recebido por e-mail. Após confirmar, entre na sua conta.")+'</p>'+
    '<label>'+uiText("E-mail")+'<input name="email" type="email" autocomplete="email" maxlength="254" required></label>'+
    '<label>'+uiText("Código recebido por e-mail")+'<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required></label>'+
    '<button type="submit" class="auth-primary">'+uiText("Confirmar e-mail")+'</button>'+
    '<button type="button" id="signupResend">'+uiText("Reenviar código")+'</button></form>';
  const form=content.querySelector("form"),{email,code}=form.elements;
  email.value=initialEmail||login.elements.email.value;
  const resend=form.querySelector("#signupResend");
  let busy=false,confirmedAddress="";
  function lock(value) {
    busy=value;form.setAttribute("aria-busy",String(value));
    email.readOnly=value;code.readOnly=value;
    for(const button of form.querySelectorAll("button"))button.disabled=value;
  }
  modal.addEventListener("close",()=>{
    code.value="";email.value="";
    if(sameContext()){
      if(confirmedAddress) {
        login.elements.email.value=confirmedAddress;
        $("#roomStatus").textContent=uiText("E-mail confirmado. Entre na sua conta.");
        login.elements.password.focus();
      } else login.elements.email.focus();
    }
  },{once:true});
  resend.onclick=async()=>{
    if(!active()||busy||!email.reportValidity())return;
    const address=email.value.trim().toLowerCase();
    if(!emailSendAllowed(config,"signup",address)){
      status.textContent=uiText("Aguarde um minuto antes de solicitar outro código.");return;
    }
    rememberEmailSend(config,"signup",address);
    code.value="";lock(true);status.textContent=uiText("Enviando código…");
    try {await roomFetch("/auth/v1/resend",{email:address,type:"signup"},AbortSignal.timeout(12000),undefined,false,config);}
    catch(_){}
    if(active()){lock(false);status.textContent=uiText(neutral);code.focus();}
  };
  form.onsubmit=async event=>{
    event.preventDefault();if(!active()||busy)return;
    const address=email.value.trim().toLowerCase(),token=code.value;
    if(!/^[0-9]{6,10}$/.test(token))return;
    code.value="";lock(true);status.textContent=uiText("Verificando…");
    let grant;
    try {
      const result=await roomFetch("/auth/v1/verify",{email:address,token,type:"signup"},AbortSignal.timeout(12000),undefined,false,config);
      grant=roomSession(result);
      if(!grant.userId||result.user?.email?.toLowerCase()!==address)throw new Error("Identidade inesperada");
      if(active())confirmedAddress=address;
    }catch(_){
      if(active())status.textContent=uiText("Não foi possível confirmar. Confira o código ou solicite outro.");
    }finally{
      if(grant)await revokeAuthGrant(grant,config);
      if(active()){
        lock(false);
        if(confirmedAddress)modal.close();
        else code.focus();
      }
    }
  };
  (initialEmail?code:email).focus();
}
