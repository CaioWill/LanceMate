// SPDX-License-Identifier: AGPL-3.0-only
// Recognition data is read only from the scoped, verified local ledger.
const ACHIEVEMENT_FILTERS={all:"Todas",earned:"Concluídas",progress:"Em progresso",open:"Em aberto",future:"Futuras"};
const ACHIEVEMENT_GROUPS=[["participation","Participação"],["learning","Aprendizagem"],["competition","Competição"],["community","Comunidade"]];
let achievementFilter="all",achievementCategory="all",achievementSection="catalog";
function recognitionResetPresentation(){achievementFilter="all";achievementCategory="all";achievementSection="catalog"}
function recognitionLabel(labels){return labels[uiLanguage==="en"?1:uiLanguage==="es"?2:0]}
function recognitionEscape(s){return escapeHTML(s)}
function recognitionArt(id,size=64){return '<img src="./raw/achievement-art/'+id+'.svg" alt="" width="'+size+'" height="'+size+'">'}
function recognitionReward(reward){
  const [type,id]=reward.split(":");
  const types={avatar:"Avatar",frame:"Moldura",title:"Título",emblem:"Emblema",board:"Tabuleiro",palette:"Paleta",pieces:"Peças"};
  const names={dama:"Dama",cavalo:"Cavalo",torre:"Torre",bronze:"Bronze",aurora:"Aurora",folha:"Folha",explorador:"Explorador",estudioso:"Estudioso",comunidade:"Comunidade",pioneiro:"Pioneiro do LanceMate",crepusculo:"Crepúsculo",pinho:"Pinho",azul:"Azul",madeira:"Madeira",verde:"Verde",ardosia:"Ardósia",marfim:"Marfim",ameixa:"Cobre",cobre:"Cobre",estudio:"Estúdio",torneio:"Torneio",jubileu:"Jubileu",minimal:"Minimal",geometrico:"Geometria"};
  return uiText(types[type])+" · "+uiText(names[id]||id);
}
const RECOGNITION_FREE_REWARDS=new Set(["board:azul","board:madeira","board:verde","board:ardosia","board:marfim","palette:ameixa","palette:estudio"]);
function recognitionUnlocked(data,reward){
  return RECOGNITION_CATALOG.some(item=>item.reward===reward&&data.awards.some(a=>a.id===item.id));
}
function recognitionRewardStatus(data,reward){
  if(RECOGNITION_FREE_REWARDS.has(reward))return "Livre para todos";
  if(recognitionUnlocked(data,reward))return "Desbloqueada";
  const sources=RECOGNITION_CATALOG.filter(a=>a.reward===reward).map(a=>a.authority);
  return sources.includes("local")?"Bloqueada":sources.includes("server")?"Depende do servidor":"Recompensa planejada";
}
function recognitionHeader(){
  return '<div class="achievement-heading"><div><div class="achievement-overline">'+uiText("Evolução e reconhecimento")+'</div><p>'+uiText("Celebre seu progresso. Nenhuma ferramenta essencial fica bloqueada.")+'</p></div><button type="button" id="achievementsBack">'+uiText("Voltar")+'</button></div>';
}
function recognitionBindBack(){
  document.getElementById("achievementsBack").onclick=()=>{if(!contextualBack())contextualRun(openPlayerProfile);};
}
function recognitionUnavailable(message,canRetry=false){
  const panel=$("#achievementsPage");
  panel.innerHTML=recognitionHeader()+'<section class="auth-surface achievement-hero"><h2 class="achievement-overview">'+uiText("Sua coleção")+'</h2><p role="status">'+uiText(message)+'</p><p>'+uiText("Você pode jogar e estudar sem conta. Seus dados locais não serão atribuídos automaticamente a uma conta.")+'</p><div class="achievement-segments">'+
    (canRetry?'<button type="button" id="recognitionRetry">'+uiText("Tentar novamente")+'</button>':"")+
    '<button type="button" class="primary" id="recognitionSignIn">'+uiText("Abrir conta")+'</button></div></section>';
  recognitionBindBack();
  $("#recognitionSignIn").onclick=()=>{selectTab("online",{account:true});profileAuth=true;roomRender()};
  if($("#recognitionRetry"))$("#recognitionRetry").onclick=renderAchievements;
}
async function renderAchievements(){
  const panel=$("#achievementsPage"),scope=recognitionScope();
  recognitionView=null;
  panel.lang=uiLanguage;
  if(!scope){recognitionUnavailable("Entre na sua conta para ver suas conquistas.");return}
  const view={scope,data:null};recognitionView=view;
  const current=()=>tab==="achievements"&&recognitionView===view&&recognitionCurrent(scope);
  panel.innerHTML=recognitionHeader()+'<p role="status">'+uiText("Consultando…")+'</p>';
  recognitionBindBack();
  try{
    if(!await recognitionVerify(scope)){if(current())recognitionUnavailable("Não foi possível verificar a conta. Seu reconhecimento permanece salvo neste aparelho.",true);return}
    const data=await recognitionTransaction(scope);
    if(!current())return;
    view.data=data;
    recognitionWatchExpiry(scope);
    recognitionPaint(view);
    if(data.awards.some(a=>!a.seen)){recognitionPending=true;void recognitionMaybeCelebrate()}
  }catch(_){if(current())recognitionUnavailable("Não foi possível ler o reconhecimento salvo.",true)}
}
function recognitionPaint(view){
  if(recognitionView!==view||!recognitionCurrent(view.scope)||tab!=="achievements"||!view.data)return;
  const panel=$("#achievementsPage"),data=view.data;
  const available=RECOGNITION_CATALOG.filter(a=>a.authority==="local"),earned=available.filter(a=>data.awards.some(x=>x.id===a.id));
  panel.innerHTML=recognitionHeader()+
    '<section class="auth-surface achievement-hero"><div class="achievement-hero-copy"><div class="achievement-overline">'+uiText("Sua coleção")+'</div><h2 class="achievement-overview">'+uiText("{count} de {total} conquistas locais disponíveis",{count:earned.length,total:available.length})+'</h2><progress max="'+available.length+'" value="'+earned.length+'" aria-label="'+uiText("Conquistas")+'"></progress><p>'+uiText("Reconhecimento local desta conta neste aparelho. Não comprova rating, identidade pessoal ou domínio pedagógico.")+'</p><p>'+uiText("{count} itens no catálogo. Os demais critérios dependem de validação futura.",{count:RECOGNITION_CATALOG.length})+'</p></div>'+
    (earned.length?'<div class="achievement-hero-badges" aria-hidden="true">'+earned.map(a=>'<span class="achievement-hero-medal">'+recognitionArt(a.id,56)+'</span>').join("")+'</div>':"")+'</section>'+
    '<div class="achievement-segments" role="group" aria-label="'+uiText("Conquistas")+'"><button type="button" id="recognitionCatalog" aria-pressed="'+(achievementSection==="catalog")+'">'+uiText("Catálogo")+'</button><button type="button" id="recognitionCollection" aria-pressed="'+(achievementSection==="collection")+'">'+uiText("Coleção e vitrine")+'</button></div>'+
    '<section class="auth-surface recognition-preference"><label><input type="checkbox" id="recognitionCelebrate"'+(data.celebrate?" checked":"")+'>'+uiText("Celebrar novas conquistas")+'</label><p role="status" id="recognitionStatus"></p></section>'+
    (achievementSection==="collection"?recognitionCollectionMarkup(data):recognitionCatalogMarkup(data));
  recognitionBindBack();
  for(const [id,section] of [["recognitionCatalog","catalog"],["recognitionCollection","collection"]]){
    $("#"+id).onclick=()=>{achievementSection=section;recognitionPaint(view);$("#"+id)?.focus({preventScroll:true})};
  }
  for(const button of panel.querySelectorAll("[data-achievement-category],[data-achievement-filter]")){
    button.onclick=()=>{
      const category=button.dataset.achievementCategory,filter=button.dataset.achievementFilter;
      if(category)achievementCategory=category;else achievementFilter=filter;
      recognitionPaint(view);
      panel.querySelector(category?'[data-achievement-category="'+category+'"]':'[data-achievement-filter="'+filter+'"]')?.focus({preventScroll:true});
    };
  }
  $("#recognitionCelebrate").onchange=e=>{const checked=e.target.checked;void recognitionPreference(view,"recognitionCelebrate",state=>{
    state.celebrate=checked;if(!checked)state.awards.forEach(a=>a.seen=true);
  })};
  for(const button of panel.querySelectorAll("[data-recognition-showcase]")){
    button.onclick=()=>void recognitionPreference(view,"showcase-"+button.dataset.recognitionShowcase,state=>{
      const id=button.dataset.recognitionShowcase;
      if(!state.awards.some(a=>a.id===id))throw Error("Not earned");
      if(state.showcase.includes(id))state.showcase=state.showcase.filter(x=>x!==id);
      else {if(state.showcase.length>=3)throw Error("Showcase full");state.showcase.push(id)}
    });
  }
  for(const button of panel.querySelectorAll("[data-recognition-avatar],[data-recognition-frame],[data-recognition-title]")){
    button.onclick=()=>{const field=["avatar","frame","title"].find(name=>button.hasAttribute("data-recognition-"+name)),value=button.getAttribute("data-recognition-"+field);
      void recognitionPreference(view,button.id,state=>{
        if(value&&!recognitionUnlocked(state,field+":"+value))throw Error("Not earned");
        state[field]=value;
      });
    };
  }
  if($("#recognitionAppearance"))$("#recognitionAppearance").onclick=()=>selectTab("config");
}
async function recognitionPreference(view,focusId,change){
  if(recognitionView!==view||!recognitionCurrent(view.scope))return;
  const status=$("#recognitionStatus");
  try{
    const data=await recognitionTransaction(view.scope,state=>{change(state);return {changed:true,result:state}});
    if(recognitionView!==view||!recognitionCurrent(view.scope)||tab!=="achievements")return;
    view.data=data;
    if(!data.celebrate)recognitionClearNotice();
    recognitionPaint(view);
    $("#recognitionStatus").textContent=uiText("Preferência salva.");
    document.getElementById(focusId)?.focus({preventScroll:true});
  }catch(_){if(status?.isConnected&&recognitionView===view){
    recognitionPaint(view);$("#recognitionStatus").textContent=uiText("Não foi possível salvar. Confira os limites da vitrine.");
    document.getElementById(focusId)?.focus({preventScroll:true});
  }}
}
function recognitionCatalogMarkup(data){
  const items=RECOGNITION_CATALOG.map(item=>({...item,
    count:item.authority==="local"?data.events.filter(e=>e.criteria.includes(item.id)).length:null,
    grant:data.awards.find(a=>a.id===item.id)}));
  const visible=items.filter(a=>(achievementCategory==="all"||a.group===achievementCategory)&&
    (achievementFilter==="all"||achievementFilter==="earned"&&a.grant||
      achievementFilter==="progress"&&a.authority==="local"&&a.count>0&&!a.grant||
      achievementFilter==="open"&&a.authority==="local"&&!a.grant||
      achievementFilter==="future"&&a.authority!=="local"));
  return '<section class="achievement-filter-panel"><div class="achievement-filter-group" role="group" aria-labelledby="achievementCategoryLabel"><h3 id="achievementCategoryLabel">'+uiText("Categorias")+'</h3><div class="achievement-segments achievement-categories">'+
    [...ACHIEVEMENT_GROUPS,["all","Todas as categorias"]].map(([id,label])=>'<button type="button" data-achievement-category="'+id+'" aria-pressed="'+(id===achievementCategory)+'">'+uiText(label)+'</button>').join("")+'</div></div>'+
    '<div class="achievement-filter-group" role="group" aria-labelledby="achievementStateLabel"><h3 id="achievementStateLabel">'+uiText("Estado das conquistas")+'</h3><div class="achievement-segments achievement-filters">'+Object.entries(ACHIEVEMENT_FILTERS).map(([id,label])=>'<button type="button" data-achievement-filter="'+id+'" aria-pressed="'+(id===achievementFilter)+'">'+uiText(label)+'</button>').join("")+'</div></div></section>'+
    (visible.length?ACHIEVEMENT_GROUPS.map(([id,title])=>{
      const cards=visible.filter(item=>item.group===id);
      return cards.length?'<section aria-labelledby="achievementGroup-'+id+'"><h2 id="achievementGroup-'+id+'">'+uiText(title)+'</h2><div class="achievement-grid">'+cards.map(a=>achievementCard(a,data)).join("")+'</div></section>':"";
    }).join(""):'<p role="status">'+uiText("Nenhuma conquista nesta seleção.")+'</p>');
}
function achievementCard(item,data){
  const {id,authority,goal,count,grant}=item,title=recognitionEscape(recognitionLabel(item.title)),local=authority==="local";
  const status=grant?"Concluída":local?(count?"Em progresso":"Disponível"):authority==="server"?"Depende do servidor":"Implementação futura";
  return '<article class="auth-surface achievement-card'+(grant?' earned':local&&count?' in-progress':'')+'" data-achievement="'+id+'"><div class="achievement-card-head">'+recognitionArt(id)+'<div><div class="achievement-overline">'+recognitionEscape(recognitionLabel(item.category))+'</div><h3>'+title+'</h3><span class="achievement-state">'+uiText(status)+'</span></div></div>'+
    '<p class="achievement-criterion">'+recognitionEscape(recognitionLabel(item.description))+'</p>'+
    '<p class="recognition-reward"><strong>'+uiText("Recompensa")+'</strong> '+recognitionEscape(recognitionReward(item.reward))+' · '+uiText(recognitionRewardStatus(data,item.reward))+'</p>'+
    (local?'<div class="achievement-card-progress"><div class="achievement-progresslabel"><span>'+uiText("Progresso")+'</span></div><progress max="'+goal+'" value="'+Math.min(count,goal)+'" aria-label="'+title+'"></progress><small>'+ (grant?uiText("Concluída · data local {date}",{date:new Date(grant.date).toLocaleDateString(uiLanguage)}):uiText("{count} de {total}",{count,total:goal}))+'</small></div>':
      '<p class="recognition-future">'+uiText(id==="pioneiro"?"Proposta experimental, sem concessão.":"Critério ainda não verificável nesta versão. Nenhum progresso calculado.")+'</p>')+'</article>';
}
function recognitionCollectionMarkup(data){
  const earned=RECOGNITION_CATALOG.filter(a=>data.awards.some(x=>x.id===a.id));
  const rewards=[...new Set(RECOGNITION_CATALOG.map(a=>a.reward))];
  const choices=(field,ids)=>'<div class="achievement-segments">'+["",...ids].map(id=>{
    const available=!id||recognitionUnlocked(data,field+":"+id);
    return '<button type="button" id="recognition-'+field+'-'+(id||"none")+'" data-recognition-'+field+'="'+id+'" aria-pressed="'+(data[field]===id)+'"'+(available?'':' disabled')+'>'+recognitionEscape(id?recognitionReward(field+":"+id):uiText("Padrão"))+'</button>';
  }).join("")+'</div>';
  return '<section class="auth-surface recognition-showcase"><h2>'+uiText("Vitrine local")+'</h2><p>'+uiText("Somente neste aparelho e para esta conta. Não altera seu perfil público.")+'</p>'+
    '<div class="recognition-showcase-preview"><div class="recognition-avatar">'+(data.frame?'<img class="recognition-frame" src="./raw/recognition-rewards/frames/'+data.frame+'.svg" alt="">':"")+
    '<img src="'+(data.avatar?'./raw/recognition-rewards/avatars/'+data.avatar+'.svg':'./raw/lancemate-monogram.svg')+'" alt="" width="64" height="64"></div>'+
    (data.title?'<strong class="recognition-showcase-title">'+recognitionEscape(recognitionReward("title:"+data.title))+'</strong>':"")+
    '<div class="recognition-showcase-medals">'+(data.showcase.map(id=>recognitionArt(id,48)).join("")||'<p>'+uiText("Escolha até três medalhas conquistadas.")+'</p>')+'</div></div>'+
    '<h3>'+uiText("Avatares")+'</h3>'+choices("avatar",["dama","cavalo","torre"])+'<h3>'+uiText("Molduras")+'</h3>'+choices("frame",["bronze","folha","aurora"])+
    '<h3>'+uiText("Títulos")+'</h3>'+choices("title",["estudioso"])+
    '<h3>'+uiText("Medalhas")+'</h3>'+(earned.length?'<div class="achievement-segments">'+earned.map(a=>'<button type="button" id="showcase-'+a.id+'" data-recognition-showcase="'+a.id+'" aria-pressed="'+data.showcase.includes(a.id)+'">'+recognitionArt(a.id,40)+'<span>'+recognitionEscape(recognitionLabel(a.title))+'</span></button>').join("")+'</div>':'<p>'+uiText("Nenhuma conquista nesta seleção.")+'</p>')+'</section>'+
    '<section class="auth-surface recognition-reward-list"><h2>'+uiText("Recompensas cosméticas")+'</h2><p>'+uiText("Itens convencionais continuam livres. Recompensas não concedem vantagens competitivas ou permissões.")+'</p><div class="recognition-reward-grid">'+rewards.map(reward=>{
      const status=recognitionRewardStatus(data,reward);
      const how=status==="Bloqueada"?RECOGNITION_CATALOG.filter(a=>a.reward===reward&&a.authority==="local").map(a=>recognitionLabel(a.title)).join(" · "):"";
      return '<div><strong>'+recognitionEscape(recognitionReward(reward))+'</strong><small>'+uiText(status)+(how?": "+recognitionEscape(how):"")+'</small></div>';
    }).join("")+'</div><button type="button" id="recognitionAppearance">'+uiText("Abrir aparência")+'</button></section>';
}
function renderRecognitionNotice(awards,scope){
  if(!recognitionCurrent(scope)||!recognitionSafeForNotice())return;
  recognitionClearNotice();
  const node=document.createElement("section");
  node.id="recognitionNotice";node.className="auth-surface recognition-notice";node.setAttribute("aria-label",uiText("Novas conquistas"));
  const items=awards.map(a=>RECOGNITION_CATALOG.find(i=>i.id===a.id)).filter(Boolean);
  if(!items.length)return;
  node.innerHTML='<div role="status"><h2>'+uiText("Novas conquistas")+'</h2>'+items.map(item=>'<div class="recognition-notice-item">'+recognitionArt(item.id,48)+'<div><strong>'+recognitionEscape(recognitionLabel(item.title))+'</strong><p>'+recognitionEscape(recognitionLabel(item.description))+'</p><small>'+recognitionEscape(recognitionReward(item.reward))+'</small></div></div>').join("")+'</div><div class="recognition-notice-actions"><button type="button" class="primary" id="recognitionNoticeOpen">'+uiText("Ver coleção")+'</button><button type="button" id="recognitionNoticeClose">'+uiText("Fechar")+'</button></div>';
  $("#ttl").after(node);recognitionNotice=node;recognitionWatchExpiry(scope);
  $("#recognitionNoticeClose").onclick=()=>{recognitionClearNotice();void recognitionMaybeCelebrate()};
  $("#recognitionNoticeOpen").onclick=()=>{achievementSection="collection";if(tab==="achievements"){recognitionClearNotice();renderAchievements()}else selectTab("achievements");};
}
