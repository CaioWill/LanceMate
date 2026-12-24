/* SPDX-License-Identifier: AGPL-3.0-only */
/* Tocar em uma palavra da frase e ver o que ela quer dizer ali. tap() marca a frase no HTML da tela; dress() transforma cada palavra em botão
   depois que a tela apareceu; open() abre a janela. O sentido vem do english-words.js, com o conteúdo de raw/english-senses.js e -more.js,
   que só carregam na primeira frase tocável. A janela fica por cima e não redesenha a tela: o que foi escrito e o som continuam. */
(function(root){
"use strict";
/* um texto de várias frases, com a tradução do mesmo tamanho: cada frase com a sua */
const cuts=t=>[...t.matchAll(/[^.!?]+(?:[.!?]+["”’]*\s*|$)/g)].map(m=>({t:m[0],i:m.index}));
function split(en,pt){const a=cuts(en),b=cuts(pt);return a.length>1&&a.length===b.length?a.map((x,k)=>({model:x.t,pt:b[k].t.trim(),i:x.i})):[{model:en,pt,i:0}];}
/* o que está escrito, sem o que só o leitor de tela ouve; a lacuna corta a frase, para a expressão de que ela faz parte não entregar a resposta */
function read(el){
  let text="";const nodes=[];
  (function walk(n){for(const c of n.childNodes){
    if(c.nodeType===3){nodes.push({n:c,i:text.length});text+=c.data;}
    else if(c.nodeType===1){if(c.matches(".en-gap,.en-blank"))text+=" ; ";else if(!c.matches(".en-sr"))walk(c);}
  }})(el);
  return {text,nodes};
}
root.EnglishLook={split,cuts,attach(c){
  const {esc,ic,md}=c;let W=null,job=null,list=[],from=null;
  const ready=()=>job=job||c.files().then(()=>{const S=root.EnglishSenses,X=root.EnglishSensesMore,G=root.EnglishGloss;W=root.EnglishWords.make({senses:S,words:w=>X.CARDS[w]||G[w]||c.pack(w)||""});}).catch(()=>{job=null;});
  const tap=(html,pt="")=>`<span class="en-tap" data-pt="${esc(pt)}">${html}</span>`;
  /* as palavras viram botão sem mudar o texto nem o lugar de nada. A expressão que está toda junta (gotten home) é um botão só */
  function wrap(el){
    const {text,nodes}=read(el),pick=[];
    for(const s of split(text,el.dataset.pt)){
      const tk=W.tokens(s.model);
      for(let n=0;n<tk.length;n++){
        const r=W.at(s,n);if(!r||!r.pt)continue;
        const together=r.at.length>1&&r.at[0]===n&&r.at.every((x,k)=>x===n+k),last=tk[together?r.at.at(-1):n];
        pick.push({s,r,n,a:s.i+tk[n].i,z:s.i+last.i+last.raw.length});if(together)n=r.at.at(-1);
      }
    }
    const spot=(i,end)=>{let k=nodes.length-1;while(k&&(end?nodes[k].i>=i:nodes[k].i>i))k--;return [nodes[k].n,i-nodes[k].i];};
    for(let k=pick.length-1;k>=0;k--){
      const p=pick[k],b=document.createElement("span"),g=document.createRange();
      g.setStart(...spot(p.a,false));g.setEnd(...spot(p.z,true));
      b.className="en-w en-t";b.setAttribute("role","button");b.setAttribute("aria-haspopup","dialog");b.tabIndex=k?-1:0;b.dataset.a="olhar";b.dataset.n=list.push(p)-1;
      b.append(g.extractContents());g.insertNode(b);p.b=b;
    }
    if(pick.length){el.setAttribute("role","group");el.dataset.ok="";}
  }
  function dress(){
    const l=document.querySelectorAll(".en-tap:not([data-ok])");if(!l.length)return;
    if(W){if(!document.querySelector(".en-t"))list=[];l.forEach(wrap);}else ready().then(()=>{if(W)dress();});
  }
  /* ---------- a janela ---------- */
  const box=()=>document.querySelector(".en-look");
  const same=(a,b)=>a.key===b.key;
  /* a frase de exemplo, com a palavra em destaque onde ela tem este sentido */
  function shown(s,key){
    const tk=W.tokens(s.model),on=new Set();tk.forEach((t,n)=>{const r=W.at(s,n);if(r?.key===key)r.at.forEach(i=>on.add(i));});
    let h="",at=0;tk.forEach((t,n)=>{if(!on.has(n))return;h+=esc(s.model.slice(at,t.i))+`<u>${esc(t.raw)}</u>`;at=t.i+t.raw.length;});
    return `<i lang="en">${h+esc(s.model.slice(at))}</i><span>${esc(s.pt)}</span>`;
  }
  const ids=key=>(root.EnglishSensesMore.EX[key]||"").split(" ").filter(Boolean);
  /* as frases moram nas unidades: a unidade abre agora, se ainda não estava */
  const phrases=(key,not,n)=>c.sentences(ids(key)).then(l=>l.filter(s=>s&&s.model!==not).slice(0,n));
  function cardOf(p,ex){
    const {r,s}=p;if(r.name||!r.base||c.small(r.base))return null;
    const id=c.card(r.base),pt=r.pt;if(id&&(!r.sure||(root.EnglishSensesMore.CARDS[r.base]||root.EnglishGloss[r.base]||"").includes(pt.split(",")[0])))return {id};
    /* a expressão separada (turn it down) precisa de uma frase em que esteja junta: é dela que o cartão tira a lacuna */
    const whole=x=>{const tk=W.tokens(x.model);for(let n=0;n<tk.length;n++){const q=W.at(x,n);if(q&&(r.sure?same(q,r):q.base===r.base)&&q.at.every((i,k)=>i===q.at[0]+k))return {form:x.model.slice(tk[q.at[0]].i,tk[q.at.at(-1)].i+tk[q.at.at(-1)].raw.length),s:[x.model.trim(),x.pt]};}};
    const good=[...(s.pt?[s]:[]),...ex].map(whole).find(Boolean);
    return good?{id:"x:"+r.base,extra:{en:r.base,pt,...good}}:null;
  }
  const keep=(k,has)=>k?`<button class="en-btn en-wide" data-look="keep" ${has?"disabled":""}>${ic(has?"check":"cards")}${has?"Guardada nos seus cartões":"Guardar nos cartões"}</button>`:"";
  function open(b){
    const p=list[+b.dataset.n];if(!p||!W||box())return;const {r,s}=p;from=b;
    for(const q of list)if(q.s===s&&q.b.isConnected&&r.at.includes(q.n))q.b.classList.add("on");
    const many=!r.sure&&r.more.length>1,d=document.createElement("dialog"),word=r.at.length>1&&!r.at.every((x,k)=>x===r.at[0]+k)?r.base:r.en;
    d.className="en-look new";d.setAttribute("aria-labelledby","enLookT");
    d.innerHTML=`<div><div class="en-lookhead">${c.voice()?`<button class="en-round en-hear" data-a="say" data-x="${esc(word)}" aria-label="Ouvir">${ic("sound")}</button>`:"<span></span>"}<h2 id="enLookT" lang="en" tabindex="-1">${esc(word)}</h2><button class="en-round" data-look="close" aria-label="Fechar">${ic("x")}</button></div>
      <div class="en-sense">${r.sure||r.name?'<p class="en-sm">Nesta frase</p>':""}${many?"":`<p class="en-pt2">${esc(r.pt)}</p>`}${r.why?`<p>${md(r.why)}</p>`:""}${!r.sure&&!r.name&&s.pt?`<p class="en-sm">Nesta frase, a tradução diz isso de outro jeito.</p>`:""}</div><div class="en-exs"></div><div class="en-keep"></div></div>`;
    document.body.append(d);d.addEventListener("cancel",e=>{e.preventDefault();close();});
    d.addEventListener("click",e=>{const k=e.target===d?"close":e.target.closest("[data-look]")?.dataset.look;if(k==="close")close();else if(k==="keep"&&p.card){c.keep(p.card);const f=d.querySelector(".en-keep");f.innerHTML=keep(p.card,1);d.querySelector("h2").focus({preventScroll:true});}});
    d.showModal();d.querySelector("h2").focus({preventScroll:true});
    fill(d,p,many);
  }
  /* os outros sentidos, cada um com a sua frase; se a palavra só tem um, outras frases com ela */
  async function fill(d,p,many){
    const {r,s}=p,others=r.more.slice(0,6);let h="",ex=[];
    try{
      if(others.length){
        const l=await Promise.all(others.map(o=>phrases(o.key,s.model.trim(),1)));
        h=`<h3>${many?"Pode ser":"Também pode ser"}</h3>`+others.map((o,i)=>({o,x:l[i][0]})).sort((a,b)=>!a.x-!b.x).map(({o,x})=>`<div class="en-exm"><em>${esc(o.pt)}</em>${x?shown(x,o.key):""}</div>`).join("");
        if(p.r.at.length>1||r.sure)ex=await phrases(r.key,"",2);
      }else if(r.key){
        ex=await phrases(r.key,"",2);const l=ex.filter(x=>x.model!==s.model.trim()).slice(0,2);
        if(l.length)h=`<h3>${l.length>1?"Em outras frases":"Em outra frase"}</h3>`+l.map(x=>`<div class="en-exm">${shown(x,r.key)}</div>`).join("");
      }
    }catch(e){/* sem a unidade da frase, a janela fica só com o sentido */}
    if(!d.isConnected)return;
    p.card=cardOf(p,ex);d.querySelector(".en-exs").innerHTML=h;d.querySelector(".en-keep").innerHTML=keep(p.card,p.card&&c.has(p.card.id));
  }
  function close(){
    const d=box();document.querySelectorAll(".en-t.on").forEach(b=>b.classList.remove("on"));if(!d)return false;
    d.close();d.remove();from?.isConnected&&from.focus({preventScroll:true});from=null;return true;
  }
  /* o que a voz diz ao tocar */
  const word=b=>{const p=list[+b.dataset.n];return p?p.r.en:"";};
  return {tap,dress,open,close,word,on:()=>Boolean(box())};
}};
if(typeof module!=="undefined")module.exports=root.EnglishLook;
})(typeof window!=="undefined"?window:globalThis);
