/* SPDX-License-Identifier: AGPL-3.0-only */
/* Settings: a list of subjects, and each one opens on its own screen. With two columns, the list stays beside the open subject. */
Object.assign(UI_MESSAGES,{
  "Tutor, vozes, bot e atalho de partida":["Tutor, voices, bot and quick play","Tutor, voces, bot y partida rápida"],
  "Vozes, estudo e treino de fala":["Voices, study and speaking practice","Voces, estudio y práctica oral"],
  "Entrar, backup e privacidade":["Sign in, backup and privacy","Entrar, copia de seguridad y privacidad"],
  "Conta conectada":["Signed in","Cuenta conectada"],
  "Letra normal":["Normal text","Letra normal"],"Letra grande":["Large text","Letra grande"],"Letra muito grande":["Very large text","Letra muy grande"],
  "Ativadas":["On","Activadas"],"Só dentro do app":["Only inside the app","Solo dentro de la app"],"Lembrete às {time}":["Reminder at {time}","Recordatorio a las {time}"]
});
const settingsPages=(()=>{
  const columns=matchMedia("(min-width:850px)");
  const icon=(paths,extra="")=>'<svg'+extra+' viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+paths+'</svg>';
  const nameOf=(list,id)=>uiText(list.find(item=>item.id===id)?.name||list[0].name);
  // id of the title: name, drawing, and the line under the name. That line is the choice in use whenever one sentence can say it.
  const PAGES={
    settingsLook:["Aparência",'<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1.2 1.3-2.2-.8-1.2 0-2.8 1.5-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><path d="M7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01"/>',
      ()=>uiText(document.documentElement.dataset.theme==="dark"?"Escuro":"Claro")+" · "+(appShell.course()==="english"?nameOf(APP_PALETTES,prefs.palette):nameOf(BOARD_PALETTES,prefs.board))],
    settingsPlay:["Jogo",'<path d="M8 21h9M9 21c0-4 1-5.5 2-7-2 0-3.5 1-5 .5L5 12l4-5V4l3 2c4 1 6 5 5 15"/>',()=>uiText("Tutor, vozes, bot e atalho de partida")],
    settingsEnglish:["Inglês",'<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z"/><path d="M8 9.5h8M8 12.8h5"/>',()=>uiText("Vozes, estudo e treino de fala")],
    settingsNotify:["Notificações",'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',()=>{
      const value=notifications.settings();
      return uiText(value.system?"Ativadas":"Só dentro do app")+(value.studyAt&&value.categories.study?" · "+uiText("Lembrete às {time}",{time:value.studyAt}):"");
    }],
    settingsAccess:["Acessibilidade e idioma",'<path d="M4 19l5-13 5 13M5.7 15h6.6M15 19l3-8 3 8M16 16.5h4"/>',
      ()=>UI_LANGUAGES[uiLanguage].replace(/ \(.*/,"")+" · "+uiText({large:"Letra grande",extra:"Letra muito grande"}[prefs.textSize]||"Letra normal")],
    settingsAccount:["Conta e dados",'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
      ()=>uiText(onlineRoom.session&&!onlineRoom.lan?"Conta conectada":"Entrar, backup e privacidade")],
    settingsHelp:["Ajuda",'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/>',()=>uiText("Dúvidas e respostas")]
  };
  const blocks=()=>[["settingsLook",appShell.course()==="english"?"settingsEnglish":"settingsPlay","settingsNotify","settingsAccess"],["settingsAccount","settingsHelp"]];
  let page="", height=0;
  const panel=()=>$("#settings"), list=()=>panel().querySelector(".settings-index");
  // Beside the list there is always one subject open.
  const shown=()=>blocks().flat().includes(page)?page:columns.matches?"settingsLook":"";
  const row=(attributes,name,drawing,line)=>'<button type="button" '+attributes+'><span class="settings-icon">'+drawing+'</span><span class="settings-name"><strong>'+uiText(name)+'</strong>'+(line===undefined?"":'<small>'+line+'</small>')+'</span>'+
    icon('<path d="M9 5l7 7-7 7"/>',' class="settings-go"')+'</button>';
  const markup=()=>'<div class="settings-index" role="navigation" aria-label="'+escapeHTML(uiText("Seções de configurações"))+'">'+blocks().map(block=>'<div class="settings-block">'+block.map(id=>row('data-settings-target="'+id+'"',PAGES[id][0],icon(PAGES[id][1]),"")).join("")+'</div>').join("")+'</div>';
  function paint() {
    const layout=panel().querySelector(".settings-layout"),open=shown();
    if (!layout) return;
    layout.dataset.view=columns.matches?"both":open?"page":"list";
    for (const group of panel().querySelectorAll(".settings-group")) group.hidden=group.getAttribute("aria-labelledby")!==open;
    for (const button of list().querySelectorAll("button")) {
      const id=button.dataset.settingsTarget;
      button.querySelector("small").textContent=PAGES[id][2]();
      if (columns.matches&&id===open) button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
    }
  }
  function show(next) {
    if (page==="settingsLook"&&next!==page) cancelSeasonalPreview();
    page=next;paint();ui();
  }
  // target is the title of a subject, or anything inside one: the voices, the backup, a button.
  function open(target) {
    if (tab!=="config") selectTab("config");
    if (tab!=="config") return;
    const place=document.getElementById(target),next=place?.closest(".settings-group")?.getAttribute("aria-labelledby");
    if (!next) return;
    const main=$("#appMain");
    if (!shown()) height=main.scrollTop;
    show(next);main.scrollTop=0;contextualArmBrowser();
    if (target===next) (columns.matches?place:$("#ttl")).focus({preventScroll:true});
    else {place.scrollIntoView({block:"start"});place.focus({preventScroll:true});}
  }
  function back() {
    if (tab!=="config"||columns.matches||!shown()) return false;
    const from=page;
    show("");$("#appMain").scrollTop=height;
    list().querySelector('[data-settings-target="'+from+'"]').focus({preventScroll:true});
    return true;
  }
  columns.addEventListener("change",()=>{if (tab==="config") {paint();ui();}});
  return Object.freeze({row,markup,open,back,show,
    current:()=>page,
    // Coming from another screen starts at the list; going back returns to the subject that was open.
    enter() {if (!contextualRestoring) {page="";height=0;}},
    title:()=>tab==="config"&&!columns.matches&&shown()?PAGES[shown()][0]:"Configurações",
    bind() {
      list().onclick=event=>{const button=event.target.closest("[data-settings-target]");if (button) open(button.dataset.settingsTarget);};
      paint();
    }});
})();
// The same rows outside the list of subjects: [id, name, drawing of LEARN_ICONS or a whole drawing, line under the name].
const appRows=list=>'<div class="app-rows">'+list.map(([id,name,drawing,line])=>settingsPages.row('id="'+id+'"',name,LEARN_ICONS[drawing]?learnIcon(drawing):drawing,line)).join("")+'</div>';
