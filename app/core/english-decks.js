/* SPDX-License-Identifier: AGPL-3.0-only */
/* Baralhos por assunto: as palavras das unidades, juntas pelo tema, para estudar fora de ordem.
   Só guarda a escolha e desenha as duas telas; cartão, revisão e correção são os do curso (english-app.js). */
(function(root){
"use strict";
const NEW=5,OLD=3;
root.EnglishDecks={
  /* a sessão: até 3 que venceram e 5 que a pessoa ainda não viu, na ordem do curso, que vai do fácil ao difícil */
  pick:(words,lv,due)=>[...words.filter(id=>!lv(id)).slice(0,NEW),...due(words).slice(0,OLD)],
  attach(h){
    const {ic,esc,go,top}=h,LIST=root.EnglishSubjects.map(s=>({...s,w:h.sort(s.w)})),V=()=>h.view()?.k==="assunto"?h.view():null,by=id=>LIST.find(s=>s.id===id);
    const seen=s=>s.w.filter(id=>h.lv(id)).length;
    const card=()=>`<section class="en-list-sec"><button class="en-pick" data-a="assuntos"><span class="en-startic">${ic("cards")}</span><span><b>Por assunto</b><span class="en-sm">Comida, casa, viagem, trabalho e mais ${LIST.length-4}.</span></span>${ic("go")}</button></section>`;
    const all=()=>[`${top("Palavras do curso, juntas pelo tema","Por assunto")}<ol class="en-path">${LIST.map(s=>{const n=seen(s),v=n/s.w.length;return `<li><button class="en-step ${v>=1?"en-done":""}" data-a="assunto" data-u="${s.id}">${h.ring(v,ic(v>=1?"check":"cards"))}<b>${esc(s.t)}</b><span class="en-sm">${n?`${n} de ${s.w.length}`:`${s.w.length} palavras`}</span>${ic("go")}</button></li>`;}).join("")}</ol>`,"","",LIST.reduce((n,s)=>n+seen(s)/s.w.length,0)/LIST.length];
    function one(){
      const s=by(V().n),n=seen(s),due=h.due(s.w).length,met=s.w.filter(id=>h.lv(id));
      return [`${top(n?`Você já viu ${n} de ${s.w.length}`:`${s.w.length} palavras`,esc(s.t))}${met.length?`<p class="en-mut">Toque em uma palavra para ver o cartão.</p><div class="en-grid en-names">${met.map(h.tile).join("")}</div>`:'<p class="en-mut">Comece por cinco. Elas entram nos seus cartões e voltam no dia certo.</p>'}`,
        n<s.w.length?go("assuntonovas",n?"Aprender mais 5":"Aprender as 5 primeiras"):due?go("assuntonovas","Rever as que venceram"):"","",n/s.w.length];
    }
    const open=n=>h.setView({k:"assunto",n});
    return {card,has:id=>Boolean(by(id)),name:id=>by(id)?.t||"",screen:()=>V().n?one():all(),key:()=>V().n||"",exit(){if(!V()?.n)return false;h.setView({k:"assunto"});return true;},act:{
      assuntos:()=>open(),
      /* as já vistas aparecem com desenho: só as unidades delas são lidas */
      assunto:b=>h.load(by(b.dataset.u).w.filter(id=>h.lv(id))).then(()=>open(b.dataset.u)),
      assuntonovas:()=>{const s=by(V().n),l=root.EnglishDecks.pick(s.w,h.lv,h.due);return h.load(l).then(()=>h.begin(s.t,l.map(id=>({k:"card",id})),"a:"+s.id));}
    }};
  }};
if(typeof module!=="undefined")module.exports=root.EnglishDecks;
})(typeof window!=="undefined"?window:globalThis);
