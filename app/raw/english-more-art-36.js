/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 36. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{NIGHT,at,lens,moon,HOT,HOT2,INK,SKIN,STONE,WALL,WOOD2,arrow,c,flat,line,p,person,r}=A.kit;
A.add({
"m36:spy":flat("M0 0H320V240H0z",NIGHT)+moon(276,42,.9)+flat("M0 206H320V240H0z","#46605a")+line("M0 206H320",INK,3)+person(166,100,{s:1.35,b:HOT,k:SKIN,l:"M-17 8-34 34",r:"M17 8 34-12 20-20"})+at(166,100,1.35,p("M-20 0H20L28 62H-28z",HOT)+p("M-20 0 0 22 20 0 10-6H-10z",HOT2)+line("M0 22V60M-24 38H24",INK,3)+p("M-34-32Q0-42 34-32Q20-26 0-26T-34-32z",HOT)+p("M-18-36Q-16-56 0-52T18-36Q0-42-18-36z",HOT)+r(-16,-25,14,9,INK,3)+r(2,-25,14,9,INK,3)+line("M-16-22H16",INK,3)+line("M17 8 36-6 24-18",INK,14)+line("M17 8 36-6 24-18",HOT,8.5))+lens(210,66,.62,"",46)+p("M-4 210V60H62V210z",WOOD2)+line("M-4 100H62M-4 150H62M28 60V100M14 100V150M40 150V206",INK,2.6),
"m36:bishop":flat("M0 0H320V240H0z",WALL)+[0,1,2,3,4,5,6,7].map(i=>[0,1].map(j=>r(i*40,176+j*32,40,32,(i+j)%2?"#6f9a82":"#f2ead6",0,"")).join("")).join("")+line("M0 176H320",INK,3)+at(140,204,1.36,p("M-46 0Q-46-18-30-20Q-16-34-14-62H14Q16-34 30-20Q46-18 46 0z",HOT)+r(-22,-72,44,12,HOT,5)+p("M0-134Q32-106 22-82Q16-72 0-72T-22-82Q-32-106 0-134z",HOT)+c(0,-138,7,HOT)+line("M4-112 16-92",INK,5))+at(254,196,.72,p("M-34 0Q-34-14-20-16Q-8-30-10-48H10Q8-30 20-16Q34-14 34 0z",STONE)+c(0,-62,19,STONE))+arrow("M206 152 262 96",268,90,-45)
});
})(typeof window!=="undefined"?window:globalThis);
