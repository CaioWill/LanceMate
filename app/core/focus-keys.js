// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The line around the focused button is for whoever walks through the app with a physical keyboard.
// The browser also shows it after typing on the screen keyboard or after Android's Back, because the app then moves
// the focus by code. So the app keeps the answer itself: <html data-keys> appears with Tab or an arrow key and
// leaves with the next touch or click. The page of the app and the course inside it share it.
// The look is in prototype-tokens.css; a rule that also changes background or border uses :where([data-keys] *).
(()=>{
  const roots=[],add=win=>{try{roots.push(win.document.documentElement);for(let i=0;i<win.length;i++)add(win[i]);}catch(_){}};
  const set=on=>{
    if (document.documentElement.hasAttribute("data-keys")===on) return;
    roots.length=0;let top=window;
    try{while(top.parent!==top&&top.parent.document) top=top.parent;}catch(_){}
    add(top);
    for (const root of roots) root.toggleAttribute("data-keys",on);
  };
  // a course that opens in the middle of the walk
  try{if(window.parent!==window&&parent.document.documentElement.hasAttribute("data-keys")) document.documentElement.setAttribute("data-keys","");}catch(_){}
  addEventListener("keydown",event=>{
    // the screen keyboard sends Tab and arrows without a physical position (code)
    if (!event.code||event.ctrlKey||event.altKey||event.metaKey) return;
    if (event.key==="Tab"||/^Arrow/.test(event.key)&&!event.target.closest?.("input,textarea,select,[contenteditable]")) set(true);
  },true);
  addEventListener("pointerdown",()=>set(false),true);
})();
