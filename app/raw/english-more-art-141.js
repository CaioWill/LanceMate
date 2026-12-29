/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: palavras de toda hora. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,HAIR,HOT,INK,line,p,r,sun,WALL,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f);
A.add({
"m141:view": bg("#cfe3ea")+r(0,0,320,240,"#cfe3ea",0,"")+p("M-10 170 70 70 130 140 200 50 330 180V250H-10z",HOT)+p("M70 70 46 100 66 96 80 108 96 100zM200 50 172 86 194 80 210 94 230 84z","#fff")+flat("M0 176H320V240H0z","#8dbccb")+line("M0 176H320",INK,3)+sun(268,46,18)+line("M0 206H320",INK,9)+line("M0 206H320",WOOD2,4)+line("M30 206V240M110 206V240M210 206V240M290 206V240",INK,8)+at(160,206,.9,p("M-22 40V10Q-22-2-8-2H8Q22-2 22 10V40z","#5a7a84")+c(0,-20,17,HAIR)),
});
})(typeof window!=="undefined"?window:globalThis);
