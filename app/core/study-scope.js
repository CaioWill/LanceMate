/* SPDX-License-Identifier: AGPL-3.0-only */
/* What was studied on this device: the plan and the progress of lessons, endings and books. It belongs to the device, with or
   without an account, like the games, the puzzles and the English course. The account only has the copy made in Sincronização. */
const playerStudy=(()=>{
 const prefix="lcStudyScopeV1:",statePrefix="study:i021:",signal="lcStudyChangedV2";
 const schema=1,defaults=Object.freeze({trainingMinutes:"20",trainingConfigured:"no",learnEntry:"path"});
 const personalKeys=["notebook","repertoire","puzzles","library","openings","training"];
 const allowed={trainingMinutes:["10","20","40"],trainingConfigured:["no","yes"],learnEntry:["path","explore"]};
 const issued=new WeakMap(),planControls=new WeakMap(),dialogs=new Map();
 let displayed=null,cached=null,loading=null,scheduled=false,loadSequence=0;
 const error=()=>new Error("STUDY_SCOPE_UNAVAILABLE");
 const owner=token=>playerIdentity.functionalOwner(token);
 const key=o=>prefix+encodeURIComponent(JSON.stringify([o.installation,o.kind,o.key]));
 const stateKey=o=>statePrefix+key(o);
 /* The tutor and the analysis stay off while a game goes on. A finished one that is still on the screen, or an Arena waiting in its
    own tab, does not hold them. */
 const againstPeople=()=>Boolean(onlineRoom.room&&onlineRoom.room.status!=="over"||onlineRoom.queued||onlineRoom.pending||
  onlineRoom.simultaneous?.some(board=>board.room?.status!=="over")||sharedStudy.active);
 function available(){
  const now=playerIdentity.describe();
  return now.installationAvailable&&(!now.competitive||!againstPeople()&&(matchOpen?Boolean(outcome):!["arena","broadcast"].includes(tab)));
 }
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
 function scope(token){const o=owner(token);return o&&{o,key:key(o),restore:restoreMarker()};}
 const sameScope=(a,b)=>Boolean(a&&b&&a.key===b.key&&a.restore===b.restore);
 const visible=token=>sameScope(scope(token),cached?.scope)?cached:null;
 // Until 1.0.1 the study made with the account open had records of its own. They are still read, here and in old backups.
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
 const personalCurrent=token=>playerIdentity.deviceCurrent(token);
 const returnAllowed=(previous,next)=>playerIdentity.sameReturnOwner(previous,next)&&personalCurrent(next);
 function bindPersonalDialog(dialog,token){
  dialogs.set(dialog,token);dialog.addEventListener("close",()=>dialogs.delete(dialog),{once:true});
 }
 function capture(){
  const token=playerIdentity.capture(),c=visible(token);
  if(c)issued.set(token,{revision:c.row.revision,scope:c.scope});
  return token;
 }
 function check(token,s){if(!sameScope(s,scope(token)))throw error();}
 async function hydrate(){
  const token=playerIdentity.capture(),s=scope(token),seq=++loadSequence;
  if(!s||!historyStore){cached=null;return false;}
  const row=await historyStore.studyTransaction("readwrite",async state=>{
   check(token,s);
   const existing=await historyRequest(state.get(stateKey(s.o)));
   if(existing)return rowValid(existing,s.o);
   // First migration is atomic, copies only an I02 envelope of the exact owner.
   // Keep the source bytes forever as recovery evidence, never re-import once seeded.
   const raw=localStorage.getItem(s.key);
   const value=raw===null?empty(s.o):validate(JSON.parse(raw),s.o);
   const next={revision:0,value,source:raw};
   check(token,s);
   await historyRequest(state.add(next,stateKey(s.o)));return next;
  });
  if(seq!==loadSequence||!sameScope(s,scope(token)))return false;
  if(!sameScope(s,cached?.scope)||cached.row.revision<=row.revision)cached={scope:s,row};
  return true;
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
 // One long reading asks for every lesson many times. Nothing else runs meanwhile, so whose study it is gets checked once.
 let held;
 function reading(work){
  if(held!==undefined)return work();
  held=visible(capture());
  try{return work();}finally{held=undefined;}
 }
 function curriculum(id,token){
  const c=(token===undefined&&held!==undefined?held:visible(token??capture()))?.row.value.curriculum;
  return c&&Object.hasOwn(c,id)?structuredClone(c[id]):{};
 }
 async function write(token,modify){
  const auth=issued.get(token);
  if(!auth||!sameScope(auth.scope,scope(token))||!historyStore)throw error();
  const {scope:s,revision}=auth;
  try{
   const row=await historyStore.studyTransaction("readwrite",state=>historyStudyCAS(state,stateKey(s.o),revision,()=>check(token,s),current=>{
    rowValid(current,s.o);modify(current);validate(current.value,s.o);return current;
   }));
   const same=sameScope(s,scope(token)),shown=sameScope(s,cached?.scope);
   // The person may have left the screen while this was being written: what the screens read still gets it.
   if(shown?cached.row.revision<=row.revision:same)cached={scope:s,row};
   if(same)issued.set(token,{scope:s,revision:row.revision});
   notify(s.key);syncTouch("chess");return true;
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
  if(!personalCurrent(original))return false;
  const token=capture();
  try{await write(token,x=>{x.value.plan.initialPath=path;});accountSync.chose(["initialPath"]);return personalCurrent(token);}
  catch(_){return false;}
 }
 function setPlan(changes,token){
  if(!Object.keys(changes).every(k=>Object.hasOwn(allowed,k)&&allowed[k].includes(changes[k])))throw error();
  return write(token,x=>{x.value.plan={...x.value.plan,...changes};}).then(done=>{accountSync.chose(Object.keys(changes));return done;});
 }
 /* What came from another device, only if the study is still the one that was read. False: it changed meanwhile. */
 async function put({curriculum:lessons,plan:chosen},revision){
  const here=()=>scope(playerIdentity.capture()),s=here();
  if(!s||!historyStore)throw error();
  const row=await historyStore.studyTransaction("readwrite",async state=>{
   if(await historyRequest(state.get("pendingRestore")))return null;
   const now=rowValid(await historyRequest(state.get(stateKey(s.o))),s.o);
   if(now.revision!==revision||!sameScope(s,here()))return null;
   const fits=([k,v])=>k==="initialPath"?["beginner","basic","game","later"].includes(v):allowed[k]?.includes(v);
   now.value.curriculum=lessons;now.value.plan={...now.value.plan,...Object.fromEntries(Object.entries(chosen).filter(fits))};
   validate(now.value,s.o);now.revision++;
   await historyRequest(state.put(now,stateKey(s.o)));return now;
  });
  if(!row)return false;
  if(sameScope(s,here()))cached={scope:s,row};
  return true;
 }
 async function backup(token){
  const auth=issued.get(token);
  if(!auth){if(owner(token))throw error();return null;}
  return historyStore.studyTransaction("readonly",async state=>{
   check(token,auth.scope);
   const row=rowValid(await historyRequest(state.get(stateKey(auth.scope.o))),auth.scope.o);
   check(token,auth.scope);
   return row.revision===0&&row.source===null?null:structuredClone(row.value);
  });
 }
 function authorizeOutput(token){if(!issued.has(token)||!personalCurrent(token))throw error();}
 // Joins into `data` (what goes back to the device) the study that an old backup kept under the account.
 function prepareBackupRestore(snapshot,token,personal=null,data=null){
  const auth=issued.get(token),o=owner(token),from=snapshot?.owner;
  if(!o||!auth)throw error();
  if(personal!==null&&(!record(personal)||personal.schema!==1||JSON.stringify(personal.owner)!==JSON.stringify(from)||Object.keys(personal).sort().join(",")!=="data,owner,schema"))throw error();
  // The installation id changes on a new phone or after reinstalling: a backup belongs to whoever holds the file.
  if(!record(from)||!["visitor","account"].includes(from.kind)||typeof from.installation!=="string"||typeof from.key!=="string"||
     Object.keys(from).sort().join(",")!=="installation,key,kind")throw error();
  const value=validate(structuredClone({...snapshot,owner:o}),o);
  if(personal!==null){validatePersonal(personal.data);if(data)Object.assign(data,joinStudyRecords(data,personal.data));}
  return Object.freeze({value,token,auth});
 }
 async function applyBackupRestore(scoped,state){
  const {auth,token,value}=scoped,{scope:s,revision}=auth;
  await historyStudyCAS(state,stateKey(s.o),revision,()=>check(token,s),current=>{rowValid(current,s.o);return {...current,value};},{restore:true});
 }
 /* The study made with the account open, up to 1.0.1, joins the study of the device once. The old record stays as it was. */
 async function joinAccount(){
  // Changing screens in the meantime does not matter: what counts is that the study is still the same one.
  const session=onlineRoom.session,url=onlineRoom.config?.url,here=()=>scope(playerIdentity.capture()),s=here();
  if(!s||!session?.userId||!url||onlineRoom.lan||!historyStore)return false;
  const o={installation:s.o.installation,kind:"account",key:url+"|"+session.userId},mark=statePrefix+"joined:"+key(o);
  const old=await historyStore.studyTransaction("readonly",async state=>await historyRequest(state.get(mark))?null:historyRequest(state.get(stateKey(o))));
  if(!old)return false;
  validate(old.value,o);
  if(!sameScope(s,here()))return false;
  // A part that cannot be read does not hold back the others.
  const sound=Object.fromEntries(Object.entries(old.personal??{}).filter(([k,v])=>{try{return validatePersonal({[k]:v});}catch(_){return false;}}));
  // The records first: joining the same thing again changes nothing, so a failure here only leaves it for the next time.
  adoptStudyRecords(joinStudyRecords(Object.fromEntries(DATA_KEYS.map(k=>[k,k==="lch"?null:readSaved(k,null)])),sound));
  const row=await historyStore.studyTransaction("readwrite",async state=>{
   if(await historyRequest(state.get(mark))||await historyRequest(state.get("pendingRestore")))return null;
   const now=rowValid(await historyRequest(state.get(stateKey(s.o))),s.o),value=now.value;
   if(!sameScope(s,here()))throw error();
   value.curriculum=joinCurriculumRecords(value.curriculum,old.value.curriculum);
   if(value.plan.trainingConfigured==="no")value.plan={...value.plan,...old.value.plan};
   validate(value,s.o);now.revision++;
   await historyRequest(state.put(now,stateKey(s.o)));await historyRequest(state.put(true,mark));return now;
  });
  if(!row)return false;
  if(sameScope(s,here()))cached={scope:s,row};
  notify(s.key,true);return true;
 }
 function bindPlan(control){planControls.set(control,capture());}
 async function configure(control){
  const token=planControls.get(control);
  if(!control.isConnected||!token)return false;
  try{await setPlan({trainingMinutes:control.value,trainingConfigured:"yes"},token);return control.isConnected&&personalCurrent(token);}
  catch(_){if(control.isConnected){control.value=plan().trainingMinutes;control.setCustomValidity(uiText("Não foi possível salvar o progresso da aula. Tente novamente."));control.reportValidity();control.setCustomValidity("");}return false;}
 }
 async function selectMode(mode,token){
  if(!allowed.learnEntry.includes(mode)||!personalCurrent(token))return false;
  if(!owner(token))return true;
  try{await setPlan({learnEntry:mode},token);return personalCurrent(token);}catch(_){return false;}
 }
 function notify(k,joined=false){try{localStorage.setItem(signal,JSON.stringify([k,crypto.randomUUID(),joined]));}catch(_){}}
 // Another tab joined the study of the account: this one must not save its older records over it.
 function joinedElsewhere(value){
  try{if(JSON.parse(value)?.[2]!==true)return;}catch(_){return;}
  for(const key of ["lc","lcPuzzles","lcLibrary","lcRepertoire"]){const saved=readSaved(key,null);if(saved!==null)showStudyRecord(key,saved);}
 }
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
    const moved=!sameScope(scope(playerIdentity.capture()),cached?.scope),menu=()=>tab==="aprender"&&!matchOpen&&!studio&&!master&&!puzzle,before=cached?.row;
    const lost=activity=>activity?.studyAuthority&&!personalCurrent(activity.studyAuthority);
    if(moved)cached=null;
    if(tab==="aprender"&&!matchOpen&&(lost(studio)||lost(master)||lost(puzzle)||openingLessonActive()&&openingAuthority&&!personalCurrent(openingAuthority)))openLearn("home");
    else if(moved&&menu())renderLearnMenu();
    await ensure();
    const joined=await joinAccount().catch(()=>false);
    learnMode=plan().learnEntry;
    // Nothing is drawn again when the study is the same: opening the account or losing the network does not move the screen.
    if((moved||joined||cached?.row.revision!==before?.revision)&&menu())renderLearnMenu();
   }catch(_){}
  });
 }
 window.addEventListener("storage",e=>{if(e.key===signal)joinedElsewhere(e.newValue);if(e.key===null||e.key===signal||e.key===RESTORE_MARKER)changed();});
 return Object.freeze({capture,available,plan,chooseInitialPath,curriculum,reading,row:()=>visible(playerIdentity.capture())?.row,put,saveCurriculum,bindPlan,configure,selectMode,refresh,changed,backup,blank:token=>empty(owner(token)),prepareBackupRestore,applyBackupRestore,notify,ensure,personalCurrent,returnAllowed,bindPersonalDialog,authorizeOutput});
})();
/* Two records of the same study made into one. Nothing is added up, so joining twice gives the same: what only one side has is kept,
   and of what both have stays the one that went further. */
const studyList=value=>Array.isArray(value)?value:[], studyMap=value=>record(value)?value:{};
function joinCurriculumRecords(mine,theirs) {
  const out={...mine}, last=saved=>Math.max(0,...Object.values(saved).filter(value=>Number.isSafeInteger(value)&&value>1e12&&value<=Date.now()));
  for (const [id,saved] of Object.entries(theirs)) {
    const own=out[id];
    out[id]=!own?saved:last(saved)>last(own)?{...own,...saved}:{...saved,...own};
    if (own?.doneAt&&saved.doneAt) out[id].doneAt=Math.min(own.doneAt,saved.doneAt);
  }
  return out;
}
function joinStudyRecords(device,account) {
  const out={}, most=(a,b,keys)=>Object.fromEntries(keys.filter(key=>a[key]!==undefined||b[key]!==undefined).map(key=>[key,Math.max(a[key]??0,b[key]??0)]));
  if (studyList(account.notebook).length) {
    const items=new Map(studyList(device.lcNotebook).map(item=>[item.id,item]));
    for (const item of account.notebook) if (!(items.get(item.id)?.updatedAt>=item.updatedAt)) items.set(item.id,item);
    out.lcNotebook=[...items.values()].sort((a,b)=>b.updatedAt-a.updatedAt);
  }
  if (studyList(account.repertoire).length) {
    let groups=studyList(device.lcRepertoire);
    for (const group of account.repertoire) if (!groups.some(own=>own.id===group.id)) {
      try {groups=validateRepertoires([...groups,group]);} catch (_) {} // the limit of repertoires; the old record keeps it
    }
    out.lcRepertoire=groups;
  }
  if (account.puzzles) {
    const mine=structuredClone(studyMap(device.lcPuzzles)), count=data=>[...puzzleResultList(data)].length;
    if (!Number.isFinite(mine.rating)||count(account.puzzles)>count(mine)) mine.rating=account.puzzles.rating??mine.rating;
    mine.results=studyMap(mine.results);
    for (const [id,result] of puzzleResultList(account.puzzles)) {
      const own=puzzleResult(mine,id);
      if (own&&(own.due||0)>=(result.due||0)) continue;
      forgetPackedPuzzle(mine,id);mine.results[id]=result;
    }
    compactPuzzleResults(mine);
    if (mine.rating===undefined) delete mine.rating;
    out.lcPuzzles={...account.puzzles,...mine};
    if (mine.packed===undefined) delete out.lcPuzzles.packed; // already read into the results above
  }
  if (account.library) {
    out.lcLibrary={...studyMap(device.lcLibrary)};
    for (const [id,chapter] of Object.entries(account.library)) {
      const own=studyMap(out.lcLibrary[id]);
      const next={...chapter,...own};
      if (chapter.notes||own.notes) next.notes={...chapter.notes,...own.notes};
      if (chapter.answered) next.answered=true;
      if (chapter.review&&!(own.review?.due>=chapter.review.due)) next.review=chapter.review;
      out.lcLibrary[id]=next;
    }
  }
  if (account.openings||account.training) {
    const lc=out.lc={ver:0,pr:0,pv:0,...studyMap(device.lc)};
    for (const [id,line] of Object.entries(account.openings??{})) lc[id]=most(line,studyMap(lc[id]),["ver","pr","pv","streak","due"]);
    if (account.training) {
      const days=lc.$training={...studyMap(lc.$training)};
      for (const [day,counts] of Object.entries(account.training)) days[day]=most(counts,studyMap(days[day]),Object.keys(TRAINING_ACTIVITY));
    }
  }
  return out;
}
// Gives a saved record to the screens that are already open.
function showStudyRecord(key,value) {
  const fill=live=>{for (const id of Object.keys(live)) delete live[id];Object.assign(live,value);};
  if (key==="lc") P=value;
  else if (key==="lcPuzzles") fill(progressData);
  else if (key==="lcLibrary") fill(libraryState);
  else if (key==="lcRepertoire") repertoires=value;
}
// One at a time: if the space ends halfway, the screens still have exactly what was saved.
function adoptStudyRecords(values) {
  for (const [key,value] of Object.entries(values)) {writeSaved(key,value);showStudyRecord(key,value);}
}
