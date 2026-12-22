/* SPDX-License-Identifier: AGPL-3.0-only */
const DIAGNOSTIC_ID = "training-diagnostic-v1";
const DIAGNOSTIC_RESULTS = {
  found:"Resposta encontrada", missed:"Resposta a rever", skipped:"Sem resposta"
};

function diagnosticAnswers() {
  const answers=curriculumProgress(DIAGNOSTIC_ID).answers;
  return Array.isArray(answers)&&answers.length<=DIAGNOSTIC_TASKS.length&&
    answers.every(answer=>typeof answer==="string"&&Object.hasOwn(DIAGNOSTIC_RESULTS,answer))?answers:[];
}

function diagnosticPaceCard(){
  const bot='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 4v4M8 13h1m6 0h1"/></svg>',person='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
  return '<section class="diagnostic-pace" aria-label="'+uiText("Partida diagnóstica")+'"><div class="diagnostic-pace-row">'+bot+'<div><strong>Maia</strong><small>'+uiText("Sem relógio")+'</small></div></div><hr class="separator"><div class="diagnostic-pace-row">'+person+'<div><strong>'+uiText("Você")+'</strong><small>'+uiText("Tempo adicional de 50%")+'</small></div><time>'+formatTime(10*90000)+'</time></div></section>';
}
function startDiagnosticMatch() {
  if(i03Source?.initialAdaptive&&!onlineRoom?.session){
   const opener=document.activeElement,modal=openSocialDialog("Partida diagnóstica");
   modal.classList.add("diagnostic-intro");
   modal.querySelector(".social-content").innerHTML=diagnosticPaceCard()+'<hr class="diagnostic-divider" aria-hidden="true"><p>'+escapeHTML(uiText("Ensaio local: a dificuldade do Maia pode mudar durante esta partida. As avaliações não são exibidas durante o jogo e não alteram seu rating. Os lances e avaliações são guardados no histórico local do aparelho, sem memória pedagógica individual. Você pode recusar."))+'</p><div class="diagnostic-actions"><button id="i07GameAccept" class="primary">'+uiText("Participar do ensaio")+'</button><button id="i07GameRefuse">'+uiText("Recusar")+'</button></div>';
   modal.querySelector("form").hidden=true;
   modal.addEventListener("close",()=>opener?.isConnected&&opener.focus(),{once:true});
   modal.querySelector("#i07GameRefuse").onclick=()=>modal.close();
   modal.querySelector("#i07GameAccept").onclick=()=>{modal.close();selectTab("jogar");mode="diagnostic";timeChoice=[10,0];newGame(null,null,true);};
   return;
  }
  selectTab("jogar");
  mode="diagnostic";
  timeChoice=[10,0];
  newGame();
}

function validDiagnosticMatch(game) {
  const evidence=game.assessment;
  if (game.variant!=="diagnostic"||game.m!=="bot"||game.initialFen||!record(evidence)||
      !["w","b"].includes(game.c)||evidence.model!=="Maia-3 5M"||
      ![evidence.botInput,evidence.playerInput].every(rating=>rating===modelRating(rating))||
      !Number.isSafeInteger(evidence.initialMs)||evidence.initialMs<=0||
      !Array.isArray(evidence.plies)||evidence.plies.length!==game.mv?.length) return false;
  let remaining=evidence.initialMs;
  return i07ValidTrace(game,evidence)&&evidence.plies.every((value,index)=>{
    if ((index%2===0)!==(game.c==="w")) return value==="maia"||value==="stockfish";
    if (!Number.isSafeInteger(value)||value<0||value>remaining) return false;
    remaining=value;
    return true;
  });
}

function diagnosticProbeAnswer(probe) {
  const answer=curriculumProgress("training-diagnostic-probe-"+probe+"-v1").answer;
  return answer==="found"||answer==="missed"?answer:null;
}

function diagnosticPositionKey(position) {
  const [pieces,turn,castling,enPassant]=position.fen().split(" ",4);
  const capture=enPassant!=="-"&&position.moves({verbose:true}).some(move=>move.flags.includes("e"));
  return [pieces,turn,castling,capture?enPassant:"-"].join(" ");
}

function diagnosticTimeEvidence(reviewed,now=Date.now()) {
  const enough={total:0,errors:0};
  const low={total:0,errors:0};
  const positions=new Set();
  const playedLines=new Set();
  let example=null,repeat=null;
  for (const game of reviewed) {
    if (game.variant!=="diagnostic") continue;
    const line=JSON.stringify([game.c,game.mv]);
    if (playedLines.has(line)) continue;
    playedLines.add(line);
    const position=recordStart();
    const byClock={enough:{total:0,errors:0},low:{total:0,errors:0}};
    const comparable=[];
    let remaining=game.assessment.initialMs;
    for (const [index,value] of game.assessment.plies.entries()) {
      if (typeof value==="number") {
        const before=remaining;
        remaining=value;
        const row=game.an[index];
        if (row?.source===STOCKFISH_SOURCE&&row.provisional===false&&row.san===game.mv[index]&&
            [0,1,2,4,5,6].includes(row.cls)&&position.moves().length>1) {
          const group=before<LOW_CLOCK_MS?byClock.low:byClock.enough;
          group.total++;
          if (row.cls>=5) {
            group.errors++;
            if (group===byClock.low&&tutorReferenceMove(position,row.b)) {
              const item={game,ply:index+1,before,spent:before-value,key:diagnosticPositionKey(position)};
              example??=item;
              comparable.push(item);
            }
          }
        }
      }
      if (!position.move(game.mv[index])) break;
    }
    enough.total+=byClock.enough.total;
    enough.errors+=byClock.enough.errors;
    low.total+=byClock.low.total;
    low.errors+=byClock.low.errors;
    const baseline=byClock.enough, pressure=byClock.low;
    if (baseline.total>=3&&pressure.total>=3&&pressure.errors*baseline.total>baseline.errors*pressure.total) {
      const distinct=comparable.find(item=>!positions.has(item.key));
      if (distinct) {
        positions.add(distinct.key);
        repeat??=comparable.find(item=>(game.drills?.[item.ply-1]?.due??0)<=now)??null;
      }
    }
  }
  return {enough,low,example,repeat:positions.size>=2?repeat:null,games:positions.size};
}

function renderDiagnosticTime(menu,{enough,low,example,games}) {
  if (!enough.total&&!low.total) return;
  const section=document.createElement("section");
  section.className="settings-card";
  section.id="trainingClockEvidence";
  const heading=document.createElement("h2"), summary=document.createElement("p"), detail=document.createElement("p");
  heading.textContent=uiText("Uso do relógio no diagnóstico");
  summary.textContent=uiText("Erros com menos de 20 s no início do turno: {lowErrors} de {lowTotal}. Com 20 s ou mais: {errors} de {total}.",{
    lowErrors:low.errors,lowTotal:low.total,errors:enough.errors,total:enough.total
  });
  detail.textContent=games>=2?uiText("A proporção de erros aumentou com pouco tempo em {count} partidas. Compare a dificuldade das posições antes de tirar conclusões.",{count:games}):
    uiText("Ainda faltam partidas com decisões suficientes nos dois grupos para avaliar recorrência.");
  section.append(heading,summary,detail);
  if (example) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=uiText("Rever decisão com pouco tempo");
    button.onclick=()=>openTrainingEvidence(example);
    section.append(button);
    const timing=document.createElement("p");
    timing.textContent=uiText("Na posição em destaque, restavam {remaining} s e você usou {spent} s.",{
      remaining:(example.before/1000).toLocaleString(uiLanguage,{maximumFractionDigits:1}),
      spent:(example.spent/1000).toLocaleString(uiLanguage,{maximumFractionDigits:1})
    });
    section.append(timing);
  }
  menu.append(section);
}

function diagnosticMateMisses(games) {
  const misses=[];
  for (const game of games) {
    if (game.variant==="pgn"||game.initialFen||
        !["Empate","Brancas venceram","Pretas venceram"].includes(game.r)) continue;
    const candidate=(row,index)=>row?.theme==="missed"&&row.cls>=4&&!row.provisional&&
      row.source===STOCKFISH_SOURCE&&row.b?.san?.endsWith("#")&&
      row.san===game.mv[index]&&recordTurn(game,index)===historyColor(game);
    if (!game.an.some(candidate)) continue;
    const position=recordStart();
    for (const [index,row] of game.an.entries()) {
      const best=candidate(row,index)&&tutorReferenceMove(position,row.b);
      let mate=false;
      if (best) {
        position.move(best);
        mate=position.in_checkmate();
        position.undo();
      }
      const key=mate?diagnosticPositionKey(position):null;
      const played=position.move(game.mv[index]);
      if (!played) break;
      if (mate&&!position.in_checkmate()) {
        misses.push({game,ply:index+1,key});
        break;
      }
    }
  }
  return misses;
}

function diagnosticGameEvidence(games,answers,squareApplications) {
  const evidence={priority:null,observation:null};
  if (answers.length!==DIAGNOSTIC_TASKS.length) return evidence;
  const themes=[
    {label:"Defesa na corrida de peão",task:task=>task.lesson===SQUARE_RULE_ID,
      misses:()=>(squareApplications??[]).filter(item=>!item.held)},
    {label:"Mate em um lance",probe:"mate-in-one",task:task=>task.solutions.some(san=>san.endsWith("#")),
      misses:()=>diagnosticMateMisses(games)}
  ];
  for (const {label,probe,task,misses} of themes) {
    const samples=misses();
    if (!samples.length) continue;
    const probeAnswer=probe?diagnosticProbeAnswer(probe):null;
    const initialAnswer=answers[DIAGNOSTIC_TASKS.findIndex(task)];
    const answer=probeAnswer??initialAnswer;
    const count=new Set(samples.map(item=>item.key)).size;
    const now=Date.now();
    const due=item=>item.game.drills?.[item.ply-1]?.due;
    const available=samples.filter(item=>!Number.isFinite(due(item))||due(item)<=now);
    const deferred=!available.length;
    const sample=available[0]??samples.reduce((a,b)=>due(a)<=due(b)?a:b);
    // Keep a pending attempt out of immediate practice, without promising
    // a date until the existing history queue confirms the drill.
    const unconfirmed=deferred&&samples.some(({game,ply})=>failedHistoryWrites.has(game)&&
      (!historyIds.has(game)||Object.hasOwn(dirtyHistoryFields.get(game)?.positions.drills??{},ply-1)));
    const signal={...sample,label,count,initialAnswer,probe,probeAnswer,deferred,
      ...(unconfirmed?{reviewUnconfirmed:true}:deferred?{reviewDue:due(sample)}:{})};
    if (count>=2||answer==="missed") {
      if(!deferred){evidence.priority=signal;return evidence;}
      // A scheduled exercise does not erase the observation or downgrade
      // the underlying difficulty. It only defers this immediate action.
      evidence.observation??=signal;
      continue;
    }
    evidence.observation??=signal;
  }
  return evidence;
}

// Explain the existing decision from independent records. There is no
// timestamp linking the assessment and the games, or a calibrated level.
function diagnosticDecisionReason(signal) {
  const {label,count,initialAnswer,probeAnswer,reviewUnconfirmed,deferred}=signal;
  const topic=uiText(label).toLocaleLowerCase(uiLanguage);
  if(reviewUnconfirmed)return uiText("Não foi possível confirmar o salvamento da revisão. Consulte o aviso do histórico.");
  if(deferred)return uiText("Há registros de dificuldade em {topic}. Os exercícios correspondentes têm revisão programada.",{topic});
  const game=uiText(count>1?
    "O histórico mostra {count} posições diferentes com oportunidades perdidas em {topic}.":
    "O histórico mostra uma oportunidade perdida em {topic}.",{topic,count});
  const initial=uiText(initialAnswer==="found"?"A posição do diagnóstico inicial foi resolvida.":
    initialAnswer==="missed"?"A resposta no diagnóstico inicial precisa de revisão.":"A posição do diagnóstico inicial ficou sem resposta.");
  const check=probeAnswer?uiText(probeAnswer==="found"?"A posição complementar foi resolvida.":
    "A resposta na posição complementar precisa de revisão."):"";
  const reason=uiText(count>1?"A repetição em posições diferentes torna esse tema uma prioridade.":
    (probeAnswer??initialAnswer)==="missed"?"Vale retomar o lance da partida para praticar esse tema.":
    "Uma observação isolada ainda não indica dificuldade recorrente.");
  return [game,initial,check,reason].filter(Boolean).join(" ");
}

function diagnosticCanCheck(signal){
  return Boolean(signal?.probe&&signal.count===1&&!signal.probeAnswer&&!signal.deferred&&signal.initialAnswer!=="missed");
}

function openDiagnosticCheck(signal){
  if(!diagnosticCanCheck(signal)||!playerStudy.legacyDeviceOnly())return;
  const review=Boolean(diagnosticProbeAnswer(signal.probe));
  contextualDirectActivity(()=>{openLearn("training");openDiagnostic(0,review,signal.probe);});
}

// A completed local diagnostic can point to a lesson already linked by its
// authors. This is a study suggestion, not a new competence observation.
function diagnosticLessonReview(answers) {
  if(answers.length!==DIAGNOSTIC_TASKS.length)return null;
  for(const [index,task] of DIAGNOSTIC_TASKS.entries()){
    if(answers[index]!=="missed"||!task.lesson||!Object.hasOwn(CURRICULUM_LESSONS,task.lesson))continue;
    // Diagnosis has no timestamp. Never claim that practice happened after it.
    // A recorded application or review is a separate observation, not resolution.
    const stage=curriculumPendingStage(curriculumProgress(task.lesson));
    if(!stage)continue;
    return {index,lesson:task.lesson,title:lessonText(CURRICULUM_LESSONS[task.lesson].title),stage};
  }
  return null;
}

function diagnosticLessonReason(review) {
  return uiText(review.stage==="transfer"?
    "Houve uma resposta incorreta no diagnóstico (posição {index}) e prática de “{lesson}”, mas ainda não há aplicação registrada. Experimente outra posição.":
    "Sua primeira jogada válida na posição {index} do diagnóstico não resolveu o exercício. Reveja a explicação e estude “{lesson}”.",
    {index:review.index+1,lesson:review.title});
}

function openDiagnosticLessonReview(review) {
  if(review.stage==="transfer"){
    contextualDirectActivity(()=>{openLearn("curriculum");openCurriculumStage(review.lesson,"transfer");});
  }else contextualDirectActivity(()=>{openLearn("training");openDiagnostic(review.index,true);});
}

function diagnosticRelatedRecords(task,result) {
  if(result!=="missed"||!task.lesson||!Object.hasOwn(CURRICULUM_LESSONS,task.lesson))return "";
  const labels=curriculumOutcomeLabels(curriculumProgress(task.lesson));
  return labels.length?'<p class="small">'+escapeHTML(labels.join(" · "))+'</p><p class="small">'+
    escapeHTML(uiText("Esses registros não indicam se a dificuldade ocorreu antes ou depois do estudo."))+'</p>':"";
}

// H can hold just the first page. Look further only on request, without
// hydrating all games or mixing a reserve-engine game into the plan sample.
async function findDiagnosticMatch(current) {
  let before=null;
  do {
    const {entries,next}=await historyStore.page(HISTORY_PAGE_SIZE,before);
    if(!current())return null;
    const found=entries.find(({game})=>game.variant==="diagnostic"&&game.mv?.length);
    if(found)return historyMaterializer()(found);
    before=next;
  } while(before!==null);
  return null;
}

function bindDiagnosticReview(lastMatch) {
  const button=$("#diagnosticReviewMatch"),section=$("#trainingDiagnostic");
  if(!button)return;
  const status=document.createElement("p");
  status.id="diagnosticMatchStatus";status.setAttribute("role","status");status.hidden=true;
  section.append(status);
  const authority=playerStudy.capture();
  const current=()=>button.isConnected&&!button.closest("[hidden]")&&tab==="aprender"&&learnSection==="training"&&
    playerStudy.legacyDeviceOnly()&&playerStudy.personalCurrent(authority);
  const show=text=>{status.hidden=!text;status.textContent=text?uiText(text):"";};
  const review=async(ply=0)=>{
    if(!current()||button.hasAttribute("aria-busy"))return;
    button.setAttribute("aria-busy","true");
    show("Buscando a partida no histórico…");
    try {
      await historyWrites;
      if(!current())return;
      const match=lastMatch||await findDiagnosticMatch(current);
      if(!current())return;
      if(!match)return show("Nenhuma partida diagnóstica encontrada neste aparelho.");
      await loadGameAnalyses([match]);
      if(!current())return;
      const id=historyIds.get(match);
      if(id!==undefined){
        const page=await historyStore.page(1,id+1);
        if(!current())return;
        if(page.entries[0]?.id!==id)return show("O registro mudou em outra sessão. Reabra o aplicativo para atualizar o histórico.");
      }else if(!H.includes(match))return show("A partida saiu do histórico.");
      show("");
      openTutorHistoryReview(match,{position:ply?ply-1:0});
    }catch(_){
      if(current())show("Não foi possível abrir a partida diagnóstica. Tente novamente.");
    }finally{
      button.removeAttribute("aria-busy");
      if(!current())show("");
    }
  };
  button.onclick=()=>review();
  if(lastMatch){
    const report=i07ReportNode(lastMatch,review);
    if(report)section.append(report);
  }
}

function diagnosticStartPoint(answers) {
  const complete=answers.length===DIAGNOSTIC_TASKS.length;
  const focus=answers.findIndex(answer=>answer!=="found");
  return {complete,focus,index:complete?Math.max(0,focus):answers.length};
}

// Both entry points resume from the current record. Review starts at the
// first missed or skipped task, or the first task of a fully solved sample.
function openDiagnosticProgress() {
  const {index,complete}=diagnosticStartPoint(diagnosticAnswers());
  openDiagnostic(index,complete);
}

function renderDiagnostic(menu,answers,priority,observation) {
  const total=DIAGNOSTIC_TASKS.length;
  const {complete,focus}=diagnosticStartPoint(answers);
  const areas=[...new Set(DIAGNOSTIC_TASKS.map(task=>task.area))];
  const rows=complete?areas.map(area=>{
    const results=answers.filter((_,index)=>DIAGNOSTIC_TASKS[index].area===area);
    return '<li class="diag-summary4"><strong>'+uiText("{area}: {found} de {total} resolvidas, {skipped} sem resposta.",{
      area:uiText(area),found:results.filter(answer=>answer==="found").length,total:results.length,
      skipped:results.filter(answer=>answer==="skipped").length
    })+'</strong>'+DIAGNOSTIC_TASKS.map((task,index)=>task.area===area?
      '<button type="button" class="task diagnostic-result" data-diagnostic-review="'+index+'"><span class="taskicon">'+learnIcon("target")+'</span><span class="tasktext"><strong>'+uiText("Posição {index} de {total}",{index:index+1,total})+'</strong><span>'+uiText(DIAGNOSTIC_RESULTS[answers[index]])+'</span></span>'+learnIcon("chevron",true)+'</button>':"").join("")+'</li>';
  }).join(""):"";
  const description=complete
    ?focus<0?uiText("Você resolveu esta amostra. Analise uma partida sua para encontrar o próximo ponto de treino."):
      uiText("Comece a revisão por {area}.",{
        area:uiText(DIAGNOSTIC_TASKS[focus].area).toLocaleLowerCase(uiLanguage)
      })
    :uiText("Experimente seis posições de regras, tática e finais. Você pode pular uma posição e continuar depois.");
  const primary=complete?"Rever respostas":answers.length?"Continuar diagnóstico":"Começar diagnóstico";
  const followUp=[priority,observation].find(item=>item?.probe);
  const lastMatch=playerStudy.legacyDeviceOnly()?H.find(game=>game.variant==="diagnostic"&&game.mv.length):null;
  menu.insertAdjacentHTML("beforeend",'<section class="settings-card" id="trainingDiagnostic"><h2>'+
    uiText("Diagnóstico inicial")+'</h2><p>'+description+'</p><progress class="diagnostic-progress" value="'+answers.length+'" max="'+total+'" aria-label="'+escapeHTML(uiText("Posições registradas"))+'"></progress>'+
    (complete?'<ul class="diagnostic-results">'+rows+'</ul><p>'+uiText("Esta amostra orienta o estudo. O rating de jogo segue separado.")+'</p>':
      answers.length?'<p>'+uiText("{count} de {total} posições respondidas ou puladas.",{count:answers.length,total})+'</p>':"")+
    (priority?'<p>'+escapeHTML(diagnosticDecisionReason(priority))+'</p>':"")+
    (observation?'<p id="diagnosticObservation">'+escapeHTML(diagnosticDecisionReason(observation))+'</p>':"")+
    (followUp?.deferred&&followUp.probeAnswer?'<p>'+uiText("Posição complementar")+' · '+uiText(DIAGNOSTIC_RESULTS[followUp.probeAnswer])+'</p>':"")+
    '<div class="row action-grid"><button type="button" class="primary" id="diagnosticStart">'+uiText(primary)+'</button>'+
    (!priority&&observation?'<button type="button" id="diagnosticObserve">'+uiText("Rever o lance observado")+'</button>':"")+
    (followUp?'<button type="button" id="diagnosticFollowUp">'+
      uiText(followUp.probeAnswer?"Rever posição complementar":"Verificar em outra posição")+'</button>':"")+
    (complete||i03Source?.initialAdaptive?'<button type="button" id="diagnosticPlay">'+uiText("Jogar partida diagnóstica")+'</button>':"")+
    (lastMatch||playerStudy.legacyDeviceOnly()&&!basicHistoryReady?'<button type="button" id="diagnosticReviewMatch">'+
      uiText(lastMatch?"Rever última partida diagnóstica":"Buscar partida diagnóstica no histórico")+'</button>':"")+'</div></section>');
  menu.querySelectorAll("[data-diagnostic-review]").forEach(button=>button.onclick=()=>openDiagnostic(Number(button.dataset.diagnosticReview),true));
  $("#diagnosticStart").onclick=openDiagnosticProgress;
  if ($("#diagnosticObserve")) $("#diagnosticObserve").onclick=()=>openTrainingEvidence(observation);
  if (followUp) $("#diagnosticFollowUp").onclick=()=>openDiagnostic(0,Boolean(followUp.probeAnswer),followUp.probe);
  if ($("#diagnosticPlay")) $("#diagnosticPlay").onclick=startDiagnosticMatch;
  bindDiagnosticReview(lastMatch);
  if(typeof i03Source!=="undefined"&&i03Source?.diagnostic){
    const section=$("#trainingDiagnostic");
    const actions=section.querySelector(".action-grid");
    const button=document.createElement("button");button.type="button";button.id="diagnosticConsult";button.textContent=i03Text("i06Read");button.onclick=()=>i03Start("training",true);actions.append(button);
    actions.classList.add("action-grid-adaptive");
  }
}

function returnDiagnosticSummary() {
  openLearn("training");
  const token=TK;
  const show=()=>{
    if(TK!==token||tab!=="aprender"||learnSection!=="training")return;
    const section=$("#trainingDiagnostic"), heading=section?.querySelector("h2");
    if(!heading)return;
    heading.tabIndex=-1;heading.focus({preventScroll:true});section.scrollIntoView({block:"start"});
  };
  if($("#trainingDiagnostic"))show();else loadJourneyTrainingGames().then(show).catch(()=>{});
}

// A complementary assessment has a single committed answer. Review its
// existing solutions without writing another answer or changing its meaning.
function returnDiagnosticProbe() {
  const origin=contextualActivityOrigin;
  if(contextualValid(origin)&&origin.tab==="aprender"&&["home","training"].includes(origin.section)&&contextualBack())return;
  returnDiagnosticSummary();
}

function diagnosticReviewSolution(activity,index){
  if(studio!==activity||!activity.review||!playerStudy.personalCurrent(activity.studyAuthority))return false;
  const task=activity.task,solution=task.solutions[index];
  if(typeof solution!=="string")return false;
  const board=fenPosition(task.fen);
  if(!board.move(solution))return false;
  g=fenPosition(task.fen);sel=null;AN=null;arrows=[];hint=null;
  if(!play(solution))return false;
  activity.preview=true;activity.previewIndex=index;
  return true;
}

function openDiagnostic(index,review,probe=null) {
  if (index>=DIAGNOSTIC_TASKS.length) return returnDiagnosticSummary();
  contextualActivityStart();
  TK++; lock=false; sel=null; pen=false; pf=null; arrows=[]; hint=null; AN=null;
  const task=probe?DIAGNOSTIC_PROBES[probe]:DIAGNOSTIC_TASKS[index];
  g=fenPosition(task.fen);
  flip=g.turn()==="b";
  studio={diagnostic:true,index,probe,task,review,done:review,studyAuthority:playerStudy.capture()};
  showDiagnostic();
  $("#studyPositionHeading h2, #learnActivity h2").focus({preventScroll:true});
  $("main").scrollTop=0;
}

function diagnosticConflict(activity) {
  if (studio!==activity||!playerStudy.personalCurrent(activity.studyAuthority)) return;
  // Never replay a rejected answer against a newer revision.
  activity.needsRefresh=true;
  sel=null;
  showDiagnostic();
  $("#diagnosticResume")?.focus();
}

async function diagnosticSubmit(move=null) {
  const activity=studio;
  if (!activity?.diagnostic||activity.review||activity.done||activity.saving||activity.needsRefresh||
      !playerStudy.personalCurrent(activity.studyAuthority)) return;
  const {probe,task}=activity;
  if (probe&&!move) return returnDiagnosticProbe();
  const answers=probe?null:diagnosticAnswers();
  if (probe?diagnosticProbeAnswer(probe):answers.length!==activity.index) {
    return diagnosticConflict(activity);
  }
  const answer=move?(task.solutions.includes(move.san)?"found":"missed"):"skipped";
  activity.saving=true;
  try {
    if (probe) await saveCurriculumProgress("training-diagnostic-probe-"+probe+"-v1",{answer},activity.studyAuthority);
    else await saveCurriculumProgress(DIAGNOSTIC_ID,{answers:[...answers,answer]},activity.studyAuthority);
  }
  catch (error) {
    if(error?.message==="STUDY_SCOPE_CONCURRENT")return diagnosticConflict(activity);
    if(studio===activity&&playerStudy.personalCurrent(activity.studyAuthority))
      learningMessage("Não foi possível salvar a resposta. Tente novamente.",true);
    return;
  }
  finally {activity.saving=false;}
  if(studio!==activity||!playerIdentity.current(activity.studyAuthority))return;
  if (move) play(move);
  activity.done=true;
  showDiagnostic();
  $("#diagnosticNext").focus({preventScroll:true});
}

function diagnosticPlayedMove(activity) {
  if(!activity.done||activity.review&&!activity.preview)return "";
  const san=g.history().at(-1);
  return san?localizedNotation(san):"";
}

function showDiagnostic() {
  const {task,probe,review,done,preview,previewIndex}=studio;
  const message=studio.needsRefresh?uiText("Esta resposta não foi salva. Retome o diagnóstico para conferir seu progresso."):
    review||probe&&done?lessonText(task.explanation):
    done?uiText("Resposta registrada."):lessonText(task.prompt);
  let caption="";
  if(review&&preview){
    const label=task.solutions.length>1?
      uiText("Solução {index} de {total}",{index:previewIndex+1,total:task.solutions.length}):
      uiText("Solução do exercício");
    caption=label+" · "+diagnosticPlayedMove(studio)+". ";
  }
  const lead=caption?"<strong>"+escapeHTML(caption)+"</strong><br>":"";
  msg('<span lang="'+uiLanguage+'">'+lead+escapeHTML(message)+'</span>',false,{text:caption+message,lang:uiLanguage});
  draw();
}

function diagnosticPanel() {
  const activity=studio, {task,probe,index,review,done,preview}=activity;
  const total=DIAGNOSTIC_TASKS.length;
  const heading=probe?uiText("Posição complementar"):uiText("Posição {index} de {total}",{index:index+1,total});
  const result=probe?diagnosticProbeAnswer(probe):review?diagnosticAnswers()[index]:null;
  const label=uiText(result?DIAGNOSTIC_RESULTS[result]:task.area);
  const savedCount=diagnosticAnswers().length;
  const phase=uiText(review?"Revisão do diagnóstico":"Diagnóstico individual");
  $("#learnActivity").innerHTML='<article class="diag4"><header class="unit-intro"><div class="eyebrow">'+escapeHTML(phase)+' · '+escapeHTML(uiText(task.area))+'</div><h2 tabindex="-1">'+heading+'</h2>'+
    (!probe?'<progress class="diagnostic-progress" value="'+savedCount+'" max="'+total+'" aria-label="'+escapeHTML(uiText("Posições registradas"))+'"></progress>':"")+
    (activity.needsRefresh?"":(review||probe&&done)?'<p class="diagnostic-result-label">'+escapeHTML(label)+'</p><p class="lede">'+escapeHTML(lessonText(task.prompt))+'</p>':done?'<p class="diagnostic-result-label">'+uiText("Resposta registrada.")+'</p>':'<p class="lede">'+uiText("Escolha a peça e a casa de destino. A primeira resposta legal será registrada.")+'</p>')+
    '</header>'+(review?diagnosticRelatedRecords(task,result):"")+'<div class="action-grid">'+
    (review&&!probe&&index>0?'<button type="button" id="diagnosticPrevious">'+uiText("Posição anterior")+'</button>':"")+
    (probe&&done&&!review?'<button type="button" id="diagnosticInspect">'+uiText("Rever posição e soluções")+'</button>':"")+
    (review?'<button type="button" id="diagnosticSolution">'+uiText(preview?"Ver posição inicial":"Mostrar solução")+'</button>':"")+
    (review&&preview&&task.solutions.length>1?'<button type="button" id="diagnosticAlternative">'+uiText("Mostrar outra solução")+'</button>':"")+
    (review&&task.lesson?'<button type="button" id="diagnosticLesson">'+uiText("Abrir lição relacionada")+'</button>':"")+
    (activity.needsRefresh?'<button type="button" class="primary" id="diagnosticResume">'+uiText("Continuar diagnóstico")+'</button>':
      done?'<button type="button" class="primary" id="diagnosticNext">'+uiText(probe?(contextualActivityOrigin?.section==="home"?"Voltar ao percurso de estudo":"Voltar ao treino"):index+1===total
      ?review?"Voltar ao treino":"Ver diagnóstico":"Próxima posição")+'</button>':
      '<button type="button" id="diagnosticSkip">'+uiText("Ainda não sei")+'</button>')+'</div>'+(probe&&done?'<p class="small">'+escapeHTML(uiText("A primeira resposta permanece registrada. Rever as soluções não altera esse resultado."))+'</p>':"")+'<p class="small">'+uiText("Esta amostra orienta o estudo. O rating de jogo segue separado.")+'</p></article>';
  $("#curriculumSessionStage").textContent=uiText(task.area);
  const played=diagnosticPlayedMove(activity);
  $("#curriculumSessionTurn").textContent=played?uiText("Último lance: {move}.",{move:played}):
    uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam");
  if ($("#diagnosticSkip")) $("#diagnosticSkip").onclick=()=>diagnosticSubmit();
  if ($("#diagnosticResume")) $("#diagnosticResume").onclick=()=>{
    if(studio!==activity||!activity.needsRefresh||!playerStudy.personalCurrent(activity.studyAuthority))return;
    if(probe)openDiagnostic(index,Boolean(diagnosticProbeAnswer(probe)),probe);
    else openDiagnosticProgress();
  };
  if ($("#diagnosticNext")) $("#diagnosticNext").onclick=()=>probe?returnDiagnosticProbe():openDiagnostic(index+1,review);
  if ($("#diagnosticInspect")) $("#diagnosticInspect").onclick=()=>{if(studio===activity&&activity.done&&playerStudy.personalCurrent(activity.studyAuthority))openDiagnostic(index,true,probe);};
  if ($("#diagnosticPrevious")) $("#diagnosticPrevious").onclick=()=>openDiagnostic(index-1,true);
  if ($("#diagnosticSolution")) $("#diagnosticSolution").onclick=()=>{
    if (studio!==activity||!activity.review||!playerStudy.personalCurrent(activity.studyAuthority))return;
    if (activity.preview) { g=fenPosition(task.fen); sel=null; AN=null; activity.preview=false; delete activity.previewIndex; }
    else if (!diagnosticReviewSolution(activity,0))return;
    showDiagnostic();
    $("#diagnosticSolution").focus({preventScroll:true});
  };
  if ($("#diagnosticAlternative")) $("#diagnosticAlternative").onclick=()=>{
    if(diagnosticReviewSolution(activity,((activity.previewIndex??0)+1)%task.solutions.length)){
      showDiagnostic();
      $("#diagnosticAlternative")?.focus({preventScroll:true});
    }
  };
  if ($("#diagnosticLesson")) $("#diagnosticLesson").onclick=()=>{
    const origin=contextualActivityOrigin;
    openLearn("curriculum");
    openCurriculumStage(task.lesson,"example",()=>{
      openLearn("training");
      openDiagnostic(index,true,probe);
      if(contextualValid(origin))contextualActivityOrigin=origin;
    },"Voltar à posição do diagnóstico");
  };
}
