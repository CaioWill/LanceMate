/* SPDX-License-Identifier: AGPL-3.0-only */
/* The LanceMate is one app with two courses. The top bar, the bottom menu, "Mais", the settings, the account and
   the change of course exist once, here and in index.html. A course only says what it takes out:
   - data-only="chess" or data-only="english" on a piece of the screen that belongs to one course;
   - everything else is of the app and shows in both.
   The English course opens inside the app page, in #englishStage, so that nothing reloads between one and the other.
   It talks to the app through LanceShell and the app talks to it through EnglishCourse (english-app.js). */
const appShell=(()=>{
  const $=selector=>document.querySelector(selector), $$=selector=>document.querySelectorAll(selector); // this file runs before the main script
  const root=document.documentElement, stage=$("#englishStage");
  const TABS={aprender:"Aprender",cartoes:"Cartões",tutor:"Tutor"};
  // Screens of the app: opening one of them never changes the course.
  const SHARED=new Set(["more","profile","achievements","config","admin","help","community"]);
  const side=matchMedia("(min-width:1100px)");
  let frame=null, waiting=[], now={tab:"aprender",badges:{},full:false,ready:false}, told=false;

  // The course may answer before the main script of the page has run.
  const place=()=>{try{return tab;}catch(_){return "";}};
  const course=()=>root.dataset.course==="english"?"english":"chess";
  const home=()=>course()==="english"?"english":"aprender";
  const lesson=()=>now.ready?frame?.contentWindow?.EnglishCourse??null:null;
  const only=()=>{
    // hidden belongs to other code in some of these pieces, so the course has its own mark and its own rule.
    for (const button of $$("#appNav button[data-t]")) button.toggleAttribute("data-off",Boolean(button.dataset.only&&button.dataset.only!==course()));
  };
  function setCourse(id) {
    if (LanceCourse.current()!==id) LanceCourse.set(id);
    if (root.dataset.course===id) return;
    root.dataset.course=id;only();LanceCourse.paint();
  }

  /* ---------- the English page inside the app ---------- */
  function look() {
    const page=frame?.contentDocument?.documentElement;
    if (!page) return;
    const theme=root.dataset.theme==="dark"||root.dataset.theme==="light"?root.dataset.theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
    for (const [key,value] of Object.entries({theme,textSize:root.dataset.textSize||"normal",lmPalette:root.dataset.lmPalette||"original",navStyle:root.dataset.navStyle||"floating",motion:root.dataset.motion||"auto",season:root.dataset.season||"",menu:side.matches||screenEdges.rails?"side":"bottom"}))
      if (page.dataset[key]!==value) page.dataset[key]=value;
    // The camera beside the page, with the device lying down: the course keeps its own column in the middle.
    const rooms=root.hasAttribute("data-edges")?screenEdges.rooms():null;
    for (const side of ["left","right"]) {
      if (rooms) page.style.setProperty("--edge-"+side,Math.max(0,(screenEdges.manual()?rooms[side]:Math.max(rooms.left,rooms.right))-(screenEdges.rails?screenEdges.RAIL:0))+"px");
      else page.style.removeProperty("--edge-"+side);
    }
  }
  window.addEventListener("big-saved-room",event=>frame?.contentWindow?.EnglishCourse?.room?.(event.detail));
  function load() {
    if (frame) return;
    frame=document.createElement("iframe");
    frame.id="englishFrame";frame.title=uiText("Inglês");frame.allow="microphone; autoplay";
    // The test area of the app hands its own memory to the pages it opens.
    if (window.frameElement?.lanceTestArea) frame.lanceTestArea=window.frameElement.lanceTestArea;
    frame.addEventListener("load",look);
    stage.replaceChildren(frame);
    // The course reads its progress as it opens: only when it is known where it lives.
    void bigSaved.ready.then(()=>{frame.src="./raw/english.html";});
  }
  /* Data restored or joined from another device. The course writes what it has and stops writing, or it would put the old
     progress over the new one when the page closes; reload() makes it read everything again. */
  const freeze=keep=>frame?.contentWindow?.EnglishCourse?.freeze(keep); // false: what this page has is already of the past
  function reload() {
    if (!frame) return;
    now={...now,ready:false,full:false};waiting=[];
    void bigSaved.ready.then(()=>frame.contentWindow.location.replace(new URL("./raw/english.html",location.href)));
  }
  const whenReady=work=>{load();if (now.ready) work(lesson()); else waiting.push(work);};
  function sync() {
    const open=place()==="english";
    if (frame) frame.title=uiText("Inglês");
    tellDevice(open);
    stage.hidden=!open;$("#appMain").hidden=open;
    document.body.toggleAttribute("data-english-full",open&&now.full);
    document.body.toggleAttribute("data-english-first",open&&Boolean(now.first)&&!now.full); // before the first answer there is nothing behind the menu
    for (const [part,count] of Object.entries(now.badges)) {
      const button=$('#appNav [data-part="'+part+'"]'), badge=button?.querySelector(".nav-count");
      if (!badge) continue;
      badge.hidden=!count;badge.textContent=count>99?"99+":count||"";
      if (count) button.setAttribute("aria-label",uiText(TABS[part])+" "+uiText("{count} para hoje",{count:badge.textContent})); else button.removeAttribute("aria-label");
    }
    if (open) $("#appHeaderTitle").textContent=uiText(TABS[now.tab]);
  }
  /* Android: the keyboard pushes the page up and the microphone may be asked for only with English on the screen. */
  function tellDevice(open) {if (told!==open) {told=open;try {window.LanceFiles?.englishOpen?.(open);} catch(_) {}}}
  function show(part) {
    deviceVoice.stop();
    if (part) now.tab=part==="explorar"?"aprender":part; // Explorar is a side of Aprender, not a tab of the menu
    setCourse("english");window.LanceTutorVoices?.rest();
    whenReady(english=>{if (part) english.tab(part);english.visible(true);window.LanceVoices?.warm();});
    sync();
  }
  const leave=()=>{if (place()==="english") lesson()?.visible(false);};

  window.LanceShell=Object.freeze({
    /* The course says where it is: {tab, badges:{cartoes,tutor}, full, first}. full covers the top and the menu, as in an exercise. */
    state(next) {
      const before=now;now={...now,...next,badges:{...now.badges,...next.badges}};
      if (!place()) return;
      if (before.full&&!now.full) syncTouch("english"); // the lesson was left: what waited may come in
      if (now.full&&!before.full&&typeof notifications!=="undefined") notifications.giveWay();
      if (tab==="english"||before.badges.cartoes!==now.badges.cartoes||before.badges.tutor!==now.badges.tutor) {sync();syncShellNavigation();}
    },
    ready() {now={...now,ready:true};look();const list=waiting;waiting=[];for (const work of list) work(lesson());},
    changed() {syncTouch("english");},
    text:(...words)=>uiText(...words),
    packs:appPacks,
    ask:options=>appAsk(options),
    inkOwner:()=>{
      // O curso pode carregar antes das contas. Atualizar o perfil a cada abertura.
      try{return onlineRoom.session?.userId&&!onlineRoom.lan?JSON.stringify([onlineRoom.config?.url||"",onlineRoom.session.userId]):"local";}
      catch(_){return "local";}
    },
    get voices() {return window.LanceVoices;},
    /* Another voice was chosen, or the pack came or went: the course draws its listening buttons again. */
    voiceChanged() {frame?.contentWindow?.lanceVoiceReady?.();},
    open:destination=>openShellDestination(destination),
    openVoices:()=>HELP_GO.voices[1](),
    get calls() {return window.LanceCalls;},
    course:id=>LanceCourse.go(id),
    /* The "!" of the course opens the same window of the app. adopt() takes the reports saved by older versions. */
    report(subject) {
      const back=()=>{frame.focus();frame.contentDocument.querySelector("[data-a=relatar]")?.focus({preventScroll:true});}, context=Object.freeze({...subject,course:"ingles",back});
      contentReportOpen(context,null,()=>context);
    },
    adopt:rows=>typeof contentReportAdopt==="function"&&contentReportAdopt(rows),
    /* A search on YouTube or Spotify, outside the app (outside-search.js). True when it opened. */
    search:(place,text)=>outsideSearch(place,text),
    /* The course finished something that counts for the days in a row. */
    studied:()=>studyDays.done("english"),
    /* The day just done, told inside the page of the course; moved() when the person leaves that page. */
    dayStrip:()=>studyDayStrip.html(true),dayMoved:()=>studyDayStrip.moved(),
    /* The next step of the course, in the language of the app, for the home screen of the phone. */
    nextStep:text=>homeWidgets.next("english",text),
    get visible() {return place()==="english";}
  });
  LanceCourse.onGo=id=>{
    if (id===course()&&(id==="english"?tab==="english":!SHARED.has(tab))) return;
    openShellDestination(id==="english"?"english":"aprender");
  };
  // Theme, letters, palette and menu are chosen once, in the app, and reach the course as they change.
  new MutationObserver(look).observe(root,{attributes:true,attributeFilter:["data-theme","data-text-size","data-lm-palette","data-nav-style","data-season"]});
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",look);
  screenEdges.watch(look);
  side.addEventListener("change",look);
  // A ponte nativa usa a largura da janela inteira. A pauta desconta o recuo do curso.
  window.labStylus=(...args)=>{if(place()==="english")frame?.contentWindow?.labStylus?.(...args);};
  window.labPenTap=()=>{if(place()==="english")frame?.contentWindow?.labPenTap?.();};
  window.lanceVoiceReady=()=>frame?.contentWindow?.lanceVoiceReady?.();
  window.lanceVoiceDone=line=>frame?.contentWindow?.lanceVoiceDone?.(line); // Android speaks to the page, and the course waits inside it
  only();
  if (course()==="english") load();
  return {SHARED,TABS,course,home,setCourse,show,leave,sync,load,freeze,reload,whenReady,lesson,
    dayDone:()=>lesson()?.day(),
    ready:()=>now.ready, part:()=>now.tab, full:()=>place()==="english"&&now.full,
    busy:()=>Boolean(lesson()?.busy?.()),
    back:()=>Boolean(lesson()?.back())};
})();
