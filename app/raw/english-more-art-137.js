/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: laços. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,bus,c,flat,GOLD,HAIR,HOT,HOT2,INK,LEAF,line,p,person,r,room,SKIN,SKIN2,sky}=A.kit;
const el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,eye=(x,y,q=4)=>c(x,y,q,INK,"");
A.add({
"m137:babysitter": room("#fbe9dc")+person(120,100,{s:1.4,b:HOT,long:1,r:"M17 8 36 24"})+at(196,140,1.1,c(0,-14,19,SKIN2)+p("M-6-33Q2-42 8-32 4-28 0-28z",INK)+eye(-6,-14,2)+eye(7,-14,2)+line("M-5-5Q0 0 6-5",INK,2.4)+p("M-20 44V18Q-20 6-8 6H8Q20 6 20 18V44z",GOLD)+el(-10,48,10,7,SKIN2)+el(12,48,10,7,SKIN2))+r(246,180,28,28,"#8dbccb",3)+r(276,180,28,28,LEAF,3)+r(260,152,28,28,HOT,3),
"m137:farewell": sky()+flat("M0 170H320V240H0z","#9aa59e")+line("M0 170H320",INK,3)+bus(150,70,HOT,HOT2,1)+at(270,96,.8,c(0,0,13,SKIN)+p("M-14-3C-16-24 16-24 14-3 6-11-6-12-14-3z",HAIR))+person(52,116,{s:1.1,b:"#8dbccb",r:"M17 8 34 -14 36 -42"})+line("M106 60q8 6 8 14M108 46q18 8 18 24",GOLD,5),
});
})(typeof window!=="undefined"?window:globalThis);
