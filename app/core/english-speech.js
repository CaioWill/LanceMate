/* SPDX-License-Identifier: AGPL-3.0-only */
/* Falar: o aluno lê ou traduz uma frase em voz alta e vê se ela ficou clara e, no máximo, uma palavra para melhorar.
   Tudo acontece no aparelho. O som fica só na memória e some ao sair do exercício.
   O reconhecedor é um pacote opcional, baixado por quem quiser. Sem ele, o curso continua igual. */
(function(root){
"use strict";
/* Para lançar o curso sem a fala, basta trocar por false: some o passo Falar, o pacote e o que o tutor traz de volta. */
const OPEN=true;
/* O pacote e o baixador são do app, iguais para os dois cursos: core/packs-list.js e core/packs.js. */
const PACK="fala-en-1",packs=()=>root.LanceShell?.packs||root.parent?.LanceShell?.packs;
const DAY=864e5,GAPS=[3,7,21],SOFT=new Set(["a","an","i","to","of","and"]);
const can=()=>OPEN&&Boolean(packs()?.offered(PACK)&&root.navigator?.mediaDevices?.getUserMedia&&root.AudioWorkletNode&&root.indexedDB&&root.crypto?.subtle&&root.WebAssembly&&root.Worker);

/* ---------- dicas: só sons que costumam ser difíceis para brasileiros, e só depois da segunda falha ---------- */
const ED=/[a-z]{2,}ed$/,NO_ED=/^(need|speed|feed|seed|bleed|breed|exceed|indeed|hundred|shed|sacred|naked|agreed)$/;
const SHORT_I=/^(?!.*(?:i[lnm]d$|igh|ign|ir|ie))[^aeiou]*i(?:[^aeiou]+)$/,NOT_LONG=/^(bread|head|dead|read|great|break|steak|heart|been|health|heavy|weather|sweater|instead|breakfast|ready|already|leather|idea|theater|area|ocean|create|realize|real|really|heaven|death|deaf|meant|dreamt|sweat|spread|thread|threat|wealth|weapon|pleasant|jealous|ahead|coffee|committee|beautiful|measur(e|es|ed|ing)|treasures?|sweat(s|ed|ing|y))$/,
  /* o th de brother, breathe e clothes tem voz; em palavra de dono (father's), vale a palavra sem o final */
  VOICED=/^(the|this|that|these|those|they|them|their|there|then|than|though|although|with|within|without|clothes|breathes?|breathing|bathe|bathing|smooth|rhythm)$|thers?$/,
  /* aqui o i soa "ai": climb, spicy, try + ing */
  LONG_I=/^(climbs?|spicy|tiny|shiny|spiny|crises|mind|kind|find|pint|ninth)$|^[^aeiou]*(?:[^aeiou])?ying$/;
function tip(word){
  const w=word.toLowerCase();
  if(/th/.test(w)&&!/^(thai|thomas|theresa)/.test(w))return VOICED.test(w.replace(/'s?$/,""))
    ?"No *th* de *"+word+"*, a ponta da língua encosta nos dentes de cima e a voz vibra. Não é “d” nem “z”."
    :"No *th* de *"+word+"*, a ponta da língua aparece entre os dentes e só sai ar. Não é “t”, “f” nem “s”.";
  if(/[^su]s$/.test(w)&&!/^(this|is|was|his|has|does|yes|always|perhaps|sometimes|bus|plus|gas|lens|series|species|news)$/.test(w))return "Termine com o som do *s*.";
  if(ED.test(w)&&!NO_ED.test(w))return /[td]ed$/.test(w)
    ?"Aqui o *-ed* vira mais uma sílaba, curta: “id”."
    :"O *-ed* de *"+word+"* não ganha sílaba. É só um “t” ou “d” rápido no fim.";
  if(/^h/.test(w)&&!/^(hour|honest|honor|heir)/.test(w))return "O *h* de *"+word+"* é só ar, como quem embaça um vidro. Parece o “r” de “rato”, bem leve.";
  if(/^(r|wr)/.test(w))return "O *r* de *"+word+"* não é o de “rato”. Junte os lábios como em “u” e não encoste a língua em nada.";
  if(/ee|ea/.test(w)&&!/e[ea]r/.test(w)&&!NOT_LONG.test(w))return "O som do meio de *"+word+"* é um “i” longo. Estique e sorria: “iii”.";
  if(SHORT_I.test(w)&&!LONG_I.test(w))return "O *i* de *"+word+"* é curto, quase um “ê”. Fale rápido, com a boca relaxada.";
  if(/[aeiou][a-z]*(?:[bdfgkptv]|[cs]h)e?$/.test(w)&&!/^(maybe|recipe|karate|cafe)$/.test(w))return "Termine *"+word+"* seco, na última letra que soa. Não ponha um “i” no fim.";
  return "";
}

/* ---------- o que o tutor guarda: só palavras, nunca o som. Não mexe na gramática nem na nota da escrita ---------- */
const obj=x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),keyOf=t=>t.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' -]/g,"");
function memory(D){
  if(!obj(D.fala))D.fala={};const m=D.fala;
  for(const k of ["w","q","done"])if(!obj(m[k]))m[k]={};
  for(const [k,x] of Object.entries(m.w))if(!obj(x)||![x.bad,x.run,x.due].every(Number.isFinite)||typeof x.id!=="string")delete m.w[k];
  return m;
}
const tomorrow=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+1);return +d;};
/* a exigência cresce com o curso; o que vale é se dá para entender a frase (SpeechCore.passes) */
const tier=id=>{const u=id.split(".")[0];return u[0]==="c"?"start":+u<=12?"next":+u<=22?"far":"full";};
/* a palavra que mais atrapalhou: primeiro as de peso, depois um final que faltou. No Começo, palavrinha nunca é apontada */
function weak(result,level){
  const lost=result.words.filter(w=>w.state==="nao"),heavy=lost.filter(w=>!w.small),pool=[heavy.filter(w=>!w.ending),heavy,level==="start"?[]:lost].find(l=>l.length)||[];
  return pool.length?pool.reduce((a,b)=>b.score/b.show.length<a.score/a.show.length?b:a):null;
}
/* uma palavra só vai para o treino do dia seguinte quando falha em duas tentativas */
function learn(m,result,id,t,word=null){
  if(result.none||result.other)return;
  const seen={};for(const w of result.words){const k=keyOf(w.show);if(!k||SOFT.has(k))continue;const rank={nao:0,talvez:1,sim:2};if(!(k in seen)||rank[w.state]<rank[seen[k]])seen[k]=w.state;}
  for(const [k,state] of Object.entries(seen)){
    const o=m.w[k];if(state==="sim")delete m.q[k];
    if(state==="sim"&&o&&o.due<=t){o.run++;if(o.run>GAPS.length)delete m.w[k];else o.due=t+GAPS[o.run-1]*DAY;}
  }
  const k=word?keyOf(word.show):"";
  if(k&&!SOFT.has(k)){
    if(m.w[k]||m.q[k]){m.w[k]={bad:(m.w[k]?.bad||1)+1,run:0,due:tomorrow(t),id};delete m.q[k];}
    else m.q[k]=1;
  }
  m.done[id]=t;
}
const due=(m,t)=>Object.entries(m.w).filter(([,o])=>o.due<=t).sort((a,b)=>b[1].bad-a[1].bad||a[1].due-b[1].due).map(([k])=>k);
/* frases da sessão: primeiro as que trazem de volta as palavras que falharam, depois as que ainda não foram faladas */
function choose(m,S,all,n,t){
  const has=(s,w)=>(" "+keyOf(s.model)+" ").includes(" "+w+" "),out=[];
  for(const w of due(m,t)){if(out.length>=Math.ceil(n*.6))break;if(out.some(s=>has(s,w)))continue;const s=all.find(s=>s.id===m.w[w].id&&has(s,w))||S.find(s=>has(s,w))||all.find(s=>has(s,w));if(s&&!out.includes(s))out.push(s);}
  const rest=S.filter(s=>!out.includes(s)),long=s=>s.model.split(" ").length>10?1:0;
  const fresh=rest.filter(s=>!m.done[s.id]).sort((a,b)=>a.serie.localeCompare(b.serie)||long(a)-long(b)||a.n-b.n),old=rest.filter(s=>m.done[s.id]).sort((a,b)=>m.done[a.id]-m.done[b.id]);
  return [...out,...fresh,...old].slice(0,n);
}

/* ---------- ligação com o curso ---------- */
function attach(c){
  const {ic,esc,md,go}=c;
  let worker=null,starting=null,calls=0;const waiting={};// reconhecedor
  let st="pronto",turn=0,mic=null,samples=null,out=null,playing=null,wipe=false,level=0,where="",tries=0;
  const P=()=>packs().state(PACK),SIZE=()=>packs().size(PACK),ask=()=>P().ready,pct=p=>Math.floor(100*p.got/p.total);
  /* o que o baixador conta: a barra anda sem redesenhar a tela, e o resto redesenha */
  let was="";
  function news(id,p){
    if(id!==PACK)return;const b=document.querySelector(".fala-bar"),v=pct(p),now=[p.known,p.ready,p.running,p.error].join();
    if(b&&p.running){b.style.width=v+"%";b.parentNode.setAttribute("aria-valuenow",v);document.querySelector(".fala-pct").textContent=v>=100?"Conferindo o pacote…":`Baixando: ${v}%`;}
    if(now!==was){was=now;if(document.querySelector(".fala-tela")&&!where||!document.querySelector(".en-foot"))c.render();} // um exercício no meio não é redesenhado
  }
  const M=()=>memory(c.D());
  if(can()){packs().watch(news);ask();}

  /* reconhecedor: um worker, aberto só durante o exercício */
  function call(message,transfer=[]){return new Promise((ok,no)=>{const id=++calls;waiting[id]=[ok,no];worker.postMessage({id,...message},transfer);});}
  function wake(){
    if(starting)return starting;
    const w=worker=new Worker("../core/english-speech-worker.js");
    w.onmessage=({data})=>{const p=waiting[data.id];delete waiting[data.id];if(p)data.ok?p[0](data):p[1](new Error(data.error));};
    w.onerror=e=>{e.preventDefault?.();for(const k in waiting){waiting[k][1](new Error("worker"));delete waiting[k];}};
    return starting=Promise.all(["model.int8.onnx","tokens.txt"].map(name=>packs().read(PACK,name))).then(([model,tokens])=>{
      if(!model||!tokens)throw new Error("pack");
      if(worker!==w)throw new Error("closed");
      return call({type:"load",model,tokens:new TextDecoder().decode(tokens)},[model]);
    }).catch(e=>{if(worker===w)sleep();throw e;});
  }
  function sleep(){worker?.terminate();worker=starting=null;for(const k in waiting){waiting[k][1](new Error("closed"));delete waiting[k];}}

  /* microfone: aberto só enquanto grava */
  function close(){const m=mic;mic=null;level=0;if(!m)return;root.LanceSpeaker?.listen?.(false);m.node&&(m.node.port.onmessage=null);m.stream?.getTracks().forEach(t=>t.stop());m.audio?.close().catch(()=>{});}
  function mute(){try{playing?.stop();}catch(e){}playing=null;}
  async function record(){
    const me=++turn;mute();c.hush();close();out=null;samples=null;st="abrindo";c.render();wake().catch(()=>{});
    const m={};
    try{
      m.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
      if(me!==turn){m.stream.getTracks().forEach(t=>t.stop());return;}
      mic=m;root.LanceSpeaker?.listen?.(true);m.audio=new AudioContext();await m.audio.audioWorklet.addModule("../core/english-speech-tap.js");await m.audio.resume();
      if(me!==turn)return;
      m.node=new AudioWorkletNode(m.audio,"speech-tap",{numberOfOutputs:0});m.audio.createMediaStreamSource(m.stream).connect(m.node);
    }catch(e){
      m.stream?.getTracks().forEach(t=>t.stop());if(me!==turn)return;close();
      st=/NotAllowed|Security/.test(e.name)?"negado":/NotFound|Overconstrained/.test(e.name)?"ausente":"ocupado";return c.render();
    }
    const rate=m.audio.sampleRate,ear=root.SpeechCore.listener(rate),parts=[];m.ear=ear;m.stop=how=>{if(me===turn&&mic===m){close();finish(me,parts,rate,ear,how);}};
    m.stream.getAudioTracks()[0].onended=()=>{if(me===turn&&mic===m){close();turn++;st="cortou";c.render();}};// uma ligação ou outro app tomou o microfone: o pedaço gravado não vale
    m.node.port.onmessage=({data})=>{
      parts.push(data);const s=ear.push(data);level=Math.min(1,Math.sqrt(ear.level)*2.6);
      document.querySelector(".fala-mic")?.style.setProperty("--som",level.toFixed(2));
      if(s==="fim"||s==="nada")m.stop(s);
    };
    st="ouvindo";c.render();
  }
  async function finish(me,parts,rate,ear,how){
    if(how==="nada"||ear.start<0){st="silencio";tries++;return c.render();}
    st="pensando";c.render();
    try{
      const from=Math.max(0,Math.floor((ear.start-.35)*rate)),to=Math.ceil((ear.last+.4)*rate),n=parts.reduce((a,p)=>a+p.length,0),all=new Float32Array(n);let at=0;for(const p of parts){all.set(p,at);at+=p.length;}
      const cut=all.subarray(from,Math.min(n,to)),R=root.SpeechCore.RATE,off=new OfflineAudioContext(1,Math.ceil(cut.length/rate*R),R),b=off.createBuffer(1,cut.length,rate);b.copyToChannel(cut,0);
      const src=off.createBufferSource();src.buffer=b;src.connect(off.destination);src.start();const x=(await off.startRendering()).getChannelData(0).slice();
      if(me!==turn)return;
      const s=item(),t=performance.now();await wake();if(me!==turn)return;
      const r=await call({type:"hear",samples:x,sentences:[...new Set([s.model,c.natural(s.model)])]});if(me!==turn)return;
      samples=x;out=r;out.wait=Math.round(performance.now()-t);out.secs=x.length/R;api.last={ms:r.ms,wait:out.wait,secs:out.secs};
      st=r.none?"silencio":"pronta";
      tries++;
      if(!r.none){
        const Z=c.D().ses,level=tier(s.id);r.ok=root.SpeechCore.passes(r,root.SpeechCore.LEVELS[level]);r.weak=r.other&&!r.ok?null:weak(r,level);learn(M(),r,s.id,c.now(),r.weak);
        Z.fala=Z.fala||{};if(r.ok||!Z.fala[s.id])Z.fala[s.id]=r.ok?[]:["x"];                  // [] = frase clara
        if(r.weak&&M().w[keyOf(r.weak.show)])Z.volta=[...new Set([...(Z.volta||[]),keyOf(r.weak.show)])];c.save();
      }
    }catch(e){if(me!==turn)return;st="falhou";}
    c.render();
  }
  function own(){
    mute();if(!samples)return;c.hush();
    const a=new AudioContext(),b=a.createBuffer(1,samples.length,root.SpeechCore.RATE),s=a.createBufferSource();b.copyToChannel(samples,0);s.buffer=b;s.connect(a.destination);s.onended=()=>{a.close().catch(()=>{});if(playing===s)playing=null;};s.start();playing=s;
  }
  function clear(){turn++;close();mute();samples=out=null;st="pronto";tries=0;}
  const item=()=>{const Z=c.D().ses;return c.by(Z.items[Z.i].id);};

  /* telas: tudo no centro, no mesmo desenho dos outros exercícios */
  const quiet='<p class="en-sm fala-priv">Sua voz não sai deste aparelho.</p>',LOOK="fala-tela";
  const plain=t=>t.replace(/[.,!?;:]+$/,"");
  const SIGN={ok:'<path d="M5 13l4 4L19 7"/>',again:'<path d="M4 5v5h5M4.600 10a8 8 0 1 1 .4 5"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 3.500-6 7-6s6 2 7 6"/>'},sign=n=>`<svg class="en-ic" viewBox="0 0 24 24" aria-hidden="true">${SIGN[n]}</svg>`;
  const two=(a,b)=>`<div class="en-two">${a}${b}</div>`,btn=(a,t,main,id="")=>`<button class="en-btn ${main?"en-go":""}" data-a="${a}" ${id}>${t}</button>`;
  const FAIL={damaged:"O pacote chegou com defeito e não foi guardado. Tente de novo.",room:"Não coube neste aparelho. Libere espaço e tente de novo.",network:"A internet caiu. O que já chegou fica guardado."};
  function pack(){
    const x=P(),v=pct(x),half=x.got>0,head=`<h1>${x.ready?"Falar está pronto":"Treine a sua fala"}</h1>`,full=(a,b)=>[a,b,"",0,LOOK];
    const drop=`<button class="en-btn en-wide ${wipe?"en-warn":""}" data-a="falaapaga">${wipe?`Apagar o pacote de ${SIZE()}? Toque de novo`:x.ready?`Apagar o pacote (${SIZE()})`:"Apagar o que já chegou"}</button>`;
    if(x.ready)return full(`${head}<p>O pacote de voz está neste aparelho e funciona sem internet.</p>${quiet}${drop}`,go("falar","Começar"));
    if(x.error==="absent")return full(`${head}<p class="en-note" role="alert">O treino de fala ainda não está disponível. Não é problema do seu aparelho nem da sua internet.</p><p>O resto do curso funciona normalmente. Você pode ver aqui de novo outro dia.</p><button class="en-btn en-wide" data-a="falabaixa">Ver se já está disponível</button>`,go("exit","Voltar ao curso"));
    return full(`${head}<p>Leia frases em voz alta e veja o que ficou claro e o que dá para melhorar.</p><p>Baixe o pacote de voz uma vez, de preferência no <span class="en-one">Wi-Fi</span>: <b>${SIZE()}</b>. Depois funciona sem internet, e dá para apagar quando quiser.</p>${quiet}${x.running||half?`<div class="en-meter" role="progressbar" aria-label="Baixando" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><i class="fala-bar" style="width:${v}%"></i></div><p class="en-sm fala-pct" role="status">${x.running?v>=100?"Conferindo o pacote…":`Baixando: ${v}%`:`Pausado em ${v}%`}</p>`:""}${x.error?`<p class="en-note" role="alert">${x.error==="network"&&!half?"O pacote não chegou. Confira a internet e tente de novo.":FAIL[x.error]}</p>`:""}${half&&!x.running?drop:""}`,
      x.running?'<button class="en-btn en-wide" data-a="falapara">Pausar</button>':go("falabaixa",half?"Continuar a baixar":`${x.error?"Tentar de novo":"Baixar"} (${SIZE()})`));
  }
  const SAY={pronto:"Toque e fale",abrindo:"Abrindo o microfone…",ouvindo:"Pode falar…",pensando:"Um instante…",silencio:["Não ouvi bem","Chegue mais perto e fale de novo."],negado:["O microfone está desligado","Libere em Permissões, nos ajustes do app, ou siga sem falar."],ausente:["Este aparelho não tem microfone","O resto do curso continua igual."],ocupado:["O microfone está ocupado","Feche o outro app que está usando e tente de novo."],cortou:["O som foi interrompido","Fale a frase de novo."],falhou:["Não deu certo desta vez","Fale a frase de novo."]};
  function screen(Z,it){
    const s=c.by(it.id),hard=M().hard===1;
    if(st==="pronta"&&out)return result(s);
    const busy=st==="ouvindo"||st==="abrindo",say=SAY[st],tired=tries>=3&&!busy&&st!=="pensando";
    const body=`<div class="fala-cols"><div class="fala-txt">${c.seg("falamodo",[["en","Ler em inglês"],["pt","Traduzir"]],hard?"pt":"en","Como treinar")}
      <div class="fala-frase"><p class="en-sm">${hard?"Diga em inglês":"Leia em voz alta"}</p>${hard?`<h2 class="en-pt">${esc(s.pt)}</h2>`:`<h2 class="en-pt" lang="en">${esc(s.model)}</h2><p class="en-mut">${esc(s.pt)}</p>`}</div>${c.voice()&&!hard?c.player(s.model):""}</div>
      <div class="fala-rec"><button class="fala-mic ${busy?"on":""}" data-a="${st==="ouvindo"?"falafim":"falagrava"}" ${st==="pensando"||st==="abrindo"?"disabled":""} aria-label="${st==="ouvindo"?"Parar de gravar":"Falar"}">${ic(st==="ouvindo"?"stop":"mic")}</button><div class="fala-aviso" role="status">${typeof say==="string"?`<p>${say}</p>`:`<p><b>${say[0]}</b></p><p>${say[1]}</p>`}</div>${st==="negado"&&root.LanceNotify?.openSettings?'<button class="en-btn en-wide" data-a="falaajustes">Abrir os ajustes do app</button>':""}</div></div>`;
    return [body,tired?go("falapula","Continuar"):'<button class="en-btn en-wide" data-a="falapula">Pular</button>',"",0,LOOK];
  }
  function result(s){
    const w=out.weak,name=w?plain(w.show):"",end=!out.ok&&tries>=3,voice=c.voice();
    const [h,sub]=out.ok?w?["Muito bem!","Deu para entender a frase."]:["Excelente!","A frase ficou clara."]:end?["Bom treino!","Esta frase fica mais fácil a cada vez. Siga em frente."]:["Quase!","Tente mais uma vez."];
    const said=out.words.map(x=>{const t=plain(x.show);return `<button class="fala-w ${x===w?"foco":x.state==="nao"?"fraca":""}" data-a="${voice?"say":"falanada"}" data-x="${esc(t)}" data-v="slow" aria-label="${esc(t)}${x===w?", para melhorar":""}${voice?". Ouvir":""}" lang="en">${esc(x.show)}</button>`;}).join(" ");
    const hear=voice?`<button class="en-btn" data-a="say" data-x="${esc(w?name:s.model)}" ${w?`data-v="slow" aria-label="Ouvir ${esc(name)}"`:""}>${ic("ear")}<span>Ouvir${w&&name.length<9?` <span lang="en">${esc(name)}</span>`:""}</span></button>`:"",mine=samples?`<button class="en-btn" data-a="falaminha">${sign("me")}Minha voz</button>`:"";
    const body=`<div class="fala-cols fala-res ${out.ok||end?"ok":"quase"}"><div class="fala-topo"><span class="fala-sinal">${end?ic("go"):sign(out.ok?"ok":"again")}</span><h2 tabindex="-1">${h}</h2><p class="en-mut">${sub}</p></div>
      <div class="fala-txt"><p class="fala-said" lang="en">${said}</p>${M().hard===1?`<p class="en-mut">${esc(s.pt)}</p>`:""}${w?`<div class="fala-dica"><b>Para melhorar: <span lang="en">${esc(name)}</span></b><p>${md(tip(name)||"Ouça e repita só esta palavra.")}</p></div>`:""}${hear||mine?`<div class="${hear&&mine?"en-two":"fala-um"}">${hear}${mine}</div>`:""}</div></div>`;
    return [body,out.ok||end?two(btn("falasegue","Continuar",1,'id="enNext"'),btn("falagrava","Falar de novo")):two(btn("falagrava","Falar de novo",1),btn("falasegue","Continuar")),"",0,LOOK];
  }
  function report(Z){
    const r=Object.values(Z.fala||{}),all=r.filter(l=>!l.length).length,bad=(Z.volta||[]).filter(w=>M().w[w]);
    return [`<div class="fala-topo"><span class="fala-sinal">${sign("ok")}</span><h1>${r.length?`${all} de ${r.length} ${r.length===1?"frase clara":"frases claras"}`:"Nenhuma frase falada"}</h1><p class="en-mut">${r.length?"Falar todo dia, um pouco, é o que mais ajuda.":"Tente de novo quando puder falar em voz alta."}</p></div>${bad.length?`<div class="fala-dica"><b>Para treinar amanhã</b><p lang="en">${bad.map(esc).join(", ")}</p></div>`:""}`,go("finish","Concluir"),"",1,LOOK];
  }
  const tutor=()=>{const l=can()?Object.entries(M().w).sort((a,b)=>b[1].bad-a[1].bad).slice(0,8):[];return l.length?`<section class="en-list-sec"><h2>Palavras para falar</h2><div class="en-tiles">${l.map(([w])=>`<span class="en-chip" lang="en">${esc(w)}</span>`).join("")}</div><button class="en-btn" data-a="falar">Treinar a fala</button></section>`:"";};
  const spokenIn=u=>Object.keys(M().done).filter(id=>id.split(".")[0]===u.id).length;
  const step=u=>can()?[["mic","Falar",ask()?`${Math.min(20,spokenIn(u))} de 20 frases em voz alta`:"Opcional: treine a sua fala",Math.min(1,spokenIn(u)/20),"falar"]]:[];
  /* o tutor traz de volta uma vez por dia, só para quem já treina a fala */
  function back(){
    if(!can()||!ask())return null;const m=M(),l=due(m,c.now());if(!l.length||m.day===new Date(c.now()).toDateString())return null;
    return {h:"Falar de novo",why:`${l.length===1?"Uma palavra":l.length+" palavras"} para melhorar: *${l.slice(0,3).join(", ")}*.`,b:"Falar",art:"listen",go:()=>act.falar()};
  }
  const act={
    falar(_,selected){
      if(!can())return;if(!ask()){wipe=false;packs().dismiss(PACK);c.setView({k:"fala"});return;}
      const m=M(),t=c.now(),ids=selected||due(m,t).map(w=>m.w[w].id);
      return c.loadAll(ids.map(id=>id.split(".")[0])).then(()=>{const available=c.all(),pool=selected?available.filter(s=>selected.includes(s.id)):c.unit().S;
        const l=selected?pool:choose(m,pool,available,c.D().size,t);
        if(!l.length){c.begin("Falar",[]);return;}
        m.day=new Date(t).toDateString();clear();c.begin("Falar",l.map(s=>({k:"say",id:s.id})));wake().catch(()=>{});});
    },
    falapacote(){wipe=false;packs().dismiss(PACK);c.setView({k:"fala"});},
    falabaixa(){wipe=false;packs().start(PACK);},falapara(){packs().pause(PACK);},
    falaapaga(){if(!wipe){wipe=true;return;}wipe=false;sleep();return packs().erase(PACK);},
    falagrava(){record();},falafim(){mic?.stop?.("fim");},falaminha(){own();},falanada(){},
    falaajustes(){root.LanceNotify.openSettings("restricted");},// a tela do Android com os dados e as permissões do app
    falamodo(b){M().hard=b.dataset.m==="pt"?1:0;const n=tries;clear();tries=n;},
    falapula(){clear();c.next();},falasegue(){clear();c.next();}
  };
  /* chamado a cada desenho da tela: fora do exercício não sobra microfone, som nem reconhecedor */
  function at(on){const Z=c.D().ses,now=on?Z.i+"/"+Z.items.length:"";if(now===where)return;where=now;clear();if(!on)sleep();}
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&where){const lost=mic||st==="abrindo"||st==="pensando";close();mute();if(lost){turn++;st="pronto";}c.render();}});
  addEventListener("pagehide",()=>{clear();sleep();});
  const api={screen,pack,report,tutor,step,back,act,at,can,busy:()=>Boolean(mic||can()&&P().running),ready:()=>can()&&ask(),get state(){return st;},get result(){return out;},last:null};
  return api;
}
root.EnglishSpeech={PACK,attach,tip,tier,weak,learn,due,choose,memory,keyOf,can};
if(typeof module!=="undefined")module.exports=root.EnglishSpeech;
})(typeof window!=="undefined"?window:globalThis);
