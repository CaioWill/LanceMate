/* SPDX-License-Identifier: AGPL-3.0-only */
const quickPlayLayout=readSaved("lcQuickPlayLayout",null);
const quickPlayPositions={};
let quickPlayDropped=""; // the screen where the person has just put the button: there it stays put until the page scrolls
for (const orientation of ["portrait","landscape"]) {
  const point=quickPlayLayout?.positions?.[orientation];
  if (Array.isArray(point)&&point.length===2&&point.every(value=>Number.isFinite(value)&&value>=0&&value<=1)) {
    quickPlayPositions[orientation]=[point[0]<.5?0:1,point[1]];
  }
}
let quickPlayStyle=["normal","none"].includes(quickPlayLayout?.style)?quickPlayLayout.style:"floating"; // "none": the person wants no shortcut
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
  const viewport=window.visualViewport,rails=screenEdges.rails; // lying down, the bars are beside the page
  const left=Math.max(rails?0:area.left,viewport?.offsetLeft??0,nav.height>0&&desktop?nav.right+12:0,rails?header.right+12:0);
  const top=Math.max(rails?12:area.top,viewport?.offsetTop??0,header.height>0&&!rails?header.bottom+12:0);
  const right=Math.min(rails?innerWidth:area.right,viewport?viewport.offsetLeft+viewport.width:innerWidth,rails?nav.left-12:Infinity)-button.width;
  const bottom=Math.min(area.bottom,viewport?viewport.offsetTop+viewport.height:innerHeight,nav.height>0&&!desktop&&!rails?nav.top-12:Infinity)-button.height;
  return {left,top,width:Math.max(0,right-left),height:Math.max(0,bottom-top),fits:right>=left&&bottom>=top};
}
function paintQuickPlay(point,bounds=quickPlayBounds()) {
  const button=$("#quickPlay");
  button.style.left=(bounds.left+bounds.width*point[0])+"px";
  button.style.top=(bounds.top+bounds.height*point[1])+"px";
}
// The page scrolls under this button. Where it would cover a "report a problem" button, it steps
// aside just enough, up or down, and goes back to its place as soon as that one is free.
function clearQuickPlay(point,bounds) {
  const size=$("#quickPlay").getBoundingClientRect(),gap=6,limit=bounds.top+bounds.height;
  const marks=[...document.querySelectorAll("#appMain .content-report-action")].filter(mark=>mark.checkVisibility())
    .map(mark=>mark.getBoundingClientRect()).filter(mark=>mark.width&&mark.bottom>0&&mark.top<innerHeight);
  const free=side=>{
    const left=bounds.left+bounds.width*side,wanted=bounds.top+bounds.height*point[1];
    const near=marks.filter(mark=>mark.right+gap>left&&mark.left-gap<left+size.width);
    const covers=top=>near.some(mark=>mark.bottom+gap>top&&mark.top-gap<top+size.height);
    return [wanted,...near.flatMap(mark=>[mark.top-gap-size.height-1,mark.bottom+gap+1])]
      .filter(top=>top>=bounds.top&&top<=limit&&!covers(top)).sort((a,b)=>Math.abs(a-wanted)-Math.abs(b-wanted))[0];
  };
  for (const side of [point[0],1-point[0]]) {
    const top=free(side);
    if (top!==undefined) return [side,bounds.height?(top-bounds.top)/bounds.height:point[1]];
  }
  return point;
}
// What the button would hide: a control, a picture or written text. Blank paper does not count.
function quickPlayCovers(r=$("#quickPlay").getBoundingClientRect()) {
  const main=$("#appMain"),seen=new Set(),step=(r.width-2)/4;
  const meets=box=>box.width>0&&box.left<r.right-2&&box.right>r.left+2&&box.top<r.bottom-2&&box.bottom>r.top+2;
  // A progress bar is thinner than the distance between the points below: it is measured by its place.
  if ([...main.querySelectorAll("progress")].some(bar=>meets(bar.getBoundingClientRect()))) return true;
  for (let x=0;x<5;x++) for (let y=0;y<5;y++) for (const element of document.elementsFromPoint(r.left+1+x*step,r.top+1+y*step)) {
    if (seen.has(element)||element===main||!main.contains(element)) continue;
    seen.add(element);
    if (element.closest("button,a,input,select,textarea,summary,label,img,svg,progress,[role=img],[class*=preview]")) return true;
    for (const node of element.childNodes) if (node.nodeType===3&&node.data.trim()) {
      const range=document.createRange();range.selectNodeContents(node);
      if ([...range.getClientRects()].some(meets)) return true;
    }
  }
  return false;
}
// The nearest place on the same side, up or down, where it hides nothing. The place the person chose stays saved.
function freeQuickPlay(point,bounds) {
  const button=$("#quickPlay"),{width,height}=button.getBoundingClientRect(),room=4,reach=2.5*height;
  const left=bounds.left+bounds.width*point[0],home=bounds.top+bounds.height*point[1];
  const free=top=>!quickPlayCovers(new DOMRect(left-room,top-room,width+2*room,height+2*room));
  if (free(home)) return point;
  for (let step=8;step<=reach;step+=8) for (const top of [home-step,home+step])
    if (top>=bounds.top&&top<=bounds.top+bounds.height&&free(top)) return [point[0],(top-bounds.top)/bounds.height];
  return null;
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
  const chosen=Boolean(quickPlayPositions[quickPlayCorner()]),place=clearQuickPlay([point[0]<.5?0:1,point[1]],bounds);
  paintQuickPlay(place,bounds);
  // The menu also has "Play", so in its usual corner the button only shows where it hides nothing.
  // Whoever dragged it somewhere chose that place. On Learn and on Play it stays there; on the others, made of lists and
  // settings, it steps aside just enough, on the same side, and goes back as soon as that place is free.
  const keeps=chosen&&(tab==="aprender"||tab==="jogar"||quickPlayDropped===tab);
  const free=keeps?place:chosen?freeQuickPlay(place,bounds):quickPlayCovers()?null:place;
  if(!free) {button.style.visibility="hidden";return;}
  if(free!==place) paintQuickPlay(free,bounds);
  if(animate&&!calmMotion()) {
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
  // The saved position stays: it is there again when the shortcut comes back.
  const places=()=>{position.closest("label").hidden=$("#quickPlayReset").hidden=quickPlayStyle==="none";};
  style.value=quickPlayStyle;places();
  style.onchange=()=>{quickPlayStyle=style.value;saveQuickPlayLayout();places();refreshQuickPlayVisibility();};
  position.onchange=()=>{
    if (position.value==="custom") return;
    quickPlayPositions[quickPlayCorner()]=position.value.split(",").map(Number);quickPlayDropped=tab;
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
  let settled=0;
  const settle=()=>{clearTimeout(settled);settled=setTimeout(()=>placeQuickPlay(true),120);};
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
    // A finger trembles more than a mouse; the browser itself forgives about 15 px.
    if (!quickPlayDragged&&Math.hypot(dx,dy)<=(event.pointerType==="mouse"?7:14)) return;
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
      quickPlayPositions[drag.orientation]=[drag.point[0]<.5?0:1,drag.point[1]];quickPlayDropped=tab;
      saveQuickPlayLayout();
      if (tab==="config") syncQuickPlayPosition();
    }
    // A plain touch still has its click to come: moving the button now would lose it.
    if (drag.point) placeQuickPlay(event.type==="pointerup");
    else settle();
  };
  for (const name of ["pointerup","pointercancel","lostpointercapture"]) button.addEventListener(name,end);
  button.onclick=event=>{
    if (quickPlayDragged&&event.detail) return;
    confirmExit(quickPlay);
  };
  bindTouchPress(button,()=>!quickPlayDragged);
  $("#quickPlayConventional").onclick=()=>{
    if(quickConventional.hidden||quickConventional.inert||document.body.dataset.entry||document.querySelector("dialog[open]")) return;
    confirmExit(quickPlay);
  };
  window.addEventListener("resize",scheduleQuickPlayPlacement);
  document.addEventListener("scroll",()=>{quickPlayDropped="";settle();},{capture:true,passive:true});
  new MutationObserver(records=>{
    if(records.some(r=>r.target.matches?.("dialog")||r.target===document.body&&r.attributeName==="data-entry")) refreshQuickPlayVisibility();
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open","data-entry"]});
  quickPlayOrientation.addEventListener("change",()=>{if(tab==="config")syncQuickPlayPosition();});
  refreshQuickPlayVisibility();
  const shellObserver=new ResizeObserver(scheduleQuickPlayPlacement);
  shellObserver.observe($("#appHeader"));shellObserver.observe($("#appNav"));for(const id of ["learnMenu","lib","playSetup","hl","analysisHub","morePage","helpPage","playerProfile","achievementsPage","communityPage","settings"])shellObserver.observe($("#"+id));
  const conventionalObserver=new ResizeObserver(syncQuickConventionalLayout);
  for(const element of [quickConventional,$("#quickPlayConventional"),$("#quickPlaySummary")])conventionalObserver.observe(element);
  window.visualViewport?.addEventListener("resize",scheduleQuickPlayPlacement);
  window.visualViewport?.addEventListener("scroll",scheduleQuickPlayPlacement);
}
