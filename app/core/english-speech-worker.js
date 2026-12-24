/* SPDX-License-Identifier: AGPL-3.0-only */
/* Reconhecedor de fala fora da tela: recebe o som na memória, devolve a nota de cada palavra e não guarda nada. */
"use strict";
importScripts("english-speech-core.js","../runtime/ort.wasm.min.js");
const S=self.SpeechCore;
ort.env.wasm.wasmPaths=new URL("../runtime/",self.location).href;ort.env.wasm.numThreads=1;
let session=null,V=null;
self.onmessage=async({data})=>{
  const {id,type}=data;
  try{
    if(type==="load"){
      V=S.vocabulary(data.tokens);
      session=await ort.InferenceSession.create(new Uint8Array(data.model),{executionProviders:["wasm"]});
      return self.postMessage({id,ok:true});
    }
    const t=performance.now(),f=S.features(data.samples);
    const out=(await session.run({audio_signal:new ort.Tensor("float32",f.data,[1,S.MELS,f.frames]),length:new ort.Tensor("int64",BigInt64Array.of(BigInt(f.frames)),[1])})).logprobs;
    self.postMessage({id,ok:true,ms:Math.round(performance.now()-t),...S.best(out.data,out.dims[1],data.sentences,V)});
  }catch(e){self.postMessage({id,ok:false,error:String(e&&e.message||e)});}
};
