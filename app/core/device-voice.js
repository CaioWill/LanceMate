/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The one door to the voice of the device for what the app reads aloud: through the bridge on Android, whose WebView
   has no speechSynthesis, and through the browser elsewhere. Each text goes with its own language; nothing leaves the device. */
const deviceVoice=(()=>{
  const LANGUAGES=new Set(["pt-BR","en","es"]), LIMIT=280;
  let done=null, told=false, own=null;
  const bridge=()=>window.LanceVoice?.narrar?window.LanceVoice:null;
  const has=()=>Boolean(bridge()||window.speechSynthesis||window.LanceTutorVoices?.on());
  /* Long texts go sentence by sentence: voices stop in the middle of a long one. */
  function pieces(text) {
    const out=[];
    for (const sentence of text.replace(/\s+/g," ").trim().match(/[^.!?;]+(?:[.!?;]+(?=\s|$)|[.!?;]+|$)/g)||[]) {
      const last=out.at(-1);
      if (last&&last.length+sentence.length<LIMIT) out[out.length-1]+=sentence; else out.push(sentence.trim());
    }
    return out.map(piece=>piece.trim()).filter(piece=>/[\p{L}\p{N}]/u.test(piece));
  }
  function finish(ok=true) {
    const end=done;done=null;end?.();
    if (!ok&&end&&!told) {told=true;tell();}
  }
  function tell() {
    const note=document.createElement("p");note.className="voice-missing";note.setAttribute("role","status");
    note.textContent=uiText("Este aparelho não tem voz neste idioma. Instale uma nas configurações de voz do aparelho.");
    document.body.append(note);setTimeout(()=>note.remove(),6000);
  }
  function say(text,language="pt-BR",onEnd,{device=false}={}) {
    const lines=pieces(String(text)), lang=LANGUAGES.has(language)?language:"pt-BR";
    stop();if (!lines.length) return false;
    // English and Portuguese go to the voice chosen in the settings, when there is one; without it, or if it fails, to the device.
    const chosen=device?null:lang==="en"?window.LanceVoices:lang==="pt-BR"?window.LanceTutorVoices:null;
    if (chosen?.on()) {
      done=onEnd||(()=>{});own=chosen;const mine=done, over=()=>{if (done===mine) {own=null;finish();}};
      if (chosen.say(lines.join(" "),{end:over,fail:rest=>{if (done===mine) {own=null;done=null;if (!say(rest||text,language,onEnd,{device:true})) onEnd?.();}}})) return true;
      own=null;done=null;
    }
    if (!has()) return false;
    done=onEnd||(()=>{});const mine=done;
    try {
      const android=bridge();
      if (android) android.narrar(lines.join("\n"),lang,1.05);
      else lines.forEach((line,index)=>{
        const part=new SpeechSynthesisUtterance(line);part.lang=lang;part.rate=1.05;
        const over=()=>{if (done===mine) finish();};
        if (index===lines.length-1) part.onend=over;
        part.onerror=over;speechSynthesis.speak(part);
      });
      return true;
    } catch(_) {finish();return false;}
  }
  /* Only what was started here is stopped: the English course speaks through the same device. */
  function stop() {
    if (!done) return;
    if (own) {const voice=own;own=null;done=null;voice.stop();return;}
    try {const android=bridge();if (android) android.parar(); else window.speechSynthesis?.cancel();} catch(_) {}
    finish();
  }
  window.lanceVoiceEnd=finish; // the bridge calls it: false when the device has no voice in that language
  return Object.freeze({has,say,stop,pieces});
})();
