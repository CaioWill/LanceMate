/* SPDX-License-Identifier: AGPL-3.0-only */
/* Junta o progresso do inglês de dois aparelhos sem perder acerto de nenhum.
 * Juntar de novo o mesmo par não muda nada: aqui nada se soma, só se une ou se fica com o maior.
 * O que é do aparelho não viaja: sessão aberta, relatos, aba, tamanho da sessão, voz e o jeito de responder.
 * Da ligação só viaja em que unidades ela já foi feita (calls.u); o que foi dito nela fica no aparelho.
 * Dentro de M, que o servidor guarda sem olhar por dentro, viajam três coisas que ele não conhece pelo nome:
 * estudo (séries e músicas), lig (as unidades com ligação) e vida ({n: quantas vezes a pessoa recomeçou o curso, at: quando}). */
(function(root){
"use strict";
const LIMIT=460*1024;                                  // o servidor aceita 512 KiB, contando os espaços que o banco põe
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),num=x=>Number.isFinite(x)?x:0;
const SHARED=["plan","unit","began","M","steps","quiz","cards","extra","short","ref","book","serie","estudo","fala","contest"];
const both=(a,b,join)=>{const out={...(obj(b)?b:{})};if(obj(a))for(const [k,v] of Object.entries(a))out[k]=Object.hasOwn(out,k)?join(v,out[k],k):v;return out;};
const most=(a,b)=>both(a,b,(x,y)=>typeof x==="number"&&typeof y==="number"?Math.max(x,y):x==null?y:y==null?x:pick(x,y));
/* Empate: os dois aparelhos têm de escolher o mesmo lado, qualquer que seja o "este", ou ficariam se corrigindo para sempre. */
const text=x=>JSON.stringify(x,(k,v)=>obj(v)?Object.fromEntries(Object.keys(v).sort().map(i=>[i,v[i]])):v)??"";
const pick=(a,b,by=0)=>by>0?a:by<0?b:text(a)>=text(b)?a:b;
const newest=(a,b)=>pick(a,b,num(a?.ts)-num(b?.ts));
const dayTs=d=>+new Date(String(d).replace(/-/g,"/")),daysOf=(a,b)=>[...new Set([...(a||[]),...(b||[])])].sort((x,y)=>dayTs(x)-dayTs(y));
const byTime=(a,b,key,size)=>{const seen=new Map();for(const x of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])seen.set(key(x),seen.has(key(x))?pick(seen.get(key(x)),x):x);return [...seen].sort(([k,x],[l,y])=>num(y.ts??y[0])-num(x.ts??x[0])||(k<l?-1:k>l?1:0)).slice(0,size).map(e=>e[1]);};   // no empate a ordem é sempre a mesma, ou os dois aparelhos se corrigiriam para sempre
/* um erro que só um dos aparelhos viu vale mais que o nível do outro; sem erro novo, fica o que chegou mais longe */
function card(a,b){
  /* tirada dos cartões (off) em um aparelho: some nos outros, a não ser que alguém tenha estudado a palavra depois */
  if(num(a.off)||num(b.off)){const out=pick(a,b,num(a.off)-num(b.off)),other=out===a?b:a;return num(out.off)>=num(other.last)||num(other.off)?out:other;}
  const last=x=>num(x.last),wins=a.err!==b.err?(num(a.err)>num(b.err)?a:b):null;
  const best=wins&&last(wins)>=last(wins===a?b:a)?wins:a.lv!==b.lv?(num(a.lv)>num(b.lv)?a:b):pick(a,b,num(a.due)-num(b.due));
  return {...best,n:Math.max(num(a.n),num(b.n)),err:Math.max(num(a.err),num(b.err)),...(last(a)||last(b)?{last:Math.max(last(a),last(b))}:{})};
}
const lastTry=o=>Math.max(0,...(Array.isArray(o.tr)?o.tr:[]).map(x=>num(x?.[0])),...(Array.isArray(o.ev)?o.ev:[]).map(x=>num(x?.ts)));
function point(a,b){
  const late=pick(a,b,lastTry(a)-lastTry(b)),tr=byTime(a.tr,b.tr,x=>x?.[0]+":"+x?.[1],40).reverse(),days=daysOf(a.days,b.days);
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
const units=(a,b)=>[...new Set([...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])].filter(x=>typeof x==="string"))].sort();
// Clientes até 1.4.3 aproximam toda data futura a mais de 62 dias.
// Um espelho relativo ao último estudo atravessa esses clientes dentro de M.
// Se a pessoa estudou ou apagou o cartão no outro aparelho, não restaurar o prazo.
function longWait(cards){
  const entries=[];
  for(const [id,c] of Object.entries(cards||{}))if(c?.run>=7&&c.run<=8&&whole(c.last)&&whole(c.due)&&c.due-c.last>62*DAY)
    entries.push([id,[c.last,c.due-c.last,c.n,c.err,c.run]]);
  return entries.length?Object.fromEntries(entries):undefined;
}
const wire=d=>{
  const waits=longWait(d.cards);
  const {estudo,calls,plan,...out}=d,lig=units(calls?.u);if(obj(d.cards))out.cards=each(d.cards,shortCard);
  if(obj(d.M)||obj(estudo)||lig.length){const M=obj(d.M)?d.M:{};out.M={...M,...(waits?{waits}:{}),...(plan?{plan}:{}),done:tight(M.done),...(obj(estudo)?{estudo}:{}),...(lig.length?{lig}:{})};if(obj(M.pts))out.M.pts=each(M.pts,shortPoint);}
  return out;
};
const unwire=d=>{
  const out={...d};if(obj(d.cards))out.cards=each(d.cards,longCard);
  if(obj(d.M)){
    const {estudo,lig,plan,waits,...M}=d.M;
    if(obj(waits))for(const [id,record] of Object.entries(waits)){
      const c=out.cards?.[id];
      if(!obj(c)||c.off||!Array.isArray(record))continue;
      const [last,delta,n,err,run]=record;
      if((run===7||run===8)&&whole(last)&&whole(delta)&&delta>62*DAY&&delta<=(run===7?120:240)*DAY&&
         c.last===last&&c.n===n&&c.err===err&&c.run===run&&c.due<last+delta)
        out.cards[id]={...c,due:last+delta};
    }
    if(plan&&!out.plan)out.plan=plan;out.M={...M,done:loose(M.done)};if(obj(M.pts))out.M.pts=each(M.pts,longPoint);
    if(obj(estudo))out.estudo=shelves(d.estudo,estudo);
    if(Array.isArray(lig)&&lig.length)out.calls={rever:[],...(obj(d.calls)?d.calls:{}),u:units(d.calls?.u,lig)};
  }
  return out;
};
function memory(a,b){
  a=obj(a)?a:{};b=obj(b)?b:{};
  const done=both(a.done,b.done,(x,y)=>({...newest(x,y),times:Math.max(num(x.times),num(y.times))})),log=byTime(a.log,b.log,x=>x?.ts+":"+x?.id,300),back={};
  /* a frase que voltaria só sai se o outro aparelho a acertou depois */
  for(const [mine,other] of [[a,b],[b,a]])for(const [id,x] of Object.entries(mine.back||{})){
    const y=other.back?.[id];if(y){back[id]=num(x.n)!==num(y.n)?(num(x.n)>num(y.n)?x:y):num(x.step)!==num(y.step)?(num(x.step)>num(y.step)?x:y):pick(x,y,num(x.due)-num(y.due));continue;}
    const there=other.done?.[id];if(!(there?.ok&&num(there.ts)>=num(mine.done?.[id]?.ts)))back[id]=x;
  }
  const days=Object.fromEntries(Object.entries(both(a.days,b.days,most)).sort(([x],[y])=>dayTs(x)-dayTs(y)).slice(-70));
  return {...both(a,b,(x,y)=>pick(x,y)),pts:both(a.pts,b.pts,point),done,log,back,days,hist:most(a.hist,b.hist),n:Math.max(num(a.n),num(b.n),log.length)};
}
/* livros e séries: capítulo terminado em um vale nos dois; o lugar é o mais adiante */
function shelf(a,b){
  const at=o=>num(o.c??o.e)*1e6+num(o.p??o.l??o.i),far=pick(a,b,at(a)-at(b));
  return {...(far===a?b:a),...far,done:both(a.done,b.done,(x,y)=>pick(x,y,num(x?.ok)-num(y?.ok))),...(a.seen||b.seen?{seen:1}:{})};
}
const shelves=(a,b)=>both(a,b,(x,y)=>obj(x)&&obj(y)?shelf(x,y):obj(x)?x:obj(y)?y:pick(x,y));
const speech=(a,b)=>({...(obj(b)?b:{}),...(obj(a)?a:{}),done:most(a?.done,b?.done),q:both(a?.q,b?.q,(x,y)=>pick(x,y)),
  w:both(a?.w,b?.w,(x,y)=>({...pick(x,y),bad:Math.max(num(x.bad),num(y.bad)),run:Math.min(num(x.run),num(y.run)),due:Math.min(num(x.due),num(y.due))}))});
/* O aparelho esteve com a data adiantada e agora está certo: o que foi estudado ficou marcado para meses à frente e sumiria
 * das revisões. Nada se marca para mais de 60 dias: o que passa disso volta com o intervalo que tinha, contado de hoje.
 * Aparelho com a data atrasada, de antes deste app, não mexe em nada. */
const DAY=864e5,FAR=62*DAY,BORN=Date.UTC(2026,11,1);
function mend(d,now=Date.now()){
  const far=now+FAR;let n=0;if(!obj(d)||now<BORN)return 0;
  const wait=(list,days)=>{for(const o of Object.values(obj(list)?list:{}))if(obj(o)&&o.due>far){o.due=now+(days(o)||0)*DAY;n++;}};
  const scheduled=new Set();
  for(const o of Object.values(obj(d.cards)?d.cards:{}))if(obj(o)){
    const days=[1,3,7,14,30,60,120,240][num(o.run)-1]||0;
    if(o.due>now+Math.max(62,days+2)*DAY){o.due=now+days*DAY;n++;}
    scheduled.add(o);
  }
  wait(d.M?.pts,o=>[1,3,7,14,30,60][num(o.step)]);wait(d.M?.back,o=>[1,3,7][num(o.step)]);wait(d.fala?.w,o=>[3,7,21][num(o.run)-1]);
  const walk=o=>{for(const k of Object.keys(o)){const v=o[k];if(typeof v==="number"){if(v>far&&!(k==="due"&&scheduled.has(o))){o[k]=now;n++;}}else if(v&&typeof v==="object")walk(v);}};
  walk(d);return n;
}
/* A pessoa recomeçou o curso em um aparelho, e o outro ainda não sabia: dele só vale o que foi feito depois do recomeço, ou
 * depois da última junção dele (visto), que o relógio dele também marcou: o que passa do relógio dele veio de outro.
 * Na dúvida, fica. O que não tem hora sai. */
const lifeOf=x=>obj(x.M?.vida)&&whole(x.M.vida.n)?x.M.vida:{n:0,at:0};
function since(x,at,now){
  const seen=num(x.visto)||Infinity,late=t=>num(t)>num(at)||num(t)>seen&&num(t)<=now,M=obj(x.M)?x.M:{},keep=(o,f)=>Object.fromEntries(Object.entries(obj(o)?o:{}).filter(([k,v])=>f(v,k)));
  const done=keep(M.done,d=>late(d?.ts)),cards=keep(x.cards,c=>late(c?.last)),pts=keep(M.pts,p=>obj(p)&&late(lastTry(p)));
  for(const p of Object.values(pts)){p.tr=(p.tr||[]).filter(t=>late(t?.[0]));p.ev=(p.ev||[]).filter(e=>late(e?.ts));p.opp=Math.max(1,p.tr.length);p.err=Math.min(num(p.err),p.tr.length);p.days=(p.days||[]).filter(d=>late(dayTs(d)+DAY));}
  const {quiz,steps,short,ref,book,serie,estudo,fala,contest,calls,...rest}=x;
  return {...rest,cards,extra:keep(x.extra,(v,id)=>cards[id]),M:{...M,done,pts,log:(M.log||[]).filter(l=>late(l?.ts)),back:keep(M.back,(v,id)=>done[id]),days:keep(M.days,(v,d)=>late(dayTs(d))),hist:{},n:0}};
}
/* Hora adiantada, quando se sabe a hora certa (a do servidor): o que ficou marcado para mais de um dia à frente foi feito agora.
 * As datas de revisão não entram aqui: essas são mesmo do futuro. */
function hours(d,real){
  if(!(real>BORN)||!obj(d))return 0;
  const far=real+DAY;let n=0;
  const walk=o=>{for(const k of Object.keys(o)){const v=o[k];if(typeof v==="number"){if(k!=="due"&&v>far&&v<real*4){o[k]=real;n++;}}else if(v&&typeof v==="object")walk(v);}};
  for(const x of [d.cards,d.M])if(obj(x))walk(x);
  return n;
}
/* a = este aparelho; b = a cópia da conta; real = a hora do servidor, se alguém souber */
function merge(a,b,now=Date.now(),real=0){
  b=obj(b)?unwire(b):{};a=obj(a)?unwire(a):{};
  /* sabendo a hora certa, é por ela que todos corrigem: cada aparelho pela sua, eles se corrigiriam para sempre */
  mend(a,real||now);mend(b,real||now);hours(a,real);hours(b,real);
  const la=lifeOf(a),lb=lifeOf(b);
  if(la.n<lb.n)a={...since(a,lb.at,now),ses:null};else if(lb.n<la.n)b=since(b,la.at,now);
  const out={...b,...a,v:2,began:Boolean(a.began||b.began),M:memory(a.M,b.M),cards:both(a.cards,b.cards,card),steps:most(a.steps,b.steps),
    quiz:most(a.quiz,b.quiz),extra:both(a.extra,b.extra,(x,y)=>pick(x,y)),ref:most(a.ref,b.ref),short:both(a.short,b.short,(x,y)=>pick(x,y,(x?.off?1:0)-(y?.off?1:0)))};
  const valid=p=>Number.isInteger(p?.n)&&p.n>0&&p.n<=20&&Number.isSafeInteger(p.ts)&&p.ts>=0;
  const plan=[a.plan,b.plan].filter(valid).sort((x,y)=>y.ts-x.ts||y.n-x.n)[0];
  if(plan)out.plan={n:plan.n,ts:plan.ts};else delete out.plan;
  if(a.M?.intro||b.M?.intro){
    const key=x=>/^20\d\d-\d{1,2}-\d{1,2}$/.test(x)?dayTs(x):0;
    const merged=both(a.M?.intro,b.M?.intro,(x,y)=>key(x)>key(y)?x:y);
    const end=Math.max(0,...Object.values(merged).map(key));
    out.M.intro=Object.fromEntries(Object.entries(merged).filter(([,k])=>key(k)===end&&end));
  }
  /* quem nunca começou neste aparelho segue de onde estava no outro */
  if(!a.began&&b.began&&b.unit)out.unit=b.unit;
  for(const k of ["book","serie","estudo"])if(a[k]||b[k])out[k]=shelves(a[k],b[k]);
  const u=units(a.calls?.u,b.calls?.u);if(u.length||a.calls)out.calls={rever:[],...(obj(a.calls)?a.calls:{}),u};
  const life=la.n!==lb.n?(la.n>lb.n?la:lb):la.n?{n:la.n,at:Math.max(num(la.at),num(lb.at))}:null;if(life?.n)out.M.vida=life;
  if(a.fala||b.fala)out.fala=speech(a.fala,b.fala);
  /* contestar uma correção volta à foto tirada antes da resposta: ela também recebe o que veio da conta */
  if(obj(a.ses)&&typeof a.ses.undo==="string")try{const o=unwire(JSON.parse(a.ses.undo));out.ses={...a.ses,undo:JSON.stringify({...o,M:memory(o.M,b.M),cards:both(o.cards,b.cards,card)})};}catch(e){}
  if(a.contest||b.contest)out.contest=[...new Map([...(b.contest||[]),...(a.contest||[])].map(x=>[x?.id+":"+x?.resp,x])).values()].sort((x,y)=>num(x?.ts)-num(y?.ts)||(text(x)<text(y)?-1:1)).slice(-100);
  return out;
}
/* só o que é da pessoa; sem espaço, saem primeiro as respostas antigas, e nunca o que ela já fez */
const size=x=>{const raw=JSON.stringify(x);return new TextEncoder().encode(raw).length+(raw.match(/[:,]/g)?.length??0);};
function pack(data,limit=LIMIT){
  const out=JSON.parse(JSON.stringify(unwire(Object.fromEntries(SHARED.filter(k=>data?.[k]!==undefined).map(k=>[k,data[k]])))));out.v=2;
  if(units(out.calls?.u,data?.calls?.u).length)out.calls={u:units(out.calls?.u,data?.calls?.u)};
  if(obj(out.steps))for(const k of Object.keys(out.steps))if(/^mudo/.test(k))delete out.steps[k];
  const M=obj(out.M)?out.M:{},all=f=>{for(const o of Object.values(M.pts||{}))if(obj(o))f(o);},last=(o,k,n)=>{if(Array.isArray(o[k]))o[k]=n?o[k].slice(-n):[];};
  const cut=[()=>{if(Array.isArray(M.log))M.log=M.log.slice(0,60);out.contest=(out.contest||[]).slice(-20);},
    ()=>all(o=>{if(Array.isArray(o.ev))o.ev=o.ev.slice(0,2);last(o,"tr",15);}),
    ()=>{M.log=[];out.contest=[];all(o=>{o.ev=[];last(o,"tr",12);});},
    ()=>all(o=>{last(o,"tr",6);last(o,"days",5);}),
    ()=>all(o=>{last(o,"tr",3);last(o,"days",3);}),
    /* o caso extremo: o curso todo, as mil palavras mais usadas e erro em cada uma. Encurta só o histórico das palavras */
    ()=>{for(const [p,o] of Object.entries(M.pts||{}))if(obj(o)&&p.startsWith("w:")){last(o,"tr",1);last(o,"days",1);}},
    /* com as três mil palavras: "mb" só serve às regras, e de "não sei" fica o último dia; depois sai o dia, e ficam as contas */
    ()=>{for(const [p,o] of Object.entries(M.pts||{}))if(obj(o)&&p.startsWith("w:")){delete o.mb;last(o,"kd",1);}},
    ()=>{for(const [p,o] of Object.entries(M.pts||{}))if(obj(o)&&p.startsWith("w:")){delete o.kd;last(o,"days",0);}}];
  for(const step of cut){const sent=wire(out);if(size(sent)<=limit)return sent;step();}
  const sent=wire(out);return size(sent)<=limit?sent:null;
}
/* o progresso inteiro, por extenso e sem limite de tamanho: é o que vai para os arquivos da conta (vault.js) */
const full=data=>{
  const v=unwire(pack(data,Infinity)),waits=longWait(v.cards);
  if(v.plan||waits)v.M={...v.M,...(v.plan?{plan:v.plan}:{}),...(waits?{waits}:{})};
  return v;
},same=(a,b)=>text({...a,unit:0})===text({...b,unit:0});
root.EnglishMerge={merge,mend,pack,size,LIMIT,open:unwire,full,same};
if(typeof module!=="undefined")module.exports=root.EnglishMerge;
})(typeof window!=="undefined"?window:globalThis);
