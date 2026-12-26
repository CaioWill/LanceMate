/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* New accounts: what the screens ask the server for. No screen here, only answers in one word.
   ways(config=onlineRoom.config)      {google,email}: the ways this version offers. Both false: no "Criar conta".
   await email({email,password})       "code" (also when the address already has an account), "closed", "busy", "weak", "limit" (the plan of the server ran out), "offline"
   await confirm({email,code,password}) "in", "wrong", "busy", "limit", "offline". After "in", close the screen and call arrive().
   await resend(email)                 "sent", "wait", "busy", "limit", "offline"
   The password lives only in the form. It is written again after the code: someone else may have started a sign-up with
   this address and a password of their own, and the server keeps the first one. */
const newAccount=(()=>{
  const LIMIT=12000,address=value=>String(value).trim().toLowerCase();
  // Grants already proved by the code and still without the new password, for a second try after a failure of the network.
  const proved=new WeakMap();
  function ways(config=onlineRoom.config) {
    if (onlineRoom.lan||!config||!isSecureContext) return {google:false,email:false};
    return {google:Boolean(config.googleSignUp&&googleAccountAvailable(config)),email:Boolean(config.allowSignUp&&config.emailSignupCode)};
  }
  const send=(path,data,config,token)=>roomFetch(path,data,AbortSignal.timeout(LIMIT),token,false,config);
  const refusal=error=>error.code==="lance_signup_closed"||error.code==="lance_signup_refused"||error.code==="signup_disabled"?"closed":
    error.status===402?"limit":error.status===429?"busy":error.code==="weak_password"?"weak":"offline";
  async function email({email,password}) {
    const config=onlineRoom.config;
    if (!ways(config).email) return "closed";
    if (!validNewPasswordInput(password)) return "weak";
    try {
      const result=await send("/auth/v1/signup",{email:address(email),password},config);
      // An account must never be ready without the code.
      if (typeof result?.access_token==="string") {void revokeAuthGrant(roomSession(result),config);return "closed";}
      rememberEmailSend(config,"signup",address(email));
      return "code";
    } catch (error) {return refusal(error);}
  }
  async function resend(email) {
    const config=onlineRoom.config,to=address(email);
    if (!ways(config).email) return "offline";
    if (!emailSendAllowed(config,"signup",to)) return "wait";
    rememberEmailSend(config,"signup",to);
    try {await send("/auth/v1/resend",{email:to,type:"signup"},config);return "sent";}
    catch (error) {return error.status===402?"limit":error.status===429?"busy":"offline";}
  }
  async function confirm({email,code,password}) {
    const config=onlineRoom.config,epoch=onlineRoom.epoch,to=address(email);
    const current=()=>onlineRoom.config===config&&onlineRoom.epoch===epoch&&!onlineRoom.session;
    if (!ways(config).email||!current()||!/^[0-9]{6,10}$/.test(code)) return "wrong";
    let grant=proved.get(config);
    if (grant?.email!==to||grant.code!==code) {
      try {
        const result=await send("/auth/v1/verify",{email:to,token:code,type:"signup"},config),session=roomSession(result);
        if (!session.userId||result.user?.email?.toLowerCase()!==to) {void revokeAuthGrant(session,config);return "wrong";}
        grant={email:to,code,session};proved.set(config,grant);
      } catch (error) {return error.status===402?"limit":error.status===429?"busy":error.status>=400&&error.status<500?"wrong":"offline";}
    }
    try {await send("/auth/v1/user",{password},config,grant.session.token);}
    catch (error) {if (error.code!=="same_password") return error.status===402?"limit":error.status===429?"busy":"offline";}
    proved.delete(config);
    if (!current()) {void revokeAuthGrant(grant.session,config);return "offline";}
    onlineRoom.session=grant.session;onlineRoom.error="";
    return "in";
  }
  // The same arrival as a sign-in.
  function arrive() {
    if (!onlineRoom.session) return;
    if (finishWelcomeAuth()||finishProfileAuth()||finishCommunityAuth()) return;
    if (onlineRoom.accountView) roomRender();
    else if (onlineRoom.searchIntent) void resumeMatchSearch();
    else roomEnter();
  }
  return {ways,email,resend,confirm,arrive};
})();
