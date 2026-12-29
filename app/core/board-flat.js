/* SPDX-License-Identifier: AGPL-3.0-only */
/* A phone or tablet lying down with a board on the screen: the board takes the whole height and the
   rest goes to one column. The same controls are used; they only change place, and go back when the
   device stands up. Looks live in board-flat.css. */
const boardFlat=(()=>{
  const phone=matchMedia("(orientation:landscape) and (max-height:550px) and (max-width:1099px)"),
    tablet=matchMedia("(orientation:landscape) and (min-height:551px) and (min-width:900px) and (min-aspect-ratio:5/4) and (pointer:coarse)");
  const root=document.documentElement, homes=new Map(), faces=new Map(), one=id=>document.getElementById(id);
  let kind="", back=null, shown=0;
  const fits=()=>phone.matches?"phone":tablet.matches?"tablet":"";
  const icons={arrow:"M5 19 19 5M10 5h9v9",flag:"M5 21V4M5 4h12l-2 4 2 4H5",flip:"M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4",list:"M4 7h16M4 12h16M4 17h10",bulb:"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.900c.6.5 1 1.300 1 2.100h5c0-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z"};
  // Everything that stood around the board, in reading order.
  const above=["fenWorkspaceHeading","lesson","bookFocusLine","curriculumSession","reviewSession","puzzleBoardHeader","studyPositionHeading","cancelPremove"],
    below=["arenaBoards","reviewTools","reviewChart","liveBoardTools","boardDescription"],
    short=[["pen","arrow","Setas"],["flipGame","flip","Virar"],["reviewFlip","flip","Virar"],["abandonGame","flag","Desistir"],["lessonHint","bulb","Dica"],["puzzleHint","bulb"],["guideHint","bulb"],["backToLearnList","list","Treinos"]];

  // The Arena and the live games have their own pages while standing; lying down they are board screens too.
  const route=(arena,live)=>fits()?arena?"arena":live?"live":"":"";

  function place(node,parent,before=null) {
    if (!node||node.parentElement===parent&&homes.has(node)) return;
    if (!homes.has(node)) {const mark=document.createComment("");node.before(mark);homes.set(node,mark);}
    parent.insertBefore(node,before);
  }
  function arrange(route) {
    const main=one("appMain"), side=one("sidePanel");
    place(one("reviewFocusHeader"),main,main.firstChild);
    const first=[...side.children].find(node=>!above.includes(node.id));
    for (const id of above) place(one(id),side,first);
    for (const id of below) place(one(id),side);
    for (const [id,icon,label] of short) {
      const button=one(id);
      if (!button||id==="backToLearnList"&&route!=="puzzle"||button.querySelector(".flat-icon")) continue;
      faces.set(button,{html:button.innerHTML,key:button.dataset.uiText});
      const text=document.createElement("span"), named=label||button.dataset.uiText;
      text.textContent=label?uiText(label):button.textContent.trim();
      if (named) text.dataset.uiText=named;
      delete button.dataset.uiText;
      button.innerHTML='<svg class="icon flat-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[icon]+'"/></svg>';
      button.append(text);
    }
    for (const button of faces.keys()) if (!button.isConnected) faces.delete(button);
    shortName(route);
    root.toggleAttribute("data-flat-following",route==="live"&&Boolean(broadcast.following&&!broadcast.branch));
    if (route!=="game") return;
    const score=one("gameScore"), moves=g.history().length;
    if (!score.hidden) score.open=true;
    // After the game there is one line of buttons: the result, the review and what comes next.
    if (outcome) for (const id of ["newOptions","returnExam","returnLibrary"]) place(one(id),one("resultActions"));
    const now=moves+(outcome?"!":"");
    if (now===shown) return;
    shown=now;
    if (outcome) side.scrollTop=0;
    else score.querySelector("td.last")?.scrollIntoView({block:"nearest"});
  }
  // The screen's own title goes to the top line, so the column starts with what to do now.
  const titles={puzzle:"#puzzleBoardHeader h2",curriculum:"#studyPositionHeading h2",endgame:"#studyPositionHeading h2",diagnostic:"#studyPositionHeading h2",opening:"#openingLessonTitle",notebook:":is(#studyPositionHeading,#learnActivity) h2"};
  function shortName(route) {
    const heading=document.querySelector("#reviewFocusHeader .focus-heading");
    let name=document.querySelector("#reviewFocusHeader .flat-name");
    const title=titles[route]&&document.querySelector(titles[route]), text=title?.textContent.trim();
    if (!text) {name?.remove();delete root.dataset.flatName;return;}
    if (!name) {name=document.createElement("div");name.className="flat-name";name.innerHTML="<b></b><small></small>";heading.after(name);}
    const extra=route==="puzzle"?title.parentElement.querySelector(":scope > span")?.textContent.replace(/^\D+/,"")||"":"";
    if (name.firstChild.textContent!==text) name.firstChild.textContent=text;
    if (name.lastChild.textContent!==extra) name.lastChild.textContent=extra;
    root.dataset.flatName="1";
  }
  // The colour is in the dot and in the board; the rating and the missing clock take the free space.
  function opponent(details,rating) {
    if (!fits()) return;
    const [side,...rest]=details.textContent.split(" · ");
    details.innerHTML='<span class="flat-rating">'+escapeHTML(String(rating||""))+'</span><span class="flat-out">'+escapeHTML(side)+'</span><span class="flat-clock">'+escapeHTML(rest.join(" · "))+'</span>';
  }
  function restore() {
    document.querySelector("#reviewFocusHeader .flat-name")?.remove();delete root.dataset.flatName;
    for (const [node,mark] of [...homes].reverse()) mark.replaceWith(node);
    homes.clear();
    for (const [button,{html,key}] of faces) if (button.querySelector(".flat-icon")) {button.innerHTML=html;if (key) {button.dataset.uiText=key;button.textContent=uiText(key);}}
    faces.clear();shown=0;
    if (one("gameScore")) one("gameScore").open=false;
  }
  // What was being read stays in view when the device turns, and turning back returns to the same point.
  // The point is noted while reading: by the time a turn is reported the old area already has its new size.
  const scroller=()=>one(kind?"sidePanel":"appMain");
  let point={was:0,read:null}, noting=0, touched=false, held=null;
  function note() {
    if (fits()!==kind) return;
    const area=scroller(), top=area.getBoundingClientRect().top;
    // The highest text on the screen, not the first one in the page: standing up, the columns show it in another order.
    let read=null, height=Infinity;
    if (area.scrollTop>0) for (const node of one("sidePanel").querySelectorAll("p,h2,h3,summary,button,tr,li")) {
      if (!node.getClientRects().length) continue;
      const at=node.getBoundingClientRect().top;
      if (at>=top&&at<height) {read=node;height=at;}
    }
    point={was:area.scrollTop,read};
  }
  for (const id of ["sidePanel","appMain"]) one(id).addEventListener("scroll",()=>{
    if (!document.body.dataset.focusView||fits()!==kind) return;
    point.was=scroller().scrollTop;
    clearTimeout(noting);noting=setTimeout(note,120);
  },{passive:true});
  // The bars of the phone come and go after a turn and move the text a little: only a touch, the wheel or a key is reading on.
  for (const type of ["pointerdown","wheel","keydown"]) addEventListener(type,()=>{touched=true;held=null;},{passive:true,capture:true});
  addEventListener("resize",()=>{if (held!==null&&!touched&&document.body.dataset.focusView&&fits()===kind) requestAnimationFrame(()=>{if (held!==null&&!touched) scroller().scrollTop=held;});});
  function turn(next) {
    const from=kind, {was,read}=point;
    clearTimeout(noting);
    if (kind) restore();
    kind=next;
    if (kind) root.dataset.boardFlat=kind;else delete root.dataset.boardFlat;
    try {window.LanceFiles?.boardFlat?.(Boolean(kind),getComputedStyle(document.body).backgroundColor);} catch (_) {}
    return ()=>{
      const now=scroller();
      held=back&&back.to===kind&&!touched?back.was:null;
      if (held!==null) now.scrollTop=held;
      else if (read?.isConnected) now.scrollTop+=read.getBoundingClientRect().top-now.getBoundingClientRect().top;
      back={to:from,was};touched=false;
      point={was:now.scrollTop,read};
    };
  }
  function sync(route=document.body.dataset.focusView||"") {
    const next=route&&!document.querySelector(".board-column").hidden?fits():"";
    const after=next!==kind?turn(next):null;
    if (kind) arrange(route);
    after?.();
  }
  // Some lessons write their buttons after the screen is drawn.
  const late=new MutationObserver(()=>{if (kind) arrange(document.body.dataset.focusView||"");});
  for (const id of ["learnActivity","liveBoardTools"]) late.observe(one(id),{childList:true,subtree:true});
  for (const query of [phone,tablet]) query.addEventListener("change",()=>{
    // A local game writes "your turn" and shows other buttons; the other screens only change place.
    const route=document.body.dataset.focusView;
    if (["arena","broadcast"].includes(tab)) draw();
    else if (route==="game") {if (tab==="jogar"&&!lock&&!outcome) st();draw();} // a room too: its title changes place
    else if (route&&route!=="game") renderFocusView(route);
    else sync();
  });
  // On its side the message is about the player: whose turn it is comes first.
  const turnText=text=>fits()&&tab==="jogar"&&matchOpen&&botMode()&&g.turn()===BS.c?uiText("Sua vez")+(g.in_check()?" · "+uiText("Xeque!"):""):text;
  return Object.freeze({fits,sync,route,turnText,opponent,get on() {return Boolean(kind);}});
})();
Object.assign(UI_MESSAGES,{"Virar":["Flip","Girar"]});
