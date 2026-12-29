/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 4. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,sun,GOLD,HOT,HOT2,INK,LEAF,SKIN,STONE,WOOD,WOOD2,c,cloud,drops,flat,g,line,p,person,r,room,sky}=A.kit;
const sea=(y=150,f="#6fb0c8")=>flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
const wave=(l,f="#fff")=>l.map(([x,y])=>line(`M${x} ${y}q9-10 18 0t18 0`,f,4)).join("");
A.add({
"m4:captain":sky()+cloud(60,50,"#fff",.6)+sea(120)+wave([[20,150],[262,146]])+flat("M0 186H320V240H0z",WOOD)+line("M0 186H320",INK,3)+person(160,96,{s:1.35,b:HOT,k:SKIN,l:"M-17 8-44 42",r:"M17 8 44 42"})+at(160,96,1.35,p("M-22-30H22L26-44Q0-58-26-44z","#fff")+r(-22,-34,44,8,INK,3)+c(0,-43,4,GOLD)+[14,26].map(y=>c(-7,y,2.4,GOLD,"")+c(7,y,2.4,GOLD,"")).join(""))+at(160,184,1,`<circle r="42" fill="none" stroke="${INK}" stroke-width="15"/><circle r="42" fill="none" stroke="${WOOD2}" stroke-width="9"/>`+[0,45,90,135].map(a=>g(`rotate(${a})`,line("M0-58V58",INK,8)+line("M0-58V58",WOOD2,4))).join("")+c(0,0,10,GOLD)),
"m4:heat":flat("M0 0H320V240H0z","#f8e3b4")+flat("M0 196H320V240H0z",GOLD)+line("M0 196H320",INK,3)+sun(66,60,32,HOT)+[128,166,204].map(x=>line(`M${x} 178q-14-14 0-28t0-28 0-28`,HOT,8)).join("")+at(258,124,1,r(-15,-86,30,130,"#fff",15)+c(0,56,27,HOT)+r(-7,-66,14,112,HOT,7,"")+[-60,-40,-20,0,20].map(y=>line(`M22 ${y}H34`,INK,3)).join(""))+person(66,142,{s:.85,b:LEAF,sad:1,l:"M-17 8-30 34",r:"M17 8 22-14"})+drops([[38,112],[98,108],[32,132]]),
"m4:fat":room()+at(74,142,1.05,p("M-15 40Q-18-4-6-12H6Q18-4 15 40z",STONE)+p("M-17-18-16-42-5-32H5L16-42 17-18Q14 0 0 0T-17-18z",STONE)+c(-6,-19,2.6,INK,"")+c(6,-19,2.6,INK,"")+line("M-3-11H3",INK,3)+line("M14 36Q34 34 28 8",INK,9)+line("M14 36Q34 34 28 8",STONE,4))+at(212,138,1.2,line("M58 44Q88 38 74 12",INK,16)+line("M58 44Q88 38 74 12",HOT,10)+p("M-66 34Q-70-22 0-26Q70-22 66 34Q60 54 0 54T-66 34z",HOT)+p("M-28-34-28-64-10-50H10L28-64 28-34Q26-8 0-8T-28-34z",HOT)+c(-11,-34,3.4,INK,"")+c(11,-34,3.4,INK,"")+line("M-5-23Q0-17 5-23M-20-24-38-28M-20-20-38-18M20-24 38-28M20-20 38-18",INK,2.6)+line("M-30 10Q0 26 30 10",HOT2,4)+c(-26,52,10,HOT)+c(26,52,10,HOT))
});
})(typeof window!=="undefined"?window:globalThis);
