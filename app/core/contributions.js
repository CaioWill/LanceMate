/* SPDX-License-Identifier: AGPL-3.0-only */
const CONTRIBUTION_CATEGORIES={idea:"Ideia",bug:"Falha no aplicativo",accessibility:"Acessibilidade",interface:"Interface",
  code:"Código",translation:"Tradução",content:"Conteúdo didático",testing:"Teste"};
const CONTRIBUTION_STATES={received:"Recebida",reviewing:"Em análise",accepted:"Aceita",planned:"Planejada",
  implemented:"Implementada",duplicate:"Duplicada",declined:"Recusada"};
const contributionDrafts=new WeakMap();
Object.assign(UI_MESSAGES,{
  "Há palavrão no texto. Reescreva para enviar.":["There is a bad word in the text. Rewrite it to send.","Hay una palabrota en el texto. Reescríbelo para enviarlo."],
  "Há palavrão no nome. Escolha outro.":["There is a bad word in the name. Choose another one.","Hay una palabrota en el nombre. Elige otro."],
  "Há palavrão nesta sugestão. Ela fica só com você e a equipe.":["There is a bad word in this suggestion. Only you and the team can see it.","Hay una palabrota en esta sugerencia. Solo la ven tú y el equipo."],
  "Minhas":["Mine","Mías"],
  "Sugestões":["Suggestions","Sugerencias"],
  "Ordem":["Order","Orden"],
  "Mais votadas":["Most voted","Más votadas"],
  "Votos":["Votes","Votos"],
  "A favor":["In favor","A favor"],
  "Contra":["Against","En contra"],
  "{count} a favor":["{count} in favor","{count} a favor"],
  "{count} contra":["{count} against","{count} en contra"],
  "Ler tudo":["Read all","Leer todo"],
  "Votação encerrada":["Voting closed","Votación cerrada"],
  "Não deu para confirmar o seu voto. Toque de novo.":["Your vote could not be confirmed. Tap again.","No se pudo confirmar tu voto. Toca de nuevo."],
  "Mais novas":["Newest","Más nuevas"],
  "Nenhuma sugestão na Comunidade ainda. Envie a primeira.":["No suggestions in the Community yet. Send the first one.","Todavía no hay sugerencias en la Comunidad. Envía la primera."],
  "Mais sugestões":["More suggestions","Más sugerencias"],
  "Sua sugestão":["Your suggestion","Tu sugerencia"],
  "Esta sugestão mudou. A lista foi atualizada.":["This suggestion has changed. The list was updated.","Esta sugerencia cambió. La lista se actualizó."],
  "Mostrar na Comunidade":["Show in the Community","Mostrar en la Comunidad"],
  "Tirar da Comunidade":["Remove from the Community","Quitar de la Comunidad"],
  "Só você e a equipe veem.":["Only you and the team can see it.","Solo la ven tú y el equipo."],
  "Esperando a equipe ler antes de aparecer na Comunidade.":["Waiting for the team to read it before it appears in the Community.","Esperando a que el equipo la lea antes de aparecer en la Comunidad."],
  "Na Comunidade.":["In the Community.","En la Comunidad."],
  "Mostrar esta sugestão na Comunidade?":["Show this suggestion in the Community?","¿Mostrar esta sugerencia en la Comunidad?"],
  "Quem tem conta vai ver a sugestão e os votos. O seu nome e a resposta da equipe não aparecem.":["People with an account will see the suggestion and the votes. Your name and the reply of the team are not shown.","Quien tiene cuenta verá la sugerencia y los votos. Tu nombre y la respuesta del equipo no aparecen."],
  "Deixar os outros verem e votarem":["Let others see it and vote","Dejar que otros la vean y voten"],
  "Sem marcar, só a equipe lê.":["If left unchecked, only the team reads it.","Si no lo marcas, solo la lee el equipo."],
  "Não escreva telefone, e-mail nem dados de outra pessoa.":["Do not write a phone number, an email or details of another person.","No escribas teléfono, correo ni datos de otra persona."],
  "Ela chegou à equipe, mas não deu para pedir que apareça na Comunidade. Tente em Minhas.":["It reached the team, but asking to show it in the Community did not work. Try in Mine.","Llegó al equipo, pero no se pudo pedir que aparezca en la Comunidad. Inténtalo en Mías."],
  "Depois que a equipe ler, ela aparece na Comunidade.":["After the team reads it, it appears in the Community.","Cuando el equipo la lea, aparecerá en la Comunidad."]
});
/* The list of everyone (proposal 052 on the server). ready: null while nobody asked, false on a server without it, and then
   the screen is only the personal list. */
const community={ready:null,config:null,tab:"all",newest:false,mine:new Map()};
const communityRpc=(name,args,session)=>roomAuthorized("/rest/v1/rpc/lance_"+name,args,AbortSignal.timeout(12000),session);
const voteTotals=({ups,downs})=>uiText("{count} a favor",{count:ups})+" · "+uiText("{count} contra",{count:downs});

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
  panel.replaceChildren();
  if (contributionAccountContext(session,config)) {communityList(panel,session,config);return;}
  panel.innerHTML='<p class="community-intro">'+uiText("Sugira conteúdo, conte uma falha e acompanhe a resposta da equipe.")+'</p>';
  const card=document.createElement("section");card.className="settings-card community-door";panel.append(card);
  // What is missing takes the place of the card, always with something to do next.
  const instead=(...what)=>{const box=appWindows.notice(panel,...what);card.remove();return box;};
  const play={label:"Voltar para Mais",act:()=>selectTab("more")};
  const away=again=>instead({title:"Comunidade indisponível",text:"Agora não dá para falar com a equipe. O resto do app continua funcionando.",
    buttons:again?[{id:"communityAgain",label:"Tentar de novo",main:true,act:renderCommunity},play]:[play]});
  if (onlineRoom.lan||config&&!config.community||!config&&window.LanceFiles&&!window.LanceOnline) {away();return;}
  if (!config) {
    const here=communityView={element:card,session};
    card.innerHTML='<p role="status">'+uiText("Consultando…")+'</p>';
    void roomLoadConfig().catch(()=>null).then(found=>{
      if (communityView!==here||tab!=="community") return;
      onlineRoom.config??=found;
      if (onlineRoom.config) {renderCommunity();return;}
      away(true);
    });
    return;
  }
  instead({icon:"ask",title:"Entre para participar",text:"A resposta da equipe chega na sua conta. Sem conta, o resto do app funciona normalmente.",
    buttons:[{id:"communityEnter",label:"Entrar na sua conta",main:true,act:()=>{selectTab("online",{account:true,community:true});$("#ttl").focus({preventScroll:true});}}]});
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
function communityCard(item,share=null) {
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
  if (share) card.append(share);
  return card;
}
async function communityList(panel,session,config) {
  if (community.config!==config) Object.assign(community,{ready:null,config});
  if (community.ready!==false) {
    const waiting=document.createElement("section");waiting.innerHTML='<p role="status">'+uiText("Consultando…")+'</p>';panel.append(waiting);
    const here=communityView={element:waiting,session};
    const answer=await communityRpc("my_shared",{},session).then(rows=>{community.ready=Array.isArray(rows);return rows;},error=>{if (error.status===404) community.ready=false;return null;});
    if (communityView!==here||tab!=="community") return;
    waiting.remove();
    if (!contributionAccountContext(session,config)) {renderCommunity();return;}
    keepShared(answer);
    if (community.ready) {communityTabs(panel,session,config);return;}
  }
  communityMine(panel,session,config);
}
const keepShared=rows=>{community.mine=new Map((Array.isArray(rows)?rows:[]).map(row=>[row.id,{shared:row.shared===true,shown:row.shown===true,ups:Number(row.ups)||0,downs:Number(row.downs)||0}]));};
function communityTabs(panel,session,config) {
  const all=community.tab==="all", tabs=document.createElement("div");
  tabs.className="tabs learn-tabs4";tabs.setAttribute("role","group");tabs.setAttribute("aria-label",uiText("Seções"));
  for (const [id,name] of [["all","Todas"],["mine","Minhas"]]) {
    const button=document.createElement("button"), on=id===community.tab;
    button.type="button";button.className=on?"active":"";button.dataset.communityTab=id;button.setAttribute("aria-pressed",String(on));button.textContent=uiText(name);
    button.onclick=()=>{if (community.tab===id) return;community.tab=id;renderCommunityPart(panel,session,config);panel.querySelector('[data-community-tab="'+id+'"]')?.focus({preventScroll:true});};
    tabs.append(button);
  }
  panel.append(tabs);
  if (all) communityEveryone(panel,session,config);else communityMine(panel,session,config);
}
function renderCommunityPart(panel,session,config) {
  communityLeave();
  panel.replaceChildren();
  communityTabs(panel,session,config);
}
const communityStart=()=>'<div class="community-start"><p class="community-intro">'+uiText("Sugira conteúdo, conte uma falha e acompanhe a resposta da equipe.")+'</p><button type="button" class="community-main" id="communityNew">'+uiText("Nova contribuição")+'</button></div>';
function communityEveryone(panel,session,config) {
  panel.insertAdjacentHTML("beforeend",communityStart()+'<section class="community-mine"><div class="community-order"><h2>'+uiText("Sugestões")+'</h2>'+
    '<label for="communityOrder" class="sr-only">'+uiText("Ordem")+'</label><select id="communityOrder"><option value="votes">'+uiText("Mais votadas")+'</option><option value="new">'+uiText("Mais novas")+'</option></select></div>'+
    '<div id="communityItems"></div><p class="social-status" role="status"></p><button type="button" id="communityAgain" hidden>'+uiText("Tentar de novo")+'</button><button type="button" id="communityNext" hidden>'+uiText("Mais sugestões")+'</button></section>');
  const element=panel.querySelector(".community-mine"), list=element.querySelector("#communityItems"), status=element.querySelector(".social-status"), next=element.querySelector("#communityNext"), again=element.querySelector("#communityAgain"), order=element.querySelector("#communityOrder");
  const here=communityView={element,session,load}, open=()=>communityView===here&&tab==="community", shown=new Set();
  let turn=0,read=0;
  order.value=community.newest?"new":"votes";
  async function load(append=false) {
    const mark=++turn;
    if (!append) read=0;
    again.hidden=true;status.textContent=uiText("Consultando…");next.disabled=true;
    let rows=null,failure=null;
    try {rows=await communityRpc("community",{newest:community.newest,skip:read},session);} catch (error) {failure=error;}
    if (mark!==turn||!open()) return false;
    next.disabled=false;
    if (!contributionAccountContext(session,config)) {renderCommunity();return false;}
    if (!Array.isArray(rows)) {
      if (failure?.status===401||failure?.status===403) list.replaceChildren();
      status.textContent=uiText(failure instanceof TypeError?"Conexão interrompida.":failure?.name==="TimeoutError"?"A consulta demorou demais.":errorKey(failure));again.hidden=false;
      return false;
    }
    status.textContent="";
    if (!append) {shown.clear();list.replaceChildren(...(rows.length?[]:[socialEmpty("Nenhuma sugestão na Comunidade ainda. Envie a primeira.")]));}
    read+=rows.length;
    // A vote may move a suggestion between two pages: each one enters once.
    list.append(...rows.filter(row=>!shown.has(row.id)&&shown.add(row.id)).map(row=>communityVoteCard(row,{session,open,status,load})));
    next.hidden=rows.length<25;
    return true;
  }
  order.onchange=()=>{community.newest=order.value==="new";void load();};
  again.onclick=()=>load();next.onclick=()=>load(true);
  panel.querySelector("#communityNew").onclick=()=>newContribution(session,config);
  void load();
}
/* Two arrows under the text, each with its own total. The choice fills the arrow and is said by the pressed state; the
   same arrow again takes the vote back, and the other one changes it. */
function communityVoteCard(item,{session,open,status,load}) {
  const card=communityCard({...item,response:null,updated_at:item.shown_at}), description=card.querySelector(".contribution-description"), text=description.querySelector("p"), foot=document.createElement("div"), arrows=document.createElement("div"), note=document.createElement("small");
  // A short text is simply there; a long one shows the start.
  description.replaceWith(text);text.classList.add("contribution-text");
  if (item.description.length>180||item.description.split("\n").length>4) {
    const more=document.createElement("button");more.type="button";more.className="contribution-more";more.textContent=uiText("Ler tudo");more.setAttribute("aria-label",uiText("Ler tudo")+": "+item.title);
    text.classList.add("short");text.tabIndex=-1;more.onclick=()=>{text.classList.remove("short");more.remove();text.focus({preventScroll:true});};text.after(more);
  }
  foot.className="community-vote";arrows.className="community-arrows";arrows.setAttribute("role","group");arrows.setAttribute("aria-label",uiText("Votos"));
  const closed=["implemented","duplicate","declined"].includes(item.state), totals={ups:Number(item.ups)||0,downs:Number(item.downs)||0};
  let mine=Number(item.vote)||0, busy=false;
  const buttons=[[1,"up","A favor","ups"],[-1,"down","Contra","downs"]].map(([value,icon,name,total])=>{
    const button=document.createElement("button"), count=document.createElement("span");
    button.type="button";button.dataset.vote=icon;button.innerHTML=learnIcon(icon);button.append(count);button.title=uiText(name);
    // It asks for how the vote must stay, not for a change: the same request twice counts once.
    button.onclick=async()=>{
      if (busy) return;
      busy=true;button.setAttribute("aria-busy","true");status.textContent="";
      try {
        const answer=(await communityRpc("vote",{target:item.id,vote:mine===value?0:value},session))?.[0];
        if (!open()) return;
        totals.ups=Number(answer.ups)||0;totals.downs=Number(answer.downs)||0;mine=Number(answer.mine)||0;paint();
      } catch (error) {
        if (!open()) return;
        if (error.status===401) {renderCommunity();return;}
        if (["P0404","P0409","P0422"].includes(error.code)) {if (await load()&&open()) status.textContent=uiText("Esta sugestão mudou. A lista foi atualizada.");return;}
        status.textContent=uiText("Não deu para confirmar o seu voto. Toque de novo.");status.scrollIntoView({block:"nearest"});
      } finally {busy=false;button.removeAttribute("aria-busy");}
    };
    return {button,paint() {
      count.textContent=totals[total].toLocaleString(uiLanguage);button.setAttribute("aria-pressed",String(mine===value));
      button.setAttribute("aria-label",uiText(name)+", "+count.textContent+": "+item.title);
      // The own suggestion takes no vote; a closed one only lets the vote be taken back.
      button.disabled=item.mine||closed&&mine!==value;
    }};
  });
  const paint=()=>buttons.forEach(one=>one.paint());
  arrows.append(...buttons.map(one=>one.button));foot.append(arrows);
  if (item.mine||closed) {note.textContent=uiText(item.mine?"Sua sugestão":"Votação encerrada");foot.append(note);}
  paint();card.append(foot);
  return card;
}
/* What the author sees and decides about one of the own suggestions. */
function communityShare(item,session,status) {
  const box=document.createElement("div"), words=document.createElement("small"), button=document.createElement("button");
  box.className="community-vote community-sharing";button.type="button";
  const paint=()=>{
    const own=community.mine.get(item.id);
    words.textContent=!own?.shared?uiText("Só você e a equipe veem."):own.shown?uiText("Na Comunidade.")+" "+voteTotals(own):uiText("Esperando a equipe ler antes de aparecer na Comunidade.");
    button.textContent=uiText(own?.shared?"Tirar da Comunidade":"Mostrar na Comunidade");
  };
  button.onclick=async()=>{
    const share=!community.mine.get(item.id)?.shared;
    if (share&&!await appWindows.ask({title:"Mostrar esta sugestão na Comunidade?",text:"Quem tem conta vai ver a sugestão e os votos. O seu nome e a resposta da equipe não aparecem.",yes:"Mostrar na Comunidade"})) return;
    if (button.disabled||onlineRoom.session!==session) return;
    button.disabled=true;status.textContent="";
    try {
      await communityRpc("share_contribution",{target:item.id,share},session);
      community.mine.set(item.id,{shown:false,ups:0,downs:0,...community.mine.get(item.id),shared:share});paint();
    } catch (error) {status.textContent=uiText(error.code==="P0451"?"Há palavrão nesta sugestão. Ela fica só com você e a equipe.":error instanceof TypeError?"Conexão interrompida.":errorKey(error));status.scrollIntoView({block:"nearest"});}
    finally {button.disabled=false;}
  };
  paint();box.append(words,button);
  return box;
}
function communityMine(panel,session,config) {
  panel.insertAdjacentHTML("beforeend",communityStart()+
    '<section class="community-mine"><h2>'+uiText("Minhas contribuições")+'</h2><div id="communityItems"></div>'+
    '<p class="social-status" role="status"></p><button type="button" id="communityAgain" hidden>'+uiText("Tentar de novo")+'</button><button type="button" id="communityNext" hidden>'+uiText("Mais contribuições")+'</button></section>');
  const element=panel.querySelector(".community-mine"), list=element.querySelector("#communityItems"), next=element.querySelector("#communityNext"), again=element.querySelector("#communityAgain");
  const here=communityView={element,session,load};
  // socialSend asks a window whether it is still there: this one is a part of the screen.
  Object.defineProperty(element,"open",{get:()=>communityView===here&&tab==="community"});
  let before=null,fresh=false;
  async function load(append=false) {
    if (append&&!before) return false;
    again.hidden=true;
    if (!append&&community.ready&&fresh) keepShared(await communityRpc("my_shared",{},session).catch(()=>[...community.mine].map(([id,own])=>({id,...own}))));
    fresh=true;
    if (!element.open) return false;
    const result=await communitySend({type:"communityList",before:append?before:null},element,session,config);
    if (!element.open) return false;
    if (!Array.isArray(result?.items)) {again.hidden=false;return false;}
    if (!append) list.replaceChildren(...(result.items.length?[]:[socialEmpty("Você ainda não enviou contribuições.")]));
    list.append(...result.items.map(item=>communityCard(item,community.ready?communityShare(item,session,element.querySelector(".social-status")):null)));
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
  body.innerHTML='<form id="communitySubmit"><p>'+uiText(community.ready?"Não escreva telefone, e-mail nem dados de outra pessoa.":"Só a equipe lê o que você enviar.")+'</p><fieldset>'+
    '<label>'+uiText("Categoria")+'<select name="category">'+Object.entries(CONTRIBUTION_CATEGORIES).map(([key,label])=>'<option value="'+key+'">'+uiText(label)+'</option>').join("")+'</select></label>'+
    '<label>'+uiText("Título")+'<input name="title" required minlength="5" maxlength="100" placeholder="'+escapeHTML(uiText("Em poucas palavras"))+'"></label>'+
    '<label>'+uiText("Descrição")+'<textarea name="description" rows="4" required minlength="20" maxlength="2000" placeholder="'+escapeHTML(uiText("Conte o que aconteceu ou a sua ideia"))+'"></textarea></label>'+
    (community.ready?'<label class="community-share"><input type="checkbox" name="share"><span><strong>'+uiText("Deixar os outros verem e votarem")+'</strong><small>'+
      uiText("Quem tem conta vai ver a sugestão e os votos. O seu nome e a resposta da equipe não aparecem.")+" "+uiText("Sem marcar, só a equipe lê.")+'</small></span></label>':"")+'</fieldset>'+
    '<p class="social-status" role="status"></p><div class="app-window-buttons two"><button type="button" data-social-close>'+uiText("Cancelar")+'</button><button type="submit" class="main">'+uiText("Enviar")+'</button></div></form>';
  const form=body.querySelector("form"), fieldset=form.querySelector("fieldset"), status=form.querySelector(".social-status");
  const read=()=>({category:form.elements.category.value,title:form.elements.title.value,description:form.elements.description.value});
  // What was written stays for the next time, also when the window is closed without sending.
  const draft=contributionDrafts.get(session);
  if (draft) for (const [key,value] of Object.entries(draft.fields)) form.elements[key].value=value;
  if (form.elements.share) form.elements.share.checked=draft?.share===true;
  form.oninput=()=>{const kept=contributionDrafts.get(session);contributionDrafts.set(session,{...kept,fields:read(),share:form.elements.share?.checked===true});};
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
    const kept=contributionDrafts.get(session), same=JSON.stringify(sent), request=kept?.sent===same?kept.request:crypto.randomUUID(), share=form.elements.share?.checked===true;
    contributionDrafts.set(session,{fields,sent:same,request,share});
    fieldset.disabled=true;
    let confirmation;
    try {
      // What others will read is checked before it goes; what only the team reads always goes. The server checks again (054).
      if (share&&await communityRpc("rude",{texts:[sent.title,sent.description]},session).catch(()=>false)===true) {
        if (view.open) {status.textContent=uiText("Há palavrão no texto. Reescreva para enviar.");status.scrollIntoView({block:"nearest"});}
        return;
      }
      if (!view.open) return;
      confirmation=await communitySend({type:"communitySubmit",request,...sent},dialog,session,config);
    } finally {fieldset.disabled=false;}
    if (!confirmation?.id) return;
    // It is already with the team. Showing it to others is a second request, which can be made again in "Minhas".
    const asked=share&&await communityRpc("share_contribution",{target:confirmation.id,share:true},session).then(()=>true,()=>false);
    contributionDrafts.delete(session);view.close();
    if (communityView?.session!==session) return;
    if (community.ready&&community.tab!=="mine") {community.tab="mine";renderCommunity();}
    appNotice.show({title:uiText("Contribuição recebida"),body:uiText(!share?"A resposta da equipe aparece aqui.":asked?"Depois que a equipe ler, ela aparece na Comunidade.":"Ela chegou à equipe, mas não deu para pedir que apareça na Comunidade. Tente em Minhas."),icon:asked||!share?"check":"alert"});
    await communityView.load?.();
  };
  form.elements.category.focus({preventScroll:true});
}
