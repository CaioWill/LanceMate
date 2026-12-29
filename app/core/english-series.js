/* SPDX-License-Identifier: AGPL-3.0-only */
/* Série em áudio do inglês: toca as falas em ordem, com uma voz para cada personagem, e depois faz perguntas de sentido.
   O som é das vozes do app, quando a pessoa usa uma delas, ou da voz do próprio aparelho. Não mexe em erro, nota nem revisão. Palavra só vai para os cartões pelo botão. */
(function(root){
"use strict";
const C=root.BookCore,RATE={1:.92,2:.7},SAME=180,OTHER=420;
const LIST=[{id:"s1",art:"serie1",title:"Lost and Found",n:6,after:"12",files:["english-series-1.js","english-series-art-1.js"]},
  {id:"s2",art:"serie2_1",title:"Thirty Years Late",n:6,after:"24",files:["english-series-art-1.js","english-series-2.js","english-series-art-2.js"]}];

/* ---------- vozes ----------
   O aparelho não diz se a voz é de homem ou de mulher. Estes são os nomes das vozes do Google; nas outras, vale o que o nome contar. */
const FEMALE=/en-us-x-(sfg|tpc|tpf|iob|iog)|\bfemale\b|_f\d|samantha|zira|jenny|aria|\bava\b|allison|susan|smtf/i,MALE=/en-us-x-(tpd|iol|iom)|\bmale\b|_m\d|david|\bguy\b|\balex\b|\btom\b|\bfred\b|aaron|smtm/i;
const sex=name=>FEMALE.test(name)?"f":MALE.test(name)?"m":"";
/* quem fala mais escolhe primeiro; a voz do telefone é a de outro personagem, mais grave e mais devagar: dá para desconfiar, não para ter certeza. Se a voz já tem dono, o tom separa as duas; sem voz do gênero certo, o tom faz tudo */
const TURN=["L","D","M","N"];
function casting(names,cast){
  const free={f:names.filter(n=>sex(n)==="f"),m:names.filter(n=>sex(n)==="m")},used={},out={},who=[...TURN,...Object.keys(cast).filter(k=>!TURN.includes(k))];
  for(const k of who){
    const [,g,tone,as]=cast[k];if(as){out[k]={name:out[as].name,tone:out[as].tone-.18,slow:.85};continue;}
    const own=free[g],n=used[g]=(used[g]??-1)+1;
    if(!own.length)out[k]={name:"",tone};
    else out[k]={name:own[n%own.length],tone:Math.abs(tone-1)>.3||n>=own.length?tone:1+(tone-1)*.7};
  }
  return out;
}
/* com as vozes do app, cada personagem tem a sua, escrita no arquivo da série; a do telefone é a mesma de outro, mais grave */
const acting=cast=>Object.fromEntries(Object.entries(cast).map(([k,[,,,as,app]])=>[k,{app:as?cast[as][4]:app,name:"",tone:as?.88:1}]));
root.EnglishSeries={LIST,casting,acting,attach(h){
  const {ic,esc,md,go,wide,top}=h;let meta=LIST[0];
  const data=()=>root.EnglishSeriesData?.[meta.id],epi=i=>C.script(data(),i);
  /* D.serie.s1: e = episódio, l = fala onde parou, t = com texto, v = 2 devagar, done = perguntas feitas, q = perguntas pela metade */
  function mine(m=meta){
    const D=h.D(),box=x=>x&&typeof x==="object"&&!Array.isArray(x),all=box(D.serie)?D.serie:(D.serie={}),o=box(all[m.id])?all[m.id]:(all[m.id]={});
    if(!(Number.isInteger(o.e)&&o.e>=0&&o.e<m.n))o.e=0;
    if(!(Number.isInteger(o.l)&&o.l>=0))o.l=0;
    if(!box(o.done))o.done={};
    if(!o.q||o.q.e!==o.e||!Number.isInteger(o.q.i)||o.q.i<0||!Array.isArray(o.q.ok))o.q=null;
    return o;
  }
  const finished=o=>Object.keys(o.done).length,begun=o=>Boolean(o.seen),unit=id=>id[0]==="c"?+id.slice(1):+id+12;
  /* as falas do episódio, uma atrás da outra */
  const flat=()=>{const c=epi(mine().e);return c.lines??=c.turns.flatMap((t,k)=>t.lines.map(s=>({who:t.who,turn:k,s})));};
  const name=k=>data().cast[k][0];

  /* ---------- tocar ---------- */
  let on=false,token=0,was=false,ended=false,begunAt=0,guard=0,made="",roles={};
  const awake=v=>{try{root.LanceFiles?.keepScreenOn?.(v);}catch(e){}};
  function stop(){was=on;on=false;token++;clearTimeout(guard);if(was)awake(false);}
  function voicesNow(){
    const app=h.app(),names=app?["app"]:h.names(),key=meta.id+names.join();if(key!==made){made=key;roles=app?acting(data().cast):casting(names,data().cast);}
    return roles;
  }
  function play(){
    const o=mine(),all=flat();if(!h.voice()||V()?.p!=="ouvir")return;
    if(o.l>=all.length)o.l=0;
    on=true;ended=false;begunAt=Date.now();const mark=++token,line=all[o.l],role=voicesNow()[line.who],rate=RATE[o.v===2?2:1];
    awake(true);
    const next=()=>{
      if(mark!==token)return;clearTimeout(guard);
      if(o.l+1>=all.length){o.l=0;ended=true;stop();h.save();return h.render();}
      const gap=all[o.l+1].turn===line.turn?SAME:OTHER;o.l++;h.save();
      guard=setTimeout(()=>{if(mark===token){play();show();}},gap);
    };
    const after=all[o.l+1],soon=after&&voicesNow()[after.who].app;
    h.speak(line.s.en,{rate:rate*(role.slow||1),name:role.name,tone:role.tone,app:role.app,pace:RATE[1]/rate,next:soon&&{voice:soon,text:after.s.en}},next);
    /* se o aparelho não avisar que terminou, a história não fica parada */
    clearTimeout(guard);guard=setTimeout(next,(role.app?8+line.s.en.split(" ").length*2:3+line.s.en.split(" ").length*.9)/rate*1000);
  }
  /* muda só a fala acesa, sem desenhar a tela de novo */
  function show(){
    const v=V(),m=document.querySelector(".en-main");if(v?.p!=="ouvir"||!m)return;
    const o=mine(),all=flat(),line=all[o.l];
    m.querySelectorAll(".serie-fala.on").forEach(e=>e.classList.remove("on"));
    const e=m.querySelector(`.serie-fala[data-l="${o.l}"]`);if(e){e.classList.add("on");e.scrollIntoView({block:"center",behavior:document.documentElement.dataset.motion==="off"||matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});}
    const n=m.querySelector(".serie-quem");if(n)n.textContent=name(line.who);
    const bar=document.querySelector(".en-prog"),pc=Math.round(o.l/all.length*100);if(bar){bar.setAttribute("aria-valuenow",pc);bar.firstElementChild.style.width=pc+"%";}
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&on){h.hush();h.render();}});

  /* ---------- telas ---------- */
  function card(){
    return `<section class="en-list-sec serie-entrada"><h2>Séries para ouvir</h2><div class="en-covers">${LIST.map((m,i)=>{
      const o=mine(m),soon=!begun(o)&&h.before(m.after);
      return `<button data-a="serieabre" data-i="${i}">${h.cover(m.art)}<b lang="en">${esc(m.title)}</b><span class="en-sm">${finished(o)>=m.n?"Você ouviu a série toda":begun(o)?`No episódio ${o.e+1} de ${m.n}`:`${m.n} episódios${soon?`<br>Depois da unidade ${unit(m.after)}`:""}`}</span></button>`;}).join("")}</div></section>`;
  }
  function list(){
    const b=data(),o=mine(),all=finished(o)>=meta.n;
    return [`<div class="en-card">${h.art(b.art,"")}</div><div class="en-cx"><p class="en-sm">Série em inglês fácil</p><h1 lang="en">${esc(b.title)}</h1><p class="en-mut">${esc(b.about)}</p></div>
    <ol class="en-path">${b.chapters.map((c,i)=>{const d=o.done[i],now=!all&&i===o.e;return `<li><button class="en-step ${d?"en-done":now?"en-now":""}" data-a="serieepi" data-i="${i}"><span class="en-ring" style="--v:${d?100:0}%"><span>${d?ic("check"):i+1}</span></span><b lang="en">${esc(c.title)}</b><span class="en-sm">${d?`${d.ok} de ${c.ask.length}`:now&&begun(o)?"ouvindo":""}</span>${ic("go")}</button></li>`;}).join("")}</ol>`,
    go("serieepi",all?"Ouvir de novo":begun(o)?`Continuar no episódio ${o.e+1}`:"Começar a ouvir",`data-i="${all?0:o.e}"`),"",finished(o)/meta.n];
  }
  const seg=(a,l,on,label)=>h.seg(a,l,on,label);
  function player(v){
    const b=data(),o=mine(),c=epi(o.e),all=flat(),mute=!h.voice(),text=mute||o.t===1,pick=v.pick,news=b.news[o.e];if(o.l>=all.length)o.l=0;
    const isNew=w=>news.some(([x])=>C.low(x).split(" ").includes(C.low(w.w)));let n=-1;
    const story=text?`<div class="en-story serie-texto" lang="en" role="group" aria-label="Texto do episódio">${c.turns.map(t=>`<div class="serie-vez"><p class="en-sm" lang="pt-BR">${esc(name(t.who))}</p><p>${t.lines.map(s=>{n++;const i=n;let m=-1;return `<span class="serie-fala ${pick?.[0]===i?"en-sent":""} ${!pick&&i===o.l&&!ended&&!mute?"on":""}" data-l="${i}">${s.w.map(w=>{if(w.x!==undefined)return esc(w.x);m++;return `<span class="en-w ${isNew(w)?"en-new":""} ${pick?.[0]===i&&pick[1]===m?"on":""}" role="button" tabindex="${i+m?-1:0}" data-a="seriepal" data-s="${i}" data-k="${m}">${esc(w.w)}</span>`;}).join("")}</span>`;}).join(" ")}</p></div>`).join("")}</div>`
      :"";
    const ask=(f=wide)=>f("serieperg",o.q?.i?"Continuar as perguntas":"Ir para as perguntas");
    let foot=v.back?go("serievolta","Voltar à pergunta"):mute?ask(go):"";
    if(!mute){
      const main=on?go("serietoca",`${ic("pause")}Pausar`):go("serietoca",`${ic("play")}${ended?"Ouvir de novo":o.l?"Continuar":"Ouvir o episódio"}`);
const rep=`<button class="en-btn" data-a="serierep">${ic("loop")}Repetir a fala</button>`;
      foot=v.back?h.two(rep,`<button class="en-btn" data-a="serietoca">${ic(on?"pause":"play")}${on?"Pausar":"Ouvir"}</button>`)+foot
        :pick?main:ended?wide("serietoca","Ouvir de novo","play")+ask(go):h.two(rep,`<button class="en-btn" data-a="seriepula">Próxima fala</button>`)+main;
    }
    if(pick){
      const s=all[pick[0]].s,w=s.w.filter(x=>x.w)[pick[1]],id=h.cardId(w.en),has=h.known(id),low=C.low(w.w);
      foot=h.gloss(esc(w.name?w.w:low),esc(w.pt),`${C.card(w)&&w.en!==low.replace(/'s$/,"")?`<p class="en-sm">Vem de <i lang="en">${esc(w.en)}</i>.</p>`:""}<p class="en-sm">${esc(s.pt)}</p>`,w.w,"seriefecha",!C.card(w)?"":has?1:'data-a="serieguarda"')+foot;
    }
    return [`<div class="en-card">${h.art(c.art,"")}</div><div class="en-cx"><p class="en-sm">Episódio ${o.e+1} de ${meta.n}</p><h1 lang="en">${esc(c.title)}</h1>${mute?'<p class="en-mut">Para ouvir, instale uma voz em inglês neste aparelho. Por enquanto, dá para ler.</p>':text?'<p class="en-sm">Toque em uma palavra para ver o que é</p>':`<p class="serie-quem">${ended?"Fim do episódio":esc(name(all[o.l].who))}</p>`}</div>${mute?"":`<div class="serie-ajustes">${seg("serietexto",[[0,"Só ouvir"],[1,"Com texto"]],o.t===1?1:0,"Texto")}${seg("serievel",[[2,"Devagar"],[1,"Normal"]],o.v===2?2:1,"Velocidade")}</div>`}${h.newWords(news)}${story}${mute||v.back||ended?"":ask()}`,foot,pick?"en-pickfoot":"",ended?1:o.l/all.length];
  }
  function ask(v){
    const o=mine(),c=epi(o.e),q=o.q=o.q||{e:o.e,i:0,ok:[]};q.i=Math.min(q.i,c.ask.length-1);
    const [text,opts,why]=c.ask[q.i],x={id:`${meta.id}.${o.e}.${q.i}`,o:opts,a:0},f=v.fb,last=q.i===c.ask.length-1;
    const again=wide("serierever","Ouvir o episódio","ear"),part=(q.i+(f?1:0))/c.ask.length;
    if(f)return [...h.chose(f.pick===0,{resp:opts[f.pick],right:opts[0]},{n:q.i,why:md(why),more:`<p class="en-sm" lang="en">${esc(text)}</p>`,after:again,foot:go("serieprox",last?"Terminar o episódio":"Continuar")}),"",part];
    return [`${top(`Pergunta ${q.i+1} de ${c.ask.length}`,esc(text),"en-pt",1)}${h.picks(x,"serieresp")}${again}`,h.check(),"",part];
  }
  function end(){
    const o=mine(),c=epi(o.e),d=o.done[o.e]||{ok:0},next=o.e+1<meta.n;
    return [`<div class="en-card">${h.art(c.art,"")}</div><div class="en-cx"><h1>${next?`Fim do episódio ${o.e+1}`:"Fim da temporada"}</h1><p class="en-lead">${d.ok} de ${c.ask.length} perguntas certas.</p><p class="en-mut">${next?`Agora vem: <span lang="en">${esc(data().chapters[o.e+1].title)}</span>`:"Você acompanhou uma história inteira em inglês, de ouvido."}</p></div>${next?wide("serielista","Ver episódios","ear"):""}`,
      next?go("serieepi","Próximo episódio",`data-i="${o.e+1}"`):go("serielista","Ver episódios"),"",1];
  }
  function about(){
    const v=V(),o=mine(),c=epi(o.e),q=o.q,all=flat();
    if(v.p==="perg"&&q){const [t,opts]=c.ask[q.i];return {item:`serie.${meta.id}.${o.e+1}.${q.i+1}`,part:"pergunta da série",text:t,want:opts[0],mine:v.fb?opts[v.fb.pick]:"",ask:!v.fb};}
    if(v.p==="ouvir")return {item:`serie.${meta.id}.${o.e+1}`,part:"série",text:all[v.pick?v.pick[0]:Math.min(o.l,all.length-1)].s.en,want:"",mine:""};
    return {item:v.p==="lista"?"serie."+meta.id:`serie.${meta.id}.${o.e+1}`,part:"série",text:v.p==="lista"?meta.title:c.title,want:"",mine:""};
  }
  const V=()=>h.view()?.k==="serie"?h.view():null,set=(p,x={})=>h.setView({k:"serie",p,...x});
  const picked=()=>{const v=V(),s=flat()[v.pick[0]].s;return [s,s.w.filter(x=>x.w)[v.pick[1]]];};
  function open(i){const o=mine();if(o.e!==i){o.e=i;o.l=0;o.q=null;}else if(o.done[i])o.l=0;o.seen=1;ended=false;set("ouvir");}
  const keep=()=>{if(was)play();};
  const api={
    card,LIST,about,stop,
    screen(){const v=V();return v.p==="ouvir"?player(v):v.p==="perg"?ask(v):v.p==="fim"?end():list();},
    key(){const v=V(),o=mine();return v.p+(v.p==="lista"?"":o.e)+(v.p==="perg"?"."+(o.q?.i||0)+(v.fb?"f":""):"")+(v.back?"v":"");},
    after(){if(V()?.p==="ouvir"&&on)show();},
    todo:()=>LIST.map((m,i)=>{const o=mine(m);return {m,i,begun:begun(o),at:o.e+1,end:finished(o)>=m.n};}).filter(x=>!x.end),
    exit(){const v=V();if(!v)return false;if(v.p==="ouvir"&&v.pick){v.pick=null;return true;}if(v.back){set("perg",{fb:v.fb});return true;}if(v.p==="lista"){h.leave();return true;}set("lista");return true;},
    act:{
      serieabre:b=>h.load((meta=LIST[+b.dataset.i]||LIST[0]).files).then(()=>set("lista")),
      serielista:()=>{const o=mine();if(V()?.p==="fim"&&o.e+1<meta.n){o.e++;o.l=0;o.q=null;}set("lista");},
      serieepi:b=>open(+b.dataset.i),
      serietoca:()=>{const v=V();v.pick=null;if(!was)play();},
      /* logo no começo da fala, volta mais uma: dois toques seguidos andam para trás */
      serierep:()=>{const o=mine();V().pick=null;if(was&&Date.now()-begunAt<1200&&o.l>0)o.l--;play();},
      seriepula:()=>{const o=mine(),n=flat().length;V().pick=null;if(o.l+1>=n){o.l=0;ended=true;return;}o.l++;play();},
      serietexto:b=>{mine().t=+b.dataset.m;V().pick=null;keep();},
      serievel:b=>{mine().v=+b.dataset.m;keep();},
      seriepal:b=>{const v=V();v.pick=[+b.dataset.s,+b.dataset.k];},
      seriefecha:()=>{V().pick=null;},
      serieguarda:()=>{const [s,w]=picked();h.keep(w,s,C.maps(data()).base[w.en]||w.pt);},
      serieperg:()=>{ended=false;set("perg");},
      serierever:()=>{ended=false;mine().l=0;set("ouvir",{back:1,fb:V().fb});},
      serievolta:()=>set("perg",{fb:V().fb}),
      serieresp:b=>{const v=V();if(v.fb)return;v.sel=null;v.fb={pick:+b.dataset.i};const q=mine().q;q.ok[q.i]=v.fb.pick===0?1:0;},
      serieprox:()=>{const o=mine(),q=o.q,n=epi(o.e).ask.length;if(q.i<n-1){q.i++;return set("perg");}o.done[o.e]={ok:q.ok.filter(Boolean).length};h.studied();o.q=null;o.l=0;set("fim");}
    }
  };
  return api;
}};
if(typeof module!=="undefined")module.exports=root.EnglishSeries;
})(typeof window!=="undefined"?window:globalThis);
