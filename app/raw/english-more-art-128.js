/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: verbos. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{flat,GOLD,HOT,HOT2,INK,line,p,SKIN,WALL}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6);
A.add({
"m128:twist": bg("#e4eee8")+p("M60 90Q110 74 140 108 160 130 180 108 210 74 260 90V150Q210 166 180 132 160 112 140 132 110 166 60 150z","#fff")+p("M60 90Q110 74 140 108L160 120 140 132Q110 166 60 150z",HOT)+p("M260 90Q210 74 180 108L160 120 180 132Q210 166 260 150z",HOT2)+line("M80 104Q112 96 134 116M80 134Q112 146 134 124M240 104Q208 96 186 116M240 134Q208 146 186 124","#ffc9b8",4)+big("M-10 120 50 120",SKIN,40)+big("M330 120 270 120",SKIN,40)+line("M90 54Q120 30 140 56M230 186Q200 210 180 184",GOLD,7)+p("M146 70 128 54 148 46z",GOLD)+p("M174 170 192 186 172 194z",GOLD),
});
})(typeof window!=="undefined"?window:globalThis);
