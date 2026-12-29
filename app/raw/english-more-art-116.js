/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: sentimentos. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,face,flat,HAIR,HOT,INK,line,moon,p,r,SKIN,STONE,WALL,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6),dot=(l,f,q=3)=>l.map(([x,y])=>c(x,y,q,f,"")).join(""),eye=(x,y,q=4)=>c(x,y,q,INK,"");
A.add({
"m116:furious": bg("#f3ead6")+face(160,130,1.7,{k:HOT,h:HAIR,brow:"mad",mouth:0})+p("M134 172Q160 150 186 172L182 184H138z","#fff")+line("M147 164V183M160 160V184M173 164V183",INK,3)+line("M64 70q-14-12 0-26M44 96q-14-12 0-26M256 70q14-12 0-26M276 96q14-12 0-26","#fff",7)+line("M64 70q-14-12 0-26M256 70q14-12 0-26",STONE,5),
"m116:terrified": bg("#4b5a72")+face(160,126,1.7,{k:SKIN,h:HAIR,mouth:0})+c(134,116,14,"#fff")+c(186,116,14,"#fff")+eye(134,116,4)+eye(186,116,4)+el(160,166,15,22,INK)+p("M84 214Q70 160 96 146 112 150 110 176L112 240H86zM236 214Q250 160 224 146 208 150 210 176L208 240H234z",HOT)+line("M66 60 50 44M160 14V0M254 60 270 44",HOT,7),
"m116:disgust": bg("#dfe6da")+face(130,120,1.6,{k:SKIN,h:HAIR,mouth:0})+line("M92 100 116 110M168 100 144 110",INK,6)+line("M110 158Q130 144 152 158",INK,6)+p("M122 156Q130 186 140 156z",HOT)+at(256,178,1.1,p("M-34 14Q-34-20 0-24T34 14Q20 28 0 26T-34 14z","#8a9a4d")+dot([[-14,-2],[4,-10],[16,4],[-4,10]],"#5b6a2a",5))+line("M240 130q-8-10 0-20M262 124q-8-10 0-20M280 132q-8-10 0-20","#6f8a3f",5),
"m116:loneliness": bg("#8ea0ab")+moon(270,44,.9)+flat("M0 180H320V240H0z","#6d808a")+line("M0 180H320",INK,3)+at(150,150,1.1,r(-100,6,200,14,WOOD2,2)+r(-100,-32,200,14,WOOD2,2)+line("M-84 20V50M84 20V50",INK,8))+at(100,118,1.15,big("M-2 38 16 46 18 74","#4b5f63",17)+p("M-20 44V10Q-20-2-8-2H8Q20-2 20 10V44z",HOT)+c(0,-20,17,SKIN)+p("M-18-24C-20-50 20-50 18-24 10-34-8-35-18-24z",HAIR)+eye(-6,-18,2)+eye(7,-18,2)+line("M-5-8Q0-12 6-8",INK,2.4)+big("M18 8 18 30",HOT,12)),
});
})(typeof window!=="undefined"?window:globalThis);
