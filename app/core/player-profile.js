/* SPDX-License-Identifier: AGPL-3.0-only */
let profileAuth=false, profileRequest=null;

function openPlayerProfile() {
  selectTab("profile");
  $("#ttl").focus({preventScroll:true});
}

function finishProfileAuth() {
  if (!profileAuth||!onlineRoom.accountView||!onlineRoom.session||tab!=="online") return false;
  openPlayerProfile();
  return true;
}

function closePlayerProfile() {
  profileRequest?.abort();
  profileRequest=null;
  closeSocialDialog();
}

// Visual composition from profile(), dashboard-grid and progresslabel in the prototype.
function profileButton(id,label,icon="",primary=false) {
  return '<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+
    (icon?learnIcon(icon):"")+'<span>'+uiText(label)+'</span></button>';
}

function profileEvidence(id,label,count,total,description) {
  return '<div class="profile-evidence"><div class="profile-progresslabel"><span>'+uiText(label)+
    '</span><strong>'+count+' / '+total+'</strong></div><progress max="'+total+'" value="'+count+
    '" aria-label="'+uiText(label)+'" aria-describedby="'+id+'"></progress><p class="sr-only" id="'+id+'">'+description+'</p></div>';
}

function renderPlayerProfile() {
  const panel=$("#playerProfile");
  const signedIn=Boolean(onlineRoom.config&&onlineRoom.session?.userId&&!onlineRoom.lan);
  const diagnostic=diagnosticAnswers();
  const total=Object.keys(CURRICULUM_LESSONS).length;
  const lessons=Object.keys(CURRICULUM_LESSONS).filter(id=>Number.isFinite(curriculumProgress(id).practiceAt)).length;
  panel.lang=uiLanguage;
  panel.innerHTML='<header class="auth-surface player-profile-head"><div class="player-profile-identity">'+
    '<span id="playerAvatar" class="profile-avatar" aria-hidden="true">'+
    '<img src="./raw/lancemate-monogram.svg" alt="" width="42" height="42"></span><div class="profile-identity-copy"><div class="profile-overline">'+uiText("Seu espaço")+'</div><h2 id="playerName">'+uiText(signedIn?"Perfil":"Sem conta")+'</h2>'+
    '<p id="playerVisibility">'+uiText(signedIn?"Consultando…":"Seu progresso fica só neste aparelho.")+'</p></div></div>'+
    (signedIn?"":'<div class="profile-actions profile-account-actions entry-choice">'+accountEntry.buttons("profileSignIn")+'</div>')+'</header>'+
    (signedIn?appRows([["profileFriends","Amigos","users"],["profileEdit","Editar perfil","note"],["profilePrivacy","Privacidade da conta","lock"],["profileAccount","Configurações da conta","person"]])+'<div id="profileBadge" class="support-badge" hidden></div>':"")+
    studyDaysCard()+
    '<div class="player-profile-grid"><section class="settings-card profile-progress-card" aria-labelledby="profileProgressTitle"><h2 id="profileProgressTitle">'+
    uiText("Progresso de estudo")+'</h2><div class="profile-evidence-list">'+
    profileEvidence("profileLessonsEvidence","Aulas praticadas",lessons,total,uiText("Aulas praticadas: {count} de {total}.",{count:lessons,total}))+
    profileEvidence("profileDiagnosticEvidence","Diagnóstico",diagnostic.length,DIAGNOSTIC_TASKS.length,uiText("Diagnóstico: {count} de {total} posições percorridas.",{count:diagnostic.length,total:DIAGNOSTIC_TASKS.length}))+
    '</div></section><section class="settings-card profile-ratings-card" aria-labelledby="profileRatingsTitle"><h2 id="profileRatingsTitle">'+uiText("Ratings competitivos")+
    '</h2><p id="profileRatingsStatus" role="status">'+uiText(signedIn?"Consultando…":"Entre na sua conta para ver seus ratings online.")+
    '</p><div id="profileRatings"></div></section></div>'+
    appRows([["profileTraining","Treino personalizado","target"],["profileCurriculum","Aulas","learn"],["profileAchievements","Conquistas","award"],["profileHistory","Histórico de partidas","history"]])+
    '<div id="profileStats"></div>';
  const showStats=()=>{
    const stats=panel.querySelector("#profileStats");
    stats.innerHTML=localStats("playerStats");
    bindStats("playerStats");
    if(analysesReady||!H.some(statsMatch)||!playerStudy.available())return;
    stats.querySelector(".local-evolution h2").insertAdjacentHTML("afterend",
      '<div class="row profile-actions">'+profileButton("playerStatsAnalyses","Incluir análises salvas")+
      '</div><p role="status" id="playerStatsStatus"></p>');
    const button=stats.querySelector("#playerStatsAnalyses"),status=stats.querySelector("#playerStatsStatus");
    button.onclick=async()=>{
      const owner=playerIdentity.capture();
      const current=()=>tab==="profile"&&button.isConnected&&playerIdentity.current(owner);
      button.disabled=true;
      status.textContent=uiText("Carregando análises salvas…");
      try{
        await loadHistoryAnalyses();
        if(!current())return;
        showStats();
        stats.querySelector("#playerStatsPeriod").focus();
      }catch(_){
        if(!current())return;
        button.disabled=false;
        status.textContent=uiText("Não foi possível abrir as análises salvas.");
      }
    };
  };
  if (basicHistoryReady) showStats();
  else {
    $("#profileStats").innerHTML='<section class="settings-card"><h2>'+uiText("Evolução local")+'</h2>'+
      profileButton("profileLoadStats","Ver estatísticas")+'<p id="profileStatsStatus" role="status"></p></section>';
    $("#profileLoadStats").onclick=async event=>{
      const button=event.currentTarget, status=$("#profileStatsStatus");
      button.disabled=true;
      status.textContent=uiText("Carregando partidas salvas…");
      try {
        await loadBasicHistory();
        if (tab==="profile"&&button.isConnected) {
          showStats();
          $("#playerStatsPeriod").focus();
        }
      } catch (_) {
        if (button.isConnected) {
          button.disabled=false;
          status.textContent=uiText("Não foi possível ler uma cópia completa do histórico salvo.");
        }
      }
    };
  }
  $("#profileHistory").onclick=()=>{selectTab("hist");$("#ttl").focus({preventScroll:true});};
  $("#profileAchievements").onclick=()=>{selectTab("achievements");$("#ttl").focus({preventScroll:true});};
  for (const [id,section] of [["profileTraining","training"],["profileCurriculum","curriculum"]]) {
    $("#"+id).onclick=()=>{
      selectTab("aprender");
      openLearn(section);
      shellPageHeading().focus({preventScroll:true});
    };
  }
  if (signedIn) {
    // What was changed in a window shows on the page as soon as it closes.
    const windowed=async open=>{const modal=await open();modal.addEventListener("close",()=>{if (tab==="profile") refreshPlayerProfile();},{once:true});if (!modal.open&&tab==="profile") refreshPlayerProfile();};
    $("#profileFriends").onclick=()=>void windowed(openSocial);
    $("#profileEdit").onclick=()=>void windowed(openProfileEdit);
    $("#profilePrivacy").onclick=()=>void windowed(openAccountPrivacy);
    // The name above follows the switch at once.
    $("#profileBadge").addEventListener("support-mark",refreshPlayerProfile);supportThanks.profile($("#profileBadge"));
    $("#profileAccount").onclick=()=>{selectTab("online",{account:true});$("#ttl").focus({preventScroll:true});};
    refreshPlayerProfile();
  } else {
    accountEntry.bind(panel,()=>{
      selectTab("online",{account:true});
      profileAuth=true;
      roomRender();
      if (onlineRoom.session) finishProfileAuth();
    });
  }
}

function refreshPlayerProfile() {
  const session=onlineRoom.session;
  if (!session?.userId||!onlineRoom.config||onlineRoom.lan||tab!=="profile") return;
  profileRequest?.abort();
  const controller=new AbortController();
  profileRequest=controller;
  const timeout=setTimeout(()=>controller.abort(),10000);
  const current=()=>tab==="profile"&&onlineRoom.session===session&&profileRequest===controller;
  const request=type=>roomAuthorized("/functions/v1/rooms",{type},controller.signal,session);
  const identity=request("socialState").then(({profile})=>{
    if (!current()) return;
    $("#playerAvatar").textContent=socialAvatar(profile?.avatar);
    $("#playerName").textContent=profile?.username?"@"+profile.username:uiText("Configure seu perfil");
    $("#playerName").append(socialBadge(profile?.badge));
    $("#playerVisibility").textContent=uiText(profile?.discoverable?
      "Aparece na procura de jogadores.":"Não aparece na procura de jogadores.");
  }).catch(error=>{if (current()) $("#playerVisibility").textContent=uiText(error?.status?"Não foi possível consultar o perfil. Tente de novo daqui a pouco.":
    "Sem conexão. Sua conta continua conectada neste aparelho.");});
  const ratings=request("ratingSummary").then(data=>{
    if (!current()) return;
    $("#profileRatingsStatus").textContent="";
    $("#profileRatings").replaceChildren(onlineRatingsList(data));
  }).catch(()=>{if (current()) $("#profileRatingsStatus").textContent=uiText("Não foi possível consultar os ratings. Tente de novo daqui a pouco.");});
  void Promise.allSettled([identity,ratings]).finally(()=>clearTimeout(timeout));
}
