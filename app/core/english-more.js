/* SPDX-License-Identifier: AGPL-3.0-only */
/* Palavras mais usadas: conjuntos de 25, abertos a qualquer momento, fora das unidades e da trilha.
   Só guarda a lista e desenha as duas telas; cartão, frase, revisão e correção são os do curso (english-app.js).
   A palavra leva o conjunto no nome ("m1:include"), e a frase dela também ("m1.S1"). */
(function(root){
"use strict";
const SETS=root.EnglishMoreSets||[],ready={},num=id=>+id.slice(1);
/* palavra | português | pedaço | formas | nota da palavra | outros sentidos, com ; | frase em português | dica | respostas aceitas */
function add(id,text){
  if(ready[id])return ready[id];
  const words=[],S=[];
  text.trim().split("\n").forEach((line,i)=>{
    const [w,pt,col,forms,care,alt,say,nota,...en]=line.split("|"),wid=id+":"+w,all=en.join("|");
    const s={id:`${id}.S${i+1}`,unit:id,serie:"M",n:i+1,pt:say,nota,en:all,model:root.EnglishPoints.first(all),w:[wid]};
    S.push(s);words.push({id:wid,unit:id,en:w.replace(/-/g," "),pt,col,care,alt:alt.split(";").map(x=>x.trim()).filter(Boolean),syn:[],re:new RegExp(`\\b(?:${forms.replace(/\//g,"|")})\\b`,"i"),s});
  });
  return ready[id]={id,words,S};
}
const setOf=wid=>/^m\d+(?=:)/.exec(wid||"")?.[0]||"",has=id=>/^m\d+$/.test(id||"")&&num(id)>=1&&num(id)<=SETS.length;
const from=id=>SETS.slice(0,num(id)-1).reduce((n,[x])=>n+x,1),range=id=>`${from(id)} a ${from(id)+SETS[num(id)-1][0]-1}`,tema=id=>SETS[num(id)-1]?.[2]||"",unit=id=>SETS[num(id)-1]?.[3]||"",name=id=>has(id)?tema(id)||"Palavras "+range(id):"";
const list=()=>Object.values(ready),TITLE="Palavras mais usadas",total=SETS.reduce((n,[x])=>n+x,0);
root.EnglishMore={add,setOf,has,name,loaded:id=>Boolean(ready[id]),file:id=>`english-more-${num(id)}.js`,art:id=>SETS[num(id)-1]?.[4]?`english-more-art-${num(id)}.js`:"",words:()=>list().flatMap(m=>m.words),sentences:()=>list().flatMap(m=>m.S),attach(h){
  const {ic,go,wide,top}=h,ids=SETS.map((_,i)=>"m"+(i+1)).sort((a,b)=>!tema(a)-!tema(b)),linked=ids.filter(unit),V=()=>h.view()?.k==="mais"?h.view():null;
  /* quanto já fez, contando também o conjunto que não está aberto */
  function count(){
    const c={};for(const [id,o] of Object.entries(h.D().cards)){const m=setOf(id);if(m&&o.lv>0)(c[m]=c[m]||{w:0,s:0}).w++;}
    for(const id of Object.keys(h.D().M.done)){const m=/^(m\d+)\.S/.exec(id)?.[1];if(m)(c[m]=c[m]||{w:0,s:0}).s++;}
    return id=>{const o=c[id]||{w:0,s:0},n=SETS[num(id)-1][0];return {...o,n,v:Math.min(1,(o.w+o.s)/(2*n))};};
  }
  const card=()=>{if(!SETS.length)return "";const at=count(),seen=ids.reduce((n,id)=>n+at(id).w,0);
    return `<section class="en-list-sec"><button class="en-pick" data-a="mais"><span class="en-startic">${ic("page")}</span><span><b>${TITLE}</b><span class="en-sm">${seen?`Você já viu ${seen} de ${total}.`:`${total.toLocaleString("pt-BR")} palavras que ainda não apareceram no curso, como banana e escova de dentes.`}</span></span>${ic("go")}</button></section>`;};
  function all(){
    const at=count(),now=ids.find(id=>at(id).v>0&&at(id).v<1)||ids.find(id=>at(id).v<1)||ids[0];
    return [`${top("Das que ainda não apareceram no curso",TITLE)}<ol class="en-path">${ids.map(id=>{const o=at(id);return `<li><button class="en-step ${o.v>=1?"en-done":id===now?"en-now":""}" data-a="maisum" data-u="${id}">${h.ring(o.v,o.v>=1?ic("check"):tema(id)?ic("cards"):num(id))}${tema(id)?`<b>${tema(id)}</b>`:`<b lang="en">${h.esc(SETS[num(id)-1][1])}…</b>`}<span class="en-sm">${o.v>=1?"pronto":o.w?`${o.w} de ${o.n}`:tema(id)?`${o.n} palavras`:""}</span>${ic("go")}</button></li>`;}).join("")}</ol>`,
      go("maisum",ids.some(id=>at(id).v)?tema(now)?`Continuar em ${tema(now)}`:`Continuar no conjunto ${num(now)}`:"Começar",`data-u="${now}"`),"",ids.reduce((n,id)=>n+at(id).v,0)/ids.length];
  }
  function one(){
    const m=ready[V().n],o=count()(m.id),due=h.due(m.words.map(w=>w.id)).length;
    const say=!o.w?"":o.w<o.n?`Você já viu ${o.w} de ${o.n}. `:`As ${o.n} já foram vistas. `,write=(main)=>main?go("maisfrases",o.s<o.n?"Escrever as frases":"Escrever de novo"):wide("maisfrases",`Escrever as frases: ${o.s}&nbsp;de&nbsp;${o.n}`,"pen");
    return [`${top(tema(m.id)?"Palavras do dia a dia":"Conjunto "+num(m.id),name(m.id))}<p class="en-mut">${say}Toque em uma palavra para ver o cartão.</p>${o.w<o.n||due?write():""}<div class="en-grid en-names">${m.words.map(w=>h.tile(w.id)).join("")}</div>`,
      o.w<o.n?go("maisnovas","Aprender palavras novas"):due?go("maisrever","Rever os cartões deste conjunto"):write(1),"",o.v];
  }
  const open=(n,from)=>{h.setView({k:"mais",n,...(from?{from}:{})});},mine=()=>ready[V().n],begin=(title,items,set)=>h.begin(title,items,set,V().from);
  /* conjuntos que pertencem a uma unidade: o desta, e o primeiro ainda por ver entre os das unidades até aqui */
  const seenIn=id=>Object.entries(h.D().cards).filter(([w,o])=>setOf(w)===id&&o.lv>0).length,about=id=>({id,name:name(id),seen:seenIn(id),n:SETS[num(id)-1][0]});
  const inUnit=u=>linked.filter(id=>unit(id)===u).map(about),due=units=>linked.filter(id=>units.includes(unit(id))).sort((a,b)=>units.indexOf(unit(a))-units.indexOf(unit(b))).map(about).find(x=>x.seen<x.n)||null;
  /* os nomes dos cartões de um conjunto que ainda não foi aberto não são conhecidos: quem chama abre o conjunto antes */
  const fresh=id=>(ready[id]?.words||[]).map(w=>w.id).filter(id=>!h.lv(id));
  const todo=()=>{const at=count(),id=ids.find(id=>at(id).v>0&&at(id).v<1)||ids.find(id=>at(id).v<1);return id?{id,name:name(id),seen:at(id).w,n:at(id).n}:null;};
  return {total:SETS.reduce((n,s)=>n+s[0],0),card,todo,inUnit,due,fresh,screen:()=>V().n?one():all(),key:()=>V().n||"",exit:()=>{if(!V()?.n)return false;h.setView(V().from?null:{k:"mais"});return true;},act:{
    mais:()=>h.setView({k:"mais"}),maisum:b=>h.load(b.dataset.u).then(()=>open(b.dataset.u)),maisunidade:b=>h.load(b.dataset.s).then(()=>open(b.dataset.s,"unidade")),
    maisnovas:()=>{const m=mine(),l=m.words.map(w=>w.id),old=h.due(l).slice(0,3);begin(name(m.id),[...l.filter(id=>!h.lv(id)).slice(0,5),...old].map(id=>({k:"card",id})),m.id);},
    maisrever:()=>{const m=mine();begin(name(m.id),h.due(m.words.map(w=>w.id)).slice(0,8).map(id=>({k:"card",id})),m.id);},
    maisfrases:()=>{const m=mine(),D=h.D(),left=m.S.filter(s=>!D.M.done[s.id]),l=left.length?left:[...m.S].sort((a,b)=>D.M.done[a.id].ts-D.M.done[b.id].ts);begin(name(m.id),l.slice(0,D.size).map(s=>({k:"new",id:s.id})),m.id);}
  }};
}};
if(typeof module!=="undefined")module.exports=root.EnglishMore;
})(typeof window!=="undefined"?window:globalThis);
