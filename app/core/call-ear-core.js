/* SPDX-License-Identifier: AGPL-3.0-only */
/* Ouvido da chamada: som de 16 kHz -> texto livre, com a confiança de cada palavra. Modelo Parakeet TDT-CTC 110M (NVIDIA, CC-BY-4.0).
   Sem tela e sem rede. Serve ao worker do app e aos testes em Node. */
(function(root){
"use strict";
const RATE=16000,FFT=512,WIN=400,HOP=160,MELS=80,BLANK=1024;
const mel=f=>f<1000?f*3/200:15+27*Math.log(f/1000)/Math.log(6.4),hz=m=>m<15?m*200/3:1000*Math.exp((m-15)*Math.log(6.4)/27);
const BANCO=(()=>{const top=mel(RATE/2),p=Array.from({length:MELS+2},(_,i)=>hz(top*i/(MELS+1))),o=[];
 for(let b=0;b<MELS;b++){const a=p[b],c=p[b+1],d=p[b+2],n=2/(d-a),w=[];for(let k=0;k<=FFT/2;k++){const f=k*RATE/FFT,v=Math.min((f-a)/(c-a),(d-f)/(d-c));if(v>0)w.push([k,v*n]);}o.push(w);}return o;})();
const JAN=Float64Array.from({length:WIN},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(WIN-1)));
const REV=Uint16Array.from({length:FFT},(_,i)=>{let r=0;for(let b=0;b<9;b++)r|=((i>>b)&1)<<(8-b);return r;}),COS=Float64Array.from({length:FFT/2},(_,i)=>Math.cos(2*Math.PI*i/FFT)),SEN=Float64Array.from({length:FFT/2},(_,i)=>-Math.sin(2*Math.PI*i/FFT));
function fft(re,im){for(let i=0;i<FFT;i++){const j=REV[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let n=2;n<=FFT;n<<=1){const h=n>>1,s=FFT/n;for(let i=0;i<FFT;i+=n)for(let k=0;k<h;k++){const c=COS[k*s],d=SEN[k*s],a=i+k,b=a+h,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;}}}
function traços(x){const n=x.length,q=1+Math.floor(n/HOP),o=new Float32Array(MELS*q),re=new Float64Array(FFT),im=new Float64Array(FFT),y=new Float64Array(n);y[0]=x[0];for(let i=1;i<n;i++)y[i]=x[i]-.97*x[i-1];
 const off=(FFT-WIN)/2;for(let t=0;t<q;t++){re.fill(0);im.fill(0);const s=t*HOP-FFT/2+off;for(let i=0;i<WIN;i++){const k=s+i;re[i+off]=k>=0&&k<n?y[k]*JAN[i]:0;}fft(re,im);
  for(let b=0;b<MELS;b++){let e=0;for(const[k,w]of BANCO[b])e+=w*(re[k]*re[k]+im[k]*im[k]);o[b*q+t]=Math.log(e+2**-24);}}
 for(let b=0;b<MELS;b++){let m=0,v=0;for(let t=0;t<q;t++)m+=o[b*q+t];m/=q;for(let t=0;t<q;t++)v+=(o[b*q+t]-m)**2;const d=Math.sqrt(v/Math.max(1,q-1))+1e-5;for(let t=0;t<q;t++)o[b*q+t]=(o[b*q+t]-m)/d;}
 return {data:o,q};}
const vocab=t=>{const o=[];for(const l of t.trim().split("\n")){const i=l.lastIndexOf(" ");o[+l.slice(i+1)]=l.slice(0,i);}return o;};
async function cria(ort,{encoder,decoder,joiner,tokens},op={}){const so={executionProviders:["wasm"],...op},E=await ort.InferenceSession.create(encoder,so),D=await ort.InferenceSession.create(decoder,so),J=await ort.InferenceSession.create(joiner,so),V=vocab(tokens),F=(d,s)=>new ort.Tensor("float32",d,s);
 const passo=async(tok,h,c)=>{const r=await D.run({targets:new ort.Tensor("int32",Int32Array.of(tok),[1,1]),target_length:new ort.Tensor("int32",Int32Array.of(1),[1]),"states.1":h,"onnx::LSTM_3":c});return {g:r.outputs,h:r.states,c:r["74"]};};
 return {async ouve(x){const {data,q}=traços(x),e=await E.run({audio_signal:F(data,[1,MELS,q]),length:new ort.Tensor("int64",BigInt64Array.of(BigInt(q)),[1])}),A=e.outputs,dim=A.dims[1],T=Math.min(A.dims[2],Number(e.encoded_lengths.data[0])),col=new Float32Array(dim);
  const z=()=>F(new Float32Array(640),[1,1,640]);let s=await passo(BLANK,z(),z()),t=0,junto=0;const out=[];
  while(t<T){for(let i=0;i<dim;i++)col[i]=A.data[i*A.dims[2]+t];const L=(await J.run({encoder_outputs:F(col.slice(),[1,dim,1]),decoder_outputs:s.g})).outputs.data;let k=0,d=0;for(let i=1;i<=BLANK;i++)if(L[i]>L[k])k=i;for(let i=1;i<5;i++)if(L[BLANK+1+i]>L[BLANK+1+d])d=i;
   if(k!==BLANK){let soma=0;for(let i=0;i<=BLANK;i++)soma+=Math.exp(L[i]-L[k]);out.push([k,1/soma,t]);s=await passo(k,s.h,s.c);if(d===0&&++junto>=8){d=1;}}else if(d===0)d=1;
   if(d)junto=0;t+=d;}
  const palavras=[];for(const[k,p,q2]of out){const w=V[k];if(w.startsWith("▁")||!palavras.length)palavras.push({w:w.replace("▁",""),p:[p],t:q2*.08});else{const u=palavras[palavras.length-1];u.w+=w;u.p.push(p);}}
  const P=palavras.filter(x=>x.w).map(x=>({w:x.w,p:Math.min(...x.p),t:x.t})),conf=P.length?P.reduce((a,x)=>a+x.p,0)/P.length:0;
  return {texto:P.map(x=>x.w).join(" "),conf,palavras:P};}};}
root.Ouvido={cria,traços,RATE};
if(typeof module!=="undefined")module.exports=root.Ouvido;
})(typeof self!=="undefined"?self:globalThis);
