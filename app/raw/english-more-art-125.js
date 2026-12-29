/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: computador e internet. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,c,flat,GOLD,heart,HOT,HOT2,INK,LEAF,line,mail,p,paper,r,SKIN,STONE,txt,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m125:chip": bg("#dfeae3")+[72,104,136,168].map(y=>line(`M60 ${y}H100M220 ${y}H260`,INK,8)).join("")+[112,144,176,208].map(x=>line(`M${x} 26V56M${x} 184V214`,INK,8)).join("")+r(88,50,144,140,HOT,8)+r(116,78,88,84,HOT2,4)+c(106,68,6,"#ffd9b8","")+line("M134 104H186M134 120H172M134 136H180","#ffd9b8",5),
"m125:disk": table("#e4eee8")+c(160,112,92,HOT)+c(160,112,76,"none",`stroke="${HOT2}" stroke-width="3"`)+c(160,112,58,"none",`stroke="${HOT2}" stroke-width="3"`)+p("M160 112 206 32A92 92 0 0 1 244 74z","#ffd9b8","")+c(160,112,32,"#fff")+c(160,112,12,"#e4eee8"),
"m125:spreadsheet": bg("#dfe6ee")+r(34,24,252,190,"#fff",4)+r(34,24,252,28,HOT,4)+r(34,52,42,162,"#ffd9b8",0)+line("M34 52H286M34 84H286M34 116H286M34 148H286M34 180H286M76 24V214M128 24V214M180 24V214M232 24V214",INK,2.5)+[[102,74,"12"],[154,74,"8"],[206,74,"20"],[102,106,"5"],[154,106,"9"],[206,106,"14"],[102,138,"7"],[206,138,"7"]].map(([x,y,t])=>txt(x,y,t,18)).join("")+r(180,148,52,32,"none",0,`stroke="${HOT}" stroke-width="6"`),
"m125:cursor": bg("#dfe6ee")+r(30,30,260,176,"#fff",8)+line("M60 70H200M60 94H160",STONE,7)+p("M130 70V196L160 168 180 212 200 202 180 160 222 158z",HOT),
"m125:icon": bg("#35505a")+[[78,72,"#8dbccb"],[160,72,GOLD],[242,72,LEAF],[78,160,STONE],[242,160,"#8dbccb"]].map(([x,y,f])=>r(x-28,y-28,56,56,f,13)).join("")+r(122,122,76,76,HOT,17)+mail(160,160,.62)+line("M66 72H90M78 60V84","#fff",5)+heart(242,66,.7,"#fff")+at(160,72,1,p("M-9-12 13 0-9 12z","#fff")),
"m125:hacker": bg("#22343c")+at(160,118,1.5,p("M-54 84Q-52 26-24 14H24Q52 26 54 84z",HOT)+p("M-34 16Q-40-52 0-58T34 16Q0 34-34 16z",HOT)+p("M-22 12Q-26-34 0-36T22 12Q0 22-22 12z",INK)+line("M-13-8H-4M5-8H14",GOLD,4))+at(160,196,1.2,p("M-60 10-50-36H50L60 10z",STONE)+c(0,-12,8,INK))+[[40,50,"01"],[270,50,"10"],[36,110,"11"],[282,110,"01"]].map(([x,y,t])=>txt(x,y,t,24,LEAF)).join(""),
"m125:inbox": bg("#dfe6ee")+at(160,140,1.5,p("M-70 0-50-20H50L70 0V50H-70z",HOT2)+p("M-70 4H-30L-20 20H20L30 4H70V50H-70z",HOT))+mail(160,76,1.3)+arrow("M160 8V24",160,.1,90,GOLD).replace(/^.*$/,"")+c(256,100,20,GOLD)+txt(256,109,"3",25),
"m125:attachment": bg("#dfe6ee")+paper(124,124,1.9,4)+line("M208 60V160Q208 196 236 196T264 160V76Q264 50 244 50T224 76V150Q224 162 236 162T248 150V90",INK,17)+line("M208 60V160Q208 196 236 196T264 160V76Q264 50 244 50T224 76V150Q224 162 236 162T248 150V90",HOT,10),
"m125:emoji": bg("#dfeae3")+c(160,120,90,GOLD)+heart(124,98,1.1,HOT)+heart(196,98,1.1,HOT)+p("M112 138H208Q202 186 160 186T112 138z",INK)+p("M132 170Q160 152 188 170 176 186 160 186T132 170z",HOT,""),
"m125:hashtag": bg("#dfe6ee")+line("M130 40 106 200M214 40 190 200M66 92H262M58 150H254",HOT,20),
"m125:touchscreen": bg("#dfe6ee")+r(70,14,180,214,INK,16)+r(84,34,152,172,"#fff",4)+c(150,104,34,"#ffd9b8","")+c(150,104,20,HOT,"")+p("M330 250H200L176 190Q176 176 190 182L176 118Q178 102 194 108L216 156 270 176 330 200z",SKIN),
"m125:offline": bg("#dfe6ee")+line("M62 104Q160 20 258 104M94 138Q160 82 226 138M126 170Q160 142 194 170",STONE,14)+c(160,200,12,STONE,"")+line("M70 210 250 40",INK,21)+line("M70 210 250 40",HOT,14),
"m125:pixel": bg("#dfe6ee")+[0,1,2,3,4,5,6].map(j=>[0,1,2,3,4,5,6,7,8].map(i=>{const h=["011000110","111101111","111111111","111111111","011111110","001111100","000111000"][j][i];return r(34+i*28,20+j*28,28,28,h==="1"?(i+j)%2?HOT:HOT2:"#fff",0,'stroke="#dfe6ee" stroke-width="2"');}).join("")).join(""),
});
})(typeof window!=="undefined"?window:globalThis);
