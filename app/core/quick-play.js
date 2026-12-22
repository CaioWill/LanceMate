/* SPDX-License-Identifier: AGPL-3.0-only */
const quickPlayLayout=readSaved("lcQuickPlayLayout",null);
const quickPlayPositions={};
for (const orientation of ["portrait","landscape"]) {
  const point=quickPlayLayout?.positions?.[orientation];
  if (Array.isArray(point)&&point.length===2&&point.every(value=>Number.isFinite(value)&&value>=0&&value<=1)) {
    quickPlayPositions[orientation]=[point[0]<.5?0:1,point[1]];
  }
}
let quickPlayStyle=quickPlayLayout?.style==="normal"?"normal":"floating";
let quickPlayFrame=0,quickPlayDrag=null,quickPlayDragged=false,quickPlayAllowed=false,quickConventionalAllowed=false,quickPlaySnap=null;
const quickPlayOrientation=matchMedia("(orientation: landscape)");
const quickPlayCorner=()=>quickPlayOrientation.matches?"landscape":"portrait";
const quickConventional=document.getElementById("quickConventional");

// Use the actual flex line placement, not a fixed viewport breakpoint.
function syncQuickConventionalLayout() {
  if(quickConventional.hidden||!quickConventional.clientWidth)return;
  const b=$("#quickPlayConventional").getBoundingClientRect(),s=$("#quickPlaySummary").getBoundingClientRect();
  quickConventional.classList.toggle("quick-stacked",s.top>=b.bottom-1);
}
function renderQuickConventionalSummary(parts) {
  const summary=$("#quickPlaySummary"),fragment=document.createDocumentFragment();
  parts.forEach((part,i)=>{
    if(i)fragment.append(document.createTextNode(" "));
    const span=document.createElement("span");span.className="quick-summary-part";
    span.textContent=(i?"· ":"")+part;fragment.append(span);
  });
  summary.replaceChildren(fragment);
}

function placeQuickPlayConventional(heading) {
  if (heading) heading.after(quickConventional);
  else $("#quickPlaySlot").append(quickConventional);
}

let quickLayoutUnsaved=false;
function saveQuickPlayLayout() {
  try {
    writeSaved("lcQuickPlayLayout",{style:quickPlayStyle,positions:quickPlayPositions});
    quickLayoutUnsaved=false;
  } catch (_) { quickLayoutUnsaved=true; }
  showSettingsSaveState();
}

function quickPlayBounds() {
  const area=$("#quickPlayBounds").getBoundingClientRect();
  const button=$("#quickPlay").getBoundingClientRect();
  const header=$("#appHeader").getBoundingClientRect(),nav=$("#appNav").getBoundingClientRect(),desktop=matchMedia("(min-width:1100px)").matches;
  const viewport=window.visualViewport;
  const left=Math.max(area.left,viewport?.offsetLeft??0,nav.height>0&&desktop?nav.right+12:0);
  const top=Math.max(area.top,viewport?.offsetTop??0,header.height>0?header.bottom+12:0);
  const right=Math.min(area.right,viewport?viewport.offsetLeft+viewport.width:innerWidth)-button.width;
  const bottom=Math.min(area.bottom,viewport?viewport.offsetTop+viewport.height:innerHeight,nav.height>0&&!desktop?nav.top-12:Infinity)-button.height;
  return {left,top,width:Math.max(0,right-left),height:Math.max(0,bottom-top),fits:right>=left&&bottom>=top};
}
function paintQuickPlay(point,bounds=quickPlayBounds()) {
  const button=$("#quickPlay");
  button.style.left=(bounds.left+bounds.width*point[0])+"px";
  button.style.top=(bounds.top+bounds.height*point[1])+"px";
}
// A real overlay: anchor to a lateral edge, without reserving page space.
function placeQuickPlay(animate=false) {
  const button=$("#quickPlay");
  if(button.hidden||quickPlayDrag) return;
  const bounds=quickPlayBounds(),point=quickPlayPositions[quickPlayCorner()]??[1,1];
  const previous=button.getBoundingClientRect();
  quickPlaySnap?.cancel();
  quickPlaySnap=null;
  const visible=bounds.fits&&!(window.visualViewport&&window.visualViewport.height<innerHeight-80);
  button.style.visibility=visible?"":"hidden";
  if(!visible) return;
  paintQuickPlay([point[0]<.5?0:1,point[1]],bounds);
  if(animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const next=button.getBoundingClientRect();
    const dx=previous.left-next.left,dy=previous.top-next.top;
    if(Math.hypot(dx,dy)>1) quickPlaySnap=button.animate([
      {transform:"translate("+dx+"px,"+dy+"px)"},{transform:"translate(0,0)"}
    ],{duration:180,easing:"cubic-bezier(.2,.75,.25,1)"});
  }
}
function scheduleQuickPlayPlacement() {
  if (quickPlayFrame||$("#quickPlay").hidden) return;
  quickPlayFrame=requestAnimationFrame(()=>{quickPlayFrame=0;placeQuickPlay();});
}
function refreshQuickPlayVisibility() {
  const dialogs=[...document.querySelectorAll("dialog[open]")],entry=Boolean(document.body.dataset.entry);
  const visible=quickPlayAllowed&&!entry&&!dialogs.length;
  // Only the conventional strip on the Play hub retains its space behind
  // the native configuration modal. All other contexts and the FAB keep
  // their former eligibility rules.
  const behindConfig=tab==="jogar"&&!matchOpen&&dialogs.length===1&&dialogs[0].id==="playConfigDialog";
  const conventionalVisible=quickConventionalAllowed&&!entry&&(!dialogs.length||behindConfig);
  $("#quickPlay").hidden=!visible||quickPlayStyle!=="floating";
  quickConventional.hidden=!conventionalVisible||quickPlayStyle!=="normal";
  quickConventional.inert=behindConfig&&!quickConventional.hidden;
  $("#quickPlayConventional").hidden=quickConventional.hidden;
  syncQuickConventionalLayout();
  if($("#quickPlay").hidden) {quickPlaySnap?.cancel();quickPlaySnap=null;}
  scheduleQuickPlayPlacement();
}
function updateQuickPlay(visible,conventional=visible) {
  quickPlayAllowed=visible;
  quickConventionalAllowed=conventional;
  const [minutes,increment]=quickOption();
  const name=prefs.quickMode==="fixed"?BOT_LEVELS.find(bot=>bot.id===prefs.quickBot).name:modeTitle(prefs.quickMode,true);
  renderQuickConventionalSummary(prefs.quickMode==="online"?shortcutDescription().split(" · "):
    [name,minutes?minutes+" + "+increment:uiText("Sem relógio")]);
  refreshQuickPlayVisibility();
}
function syncQuickPlayPosition() {
  const position=$("#quickPlayPosition");
  if (!position) return;
  const point=quickPlayPositions[quickPlayCorner()]??[1,1];
  position.value=point.join(",");
  if (position.selectedIndex<0) position.value="custom";
}
function bindQuickPlaySettings() {
  const style=$("#quickPlayStyle"), position=$("#quickPlayPosition");
  style.value=quickPlayStyle;
  style.onchange=()=>{quickPlayStyle=style.value;saveQuickPlayLayout();refreshQuickPlayVisibility();};
  position.onchange=()=>{
    if (position.value==="custom") return;
    quickPlayPositions[quickPlayCorner()]=position.value.split(",").map(Number);
    saveQuickPlayLayout();scheduleQuickPlayPlacement();
  };
  $("#quickPlayReset").onclick=()=>{
    delete quickPlayPositions.portrait;
    delete quickPlayPositions.landscape;
    saveQuickPlayLayout();syncQuickPlayPosition();scheduleQuickPlayPlacement();
  };
  syncQuickPlayPosition();
}

function bindQuickPlay() {
  const button=$("#quickPlay");
  button.addEventListener("pointerdown",event=>{
    if (event.button!==0||!event.isPrimary||quickPlayDrag) return;
    quickPlayDragged=false;
    const rect=button.getBoundingClientRect();
    quickPlaySnap?.cancel();quickPlaySnap=null;
    button.style.left=rect.left+"px";button.style.top=rect.top+"px";
    quickPlayDrag={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top,point:null,orientation:quickPlayCorner()};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove",event=>{
    const drag=quickPlayDrag;
    if (!drag||drag.id!==event.pointerId) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if (!quickPlayDragged&&Math.hypot(dx,dy)<=7) return;
    quickPlayDragged=true;
    button.classList.add("dragging");
    const {left,top,width,height}=quickPlayBounds();
    const fraction=(coordinate,origin,span)=>span?Math.min(1,Math.max(0,(coordinate-origin)/span)):1;
    drag.point=[fraction(drag.left+dx,left,width),fraction(drag.top+dy,top,height)];
    paintQuickPlay(drag.point);
  });
  const end=event=>{
    const drag=quickPlayDrag;
    if (!drag||drag.id!==event.pointerId) return;
    quickPlayDrag=null;
    button.classList.remove("dragging");
    if (event.type==="pointerup"&&drag.point) {
      quickPlayPositions[drag.orientation]=[drag.point[0]<.5?0:1,drag.point[1]];
      saveQuickPlayLayout();
      if (tab==="config") syncQuickPlayPosition();
    }
    placeQuickPlay(event.type==="pointerup"&&Boolean(drag.point));
  };
  for (const name of ["pointerup","pointercancel","lostpointercapture"]) button.addEventListener(name,end);
  button.onclick=event=>{
    if (quickPlayDragged&&event.detail) return;
    confirmExit(quickPlay);
  };
  $("#quickPlayConventional").onclick=()=>{
    if(quickConventional.hidden||quickConventional.inert||document.body.dataset.entry||document.querySelector("dialog[open]")) return;
    confirmExit(quickPlay);
  };
  window.addEventListener("resize",scheduleQuickPlayPlacement);
  new MutationObserver(records=>{
    if(records.some(r=>r.target.matches?.("dialog")||r.target===document.body&&r.attributeName==="data-entry")) refreshQuickPlayVisibility();
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open","data-entry"]});
  quickPlayOrientation.addEventListener("change",()=>{if(tab==="config")syncQuickPlayPosition();});
  refreshQuickPlayVisibility();
  const shellObserver=new ResizeObserver(scheduleQuickPlayPlacement);
  shellObserver.observe($("#appHeader"));shellObserver.observe($("#appNav"));
  const conventionalObserver=new ResizeObserver(syncQuickConventionalLayout);
  for(const element of [quickConventional,$("#quickPlayConventional"),$("#quickPlaySummary")])conventionalObserver.observe(element);
  window.visualViewport?.addEventListener("resize",scheduleQuickPlayPlacement);
  window.visualViewport?.addEventListener("scroll",scheduleQuickPlayPlacement);
}
