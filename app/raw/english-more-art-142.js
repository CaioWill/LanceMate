/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: palavras de toda hora. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,burst,c,flat,g,GOLD,ground,HOT,HOT2,INK,LEAF,line,p,person,r,room,scale,SKIN2,sky,STONE,sun,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m142:stop": sky()+ground(204)+line("M160 230V120",INK,14)+line("M160 230V120",STONE,8)+p("M124 14H196L246 64V132L196 182H124L74 132V64z",HOT)+p("M130 28H190L232 70V126L190 168H130L88 126V70z","none",'stroke="#fff" stroke-width="6"')+p("M136 146V84Q136 74 143 74T150 84V70Q150 60 157 60T164 70V68Q164 58 171 58T178 68V80Q178 70 185 72T192 82V118L186 146zM136 128 120 108Q116 98 126 98L136 108z","#fff")+line("M150 84V104M164 70V102M178 80V104",INK,2.5),
"m142:note": bg("#e4eee8")+r(74,34,172,172,GOLD,2)+p("M246 160 200 206H246z","#c9962c")+line("M100 90H220M100 118H220M100 146H180",HOT,8)+c(160,38,12,HOT)+c(157,35,4,"#ffd9b8",""),
"m142:paper": table("#e4eee8")+at(176,110,1.4,r(-52,-66,104,134,"#fff",2),10)+at(150,118,1.4,p("M-52-66H34L54-46V68H-52z",HOT)+p("M34-66 54-46H34z","#ffd9b8")+line("M-36-36H22M-36-16H38M-36 4H38M-36 24H20","#ffd9b8",5)),
"m142:picture": bg("#efe6d2")+line("M160 8 110 40M160 8 210 40",INK,4)+c(160,8,5,INK)+r(44,40,232,168,HOT,4)+r(62,58,196,132,"#cfe3ea",1)+p("M62 190V160L120 104 160 150 196 122 258 176V190z",LEAF)+sun(220,88,13),
"m142:pause": bg("#35505a")+c(160,120,96,HOT)+r(118,70,28,100,"#fff",6)+r(174,70,28,100,"#fff",6),
"m142:fight": bg("#f3ead6")+ground(206)+person(82,112,{s:1.25,b:HOT,mad:1,r:"M17 8 48 -6",l:"M-17 8 -4 24"})+`<g transform="translate(238 112) scale(-1.25 1.25)">${person(0,0,{b:HOT2,k:SKIN2,h:INK,mad:1,r:"M17 8 48 -6",l:"M-17 8 -4 24"})}</g>`+burst(160,88,28,GOLD)+line("M160 46V30M130 56 120 42M190 56 200 42",HOT,6),
"m142:sound": bg("#dfe6ee")+at(110,120,1.4,p("M-50-20H-20L20-54V54L-20 20H-50z",HOT)+line("M-20-18V18",HOT2,4))+line("M168 88Q190 120 168 152M200 62Q240 120 200 178M232 38Q290 120 232 202",HOT,11),
"m142:nothing": room("#e9efe6")+at(160,126,1.35,p("M-70-6-40-34H70L42-6z","#5b3018")+p("M-70-6H42V58H-70z",HOT)+p("M42-6 70-34V30L42 58z",HOT2)+p("M-70-6-94 14-8 14 42-6z","#f29a78")+p("M-40-34-60-54H50L70-34z","#f29a78"))+line("M210 40q8-10 16 0M250 56q8-10 16 0",STONE,.1),
});
})(typeof window!=="undefined"?window:globalThis);
