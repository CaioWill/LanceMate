/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 44. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,NIGHT,PEACH,arrow,at,bubble,bulb,c,cloud,cross,cup,desk,door,face,flat,g,ground,heart,house,line,p,paper,person,r,room,say,shine,sky,sun,tick,tree,txt}=A.kit;
const box=(x,y,f,q)=>at(x,y,1,r(-44,-44,88,88,f,10)+q);
const loaf=(x,y,k,f="#d79a55")=>at(x,y,k,p("M-46 16Q-54-22 0-24 54-22 46 16 40 24 0 24-40 24-46 16z",f)+line("M-22-12-12 6M-2-16 8 4M18-14 28 4",WOOD2,5));
const glass=(x,y,k,h)=>at(x,y,k,p("M-34-50H34L26 50H-26z","#fff")+p(`M${(-34+h*.08).toFixed(1)} ${h-50}H${(34-h*.08).toFixed(1)}L26 50H-26z`,"#6db1dd"));
const fist=(x,y,k)=>at(x,y,k,p("M-18-14Q-18-24-8-24H12Q20-24 20-14V8Q20 18 10 18H-10Q-18 18-18 8z",SKIN)+line("M-6-22V-6M4-22V-6M13-20V-6",INK,2.5));
A.add({
"former":room(PEACH,WOOD)+box(100,106,HOT,txt(0,16,"1",48,"#fff"))+at(222,106,1,`<g opacity=".4">${r(-44,-44,88,88,STONE,10)+txt(0,16,"2",48)}</g>`)+arrow("M100 24V44",100,56,90,HOT2),
"latter":room(SKY,WOOD)+at(100,106,1,`<g opacity=".4">${r(-44,-44,88,88,STONE,10)+txt(0,16,"1",48)}</g>`)+box(222,106,LEAF,txt(0,16,"2",48,"#fff"))+arrow("M222 24V44",222,56,90,HOT2),
"similar":room(WALL,WOOD)+at(96,140,1.35,tree(0,0,.9))+at(224,142,1.25,tree(0,0,.8))+txt(160,112,"≈",60,HOT2),
"identical":room(PEACH,WOOD)+person(104,124,{b:HOT,s:1.3})+person(216,124,{b:HOT,s:1.3})+txt(160,100,"=",54,HOT2),
"resemble":room(SKY,WOOD)+person(112,112,{b:LEAF,s:1.45,long:1,r:"M17 8 26 22 30 34"})+person(208,142,{b:LEAF,s:.95,long:1})+`<path d="M130 40Q176 24 202 92" fill="none" stroke="${HOT2}" stroke-width="5" stroke-dasharray="9 9" stroke-linecap="round"/>`,
"inherit":room(WALL,WOOD)+person(74,122,{b:STONE,s:1.25,h:"#c9ccc6",r:"M17 8 34 4 46-4"})+person(248,130,{b:HOT,s:1.15,l:"M-17 8-34 2-44-8"})+at(158,72,.58,house(0,0,.8))+arrow("M132 148H176",190,148,0,HOT2),
"trait":room(PEACH,WOOD)+at(76,104,.95,face(0,0,1,{h:"#c8602f"}))+at(166,112,.75,face(0,0,1,{h:"#c8602f",long:1}))+at(240,120,.58,face(0,0,1,{h:"#c8602f"}))+arrow("M112 40Q140 26 156 40",160,46,60,HOT2)+arrow("M182 52Q206 42 226 60",232,68,60,HOT2),
"personality":room(SKY,WOOD)+at(160,106,1.5,p("M-34 60V30Q-50 8-44-16-36-54 6-54 48-50 48-8L56 10 46 14V32Q42 40 24 36V60z",SKIN))+[[134,74,HOT],[166,62,GOLD],[194,80,LEAF],[146,104,"#6db1dd"],[178,108,HOT2]].map(([x,y,f],i)=>i%2?c(x,y,13,f):r(x-12,y-12,24,24,f,5)).join(""),
"ambition":sky()+p("M60 240 200 56 300 240z",STONE)+p("M174 90 200 56 218 90 206 84 196 98 186 84z","#fff")+line("M200 56V20",INK,5)+p("M200 20H232L222 32 232 42H200z",HOT2)+person(96,140,{b:HOT,s:.95,r:"M17 8 30-10 36-30"})+arrow("M130 128 160 88",168,78,-52,GOLD),
"optimistic":room(PEACH,WOOD)+glass(110,118,1.1,50)+person(222,128,{b:HOT,s:1.2,l:"M-17 8-36-6-38-26",r:"M17 8 36-6 38-26"})+sun(262,44,18)+at(110,38,1,tick(0,0,1)),
"pessimistic":room("#c6d0d2",WOOD)+glass(110,118,1.1,50)+person(222,128,{b:NIGHT,s:1.2,sad:1})+cloud(224,40,"#7f8e94",.8)+arrow("M110 24V38",110,50,90,HOT2),
"cautious":flat("M0 0H320V240H0z","#bfe3ee")+flat("M0 170H320V240H0z","#e8f4f7")+line("M0 170H320M186 178 206 196 196 214 224 230M206 196 236 190",INK,4)+person(112,126,{b:LEAF,s:1.2,mouth:0,l:"M-17 8-38 0-50 4",r:"M17 8 38 0 50 6"})+line("M172 134 186 192",WOOD2,6)+p("M250 96 278 144H222z",GOLD)+txt(250,138,"!",30),
"impulsive":sky()+flat("M0 150H130V240H0z",LEAF)+line("M0 150H130V240",INK,4)+flat("M130 206H320V240H130z","#6db1dd")+line("M130 206Q150 198 170 206T210 206 250 206 290 206 320 206",INK,4)+g("rotate(16 196 92)",person(196,92,{b:HOT,s:1.15,mouth:"o",l:"M-17 8-36-10-44-26",r:"M17 8 36-10 44-26"}))+line("M96 84 130 72M90 106 122 100M98 128 124 126",HOT2,5),
"outgoing":room(PEACH,WOOD)+person(160,116,{b:HOT,s:1.35,l:"M-17 8-38-4-46-22",r:"M17 8 38-4 46-22"})+person(62,136,{b:LEAF,s:.95,k:SKIN2,r:"M17 8 32-2 38-14"})+person(258,136,{b:NIGHT,s:.95,long:1,l:"M-17 8-32-2-38-14"})+say(20,18,72,38,"hi!",1)+say(230,18,72,38,"hey!",-1),
"reserved":room(WALL,WOOD)+person(76,122,{b:NIGHT,s:1.25,mouth:0,l:"M-17 8-24 26 6 26",r:"M17 8 24 26-6 22"})+[[204,HOT,SKIN2],[250,LEAF,SKIN],[290,GOLD,SKIN]].map(([x,f,k])=>person(x,136,{b:f,k,s:.85})).join("")+line("M140 60V178",STONE,5,'stroke-dasharray="10 9"'),
"sibling":room(SKY,WOOD)+person(84,122,{b:HOT,s:1.3,h:"#c8602f"})+person(164,130,{b:LEAF,s:1.12,long:1,h:"#c8602f"})+person(236,146,{b:GOLD,s:.85,h:"#c8602f"}),
"rival":room(PEACH,WOOD)+person(84,124,{b:HOT,s:1.3,mouth:0,r:"M17 8 34 0 46-10"})+person(236,124,{b:NIGHT,s:1.3,mouth:0,k:SKIN2,l:"M-17 8-34 0-46-10"})+p("M168 40 144 92H162L148 136 184 80H164L180 40z",GOLD),
"envy":room(WALL,WOOD)+person(92,126,{b:"#7d9b4e",s:1.25,sad:1,k:"#b9cf8b",l:"M-17 8-24 26 6 26",r:"M17 8 24 26-6 22"})+person(224,122,{b:HOT,s:1.2,r:"M17 8 32-8 34-28"})+at(268,66,.9,p("M-18-20H18V-4Q18 14 0 14T-18-4z",GOLD)+line("M0 14V26M-12 28H12",INK,5)),
"bond":room(PEACH,WOOD)+person(92,126,{b:HOT,s:1.25,r:"M17 8 36 8 52 8"})+person(228,126,{b:LEAF,s:1.25,k:SKIN2,l:"M-17 8-36 8-52 8"})+heart(160,62,1)+[142,160,178].map(x=>`<ellipse cx="${x}" cy="136" rx="13" ry="8" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="${x}" cy="136" rx="13" ry="8" fill="none" stroke="${GOLD}" stroke-width="4"/>`).join(""),
"disagreement":room(SKY,WOOD)+person(78,132,{b:HOT,s:1.15,mouth:0,r:"M17 8 34 0 44-8"})+person(242,132,{b:LEAF,s:1.15,mouth:0,l:"M-17 8-34 0-44-8"})+bubble(86,28,62,46,"#fff",-1)+tick(117,51,.9)+bubble(174,28,62,46,"#fff",1)+at(205,51,1,line("M-13-11 13 11M13-11-13 11",HOT2,8)),
"preference":room(WALL,WOOD)+at(64,126,1.15,cup(0,0,1,"#fff")+line("M-8-32Q-14-42-6-50M8-32Q2-42 10-50",STONE,4))+at(156,122,1,p("M-26-34H26L20 34H-20z",GLASS)+p("M-23-12H23L20 34H-20z","#f0a14a"))+person(256,126,{b:HOT,s:1.2,l:"M-17 8-34 0-48 0"})+heart(156,54,.7),
"swap":room(PEACH,WOOD)+person(66,126,{b:HOT,s:1.2,r:"M17 8 32 8 42 4"})+person(254,126,{b:LEAF,s:1.2,k:SKIN2,l:"M-17 8-32 8-42 4"})+r(114,104,32,32,GOLD,4)+c(190,120,17,"#6db1dd")+arrow("M120 76Q160 44 192 70",200,78,48,HOT2)+arrow("M200 158Q160 186 128 160",120,152,-132,HOT2),
"coincidence":room(SKY,WOOD)+[[92,1],[228,-1]].map(([x,d])=>person(x,132,{b:d>0?HOT:LEAF,k:d>0?SKIN:SKIN2,s:1.25,mouth:"o"})+at(x,64,1,p("M-46 8Q-40-34 0-34T46 8z",GOLD)+p("M-16 8Q-12-34 0-34T16 8z",HOT2))+line(`M${x+d*34} 72V146`,INK,5)).join("")+txt(160,96,"!",56,HOT2),
"instinct":room(PEACH,WOOD)+person(160,106,{b:LEAF,s:1.6,half:1,mouth:0,l:"M-17 8-28 22-8 24"})+c(160,132,15,GOLD)+c(160,132,6,HOT2)+line("M116 132H98M204 132H222M126 104 112 94M194 104 208 94",GOLD,6)+arrow("M250 118V60",250,48,-90,HOT2),
"alternative":sky()+ground(140)+p("M134 240 146 176 60 140H98L160 164 222 140H260L176 176 188 240z","#d8c79a")+line("M160 146V62",INK,6)+p("M160 66H224L238 79 224 92H160z",LEAF)+p("M160 98H96L82 111 96 124H160z","#fff")+txt(192,87,"B",22,"#fff")+txt(130,119,"A",22)+at(130,111,1,line("M-22-14 22 14",HOT2,6)),
s44:sky()+flat("M0 186H320V240H0z","#8d9890")+line("M0 186H320",INK,4)+r(20,40,280,146,"#e9dcc0",3)+r(34,50,252,28,HOT,3)+txt(160,71,"BOONE",22,"#fff")+r(98,90,124,60,GLASS,3)+loaf(130,134,.5)+loaf(190,134,.5)+[[62,0],[258,0]].map(([x])=>r(x-20,92,40,94,WOOD2,3)+c(x+12,142,3.5,GOLD)).join("")+person(132,150,{b:"#fff",s:.95,h:"#c9ccc6"})+person(188,150,{b:"#fff",s:.95,h:"#c9ccc6"})
});
})(typeof window!=="undefined"?window:globalThis);
