/* SPDX-License-Identifier: AGPL-3.0-only */
/* Ouvido fora da tela. Recebe som na memória, devolve texto, e não guarda nada. */
"use strict";
importScripts("../runtime/ort.wasm.min.js","call-ear-core.js");
ort.env.wasm.wasmPaths=new URL("../runtime/",self.location).href;let O=null;
self.onmessage=async({data:{id,tipo,som,base,fios}})=>{try{
 if(tipo==="abre"){ort.env.wasm.numThreads=self.crossOriginIsolated?fios||1:1;const p=async(n,t)=>{const r=await fetch(base+n);if(!r.ok)throw new Error("falta "+n);return t?r.text():new Uint8Array(await r.arrayBuffer());};
  const m={encoder:await p("encoder.int8.onnx"),decoder:await p("decoder.int8.onnx"),joiner:await p("joiner.int8.onnx"),tokens:await p("tokens.txt",1)};O=await Ouvido.cria(ort,m);
  /* o motor já tem a cópia dele: estes 136 MB voltam para o aparelho agora, e não quando o navegador lembrar */
  for(const x of Object.values(m))x.buffer?.transfer?.(0);return postMessage({id,ok:1});}
 const t=performance.now(),r=await O.ouve(som);postMessage({id,ok:1,...r,ms:Math.round(performance.now()-t)});
}catch(e){postMessage({id,ok:0,erro:String(e&&e.message||e)});}};
/* ------------------------------------------------------------------------------------------------ */
/* ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- */
