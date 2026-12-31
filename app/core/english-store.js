/* SPDX-License-Identifier: AGPL-3.0-only */
/* Progresso do inglês neste aparelho e agenda dos cartões. Não toca em nenhuma chave do xadrez. */
(function(root){
"use strict";
const KEY="lcEnglish",BEFORE="lcEnglishBefore",DAY=864e5,WEEK=7*DAY,STEPS=[1,3,7,14,30,60,120,240],SOON=6e5;
const blank=()=>({v:2,tab:"aprender",unit:"1",M:root.EnglishTutor.fresh(),steps:{},quiz:{},cards:{},mode:"escrever",cardMode:"digitar",filter:"todas",size:10,extra:{},modes:{},began:false,ses:null,short:{},ref:{},free:{},reports:[]});
let data=blank(),last=null;
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x);
/* Um backup antigo ou estragado não pode travar o curso: o que não serve volta ao padrão. */
function clean(o){
  const b=blank(),d={...b,...o};if(o.began===undefined)d.began=true;   // quem já usava o curso não vê a tela da primeira vez
  for(const k of ["steps","quiz","cards","extra","modes","short","ref","free"])if(!obj(d[k]))d[k]={};
  if(!obj(d.M)||!obj(d.M.pts)||!obj(d.M.done))d.M=b.M;else d.M={...b.M,...d.M,v:d.M.v||1,log:Array.isArray(d.M.log)?d.M.log:[],back:obj(d.M.back)?d.M.back:{},days:obj(d.M.days)?d.M.days:{}};
  for(const [p,x] of Object.entries(d.M.pts))if(!obj(x)||!Array.isArray(x.ev)||!Array.isArray(x.days)||!Number.isFinite(x.due))delete d.M.pts[p];
  /* estes números entram na tela: o que não for número vira zero, e nunca texto de uma cópia alterada */
  const count=(x,keys)=>{for(const k of keys)if(x[k]!==undefined&&!Number.isFinite(x[k]))x[k]=0;};
  for(const x of Object.values(d.M.pts))count(x,["opp","err","dk","step","run","lesson"]);
  for(const k of ["book","serie","estudo"])if(d[k]!==undefined){if(!obj(d[k])){delete d[k];continue;}
    for(const [id,o] of Object.entries(d[k])){if(!obj(o)){delete d[k][id];continue;}if(o.done===undefined)continue;if(!obj(o.done)){delete o.done;continue;}
      for(const [i,x] of Object.entries(o.done))if(!obj(x))delete o.done[i];else count(x,["ok"]);}}
  for(const [id,x] of Object.entries(d.M.back))if(!obj(x)||!Number.isFinite(x.due)||!Number.isFinite(x.step))delete d.M.back[id];
  for(const [k,x] of Object.entries(d.M.days))if(!obj(x)||!Number.isFinite(x.n))delete d.M.days[k];else for(const c in x)if(!Number.isFinite(x[c]))x[c]=0;   // estes números vão para a tela da semana
  for(const [u,x] of Object.entries(d.short))if(!obj(x)||x.on&&!Array.isArray(x.ids))delete d.short[u];
  for(const [u,x] of Object.entries(d.free))if(typeof x!=="string"||x.length>900)delete d.free[u];
  /* os pontos largos de antes viram habilidades; se algo der errado na conta, fica como estava */
  if(d.M.v<2){const was=JSON.stringify(d.M);try{root.EnglishTutor.migrate(d.M);}catch(e){d.M=JSON.parse(was);}}
  for(const [id,x] of Object.entries(d.cards))if(!obj(x)||!Number.isFinite(x.lv)||!Number.isFinite(x.due))delete d.cards[id];
  for(const [id,x] of Object.entries(d.extra))if(!/^x:/.test(id)||!obj(x)||![x.en,x.pt,x.form,x.s?.[0],x.s?.[1]].every(t=>typeof t==="string"&&t))delete d.extra[id];
  if(!["aprender","cartoes","tutor"].includes(d.tab))d.tab="aprender";
  if(!["escrever","montar","ouvir"].includes(d.mode))d.mode="escrever";
  if(!["digitar","virar"].includes(d.cardMode))d.cardMode="digitar";
  if(!["hoje","novas","todas"].includes(d.filter))d.filter="todas";
  if(![5,10,20].includes(d.size))d.size=10;if(d.slow!==2)delete d.slow;for(const k of ["fx","ler"])if(d[k]!==0)delete d[k];   // som do curso: 0 é desligado
  if(!Number.isFinite(d.quiet))delete d.quiet;                               // "Não posso ouvir agora", até quando
  if(!Number.isInteger(d.plan?.n)||d.plan.n<1||d.plan.n>20||!Number.isSafeInteger(d.plan.ts))delete d.plan;
  if(!obj(d.watch))delete d.watch;                                           // onde parou em uma série ou música (english-study.js)
  if(typeof d.unit!=="string")d.unit="1";
  if(!Array.isArray(d.reports))d.reports=[];                                 // relatos de problema (english-report.js)
  if(!obj(d.ses)||!Array.isArray(d.ses.items)||!d.ses.items.length||!Number.isInteger(d.ses.i)||d.ses.i<0||d.ses.i>d.ses.items.length-(d.ses.st==="end"?0:1)||!["ask","fb","end"].includes(d.ses.st)||!Array.isArray(d.ses.res)||!obj(d.ses.hit))d.ses=null;
  return d;
}
/* Dentro do app, quem guarda é ele (big-saved.js): o progresso de anos não cabe no localStorage. */
const app=()=>{try{return root.parent?.bigSaved??null;}catch(e){return null;}};
const text=key=>app()?app().get(key):localStorage.getItem(key);
function put(values){
  if(app())return app().set(values);
  try{for(const [key,value] of Object.entries(values))if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);return true;}catch(e){return false;}
}
const store={
  DAY,STEPS,blank,clean,
  get data(){return data;},set data(v){data=v;},
  now:()=>Date.now(),
  load(){try{const o=JSON.parse(text(KEY)||"null");if(obj(o)&&o.v===2)data=clean(o);}catch(e){}store.mend();return data;},
  /* a data do aparelho estava errada e foi acertada: as revisões voltam para perto de hoje */
  mend(){const n=root.EnglishMerge?.mend(data,store.now());if(n)store.save();return n;},
  save(){return put({[KEY]:JSON.stringify(data)});},
  /* Recomeçar do zero tem volta: o que havia fica guardado neste aparelho por uma semana. O número do recomeço (vida) viaja, porque sem ele o
     outro aparelho traria tudo de volta; e desfazer é outro número, com hora zero, para ninguém perder o que fez antes nem depois. */
  restart(){
    const at=store.now(),n=(data.M.vida?.n||0)+1,before=data;
    // Sem lugar para guardar a volta, nada se apaga: a tela promete 7 dias para desfazer.
    // Os dois juntos: ou a volta e o curso vazio ficam guardados, ou nenhum.
    const next=blank(),back=text(BEFORE);next.M.vida={n,at};
    if(app()&&!app().safe()){store.save();return false;}
    if(!put({[BEFORE]:JSON.stringify({at,data:before}),[KEY]:JSON.stringify(next)})){store.save();return false;}
    last={data:before,back};data=next;return true;
  },
  /* O banco só responde um instante depois. Se não guardou, tudo volta a ser como era. */
  kept:()=>app()?app().settled():Promise.resolve(true),
  unrestart(){if(!last)return;data=last.data;put({[KEY]:JSON.stringify(data),[BEFORE]:last.back});last=null;},
  before(){try{const o=JSON.parse(text(BEFORE)||"null"),age=store.now()-o?.at;if(obj(o)&&obj(o.data)&&o.data.v===2&&age>=0&&age<WEEK)return o;if(o)put({[BEFORE]:null});}catch(e){}return null;},
  undo(){
    const o=store.before();if(!o)return false;
    const was=data,old=clean(o.data);old.M.vida={n:(was.M.vida?.n||0)+1,at:0};
    data=clean(root.EnglishMerge.merge(old,was));
    if(!put({[KEY]:JSON.stringify(data),[BEFORE]:null})){data=was;return false;}
    return true;
  },
  /* lv 0 = nunca vista, 1 = reconhecer, 2 = lembrar, 3 = usar na frase, 4+ = manter */
  card:id=>data.cards[id]||{lv:0,due:0,n:0,err:0},
  grade(id,ok){
    const o=data.cards[id]=data.cards[id]||{lv:0,due:0,n:0,err:0},t=store.now(),early=o.lv>1&&o.due>t;
    o.n++;o.last=t;delete o.off;
    if(!ok){o.err++;o.lv=Math.max(1,o.lv-1);o.run=0;o.due=t+SOON;return o;}
    if(!o.lv)root.EnglishPlan?.introduced(data,id,t);
    if(o.lv<2){o.lv++;o.due=t;return o;}        // conhecer e reconhecer são do mesmo dia
    if(!early){o.run=Math.min(STEPS.length,(o.run||0)+1);o.lv=Math.min(STEPS.length+2,o.lv+1);o.due=t+STEPS[o.run-1]*DAY;}
    return o;
  },
  /* quase certa: não sobe nem desce, e volta ainda hoje */
  near(id){const o=data.cards[id];if(o){o.n++;o.last=store.now();o.due=o.last+SOON;}return o;},
  /* errou a palavra dentro de uma frase: o cartão dela volta amanhã, mesmo que estivesse longe */
  lapse(id){
    const t=store.now(),o=data.cards[id]=data.cards[id]||{lv:1,due:t+DAY,n:0,err:0};
    delete o.off;o.err++;o.run=0;o.lv=Math.max(1,Math.min(o.lv,2));o.due=Math.min(o.due,t+DAY);return o;
  },
  /* tirar dos cartões: o lugar fica marcado, ou o outro aparelho traria de volta. Devolve o que havia, para quem se arrepender. */
  drop(id){const was=data.cards[id],t=store.now();data.cards[id]={lv:0,due:0,n:0,err:0,last:t,off:t};return was;},
  undrop(id,was){data.cards[id]={...was,last:Math.max(store.now(),(data.cards[id]?.off||0)+1)};},
  dueCards:ids=>ids.filter(id=>{const o=data.cards[id];return o&&o.lv>0&&o.due<=store.now();})
};
root.EnglishStore=store;
if(typeof module!=="undefined")module.exports=store;
})(typeof window!=="undefined"?window:globalThis);
