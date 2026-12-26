/* SPDX-License-Identifier: AGPL-3.0-only */
/* Antes de baixar qualquer coisa: o aparelho aguenta a chamada?
   Entram fatos que o Android dá de graça e um teste de 2 segundos feito na hora. Nada sai do aparelho. */
"use strict";
(function(root){
const PRECISA={android:29,memTotal:5500,memLivre:1300,espaco:2600,nota:.5,bateria:15,ligando:1800};
/* ligando: em 25/12/2026, no tablet de 6 GB, a IA e a página ocuparam 1,8 GB. Com menos do que isso livre a ligação abre, mas cada resposta levou uns 14 s */
/* .55 a .6 foi um tablet de 6 GB com a economia de energia ligada: seis ligações inteiras, resposta em 1,5 a 3 s */
/* nota: 1 = igual a um Galaxy A35 (o aparelho em que a chamada foi medida). fatos em MB. */
function avalia(f,nota){
 const nao=[],agora=[];
 if(f.android&&f.android<PRECISA.android)nao.push("O Android deste aparelho é antigo demais para a chamada.");
 if(f.arm64===false||f.dotprod===false)nao.push("O processador deste aparelho não tem o que a chamada precisa.");
 if(f.memTotal&&f.memTotal<PRECISA.memTotal)nao.push("Este aparelho tem pouca memória para a chamada.");
 const lento=nota!=null&&nota<PRECISA.nota;if(lento&&!f.economia)nao.push("Este aparelho ia demorar demais para responder.");
 if(!nao.length){
  const espaco=f.espacoPreciso??PRECISA.espaco;if(f.espaco!=null&&f.espaco<espaco)agora.push(`Falta espaço: libere mais ${((espaco-f.espaco)/1000).toFixed(1).replace(".",",")} GB e tente de novo.`);
  if(f.memLivre&&f.memLivre<PRECISA.memLivre)agora.push("Tem muita coisa aberta. Feche outros aplicativos e tente de novo.");
  if(f.quente)agora.push("O aparelho está quente. Espere esfriar um pouco.");
  if(lento)agora.push("A economia de energia deixa o aparelho lento demais. Desligue e tente de novo.");
  if(f.bateria!=null&&f.bateria<PRECISA.bateria&&!f.carregando)agora.push("A bateria está baixa. Coloque para carregar.");
 }
 return {resposta:nao.length?"não":agora.length?"ainda não":"sim",motivos:nao.length?nao:agora};
}
const PASSO=`onmessage=({data:{ms}})=>{const n=1<<16,a=new Int8Array(n),b=new Int8Array(n);for(let i=0;i<n;i++){a[i]=(i*7)%15-7;b[i]=(i*13)%255-127;}
let s=0,k=0,t0=performance.now();while(performance.now()-t0<ms){for(let r=0;r<8;r++){let q=0;for(let i=0;i<n;i+=4)q=(q+a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3])|0;s^=q;}k+=8*n;}
const conta=k/(performance.now()-t0)/1e6;const m=new Float64Array(3<<20);m.fill(1);let w=0,by=0;t0=performance.now();while(performance.now()-t0<ms){let q=0;for(let i=0;i<m.length;i+=8)q+=m[i];w+=q;by+=m.length*8;}
postMessage({conta,mem:by/(performance.now()-t0)/1e6,s,w});};`;
async function mede(fios=4,ms=900){const u=URL.createObjectURL(new Blob([PASSO],{type:"text/javascript"})),W=Array.from({length:fios},()=>new Worker(u));
 const r=await Promise.all(W.map(w=>new Promise((ok,no)=>{w.onmessage=e=>ok(e.data);w.onerror=no;w.postMessage({ms});})));W.forEach(w=>w.terminate());URL.revokeObjectURL(u);
 const soma=k=>r.reduce((a,x)=>a+x[k],0);return {conta:soma("conta"),mem:soma("mem")};}
const A35={conta:1.5,mem:15};/* medido no A35 em 23/12/2026: 1,47 a 1,88 e 14,9 a 15,7 */
const nota=m=>Math.min(m.conta/A35.conta,m.mem/A35.mem);
/* antes de ligar, com o pacote já no aparelho: um aviso, que não impede */
const ligando=f=>{const r=avalia(f).motivos[0];if(f.memLivre&&f.memLivre<PRECISA.ligando&&(!r||f.memLivre<PRECISA.memLivre))return "O aparelho está com pouca memória livre, e a resposta pode demorar. Feche outros aplicativos para ajudar.";return r||"";};
root.Aguenta={avalia,ligando,mede,nota,A35,PRECISA};if(typeof module!=="undefined")module.exports=root.Aguenta;
})(typeof window!=="undefined"?window:globalThis);
