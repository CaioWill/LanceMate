// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const assert=require("node:assert/strict");
const {order,analyze,all}=require("../tools/english-plan.cjs");
require("../app/raw/english-plan-index.js");require("../app/core/english-plan.js");
const Q=global.EnglishPlan,X=require("../app/core/english-store.js"),G=require("../app/core/english-merge.js");
const t=Date.UTC(2026,11,30,14),day=864e5;
X.now=()=>t;
assert.equal(order.length,5000);assert.equal(new Set(order).size,5000);assert.deepEqual(order,Q.order);
const {before,bridge}=EnglishPlanIndex;
assert.equal(Object.keys(EnglishPlanIndex.data).length,all.length);
for(const s of all){
 const pre=analyze(s).missing;
 assert.deepEqual(before[s.id]||[],pre,s.id);
 assert(pre.every(w=>bridge[w]?.trim()),s.id);
}
for(const id of ["c6.D17","m84.S3","m84.S11"]){
 assert(Q.words(id).includes("sleep"),id);
 assert(!Q.words(id).includes("m111:sleep-in"),id);
}
assert(!Q.words("m42.S22").includes("m111:come-in"));
assert(Q.words("21.E19").includes("m111:come-in"));
const needs=model=>analyze({unit:"c10",model}).row.slice(1).map(i=>order[i]);
for(const noun of ["hot dog","hot dogs"])assert.deepEqual(needs(noun),["m72:hot-dog"]);
assert.deepEqual(needs("hot and dogs").filter(id=>id!=="m63:and"),["m58:hot","dog"]);
assert.deepEqual(needs("shopping malls"),["m74:shopping-mall"]);
assert.deepEqual(needs("bunk beds"),["m69:bunk-bed"]);
assert(!Q.words("m72.S2").includes("m58:hot")&&!Q.words("m72.S2").includes("dog"));
for(const id of ["c11.A14","c11.A20","c11.H2","2.E17","m142.S7"]){
 assert(Q.words(id).includes("leave")&&!Q.words(id).includes("left"),id);
}
for(const id of ["c7.A8","2.B7","c8.P78","c10.P58"])assert(Q.words(id).includes("left")&&!Q.words(id).includes("leave"),id);
assert(Q.words("m126.S8").includes("m126:leave-out"));
assert(!Q.words("m126.S8").includes("left"));
assert(Q.written("leave","The train left at six."));
assert(Q.written("m72:hot-dog","We ordered two hot dogs."));
// Use a correção real, incluindo a gravação do tutor e o próximo acerto.
for(const [id,bad,wanted,other] of [
 ["c11.A14","The train red at six.","leave","left"],
 ["c7.A8","The hospital is on the red.","left","leave"],
 ["m72.S2","I ate two red at the game.","m72:hot-dog","dog"]
]){
 const T=EnglishTutor,s=all.find(x=>x.id===id),m=X.blank().M;
 T.lapse(m,"w:"+other,{id,resp:"",right:s.model,msg:""},t-day);
 const keep=JSON.stringify(m.pts["w:"+other]);
 const wrong=T.record(m,s,T.analyze(bad,s),bad,t);
 assert(wrong.bad.includes("w:"+wanted),id+" "+wrong.bad);
 assert(!wrong.bad.includes("w:"+other),id);
 const right=T.record(m,s,T.analyze(s.model,s),s.model,t+day);
 assert(right.good);
 assert.equal(JSON.stringify(m.pts["w:"+other]),keep,id+" não altera outro cartão");
}
{
 const item=all.find(s=>s.id==="c12.P125"),T=EnglishTutor;
 assert.equal(T.analyze(item.model,item).state,"certa");
 const other=T.analyze("One computer is very slow today.",item);
 assert.equal(other.state,"errada");
 assert.equal(other.causes[0].p,"plur.this");
 assert.equal(T.analyze("There is no room within the sandbox for everybody.",all.find(s=>s.id==="c12.P86")).state,"certa");
}
for(const phrase of ["grow up","grows up","grew up","growing up","grown up"])assert.deepEqual(needs(phrase),["grow-up"]);
assert.deepEqual(needs("turned off"),["turn-off"]);
assert.deepEqual(needs("greeted"),["m108:greet"]);
const late=analyze({unit:"c6",model:"I sleep in on Sunday."}).row.slice(1).map(n=>order[n]);
assert(late.includes("m111:sleep-in")&&!late.includes("sleep"));
assert(Q.words("m52.S22").includes("m52:seatbelt"));
assert(!Q.words("m52.S22").includes("seat-belt"));
assert(Q.words("2.A6").includes("seat-belt"));
assert(Q.written("m52:seatbelt","I cannot open my seat belt."));
assert(Q.written("seat-belt","My seatbelt is too short."));
assert(!Q.written("m52:seatbelt","These seats have belts."));
assert(Q.written("wake-up","My son wakes up at six."));
assert(!Q.written("m51:town","I live in this city."));
assert(!Q.words("m56.S2").includes("see"));
const senses=(model,focus)=>analyze({unit:"c8",id:"sentido",model,focus}).row.slice(1).map(n=>order[n]);
assert.deepEqual(senses("I saw you."),["see"]);
assert.deepEqual(senses("This is a saw.","@m56:saw"),["m56:saw"]);
assert.deepEqual(senses("This is a paintbrush.","@m92:paintbrush"),["m92:paintbrush"]);
assert.throws(()=>senses("I see it.","@m56:saw"),/única/);
assert.throws(()=>senses("I saw a saw.","@m56:saw"),/única/);
assert.throws(()=>senses("A saw.","@m56:absent"),/inexistente/);
assert(Q.words("m37.S8").includes("m111:log-in"));
assert(Q.words("m35.S21").includes("m91:palm-tree"));
assert(Q.words("2.B4").includes("seat-belt"));
assert(Q.words("m53.S1").includes("look-for"));
assert(!Q.words("m53.S1").includes("m141:look"));
assert(Q.written("look-for","I am looking for my hat."));
const fresh=X.blank();assert.equal(Q.daily(fresh,t).rule,"c1");assert.equal(Q.pace(fresh),10);
fresh.steps.c1=6;fresh.cards.student={lv:3,due:t+day};fresh.cards.teacher={off:t,lv:0,due:0};
assert.deepEqual(Q.queue(fresh,3).fresh,["doctor","nurse","driver"]);
assert(Q.allowed(fresh,"c1.A1"));assert(!Q.allowed(fresh,"c1.A2"));
assert.deepEqual(analyze({id:"c1.A1",unit:"c1",model:"I am a zzzunknown."}).missing,["zzzunknown"]);
const d=X.blank();X.data=d;d.steps.c1=6;
for(const n of [5,10,20,5]){
 d.plan={n,ts:t};assert.equal(Q.daily(d,t).fresh.length,n);
}
X.grade("student",true);d.plan.n=10;assert.equal(Q.daily(d,t).fresh.length,9);
X.grade("student",true);let clock=t;
for(const n of [1,3,7,14,30,60,120,240,240]){
 X.now=()=>clock;const a=X.grade("student",true);
 assert.equal(a.due,clock+n*day);assert.equal(G.mend(d,clock),0);
 const saved=a.due;X.grade("student",true);assert.equal(a.due,saved);clock=saved;
}
const fail=X.grade("student",false);assert.equal(fail.due,clock+600000);assert.equal(fail.run,0);
for(const n of [5,10,20])for(const days of [1,7,30,180]){
 const z=X.blank();z.steps.c1=6;z.plan={n,ts:t};
 for(const [i,id] of order.slice(0,300).entries())z.cards[id]={lv:3,err:i%5,due:t-i};
 const before=JSON.stringify(z.cards),v=Q.daily(z,t+days*day);
 assert.equal(v.room,n*6);assert(v.paused);assert.equal(v.due.length,300);assert.deepEqual(v.fresh,[]);
 assert.equal(v.due[0],order[299]);assert.equal(JSON.stringify(z.cards),before);
 for(const id of v.due.slice(0,300-12*n))z.cards[id].due=t+181*day;
 assert(!Q.daily(z,t+days*day).paused);
}
// Mesmo no ritmo mais lento, a manutenção periódica não pode consumir todas
// as vagas. Tampouco pode multiplicar a meta na volta de uma pausa longa.
const returning=X.blank();returning.plan={n:1,ts:t};
for(const id of order.slice(0,4800))returning.cards[id]={lv:10,run:8,due:t,err:0};
for(const id of order.slice(4800,4920))returning.cards[id]={lv:9,run:7,due:t,err:0};
returning.cards[order[4920]]={lv:10,run:8,off:t,due:t};
assert.equal(Q.reviewLimit(returning),27);
for(const days of [1,7,30,180]){
 const p=Q.daily(returning,t+days*day);
 assert.equal(p.cap,27);assert.equal(p.due.length,4920);assert(p.paused);
}
returning.plan.n=10;assert.equal(Q.reviewLimit(returning),81);
const prior=X.blank();prior.plan={n:5,ts:t};
prior.cards.student={lv:10,err:1,n:19,run:8,last:t,due:t+240*day};
const legacy=G.full(prior);delete legacy.plan;legacy.cards.student.due=t;
assert.deepEqual(G.open(legacy).cards.student,prior.cards.student);
assert.deepEqual(G.open(legacy).plan,prior.plan);
legacy.cards.student.last=t+1;legacy.cards.student.due=t+600000;
assert.equal(G.open(legacy).cards.student.due,t+600000);
const a=X.blank(),b=X.blank();a.plan={n:5,ts:t};b.plan={n:20,ts:t+2};
for(const [x,y] of [[a,b],[b,a],[X.blank(),b],[b,X.blank()]])assert.deepEqual(G.merge(x,G.pack(y),t+10).plan,b.plan);
assert.deepEqual(G.open(G.pack(b)).plan,b.plan);
assert.deepEqual(Q.sample(["x","x","y"],10,()=>0),["x","y"]);
const full=X.blank();full.plan=b.plan;
for(const [,u] of EnglishPlanIndex.groups)full.steps[u]=6;
for(const id of order)full.cards[id]={lv:10,err:3,due:t+240*day,run:8,n:22,last:t};
for(const s of all){
 const row=EnglishPlanIndex.data[s.id];
 if(!row){assert(!Q.allowed(full,s.id));continue;}
 assert(Q.allowed(full,s.id),s.id);
 for(const id of Q.words(s.id)){const old=full.cards[id];delete full.cards[id];assert(!Q.allowed(full,s.id),s.id+" "+id);full.cards[id]=old;}
 full.M.done[s.id]={ok:true,ts:t,times:3};
}
global.localStorage=new Map();localStorage.getItem=localStorage.get.bind(localStorage);localStorage.setItem=localStorage.set.bind(localStorage);localStorage.removeItem=localStorage.delete.bind(localStorage);
X.data=full;X.now=()=>t;X.save();X.restart();assert(!X.data.cards.student);assert(X.undo());assert.equal(X.data.cards.student.lv,10);assert.equal(X.data.plan.n,20);
(async()=>{
 const F=require("../app/core/vault-format.js"),saved=G.full(full),file=await F.encode(saved);
 assert.deepEqual(await F.decode(file),saved);assert(file.length<G.LIMIT);
 console.log("ok fila e dependências, ritmos, 12 retornos, prazos, junção, recomeço e arquivo com 5000 palavras:",file.length,"bytes");
})();
