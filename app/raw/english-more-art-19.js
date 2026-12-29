/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 19. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{stride,NIGHT,at,GLASS,GOLD,HOT,INK,LEAF,SKIN,SKIN2,STONE,WOOD,arrow,c,cloud,flat,ground,line,p,person,plane,r}=A.kit;
const star=(x,y,k,f=GOLD,a=0)=>at(x,y,k,p("M0-40 11-13 40-12 17 6 25 34 0 18-25 34-17 6-40-12-11-13z",f),a);
const helm=(x,y,s,f)=>at(x,y,s,p("M-22-26Q-22-52 0-52T22-26z",f)+line("M-22-26H22",INK,4));
const mount=(x,y,w,h,f)=>p(`M${x-w/2} ${y}L${x} ${y-h}L${x+w/2} ${y}z`,f);
A.add({
"m19:aircraft":flat("M0 0H320V240H0z","#8ec5dd")+cloud(60,44,"#fff",.7)+cloud(270,192,"#fff",.8)+plane(116,94,HOT,1.02,-10)+at(212,176,.92,line("M0-38V-24",INK,7)+line("M-74-40H74",INK,7)+line("M40-6H96",INK,17)+line("M40-6H96",HOT,10)+line("M96-26V14",INK,6)+p("M-52 6Q-50-26-6-26H30Q48-22 48 2Q44 26 14 26H-26Q-50 26-52 6z",HOT)+p("M-46 0Q-42-20-12-20V2z",GLASS)+r(4,-16,22,18,GLASS,3)+line("M-22 26V38M18 26V38M-40 40H38",INK,5)),
"m19:troop":flat("M0 0H320V240H0z","#f4ecd8")+mount(70,150,170,84,STONE)+mount(250,150,200,104,STONE)+ground(150)+line("M34 160V34",INK,5)+p("M36 36H84L74 50 84 64H36z",GOLD)+[52,118,184,250].map((x,i)=>at(x,122,.98,r(-30,2,18,36,LEAF,5))+stride(x,122,.98,{b:HOT,k:i%2?SKIN2:SKIN,a:"M-5 48-16 68-32 84",z:"M6 48 20 66 22 88",l:"M-17 8-10 32",r:"M17 8 30 26"})+helm(x,122,.98,HOT)).join("")+arrow("M96 226H232",236,226,0),
"m19:champion":flat("M0 0H320V240H0z",NIGHT)+[[44,60],[80,30],[270,34],[288,84],[34,120],[246,64]].map(([x,y],i)=>r(x,y,9,9,[GOLD,LEAF,GLASS,GOLD,GLASS,LEAF][i],1,"")).join("")+r(108,186,104,54,STONE,3)+r(16,206,92,34,"#fff",3)+r(212,214,92,26,WOOD,3)+star(160,212,.36)+person(62,134,{s:.8,b:LEAF})+person(258,142,{s:.8,b:LEAF,k:SKIN2})+person(160,104,{s:.92,b:HOT,k:SKIN2,long:1,l:"M-17 8-22-44",r:"M17 8 22-44"})+at(160,42,.72,line("M-30-28Q-54-26-46-6T-20 8M30-28Q54-26 46-6T20 8",GOLD,7)+p("M-32-38H32Q32 10 0 20Q-32 10-32-38z",GOLD)+r(-5,18,10,14,GOLD,1)+r(-20,30,40,10,GOLD,2))+at(160,104,.92,line("M-10 0 0 22 10 0",GLASS,5)+c(0,28,8,GOLD))
});
})(typeof window!=="undefined"?window:globalThis);
