/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: ideias. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,car,flat,GOLD,HOT,INK,line,p,r,sky,STONE,street,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m130:barrier": sky()+street(150)+line("M40 92V210",INK,20)+line("M40 92V210",STONE,13)+r(30,96,270,28,"#fff",4)+[0,1,2,3].map(i=>p(`M${56+i*62} 96h30l-14 28h-30z`,HOT,"")).join("")+r(30,96,270,28,"none",4)+c(40,86,12,HOT)+car(120,170,"#8dbccb",.95),
"m130:fragment": table("#e4eee8")+[[70,150,20],[130,190,70],[210,196,-20],[262,150,40]].map(([x,y,a])=>at(x,y,1,p("M-20 12-8-18 16-8 22 14z","#c3d5da"),a)).join("")+at(160,92,1.6,p("M-32 22-18-30 14-36 34 2 10 28z",HOT)+line("M-12-18 8-22M-18 6-10-10","#ffc9b8",4)),
"m130:gesture": bg("#fbe9dc")+p("M110 250V150L96 116Q98 98 114 106L132 130V60Q132 42 146 42T160 60V50Q160 34 174 34T188 50V62Q190 48 204 50T216 68V90Q224 78 234 84T240 104L232 176 220 250z",HOT)+line("M160 60V108M188 62V108M216 90V116",INK,3)+line("M70 60 50 46M64 96H38M262 60 282 46M268 96H294",GOLD,7),
});
})(typeof window!=="undefined"?window:globalThis);
