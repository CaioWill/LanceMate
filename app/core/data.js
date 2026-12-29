/* SPDX-License-Identifier: AGPL-3.0-only */
const DATA_KEYS=["lc","lch","lcr","lcv","lcPrefs","lcLibrary","lcPuzzles","lcRepertoire","lcNotebook","lcOwnLook","lcEnglish","lcCourse","lcContentReports","lcDays"];
const FILE_LIMIT=4*1024*1024;
const BACKUP_LIMIT=64*1024*1024;
const BACKUP_GZIP_TYPE="application/gzip";
const BACKUP_JSON_NAME="Lance_Certo_Backup.json";
const BACKUP_GZIP_NAME="Lance_Certo_Backup.json.gz";
const RESTORE_MARKER="lcRestoreApplied";
let updateFileOperations=0;
async function withUpdateFileOperation(work) {
  updateFileOperations++;
  try { return await work(); } finally { updateFileOperations--; }
}
// An explicit Settings-only gate, fail closed if startup/storage/context is uncertain.
window.lanceUpdateSafe=()=>{
  try {
    return !document.body.dataset.focusView && !appShell.busy() && !document.body.dataset.entry && !document.documentElement.dataset.startup && !document.querySelector("dialog[open]:not(.app-update)")
      && Boolean(historyStore) && !failedHistoryWrites.size && !updateHistoryPending && !updateFileOperations
      && !arena.session && !onlineRoom.queued && !onlineRoom.pending && !onlineRoom.simultaneous
      && (!onlineRoom.room || onlineRoom.room.status==="over") && !lock
      && !stockfish.current && !stockfish.tasks.length && !maia.pending.size
      && !recognitionTransactions.size && !activeCollectionDownload;
  } catch (_) { return false; }
};
window.lanceUpdateStatus=message=>{
  const status=document.getElementById("androidUpdateStatus");
  if(status && typeof message==="string") status.textContent=message;
};
/* A saved record that cannot be read any more is never written over: it moves to a drawer of its own, that part of
   the app starts again, and the person is told (notifications.start). */
const SAVED_JSON=["lc","lcr","lcPrefs","lcLibrary","lcPuzzles","lcRepertoire","lcNotebook","lcEnglish","lcDays"], SAVED_ASIDE="lcGuardado.";
function setAside(key) {
  const raw=localStorage.getItem(key);
  let drawer=SAVED_ASIDE+key;
  for (let n=2;localStorage.getItem(drawer)!==null&&localStorage.getItem(drawer)!==raw;n++) drawer=SAVED_ASIDE+key+"."+n;
  localStorage.setItem(drawer,raw); localStorage.removeItem(key);
}
const damagedSaved=SAVED_JSON.filter(key=>{
  try {
    const raw=localStorage.getItem(key);
    if (raw===null) return false;
    try {JSON.parse(raw);return false;} catch (_) {}
    setAside(key);
    return true;
  } catch (_) {return false;}
});
function readSaved(key,fallback) {
  try { return JSON.parse(bigSaved.get(key))??fallback; }
  catch (_) { return fallback; }
}
function writeSaved(key,value) {
  if (bigSaved.home(key)) {
    if (!bigSaved.set({[key]:JSON.stringify(value)})) throw new DOMException("No room","QuotaExceededError");
    return;
  }
  localStorage.setItem(key,JSON.stringify(value));
}
function exportText(text, format) {
  const report=format==="report.txt",name=report?"LanceMate_Relatorio.txt":format==="json"?BACKUP_JSON_NAME:"Lance_Certo_Partida.pgn";
  if (window.LanceFiles) {
    if (new TextEncoder().encode(text).length>FILE_LIMIT) throw shownError("O arquivo excede 4 MiB.");
    LanceFiles.save(format,text);
    return;
  }
  downloadFile(new Blob([text],{type:report?"text/plain":format==="json"?"application/json":"application/x-chess-pgn"}),name);
}
function downloadFile(blob,name) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url; a.download=name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
// ID01-P4D: classify only the documentary collections already in the backup.
const BACKUP_ORIGIN_REQUIREMENT="documentOrigin@1";
function backupHasDocumentOrigin(values){
  let found=false;
  for(const [items,kind] of [[values.lcNotebook,"notebook"],[values.lcRepertoire,"repertoire"],
    [values.lcStudyPersonal?.data?.notebook,"notebook"],[values.lcStudyPersonal?.data?.repertoire,"repertoire"]]){
    if(items==null)continue;
    if(!Array.isArray(items))throw Error("O backup contém dados inválidos.");
    for(const item of items)if(record(item)&&Object.hasOwn(item,"documentOrigin")){
      validateDocumentOrigin(item.documentOrigin,kind);found=true;
    }
  }
  return found;
}
function backupFileHeader(values,created){
  return backupHasDocumentOrigin(values)
    ?{app:"Lance Certo",format:2,requires:BACKUP_ORIGIN_REQUIREMENT,created,values}
    :{app:"Lance Certo",format:1,created,values};
}
function exportBackup() { return withUpdateFileOperation(exportBackupBody); }
async function exportBackupBody() {
  const authority=playerStudy.capture();
  const scoped=await playerStudy.backup(authority);
  // Restore discards engine analyses, so they would only push large histories past the file limits.
  const {entries}=await savedHistory({includeAnalysis:false});
  if(scoped)playerStudy.authorizeOutput(authority);
  const values=Object.fromEntries(DATA_KEYS.filter(key=>key!=="lch").map(key=>[key,readSaved(key,null)]));
  if(scoped)values.lcStudyScope=scoped;
  const prefix=JSON.stringify(backupFileHeader(values,new Date().toISOString())).slice(0,-2);
  const parts=[];
  let total=0;
  let batch=prefix+',"lch":[';
  const flush=()=>{
    const part=new Blob([batch]);
    total+=part.size;
    if (total>BACKUP_LIMIT) throw shownError("O backup excede 64 MiB descompactado.");
    parts.push(part);
    batch="";
  };
  for (const [index,{game}] of entries.entries()) {
    const {an,av,...saved}=game;
    batch+=(index?",":"")+JSON.stringify(saved);
    if (batch.length>=128*1024) flush();
  }
  batch+="]}}";
  flush();
  const blob=new Blob(parts,{type:"application/json"});
  if (blob.size<=FILE_LIMIT) {const body=await blob.text();if(scoped)playerStudy.authorizeOutput(authority);return exportText(body,"json");}
  if (typeof CompressionStream!=="function"||typeof DecompressionStream!=="function") {
    if (!window.LanceFiles) {if(scoped)playerStudy.authorizeOutput(authority);return downloadFile(blob,BACKUP_JSON_NAME);}
    throw shownError("Este navegador não consegue abrir ou gerar backups compactados.");
  }
  const stream=blob.stream().pipeThrough(new CompressionStream("gzip"));
  const gzip=await new Response(stream,{headers:{"Content-Type":BACKUP_GZIP_TYPE}}).blob();
  if(scoped)playerStudy.authorizeOutput(authority);
  if (gzip.size>FILE_LIMIT) {
    if (!window.LanceFiles) {if(scoped)playerStudy.authorizeOutput(authority);return downloadFile(blob,BACKUP_JSON_NAME);}
    throw shownError("O backup compactado excede 4 MiB.");
  }
  if (window.LanceFiles) {
    const bytes=new Uint8Array(await gzip.arrayBuffer());
    const encoded=[];
    const block=24*1024; // Each non-final block must be divisible by three.
    for (let offset=0;offset<bytes.length;offset+=block) {
      encoded.push(btoa(String.fromCharCode(...bytes.subarray(offset,offset+block))));
    }
    if(scoped)playerStudy.authorizeOutput(authority);
    LanceFiles.save("json.gz",encoded.join(""));
  } else downloadFile(gzip,BACKUP_GZIP_NAME);
}

async function readBackupFile(file) {
  const limitMessage="O backup excede 64 MiB descompactado.";
  if (file.size>BACKUP_LIMIT) throw shownError(limitMessage);
  const header=new Uint8Array(await file.slice(0,2).arrayBuffer());
  if (header[0]!==0x1f||header[1]!==0x8b) return file.text();
  if (file.size>FILE_LIMIT) throw shownError("O backup compactado excede 4 MiB.");
  if (typeof DecompressionStream!=="function") {
    throw shownError("Este navegador não consegue abrir ou gerar backups compactados.");
  }
  const reader=file.stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const decoder=new TextDecoder("utf-8",{fatal:true});
  const parts=[];
  let size=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>BACKUP_LIMIT) {
        await reader.cancel();
        throw shownError(limitMessage);
      }
      parts.push(decoder.decode(value,{stream:true}));
    }
    parts.push(decoder.decode());
    return parts.join("");
  } catch (error) {
    if (error instanceof TypeError) throw shownError("O backup compactado está danificado.");
    throw error;
  } finally {
    reader.releaseLock();
  }
}

window.lanceFileSaveStatus=message=>{
  const status=$("#fileStatus");
  if (status) status.textContent=uiText(message);
};

const record = v => Boolean(v && typeof v==="object" && !Array.isArray(v));
function recordStart(fen) {
  if (fen===undefined) return new Chess();
  if (typeof fen!=="string"||fen.length>140) throw new Error("Posição inicial inválida.");
  const counters=fen.trim().split(/\s+/).slice(4);
  if (counters.length!==2||counters.some(value=>!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))) {
    throw new Error("Contadores da posição inicial inválidos.");
  }
  return fenPosition(fen);
}
function recordTurn(entry,ply) {
  const startsBlack=entry.initialFen?.split(" ")[1]==="b";
  return (ply+Number(startsBlack))%2?"b":"w";
}
function recordMoveNumber(entry,ply) {
  const [,side,,,,number]=entry.initialFen?.split(" ")||[];
  const offset=ply+Number(side==="b");
  return (Number(number||1)+Math.floor(offset/2))+(offset%2?"… ":". ");
}
// chess.js resolves SAN by formatting every legal move, which freezes large restores.
// Resolve the origin from the text first; anything unresolved is still decided by chess.js.
function recordMove(chess,san) {
  const parts=/^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?[+#]?[!?]*$/.exec(san);
  if (parts) {
    const [,piece="P",file,rank,to,promotion]=parts, type=piece.toLowerCase(), turn=chess.turn();
    const plain=text=>text.replace(/=/,"").replace(/[+#]?[?!]*$/,"");
    for (const from of chess.SQUARES) {
      const found=chess.get(from);
      if (!found||found.type!==type||found.color!==turn||(rank&&from[1]!==rank)||
          (file?from[0]!==file:type==="p"&&from[0]!==to[0])) continue;
      const made=chess.move({from,to,promotion:promotion?.toLowerCase()});
      if (!made) continue;
      if (plain(made.san)===plain(san)) return made;
      chess.undo();
    }
  }
  return chess.move(san);
}
function validatedRecordMoves(moves,fen) {
  if (!Array.isArray(moves)||moves.length>2000) throw new Error("Há uma partida incompatível.");
  const chess=recordStart(fen);
  for (const san of moves) {
    if (typeof san!=="string"||san.length>12||!recordMove(chess,san)) throw new Error("Há um lance ilegal no arquivo.");
  }
  return chess;
}
function validateBackup(content) {
  const pack=JSON.parse(content);
  if (!record(pack)||pack.app!=="Lance Certo"||pack.format!==1||!record(pack.values)) {
    throw new Error("Este arquivo não é um backup compatível do LanceMate.");
  }
  return validateBackupValues(pack.values);
}
function validateBackupValues(data) {
  if (data.lch!==null&&!Array.isArray(data.lch)) throw new Error("Histórico inválido.");
  for (const key of ["lc","lcr","lcPrefs","lcLibrary","lcPuzzles","lcEnglish"]) {
    if (data[key]!=null&&!record(data[key])) throw new Error("O backup contém dados inválidos.");
  }
  if (data.lcv!=null&&data.lcv!==0&&data.lcv!==1) throw new Error("Preferência de áudio inválida.");
  if (data.lcr && (!Number.isFinite(data.lcr.me)||data.lcr.me<100||
    !Number.isInteger(data.lcr.n)||data.lcr.n<0)) throw new Error("Rating local inválido.");
  for (const match of data.lch||[]) {
    if (!record(match)||!["bot","2p"].includes(match.m)||typeof match.r!=="string"||
      typeof match.d!=="string"||(match.finish!=null&&(!record(match.finish)||
      typeof match.finish.reason!=="string"||typeof match.finish.headline!=="string"))) {
      throw new Error("Há uma partida em formato inválido.");
    }
    validatedRecordMoves(match.mv,match.initialFen);
    if (match.assessment!==undefined&&!validDiagnosticMatch(match)) throw new Error("Dados da partida diagnóstica inválidos.");
    if (match.notes&&!record(match.notes)) throw new Error("As anotações estão em formato inválido.");
    if (match.mateAttempts!=null&&(!record(match.mateAttempts)||
      Object.entries(match.mateAttempts).some(([id,attempt])=>
        !/^[a-f0-9]{32}$/.test(id)||!validMateAttempt(attempt,match.mv.length)))) {
      throw new Error("As tentativas de cálculo estão em formato inválido.");
    }
    if (match.ratingAfter && (!Number.isFinite(match.ratingAfter.me)||match.ratingAfter.me<100||
      !Number.isInteger(match.ratingAfter.n)||match.ratingAfter.n<0)) throw new Error("Rating local inválido.");
    delete match.an; delete match.av;
    if (match.eco&&!Array.isArray(match.eco)) delete match.eco;
  }
  if (data.lcPuzzles && ((data.lcPuzzles.rating!=null&&!Number.isFinite(data.lcPuzzles.rating))||
    (data.lcPuzzles.results!=null&&!record(data.lcPuzzles.results)))) throw new Error("Dados dos puzzles inválidos.");
  if (data.lcLibrary&&Object.values(data.lcLibrary).some(value=>!record(value))) throw new Error("Dados da biblioteca inválidos.");
  if (data.lc&&Object.values(data.lc).some(value=>!record(value)&&!Number.isFinite(value))) {
    throw new Error("O progresso está em formato inválido.");
  }
  const training=data.lc?.$training;
  if (training!==undefined&&(!record(training)||Object.keys(training).length>90||
    Object.entries(training).some(([date,counts])=>!/^\d{4}-\d{2}-\d{2}$/.test(date)||!record(counts)||
      Object.entries(counts).some(([type,count])=>!Object.hasOwnProperty.call(TRAINING_ACTIVITY,type)||
        !Number.isSafeInteger(count)||count<1||count>999)))) throw new Error("Histórico de treino inválido.");
  if (data.lcContentReports!=null&&!Array.isArray(data.lcContentReports)) delete data.lcContentReports;
  if (data.lcRepertoire!=null) validateRepertoires(data.lcRepertoire);
  if (data.lcNotebook!=null) validateNotebook(data.lcNotebook);
  if (data.lcDays!=null) data.lcDays=studyDays.clean(data.lcDays);
  // A damaged picture never blocks the rest of the backup: it is left out and the standard pieces return.
  if (Object.hasOwn(data,"lcOwnLook")) data.lcOwnLook=ownLook.clean(data.lcOwnLook);
  return data;
}
function validateLocalBackupFile(content){
  const pack=JSON.parse(content);
  if(!record(pack)||pack.app!=="Lance Certo"||!record(pack.values))throw Error("Este arquivo não é um backup compatível do LanceMate.");
  if(pack.format!==1&&pack.format!==2)throw Error("Este formato de backup exige uma versão compatível do LanceMate.");
  if(pack.format===2&&(Object.keys(pack).sort().join(",")!=="app,created,format,requires,values"||
    pack.requires!==BACKUP_ORIGIN_REQUIREMENT||typeof pack.created!=="string"||!Number.isFinite(Date.parse(pack.created))))
    throw Error("Este formato de backup exige uma versão compatível do LanceMate.");
  if(pack.format===1&&Object.hasOwn(pack,"requires"))throw Error("Este formato de backup exige uma versão compatível do LanceMate.");
  if(Object.hasOwn(pack.values,"lcStudyPersonal")&&!Object.hasOwn(pack.values,"lcStudyScope"))throw Error("STUDY_SCOPE_UNAVAILABLE");
  const provenance=backupHasDocumentOrigin(pack.values);
  if(pack.format===2&&!provenance)throw Error("O backup contém dados inválidos.");
  // One damaged game does not take the rest of the file with it: it stays out, and the person is told how many.
  let left=0,first,games=null;
  if(Array.isArray(pack.values.lch)){
    games=pack.values.lch.filter(game=>{try{validateBackupValues({lch:[game]});return true;}catch(error){first??=error;left++;return false;}});
    if(left&&!games.length)throw first;
  }
  // Reuse the approved data validator; the original format is retained for communication. Each game was already looked at.
  const values=validateBackupValues(games?{...pack.values,lch:[]}:pack.values);
  if(games)values.lch=games;
  return {values,format:pack.format,provenance,left};
}
/* The device as it was before a backup takes its place, in the shape of the recovery of the sync: undoSyncDay brings it back, and undoes that too. */
async function beforeBackup(data) {
  await playerStudy.ensure().catch(()=>{});
  const copy=value=>JSON.parse(JSON.stringify(value)), row=playerStudy.row()?.value, {entries}=await savedHistory({includeAnalysis:true});
  const coming=new Map((data.lch??[]).map(game=>[AccountMerge.gameId(game),game])), here=new Map(entries.map(({game})=>[AccountMerge.gameId(game),game]));
  const changed={}, removed=[];
  for (const [id,game] of here) if (!coming.has(id)) removed.push(game);else if (JSON.stringify(game)!==JSON.stringify(coming.get(id))) changed[id]=game;
  return {kind:"backup",day:new Date().toDateString(),at:Date.now(),values:Object.fromEntries(DATA_KEYS.filter(key=>key!=="lch").map(key=>[key,readSaved(key,null)])),
    study:row?copy({curriculum:row.curriculum,plan:row.plan}):null,games:{added:[...coming.keys()].filter(id=>!here.has(id)),removed,changed}};
}
async function restoreData(data, revision, authority=playerStudy.capture()) {
  if(Object.hasOwn(data,"lcStudyPersonal")&&!Object.hasOwn(data,"lcStudyScope"))throw Error("STUDY_SCOPE_UNAVAILABLE");
  if(Object.hasOwn(data,"lcStudyPersonal"))data={...data};
  const recovery=await beforeBackup(data);
  const scoped=Object.hasOwn(data,"lcStudyScope")?playerStudy.prepareBackupRestore(data.lcStudyScope,authority,data.lcStudyPersonal??null,data):null;
  return applySavedValues(Object.fromEntries(DATA_KEYS.filter(key=>
    !["lcRepertoire","lcNotebook","lcOwnLook","lcEnglish","lcCourse","lcContentReports","lcDays"].includes(key)||Object.hasOwnProperty.call(data,key))
    .map(key=>[key,data[key]])),revision,recovery,scoped);
}
function applySavedValues(data,revision,recovery,scoped=null) { return withUpdateFileOperation(()=>applySavedValuesBody(data,revision,recovery,scoped)); }
async function applySavedValuesBody(data, revision, recovery, scoped) {
  const english=Object.hasOwn(data,"lcEnglish");
  if(english)appShell.freeze();
  try {await writeSavedValues(data,revision,recovery,scoped);}
  finally {if(english)appShell.reload();}
  studyDays.adopt(); // a copy from before the days were kept still brings those of each course
}
async function writeSavedValues(data, revision, recovery, scoped) {
  const store=await requireSavedHistory();
  const keys=DATA_KEYS.filter(key=>key!=="lch"&&Object.hasOwnProperty.call(data,key));
  const games=Object.hasOwnProperty.call(data,"lch")?data.lch??[]:undefined;
  const after=Object.fromEntries(keys.map(key=>[key,data[key]==null?null:JSON.stringify(data[key])]));
  if(scoped){
    if(!playerStudy.personalCurrent(scoped.token))throw new Error("STUDY_SCOPE_UNAVAILABLE");
    // Scoped state is committed atomically by historyStore.replace, not the legacy journal.
  }
  if (recovery!==undefined) after[SYNC_RECOVERY]=null;
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte=>byte.toString(16).padStart(2,"0")).join("");
  const previousMarker=restoreMarker();
  await bigSaved.settled();
  const before=Object.fromEntries(Object.keys(after).map(key=>[key,bigSaved.get(key)]));
  let prepared=false;
  try {
    const expected=revision??await store.revision();
    const [small,big]=bigSaved.split(after);
      await store.prepareRestore(expected,{id,before:bigSaved.split(before)[0],after:small,previousMarker});
    prepared=true;
    await store.replace(games,expected,{id,applyStudy:scoped?state=>playerStudy.applyBackupRestore(scoped,state):null,applyBig:state=>bigSaved.apply(state,big),applySettings:(values, marker, workingMarker)=>{
      if ((scoped&&!playerStudy.personalCurrent(scoped.token)) || restoreMarker()!==previousMarker ||
          Object.entries(before).some(([key,value])=>bigSaved.get(key)!==value)) {
        throw new DOMException("Settings changed during restore", "InvalidStateError");
      }
      return applyRestoreSettings(values,marker,workingMarker);
    }},recovery);
    await bigSaved.again();
    if(scoped){playerStudy.notify(scoped.auth.scope.key);await playerStudy.ensure();}
  } catch (error) {
    if (prepared) await store.recoverRestore(restoreMarker,applyRestoreSettings,id);
    if (error.name==="InvalidStateError") throw shownError("O histórico mudou em outra sessão. Tente novamente.");
    throw error;
  }
}

function restoreMarker() {
  return localStorage.getItem(RESTORE_MARKER);
}

function applyRestoreSettings(values, marker, workingMarker) {
  const changes=Object.entries(values).filter(([key,value])=>!bigSaved.home(key)&&localStorage.getItem(key)!==value);
  if (!changes.length&&restoreMarker()===marker) return false;
  if(typeof playerIdentity!=="undefined")playerIdentity.boundary();
  localStorage.setItem(RESTORE_MARKER,workingMarker);
  // Free the replaced space first. IndexedDB already has the recovery record.
  for (const [key] of changes) localStorage.removeItem(key);
  for (const [key,value] of changes) if (value!==null) localStorage.setItem(key,value);
  if (marker===null) localStorage.removeItem(RESTORE_MARKER);
  else localStorage.setItem(RESTORE_MARKER,marker);
  return true;
}
function pgnResult(entry) {
  if (entry.r==="Brancas venceram") return "1-0";
  if (entry.r==="Pretas venceram") return "0-1";
  if (entry.r==="Abandono"&&entry.m==="bot") return historyColor(entry)==="b"?"1-0":"0-1"; // who left the game lost it
  return entry.r==="Empate"?"1/2-1/2":"*";
}
function pgnName(value,fallback) {
  return typeof value==="string" ? value.replace(/["\\\x00-\x1f]/g," ").slice(0,96) : fallback;
}
function exportPGN(entry) {
  const chess=validatedRecordMoves(entry.mv,entry.initialFen);
  const own=historyColor(entry)==="b"?1:0, bot=entry.m==="bot", labels=Array.isArray(entry.players)?[...entry.players]:["Brancas","Pretas"], result=pgnResult(entry);
  if (bot) {labels[own]=uiText("Você");labels[1-own]=botOpponent(entry);}
  const when=Number.isFinite(entry.playedAt)?new Date(entry.playedAt):null, two=value=>String(value).padStart(2,"0");
  const tags=[["Event","LanceMate"],["Date",when?when.getFullYear()+"."+two(when.getMonth()+1)+"."+two(when.getDate()):"????.??.??"],["White",pgnName(labels[0],"Brancas")],["Black",pgnName(labels[1],"Pretas")],["Result",result]];
  if (bot&&Number.isFinite(entry.bot)) tags.push([own?"WhiteElo":"BlackElo",String(entry.bot)]);
  if (entry.initialFen) tags.push(["SetUp","1"],["FEN",recordStart(entry.initialFen).fen()]);
  // What the person wrote goes in the place where it was written.
  const start=recordStart(entry.initialFen), note=at=>{const text=entry.notes?.[at];return typeof text==="string"&&text.trim()?["{"+text.replace(/\{/g,"(").replace(/\}/g,")").replace(/\s+/g," ").trim()+"}"]:[];};
  const words=note(0);
  chess.history().forEach((move,at)=>{
    const [,,,,,number]=start.fen().split(" "),white=start.turn()==="w";
    if (white||!at||note(at).length) words.push(number+(white?".":"..."));
    words.push(move,...note(at+1));start.move(move);
  });
  words.push(result);
  let body="",wide=0;
  for (const word of words.flatMap(part=>part.split(" "))) {const more=wide&&wide+word.length>78;body+=(more?"\n":wide?" ":"")+word;wide=more?word.length:wide+word.length+1;}
  exportText(tags.map(([name,value])=>"["+name+' "'+value+'"]').join("\n")+"\n\n"+body+"\n","pgn");
}
// Um arquivo com várias partidas, como as exportações do Lichess e do Chess.com, importa as legíveis;
// com uma só, o erro continua sendo lançado de imediato.
function importPGN(text,progress) {
  text=text.trimStart();
  const games=text.split(/(?=^[ \t]*\[Event\s)/m).filter(part=>/^[ \t]*\[Event\s/.test(part));
  if (games.length>1) return importPGNGames(games,progress);
  const entry=pgnEntry(text);
  return importPGNGames([text],progress,{read:()=>entry}).then(({duplicate})=>duplicate?{again:true}:undefined);
}
const pgnIdentity=entry=>JSON.stringify([entry.players,entry.playedAt??null,entry.r,entry.initialFen??null,entry.mv]);
// `color` says which side is the player and `signal` stops before anything is saved (games found by username).
async function importPGNGames(games,progress,{signal,color,read=pgnEntry}={}) {
  await historyReady;
  await loadBasicHistory();
  const known=new Map(H.filter(entry=>entry.variant==="pgn").map(entry=>[pgnIdentity(entry),entry])),entries=[],owned=[];
  let duplicate=0,invalid=0,first="";
  for (let index=0;index<games.length;index++) {
    // Cada partida custa dezenas de milissegundos no interpretador; ceder a vez mantém a tela respondendo.
    if (index%4===0) {
      progress?.(uiText("Lendo partida {done} de {total}…",{done:index+1,total:games.length}));
      await new Promise(resolve=>setTimeout(resolve));
      signal?.throwIfAborted();
    }
    let entry;
    try { entry=read(games[index].trim()); } catch (error) {
      if(!invalid++)first=uiText("Primeira que não deu para ler: partida {game}.",{game:index+1})+" "+errorText(error);
      continue;
    }
    const key=pgnIdentity(entry),side=color?.(entry),saved=known.get(key);
    if (side) entry.mine=side;
    if (saved) {
      duplicate++;
      const more={};
      if (side&&!historyColor(saved)) more.mine=side;
      // The comments of the file come in where the person wrote nothing.
      if (Object.keys(entry.notes??{}).some(at=>!saved.notes?.[at])) more.notes={...entry.notes,...saved.notes};
      if (Object.keys(more).length&&historyIds.has(saved)) owned.push([saved,more]);
      continue;
    }
    known.set(key,entry); entries.push(entry);
  }
  if (!entries.length&&!duplicate) throw new Error("O PGN não contém uma partida válida.");
  signal?.throwIfAborted();
  await Promise.all(owned.map(([saved,more])=>updateHistoryGame(saved,more)));
  // O histórico mostra primeiro o que foi inserido por último: a primeira do arquivo entra por último.
  await Promise.all(entries.reverse().map(entry=>addHistoryGame(entry)));
  return {added:entries.length,duplicate,invalid,first};
}
function pgnImportMessage(summary) {
  if (summary?.again) return uiText("Esta partida já está no histórico.");
  return summary?uiText("Partidas adicionadas: {added} · já salvas: {duplicate} · não lidas: {invalid}.",summary)+(summary.first?" "+summary.first:""):uiText("Partida adicionada ao histórico.");
}
function pgnEntry(text) {
  const fenTags=[...text.matchAll(/^\[FEN\s+"([^"\r\n]*)"\]\s*$/gm)];
  const setupTags=[...text.matchAll(/^\[SetUp\s+"([^"\r\n]*)"\]\s*$/gm)];
  const custom=setupTags[0]?.[1]==="1";
  if (fenTags.length>1||setupTags.length>1||custom!==Boolean(fenTags.length)||
      (setupTags.length&&!/^[01]$/.test(setupTags[0][1]))) throw new Error("As tags SetUp e FEN do PGN são incompatíveis.");
  const initialFen=custom?recordStart(fenTags[0][1]).fen():undefined;
  const chess=new Chess();
  pgnReader.load(chess,text);
  if (!chess.history().length) throw new Error("O PGN não contém uma partida válida.");
  if (!/^(standard|from position)?$/i.test(chess.header().Variant||"")) throw new Error("Variante de xadrez não suportada.");
  const moves=chess.history();
  if (validatedRecordMoves(moves,initialFen).fen()!==chess.fen()) throw new Error("A posição inicial do PGN é incompatível.");
  const outcome=chess.header().Result;
  const result=({"1-0":"Brancas venceram","0-1":"Pretas venceram","1/2-1/2":"Empate"})[outcome]||"Importada";
  const players=[pgnName(chess.header().White,"Brancas"),pgnName(chess.header().Black,"Pretas")];
  const date=chess.header().Date;
  const parsed=typeof date==="string"&&/^\d{4}\.\d{2}\.\d{2}$/.test(date)?date.split(".").map(Number):null;
  const known=parsed&&new Date(parsed[0],parsed[1]-1,parsed[2]);
  const occurred=known&&known.getFullYear()===parsed[0]&&known.getMonth()===parsed[1]-1&&known.getDate()===parsed[2];
  const entry={d:occurred?known.toLocaleDateString("pt-BR"):"Data não informada",
    playedAt:occurred?known.getTime():undefined,m:"2p",variant:"pgn",r:result,mv:moves,initialFen,players,fav:0};
  const notes=Object.fromEntries(Object.entries(pgnReader.annotations(text)).filter(([at])=>Number(at)<=moves.length));
  if (Object.keys(notes).length) entry.notes=notes;
  return entry;
}
function bindFileTools(panel) {
  panel.insertAdjacentHTML("beforeend",'<section class="settings-card local-data-card" aria-labelledby="localDataTitle"><h2 id="localDataTitle">'+uiText("Dados locais")+'</h2>'+
    '<div class="local-data-group" role="group" aria-labelledby="localBackupTitle"><h3 id="localBackupTitle">'+uiText("Backup")+'</h3><p id="localBackupLead">'+uiText("Um arquivo só, com o xadrez e o inglês. Guarde antes de trocar de aparelho.")+'</p><details id="localBackupGuidance"><summary>'+uiText("O que saber sobre o backup")+'</summary><p>'+uiText("No Android, o backup automático está desativado. Sem uma cópia, os dados locais podem ficar inacessíveis.")+' <span id="localBackupAnalyses">'+uiText("As análises das partidas não entram no arquivo; analise de novo depois de restaurar.")+'</span></p><p>'+uiText("Guarde o arquivo em um destino confiável, fora deste aparelho. Ele pode conter dados pessoais.")+'</p><p>'+uiText("Dados locais compatíveis podem ser recuperados offline, sem conta. Estudos vinculados ao proprietário exigem a identidade e a instalação originais. Restaurar um backup substitui os dados locais abrangidos por ele.")+'</p><p id="backupVersionGuidance">'+uiText("Antes de voltar a uma versão antiga do app, guarde uma cópia fora do aparelho: ela pode não entender todos os seus estudos.")+'</p></details>'+
    appRows([["backupExport","Exportar backup","upload"],["backupOpen","Restaurar backup","download"]])+'<p id="fileStatus" class="local-data-status" role="status"></p></div>'+
    '<div class="local-data-group" data-only="chess" role="group" aria-labelledby="localPGNTitle"><h3 id="localPGNTitle">'+uiText("Arquivo de partida")+'</h3><p>'+uiText("Importe um arquivo PGN com uma ou várias partidas, sem substituir as existentes.")+'</p>'+
    appRows([["pgnOpen","Importar PGN","board"]])+'<p id="pgnFileStatus" class="local-data-status" role="status"></p></div><input id="localImport" type="file" hidden></section>');
  panel.insertAdjacentHTML("beforeend",'<section class="settings-card" id="syncRecoveryCard" hidden><h2>'+uiText("Recuperação local")+'</h2><p class="local-data-description">'+uiText("Volta este aparelho a como estava antes de se juntar com os outros.")+'</p>'+
      '<button type="button" class="settings-action" id="syncUndo">'+uiText("Recuperar dados de antes da sincronização")+'</button><p id="syncUndoStatus" role="status"></p></section>');
  bindPortableStudyReader(panel);
  const recoveryCard=$("#syncRecoveryCard");
  syncRecovery().then(value=>{
    if (value?.kind==="backup") {recoveryCard.querySelector("p").textContent=uiText("Volta este aparelho a como estava antes de restaurar o backup.");$("#syncUndo").textContent=uiText("Desfazer a restauração do backup");}
    recoveryCard.hidden=!value;
  }).catch(()=>{});
  $("#syncUndo").onclick=()=>void askSyncUndo(text=>{const status=$("#syncUndoStatus");if (status) status.textContent=text;});
  if (window.LanceFiles?.openUpdates) {
    panel.insertAdjacentHTML("beforeend",'<section class="settings-card"><h2>'+uiText("Atualizações")+'</h2><p class="local-data-description">'+uiText("O app procura atualizações sozinho quando você abre.")+'</p><button type="button" class="settings-action" id="androidUpdates">'+uiText("Verificar atualizações")+'</button><p id="androidUpdateStatus" class="local-data-status" role="status"></p></section>');
    $("#androidUpdates").onclick=()=>window.LanceFiles.openUpdates();
    window.LanceFiles.requestUpdateStatus?.();
  }
  if (window.LanceDesktopUpdates) {
    panel.insertAdjacentHTML("beforeend",'<section class="settings-card"><h2>'+uiText("Versão para computador")+'</h2><p class="local-data-description" id="desktopVersion"></p><button type="button" class="settings-action" id="desktopUpdates">'+uiText("Verificar atualizações")+'</button><p id="desktopUpdateStatus" class="local-data-status" role="status"></p></section>');
    const button=$("#desktopUpdates"), status=$("#desktopUpdateStatus");
    window.LanceDesktopUpdates.version().then(version=>{
      const label=$("#desktopVersion");
      if (label) label.textContent=uiText("Versão instalada {version}. A consulta ao GitHub só acontece quando você tocar no botão.",{version});
    }).catch(()=>{});
    button.onclick=async()=>{
      button.disabled=true;status.textContent=uiText("Verificando no GitHub…");
      const reply=await window.LanceDesktopUpdates.check(uiLanguage).catch(()=>({state:"unavailable"}));
      button.disabled=false;
      status.textContent=reply.state==="current"?uiText("Você já tem a versão mais recente."):
        reply.state==="available"?uiText("Versão {version} disponível na página de versões do GitHub.",{version:reply.version}):
        uiText("Não foi possível consultar a atualização. Tente novamente com conexão.");
    };
  }
  const input=$("#localImport"), backupStatus=$("#fileStatus"), pgnStatus=$("#pgnFileStatus");
  let format,busy=false;
  const controls=["#backupExport","#backupOpen","#pgnOpen"].map(id=>panel.querySelector(id));
  const setBusy=value=>{busy=value;controls.forEach(button=>button.disabled=value);};
  const scope=()=>({authority:playerStudy.capture(),marker:restoreMarker()});
  const current=s=>panel.isConnected&&tab==="config"&&restoreMarker()===s.marker&&playerIdentity.deviceCurrent(s.authority);
  const show=(status,s,text)=>{if(current(s)&&status.isConnected)status.textContent=uiText(text);};
  const failure=error=>error.message==="PORTABLE_STUDY_ORIGIN"?"Este backup está danificado. Nenhum dado foi restaurado.":error.message==="STUDY_SCOPE_UNAVAILABLE"?"Dados de estudo indisponíveis para esta identidade ou backup incompatível.":errorKey(error);
  const choose=value=>{if(busy)return;format=value;input.value="";input.accept=value==="json"?".json,.gz,application/json,application/gzip":".pgn,application/x-chess-pgn,text/plain";input.click();};
  $("#backupOpen").onclick=()=>choose("json");
  $("#pgnOpen").onclick=()=>choose("pgn");
  $("#backupExport").onclick=async()=>{
    if(busy)return;
    const s=scope();setBusy(true);show(backupStatus,s,"Preparando backup…");
    try {await exportBackup();show(backupStatus,s,window.LanceFiles?"Escolha onde salvar o backup.":"Backup gerado.");}
    catch(error){show(backupStatus,s,failure(error));}
    finally{setBusy(false);}
  };
  input.onchange=()=>withUpdateFileOperation(async()=>{
    const file=input.files?.[0],type=format;
    if(!file||busy)return;
    const s=scope(),status=type==="pgn"?pgnStatus:backupStatus;
    setBusy(true);show(status,s,"Lendo arquivo…");
    try{
      if(type==="pgn"){
        if(file.size>FILE_LIMIT)throw shownError("Escolha um arquivo de até 4 MiB.");
        const text=await file.text();if(!current(s))return;
        show(status,s,pgnImportMessage(await importPGN(text,message=>show(status,s,message))));return;
      }
      const fileBackup=validateLocalBackupFile(await readBackupFile(file)),backup=fileBackup.values;if(!current(s))return;
      if(Object.hasOwn(backup,"lcStudyScope"))playerStudy.prepareBackupRestore(backup.lcStudyScope,s.authority,backup.lcStudyPersonal??null);
      const revision=await (await requireSavedHistory()).revision();if(!current(s))return;
      const dialog=document.createElement("dialog");
      dialog.id="localRestoreDialog";dialog.className="local-restore-dialog";
      dialog.setAttribute("aria-labelledby","localRestoreTitle");dialog.setAttribute("aria-describedby","localRestoreDescription");
      dialog.innerHTML='<h2 id="localRestoreTitle">'+uiText("Restaurar backup?")+'</h2><p id="localRestoreDescription">'+uiText("Substituir os dados locais por este backup? O histórico, o progresso e as preferências atuais serão substituídos.")+'</p>'+
        (fileBackup.left?'<p id="backupLeft">'+uiText(fileBackup.left===1?"1 partida deste arquivo está danificada e fica de fora.":"{count} partidas deste arquivo estão danificadas e ficam de fora.",{count:fileBackup.left})+'</p>':"")+
        '<p>'+uiText(accountSync.on()?"Dá para voltar atrás por 7 dias, em Recuperação local. Sua conta está ligada: o que está nela se junta de novo.":"Dá para voltar atrás depois, em Recuperação local.")+'</p>'+(fileBackup.provenance?'<p id="backupVersionNotice">'+uiText(fileBackup.format===1?"Este backup é de uma versão mais antiga. Depois de restaurar, exporte um novo.":"Este backup só abre nesta versão do app ou em uma mais nova.")+'</p>':"")+
        '<form method="dialog" class="local-restore-actions"><button value="cancel" autofocus>'+uiText("Cancelar")+'</button><button value="restore" class="local-restore-confirm">'+uiText("Restaurar")+'</button></form>';
      document.body.append(dialog);
      const confirmed=await new Promise(resolve=>{dialog.onclose=()=>resolve(dialog.returnValue==="restore");dialog.showModal();});
      dialog.remove();
      if(!current(s))return;
      if(!confirmed){show(status,s,"Operação cancelada.");return;}
      show(status,s,"Restaurando backup…");
      await restoreData(backup,revision,s.authority);accountPeople.opened();
    }catch(error){show(status,s,failure(error));}
    finally{setBusy(false);if(current(s)&&type==="json")panel.querySelector("#backupOpen")?.focus({preventScroll:true});}
  });
}


// ID01-P2 — one selected document, no operational backup/restore semantics.
function portableStudyCanonical(value){
  if(Array.isArray(value))return "["+value.map(portableStudyCanonical).join(",")+"]";
  if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+portableStudyCanonical(value[k])).join(",")+"}";
  return JSON.stringify(value);
}
// ID01-P4/B1: typed documentary provenance; never an operational owner.
function validateDocumentOrigin(origin,kind){
  const fail=()=>{throw Error("PORTABLE_STUDY_ORIGIN");};
  const exact=(x,keys)=>record(x)&&!Array.isArray(x)&&Object.keys(x).sort().join(",")===keys;
  const ref=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
  const time=x=>Number.isSafeInteger(x)&&x>0;
  const step=x=>exact(x,"copiedAt,localRevision,source")&&time(x.copiedAt)&&time(x.localRevision);
  if(!["notebook","repertoire"].includes(kind)||!exact(origin,"ancestors,copiedAt,kind,localRevision,schema,source")||
     origin.schema!==1||origin.kind!=="document-copy"||!Array.isArray(origin.ancestors)||origin.ancestors.length>15)fail();
  const lineage=[...origin.ancestors,{source:origin.source,copiedAt:origin.copiedAt,localRevision:origin.localRevision}],refs=new Set(),digests=new Set();
  let credit,attribution;
  for(const [i,hop] of lineage.entries()){
    if(!step(hop))fail();
    const s=hop.source;
    if(!exact(s,"attribution,authorRef,credit,digest,originalDates,ref,revision,schema,sourceAttribution,sourceRevision")||
       s.schema!=="LanceMate.portable-authorship/"+(i===0?2:3)||!ref(s.ref)||refs.has(s.ref)||
       !time(s.revision)||(i===0&&s.revision!==1)||typeof s.digest!=="string"||!/^[a-f0-9]{64}$/.test(s.digest)||digests.has(s.digest)||
       s.sourceAttribution!=="unknown"||!exact(s.originalDates,"resolvedAt,updatedAt"))fail();
    if(s.attribution==="unknown"){
      if(s.authorRef!==null||s.credit!==null)fail();
    }else if(s.attribution==="declared"){
      if(!ref(s.authorRef)||s.authorRef===s.ref||typeof s.credit!=="string"||!s.credit||s.credit.length>128||s.credit.trim()!==s.credit)fail();
    }else fail();
    if(i===0){credit=s.credit;attribution=s.attribution;}else if(s.credit!==credit||s.attribution!==attribution)fail();
    const d=s.originalDates;
    if(kind==="notebook"){
      if(!time(d.updatedAt)||s.sourceRevision!==d.updatedAt||(d.resolvedAt!==null&&(!time(d.resolvedAt)||d.resolvedAt>d.updatedAt)))fail();
    }else if(s.sourceRevision!==null||d.updatedAt!==null||d.resolvedAt!==null)fail();
    refs.add(s.ref);digests.add(s.digest);
  }
  return origin;
}
function revisedDocumentOrigin(item,kind){
  if(!Object.hasOwn(item,"documentOrigin"))return {};
  const origin=structuredClone(validateDocumentOrigin(item.documentOrigin,kind));
  if(!Number.isSafeInteger(origin.localRevision+1))throw Error("PORTABLE_STUDY_ORIGIN");
  origin.localRevision++;
  return {documentOrigin:origin};
}
function portableStudyBody(kind,item){
  const fail=()=>{throw Error("PORTABLE_STUDY_FORMAT");};
  const exact=(x,required,optional=[])=>record(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
  if(kind==="notebook"){
    if(!exact(item,["id","title","note","question","fen","updatedAt"],["resolvedAt"]))fail();
    validateNotebook([item]);
    return {title:item.title,note:item.note,question:item.question,fen:item.fen,updatedAt:item.updatedAt,resolvedAt:item.resolvedAt??null};
  }
  if(kind!=="repertoire"||!exact(item,["id","title","color","lines"])||!Array.isArray(item.lines)||!item.lines.every(l=>exact(l,["id","title","moves"])))fail();
  validateRepertoires([item]);
  return {title:item.title,color:item.color,initialFen:new Chess().fen(),lines:item.lines.map(l=>({title:l.title,moves:[...l.moves]}))};
}
function portableStudyDocumentBody(kind,item){
  if(!Object.hasOwn(item,"documentOrigin"))return portableStudyBody(kind,item);
  const {documentOrigin,...body}=item;
  validateDocumentOrigin(documentOrigin,kind);
  return portableStudyBody(kind,body);
}
const portableStudyRef=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
async function portableStudyEnvelope(kind,body,label){
  if(typeof label!=="string"||label.length>128)throw Error("PORTABLE_STUDY_FORMAT");
  const authorRef=label?portableStudyRef():null;
  const data={schema:"LanceMate.portable-authorship/2",purpose:"document-only",authors:label?[{ref:authorRef,label}]:[],records:[{ref:portableStudyRef(),revision:1,kind,sourceRevision:kind==="notebook"?body.updatedAt:null,sourceAttribution:"unknown",attribution:label?"declared":"unknown",authorRef,predecessor:null,body}]};
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(portableStudyCanonical(data)))),b=>b.toString(16).padStart(2,"0")).join("");
  const json=JSON.stringify({...data,manifest:{algorithm:"SHA-256",count:1,digest}},null,2);
  if(new TextEncoder().encode(json).length>FILE_LIMIT)throw Error("PORTABLE_STUDY_FORMAT");
  return json;
}
async function portableStudyEnvelopeV3(kind,body,origin){
  validateDocumentOrigin(origin,kind);
  const label=origin.source.credit,authorRef=label?portableStudyRef():null;
  const prior=new Set([...origin.ancestors.map(h=>h.source.ref),origin.source.ref]);
  let ref=portableStudyRef();
  while(prior.has(ref)||ref===authorRef)ref=portableStudyRef();
  const data={schema:"LanceMate.portable-authorship/3",purpose:"document-only",authors:label?[{ref:authorRef,label}]:[],records:[{ref,revision:origin.localRevision,kind,sourceRevision:kind==="notebook"?body.updatedAt:null,sourceAttribution:"unknown",attribution:origin.source.attribution,authorRef,predecessor:null,body,documentOrigin:structuredClone(origin)}]};
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(portableStudyCanonical(data)))),b=>b.toString(16).padStart(2,"0")).join("");
  const json=JSON.stringify({...data,manifest:{algorithm:"SHA-256",count:1,digest}},null,2);
  if(new TextEncoder().encode(json).length>FILE_LIMIT)throw Error("PORTABLE_STUDY_FORMAT");
  // Use the same reader before producing the new envelope.
  await validatePortableStudyFile(new Blob([json]));
  return json;
}
function portableStudyContext(kind,token){
  return tab==="aprender"&&learnSection===kind&&!studio&&playerStudy.personalCurrent(token)&&playerStudy.available();
}
async function portableStudyCheck(kind,token,selected){
  const items=readSaved(kind==="notebook"?NOTEBOOK_KEY:REPERTOIRE_KEY,[]);
  if(!portableStudyContext(kind,token)||!Array.isArray(items))throw Error("STUDY_SCOPE_UNAVAILABLE");
  const matches=items.filter(x=>x?.id===selected.id);
  if(matches.length!==1||portableStudyCanonical(matches[0])!==portableStudyCanonical(selected))throw Error("STUDY_SCOPE_UNAVAILABLE");
  return portableStudyDocumentBody(kind,matches[0]);
}
function portableStudyFeedback(anchor,message){
  if(!anchor?.isConnected)return;
  const parent=anchor.closest(".action-grid")??anchor;
  let status=parent.nextElementSibling;
  if(!status?.matches("[data-portable-status]")){
    status=document.createElement("p");status.dataset.portableStatus="";status.setAttribute("role","status");parent.after(status);
  }
  status.textContent=uiText(message);
}
// ID01-P3 — shared human-readable, non-interactive document presentation.
function portableStudyView(kind,body,label="",exporting=false,origin=null){
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  const article=el("article",undefined,"portable-document");
  const heading=el("header",undefined,"portable-document-heading");
  const title=el("h2",body.title);title.id=exporting?"portableStudyTitle":"portableReaderTitle";
  heading.append(el("div",uiText(kind==="notebook"?"Caderno de estudos":"Meu repertório"),"eyebrow"),title,
    el("p",uiText(exporting?"Prévia de exportação":"Consulta de estudo · Somente leitura"),"portable-document-subtitle"));
  article.append(heading);
  const content=el("div",undefined,"portable-document-content"),details=el("div",undefined,"portable-document-details");
  const technical=el("details",undefined,"portable-document-technical");
  technical.append(el("summary",uiText("Detalhes do documento")));
  const metadata=el("div",undefined,"portable-document-metadata");technical.append(metadata);
  const field=(name,value,parent=details,cls="")=>{const section=el("section",undefined,cls);section.append(el("h4",uiText(name)),el("p",value,cls.includes("portable-document-prose")&&value.length>=160?"portable-document-long":""));parent.append(section);return section;};
  if(kind==="notebook"){
    const figure=el("figure",undefined,"portable-document-position"),board=notebookMiniature(body);
    board.classList.add("portable-document-board");figure.append(board,el("figcaption",uiText("Posição registrada")));
    content.append(figure);
    field("Anotação",body.note||uiText("Sem anotação."),details,"portable-document-prose");
    const question=field("Dúvida do estudo",body.question||uiText("Sem dúvida registrada."),details,"portable-document-prose portable-document-question");
    if(body.question){const state=el("p",uiText(body.resolvedAt?"Dúvida resolvida":"Dúvida aberta"),"portable-document-question-state");if(body.resolvedAt)state.dataset.resolved="true";question.append(state);}
    field("Posição FEN",body.fen,metadata,"portable-document-fen");
    const dateField=(name,n)=>{
      const d=new Date(n),section=el("section"),line=el("p");
      if(Number.isFinite(d.getTime())){
        const stamp=el("time",new Intl.DateTimeFormat(uiLanguage,{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",fractionalSecondDigits:3,timeZone:"UTC"}).format(d)+" UTC");
        stamp.dateTime=d.toISOString();line.append(stamp,el("span",d.toISOString(),"portable-document-exact"));
      }else line.textContent=String(n);
      section.append(el("h4",uiText(name)),line);metadata.append(section);
    };
    dateField("Última atualização",body.updatedAt);
    if(body.resolvedAt!==null)dateField("Data da resolução",body.resolvedAt);
  }else{
    details.append(el("p",uiText("Cor do repertório")+": "+uiText(body.color==="w"?"Brancas":"Pretas"),"portable-document-side"));
    field("Posição inicial (FEN)",body.initialFen,metadata,"portable-document-fen");
    if(!body.lines.length)details.append(el("p",uiText("Nenhuma linha registrada.")));
    for(const [i,line] of body.lines.entries()){
      const section=el("section",undefined,"portable-document-line");
      section.append(el("div",uiText(i===0?"Linha principal":"Variante")+(i===0?"":" "+i),"eyebrow"),el("h4",line.title));
      // SAN is preserved literally; numbering is presentation only.
      section.append(el("p",line.moves.map((san,j)=>(j%2===0?(j/2+1)+". ":"")+san).join(" "),"portable-document-moves"));
      details.append(section);
    }
  }
  content.append(details);article.append(content);
  const attribution=el("section",undefined,"portable-document-attribution");
  attribution.append(el("h4",uiText("Autoria")),el("p",uiText("Autoria original desconhecida.")));
  const credit=el("p");credit.dataset.portableCredit="";attribution.append(credit);article.append(attribution,technical);
  if(origin){
    validateDocumentOrigin(origin,kind);
    attribution.append(el("p",uiText("Cópia documental · crédito de origem preservado")));
    field("Revisão local da cópia",String(origin.localRevision),metadata);
    const levels=[...origin.ancestors,{source:origin.source,copiedAt:origin.copiedAt,localRevision:origin.localRevision}];
    for(const [i,hop] of levels.entries()){
      const section=el("section",undefined,"portable-document-origin");
      section.append(el("h4",uiText("Origem documental")+" "+(i+1)));
      field("Formato de origem",hop.source.schema,section);
      field("Referência documental",hop.source.ref,section);
      field("Digest de origem",hop.source.digest,section);
      field("Revisão do documento de origem",String(hop.source.revision),section);
      field("Revisão local da cópia",String(hop.localRevision),section);
      const date=n=>n===null?uiText("Não registrado"):Number.isFinite(new Date(n).getTime())?new Date(n).toISOString():String(n);
      field("Data da cópia",date(hop.copiedAt),section);
      if(kind==="notebook"){
        field("Atualização original",date(hop.source.originalDates.updatedAt),section);
        field("Resolução original",date(hop.source.originalDates.resolvedAt),section);
      }
      metadata.append(section);
    }
  }
  portableStudyCredit(article,label);
  return article;
}
function portableStudyCredit(article,label){
  const credit=article.querySelector("[data-portable-credit]");
  credit.textContent=label?uiText("Crédito declarado, não verificado:")+" "+label:uiText("Sem crédito declarado.");
}
async function openPortableStudy(kind,item,opener){
  if(!opener?.isConnected||document.querySelector("dialog[open]"))return;
  const token=playerStudy.capture(),selected=structuredClone(item);
  let body;
  try{body=await portableStudyCheck(kind,token,selected);}
  catch(_){portableStudyFeedback(opener,"Não foi possível exportar este estudo. Confira o conteúdo e reabra a seleção.");return;}
  if(!opener.isConnected||!portableStudyContext(kind,token)||document.querySelector("dialog[open]"))return;
  const dialog=document.createElement("dialog");dialog.className="notebook-dialog portable-study-dialog";dialog.lang=uiLanguage;dialog.setAttribute("aria-labelledby","portableStudyTitle");
  dialog.innerHTML='<form class="study-tools"><div class="portable-scroll" tabindex="0" role="region" aria-label="'+uiText("Conteúdo selecionado")+'"><div id="portableStudyPreview"></div><section class="portable-export-credit"><label for="portableStudyAuthor">'+uiText("Crédito de autoria declarado (opcional)")+'</label><input id="portableStudyAuthor" maxlength="128" autocomplete="off"><p>'+uiText("Um crédito declarado na cópia não altera a autoria ou a propriedade do estudo original.")+'</p></section><div class="portable-document-notice"><p>'+uiText("Confira o conteúdo selecionado. O arquivo pode conter dados pessoais. Guarde-o em um destino confiável.")+'</p><p>'+uiText("Arquivo documental JSON, não é um backup restaurável.")+'</p></div></div><footer class="portable-actions"><p id="portableStudyStatus" role="status"></p><div class="action-grid"><button type="button" data-portable-cancel autofocus>'+uiText("Cancelar")+'</button><button type="submit" class="primary">'+uiText("Exportar arquivo")+'</button></div></footer></form>';
  const origin=selected.documentOrigin??null;
  const view=portableStudyView(kind,body,origin?.source.credit??"",true,origin);
  dialog.querySelector("#portableStudyPreview").append(view);
  if(origin){
    // A received credit is not editable in a reexport; preserve unknown too.
    dialog.querySelector(".portable-export-credit").replaceChildren(document.createTextNode(uiText("A proveniência e o crédito recebidos serão preservados no formato documental /3.")));
  }else dialog.querySelector("#portableStudyAuthor").oninput=event=>portableStudyCredit(view,event.target.value.trim());
  const form=dialog.querySelector("form"),status=dialog.querySelector("#portableStudyStatus");
  let busy=false;
  dialog.querySelector("[data-portable-cancel]").onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>{dialog.remove();if(opener.isConnected&&portableStudyContext(kind,token))opener.focus({preventScroll:true});});
  form.onsubmit=async event=>{
    event.preventDefault();if(busy)return;busy=true;form.querySelector('[type="submit"]').disabled=true;
    try{
      await withUpdateFileOperation(async()=>{
        const verified=await portableStudyCheck(kind,token,selected);
        const json=origin?await portableStudyEnvelopeV3(kind,verified,origin):await portableStudyEnvelope(kind,verified,dialog.querySelector("#portableStudyAuthor").value.trim());
        await portableStudyCheck(kind,token,selected);
        if(!dialog.open||!dialog.isConnected||!opener.isConnected||!portableStudyContext(kind,token))throw Error("STUDY_SCOPE_UNAVAILABLE");
        if(window.LanceFiles){
          if(typeof LanceFiles.saveStudyDocument!=="function")throw Error("PORTABLE_NATIVE_UNAVAILABLE");
          LanceFiles.saveStudyDocument(json);
        }else downloadFile(new Blob([json],{type:"application/json"}),"LanceMate_Estudo.json");
        dialog.close();
        portableStudyFeedback(opener,window.LanceFiles?"Escolha onde salvar o estudo.":"Arquivo documental gerado.");
      });
    }catch(error){if(dialog.open)status.textContent=uiText(error.message==="PORTABLE_NATIVE_UNAVAILABLE"?"Esta versão Android ainda não oferece exportação documental.":"Não foi possível exportar este estudo. Confira o conteúdo e reabra a seleção.");}
    finally{busy=false;if(dialog.open)form.querySelector('[type="submit"]').disabled=false;}
  };
  document.body.append(dialog);playerStudy.bindPersonalDialog(dialog,token);dialog.showModal();
}


// Validate the approved /2 envelope without importing or assigning ownership.
async function validatePortableStudyFile(file){
  const fail=()=>{throw Error("PORTABLE_STUDY_FORMAT");};
  const exact=(x,keys)=>record(x)&&!Array.isArray(x)&&Object.keys(x).sort().join(",")===keys;
  const ref=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
  if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>FILE_LIMIT)throw Error("PORTABLE_STUDY_SIZE");
  const bytes=await file.arrayBuffer();
  if(bytes.byteLength!==file.size||bytes.byteLength>FILE_LIMIT)throw Error("PORTABLE_STUDY_SIZE");
  const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(!exact(data,"authors,manifest,purpose,records,schema")||!["LanceMate.portable-authorship/2","LanceMate.portable-authorship/3"].includes(data.schema)||data.purpose!=="document-only"||
     !Array.isArray(data.authors)||!Array.isArray(data.records)||data.records.length!==1)fail();
  const r=data.records[0],m=data.manifest,v3=data.schema==="LanceMate.portable-authorship/3";
  if(!exact(r,v3?"attribution,authorRef,body,documentOrigin,kind,predecessor,ref,revision,sourceAttribution,sourceRevision":"attribution,authorRef,body,kind,predecessor,ref,revision,sourceAttribution,sourceRevision")||
     !ref(r.ref)||(!v3&&r.revision!==1)||r.predecessor!==null||r.sourceAttribution!=="unknown"||
     !exact(m,"algorithm,count,digest")||m.algorithm!=="SHA-256"||m.count!==1||typeof m.digest!=="string"||!/^[a-f0-9]{64}$/.test(m.digest))fail();
  let label="";
  if(r.attribution==="unknown"){
    if(r.authorRef!==null||data.authors.length!==0)fail();
  }else if(r.attribution==="declared"){
    if(data.authors.length!==1||!ref(r.authorRef)||r.authorRef===r.ref)fail();
    const a=data.authors[0];
    if(!exact(a,"label,ref")||a.ref!==r.authorRef||typeof a.label!=="string"||!a.label||a.label.length>128||a.label.trim()!==a.label)fail();
    label=a.label;
  }else fail();
  if(v3){
    const o=validateDocumentOrigin(r.documentOrigin,r.kind);
    const prior=[...o.ancestors.map(h=>h.source.ref),o.source.ref];
    if(r.revision!==o.localRevision||r.attribution!==o.source.attribution||label!==(o.source.credit??"")||prior.includes(r.ref))fail();
  }
  const b=r.body;
  if(r.kind==="notebook"){
    if(!exact(b,"fen,note,question,resolvedAt,title,updatedAt")||r.sourceRevision!==b.updatedAt)fail();
    const candidate={id:"0".repeat(32),title:b.title,note:b.note,question:b.question,fen:b.fen,updatedAt:b.updatedAt};
    if(b.resolvedAt!==null)candidate.resolvedAt=b.resolvedAt;
    validateNotebook([candidate]);
  }else if(r.kind==="repertoire"){
    if(!exact(b,"color,initialFen,lines,title")||r.sourceRevision!==null||b.initialFen!==new Chess().fen()||
       !Array.isArray(b.lines)||b.lines.length>REPERTOIRE_LIMIT||
       !b.lines.every(l=>exact(l,"moves,title")))fail();
    validateRepertoires([{id:"rep-"+"0".repeat(24),title:b.title,color:b.color,lines:b.lines.map((l,i)=>({id:"rep-"+(i+1).toString(16).padStart(24,"0"),title:l.title,moves:l.moves}))}]);
  }else fail();
  const unsigned={schema:data.schema,purpose:data.purpose,authors:data.authors,records:data.records};
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(portableStudyCanonical(unsigned)))),b=>b.toString(16).padStart(2,"0")).join("");
  if(digest!==m.digest)throw Error("PORTABLE_STUDY_INTEGRITY");
  // What a kept copy says of where it came from: the file itself, and the copies before it.
  const source={schema:data.schema,ref:r.ref,revision:r.revision,digest,attribution:r.attribution,authorRef:r.authorRef,credit:label||null,sourceAttribution:r.sourceAttribution,sourceRevision:r.sourceRevision,
    originalDates:r.kind==="notebook"?{updatedAt:b.updatedAt,resolvedAt:b.resolvedAt}:{updatedAt:null,resolvedAt:null}};
  const ancestors=v3?[...r.documentOrigin.ancestors,{source:r.documentOrigin.source,copiedAt:r.documentOrigin.copiedAt,localRevision:r.documentOrigin.localRevision}]:[];
  return {kind:r.kind,body:b,label,source,ancestors,...(v3?{origin:r.documentOrigin}:{})};
}
/* Keeps a received study as the person's own copy. The credit goes with it, and the same file never enters twice. */
async function keepPortableStudy({kind,body,source,ancestors},authority){
  const documentOrigin=validateDocumentOrigin({schema:1,kind:"document-copy",source,copiedAt:Date.now(),localRevision:1,ancestors},kind);
  const same=item=>item.documentOrigin?.source.digest===source.digest;
  if(kind==="notebook"){
    const items=notebookItems();
    if(items.some(same))return "Este estudo já está no seu caderno.";
    const item={id:portableStudyRef(),title:body.title,note:body.note,question:body.question,fen:body.fen,updatedAt:body.updatedAt,...(body.resolvedAt===null?{}:{resolvedAt:body.resolvedAt}),documentOrigin};
    await saveNotebookItems(validateNotebook([item,...items]),authority);
    notebookFilter="all";
    return "";
  }
  const groups=repertoireItems(),known=groups.find(same);
  if(known){repertoireGroup=known.id;return "Este estudo já está no seu repertório.";}
  if(groups.length>=REPERTOIRE_LIMIT)throw Error("Você já tem 30 repertórios.");
  const group={id:repertoireId(),title:body.title,color:body.color,lines:body.lines.map(line=>({id:repertoireId(),title:line.title,moves:[...line.moves]})),documentOrigin};
  await storeRepertoires([...groups,group],authority);
  repertoireGroup=group.id;repertoireEdit=null;
  return "";
}
function bindPortableStudyReader(panel){
  const group=document.createElement("section");group.className="settings-card";
  group.setAttribute("aria-labelledby","portableReaderHeading");
  group.dataset.only="chess";
  group.innerHTML='<h2 id="portableReaderHeading">'+uiText("Documento de estudo")+'</h2><p>'+uiText("Abra um estudo que alguém mandou. Você lê primeiro e escolhe se quer guardar.")+'</p>'+appRows([["portableReaderOpen","Abrir estudo","note"]])+'<input type="file" accept=".json,application/json" hidden id="portableReaderInput"><p role="status" class="local-data-status" id="portableReaderStatus"></p>';
  panel.append(group);
  bindPortableStudyFile(group,()=>tab==="config");
}
// The same door in the notebook and in the repertoire, where a person looks for it.
function portableStudyDoor(menu,kind){
  const group=document.createElement("section");group.className="portable-study-door";
  group.innerHTML='<button type="button" id="portableReaderOpen">'+learnIcon("note",true)+uiText("Abrir estudo recebido")+'</button><input type="file" accept=".json,application/json" hidden id="portableReaderInput"><p role="status" id="portableReaderStatus"></p>';
  menu.append(group);
  bindPortableStudyFile(group,()=>tab==="aprender"&&learnSection===kind&&!studio);
}
function bindPortableStudyFile(group,here){
  const opener=group.querySelector("#portableReaderOpen"),input=group.querySelector("input"),status=group.querySelector("[role=status]");
  let selection=null,busy=false;
  const current=s=>s&&group.isConnected&&here()&&restoreMarker()===s.marker&&playerIdentity.deviceCurrent(s.token)&&!playerIdentity.describe(s.token).competitive&&!matchOpen;
  const focus=s=>{if(current(s))opener.focus({preventScroll:true});};
  opener.onclick=()=>{
    if(busy||document.querySelector("dialog[open]"))return;
    const s={token:playerIdentity.capture(),marker:restoreMarker()};
    if(!current(s))return;
    selection=s;status.textContent="";input.value="";input.click();
  };
  input.addEventListener("cancel",()=>{const s=selection;selection=null;input.value="";focus(s);});
  input.onchange=async()=>{
    const file=input.files?.[0],s=selection;selection=null;input.value="";
    if(!file||busy||!current(s)){focus(s);return;}
    busy=true;opener.disabled=true;status.textContent=uiText("Lendo arquivo…");
    try{
      await withUpdateFileOperation(async()=>{
        const view=await validatePortableStudyFile(file);
        if(!current(s)||document.querySelector("dialog[open]"))return;
        const dialog=document.createElement("dialog");dialog.className="notebook-dialog portable-study-dialog portable-reader-dialog";dialog.lang=uiLanguage;dialog.setAttribute("aria-labelledby","portableReaderTitle");
        dialog.innerHTML='<div class="study-tools"><div class="portable-scroll" tabindex="0" role="region" aria-label="'+uiText("Conteúdo selecionado")+'"><div id="portableReaderContent"></div><p class="portable-document-notice">'+uiText("O arquivo não comprova autoria ou propriedade.")+'</p></div><footer class="portable-actions"><p role="status" id="portableReaderSaved"></p><div class="action-grid"><button type="button" id="portableReaderClose" autofocus>'+uiText("Fechar")+'</button><button type="button" class="primary" id="portableReaderKeep">'+uiText(view.kind==="notebook"?"Guardar no caderno":"Guardar no repertório")+'</button></div></footer></div>';
        dialog.querySelector("#portableReaderContent").append(portableStudyView(view.kind,view.body,view.label,false,view.origin??null));
        const close=dialog.querySelector("#portableReaderClose");close.onclick=()=>dialog.close();
        const keep=dialog.querySelector("#portableReaderKeep"),authority=playerStudy.capture();
        keep.onclick=async()=>{
          keep.disabled=true;
          try{
            const already=await keepPortableStudy(view,authority);
            if(!dialog.isConnected)return;
            dialog.close();
            contextualRun(()=>{selectTab("aprender");openLearn(view.kind);});
            const heading=$("#learnMenu h1");
            notebookFeedback(uiText(already||(view.kind==="notebook"?"Estudo guardado no seu caderno.":"Estudo guardado no seu repertório.")),view.kind==="notebook"?$("#notebookNew"):heading);
          }catch(error){keep.disabled=false;dialog.querySelector("#portableReaderSaved").textContent=uiText(error.message==="Você já tem 30 repertórios."?error.message:"Não foi possível guardar este estudo.");}
        };
        const timer=setInterval(()=>{if(!current(s)&&dialog.open)dialog.close();},500);
        dialog.addEventListener("close",()=>{clearInterval(timer);dialog.replaceChildren();dialog.remove();focus(s);},{once:true});
        document.body.append(dialog);playerStudy.bindPersonalDialog(dialog,s.token);dialog.showModal();
        status.textContent="";
      });
    }catch(e){if(current(s))status.textContent=uiText(e.message==="PORTABLE_STUDY_SIZE"?"Escolha um arquivo de até 4 MiB.":e.message==="PORTABLE_STUDY_INTEGRITY"?"A integridade do documento não foi confirmada.":"Arquivo de estudo incompatível ou inválido.");}
    finally{busy=false;opener.disabled=false;if(!document.querySelector("dialog[open]"))focus(s);}
  };
}
Object.assign(UI_MESSAGES,{
  "Volta este aparelho a como estava antes de restaurar o backup.":["Takes this device back to how it was before the backup was restored.","Vuelve este dispositivo a como estaba antes de restaurar la copia de seguridad."],
  "Desfazer a restauração do backup":["Undo the backup restore","Deshacer la restauración de la copia"],
  "1 partida deste arquivo está danificada e fica de fora.":["1 game in this file is damaged and is left out.","1 partida de este archivo está dañada y queda fuera."],
  "{count} partidas deste arquivo estão danificadas e ficam de fora.":["{count} games in this file are damaged and are left out.","{count} partidas de este archivo están dañadas y quedan fuera."],
  "Dá para voltar atrás depois, em Recuperação local.":["You can go back later, in Local recovery.","Puedes volver atrás después, en Recuperación local."],
  "Dá para voltar atrás por 7 dias, em Recuperação local. Sua conta está ligada: o que está nela se junta de novo.":["You can go back for 7 days, in Local recovery. Your account is on: what is in it joins again.","Puedes volver atrás durante 7 días, en Recuperación local. Tu cuenta está activada: lo que hay en ella se une de nuevo."],
  "Esta partida já está no histórico.":["This game is already in the history.","Esta partida ya está en el historial."],
  "Desfazer a restauração?":["Undo the restore?","¿Deshacer la restauración?"],
  "As partidas novas ficam; anotações, puzzles e inglês de depois saem. O mesmo botão desfaz.":["New games stay; notes, puzzles and English done later leave. The same button undoes it.","Las partidas nuevas quedan; las notas, los problemas y el inglés de después salen. El mismo botón lo deshace."]
});
