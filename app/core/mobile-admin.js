/* SPDX-License-Identifier: AGPL-3.0-only */
const ADMIN_PANELS=[
  ["reports","reports.review","Denúncias"],
  ["contributions","community.review","Contribuições"],
  ["audit","audit.read","Registro de operações"]
];
const ADMIN_ROLES={owner:"Proprietário",administrator:"Administrador",moderator:"Moderador"};
const ADMIN_DECISIONS={open:"Em análise",dismissed:"Arquivada",substantiated:"Confirmada na triagem"};
const ADMIN_CATEGORIES={abuse:"Abuso",fair_play:"Jogo limpo",other:"Outro"};
const ADMIN_UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
let adminView;

function adminNode(tag,text) {
  const node=document.createElement(tag);
  if (text!==undefined) node.textContent=text;
  return node;
}

function adminButton(text,action) {
  const button=adminNode("button",uiText(text));
  button.type="button";
  button.onclick=action;
  return button;
}

// Presentation only: the server remains the source of access and permissions.
function adminActions(...buttons) {
  const group=adminNode("div");group.className="admin-mobile-actions";group.append(...buttons);return group;
}
function adminActive(view,key) {
  for(const button of view.commands.querySelectorAll("button[data-admin-key]")){
    if(button.dataset.adminKey===key)button.setAttribute("aria-current","true");
    else button.removeAttribute("aria-current");
  }
}
function adminCommand(view,key,label,action) {
  const button=adminButton(label,action);button.dataset.adminKey=key;return button;
}
function adminSectionHeading(key) {
  const heading=adminNode("h2",uiText(ADMIN_PANELS.find(([id])=>id===key)?.[2]||"Capacidade e alertas"));
  heading.className="admin-section-heading";return heading;
}

function adminDisclosure(label,...nodes){
 const details=adminNode("details");details.className="admin-mobile-disclosure";if(label==="Detalhes técnicos"||label==="Detalhes da operação"){details.dataset.technical="true";details.open=adminView?.mode==="advanced";}const body=adminNode("div");body.className="admin-detail-body";body.append(...nodes);details.append(adminNode("summary",uiText(label)),body);return details;
}
function adminModeValue(){try{return localStorage.getItem("lm-mobile-admin-view")==="advanced"?"advanced":"simple";}catch(_){return "simple";}}
function adminOverview(view){
 if(view!==adminView||!view.allowed)return;
 clearInterval(view.capacityTimer);view.capacityTimer=null;view.request=null;view.key="overview";adminActive(view,"overview");
 view.status.textContent="";view.refreshingOverview=false;view.overviewButton.hidden=true;view.queue.classList.remove("capacity-panel");renderAdminOverview(view);
}
function renderAdminOverview(view){
 view.queue.replaceChildren(adminNode("h2",uiText("Visão geral")),adminNode("p",uiText("Suas responsabilidades")),adminNode("p",uiText("A consulta não é uma contagem global nem uma confirmação de disponibilidade geral.")));
 const grid=adminNode("div");grid.className="admin-mobile-overview";
 for(const [key,,label] of view.allowed){
  const card=adminNode("article");card.className="settings-card admin-overview-card";card.append(adminNode("h3",uiText(label)),adminNode("p",uiText(({reports:"Consulte as denúncias e registre decisões humanas.",contributions:"Avalie contribuições e responda ao autor.",audit:"Consulte mudanças administrativas registradas.",capacity:"Confira alertas e medições disponíveis."})[key])));
  const data=view.overview.get(key);
  if(!data)card.append(adminNode("p",uiText("Não consultado")));
  else if(data.loading)card.append(adminNode("p",uiText("Carregando…")));
  else if(data.error)card.append(adminNode("p",uiText("Não foi possível concluir a operação.")));
  else if(key==="capacity"){
   card.append(adminNode("p",uiText("Alertas não lidos: {number}",{number:data.unread})),adminNode("p",uiText("Medições atuais: {current} de {total}",{current:data.current,total:data.total})),adminNode("p",uiText("Críticos ou esgotados: {number}",{number:data.critical})));
  }else{
   card.append(adminNode("p",key==="reports"?uiText("Em análise nos registros carregados: {number}",{number:data.pending}):key==="contributions"?uiText("Amostra da fila {state}: {number}",{state:uiText(CONTRIBUTION_STATES[data.state]),number:data.count}):uiText("Registros carregados nesta consulta: {number}",{number:data.count})));
   if(key==="audit"&&data.latest)card.append(adminNode("p",uiText("Última atividade carregada")+": "+adminDate(data.latest)));
  }
  if(data?.at)card.append(adminNode("p",uiText("Última consulta: {date}",{date:adminDate(data.at)})));
  const open=adminButton("Consultar área",()=>key==="capacity"?adminLoadCapacity(view):adminLoad(view,key));open.textContent=uiText("Abrir {area}",{area:uiText(label)});card.append(open);grid.append(card);
 }
 const refresh=adminButton("Atualizar visão geral",()=>adminRefreshOverview(view));refresh.className="admin-overview-refresh";refresh.disabled=Boolean(view.refreshingOverview);view.queue.append(refresh);
 view.queue.append(grid);
 const content=adminNode("section");content.className="settings-card content-review-notice";content.id="contentReviewNotice";
 content.append(adminNode("h3",uiText("Central de Revisão de Conteúdo")),adminNode("p",uiText("A revisão curricular está indisponível. As permissões de contribuições textuais não autorizam edição ou publicação curricular.")));
 view.queue.append(content);
}
function adminListArgs(view,key,cursor){
 return key==="reports"?{before_case:cursor}:key==="contributions"?{queue_state:view.communityState||"received",before_id:cursor}:{before_id:cursor};
}
function adminListSummary(rows,state,prior={}){
 return {count:(prior.count||0)+rows.length,pending:(prior.pending||0)+rows.filter(r=>r.decision==="open").length,state,latest:prior.latest||rows[0]?.at,at:Date.now()};
}
function adminCapacitySummary(data){
 if(!data||!Array.isArray(data.resources))throw Error("capacity payload");
 return {unread:data.unread,current:data.resources.filter(r=>r.availability==="fresh").length,total:data.resources.length,critical:data.resources.filter(r=>r.availability==="fresh"&&r.level>=3).length,at:Date.now()};
}
async function adminRefreshOverview(view){
 if(view!==adminView||view.key!=="overview"||!view.allowed||view.refreshingOverview)return;
 const request=Symbol();view.request=request;view.refreshingOverview=true;
 const active=()=>view===adminView&&view.request===request&&view.key==="overview";
 for(const [key] of [...view.allowed]){
  if(!active())return;
  view.overview.set(key,{loading:true});renderAdminOverview(view);
  try{
   if(key==="capacity"&&window.LanceOnline){view.overview.set(key,{error:true});continue;}
   const args=key==="capacity"?{}:adminListArgs(view,key);
   const result=await adminRPC(view,key,args);
   if(!active())return;
   if(key!=="capacity"&&!Array.isArray(result))throw Error("admin list");
   view.overview.set(key,key==="capacity"?adminCapacitySummary(result):adminListSummary(result,args.queue_state));
  }catch(error){
   if(!active())return;
   if(error.status===401||error.status===403||error.code==="42501"){view.refreshingOverview=false;adminFailure(view,error);return;}
   view.overview.set(key,{error:true});
  }
 }
 if(active()){view.refreshingOverview=false;renderAdminOverview(view);view.queue.querySelector(".admin-overview-refresh")?.focus({preventScroll:true});}
}
function adminSetMode(view,mode,persist=false){
 if(view!==adminView)return;
 view.mode=mode==="advanced"?"advanced":"simple";
 view.modeSelect.value=view.mode;view.queue.dataset.adminMode=view.mode;
 for(const node of view.queue.querySelectorAll("details[data-technical],.capacity-technical"))node.open=view.mode==="advanced";
 if(persist)try{localStorage.setItem("lm-mobile-admin-view",view.mode);}catch(_){}
 if(view.mode==="simple"&&view.key==="overview")return adminOverview(view);
 if(view.key==="overview"&&view.mode==="advanced"&&view.allowed?.length){
   const key=view.allowed[0][0];return key==="capacity"?adminLoadCapacity(view):adminLoad(view,key);
 }
}
const ADMIN_CONTRIBUTION_TYPES={idea:"Ideia",bug:"Falha no aplicativo",accessibility:"Acessibilidade",interface:"Interface",code:"Código",translation:"Tradução",content:"Conteúdo didático",testing:"Teste"};
function adminCategoryFilter(view){
 const select=view.queue.querySelector(".admin-mobile-category"),records=[...view.queue.querySelectorAll(".admin-mobile-record")];
 if(!select)return;
 for(const record of records)record.hidden=Boolean(select.value&&record.dataset.category!==select.value);
 view.queue.querySelector(".admin-mobile-filter-empty").hidden=!(records.length&&records.every(r=>r.hidden));
}

function stopMobileAdmin() {
  clearInterval(adminView?.capacityTimer);
  adminView?.lifecycle.abort();
  adminView=null;
  $("#moreAdmin").hidden=true;
  $("#mobileAdmin").replaceChildren();
}

function adminRPC(view,name,body={}) {
  const signal=AbortSignal.any([view.lifecycle.signal,AbortSignal.timeout(12000)]);
  return roomAuthorized("/rest/v1/rpc/lance_admin_"+name,body,signal,view.session);
}

async function renderMore() {
  const view={session:onlineRoom.lan?null:onlineRoom.session,lifecycle:new AbortController()};
  adminView=view;
  $("#moreAdmin").hidden=true;
  if (!view.session||!onlineRoom.config) return;
  try {
    const factors=await adminRPC(view,"entry");
    if (view!==adminView||!Array.isArray(factors)) return;
    view.factors=factors.map(factor=>factor?.factor_id).filter(id=>typeof id==="string"&&ADMIN_UUID.test(id));
    $("#moreAdmin").hidden=!view.factors.length;
  } catch (_) { /* Offline or unavailable. Keep the entry hidden. */ }
}

function openMobileAdmin() {
  const view=adminView;
  if (tab!=="more"||view?.session!==onlineRoom.session||!view?.factors?.length) return;
  tab="admin";
  draw();
  $("#ttl").focus({preventScroll:true});
  const panel=$("#mobileAdmin");
  view.status=adminNode("p");
  view.status.setAttribute("role","status");
  view.commands=adminNode("div");
  view.commands.className="admin-mobile-nav";
  view.commands.setAttribute("role","group");
  view.commands.setAttribute("aria-label",uiText("Áreas administrativas"));
  view.identity=adminNode("div");
  view.identity.className="settings-card admin-mobile-session";
  view.identity.hidden=true;
  view.roleLabel=adminNode("h2");
  view.identity.append(view.roleLabel,adminNode("p",uiText("Permissões verificadas pelo servidor a cada operação.")));
  view.overview=new Map();
  view.mode=adminModeValue();
  const modeLabel=adminNode("label",uiText("Apresentação"));modeLabel.className="settings-card admin-mobile-mode";modeLabel.hidden=true;
  view.modeSelect=adminNode("select");
  for(const [value,key] of [["simple","Visão geral"],["advanced","Modo avançado"]])view.modeSelect.add(new Option(uiText(key),value));
  view.modeSelect.value=view.mode;modeLabel.append(view.modeSelect);
  view.modeSelect.onchange=()=>adminSetMode(view,view.modeSelect.value,true);
  const overviewButton=adminButton("Voltar à visão geral",()=>adminOverview(view));overviewButton.hidden=true;
  view.overviewButton=overviewButton;view.modeLabel=modeLabel;
  view.queue=adminNode("div");
  view.queue.className="admin-queue";
  const back=adminButton("Voltar a Mais",()=>selectTab("more"));
  back.className="admin-mobile-back";
  panel.replaceChildren(back,view.identity,modeLabel,view.status,overviewButton,view.commands,view.queue);
  adminVerifyForm(view,async()=> {
    const [access]=await adminRPC(view,"access");
    if (!Object.hasOwn(ADMIN_ROLES,access?.member_role)||!Array.isArray(access.permissions)) {
      const error=new Error();
      error.status=403;
      throw error;
    }
    const allowed=ADMIN_PANELS.filter(([,permission])=>access.permissions.includes(permission));
    view.identity.hidden=false;
    view.roleLabel.textContent=uiText(ADMIN_ROLES[access.member_role]);
    view.status.textContent="";
    view.commands.replaceChildren(...allowed.map(([key,,label])=>adminCommand(view,key,label,()=>adminLoad(view,key))));
    view.capacityOwner=access.member_role==="owner";
    if(view.capacityOwner)view.commands.append(adminCommand(view,"capacity","Capacidade e alertas",()=>adminLoadCapacity(view)));
    view.allowed=[...allowed,...(view.capacityOwner?[["capacity",null,"Capacidade e alertas"]]:[])];
    view.modeLabel.hidden=view.overviewButton.hidden=!view.allowed.length;
    view.queue.dataset.adminMode=view.mode;
    if(view.allowed.length){
      if(view.mode==="simple")adminOverview(view);
      else if(allowed.length)await adminLoad(view,allowed[0][0]);
      else await adminLoadCapacity(view);
    }else {view.queue.replaceChildren();view.status.textContent=uiText("Acesso administrativo indisponível.");}
  });
}

async function adminElevate(view,factor,code) {
  const session=view.session;
  const path="/auth/v1/factors/"+factor;
  if (session.refreshing || (session.refreshToken&&Date.now()+30000>=session.expiresAt)) await roomRefreshSession(session);
  view.lifecycle.signal.throwIfAborted();
  const operation=(async()=>{
    const challenge=await roomFetch(path+"/challenge",{},AbortSignal.timeout(10000),session.token);
    view.lifecycle.signal.throwIfAborted();
    if (typeof challenge?.id!=="string"||!ADMIN_UUID.test(challenge.id)) throw new Error();
    // Verification can rotate the refresh token. Complete and adopt it even
    // when the view closes, sharing the exchange with refresh and sign-out.
    const used=session.refreshToken;
    const result=await roomFetch(path+"/verify",{challenge_id:challenge.id,code},AbortSignal.timeout(10000),session.token);
    const updated=roomSession(result);
    if (!updated.refreshToken||updated.userId!==session.userId) throw new Error();
    Object.assign(session,updated);
    await accountSession.rotate(used,accountGrant(session));
  })();
  const wait=operation.catch(()=>{});
  session.refreshing=wait;
  try {await operation;}
  finally {if (session.refreshing===wait) delete session.refreshing;}
}

function adminVerifyForm(view,continueAction,context) {
  view.request=null;view.queue.classList.remove("capacity-panel");
  const form=adminNode("form");
  form.className="settings-card auth-surface admin-form";
  const title=adminNode("h2",uiText("Confirme no autenticador"));
  const factors=adminNode("select");
  factors.setAttribute("aria-label",uiText("Autenticador"));
  view.factors.forEach((id,index)=>factors.add(new Option(uiText("Autenticador {number}",{number:index+1}),id)));
  factors.hidden=view.factors.length===1;
  const label=adminNode("label",uiText("Código de seis dígitos"));
  const code=adminNode("input");
  code.type="text";
  code.inputMode="numeric";
  code.autocomplete="one-time-code";
  code.required=true;
  code.pattern="[0-9]{6}";
  code.maxLength=6;
  label.append(code);
  const submit=adminNode("button",uiText("Confirmar com autenticador"));
  submit.type="submit";submit.className="admin-primary";
  const cancel=adminButton("Cancelar",()=>{
    enableCommands();
    if (context) adminLoad(view,view.key);
    else selectTab("more");
  });
  if (context) form.append(adminNode("p",context));
  form.append(title,factors,label,adminActions(submit,cancel));
  view.queue.replaceChildren(form);
  const commandButtons=[...view.commands.querySelectorAll("button"),view.overviewButton,view.modeSelect];
  const enableCommands=()=>commandButtons.forEach(button=>{button.disabled=false;});
  commandButtons.forEach(button=>{button.disabled=true;});
  code.focus();
  form.onsubmit=async event=>{
    event.preventDefault();
    if (submit.disabled||!view.factors.includes(factors.value)) return;
    submit.disabled=cancel.disabled=true;
    const value=code.value;
    code.value="";
    view.status.textContent=uiText("Verificando…");
    try {
      await adminElevate(view,factors.value,value);
    } catch (_) {
      if (view!==adminView) return;
      view.status.textContent=uiText("Confira o código atual ou tente novamente.");
      submit.disabled=cancel.disabled=false;
      code.focus();
      return;
    }
    if (view!==adminView) return;
    enableCommands();
    try {await continueAction();}
    catch (error) {if (view===adminView) adminFailure(view,error);}
  };
}

function adminFailure(view,error) {
  const denied=error.status===401||error.status===403||error.code==="42501";
  view.status.textContent=uiText(error.status===401?"Sua sessão expirou. Entre novamente.":denied?"Acesso administrativo indisponível.":(error.code==="PGRST202"||error.status===404&&error.code!=="P0404")?"O painel ainda não está habilitado neste projeto.":error.code==="P0404"?"O registro já não está disponível.":error.code==="P0409"?
    "O registro mudou. Atualize a lista antes de decidir.":error.code==="P0422"?
    "Outra pessoa da equipe precisa revisar esta contribuição.":"Não foi possível concluir a operação.");
  view.queue.replaceChildren();
  if(view.key)view.overview?.set(view.key,{error:true});
  if (denied) {view.commands.replaceChildren();view.identity.hidden=true;view.modeLabel.hidden=view.overviewButton.hidden=true;view.allowed=null;view.overview.clear();}
}

function adminDate(value) {
  const date=new Date(value);
  return value&&Number.isFinite(date.getTime())?date.toLocaleString(uiLanguage):"";
}

async function adminLoad(view,key,cursor,append=false) {
  clearInterval(view.capacityTimer);view.capacityTimer=null;
  const request=Symbol();
  view.request=request;
  if(!view.allowed?.some(([id])=>id===key))return false;
  view.key=key;view.refreshingOverview=false;view.overviewButton.hidden=false;
  view.queue.classList.remove("capacity-panel");
  adminActive(view,key);
  view.status.textContent=uiText("Carregando…");
  const active=()=>view===adminView&&view.request===request;
  if (!append) view.queue.replaceChildren();
  const args=adminListArgs(view,key,cursor);
  try {
    const rows=await adminRPC(view,key,args);
    if (!active()) return;
    if (!Array.isArray(rows)) throw new Error();
    const prior=append?(view.overview.get(key)||{}):{};view.overview.set(key,adminListSummary(rows,args.queue_state,prior));
    view.status.textContent=rows.length?"":uiText("Nenhum registro nesta lista.");
    if(!append)view.queue.append(adminSectionHeading(key));
    if (key==="contributions"&&!append) {
      const filter=adminNode("label",uiText("Estado da contribuição"));
      const select=adminNode("select");
      for (const [value,label] of Object.entries(CONTRIBUTION_STATES)) select.add(new Option(uiText(label),value));
      select.value=args.queue_state;
      select.onchange=()=>{view.communityState=select.value;adminLoad(view,key);};
      filter.append(select);
      filter.className="settings-card admin-mobile-filter";
      view.queue.append(filter);
      const categoryLabel=adminNode("label",uiText("Filtrar categoria nos registros carregados"));categoryLabel.className="settings-card admin-mobile-filter";
      const categories=adminNode("select");categories.className="admin-mobile-category";categories.add(new Option(uiText("Todas as categorias"),""));
      for(const [value,label] of Object.entries(ADMIN_CONTRIBUTION_TYPES))categories.add(new Option(uiText(label),value));
      categoryLabel.append(categories);categories.onchange=()=>adminCategoryFilter(view);
      const empty=adminNode("p",uiText("Nenhum registro carregado corresponde ao filtro."));empty.className="admin-mobile-filter-empty";empty.hidden=true;
      view.queue.append(categoryLabel,adminDisclosure("Detalhes técnicos",adminNode("p",uiText("A categoria descreve o tipo da contribuição, não necessariamente a área afetada."))),empty);
    }
    for (const record of rows) view.queue.append(adminRecord(view,key,record));
    if (rows.length===(key==="contributions"?25:50)) {
      const last=rows.at(-1);
      const more=adminButton("Carregar mais",()=>{
        more.remove();
        adminLoad(view,key,key==="reports"?last.case_id:last.id,true);
      });
      more.className="admin-mobile-more";view.queue.append(more);
    }
    if(key==="contributions")adminCategoryFilter(view);
    return true;
  } catch (error) {if (active()) adminFailure(view,error);return false;}
}

async function adminLoadCapacity(view){
 if(view!==adminView||!view.capacityOwner||!view.allowed?.some(([key])=>key==="capacity"))return;
 const request=Symbol();view.request=request;view.key="capacity";view.refreshingOverview=false;view.overviewButton.hidden=false;adminActive(view,"capacity");
 const active=()=>view===adminView&&view.request===request;
 view.queue.replaceChildren();view.status.textContent=uiText("Carregando…");
 if(window.LanceOnline){
  view.overview.set("capacity",{error:true});view.status.textContent=capacityText("capacity_error",uiLanguage);return;
 }
 try{
  const data=await adminRPC(view,"capacity");
  if(!active())return;
  view.overview.set("capacity",adminCapacitySummary(data));
  renderCapacityAdmin(view.queue,data,{locale:uiLanguage,refresh:()=>adminLoadCapacity(view),
   read:async target_id=>{
    if(!active())return;
    try{await adminRPC(view,"capacity_read",{target_id});if(active())await adminLoadCapacity(view);}
    catch(error){if(active())adminFailure(view,error);}
   }});
  view.queue.dataset.adminMode=view.mode;for(const node of view.queue.querySelectorAll(".capacity-technical"))node.open=view.mode==="advanced";
  view.status.textContent=capacityText("unread",uiLanguage)+": "+data.unread;
  if(!view.capacityTimer)view.capacityTimer=setInterval(()=>{
   if(view===adminView&&view.key==="capacity"&&!document.hidden&&!view.queue.contains(document.activeElement))void adminLoadCapacity(view);
  },120000);
 }catch(error){
  if(active()){
   clearInterval(view.capacityTimer);view.capacityTimer=null;
   view.queue.replaceChildren();view.status.textContent=capacityText("capacity_error",uiLanguage);
   view.overview.set("capacity",{error:true});
   if(error.status===401||error.status===403||error.code==="42501"){view.commands.replaceChildren();view.identity.hidden=true;view.modeLabel.hidden=view.overviewButton.hidden=true;view.allowed=null;view.overview.clear();}
  }
 }
}
const ADMIN_CONTRIBUTION_TRANSITIONS={
  received:["reviewing","duplicate","declined"],reviewing:["accepted","duplicate","declined"],
  accepted:["planned","implemented","reviewing"],planned:["implemented","reviewing"],
  implemented:["reviewing"],duplicate:["reviewing"],declined:["reviewing"]
};
const ADMIN_EVENTS={"owner.bootstrap":"Atribuição de propriedade","owner.recover":"Recuperação de propriedade",
  "staff.change":"Mudança de função","report.review":"Revisão de denúncia","community.review":"Revisão de contribuição"};

function adminRecord(view,key,record) {
  const item=adminNode("article");
  item.className="settings-card admin-mobile-record";
  if (key==="audit") {
    item.append(adminNode("h3",uiText(Object.hasOwn(ADMIN_EVENTS,record.action)?ADMIN_EVENTS[record.action]:"Operação administrativa")),
      adminNode("p",uiText("Área: {area}",{area:uiText(record.action.startsWith("staff.")?"Equipe":record.action.startsWith("report.")?"Denúncias":record.action.startsWith("community.")?"Contribuições":record.action.startsWith("capacity.")?"Capacidade e alertas":"Registro de operações")})+" · "+adminDate(record.at)),
      adminDisclosure("Detalhes da operação",adminNode("p",uiText("Registro {number}",{number:record.id})),adminNode("p",uiText("Responsável: {id}",{id:record.actor??record.details?.database_role??"—"})),adminNode("p",uiText("Referência: {id}",{id:record.subject}))));
    const d=record.details;
    if(record.action==="staff.change"&&d){
      const describe=m=>m?.role?uiText(({...ADMIN_ROLES,contributor:"Colaborador"})[m.role]||"Indisponível")+" · "+(Array.isArray(m.permissions)?m.permissions.map(p=>uiText(({"reports.review":"Revisar denúncias","community.review":"Revisar contribuições","audit.read":"Consultar auditoria"})[p]||"Indisponível")).join(", "):"—"):uiText("Fora da equipe");
      item.append(adminNode("p",describe(d.before)+" → "+describe(d.after)));
    }
    if(record.action==="owner.recover"&&d)item.querySelector("details").append(adminNode("p",uiText("Conta anterior {id}",{id:d.previous_owner})),adminNode("p",uiText("Registro {id}",{id:d.incident})));
    if(record.action==="community.review"&&d)item.append(adminNode("p",uiText(CONTRIBUTION_STATES[d.before]||"Indisponível")+" → "+uiText(CONTRIBUTION_STATES[d.after]||"Indisponível")));
    if(record.action==="report.review"&&d)item.append(adminNode("p",uiText(ADMIN_DECISIONS[d.decision]||"Indisponível")));
    return item;
  }
  const report=key==="reports";
  const labels=report?ADMIN_DECISIONS:CONTRIBUTION_STATES;
  const state=report?record.decision:record.state;
  item.append(adminNode("h3",report?uiText(Object.hasOwn(ADMIN_CATEGORIES,record.category)?ADMIN_CATEGORIES[record.category]:"Denúncia"):record.title),
    adminNode("p",uiText((Object.hasOwn(labels,state)?labels[state]:"Indisponível"))+" · "+adminDate(report?record.created_at:record.submitted_at)),
    adminNode("h4",uiText(report?"Relato original":"Descrição original")),adminNode("p",report?record.note:record.description));
  if(!report){
   item.dataset.category=record.category;
   item.insertBefore(adminNode("p",uiText(ADMIN_CONTRIBUTION_TYPES[record.category]||"Indisponível")+" · "+uiText("Área afetada: não registrada em campo próprio")),item.children[2]);
   item.append(adminDisclosure("Detalhes técnicos",adminNode("p",record.id),adminNode("p",uiText("O sistema ainda não registra encaminhamento formal ou histórico completo de contribuições."))));
  }
  item.children[1].className="admin-mobile-meta";
  const previous=report?record.rationale:record.response;
  if (previous) {
    const context=adminNode("div");context.className="admin-mobile-previous";
    context.append(adminNode("h4",uiText(report?"Justificativa":"Resposta anterior")),adminNode("p",previous));item.append(context);
  }
  if (report) {
    item.append(adminDisclosure("Detalhes técnicos",adminNode("p",uiText("Conta denunciada: {id}",{id:record.reported})),adminNode("p",record.case_id)));
    if (record.revision>0) {
      const history=adminNode("details");
      const revisions=adminNode("ol");
      const historyBody=adminNode("div");historyBody.className="admin-detail-body";historyBody.append(revisions);
      history.append(adminNode("summary",uiText("Decisões anteriores")),historyBody);
      let busy=false, cursor;
      const load=async()=>{
        if (busy) return;
        busy=true;
        try {
          const rows=await adminRPC(view,"report_history",{target_case:record.case_id,before_revision:cursor});
          if (!history.isConnected) return;
          more.remove();
          for (const row of rows) revisions.append(adminNode("li",
            uiText(Object.hasOwn(ADMIN_DECISIONS,row.decision)?ADMIN_DECISIONS[row.decision]:"Indisponível")+" · "+
            adminDate(row.decided_at)+" — "+row.rationale));
          if (rows.length===50) {
            cursor=rows.at(-1).revision;
            historyBody.append(more);
          }
        } catch (error) {if (history.isConnected) adminFailure(view,error);}
        finally {busy=false;}
      };
      const more=adminButton("Carregar mais",load);
      history.addEventListener("toggle",()=>{if (history.open&&!revisions.children.length) load();});
      item.append(history);
    }
  }
  const transitions=report?(state==="open"?["dismissed","substantiated"]:Object.hasOwn(ADMIN_DECISIONS,state)?["open"]:[]):Object.hasOwn(ADMIN_CONTRIBUTION_TRANSITIONS,state)?ADMIN_CONTRIBUTION_TRANSITIONS[state]:[];
  if (transitions?.length) item.append(adminButton("Revisar",()=>adminReview(view,report,record,labels,transitions)));
  return item;
}

function adminReview(view,report,record,labels,transitions) {
  view.request=null;
  const form=adminNode("form");
  form.className="settings-card admin-form";
  const choice=adminNode("label",uiText("Decisão"));
  const select=adminNode("select");
  transitions.forEach(value=>select.add(new Option(uiText(labels[value]),value)));
  choice.append(select);
  const label=adminNode("label",uiText(report?"Justificativa":"Resposta ao autor"));
  const reason=adminNode("textarea");
  reason.required=true;
  reason.maxLength=500;
  label.append(reason);
  const submit=adminNode("button",uiText("Continuar para confirmação"));
  submit.type="submit";submit.className="admin-primary";
  view.queue.replaceChildren(form);
  const heading=adminNode("h2",uiText(report?"Revisar denúncia":"Revisar contribuição"));
  const context=adminNode("p",(report?uiText(ADMIN_CATEGORIES[record.category]||"Denúncia"):record.title)+" · "+uiText(labels[report?record.decision:record.state]||"Indisponível"));
  context.className="admin-mobile-meta";
  form.append(heading,context,adminNode("p",uiText(report?"Uma denúncia é um relato, não prova de infração. A decisão registra a triagem; não aplica punição nem altera rating.":"A resposta será exibida ao autor. A decisão atualiza o estado da contribuição, não implementa a sugestão.")),choice,label,adminActions(submit,adminButton("Cancelar",()=>adminLoad(view,view.key))));
  select.focus();
  form.onsubmit=event=>{
    event.preventDefault();
    if (!reason.value.trim()||!transitions.includes(select.value)) {reason.focus();return;}
    const decision=select.value;
    const explanation=reason.value.trim();
    const args=report?{target_case:record.case_id,expected_revision:record.revision,resolution:decision,explanation}:
      {target:record.id,expected_revision:record.revision,next_state:decision,reply:explanation};
    adminVerifyForm(view,async()=>{
      await adminRPC(view,report?"review_report":"review_contribution",args);
      if(view===adminView&&await adminLoad(view,view.key))view.status.textContent=uiText(report?"Decisão registrada.":"Contribuição atualizada.");
    },uiText(labels[decision])+" · "+explanation);
  };
}
