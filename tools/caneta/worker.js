// SPDX-License-Identifier: AGPL-3.0-only
// Só recebe o modelo e a tinta. A frase mostrada e a confirmação nunca entram aqui.
import {parseBundle} from "./finenotes/src/recognition/hwr/bundle";
import {readLine} from "./finenotes/src/recognition/hwr/recognizer";
import {simdAvailable} from "./finenotes/src/recognition/hwr/blstm";
let model;
self.onmessage=({data})=>{
  const {line,rev,ink,bytes}=data;
  try {
    if(bytes){
      model=parseBundle(bytes);
      postMessage({ready:true,simd:simdAvailable(model.net)});
      return;
    }
    const start=performance.now();
    // greedy é a mesma decodificação sem o modelo de caracteres.
    const {text,greedy}=readLine(model,ink,{
      mathRoute:false,math:false,reread:false,pageWordBias:false
    });
    postMessage({line,rev,text,greedy,ms:Math.round(performance.now()-start)});
  } catch {
    postMessage({line,rev,error:true});
  }
};
