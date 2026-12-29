/* SPDX-License-Identifier: AGPL-3.0-only */
/* Livros do inglês: lista de capítulos, leitura com significado ao toque, perguntas e o lugar onde parou.
   Não mexe em erro, nota nem revisão. Palavra só vai para os cartões pelo botão. */
(function(root){
"use strict";
const C=root.BookCore;
/* o texto e os desenhos só são carregados quando o livro abre */
const LIST=[{id:"b1",art:"bus1",title:"The Midnight Bus",n:8,after:"c8",files:["english-book-1.js","english-book-art-1.js"]},
  {id:"b2",art:"ovo1",title:"Who Took the Egg?",n:10,after:"12",files:["english-book-2.js","english-book-art-2.js"]},
  {id:"b3",art:"lugar1",title:"The Empty Seat",n:12,after:"22",files:["english-book-3.js","english-book-art-3.js"]}];
root.EnglishBook={LIST,attach(h){
  const {ic,esc,md,go,wide,top}=h,book=()=>root.EnglishBooks?.[meta.id];
  let timer=0,meta=LIST[0];
  /* D.book.b1, .b2, .b3: c = capítulo aberto, p = parágrafo onde parou, done = capítulos com as perguntas feitas, q = perguntas pela metade */
  function mine(m=meta){
    const D=h.D(),all=D.book&&typeof D.book==="object"&&!Array.isArray(D.book)?D.book:(D.book={}),o=all[m.id]&&typeof all[m.id]==="object"&&!Array.isArray(all[m.id])?all[m.id]:(all[m.id]={});
    if(!(Number.isInteger(o.c)&&o.c>=0&&o.c<m.n))o.c=0;
    if(!(Number.isInteger(o.p)&&o.p>=0))o.p=0;
    if(!o.done||typeof o.done!=="object"||Array.isArray(o.done))o.done={};
    if(!o.q||o.q.c!==o.c||!Number.isInteger(o.q.i)||o.q.i<0||!Array.isArray(o.q.ok))o.q=null;
    return o;
  }
  const finished=o=>Object.keys(o.done).length,begun=o=>Boolean(o.seen);
  const chap=i=>C.chapter(book(),i),listen=t=>h.voice()?`<button class="en-round livro-ouvir" data-a="say" data-x="${esc(t)}" aria-label="Ouvir este parágrafo">${ic("ear")}</button>`:"";
  /* convite em Aprender: um botão por livro */
  const unit=id=>id[0]==="c"?+id.slice(1):+id+12;
  function card(){
    return `<section class="en-list-sec livro-entrada"><h2>Livros</h2><div class="en-covers">${LIST.map((m,i)=>{
      const o=mine(m),soon=!begun(o)&&h.before(m.after);
      return `<button data-a="livro" data-i="${i}">${h.cover(m.art)}<b lang="en">${esc(m.title)}</b><span class="en-sm">${finished(o)>=m.n?"Você leu o livro todo":begun(o)?`No capítulo ${o.c+1} de ${m.n}`:`${m.n} capítulos${soon?`<br>Depois da unidade ${unit(m.after)}`:""}`}</span></button>`;}).join("")}</div></section>`;
  }
  function list(){
    const b=book(),o=mine(),all=finished(o)>=meta.n;
    return [`<div class="en-card">${h.art(b.art,"")}</div><div class="en-cx"><p class="en-sm">Livro em inglês fácil</p><h1 lang="en">${esc(b.title)}</h1><p class="en-mut">${esc(b.about)}</p></div>
    <ol class="en-path">${b.chapters.map((c,i)=>{const d=o.done[i],now=!all&&i===o.c;return `<li><button class="en-step ${d?"en-done":now?"en-now":""}" data-a="livrocap" data-i="${i}"><span class="en-ring" style="--v:${d?100:0}%"><span>${d?ic("check"):i+1}</span></span><b lang="en">${esc(c.title)}</b><span class="en-sm">${d?`${d.ok} de ${c.ask.length}`:now&&begun(o)?"lendo":""}</span>${ic("go")}</button></li>`;}).join("")}</ol>`,
    go("livrocap",all?"Ler de novo":begun(o)?`Continuar no capítulo ${o.c+1}`:"Começar a ler",`data-i="${all?0:o.c}"`),"",finished(o)/meta.n];
  }
  function read(v){
    const b=book(),o=mine(),c=chap(o.c),pick=v.pick;let n=-1;
    const news=b.news[o.c],isNew=w=>news.some(([x])=>C.low(x)===w.en);
    const body=c.pars.map((par,k)=>`<div class="livro-par" data-p="${k}"><p>${par.map((s,j)=>{n++;const i=n;let m=-1;return `${j?s.br?"<br>":" ":""}<span class="${pick?.[0]===i?"en-sent":""}">${s.w.map(w=>{if(w.x!==undefined)return esc(w.x);m++;return `<span class="en-w ${isNew(w)?"en-new":""} ${pick?.[0]===i&&pick[1]===m?"on":""}" role="button" tabindex="${i+m?-1:0}" data-a="livropal" data-s="${i}" data-k="${m}">${esc(w.w)}</span>`;}).join("")}</span>`;}).join("")}${listen(par.map(s=>s.en).join(" "))}</p></div>`).join("");
    let foot=v.back?go("livrovolta","Voltar à pergunta"):go("livroperg",o.q?.i?"Continuar as perguntas":"Ir para as perguntas");
    if(pick){
      const s=c.pars.flat()[pick[0]],w=s.w.filter(x=>x.w)[pick[1]],id=h.cardId(w.en),has=h.known(id),low=C.low(w.w);
      foot=h.gloss(esc(w.name?w.w:low),esc(w.pt),`${C.card(w)&&w.en!==low.replace(/'s$/,"")?`<p class="en-sm">Vem de <i lang="en">${esc(w.en)}</i>.</p>`:""}<p class="en-sm">${esc(s.pt)}</p>`,w.w,"livrofecha",!C.card(w)?"":has?1:'data-a="livroguarda"')+foot;
    }
    return [`<div class="en-card">${h.art(c.art,"")}</div><div class="en-cx"><p class="en-sm">Capítulo ${o.c+1} de ${meta.n}</p><h1 lang="en">${esc(c.title)}</h1><p class="en-sm">Toque em uma palavra para ver o que é</p></div>${h.newWords(news)}<div class="en-story" lang="en" role="group" aria-label="Capítulo">${body}</div>`,foot,pick?"en-pickfoot":"",(o.c+.5)/meta.n];
  }
  function ask(v){
    const o=mine(),c=chap(o.c),q=o.q=o.q||{c:o.c,i:0,ok:[]};q.i=Math.min(q.i,c.ask.length-1);
    const [text,opts,why]=c.ask[q.i],x={id:`${meta.id}.${o.c}.${q.i}`,o:opts,a:0},f=v.fb,last=q.i===c.ask.length-1;
    const again=wide("livroreler","Ver a história","page"),part=(q.i+(f?1:0))/c.ask.length;
    if(f)return [...h.chose(f.pick===0,{resp:opts[f.pick],right:opts[0]},{n:q.i,why:md(why),more:`<p class="en-sm" lang="en">${esc(text)}</p>`,after:again,foot:go("livroprox",last?"Terminar o capítulo":"Continuar")}),"",part];
    return [`${top(`Pergunta ${q.i+1} de ${c.ask.length}`,esc(text),"en-pt",1)}${h.picks(x,"livroresp")}${again}`,h.check(),"",part];
  }
  function end(){
    const o=mine(),c=chap(o.c),d=o.done[o.c]||{ok:0},next=o.c+1<meta.n;
    return [`<div class="en-card">${h.art(c.art,"")}</div><div class="en-cx"><h1>${next?`Capítulo ${o.c+1} lido`:"Fim do livro"}</h1><p class="en-lead">${d.ok} de ${c.ask.length} perguntas certas.</p><p class="en-mut">${next?`Agora vem: <span lang="en">${esc(book().chapters[o.c+1].title)}</span>`:"Você leu um livro inteiro em inglês."}</p></div>${next?wide("livrolista","Ver capítulos","book"):""}`,
      next?go("livrocap","Próximo capítulo",`data-i="${o.c+1}"`):go("livrolista","Ver capítulos"),"",1];
  }
  /* para o relato de problema: onde a pessoa está no livro */
  function about(){
    const v=V(),o=mine(),c=chap(o.c),q=o.q;
    if(v.p==="perg"&&q){const [t,opts]=c.ask[q.i];return {item:`livro.${meta.id}.${o.c+1}.${q.i+1}`,part:"pergunta do livro",text:t,want:opts[0],mine:v.fb?opts[v.fb.pick]:"",ask:!v.fb};}
    if(v.p==="ler"&&v.pick)return {item:`livro.${meta.id}.${o.c+1}`,part:"livro",text:c.pars.flat()[v.pick[0]].en,want:"",mine:""};
    return {item:v.p==="lista"?"livro."+meta.id:`livro.${meta.id}.${o.c+1}`,part:"livro",text:v.p==="lista"?meta.title:c.title,want:"",mine:""};
  }
  const V=()=>h.view()?.k==="livro"?h.view():null,set=(p,x={})=>h.setView({k:"livro",p,...x});
  const picked=()=>{const v=V(),s=chap(mine().c).pars.flat()[v.pick[0]];return [s,s.w.filter(x=>x.w)[v.pick[1]]];};
  function open(i){const o=mine();if(o.c!==i){o.c=i;o.p=0;o.q=null;}else if(o.done[i])o.p=0;o.seen=1;set("ler");}
  const api={
    card,LIST,about,
    screen(){const v=V();return v.p==="ler"?read(v):v.p==="perg"?ask(v):v.p==="fim"?end():list();},
    key(){const v=V(),o=mine();return v.p+(v.p==="lista"?"":o.c)+(v.p==="perg"?"."+(o.q?.i||0)+(v.fb?"f":""):"")+(v.back?"v":"");},
    /* depois de desenhar: volta ao parágrafo onde parou e passa a guardar o lugar */
    after(fresh){
      const v=V(),m=document.querySelector(".en-main");if(v?.p!=="ler"||!m)return;
      const o=mine(),pars=[...m.querySelectorAll(".livro-par")];
      if(fresh&&o.p>0&&!v.back)pars[Math.min(o.p,pars.length-1)]?.scrollIntoView({block:"start"});
      m.addEventListener("scroll",()=>{clearTimeout(timer);timer=setTimeout(()=>{
        if(!m.isConnected||V()?.p!=="ler")return;const top=m.getBoundingClientRect().top;
        const k=m.scrollTop<40?0:pars.findIndex(e=>e.getBoundingClientRect().bottom>top+24);if(k>=0&&k!==o.p){o.p=k;h.save();}
      },200);},{passive:true});
    },
    /* o X e o voltar do Android: fecha o significado, volta à pergunta, à lista e só então ao curso */
    todo:()=>LIST.map((m,i)=>{const o=mine(m);return {m,i,begun:begun(o),at:o.c+1,end:finished(o)>=m.n};}).filter(x=>!x.end),
    exit(){const v=V();if(!v)return false;if(v.p==="ler"&&v.pick){v.pick=null;return true;}if(v.back){set("perg",{fb:v.fb});return true;}if(v.p==="lista"){h.leave();return true;}set("lista");return true;},
    act:{
      livro:b=>h.load((meta=LIST[+b.dataset.i]||LIST[0]).files).then(()=>set("lista")),
      livrolista:()=>set("lista"),
      livrocap:b=>open(+b.dataset.i),
      livropal:b=>{V().pick=[+b.dataset.s,+b.dataset.k];},
      livrofecha:()=>{V().pick=null;},
      livroguarda:()=>{const [s,w]=picked();h.keep(w,s,C.maps(book()).base[w.en]||w.pt);},
      livroperg:()=>set("perg"),
      livroreler:()=>set("ler",{back:1,fb:V().fb}),
      livrovolta:()=>set("perg",{fb:V().fb}),
      livroresp:b=>{const v=V();if(v.fb)return;v.sel=null;v.fb={pick:+b.dataset.i};const q=mine().q;q.ok[q.i]=v.fb.pick===0?1:0;},
      livroprox:()=>{const o=mine(),q=o.q,n=chap(o.c).ask.length;if(q.i<n-1){q.i++;return set("perg");}o.done[o.c]={ok:q.ok.filter(Boolean).length};h.studied();o.q=null;o.p=0;set("fim");}
    }
  };
  /* terminou o capítulo: ao sair do fim, o próximo já é o lugar onde parou */
  for(const k of ["livrolista"]){const f=api.act[k];api.act[k]=b=>{const o=mine();if(V()?.p==="fim"&&o.c+1<meta.n){o.c++;o.p=0;o.q=null;}return f(b);};}
  return api;
}};
})(typeof window!=="undefined"?window:globalThis);
