/* SPDX-License-Identifier: AGPL-3.0-only */
Object.assign(UI_MESSAGES,{
  "Política de Privacidade":["Privacy Policy","Política de Privacidad"],
  "Amigos":["Friends","Amigos"],"Adicionar amigo":["Add a friend","Añadir amigo"],"Pedidos e convites":["Requests and invitations","Solicitudes e invitaciones"],"Meus amigos":["My friends","Mis amigos"],
  "Crie seu nome de jogador":["Create your player name","Crea tu nombre de jugador"],"É por ele que os amigos encontram você.":["It is how your friends find you.","Es como tus amigos te encuentran."],
  "1 convite de partida":["1 game invitation","1 invitación a jugar"],"{count} convites de partida":["{count} game invitations","{count} invitaciones a jugar"],
  "Mais opções para {name}":["More options for {name}","Más opciones para {name}"],
  "Editar perfil":["Edit profile","Editar perfil"],
  "Nenhum amigo ainda. Procure pelo nome de jogador.":["No friends yet. Search by player name.","Aún no tienes amigos. Busca por nombre de jugador."],
  "Quem pode encontrar você fica em Privacidade da conta.":["Who can find you is set in Account privacy.","Quién puede encontrarte se elige en Privacidad de la cuenta."],
  "Convidar um amigo":["Invite a friend","Invitar a un amigo"],"Quem você quer convidar?":["Who do you want to invite?","¿A quién quieres invitar?"],
  "Criar sala e mandar o código":["Create a room and send the code","Crear una sala y enviar el código"],
  "Para convidar pelo nome, crie primeiro o seu nome de jogador.":["To invite by name, create your player name first.","Para invitar por nombre, crea primero tu nombre de jugador."],
  "Você tem pedido de amizade para responder. Depois de aceitar, convide por aqui.":["You have a friend request to answer. After accepting it, invite from here.","Tienes una solicitud de amistad por responder. Después de aceptarla, invita desde aquí."],
  "Você ainda não tem amigos aqui. Procure pelo nome de jogador ou mande o código de uma sala.":["You have no friends here yet. Search by player name or send the code of a room.","Aún no tienes amigos aquí. Busca por nombre de jugador o envía el código de una sala."],
  "Abrir Amigos":["Open Friends","Abrir Amigos"],
  "Você tem uma partida em andamento":["You have a game in progress","Tienes una partida en curso"],"Termine essa partida e convide de novo.":["Finish that game and invite again.","Termina esa partida e invita de nuevo."],
  "Quem pode encontrar você":["Who can find you","Quién puede encontrarte"],
  "Desligado, seus amigos continuam com você e ninguém novo encontra o seu nome.":["When off, your friends stay with you and nobody new finds your name.","Desactivado, tus amigos siguen contigo y nadie nuevo encuentra tu nombre."],
  "Você ainda não tem nome de jogador, então ninguém encontra você.":["You have no player name yet, so nobody finds you.","Aún no tienes nombre de jugador, así que nadie te encuentra."],
  "Seus dados":["Your data","Tus datos"],"Suas partidas e estudos ficam no aparelho e, com a sincronização ligada, na sua conta.":["Your games and studies stay on the device and, with sync on, in your account.","Tus partidas y estudios quedan en el dispositivo y, con la sincronización activada, en tu cuenta."],
  "Excluir conta":["Delete account","Eliminar cuenta"],"Apaga o perfil, os amigos, os ratings e a cópia na conta. Pede confirmação antes.":["Deletes the profile, the friends, the ratings and the copy in the account. Asks for confirmation first.","Elimina el perfil, los amigos, los ratings y la copia en la cuenta. Pide confirmación antes."]
});
const SOCIAL_ICONS={knight:"♞",rook:"♜",bishop:"♝",pawn:"♟"};
const socialAvatar=name=>Object.hasOwnProperty.call(SOCIAL_ICONS,name)?SOCIAL_ICONS[name]:"♞";
let socialDialog=null;
let socialInbox=null;
let socialTimer=0;
const socialWork=new WeakMap();

/* The badge the server gives to who is in the team or gives every month. An unknown one shows nothing. */
const SOCIAL_BADGES={owner:"Proprietário",team:"Equipe",contributor:"Colaborador",sponsor:"Patrocinador"};
function socialBadge(badge) {
  if (!Object.hasOwn(SOCIAL_BADGES,badge??"")) return "";
  const mark=document.createElement("span");mark.className="player-badge";mark.textContent=uiText(SOCIAL_BADGES[badge]);return mark;
}

function closeSocialDialog() {
  if (!socialDialog?.open) return;
  socialDialog.replaced=true;socialDialog.close(); // the app took it away: nothing comes after it
}

function openSocialDialog(title) {
  closeSocialDialog();
  const modal=document.createElement("dialog");
  modal.className="settings-card social-dialog";
  modal.lang=uiLanguage;
  title=uiText(title);
  modal.setAttribute("aria-label",title);
  modal.innerHTML='<header><button type="button" data-social-close></button><h2>'+escapeHTML(title)+'</h2></header><div class="social-content"></div>'+
    '<p class="social-status" role="status"></p>';
  windowBack(modal.querySelector("[data-social-close]")).onclick=()=>modal.close();
  document.body.append(modal);
  socialDialog=modal;
  modal.addEventListener("close",()=>{
    modal.remove();
    if (socialDialog===modal) socialDialog=null;
  },{once:true});
  modal.showModal();
  return modal;
}

async function socialSend(action,modal,suffix="",onError=null) {
  if (!onlineRoom.session||!modal.open) return null;
  const previous=socialWork.get(modal);
  if (previous&&!previous.silent) return null;
  previous?.controller.abort();
  const status=modal.querySelector(".social-status");
  const session=onlineRoom.session;
  const controller=new AbortController();
  const task={controller,silent:false};
  socialWork.set(modal,task);
  if (action.type==="socialState"&&roomRealtime?.topic==="realtime:lance-social") roomRealtime.dirty=false;
  const timeout=setTimeout(()=>controller.abort(),12000);
  const onClose=()=>controller.abort();
  modal.addEventListener("close",onClose,{once:true});
  const controls=[...modal.querySelectorAll("button:not([data-social-close])")].filter(button=>!button.disabled);
  controls.forEach(button=>button.disabled=true);
  status.textContent=uiText("Consultando…");
  status.removeAttribute("data-wrong");
  try {
    const data=await roomAuthorized("/functions/v1/rooms"+suffix,action,controller.signal,session,true);
    if (!modal.open||onlineRoom.session!==session) return null;
    status.textContent="";
    return data;
  } catch (error) {
    if (modal.open&&onlineRoom.session===session) {
      status.textContent=uiText(error.name==="AbortError"?"A consulta demorou demais.":error instanceof TypeError?"Conexão interrompida.":errorKey(error));
      status.setAttribute("data-wrong","");
      status.scrollIntoView({block:"nearest"});
      onError?.(error);
    }
    return null;
  } finally {
    clearTimeout(timeout);
    modal.removeEventListener("close",onClose);
    controls.forEach(button=>button.disabled=false);
    if (socialWork.get(modal)===task) socialWork.delete(modal);
    if (modal===socialInbox) socialSchedule();
  }
}

// What fills a window for the first time: when it does not come, the window offers to try again.
async function socialLoad(action,modal,again,suffix="") {
  const data=await socialSend(action,modal,suffix);
  if (!data) socialAgain(modal,again);
  return data;
}

function socialAgain(modal,again) {
  const body=modal.querySelector(".social-content");
  if (!modal.open||!onlineRoom.session||body.children.length) return;
  const button=socialControl("Tentar de novo",()=>{button.remove();void again();});
  button.className="social-again";body.append(button);
}

/* What comes after a window that the person closed: not when another window took its place or the screen changed. */
function socialAfter(modal,next) {
  modal.addEventListener("close",()=>{if (!modal.replaced&&onlineRoom.session&&!onlineRoom.lan) next();},{once:true});
}
/* A game with someone starts on the screen of the game, wherever the invitation was sent or accepted. */
async function socialPlay(action,name="") {
  closeSocialDialog();
  const away=tab!=="online"||onlineRoom.accountView;
  if (away) selectTab("online",{newMatch:true});
  // The game in progress has just opened: its clock runs, so the invitation waits.
  if (away&&roomWaits()) {appNotice.show({title:uiText("Você tem uma partida em andamento"),body:uiText("Termine essa partida e convide de novo.")});return;}
  const sent=await roomSend(action);
  if (sent&&name&&onlineRoom.room) {onlineRoom.invited={code:onlineRoom.room.code,name,until:Date.now()+864e5};roomRender();}
  else if (!sent) $("#roomStatus")?.scrollIntoView({block:"nearest"});
}

/* Friends: who to add, what waits for an answer and who is already there. The own name and picture have their window. */
async function openSocial(after=null) {
  const modal=openSocialDialog("Amigos");
  modal.classList.add("social-b32");
  socialInbox=modal;
  modal.addEventListener("close",()=>{
    if (socialInbox!==modal) return;
    socialInbox=null;
    clearTimeout(socialTimer);
    socialWork.get(modal)?.controller.abort();
    if (roomRealtime?.topic==="realtime:lance-social") roomRealtimeClose();
  },{once:true});
  if (typeof after==="function") socialAfter(modal,after);
  await refreshSocial(modal);
  return modal;
}

function socialSchedule() {
  clearTimeout(socialTimer);
  const modal=socialInbox;
  if (!modal?.open||!onlineRoom.session) return;
  roomRealtimeUpdate();
  if (socialWork.has(modal)) return;
  const realtime=roomRealtime?.topic==="realtime:lance-social"?roomRealtime:null;
  const delay=realtime?.dirty?200:realtime?.ready||socialWatch.ready?30000:15000;
  socialTimer=setTimeout(()=>refreshSocial(modal,true),delay);
}

async function refreshSocial(modal,silent=false) {
  if (!silent) {
    const data=await socialLoad({type:"socialState"},modal,()=>refreshSocial(modal));
    if (data) renderSocial(modal,data,false);
    return;
  }
  if (!modal.open||!onlineRoom.session||socialWork.has(modal)) return;
  const controller=new AbortController();
  const task={controller,silent:true};
  socialWork.set(modal,task);
  if (roomRealtime?.topic==="realtime:lance-social") roomRealtime.dirty=false;
  const timeout=setTimeout(()=>controller.abort(),12000);
  try {
    const data=await roomAuthorized("/functions/v1/rooms",{type:"socialState"},controller.signal,onlineRoom.session,true);
    if (modal.open&&socialWork.get(modal)===task) renderSocial(modal,data,true);
  } catch (_) {
    // A background refresh leaves the current inbox and its drafts visible.
  } finally {
    clearTimeout(timeout);
    if (socialWork.get(modal)===task) socialWork.delete(modal);
    if (modal===socialInbox) socialSchedule();
  }
}

function socialControl(label,handler) {
  const button=document.createElement("button");
  button.type="button";
  button.textContent=uiText(label);
  button.onclick=handler;
  return button;
}

const socialList=value=>Array.isArray(value)?value:[];
function renderSocial(modal,data,background) {
  const body=modal.querySelector(".social-content");
  const status=modal.querySelector(".social-status");
  const profile=data.profile;
  const everyone=socialList(data.contacts),received=everyone.filter(player=>player.state==="received"),
    // Who already accepted comes before who has not answered yet.
    contacts=[...everyone.filter(player=>player.state==="friend"),...everyone.filter(player=>!["friend","received"].includes(player.state))];
  const invites=socialList(data.invites);
  notifications.seen(data);
  const snapshot=JSON.stringify([profile,everyone,invites]);
  if (background&&modal.dataset.socialSnapshot===snapshot) return;
  modal.dataset.socialSnapshot=snapshot;
  const initialized=!!body.querySelector(".social-find");
  if (!initialized) {
    body.innerHTML='<header class="profile-summary"><span class="profile-avatar" aria-hidden="true"></span>'+
      '<div><h3 class="profile-name"></h3><p class="profile-visibility"></p></div><button type="button" class="social-edit"></button></header>'+
      '<section class="social-section social-notices"><div class="social-section-heading"><h3>'+uiText("Pedidos e convites")+'</h3><p role="status"></p></div>'+
      '<div class="social-invites"></div></section>'+
      '<section class="social-section"><h3>'+uiText("Adicionar amigo")+'</h3><form class="social-find"><label>'+uiText("Procurar jogador")+'<input type="search" name="username" maxlength="25" placeholder="'+escapeHTML(uiText("Nome de usuário"))+'" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>'+
      '<p class="social-find-note" role="status"></p><div class="social-found"></div></form></section>'+
      '<section class="social-section"><h3>'+uiText("Meus amigos")+'</h3><div class="social-contacts"></div></section>';
    body.querySelector(".social-edit").onclick=()=>openProfileEdit(()=>openSocial());
  }
  body.querySelector(".profile-avatar").textContent=socialAvatar(profile?.avatar);
  body.querySelector(".profile-name").textContent=profile?.username?"@"+profile.username:uiText("Crie seu nome de jogador");
  body.querySelector(".profile-name").append(socialBadge(profile?.badge));
  body.querySelector(".profile-visibility").textContent=uiText(!profile?.username?"É por ele que os amigos encontram você.":profile.discoverable?
    "Aparece na procura de jogadores.":"Não aparece na procura de jogadores.");
  const edit=body.querySelector(".social-edit");
  edit.textContent=uiText(profile?.username?"Editar perfil":"Criar perfil");edit.classList.toggle("social-primary",!profile?.username);
  // What waits for an answer comes before everything else, and says what it is made of. With nothing waiting it takes no room.
  const notices=body.querySelector(".social-notices"),kinds=[[invites.length,"1 convite de partida","{count} convites de partida"],[received.length,"1 pedido de amizade","{count} pedidos de amizade"]];
  notices.hidden=!invites.length&&!received.length;
  const count=kinds.filter(([many])=>many).map(([many,one,some])=>uiText(many===1?one:some,{count:many})).join(" · ");
  if (notices.querySelector("p").textContent!==count) notices.querySelector("p").textContent=count;
  const change=async action=>{
    const result=await socialSend(action,modal);
    if (result?.ok) {
      await refreshSocial(modal);
      if (modal.open&&!status.textContent) status.textContent=uiText("Alteração salva.");
    }
  };
  if (!initialized) {
    const form=body.querySelector(".social-find");let near=false;
    const find=playerFind({input:form.elements.username,list:form.querySelector(".social-found"),note:form.querySelector(".social-find-note"),
      words:{get none(){return uiText(near?"Já está nos seus contatos.":"Ninguém com esse nome.");},one:uiText("1 pessoa encontrada."),many:count=>uiText("{count} pessoas encontradas.",{count}),
        fail:error=>error.name==="AbortError"?"":uiText(errorKey(error))},
      check:value=>/^[a-z0-9_]{1,24}$/.test(value)?"":uiText("Use só letras, números e sublinhado."),
      search:async name=>{
        const {players}=await roomAuthorized("/functions/v1/rooms",{type:"playerFind",name},AbortSignal.timeout(12000),onlineRoom.session,true);
        // Who is already below, among the contacts, does not appear twice.
        const others=socialList(players).filter(player=>!modal.socialContacts.includes(player.username));
        near=Boolean(players?.length)&&!others.length;
        return others;
      },
      row:player=>{
        const item=document.createElement("div");item.className="social-record social-match";
        const act=(label,type)=>{const button=socialControl(label,async()=>{await change({type,username:player.username});await find();});button.className="social-primary";button.setAttribute("aria-label",uiText(label)+" @"+player.username);return button;};
        item.dataset.player=player.username;item.append(socialIdentity(player));
        if (!player.state) item.append(act("Adicionar","friendRequest"));
        else if (player.state==="received") item.append(act("Aceitar","friendAccept"));
        return item;
      }});
    form.onsubmit=event=>{event.preventDefault();find();};
  }
  modal.socialContacts=everyone.map(player=>player.username);
  modal.socialFriends=everyone.some(player=>player.state==="friend");
  for (const item of body.querySelectorAll(".social-match")) if (modal.socialContacts.includes(item.dataset.player)) item.remove();
  const record=player=>{
    const item=document.createElement("div");
    item.className="social-record";
    item.append(socialIdentity(player));
    const row=document.createElement("div"),friend=player.state==="friend",received=player.state==="received";
    row.className="action-grid";
    const drop=()=>change({type:"friendRemove",username:player.username});
    if (received) row.append(socialControl("Aceitar",()=>change({type:"friendAccept",username:player.username})),socialControl("Recusar",drop));
    else row.append(friend?socialControl("Convidar",()=>inviteFriend(player.username)):socialControl("Cancelar solicitação",drop));
    if (friend||received) row.firstElementChild.classList.add("social-primary");
    // Letting go of someone is one touch further: it does not weigh as much as what is done every day.
    const more=socialControl("",()=>{const open=rest.hidden;rest.hidden=!open;more.setAttribute("aria-expanded",String(open));}),rest=document.createElement("div");
    more.className="social-dots";more.setAttribute("aria-label",uiText("Mais opções para {name}",{name:"@"+player.username}));more.setAttribute("aria-expanded","false");
    more.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>';
    rest.className="action-grid social-rest";rest.hidden=true;
    if (friend) rest.append(socialControl("Remover",drop));
    rest.append(socialControl("Bloquear",async()=>{
      if (await appAsk({title:"Bloquear este jogador?",text:"Vocês também deixam de ser contatos.",yes:"Bloquear"})&&modal.open) change({type:"playerBlock",username:player.username});
    }));
    for (const button of [...row.children,...rest.children]) button.setAttribute("aria-label",button.textContent+" @"+player.username);
    item.append(more);
    item.dataset.state=player.state;item.append(row,rest);
    return item;
  };
  body.querySelector(".social-contacts").replaceChildren(...contacts.length?contacts.map(record):[socialEmpty("Nenhum amigo ainda. Procure pelo nome de jogador.")]);
  const inviteList=body.querySelector(".social-invites");
  inviteList.replaceChildren();
  for (const invite of invites) {
    const item=document.createElement("div");item.className="social-record";
    const title=document.createElement("strong");
    title.textContent=uiText("Convite de {name}",{name:"@"+invite.username});
    const actions=document.createElement("div");
    actions.className="action-grid";
    actions.append(socialControl("Jogar",()=>{notifications.answered(invite.code);void socialPlay({type:"join",revision:0,code:invite.code});}),
      socialControl("Recusar",()=>change({type:"inviteDecline",code:invite.code})));
    actions.firstElementChild.classList.add("social-primary");
    item.append(title,actions);
    inviteList.append(item);
  }
  inviteList.append(...received.map(record));
}

/* The own name and picture. Without a profile yet, the choice of being found comes together: friends need it to find the person. */
async function openProfileEdit(after=null) {
  const modal=openSocialDialog("Editar perfil");
  modal.classList.add("social-b32","social-compact");
  let saved=false;
  if (typeof after==="function") socialAfter(modal,()=>after(saved));
  const fill=async()=>{
    const data=await socialLoad({type:"socialState"},modal,fill);
    if (!data) return;
    const profile=data.profile,body=modal.querySelector(".social-content"),status=modal.querySelector(".social-status");
    if (!profile?.username) {modal.querySelector("h2").textContent=uiText("Criar perfil");modal.setAttribute("aria-label",uiText("Criar perfil"));}
    body.innerHTML='<form class="social-profile"><label>'+uiText("Nome de usuário")+'<input name="username" pattern="[A-Za-z0-9_]{3,24}" required maxlength="24" autocomplete="off" autocapitalize="none" spellcheck="false" title="'+uiText("De 3 a 24 letras sem acento, números ou sublinhado.")+'"><small>'+uiText("De 3 a 24 letras sem acento, números ou sublinhado.")+'</small></label>'+
      '<label>'+uiText("Avatar")+'<select name="avatar">'+Object.entries(SOCIAL_ICONS).map(([id,icon])=>'<option value="'+id+'">'+icon+'</option>').join("")+'</select></label>'+
      (profile?.username?"":'<label><input type="checkbox" name="discoverable" checked> '+uiText("Aparecer na procura e receber solicitações")+'</label>')+
      '<button class="social-primary">'+uiText("Salvar perfil")+'</button></form>'+(profile?.username?'<p class="social-empty">'+uiText("Quem pode encontrar você fica em Privacidade da conta.")+'</p>':"");
    const form=body.querySelector("form"),field=form.elements;
    field.username.value=profile?.username||"";field.avatar.value=profile?.avatar||"knight";
    form.onsubmit=async event=>{
      event.preventDefault();
      const result=await socialSend({type:"profileSave",username:field.username.value,avatar:field.avatar.value,
        discoverable:field.discoverable?field.discoverable.checked:profile.discoverable===true},modal);
      if (!result?.ok) return;
      saved=true;
      if (after) modal.close(); else {await fill();if (modal.open&&!status.textContent) status.textContent=uiText("Alteração salva.");}
    };
  };
  await fill();
  return modal;
}

/* Playing with a friend, in one screen: the pace, the colour and who. What is missing is said here, and this window comes back after it. */
async function openChallenge() {
  const modal=openSocialDialog("Convidar um amigo");
  modal.classList.add("social-b32","social-compact");
  const body=modal.querySelector(".social-content");
  const missing=(text,...buttons)=>{const p=socialEmpty(text);p.setAttribute("role","status");buttons[0].classList.add("social-primary");body.replaceChildren(p,...buttons);buttons[0].focus({preventScroll:true});};
  const fill=async()=>{
    const data=await socialLoad({type:"socialState"},modal,fill);
    if (!data) return;
    const friends=socialList(data.contacts).filter(player=>player.state==="friend");
    const byCode=()=>socialControl("Criar sala e mandar o código",()=>void socialPlay({type:"create",speed:onlineRoom.lobby.speed,side:onlineRoom.lobby.side}));
    if (!data.profile?.username) return missing("Para convidar pelo nome, crie primeiro o seu nome de jogador.",
      socialControl("Criar perfil",()=>openProfileEdit(saved=>{if (saved) void openChallenge();})),byCode());
    if (!friends.length) return missing(socialList(data.contacts).some(player=>player.state==="received")?"Você tem pedido de amizade para responder. Depois de aceitar, convide por aqui.":
      "Você ainda não tem amigos aqui. Procure pelo nome de jogador ou mande o código de uma sala.",
      socialControl("Abrir Amigos",()=>{
        // Back from there with a friend, the invitation goes on.
        let next=null;void openSocial(()=>{if (next?.socialFriends) void openChallenge();});next=socialDialog;
      }),byCode());
    body.innerHTML='<form class="social-invite">'+invitePaces()+'</form><section class="social-section"><h3>'+uiText("Quem você quer convidar?")+'</h3><div class="social-contacts"></div></section>';
    const form=body.querySelector("form");form.onsubmit=event=>event.preventDefault();inviteFill(form);
    body.querySelector(".social-contacts").append(...friends.map(player=>{
      const item=document.createElement("div"),button=socialControl("Convidar",()=>void socialPlay({type:"friendInvite",username:player.username,...inviteChoice(form)},player.username));
      item.className="social-record social-match";button.className="social-primary";button.setAttribute("aria-label",uiText("Convidar")+" @"+player.username);
      item.append(socialIdentity(player),button);return item;
    }));
  };
  await fill();
}

const invitePaces=()=>'<div class="social-pair"><label>'+uiText("Ritmo")+'<select name="speed">'+
  Object.entries(ONLINE_PACES).map(([id,label])=>'<option value="'+id+'">'+uiText(label)+' · '+ONLINE_CLOCKS[id]+'</option>').join("")+'</select></label>'+
  '<label>'+uiText("Minha cor")+'<select name="side"><option value="w">'+uiText("Brancas")+'</option><option value="b">'+uiText("Pretas")+'</option></select></label></div>';
const inviteFill=form=>{form.elements.speed.value=onlineRoom.lobby.speed;form.elements.side.value=onlineRoom.lobby.side;};
const inviteChoice=form=>({speed:form.elements.speed.value,side:form.elements.side.value});
/* The invitation says how the game is before it leaves: time and colour. */
function inviteFriend(username) {
  const modal=openSocialDialog("Convidar para jogar");
  modal.classList.add("social-b32","social-compact");
  modal.querySelector(".social-content").innerHTML='<form class="social-invite"><p><strong>@'+escapeHTML(username)+'</strong></p>'+invitePaces()+
    '<button class="social-primary">'+uiText("Enviar convite")+'</button></form>';
  const form=modal.querySelector("form");
  inviteFill(form);
  form.onsubmit=event=>{event.preventDefault();void socialPlay({type:"friendInvite",username,...inviteChoice(form)},username);};
}

/* An invitation of a friend shows where the person plays, not only inside the contacts. The look goes to the database, which has no limit of calls. */
const friendInvites=(()=>{
  let list=[],requests=0,owner="",timer=0,asked=-Infinity;
  const place=()=>tab==="online"&&!onlineRoom.room&&!onlineRoom.queued&&!onlineRoom.accountView&&!onlineRoom.simulSetup&&!sharedStudy.active?"lobby":tab==="jogar"&&!matchOpen?"home":"";
  const mine=()=>owner===(onlineRoom.session?.userId||"")&&!onlineRoom.lan;
  const label=invite=>uiText("Convite de {name}",{name:"@"+invite.username})+(invite.pace?" · "+uiText(ONLINE_PACES[invite.pace])+" "+ONLINE_CLOCKS[invite.pace]:"");
  function show() {
    const box=$("#lobbyInvites");if (!box) return;
    box.replaceChildren();if (!mine()) return;
    const card=(text,...buttons)=>{
      const item=document.createElement("section"),title=document.createElement("strong"),row=document.createElement("div");
      item.className="auth-surface lobby-invite";item.toggleAttribute("data-line",buttons.length===1);title.textContent=text;row.className="action-grid";row.append(...buttons);item.append(title,buttons.length===1?buttons[0]:row);box.append(item);
    };
    for (const invite of list) {
      const enter=socialControl("Jogar",()=>{list=list.filter(item=>item!==invite);notifications.answered(invite.code);void socialPlay({type:"join",revision:0,code:invite.code});});enter.className="auth-primary";
      card(label(invite),enter,socialControl("Recusar",async event=>{
        event.target.disabled=true;
        try {await roomAuthorized("/functions/v1/rooms",{type:"inviteDecline",code:invite.code},AbortSignal.timeout(12000),onlineRoom.session,true);list=list.filter(item=>item!==invite);notifications.answered(invite.code);show();}
        catch (_) {event.target.disabled=false;}
      }));
    }
    if (requests) card(requests===1?uiText("1 pedido de amizade"):uiText("{count} pedidos de amizade",{count:requests}),socialControl("Abrir",()=>void openSocial()));
  }
  async function look() {
    clearTimeout(timer);
    const where=place(),session=onlineRoom.session,wait=asked+3000-performance.now(); // going in and out does not ask each time
    if (!where||!session?.userId||onlineRoom.lan||roomLookMissing||document.hidden||!navigator.onLine) return;
    if (wait>0&&mine()) {timer=setTimeout(look,wait);return;}
    asked=performance.now();
    try {
      const seen=await roomAuthorized("/rest/v1/rpc/lance_look",{},AbortSignal.timeout(12000),session);
      if (onlineRoom.session!==session||seen?.queue!=="idle") return;
      const before=key();owner=session.userId;
      list=(Array.isArray(seen.invites)?seen.invites:[]).filter(item=>/^[0-9a-f]{24}$/.test(item?.code)&&/^[a-z0-9_]{3,24}$/.test(item.username)).slice(0,5)
        .map(item=>({code:item.code,username:item.username,pace:roomPace(item)}));
      requests=Number.isSafeInteger(seen.requests)&&seen.requests>0?seen.requests:0;
      if (Array.isArray(seen.invites)) notifications.seen({invites:seen.invites}); // only the number of requests comes here, so those are not touched
      if (before!==key()) {show();if (tab==="jogar"&&!matchOpen&&!setup.mode) setupTimes();}
    } catch (error) {if (error.status===404) {roomLookMissing=true;return;}}
    if (place()) timer=setTimeout(look,place()==="lobby"?12000:30000);
  }
  const key=()=>mine()?JSON.stringify([list,requests]):"";
  document.addEventListener("visibilitychange",()=>{if (!document.hidden) void look();});
  return {place:show,watch:()=>void look(),key,first:()=>mine()?list[0]:undefined,
    row:(id,icon,name,end)=>'<button type="button" class="playrow" data-network="'+id+'" aria-pressed="false"><span class="taskicon">'+icon+'</span><span><strong>'+name+'</strong><small>'+escapeHTML(label(list[0]))+'</small></span>'+end+'</button>'};
})();

/* Picture, name and what the person is to the player, the same in the contacts and in the search. */
function socialIdentity(player) {
  const identity=document.createElement("div");identity.className="social-identity";
  const avatar=document.createElement("span");
  avatar.className="social-record-avatar";avatar.setAttribute("aria-hidden","true");avatar.textContent=socialAvatar(player.avatar);
  const info=document.createElement("div"),name=document.createElement("strong");
  // A long name breaks after "_", never in the middle of a word.
  if (player.username) name.append(...("@"+player.username).split(/(?<=_)/).flatMap(part=>[part,document.createElement("wbr")]));
  else name.textContent=uiText("Jogador sem perfil");
  info.append(name,socialBadge(player.badge));
  const state=({friend:"Amigo",received:"Solicitação recebida",sent:"Solicitação enviada"})[player.state];
  if (state) {const details=document.createElement("small");details.textContent=uiText(state);info.append(details);}
  identity.append(avatar,info);return identity;
}

function socialEmpty(label) {
  const p=document.createElement("p");p.className="social-empty";p.textContent=uiText(label);return p;
}

function reportOpponent(room) {
  const modal=openSocialDialog("Denunciar jogador");
  modal.classList.add("social-b32","social-compact");
  modal.querySelector(".social-content").innerHTML='<form class="social-report"><label>'+uiText("Categoria")+'<select name="category">'+
    '<option value="abuse">'+uiText("Comportamento abusivo")+'</option><option value="fair_play">'+uiText("Jogo limpo")+'</option><option value="other">'+uiText("Outro motivo")+'</option></select></label>'+
    '<label>'+uiText("Contexto")+'<textarea name="note" maxlength="500" rows="3"></textarea></label><button class="social-primary">'+uiText("Enviar denúncia")+'</button></form>';
  const form=modal.querySelector(".social-report");
  form.onsubmit=async event=>{
    event.preventDefault();
    const {category,note}=form.elements;
    const result=await socialSend({type:"opponentReport",code:room.code,category:category.value,note:note.value.trim()},modal);
    if (!result?.ok) return;
    form.hidden=true;
    modal.querySelector(".social-status").textContent=uiText("Denúncia registrada para análise.");
  };
}

async function blockOpponent(room) {
  const modal=openSocialDialog("Bloquear adversário");
  modal.classList.add("social-b32","social-compact");
  const body=modal.querySelector(".social-content");
  body.innerHTML='<p>'+uiText("Você deixará de receber convites e de ser emparelhado com esta pessoa. A partida atual segue normalmente.")+'</p>';
  body.append(socialControl("Confirmar bloqueio",async()=>{
    const result=await socialSend({type:"opponentBlock",code:room.code},modal);
    if (result?.ok) {
      body.replaceChildren();
      modal.querySelector(".social-status").textContent=uiText("Jogador bloqueado.");
    }
  }));
}

/* Who finds the person, who is blocked and what is kept. Deleting the account is another thing, at the end, with its own window. */
async function openAccountPrivacy() {
  const modal=openSocialDialog("Privacidade da conta");
  modal.classList.add("social-b32");
  const body=modal.querySelector(".social-content"),status=modal.querySelector(".social-status");
  const fill=async()=>{
    const data=await socialSend({type:"socialState"},modal);
    if (!modal.open||!onlineRoom.session) return;
    // Without the network the way to delete the account and the text of the policy are still here.
    const profile=data?.profile,blocked=socialList(data?.blocked);
    body.innerHTML=(data?'<section class="social-section social-visible"><h3>'+uiText("Quem pode encontrar você")+'</h3>'+(profile?.username?
        '<label><input type="checkbox" name="discoverable"'+(profile.discoverable?" checked":"")+'> '+uiText("Aparecer na procura e receber solicitações")+'</label><p class="social-empty">'+uiText("Desligado, seus amigos continuam com você e ninguém novo encontra o seu nome.")+'</p>':
        '<p class="social-empty">'+uiText("Você ainda não tem nome de jogador, então ninguém encontra você.")+'</p>')+'</section>'+
      '<section class="social-section"><h3>'+uiText("Jogadores bloqueados")+'</h3><div class="social-blocked"></div></section>':"")+
      '<section class="social-section"><h3>'+uiText("Seus dados")+'</h3><p class="social-empty">'+uiText("Suas partidas e estudos ficam no aparelho e, com a sincronização ligada, na sua conta.")+'</p>'+
      '<a class="social-link" href="'+accountEntry.PRIVACY+'" target="_blank" rel="noopener noreferrer">'+uiText("Política de Privacidade")+'</a></section>'+
      '<section class="social-section social-leave"><h3>'+uiText("Excluir conta")+'</h3><p class="social-empty">'+uiText("Apaga o perfil, os amigos, os ratings e a cópia na conta. Pede confirmação antes.")+'</p>'+
      '<button type="button" class="account-danger" id="privacyDelete">'+uiText("Excluir minha conta")+'</button></section>';
    body.querySelector("#privacyDelete").onclick=()=>openAccountDeletion(()=>openAccountPrivacy());
    if (!data) {const again=socialControl("Tentar de novo",fill);again.className="social-again";body.prepend(again);return;}
    const visible=body.querySelector("[name=discoverable]");
    if (visible) visible.onchange=async()=>{
      visible.disabled=true;
      const result=await socialSend({type:"profileSave",username:profile.username,avatar:profile.avatar,discoverable:visible.checked},modal);
      visible.disabled=false;
      if (result?.ok) {profile.discoverable=visible.checked;status.textContent=uiText("Alteração salva.");}
      else visible.checked=profile.discoverable===true; // what the account has, not what was wished
    };
    const blockList=body.querySelector(".social-blocked");
    if (!blocked.length) blockList.append(socialEmpty("Nenhum jogador bloqueado."));
    for (const player of blocked) {
      const line=document.createElement("div");line.className="social-record social-blocked-record";
      const name=document.createElement("strong");name.textContent="@"+player;
      line.append(name,socialControl("Desbloquear",async()=>{
        const result=await socialSend({type:"playerUnblock",username:player},modal);
        if (result?.ok) {await fill();if (modal.open&&!status.textContent) status.textContent=uiText("Alteração salva.");}
      }));
      blockList.append(line);
    }
  };
  await fill();
  return modal;
}

function openAccountDeletion(after=null) {
  const modal=openSocialDialog("Excluir minha conta");
  if (typeof after==="function") socialAfter(modal,after);
  modal.classList.add("account-privacy-dialog");
  accountEntry.dress(modal,"gone",accountEntry.words("Apagar a conta remove o perfil, os amigos, os ratings e a cópia do seu progresso.")+' <b>'+accountEntry.words("O que está neste aparelho continua aqui.")+'</b>');
  const body=modal.querySelector(".social-content");
  body.innerHTML='<form class="account-delete entry-body"><p class="entry-note">'+uiText("Resultados de partidas concluídas podem permanecer com a outra pessoa, sem o seu perfil.")+'</p>'+
    passwordFieldMarkup("Senha atual","password","current-password")+
    '<label class="entry-field">'+uiText("Digite EXCLUIR para confirmar")+'<input name="confirmation" pattern="EXCLUIR" maxlength="7" autocomplete="off" autocapitalize="characters" required></label>'+
    '<button class="entry-button account-danger" type="submit">'+uiText("Excluir minha conta")+'</button>'+
    (onlineRoom.session?.googleLinked&&googleAccountAvailable()?
      '<p class="entry-note account-google-note">'+uiText("Entra com Google e não usa senha? Escreva EXCLUIR e confirme por aqui.")+'</p>'+
      '<button type="button" class="auth-google-button entry-button account-google-delete">'+googleButtonLabel("Excluir com Google")+'</button>':"")+'</form>';
  const form=body.querySelector("form");
  const status=modal.querySelector(".social-status");
  const remove=async proof=>{
    const result=await socialSend({type:"deleteAccount",confirmation:form.elements.confirmation.value,...proof},modal);
    if (result?.deleted===true) accountDeleted();
  };
  const google=form.querySelector(".account-google-delete");
  if (google) {
    google.onclick=()=>{
      if (form.elements.confirmation.reportValidity()) proveGoogleAccount(token=>remove({googleProof:token}),status);
    };
    modal.addEventListener("close",stopGoogleAccount,{once:true});
  }
  form.elements.password.maxLength=256;
  bindPasswordVisibility(form);
  form.onsubmit=async event=>{
    event.preventDefault();
    const password=form.elements.password.value;
    form.elements.password.value="";
    await remove({password});
  };
}

function accountDeleted() {
  accountSync.orphan(accountSync.key());
  void accountSession.signOut();
  roomPause();
  Object.assign(onlineRoom,{session:null,room:null,position:null,queued:false,connected:false,
    error:"Conta excluída. Seus dados locais foram preservados."});
  roomRemember("");
  if (tab==="profile") {
    renderPlayerProfile();
    $("#playerVisibility").textContent=uiText(onlineRoom.error);
    $("#ttl").focus({preventScroll:true});
  } else roomRender();
}
