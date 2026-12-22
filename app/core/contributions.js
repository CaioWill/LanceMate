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
function openContributions() {
  const session=onlineRoom.session,config=onlineRoom.config;
  if (!contributionAccountContext(session,config)) return;
  const modal=openSocialDialog("Contribuições");
  modal.classList.add("social-b32","community-b32");
  modal.querySelector(".social-content").innerHTML='<p class="social-intro">'+uiText("Ajude a melhorar o LanceMate com ideias, relatos de falhas, traduções ou conteúdo didático.")+'</p>'+
    '<form id="communitySubmit"><fieldset class="social-section"><legend>'+uiText("Enviar contribuição")+'</legend>'+
    '<p class="social-help">'+uiText("A equipe recebe o texto de forma privada. Para vulnerabilidades, procure o mantenedor por um canal privado.")+'</p>'+
    '<p>'+uiText("A categoria descreve o tipo da contribuição, não necessariamente a área afetada.")+" "+uiText("Indique a área afetada e o que aconteceu na descrição, quando souber.")+'</p>'+'<label>'+uiText("Categoria")+'<select name="category">'+Object.entries(CONTRIBUTION_CATEGORIES)
      .map(([key,label])=>'<option value="'+key+'">'+uiText(label)+'</option>').join("")+'</select></label>'+
    '<label>'+uiText("Título da contribuição")+'<input name="title" required minlength="5" maxlength="100"></label>'+
    '<label>'+uiText("Descrição")+'<textarea name="description" rows="4" required minlength="20" maxlength="2000"></textarea></label>'+
    '<button class="social-primary" type="submit">'+uiText("Enviar contribuição")+'</button></fieldset></form>'+
    '<section class="social-section"><div class="social-section-heading"><h3>'+uiText("Minhas contribuições")+'</h3></div><button type="button" id="communityReload">'+uiText("Atualizar lista")+'</button>'+
    '<div id="communityItems"></div><button type="button" id="communityNext" hidden>'+uiText("Mais contribuições")+'</button></section>';
  const form=modal.querySelector("#communitySubmit"), controls=form.querySelector("fieldset");
  const list=modal.querySelector("#communityItems"), next=modal.querySelector("#communityNext");
  const status=modal.querySelector(".social-status");
  const draft=contributionDrafts.get(session);
  if (draft) for (const [key,value] of Object.entries(draft.fields)) form.elements[key].value=value;
  let before=null;
  const sameAccount=()=>contributionAccountContext(session,config);
  let denied=false;
  const send=async action=>{
    if(denied||!sameAccount()){if(modal.open)modal.close();return null;}
    const result=await socialSend(action,modal,"?community=1",error=>{
      if(error.status===401||error.status===403){
        denied=true;
        modal.querySelector(".social-content").replaceChildren();
      }
    });
    if(!sameAccount()){if(modal.open)modal.close();return null;}
    return result;
  };
  const load=async (append=false)=>{
    if (append&&!before) return false;
    const result=await send({type:"communityList",before:append?before:null});
    if (!Array.isArray(result?.items)) return false;
    if (!append) list.replaceChildren();
    if (!append&&!result.items.length) {
      const empty=socialEmpty("Você ainda não enviou contribuições.");
      list.append(empty);
    }
    for (const item of result.items) {
      const card=document.createElement("article");card.className="social-record contribution-record";
      const title=document.createElement("h4"), state=document.createElement("p"), description=document.createElement("p");
      title.textContent=item.title;
      const label=Object.hasOwn(CONTRIBUTION_STATES,item.state)?uiText(CONTRIBUTION_STATES[item.state]):uiText("Indisponível");
      state.className="contribution-state";
      const date=new Date(item.updated_at);
      state.textContent=label+(Number.isFinite(date.getTime())?" · "+date.toLocaleDateString(uiLanguage):"");
      description.className="contribution-description";description.textContent=item.description;
      card.append(title,state);
      if(Object.hasOwn(CONTRIBUTION_CATEGORIES,item.category)){
        const category=document.createElement("p");category.className="contribution-category";
        category.textContent=uiText(CONTRIBUTION_CATEGORIES[item.category]);card.append(category);
      }
      card.append(description);
      if (item.response) {
        const reply=document.createElement("p");reply.className="contribution-reply";
        reply.textContent=uiText("Resposta da equipe")+" · "+item.response;
        card.append(reply);
      }
      list.append(card);
    }
    before=result.items.at(-1)?.id;
    next.hidden=result.items.length!==25;
    return true;
  };
  modal.querySelector("#communityReload").onclick=()=>load();
  next.onclick=()=>load(true);
  form.onsubmit=async event=>{
    event.preventDefault();
    if (!modal.open||!sameAccount()||denied||socialWork.has(modal)) return;
    const fields={category:form.elements.category.value,title:form.elements.title.value.trim(),
      description:form.elements.description.value.trim()};
    if (fields.title.length<5||fields.description.length<20) {
      status.textContent=uiText("Confira os dados da contribuição.");
      return;
    }
    const previous=contributionDrafts.get(session);
    const unchanged=previous&&Object.keys(fields).every(key=>previous.fields[key]===fields[key]);
    const request=unchanged?previous.request:crypto.randomUUID();
    contributionDrafts.set(session,{fields,request});
    controls.disabled=true;
    let confirmation;
    try { confirmation=await send({type:"communitySubmit",request,...fields}); }
    finally { controls.disabled=false; }
    if (!confirmation?.id) return;
    contributionDrafts.delete(session);
    form.reset();
    const listed=await load();
    if (listed) status.textContent=uiText("Contribuição recebida.");
  };
  void load();
}
