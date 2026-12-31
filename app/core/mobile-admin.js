/* SPDX-License-Identifier: AGPL-3.0-only */
// Entry of the administration inside the app. The screens are in admin-panel.js and load only for who may open them.
let adminView=null,adminWaiting={user:null,count:0,at:0};

function adminRPC(view,name,body={}) {
  // Leaving the screen or twelve seconds, whichever comes first (AbortSignal.any needs a newer WebView).
  const stop=new AbortController(),leave=()=>stop.abort(view.lifecycle.signal.reason),limit=setTimeout(()=>stop.abort(new DOMException("timeout","TimeoutError")),12000);
  if(view.lifecycle.signal.aborted)leave();else view.lifecycle.signal.addEventListener("abort",leave,{once:true});
  return roomAuthorized("/rest/v1/rpc/lance_admin_"+name,body,stop.signal,view.session).finally(()=>{clearTimeout(limit);view.lifecycle.signal.removeEventListener("abort",leave);});
}
function stopMobileAdmin() {
  adminView?.panel?.close();
  adminView?.lifecycle.abort();
  adminView=null;
  $("#mobileAdmin").replaceChildren();
}
// The number beside "Mais" and "Administração". It belongs to one account and goes away with it.
function adminBadge() {
  const count=adminWaiting.user&&adminWaiting.user===onlineRoom.session?.userId?adminWaiting.count:0;
  for(const node of $$("[data-admin-count]")){node.hidden=!count;node.textContent=count>9?"9+":count?String(count):"";node.setAttribute("aria-label",uiText(count===1?"1 coisa espera por você":"{n} coisas esperam por você",{n:count}));}
}
const adminToken=token=>{try{return JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));}catch(_){return {};}};
// Quiet check, only for who already opened the administration here and still has a confirmed session.
async function adminCheckWaiting() {
  const session=onlineRoom.session,user=session?.userId;
  adminBadge();
  if(!user||onlineRoom.lan||readSaved("lcAdminEntry","")!==user||adminToken(session.token).aal!=="aal2")return;
  if(document.hidden||adminWaiting.user===user&&Date.now()-adminWaiting.at<120000)return;
  adminWaiting={user,count:adminWaiting.user===user?adminWaiting.count:0,at:Date.now()};
  const view={session,lifecycle:new AbortController()};
  try{
    const answer=await adminRPC(view,"pending").catch(async error=>{
      if(error.status!==404)throw error;
      const count=async(name,args,test)=>{try{return (await adminRPC(view,name,args)).filter(test).length;}catch(denied){if(denied.status===403)return 0;throw denied;}};
      return {reports:await count("reports",{},row=>row.decision==="open"),
        contributions:await count("contributions",{queue_state:"received"},()=>true)+await count("contributions",{queue_state:"reviewing"},()=>true)};
    });
    const content=await adminRPC(view,"content_waiting").catch(()=>0); // before the server has it, or without permission
    const faults=await adminRPC(view,"faults_waiting").catch(()=>0);
    const room=await adminRPC(view,"capacity").catch(()=>null); // only the owner reads it: a limit of the server coming near is told here, with the panel closed
    adminWaiting.count=(answer.reports||0)+(answer.contributions||0)+(Number(content)||0)+(Number(faults)||0)+(room?.unread>0?1:0);
  }catch(_){/* The number is a convenience: offline or refused, the last one stays. */}
  adminBadge();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void adminCheckWaiting();});

/* Who may see the entry: the row in "Mais" and, with the menu at the side, an item of its own below Ajuda. The server answers for
   this account and answers again at every operation; here it only shows or hides the way in. */
let adminAccess={user:null,factors:[],invited:""},adminAsked={user:null,again:0};
const adminSession=()=>onlineRoom.lan||!onlineRoom.config?null:onlineRoom.session;
function adminEntries() {
  const user=adminSession()?.userId,open=Boolean(user&&adminAccess.user===user&&(adminAccess.factors.length||adminAccess.invited));
  $("#moreAdmin").hidden=$("#navAdmin").hidden=!open;
  adminBadge();
}
let adminFinding=null; // {session, answer}: two screens that ask together share one question
function adminFindEntry() {
  const session=adminSession();
  if (session&&adminFinding?.session===session) return adminFinding.answer;
  const mine={session,answer:adminLookEntry()};adminFinding=mine;
  return mine.answer.finally(()=>{if (adminFinding===mine) adminFinding=null;});
}
async function adminLookEntry() {
  const session=adminSession();
  adminEntries();
  if (!session) {adminAccess={user:null,factors:[],invited:""};adminAsked={user:null,again:0};return;}
  adminAsked={user:session.userId,again:Infinity};
  const view={session,lifecycle:new AbortController()};
  try {
    const factors=await adminRPC(view,"entry");
    if (session!==adminSession()||!Array.isArray(factors)) return;
    // Nobody without an authenticator has a factor: the server says if this person was called to the team and still has to turn one on.
    const called=factors.length?[]:await adminRPC(view,"invited").catch(error=>{if (error.status===404) return [];throw error;}), invited=called?.[0]?.member_role; // 404: before the server has it
    if (session!==adminSession()) return;
    adminAccess={user:session.userId,invited:["administrator","moderator","contributor"].includes(invited)?invited:"",factors:factors.map(factor=>factor?.factor_id).filter(id=>typeof id==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))};
    homeWidgets.team(adminAccess.factors.length?session.userId:"");
    if(adminAccess.invited)notifications.notify("team",{key:"team:"+session.userId+":"+adminAccess.invited});
    if(adminAccess.factors.length)void adminCheckWaiting();
    else if(session.userId&&readSaved("lcAdminEntry","")===session.userId)localStorage.removeItem("lcAdminEntry");
  } catch (error) {
    // Offline or unavailable: what was known in this session stays. A refusal takes the entry away.
    if ([401,403].includes(error.status)) {if (adminAccess.user===session.userId) {adminAccess.factors=[];adminAccess.invited="";homeWidgets.team("");}}
    else if (adminAsked.user===session.userId) adminAsked.again=Date.now()+60000;
  }
  adminEntries();
}
function renderMore() {void adminFindEntry();supportScreen.look();}
// With the menu at the side nobody passes through "Mais": one question for each account while the app is open. A renewed session
// does not ask again; without an answer from the server, at most one new try a minute, when the person changes screen.
const ADMIN_ASK_EVERY=12*3600000;
// On a phone, whoever never opens "Mais" would not know that the owner called them: one question for each account, twice a day at most.
function adminAskInvitation() {
  const user=adminSession()?.userId;
  if (!user||document.hidden) return;
  const last=readSaved("lcAdminAsked",{});
  if (last.user===user&&Date.now()-last.at<ADMIN_ASK_EVERY&&Date.now()>=last.at) return;
  try {writeSaved("lcAdminAsked",{user,at:Date.now()});} catch (_) {}
  void adminFindEntry();
}
function adminWatchSession() {
  adminAskInvitation();
  const session=adminSession();
  if (session&&(adminAsked.user!==session.userId||Date.now()>=adminAsked.again)&&desktopShellQuery.matches) void adminFindEntry();
  else if (!session||adminAccess.user!==session.userId) adminEntries();
}

const adminScript=source=>document.querySelector('script[src="'+source+'"]')?Promise.resolve():new Promise((done,fail)=>{
  const script=document.createElement("script");script.src=source;script.onload=done;script.onerror=()=>{script.remove();fail(new Error(source));};document.head.append(script);
});
async function adminLoadScreens() {
  if(!document.querySelector("#adminPanelStyle")){const link=document.createElement("link");link.id="adminPanelStyle";link.rel="stylesheet";link.href="./core/admin-panel.css";document.head.append(link);await new Promise(done=>{link.onload=link.onerror=done;});}
  await adminScript("./core/capacity-admin.js");await adminScript("./core/admin-panel.js");
}
async function openMobileAdmin() {
  const session=adminSession();
  if (tab==="admin"||!session||adminAccess.user!==session.userId||!adminAccess.factors.length&&!adminAccess.invited) return;
  // From the side menu, "back" returns to the screen that was open. From "Mais", to "Mais".
  const beside=tab!=="more";
  if (beside) selectTab("more");
  const view=adminView={session,lifecycle:new AbortController(),factors:adminAccess.factors,beside,title:uiText("Administração")};
  tab="admin";
  draw();
  $("#ttl").focus({preventScroll:true});
  try{await adminLoadScreens();}
  catch(_){if(view===adminView)adminLeave(uiText("Não foi possível concluir a operação."));return;}
  if(view!==adminView||tab!=="admin")return;
  if(!view.factors.length) {adminWelcome(view,adminAccess.invited);return;}
  adminShowPanel(view);
}
/* Whoever has just joined the team: the key of the authenticator, the first code, and the Administration opens. */
function adminWelcome(view,role) {
  view.panel=createAdminWelcome($("#mobileAdmin"),{
    language:()=>uiLanguage,role,
    async key() {
      // Its own name each time: the service refuses a second key with the same name, and whoever goes back and creates another would be stuck.
      const answer=await roomAuthorized("/auth/v1/factors",{factor_type:"totp",issuer:"LanceMate",friendly_name:"LanceMate "+crypto.randomUUID().slice(0,8)},view.lifecycle.signal,view.session);
      if (typeof answer?.id!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(answer.id)||!/^[A-Z2-7]{16,128}$/.test(answer.totp?.secret)) throw new Error();
      return {id:answer.id,secret:answer.totp.secret,picture:answer.totp.qr_code};
    },
    async elevate(factor,code) {
      await adminElevate(view,factor,code);
      view.session.adminConfirmed=true;view.session.adminConfirmedAt=Date.now();view.factors=[factor];adminAccess={user:view.session.userId,factors:[factor],invited:""};
    },
    done() {if(view===adminView&&tab==="admin")adminShowPanel(view);},
    title(text) {view.title=text;draw();$("#appMain").scrollTop=0;},
    placeBack(button) {if(view===adminView&&tab==="admin"){button.id="adminBack";screenBack(button);}},
    leave:adminExit
  });
}
function adminShowPanel(view) {
  view.panel=createAdminPanel($("#mobileAdmin"),{
    language:()=>uiLanguage,user:view.session.userId,factors:view.factors.map(id=>({id})),
    confirmed:view.session.adminConfirmed===true, // in memory only: closing the app asks for the code again
    rpc:(name,body)=>adminRPC(view,name,body),
    async elevate(factor,code) {await adminElevate(view,factor,code);view.session.adminConfirmed=true;view.session.adminConfirmedAt=Date.now();},
    entered() {if(view.session.userId)try{writeSaved("lcAdminEntry",view.session.userId);}catch(_){}},
    title(text,focus) {view.title=text;draw();$("#appMain").scrollTop=0;if(focus)$("#ttl").focus({preventScroll:true});},
    placeBack(button) {if(view===adminView&&tab==="admin"){button.id="adminBack";screenBack(button);}},
    leave:adminExit,
    lost(message) {if(view===adminView)adminLeave(message);},
    pending(count) {adminWaiting={user:view.session.userId,count,at:Date.now()};adminBadge();},
    numbers(found) {adminWidgetTell(view.session,found);},widget:Boolean(window.LanceNotify?.widgetAdmin), // only the Android app has it
    // The function answers in one word what is missing; it may ask LivePix up to five things.
    connectSupport:()=>roomAuthorized("/functions/v1/support",{},AbortSignal.timeout(30000),view.session,true),
    tests:{open:(body,status)=>adminOpenTests(view,body,status),hint:adminTestHint}
  });
}
function adminExit() {
  if (!adminView?.beside||!contextualBack()) contextualRun(()=>selectTab("more"));
}
// Access ended while the screen was open: everything loaded is gone and one sentence says why.
function adminLeave(message) {
  adminView?.lifecycle.abort();adminView={title:uiText("Administração"),beside:adminView?.beside};adminAccess={user:null,factors:[],invited:""};adminAsked={user:null,again:0};adminEntries();adminWaiting={user:null,count:0,at:0};adminBadge();
  const text=document.createElement("p"),back=document.createElement("button");
  text.setAttribute("role","alert");text.textContent=message;back.type="button";back.id="adminBack";back.textContent=uiText("Voltar");back.onclick=adminExit;
  $("#mobileAdmin").replaceChildren(text);draw();screenBack(back);
}
const adminBack=()=>Boolean(adminView?.panel&&!adminView.panel.closed&&adminView.panel.back());

/* The widget of the Administration. The code of the authenticator gives it one day; while the app is open the numbers are read
   again, and that does not start the day over. With the app closed nothing is asked: the widget holds no access to the account. */
const ADMIN_WIDGET_EVERY=15*60000,ADMIN_WIDGET_DAY=24*3600000;
let adminWidgetAt=0;
function adminWidgetTell(session,found) {
  session.adminNumbers=Object.keys(found).filter(name=>Number.isSafeInteger(found[name])); // the areas this person sees
  adminWidgetAt=Date.now();
  homeWidgets.admin(session.userId,found,session.adminConfirmedAt);
}
async function adminWidgetRefresh() {
  const session=adminSession();
  if (!session?.adminNumbers?.length||document.hidden||adminAccess.user!==session.userId) return;
  if (!(Date.now()-session.adminConfirmedAt<ADMIN_WIDGET_DAY)||Date.now()-adminWidgetAt<ADMIN_WIDGET_EVERY) return;
  adminWidgetAt=Date.now();
  const view={session,lifecycle:new AbortController()},ask=name=>adminRPC(view,name);
  const read={content:async()=>Number(await ask("content_waiting")),ideas:async()=>(await ask("pending")).contributions,
    seals:async()=>(await ask("sponsors")).requests.length,money:async()=>(await ask("support")).raised};
  try {
    const found={};
    for (const name of session.adminNumbers) found[name]=await read[name]();
    if (session===adminSession()) homeWidgets.admin(session.userId,found,session.adminConfirmedAt);
  } catch (error) {
    if (session!==adminSession()) return;
    // A refusal means the access ended: the numbers go away. Without a connection the last reading stays, and says so.
    if ([401,403].includes(error.status)) {delete session.adminNumbers;homeWidgets.team("");}
    else {adminWidgetAt=0;homeWidgets.adminOffline(session.userId);}
  }
}
if (window.LanceNotify?.widgetAdmin) {
  setInterval(()=>void adminWidgetRefresh(),60000);
  document.addEventListener("visibilitychange",()=>void adminWidgetRefresh());
}

async function adminElevate(view,factor,code) {
  const session=view.session;
  const path="/auth/v1/factors/"+factor;
  if (session.refreshing || (session.refreshToken&&Date.now()+30000>=session.expiresAt)) await roomRefreshSession(session);
  view.lifecycle.signal.throwIfAborted();
  const operation=(async()=>{
    const challenge=await roomFetch(path+"/challenge",{},AbortSignal.timeout(10000),session.token);
    view.lifecycle.signal.throwIfAborted();
    if (typeof challenge?.id!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(challenge.id)) throw new Error();
    // Verification can rotate the refresh token. Complete and adopt it even
    // when the view closes, sharing the exchange with refresh and sign-out.
    const used=session.refreshToken;
    const result=await roomFetch(path+"/verify",{challenge_id:challenge.id,code},AbortSignal.timeout(10000),session.token);
    const updated=roomSession(result);
    if (!updated.refreshToken||updated.userId!==session.userId) throw new Error();
    Object.assign(session,updated);
    await accountSession.rotate(used,accountGrant(session));
  })();
  const wait=operation.catch(()=>{});
  session.refreshing=wait;
  try {await operation;}
  finally {if (session.refreshing===wait) delete session.refreshing;}
}

// The app tests keep their own files; they load only when opened.
async function adminOpenTests(view,body,status) {
  if(view!==adminView||!view.panel?.allowed.includes("tests"))return;
  view.queue=body;view.status=status;
  try{await adminScript("./core/device-tests.js");await deviceTests.open(view);}
  catch(_){if(view===adminView)status.textContent=uiText("Não foi possível concluir a operação.");}
}
// After an update, say it once that a quick test is worthwhile.
async function adminTestHint() {
  try{
    const {version}=await (await fetch("./raw/test-areas.json")).json();
    if(readSaved("lcDeviceTestSeen","")===version)return false;
    writeSaved("lcDeviceTestSeen",version);return true;
  }catch(_){return false;}
}
