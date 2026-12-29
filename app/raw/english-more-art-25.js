/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 25. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,flame,house,GLASS,GOLD,HOT,HOT2,INK,STONE,WOOD2,cloud,ground,line,p,r,room,sky,tree}=A.kit;
A.add({
"m25:steam":room()+[[106,-6],[150,6],[194,-4]].map(([x,d])=>line(`M${x} ${92+d}q-20-18 0-34t0-34`,INK,19)+line(`M${x} ${92+d}q-20-18 0-34t0-34`,HOT,13)).join("")+r(76,118,148,74,STONE,12)+r(66,108,168,16,GLASS,6)+line("M66 138H48M234 138H252",INK,11)+[118,140,162,184].map(x=>at(x,206,.36,flame(0,0,1))).join("")+r(54,214,192,12,INK,3)+line("M96 142V168",'#fff',6),
"m25:tower":sky()+cloud(66,64,"#fff",.6)+cloud(264,96,"#fff",.5)+ground(208)+house(14,142,{s:.6})+house(232,142,{s:.6})+tree(98,210,.44)+p("M122 208 134 66H186L198 208z",HOT)+p("M122 66V40H136V50H152V40H168V50H184V40H198V66z",HOT)+line("M160 40V10",INK,4)+p("M160 10H190L182 18 190 26H160z",GOLD)+[84,118].map(y=>p(`M152 ${y+20}V${y+6}Q152 ${y-2} 160 ${y-2}T168 ${y+6}V${y+20}z`,INK)).join("")+p("M144 208V178Q144 162 160 162T176 178V208z",WOOD2)+line("M136 104H146M178 126H188M132 152H144M176 152H188",HOT2,4)
});
})(typeof window!=="undefined"?window:globalThis);
