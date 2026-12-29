/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 32. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{NIGHT,at,shine,GLASS,GOLD,HILL,HOT,INK,LEAF,SKIN,SKY,STONE,WOOD2,flat,line,p,person,r,room,tree}=A.kit;
const mount=(x,y,w,h,f)=>p(`M${x-w/2} ${y}L${x} ${y-h}L${x+w/2} ${y}z`,f);
A.add({
"m32:rail":flat("M0 0H320V240H0z",HILL)+flat("M0 0H320V74H0z",SKY)+line("M0 74H320",INK,3)+mount(66,74,120,44,STONE)+p("M136 74H184L300 240H20z","#b9ad97")+[[84,6],[98,8],[118,11],[146,14],[182,18],[224,20]].map(([y,h])=>r(160-(y-50)*.66,y,(y-50)*1.32,h,WOOD2,1)).join("")+p("M145 74H151L92 240H64z",HOT)+p("M169 74H175L256 240H228z",HOT)+tree(268,116,.52)+tree(46,150,.72),
"m32:reader":room()+r(20,24,72,120,WOOD2,3)+[36,76,114].map((y,k)=>[0,1,2,3].map(i=>r(26+i*15,y,12,28,[LEAF,GOLD,STONE,GLASS][(i+k)%4],1)).join("")).join("")+at(186,130,1,p("M-70-40Q-70-76-34-76H34Q70-76 70-40V60H-70z",LEAF)+r(-84,-6,28,72,LEAF,10)+r(56,-6,28,72,LEAF,10))+person(186,98,{s:1.3,b:HOT,k:SKIN,half:1,long:1,l:"M-17 8-36 34",r:"M17 8 36 34"})+at(186,152,1.15,p("M0-14Q-26-30-52-20V22Q-26 12 0 26Q26 12 52 22V-20Q26-30 0-14z",GOLD)+line("M0-14V26",INK,3))+line("M262 210V66",INK,5)+p("M242 66 250 36H276L284 66z",GOLD),
"m32:crystal":flat("M0 0H320V240H0z",NIGHT)+flat("M0 200H320V240H0z","#7a6552")+line("M0 200H320",INK,3)+[[92,204,.9,-24],[232,204,.95,22],[160,206,1.3,0],[54,206,.5,-34],[276,206,.52,32]].map(([x,y,k,a])=>at(x,y,k,p("M-24 0V-92L0-128 24-92V0z",HOT)+p("M-24-92-6-84V0H-24z","#f7a48f")+p("M-24-92 0-128-6-84z","#fbd0c4")+line("M-6-84 24-92M-6-84V0",INK,2.6),a)).join("")+shine(118,46,1.3,"#fff")+shine(214,54,1.1,"#fff")+shine(284,104,.9,"#fff")+shine(38,100,.9,"#fff")
});
})(typeof window!=="undefined"?window:globalThis);
