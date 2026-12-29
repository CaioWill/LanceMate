/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: feito por alguém. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,GOLD,ground,HOT,HOT2,INK,line,p,person,r,room,SKIN,sky,STONE,sun,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6),dot=(l,f,q=3)=>l.map(([x,y])=>c(x,y,q,f,"")).join(""),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
A.add({
"m117:construct": sky()+ground(200)+[0,1,2,3].map(j=>[0,1,2,3,4].map(i=>j===3&&i>2?"":r(40+i*34+(j%2)*14,176-j*22,34,22,HOT,1)).join("")).join("")+at(252,116,1.1,person(0,0,{b:"#8dbccb",cap:GOLD,l:"M-17 8 -44 -2"})+at(-56,-6,1,r(-14,-8,28,16,HOT,1)))+sun(50,40,16),
"m117:weave": bg("#f3ead6")+r(40,20,240,20,WOOD2,3)+r(40,200,240,20,WOOD2,3)+[60,85,110,135,160,185,210,235,260].map(x=>line(`M${x} 40V200`,STONE,4)).join("")+[186,168,150,132].map((y,j)=>[...Array(9)].map((_,i)=>(i+j)%2?r(49+i*25,y-9,24,17,HOT,2,""):r(49+i*25,y-9,24,17,HOT2,2,"")).join("")).join("")+line("M50 114Q110 104 170 114",HOT,7)+at(200,112,1,p("M-34 0Q0-18 34 0 0 18-34 0z",GOLD)+el(0,0,12,5,HOT)),
"m117:carve": table("#efe6d2")+at(130,130,1.4,p("M-50 50V-20Q-46-52-10-54 30-54 40-20L50 50z",WOOD)+p("M-20 50Q-34 10-6-4-20-30 4-38 28-34 20-10 36 10 24 50z",HOT)+line("M-4-22H8M0-14Q6-10 12-14",INK,3))+line("M176 96 246 52",INK,17)+line("M176 96 246 52",HOT2,10)+line("M166 102 188 88",STONE,9)+dot([[190,150],[206,170],[196,194],[222,200],[176,176]],WOOD2,4.5)+big("M330 40 262 60",SKIN,26),
"m117:blueprint": table("#e4eee8")+r(34,30,252,160,HOT,3)+line("M34 62H286M34 94H286M34 126H286M34 158H286M66 30V190M98 30V190M130 30V190M162 30V190M194 30V190M226 30V190M258 30V190",HOT2,2)+line("M82 166V84H238V166zM150 84V124M150 144V166M150 124H190M210 124H238M108 166V150","#fff",6)+el(34,110,12,82,HOT2),
"m117:machinery": room("#dfe6ee")+[[108,116,56,12,HOT],[212,92,40,9,HOT2],[218,176,34,8,HOT]].map(([x,y,q,n,f])=>[...Array(n)].map((_,i)=>at(x,y,1,r(-7,-q-10,14,20,f,2),i*360/n)).join("")+c(x,y,q,f)+c(x,y,q*.42,"#dfe6ee")).join("")+c(108,116,8,INK)+c(212,92,6,INK)+c(218,176,5,INK),
});
})(typeof window!=="undefined"?window:globalThis);
