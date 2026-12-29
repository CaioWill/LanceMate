/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: primeiras palavras. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,door,flat,GOLD,ground,HAIR,heart,HOT,HOT2,line,p,person,r,sky,WALL}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f);
A.add({
"m63:goodbye": sky()+ground(204)+door(196,54,96,152)+person(112,104,{s:1.25,b:HOT,r:"M17 8 34 -14 40 -40"})+line("M176 40q10 6 10 18M172 26q20 8 22 28",HOT2,5),
"m63:yes": bg("#dfeae3")+c(160,120,88,HOT)+line("M112 124 146 158 212 86","#fff",20),
"m63:no": bg("#f3ead6")+c(160,120,88,HOT)+line("M122 82 198 158M198 82 122 158","#fff",20),
"m63:mom": bg("#fbe9dc")+person(126,92,{s:1.5,b:HOT,long:1,r:"M17 8 36 30"})+person(206,152,{s:.9,b:"#8dbccb",l:"M-17 8 -20 0"})+heart(214,64,1.1,GOLD),
"m63:dad": bg("#dfeae3")+person(126,92,{s:1.5,b:HOT,r:"M17 8 36 30"})+at(126,92,1.5,p("M-17-19Q-16 2 0 2T17-19Q10-8 0-10-10-8-17-19z",HAIR)+line("M-6-10Q0-6 6-10","#fff",2.4))+person(206,152,{s:.9,b:"#8dbccb",long:1,l:"M-17 8 -20 0"})+heart(214,64,1.1,GOLD),
});
})(typeof window!=="undefined"?window:globalThis);
