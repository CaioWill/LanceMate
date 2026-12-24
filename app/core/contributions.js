/* SPDX-License-Identifier: AGPL-3.0-only */
const CONTRIBUTION_CATEGORIES={idea:"Ideia",bug:"Falha no aplicativo",accessibility:"Acessibilidade",interface:"Interface",
  code:"Código",translation:"Tradução",content:"Conteúdo didático",testing:"Teste"};
const CONTRIBUTION_STATES={received:"Recebida",reviewing:"Em análise",accepted:"Aceita",planned:"Planejada",
  implemented:"Implementada",duplicate:"Duplicada",declined:"Recusada"};
const contributionDrafts=new WeakMap();

// Local precondition only: server authentication and RPC permissions remain authoritative.
function contributionAccountContext(session=onlineRoom.session,config=onlineRoom.config) {
  return Boolean(session&&session===onlineRoom.session&&config===onlineRoom.config&&config?.community&&
    !onlineRoom.lan&&typeof session.token==="string"&&session.token&&
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(session.userId||""));
}
let communityView=null; // what is on the screen now: {session, element, load()}

/* The Community screen: what it is for, the button to send something and what was already sent. */
function renderCommunity() {
  const panel=$("#communityPage"), session=onlineRoom.session, config=onlineRoom.config;
  communityLeave();
  panel.lang=uiLanguage;
  panel.innerHTML='<p class="community-intro">'+uiText("Sugira conteúdo, conte uma falha e acompanhe a resposta da equipe.")+'</p>';
  if (contributionAccountContext(session,config)) {communityList(panel,session,config);return;}
  const card=document.createElement("section");card.className="settings-card community-door";panel.append(card);
  const say=(title,text)=>{card.innerHTML='<h2>'+uiText(title)+'</h2><p>'+uiText(text)+'</p>';};
  const away=()=>say("Comunidade indisponível","Agora não dá para falar com a equipe. O resto do app continua funcionando.");
  if (onlineRoom.lan||config&&!config.community||!config&&window.LanceFiles&&!window.LanceOnline) {away();return;}
  if (!config) {
    const here=communityView={element:card,session};
    card.innerHTML='<p role="status">'+uiText("Consultando…")+'</p>';
    void roomLoadConfig().catch(()=>null).then(found=>{
      if (communityView!==here||tab!=="community") return;
      onlineRoom.config??=found;
      if (onlineRoom.config) {renderCommunity();return;}
      away();
      const again=document.createElement("button");again.type="button";again.className="community-main";again.id="communityAgain";again.textContent=uiText("Tentar de novo");again.onclick=renderCommunity;card.append(again);
    });
    return;
  }
  say("Entre para participar","A resposta da equipe chega na sua conta. Sem conta, o resto do app funciona normalmente.");
  const enter=document.createElement("button");enter.type="button";enter.className="community-main";enter.id="communityEnter";enter.textContent=uiText("Entrar na sua conta");
  enter.onclick=()=>{selectTab("online",{account:true,community:true});$("#ttl").focus({preventScroll:true});};card.append(enter);
}
function communityLeave() {
  const old=communityView;communityView=null;
  old?.element.dispatchEvent(new Event("close"));
}
/* Back from the account to the screen that asked for it. */
function finishCommunityAuth() {
  if (!onlineRoom.communityAsked||!onlineRoom.accountView||!onlineRoom.session||tab!=="online"||!contributionAccountContext()) return false;
  selectTab("community");$("#ttl").focus({preventScroll:true});
  return true;
}
function communityCard(item) {
  const card=document.createElement("article"), head=document.createElement("div"), title=document.createElement("h3"), state=document.createElement("span"), about=document.createElement("small");
  card.className="contribution-record";head.className="contribution-head";title.textContent=item.title;
  const known=Object.hasOwn(CONTRIBUTION_STATES,item.state);
  state.className="contribution-state";if (known) state.dataset.state=item.state;state.textContent=uiText(known?CONTRIBUTION_STATES[item.state]:"Indisponível");
  const date=new Date(item.updated_at);
  about.className="contribution-category";
  about.textContent=[Object.hasOwn(CONTRIBUTION_CATEGORIES,item.category)&&uiText(CONTRIBUTION_CATEGORIES[item.category]),Number.isFinite(date.getTime())&&date.toLocaleDateString(uiLanguage)].filter(Boolean).join(" · ");
  head.append(title,state);card.append(head,about);
  if (item.response) {
    const reply=document.createElement("div"), who=document.createElement("strong"), words=document.createElement("p");
    reply.className="contribution-reply";who.textContent=uiText("Resposta da equipe");words.textContent=item.response;reply.append(who,words);card.append(reply);
  }
  const own=document.createElement("details"), summary=document.createElement("summary"), text=document.createElement("p");
  own.className="contribution-description";summary.textContent=uiText("O que você escreveu");text.textContent=item.description;own.append(summary,text);card.append(own);
  return card;
}
function communityList(panel,session,config) {
  panel.insertAdjacentHTML("beforeend",'<button type="button" class="community-main" id="communityNew">'+uiText("Nova contribuição")+'</button>'+
    '<section class="community-mine"><h2>'+uiText("Minhas contribuições")+'</h2><div id="communityItems"></div>'+
    '<p class="social-status" role="status"></p><button type="button" id="communityAgain" hidden>'+uiText("Tentar de novo")+'</button><button type="button" id="communityNext" hidden>'+uiText("Mais contribuições")+'</button></section>');
  const element=panel.querySelector(".community-mine"), list=element.querySelector("#communityItems"), next=element.querySelector("#communityNext"), again=element.querySelector("#communityAgain");
  const here=communityView={element,session,load};
  // socialSend asks a window whether it is still there: this one is a part of the screen.
  Object.defineProperty(element,"open",{get:()=>communityView===here&&tab==="community"});
  let before=null;
  async function load(append=false) {
    if (append&&!before) return false;
    again.hidden=true;
    const result=await communitySend({type:"communityList",before:append?before:null},element,session,config);
    if (!element.open) return false;
    if (!Array.isArray(result?.items)) {again.hidden=false;return false;}
    if (!append) list.replaceChildren(...(result.items.length?[]:[socialEmpty("Você ainda não enviou contribuições.")]));
    list.append(...result.items.map(communityCard));
    before=result.items.at(-1)?.id;next.hidden=result.items.length!==25;
    return true;
  }
  again.onclick=()=>load();next.onclick=()=>load(true);
  panel.querySelector("#communityNew").onclick=()=>newContribution(session,config);
  void load();
}
/* The account that left, or that the server refused, sees nothing of this screen any more. */
async function communitySend(action,part,session,config) {
  if (!contributionAccountContext(session,config)) {if (tab==="community") renderCommunity();return null;}
  let refused=false;
  const result=await socialSend(action,part,"?community=1",error=>{refused=error.status===401||error.status===403;});
  if (refused) $("#communityItems")?.replaceChildren();
  if (!contributionAccountContext(session,config)) {if (tab==="community") renderCommunity();return null;}
  return result;
}
function newContribution(session=onlineRoom.session,config=onlineRoom.config) {
  if (!contributionAccountContext(session,config)) {renderCommunity();return;}
  const view=appWindows.open({title:uiText("Nova contribuição"),className:"app-form community-form"}), {dialog,body}=view;
  body.innerHTML='<form id="communitySubmit"><p>'+uiText("Só a equipe lê o que você enviar.")+'</p><fieldset>'+
    '<label>'+uiText("Categoria")+'<select name="category">'+Object.entries(CONTRIBUTION_CATEGORIES).map(([key,label])=>'<option value="'+key+'">'+uiText(label)+'</option>').join("")+'</select></label>'+
    '<label>'+uiText("Título")+'<input name="title" required minlength="5" maxlength="100" placeholder="'+escapeHTML(uiText("Em poucas palavras"))+'"></label>'+
    '<label>'+uiText("Descrição")+'<textarea name="description" rows="4" required minlength="20" maxlength="2000" placeholder="'+escapeHTML(uiText("Conte o que aconteceu ou a sua ideia"))+'"></textarea></label></fieldset>'+
    '<p class="social-status" role="status"></p><div class="app-window-buttons two"><button type="button" data-social-close>'+uiText("Cancelar")+'</button><button type="submit" class="main">'+uiText("Enviar")+'</button></div></form>';
  const form=body.querySelector("form"), fieldset=form.querySelector("fieldset"), status=form.querySelector(".social-status");
  const read=()=>({category:form.elements.category.value,title:form.elements.title.value,description:form.elements.description.value});
  // What was written stays for the next time, also when the window is closed without sending.
  const draft=contributionDrafts.get(session);
  if (draft) for (const [key,value] of Object.entries(draft.fields)) form.elements[key].value=value;
  form.oninput=()=>{const kept=contributionDrafts.get(session);contributionDrafts.set(session,{...kept,fields:read()});};
  body.querySelector("[data-social-close]").onclick=()=>view.close();
  form.onsubmit=async event=>{
    event.preventDefault();
    if (!view.open||socialWork.has(dialog)) return;
    if (!contributionAccountContext(session,config)) {view.close();renderCommunity();return;}
    const fields=read(), sent={...fields,title:fields.title.trim(),description:fields.description.trim()};
    if (sent.title.length<5||sent.description.length<20) {
      status.textContent=uiText("O título pede pelo menos 5 letras, e a descrição, 20.");
      form.elements[sent.title.length<5?"title":"description"].focus();return;
    }
    // The same text sent again after a lost answer is the same request: it never arrives twice.
    const kept=contributionDrafts.get(session), same=JSON.stringify(sent), request=kept?.sent===same?kept.request:crypto.randomUUID();
    contributionDrafts.set(session,{fields,sent:same,request});
    fieldset.disabled=true;
    let confirmation;
    try {confirmation=await communitySend({type:"communitySubmit",request,...sent},dialog,session,config);}
    finally {fieldset.disabled=false;}
    if (!confirmation?.id) return;
    contributionDrafts.delete(session);view.close();
    if (communityView?.session!==session) return;
    appNotice.show({title:uiText("Contribuição recebida"),body:uiText("A resposta da equipe aparece aqui."),icon:"check"});
    await communityView.load();
  };
  form.elements.category.focus({preventScroll:true});
}
