/* SPDX-License-Identifier: AGPL-3.0-only */
const workspaceOptions=document.getElementById("workspaceOptions");

function closeFocusMenu(returnFocus=true) {
  if (document.body.dataset.workspaceMenu!=="open") return false;
  delete document.body.dataset.workspaceMenu;
  workspaceOptions.setAttribute("aria-expanded","false");
  if (returnFocus) workspaceOptions.focus({preventScroll:true});
  return true;
}

/* The three dots. In a game with the device standing, and in the review, they open what can be done to that board. In the other
   activities they open the main menu, as always. In a game nothing here leaves it or gives it up: that is the arrow at the top, that
   asks first. */
const gameMenu=(()=>{
  const PATHS={flip:"M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4",pen:"M5 19 19 5M10 5h9v9",focus:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
    play:"M7 5v14l12-7z",study:"M3 3v18h18M7 15l3-4 3 2 5-7",tutor:"M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14"};
  const at=id=>document.getElementById(id), usable=([id])=>at(id)&&!at(id).closest("[hidden]");
  const arrows=()=>uiText(pen?"Parar de desenhar setas":"Desenhar setas");
  // In a game the buttons are the ones of the page, that leave the page while they are here.
  const game=()=>talkUpright.matches&&!boardFlat.fits()&&!outcome?[["flipGame","flip"],["pen","pen"],["focusBoard","focus"]].filter(usable)
    .map(([id,icon])=>({id,icon,label:id==="pen"?arrows():at(id).textContent,run:()=>at(id)?.click()})):[];
  const review=()=>{
    if (tab!=="rev"||!R) return [];
    const trying=R.br||Boolean(R.exercise), own=R.self&&!trying;
    return [{id:"flip",icon:"flip",label:uiText("Inverter tabuleiro"),run:flipReview},
      {id:"pen",icon:"pen",label:arrows(),run:()=>$("#pen").onclick()},
      !boardFlat.fits()&&{id:"focus",icon:"focus",label:uiText(concentration?"Sair do modo concentração":"Modo concentração"),run:toggleConcentration},
      !trying&&!own&&R.g.mv.length&&{id:"play",icon:"play",label:uiText("Jogar daqui"),run:playFromHere},
      !trying&&R.g.mv.length&&{id:"study",icon:own?"tutor":"study",label:uiText(own?"Revisão do tutor":"Minha análise"),run:()=>switchReview(!R.self)}].filter(Boolean);
  };
  const here=()=>document.body.dataset.focusView==="game"?game():document.body.dataset.focusView==="review"?review():[];
  const title=()=>document.body.dataset.focusView==="review"?"Opções da revisão":"Opções da partida";
  let list=null;
  return {
    opens:route=>route==="game"||route==="review",
    sync(route) {
      const sheet=this.opens(route), actions=sheet?here():[], name=sheet?title():"Menu principal";
      document.body.toggleAttribute("data-game-menu",route==="game"&&actions.length>0);
      workspaceOptions.hidden=!route||sheet&&!actions.length;
      if (workspaceOptions.dataset.uiLabel!==name||workspaceOptions.getAttribute("aria-label")!==uiText(name)) {workspaceOptions.dataset.uiLabel=name;workspaceOptions.setAttribute("aria-label",uiText(name));}
      if (sheet) {workspaceOptions.setAttribute("aria-haspopup","dialog");workspaceOptions.removeAttribute("aria-controls");workspaceOptions.removeAttribute("aria-expanded");}
      else if (!workspaceOptions.hasAttribute("aria-controls")) {workspaceOptions.removeAttribute("aria-haspopup");workspaceOptions.setAttribute("aria-controls","appNav");workspaceOptions.setAttribute("aria-expanded","false");}
      if (!actions.length&&list?.open) list.close();
    },
    open() {
      const actions=here();if (!actions.length) return;
      list=appWindows.open({title:uiText(title()),className:"app-choice game-menu"});
      for (const {id,icon,label,run} of actions) {
        const button=document.createElement("button"), text=document.createElement("span");button.type="button";button.dataset.for=id;
        button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS[icon]+'"/></svg>';text.textContent=label;button.append(text);
        button.onclick=()=>{list.close();run();};
        list.body.append(button);
      }
      list.body.querySelector("button").focus({preventScroll:true});
    }
  };
})();
Object.assign(UI_MESSAGES,{"Opções da partida":["Game options","Opciones de la partida"],"Menu principal":["Main menu","Menú principal"],"Desenhar setas":["Draw arrows","Dibujar flechas"],"Parar de desenhar setas":["Stop drawing arrows","Dejar de dibujar flechas"]});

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
function placeStudyHeading(slot){
 // Lying down, the headings stay beside the board (board-flat.js).
 if(boardFlat.fits()){transverseHeading(slot,false);return;}
 const board=$(".board-column"),session=$("#curriculumSession");
 if(session.parentElement!==board)$("#puzzleBoardHeader").before(session);
 if(slot.parentElement!==board)$("#boardFrame").before(slot);
 transverseHeading(slot,false);
}
/* Move the actual lesson/chapter heading before the position, never a cloned control. */
function positionStudyHeading(slot){
 const activity=$("#learnActivity");
 placeStudyHeading(slot);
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
 }else if(studio&&!studio.editor&&(studio.curriculum||studio.diagnostic||studio.study||studio.notebook)){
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
  }else slot.append(intro);
 }
 slot.hidden=!slot.childElementCount;
}
/* Whose pieces follow the finger now, on every board: the same screens and moments in which tap() moves a piece. */
function boardDragSide(){
  if(pen||tab==="jogar"&&!gameInProgress())return "";
  const waiting=premoveContext();
  if(waiting&&g.turn()!==waiting.side)return waiting.side;
  if(lock||g.game_over()||againstBot()&&g.turn()!==BS.c||!boardAnswers())return "";
  if(tab==="online"&&(sharedStudy.active?sharedStudy.arrow||!studyCanMove():!roomCanMove()))return "";
  if(tab==="arena"&&!arenaReady(arena.session?.boards[arena.selected]))return "";
  if(tab==="aprender"&&(puzzle?.done||studio&&(studio.editor||studio.stage==="visualize"||studio.matePreview||studio.diagnostic&&(studio.needsRefresh||studio.probe&&studio.done))))return "";
  return g.turn();
}

// A drag previews the existing piece. Only a drop on this same position
// may reach tap(), which still owns move checks, clocks and promotion.
function bindBoardDrag(board){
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
    if(!side||!icon?.classList.contains(side)||side!==boardDragSide())return;
    source.setPointerCapture(event.pointerId);
    drag={source,icon,side,id:event.pointerId,x:event.clientX,y:event.clientY,flip,token:TK,fen:g.fen(),moving:false,left:false};
  });
  board.addEventListener("pointermove",event=>{
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.icon.isConnected)return cancel();
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moving&&Math.hypot(dx,dy)<8)return;
    drag.moving=true;
    const home=drag.source.getBoundingClientRect();
    if(event.clientX<home.left||event.clientX>home.right||event.clientY<home.top||event.clientY>home.bottom)drag.left=true;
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
       start.side!==boardDragSide()||document.querySelector("dialog[open]"))return;
    const end=document.elementFromPoint(event.clientX,event.clientY)?.closest(".sq[data-square]");
    if(!end||!board.contains(end))return;
    if(end===start.source){
      // A finger that only trembled inside its square meant to tap. One that left and came back gave up.
      if(!start.left)start.source.click();
      return;
    }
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

/* Standing up, what the tutor says comes right under the board: an answer below the fold looks like no answer. */
const TALK_ROUTES=new Set(["puzzle","opening","endgame","curriculum","diagnostic"]), talkUpright=matchMedia("(orientation:portrait) and (max-width:1099px)");
const talkReveal={at:0,home:null,
  under() {return TALK_ROUTES.has(document.body.dataset.focusView)&&talkUpright.matches&&!boardFlat.fits();},
  arrange() {
    const reading=$("#boardDescription"), on=this.under();
    document.body.toggleAttribute("data-talk-under",on);
    if (boardFlat.fits()) return;
    if (!this.home) {this.home=document.createComment("");reading.before(this.home);}
    if (on) {if (reading.parentElement!==$("#sidePanel")) $("#sidePanel").append(reading);}
    else if (reading.previousSibling!==this.home) this.home.after(reading);
  },
  // After a touch, the text has to be on the screen, with the board still in view as much as it fits.
  show() {
    if (!this.under()||performance.now()-this.at>12000) return;
    const area=$("#msg").getBoundingClientRect(), nav=$("#appNav").getBoundingClientRect(), sticky=[...document.querySelectorAll("#appMain .guide-actions")].find(node=>getComputedStyle(node).position==="sticky"&&node.getClientRects().length);
    const floor=Math.min(innerHeight,nav.height&&nav.top>innerHeight/2?nav.top:innerHeight)-(sticky?.offsetHeight??0)-8, over=area.bottom-floor;
    if (over<=0||!area.height) return;
    const by=Math.min(over,area.top-60);
    if (by>0) ($("#appMain").scrollHeight>$("#appMain").clientHeight+1&&/auto|scroll/.test(getComputedStyle($("#appMain")).overflowY)?$("#appMain"):document.scrollingElement).scrollBy({top:by});
  }
};
for (const kind of ["pointerup","keydown"]) document.addEventListener(kind,event=>{if (event.target.closest?.("#board,#sidePanel")) talkReveal.at=performance.now();},true);
new MutationObserver(()=>requestAnimationFrame(()=>talkReveal.show())).observe(document.querySelector("#msg"),{childList:true,subtree:true,characterData:true});
talkUpright.addEventListener("change",()=>{gameMenu.sync(document.body.dataset.focusView||"");if (TALK_ROUTES.has(document.body.dataset.focusView)) draw();});

function renderFocusView(route,room) {
  const body=document.body;
  if ((body.dataset.focusView||"")!==route) {
    closeFocusMenu(false);
    if (route) body.dataset.focusView=route;
    else delete body.dataset.focusView;
  }
  talkReveal.arrange();
  $("#reviewFocusHeader").hidden=route!=="review"&&route!=="book"&&route!=="curriculum"&&route!=="diagnostic"&&route!=="puzzle"&&route!=="opening"&&route!=="endgame"&&route!=="lab"&&route!=="editor"&&route!=="notebook"&&route!=="arena"&&route!=="live";
  const gameHeader=$("#gameFocusHeader");
  gameHeader.hidden=route!=="game";
  const localGame=route==="game"&&!room;
  transverseHeading(gameHeader,localGame);
  const side=boardDragSide();
  if(side)$("#board").dataset.dragSide=side;
  else delete $("#board").dataset.dragSide;
  $("#bookFocusLine").hidden=route!=="book";
  $("#bookFocusSteps").hidden=route!=="book";
  gameMenu.sync(route);
  if (route==="game") {
    // The title and pace describe both the position and the game controls.
    const parent=localGame||boardFlat.fits()?$("#appMain"):$("#sidePanel");
    if (gameHeader.parentElement!==parent) parent.prepend(gameHeader);
    $("#gameFocusTitle").textContent=room?roomTitle(room):uiText(exam?"Prova de abertura":
      studyReturn?"Treino da Biblioteca":mode==="diagnostic"?"Partida diagnóstica":"Partida normal");
    $("#gameFocusPace").textContent=room?(ONLINE_CLOCKS[roomPace(room)]?.replace("+"," + ")||""):mode==="diagnostic"?uiText("Ritmo nominal")+" "+timeLabel(timeChoice,true):timeLabel(timeChoice,true);
    const slot=$("#gameFocusHeader .focus-menu-slot");
    if (workspaceOptions.parentElement!==slot) slot.append(workspaceOptions);
  } else if (route==="review") {
    $("#reviewFocusTitle").textContent=$("#ttl").textContent;
    $("#reviewFocusContext").textContent=uiText("Análise");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="arena"||route==="live") {
    $("#reviewFocusTitle").textContent=route==="arena"?$("#arenaActiveTitle")?.textContent||uiText("Arena"):"";
    $("#reviewFocusContext").textContent="";
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="notebook") {
    $("#reviewFocusTitle").textContent=uiText("Caderno de estudos");
    $("#reviewFocusContext").textContent=uiText("Estudo pessoal");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="lab"||route==="editor") {
    $("#reviewFocusTitle").textContent=uiText(route==="editor"?"Montar posição":studio?.labDemo?"Demonstração":"Analisar posição");
    $("#reviewFocusContext").textContent=uiText("Ferramentas de análise");
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="endgame") {
    [$("#reviewFocusTitle").textContent,$("#reviewFocusContext").textContent]=guideHeading();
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
    $("#reviewFocusTitle").textContent=uiText("Aulas");
    $("#reviewFocusContext").textContent=uiText(lessonGroup(studio.curriculum));
    $("#reviewFocusHeader .focus-menu-slot").append(workspaceOptions);
  } else if (route==="book") {
    $("#reviewFocusTitle").textContent=libraryName(master.game);
    $("#reviewFocusContext").textContent=uiText("Biblioteca");
    $(boardFlat.fits()?"#reviewFocusHeader .focus-menu-slot":"#bookFocusLine").append(workspaceOptions);
  }
  if(route==="game"&&tab==="jogar"&&exam){
    const title=$("#examPanel > strong");
    if(title){const slot=$("#studyPositionHeading");slot.append(title);slot.hidden=false;}
  }
  contentReportRefresh(route);
  boardFlat.sync(route);
}

function bindFocusView() {
  bindBoardDrag($("#board"));
  bindEditorDrag($("#board"));
  const backIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  for (const id of ["#gameFocusBack","#reviewFocusBack"]) {
    $(id).innerHTML=backIcon+'<span data-ui-text="Voltar">'+uiText("Voltar")+'</span>';
    $(id).onclick=()=>{
      const restoresStudyFocus=tab==="aprender"&&Boolean(master||contextualActivityOrigin||contextualBackStack.length);
      closeFocusMenu(false);
      window.lanceNativeBack();
      if (!restoresStudyFocus&&tab!=="broadcast"&&!$("#leaveDialog").open&&!document.body.dataset.focusView) shellPageHeading().focus({preventScroll:true});
    };
  }
  workspaceOptions.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>';
  workspaceOptions.onclick=()=>{
    if (gameMenu.opens(document.body.dataset.focusView)) return gameMenu.open();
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
