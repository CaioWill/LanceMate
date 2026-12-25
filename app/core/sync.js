/* SPDX-License-Identifier: AGPL-3.0-only */
const SYNC_GROUPS={
  history:{name:"Histórico de partidas locais",keys:["lch"]},
  settings:{name:"Preferências e áudio",keys:["lcPrefs","lcv"]},
  training:{name:"Progresso, rating local e repertórios",keys:["lc","lcr","lcLibrary","lcPuzzles","lcRepertoire"]},
  notebook:{name:"Caderno de estudos e dúvidas",keys:["lcNotebook"]}
};
const SYNC_RECOVERY="lcSyncRecovery";
const SYNC_ENDPOINT="?sync=1";
const SYNC_LIMIT=500*1024;
const SYNC_HISTORY_PART_LIMIT=256*1024;
const SYNC_HISTORY_LIMIT=12*1024*1024;
const SYNC_HISTORY_PARTS=64;
const SYNC_PREF_KEYS=["appearance","palette","board","pieces","language","textSize","trainingMinutes",
  "premove","botDelay","botName","quickMode","quickBot","quickTime"];
const backupEnvelope=values=>JSON.stringify({app:"Lance Certo",format:1,values});

// The player's own images stay on the device, so the choice of using them does not travel either.
const syncOwnLook=(key,value)=>key==="pieces"&&value==="proprias"||key==="board"&&value==="proprio";
function syncSharedPreferences(value) {
  if (!record(value)) return value;
  const shared=Object.fromEntries(SYNC_PREF_KEYS.filter(key=>Object.hasOwn(value,key)&&!syncOwnLook(key,value[key])).map(key=>[key,value[key]]));
  return Object.keys(shared).length?shared:null;
}

function syncLocalGroup(group, history) {
  const values=Object.fromEntries(SYNC_GROUPS[group].keys.map(key=>[key,key==="lch"?history:readSaved(key,null)]));
  if (Array.isArray(values.lch)) {
    values.lch=values.lch.map(({an,av,...entry})=>entry);
  }
  if (group==="settings") values.lcPrefs=syncSharedPreferences(values.lcPrefs);
  return values;
}

function syncValidatedGroup(id,value) {
  const {keys}=SYNC_GROUPS[id];
  if (!record(value)||Object.keys(value).length!==keys.length||
      !keys.every(key=>Object.hasOwnProperty.call(value,key))) {
    throw new Error("A cópia da categoria é incompatível com este aplicativo.");
  }
  const validated=validateBackup(backupEnvelope({lch:null,...value}));
  return Object.fromEntries(keys.map(key=>[key,validated[key]]));
}

function canonicalSync(value) {
  if (Array.isArray(value)) return value.map(canonicalSync);
  if (!record(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonicalSync(value[key])]));
}

function sameSync(left,right) {
  return JSON.stringify(canonicalSync(left))===JSON.stringify(canonicalSync(right));
}

function mergeSyncNotebook(device,account) {
  const items=new Map(validateNotebook(device??[]).map(item=>[item.id,item]));
  for (const item of validateNotebook(account??[])) {
    if (items.has(item.id)&&!sameSync(items.get(item.id),item)) {
      throw new Error("Uma anotação tem duas versões. As cópias foram mantidas. Revise a anotação antes de reunir os cadernos.");
    }
    items.set(item.id,item);
  }
  return [...items.values()].sort((a,b)=>b.updatedAt-a.updatedAt||a.id.localeCompare(b.id));
}

function historySyncDelta(previous,next) {
  let start=0, end=previous.length, finish=next.length;
  while (start<end&&start<finish&&sameSync(previous[start],next[start])) start++;
  while (end>start&&finish>start&&sameSync(previous[end-1],next[finish-1])) {
    end--;
    finish--;
  }
  return {start,remove:end-start,insert:next.slice(start,finish)};
}

function syncUploadAction(cloud,changes) {
  const {history,...remaining}=changes;
  const full={type:"syncWrite",revision:cloud.revision,changes};
  const previous=cloud.payload.history?.lch;
  if (cloud.historyDelta!==1||!Array.isArray(previous)||!Array.isArray(history?.lch)) return full;
  const delta={type:"syncWriteHistoryDelta",revision:cloud.revision,
    delta:historySyncDelta(previous,history.lch),changes:remaining};
  const encoder=new TextEncoder();
  return encoder.encode(JSON.stringify(delta)).length<encoder.encode(JSON.stringify(full)).length?delta:full;
}

async function syncRecovery() {
  return await historyStore?.recovery() ?? readSaved(SYNC_RECOVERY,null);
}

async function undoSyncImport() {
  const revision=await (await requireSavedHistory()).revision();
  const recovery=await syncRecovery();
  if (!record(recovery?.values)) throw new Error("Não há cópia de recuperação local.");
  const keys=Object.keys(recovery.values);
  if (!keys.length||!keys.every(key=>DATA_KEYS.includes(key))) throw new Error("Cópia de recuperação inválida.");
  // A recuperação guarda somente os valores locais que precederam o último recebimento.
  await applySavedValues(Object.fromEntries(keys.map(key=>[key,recovery.values[key]])),revision,null);
  return keys.length===1&&keys[0]===NOTEBOOK_KEY;
}

function syncGameIdentity({playedAt,d,initialFen,mv,m,variant,c,r,lanMatch}) {
  return JSON.stringify([playedAt??d,initialFen,mv,m,variant,c,r,lanMatch]);
}

function retainLocalSyncAnalyses(incoming,previous) {
  const local=new Map();
  for (const game of previous) {
    const key=syncGameIdentity(game);
    local.set(key,local.has(key)?null:game);
  }
  const counts=new Map();
  for (const game of incoming) {
    const key=syncGameIdentity(game);
    counts.set(key,(counts.get(key)??0)+1);
  }
  for (const game of incoming) {
    const key=syncGameIdentity(game), analyzed=local.get(key);
    if (counts.get(key)===1&&analyzed&&validAnalysis(analyzed)) {
      Object.assign(game,historyAnalysisFields(analyzed));
      for (const field of ["analysisLevel","eco"]) {
        if (Object.hasOwn(analyzed,field)) game[field]=analyzed[field];
      }
    }
  }
}

async function applySyncImport(ids,payload,snapshot) {
  const values=Object.assign({},...ids.map(id=>syncValidatedGroup(id,payload[id])));
  const before=Object.fromEntries(Object.keys(values).map(key=>[key,key==="lch"?
    snapshot.entries.map(({game})=>game):readSaved(key,null)]));
  if (values.lch) retainLocalSyncAnalyses(values.lch,before.lch);
  if (Object.hasOwn(values,"lcPrefs")) {
    const local=record(before.lcPrefs)?before.lcPrefs:{};
    const device=Object.fromEntries(Object.entries(local).filter(([key,value])=>!SYNC_PREF_KEYS.includes(key)||syncOwnLook(key,value)));
    const shared=syncSharedPreferences(values.lcPrefs);
    const merged={...device,...shared};
    values.lcPrefs=Object.keys(merged).length?merged:null;
  }
  await applySavedValues(values,snapshot.revision,{values:before,date:new Date().toISOString()});
}

function syncCloudState(data) {
  if (!record(data?.payload)||!Number.isSafeInteger(data.revision)||data.revision<0) {
    throw new Error("O serviço retornou uma cópia inválida.");
  }
  return data;
}

function syncReadAction(cloud) {
  return cloud?.historyReadDelta===1?{type:"syncReadSince",revision:cloud.revision,notebook:1}:{type:"syncRead"};
}

function syncReadResult(base,response) {
  if (record(response?.payload)) return syncCloudState(response);
  const invalid="O serviço retornou uma cópia inválida.";
  if (response?.historyReadDelta!==1||!base) throw new Error(invalid);
  if (response.unchanged===true&&response.revision===base.revision) {
    return syncCloudState({...response,payload:base.payload});
  }
  const {patch}=response;
  const previous=base.payload.history?.lch;
  if (!record(patch)||patch.base!==base.revision||response.revision!==base.revision+1||
      !Array.isArray(previous)||!record(patch.history)||!record(patch.changes)||
      !Object.keys(patch.changes).every(id=>id!=="history"&&Object.hasOwn(SYNC_GROUPS,id))) throw new Error(invalid);
  const {start,remove,insert}=patch.history;
  if (!Number.isSafeInteger(start)||!Number.isSafeInteger(remove)||start<0||remove<0||
      start+remove>previous.length||!Array.isArray(insert)||!insert.every(record)) throw new Error(invalid);
  const lch=previous.slice(0,start).concat(insert,previous.slice(start+remove));
  return syncCloudState({...response,payload:{...base.payload,...patch.changes,history:{lch}}});
}

function syncSegmentedManifest(value) {
  if (value?.segmented!==1) return null;
  if (typeof value.snapshot!=="string"||
      !Number.isSafeInteger(value.parts)||value.parts<0||value.parts>SYNC_HISTORY_PARTS||
      !Number.isSafeInteger(value.games)||value.games<value.parts||(!value.parts&&value.games)) {
    throw new Error("O serviço retornou uma cópia inválida.");
  }
  return value;
}

function syncHistoryParts(games) {
  const parts=[], encoder=new TextEncoder();
  let part=[], size=2, total=0;
  for (const game of games) {
    const raw=JSON.stringify(game);
    // PostgreSQL adds spaces after separators in its JSONB text representation.
    const bytes=encoder.encode(raw).length+(raw.match(/[:,]/g)?.length??0)+2;
    if (bytes+2>SYNC_HISTORY_PART_LIMIT) throw new Error("Uma partida excede o limite de uma parte da cópia.");
    if (size+bytes>SYNC_HISTORY_PART_LIMIT) {
      parts.push(part);
      total+=size;
      part=[];
      size=2;
    }
    part.push(game);
    size+=bytes;
  }
  if (part.length) {
    parts.push(part);
    total+=size;
  }
  if (total>SYNC_HISTORY_LIMIT||parts.length>SYNC_HISTORY_PARTS) throw new Error("O histórico excede 12 MiB na conta.");
  return parts;
}

async function syncSegmentRequest(modal,action) {
  const response=await socialSend(action,modal,SYNC_ENDPOINT);
  if (!response) {
    // The status already shows the translated reason: keep it.
    const said=modal.querySelector(".social-status").textContent;
    throw said?Object.assign(new Error(said),{shown:true}):new Error("A consulta demorou demais.");
  }
  return response;
}

function syncCanonicalPart(value) {
  if (Array.isArray(value)) return "["+value.map(syncCanonicalPart).join(",")+"]";
  if (!record(value)) return JSON.stringify(value);
  return "{"+Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+syncCanonicalPart(value[key])).join(",")+"}";
}

async function syncReuseParts(games,prior,manifest) {
  if (!Array.isArray(prior)||prior.length!==manifest.parts||
      prior.some(({part,games:count,digest},index)=>part!==index||
        !Number.isSafeInteger(count)||count<1||typeof digest!=="string"||!/^[0-9a-f]{64}$/.test(digest))||
      prior.reduce((total,part)=>total+part.games,0)!==manifest.games) {
    throw new Error("O serviço retornou uma cópia inválida.");
  }
  const encoder=new TextEncoder(), parts=[];
  const shift=games.length-manifest.games;
  let oldStart=0, used=0;
  for (const part of prior) {
    const starts=[...new Set([oldStart,oldStart+shift])].sort((a,b)=>a-b);
    oldStart+=part.games;
    for (const start of starts) {
      const end=start+part.games;
      if (start<used||end>games.length) continue;
      const hash=await crypto.subtle.digest("SHA-256",encoder.encode(syncCanonicalPart(games.slice(start,end))));
      const digest=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("");
      if (digest!==part.digest) continue;
      parts.push(...syncHistoryParts(games.slice(used,start)).map(items=>({items})),{from:part.part});
      used=end;
      break;
    }
  }
  parts.push(...syncHistoryParts(games.slice(used)).map(items=>({items})));
  return parts;
}

async function syncSendSegmented(modal,cloud,changes,fullParts) {
  const {history,...remaining}=changes;
  const revision=cloud.revision, manifest=syncSegmentedManifest(cloud.payload.history?.lch);
  const session=onlineRoom.session;
  let parts=fullParts.map(items=>({items}));
  if (manifest?.parts&&cloud.historyReuse===1&&crypto.subtle) {
    try {
      const plan=await syncSegmentRequest(modal,{type:"syncHistoryPlan",revision});
      if (plan.revision!==revision) throw new Error("O serviço retornou uma cópia inválida.");
      const mixed=await syncReuseParts(history.lch,plan.parts,manifest);
      if (mixed.length<=SYNC_HISTORY_PARTS&&mixed.some(part=>part.from!==undefined)) parts=mixed;
    } catch (_) {
      // The full segmented upload still checks the same revision at begin and commit.
    }
  }
  if (onlineRoom.session!==session||!modal.open) throw new DOMException("Sessão encerrada.","AbortError");
  const upload=crypto.randomUUID();
  let committed=false;
  try {
    const receipt=await syncSegmentRequest(modal,{type:"syncHistoryBegin",revision,upload,
      parts:parts.length,games:history.lch.length});
    if (receipt.upload!==upload) throw new Error("O serviço retornou uma cópia inválida.");
    const reused=[];
    for (const [part,{items,from}] of parts.entries()) {
      if (from!==undefined) {reused.push({from,to:part});continue;}
      const ack=await syncSegmentRequest(modal,{type:"syncHistoryPut",revision,upload,part,items});
      if (ack.part!==part) throw new Error("O serviço retornou uma cópia inválida.");
    }
    const action=reused.length?{type:"syncHistoryCommitReuse",reused}:{type:"syncHistoryCommit"};
    const final=syncCloudState(await syncSegmentRequest(modal,{...action,revision,upload,changes:remaining}));
    if (final.revision!==revision+1||syncSegmentedManifest(final.payload.history?.lch)?.snapshot!==upload) {
      throw new Error("O serviço retornou uma cópia inválida.");
    }
    committed=true;
    return final;
  } finally {
    if (!committed&&onlineRoom.session===session) {
      await roomAuthorized("/functions/v1/rooms"+SYNC_ENDPOINT,{type:"syncHistoryAbort",upload},
        AbortSignal.timeout(5000),session,true).catch(()=>{});
    }
  }
}

async function syncReadSegmented(modal,cloud,manifest) {
  const history=[];
  for (let part=0;part<manifest.parts;part++) {
    const result=await syncSegmentRequest(modal,{type:"syncHistoryPart",revision:cloud.revision,part});
    if (result.revision!==cloud.revision||result.part!==part||!Array.isArray(result.games)||
        history.length+result.games.length>manifest.games) throw new Error("O serviço retornou uma cópia inválida.");
    for (const game of result.games) history.push(game);
  }
  if (history.length!==manifest.games) throw new Error("O serviço retornou uma cópia inválida.");
  return {...cloud.payload,history:{lch:history}};
}

/* Three lines of the same window are joined instead of replaced: the account copy and this device become one, and the
 * result stays in both, so sending and receiving do the same for them. A device that was offline joins later.
 * own: what is here, as it travels, or null. same: is the account copy equal to it? keep: joins, saves here and answers what the account must have. */
const syncEnglishOwn=()=>{const saved=readSaved("lcEnglish",null);return record(saved)&&saved.v===2?saved:null;};
const SYNC_JOINED={
  english:{
    name:"Inglês",done:"Pronto. O inglês deste aparelho e o da conta estão iguais.",full:"Sem espaço neste aparelho para juntar o inglês.",
    begin() {appShell.freeze();}, // the open course writes what it has, and reads everything again at the end
    end() {appShell.reload();studyDays.adopt();},
    available:()=>true,
    own() {const saved=syncEnglishOwn();return saved&&EnglishMerge.pack(saved);},
    empty:()=>!syncEnglishOwn(),
    account:copy=>record(copy)&&copy.v===2?copy:null,
    same:(progress,account)=>Boolean(progress&&account)&&sameSync({...progress,unit:null},{...EnglishMerge.pack(account),unit:null}), // the open unit is of each device
    keep(account) {
      const before=syncEnglishOwn(), joined=EnglishMerge.merge(before??{v:2},account), progress=EnglishMerge.pack(joined);
      if (!progress) throw new Error("O progresso do inglês passou do limite da conta. Ele continua inteiro neste aparelho.");
      if (!sameSync(joined,before)) writeSaved("lcEnglish",joined);
      return progress;
    }
  },
  awards:{
    name:"Conquistas",done:"Pronto. As conquistas deste aparelho e as da conta estão iguais.",full:"Sem espaço neste aparelho para juntar as conquistas.",
    available() {return this.own().then(()=>true,()=>false);}, // a ledger that cannot be read hides the line, never the window
    async own() {const data=await recognitionTransaction(recognitionScope());return data.events.length?recognitionCopy(data):null;},
    async empty() {return !await this.own();},
    account:copy=>record(copy)&&copy.schema===1?copy:null,
    same:(progress,account)=>Boolean(progress&&account)&&sameSync(progress,account),
    keep:account=>recognitionTransaction(recognitionScope(),data=>{
      if (account) recognitionJoin(data,account);
      return {changed:Boolean(account),result:recognitionCopy(data)};
    })
      .catch(error=>{throw error.name==="QuotaExceededError"?error:new Error("Não deu certo agora. O que está neste aparelho continua aqui.");})
  },
  days:{
    name:"Dias de estudo",done:"Pronto. Os dias de estudo deste aparelho e os da conta estão iguais.",full:"Sem espaço neste aparelho para juntar os dias de estudo.",
    available:()=>true,
    own:()=>studyDays.own(),
    empty:()=>!studyDays.own(),
    account:copy=>record(copy)&&copy.v===1?copy:null,
    same:(progress,account)=>Boolean(progress&&account)&&sameSync(progress,studyDays.clean(account)),
    keep:account=>studyDays.keep(account)
  }
};
function syncJoinedState(data) {
  if (!data||data.missing) return null; // a server without it: the line does not appear
  if (!Number.isSafeInteger(data.revision)||data.revision<0) throw new Error("O serviço retornou uma cópia inválida.");
  return data;
}
async function syncJoinedRead(modal,id) {
  if (!await SYNC_JOINED[id].available()) return null;
  let failed=false;
  const data=await socialSend({type:id+"Read"},modal,SYNC_ENDPOINT,()=>{failed=true;});
  if (failed) modal.querySelector(".social-status").textContent="";
  return syncJoinedState(data);
}
async function syncJoinedReadAll(modal) {
  for (const id of Object.keys(SYNC_JOINED)) modal.joined[id]=await syncJoinedRead(modal,id)??modal.joined[id];
}
async function syncJoinedGroup(modal,id) {
  const source=SYNC_JOINED[id], account=source.account(modal.joined[id].progress), empty=await source.empty();
  return {id,remote:Boolean(account),empty,identical:empty?!account:source.same(await source.own(),account)};
}
async function syncJoin(modal,id) {
  const source=SYNC_JOINED[id];
  source.begin?.();
  try {
    for (let attempt=0;attempt<4;attempt++) {
      let again=false;
      const send=action=>socialSend(action,modal,SYNC_ENDPOINT,error=>{again=/outro dispositivo/.test(error.message);});
      const read=await send({type:id+"Read"});
      if (!read) return false;
      const copy=syncJoinedState(read);
      if (!copy) throw new Error("Não deu certo agora. O que está neste aparelho continua aqui.");
      const account=source.account(copy.progress);
      if (!account&&await source.empty()) return true;
      // The device first: if the connection falls now, nothing is lost and the next time finishes the job.
      const progress=await source.keep(account);
      modal.joined[id]=copy;
      if (source.same(progress,account)) return true;
      const result=await send({type:id+"Write",revision:copy.revision,progress});
      if (result) {
        if (result.revision!==copy.revision+1) throw new Error("O serviço retornou uma cópia inválida.");
        modal.joined[id]={revision:result.revision,progress};return true;
      }
      if (!again) return false; // the reason is already on the screen
    }
    throw new Error("Não deu certo agora. O que está neste aparelho continua aqui.");
  } catch (error) {throw error.name==="QuotaExceededError"?new Error(source.full):error;}
  finally {source.end?.();}
}

async function openSync() {
  const modal=openSocialDialog("Sincronização");
  modal.classList.add("social-b32","account-sync-dialog");
  await fillSync(modal);
}

async function fillSync(modal) {
  const response=await socialLoad({type:"syncRead"},modal,()=>fillSync(modal),SYNC_ENDPOINT);
  if (!response) return;
  modal.joined={};
  try { await syncJoinedReadAll(modal); await renderSync(modal,syncCloudState(response)); }
  catch (error) { modal.querySelector(".social-status").textContent=errorText(error);socialAgain(modal,()=>fillSync(modal)); }
}

/* The first copy of a new account, from "Criar conta": everything this device has goes, by the same path as "Enviar seleção".
   True only when, at the end, the two sides are equal. */
async function syncFirstCopy() {
  await openSync();
  const modal=socialDialog;
  if (!modal?.classList.contains("account-sync-dialog")) return false;
  modal.classList.add("sync-first");
  try {
    const boxes=()=>[...modal.querySelectorAll("[data-sync-group]")],send=modal.querySelector("#syncUpload");
    if (!send) return false;
    const chosen=boxes().filter(box=>!box.disabled&&!box.closest("label").querySelector("small[data-empty]"));
    for (const box of chosen) box.checked=true;
    if (chosen.length) await send.onclick();
    return chosen.every(({dataset})=>boxes().find(box=>box.dataset.syncGroup===dataset.syncGroup)?.disabled);
  } finally {if (modal.open) modal.close();}
}

async function renderSync(modal,cloud) {
  const body=modal.querySelector(".social-content"), status=modal.querySelector(".social-status");
  const categories=Object.keys(SYNC_GROUPS).filter(id=>id!=="notebook"||cloud.notebook===1);
  const history=(await savedHistory({includeAnalysis:false})).entries.map(({game})=>game);
  const local=Object.fromEntries(categories.map(id=>[id,syncLocalGroup(id,history)]));
  const modified=cloud.updated_at&&new Date(cloud.updated_at);
  const manifest=syncSegmentedManifest(cloud.payload.history?.lch);
  const groups=categories.map(id=>{
    const remote=Object.hasOwnProperty.call(cloud.payload,id);
    const empty=Object.values(local[id]).every(value=>value===null||Array.isArray(value)&&value.length===0);
    const remoteGroup=cloud.payload[id];
    const comparable=id==="settings"&&record(remoteGroup)?
      {...remoteGroup,lcPrefs:syncSharedPreferences(remoteGroup.lcPrefs)}:remoteGroup;
    const identical=remote&&sameSync(local[id],comparable);
    return {id,remote,empty,identical};
  });
  const joined=Object.keys(SYNC_JOINED).filter(id=>modal.joined[id]);
  for (const id of joined) groups.push(await syncJoinedGroup(modal,id));
  const onAccount=()=>joined.filter(id=>SYNC_JOINED[id].account(modal.joined[id].progress));
  const canMergeNotebook=groups.some(({id,remote,empty,identical})=>id==="notebook"&&remote&&!empty&&!identical)&&
    cloud.payload.notebook?.lcNotebook?.length>0;
  body.innerHTML='<div class="sync-intro"><p>'+uiText(cloud.historySegments===1?
    "Escolha o que comparar e transferir. Cópias grandes do histórico são enviadas em partes, até 12 MiB na conta.":
    "Escolha o que comparar e transferir. O envio é manual e usa até 512 KiB nesta conta.")+'</p>'+
    (modified&&!Number.isNaN(modified.valueOf())?'<p>'+uiText("Última alteração na conta")+" · "+escapeHTML(modified.toLocaleString(uiLanguage))+'</p>':"")+'</div>'+
    '<fieldset class="sync-categories"><legend>'+uiText("Categorias")+'</legend>'+groups.map(({id,remote,empty,identical})=>
      '<label><input type="checkbox" data-sync-group="'+id+'"'+(identical?' disabled':'')+'><span>'+
      escapeHTML(uiText((SYNC_GROUPS[id]??SYNC_JOINED[id]).name))+' <small'+(empty&&!remote?' data-empty':'')+'>'+uiText(id==="history"&&manifest?"cópia segmentada na conta":joined.includes(id)&&identical&&!remote?"sem dados":identical?"iguais":
        joined.includes(id)&&remote&&!empty?"os dois se juntam, nada se apaga":remote?(empty?"disponível na conta":"cópias diferentes"):(empty?"sem dados":"só neste aparelho"))+'</small></span></label>').join("")+
    '</fieldset><div class="action-grid sync-actions"><button id="syncUpload">'+uiText("Enviar seleção")+'</button><button id="syncDownload">'+uiText("Receber seleção")+'</button>'+
    '<button id="syncRefresh" class="sync-wide">'+uiText("Comparar novamente")+'</button>'+
    (canMergeNotebook?'<button id="syncMergeNotebook" class="sync-wide">'+uiText("Reunir cópias do Caderno")+'</button>':"")+'</div>'+
    (Object.keys(cloud.payload).length||onAccount().length?'<button id="syncDelete" class="account-danger">'+uiText("Apagar cópia na conta")+'</button>':"");
  const marked=()=>[...body.querySelectorAll("[data-sync-group]:checked")].map(box=>box.dataset.syncGroup);
  const selected=()=>marked().filter(id=>!joined.includes(id));
  /* What is joined goes first; false: it did not work, and the screen already says why. The rest of the choice stays as it was. */
  async function join() {
    const ids=marked(), chosen=ids.filter(id=>joined.includes(id));
    if (!chosen.length) return true;
    try {for (const id of chosen) if (!await syncJoin(modal,id)) return false;}
    catch (error) {status.textContent=errorText(error);return false;}
    await renderSync(modal,cloud);
    for (const id of ids) {const box=body.querySelector('[data-sync-group="'+id+'"]');if (box&&!box.disabled&&!chosen.includes(id)) box.checked=true;}
    status.textContent=uiText(chosen.length>1?"Pronto. O que se junta está igual neste aparelho e na conta.":SYNC_JOINED[chosen[0]].done);
    return ids.length>chosen.length;
  }
  const current=(ids,snapshot)=>{
    const games=snapshot.entries.map(({game})=>game);
    return ids.every(id=>sameSync(local[id],syncLocalGroup(id,games)));
  };
  async function call(action,success,changes) {
    const response=await socialSend(action,modal,SYNC_ENDPOINT);
    if (!response) return;
    try {
      let result=response;
      if (action.type==="syncRead"||action.type==="syncReadSince") {
        result=syncReadResult(cloud,response);
      } else if (action.type==="syncWriteHistoryDelta") {
        if (response.historyDelta!==1||![cloud.revision,cloud.revision+1].includes(response.revision)) {
          throw new Error("O serviço retornou uma cópia inválida.");
        }
        result={...response,payload:{...cloud.payload,...changes}};
      }
      await renderSync(modal,syncCloudState(result));
      status.textContent=uiText(success);
    } catch (error) { status.textContent=errorText(error); }
  }
  $("#syncRefresh").onclick=async()=>{await syncJoinedReadAll(modal);await call(syncReadAction(cloud),"Cópias comparadas.");};
  $("#syncUpload").onclick=()=>withUpdateFileOperation(async()=>{
    const ids=selected();
    if (!await join()) return;
    if (!ids.length) { status.textContent=uiText("Escolha ao menos uma categoria."); return; }
    try {
      if (!current(ids,await savedHistory({includeAnalysis:false}))) throw new Error("Os dados locais mudaram. Compare novamente.");
      const changes=Object.fromEntries(ids.map(id=>[id,syncValidatedGroup(id,local[id])]));
      const overLimit=new TextEncoder().encode(JSON.stringify(changes)).length>SYNC_LIMIT;
      const segmented=ids.includes("history")&&cloud.historySegments===1&&(manifest||overLimit);
      if (overLimit&&!segmented) {
        throw new Error("A seleção excede o limite da cópia na conta.");
      }
      if (ids.some(id=>Object.hasOwnProperty.call(cloud.payload,id))&&
          !await appAsk({title:"Substituir a cópia da conta?",text:"As categorias escolhidas passam a ser as deste aparelho.",yes:"Substituir"})) return;
      if (!current(ids,await savedHistory({includeAnalysis:false}))) throw new Error("Os dados locais mudaram. Compare novamente.");
      if (segmented) {
        const parts=syncHistoryParts(changes.history.lch);
        body.inert=true;
        try {
          await renderSync(modal,await syncSendSegmented(modal,cloud,changes,parts));
          status.textContent=uiText("Cópia enviada.");
        } finally {body.inert=false;}
      } else await call(syncUploadAction(cloud,changes),"Cópia enviada.",changes);
    } catch (error) { status.textContent=errorText(error); }
  });
  function receive(ids,mergeNotebook=false) { return withUpdateFileOperation(()=>receiveBody(ids,mergeNotebook)); }
  async function receiveBody(ids,mergeNotebook=false) {
    if (!ids.length||!ids.every(id=>Object.hasOwnProperty.call(cloud.payload,id))) {
      status.textContent=uiText("Escolha categorias que tenham uma cópia na conta.");
      return;
    }
    if (!await appAsk(mergeNotebook?
      {title:"Reunir as anotações?",text:"Uma anotação apagada em só uma das cópias pode voltar. A cópia na conta só muda se você enviar o resultado.",yes:"Reunir"}:
      {title:"Substituir neste aparelho?",text:"As categorias escolhidas passam a ser as da conta. A versão atual fica em Recuperar dados de antes da sincronização.",yes:"Substituir"})) return;
    body.inert=true;
    try {
      let payload;
      if (manifest&&ids.includes("history")) payload=await syncReadSegmented(modal,cloud,manifest);
      const fresh=await socialSend(syncReadAction(cloud),modal,SYNC_ENDPOINT);
      if (!fresh) return;
      const snapshot=await savedHistory({includeAnalysis:ids.includes("history")});
      if (fresh.revision!==cloud.revision||!current(ids,snapshot)) {
        throw new Error("Uma das cópias mudou. Compare novamente.");
      }
      const validated=syncReadResult(cloud,fresh);
      const incoming=payload??validated.payload;
      const merged=mergeNotebook?{notebook:{lcNotebook:mergeSyncNotebook(local.notebook.lcNotebook,
        syncValidatedGroup("notebook",incoming.notebook).lcNotebook)}}:incoming;
      await applySyncImport(ids,merged,snapshot);
      if (ids.length===1&&ids[0]==="notebook") {
        if (modal.open) {
          await renderSync(modal,validated);
          status.textContent=uiText("Caderno atualizado neste aparelho.");
          $("#syncRefresh").focus();
        }
      } else location.reload();
    } catch (error) {
      status.textContent=uiText(error.name==="QuotaExceededError"?"Sem espaço para guardar a cópia de recuperação.":errorKey(error));
    } finally {body.inert=false;}
  }
  $("#syncDownload").onclick=async()=>{const ids=selected();if (await join()) await receive(ids);};
  if (canMergeNotebook) $("#syncMergeNotebook").onclick=()=>receive(["notebook"],true);
  if ($("#syncDelete")) $("#syncDelete").onclick=async()=>{
    if (await appAsk({title:"Apagar os dados da conta?",text:"Tudo o que está sincronizado sai da conta. O que está em cada aparelho continua.",yes:"Apagar"})) {
      void (async()=>{
        for (const id of onAccount()) {
          const result=await socialSend({type:id+"Delete",revision:modal.joined[id].revision},modal,SYNC_ENDPOINT);
          if (!result) return;
          modal.joined[id]={revision:result.revision,progress:null};
        }
        if (Object.keys(cloud.payload).length) await call({type:"syncDelete",revision:cloud.revision},"Cópia apagada da conta.");
        else {await renderSync(modal,cloud);status.textContent=uiText("Cópia apagada da conta.");}
      })();
    }
  };
}
