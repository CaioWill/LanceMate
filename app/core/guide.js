/* SPDX-License-Identifier: AGPL-3.0-only */
// Guided study: endings, book chapters and opening plans written in content/*.txt.
// A guide is a list of cards: read, mistake, ask and play. The texts are fetched
// only when one is opened; CONTENT_INDEX (raw/content-index.js) has the titles.
const GUIDE_KINDS={
  ending:{file:()=>"endings",section:"endings",title:"Finais",back:"Voltar aos finais",training:"endings"}
};
const GUIDE_STEP={read:"Entenda a ideia",mistake:"Erro comum",ask:"Sua vez",play:"Prática",text:"Leitura"};
const GUIDE_REVIEW_DAYS=[2,7,21,60];
const guideFiles=new Map();
function guideFile(name) {
  if (!guideFiles.has(name)) guideFiles.set(name,fetch("raw/"+name+".json").then(response=>{
    if (!response.ok) throw new Error("guide");
    return response.json();
  }).catch(error=>{guideFiles.delete(name);throw error;}));
  return guideFiles.get(name);
}
// Chapter ids are "book/chapter"; a saved id cannot have a slash.
const guideKey=(kind,id)=>kind+":"+id.replace("/",".");
// Study records are saved one at a time; what is still being saved already counts on screen.
const guidePending=new Map();
let guideQueue=Promise.resolve();
const guideProgress=(kind,id)=>({...playerStudy.curriculum(guideKey(kind,id)),...guidePending.get(guideKey(kind,id))});
function guideStore(key,changes,owner) {
  guidePending.set(key,{...guidePending.get(key),...changes});
  guideQueue=guideQueue.then(async()=>{
    for (let attempt=0;attempt<3;attempt++) {
      const value=guidePending.get(key);
      if (!value) return;
      const token=playerStudy.capture();
      if (!playerStudy.returnAllowed(owner,token)) {guidePending.delete(key);return;}
      try {
        await playerStudy.saveCurriculum(key,{...playerStudy.curriculum(key),...value},token);
        if (guidePending.get(key)===value) guidePending.delete(key);
        return;
      } catch (_) {await playerStudy.ensure();}
    }
    if (studio?.guide) learningMessage("Não foi possível salvar o progresso da aula. Tente novamente.",true);
  });
}
const guideDone=(kind,id)=>Number.isSafeInteger(guideProgress(kind,id).doneAt);
function guideDueList(now=Date.now()) {
  return [...STUDIES.map(({id,title})=>({kind:"ending",id,title})),...CONTENT_INDEX.openings.map(({id,title})=>({kind:"opening",id,title:title[0]})),
    ...CONTENT_INDEX.books.flatMap(book=>book.chapters.map(({id,title})=>({kind:"book",id:book.id+"/"+id,title:title[0]})))]
    .map(study=>({...study,due:guideProgress(study.kind,study.id).due})).filter(study=>reviewDue(study.due,now))
    .sort((a,b)=>a.due-b.due);
}

// {Nf3} is the English notation in the source text.
function guideWords(parts) {
  return lessonText(parts).replace(/\{([^}]+)\}/g,(_,san)=>localizedNotation(san));
}
function guideSay(parts,error=false,extra="") {
  const text=(typeof parts==="string"?parts:guideWords(parts))+(extra?" // "+extra:"");
  const blocks=text.split(" // ");
  msg('<span lang="'+uiLanguage+'">'+blocks.map(escapeHTML).join("<br><br>")+'</span>',error,{text:blocks.join(" "),lang:uiLanguage});
}

// What the player has to do stays in the box: the result comes before it and the clue after it, never in its place.
function guideTask({mark="",right=false,reason="",ask="",clue="",error=false}) {
  const lines=[ask,right?reason:""].filter(Boolean), before=right?"":reason, box=(tag,text)=>text?"<"+tag+">"+escapeHTML(text)+"</"+tag+">":"";
  msg('<div class="guide-task" lang="'+uiLanguage+'">'+(mark||before?'<p class="guide-verdict'+(right?" ok":"")+'">'+(right?learnIcon("check",true):"")+box("strong",mark&&uiText(mark))+(mark&&before?" ":"")+escapeHTML(before)+'</p>':"")+
    lines.map(text=>box("p",text)).join("")+
    (clue?'<details class="guide-clue" open><summary>'+uiText("Dica")+'</summary>'+box("p",clue)+'</details>':"")+'</div>',error,
    {text:[mark&&uiText(mark),before,...lines,clue].filter(Boolean).join(" "),lang:uiLanguage});
}

// The study left in the middle, the newest first: the start screen offers it.
function guideInProgress() {
  const books=CONTENT_INDEX.books.flatMap((book,index)=>book.chapters.map((chapter,at)=>({kind:"book",title:lessonText(book.title),detail:uiText("Capítulo {number}",{number:at+1})+" · "+lessonText(chapter.title),id:book.id+"/"+chapter.id,section:"book",book:book.id,name:uiText("Livro {number}",{number:index+1})+" · "+lessonText(chapter.title)})));
  const all=[...books,...STUDIES.map(({id,title})=>({kind:"ending",id,section:"endings",title:uiText(title),detail:uiText("Finais"),name:uiText("Finais")+" · "+uiText(title)})),
    ...CONTENT_INDEX.openings.map(({id,title})=>({kind:"opening",id,section:"openings",title:lessonText(title),detail:uiText("Aberturas e defesas"),name:uiText("Aberturas e defesas")+" · "+lessonText(title)}))];
  const [found]=playerStudy.reading(()=>all.map(study=>({...study,saved:guideProgress(study.kind,study.id)})))
    .filter(({saved})=>saved.at>0).sort((a,b)=>(b.saved.updatedAt??0)-(a.saved.updatedAt??0));
  return found?{name:found.name,title:found.title,detail:found.detail,ref:[found.kind,found.id],open:()=>contextualDirectActivity(()=>{if (found.book) openBook(found.book);else openLearn(found.section);return openGuide(found.kind,found.id);})}:null;
}
async function openGuide(kind,id,{card=null,fromTutor=false}={}) {
  const source=GUIDE_KINDS[kind], [itemId,chapterId]=id.split("/");
  const token=++TK;
  let items;
  try { items=await guideFile(source.file(itemId)); }
  catch (_) {
    if (token===TK) learningMessage("Não foi possível abrir este estudo. Tente novamente.",true);
    return false;
  }
  if (token!==TK) return false;
  const item=items.find(entry=>entry.id===itemId), holder=chapterId?item.chapters.find(chapter=>chapter.id===chapterId):item;
  const saved=guideProgress(kind,id);
  const start=card??(saved.at<holder.cards.length?saved.at:0);
  cancelLabAnalysis();
  studio={study:kind==="ending"?STUDIES.find(study=>study.id===itemId):{id,title:holder.title[0]},guide:{kind,id,item,holder,cards:holder.cards,index:0,right:0,wrong:0,marks:{},fromTutor}};
  if (card===0) guideForget(studio.guide);
  else for (const [index,right] of Object.entries(guideVisits()[guideKey(kind,id)]??{})) if (holder.cards[index]&&typeof right==="boolean") studio.guide.marks[index]=right;
  guideCount(studio.guide);
  guideCard(start??0);
  $("#studyPositionHeading h2, #learnActivity h2")?.focus({preventScroll:true});
  return true;
}
function guideCard(index) {
  const guide=studio.guide, card=guide.cards[index];
  if (!card) return guideFinish();
  TK++; lock=false; sel=null; pen=false; pf=null; arrows=[]; hint=null; AN=null;
  g=fenPosition(card.fen);
  // An opening is always seen from the side that plays it, whoever moves first in the example.
  flip=(guide.kind==="opening"?OP.find(opening=>opening.id===guide.item.id)?.lado:g.turn())==="b";
  Object.assign(guide,{index,ply:0,tries:0,helped:false,turns:0,solved:false,ended:false,hinted:false});
  Object.assign(studio,{fen:card.fen,side:g.turn(),done:false,step:0,studyAuthority:playerStudy.capture()});
  if (index!==guideProgress(guide.kind,guide.id).at) guideSave({at:index});
  guideSay(card.text);
  draw(); $("main").scrollTop=0;
}
const guideCurrent=()=>studio.guide.cards[studio.guide.index];
function guideSave(changes) {
  guideStore(guideKey(studio.guide.kind,studio.guide.id),changes,studio.studyAuthority);
}
// One result per exercise and per visit; the first answer is the one that counts. Leaving in the middle and
// coming back is the same visit: the answers already given are kept until the summary.
const GUIDE_VISITS="lcGuideVisits";
function guideVisits(next) {
  if (next) {
    const kept=Object.entries(next).slice(-30);
    try {writeSaved(GUIDE_VISITS,Object.fromEntries(kept));} catch (_) {}
    return next;
  }
  const saved=readSaved(GUIDE_VISITS,{});
  return saved&&typeof saved==="object"&&!Array.isArray(saved)?saved:{};
}
function guideForget(guide) {
  const {[guideKey(guide.kind,guide.id)]:_,...rest}=guideVisits();
  guideVisits(rest);
}
function guideCount(guide) {
  const given=Object.values(guide.marks);
  guide.right=given.filter(Boolean).length; guide.wrong=given.length-guide.right;
}
function guideResult(correct) {
  const guide=studio.guide;
  if (guide.solved||Object.hasOwn(guide.marks,guide.index)) return;
  guide.marks[guide.index]=correct;
  guideVisits({...guideVisits(),[guideKey(guide.kind,guide.id)]:guide.marks});
  guideCount(guide);
  const saved=guideProgress(guide.kind,guide.id);
  guideSave({[correct?"ok":"miss"]:(saved[correct?"ok":"miss"]??0)+1,...(correct?{}:{missAt:Date.now(),missCard:guide.index})});
}
function guideFinish() {
  const guide=studio.guide, saved=guideProgress(guide.kind,guide.id), now=Date.now();
  guideForget(guide);
  const box=guide.wrong?0:Math.min((saved.box??-1)+1,GUIDE_REVIEW_DAYS.length-1);
  guide.ended=true; studio.done=true; hint=null; sel=null;
  recognitionGuide(guide,saved,now);
  guideSave({at:0,doneAt:saved.doneAt??now,lastAt:now,box,due:now+GUIDE_REVIEW_DAYS[box]*DAY});
  recordOwnedTraining(GUIDE_KINDS[guide.kind].training,studio.studyAuthority);
  const total=guide.right+guide.wrong;
  guideSay(!total?uiText("Estudo concluído."):guide.wrong?
    uiText("Você acertou {right} de {total} na primeira tentativa. O tutor vai trazer este estudo de volta em {days} dias.",{right:guide.right,total,days:GUIDE_REVIEW_DAYS[box]}):
    uiText("Você acertou tudo na primeira tentativa. A próxima revisão fica para daqui a {days} dias.",{days:GUIDE_REVIEW_DAYS[box]}),false,
    guide.item.conclusion&&guide.holder===guide.item?guideWords(guide.item.conclusion):guide.holder.summary?guideWords(guide.holder.summary):"");
  draw();
  $("#guideNext")?.focus({preventScroll:true});
}

/* Moves */
function guideLine(card) {
  if (!card.line) Object.defineProperty(card,"line",{value:(card.moves??[]).map(([sans,text])=>({sans:sans.split(" "),text}))});
  return card.line;
}
function guideStep(delta) {
  const guide=studio.guide, card=guideCurrent(), line=guideLine(card);
  if (delta>0) for (const san of line[guide.ply].sans) play(san);
  else {for (const _ of line[guide.ply-1].sans) g.undo();AN=null;}
  guide.ply+=delta;
  const shown=line[guide.ply-1];
  guideSay(shown?.text??card.text);
  draw();
  $(delta<0&&guide.ply?"#guidePrevious":"#guideNext")?.focus({preventScroll:true});
}
function guideMove(move) {
  const guide=studio.guide, card=guideCurrent();
  if (guide.ended||lock) return;
  if (card.k==="play") return void guidePlayMove(move);
  if (card.k==="ask") return guideAnswer(move);
  // Reading: the expected move can also be made on the board.
  if (guideLine(card)[guide.ply]?.sans[0]===move.san) return guideStep(1);
  guideSay(uiText("Aqui o tutor conduz os lances. Use Próximo lance; daqui a pouco é a sua vez."));
  draw();
}
// Right or wrong is said in words, not only by the colour of the line. Some texts already begin with them.
const guideMark=(mark,text,already)=>already.test(text)?{reason:text}:{mark,reason:text};
function guideAnswer(move) {
  const guide=studio.guide, card=guideCurrent(), right=card.ok[move.san];
  if (guide.solved) return;
  if (right) {
    guideResult(true);
    guide.solved=true; studio.done=true; hint=null;
    play(move); guideTask({...guideMark("Certo!",guideWords(right),/^(certo[!.]|right[!.]|correct[!.]|¡correcto!)/i),right:true}); draw(); $("#guideNext")?.focus({preventScroll:true});
    return;
  }
  guideResult(false);
  guide.tries++;
  const reason=card.no?.[move.san]??card.other;
  const ask=guideWords(card.text), wrong=guideMark("Ainda não.",guideWords(reason),/^(ainda não|not yet|todavía no)/i);
  // A repeated mistake is explained in another way: first the reason, then the clue, then the piece.
  if (guide.tries>2) guidePiece({reason:uiText("Ainda não. A peça certa está marcada no tabuleiro. Se preferir, veja a resposta."),ask,error:true});
  else guideTask({...wrong,ask,clue:guide.hinted||guide.tries===2&&card.hint?guideWords(card.hint):"",error:true});
  draw();
}
function guideTarget() {
  const card=guideCurrent();
  return g.moves({verbose:true}).find(item=>item.san===Object.keys(card.ok)[0]);
}
function guidePiece(task) {
  sel=guideTarget().from; guideTask(task);
}
function guideHint() {
  const guide=studio.guide, card=guideCurrent();
  if (card.k==="play") return void guidePlayHint();
  guide.helped=true;
  const ask=guideWords(card.text);
  if (card.hint&&!guide.hinted) {guide.hinted=true;guideTask({ask,clue:guideWords(card.hint)});}
  else guidePiece({ask,clue:uiText("Comece por esta peça. Para onde ela pode ir?")});
  draw(); $("#guideHint")?.focus({preventScroll:true});
}
function guideReveal() {
  const guide=studio.guide, card=guideCurrent(), move=guideTarget();
  guideResult(false);
  guide.solved=true; studio.done=true; hint=null;
  play(move); guideSay(uiText(/[O=]/.test(move.san)?"A resposta era {move}.":"A resposta era {move}: {piece} para {square}.",{move:localizedNotation(move.san),piece:pzPiece(move.piece),square:move.to}),false,guideWords(card.ok[move.san]));
  draw(); $("#guideNext")?.focus({preventScroll:true});
}

/* Practice against the local engine */
const guideScore=result=>result?result.mate?(result.mate>0?10000:-10000):result.cp:null;
function guideWon(card,move) {
  if (g.in_checkmate()) return true;
  if (card.m==="promotion"||card.m==="win") {
    const side=studio.side, rest=g.fen().split(" ")[0], enemy=side==="w"?/[pnbrq]/:/[PNBRQ]/, strong=side==="w"?/[QR]/:/[qr]/;
    if (!enemy.test(rest)&&strong.test(rest)) return true;
    return card.m==="promotion"&&Boolean(move.promotion)&&/[qr]/.test(move.promotion);
  }
  return false;
}
function guidePlayEnd(ok,text) {
  const guide=studio.guide;
  if (ok) {guideResult(true);recognitionPractice(guide,guideCurrent(),g.in_checkmate());}
  studio.done=true; guide.solved=ok; guide.failed=!ok; lock=false; hint=null;
  guideSay(uiText(text),!ok); draw(); $(ok?"#guideNext":"#guideReset")?.focus({preventScroll:true});
}
async function guidePlayMove(move) {
  const activity=studio, guide=activity.guide, card=guideCurrent(), draws=card.m==="draw";
  const before=g.fen(), token=TK;
  if (!play(move)) return;
  hint=null; guide.turns++;
  if (g.in_checkmate()) return guidePlayEnd(!draws||true,"Xeque-mate. Exercício concluído.");
  if (g.game_over()) return guidePlayEnd(draws,draws?"Empate garantido. Era esse o objetivo.":"A posição terminou empatada. Recomece e procure outro plano.");
  lock=true; learningMessage("Buscando a resposta da defesa…"); draw();
  const result=await evalFen(g.fen(),"full");
  if (token!==TK||studio!==activity) return;
  const reply=g.moves({verbose:true}).find(candidate=>moveCode(candidate)===result?.best);
  if (!reply) {lock=false;g.undo();return void (learningMessage("Defesa indisponível. Recomece para tentar novamente.",true),draw());}
  // The move gave the result away: show why and let the player try again from the same position.
  // Positions that the engine misjudges carry judge:"off"; the others need a second, deeper look.
  const lost=value=>value&&(draws?guideScore(value)>=600:guideScore(value)>=-20);
  let slipped=card.judge!=="off"&&lost(result);
  if (slipped) {
    slipped=lost(await evalFen(g.fen(),"deep"));
    if (token!==TK||studio!==activity) return;
  }
  if (slipped) {
    const reason=puzzleMistake(before,move,result);
    g.undo(); AN=null; lock=false; guideResult(false); guide.slips=(guide.slips??0)+1;
    guideSay(uiText(draws?"Esse lance perde a partida.":"Esse lance deixa a vitória escapar.")+" "+reason,true,
      guide.slips>1&&card.hint?guideWords(card.hint):uiText("A posição voltou. Tente outro lance."));
    return draw();
  }
  if (guideWon(card,move)) return guidePlayEnd(true,card.m==="promotion"?"Peão promovido. Exercício concluído.":"Posição ganha. Exercício concluído.");
  play(reply); lock=false;
  // Without the pieces that give the mate, the exercise cannot be finished any more.
  if (card.m==="mate"&&reply.captured&&reply.captured!=="p"&&!g.in_checkmate()) {guideResult(false);return guidePlayEnd(false,uiText("O adversário capturou {piece}. Sem essa peça, este exercício acabou. Recomece e, antes de cada lance, confira quem alcança a casa de chegada.",{piece:pzPiece(reply.captured)}));}
  if (g.in_checkmate()) {guideResult(false);return guidePlayEnd(false,"Seu rei levou mate. Recomece e proteja as casas de fuga.");}
  if (g.game_over()) return guidePlayEnd(draws,draws?"Empate garantido. Era esse o objetivo.":"A posição terminou empatada. Recomece para tentar outra sequência.");
  if (draws&&guide.turns>=12) return guidePlayEnd(true,"Você segurou doze lances sem perder o empate. Exercício concluído.");
  guideSay(uiText(draws?"O adversário jogou {move}. Continue segurando.":"O adversário jogou {move}. Sua vez.",{move:localizedNotation(reply.san)}));
  draw();
}
/* Two rooks against a bare king: the engine mates with the help of the king, but the lesson teaches the ladder, where the
   rooks work alone. The hint follows the lesson: close a rank (or file) next to the king, check with the other rook, and
   take a rook that is touched by the king to the far side. A short search over the rooks only. */
function ladderMove(board) {
  const side=board.turn(), pieces=pzPieces(board), rooks=pieces.filter(item=>item.type==="r"&&item.color===side);
  if (rooks.length!==2||pieces.length!==4||pieces.some(item=>!"kr".includes(item.type))) return null;
  const own=pzXY(pieces.find(item=>item.type==="k"&&item.color===side).square), start=rooks.map(item=>pzXY(item.square)), foe=pzXY(pieces.find(item=>item.type==="k"&&item.color!==side).square);
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1], near=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))<=1, inside=([x,y])=>x>=0&&x<8&&y>=0&&y<8;
  const sees=(from,to,blocks)=>{
    if (same(from,to)||from[0]!==to[0]&&from[1]!==to[1]) return false;
    const dx=Math.sign(to[0]-from[0]), dy=Math.sign(to[1]-from[1]);
    for (let x=from[0]+dx,y=from[1]+dy;x!==to[0]||y!==to[1];x+=dx,y+=dy) if (blocks.some(block=>same(block,[x,y]))) return false;
    return true;
  };
  const steps=PZ_STEPS.k;
  const replies=(pair,king)=>steps.map(([dx,dy])=>[king[0]+dx,king[1]+dy]).filter(to=>inside(to)&&!near(to,own)&&!pair.some((rook,index)=>!same(rook,to)&&sees(rook,to,[own,pair[1-index]])));
  const checked=(pair,king)=>pair.some((rook,index)=>sees(rook,king,[own,pair[1-index]]));
  const moves=(pair,king)=>pair.flatMap((rook,index)=>PZ_LINES.r.flatMap(([dx,dy])=>{
    const found=[];
    for (let x=rook[0]+dx,y=rook[1]+dy;inside([x,y])&&![own,king,pair[1-index]].some(block=>same(block,[x,y]));x+=dx,y+=dy) found.push(index?[pair[0],[x,y]]:[[x,y],pair[1]]);
    return found;
  }));
  // Lower is better: how many lines the king still has beyond the wall, and how far the rooks are from being a ladder.
  // The king is always pushed to the edge farthest from the other king, so that every hint goes the same way.
  const [axis,way]=[[1,1,7-own[1]],[1,-1,own[1]],[0,1,7-own[0]],[0,-1,own[0]]].reduce((best,item)=>item[2]>best[2]?item:best);
  const at=point=>way>0?point[axis]:7-point[axis];
  const cost=(pair,king)=>{
    const k=at(king), below=pair.map(at).filter(line=>line<k), wall=below.length?Math.max(...below):-1;
    const other=pair.map(at).filter(line=>line!==wall), gap=other.length?Math.min(...other.map(line=>Math.abs(line-wall-1))):1;
    const touch=pair.reduce((sum,rook)=>sum+Math.max(0,3-Math.abs(rook[1-axis]-king[1-axis])),0);
    return (7-wall)*20+gap*3+touch*2;
  };
  const worst=(pair,king,depth)=>{
    const answers=replies(pair,king);
    if (!answers.length) return checked(pair,king)?-1000+(2-depth):1e6;
    let value=-1e6;
    for (const to of answers) {
      if (pair.some(rook=>same(rook,to))) return 1e5;
      let best=cost(pair,to);
      if (depth) {best=1e6;for (const next of moves(pair,to)) best=Math.min(best,worst(next,to,depth-1));}
      value=Math.max(value,best);
    }
    return value;
  };
  let choice=null, score=Infinity;
  for (const pair of moves(start,foe)) {
    const value=worst(pair,foe,1);
    if (value<score) {score=value;choice=pair;}
  }
  const index=choice&&(same(choice[0],start[0])?1:0);
  return choice?board.moves({verbose:true}).find(move=>move.from===pzSquare(...start[index])&&move.to===pzSquare(...choice[index]))??null:null;
}
async function guidePlayHint() {
  const activity=studio, token=TK, fen=g.fen();
  if (lock) return;
  lock=true; learningMessage("Procurando uma boa ideia…"); draw();
  const ladder=ladderMove(g), result=ladder?{best:moveCode(ladder)}:await evalFen(fen,"deep");
  if (token!==TK||studio!==activity||g.fen()!==fen) return;
  lock=false; activity.guide.helped=true;
  const move=g.moves({verbose:true}).find(candidate=>moveCode(candidate)===result?.best);
  if (!move) {learningMessage("Dica indisponível agora.",true);return draw();}
  hint=[move.from,move.to,"#1F9D55"];
  guideTask({ask:guideWords(guideCurrent().text),clue:uiText("Uma boa ideia é {move}. Antes de jogar, diga para você mesmo o que ela ameaça ou impede.",{move:localizedNotation(move.san)})});
  draw();
}

/* Screen */
const guideStepName=(guide,index)=>GUIDE_KINDS[guide.kind].steps?.[index]??GUIDE_STEP[guide.cards[index].k];
function guideStage() {
  const {guide}=studio;
  return guide.ended?uiText("Resumo"):uiText(guideStepName(guide,guide.index));
}
function guideHeading() {
  const {guide}=studio, source=GUIDE_KINDS[guide.kind];
  return [guide.holder===guide.item?uiText(source.title):lessonText(guide.item.title),guideStage()];
}
function guideNextStudy() {
  const {guide}=studio;
  if (guide.kind==="ending") {
    const list=STUDIES, at=list.findIndex(study=>study.id===guide.id);
    const next=[...list.slice(at+1),...list.slice(0,at)].find(study=>!guideDone("ending",study.id));
    return next&&{id:next.id,title:uiText(next.title)};
  }
  if (!guide.item.chapters) return null;
  const chapters=guide.item.chapters, at=chapters.indexOf(guide.holder);
  return chapters[at+1]&&{id:guide.item.id+"/"+chapters[at+1].id,title:lessonText(chapters[at+1].title)};
}
function guidePanel() {
  const {guide}=studio, source=GUIDE_KINDS[guide.kind], cards=guide.cards, card=cards[guide.index], line=guideLine(card);
  const reading=!["ask","play"].includes(card.k), atEnd=guide.ply>=line.length, next=guide.ended?guideNextStudy():null;
  $("#curriculumSessionStage").textContent=guide.ended?uiText("Resumo"):uiText("Parte {index} de {total}",{index:guide.index+1,total:cards.length})+" · "+guideStage();
  $("#curriculumSessionTurn").textContent=guide.ended||reading&&!line.length?"":uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam");
  const button=(id,label,primary=false,disabled=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':"")+(disabled?" disabled":"")+'>'+escapeHTML(label)+'</button>';
  let actions="";
  // The button that goes forward is always the last one, in the same corner.
  if (guide.ended) actions=(guide.item.lesson&&CURRICULUM_LESSONS[guide.item.lesson]?button("guideLesson",uiText("Ver a aula deste tema")):"")+button("guideAgain",uiText("Estudar de novo"),!next&&!source.finish)+
    (next||source.finish?button("guideNext",next?uiText("Próximo: {title}",{title:next.title}):uiText(source.finish.label),true):"");
  else if (reading) actions=button("guidePrevious",uiText(guide.ply||!guide.index?"Lance anterior":"Parte anterior"),false,!guide.ply&&!guide.index)+
    button("guideNext",uiText(atEnd?"Continuar":"Próximo lance"),true);
  else if (guide.solved) actions=button("guideReset",uiText("Refazer"))+button("guideNext",uiText("Continuar"),true);
  else if (card.k==="ask") actions=button("guideHint",uiText("Dica"))+button("guideReveal",uiText("Ver a resposta"));
  else actions=button("guideReset",uiText("Recomeçar"),Boolean(guide.failed))+button("guideHint",uiText("Dica"),false,lock||Boolean(guide.failed));
  $("#learnActivity").innerHTML='<article class="endgame-work unit-practice guide-work"><header class="unit-intro"><h2 tabindex="-1">'+escapeHTML(lessonText(guide.holder.title))+'</h2></header>'+
    (guide.ended?'<div data-day-strip>'+studyDayStrip.html()+'</div>':"")+
    '<div class="action-grid endgame-actions guide-actions">'+actions+'</div>'+
    '<div role="group" class="guide-parts" aria-label="'+escapeHTML(uiText("Partes do estudo"))+'">'+cards.map((entry,index)=>
      '<button type="button" data-guide-part="'+index+'" aria-label="'+(index+1)+". "+escapeHTML(uiText(guideStepName(guide,index)))+'"'+(index===guide.index&&!guide.ended?' aria-current="step"':"")+'><span aria-hidden="true">'+(index+1)+'</span><span class="guide-part-name">'+
      escapeHTML(uiText(guideStepName(guide,index)))+'</span></button>').join("")+'</div>'+
    (guide.holder.goal&&!guide.ended?'<p class="guide-goal">'+escapeHTML(guideWords(guide.holder.goal))+'</p>':"")+
    '<button type="button" class="learn-back" id="studioBack" hidden>'+escapeHTML(uiText(source.back))+'</button></article>';
  const bar=$("#learnActivity .guide-actions");
  bindTouchPress(bar,()=>getComputedStyle(bar).position==="sticky");
  const on=(id,action)=>{const node=$("#"+id);if (node) node.onclick=action;};
  on("guidePrevious",()=>guide.ply?guideStep(-1):guideCard(guide.index-1));
  on("guideNext",()=>guide.ended?next?openGuide(guide.kind,next.id):source.finish.run(guide):reading&&!atEnd?guideStep(1):guideCard(guide.index+1));
  on("guideAgain",()=>openGuide(guide.kind,guide.id,{card:0}));
  on("guideLesson",()=>{openLearn("curriculum");openCurriculumStage(guide.item.lesson,"example");});
  on("guideHint",guideHint);
  on("guideReveal",guideReveal);
  on("guideReset",()=>{guide.failed=false;guideCard(guide.index);$("#guideHint")?.focus({preventScroll:true});});
  on("studioBack",guideLeave);
  $("#learnActivity").querySelectorAll("[data-guide-part]").forEach(part=>part.onclick=()=>{
    guide.failed=false; guideCard(Number(part.dataset.guidePart));
    $('[data-guide-part="'+part.dataset.guidePart+'"]')?.focus({preventScroll:true});
  });
}
function guideLeave() {
  const {guide}=studio;
  if (guide.fromTutor&&contextualBack()) return;
  if (GUIDE_KINDS[guide.kind].leave) return GUIDE_KINDS[guide.kind].leave(guide);
  openLearn(learnSection);
  $('[data-study="'+guide.id+'"]')?.focus({preventScroll:true});
}

/* Endings menu */
const ENDING_GROUPS=[["mates","Mates básicos"],["pawns","Finais de peões"],["rooks","Finais de torres"],["queens","Finais de damas"],
  ["bishops","Finais de bispos"],["knights","Finais de cavalos"],["mixed","Peças diferentes"]];
const ENDING_LEVELS=["","Básico","Intermediário","Avançado"];
function endingState(id) {
  const saved=guideProgress("ending",id);
  return reviewDue(saved.due)?"Hora de revisar":saved.doneAt?"Concluído":saved.at?"Continuar":"";
}
function endingRow(study) {
  const state=endingState(study.id);
  return '<button type="button" class="task" data-study="'+study.id+'"><span class="taskicon">'+learnIcon(state==="Concluído"?"check":"board")+'</span><span class="tasktext"><strong>'+
    escapeHTML(uiText(study.title))+'</strong><span>'+escapeHTML(uiText(ENDING_LEVELS[study.level])+(state?" · "+uiText(state):""))+'</span></span>'+learnIcon("chevron",true)+'</button>';
}
function endingsMenu(menu) {
  const done=STUDIES.filter(study=>guideDone("ending",study.id)).length;
  const due=STUDIES.find(study=>endingState(study.id)==="Hora de revisar"), next=due??STUDIES.find(study=>endingState(study.id)==="Continuar")??STUDIES.find(study=>!endingState(study.id));
  menu.insertAdjacentHTML("beforeend",'<section class="guide-path"><p>'+escapeHTML(uiText("{done} de {total} finais concluídos",{done,total:STUDIES.length}))+'</p><progress max="'+STUDIES.length+'" value="'+done+'" aria-label="'+escapeHTML(uiText("Finais concluídos"))+'"></progress>'+
    (next?'<button type="button" class="primary" data-study="'+next.id+'">'+escapeHTML(uiText(due?"Revisar: {title}":done||endingState(next.id)?"Continuar: {title}":"Começar: {title}",{title:uiText(next.title)}))+'</button>':"")+'</section>');
  for (const [group,name] of ENDING_GROUPS) menu.insertAdjacentHTML("beforeend",'<section class="explorelist endgame-list"><h2>'+escapeHTML(uiText(name))+'</h2>'+STUDIES.filter(study=>study.group===group).map(endingRow).join("")+'</section>');
}

Object.assign(UI_MESSAGES,Object.fromEntries(CONTENT_INDEX.endings.map(entry=>[entry.title[0],entry.title.slice(1)])),{
  "Entenda a ideia":["Understand the idea","Entiende la idea"],"Erro comum":["Common mistake","Error común"],"Sua vez":["Your turn","Tu turno"],"Prática":["Practice","Práctica"],"Leitura":["Reading","Lectura"],
  "Resumo":["Summary","Resumen"],"Parte {index} de {total}":["Part {index} of {total}","Parte {index} de {total}"],"Partes do estudo":["Parts of this study","Partes del estudio"],
  "Não foi possível abrir este estudo. Tente novamente.":["This study could not be opened. Try again.","No se pudo abrir este estudio. Inténtalo de nuevo."],
  "Estudo concluído.":["Study completed.","Estudio completado."],
  "Você acertou {right} de {total} na primeira tentativa. O tutor vai trazer este estudo de volta em {days} dias.":["You got {right} of {total} right on the first try. The tutor will bring this study back in {days} days.","Acertaste {right} de {total} en el primer intento. El tutor traerá este estudio de vuelta en {days} días."],
  "Você acertou tudo na primeira tentativa. A próxima revisão fica para daqui a {days} dias.":["You got everything right on the first try. The next review is in {days} days.","Acertaste todo en el primer intento. El próximo repaso será en {days} días."],
  "Aqui o tutor conduz os lances. Use Próximo lance; daqui a pouco é a sua vez.":["The tutor leads the moves here. Use Next move; your turn comes soon.","Aquí el tutor guía las jugadas. Usa Siguiente jugada; pronto será tu turno."],
  "Pense assim:":["Think of it this way:","Piénsalo así:"],
  "Ainda não. A peça certa está marcada no tabuleiro. Se preferir, veja a resposta.":["Not yet. The right piece is marked on the board. You can also see the answer.","Todavía no. La pieza correcta está marcada en el tablero. Si prefieres, mira la respuesta."],
  "Comece por esta peça. Para onde ela pode ir?":["Start with this piece. Where can it go?","Empieza por esta pieza. ¿Adónde puede ir?"],
  "A resposta era {move}: {piece} para {square}.":["The answer was {move}: {piece} to {square}.","La respuesta era {move}: {piece} a {square}."],"Livro {number}":["Book {number}","Libro {number}"],"Certo!":["Right!","¡Correcto!"],"Ainda não.":["Not yet.","Todavía no."],
  "O adversário capturou {piece}. Sem essa peça, este exercício acabou. Recomece e, antes de cada lance, confira quem alcança a casa de chegada.":["The opponent took {piece}. Without it, this exercise is over. Start again and, before each move, check who can reach the square you are going to.","El rival capturó {piece}. Sin esa pieza, este ejercicio terminó. Empieza de nuevo y, antes de cada jugada, mira quién alcanza la casilla de llegada."],
  "A resposta era {move}.":["The answer was {move}.","La respuesta era {move}."],"Ver a resposta":["Show the answer","Ver la respuesta"],"Refazer":["Try again","Repetir"],
  "Empate garantido. Era esse o objetivo.":["The draw is safe. That was the goal.","Tablas aseguradas. Ese era el objetivo."],
  "Esse lance perde a partida.":["This move loses the game.","Esa jugada pierde la partida."],"Esse lance deixa a vitória escapar.":["This move lets the win slip.","Esa jugada deja escapar la victoria."],
  "A posição voltou. Tente outro lance.":["The position is back. Try another move.","La posición volvió. Prueba otra jugada."],
  "Posição ganha. Exercício concluído.":["Won position. Exercise completed.","Posición ganada. Ejercicio completado."],
  "Seu rei levou mate. Recomece e proteja as casas de fuga.":["Your king was mated. Restart and guard the escape squares.","Tu rey recibió mate. Reinicia y protege las casillas de huida."],
  "Você segurou doze lances sem perder o empate. Exercício concluído.":["You held for twelve moves without losing the draw. Exercise completed.","Aguantaste doce jugadas sin perder las tablas. Ejercicio completado."],
  "O adversário jogou {move}. Continue segurando.":["The opponent played {move}. Keep holding.","El rival jugó {move}. Sigue aguantando."],"O adversário jogou {move}. Sua vez.":["The opponent played {move}. Your turn.","El rival jugó {move}. Tu turno."],
  "Procurando uma boa ideia…":["Looking for a good idea…","Buscando una buena idea…"],"Dica indisponível agora.":["No hint available right now.","Pista no disponible ahora."],
  "Uma boa ideia é {move}. Antes de jogar, diga para você mesmo o que ela ameaça ou impede.":["A good idea is {move}. Before playing it, tell yourself what it threatens or prevents.","Una buena idea es {move}. Antes de jugarla, dite qué amenaza o qué impide."],
  "Próximo: {title}":["Next: {title}","Siguiente: {title}"],"Estudar de novo":["Study again","Estudiar de nuevo"],"Ver a aula deste tema":["See the lesson on this topic","Ver la clase de este tema"],"Parte anterior":["Previous part","Parte anterior"],
  "Mates básicos":["Basic mates","Mates básicos"],"Finais de peões":["Pawn endings","Finales de peones"],"Finais de torres":["Rook endings","Finales de torres"],"Finais de damas":["Queen endings","Finales de damas"],
  "Finais de bispos":["Bishop endings","Finales de alfiles"],"Finais de cavalos":["Knight endings","Finales de caballos"],"Peças diferentes":["Different pieces","Piezas distintas"],
  "Básico":["Basic","Básico"],"Hora de revisar":["Time to review","Hora de repasar"],"Concluído":["Completed","Completado"],
  "{done} de {total} finais concluídos":["{done} of {total} endings completed","{done} de {total} finales completados"],"Finais concluídos":["Endings completed","Finales completados"],
  "Revisar: {title}":["Review: {title}","Repasar: {title}"],"Continuar: {title}":["Continue: {title}","Continuar: {title}"],"Começar: {title}":["Start: {title}","Empezar: {title}"],
  "Entenda a ideia, pratique contra o motor, veja o erro comum e aplique em outra posição.":["Understand the idea, practise against the engine, see the common mistake and apply it to another position.","Entiende la idea, practica contra el motor, mira el error común y aplícala en otra posición."]
});
