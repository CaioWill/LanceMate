// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Percurso dos cartões com respostas certas. Não supõe que o conteúdo de
// frases já está completo. O teste english-practice valida essa outra parte.
const assert=require("node:assert/strict");
require("../tools/english-plan.cjs");
require("../app/raw/english-plan-index.js");
require("../app/core/english-plan.js");
const X=require("../app/core/english-store.js"),Q=EnglishPlan;
const start=Date.UTC(2026,0,10,15);
for(const n of [1,5,10,20]){
 const d=X.blank();X.data=d;d.plan={n,ts:start};
 for(const [,unit] of EnglishPlanIndex.groups)d.steps[unit]=6;
 let today=start,learned=0,days=0,peak=0;
 X.now=()=>today;
 while(learned<Q.order.length){
  const p=Q.daily(d,today);
  assert.equal(p.left,Q.order.length-learned);
  assert.equal(p.room,p.cap);
  peak=Math.max(peak,p.due.length);
  for(const id of p.due.slice(0,p.room))assert(X.grade(id,true).due>today);
  EnglishTutor.today(d.M,today).rc=Math.min(p.room,p.due.length);
  const next=Q.daily(d,today);
  assert(!next.paused,"travou em "+learned+" no ritmo "+n);
  assert.deepEqual(next.fresh,Q.order.slice(learned,learned+n));
  for(const id of next.fresh){
   for(let i=0;i<3;i++)X.grade(id,true);
   learned++;
  }
  today+=X.DAY;days++;
 }
 assert.equal(days,Math.ceil(5000/n));
 assert.equal(Object.keys(d.cards).length,5000);
 const back=Q.daily(d,today+180*X.DAY);
 assert(back.paused&&back.room===back.cap);
 assert(back.room<=7*n+Math.ceil(5000/240));
 console.log("ok",n,"por dia,",days,"dias até 5000, pico",peak,"revisões, teto após seis meses",back.cap);
}
