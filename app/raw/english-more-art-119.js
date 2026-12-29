/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: livros. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,GOLD,HAIR,HOT,INK,LEAF,line,p,person,r,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m119:lecture": bg("#dfeae3")+r(60,18,200,92,"#fff",3)+line("M84 44H160M84 64H200M84 84H180",HOT,6)+person(64,120,{s:1,b:HOT,r:"M17 8 40 -16"})+r(110,128,44,78,WOOD2,3)+[190,240,290].map((x,i)=>c(x,178,16,[HAIR,INK,GOLD][i])+r(x-20,192,40,50,["#8dbccb",LEAF,"#5a7a84"][i],8)).join(""),
"m119:manuscript": table("#efe6d2")+at(150,118,1.4,p("M-60-66Q-20-74 10-66 40-60 62-68V60Q40 70 10 62-20 56-60 64z","#f0d9a8")+line("M-44-44q5-8 10 0t10 0 10 0 10 0 10 0 10 0M-44-26q5-8 10 0t10 0 10 0 10 0 10 0M-44-8q5-8 10 0t10 0 10 0 10 0 10 0 10 0M-44 10q5-8 10 0t10 0 10 0 10 0M-44 28q5-8 10 0t10 0 10 0",HOT,4))+at(262,176,1,r(-18,-10,36,34,INK,5)+p("M-2-8Q10-70 40-90 44-50 8-6z",HOT)),
});
})(typeof window!=="undefined"?window:globalThis);
