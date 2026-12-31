/* SPDX-License-Identifier: AGPL-3.0-only */
/* Motor da ligação: junta a IA, o ouvido e a voz. Não desenha nada: avisa a tela por funções.
   aviso.chamando() .atendeu() .diz(textoAteAqui) .vez() .som(0 a 1) .pensa(disse) .fim(resultado) .erro(motivo) */
(function(root){
"use strict";
/* som na memória como arquivo, para tocar mais devagar no mesmo tom */
function wav(p,sr){const b=new DataView(new ArrayBuffer(44+p.length*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)b.setUint8(o+i,s.charCodeAt(i));};w(0,"RIFF");b.setUint32(4,36+p.length*2,true);w(8,"WAVEfmt ");b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,"data");b.setUint32(40,p.length*2,true);for(let i=0;i<p.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,p[i]))*32767,true);return new Blob([b],{type:"audio/wav"});}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function cria({ia,abreIA=async()=>{},fechaIA=()=>{},abreVoz,abreOuvido,tap="core/english-speech-tap.js",mudo=false,robo=null,nota=()=>{}}){
 let ctx=null,saida=null,olho=null,tts=null,W=null,voz="",c=null,viva=false,vez=0,fim=0,falando=0,fila=Promise.resolve(),mic=null,manda=null,para=null,aviso={},ultima="",inicio=0,sessao=0,folga=.22;
 /* ---- IA ---- */
 const cerebro={antes:"<think></think>",para(){try{this.ab.abort();}catch(e){}},async aquece(p){await this.completa(p,{max:1,temperatura:0});},
  async completa(prompt,o){const ab=new AbortController();this.ab=ab;
   let x="",fora=false,um=0,n=0;const t0=performance.now();
   try{await ia({prompt,n_predict:o.max,temperature:o.temperatura,top_p:.92,min_p:.05,repeat_penalty:1.07,repeat_last_n:160,cache_prompt:true,id_slot:0,seed:o.semente,grammar:o.gramatica,logit_bias:o.proibe?o.proibe.map(x=>[x,false]):undefined,stream:true,stop:["<|im_end|>","<|im_start|>"]},
    {signal:ab.signal,parte(t){x+=t;n++;if(!um)um=performance.now()-t0;if(o.olha&&!fora&&o.olha(x)===false){fora=true;ab.abort();}}});}catch(e){if(!fora)throw e;}
   nota("ia",JSON.stringify({pedido:o.max,primeira:Math.round(um),pedacos:n,ms:Math.round(performance.now()-t0)}));return x;}};
 /* ---- voz: as frases entram numa fila e tocam sem buraco ---- */
 async function lenta(texto,vel,eu){
  const P=[];let n=0;for await(const x of tts.stream(texto,{voice:voz})){if(eu!==vez)return;P.push(x);n+=x.length;}
  const o=new Float32Array(n);let k=0;for(const x of P){o.set(x,k);k+=x.length;}
  const u=URL.createObjectURL(wav(o,tts.sampleRate)),a=new Audio(u);a.preservesPitch=true;a.playbackRate=vel;ctx.createMediaElementSource(a).connect(olho);
  await new Promise((ok,no)=>{const v=setInterval(()=>{if(eu!==vez){a.pause();clearInterval(v);ok();}},80);a.onended=()=>{clearInterval(v);ok();};a.onerror=()=>{clearInterval(v);no(new Error("voz lenta"));};a.play().catch(no);});URL.revokeObjectURL(u);}
 function fala(texto,vel=1){const eu=vez;falando++;const t0=performance.now();let prim=0;
  fila=fila.then(async()=>{if(eu!==vez)return;const t1=performance.now();let feito=0,furos=0;if(vel<1)return lenta(texto,vel,eu);
   for await(const pcm of tts.stream(texto,{voice:voz})){if(eu!==vez)break;if(!prim){prim=performance.now()-t0;nota("voz",Math.round(prim));}
    const b=ctx.createBuffer(1,pcm.length,tts.sampleRate);b.getChannelData(0).set(pcm);const s=ctx.createBufferSource();s.buffer=b;s.connect(olho);const h=ctx.currentTime;if(fim<h+.02){if(feito){furos++;folga=Math.min(.7,folga+.12);}fim=h+folga;}s.start(fim);tocando.add(s);s.onended=()=>tocando.delete(s);fim+=b.duration;feito+=b.duration;}
   nota("falou",JSON.stringify({s:+feito.toFixed(1),ms:Math.round(performance.now()-t1),furos}));
   fim+=c&&c.estado.lento?.6:.14;}).catch(e=>nota("erro voz",String(e))).finally(()=>{falando--;});return fila;}
 const tocando=new Set(),calou=async()=>{while(falando>0||ctx.currentTime<fim-.02)await espera(40);};
 function cala(){vez++;fim=0;tts&&tts.cala&&tts.cala();for(const s of tocando)try{s.stop();}catch(e){}tocando.clear();}
 /* o som que está saindo agora, para a boca e a legenda */
 function mede(){const eu=sessao,a=new Float32Array(512),le=root.ExpressaoChamada.ouvido(ctx.sampleRate),anda=t=>{if(eu!==sessao)return;olho.getFloatTimeDomainData(a);const b=le.le(a,t);aviso.som&&aviso.som(b.n,false,b);requestAnimationFrame(anda);};anda(performance.now());}
 /* ---- ouvido ---- */
 let nid=0;const esp=new Map(),pede=(m,tr=[])=>new Promise((ok,no)=>{const id=++nid;esp.set(id,[ok,no]);W.postMessage({id,...m},tr);});
 async function abreSaida(){const velha=ctx,x=ctx=new AudioContext();fim=0;if(velha)velha.close();olho=x.createAnalyser();olho.fftSize=512;saida=x.createGain();saida.gain.value=mudo?0:1;olho.connect(saida).connect(x.destination);await x.resume();}
 async function abreMic(eu){
  if(mic)return true;let fluxo;
  /* o microfone vem antes da saída: aberta depois dele, ela é som de conversa, e o botão de viva-voz manda nela. Aberta antes, é som de vídeo, e não muda de lugar */
  if(!robo)try{fluxo=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});}catch(e){nota("sem microfone",e.name);}
  /* a pessoa desistiu enquanto o Android perguntava: o microfone não fica aberto */
  if(eu!==sessao){fluxo?.getTracks().forEach(t=>t.stop());return false;}
  await abreSaida();if(robo){const d=ctx.createMediaStreamDestination(),F=await Promise.all(robo.map(u=>fetch(u).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))));let k=0;const z=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.0004;z.connect(g).connect(d);z.start();mic={robo(){const b=ctx.createBufferSource();b.buffer=F[k++%F.length];b.connect(d);b.start(ctx.currentTime+.7);}};fluxo=d.stream;}else if(fluxo)mic={};else return false;
  mic.s=fluxo;  await ctx.audioWorklet.addModule(tap);const n=new AudioWorkletNode(ctx,"speech-tap",{numberOfOutputs:0});ctx.createMediaStreamSource(fluxo).connect(n);
  n.port.onmessage=()=>{};/* vazio de propósito: sem isto o som de antes da vez entra na primeira fala */
  mic.n=n;return true;}
 function fechaMic(){if(mic){mic.s.getTracks().forEach(t=>t.stop());mic=null;}}
 const em16=(p,sr)=>{let n=0;for(const x of p)n+=x.length;const a=new Float32Array(n);let k=0;for(const x of p){a.set(x,k);k+=x.length;}const r=sr/16000,m=Math.floor(n/r),o=new Float32Array(m);for(let i=0;i<m;i++){const j=i*r,e=Math.floor(j),f=Math.min(n,Math.ceil(j+r));let q=0,z=0;for(let y=e;y<f;y++){q+=a[y];z++;}o[i]=q/z;}return o;};
 function escuta(){return new Promise(ok=>{
  const sr=ctx.sampleRate,e=root.SpeechCore.listener(sr,{quiet:[0,1.35,1.2,1,.9][c.nivel],wait:14,max:25}),P=[];let cedo=null,cedoEm=0,acabou=false;
  const larga=()=>{acabou=true;if(mic)mic.n.port.onmessage=()=>{};para=null;};para=()=>{if(!acabou){larga();ok(null);}};if(mic.robo)mic.robo();
  mic.n.port.onmessage=({data})=>{if(acabou)return;P.push(data);const st=e.push(data);aviso.som&&aviso.som(Math.min(1,e.level*8),true);
   if(st==="fala"){const q=e.time-e.last;if(q>.45&&(!cedo||cedoEm<e.last)){cedoEm=e.last;const x=em16(P,sr);cedo=pede({tipo:"ouve",som:x},[x.buffer]).catch(()=>null);cedo.then(r=>{if(r&&r.texto&&!acabou)c.adianta(r.texto);});}}
   if(st==="nada"){larga();ok({texto:"",conf:1});}
   if(st==="fim"){larga();const x=cedo&&cedoEm>=e.last-.03?null:em16(P,sr);(x?pede({tipo:"ouve",som:x},[x.buffer]):cedo).then(r=>ok(r||{texto:"",conf:0}),()=>ok({texto:"",conf:0}));}};});}
 /* ---- a chamada ---- */
 const FALAS=[],serio=()=>Boolean(c&&(c.estado.cuidado>0||c.estado.luto));/* conversa triste: a cara não ri */
 async function turno(texto,conf){const t0=performance.now(),junta=[];let pr=0;if(texto)FALAS.push({texto,conf});aviso.pensa&&aviso.pensa(texto);
  const eu=sessao,r=await c.ouve(texto,{conf,aoFalar:x=>{if(eu!==sessao)return;if(!pr)pr=performance.now()-t0;junta.push(x);ultima=junta.join(" ");aviso.diz&&aviso.diz(ultima,false,serio());fala(x);}});
  if(eu!==sessao||!r)return null;aviso.livre&&aviso.livre();if(!junta.length){aviso.diz&&aviso.diz(r.texto,false,serio());fala(r.texto,r.vel||1);}ultima=r.texto;nota("troca",JSON.stringify({texto,tipo:r.tipo,resposta:r.texto,ms:Math.round(pr||performance.now()-t0)}));
  await calou();return r;}
 function acaba(r){
  if(!viva)return;viva=false;sessao++;cala();para&&para();fechaMic();const s=c.resumo();nota("reprovas",JSON.stringify({geradas:c.estado.geradas,prontas:c.estado.prontas,remendos:c.estado.remendos||0,l:c.estado.reprovas}));
  aviso.fim&&aviso.fim({motivo:s.motivo,ms:Date.now()-inicio,falas:s.falas,palavras:s.palavras,diferentes:s.diferentes,socorro:r&&r.socorro||"",melhor:root.MelhorChamada?root.MelhorChamada.escolhe(FALAS):[],lembra:s.motivo==="terminou"?c.lembra().catch(()=>[]):Promise.resolve([])});}
 /* abre a voz e o ouvido antes: chamado quando a pessoa escolhe com quem falar, para o telefone tocar pouco */
 let abrindo=null,abrindoK="",feita=null;
 /* a conversa também fica pronta antes: a IA lê o pedido inteiro enquanto a voz e o ouvido abrem */
 function monta({pessoa,minutos=5,unidade=1,livre=false,perguntas=null,memoria=[]}){const Q=root.PessoasChamada,k=JSON.stringify([pessoa,minutos,unidade,livre,perguntas,memoria]);if(feita&&feita.k===k)return feita;if(feita&&!viva)cerebro.para();
  const t0=performance.now(),n=root.Chamada.cria({cerebro,unidade,temas:root.TemasChamada,tema:livre?Q.LIVRE:perguntas?{...root.TemasChamada[unidade-1],perguntas,curso:true}:null,memoria,...Q.paraMotor(pessoa,minutos)}),f=feita={k,c:n};f.p=Promise.resolve(abreIA()).then(()=>feita===f?n.toca():null).then(()=>nota("aqueceu",Math.round(performance.now()-t0)));f.p.catch(()=>{if(feita===f)feita=null;});return f;}
 function prepara(pessoa,unidade=1,o=null){if(o&&!viva)monta({...o,pessoa,unidade});const Q=root.PessoasChamada,d=Q.pausaVoz(unidade),k=Q.P[pessoa].voz+d;if(abrindo&&abrindoK===k)return abrindo;abrindoK=k;
  const t0=performance.now(),p=abrindo=Promise.all([ouvidoPronto(),abreVoz(Q.P[pessoa].voz,d),abreIA()]).then(([,t])=>{nota("preparou",Math.round(performance.now()-t0));return t;});p.catch(()=>{if(abrindo===p)abrindo=null;});return p;}
 let ouvidoP=null;function ouvidoPronto(){return ouvidoP=ouvidoP||(async()=>{W=await abreOuvido();W.onmessage=({data})=>{const e=esp.get(data.id);esp.delete(data.id);if(e)data.ok?e[0](data):e[1](new Error(data.erro));};await pede({tipo:"abre",base:W.base,fios:2});await pede({tipo:"ouve",som:new Float32Array(32000)});})().catch(e=>{ouvidoP=null;throw e;});}
 async function liga({pessoa,minutos=5,unidade=1,livre=false,perguntas=null,memoria=[],avisos}){
  aviso=avisos||{};const eu=++sessao;FALAS.length=0;const t0=performance.now(),Q=root.PessoasChamada,p=Q.P[pessoa];aviso.chamando&&aviso.chamando();
  try{
   voz=p.voz;
   const f=monta({pessoa,minutos,unidade,livre,perguntas,memoria});tts=await prepara(pessoa,unidade);if(eu!==sessao)return;
   const temMic=await abreMic(eu);if(eu!==sessao){fechaMic();return;}
   await f.p;if(eu!==sessao){return;}c=f.c;feita=null;
   const falta=1800-(performance.now()-t0);if(falta>0)await espera(falta);if(eu!==sessao)return;
   nota("atendeu",Math.round(performance.now()-t0));viva=true;inicio=Date.now();const o=c.atende();aviso.atendeu&&aviso.atendeu({semMicrofone:!temMic});ultima=o.texto;aviso.diz&&aviso.diz(ultima);aviso.livre&&aviso.livre();mede();await fala(ultima);await calou();
   while(viva&&eu===sessao){
    const botao=new Promise(ok=>{manda=ok;});aviso.vez&&aviso.vez({ultima,semMicrofone:!mic});
    const r=await(mic?Promise.race([escuta(),botao]):botao);if(!viva||eu!==sessao)return;manda=null;
    if(r&&r.acao){para&&para();if(r.acao==="ouve"){await fala(r.texto,.88);await calou();continue;}if(r.acao==="devagar")c.estado.lento=true;aviso.diz&&aviso.diz(ultima,true);aviso.livre&&aviso.livre();await fala(ultima,r.acao==="devagar"?.78:.94);await calou();continue;}
    if(!r)continue;const x=await turno(r.texto,r.conf??1);if(x&&x.fim)return acaba(x);if(!x)return;}
  }catch(e){if(eu!==sessao)return;nota("ERRO",e.stack||e);tomba(String(e&&e.message||e));}}
 /* parou por defeito: quem já tinha falado vê que caiu, com o que disse; antes disso, a ligação não abriu */
 function tomba(erro){feita=null;if(viva&&FALAS.length){c.desliga("caiu");return acaba();}viva=false;sessao++;cala();para&&para();fechaMic();aviso.erro&&aviso.erro(erro);}
 /* o programa que pensa parou sozinho */
 function cai(){if(viva)tomba("parou");}
 /* na lista de pessoas: a IA e o ouvido servem para as seis, então já vão abrindo */
 const adianta=()=>Promise.all([abreIA(),ouvidoPronto()]).catch(()=>{});
 return {liga,prepara,adianta,cai,
  desliga(){cerebro.para();if(viva){c.desliga();acaba();}else{sessao++;cala();fechaMic();}},
  repete(){manda&&manda({acao:"repete"});},devagar(){manda&&manda({acao:"devagar"});},ouve(texto){manda&&manda({acao:"ouve",texto});},
  escreve(texto){if(manda){para&&para();manda({texto,conf:1});}},
  /* fecha tudo: ao sair da tela, ao receber ligação de verdade, ao apagar a tela */
  solta(){this.desliga();abrindo=null;feita=null;fechaIA();ouvidoP=null;if(W){W.terminate();W=null;}if(ctx){ctx.close();ctx=null;olho=null;}},
  get viva(){return viva;}};
}
root.LigacaoMotor={cria};
})(window);
