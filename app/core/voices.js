/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The voices of the app, for both courses: which one reads English, the pack that brings them and the card "Vozes" of
   the settings, which also shows the Portuguese voices of voices-pt.js. Text and sound never leave the device.
   say() answers false when the device has to speak instead; device-voice.js and english-app.js ask here first. */
const appVoices=(()=>{
  const PACK="vozes-en-1", KEY="lcVoices", {VOICES,RATE,stretcher,trim,join,lone,first}=window.VoicesCore, KEEP=24;
  // A module with one Relaxed SIMD instruction: the device either compiles it or uses the plain engine.
  const PROBE=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,61,1,59,0,...Array(3).fill([253,12,...Array(16).fill(0)]).flat(),253,133,2,11]);
  const $=selector=>document.querySelector(selector), by=name=>VOICES.find(voice=>voice.name===name);
  let chosen=saved(), worker=null, starting=null, calls=0, broken=false, rest=0;
  let sound=null, turn=0, making=0, nodes=new Set(), onEnd=null, sample="";
  const waiting=new Map(), known=new Map(), memory=new Map();

  function saved() {try {const name=JSON.parse(localStorage.getItem(KEY))?.en;return by(name)?name:"";} catch(_) {return "";}}
  function keep(name) {chosen=name;broken=false;let all={};try {all=JSON.parse(localStorage.getItem(KEY))||{};} catch(_) {}try {localStorage.setItem(KEY,JSON.stringify({...all,en:name}));} catch(_) {}changed();}
  const can=()=>Boolean(appPacks.offered(PACK)&&window.Worker&&window.AudioContext&&window.WebAssembly&&window.DecompressionStream);
  const on=()=>Boolean(chosen&&!broken&&can()&&appPacks.state(PACK).ready);
  /* The English course redraws its listening buttons; the card says the new name. */
  function changed() {window.LanceShell?.voiceChanged?.();paint();}

  /* ---------- the engine, in a worker, open only while it is needed ---------- */
  function call(message,transfer=[],chunk=null) {
    return new Promise((done,fail)=>{const id=++calls;waiting.set(id,{done,fail,chunk});if (message.type==="say") making=id;worker.postMessage({...message,id},transfer);});
  }
  function open() {
    if (starting) return starting;
    const mine=worker=new Worker("core/voices-worker.js",{type:"module"});
    mine.onmessage=({data})=>{
      const wait=waiting.get(data.id);if (!wait) return;
      if (data.pcm) {wait.chunk?.(data.pcm);return;}
      waiting.delete(data.id);if (data.ok) wait.done(data.value); else wait.fail(new Error(data.error));
    };
    mine.onerror=event=>{event.preventDefault?.();if (worker===mine) sleep();};
    const file=name=>appPacks.read(PACK,name);
    return starting=Promise.all([file(WebAssembly.validate(PROBE)?"engine-fast.wasm.gz":"engine.wasm.gz"),file("model.q8.gguf"),file("tokenizer.json"),file("config.json")])
      .then(([engine,weights,tokenizer,config])=>{
        if (worker!==mine) throw new Error("closed");
        return call({type:"load",engine,weights,tokenizer,config},[engine,weights,tokenizer,config]);
      }).catch(error=>{if (worker===mine) sleep();throw error;});
  }
  function sleep() {
    worker?.terminate();worker=starting=null;known.clear();
    for (const wait of waiting.values()) wait.fail(new Error("closed"));waiting.clear();
  }
  const teach=name=>{
    if (!known.has(name)) known.set(name,appPacks.read(PACK,name+".safetensors").then(data=>call({type:"voice",name,data},[data])));
    return known.get(name);
  };
  const warm=()=>on()?open().then(()=>teach(chosen)).catch(()=>{}):Promise.resolve();
  /* The whole sound of a text; chunk() gets it as it is made. */
  async function make(name,text,chunk) {
    const key=name+"|"+text, ready=memory.get(key);
    if (ready) {memory.delete(key);memory.set(key,ready);chunk?.(ready);return ready;}
    await open();await teach(name);
    const list=[], whole=await call({type:"say",name,text},[],pcm=>{list.push(pcm);chunk?.(pcm);})!==null, all=join(list);
    if (!whole) return all;   // stopped halfway: half a sentence is never kept as the sentence
    memory.set(key,all);if (memory.size>KEEP) memory.delete(memory.keys().next().value);
    return all;
  }

  /* ---------- the sound ---------- */
  function tone() {
    if (!sound||sound.state==="closed") sound=new AudioContext({sampleRate:RATE});
    if (sound.state==="suspended") sound.resume().catch(()=>{});
    return sound;
  }
  // On Android the music of another app goes down while a voice speaks, and comes back after it.
  const talk=on=>{window.LanceSpeaker?.talk?.(on);};
  function stop() {
    turn++;sample="";if (nodes.size) talk(false);if (making) {worker?.postMessage({type:"stop",id:making});waiting.get(making)?.done(null);waiting.delete(making);making=0;}
    for (const node of nodes) try {node.onended=null;node.stop();} catch(_) {}
    nodes=new Set();const end=onEnd;onEnd=null;end?.();
  }
  // The engine knows only the plain apostrophe: with the printed one, "don’t" would be read as two pieces.
  const straight=text=>String(text).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').trim();
  function line(pitch=1) {
    const context=tone();let at=0;
    return {put(pcm) {
      if (!pcm.length) return;
      const buffer=context.createBuffer(1,pcm.length,RATE), node=context.createBufferSource();
      buffer.copyToChannel(pcm,0);node.buffer=buffer;node.playbackRate.value=pitch;node.connect(context.destination);
      at=Math.max(at,context.currentTime+.04);node.start(at);at+=pcm.length/RATE/pitch;
      nodes.add(node);talk(true);node.onended=()=>{nodes.delete(node);if (!nodes.size) {talk(false);node.last?.();}};this.node=node;
    },gap(seconds) {at=Math.max(at,context.currentTime)+seconds;},node:null};
  }
  /* slow: 0 normal, 1 slow, 2 in small groups of words with a pause between them. groups() comes from the English course.
     The series gives each character a voice, a tone and a pace, and names the next line, which is made while this one plays. */
  function say(text,{slow=0,groups=null,end=null,fail=null,voice="",tone:pitch=1,pace=0,next=null}={}) {
    stop();text=straight(text);
    if (!on()||!text) return false;
    const me=turn, name=by(voice)?voice:chosen, parts=slow===2&&groups?.length?groups.map(straight):[text], many=/\S\s+\S/.test(text), times=pace||(!slow?1:slow===2||!many?1.5:1.9);
    onEnd=end;
    (async()=>{
      const out=line(pitch);
      for (const part of parts) {
        if (parts.length>1||lone(part)) {
          const pcm=await (lone(part)?word(name,part):make(name,part).then(pcm=>trim(pcm)));if (me!==turn) return;
          if (times>1) {const slower=stretcher(times);out.put(slower.push(pcm));out.put(slower.end());} else out.put(pcm);
          if (parts.length>1) out.gap(.45);continue;
        }
        const slower=times>1?stretcher(times):null, start=performance.now();let hold=[],held=0,made=0,going=false;
        await make(name,part,pcm=>{
          if (me!==turn) return;
          made+=pcm.length/RATE;const ready=slower?slower.push(pcm):pcm;
          if (going) {out.put(ready);return;}
          hold.push(ready);held+=ready.length/RATE;
          // Starts when nothing will be missing: a fast device after a moment, a slow one with the sentence whole.
          if (held>=.4&&made*times/((performance.now()-start)/1000)>1.25) {going=true;out.put(join(hold));hold=[];}
        });
        if (me!==turn) return;
        out.put(join(hold));if (slower) out.put(slower.end());
      }
      making=0;if (!out.node) throw new Error("silence");
      const over=()=>{if (me===turn) {const last=onEnd;onEnd=null;last?.();}};
      if (nodes.size) out.node.last=over; else over();
      if (next&&by(next.voice)&&me===turn) make(next.voice,straight(next.text)).catch(()=>{});
    })().catch(()=>{if (me!==turn) return;making=0;broken=true;sleep();onEnd=null;changed();if (fail) fail(); else end?.();});
    return true;
  }
  /* The sound of a word alone, without what the engine sometimes leaves after it; stops the engine as soon as the word is over. */
  async function word(name,text) {
    const list=[];let done;const early=new Promise(resolve=>{done=resolve;});
    const whole=make(name,text,pcm=>{list.push(pcm);const cut=first(join(list));if (cut) {const mine=making;done(cut);if (mine) {worker?.postMessage({type:"stop",id:mine});}}});
    whole.catch(()=>{});
    return trim(await Promise.race([early,whole.then(pcm=>first(pcm)||pcm)]));
  }
  /* For a call: any voice of the pack, one sentence at a time, handed over as it is made. calm is how slow the unit asks. */
  const prepare=async name=>{await open();await teach(name);};
  async function* stream(name,text,calm=0) {
    const times=calm>=.6?1.16:calm>=.4?1.08:1, slower=times>1?stretcher(times):null, list=[];let wake=null, over=false, bad=null;
    const push=pcm=>{if (pcm.length) list.push(pcm);wake?.();};
    make(name,text,pcm=>push(slower?slower.push(pcm):pcm)).then(()=>{if (slower) push(slower.end());},error=>{bad=error;}).finally(()=>{making=0;over=true;wake?.();});
    for (;;) {
      while (list.length) yield list.shift();
      if (bad) throw bad;
      if (over) return;
      await new Promise(done=>{wake=done;});wake=null;
    }
  }
  async function hear(name) { // the sample comes with the app
    const again=sample===name;stop();if (again) {mark();return;}
    sample=name;mark();const me=turn;
    try {
      const data=await (await fetch(house().voices.find(voice=>voice.name===name).sample||"raw/voices/"+name.toLowerCase()+".mp3")).arrayBuffer(), buffer=await tone().decodeAudioData(data);
      if (me!==turn) return;
      const node=sound.createBufferSource();node.buffer=buffer;node.connect(sound.destination);nodes.add(node);talk(true);
      node.onended=()=>{nodes.delete(node);talk(false);if (me===turn) {sample="";mark();}};node.start();
    } catch(_) {if (me===turn) {sample="";mark();}}
  }

  /* ---------- the card in the settings ---------- */
  const WAVE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.500v3M6.600 7v10M10.200 9.500v5M13.800 6v12M17.400 8.500v7M21 10.500v3"/></svg>';
  const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="voice-go" d="M9 6.500v11l9-5.500z"/><path class="voice-halt" d="M8 8h8v8H8z"/></svg>', CHECK='<svg class="voice-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
  /* The two languages of the window: the pack, the voices and who keeps the choice. */
  const HOUSES={pt:window.LanceTutorVoices.house,en:{pack:PACK,voices:VOICES,can,on,keep,wanted:"",warm:()=>warm(),get chosen() {return chosen;},empty() {stop();sleep();memory.clear();},
    offer:"As 16 vozes vêm em um pacote só, de {size}. Baixe uma vez, de preferência no Wi-Fi. Depois funcionam sem internet.",
    chose:"{name} é a voz em inglês.",hello:["Hi! Are you ready to learn some English today?","en"]}};
  let language="en";
  const house=()=>HOUSES[language];
  const device=()=>uiText("Voz do aparelho"), now=which=>which.on()||which.chosen&&which.can()&&!appPacks.state(which.pack).known?which.chosen:device();
  const lineOf=(id,label,name,own)=>'<button type="button" class="appearance-picker voice-line" id="'+id+'" aria-haspopup="dialog" aria-expanded="false" aria-controls="appearanceChoiceDialog"><span class="voice-chip'+(own?" own":"")+'">'+WAVE+'</span><span class="appearance-picker-copy"><span>'+uiText(label)+'</span><strong>'+escapeHTML(name)+'</strong></span><span class="appearance-picker-arrow" aria-hidden="true">›</span></button>';
  /* host is the place of the card in the course that is open; add(fn) lets that course draw what is only its own under the two lines. */
  let more=null;
  const add=draw=>{more=draw;const box=$("#settingsVoices .voice-more");if (box) more(box);};
  function card(host) {
    $("#settingsVoices")?.remove();more=null;if (!host) return;
    host.innerHTML='<section class="settings-card voice-card" id="settingsVoices" tabindex="-1"><h3>'+uiText("Vozes")+'</h3><p>'+uiText("Valem para os dois cursos.")+'</p><div class="voice-lines"></div><div class="voice-more settings-preferences"></div></section>';
    paint();
  }
  function paint() {
    const box=$("#settingsVoices .voice-lines");if (!box) return;
    const focus=document.activeElement?.closest?.(".voice-line")?.id;
    box.innerHTML=lineOf("voicePortuguese","Em português",now(HOUSES.pt),HOUSES.pt.on())+lineOf("voiceEnglish","Em inglês",now(HOUSES.en),on());
    $("#voicePortuguese").onclick=event=>choose("pt",event.currentTarget);$("#voiceEnglish").onclick=event=>choose("en",event.currentTarget);
    if (focus) document.getElementById(focus)?.focus({preventScroll:true});
    more?.($("#settingsVoices .voice-more"));
  }

  /* ---------- the window: one voice in each row; the circle plays it, the rest chooses it ---------- */
  let wipe=false, note="";
  const row=(name,title,country,manner,current)=>'<div class="voice-row"'+(current?' data-current':"")+' data-voice="'+name+'"><button type="button" class="voice-play" aria-label="'+escapeHTML(uiText("Ouvir {name}",{name:title}))+'">'+PLAY+'</button>'+
    '<button type="button" class="voice-pick" aria-pressed="'+current+'"><span><strong>'+escapeHTML(title)+'</strong>'+(country?' <small>'+uiText(country)+'</small>':"")+'</span><span class="voice-manner">'+uiText(manner)+'</span></button>'+CHECK+'</div>';
  const FAIL={network:"A internet caiu. O que já chegou fica guardado: toque para continuar.",absent:"As vozes ainda não estão disponíveis para baixar. Não é problema do seu aparelho nem da sua internet.",
    damaged:"O pacote chegou com defeito e não foi guardado. Tente de novo.",room:"Não coube neste aparelho. Libere espaço e tente de novo."};
  /* The licence of the Portuguese model asks that whoever downloads it knows the rules of use. */
  const RULES=()=>'<details class="voice-rules"><summary>'+uiText("Regras de uso destas vozes")+'</summary><p>'+uiText("As vozes são geradas por computador, com o modelo Supertonic 3, da Supertone. Ao baixar, você aceita as regras dele.")+'</p><p>'+
    uiText("Não use para: violar a lei; prejudicar menores; enganar, difamar, assediar ou discriminar alguém; expor dados pessoais; se passar por outra pessoa; publicar a voz sem dizer que foi feita por máquina; dar conselho médico; ou decidir sobre direitos, justiça ou imigração.")+'</p><p>'+
    uiText("O texto completo da licença (BigScience Open RAIL-M) vem no pacote.")+'</p></details>';
  function offer() {
    const own=house(), pack=appPacks.state(own.pack), percent=Math.floor(100*pack.got/pack.total), size=appPacks.size(own.pack);
    if (pack.running) return '<div class="voice-pack" role="group" aria-label="'+uiText("Baixar as vozes")+'"><p class="voice-percent" role="status">'+uiText(percent>=100?"Conferindo o pacote…":"Baixando: {percent}%",{percent})+'</p><div class="voice-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'" aria-label="'+uiText("Baixar as vozes")+'"><i style="width:'+percent+'%"></i></div><button type="button" class="settings-action" data-pack="pause">'+uiText("Pausar")+'</button></div>';
    return '<div class="voice-pack" role="group" aria-label="'+uiText("Baixar as vozes")+'">'+(pack.error?'<p role="alert"><strong>'+uiText(FAIL[pack.error]||FAIL.network)+'</strong></p>':'<p>'+uiText(own.offer,{size})+'</p>'+(own.rules?RULES():""))+
      '<div class="settings-action-grid"><button type="button" class="settings-action" data-pack="later">'+uiText("Agora não")+'</button>'+(pack.error==="absent"?"":'<button type="button" class="settings-action voice-main" data-pack="start">'+uiText(pack.got?"Continuar a baixar":"Baixar")+'</button>')+'</div></div>';
  }
  function draw(focus) {
    const options=$("#appearanceChoiceOptions"), dialog=$("#appearanceChoiceDialog"), top=dialog.scrollTop, own=house(), voices=own.can(), pack=voices?appPacks.state(own.pack):{ready:false,got:0};
    const first=row("",device(),"","Já vem no aparelho, não baixa nada",!own.on());
    const list=group=>own.voices.filter(voice=>voice.group===group).map(voice=>row(voice.name,voice.name,voice.country,voice.manner,own.on()&&voice.name===own.chosen)+(own.wanted===voice.name&&!pack.ready?offer():"")).join("");
    options.innerHTML='<div class="voice-list">'+first+(voices?'<h3>'+uiText("Femininas")+'</h3>'+list("f")+'<h3>'+uiText("Masculinas")+'</h3>'+list("m")+
      (pack.ready||pack.got&&!pack.running&&!own.wanted?'<button type="button" class="settings-action'+(wipe?" danger":"")+'" data-pack="erase">'+uiText(wipe?"Apagar {size}? Toque de novo":"Apagar as vozes baixadas",{size:appPacks.size(own.pack)})+'</button>':""):'<p>'+uiText(!own.rules?"Este navegador não consegue usar as outras vozes.":window.LanceTutorVoice?"Este aparelho não consegue usar as outras vozes.":"As outras vozes em português só funcionam no app para Android.")+'</p>')+'</div><p class="sr-only" role="status" id="voiceNote">'+escapeHTML(note)+'</p>';
    options.querySelectorAll(".voice-play").forEach(button=>button.onclick=()=>{const name=button.parentNode.dataset.voice;if (name) hear(name); else {stop();mark();deviceVoice.say(...own.hello,null,{device:true});}});
    options.querySelectorAll(".voice-pick").forEach(button=>button.onclick=()=>pick(button.parentNode.dataset.voice));
    options.querySelectorAll("[data-pack]").forEach(button=>button.onclick=()=>pressed(button.dataset.pack));
    mark();dialog.scrollTop=top;
    if (focus) options.querySelector(focus)?.focus({preventScroll:focus.includes("voice-pick")});
    if (focus?.startsWith("[data-pack")) options.querySelector(".voice-pack")?.scrollIntoView({block:"nearest"});
  }
  function mark() {document.querySelectorAll("#appearanceChoiceOptions .voice-row").forEach(item=>item.toggleAttribute("data-playing",Boolean(sample)&&item.dataset.voice===sample));}
  const rowOf=name=>'[data-voice="'+name+'"] .voice-pick';
  function pick(name) {
    wipe=false;const own=house(), pack=appPacks.state(own.pack);
    if (!name||pack.ready) {own.wanted="";stop();choice(own,name);note=name?uiText(own.chose,{name}):uiText("Voz do aparelho escolhida.");draw(rowOf(name));own.warm();return;}
    if (pack.running) {own.wanted=name;draw('[data-pack="pause"]');return;}
    appPacks.dismiss(own.pack);own.wanted=name;draw('[data-pack="start"]');
  }
  const choice=(own,name)=>{own.keep(name);paint();};
  function pressed(what) {
    const own=house();
    if (what==="start") {appPacks.start(own.pack);return;}
    if (what==="pause") {appPacks.pause(own.pack);return;}
    if (what==="later") {const name=own.wanted;own.wanted="";appPacks.dismiss(own.pack);draw(rowOf(name));return;}
    if (!wipe) {wipe=true;draw('[data-pack="erase"]');return;}
    wipe=false;own.empty();appPacks.erase(own.pack).then(()=>{note=uiText("As vozes baixadas foram apagadas.");choice(own,"");if (showing()) draw(rowOf(""));});
  }
  function choose(which,opener) {
    const dialog=$("#appearanceChoiceDialog");language=which;house().wanted="";wipe=false;note="";
    dialog.classList.add("unified-themes","voice-window");
    $("#appearanceChoiceTitle").textContent=uiText(which==="pt"?"Voz em português":"Voz em inglês");
    windowBack($("#appearanceChoiceBack"));
    draw();
    dialog.onclose=()=>{stop();deviceVoice.stop();dialog.classList.remove("voice-window");opener=opener.isConnected?opener:document.getElementById(opener.id);opener?.setAttribute("aria-expanded","false");opener?.focus({preventScroll:true});};
    opener.setAttribute("aria-expanded","true");dialog.showModal();dialog.scrollTop=0;
    const current=dialog.querySelector("[data-current] .voice-pick");current?.focus({preventScroll:true});current?.scrollIntoView({block:"nearest"});
  }
  const showing=()=>$("#appearanceChoiceDialog")?.matches(".voice-window[open]");
  for (const [which,own] of Object.entries(HOUSES)) if (own.can()) {
    let seen="";
    appPacks.watch((id,pack)=>{
      if (id!==own.pack) return;
      const mine=showing()&&language===which, bar=mine&&$(".voice-bar"), percent=Math.floor(100*pack.got/pack.total);
      const state=[pack.ready,pack.running,pack.error,pack.known].join(), same=state===seen;seen=state;
      if (same) {if (bar) {bar.firstChild.style.width=percent+"%";bar.setAttribute("aria-valuenow",percent);$(".voice-percent").textContent=uiText(percent>=100?"Conferindo o pacote…":"Baixando: {percent}%",{percent});}return;}
      if (pack.ready&&own.wanted) {const name=own.wanted;own.wanted="";choice(own,name);if (mine) {note=uiText(own.chose,{name});draw(rowOf(name));}own.warm();return;}
      if (which==="en") changed(); else paint();
      if (mine) draw(pack.running?'[data-pack="pause"]':own.wanted?'[data-pack="start"]':undefined);
      if (which==="en"&&pack.ready&&window.LanceShell?.visible) warm();
    });
    if (own.chosen) appPacks.state(own.pack);
  }
  // Out of sight for a minute, the engine gives its memory back to the device.
  document.addEventListener("visibilitychange",()=>{clearTimeout(rest);if (document.hidden) {stop();rest=setTimeout(sleep,60000);} else if (window.LanceShell?.visible) warm();});
  return window.LanceVoices=Object.freeze({on,say,stop,prepare,stream,rest:()=>{if (!on()) sleep();},warm,card,add,repaint:paint,get chosen() {return chosen;}});
})();
