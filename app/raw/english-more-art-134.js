/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: guerra e paz. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,GOLD,ground,HILL,HOT,HOT2,INK,line,p,person,puff,r,sky,STONE,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`;
A.add({
"m134:missile": sky()+puff(70,190,1)+at(166,110,1.35,p("M-60-16H40Q70-12 88 0 70 12 40 16H-60z",HOT)+p("M-60-16-84-38H-50L-34-16zM-60 16-84 38H-50L-34 16zM0-16-16-34H6L18-16zM0 16-16 34H6L18 16z",HOT2)+line("M40-16V16",INK,4)+p("M-60-10-96 0-60 10z",GOLD),-32),
"m134:grenade": bg("#e4e8dc")+at(160,136,1.5,p("M-12-44H14V-32H-12z",STONE)+p("M-36 10Q-36-32 0-32T36 10Q34 50 0 54-34 50-36 10z",HOT)+line("M-34-6Q0 6 34-6M-35 20Q0 32 35 20M-14-28Q-22 10-12 50M14-28Q22 10 12 50",HOT2,5)+p("M-10-44V-54H22Q40-44 38-10H30Q32-34 14-40z",STONE)+c(-24,-52,11,"none",`stroke="${INK}" stroke-width="5"`)),
"m134:rifle": bg("#e4e8dc")+at(158,120,1.3,r(20,-14,92,10,INK,2)+r(-30,-20,70,26,HOT2,3)+p("M-30-18-104 2V34L-84 34-28 8z",HOT)+r(40,-20,50,20,HOT,4)+r(-14,-34,44,11,INK,4)+line("M-8 6Q-10 22 4 20L10 6",INK,5)+r(14,6,14,30,INK,2)+line("M106-14V-24",INK,5),-12),
"m134:shield": bg("#dfe6ee")+at(160,116,1.5,p("M0-68Q30-52 56-52 58 24 0 66-58 24-56-52-30-52 0-68z",HOT)+p("M0-52Q22-40 42-40 44 16 0 48-44 16-42-40-22-40 0-52z",HOT2)+line("M0-50V46M-42-10H42",GOLD,11)+c(0,-10,12,GOLD)),
"m134:armor": bg("#8f9a9c")+at(160,132,1.2,line("M0 60V84M-24 86H24",INK,9)+p("M-34-22-62-10-66 22-46 30-38 6-34 56H34L38 6 46 30 66 22 62-10 34-22z",HOT)+line("M0-18V52M-34 30H34M-34 44H34",HOT2,5)+p("M-26-26V-52Q-24-78 0-80T26-52V-26Q0-16-26-26z",HOT)+r(-20,-56,40,9,INK,2)+line("M0-46V-26M-10-40V-30M10-40V-30",INK,3.5)+p("M0-80Q8-100 34-88 20-84 10-74z",GOLD)),
"m134:cannon": sky()+ground(196)+at(160,140,1.35,p("M-60-16Q-74-2-60 16L70-14 62-46z",HOT)+line("M-34-24-28 6M44-42 52-10",HOT2,6)+el(66,-30,8,17,INK,-14)+line("M-20 20-84 44",INK,14)+line("M-20 20-84 44",WOOD2,8)+c(-6,24,30,WOOD2)+c(-6,24,8,INK)+line("M-6-4V52M-34 24H22M-26 4 14 44M14 4-26 44",INK,3))+c(282,60,14,INK)+line("M258 84 246 94",STONE,6),
"m134:trench": bg("#b9b49a")+flat("M0 90H320V240H0z","#8a7350")+line("M0 90H320",INK,3)+p("M40 90 70 220H250L280 90z","#4d3b28")+[0,1,2].map(i=>line(`M${88+i*0} ${120+i*34}H232`,"#6d5236",3)).join("")+person(120,140,{s:.85,b:HOT,cap:HOT2,half:1})+person(200,140,{s:.85,b:HOT,cap:HOT2,half:1})+[20,54,266,300].map(x=>el(x,84,22,12,GOLD)).join("")+[38,284].map(x=>el(x,66,22,12,GOLD)).join(""),
"m134:bunker": sky()+p("M-10 190Q60 90 160 86T330 190V250H-10z",HILL)+p("M70 200V140Q80 112 160 112T250 140V200z",HOT)+r(92,138,136,16,INK,3)+r(136,164,48,40,HOT2,2)+line("M136 184H184",INK,3)+line("M70 200H250",INK,3)+line("M20 130l6-16 6 16M280 140l6-16 6 16","#5d9c4c",4),
"m134:radar": bg("#22343c")+c(160,120,98,"#2f4d45")+c(160,120,66,"none",'stroke="#6fa38a" stroke-width="3"')+c(160,120,34,"none",'stroke="#6fa38a" stroke-width="3"')+line("M62 120H258M160 22V218","#6fa38a",3)+p("M160 120 212 37A98 98 0 0 1 252 88z",HOT,"")+c(118,88,7,HOT,"")+c(204,164,7,HOT,"")+c(108,156,5,HOT,"")+c(160,120,98,"none",`stroke="${STONE}" stroke-width="8"`),
"m134:surrender": bg("#b9b49a")+ground(200,"#8a7350")+person(140,112,{s:1.4,b:HOT,cap:HOT2,sad:1,l:"M-17 8 -34 -16 -28 -44",r:"M17 8 34 -16 34 -40"})+line("M188 90V10",INK,9)+line("M188 90V10",WOOD,4)+p("M188 12Q220 2 246 14T296 12V58Q270 66 246 56T188 60z","#fff"),
});
})(typeof window!=="undefined"?window:globalThis);
