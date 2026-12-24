/* SPDX-License-Identifier: AGPL-3.0-only */
/* ID01: local context boundary, not authentication or a pedagogical writer.
 * Reuse the issued-grant + authenticated-read authority in recognition.js.
 * Existing local functional data have unknown authorship. Never claim or move them.
 */
const playerIdentity=(()=>{
 const key="lcIdentityScopeV1",copy="lcIdentityScopeV1.copy",schema=1,issued=new WeakMap();
 const uuid=/^[0-9a-f]{32}$/;
 let generation=0,contextGeneration=0,verified=null,observedSession=null,invalidated=false;
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
 function installation(){
  try{
   let raw=localStorage.getItem(key);
   if(raw===null){
    const next=JSON.stringify({schema,installation:random(),visitor:random()});
    localStorage.setItem(key,next);raw=localStorage.getItem(key);
   }
   const read=text=>{
    let x=null;try{x=JSON.parse(text);}catch(_){}
    if(!x||Object.keys(x).sort().join(",")!=="installation,schema,visitor"||x.schema!==schema||
     !uuid.test(x.installation)||!uuid.test(x.visitor)||x.installation===x.visitor)return [null,x?.schema>schema];
    return [Object.freeze({...x}),false];
   };
   let [found,newer]=read(raw);
   // The study on this device is filed under these names, so they have a second copy. Damaged, they come back from it;
   // new names would hide a progress that is still here. What a newer version wrote is left alone.
   if(found){if(localStorage.getItem(copy)!==raw)localStorage.setItem(copy,raw);}
   else if(!newer){
    const kept=localStorage.getItem(copy);
    [found]=read(kept);
    if(found){setAside(key);localStorage.setItem(key,kept);}
    else if(!damagedSaved.includes(key))damagedSaved.push(key);
   }
   return found;
  }catch(_){return null;}
 }
 function boundary(){
  generation++;contextGeneration++;verified=null;
  // Do not recreate identity metadata on logout or on a grant change.
  if(typeof onlineRoom!=="undefined"){
   if(observedSession&&onlineRoom.session!==observedSession)invalidated=true;
   observedSession=onlineRoom.session;
  }
  if(typeof contextualClear==="function")contextualClear();
  if(typeof contentReportInvalidate==="function")contentReportInvalidate();
  if(typeof playerStudy!=="undefined")playerStudy.changed();
 }
 function competitive(){
  // Conservative: live/queued rooms, all active matches and shared analysis.
  return Boolean(matchOpen||onlineRoom.room||onlineRoom.queued||onlineRoom.pending||
   onlineRoom.simultaneous||arena.session||sharedStudy.active||tab==="broadcast"&&broadcast.game);
 }
 function inspect(){
  const local=installation(),session=onlineRoom.session,scope=recognitionScope();
  if(session!==observedSession){if(observedSession)invalidated=true;observedSession=session;generation++;contextGeneration++;verified=null;}
  if(verified&&(!navigator.onLine||!recognitionCurrent(verified))){verified=null;generation++;}
  const accountVerified=Boolean(scope&&verified&&recognitionCurrent(verified)&&verified.session===session);
  const kind=!local?"unavailable":scope?(accountVerified?"account-verified":"account-grant"):
   session?"account-unverified":invalidated?"visitor-after-session":"visitor";
  return {local,session,scope,kind,accountVerified,competitive:competitive(),generation,
   recognitionEpoch:recognitionGeneration,contextGeneration,contextEpoch:TK,config:onlineRoom.config,restore:restoreMarkerSafe()};
 }
 function restoreMarkerSafe(){try{return localStorage.getItem(RESTORE_MARKER);}catch(_){return undefined;}}
 function same(a,b){
  return Boolean(a&&b&&a.local&&b.local&&a.local.installation===b.local.installation&&a.local.visitor===b.local.visitor&&
   a.session===b.session&&a.config===b.config&&a.generation===b.generation&&a.recognitionEpoch===b.recognitionEpoch&&
   a.kind===b.kind&&a.contextEpoch===b.contextEpoch&&a.competitive===b.competitive&&a.restore!==undefined&&a.restore===b.restore&&
   (a.scope?.key??null)===(b.scope?.key??null));
 }
 function capture(){
  const state=inspect(),token=Object.freeze({});
  issued.set(token,state);return token;
 }
 function current(token){return same(issued.get(token),inspect());}
 // A public-content report does not acquire account or pedagogical authority.
 // It may be prepared offline, even when identity metadata is unavailable.
 // Its local draft still cannot cross a session, restoration or activity boundary.
 function reportCurrent(token){
  const a=issued.get(token),b=inspect();
  return Boolean(a&&a.session===b.session&&a.config===b.config&&a.contextGeneration===b.contextGeneration&&
   a.recognitionEpoch===b.recognitionEpoch&&a.contextEpoch===b.contextEpoch&&a.competitive===b.competitive&&
   a.restore===b.restore&&a.local?.installation===b.local?.installation&&a.local?.visitor===b.local?.visitor);
 }
 // The study belongs to the device. Opening or closing the account, or losing the network, does not change whose it is.
 const sameDevice=(a,b)=>Boolean(a?.local&&b?.local&&a.local.installation===b.local.installation&&a.local.visitor===b.local.visitor&&
  a.restore!==undefined&&a.restore===b.restore);
 function deviceCurrent(token){
  const a=issued.get(token),b=inspect();
  return sameDevice(a,b)&&a.contextEpoch===b.contextEpoch;
 }
 function describe(token=capture()){
  const s=issued.get(token),valid=current(token);
  return Object.freeze({schema,kind:valid?s.kind:s?.kind==="unavailable"?"unavailable":"invalidated",sessionCurrent:valid,
   installationAvailable:Boolean(valid&&s.local),accountVerified:Boolean(valid&&s.accountVerified),
   competitive:valid?s.competitive:true,legacyOwnership:"unknown-installation-local",
   functionalLocal:true,observationConsent:false,pedagogicalRead:false,pedagogicalWrite:false});
 }
 // Explicit future caller only. No new background network exchange or automatic consent.
 async function verifyAccount(token){
  const s=issued.get(token);
  if(!s?.scope||!current(token)||s.competitive)return null;
  if(!await recognitionVerify(s.scope,{recordIdentity:false})||!current(token))return null;
  noteVerified(s.scope);
  await playerStudy.ensure();
  return capture(); // predecessor is invalid for capability use because the kind changed
 }
 // Called only after the existing authenticated ratingSummary read succeeds.
 function noteVerified(scope){
  if(!navigator.onLine||!recognitionCurrent(scope))return false;
  if(!verified||!recognitionCurrent(verified)){verified=scope;generation++;if(typeof playerStudy!=="undefined")playerStudy.changed();}
  return true;
 }
 function noteUnverified(scope){
  if(verified&&scope?.session===verified.session&&scope?.generation===verified.generation){verified=null;generation++;if(typeof playerStudy!=="undefined")playerStudy.changed();}
 }
 // Owner of the study kept on this device; no pedagogical authority. A game or a tournament left open holds back the help, never the saving.
 function functionalOwner(token){
  const s=issued.get(token);
  if(!deviceCurrent(token))return null;
  return Object.freeze({installation:s.local.installation,kind:"visitor",key:s.local.visitor});
 }
 // A return from a local practice game may rebind UI, never the old
 // operation token. Compare stable identity before exposing the old view.
 function sameReturnOwner(previous,next){return sameDevice(issued.get(previous),issued.get(next));}
 // Future protected reads must prove an exact owner binding. Legacy rows cannot pass.
 function canAccessAccount(token,owner){
  const s=issued.get(token);
  return Boolean(current(token)&&s.accountVerified&&!s.competitive&&owner&&
   owner.schema===schema&&owner.kind==="account"&&owner.key===s.scope.key);
 }
 window.addEventListener("offline",()=>{if(verified){verified=null;generation++;if(typeof playerStudy!=="undefined")playerStudy.changed();}});
 window.addEventListener("storage",e=>{if(e.key===null||e.key===key||e.key===RESTORE_MARKER)boundary();});
 return Object.freeze({capture,current,reportCurrent,deviceCurrent,describe,verifyAccount,noteVerified,noteUnverified,canAccessAccount,functionalOwner,sameReturnOwner,boundary});
})();
