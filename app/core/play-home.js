/* SPDX-License-Identifier: AGPL-3.0-only */
/* playhead, playgrid, playrow and task follow play3 in the approved delivery. */
const PLAY_HUB_ROWS=[
  ["bot","target","Maia","Contra o app · no seu nível"],
  ["fixed","board","Bots fixos","Contra o app · escolha o nível"],
  ["coached","learn","Partida com tutor","Avisa antes de um erro grave · não vale rating"],
  ["mirror","flip","Bot de repertório","Experimental · abre como você costuma abrir"],
  ["online","globe","Online","Partida com outras pessoas"],
  ["2p","users","Multiplayer local","Dois jogadores no mesmo aparelho"],
  ["lan","wifi","Mesma rede","Duas pessoas no mesmo Wi‑Fi"]
];
const PLAY_HUB_TOOLS=[
  ["playOpenArena","board","Arena","Múltiplos tabuleiros"],
  ["playOpenTournaments","award","Torneios","Rodadas e classificação"],
  ["playOpenSimultaneous","users","Simultâneas","Vários adversários"],
  ["playOpenLive","globe","Ao vivo","Partidas profissionais"],
  ["openPhysicalClock","clock","Relógio presencial","Dois mostradores em tela cheia"]
];

function renderPlayHub(hub,mode) {
  const current=mode??"bot";
  const rows=PLAY_HUB_ROWS.map(([id,icon,name,detail])=>{
    const selected=id===(setup.coached?"coached":current);
    if(id==="online"&&roomWaits())detail="Partida em andamento";
    else if(id==="online"&&friendInvites.first())return friendInvites.row(id,learnIcon(icon),uiText(name),learnIcon("chevron",true));
    const attribute=id==="online"||id==="lan"?"data-network":"data-m";
    return '<button type="button" class="playrow'+(selected?' selected':'')+'" '+attribute+'="'+id+
      '" aria-pressed="'+selected+'"><span class="taskicon">'+learnIcon(icon)+'</span><span><strong>'+(id==="bot"?escapeHTML(modeTitle(id,true)):uiText(name))+'</strong><small>'+
      uiText(detail)+'</small></span>'+learnIcon(selected?"check":"chevron",true)+'</button>';
  });
  const tools=PLAY_HUB_TOOLS.map(([id,icon,name,detail])=>
    '<button type="button" id="'+id+'" class="task"><span class="taskicon">'+learnIcon(icon)+
    '</span><span class="tasktext"><strong id="'+id+'Name">'+uiText(name)+'</strong> <span id="'+id+'Detail">'+uiText(id==="playOpenArena"&&arenaWaits()||id==="playOpenTournaments"&&arenaWaits(true)||detail)+'</span></span>'+
    learnIcon("chevron",true)+'</button>');
  hub.innerHTML='<div class="playhead"><div class="eyebrow">'+uiText("Sala de jogo")+'</div>'+
    '<h1 class="play-title" tabindex="-1">'+uiText("Jogar")+'</h1><p class="lede">'+uiText("Escolha como quer jogar.")+'</p></div>'+
    '<div class="playgrid"><div><section class="playchoice" aria-label="'+uiText("Nova partida")+'">'+rows.join("")+
    '</section><p id="mirrorAvailability" role="status" hidden></p><section class="playextra" aria-labelledby="playLinksHeading">'+
    '<div class="sectionhead"><h2 id="playLinksHeading">'+uiText("Outras formas de jogar")+'</h2></div>'+
    tools.join("")+'</section></div>'+
    '<aside class="play-config" id="playConfig" aria-label="'+uiText("Nova partida")+'"></aside><dialog id="playConfigDialog" aria-labelledby="setupHeading"></dialog></div>';

  hub.querySelectorAll("[data-network]").forEach(button=>button.onclick=()=>{
    Object.assign(setup,{mode:button.dataset.network,group:null,time:null,bot:null,profile:null});
    setupTimes();
    $("#setupHeading").focus();
  });
}

/* The room stays as it was left. It is made again only when something it shows has changed. */
let playHubKept=null;
const playHubKey=()=>[uiLanguage,H,H.length,H[0]?.an,historyWrites,analysesReady,journeySample?.games,RT.me,modeTitle("bot",true),roomWaits(),friendInvites.key(),arenaWaits()+arenaWaits(true),JSON.stringify(prefs)];
function playHubReady(hub) {
  if (!playHubKept||hub.firstElementChild!==playHubKept.head||!$("#mirrorAvailability").hidden||playHubKept.changed()) return false;
  const key=playHubKey();
  return key.every((part,index)=>part===playHubKept.key[index]);
}

function bindDefaultPaces(panel) {
  const order=["1+0","2+1","3+2","3+0","5+0","5+3","10+0","10+5","15+10","30+0","30+20","0+0"];
  const rank=([minutes,increment])=>{
    const index=order.indexOf(minutes+"+"+increment);
    return index<0?order.length:index;
  };
  const controls=TIME_CONTROLS.flatMap(group=>group.options).sort((a,b)=>rank(a)-rank(b));
  let selected=controls.findIndex(([minutes,increment])=>minutes===10&&increment===5);
  panel.innerHTML='<div class="eyebrow">'+uiText("Nova partida")+'</div><h2 id="defaultPaceHeading" tabindex="-1">'+escapeHTML(modeTitle("bot",true))+'</h2>'+
    '<p>'+uiText("O Maia joga. Depois, Stockfish e tutor ajudam a compreender suas decisões.")+
    ' '+uiText("Rating local do bot adaptativo")+': '+RT.me+'.</p><div class="field" id="defaultPaceLabel">'+uiText("Ritmo")+'</div>'+
    '<div class="pacegrid" role="group" aria-labelledby="defaultPaceLabel">'+controls.map(([minutes,increment],index)=>
      '<button type="button" class="pace" data-default-pace="'+index+'">'+
      (minutes?minutes+' + '+increment:uiText("Sem relógio"))+'</button>').join("")+'</div>'+
    '<p id="defaultPacePreview" role="status"></p><button type="button" class="primary" id="defaultPaceStart">'+
    uiText("Iniciar partida")+'</button>';
  const buttons=[...panel.querySelectorAll("[data-default-pace]")];
  const update=()=>{
    buttons.forEach((button,index)=>{
      button.classList.toggle("selected",index===selected);
      button.setAttribute("aria-pressed",String(index===selected));
    });
    const [minutes,inc]=controls[selected];
    $("#defaultPacePreview").textContent=pacePreviewText("bot",minutes,inc);
  };
  buttons.forEach((button,index)=>button.onclick=()=>{selected=index; update();});
  $("#defaultPaceStart").onclick=()=>{
    Object.assign(setup,{mode:"bot",group:null,time:null,bot:null,profile:null});
    startConfiguredGame(controls[selected]);
  };
  update();
  const usual=selected;
  return ()=>selected!==usual;
}

/* Every window of a new match starts the same way: the round arrow, the title and, below, what was already chosen. */
const setupHead=(title,context="")=>'<div class="setup-head"><h2 id="setupHeading" tabindex="-1">'+title+'</h2><button type="button" class="setup-back" id="setupBack"></button></div>'+
  (context?'<p class="setup-context">'+context+'</p>':"");
function bindNetworkSetup(panel,mode) {
  const local=mode==="lan", waits=!local&&roomWaits();
  panel.innerHTML=setupHead(uiText(local?"Rede local":waits?"Partida em andamento":"Jogar online"))+'<p class="setup-context">'+
    uiText(waits?"O relógio da partida continua correndo.":local?"Um computador da casa guarda as salas. Os dois jogam pelo mesmo Wi‑Fi, sem internet.":"Escolha o ritmo e busque um adversário, ou jogue com alguém que você conhece.")+
    '</p><div class="action-grid network-actions"><button id="networkSetupOpen" type="button" class="primary">'+uiText(local?"Abrir salas":waits?"Voltar à partida":"Escolher partida")+'</button>'+
    (local||waits?'':'<button id="networkSetupRooms" type="button">'+uiText(friendInvites.first()?"Ver convite":"Convites e salas")+'</button>')+'</div>';
  windowBack($("#setupBack"));
  $("#networkSetupOpen").onclick=()=>{if(local) selectTab("online",{network:"lan",networkTrigger:"networkSetupOpen"});else {selectTab("online",{network:"online",newMatch:true,networkTrigger:"networkSetupOpen"});$("#ttl").focus({preventScroll:true});}};
  if($("#networkSetupRooms")) $("#networkSetupRooms").onclick=()=>{const kept=$("#roomOptions");if (kept) kept.open=true;onlineRoom.privateOptions=true;selectTab("online",{network:"online",networkTrigger:"networkSetupRooms"});};
  $("#setupBack").onclick=()=>{if(!playSetupBackAvailable())return;resetSetup();$('#playSetup [data-network="'+mode+'"]').focus({preventScroll:true});};
}

/* The colour of the pieces against the app: one each time, or always the one the person asked for, until the app is closed. */
let pieceSide="";
const pieceSideField=()=>'<div class="setup-side"><label>'+settingsLabel("pieceSide","Suas peças")+'<select id="setupSide">'+[["","Uma cor de cada vez"],["w","Brancas"],["b","Pretas"]].map(([value,name])=>
  '<option value="'+value+'"'+(value===pieceSide?" selected":"")+'>'+uiText(name)+'</option>').join("")+'</select></label></div>';
function bindPieceSide(panel) {const field=panel.querySelector("#setupSide");if (field) field.onchange=()=>{pieceSide=field.value;};}
Object.assign(UI_MESSAGES,{"Suas peças":["Your pieces","Tus piezas"],"Uma cor de cada vez":["Alternate colors","Un color cada vez"]});

/* Shared clock description; no change to clock or rating rules. */
function pacePreviewText(choice,minutes,inc) {
  if(!minutes) return uiText("Sem relógio");
  return uiText(choice==="2p"?"Cada jogador: {time}":"Seu relógio: {time}",{time:minutesText(choice==="2p"?minutes:minutes*1.5)})+
    (inc?" · "+uiText("+{seconds} s por lance",{seconds:inc}):"")+
    (choice==="2p"?"":" · "+uiText("Somente seu relógio; o tempo inicial é 50% maior. O incremento permanece igual."));
}
// "10 + 0" starting at 15:00 looks like a mistake unless it is said where the time is chosen.
const EXTRA_TIME_NOTE="Contra o app você ganha metade a mais: em 10 + 0, o seu relógio começa com 15 minutos.";
Object.assign(UI_MESSAGES,{[EXTRA_TIME_NOTE]:["Against the app you get half as much again: in 10 + 0, your clock starts with 15 minutes.","Contra la app tienes la mitad más: en 10 + 0, tu reloj empieza con 15 minutos."],
  "Começando agora? Escolha “Sem relógio” e pense com calma.":["Just starting? Choose “Untimed” and take your time.","¿Estás empezando? Elige “Sin reloj” y piensa con calma."]});
function playPaceGrid() {
  const order=["1+0","2+1","3+2","3+0","5+0","5+3","10+0","10+5","15+10","30+0","30+20","0+0"];
  const options=TIME_CONTROLS.flatMap((entry,gi)=>entry.options.map(([min,inc],i)=>({gi,i,min,inc}))).sort((a,b)=>order.indexOf(a.min+"+"+a.inc)-order.indexOf(b.min+"+"+b.inc));
  return '<div class="field" id="setupPaceLabel">'+uiText("Ritmo")+'</div>'+(RT.n<5&&setup.mode!=="2p"?'<p class="setup-context" id="setupPaceStart">'+uiText("Começando agora? Escolha “Sem relógio” e pense com calma.")+'</p>':"")+(setup.mode==="2p"?"":'<p class="setup-context" id="setupPaceNote">'+uiText(EXTRA_TIME_NOTE)+'</p>')+'<div class="pacegrid setup-pacegrid" role="group" aria-labelledby="setupPaceLabel">'+options.map(o=>'<button type="button" class="pace" data-direct-group="'+o.gi+'" data-direct-option="'+o.i+'">'+(o.min?o.min+" + "+o.inc:uiText("Sem relógio"))+'</button>').join("")+'</div>';
}

/* One configuration panel, presented inline on desktop or as a native modal on compact screens. */
const compactPlayQuery=matchMedia("(max-width:1099px), (max-width:1366px) and (pointer:coarse)");
function closePlayConfigDialog() {
  const dialog=$("#playConfigDialog");
  if(dialog?.open) dialog.close();
}
// The existing return mechanism may only dispatch an effective control.
function playSetupBackAvailable() {
  const back=$("#setupBack");
  return tab==="jogar"&&!matchOpen&&!!back&&!back.hidden&&!back.disabled&&!!back.getClientRects().length;
}
function dispatchPlaySetupBack() {
  if(!playSetupBackAvailable()) return false;
  $("#setupBack").click();
  return true;
}
function syncPlayConfigPresentation() {
  const hub=$("#playSetup"),dialog=$("#playConfigDialog"),panel=$("#playConfig");
  if(!dialog||!panel) return;
  const compact=compactPlayQuery.matches;
  const back=$("#setupBack");
  const active=document.activeElement;
  const restoreFocus=active===back||panel.contains(active);
  const wasModal=dialog.open;
  hub.classList.toggle("compact-play",compact);
  if(compact&&setup.mode&&tab==="jogar"&&!matchOpen&&!hub.hidden) {
    if(panel.parentElement!==dialog) dialog.append(panel);
    dialog.oncancel=event=>{event.preventDefault();dispatchPlaySetupBack();};
    if(back) {back.hidden=false;back.disabled=false;back.style.display="";}
    if(!dialog.open) {
      dialog.showModal();
      $("#setupHeading")?.focus({preventScroll:true});
    }
  } else {
    closePlayConfigDialog();
    if(panel.parentElement===dialog) dialog.before(panel);
    // Only a real, interactive inline choice list replaces root Back.
    const choices=[...hub.querySelectorAll(".playchoice button")];
    const inlineRoot=!compact&&tab==="jogar"&&!matchOpen&&!hub.hidden&&
      panel.parentElement===hub.querySelector(".playgrid")&&setup.group===null&&!setup.bot&&
      choices.some(b=>!b.disabled&&!b.closest("[inert]")&&b.getClientRects().length);
    if(back) {
      back.hidden=inlineRoot;
      back.disabled=inlineRoot;
      // The round arrow is drawn with display:grid.
      back.style.display=inlineRoot?"none":"";
    }
  }
  if(restoreFocus&&(wasModal!==dialog.open||active===back&&back?.hidden)) {
    const target=active?.isConnected&&!active.hidden&&!active.disabled&&active.getClientRects().length?active:$("#setupHeading");
    target?.focus({preventScroll:true});
  }
}
compactPlayQuery.addEventListener("change",syncPlayConfigPresentation);
