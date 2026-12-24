/* SPDX-License-Identifier: AGPL-3.0-only */
// The optional packs of core/packs-list.js, from the releases of the project on GitHub. A file goes on from where it
// stopped and gets its name only with the right SHA-256. The same rules as PackStore.java, on Android.
const {createHash}=require("node:crypto");
const {createReadStream,createWriteStream}=require("node:fs");
const {mkdir,rename,rm,stat,statfs}=require("node:fs/promises");
const path=require("node:path");
const {Readable,Transform}=require("node:stream");
const {pipeline}=require("node:stream/promises");

const RELEASES="https://github.com/CaioWill/LanceMate/releases/download/", TRIES=4, RESERVE=16<<20;
const failure=kind=>Object.assign(new Error(kind),{kind});

function packStore(root,list,{base=RELEASES,wait=1000}={}) {
  const running=new Map();
  const at=(id,file)=>path.join(root,id,file);
  const bytes=file=>stat(file).then(info=>info.size,()=>0);
  const whole=async(id,[file,size])=>await bytes(at(id,file))===size;
  const known=id=>Object.hasOwn(list,id);
  async function state(id) {
    if (!known(id)) return {};
    let ready=true,got=0;
    for (const item of list[id].files) {
      if (await whole(id,item)) got+=item[1]; else {ready=false;got+=Math.min(item[1],await bytes(at(id,item[0])+".parte"));}
    }
    return {ready,got,running:running.has(id)};
  }
  async function fetchFile(id,[file,size,sum],signal,progress) {
    const part=at(id,file)+".parte";
    if (await bytes(part)>size) await rm(part);
    for (let tries=0,from; (from=await bytes(part))<size;) {
      signal.throwIfAborted();
      try {
        const answer=await fetch(base+id+"/"+file,{signal,headers:{"User-Agent":"LanceMate",...from?{Range:"bytes="+from+"-"}:{}}});
        if (answer.status===404||answer.status===410) throw failure("absent");
        if (from&&(answer.status===200||answer.status===416)) {await answer.body?.cancel();await rm(part);continue;}
        if (answer.status!==(from?206:200)||!answer.body) throw new Error("status "+answer.status);
        let got=from;
        await pipeline(Readable.fromWeb(answer.body),new Transform({transform(chunk,_,next) {
          got+=chunk.length;if (got>size) return next(failure("damaged"));
          progress(got);next(null,chunk);
        }}),createWriteStream(part,{flags:"a"}));
        if (got<size) throw new Error("cut");
      } catch(error) {
        signal.throwIfAborted();
        if (error.kind==="damaged") await rm(part,{force:true});
        if (error.kind) throw error;
        if (error.code==="ENOSPC") throw failure("room");
        tries=await bytes(part)>from?1:tries+1; // while it moves on, it may be cut as many times as it takes
        if (tries>=TRIES) throw error;
        await new Promise(done=>{const timer=setTimeout(done,wait<<tries);signal.addEventListener("abort",()=>{clearTimeout(timer);done();},{once:true});});
      }
    }
    const hash=createHash("sha256");
    for await (const chunk of createReadStream(part,{signal})) hash.update(chunk);
    if (hash.digest("hex")!==sum) {await rm(part);throw failure("damaged");}
    await rename(part,at(id,file));
  }
  async function run(id,signal,progress) {
    const {files}=list[id], total=files.reduce((sum,item)=>sum+item[1],0);
    await mkdir(path.join(root,id),{recursive:true});
    const disk=await statfs(root);
    if (disk.bavail*disk.bsize<total-(await state(id)).got+RESERVE) throw failure("room");
    let before=0;
    for (const item of files) {
      if (!await whole(id,item)) await fetchFile(id,item,signal,got=>progress(before+got));
      before+=item[1];
    }
  }
  /* Answers at once; tell(id,what,value) brings the progress and the end. */
  function start(id,tell) {
    if (!known(id)||running.has(id)) return;
    const control=new AbortController(),total=list[id].files.reduce((sum,item)=>sum+item[1],0);let told=0;
    const ended=run(id,control.signal,got=>{if (got-told>=total/200||got===total) {told=got;tell(id,"progress",got);}})
      .then(()=>["done",0],error=>control.signal.aborted?null:["error",error.kind||"network"])
      .then(end=>{if (running.get(id)?.control===control) running.delete(id);if (end&&!control.signal.aborted) tell(id,...end);});
    running.set(id,{control,ended});
  }
  function pause(id) {const task=running.get(id);running.delete(id);task?.control.abort();return task?.ended;}
  async function erase(id) {if (!known(id)) return;await pause(id);await rm(path.join(root,id),{recursive:true,force:true});}
  /* Only a checked file of the list; anything else is null. */
  async function file(id,name) {
    const item=known(id)&&list[id].files.find(entry=>entry[0]===name);
    return item&&await whole(id,item)?at(id,name):null;
  }
  return {state,start,pause,erase,file,close:()=>{for (const id of [...running.keys()]) pause(id);}};
}
const readList=text=>JSON.parse(text.slice(text.indexOf("LancePackList=")+"LancePackList=".length));
module.exports={packStore,readList};
