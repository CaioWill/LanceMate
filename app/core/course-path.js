/* SPDX-License-Identifier: AGPL-3.0-only */
// The whole chess course in one recommended order, from the names of the squares to the hardest endings.
// Every chapter, lesson, ending, opening, puzzle theme and annotated game of the app is in exactly one stage
// (tests/course-path.cjs). Nothing is locked: the path only answers "what now?". The tutor's own advice comes first.
const PATH_SOURCE=[
  {id:"start",title:["Primeiros passos","First steps","Primeros pasos"],about:["As peças, o xeque e o mate.","The pieces, check and mate.","Las piezas, el jaque y el mate."],
    steps:"b:first-steps/squares b:first-steps/lines b:first-steps/knight-queen b:first-steps/pawns b:first-steps/check l:answer-check b:first-steps/mate-stalemate l:special-moves p:mate b:first-steps/value b:first-steps/opening b:first-steps/look e:escada e:dama b:first-steps/review e:torre"},
  {id:"tactics",title:["Tática do zero","Tactics from zero","Táctica desde cero"],about:["Ganhar peças e não entregar as suas.","Winning pieces and keeping yours.","Ganar piezas y no entregar las tuyas."],
    steps:"b:tactics-zero/loose l:loose-pieces p:hangingPiece b:tactics-zero/fork l:double-attack p:fork b:tactics-zero/pin b:tactics-zero/skewer l:pins-and-lines p:pin p:skewer b:tactics-zero/discovered p:discoveredAttack b:tactics-zero/defender l:remove-defender p:capturingDefender b:tactics-zero/lure b:tactics-zero/back-rank p:backRankMate b:tactics-zero/calculate l:forcing-moves l:mate-two-calculation b:tactics-zero/review g:lasker-thomas-1912 g:xadrez-classico-v1/reti-tartakower-1910"},
  {id:"opening",title:["Começar bem a partida","Starting the game well","Empezar bien la partida"],about:["Desenvolver, proteger o rei e escolher uma abertura.","Develop, shelter the king and choose an opening.","Desarrollar, proteger el rey y elegir una apertura."],
    steps:"b:opening-play/three-jobs b:opening-play/centre o:pas b:opening-play/time b:opening-play/castling l:king-safety g:0 b:opening-play/centre-pawns o:ita b:opening-play/threats o:lon b:opening-play/gambits o:esc o:esl b:opening-play/repertoire b:opening-play/review l:review-own-games"},
  {id:"endings",title:["Finais que decidem","Endings that decide","Finales que deciden"],about:["Peões, reis e torres quando restam poucas peças.","Pawns, kings and rooks when few pieces are left.","Peones, reyes y torres cuando quedan pocas piezas."],
    steps:"b:deciding-endings/active-king b:deciding-endings/race l:pawn-square e:quadrado b:deciding-endings/opposition l:king-pawn-opposition e:oposicao b:deciding-endings/key-squares e:casas-chave b:deciding-endings/rook-pawn e:peao-torre p:pawnEndgame p:promotion b:deciding-endings/rook-activity b:deciding-endings/lucena-philidor l:philidor-third-rank e:philidor l:lucena-bridge e:lucena p:rookEndgame b:deciding-endings/queen-pawn e:dama-peao e:dama-peao-empate b:deciding-endings/simplify l:convert-advantage e:bispo-canto e:bispos-opostos e:cavalo-sacrificio b:deciding-endings/review g:capablanca-tartakower-1924"},
  {id:"strategy",title:["Estratégia sem mistério","Strategy without mystery","Estrategia sin misterio"],about:["O que fazer quando não há nada para capturar.","What to do when there is nothing to capture.","Qué hacer cuando no hay nada que capturar."],
    steps:"b:clear-strategy/worst-piece l:worst-piece b:clear-strategy/weak-pawns l:pawn-weakness b:clear-strategy/outposts g:karpov-kasparov-1985 b:clear-strategy/files p:trappedPiece b:clear-strategy/bishops b:clear-strategy/breaks l:pawn-break-plan g:karpov-unzicker-1974 b:clear-strategy/exchanges b:clear-strategy/passed g:botvinnik-capablanca-1938 p:quietMove g:samisch-nimzowitsch-1923 g:fischer-spassky-1972 l:clock-use b:clear-strategy/review"},
  {id:"attack",title:["Ataque e defesa do rei","Attacking and defending the king","Ataque y defensa del rey"],about:["Abrir o caminho até o rei e segurar o seu.","Opening the way to the king and holding yours.","Abrir el camino hasta el rey y sostener el tuyo."],
    steps:"b:king-attack/count p:exposedKing b:king-attack/open-lines g:1 p:sacrifice b:king-attack/weak-colour p:smotheredMate b:king-attack/centre-king g:evergreen-1852 g:steinitz-bardeleben-1895 p:doubleCheck b:king-attack/reserves g:rotlewi-rubinstein-1907 p:deflection p:attraction g:lasker-bauer-1889 b:king-attack/stay-calm l:defend-worse p:defensiveMove g:capablanca-marshall-1918 b:king-attack/counter p:intermezzo p:interference p:clearance p:xRayAttack b:king-attack/perpetual b:king-attack/review g:2 g:levitsky-marshall-1912 g:glucksberg-najdorf"},
  {id:"repertoire",title:["Seu repertório","Your repertoire","Tu repertorio"],about:["Mais aberturas, das simples às mais exigentes.","More openings, from simple to demanding.","Más aperturas, de las simples a las más exigentes."],
    steps:"o:gda o:esco o:vie o:pet o:caro o:fra o:gdr o:ing o:ret o:gre o:nim o:dam o:hol o:pir o:sic o:esp o:cat o:ind o:gru o:ben"},
  {id:"mastery",title:["Finais avançados e mestres","Advanced endings and masters","Finales avanzados y maestros"],about:["Os finais mais exigentes e duas partidas modernas.","The most demanding endings and two modern games.","Los finales más exigentes y dos partidas modernas."],
    steps:"p:endgame e:oposicao-distante e:tempo-reserva e:corrida e:peao-distante e:peao-protegido p:zugzwang e:triangulacao e:ruptura e:torre-atras e:torre-setima e:torre-contra-peao e:torre-corte e:defesa-frontal e:defesa-lateral e:vancura p:bishopEndgame e:bispos-iguais e:opostos-dois p:knightEndgame e:cavalo-xeques p:queenEndgame e:dama-peao-perto e:dama-torre p:queenRookEndgame e:torre-bispo e:torre-cavalo e:torre-bispo-torre e:bispos e:cavalo-canto e:cavalo e:dois-cavalos g:short-timman-1991 g:kasparov-topalov-1999"}
];
const PATH_KINDS={b:"book",l:"lesson",e:"ending",o:"opening",p:"puzzles",g:"game"};
const PATH_GROUPS=[["book","learn","Capítulos"],["lesson","note","Aulas"],["puzzles","puzzle","Puzzles"],["ending","board","Finais"],["opening","target","Aberturas"],["game","library","Partidas comentadas"]];
const COURSE_PATH=PATH_SOURCE.map((stage,index)=>({...stage,index,steps:stage.steps.split(" ").map(step=>[PATH_KINDS[step[0]],step.slice(2)])}));
const PATH_RECORD="course-path-v1";
const pathGame=id=>MASTER_GAMES[CONTENT_INDEX.games.findIndex(game=>game.id===id)];
const pathTitle=([kind,id])=>kind==="puzzles"?uiText(PUZZLE_THEMES[id][0]):kind==="game"?libraryName(pathGame(id)):tutorRefTitle([kind,id]);

/* Where the player stands. Reading a game is not practice: it only counts when its question was answered. */
function pathPuzzlePoints() {
  const points={};
  // Right on the first try, or in a review, counts one; a miss counts half, so nobody is held for good.
  for (const [,result] of puzzleResultList(puzzleProgress())) {
    const theme=PUZZLE_LETTERS[result.t]??result.theme??"mate", add=result.solved||result.step>=2?1:.5;
    points[theme]=(points[theme]??0)+add;
    if (PUZZLE_THEME_BASE[theme]==="endgame") points.endgame=(points.endgame??0)+add;
  }
  return points;
}
function pathStepState([kind,id],points) {
  if (kind==="puzzles") {const count=Math.min(TUTOR_PATH_PUZZLES,Math.floor(points[id]??0));return {done:count>=TUTOR_PATH_PUZZLES,started:count>0,count};}
  if (kind==="game") {const saved=savedChapter(pathGame(id));return {done:saved.answered===true,started:saved.last>0};}
  if (kind==="lesson") {const {state}=lessonStep(id);return {done:lessonStudied(id),started:state==="started"};}
  const state=tutorRefState([kind,id]);
  return {done:state.first>0,started:state.started};
}
function openPathStep(ref) {
  const [kind,id]=ref;
  if (kind==="puzzles") return contextualDirectActivity(()=>{openLearn("puzzles");pickPuzzle("tutor",id);});
  if (kind==="game") return openTrainingLibrary(pathGame(id));
  if (kind==="lesson"&&lessonStep(id).state==="started") return contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(id,lessonStep(id).stage);});
  openTutorRef(ref);
}
/* Where the path starts. The player's own choice wins. Without one, the diagnosis and the level already measured
   may skip stages, which stay open. Who had doubts about the rules starts at the rules, and a stage the player is
   really following is not left in the middle. */
function pathStart(stages,level) {
  const chosen=stages.findIndex(stage=>stage.id===curriculumProgress(PATH_RECORD).stage);
  if (chosen>=0) return {index:chosen,by:"player"};
  const answers=diagnosticAnswers(), knows=area=>DIAGNOSTIC_TASKS.every((task,index)=>task.area!==area||answers[index]==="found");
  const asked=answers.length<DIAGNOSTIC_TASKS.length?null:!knows("Regras")?0:knows("Tática")?2:1;
  const measured={intermediate:2,advanced:4}[level]??0, index=asked===0?0:Math.max(measured,asked??0);
  const later=stages.slice(index).reduce((sum,stage)=>sum+stage.done,0), following=stages.slice(0,index).findIndex(stage=>stage.done>=3&&stage.done<stage.total&&stage.done>later);
  if (following>=0) return {index:following,by:""};
  return {index,by:!index?"":measured>=index?"level":"diagnosis"};
}
function coursePath(level="beginner") {
  return playerStudy.reading(()=>{
    const points=pathPuzzlePoints();
    const stages=COURSE_PATH.map(stage=>{
      const steps=stage.steps.map(ref=>({ref,stage:stage.id,...pathStepState(ref,points)}));
      return {...stage,steps,total:steps.length,done:steps.filter(step=>step.done).length,started:steps.some(step=>step.started)};
    });
    const start=pathStart(stages,level), order=[...stages.slice(start.index),...stages.slice(0,start.index)];
    const current=order.find(stage=>stage.done<stage.total)??null;
    // What was left open in this stage comes before something new.
    const next=current?.steps.find(step=>!step.done&&step.started)??current?.steps.find(step=>!step.done)??null;
    return {stages,start,current,next,done:stages.reduce((sum,stage)=>sum+stage.done,0),total:stages.reduce((sum,stage)=>sum+stage.total,0),begun:stages.some(stage=>stage.done||stage.started)||start.by==="player"||curriculumProgress(PATH_RECORD).rules===true||playerStudy.plan().initialPath==="beginner"};
  });
}
function choosePathStage(id) {
  return saveCurriculumProgress(PATH_RECORD,{...curriculumProgress(PATH_RECORD),stage:id,at:Date.now()});
}

// "Start with the rules": the diagnosis left in the middle stops asking to be continued.
async function startPathRules() {
  const authority=playerStudy.capture();
  try {await saveCurriculumProgress(PATH_RECORD,{...curriculumProgress(PATH_RECORD),rules:true,at:Date.now()});} catch (_) {}
  if (!playerStudy.personalCurrent(authority)) return;
  const step=coursePath().stages[0].steps.find(({done})=>!done);
  openPathStep(step?.ref??COURSE_PATH[0].steps[0]);
}

/* The next step of the path, in the same shape as the tutor's other choices */
const PATH_ACTIONS={book:"Ler o capítulo",lesson:"Ver a aula",ending:"Estudar o final",opening:"Estudar a abertura",puzzles:"Treinar puzzles",game:"Estudar partida comentada"};
const PATH_NAMES={book:"Capítulo",lesson:"Aula",ending:"Final",opening:"Abertura",puzzles:"Puzzles",game:"Partida comentada"};
const pathStageName=stage=>uiText("Etapa {number} de {total}",{number:stage.index+1,total:COURSE_PATH.length});
function pathStep(path,lead="") {
  const {current,next}=path;
  if (!next) return null;
  const [kind,id]=next.ref, name=uiText(PATH_NAMES[kind]);
  if (!lead&&!current.done&&current.index===path.start.index&&["level","diagnosis"].includes(path.start.by)) lead=uiText(path.start.by==="level"?"Pelos seus resultados, dá para começar daqui.":"Pelo diagnóstico, dá para começar daqui.");
  return {kind:"path-step",ref:next.ref,title:pathTitle(next.ref),action:next.started?"Continuar":PATH_ACTIONS[kind],
    reason:(lead?lead+" ":"")+name+(kind==="puzzles"?" "+uiText("{done} de {total}",{done:next.count,total:TUTOR_PATH_PUZZLES}):"")+" · "+pathStageName(current)+(lead?"":", "+lessonText(current.title))+".",
    start:()=>openPathStep(next.ref)};
}

/* One stage: its content by kind, each kind folded, as the phrases of an English unit are */
const pathOpen=new Set();
function pathGroupsHTML(stage,next) {
  return PATH_GROUPS.map(([kind,icon,label])=>{
    const steps=stage.steps.map((step,index)=>({...step,index})).filter(step=>step.ref[0]===kind), done=steps.filter(step=>step.done).length, key=stage.id+":"+kind;
    if (!steps.length) return "";
    const complete=done===steps.length;
    return '<details class="path-group" data-path-group="'+key+'"'+(pathOpen.has(key)?" open":"")+(complete?' data-state="done"':"")+'><summary class="task"><span class="taskicon">'+learnIcon(complete?"check":icon)+'</span><span class="tasktext"><strong>'+uiText(label)+'</strong><span>'+
      uiText("{done} de {total}",{done,total:steps.length})+'</span></span></summary><ol class="path-items">'+steps.map(step=>{
      const now=next&&step.ref===next.ref;
      return '<li><button type="button" data-path-step="'+stage.index+":"+step.index+'"'+(now?' aria-current="step"':"")+' data-state="'+(step.done?"done":now?"now":"later")+'"><span class="path-mark" aria-hidden="true">'+(step.done?learnIcon("check",true):"")+'</span><span>'+escapeHTML(pathTitle(step.ref))+
        (kind==="puzzles"&&step.count&&!step.done?" · "+uiText("{done} de {total}",{done:step.count,total:TUTOR_PATH_PUZZLES}):"")+(step.done?'<span class="sr-only"> · '+uiText("feito")+'</span>':"")+'</span></button></li>';
    }).join("")+'</ol></details>';
  }).join("");
}
function bindPathGroups(root,path) {
  root.querySelectorAll("[data-path-group]").forEach(group=>group.ontoggle=()=>{if (!group.isConnected) return;if (group.open) pathOpen.add(group.dataset.pathGroup); else pathOpen.delete(group.dataset.pathGroup);});
  root.querySelectorAll("[data-path-step]").forEach(button=>button.onclick=()=>{
    const [stage,index]=button.dataset.pathStep.split(":").map(Number);
    openPathStep(path.stages[stage].steps[index].ref);
  });
}
const pathBar=(stage,label)=>'<div class="lesson-progress"><progress max="'+stage.total+'" value="'+stage.done+'" aria-label="'+escapeHTML(label)+'"></progress><span>'+uiText("{done} de {total}",{done:stage.done,total:stage.total})+'</span></div>';

/* Every stage, in order: learnSection "path" */
function renderCoursePath(menu) {
  const path=coursePath(trainingEvidence(journeyKnown()??H).level), {stages,current,next,start}=path, authority=playerStudy.capture();
  const heading=document.createElement("header");heading.className="learnhead study-catalog-head";
  heading.innerHTML='<div><h1>'+uiText("Todas as etapas")+'</h1><p class="lede">'+uiText("O caminho recomendado, do começo ao fim. Nada fica trancado.")+'</p></div>';
  const back=menu.querySelector("#learnHome");learnBackIcon(back);heading.prepend(back);menu.append(heading);
  const list=document.createElement("section");list.className="path-stages";
  list.innerHTML=stages.map(stage=>{
    const now=stage===current, complete=stage.done===stage.total, skipped=!now&&!complete&&!stage.done&&stage.index<(current?.index??0)&&start.index>stage.index;
    const state=complete?uiText("Etapa concluída"):uiText("{done} de {total}",{done:stage.done,total:stage.total})+(now?" · "+uiText("Etapa atual"):skipped?" · "+uiText("Adiantada"):"");
    return '<details class="curriculum-unit path-stage" data-path-stage="'+stage.id+'" data-state="'+(complete?"done":now?"now":"new")+'"'+(now||pathOpen.has(stage.id)?" open":"")+'><summary><span class="lesson-number" aria-hidden="true">'+(complete?learnIcon("check",true):stage.index+1)+'</span><span class="lesson-name"><h2>'+escapeHTML(lessonText(stage.title))+'</h2><span>'+escapeHTML(state)+'</span></span></summary>'+
      '<p>'+escapeHTML(lessonText(stage.about))+'</p>'+pathGroupsHTML(stage,next)+
      (now||complete?"":'<button type="button" class="quiet path-choose" data-path-choose="'+stage.id+'">'+uiText("Seguir a partir daqui")+'</button>')+'</details>';
  }).join("");
  menu.append(list);
  const more=document.createElement("section");more.className="explorelist path-more";
  more.innerHTML='<h2>'+uiText("Para consultar quando quiser")+'</h2>'+learnTask("board","Estudos de posição","Veja a posição, pense e depois confira a explicação.","","studies")+learnTask("note","Enciclopédia","Consulte regras e conceitos com exemplos.","","encyclopedia");
  menu.append(more);
  more.querySelectorAll("[data-learn-action]").forEach(button=>button.onclick=()=>openLearn(button.dataset.learnAction));
  list.querySelectorAll("[data-path-stage]").forEach(card=>card.addEventListener("toggle",event=>{if (event.target!==card||!card.isConnected) return;if (card.open) pathOpen.add(card.dataset.pathStage); else pathOpen.delete(card.dataset.pathStage);}));
  bindPathGroups(list,path);
  list.querySelectorAll("[data-path-choose]").forEach(button=>button.onclick=async()=>{
    if (!playerStudy.personalCurrent(authority)) return;
    const id=button.dataset.pathChoose;
    try {await choosePathStage(id);} catch (_) {return void appNotice?.(uiText("Não foi possível salvar o progresso da aula. Tente novamente."));}
    if (tab!=="aprender"||learnSection!=="path") return;
    renderLearnMenu();
    document.querySelector('[data-path-stage="'+id+'"] summary')?.focus({preventScroll:true});
  });
  placeQuickPlayConventional(heading);
}

/* The stage of today inside Percurso */
function pathHomeHTML(path) {
  const {current,next}=path;
  if (!current) return '<section class="journey-list path-home"><div class="sectionhead"><h2>'+uiText("Seu percurso")+'</h2></div><p class="small">'+uiText("Você passou por todo o conteúdo. O tutor continua trazendo revisões e o que as suas partidas pedirem.")+'</p>'+learnTask("route","Todas as etapas","Rever qualquer parte do curso","path")+'</section>';
  return '<section class="journey-list path-home" data-path-current="'+current.id+'"><div class="eyebrow">'+pathStageName(current)+'</div><h2>'+escapeHTML(lessonText(current.title))+'</h2>'+pathBar(current,lessonText(current.title))+
    pathGroupsHTML(current,next)+learnTask("route","Todas as etapas","O caminho completo, do começo ao fim","path")+'</section>';
}

Object.assign(UI_MESSAGES,{
  "{done} de {total} aberturas estudadas":["{done} of {total} openings studied","{done} de {total} aperturas estudiadas"],"Aberturas estudadas":["Openings studied","Aperturas estudiadas"],"Estudada":["Studied","Estudiada"],
  "Linhas que está na hora de lembrar":["Lines it is time to remember","Líneas que toca recordar"],
  "Continuar {title}":["Continue {title}","Continuar {title}"],"A sugestão segue a ordem do percurso: {title}. Quando um erro se repetir nas suas partidas, ele passa na frente.":["The suggestion follows the order of the path: {title}. When a mistake repeats in your games, it goes first.","La sugerencia sigue el orden del recorrido: {title}. Cuando un error se repita en tus partidas, pasa primero."],
  "Todas as etapas":["All stages","Todas las etapas"],"Capítulos":["Chapters","Capítulos"],"Etapa {number} de {total}":["Stage {number} of {total}","Etapa {number} de {total}"],
  "O caminho recomendado, do começo ao fim. Nada fica trancado.":["The recommended way, from start to finish. Nothing is locked.","El camino recomendado, de principio a fin. Nada está bloqueado."],
  "O caminho completo, do começo ao fim":["The whole way, from start to finish","El camino completo, de principio a fin"],"Rever qualquer parte do curso":["Go back to any part of the course","Volver a cualquier parte del curso"],
  "Etapa concluída":["Stage finished","Etapa completada"],"Etapa atual":["Current stage","Etapa actual"],"Adiantada":["Skipped ahead","Adelantada"],"Seguir a partir daqui":["Continue from here","Seguir desde aquí"],
  "Para consultar quando quiser":["To look up whenever you like","Para consultar cuando quieras"],"Partida comentada":["Annotated game","Partida comentada"],
  "Você passou por todo o conteúdo. O tutor continua trazendo revisões e o que as suas partidas pedirem.":["You went through all the content. The tutor keeps bringing reviews and whatever your games ask for.","Pasaste por todo el contenido. El tutor sigue trayendo repasos y lo que tus partidas pidan."],
  "No diagnóstico, as regras ainda deixaram dúvida.":["In the diagnosis, the rules still left doubts.","En el diagnóstico, las reglas todavía dejaron dudas."],
  "Pelos seus resultados, dá para começar daqui.":["Your results show you can start here.","Por tus resultados, puedes empezar aquí."],"Pelo diagnóstico, dá para começar daqui.":["The diagnosis shows you can start here.","Según el diagnóstico, puedes empezar aquí."],
  "Posição {index} pulada. Você revê a solução no fim.":["Position {index} skipped. You can see the solution at the end.","Posición {index} omitida. Verás la solución al final."],
  "Seguir o percurso enquanto isso":["Follow the path meanwhile","Seguir el recorrido mientras tanto"]
});
