/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: trabalho. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,box,c,cup,flat,GOLD,ground,HAIR,HOT,HOT2,INK,line,p,person,r,room,SKIN,SKIN2,sky,STONE,street,txt,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),steam=(x,y)=>[-22,0,22].map(i=>line(`M${x+i} ${y}q-9-10 0-20t0-20`,"#fff",5)).join("");
A.add({
"m114:teamwork": sky()+ground(200)+line("M50 190 280 96",INK,.1)+[[70,HOT,SKIN,HAIR],[160,HOT2,SKIN2,INK],[250,HOT,SKIN,GOLD]].map(([x,b,k,h])=>person(x,130,{s:1,b,k,h,l:"M-17 8 -18 -40",r:"M17 8 18 -40"})).join("")+r(24,52,272,32,WOOD2,5)+line("M40 68H280",WOOD,5),
"m114:advertisement": street(200)+r(66,150,14,60,STONE,1)+r(240,150,14,60,STONE,1)+r(30,24,260,130,HOT,5)+at(98,96,1.1,cup(0,0,1.4,"#fff"))+steam(96,62)+txt(214,92,"-50%",40,"#fff")+line("M176 118H252","#ffd9b8",8),
"m114:manufacture": room("#e4eee8")+r(-10,150,340,18,INK,2)+[30,90,150,210,270].map(x=>c(x,180,12,STONE)).join("")+box(30,96,62,HOT)+box(130,96,62,HOT)+box(230,96,62,HOT)+line("M160 0V46",INK,18)+line("M160 0V46",GOLD,11)+line("M140 78V54H182V78",INK,13)+line("M140 78V54H182V78",GOLD,7)+arrow("M60 216H230",246,216,0,GOLD),
"m114:announcement": bg("#dfe6ee")+at(120,120,1.4,p("M-40-16H-10L50-54V54L-10 16H-40Q-50 0-40-16z",HOT)+r(-34,16,18,36,HOT2,3)+line("M50-54V54",INK,8)+line("M-10-14V14",HOT2,4))+line("M214 86 250 66M220 120H266M214 154 250 174",GOLD,10),
});
})(typeof window!=="undefined"?window:globalThis);
