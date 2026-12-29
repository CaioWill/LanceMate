/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 23. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,GOLD,HOT,INK,SKIN2,WOOD,WOOD2,c,flat,ground,line,p,person,r,sky}=A.kit;
A.add({
"m23:circle":flat("M0 0H320V240H0z",WOOD)+r(40,18,216,206,"#fff",4)+`<circle cx="146" cy="122" r="74" fill="none" stroke="${INK}" stroke-width="19"/><circle cx="146" cy="122" r="74" fill="none" stroke="${HOT}" stroke-width="13"/>`+at(226,84,1,p("M-8 24-16 4 52-62 70-44 6 18z",GOLD)+p("M-8 24-16 4 6 18z","#fff")+flat("M-8 24-12 14-1 20z",INK))+c(146,122,4,INK,""),
"m23:baseball":sky()+ground(186)+flat("M160 190 300 214 160 238 20 214z",GOLD)+r(150,222,22,12,"#fff",2)+person(116,114,{s:1.12,b:HOT,k:SKIN2,cap:HOT,l:"M-17 8 14 16 26 6",r:"M17 8 32 4"})+at(152,116,1,p("M-6 4 0-76Q12-90 22-76L10 6z",WOOD2),34)+c(252,72,25,"#fff")+line("M238 54Q250 72 240 90M266 54Q254 72 264 90",HOT,4)+line("M290 58 306 52M292 74H310M288 90 304 98",INK,4)
});
})(typeof window!=="undefined"?window:globalThis);
