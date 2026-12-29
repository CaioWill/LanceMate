/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: mídia. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,bubble,burst,c,face,flat,GOLD,HAIR,HOT,HOT2,INK,LEAF,line,p,person,r,room,STONE,txt,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,eye=(x,y,q=4)=>c(x,y,q,INK,""),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m132:subtitle": bg("#22343c")+r(24,20,272,168,"#8dbccb",4)+p("M24 150Q90 90 160 140T296 120V188H24z",LEAF)+face(220,90,.9,{h:HAIR})+r(48,146,224,30,INK,3)+line("M66 161H150M164 161H254",HOT,9)+line("M130 188V212M190 188V212M110 214H210",INK,.1)+r(120,196,80,12,STONE,3),
"m132:streaming": room("#e9efe6")+r(44,30,232,144,INK,8)+r(56,42,208,120,HOT,3)+c(160,102,36,"#fff")+p("M148 80 184 102 148 124z",HOT)+line("M106 210Q160 180 214 210M124 226Q160 204 196 226",GOLD,.1)+line("M130 174H190V186H130z",INK,4)+at(268,204,1,line("M-22-2Q0-24 22-2M-12 8Q0-4 12 8",HOT2,6)+c(0,18,4,HOT2,"")),
"m132:leaflet": table("#e4eee8")+at(156,118,1.35,p("M-84-52-28-66V54L-84 68z",HOT)+p("M-28-66 28-52V68L-28 54z","#ffd9b8")+p("M28-52 84-66V54L28 68z",HOT)+c(-56,-22,14,GOLD)+line("M-72 12-40 4M-72 26-40 18M-72 40-50 34","#fff",5)+line("M-16-34 16-26M-16-18 16-10M-16-2 16 6M-16 14 16 22M-16 30 6 36",STONE,5)+p("M38 0 56-26 74-10V26L38 36z","#8dbccb")),
"m132:comic-book": bg("#f3ead6")+r(54,14,212,212,"#fff",3)+r(66,26,90,86,HOT,1)+r(166,26,88,86,GOLD,1)+r(66,122,188,92,"#8dbccb",1)+burst(112,68,36,"#fff")+txt(112,78,"POW",20,HOT2)+person(210,76,{s:.62,b:HOT,half:1,mad:1,r:"M17 8 34 -10"})+bubble(80,134,84,34,"#fff",1)+line("M94 146H150M94 158H132",INK,4)+person(210,170,{s:.75,b:HOT2,half:1}),
"m132:cartoon": room("#e9efe6")+r(40,30,240,156,INK,9)+r(54,44,212,128,"#cfe3ea",3)+at(160,116,1.15,c(-34,-34,20,HOT)+c(34,-34,20,HOT)+c(0,0,40,HOT)+el(-12,-8,10,14,"#fff")+el(12,-8,10,14,"#fff")+eye(-9,-4,4)+eye(9,-4,4)+el(0,10,8,6,INK)+line("M-18 16Q0 34 18 16",INK,4))+r(130,186,60,10,INK,1)+line("M110 206H210",WOOD2,10),
});
})(typeof window!=="undefined"?window:globalThis);
