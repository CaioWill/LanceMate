/* SPDX-License-Identifier: AGPL-3.0-only */
// I07: operational challenge, never rating/mastery. The policy is intentionally
// separate from engine inference and from the original-observation authority.
const I07_POLICY=Object.freeze({version:3,min:600,max:2600,step:100,window:5,cooldown:3,clockMin:20000,budget:2200,initial:1200});
function i07Decision(previous, sample, version=I07_POLICY.version, pressure=false) {
 const samples=[...previous.samples,sample].slice(-(version===1?3:I07_POLICY.window));
 const elapsed=previous.elapsed+1;
 // A missing/uncertain opportunity does not itself trigger a change.
 const enough=sample!=="uncertain"&&samples.filter(s=>s===sample).length>=3&&samples.every(s=>s===sample||s==="uncertain")?(sample==="good"?1:-1):0;
 // Operational balance is distinct from learning evidence. In a persistently
 // losing but nonterminal position, reduce challenge gradually even when
 // skill classification is ineligible. Three confirmed opportunities are
 // needed; an isolated blunder or a missing evaluation cannot trigger relief.
 const balance=version>=3?[...(previous.balance??[]),pressure].slice(-5):[];
 const relief=pressure==="pressure"&&balance.filter(x=>x==="pressure").length>=3&&!balance.includes("recovered");
 const direction=relief?-1:enough;
 const next=elapsed>=I07_POLICY.cooldown&&direction?Math.min(I07_POLICY.max,Math.max(I07_POLICY.min,previous.input+direction*I07_POLICY.step)):previous.input;
 const result={input:next,samples:next===previous.input?samples:[],elapsed:next===previous.input?elapsed:0,decision:next>previous.input?"increase":next<previous.input?"decrease":"maintain"};
 if(version>=3){result.balance=next===previous.input?balance:[];result.reason=next===previous.input?"maintain":relief?"sustained-imbalance":"concordant-decisions";}
 return result;
}
function i07Sample(before,after,move,clockMs,legalCount,inCheck) {
 if(clockMs<I07_POLICY.clockMin||legalCount<4||inCheck||!before||!after)return "uncertain";
 if(before.provisional||after.provisional||before.mate!==null||after.mate!==null||before.source!==STOCKFISH_SOURCE||after.source!==STOCKFISH_SOURCE)return "uncertain";
 if(!Number.isFinite(before.cp)||!Number.isFinite(after.cp)||Math.abs(before.cp)>350||Math.abs(before.depth-after.depth)>3)return "uncertain";
 const candidates=before.candidates??[],best=candidates[0],second=candidates[1];
 if(!best||!second||best.depth!==second.depth||best.depth<8||best.depth<before.depth-3||!Number.isFinite(best.cp)||!Number.isFinite(second.cp)||best.cp-second.cp>150)return "uncertain";
 const played=candidates.find(c=>c.u===move);
 const loss=before.cp+after.cp;
 if(Math.abs(loss)<=65&&(played&&best.cp-played.cp<=40||move===before.best))return "good";
 if(loss>=180&&best.cp-second.cp<=100&&move!==before.best)return "bad";
 return "uncertain";
}
function i071Pressure(before,after,clockMs,legalCount,inCheck){
 if(clockMs<I07_POLICY.clockMin||legalCount<4||inCheck||!before||!after)return "unknown";
 if(before.provisional||after.provisional||before.mate!==null||after.mate!==null||before.source!==STOCKFISH_SOURCE||after.source!==STOCKFISH_SOURCE)return "unknown";
 if(!Number.isFinite(before.cp)||!Number.isFinite(after.cp)||Math.abs(before.depth-after.depth)>3)return "unknown";
 const [a,b]=before.candidates??[];
 if(!a||!b||a.depth!==b.depth||a.depth<8||a.depth<before.depth-3||!Number.isFinite(a.cp)||!Number.isFinite(b.cp)||a.cp-b.cp>150)return "unknown";
 // An imbalance is confirmed on both sides of a player decision. A
 // recovery into the ordinary range breaks the relief window; the gap
 // between 350 and 500 is deliberately hysteresis, not a competence score.
 if(before.cp<=-500&&after.cp>=500)return "pressure";
 if(before.cp>=-350||after.cp<=350)return "recovered";
 return "unknown";
}
let i07Analysis=null;
function i07Abort(){i07Analysis?.abort();i07Analysis=null;}
function i07Live(token,fen,trial) {
 return TK===token&&tab==="jogar"&&mode==="diagnostic"&&matchOpen&&!outcome&&g.fen()===fen&&BS.trial===trial&&i03Source?.initialAdaptive&&trial.source===i03Source&&!onlineRoom?.room&&!onlineRoom?.session&&!onlineRoom?.pending&&!onlineRoom?.queued&&!onlineRoom?.simultaneous&&!sharedStudy?.active&&!arena?.session&&restoreMarker()===trial.restore&&playerIdentity.reportCurrent(trial.identity);
}
// I07.2 capability is derived from the live game host, not a caller's FEN or mode.
let i072Closing=Promise.resolve();
function i072Attach(trial){
 const factory=trial.source.diagnosticAuthority;
 if(typeof factory!=="function")return;
 trial.gameId=crypto.randomUUID();trial.scope="synthetic-"+crypto.randomUUID();
 const readHost=()=>{
  const row=trial.trace.at(-1),token=trial.epoch,fen=g.fen();
  const live=row?.actor==="player"&&row.after===fen&&lock&&g.turn()!==BS.c&&i07Live(token,fen,trial);
  return {kind:"diagnostic-local-v1",synthetic:true,consent:trial.source===i03Source,live:!!live,competitive:false,playerTurn:g.turn()===BS.c,visible:!document.hidden,game:trial.gameId,scope:trial.scope,revision:row?.ply??0,before:row?.before,after:row?.after,startFen:new Chess().fen(),moves:g.history({verbose:true}).map(moveCode),legal:g.moves({verbose:true}).map(moveCode),profile:prefs.performance,rating:trial.pending?.input??trial.policy.input,opponent:BS?.assessment?.playerInput,eligible:!!row&&row.clockBefore>=I07_POLICY.clockMin&&row.legalCount>=4&&!row.inCheck};
 };
 const start={game:trial.gameId,side:BS.c,fen:g.fen(),initialMs:BS.assessment.initialMs,consent:"synthetic-only",source:"live-local-host",temporal:"host-clock-v1",at:new Date().toISOString(),policy:"i07-window-v3",profile:prefs.performance,modelHash:BS.assessment.adaptive.modelHash,stockfishHash:BS.assessment.adaptive.stockfishHash};
 const prior=i072Closing;
 const port=factory({readHost,stockfish,maia,start});let closed=false;
 const acquire=async()=>{await prior;return closed?null:port;};
 let capture=Promise.resolve();
 const enqueue=(method,snapshot)=>{const data=structuredClone(snapshot);capture=capture.then(async()=>{port.receipts[method](data);}).catch(e=>{trial.captureFault=String(e.message)});};
 trial.captureMove=row=>enqueue("move",{...row,san:g.history().at(-1),at:new Date().toISOString(),monotonicMs:performance.now()});
 trial.captureAnalysis=row=>enqueue("analysis",row);
 trial.captureEnd=result=>enqueue("end",{result,fen:g.fen(),moves:g.history({verbose:true}).map(moveCode),at:new Date().toISOString(),clockMs:Math.floor(clock.left[BS.c]),clocks:{w:Number.isFinite(clock.left.w)?Math.floor(clock.left.w):null,b:Number.isFinite(clock.left.b)?Math.floor(clock.left.b):null},outcome:outcome??null,flagProof:clock.flagProof??null});
 trial.captureCancel=reason=>enqueue("cancel",reason);
 trial.captureSnapshot=async()=>{await capture;return port?.receipts.snapshot()??{fault:trial.captureFault??"no-capture"};};
 trial.broker={
  async analyze(phase,options){const p=await acquire();return p?await p.analyze(phase,options):{envelope:{status:"cancelled",reason:"closed"},result:null};},
  async predict(options){const p=await acquire();return p?await p.predict(options):{envelope:{status:"cancelled",reason:"closed"},result:null};},
  async close(){closed=true;await capture;await prior;return port.close();},
  audit(){return port?.audit()??null;}
 };
}
function i072Close(trial=typeof BS!=="undefined"?BS?.trial:null){
 if(!trial?.broker)return;
 trial.maiaAbort?.abort();
 trial.brokerAudit=trial.broker.audit();
 i072Closing=trial.broker.close().catch(()=>false);
}
async function i072Prediction(trial){
 const controller=new AbortController();trial.maiaAbort=controller;
 try{
  const r=await trial.broker.predict({signal:controller.signal});const row=trial.trace.at(-1);
  if(row?.actor==="player")row.maiaEnvelope=r.envelope;
  if(!r.result)throw Error(r.envelope.reason??"I072_MAIA_UNAVAILABLE");
  return r.result;
 }finally{if(trial.maiaAbort===controller)trial.maiaAbort=null;}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){i07Abort();if(typeof BS!=="undefined")BS?.trial?.maiaAbort?.abort();}});
function i07CancelIfStale(trial,token,fen){
 if(!trial||i07Live(token,fen,trial))return false;
 if(TK===token&&BS.trial===trial&&tab==="jogar"&&mode==="diagnostic"&&matchOpen&&!outcome){
  recordAbandonment();msg(uiText("Ensaio interrompido por mudança de contexto."));draw();
 }
 return true;
}
function i07Snapshot(e) {
 if(!e)return null;
 return {source:e.source,cp:e.cp,mate:e.mate,depth:e.depth,provisional:e.provisional,best:e.best,pv:Array.isArray(e.pv)?e.pv.slice(0,6):null,wdl:Array.isArray(e.wdl)?e.wdl.slice(0,3):null,candidates:(e.candidates??[]).slice(0,4).map(c=>({u:c.u,cp:c.cp,depth:c.depth}))};
}
async function i07EvaluateDecision(trial,token,fen) {
 const row=trial.trace.at(-1);
 if(!row||row.actor!=="player"||row.sample!==null)return;
 const controller=new AbortController(),started=performance.now();
 i07Abort();i07Analysis=controller;
 const timer=setTimeout(()=>controller.abort(),I07_POLICY.budget);
 let before=null,after=null;
 try{
  if(!document.hidden&&row.clockBefore>=I07_POLICY.clockMin&&row.legalCount>=4&&!row.inCheck){
   if(trial.broker){
    row.broker={};
    const first=await trial.broker.analyze("before",{signal:controller.signal,budget:I07_POLICY.budget});before=first.result;row.broker.before=first.envelope;
    const remaining=Math.floor(I07_POLICY.budget-(performance.now()-started));
    if(!controller.signal.aborted&&remaining>0){const second=await trial.broker.analyze("after",{signal:controller.signal,budget:remaining});after=second.result;row.broker.after=second.envelope;}
   }else{
    before=await evalFen(row.before,"rapid",controller.signal);
    if(!controller.signal.aborted)after=await evalFen(row.after,"rapid",controller.signal);
   }
  }
 }catch(_){}finally{clearTimeout(timer);if(i07Analysis===controller)i07Analysis=null;}
 if(!i07Live(token,fen,trial))return;
 row.evaluation={before:i07Snapshot(before),after:i07Snapshot(after),ms:Math.round(performance.now()-started),aborted:controller.signal.aborted,performance:prefs.performance};
 row.sample=controller.signal.aborted?"uncertain":i07Sample(before,after,row.uci,row.clockBefore,row.legalCount,row.inCheck);
 row.pressure=controller.signal.aborted?"unknown":i071Pressure(before,after,row.clockBefore,row.legalCount,row.inCheck);
 trial.pending=i07Decision(trial.policy,row.sample,3,row.pressure);
}
function i07ValidTrace(game,evidence) {
 const a=evidence.adaptive;
 if(a===undefined)return true;
 if(!a||typeof a!=="object")return false;
 if(a.modelHash!=="ddae2aa893b5ca7ec94d24178871f1c337d09fd72ff38abe8d76b8ecf08cb942"||a.stockfishHash!=="ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de"||evidence.botInput!==I07_POLICY.initial||evidence.playerInput!==I07_POLICY.initial||a.version!==1||a.consent!=="synthetic-only"||!["i07-window-v1","i07-window-v2","i07-window-v3"].includes(a.policy)||!Array.isArray(a.trace)||a.trace.length!==game.mv.length||a.trace.length!==evidence.plies.length)return false;
 try{
  const version=Number(a.policy.at(-1));
  const p=new Chess();let policy={input:evidence.botInput,samples:[],elapsed:0},pending=null,input=evidence.botInput,clock=evidence.initialMs,exact=clock,stamp=null;
  const precise=a.trace.some(r=>r.timeProof!==undefined),eq=(x,y)=>Math.abs(x-y)<1e-6;
  for(let i=0;i<a.trace.length;i++){
   const r=a.trace[i],player=p.turn()===game.c;
   if(!r||r.ply!==i+1||r.before!==p.fen()||r.actor!==(player?"player":"bot"))return false;
   if(precise){
    const t=r.timeProof;
    if(!t||![t.stamp,t.at,t.prior,t.remaining,t.after].every(v=>Number.isFinite(v)&&v>=0)||t.at<t.stamp||!eq(t.prior,exact)||stamp!==null&&!eq(t.stamp,stamp)||t.turn!==p.turn()||t.active!==(player?game.c:null)||!eq(t.remaining,player?Math.max(0,t.prior-(t.at-t.stamp)):t.prior)||t.remaining<=0||!eq(t.after,t.remaining)||Math.floor(t.after)!==(player?r.clockAfter:r.clock)||player&&Math.floor(t.remaining)!==r.clockBefore)return false;
    exact=t.after;stamp=t.at;
   }
   const legal=p.moves().length,check=p.in_check();
   const m=p.move(game.mv[i]);if(!m||r.uci!==moveCode(m)||r.after!==p.fen())return false;
   if(player){if(r.legalCount!==legal||r.inCheck!==check||!Number.isSafeInteger(r.clockBefore)||r.clockBefore>clock||r.clockBefore<0||r.clockAfter!==evidence.plies[i]||r.clockAfter>r.clockBefore||![null,"good","bad","uncertain"].includes(r.sample))return false;clock=r.clockAfter;
    if(r.sample===null){if(i!==a.trace.length-1||r.evaluation!==null)return false;}
    else {const ev=r.evaluation;if(!ev||!Number.isSafeInteger(ev.ms)||ev.ms<0||typeof ev.aborted!=="boolean"||!Object.hasOwn(PERFORMANCE_PROFILES,ev.performance))return false;
     if(r.sample!==(ev.aborted?"uncertain":i07Sample(ev.before,ev.after,r.uci,r.clockBefore,legal,check)))return false;
     const pressure=ev.aborted?"unknown":i071Pressure(ev.before,ev.after,r.clockBefore,legal,check);
     if(version>=3&&r.pressure!==pressure)return false;
     pending=i07Decision(policy,r.sample,version,pressure);
    }
   }
   else {
    if(r.engine!==evidence.plies[i]||r.clock!==clock||r.previousInput!==input||r.playerInput!==evidence.playerInput||!["increase","decrease","maintain"].includes(r.decision))return false;
    if(!pending)return false;
    if(r.engine==="maia"){
     if(r.input!==pending.input||r.decision!==pending.decision||version>=3&&r.reason!==pending.reason)return false;
     policy=pending;input=policy.input;
    }else {
     if(r.input!==null||r.decision!=="maintain")return false;
     policy={...policy,samples:[],elapsed:0,balance:[],decision:"maintain",reason:"fallback"};
    }
    pending=null;
   }
  }
  return true;
 }catch(_){return false;}
}

// A factual, device-local review of recorded decisions, not an inferred level.
function i07ReviewSummary(game){
 if(!game.assessment?.adaptive||!validDiagnosticMatch(game))return null;
 const trace=game.assessment.adaptive.trace,player=trace.filter(x=>x.actor==="player"),bot=trace.filter(x=>x.actor==="bot");
 const facts={pressure:0,relief:0,legal:player.length,captures:0,castles:0,checks:0,promotions:0,good:0,bad:0,uncertain:0,up:0,down:0,maintain:0,backup:0};
 const board=new Chess(),themes={},details=[];
 for(const row of trace){
  if(row.actor==="player"){
   const ev=row.evaluation,b=ev?.before,a=ev?.after;
   const legalPV=(fen,pv)=>{if(!Array.isArray(pv)||pv.length>6)return false;try{const p=new Chess(fen);return pv.every(u=>typeof u==="string"&&!!p.move(U(u)));}catch(_){return false;}};
   if(!ev?.aborted&&b?.source===STOCKFISH_SOURCE&&a?.source===STOCKFISH_SOURCE&&!b.provisional&&!a.provisional&&legalPV(row.before,b.pv)&&legalPV(row.after,a.pv)){
    try{const j=judgeE(row.before,game.mv[row.ply-1],b,a,inBook(row.ply-1,game.mv));if(j.cls!==null&&j.cls>=4&&Object.hasOwn(THEMES,j.theme)){themes[j.theme]=(themes[j.theme]??0)+1;details.push({ply:row.ply,theme:j.theme,drop:j.drop});}}catch(_){}
   }
  }
  const m=board.move({from:row.uci.slice(0,2),to:row.uci.slice(2,4),promotion:row.uci[4]});
  if(row.actor==="player"){facts.captures+=Number(!!m.captured);facts.castles+=Number(/[kq]/.test(m.flags));facts.checks+=Number(board.in_check());facts.promotions+=Number(!!m.promotion);facts[row.sample??"uncertain"]++;facts.pressure+=Number(row.pressure==="pressure");}
 }
 for(const row of bot){facts.relief+=Number(row.reason==="sustained-imbalance");facts.up+=Number(row.decision==="increase");facts.down+=Number(row.decision==="decrease");facts.maintain+=Number(row.decision==="maintain");facts.backup+=Number(row.engine==="stockfish");}
 return {facts,themes,examples:details.sort((a,b)=>b.drop-a.drop).slice(0,3).concat(player.filter(r=>r.sample==="bad"&&!details.some(d=>d.ply===r.ply))).slice(0,3),initial:game.assessment.botInput,last:bot.filter(r=>r.engine==="maia").at(-1)?.input??game.assessment.botInput};
}
function i07ReportNode(game,onReview=null){
 const report=i07ReviewSummary(game);if(!report)return null;
 const section=document.createElement("section");section.className="settings-card";section.id="i07LocalReport";
 const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;section.append(n);return n;};
 add("h3",uiText("Registro local do ensaio adaptativo"));
 add("p",uiText("Lances legais: {legal} · capturas: {captures} · roques: {castles} · xeques: {checks} · promoções: {promotions}.",report.facts));
 add("p",uiText("Decisões elegíveis favoráveis: {good}; desfavoráveis: {bad}; informação insuficiente: {uncertain}.",report.facts));
 add("p",uiText("Maia: {up} aumentos, {down} reduções, {maintain} manutenções; reserva: {backup}.",report.facts));
 if(game.assessment.adaptive.policy==="i07-window-v3")add("p",uiText("Desequilíbrio persistente: {pressure} oportunidades verificadas; {relief} ajustes de desafio. Isso não classifica competências.",report.facts));
 add("p",uiText("Parâmetro inicial {initial}; último parâmetro efetivo {last}. Não é estimativa de Elo.",report));
 add("p",uiText("Estes fatos não demonstram domínio de regras, aberturas, cálculo, estratégia ou finais. Competências sem oportunidade continuam desconhecidas. O registro pertence ao aparelho e não é evidência individual V4."));
 if(Object.keys(report.themes).length){
  add("h4",uiText("Temas de revisão da partida"));
  for(const [key,count] of Object.entries(report.themes))add("p",uiText(THEMES[key])+" · "+count);
  add("p",uiText("Classificação local pelas variantes registradas do motor. Não é diagnóstico de conhecimento nem encaminhamento individual."));
 }
 if(report.examples.length&&onReview){
  const list=document.createElement("div");list.className="action-grid action-grid-adaptive";
  for(const row of report.examples){const btn=document.createElement("button");btn.textContent=uiText("Rever decisão {ply}",{ply:row.ply})+(row.theme?" · "+uiText(THEMES[row.theme]):"");btn.onclick=()=>onReview(row.ply);list.append(btn);}section.append(list);
 }
 return section;
}
