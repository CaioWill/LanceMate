/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 17. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,shine,GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,STONE,WOOD2,c,flat,ground,line,p,person,r,room,sky,tree}=A.kit;
const helm=(x,y,s,f)=>at(x,y,s,p("M-22-26Q-22-52 0-52T22-26z",f)+line("M-22-26H22",INK,4));
const soldier=(x,y,s,f,o={})=>person(x,y,{...o,s,b:f})+helm(x,y,s,f)+at(x,y,s,line("M-20 34H20",INK,5));
A.add({
"m17:steel":flat("M0 0H320V240H0z","#f4ecd8")+ground(206)+line("M196 0V20M196 20 128 66M196 20 262 46",INK,4)+c(196,18,7,GOLD)+at(4,6,1,p("M36 86H130L282 42H188z","#dbe4e8")+p("M96 104 248 60V136L96 180z","#7f929d")+p("M96 176H130L282 132H240z","#c5d1d7")+p("M130 86 282 42V62L130 106z","#9fb0b9")+p("M130 176 282 132V152L130 196z","#9fb0b9")+p("M36 86H130V106H96V176H130V196H36V176H70V106H36z","#b7c5cc"))+shine(74,58,1.3,"#fff")+shine(250,82,1.1,"#fff"),
"m17:beer":room()+at(148,122,1.16,line("M44-28Q92-34 88 8T44 44",INK,20)+line("M44-28Q92-34 88 8T44 44",GLASS,13)+p("M-50-54H50L44 76H-44z",GOLD)+line("M-24-20V52M0-20V52M24-20V52","#f3dca0",7)+p("M-58-50Q-70-78-42-82Q-34-104-8-92Q12-110 30-90Q62-92 58-62Q62-44 44-44Q40-26 28-42Q10-32-4-44Q-20-30-30-44Q-54-36-58-50z","#fff"))+[[128,158],[156,140],[176,170],[146,186]].map(([x,y])=>c(x,y,4,"#fff","")).join("")+at(266,152,.8,p("M-30 0H30L22 24H-22z",STONE)+[[-14,-4],[4,-8],[16,-2]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="7" fill="${WOOD2}" ${S}/>`).join("")),
"m17:soldier":sky()+ground(204)+at(160,92,1.42,r(-28,0,56,46,LEAF,8))+soldier(160,92,1.42,HOT,{k:SKIN,l:"M-17 8-28 38",r:"M17 8 38 2 20-22"})+at(160,92,1.42,r(-12,12,10,12,HOT2,2)+r(3,12,10,12,HOT2,2)+r(-17,82,17,10,INK,3)+r(1,82,17,10,INK,3))+tree(42,208,.9)+tree(284,208,.8)
});
})(typeof window!=="undefined"?window:globalThis);
