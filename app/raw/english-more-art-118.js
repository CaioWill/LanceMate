/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: lei. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{flat,GOLD,HOT,INK,line,person,r,WALL}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f);
A.add({
"m118:jail": bg("#8f9a9c")+line("M0 60H320M0 120H320M0 180H320M80 0V60M220 0V60M150 60V120M300 60V120M80 120V180M220 120V180",'#7a8587',4)+r(66,24,188,196,"#4b5558",3)+person(160,112,{s:1.25,b:GOLD,sad:1,l:"M-17 8 -34 0",r:"M17 8 34 0"})+line("M88 24V220M124 24V220M160 24V220M196 24V220M232 24V220M66 58H254M66 190H254",INK,15)+line("M88 24V220M124 24V220M160 24V220M196 24V220M232 24V220M66 58H254M66 190H254",HOT,8),
});
})(typeof window!=="undefined"?window:globalThis);
