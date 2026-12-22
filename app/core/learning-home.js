/* SPDX-License-Identifier: AGPL-3.0-only */
/* Structure from tutorJourney, explore2 and task in the approved prototype. */
const LEARN_ICONS={
  "flip": "<path d=\"M5 8h14l-4-4m4 12H5l4 4\"/>",
  "back": "<path d=\"m15 5-7 7 7 7\"/>",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z\"/>",
  "users": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M2 20v-2a7 7 0 0 1 14 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5\"/>",
  "award": "<circle cx=\"12\" cy=\"9\" r=\"6\"/><path d=\"m8 14-2 8 6-3 6 3-2-8m-4-9 1 3 3 1-3 1-1 3-1-3-3-1 3-1z\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 6v6l4 2\"/>",
  "check": "<path d=\"m4 12 5 5L20 6\"/>",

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
let journeySample=null;
function loadJourneyTrainingGames() {
  if(!playerStudy.legacyDeviceOnly())return Promise.resolve([]);
  if (analysesReady) return loadTrainingGames();
  if (journeySample?.writes===historyWrites&&journeySample.history===H) return journeySample.promise;
  const sample={writes:historyWrites,history:H};
  sample.promise=loadTrainingGames().catch(error=>{if(journeySample===sample)journeySample=null;throw error;});
  journeySample=sample;
  return sample.promise;
}
function journeyNext(games) {
  const data=trainingEvidence(games), answers=data.answers;
  const practiced=Object.keys(CURRICULUM_LESSONS).filter(id=>curriculumProgress(id).practiceAt).length;
  const dueUnits=curriculumReviewDue(),due=dueUnits.map(item=>item.id);
  const library=dueLibraryGames()[0], total=trainingTotals().week.done;
  const plan=()=>openLearn("training");
  const base={practiced,due,total,answers:answers.length,count:data.count,observation:data.observation,recommendations:data.recommendations};
  const focus=trainingFocus(data,dueUnits,library,trainingOpeningReview());
  if(focus)return {...base,...focus};
  if(prefs.trainingConfigured==="yes"||answers.length||practiced||total||data.count)return {...base,kind:"plan",title:uiText("Plano de hoje"),reason:uiText("O plano combina atividades e revisões conforme suas evidências e seu tempo disponível."),start:plan};
  return {...base,kind:"initial",start:plan};
}
function renderLearningHome(menu) {
  const studyAuthority=playerStudy.capture();
  const explore=learnMode==="explore";
  const exploreRows=[
    ["target","openings"],["puzzle","puzzles"],["learn","endings"],["library","masters"],["note","notebook"],
    ["board","repertoire"],["download","collections"],["learn","encyclopedia"],["analysis","lab"]
  ].map(([icon,section])=>learnTask(icon,...LEARN_SECTIONS[section],section));
  if(i00ReadingNavigationAllowed())exploreRows.unshift(learnTask("learn",...LEARN_SECTIONS.curriculum,"curriculum"));
  exploreRows.push(learnTask("note","Criar conteúdo","Autoria curricular guiada · indisponível no ambiente atual","","authoring"));
  menu.innerHTML='<div class="learnhead"><div><div class="eyebrow">'+uiText("Formação individual")+'</div><h1 id="learnPageTitle" tabindex="-1">'+
    uiText("Aprender")+'</h1></div><button class="quiet" type="button" data-learn-action="plan">'+
    learnIcon("target")+uiText("Meu plano")+'</button></div><div class="tabs learn-tabs4" role="group" aria-label="'+uiText("Seções")+'">'+
    [["path","Percurso"],["explore","Explorar"]].map(([mode,label])=>{
      const active=mode===learnMode;
      return '<button type="button" class="'+(active?'active':'')+'" aria-pressed="'+active+'" data-learn-mode="'+mode+'">'+uiText(label)+'</button>';
    }).join("")+'</div>'+
    '<section role="region" aria-label="'+uiText("Percurso")+'" class="journeygrid"'+(explore?' hidden':'')+'><div id="journeyContent"></div><aside class="journeyaside"><h2>'+uiText("Seu tutor")+'</h2><p class="lede">'+uiText("Um plano que evolui com você, sem substituir a liberdade de estudar.")+'</p>'+
    learnTask("target","Diagnóstico opcional","Ajustar ponto de partida","","diagnostic")+
    learnTask("history","Evidências do percurso","Consultar evidências","","evidence")+
    learnTask("analysis","Aprender com suas partidas","Reveja suas decisões","","analysis")+
    '<hr class="separator"><h3>'+uiText("Estudo livre")+'</h3>'+
    learnTask("library","Biblioteca","Estude partidas clássicas e explore as variantes.","","library")+
    learnTask("puzzle","Puzzles","Prática adicional","","puzzles")+
    '</aside></section>'+
    '<section role="region" aria-label="'+uiText("Explorar")+'" class="explorelist"'+(explore?'':' hidden')+'>'+exploreRows.join("")+'</section>';
  const content=menu.querySelector("#journeyContent");
  const renderNext=next=>{
    const initial=next.kind==="initial", direct=!initial&&next.kind!=="plan";
    const active=document.activeElement;
    const focus=content.contains(active)?["data-learn-action","data-section","data-learn-mode","data-journey-note"].map(attr=>[attr,active.getAttribute(attr)]).find(([,value])=>value!==null):null;
    content.innerHTML='<section class="startband" data-journey-state="'+next.kind+'"><div class="eyebrow">'+uiText(initial?"Seu professor de xadrez":next.kind==="priority"||next.kind==="recommendation"?"Plano ajustado pelo tutor":"Próxima atividade")+'</div><h2>'+escapeHTML(initial?uiText("Vamos começar de onde você está."):next.title)+'</h2><p>'+escapeHTML(initial?uiText("O tutor organiza sua formação com base na experiência, objetivos e evidências. Você não precisa escolher a próxima aula sozinho."):next.reason+(playerStudy.legacyDeviceOnly()&&["priority","recommendation","library","probe","practice","clock","puzzle-review"].includes(next.kind)?" "+uiText("Sugestão local do aparelho; autoria não confirmada."):""))+'</p><div class="journey-actions action-grid action-grid-adaptive">'+
      '<button class="primary" type="button" '+(direct?'data-learn-action="journey-next"':'data-section="training"')+'>'+learnIcon("arrow")+uiText(initial?"Montar meu plano":"Continuar")+'</button>'+
      (initial?'<button class="quiet" type="button" data-learn-mode="explore">'+uiText("Explorar sem configurar")+'</button>':direct?'<button class="quiet" type="button" data-section="training">'+uiText("Ver plano de hoje")+'</button>':"")+'</div>'+
      (next.kind==="practice"?'<p id="trainingHistoryStatus" role="status"></p>':"")+
      (!initial?'<div class="progressline"><span>'+uiText("Práticas de currículo registradas: {count}. Não equivale a domínio.",{count:next.practiced})+'</span></div>':'')+'</section><section class="journey-list"><div class="sectionhead"><h2>'+uiText(initial?"Seu percurso":"Planejamento em aberto")+'</h2></div>'+learnTask("learn",...LEARN_SECTIONS.curriculum,"curriculum")+
      (!initial?'<p class="small">'+uiText("O plano é revisável; nenhuma etapa posterior é uma obrigação fixa.")+'</p>':'')+'</section>';
    const pending=notebookItems().filter(item=>item.question&&!item.resolvedAt).slice(0,3);
    const questions=document.createElement("section");questions.className="planextension3";
    questions.innerHTML='<div class="sectionhead"><h2>'+uiText("Dúvidas para retomar")+'</h2><button type="button" class="quiet" data-learn-action="notebook">'+learnIcon("note",true)+uiText("Caderno de estudos")+'</button></div>';
    pending.forEach((item,index)=>{
      const button=document.createElement("button");button.type="button";button.className="task";button.dataset.journeyNote=index;
      button.innerHTML='<span class="taskicon">'+learnIcon("note")+'</span><span class="tasktext"><strong>'+escapeHTML(item.title)+'</strong><span>'+uiText("Sua dúvida · posição guardada")+'</span></span>'+learnIcon("chevron",true);
      button.onclick=()=>{if(playerStudy.personalCurrent(studyAuthority)){openLearn("notebook");openStudio(null,item.fen,item);}};questions.append(button);
    });
    if(!pending.length)questions.insertAdjacentHTML("beforeend",'<p class="small">'+uiText("Nenhuma dúvida aberta.")+'</p>');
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
    questions.insertAdjacentHTML("beforeend",'<div class="sectionhead"><h2>'+uiText("Estudo livre")+'</h2></div>'+learnTask("learn","Calcular sem mover peças","Avaliação de todas as defesas","","visualize"));
    questions.lastElementChild.onclick=()=>{contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(MATE_CALCULATION_ID,"visualize");});};
    content.append(questions);
    bind();
    if(focus)[...content.querySelectorAll("button")].find(button=>button.getAttribute(focus[0])===focus[1])?.focus({preventScroll:true});
    const nextButton=content.querySelector('[data-learn-action="journey-next"]');if(nextButton)nextButton.onclick=()=>{if(playerStudy.personalCurrent(studyAuthority))return next.start(nextButton,studyAuthority);};
    if(!explore)i00RenderRecommendation(content.querySelector(".startband"),"home");else i00Cancel();
    if(!explore){const card=content.querySelector(".startband");contentReportAction(card,()=>tab==="aprender"&&learnSection==="home"&&learnMode==="path"&&card.isConnected?crIncomplete("tutor","journey-guidance"):null);}
    i00RestoreReturnFocus();
  };
  function bind(){
    menu.querySelectorAll("[data-learn-mode]").forEach(button=>button.onclick=async()=>{
      if(!await playerStudy.selectMode(button.dataset.learnMode,studyAuthority)||!button.isConnected)return;learnMode=button.dataset.learnMode;renderLearningHome(menu);menu.querySelector('.tabs [aria-pressed="true"]').focus({preventScroll:true});
    });
    menu.querySelectorAll("[data-section]").forEach(button=>button.onclick=()=>openLearn(button.dataset.section));
    menu.querySelectorAll('[data-learn-action="authoring"]').forEach(button=>button.onclick=()=>openAuthoringNotice(button));
    menu.querySelectorAll('[data-learn-action="plan"]').forEach(button=>button.onclick=()=>openLearn("training"));
    menu.querySelectorAll('[data-learn-action="evidence"]').forEach(button=>button.onclick=()=>{
      openLearn("training");const token=TK;
      const show=()=>{if(TK!==token||tab!=="aprender"||learnSection!=="training")return;const target=menu.querySelector('[data-tutor-tab="evidence"]');if(target){target.click();target.focus({preventScroll:true});}};
      if(menu.querySelector('[data-tutor-tab="evidence"]'))show();else loadJourneyTrainingGames().then(show).catch(()=>{});
    });
    menu.querySelectorAll('[data-learn-action="notebook"]').forEach(button=>button.onclick=()=>openLearn("notebook"));
    menu.querySelector('[data-learn-action="analysis"]').onclick=()=>openShellDestination("analysis");
    menu.querySelector('[data-learn-action="library"]').onclick=()=>openLearn("masters");
    menu.querySelector('[data-learn-action="puzzles"]').onclick=()=>openLearn("puzzles");
    menu.querySelector('[data-learn-action="diagnostic"]').onclick=()=>{
      if(i03Source?.diagnostic){i03Start("home",true);return;}
      contextualDirectActivity(()=>{openLearn("training");openDiagnosticProgress();});
    };
  }
  renderNext(journeyNext(H));
  placeQuickPlayConventional(menu.querySelector(".learnhead"));
  if(!explore&&(!analysesReady||updateHistoryPending)&&H.length&&playerStudy.legacyDeviceOnly()){
    const status=document.createElement("p");status.className="small";status.setAttribute("role","status");status.textContent=uiText("Carregando análises salvas…");content.prepend(status);
    loadJourneyTrainingGames().then(games=>{if(content.isConnected&&tab==="aprender"&&learnSection==="home"&&learnMode==="path")renderNext(journeyNext(games));}).catch(()=>{if(status.isConnected)status.textContent=uiText("Não foi possível abrir as análises salvas.");});
  }
}


function openAuthoringNotice(opener){
 const modal=openSocialDialog("Central de Criação de Conteúdo");
 modal.classList.add("social-b32","social-compact","content-authoring-notice");
 const header=document.createElement("header"),close=modal.querySelector("form[method=dialog]"),back=close.querySelector("button");
 back.innerHTML=learnIcon("back");back.setAttribute("aria-label",uiText("Voltar"));back.classList.add("notice-back");
 header.append(close,modal.querySelector("h2"));modal.prepend(header);
 const divider=document.createElement("hr");divider.className="notice-divider";divider.setAttribute("aria-hidden","true");header.append(divider);
 const copy=[
  ["A autoria curricular ","exige conta e integração autorizada.",""],
  ["","Ainda não é possível salvar, enviar ou publicar"," conteúdo."],
  ["Você pode continuar estudando e usar as contribuições textuais existentes.","",""]
 ];
 const localized=uiLanguage==="en"?[
  ["Curriculum authoring ","requires an account and authorized integration.",""],
  ["","Saving, submitting and publishing content are not yet available.",""],
  ["You can keep studying and use existing text contributions.","",""]
 ]:uiLanguage==="es"?[
  ["La autoría curricular ","requiere una cuenta e integración autorizada.",""],
  ["","Aún no se puede guardar, enviar ni publicar"," contenido."],
  ["Puedes seguir estudiando y utilizar las contribuciones textuales existentes.","",""]
 ]:copy;
 const content=modal.querySelector(".social-content");
 content.tabIndex=0;content.setAttribute("role","region");content.setAttribute("aria-label",modal.getAttribute("aria-label"));
 for(const [before,emphasis,after] of localized){
  const p=document.createElement("p");p.append(before);
  if(emphasis){const strong=document.createElement("strong");strong.textContent=emphasis;p.append(strong);}
  p.append(after);content.append(p);
 }
 back.focus({preventScroll:true});
 modal.addEventListener("close",()=>{if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
 return modal;
}
