/* SPDX-License-Identifier: AGPL-3.0-only */
/* As telas da ligação, no desenho aprovado pelo Caio em 23/12. Não conhece a IA: fala com o motor e devolve o que aconteceu ao curso. */
(function(root){
"use strict";
const I=(d,c="")=>`<svg class="lig-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic={volta:I('<path d="m15 5-7 7 7 7"/>'),fone:I('<path d="M6.500 3.500h3l1.600 4.300-2 1.600a12 12 0 0 0 5.500 5.500l1.600-2 4.300 1.600v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>'),som:I('<path d="M5 9.500v5h3.500L13 18V6L8.500 9.500zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),mic:I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'),rep:I('<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>'),dev:I('<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>'),aj:I('<path d="M9.500 18.500h5M10.500 21.500h3M8.500 15a6 6 0 1 1 7 0c-.6.500-1 1.200-1 2h-5c0-.8-.4-1.500-1-2z"/>'),ok:I('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),nao:I('<path d="M12 7v6M12 17h.01"/><circle cx="12" cy="12" r="9"/>'),ex:I('<path d="M12 6v8M12 18h.01"/>'),dado:I('<path d="M4 8h3c5 0 5 8 10 8h3M4 16h3c1.600 0 2.700-.8 3.500-2M13.500 10c.8-1.200 1.900-2 3.500-2h3M17.500 5l3 3-3 3M17.500 13l3 3-3 3"/>'),vai:I('<path d="M5 12h14M13 6l6 6-6 6"/>')};
const esc=t=>String(t).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[x]);
/* o={raiz, motor, unidade, nomeUnidade, amostra(id)=>url, pacote:{estado,progresso,baixa,pausa,avalia}, memoria(id), aoFim(r), aoRever(frase), aoRelatar(ctx), aoSair(),
   alto:{comeca(), troca(ligado), acaba()}} */
function cria(o){
 const el=o.raiz,G=root.Gente,Q=root.PessoasChamada,D=Q.P;el.classList.add("lig");
 const E=root.ExpressaoChamada,calmo=()=>root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||document.documentElement.dataset.motion==="off";
 let tela="",quem=Q.porUnidade[o.unidade]||"maya",minutos=5,livre=Boolean(o.livre),relogio=0,toca=null,ajuda=false,ultima="",antes="",cara=null,visual={},serio=false,partes=[],parte=-1;
 /* medido antes de a IA abrir: depois, a memória que falta é a dela */
 let aperto="",demora=0;const pronto=()=>o.pacote.estado()==="pronto";
 const $=s=>el.querySelector(s),nome=()=>D[quem].nome,R=(...a)=>G.foto(...a);
 /* a roupa e o fundo mudam a cada ligação, sem repetir os da última */
 const sorteia=()=>{const n=G.versoes(quem),l=[...Array(n).keys()].filter(v=>v!==(visual[quem]?.v??o.visto?.(quem)));visual[quem]={v:l[Math.floor(Math.random()*l.length)],usado:false};},v=()=>{if(!visual[quem])sorteia();return visual[quem].v;};
 const rosto=(onde,vb,lado)=>{cara?.para();cara=G.vivo($(onde),quem,{v:v(),vb,lado,calmo:calmo()});};
 const topo=(t,v)=>`<header class="lig-topo">${v?`<button type="button" aria-label="Voltar" data-a="${v}">${ic.volta}</button>`:"<i></i>"}<b>${t}</b><i></i></header>`;
 const T={
  porta(){const p=o.pacote,a=p.avalia(),serve=a.resposta==="sim",b=p.estado()==="baixando"||p.estado()==="pausado";
   const l=a.resposta==="não"?a.motivos.map(m=>`<p class="nao">${ic.nao}${esc(m)}</p>`):[`<p>${ic.ok}Seu aparelho aguenta</p>`,...(serve?[`<p>${ic.ok}Tem espaço: usa 1,2 GB</p>`]:a.motivos.map(m=>`<p class="nao">${ic.nao}${esc(m)}</p>`)),`<p>${ic.ok}Baixe no Wi-Fi, uma vez só</p>`];
   return `${topo("Ligação","sai")}<div class="lig-rola"><div class="lig-trio">${R("zoe",{boca:"riso",olhos:"sorrindo"},"80 20 240 400")}${R("clari",{},"80 40 240 400")}${R("finn",{boca:"fala"},"80 40 240 400")}</div><h1 tabindex="-1">Converse em inglês, por voz</h1><p class="m">Um personagem te liga, pergunta e escuta. Quem responde é uma inteligência artificial, não uma pessoa, e ela pode errar. Tudo acontece dentro do aparelho: nada é gravado nem enviado.</p><div class="lig-ck">${l.join("")}</div>${p.erro&&p.erro()?`<p role="alert"><b>${({absent:"A ligação ainda não está disponível para baixar. Não é problema do seu aparelho nem da sua internet.",damaged:"Um pedaço chegou com defeito e não foi guardado. Tente de novo.",room:"Não coube neste aparelho. Libere espaço e tente de novo."})[p.erro()]||"A internet caiu. O que já chegou fica guardado: toque para continuar."}</b></p>`:""}${b?`<div class="lig-bloco" role="status"><h2 id="ligPct"></h2><div class="lig-barra"><i id="ligBar"></i></div><p class="m">Pode sair daqui. Se parar, continua de onde estava.</p></div>`:""}</div><div class="lig-pe">${b?`<button type="button" class="quiet" data-a="pausa">${p.estado()==="pausado"?"Continuar":"Pausar"}</button>`:`${serve?`<button type="button" class="go" data-a="baixa">Baixar</button>`:""}<button type="button" class="quiet" data-a="sai">${a.resposta==="não"?"Voltar":"Agora não"}</button>`}</div>`;},
  escolher(){return `${topo("Ligação","sai")}<div class="lig-rola"><h1 tabindex="-1">Com quem você quer falar?</h1><p class="m">São personagens com inteligência artificial, não pessoas. Podem errar.</p>${aperto?`<p class="lig-aperto">${ic.nao}${esc(aperto)}</p>`:""}<div class="lig-gente">${Object.keys(D).map(p=>`<button type="button" class="p" data-q="${p}">${R(p,{},"0 0 400 400","xMidYMin meet")}<span><strong>${D[p].nome}</strong><small>${D[p].pt.faz}</small></span></button>`).join("")}</div></div><div class="lig-pe"><button type="button" class="go" data-q="?">${ic.dado}Escolhe por mim</button></div>`;},
  pessoa(){const c=D[quem];return `${topo("","escolher")}<div class="lig-rola"><div class="lig-cara lig-vivo"><button type="button" class="ouvir" data-a="amostra">${ic.som}Ouvir a voz</button></div><div class="lig-bloco perto"><h1 tabindex="-1">${c.nome}, ${c.idade} anos</h1><p>${c.pt.frase}</p></div><div class="lig-bloco"><h2 id="ligTe">Tempo</h2><div class="lig-seg" role="group" aria-labelledby="ligTe">${[3,5,10].map(t=>`<button type="button" data-t="${t}" aria-pressed="${minutos===t}">${t} min</button>`).join("")}</div></div></div><div class="lig-pe"><button type="button" class="go" data-a="liga">${ic.fone}Ligar</button></div>`;},
  chamando(){return `<div class="lig-anel lig-vivo"></div><div class="lig-cham"><h1 tabindex="-1">${nome()}</h1><p role="status">Chamando<span class="pontos" aria-hidden="true"><u></u><u></u><u></u></span></p><button type="button" class="des" aria-label="Cancelar a ligação" data-a="cancela">${ic.fone}</button></div>`;},
  conversa(){return `<div class="lig-palco lig-vivo"></div><div class="lig-placa"><b>${nome()}</b><span id="ligRel" aria-hidden="true">0:00</span></div><button type="button" class="lig-aviso" aria-label="Avisar um problema nesta conversa" data-a="relata">${ic.ex}</button>${viva()}<div class="lig-nota" role="status"></div><section class="lig-folha"><div class="lig-fala" aria-live="polite"></div><div class="lig-botoes"><button type="button" class="bt" data-a="repete" data-vez>${ic.rep}Repetir</button><button type="button" class="bt" data-a="devagar" data-vez>${ic.dev}Devagar</button><span class="mic" aria-hidden="true">${ic.mic}</span><button type="button" class="bt" data-a="ajuda" data-vez>${ic.aj}Ajuda</button><button type="button" class="bt off x" data-a="desliga">${ic.fone}Desligar</button></div></section>`;},
  fim(r){
   if(r.socorro)return `${topo("")}<div class="lig-rola meio"><h1 tabindex="-1">Você não está sozinho</h1><p>${r.socorro==="abuso"?"Se alguém está te machucando, a culpa não é sua, e tem gente pronta para ajudar.":"O que você sente importa. Conversar com alguém agora pode ajudar."}</p><div class="lig-ck">${(r.socorro==="abuso"?[["Disque 100","crianças, adolescentes e idosos"],["Ligue 180","mulheres"],["190","se há perigo agora"]]:[["188","CVV, de graça, a qualquer hora"],["192","SAMU, se há perigo agora"]]).map(([a,b])=>`<p><b>${a}</b> ${b}</p>`).join("")}</div></div><div class="lig-pe"><button type="button" class="go" data-a="sai">Fechar</button></div>`;
   const s=Math.round(r.ms/1000),m=r.melhor[0],ruim=r.motivo==="avacalhou",caiu=r.motivo==="caiu"||r.motivo==="sumiu",curto=r.falas<3;
   const titulo=ruim?"A ligação terminou":caiu?"A ligação caiu":curto?"Até a próxima!":"Boa conversa!",linha=ruim?`${nome()} não gostou do jeito da conversa.`:caiu?"Acontece. Pode ligar de novo quando quiser.":curto?`${nome()} espera a sua próxima ligação.`:`${nome()} gostou de falar com você.`;
   return `${topo("")}<div class="lig-rola"><div class="lig-mini">${R(quem,{v:v(),...(ruim?{boca:"ouve"}:caiu||curto?{}:{boca:"riso",olhos:"sorrindo"})},"70 50 260 260")}</div><h1 tabindex="-1">${titulo}</h1><p class="m">${linha}</p><div class="lig-num"><div><b>${s/60|0}:${String(s%60).padStart(2,"0")}</b><span>de conversa</span></div><div><b>${r.falas}</b><span>${r.falas===1?"fala sua":"falas suas"}</span></div><div><b>${r.diferentes}</b><span>${r.diferentes===1?"palavra":"palavras"}</span></div></div>${m&&!ruim?`<h2>Um jeito melhor de dizer</h2><div class="lig-tr"><s lang="en">${esc(m.antes)}</s><b lang="en">${m.marca?esc(m.depois).replace(new RegExp(`(^|[^a-z'])(${esc(m.marca).replace(/[^\w' ]/g,"")})(?![a-z'])`,"i"),"$1<mark>$2</mark>"):esc(m.depois)}</b><small>${esc(m.porque)}</small></div><p class="m">Ela fica guardada no seu Tutor.</p>`:""}</div><div class="lig-pe"><button type="button" class="go" data-a="sai">Pronto</button><button type="button" class="quiet" data-a="liga">Ligar de novo</button></div>`;},
  erro(){return `${topo("","pessoa")}<div class="lig-rola meio"><div class="lig-mini">${R(quem,{v:v(),boca:"ouve"},"70 50 260 260")}</div><h1 tabindex="-1">A ligação não abriu</h1><p class="m">Feche outros aplicativos e tente de novo. Se continuar, reinicie o aparelho.</p></div><div class="lig-pe"><button type="button" class="go" data-a="liga">Tentar de novo</button><button type="button" class="quiet" data-a="sai">Voltar ao curso</button></div>`;}
 };
 /* viva-voz: onde a voz sai agora. {out:"speaker"|"ear"|"headset", choice}; sem microfone ou ponte não há controle */
 let alto=null,notaEm=0;
 const rotulo=x=>x.out==="headset"?"Som no fone":x.choice?"Viva-voz":x.out==="speaker"?"Viva-voz · única saída":"Saída de áudio";
 function viva(){if(!alto)return"";const on=alto.out==="speaker";return `<button type="button" class="lig-alto" data-a="alto" aria-pressed="${on}" aria-label="${rotulo(alto)}">${ic.som}</button>`;}
 function anota(t){const n=$(".lig-nota");if(!n)return;n.textContent=t;n.classList.add("on");clearTimeout(notaEm);notaEm=setTimeout(()=>{n.classList.remove("on");n.textContent="";},2200);}
 /* fone que chega ou sai no meio da conversa */
 function saida(x){
  const b=$(".lig-alto");
  if(!b||!alto)return;
  const era=alto;alto=x;
  b.setAttribute("aria-pressed",String(x.out==="speaker"));
  b.setAttribute("aria-label",rotulo(x));
  if(era.out!==x.out)anota(x.out==="headset"?"O som foi para o fone":x.out==="speaker"?"Viva-voz ligado":x.out==="ear"?"Viva-voz desligado":"Verifique a saída de áudio");
 }
 function trocaAlto(){
  if(!alto)return;
  if(alto.out==="headset")return anota("Com o fone, o som sai nele");
  if(!alto.choice)return anota(alto.out==="speaker"?"Este aparelho só tem viva-voz":"Não há outra saída de áudio");
  const era=alto.out;
  try{
   const x=o.alto.troca(era!=="speaker");
   saida(x);
   if(x.out===era)anota(x.failed?"Não foi possível trocar a saída":"Aguardando a troca de áudio");
  }catch(_){anota("Não foi possível trocar a saída");}
 }
 const calaAlto=()=>{if(alto){alto=null;o.alto.acaba();}};
 /* chamando em pé, a pessoa ocupa a tela toda; deitado, ela fica do lado, no mesmo corte da conversa. Girar no meio troca o corte */
 const deitado=root.matchMedia?.("(orientation:landscape) and (min-width:640px)"),corte=()=>deitado?.matches?["22 0 356 480","xMidYMid slice"]:["62 0 276 598","xMidYMin slice"];
 deitado?.addEventListener?.("change",()=>{if($(".lig-anel"))cara?.corta(...corte());});
 const quieta=()=>{clearInterval(relogio);toca?.para();ajuda=false;cara?.para();cara=null;};
 const onde={pessoa:()=>rosto(".lig-cara","0 32 400 345"),chamando:()=>rosto(".lig-anel",...corte()),conversa:()=>rosto(".lig-palco","22 0 356 480")};
 function ver(t,x){tela=t;quieta();if(t==="pessoa"&&visual[quem]?.usado)sorteia();el.innerHTML=T[t](x);onde[t]?.();const h=$("h1");if(h)h.focus({preventScroll:true});if(t==="porta"){antes=o.pacote.estado()+(o.pacote.erro?o.pacote.erro():"");barra();}if(t==="pessoa")prepara();if(t==="escolher"&&o.motor.adianta)o.motor.adianta();}
 const lembra=()=>o.memoria?o.memoria(quem):[],prepara=()=>{if(o.motor.prepara)Promise.resolve(o.motor.prepara(quem,o.unidade,{minutos,livre,perguntas:o.perguntas,memoria:lembra()})).catch(()=>{});};
 function barra(){const h=$("#ligPct");if(!h)return;const p=Math.round(o.pacote.progresso()*100);h.textContent=(o.pacote.estado()==="pausado"?"Pausado em ":"Baixando, ")+p+"%";$("#ligBar").style.width=p+"%";}
 const vezDela=v=>{const f=$(".lig-folha");if(!f)return;f.classList.toggle("vez",v);el.querySelectorAll("[data-vez]").forEach(b=>{b.setAttribute("aria-disabled",String(!v));});};
 let letraEm=0,falaDela=false,passou=0,calada=0;
 /* a cara de cada frase chega junto com a voz dela */
 const noLugar=i=>{const k=partes.findIndex(p=>i<p.ate);if(k<0||k===parte)return;parte=k;cara?.nova();cara?.cara(E.frase(partes[k].t,serio));};
 function legenda(t){ultima=t;const f=$(".lig-fala");if(!f)return;const w=t.split(" ");const n=f.querySelectorAll("i").length;if(f.dataset.k!=="dela"||!n){f.dataset.k="dela";f.innerHTML='<p class="en" lang="en"></p>';passou=0;calada=0;parte=-1;}
  partes=E.frases(t);
  const p=f.querySelector("p");for(let i=p.children.length;i<w.length;i++){if(i)p.append(" ");const x=document.createElement("i");x.textContent=w[i];p.append(x);}f.classList.toggle("longa",t.length>90);}
 function suaVez(){const riu=falaDela&&parte>=0&&E.frase(partes[parte]?.t||"",serio)==="riso";falaDela=false;vezDela(true);cara?.cala();cara?.ritmo(false);if(riu)cara?.ri();else cara?.cara(serio?"preocupada":"feliz");const f=$(".lig-fala");if(!f)return;f.querySelectorAll("i").forEach(x=>x.classList.add("on"));const sem=suaVez.sem;f.dataset.k="vez";f.classList.remove("longa");
  const escreve=`<form class="lig-esc"><input type="text" lang="en" enterkeyhint="send" autocomplete="off" autocapitalize="sentences" maxlength="160" aria-label="Escreva em inglês" placeholder="${sem?"Escreva em inglês":"Ou escreva em inglês"}"><button aria-label="Enviar">${ic.vai}</button></form>`;
  if(ajuda){f.innerHTML=`<p class="m">Duas ideias. Fale do seu jeito.</p><div class="lig-ideias">${root.IdeiasChamada.ideias(ultima,root.TemasChamada).map(x=>/\.\.\./.test(x)?`<span lang="en">${esc(x)}</span>`:`<button type="button" lang="en" data-a="ideia">${ic.som}<span>${esc(x)}</span></button>`).join("")}</div>${escreve}`;}
  else f.innerHTML=`<p class="pergunta" lang="en">${esc((ultima.match(/[^.!?]+\?/g)||[ultima]).pop().trim())}</p>${sem?escreve:`<div class="lig-onda" aria-hidden="true">${"<u></u>".repeat(9)}</div><p class="eu">Sua vez, pode falar</p>`}`;}
 function som(n,meu,b){
  if(meu){if(n>.18&&!serio)cara?.cara("atenta");const u=el.querySelectorAll(".lig-onda u");if(u.length)u.forEach((x,i)=>{x.style.height=8+Math.round(24*n*(.45+.55*Math.abs(Math.sin(performance.now()/90+i*1.7))))+"px";});return;}
  if(!falaDela)return;if(b)cara?.boca(b);const t=performance.now();if(t-letraEm<70)return;const dt=t-letraEm;letraEm=t;
  /* a frase acende no ritmo da voz: só anda quando há som */
  const l=el.querySelectorAll(".lig-fala .en i"),leva=x=>130+x.textContent.length*42;
  /* depois de uma pausa na voz, a conta é acertada pela pontuação mais próxima */
  if(n<=.05)calada+=dt;else{if(calada>=130&&passou>0){let q=0,perto=1000,vai=passou;for(const x of l){q+=leva(x);const d=Math.abs(q-passou);if(/[.,!?]$/.test(x.textContent)&&d<perto){perto=d;vai=q;}}passou=vai;}calada=0;passou+=Math.min(200,dt);}
  let k=0,q=0;for(;k<l.length;k++){q+=leva(l[k]);if(q>passou+260)break;}l.forEach((x,i)=>{if(i<=k)x.classList.add("on");});if(n>.05)noLugar(Math.min(k,l.length-1));}
 function pensa(disse){vezDela(false);falaDela=false;cara?.cala();cara?.ritmo(true);{const k=E.reage(disse,serio||root.Chamada.triste(disse));if(k==="pensando")cara?.pensa();else if(k==="riso")cara?.ri();else cara?.cara(k);}const f=$(".lig-fala");if(!f)return;f.dataset.k="eu";f.innerHTML=disse?`<p class="m">Você disse</p><p class="eu" lang="en">${esc(disse)}</p>`:`<p class="m">Não deu para ouvir</p>`;}
 function liga(){
  if(visual[quem]?.usado)sorteia();serio=false;ver("chamando");
  /* em aparelho com pouca memória a IA leva até uns 45 s para abrir: quem espera precisa saber que não travou */
  clearTimeout(demora);demora=setTimeout(()=>{const p=$(".lig-cham p");if(tela==="chamando"&&p)p.textContent="Ainda abrindo. Pode levar até um minuto neste aparelho.";},12000);
  o.motor.liga({pessoa:quem,minutos,unidade:o.unidade,livre,perguntas:o.perguntas,memoria:lembra(),avisos:{
   atendeu(x){suaVez.sem=x.semMicrofone;alto=o.alto&&!x.semMicrofone?o.alto.comeca():null;visual[quem].usado=true;o.viu?.(quem,visual[quem].v);ver("conversa");vezDela(false);const t0=Date.now();relogio=setInterval(()=>{const s=(Date.now()-t0)/1000|0,r=$("#ligRel");if(r)r.textContent=(s/60|0)+":"+String(s%60).padStart(2,"0");},500);},
   diz(t,denovo,s=serio){serio=s;if(denovo){const f=$(".lig-fala");if(f)f.dataset.k="";}vezDela(false);falaDela=true;legenda(t);},
   /* a IA acabou de pensar nesta resposta: agora o rosto pode ter todos os quadros sem tirar processador dela */
   livre(){cara?.ritmo(false);},
   vez(x){suaVez.sem=x.semMicrofone;ajuda=false;suaVez();},pensa,som,
   fim(r){calaAlto();ver("fim",r);if(o.aoFim)o.aoFim({...r,pessoa:quem});if(r.melhor[0]&&o.aoRever)o.aoRever(r.melhor[0]);r.lembra.then(l=>{if(l.length&&o.guarda)o.guarda(quem,l);});},
   erro(){calaAlto();ver("erro");}}});}
 /* "Ouvir a voz": a boca segue o som da gravação, pela mesma conta da ligação */
 function amostra(){let c=null,fonte=null,fim=false;const eu=toca={para(){if(fim)return;fim=true;if(toca===eu)toca=null;try{fonte?.stop();}catch(e){}c?.close();cara?.cala();cara?.cara("feliz");}};
  (async()=>{c=new AudioContext();const b=await c.decodeAudioData(await(await fetch(o.amostra(quem))).arrayBuffer());if(fim)return;
   const olho=c.createAnalyser(),g=c.createGain(),a=new Float32Array(512),le=E.ouvido(c.sampleRate);olho.fftSize=512;g.gain.value=o.mudo?0:1;fonte=c.createBufferSource();fonte.buffer=b;fonte.connect(olho).connect(g).connect(c.destination);fonte.onended=()=>eu.para();await c.resume();if(fim)return;fonte.start();
   const anda=t=>{if(fim)return;olho.getFloatTimeDomainData(a);cara?.boca(le.le(a,t));requestAnimationFrame(anda);};requestAnimationFrame(anda);})().catch(()=>eu.para());}
 el.addEventListener("submit",e=>{e.preventDefault();const v=e.target.querySelector("input")?.value.trim();if(v)o.motor.escreve(v);});
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.getAttribute("aria-disabled")==="true")return;const d=b.dataset;
  if(d.q){const l=Object.keys(D);if(d.q==="?"){const outros=l.filter(x=>x!==quem);quem=outros[Math.floor(Math.random()*outros.length)];}else quem=d.q;return ver("pessoa");}
  if(d.t){minutos=+d.t;for(const x of b.parentElement.children)x.setAttribute("aria-pressed",String(x===b));prepara();return;}
  switch(d.a){
   case"sai":o.motor.desliga();tela="";quieta();el.innerHTML="";return o.aoSair&&o.aoSair();
   case"escolher":case"pessoa":return ver(d.a);
   case"baixa":o.pacote.baixa();return ver("porta");case"pausa":o.pacote.pausa();return ver("porta");
   case"amostra":return toca?toca.para():amostra();
   case"liga":return liga();case"cancela":o.motor.desliga();return ver("pessoa");
   case"repete":return o.motor.repete();case"devagar":return o.motor.devagar();
   case"ajuda":ajuda=!ajuda;return suaVez();case"ideia":return o.motor.ouve(b.textContent.trim());
   case"desliga":return o.motor.desliga();case"alto":return trocaAlto();
   case"relata":return o.aoRelatar&&o.aoRelatar({pessoa:quem,trecho:ultima});}});
 return {saida,abre(){aperto=pronto()&&o.pacote.ligando?.()||"";ver(o.pacote.estado()==="pronto"?"escolher":"porta");},progresso:()=>{if(tela!=="porta")return;const agora=o.pacote.estado()+(o.pacote.erro?o.pacote.erro():"");if(o.pacote.estado()==="pronto")ver("escolher");else if(agora!==antes)ver("porta");else barra();},convida(id){quem=id;ver("pessoa");},/* o app saiu da frente antes de atenderem: a chamada não continua sozinha */larga(){if(tela==="chamando")ver("pessoa");},fecha(){quieta();o.motor.desliga();el.innerHTML="";},get tela(){return tela;},get cara(){return cara?.estado;}};
}
root.LigacaoTela={cria};
})(window);
