/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: palavrinhas de lugar. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,c,GOLD,HOT,INK,line,p,r,room,WOOD,WOOD2}=A.kit;
A.add({
"m101:out": room("#e9efe6")+r(30,110,120,96,WOOD2,3)+p("M30 110 10 82H130L150 110z",WOOD)+c(238,176,30,HOT)+line("M100 76Q160 20 220 126",GOLD,7,'stroke-dasharray="12 10"')+p("M230 142 208 126 228 116z",GOLD),
"m101:in": room("#e9efe6")+c(160,102,38,HOT)+r(86,104,148,104,WOOD2,3)+line("M86 134H234",INK,3)+line("M160 104V134",INK,3)+arrow("M160 14V40",160,52,90,GOLD),
"m101:on": room("#e9efe6")+r(86,122,148,86,WOOD2,3)+line("M86 150H234M160 122V150",INK,3)+c(160,84,37,HOT),
});
})(typeof window!=="undefined"?window:globalThis);
