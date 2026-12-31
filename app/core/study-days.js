/* SPDX-License-Identifier: AGPL-3.0-only */
/* The days on which the person did a lesson, of chess or of English, and how many of them came one after the other.
 * One record for both courses: lcDays = {v:1, from:20812, days:{"2026-12-25":[courses, first, last, zone]}}
 *   from: the day this record began. The older records of each course only speak of the days before it.
 *   courses: 1 chess, 2 English, 3 both. first and last: minutes since 1970, 0 when only the day is known. zone: quarters of an hour from UTC.
 * Opening the app never writes here. Two devices are joined by the union of the days: nothing is added up, so joining twice changes nothing. */
(function(root){
"use strict";
const KEY="lcDays",CLOCK="lcClock",COURSE={chess:1,english:2},KEPT=4000,MINUTE=60000,DAY=1440;
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),pad=n=>String(n).padStart(2,"0");
const number=date=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(date);if(!m)return NaN;const n=Date.UTC(m[1],m[2]-1,m[3])/864e5;return dateOf(n)===date?n:NaN;};
function dateOf(n){const d=new Date(n*864e5);return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate());}
const zoneAt=now=>Math.round(-new Date(now).getTimezoneOffset()/15);
const dayAt=(minute,zone)=>Math.floor((minute+zone*15)/DAY);                      // the number of the day, on the clock of that zone
const whole=(x,low,high)=>Number.isSafeInteger(x)&&x>=low&&x<=high;
const entry=x=>Array.isArray(x)&&x.length===4&&whole(x[0],1,3)&&whole(x[1],0,1e8)&&whole(x[2],x[1],1e8)&&whole(x[3],-56,56);
/* What cannot be read is left out; the other days stay. */
function clean(saved){
  const days=obj(saved)&&saved.v===1&&obj(saved.days)?saved.days:{};
  return {v:1,...(obj(saved)&&whole(saved.from,0,1e5)?{from:saved.from}:{}),days:Object.fromEntries(Object.keys(days).filter(date=>Number.isFinite(number(date))&&entry(days[date])).sort().slice(-KEPT).map(date=>[date,[...days[date]]]))};
}
function both(a,b){
  const late=a[2]!==b[2]?(a[2]>b[2]?a:b):a[3]>b[3]?a:b;
  return [a[0]|b[0],a[1]&&b[1]?Math.min(a[1],b[1]):a[1]||b[1],late[2],late[3]];
}
function join(a,b){
  const out=clean(a),other=clean(b);
  if(other.from!==undefined)out.from=Math.min(out.from??other.from,other.from);
  for(const [date,x] of Object.entries(other.days))out.days[date]=out.days[date]?both(out.days[date],x):x;
  return clean(out);
}
function add(saved,course,now,zone=zoneAt(now)){
  const minute=Math.floor(now/MINUTE);
  return join(saved,{v:1,days:{[dateOf(dayAt(minute,zone))]:[COURSE[course],minute,minute,zone]}});
}
/* The days each course already kept, from before this record: {"2026-12-25":…} of chess and {"2026-12-5":…} of English.
   They count one answer as a day and trust any clock, so after the first time they only bring what is older than the record. */
function seed(saved,training,english,now){
  const zone=zoneAt(now),today=dayAt(Math.floor(now/MINUTE),zone),out=clean(saved),until=out.from===undefined?today:out.from-1,days={};
  const put=(date,course)=>{const n=number(date);if(n<=until)days[date]=[(days[date]?.[0]||0)|course,0,0,zone];};
  for(const [date,x] of Object.entries(obj(training)?training:{}))if(obj(x)&&Object.values(x).some(n=>n>0))put(date,1);
  for(const [date,x] of Object.entries(obj(english)?english:{}))if(obj(x)&&(x.n||x.ct||x.rv||x.nv))put(date.split("-").map(pad).join("-"),2);
  // A day already here knows its hours: from the old records it only takes the course.
  out.from??=today;
  for(const [date,x] of Object.entries(days))out.days[date]=out.days[date]?[out.days[date][0]|x[0],...out.days[date].slice(1)]:x;
  return clean(out);
}
/* One after the other: the next date, or, for who travelled, the next date on the clock of the place where the second lesson was. */
const follows=(a,b)=>b.n-a.n<=1||a.last>0&&a.zone!==b.zone&&b.n-dayAt(a.last,b.zone)<=1;
/* run: days in a row until now. Today still open does not end it. best: the longest ever. A day ahead of the clock waits, and takes nothing away. */
function read(saved,now,zone=zoneAt(now)){
  const minute=Math.floor(now/MINUTE),today=dayAt(minute,zone),days=clean(saved).days;
  const list=Object.entries(days).map(([date,x])=>({n:number(date),courses:x[0],first:x[1],last:x[2],zone:x[3]})).filter(x=>x.first?x.first<=minute+5:x.n<=today);
  const reached={};let run=0,best=0,before=null;
  for(const x of list){
    run=before&&follows(before,x)?run+1:1;
    if(run>best){best=run;reached[run]=dateOf(x.n);}
    before=x;
  }
  const last=before?before.n:-1,lastRun=run;                       // for the widget, which goes on counting with the app closed
  if(before&&!follows(before,{n:today,zone}))run=0;
  return {run,best,last,lastRun,since:list.length?list[0].n:-1,total:list.length,today:days[dateOf(today)]?.[0]||0,reached,
    week:Array.from({length:7},(_,i)=>({n:today-6+i,done:Boolean(days[dateOf(today-6+i)])})),
    lastWeek:last<0?0:Array.from({length:7},(_,i)=>days[dateOf(last-i)]?1<<i:0).reduce((a,b)=>a|b)};
}
/* The hour of the clock, unless the person put it forward or back by hand. Android tells how long the device has been on, and that does not
   change with the clock: {auto, on, boot}. With the hour of the network the clock is right. Without Android there is only the clock. */
function hour(device,anchor,now){
  if(!obj(device)||!Number.isFinite(device.on))return {now,anchor:null};
  if(!device.auto&&obj(anchor)&&anchor.boot===device.boot&&Number.isFinite(anchor.on)&&Number.isFinite(anchor.now)&&device.on>=anchor.on)
    return {now:anchor.now+device.on-anchor.on,anchor};
  return {now,anchor:{now,on:device.on,boot:device.boot}};
}
const pure={KEY,CLOCK,clean,join,add,seed,read,hour};
if(typeof module==="object"&&module.exports){module.exports=pure;return;}

const load=(key,fallback=null)=>{try{return JSON.parse(root.bigSaved?root.bigSaved.get(key):localStorage.getItem(key))??fallback;}catch(_){return fallback;}};
const store=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}};
function clock(){
  let device=null;try{device=JSON.parse(root.LanceNotify?.studyClock?.()||"null");}catch(_){}
  const anchor=load(CLOCK),got=hour(device,anchor,Date.now());
  if(got.anchor&&got.anchor!==anchor)store(CLOCK,got.anchor);
  return got.now;
}
const tell=()=>root.dispatchEvent(new Event("study-days"));
/* studyDays.done("chess") or studyDays.done("english"), as many times as the lesson likes: the day counts once.
   Answers {run,best,first}: first is true for the first lesson of the day. It never stops a lesson. */
function done(course){
  if(!Object.hasOwn(COURSE,course))return null;
  try{
    const now=clock(),saved=load(KEY),before=read(saved,now),text=localStorage.getItem(KEY),date=new Date(now);
    const today=clean(saved).days[date.getFullYear()+"-"+pad(date.getMonth()+1)+"-"+pad(date.getDate())];
    if(today&&(today[0]&COURSE[course])&&Math.floor(now/MINUTE)-today[2]<10)return {run:before.run,best:before.best,first:false};
    const next=add(saved,course,now);
    if(JSON.stringify(next)!==text&&!store(KEY,next))return null;
    const after=read(next,now);tell();root.syncTouch?.("days");if(!before.today)root.dispatchEvent(new Event("study-day"));  // the day is done: study-days-view.js tells it
    return {run:after.run,best:after.best,first:!before.today};
  }catch(_){return null;}
}
/* When the app opens, and after a backup or another device brought the records of the courses. */
function adopt(){
  try{
    const saved=load(KEY),next=seed(saved,load("lc")?.$training,load("lcEnglish")?.M?.days,clock());
    if(JSON.stringify(next)===JSON.stringify(saved))return;
    if(store(KEY,next)&&Object.keys(next.days).length)tell();
  }catch(_){}
}
root.studyDays=Object.freeze({...pure,done,adopt,state:()=>read(load(KEY),clock()),own:()=>{const saved=clean(load(KEY));return Object.keys(saved.days).length?saved:null;},
  keep(other){const next=join(load(KEY),other);if(Object.keys(next.days).length){localStorage.setItem(KEY,JSON.stringify(next));tell();}return next;}});
})(typeof window==="object"?window:globalThis);
