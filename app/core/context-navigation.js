/* SPDX-License-Identifier: AGPL-3.0-only */
// I06.2: return to an actually visited, non-session surface. Never retain
// Chess instances, account credentials, activity objects or competitive state.
let contextualBackStack=[], contextualRestoring=false, contextualActivityOrigin=null;
const contextualTabs=new Set(["aprender","analysis","hist","profile","achievements","config","more","help","community","jogar","english"]);
function contextualRoute(){
 if(!contextualTabs.has(tab)||tab==="jogar"&&matchOpen||tab==="aprender"&&(studio||master||puzzle||openingLessonActive()||learnSection==="openings"&&view!=="lib"))return null;
 return tab==="aprender"?tab+":"+learnSection:tab==="english"?tab+":"+appShell.part():tab;
}
function contextualFocus(){
 const n=document.activeElement;
 if(!n||n===document.body)return null;
 if(n.id)return {selector:"#"+CSS.escape(n.id),ordinal:0};
 for(const key of ["data-section","data-learn-action","data-learn-mode","data-tutor-tab","data-tutor-unit","data-t","data-lesson-stage","data-training-lesson","data-book","data-chapter","data-master","data-diagnostic-review"]){
  if(n.hasAttribute(key)){const selector="["+key+"="+JSON.stringify(n.getAttribute(key))+"]";return {selector,ordinal:[...document.querySelectorAll(selector)].indexOf(n)};}
 }
 return null;
}
function contextualSnapshot(){
 const route=contextualRoute();if(!route)return null;
 return {route,tab,course:appShell.course(),part:tab==="english"?appShell.part():null,settings:tab==="config"?settingsPages.current():"",section:tab==="aprender"?learnSection:null,mode:learnMode,
  tutor:document.querySelector("[data-tutor-tab][aria-pressed=true]")?.dataset.tutorTab??null,
  scroll:$("#appMain").scrollTop,focus:contextualFocus(),identity:playerIdentity.capture(),restore:restoreMarker()};
}
function contextualValid(s){return s&&restoreMarker()===s.restore&&playerIdentity.sameReturnOwner(s.identity,playerIdentity.capture());}
function contextualArmBrowser(){
 // One same-document sentinel; no URL/route payload or session data in history.
 if(history.state?.lanceContextReturn===true)return;
 try{history.pushState({...history.state,lanceContextReturn:true},"",location.href);}catch(_){}
}
function contextualRecord(next){
 studyDayStrip.moved();
 if(contextualRestoring)return;
 const s=contextualSnapshot();if(!s||s.route===next)return;
 // Revisiting a route explicitly truncates its abandoned descendants.
 const ix=contextualBackStack.findLastIndex(x=>x.route===next);
 if(ix>=0)contextualBackStack.splice(ix);
 // A previous assessment summary may have left the plan in the stack.
 // Reopening it from the journey must still return to the current launcher.
 if(s.route==="aprender:home"&&next==="aprender:training"){
  if(contextualBackStack.at(-1)?.route===s.route)contextualBackStack.pop();
  contextualBackStack.push(s);
 }else if(ix<0&&contextualBackStack.at(-1)?.route!==s.route)contextualBackStack.push(s);
 if(contextualBackStack.length>32)contextualBackStack.shift();
 contextualArmBrowser();
}
function contextualClear(){contextualBackStack=[];contextualActivityOrigin=null;}
function contextualRun(fn){const old=contextualRestoring;contextualRestoring=true;try{return fn();}finally{contextualRestoring=old;}}
function contextualActivityStart(){
 if(!contextualRestoring&&!contextualActivityOrigin){
  contextualActivityOrigin=contextualSnapshot();
  if(contextualActivityOrigin)contextualArmBrowser();
 }
}
function contextualDirectActivity(fn){
 const origin=contextualSnapshot();
 contextualRun(fn);
 contextualActivityOrigin=origin;
 if(origin)contextualArmBrowser();
}
// Use the local h1 only while its section is open. #ttl is also the
// accessible fallback while the Tutor is loading or has failed to load.
function shellPageHeading(){
 const heading=$("#learnMenu:not([hidden]) .learnhead h1, #lib:not([hidden]) .opening-head h1, .play-home #playSetup .play-title")||$("#ttl");
 if(!heading.hasAttribute("tabindex"))heading.tabIndex=-1;
 return heading;
}
function contextualRestore(s){
 if(!contextualValid(s)||gameInProgress())return false;
 contextualActivityOrigin=null;
 contextualRun(()=>{
  if(tab!==s.tab)selectTab(s.tab);
  if(s.tab==="config")settingsPages.show(s.settings);
  if(s.tab==="english")appShell.show(s.part);
  else if(s.course!==appShell.course()){appShell.setCourse(s.course);draw();}
  if(s.tab==="aprender"){
   learnMode=s.mode;
   openLearn(s.section);
  }
 });
 const token=TK;
 const restore=()=>{
  if(TK!==token||contextualRoute()!==s.route||!contextualValid(s))return;
  if(s.tutor)document.querySelector('[data-tutor-tab="'+s.tutor+'"]')?.click();
  const target=s.focus&&document.querySelectorAll(s.focus.selector)[s.focus.ordinal];
  // A completed activity can disappear from the next-step list.
  (target?.getClientRects().length?target:shellPageHeading()).focus({preventScroll:true});
  $("#appMain").scrollTop=s.scroll;
 };
 restore();
 requestAnimationFrame(restore);
 if(s.section==="training"&&!document.querySelector(".tutorpage"))loadJourneyTrainingGames().then(()=>requestAnimationFrame(restore)).catch(()=>{});
 return true;
}
function contextualBack(){
 studyDayStrip.moved();
 if(contextualActivityOrigin){
  const s=contextualActivityOrigin;contextualActivityOrigin=null;
  if(contextualRestore(s))return true;
 }
 while(contextualBackStack.length){
  const s=contextualBackStack.pop();
  if(s.route!==contextualRoute()&&contextualRestore(s))return true;
 }
 return false;
}
// The arrow has no text: its name says the place it really opens, in the language of the moment.
const CONTEXTUAL_NAMES={aprender:"Aprender",analysis:"Analisar",hist:"Histórico",profile:"Meu perfil",achievements:"Conquistas",config:"Configurações",more:"Mais",help:"Ajuda",community:"Comunidade",jogar:"Jogar",english:"Inglês"};
function contextualTarget(fallback){
 const s=contextualBackStack.findLast(x=>x.route!==contextualRoute()&&contextualValid(x));
 if(!s)return fallback;
 return s.section&&s.section!=="home"?s.section:s.tab;
}
function backName(fallback){
 const place=contextualTarget(fallback), name=LEARN_SECTIONS[place]?.[0]??CONTEXTUAL_NAMES[place];
 return name?uiText("Voltar para {place}",{place:uiText(name)}):uiText("Voltar");
}
window.addEventListener("popstate",()=>{
 if(history.state?.lanceContextReturn===true)return;
 if(contextualBackStack.length||contextualActivityOrigin||gameInProgress()||document.querySelector("dialog[open]")){
  window.lanceNativeBack();
  if(contextualBackStack.length||contextualActivityOrigin||gameInProgress()||document.querySelector("dialog[open]"))contextualArmBrowser();
 }
});
