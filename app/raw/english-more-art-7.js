/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 7. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{NIGHT,txt,at,moon,house,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,STONE,WALL,c,cloud,flat,ground,line,p,person,r,sky,tree}=A.kit;
A.add({
"m7:route":flat("M0 0H320V240H0z","#dfe9d6")+flat("M0 96Q80 66 130 100T320 74V120Q220 156 130 132T0 136z","#a9d0dc")+line("M20 40H300M70 0V240M178 0V240M20 196H300M262 0V240","#fff",13)+line("M52 204H120V152Q124 120 178 108V58H252",INK,17)+line("M52 204H120V152Q124 120 178 108V58H252",HOT,11)+c(52,204,13,"#fff")+at(252,54,.98,p("M0 8Q-24-20-18-34A18 18 0 0 1 18-34Q24-20 0 8z",HOT)+c(0,-30,7,"#fff"))+r(202,152,34,28,STONE,2)+r(24,58,30,26,STONE,2)+tree(284,176,.36)+tree(146,232,.36),
"m7:zero":flat("M0 0H320V240H0z",WALL)+[[42,"3"],[92,"2"],[142,"1"]].map(([x,s])=>c(x,120,23,STONE)+txt(x,131,s,30)).join("")+line("M54 174Q92 190 140 176",INK,3)+`<ellipse cx="234" cy="120" rx="58" ry="80" fill="${HOT}" ${S}/><ellipse cx="234" cy="120" rx="27" ry="47" fill="${WALL}" ${S}/>`,
"m7:giant":sky()+ground(204)+house(8,120,{s:.75})+tree(120,206,.72)+person(210,82,{s:1.38,b:HOT,k:SKIN,l:"M-17 8-34 32",r:"M17 8 34 30"})+person(284,176,{s:.31,b:LEAF})+person(150,178,{s:.29,b:GOLD,k:SKIN2})+cloud(58,44,"#fff",.55)+cloud(284,40,"#fff",.45),
"m7:drunk":flat("M0 0H320V240H0z",NIGHT)+ground(204)+moon(48,50,.8)+line("M262 204V60H234",INK,8)+c(232,66,12,GOLD)+at(152,112,1,person(0,0,{s:1.12,b:HOT,k:SKIN,l:"M-17 8-46 4",r:"M17 8 40 26"})+c(-13,-14,5,HOT2,"")+c(13,-14,5,HOT2,"")+at(50,34,.9,p("M-7-30H7V-14Q14-8 14 2V28H-14V2Q-14-8-7-14z","#4d7a5c")+r(-10,2,20,14,"#fff",1),24),14)+line("M136 48q14-16 30-4t-6 18-10-10M194 62q12-10 20 0t-6 12",GOLD,4)+[[66,216],[92,224],[120,214]].map(([x,y])=>line(`M${x} ${y}q8-6 14 2`,INK,4)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
