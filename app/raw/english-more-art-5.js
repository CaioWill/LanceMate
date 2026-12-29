/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 5. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{stride,at,heart,GLASS,GOLD,HOT,INK,LEAF,SKIN,SKIN2,STONE,WALL,WOOD,WOOD2,arrow,flat,ground,line,p,person,r,sky}=A.kit;
const star=(x,y,k,f=GOLD,a=0)=>at(x,y,k,p("M0-40 11-13 40-12 17 6 25 34 0 18-25 34-17 6-40-12-11-13z",f),a);
A.add({
"m5:winner":sky()+ground(200)+person(48,132,{s:.8,b:STONE,sad:1})+person(96,132,{s:.8,b:LEAF,k:SKIN2,sad:1})+line("M146 44V204M294 44V204",INK,8)+r(140,30,160,28,"#fff",3)+[0,1,2,3,4,5,6,7].map(i=>r(140+i*20,i%2?30:44,20,14,INK,0,"")).join("")+stride(214,112,1.1,{b:HOT,k:SKIN,l:"M-17 8-42-26",r:"M17 8 42-26"})+line("M162 150Q190 136 214 140T278 132",GOLD,8)+star(214,134,.32),
"m5:journal":flat("M0 0H320V240H0z",WOOD)+at(150,126,1.16,r(-110,-74,220,146,HOT,8)+p("M0-60Q-50-76-100-62V56Q-50 44 0 60Q50 44 100 56V-62Q50-76 0-60z","#fff")+line("M0-60V60",INK,3)+[-40,-22,-4,14,32].map((y,i)=>line(`M-86 ${y}q8-8 16 0t16 0 16 0 ${i===4?"":"16 0"}`,INK,3)).join("")+[-40,-22].map(y=>line(`M16 ${y}q8-8 16 0t16 0 16 0`,INK,3)).join("")+heart(50,14,.7,GOLD)+line("M0 60V86",HOT,9))+at(252,166,1,p("M-46 40-40 22 34-52 50-36-24 38z",GOLD)+p("M-46 40-40 22-24 38z","#fff")+flat("M-46 40-43 31-37 37z",INK),0),
"m5:edge":flat("M0 0H320V240H0z",WALL)+r(-20,128,206,26,WOOD,4)+r(20,154,20,92,WOOD2,2)+line("M186 124V158",HOT,13)+at(180,92,1,p("M-24-34H24L18 34H-18z",GLASS)+flat("M-21-8H21L17 32H-17z","#6fb0c8"),13)+line("M214 74q14 6 16 20M220 58q22 8 26 30",INK,3)+arrow("M278 141H214",208,141,180)
});
})(typeof window!=="undefined"?window:globalThis);
