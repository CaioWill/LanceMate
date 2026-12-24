/* SPDX-License-Identifier: AGPL-3.0-only */
/* Efeitos sonoros do curso, feitos na hora, sem arquivo, e o botão de alto-falante do exercício, com as duas chaves:
   Efeitos sonoros e Ler as palavras. Quem decide a hora de tocar é o english-app.js. */
(function(root){
"use strict";
/* [nota, começo, duração, força] */
const NOTES={toque:[[660,0,.05,.07]],acerto:[[659,0,.13,.16],[988,.09,.28,.17]],quase:[[392,0,.16,.12],[330,.13,.26,.11]],fim:[[523,0,.14,.14],[659,.11,.14,.14],[784,.22,.14,.14],[1047,.33,.5,.17]],conquista:[[784,0,.1,.13],[1047,.09,.12,.14],[1319,.19,.12,.14],[1568,.3,.6,.15],[1047,.3,.6,.08]]};
const lasts=k=>Math.max(...NOTES[k].map(([,at,long])=>at+long))*1000;
root.EnglishSound={NOTES,lasts,attach(c){
  let audio=null,idle=0,playing=[];
  /* a saída de som do aparelho não fica aberta à toa: dorme depois de um tempo sem efeito */
  function wake(){
    if(!audio||audio.state==="closed")audio=new (root.AudioContext||root.webkitAudioContext)();
    if(audio.state!=="running")audio.resume().catch(()=>{});
    clearTimeout(idle);idle=setTimeout(()=>{if(audio?.state==="running")audio.suspend().catch(()=>{});},15000);return audio;
  }
  function stop(){for(const o of playing)try{o.stop();}catch(e){}playing=[];}
  /* toca e devolve quanto dura, em milésimos: a voz espera esse tempo */
  function play(k){
    if(!c.effects()||!NOTES[k]||document.hidden)return 0;
    try{
      stop();const a=wake(),t=a.currentTime+.01;
      for(const [f,at,long,loud] of NOTES[k])for(const [times,part] of [[1,1],[2,.22]]){
        const o=a.createOscillator(),v=a.createGain();o.type="sine";o.frequency.value=f*times;
        v.gain.setValueAtTime(0,t+at);v.gain.linearRampToValueAtTime(loud*part,t+at+.008);v.gain.exponentialRampToValueAtTime(.0008,t+at+long);
        o.connect(v).connect(a.destination);o.start(t+at);o.stop(t+at+long+.03);playing.push(o);
      }
      return lasts(k);
    }catch(e){return 0;}
  }
  /* ---------- o botão e as duas chaves ---------- */
  const icon=()=>c.ic(c.effects()||c.reads()?"sound":"mute");
  const button=()=>`<button class="en-round en-snd" data-a="som" aria-haspopup="dialog" aria-expanded="false" aria-label="Som e voz">${icon()}</button>`;
  const line=(id,name,text,on)=>`<label><span><b>${name}</b><span class="en-sm">${text}</span></span><input type="checkbox" role="switch" data-som="${id}" ${on?"checked":""}></label>`;
  const box=()=>document.querySelector(".en-pop");
  function close(focus){
    const b=box();if(!b)return false;b.remove();
    const s=document.querySelector(".en-snd");s?.setAttribute("aria-expanded","false");if(focus)s?.focus({preventScroll:true});return true;
  }
  function toggle(){
    if(close(true))return;
    const b=document.querySelector(".en-snd"),d=document.createElement("div");
    d.className="en-pop";d.setAttribute("role","dialog");d.setAttribute("aria-label","Som e voz");
    d.innerHTML=line("fx","Efeitos sonoros","Tocar, acertar, errar e terminar.",c.effects())+line("ler","Ler as palavras",c.voice()?"A voz diz a palavra tocada.":"Precisa de uma voz em inglês, em Configurações.",c.reads());
    b.after(d);b.setAttribute("aria-expanded","true");d.querySelector("input").focus({preventScroll:true});
  }
  document.addEventListener("change",e=>{
    const k=e.target.dataset?.som;if(!k)return;
    c.set(k,e.target.checked);const b=document.querySelector(".en-snd");if(b)b.innerHTML=icon();
    if(!e.target.checked)k==="fx"?stop():c.hush();else if(k==="fx")play("acerto");
  });
  /* tocar fora fecha; o toque continua valendo para o que está embaixo */
  document.addEventListener("pointerdown",e=>{if(box()&&!e.target.closest(".en-pop,.en-snd"))close();},true);
  document.addEventListener("focusin",e=>{if(box()&&!e.target.closest(".en-pop,.en-snd")&&e.target!==document.body)close();});
  return {play,stop,button,toggle,close};
}};
if(typeof module!=="undefined")module.exports=root.EnglishSound;
})(typeof window!=="undefined"?window:globalThis);
