/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 33. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,NIGHT,PEACH,PALE,arrow,at,bubble,c,clock,cloud,cross,desk,face,flat,g,ground,heart,line,p,paper,person,r,room,say,shine,sky,sun,tick,tree,txt}=A.kit;
const germ=(x,y,k,f=LEAF,q="")=>at(x,y,k,[0,45,90,135,180,225,270,315].map(a=>g(`rotate(${a})`,line("M0-22V-36",INK,5)+c(0,-38,5,f))).join("")+c(0,0,25,f)+(q||c(-8,-5,4,INK,"")+c(8,-5,4,INK,"")+line("M-9 10Q0 3 9 10",INK,3)));
const pill=(x,y,k,a=0,f=HOT)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-28,-12,56,24,"#fff",12)+p("M0-12H-16A12 12 0 0 0-16 12H0z",f));
const syringe=(x,y,k,a=0)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,line("M52 0H84",INK,3)+line("M-66 0H-40",INK,6)+line("M-68-14V14",INK,6)+r(-42,-14,88,28,"#fff",4)+flat("M-14-11H43V11H-14z",GOLD)+r(-42,-14,88,28,"none",4)+line("M-20-14V-5M-4-14V-5M12-14V-5M28-14V-5",INK,2.5)+line("M-42-22V22",INK,5)+r(46,-6,8,12,STONE,1));
const drop=(x,y,k)=>at(x,y,k,p("M0-20Q16 2 0 10-16 2 0-20z",HOT2));
const plus=(x,y,k,f=HOT2)=>at(x,y,k,p("M-7-20H7V-7H20V7H7V20H-7V7H-20V-7H-7z",f));
const lungs=(x,y,k,f="#ee9d93")=>at(x,y,k,line("M0-58V-20M0-20-16-4M0-20 16-4",INK,11)+line("M0-58V-20M0-20-16-4M0-20 16-4",STONE,5)+p("M-10-26Q-50-46-60 8-66 52-40 50-10 44-10 20z",f)+p("M10-26Q50-46 60 8 66 52 40 50 10 44 10 20z",f)+line("M-16-2Q-32 6-38 24M16-2Q32 6 38 24",HOT2,4));
const beat=(x,y,k,f=HOT2)=>at(x,y,k,line("M-90 0H-44L-32-14-20 0H-10L2-46 18 38 28 0H46L56-12 66 0H92",f,7));
const plaster=(x,y,k,a=0)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-42,-14,84,28,"#f0c39a",13)+r(-14,-14,28,28,WALL,2)+[[-28,0],[28,0],[-32,-6],[32,6]].map(([a,b])=>c(a,b,1.8,INK,"")).join(""));
const bot=(x,y,k,f,t)=>at(x,y,k,r(-24,-28,48,64,f,8)+r(-18,-42,36,16,"#fff",3)+r(-24,-8,48,28,"#fff",0)+txt(0,13,t,20));
const brain=(x,y,k)=>at(x,y,k,p("M0-30Q-10-42-24-34-40-34-40-18-52-8-42 6-44 24-26 26-14 36 0 26 14 36 26 26 44 24 42 6 52-8 40-18 40-34 24-34 10-42 0-30z","#ee9d93")+line("M0-30V26M-26-20Q-14-18-16-6M-32 6Q-20 2-14 12M26-20Q14-18 16-6M32 6Q20 2 14 12",HOT2,4));
A.add({
disease:room(SKY,WOOD)+r(60,120,200,40,LEAF,10)+r(64,104,58,28,"#fff",8)+line("M56 84V176M264 118V176",INK,8)+at(96,104,.72,face(0,0,1,{mouth:"sad"}))+germ(196,58,.62,GOLD)+germ(250,82,.42,GOLD),
virus:room(PEACH,WOOD)+germ(160,96,1.55),
vaccine:room(WALL,WOOD)+syringe(150,98,1.35,-22)+at(258,146,1,r(-18,-20,36,44,"#fff",5)+r(-13,-32,26,14,STONE,3)+flat("M-16 2H16V21H-16z",GOLD)),
surgery:room(SKY,WOOD)+line("M160 0V22",INK,5)+p("M112 44Q118 20 160 20T208 44z",STONE)+flat("M116 46H204L236 140H84z","rgba(255,240,180,.5)")+r(66,140,188,20,"#fff",8)+r(100,120,154,24,LEAF,8)+at(86,128,.72,face(0,0,1,{}))+line("M88 160V188M232 160V188",INK,7)+person(210,98,{b:LEAF,s:.95,half:1,l:"M-17 8-34 18-44 24"})+r(195,68,30,13,"#fff",4),
symptom:room(PEACH,WOOD)+person(130,128,{b:HOT,s:1.35,sad:1,r:"M17 8 26-10 14-28"})+at(140,76,1,line("M4 8 38 0",INK,8)+line("M4 8 38 0","#fff",4)+c(38,0,4,HOT2))+at(232,76,1.05,r(-12,-46,24,74,"#fff",12)+c(0,34,17,HOT2)+line("M0 30V-22",HOT2,8)+line("M14-32H24M14-18H20M14-4H24",INK,3)),
infection:room(WALL,WOOD)+line("M44 128Q120 96 276 112",INK,74)+line("M44 128Q120 96 276 112",SKIN,67)+`<ellipse cx="166" cy="108" rx="44" ry="22" fill="#ee9d93" stroke="${HOT2}" stroke-width="4"/>`+line("M138 108H194M150 98V118M166 98V118M182 98V118",HOT2,5)+germ(218,56,.5)+germ(116,58,.42)+germ(170,48,.36),
allergy:sky()+ground(188)+person(104,130,{b:GOLD,s:1.3,sad:1,mouth:"o",l:"M-17 8-28-6-12-20"})+at(230,140,1.25,line("M0 40V-4M0 24-14 10M0 24 14 10","#4d8a5f",5)+[0,60,120,180,240,300].map(a=>g(`translate(0 -16) rotate(${a})`,c(0,-14,9,HOT))).join("")+c(0,-16,8,GOLD))+[[186,84],[172,102],[190,112],[160,82],[176,68]].map(([x,y])=>c(x,y,4,GOLD,"")).join(""),
diet:room(SKY,WOOD)+`<ellipse cx="160" cy="142" rx="84" ry="16" fill="#fff" ${S}/>`+p("M112 134Q106 106 134 108 144 88 166 100 192 90 198 112 218 116 210 134z","#8fc06f")+c(140,124,9,HOT)+c(178,120,9,HOT)+at(160,58,.9,r(-46,-14,92,30,GOLD,3)+[-34,-22,-10,2,14,26,38].map((x,i)=>line(`M${x}-14V${i%2?0:-6}`,INK,3)).join("")),
vitamin:room(PEACH,WOOD)+at(118,112,1.35,c(0,0,38,"#f0a33c")+c(0,0,30,"#f9cf7d","")+[0,60,120].map(a=>g(`rotate(${a})`,line("M0-29V29","#fff",4))).join(""))+bot(224,116,1.35,HOT,"C"),
protein:room(WALL,WOOD)+at(104,116,1.3,p("M-34 14Q-46-24-8-28T38-6 20 26-34 14z","#fff")+c(0,-2,13,GOLD))+at(218,100,1.25,p("M-34 12Q-44-26 0-32T38 4 4 32-34 12z","#b9573d")+p("M-24 8Q-30-16 0-22T26 4 2 22-24 8z","#dd8a6d")+c(6,0,7,"#fff")),
therapy:room(SKY,WOOD)+at(92,140,1,r(-46,-34,92,48,LEAF,12)+r(-56,-14,112,36,LEAF,10))+person(92,112,{b:HOT,s:1,half:1,k:SKIN2})+at(236,146,1,r(-30,-48,60,62,GOLD,12)+r(-36,-8,72,28,GOLD,8))+person(236,116,{b:NIGHT,s:1,half:1,long:1})+say(118,20,84,44,"...",1)+heart(212,46,.5),
anxiety:room(PEACH,WOOD)+person(160,136,{b:LEAF,s:1.25,sad:1,l:"M-17 8-34-6-22-28",r:"M17 8 34-6 22-28"})+line("M118 56Q100 40 122 30T146 44 128 58 116 36 148 24 172 40 158 52 150 30 186 20 208 34 196 54 180 42 204 26 226 44",HOT2,5),
clinic:sky()+ground(184)+r(74,68,172,116,"#fff",3)+r(64,54,192,20,LEAF,3)+plus(160,102,1)+r(140,136,40,48,GLASS,2)+line("M160 136V184",INK,3)+[92,200].map(x=>r(x,94,30,28,GLASS,2)).join("")+tree(32,150,.7),
heal:room(WALL,WOOD)+[[82,0],[238,1]].map(([x,i])=>at(x,118,.86,line("M-54 6H54",INK,60)+line("M-54 6H54",SKIN,53)+(i?line("M-14 6H14","#c98a63",4):line("M-22 6H22M-12-6V18M0-6V18M12-6V18",HOT2,5)))).join("")+arrow("M142 60H168",182,60,0,INK)+at(240,58,1,tick(0,0,.9))+plaster(80,58,.75,-14),
prescription:room(SKY,WOOD)+paper(140,102,1.45,4,{head:LEAF})+at(112,58,1,txt(0,0,"Rx",20,"#fff"))+line("M140 150Q148 136 156 150T172 146",INK,4)+pill(238,124,1,-30)+pill(250,154,1,14,GOLD),
dose:room(PEACH,WOOD)+at(130,120,1.3,p("M-4-8 78-34",INK)+line("M20-6 88-28",INK,13)+line("M20-6 88-28",STONE,7)+`<ellipse cx="-4" cy="4" rx="32" ry="16" fill="${STONE}" ${S}/>`+`<ellipse cx="-4" cy="3" rx="23" ry="9" fill="${HOT}"/>`)+at(126,56,1,txt(0,8,"5 ml",28))+pill(236,152,.9,0),
harm:room(WALL,WOOD)+person(116,128,{b:HOT,s:1.25,sad:1,l:"M-17 8-24 24-4 18"})+at(214,120,1.05,p("M-26-26H26L20 40H-20z",STONE)+r(-32,-38,64,14,INK,4)+c(0,2,13,"#fff")+c(-5,1,3,INK,"")+c(5,1,3,INK,"")+line("M-4 10H4",INK,3)+line("M-16 26 16 34M16 26-16 34","#fff",4))+cross(214,58,.9),
mental:room(SKY,WOOD)+at(160,112,1.5,p("M-34 60V30Q-50 8-44-16-36-54 6-54 48-50 48-8L56 10 46 14V32Q42 40 24 36V60z",SKIN))+brain(160,84,.95),
physical:room(PEACH,WOOD)+person(160,140,{b:HOT,s:1.3,l:"M-17 8-38 2-36-26",r:"M17 8 38 2 36-26"})+at(160,60,1,line("M-84 0H84",INK,9)+[-88,-72,72,88].map(x=>r(x-7,-28+Math.abs(x)%16,14,56-2*(Math.abs(x)%16),NIGHT,4)).join("")),
bleed:room(WALL,WOOD)+at(150,104,1.35,line("M-30 60V6",INK,42)+line("M-30 60V6",SKIN,35)+line("M-30 0V-34",INK,27)+line("M-30 0V-34",SKIN,20)+line("M-38-30H-22",HOT2,6))+drop(164,86,1.3)+drop(172,126,1)+plaster(240,96,1,-24),
lung:room(SKY,WOOD)+lungs(160,102,1.3),
heartbeat:room(PEACH,WOOD)+heart(160,92,2.6)+beat(160,96,1.25,"#fff"),
chronic:room(WALL,WOOD)+person(94,128,{b:LEAF,s:1.25,sad:1,l:"M-17 8-32 18-18 30"})+at(220,96,1.25,r(-44,-40,88,84,"#fff",5)+r(-44,-40,88,18,HOT,5)+[0,1,2].map(j=>[0,1,2,3].map(i=>at(-32+i*21,-10+j*19,.32,cross(0,0,1))).join("")).join("")),
overweight:room(SKY,WOOD)+at(160,122,1.5,r(-62,-48,124,96,STONE,16)+p("M-44 2A44 44 0 0 1 44 2z","#fff")+`<path d="M-34 0A34 34 0 0 1 4-34" fill="none" stroke="${LEAF}" stroke-width="9"/>`+`<path d="M10-33A34 34 0 0 1 34 0" fill="none" stroke="${HOT2}" stroke-width="9"/>`+line("M0 0 22-20",INK,5)+c(0,0,5,INK)+line("M-40 20V38M-26 20V38M26 20V38M40 20V38","#a9aca3",6))+arrow("M222 40Q246 52 250 74",251,82,82,HOT2),
cure:room(PEACH,WOOD)+at(112,106,1.45,p("M-12-44H12V-14L38 32Q42 46 28 46H-28Q-42 46-38 32L-12-14z","#fff")+flat("M-26 14H26L36 34Q38 43 28 43H-28Q-38 43-36 34z",LEAF)+r(-17,-52,34,10,STONE,4)+c(-8,28,4,"#fff","")+c(10,22,3,"#fff",""))+germ(232,96,.85,STONE,line("M-13-9-5-1M-5-9-13-1M5-9 13-1M13-9 5-1M-8 11H8",INK,3))+shine(166,42,1),
s33:room("#e9dcc0",WOOD)+r(26,24,60,46,GLASS,2)+line("M56 24V70",INK,3)+at(248,48,1,r(-34,-26,68,44,NIGHT,3)+txt(0,4,"5 x 4",24,"#fff"))+r(76,120,190,46,WOOD2,4)+[[112,NIGHT,1],[160,GOLD,0],[212,LEAF,1]].map(([x,f,u],i)=>person(x,98,{b:f,s:.86,half:1,k:i===2?SKIN2:SKIN,long:i===2,r:u?"M17 8 32-8 30-34":"M17 8 24 24 8 26"})).join("")+r(76,118,190,12,WOOD,3)+[[48,HOT],[106,"#5b86ad"],[168,STONE],[230,HOT],[286,GOLD]].map(([x,f],i)=>at(x,186,1,p("M-22 40Q-22 6 0 6T22 40z",f)+c(0,-6,14,i%2?"#d7d3cb":INK))).join("")
});
})(typeof window!=="undefined"?window:globalThis);
