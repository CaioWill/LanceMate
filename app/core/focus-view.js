/* SPDX-License-Identifier: AGPL-3.0-only */
const workspaceOptions=document.getElementById("workspaceOptions");

function closeFocusMenu(returnFocus=true) {
  if (document.body.dataset.workspaceMenu!=="open") return false;
  delete document.body.dataset.workspaceMenu;
  workspaceOptions.setAttribute("aria-expanded","false");
  if (returnFocus) workspaceOptions.focus({preventScroll:true});
  return true;
}

/* CG-HEADING-02: explicitly opt in shared headers, never local card titles.
   Keep the slot in DOM before the board; center on the useful region union,
   including a board column narrower than its grid track. */
function transverseHeading(slot,enabled){
 slot.classList.toggle("transverse-heading",enabled);
 if(enabled)slot.dataset.headingRole="shared";else delete slot.dataset.headingRole;
}
function alignTransverseHeadings(){
 const main=document.querySelector("#appMain"),board=document.querySelector(".board-column"),side=document.querySelector("#sidePanel");
 if(!main||!board||!side)return;
 for(const slot of main.querySelectorAll(":scope > .transverse-heading:not([hidden])")){
  const h=slot.getBoundingClientRect(),b=board.getBoundingClientRect(),p=side.getBoundingClientRect();
  if(!h.width||!b.width||!p.width)continue;
  if(slot.id==="fenWorkspaceHeading"&&document.body.dataset.focusView==="lab"){
   // A wrapped introduction leaves less height for the square board. Measure at scroll origin.
   const bottom=h.bottom+main.scrollTop+parseFloat(getComputedStyle(slot).marginBottom);
   const fit=Math.floor(main.getBoundingClientRect().bottom-bottom-6)+"px";
   if(main.style.getPropertyValue("--lab-fit")!==fit)main.style.setProperty("--lab-fit",fit);
  }
  const left=Math.max(0,Math.min(b.left,p.left)-h.left),right=Math.max(0,h.right-Math.max(b.right,p.right));
  const value=left.toFixed(3)+"px "+right.toFixed(3)+"px "+b.width.toFixed(3)+"px";
  if(slot.dataset.headingInsets!==value){slot.dataset.headingInsets=value;slot.style.setProperty("--heading-left",left.toFixed(3)+"px");slot.style.setProperty("--heading-right",right.toFixed(3)+"px");slot.style.setProperty("--heading-board-width",b.width.toFixed(3)+"px");}
 }
}
const transverseObserver=new ResizeObserver(alignTransverseHeadings);
for(const selector of ["#appMain",".board-column","#sidePanel","#fenWorkspaceHeading"])transverseObserver.observe(document.querySelector(selector));
window.addEventListener("resize",alignTransverseHeadings);
function placeStudyHeading(slot,shared){
 const main=$("#appMain"),board=$(".board-column"),session=$("#curriculumSession");
 if(shared){if(slot.parentElement!==main)board.before(slot);}
 else {
  if(session.parentElement!==board)$("#puzzleBoardHeader").before(session);
  if(slot.parentElement!==board)$("#boardFrame").before(slot);
 }
 transverseHeading(slot,shared);main.classList.toggle("study-transverse",shared);
}
/* Move the actual lesson/chapter heading before the position, never a cloned control. */
function positionStudyHeading(slot){
 const activity=$("#learnActivity");
 const shared=!!(studio?.i03&&studio.prompt&&!i03Centered(studio));
 placeStudyHeading(slot,shared);
 if(studio?.i03&&!shared){slot.hidden=true;return;}
 if(master){
  const header=activity.querySelector(".library-reader-header");
  if(!header)return;
  if(master.exercise){
   const question=activity.querySelector("#libraryQuestion"),title=header.querySelector("#libraryChapterTitle");
   if(question&&title){title.replaceWith(question);question.classList.add("book-exercise-title");}
  }
  if(master.variant||master.branch){
   const current=$("#msg .book-comment-heading");
   if(current)header.append(current);
  }
  slot.append(header);
 }else if(studio&&!studio.i00&&!i03Centered(studio)&&!studio.editor&&(studio.curriculum||studio.diagnostic||studio.study||studio.notebook)){
  const intro=activity.querySelector(".unit-intro");
  if(!intro)return;
  // The existing return action remains with its original activity, preserving native Back.
  const back=intro.querySelector(".learn-back");
  if(back)intro.before(back);
  const eyebrow=intro.querySelector(":scope > .eyebrow");
  if(studio.curriculum||studio.study)eyebrow?.remove(); // phase already present in session line
  if(studio.diagnostic){
    eyebrow?.remove(); // area is represented by session line; progress stays with task
    const h=intro.querySelector("h2");
    if(h){const title=document.createElement("header");title.className="unit-intro";title.append(h);slot.append(title);}
  }else if(shared){
   // The long prompt is body text, not an introductory notice. Preserve its
   // literal nodes in the panel; only the title/identification/short notice move.
   const body=[...intro.children].filter(n=>!n.matches(".eyebrow,h2,.lede"));
   if(body.length)intro.after(...body);
   const id=document.createElement("div");id.className="eyebrow";id.textContent=i03Text("studyUnit");intro.prepend(id);
   slot.lang=uiLanguage;slot.append(intro,$("#curriculumSession"));
  }else slot.append(intro);
 }
 slot.hidden=!slot.childElementCount;
}
function localDragSide(){
  if(!gameInProgress()||pen)return "";
  if(againstBot()&&g.turn()!==BS.c)return premoveContext()?.side||"";
  return lock?"":g.turn();
}

// A drag previews the existing piece. Only a drop on this same position
// may reach tap(), which still owns move checks, clocks and promotion.
function bindLocalBoardDrag(board){
  let drag=null,skipClick=false;
  function clear(){
    if(!drag)return;
    drag.icon.style.removeProperty("translate");
    drag.source.classList.remove("dragging-piece");
    drag=null;
  }
  function cancel(){
    if(drag)skipClick=true;
    clear();
  }
  board.addEventListener("pointerdown",event=>{
    if(drag){cancel();return;}
    skipClick=false;
    if(!event.isPrimary||event.button!==0)return;
    const source=event.target.closest(".sq[data-square]"),icon=source?.querySelector(".pc");
    const side=board.dataset.dragSide;
    if(!side||!icon?.classList.contains(side)||side!==localDragSide())return;
    source.setPointerCapture(event.pointerId);
    drag={source,icon,side,id:event.pointerId,x:event.clientX,y:event.clientY,flip,token:TK,fen:g.fen(),moving:false};
  });
  board.addEventListener("pointermove",event=>{
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.icon.isConnected)return cancel();
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moving&&Math.hypot(dx,dy)<8)return;
    drag.moving=true;
    drag.source.classList.add("dragging-piece");
    drag.icon.style.translate=dx+"px "+dy+"px";
  });
  // A single piece drag is not a fling. Let the browser handle taps,
  // scrolling from other squares and pinch gestures as usual.
  board.addEventListener("touchmove",event=>{
    if(drag?.moving&&event.touches.length===1&&event.cancelable)event.preventDefault();
  },{passive:false});
  board.addEventListener("pointerup",event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const start=drag;
    clear();
    if(!start.moving)return;
    skipClick=true;
    if(!start.icon.isConnected||TK!==start.token||flip!==start.flip||g.fen()!==start.fen||
       start.side!==localDragSide()||document.querySelector("dialog[open]"))return;
    const end=document.elementFromPoint(event.clientX,event.clientY)?.closest(".sq[data-square]");
    if(!end||!board.contains(end)||end===start.source)return;
    const from=start.source.dataset.square,to=end.dataset.square;
    const selected=()=>g.turn()===start.side?sel:premoveFrom;
    if(selected()!==from)tap(from);
    if(selected()!==from)return;
    end.focus({preventScroll:true});
    board.dataset.dropped=to;
    try{tap(to);}finally{delete board.dataset.dropped;}
  });
  board.addEventListener("click",event=>{
    if(!skipClick||!event.detail)return;
    skipClick=false;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  for(const type of ["pointercancel","lostpointercapture"])board.addEventListener(type,event=>{
    if(event.pointerId===drag?.id)cancel();
  });
  document.addEventListener("keydown",event=>{
    if(drag&&event.key==="Escape"){cancel();event.preventDefault();event.stopPropagation();}
  },true);
  window.addEventListener("blur",cancel);
  window.addEventListener("resize",cancel);
  document.addEventListener("visibilitychange",cancel);
}

function renderFocusView(route,room) {
  const body=document.body;
  if ((body.dataset.focusView||"")!==route) {
    closeFocusMenu(false);
    if (route) body.dataset.focusView=route;
    else delete body.dataset.focusView;
  }
  $("#reviewFocusHeader").hidden=route!=="review"&&route!=="book"&&route!=="curriculum"&&route!=="diagnostic"&&route!=="puzzle"&&route!=="opening"&&route!=="endgame"&&route!=="lab"&&route!=="editor"&&route!=="notebook";
  const gameHeader=$("#gameFocusHeader");
  gameHeader.hidden=route!=="game";
  const localGame=route==="game"&&!room;
  transverseHeading(gameHeader,localGame);
  const side=localGame?localDragSide():"";
  if(side)$("#board").dataset.dragSide=side;
  else delete $("#board").dataset.dragSide;
  $("#bookFocusLine").hidden=route!=="book";
  $("#bookFocusSteps").hidden=route!=="book";
  workspaceOptions.hidden=!route;
  if (route==="game") {
    // The title and pace describe both the position and the game controls.
    const parent=localGame?$("#appMain"):$("#sidePanel");
    if (gameHeader.parentElement!==parent) parent.prepend(gameHeader);
    $("#gameFocusTitle").textContent=room?roomTitle(room):uiText(exam?"Prova de abertura":
      studyReturn?"Treino da Biblioteca":mode==="diagnostic"?"Partida diagnóstica":"Partida normal");
    $("#gameFocusPace").textContent=room?(ONLINE_CLOCKS[room.pace]?.replace("+"," + ")||""):mode==="diagnostic"?uiText("Ritmo nominal")+" "+timeLabel(timeChoice,true):timeLabel(timeChoice,true);
    const slot=$("#gameFocusHeader .focus-menu-slot");
    if (workspaceOptions.parentElement!==slot) slot.append(workspaceOptions);
  } else if (route==="review") {
    $("#reviewFocusTitle").textContent=$("#ttl").textContent;
    $("#reviewFocusContext").textContent=uiText("Análise");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="notebook") {
    $("#reviewFocusTitle").textContent=uiText("Caderno de estudos");
    $("#reviewFocusContext").textContent=uiText("Estudo pessoal");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="lab"||route==="editor") {
    $("#reviewFocusTitle").textContent=uiText(route==="editor"?"Editor de tabuleiro":studio?.labDemo?"Demonstração":"Laboratório FEN");
    $("#reviewFocusContext").textContent=uiText("Ferramentas de análise");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="endgame") {
    $("#reviewFocusTitle").textContent=uiText(learnSection==="encyclopedia"?"Enciclopédia":"Finais");
    $("#reviewFocusContext").textContent=uiText(endgameMode(studio.study));
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="opening") {
    $("#reviewFocusTitle").textContent=uiText(CO.personal?"Meu repertório":"Aberturas e defesas");
    $("#reviewFocusContext").textContent=uiText("Estudo de abertura");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="puzzle") {
    $("#reviewFocusTitle").textContent=uiText("Puzzles");
    $("#reviewFocusContext").textContent=uiText(puzzle.review?"Revisão":"Tática");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="diagnostic") {
    $("#reviewFocusTitle").textContent=uiText("Encontre seu ponto de partida");
    $("#reviewFocusContext").textContent=uiText("Diagnóstico individual");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="curriculum") {
    $("#reviewFocusTitle").textContent=studio.i03?i03Text("curriculum"):uiText("Currículo");
    $("#reviewFocusContext").textContent=studio.i03?i03Text("studyUnit"):uiText(studio.i00?"Aprender":"Unidade de estudo");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="book") {
    $("#reviewFocusTitle").textContent=libraryName(master.game);
    $("#reviewFocusContext").textContent=uiText("Biblioteca");
    $("#bookFocusLine").append(workspaceOptions);
  }
  if(route==="game"&&tab==="jogar"&&exam){
    const title=$("#examPanel > strong");
    if(title){const slot=$("#studyPositionHeading");slot.append(title);slot.hidden=false;}
  }
  contentReportRefresh(route);
}

function bindFocusView() {
  bindLocalBoardDrag($("#board"));
  const backIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  for (const id of ["#gameFocusBack","#reviewFocusBack"]) {
    $(id).innerHTML=backIcon+'<span data-ui-text="Voltar">'+uiText("Voltar")+'</span>';
    $(id).onclick=()=>{
      const restoresStudyFocus=tab==="aprender"&&Boolean(studio?.i00||studio?.i03||master||contextualActivityOrigin||contextualBackStack.length);
      closeFocusMenu(false);
      window.lanceNativeBack();
      if (!restoresStudyFocus&&!$("#leaveDialog").open&&!document.body.dataset.focusView) shellPageHeading().focus({preventScroll:true});
    };
  }
  workspaceOptions.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>';
  workspaceOptions.onclick=()=>{
    if (closeFocusMenu()||!document.body.dataset.focusView) return;
    document.body.dataset.workspaceMenu="open";
    workspaceOptions.setAttribute("aria-expanded","true");
    const buttons=[...$$("#appNav button[data-t]")].filter(button=>button.getClientRects().length);
    (buttons.find(button=>button.hasAttribute("aria-current"))||buttons[0])?.focus({preventScroll:true});
  };
  document.addEventListener("keydown",event=>{
    if (event.key==="Escape"&&closeFocusMenu()) event.preventDefault();
  });
  document.addEventListener("click",event=>{
    if (!event.target.closest?.("#appNav,#workspaceOptions")) closeFocusMenu(false);
  });
}
