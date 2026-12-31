// SPDX-License-Identifier: AGPL-3.0-only
// Recognition only. Never an authentication provider, history store or server award ledger.
// No credentials are written here. Local recognition is not anti-fraud proof.
const RECOGNITION_RULES=Object.freeze({torneio:{version:1,goal:1,source:"tournament"},primeiro:{version:1,goal:1,source:"local-game"},veterano:{version:1,goal:50,source:"local-game"},maia:{version:1,goal:1,source:"local-game"},biblioteca:{version:1,goal:1,source:"library-exercise"},
  bullet:{version:1,goal:5,source:"local-game"},blitz:{version:1,goal:5,source:"local-game"},rapida:{version:1,goal:5,source:"local-game"},classica:{version:1,goal:3,source:"local-game"},
  siciliana:{version:1,goal:5,source:"local-game"},italiana:{version:1,goal:5,source:"local-game"},francesa:{version:1,goal:5,source:"local-game"},najdorf:{version:1,goal:3,source:"local-game"},
  fundamentos:{version:1,goal:3,source:"study-task"},calculo:{version:1,goal:3,source:"study-task"},garfo:{version:1,goal:3,source:"study-task"},finais:{version:1,goal:4,source:"study-task"},aplicacao:{version:1,goal:2,source:"study-task"},defesa:{version:1,goal:3,source:"study-task"},revisao:{version:1,goal:3,source:"study-task"},evolucao:{version:1,goal:2,source:"study-task"},cavalos:{version:1,goal:3,source:"study-task"},estrategia:{version:1,goal:3,source:"study-task"},mate:{version:1,goal:3,source:"study-task"},impossivel:{version:1,goal:3,source:"study-task"},
  "en-unidade":{version:1,goal:1,source:"course"},"en-meio":{version:1,goal:1,source:"course"},"en-completo":{version:1,goal:1,source:"course"},"en-frases":{version:1,goal:1,source:"course"},"en-palavras":{version:1,goal:1,source:"course"},"en-livro":{version:1,goal:1,source:"course"},"en-serie":{version:1,goal:1,source:"course"},"en-fala":{version:1,goal:1,source:"course"},"en-ligacao":{version:1,goal:1,source:"course"},"en-dias":{version:1,goal:1,source:"course"},
  "platina-xadrez":{version:1,goal:1,source:"course"},"platina-ingles":{version:1,goal:1,source:"course"},"platina-lancemate":{version:1,goal:1,source:"course"},
  "dias-semana":{version:1,goal:1,source:"course"},"dias-mes":{version:1,goal:1,source:"course"},"dias-cem":{version:1,goal:1,source:"course"},"dias-ano":{version:1,goal:1,source:"course"}});
const RECOGNITION_DEPENDENCIES=Object.freeze({"local-game":"rules-engine,history-write","library-exercise":"library-exercise,library-write","study-task":"study-exercise,study-write",tournament:"tournament-engine,arena-session",course:"course-tutor,course-store"});
const RECOGNITION_PROOFS=["issued-grant+authenticated-read+source-v1","device+source-v1"];
// Reached inside another opening, so it is counted beside it.
const RECOGNITION_NAJDORF=["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"];
// Time classes of the offered clocks and openings by their usual move order.
const RECOGNITION_SPEEDS=Object.freeze({bullet:["1+0","2+1"],blitz:["3+2","3+0","5+0","5+3"],rapida:["15+10","10+0","10+5"],classica:["30+0","30+20"]});
const RECOGNITION_OPENINGS=Object.freeze({siciliana:["e4","c5"],italiana:["e4","e5","Nf3","Nc6","Bc4"],francesa:["e4","e6"]});
function recognitionSpeed(time){return Object.keys(RECOGNITION_SPEEDS).find(id=>RECOGNITION_SPEEDS[id].includes(time))||""}
function recognitionOpening(moves){return Object.keys(RECOGNITION_OPENINGS).find(id=>RECOGNITION_OPENINGS[id].every((move,i)=>moves[i]===move))||""}
/* The levels. The ledger keeps the facts up to the goal, as always. What comes after it is kept inside the award, in short: more has the
   facts of what is counted here, and best is the count of the course at the last level. A version from before the levels, or the server,
   finds nothing strange: it only does not carry these two. */
const recognitionShort=(id,criterion)=>id.startsWith("task:"+criterion+":")?id.slice(criterion.length+6):id.slice(0,17);
const recognitionTop=id=>RECOGNITION_LEVELS[id]?.at(-1)??RECOGNITION_RULES[id]?.goal??0;
const recognitionFacts=(data,id)=>data.events.filter(e=>e.criteria.includes(id));
const recognitionTold=(data,id)=>recognitionFacts(data,id).length+(data.awards.find(a=>a.id===id)?.more?.length||0);
const recognitionStep=(id,count)=>RECOGNITION_LEVELS[id]?RECOGNITION_LEVELS[id].filter(goal=>count>=goal).length:0;
const recognitionKept=(id,date)=>date<RECOGNITION_LEVELS_SINCE?RECOGNITION_METALS.indexOf(RECOGNITION_CATALOG.find(item=>item.id===id)?.was)+1:0;
// Whether the metal people see changes from one count to the other.
const recognitionRose=(id,date,before,after)=>recognitionStep(id,after)>Math.max(1,recognitionStep(id,before),recognitionKept(id,date));
// One more fact after the goal. Answers whether the medal went up with it.
function recognitionMore(data,id,fact){
  const award=data.awards.find(a=>a.id===id),short=recognitionShort(fact,id),before=recognitionTold(data,id);
  if(!award||!RECOGNITION_LEVELS[id]||before>=recognitionTop(id)||award.more?.includes(short)||recognitionFacts(data,id).some(e=>recognitionShort(e.id,id)===short))return null;
  award.more=[...(award.more||[]),short].sort();
  return recognitionRose(id,award.date,before,before+1);
}
// How many, whoever counts: the ledger, the course or the server. Null when it cannot be known now.
function recognitionCount(item,data,course=item.course&&!item.platinum?courseFacts():null,server=recognitionServer()){
  if(item.platinum)return platinumParts(item.id,data).reduce((sum,[,done,total])=>sum+Math.min(done,total),0);
  if(item.course)return Math.max(course?.[item.id]??0,data.awards.find(a=>a.id===item.id)?.best??0);
  if(item.authority==="local")return recognitionTold(data,item.id);
  return server?.counts[item.id]===undefined?null:Math.max(server.counts[item.id],server.best?.[item.id]??0);
}
/* A medal that was joined to another one (merged) stays as its silver: who had it keeps that metal, and what it gave. */
const recognitionHeld=(item,data,date)=>Math.max(recognitionKept(item.id,date),RECOGNITION_CATALOG.some(old=>old.merged===item.id&&recognitionAwards(data).some(a=>a.id===old.id))?2:0);
// 0 without the medal; 1, 2 or 3 in a medal with levels.
function recognitionLevel(item,data,count=recognitionCount(item,data)){
  const grant=recognitionAwards(data).find(a=>a.id===item.id);
  if(!grant||!item.levels)return 0;
  return Math.max(1,recognitionStep(item.id,count||0),recognitionHeld(item,data,grant.date));
}
// Last unlocks read from the ledger, so a cosmetic stays selectable offline. Cosmetic only; never an authority.
function recognitionRemember(data,key){
  try{localStorage.setItem("lcRewards",JSON.stringify({key,rewards:RECOGNITION_CATALOG.filter(a=>recognitionAwards(data,key).some(x=>x.id===a.id)).flatMap(a=>a.reward??[])}))}catch(_){}
}
function rewardOwned(reward){
  try{
    const cache=JSON.parse(localStorage.getItem("lcRewards")),session=onlineRoom.session;
    const key=session?(session.userId&&onlineRoom.config?onlineRoom.config.url+"|"+session.userId:""):recognitionDevice();
    return Boolean(key&&cache?.key===key&&cache.rewards.includes(reward));
  }catch(_){return false}
}
/* What only the server can check: online and rated games, suggestions put into the app and the first 300 accounts.
   The last answer stays beside the local ledger, never inside it, and only for the account that asked. */
const RECOGNITION_SERVER="lcServerAwards";
function recognitionServer(key=recognitionPlace()?.key){
  try{const saved=JSON.parse(localStorage.getItem(RECOGNITION_SERVER));return key&&saved?.key===key&&Array.isArray(saved.awards)?saved:null}catch(_){return null}
}
const recognitionAwards=(data,key)=>[...data.awards,...(recognitionServer(key)?.awards||[])];
const recognitionKnown=(item,server)=>item.authority==="local"||Number.isSafeInteger(server?.counts?.[item.id]);
/* Asks once each time the achievements or the profile open. Answers what is new since the last time, or null when it could not know. */
async function recognitionAsk(scope){
  const answer=await roomAuthorized("/functions/v1/rooms",{type:"recognition"},AbortSignal.timeout(10000),scope.session);
  if(!recognitionCurrent(scope)||!answer?.counts||!answer.awards)return null;
  const before=recognitionServer(scope.key)?.awards||[],wanted=RECOGNITION_CATALOG.filter(a=>a.authority==="server");
  const awards=wanted.filter(a=>Number.isFinite(Date.parse(answer.awards[a.id]))).map(a=>({id:a.id,date:Date.parse(answer.awards[a.id])}));
  const counts=Object.fromEntries(wanted.map(a=>[a.id,answer.counts[a.id]]).filter(([,n])=>Number.isSafeInteger(n)&&n>=0));
  // A game erased from the server takes no level away here.
  const last=recognitionServer(scope.key),best=Object.fromEntries(Object.keys(counts).map(id=>[id,Math.max(counts[id],last?.best?.[id]??0,last?.counts?.[id]??0)]));
  const up=({id,date})=>last&&recognitionRose(id,date,Math.max(last.best?.[id]??0,last.counts?.[id]??0),best[id]??0);
  try{localStorage.setItem(RECOGNITION_SERVER,JSON.stringify({key:scope.key,badge:answer.badge||"",counts,best,awards}))}catch(_){}
  // The joined one is not told: the medal it became part of tells that it went up.
  return awards.filter(a=>!RECOGNITION_CATALOG.find(item=>item.id===a.id).merged&&(!before.some(x=>x.id===a.id)||up(a)));
}
const recognitionIssued=new WeakMap(),recognitionDenied=new WeakSet();
let recognitionGeneration=0,recognitionExpiry=0,recognitionDB=null,recognitionGame=null,recognitionView=null,recognitionNotice=null,recognitionPending=false,recognitionPresenting=false;
const recognitionTransactions=new Set();
const RECOGNITION_DB="lancemate-recognition-v1",RECOGNITION_LIMIT=64;
function recognitionRememberGrant(session) {
  if(session?.userId&&onlineRoom.config?.url&&Number.isFinite(session.expiresAt)) {
    recognitionIssued.set(session,{id:session.userId,project:onlineRoom.config.url});
    if(typeof accountSync!=="undefined")accountSync.arrived();
  }
}
function recognitionScope(){
  const session=onlineRoom.session,issued=session&&recognitionIssued.get(session),config=onlineRoom.config;
  if(!issued||recognitionDenied.has(session)||onlineRoom.lan||!config||issued.project!==config.url||
    issued.id!==session.userId||!session.token||!Number.isFinite(session.expiresAt)||Date.now()>=session.expiresAt)return null;
  return {session,config,generation:recognitionGeneration,key:issued.project+"|"+issued.id};
}
/* Without an account the achievements stay on this device, in a ledger of their own that says nothing about who played.
   An account that is open but could not be checked is not "without an account". */
const recognitionDevice=()=>"device"+(accountPeople.here()?"|"+accountPeople.here():""); // each person of this device with a ledger of their own
const recognitionOnDevice=()=>onlineRoom.lan?null:{device:true,session:null,config:null,generation:recognitionGeneration,key:recognitionDevice()};
function recognitionPlace(){
  return recognitionScope()||(onlineRoom.session?null:recognitionOnDevice());
}
function recognitionCurrent(scope){
  if(scope?.device)return scope.generation===recognitionGeneration&&!onlineRoom.lan;
  const current=recognitionPlace();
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
  if(!recognitionCurrent(scope)||scope.device)return;
  recognitionExpiry=setTimeout(()=>{
    if(onlineRoom.session!==scope.session||recognitionGeneration!==scope.generation)return;
    if(Date.now()>=scope.session.expiresAt)recognitionBoundary();else recognitionWatchExpiry(scope);
  },Math.max(1,Math.min(2147483647,scope.session.expiresAt-Date.now()+10)));
}
function recognitionReject(scope){
  if(!scope||onlineRoom.session!==scope.session||onlineRoom.config!==scope.config||recognitionGeneration!==scope.generation)return;
  recognitionDenied.add(scope.session);
  recognitionBoundary();
}
async function recognitionVerify(scope,{recordIdentity=true}={}){
  if(scope?.device)return recognitionCurrent(scope);   // nothing to ask anybody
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
      e.version!==1||e.authority!=="local"||e.state!=="confirmed-local"||!RECOGNITION_PROOFS.includes(e.provenance)||
      !Array.isArray(e.dependencies)||e.dependencies.join(",")!==RECOGNITION_DEPENDENCIES[e.source]||
      !Number.isFinite(e.date)||!e.conditions||typeof e.conditions!=="object"||
      (e.source==="local-game"&&(!/^[0-9a-f]{32}$/.test(e.id)||!["2p","bot","fixed","mirror"].includes(e.conditions.mode)||
        e.conditions.terminal!==true||!Number.isSafeInteger(e.conditions.plies)||e.conditions.plies<1||
        !Number.isSafeInteger(e.conditions.maia)||e.conditions.maia<0||e.conditions.maia>e.conditions.plies||
        (e.criteria.includes("maia")&&(!["bot","fixed"].includes(e.conditions.mode)||e.conditions.maia<1))))||
      e.criteria.some(c=>RECOGNITION_SPEEDS[c]&&e.conditions.speed!==c||RECOGNITION_OPENINGS[c]&&e.conditions.opening!==c)||
      e.criteria.includes("najdorf")&&e.conditions.line!=="najdorf"||
      (e.source==="study-task"&&(!/^task:[A-Za-z0-9_.:\/-]{1,160}$/.test(e.id)||e.criteria.length!==1||!e.id.startsWith("task:"+e.criteria[0]+":")||e.conditions.correct!==true))||
      (e.source==="tournament"&&(!/^cup:\d{13}$/.test(e.id)||e.conditions.finished!==true))||
      (e.source==="course"&&(e.criteria.length!==1||e.id!=="course:"+e.criteria[0]||!Number.isSafeInteger(e.conditions.count)||e.conditions.count<1))||
      (e.source==="library-exercise"&&(!/^library:[A-Za-z0-9_.:-]{1,160}$/.test(e.id)||e.conditions.correct!==true)))throw new Error("Recognition event invalid");
  }
  if(new Set(data.events.map(e=>e.id)).size!==data.events.length)throw new Error("Recognition duplicate event");
  for(const a of data.awards){
    const rule=RECOGNITION_RULES[a?.id];
    const room=recognitionTop(a?.id)-(rule?.goal??0);
    if(!rule||a.version!==rule.version||typeof a.seen!=="boolean"||!Number.isFinite(a.date)||
      a.more!==undefined&&(!Array.isArray(a.more)||rule.source==="course"||a.more.length>room||new Set(a.more).size!==a.more.length||a.more.some(id=>typeof id!=="string"||!/^[A-Za-z0-9_.:\/-]{1,160}$/.test(id)))||
      a.best!==undefined&&(rule.source!=="course"||!Number.isSafeInteger(a.best)||a.best<1)||
      data.events.filter(e=>e.criteria.includes(a.id)).length<rule.goal)throw new Error("Recognition award invalid");
  }
  if(new Set(data.awards.map(a=>a.id)).size!==data.awards.length)throw new Error("Recognition duplicate award");
  // Presentation fields remain strictly scoped to awards really earned.
  data.showcase??=[];data.avatar??="";data.frame??="";data.title??="";
  const earned=new Set(recognitionAwards(data,key).map(a=>a.id));
  // A joined medal left in the showcase is shown as the one it became.
  if(Array.isArray(data.showcase))data.showcase=[...new Set(data.showcase.map(id=>{const into=RECOGNITION_CATALOG.find(a=>a.id===id)?.merged;return into&&earned.has(into)?into:id;}))];
  const kept=RECOGNITION_CATALOG.filter(a=>a.authority==="server"&&!earned.has(a.id));
  // The answer of the server can be gone from this device: what depended on it goes back to the default.
  if(Array.isArray(data.showcase))data.showcase=data.showcase.filter(id=>!kept.some(a=>a.id===id));
  for(const field of ["avatar","frame","title"])if(kept.some(a=>a.reward===field+":"+data[field])&&!RECOGNITION_CATALOG.some(a=>a.reward===field+":"+data[field]&&earned.has(a.id)))data[field]="";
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
/* Two devices of the same account. The copy carries the facts and the awards; showcase, avatar, frame and title stay on each device. */
const recognitionOrder=(a,b)=>a.date-b.date||(a.id<b.id?-1:a.id>b.id?1:0);
const recognitionCriteria=(...lists)=>Object.keys(RECOGNITION_RULES).filter(id=>lists.some(list=>list.includes(id)));
function recognitionCopy(data){
  return {schema:1,events:data.events.map(e=>({...e,criteria:recognitionCriteria(e.criteria)})).sort(recognitionOrder),
    awards:data.awards.map(({id,version,date,more,best})=>({id,version,date,...(more?.length?{more}:{}),...(best?{best}:{})})).sort(recognitionOrder)};
}
// Every fact of both, once, and the awards they add up to: the same result whichever device joins first.
function recognitionJoin(data,copy){
  const facts=new Map(),count={};
  const other=recognitionValidate({...recognitionEmpty(data.key),events:structuredClone(copy.events),awards:copy.awards.map(a=>({...a,seen:true}))},data.key);
  for(const event of [...data.events,...other.events].sort(recognitionOrder)){
    const same=facts.get(event.id);
    facts.set(event.id,same?{...same,criteria:recognitionCriteria(same.criteria,event.criteria)}:event);
  }
  const events=[],after={};
  for(const event of facts.values()){
    const criteria=event.criteria.filter(id=>(count[id]||0)<RECOGNITION_RULES[id].goal);
    for(const id of event.criteria)if(!criteria.includes(id)&&RECOGNITION_LEVELS[id])(after[id]??=[]).push(recognitionShort(event.id,id));
    for(const id of criteria)count[id]=(count[id]||0)+1;
    if(criteria.length)events.push({...event,criteria});
  }
  const awards=Object.keys(RECOGNITION_RULES).filter(id=>count[id]>=RECOGNITION_RULES[id].goal).map(id=>{
    const mine=data.awards.find(a=>a.id===id),theirs=other.awards.find(a=>a.id===id);
    const date=mine||theirs?Math.min(mine?.date??Infinity,theirs?.date??Infinity):events.filter(e=>e.criteria.includes(id)).at(-1).date;
    // What the other device already celebrated is not news here; what only the two together complete is.
    const award={id,version:RECOGNITION_RULES[id].version,date,seen:mine?mine.seen:theirs?true:!data.celebrate};
    if(!RECOGNITION_LEVELS[id])return award;
    const own=events.filter(e=>e.criteria.includes(id)).map(e=>recognitionShort(e.id,id)),room=recognitionTop(id)-RECOGNITION_RULES[id].goal;
    const more=RECOGNITION_RULES[id].source==="course"?[]:[...new Set([...(after[id]||[]),...(mine?.more||[]),...(theirs?.more||[])])].filter(fact=>!own.includes(fact)).sort().slice(0,room);
    if(more.length)award.more=more;
    const best=Math.max(mine?.best??0,theirs?.best??0);
    if(best)award.best=best;
    // A level that only the two together reach is news here; one the other device already had is not.
    const told=(from,list)=>from?recognitionFacts(list,id).length+(from.more?.length||0):0;
    if(mine?.seen&&data.celebrate&&!best&&recognitionRose(id,date,Math.max(told(mine,data),told(theirs,other)),own.length+more.length))award.seen=false;
    return award;
  });
  data.events=events;data.awards=awards;
}
// What was earned here without an account, as a copy to join to the account when the person asks. Null when there is nothing.
async function recognitionDeviceCopy(){
  const db=await recognitionOpen();
  const saved=await new Promise((resolve,reject)=>{
    const r=db.transaction("accounts").objectStore("accounts").get(recognitionDevice());r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
  return saved?.events?.length?recognitionCopy(recognitionValidate(saved,recognitionDevice())):null;
}
const recognitionAdds=(data,copy)=>{const joined=structuredClone(data);recognitionJoin(joined,copy);return JSON.stringify(recognitionCopy(joined))!==JSON.stringify(recognitionCopy(data));};
function recognitionUUID(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
}
function recognitionBegin(source,stableId=null){
  try{
    const scope=recognitionPlace()||recognitionOnDevice();
    if(!scope)return null;
    return {scope,session:onlineRoom.session,source,id:stableId||recognitionUUID(),verified:recognitionVerify(scope),valid:true,actions:0,completed:false};
  }catch(_){return null}
}
function recognitionTouch(capture){
  if(!capture)return;
  // The network fell in the middle: the same person goes on, and the result stays on the device.
  if(!recognitionCurrent(capture.scope)){
    const scope=capture.session===onlineRoom.session?recognitionOnDevice():null;
    if(scope)capture.scope=scope;else capture.valid=false;
  }
  capture.actions++;
}
/* An achievement made while the account cannot be checked (no network, most of the time) goes to the ledger of the device.
   The achievements page offers to join it to the account, as it does with what was earned before signing in. */
async function recognitionFinish(capture,criteria,conditions){
  if(!capture||capture.completed)return false;
  capture.completed=true;
  if(!capture.valid||!capture.actions||!recognitionCurrent(capture.scope)||!criteria.length)return false;
  try{
    const checked=capture.scope.device||await capture.verified&&await recognitionVerify(capture.scope);
    if(!recognitionCurrent(capture.scope))return false;
    const date=Date.now(),{source,id}=capture,scope=checked?capture.scope:recognitionOnDevice();
    const result=await recognitionTransaction(scope,data=>{
      if(data.events.some(e=>e.id===id))return {changed:false,result:false};
      const own=criteria.filter(c=>RECOGNITION_RULES[c]?.source===source);
      const relevant=own.filter(c=>recognitionFacts(data,c).length<RECOGNITION_RULES[c].goal);
      let grew=false;
      for(const c of own)if(!relevant.includes(c)){
        const up=recognitionMore(data,c,id);
        if(up!==null)grew=true;
        if(up)data.awards.find(a=>a.id===c).seen=!data.celebrate;
      }
      if(!relevant.length)return {changed:grew,result:grew};
      data.events.push({id,source,criteria:relevant,version:1,authority:"local",state:"confirmed-local",date,conditions,provenance:RECOGNITION_PROOFS[scope.device?1:0],dependencies:RECOGNITION_DEPENDENCIES[source].split(",")});
      for(const c of relevant){
        if(!data.awards.some(a=>a.id===c)&&data.events.filter(e=>e.criteria.includes(c)).length>=RECOGNITION_RULES[c].goal)
          data.awards.push({id:c,version:1,date,seen:!data.celebrate});
      }
      return {changed:true,result:true};
    });
    if(result&&typeof syncTouch==="function")syncTouch("awards");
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
  if(training||position||coach.on||!["2p","bot","fixed","mirror"].includes(mode))return;
  const capture=recognitionBegin("local-game");
  if(capture)recognitionGame={capture,board:g,mode,time:timeChoice.join("+"),maiaMoves:0,otherBotMoves:0};
}
// A match continued after closing the app keeps its identity, for the same account only.
function recognitionKeep(){
  const record=recognitionGame;
  return record?.board===g&&record.capture.valid&&recognitionCurrent(record.capture.scope)?{key:record.capture.scope.key,id:record.capture.id,maia:record.maiaMoves,other:record.otherBotMoves}:undefined;
}
function recognitionResume(saved,plies){
  recognitionGame=null;
  if(!saved||recognitionPlace()?.key!==saved.key||typeof saved.id!=="string")return;
  const capture=recognitionBegin("local-game",saved.id);
  if(!capture)return;
  capture.actions=plies;
  recognitionGame={capture,board:g,mode,time:timeChoice.join("+"),maiaMoves:Number(saved.maia)||0,otherBotMoves:Number(saved.other)||0};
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
  if(RECOGNITION_NAJDORF.every((move,i)=>x.mv[i]===move)){criteria.push("najdorf");conditions.line="najdorf"}
  return {capture:record.capture,criteria,conditions};
}

// There is a place for the notice; what is already on the screen stays there while the app is out of sight.
const recognitionSafeForNotice=()=>!document.hidden&&recognitionPlaceForNotice();
function recognitionPlaceForNotice(){
  if(typeof tab==="undefined"||document.querySelector("dialog[open]")||seasonalProtected())return false;
  return ["achievements","profile","config","more","community","analysis","hist"].includes(tab)||
    tab==="english"&&!appShell.full()&&!appShell.busy()||tab==="jogar"&&!matchOpen||tab==="aprender"&&learnSection==="home"&&!puzzle&&!master&&!studio;
}
function recognitionClearNotice(){
  if(recognitionNotice){recognitionNotice.remove();recognitionNotice=null}
}
async function recognitionMaybeCelebrate(){
  if(recognitionPresenting||!recognitionPending||!recognitionSafeForNotice()||recognitionNotice)return;
  const scope=recognitionPlace(),destination=tab;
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
    if(!recognitionCurrent(scope)||!recognitionPlaceForNotice()||tab!==destination)return;
    recognitionPending=false;
    if(awards.length&&typeof renderRecognitionNotice==="function")renderRecognitionNotice(awards,scope);
  }catch(_){}
  finally{recognitionPresenting=false}
}
window.addEventListener("offline",()=>{if(onlineRoom.session)recognitionBoundary()});
window.addEventListener("online",()=>{if(onlineRoom.session&&typeof tab!=="undefined"&&tab==="achievements")renderAchievements()});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden&&typeof tab!=="undefined"&&tab==="achievements")renderAchievements();
});
