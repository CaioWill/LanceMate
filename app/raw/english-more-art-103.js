/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: palavrinhas de lugar. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,bulb,c,flat,GOLD,ground,HILL,HOT,HOT2,house,INK,line,p,person,puff,r,room,sky,STONE,tree,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,wave=(x,y,n=2,k="#fff")=>line(`M${x} ${y}q14-10 28 0`+"t28 0".repeat(n-1),k,5);
A.add({
"m103:up": sky()+puff(70,60,.8)+puff(250,90,.7)+p("M160 24 230 104H188V210H132V104H90z",HOT),
"m103:down": sky()+puff(70,60,.8)+puff(250,90,.7)+p("M160 216 230 136H188V30H132V136H90z",HOT),
"m103:off": room("#e9efe6")+line("M160 0V60",INK,5)+bulb(160,84,1.7,STONE)+r(222,96,56,84,"#fff",8)+r(236,114,28,48,HOT,4)+r(236,138,28,24,HOT2,4)+arrow("M206 116V146",206,160,90,GOLD),
"m103:over": sky()+ground(200)+line("M90 202V140M230 202V140M80 150H240",INK,15)+line("M90 202V140M230 202V140M80 150H240",WOOD,8)+line("M40 180Q160-40 280 180",HOT,8,'stroke-dasharray="14 12"')+p("M288 196 262 178 290 168z",HOT)+c(160,72,22,HOT),
"m103:into": room("#e9efe6")+r(150,110,130,98,WOOD2,3)+p("M150 110 130 82H260L280 110z",WOOD)+c(56,92,24,HOT)+line("M82 72Q150 16 196 78",HOT,8,'stroke-dasharray="14 12"')+p("M204 100 180 80 208 70z",HOT),
"m103:through": sky()+ground(196)+p("M96 200V120Q96 50 170 50T244 120V200z",STONE)+p("M124 200V126Q124 78 170 78T216 126V200z",INK)+line("M10 168H292",HOT,11)+p("M312 168 284 150V186z",HOT),
"m103:around": sky()+ground(200)+tree(160,186,1.5)+line("M96 176Q30 200 110 216T230 206Q286 186 226 168",HOT,9)+p("M208 160 238 154 230 182z",HOT),
"m103:front": sky()+ground(200)+at(0,0,1,house(110,86,{s:1}))+r(158,158,24,40,HOT,2)+at(170,216,1,"")+person(236,118,{s:1,b:"#8dbccb",l:"M-17 8 -40 26"})+arrow("M96 226 130 214",142,208,-20,GOLD),
"m103:top": sky()+p("M20 212 160 40 300 212z",HILL)+line("M20 212H300",INK,3)+p("M160 40 122 86 146 80 162 96 180 80 198 86z",HOT)+line("M160 40V10",INK,5)+p("M160 8H196L186 19 196 30H160z",GOLD),
"m103:bottom": bg("#8dbccb")+flat("M0 0H320V40H0z","#dfeae3")+wave(20,54,3)+wave(180,54,3)+flat("M0 190H320V240H0z",HOT)+line("M0 190H320",INK,3)+line("M160 60V150",GOLD,7,'stroke-dasharray="12 10"')+p("M160 178 144 152H176z",GOLD)+el(80,186,24,12,STONE)+el(240,188,18,9,STONE),
"m103:middle": bg("#f3ead6")+[62,160,258].map((x,i)=>c(x,120,38,i===1?HOT:STONE)).join("")+arrow("M160 20V54",160,66,90,GOLD),
});
})(typeof window!=="undefined"?window:globalThis);
