// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const assert=require("node:assert/strict");
const {order,all}=require("../tools/english-plan.cjs");
require("../app/raw/english-plan-index.js");
require("../app/core/english-plan.js");
const X=require("../app/core/english-store.js"),d=X.blank();
const items=all.filter(s=>EnglishPlan.phrase(s.id));
const normalized=s=>EnglishTutor.tokens(s).join(" ");
const prior=new Set(all.filter(s=>s.serie!=="P").map(s=>normalized(s.model)));
for(const s of EnglishPractice){
 assert(!prior.has(normalized(s.model)),"repetida "+s.id+" "+s.model);prior.add(normalized(s.model));
 assert(s.pt.trim()&&s.model.trim()&&EnglishPlanIndex.data[s.id],s.id);
 for(const text of EnglishTutor.expand(s.en))assert.match(EnglishTutor.analyze(text,s).state,/^(certa|detalhe)$/,s.id+": "+text);
 assert(!["certa","detalhe"].includes(EnglishTutor.analyze("I paint blue bicycles.",s).state),s.id);
}
const lessons=EnglishPlanIndex.groups.flatMap(([,u,ids])=>ids.map(()=>u));
const references=new Map();
for(const s of items)for(const w of EnglishPlan.words(s.id)){
 if(!references.has(w))references.set(w,[]);
 references.get(w).push(s);
}
const checked=5000;
// A habilidade reconhecida pelo tutor é um piso. As primeiras unidades também
// precisam respeitar as construções da teoria, mesmo com todo o vocabulário visto.
for(const s of EnglishPractice){
 const level=EnglishTutor.rank(s.unit);
 const [rule,...ids]=EnglishPlanIndex.data[s.id];
 assert(rule<=level&&ids.length&&ids.every(i=>EnglishTutor.rank(lessons[i])<=level),s.id);
 assert(!EnglishPlanIndex.before[s.id],"termo sem cartão em "+s.id);
 const m=s.model.toLowerCase().replace(/\btrash can\b/g,"");
 if(level<6)assert.doesNotMatch(m,/\b(?:do|does|don't|doesn't)\b/,s.id);
 if(level<7)assert.doesNotMatch(m,/\b(?:there (?:is|are)|(?:is|are) there)\b/,s.id);
 if(level<8)assert.doesNotMatch(m,/\b(?:can|cannot|can't)\b/,s.id);
 if(level<10)assert.doesNotMatch(m,/\b(?:was|were|did|didn't)\b/,s.id);
}
assert(EnglishPlan.words("c5.P152").includes("wake-up"));
assert(!EnglishPlan.words("c5.P152").includes("m104:wake"));
for(const [i,w] of order.slice(0,checked).entries()){
 d.steps[lessons[i]]=6;d.cards[w]={lv:1,due:0};
 const available=new Set((references.get(w)||[]).filter(s=>EnglishPlan.allowed(d,s.id)).map(s=>normalized(s.model)));
 assert(available.size>=3,w+" "+available.size);
}
// Simula o caminho real do dia. Uma tradução pode usar dois alvos, sem aparecer duas vezes.
const byId=new Map(items.map(s=>[s.id,s]));
for(const n of [1,5,10,17,20]){
 const learner=X.blank();
 let clock=Date.UTC(2026,0,10,15);
 learner.plan={n,ts:clock};
 X.data=learner;X.now=()=>clock;
 let pauses=0,reviewed=0;
 for(let base=0;base<checked;base+=n,clock+=864e5){
  // A revisão usa os prazos reais dos cartões. Depois de seis revisões por
  // palavra da meta, qualquer atraso que ainda pause o curso fica para amanhã.
  for(;;){
   const {due,room,cap}=EnglishPlan.daily(learner,clock);
   assert.equal(room,cap);
   const ids=due.slice(0,room);
   for(const id of ids)assert(X.grade(id,true).due>clock);
   reviewed+=ids.length;
   EnglishTutor.today(learner.M,clock).rc=ids.length;
   const plan=EnglishPlan.daily(learner,clock);
   assert.equal(plan.room,Math.max(0,plan.cap-ids.length));
   if(!plan.paused)break;
   assert.equal(plan.room,0);
   assert(++pauses<checked,"a fila parou no ritmo "+n);
   clock+=864e5;
  }
  const wanted=order.slice(base,Math.min(base+n,checked));
  for(const word of wanted){
   const q=EnglishPlan.daily(learner,clock);
   if(!q.fresh.length){
    assert(q.rule,"o plano precisa indicar a próxima regra");
    learner.steps[q.rule]=6;
   }
   assert.equal(EnglishPlan.queue(learner,1).fresh[0],word);
   for(let i=1;i<=3;i++)assert.equal(X.grade(word,true).lv,i);
   assert.equal(learner.cards[word].due,clock+864e5);
  }
  const agenda=EnglishPlan.daily(learner,clock),used=new Map(wanted.map(w=>[w,new Set()]));
  assert.equal(agenda.missing,0,"dia "+base+" no ritmo "+n);
  assert.equal(agenda.pending.length,new Set(agenda.pending).size);
  for(const id of agenda.pending){
   assert(EnglishPlan.allowed(learner,id));
   const text=normalized(byId.get(id).model);
   for(const w of EnglishPlan.words(id))used.get(w)?.add(text);
   learner.M.done[id]={ok:true,ts:clock,times:1};
  }
  for(const [word,s] of used)assert(s.size>=3,"três frases distintas no ritmo "+n+": "+word);
  const completed=EnglishPlan.daily(learner,clock);
  assert.equal(completed.uses,wanted.length*3);
  assert.deepEqual(completed.pending,[]);
 }
 assert.equal(Object.keys(learner.cards).length,checked);
 assert(reviewed>0);
 assert.equal(pauses,0,'revisões em dia não devem interromper o plano');
 console.log(n,"por dia",reviewed,"revisões",pauses,"dias só de revisão");
}
console.log("ok",EnglishPractice.length,"frases originais com alternativas, ao menos três por palavra nas primeiras",checked);
