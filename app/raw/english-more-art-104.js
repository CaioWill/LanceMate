/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: verbos de base. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,clock,flat,GOLD,HAIR,HOT,INK,line,p,r,room,SKIN,sun,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m104:fill": table("#e4eee8")+p("M98 96H222L210 206H110z","#eef7f8")+p("M103 140H217L210 206H110z",HOT,"")+p("M98 96H222L210 206H110z")+p("M210 14 284 4 296 70 236 84 206 40z","#8dbccb")+line("M212 40Q176 44 170 140",HOT,15),
"m104:tear": bg("#f3ead6")+p("M30 50H150L140 74 158 96 138 122 156 146 140 172 150 200H30z",HOT)+p("M290 40H182L172 66 190 88 170 114 188 138 172 164 182 192H290z",HOT)+line("M52 80H116M52 104H110M52 128H112M212 72H268M212 96H268M212 120H268","#ffd9b8",6)+big("M-10 220 40 190",SKIN,24)+big("M330 220 280 184",SKIN,24),
"m104:wake": room("#fbe9b8")+sun(46,40,18)+r(20,152,280,50,WOOD2,4)+r(30,134,64,28,"#fff",8)+at(120,110,1.3,c(0,-20,18,SKIN)+p("M-19-23C-22-50 22-50 19-23 10-34-8-35-19-23z",HAIR)+c(-6,-20,2,INK,"")+c(7,-20,2,INK,"")+el(1,-9,5,6,INK)+p("M-20 40V8Q-20-2-8-2H8Q20-2 20 8V40z",HOT)+big("M-18 4-34-22-26-40",HOT,12)+big("M18 4 36-22 28-40",HOT,12))+p("M100 162Q180 130 296 152V190H100z","#8dbccb")+clock(262,90,28,GOLD),
});
})(typeof window!=="undefined"?window:globalThis);
