/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: ideias. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,flat,HOT,HOT2,INK,line,p,puff,r,STONE,WALL}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f);
A.add({
"m129:collapse": bg("#d9cfc4")+flat("M0 200H320V240H0z",STONE)+line("M0 200H320",INK,3)+p("M90 200 70 90 120 104 134 60 180 84 206 44 236 120 226 200z",HOT)+r(100,126,24,26,INK,1)+r(150,116,24,26,INK,1)+r(190,146,24,26,INK,1)+line("M134 60 150 100 138 130 160 170M206 44 196 90 214 120",INK,5)+[[60,180,20],[250,176,40],[270,196,10],[40,200,50],[180,206,15],[110,206,70]].map(([x,y,a])=>at(x,y,1,r(-14,-10,28,20,HOT2,1),a)).join("")+puff(50,220,.7)+puff(276,222,.8),
});
})(typeof window!=="undefined"?window:globalThis);
