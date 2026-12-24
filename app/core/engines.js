/* SPDX-License-Identifier: AGPL-3.0-only */
const STOCKFISH_SOURCE = "Stockfish 19 Lite";
const ANALYSIS_LEVELS = {
  rapid: {label:"Rápida", nodes:18000, count:2, minDepth:8, timeout:7500},
  full: {label:"Completa", nodes:110000, count:3, minDepth:11, timeout:15000},
  deep: {label:"Profunda", nodes:550000, count:4, minDepth:14, timeout:30000}
};
const PERFORMANCE_PROFILES = {
  light: {label:"Leve", hash:8, nodeFactor:.5, cacheSize:96},
  balanced: {label:"Equilibrado", hash:16, nodeFactor:1, cacheSize:384},
  maximum: {label:"Máximo", hash:32, nodeFactor:2, cacheSize:768}
};
const levelChoice = value => Object.hasOwnProperty.call(ANALYSIS_LEVELS, value) ? value : "rapid";
const abortError = () => new DOMException("Busca cancelada", "AbortError");

class StockfishClient {
  constructor() {
    this.worker = null;
    this.ready = false;
    this.tasks = [];
    this.current = null;
  }

  search(fen, options) {
    return new Promise((resolve,reject) => {
      const {signal, priority} = options;
      if (signal?.aborted) { reject(abortError()); return; }
      const task = {fen, options, resolve, reject, depths:new Map()};
      task.abort = () => this.cancel(task);
      signal?.addEventListener("abort", task.abort, {once:true});
      if (priority) this.tasks.unshift(task);
      else this.tasks.push(task);
      this.pump();
    });
  }

  start() {
    try {
      const worker = new Worker("runtime/stockfish-19-lite-single.js");
      this.worker = worker;
      this.boot = setTimeout(() => this.fail(new Error("Inicialização do Stockfish excedeu o limite.")), 18000);
      worker.onerror = () => {
        if (this.worker === worker) this.fail(new Error("Stockfish indisponível."));
      };
      worker.onmessage = event => {
        if (this.worker !== worker) return;
        for (const line of String(event.data).split(/\r?\n/)) this.receive(line.trim());
      };
      this.send("uci");
    } catch (error) { this.fail(error); }
  }

  send(command) { this.worker.postMessage(command); }

  receive(line) {
    if (line === "uciok") {
      this.send("setoption name UCI_ShowWDL value true");
      this.send("isready");
      return;
    }
    if (line === "readyok") {
      clearTimeout(this.boot);
      this.ready = true;
      this.pump();
      return;
    }
    const task = this.current;
    if (!task) return;
    if (line.startsWith("bestmove ")) {
      this.complete(task, task.stopped ? null : this.result(task, line.split(/\s+/)[1]));
      return;
    }
    this.readInfo(task,line);
  }

  readInfo(task,line) {
    if (task.stopped || !line.startsWith("info depth ") || /\b(?:lowerbound|upperbound)\b/.test(line)) return;
    const score = line.match(/\bscore (cp|mate) (-?\d+)/);
    const pv = line.match(/\bpv (.+)/)?.[1].split(/\s+/);
    const depth = Number(line.match(/\bdepth (\d+)/)?.[1]);
    if (!score || !pv?.length || !depth) return;
    const rank = Number(line.match(/\bmultipv (\d+)/)?.[1] || 1);
    const raw = Number(score[2]);
    const mate = score[1] === "mate" ? raw : null;
    const cp = mate === null ? raw : Math.sign(mate) * (10000 - Math.abs(mate)*10);
    const wdl = line.match(/\bwdl (\d+) (\d+) (\d+)/)?.slice(1).map(Number);
    const nodes = Number(line.match(/\bnodes (\d+)/)?.[1] || 0);
    const group = task.depths.get(depth) || [];
    group[rank-1] = {u:pv[0], pv, depth, cp, mate, wdl, nodes};
    task.depths.set(depth,group);
  }

  result(task, best, source=STOCKFISH_SOURCE) {
    const levels = [...task.depths.values()].sort((a,b)=>(b[0]?.depth||0)-(a[0]?.depth||0));
    const expected = task.options.count;
    const principal = levels.find(group => group[0]?.u===best)?.[0] || levels[0]?.[0];
    if (!principal) return null;
    const choices = levels.find(group => group[0]?.u===principal.u && group.filter(Boolean).length>=expected) ||
      levels.find(group => group[0]?.u===principal.u && group.filter(Boolean).length>1) || [principal];
    const previous = levels.find(group => group[0]?.depth < principal.depth)?.[0];
    const unstable = previous && (previous.u!==principal.u && Math.abs(previous.cp-principal.cp)>100 ||
      previous.mate!==principal.mate && (previous.mate===null || principal.mate===null));
    return {...principal, best, candidates:choices.filter(Boolean), source,
      provisional:principal.u!==best||(!principal.mate && (principal.depth < task.options.minDepth || Boolean(unstable)))};
  }

  pump() {
    if (!this.tasks.length || this.current) return;
    if (!this.worker) { this.start(); return; }
    if (!this.ready) return;
    const task = this.current = this.tasks.shift();
    if (this.hash !== task.options.hash) {
      this.hash = task.options.hash;
      this.send("setoption name Hash value " + this.hash);
    }
    this.send("setoption name MultiPV value " + task.options.count);
    this.send("position fen " + task.fen);
    this.send("go nodes " + task.options.nodes);
    task.timer = setTimeout(() => this.fail(new Error("Stockfish excedeu o tempo de busca.")), task.options.timeout);
  }

  cancel(task) {
    if (this.current === task) {
      if (task.stopped) return;
      task.stopped = true;
      task.reject(abortError());
      clearTimeout(task.timer);
      this.send("stop");
      task.timer = setTimeout(() => this.fail(new Error("Stockfish não respondeu ao cancelamento.")), 2500);
    } else {
      this.tasks = this.tasks.filter(item => item!==task);
      task.options.signal?.removeEventListener("abort",task.abort);
      task.reject(abortError());
    }
  }

  complete(task, result, error) {
    clearTimeout(task.timer);
    task.options.signal?.removeEventListener("abort",task.abort);
    if (!task.stopped) {
      if (error) task.reject(error);
      else task.resolve(result);
    }
    this.current = null;
    this.pump();
  }

  stopWorker() {
    clearTimeout(this.boot);
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.hash = undefined;
  }

  releaseIdle() {
    if (this.current||this.tasks.length) return false;
    this.stopWorker();
    return true;
  }

  fail(error) {
    this.stopWorker();
    for (const task of this.tasks.splice(0)) {
      task.options.signal?.removeEventListener("abort",task.abort);
      task.reject(error);
    }
    if (this.current) this.complete(this.current,null,error);
  }
}

class MaiaClient {
  constructor() {
    this.worker = null;
    this.pending = new Map();
    this.nextId = 0;
  }

  evaluate(fen, moves, rating, opponent) {
    return new Promise((resolve,reject) => {
      if (!this.worker) {
        const worker = this.worker = new Worker("core/maia-worker.js");
        worker.onmessage = ({data}) => {
          if (this.worker!==worker) return;
          const task = this.pending.get(data.id);
          if (!task) return;
          this.pending.delete(data.id);
          clearTimeout(task.timer);
          if (data.error) task.reject(new Error(data.error));
          else {if(data.metrics)this.lastMeasurement={...data.metrics,roundTripMs:performance.now()-task.sentAt};task.resolve(data.logits);}
        };
        worker.onerror = () => {
          if (this.worker===worker) this.fail(new Error("Maia indisponível."));
        };
      }
      const id = ++this.nextId;
      const timer = setTimeout(() => this.fail(new Error("Maia excedeu o tempo de resposta.")), 20000);
      this.pending.set(id,{resolve,reject,timer,sentAt:performance.now()});
      this.worker.postMessage({id,fen,moves,rating,opponent,measure:!!this.measure});
    });
  }

  releaseIdle() {
    if (this.pending.size) return false;
    this.worker?.terminate();
    this.worker=null;
    return true;
  }

  fail(error) {
    this.worker?.terminate();
    this.worker = null;
    for (const task of this.pending.values()) {
      clearTimeout(task.timer);
      task.reject(error);
    }
    this.pending.clear();
  }
}

const stockfish = new StockfishClient();
const NATIVE_STOCKFISH_SOURCE="Stockfish 19 completo";

async function evalDesktopFen(fen) {
  const position=new Chess(fen);
  if (position.game_over()) return terminalEvaluation(position);
  const reply=await window.LanceDesktopEngine.analyze(fen);
  if (reply.cancelled) throw abortError();
  if (!reply.ok) return null;
  const task={options:{count:3,minDepth:ANALYSIS_LEVELS.deep.minDepth},depths:new Map()};
  for (const entry of reply.lines) stockfish.readInfo(task,entry);
  return stockfish.result(task,reply.best,NATIVE_STOCKFISH_SOURCE);
}
const maia = new MaiaClient();
const evaluations = new Map();
const BACKGROUND_ENGINE_DELAY=30000;
let backgroundEngineTimer=0;

function releaseIdleEngines() {
  const stockfishIdle=stockfish.releaseIdle();
  const maiaIdle=maia.releaseIdle();
  return stockfishIdle&&maiaIdle;
}

function releaseBackgroundEngines() {
  if (document.hidden&&!releaseIdleEngines()) {
    backgroundEngineTimer=setTimeout(releaseBackgroundEngines,BACKGROUND_ENGINE_DELAY);
  }
}

if (window.LanceFiles) window.lanceReleaseIdleEngines=releaseIdleEngines;
else {
  document.addEventListener("visibilitychange",()=>{
    clearTimeout(backgroundEngineTimer);
    if (document.hidden) backgroundEngineTimer=setTimeout(releaseBackgroundEngines,BACKGROUND_ENGINE_DELAY);
  });
}

function searchOptions(preset, extra={}) {
  const level = ANALYSIS_LEVELS[levelChoice(preset)];
  const profile = PERFORMANCE_PROFILES[prefs.performance];
  return {...level, hash:profile.hash,
    nodes:Math.round(level.nodes*profile.nodeFactor),
    timeout:level.timeout*Math.max(1,profile.nodeFactor), ...extra};
}
function terminalEvaluation(position) {
  return {cp:position.in_checkmate()?-10000:0, wdl:position.in_checkmate()?[0,0,1000]:[0,1000,0],
    best:null,pv:[],candidates:[],source:"regras",provisional:false};
}
// With fewer candidates the same effort reaches deeper.
async function evalFen(fen, level="rapid", signal, candidates=0) {
  if (signal?.aborted) return null;
  const position = new Chess(fen);
  if (position.game_over()) return terminalEvaluation(position);
  const profileId = prefs.performance;
  const profile = PERFORMANCE_PROFILES[profileId];
  const key = profileId+"|"+levelChoice(level)+(candidates?"/"+candidates:"")+"|"+fen;
  if (evaluations.has(key)) return evaluations.get(key);
  try {
    const options = searchOptions(level,{signal});
    options.count = Math.min(candidates||options.count,position.moves().length);
    const result = await stockfish.search(fen,options);
    if (result && !signal?.aborted && prefs.performance===profileId) {
      if (evaluations.size>=profile.cacheSize) evaluations.delete(evaluations.keys().next().value);
      evaluations.set(key,result);
    }
    return result;
  } catch (_) { return null; }
}

const modelRating = elo => Math.max(600,Math.min(2600,Math.round(elo/100)*100));
const styleProfiles = ["equilibrado","tático","posicional","agressivo","defensivo"];
function styleBonus(move, style) {
  const check = /[+#]$/.test(move.san), capture = Boolean(move.captured);
  if (style==="agressivo") return (check?.46:0)+(capture?.28:0);
  if (style==="tático") return (check?.22:0)+(capture?.42:0);
  if (style==="defensivo") return /[kq]/.test(move.flags) ? .55 : (check?-.14:0);
  if (style==="posicional") return /^[c-f][4-5]$/.test(move.to)&&!capture ? .4 : 0;
  return 0;
}
function historyOpeningProfile(history) {
  const positions={w:new Map(),b:new Map()};
  let games=0;
  for (const game of history) {
    if (game.m!=="bot"||![undefined,"bot","fixed"].includes(game.variant)||
      !["Brancas venceram","Pretas venceram","Empate"].includes(game.r)||!Array.isArray(game.mv)||game.mv.length<8) continue;
    const side=historyColor(game);
    if (side!=="w"&&side!=="b") continue;
    const board=new Chess(), observations=new Map();
    let valid=true;
    for (const san of game.mv.slice(0,10)) {
      const key=board.turn()===side?positionKey(board.fen()):null;
      const move=typeof san==="string"&&board.move(san);
      if (!move) { valid=false; break; }
      if (key&&!observations.has(key)) observations.set(key,moveCode(move));
    }
    if (!valid) continue;
    for (const [key,move] of observations) {
      const counts=positions[side].get(key)||new Map();
      counts.set(move,(counts.get(move)||0)+1);
      positions[side].set(key,counts);
    }
    if (++games===40) break;
  }
  if (games<5) return null;
  const profiles=["w","b"].map(side=>{
    const preferences=new Map();
    for (const [key,counts] of positions[side]) {
      const total=[...counts.values()].reduce((sum,count)=>sum+count,0);
      const [move,count]=[...counts].sort((a,b)=>b[1]-a[1])[0];
      if (count>=3&&count/total>=.6) preferences.set(key,{move,share:count/total});
    }
    return {side,preferences,games};
  });
  profiles.sort((a,b)=>b.preferences.size-a.preferences.size);
  return profiles[0].preferences.size?profiles[0]:null;
}

function openingPreferenceBonus(move,logit,top,preference) {
  // Favor a repeated choice only within a limited range of the Maia policy.
  return preference?.move===moveCode(move)&&logit>=top-1.5 ? .75*preference.share : 0;
}

// Trusted application boundary: the model ranks a complete legal move mask,
// never supplies chess rules or authoritative move metadata.
function maiaLegalCandidates(fen,moves) {
  const board=fenPosition(fen);
  if(board.game_over()) throw new Error("Posição terminal do Maia.");
  const legal=board.moves({verbose:true});
  if(!Array.isArray(moves)||!legal.length||moves.length!==legal.length)
    throw new Error("Lista de lances incompleta do Maia.");
  const byCode=new Map(legal.map(move=>[moveCode(move),move])),seen=new Set();
  return Array.from(moves,move=>{
    const code=move&&moveCode(move),canonical=byCode.get(code);
    if(!canonical||seen.has(code)||move.color!==canonical.color||move.san!==canonical.san)
      throw new Error("Candidato inválido do Maia.");
    seen.add(code);
    return canonical;
  });
}
async function maiaMove(fen, moves, rating, opponent, style, preference=null,evaluator=null) {
  fen=typeof fen==="string"?fen.trim().replace(/\s+/g," "):fen;
  moves=maiaLegalCandidates(fen,moves);
  const modelElo = modelRating(rating);
  const logits = evaluator?await evaluator():await maia.evaluate(fen,moves.map(moveCode),modelElo,modelRating(opponent));
  if (!Array.isArray(logits)||logits.length!==moves.length||!Array.from(logits).every(Number.isFinite))
    throw new Error("Resposta inválida do Maia.");
  const temperature = modelElo<1050 ? 1 : modelElo<1700 ? .85 : .68;
  const top=Math.max(...logits);
  const ranked = moves.map((move,i)=>({move,
    score:(logits[i]+styleBonus(move,style)+openingPreferenceBonus(move,logits[i],top,preference))/temperature}))
    .sort((a,b)=>b.score-a.score);
  const weights = ranked.map(option=>Math.exp(option.score-ranked[0].score));
  let max = weights.reduce((sum,x)=>sum+x,0)*.94;
  const nucleus = [];
  for (const weight of weights) {
    nucleus.push(weight);
    if ((max-=weight)<=0) break;
  }
  let pick = Math.random()*nucleus.reduce((sum,x)=>sum+x,0);
  const index = nucleus.findIndex(weight=>(pick-=weight)<=0);
  return ranked[index<0?nucleus.length-1:index].move;
}
