/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The notice that floats at the top of the screen, for whatever the app has to tell without stopping anyone. One at a time:
   the next waits for it. The line gets shorter and it leaves alone after six seconds; a touch opens what it is about, the X or
   a pull to the side or up sends it away, a held finger, the mouse over it or the focus inside stop the time. With a screen
   reader on, or when it is about the person's own work (stay), it waits for an answer. Nothing under it moves. */
const appNotice=(()=>{
  const TIME=6000, ROOM=3, SIDE=90, UP=30, SLIP=8;
  const PATHS={
    lying:"M5 7h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM6.500 12h.01M10 10v4",    review:"M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5",person:"M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2.500 20a6.500 6.500 0 0 1 13 0M18.500 8v6M15.500 11h6",
    down:"M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14",play:"M7 4l13 8-13 8z",cup:"M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M10 18h4",
    clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3.500 2",bell:"M6 9a6 6 0 0 1 12 0c0 6 3 7 3 8H3c0-1 3-2 3-8M10 21h4",alert:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v5M12 16.500v.01",check:"M5 13l4 4L19 7"
  };
  const drawn=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>', FOLD="M6 6l12 12M18 6L6 18";
  let current=null, queue=[], busy=()=>false;

  const reader=()=>{try {return JSON.parse(window.LanceNotify?.state?.()||"{}").reader===true;} catch(_) {return false;}};
  const shown=()=>{if (current&&!current.node.isConnected) current=null;return current;};
  /* {id, title, body, icon, picture, stay, act(), gone(), waited()}: gone when it left for good, waited when something started
     and it has to come back later. picture is an element in place of the icon, and wide puts it under the words; body can be an element too. */
  function show(notice) {
    if (busy(notice)) {queueMicrotask(()=>notice.waited?.());return notice;}
    if (shown()) {queue.push(notice);if (queue.length>ROOM) queue.shift();return notice;}
    draw(notice);return notice;
  }
  function draw(notice) {
    const node=document.createElement("section"), open=document.createElement("button"), mark=document.createElement("span"), words=document.createElement("span"), title=document.createElement("strong"), body=document.createElement("span"), shut=document.createElement("button"), line=document.createElement("span");
    node.className="app-notice"+(notice.wide?" wide":"");if (notice.id) node.id=notice.id;node.setAttribute("role","status");
    mark.className="app-notice-mark";if (notice.picture) {mark.classList.add("picture");mark.append(notice.picture);} else mark.innerHTML=drawn(PATHS[notice.icon]||PATHS.bell);
    title.textContent=notice.title;body.className="app-notice-body";body.append(notice.body||"");words.className="app-notice-words";words.append(title,body);
    open.type=shut.type="button";open.className="app-notice-open";open.append(mark,words);
    shut.className="app-notice-close";shut.setAttribute("aria-label",uiText("Fechar"));shut.innerHTML=drawn(FOLD);
    line.className="app-notice-line";line.append(document.createElement("i"));node.append(open,shut);
    const stay=notice.stay||reader();if (!stay) node.append(line);
    const here=current={notice,node,timer:0,left:TIME,since:0,stops:new Set(),watch:0,stay};
    let from=null, pulled=false;
    bindTouchPress(node,()=>!pulled);
    open.onclick=()=>{if (!pulled) {leave(here);notice.act?.();}};
    shut.onclick=()=>leave(here);
    node.onkeydown=event=>{if (event.key==="Escape") {event.stopPropagation();leave(here);}};
    node.addEventListener("pointerdown",event=>{
      pulled=false;if (!event.isPrimary||event.button||event.target.closest(".app-notice-close")) return;
      from=[event.clientX,event.clientY];pause(here,"hand");
    });
    node.addEventListener("pointermove",event=>{
      if (!from) return;
      const x=event.clientX-from[0], y=Math.min(0,event.clientY-from[1]);
      if (!pulled) {if (Math.abs(x)<=SLIP&&-y<=SLIP) return;pulled=true;node.setPointerCapture(event.pointerId);}
      node.style.transform=Math.abs(x)>Math.abs(y)?"translateX("+x+"px)":"translateY("+y+"px)";
    });
    const drop=event=>{
      if (!from) return;
      const x=event.clientX-from[0], y=event.clientY-from[1];from=null;resume(here,"hand");
      if (!pulled) return;
      if (event.type==="pointerup"&&Math.abs(x)>SIDE&&Math.abs(x)>Math.abs(y)) leave(here,"translateX("+(x>0?110:-110)+"%)");
      else if (event.type==="pointerup"&&-y>UP) leave(here);
      else node.style.transform="";
    };
    node.addEventListener("pointerup",drop);node.addEventListener("pointercancel",drop);
    node.addEventListener("pointerenter",event=>{if (event.pointerType==="mouse") pause(here,"mouse");});
    node.addEventListener("pointerleave",()=>resume(here,"mouse"));
    node.addEventListener("focusin",()=>pause(here,"focus"));
    node.addEventListener("focusout",event=>{if (!node.contains(event.relatedTarget)) resume(here,"focus");});
    document.getElementById("appHeader").after(node);
    if (document.hidden) here.stops.add("hidden");
    run(here);
    // Something started with the notice still there: it leaves, and comes back afterwards.
    here.watch=setInterval(giveWay,300);
  }
  function run(here) {
    clearTimeout(here.timer);
    here.node.classList.toggle("held",here.stops.size>0);
    if (here.stay||here.stops.size) return;
    here.since=performance.now();here.timer=setTimeout(()=>leave(here),here.left);
  }
  function pause(here,why) {
    if (!here.stops.size&&here.since) here.left=Math.max(0,here.left-(performance.now()-here.since));
    here.since=0;here.stops.add(why);run(here);
  }
  const resume=(here,why)=>{if (here.stops.delete(why)&&here===current) run(here);};
  function off(here) {clearTimeout(here.timer);clearInterval(here.watch);if (current===here) current=null;}
  /* The person or the time sent it away. */
  function leave(here,where="translateY(-140%)") {
    if (current!==here) return;
    off(here);
    const {node,notice}=here, inside=node.contains(document.activeElement);
    // It is over at once for the page; only the picture still slides out.
    node.removeAttribute("id");node.setAttribute("aria-hidden","true");node.inert=true;node.classList.add("leaving");node.style.transform=where;
    setTimeout(()=>node.remove(),240);
    if (inside) document.getElementById("ttl")?.focus({preventScroll:true});
    notice.gone?.();
    if (queue.length) setTimeout(next,260);
  }
  function next() {if (shown()||!queue.length) return;giveWay();if (queue.length) draw(queue.shift());}
  /* A game, a lesson or a window started: what cannot stay leaves at once, before the screen changes, and who sent it is told. */
  function giveWay() {
    const waiting=[...(shown()?[current.notice]:[]),...queue].filter(notice=>busy(notice));
    if (!waiting.length) return Boolean(busy());
    queue=queue.filter(notice=>!waiting.includes(notice));
    if (current&&waiting.includes(current.notice)) {const here=current;off(here);here.node.remove();}
    for (const notice of waiting) notice.waited?.();
    return true;
  }
  /* Takes away one kind of notice, on the screen or waiting. */
  function drop(which) {
    queue=queue.filter(notice=>!which(notice));
    if (shown()&&which(current.notice)) {const here=current;off(here);here.node.remove();if (queue.length) setTimeout(next,60);}
  }
  // Who comes back has the whole time to read it.
  document.addEventListener("visibilitychange",()=>{if (!shown()) return;if (document.hidden) pause(current,"hidden");else {current.left=TIME;resume(current,"hidden");}});

  return Object.freeze({show,giveWay,drop,get on() {return Boolean(shown());},waitWhile(rule) {busy=rule;}});
})();
