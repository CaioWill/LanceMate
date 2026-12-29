/* SPDX-License-Identifier: AGPL-3.0-only */
/* The English progress as one small file, and back, without losing anything: vault.js keeps these files in the account.
 *
 *   "LCV" · format (1 byte) · gzip of the columns
 *
 * Each list of the progress (phrases, cards, points, errors, answers) is written by columns: all the hours together, all the levels
 * together, and so on, which is what lets gzip find what repeats. The file explains itself: names go written, never as a position in a list
 * of the course, so a course that changes cannot change the meaning of what was kept. Hours are exact, to the millisecond: rounded,
 * the same answer would count twice in a device with an older version.
 * What does not fit in its column (a field of tomorrow, a broken number) goes in "rest", as JSON. gzip brings its own checksum, and the
 * account keeps the SHA-256: a damaged file is refused, never half read. */
(function(root){
"use strict";
const FORMAT=1,MARK=[76,67,86],MOST=64*1024*1024,CEILING=1e6,DAY=864e5;
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),whole=x=>Number.isSafeInteger(x)&&Math.abs(x)<=2**50,time=x=>whole(x)&&x>=0&&x<2**48,ALONE=/[\ud800-\udbff](?![\udc00-\udfff])|(?:^|[^\ud800-\udbff])[\udc00-\udfff]/,text=x=>typeof x==="string"&&(x.isWellFormed?x.isWellFormed():!ALONE.test(x)); // half of an emoji does not survive as UTF-8
const error=(code,message)=>Object.assign(new Error(message),{vault:code});
const damaged=()=>error("damaged","A cópia do inglês na conta não pôde ser lida. Nada foi trocado, e o seu progresso continua neste aparelho.");
const newer=()=>error("newer","A cópia do inglês na conta foi gravada por uma versão mais nova do app. Atualize o LanceMate neste aparelho.");

/* ---------- bytes ---------- */
class Writer{
  constructor(){this.bytes=new Uint8Array(65536);this.size=0;}
  room(n){if(this.size+n>this.bytes.length){const more=new Uint8Array(Math.max(this.bytes.length*2,this.size+n));more.set(this.bytes.subarray(0,this.size));this.bytes=more;}}
  int(n){let x=n<0?-n*2-1:n*2;this.room(8);do{const low=x%128;x=Math.floor(x/128);this.bytes[this.size++]=x?low|128:low;}while(x);}
  raw(b){this.int(b.length);this.room(b.length);this.bytes.set(b,this.size);this.size+=b.length;}
  /* a column with holes says where they are; "undefined" is not zero */
  holes(list){const some=list.some(x=>x===undefined);this.int(some?1:0);if(some)for(const x of list)this.int(x===undefined?0:1);return some?list.filter(x=>x!==undefined):list;}
  ints(list){for(const x of this.holes(list))this.int(x);}
  /* hours: first all the low bytes, then the next ones, up to the high ones, that hardly change */
  times(list){const l=this.holes(list);this.room(l.length*6);let at=this.size;for(let p=0,unit=1;p<6;p++,unit*=256)for(const x of l)this.bytes[at++]=Math.floor(x/unit)%256;this.size=at;}
  texts(list){this.raw(new TextEncoder().encode(this.holes(list).map(x=>x.replace(/\\/g,"\\\\").replace(/\n/g,"\\n")).join("\n")));}
  json(x){this.raw(new TextEncoder().encode(JSON.stringify(x)));}
}
class Reader{
  constructor(bytes){this.bytes=bytes;this.at=0;}
  byte(){if(this.at>=this.bytes.length)throw damaged();return this.bytes[this.at++];}
  int(){let x=0,unit=1,b;do{b=this.byte();x+=(b&127)*unit;unit*=128;if(unit>2**63)throw damaged();}while(b&128);return x%2?-(x+1)/2:x/2;}
  count(){const n=this.int();if(!whole(n)||n<0||n>this.bytes.length*8||n>CEILING)throw damaged();return n;} // years of course are some tens of thousands
  raw(){const n=this.int();if(!whole(n)||n<0||this.at+n>this.bytes.length)throw damaged();return this.bytes.subarray(this.at,this.at+=n);}
  holes(count,read){if(!this.int())return read(count);const has=Array.from({length:count},()=>this.int()),l=read(has.reduce((a,x)=>a+x,0));let i=0;return has.map(x=>x?l[i++]:undefined);}
  ints(count){return this.holes(count,n=>Array.from({length:n},()=>this.int()));}
  times(count){return this.holes(count,n=>{const from=this.at;if(from+n*6>this.bytes.length)throw damaged();this.at+=n*6;return Array.from({length:n},(_,i)=>{let x=0;for(let p=5;p>=0;p--)x=x*256+this.bytes[from+p*n+i];return x;});});}
  texts(count){return this.holes(count,n=>{const t=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(this.raw()),l=n?t.split("\n"):[];if(l.length!==n||!n&&t)throw damaged();return l.map(x=>x.replace(/\\(.)/g,(_,c)=>c==="n"?"\n":c));});}
  json(){return JSON.parse(new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(this.raw()));}
}

/* ---------- lists of records ---------- */
/* What a field needs to go in its column. The order here is the order in the file. */
const FIELDS={
  phrase:{ok:"flag",times:"int",ts:"time"},
  card:{lv:"int",n:"int",err:"int",run:"int",last:"time",due:["after","last"]},
  point:{opp:"int",err:"int",step:"int",run:"int",lesson:"int",dk:"int"},
  error:{ts:"time",id:"text",resp:"text",right:"text",msg:"text"},
  answer:{ts:"time",ok:"flag",n:"int",id:"text",state:"text",resp:"text",right:"text"}
};
const KINDS={
  int:{fits:whole,write:(w,l)=>w.ints(l),read:(r,n)=>r.ints(n)},
  time:{fits:time,write:(w,l)=>w.times(l),read:(r,n)=>r.times(n)},
  text:{fits:text,write:(w,l)=>w.texts(l),read:(r,n)=>r.texts(n)},
  flag:{fits:x=>typeof x==="boolean",write:(w,l)=>w.ints(l.map(x=>x===undefined?x:x?1:0)),read:(r,n)=>r.ints(n).map(x=>x===undefined?x:x===1)}
};
/* Writes the known fields and answers what is left of each record. A record that is not one goes whole in what is left. */
function put(w,list,fields){
  const left=list.map(x=>obj(x)?{...x}:x),taken=(k,fits)=>list.map((x,i)=>{if(!obj(x)||!Object.hasOwn(x,k)||!fits(x[k],x))return undefined;delete left[i][k];return x[k];});
  for(const [k,kind] of Object.entries(fields)){
    if(Array.isArray(kind)){const from=kind[1];w.ints(taken(k,(v,x)=>whole(v)&&time(x[from])).map((v,i)=>v===undefined?v:v-list[i][from]));}
    else KINDS[kind].write(w,taken(k,KINDS[kind].fits));
  }
  return left;
}
function take(r,count,fields){
  const out=Array.from({length:count},()=>({}));
  for(const [k,kind] of Object.entries(fields)){
    const from=Array.isArray(kind)&&kind[1],col=from?r.ints(count):KINDS[kind].read(r,count);
    col.forEach((v,i)=>{if(v!==undefined)out[i][k]=from?v+out[i][from]:v;});
  }
  return out;
}
const rests=left=>{const out={};left.forEach((x,i)=>{if(!obj(x))out[i]=[x];else if(Object.keys(x).length)out[i]=x;});return out;};
const back=(list,left)=>{for(const [i,x] of Object.entries(left)){if(!(i in list))throw damaged();list[i]=Array.isArray(x)?x[0]:{...list[i],...x};}return list;};
/* The names of phrases are series (c1.A1, c1.A2…): the beginning once, and then only the numbers. */
function putNames(w,names){
  const series=new Map(),loose=[];
  for(const name of names){const [,head,n]=/^(.*\D)([1-9]\d{0,8})$/s.exec(name)??[];if(n)series.set(head,[...(series.get(head)??[]),Number(n)]);else loose.push(name);}
  const heads=[...series.keys()].sort(),order=[];w.int(heads.length);w.texts(heads);w.ints(heads.map(h=>series.get(h).length));
  w.ints(heads.flatMap(h=>{const l=series.get(h).sort((a,b)=>a-b);order.push(...l.map(n=>h+n));return l.map((n,i)=>i?n-l[i-1]:n);}));
  loose.sort();w.int(loose.length);w.texts(loose);return [...order,...loose];
}
function takeNames(r){
  const heads=r.texts(r.count()),counts=r.ints(heads.length),steps=r.ints(counts.reduce((a,x)=>a+x,0)),out=[];let i=0;
  heads.forEach((h,k)=>{let n=0;for(let j=0;j<counts[k];j++)out.push(h+(n+=steps[i++]));});
  return [...out,...r.texts(r.count())];
}
const table=x=>obj(x)?x:{};
/* a day as the course writes it, 2026-12-1, is the count of days since 1970 */
const dayOut=n=>{const d=new Date(n*DAY);return `${d.getUTCFullYear()}-${d.getUTCMonth()+1}-${d.getUTCDate()}`;};
const dayIn=t=>{const [y,m,d]=String(t).split("-").map(Number),n=Date.UTC(y,m-1,d)/DAY;return whole(n)&&dayOut(n)===t?n:null;};
const days=x=>Array.isArray(x)&&x.every(d=>dayIn(d)!==null),tries=x=>Array.isArray(x)&&x.every(t=>Array.isArray(t)&&t.length===2&&time(t[0])&&whole(t[1]));
/* lists inside each point: how many in each one, and then all of them together */
const LISTS={
  tr:[tries,(w,l)=>{w.times(l.map(t=>t[0]));w.ints(l.map(t=>t[1]));},(r,n)=>{const at=r.times(n),how=r.ints(n);return at.map((t,i)=>[t,how[i]]);}],
  days:[days,(w,l)=>w.ints(l.map(dayIn)),(r,n)=>r.ints(n).map(dayOut)],
  kd:[days,(w,l)=>w.ints(l.map(dayIn)),(r,n)=>r.ints(n).map(dayOut)],
  mb:[x=>Array.isArray(x)&&x.every(time),(w,l)=>w.times(l),(r,n)=>r.times(n)],
  ev:[x=>Array.isArray(x),(w,l)=>w.json(rests(put(w,l,FIELDS.error))),(r,n)=>back(take(r,n,FIELDS.error),r.json())]
};
const lastTry=x=>x.tr?.length?x.tr.at(-1)[0]:0;

function columns(d){
  const w=new Writer(),{cards,M,...rest}=d,{done,pts,log,...memory}=table(M);
  const phrases=table(done),names=putNames(w,Object.keys(phrases));w.json(rests(put(w,names.map(id=>phrases[id]),FIELDS.phrase)));
  const C=table(cards),P=table(pts),words=[...new Set([...Object.keys(C),...Object.keys(P).filter(p=>p.startsWith("w:")).map(p=>p.slice(2))])].sort();
  w.int(words.length);w.texts(words);w.ints(words.map(x=>(Object.hasOwn(C,x)?1:0)+(Object.hasOwn(P,"w:"+x)?2:0)));
  w.json(rests(put(w,words.filter(x=>Object.hasOwn(C,x)).map(x=>C[x]),FIELDS.card)));
  const rules=Object.keys(P).filter(p=>!p.startsWith("w:")).sort();w.int(rules.length);w.texts(rules);
  const points=[...rules,...words.map(x=>"w:"+x).filter(p=>Object.hasOwn(P,p))].map(p=>P[p]),left=put(w,points,FIELDS.point);
  for(const [k,[fits,write]] of Object.entries(LISTS)){
    const has=points.map((x,i)=>{if(!obj(x)||!Object.hasOwn(x,k)||!fits(x[k]))return undefined;delete left[i][k];return x[k];});
    w.ints(has.map(l=>l?.length));write(w,has.flatMap(l=>l??[]));
    if(k==="tr")w.ints(points.map((x,i)=>obj(x)&&whole(x.due)&&(!Object.hasOwn(x,"tr")||has[i])?(delete left[i].due,x.due-lastTry(x)):undefined));
  }
  w.json(rests(left));
  const answers=Array.isArray(log)?log:[];w.int(answers.length);w.json(rests(put(w,answers,FIELDS.answer)));
  w.json({...rest,M:obj(M)?{...memory,...(Array.isArray(log)?{log:0}:Object.hasOwn(M,"log")?{log}:{})}:M,has:[cards,done,pts].map(x=>obj(x)?1:0)});
  return w.bytes.subarray(0,w.size);
}
function rows(bytes){
  const r=new Reader(bytes),zip=(names,list)=>{if(new Set(names).size!==names.length)throw damaged();return Object.fromEntries(names.map((n,i)=>[n,list[i]]));};
  const names=takeNames(r),done=zip(names,back(take(r,names.length,FIELDS.phrase),r.json()));
  const words=r.texts(r.count()),where=r.ints(words.length),mine=words.filter((_,i)=>where[i]&1),cards=zip(mine,back(take(r,mine.length,FIELDS.card),r.json()));
  const rules=r.texts(r.count()),ids=[...rules,...words.filter((_,i)=>where[i]&2).map(x=>"w:"+x)],points=take(r,ids.length,FIELDS.point);
  for(const [k,[,,read]] of Object.entries(LISTS)){
    const counts=r.ints(ids.length),all=read(r,counts.reduce((a,x)=>a+(x??0),0));let i=0;
    counts.forEach((n,j)=>{if(n!==undefined)points[j][k]=all.slice(i,i+=n);});
    if(k==="tr")r.ints(ids.length).forEach((x,j)=>{if(x!==undefined)points[j].due=x+lastTry(points[j]);});
  }
  const pts=zip(ids,back(points,r.json())),count=r.count(),log=back(take(r,count,FIELDS.answer),r.json()),{has,M,...rest}=r.json(),out={...rest};
  if(r.at!==bytes.length)throw damaged();
  if(has[0])out.cards=cards;
  if(M!==undefined)out.M=obj(M)?{...M,...(M.log===0?{log}:{}),...(has[1]?{done}:{}),...(has[2]?{pts}:{})}:M;
  return out;
}

/* ---------- what changed ---------- */
/* Who writes has already joined everything, and nobody wrote in between: so a change only says what is there now, and applying it is to put it in place.
 * Phrases, cards and points go one by one, the answers only the new ones, and the rest by name. */
const text_=x=>JSON.stringify(x,(k,v)=>obj(v)?Object.fromEntries(Object.keys(v).sort().map(i=>[i,v[i]])):v), alike=(a,b)=>a===b||text_(a)===text_(b);
const ITEMS=["done","pts"],own=Object.hasOwn;
const news=(a,b)=>Object.fromEntries(Object.entries(b).filter(([k,x])=>!own(a,k)||!alike(a[k],x))),gone=(a,b)=>Object.keys(a).filter(k=>!own(b,k));
const without=(x,...names)=>Object.fromEntries(Object.entries(x).filter(([k])=>!names.includes(k)));
function changes(before,now){
  if(!obj(before.M)||!obj(now.M)||[before,now].some(x=>own(x,"change")||!obj(x.cards)||ITEMS.some(k=>!obj(x.M[k]))||!Array.isArray(x.M.log)))return null;
  const a=before.M,b=now.M,kept=b.log.findIndex(x=>alike(x,a.log[0])),fresh=kept<0?b.log.length:kept;
  const top=x=>without(x,"cards","M"),memory=x=>without(x,...ITEMS,"log");
  return {...news(top(before),top(now)),cards:news(before.cards,now.cards),M:{...news(memory(a),memory(b)),done:news(a.done,b.done),pts:news(a.pts,b.pts),log:b.log.slice(0,fresh)},
    change:{log:b.log.length-fresh,gone:[gone(top(before),top(now)),gone(before.cards,now.cards),gone(memory(a),memory(b)),gone(a.done,b.done),gone(a.pts,b.pts)]}};
}
function apply(before,delta){
  const {cards,M:{done,pts,log,...memory},change,...rest}=delta,[top,c,m,d,p]=change.gone,a=before.M;
  return {...without(before,...top,"cards","M"),...rest,cards:{...without(before.cards,...c),...cards},
    M:{...without(a,...m,...ITEMS,"log"),...memory,done:{...without(a.done,...d),...done},pts:{...without(a.pts,...p),...pts},log:[...log,...a.log.slice(0,change.log)]}};
}

/* ---------- gzip ---------- */
async function through(stream,bytes,most=Infinity){
  const writer=stream.writable.getWriter(),reader=stream.readable.getReader(),parts=[];let size=0;
  const sent=writer.write(bytes).then(()=>writer.close());sent.catch(()=>{});
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>most){void reader.cancel().catch(()=>{});throw damaged();}parts.push(value);}
  await sent;const out=new Uint8Array(size);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;
}
const able=()=>typeof CompressionStream==="function"&&typeof DecompressionStream==="function";
/* progress → file */
async function encode(progress){
  const zip=await through(new CompressionStream("gzip"),columns(progress)),out=new Uint8Array(zip.length+4);
  out.set([...MARK,FORMAT]);out.set(zip,4);return out;
}
/* file → progress. A file of a newer format is never opened by halves. */
async function decode(file){
  if(!(file instanceof Uint8Array)||file.length<5||MARK.some((x,i)=>file[i]!==x))throw damaged();
  if(file[3]>FORMAT)throw newer();
  try{return rows(await through(new DecompressionStream("gzip"),file.subarray(4),MOST));}catch(_){throw damaged();}
}
root.VaultFormat=Object.freeze({FORMAT,able,encode,decode,newer,changes,apply,alike});
if(typeof module!=="undefined")module.exports=root.VaultFormat;
})(typeof window!=="undefined"?window:globalThis);
