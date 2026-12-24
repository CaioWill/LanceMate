// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Teste não faz barulho: nem som, nem voz, nem vibração. O pedido do app fica anotado em window.__tocou ([{tipo, dado}…]) para o teste conferir.
// Uso: require("./silencio.cjs") antes do playwright, ou NODE_OPTIONS="--require …/tests/silencio.cjs". Não mexe no volume nem nas configurações do aparelho.
const Module=require("node:module"),load=Module._load,done=new WeakSet();
const quiet=()=>{
  const log=window.__tocou=window.__tocou||[],note=(tipo,dado)=>{log.push({tipo,dado});};
  try{navigator.vibrate&&Object.defineProperty(Navigator.prototype,"vibrate",{configurable:true,writable:true,value(p){note("vibrar",p);return true;}});}catch(e){}
  try{const P=SpeechSynthesis.prototype;P.speak=function(u){note("voz",u.text);setTimeout(()=>{u.dispatchEvent(new Event("start"));u.dispatchEvent(new Event("end"));},0);};}catch(e){}
  try{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){note("som",this.currentSrc||this.src);this.muted=true;return play.apply(this,arguments);};}catch(e){}
  for(const N of ["AudioScheduledSourceNode","AudioBufferSourceNode"])try{const own=window[N].prototype,start=own.start;if(Object.hasOwn(own,"start"))own.start=function(){note("som",this.constructor.name);return start.apply(this,arguments);};}catch(e){}   // a saída do navegador já está muda
};
const mute=o=>({...o,args:[...(o?.args||[]).filter(a=>a!=="--mute-audio"),"--mute-audio"]});
const ctx=async c=>{await c.addInitScript(quiet);return c;};
function wrap(pw){
  if(!pw||done.has(pw))return pw;done.add(pw);
  for(const k of ["chromium","firefox","webkit"]){const b=pw[k];if(!b?.launch)continue;
    const l=b.launch.bind(b),lp=b.launchPersistentContext?.bind(b);
    b.launch=async o=>{const br=await l(k==="chromium"?mute(o):o),nc=br.newContext.bind(br);br.newContext=async(...a)=>ctx(await nc(...a));const np=br.newPage.bind(br);br.newPage=async(...a)=>{const p=await np(...a);await p.addInitScript(quiet);return p;};return br;};
    if(lp)b.launchPersistentContext=async(d,o)=>ctx(await lp(d,k==="chromium"?mute(o):o));}
  const e=pw._electron;if(e?.launch){const l=e.launch.bind(e);e.launch=async o=>{const a=await l({...o,args:["--mute-audio",...(o?.args||[])]});await ctx(a.context());return a;};}
  return pw;
}
Module._load=function(id){const m=load.apply(this,arguments);return /(^|[\\/])playwright(-core)?([\\/]?$|[\\/]index\.js$)/.test(id)?wrap(m):m;};
