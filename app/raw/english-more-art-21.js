/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 21. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GOLD,HOT,HOT2,INK,WOOD2,c,cloud,ground,line,p,sky}=A.kit;
A.add({
"m21:flag":sky()+cloud(264,46,"#fff",.55)+ground(208)+line("M78 210V24",INK,11)+line("M78 210V24",WOOD2,5)+c(78,22,8,GOLD)+p("M84 38Q126 14 166 38T262 36V132Q214 156 166 132T84 134z",HOT)+line("M128 50V116M208 60V126",HOT2,4)
});
})(typeof window!=="undefined"?window:globalThis);
