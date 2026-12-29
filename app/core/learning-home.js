/* SPDX-License-Identifier: AGPL-3.0-only */
/* Structure from tutorJourney, explore2 and task in the approved prototype. */
const LEARN_ICONS={
  "flip": "<path d=\"M5 8h14l-4-4m4 12H5l4 4\"/>",
  "wifi": "<path d=\"M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0\"/><circle cx=\"12\" cy=\"19.5\" r=\".6\"/>",
  "voice": "<path d=\"M4 9.5v5h3.5l5 4v-13l-5 4z\"/><path class=\"voice-on\" d=\"M16 9a4.5 4.5 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11\"/><path class=\"voice-off\" d=\"m16 9.5 5 5m0-5-5 5\"/>",
  "previous": "<path d=\"m15 5-7 7 7 7\"/>",
  "next": "<path d=\"m9 5 7 7-7 7\"/>",
  "turn": "<path d=\"M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4\"/>",
  "search": "<circle cx=\"11\" cy=\"11\" r=\"6.500\"/><path d=\"m16 16 4.500 4.500\"/>",
  "up": "<path d=\"M12 4l7.500 8.500H15V20H9v-7.500H4.500z\"/>",
  "down": "<path d=\"M12 20l7.500-8.500H15V4H9v7.500H4.500z\"/>",
  "belloff": "<path d=\"M8.500 6.200A6 6 0 0 1 18 11v4m1.500 3H4l2-2v-5c0-.700.100-1.300.300-1.900M10 21h4M4 4l16 16\"/>",
  "bell": "<path d=\"M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4\"/>",
  "person": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4 3.5-6 8-6s8 2 8 6\"/>",
  "lock": "<rect x=\"4\" y=\"10\" width=\"16\" height=\"11\" rx=\"2.5\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2.5\"/>",
  "sync": "<path d=\"M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5\"/>",
  "upload": "<path d=\"M12 16V4M7 9l5-5 5 5M4 16v5h16v-5\"/>",
  "leave": "<path d=\"M14 4H5v16h9M10 12h10M16 8l4 4-4 4\"/>",
  "chat": "<path d=\"M4 5h16v11H10l-5 4v-4H4z\"/>",
  "back": "<path d=\"m15 5-7 7 7 7\"/>",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z\"/>",
  "users": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M2 20v-2a7 7 0 0 1 14 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5\"/>",
  "award": "<circle cx=\"12\" cy=\"9\" r=\"6\"/><path d=\"m8 14-2 8 6-3 6 3-2-8m-4-9 1 3 3 1-3 1-1 3-1-3-3-1 3-1z\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 6v6l4 2\"/>",
  "star": "<path d=\"m12 3 2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 17.05l-5.5 2.9 1.05-6.12L3.1 9.5l6.15-.9z\"/>",
  "check": "<path d=\"m4 12 5 5L20 6\"/>",

  "route": "<circle cx=\"5\" cy=\"19\" r=\"2\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><path d=\"M7 19h8.500a3.500 3.500 0 0 0 0-7h-7a3.500 3.500 0 0 1 0-7H17\"/>",
  "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>",
  "history": "<path d=\"M3 12a9 9 0 1 0 3-7L3 8V3m0 5h5M12 7v5l4 2\"/>",
  "analysis": "<path d=\"M3 3v18h18M6 16l4-6 4 3 6-8\"/>",
  "library": "<rect x=\"3\" y=\"4\" width=\"5\" height=\"16\" rx=\"1\"/><rect x=\"9\" y=\"4\" width=\"5\" height=\"16\" rx=\"1\"/><path d=\"m16 5 4-1 3 15-4 1z\"/>",
  "puzzle": "<path d=\"M3 3h7v4a2 2 0 1 0 4 0V3h7v7h-4a2 2 0 1 0 0 4h4v7h-7v-4a2 2 0 1 0-4 0v4H3v-7h4a2 2 0 1 0 0-4H3z\"/>",
  "learn": "<path d=\"M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14\"/>",
  "note": "<path d=\"M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5\"/>",
  "board": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"1\"/><path d=\"M3 9h18M3 15h18M9 3v18M15 3v18\"/>",
  "download": "<path d=\"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5\"/>",
  "chevron": "<path d=\"m9 5 7 7-7 7\"/>",
  "arrow": "<path d=\"M4 12h15m-6-6 6 6-6 6\"/>"
};
let learnMode="path";

function learnIcon(icon,small=false) {
  return '<svg class="icon'+(small?' sm':'')+'" viewBox="0 0 24 24" aria-hidden="true">'+LEARN_ICONS[icon]+'</svg>';
}

function learnTask(icon,title,detail,section,action="") {
  return '<button type="button" class="task"'+(section?' data-section="'+section+'"':'')+
    (action?' data-learn-action="'+action+'"':'')+'><span class="taskicon">'+learnIcon(icon)+'</span>'+
    '<span class="tasktext"><strong>'+uiText(title)+'</strong><span>'+uiText(detail)+'</span></span>'+
    learnIcon("chevron",true)+'</button>';
}

/* The home surface uses the same bounded sample and recommendation criteria as the tutor.
   Share only the sample for the current history-write generation, not derived pedagogical decisions. */
let journeySample=null, journeyLoaded=false;
function loadJourneyTrainingGames() {
  if(!playerStudy.available())return Promise.resolve([]);
  if (analysesReady) return loadTrainingGames();
  if (journeySample?.writes===historyWrites&&journeySample.history===H) return journeySample.promise;
  const sample={writes:historyWrites,history:H};
  sample.promise=loadTrainingGames().then(async games=>{await journeyWarm(games);journeyLoaded=true;return sample.games=games;}).catch(error=>{if(journeySample===sample)journeySample=null;throw error;});
  journeySample=sample;
  return sample.promise;
}
/* The games are read one at a time, with rests, before the screen needs them: reading twenty at once stops the app. */
async function journeyWarm(games) {
  for (const game of games) for (const read of [trainingEvidence,tutorPaths]) {
    if(tutorMemory.of(game).get("warm:"+read.name,()=>({})).done)continue;
    await new Promise(rest=>setTimeout(rest));
    if(gameInProgress())return;
    try {playerStudy.reading(()=>read([game]));tutorMemory.of(game).get("warm:"+read.name,()=>({})).done=true;} catch (_) {}
  }
}
// After a game was analysed. Without this the first visit to Aprender would do it.
const journeyAhead=()=>void loadJourneyTrainingGames().then(games=>analysesReady?journeyWarm(games):null).catch(()=>{});
document.addEventListener("tutor-game-read",({detail})=>{void journeyWarm([detail]).then(()=>{if(!autoAnalysis.state().left)journeyAhead();});});
// What can be read at once. After the first load the analyses stay with the games of the list, even after an exercise was saved.
const journeyKnown=()=>analysesReady&&!updateHistoryPending||journeyLoaded&&basicHistoryReady?H:
  journeySample?.writes===historyWrites&&journeySample.history===H?journeySample.games:null;
const journeyNext=games=>playerStudy.reading(()=>journeyChoice(games));
function journeyChoice(games) {
  const data=trainingEvidence(games), answers=data.answers;
  const practiced=Object.keys(CURRICULUM_LESSONS).filter(id=>curriculumProgress(id).practiceAt).length;
  const dueUnits=curriculumReviewDue(),due=dueUnits.map(item=>item.id);
  const library=dueLibraryGames()[0], total=trainingTotals().week.done;
  const path=coursePath(data.level);
  const base={path,practiced,due,total,answers:answers.length,count:data.count,observation:data.observation,recommendations:data.recommendations};
  const focus=trainingFocus(data,dueUnits,library,trainingOpeningReview());
  if(focus)return {...base,...focus};
  if(path.begun||prefs.trainingConfigured==="yes"||answers.length||practiced||total||data.count||data.waiting||data.sideless)return {...base,...tutorPrimaryStep(data,null,path)};
  return {...base,kind:"initial",start:()=>openPathStep(path.next.ref)};
}
/* Coming back shows the same screen at once. What it depends on is compared first, and the activity is worked out again
   after the screen is painted: only what really changed is replaced. */
let learningHome=null;
function learningHomeKey() {
  let saved="";
  try {saved=["lc","lcLibrary","lcNotebook","lcRepertoire","lcPuzzles",ENGLISH_NOTICE,"lcEnglish","lcCourse"].map(key=>bigSaved.get(key)??"").join("\n");} catch (_) {}
  // The first four are the games. When only they changed and are still being read, what was on the screen stays until then.
  return [H,H.length,H[0]?.an,historyWrites,playerStudy.row(),playerStudy.available(),analysesReady,updateHistoryPending,uiLanguage,learnMode,Boolean(welcomeStage),trainingDate(Date.now(),0),JSON.stringify(prefs),saved];
}
function renderLearningHome(menu) {
  const key=learningHomeKey();
  const same=from=>Boolean(learningHome)&&key.every((part,index)=>index<from||part===learningHome.key[index]);
  if (same(0)||H.length&&!journeyKnown()&&same(4)) {learningHome.key=key;return learningHome.again(menu);}
  let studyAuthority=playerStudy.capture();
  const explore=learnMode==="explore";
  const exploreRows=[
    ["note","curriculum"],["target","openings"],["puzzle","puzzles"],["learn","endings"],["library","masters"],["note","notebook"],
    ["board","repertoire"],["download","collections"],["learn","encyclopedia"],["analysis","lab"]
  ].map(([icon,section])=>learnTask(icon,...LEARN_SECTIONS[section],section));
  menu.innerHTML='<div class="learnhead"><div><div class="eyebrow">'+uiText("Formação individual")+'</div><h1 id="learnPageTitle" tabindex="-1">'+
    uiText("Aprender")+'</h1></div><button class="quiet" type="button" data-learn-action="plan">'+
    learnIcon("target")+uiText("Meu plano")+'</button></div><div class="tabs learn-tabs4" role="group" aria-label="'+uiText("Seções")+'">'+
    [["path","Percurso"],["explore","Explorar"]].map(([mode,label])=>{
      const active=mode===learnMode;
      return '<button type="button" class="'+(active?'active':'')+'" aria-pressed="'+active+'" data-learn-mode="'+mode+'">'+uiText(label)+'</button>';
    }).join("")+'</div>'+
    '<div data-day-strip></div><section role="region" aria-label="'+uiText("Percurso")+'" class="journeygrid"'+(explore?' hidden':'')+'><div id="journeyContent"></div><aside class="journeyaside"><h2>'+uiText("Seu tutor")+'</h2><p class="lede">'+uiText("Um plano que evolui com você, sem substituir a liberdade de estudar.")+'</p>'+
    learnTask("target","Diagnóstico opcional","Ajustar ponto de partida","","diagnostic")+
    learnTask("history","Por que esta sugestão?","O que o tutor já percebeu em você","","evidence")+
    learnTask("analysis","Aprender com suas partidas","Reveja suas decisões","","analysis")+
    '<h3>'+uiText("Estudo livre")+'</h3>'+
    learnTask("library","Biblioteca","Livros para ler do começo ao fim e partidas clássicas comentadas.","","library")+
    learnTask("puzzle","Puzzles","Prática adicional","","puzzles")+
    learnTask("learn","Calcular sem mover peças","Avaliação de todas as defesas","","visualize")+
    '</aside></section>'+
    '<section role="region" aria-label="'+uiText("Explorar")+'" class="explorelist"'+(explore?'':' hidden')+'>'+exploreRows.join("")+'</section>';
  studyDayStrip.put(menu.querySelector("[data-day-strip]"));
  placeEnglishNotice(menu.querySelector(".journeygrid"));
  const content=menu.querySelector("#journeyContent");
  let shown=null, status=null;
  const renderNext=next=>{
    homeWidgets.next("chess",next.kind==="initial"?"":uiText(next.title));
    status?.remove();status=null;
    const initial=next.kind==="initial", direct=!initial&&next.kind!=="plan";
    const active=document.activeElement;
    const focus=content.contains(active)?["data-learn-action","data-section","data-learn-mode","data-journey-note","data-path-step","data-path-group"].map(attr=>[attr,(active.closest("summary")?active.parentElement:active).getAttribute(attr)]).find(([,value])=>value!==null):null;
    const reading=guideInProgress();
    const fresh=document.createElement("div");
    // What was left in the middle stays beside the next activity, unless it is the next activity.
    const resume=reading&&String(reading.ref)!==String(next.ref)?'<section class="journey-resume"><button type="button" class="task" data-learn-action="resume-guide"><span class="taskicon">'+learnIcon("learn")+'</span><span class="tasktext"><strong>'+escapeHTML(uiText("Continuar {title}",{title:reading.title}))+'</strong><span>'+escapeHTML(reading.detail)+'</span></span>'+learnIcon("chevron",true)+'</button></section>':"";
    fresh.innerHTML='<section class="startband" data-journey-state="'+next.kind+'"><div class="eyebrow">'+uiText(initial?"Seu professor de xadrez":next.kind==="priority"||next.kind==="recommendation"?"Ajustado pelo tutor":"Seu próximo passo")+'</div><h2>'+escapeHTML(initial?uiText("Vamos começar de onde você está."):next.title)+'</h2><p>'+escapeHTML(initial?uiText("Comece do zero ou resolva seis posições curtas para o tutor achar o seu ponto."):next.reason+(playerStudy.available()&&["priority","recommendation","library","probe","practice","clock","puzzle-review"].includes(next.kind)?" "+uiText("Com base no que está neste aparelho."):""))+'</p><div class="journey-actions action-grid action-grid-adaptive">'+
      '<button class="primary" type="button" '+(direct||initial?'data-learn-action="journey-next"':'data-section="training"')+'>'+learnIcon("arrow")+uiText(initial?"Começar pelas regras":"Continuar")+'</button>'+
      (initial?'<button class="quiet" type="button" data-learn-action="diagnostic">'+uiText("Descobrir meu nível")+'</button>':direct?'<button class="quiet" type="button" data-section="training">'+uiText("Ver plano de hoje")+'</button>':"")+'</div>'+
      (initial?"":autoAnalysis.line())+
      '</section>'+resume+pathHomeHTML(next.path);
    bindPathGroups(fresh,next.path);
    const pending=notebookItems().filter(item=>item.question&&!item.resolvedAt).slice(0,3);
    const questions=document.createElement("section");questions.className="planextension3";
    if(pending.length)questions.innerHTML='<div class="sectionhead"><h2>'+uiText("Dúvidas para retomar")+'</h2><button type="button" class="quiet" data-learn-action="notebook">'+learnIcon("note",true)+uiText("Caderno de estudos")+'</button></div>';
    pending.forEach((item,index)=>{
      const button=document.createElement("button");button.type="button";button.className="task";button.dataset.journeyNote=index;
      button.innerHTML='<span class="taskicon">'+learnIcon("note")+'</span><span class="tasktext"><strong>'+escapeHTML(item.title)+'</strong><span>'+uiText("Sua dúvida · posição guardada")+'</span></span>'+learnIcon("chevron",true);
      button.onclick=()=>{if(playerStudy.personalCurrent(studyAuthority)){openLearn("notebook");openStudio(null,item.fen,item);}};questions.append(button);
    });
    // Without an open question it is one row, not an empty section.
    if(!pending.length){questions.className="journey-notes";questions.innerHTML=learnTask("note","Caderno de estudos","Nenhuma dúvida aberta.","","notebook");}
    const recommendation=next.recommendations.get(MATE_CALCULATION_ID);
    content.toggleAttribute("data-pending-calculation",!!recommendation?.mateReview?.unconfirmed);
    const offerCheck=next.kind!=="probe"&&diagnosticCanCheck(next.observation);
    if(offerCheck||recommendation)questions.insertAdjacentHTML("beforeend",'<div class="sectionhead"><h2>'+uiText("Aprender com suas partidas")+'</h2></div>');
    if(offerCheck){
      questions.insertAdjacentHTML("beforeend",learnTask("target","Verificar em outra posição","Uma observação isolada ainda não indica dificuldade recorrente.","","probe"));
      questions.lastElementChild.onclick=()=>{if(playerStudy.personalCurrent(studyAuthority))openDiagnosticCheck(next.observation);};
    }
    if(recommendation){
      questions.insertAdjacentHTML("beforeend",learnTask("puzzle","Rever uma oportunidade perdida","Exercício da própria partida","","own-exercise"));
      questions.lastElementChild.onclick=()=>studyCurriculumFromReview(recommendation.unit,recommendation.game,recommendation.ply,recommendation.evidence);
    }
    fresh.append(questions);
    const nextButton=fresh.querySelector('[data-learn-action="journey-next"]');if(nextButton)nextButton.onclick=()=>{if(playerStudy.personalCurrent(studyAuthority))return next.start(nextButton,studyAuthority);};
    const html=fresh.innerHTML;
    if (html===shown) {
      // The same words, but each button opens what was found now.
      const buttons=[...content.querySelectorAll("button:not(.content-report-action)")];
      fresh.querySelectorAll("button").forEach((button,index)=>{if(button.onclick&&buttons[index])buttons[index].onclick=button.onclick;});
      return;
    }
    shown=html;
    content.replaceChildren(...fresh.childNodes);
    bind();
    if(focus)[...content.querySelectorAll("button,[data-path-group]")].map(node=>node.matches("details")?node.firstElementChild:node).find(button=>(button.closest("summary")?button.parentElement:button).getAttribute(focus[0])===focus[1])?.focus({preventScroll:true});
    if(!explore){const card=content.querySelector(".startband");contentReportAction(card,()=>tab==="aprender"&&learnSection==="home"&&learnMode==="path"&&card.isConnected?crIncomplete("tutor","journey-guidance"):null);}
  };
  function bind(){
    menu.querySelectorAll("[data-learn-mode]").forEach(button=>button.onclick=async()=>{
      if(!await playerStudy.selectMode(button.dataset.learnMode,studyAuthority)||!button.isConnected)return;learnMode=button.dataset.learnMode;renderLearningHome(menu);menu.querySelector('.tabs [aria-pressed="true"]').focus({preventScroll:true});
    });
    menu.querySelectorAll("[data-section]").forEach(button=>button.onclick=()=>button.dataset.section==="lab"?openLab():openLearn(button.dataset.section));
    menu.querySelectorAll('[data-learn-action="plan"]').forEach(button=>button.onclick=()=>openLearn("training"));
    menu.querySelectorAll('[data-learn-action="evidence"]').forEach(button=>button.onclick=()=>{
      openLearn("training");const token=TK;
      const show=()=>{if(TK!==token||tab!=="aprender"||learnSection!=="training")return;const target=menu.querySelector('[data-tutor-tab="evidence"]');if(target){target.click();target.focus({preventScroll:true});}};
      if(menu.querySelector('[data-tutor-tab="evidence"]'))show();else loadJourneyTrainingGames().then(show).catch(()=>{});
    });
    menu.querySelectorAll('[data-learn-action="resume-guide"]').forEach(button=>button.onclick=()=>guideInProgress()?.open());
    menu.querySelectorAll('[data-learn-action="notebook"]').forEach(button=>button.onclick=()=>openLearn("notebook"));
    menu.querySelector('[data-learn-action="analysis"]').onclick=()=>openShellDestination("analysis");
    menu.querySelector('[data-learn-action="library"]').onclick=()=>openLearn("masters");
    menu.querySelector('[data-learn-action="visualize"]').onclick=()=>{contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(MATE_CALCULATION_ID,"visualize");});};
    menu.querySelector('[data-learn-action="puzzles"]').onclick=()=>openLearn("puzzles");
    menu.querySelectorAll('[data-learn-action="diagnostic"]').forEach(button=>button.onclick=()=>{
      contextualDirectActivity(()=>{openLearn("training");openDiagnosticProgress();});
    });
  }
  const showing=()=>content.isConnected&&tab==="aprender"&&learnSection==="home"&&learnMode===(explore?"explore":"path");
  const saved=()=>!explore&&(!analysesReady||updateHistoryPending)&&H.length&&playerStudy.available();
  const load=()=>loadJourneyTrainingGames().then(games=>{if(showing())renderNext(journeyNext(games));}).catch(()=>{if(status?.isConnected)status.textContent=uiText("Não foi possível abrir as análises salvas.");});
  const known=journeyKnown();
  renderNext(journeyNext(known??H));
  placeQuickPlayConventional(menu.querySelector(".learnhead"));
  if(!known&&saved()){
    status=document.createElement("p");status.className="small";status.setAttribute("role","status");status.textContent=uiText("Carregando análises salvas…");content.prepend(status);
    load();
  }
  const nodes=[...menu.childNodes].filter(node=>node!==quickConventional);
  let checking=0;
  const again=place=>{
    studyAuthority=playerStudy.capture();
    if (nodes.some(node=>node.parentNode!==place)) place.replaceChildren(...nodes);
    placeQuickPlayConventional(place.querySelector(".learnhead"));
    if (checking===TK) return;
    const token=checking=TK;
    requestAnimationFrame(()=>setTimeout(()=>{
      if (checking===token) checking=0;
      if (TK!==token||!showing()) return;
      if (saved()) load(); else renderNext(journeyNext(H));
    }));
  };
  learningHome={key,again};
  if(known&&saved())again(menu);
}


