/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 27. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,sun,bars,GOLD,HOT,INK,LEAF,SKIN,STONE,WALL,WOOD,WOOD2,arrow,c,flat,ground,line,p,person,r,sky}=A.kit;
const sea=(y=150,f="#6fb0c8")=>flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
const wave=(l,f="#fff")=>l.map(([x,y])=>line(`M${x} ${y}q9-10 18 0t18 0`,f,4)).join("");
A.add({
"m27:bone":sky()+ground(190)+at(146,152,1.35,line("M-46-20 44 20",INK,37)+[[-58,-14],[-46,-36],[56,14],[44,36]].map(([x,y])=>c(x,y,17,HOT)).join("")+line("M-46-20 44 20",HOT,30)+line("M-30-20 24 4",'#f7c3b3',5))+at(250,82,.95,p("M-30-26Q-34-58 0-58T30-26L24 4Q0 24-24 4z",WOOD)+p("M-28-46Q-54-44-46-8Q-34-6-24-30zM28-46Q54-44 46-8Q34-6 24-30z",WOOD2)+c(-11,-28,3.6,INK,"")+c(11,-28,3.6,INK,"")+p("M-8-14H8L0-6z",INK)+p("M-6 2H8V16Q1 24-6 16z","#f3a79f")),
"m27:bury":sky()+flat("M0 118H320V240H0z",WOOD2)+p("M96 118 108 214H232L246 118z","#6b4a35")+line("M0 118H96M246 118H320",INK,3)+at(170,182,1,r(-42,-14,84,40,HOT,4)+p("M-42-14Q-42-38 0-38T42-14z",HOT)+line("M-24-32V24M24-32V24",GOLD,7)+r(-9,-18,18,18,GOLD,3))+person(54,44,{s:.84,b:LEAF,k:SKIN,l:"M-17 8 14 26",r:"M17 8 38 20"})+at(94,66,1,line("M-30-22 24 16",INK,9)+line("M-30-22 24 16",GOLD,4)+p("M14 14 32 2 52 24 46 36 32 36z",STONE)+flat("M30 0Q44-12 52 12L46 26z","#6b4a35"))+[[156,96],[172,84],[164,116],[186,106],[178,128]].map(([x,y])=>c(x,y,6,"#6b4a35","")).join("")+arrow("M212 56V104",212,110,90)+p("M252 118Q280 76 316 118z","#6b4a35"),
"m27:chart":flat("M0 0H320V240H0z",WALL)+line("M92 210 70 236M228 210 250 236",INK,8)+r(34,18,252,192,"#fff",6)+c(104,112,52,STONE)+p("M104 112V60A52 52 0 0 1 149 138z",HOT)+p("M104 112 149 138A52 52 0 0 1 74 154z",GOLD)+line("M178 170H270M178 170V52",INK,4)+bars(188,168,[34,60,92],HOT,18)+line("M60 34H150",STONE,6),
"m27:fishing":sky()+sun(48,42,15)+sea(142)+at(110,146,1.2,p("M-74 0H60L42 30H-56z",WOOD2))+person(92,88,{s:1.02,b:HOT,k:SKIN,half:1,l:"M-17 8 14 26",r:"M17 8 34 14"})+p("M66 62H118L108 60Q106 38 92 38T76 60z",GOLD)+p("M34 146H182L160 182H54z",WOOD2)+line("M120 112 218 34",INK,6)+line("M218 34Q240 90 236 176",INK,2.5)+c(236,142,7,HOT)+at(252,198,.62,p("M30 0 62-24V24z",HOT)+p("M-54 0Q-20-36 40 0Q-20 36-54 0z",HOT)+c(-32,-5,4,INK,""))+wave([[20,206],[120,212],[270,160]])
});
})(typeof window!=="undefined"?window:globalThis);
