/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 19. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,clock,flat,g,ground,line,p,person,r,room,sky,tree}=A.kit;
const NIGHT="#35505a",PEACH="#ffd9c9",GREY="#8b9a99";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const talk=(x,y,w,h,d=1,f="#fff")=>r(x,y,w,h,f,12)+p(`M${d>0?x+18:x+w-18} ${y+h-2}L${d>0?x+8:x+w-8} ${y+h+20} ${d>0?x+42:x+w-42} ${y+h-2}`,f)+flat(`M${d>0?x+20:x+w-44} ${y+h-6}h24v6h-24z`,f);
const house=(x,y,w,h,f)=>r(x,y,w,h,f,2)+[0,1].map(i=>r(x+w*.16+i*w*.4,y+h*.18,w*.26,h*.24,GLASS,2)).join("")+r(x+w*.37,y+h*.62,w*.26,h*.38,WOOD2,2);
const street=(y=170)=>sky()+flat(`M0 ${y}H320V240H0z`,GREY)+line(`M0 ${y}H320`,INK,3);
const desk=(x,y,w,f=WOOD2)=>r(x,y,w,64,f,4)+r(x-6,y-8,w+12,12,GOLD,3);
const pin=(x,y,k,f=HOT)=>g(`translate(${x} ${y}) scale(${k})`,p("M0 34C-10 14-26 4-26-12A26 26 0 0 1 26-12C26 4 10 14 0 34z",f)+c(0,-12,10,"#fff"));
const train=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,p("M-100-50H60Q96-50 104 10V34H-100z",HOT)+[-84,-44,-4].map(a=>r(a,-34,30,28,GLASS,4)).join("")+p("M44-34H62Q78-34 84-4H44z",GLASS)+line("M-100 14H102",GOLD,7)+[-70,-30,40,76].map(a=>c(a,38,10,INK)).join(""));
const manicon=(x,y,k,skirt)=>g(`translate(${x} ${y}) scale(${k})`,`<circle cx="0" cy="-34" r="11" fill="#fff"/>`+flat(skirt?"M-10-20H10L24 18H10V44H2V18H-2V44H-10V18H-24z":"M-16-20H16V16H9V44H2V16H-2V44H-9V16H-16z","#fff"));
A.add({
wonder:room(SKY,WOOD)+person(118,128,{b:HOT,s:1.3,long:1,r:"M17 8 30 4 14-16",l:"M-17 8-22 26 6 24"})+c(170,76,7,"#fff")+c(188,58,10,"#fff")+p("M200 60Q190 26 222 26 238 8 260 22 290 18 288 46 298 68 270 72 240 84 222 72 204 76 200 60z","#fff")+say(245,60,"?",36,HOT2),
directions:sky()+ground(188)+line("M160 34V196",WOOD2,10)+p("M170 44H252L272 62 252 80H170z",HOT)+p("M150 88H70L50 106 70 124H150z",GOLD)+p("M170 130H236L254 146 236 162H170z",LEAF),
address:room(WALL,WOOD)+r(54,46,212,132,"#fff",5)+r(206,58,46,46,GOLD,2)+p("M212 98 226 74 240 98z",LEAF)+line("M78 112H190",INK,6)+line("M78 134H222M78 154H170",STONE,6)+say(108,92,"24",36,HOT2),
block:flat("M0 0H320V240H0z",GREY)+[[24,26],[176,26],[24,136],[176,136]].map(([x,y],i)=>r(x,y,120,82,i===1?HOT:LEAF,6)+r(x+10,y+10,44,28,WALL,2)+r(x+64,y+10,44,28,WALL,2)+r(x+10,y+46,44,26,WALL,2)+r(x+64,y+46,44,26,WALL,2)).join("")+line("M10 122H310M160 10V230","#fff",3,'stroke-dasharray="12 10"')+line("M176 20H296",HOT2,7),
downtown:street(186)+r(26,96,52,90,HOT,2)+r(84,46,60,140,WALL,2)+r(150,20,52,166,LEAF,2)+r(208,66,48,120,GOLD,2)+r(260,104,44,82,PEACH,2)+[[36,110],[56,110],[36,134],[56,134],[96,62],[120,62],[96,88],[120,88],[96,114],[120,114],[96,140],[120,140],[160,38],[180,38],[160,64],[180,64],[160,90],[180,90],[160,116],[180,116],[218,82],[236,82],[218,108],[236,108],[218,134],[236,134],[270,118],[286,118]].map(([x,y])=>r(x,y,11,14,GLASS,1)).join(""),
square:sky()+flat("M0 140H320V240H0z",STONE)+line("M0 140H320",INK,3)+house(18,74,64,66,HOT)+house(238,66,64,74,GOLD)+tree(108,150,.62)+tree(214,150,.62)+`<ellipse cx="160" cy="186" rx="60" ry="18" fill="${GLASS}" ${S}/>`+r(152,130,16,50,"#fff",3)+line("M160 126Q130 104 126 150M160 126Q190 104 194 150",GLASS,6),
crosswalk:sky()+flat("M0 96H320V240H0z",GREY)+line("M0 96H320",INK,3)+[40,88,136,184,232].map(x=>p(`M${x+14} 128H${x+38}L${x+34} 232H${x-4}z`,"#fff",'stroke="none"')).join("")+person(160,126,{b:HOT,s:1.15,l:"M-17 8-28 20-34 28",r:"M17 8 28 18 34 26"}),
sidewalk:sky()+house(30,54,86,86,HOT)+house(140,40,76,100,GOLD)+tree(262,146,.8)+flat("M0 140H320V196H0z","#dfe0d6")+line("M0 140H320M0 196H320M60 140 40 196M130 140 118 196M200 140 206 196M270 140 288 196",INK,3)+flat("M0 198H320V240H0z",GREY)+arrow("M96 118V148",96,160,90,HOT2),
subway:flat("M0 0H320V240H0z",STONE)+p("M0 0H320V26Q160-4 0 26z",INK)+r(112,30,96,36,INK,4)+say(160,57,"METRO",22,"#fff")+train(158,142,1.24)+flat("M0 198H320V240H0z",GOLD)+line("M0 198H320",INK,3),
platform:flat("M0 0H320V240H0z",SKY)+flat("M0 180H320V240H0z",STONE)+line("M0 180H320",INK,3)+line("M0 192H320",GOLD,7)+line("M210 60V180",INK,8)+r(150,24,120,64,HOT,8)+say(210,70,"3",46,"#fff")+person(66,134,{b:LEAF,s:1.05})+r(94,156,24,28,GOLD,4)+person(142,138,{b:HOT,s:.95,long:1}),
schedule:room(WALL,WOOD)+r(62,24,196,150,INK,6)+[["08:10",54],["09:30",86],["11:45",118],["14:20",150]].map(([t,y],i)=>say(112,y,t,22,i===1?GOLD:"#fff")+line(`M160 ${y-8}H236`,i===1?GOLD:STONE,6)).join(""),
fare:room(SKY,WOOD)+g("translate(110 104) rotate(-10)",p("M-62-34H62V-12A12 12 0 0 0 62 12V34H-62V12A12 12 0 0 0-62-12z",GOLD)+r(-30,-20,58,26,HOT,8)+r(-24,-14,18,12,GLASS,2)+r(0,-14,18,12,GLASS,2)+c(-16,10,7,INK)+c(14,10,7,INK))+c(224,126,30,GOLD)+say(224,138,"$",32)+c(252,164,24,GOLD)+say(252,174,"$",26),
entrance:sky()+ground(188)+r(80,36,160,152,WALL,2)+r(120,74,80,114,INK,3)+p("M120 74 86 90V196L120 188z",HOT)+r(110,44,100,24,LEAF,3)+say(160,63,"IN",19,"#fff")+arrow("M160 222V168",160,154,-90,HOT2),
exit:room(WALL,WOOD)+r(96,24,128,42,LEAF,5)+arrow("M134 45H176",190,45,0,"#fff")+r(118,78,84,110,INK,3)+flat("M124 84H196V188H124z",SKY)+person(160,144,{b:HOT,s:.95,l:"M-17 8-30-2-40 6",r:"M17 8 30 18 40 10"})+arrow("M222 132H258",272,132,0,HOT2),
restroom:room(SKY,WOOD)+r(60,34,88,142,LEAF,5)+r(172,34,88,142,HOT,5)+manicon(104,108,1.05)+manicon(216,108,1.05,1)+c(138,112,4,GOLD)+c(182,112,4,GOLD),
elevator:room(WALL,WOOD)+r(86,24,128,164,STONE,4)+r(98,40,52,148,GLASS,1)+r(150,40,52,148,GLASS,1)+r(228,82,34,64,"#fff",5)+p("M245 90 255 106H235z",HOT2)+p("M245 138 255 122H235z",INK)+arrow("M124 150V96",124,82,-90,HOT2)+arrow("M176 82V136",176,150,90,INK),
lobby:room(PEACH,WOOD)+desk(170,118,112)+person(226,96,{b:LEAF,s:.95,half:1,long:1})+r(182,96,18,14,GOLD,2)+r(26,130,104,42,HOT,10)+r(20,116,20,58,HOT,8)+r(116,116,20,58,HOT,8)+line("M160 0V22",INK,4)+p("M126 48Q130 20 160 20T194 48z",GOLD)+r(40,40,60,44,GLASS,2),
receptionist:room(WALL,WOOD)+[0,1,2,3].map(i=>line(`M${206+i*24} 44V56`,INK,4)+c(206+i*24,64,7,GOLD)).join("")+person(146,104,{b:HOT,long:1,s:1.35,half:1,r:"M17 8 34-2 38-18"})+desk(58,140,196)+p("M202 130Q202 114 218 114T234 130z",GOLD)+c(218,111,4,INK),
reservation:room(SKY,WOOD)+r(56,122,120,12,WOOD2,2)+line("M116 134V190",INK,9)+p("M88 122 98 92H134L144 122z","#fff")+say(116,117,"24",18,HOT2)+r(196,44,82,92,"#fff",5)+r(196,44,82,22,HOT,5)+[0,1,2].map(j=>[0,1,2].map(i=>r(206+i*23,74+j*19,15,13,i===1&&j===1?GOLD:STONE,2)).join("")).join("")+line("M224 98 234 108 252 84",HOT2,6),
tourist:sky()+ground(188)+person(150,120,{b:GOLD,s:1.35,cap:HOT,l:"M-17 8-34 14-18 26",r:"M17 8 34 14 18 26"})+r(126,142,52,32,"#fff",2)+line("M143 142V174M160 142V174",STONE,3)+line("M132 150 140 160 154 152 168 166",HOT2,4)+p("M218 188 236 92 254 188z",STONE)+line("M226 146H246M231 120H241",INK,4),
guide:sky()+ground(188)+person(96,116,{b:HOT,s:1.25,long:1,r:"M17 8 28-14 26-40"})+line("M128 66V24",WOOD2,6)+p("M128 24 166 36 128 48z",HOT)+[[196,GOLD,SKIN],[236,LEAF,SKIN2],[276,NIGHT,SKIN]].map(([x,b,k],i)=>person(x,138,{b,k,s:.85,long:i===1,cap:i===0?LEAF:0})).join(""),
information:room(WALL,WOOD)+c(160,92,62,LEAF)+c(160,62,9,"#fff","")+r(151,80,18,50,"#fff",3),
cost:room(SKY,WOOD)+p("M64 92 108 48H258V136H108z",GOLD)+c(100,92,9,"#fff")+say(186,110,"$ 20",42)+line("M91 92Q50 110 44 160",INK,4),
nearby:sky()+flat("M0 178H320V240H0z",LEAF)+line("M0 178H320",INK,3)+person(84,128,{b:HOT,s:1.1,r:"M17 8 34 2 46-4"})+house(200,98,84,80,GOLD)+line("M112 204Q150 222 222 200",HOT2,6,'stroke-dasharray="8 8"')+pin(242,64,.8),
straight:sky()+flat("M0 100H320V240H0z",LEAF)+p("M130 100H190L262 240H58z",GREY)+line("M160 112V130M160 144V166",'#fff',5)+line("M0 100H320",INK,3)+arrow("M160 214V88",160,72,-90,HOT2),
pianoman:flat("M0 0H320V240H0z",NIGHT)+flat("M0 180H320V240H0z",WOOD2)+line("M0 180H320",INK,3)+p("M0 0H70Q60 90 24 176H0z",HOT)+p("M320 0H250Q260 90 296 176H320z",HOT)+p("M170 40 100 180H250z","#4a666f",'stroke="none"')+r(186,96,82,84,WOOD,4)+r(194,104,66,24,WOOD2,2)+r(160,134,34,12,"#fff",1)+line("M168 134V146M176 134V146M184 134V146",INK,3)+line("M164 146V180",INK,5)+r(118,172,42,10,WOOD,3)+line("M124 182V204M154 182V204",INK,6)+person(138,134,{b:"#fff",h:"#dcdcd2",s:1.15,r:"M17 8 26 12 34 6"})+person(66,136,{b:LEAF,h:"#dcdcd2",long:1,s:1.05,r:"M17 8 28-6 22-20"})+say(206,60,"♪",34,GOLD)+say(232,86,"♫",30,GOLD)
});
})(typeof window!=="undefined"?window:globalThis);
