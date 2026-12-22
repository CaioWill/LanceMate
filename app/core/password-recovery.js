/* SPDX-License-Identifier: AGPL-3.0-only */
function openPasswordRecovery() {
  if (!onlineRoom.config?.emailRecovery||onlineRoom.session||onlineRoom.pending) return;
  stopGoogleAccount();
  const login=$("#roomLogin"), config=onlineRoom.config, epoch=onlineRoom.epoch;
  const modal=openSocialDialog("Recuperar senha");
  modal.classList.add("auth-surface","auth-recovery");
  const content=modal.querySelector(".social-content"), status=modal.querySelector(".social-status");
  const sameContext=()=>login.isConnected&&!onlineRoom.session&&onlineRoom.config===config&&onlineRoom.epoch===epoch;
  const stillOpen=()=>modal.open&&sameContext();
  const neutral=uiText("Se houver uma conta para este e-mail e o envio estiver disponível, você receberá um código.");
  modal.addEventListener("close",()=>{
    for(const input of modal.querySelectorAll("input"))input.value="";
    if(sameContext())login.elements.email.focus();
  },{once:true});
  content.innerHTML='<form id="recoveryEmail" class="auth-form"><label>'+uiText("E-mail")+
    '<input type="email" name="email" autocomplete="email" maxlength="254" required></label>'+
    '<button type="submit" class="auth-primary">'+uiText("Enviar código de recuperação")+'</button></form>';
  const form=content.querySelector("form");
  const address=form.elements.email;
  address.value=login.elements.email.value;
  address.focus();
  form.onsubmit=async event=>{
    event.preventDefault();
    const email=address.value.trim().toLowerCase();
    const submit=form.querySelector("button");
    if (!stillOpen()||submit.disabled) return;
    address.readOnly=true;
    submit.disabled=true;
    form.setAttribute("aria-busy","true");
    status.textContent=uiText("Enviando código…");
    if(emailSendAllowed(config,"recovery",email)){
      rememberEmailSend(config,"recovery",email);
      try {
        await roomFetch("/auth/v1/recover",{email},AbortSignal.timeout(12000),undefined,false,config);
      } catch (_) {
        // Always show the same result for an email request.
      }
    }
    if (!stillOpen()) return;
    status.textContent=neutral;
    content.innerHTML='<form id="recoveryReset" class="auth-form"><label>'+uiText("Código recebido por e-mail")+
      '<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required></label>'+
      passwordFieldMarkup("Nova senha","password","new-password")+
      passwordFieldMarkup("Confirme a nova senha","confirm","new-password")+passwordRuleMarkup()+
      '<button type="submit" class="auth-primary">'+uiText("Alterar senha")+'</button>'+
      '<button type="button" id="recoveryResend">'+uiText("Reenviar código")+'</button></form>';
    const reset=content.querySelector("form"), {code,password,confirm}=reset.elements;
    bindPasswordVisibility(reset);
    let busy=false;
    function lock(value){
      busy=value;reset.setAttribute("aria-busy",String(value));
      for(const input of reset.querySelectorAll("input"))input.readOnly=value;
      for(const button of reset.querySelectorAll("button"))button.disabled=value;
    }
    reset.querySelector("#recoveryResend").onclick=async()=>{
      if(!stillOpen()||busy)return;
      if(!emailSendAllowed(config,"recovery",email)){
        status.textContent=uiText("Aguarde um minuto antes de solicitar outro código.");return;
      }
      rememberEmailSend(config,"recovery",email);
      code.value="";lock(true);status.textContent=uiText("Enviando código…");
      try{await roomFetch("/auth/v1/recover",{email},AbortSignal.timeout(12000),undefined,false,config);}catch(_){}
      if(stillOpen()){lock(false);status.textContent=neutral;code.focus();}
    };
    code.focus();
    reset.onsubmit=async submitEvent=>{
      submitEvent.preventDefault();
      if (!stillOpen()||busy) return;
      if (password.value!==confirm.value) {
        status.textContent=uiText("As senhas não coincidem.");
        confirm.focus();
        return;
      }
      if (!validNewPasswordInput(password.value)) {
        status.textContent=uiText("A senha deve ter pelo menos 15 caracteres e no máximo 72 bytes UTF-8.");
        password.focus();
        return;
      }
      lock(true);
      const newPassword=password.value,token=code.value;
      password.value=confirm.value=code.value="";
      status.textContent=uiText("Verificando…");
      let recoverySession, changed=false;
      try {
        const result=await roomFetch("/auth/v1/verify",{email,token,type:"recovery"},AbortSignal.timeout(12000),undefined,false,config);
        code.value="";
        recoverySession=roomSession(result);
        if (!stillOpen()) return;
        if (!recoverySession.userId||result.user?.email?.toLowerCase()!==email) throw new Error("Identidade inesperada");
        const updated=await roomFetch("/auth/v1/user",{password:newPassword},AbortSignal.timeout(12000),recoverySession.token,false,config);
        if(updated?.id!==recoverySession.userId)throw new Error("Identidade inesperada");
        changed=true;
      } catch (_) {
        if (stillOpen()) status.textContent=uiText("Não foi possível alterar a senha. Confira o código ou solicite outro e tente uma senha diferente.");
      } finally {
        if (recoverySession) await revokeAuthGrant(recoverySession,config);
        if(stillOpen()){
          lock(false);
          if(changed){
            modal.addEventListener("close",()=>{
              if(sameContext()){
                $("#roomStatus").textContent=uiText("Senha alterada. Entre com a nova senha.");
                login.elements.email.value=email;
                login.elements.password.focus();
              }
            },{once:true});
            modal.close();
          }else code.focus();
        }
      }
    };
  };
}
