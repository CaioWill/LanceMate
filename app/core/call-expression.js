/* SPDX-License-Identifier: AGPL-3.0-only */
/* Expressão na ligação, sem tela: o som da voz vira abertura de boca, e o texto vira cara. Nada é sorteado. */
(function(root){
"use strict";
/* ---- o som: um pedaço de 512 amostras entra, saem {n: força 0 a 1, a: abertura 0 a 1, r: quanto é "o" ou "u", 0 a 1} ----
   A força é medida contra o ponto mais alto desta voz há pouco, porque umas falam mais baixo do que outras.
   "o" e "u" quase não têm som acima de 1000 Hz; "s" e "f" quase só têm som agudo e abrem pouco. */
function ouvido(taxa){
 const k=1-Math.exp(-2*Math.PI*1000/taxa);let alto=.22,antes=0;
 return {le(p,agora){
  let q=0,g=0,x1=0,x2=0,troca=0,ant=0;for(const x of p){q+=x*x;x1+=k*(x-x1);x2+=k*(x1-x2);g+=x2*x2;if((x>=0)!==(ant>=0))troca++;ant=x;}
  const f=Math.min(1,Math.sqrt(q/p.length)*6),dt=Math.min(.2,Math.max(0,(agora-antes)/1000));antes=agora;
  alto=Math.max(f,.22,alto-(alto-.22)*(1-Math.exp(-dt/2.5)));
  if(f<.02)return {n:f,a:0,r:0};
  const grave=q>0?g/q:0,agudo=troca/p.length*taxa/2>2600,v=f/alto;
  return {n:f,a:v<.13?0:agudo?.2:Math.min(1,Math.pow((v-.13)/.87,.8)),r:agudo?0:Math.min(1,Math.max(0,(grave-.55)/.25))};}};
}
/* ---- o movimento da boca ----
   a = altura (segue o som), l = largura (acompanha devagar, para não pular a cada sílaba), r = redonda, f = sorrindo ao falar, s = sorriso de descanso.
   Falando, a boca fechada é a neutra, na largura em que estava. O sorriso volta quando a fala acaba ou depois de uma pausa longa. */
const PAUSA=700;
function labios(){
 const B={a:0,l:0,r:0,f:0,s:0},A={a:0,r:0,f:0,s:0};let fala=false,ouviu=0;
 const vai=(k,x,h,ms,max=1)=>{let d=(x-B[k])*(1-Math.exp(-h/ms));const m=h/max;d=Math.max(-m,Math.min(m,d));B[k]+=d;if(Math.abs(x-B[k])<.004)B[k]=x;};
 const quieta=t=>!fala||t-ouviu>PAUSA;
 return {B,A,quieta,
  som(a,r,t){if(!fala){fala=true;ouviu=t;}if(a>0)ouviu=t;A.a=a;if(a>0)A.r=r;},cala(){fala=false;A.a=0;A.r=0;},
  /* h = quanto tempo passou, em ms. Devolve se ainda falta chegar */
  passo(h,t){const q=quieta(t),s=q?A.s:0;
   vai("a",A.a,h,A.a>B.a?34:48,85);vai("l",q?0:Math.max(A.a,B.a),h,(q?0:Math.max(A.a,B.a))>B.l?90:q?110:420,220);
   vai("r",q?0:A.r,h,110,260);vai("f",A.f,h,160,400);vai("s",s,h,s>B.s?130:70,s>B.s?300:170);
   return B.a!==A.a||B.s!==s||B.f!==A.f||(q?B.l!==0||B.r!==0:B.r!==A.r||Math.abs(B.l-Math.max(A.a,B.a))>.004);},
  /* sem animação: vai direto */
  direto(aberta,sorri){B.a=B.l=aberta?.4:0;B.r=0;B.s=aberta?0:sorri;}};
}
/* ---- o texto ---- */
const RISO=/\b(ha|(ha){2,}|lol|hilarious)\b|\b(so|too|very|that'?s|is) funny\b/i,ADMIRA=/^(oh[, ]+|wait[, ]+)?((wow|whoa|no way|oh my)\b|(really|for real|seriously|what|no)[!?]+$)|\b(amazing|incredible|unbelievable)\b/i,
 PENA=/\b(i'?m|i am) (so |very |really )*sorry\b(?!,? (i'?m|the line|i (missed|didn'?t)))|\boh no\b|\b(that|this|it)('?s| is| sounds| hurts| must be) (so |very |really |a bit )*(hard|sad|heavy|not easy|difficult|a lot)\b|\bpoor \w+|\bhurts\b|\bnot alone\b|\bbe kind to yourself\b|\bi hear you\b|\bi understand\b/i,
 GOSTO=/!|\b(love|loved|like|liked|nice|great|good|cool|fun|happy|glad|beautiful|perfect|sweet|delicious|jokes?|funny|laugh\w*|silly|thanks?|thank you|welcome)\b/i,LEVE=/\b(burn\w*|toast|rice|lost a game|late|shoe|sandwich|cookies?)\b/i;
/* a cara dela em cada frase. Conversa séria não tem riso nem espanto */
function frase(t,serio=false){
 if(serio)return /\?\s*$/.test(t)&&!PENA.test(t)?"atenta":"preocupada";
 if(PENA.test(t)&&!RISO.test(t)&&!LEVE.test(t))return "preocupada";
 if(RISO.test(t))return "riso";if(ADMIRA.test(t))return "surpresa";
 if(/\?\s*$/.test(t))return "atenta";return GOSTO.test(t)?"feliz":"neutra";
}
const DOR=/\b(died|passed away|funeral|cancer|accident)\b|(\b(is|was|am|are|got|feel|feels)|'s|'m|'re) (very |really |so |a (little|bit) )?(sick|ill|sad|lonely|alone|in (the |a )?hospital)\b|\ba (little|bit) sad\b|\blost (my|her|his) (job|mother|father|mom|dad|dog|cat|friend|baby|home|house)\b|\bi miss (my|him|her|them)\b/i;
/* o que a pessoa disse muda a cara antes da resposta */
function reage(t,triste=false){
 if(!t)return triste?"preocupada":"atenta";if(/\b(ha(ha)+|lol|kk+|joke|funny)\b|^ha\b/i.test(t)&&!/\b(not|isn't|never) funny\b|\b(died|dead|sick|hospital|cry\w*|sad)\b/i.test(t))return "riso";if(triste||DOR.test(t))return "preocupada";
 if(/\b(i (won|passed|did it|got (a|the|my) (new )?(job|car|house|dog|cat|baby))|my birthday|married|pregnant|first time)\b/i.test(t))return "surpresa";
 return "pensando";
}
/* em que frase está a palavra número i */
const frases=t=>{const r=[];let k=0;for(const x of t.match(/[^.!?]+[.!?]*/g)||[]){const n=x.trim().split(/\s+/).filter(Boolean).length;if(n){r.push({ate:k+n,t:x.trim()});k+=n;}}return r;};
root.ExpressaoChamada={ouvido,labios,PAUSA,frase,reage,frases};
if(typeof module!=="undefined")module.exports=root.ExpressaoChamada;
})(typeof window!=="undefined"?window:globalThis);
