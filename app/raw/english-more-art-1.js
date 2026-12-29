/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 1. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,GOLD,HAIR,HOT,INK,LEAF,SKIN2,STONE,WOOD,WOOD2,c,line,p,person,r,room}=A.kit;
const star=(x,y,k,f=GOLD,a=0)=>at(x,y,k,p("M0-40 11-13 40-12 17 6 25 34 0 18-25 34-17 6-40-12-11-13z",f),a);
A.add({
"m1:president":room()+[42,278].map(x=>line(`M${x} 176V44`,INK,5)+p(`M${x} 48H${x+(x<160?44:-44)}V120Q${x+(x<160?22:-22)} 108 ${x} 122z`,LEAF)).join("")+person(160,86,{s:1.3,b:HOT,k:SKIN2,l:"M-17 8-34 36",r:"M17 8 34 36"})+p("M106 136H214L202 226H118z",WOOD2)+r(98,126,124,14,WOOD,4)+star(160,184,.72)+line("M160 126Q160 112 150 108",INK,4)+c(149,106,6,STONE)+[[52,226],[96,238],[226,238],[270,226]].map(([x,y])=>c(x,y,18,HAIR)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
