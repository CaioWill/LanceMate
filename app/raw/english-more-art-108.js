/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: ações. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,burst,c,door,flat,g,GOLD,ground,heart,HILL,HOT,HOT2,INK,line,p,person,r,scale,SKIN,SKIN2,sky,tree,WALL,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6),eye=(x,y,q=4)=>c(x,y,q,INK,"");
A.add({
"m108:shut": bg("#e9efe6")+r(86,20,150,200,INK,2)+door(90,24,142,192,HOT)+arrow("M20 120H60",74,120,0,GOLD)+line("M250 70 266 60M252 120H272M250 170 266 180",HOT2,6),
"m108:roll": sky()+p("M-10 70 330 200V250H-10z",HILL)+at(178,104,1,c(0,0,38,HOT)+line("M-36 0Q0-24 36 0M-20 30Q0 0 20 30",HOT2,5))+line("M36 40Q70 34 90 64",HOT,7,'stroke-dasharray="12 10"')+line("M210 60Q236 74 238 104",GOLD,7)+p("M238 122 226 98 252 100z",GOLD),
"m108:smell": bg("#fbe9dc")+p("M-10 0H130Q150 40 146 70L190 118Q194 134 170 138 176 156 158 164 160 184 130 190L120 250H-10z",SKIN)+eye(108,70,6)+line("M90 52 124 48",INK,5)+line("M176 132q-10-6-18 0",INK,4)+at(258,168,1.3,line("M0 60V10","#5d9c4c",7)+[0,72,144,216,288].map(a=>at(0,-6,1,el(0,-16,10,14,HOT),a)).join("")+c(0,-6,9,GOLD))+line("M232 126q-16-8-10-20t-14-16M218 144q-14-2-14-14",HOT2,5),
"m108:explore": bg("#dfeae3")+p("M0 206 60 90 130 170 210 60 320 206z",HILL)+ground(200)+tree(286,206,.9)+at(140,110,1.35,person(0,0,{b:HOT,cap:GOLD,r:"M17 8 40 -4"})+at(58,-12,1,r(-24,-18,48,34,"#fff3d0",2)+line("M-18 8Q-8-10 2 2T18-8",HOT,4,'stroke-dasharray="5 4"'))+r(-34,2,16,32,WOOD2,5)),
"m108:embrace": bg("#fbe9dc")+person(126,104,{s:1.5,b:HOT,l:"M-17 8 -26 34"})+person(182,104,{s:1.5,b:HOT2,k:SKIN2,h:INK,long:1,r:"M17 8 26 34",l:"M-17 10 -50 20"})+at(126,104,1.5,big("M14 14 54 24",HOT,14)+c(56,24,6,SKIN))+heart(154,26,.9,HOT),
"m108:burst": bg("#cfe3ea")+burst(160,116,96,HOT)+burst(160,116,52,"#ffd9b8")+[[40,50,20],[276,44,60],[48,190,-30],[280,186,10],[160,16,0]].map(([x,y,a])=>at(x,y,1,p("M-14 6Q-6-14 14-8 10 12-14 6z",HOT2),a)).join("")+line("M160 130Q150 180 170 236",INK,3.5),
"m108:greet": sky()+ground(200)+person(92,112,{s:1.25,b:HOT,r:"M17 8 56 14"})+`<g transform="translate(228 112) scale(-1.25 1.25)">${person(0,0,{b:"#8dbccb",k:SKIN2,h:INK,r:"M17 8 54 14"})}</g>`+line("M150 98 146 84M160 94V78M170 98 174 84",HOT2,5),
});
})(typeof window!=="undefined"?window:globalThis);
