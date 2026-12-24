/* SPDX-License-Identifier: AGPL-3.0-only */
/* Procurar palavra nos cartões, em inglês ou português, com ou sem acento. Quem procura enquanto se escreve é
   a mesma peça da procura de jogador (player-find.js); aqui ficam só o que comparar e como mostrar. */
(function(root){
"use strict";
const fold=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/\s+/g," ").trim();
/* de 5, igual ao que foi escrito, até 1, no meio de um sentido; 0 não serve */
const near=(t,q)=>t===q?5:t.startsWith(q)?4:t.split(/[^\p{L}\d']+/u).some(w=>w===q)?3:t.split(/[^\p{L}\d']+/u).some(w=>w.startsWith(q))?2:q.length>3&&t.includes(q)?1:0;
function search(list,text,max=8){
  const q=fold(text).replace(/^(to|a|an|the) (?=\S)/,"");if(q.length<2)return [];
  return list.map((x,i)=>[Math.max(...x.t.map((t,k)=>near(t,q)*2-(k?1:0))),i,x]).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,max).map(a=>a[2]);
}
/* índice: "id=português;outros sentidos", um por linha */
const entry=(id,pt,more="")=>({id,en:id.replace(/^(m\d+|x):/,"").replace(/-/g," "),pt,t:[id.replace(/^(m\d+|x):/,"").replace(/-/g," "),...`${pt},${more}`.replace(/\([^)]*\)/g,"").split(/[,;]/)].map(fold).filter(Boolean)});
const read=text=>text.trim().split("\n").map(l=>{const [id,pt]=l.split("="),[main,...more]=pt.split("#");return entry(id,main,more.join(","));});
root.EnglishFind={search,read,entry,fold,attach(h){
  let text="",list=null;
  const box=()=>`<div class="en-find"><label for="enFind">Procurar palavra</label><input class="en-input" id="enFind" type="search" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Em inglês ou português" value="${h.esc(text)}"><div class="en-found"></div><p class="en-sm" id="enFindNote" role="status"></p></div>`;
  const all=()=>h.script("english-find-index.js").then(()=>(list=list||read(root.EnglishFindIndex)).concat(Object.entries(h.D().extra).map(([id,x])=>entry(id,x.pt))));
  function after(){
    const input=document.getElementById("enFind");if(!input||input.dataset.ready)return;input.dataset.ready="1";
    const run=root.playerFind({input,list:input.parentElement.querySelector(".en-found"),note:document.getElementById("enFindNote"),wait:120,
      words:{none:"Nenhuma palavra encontrada.",one:"1 palavra encontrada.",many:n=>`${n} palavras encontradas.`,fail:()=>"A lista de palavras não abriu. Confira a internet e tente de novo."},
      check:v=>v.length<2?"Escreva mais uma letra.":"",search:v=>all().then(l=>search(l,v)),
      row:x=>{const b=document.createElement("button");b.className="en-foundrow";b.dataset.a="open";b.dataset.w=x.id;const en=document.createElement("b"),pt=document.createElement("span");en.lang="en";en.textContent=h.name(x.en);pt.className="en-sm";pt.textContent=x.pt;b.append(en,pt);return b;}});
    input.addEventListener("input",()=>{text=input.value;});if(text)run();
  }
  return {box,after};
}};
if(typeof module!=="undefined")module.exports=root.EnglishFind;
})(typeof window!=="undefined"?window:globalThis);
