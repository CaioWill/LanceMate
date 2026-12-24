// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// While a page is still gliding, the browser spends the touch on stopping it: pointerdown and pointerup
// arrive, but click never does. Bars that stay in place act on the release instead, once per touch.
// Mouse, keyboard, screen readers and click() from code keep using the ordinary click.
// allowed(button) can leave a release to the browser, for a button that can also be dragged.
let touchPressDone=null;
function bindTouchPress(bar,allowed=()=>true) {
  let press=null;
  const under=event=>{const button=document.elementFromPoint(event.clientX,event.clientY)?.closest("button");return button&&bar.contains(button)?button:null;};
  const end=()=>{press?.button.classList.remove("pressing");press=null;};
  bar.addEventListener("pointerdown",event=>{
    end();touchPressDone=null;
    if (event.pointerType==="mouse"||!event.isPrimary) return;
    const button=event.target.closest("button");
    if (!button||button.disabled) return;
    press={id:event.pointerId,button};
    button.classList.add("pressing");
  });
  bar.addEventListener("pointermove",event=>{
    if (press?.id===event.pointerId) press.button.classList.toggle("pressing",under(event)===press.button);
  });
  bar.addEventListener("pointerup",event=>{
    if (press?.id!==event.pointerId) return;
    const {button}=press;
    end();
    if (under(event)!==button||!allowed(button)) return;
    touchPressDone=event.pointerId;
    button.click();
  });
  bar.addEventListener("pointercancel",end);
  // The release already acted, so the browser must not send its own click as well.
  bar.addEventListener("touchend",event=>{if(event.cancelable&&touchPressDone!==null)event.preventDefault();},{passive:false});
}
window.addEventListener("pointerdown",()=>{touchPressDone=null;},true);
window.addEventListener("click",event=>{
  if (touchPressDone===null||!event.isTrusted||event.pointerType==="mouse"||event.pointerId!==touchPressDone) return;
  touchPressDone=null;
  event.preventDefault();event.stopImmediatePropagation();
},true);
