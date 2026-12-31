// SPDX-License-Identifier: AGPL-3.0-only
// Só identificadores e pré-requisitos. Os textos e os desenhos continuam nas unidades.
(function(root){
"use strict";
const {data,groups,bridge,before,same}=root.EnglishPlanIndex,T=root.EnglishTutor;
const text=id=>same[id]||id;
const order=groups.flatMap(g=>g[2]),position=new Map(order.map((id,n)=>[id,n]));
const units=groups.flatMap(([,u,ids])=>ids.map(()=>u));
const examples=order.map(()=>[]);
const phrase=id=>/^(?:c?\d+\.[A-EP]|m\d+\.S)\d+$/.test(id);
for(const [id,row] of Object.entries(data))if(phrase(id))for(const n of row.slice(1))examples[n].push(id);
const words=id=>(data[id]||[]).slice(1).map(n=>order[n]);
const pace=d=>Number.isInteger(d.plan?.n)&&d.plan.n>=1&&d.plan.n<=20?d.plan.n:10;
const learned=(d,id)=>!!(d.cards[id]?.lv>0&&!d.cards[id].off);
function allowed(d,id){
 if(d.M.done[id])return true;
 const row=data[id];
 if(!row)return false;
 const u=row[0]<=12?"c"+row[0]:String(row[0]-12);
 return d.steps[u]>=6&&row.slice(1).every(n=>learned(d,order[n]));
}
// A sessão guarda o avanço na apresentação, nunca um acerto de cartão.
function preview(d,id){
 if(!id||d.M.done[id]||!Object.hasOwn(before,id))return [];
 return before[id].map(w=>[w,bridge[w]]);
}
function queue(d,n){
 const fresh=[];
 for(let i=0;i<order.length&&fresh.length<n;i++){
  const id=order[i],x=d.cards[id];
  if(x?.lv>0||x?.off)continue;
  if(!(d.steps[units[i]]>=6))return {fresh,rule:units[i]};
  fresh.push(id);
 }
 return {fresh};
}
function sample(ids,n=10,random=Math.random){
 const a=[...new Set(ids)];
 for(let i=0;i<Math.min(n,a.length);i++){
  const j=i+Math.floor(random()*(a.length-i));[a[i],a[j]]=[a[j],a[i]];
 }
 return a.slice(0,n);
}
// As seis primeiras revisões cabem no orçamento da meta. Depois, cada cartão
// de 120 ou 240 dias ocupa uma fração de vaga por dia. Atrasos não aumentam
// o teto. Na troca para um ritmo menor, a parcela de 120 dias fica em até n.
function reviewLimit(d){
 const n=pace(d);
 let medium=0,long=0;
 for(const id in d.cards){
  const x=d.cards[id];
  if(x.lv>0&&!x.off){
   if(x.run===7)medium++;
   else if(x.run>=8)long++;
  }
 }
 return 6*n+Math.ceil((Math.min(n*120,medium)*2+long)/240);
}
function daily(d,t){
 const n=pace(d),cap=reviewLimit(d),key=T.dayOf(t),day=d.M.days?.[key]||{};
 const today=Object.keys(d.M.intro||{}).filter(id=>d.M.intro[id]===key&&learned(d,id)&&position.has(id));
 const due=Object.keys(d.cards).filter(id=>learned(d,id)&&d.cards[id].due<=t&&!today.includes(id))
 .sort((a,b)=>(d.cards[b].err||0)-(d.cards[a].err||0)||d.cards[a].due-d.cards[b].due||a.localeCompare(b,"en"));
 const paused=due.length>2*cap;
 const room=Math.max(0,cap-(day.rc||0)-(day.rv||0));
 const {fresh,rule}=queue(d,paused?0:Math.max(0,n-today.length));
 const left=order.reduce((k,id)=>k+(!d.cards[id]?.lv&&!d.cards[id]?.off?1:0),0);
 const pending=[],distinct=new Set();
 let uses=0,missing=0;
 for(const id of today){
  const ids=examples[position.get(id)].filter(s=>allowed(d,s));
  const now=s=>d.M.done[s]&&T.dayOf(d.M.done[s].ts)===key;
  const used=new Set(ids.filter(now).map(text)),mine=new Set(used);
  uses+=Math.min(3,used.size);
  const rest=ids.filter(s=>!now(s)&&!used.has(text(s))).sort((a,b)=>Number(!!d.M.done[a])-Number(!!d.M.done[b]));
  let want=3-Math.min(3,used.size);
  for(const s of rest)if(want&&distinct.has(text(s))&&!mine.has(text(s))){mine.add(text(s));want--;}
  for(const s of rest)if(want&&!distinct.has(text(s))){distinct.add(text(s));mine.add(text(s));pending.push(s);want--;}
  missing+=want;
 }
 return {n,cap,room,paused,rule,fresh,today,due,uses,missing,pending,left,days:Math.ceil(left/n)};
}
function introduced(d,id,t){
 if(!position.has(id))return;
 const key=T.dayOf(t);
 d.M.intro=Object.fromEntries(Object.entries(d.M.intro||{}).filter(([,k])=>k===key));
 d.M.intro[id]=key;
}
// Compare com as mesmas formas usadas pelo tutor (seatbelt = seat belt).
// Um sinônimo aceito não antecipa a revisão da palavra que não foi escrita.
function written(id,text){
 const forms=s=>T.tokens(s).map(T.baseOf).join(" ");
 const word=forms(id.replace(/^m[0-9]+:/,"").replace(/-/g," "));
 return !!word&&(" "+forms(text)+" ").includes(" "+word+" ");
}
function reviewPhrase(d,id){
 return examples[position.get(id)]?.find(s=>allowed(d,s)&&d.M.done[s]);
}
root.EnglishPlan={preview,indexed:id=>Object.hasOwn(data,id),order,position,phrase,written,pace,reviewLimit,words,allowed,queue,sample,daily,introduced,reviewPhrase,learned};
})(globalThis);
