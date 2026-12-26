/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The Portuguese voices of the tutor, only in the Android app: the text goes to the engine of the app (TutorVoice.java),
   sentence by sentence, and the sound comes back to be played here. device-voice.js asks here first; without the pack,
   without the engine or if it fails, the voice of the device speaks. Text and sound never leave the device. */
const tutorVoices=(()=>{
  const {VOICES,RATE,PACK,spelled,pieces}=window.VoicesPtCore, KEY="lcVoices", KEEP=12, AHEAD=2, STORED=14;
  const by=name=>VOICES.find(voice=>voice.name===name), bridge=window.LanceTutorVoice||null;
  let capable=null, chosen=read().pt, broken=false, steps=5, late=0, calls=0, turn=0, sound=null, nodes=new Set(), onEnd=null;
  if (!by(chosen)) chosen="";
  const waiting=new Map(), memory=new Map();

  function read() {try {return JSON.parse(localStorage.getItem(KEY))||{};} catch(_) {return {};}}
  function can() {
    if (capable===null) try {capable=Boolean(bridge?.able()&&window.AudioContext&&appPacks.offered(PACK));} catch(_) {capable=false;}
    return capable;
  }
  const on=()=>Boolean(chosen&&!broken&&can()&&appPacks.state(PACK).ready);
  function keep(name) {chosen=by(name)?name:"";broken=false;late=0;steps=5;try {localStorage.setItem(KEY,JSON.stringify({...read(),pt:chosen}));} catch(_) {}}

  /* ---------- one sentence: from the engine, or from the last ones ---------- */
  window.lanceTutorVoice=async(id,milliseconds)=>{
    const wait=waiting.get(id);if (!wait) return;
    try {
      if (milliseconds<0) throw new Error("engine");
      const answer=await fetch("voz-tutor/"+id,{cache:"no-store"});if (!answer.ok) throw new Error("sound");
      const whole=new Int16Array(await answer.arrayBuffer()), pcm=Float32Array.from(whole,value=>value/32768);
      pace(milliseconds/1000/(pcm.length/RATE));wait.done(pcm);
    } catch(error) {wait.fail(error);}
    waiting.delete(id);
  };
  /* A slower device makes each sentence in fewer steps; one that cannot follow at all goes back to its own voice. */
  function pace(cost) {
    if (cost>.9&&steps>4) {steps=4;return;}
    late=cost>1.3?late+1:0;if (late>=3) broken=true;
  }
  function make(voice,text) {
    const key=voice.id+"|"+text, ready=memory.get(key);
    if (ready) {memory.delete(key);memory.set(key,ready);return ready;}
    const id=++calls, made=new Promise((done,fail)=>waiting.set(id,{done,fail}));
    memory.set(key,made);if (memory.size>KEEP) memory.delete(memory.keys().next().value);
    made.catch(()=>{if (memory.get(key)===made) memory.delete(key);});
    bridge.say(id,text,voice.speaker,steps);
    return made;
  }

  /* ---------- the sound ---------- */
  function tone() {
    if (!sound||sound.state==="closed") sound=new AudioContext({sampleRate:RATE});
    if (sound.state==="suspended") sound.resume().catch(()=>{});
    return sound;
  }
  const talk=on=>{window.LanceSpeaker?.talk?.(on);};
  function stop() {
    turn++;if (nodes.size) talk(false);
    if (waiting.size) {bridge?.stop();const left=[...waiting.values()];waiting.clear();for (const wait of left) wait.fail(new Error("stopped"));}
    for (const node of nodes) try {node.onended=null;node.stop();} catch(_) {}
    nodes=new Set();const end=onEnd;onEnd=null;end?.();
  }
  /* end() when it is over or stopped; fail(rest) with what was not said, for the voice of the device. */
  function say(text,{end=null,fail=null}={}) {
    stop();if (!on()) return false;
    const parts=pieces(spelled(String(text)));if (!parts.length) return false;
    const me=turn, voice=by(chosen), context=tone();let at=0, said=0;
    onEnd=end;
    (async()=>{
      for (let index=0;index<parts.length;index++) {
        for (let next=index;next<=index+AHEAD&&next<parts.length;next++) make(voice,parts[next]).catch(()=>{});
        const pcm=await make(voice,parts[index]);if (me!==turn) return;
        if (broken&&index+1<parts.length) {said=index;throw new Error("slow");}
        const buffer=context.createBuffer(1,pcm.length,RATE), node=context.createBufferSource(), volume=context.createGain();
        buffer.copyToChannel(pcm,0);node.buffer=buffer;volume.gain.value=voice.gain;node.connect(volume);volume.connect(context.destination);
        at=Math.max(at,context.currentTime+.04);node.start(at);at+=pcm.length/RATE;said=index+1;
        nodes.add(node);talk(true);const last=index===parts.length-1;
        node.onended=()=>{nodes.delete(node);if (!nodes.size) talk(false);if (last&&me===turn) {const over=onEnd;onEnd=null;over?.();}};
        // A long reading is made little by little: a few seconds ahead are enough.
        while (me===turn&&at-context.currentTime>STORED) await new Promise(done=>setTimeout(done,500));
        if (me!==turn) return;
      }
    })().catch(()=>{
      if (me!==turn) return;
      const left=parts.slice(said).join(" ");
      // What is already playing goes to its end; then the device says the rest.
      const hand=()=>{if (me!==turn) return;turn++;nodes=new Set();talk(false);onEnd=null;broken=true;memory.clear();bridge.close();window.LanceVoices?.repaint();if (fail) fail(left); else end?.();};
      const playing=[...nodes].at(-1);if (playing) playing.onended=hand; else hand();
    });
    return true;
  }
  /* The model takes a lot of memory. The app closes it alone after some minutes without a word; the English course, which
     has its own voices and the call, asks for it at once. */
  function rest() {stop();try {bridge?.close();} catch(_) {}}
  function warm() {if (on()) bridge.open();}
  document.addEventListener("visibilitychange",()=>{if (document.hidden&&chosen) stop();});

  return window.LanceTutorVoices=Object.freeze({on,say,stop,warm,rest,
    house:{pack:PACK,voices:VOICES,can,on,keep,warm,wanted:"",get chosen() {return chosen;},empty() {memory.clear();rest();},
      offer:"As 10 vozes vêm em um pacote só, de {size}. Baixe uma vez, de preferência no Wi-Fi. Depois funcionam sem internet.",
      chose:"{name} é a voz em português.",rules:true,hello:["Olá! Vamos estudar um pouco hoje?","pt-BR"]}});
})();
