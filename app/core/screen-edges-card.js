/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The sides of the screen lying down, in the hands of the person: a drawing of the phone that answers at once, two sides
   to widen or narrow, and the way back to automatic. And one hint, once, the first time the phone is turned. */
Object.assign(UI_MESSAGES,{
  "Tela deitada":["Screen lying down","Pantalla acostada"],
  "Espaço livre em cada lateral quando o aparelho está deitado.":["Free room on each side when the device is lying down.","Espacio libre a cada lado cuando el aparato está acostado."],
  "Lado da câmera":["Camera side","Lado de la cámara"],"Outro lado":["Other side","Otro lado"],"Lado esquerdo":["Left side","Lado izquierdo"],"Lado direito":["Right side","Lado derecho"],
  "Diminuir":["Less","Reducir"],"Aumentar":["More","Aumentar"],"Voltar ao automático":["Back to automatic","Volver al automático"],
  "Automático: só o que a câmera cobre fica livre.":["Automatic: only what the camera covers stays free.","Automático: solo queda libre lo que cubre la cámara."],
  "Automático: a tela usa toda a largura.":["Automatic: the screen uses the whole width.","Automático: la pantalla usa todo el ancho."],
  "Ajuste seu, guardado só neste aparelho.":["Your own setting, kept only on this device.","Ajuste propio, guardado solo en este aparato."],
  "Prévia da tela deitada: {near} de um lado e {far} do outro.":["Preview of the screen lying down: {near} on one side and {far} on the other.","Vista previa de la pantalla acostada: {near} de un lado y {far} del otro."],
  "Se algo ficar perto da câmera, toque para ajustar as laterais.":["If something is too close to the camera, tap to adjust the sides.","Si algo queda cerca de la cámara, toca para ajustar los lados."]
});
const screenEdgesCard=(()=>{
  const WIDE=832, camera=()=>screenEdges.device.spots.length>0;
  const shown=()=>camera()||screenEdges.manual()||matchMedia("(pointer:coarse)").matches;
  const label=(near)=>camera()?near?"Lado da câmera":"Outro lado":near?"Lado esquerdo":"Lado direito";
  const side=(id,near)=>'<div class="edge-side" role="group" aria-labelledby="'+id+'Name"><span class="edge-name" id="'+id+'Name">'+uiText(label(near))+'</span><span class="edge-steps">'+
    [["-","Diminuir","M5 12h14"],["+","Aumentar","M12 5v14M5 12h14"]].map(([sign,name,path],index)=>(index?'<output id="'+id+'"></output>':"")+'<button type="button" data-edge="'+(near?"near":"far")+'" data-step="'+sign+'" aria-label="'+escapeHTML(uiText(name)+": "+uiText(label(near)))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg></button>').join("")+'</span></div>';
  const markup=()=>shown()?'<section class="settings-card edge-card"><h2 id="screenEdgesTitle" tabindex="-1">'+uiText("Tela deitada")+'</h2><p>'+uiText("Espaço livre em cada lateral quando o aparelho está deitado.")+'</p>'+
    '<div class="edge-phone" role="img"><i class="edge-camera"'+(camera()?"":" hidden")+'></i><i class="edge-room" data-room="near"></i><span class="edge-board"></span><span class="edge-lines"><i></i><i></i><i></i></span><i class="edge-room" data-room="far"></i></div>'+
    side("edgeNear",true)+side("edgeFar",false)+'<p class="edge-state" role="status"></p><button type="button" class="settings-action" id="edgeAuto">'+uiText("Voltar ao automático")+'</button></section>':"";
  function now() {
    const {near,far}=screenEdges.own, base=screenEdges.least();
    return {near:near===null?base:Math.max(near,base),far:far??0,base};
  }
  function paint() {
    const card=document.querySelector("#settings .edge-card"); // the screen may turn before the main script of the page runs
    if (!card) return;
    const room=now(), manual=screenEdges.manual(), phone=card.querySelector(".edge-phone");
    for (const key of ["near","far"]) {
      card.querySelector(key==="near"?"#edgeNear":"#edgeFar").textContent=room[key];
      phone.querySelector('[data-room="'+key+'"]').style.width=room[key]/WIDE*100+"%";
      const [less,more]=card.querySelectorAll('[data-edge="'+key+'"]');
      less.disabled=room[key]<=(key==="near"?room.base:0);more.disabled=room[key]>=screenEdges.MOST;
    }
    phone.setAttribute("aria-label",uiText("Prévia da tela deitada: {near} de um lado e {far} do outro.",{near:room.near,far:room.far}));
    card.querySelector(".edge-state").textContent=uiText(manual?"Ajuste seu, guardado só neste aparelho.":camera()?"Automático: só o que a câmera cobre fica livre.":"Automático: a tela usa toda a largura.");
    card.querySelector("#edgeAuto").disabled=!manual;
  }
  function bind() {
    const card=document.querySelector("#settings .edge-card"); // the screen may turn before the main script of the page runs
    if (!card) return;
    const say=kept=>{paint();if (!kept) card.querySelector(".edge-state").textContent=uiText("Não foi possível salvar as preferências neste aparelho.");};
    card.querySelectorAll("[data-edge]").forEach(button=>button.onclick=()=>{
      const room=now(), key=button.dataset.edge, low=key==="near"?room.base:0, step=screenEdges.STEP;
      const next=Math.max(low,Math.min(screenEdges.MOST,(Math.round(room[key]/step)+(button.dataset.step==="+"?1:-1))*step));
      say(screenEdges.set(key==="near"?next:screenEdges.own.near,key==="far"?next:screenEdges.own.far));
      if (button.disabled) card.querySelector('[data-edge="'+key+'"]:not(:disabled)')?.focus({preventScroll:true});
    });
    card.querySelector("#edgeAuto").onclick=()=>{say(screenEdges.set(null,null));card.querySelector("#screenEdgesTitle").focus({preventScroll:true});};
    paint();
  }

  /* The hint. A game, a lesson or a window goes first: it waits, and comes when the screen is free and still lying down. */
  let waiting=0, hint=null;
  function tell() {
    clearTimeout(waiting);waiting=0;
    const {device,own}=screenEdges;
    if (hint||own.told||screenEdges.manual()||!screenEdges.lying||!(window.LanceFiles||device.left||device.right)) return;
    const seen=()=>{hint=null;screenEdges.tell();};
    hint={id:"edgesNotice",icon:"lying",title:uiText("Tela deitada"),body:uiText("Se algo ficar perto da câmera, toque para ajustar as laterais."),
      act(){seen();settingsPages.open("screenEdgesTitle");},gone:seen,waited(){hint=null;waiting=setTimeout(tell,4000);}};
    appNotice.show(hint);
  }
  screenEdges.watch(()=>{
    paint();
    if (screenEdges.lying) {if (!waiting) waiting=setTimeout(tell,700);}
    else {
      clearTimeout(waiting);waiting=0;
      if (hint&&document.getElementById("edgesNotice")) {hint=null;screenEdges.tell();appNotice.drop(notice=>notice.id==="edgesNotice");}
    }
  });
  return Object.freeze({markup,bind});
})();
