/* SPDX-License-Identifier: AGPL-3.0-only */
/* How the copy of the account travels: whole, only what changed, or a large history in parts. What is joined is in account-merge.js;
   when, and whose it is, in account-sync.js. */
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
// The size of the letters, light or dark, and the sound depend on the screen and on the place: they stay on each device.
const SYNC_PREF_KEYS=["palette","board","pieces","language","premove","botDelay","botName","quickMode","quickBot","quickTime","showRating","showCaptures","autoAnalysis","tutorReminder","reviewTutor"];
const backupEnvelope=values=>JSON.stringify({app:"Lance Certo",format:1,values});

// The player's own images stay on the device, so the choice of using them does not travel either.
const syncOwnLook=(key,value)=>key==="pieces"&&value==="proprias"||key==="board"&&value==="proprio";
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

/* Back to how the device was before the first joining of that day. Of the games, only what the joinings did is undone: what was played since stays.
   What is here now takes the place of the recovery, so the same button brings it back. Syncing turns off on this device. */
async function undoSyncDay({kind,values,study,games},revision) {
  const {entries}=await savedHistory({includeAnalysis:true}), id=AccountMerge.gameId, now=entries.map(({game})=>game);
  const born=new Set(games.added), row=playerStudy.row(), copy=value=>JSON.parse(JSON.stringify(value));
  const back={...(kind?{kind}:{}),day:kind?new Date().toDateString():"",at:Date.now(),values:Object.fromEntries(Object.keys(values).map(key=>[key,readSaved(key,null)])),
    study:row?copy({curriculum:row.value.curriculum,plan:row.value.plan}):null,games:{added:games.removed.map(id),removed:now.filter(game=>born.has(id(game))),changed:{}}};
  const list=now.filter(game=>!born.has(id(game))).map(game=>{
    const old=games.changed[id(game)];
    if (!old) return game;
    back.games.changed[id(game)]=game;
    return old;
  });
  for (const game of games.removed) {
    if (list.some(other=>id(other)===id(game))) continue;
    const at=list.findIndex(other=>(other.playedAt||0)<=(game.playedAt||0));
    list.splice(at<0?list.length:at,0,game);
  }
  accountSync.stop();
  if (study&&row&&!await playerStudy.put({curriculum:study.curriculum,plan:study.plan},row.revision)) throw new Error("Os dados locais mudaram. Compare novamente.");
  await applySavedValues({...values,lch:list},revision,back);
  return false;
}

async function undoSyncImport() {
  const revision=await (await requireSavedHistory()).revision();
  const recovery=await syncRecovery();
  if (record(recovery?.games)) return undoSyncDay(recovery,revision);
  if (!record(recovery?.values)) throw new Error("Não há cópia de recuperação local.");
  const keys=Object.keys(recovery.values);
  if (!keys.length||!keys.every(key=>DATA_KEYS.includes(key))) throw new Error("Cópia de recuperação inválida.");
  // A recuperação guarda somente os valores locais que precederam o último recebimento.
  await applySavedValues(Object.fromEntries(keys.map(key=>[key,recovery.values[key]])),revision,null);
  return keys.length===1&&keys[0]===NOTEBOOK_KEY;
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
  const parts=[];
  const shift=games.length-manifest.games;
  let oldStart=0, used=0;
  for (const part of prior) {
    const starts=[...new Set([oldStart,oldStart+shift])].sort((a,b)=>a-b);
    oldStart+=part.games;
    for (const start of starts) {
      const end=start+part.games;
      if (start<used||end>games.length) continue;
      if (await syncDigest(games.slice(start,end))!==part.digest) continue;
      parts.push(...syncHistoryParts(games.slice(used,start)).map(items=>({items})),{from:part.part});
      used=end;
      break;
    }
  }
  parts.push(...syncHistoryParts(games.slice(used)).map(items=>({items})));
  return parts;
}

/* ask(action): one question to the server, in the session of who is signed in. begun(id) keeps the name of an upload, to give it up if the app closes. */
async function syncSendSegmented(ask,cloud,changes,fullParts,begun=()=>{}) {
  const {history,...remaining}=changes;
  const revision=cloud.revision, manifest=syncSegmentedManifest(cloud.payload.history?.lch);
  let parts=fullParts.map(items=>({items}));
  if (manifest?.parts&&cloud.historyReuse===1&&crypto.subtle) {
    try {
      const plan=await ask({type:"syncHistoryPlan",revision});
      if (plan.revision!==revision) throw new Error("O serviço retornou uma cópia inválida.");
      const mixed=await syncReuseParts(history.lch,plan.parts,manifest);
      if (mixed.length<=SYNC_HISTORY_PARTS&&mixed.some(part=>part.from!==undefined)) parts=mixed;
    } catch (_) {
      // The full segmented upload still checks the same revision at begin and commit.
    }
  }
  const upload=crypto.randomUUID();
  begun(upload);
  let committed=false;
  try {
    const receipt=await ask({type:"syncHistoryBegin",revision,upload,
      parts:parts.length,games:history.lch.length});
    if (receipt.upload!==upload) throw new Error("O serviço retornou uma cópia inválida.");
    const reused=[];
    for (const [part,{items,from}] of parts.entries()) {
      if (from!==undefined) {reused.push({from,to:part});continue;}
      const ack=await ask({type:"syncHistoryPut",revision,upload,part,items});
      if (ack.part!==part) throw new Error("O serviço retornou uma cópia inválida.");
    }
    const action=reused.length?{type:"syncHistoryCommitReuse",reused}:{type:"syncHistoryCommit"};
    const final=syncCloudState(await ask({...action,revision,upload,changes:remaining}));
    if (final.revision!==revision+1||syncSegmentedManifest(final.payload.history?.lch)?.snapshot!==upload) {
      throw new Error("O serviço retornou uma cópia inválida.");
    }
    committed=true;
    return final;
  } finally {
    if (!committed) await ask({type:"syncHistoryAbort",upload}).catch(()=>{});
    begun(null);
  }
}

async function syncDigest(games) {
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(syncCanonicalPart(games)));
  return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("");
}

/* A large history: only the parts this device has not seen are brought. known: the games of the account, the last time. */
async function syncReadSegmented(ask,cloud,manifest,known=[]) {
  const invalid="O serviço retornou uma cópia inválida.", history=[], shift=known.length-manifest.games;
  let plan=null;
  if (known.length&&manifest.parts&&cloud.historyReuse===1&&crypto.subtle) {
    try {
      const answer=await ask({type:"syncHistoryPlan",revision:cloud.revision});
      if (answer.revision===cloud.revision&&Array.isArray(answer.parts)&&answer.parts.length===manifest.parts) plan=answer.parts;
    } catch (_) {} // the whole reading still asks for the same revision
  }
  for (let part=0;part<manifest.parts;part++) {
    const {games:count,digest}=plan?.[part]??{};
    let games=null;
    if (Number.isSafeInteger(count)) for (const at of new Set([history.length,history.length+shift])) {
      const mine=at>=0&&at+count<=known.length?known.slice(at,at+count):null;
      if (mine&&await syncDigest(mine)===digest) {games=mine;break;}
    }
    if (!games) {
      const result=await ask({type:"syncHistoryPart",revision:cloud.revision,part});
      if (result.revision!==cloud.revision||result.part!==part||!Array.isArray(result.games)) throw new Error(invalid);
      games=result.games;
    }
    if (history.length+games.length>manifest.games) throw new Error(invalid);
    for (const game of games) history.push(game);
  }
  if (history.length!==manifest.games) throw new Error(invalid);
  return history;
}
