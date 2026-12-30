// SPDX-License-Identifier: AGPL-3.0-only
// Não recebe conteúdo do exercício. O treino usa outra instância do Worker.
import {parseBundle} from "./finenotes/src/recognition/hwr/bundle";
import {readLine} from "./finenotes/src/recognition/hwr/recognizer";
import {simdAvailable} from "./finenotes/src/recognition/hwr/blstm";
import {tune} from "./finenotes/src/recognition/hwr/tune";
let model;
self.onmessage=({data})=>{
  const {line,rev,ink,bytes}=data;
  try {
    if(data.examples){
      // Só transcrições explícitas do usuário. Sempre recomeçar a partir do original.
      const result=tune(bytes,data.examples,{steps:70,rivalNet:data.personal},step=>postMessage({step}));
      if(!result)throw Error();
      const {net,...score}=result;
      postMessage({score,net:score.better?net:null});
      return;
    }
    if(bytes){
      model=parseBundle(bytes);
      if(data.personal)model={...model,net:data.personal};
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
