/* SPDX-License-Identifier: AGPL-3.0-only */
/* Estudar com séries e músicas de verdade: a aula do método e o material de cada obra. O app não passa a série nem toca a música:
   prepara antes, diz o que olhar durante e pergunta depois. O texto vem de raw/english-study-ID.js, montado por tools/build-english-study.cjs.
   Palavra só vai para os cartões pelo botão. Fora do app abre só uma busca, no YouTube ou no Spotify. */
(function(root){
"use strict";
const KINDS={serie:{all:"Estudar com séries",method:"metodo-series",how:"Como estudar com uma série",ic:"eyes",one:"série",n:"séries"},musica:{all:"Estudar com músicas",method:"metodo-musicas",how:"Como estudar com uma música",ic:"note",one:"música",n:"músicas"}};
const LEVEL=["","Fácil","Médio","Difícil"],ORDER=["antes","durante","perg","ponto"];
const plain=t=>t.replace(/\*/g,"");
root.EnglishStudy={KINDS,attach(h){
  const {ic,esc,md,go,wide,two,top}=h,LIST=root.EnglishStudyIndex,V=()=>h.view()?.k==="estudo"?h.view():null,set=(p,x={})=>{const v=V()||{};h.setView({k:"estudo",p,t:v.t,id:v.id,e:v.e||0,...x});mark();};
  /* a pessoa sai do app para assistir, e o celular pode fechá-lo nesse tempo: o lugar fica guardado neste aparelho */
  const mark=()=>{const v=V(),D=h.D();if(ORDER.includes(v.p))D.watch={id:v.id,e:v.e,p:v.p,ts:Date.now()};else if(v.p==="fim")delete D.watch;};
  const spot=()=>{const w=h.D().watch,x=w&&typeof w==="object"&&LIST.find(x=>x.id===w.id);return x&&ORDER.includes(w.p)&&Number.isInteger(w.e)&&w.e>=0&&w.e<x.n?{...w,x}:null;};
  const PLACE={antes:"Nas palavras",durante:"Enquanto assiste ou ouve",perg:"Nas perguntas",ponto:"No ponto de gramática"};
  const start=()=>{const w=spot(),v=V(),here=w&&w.id===v.id&&w.e===v.e;return go("estudopasso",here&&w.p!=="antes"?"Continuar":"Começar",`data-p="${here?w.p:"antes"}"`);};
  const data=()=>root.EnglishStudyData[V().id],part=()=>data().partes[V().e],entry=id=>LIST.find(x=>x.id===id),kind=()=>KINDS[V().t];
  /* D.estudo.friends: done = perguntas feitas, 0 é a obra e 1 a 3 os episódios */
  const mine=id=>{const D=h.D(),box=x=>x&&typeof x==="object"&&!Array.isArray(x),all=box(D.estudo)?D.estudo:{};return box(all[id])&&box(all[id].done)?all[id]:{done:{}};};
  const keepDone=(id,e,ok)=>{const D=h.D(),o=mine(id);D.estudo={...D.estudo,[id]:{seen:1,done:{...o.done,[e]:{ok:Math.max(ok,o.done[e]?.ok||0)}}}};};
  const finished=x=>Object.keys(mine(x.id).done).length,of=t=>LIST.filter(x=>x.tipo===t);
  const card=()=>`<section class="en-list-sec"><h2>Séries e músicas de verdade</h2>${spot()?h.line("go",`Continuar: <span lang="en">${esc(spot().x.titulo)}</span>`,PLACE[spot().p],"estudovolta"):""}${Object.entries(KINDS).filter(([t])=>of(t).length).map(([t,k])=>h.line(k.ic,k.all,`${of(t).length} ${of(t).length>1?k.n+" famosas":k.one+" famosa"}: palavras, tarefas e perguntas`,"estudo",`data-t="${t}"`)).join("")}</section>`;
  const step=(a,x,icon,title,small,now)=>`<li><button class="en-step ${now===2?"en-done":now?"en-now":""}" data-a="${a}" ${x}><span class="en-ring" style="--v:${now===2?100:0}%"><span>${now===2?ic("check"):icon}</span></span><b>${title}</b><span class="en-sm">${small}</span>${ic("go")}</button></li>`;
  const age=n=>n?`<span class="en-chip">A partir de ${n} anos</span>`:"";
  function list(){
    const k=kind(),t=V().t,all=of(t),done=all.filter(finished).length;
    let at=0; // o número segue de um nível para o outro
    return [`<div class="en-home estudo-home"><div class="en-head"><h1>${k.all}</h1><p class="en-mut">O material é nosso. A obra, você procura fora do app.</p></div>${h.line("bulb",k.how,"Comece por aqui. Leva três minutos.","estudometodo")}
    ${[1,2,3].map(n=>[n,all.filter(x=>x.nivel===n)]).filter(([,l])=>l.length).map(([n,l])=>`<section class="en-list-sec"><h2>${LEVEL[n]}</h2><ol class="en-path">${l.map(x=>{const end=finished(x)>=x.n;return step("estudoobra",`data-u="${x.id}"`,++at,`<span lang="en">${esc(x.titulo)}</span>`,[t==="musica"?esc(x.quem):x.idade?`A partir de ${x.idade} anos`:"Livre",...(end?["feita"]:[])].join(" · "),end?2:0);}).join("")}</ol></section>`).join("")}
    <p class="en-sm">O LanceMate não tem ligação com os artistas, as gravadoras e os canais.</p></div>`,"","",done/all.length];
  }
  function method(){
    const m=root.EnglishStudyData[kind().method];
    return [`${top("",esc(m.titulo))}<ol class="estudo-passos">${m.passos.map(([t,text,now])=>`<li><h2>${esc(t)}</h2><p>${md(text)}</p><p class="en-note"><span><b>Faça agora:</b> ${md(now)}</span></p></li>`).join("")}</ol>`,go("estudolista","Escolher uma "+kind().one),"",1];
  }
  const steps=p=>{const d=mine(V().id).done[V().e],n=x=>ORDER.indexOf(x)+1;
    return `<ol class="en-path">${step("estudopasso",'data-p="antes"',n("antes"),"Antes: palavras",`${p.palavras.length}`,d?2:1)}${step("estudopasso",'data-p="durante"',n("durante"),"Durante: o que notar","",d?2:0)}${step("estudopasso",'data-p="perg"',n("perg"),"Depois: perguntas",d?`${d.ok} de ${p.perguntas.length}`:`${p.perguntas.length}`,d?2:0)}${p.ponto?step("estudopasso",'data-p="ponto"',n("ponto"),esc(p.ponto[0]).replace(/\*/g,""),"",d?2:0):""}</ol>`;};
  function work(){
    const x=data(),v=V(),i=entry(v.id),p=part();
    if(v.e)return [`${top(`<span lang="en">${esc(x.titulo)}</span> · temporada ${p.t}, episódio ${p.e}`,esc(p.titulo),"",1)}<p class="en-lead">${md(p.sobre)}</p>${steps(p)}`,start(),"",finished(i)/i.n];
    return [`<div class="en-card">${h.art(i.arte[0],"")}</div><div class="en-cx"><p class="en-sm">${esc(x.quem)}, ${esc(x.ano)}</p><h1 lang="en">${esc(x.titulo)}</h1><p class="estudo-chips"><span class="en-chip">${LEVEL[x.nivel]}</span>${age(x.idade)}</p></div>
    <dl class="estudo-sobre">${[["Por que vale a pena",x.sobre[2]],["Sotaque",x.sobre[0]],["Velocidade",x.sobre[1]]].map(([t,d])=>`<div><dt>${t}</dt><dd>${md(d)}</dd></div>`).join("")}</dl>${x.partes[1]?`<h2>Para a série toda</h2>`:""}${steps(p)}
    ${x.partes[1]?`<section class="en-list-sec"><h2>Bons episódios para começar</h2><ol class="en-path">${x.partes.slice(1).map((e,n)=>{const d=mine(v.id).done[n+1];return step("estudoepi",`data-i="${n+1}"`,`${e.t}x${e.e}`,`<span lang="en">${esc(e.titulo)}</span>`,d?`${d.ok} de ${e.perguntas.length}`:"",d?2:0);}).join("")}</ol></section>`:""}`,start(),"",finished(i)/i.n];
  }
  const where=()=>{const x=data(),p=part();return `<span lang="en">${esc(p.titulo||x.titulo)}</span>`;};
  const id=w=>h.cardId(w[0]),bar=n=>(n+1)/(ORDER.length+1);
  function before(){
    const l=part().palavras,left=l.filter(w=>!h.known(id(w))).length;
    return [`${top(where(),V().t==="serie"?"Palavras para acompanhar":"Palavras que aparecem")}<ul class="estudo-palavras">${l.map(([en,pt,ex,expt,care],i)=>{const has=h.known(id(l[i]));return `<li><div class="estudo-cab"><p><b lang="en">${esc(en)}</b> ${md(pt)}</p>${h.voice()?`<button class="en-round" data-a="say" data-x="${esc(ex)}" aria-label="Ouvir a frase de ${esc(en)}">${ic("ear")}</button>`:""}${has?`<span class="estudo-tem" role="img" aria-label="Já está nos seus cartões">${ic("check")}</span>`:`<button class="en-round" data-a="estudoguarda" data-i="${i}" aria-label="Guardar ${esc(en)} nos cartões">${ic("cards")}</button>`}</div><p lang="en">${esc(ex)}</p><p class="en-sm">${esc(expt)}</p>${care?`<p class="en-care">${md(care)}</p>`:""}</li>`;}).join("")}</ul>${left?wide("estudoguarda",left===l.length?`Mandar as ${left} para os cartões`:left===1?"Mandar a que falta para os cartões":`Mandar as outras ${left} para os cartões`,"cards"):'<p class="en-sm en-have">Todas já estão nos seus cartões.</p>'}`,go("estudopasso","Continuar",'data-p="durante"'),"",bar(0)];
  }
  function during(){
    const v=V(),t=v.t,p=part();
    return [`${top(where(),t==="serie"?"Enquanto assiste":"Enquanto ouve")}<ol class="estudo-tarefas">${p.durante.map(x=>`<li><p class="en-lead">${md(x)}</p></li>`).join("")}</ol><p class="en-mut">${t==="serie"?"Abra o episódio onde você já assiste. No YouTube, a busca traz cenas curtas.":"Ouça fora do app e volte quando terminar."}</p>${wide("estudofora","Buscar no YouTube","go",'data-m="youtube"')}${t==="musica"?wide("estudofora","Buscar no Spotify","go",'data-m="spotify"'):""}<p class="en-sm" role="status">${v.say||""}</p>`,go("estudopasso",t==="serie"?"Já assisti":"Já ouvi",'data-p="perg"'),"",bar(1)];
  }
  function ask(){
    const v=V(),l=part().perguntas,q=v.q,[text,opts,why]=l[q.i],f=v.fb,at=bar(2)-(1-(q.i+(f?1:0))/l.length)/(ORDER.length+1);
    if(f){const ok=f.pick===0;return [...h.result({k:ok?"good":"bad",h:ok?h.praise(q.i):"Quase lá!",why:md(why),show:`<dl class="en-cmp">${ok?"":`<div><dt>Você escolheu</dt><dd>${esc(opts[f.pick])}</dd></div>`}<div><dt>O certo</dt><dd class="en-right"><b>${esc(opts[0])}</b></dd></div></dl>`,more:`<p class="en-sm">${md(text)}</p>`,foot:go("estudoprox",q.i<l.length-1?"Continuar":"Terminar as perguntas")}),"",at];}
    return [`${top(`Pergunta ${q.i+1} de ${l.length}`,md(text),"en-pt")}<div class="en-opts en-list">${h.order({id:`${v.id}.${v.e}.${q.i}`,o:opts}).map(i=>h.opt("estudoresp","i",i,md(opts[i]))).join("")}</div>`,h.check(),"",at];
  }
  function point(){
    const [t,text,ex]=part().ponto;
    return [`${top(where(),md(t))}<p class="en-lead">${md(text)}</p><ul class="estudo-exemplos">${ex.map(([en,pt])=>`<li><p><b lang="en">${esc(en)}</b></p><p class="en-sm">${esc(pt)}</p></li>`).join("")}</ul>`,go("estudopasso","Continuar",'data-p="fim"'),"",bar(3)];
  }
  function end(){
    const v=V(),x=data(),p=part(),d=mine(v.id).done[v.e],next=x.partes[v.e+1];
    return [`<div class="en-card">${h.art(entry(v.id).arte[0],"")}</div><div class="en-cx"><h1>${d?"Muito bem!":"Faltam as perguntas"}</h1><p class="en-lead">${d?`${d.ok} de ${p.perguntas.length} perguntas certas.`:"Você pode fazer agora ou depois."}</p><p class="en-mut">${v.t==="serie"?"Veja a mesma cena de novo amanhã, sem legenda.":"Ouça a mesma música amanhã. Você vai pegar mais."}</p></div>${d?"":wide("estudopasso","Fazer as perguntas","",'data-p="perg"')}${next?wide("estudoobra","Ver o material da série","",`data-u="${v.id}"`):""}`,next?go("estudoepi",v.e?"Ir para o próximo episódio":"Ir para o primeiro episódio",`data-i="${v.e+1}"`):go("estudolista",`Escolher outra ${kind().one}`),"",1];
  }
  const SCREEN={lista:list,metodo:method,obra:work,antes:before,durante:during,perg:ask,ponto:point,fim:end};
  function about(){
    const v=V(),x=v.id&&v.p!=="lista"&&v.p!=="metodo"?data():null,item=["estudo",x?v.id:v.t,...(x&&v.e?[v.e]:[]),...(v.p==="perg"?["p"+(v.q.i+1)]:x&&v.p!=="obra"?[v.p]:[])].join(".");
    if(v.p==="perg"){const [t,o]=part().perguntas[v.q.i];return {item,part:"estudo com séries e músicas",text:plain(t),want:o[0],mine:v.fb?o[v.fb.pick]:"",ask:!v.fb};}
    return {item,part:"estudo com séries e músicas",text:x?part().titulo||x.titulo:v.p==="metodo"?kind().how:kind().all,want:"",mine:""};
  }
  const guard=w=>{if(!h.known(id(w)))h.keep({en:w[0],w:w[5]||w[0]},{en:w[2],pt:w[3]},plain(w[1]));};
  const file=id=>`english-study-${id}.js`;
  return {
    card,about,todo:()=>LIST.find(x=>finished(x)<x.n)||null,screen:()=>SCREEN[V().p](),
    key(){const v=V();return [v.p,v.t,v.id,v.e,v.q?.i,v.fb?"f":""].join(".");},
    exit(){
      const v=V();if(!v)return false;
      const w=h.D().watch;if(w)w.ts=0;   // saiu porque quis: o lugar continua guardado, mas o app não abre mais nele
      if(v.p==="lista"){h.leave();return true;}
      if(v.p==="metodo"||v.p==="obra"&&!v.e)set("lista",{e:0});else if(v.p==="obra")set("obra",{e:0});else set("obra");return true;},
    act:{
      estudo:b=>{h.setView({k:"estudo",p:"lista",t:KINDS[b.dataset.t]?b.dataset.t:"serie",e:0});},
      estudolista:()=>set("lista",{e:0}),
      estudometodo:()=>h.load([file(kind().method)]).then(()=>set("metodo")),
      estudoobra:b=>{const x=entry(b.dataset.u);return h.load([file(x.id),...(x.arte[1]?[x.arte[1]]:[])]).then(()=>set("obra",{id:x.id,e:0}));},
      estudovolta:()=>{const {x,e,p}=spot();return h.load([file(x.id),...(x.arte[1]?[x.arte[1]]:[])]).then(()=>{if(!root.EnglishStudyData[x.id].partes[e])return;h.setView({k:"estudo",p:"obra",t:x.tipo,id:x.id,e});set(p,p==="perg"?{q:{i:0,ok:0}}:{});});},
      estudoepi:b=>set("obra",{e:+b.dataset.i}),
      estudopasso:b=>{const p=b.dataset.p;if(p==="ponto"&&!part().ponto)return set("fim");set(p,p==="perg"?{q:{i:0,ok:0}}:{});},
      estudoguarda:b=>{const l=part().palavras;if(b.dataset.i!==undefined)guard(l[+b.dataset.i]);else l.forEach(guard);},
      estudofora:b=>Promise.resolve(h.outside(b.dataset.m,data().busca)).then(ok=>{const v=V();if(v)v.say=ok?"":`Não deu para abrir. Procure por <b>${esc(data().busca)}</b> no ${b.dataset.m==="spotify"?"Spotify":"YouTube"}.`;}),
      estudoresp:b=>{const v=V();if(v.fb)return;v.sel=null;v.fb={pick:+b.dataset.i};if(v.fb.pick===0)v.q.ok++;},
      estudoprox:()=>{const v=V(),q=v.q,n=part().perguntas.length;if(q.i<n-1)return set("perg",{q:{i:q.i+1,ok:q.ok}});keepDone(v.id,v.e,q.ok);h.studied();set(part().ponto?"ponto":"fim");}
    }
  };
}};
if(typeof module!=="undefined")module.exports=root.EnglishStudy;
})(typeof window!=="undefined"?window:globalThis);
