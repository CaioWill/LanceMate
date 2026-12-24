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
