/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 20. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,house,GOLD,HOT,HOT2,INK,LEAF,SKIN2,WOOD,burst,c,flat,ground,line,person,r,sky,tree}=A.kit;
A.add({
"m20:tiny":sky()+ground(204)+house(8,62,{s:1.28})+house(232,176,{s:.24,roof:HOT,wall:HOT})+person(202,142,{s:.7,b:LEAF,k:SKIN2,r:"M17 8 40 30"})+at(246,188,1,`<circle r="34" fill="none" stroke="${HOT2}" stroke-width="5" stroke-dasharray="9 9"/>`)+tree(294,206,.52),
"m20:bomb":flat("M0 0H320V240H0z","#f4ecd8")+ground(202)+c(144,140,66,HOT)+line("M106 128Q110 104 132 96","#f7c3b3",8)+at(188,86,1,r(-20,-15,40,28,HOT,4),42)+line("M200 74Q222 44 246 62",INK,9)+line("M200 74Q222 44 246 62",WOOD,4)+burst(256,58,28,GOLD)+burst(256,58,14,"#fff")+line("M288 36 298 26M294 62H308M284 88 294 98",HOT2,5)
});
})(typeof window!=="undefined"?window:globalThis);
