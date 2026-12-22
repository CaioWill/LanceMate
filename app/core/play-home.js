/* SPDX-License-Identifier: AGPL-3.0-only */
/* playhead, playgrid, playrow and task follow play3 in the approved delivery. */
const PLAY_HUB_ROWS=[
  ["bot","target","Maia","Bot adaptativo · acompanha sua força local"],
  ["fixed","board","Bots fixos","Maia · escolha o nível"],
  ["mirror","board","Bot de repertório","Experimental · escolhas do histórico"],
  ["online","globe","Online","Partida com outras pessoas"],
  ["2p","users","Multiplayer local","Dois jogadores no mesmo aparelho"],
  ["lan","users","LAN","Rede local"]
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
    const selected=id===current;
    const attribute=id==="online"||id==="lan"?"data-network":"data-m";
    return '<button type="button" class="playrow'+(selected?' selected':'')+'" '+attribute+'="'+id+
      '" aria-pressed="'+selected+'">'+learnIcon(icon)+'<span><strong>'+(id==="bot"?escapeHTML(modeTitle(id,true)):uiText(name))+'</strong><small>'+
      uiText(detail)+'</small></span>'+learnIcon(selected?"check":"chevron",true)+'</button>';
  });
  const tools=PLAY_HUB_TOOLS.map(([id,icon,name,detail])=>
    '<button type="button" id="'+id+'" class="task"><span class="taskicon">'+learnIcon(icon)+
    '</span><span class="tasktext"><strong id="'+id+'Name">'+uiText(name)+'</strong> <span id="'+id+'Detail">'+uiText(detail)+'</span></span>'+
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
}

function bindNetworkSetup(panel,mode) {
  const local=mode==="lan";
  panel.innerHTML='<div class="eyebrow">'+uiText("Nova partida")+'</div><h2 id="setupHeading" tabindex="-1">'+
    uiText(local?"Rede local":"Jogar online")+'</h2><p>'+
    uiText(local?"Abra o LanceMate no navegador pelo endereço do servidor LAN.":"Escolha um ritmo e procure um adversário.")+
    '</p><div class="action-grid network-actions"><button id="networkSetupOpen" type="button" class="primary">'+uiText(local?"Abrir salas":"Buscar adversário online")+'</button>'+
    (local?'':'<button id="networkSetupRooms" type="button">'+uiText("Convites e salas")+'</button>')+'</div><button id="setupBack" type="button" class="setup-back">'+uiText("‹ Voltar")+'</button>';
  $("#networkSetupOpen").onclick=()=>{if(local) selectTab("online",{network:"lan",networkTrigger:"networkSetupOpen"});else {selectTab("online",{network:"online",searchOnline:true,networkTrigger:"networkSetupOpen"});$("#ttl").focus({preventScroll:true});}};
  if($("#networkSetupRooms")) $("#networkSetupRooms").onclick=()=>selectTab("online",{network:"online",networkTrigger:"networkSetupRooms"});
  $("#setupBack").onclick=()=>{if(!playSetupBackAvailable())return;resetSetup();$('#playSetup [data-network="'+mode+'"]').focus({preventScroll:true});};
}

/* Shared clock description; no change to clock or rating rules. */
function pacePreviewText(choice,minutes,inc) {
  if(!minutes) return uiText("Sem relógio");
  return uiText(choice==="2p"?"Cada jogador: {time}":"Seu relógio: {time}",{time:minutesText(choice==="2p"?minutes:minutes*1.5)})+
    (inc?" · "+uiText("+{seconds} s por lance",{seconds:inc}):"")+
    (choice==="2p"?"":" · "+uiText("Somente seu relógio; o tempo inicial é 50% maior. O incremento permanece igual."));
}
function playPaceGrid() {
  const order=["1+0","2+1","3+2","3+0","5+0","5+3","10+0","10+5","15+10","30+0","30+20","0+0"];
  const options=TIME_CONTROLS.flatMap((entry,gi)=>entry.options.map(([min,inc],i)=>({gi,i,min,inc}))).sort((a,b)=>order.indexOf(a.min+"+"+a.inc)-order.indexOf(b.min+"+"+b.inc));
  return '<div class="field" id="setupPaceLabel">'+uiText("Ritmo")+'</div><div class="pacegrid setup-pacegrid" role="group" aria-labelledby="setupPaceLabel">'+options.map(o=>'<button type="button" class="pace" data-direct-group="'+o.gi+'" data-direct-option="'+o.i+'">'+(o.min?o.min+" + "+o.inc:uiText("Sem relógio"))+'</button>').join("")+'</div>';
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
      // Existing .setup-back explicitly sets display:block.
      back.style.display=inlineRoot?"none":"";
    }
  }
  if(restoreFocus&&(wasModal!==dialog.open||active===back&&back?.hidden)) {
    const target=active?.isConnected&&!active.hidden&&!active.disabled&&active.getClientRects().length?active:$("#setupHeading");
    target?.focus({preventScroll:true});
  }
}
compactPlayQuery.addEventListener("change",syncPlayConfigPresentation);
