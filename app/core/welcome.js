/* SPDX-License-Identifier: AGPL-3.0-only */
const WELCOME_KEY="lcFirstAccess";
// Who meets the courses on the welcome screen needs no other notice. Who comes from a version without English does, once.
const ENGLISH_NOTICE="lcEnglishNotice";
const hadPlayerData=DATA_KEYS.some(key=>!["lcEnglish","lcCourse","lcContentReports","lcDays"].includes(key)&&readSaved(key,null)!==null);
let welcomeStage="",welcomeAuth=false,welcomeConfig=null,welcomeCourse="chess";

function setWelcomeStage(stage) {
  welcomeStage=stage==="done"?"":stage;
  try {writeSaved(WELCOME_KEY,stage);} catch (_) {}
}

function prepareWelcome() {
  const saved=readSaved(WELCOME_KEY,null);
  const firstInstall=!window.LanceFiles||window.LanceFiles.initialInstallation?.()===true;
  if (saved==="done"||!firstInstall&&saved!=="paths"||hadPlayerData||H.length) return;
  // Who already opened the English course has passed the first question.
  welcomeStage=saved==="paths"||LanceCourse.current()==="english"?"paths":"access";
  hideEnglishNotice();
  if (welcomeStage==="access"&&(!window.LanceFiles||window.LanceOnline)) {
    fetch("./raw/online.json",{signal:AbortSignal.timeout(3000)})
      .then(response=>response.ok?response.json():null)
      .then(config=>{
        welcomeConfig=roomConfig(config);
        if (welcomeStage==="access"&&tab==="aprender"&&learnSection==="home") renderWelcome();
      }).catch(()=>{});
  }
}

function hideEnglishNotice() {
  try {writeSaved(ENGLISH_NOTICE,"seen");} catch (_) {}
}
function placeEnglishNotice(before) {
  if (welcomeStage||[ENGLISH_NOTICE,"lcEnglish","lcCourse"].some(key=>readSaved(key,null)!==null)) return;
  const notice=document.createElement("section");
  notice.id="englishNotice"; notice.className="tutor-reminder"; notice.setAttribute("aria-label",uiText("Inglês"));
  notice.innerHTML='<p><strong>'+uiText("Agora o LanceMate também ensina inglês.")+'</strong> '+uiText("Está no botão Xadrez, no alto da tela.")+'</p><div class="row action-grid">'+
    '<button type="button" data-notice="open">'+uiText("Conhecer o inglês")+'</button><button type="button" class="quiet" data-notice="close">'+uiText("Agora não")+'</button></div>';
  notice.onclick=event=>{
    const choice=event.target.closest("[data-notice]")?.dataset.notice;
    if (!choice) return;
    hideEnglishNotice(); notice.remove();
    if (choice==="open") LanceCourse.go("english"); else $("#learnPageTitle")?.focus({preventScroll:true});
  };
  before.before(notice);
}

function dismissWelcome() {
  if (welcomeStage) setWelcomeStage("done");
}

function openWelcomeAccount(create) {
  if (!welcomeConfig) return;
  onlineRoom.config=welcomeConfig;
  selectTab("online",{account:true,fromWelcome:true});
  if (create) accountEntry.open();
  else $("#roomLogin [name=email]")?.focus();
  if (onlineRoom.session) finishWelcomeAuth();
}

function returnToWelcome() {
  selectTab("aprender");
  $("#welcomeHeading").focus({preventScroll:true});
}

function finishWelcomeAuth() {
  if (accountEntry.arrived()) return true;
  if (!welcomeAuth||!onlineRoom.session||tab!=="online"||!onlineRoom.accountView) return false;
  setWelcomeStage("paths");
  if (welcomeCourse==="english") {LanceCourse.go("english");return true;}
  selectTab("aprender");
  $("#welcomeHeading")?.focus();
  return true;
}

/* The choice is kept, but the door opens anyway: a slow or failing storage cannot leave the person on the first screen.
   False only when somebody already went through it. */
async function welcomeChoice(path,limit=1500) {
  await Promise.race([playerStudy.chooseInitialPath(path).catch(()=>false),new Promise(done=>setTimeout(done,limit))]);
  return welcomeStage==="paths"&&tab==="aprender";
}
async function openWelcomePath(path) {
  if(!await welcomeChoice(path))return;
  dismissWelcome();
  // The first book starts with the names of the squares and how each piece moves.
  if (path==="beginner") openBook(BOOKS[0].id);
  else if (path==="basic") {
    openLearn("training");
    const next=diagnosticAnswers().length;
    if (next<DIAGNOSTIC_TASKS.length) openDiagnostic(next,false);
  } else startDiagnosticMatch();
  if (path==="beginner") shellPageHeading().focus({preventScroll:true});
}

function renderWelcome() {
  const panel=$("#welcomePanel");
  const home=tab==="aprender"&&learnSection==="home"&&!master&&!studio&&!puzzle;
  const visible=home&&Boolean(welcomeStage);
  $("#welcomeScreen").hidden=panel.hidden=!visible;
  document.body.dataset.entry=visible?"welcome":welcomeAuth&&tab==="online"?"account":"";
  if (!visible) return;
  const focusedId=panel.contains(document.activeElement)?document.activeElement.id:"";
  const paths=welcomeStage==="paths", config=welcomeConfig;
  const ways=newAccount.ways(config),create=ways.google||ways.email;
  panel.classList.toggle("welcome-paths-panel",paths);
  panel.innerHTML='<header class="welcome-heading"><div class="welcome-brand shell-brand">'+
    '<img src="./raw/lancemate-monogram.svg" width="38" height="38" alt="">'+
    '<span><strong>LanceMate</strong><small>'+uiText("Evolua a cada lance.")+'</small></span></div>'+
    '<h1 id="welcomeHeading" tabindex="-1">'+uiText(paths?"Como você quer começar?":"Boas-vindas ao LanceMate")+'</h1>'+
    '<p>'+uiText(paths?"Escolha onde começar. Você pode explorar outras atividades quando quiser.":(welcomeCourse==="english"?"Aprenda inglês com frases, cartões e um tutor que lembra dos seus erros.":"Aprenda, pratique e jogue xadrez no seu ritmo.")+(create?"":" Você pode começar sem conta."))+'</p>'+'</header>'+
    (paths?'<div class="shell-tasks welcome-paths">'+[
      ["beginner","learn","Sou iniciante","Veja como cada peça anda e chegue à sua primeira partida."],
      ["basic","target","Sei o básico","Experimente o diagnóstico de regras, tática e finais."],
      ["game","board","Quero descobrir meu nível jogando","Jogue uma partida contra o Maia, o adversário do app. Ela não altera seu rating."],
    ].map(([id,icon,label,detail])=>'<button type="button" data-welcome-path="'+id+'"><span class="taskicon">'+learnIcon(icon)+'</span><span class="welcome-path-copy"><strong>'+uiText(label)+'</strong><small>'+
      uiText(detail)+(id==="game"?" "+uiText("15 minutos para você; Maia sem relógio."):"") +'</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>').join("")+
      (onlineRoom.session?'<button type="button" id="welcomeRecover">'+uiText("Recuperar meu progresso")+'</button>':"")+
      '<button type="button" id="welcomeSkip">'+uiText("Escolher depois")+'</button></div>':
      '<div class="welcome-courses" role="group" aria-labelledby="welcomeCourseTitle"><h2 id="welcomeCourseTitle">'+uiText("O que você quer aprender?")+'</h2>'+
      LanceCourse.COURSES.map(course=>'<button type="button" id="welcomeCourse-'+course.id+'" data-welcome-course="'+course.id+'" aria-pressed="'+(welcomeCourse===course.id)+'"><span class="course-tile">'+course.tile+'</span><strong>'+uiText(course.name)+'</strong></button>').join("")+'</div>'+
      '<div class="welcome-actions" role="group" aria-label="'+uiText("Opções de acesso")+'">'+
      // Without an account service there is nothing to offer: the only door is the open one.
      (config?'<div class="welcome-account">'+(create?'<button type="button" class="auth-primary" id="welcomeSignup">'+uiText("Criar conta")+'</button>':"")+
        '<button type="button" class="auth-alternative" id="welcomeEmail">'+uiText("Entrar")+'</button></div>':"")+
      '<button type="button" class="'+(create?"auth-alternative":"auth-primary")+'" id="welcomeOffline">'+uiText(config?"Começar sem conta":"Começar")+'</button>'+
      (create?'<p>'+uiText("A conta serve para jogar pela internet e levar seu progresso para outro aparelho. Quase tudo funciona sem ela.")+'</p>':"")+'</div>');
  // The focused welcome screen hides appMain; mirror only the real history
  // warning here, not the retry control for queued writes.
  const historyNotice=document.createElement("div");
  historyNotice.id="welcomeHistoryStatus";
  historyNotice.setAttribute("role","status");
  historyNotice.innerHTML='<div class="history-warning-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16v.5"/></svg><strong></strong></div><p><strong></strong> <span></span></p>';
  updateWelcomeHistoryNotice(historyNotice);
  panel.append(historyNotice);
  if (focusedId) document.getElementById(focusedId)?.focus({preventScroll:true});
  for (const button of panel.querySelectorAll("[data-welcome-path]")) {
    button.onclick=()=>openWelcomePath(button.dataset.welcomePath);
  }
  for (const button of panel.querySelectorAll("[data-welcome-course]")) {
    button.onclick=()=>{welcomeCourse=button.dataset.welcomeCourse;renderWelcome();};
  }
  if ($("#welcomeSignup")) $("#welcomeSignup").onclick=()=>openWelcomeAccount(true);
  if ($("#welcomeEmail")) $("#welcomeEmail").onclick=()=>openWelcomeAccount(false);
  if ($("#welcomeOffline")) $("#welcomeOffline").onclick=()=>{
    setWelcomeStage("paths");
    if (welcomeCourse==="english") {LanceCourse.go("english");return;}
    renderWelcome();
    $("#welcomeHeading").focus();
  };
  if ($("#welcomeSkip")) $("#welcomeSkip").onclick=async()=>{
    if(!await welcomeChoice("later",250))return;
    dismissWelcome();
    draw();
    shellPageHeading().focus({preventScroll:true});
  };
  if ($("#welcomeRecover")) $("#welcomeRecover").onclick=()=>{
    dismissWelcome();
    selectTab("online",{account:true});
    openSync();
  };
}
