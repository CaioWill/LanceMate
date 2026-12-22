/* SPDX-License-Identifier: AGPL-3.0-only */
const nativeOnlineRequests=new Map();
const NATIVE_ONLINE_CHUNK=12*1024;
let nativeOnlineSequence=0;

function nativeOnlineExchange(path,body,signal,token) {
  const bridge=window.LanceOnline;
  return new Promise((resolve,reject)=>{
    if (signal?.aborted) {reject(new DOMException("Solicitação cancelada.","AbortError"));return;}
    const id=++nativeOnlineSequence;
    function finish(result,error) {
      if (!nativeOnlineRequests.delete(id)) return;
      signal?.removeEventListener("abort",abort);
      try {bridge.cancel(id);} catch (_) {}
      if (error) reject(error);
      else resolve(result);
    }
    function abort() {finish(null,new DOMException("Solicitação cancelada.","AbortError"));}
    nativeOnlineRequests.set(id,{bridge,finish});
    signal?.addEventListener("abort",abort,{once:true});
    try {
      if (!bridge.begin(id,path,token||"")) throw new Error("Solicitação Android recusada.");
      const bytes=new TextEncoder().encode(body);
      for (let offset=0;offset<bytes.length;offset+=NATIVE_ONLINE_CHUNK) {
        const chunk=btoa(String.fromCharCode(...bytes.subarray(offset,offset+NATIVE_ONLINE_CHUNK)));
        if (!bridge.append(id,chunk)) throw new Error("A solicitação excede o limite Android.");
      }
      if (!bridge.commit(id)) throw new Error("Solicitação Android indisponível.");
    } catch (error) {finish(null,error);}
  });
}

window.lanceOnlineReady=(id,status,size)=>{
  const task=nativeOnlineRequests.get(id);
  if (!task) return;
  try {
    if (!Number.isInteger(status)||status<100||status>599||
        !Number.isInteger(size)||size<0||size>576*1024) {
      throw new Error("Conexão Android indisponível.");
    }
    const result=new Uint8Array(size);
    for (let offset=0;offset<size;offset+=NATIVE_ONLINE_CHUNK) {
      const chunk=atob(task.bridge.readChunk(id,offset));
      if (chunk.length!==Math.min(NATIVE_ONLINE_CHUNK,size-offset)) throw new Error("Resposta Android incompleta.");
      for (let index=0;index<chunk.length;index++) result[offset+index]=chunk.charCodeAt(index);
    }
    const text=new TextDecoder("utf-8",{fatal:true}).decode(result);
    task.finish({status,ok:status>=200&&status<300,json:async()=>JSON.parse(text)});
  } catch (error) {task.finish(null,error);}
};
