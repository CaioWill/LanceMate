/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The voice call of the English course: who can use it, the packs, and the door between the course, the screens
   (call-screen.js) and the engine (call-engine.js). Everything runs on the device: the text and the sound of a call
   stay in memory and are gone when it ends. The other files are only read when somebody opens the call. */
const appCall=(()=>{
  const PACKS=["ouvido-en-1","vozes-en-1","ligacao-en-1"], KEY="lcCall", SPACE=350;
  const FILES=["english-speech-core","call-core","call-themes","call-people","call-art","call-faces","call-expression","call-ideas","call-better","call-fits","call-engine","call-screen"];
  let stage=null, opening=false, screen=null, engine=null, reading=null, brain=null, answers=0, asked=new Map(), score=null, wanted=false, unit=1, done=null, returnTo=null;

  const able=()=>{try {return Boolean(window.LanceCall?.able());} catch(_) {return false;}};
  const list=()=>PACKS.map(id=>appPacks.state(id));
  const ready=()=>list().every(pack=>pack.ready);
  const memory=()=>{try {const saved=JSON.parse(localStorage.getItem(KEY));return saved&&typeof saved==="object"?moved(saved):{};} catch(_) {return {};}};
  const keep=change=>{try {localStorage.setItem(KEY,JSON.stringify({...memory(),...change}));} catch(_) {}};
  // Clari took the place of Noor in 1.3.0: what the person told one goes to the other, once, without the lines that say the old name.
  function moved(saved) {
    if (!("noor" in saved)) return saved;
    const {noor,...rest}=saved,lines=(Array.isArray(noor)?noor:[]).filter(line=>typeof line==="string"&&!/\bnoor\b/i.test(line));
    if (lines.length) rest.clari=[...lines,...(rest.clari??[])].slice(-6);
    try {localStorage.setItem(KEY,JSON.stringify(rest));} catch(_) {}
    return rest;
  }

  /* Android may end the page in the middle of a call, for lack of memory. The app comes back alone, and says what happened. */
  const live=on=>{if (on||memory().viva) keep({viva:on?Date.now():0});};
  setTimeout(()=>{
    const since=Date.now()-(memory().viva||0);live(false);
    if (since<15*60000) appNotice.show({id:"callFell",icon:"alert",title:uiText("A ligação caiu"),body:uiText("Pode ter faltado memória no aparelho. Feche outros aplicativos e ligue de novo."),stay:true});
  },1500);

  /* ---------- the packs, one after the other, as if they were one ---------- */
  function next() {
    if (!wanted) return;
    const waiting=PACKS.find(id=>!appPacks.state(id).ready);
    if (!waiting) {wanted=false;return;}
    if (!appPacks.state(waiting).running) appPacks.start(waiting);
  }
  const pack={
    estado:()=>ready()?"pronto":list().some(one=>one.running)?"baixando":list().some(one=>one.got&&!one.ready)||wanted?"pausado":"falta",
    erro:()=>list().map(one=>one.error).find(Boolean)||"",
    progresso:()=>list().reduce((sum,one)=>sum+one.got,0)/list().reduce((sum,one)=>sum+one.total,0),
    falta:()=>Math.round(list().reduce((sum,one)=>sum+one.total-one.got,0)/1e6),
    baixa() {wanted=true;for (const id of PACKS) appPacks.dismiss(id);next();},
    pausa() {if (list().some(one=>one.running)) {wanted=false;for (const id of PACKS) if (appPacks.state(id).running) appPacks.pause(id);} else this.baixa();},
    ligando:()=>Aguenta.ligando({...facts(),espaco:null}),
    avalia:()=>Aguenta.avalia({...facts(),espacoPreciso:pack.falta()+SPACE},score)
  };
  const facts=()=>{try {return JSON.parse(LanceCall.facts());} catch(_) {return {};}};
  appPacks.watch((id,state)=>{
    if (!PACKS.includes(id)) return;
    if (state.error&&state.error!=="network") wanted=false; else if (state.ready) next();
    screen?.progresso();
  });

  /* ---------- the program that thinks ---------- */
  window.lanceCall=(what,id,value)=>{
    if (what==="ready"||what==="error") {const wait=brain;if (!wait) return;if (what==="ready") wait.done(); else {brain=null;wait.fail(new Error(value));for (const one of asked.values()) one.fail(new Error("closed"));asked.clear();if (engine?.viva) engine.cai();}return;}
    const wait=asked.get(id);if (!wait) return;
    if (what==="part") wait.part(value); else {asked.delete(id);if (what==="done") wait.done(); else wait.fail(new Error(value));}
  };
  function think() {
    if (brain) return brain.promise;
    const mine=brain={};mine.promise=new Promise((done,fail)=>{mine.done=done;mine.fail=fail;});mine.promise.catch(()=>{});
    LanceCall.open();return mine.promise;
  }
  const ask=(body,{signal,parte})=>new Promise((done,fail)=>{
    const id=++answers;if (signal.aborted) {fail(new DOMException("","AbortError"));return;}
    signal.addEventListener("abort",()=>{if (asked.delete(id)) {LanceCall.stop(id);fail(new DOMException("","AbortError"));}},{once:true});
    asked.set(id,{part:parte,done,fail});LanceCall.ask(id,JSON.stringify(body));
  });

  /* ---------- opening and closing ---------- */
  const load=()=>reading||=(async()=>{
    const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="./core/call.css";document.head.append(sheet);
    await new Promise((done,fail)=>{sheet.onload=done;sheet.onerror=fail;});
    // All at once, but run in this order.
    await Promise.all(FILES.filter(name=>name!=="english-speech-core"||!window.SpeechCore).map(name=>new Promise((done,fail)=>{
      const script=document.createElement("script");script.async=false;script.src="./core/"+name+".js";script.onload=done;script.onerror=fail;document.head.append(script);
    })));
  })().catch(error=>{reading=null;throw error;});
  function build() {
    engine=LigacaoMotor.cria({ia:ask,abreIA:think,fechaIA() {brain=null;asked.clear();LanceCall.close();},
      abreVoz:async(name,calm)=>{await appVoices.prepare(name);return {sampleRate:VoicesCore.RATE,stream:text=>appVoices.stream(name,text,calm),cala:()=>appVoices.stop()};},
      abreOuvido() {const worker=new Worker("core/call-ear-worker.js");worker.base=new URL("pacotes/ouvido-en-1/",location.href).href;return worker;},
      tap:"core/english-speech-tap.js",nota:(what,value)=>window.lanceCallNote?.(what,value)}); // lanceCallNote: only the tests on the device set it
    const dial=engine.liga;engine.liga=choice=>{live(true);return dial(choice);};
  }
  /* The loudspeaker button. LanceSpeaker is the way out of the sound on Android; in a browser there is nothing to choose.
     The choice of the person is kept for the next call; without one, the device decides. */
  const loudspeaker=window.LanceSpeaker?{
    comeca() {const kept=memory().alto;return JSON.parse(LanceSpeaker.begin(kept===undefined?"":kept?"loud":"ear"));},
    troca(on) {const state=JSON.parse(LanceSpeaker.set(on));if (state.choice&&!state.failed&&state.out!=="headset") keep({alto:on});return state;},
    acaba() {LanceSpeaker.end();}}:null;
  window.lanceSpeaker=state=>screen?.saida(state);
  async function open({unidade=1,livre=false,pessoa="",perguntas=null,aoRever=null,aoFim=null}={}) {
    // The widget was touched with this screen open: the other call takes its place, unless somebody is talking.
    if (stage&&pessoa&&!engine?.viva&&ready()) close();
    if (!able()||stage||opening) return false;
    returnTo=document.activeElement;opening=true; // a second tap while the files arrive must not build a second screen
    try {await load();} finally {opening=false;}
    unit=unidade;done=aoFim;
    if (!engine) build();
    stage=document.createElement("div");stage.id="callStage";stage.setAttribute("role","dialog");stage.setAttribute("aria-modal","true");stage.setAttribute("aria-label",uiText("Ligação"));
    for (const node of document.body.children) if (!node.inert) {node.inert=true;node.dataset.callBehind="";}
    document.body.append(stage);
    for (const id of PACKS) appPacks.state(id);
    if (score===null&&!ready()) {try {score=Aguenta.nota(await Aguenta.mede());} catch(_) {score=null;}}
    if (!stage) return false;
    screen=LigacaoTela.cria({raiz:stage,motor:engine,unidade:unit,livre,perguntas,amostra:id=>"raw/voices/"+id+".ogg",pacote:pack,
      memoria:id=>memory()[id]??[],visto:id=>memory().visual?.[id],viu:(id,look)=>keep({visual:{...memory().visual,[id]:look}}),guarda:(id,lines)=>keep({[id]:[...(memory()[id]??[]),...lines].slice(-6)}),
      aoRever:phrase=>aoRever?.(phrase),aoFim:result=>{live(false);keep({vezes:(memory().vezes??0)+1});done?.(result);},
      aoRelatar:({pessoa,trecho})=>{const subject=Object.freeze({course:"ingles",area:"ligacao",key:"ligacao:"+pessoa,title:uiText("Ligação"),shown:trecho});contentReportOpen(subject,null,()=>subject);},
      aoSair:close,alto:loudspeaker});
    if (pessoa&&ready()) screen.convida(pessoa); else screen.abre();
    window.LanceFiles?.keepScreenOn?.(true);
    return true;
  }
  function close() {
    if (!stage) return;
    live(false);
    screen?.fecha();screen=null;window.LanceSpeaker?.end();engine?.solta();stage.remove();stage=null;
    for (const node of document.querySelectorAll("[data-call-behind]")) {node.inert=false;delete node.dataset.callBehind;}
    appVoices.rest?.();window.LanceFiles?.keepScreenOn?.(false);
    if (returnTo?.isConnected) returnTo.focus({preventScroll:true});returnTo=null;
  }
  /* The back key: one screen at a time; during a call it hangs up. */
  function back() {
    if (!stage) return false;
    const button=stage.querySelector('[data-a="cancela"],[data-a="desliga"],.lig-topo button,[data-a="sai"]');
    if (button) button.click(); else close();
    return true;
  }
  document.addEventListener("visibilitychange",()=>{if (document.hidden&&stage) {live(false);if (engine?.viva) engine.desliga(); else screen?.larga(); window.LanceSpeaker?.end();engine?.solta();}});
  document.addEventListener("keydown",event=>{if (event.key==="Escape"&&stage&&!document.querySelector("dialog[open]")) {event.preventDefault();back();}});
  const forget=()=>{try {localStorage.removeItem(KEY);} catch(_) {}};
  // The voices belong to the card "Vozes" and stay there.
  const OWN=PACKS.filter(id=>id!=="vozes-en-1");
  const erase=()=>{wanted=false;return Promise.all(OWN.map(id=>appPacks.erase(id)));};
  const size=()=>Math.round(OWN.reduce((sum,id)=>sum+appPacks.state(id).total,0)/1e8)/10;
  const holds=()=>OWN.some(id=>appPacks.state(id).got>0);
  return Object.freeze({able,ready,open,close,back,forget,erase,size,holds,packs:PACKS,remembers:()=>Object.keys(memory()).some(key=>!["vezes","alto","visual","viva"].includes(key)),get visible() {return Boolean(stage);},get face() {return screen?.cara??null;}});
})();
window.LanceCalls=appCall;
Object.assign(UI_MESSAGES,{
  "Ligação":["Call","Llamada"],
  "Para ligar, abra Aprender e depois Explorar, no inglês. Tudo acontece neste aparelho.":["To call, open Learn and then Explorar, in English. Everything happens on this device.","Para llamar, abre Aprender y después Explorar, en inglés. Todo ocurre en este dispositivo."],
  "Apagar o pacote da ligação ({size} GB)":["Delete the call pack ({size} GB)","Borrar el paquete de la llamada ({size} GB)"],
  "Apagar mesmo? Toque de novo":["Really delete? Tap again","¿Borrar de verdad? Toca otra vez"],
  "Esquecer o que lembram de mim":["Forget what they remember about me","Olvidar lo que recuerdan de mí"],
  "A ligação caiu":["The call dropped","La llamada se cortó"],
  "Pode ter faltado memória no aparelho. Feche outros aplicativos e ligue de novo.":["The device may have run out of memory. Close other apps and call again.","Puede que al dispositivo le faltara memoria. Cierra otras aplicaciones y vuelve a llamar."],
  "Pronto, esqueceram.":["Done, they forgot.","Listo, lo olvidaron."]
});
