/* SPDX-License-Identifier: AGPL-3.0-only */
/* As vozes em inglês fora da tela: recebe o texto e devolve o som aos poucos, enquanto ele é feito. Não guarda nada e não usa a rede.
   O motor é o Phonon (Apache 2.0): o código está em runtime/phonon_tts.js e o resto vem do pacote "vozes-en-1". */
import init,{Model} from "../runtime/phonon_tts.js";
const known=new Map(),stopped=new Set(),turns=[],gate=new MessageChannel();
let model=null,queue=Promise.resolve();
gate.port1.onmessage=()=>turns.shift()?.();
const turn=()=>new Promise(done=>{turns.push(done);gate.port2.postMessage(0);});   // deixa chegar o pedido de parar
const plain=async data=>new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
async function load({engine,weights,tokenizer,config}){
  await init({module_or_path:await plain(engine)});
  // duration_delta .3: um pouco mais de calma em cada palavra, que se entende melhor
  model=await Model.load(new Uint8Array(weights),new Uint8Array(tokenizer),new Uint8Array(config),"q8","en",undefined,["duration_delta=0.3"],"cpu");
  weights.transfer?.(0);   // o motor já tem a cópia dele: 64 MB voltam para o aparelho na hora
  return model.sample_rate();
}
async function voice({name,data}){known.set(name,model.add_voice(new Uint8Array(data)));await model.flush();}
async function say({id,name,text}){
  model.start_generation(known.get(name),text,.3,4242424242424242n);
  try{
    while(!stopped.has(id)&&model.next_chunk()!==undefined)for(;;){
      if(stopped.has(id))break;
      const pcm=await model.generation_step();if(pcm===undefined)break;
      self.postMessage({id,pcm},[pcm.buffer]);await turn();
    }
  }finally{try{model.stop_generation();}catch(e){}}
}
const WORK={load,voice,say};
self.onmessage=({data})=>{
  if(data.type==="stop"){stopped.add(data.id);return;}
  queue=queue.then(async()=>{
    try{const value=stopped.has(data.id)?null:await WORK[data.type](data);self.postMessage({id:data.id,ok:true,value});}
    catch(e){self.postMessage({id:data.id,ok:false,error:String(e&&e.message||e)});}
    stopped.delete(data.id);
  });
};
