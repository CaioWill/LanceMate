/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The one downloader of optional packs, for both courses. It pauses, goes on from where it stopped, even after the app
   was closed, and keeps a file only when its SHA-256 is right. The Android and computer apps download from GitHub
   Releases, whose answers a page cannot read; the browser downloads from the website. */
const appPacks=(()=>{
  const LIST=window.LancePackList, SITE="https://caiowill.github.io/LanceMate/", PIECE=1<<20, TRIES=4;
  const info={}, watchers=new Set(), asked={}, fell=new Map(), from={};
  const total=id=>LIST[id].files.reduce((sum,file)=>sum+file[1],0);
  const native=()=>window.LancePacks||window.LanceDesktopPacks||null;
  function tell(id,change) {
    info[id]={...info[id],...change};
    for (const watcher of [...watchers]) try {watcher(id,info[id]);} catch(_) {watchers.delete(watcher);}
  }
  /* What is known now. The first question looks at the device and answers through watch(). */
  function state(id) {
    if (!info[id]) {info[id]={ready:false,got:0,total:total(id),running:false,error:"",known:false};refresh(id);}
    return info[id];
  }
  const refresh=id=>asked[id]||=(async()=>{
    let now={ready:false,got:0};
    try {now=await (native()?ask("state",id):web.state(id));} catch(_) {}
    asked[id]=null;tell(id,{...now,known:true});return info[id];
  })();
  const ask=async(what,id)=>{const answer=await native()[what](id);return typeof answer==="string"&&answer?JSON.parse(answer):answer;};

  async function start(id) {
    if (!state(id).known) await refresh(id);
    if (info[id].running||info[id].ready) return;
    from[id]=mobile();fell.delete(id);tell(id,{running:true,error:""});
    try {
      if (native()) await ask("start",id);
      else {await web.start(id,got=>tell(id,{got}));tell(id,{...await web.state(id),running:false});}
    } catch(error) {
      if (!native()) try {tell(id,await web.state(id));} catch(_) {} // only the whole pieces stayed
      event(id,"error",kind(error));
    }
  }
  /* The apps call this from outside the page: progress with the bytes, done, paused, or error with its kind. */
  function event(id,what,value) {
    if (!LIST[id]) return;state(id);
    if (what==="progress") tell(id,{got:value,running:true});
    else if (what==="done") tell(id,{ready:true,got:total(id),running:false,error:""});
    else {if (what==="error"&&value==="network") fell.set(id,from[id]);tell(id,{running:false,error:what==="error"?value:""});}
  }
  /* What the network stopped goes on alone when it comes back. A pack is large: what began on Wi-Fi never goes on over mobile data,
     and a phone whose browser does not say which one it is waits for the person. */
  const mobile=()=>{const net=navigator.connection;return net?.type==="cellular"||net?.saveData?"yes":!net?.type&&matchMedia("(pointer:coarse)").matches?"unknown":"";};
  const alone=new Set(); // going on by itself, nobody asked again
  const again=()=>{if (navigator.onLine!==false) for (const [id,began] of [...fell]) if (began==="yes"||!mobile()) {alone.add(id);void start(id).finally(()=>alone.delete(id));}};
  window.addEventListener("online",again);
  navigator.connection?.addEventListener?.("change",again); // from mobile data to Wi-Fi the device was online all along
  const kind=error=>["absent","damaged","paused"].includes(error?.message)?error.message==="paused"?"":error.message:error?.name==="QuotaExceededError"||error?.message==="room"?"room":"network";
  async function pause(id) {fell.delete(id);if (native()) await ask("pause",id); else web.pause(id);tell(id,{running:false});}
  /* The person saw the message and left: the next visit starts clean. */
  const dismiss=id=>{fell.delete(id);if (alone.has(id)) void pause(id);if (state(id).error) tell(id,{error:""});};
  async function erase(id) {await pause(id);await (native()?ask("erase",id):web.erase(id));tell(id,{ready:false,got:0,running:false,error:""});}
  async function read(id,file) {
    if (!native()) return web.read(id,file);
    const answer=await fetch("pacotes/"+id+"/"+file,{cache:"no-store"});
    if (!answer.ok) throw new Error("pack");
    return answer.arrayBuffer();
  }

  /* In the browser the pieces wait in the database until the file is whole. */
  const web=(()=>{
    const running={}, name=(id,file)=>id+"/"+file, piece=(id,file,n)=>name(id,file)+"#"+String(n).padStart(6,"0");
    const pieces=(id,file)=>IDBKeyRange.bound(name(id,file)+"#",name(id,file)+"#\uffff");
    const open=()=>new Promise((done,fail)=>{
      const request=indexedDB.open("lancemate-pacotes",1);
      request.onupgradeneeded=()=>request.result.createObjectStore("pack");
      request.onsuccess=()=>done(request.result);request.onerror=()=>fail(request.error);
    });
    async function store(mode,work) {
      const base=await open();
      try {return await new Promise((done,fail)=>{
        const step=base.transaction("pack",mode), request=work(step.objectStore("pack"));
        step.oncomplete=()=>done(request?.result);step.onerror=step.onabort=()=>fail(step.error||new Error("room"));
      });} finally {base.close();}
    }
    const has=(id,file)=>store("readonly",box=>box.count(name(id,file)));
    const waiting=(id,file)=>store("readonly",box=>box.count(pieces(id,file)));
    async function state(id) {
      let got=0,ready=true;
      for (const [file,size] of LIST[id].files) {
        if (await has(id,file)) got+=size; else {ready=false;got+=Math.min(size,PIECE*await waiting(id,file));}
      }
      return {ready,got};
    }
    const hex=buffer=>[...new Uint8Array(buffer)].map(byte=>byte.toString(16).padStart(2,"0")).join("");
    async function download(id,[file,size,sum],signal,progress) {
      let count=await waiting(id,file), at=Math.min(size,count*PIECE);
      if (at<size) {
        const answer=await fetch(SITE+LIST[id].site+"/"+file,{signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",headers:at?{Range:"bytes="+at+"-"}:{}});
        if (answer.status===404||answer.status===410) throw new Error("absent"); // the address answered: not published yet
        if (!answer.ok||!answer.body) throw new Error("network");
        if (at&&answer.status!==206) {await store("readwrite",box=>box.delete(pieces(id,file)));count=at=0;}
        const reader=answer.body.getReader();let hold=new Uint8Array(PIECE),full=0;
        const keep=async()=>{const part=hold.slice(0,full).buffer, key=piece(id,file,count++);full=0;await store("readwrite",box=>box.put(part,key));};
        for (;;) {
          const {done,value}=await reader.read();if (done) break;
          if (at+value.length>size) {reader.cancel().catch(()=>{});await store("readwrite",box=>box.delete(pieces(id,file)));throw new Error("damaged");}
          for (let from=0;from<value.length;) {
            const step=Math.min(PIECE-full,value.length-from);hold.set(value.subarray(from,from+step),full);full+=step;from+=step;
            if (full===PIECE) await keep();
          }
          at+=value.length;progress(at);
        }
        if (at!==size) throw new Error("network"); // cut on the way: the whole pieces stay for the next time
        if (full) await keep();
      }
      const parts=await store("readonly",box=>box.getAll(pieces(id,file))), whole=new Uint8Array(size);let end=0;
      for (const part of parts) {whole.set(new Uint8Array(part).subarray(0,size-end),end);end+=part.byteLength;}
      const good=end===size&&hex(await crypto.subtle.digest("SHA-256",whole))===sum;
      if (signal.aborted) throw new Error("paused");
      await store("readwrite",box=>{if (good) box.put(whole.buffer,name(id,file));return box.delete(pieces(id,file));});
      if (!good) throw new Error("damaged");
    }
    /* The network fell: it tries again alone, and while it moves on it may be cut as many times as it takes. The same rule of the apps. */
    async function insist(id,file,signal,progress) {
      for (let tries=0,best=PIECE*await waiting(id,file[0]);;) {
        try {return await download(id,file,signal,progress);} catch(error) {
          if (signal.aborted||kind(error)!=="network") throw error;
          const got=PIECE*await waiting(id,file[0]);
          tries=got>best?1:tries+1;best=Math.max(best,got);
          if (tries>=TRIES) throw error;
          await new Promise(done=>{const timer=setTimeout(done,250<<tries);signal.addEventListener("abort",()=>{clearTimeout(timer);done();},{once:true});});
          if (signal.aborted) throw new Error("paused");
        }
      }
    }
    async function start(id,progress) {
      if (!LIST[id].site) throw new Error("absent");
      const control=running[id]=new AbortController();let before=0;
      try {
        for (const file of LIST[id].files) {
          if (!await has(id,file[0])) await insist(id,file,control.signal,at=>running[id]===control&&progress(before+at));
          before+=file[1];
        }
      } catch(error) {throw control.signal.aborted?new Error("paused"):error;}
      finally {if (running[id]===control) delete running[id];}
    }
    return {state,start,
      pause:id=>running[id]?.abort(),
      erase:id=>store("readwrite",box=>box.delete(IDBKeyRange.bound(id+"/",id+"/\uffff"))),
      read:async(id,file)=>{const data=await store("readonly",box=>box.get(name(id,file)));if (!data) throw new Error("pack");return data;}};
  })();
  window.lancePack=event;window.LanceDesktopPacks?.listen(event);
  return Object.freeze({state,start,pause,erase,read,dismiss,
    size:id=>Math.round(total(id)/1e6)+" MB",
    offered:id=>Boolean(LIST[id]?.files?.length&&(native()||LIST[id].site)),
    watch(fn) {watchers.add(fn);return ()=>watchers.delete(fn);}});
})();
