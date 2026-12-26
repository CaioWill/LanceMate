/* SPDX-License-Identifier: AGPL-3.0-only */
// No answer, or no room left in the server: the same for every address, so saying it does not tell who has an account.
const recoveryUnreachable=error=>error?.status===402?"O servidor chegou ao limite por agora. O que é deste aparelho continua funcionando.":
  error?.status?"":"Não deu para falar com o servidor. Confira a internet e tente de novo.";
function openPasswordRecovery() {
  if (!onlineRoom.config?.emailRecovery||onlineRoom.session||onlineRoom.pending) return;
  stopGoogleAccount();
  const login=$("#roomLogin"), config=onlineRoom.config, epoch=onlineRoom.epoch;
  const modal=openSocialDialog("Recuperar senha");
  modal.classList.add("auth-recovery");
  accountEntry.dress(modal,"key",accountEntry.words("Vamos mandar um código de 6 números para o seu e-mail."));
  const content=modal.querySelector(".social-content"), status=modal.querySelector(".social-status");
  const sameContext=()=>login.isConnected&&!onlineRoom.session&&onlineRoom.config===config&&onlineRoom.epoch===epoch;
  const stillOpen=()=>modal.open&&sameContext();
  const say=(text,wrong=false)=>{status.textContent=text?uiText(text):"";status.toggleAttribute("data-wrong",wrong);if(wrong)status.scrollIntoView({block:"nearest"});};
  modal.addEventListener("close",()=>{
    for(const input of modal.querySelectorAll("input"))input.value="";
    if(sameContext())login.elements.email.focus();
  },{once:true});
  content.innerHTML='<form id="recoveryEmail" class="entry-body"><label class="entry-field">'+uiText("E-mail")+
    '<input type="email" name="email" autocomplete="email" maxlength="254" required></label>'+
    '<button type="submit" class="entry-button auth-primary">'+uiText("Receber o código")+'</button></form>';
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
    say("Enviando…");
    if(emailSendAllowed(config,"recovery",email)){
      let trouble="";
      try {
        await roomFetch("/auth/v1/recover",{email},AbortSignal.timeout(12000),undefined,false,config);
      } catch (error) {
        // Every other refusal shows the same result: it could tell that the address has an account.
        trouble=recoveryUnreachable(error);
      }
      if (trouble) {
        if (stillOpen()) {address.readOnly=false;submit.disabled=false;form.removeAttribute("aria-busy");say(trouble,true);}
        return;
      }
      rememberEmailSend(config,"recovery",email);
    }
    if (!stillOpen()) return;
    say("");
    accountEntry.dress(modal,"code",accountEntry.words("Se este e-mail tem conta, os 6 números chegam em instantes.")+' <b class="entry-address">'+escapeHTML(email)+'</b>');
    content.innerHTML='<form id="recoveryReset" class="entry-body entry-code" novalidate>'+
      passwordFieldMarkup("Nova senha","password","new-password")+accountEntry.hint()+
      passwordFieldMarkup("Confirme a nova senha","confirm","new-password")+
      '<button type="submit" class="entry-button auth-primary">'+uiText("Trocar a senha")+'</button>'+accountEntry.sender()+
      '<button type="button" id="recoveryResend" class="entry-link">'+uiText("Enviar outro")+'</button></form>';
    const reset=content.querySelector("form"),{password,confirm}=reset.elements;
    const squares=codeSquares(uiText("Código de 6 números"),()=>password.focus(),()=>{if(reset.dataset.state==="wrong"){reset.dataset.state="";say("");}}),{code}=squares;
    reset.prepend(squares.row);accountEntry.count(reset);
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
        say("Aguarde um minuto antes de solicitar outro código.",true);return;
      }
      squares.clear();lock(true);say("Enviando…");
      let trouble="";
      try{await roomFetch("/auth/v1/recover",{email},AbortSignal.timeout(12000),undefined,false,config);}catch(error){trouble=recoveryUnreachable(error);}
      if(!trouble)rememberEmailSend(config,"recovery",email);
      if(stillOpen()&&trouble){lock(false);say(trouble,true);return;}
      if(stillOpen()){lock(false);say("Se este e-mail tem conta, os 6 números chegam em instantes.");code.focus();}
    };
    code.focus();
    reset.onsubmit=async submitEvent=>{
      submitEvent.preventDefault();
      if (!stillOpen()||busy) return;
      if (code.value.length<6) {code.focus();return;}
      if (password.value!==confirm.value) {
        say("As senhas não coincidem.",true);
        confirm.focus();
        return;
      }
      if (!validNewPasswordInput(password.value)) {
        say(accountEntry.weakness(password.value),true);
        password.focus();
        return;
      }
      lock(true);
      const newPassword=password.value,token=code.value;
      password.value=confirm.value="";squares.clear();password.dispatchEvent(new Event("input"));
      say("Verificando…");
      let recoverySession, changed=false, missed=false;
      try {
        const result=await roomFetch("/auth/v1/verify",{email,token,type:"recovery"},AbortSignal.timeout(12000),undefined,false,config);
        recoverySession=roomSession(result);
        if (!stillOpen()) return;
        if (!recoverySession.userId||result.user?.email?.toLowerCase()!==email) throw new Error("Identidade inesperada");
        const updated=await roomFetch("/auth/v1/user",{password:newPassword},AbortSignal.timeout(12000),recoverySession.token,false,config);
        if(updated?.id!==recoverySession.userId)throw new Error("Identidade inesperada");
        changed=true;
      } catch (error) {
        const trouble=recoverySession?"":recoveryUnreachable(error);
        // Nothing was refused: what was typed goes back, and one tap tries again.
        if (stillOpen()&&trouble) {missed=true;code.value=token;code.dispatchEvent(new Event("input"));password.value=confirm.value=newPassword;password.dispatchEvent(new Event("input"));say(trouble,true);}
        else if (stillOpen()) {reset.dataset.state="wrong";say("Não deu para trocar a senha. Confira os números, peça outro código ou use uma senha diferente.",true);}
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
          }else if(!missed)code.focus();
        }
      }
    };
  };
}
