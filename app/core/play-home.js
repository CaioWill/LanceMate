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
  ["playOpenArena","board","Arena e simultâneas","Vários tabuleiros · bots ou pessoas"],
  ["playOpenTournaments","award","Torneios","Rodadas e classificação"],
  ["playOpenLive","globe","Ao vivo","Partidas profissionais"],
  ["openPhysicalClock","clock","Relógio presencial","Dois mostradores em tela cheia"]
];

function playHistoryNotice(title,text) {
  if (document.querySelector("#mirrorAvailability")) return;
  const panel=appWindows.open({label:uiText(title),className:"app-say"});
  const {words,row}=appWindows.say(panel.body,{title:uiText(title),text:uiText(text),
    buttons:[{label:uiText("Fechar"),main:true,act:()=>panel.close()}]});
  words.id="mirrorAvailability";
  panel.dialog.setAttribute("aria-describedby",words.id);
  row.firstElementChild.focus({preventScroll:true});
}

function renderPlayHub(hub,mode) {
  const current=mode??"bot";
  const rows=PLAY_HUB_ROWS.map(([id,icon,name,detail])=>{
    const selected=id===(setup.coached?"coached":current);
    if(id==="online"&&roomWaits())detail=onlineRoom.room?.status==="waiting"?"Sala esperando o outro jogador":"Partida em andamento";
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
    '</section><section class="playextra" aria-labelledby="playLinksHeading">'+
    '<div class="sectionhead"><h2 id="playLinksHeading">'+uiText("Outras formas de jogar")+'</h2></div>'+
    tools.join("")+'</section></div>'+
    '<aside class="play-config" id="playConfig" aria-label="'+uiText("Nova partida")+'"></aside><dialog id="playConfigDialog" aria-labelledby="setupHeading"></dialog></div>';

  hub.querySelectorAll("[data-network]").forEach(button=>button.onclick=()=>{
    // One screen has everything to play online: looking for someone, inviting a friend and the rooms. Nothing in between.
    if(button.dataset.network==="online"){resetSetup();selectTab("online",{network:"online",newMatch:true,networkTrigger:"online"});if(tab==="online")$("#ttl").focus({preventScroll:true});return;}
    Object.assign(setup,{mode:button.dataset.network,group:null,time:null,bot:null,profile:null});
    setupTimes();
    $("#setupHeading").focus();
  });
}

/* The room stays as it was left. It is made again only when something it shows has changed. */
let playHubKept=null;
const playHubKey=()=>[uiLanguage,H,H.length,H[0]?.an,historyWrites,analysesReady,journeySample?.games,RT.me,modeTitle("bot",true),roomWaits(),onlineRoom.room?.status,friendInvites.key(),arenaWaits()+arenaWaits(true),JSON.stringify(prefs)];
function playHubReady(hub) {
  if (!playHubKept||hub.firstElementChild!==playHubKept.head||playHubKept.changed()) return false;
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
function bindNetworkSetup(panel) {
  panel.innerHTML=setupHead(uiText("Mesma rede"))+'<p class="setup-context">'+
    uiText("Um dos dois aparelhos abre as salas, e pode ser um celular. Os dois jogam pelo mesmo Wi‑Fi, sem internet.")+
    '</p><div class="action-grid network-actions"><button id="networkSetupOpen" type="button" class="primary">'+uiText("Abrir salas")+'</button></div>';
  windowBack($("#setupBack"));
  $("#networkSetupOpen").onclick=()=>selectTab("online",{network:"lan",networkTrigger:"networkSetupOpen"});
  $("#setupBack").onclick=()=>{if(!playSetupBackAvailable())return;resetSetup();$('#playSetup [data-network="lan"]').focus({preventScroll:true});};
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
  const more=inc?" · "+uiText("+{seconds} s por lance",{seconds:inc}):"";
  if(choice==="2p") return uiText("Cada jogador: {time}",{time:minutesText(minutes)})+more;
  return uiText("{pace} · você joga com {time}, incluindo o bônus",{pace:minutes+" + "+inc,time:minutesText(minutes*1.5)})+more;
}
// "10 + 0" starting at 15:00 looks like a mistake unless it is said where the time is chosen.
const EXTRA_TIME_NOTE="Contra o app você ganha metade a mais: em 10 + 0, o seu relógio começa com 15 minutos.";
Object.assign(UI_MESSAGES,{"{pace} · você joga com {time}, incluindo o bônus":["{pace} · you play with {time}, bonus included","{pace} · juegas con {time}, bonificación incluida"],
  "Arena e simultâneas":["Arena and simultaneous games","Arena y simultáneas"],"Vários tabuleiros · bots ou pessoas":["Several boards · bots or people","Varios tableros · bots o personas"],
  [EXTRA_TIME_NOTE]:["Against the app you get half as much again: in 10 + 0, your clock starts with 15 minutes.","Contra la app tienes la mitad más: en 10 + 0, tu reloj empieza con 15 minutos."],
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
