/* SPDX-License-Identifier: AGPL-3.0-only */
const OPPOSITION_ID = "king-pawn-opposition";
const SQUARE_RULE_ID = "pawn-square";
const LUCENA_ID = "lucena-bridge";
const PHILIDOR_ID = "philidor-third-rank";
const MATE_CALCULATION_ID = "mate-two-calculation";
const CURRICULUM_LESSONS = {
  [OPPOSITION_ID]:OPPOSITION_LESSON,[SQUARE_RULE_ID]:SQUARE_RULE_LESSON,
  [LUCENA_ID]:LUCENA_LESSON,[PHILIDOR_ID]:PHILIDOR_LESSON,[MATE_CALCULATION_ID]:MATE_CALCULATION_LESSON
};
const CURRICULUM_RECOMMENDATIONS = [
  {
    id:MATE_CALCULATION_ID, suffix:"MateCalculation", candidate:tutorMateCalculationCandidate, match:tutorMateCalculationOpportunity,
    personal:true,
    action:"Calcular o mate nesta posição",
    review:"Antes desse lance, era possível forçar mate em dois. Refaça o cálculo contra todas as defesas.",
    training:"Era possível forçar mate em dois contra qualquer defesa."
  },
  {
    id:SQUARE_RULE_ID, suffix:"Square", candidate:tutorKingEndgameCandidate, match:tutorSquareOpportunity,
    action:"Estudar a regra do quadrado",
    review:"De {square}, seu rei pode deter os avanços diretos do peão de {pawn}. Após o lance jogado, o peão pode promover sem captura imediata.",
    training:"A partir de {square}, o rei podia deter os avanços diretos do peão de {pawn}."
  },
  {
    id:OPPOSITION_ID, suffix:"Opposition", candidate:tutorKingEndgameCandidate, match:tutorOppositionOpportunity,
    action:"Estudar oposição e casas-chave",
    review:"A alternativa do motor coloca os reis em oposição direta.",
    training:"Uma alternativa colocava os reis em oposição direta."
  },
  {
    id:LUCENA_ID, suffix:"Lucena", candidate:tutorRookEndgameCandidate, match:tutorLucenaOpportunity,
    action:"Estudar a ponte de Lucena",
    review:"A torre pode bloquear o xeque em {square}. Se as torres forem trocadas, seu rei recaptura nessa casa.",
    training:"A torre podia interromper os xeques em {square} com proteção do rei."
  },
  {
    id:PHILIDOR_ID, suffix:"Philidor", candidate:tutorRookEndgameCandidate, match:tutorPhilidorOpportunity,
    action:"Estudar a defesa de Philidor",
    review:"Se o rei adversário entrar em {entry}, a torre pode recuar para {square} e dar xeque por trás. O peão já interrompe o corte na fileira.",
    training:"A torre podia recuar a {square} para responder à entrada do rei em {entry}."
  }
];

function curriculumProgress(id) {
  return playerStudy.curriculum(id);
}

function validMateAttempt(attempt,moveCount) {
  return record(attempt)&&Number.isInteger(attempt.ply)&&attempt.ply>=1&&attempt.ply<=moveCount&&
    Number.isSafeInteger(attempt.at)&&attempt.at>0&&typeof attempt.correct==="boolean"&&
    ["candidate","mate"].includes(attempt.step);
}

// Device-local records only. A final mate observation is not proof of mastery.
// Use recorded timestamps, never property order or inferred session boundaries.
function mateReviewStates(game,now=Date.now()) {
  const states=new Map();
  const failed=failedHistoryWrites.has(game);
  const pending=dirtyHistoryFields.get(game)?.positions?.mateAttempts;
  for(const [key,attempt] of Object.entries(record(game.mateAttempts)?game.mateAttempts:{})){
    if(!validMateAttempt(attempt,game.mv.length))continue;
    const state=states.get(attempt.ply)??{at:0,latest:[],future:false};
    // The in-memory patch is optimistic. Only the affected position needs
    // another confirmation, even if the same game has other saved mates.
    if((failed&&!historyIds.has(game))||(pending&&Object.hasOwn(pending,key))){
      state.unconfirmed=true;
      state.saving=!failed;
    }
    else if(attempt.at>now)state.future=true;
    else if(attempt.at>state.at){state.at=attempt.at;state.latest=[attempt];}
    else if(attempt.at===state.at)state.latest.push(attempt);
    states.set(attempt.ply,state);
  }
  for(const state of states.values()){
    const latest=state.latest;
    state.result=state.unconfirmed||state.future||!latest.length?"unknown":
      latest.every(a=>a.correct&&a.step==="mate")?"mate":
      latest.every(a=>!a.correct)?"missed":"inconclusive";
    state.recent=state.result==="mate"&&now-state.at<7*DAY;
  }
  return states;
}
function recentlySolvedMatePositions(game,now=Date.now()) {
  return new Set([...mateReviewStates(game,now)].filter(([,state])=>state.recent).map(([ply])=>ply));
}
// The diagnostic and game-linked suggestions share the same existing
// progression gate. Practice alone is not an independent application.
function curriculumPendingStage(progress){
  if(typeof progress.transfer==="boolean"||progress.recalledAt||Number.isFinite(progress.due))return null;
  return progress.practiceAt?"transfer":"example";
}
// A practice chosen from the curriculum can be interrupted before its first
// application. Only resume an existing pair, never infer practice from reading.
function curriculumApplicationAvailable(lesson,progress,now) {
  return Number.isSafeInteger(progress.practiceAt)&&progress.practiceAt>0&&progress.practiceAt<=now&&
    !Object.hasOwn(progress,"transfer")&&!Object.hasOwn(progress,"recalledAt")&&!Object.hasOwn(progress,"due")&&
    Boolean(lesson?.practice?.fen&&lesson.transfer?.fen&&lesson.practice.fen!==lesson.transfer.fen);
}
function pendingCurriculumApplication(recommendations,diagnosticReview,now=Date.now()) {
  let next=null;
  for(const [id,lesson] of Object.entries(CURRICULUM_LESSONS)){
    if(id===diagnosticReview?.lesson||recommendations.get(id)?.stage==="transfer")continue;
    const progress=curriculumProgress(id);
    if(!curriculumApplicationAvailable(lesson,progress,now)||next&&next.practiceAt>=progress.practiceAt)continue;
    next={id,practiceAt:progress.practiceAt,title:lessonText(lesson.title)};
  }
  return next;
}
function curriculumApplicationReason(){
  return uiText("Já há prática registrada desta lição, mas ainda não há aplicação registrada. Experimente outra posição.");
}
function openCurriculumApplication({id,practiceAt}){
  const progress=curriculumProgress(id);
  if(progress.practiceAt!==practiceAt||!curriculumApplicationAvailable(CURRICULUM_LESSONS[id],progress,Date.now()))return;
  contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(id,"transfer");});
}
function curriculumReviewDue(now=Date.now()){
  return Object.entries(CURRICULUM_LESSONS).map(([id,lesson])=>({id,lesson,due:curriculumProgress(id).due}))
    .filter(({due})=>Number.isFinite(due)&&due<=now).sort((a,b)=>a.due-b.due);
}
function openCurriculumRecall(id){
  const due=curriculumProgress(id).due;
  if(!Number.isFinite(due)||due>Date.now())return;
  contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(id,"recall");});
}
// Revisit a confirmed opportunity in a completed ordinary game recorded after
// a known review. Never infer a transfer timestamp, novelty, or mastery.
function curriculumRecurrenceEligible(progress,game,now=Date.now()){
  return Number.isSafeInteger(progress.recalledAt)&&progress.recalledAt>0&&
    !Number.isFinite(progress.due)&&Number.isSafeInteger(game.playedAt)&&
    game.playedAt>progress.recalledAt&&game.playedAt<=now&&
    game.variant!=="pgn"&&!game.initialFen&&
    ["Empate","Brancas venceram","Pretas venceram"].includes(game.r);
}
function curriculumGameStage(unit,game,ply,now=Date.now()){
  const progress=curriculumProgress(unit.id),stage=curriculumPendingStage(progress);
  if(stage)return stage;
  if(!curriculumRecurrenceEligible(progress,game,now))return null;
  const drill=game.drills?.[ply-1];
  return !drill||Number.isFinite(drill.due)&&drill.due<=now?"revisit":null;
}
function curriculumRecommendationAction(item){
  return item.stage==="transfer"?"Aplicar em outra posição":item.stage==="revisit"?"Refazer posição":item.unit.action;
}
function curriculumRecommendationReason(item){
  const game=item.game;
  const origin=game?.variant==="pgn"?"Partida importada":game?.variant==="diagnostic"?"Partida do diagnóstico":
    game?.initialFen?"Posição de estudo":"Partida do histórico";
  const reason=uiText(origin)+" · "+uiText(item.unit.training,item.evidence);
  if(!item.unit.personal&&item.stage==="transfer")return reason+" "+curriculumApplicationReason();
  if(item.stage==="revisit")return reason+" "+uiText("Esta partida foi registrada depois da revisão da lição. Refazer a posição ajuda a examinar a dificuldade, sem apagar os resultados anteriores.");
  const state=item.mateReview;
  if(!item.unit.personal||!state)return reason;
  const detail=state.saving?"Salvando tentativa…":
    state.unconfirmed?"Não foi possível confirmar o salvamento da tentativa. Consulte o aviso do histórico.":
    state.result==="missed"?"A tentativa registrada mais recente não resolveu o cálculo. Reveja a posição e as defesas.":
    state.result==="mate"&&!state.recent?"Já há um mate registrado nesta posição. É uma oportunidade de revisar, não uma prova de retenção.":
    "Os registros não confirmam uma conclusão recente do cálculo. Você pode voltar a praticar.";
  return reason+" "+uiText(detail);
}

function saveCurriculumProgress(id,progress,authority=playerStudy.capture()) {
  if(studio?.dr01||i00Reading) return Promise.reject(Error("DR01_READ_ONLY"));
  return playerStudy.saveCurriculum(id,progress,authority);
}

function lessonText(parts) {
  return parts[uiLanguage==="en"?1:uiLanguage==="es"?2:0];
}

function renderCurriculum(menu) {
  const heading=document.createElement("header");heading.className="learnhead curriculum-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText("Formação individual")+'</div><h1>'+uiText("Currículo de referência")+'</h1><p class="lede">'+uiText("Este mapa não determina a ordem individual.")+'</p></div>';
  const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);
  for (const [id,lesson] of Object.entries(CURRICULUM_LESSONS)) renderCurriculumLesson(menu,id,lesson);
  i00CurriculumEntry(menu);
  placeQuickPlayConventional(heading);
}

// Describe recorded outcomes separately; an old successful recall never hides a new due date.
function curriculumReviewStatus(progress,now=Date.now()) {
  return Number.isFinite(progress.due)&&progress.due<=now?uiText("Revisão disponível."):
    Number.isFinite(progress.due)?uiText("Revisão a partir de {date}.",{
      date:new Date(progress.due).toLocaleString(uiLanguage,{dateStyle:"short",timeStyle:"short"})
    }):"";
}

function curriculumOutcomeLabels(progress) {
  const labels=[];
  if(progress.practiceAt)labels.push(uiText("Prática registrada"));
  if(typeof progress.transfer==="boolean")labels.push(uiText(progress.transfer?"Aplicação inicial correta.":"A primeira aplicação não resolveu o exercício."));
  else if(progress.practiceAt)labels.push(uiText("Aplicação em outra posição ainda não registrada."));
  if(progress.recalledAt)labels.push(uiText("Revisão posterior concluída."));
  const status=curriculumReviewStatus(progress);if(status)labels.push(status);
  return labels;
}

function renderCurriculumLesson(menu,id,lesson) {
  const progress=curriculumProgress(id);
  const due=Number.isFinite(progress.due)&&progress.due<=Date.now();
  const labels=curriculumOutcomeLabels(progress);
  const visualization=progress.visualization?.solvedAt?uiText("Visualização concluída."):"";
  const practice=labels.length?labels.shift():uiText("Sem evidência suficiente");
  menu.insertAdjacentHTML("beforeend",'<section class="settings-card curriculum-unit" data-curriculum="'+id+'"><div class="eyebrow">'+uiText(id===MATE_CALCULATION_ID?"Cálculo e visualização":"Finais")+'</div><h2>'+escapeHTML(lessonText(lesson.title))+
    '</h2><p>'+escapeHTML(lessonText(lesson.objective))+'</p><div class="curriculum-records"><span>'+escapeHTML(practice)+'</span>'+
    labels.map(label=>"<p>"+escapeHTML(label)+"</p>").join("")+
    (visualization?"<p>"+escapeHTML(visualization)+"</p>":"")+'</div><div class="row action-grid">'+
    '<button class="primary" data-lesson-stage="example">'+uiText("Ver exemplo")+'</button>'+
    (lesson.visualize?'<button data-lesson-stage="visualize">'+uiText("Calcular sem mover peças")+'</button>':"")+
    (progress.practiceAt?'<button data-lesson-stage="transfer">'+uiText("Aplicar em outra posição")+'</button>':"")+
    (due?'<button data-lesson-stage="recall">'+uiText("Fazer revisão")+'</button>':"")+'</div></section>');
  menu.lastElementChild.querySelectorAll("[data-lesson-stage]").forEach(button=>{
    button.onclick=()=>openCurriculumStage(id,button.dataset.lessonStage);
  });
}

function openCurriculumStage(id,stage,returnToReview=null,returnLabel="Voltar ao lance analisado",personal=null,fromPlan=false) {
  if(!returnToReview)contextualActivityStart();
  const lesson=personal??CURRICULUM_LESSONS[id][stage];
  TK++; lock=false; sel=null; pen=false; pf=null; arrows=[]; hint=null; AN=null;
  g=fenPosition(lesson.fen);
  flip=g.turn()==="b";
  const readOnly=stage==="example"||stage==="contrast"||stage==="visualize";
  studio={curriculum:id,stage,done:readOnly,step:0,text:lesson.text,diagram:lesson.diagram,returnToReview,returnLabel,personal,fromPlan,studyAuthority:playerStudy.capture()};
  showCurriculumMessage();
  draw();
  $("#studyPositionHeading h2, #learnActivity h2")?.focus({preventScroll:true});
  $("main").scrollTop=0;
}

function openCurriculumRecommendation(item){
  const {unit,game,ply,evidence}=item;
  if(unit.personal)return studyCurriculumFromReview(unit,game,ply,evidence);
  const stage=curriculumGameStage(unit,game,ply);
  if(!stage)return;
  if(stage==="revisit"){
    if(!playerStudy.legacyDeviceOnly()||!validAnalysis(game)||!trainingGameEligible(game))return;
    const row=game.an[ply-1],position=validatedRecordMoves(game.mv.slice(0,ply-1),game.initialFen);
    if(!position||position.turn()!==historyColor(game)||row?.san!==game.mv[ply-1]||!unit.match(position,row))return;
    openTutorHistoryExercise(game,ply);return;
  }
  contextualDirectActivity(()=>studyCurriculumFromReview(unit,game,ply,evidence,stage,true));
}

function studyCurriculumFromReview(unit,game,ply,evidence,stage="example",fromPlan=false) {
  const stableId=historyIds.get(game);
  selectTab("aprender");
  openLearn("curriculum");
  const returnToReview=()=>{
    const entry=H.find(item=>item===game||stableId!==undefined&&historyIds.get(item)===stableId)||
      (stableId!==undefined&&historyIds.get(game)===stableId?game:null);
    if (!entry) return selectTab("hist");
    openHistoryGame(entry);
    R.self=false;
    go(ply);
    $("#ml .cur")?.focus();
  };
  if (unit.personal) {
    const exercise=MATE_CALCULATION_LESSON.practice;
    openCurriculumStage(unit.id,"personal",returnToReview,"Voltar ao lance analisado",
      {...exercise,fen:evidence.fen,text:MATE_CALCULATION_LESSON.fromGame,game,ply});
  } else openCurriculumStage(unit.id,stage,returnToReview,"Voltar ao lance analisado",null,fromPlan);
  $("#studyPositionHeading h2, #learnActivity h2").focus();
}

function showCurriculumMessage() {
  const text=lessonText(studio.text);
  const issue=studio.attemptIssue?uiText(studio.attemptIssue):"";
  msg('<span lang="'+uiLanguage+'">'+escapeHTML(text)+'</span>',
    studio.error,{text:issue?text+" "+issue:text,lang:uiLanguage});
}

function curriculumPanel() {
  if(studio.i00)return i00CurriculumPanel();
  if(studio.i03)return i03Panel();
  const activity=studio, stage=activity.stage;
  const lesson=CURRICULUM_LESSONS[activity.curriculum], example=lesson.example;
  const advance=next=>openCurriculumStage(activity.curriculum,next,activity.returnToReview,activity.returnLabel,null,activity.fromPlan);
  let action=null;
  const exampleStep=(delta,focus)=>{
    if (delta>0) play(example.moves[activity.step][0]);
    else { g.undo(); AN=null; }
    activity.step+=delta;
    const position=example.moves[activity.step-1];
    activity.text=position?.[1]??example.text;
    activity.diagram=position?position[2]:example.diagram;
    showCurriculumMessage();
    draw();
    const target=$(focus); (target&&!target.disabled?target:$("#curriculumContinue"))?.focus({preventScroll:true});
  };
  if (stage==="example") action=activity.step<example.moves.length
    ?["Próximo lance",()=>exampleStep(1,"#curriculumContinue")]
    :[lesson.compareLabel||"Comparar com a outra vez de jogar",()=>advance("contrast")];
  if (stage==="contrast") action=["Praticar",()=>advance("practice")];
  if (stage==="practice"&&activity.done) action=["Aplicar em outra posição",()=>advance("transfer")];
  if ((stage==="transfer"||stage==="recall")&&activity.done) {
    const origin=contextualActivityOrigin;
    const external=(!activity.returnToReview||activity.fromPlan)&&contextualValid(origin)&&origin.section!=="curriculum";
    const backLabel=!external?"Voltar ao currículo":origin.section==="training"?"Voltar ao meu plano":"Voltar ao percurso de estudo";
    action=[backLabel,()=>{
      if(external&&contextualBack())return;
      openLearn("curriculum");const heading=$("#learnMenu .curriculum-head h1");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    }];
  }
  if (stage==="personal"&&activity.done) action=["Ver exemplo",()=>advance("example")];
  if (activity.nextDefense) action=["Examinar outra defesa",()=>curriculumDefense()];
  if(activity.matePreview)action=["Tentar novamente",()=>closeMateCounterexample(activity)];
  const reading=stage==="example"||stage==="contrast";
  const labels={example:"Entenda a ideia",contrast:"Compare as alternativas",practice:"Prática assistida",transfer:"Aplicação independente",recall:"Revisão espaçada",visualize:"Cálculo e visualização",personal:"Exercício da própria partida"};
  const phase=uiText(labels[stage]);
  const completed=activity.done&&!reading&&stage!=="visualize"&&!activity.nextDefense&&!activity.matePreview;
  const step=stage==="example"?uiText("Exemplo {index} de {total}",{index:activity.step+1,total:example.moves.length+1}):"";
  const label=completed?uiText(activity.error?"Tentativa registrada":"Atividade concluída"):phase;
  const assessmentDone=completed&&["transfer","recall"].includes(stage);
  const recorded=assessmentDone?curriculumProgress(activity.curriculum):null;
  const nextReview=recorded?curriculumReviewStatus(recorded):"";
  const outcome=assessmentDone?uiText(stage==="transfer"?
    (activity.error?"Esta tentativa não resolveu a posição. Reveja o exemplo antes de continuar.":"Você resolveu esta posição. Um acerto não comprova retenção ou domínio."):
    (activity.error?"Esta revisão não resolveu a posição. Reveja o exemplo e retorne quando a revisão estiver disponível.":"Você resolveu esta posição de revisão. Isso não comprova domínio em outras posições.")):"";
  $("#learnActivity").innerHTML='<article class="curriculum-lesson '+(reading?"unit-reader":"unit-practice")+'"><header class="unit-intro"><div class="eyebrow">'+uiText("Unidade de estudo")+' · '+escapeHTML(phase)+'</div><h2 tabindex="-1">'+
    escapeHTML(lessonText(lesson.title))+'</h2><p class="lede">'+escapeHTML(lessonText(lesson.objective))+'</p></header><div class="curriculum-phase" aria-label="'+escapeHTML(uiText("Etapas de aprendizagem"))+'">'+
    [["example","Aprender"],["practice","Praticar"],["transfer","Aplicar"],["recall","Revisar"]].map(([key,name])=>{const current=key===stage||key==="example"&&reading||key==="practice"&&["personal","visualize"].includes(stage);return '<span'+(current?' aria-current="step"':'')+'>'+uiText(name)+'</span>'}).join("")+'</div><h3 class="curriculum-stage-title">'+escapeHTML(label)+'</h3>'+(step?'<p class="small curriculum-step">'+escapeHTML(step)+'</p>':"")+
    (activity.defenseTotal?'<div class="calculation-defense"><span>'+uiText("Defesa {index} de {total}",{index:activity.defenseTotal-activity.defenses.length,total:activity.defenseTotal})+'</span><progress max="'+activity.defenseTotal+'" value="'+(activity.defenseTotal-activity.defenses.length-Number(!activity.done))+'" aria-label="'+escapeHTML(uiText("Defesas examinadas"))+'"></progress></div>':"")+
    (completed?'<p class="insight">' +uiText("Prática, aplicação e revisão são registros distintos; não são uma medida de rating ou domínio definitivo.")+'</p>':"")+
    (assessmentDone?'<p id="curriculumOutcome">'+escapeHTML(outcome)+'</p>'+
      (stage==="transfer"&&typeof recorded.transfer==="boolean"?'<p class="small">'+escapeHTML(uiText(recorded.transfer?"Aplicação inicial correta.":"A primeira aplicação não resolveu o exercício."))+'</p>':"")+
      (nextReview?'<p id="curriculumReviewStatus">'+escapeHTML(nextReview)+'</p>':""):"")+
    (activity.attemptIssue?'<p role="status" id="curriculumSaveStatus">'+escapeHTML(uiText(activity.attemptIssue))+'</p>':"")+
    '<div class="sessioncta action-grid">'+(stage==="example"?'<button id="curriculumPrevious" '+(activity.step===0?'disabled':'')+'>'+uiText("Lance anterior")+'</button>':"")+
    (action?'<button class="primary" id="curriculumContinue">'+uiText(action[0])+'</button>':"")+
    (assessmentDone&&activity.error?'<button id="curriculumRevisit">'+uiText("Rever exemplo explicado")+'</button>':"")+
    (activity.mateCounterexample&&!activity.matePreview&&!activity.done?'<button type="button" id="curriculumCounterexample">'+uiText("Ver defesa no tabuleiro")+'</button>':"")+
    (activity.returnToReview?'<button id="curriculumReturn">'+uiText(activity.returnLabel)+'</button>':"")+'</div></article>';
  if ($("#curriculumPrevious")) $("#curriculumPrevious").onclick=()=>exampleStep(-1,"#curriculumPrevious");
  if (action) $("#curriculumContinue").onclick=action[1];
  if ($("#curriculumRevisit")) $("#curriculumRevisit").onclick=()=>advance("example");
  if ($("#curriculumCounterexample")) $("#curriculumCounterexample").onclick=()=>showMateCounterexample(activity);
  if (activity.returnToReview) $("#curriculumReturn").onclick=activity.returnToReview;
  if (stage==="visualize") renderMateVisualization($("#learnActivity .curriculum-lesson"),lesson.visualize);
  $("#curriculumSessionStage").textContent=phase;
  $("#curriculumSessionTurn").textContent=uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam");
  $("#curriculumSession").hidden=false;
}

function evaluateMateVisualization(position,first,lines) {
  const legalFrom=code=>position.moves({verbose:true}).find(move=>moveCode(move)===code);
  const candidate=legalFrom(first);
  if (!candidate) return "A primeira jogada é ilegal.";
  position.move(candidate);
  const replies=position.game_over()?[]:position.moves({verbose:true});
  if (!replies.length) return "A partida termina na primeira jogada. Procure um mate em dois.";
  const remaining=new Map(replies.map(reply=>[moveCode(reply),reply]));
  for (const [reply,answer] of lines) {
    if (!remaining.has(reply)) return "Uma resposta adversária é ilegal ou foi repetida.";
    position.move(remaining.get(reply));
    const mate=legalFrom(answer);
    if (!mate) return "Um dos lances finais é ilegal na variante indicada.";
    if (!mate.san.endsWith("#")) return "Um dos lances finais não dá mate. Confira as casas de fuga.";
    position.undo();
    remaining.delete(reply);
  }
  if (remaining.size) return "Ainda falta calcular pelo menos uma defesa.";
  return "";
}

function renderMateVisualization(panel,lesson) {
  const draft=studio.visualizationDraft??={first:"",lines:"",status:"",kind:""};
  panel.insertAdjacentHTML("beforeend",'<form id="mateVisualization" class="study-tools settings-card calculation-form"><div class="eyebrow">'+uiText("Cálculo sem mover peças")+'</div><p class="insight">'+uiText("Registre o candidato e todas as respostas legais antes de conferir o cálculo.")+'</p>'+
    '<label for="mateCandidate">'+uiText("Primeiro lance")+'</label>'+
    '<input id="mateCandidate" name="first" required maxlength="5" autocomplete="off" autocapitalize="none" spellcheck="false">'+
    '<label for="mateVariants">'+uiText("Respostas do adversário e mates")+'</label>'+
    '<textarea id="mateVariants" name="lines" rows="4" maxlength="2048" required autocapitalize="none" spellcheck="false" aria-describedby="mateNotation"></textarea>'+
    '<p id="mateNotation">'+uiText("Use origem e destino, como e2e4. Em cada linha, escreva a resposta adversária, um espaço e o mate.")+'</p>'+
    '<button type="submit" class="primary">'+uiText("Conferir cálculo")+'</button>'+
    '<p role="status" id="mateVisualizationStatus"></p></form>');
  const form=$("#mateVisualization"), output=$("#mateVisualizationStatus");
  form.elements.first.value=draft.first;form.elements.lines.value=draft.lines;
  const showStatus=(message,kind)=>{draft.status=message;draft.kind=kind;output.textContent=message?uiText(message):"";output.dataset.kind=kind;};
  showStatus(draft.status,draft.kind);
  form.oninput=()=>{draft.first=form.elements.first.value;draft.lines=form.elements.lines.value;showStatus("","");};
  form.onsubmit=async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const first=form.elements.first.value.trim().toLowerCase();
    const lines=form.elements.lines.value.trim().toLowerCase().split(/\r?\n/).filter(line=>line.trim()).map(line=>line.trim().split(/\s+/));
    const coordinate=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
    if (!coordinate.test(first)||!lines.length||lines.some(line=>line.length!==2||line.some(code=>!coordinate.test(code)))) {
      showStatus("Confira o formato da primeira jogada e das variantes.","error");
      return;
    }
    const error=evaluateMateVisualization(fenPosition(lesson.fen),first,lines);
    const now=Date.now();
    const progress=curriculumProgress(MATE_CALCULATION_ID);
    const visualization={...(progress.visualization??{firstCorrect:!error,firstAt:now})};
    if (!error) visualization.solvedAt??=now;
    const activity=studio;if(activity.saving)return;activity.saving=true;
    try { await saveCurriculumProgress(MATE_CALCULATION_ID,{...progress,visualization},activity.studyAuthority); }
    catch (_) {
      showStatus("Não foi possível salvar o progresso da aula. Tente novamente.","error");
      return;
    }finally{activity.saving=false;}
    if(studio===activity&&form.isConnected)showStatus(error||"Cálculo correto contra todas as defesas.",error?"error":"success");
  };
}

function curriculumMove(move) {
  const activity=studio, stage=activity.stage, id=activity.curriculum;
  if(activity.saving)return;
  const lesson=activity.personal??CURRICULUM_LESSONS[id][stage];
  if (lesson.mateInTwo) return curriculumMateMove(move,lesson);
  const correct=lesson.solutions.includes(move.san);
  finishCurriculumMove(move,correct,lesson.feedback?.[move.san]??(correct?lesson.correct:lesson.incorrect));
}

async function finishCurriculumMove(move,correct,text) {
  const activity=studio, {stage,curriculum:id}=activity;
  if (stage==="personal") {
    const {game,ply}=activity.personal;
    if(activity.saving||!playerStudy.personalCurrent(activity.studyAuthority))return;
    const step=activity.defenses?"mate":"candidate";
    const attempt={ply,at:Date.now(),correct,step};
    const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte=>byte.toString(16).padStart(2,"0")).join("");
    activity.saving=true;
    try {
      // Wait for an earlier removal before changing this game's local map.
      await historyWrites;
      if(!playerStudy.personalCurrent(activity.studyAuthority))return;
      if(historyIds.has(game)||H.includes(game))await updateHistoryPosition(game,"mateAttempts",key,attempt);
      activity.attemptIssue=historyIds.has(game)?null:"A partida saiu do histórico. A tentativa não foi salva.";
    } catch (_) {
      activity.attemptIssue="Não foi possível confirmar o salvamento da tentativa. Consulte o aviso do histórico.";
    } finally {activity.saving=false;}
    if(studio!==activity||!playerStudy.personalCurrent(activity.studyAuthority))return;
    if (correct) {
      play(move);
      activity.done=true;
    }
    return curriculumFeedback(text,!correct);
  }
  const now=Date.now();
  if (stage!=="practice"||correct) {
    const progress={...curriculumProgress(id)};
    if (stage==="practice") progress.practiceAt??=now;
    if (stage==="transfer"&&progress.transfer===undefined) {
      progress.transfer=correct;
      progress.due=now+DAY;
    }
    if (stage==="recall") {
      if (correct) {
        progress.recalledAt=now;
        delete progress.due;
      } else progress.due=now+DAY;
    }
    if(activity.saving)return;activity.saving=true;
    try { await saveCurriculumProgress(id,progress,activity.studyAuthority); }
    catch (_) { if(studio===activity)learningMessage("Não foi possível salvar o progresso da aula. Tente novamente.",true); return; }
    finally {activity.saving=false;}
    if(studio!==activity||!playerIdentity.current(activity.studyAuthority))return;
    play(move);
    activity.done=true;
  }
  curriculumFeedback(text,!correct);
}

function curriculumFeedback(text,error=false) {
  const activity=studio;
  activity.text=text;
  activity.error=error;
  showCurriculumMessage();
  draw();
}

function curriculumDefense() {
  const activity=studio;
  if (activity.nextDefense) {
    g.undo();
    g.undo();
    AN=null;
    activity.done=false;
    activity.nextDefense=false;
  }
  play(activity.defenses.shift());
  curriculumFeedback(MATE_CALCULATION_LESSON.findMate);
  $('#board [tabindex="0"]')?.focus();
}

// T01A/T08B: a concrete legal counterexample refutes the candidate only
// for the stated horizon. It does not establish a learner cause or a loss.
// Reuse the current executor, rule proof and board; no lab authority/writer.
const MATE_PERSONAL_FEEDBACK={
  "O rei não está em xeque e não tem lances legais: é afogamento, não mate.":["O rei não está em xeque e o lado a jogar não tem lances legais: é afogamento, não mate.","The king is not in check and the side to move has no legal moves: stalemate, not checkmate.","El rey no está en jaque y el bando que juega no tiene jugadas legales: ahogado, no mate."],
  "A posição termina sem xeque-mate.":["A posição termina sem xeque-mate.","The position ends without checkmate.","La posición termina sin jaque mate."],
  "O rei está em xeque, mas ainda há resposta legal.":["O rei está em xeque, mas ainda há resposta legal.","The king is in check, but there is still a legal reply.","El rey está en jaque, pero aún tiene una respuesta legal."],
  "O rei não está em xeque. Procure um lance que dê xeque sem permitir resposta legal.":["O rei não está em xeque e o lado a jogar ainda tem lances legais. Procure um lance que dê xeque sem permitir resposta legal.","The king is not in check and the side to move still has legal moves. Look for a check that leaves no legal reply.","El rey no está en jaque y el bando que juega aún tiene jugadas legales. Busca un jaque sin respuesta legal."],
  "Você executou o mate contra todas as respostas apresentadas. Isso conclui este cálculo, não comprova domínio em outras posições.":["Você executou o mate contra todas as respostas apresentadas. Isso conclui este cálculo, não comprova domínio em outras posições.","You delivered mate against every reply shown. This completes this calculation, but does not establish mastery in other positions.","Diste mate contra todas las respuestas presentadas. Esto completa este cálculo, pero no demuestra dominio en otras posiciones."]
};
// A description of the verified move, not an evaluation of the student.
// The piece vocabulary is shared with the board reading and narration.
function mateDefenseDescription(move){
  const pieceNames=type=>{const name=PIECE_NAMES[type];return [name,...UI_MESSAGES[name]];};
  const names=pieceNames(move.piece),captured=move.captured?pieceNames(move.captured):null;
  const promoted=move.promotion?pieceNames(move.promotion):null;
  const result=[
    "A resposta legal foi "+names[0]+" de "+move.from+" para "+move.to+".",
    "The legal reply was "+names[1]+" from "+move.from+" to "+move.to+".",
    "La respuesta legal fue "+names[2]+" de "+move.from+" a "+move.to+"."
  ];
  if(captured)result.forEach((_,i)=>result[i]+=" "+["Captura: ","Captured: ","Captura: "][i]+captured[i]+".");
  if(promoted)result.forEach((_,i)=>result[i]+=" "+["Promoção a ","Promotion to ","Promoción a "][i]+promoted[i]+".");
  return result;
}
// The board here is after a verified defensive move. Do not infer why
// the player chose a candidate, or a result beyond the mate-in-two horizon.
function mateDefenseConsequence(board){
  if(board.in_checkmate())return [
    "A resposta adversária dá xeque-mate.",
    "The opposing reply delivers checkmate.",
    "La respuesta rival da jaque mate."
  ];
  if(board.in_stalemate())return MATE_PERSONAL_FEEDBACK["O rei não está em xeque e não tem lances legais: é afogamento, não mate."];
  if(board.game_over())return [
    "A variante termina em empate, sem o mate pretendido.",
    "The line ends in a draw, without the intended mate.",
    "La variante termina en tablas, sin el mate previsto."
  ];
  return board.moves().some(san=>san.endsWith("#"))?null:[
    "Depois dessa defesa, nenhum lance legal dá mate imediato.",
    "After this defence, no legal move delivers immediate mate.",
    "Después de esta defensa, ninguna jugada legal da mate inmediato."
  ];
}
function showMateCounterexample(activity){
  const witness=activity.mateCounterexample;
  if(studio!==activity||tab!=="aprender"||activity.done||!witness||
    !["practice","personal"].includes(activity.stage)||!playerStudy.personalCurrent(activity.studyAuthority)||
    g.fen()!==witness.fen)return;
  const board=fenPosition(witness.fen);
  if(!board.move(witness.candidate))return;
  const reply=board.move(witness.reply);if(!reply)return;
  const consequence=mateDefenseConsequence(board);if(!consequence)return;
  activity.matePreview=true;activity.done=true;
  g=board;sel=null;hint=null;arrows=[];pf=null;AN={from:witness.from,to:witness.to};
  const retry=["Volte à posição inicial e experimente outro candidato.","Return to the starting position and try another candidate.","Vuelve a la posición inicial y prueba otra candidata."];
  curriculumFeedback(mateDefenseDescription(reply).map((line,i)=>[line,consequence[i],retry[i]].join(" ")),true);
  $("#curriculumContinue")?.focus({preventScroll:true});
}
function closeMateCounterexample(activity){
  if(studio!==activity||!activity.matePreview||!playerStudy.personalCurrent(activity.studyAuthority))return;
  g=fenPosition(activity.mateCounterexample.fen);delete activity.matePreview;delete activity.mateCounterexample;
  activity.done=false;sel=null;hint=null;arrows=[];pf=null;AN=null;
  const lesson=activity.personal??CURRICULUM_LESSONS[activity.curriculum][activity.stage];
  curriculumFeedback(lesson.text,false);
  $('#board [tabindex="0"]')?.focus({preventScroll:true});
}
function mateUnsolvedFeedback(board){
  if(board.in_checkmate())return null;
  const key=board.in_stalemate()?"O rei não está em xeque e não tem lances legais: é afogamento, não mate.":
    board.game_over()?"A posição termina sem xeque-mate.":
    board.in_check()?"O rei está em xeque, mas ainda há resposta legal.":
    "O rei não está em xeque. Procure um lance que dê xeque sem permitir resposta legal.";
  return MATE_PERSONAL_FEEDBACK[key];
}
function curriculumMateMove(move,lesson) {
  const activity=studio;delete activity.mateCounterexample;
  if (activity.defenses) {
    if (!move.san.endsWith("#")) {
      if(["practice","personal"].includes(activity.stage)){
        const after=fenPosition(g.fen());
        after.move(move.san);
        // The T08B distinction between a terminal draw, check and an
        // actual mate is factual; it does not classify the learner.
        return finishCurriculumMove(move,false,mateUnsolvedFeedback(after));
      }
      return finishCurriculumMove(move,false,lesson.incorrect);
    }
    if (!activity.defenses.length) return finishCurriculumMove(move,true,activity.stage==="personal"?
      MATE_PERSONAL_FEEDBACK["Você executou o mate contra todas as respostas apresentadas. Isso conclui este cálculo, não comprova domínio em outras posições."]:lesson.correct);
    play(move);
    activity.nextDefense=activity.done=true;
    curriculumFeedback(MATE_CALCULATION_LESSON.oneDefense);
    $("#curriculumContinue").focus();
    return;
  }
  const probe=fenPosition(g.fen());
  const {replies:defenses,refutation}=mateInTwoDefenses(probe,move.san);
  if (!defenses.length) return finishCurriculumMove(move,false,MATE_CALCULATION_LESSON.noReply);
  if (refutation) {
    // This is the actual legal defence returned by the existing exact proof,
    // not a hint or a new authored line. Only practice permits replay.
    if(["practice","personal"].includes(activity.stage)){
      const witness=fenPosition(g.fen());
      if(witness.move(move.san)){
        const reply=witness.move(refutation);
        if(reply)activity.mateCounterexample={fen:g.fen(),candidate:move.san,reply:refutation,from:reply.from,to:reply.to};
      }
    }
    const text=MATE_CALCULATION_LESSON.refuted.map((message,i)=>
      message.replace("{move}",i===1?refutation:pt(refutation)));
    return finishCurriculumMove(move,false,text);
  }
  activity.defenseTotal=defenses.length;
  activity.defenses=defenses;
  play(move);
  curriculumDefense();
}

function curriculumDiagram() {
  if (tab!=="aprender"||!studio?.diagram) return "";
  const [a,b]=studio.diagram.map(xy);
  const x=Math.min(a[0],b[0])-.46, y=Math.min(a[1],b[1])-.46;
  const width=Math.abs(a[0]-b[0])+.92, height=Math.abs(a[1]-b[1])+.92;
  return '<rect class="curriculum-diagram" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+
    '" fill="none" stroke="var(--pri)" stroke-width=".08"/>';
}
