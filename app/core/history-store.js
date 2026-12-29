/* SPDX-License-Identifier: AGPL-3.0-only */
const HISTORY_DATABASE = "lance-certo-history";

function historyRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function historyTransaction(database, mode, operation, durable = false, withAnalysis = false) {
  const stores = withAnalysis ? ["games", "state", "analyses"] : ["games", "state"];
  const transaction = database.transaction(stores, mode, durable ? {durability: "strict"} : undefined);
  const completion = new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error || new DOMException("History transaction aborted", "AbortError"));
  });
  // Both the operation and the commit can fail. Always observe both outcomes.
  completion.catch(() => {});
  try {
    const result = await operation(transaction.objectStore("games"), transaction.objectStore("state"),
      withAnalysis ? transaction.objectStore("analyses") : undefined);
    await completion;
    return result;
  } catch (error) {
    try { transaction.abort(); } catch (_) {}
    await completion.catch(() => {});
    throw error;
  }
}

// Shared CAS primitive for functional owner records. Callers must supply an
// authority check that reads the exact durable session fence in this transaction.
async function historyStudyCAS(state,key,revision,authorize,update,{restore=false}={}) {
  await authorize(state);
  if(!restore&&await historyRequest(state.get("pendingRestore")))throw Error("STUDY_SCOPE_CONCURRENT");
  const current=await historyRequest(state.get(key));
  if(!current||!Number.isSafeInteger(current.revision)||current.revision!==revision)throw Error("STUDY_SCOPE_CONCURRENT");
  const next=update(structuredClone(current));
  next.revision=revision+1;
  await authorize(state);
  await historyRequest(state.put(next,key));
  await authorize(state);
  return next;
}

function historyAnalysisFields(game) {
  return Object.fromEntries(["an", "av"].filter(key => Object.hasOwn(game, key)).map(key => [key, game[key]]));
}

function historyHasAnalysisFields(game) {
  return Object.hasOwn(game, "an") || Object.hasOwn(game, "av");
}

async function readHistoryAnalyses(analyses) {
  const [ids, values] = await Promise.all([
    historyRequest(analyses.getAllKeys()), historyRequest(analyses.getAll())
  ]);
  return new Map(ids.map((id,index) => [id,values[index]]));
}

async function addHistoryRecord(games, analyses, game) {
  const {an, av, ...original} = game;
  const id = await historyRequest(games.add({game: original}));
  if (historyHasAnalysisFields(game)) await historyRequest(analyses.put(historyAnalysisFields(game), id));
  return id;
}

async function addHistoryRecords(games, analyses, entries) {
  const requests = [];
  for (let i = entries.length - 1; i >= 0; i--) requests.push(addHistoryRecord(games, analyses, entries[i]));
  await Promise.all(requests);
}

async function openHistoryDatabase() {
  const request = indexedDB.open(HISTORY_DATABASE, 4);
  request.onupgradeneeded = event => {
    const database = request.result;
    const games = event.oldVersion === 0
      ? database.createObjectStore("games", {keyPath: "id", autoIncrement: true})
      : request.transaction.objectStore("games");
    if (event.oldVersion < 3) {
      games.createIndex("ratingCount", "game.ratingAfter.n");
      games.createIndex("lanMatch", "game.lanMatch");
    }
    const analyses = event.oldVersion < 2 ? database.createObjectStore("analyses") :
      request.transaction.objectStore("analyses");
    analyses.createIndex("analysisVersion", "av");
    if (event.oldVersion >= 2) return;
    if (event.oldVersion === 0) {
      database.createObjectStore("state");
      return;
    }
    const scan = games.openCursor();
    scan.onsuccess = () => {
      const cursor = scan.result;
      if (!cursor) return;
      const {id, game} = cursor.value;
      if (historyHasAnalysisFields(game)) {
        const {an, av, ...original} = game;
        analyses.put(historyAnalysisFields(game), id);
        cursor.update({id, game: original});
      }
      cursor.continue();
    };
  };
  const database = await historyRequest(request);
  database.onversionchange = () => database.close();
  return database;
}

class HistoryStore {
  constructor(database) {
    this.database = database;
  }

  async migrate(readLegacy) {
    return historyTransaction(this.database, "readwrite", async (games, state, analyses) => {
      if (await historyRequest(state.get("revision")) !== undefined) return;
      const legacy = readLegacy();
      if (!Array.isArray(legacy) || legacy.some(game => !game || typeof game !== "object" || Array.isArray(game))) {
        throw new TypeError("Invalid legacy history");
      }
      // The legacy list is newest first. Keep that order even for undated and duplicate games.
      await addHistoryRecords(games, analyses, legacy);
      state.put(0, "revision");
    }, false, true);
  }

  snapshot({includeAnalysis = true} = {}) {
    return historyTransaction(this.database, "readonly", async (games, state, analyses) => {
      const [revision, entries, byId] = await Promise.all([
        historyRequest(state.get("revision")),
        historyRequest(games.getAll()),
        analyses && readHistoryAnalyses(analyses)
      ]);
      if (byId) for (const {id,game} of entries) Object.assign(game,byId.get(id));
      return {revision, entries: entries.reverse()};
    }, false, includeAnalysis);
  }

  analyses() {
    return historyTransaction(this.database,"readonly",(_, __, analyses)=>readHistoryAnalyses(analyses),false,true);
  }

  analysesFor(ids) {
    return historyTransaction(this.database,"readonly",async (_, __, analyses)=>{
      const values=await Promise.all(ids.map(id=>historyRequest(analyses.get(id))));
      return new Map(ids.map((id,index)=>[id,values[index]]));
    },false,true);
  }

  recentAnalyzed(limit, version, eligible) {
    return historyTransaction(this.database,"readonly",(games, _, analyses)=>new Promise((resolve,reject)=>{
      const entries=[];
      const request=analyses.index("analysisVersion").openKeyCursor(IDBKeyRange.only(version),"prev");
      request.onerror=()=>reject(request.error);
      request.onsuccess=async ()=>{
        const cursor=request.result;
        if (!cursor) return resolve(entries);
        try {
          const id=cursor.primaryKey;
          const entry=await historyRequest(games.get(id));
          if (entry && eligible(entry.game,id)) {
            const fields=await historyRequest(analyses.get(id));
            if (fields?.av===version&&fields.an?.length===entry.game.mv.length) {
              entries.push({id,game:{...entry.game,...fields}});
            }
          }
          if (entries.length===limit) resolve(entries);
          else cursor.continue();
        } catch (error) { reject(error); }
      };
    }),false,true);
  }

  revision() {
    return historyTransaction(this.database, "readonly", (_, state) => historyRequest(state.get("revision")));
  }

  latestRating() {
    return historyTransaction(this.database, "readonly", games => new Promise((resolve,reject)=>{
      const request=games.index("ratingCount").openCursor(IDBKeyRange.bound(0,Number.MAX_SAFE_INTEGER),"prev");
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const cursor=request.result;
        if (!cursor) return resolve(undefined);
        const rating=cursor.value.game.ratingAfter;
        if (Number.isSafeInteger(rating.n)&&Number.isFinite(rating.me)) resolve(rating);
        else cursor.continue();
      };
    }));
  }

  hasLanMatch(code) {
    return historyTransaction(this.database,"readonly", async games=>
      (await historyRequest(games.index("lanMatch").getKey(code)))!==undefined);
  }

  page(limit, before = null) {
    if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError("Invalid history page size");
    const range = before === null ? null : IDBKeyRange.upperBound(before, true);
    return historyTransaction(this.database, "readonly", games => new Promise((resolve, reject) => {
      const entries = [];
      const request = games.openCursor(range, "prev");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor || entries.length === limit) {
          resolve({entries, next: cursor ? entries.at(-1).id : null});
          return;
        }
        entries.push(cursor.value);
        cursor.continue();
      };
    }));
  }

  numberedPage(limit, page, unsavedCount = 0) {
    return historyTransaction(this.database,"readonly",async games=>{
      const total=await historyRequest(games.count())+unsavedCount;
      const selected=Math.max(0,Math.min(page,Math.ceil(total/limit)-1));
      const start=selected*limit;
      const offset=Math.max(0,start-unsavedCount);
      const size=limit-Math.max(0,Math.min(limit,unsavedCount-start));
      const entries=[];
      if (size) await new Promise((resolve,reject)=>{
        let skip=offset;
        const request=games.openCursor(null,"prev");
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const cursor=request.result;
          if (!cursor) return resolve();
          if (skip) {
            cursor.advance(skip);
            skip=0;
            return;
          }
          entries.push(cursor.value);
          if (entries.length===size) resolve();
          else cursor.continue();
        };
      });
      return {total, page:selected, entries};
    });
  }

  append(game) {
    const entry = {...game};
    return this.write((games, _, __, analyses) => addHistoryRecord(games, analyses, entry),
      false, historyHasAnalysisFields(entry));
  }

  patch(id, changes, positions = {}) {
    const withAnalysis = historyHasAnalysisFields(changes);
    return this.write(async (games, _, __, analyses) => {
      const entry = await historyRequest(games.get(id));
      if (!entry) throw new DOMException("History game no longer exists", "NotFoundError");
      const {an, av, ...original} = changes;
      const game = {...entry.game, ...original};
      for (const [field, edits] of Object.entries(positions)) {
        const values = {...game[field]};
        for (const [ply, value] of Object.entries(edits)) {
          if (value === undefined) delete values[ply];
          else values[ply] = value;
        }
        game[field] = values;
      }
      games.put({id, game});
      if (analyses) {
        const previous = await historyRequest(analyses.get(id));
        analyses.put({...previous, ...historyAnalysisFields(changes)}, id);
      }
    }, false, withAnalysis);
  }

  remove(id, beforeDelete = () => {}) {
    return this.write(async (games, _, __, analyses) => {
      if (await historyRequest(games.getKey(id)) === undefined) {
        throw new DOMException("History game no longer exists", "NotFoundError");
      }
      beforeDelete();
      analyses.delete(id);
      await historyRequest(games.delete(id));
    }, false, true);
  }

  /* What came from another device: {add, remove:[id], change:[[id,game]]}, all or nothing, and only if the history is still the one that was read.
     Each new game takes its place by its hour, with a number between the ones of its neighbours. note(recovery,removed,before) writes down how it was. */
  join(revision, {add, remove, change}, note) {
    return this.write(async (games, current, state, analyses) => {
      if (current !== revision) throw Object.assign(new Error("changed"),{again:true});
      const whole = async id => ({...(await historyRequest(games.get(id))).game, ...await historyRequest(analyses.get(id))});
      const removed = await Promise.all(remove.map(whole)), before = await Promise.all(change.map(([id]) => whole(id)));
      const recovery = await historyRequest(state.get("syncRecovery"));
      if (recovery?.games) {note(recovery, removed, before);state.put(recovery, "syncRecovery");}
      for (const id of remove) {games.delete(id);analyses.delete(id);}
      for (const [id, game] of change) games.put({id, game});
      const order = (await historyRequest(games.getAll())).map(({id, game}) => [id, game.playedAt || 0]), out = [];
      // From the oldest to the newest, so that a group of the same hour keeps its order.
      for (const game of [...add].sort((a, b) => (a.playedAt || 0) - (b.playedAt || 0))) {
        let at = order.length;
        while (at && order[at - 1][1] > (game.playedAt || 0)) at--;
        const low = order[at - 1]?.[0], high = order[at]?.[0];
        let id = high === undefined ? undefined : low === undefined ? high - 1 : low + (high - low) / 64;
        if (id !== undefined && !(id < high && (low === undefined || id > low))) id = undefined; // no room left in between: it goes to the top
        id = await historyRequest(games.add(id === undefined ? {game} : {id, game}));
        if (id > (order.at(-1)?.[0] ?? -Infinity)) order.push([id, game.playedAt || 0]);else order.splice(at, 0, [id, game.playedAt || 0]);
        out.push([id, game]);
      }
      return out;
    }, false, true);
  }

  recovery() {
    return historyTransaction(this.database, "readonly", (_, state) =>
      historyRequest(state.get("syncRecovery")));
  }

  // Owner state and session fences serialize in the existing history state
  // store. A functional revision is independent of the history revision.
  studyTransaction(mode,operation) {
    return historyTransaction(this.database,mode,(_,state)=>operation(state),mode==="readwrite");
  }

  prepareRestore(revision, journal) {
    return historyTransaction(this.database, "readwrite", async (_, state) => {
      if (await historyRequest(state.get("revision")) !== revision ||
          await historyRequest(state.get("pendingRestore"))) {
        throw new DOMException("Another restore or history update is in progress", "InvalidStateError");
      }
      await historyRequest(state.put(journal, "pendingRestore"));
    }, true);
  }

  recoverRestore(readMarker, applySettings, onlyId) {
    return historyTransaction(this.database, "readwrite", async (_, state) => {
      const pending = await historyRequest(state.get("pendingRestore"));
      if (onlyId !== undefined && pending?.id !== onlyId) return false;
      let changed = false;
      if (pending) {
        const marker = readMarker();
        if (marker === pending.id || marker === "writing:" + pending.id) {
          changed = applySettings(pending.before, pending.previousMarker, "writing:" + pending.id);
        }
        state.delete("pendingRestore");
      }
      const committed = await historyRequest(state.get("committedRestore"));
      if (committed && readMarker() !== committed.id) {
        changed = applySettings(committed.after, committed.id, "writing:" + committed.id) || changed;
      }
      return changed;
    }, true);
  }

  replace(entries, revision, restore, recovery) {
    return this.write(async (games, current, state, analyses) => {
      if (current !== revision) throw new DOMException("History changed in another session", "InvalidStateError");
      const pending = await historyRequest(state.get("pendingRestore"));
      if (pending?.id !== restore?.id) throw new DOMException("Another restore is in progress", "InvalidStateError");
      if (entries !== undefined) {
        games.clear();
        analyses.clear();
        await addHistoryRecords(games, analyses, entries);
      }
      if (recovery === null) state.delete("syncRecovery");
      else if (recovery !== undefined) state.put(recovery, "syncRecovery");
      if (restore) {
        if(restore.applyStudy) await restore.applyStudy(state);
        restore.applyBig?.(state);
        restore.applySettings(pending.after, pending.id, "writing:" + pending.id);
        state.put({id: pending.id, after: pending.after}, "committedRestore");
        state.delete("pendingRestore");
      }
    }, Boolean(restore), entries !== undefined);
  }

  write(operation, durable = false, withAnalysis = false) {
    return historyTransaction(this.database, "readwrite", async (games, state, analyses) => {
      const revision = await historyRequest(state.get("revision"));
      if (revision === undefined) throw new DOMException("History is not initialized", "InvalidStateError");
      const value = await operation(games, revision, state, analyses);
      state.put(revision + 1, "revision");
      return {value, revision: revision + 1};
    }, durable, withAnalysis);
  }
}
