/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: como é. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,GOLD,ground,HOT,HOT2,INK,line,p,person,puff,r,room,sky,STONE,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,eye=(x,y,q=4)=>c(x,y,q,INK,"");
A.add({
"m106:slow": sky()+ground(180)+at(150,150,1.4,p("M-74 30Q-80 6-62 4-52 14-40 14H60Q80 18 86 30z",WOOD)+c(12,-6,38,HOT)+line("M12-6Q18-12 22-4T8 8-6-10 18-24 38-4 14 24",HOT2,5)+line("M-66 6-74-20M-58 4-56-22",INK,4)+c(-75,-22,4,INK)+c(-56,-24,4,INK)+eye(-62,14,.1))+line("M250 200H300",STONE,5),
"m106:huge": sky()+ground(200)+at(140,110,1.5,r(-52,20,20,44,HOT,4)+r(20,20,20,44,HOT,4)+p("M-70 30V-14Q-66-54-20-54H20Q70-54 70-6V30z",HOT)+p("M56-40Q92-46 96-14T92 40Q88 54 80 40L78 10Q60 12 52-6z",HOT)+el(48,-18,18,24,HOT2)+eye(76,-20,3.4))+at(292,206,.5,person(0,-90,{b:"#8dbccb"})),
"m106:high": sky()+puff(60,70,.8)+puff(268,100,.7)+ground(206)+p("M100 208 150 40 170 40 222 208z",HOT)+p("M150 40 140 74 154 68 164 78 180 72 170 40z","#fff")+line("M262 206V46",GOLD,7)+p("M262 28 248 52H276z",GOLD)+at(44,206,.35,person(0,-90,{b:"#8dbccb"})),
"m106:low": room("#e9efe6")+r(70,176,180,14,HOT,3)+r(82,190,12,20,HOT2,1)+r(226,190,12,20,HOT2,1)+person(44,118,{s:1,b:"#8dbccb"})+line("M282 206V178",GOLD,7)+line("M270 176H294M270 208H294",GOLD,6)+line("M66 176H40",.1,.1),
"m106:warm": bg("#4b3a35")+r(60,40,200,170,STONE,4)+r(90,78,140,132,INK,2)+r(44,26,232,20,WOOD2,3)+p("M160 92Q180 120 198 128 212 170 188 196H132Q108 176 122 140 134 148 138 150 138 116 160 92z",HOT)+p("M160 138Q178 160 172 184 160 196 148 184 142 160 160 138z",GOLD)+line("M116 204H204",WOOD2,12)+line("M24 90q-10 12 0 24t0 24M296 90q-10 12 0 24t0 24",HOT,6),
});
})(typeof window!=="undefined"?window:globalThis);
