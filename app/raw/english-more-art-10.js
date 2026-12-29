/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 10. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{NIGHT,at,heart,GOLD,HAIR,HOT,INK,SKIN,SKIN2,STONE,WOOD2,c,flat,ground,line,p,person,r,sky}=A.kit;
const helm=(x,y,s,f)=>at(x,y,s,p("M-22-26Q-22-52 0-52T22-26z",f)+line("M-22-26H22",INK,4));
const soldier=(x,y,s,f,o={})=>person(x,y,{...o,s,b:f})+helm(x,y,s,f)+at(x,y,s,line("M-20 34H20",INK,5));
const note=(x,y,k=1,f=INK)=>at(x,y,k,line("M8 10V-26L24-20",f,5)+`<ellipse cx="0" cy="11" rx="9" ry="7" fill="${f}"/>`);
A.add({
"m10:army":sky()+ground(116)+line("M290 116V22",INK,5)+p("M290 24H238Q250 36 238 50H290z",GOLD)+[0,1,2,3,4,5].map(i=>soldier(48+i*42,98,.52,HOT)).join("")+[0,1,2,3,4].map(i=>soldier(48+i*55,130,.7,HOT,{k:i%2?SKIN2:SKIN})).join("")+[0,1,2,3].map(i=>soldier(44+i*77,176,.92,HOT,{k:i%2?SKIN:SKIN2})).join(""),
"m10:fan":flat("M0 0H320V240H0z",NIGHT)+r(150,84,170,52,WOOD2,2)+p("M196 0 170 84H222zM276 0 250 84H302z","#5a7680","")+person(196,56,{s:.46,b:STONE})+person(238,54,{s:.5,b:STONE,k:SKIN2})+person(280,56,{s:.46,b:STONE})+line("M186 72 212 62M228 70 254 58",GOLD,5)+[[180,232],[226,236],[272,230],[310,238]].map(([x,y])=>c(x,y,20,HAIR)).join("")+person(88,130,{s:1.35,b:HOT,k:SKIN,l:"M-17 8-36-36",r:"M17 8 38-30"})+heart(88,164,.55,"#fff")+at(34,64,.9,r(-34,-26,68,44,"#fff",4)+heart(0,-4,.6))+note(150,60,.9,GOLD)+note(130,30,.7,GOLD)
});
})(typeof window!=="undefined"?window:globalThis);
