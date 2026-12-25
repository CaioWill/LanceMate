/* SPDX-License-Identifier: AGPL-3.0-only */
/* Junta o progresso do inglês de dois aparelhos sem perder acerto de nenhum.
 * Juntar de novo o mesmo par não muda nada: aqui nada se soma, só se une ou se fica com o maior.
 * O que é do aparelho não viaja: sessão aberta, relatos, aba, tamanho da sessão, voz e o jeito de responder. */
(function(root){
"use strict";
const LIMIT=460*1024;                                  // o servidor aceita 512 KiB, contando os espaços que o banco põe
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),num=x=>Number.isFinite(x)?x:0;
const SHARED=["unit","began","M","steps","quiz","cards","extra","short","ref","book","serie","estudo","fala","contest"];
const both=(a,b,join)=>{const out={...(obj(b)?b:{})};if(obj(a))for(const [k,v] of Object.entries(a))out[k]=Object.hasOwn(out,k)?join(v,out[k],k):v;return out;};
const most=(a,b)=>both(a,b,(x,y)=>typeof x==="number"&&typeof y==="number"?Math.max(x,y):x??y);
const newest=(a,b)=>num(b?.ts)>num(a?.ts)?b:a;
const dayTs=d=>+new Date(String(d).replace(/-/g,"/")),daysOf=(a,b)=>[...new Set([...(a||[]),...(b||[])])].sort((x,y)=>dayTs(x)-dayTs(y));
const byTime=(a,b,key,size)=>{const seen=new Map();for(const x of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])if(!seen.has(key(x)))seen.set(key(x),x);return [...seen.values()].sort((x,y)=>num(y.ts??y[0])-num(x.ts??x[0])).slice(0,size);};
/* um erro que só um dos aparelhos viu vale mais que o nível do outro; sem erro novo, fica o que chegou mais longe */
function card(a,b){
  const last=x=>num(x.last),wins=a.err!==b.err?(num(a.err)>num(b.err)?a:b):null;
  const best=wins&&last(wins)>=last(wins===a?b:a)?wins:a.lv!==b.lv?(num(a.lv)>num(b.lv)?a:b):num(b.due)>num(a.due)?b:a;
  return {...best,n:Math.max(num(a.n),num(b.n)),err:Math.max(num(a.err),num(b.err)),...(last(a)||last(b)?{last:Math.max(last(a),last(b))}:{})};
}
const lastTry=o=>Math.max(0,...(Array.isArray(o.tr)?o.tr:[]).map(x=>num(x?.[0])),...(Array.isArray(o.ev)?o.ev:[]).map(x=>num(x?.ts)));
function point(a,b){
  const late=lastTry(b)>lastTry(a)?b:a,tr=byTime(a.tr,b.tr,x=>x?.[0]+":"+x?.[1],40).reverse(),days=daysOf(a.days,b.days);
  const out={...(late===a?b:a),...late,tr,days,ev:byTime(a.ev,b.ev,x=>x?.ts+":"+x?.id,6)};
  for(const k of ["opp","err","dk","lesson"])if(k in a||k in b)out[k]=Math.max(num(a[k]),num(b[k]));
  if(a.kd||b.kd)out.kd=daysOf(a.kd,b.kd);
  if(a.mb||b.mb)out.mb=[...new Set([...(a.mb||[]),...(b.mb||[])])].sort((x,y)=>x-y).slice(-6);
  out.opp=Math.max(num(out.opp),tr.length);
  if(lastTry(a)===lastTry(b))out.due=Math.max(num(a.due),num(b.due));
  return out;
}
/* Na conta, frases, cartões e regras viajam escritos curto, com números na base 36: com as 58 unidades feitas, por extenso não caberia.
 * Nada se perde: o que não cabe no jeito curto (número quebrado, campo novo) viaja como está. */
const whole=Number.isSafeInteger,b36=n=>n.toString(36),un=t=>parseInt(t,36),line=list=>list.map(b36).join(" "),ints=t=>t?t.split(" ").map(un):[];
const oldDone=x=>Array.isArray(x)?{ok:x[0]===1,ts:num(x[1]),times:num(x[2])}:x;
function tight(done){
  const out={},groups={};
  for(const id of Object.keys(obj(done)?done:{}).sort()){
    const x=oldDone(done[id]),[,g,rest]=/^(r-|\w+\.)([\w-]+)$/.exec(id)||[],ts=num(x?.ts),times=num(x?.times);
    if(!g||!whole(ts)||!whole(times)){out[id]=[x?.ok?1:0,ts,times];continue;}
    (groups[g]=groups[g]||[]).push(`${rest} ${x?.ok?1:0} ${b36(ts)} ${b36(times)}`);
  }
  for(const [g,list] of Object.entries(groups))out[g]=list.join(";");
  return out;
}
function loose(done){
  const out={};
  for(const [k,x] of Object.entries(obj(done)?done:{})){
    if(typeof x!=="string"){out[k]=oldDone(x);continue;}
    for(const one of x.split(";")){const [rest,ok,ts,times]=one.split(" ");if(rest&&times!==undefined)out[k+rest]={ok:ok==="1",ts:num(un(ts)),times:num(un(times))};}
  }
  return out;
}
const CARD=["lv","due","n","err","run","last"],POINT=["opp","err","step","due","run","lesson","dk"];
const fields=(x,keys)=>keys.map(k=>x[k]===undefined?"":b36(x[k])).join(" "),unfields=(t,keys)=>{const v=t.split(" "),out={};keys.forEach((k,i)=>{if(v[i])out[k]=num(un(v[i]));});return out;};
const shortCard=x=>obj(x)&&Object.keys(x).every(k=>CARD.includes(k)&&whole(x[k]))?fields(x,CARD):x;
const longCard=x=>typeof x==="string"?unfields(x,CARD):x;
/* dia "2026-12-1" vira "qc1" */
const shortDay=d=>{const m=/^20(\d\d)-([1-9]|1[0-2])-([1-9]|[12]\d|3[01])$/.exec(d);return m?b36(+m[1]).padStart(2,"0")+b36(+m[2])+b36(+m[3]):null;};
const longDay=t=>`${2000+un(t.slice(0,2))}-${un(t[2])}-${un(t[3])}`;
const LISTS={
  days:[a=>a.every(d=>shortDay(d)),a=>a.map(shortDay).join(" "),t=>t?t.split(" ").map(longDay):[]],
  kd:[a=>a.every(d=>shortDay(d)),a=>a.map(shortDay).join(" "),t=>t?t.split(" ").map(longDay):[]],
  mb:[a=>a.every(whole),line,ints],
  /* tentativas: a diferença de tempo desde a anterior e, no último sinal, como foi */
  tr:[a=>a.every(x=>Array.isArray(x)&&x.length===2&&whole(x[0])&&whole(x[1])&&x[1]>=0&&x[1]<36),a=>{let t=0;return a.map(([ts,r])=>{const d=ts-t;t=ts;return b36(d)+b36(r);}).join(" ");},
    s=>{let t=0;return (s?s.split(" "):[]).map(x=>[t+=un(x.slice(0,-1)),un(x.slice(-1))]);}]
};
function shortPoint(o){
  if(!obj(o)||"z" in o)return o;
  const rest={...o},plain=POINT.every(k=>o[k]===undefined||whole(o[k]));
  if(!plain)return o;
  for(const k of POINT)delete rest[k];
  const parts=Object.entries(LISTS).map(([k,[fits,write]])=>{if(!Array.isArray(o[k])||!fits(o[k]))return "-";delete rest[k];return write(o[k]);});
  if(Array.isArray(rest.ev)&&!rest.ev.length)delete rest.ev;
  return Object.keys(rest).length?{z:[fields(o,POINT),...parts].join("|"),...rest}:[fields(o,POINT),...parts].join("|");
}
function longPoint(o){
  if(typeof o==="string")o={z:o};
  if(!obj(o)||typeof o.z!=="string")return o;
  const {z,...rest}=o,[head,...parts]=z.split("|"),out={ev:[],...unfields(head,POINT),...rest};
  Object.entries(LISTS).forEach(([k,[,,read]],i)=>{if(parts[i]!==undefined&&parts[i]!=="-")out[k]=read(parts[i]);});
  return out;
}
const each=(o,f)=>obj(o)?Object.fromEntries(Object.entries(o).map(([k,x])=>[k,f(x)])):o;
const wire=d=>{const out={...d};if(obj(d.cards))out.cards=each(d.cards,shortCard);if(obj(d.M)){out.M={...d.M,done:tight(d.M.done)};if(obj(d.M.pts))out.M.pts=each(d.M.pts,shortPoint);}return out;};
const unwire=d=>{const out={...d};if(obj(d.cards))out.cards=each(d.cards,longCard);if(obj(d.M)){out.M={...d.M,done:loose(d.M.done)};if(obj(d.M.pts))out.M.pts=each(d.M.pts,longPoint);}return out;};
function memory(a,b){
  a=obj(a)?a:{};b=obj(b)?b:{};
  const done=both(a.done,b.done,(x,y)=>({...newest(x,y),times:Math.max(num(x.times),num(y.times))})),log=byTime(a.log,b.log,x=>x?.ts+":"+x?.id,300),back={};
  /* a frase que voltaria só sai se o outro aparelho a acertou depois */
  for(const [mine,other] of [[a,b],[b,a]])for(const [id,x] of Object.entries(mine.back||{})){
    const y=other.back?.[id];if(y){back[id]=num(x.n)!==num(y.n)?(num(x.n)>num(y.n)?x:y):num(x.step)!==num(y.step)?(num(x.step)>num(y.step)?x:y):num(x.due)>=num(y.due)?x:y;continue;}
    const there=other.done?.[id];if(!(there?.ok&&num(there.ts)>=num(mine.done?.[id]?.ts)))back[id]=x;
  }
  const days=Object.fromEntries(Object.entries(both(a.days,b.days,most)).sort(([x],[y])=>dayTs(x)-dayTs(y)).slice(-70));
  return {...b,...a,pts:both(a.pts,b.pts,point),done,log,back,days,hist:most(a.hist,b.hist),n:Math.max(num(a.n),num(b.n),log.length)};
}
/* livros e séries: capítulo terminado em um vale nos dois; o lugar é o mais adiante */
function shelf(a,b){
  const at=o=>num(o.c??o.e)*1e6+num(o.p??o.l??o.i),far=at(b)>at(a)?b:a;
  return {...(far===a?b:a),...far,done:both(a.done,b.done,(x,y)=>num(y?.ok)>num(x?.ok)?y:x),...(a.seen||b.seen?{seen:1}:{})};
}
const shelves=(a,b)=>both(a,b,(x,y)=>obj(x)&&obj(y)?shelf(x,y):x??y);
const speech=(a,b)=>({...(obj(b)?b:{}),...(obj(a)?a:{}),done:most(a?.done,b?.done),q:both(a?.q,b?.q,x=>x),
  w:both(a?.w,b?.w,(x,y)=>({...x,bad:Math.max(num(x.bad),num(y.bad)),run:Math.min(num(x.run),num(y.run)),due:Math.min(num(x.due),num(y.due))}))});
/* O aparelho esteve com a data adiantada e agora está certo: o que foi estudado ficou marcado para meses à frente e sumiria
 * das revisões. Nada se marca para mais de 60 dias: o que passa disso volta com o intervalo que tinha, contado de hoje.
 * Aparelho com a data atrasada, de antes deste app, não mexe em nada. */
const DAY=864e5,FAR=62*DAY,BORN=Date.UTC(2026,11,1);
function mend(d,now=Date.now()){
  const far=now+FAR;let n=0;if(!obj(d)||now<BORN)return 0;
  const wait=(list,days)=>{for(const o of Object.values(obj(list)?list:{}))if(obj(o)&&o.due>far){o.due=now+(days(o)||0)*DAY;n++;}};
  wait(d.cards,o=>[1,3,7,14,30][num(o.run)-1]);wait(d.M?.pts,o=>[1,3,7,14,30,60][num(o.step)]);wait(d.M?.back,o=>[1,3,7][num(o.step)]);wait(d.fala?.w,o=>[3,7,21][num(o.run)-1]);
  const walk=o=>{for(const k of Object.keys(o)){const v=o[k];if(typeof v==="number"){if(v>far){o[k]=now;n++;}}else if(v&&typeof v==="object")walk(v);}};
  walk(d);return n;
}
/* a = este aparelho; b = a cópia da conta */
function merge(a,b,now=Date.now()){
  b=obj(b)?unwire(b):{};a=obj(a)?unwire(a):{};
  mend(a,now);mend(b,now);
  const out={...b,...a,v:2,began:Boolean(a.began||b.began),M:memory(a.M,b.M),cards:both(a.cards,b.cards,card),steps:most(a.steps,b.steps),
    quiz:most(a.quiz,b.quiz),extra:both(a.extra,b.extra,x=>x),ref:most(a.ref,b.ref),short:both(a.short,b.short,(x,y)=>x?.off?x:y?.off?y:x)};
  /* quem nunca começou neste aparelho segue de onde estava no outro */
  if(!a.began&&b.began&&b.unit)out.unit=b.unit;
  for(const k of ["book","serie","estudo"])if(a[k]||b[k])out[k]=shelves(a[k],b[k]);
  if(a.fala||b.fala)out.fala=speech(a.fala,b.fala);
  /* contestar uma correção volta à foto tirada antes da resposta: ela também recebe o que veio da conta */
  if(obj(a.ses)&&typeof a.ses.undo==="string")try{const o=unwire(JSON.parse(a.ses.undo));out.ses={...a.ses,undo:JSON.stringify({...o,M:memory(o.M,b.M),cards:both(o.cards,b.cards,card)})};}catch(e){}
  if(a.contest||b.contest)out.contest=[...new Map([...(b.contest||[]),...(a.contest||[])].map(x=>[x?.id+":"+x?.resp,x])).values()].slice(-100);
  return out;
}
/* só o que é da pessoa; sem espaço, saem primeiro as respostas antigas, e nunca o que ela já fez */
const size=x=>{const raw=JSON.stringify(x);return new TextEncoder().encode(raw).length+(raw.match(/[:,]/g)?.length??0);};
function pack(data,limit=LIMIT){
  const out=JSON.parse(JSON.stringify(unwire(Object.fromEntries(SHARED.filter(k=>data?.[k]!==undefined).map(k=>[k,data[k]])))));out.v=2;
  if(obj(out.steps))for(const k of Object.keys(out.steps))if(/^mudo/.test(k))delete out.steps[k];
  const M=obj(out.M)?out.M:{},all=f=>{for(const o of Object.values(M.pts||{}))if(obj(o))f(o);},last=(o,k,n)=>{if(Array.isArray(o[k]))o[k]=o[k].slice(-n);};
  const cut=[()=>{if(Array.isArray(M.log))M.log=M.log.slice(0,60);out.contest=(out.contest||[]).slice(-20);},
    ()=>all(o=>{if(Array.isArray(o.ev))o.ev=o.ev.slice(0,2);last(o,"tr",15);}),
    ()=>{M.log=[];out.contest=[];all(o=>{o.ev=[];last(o,"tr",12);});},
    ()=>all(o=>{last(o,"tr",6);last(o,"days",5);}),
    ()=>all(o=>{last(o,"tr",3);last(o,"days",3);}),
    /* o caso extremo: o curso todo, as mil palavras mais usadas e erro em cada uma. Encurta só o histórico das palavras */
    ()=>{for(const [p,o] of Object.entries(M.pts||{}))if(obj(o)&&p.startsWith("w:")){last(o,"tr",1);last(o,"days",1);}}];
  for(const step of cut){const sent=wire(out);if(size(sent)<=limit)return sent;step();}
  const sent=wire(out);return size(sent)<=limit?sent:null;
}
root.EnglishMerge={merge,mend,pack,size,LIMIT,open:unwire};
if(typeof module!=="undefined")module.exports=root.EnglishMerge;
})(typeof window!=="undefined"?window:globalThis);
