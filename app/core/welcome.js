/* SPDX-License-Identifier: AGPL-3.0-only */
const WELCOME_KEY="lcFirstAccess";
const hadPlayerData=DATA_KEYS.some(key=>readSaved(key,null)!==null);
let welcomeStage="",welcomeAuth=false,welcomeConfig=null;

function setWelcomeStage(stage) {
  welcomeStage=stage==="done"?"":stage;
  try {writeSaved(WELCOME_KEY,stage);} catch (_) {}
}

function prepareWelcome() {
  const saved=readSaved(WELCOME_KEY,null);
  const firstInstall=!window.LanceFiles||window.LanceFiles.initialInstallation?.()===true;
  if (saved==="done"||!firstInstall&&saved!=="paths"||hadPlayerData||H.length) return;
  welcomeStage=saved==="paths"?"paths":"access";
  if (welcomeStage==="access"&&(!window.LanceFiles||window.LanceOnline)) {
    fetch("./raw/online.json",{signal:AbortSignal.timeout(3000)})
      .then(response=>response.ok?response.json():null)
      .then(config=>{
        welcomeConfig=roomConfig(config);
        if (welcomeStage==="access"&&tab==="aprender"&&learnSection==="home") renderWelcome();
      }).catch(()=>{});
  }
}

function dismissWelcome() {
  if (welcomeStage) setWelcomeStage("done");
}

function openWelcomeAccount(google) {
  if (!welcomeConfig) return;
  onlineRoom.config=welcomeConfig;
  selectTab("online",{account:true,fromWelcome:true});
  if (google&&!onlineRoom.session) startGoogleAccount(false);
  else $("#roomLogin [name=email]")?.focus();
  if (onlineRoom.session) finishWelcomeAuth();
}

function returnToWelcome() {
  selectTab("aprender");
  $("#welcomeHeading").focus({preventScroll:true});
}

function finishWelcomeAuth() {
  if (!welcomeAuth||!onlineRoom.session||tab!=="online"||!onlineRoom.accountView) return false;
  setWelcomeStage("paths");
  selectTab("aprender");
  $("#welcomeHeading")?.focus();
  return true;
}

async function openWelcomePath(path) {
  const token=playerIdentity.capture();
  await playerStudy.chooseInitialPath(path);
  if(!playerIdentity.reportCurrent(token))return;
  dismissWelcome();
  if(path==="basic"&&i03Source?.diagnostic){draw();i03Start("home");return;}
  if (path==="beginner") openLearn("encyclopedia");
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
  const google=config?.googleOAuth&&location.protocol==="https:"&&isSecureContext&&
    (window.LanceFiles?Boolean(window.LanceGoogle&&window.LanceOnline):typeof BroadcastChannel==="function");
  panel.classList.toggle("welcome-paths-panel",paths);
  panel.innerHTML='<header class="welcome-heading"><div class="welcome-brand shell-brand">'+
    '<img src="./raw/lancemate-monogram.svg" width="38" height="38" alt="">'+
    '<span><strong>LanceMate</strong><small>'+uiText("Evolua a cada lance.")+'</small></span></div>'+
    '<h1 id="welcomeHeading" tabindex="-1">'+uiText(paths?"Como você quer começar?":"Boas-vindas ao LanceMate")+'</h1>'+
    '<p>'+uiText(paths?"Escolha onde começar. Você pode explorar outras atividades quando quiser.":"Aprenda, pratique e jogue xadrez no seu ritmo. Você pode começar sem conta.")+'</p>'+'</header>'+
    (paths?'<div class="shell-tasks welcome-paths">'+[
      ["beginner","learn","Sou iniciante","Comece por regras e conceitos em posições interativas."],
      ["basic","target","Sei o básico","Experimente o diagnóstico de regras, tática e finais."],
      ["game","board","Quero descobrir meu nível jogando","Jogue uma partida diagnóstica contra o Maia. Ela não altera seu rating."],
    ].map(([id,icon,label,detail])=>'<button type="button" data-welcome-path="'+id+'"><span class="taskicon">'+learnIcon(icon)+'</span><span class="welcome-path-copy"><strong>'+uiText(label)+'</strong><small>'+
      uiText(detail)+(id==="game"&&!i03Source?.initialAdaptive?" "+uiText("15 minutos para você; Maia sem relógio."):"") +'</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>').join("")+
      (onlineRoom.session?'<button type="button" id="welcomeRecover">'+uiText("Recuperar meu progresso")+'</button>':"")+
      '<button type="button" id="welcomeSkip">'+uiText("Escolher depois")+'</button></div>':
      '<div class="welcome-actions" role="group" aria-label="'+uiText("Opções de acesso")+'">'+
      '<button type="button" class="auth-alternative auth-google-button" id="welcomeGoogle"'+(google?"":' disabled aria-describedby="welcomeAvailability"')+'>'+
      googleButtonLabel()+'</button>'+
      '<button type="button" class="auth-alternative" id="welcomeEmail"'+(config?"":' disabled aria-describedby="welcomeAvailability"')+'>'+
      uiText(config?.allowSignUp?"Entrar ou criar conta com e-mail":"Entrar com e-mail")+'</button>'+
      '<button type="button" class="auth-primary" id="welcomeOffline">'+uiText("Continuar offline sem conta")+'</button>'+
      (!config||!google?'<p id="welcomeAvailability" role="status">'+uiText(!config?"O acesso à conta está indisponível neste ambiente. Você pode continuar offline.":"O acesso com Google está indisponível neste ambiente.")+'</p>':"")+'</div>');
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
  if ($("#welcomeGoogle")) $("#welcomeGoogle").onclick=()=>openWelcomeAccount(true);
  if ($("#welcomeEmail")) $("#welcomeEmail").onclick=()=>openWelcomeAccount(false);
  if ($("#welcomeOffline")) $("#welcomeOffline").onclick=()=>{
    setWelcomeStage("paths");
    renderWelcome();
    $("#welcomeHeading").focus();
  };
  if ($("#welcomeSkip")) $("#welcomeSkip").onclick=async()=>{
    const token=playerIdentity.capture();
    await playerStudy.chooseInitialPath("later");
    if(!playerIdentity.reportCurrent(token))return;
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
