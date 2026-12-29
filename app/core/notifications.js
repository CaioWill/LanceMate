/* SPDX-License-Identifier: AGPL-3.0-only */
/* Configurable notices, kept on this device. The app raises them while it is open; with it closed,
 * Android follows the plan sent here (reminders and quiet hours) and, with proposal 031 on the server, asks from
 * time to time how many invitations wait. There is no push service. */
const notifications=(()=>{
  const PREFS_KEY="lcNotify",LIST_KEY="lcNotices",LIMIT=50,SOCIAL_EVERY=180000,SOCIAL_NEAR=30000,HIDDEN_EVERY=1800000,REMINDER_WINDOW=2*3600000,REVIEW_TIME="18:00",PLAN_EVERY=600000;
  const CATEGORIES={
    invite:["Convites","Convites de partida e de contato"],
    match:["Partidas","Sua vez e adversário encontrado"],
    tournament:["Torneios","Rodadas encerradas na arena"],
    follow:["Jogadores seguidos","Quando começa uma partida de quem você segue nas transmissões"],
    study:["Estudos","Lembrete no horário que você escolher"],
    review:["Revisões","Quando há algo para rever"],
    update:["Atualizações","Nova versão do aplicativo"]
  };
  // Notices that belong to the chess course; the settings of the English course do not show them.
  const CHESS=new Set(["invite","match","tournament","follow"]);
  const TYPES={
    invite:{category:"invite",title:"Convite de partida",body:"Há um convite esperando sua resposta.",detail:"{name} convidou você para uma partida.",over:["Convite de partida encerrado","Este convite não espera mais resposta.","O convite de {name} não espera mais resposta."],open:"social",account:true},
    contact:{category:"invite",title:"Solicitação de contato",body:"Há uma solicitação esperando sua resposta.",detail:"{name} quer adicionar você aos contatos.",over:["Solicitação de contato respondida","Esta solicitação não espera mais resposta.","A solicitação de {name} não espera mais resposta."],open:"social",account:true},
    turn:{category:"match",title:"Sua vez",body:"A partida online aguarda seu lance.",open:"online",account:true},
    matched:{category:"match",title:"Partida encontrada",body:"Um adversário entrou na sala.",open:"online",account:true},
    round:{category:"tournament",title:"Rodada encerrada",body:"A próxima rodada do torneio está pronta.",open:"arena"},
    champion:{category:"tournament",title:"Torneio concluído",body:"O torneio da arena terminou.",open:"arena"},
    // Tournament players are public, and the notice says nothing without the name: it does not depend on the choice about names.
    followed:{category:"follow",title:"Partida de quem você segue",body:"Um jogador que você segue está jogando agora.",headline:"Jogando agora: {name}",detail:"{about}",named:true,open:"followed"},
    study:{category:"study",title:"Horário de estudo",body:"Chegou o horário que você escolheu. Estude quando puder.",open:"study"},
    review:{category:"review",title:"Revisões disponíveis",body:"Há revisões prontas para quando você quiser.",detail:"Revisões prontas: {count}.",open:"review"},
    update:{category:"update",title:"Atualização disponível",body:"Uma nova versão pode ser instalada em Configurações.",open:"settingsAccount"},
    team:{category:"update",title:"Você entrou para a equipe do LanceMate",body:"Toque para ver a Administração. Falta só ligar o autenticador.",open:"more",account:true},
    test:{category:"study",title:"Aviso de teste",body:"Os avisos do LanceMate estão chegando neste aparelho.",open:"settingsNotify"},
    damaged:{category:"update",title:"Uma parte do que estava salvo não abriu",body:"Ela ficou guardada à parte e o app começou outra no lugar. Se você tem uma cópia de segurança, restaure em Configurações.",open:"settingsAccount"},
    refreshed:{category:"update",title:"Nova versão carregada",body:"Reabra o aplicativo para usar a versão nova.",open:"config"}
  };
  const STUDY_TIMES=["","07:00","08:00","12:00","18:00","19:00","20:00","21:00"];
  const DEFAULTS=Object.freeze({system:false,studyAt:"",quiet:true,quietFrom:"22:00",quietTo:"08:00",details:false,
    categories:Object.freeze(Object.fromEntries(Object.keys(CATEGORIES).map(id=>[id,true])))});
  const clock=/^([01]\d|2[0-3]):[0-5]\d$/;
  let lastSocial=0,lastList=0,socialBusy=false,socialAgain=false,socialFailed=false,noWaiting=false,seenWaiting="",started=false,planned="",plannedAt=0,codeBusy=false,noCode=false;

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
    schedule();void watchAccount();
    document.dispatchEvent(new Event("lance-notices"));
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
    if(item.over&&type.over)return {title:uiText(type.over[0]),body:value.details&&item.params?.name?uiText(type.over[2],item.params):uiText(type.over[1]),open:type.open};
    const detailed=(value.details||type.named)&&type.detail&&item.params&&Object.keys(item.params).length;
    return {title:detailed&&type.headline?uiText(type.headline,item.params):uiText(type.title),body:detailed?uiText(type.detail,item.params):uiText(type.body),open:type.open};
  }
  // A game, a board, a book, an exercise of either course or an open window: the notice waits for the end of it.
  // Who only watches a broadcast is not playing: another followed game may be told.
  const watching=type=>type==="followed"&&tab==="broadcast"&&Boolean(broadcast.game)&&
    !(matchOpen||onlineRoom.room||onlineRoom.queued||onlineRoom.pending||onlineRoom.simultaneous||arena.session||sharedStudy.active);
  // The room that the person left waiting is what this notice is about: it does not hold it.
  const busy=type=>Boolean(exam)||!watching(type)&&(type!=="matched"&&playerIdentity.describe().competitive||Boolean(document.body.dataset.focusView))||Boolean(document.body.dataset.entry)||
    appShell.full()||appShell.busy()||Boolean(document.querySelector("dialog[open]"));

  // Android tells about this category by itself, on its own bar.
  const androidShows=(category,value)=>Boolean(window.LanceNotify)&&value.system&&permission()==="granted"&&
    !androidState().blocked?.includes(category);
  // What can be told outside the app now: turned on, allowed, and not turned off on Android for this kind.
  const reaches=(category,value)=>value.system&&permission()==="granted"&&!(window.LanceNotify&&androidState().blocked?.includes(category));
  /* The same answer in words, for who shows the state of one kind: "on", "off" (it can be turned on), "blocked" by the system, or "unsupported". */
  function reach(category,value=settings()) {
    const state=permission();
    return state==="unsupported"?state:state==="denied"||value.system&&window.LanceNotify&&androidState().blocked?.includes(category)?"blocked":reaches(category,value)?"on":"off";
  }
  /* Asked by a touch: turns on the notices outside the app, or opens the Android screen that is in the way. */
  async function allow(category) {
    if(reach(category)==="blocked"){window.LanceNotify?.openSettings(permission()==="denied"?"app":category);return false;}
    const on=await requestPermission()==="granted";
    if(on)configure({system:true});
    return on;
  }
  // It could not be told outside: it waits for the person to come back.
  function hold(id) {const data=store(),own=data.items.find(item=>item.id===id);if(own&&!own.read){own.held=true;save(data);}}
  function outside(item,value) {
    if(reaches(TYPES[item.type].category,value))void deliver(item,value).then(told=>{if(!told&&!item.passing)hold(item.id);});
    else if(!item.passing)hold(item.id);
  }
  // passing: it is only true for a while, so it is told now or stays in the list. recordOnly: the system already told the player, so it only enters the list. hiddenOnly: it is about now (a turn, a rival found);
  // who comes back sees it on the board, so it never waits.
  function notify(type,{key,params,hiddenOnly=false,recordOnly=false,passing=hiddenOnly}={}) {
    const definition=TYPES[type],value=settings();
    if(!definition||!value.categories[definition.category])return false;
    if(hiddenOnly&&!document.hidden)return false;
    const data=store(),id=key||type+":"+Date.now();
    if(data.keys.includes(id))return false;
    const item={id,type,at:Date.now(),read:false,params:params||{},...(passing?{passing:true}:{})};
    const quiet=!recordOnly&&quietAt(new Date(),value),waitsOnAndroid=quiet&&androidShows(definition.category,value);
    // Nothing is lost inside the quiet hours: it waits for the end, here or on Android.
    const waits=!recordOnly&&!quiet&&!document.hidden&&busy(type);
    if(quiet&&!waitsOnAndroid||waits)item.held=true;
    data.keys.push(id);data.items.unshift(item);save(data);
    if(recordOnly)return true;
    // A friend calling now is shown to who has the app open, also inside the quiet hours: the banner of the app has no sound.
    if(quiet&&calling(item)&&!busy(type)){const own=store(),kept=own.items.find(other=>other.id===id);if(kept)delete kept.held;save(own);showBanner(item,value);return true;}
    if(quiet){if(waitsOnAndroid&&!passing)void deliver(item,value);return true;}
    if(document.hidden)outside(item,value);
    else if(!waits)showBanner(item,value);
    return true;
  }

  const calling=item=>["invite","matched"].includes(item.type)&&!document.hidden;
  function releaseHeld() {
    const data=store(),value=settings(),quiet=quietAt(new Date(),value),waiting=data.items.filter(item=>item.held&&!item.read&&(!quiet||calling(item)));
    if(!waiting.length)return;
    if(document.hidden){
      // What cannot be told outside keeps waiting: nobody saw it.
      const ready=waiting.filter(item=>reaches(TYPES[item.type].category,value));
      if(!ready.length)return;
      for(const item of ready)delete item.held;
      save(data);for(const item of ready)outside(item,value);
      return;
    }
    if(busy()||appNotice.on)return;
    // One at a time, the newest first, and one for each kind: the others of that kind are in the list.
    const next=waiting.find(item=>!item.passing);
    for(const item of waiting)if(item.passing||item.type===next?.type)delete item.held;
    save(data);if(next)showBanner(next,value);
  }

  function androidState() {
    try {return JSON.parse(window.LanceNotify?.state?.()||"{}");} catch (_) {return {};}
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
    if(permission()!=="granted")return false;
    const {title,body,open}=describe(item,value);
    const mark=markOf(item);
    if(window.LanceNotify){window.LanceNotify.post(mark,TYPES[item.type].category,title,body);return true;}
    const options={body,tag:mark,icon:"./raw/lancemate-monogram.svg",data:{open,mark}};
    try {
      const worker=await navigator.serviceWorker?.getRegistration();
      if(worker){await worker.showNotification(title,options);return true;}
      const notice=new Notification(title,options);
      notice.onclick=()=>{window.focus();notice.close();openMark(mark);};return true;
    } catch (_) {return false;}
  }

  /* How the system knows a notice. One of each kind, except the games of followed players: each game has its own, so one does
     not take the place of another and the touch opens that game. */
  const markOf=item=>item.type==="followed"&&/^[A-Za-z0-9]{8}$/.test(item.params?.game??"")?"followed."+item.params.game:item.type;
  const TAPPED=/^([a-z]{1,16})(?:\.([A-Za-z0-9]{8}))?$/;
  function openMark(mark) {
    const [,type]=TAPPED.exec(String(mark??""))??[];
    if(!type||!Object.hasOwn(TYPES,type))return false;
    openDestination(TYPES[type].open,list().find(item=>markOf(item)===mark)??(mark===type?undefined:null));
    return true;
  }
  async function dismiss(marks) {
    if(!marks.length)return;
    if(window.LanceNotify){for(const mark of marks)window.LanceNotify.dismiss?.(mark);return;}
    try {
      const worker=await navigator.serviceWorker?.getRegistration();
      for(const notice of await worker?.getNotifications()||[])if(marks.includes(notice.tag))notice.close();
    } catch (_) {}
  }
  // A tapped system notice only says its type: the newest one of that type is the one that was on the bar.
  function openDestination(open,item=list().find(item=>TYPES[item.type].open===open)) {
    closeBanner();
    confirmExit(()=>{
      if(open==="followed"){if(item)read(item.id);void broadcastFollow.openNotice(item?.params);}
      else if(open==="social"){
        selectTab("online",{account:true});
        if(onlineRoom.session&&!onlineRoom.lan)void openSocial();
      } else if(open==="study"||open==="review"){
        // The app has one reminder for both courses: it opens the course in use, or the one that has the reviews.
        let english=appShell.course()==="english";
        if(open==="review")try {
          const now=Date.now(),waits=[chessDueTimes(),englishDueTimes()].map(list=>list.some(due=>due<=now));
          if(waits[0]!==waits[1])english=waits[1];
        } catch (_) {}
        if(english)openShellDestination("english",open==="review"?"tutor":"aprender");else openDestination("training");
      } else if(open==="training"){selectTab("aprender");openLearn("training");}
      else if(open.startsWith("settings"))settingsPages.open(open);
      else selectTab(open);
    });
  }
  const closeBanner=()=>appNotice.drop(notice=>notice.item);
  const ICONS={team:"person",invite:"person",contact:"person",turn:"play",matched:"play",round:"cup",champion:"cup",followed:"play",study:"clock",review:"review",update:"down",damaged:"alert",refreshed:"check"};
  function showBanner(item,value,stay=false) {
    const {title,body,open}=describe(item,value);
    appNotice.show({id:"noticeBanner",item,title,body,icon:ICONS[item.type],stay,act(){read(item.id);openDestination(open,item);},waited(){
      const data=store(),own=data.items.find(other=>other.id===item.id);
      if(own&&!own.read){own.held=true;save(data);}
    }});
  }
  // The course calls this as an exercise opens, so the notice is never over it.
  const giveWay=()=>appNotice.giveWay();

  function read(id) {
    const data=store();
    const marks=[];
    for(const item of data.items)if((!id||item.id===id)&&!item.read){item.read=true;marks.push(markOf(item));}
    save(data);void dismiss(marks);
  }
  // What a notice told is over: it stays in the list as read, and leaves the screen and the bar.
  function gone(type,matches) {
    const data=store(),newest=data.items.find(item=>item.type===type),marks=[];let changed=false;
    for(const item of data.items)if(item.type===type&&!item.read&&matches(item.params)){item.read=true;delete item.held;changed=true;if(item===newest||markOf(item)!==type)marks.push(markOf(item));}
    if(changed){save(data);void dismiss(marks);}
    appNotice.drop(notice=>notice.item?.type===type&&matches(notice.item.params));
  }
  /* The invitations and requests that the server still has. What is not there any more was answered, cancelled or ended: it stops
     counting and stays in the list in the past. The same person can ask again, so that key is free. */
  function settle(type,still) {
    const data=store(),marks=[];let changed=false;
    for(const item of data.items)if(item.type===type&&!item.over&&!still(item.params??{})){
      item.over=true;delete item.held;changed=true;if(!item.read){item.read=true;marks.push(markOf(item));}
      if(type==="contact")data.keys=data.keys.filter(key=>key!==item.id);
    }
    if(!changed)return;
    save(data);if(!data.items.some(item=>item.type===type&&!item.over&&!item.read))void dismiss(marks);
    appNotice.drop(notice=>notice.item?.type===type&&!still(notice.item.params??{}));
  }
  // The person answered this one here.
  const answered=code=>settle("invite",params=>params.code!==code);
  // The answer of the server, whoever asked: the check here, the window of friends or the room of games.
  function fromServer(data) {
    if(!data)return;
    const invites=Array.isArray(data.invites)?data.invites:null,contacts=Array.isArray(data.contacts)?data.contacts.filter(contact=>contact.state==="received"):null;
    if(invites){
      settle("invite",params=>invites.some(invite=>params.code?invite.code===params.code:"@"+invite.username===params.name));
      for(const invite of invites)notify("invite",{key:"invite:"+invite.code,params:{name:"@"+invite.username,code:invite.code}});
    }
    if(contacts){
      settle("contact",params=>contacts.some(contact=>"@"+contact.username===params.name));
      for(const contact of contacts)notify("contact",{key:"contact:"+contact.username,params:{name:"@"+contact.username}});
    }
  }
  function clear() {const data=store();data.items=[];save(data);}
  // Invites and match notices belong to the signed-in account.
  function forgetAccount() {
    const data=store(),kept=data.items.filter(item=>!TYPES[item.type].account);
    if(kept.length!==data.items.length){data.items=kept;save(data);}
    appNotice.drop(notice=>notice.item&&TYPES[notice.item.type].account);
    void dismissAccountNotices();homeWidgets.team("");
    forgetCode(window.LanceNotify?.accountForget?.());
  }
  // The phone already forgot it; without a network the server drops it later by itself.
  function forgetCode(code) {
    if(code)void roomFetch("/rest/v1/rpc/lance_notice_forget",{code},AbortSignal.timeout(8000)).catch(()=>{});
  }
  /* Invitations with the app closed. The phone gets a code that only reads quantities, because renewing the
     account's own access in the background could sign the player out. A server without it answers 404. */
  async function watchAccount() {
    const bridge=window.LanceNotify,session=onlineRoom.session,value=settings();
    if(!bridge?.accountNotices||onlineRoom.lan)return;
    if(!session?.userId||noCode||!value.system||!value.categories.invite||permission()!=="granted"){bridge.accountNotices("");return;}
    const words=type=>{const {title,body}=describe({type},value);return [title,body];};
    if(bridge.accountNotices(JSON.stringify({user:session.userId,invite:words("invite"),contact:words("contact")}))!=="code"||codeBusy||!navigator.onLine)return;
    codeBusy=true;
    try {
      const code=await roomAuthorized("/rest/v1/rpc/lance_notice_code",{},AbortSignal.timeout(12000),session);
      if(typeof code==="string"&&/^[a-f0-9]{64}$/.test(code))bridge.accountCode(session.userId,code);
    } catch (error) {if(error.status===404){noCode=true;bridge.accountNotices("");}}
    finally {codeBusy=false;}
  }
  async function dismissAccountNotices() {
    await dismiss(Object.keys(TYPES).filter(type=>TYPES[type].account));
  }
  // A tapped system notice opens the screen it is about, also when it starts the app.
  function openTapped() {
    const type=window.LanceNotify?.takeOpen?.();
    if(type&&!openMark(type))homeWidgets.go(type);
  }
  const DESTINATIONS=["social","online","arena","training","config","settingsAccount","settingsNotify","study","review","followed"];

  function badge() {
    const count=unread(),asked=settings().categories.invite,calls=type=>asked?list().filter(item=>item.type===type&&!item.over).length:0,invites=calls("invite"),contacts=calls("contact"),english=appShell.course()==="english";
    // Who calls is seen from any page: a game on Jogar, a friend on Mais. The English course has no Jogar, so there both are on Mais.
    for(const [node,total] of [[document.querySelector('[data-social-count="invite"]'),english?0:invites],[document.querySelector('[data-social-count="contact"]'),contacts+(english?invites:0)]]){
      if(!node)continue;
      node.hidden=!total;node.textContent=total>9?"9+":total?String(total):"";node.setAttribute("aria-label",uiText(total===1?"1 esperando resposta":"{count} esperando resposta",{count:total}));
    }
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
      row.onclick=()=>{read(item.id);dialog.close();openDestination(open,item);};
      body.append(row);
    }
    // What cannot be done now is not shown.
    dialog.querySelector("#noticeReadAll").hidden=!unread();
    dialog.querySelector(".notice-actions").hidden=!items.length;
    dialog.querySelector("#noticeAdjust small").textContent=uiText("Avisos fora do aplicativo")+": "+uiText(value.system?"Ativado":"Desativado");
  }
  function openCenter() {
    closeBanner();
    document.getElementById("noticeCenter")?.remove();
    const dialog=document.createElement("dialog");
    dialog.id="noticeCenter";dialog.lang=uiLanguage;
    dialog.setAttribute("aria-labelledby","noticeCenterTitle");
    dialog.innerHTML='<div class="notice-head"><button type="button" id="noticeBack">'+uiText("Voltar")+'</button>'+
      '<h2 id="noticeCenterTitle">'+uiText("Notificações")+'</h2></div>'+
      '<button type="button" id="noticeAdjust"><span class="taskicon">'+learnIcon("bell")+'</span><span><strong>'+uiText("Ajustar notificações")+'</strong><small></small></span>'+learnIcon("chevron",true)+'</button>'+
      '<div class="notice-list"></div>'+
      '<div class="notice-actions"><button type="button" id="noticeReadAll">'+uiText("Marcar como lidos")+'</button>'+
      '<button type="button" id="noticeClear">'+uiText("Limpar avisos")+'</button></div>';
    windowBack(dialog.querySelector("#noticeBack"));
    document.body.append(dialog);
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.querySelector("#noticeBack").onclick=()=>dialog.close();
    dialog.querySelector("#noticeReadAll").onclick=()=>{read();renderCenter(dialog);dialog.querySelector("#noticeBack").focus();};
    dialog.querySelector("#noticeClear").onclick=()=>{clear();renderCenter(dialog);dialog.querySelector("#noticeBack").focus();};
    dialog.querySelector("#noticeAdjust").onclick=()=>{
      dialog.close();settingsPages.open("settingsNotify");
    };
    renderCenter(dialog);
    dialog.showModal();
  }

  const appShellNotice=()=>appShell.course()==="english";
  function settingsMarkup() {
    const value=settings();
    const select=(id,label,options,current)=>'<label><span>'+uiText(label)+'</span><select id="'+id+'">'+
      options.map(([v,text])=>'<option value="'+v+'"'+(v===current?" selected":"")+'>'+text+'</option>').join("")+'</select></label>';
    const toggle=(id,label,on)=>'<label class="switch-row"><span>'+uiText(label)+'</span><input type="checkbox" role="switch" id="'+id+'"'+(on?" checked":"")+'></label>';
    return '<div class="settings-card settings-preferences notify-settings">'+
      toggle("notifySystem","Avisos fora do aplicativo",value.system)+
      '<p id="notifyStatus" role="status"></p><button type="button" class="settings-action" id="notifyFix" hidden></button>'+
      '<fieldset><legend>'+uiText("O que avisar")+'</legend>'+Object.entries(CATEGORIES).map(([id,[name,hint]])=>
        '<label class="notify-category"'+(CHESS.has(id)?' data-only="chess"':"")+'><input type="checkbox" data-notify="'+id+'"'+(value.categories[id]?" checked":"")+'>'+
        '<span><strong>'+uiText(name)+'</strong><small>'+uiText(hint)+'</small></span></label>').join("")+'</fieldset>'+
      select("notifyStudyAt","Lembrete de estudo",STUDY_TIMES.map(time=>[time,time||uiText("Desativado")]),value.studyAt)+
      toggle("notifyQuiet","Horário de silêncio",value.quiet)+
      '<div class="notify-quiet"'+(value.quiet?"":" hidden")+'><label><span>'+uiText("Início do silêncio")+'</span><input type="time" id="notifyFrom" value="'+value.quietFrom+'"></label>'+
      '<label><span>'+uiText("Fim do silêncio")+'</span><input type="time" id="notifyTo" value="'+value.quietTo+'"></label></div>'+
      toggle("notifyDetails","Nomes e quantidades nos avisos",value.details)+
      '<p>'+uiText(window.LanceNotify?!appShellNotice()&&window.LanceNotify?.accountWatching?.()?"Com o aplicativo fechado chegam o lembrete de estudo, as revisões, o aviso de versão nova, os convites e os pedidos de contato. Convites podem demorar de 15 minutos a mais de uma hora. Sua vez de jogar só avisa com ele aberto.":appShellNotice()?"Com o aplicativo fechado chegam o lembrete de estudo, as revisões e o aviso de versão nova.":"Com o aplicativo fechado chegam o lembrete de estudo, as revisões e o aviso de versão nova. Convites, contatos e partidas online só avisam com ele aberto.":
        "Os avisos aparecem enquanto o aplicativo está aberto, também em segundo plano.")+'</p>'+
      '<div class="action-grid"><button type="button" class="settings-action" id="notifyTest">'+uiText("Testar aviso")+'</button>'+
      '<button type="button" class="settings-action" id="notifyOpen">'+uiText("Ver avisos")+'</button>'+
      '<button type="button" class="settings-action" id="notifyDefaults">'+uiText("Restaurar padrões de notificações")+'</button></div><p id="notifyTestStatus" role="status"></p></div>';
  }
  // The first thing that keeps a notice from arriving, in plain words, and the Android screen that solves it.
  function obstacle() {
    const state=permission(),value=settings(),android=androidState();
    if(state==="unsupported")return ["Este aparelho ou navegador não mostra avisos fora do aplicativo."];
    if(state==="denied")return window.LanceNotify?["O Android está bloqueando os avisos do LanceMate.",{},"app"]:
      ["O navegador está bloqueando os avisos. Libere nas configurações dele."];
    if(!value.system)return ["Avisos fora do aplicativo está desativado. Ative acima para receber na barra do aparelho."];
    if(state!=="granted")return ["Falta permitir os avisos neste aparelho.",{},"request"];
    const off=Object.keys(CATEGORIES).find(id=>value.categories[id]&&android.blocked?.includes(id));
    if(off)return ["A categoria {name} está desligada no Android.",{name:uiText(CATEGORIES[off][0])},off];
    if(android.restricted)return ["O Android está impedindo o LanceMate de funcionar em segundo plano. O lembrete pode não chegar.",{},"restricted"];
    if(android.dnd)return ["O Não perturbe está ligado. O aviso chega à barra, mas pode ficar sem som e sem aparecer na tela.",{},"dnd"];
    return [window.LanceNotify?"Tudo certo: os avisos chegam à barra do aparelho.":"Os avisos também aparecem quando o aplicativo está em segundo plano."];
  }
  function bindSettings(panel) {
    const root=panel.querySelector(".notify-settings");
    if(!root)return;
    const status=root.querySelector("#notifyStatus"),system=root.querySelector("#notifySystem"),fix=root.querySelector("#notifyFix"),
      test=root.querySelector("#notifyTest");
    const refresh=()=>{
      const [text,params,action]=obstacle();
      status.textContent=uiText(text,params);
      system.disabled=test.disabled=permission()==="unsupported";
      fix.hidden=!action;
      fix.textContent=uiText(action==="request"?"Permitir avisos":"Abrir configuração do Android");
      fix.onclick=async()=>{
        if(action==="request"){await requestPermission();refresh();}
        else window.LanceNotify.openSettings(action);
      };
    };
    refresh();
    // Back from the Android settings, the answer may be another one.
    const returned=()=>{if(!root.isConnected)document.removeEventListener("visibilitychange",returned);else if(!document.hidden)refresh();};
    document.addEventListener("visibilitychange",returned);
    test.onclick=async()=>{
      if(await requestPermission()!=="granted"){refresh();return;}
      const {title,body}=describe({type:"test"});
      if(window.LanceNotify)window.LanceNotify.test(title,body);
      else setTimeout(()=>void deliver({type:"test"},settings()),5000);
      root.querySelector("#notifyTestStatus").textContent=uiText("O aviso chega em 5 segundos. Saia do aplicativo agora para vê-lo na barra.");
    };
    system.onchange=async()=>{
      let on=system.checked;
      if(on)on=await requestPermission()==="granted";
      configure({system:on});system.checked=on;refresh();
    };
    for(const box of root.querySelectorAll("[data-notify]"))box.onchange=()=>
      configure({categories:{...settings().categories,[box.dataset.notify]:box.checked}});
    root.querySelector("#notifyStudyAt").onchange=event=>configure({studyAt:event.target.value});
    root.querySelector("#notifyQuiet").onchange=event=>{
      configure({quiet:event.target.checked});
      root.querySelector(".notify-quiet").hidden=!event.target.checked;
    };
    for(const [id,field] of [["notifyFrom","quietFrom"],["notifyTo","quietTo"]])
      root.querySelector("#"+id).onchange=event=>{
        if(clock.test(event.target.value))configure({[field]:event.target.value});
        else event.target.value=settings()[field];
      };
    root.querySelector("#notifyDetails").onchange=event=>configure({details:event.target.checked});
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
  const day=date=>date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate();
  const reviewKey=date=>"review:"+day(date);
  const reviewDueTimes=()=>[...chessDueTimes(),...englishDueTimes()];
  const chessDueTimes=()=>[...[...puzzleResultList(puzzleProgress())].map(([,result])=>result.due).filter(due=>Number.isSafeInteger(due)&&due>0),
    ...curriculumReviewDue(Infinity).map(item=>item.due),...guideDueList(Infinity).map(item=>item.due)];
  // With the app closed, reviews are told at most once a day, at the chosen study time.
  function nextReview(now=new Date(),value=settings()) {
    if(!value.categories.review)return null;
    let due;
    try {due=reviewDueTimes();} catch (_) {return null;}
    if(!due.length)return null;
    const first=due.reduce((a,b)=>Math.min(a,b),Infinity),time=value.studyAt||REVIEW_TIME,at=new Date(Math.max(first,now.getTime()+1));
    at.setHours(Number(time.slice(0,2)),Number(time.slice(3)),0,0);
    while(at<=now||at<first||store().keys.includes(reviewKey(at)))at.setDate(at.getDate()+1);
    return {at:at.getTime(),params:{count:due.filter(time=>time<=at.getTime()).length}};
  }
  // What Android shows by itself. Another part of the app can add its own with addReminder().
  const REMINDERS={
    study:(now,value)=>{const at=nextReminder(now,value);return at?{at,daily:true}:null;},
    review:nextReview
  };
  /* next(now,settings) answers {at,daily,params} or null. Reminders of the study category that fall at the
     same time become one notice. */
  function addReminder(id,{category="study",title,body,detail,open,next}) {
    TYPES[id]={category,title,body,detail,open};REMINDERS[id]=next;
    if(!DESTINATIONS.includes(open))DESTINATIONS.push(open);
    schedule();
  }
  function schedule() {
    if(!window.LanceNotify?.plan)return;
    const value=settings(),now=new Date(),reminders=[];
    plannedAt=now.getTime();
    if(value.system)for(const [id,next] of Object.entries(REMINDERS)){
      if(!value.categories[TYPES[id].category])continue;
      const item=next(now,value);
      if(!item)continue;
      const {title,body}=describe({type:id,params:item.params},value);
      reminders.push({id,category:TYPES[id].category,at:item.at,daily:Boolean(item.daily),grace:item.daily?180:720,title,body});
    }
    const plan=JSON.stringify({quiet:value.quiet?[minutes(value.quietFrom),minutes(value.quietTo)]:null,
      update:value.system&&value.categories.update,reminders});
    if(plan===planned)return;
    planned=plan;window.LanceNotify.plan(plan);
  }

  function checkStudy(now=new Date()) {
    const value=settings();
    if(!value.studyAt)return;
    const at=new Date(now);at.setHours(Number(value.studyAt.slice(0,2)),Number(value.studyAt.slice(3)),0,0);
    if(now>=at&&now-at<REMINDER_WINDOW)
      notify("study",{key:"study:"+day(now),recordOnly:androidShows("study",value)});
  }
  // Who has just studied knows it: the notice is for who comes back.
  const studying=now=>Object.values(studyDays.own()?.days??{}).some(entry=>entry[2]&&Math.abs(now/60000-entry[2])<30);
  function checkReviews(now=new Date()) {
    if(studying(now.getTime()))return;
    let count=0;
    try {count=duePuzzles(true).length+curriculumReviewDue().length+guideDueList().length+englishDueTimes().filter(due=>due<=now.getTime()).length;} catch (_) {return;}
    const told=window.LanceNotify?.shown?.("review");
    if(count)notify("review",{key:reviewKey(now),params:{count},recordOnly:Boolean(told)&&day(new Date(told))===day(now)});
  }
  // Whole numbers and marks, from proposal 050; anything else is as if the server did not have it.
  const waitingMark=(answer,user)=>record(answer)&&[answer.invites,answer.contacts].every(count=>Number.isSafeInteger(count)&&count>=0)?
    [user,answer.invites,answer.invite_mark,answer.contacts,answer.contact_mark].join(" "):"";
  /* The list of invitations is a call of the server function, and the month has a limited number of them. So the database is asked first,
     which does not count there, and the list comes only when something is new. A page out of sight, with nowhere to tell, does not ask. */
  async function checkSocial() {
    const session=onlineRoom.session,value=settings();
    // With the line open nothing has to be asked; without it, the question that costs nothing is made more often to who is looking.
    const every=!socialFailed&&socialWatch.ready||noWaiting||document.hidden?SOCIAL_EVERY:SOCIAL_NEAR;
    if(!session||onlineRoom.lan||!navigator.onLine||socialBusy||Date.now()-lastSocial<every||
       !value.categories.invite||document.hidden&&!value.system)return;
    socialBusy=true;socialFailed=false;lastSocial=Date.now();
    try {
      let mark="";
      if(!noWaiting)try {
        const waiting=await roomAuthorized("/rest/v1/rpc/lance_waiting",{},AbortSignal.timeout(12000),session);
        if(onlineRoom.session!==session)return;
        mark=waitingMark(waiting,session.userId);
        if(mark&&!waiting.invites&&!waiting.contacts)for(const kind of ["invite","contact"])window.LanceNotify?.accountKnown?.(kind,0);
        if(mark&&!waiting.invites)fromServer({invites:[]});
        if(mark&&!waiting.contacts)fromServer({contacts:[]});
        if(mark&&(mark===seenWaiting||!waiting.invites&&!waiting.contacts)){seenWaiting=mark;return;}
      } catch (error) {if(error.status!==404)throw error;noWaiting=true;}
      if(!mark&&document.hidden&&Date.now()-lastList<HIDDEN_EVERY)return;
      lastList=Date.now();
      const data=await roomAuthorized("/functions/v1/rooms",{type:"socialState"},AbortSignal.timeout(12000),session,true);
      if(onlineRoom.session!==session)return;
      fromServer(data);
      window.LanceNotify?.accountKnown?.("invite",data?.invites?.length||0);
      window.LanceNotify?.accountKnown?.("contact",(data?.contacts||[]).filter(contact=>contact.state==="received").length);
      seenWaiting=mark;
    } catch (_) {
      socialFailed=true; // The next round tries again, in half a minute; a failed check is not an event.
    } finally {socialBusy=false;if(socialAgain){socialAgain=false;void social({now:true});}}
  }
  /* Something changed on the server, or may have changed while the line was down (now). Coming back to the app asks at most every ten seconds. */
  function social({now=false}={}) {
    if(!now&&Date.now()-lastSocial<10000)return;
    if(socialBusy){socialAgain=true;return;}
    lastSocial=0;return checkSocial();
  }
  const arrived=()=>setTimeout(()=>{if(started&&onlineRoom.session){socialWatch.keep();void checkSocial();}},1500);
  function check() {
    releaseHeld();checkStudy();checkReviews();socialWatch.keep();void checkSocial();void watchAccount();
    if(Date.now()-plannedAt>=PLAN_EVERY)schedule();
  }
  function start() {
    if(started)return;
    started=true;appNotice.waitWhile(notice=>busy(notice?.item?.type));
    // The account that was here ended while the app was closed.
    if(!onlineRoom.session){forgetCode(window.LanceNotify?.accountForget?.());homeWidgets.team("");}
    badge();check();schedule();
    if(damagedSaved.length){
      const data=store(),item={id:"damaged:"+Date.now(),type:"damaged",at:Date.now(),read:false,params:{}};
      data.items.unshift(item);if(busy())item.held=true;save(data);
      // It is about the person's own work: it stays until it is answered.
      if(!item.held)showBanner(item,settings(),true);
    }
    setInterval(check,60000);
    // What waited for the end of an activity comes soon after it.
    setInterval(()=>{if(document.hidden)return;if(!appNotice.on)releaseHeld();socialWatch.keep();void checkSocial();void roomAway();},5000);
    addEventListener("online",()=>{socialWatch.keep({fresh:true});void social({now:true});});addEventListener("offline",()=>socialWatch.keep());
    document.addEventListener("visibilitychange",()=>{if(document.hidden){schedule();socialWatch.keep();}else {check();void social();}});
    navigator.serviceWorker?.addEventListener("message",event=>{
      if(event.data?.type!=="lancemate-open-notice")return;
      if(!openMark(event.data.mark)&&DESTINATIONS.includes(event.data.open))openDestination(event.data.open);
    });
    window.lanceNoticeOpen=openTapped;
    openTapped();
    const [,opened,mark]=/^#notice=([a-z]+)(?:&mark=([A-Za-z0-9.]+))?$/i.exec(location.hash)??[];
    if(DESTINATIONS.includes(opened)){history.replaceState(history.state,"",location.pathname+location.search);if(!openMark(mark))openDestination(opened);}
  }

  window.lanceUpdateAvailable=version=>notify("update",{key:"update:"+version});
  return Object.freeze({notify,giveWay,list,unread,read,gone,clear,settings,configure,reach,reaches:category=>reaches(category,settings()),allow,quietAt,nextReminder,nextReview,addReminder,openCenter,
    settingsMarkup,bindSettings,forgetAccount,badge,start,social,arrived,seen:fromServer,answered,CATEGORIES});
})();
