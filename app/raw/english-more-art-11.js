/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 11. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,cal,desk,GLASS,GOLD,HOT,HOT2,INK,LEAF,SKIN2,STONE,WALL,WOOD,WOOD2,burst,c,flat,ground,line,p,person,r,room}=A.kit;
const helm=(x,y,s,f)=>at(x,y,s,p("M-22-26Q-22-52 0-52T22-26z",f)+line("M-22-26H22",INK,4));
const soldier=(x,y,s,f,o={})=>person(x,y,{...o,s,b:f})+helm(x,y,s,f)+at(x,y,s,line("M-20 34H20",INK,5));
const sword=(x,y,k,a,f="#dfe6e6",h=HOT)=>at(x,y,k,p("M-7 18V-76L0-90 7-76V18z",f)+line("M0 10V-70",INK,2)+r(-24,16,48,10,h,4)+r(-6,26,12,28,h,4)+c(0,58,7,h),a);
const note=(x,y,k=1,f=INK)=>at(x,y,k,line("M8 10V-26L24-20",f,5)+`<ellipse cx="0" cy="11" rx="9" ry="7" fill="${f}"/>`);
A.add({
"m11:gun":flat("M0 0H320V240H0z",WALL)+flat("M0 150H320V240H0z",WOOD)+line("M0 150H320",INK,3)+`<ellipse cx="160" cy="184" rx="112" ry="14" fill="${WOOD2}"/>`+at(158,112,1.2,p("M-94-32H78Q86-32 86-24V0H-20L-26 12H-40Q-34 40-26 62H-66Q-74 30-82 0Q-94-6-94-16z",HOT)+line("M-94-14H84M-78-28V-18M-70-28V-18M-62-28V-18",HOT2,4)+line("M-20 0Q-16 26-40 26M-30 2Q-24 12-32 16",INK,5)+line("M-62 14-50 52M-52 12-42 50",HOT2,3)+r(72,-40,8,8,HOT,1)),
"m11:secretary":room()+r(24,40,60,66,"#fff",2)+line("M34 58H74M34 72H74M34 86H60",STONE,5)+person(140,102,{s:1.3,b:HOT,k:SKIN2,half:1,long:1,l:"M-17 8-32 40",r:"M17 8 30-14"})+at(178,82,1,r(-8,-18,15,34,INK,6),12)+desk(160)+at(238,140,.72,r(-44,-50,88,58,INK,5)+r(-37,-43,74,44,GLASS,2)+line("M0 8V24M-22 26H22",INK,8))+at(70,152,.9,r(-28,-6,56,14,STONE,3)+line("M-20-10H20",INK,5))+cal(280,68,.55,[-12,4].map(x=>c(x,8,4,INK,"")+c(x+14,8,4,INK,"")+c(x,24,4,INK,"")).join("")),
"m11:battle":flat("M0 0H320V240H0z","#f4ecd8")+ground(188)+line("M34 150V26M286 150V26",INK,5)+p("M34 28H82L70 44 82 60H34z",LEAF)+p("M286 28H238L250 44 238 60H286z",GOLD)+[[30,130,.72,LEAF],[74,124,.86,LEAF]].map(([x,y,s,f])=>soldier(x,y,s,f)).join("")+[[290,130,.72,GOLD],[246,124,.86,GOLD]].map(([x,y,s,f])=>soldier(x,y,s,f,{k:SKIN2})).join("")+burst(160,78,44,"#fff")+sword(130,116,1.02,34,HOT,HOT)+sword(190,116,1.02,-34,HOT,HOT)+at(84,168,.8,p("M-20-24H20V2Q18 22 0 30Q-18 22-20 2z",STONE))+at(236,168,.8,p("M-20-24H20V2Q18 22 0 30Q-18 22-20 2z",STONE)),
"m11:trumpet":flat("M0 0H320V240H0z","#dfeae3")+at(152,130,1.05,line("M-116-6H70",INK,17)+line("M-60-6Q-84 40-40 40H30Q66 38 48-6",INK,17)+line("M-116-6H70",HOT,11)+line("M-60-6Q-84 40-40 40H30Q66 38 48-6",HOT,11)+p("M62-14Q96-18 122-52V40Q96 6 62 2z",HOT)+p("M-122-16H-112V4H-122z",HOT)+[-26,-6,14].map(x=>r(x-7,-28,14,64,HOT,3)+line(`M${x}-30V-42`,INK,5)+c(x,-45,6,GOLD)).join(""))+note(258,52,1.1)+note(212,36,.85)+note(292,96,.7)
});
})(typeof window!=="undefined"?window:globalThis);
