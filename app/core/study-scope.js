/* SPDX-License-Identifier: AGPL-3.0-only */
// Functional records, not pedagogical originals or observation consent.
const playerStudy=(()=>{
 const prefix="lcStudyScopeV1:",statePrefix="study:i021:",signal="lcStudyChangedV2",revPrefix="lcStudyRevokedV2:";
 const schema=1,defaults=Object.freeze({trainingMinutes:"20",trainingConfigured:"no",learnEntry:"path"});
 const personalKeys=["notebook","repertoire","puzzles","library","openings","training"];
 const allowed={trainingMinutes:["10","20","40"],trainingConfigured:["no","yes"],learnEntry:["path","explore"]};
 const issued=new WeakMap(),planControls=new WeakMap(),sessionKeys=new WeakMap(),examGrants=new WeakMap(),dialogs=new Map();
 const revoked=new Set();
 let displayed=null,cached=null,loading=null,scheduled=false,loadSequence=0;
 const error=()=>new Error("STUDY_SCOPE_UNAVAILABLE");
 function owner(token){return playerIdentity.functionalOwner(token);}
 function key(o){return prefix+encodeURIComponent(JSON.stringify([o.installation,o.kind,o.key]));}
 const stateKey=o=>statePrefix+key(o);
 const fenceKey=id=>statePrefix+"revoked:"+id;
 function legacyDeviceOnly(){return !onlineRoom.session&&!playerIdentity.describe().competitive;}
 function empty(o){return {schema,owner:o,plan:{...defaults},curriculum:{}};}
 function validate(x,o){
  if(!x||x.schema!==schema||JSON.stringify(x.owner)!==JSON.stringify(o)||!record(x.curriculum)||!record(x.plan)||
     !Object.keys(allowed).every(k=>allowed[k].includes(x.plan[k]))||
     Object.keys(x.plan).some(k=>!Object.hasOwn(allowed,k)&&k!=="initialPath")||
     (x.plan.initialPath!==undefined&&!["beginner","basic","game","later"].includes(x.plan.initialPath))||Object.keys(x).sort().join(",")!=="curriculum,owner,plan,schema"||
     Object.entries(x.curriculum).some(([id,v])=>!/^[a-zA-Z0-9_.:-]{1,160}$/.test(id)||!record(v))||
     JSON.stringify(x).length>512*1024)throw error();
  return x;
 }
 function rowValid(row,o){
  if(!row||!Number.isSafeInteger(row.revision)||row.revision<0)throw error();
  validate(row.value,o);if(row.personal!==undefined)validatePersonal(row.personal);return row;
 }
 // Hash the verified session binding or exact issued bearer and project; never store credentials.
 // New tokens represent new locally verifiable grants, not inferred server sessions.
 async function sessionKey(session,project){
  if(!session?.token||!project)throw error();
  const bearer=session.token,prior=sessionKeys.get(session);
  if(prior?.bearer===bearer&&prior.project===project)return prior.promise;
  // Supabase's verified access token identifies a session across refreshes.
  // Opaque test/older grants fall back to the exact bearer, not the account.
  let binding=["bearer",bearer];
  try{
   const payload=JSON.parse(atob(bearer.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));
   if(payload.sub===session.userId&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(payload.session_id))
    binding=["session",session.userId,payload.session_id];
  }catch(_){}
  const promise=crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([project,...binding])))
   .then(bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join(""));
  const entry={bearer,project,promise,id:null};sessionKeys.set(session,entry);promise.then(id=>{entry.id=id;},()=>{});return promise;
 }
 function denied(id){
  if(!id)return false;
  try{return revoked.has(id)||localStorage.getItem(revPrefix+id)!==null;}catch(_){return true;}
 }
 function scope(token){
  const o=owner(token);if(!o)return null;
  return {o,key:key(o),session:o.kind==="account"?onlineRoom.session:null,
   bearer:o.kind==="account"?onlineRoom.session.token:null,project:o.kind==="account"?onlineRoom.config?.url:null,restore:restoreMarker()};
 }
 function sameScope(a,b){return Boolean(a&&b&&a.key===b.key&&a.session===b.session&&a.bearer===b.bearer&&a.project===b.project&&a.restore===b.restore);}
 function visible(token){
  const s=scope(token);
  return sameScope(s,cached?.scope)&&!denied(cached.id)?cached:null;
 }
 function validatePersonal(data){
  if(!record(data)||Object.keys(data).some(k=>!personalKeys.includes(k))||new TextEncoder().encode(JSON.stringify(data)).length>2*1024*1024)throw error();
  if(data.notebook!==undefined)validateNotebook(data.notebook);
  if(data.repertoire!==undefined)validateRepertoires(data.repertoire);
  for(const k of ["puzzles","library","openings","training"])if(data[k]!==undefined&&!record(data[k]))throw error();
  if(data.puzzles&&(data.puzzles.rating!==undefined&&(!Number.isFinite(data.puzzles.rating)||data.puzzles.rating<100)||data.puzzles.results!==undefined&&!record(data.puzzles.results)))throw error();
  const finiteTime=n=>Number.isSafeInteger(n)&&n>=0;
  const review=v=>record(v)&&Number.isInteger(v.step)&&v.step>=-1&&v.step<=3&&finiteTime(v.due);
  if(data.puzzles?.results&&Object.values(data.puzzles.results).some(v=>!record(v)||typeof v.solved!=="boolean"||v.solvedAt!==undefined&&!finiteTime(v.solvedAt)||!Object.hasOwn(PUZZLE_THEMES,v.theme)||!review(v)))throw error();
  if(data.library&&Object.values(data.library).some(v=>!record(v)||Object.keys(v).some(k=>!["last","bookmark","openedAt","answered","answeredAt","notes","review"].includes(k))||
    ["last","bookmark","openedAt","answeredAt"].some(k=>v[k]!==undefined&&!finiteTime(v[k]))||
    v.answered!==undefined&&typeof v.answered!=="boolean"||v.review!==undefined&&!review(v.review)||
    v.notes!==undefined&&(!record(v.notes)||Object.entries(v.notes).some(([k,n])=>!/^\d+$/.test(k)||typeof n!=="string"||n.length>2000))))throw error();
  if(data.openings&&Object.values(data.openings).some(v=>!record(v)||![0,1].includes(v.ver)||![0,1,2].includes(v.pr)||![0,1].includes(v.pv)||v.streak!==undefined&&(!Number.isInteger(v.streak)||v.streak<1||v.streak>4)||v.due!==undefined&&!finiteTime(v.due)))throw error();
  if(data.training&&(Object.keys(data.training).length>90||Object.entries(data.training).some(([d,v])=>!/^\d{4}-\d{2}-\d{2}$/.test(d)||!record(v)||Object.entries(v).some(([k,n])=>!Object.hasOwn(TRAINING_ACTIVITY,k)||!Number.isSafeInteger(n)||n<1||n>999))))throw error();
  return data;
 }
 function personalMode(token=playerIdentity.capture()){
  if(!onlineRoom.session)return playerIdentity.reportCurrent(token)?"device":"unavailable";
  return visible(token)?.scope.o.kind==="account"?"account":"unavailable";
 }
 function personalCurrent(token){
  const auth=issued.get(token);
  return playerIdentity.reportCurrent(token)&&(!auth||auth.scope.o.kind!=="account"||sameScope(auth.scope,scope(token))&&!denied(auth.id));
 }
 function returnAllowed(previous,next){
  const auth=issued.get(previous);
  return playerIdentity.sameReturnOwner(previous,next)&&(!auth||!denied(auth.id))&&personalCurrent(next);
 }
 function bindPersonalDialog(dialog,token){
  dialogs.set(dialog,token);dialog.addEventListener("close",()=>dialogs.delete(dialog),{once:true});
 }
 function prepareExam(activity,token){
  const auth=issued.get(token);
  if(personalMode(token)==="account"&&auth)examGrants.set(activity,{token,auth,epoch:null,used:false});
 }
 function activateExam(activity){
  const grant=activity&&examGrants.get(activity);if(grant&&grant.epoch===null)grant.epoch=TK;
 }
 async function commitExam(activity){
  const grant=examGrants.get(activity);
  if(!grant||grant.used||grant.epoch===null)throw error();
  grant.used=true;
  const {token,auth,epoch}=grant,{scope:s,id}=auth;
  const localCheck=()=>{
   const o=playerIdentity.functionalExamOwner(token,activity,epoch);
   if(!o||key(o)!==s.key||denied(id)||onlineRoom.session.token!==s.bearer)throw error();
  };
  const authorize=async state=>{localCheck();if(await historyRequest(state.get(fenceKey(id))))throw error();localCheck();};
  let days;
  await historyStore.studyTransaction("readwrite",async state=>{
   const revision=(await historyRequest(state.get(stateKey(s.o))))?.revision;
   return historyStudyCAS(state,stateKey(s.o),revision,authorize,current=>{
    rowValid(current,s.o);const data=current.personal??={};data.openings??={};
    const progress={ver:0,pr:0,pv:0,...data.openings[activity.key]};
    progress.pv=1;progress.streak=Math.min(4,(progress.streak||0)+1);
    days=[1,1,3,7,14][progress.streak];progress.due=Date.now()+DAY*days;
    data.openings[activity.key]=progress;data.training=nextTrainingDays(data.training,"openings");
    validatePersonal(data);return current;
   });
  });
  notify(s.key);return days;
 }
 function personalValue(domain,fallback,token=playerIdentity.capture()){
  if(!personalKeys.includes(domain))throw error();
  const c=visible(token);
  return structuredClone(c?.scope.o.kind==="account"?c.row.personal?.[domain]??fallback:fallback);
 }
 function capture(){
  const token=playerIdentity.capture(),c=visible(token);
  if(c)issued.set(token,{revision:c.row.revision,id:c.id,scope:c.scope});
  return token;
 }
 async function check(state,token,s,id){
  if(!sameScope(s,scope(token))||denied(id)||id&&await historyRequest(state.get(fenceKey(id)))||
     !sameScope(s,scope(token))||denied(id))throw error();
 }
 async function hydrate(){
  const token=playerIdentity.capture(),s=scope(token),seq=++loadSequence;
  if(!s||!historyStore){cached=null;return false;}
  const id=s.session?await sessionKey(s.session,s.project):null;
  if(denied(id)||!sameScope(s,scope(token))){if(seq===loadSequence)cached=null;return false;}
  const row=await historyStore.studyTransaction("readwrite",async state=>{
   await check(state,token,s,id);
   const existing=await historyRequest(state.get(stateKey(s.o)));
   if(existing)return rowValid(existing,s.o);
   // First migration is atomic, copies only an I02 envelope of the exact owner.
   // Keep the source bytes forever as recovery evidence, never re-import once seeded.
   const raw=localStorage.getItem(s.key);
   const value=raw===null?empty(s.o):validate(JSON.parse(raw),s.o);
   const next={revision:0,value,source:raw};
   await check(state,token,s,id);
   await historyRequest(state.add(next,stateKey(s.o)));return next;
  });
  if(seq!==loadSequence||!sameScope(s,scope(token))||denied(id))return false;
  if(!sameScope(s,cached?.scope)||cached.row.revision<=row.revision)cached={scope:s,id,row};return true;
 }
 function ready(){
  if(loading)return loading;
  const task=hydrate().catch(()=>{cached=null;return false;});
  loading=task;task.finally(()=>{if(loading===task)loading=null;});return task;
 }
 async function ensure(){
  await ready();
  if(!visible(playerIdentity.capture()))await ready();
 }
 function plan(token=capture()){return {...(visible(token)?.row.value.plan??defaults)};}
 function curriculum(id,token=capture()){
  const c=visible(token)?.row.value.curriculum;
  return c&&Object.hasOwn(c,id)?structuredClone(c[id]):{};
 }
 async function write(token,modify,{merge=false}={}){
  const auth=issued.get(token);
  if(!auth||!sameScope(auth.scope,scope(token))||denied(auth.id)||!historyStore)throw error();
  const {scope:s,id,revision}=auth;
  try{
   const row=await historyStore.studyTransaction("readwrite",async state=>{
    // Merge only event operations that derive every modified field from the
    // current durable row; forms use their original revision.
    const expected=merge?(await historyRequest(state.get(stateKey(s.o))))?.revision:revision;
    return historyStudyCAS(state,stateKey(s.o),expected,st=>check(st,token,s,id),current=>{
     rowValid(current,s.o);modify(current);validate(current.value,s.o);
     if(current.personal!==undefined)validatePersonal(current.personal);return current;
    });
   });
   if(sameScope(s,scope(token))&&!denied(id)){
    if(!sameScope(s,cached?.scope)||cached.row.revision<=row.revision)cached={scope:s,id,row};issued.set(token,{scope:s,id,revision:row.revision});
   }
   notify(s.key);return true;
  }catch(e){await ensure();throw e;}
 }
 function saveCurriculum(id,value,token=capture()){
  if(typeof id!=="string"||!/^[a-zA-Z0-9_.:-]{1,160}$/.test(id)||!record(value))throw error();
  return write(token,x=>{x.value.curriculum={...x.value.curriculum,[id]:value};});
 }
 async function chooseInitialPath(path){
  if(!["beginner","basic","game","later"].includes(path))throw error();
  const original=playerIdentity.capture();
  await ensure();
  if(!playerIdentity.reportCurrent(original))return false;
  const token=capture();
  try{await write(token,x=>{x.value.plan.initialPath=path;});return playerIdentity.reportCurrent(token);}
  catch(_){return false;}
 }
 function setPlan(changes,token){
  if(!Object.keys(changes).every(k=>Object.hasOwn(allowed,k)&&allowed[k].includes(changes[k])))throw error();
  return write(token,x=>{x.value.plan={...x.value.plan,...changes};});
 }
 // Only explicit actions in an authenticated, locally verified study context.
 // These are functional records, not V4 observations.
 function mutatePersonal(token,modify,{merge=false}={}){
  if(personalMode(token)!=="account")throw error();
  return write(token,row=>{row.personal??={};modify(row.personal);},{merge});
 }
 // Same exact owner and read-only transaction as backupBundle; return
 // only the selected documentary category, not an owner or operational bundle.
 async function documentSnapshot(token,kind){
  if(!["notebook","repertoire"].includes(kind)||personalMode(token)!=="account")throw error();
  const auth=issued.get(token);if(!auth)throw error();
  const result=await historyStore.studyTransaction("readonly",async state=>{
   await check(state,token,auth.scope,auth.id);
   const row=rowValid(await historyRequest(state.get(stateKey(auth.scope.o))),auth.scope.o);
   await check(state,token,auth.scope,auth.id);
   return structuredClone(row.personal?.[kind]??[]);
  });
  if(!personalCurrent(token)||personalMode(token)!=="account")throw error();
  return result;
 }
 async function backupBundle(token){
  const auth=issued.get(token);
  if(!auth){if(owner(token))throw error();return null;}
  return historyStore.studyTransaction("readonly",async state=>{
   await check(state,token,auth.scope,auth.id);
   const row=rowValid(await historyRequest(state.get(stateKey(auth.scope.o))),auth.scope.o);
   await check(state,token,auth.scope,auth.id);
   if(row.revision===0&&row.source===null&&!row.personal)return null;
   return {study:structuredClone(row.value),personal:row.personal===undefined?null:{schema:1,owner:row.value.owner,data:structuredClone(row.personal)}};
  });
 }
 async function backup(token){return (await backupBundle(token))?.study??null;}
 async function authorizeOutput(token){
  const auth=issued.get(token);if(!auth)throw error();
  await historyStore.studyTransaction("readonly",state=>check(state,token,auth.scope,auth.id));
  if(!personalCurrent(token))throw error();
 }
 function prepareBackupRestore(snapshot,token,personal=null){
  const auth=issued.get(token),o=owner(token);
  if(!o||!auth||denied(auth.id))throw error();
  if(personal!==null&&(!record(personal)||personal.schema!==1||JSON.stringify(personal.owner)!==JSON.stringify(o)||Object.keys(personal).sort().join(",")!=="data,owner,schema"))throw error();
  return Object.freeze({value:validate(structuredClone(snapshot),o),personal:personal===null?null:validatePersonal(structuredClone(personal.data)),token,auth});
 }
 async function applyBackupRestore(scoped,state){
  const {auth,token,value,personal}=scoped,{scope:s,id,revision}=auth;
  await historyStudyCAS(state,stateKey(s.o),revision,st=>check(st,token,s,id),current=>{
   rowValid(current,s.o);return {...current,value,...(personal===null?{}:{personal})};
  },{restore:true});
 }
 function bindPlan(control){planControls.set(control,capture());}
 async function configure(control){
  const token=planControls.get(control);
  if(!control.isConnected||!token)return false;
  try{await setPlan({trainingMinutes:control.value,trainingConfigured:"yes"},token);return control.isConnected&&playerIdentity.current(token);}
  catch(_){if(control.isConnected){control.value=plan().trainingMinutes;control.setCustomValidity(uiText("Não foi possível salvar o progresso da aula. Tente novamente."));control.reportValidity();control.setCustomValidity("");}return false;}
 }
 async function selectMode(mode,token){
  if(!allowed.learnEntry.includes(mode)||!playerIdentity.reportCurrent(token))return false;
  if(!owner(token))return true;
  try{await setPlan({learnEntry:mode},token);return playerIdentity.current(token);}catch(_){return false;}
 }
 function notify(k){try{localStorage.setItem(signal,JSON.stringify([k,crypto.randomUUID()]));}catch(_){}}
 function refresh(){
  const s=scope(playerIdentity.capture()),next=s?.key??null;
  if(displayed===next&&(!cached||sameScope(s,cached.scope)))return false;
  displayed=next;
  if(!sameScope(s,cached?.scope)){cached=null;learnMode=defaults.learnEntry;changed();}
  else learnMode=plan().learnEntry;
  return true;
 }
 function changed(){
  if(scheduled)return;
  scheduled=true;queueMicrotask(async()=>{
   scheduled=false;
   try{
    for(const [dialog,token] of dialogs)if(!personalCurrent(token)){if(dialog.open)dialog.close();dialogs.delete(dialog);}
    const freshScope=scope(playerIdentity.capture()),identityChanged=!sameScope(freshScope,cached?.scope)||Boolean(cached&&denied(cached.id));
    if(identityChanged)cached=null;
    if(tab==="aprender"&&!matchOpen&&((studio?.studyAuthority&&!personalCurrent(studio.studyAuthority))||(master?.studyAuthority&&!personalCurrent(master.studyAuthority))||(puzzle?.studyAuthority&&!personalCurrent(puzzle.studyAuthority))||(openingLessonActive()&&openingAuthority&&!personalCurrent(openingAuthority))))openLearn("home");
    else if(identityChanged&&tab==="aprender"&&!matchOpen&&!studio&&!master&&!puzzle)renderLearnMenu();
    await ensure();
    learnMode=plan().learnEntry;
    if(tab==="aprender"&&!matchOpen&&!studio&&!master&&!puzzle)renderLearnMenu();
   }catch(_){}
  });
 }
 async function revokeSession(session,project){
  if(!session?.token||!project)return;
  try{
   const prior=sessionKeys.get(session);const id=prior?.bearer===session.token&&prior.id?prior.id:await sessionKey(session,prior?.project??project);revoked.add(id);
   // Immediate local notification, durable transactional fence before subsequent
   // writes. Other independently issued bearers are not affected.
   try{localStorage.setItem(revPrefix+id,"1");}catch(_){}
   if(cached?.id===id)cached=null;
   if(historyStore)await historyStore.studyTransaction("readwrite",state=>historyRequest(state.put(true,fenceKey(id))));
   changed();
  }catch(_){cached=null;}
 }
 window.addEventListener("storage",e=>{
  if(e.key===null||e.key===signal||e.key===RESTORE_MARKER||e.key?.startsWith(revPrefix)){
   if(e.key?.startsWith(revPrefix)&&e.newValue!==null)revoked.add(e.key.slice(revPrefix.length));
   if(cached&&denied(cached.id))cached=null;
   changed();
  }
 });
 return Object.freeze({capture,plan,chooseInitialPath,curriculum,saveCurriculum,bindPlan,configure,selectMode,refresh,changed,backup,prepareBackupRestore,applyBackupRestore,notify,ensure,revokeSession,legacyDeviceOnly,personalMode,personalCurrent,returnAllowed,bindPersonalDialog,personalValue,mutatePersonal,backupBundle,authorizeOutput,documentSnapshot,prepareExam,activateExam,commitExam});
})();
