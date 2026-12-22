/* SPDX-License-Identifier: AGPL-3.0-only */
/* Configurable notices, kept on this device. The app raises them while it is open;
 * Android can also schedule the study reminder. There is no push service. */
const notifications=(()=>{
  const PREFS_KEY="lcNotify",LIST_KEY="lcNotices",LIMIT=50,SOCIAL_EVERY=180000,REMINDER_WINDOW=2*3600000;
  const CATEGORIES={
    invite:["Convites","Convites de partida e de contato"],
    match:["Partidas","Sua vez e adversário encontrado"],
    tournament:["Torneios","Rodadas encerradas na arena"],
    study:["Estudos","Lembrete no horário que você escolher"],
    review:["Revisões","Revisões pedagógicas disponíveis"],
    update:["Atualizações","Nova versão do aplicativo"]
  };
  const TYPES={
    invite:{category:"invite",title:"Convite de partida",body:"Há um convite esperando sua resposta.",detail:"{name} convidou você para uma partida.",open:"social",account:true},
    contact:{category:"invite",title:"Solicitação de contato",body:"Há uma solicitação esperando sua resposta.",detail:"{name} quer adicionar você aos contatos.",open:"social",account:true},
    turn:{category:"match",title:"Sua vez",body:"A partida online aguarda seu lance.",open:"online",account:true},
    matched:{category:"match",title:"Partida encontrada",body:"Um adversário entrou na sala.",open:"online",account:true},
    round:{category:"tournament",title:"Rodada encerrada",body:"A próxima rodada do torneio está pronta.",open:"arena"},
    champion:{category:"tournament",title:"Torneio concluído",body:"O torneio da arena terminou.",open:"arena"},
    study:{category:"study",title:"Horário de estudo",body:"Chegou o horário que você escolheu. Estude quando puder.",open:"training"},
    review:{category:"review",title:"Revisões disponíveis",body:"Há revisões prontas para quando você quiser.",detail:"Revisões prontas: {count}.",open:"training"},
    update:{category:"update",title:"Atualização disponível",body:"Uma nova versão pode ser instalada em Configurações.",open:"config"},
    refreshed:{category:"update",title:"Nova versão carregada",body:"Reabra o aplicativo para usar a versão nova.",open:"config"}
  };
  const STUDY_TIMES=["","07:00","08:00","12:00","18:00","19:00","20:00","21:00"];
  const DEFAULTS=Object.freeze({system:false,studyAt:"",quiet:true,quietFrom:"22:00",quietTo:"08:00",details:false,
    categories:Object.freeze(Object.fromEntries(Object.keys(CATEGORIES).map(id=>[id,true])))});
  const clock=/^([01]\d|2[0-3]):[0-5]\d$/;
  let lastSocial=0,socialBusy=false,banner=null,bannerTimer=0,started=false;

  function settings() {
    const saved=readSaved(PREFS_KEY,{}),value=record(saved)?saved:{};
    return {system:value.system===true,details:value.details===true,quiet:value.quiet!==false,
      studyAt:STUDY_TIMES.includes(value.studyAt)?value.studyAt:"",
      quietFrom:clock.test(value.quietFrom)?value.quietFrom:DEFAULTS.quietFrom,
      quietTo:clock.test(value.quietTo)?value.quietTo:DEFAULTS.quietTo,
      categories:Object.fromEntries(Object.keys(CATEGORIES).map(id=>[id,value.categories?.[id]!==false]))};
  }
  function configure(patch) {
    const next={...settings(),...patch};
    try {writeSaved(PREFS_KEY,next);} catch (_) {return false;}
    scheduleReminder();
    return true;
  }
  function store() {
    const saved=readSaved(LIST_KEY,{}),value=record(saved)?saved:{};
    return {items:Array.isArray(value.items)?value.items.filter(item=>record(item)&&Object.hasOwn(TYPES,item.type)):[],
      keys:Array.isArray(value.keys)?value.keys.filter(key=>typeof key==="string"):[]};
  }
  function save(value) {
    try {writeSaved(LIST_KEY,{items:value.items.slice(0,LIMIT),keys:value.keys.slice(-200)});} catch (_) {}
    badge();
  }
  const list=()=>store().items;
  const unread=()=>list().filter(item=>!item.read).length;

  const minutes=text=>Number(text.slice(0,2))*60+Number(text.slice(3));
  function quietAt(date=new Date(),value=settings()) {
    if(!value.quiet)return false;
    const now=date.getHours()*60+date.getMinutes(),from=minutes(value.quietFrom),to=minutes(value.quietTo);
    return from===to?false:from<to?now>=from&&now<to:now>=from||now<to;
  }
  function describe(item,value=settings()) {
    const type=TYPES[item.type];
    const detailed=value.details&&type.detail&&item.params&&Object.keys(item.params).length;
    return {title:uiText(type.title),body:detailed?uiText(type.detail,item.params):uiText(type.body),open:type.open};
  }
  // Never cover a game in progress or a graded exercise.
  const busy=()=>Boolean(exam)||playerIdentity.describe().competitive;

  function notify(type,{key,params,hiddenOnly=false}={}) {
    const definition=TYPES[type],value=settings();
    if(!definition||!value.categories[definition.category])return false;
    if(hiddenOnly&&!document.hidden)return false;
    const data=store(),id=key||type+":"+Date.now();
    if(data.keys.includes(id))return false;
    const item={id,type,at:Date.now(),read:false,params:params||{}};
    data.keys.push(id);data.items.unshift(item);save(data);
    if(quietAt(new Date(),value))return true;
    if(document.hidden){if(value.system)void deliver(item,value);}
    else if(!busy())showBanner(item,value);
    return true;
  }

  function permission() {
    if(window.LanceNotify)return window.LanceNotify.permission();
    if(window.LanceFiles||!("Notification" in window))return "unsupported";
    return Notification.permission;
  }
  async function requestPermission() {
    if(window.LanceNotify){
      if(window.LanceNotify.permission()==="granted")return "granted";
      return new Promise(resolve=>{window.lanceNotifyPermission=resolve;window.LanceNotify.request();});
    }
    if(permission()==="unsupported")return "unsupported";
    return Notification.requestPermission();
  }
  async function deliver(item,value) {
    if(permission()!=="granted")return;
    const {title,body,open}=describe(item,value);
    if(window.LanceNotify){
      // Android already posts the study reminder from its own alarm; posting it here would repeat it.
      if(item.type!=="study")window.LanceNotify.post(item.type,TYPES[item.type].category,title,body);
      return;
    }
    const options={body,tag:item.type,icon:"./raw/lancemate-monogram.svg",data:{open}};
    try {
      const worker=await navigator.serviceWorker?.getRegistration();
      if(worker){await worker.showNotification(title,options);return;}
      const notice=new Notification(title,options);
      notice.onclick=()=>{window.focus();openDestination(open);};
    } catch (_) {}
  }

  function openDestination(open) {
    closeBanner();
    confirmExit(()=>{
      if(open==="social"){
        selectTab("online",{account:true});
        if(onlineRoom.session&&!onlineRoom.lan)void openSocial();
      } else if(open==="training"){selectTab("aprender");openLearn("training");}
      else selectTab(open);
    });
  }
  function closeBanner() {
    clearTimeout(bannerTimer);
    banner?.remove();banner=null;
  }
  function showBanner(item,value) {
    closeBanner();
    const {title,body,open}=describe(item,value);
    banner=document.createElement("section");
    banner.id="noticeBanner";banner.setAttribute("role","status");
    const heading=document.createElement("strong"),text=document.createElement("p"),actions=document.createElement("div");
    heading.textContent=title;text.textContent=body;actions.className="notice-actions";
    const view=document.createElement("button"),dismiss=document.createElement("button");
    view.type=dismiss.type="button";view.textContent=uiText("Abrir");dismiss.textContent=uiText("Fechar");
    view.onclick=()=>{read(item.id);openDestination(open);};
    dismiss.onclick=closeBanner;
    actions.append(view,dismiss);banner.append(heading,text,actions);
    document.body.append(banner);
    bannerTimer=setTimeout(()=>{if(!banner?.contains(document.activeElement))closeBanner();},12000);
  }

  function read(id) {
    const data=store();
    for(const item of data.items)if(!id||item.id===id)item.read=true;
    save(data);
  }
  function clear() {const data=store();data.items=[];save(data);}
  // Invites and match notices belong to the signed-in account.
  function forgetAccount() {
    const data=store(),kept=data.items.filter(item=>!TYPES[item.type].account);
    if(kept.length!==data.items.length){data.items=kept;save(data);}
    if(banner)closeBanner();
    void dismissAccountNotices();
  }
  async function dismissAccountNotices() {
    const types=Object.keys(TYPES).filter(type=>TYPES[type].account);
    if(window.LanceNotify){for(const type of types)window.LanceNotify.dismiss?.(type);return;}
    try {
      const worker=await navigator.serviceWorker?.getRegistration();
      for(const notice of await worker?.getNotifications()||[])if(types.includes(notice.tag))notice.close();
    } catch (_) {}
  }
  // A tapped system notice opens the screen it is about, also when it starts the app.
  function openTapped() {
    const type=window.LanceNotify?.takeOpen?.();
    if(type&&Object.hasOwn(TYPES,type))openDestination(TYPES[type].open);
  }
  const DESTINATIONS=["social","online","arena","training","config"];

  function badge() {
    const count=unread();
    for(const node of document.querySelectorAll("[data-notice-count]")){
      node.hidden=!count;
      node.textContent=count>9?"9+":String(count);
      node.setAttribute("aria-label",uiText(count===1?"1 aviso não lido":"{count} avisos não lidos",{count}));
    }
  }

  function renderCenter(dialog) {
    const body=dialog.querySelector(".notice-list"),items=list(),value=settings();
    body.replaceChildren();
    if(!items.length){
      const empty=document.createElement("p");empty.className="notice-empty";
      empty.textContent=uiText("Nenhum aviso por enquanto.");body.append(empty);
    }
    for(const item of items){
      const {title,body:text,open}=describe(item,value);
      const row=document.createElement("button"),heading=document.createElement("strong"),
        detail=document.createElement("span"),time=document.createElement("time");
      row.type="button";row.className="notice-item";row.dataset.read=String(item.read);
      heading.textContent=title;detail.textContent=text;
      time.dateTime=new Date(item.at).toISOString();
      time.textContent=new Date(item.at).toLocaleString(uiLanguage,{dateStyle:"short",timeStyle:"short"});
      row.append(heading,detail,time);
      row.onclick=()=>{read(item.id);dialog.close();openDestination(open);};
      body.append(row);
    }
    dialog.querySelector("#noticeReadAll").disabled=!unread();
    dialog.querySelector("#noticeClear").disabled=!items.length;
  }
  function openCenter() {
    closeBanner();
    document.getElementById("noticeCenter")?.remove();
    const dialog=document.createElement("dialog");
    dialog.id="noticeCenter";dialog.lang=uiLanguage;
    dialog.setAttribute("aria-labelledby","noticeCenterTitle");
    dialog.innerHTML='<div class="notice-head"><button type="button" id="noticeBack">'+uiText("Voltar")+'</button>'+
      '<h2 id="noticeCenterTitle">'+uiText("Notificações")+'</h2></div><div class="notice-list"></div>'+
      '<div class="notice-actions"><button type="button" id="noticeReadAll">'+uiText("Marcar como lidos")+'</button>'+
      '<button type="button" id="noticeClear">'+uiText("Limpar avisos")+'</button>'+
      '<button type="button" id="noticeAdjust">'+uiText("Ajustar notificações")+'</button></div>';
    document.body.append(dialog);
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.querySelector("#noticeBack").onclick=()=>dialog.close();
    dialog.querySelector("#noticeReadAll").onclick=()=>{read();renderCenter(dialog);};
    dialog.querySelector("#noticeClear").onclick=()=>{clear();renderCenter(dialog);dialog.querySelector("#noticeBack").focus();};
    dialog.querySelector("#noticeAdjust").onclick=()=>{
      dialog.close();selectTab("config");
      const heading=document.getElementById("settingsNotify");
      heading?.scrollIntoView({block:"start"});heading?.focus({preventScroll:true});
    };
    renderCenter(dialog);
    dialog.showModal();
  }

  function settingsMarkup() {
    const value=settings();
    const select=(id,label,options,current)=>'<label><span>'+uiText(label)+'</span><select id="'+id+'">'+
      options.map(([v,text])=>'<option value="'+v+'"'+(v===current?" selected":"")+'>'+text+'</option>').join("")+'</select></label>';
    const onOff=[["off",uiText("Desativado")],["on",uiText("Ativado")]];
    return '<div class="settings-card settings-preferences notify-settings">'+
      select("notifySystem","Avisos fora do aplicativo",onOff,value.system?"on":"off")+
      '<p id="notifyStatus" role="status"></p>'+
      '<fieldset><legend>'+uiText("O que avisar")+'</legend>'+Object.entries(CATEGORIES).map(([id,[name,hint]])=>
        '<label class="notify-category"><input type="checkbox" data-notify="'+id+'"'+(value.categories[id]?" checked":"")+'>'+
        '<span><strong>'+uiText(name)+'</strong><small>'+uiText(hint)+'</small></span></label>').join("")+'</fieldset>'+
      select("notifyStudyAt","Lembrete de estudo",STUDY_TIMES.map(time=>[time,time||uiText("Desativado")]),value.studyAt)+
      select("notifyQuiet","Horário de silêncio",onOff,value.quiet?"on":"off")+
      '<div class="notify-quiet"'+(value.quiet?"":" hidden")+'><label><span>'+uiText("Início do silêncio")+'</span><input type="time" id="notifyFrom" value="'+value.quietFrom+'"></label>'+
      '<label><span>'+uiText("Fim do silêncio")+'</span><input type="time" id="notifyTo" value="'+value.quietTo+'"></label></div>'+
      select("notifyDetails","Nomes e quantidades nos avisos",onOff,value.details?"on":"off")+
      '<p>'+uiText("Os avisos ficam neste aparelho. Eles são criados enquanto o aplicativo está aberto, sem serviço de envio remoto.")+'</p>'+
      '<div class="action-grid"><button type="button" class="settings-action" id="notifyOpen">'+uiText("Ver avisos")+'</button>'+
      '<button type="button" class="settings-action" id="notifyDefaults">'+uiText("Restaurar padrões de notificações")+'</button></div></div>';
  }
  function permissionText() {
    const state=permission(),value=settings();
    if(state==="unsupported")return "Este aparelho ou navegador não mostra avisos fora do aplicativo.";
    if(state==="denied")return "A permissão de notificações está bloqueada nas configurações do aparelho ou navegador.";
    return value.system&&state==="granted"?"Os avisos também aparecem quando o aplicativo está em segundo plano.":
      "Somente avisos dentro do aplicativo.";
  }
  function bindSettings(panel) {
    const root=panel.querySelector(".notify-settings");
    if(!root)return;
    const status=root.querySelector("#notifyStatus"),system=root.querySelector("#notifySystem");
    const refresh=()=>{
      status.textContent=uiText(permissionText());
      system.disabled=permission()==="unsupported";
    };
    refresh();
    system.onchange=async()=>{
      let on=system.value==="on";
      if(on)on=await requestPermission()==="granted";
      configure({system:on});system.value=on?"on":"off";refresh();
    };
    for(const box of root.querySelectorAll("[data-notify]"))box.onchange=()=>
      configure({categories:{...settings().categories,[box.dataset.notify]:box.checked}});
    root.querySelector("#notifyStudyAt").onchange=event=>configure({studyAt:event.target.value});
    root.querySelector("#notifyQuiet").onchange=event=>{
      configure({quiet:event.target.value==="on"});
      root.querySelector(".notify-quiet").hidden=event.target.value!=="on";
    };
    for(const [id,field] of [["notifyFrom","quietFrom"],["notifyTo","quietTo"]])
      root.querySelector("#"+id).onchange=event=>{
        if(clock.test(event.target.value))configure({[field]:event.target.value});
        else event.target.value=settings()[field];
      };
    root.querySelector("#notifyDetails").onchange=event=>configure({details:event.target.value==="on"});
    root.querySelector("#notifyOpen").onclick=openCenter;
    root.querySelector("#notifyDefaults").onclick=()=>{
      configure({...DEFAULTS,categories:{...DEFAULTS.categories}});
      const holder=document.createElement("div");holder.innerHTML=settingsMarkup();
      root.replaceWith(holder.firstElementChild);
      bindSettings(panel);
      panel.querySelector("#notifyDefaults").focus();
    };
  }

  // Next reminder time outside quiet hours.
  function nextReminder(now=new Date(),value=settings()) {
    if(!value.studyAt||!value.categories.study)return 0;
    const next=new Date(now);next.setHours(Number(value.studyAt.slice(0,2)),Number(value.studyAt.slice(3)),0,0);
    if(next<=now)next.setDate(next.getDate()+1);
    if(quietAt(next,value)){
      const end=new Date(next);end.setHours(Number(value.quietTo.slice(0,2)),Number(value.quietTo.slice(3)),0,0);
      if(end<=next)end.setDate(end.getDate()+1);
      return end.getTime();
    }
    return next.getTime();
  }
  // Minutes a late reminder is still worth showing: at most one hour and never into quiet hours.
  function reminderGrace(at,value=settings()) {
    if(!value.quiet||value.quietFrom===value.quietTo)return 60;
    const time=new Date(at);
    return Math.min(60,(minutes(value.quietFrom)-time.getHours()*60-time.getMinutes()+1440)%1440);
  }

  function scheduleReminder() {
    if(!window.LanceNotify)return;
    const value=settings(),at=value.system?nextReminder():0;
    if(at)window.LanceNotify.schedule("study",at,reminderGrace(at,value),uiText(TYPES.study.title),uiText(TYPES.study.body));
    else window.LanceNotify.cancel("study");
  }

  const day=date=>date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate();
  function checkStudy(now=new Date()) {
    const value=settings();
    if(!value.studyAt)return;
    const at=new Date(now);at.setHours(Number(value.studyAt.slice(0,2)),Number(value.studyAt.slice(3)),0,0);
    if(now>=at&&now-at<REMINDER_WINDOW)notify("study",{key:"study:"+day(now)});
  }
  function checkReviews(now=new Date()) {
    let count=0;
    try {count=duePuzzles(true).length+curriculumReviewDue().length;} catch (_) {return;}
    if(count)notify("review",{key:"review:"+day(now),params:{count}});
  }
  async function checkSocial() {
    const session=onlineRoom.session;
    if(!session||onlineRoom.lan||!navigator.onLine||socialBusy||Date.now()-lastSocial<SOCIAL_EVERY||
       !settings().categories.invite)return;
    socialBusy=true;lastSocial=Date.now();
    try {
      const data=await roomAuthorized("/functions/v1/rooms",{type:"socialState"},AbortSignal.timeout(12000),session,true);
      if(onlineRoom.session!==session)return;
      for(const invite of Array.isArray(data?.invites)?data.invites:[])
        notify("invite",{key:"invite:"+invite.code,params:{name:"@"+invite.username}});
      for(const contact of Array.isArray(data?.contacts)?data.contacts:[])
        if(contact.state==="received")notify("contact",{key:"contact:"+contact.username,params:{name:"@"+contact.username}});
    } catch (_) {
      // The next round tries again; a failed check is not an event.
    } finally {socialBusy=false;}
  }
  function check() {
    checkStudy();checkReviews();void checkSocial();
  }
  function start() {
    if(started)return;
    started=true;
    badge();check();scheduleReminder();
    setInterval(check,60000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)check();});
    navigator.serviceWorker?.addEventListener("message",event=>{
      if(event.data?.type==="lancemate-open-notice"&&DESTINATIONS.includes(event.data.open))
        openDestination(event.data.open);
    });
    window.lanceNoticeOpen=openTapped;
    openTapped();
    const opened=/^#notice=([a-z]+)$/.exec(location.hash)?.[1];
    if(DESTINATIONS.includes(opened)){history.replaceState(history.state,"",location.pathname+location.search);openDestination(opened);}
  }

  window.lanceUpdateAvailable=version=>notify("update",{key:"update:"+version});
  return Object.freeze({notify,list,unread,read,clear,settings,configure,quietAt,nextReminder,openCenter,
    settingsMarkup,bindSettings,forgetAccount,badge,start,CATEGORIES});
})();
