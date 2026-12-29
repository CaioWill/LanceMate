/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: coisas de todo dia. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,GOLD,ground,HOT,HOT2,INK,LEAF,line,p,r,sky,STONE,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,eye=(x,y,q=4)=>c(x,y,q,INK,""),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3),leaf=(x,y,a=0,k=1,f=LEAF)=>at(x,y,k,p("M0 0Q12-24 44-20 36 8 0 0z",f)+line("M8-4 30-14",INK,2),a);
A.add({
"m105:food": table("#e4eee8")+el(160,186,130,24,"#fff")+p("M60 170Q66 116 120 118T176 170z",HOT)+line("M84 144q8-12 20-12",HOT2,5)+at(206,150,1,c(0,0,22,"#d9573c")+leaf(0,-20,-20,.7,"#5d9c4c"))+at(246,160,1,p("M-20 14Q-24-18 0-22T20 14z",GOLD))+[[180,176],[196,182],[214,178]].map(([x,y])=>c(x,y,7,"#5d9c4c")).join(""),
"m105:animal": sky()+ground(180)+at(76,140,1.1,p("M-40 26V-6Q-40-24-18-24H20Q44-24 44 0V26H28V8H-24V26z",STONE)+p("M20-40Q50-52 58-26L62 14Q58 26 50 14L44-8Q22-6 20-40z",STONE)+eye(42,-26,2.6))+at(196,200,.9,p("M-30 26V-6Q-30-20-14-20H20Q34-20 34-4V26H22V10H-18V26z",HOT)+c(-32,-24,16,HOT)+p("M-46-34-44-52-34-38zM-20-34-20-52-30-38z",HOT)+eye(-38,-24,2.4)+eye(-27,-24,2.4)+line("M34-6Q54-14 48-34",HOT,8))+at(262,86,1,p("M-34 6-14-10Q-2-28 16-22L32-16 18-8Q18 12-6 14-22 14-34 6z","#8dbccb")+eye(16,-16,2.6))+at(280,216,.8,p("M-26 0Q-10-18 12-6L28-14V14L12 6Q-10 18-26 0z",GOLD)+eye(-12,-2,2.4)),
"m105:sport": bg("#dfeae3")+ground(196)+at(92,150,1.2,c(0,0,40,"#fff")+p("M0-16 15-5 10 13H-10L-15-5z",INK)+line("M0-16V-38M15-5 36-13M10 13 23 32M-10 13-23 32M-15-5-36-13",INK,4))+at(210,92,1.1,c(0,0,38,HOT)+line("M-38 0H38M0-38V38M-27-27Q-8 0-27 27M27-27Q8 0 27 27",INK,3))+at(238,186,.9,c(0,0,24,"#c9dd5a")+line("M-20-12Q0 0-20 12M20-12Q0 0 20 12","#fff",4)),
"m105:piece": table("#e4eee8")+el(160,196,120,18,"#fff")+at(160,128,1.4,p("M-58 40V0L50-34Q66-18 66 0V40z",HOT)+p("M-58 0 50-34Q66-18 66 0z","#ffd9b8")+line("M-58 20H66","#fff",7)+c(36,-32,8,"#d9573c")),
"m105:form": table("#e4eee8")+at(150,118,1.4,r(-58,-74,116,150,"#fff",4)+r(-46,-62,92,16,HOT,3)+[-30,-8,14].map(y=>line(`M-46 ${y}H-26`,INK,5)+r(-18,y-9,64,16,"#ffd9b8",2)).join("")+r(-46,34,13,13,"#fff",2)+r(-46,54,13,13,"#fff",2)+line("M-24 41H20M-24 61H12",STONE,5)+line("M-44 40l5 5 8-12",HOT,4))+line("M262 66 226 150",INK,16)+line("M262 66 226 150",HOT,9),
});
})(typeof window!=="undefined"?window:globalThis);
