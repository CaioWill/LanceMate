/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: governo. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,flat,GOLD,HAIR,HOT,HOT2,INK,line,p,person,r,shine,SKIN,SKIN2,txt,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m122:ballot": table("#dfe6ee")+at(160,142,1.4,r(-66,-20,132,76,HOT,4)+r(-72,-32,144,16,HOT2,3)+r(-30,-27,60,6,INK,2)+at(0,-52,1,r(-24,-26,48,50,"#fff",2)+line("M-10-4-2 5 12-14",HOT,6),-6)+p("M-30-27H30V-21H-30z",INK)+shine(0,18,1.6,"#fff")),
"m122:riot": bg("#7a6a66")+flat("M0 180H320V240H0z","#5b5250")+at(262,186,1,p("M0-90Q10-60 28-46 40-10 20 12H-20Q-42-8-28-40-18-30-12-30-14-64 0-90z",HOT)+p("M0-38Q16-18 10 4 0 12-10 4-16-18 0-38z",GOLD,""))+[[50,HOT,SKIN,HAIR],[120,HOT2,SKIN2,INK],[186,HOT,SKIN,HAIR]].map(([x,b,k,h],i)=>person(x,130,{s:1.05,b,k,h,mad:1,r:"M17 8 30 -14 28 -44"})+(i===1?at(x+30,66,1,r(-30,-30,60,34,"#fff",2)+txt(0,-4,"!!!",26,HOT2)):"")).join("")+line("M216 60Q240 40 252 70",GOLD,5,'stroke-dasharray="8 7"'),
});
})(typeof window!=="undefined"?window:globalThis);
