// SPDX-License-Identifier: AGPL-3.0-only
/* The days in a row: node tests/study-days.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
process.env.TZ="America/Sao_Paulo";
const {clean,join,add,seed,read,hour}=require("../app/core/study-days.js");
const at=(text)=>+new Date(text),SP=-12,H=36e5,D=864e5;
let ok=0;const test=(name,work)=>{work();ok++;console.log("ok "+name);};
const days=(from,count,zone=SP,step=D)=>{let saved=null;for(let i=0;i<count;i++)saved=add(saved,i%2?"english":"chess",from+i*step,zone);return saved;};
const noon=at("2026-12-01T12:00:00-03:00");

test("an empty or broken record is zero, and never throws",()=>{
  for(const bad of [null,undefined,5,"x",[],{},{v:2,days:{}},{v:1,days:[]},{v:1,days:{"2026-02-30":[1,0,0,0],"x":[1,0,0,0],"2026-12-01":[9,0,0,0],"2026-12-02":[1,5,2,0]}}])
    {const {week,...r}=read(bad,noon,SP);assert.deepEqual(r,{run:0,best:0,last:-1,lastRun:0,since:-1,lastWeek:0,total:0,today:0,reached:{}});assert(week.length===7&&week.every(d=>!d.done));}
});
test("one lesson is a day; ten lessons are the same day; both courses are one day",()=>{
  let s=add(null,"chess",noon,SP);for(let i=1;i<10;i++)s=add(s,"chess",noon+i*MIN(20),SP);
  assert.equal(read(s,noon+4*H,SP).run,1);s=add(s,"english",noon+5*H,SP);
  const r=read(s,noon+6*H,SP);assert.equal(r.run,1);assert.equal(r.total,1);assert.equal(r.today,3);
});
function MIN(n){return n*60000;}
test("the day in course does not end the row; a whole day without a lesson does, and the record stays",()=>{
  const s=days(noon,12);
  assert.equal(read(s,noon+11*D,SP).run,12);
  assert.deepEqual(read(s,at("2026-12-13T09:00:00-03:00"),SP).week.map(d=>+d.done),[1,1,1,1,1,1,0]);
  const next=read(s,at("2026-12-13T23:59:00-03:00"),SP);assert.equal(next.run,12);assert.equal(next.today,0);
  const lost=read(s,at("2026-12-14T00:01:00-03:00"),SP);assert.equal(lost.run,0);assert.equal(lost.best,12);
  assert.deepEqual([lost.lastRun,lost.last,lost.lastWeek],[12,Date.UTC(2026,11,12)/D,127]);
  const again=read(add(s,"chess",at("2026-12-14T09:00:00-03:00"),SP),at("2026-12-14T10:00:00-03:00"),SP);assert.equal(again.run,1);assert.equal(again.best,12);
});
test("a day missed is missed, however few hours apart, when nobody travelled",()=>{
  let s=add(null,"chess",at("2026-12-01T23:50:00-03:00"),SP);s=add(s,"chess",at("2026-12-03T00:10:00-03:00"),SP);
  assert.equal(read(s,at("2026-12-03T01:00:00-03:00"),SP).run,1);
});
test("midnight belongs to the zone of the person",()=>{
  const s=add(null,"chess",at("2026-12-01T23:30:00-03:00"),SP);assert.deepEqual(Object.keys(s.days),["2026-12-01"]);
  assert.deepEqual(Object.keys(add(null,"chess",at("2026-12-01T23:30:00-03:00"),0).days),["2026-12-02"]);
});
test("travel: crossing the date line neither ends the row nor gives a day",()=>{
  let s=add(null,"chess",at("2026-12-01T08:00:00-08:00"),-32);            // Los Angeles
  const sydney=at("2026-12-03T20:00:00+11:00");s=add(s,"chess",sydney,44); // the 2nd did not exist for this person
  assert.equal(read(s,sydney,44).run,2);
  s=add(null,"chess",at("2026-12-03T09:00:00+11:00"),44);s=add(s,"chess",at("2026-12-02T20:00:00-08:00"),-32);
  const back=read(s,at("2026-12-02T21:00:00-08:00"),-32);assert.equal(back.run,2);assert.equal(back.total,2);
  let away=add(null,"chess",at("2026-12-01T12:00:00-03:00"),SP);away=add(away,"chess",at("2026-12-04T12:00:00+01:00"),4);
  assert.equal(read(away,at("2026-12-04T13:00:00+01:00"),4).run,1,"two days without a lesson end it, also abroad");
});
test("summer time: 23 and 25 hour days are days",()=>{
  let s=null;for(const [t,z] of [["2026-10-24T23:30:00+02:00",8],["2026-10-25T23:30:00+01:00",4],["2026-10-26T00:30:00+01:00",4],["2027-03-27T12:00:00+01:00",4],["2027-03-28T23:30:00+02:00",8]])s=add(s,"english",at(t),z);
  assert.equal(read(s,at("2026-10-26T10:00:00+01:00"),4).run,3);assert.equal(read(s,at("2027-03-28T23:40:00+02:00"),8).run,2);
});
test("a day ahead of the clock waits and takes nothing away",()=>{
  const s=join(days(noon,3),add(null,"chess",at("2030-01-01T12:00:00-03:00"),SP)),r=read(s,noon+2*D,SP);
  assert.equal(r.run,3);assert.equal(r.best,3);assert.equal(r.total,3);
});
test("two devices: the union, in any order, any number of times",()=>{
  let seedy=7;const rnd=n=>(seedy=(seedy*1103515245+12345)%2147483648)%n;
  const some=()=>{let s=null;for(let i=0;i<30;i++)s=add(s,rnd(2)?"chess":"english",noon+rnd(40)*D+rnd(20)*H,rnd(5)*4-12);return s;};
  for(let i=0;i<200;i++){
    const a=some(),b=some(),c=some(),J=(x,y)=>JSON.stringify(join(x,y));
    assert.equal(J(a,b),J(b,a));assert.equal(J(join(a,b),c),J(a,join(b,c)));assert.equal(J(a,a),JSON.stringify(a));assert.equal(J(join(a,b),b),J(a,b));
    for(const d of [...Object.keys(a.days),...Object.keys(b.days)])assert(join(a,b).days[d]);
  }
  const phone=join(add(null,"chess",noon,SP),add(null,"chess",noon+2*D,SP)),tablet=add(null,"english",noon+D,SP);
  assert.equal(read(join(phone,tablet),noon+2*D,SP).run,3);
});
test("the days each course already had come in, once, and the hours known stay",()=>{
  const training={"2026-12-01":{puzzles:3},"2026-12-02":{reviews:1},"2026-12-09":{},"2030-01-01":{puzzles:1}},english={"2026-12-3":{n:4},"2026-12-2":{ct:1},"2026-12-5":{n:0}};
  const s=seed(null,training,english,noon+2*D);
  assert.deepEqual(Object.entries(s.days).map(([d,x])=>[d,x[0]]),[["2026-12-01",1],["2026-12-02",3],["2026-12-03",2]]);
  assert.equal(read(s,noon+2*D,SP).run,3);assert.deepEqual(seed(s,training,english,noon+2*D),s);
  const known=add(null,"chess",noon,SP);assert.deepEqual(seed(known,training,null,noon).days["2026-12-01"],known.days["2026-12-01"]);
});
test("after the first time, the records of the courses only bring what is older: one question, or the clock put back, makes no day",()=>{
  const day=n=>"2026-12-"+(n<10?"0":"")+n;                                                    // noon is 1 December
  let s=seed(null,null,{"2026-12-1":{n:3}},noon);assert.equal(read(s,noon,SP).run,1);
  s=add(s,"chess",noon+D,SP);s=add(s,"chess",noon+3*D,SP);
  const cheat={"2026-12-1":{n:3},"2026-12-3":{n:1},"2026-12-4":{n:1},"2026-12-5":{n:1}};       // day 3 with the clock put back, day 5 with one question
  const next=seed(s,null,cheat,noon+4*D);assert.deepEqual(Object.keys(next.days),[day(1),day(2),day(4)]);assert.equal(read(next,noon+3*D,SP).run,1);
  assert.deepEqual(next,s,"opening again changes nothing");
  assert.deepEqual(Object.keys(seed(s,{"2026-11-20":{puzzles:2}},null,noon+4*D).days)[0],"2026-11-20","an old copy still brings its days");
  const fresh=seed(null,null,null,noon);assert.deepEqual(Object.keys(seed(fresh,null,{"2026-12-1":{n:1},"2026-12-2":{n:1}},noon+D).days),[],"a new person: only a finished lesson counts");
  const tablet=seed(null,null,null,noon+9*D);assert.deepEqual(join(s,tablet),join(tablet,s));assert.equal(join(s,tablet).from,s.from,"two devices keep the oldest mark");
});
test("the clock changed by hand does not make days on Android",()=>{
  const first=hour({auto:false,on:1000,boot:3},null,noon);assert.equal(first.now,noon);
  assert.equal(hour({auto:false,on:1000+H,boot:3},first.anchor,noon+5*D).now,noon+H,"forward");
  assert.equal(hour({auto:false,on:1000+H,boot:3},first.anchor,noon-5*D).now,noon+H,"back");
  assert.equal(hour({auto:true,on:1000+H,boot:3},first.anchor,noon+5*D).now,noon+5*D,"the network put it right");
  assert.equal(hour({auto:false,on:50,boot:4},first.anchor,noon+D).now,noon+D,"after a restart there is only the clock");
  for(const none of [null,undefined,{},{on:"1"}])assert.equal(hour(none,first.anchor,noon+D).now,noon+D);
});
test("medals: the date each length was reached, and a year fits",()=>{
  const s=days(noon,365),r=read(s,noon+364*D,SP);
  assert.equal(r.run,365);assert.equal(r.reached[7],"2026-12-07");assert.equal(r.reached[30],"2026-12-30");assert.equal(r.reached[365],"2027-11-30");
  assert(JSON.stringify(days(noon,5000)).length<230000);assert.equal(Object.keys(days(noon,4100).days).length,4000);
});
test("in the app: done, adopt, keep, and a full or broken memory never stops the lesson",()=>{
  const box=new Map(),events=[];let full=false,now=noon,device=null;
  class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
  const window={dispatchEvent:e=>events.push(e.type),LanceNotify:{studyClock:()=>device}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../app/core/study-days.js"),"utf8"),{window,Date:FakeDate,Event:class{constructor(t){this.type=t;}},
    localStorage:{getItem:k=>box.get(k)??null,setItem:(k,v)=>{if(full)throw Error("QuotaExceededError");box.set(k,String(v));}}});
  const app=window.studyDays,plain=x=>JSON.parse(JSON.stringify(x));
  assert.equal(app.own(),null);app.adopt();assert.deepEqual(Object.keys(JSON.parse(box.get("lcDays")).days),[],"opening the app makes no day");assert.equal(app.own(),null);
  assert.deepEqual(plain(app.done("chess")),{run:1,best:1,first:true});assert.deepEqual(plain(app.done("chess")),{run:1,best:1,first:false});assert.deepEqual(events,["study-days","study-day"],"the day is told once");
  assert.equal(app.done("english").first,false);assert.equal(app.state().today,3);assert.equal(app.done("other"),null);
  now+=D;assert.equal(app.done("english").run,2);
  full=true;now+=D;assert.equal(app.done("chess"),null);full=false;assert.equal(app.done("chess").run,3);
  box.set("lcDays","{broken");assert.equal(app.state().run,0);assert.equal(app.done("chess").run,1);
  app.keep({v:1,days:days(noon,2).days});assert.equal(app.state().run,3);
  device=JSON.stringify({auto:false,on:5000,boot:1});app.state();now+=9*D;device=JSON.stringify({auto:false,on:5000+H,boot:1});assert.equal(app.state().run,3,"nine days ahead by hand");
});
console.log(ok+" checks of the days in a row passed");
