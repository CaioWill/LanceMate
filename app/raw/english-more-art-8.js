/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 8. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,heart,GOLD,HAIR,HOT,HOT2,INK,SKIN2,c,line,p,r,room}=A.kit;
A.add({
"m8:pregnant":room()+at(150,96,1.4,r(-12,58,14,40,"#4b5f63",4)+r(4,58,14,40,"#4b5f63",4)+p("M-22-24Q-26 12-14 24L-4-4z",HAIR)+p("M-14-2H8Q18 2 22 16Q48 24 46 44Q42 62 20 66H-16Q-22 30-14-2z",HOT)+c(0,-22,18,SKIN2)+p("M-18-20C-22-50 18-50 18-28Q4-34-2-26-6-16-18-20z",HAIR)+c(10,-20,2.4,INK,"")+line("M8-11Q12-8 15-12",INK,2.6)+line("M-4 10Q-2 40 24 44",INK,15)+line("M-4 10Q-2 40 24 44",HOT2,9.5)+c(27,44,6,SKIN2))+heart(238,96,.62,GOLD)+line("M226 144q10 12 0 26M242 138q16 18 0 38",INK,3)
});
})(typeof window!=="undefined"?window:globalThis);
