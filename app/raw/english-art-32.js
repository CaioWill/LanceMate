/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 32. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GOLD,HOT,HOT2,INK,LEAF,NIGHT,PALE,PEACH,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,at,bill,bubble,c,clock,cloud,coins,cross,desk,drops,flat,g,ground,heart,line,p,paper,person,phone,r,reach,room,say,shine,sky,tick,truck,txt}=A.kit;
const hold=(x,y,k)=>at(x,y,k,line("M-120 34-40 6",INK,34)+line("M-120 34-40 6",NIGHT,27)+line("M120 34 40 6",INK,34)+line("M120 34 40 6",HOT,27)+p("M44-12Q14-24-4-14L-30-2Q-38 16-22 22L30 26Q48 18 44-12z",SKIN2)+p("M-44-12Q-14-26 8-14L26 0Q22 12 8 6L-8 0Q-2 20-20 22L-40 20z",SKIN)+line("M-10 24 0 14M4 26 12 14M18 26 24 14",INK,3));
const env=(x,y,k,f="#fff",q="")=>at(x,y,k,r(-50,-34,100,68,f,6)+line("M-48-30 0 8 48-30",INK,4)+q);
const tag=(x,y,k,t)=>at(x,y,k,p("M-60-30H34L64 0 34 30H-60z",HOT)+c(42,0,7,"#fff")+txt(-14,11,t,31,"#fff"));
const seal=(x,y,k,q)=>at(x,y,k,p("M0-56 48-40V0Q48 38 0 58-48 38-48 0V-40z",LEAF)+p("M0-42 36-30V0Q36 28 0 44-36 28-36 0V-30z","#fff")+q);
A.add({
request:room(WALL,WOOD)+person(94,126,{b:LEAF,s:1.2,r:"M17 8 38-4 52-6"})+at(206,98,1.05,paper(0,0,1,3,{head:NIGHT,x:txt(20,34,"?",30,HOT2)})),
inform:room(SKY,WOOD)+person(86,126,{b:HOT,s:1.2,r:"M17 8 34-4 34-14"})+at(156,88,1.2,p("M-20-12H0L38-34V34L0 12H-20z",GOLD)+r(-30,-12,14,24,INK,3)+line("M-6 12 0 32",INK,8))+line("M218 60 244 44M224 88H254M218 116 244 132",HOT2,6),
attach:room(PEACH,WOOD)+paper(158,104,1.45,4)+at(196,52,1.5,line("M8-22V12Q8 24-2 24T-12 12V-16Q-12-24-5-24T2-16V8",INK,9)+line("M8-22V12Q8 24-2 24T-12 12V-16Q-12-24-5-24T2-16V8",STONE,4.5)),
regarding:room(WALL,WOOD)+at(160,98,1.35,r(-72,-48,144,96,"#fff",7)+r(-72,-48,144,24,NIGHT,7)+txt(-46,10,"Re:",26,HOT2)+line("M-18 2H54M-60 24H54M-60 38H28",STONE,6)),
assistance:room(SKY,WOOD)+desk(170)+person(150,122,{b:LEAF,s:1.35,half:1})+at(150,92,1.35,`<path d="M-19 2V-4Q-19-24 0-24T19-4V2" fill="none" ${S}/>`+r(-24,-4,9,15,HOT,4)+r(15,-4,9,15,HOT,4)+line("M19 10Q18 20 6 19",INK,3)+c(5,19,3,INK,""))+say(196,30,96,46,"help?",-1),
receive:room(PEACH,WOOD)+env(170,72,1.05)+arrow("M170 -4V14",170,30,90,HOT2)+line("M70 176Q96 134 140 138H196Q212 142 200 154H156",INK,28)+line("M70 176Q96 134 140 138H196Q212 142 200 154H156",SKIN,21),
purchase:room(WALL,WOOD)+at(112,116,1.3,p("M-36-28H36L42 40H-42z",HOT)+line("M-16-28V-38Q-16-54 0-54T16-38V-28",INK,5)+heart(0,6,.5))+g("rotate(-10 226 108)",r(176,78,100,62,NIGHT,8)+flat("M178 94H274V108H178z",INK)+r(188,118,30,10,GOLD,2)),
inconvenience:sky()+flat("M0 170H320V240H0z","#8d9890")+line("M0 170H320",INK,3)+r(70,92,180,30,"#fff",3)+[80,122,164,206].map(x=>p(`M${x} 122 ${x+18} 92H${x+36}L${x+18} 122z`,HOT,"")).join("")+r(70,92,180,30,"none",3)+line("M92 122V178M228 122V178",INK,7)+[[40,178],[286,178]].map(([x,y])=>at(x,y,1,p("M-16 0 -5-44H5L16 0z",HOT)+line("M-9-18H9","#fff",6)+r(-22,0,44,8,INK,3))).join("")+c(160,76,12,GOLD),
"unfortunately":flat("M0 0H320V240H0z","#c6d2d6")+ground(170)+cloud(150,40,"#6f8088",1.7)+drops([[60,84],[104,92],[262,86],[236,112],[290,112],[32,122],[130,114],[208,90],[84,126]])+p("M20 226 52 180H222L262 226z","#fff")+flat("M36 203H242L262 226H20zM52 180H98L84 203H36zM144 180H186L196 203H142z",HOT)+line("M20 226 52 180H222L262 226z",INK,3)+at(104,178,.8,p("M-32-10H32L26 28H-26z",WOOD)+line("M-24-10Q0-50 24-10",WOOD2,7))+person(258,138,{b:LEAF,s:1.1,sad:1,l:"M-17 8-36 0-38-22",r:"M17 8 36 0 38-22"}),
urgent:room(PEACH,WOOD)+at(160,118,1.35,p("M-40 30V-4Q-40-44 0-44T40-4V30z",HOT)+r(-54,30,108,18,INK,5)+line("M-18-8Q-16-26 0-28","#fff",6))+line("M160 40V20M94 62 78 46M226 62 242 46M74 112H52M246 112H268",HOT2,7),
invoice:room(WALL,WOOD)+at(160,100,1.35,r(-50,-66,100,132,"#fff",4)+r(-50,-66,100,22,NIGHT,4)+[-28,-10,8].map(y=>line(`M-38 ${y}H4`,STONE,6)+txt(28,y+5,"$",15)).join("")+line("M-38 26H38",INK,3)+txt(18,52,"$ 90",22,HOT2)),
client:room(SKY,WOOD)+person(150,122,{b:NIGHT,s:1.35,bib:"#fff"})+at(212,152,1,r(-28,-18,56,38,WOOD2,5)+line("M-10-18V-28H10V-18",INK,5)+line("M-28 0H28",INK,3)),
supplier:sky()+flat("M0 186H320V240H0z","#8d9890")+line("M0 186H320",INK,3)+truck(26,86,HOT,"#fff")+[[244,172],[278,172],[261,142]].map(([x,y])=>at(x,y,1,r(-16,-14,32,30,WOOD,3)+line("M0-14V-2",INK,3))).join(""),
contact:room(PEACH,WOOD)+phone(88,106,1.35,"")+env(212,68,.8)+bubble(170,112,92,48,"#fff",-1)+[196,216,236].map(x=>c(x,136,5,INK,"")).join(""),
draft:room(WALL,WOOD)+at(150,100,1.35,r(-50,-62,100,124,"#fff",4)+line("M-36-42H30M-36-24H12M-36-6H34M-36 12H-6",STONE,6)+line("M-38-26 14-20M-34-22 10-28",HOT2,4)+line("M8 12Q20 0 26 14T38 16M-36 34Q-20 26-8 36",HOT2,4))+g("rotate(38 226 118)",r(219,60,16,84,GOLD,2)+p("M219 144H235L227 164z",WALL)+r(219,50,16,12,HOT,3)),
approve:room(SKY,WOOD)+paper(138,110,1.35,3)+at(168,132,1,c(0,0,30,"none",`stroke="${LEAF}" stroke-width="6"`)+tick(0,0,.8))+at(238,82,1,r(-10,-44,20,40,WOOD2,8)+p("M-28 12Q-26-6 0-6T28 12z",WOOD2)+r(-30,12,60,12,LEAF,3)),
update:room(PEACH,WOOD)+phone(160,104,1.55,"")+at(160,98,1,`<path d="M-24 6A25 25 0 0 1 16-18M24-6A25 25 0 0 1-16 18" fill="none" stroke="${HOT2}" stroke-width="7" stroke-linecap="round"/>`+p("M12-32 30-14 8-8z",HOT2,"")+p("M-12 32-30 14-8 8z",HOT2,"")),
formal:room(WALL,WOOD)+at(160,122,1.5,p("M-54 58Q-56-8-24-22H24Q56-8 54 58z",NIGHT)+p("M-16-22H16L0 34z","#fff")+p("M-16-22-26-10-8 26 0 34zM16-22 26-10 8 26 0 34z","#22404c")+p("M0-12-20-24V0zM0-12 20-24V0z",HOT)+c(0,-12,5,HOT)+c(0,44,3,GOLD)+c(0,8,2.5,INK,"")+c(0,19,2.5,INK,"")),
reschedule:room(SKY,WOOD)+at(160,104,1.45,r(-62,-50,124,104,"#fff",6)+r(-62,-50,124,22,HOT,6)+[0,1,2].map(j=>[0,1,2,3].map(i=>r(-50+i*27,-18+j*23,18,16,PALE,2)).join("")).join("")+r(-50,-18,18,16,STONE,2)+cross(-41,-10,.4)+r(31,28,18,16,GOLD,2)+`<path d="M-26-8Q10-22 34 18" fill="none" stroke="${HOT2}" stroke-width="5" stroke-linecap="round"/>`+p("M42 14 36 30 24 18z",HOT2,"")),
forward:room(WALL,WOOD)+env(110,104,1.15)+arrow("M182 104H232",252,104,0,HOT2)+person(282,132,{b:LEAF,s:.9}),
"payment":room(PEACH,WOOD)+reach("M-10 150 60 142",LEAF)+reach("M330 116 262 122",NIGHT,SKIN2)+bill(130,118,1.5,-6)+at(150,130,1,"")+arrow("M108 58H208",220,58,0)+line("M70 132 82 128M238 116 246 118",INK,.1)+coins(246,98,4,.7),
discount:room(SKY,WOOD)+tag(156,104,1.45,"-20%")+shine(268,56,1),
warranty:room(WALL,WOOD)+paper(126,108,1.35,4)+seal(214,110,1.05,tick(0,0,1.1)),
apology:room(PEACH,WOOD)+person(94,128,{b:HOT,s:1.2,sad:1,r:"M17 8 36 4 46-4"})+at(164,104,1.1,line("M0 30V-4M0 30-12 0M0 30 12 0","#4d8a5f",4)+c(0,-12,10,HOT2)+c(-16,-4,9,GOLD)+c(16,-4,9,HOT)+p("M-14 16H14L4 40H-4z","#fff"))+say(196,44,98,48,"sorry",-1),
deal:room(WALL,WOOD)+hold(160,124,1)+shine(110,54,1)+shine(214,50,1)+tick(160,50,.9),
s32:flat("M0 0H320V240H0z","#e9dcc0")+flat("M0 176H320V240H0z",WOOD2)+line("M0 176H320",INK,3)+clock(44,44,20)+clock(276,44,20)+at(160,96,1.35,r(-74,-56,148,104,INK,8)+r(-66,-48,132,88,"#fff",2)+r(-66,-48,132,16,NIGHT,2)+line("M-54-20H30M-54-6H44",STONE,6)+r(-56,8,112,26,"#fff3cf",3)+line("M-46 16H36M-46 26H10",HOT2,5))+p("M58 162H262L278 180H42z",STONE)
});
})(typeof window!=="undefined"?window:globalThis);
