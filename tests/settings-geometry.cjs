// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const sections=Object.freeze(["settingsLook","settingsPlay","settingsNotify","settingsAccess","settingsAccount","settingsHelp"]);
function measureSettings() {
 const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
 const info=sel=>{
  const e=document.querySelector(sel),s=getComputedStyle(e),r=document.createRange();
  r.selectNodeContents(e);
  return {rect:rect(e),text:rect(r),display:s.display,clip:s.clipPath,padding:s.padding,position:s.position};
 };
 const m=document.querySelector("#appMain"),s=document.querySelector("#settings");
 const t=info("#ttl"),side=info(".settings-index-title"),h=info("#settingsLook");
 const f=info(".settings-index button"),card=info(".appearance-card"),q=info("#quickConventional");
 const layout=info(".settings-layout"),title=side.display==="none"?t:side;
 const targets=[...s.querySelectorAll("[data-settings-target]")];
 return {t,side,h,f,card,q,layout,title,board:info("#appearanceFullBoard"),index:info(".settings-index"),
  slot:info("#quickPlaySlot"),columns:getComputedStyle(s.querySelector(".settings-layout")).gridTemplateColumns,
  headingDelta:h.text[1]-title.text[1],cardDelta:card.rect[1]-f.rect[1],
  overflow:Math.max(m.scrollWidth-m.clientWidth,s.scrollWidth-s.clientWidth),inset:h.text[0]-card.rect[0],
  qHidden:document.querySelector("#quickConventional").hidden,fabHidden:document.querySelector("#quickPlay").hidden,
  summary:document.querySelector("#quickPlaySummary").textContent,prefs:[prefs.quickMode,prefs.quickBot,prefs.quickTime],
  count:document.querySelectorAll("#quickConventional").length,slotParent:document.querySelector("#quickConventional").parentElement.id,
  semantic:document.querySelector("#ttl").tagName,aria:document.querySelector(".settings-index-title").getAttribute("aria-hidden"),
  anchors:targets.length,targets:targets.map(n=>n.dataset.settingsTarget),buttonRects:targets.map(rect),
  headings:[...s.querySelectorAll(".settings-group > h2")].map(n=>n.id),
  modeHeight:rect(s.querySelector("select[data-pref=appearance]"))[3],
  quickButton:rect(document.querySelector("#quickPlayConventional")),
  quickSummary:rect(document.querySelector("#quickPlaySummary"))};
}
function assertSettings(a,w,mode) {
 assert(a.overflow<=1);
 assert.equal(a.count,1);
 assert.equal(a.slotParent,"quickPlaySlot");
 assert.equal(a.qHidden,mode==="floating");
 assert.equal(a.fabHidden,mode==="normal");
 assert.equal(a.aria,"true");
 assert.deepEqual(a.targets,sections);
 assert.deepEqual(a.headings,sections);
 assert(Math.abs(a.inset-14)<=1);
 assert(a.buttonRects.every(r=>r[3]>=44));
 assert(a.modeHeight>=44);
 if(mode==="normal"){
  const [x,y,width,height]=a.q.rect,[bx,by,bw,bh]=a.quickButton,[sx,sy,sw,sh]=a.quickSummary;
  assert(bh>=44&&bw>0&&sw>0&&sh>0);
  assert(Math.min(bx,sx)>=x-1&&Math.max(bx+bw,sx+sw)<=x+width+1);
  assert(Math.min(by,sy)>=y-1&&Math.max(by+bh,sy+sh)<=y+height+1);
  assert(sx>=bx+bw-1||sy>=by+bh-1);
 }
 assert(Math.abs(a.board.rect[2]-a.board.rect[3])<=1);
 const last=a.buttonRects.at(-1);
 assert(Math.abs(last[0]-a.index.rect[0])<=1&&Math.abs(last[2]-a.index.rect[2])<=1);
 if(w>=850){
  assert.equal(a.side.display,"block");
  assert.notEqual(a.t.clip,"none");
  assert(Math.abs(a.headingDelta)<=1);
  assert(Math.abs(a.cardDelta)<=1);
  if(mode==="normal"){
   assert(a.q.rect[1]+a.q.rect[3]<=Math.min(a.title.rect[1],a.h.rect[1])+1);
   assert(Math.abs(a.q.rect[2]-a.layout.rect[2])<=1);
  }else assert.equal(a.slot.rect[3],0);
 }else{
  assert.equal(a.side.display,"none");
  assert.equal(a.t.clip,"none");
 }
}
function compareSettings(before,after,w) {
 assert.deepEqual(after.prefs,before.prefs);
 assert.equal(after.summary,before.summary);
 assert(Math.abs(after.card.rect[2]-before.card.rect[2])<=1);
 if(w>=850&&w<1100)return;
 assert.deepEqual(after.title.rect,before.title.rect);
 // On a single column the quick summary and the fifth destination may wrap.
 const deltaIndex=w<850?after.index.rect[3]-before.index.rect[3]:0;
 const deltaQuick=w<850?after.slot.rect[3]-before.slot.rect[3]:0;
 if(deltaQuick!==0){
  assert(!after.qHidden);
  assert.equal(deltaQuick,after.q.rect[3]-before.q.rect[3]);
  assert(after.quickSummary[1]>=after.quickButton[1]+after.quickButton[3]-1);
 }
 const deltaField=after.modeHeight-before.modeHeight;
 assert(deltaField>=0&&deltaField<=2);
 const [x,y,width,height]=before.card.rect;
 assert.deepEqual(after.card.rect,[x,y+deltaIndex+deltaQuick,width,height+deltaField]);
}
module.exports={sections,measureSettings,assertSettings,compareSettings};
