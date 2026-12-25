/* SPDX-License-Identifier: AGPL-3.0-only */
/* Tema, paleta e tamanho de letra antes do primeiro desenho, com as mesmas preferências do xadrez. */
(()=>{
 /* Testes do app: a página só abre na área de teste depois de trocar a memória de verdade pela de teste. */
 if(window!==top&&window.frameElement?.lanceTestArea&&!window.lanceTestArea){
  if(window.lanceAreaAsked){window.stop();throw new Error("test area unavailable");}
  window.lanceAreaAsked=true;
  document.write('<script src="../core/test-area.js"><\/script><script src="../core/english-boot.js"><\/script>');
  return;
 }
 /* O curso abre dentro do app. Quem chega direto neste endereço, por um atalho antigo, vai para lá. */
 if(window===top){try{localStorage.setItem("lcCourse",'"english"');}catch(_){}window.stop();location.replace("../index.html");return;}
 try{parent.appFaults?.watch(window);}catch(_){}
 const root=document.documentElement;let saved={};
 try{saved=JSON.parse(localStorage.getItem("lcPrefs"))||{};}catch(_){}
 root.dataset.theme=saved.appearance==="light"||saved.appearance==="dark"?saved.appearance:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
 root.dataset.textSize=["normal","large","extra"].includes(saved.textSize)?saved.textSize:"normal";
 root.dataset.lmPalette=["original","folha","oceano","cobre","estudio","aurora"].includes(saved.palette)?saved.palette:"original";
 root.dataset.navStyle=saved.navStyle==="classic"?"classic":"floating";
 root.dataset.motion=saved.motion==="off"?"off":"auto";
 // The app has already decided which commemorative theme is on, with its dates and its choices.
 try{root.dataset.season=parent.document.documentElement.dataset.season||"";}catch(_){root.dataset.season="";}
})();
