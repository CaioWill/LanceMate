/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 24. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,GOLD,HAIR,HOT,HOT2,INK,SKIN,STONE,arrow,c,flat,ground,line,p,r,sky}=A.kit;
const star=(x,y,k,f=GOLD,a=0)=>at(x,y,k,p("M0-40 11-13 40-12 17 6 25 34 0 18-25 34-17 6-40-12-11-13z",f),a);
const crown=(x,y,k,f=GOLD)=>at(x,y,k,p("M-24 12-28-16-12-2 0-22 12-2 28-16 24 12z",f));
const castle=(x,y,k,f)=>at(x,y,k,r(-60,-70,120,70,f,2)+p("M-60-70V-84H-44V-76H-28V-84H-12V-76H12V-84H28V-76H44V-84H60V-70z",f)+[-74,74].map(a=>r(a-18,-104,36,104,f,2)+p(`M${a-24}-104L${a}-142L${a+24}-104z`,f)+r(a-5,-86,10,18,INK,5,"")).join("")+p("M-16 0V-28Q-16-46 0-46T16-28V0z",INK));
A.add({
"m24:princess":sky()+ground(202)+castle(244,198,.7,STONE)+at(116,112,1.2,p("M-14-2H14L50 78Q0 92-50 78z",HOT)+line("M-22 40Q0 50 22 40M-34 62Q0 74 34 62",HOT2,4))+at(116,112,1.2,p("M-19-22C-24-56 24-56 19-22L26 14H12L14-24H-14L-12 14H-26z",GOLD)+c(0,-20,17,SKIN)+p("M-17-24C-16-46 16-46 17-24C6-28-6-30-17-24z",GOLD)+c(-6,-20,1.8,INK,"")+c(6,-20,1.8,INK,"")+line("M-7-13Q0-5 7-13",INK,2.4)+line("M-13 6-30 30",INK,14)+line("M-13 6-30 30",HOT,8.5)+c(-30,30,6,SKIN)+line("M13 6 34-12",INK,14)+line("M13 6 34-12",HOT,8.5)+c(34,-12,6,SKIN))+crown(116,64,.78,HOT)+at(158,92,.8,line("M0 6V-34",INK,5)+star(0,-40,.36)),
"m24:chest":flat("M0 0H320V240H0z","#dfeae3")+at(160,96,1,p("M-26-20H26V18Q84 20 100 56L112 150H-112L-100 56Q-84 20-26 18z",SKIN)+line("M-70 84 -74 150M70 84 74 150",INK,3))+p("M94 128Q124 114 160 118 196 114 226 128L222 168Q192 182 160 174 128 182 98 168z",HOT)+line("M160 124V170M108 164Q134 174 154 166M212 164Q186 174 166 166",HOT2,4)+at(160,46,1,c(0,0,40,SKIN)+p("M-42-4Q-46-54 0-54T42-4Q30-28 0-28T-42-4z",HAIR)+c(-14,2,3.6,INK,"")+c(14,2,3.6,INK,"")+line("M-10 18Q0 26 10 18",INK,3.5))+arrow("M36 146H78",84,146,0)+arrow("M284 146H242",236,146,180)
});
})(typeof window!=="undefined"?window:globalThis);
