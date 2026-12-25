/* SPDX-License-Identifier: AGPL-3.0-only */
/* O rosto de quem liga. Os desenhos estão em call-art.js; aqui eles são montados e se mexem: só boca, olhos e sobrancelhas.
   foto() é parada. vivo() são três folhas: atrás, rosto e cabelo da frente. Só a do meio é redesenhada, e só quando algo muda. */
(function(root){
"use strict";
const A=root.ArteGente||(typeof require!=="undefined"?require("./call-art.js"):null);
/* o jeito de cada rosto: sob = quanto a sobrancelha se move; feliz = quanto a fala sorri; riso = quanto dura o riso, em ms;
   descanso = a boca de quem espera; pisca = de quantos a quantos segundos; espaco = quantas falas entre um riso aberto e outro */
const JEITO={
 maya:{sob:1,feliz:.4,riso:900,descanso:"sorri",pisca:[2.2,5],espaco:1},kai:{sob:1.1,feliz:.35,riso:800,descanso:"sorri",pisca:[2.4,5.4],espaco:1},
 zoe:{sob:1.25,feliz:.6,riso:1100,descanso:"sorri",pisca:[1.8,4.4],espaco:0},finn:{sob:.8,feliz:.5,riso:900,descanso:"sorri",pisca:[3,6.5],espaco:1},
 clari:{sob:.6,feliz:.15,riso:750,descanso:"ouve",pisca:[3.4,7],espaco:4},diego:{sob:1.2,feliz:.5,riso:1200,descanso:"sorri",pisca:[2,4.8],espaco:0}};
const CARA={neutra:["normal","abertos","",0],feliz:["normal","abertos","sorri",1],atenta:["atenta","abertos","",0],pensando:["pensando","abertos","ouve",0],surpresa:["surpresa","surpresos","ouve",0],preocupada:["preocupada","abertos","ouve",0],riso:["normal","sorrindo","sorri",2]};
const COR=/#[0-9a-fA-F]{3,6}\b/g,OLHOS=["abertos","meio","fechados","sorrindo","surpresos"],L=62,D=106,T=138;let serie=0;
/* a peça na versão v: as mesmas formas com outras cores, e às vezes um enfeite no fim */
const peca=(p,k,v)=>{const x=A[p],q=v&&x.v2[v-1]?.[k];return q?x[k].replace(COR,c=>q[0][c]||c)+(q[1]||""):x[k];};
const unico=(s,n)=>s.replace(/(\bid=["']|url\(#)/g,"$1g"+n+"-");
/* números em décimos -> curva */
const curva=(n,i,f)=>{let s="M"+Math.round(n[i])/10+" "+Math.round(n[i+1])/10+"C";for(i+=2;i<f;i+=2)s+=Math.round(n[i])/10+" "+Math.round(n[i+1])/10+" ";return s;};
const entre=(a,b,t)=>t<=0?a:t>=1?b:a.map((x,i)=>x+(b[i]-x)*t);
const sobr=n=>curva(n,0,L)+"Z"+curva(n,L,2*L)+"Z";
/* A boca é uma só, sempre inteira: fechada, aberta e sorrindo são os mesmos pontos em outro lugar.
   a = altura, l = largura, r = arredondada, f = sorrindo ao falar, s = o sorriso de descanso; tudo de 0 a 1 */
const passos=["ouve","meia","fala","bem"],em=[0,.3,.65,1],tudoDe=(x,k)=>x.gm?[...x.b[k],...x.gm[k]]:x.b[k];
function aberta(x,a,r,f){
 a=Math.min(1,Math.max(0,a));let i=a>=em[2]?2:a>=em[1]?1:0;const y=k=>tudoDe(x,k);let n=entre(y(passos[i]),y(passos[i+1]),(a-em[i])/(em[i+1]-em[i]));
 if(r>0)n=entre(n,entre(y("ouve"),y("o"),Math.min(1,a*1.7)),r);if(f>0)n=entre(n,entre(y("ouve"),y("riso"),Math.min(1,a*1.4)),f);return n;}
const meio=n=>{let a=1e9,b=-1e9;for(let i=1;i<L;i+=6){a=Math.min(a,n[i]);b=Math.max(b,n[i]);}return (a+b)/2;};
function forma(p,{a,l=a,r=0,f=0,s=0}){
 const x=A[p];let n=aberta(x,a,r,f);if(l!==a){const w=aberta(x,l,r,f);n=n.map((v,i)=>i<T&&i%2===0?w[i]:v);}
 /* cada desenho aberto tem o meio numa altura: metade dessa diferença sai, para a boca crescer no lugar em vez de descer */
 const desce=(meio(n)-meio(x.b.ouve))*.5;n=n.map((v,i)=>i<T&&i%2?v-desce:v);
 return s>0?entre(n,tudoDe(x,"sorri"),s):n;}
/* o vão entre os lábios escurece conforme abre; fechada, é tudo lábio; no sorriso de dentes, clareia */
const tom=(x,a,s=0)=>{const h=(c,i)=>parseInt(c.slice(i,i+2),16),m=c=>c.length===4?"#"+[...c.slice(1)].map(y=>y+y).join(""):c,vai=(u,v,t)=>"#"+[1,3,5].map(i=>Math.round(h(u,i)+(h(v,i)-h(u,i))*t).toString(16).padStart(2,"0")).join(""),c=vai(m(x.cb[3]),m(x.cb[0]),Math.min(1,a/.1));return s>0&&x.cw?vai(c,m(x.cw),Math.min(1,s*1.6)):c;};
const bigode=n=>`translate(${n[139].toFixed(2)} ${n[140].toFixed(2)}) scale(${n[141].toFixed(3)} ${n[142].toFixed(3)})`;
const desenha=(p,n,cor)=>{const x=A[p],l=curva(n,0,L)+"Z";return `<clipPath id="boca"><path class="bl" d="${l}"/></clipPath><path class="bl bi" fill="${cor}" d="${l}"/><g clip-path="url(#boca)"><path class="bt" fill="${x.cb[2]}" d="${curva(n,D,T)}"/><path class="bd" fill="${x.cb[1]}" d="${curva(n,L,D)}"/></g><path class="bl bc" fill="none" stroke="${x.cb[3]}" stroke-width="${(n[138]/10).toFixed(1)}" stroke-linejoin="round" d="${l}"/>`;};
const POSE={meia:{a:.3},fala:{a:.65},bem:{a:1},o:{a:1,r:1},riso:{a:1,f:1},ouve:{a:0},sorri:{a:0,s:1}};
function rosto(p,{olhos="abertos",sob="normal",boca="sorri"},tudo){
 const x=A[p],q=POSE[boca],n=forma(p,q),mais=(c,s,v)=>s?`<g class="${c}" style="opacity:${v}">${s}</g>`:"";
 return (tudo?OLHOS.map(k=>`<g class="ol" data-k="${k}"${k===olhos?"":' style="display:none"'}>${x.o[k]}</g>`).join(""):x.o[olhos])+`<path class="sb" fill="${x.cs}" d="${sobr(x.s[sob])}"/>`
  +(tudo?mais("bq",x.q,1)+mais("bk",x.k,q.s||0)+`<g class="ba">${desenha(p,n,tom(x,q.a,q.s))}</g>`+mais("bv",x.v,0):(q.a?desenha(p,n,x.cb[0]):x.l[boca])+(boca==="riso"&&x.v||""))+(x.g?`<g class="bg" transform="${bigode(n)}">${x.g}</g>`:"");}
const tras=(p,v)=>peca(p,"f",v)+peca(p,"t",v)+peca(p,"c",v)+peca(p,"r",v);
const DESCE={clari:18}; /* o rosto dela fica mais alto: o recorte sobe junto */
const janela=(p,vb)=>{const q=vb.split(" ").map(Number);if(q[1])q[1]-=DESCE[p]||0;return q.join(" ");};
const folha=(vb,lado,c,s)=>`<svg${c?` class="${c}"`:""} viewBox="${vb}" preserveAspectRatio="${lado}" aria-hidden="true">${s}</svg>`;
const foto=(p,o={},vb="0 0 400 480",lado="xMidYMid slice")=>folha(janela(p,vb),lado,"",unico(tras(p,o.v||0)+rosto(p,o,false)+peca(p,"h",o.v||0),++serie));

/* ---------- o rosto que se mexe ---------- */
function vivo(el,p,{v=0,vb="0 0 400 480",lado="xMidYMid slice",calmo=false}={}){
 const x=A[p],J=JEITO[p],n=++serie,q=janela(p,vb),rep=J.descanso;
 el.insertAdjacentHTML("afterbegin",folha(q,lado,"cam",unico(tras(p,v),n+"a"))+folha(q,lado,"cam cara",unico(rosto(p,{boca:rep},true),n+"b"))+folha(q,lado,"cam",unico(peca(p,"h",v),n+"c")));
 const c=el.querySelector(":scope>.cara"),um=s=>c.querySelector(s),todos=s=>[...c.querySelectorAll(s)],ol=Object.fromEntries(todos(".ol").map(e=>[e.dataset.k,e])),
  sb=um(".sb"),bq=um(".bq"),bk=um(".bk"),bi=um(".bi"),bl=todos(".bl"),bd=um(".bd"),bt=um(".bt"),bc=um(".bc"),bv=um(".bv"),bg=um(".bg"),iris=todos(".ir");
 const lab=root.ExpressaoChamada.labios(),{B,A:alvo}=lab;let S=x.s.normal,Sa=S,olho="abertos",quer="abertos",cara="neutra",falando=false,fim=false,quadro=0,antes=0,passo=33,leve=false,desdeLeve=0,faltam=0,rindo=0,desde=99,forte=0,media=.3;const relogios=new Set();
 const depois=(f,ms)=>{const t=setTimeout(()=>{relogios.delete(t);if(!fim)f();},ms);relogios.add(t);return t;};
 const mostraOlho=k=>{if(k===olho)return;ol[olho].style.display="none";ol[k].style.display="";olho=k;};
 /* a boca parada de cada cara: quem escuta ou se preocupa não sorri */
 const sorri=()=>(CARA[cara][2]||(cara==="atenta"?"ouve":rep))==="sorri"?1:0;
 let piscando=false;
 function pisca(ate=quer){if(leve&&ate===olho&&performance.now()-desdeLeve<1500)return;if(calmo){mostraOlho(ate);return;}if(piscando)return;piscando=true;mostraOlho("meio");depois(()=>{mostraOlho(ate==="sorrindo"?"sorrindo":"fechados");if(ate==="sorrindo"){piscando=false;return;}depois(()=>{mostraOlho("meio");depois(()=>{piscando=false;mostraOlho(quer);},40);},65);},45);}
 function olhos(k){if(k===quer)return;const era=quer;quer=k;if(piscando)return;if(era==="sorrindo"||k==="sorrindo")pisca(k);else mostraOlho(k);}
 const olha=dx=>iris.forEach(e=>{e.style.transition=leve?"none":"";e.style.transform=dx?`translateX(${dx}px)`:"";});
 const pinta=()=>{const f=forma(p,B),l=curva(f,0,L)+"Z",cor=tom(x,B.a,B.s);for(const e of bl)e.setAttribute("d",l);bi.setAttribute("fill",cor);bd.setAttribute("d",curva(f,L,D));bt.setAttribute("d",curva(f,D,T));bc.setAttribute("stroke-width",(f[138]/10).toFixed(1));if(bg)bg.setAttribute("transform",bigode(f));
  if(bq)bq.style.opacity=(1-Math.min(1,B.a*2.2)).toFixed(2);if(bk)bk.style.opacity=B.s.toFixed(2);if(bv)bv.style.opacity=Math.min(1,B.f*B.l*1.5).toFixed(2);};
 function anda(t){quadro=0;if(fim)return;const dt=t-antes;if(dt<passo-4){quadro=requestAnimationFrame(anda);return;}antes=t;
  /* a IA está lendo a frase: cada desenho atrasa a primeira palavra dela, então a cara nova chega em três */
  if(leve&&!falando){const k=1/Math.max(1,faltam--);for(const [n,x] of [["a",0],["l",0],["r",0],["f",alvo.f],["s",alvo.s]])B[n]=k===1?x:B[n]+(x-B[n])*k;S=S.map((y,i)=>y+(Sa[i]-y)*k);forte=0;pinta();sb.setAttribute("d",sobr(S));if(k<1)quadro=requestAnimationFrame(anda);return;}
  const h=Math.min(120,dt),vai=(a,b,ms)=>a+(b-a)*(1-Math.exp(-h/ms));let mexe=false;
  if(lab.passo(h,t))mexe=true;pinta();
  forte=vai(forte,0,260);const a=Sa,b=forte>.03?entre(a,entre(x.s.normal,x.s.atenta,J.sob),forte*.5):a;let longe=0;for(let i=0;i<S.length;i+=9)longe=Math.max(longe,Math.abs(S[i]-b[i]));
  if(longe>1.5){S=S.map((y,i)=>vai(y,b[i],75));sb.setAttribute("d",sobr(S));mexe=true;}
  if(mexe)quadro=requestAnimationFrame(anda);}
 const acorda=()=>{if(!quadro&&!fim){antes=performance.now()-passo;quadro=requestAnimationFrame(anda);}};
 function veste(k){const [s,o,,f]=CARA[k];cara=k;faltam=3;Sa=entre(x.s.normal,x.s[s],s==="preocupada"?Math.max(.75,Math.min(1,J.sob)):J.sob);olhos(o==="surpresos"&&J.sob<.7?"abertos":o);if(k!=="pensando")olha(0);alvo.f=f===2?Math.max(.75,J.feliz):f*J.feliz;
  alvo.s=sorri();if(calmo){S=Sa;sb.setAttribute("d",sobr(S));lab.direto(B.a>0,alvo.s);pinta();}else acorda();}
 const M={
  /* uma cara por vez. O riso aberto de quem é discreto é raro: nas outras vezes vira sorriso */
  cara(k){if(k==="riso"){if(desde<J.espaco)k="feliz";else desde=0;}if(k!==cara)veste(k);},
  nova(){desde++;},
  /* cada pedaço de som que sai do alto-falante */
  boca({a,r}){const t=performance.now();falando=true;lab.som(a,r,t);if(calmo){const on=!lab.quieta(t)&&(a>0||B.a>0&&t-(M.ouviu||0)<260);if(a>0)M.ouviu=t;if(on!==B.a>0||!on&&B.s!==(lab.quieta(t)?alvo.s:0)){lab.direto(on,lab.quieta(t)?alvo.s:0);pinta();}return;}
   media+=(a-media)*.04;if(a>.8&&a>media*1.5&&forte<.2)forte=1;if(a>0||B.a>0||B.s!==(lab.quieta(t)?alvo.s:0))acorda();},
  cala(){falando=false;faltam=3;lab.cala();if(calmo){lab.direto(false,alvo.s);pinta();}else acorda();},
  /* ri calado, com os olhos, e volta: a boca só abre com som */
  ri(){if(calmo||falando)return;clearTimeout(rindo);const era=cara;M.cara("riso");if(cara!=="riso")return;rindo=depois(()=>{if(cara==="riso")veste(era==="riso"?"feliz":era);},J.riso);},
  pensa(){M.cara("pensando");if(calmo)return;depois(()=>{if(cara==="pensando")olha(5.6);},260);depois(()=>{if(cara==="pensando")olha(-5.6);},3200);},
  /* a IA está pensando: menos quadros, para não tirar processador dela */
  ritmo(menos){if(menos&&!leve){desdeLeve=performance.now();faltam=3;}leve=menos;passo=menos?66:33;if(!menos&&!calmo)acorda();},
  corta(novo,l){for(const s of el.querySelectorAll(":scope>.cam")){s.setAttribute("viewBox",janela(p,novo));s.setAttribute("preserveAspectRatio",l);}},
  para(){fim=true;cancelAnimationFrame(quadro);for(const t of relogios)clearTimeout(t);relogios.clear();},
  get estado(){return {cara,olho,aberta:B.a>0,...B,quadro:Boolean(quadro)};}};
 if(!calmo){const [i,j]=J.pisca,proxima=()=>depois(()=>{pisca();if(Math.random()<.12)depois(()=>pisca(),260);proxima();},(i+(j-i)*Math.random())*1000);proxima();}
 lab.direto(false,alvo.s=sorri());pinta();
 return M;
}
root.Gente={JEITO,foto,vivo,forma,versoes:p=>1+A[p].v2.length};
if(typeof module!=="undefined")module.exports=root.Gente;
})(typeof window!=="undefined"?window:globalThis);
