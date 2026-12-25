// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Tenta perder o inglês, as conquistas e os dias de dois aparelhos da mesma conta: sem internet, com a hora errada, com a queda no meio,
// recomeçando em um e estudando no outro, com a 1.3.0 no meio, e com o servidor recusando o que não conhece.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const T=require("../app/core/english-tutor.js");require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const store=require("../app/core/english-store.js"),{merge,pack,open}=require("../app/core/english-merge.js"),study=require("../app/core/study-days.js");
const DAY=864e5,copy=x=>JSON.parse(JSON.stringify(x));let seed=11;const rnd=n=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)%n;};
/* os nomes que a função 032, a do servidor, aceita: lidos dela mesma */
const sql=fs.readFileSync(path.join(__dirname,"../online/supabase/optional/032_english_progress.sql"),"utf8"),NAMES=/progress - array\[([^\]]+)\]/.exec(sql)[1].match(/'(\w+)'/g).map(x=>x.slice(1,-1));
assert(NAMES.includes("M")&&!NAMES.includes("estudo"));
const accepts=p=>{const extra=Object.keys(p).filter(k=>!NAMES.includes(k));assert.deepEqual(extra,[],"o servidor recusaria");assert.equal(p.v,2);return p;};
/* a mesma comparação do app (sameSync): a ordem dos nomes não conta */
const tidy=v=>Array.isArray(v)?v.map(tidy):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,tidy(v[k])])):v,same=(x,y)=>Boolean(x&&y)&&JSON.stringify(tidy({...x,unit:0}))===JSON.stringify(tidy({...y,unit:0}));
/* conta: uma cópia com revisão, como o servidor. aparelho: o que está nele e a revisão que ele já juntou */
const account=()=>({rev:0,progress:null}),device=(name,skew=0)=>({name,skew,rev:0,D:store.clean({...store.blank(),began:true})});
let clock=Date.UTC(2026,11,26,12);const at=d=>clock+d.skew;
function answer(d,id,ok=true){
  clock+=6e4+rnd(6e5);const t=at(d),M=d.D.M;store.now=()=>t;store.data=d.D;
  M.done[id]={ok,ts:t,times:(M.done[id]?.times||0)+1};M.log.unshift({id,ok,resp:"a",right:"b",p:["s3"],ts:t});M.n++;
  if(ok)T.praise(M,"s3",t);else{T.lapse(M,"s3",{id,resp:"a",right:"b"},t);T.owe(M,id,t);}store.grade("w"+id,ok);
}
/* fall: em que ponto a internet cai. "write": a conta gravou e a resposta não chegou */
function sync(d,c,fall=""){
  for(let i=0;i<4;i++){
    const own=pack(d.D);if(d.rev===c.rev&&same(own,c.progress))return;
    if(d.rev===c.rev){accepts(own);if(fall==="send")return;c.rev++;c.progress=copy(own);if(fall==="write")return;d.rev=c.rev;return;}
    if(fall==="read")return;
    const next=merge(copy(d.D),copy(c.progress),at(d),clock);next.visto=at(d);if(fall==="join")return;
    d.D=store.clean(copy(next));d.rev=c.rev;if(fall==="kept")return;
  }
  assert.fail("nunca acaba");
}
const done=d=>Object.keys(d.D.M.done).sort(),even=(a,b,what)=>{const x=pack(a.D),y=pack(b.D);x.unit=y.unit=null;assert.deepEqual(x,y,what);};

/* 1. duzentas histórias ao acaso: dois aparelhos, quedas em qualquer ponto, e no fim os dois têm tudo o que foi respondido */
for(let story=0;story<200;story++){
  const c=account(),a=device("a",story%4===1?-900*DAY:0),b=device("b",story%4===2?40*DAY:story%4===3?-3*DAY:0),made=new Set();
  for(let i=0;i<60;i++){
    const d=rnd(2)?a:b,id="c"+(1+rnd(5))+".A"+rnd(90);
    if(rnd(4)){answer(d,id,rnd(4)>0);made.add(id);}else sync(d,c,["","","send","write","read","join","kept"][rnd(7)]);
  }
  sync(a,c);sync(b,c);sync(a,c);sync(b,c);
  assert.deepEqual(done(a),[...made].sort(),"história "+story);even(a,b,"história "+story);
  for(const id of made)assert(a.D.cards["w"+id],"cartão");
  const quiet=c.rev,was=copy(c.progress);sync(a,c);sync(b,c);sync(a,c);if(c.rev!==quiet)for(const k of Object.keys(c.progress))if(JSON.stringify(tidy(was[k]))!==JSON.stringify(tidy(c.progress[k])))assert.deepEqual(tidy(c.progress[k]),tidy(was[k]),"história "+story+": sem nada novo, alguém gravou "+k);
  assert(Object.values(a.D.M.done).every(x=>x.ts<=clock+DAY),"hora adiantada fica");
}
/* 2. a mesma frase, sem internet nos dois: vale a resposta mais nova, e a contagem não soma duas vezes */
{const c=account(),a=device("a"),b=device("b");answer(a,"1.A1");sync(a,c);sync(b,c);answer(a,"1.A1",false);answer(b,"1.A1",true);
 for(let i=0;i<5;i++){sync(a,c);sync(b,c);}
 assert.equal(a.D.M.done["1.A1"].ok,true);assert.equal(a.D.M.done["1.A1"].times,2);even(a,b,"mesma frase");}
/* 3. séries, músicas e ligação chegam ao outro, sem o que foi dito, e o servidor aceita */
{const c=account(),a=device("a"),b=device("b");a.D.estudo={friends:{seen:1,done:{0:{ok:3},2:{ok:1}}}};a.D.calls={u:["c5"],rever:[{ts:1,meu:"i has a secret"}]};
 b.D.estudo={friends:{seen:1,done:{2:{ok:4}}},africa:{seen:1,done:{0:{ok:2}}}};
 sync(a,c);assert(!JSON.stringify(c.progress).includes("secret"),"a fala foi para a conta");sync(b,c);sync(a,c);
 assert.deepEqual(a.D.estudo,b.D.estudo);assert.deepEqual([a.D.estudo.friends.done[0].ok,a.D.estudo.friends.done[2].ok,a.D.estudo.africa.done[0].ok],[3,4,2]);
 assert.deepEqual(b.D.calls.u,["c5"]);assert.equal(a.D.calls.rever.length,1);assert.equal(b.D.calls.rever.length,0);}
/* 4. recomeçar em um: o outro não traz de volta, e o que ele fez depois fica */
for(const skew of [0,-30*DAY,-2*36e5]){
 const c=account(),a=device("a"),b=device("b",skew);for(let i=0;i<30;i++)answer(rnd(2)?a:b,"1.A"+i);sync(a,c);sync(b,c);sync(a,c);assert.equal(done(b).length,30);
 const n=a.D.M.vida?.n||0;clock+=36e5;a.D=store.clean({...store.blank()});a.D.M.vida={n:n+1,at:at(a)};answer(a,"1.B1");
 answer(b,"1.C1");sync(b,c);sync(a,c);sync(b,c);sync(a,c);sync(b,c);
 even(a,b,"recomeço");
 for(const id of ["1.B1","1.C1"])assert(done(a).includes(id),"lição nova sumiu, relógio "+skew);
 /* só com o relógio poucas horas atrasado não dá para saber de quem é a frase: na dúvida ela fica */
 if(skew===0||skew<-DAY)assert.deepEqual(done(a),["1.B1","1.C1"],"recomeço, relógio "+skew);else assert(done(a).length<15,"voltou quase tudo");
 answer(b,"1.A3");sync(b,c);sync(a,c);assert(["1.A3","1.B1","1.C1"].every(id=>done(a).includes(id)),"depois do recomeço, tudo volta a valer");}
/* 5. a 1.3.0 no outro aparelho: guarda o que não conhece e devolve; o que ela faz chega; e nada do 1.3.1 se perde */
{const dir=path.join(__dirname,"fixtures/english-merge-1.3.0.js");
 const c=account(),a=device("a"),v130=require(dir);
 a.D.estudo={friends:{seen:1,done:{0:{ok:3}}}};answer(a,"1.A1");sync(a,c);
 let was=store.clean({...store.blank(),began:true});const o={D:was,skew:0};answer(o,"1.A2");
 was=v130.merge(copy(o.D),copy(c.progress),clock);c.progress=accepts(copy(v130.pack(was)));c.rev++;
 sync(a,c);assert.deepEqual(done(a),["1.A1","1.A2"]);assert.equal(a.D.estudo.friends.done[0].ok,3);
 assert.equal(open(c.progress).estudo.friends.done[0].ok,3,"a 1.3.0 jogou fora as séries");
 const up=device("novo");up.D=store.clean(copy(was));sync(up,c);assert.equal(up.D.estudo.friends.done[0].ok,3,"o aparelho atualizado não achou as séries");}
/* 6. dias: união, hora errada e a mesma lição duas vezes */
{let a=null,b=null;const m=clock;for(let i=0;i<200;i++){const t=m-rnd(300)*DAY;if(rnd(2))a=study.add(a,"english",t,-12);else b=study.add(b,"chess",t,-12);}
 b=study.add(b,"english",m+400*DAY,-12);const x=study.join(a,b),y=study.join(b,a);assert.deepEqual(x,y);assert.deepEqual(study.join(x,a),x);
 for(const d of [...Object.keys(a.days),...Object.keys(b.days)])assert(x.days[d],"dia sumiu");assert(study.read(x,m,-12).best<=300);}
console.log("ok sincronização do curso: 200 histórias com quedas, hora errada, recomeço, 1.3.0 no meio, séries, ligação e dias");
