// SPDX-License-Identifier: AGPL-3.0-only
// Recognition only. Never an authentication provider, history store or server award ledger.
// No credentials are written here. Local recognition is not anti-fraud proof.
const RECOGNITION_RULES=Object.freeze({primeiro:{version:1,goal:1,source:"local-game"},veterano:{version:1,goal:50,source:"local-game"},maia:{version:1,goal:1,source:"local-game"},biblioteca:{version:1,goal:1,source:"library-exercise"},
  bullet:{version:1,goal:5,source:"local-game"},blitz:{version:1,goal:5,source:"local-game"},rapida:{version:1,goal:5,source:"local-game"},classica:{version:1,goal:3,source:"local-game"},
  siciliana:{version:1,goal:5,source:"local-game"},italiana:{version:1,goal:5,source:"local-game"},francesa:{version:1,goal:5,source:"local-game"}});
// Time classes of the offered clocks and openings by their usual move order.
const RECOGNITION_SPEEDS=Object.freeze({bullet:["1+0","2+1"],blitz:["3+2","3+0","5+0","5+3"],rapida:["15+10","10+0","10+5"],classica:["30+0","30+20"]});
const RECOGNITION_OPENINGS=Object.freeze({siciliana:["e4","c5"],italiana:["e4","e5","Nf3","Nc6","Bc4"],francesa:["e4","e6"]});
function recognitionSpeed(time){return Object.keys(RECOGNITION_SPEEDS).find(id=>RECOGNITION_SPEEDS[id].includes(time))||""}
function recognitionOpening(moves){return Object.keys(RECOGNITION_OPENINGS).find(id=>RECOGNITION_OPENINGS[id].every((move,i)=>moves[i]===move))||""}
// Last unlocks read from the ledger, so a cosmetic stays selectable offline. Cosmetic only; never an authority.
function recognitionRemember(data,key){
  try{localStorage.setItem("lcRewards",JSON.stringify({key,rewards:RECOGNITION_CATALOG.filter(a=>data.awards.some(x=>x.id===a.id)).map(a=>a.reward)}))}catch(_){}
}
function rewardOwned(reward){
  try{
    const cache=JSON.parse(localStorage.getItem("lcRewards")),session=onlineRoom.session;
    return Boolean(session?.userId&&onlineRoom.config&&cache?.key===onlineRoom.config.url+"|"+session.userId&&cache.rewards.includes(reward));
  }catch(_){return false}
}
const recognitionIssued=new WeakMap(),recognitionDenied=new WeakSet();
let recognitionGeneration=0,recognitionExpiry=0,recognitionDB=null,recognitionGame=null,recognitionView=null,recognitionNotice=null,recognitionPending=false,recognitionPresenting=false;
const recognitionTransactions=new Set();
const RECOGNITION_DB="lancemate-recognition-v1",RECOGNITION_LIMIT=64;
function recognitionRememberGrant(session) {
  if(session?.userId&&onlineRoom.config?.url&&Number.isFinite(session.expiresAt)) {
    recognitionIssued.set(session,{id:session.userId,project:onlineRoom.config.url});
  }
}
function recognitionScope(){
  const session=onlineRoom.session,issued=session&&recognitionIssued.get(session),config=onlineRoom.config;
  if(!issued||recognitionDenied.has(session)||onlineRoom.lan||!config||issued.project!==config.url||
    issued.id!==session.userId||!session.token||!Number.isFinite(session.expiresAt)||Date.now()>=session.expiresAt)return null;
  return {session,config,generation:recognitionGeneration,key:issued.project+"|"+issued.id};
}
function recognitionCurrent(scope){
  const current=recognitionScope();
  return Boolean(scope&&current&&scope.session===current.session&&scope.config===current.config&&scope.generation===current.generation&&scope.key===current.key);
}
function recognitionBoundary(){
  clearTimeout(recognitionExpiry);recognitionExpiry=0;
  recognitionGeneration++;
  if(typeof playerIdentity!=="undefined")playerIdentity.boundary();
  recognitionGame=null;
  for(const tx of recognitionTransactions)try{tx.abort()}catch(_){}
  recognitionView=null;recognitionPending=false;
  if(typeof recognitionResetPresentation==="function")recognitionResetPresentation();
  if(recognitionNotice){recognitionNotice.remove();recognitionNotice=null;}
  const panel=document.getElementById("achievementsPage");
  if(panel)panel.replaceChildren();
  if(typeof tab!=="undefined"&&tab==="achievements")queueMicrotask(()=>{if(tab==="achievements")renderAchievements()});
}
function recognitionWatchExpiry(scope){
  clearTimeout(recognitionExpiry);
  if(!recognitionCurrent(scope))return;
  recognitionExpiry=setTimeout(()=>{
    if(onlineRoom.session!==scope.session||recognitionGeneration!==scope.generation)return;
    if(Date.now()>=scope.session.expiresAt)recognitionBoundary();else recognitionWatchExpiry(scope);
  },Math.max(1,Math.min(2147483647,scope.session.expiresAt-Date.now()+10)));
}
function recognitionReject(scope){
  if(!scope||onlineRoom.session!==scope.session||onlineRoom.config!==scope.config||recognitionGeneration!==scope.generation)return;
  recognitionDenied.add(scope.session);
  if(typeof playerStudy!=="undefined")void playerStudy.revokeSession(scope.session,scope.config.url);
  recognitionBoundary();
}
async function recognitionVerify(scope,{recordIdentity=true}={}){
  if(!recognitionCurrent(scope)||!navigator.onLine)return false;
  try {
    // Existing read-only endpoint authenticates Bearer via auth.getUser.
    // The identity originates from the same issued grant, never a naked UUID.
    const result=await roomAuthorized("/functions/v1/rooms",{type:"ratingSummary"},AbortSignal.timeout(5000),scope.session);
    const valid=recognitionCurrent(scope)&&Array.isArray(result?.ratings);
    if(typeof playerIdentity!=="undefined"){if(valid&&recordIdentity)playerIdentity.noteVerified(scope);else if(!valid)playerIdentity.noteUnverified(scope);}
    return valid;
  } catch(e){
    if(e.status===401||e.status===403)recognitionReject(scope);
    if(typeof playerIdentity!=="undefined")playerIdentity.noteUnverified(scope);
    return false;
  }
}
function recognitionOpen(){
  if(recognitionDB)return recognitionDB;
  recognitionDB=new Promise((resolve,reject)=>{
    const r=indexedDB.open(RECOGNITION_DB,1);
    r.onupgradeneeded=()=>r.result.createObjectStore("accounts",{keyPath:"key"});
    r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error("Recognition storage blocked"));
    r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();recognitionDB=null};resolve(db)};
  }).catch(e=>{recognitionDB=null;throw e});
  return recognitionDB;
}
function recognitionEmpty(key){return {key,schema:1,events:[],awards:[],celebrate:true,showcase:[],avatar:"",frame:""};}
function recognitionValidate(data,key){
  if(!data)return recognitionEmpty(key);
  const rules=Object.values(RECOGNITION_RULES);
  if(data.key!==key||data.schema!==1||!Array.isArray(data.events)||data.events.length>rules.reduce((sum,r)=>sum+r.goal,0)||
    !Array.isArray(data.awards)||data.awards.length>rules.length||typeof data.celebrate!=="boolean")throw new Error("Recognition schema invalid");
  for(const e of data.events){
    if(!e||typeof e.id!=="string"||e.id.length>180||!Array.isArray(e.criteria)||!e.criteria.length||
      new Set(e.criteria).size!==e.criteria.length||e.criteria.some(id=>!Object.hasOwn(RECOGNITION_RULES,id)||RECOGNITION_RULES[id].source!==e.source)||
      e.version!==1||e.authority!=="local"||e.state!=="confirmed-local"||e.provenance!=="issued-grant+authenticated-read+source-v1"||
      !Array.isArray(e.dependencies)||e.dependencies.join(",")!==(e.source==="local-game"?"rules-engine,history-write":"library-exercise,library-write")||
      !Number.isFinite(e.date)||!e.conditions||typeof e.conditions!=="object"||
      (e.source==="local-game"&&(!/^[0-9a-f]{32}$/.test(e.id)||!["2p","bot","fixed","mirror"].includes(e.conditions.mode)||
        e.conditions.terminal!==true||!Number.isSafeInteger(e.conditions.plies)||e.conditions.plies<1||
        !Number.isSafeInteger(e.conditions.maia)||e.conditions.maia<0||e.conditions.maia>e.conditions.plies||
        (e.criteria.includes("maia")&&(!["bot","fixed"].includes(e.conditions.mode)||e.conditions.maia<1))))||
      e.criteria.some(c=>RECOGNITION_SPEEDS[c]&&e.conditions.speed!==c||RECOGNITION_OPENINGS[c]&&e.conditions.opening!==c)||
      (e.source==="library-exercise"&&(!/^library:[A-Za-z0-9_.:-]{1,160}$/.test(e.id)||e.conditions.correct!==true)))throw new Error("Recognition event invalid");
  }
  if(new Set(data.events.map(e=>e.id)).size!==data.events.length)throw new Error("Recognition duplicate event");
  for(const a of data.awards){
    const rule=RECOGNITION_RULES[a?.id];
    if(!rule||a.version!==rule.version||typeof a.seen!=="boolean"||!Number.isFinite(a.date)||
      data.events.filter(e=>e.criteria.includes(a.id)).length<rule.goal)throw new Error("Recognition award invalid");
  }
  if(new Set(data.awards.map(a=>a.id)).size!==data.awards.length)throw new Error("Recognition duplicate award");
  // Presentation fields remain strictly scoped to legitimate local awards.
  data.showcase??=[];data.avatar??="";data.frame??="";data.title??="";
  const earned=new Set(data.awards.map(a=>a.id));
  if(!Array.isArray(data.showcase)||data.showcase.length>3||new Set(data.showcase).size!==data.showcase.length||
    data.showcase.some(id=>!earned.has(id))||["avatar","frame","title"].some(field=>data[field]!==""&&
      !RECOGNITION_CATALOG.some(item=>item.reward===field+":"+data[field]&&earned.has(item.id))))throw new Error("Recognition showcase invalid");
  return data;
}
async function recognitionTransaction(scope,mutate=null){
  if(!recognitionCurrent(scope))throw new Error("Recognition session changed");
  const db=await recognitionOpen();
  if(!recognitionCurrent(scope))throw new Error("Recognition session changed");
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("accounts",mutate?"readwrite":"readonly"),store=tx.objectStore("accounts");
    recognitionTransactions.add(tx);
    let result, failure, seen;
    const abort=e=>{failure=e;try{tx.abort()}catch(_){}};
    tx.oncomplete=()=>{recognitionTransactions.delete(tx);if(!recognitionCurrent(scope))return reject(new Error("Recognition session changed"));if(seen)recognitionRemember(seen,scope.key);resolve(result)};
    tx.onabort=()=>{recognitionTransactions.delete(tx);reject(failure||tx.error||new Error("Recognition transaction aborted"))};
    tx.onerror=()=>{failure=tx.error};
    const r=store.get(scope.key);
    r.onsuccess=()=>{
      try{
        if(!recognitionCurrent(scope))throw new Error("Recognition session changed");
        const data=recognitionValidate(r.result,scope.key);
        seen=data;
        if(!mutate){result=data;return;}
        const output=mutate(data);
        result=output.result;
        if(!output.changed)return;
        recognitionValidate(data,scope.key);
        const put=()=>{if(!recognitionCurrent(scope))return abort(new Error("Recognition session changed"));store.put(data)};
        if(r.result)put();
        else {const count=store.count();count.onsuccess=()=>count.result>=RECOGNITION_LIMIT?abort(new Error("Recognition account limit")):put()}
      }catch(e){abort(e)}
    };
  });
}
function recognitionUUID(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
}
function recognitionBegin(source,stableId=null){
  try{
    const scope=recognitionScope();
    if(!scope)return null;
    return {scope,source,id:stableId||recognitionUUID(),verified:recognitionVerify(scope),valid:true,actions:0,completed:false};
  }catch(_){return null}
}
function recognitionTouch(capture){
  if(!capture)return;
  if(!recognitionCurrent(capture.scope))capture.valid=false;
  capture.actions++;
}
async function recognitionFinish(capture,criteria,conditions){
  if(!capture||capture.completed)return false;
  capture.completed=true;
  if(!capture.valid||!capture.actions||!recognitionCurrent(capture.scope)||!criteria.length)return false;
  try{
    if(!await capture.verified||!recognitionCurrent(capture.scope)||!await recognitionVerify(capture.scope))return false;
    const date=Date.now(),{scope,source,id}=capture;
    const result=await recognitionTransaction(scope,data=>{
      if(data.events.some(e=>e.id===id))return {changed:false,result:false};
      const relevant=criteria.filter(c=>RECOGNITION_RULES[c]?.source===source&&
        data.events.filter(e=>e.criteria.includes(c)).length<RECOGNITION_RULES[c].goal);
      if(!relevant.length)return {changed:false,result:false};
      data.events.push({id,source,criteria:relevant,version:1,authority:"local",state:"confirmed-local",date,conditions,provenance:"issued-grant+authenticated-read+source-v1",dependencies:source==="local-game"?["rules-engine","history-write"]:["library-exercise","library-write"]});
      for(const c of relevant){
        if(!data.awards.some(a=>a.id===c)&&data.events.filter(e=>e.criteria.includes(c)).length>=RECOGNITION_RULES[c].goal)
          data.awards.push({id:c,version:1,date,seen:!data.celebrate});
      }
      return {changed:true,result:true};
    });
    if(result&&recognitionCurrent(scope)){
      recognitionPending=true;
      if(typeof tab!=="undefined"&&tab==="achievements")renderAchievements();
      else recognitionMaybeCelebrate();
    }
    return result;
  }catch(_){return false} // no award on failure; never interrupts the activity
}
function recognitionStartGame(training,position){
  recognitionGame=null;
  if(training||position||!["2p","bot","fixed","mirror"].includes(mode))return;
  const capture=recognitionBegin("local-game");
  if(capture)recognitionGame={capture,board:g,mode,time:timeChoice.join("+"),maiaMoves:0,otherBotMoves:0};
}
function recognitionGameMove(){
  if(recognitionGame?.board===g&&tab==="jogar"&&matchOpen)recognitionTouch(recognitionGame.capture);
}
function recognitionBotMove(engine){
  if(recognitionGame?.board!==g)return;
  if(engine==="Maia-3 5M")recognitionGame.maiaMoves++;
  else recognitionGame.otherBotMoves++;
}
function recognitionSavedGame(x){
  const record=recognitionGame;
  recognitionGame=null;
  // Validate against the actual rules engine at the end, not a history snapshot.
  if(!record||record.board!==g||record.mode!==mode||x.variant!==record.mode||!g.game_over()||
     !x.mv.length||x.mv.length!==record.capture.actions||!x.finish||x.finish.reason==="Abandono"||
     !["Brancas venceram","Pretas venceram","Empate"].includes(x.r))return null;
  const criteria=["primeiro","veterano"];
  if(["bot","fixed"].includes(record.mode)&&record.maiaMoves>0&&!record.otherBotMoves)criteria.push("maia");
  const conditions={mode:record.mode,terminal:true,plies:x.mv.length,maia:record.maiaMoves};
  const speed=record.time===timeChoice.join("+")?recognitionSpeed(record.time):"",opening=recognitionOpening(x.mv);
  if(speed){criteria.push(speed);conditions.speed=speed}
  if(opening){criteria.push(opening);conditions.opening=opening}
  return {capture:record.capture,criteria,conditions};
}

function recognitionSafeForNotice(){
  if(typeof tab==="undefined"||document.hidden||document.querySelector("dialog[open]")||seasonalProtected())return false;
  return ["achievements","profile","config","more","analysis","hist"].includes(tab)||
    tab==="jogar"&&!matchOpen||tab==="aprender"&&learnSection==="home"&&!puzzle&&!master&&!studio;
}
function recognitionClearNotice(){
  if(recognitionNotice){recognitionNotice.remove();recognitionNotice=null}
}
async function recognitionMaybeCelebrate(){
  if(recognitionPresenting||!recognitionPending||!recognitionSafeForNotice()||recognitionNotice)return;
  const scope=recognitionScope(),destination=tab;
  if(!scope)return;
  recognitionPresenting=true;
  try{
    if(!await recognitionVerify(scope)||!recognitionCurrent(scope)||!recognitionSafeForNotice()||tab!==destination)return;
    const awards=await recognitionTransaction(scope,data=>{
      if(!recognitionSafeForNotice()||tab!==destination)return {changed:false,result:null};
      const pending=data.awards.filter(a=>!a.seen);
      if(!pending.length)return {changed:false,result:[]};
      // At-most-once delivery, including multiple tabs and reload. A process
      // interruption after commit can omit the banner, not revoke the award.
      pending.forEach(a=>a.seen=true);
      return {changed:true,result:data.celebrate?pending:[]};
    });
    if(awards===null)return;
    if(!recognitionCurrent(scope)||!recognitionSafeForNotice()||tab!==destination)return;
    recognitionPending=false;
    if(awards.length&&typeof renderRecognitionNotice==="function")renderRecognitionNotice(awards,scope);
  }catch(_){}
  finally{recognitionPresenting=false}
}
window.addEventListener("offline",()=>recognitionBoundary());
window.addEventListener("online",()=>{if(typeof tab!=="undefined"&&tab==="achievements")renderAchievements()});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden&&typeof tab!=="undefined"&&tab==="achievements")renderAchievements();
});
