/* SPDX-License-Identifier: AGPL-3.0-only */
/* The chess of two devices made into one: games, ratings, puzzles, lessons, library, repertoires, notebook and choices.
 * Only the sums are here: nothing is read, saved or sent (account-sync.js does that).
 *   join(mine, theirs, seen): mine is this device, theirs is the copy of the account, seen is what this device knew after the last time.
 * Three rules hold everywhere:
 *   1. What is missing was not deleted. Only a mark deletes, and only what did not change after it.
 *   2. The clock only chooses which version shows. When both sides changed the same text, both texts stay.
 *   3. Joining again, or in the other order, gives the same: nothing is added up twice. */
(function(root){
"use strict";
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),own=(o,k)=>Boolean(o)&&Object.hasOwn(o,k),num=x=>Number.isFinite(x)?x:0;
const map=x=>obj(x)?x:{},list=x=>Array.isArray(x)?x:[];
function canon(x){
  if(Array.isArray(x))return "["+x.map(y=>canon(y===undefined?null:y)).join(",")+"]";
  if(!obj(x))return JSON.stringify(x)??"null";
  return "{"+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";
}
const same=(a,b)=>canon(a)===canon(b);
/* A short name for a text. It only recognises; it protects nothing. */
function hash(text,size=4){
  let out="";
  for(let seed=1;seed<=size;seed++){
    let h=0x811c9dc5^Math.imul(seed,0x9e3779b1);
    for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193);h^=h>>>13;}
    h=Math.imul(h^h>>>16,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);out+=((h^h>>>16)>>>0).toString(16).padStart(8,"0");
  }
  return out;
}
const mark=x=>hash(canon(x),2);
const after=(t,now)=>Math.max(now,num(t)+1); // an hour that always comes after the one already there, whatever the clock says

/* ---------- games ---------- */
const LOCAL_GAME=["an","av","analysisLevel","eco"]; // what the engine of each device found out does not travel
const gameId=({playedAt,d,initialFen,mv,m,variant,c,r,lanMatch})=>hash(JSON.stringify([playedAt??d,initialFen,mv,m,variant,c,r,lanMatch]));
const travels=game=>Object.fromEntries(Object.entries(game).filter(([k,v])=>!LOCAL_GAME.includes(k)&&v!==undefined));
/* {id: hour it was deleted}, or minus the hour it came back. The later one stands; at the same hour, coming back. */
const gameMarks=(a,b)=>{const out={...map(a)};for(const [id,t] of Object.entries(map(b)))if(!own(out,id)||Math.abs(t)>Math.abs(out[id])||Math.abs(t)===Math.abs(out[id])&&t<out[id])out[id]=t;return out;};
const NOTED={notes:"n",drills:"d",mateAttempts:"m"},ONE=["fav","mine","opened"];
/* What a person writes on a game, one entry for each move: {"n.5":"text","d.12":{…},"fav":1} */
function written(game){
  const out={};
  for(const [field,letter] of Object.entries(NOTED))for(const [k,v] of Object.entries(map(game[field])))if(v!==undefined)out[letter+"."+k]=v;
  for(const k of ONE)if(game[k]!==undefined&&game[k]!==null&&!(k==="fav"&&!game[k]))out[k]=game[k];
  return out;
}
function write(game,entries){
  const out={...game};
  for(const field of Object.keys(NOTED))if(own(out,field))out[field]={};
  for(const [key,v] of Object.entries(entries)){
    const [letter,...rest]=key.split("."),field=Object.keys(NOTED).find(k=>NOTED[k]===letter);
    if(field)(out[field]??={})[rest.join(".")]=v;else out[key]=v;
  }
  return out;
}
/* The same text changed on both sides: one after the other, unless one already holds the other. */
function bothTexts(a,b){
  if(a===b||a.includes(b))return a;if(b.includes(a))return b;
  return (a<b?[a,b]:[b,a]).join("\n\n");
}
/* knew: what both had the last time, as {key: name}. An entry taken away here is "" for a text and 0 for the star. */
function writtenJoin(a,b,knew){
  const out={},gone=k=>k==="fav"?0:k.startsWith("n.")?"":undefined;
  for(const k of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(knew)])){
    const x=own(a,k)?a[k]:own(knew,k)?gone(k):undefined,y=b[k],was=knew[k];
    if(x===undefined||y===undefined){const v=x??y;if(v!==undefined)out[k]=v;continue;}
    if(same(x,y)){out[k]=x;continue;}
    if(mark(x)===was){out[k]=y;continue;}
    if(mark(y)===was){out[k]=x;continue;}
    if(k.startsWith("n."))out[k]=bothTexts(String(x),String(y));
    else if(k==="fav")out[k]=1;
    else if(k.startsWith("d."))out[k]=num(x.due)!==num(y.due)?(num(x.due)>num(y.due)?x:y):canon(x)>canon(y)?x:y;
    else if(k.startsWith("m."))out[k]=num(x.at)!==num(y.at)?(num(x.at)>num(y.at)?x:y):canon(x)>canon(y)?x:y;
    else out[k]=canon(x)>canon(y)?x:y;
  }
  return out;
}
const names=entries=>Object.fromEntries(Object.entries(entries).map(([k,v])=>[k,mark(v)]));
const visible=entries=>Object.fromEntries(Object.entries(entries).filter(([k,v])=>!(v===""&&k.startsWith("n."))));
const playedAt=game=>num(game.playedAt);
/* sort of two lists already newest first, without moving what is there */
function byDate(kept,added){
  const out=[...kept];
  for(const game of [...added].sort((a,b)=>playedAt(a)-playedAt(b)||(gameId(a)<gameId(b)?-1:1))){
    let at=0;while(at<out.length&&playedAt(out[at])>playedAt(game))at++;
    out.splice(at,0,game);
  }
  return out;
}
function joinGames(mine,theirs,knew,marks,now){
  const here=new Map(),there=new Map(),out={marks,seen:{},add:[],remove:[],change:[],account:[],moved:false};
  mine.forEach(game=>{const id=gameId(game);if(!here.has(id))here.set(id,[]);here.get(id).push(game);});
  theirs.forEach(game=>{const id=gameId(game);if(!there.has(id))there.set(id,game);else out.moved=true;});
  const fresh=[],texts=new Map();
  for(const id of new Set([...here.keys(),...there.keys()])){
    const local=here.get(id),remote=there.get(id),a=local?written(local[0]):{},b=remote?written(remote):{},was=map(knew[id]);
    const wrote=side=>Object.entries(side).some(([k,v])=>v!==""&&mark(v)!==was[k]);
    if(marks[id]>0){
      if(!wrote(a)&&!wrote(b)){if(local)out.remove.push(...local);if(remote)out.moved=true;continue;}
      marks[id]=-after(marks[id],now); // deleted on one side, written on the other: it stays
    }
    const entries=local?writtenJoin(a,b,was):b;
    if(Object.keys(entries).length)out.seen[id]=names(entries);
    if(!local){out.add.push(write(remote,visible(entries)));}
    else if(!same(visible(entries),a))for(const game of local)out.change.push([game,visible(entries)]);
    if(!remote)fresh.push(write(travels(local[0]),entries));
    else if(!same(entries,b)){texts.set(id,write(remote,entries));out.moved=true;}
  }
  const kept=[];for(const [id,game] of there)if(!(marks[id]>0))kept.push(texts.get(id)??game);
  out.account=byDate(kept,fresh);out.moved||=fresh.length>0;
  return out;
}

/* ---------- ratings: a start and one line for each device, [how many results, sum of the points] ---------- */
const START={chess:500,puzzles:1000}; // the same of the game and of the exercises
const total=r=>{const lines=Object.values(r.ln);return {n:r.b[0]+lines.reduce((s,x)=>s+x[0],0),me:Math.max(100,r.b[1]+lines.reduce((s,x)=>s+x[1],0))};};
const rate=x=>obj(x)&&Array.isArray(x.b)&&x.b.length===2&&x.b.every(Number.isFinite)&&obj(x.ln)&&Object.values(x.ln).every(l=>Array.isArray(l)&&l.length===2&&l.every(Number.isFinite))?{b:x.b,ln:x.ln}:null;
function joinRates(a,b){
  a=rate(a);b=rate(b);if(!a||!b)return a??b;
  const ln={...a.ln};
  for(const [device,x] of Object.entries(b.ln)){const y=ln[device];if(!y||x[0]>y[0]||x[0]===y[0]&&x[1]<y[1])ln[device]=x;}
  return {b:a.b[0]!==b.b[0]?(a.b[0]>b.b[0]?a.b:b.b):a.b[1]<=b.b[1]?a.b:b.b,ln};
}
const line=(r,device,n,sum)=>{if(!n&&!sum)return r;const [had,was]=r.ln[device]??[0,0];return {b:r.b,ln:{...r.ln,[device]:[had+Math.max(1,n),was+sum]}};};
/* now: {n,me} on this device. kept: {b,ln,t}, with t the total it had the last time. What it won since then is its own.
 * found: the rate of the account, or what a copy from before the lines says. The first time, the rating of who has more results stands, and nothing
 * is added: both measured the same person from the same start, and two climbs from 500 to 1200 are not a 1900. From then on each result counts once. */
function ownRate(now,kept,found,device){
  const mine=rate(kept),t=kept?.t;
  if(mine&&Array.isArray(t)){
    if(now.n>t[0])return line(mine,device,now.n-t[0],now.me-t[1]);
    return mine; // the same, or the device stopped halfway: the lines are right
  }
  const there=rate(found);
  if(!there)return {b:[now.n,now.me],ln:{}};
  const all=total(there);
  return now.n<=all.n?there:line(there,device,now.n-all.n,now.me-all.me);
}

/* ---------- things with a name of their own: notes of the notebook, repertoires and their lines ---------- */
const itemMarks=(a,b)=>{const out={...map(a)};for(const [id,x] of Object.entries(map(b))){const y=out[id];if(!y||x[0]>y[0]||x[0]===y[0]&&(x[1]===""||y[1]!==""&&x[1]>y[1]))out[id]=x;}return out;};
/* marks: {id:[hour, name of what was deleted, or "" when it came back]}. twin: the other version, with a name that comes from it. */
function joinItems(mine,theirs,knew,marks,now,{rank=()=>0,twin}){
  const here=new Map(mine.map(x=>[x.id,x])),there=new Map(theirs.map(x=>[x.id,x])),all=new Map(),twins=[];
  for(const id of new Set([...here.keys(),...there.keys()])){
    const a=here.get(id),b=there.get(id),was=knew[id];let v=a??b;
    if(a&&b&&!same(a,b)){
      if(mark(a)===was&&rank(b)>=rank(a))v=b;
      else if(mark(b)===was)v=a;
      else{
        const first=rank(a)!==rank(b)?rank(a)>rank(b):canon(a)>canon(b);v=first?a:b;
        const other=twin(first?b:a,v);if(other)twins.push(other);
      }
    }
    const dead=marks[id]?.[1];
    if(dead){
      const old=x=>!x||mark(x)===dead||mark(x)===was;
      if(old(a)&&old(b))continue;
      marks[id]=[after(marks[id][0],now),""];
    }
    all.set(id,v);
  }
  for(const x of twins)if(!all.has(x.id)&&!marks[x.id]?.[1])all.set(x.id,x);
  const order=(first)=>[...first.filter(x=>all.has(x.id)).map(x=>all.get(x.id)),...[...all.values()].filter(x=>!first.some(y=>y.id===x.id))];
  return {mine:order(mine),theirs:order(theirs),seen:Object.fromEntries([...all].map(([id,x])=>[id,mark(x)]))};
}
const OTHER={"pt-BR":"outro aparelho",en:"other device",es:"otro dispositivo"};
const titled=(title,language,size)=>{const tail=" ("+(OTHER[language]??OTHER["pt-BR"])+")";return title.endsWith(tail)?title:title.slice(0,size-tail.length).trimEnd()+tail;};
function joinNotebook(a,b,knew,marks,now,language){
  const got=joinItems(a,b,knew,marks,now,{rank:x=>num(x.updatedAt),twin:x=>({...x,id:hash(x.id+canon(x)),title:titled(x.title,language,100)})});
  const sort=x=>x.sort((p,q)=>q.updatedAt-p.updatedAt||(p.id<q.id?-1:1));
  return {...got,mine:sort(got.mine),theirs:sort(got.theirs)};
}
/* A repertoire is its title and colour; each line is a thing of its own. Up to 30 of each: what does not fit stays where it is. */
const MOST=30,repId=x=>"rep-"+hash(x).slice(0,24);
function joinRepertoire(a,b,knew,marks,now,language){
  // Deleted on one side, with a line written on the other: the whole repertoire stays.
  for(const group of [...a,...b])if(marks[group.id]?.[1]&&list(group.lines).some(x=>knew[x.id]!==mark(x)&&marks[x.id]?.[1]!==mark(x)))
    for(const x of [group,...group.lines])if(marks[x.id]?.[1])marks[x.id]=[after(marks[x.id][0],now),""];
  const head=({lines,...x})=>x,heads=joinItems(a.map(head),b.map(head),knew,marks,now,{twin:()=>null}),out={mine:[],theirs:[],seen:{...heads.seen},full:false};
  const lines=(groups,id)=>list(groups.find(x=>x.id===id)?.lines),joined=new Map();
  for(const id of Object.keys(heads.seen)){
    const got=joinItems(lines(a,id),lines(b,id),knew,marks,now,{twin:x=>({...x,id:repId(x.id+canon(x)),title:titled(x.title,language,72)})});
    Object.assign(out.seen,got.seen);joined.set(id,got);
  }
  for(const side of ["mine","theirs"]){
    out[side]=heads[side].slice(0,MOST).map(x=>({...x,lines:joined.get(x.id)[side].slice(0,MOST)}));
    if(heads[side].length>MOST||heads[side].some(x=>joined.get(x.id)[side].length>MOST))out.full=true;
  }
  return out;
}

/* ---------- study ---------- */
const most=(a,b,keys)=>Object.fromEntries(keys.filter(k=>Number.isFinite(a[k])||Number.isFinite(b[k])).map(k=>[k,Math.max(num(a[k]),num(b[k]))]));
const each=(a,b,join)=>{const out={...b};for(const [k,x] of Object.entries(a))out[k]=own(out,k)?join(x,out[k],k):x;return out;};
function joinOpenings(a,b){
  const out=each(a,b,(x,y,k)=>k==="$training"?each(map(x),map(y),(p,q)=>most(p,q,[...new Set([...Object.keys(p),...Object.keys(q)])])):
    obj(x)&&obj(y)?{...y,...x,...most(x,y,["ver","pr","pv","streak","due"])}:Number.isFinite(x)&&Number.isFinite(y)?Math.max(x,y):x);
  if(obj(out.$training))out.$training=Object.fromEntries(Object.entries(out.$training).sort(([p],[q])=>p<q?-1:1).slice(-90));
  return out;
}
const lastTime=x=>Math.max(0,...Object.entries(x).filter(([k,v])=>k!=="due"&&Number.isSafeInteger(v)&&v>1e12).map(([,v])=>v));
const later=(a,b,when)=>when(a)!==when(b)?(when(a)>when(b)?a:b):canon(a)>canon(b)?a:b;
function joinLesson(a,b){
  const last=later(a,b,lastTime),out={...(last===a?b:a),...last};
  if(a.doneAt&&b.doneAt)out.doneAt=Math.min(a.doneAt,b.doneAt);
  return out;
}
const PLACE=["last","bookmark","openedAt"];
function joinLibrary(a,b,knew,seen){
  return each(a,b,(x,y,id)=>{
    const last=later(x,y,o=>num(o.openedAt)),out={...y,...x};
    for(const k of PLACE)if(own(last,k))out[k]=last[k];else delete out[k];
    if(x.answered||y.answered)out.answered=true;
    if(x.answeredAt&&y.answeredAt)out.answeredAt=Math.min(x.answeredAt,y.answeredAt);
    if(x.review&&y.review)out.review=later(x.review,y.review,o=>num(o.due));
    if(x.notes||y.notes)out.notes=libraryNotes(id,map(x.notes),map(y.notes),knew,seen);
    return out;
  });
}
function libraryNotes(id,a,b,knew,seen){
  const key=k=>"n."+id+"."+k,to=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[key(k),v]));
  const got=writtenJoin(to(a),to(b),Object.fromEntries(Object.entries(knew).filter(([k])=>k.startsWith(key("")))));
  Object.assign(seen,names(got));
  return Object.fromEntries(Object.entries(got).map(([k,v])=>[k.slice(key("").length),String(v).slice(0,2000)]));
}
/* Puzzles. list, get, drop and compact are of puzzle-library.js: the old results travel packed, 14 letters each. */
const DAY=864e5,day=x=>Math.floor(num(x)/DAY);
const samePuzzle=(a,b)=>Boolean(a.solved)===Boolean(b.solved)&&num(a.step)===num(b.step)&&day(a.due)===day(b.due)&&day(a.solvedAt)===day(b.solvedAt);
function joinPuzzle(a,b){
  const last=later(a,b,x=>num(x.at)||0),out={...(last===a?b:a),...last};
  if(!num(a.at)||!num(b.at)){const far=later(a,b,x=>num(x.due));Object.assign(out,{step:far.step,due:far.due});} // a packed one does not know its hour
  out.solved=Boolean(a.solved||b.solved);
  if(a.solvedAt&&b.solvedAt)out.solvedAt=Math.min(a.solvedAt,b.solvedAt);
  return out;
}
function putPuzzles(base,other,tools){
  const out=structuredClone(base);out.results=map(out.results);let changed=false;
  for(const [id,x] of tools.list(other)){
    const y=tools.get(out,id),v=y?joinPuzzle(x,y):x;
    if(y&&samePuzzle(v,y))continue;
    tools.drop(out,id);out.results[id]=v;changed=true;
  }
  if(changed)tools.compact(out);
  return {value:out,changed};
}

/* ---------- choices ---------- */
/* times: {key: hour it was chosen here}. knew: {key: name}. A choice changed since the last time is of now. */
function stampChoices(values,times,knew,now){
  const out={...times};
  for(const [k,v] of Object.entries(values))if(own(knew,k)&&knew[k]!==mark(v))out[k]=after(out[k],now);
  return out;
}
function joinChoices(a,b,ta,tb){
  const values={},times={};
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    const p=num(ta[k]),q=num(tb[k]),mine=!own(b,k)||own(a,k)&&(p!==q?p>q:canon(a[k])>=canon(b[k]));
    values[k]=mine?a[k]:b[k];if(Math.max(p,q))times[k]=Math.max(p,q);
  }
  return {values,times};
}

/* ---------- everything ---------- */
/* mine and theirs: {games,notebook,repertoire,lc,library,puzzles,chess:{n,me},choices,lessons, marks:{g,i}, rates:{c,p}, times}
 * seen: {a: written on games, i: things with a name, l: notes of the library, c: choices}
 * answers {local, account, seen, moved, changed, hold}: local and account in the same shape; moved: the account must be written; changed: which parts of the device.
 * hold: what the device writes down before it sends without receiving, in the middle of a lesson; without it the next time would count its own results again. */
function join(mine,theirs,seen,{now,device,language,tools}){
  const knew={a:map(seen?.a),i:map(seen?.i),l:map(seen?.l),c:map(seen?.c)},fresh={a:{},i:{},l:{},c:{}};
  const marks={g:gameMarks(mine.marks?.g,theirs.marks?.g),i:itemMarks(mine.marks?.i,theirs.marks?.i)};
  const games=joinGames(mine.games,theirs.games,knew.a,marks.g,now);fresh.a=games.seen;
  const notebook=joinNotebook(mine.notebook,theirs.notebook,knew.i,marks.i,now,language);
  const repertoire=joinRepertoire(mine.repertoire,theirs.repertoire,knew.i,marks.i,now,language);
  fresh.i={...notebook.seen,...repertoire.seen};
  const lc=joinOpenings(mine.lc,theirs.lc),library=joinLibrary(mine.library,theirs.library,knew.l,fresh.l);
  const lessons=each(mine.lessons,theirs.lessons,joinLesson);
  const p1=putPuzzles(mine.puzzles,theirs.puzzles,tools),p2=putPuzzles(theirs.puzzles,mine.puzzles,tools);
  const count=data=>[...tools.list(data)].length,rates={};
  const old=(r,n,me)=>rate(r)??(n>0&&Number.isFinite(me)?{b:[n,me],ln:{}}:null);
  const c=old(theirs.rates?.c,num(theirs.chess?.n),theirs.chess?.me),p=old(theirs.rates?.p,count(theirs.puzzles),theirs.puzzles.rating);
  const chessNow=mine.chess??{n:0,me:START.chess};
  rates.c=joinRates(ownRate(chessNow,mine.rates?.c,c,device),c);
  const solved=count(mine.puzzles);
  const puzzleNow={n:solved,me:num(mine.puzzles.rating)||START.puzzles};
  rates.p=joinRates(ownRate(puzzleNow,mine.rates?.p,p,device),p);
  const choices=joinChoices(mine.choices,theirs.choices,map(mine.times),map(theirs.times));fresh.c=names(choices.values);
  const chess=total(rates.c),rated=total(rates.p),rating=rated.n?rated.me:undefined; // who never solved one has no rating to show
  const local={games,notebook:notebook.mine,repertoire:repertoire.mine,lc,library:trimNotes(library),puzzles:{...p1.value,...(rating===undefined?{}:{rating})},chess,choices:choices.values,times:choices.times,lessons,marks,
    rates:{c:{...rates.c,t:[chess.n,chess.me]},p:{...rates.p,t:[count(p1.value),rated.me]}}};
  const account={games:games.account,notebook:notebook.theirs,repertoire:repertoire.theirs,lc,library,puzzles:{...(p2.changed?p2.value:theirs.puzzles),...(rating===undefined?{}:{rating})},chess,choices:choices.values,times:choices.times,lessons,marks,
    rates};
  const parts=["notebook","repertoire","lc","library","puzzles","choices","lessons"];
  const hold={times:map(mine.times),rates:{c:{...rates.c,t:[chessNow.n,chessNow.me]},p:{...rates.p,t:[solved,puzzleNow.me]}}};
  return {local,account,seen:fresh,hold,full:repertoire.full,
    changed:[...parts.filter(k=>!same(local[k],mine[k])),...(games.add.length||games.remove.length||games.change.length?["games"]:[]),...(chess.n!==chessNow.n||chess.me!==chessNow.me?["chess"]:[])],
    moved:{games:games.moved,rest:["notebook","repertoire","lc","library","puzzles","choices","lessons","marks","rates","times"].filter(k=>!same(account[k],theirs[k]??{}))}};
}
/* A note of the library taken away stays as "" in the account, for the other devices to know. Here it just goes. */
const trimNotes=library=>Object.fromEntries(Object.entries(library).map(([id,x])=>{
  if(!obj(x.notes))return [id,x];
  const {notes,...rest}=x,kept=Object.fromEntries(Object.entries(notes).filter(([,v])=>v!==""));
  return [id,Object.keys(kept).length?{...rest,notes:kept}:rest];
}));
root.AccountMerge=Object.freeze({join,write,gameId,travels,mark,hash,canon,same,total,stampChoices,gameMarks,itemMarks,after});
if(typeof module==="object"&&module.exports)module.exports=root.AccountMerge;
})(typeof window==="object"?window:globalThis);
