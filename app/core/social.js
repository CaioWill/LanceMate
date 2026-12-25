/* SPDX-License-Identifier: AGPL-3.0-only */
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
  if (socialDialog?.open) socialDialog.close();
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
      status.textContent=uiText(error.name==="AbortError"?"A consulta demorou demais.":errorKey(error));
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

async function openSocial() {
  const modal=openSocialDialog("Perfil e amigos");
  modal.classList.add("social-b32");
  socialInbox=modal;
  modal.addEventListener("close",()=>{
    if (socialInbox!==modal) return;
    socialInbox=null;
    clearTimeout(socialTimer);
    socialWork.get(modal)?.controller.abort();
    if (roomRealtime?.topic==="realtime:lance-social") roomRealtimeClose();
  },{once:true});
  await refreshSocial(modal);
  return modal;
}

function socialSchedule() {
  clearTimeout(socialTimer);
  const modal=socialInbox;
  if (!modal?.open||!onlineRoom.session||tab!=="online") return;
  roomRealtimeUpdate();
  if (socialWork.has(modal)) return;
  const realtime=roomRealtime?.topic==="realtime:lance-social"?roomRealtime:null;
  const delay=realtime?.dirty?200:realtime?.ready?30000:15000;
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

function renderSocial(modal,data,background) {
  const body=modal.querySelector(".social-content");
  const safeArray=value=>Array.isArray(value)?value:[];
  const status=modal.querySelector(".social-status");
  const profile=data.profile;
  const visible=safeArray(data.contacts);
  const invites=safeArray(data.invites);
  const blocked=safeArray(data.blocked);
  const snapshot=JSON.stringify([visible,invites,blocked]);
  if (background&&modal.dataset.socialSnapshot===snapshot) return;
  modal.dataset.socialSnapshot=snapshot;
  const initialized=!!body.querySelector(".social-profile");
  if (!initialized) body.innerHTML='<header class="profile-summary"><span class="profile-avatar" aria-hidden="true"></span>'+
    '<div><h3 class="profile-name"></h3><p class="profile-visibility"></p></div></header>'+
    '<section class="social-section"><h3>'+uiText("Perfil social")+'</h3><form class="social-profile"><label>'+uiText("Nome de usuário")+'<input name="username" pattern="[A-Za-z0-9_]{3,24}" required maxlength="24" autocomplete="off"></label>'+
    '<label>'+uiText("Avatar")+'<select name="avatar">'+Object.entries(SOCIAL_ICONS).map(([id,icon])=>'<option value="'+id+'">'+icon+'</option>').join("")+'</select></label>'+
    '<label><input type="checkbox" name="discoverable"> '+uiText("Aparecer na procura e receber solicitações")+'</label>'+
    '<button class="social-primary">'+uiText("Salvar perfil")+'</button></form></section>'+
    '<section class="social-section social-notices"><div class="social-section-heading"><h3>'+uiText("Notificações")+'</h3><p role="status"></p></div>'+
    '<div class="social-invites"></div></section>'+
    '<section class="social-section"><h3>'+uiText("Contatos")+'</h3><form class="social-find"><label>'+uiText("Procurar jogador")+'<input type="search" name="username" maxlength="25" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>'+
    '<p class="social-find-note" role="status"></p><div class="social-found"></div></form><div class="social-contacts"></div></section>'+
    '<section class="social-section"><h3>'+uiText("Jogadores bloqueados")+'</h3><div class="social-blocked"></div></section>';
  const profileForm=body.querySelector(".social-profile");
  if (!initialized||!background) {
    profileForm.elements.username.value=profile?.username||"";
    profileForm.elements.avatar.value=profile?.avatar||"knight";
    profileForm.elements.discoverable.checked=profile?.discoverable===true;
    body.querySelector(".profile-avatar").textContent=socialAvatar(profile?.avatar);
    body.querySelector(".profile-name").textContent=profile?.username?"@"+profile.username:uiText("Configure seu perfil");
    body.querySelector(".profile-name").append(socialBadge(profile?.badge));
    body.querySelector(".profile-visibility").textContent=uiText(profile?.discoverable?
      "Aparece na procura de jogadores.":"Não aparece na procura de jogadores.");
  }
  const notices=body.querySelector(".social-notices p");
  const pending=visible.filter(player=>player.state==="received").length+invites.length;
  const count=uiText(pending===1?"1 pendente":"{count} pendentes",{count:pending});
  if (notices.textContent!==count) notices.textContent=count;
  const change=async action=>{
    const result=await socialSend(action,modal);
    if (result?.ok) {
      await refreshSocial(modal);
      if (modal.open&&!status.textContent) status.textContent=uiText("Alteração salva.");
    }
  };
  profileForm.onsubmit=event=>{
    event.preventDefault();
    const form=event.target.elements;
    change({type:"profileSave",username:form.username.value,avatar:form.avatar.value,discoverable:form.discoverable.checked});
  };
  if (!initialized) {
    const form=body.querySelector(".social-find");
    const find=playerFind({input:form.elements.username,list:form.querySelector(".social-found"),note:form.querySelector(".social-find-note"),
      words:{none:uiText("Ninguém com esse nome."),one:uiText("1 pessoa encontrada."),many:count=>uiText("{count} pessoas encontradas.",{count}),
        fail:error=>error.name==="AbortError"?"":uiText(errorKey(error))},
      check:value=>/^[a-z0-9_]{1,24}$/.test(value)?"":uiText("Use só letras, números e sublinhado."),
      search:async name=>{
        const {players}=await roomAuthorized("/functions/v1/rooms",{type:"playerFind",name},AbortSignal.timeout(12000),onlineRoom.session,true);
        return Array.isArray(players)?players:[];
      },
      row:player=>{
        const item=document.createElement("div");item.className="social-record social-match";
        const act=(label,type)=>{const button=socialControl(label,async()=>{await change({type,username:player.username});await find();});button.className="social-primary";button.setAttribute("aria-label",uiText(label)+" @"+player.username);return button;};
        item.append(socialIdentity(player));
        if (!player.state) item.append(act("Adicionar","friendRequest"));
        else if (player.state==="received") item.append(act("Aceitar","friendAccept"));
        return item;
      }});
    form.onsubmit=event=>{event.preventDefault();find();};
  }
  const contacts=body.querySelector(".social-contacts");
  contacts.replaceChildren();
  if (!visible.length) contacts.append(socialEmpty("Nenhum contato ou solicitação."));
  for (const player of visible) {
    const item=document.createElement("div");
    item.className="social-record";
    item.append(socialIdentity(player));
    const row=document.createElement("div");
    row.className="action-grid";
    if (player.state==="received") row.append(socialControl("Aceitar",()=>change({type:"friendAccept",username:player.username})));
    if (player.state==="friend") row.append(socialControl("Convidar",()=>{
      const {speed,side}=onlineRoom.lobby;
      modal.close();
      roomSend({type:"friendInvite",username:player.username,speed,side});
    }));
    row.append(socialControl(player.state==="friend"?"Remover":"Cancelar solicitação",()=>
      change({type:"friendRemove",username:player.username})));
    row.append(socialControl("Bloquear",async()=>{
      if (await appAsk({title:"Bloquear este jogador?",text:"Vocês também deixam de ser contatos.",yes:"Bloquear"})&&modal.open) change({type:"playerBlock",username:player.username});
    }));
    if(player.state==="received"||player.state==="friend")row.firstElementChild.classList.add("social-primary");
    item.append(row);
    contacts.append(item);
  }
  const inviteList=body.querySelector(".social-invites");
  inviteList.replaceChildren();
  if (!invites.length) inviteList.append(socialEmpty("Nenhum convite de partida."));
  for (const invite of invites) {
    const item=document.createElement("div");item.className="social-record";
    const title=document.createElement("strong");
    title.textContent=uiText("Convite de {name}",{name:invite.username});
    const actions=document.createElement("div");
    actions.className="action-grid";
    actions.append(socialControl("Entrar",()=>{
      modal.close();
      roomSend({type:"join",revision:0,code:invite.code});
    }),socialControl("Recusar",()=>change({type:"inviteDecline",code:invite.code})));
    actions.firstElementChild.classList.add("social-primary");
    item.append(title,actions);
    inviteList.append(item);
  }
  const blockList=body.querySelector(".social-blocked");
  blockList.replaceChildren();
  if (!blocked.length) blockList.append(socialEmpty("Nenhum jogador bloqueado."));
  for (const player of blocked) {
    const line=document.createElement("div");line.className="social-record social-blocked-record";
    const name=document.createElement("strong");name.textContent="@"+player;
    line.append(name,socialControl("Desbloquear",()=>change({type:"playerUnblock",username:player})));
    blockList.append(line);
  }
  if (!initialized) body.append(socialControl("Atualizar notificações",()=>refreshSocial(modal)));
}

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

function openAccountPrivacy() {
  const modal=openSocialDialog("Privacidade da conta");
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
