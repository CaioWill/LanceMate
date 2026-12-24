/* SPDX-License-Identifier: AGPL-3.0-only */
// The tutor's path for a mistake that repeats: lesson, own position, puzzles, ending or chapter, review.
// Rules only. Every reason names a game, a move and what happened; the texts are in raw/tutor-paths.js.
const TUTOR_PATH_GAMES=2, TUTOR_PATH_PUZZLES=5;
const tutorFill=(parts,params)=>lessonText(parts).replace(/\{(\w+)\}/g,(whole,key)=>params[key]??whole);

/* What went wrong in one analysed move */
const tutorStoredMove=(board,san)=>san?tutorMoves(board).find(move=>pt(move.san)===san):undefined;
function tutorForkTargets(after,move) {
  const enemy=after.turn(), type=move.promotion??move.piece;
  const hits=pzAttacks(after,move.to).filter(hit=>hit.piece?.color===enemy&&
    (hit.piece.type==="k"||PZ_VALUE[hit.piece.type]>PZ_VALUE[type]||hit.piece.type!=="p"&&!pzAttackers(after,hit.to,enemy).length));
  return hits.length>1?hits.sort((a,b)=>PZ_VALUE[b.piece.type]-PZ_VALUE[a.piece.type]).slice(0,3).map(hit=>[hit.piece.type,hit.to]):null;
}
const tutorTakenAt=move=>move.flags.includes("e")?move.to[0]+move.from[1]:move.to;
const tutorCanRetake=(after,move)=>after.moves({verbose:true}).some(reply=>reply.to===move.to&&reply.captured);
function tutorEndingPoint(board) {
  const count={w:"",b:""};
  for (const {type,color} of pzPieces(board)) if (type!=="k"&&type!=="p") count[color]+=type;
  if (count.w.length>1||count.b.length>1) return null;
  const pieces=count.w+count.b;
  if (!pieces) return "pawn-ending";
  if (pieces.includes("q")) return /^q+$/.test(pieces)?"queen-ending":"mixed-ending";
  return /^r+$/.test(pieces)?"rook-ending":/^b+$/.test(pieces)?"bishop-ending":/^n+$/.test(pieces)?"knight-ending":"mixed-ending";
}
// My piece stuck in front of my king that the calculated line then takes.
function tutorPinnedLoss(after,line) {
  const color=after.turn()==="w"?"b":"w", board=new Chess(after.fen()), pinned=new Map();
  for (const [index,san] of line.entries()) {
    const move=tutorStoredMove(board,san);
    if (!move) break;
    if (index%2===0&&pinned.has(move.to)&&move.captured) return [pinned.get(move.to),move.to];
    board.move(move);
    if (index%2) continue;
    for (const item of pzPieces(board,color==="w"?"b":"w").filter(item=>PZ_LINES[item.type]))
      for (const hit of pzAttacks(board,item.square,true))
        if (hit.piece?.type==="k"&&hit.piece.color===color&&hit.behind?.piece.color===color&&hit.behind.piece.type!=="p") pinned.set(hit.behind.square,hit.behind.piece.type);
  }
  return null;
}
function tutorBackRank(after,line) {
  const board=new Chess(after.fen());
  for (const san of line) {const move=tutorStoredMove(board,san);if (!move) return false;board.move(move);}
  if (!board.in_checkmate()) return false;
  const color=board.turn(), king=pzKing(board,color), home=color==="w"?"1":"8", front=color==="w"?2:7, [x]=pzXY(king);
  return king[1]===home&&pzAttackers(board,king,color==="w"?"b":"w").some(item=>"rq".includes(item.type)&&item.square[1]===home)&&
    [x-1,x,x+1].filter(file=>{const piece=file>=0&&file<8?board.get(pzSquare(file,front-1)):null;return piece?.type==="p"&&piece.color===color;}).length>1;
}
/* Mistakes of a game, kept while its analysis is the same */
const tutorGameCache=new WeakMap();
function tutorGameMistakes(game) {
  if (!game.an) return [];
  const saved=tutorGameCache.get(game);
  if (saved?.an===game.an) return saved.list;
  const color=historyColor(game), list=[], at=matchDate(game)??0;
  const wrong=new Set(game.an.flatMap((row,index)=>row.cls>=4&&!row.given&&!row.provisional&&tutorTaught(row)&&row.san===game.mv[index]&&recordTurn(game,index)===color?[index]:[]));
  try {
    if (wrong.size) {
      const board=recordStart(game.initialFen), last=Math.max(...wrong);
      for (const [index,row] of game.an.entries()) {
        if (wrong.has(index)) {
          const mistake=tutorCause(board,row);
          tutorSoften(board,row);
          // A small difference nobody can see is not a weakness, and never enters the plan.
          if (mistake&&mistake.point!=="unclear") list.push({...mistake,game,ply:index+1,at,drop:tutorWeight(row)});
        }
        if (index===last||!board.move({from:row.from,to:row.to,promotion:/=([QRBN])/.exec(row.san)?.[1].toLowerCase()})) break;
      }
    }
    const lost=color==="w"?"Pretas venceram":"Brancas venceram", ply=game.mv.length-Number(recordTurn(game,game.mv.length-1)!==color);
    if (game.finish?.reason==="Tempo esgotado"&&game.r===lost&&ply>0) list.push({point:"clock",move:game.mv[ply-1],game,ply,at,drop:20});
  } catch (_) {}
  tutorGameCache.set(game,{an:game.an,list});
  return list;
}

const tutorMomentTitle=(game,ply,move)=>tutorTitle((tutorTaught(move)?tutorCause(new Chess(fenAt(ply)),move)?.point:null)??"unclear");
// The same mistake in the games that were analysed, and the points of one game.
const tutorTimesSeen=point=>H.filter(game=>trainingGameEligible(game)&&validAnalysis(game)).reduce((sum,game)=>sum+tutorGameMistakes(game).filter(entry=>entry.point===point).length,0);
function tutorPointsOf(game) {
  const count=new Map();
  for (const {point} of tutorGameMistakes(game)) count.set(point,(count.get(point)??0)+1);
  return [...count].sort((a,b)=>b[1]-a[1]);
}
// The same, counting too what was given away with the game already decided: how often it happens, not how much it cost.
function tutorPointsSeen(game) {
  const count=new Map(tutorPointsOf(game)), color=historyColor(game);
  if (game.an?.some(row=>row.given)) for (const point of tutorMemory.of(game).get("given:"+color,()=>{
    const points=[];
    try {
      const board=recordStart(game.initialFen);
      for (const [index,row] of game.an.entries()) {
        if (row.given&&!row.provisional&&row.san===game.mv[index]&&recordTurn(game,index)===color) {
          const point=tutorCause(board,row)?.point;
          if (point&&point!=="unclear") points.push(point);
        }
        if (!board.move(game.mv[index])) break;
      }
    } catch (_) {}
    return points;
  })) count.set(point,(count.get(point)??0)+1);
  return count;
}
/* Where the player stands in each study */
const TUTOR_SECTIONS={lesson:"curriculum",ending:"endings",book:"book",opening:"openings"};
const tutorRefKey=([kind,id])=>kind+":"+id;
function tutorRefTitle([kind,id]) {
  if (kind==="lesson") return lessonText(CURRICULUM_LESSONS[id].title);
  if (kind==="ending") return uiText(STUDIES.find(study=>study.id===id).title);
  if (kind==="opening") return lessonText(CONTENT_INDEX.openings.find(entry=>entry.id===id).title);
  const [book,chapter]=id.split("/");
  return lessonText(CONTENT_INDEX.books.find(entry=>entry.id===book).chapters.find(entry=>entry.id===chapter).title);
}
// first: when it was finished for the first time; last: the most recent pass; due: next review.
function tutorRefState([kind,id]) {
  if (kind==="lesson") {
    const progress=curriculumProgress(id), studied=lessonStudied(id);
    return {first:studied?progress.practiceAt||progress.recalledAt||1:0,last:studied?Math.max(progress.practiceAt||1,progress.recalledAt||0):0,
      due:progress.due,missed:progress.recalledAt?0:progress.miss??Number(progress.transfer===false),started:Boolean(progress.practiceAt)};
  }
  const progress=guideProgress(kind,id);
  return {first:progress.doneAt||0,last:progress.lastAt||0,due:progress.due,missed:progress.box>0?0:progress.miss||0,started:progress.at>0};
}
function openTutorRef(ref) {
  const [kind,id]=ref;
  contextualDirectActivity(()=>{
    if (kind==="book") openBookId=id.split("/")[0];
    openLearn(TUTOR_SECTIONS[kind]);
    if (kind==="lesson") openCurriculumStage(id,lessonStep(id).stage);
    else openGuide(kind,id,{fromTutor:true});
  });
}

/* Mistakes made while studying count too */
const tutorPathOf=(()=>{let map;return ref=>{
  if (!map) {
    map=new Map();
    for (const field of ["lesson","then"]) for (const [id,path] of Object.entries(TUTOR_PATHS)) if (!map.has(tutorRefKey(path[field]))) map.set(tutorRefKey(path[field]),id);
  }
  return map.get(tutorRefKey(ref));
};})();
function tutorStudyMistakes() {
  const found=new Map(), add=(id,missed,text)=>{
    const item=found.get(id)??{missed:0,facts:[]};
    item.missed+=missed; item.facts.push(text); found.set(id,item);
  };
  for (const [theme,{n,missed,open}] of Object.entries(puzzleThemeStats()))
    if (open>=2&&missed/n>=.34&&TUTOR_THEME_PATH[theme]) add(TUTOR_THEME_PATH[theme],open,uiText("Nos puzzles de {theme}, você errou {missed} de {n}.",{theme:uiText(PUZZLE_THEMES[theme][0]).toLocaleLowerCase(uiLanguage),missed,n}));
  const seen=new Set();
  for (const path of Object.values(TUTOR_PATHS)) for (const ref of [path.lesson,path.then]) {
    if (seen.has(tutorRefKey(ref))) continue;
    seen.add(tutorRefKey(ref));
    const {missed}=tutorRefState(ref);
    if (missed) add(tutorPathOf(ref),missed,uiText(missed>1?"Em “{title}”, você errou {count} respostas.":"Em “{title}”, uma resposta saiu errada.",{title:tutorRefTitle(ref),count:missed}));
  }
  return found;
}

/* Facts */
function tutorFact(entry) {
  const stamp=matchDate(entry.game);
  return uiText("Sua partida: {game}, lance {number}.",{number:recordMoveNumber(entry.game,entry.ply-1).match(/\d+/)[0],
    game:historyTitle(entry.game)+(stamp?" ("+new Date(stamp).toLocaleDateString(uiLanguage,{day:"2-digit",month:"2-digit"})+")":"")})+" "+tutorStory(entry);
}

/* The opening the player actually reached, when there is a study for it */
function tutorOpeningFor(game) {
  const side=historyColor(game);
  let best=null, length=2;
  if (game.initialFen) return null;
  for (const opening of OP) {
    if (opening.lado!==side) continue;
    for (const line of [opening.b,...opening.v]) {
      let same=0;
      while (same<line.mv.length&&line.mv[same][0]===game.mv[same]) same++;
      if (same>length) {length=same;best=opening.id;}
    }
  }
  return best;
}

const TUTOR_READ={lesson:["Aula","Ver a aula"],book:["Capítulo","Ler o capítulo"],ending:["Final","Estudar o final"],opening:["Abertura","Estudar a abertura"]};
function tutorPathSteps(item,now) {
  const {path,entries,learned,again}=item, newest=entries[0]?.at??0, since=again?newest:0;
  const read=ref=>{
    const [name,action]=TUTOR_READ[ref[0]], state=tutorRefState(ref);
    return {kind:ref[0],ref,name:uiText(name),title:tutorRefTitle(ref),action:uiText(state.started&&!state.last?"Continuar":action),done:state.last>since,start:()=>openTutorRef(ref)};
  };
  const steps=[read(again?path.back:path.lesson)];
  // When the mistake returned, the position to redo is the newest one that can be practised, and only that one closes the step.
  const drilled=entry=>entry.game.drills?.[entry.ply-1], latest=again?entries.find(entry=>entry.at>learned&&entry.best&&tutorPriorityPracticeEligible(entry,Infinity)):null;
  const redone=Boolean(again?latest&&drilled(latest):entries.some(drilled));
  const own=again?latest:entries.find(entry=>entry.best&&tutorPriorityPracticeEligible(entry,now));
  if (own||redone) steps.push({kind:"practice",name:uiText("Prática"),title:uiText("Refazer a sua posição"),action:uiText("Refazer posição"),done:redone,start:()=>openTutorPriorityPractice(own)});
  if (path.puzzles) {
    const from=Math.min(now,Math.max(since,learned,again?0:entries.at(-1)?.at??0)), day=from-from%DAY;
    // Right on the first try or in a review counts one; a miss counts half, so nobody is held on this step for good.
    let points=0;
    if (learned) for (const [,result] of puzzleResultList(puzzleProgress())) {
      if (!puzzleOfTheme(PUZZLE_LETTERS[result.t]??result.theme??"mate",path.puzzles)) continue;
      if (result.solved&&result.solvedAt>=day||result.at>=day&&result.step>=0) points++;
      else if (result.at>=day) points+=.5;
    }
    const solved=Math.floor(points);
    steps.push({kind:"puzzles",name:uiText("Puzzles"),title:uiText(PUZZLE_THEMES[path.puzzles][0])+" · "+uiText("{done} de {total}",{done:Math.min(solved,TUTOR_PATH_PUZZLES),total:TUTOR_PATH_PUZZLES}),
      action:uiText("Treinar puzzles"),done:solved>=TUTOR_PATH_PUZZLES,start:()=>contextualDirectActivity(()=>{openLearn("puzzles");pickPuzzle(again?"easier":"tutor",path.puzzles);})});
  }
  steps.push(read(path.then));
  if (path.opening) {
    const opening=entries.map(entry=>tutorOpeningFor(entry.game)).find(Boolean);
    if (opening) steps.push(read(["opening",opening]));
  }
  const studied=steps.filter(step=>step.ref), due=studied.map(step=>({ref:step.ref,due:tutorRefState(step.ref).due})).filter(({due})=>Number.isFinite(due)).sort((a,b)=>a.due-b.due)[0];
  const ready=reviewDue(due?.due,now);
  steps.push({kind:"review",name:uiText("Revisão"),title:due?ready?tutorRefTitle(due.ref):uiText("em {date}",{date:new Date(due.due).toLocaleDateString(uiLanguage,{day:"2-digit",month:"2-digit"})}):uiText("alguns dias depois"),
    action:uiText("Fazer revisão"),done:!ready&&steps.every(step=>step.done),waiting:!ready,start:()=>openTutorRef(due.ref)});
  return steps;
}

/* What comes first: what costs more, in more games, more recently, for this player's level */
// "The answer was not seen" is the least precise of them: between near equals, the concrete one comes first.
const TUTOR_FIRST=new Set(["mate-allowed","back-rank","mate-one-missed","loose-piece"]);
const TUTOR_LATER=new Set(["attack-missed","opening-time","tempo-lost","empty-check","win-simplified","trade-worse","king-centre","bishop-ending","knight-ending","queen-ending","rook-ending","mixed-ending"]);
function tutorRecency(games) {
  const order=[...games].sort((a,b)=>(matchDate(b)??0)-(matchDate(a)??0));
  return new Map(order.map((game,index)=>[game,1-.4*Math.min(1,index/TRAINING_GAME_LIMIT)]));
}
function tutorHarm(id,entries,missed,recent,rating) {
  const level=rating!==null&&rating>1400?1:TUTOR_FIRST.has(id)?1.15:TUTOR_LATER.has(id)?.7:id==="reply-missed"?.9:1;
  return level*(entries.reduce((sum,entry)=>sum+Math.min(50,entry.drop)*(recent.get(entry.game)??.6),0)+missed*6);
}
// {active, watch, done}: repeated points to work on, single slips, and paths already walked.
function tutorPaths(games,now=Date.now()) {
  const points=new Map(), study=tutorStudyMistakes(), result={active:[],watch:[],done:[]};
  for (const game of playerStudy.available()?games:[]) for (const entry of tutorGameMistakes(game)) {
    if (!points.has(entry.point)) points.set(entry.point,[]);
    // A date in the future (the clock was wrong) could never be followed by study.
    points.get(entry.point).push(entry.at>now?{...entry,at:0}:entry);
  }
  for (const id of study.keys()) if (!points.has(id)) points.set(id,[]);
  const recent=tutorRecency(games), rating=tutorRating();
  for (const [id,list] of points) {
    const path=TUTOR_PATHS[id], entries=list.sort((a,b)=>b.at-a.at||b.drop-a.drop), missed=study.get(id)?.missed??0;
    // A real mistake is needed to open a path; the other games where the same thing happened then count too.
    const seen=entries.length?games.map(game=>tutorPointsSeen(game).get(id)??0).filter(Boolean):[], times=seen.reduce((sum,value)=>sum+value,0);
    const count=Math.max(new Set(entries.map(entry=>entry.game)).size,seen.length), learned=tutorRefState(path.lesson).first;
    const newer=learned?new Set(entries.filter(entry=>entry.at>learned).map(entry=>entry.game)).size:0;
    const item={id,path,entries,games:count,missed,learned,again:newer,title:lessonText(path.title),harm:tutorHarm(id,entries,missed,recent,rating)};
    // One slip is not a weakness: it takes two games, or two wrong answers while studying.
    if (count<TUTOR_PATH_GAMES&&missed<2) {if (count) {item.facts=[tutorFact(entries[0])];item.times=times;result.watch.push(item);} continue;}
    const shown=[...new Map(entries.map(entry=>[entry.game,entry]).reverse()).values()].reverse().slice(0,2);
    item.facts=[...(count>=TUTOR_PATH_GAMES?[uiText("Apareceu em {count} das suas últimas partidas.",{count})]:[]),...(study.get(id)?.facts.slice(0,2)??[]),...shown.map(tutorFact)];
    item.why=guideWords(path.why[newer?1+(newer-1)%2:0]);
    item.steps=tutorPathSteps(item,now);
    item.next=item.steps.find(step=>!step.done&&!step.waiting)??null;
    if (!item.next) {
      item.finished=Math.max(...item.steps.filter(step=>step.ref).map(step=>tutorRefState(step.ref).last));
      // Counted from the study or from the last time it happened, whichever is later: a review does not restart the count.
      const last=Math.max(learned,entries[0]?.at??0);
      item.quiet=games.filter(game=>(matchDate(game)??0)>last).length;
    }
    result[item.next?"active":"done"].push(item);
  }
  result.active.sort((a,b)=>b.harm-a.harm||(b.entries[0]?.at??0)-(a.entries[0]?.at??0));
  result.watch.sort((a,b)=>b.harm-a.harm);
  return result;
}
// The same choice feeds Learn and today's plan.
function tutorPathFocus(paths) {
  const item=paths?.active[0];
  if (!item) return null;
  const {next}=item, fact=item.entries.length?tutorFact(item.entries[0]):item.facts[0];
  return {kind:"path",title:item.title,action:next.action,activity:next.title,theme:item.path.puzzles,start:next.start,
    reason:fact+" "+uiText(item.again?"Voltou a acontecer depois da aula, então vamos por outro caminho: {step}.":"Próximo passo: {step}.",{step:next.name.toLocaleLowerCase(uiLanguage)+" “"+next.title+"”"})};
}
function renderTutorPaths(menu,paths) {
  const authority=playerStudy.capture(), list=paths.active.slice(0,3);
  if (!list.length) return;
  const section=document.createElement("section");
  section.className="tutor-paths";
  section.innerHTML=list.map((item,index)=>
    '<details class="settings-card tutor-path" data-tutor-path="'+item.id+'"'+(tutorOpenSections.has(item.id)?" open":"")+'><summary><div>'+(index?'<span class="eyebrow">'+uiText("Depois")+'</span><h3>'+escapeHTML(item.title):'<h3>'+uiText("O caminho deste ponto"))+'</h3></div></summary>'+
    item.facts.map(fact=>'<p>'+escapeHTML(fact)+'</p>').join("")+
    (item.again?'<p><strong>'+uiText("Voltou a acontecer depois da aula. Vamos explicar de outro jeito.")+'</strong></p>':"")+
    '<p class="tutor-why">'+escapeHTML(item.why)+'</p><ol class="tutor-steps">'+item.steps.map((step,at)=>{
      const state=step.done?"done":step===item.next?"now":"later";
      return '<li data-state="'+state+'"'+(state==="now"?' aria-current="step"':"")+'><span class="tutor-step-mark" aria-hidden="true">'+(step.done?"✓":at+1)+'</span><span class="tutor-step-text"><strong>'+escapeHTML(step.name)+'</strong><span>'+
        escapeHTML(step.title)+(step.done&&step.kind!=="review"?" · "+uiText("feito"):"")+'</span></span>'+
        (step.waiting||step.done&&!step.ref?"":'<button type="button" data-tutor-step="'+at+'"'+(state==="now"?' class="primary"':"")+' aria-label="'+escapeHTML(step.action+": "+step.title)+'">'+escapeHTML(state==="now"?step.action:uiText("Abrir"))+'</button>')+'</li>';
    }).join("")+'</ol></details>').join("");
  section.querySelectorAll("[data-tutor-path]").forEach(card=>card.ontoggle=()=>{if (card.open) tutorOpenSections.add(card.dataset.tutorPath); else tutorOpenSections.delete(card.dataset.tutorPath);});
  section.querySelectorAll("[data-tutor-path]").forEach((card,index)=>card.querySelectorAll("[data-tutor-step]").forEach(button=>{
    button.onclick=()=>{if (playerStudy.personalCurrent(authority)) list[index].steps[Number(button.dataset.tutorStep)].start();};
  }));
  menu.append(section);
}
function renderTutorPathEvidence(panel,paths) {
  const add=(label,item,text)=>panel.insertAdjacentHTML("beforeend",'<article class="tutor-event"><div><span class="eyebrow">'+uiText(label)+'</span><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(text)+'</p></div></article>');
  for (const item of paths.watch.slice(0,3)) add(item.times>1?"Numa partida só, por enquanto":"Só uma vez, por enquanto",item,
    item.facts[0]+" "+(item.times>1?uiText("Aconteceu {count} vezes nessa partida. Se voltar em outra, o tutor monta um caminho.",{count:item.times}):uiText("Um erro isolado não muda o plano. Se repetir, o tutor monta um caminho.")));
  for (const item of paths.done.slice(0,3)) add("Caminho feito",item,item.quiet?uiText(item.quiet===1?"Não voltou a acontecer na partida seguinte.":"Não voltou a acontecer nas {count} partidas seguintes.",{count:item.quiet}):uiText("Agora é observar as próximas partidas."));
}
// In the review of a game, each recognised mistake leads to its lesson and back to the same move.
function tutorReviewLink(game,ply,position,row) {
  const mistake=tutorCause(position,row);
  if (!mistake||mistake.point==="unclear") return null;
  const path=TUTOR_PATHS[mistake.point];
  return {html:'<button type="button" id="reviewStudy">'+uiText(TUTOR_READ[path.lesson[0]][1])+'</button>',open:()=>{
    const [kind,id]=path.lesson;
    if (kind==="lesson") return studyCurriculumFromReview({id},game,ply,null);
    selectTab("aprender"); openTutorRef(path.lesson);
  }};
}

Object.assign(UI_MESSAGES,{
  "Depois":["Later","Después"],"O caminho deste ponto":["The path for this point","El camino de este punto"],"Prática":["Practice","Práctica"],"Capítulo":["Chapter","Capítulo"],"Revisão":["Review","Repaso"],
  "Ver a aula":["See the lesson","Ver la clase"],"Ler o capítulo":["Read the chapter","Leer el capítulo"],"Estudar o final":["Study the ending","Estudiar el final"],"Estudar a abertura":["Study the opening","Estudiar la apertura"],
  "Refazer a sua posição":["Replay your own position","Repetir tu propia posición"],
  "Sua partida: {game}, lance {number}.":["Your game: {game}, move {number}.","Tu partida: {game}, jugada {number}."],
  "em {date}":["on {date}","el {date}"],"alguns dias depois":["a few days later","unos días después"],"feito":["done","hecho"],
  "Nos puzzles de {theme}, você errou {missed} de {n}.":["In {theme} puzzles, you missed {missed} of {n}.","En los puzzles de {theme}, fallaste {missed} de {n}."],
  "Em “{title}”, você errou {count} respostas.":["In “{title}”, you got {count} answers wrong.","En “{title}”, fallaste {count} respuestas."],
  "Em “{title}”, uma resposta saiu errada.":["In “{title}”, one answer was wrong.","En “{title}”, una respuesta salió mal."],
  "Apareceu em {count} das suas últimas partidas.":["It showed up in {count} of your latest games.","Apareció en {count} de tus últimas partidas."],
  "Próximo passo: {step}.":["Next step: {step}.","Próximo paso: {step}."],
  "Voltou a acontecer depois da aula, então vamos por outro caminho: {step}.":["It happened again after the lesson, so let us take another route: {step}.","Volvió a pasar después de la clase, así que vamos por otro camino: {step}."],
  "Voltou a acontecer depois da aula. Vamos explicar de outro jeito.":["It happened again after the lesson. Let us explain it another way.","Volvió a pasar después de la clase. Vamos a explicarlo de otra manera."],
  "Numa partida só, por enquanto":["In one game only, so far","En una sola partida, por ahora"],
  "Aconteceu {count} vezes nessa partida. Se voltar em outra, o tutor monta um caminho.":["It happened {count} times in that game. If it comes back in another one, the tutor builds a path.","Pasó {count} veces en esa partida. Si vuelve en otra, el tutor arma un camino."],
  "Só uma vez, por enquanto":["Only once so far","Solo una vez, por ahora"],"Caminho feito":["Path walked","Camino hecho"],
  "Um erro isolado não muda o plano. Se repetir, o tutor monta um caminho.":["A single mistake does not change the plan. If it repeats, the tutor builds a path.","Un error aislado no cambia el plan. Si se repite, el tutor arma un camino."],
  "Não voltou a acontecer na partida seguinte.":["It did not happen again in the next game.","No volvió a pasar en la partida siguiente."],
  "Não voltou a acontecer nas {count} partidas seguintes.":["It did not happen again in the next {count} games.","No volvió a pasar en las {count} partidas siguientes."],
  "Agora é observar as próximas partidas.":["Now watch your next games.","Ahora toca observar las próximas partidas."],
  "Está na hora de rever “{title}”.":["It is time to review “{title}”.","Es hora de repasar “{title}”."]
});
