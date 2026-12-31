/* SPDX-License-Identifier: AGPL-3.0-only */
let H = [];
let historyStore;
const historyIds = new WeakMap();
let historyWrites = Promise.resolve();
let updateHistoryPending=0;
function trackHistoryWrite(promise) {
  updateHistoryPending++;
  return promise.finally(()=>{updateHistoryPending--;}).catch(()=>{});
}
const failedHistoryWrites = new Map();
const dirtyHistoryFields = new WeakMap();
let analysesReady = false;
let loadingAnalyses;
let basicHistoryReady = false;
let loadingBasicHistory;
let trainingHistoryGames=[];
const checkedGameAnalyses = new WeakSet();

function historyStatusMessage() {
  return uiText(failedHistoryWrites.size ?
    "O histórico não foi salvo. As últimas alterações podem ser perdidas ao fechar o aplicativo." :
    historyStore ? "" : "Não foi possível abrir o histórico. Novas partidas podem não ser salvas. Reabra o aplicativo para tentar novamente.");
}
function updateWelcomeHistoryNotice(notice) {
  const failed=Boolean(failedHistoryWrites.size), message=historyStatusMessage();
  notice.hidden=!message;
  if(!message)return;
  notice.querySelector(".history-warning-heading strong").textContent=uiText(failed?"O histórico não foi salvo.":"Histórico indisponível");
  notice.querySelector("p strong").textContent=uiText(failed?"As últimas alterações podem ser perdidas ao fechar o aplicativo.":"Novas partidas podem não ser salvas.");
  notice.querySelector("p span").textContent=failed?"":uiText("Reabra o aplicativo para tentar novamente.");
}
function historyStatus() {
  updateWelcomeHistoryNotice($("#historyWriteMessage"));
  const welcomeNotice=$("#welcomeHistoryStatus");
  if(welcomeNotice)updateWelcomeHistoryNotice(welcomeNotice);
  $("#retryHistoryWrite").textContent = uiText("Tentar salvar novamente");
  $("#retryHistoryWrite").hidden = !historyStore || !failedHistoryWrites.size;
  $("#historyWriteStatus").hidden = Boolean(historyStore) && !failedHistoryWrites.size;
}

async function loadHistory() {
  try {
    const store = new HistoryStore(await openHistoryDatabase());
    if (await store.recoverRestore(restoreMarker,applyRestoreSettings)) {
      store.database.close();
      location.reload();
      return false;
    }
    await bigSaved.open(store);
    await store.migrate(() => JSON.parse(localStorage.getItem("lch") ?? "[]"));
    const [{entries,next},rating] = await Promise.all([store.page(HISTORY_PAGE_SIZE),store.latestRating()]);
    H = entries.map(({id, game}) => {
      historyIds.set(game, id);
      return game;
    });
    historyStore = store;
    basicHistoryReady = next === null;
    if (rating?.n > RT.n) RT = rating;
  } catch (_) {
    bigSaved.start();
    basicHistoryReady = true;
    analysesReady = true;
    historyStatus();
  }
}

function historyMaterializer() {
  const known=new Map();
  for (const game of [...trainingHistoryGames,...H,...historyPageGames,...failedHistoryWrites.keys()]) {
    if (historyIds.has(game)) known.set(historyIds.get(game),game);
  }
  return ({id,game})=>{
    if (known.has(id)) return known.get(id);
    historyIds.set(game,id);
    return game;
  };
}

async function readHistoryPage(page) {
  await historyWrites;
  if (basicHistoryReady) {
    const selected=Math.max(0,Math.min(page,Math.ceil(H.length/HISTORY_PAGE_SIZE)-1));
    const start=selected*HISTORY_PAGE_SIZE;
    return {total:H.length,page:selected,games:H.slice(start,start+HISTORY_PAGE_SIZE)};
  }
  const unsaved=H.filter(game=>!historyIds.has(game));
  const {total,page:selected,entries}=await historyStore.numberedPage(HISTORY_PAGE_SIZE,page,unsaved.length);
  const start=selected*HISTORY_PAGE_SIZE;
  return {total,page:selected,games:[
    ...unsaved.slice(start,start+HISTORY_PAGE_SIZE),...entries.map(historyMaterializer())
  ]};
}

function loadBasicHistory() {
  if (basicHistoryReady) return Promise.resolve();
  if (!loadingBasicHistory) {
    // Serialize hydration with writes so unsaved edits and completed games keep their object identity.
    const load=historyWrites.then(async()=>{
      const {entries}=await historyStore.snapshot({includeAnalysis:false});
      H=[
        ...H.filter(game=>!historyIds.has(game)),
        ...entries.map(historyMaterializer())
      ];
      basicHistoryReady=true;
    });
    historyWrites=trackHistoryWrite(load);
    loadingBasicHistory=load.finally(()=>{loadingBasicHistory=undefined;});
  }
  return loadingBasicHistory;
}

function loadHistoryAnalyses() {
  if (analysesReady) return Promise.resolve();
  if (!loadingAnalyses) {
    loadingAnalyses = loadBasicHistory().then(()=>historyStore.analyses()).then(analyses=>{
      for (const game of H) {
        if (!historyHasAnalysisFields(game)) Object.assign(game,analyses.get(historyIds.get(game)));
      }
      analysesReady = true;
    }).finally(()=>{ loadingAnalyses = undefined; });
  }
  return loadingAnalyses;
}

async function loadGameAnalyses(games) {
  if (analysesReady) return;
  const pending=games.filter(game=>historyIds.has(game)&&!checkedGameAnalyses.has(game)&&!historyHasAnalysisFields(game));
  if (!pending.length) return;
  const fields=await historyStore.analysesFor(pending.map(game=>historyIds.get(game)));
  for (const game of pending) {
    if (!historyHasAnalysisFields(game)) Object.assign(game,fields.get(historyIds.get(game)));
    checkedGameAnalyses.add(game);
  }
}

async function loadTrainingGames() {
  await historyWrites;
  if (analysesReady) return H.filter(game=>trainingGameEligible(game)&&validAnalysis(game)).slice(0,TRAINING_GAME_LIMIT);
  const overrides=new Map();
  for (const game of failedHistoryWrites.keys()) {
    if (historyIds.has(game)) overrides.set(historyIds.get(game),game);
  }
  const entries=await historyStore.recentAnalyzed(TRAINING_GAME_LIMIT,ANALYSIS_VERSION,(game,id)=>
    !overrides.has(id)&&trainingGameEligible(game));
  const materialize=historyMaterializer();
  const saved=entries.map(entry=>{
    const game=materialize(entry);
    if (!historyHasAnalysisFields(game)) Object.assign(game,historyAnalysisFields(entry.game));
    return game;
  });
  trainingHistoryGames=[
    ...H.filter(game=>!historyIds.has(game)),...saved,...overrides.values()
  ].filter(game=>trainingGameEligible(game)&&validAnalysis(game))
    .sort((a,b)=>(historyIds.get(b)??Number.MAX_SAFE_INTEGER)-(historyIds.get(a)??Number.MAX_SAFE_INTEGER))
    .slice(0,TRAINING_GAME_LIMIT);
  return trainingHistoryGames;
}

function renderAnalysisReadFailure(panel,retry,message="Não foi possível abrir as análises salvas.") {
  if (!panel.isConnected) return;
  panel.innerHTML='<p role="status">'+uiText(message)+'</p>'+
    '<button type="button">'+uiText("Tentar novamente")+'</button>';
  panel.querySelector("button").onclick=retry;
}
/* The games of another device come into the ones that are here. On the screen each game stays the same object. */
function joinHistoryGames(revision,changes,note) {
  const work=historyWrites.then(async()=>{
    const {value:added}=await historyStore.join(revision,changes,note);
    const left=new Set(), gone=new Set(changes.remove), changed=new Map(changes.change), every=new Set([...H,...trainingHistoryGames,...historyPageGames]);
    for (const game of every) {
      const id=historyIds.get(game);
      if (gone.has(id)) {historyIds.delete(game);left.add(game);}
      else if (changed.has(id)) {const next=changed.get(id);for (const field of ["notes","drills","mateAttempts","fav","mine","opened"]) if (Object.hasOwn(next,field)) game[field]=next[field];else delete game[field];}
    }
    const last=Math.min(...H.map(game=>historyIds.get(game)??Infinity)), fresh=added.filter(([id])=>basicHistoryReady||id>last||H.length<HISTORY_PAGE_SIZE);
    for (const [id,game] of fresh) historyIds.set(game,id);
    const saved=H.filter(game=>historyIds.has(game));
    H=[...H.filter(game=>!historyIds.has(game)&&!left.has(game)),...[...saved,...fresh.map(([,game])=>game)].sort((a,b)=>historyIds.get(b)-historyIds.get(a))];
    trainingHistoryGames=trainingHistoryGames.filter(game=>historyIds.has(game));
  });
  historyWrites=trackHistoryWrite(work);
  return work;
}
function queueHistoryWrite(game, operation, retry = false) {
  const write = historyWrites.then(async () => {
    if (retry && failedHistoryWrites.get(game) !== operation) return;
    try {
      if (!historyStore) throw new Error("History storage unavailable");
      await operation(historyStore);
      failedHistoryWrites.delete(game);
      historyStatus();
    } catch (error) {
      failedHistoryWrites.set(game, operation);
      historyStatus();
      throw error;
    }
  });
  historyWrites = trackHistoryWrite(write);
  return write;
}

function addHistoryGame(game) {
  H.unshift(game);
  historyPage = 0;
  // Played, given up or imported: the tutor reads it when nothing else is going on.
  if (typeof autoAnalysis!=="undefined") autoAnalysis.start(800);
  return queueHistoryWrite(game, async store => {
    if (historyIds.has(game)) return;
    const {value} = await store.append(game);
    historyIds.set(game, value);
  }).then(()=>syncTouch("chess"));
}

function updateHistoryGame(game, changes, positions = {}) {
  Object.assign(game, changes);
  if (!historyIds.has(game)&&!H.includes(game)) return Promise.resolve();
  // What the engine found out stays on each device.
  const travels=Object.keys(positions).length||Object.keys(changes).some(key=>!["an","av","analysisLevel","eco"].includes(key));
  return queueHistoryWrite(game, async store => {
    if (!historyIds.has(game)&&!H.includes(game)) return;
    const id = historyIds.get(game);
    if (id === undefined) {
      const {value} = await store.append(game);
      historyIds.set(game, value);
    } else {
      const previous = dirtyHistoryFields.get(game);
      const pending = {changes: {...previous?.changes, ...changes}, positions: {...previous?.positions}};
      for (const [field, edits] of Object.entries(positions)) {
        pending.positions[field] = {...pending.positions[field], ...edits};
      }
      dirtyHistoryFields.set(game, pending);
      await store.patch(id, pending.changes, pending.positions);
      dirtyHistoryFields.delete(game);
    }
  }).then(()=>{if (travels) syncTouch("chess");});
}

function removeHistoryGame(game) {
  const deletion=historyWrites.then(async()=>{
    if (!historyStore) throw new Error("History storage unavailable");
    const id=historyIds.get(game);
    if (id!==undefined) await historyStore.remove(id,()=>{
      // A completed game can be the recovery copy of a newer local rating.
      const storedRating=readSaved("lcr",null);
      if (game.ratingAfter?.n>(storedRating?.n??0)) writeSaved("lcr",game.ratingAfter);
      accountSync.gone(game);
    });
    const index=H.indexOf(game);
    if (index>=0) H.splice(index,1);
    historyIds.delete(game);
    failedHistoryWrites.delete(game);
    dirtyHistoryFields.delete(game);
    historyStatus();
  });
  historyWrites=trackHistoryWrite(deletion);
  return deletion;
}

function updateHistoryPosition(game, field, ply, value) {
  const values = {...game[field]};
  if (value === undefined) delete values[ply];
  else values[ply] = value;
  game[field] = values;
  return updateHistoryGame(game, {}, {[field]: {[ply]: value}});
}

async function requireSavedHistory() {
  await historyWrites;
  if (!historyStore || failedHistoryWrites.size) {
    throw shownError("Não foi possível ler uma cópia completa do histórico salvo.");
  }
  return historyStore;
}

async function savedHistory(options) {
  return (await requireSavedHistory()).snapshot(options);
}

function retryHistoryWrites() {
  for (const [game, operation] of failedHistoryWrites) queueHistoryWrite(game, operation, true);
}
