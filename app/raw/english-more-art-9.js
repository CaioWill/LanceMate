/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 9. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,WOOD2,c,cloud,ground,line,p,r,sky,tree}=A.kit;
A.add({
"m9:church":sky()+cloud(58,54,"#fff",.55)+ground(204)+tree(34,208,.8)+tree(294,208,.75)+r(140,110,128,94,HOT)+p("M130 112 204 66 278 112z",HOT2)+r(84,84,64,120,HOT)+p("M76 86 116 28 156 86z",HOT2)+line("M116 28V4M107 12H125",INK,6)+c(116,108,12,GOLD)+p("M100 204V168Q100 148 116 148T132 168V204z",WOOD2)+[178,210,242].map(x=>p(`M${x-9} 172V142Q${x-9} 130 ${x} 130T${x+9} 142V172z`,GLASS)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
