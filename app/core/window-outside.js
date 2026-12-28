/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* A touch beside a window closes it, in every window of the app and of the English course: the one on top only, and the same way
   as Back and Esc, so a window that holds, or that asks first, does it here too. The touch has to begin and to end outside:
   selecting text or scrolling and letting go beside the window closes nothing. data-outside="off" is for what cannot be left by accident. */
(()=>{
  const DOUBLE=350, opened=new WeakMap(), written=new WeakSet();
  let down=null;
  const out=(dialog,event)=>{
    const box=dialog.getBoundingClientRect();
    return event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom;
  };
  const outside=event=>event.target instanceof HTMLDialogElement&&event.target.matches(":modal")&&event.target.dataset.outside!=="off"&&out(event.target,event)?event.target:null;
  new MutationObserver(changes=>{
    for (const {target} of changes) if (target instanceof HTMLDialogElement&&target.open) {opened.set(target,performance.now());written.delete(target);}
  }).observe(document,{subtree:true,attributes:true,attributeFilter:["open"]});
  // A window added already open is seen by its first touch.
  const age=dialog=>performance.now()-(opened.get(dialog)??-DOUBLE);
  addEventListener("pointerdown",event=>{
    const dialog=event.isPrimary&&!event.button?outside(event):null;
    // The second touch of a double tap falls beside what has just opened: it does not count.
    down=dialog&&age(dialog)>=DOUBLE?dialog:null;
  },true);
  addEventListener("pointercancel",()=>{down=null;},true);
  addEventListener("input",event=>{
    const field=event.target, dialog=field instanceof Element?field.closest("dialog"):null;
    if (dialog&&field.matches("textarea,input:not([type=search],[type=checkbox],[type=radio],[type=range],[type=file],[type=color])")) written.add(dialog);
  },true);
  const typed=dialog=>written.has(dialog)&&[...dialog.querySelectorAll("textarea,input")].some(field=>field.matches("textarea,input:not([type=search],[type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=hidden])")&&field.value.trim()&&field.value!==field.defaultValue);
  addEventListener("click",async event=>{
    const dialog=down;down=null;
    if (!dialog||event.target!==dialog||!out(dialog,event)||!dialog.open) return;
    event.stopPropagation();
    // cancel is what Esc sends. Refused, the window has its own way out, or stays.
    if (!dialog.dispatchEvent(new Event("cancel",{cancelable:true}))) return;
    if (typed(dialog)&&window.appAskDiscard&&!await window.appAskDiscard()) return;
    if (dialog.open) dialog.close();
  },true);
})();
