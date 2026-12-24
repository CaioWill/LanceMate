/* SPDX-License-Identifier: AGPL-3.0-only */
/* Progresso do inglês neste aparelho e agenda dos cartões. Não toca em nenhuma chave do xadrez. */
(function(root){
"use strict";
const KEY="lcEnglish",DAY=864e5,STEPS=[1,3,7,14,30],SOON=6e5;
const blank=()=>({v:2,tab:"aprender",unit:"1",M:root.EnglishTutor.fresh(),steps:{},quiz:{},cards:{},mode:"escrever",cardMode:"digitar",filter:"todas",size:10,extra:{},modes:{},began:false,ses:null,short:{},ref:{},free:{},reports:[]});
let data=blank();
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x);
/* Um backup antigo ou estragado não pode travar o curso: o que não serve volta ao padrão. */
function clean(o){
  const b=blank(),d={...b,...o};if(o.began===undefined)d.began=true;   // quem já usava o curso não vê a tela da primeira vez
  for(const k of ["steps","quiz","cards","extra","modes","short","ref","free"])if(!obj(d[k]))d[k]={};
  if(!obj(d.M)||!obj(d.M.pts)||!obj(d.M.done))d.M=b.M;else d.M={...b.M,...d.M,v:d.M.v||1,log:Array.isArray(d.M.log)?d.M.log:[],back:obj(d.M.back)?d.M.back:{},days:obj(d.M.days)?d.M.days:{}};
  for(const [p,x] of Object.entries(d.M.pts))if(!obj(x)||!Array.isArray(x.ev)||!Array.isArray(x.days)||!Number.isFinite(x.due))delete d.M.pts[p];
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
  if(typeof d.unit!=="string")d.unit="1";
  if(!Array.isArray(d.reports))d.reports=[];                                 // relatos de problema (english-report.js)
  if(!obj(d.ses)||!Array.isArray(d.ses.items)||!d.ses.items.length||!Number.isInteger(d.ses.i)||d.ses.i<0||d.ses.i>d.ses.items.length-(d.ses.st==="end"?0:1)||!["ask","fb","end"].includes(d.ses.st)||!Array.isArray(d.ses.res)||!obj(d.ses.hit))d.ses=null;
  return d;
}
const store={
  DAY,STEPS,blank,clean,
  get data(){return data;},set data(v){data=v;},
  now:()=>Date.now(),
  load(){try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(obj(o)&&o.v===2)data=clean(o);}catch(e){}store.mend();return data;},
  /* a data do aparelho estava errada e foi acertada: as revisões voltam para perto de hoje */
  mend(){const n=root.EnglishMerge?.mend(data,store.now());if(n)store.save();return n;},
  save(){try{localStorage.setItem(KEY,JSON.stringify(data));return true;}catch(e){return false;}},
  /* lv 0 = nunca vista, 1 = reconhecer, 2 = lembrar, 3 = usar na frase, 4+ = manter */
  card:id=>data.cards[id]||{lv:0,due:0,n:0,err:0},
  grade(id,ok){
    const o=data.cards[id]=data.cards[id]||{lv:0,due:0,n:0,err:0},t=store.now(),early=o.lv>1&&o.due>t;
    o.n++;o.last=t;
    if(!ok){o.err++;o.lv=Math.max(1,o.lv-1);o.run=0;o.due=t+SOON;return o;}
    if(o.lv<2){o.lv++;o.due=t;return o;}        // conhecer e reconhecer são do mesmo dia
    if(!early){o.run=Math.min(STEPS.length,(o.run||0)+1);o.lv=Math.min(5,o.lv+1);o.due=t+STEPS[o.run-1]*DAY;}
    return o;
  },
  /* quase certa: não sobe nem desce, e volta ainda hoje */
  near(id){const o=data.cards[id];if(o){o.n++;o.last=store.now();o.due=o.last+SOON;}return o;},
  /* errou a palavra dentro de uma frase: o cartão dela volta amanhã, mesmo que estivesse longe */
  lapse(id){
    const t=store.now(),o=data.cards[id]=data.cards[id]||{lv:1,due:t+DAY,n:0,err:0};
    o.err++;o.run=0;o.lv=Math.max(1,Math.min(o.lv,2));o.due=Math.min(o.due,t+DAY);return o;
  },
  dueCards:ids=>ids.filter(id=>{const o=data.cards[id];return o&&o.lv>0&&o.due<=store.now();})
};
root.EnglishStore=store;
if(typeof module!=="undefined")module.exports=store;
})(typeof window!=="undefined"?window:globalThis);
