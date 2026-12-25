/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 30. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,NIGHT,PEACH,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,at,bubble,c,coins,cross,cup,door,g,ground,heart,house,kid,line,night,p,person,r,room,say,scale,shine,sky,tick,txt}=A.kit;
const apple=(x,y,k,f)=>at(x,y,k,p("M0-10C-8-22-30-18-28 4-26 24-10 30 0 24 10 30 26 24 28 4 30-18 8-22 0-10z",f)+line("M0-10Q0-22 8-28",INK,4)+p("M4-20Q14-34 24-26 18-14 4-20z",f===STONE?STONE:LEAF));
const notes=(x,y,k)=>at(x,y,k,`<ellipse cx="-6" cy="10" rx="8" ry="6" fill="${INK}"/>`+line("M1 9V-18L14-12",INK,4));
const badge=(x,y,k,q)=>at(x,y,k,p("M-18 20-26 62-10 50 0 64 10 50 26 62 18 20z",HOT)+[0,45,90,135].map(a=>g(`rotate(${a})`,r(-28,-28,56,56,GOLD,6))).join("")+c(0,0,25,"#fff")+q);
A.add({
matter:room(SKY,WOOD)+scale(160,108,1.3,-12)+heart(102,108,.7)+coins(242,82,2,.6),
attention:room(PEACH,WOOD)+person(86,126,{b:HOT,s:1.2,r:"M17 8 36-6 46-18"})+at(214,92,1.3,p("M0-50 52 40H-52z",GOLD)+line("M0-18V12",INK,9)+c(0,26,5,INK,"")),
silence:room(WALL,WOOD)+person(160,146,{b:NIGHT,s:1.75,half:1,r:"M17 8 30 4 8-4"})+line("M172 140V116",INK,12)+line("M172 140V116",SKIN,7)+say(218,28,66,42,"shh",-1),
privacy:room(PEACH,WOOD)+door(112,28,96,150,HOT)+at(160,86,1,r(-34,-16,68,34,"#fff",5)+cross(-18,1,.5)+line("M0-3H24M0 6H18",STONE,5))+line("M160 56V70",INK,3)+person(264,130,{b:LEAF,s:1.05}),
support:sky()+ground(196)+person(120,120,{b:HOT,s:1.1,l:"M-17 8-30-14-22-34",r:"M17 8 30-14 22-34"})+person(210,120,{b:LEAF,s:1.1,k:SKIN2,l:"M-17 8-30-14-22-34",r:"M17 8 30-14 22-34"})+r(64,52,198,26,WOOD2,5)+line("M84 65H240",WOOD,4),
freedom:sky()+at(112,122,1.25,p("M-40 40V-6Q-40-46 0-46T40-6V40z","none")+line("M-20 40V-36M0 40V-46M20 40V-36",INK,3)+r(-46,40,92,12,GOLD,3)+line("M0-46V-60",INK,4)+line("M40-20 66-34V30L40 40",INK,4))+at(238,62,1.15,p("M-30 6Q-10-16 12-4L30-8 20 6Q10 24-12 20z",HOT)+p("M-10 0Q-26-30-2-36 14-20 8 0z","#f0906f")+c(12,0,2.6,INK,""))+at(280,110,.6,p("M-20 0Q-10-10 0 0 10-10 20 0","none")),
justice:room(WALL,WOOD)+scale(110,104,1.15,0)+at(236,120,1.15,g("rotate(-32)",r(-34,-20,56,30,WOOD2,5)+r(18,-24,10,38,GOLD,3)+r(-44,-24,10,38,GOLD,3)+r(-10,10,10,52,WOOD,4))+r(-34,42,62,14,WOOD2,4)),
kindness:sky()+ground(196)+[[30,40],[84,24],[210,26],[272,50],[296,110],[22,110]].map(([x,y])=>line(`M${x} ${y}l-6 18`,"#5aa3b8",5)).join("")+person(118,134,{b:HOT,s:1.1,r:"M17 8 34-10 38-30"})+person(196,142,{b:LEAF,s:1,h:"#e4e4da"})+at(160,82,1.25,p("M-62 6Q-54-44 0-44T62 6Q48-4 32 6 16-4 0 6-16-4-32 6-48-4-62 6z",GOLD)+line("M0 6V44",INK,5)),
value:room(PEACH,WOOD)+at(150,98,1.5,p("M-44-18-26-40H26L44-18 0 40z",GLASS)+line("M-44-18H44M-26-40-14-18 0 40 14-18 26-40M-14-18 0-40 14-18",INK,3))+at(248,128,1,g("rotate(18)",p("M-34-18H18L34 0 18 18H-34z",GOLD)+c(20,0,4,"#fff")+txt(-10,8,"$$$",18)))+shine(76,50,1),
priority:room(SKY,WOOD)+at(160,100,1.3,r(-66,-62,132,124,"#fff",6)+r(-56,-52,112,34,HOT,5)+at(-38,-35,1,txt(0,8,"1",24,"#fff"))+line("M-18-35H42","#fff",7)+at(-38,2,1,txt(0,7,"2",18,STONE))+line("M-18 1H34",STONE,6)+at(-38,34,1,txt(0,7,"3",18,STONE))+line("M-18 33H26",STONE,6)),
"reason":room(SKY,WOOD)+person(66,138,{b:LEAF,s:1.15,k:SKIN2,r:"M17 8 30-2 26-20"})+person(254,138,{b:HOT,s:1.15,long:1,l:"M-17 8-34 0-38-16"})+say(12,14,112,62,"Why?",1,"#fff",34)+say(142,14,166,62,"Because…",1,HOT,30),
purpose:room(PEACH,WOOD)+c(160,104,66,"#fff")+c(160,104,52,SKY)+g("rotate(38 160 104)",p("M160 58 174 104H146z",HOT)+p("M160 150 146 104H174z","#fff"))+c(160,104,5,INK,"")+[0,90,180,270].map(a=>g(`rotate(${a} 160 104)`,line("M160 44V52",INK,5))).join(""),
actually:room(SKY,WOOD)+person(78,126,{b:HOT,s:1.15,r:"M17 8 36-6 34-22"})+r(130,32,164,56,"#fff",8)+txt(196,70,"2+2=5",26,STONE)+line("M146 62H246",HOT2,5)+cross(272,60,.7)+r(130,100,164,56,"#fff",8)+txt(196,138,"2+2=4",26)+tick(272,128,.8),
especially:room(WALL,WOOD)+apple(66,128,.95,STONE)+apple(254,128,.95,STONE)+apple(160,114,1.45,HOT)+shine(108,58,1)+shine(216,58,1)+shine(160,42,.8),
bother:room(PEACH,WOOD)+person(150,140,{b:LEAF,s:1.6,half:1,mad:1})+at(236,60,1,p("M-4-4Q-22-22-14-30 2-24 0-6zM4-4Q22-22 14-30-2-24 0-6z","#dcebea")+`<ellipse cx="0" cy="2" rx="9" ry="7" fill="${INK}"/>`)+line("M226 66Q206 84 226 98T206 118",INK,3,'stroke-dasharray="3 8"')+at(74,70,.8,p("M-4-4Q-22-22-14-30 2-24 0-6zM4-4Q22-22 14-30-2-24 0-6z","#dcebea")+`<ellipse cx="0" cy="2" rx="9" ry="7" fill="${INK}"/>`),
annoy:room(SKY,WOOD)+person(94,126,{b:HOT,s:1.2,mad:1,l:"M-17 8-32-12-17-27",r:"M17 8 32-12 17-27"})+at(236,144,1.15,p("M-34-14V20Q0 34 34 20V-14z",HOT2)+`<ellipse cx="0" cy="-14" rx="34" ry="11" fill="#fff" ${S}/>`+line("M-34 2 -12 24 10 4 34 22",GOLD,3)+line("M-40-52-12-18M42-52 14-18",WOOD2,6))+notes(186,54,1)+notes(276,48,1.1)+notes(222,40,.8),
impress:room(WALL,WOOD)+person(104,130,{b:LEAF,s:1.2,l:"M-17 8-34 0-34-18",r:"M17 8 34 0 34-18"})+c(66,70,9,HOT)+c(104,40,9,GOLD)+c(142,70,9,HOT2)+line("M70 56Q80 36 94 36M114 36Q128 38 138 56",STONE,3,'stroke-dasharray="4 6"')+person(222,134,{b:HOT,s:1,mouth:"o",l:"M-17 8-28-6-12-14",r:"M17 8 28-6 12-14"})+person(278,138,{b:GOLD,s:.95,mouth:"o",k:SKIN2,long:1}),
"inspire":night("#2d444d")+person(94,110,{b:HOT,s:1.4,r:"M17 8 34-10 42-34",l:"M-17 8-34 12-30 28"})+shine(166,46,2.3)+kid(238,166,{b:LEAF,s:1.05,k:SKIN2,r:"M15 8 28-8 32-26",l:"M-15 8-28 12-26 26"})+shine(284,122,1.2)+line("M184 62Q214 74 226 104",GOLD,4,`stroke-dasharray="3 10"`),
appreciate:room(PEACH,WOOD)+person(116,124,{b:LEAF,s:1.35,l:"M-17 8-24 26 0 14",r:"M17 8 24 26 2 18"})+heart(216,70,1.1)+shine(262,40,.8),
deserve:room(SKY,WOOD)+person(160,140,{b:NIGHT,s:1.5,half:1})+at(160,168,1.15,line("M-12-34 0-4 12-34",HOT,7)+c(0,8,15,GOLD)+txt(0,15,"1",18))+shine(84,60,1)+shine(236,54,1.1),
quality:room(WALL,WOOD)+badge(160,90,1.35,tick(0,0,.95))+shine(84,56,.9)+shine(240,60,1),
honestly:room(PEACH,WOOD)+person(116,126,{b:HOT,s:1.3,l:"M-17 8-30 24-34 32",r:"M17 8 26 24 2 14"})+bubble(172,26,110,70,"#fff",-1)+heart(227,62,.8),
meaning:room(SKY,WOOD)+at(150,108,1.25,p("M0-40Q-34-58-74-44V46Q-34 34 0 50 34 34 74 46V-44Q34-58 0-40z","#fff")+line("M0-40V50",INK,3)+txt(-37,8,"home",22)+line("M-60 22H-16",STONE,4))+at(196,106,.42,house(-60,-52,{s:1})),
comfort:room(WALL,WOOD)+at(160,118,1.35,p("M-44-50Q-44-66-28-66H28Q44-66 44-50V20H-44z",HOT)+r(-62,-20,24,60,HOT2,10)+r(38,-20,24,60,HOT2,10)+r(-38,8,76,28,"#f0906f",8)+r(-22,-32,44,38,GOLD,9)+line("M-48 42V52M48 42V52",INK,7))+at(262,146,.7,cup(0,0,1)),
exactly:room(PEACH,WOOD)+at(160,96,1.35,r(-90,14,180,36,GOLD,3)+[-78,-52,-26,0,26,52,78].map(x=>line(`M${x} 14V${x%52===0?32:26}`,INK,3)).join("")+r(-26,-30,52,38,LEAF,3)+line("M-26 14V-40M26 14V-40",HOT2,3,'stroke-dasharray="5 5"'))+tick(258,56,.9),
s30:room("#e4ece6","#c9d2cd")+r(210,26,84,84,NIGHT,3)+[[232,48],[268,60],[250,88]].map(([x,y])=>c(x,y,2.4,"#fff","")).join("")+line("M252 26V110M210 68H294",INK,3)+r(28,150,150,34,"#fff",8)+r(22,96,14,110,STONE,4)+r(170,140,10,66,STONE,4)+person(76,130,{b:"#9fb8c6",s:1.1,half:1,h:"#e4e4da"})+r(48,150,130,34,LEAF,8)+line("M178 174V206",INK,5)+person(224,146,{b:"#5b86ad",s:1.1,long:1,h:"#dcdcd2",l:"M-17 8-34 2-44 8"})+person(282,150,{b:HOT,s:1,k:SKIN2,h:"#c9c9c0"})
});
})(typeof window!=="undefined"?window:globalThis);
