// SPDX-License-Identifier: AGPL-3.0-only
// Recognition data is read only from the scoped, verified local ledger.
Object.assign(UI_MESSAGES,{
  "Prata":["Silver","Plata"],"Ouro":["Gold","Oro"],
  "Nível da medalha":["Medal level","Nivel de la medalla"],
  "{count} de {total} para {level}":["{count} of {total} to {level}","{count} de {total} para {level}"],
  "Falta 1.":["1 to go.","Falta 1."],"Faltam {count}.":["{count} to go.","Faltan {count}."],
  "Nível máximo. Você chegou a {count}.":["Top level. You reached {count}.","Nivel máximo. Llegaste a {count}."],
  "Nível máximo":["Top level","Nivel máximo"],
  "Você tem este metal desde antes dos níveis. Ele fica.":["You have had this metal since before the levels. It stays.","Tienes este metal desde antes de los niveles. Se queda."],
  "Próxima marca":["Next mark","Próxima marca"],
  "Sua medalha evoluiu":["Your medal went up","Tu medalla subió de nivel"],
  "Sua medalha agora é {level}":["Your medal is now {level}","Tu medalla ahora es de {level}"],
  "Ver {name}":["See {name}","Ver {name}"],
  "Estado":["Status","Estado"],"Filtrar conquistas":["Filter achievements","Filtrar logros"],
  "Passos do caminho":["Path steps","Pasos del camino"],"Perguntas do diagnóstico":["Assessment questions","Preguntas del diagnóstico"],"Unidades":["Units","Unidades"],"Livros":["Books","Libros"],
  "Episódios":["Episodes","Episodios"],"Frases faladas":["Sentences spoken","Frases habladas"],"Platina de Xadrez":["Chess platinum","Platino de ajedrez"],"Platina de Inglês":["English platinum","Platino de inglés"],
  "Medalhas no nível máximo":["Medals at the top level","Medallas en el nivel máximo"],"Na prata":["At silver","En plata"],
  "1 conquista":["1 achievement","1 logro"],"{count} conquistas":["{count} achievements","{count} logros"]
});
const RECOGNITION_METAL_NAMES=["Bronze","Prata","Ouro"];
const ACHIEVEMENT_FILTERS={all:"Todas",earned:"Concluídas",progress:"Em progresso",open:"Em aberto",future:"Futuras"};
const ACHIEVEMENT_GROUPS=[["participation","Participação"],["learning","Aprendizagem"],["competition","Competição"],["community","Comunidade"],["english","Inglês"]];
// The course that is open comes first.
const achievementGroups=()=>appShell.course()==="english"?[...ACHIEVEMENT_GROUPS].sort((a,b)=>(b[0]==="english")-(a[0]==="english")):ACHIEVEMENT_GROUPS;
let achievementFilter="all",achievementCategory="all",achievementSection="catalog";
function recognitionResetPresentation(){achievementFilter="all";achievementCategory="all";achievementSection="catalog"}
function recognitionLabel(labels){return labels[uiLanguage==="en"?1:uiLanguage==="es"?2:0]}
function recognitionEscape(s){return escapeHTML(s)}
function recognitionArt(id,size=64,level=1){return '<img src="./raw/achievement-art/'+id+(level>1?"-"+RECOGNITION_METALS[level-1]:"")+'.svg" alt="" width="'+size+'" height="'+size+'">'}
/* A mesma medalha, sem cor e com cadeado, enquanto não foi ganha. O texto ao lado já diz o estado. */
function recognitionMedal(id,earned,level=1,size=64){return '<span class="achievement-medal'+(earned?"":" locked")+'">'+recognitionArt(id,size,level)+(earned?"":'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M8.700 11V8.900a3.300 3.300 0 0 1 6.600 0V11M7.300 11h9.400v6.200H7.300z"/></svg>')+'</span>'}
/* The thank you of who supports the project (thanks in the catalogue): no reward, outside the total and never something left to do. Who does
   not have one sees it only while there is a way to support. */
const recognitionThanksOpen=()=>SUPPORT_OUTSIDE&&readSaved("lcSupport",null)?.shown!==false;
function recognitionReward(reward){
  const [type,id]=reward.split(":");
  const types={avatar:"Avatar",frame:"Moldura",title:"Título",emblem:"Emblema",board:"Tabuleiro",palette:"Paleta",pieces:"Peças"};
  const names={dama:"Dama",cavalo:"Cavalo",torre:"Torre",bronze:"Bronze",aurora:"Aurora",folha:"Folha",explorador:"Explorador",estudioso:"Estudioso",comunidade:"Comunidade",pioneiro:"Pioneiro do LanceMate",crepusculo:"Crepúsculo",pinho:"Pinho",azul:"Azul",madeira:"Madeira",verde:"Verde",ardosia:"Ardósia",marfim:"Marfim",ameixa:"Cobre",cobre:"Cobre",estudio:"Estúdio",torneio:"Torneio",jubileu:"Jubileu",minimal:"Minimal",geometrico:"Geometria"};
  return uiText(types[type])+" · "+uiText(names[id]||id);
}
const RECOGNITION_FREE_REWARDS=new Set(["board:azul","board:madeira","board:verde","board:ardosia","board:marfim","palette:ameixa","palette:estudio"]);
function recognitionUnlocked(data,reward){
  return RECOGNITION_CATALOG.some(item=>item.reward===reward&&recognitionAwards(data).some(a=>a.id===item.id));
}
const recognitionSilverReward=(item,data)=>{const old=RECOGNITION_CATALOG.find(other=>other.merged===item.id);return old?.reward?'<p class="recognition-reward"><strong>'+uiText("Na prata")+'</strong> '+recognitionEscape(recognitionReward(old.reward))+' · '+uiText(recognitionRewardStatus(data,old.reward))+'</p>':"";};
const recognitionSource=item=>item.merged?recognitionLabel(RECOGNITION_CATALOG.find(other=>other.id===item.merged).title)+", "+uiText("Prata"):recognitionLabel(item.title);
const recognitionPartsList=(item,data)=>item.platinum?'<ul class="achievement-parts">'+platinumParts(item.id,data).map(([name,done,total])=>'<li><span>'+uiText(name)+'</span><strong>'+Math.min(done,total).toLocaleString(uiLanguage)+'/'+total.toLocaleString(uiLanguage)+'</strong></li>').join("")+'</ul>':"";
function recognitionRewardStatus(data,reward){
  if(RECOGNITION_FREE_REWARDS.has(reward))return "Livre para todos";
  if(recognitionUnlocked(data,reward))return "Desbloqueada";
  const sources=RECOGNITION_CATALOG.filter(a=>a.reward===reward),server=recognitionServer();
  return sources.some(a=>recognitionKnown(a,server))?"Bloqueada":sources.length?recognitionWaits():"Recompensa planejada";
}
const recognitionWaits=()=>recognitionPlace()?.device?"Pede uma conta":"Depende do servidor";
function recognitionHeader(){
  return '<div class="achievement-heading"><p>'+uiText("Celebre seu progresso.")+'</p><button type="button" id="achievementsBack">'+uiText("Voltar")+'</button></div>';
}
/* As the days of the week in the profile: columns of one width. The rows are filled evenly, so four are 4 or 2 and 2, never 3 and 1. */
const recognitionRows=count=>[2,3,4,5,7,8].map(most=>"--in-"+most+":"+Math.ceil(count/Math.ceil(count/most))).join(";");
/* The medal and its way: what it has now, the metals it passes through and what is missing for the next one. Everything comes from the ledger. */
function recognitionProgress(item,data){
  const count=recognitionCount(item,data),level=recognitionLevel(item,data),kept=level>recognitionStep(item.id,count||0);
  const goal=item.levels?.[level];
  return {count,level,kept,goal,next:goal?uiText(RECOGNITION_METAL_NAMES[level]):""};
}
function recognitionWay({count,goal,next},name){
  const missing=goal-count;
  return '<progress max="'+goal+'" value="'+Math.min(count,goal)+'" aria-label="'+recognitionEscape(name)+'"></progress><p class="achievement-way-count"><strong>'+uiText("{count} de {total} para {level}",{count:count.toLocaleString(uiLanguage),total:goal.toLocaleString(uiLanguage),level:next})+'</strong> '+
    uiText(missing===1?"Falta 1.":"Faltam {count}.",{count:missing.toLocaleString(uiLanguage)})+'</p>';
}
function openRecognitionMedal(view,id){
  const item=RECOGNITION_CATALOG.find(a=>a.id===id),data=view.data,grant=recognitionAwards(data).find(a=>a.id===id);
  if(!item||!grant)return;
  const name=recognitionLabel(item.title),state=recognitionProgress(item,data),{count,level,kept,goal}=state;
  const steps=item.levels?'<ol class="achievement-steps" aria-label="'+uiText("Nível da medalha")+'">'+item.levels.map((mark,index)=>'<li'+(index===level-1?' aria-current="step"':"")+'>'+recognitionMedal(id,index<level,index+1,48)+
    '<strong>'+uiText(RECOGNITION_METAL_NAMES[index])+'</strong><span>'+mark.toLocaleString(uiLanguage)+'</span></li>').join("")+'</ol>':"";
  const after=item.next&&RECOGNITION_CATALOG.find(a=>a.id===item.next),reached=after&&recognitionAwards(data).some(a=>a.id===after.id);
  let way="";
  if(item.levels)way=goal?recognitionWay(state,name):'<p class="achievement-way-count"><strong>'+(!kept?uiText("Nível máximo. Você chegou a {count}.",{count:count.toLocaleString(uiLanguage)}):uiText("Nível máximo"))+'</strong></p>';
  else if(after&&!reached&&recognitionKnown(after,recognitionServer()))way='<h3>'+uiText("Próxima marca")+'</h3>'+recognitionWay({count:recognitionCount(after,data),goal:after.goal,next:recognitionLabel(after.title)},recognitionLabel(after.title));
  const box=appWindows.open({title:name,className:"app-medal"}),date=new Date(grant.date).toLocaleDateString(uiLanguage);
  box.dialog.lang=uiLanguage;
  box.body.innerHTML='<div class="achievement-now">'+recognitionArt(id,112,level)+(level?'<strong>'+uiText(RECOGNITION_METAL_NAMES[level-1])+'</strong>':"")+'<span>'+recognitionEscape(recognitionLabel(item.category))+' · '+
      uiText(item.thanks?"Recebida em {date}. Fica para sempre e não conta no total.":item.authority==="local"?"Concluída · data local {date}":"Concluída · {date}",{date})+'</span></div>'+
    steps+(way?'<section class="achievement-way">'+way+(kept?'<p>'+uiText("Você tem este metal desde antes dos níveis. Ele fica.")+'</p>':"")+'</section>':"")+
    '<p class="achievement-what">'+recognitionEscape(recognitionLabel(item.description))+'</p>'+
    (item.reward?'<p class="recognition-reward"><strong>'+uiText("Recompensa")+'</strong> '+recognitionEscape(recognitionReward(item.reward))+' · '+uiText(recognitionRewardStatus(data,item.reward))+'</p>':"")+
    recognitionSilverReward(item,data)+recognitionPartsList(item,data)+
    '<div class="app-window-buttons"><button type="button" class="main">'+uiText("Fechar")+'</button></div>';
  const shut=box.body.querySelector(".app-window-buttons button");shut.onclick=()=>box.close();shut.focus({preventScroll:true});
}
function recognitionBindBack(){
  const back=document.querySelector("#achievementsPage #achievementsBack");
  back.onclick=()=>{if(!contextualBack())contextualRun(openPlayerProfile);};screenBack(back);
}
function recognitionUnavailable(message,canRetry=false){
  const panel=$("#achievementsPage");
  panel.innerHTML=recognitionHeader();
  recognitionBindBack();
  appWindows.notice(panel,{icon:canRetry?"away":"medal",title:canRetry?"Conquistas indisponíveis agora":"Sua coleção",text:message,buttons:[
    ...(canRetry?[{id:"recognitionRetry",label:"Tentar de novo",main:true,act:renderAchievements}]:[]),
    {id:"recognitionSignIn",label:"Abrir conta",main:!canRetry,act:()=>{selectTab("online",{account:true});profileAuth=true;roomRender()}}]});
}
async function renderAchievements(){
  const panel=$("#achievementsPage"),scope=recognitionPlace();
  recognitionView=null;
  panel.lang=uiLanguage;
  if(!scope){recognitionUnavailable("Entre na sua conta para ver suas conquistas.");return}
  const view={scope,data:null};recognitionView=view;
  const current=()=>tab==="achievements"&&recognitionView===view&&recognitionCurrent(scope);
  panel.innerHTML=recognitionHeader()+'<p role="status">'+uiText("Consultando…")+'</p>';
  recognitionBindBack();
  try{
    if(!await recognitionVerify(scope)){if(current())recognitionUnavailable("Não foi possível verificar a conta. Seu reconhecimento permanece salvo neste aparelho.",true);return}
    // Chess progress has no event of its own: opening the page is when the platinums are looked at.
    await recognitionCourse(!scope.device);
    const data=await recognitionTransaction(scope);
    if(!current())return;
    view.data=data;
    if(!scope.device)view.device=await recognitionDeviceCopy().catch(()=>null);
    if(!current())return;
    recognitionWatchExpiry(scope);
    recognitionPaint(view);
    if(!scope.device)void recognitionAsk(scope).then(fresh=>{
      if(!fresh||!current())return;
      recognitionRemember(data,scope.key);recognitionPaint(view);
      if(fresh.length&&view.data.celebrate)renderRecognitionNotice(fresh,scope);
    }).catch(()=>{});
    if(data.awards.some(a=>!a.seen)){recognitionPending=true;void recognitionMaybeCelebrate()}
  }catch(_){if(current())recognitionUnavailable("Não foi possível ler o reconhecimento salvo.",true)}
}
function recognitionPaint(view){
  if(recognitionView!==view||!recognitionCurrent(view.scope)||tab!=="achievements"||!view.data)return;
  const panel=$("#achievementsPage"),data=view.data;
  const server=recognitionServer(),awards=recognitionAwards(data),available=RECOGNITION_CATALOG.filter(a=>!a.merged&&recognitionKnown(a,server)),mine=available.filter(a=>awards.some(x=>x.id===a.id)),total=available.filter(a=>!a.thanks).length,earned=mine.filter(a=>!a.thanks);
  panel.innerHTML=recognitionHeader()+
    '<section class="auth-surface achievement-hero"><div class="achievement-hero-copy"><div class="achievement-overline">'+uiText("Sua coleção")+'</div><h2 class="achievement-overview">'+uiText("{count} de {total} conquistas",{count:earned.length,total})+'</h2><progress max="'+total+'" value="'+earned.length+'" aria-label="'+uiText("Conquistas")+'"></progress><p>'+uiText(view.scope.device?"Sem conta, suas conquistas ficam só neste aparelho. As de partidas online e da comunidade pedem uma conta.":"As conquistas de estudo e de partidas no aparelho ficam aqui. As de partidas online e da comunidade ficam na sua conta.")+'</p></div>'+
    (mine.length?'<div class="achievement-hero-badges" role="group" aria-label="'+uiText("Medalhas")+'" style="'+recognitionRows(mine.length)+'">'+mine.map(a=>{
      const level=recognitionLevel(a,data),name=recognitionLabel(a.title)+(level?", "+uiText(RECOGNITION_METAL_NAMES[level-1]):"");
      return '<button type="button" class="achievement-hero-medal" data-recognition-medal="'+a.id+'" aria-haspopup="dialog" aria-label="'+recognitionEscape(uiText("Ver {name}",{name}))+'">'+recognitionArt(a.id,56,level)+'</button>';
    }).join("")+'</div>':"")+'</section>'+
    '<div class="achievement-segments" role="group" aria-label="'+uiText("Conquistas")+'"><button type="button" id="recognitionCatalog" aria-pressed="'+(achievementSection==="catalog")+'">'+uiText("Catálogo")+'</button><button type="button" id="recognitionCollection" aria-pressed="'+(achievementSection==="collection")+'">'+uiText("Coleção e vitrine")+'</button></div>'+
    (view.device&&recognitionAdds(data,view.device)?'<section class="auth-surface recognition-preference"><p>'+uiText("Este aparelho tem conquistas feitas sem conta.")+'</p><button type="button" id="recognitionJoin">'+uiText("Juntar à minha conta")+'</button></section>':"")+
    (achievementSection==="collection"?recognitionCollectionMarkup(data):recognitionCatalogMarkup(data))+
    // Set once and rarely touched: it stays after the list, so the medals come first.
    '<section class="auth-surface recognition-preference"><label><input type="checkbox" id="recognitionCelebrate"'+(data.celebrate?" checked":"")+'>'+uiText("Celebrar novas conquistas")+'</label><p role="status" id="recognitionStatus"></p></section>';
  recognitionBindBack();
  for(const [id,section] of [["recognitionCatalog","catalog"],["recognitionCollection","collection"]]){
    $("#"+id).onclick=()=>{achievementSection=section;recognitionPaint(view);$("#"+id)?.focus({preventScroll:true})};
  }
  const filter=(category,state,focus)=>{achievementCategory=category;achievementFilter=state;recognitionPaint(view);$("#"+focus)?.focus({preventScroll:true})};
  if($("#achievementCategory")){
    $("#achievementCategory").onchange=e=>filter(e.target.value,achievementFilter,"achievementCategory");
    $("#achievementState").onchange=e=>filter(achievementCategory,e.target.value,"achievementState");
    $("#achievementClear").onclick=()=>filter("all","all","achievementCategory");
  }
  // The same medal, in the row on top and on its card.
  for(const button of panel.querySelectorAll("[data-recognition-medal],[data-recognition-open]"))button.onclick=()=>openRecognitionMedal(view,button.dataset.recognitionMedal||button.dataset.recognitionOpen);
  if($("#recognitionJoin"))$("#recognitionJoin").onclick=()=>void recognitionPreference(view,"recognitionCatalog",state=>recognitionJoin(state,view.device));
  $("#recognitionCelebrate").onchange=e=>{const checked=e.target.checked;void recognitionPreference(view,"recognitionCelebrate",state=>{
    state.celebrate=checked;if(!checked)state.awards.forEach(a=>a.seen=true);
  })};
  for(const button of panel.querySelectorAll("[data-recognition-showcase]")){
    button.onclick=()=>void recognitionPreference(view,"showcase-"+button.dataset.recognitionShowcase,state=>{
      const id=button.dataset.recognitionShowcase;
      if(!recognitionAwards(state).some(a=>a.id===id))throw Error("Not earned");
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
  if($("#recognitionAppearance"))$("#recognitionAppearance").onclick=()=>settingsPages.open("settingsLook");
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
  const server=recognitionServer(),awards=recognitionAwards(data),course=courseFacts();
  const items=RECOGNITION_CATALOG.map(item=>({...item,known:recognitionKnown(item,server),
    count:recognitionCount(item,data,course,server),
    grant:awards.find(a=>a.id===item.id)})).filter(item=>!item.merged).filter(item=>!item.thanks||item.grant||item.known&&recognitionThanksOpen());
  const future=items.some(a=>!a.known);if(!future&&achievementFilter==="future")achievementFilter="all";
  const visible=items.filter(a=>(achievementCategory==="all"||a.group===achievementCategory)&&
    (achievementFilter==="all"||achievementFilter==="earned"&&a.grant||
      achievementFilter==="progress"&&a.known&&a.count>0&&!a.grant||
      achievementFilter==="open"&&a.known&&!a.grant&&!a.thanks||
      achievementFilter==="future"&&!a.known));
  const pick=(id,label,options,value)=>'<label class="achievement-pick" for="'+id+'"><span>'+uiText(label)+'</span><select id="'+id+'">'+
    options.map(([key,name])=>'<option value="'+key+'"'+(key===value?" selected":"")+'>'+uiText(name)+'</option>').join("")+'</select></label>';
  const filtered=achievementCategory!=="all"||achievementFilter!=="all";
  // "Todas" is short on purpose: two choices side by side have to fit a phone of 320 without cutting the words.
  return '<section class="achievement-filter-panel" aria-label="'+uiText("Filtrar conquistas")+'"><div class="achievement-picks">'+
    pick("achievementCategory","Categoria",[["all","Todas"],...achievementGroups()],achievementCategory)+
    pick("achievementState","Estado",Object.entries(ACHIEVEMENT_FILTERS).filter(([id])=>id!=="future"||future),achievementFilter)+'</div>'+
    '<div class="achievement-picked"'+(filtered?"":" hidden")+'><p role="status">'+(filtered?uiText(visible.length===1?"1 conquista":"{count} conquistas",{count:visible.length}):"")+'</p>'+
    '<button type="button" id="achievementClear">'+uiText("Limpar filtros")+'</button></div></section>'+
    (visible.length?achievementGroups().map(([id,title])=>{
      const cards=visible.filter(item=>item.group===id);
      return cards.length?'<section aria-labelledby="achievementGroup-'+id+'"><h2 id="achievementGroup-'+id+'">'+uiText(title)+'</h2><div class="achievement-grid">'+cards.map(a=>achievementCard(a,data)).join("")+'</div></section>':"";
    }).join(""):'<p role="status">'+uiText("Nenhuma conquista nesta seleção.")+'</p>');
}
function achievementCard(item,data){
  const {id,authority,goal,count,grant,known}=item,title=recognitionEscape(recognitionLabel(item.title)),state=recognitionProgress(item,data),{level}=state;
  const status=item.thanks?(grant?"Recebida":"Opcional"):grant?(level?RECOGNITION_METAL_NAMES[level-1]:"Concluída"):known?(count?"Em progresso":"Disponível"):recognitionWaits();
  return '<article class="auth-surface achievement-card'+(grant?' earned':known&&count?' in-progress':'')+'" data-achievement="'+id+'"><div class="achievement-card-head">'+(grant?'<button type="button" class="achievement-card-medal" data-recognition-open="'+id+'" aria-haspopup="dialog" aria-label="'+recognitionEscape(uiText("Ver {name}",{name:recognitionLabel(item.title)}))+'">'+recognitionMedal(id,true,level)+'</button>':recognitionMedal(id,false,level))+'<div><div class="achievement-overline">'+recognitionEscape(recognitionLabel(item.category))+'</div><h3>'+title+'</h3><span class="achievement-state">'+uiText(status)+'</span></div></div>'+
    '<p class="achievement-criterion">'+recognitionEscape(recognitionLabel(item.description))+'</p>'+
    (item.thanks?'<p class="recognition-reward">'+uiText(grant?"Recebida em {date}. Fica para sempre e não conta no total.":"Não conta no total de conquistas.",grant?{date:new Date(grant.date).toLocaleDateString(uiLanguage)}:{})+'</p></article>':
    (item.reward?'<p class="recognition-reward"><strong>'+uiText("Recompensa")+'</strong> '+recognitionEscape(recognitionReward(item.reward))+' · '+uiText(recognitionRewardStatus(data,item.reward))+'</p>':"")+
    recognitionSilverReward(item,data)+recognitionPartsList(item,data)+
    (grant&&state.goal&&known?'<div class="achievement-card-progress"><div class="achievement-progresslabel"><span>'+uiText("Progresso")+'</span></div>'+recognitionWay(state,recognitionLabel(item.title))+'<small>'+uiText(authority==="local"?"Concluída · data local {date}":"Concluída · {date}",{date:new Date(grant.date).toLocaleDateString(uiLanguage)})+'</small></div>':
    known?'<div class="achievement-card-progress"><div class="achievement-progresslabel"><span>'+uiText("Progresso")+'</span></div><progress max="'+goal+'" value="'+(grant?goal:Math.min(count,goal))+'" aria-label="'+title+'"></progress><small>'+ (grant?uiText(authority==="local"?"Concluída · data local {date}":"Concluída · {date}",{date:new Date(grant.date).toLocaleDateString(uiLanguage)}):uiText("{count} de {total}",{count:Math.min(count,goal),total:goal}))+'</small></div>':
      '<p class="recognition-future">'+uiText(recognitionPlace()?.device?"Partidas online e sugestões só contam com uma conta.":"Quem confere é o servidor. O progresso aparece quando houver internet.")+'</p>')+'</article>');
}
function recognitionCollectionMarkup(data){
  const server=recognitionServer(),awards=recognitionAwards(data),earned=RECOGNITION_CATALOG.filter(a=>!a.merged&&awards.some(x=>x.id===a.id));
  const rewards=[...new Set(RECOGNITION_CATALOG.flatMap(a=>a.reward??[]))];
  const choices=(field,ids)=>'<div class="achievement-segments">'+["",...ids].map(id=>{
    const available=!id||recognitionUnlocked(data,field+":"+id);
    return '<button type="button" id="recognition-'+field+'-'+(id||"none")+'" data-recognition-'+field+'="'+id+'" aria-pressed="'+(data[field]===id)+'"'+(available?'':' disabled')+'>'+recognitionEscape(id?recognitionReward(field+":"+id):uiText("Padrão"))+'</button>';
  }).join("")+'</div>';
  return '<section class="auth-surface recognition-showcase"><h2>'+uiText("Vitrine local")+'</h2><p>'+uiText(recognitionPlace()?.device?"Somente neste aparelho.":"Somente neste aparelho e para esta conta. Não altera seu perfil público.")+'</p>'+
    '<div class="recognition-showcase-preview"><div class="recognition-avatar">'+(data.frame?'<img class="recognition-frame" src="./raw/recognition-rewards/frames/'+data.frame+'.svg" alt="">':"")+
    '<img src="'+(data.avatar?'./raw/recognition-rewards/avatars/'+data.avatar+'.svg':'./raw/lancemate-monogram.svg')+'" alt="" width="64" height="64"></div>'+
    (data.title?'<strong class="recognition-showcase-title">'+recognitionEscape(recognitionReward("title:"+data.title))+'</strong>':"")+
    '<div class="recognition-showcase-medals">'+(data.showcase.map(id=>recognitionArt(id,48,recognitionLevel(RECOGNITION_CATALOG.find(a=>a.id===id),data))).join("")||'<p>'+uiText("Escolha até três medalhas conquistadas.")+'</p>')+'</div></div>'+
    '<h3>'+uiText("Avatares")+'</h3>'+choices("avatar",["dama","cavalo","torre"])+'<h3>'+uiText("Molduras")+'</h3>'+choices("frame",["bronze","folha","aurora"])+
    '<h3>'+uiText("Títulos")+'</h3>'+choices("title",["estudioso","explorador"])+
    '<h3>'+uiText("Medalhas")+'</h3>'+(earned.length?'<div class="achievement-segments">'+earned.map(a=>'<button type="button" id="showcase-'+a.id+'" data-recognition-showcase="'+a.id+'" aria-pressed="'+data.showcase.includes(a.id)+'">'+recognitionArt(a.id,40,recognitionLevel(a,data))+'<span>'+recognitionEscape(recognitionLabel(a.title))+'</span></button>').join("")+'</div>':'<p>'+uiText("Nenhuma conquista nesta seleção.")+'</p>')+'</section>'+
    '<section class="auth-surface recognition-reward-list"><h2>'+uiText("Recompensas cosméticas")+'</h2><p>'+uiText("Itens convencionais continuam livres. Recompensas não concedem vantagens competitivas ou permissões.")+'</p><div class="recognition-reward-grid">'+rewards.map(reward=>{
      const status=recognitionRewardStatus(data,reward);
      const how=status==="Bloqueada"?RECOGNITION_CATALOG.filter(a=>a.reward===reward&&recognitionKnown(a,server)).map(recognitionSource).join(" · "):"";
      return '<div><strong>'+recognitionEscape(recognitionReward(reward))+'</strong><small>'+uiText(status)+(how?": "+recognitionEscape(how):"")+'</small></div>';
    }).join("")+'</div><button type="button" id="recognitionAppearance">'+uiText("Abrir aparência")+'</button></section>';
}
/* A medal that went up is told as such, with its metal: the same medal, not another one. */
async function renderRecognitionNotice(awards,scope){
  const data=await recognitionTransaction(scope).catch(()=>recognitionEmpty(scope.key));
  if(!recognitionCurrent(scope)||!recognitionPlaceForNotice())return;
  recognitionClearNotice();
  const items=awards.map(a=>RECOGNITION_CATALOG.find(i=>i.id===a.id)).filter(Boolean).map(item=>({...item,level:recognitionLevel(item,data)}));
  if(!items.length)return;
  const rose=items.every(item=>item.level>1);
  const body=document.createElement("span"),picture=document.createElement("span");
  body.innerHTML=items.slice(0,3).map(item=>'<span class="recognition-notice-item">'+recognitionEscape(recognitionLabel(item.title))+(item.level>1?" · "+uiText(RECOGNITION_METAL_NAMES[item.level-1]):"")+'</span>').join("")+(items.length>3?'<span>'+uiText("e mais {count}",{count:items.length-3})+'</span>':"");
  picture.innerHTML=recognitionArt(items[0].id,44,items[0].level);
  const notice=appNotice.show({id:"recognitionNotice",title:rose?items.length>1?uiText("Sua medalha evoluiu"):uiText("Sua medalha agora é {level}",{level:uiText(RECOGNITION_METAL_NAMES[items[0].level-1])}):uiText(items.length>1?"Novas conquistas":"Nova conquista"),body,picture,
    act(){achievementSection="collection";if(tab==="achievements")renderAchievements();else selectTab("achievements");},
    gone(){recognitionNotice=null;void recognitionMaybeCelebrate();},waited(){recognitionNotice=null;}});
  recognitionNotice={remove:()=>appNotice.drop(other=>other===notice)};recognitionWatchExpiry(scope);
}
