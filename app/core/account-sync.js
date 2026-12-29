/* SPDX-License-Identifier: AGPL-3.0-only */
/* The devices of one account stay the same by themselves. This file decides when to talk to the server, whose progress it is and when
 * something from outside may come in. How two copies become one is in account-merge.js (chess) and in sync-course.js (English, achievements, days);
 * how the copy travels is in sync.js.
 *   touch(id): something of the person changed. Changes close together go in one request; the ones of a streak (puzzles, a lesson) go when the
 *   person leaves it or the app, or after STREAK.
 *   Reading: when the app opens, when it comes back to the front, and when the server says that a number changed (migration 048).
 * Three rules keep the work of the person:
 *   1. The device first, the account after; what both have (seen) is written down only when both really have it.
 *   2. In the middle of a game, a lesson or a window nothing comes in: the device only sends.
 *   3. A progress without an owner, or of another account, goes nowhere before the person says whose it is. Who creates the account here has said it.
 * For an account it is on from the start, also when there is nothing to keep yet; who turns it off stays with it off. */
const accountSync=(()=>{
  const KEY="lcSync", BASE="accountSync:", LOCK="lancemate-sync", LINES=["english","awards","days","vault"];
  const RECORDS=["lc","lcLibrary","lcPuzzles","lcRepertoire","lcNotebook"], KEPT=[...RECORDS,"lcr","lcPrefs","lcEnglish","lcDays"];
  const PLAN=["trainingMinutes","trainingConfigured","initialPath"];
  const SOON=3000, LATEST=12000, STREAK=180000, POLL=30000, SAFE=600000, SPENT=1800000, MOST=2000;
  const CHANGED=/outro dispositivo/, tools={list:puzzleResultList,get:puzzleResult,drop:forgetPackedPuzzle,compact:compactPuzzleResults};
  const plain=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));

  /* ---------- what this device writes down ---------- */
  const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),byte=>byte.toString(16).padStart(2,"0")).join("");
  function state() {
    const saved=readSaved(KEY,null), got=record(saved)&&saved.v===1?saved:{};
    return {v:1,owner:null,on:false,...got,device:typeof got.device==="string"?got.device:random(),
      asked:record(got.asked)?got.asked:{},marks:record(got.marks)?got.marks:{},times:record(got.times)?got.times:{},rates:record(got.rates)?got.rates:{}};
  }
  // Read again each time: another tab may have written it.
  function keep(change) {const next=state();change(next);writeSaved(KEY,next);return next;}
  const safely=work=>{try {work();} catch (_) {}};

  /* What the account had the last time, so that only the difference travels. It is only a memory: without it, everything is read again. */
  let base=null;
  const blank=owner=>({owner,device:state().device,cloud:null,seen:{},lines:{},step:0});
  const stored=(mode,work)=>historyStore.studyTransaction(mode,work);
  async function remembered(owner) {
    if (base?.owner===owner) return base;
    const read=await stored("readonly",async store=>Object.fromEntries(await Promise.all(["copy","games",...LINES].map(async id=>[id,await historyRequest(store.get(BASE+id))])))).catch(()=>({}));
    base=blank(owner);
    if (read.copy?.owner===owner&&read.copy.device===base.device) {
      base.cloud=read.copy.cloud&&{...read.copy.cloud,games:read.games??[]};base.seen=read.copy.seen??{};base.step=read.copy.step??0;
      // Closed by force, the device may have opened older than this: each one is joined once more before it is sent. To join twice changes nothing.
      for (const id of LINES) if (read[id]) base.lines[id]={...read[id],read:-1};
    }
    return base;
  }
  /* The base of games is written at once, and the rest of the app some seconds later. Closed by force in between, the device opens older than
     what is known of it. The same number goes to both: with the one here behind, what is here now is what counts as known, and the account brings the rest. */
  async function older() {
    const now=state();
    if (!now.owner||!historyStore) return;
    await remembered(now.owner);
    if (!base.cloud) return;
    await ownResults();
    if ((state().step??0)>=base.step) return;
    const {doc}=await snapshot(), here={...doc,marks:{},rates:{}};
    base.seen={...AccountMerge.join(here,here,{},{now:Date.now(),device:base.device,language:uiLanguage,tools}).seen,a:base.seen.a??{}};
    await saveCopy(false);
  }
  /* When it opens, the app mends an old rating with the last game of the history. A game that came from the account was already counted there: only the
     games that are of this device alone are added to the rating that was saved. */
  async function ownResults() {
    const saved=readSaved("lcr",null), mended=RT;
    if (!Number.isInteger(saved?.n)||!Number.isFinite(saved.me)||mended.n<=saved.n||!state().rates?.c?.t) return;
    const {entries}=await savedHistory({includeAnalysis:false}), there=new Set(base.cloud.games.map(AccountMerge.gameId));
    if (RT!==mended) return; // a game ended meanwhile
    const own=entries.map(({game})=>game).filter(game=>game.ratingAfter?.n>saved.n&&!there.has(AccountMerge.gameId(game)));
    RT={...saved,n:saved.n+own.length,me:Math.max(100,own.reduce((sum,{dl})=>sum+(Number.isFinite(dl)?dl:0),saved.me))};
    writeSaved("lcr",RT);
  }
  const saveCopy=games=>stored("readwrite",async store=>{
    const {owner,device,seen,cloud}=base, {games:list,...rest}=cloud??{}, step=base.step=Math.max(base.step,state().step??0)+1;
    keep(now=>{now.step=step;});
    store.put({owner,device,seen,step,cloud:cloud&&{...rest,payload:{...cloud.payload,history:syncSegmentedManifest(cloud.payload.history?.lch)?cloud.payload.history:undefined}}},BASE+"copy");
    if (games) store.put(list??[],BASE+"games");
  });
  const saveLine=id=>stored("readwrite",store=>{store.put(base.lines[id],BASE+id);});
  async function forget(owner) {
    base=blank(owner);
    await stored("readwrite",store=>{for (const id of ["copy","games",...LINES]) store.delete(BASE+id);});
  }

  /* ---------- whose account, and is this a good moment? ---------- */
  function account() {
    const {session,config,lan}=onlineRoom;
    return session?.userId&&config?.url&&!lan?{session,key:config.url+"|"+session.userId,id:session.userId}:null;
  }
  const same=who=>{const now=account();return Boolean(now)&&now.key===who.key;};
  const mine=()=>{const who=account(),now=state();return Boolean(who&&now.on&&now.owner===who.key);};
  const dialog=()=>document.querySelector("dialog[open]:not(.account-sync-dialog)");
  // The first screen stops the joining, except while it is the progress itself that it waits for (welcome.js).
  const awaited=()=>document.body.dataset.entry==="welcome"&&Boolean($("#welcomePanel")?.dataset.progress);
  const quiet=()=>!(matchOpen&&!outcome||onlineRoom.room&&onlineRoom.room.status!=="over"||onlineRoom.simultaneous||onlineRoom.queued||tab==="arena"&&arena.session||
    tab==="aprender"&&(puzzle||studio||master||openingLessonActive())||tab==="rev"&&R||lock||updateFileOperations||document.body.dataset.entry&&!awaited()||document.documentElement.dataset.startup||dialog());
  // To put a question on the screen, not even a lesson of English may be open.
  // At the end of an online game the rematch comes first: the question waits for the room to close.
  const free=()=>quiet()&&!(tab==="online"&&onlineRoom.room)&&!document.hidden&&!appShell.full()&&!appShell.busy()&&!(typeof appCall!=="undefined"&&appCall.visible);

  function ask(who,action,wait=20000) {
    if (!same(who)) throw new DOMException("Sessão encerrada.","AbortError");
    return roomAuthorized("/functions/v1/rooms"+SYNC_ENDPOINT,action,AbortSignal.timeout(wait),onlineRoom.session,true);
  }
  /* How far the clock of this device is from the one of the server. With one device months ahead, each one would put right the dates of the other,
     and both would write to the account without end. */
  let ahead=null;
  const hour=()=>ahead===null?0:Date.now()-ahead;
  let silent=false; // a server without the 048: nobody says that something changed, so the four copies are read when the app opens and comes back
  async function versions(who) {
    if (silent) return null;
    try {
      const answer=await roomAuthorized("/rest/v1/rpc/lance_sync_versions",{},AbortSignal.timeout(12000),onlineRoom.session);
      if (!Number.isSafeInteger(answer?.vault)) missing.add("vault");
      if (Number.isSafeInteger(answer?.now)) ahead=Date.now()-answer.now;
      return {copy:0,english:0,vault:0,awards:0,days:0,...answer};
    }
    catch (error) {
      if (![400,404].includes(error.status)) throw error;
      silent=true;missing.add("vault");return null;
    }
  }
  /* The files of the account (vault.js). Without them on the server, or in a browser that cannot open them, the English goes as it always went. */
  const missing=new Set(VaultFormat.able()?[]:["vault"]);
  const files=who=>createVault({area:"english",content:VaultFormat,road:{
    async rpc(name,data) {
      if (!same(who)) throw new DOMException("Sessão encerrada.","AbortError");
      try {return await roomAuthorized("/rest/v1/rpc/"+name,data,AbortSignal.timeout(20000),onlineRoom.session);}
      catch (error) {if (error.status===413) error.full=true;throw error;}
    },
    upload:(path,bytes)=>stowed(who,path,bytes),download:path=>stowed(who,path,null)
  }});
  async function clearFiles(who) {
    const ask=(name,data)=>roomAuthorized("/rest/v1/rpc/"+name,data,AbortSignal.timeout(20000),onlineRoom.session), answer=await ask("lance_vault_read",{area:"english"});
    if (same(who)&&answer.files?.length) await ask("lance_vault_clear",{area:"english",expected:answer.revision});
  }
  function stowed(who,path,bytes) {
    if (!same(who)) throw new DOMException("Sessão encerrada.","AbortError");
    return roomAuthorized("/storage/v1/object/"+(bytes?"":"authenticated/")+"progresso/"+path,bytes,AbortSignal.timeout(90000),onlineRoom.session);
  }

  /* ---------- the chess of this device and of the account, in the shape account-merge.js knows ---------- */
  const choiceKeys=SYNC_PREF_KEYS;
  function choices(now) {
    const out={};
    for (const key of choiceKeys) if (!syncOwnLook(key,prefs[key])&&(now.times[key]||prefs[key]!==DEFAULT_PREFS[key])) out[key]=prefs[key];
    const plan=playerStudy.plan();
    if (plan.trainingConfigured==="yes") {out.trainingConfigured="yes";out.trainingMinutes=plan.trainingMinutes;}
    if (plan.initialPath&&plan.initialPath!=="later") out.initialPath=plan.initialPath;
    return out;
  }
  async function snapshot() {
    await playerStudy.ensure();
    const {revision,entries}=await savedHistory({includeAnalysis:false}), now=state();
    const raw=Object.fromEntries(RECORDS.map(key=>[key,localStorage.getItem(key)])), saved=(key,empty)=>readSaved(key,empty);
    return {revision,raw,ids:new Map(entries.map(({id,game})=>[game,id])),rating:RT,study:playerStudy.row()?.revision,state:now,doc:{
      games:entries.map(({game})=>game),notebook:notebookItems(),repertoire:saved("lcRepertoire",[]),lc:saved("lc",{ver:0,pr:0,pv:0}),
      library:saved("lcLibrary",{}),puzzles:saved("lcPuzzles",{}),chess:{n:RT.n,me:RT.me},choices:choices(now),times:now.times,
      lessons:plain(playerStudy.row()?.value.curriculum??{}),marks:now.marks,rates:now.rates}};
  }
  const worked=({doc})=>Boolean(doc.games.length||doc.notebook.length||doc.repertoire.length||Object.keys(doc.lessons).length||Object.keys(doc.library).length||
    doc.chess.n||[...tools.list(doc.puzzles)].length||Object.keys(doc.lc).some(key=>record(doc.lc[key]))||syncCourse.english.worked()||studyDays.own());
  function theirs(cloud) {
    const {settings,training,notebook}=cloud.payload, all=record(settings?.lcPrefs)?settings.lcPrefs:{}, own=record(all.$sync)?all.$sync:{};
    const part=name=>record(own[name])?own[name]:{};
    const known=key=>Object.hasOwn(all,key)&&!syncOwnLook(key,all[key]);
    return {games:cloud.games,notebook:notebook?.lcNotebook??[],repertoire:training?.lcRepertoire??[],lc:training?.lc??{},library:training?.lcLibrary??{},
      puzzles:training?.lcPuzzles??{},chess:training?.lcr??null,times:part("t"),lessons:Object.fromEntries(Object.entries(part("l")).filter(([id,value])=>/^[a-zA-Z0-9_.:-]{1,160}$/.test(id)&&record(value))),
      choices:{...Object.fromEntries(choiceKeys.filter(known).map(key=>[key,all[key]])),...Object.fromEntries(PLAN.filter(key=>typeof part("p")[key]==="string").map(key=>[key,part("p")[key]]))},
      marks:{g:part("g"),i:part("i")},rates:part("r")};
  }

  /* ---------- the copy of the account ---------- */
  const empty=cloud=>!cloud.had&&!Object.keys(cloud.payload).length;
  async function readCopy(who) {
    const old=base.cloud, whole=old&&{...old,payload:{...old.payload,...(old.payload.history||!old.games.length?{}:{history:{lch:old.games}})}};
    let cloud=null;
    if (whole) {const answer=await ask(who,syncReadAction(whole));try {cloud=syncReadResult(whole,answer);} catch (_) {}} // it does not fit what is here: the whole copy, then
    cloud??=syncReadResult(null,await ask(who,{type:"syncRead"}));
    if (old&&cloud.revision===old.revision) return old;
    for (const id of ["settings","training","notebook"]) if (cloud.payload[id]) cloud.payload[id]=syncValidatedGroup(id,cloud.payload[id]);
    const manifest=syncSegmentedManifest(cloud.payload.history?.lch);
    const games=manifest?await syncReadSegmented(action=>ask(who,action,60000),cloud,manifest,old?.games??[]):cloud.payload.history?.lch??[];
    return held(cloud,games);
  }
  // The games stay beside the rest, once, whichever way they travelled.
  function held(cloud,games) {
    const {history,...payload}=cloud.payload;
    return {...cloud,payload:syncSegmentedManifest(history?.lch)?{...payload,history}:payload,had:Boolean(history),games};
  }
  const size=value=>new TextEncoder().encode(JSON.stringify(value)).length;
  const HEAVY=24*1024;
  let crowded=false, unsent=false;
  async function writeCopy(who,cloud,got) {
    unsent=false;
    const rest=new Set(got.moved.rest), any=(...names)=>names.some(name=>rest.has(name)), {account:next}=got, changes={}, old=cloud.payload;
    if (any("notebook")) changes.notebook={lcNotebook:next.notebook};
    if (any("lc","library","puzzles","repertoire","rates")) changes.training={lc:next.lc,lcr:{me:Math.round(next.chess.me),n:next.chess.n},lcLibrary:next.library,lcPuzzles:next.puzzles,lcRepertoire:next.repertoire};
    if (any("choices","lessons","marks","rates","times")) changes.settings={lcv:old.settings?.lcv??null,lcPrefs:{...old.settings?.lcPrefs,...Object.fromEntries(choiceKeys.filter(key=>Object.hasOwn(next.choices,key)).map(key=>[key,next.choices[key]])),
      $sync:{v:1,t:next.times,g:next.marks.g,i:next.marks.i,r:next.rates,l:next.lessons,p:Object.fromEntries(PLAN.filter(key=>Object.hasOwn(next.choices,key)).map(key=>[key,next.choices[key]]))}}};
    for (const id of Object.keys(changes)) changes[id]=syncValidatedGroup(id,plain(changes[id]));
    const {history,...small}=old, room=size({...small,...changes});
    if (room>SYNC_LIMIT) throw Object.assign(new Error("A conta está cheia. O que não coube continua neste aparelho."),{full:true});
    const segments=cloud.historySegments===1, manifest=syncSegmentedManifest(history?.lch);
    let games=cloud.games, result;
    // The server answers each writing with the whole copy: with many games beside it, one puzzle would bring them all back. In parts they stay still.
    const heavy=segments&&!manifest&&cloud.games.length>0&&size(cloud.games)>HEAVY;
    if (got.moved.games||heavy) {
      const list=plain(next.games), fits=!manifest&&room+size(list)<=SYNC_LIMIT;
      if (!fits||segments&&size(list)>HEAVY) {
        let parts=null;
        try {if (segments) parts=syncHistoryParts(list);} catch (_) {}
        if (parts) {
          const lost=state().upload;
          if (lost) await ask(who,{type:"syncHistoryAbort",upload:lost}).catch(()=>{}); // the app closed in the middle of the last one
          result=await syncSendSegmented(action=>ask(who,action,60000),{...cloud,payload:{...old,...(history||!cloud.had?{}:{history:{lch:cloud.games}})}},{...changes,history:{lch:list}},parts,id=>safely(()=>keep(now=>{if (id) now.upload=id;else delete now.upload;})));
          return held(syncCloudState(result),list);
        }
        if (!fits) crowded=unsent=true; // the games that do not fit stay here, and the rest goes
        else if (got.moved.games) {changes.history={lch:list};games=list;}
      } else {changes.history={lch:list};games=list;}
    }
    if (!Object.keys(changes).length) return cloud;
    const full={...cloud,payload:{...old,...(cloud.had&&!history?{history:{lch:cloud.games}}:{})}};
    result=await ask(who,syncUploadAction(full,changes),60000);
    if (!Number.isSafeInteger(result?.revision)||result.revision<cloud.revision||result.revision>cloud.revision+1) throw new Error("O serviço retornou uma cópia inválida.");
    const {history:sent,...others}=changes;
    return {...cloud,revision:result.revision,payload:{...old,...others},had:cloud.had||Boolean(sent),games};
  }

  /* ---------- what comes in ---------- */
  const today=()=>new Date().toDateString();
  /* Once a day, before the first change: the device as it was. Of the games, only what the joinings changed since then. */
  async function insure(before) {
    const old=await historyStore.recovery();
    if (old?.games&&(old.day===today()||old.kind==="backup"&&Date.now()-old.at<7*DAY)) return; // the way back of a backup lasts a week
    const row=playerStudy.row()?.value;
    const copy={day:today(),at:Date.now(),values:Object.fromEntries(KEPT.map(key=>[key,key==="lcr"?plain(before??RT):readSaved(key,null)])),study:row?plain({curriculum:row.curriculum,plan:row.plan}):null,games:{added:[],removed:[],changed:{}}};
    await stored("readwrite",store=>{store.put(copy,"syncRecovery");});
  }
  const again=()=>Object.assign(new Error("changed"),{again:true});
  /* Everything that changed here since the snapshot stays: then nothing is written and the joining starts again. */
  async function land(got,from) {
    const {local,changed}=got;
    const written=now=>{now.marks=local.marks;now.rates=local.rates;now.times=local.times;};
    const parts=new Set(changed);
    if (!parts.size) {keep(written);return false;}
    await insure(from.rating);
    if (parts.has("games")) {
      const add=[];
      for (const game of local.games.add) try {validateBackupValues({lch:[plain(game)]});add.push(plain(game));} catch (_) {} // one that this version cannot open stays in the account
      const {remove,change}=local.games;
      if (add.length||remove.length||change.length) await joinHistoryGames(from.revision,{add,remove:remove.map(game=>from.ids.get(game)),
        change:change.map(([game,entries])=>[from.ids.get(game),plain(AccountMerge.write(game,entries))])},(recovery,removed,before)=>{
          const {games}=recovery, born=new Set(games.added);
          games.added.push(...add.map(AccountMerge.gameId));
          games.removed.push(...removed.filter(game=>!born.has(AccountMerge.gameId(game))));
          for (const game of before) {const id=AccountMerge.gameId(game);if (!born.has(id)&&!Object.hasOwn(games.changed,id)) games.changed[id]=game;}
        });
    }
    if (parts.has("lessons")||PLAN.some(key=>Object.hasOwn(local.choices,key)&&local.choices[key]!==from.doc.choices[key])) {
      if (!await playerStudy.put({curriculum:local.lessons,plan:Object.fromEntries(PLAN.filter(key=>Object.hasOwn(local.choices,key)).map(key=>[key,local.choices[key]]))},from.study)) throw again();
    }
    // From here to the end nothing waits: no touch of the person fits in between.
    if (RT!==from.rating||RECORDS.some(key=>localStorage.getItem(key)!==from.raw[key])) throw again();
    const now=state();
    if (["marks","rates","times"].some(key=>JSON.stringify(now[key])!==JSON.stringify(from.state[key]))) throw again();
    const taken={...local.times}, chosen=[];
    for (const key of choiceKeys) {
      if (!Object.hasOwn(local.choices,key)||prefs[key]===local.choices[key]) continue;
      if (!syncOwnLook(key,prefs[key])&&prefAllowed(key,local.choices[key])) chosen.push(key);
      else if (from.state.times[key]) taken[key]=from.state.times[key];else delete taken[key]; // it does not exist here: the choice of the other device goes on being the last
    }
    const values={lc:"lc",library:"lcLibrary",puzzles:"lcPuzzles",repertoire:"lcRepertoire",notebook:"lcNotebook"};
    keep(next=>{written(next);next.times=taken;});
    if (parts.has("chess")) {
      const {n,me}=local.chess;
      RT={...RT,n,me,...(Number.isFinite(RT.form)?{form:Math.max(100,Math.round(RT.form+me-RT.me))}:{})};writeSaved("lcr",RT);
    }
    for (const [part,key] of Object.entries(values)) if (parts.has(part)) {writeSaved(key,local[part]);showStudyRecord(key,plain(local[part]));}
    if (chosen.length) {for (const key of chosen) prefs[key]=local.choices[key];savePrefs(null,true);applyPrefs();}
    playerStudy.notify(null,true); // the other tabs read it again
    paint(chosen);
    return true;
  }
  /* What is on the screen shows what came, without moving who is reading or writing. */
  function paint(chosen=[]) {
    try {
      const inside=box=>box?.contains(document.activeElement)&&document.activeElement.matches("input,textarea,select");
      if (tab==="config") {
        if (chosen.includes("language")&&!inside($("#settings"))) showSettings();
        else for (const input of $$("#settings [data-pref]")) if (prefOf(input)!==prefs[input.dataset.pref]) showPref(input);
      } else if (tab==="hist") {if (!inside($("#hl"))) void hist();}
      else if (tab==="aprender") {if (!inside($("#learnMenu"))) {const top=$("#appMain").scrollTop;renderLearnMenu();$("#appMain").scrollTop=top;}}
      else if (tab==="profile") renderPlayerProfile();
      if (chosen.length&&tab!=="config") draw();
    } catch (error) {console.warn("sync",error.message);}
  }

  let waiting=false, watch=0;
  // Something is there and could not come in, or there is a question to make: when the lesson, the game or the window ends.
  function later(ready,work) {
    clearInterval(watch);
    watch=setInterval(()=>{if (!account()) clearInterval(watch);else if (ready()) {clearInterval(watch);work();}},1500);
  }
  function hold() {waiting=true;later(()=>quiet()&&!appShell.full()&&!document.hidden,()=>plan(0));}

  /* ---------- the joining ---------- */
  function stopped() {
    keep(now=>{now.on=false;now.erased=true;});
    throw Object.assign(new Error("erased"),{erased:true});
  }
  async function joinCopy(who,look,version) {
    for (let turn=0;turn<6;turn++) {
      if (!base.cloud||turn||look&&version!==base.cloud.revision) {
        const cloud=await readCopy(who);
        if (base.cloud&&!empty(base.cloud)&&empty(cloud)&&cloud.revision>base.cloud.revision) stopped();
        const news=cloud!==base.cloud;base.cloud=cloud;
        if (news) await saveCopy(true);
      }
      const open=quiet(), from=await snapshot(), cloud=base.cloud;
      const got=AccountMerge.join(from.doc,theirs(cloud),base.seen,{now:Date.now(),device:from.state.device,language:uiLanguage,tools});
      crowded||=got.full;
      if (!same(who)||!mine()) return;
      try {
        if (open) {
          const came=await land(got,from), first=begun===who.key;begun="";
          if (came&&first) accountPeople.tellTabs(); // the other tabs opened again before it arrived, and would stay empty
        }
        else {
          if (got.changed.length) hold();
          keep(now=>{now.times=got.hold.times;now.rates=got.hold.rates;});
        }
      } catch (error) {if (error.again) continue;throw error;}
      if (got.moved.games||got.moved.rest.length) {
        try {base.cloud=await writeCopy(who,cloud,got);}
        catch (error) {if (CHANGED.test(error.message)) continue;throw error;}
      }
      const games=base.cloud.games!==cloud.games, moved=base.cloud!==cloud;
      // Only now: the account answered that it has it too. Written before, a fall in between would make the old text of the account look new.
      const seen=unsent?{...got.seen,a:base.seen.a??{}}:got.seen;unsent=false;
      if (open) {if (!moved&&AccountMerge.same(base.seen,seen)) return;base.seen=seen;} else if (!moved) return;
      await saveCopy(games);
      return;
    }
    throw new Error("busy");
  }
  /* How each line is read and written. Both answer {revision}, and the first one also what is there. */
  const read=(who,id,at)=>id==="vault"?files(who).read(at??null):ask(who,{type:id+"Read"});
  const write=(who,id,at,progress)=>id==="vault"?files(who).write(progress,at):ask(who,{type:id+"Write",revision:at.revision,progress},60000);
  /* With the files on the server, the English line is only what the versions up to 1.3.5 read and write. What they did comes in first, and what is
     whole goes to the files; and while one of them is in use, their copy goes on being written, as much as fits in it. 90 days after the last
     one wrote, that copy becomes almost nothing: half a megabyte for each account is what the database cannot hold. */
  const OLD=90, dayNow=()=>Math.floor(Date.now()/864e5), stamp=(revision,day)=>revision.toString(36).padStart(8,"0")+"."+day.toString(36).padStart(4,"0");
  function lastOld(at) {
    if (!at?.copy) return 0;
    const [revision,day]=String(at.copy.M?.cofre??"").split(".").map(part=>parseInt(part,36));
    return revision===at.revision&&Number.isSafeInteger(day)?day:Number.isFinite(Date.parse(at.when))?Math.floor(Date.parse(at.when)/864e5):dayNow();
  }
  async function tellOld(who) {
    const at=base.lines.english, day=lastOld(at);
    const kept=base.lines.vault, gone=dayNow()-day>OLD;
    if (missing.has("vault")||!day||!kept?.copy||kept.read!==kept.revision||at.read!==at.revision||!same(who)||!mine()) return;
    const send=syncCourse.vault.old(stamp(at.revision+1,day),gone);
    if (!send||syncCourse.english.same(send,at.copy)) return;
    const result=await write(who,"english",at,send).catch(error=>{if (CHANGED.test(error.message)) {plan(1000,true);return null;}throw error;});
    if (result?.revision!==at.revision+1) return;
    base.lines.english={revision:result.revision,copy:plain(send),read:result.revision,when:at.when};await saveLine("english");
  }
  async function joinLine(who,id,look,version) {
    const oldOnly=id==="english"&&!missing.has("vault");
    const source=syncCourse[oldOnly?"vault":id]; // with the files, nothing is measured by what fits in the old copy
    if (missing.has(id)) return;
    for (let turn=0;turn<5;turn++) {
      let at=base.lines[id];
      if (!at||turn||look&&version!==at.revision) {
        const answer=await read(who,id,at);
        if (answer?.missing) {missing.add(id);return;}
        if (!Number.isSafeInteger(answer?.revision)||answer.revision<0) throw new Error("O serviço retornou uma cópia inválida.");
        const copy=source.account(answer.progress);
        if (at?.copy&&!copy&&answer.revision>at.revision) {
          if (oldOnly) await clearFiles(who); // an old version took the copy out of the account, and does not know the files
          stopped();
        }
        if (!at||at.revision!==answer.revision||answer.pile?.heal) {
          at=base.lines[id]={revision:answer.revision,copy,read:at?.read??-1,...(answer.pile?{pile:answer.pile}:{}),...(answer.updated_at?{when:answer.updated_at}:{})};await saveLine(id);
        }
      }
      const has=at.read===at.revision;
      if (oldOnly&&(has||!at.copy)) {at.read=at.revision;return;}
      const own=await source.own();
      if (has&&!at.pile?.heal&&(own?source.same(own,at.copy):!at.copy)) return;
      if (!same(who)||!mine()) return;
      let send=own;
      if (source.can()) {
        if (at.copy) {
          if ((id==="english"||id==="vault")&&!source.same(own,at.copy)) await insure();
          send=await source.join(at.copy,hour());
        }
        base.lines[id]=at={...at,read:at.revision};
      } else if (!has) {hold();return;}
      if (oldOnly||!send||!at.pile?.heal&&source.same(send,at.copy)) {await saveLine(id);return;}
      let result;
      try {result=await write(who,id,at,send);}
      catch (error) {if (CHANGED.test(error.message)||id==="vault"&&error.status===409) continue;throw error;}
      if (result?.revision!==at.revision+1) {if (result?.revision!==at.revision) throw new Error("O serviço retornou uma cópia inválida.");}
      base.lines[id]={revision:result.revision,copy:plain(send),read:result.revision,...(result.pile?{pile:result.pile}:{})};source.told?.(send);
      await saveLine(id);return;
    }
    throw new Error("busy");
  }
  /* After a backup or a recovery the device is another one: nothing it had is taken as seen, and what the person brought back is alive again. */
  async function restored() {
    const marker=restoreMarker(), now=state();
    if ((now.marker??null)===marker&&(healed||!damagedSaved.length)) return;
    healed=true;
    const first=!Object.hasOwn(now,"marker"), from=first?null:await snapshot();
    base.seen={};for (const id of LINES) if (base.lines[id]) base.lines[id].read=-1;
    keep(next=>{
      next.marker=marker;
      if (first) return;
      next.rates={};
      const alive=new Set(from.doc.games.map(AccountMerge.gameId)), g={...next.marks.g}, i={...next.marks.i};
      for (const id of alive) if (g[id]>0) g[id]=-AccountMerge.after(g[id],Date.now());
      for (const item of [...from.doc.notebook,...from.doc.repertoire,...from.doc.repertoire.flatMap(group=>group.lines)]) if (i[item.id]?.[1]) i[item.id]=[AccountMerge.after(i[item.id][0],Date.now()),""];
      next.marks={g,i};
      for (const key of Object.keys(from.doc.choices)) next.times[key]=AccountMerge.after(next.times[key],Date.now());
    });
    await saveCopy(false);
  }
  let opened=null; // looked at once, before the person changes anything
  let healed=false; // a record that could not be read was put aside when the app opened: once is enough

  /* ---------- whose progress is it? ---------- */
  async function adopt(who) {
    const now=state();
    if (now.owner!==who.key||now.erased) {
      await forget(who.key);
      keep(next=>{next.rates={};});
    }
    keep(next=>{next.owner=who.key;next.on=true;delete next.erased;delete next.asked[who.key];if (!Object.hasOwn(next,"marker")) next.marker=restoreMarker();});
  }
  /* An account with nothing yet, on a device with nothing: what comes from now on is of this account, and it is on without a question.
     Nothing is sent before there is something ("fresh"). */
  async function start(who) {await adopt(who);keep(next=>{next.fresh=1;});vacant=who.key;}
  function refuse(who) {keep(now=>{now.asked[who.key]=1;});shows();}
  const WHOSE={title:"Este progresso é seu?",yes:"É meu, juntar",no:"Não é meu"};
  const QUESTIONS={
    keep:{title:"Guardar seu progresso na conta?",text:"Partidas, estudos, inglês e ajustes vão para a sua conta, e os seus aparelhos ficam iguais sozinhos. Você desliga quando quiser, em Sincronização.",yes:"Guardar",no:"Agora não"},
    whose:{...WHOSE,text:"Este aparelho já tem partidas ou estudos, e a sua conta também. Se for seu, os dois se juntam. Se não for, fica guardado para quem usa o app sem conta, e você vê o seu."},
    erased:{title:"Continuar guardando na conta?",text:"A cópia da conta foi apagada em outro aparelho. O que está neste aparelho continua aqui.",yes:"Continuar",no:"Parar"}
  };
  async function question(who,which) {
    const answer=await appAsk(QUESTIONS[which]);
    if (!same(who)) return null;
    if (answer!==true) {refuse(who);return false;}
    return true;
  }
  let manual=false;
  /* The progress on this device is of another account, or the one of this account is in its drawer: each one with their own. Needs no network. */
  async function hand(who) {
    const now=state();
    if (now.owner===who.key||accountPeople.joining(who.key)) return false;
    const any=worked(await snapshot());
    if (!await accountPeople.has(who.key)&&!(now.owner&&any)) return false;
    await accountPeople.turn(who.key,{nobody:!any});return true;
  }
  /* Who used the app without an account finds their own again when the account that came later leaves. */
  async function signedOut(key) {
    // An account that never had anything takes nothing from who comes next.
    if (state().owner===key&&state().fresh&&!worked(await snapshot())) orphan(key);
    if (!account()&&state().owner===key&&await accountPeople.has("")) await accountPeople.turn("",{tell:false});
  }
  /* The account no longer exists: what is here goes on being of who is here, and may go to another account. */
  function orphan(key) {if (state().owner===key) keep(now=>{now.owner=null;now.on=false;delete now.erased;delete now.fresh;});}
  /* True when this device may join the account. The device that has nothing just receives; the person is asked once in the other cases. */
  async function claim(who) {
    const now=state();
    // A question waits for the screen, and the screen is looked at again when it is ready: while the server answered, a game may have begun.
    const waits=()=>!manual&&!free()&&(later(free,()=>plan(0,true)),true);
    if (waits()) return false;
    if (now.owner===who.key&&now.erased) {
      if (now.asked[who.key]) return false;
      if (!manual&&(waits()||!await question(who,"erased"))) return false;
      await adopt(who);return true;
    }
    if (await hand(who)) return "handed";
    if (accountPeople.joining(who.key)) {await adopt(who);accountPeople.joined();return true;}
    const from=await snapshot(), any=worked(from);
    // Nothing here and nothing there the last time: the numbers are enough to know that it is still so.
    if (vacant===who.key&&!any&&!manual) {const numbers=await versions(who);if (numbers&&!Object.values(numbers).some(Boolean)) return "blank";}
    vacant="";await forget(who.key);
    base.cloud=await readCopy(who);
    if (VaultFormat.able()&&!silent) await versions(who);     // does this server have the files?
    for (const id of ["english","vault","days"]) {
      if (missing.has(id)) continue;
      const answer=await read(who,id).catch(error=>{if (error.vault!=="newer") throw error;outdated=true;broken[id]=2;return null;});
      if (answer?.missing) missing.add(id);
      else if (Number.isSafeInteger(answer?.revision)) base.lines[id]={revision:answer.revision,copy:syncCourse[id].account(answer.progress),read:-1,...(answer.pile?{pile:answer.pile}:{}),...(answer.updated_at?{when:answer.updated_at}:{})};
    }
    const has=outdated||!empty(base.cloud)||["english","vault","days"].some(id=>Boolean(base.lines[id]?.copy)), kept=base;
    const created=now.created===who.key;
    if (created) keep(next=>{delete next.created;});
    if (!any) {if (!has) {await start(who);return "blank";}}
    else if (!has) {
      if (!manual&&!created&&(waits()||!await question(who,"keep"))) return false;
      if (created) tellOn();
    }
    else if (!known(from)) {
      if (waits()) return false;
      const answer=await appAsk(QUESTIONS.whose);
      if (!same(who)||answer===null) return false;
      if (!answer) {await accountPeople.turn(who.key);return "handed";}
    }
    // Who had sent only a part never chose to send the rest.
    else if (from.doc.games.length&&!base.cloud.had||from.doc.notebook.length&&!base.cloud.payload.notebook) {if (!manual&&(waits()||!await question(who,"keep"))) return false;}
    else if (!manual) tellOn();
    await adopt(who);base=kept;
    return true;
  }
  const tellOn=()=>appNotice.show({id:"syncNotice",icon:"check",stay:true,title:uiText("Sua conta sincroniza sozinha"),body:uiText("O que você faz em um aparelho aparece no outro. Toque para ver ou desligar."),act:()=>void openSync()});
  /* A game played here or a note written here is on both sides: it is the same person. An imported game, a game against someone in the same house,
   * a study that came in a file and the minute of a lesson may be the same for two people: with only those, the person is asked. */
  function known({doc}) {
    const other=theirs(base.cloud), names=new Set(other.games.map(AccountMerge.gameId)), items=new Set([...other.notebook,...other.repertoire].map(item=>item.id));
    return doc.games.some(game=>game.playedAt&&game.variant!=="pgn"&&!game.lanMatch&&names.has(AccountMerge.gameId(game)))||
      [...doc.notebook,...doc.repertoire].some(item=>!item.documentOrigin&&items.has(item.id));
  }

  /* ---------- when ---------- */
  let outdated=false; // a newer version of the app wrote the English in the account: this one neither reads it nor writes over it
  const broken={}; // twice wrong, it waits for the next opening of the app
  let begun=""; // the account that has just come in here: its progress is still on the way
  let arriving=false, entering=false; // someone came in a moment ago, and the first look at what the account has
  let vacant=""; // the account that had nothing, on a device that has nothing
  let timer=0, first=0, running=null, more=false, looking=true, told=null, fails=0, until=0, status="", why="", done=0, person=null;
  function plan(wait,look=false) {
    looking||=look;clearTimeout(timer);
    timer=setTimeout(go,Math.max(wait,until-performance.now()));
  }
  // One request for each puzzle would spend the month of the server: in the middle of a streak it only waits.
  const streak=()=>!document.hidden&&(tab==="aprender"&&Boolean(puzzle||studio||master||openingLessonActive())||appShell.full());
  function go() {
    if (first&&!looking&&performance.now()-first<STREAK&&streak()) {timer=setTimeout(go,1500);return;}
    void run();
  }
  function touch() {
    if (!account()) return;
    const now=performance.now();first||=now;
    plan(Math.max(0,Math.min(SOON,first+LATEST-now)));
  }
  const off=who=>{const now=state();return now.owner===who.key?!now.on&&(!now.erased||Boolean(now.asked[who.key])):!now.owner&&Boolean(now.asked[who.key]);};
  /* record: the numbers the server just said, when it was the server that called. */
  async function run(heard=null) {
    if (running) {more=true;if (heard) {looking=true;}return running;}
    const who=account();
    clearTimeout(timer);first=0;
    if (!who||!historyStore||off(who)) {arriving=false;disconnect();shows("");return false;}
    if (!navigator.onLine) {arriving=false;
      looking=true;shows("offline");
      if (state().owner&&state().owner!==who.key) {if (free()) await hand(who).catch(error=>console.warn("sync",error.message));else later(free,()=>plan(0,true));}
      return false;
    }
    const look=looking;looking=more=false;
    if (heard&&base?.owner===who.key&&LINES.every(id=>missing.has(id)||heard[id]===(base.lines[id]?.revision??0))&&heard.copy===(base.cloud?.revision??0)&&!waiting) return true;
    const work=async()=>{
      waiting=false;crowded=false;
      if (state().owner!==who.key||!state().on) {const own=await claim(who);if (own!==true) return own||"asked";}
      if (state().fresh) {
        // Someone who has just come in, with nothing here and nothing there: an empty copy would make their other device ask whose it is.
        if (!worked(await snapshot())) {const numbers=await versions(who);if (numbers&&!Object.values(numbers).some(Boolean)) {vacant=who.key;return "blank";}}
        keep(now=>{delete now.fresh;});begun=who.key;
      }
      await opened;
      await remembered(who.key);
      await restored();
      const numbers=look?heard??await versions(who):null;
      let wrong=null;
      for (const id of ["copy",...LINES]) {
        if (broken[id]>1) continue;
        try {
          if (id==="copy") await joinCopy(who,look,numbers?.copy);else await joinLine(who,id,look,numbers?.[id]);
          delete broken[id];
        } catch (error) {
          // A copy that cannot be read holds only itself; the network, the session and the space hold everything.
          if (error.name!=="Error"||error.status||error.erased||error.full||error.message==="busy") throw error;
          if (error.vault==="newer") {outdated=true;broken[id]=2;continue;}
          broken[id]=(broken[id]??0)+1;wrong??=error;console.warn("sync",id,error.message);
        }
      }
      if (!wrong) await tellOld(who);
      if (wrong) throw wrong;
      return "done";
    };
    entering=state().owner!==who.key||!state().on||Boolean(state().fresh);
    arriving=false;shows("working");
    running=(async()=>{
      try {
        const result=navigator.locks?await navigator.locks.request(LOCK,{ifAvailable:true},held=>held?work():"held"):await work();
        entering=false;
        if (result==="held") {looking||=look;plan(5000);shows("");return false;}
        fails=until=0;
        if (result==="done") {done=Date.now();shows(outdated?"outdated":crowded?"full":waiting?"waiting":"done");connect();}
        else {shows("");if (result==="blank") connect();}
        return result==="done";
      } catch (error) {
        entering=false;looking=true;why=String(error.message).slice(0,200);
        if (error.erased) {shows("");plan(500);return false;}
        if (error.name==="AbortError"&&!same(who)) {shows("");return false;}
        if (error.full||error.name==="QuotaExceededError") {shows(error.full?"full":"space");until=performance.now()+SAFE;return false;}
        // The plan of the server ran out: to insist brings nothing, and the return of the person to the app tries once.
        if (error.status===402) {fails++;until=performance.now()+SPENT;shows("limit");plan(SPENT,true);return false;}
        fails++;const wait=Math.max((error.seconds??0)*1000,Math.min(900000,15000*2**(fails-1)))*(.8+Math.random()*.4);
        until=performance.now()+wait;
        shows(navigator.onLine?"failed":"offline");
        if (error.status!==401) plan(wait,true);
        else if (same(who)) roomSessionOver(who.session);
        return false;
      }
    })();
    try {return await running;}
    finally {running=null;if (more&&!fails) plan(300);}
  }

  /* ---------- the server says that something changed ---------- */
  let line=null, poll=0;
  function disconnect() {
    clearInterval(poll);poll=0;
    if (!line) return;
    const {socket,beat,limit}=line;line=null;clearInterval(beat);clearTimeout(limit);socket.close();
  }
  function connect() {
    const who=account();
    if (document.hidden||!who||!mine()&&vacant!==who.key) return disconnect(); // vacant: another device may be the first to save
    if (!poll&&!silent) {let last=Date.now();poll=setInterval(()=>{
      // A game over the internet uses its own line and goes first.
      if (roomRealtime&&line) {const {socket,beat,limit}=line;line=null;clearInterval(beat);clearTimeout(limit);socket.close();}
      if (Date.now()-last<(line?.ready?SAFE:POLL)-500) return;
      last=Date.now();plan(0,true);
    },POLL);}
    if (silent||roomRealtime||!onlineRoom.config?.realtime||typeof WebSocket!=="function"||line&&line.token===who.session.token||line?.retry>performance.now()) return;
    if (line) {const old=line;line=null;clearInterval(old.beat);clearTimeout(old.limit);old.socket.close();}
    const url=new URL("/realtime/v1/websocket",onlineRoom.config.url), topic="realtime:lance-sync";
    url.protocol="wss:";url.search=new URLSearchParams({apikey:onlineRoom.config.key,vsn:"1.0.0"});
    let socket, count=1, outstanding="";
    try {socket=new WebSocket(url);} catch (_) {return;}
    const here=line={socket,token:who.session.token,ready:false,beat:0,limit:0};
    const send=(to,event,payload,ref)=>socket.send(JSON.stringify({topic:to,event,payload,ref}));
    // Without a line it goes on by reading every half a minute, and tries again when it reads.
    const lost=()=>{if (line!==here) return;line=null;clearInterval(here.beat);clearTimeout(here.limit);socket.close();};
    here.limit=setTimeout(lost,10000);
    socket.addEventListener("close",lost);
    socket.addEventListener("open",()=>{
      if (line!==here) return;
      send(topic,"phx_join",{access_token:here.token,config:{broadcast:{ack:false,self:false},presence:{enabled:false},
        postgres_changes:["INSERT","UPDATE"].map(event=>({event,schema:"public",table:"sync_updates",filter:"player_id=eq."+who.id}))}},"1");
      socialWatch.join(send,who.id,here.token);socialWatch.keep(); // the calls of friends come over the same line
      here.beat=setInterval(()=>{if (outstanding||socket.readyState!==WebSocket.OPEN) return lost();outstanding=String(++count);send("phoenix","heartbeat",{},outstanding);},25000);
    });
    socket.addEventListener("message",({data})=>{
      if (line!==here||typeof data!=="string"||data.length>65536) return;
      let message;try {message=JSON.parse(data);} catch (_) {return;}
      if (message?.topic==="phoenix"&&message.event==="phx_reply"&&message.ref===outstanding) outstanding="";
      if (socialWatch.hears(message,who.id)||message?.topic!==topic) return;
      if (message.event==="phx_error"||message.event==="phx_close") return lost();
      if (message.event==="phx_reply"&&message.ref==="1") {
        if (message.payload?.status!=="ok") return lost();
        clearTimeout(here.limit);here.ready=true;plan(200,true); // what changed before the line was open
      } else if (message.event==="postgres_changes"&&here.ready) {
        const numbers=message.payload?.data?.record;
        if (numbers?.player_id!==who.id||!["copy",...LINES].every(id=>id==="vault"&&missing.has(id)||Number.isSafeInteger(numbers[id]))) return;
        looking=true;void run(numbers);
      }
    });
  }

  /* ---------- what the person sees ---------- */
  const SAYS={working:"Sincronizando…",offline:"Sem internet. Vai sozinho depois.",limit:"O servidor chegou ao limite por agora. Tudo fica guardado neste aparelho e vai para a conta depois.",failed:"Não deu certo agora. O app tenta de novo sozinho.",waiting:"Chegou algo de outro aparelho. Entra quando você terminar o que está fazendo.",
    outdated:"Atualize o LanceMate neste aparelho para receber o inglês da conta. O que está aqui continua guardado.",
    full:"A conta está cheia. O que não coube continua neste aparelho.",space:"Falta espaço neste aparelho para receber o que está na conta."};
  function says() {
    const who=account(), now=state();
    if (!who) return "";
    if (off(who)||now.owner===who.key&&!now.on) return uiText("Desligada neste aparelho");
    if (seeking()) return uiText("Buscando seu progresso…");
    if (status!=="done"&&SAYS[status]) return uiText(SAYS[status]);
    if (now.owner!==who.key) return uiText("Falta confirmar de quem é o progresso deste aparelho.");
    if (now.fresh) return uiText("Ligada. O que você fizer fica guardado na conta.");
    if (!done) return uiText("Ligada");
    const at=new Date(done);
    return Date.now()-done<120000?uiText("Sincronizado agora"):uiText("Sincronizado às {time}",{time:at.toLocaleTimeString(uiLanguage,{hour:"2-digit",minute:"2-digit"})});
  }
  /* The first look at an account that has just come in: nobody knows yet what is there. */
  const seeking=()=>{const who=account();return Boolean(who)&&!off(who)&&(entering||arriving);};
  function shows(next=status) {status=next;tell();for (const node of $$("[data-sync-line]")) {const text=says();if (node.textContent!==text) node.textContent=text;}}
  const tell=()=>window.dispatchEvent(new Event("lance-sync"));
  async function turn(on) {
    const who=account();
    if (!who) return false;
    if (!on) {keep(now=>{if (now.owner===who.key) now.on=false;now.asked[who.key]=1;});waiting=false;disconnect();shows("");return true;}
    keep(now=>{delete now.asked[who.key];if (now.owner===who.key&&!now.erased) now.on=true;});
    return again_();
  }
  async function again_() {
    if (running) await running.catch(()=>{});
    manual=true;looking=true;fails=until=0;for (const id of Object.keys(broken)) delete broken[id];
    try {return await run();} finally {manual=false;}
  }
  /* Before leaving the account: what waits goes now. True when the account has everything that this device had to send. */
  async function settle(wait=6000) {
    if (!mine()) return true;
    const sent=(async()=>{
      if (state().fresh&&!worked(await snapshot())) return true;
      if (running) await running.catch(()=>{});
      if (first||more||status!=="done"){until=0;await run();}
      return status==="done"&&!first&&!more;
    })();
    return Promise.race([sent.catch(()=>false),new Promise(done=>setTimeout(done,wait,false))]);
  }
  /* Takes the copy out of the account. The other devices stop and ask; what is in each one stays. */
  async function erase() {
    const who=account();
    if (!who) return;
    if (running) await running.catch(()=>{});
    keep(now=>{now.owner=who.key;now.on=false;now.erased=true;now.asked[who.key]=1;});disconnect();
    for (const id of LINES) {
      if (id==="vault") {
        if (!missing.has(id)) await clearFiles(who);
        continue;
      }
      const answer=await ask(who,{type:id+"Read"});
      if (answer?.progress) await ask(who,{type:id+"Delete",revision:answer.revision});
    }
    const cloud=await ask(who,{type:"syncRead"});
    if (Object.keys(cloud.payload??{}).length) await ask(who,{type:"syncDelete",revision:cloud.revision});
    await forget(who.key);shows("");
  }

  Object.assign(UI_MESSAGES,{
    "Sair agora?":["Sign out now?","¿Cerrar sesión ahora?"],"Ficar":["Stay","Quedarme"],
    "Parte do que você fez ainda não foi para a sua conta. Fica guardada neste aparelho e vai quando você entrar de novo nele.":["Part of what you did has not gone to your account yet. It stays on this device and goes when you sign in on it again.","Parte de lo que hiciste aún no fue a tu cuenta. Queda guardada en este dispositivo y va cuando vuelvas a entrar en él."]
  });
  document.addEventListener("visibilitychange",()=>{
    if (!account()) return;
    if (document.hidden) {disconnect();if (first||more) void run();}
    else {if (fails) until=0;plan(300,true);}
  });
  window.addEventListener("online",()=>{fails=until=0;if (account()) plan(1000,true);});
  window.addEventListener("offline",()=>{disconnect();shows("offline");});

  document.addEventListener("DOMContentLoaded",()=>{opened=historyReady.then(older).catch(()=>{});},{once:true});
  return Object.freeze({touch,settle,signedOut,orphan,key:()=>account()?.key??"",mine,says,turn,erase,run:again_,on:()=>mine(),seeking,
    /* The switch: on for every account whose person did not turn it off, also while its progress is on the way. */
    wanted:()=>{const who=account();return Boolean(who)&&!off(who);},
    /* A copy to look after: there is one in the account, or something of this device already went. */
    kept:()=>{const who=account();return Boolean(who)&&state().owner===who.key&&!state().fresh&&!state().erased&&!seeking();},
    /* The account was created here, by who is here: what is on this device goes with it, unless it is of another account. */
    created() {const who=account();if (who) keep(now=>{now.created=who.key;delete now.asked[who.key];});if (who) plan(300,true);return Boolean(who);},state:()=>({status,why:fails?why:"",done,waiting,fails,line:Boolean(line?.ready)}),
    /* An account opened: a new one, or the same after the app opened. */
    arrived() {setTimeout(()=>{const who=account();if (who&&person!==who.session) {person=who.session;fails=until=0;if (!running) status="";plan(700,true);}else {arriving=false;tell();}},500);arriving=true;tell();},
    /* The marks of what the person deletes, written before it goes. They stay with or without an account. */
    gone(game) {
      keep(now=>{const id=AccountMerge.gameId(game), g={...now.marks.g,[id]:AccountMerge.after(Math.abs(now.marks.g?.[id]??0),Date.now())};
        now.marks={...now.marks,g:Object.fromEntries(Object.entries(g).sort(([,a],[,b])=>Math.abs(b)-Math.abs(a)).slice(0,MOST))};});
      touch();
    },
    items(before,after) {
      const left=new Set(after.map(item=>item.id)), out=before.filter(item=>!left.has(item.id));
      if (out.length) keep(now=>{const i={...now.marks.i};for (const item of out) i[item.id]=[AccountMerge.after(i[item.id]?.[0]??0,Date.now()),AccountMerge.mark(item)];
        now.marks={...now.marks,i:Object.fromEntries(Object.entries(i).sort(([,a],[,b])=>b[0]-a[0]).slice(0,MOST))};});
      touch();
    },
    chose(keys) {const now=keys.filter(key=>choiceKeys.includes(key)||PLAN.includes(key));if (now.length) {safely(()=>keep(next=>{for (const key of now) next.times[key]=AccountMerge.after(next.times[key],Date.now());}));touch();}},
    stop() {keep(now=>{now.on=false;if (now.owner) now.asked[now.owner]=1;});disconnect();}});
})();

/* The window: one line that says how it is, the switch, and the two things that are rarely needed. */
async function openSync() {
  const modal=openSocialDialog("Sincronização"), body=modal.querySelector(".social-content"), status=modal.querySelector(".social-status");
  modal.classList.add("social-b32","account-sync-dialog");
  if (!onlineRoom.session) return modal;
  body.innerHTML='<p class="sync-line" role="status" data-sync-line></p><label class="sync-switch switch-row"><span>'+uiText("Sincronizar sozinho")+'<small>'+uiText("O que você faz em um aparelho aparece nos outros. Eles se juntam, e nada é trocado.")+'</small></span><input type="checkbox" role="switch" id="syncOn"></label>'+
    '<button type="button" class="primary" id="syncNow">'+uiText("Sincronizar agora")+'</button>'+
    '<p class="sync-note">'+uiText("Ficam só neste aparelho: o tamanho da letra, o modo claro ou escuro, os sons, as suas imagens de peças e tabuleiro e alguns ajustes da tela.")+'</p>'+
    '<button type="button" id="syncBack" hidden>'+uiText("Recuperar dados de antes da sincronização")+'</button>'+
    // Deleting stays apart, folded, and only when there is something to delete.
    '<details class="sync-delete" hidden><summary>'+uiText("Apagar a cópia da conta")+'</summary><p class="sync-note">'+uiText("Tudo o que está sincronizado sai da conta, e a sincronização desliga. O que está em cada aparelho continua.")+'</p><button type="button" class="account-danger" id="syncDelete">'+uiText("Apagar cópia na conta")+'</button></details>';
  const line=body.querySelector("[data-sync-line]"), on=body.querySelector("#syncOn"), now=body.querySelector("#syncNow"), back=body.querySelector("#syncBack"), remove=body.querySelector(".sync-delete");
  let working=false;
  const show=()=>{
    line.textContent=accountSync.says();on.checked=accountSync.wanted();remove.hidden=!accountSync.kept();
    now.hidden=!on.checked||accountSync.seeking();if (!working) on.disabled=accountSync.seeking();
  };
  // The window follows what happens while it is open.
  const follow=()=>{if (modal.isConnected&&modal.open) show();else window.removeEventListener("lance-sync",follow);};
  window.addEventListener("lance-sync",follow);
  const busy=async work=>{
    const controls=[on,now,back,body.querySelector("#syncDelete")];working=true;for (const control of controls) control.disabled=true;status.textContent="";
    try {await work();} catch (error) {if (modal.open) status.textContent=errorText(error);}
    finally {working=false;for (const control of controls) control.disabled=false;if (modal.open) show();}
  };
  show();
  on.onchange=()=>busy(()=>accountSync.turn(on.checked));
  now.onclick=()=>busy(()=>accountSync.run());
  body.querySelector("#syncDelete").onclick=async()=>{
    if (await appAsk({title:"Apagar os dados da conta?",text:"Tudo o que está sincronizado sai da conta, e a sincronização desliga. O que está em cada aparelho continua.",yes:"Apagar"}))
      await busy(async()=>{await accountSync.erase();status.textContent=uiText("Cópia apagada da conta.");});
  };
  void accountPeople.others(accountSync.key()).then(([one])=>{
    if (!one||!modal.open) return;
    const mine=document.createElement("button");mine.type="button";mine.id="syncMine";mine.textContent=uiText("É meu também, juntar");
    const words=document.createElement("p");words.className="sync-note";words.textContent=uiText("Este aparelho guarda também o progresso de outra pessoa.");back.before(words,mine);
    mine.onclick=async()=>{
      if (await appAsk({title:"Juntar com o seu?",text:"Só faça isso se os dois forem seus. Depois de juntar, não dá para separar.",yes:"É meu, juntar"})!==true) return;
      await busy(async()=>{if (!await accountSync.settle(20000)||!accountSync.mine()) throw new Error("Primeiro o seu progresso precisa estar todo na conta. Confira a internet e tente de novo.");await accountPeople.turn(one.name,{mine:accountSync.key(),tell:false});});
    };
  }).catch(()=>{});
  back.onclick=()=>void askSyncUndo(text=>{status.textContent=text;});
  syncRecovery().then(value=>{back.hidden=!value;}).catch(()=>{});
  return modal;
}
async function askSyncUndo(report) {
  const backup=(await syncRecovery().catch(()=>null))?.kind==="backup";
  if (!await appAsk(!backup?{title:"Voltar ao que era antes?",text:"A sincronização desliga neste aparelho. As partidas novas ficam; anotações, puzzles e inglês de depois saem. O mesmo botão desfaz.",yes:"Restaurar"}:
    accountSync.on()?{title:"Desfazer a restauração?",text:"A sincronização desliga neste aparelho. As partidas novas ficam; anotações, puzzles e inglês de depois saem. O mesmo botão desfaz.",yes:"Restaurar"}:
    {title:"Desfazer a restauração?",text:"As partidas novas ficam; anotações, puzzles e inglês de depois saem. O mesmo botão desfaz.",yes:"Restaurar"})) return;
  try {await withUpdateFileOperation(undoSyncImport);accountPeople.opened();}
  catch (error) {report(errorText(error));}
}
Object.assign(UI_MESSAGES,{
  "Volta este aparelho a como estava antes de se juntar com os outros.":["Takes this device back to how it was before it was joined with the others.","Vuelve este dispositivo a como estaba antes de unirse con los otros."],
  "Guardar seu progresso na conta?":["Keep your progress in your account?","¿Guardar tu progreso en la cuenta?"],
  "Partidas, estudos, inglês e ajustes vão para a sua conta, e os seus aparelhos ficam iguais sozinhos. Você desliga quando quiser, em Sincronização.":["Games, studies, English and settings go to your account, and your devices stay the same by themselves. You can turn it off whenever you want, in Sync.","Las partidas, los estudios, el inglés y los ajustes van a tu cuenta, y tus dispositivos quedan iguales solos. Lo desactivas cuando quieras, en Sincronización."],
  "Guardar":["Keep","Guardar"],
  "Este progresso é seu?":["Is this progress yours?","¿Este progreso es tuyo?"],
  "É meu, juntar":["It is mine, join it","Es mío, unir"],
  "Não é meu":["It is not mine","No es mío"],
  "Este aparelho já tem partidas ou estudos, e a sua conta também. Se for seu, os dois se juntam. Se não for, fica guardado para quem usa o app sem conta, e você vê o seu.":["This device already has games or studies, and so does your account. If it is yours, the two are joined. If not, it is kept for whoever uses the app without an account, and you see yours.","Este dispositivo ya tiene partidas o estudios, y tu cuenta también. Si es tuyo, los dos se unen. Si no, queda guardado para quien usa la app sin cuenta, y tú ves el tuyo."],
  "Continuar guardando na conta?":["Keep saving to the account?","¿Seguir guardando en la cuenta?"],
  "A cópia da conta foi apagada em outro aparelho. O que está neste aparelho continua aqui.":["The copy in the account was deleted on another device. What is on this device stays here.","La copia de la cuenta se borró en otro dispositivo. Lo que está en este dispositivo sigue aquí."],
  "Parar":["Stop","Parar"],
  "Sua conta sincroniza sozinha":["Your account syncs by itself","Tu cuenta se sincroniza sola"],
  "O que você faz em um aparelho aparece no outro. Toque para ver ou desligar.":["What you do on one device shows on the other. Tap to see it or turn it off.","Lo que haces en un dispositivo aparece en el otro. Toca para verlo o desactivarlo."],
  "Sincronizando…":["Syncing…","Sincronizando…"],
  "Sem internet. Vai sozinho depois.":["No internet. It goes by itself later.","Sin internet. Va solo después."],
  "O servidor chegou ao limite por agora. Tudo fica guardado neste aparelho e vai para a conta depois.":["The server has reached its limit for now. Everything is kept on this device and goes to the account later.","El servidor llegó a su límite por ahora. Todo queda guardado en este dispositivo y va a la cuenta después."],
  "Não deu certo agora. O app tenta de novo sozinho.":["It did not work now. The app tries again by itself.","No funcionó ahora. La app lo intenta de nuevo sola."],
  "Chegou algo de outro aparelho. Entra quando você terminar o que está fazendo.":["Something came from another device. It comes in when you finish what you are doing.","Llegó algo de otro dispositivo. Entra cuando termines lo que estás haciendo."],
  "Atualize o LanceMate neste aparelho para receber o inglês da conta. O que está aqui continua guardado.":["Update LanceMate on this device to get the English from your account. What is here stays saved.","Actualiza LanceMate en este dispositivo para recibir el inglés de tu cuenta. Lo que está aquí sigue guardado."],
  "A conta está cheia. O que não coube continua neste aparelho.":["The account is full. What did not fit stays on this device.","La cuenta está llena. Lo que no cupo sigue en este dispositivo."],
  "Falta espaço neste aparelho para receber o que está na conta.":["This device has no space to receive what is in the account.","Falta espacio en este dispositivo para recibir lo que está en la cuenta."],
  "Buscando seu progresso…":["Looking for your progress…","Buscando tu progreso…"],
  "Ligada. O que você fizer fica guardado na conta.":["On. What you do is kept in your account.","Activada. Lo que hagas queda guardado en la cuenta."],
  "Falta confirmar de quem é o progresso deste aparelho.":["You still have to say whose progress is on this device.","Falta confirmar de quién es el progreso de este dispositivo."],
  "Apagar a cópia da conta":["Delete the copy in the account","Borrar la copia de la cuenta"],
  "Desligada neste aparelho":["Off on this device","Desactivada en este dispositivo"],
  "Ligada":["On","Activada"],
  "Sincronizado agora":["Synced now","Sincronizado ahora"],
  "Sincronizado às {time}":["Synced at {time}","Sincronizado a las {time}"],
  "Sincronizar sozinho":["Sync by itself","Sincronizar solo"],
  "Sincronizar agora":["Sync now","Sincronizar ahora"],
  "O que você faz em um aparelho aparece nos outros. Eles se juntam, e nada é trocado.":["What you do on one device shows on the others. They are joined, and nothing is replaced.","Lo que haces en un dispositivo aparece en los otros. Se unen, y nada se reemplaza."],
  "Ficam só neste aparelho: o tamanho da letra, o modo claro ou escuro, os sons, as suas imagens de peças e tabuleiro e alguns ajustes da tela.":["Kept only on this device: text size, light or dark mode, sounds, your own images for pieces and board and some screen settings.","Quedan solo en este dispositivo: el tamaño de la letra, el modo claro u oscuro, los sonidos, tus imágenes de piezas y tablero y algunos ajustes de la pantalla."],
  "Tudo o que está sincronizado sai da conta, e a sincronização desliga. O que está em cada aparelho continua.":["Everything synced leaves the account, and syncing turns off. What is on each device stays.","Todo lo sincronizado sale de la cuenta, y la sincronización se desactiva. Lo que está en cada dispositivo sigue ahí."],
  "A sincronização desliga neste aparelho. As partidas novas ficam; anotações, puzzles e inglês de depois saem. O mesmo botão desfaz.":["Syncing turns off on this device. New games stay; notes, puzzles and English done later leave. The same button undoes it.","La sincronización se desactiva aquí. Las partidas nuevas quedan; las notas, los problemas y el inglés de después salen. El mismo botón lo deshace."]
});
