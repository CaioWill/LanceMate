# SPDX-License-Identifier: AGPL-3.0-only
from pathlib import Path

path = Path("work/lance-next/app/index.html")
html = path.read_text()
def once(old,new):
    global html
    if html.count(old) != 1: raise ValueError((html.count(old), old[:120]))
    html=html.replace(old,new,1)
def region(start,end,new):
    global html
    lo=html.index(start)
    hi=html.index(end,lo+len(start))
    html=html[:lo]+new+"\n"+html[hi:]

region('<script id="stockfishEngine"','<script id="chessRules">','')
region('<script id="reserveEngine"','<script>\nconst PIECE_ASSETS','<script src="core/engines.js"></script>')
region('let worker, active, ready = false','function moveCode','')
once('initEngine();\nopenLearn("home");','openLearn("home");')
region('function chooseBotMove','function saveGame', '''async function respondBot() {
  const token=TK, fen=g.fen(), rating=BS.br;
  lock=true; msg(escapeHTML(opponentName())+" pensando…"); draw();
  const moves=g.moves({verbose:true});
  const guided=exam&&!exam.missed ? exam.line[g.history().length]?.[0] : null;
  let move=guided?moves.find(candidate=>candidate.san===guided):null;
  if (move) {
    await new Promise(resolve=>setTimeout(resolve,300));
  } else {
    const style=mode==="fixed"?styleProfiles[BOT_LEVELS.indexOf(activeLevel)%styleProfiles.length]:"equilibrado";
    try {
      move=await maiaMove(fen,moves,rating,RT.me,style);
      if (token===TK) BS.engine="Maia-3 5M";
    } catch (error) {
      console.warn("Falha do Maia",error.message);
      if (token!==TK || g.fen()!==fen || outcome) return;
      BS.engine="Stockfish 19 (reserva)";
      msg("Maia indisponível. Buscando um lance com o Stockfish 19…"); draw();
      const result=await evalFen(fen);
      move=moves.find(candidate=>moveCode(candidate)===result?.best);
    }
  }
  if (token!==TK || g.fen()!==fen || outcome) return;
  if (!move) {
    BS.engine="Indisponível";
    msg('Os motores estão indisponíveis. <button id="retryBot">Tentar novamente</button>');
    $("#retryBot").onclick=respondBot;
    draw(); return;
  }
  if (!timedMove(move.san)) return;
  lock=false;
  if (!over("")) { st(); draw(); }
}''')
once('let RT = {me:500,n:0}, BS = {br:500,c:"w",ch:false}', 'let RT = {me:500,n:0}, BS = {br:500,c:"w"}')
once('    const ch=!fixed&&(games+1)%5===0;\n    BS={br:fixed?activeLevel.rating:RT.me+(!exam&&ch?100:0),c:exam?.color||(games%2?"b":"w"),ch:!exam&&ch};',
'''    BS={br:fixed?activeLevel.rating:Math.round(RT.form??RT.me),
      c:exam?.color||(games%2?"b":"w"),engine:""};''')
once('RT={me:next,n:RT.n+1}; x.ratingAfter=RT;', 'RT={me:next,n:RT.n+1,form:Math.round((RT.form??RT.me)*.8+next*.2)}; x.ratingAfter=RT;')
once('opponent:botMode()?opponentName():undefined, time:', 'opponent:botMode()?opponentName():undefined, engine:BS.engine||undefined, time:')
once('    (BS.ch?" · Desafio":""):"Dois jogadores")', '    (BS.engine?" · "+escapeHTML(BS.engine):""):"Dois jogadores")')
once('activeLevel.name+\' · Rating \'+BS.br', '''activeLevel.name+' · Rating estimado '+BS.br''')
once('  const response=(bot||tutoring)?evalFen(after):Promise.resolve(null);\n  const analysis=tutoring?Promise.all([evalFen(before),response]):Promise.resolve([]);',
'''  const response=tutoring?evalFen(after):Promise.resolve(null);
  const analysis=tutoring?Promise.all([evalFen(before),response]):Promise.resolve([]);''')
once('''    text=CL[j.cls][1]+" · <b>"+pt(san)+"</b><br>"+explainMove(before,j);
    if (j.cls>=4 && j.b)''','''    text=(j.cls===null?"Avaliação provisória":CL[j.cls][1])+" · <b>"+pt(san)+"</b><br>"+explainMove(before,j);
    if (j.cls!==null && j.cls>=4 && j.b)''')
once('''    const e=await response;
    if (token!==TK || R!==revision || g.fen()!==after || !R.br) return;
    const reply=e?.best?g.moves({verbose:true}).find(m=>moveCode(m)===e.best):g.moves({verbose:true})[0];''',
'''    let reply;
    const moves=g.moves({verbose:true});
    try { reply=await maiaMove(after,moves,RT.me,RT.me,"equilibrado"); }
    catch (_) {
      const e=await evalFen(after);
      reply=moves.find(m=>moveCode(m)===e?.best);
      text+="<br>"+(reply?"Resposta de reserva com Stockfish 19.":"Resposta do bot indisponível.");
    }
    if (token!==TK || R!==revision || g.fen()!==after || !R.br) return;''')
once('const ANALYSIS_VERSION=4', 'const ANALYSIS_VERSION=5')
once('  const bestMove=u===before.best || c.in_checkmate();\n  const drop=bestMove?0:Math.max(0,wp(before.cp)-wp(-after.cp));',
'''  const bestMove=u===before.best || c.in_checkmate();
  const expected=evalResult=>evalResult.wdl ? (evalResult.wdl[0]+evalResult.wdl[1]/2)/10 : wp(evalResult.cp);
  const alternative=before.candidates?.find(candidate=>candidate.u===u);
  const drop=bestMove?0:Math.max(0,expected(before)-(100-expected(after)));
  const equivalent=alternative && Math.abs(before.cp-alternative.cp)<=18 && drop<=3;
  const provisional=Boolean(before.provisional||after.provisional)&&!c.in_checkmate();''')
once('before.source==="Stockfish 10"', 'before.source===STOCKFISH_SOURCE')
once('  const cls=c.in_checkmate()?1:decisive?(givesMate?6:5):\n    book&&drop<=5?3:sacrifice?0:bestMove?1:drop<=5?2:drop<=10?4:drop<=20?5:6;',
'''  const cls=provisional?null:c.in_checkmate()?1:decisive?(givesMate?6:5):
    book&&drop<=3?3:sacrifice?0:bestMove||equivalent?1:drop<=5?2:drop<=10?4:drop<=20?5:6;''')
once('    cls,acc:accuracy(drop),drop,theme,change,gain,actual:follow.s,bestLine:good.s,\n    before:before.cp,after:-after.cp,source:before.source==="motor local"||after.source==="motor local"?"motor local":"Stockfish 10"};',
'''    cls,acc:provisional?null:accuracy(drop),drop,theme,change,gain,actual:follow.s,bestLine:good.s,
    depth:[before.depth||null,after.depth||null], provisional,
    before:before.cp,after:-after.cp,source:STOCKFISH_SOURCE};''')
once('function explainMove(fen,j) {','''function explainMove(fen,j) {
  if (j.provisional) return "Pesquisa ainda superficial ou instável. A classificação fica em aberto. "+
    (j.bestLine.length?"Linha encontrada: "+j.bestLine.join(" ")+".":"");''')
once('let A=[0,1].map(si=>R.an.filter((_,k)=>k%2===si))','let A=[0,1].map(si=>R.an.filter((j,k)=>k%2===si&&Number.isFinite(j.acc)))')
once('  const local=relevant.filter(x=>validAnalysis(x)&&x.an.some(j=>j.source==="motor local")).length;','')
once("+(local?' · '+local+' com motor local':'')","")
once('  x.an=rows; x.av=ANALYSIS_VERSION; saveH();','  x.an=rows; x.av=ANALYSIS_VERSION; x.analysisLevel=level; x.eco=opening; saveH();')
once('async function analyzeGame(x,token,status) {','''let analysisController=null;
let openingIndex;
async function getOpenings() {
  if (!openingIndex) openingIndex=fetch("raw/openings.json").then(response=>{
    if (!response.ok) throw new Error("Base ECO indisponível.");
    return response.json();
  }).catch(()=>{openingIndex=null;return {};});
  return openingIndex;
}
function positionKey(fen) {
  const fields=fen.split(" ").slice(0,4);
  if (fields[3]!=="-"&&!new Chess(fen).moves({verbose:true}).some(move=>move.flags.includes("e"))) fields[3]="-";
  return fields.join(" ");
}
async function analyzeGame(x,token,status,level="rapid",signal) {''')
once('  let prev=null;\n  for (let k=0;k<positions.length;k++) {\n    if (token!==TK) return null;',
'''  const db=await getOpenings();
  let prev=null, opening=null;
  for (let k=0;k<positions.length;k++) {
    if (token!==TK||signal?.aborted) return null;''')
once('    const next=k===positions.length-1&&c.in_draw() ? {cp:0,best:null,pv:[],source:"regras"} : await evalFen(positions[k]);\n    if (!next || token!==TK) return null;\n    if (k) rows.push(judgeE(positions[k-1],x.mv[k-1],prev,next,inBook(k-1,x.mv)));',
'''    const named=k<=40?db[positionKey(positions[k])]:null;
    if (named) opening=named;
    const next=k===positions.length-1&&c.in_draw() ? terminalEvaluation(c) : await evalFen(positions[k],level,signal);
    if (!next || token!==TK || signal?.aborted) return null;
    if (k) rows.push(judgeE(positions[k-1],x.mv[k-1],prev,next,Boolean(named)||inBook(k-1,x.mv)));''')
region('async function analyze()','function go(n)', '''function cancelReviewAnalysis() {
  analysisController?.abort();
  analysisController=null;
  if (R?.loading) R.loading=false;
}
async function analyze() {
  const revision=R, token=TK;
  if (revision.loading) return;
  const level=levelChoice(revision.level), controller=new AbortController();
  analysisController=controller;
  revision.loading=true;
  revision.error="";
  show();
  const rows=await analyzeGame(revision.g,token,(done,total)=>{
    if (R===revision) $("#analysisProgress").textContent=ANALYSIS_LEVELS[level].label+" · posição "+done+" de "+total;
  },level,controller.signal);
  if (token!==TK || R!==revision || analysisController!==controller) return;
  analysisController=null;
  revision.loading=false;
  if (rows) revision.an=rows;
  else revision.error="A análise ficou indisponível. Você pode tentar de novo.";
  show();
}
function renderAnalysisControls() {
  const status=$("#analysisStatus");
  if (R.loading) {
    if (!$("#analysisProgress")) {
      status.innerHTML='<p id="analysisProgress">Preparando Stockfish 19…</p><button id="stopAnalysis">Cancelar análise</button>';
      $("#stopAnalysis").onclick=()=>{cancelReviewAnalysis();R.error="Análise cancelada.";show();};
    }
    return;
  }
  status.innerHTML=(R.error?'<p>'+escapeHTML(R.error)+'</p>':"")+(R.g.mv.length?
    '<label for="analysisLevel">Profundidade</label> <select id="analysisLevel">'+
    Object.entries(ANALYSIS_LEVELS).map(([id,level])=>'<option value="'+id+'"'+
      (id===R.level?' selected':'')+'>'+level.label+'</option>').join("")+
    '</select> <button id="runAnalysis">'+(R.an?"Reanalisar":"Analisar")+'</button>':"");
  if ($("#runAnalysis")) {
    $("#analysisLevel").onchange=event=>{R.level=levelChoice(event.target.value);};
    $("#runAnalysis").onclick=analyze;
  }
}''')
once('  R={g:x,idx:0,an:validAnalysis(x)?x.an:null,tutor:true,br:false,bm:"2p",exercise:null,self:true};',
'''  cancelReviewAnalysis();
  R={g:x,idx:0,an:validAnalysis(x)?x.an:null,level:levelChoice(x.analysisLevel),
    tutor:true,br:false,bm:"2p",exercise:null,self:true};''')
once('  TK++; lock=false; sel=null; R.self=self; R.loading=false;', '  cancelReviewAnalysis();\n  TK++; lock=false; sel=null; R.self=self;')
once('  if (!self&&!R.an&&R.g.mv.length) analyze();','')
once('    t+=\'<small>\'+ (R.an.some(x=>x.source==="motor local")?"Análise aproximada pelo motor local.":"Análise com Stockfish 10.")+\'</small>\';',
'''    const provisional=R.an.filter(move=>move.provisional).length;
    t+='<small>'+STOCKFISH_SOURCE+(provisional?' · '+provisional+' lances sem classificação definitiva':'')+'</small>';
    if (R.g.eco) t+='<p><b>'+escapeHTML(R.g.eco.join(" · "))+'</b></p>';''')
once('    t=CL[j.cls][0]+" <b>"+pt(j.san)+"</b> · "+CL[j.cls][1];','''    t=(j.cls===null?"":CL[j.cls][0]+" ")+"<b>"+pt(j.san)+"</b> · "+
      (j.cls===null?"Avaliação provisória":CL[j.cls][1]);
    if (j.depth?.some(Boolean)) t+="<br><small>Profundidade "+j.depth.map(x=>x??"—").join(" → ")+"</small>";''')
once('  $("#analysisStatus").innerHTML=R.loading?$("#analysisStatus").textContent:\n    !R.an&&R.g.mv.length?\'<button onclick="analyze()">Tentar análise novamente</button>\':"";', '  renderAnalysisControls();')
once('(R.an?" "+CL[R.an[k].cls][0]:"")','(R.an&&R.an[k].cls!==null?" "+CL[R.an[k].cls][0]:"")')
once('function selectTab(next) {\n  leaveGame();','function selectTab(next) {\n  cancelReviewAnalysis();\n  leaveGame();')
once('  R.br=true; arrows=[]; hint=null; sel=null; R.loading=false; TK++;','  cancelReviewAnalysis();\n  R.br=true; arrows=[]; hint=null; sel=null; TK++;')
once('  const e=same||next.in_checkmate()?null:await evalFen(next.fen());','  const e=same||next.in_checkmate()?null:await evalFen(next.fen(),R.level);')
once('''    if (j.cls>=4 && j.b)''','''    if (j.cls!==null && j.cls>=4 && j.b)''')
# Preserve the classic UI lookup and move validation functions for the old test suite.
path.write_text(html)
