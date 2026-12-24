/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 37. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,NIGHT,PEACH,PALE,arrow,at,bag,bars,bubble,bulb,burst,c,car,clock,cross,cup,desk,face,flat,g,ground,laptop,lens,line,p,paper,person,phone,r,room,say,scale,shine,sky,street,tick,tri,txt}=A.kit;
const flask=(x,y,k,f=HOT,s="")=>at(x,y,k,p("M-10-50V-18L-36 34Q-40 46-28 46H28Q40 46 36 34L10-18V-50z","#eef4f3")+p("M-26 14-36 34Q-40 46-28 46H28Q40 46 36 34L26 14z",f)+line("M-15-50H15",INK,6)+s);
const brain=(x,y,k,f="#f0a99a")=>at(x,y,k,p("M-4-40Q-22-52-36-38-56-36-54-16-68-2-54 14-54 34-34 34-22 46-4 38z",f)+p("M4-40Q22-52 36-38 56-36 54-16 68-2 54 14 54 34 34 34 22 46 4 38z",f)+line("M-40-18Q-26-26-20-12M-44 10Q-30 2-22 14M-20-34Q-12-28-14-18M40-18Q26-26 20-12M44 10Q30 2 22 14M20-34Q12-28 14-18",HOT2,4));
const domino=(x,y,a)=>at(x,y,1,r(-9,-30,18,60,"#fff",3)+line("M-9 0H9",INK,3)+c(0,-15,3.4,INK,"")+c(0,15,3.4,INK,""),a);
A.add({
research:room(SKY,WOOD)+desk(160)+person(84,112,{b:"#fff",s:1.2,half:1,r:"M17 8 34 24 46 30"})+at(170,122,1.2,line("M-12 30H24M6 30V16Q28 6 16-20",INK,7)+line("M12-36-8 4",INK,17)+line("M12-36-8 4",STONE,10)+line("M-16 14H8",INK,5))+paper(254,122,.75,4)+line("M224 158H288",INK,0),
survey:room(WALL,WOOD)+at(166,112,1.55,r(-46,-56,92,112,WOOD2,6)+r(-38,-46,76,96,"#fff",2)+r(-18,-64,36,16,STONE,4)+[0,1,2].map(i=>r(-30,-34+i*28,16,16,"#fff",2)+line(`M-6 ${-26+i*28}H28`,STONE,6)+(i!==1?tick(-22,-28+i*28,.55):"")).join("")),
data:room("#dfe7ea",WOOD)+laptop(160,112,1.7,bars(-36,14,[14,26,18,38],[HOT,GOLD,LEAF,HOT],11)+line("M-38 16H40",INK,3)),
average:room(WALL,WOOD)+bars(52,176,[60,118,84,132,48],[LEAF,GOLD,HOT,LEAF,GOLD],34)+line("M34 90H290",HOT2,6,'stroke-dasharray="12 10"'),
theory:room("#3f5f52",WOOD)+r(34,18,252,136,"#2f4a40",4)+line("M58 46H128M58 68H112M196 108H262M210 126H250","#dfe9dd",5)+c(204,64,20,"none",'stroke="#dfe9dd" stroke-width="4"')+line("M184 64H224M204 44V84","#dfe9dd",4)+person(150,134,{b:HOT,s:1.15,l:"M-17 8-34-14-46-26",r:"M17 8 26 34"})+bulb(268,44,.6),
experiment:room(SKY,WOOD)+desk(164)+flask(112,112,1.15,LEAF)+flask(214,118,1,HOT)+[[108,40,9],[124,24,6],[98,20,5],[214,50,8],[226,34,5]].map(([x,y,q])=>c(x,y,q,"#fff")).join(""),
sample:room(WALL,WOOD)+[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i=>c(48+i%5*32,46+(i/5|0)*42,12,[HOT,LEAF,GOLD][(i*7+(i/5|0))%3])).join("")+arrow("M196 90H226",232,90,0)+at(272,92,1,r(-24,-40,48,80,"#eef4f3",10)+c(-6,-14,11,HOT)+c(8,8,11,LEAF)+c(-6,24,10,GOLD)+r(-26,-48,52,14,INK,4,"")),
trend:room(SKY,WOOD)+line("M48 32V170H284",INK,6)+line("M62 150 104 128 140 136 184 92 220 98 262 48",HOT,9)+g("translate(268 42) rotate(-52)",flat("M-10-14 18 0-10 14z",HOT))+[[104,128],[140,136],[184,92],[220,98]].map(([x,y])=>c(x,y,7,"#fff")).join(""),
quote:room(PEACH,WOOD)+person(84,122,{b:HOT,s:1.25,r:"M17 8 34 22 30 30"})+at(104,150,1,r(-24,-18,48,36,LEAF,3)+line("M0-18V18",INK,3))+bubble(134,20,160,92,"#fff",-1)+txt(160,72,"“",60,HOT2)+txt(270,122,"”",60,HOT2)+line("M178 52H262M178 70H262M178 88H232",STONE,6),
assume:room(WALL,WOOD)+person(80,126,{b:LEAF,s:1.2,r:"M17 8 26-4 10-14"})+c(126,84,6,"#fff")+c(142,68,9,"#fff")+p("M168 84Q140 82 146 58T176 36Q186 10 220 18T264 32Q296 34 292 62T258 86z","#fff")+r(192,40,40,34,HOT,3)+r(188,32,48,13,GOLD,3)+line("M212 32V74",INK,4)+txt(262,68,"?",36,HOT2),
indicate:room(SKY,WOOD)+line("M28 128H176",INK,46)+line("M28 128H176","#4b5f63",38)+c(184,128,22,SKIN)+line("M190 118H244",INK,17)+line("M190 118H244",SKIN,11)+c(284,118,16,HOT)+line("M262 84 268 96M284 78V92M306 84 300 96",GOLD,5),
cause:room(WALL,WOOD)+line("M30 80H70",HOT2,7)+g("translate(76 80)",flat("M-6-12 16 0-6 12z",HOT2))+domino(110,142,34)+domino(150,142,20)+domino(190,144,6)+domino(226,146,0)+domino(262,146,0),
effect:room(PEACH,WOOD)+at(84,122,1.15,cup(0,0,1,HOT)+line("M-10-34Q-16-44-8-52M8-34Q2-44 10-52",STONE,5))+arrow("M126 116H166",172,116,0)+face(236,114,1.05,{brow:"up",mouth:"o"})+c(220,107,10,"#fff")+c(252,107,10,"#fff")+c(220,107,4,INK,"")+c(252,107,4,INK,"")+line("M176 54 166 42M296 54 306 42",GOLD,6),
link:room(SKY,WOOD)+at(160,104,1.2,[[-62,HOT],[0,GOLD],[62,LEAF]].map(([x,f])=>`<rect x="${x-44}" y="-24" width="88" height="48" rx="24" fill="none" stroke="${INK}" stroke-width="20"/><rect x="${x-44}" y="-24" width="88" height="48" rx="24" fill="none" stroke="${f}" stroke-width="13"/>`).join("")),
factor:room(WALL,WOOD)+at(160,98,1.28,p("M0-60A60 60 0 0 1 60 0H0z",HOT)+p("M60 0A60 60 0 0 1-30 52L0 0z",GOLD)+p("M-30 52A60 60 0 0 1 0-60V0z",LEAF))+line("M254 40 226 62",HOT2,6),
statistic:room("#dfe7ea",WOOD)+r(50,24,220,136,"#fff",6)+txt(116,82,"73%",40,HOT2)+at(216,72,.62,p("M0-46A46 46 0 1 1-46 0H0z",HOT)+p("M-8-8V-54A46 46 0 0 0-54-8z",GOLD))+bars(76,150,[18,30,24,42],[LEAF],20)+line("M70 151H250",INK,4)+line("M196 126H248M196 140H232",STONE,5),
doubt:room(WALL,WOOD)+face(130,122,1.3,{brow:"mad",mouth:"flat"})+line("M150 98 172 92",INK,5)+txt(238,96,"?",84,HOT2)+txt(284,134,"?",44,GOLD),
accurate:room(SKY,WOOD)+[[70,"#fff"],[52,HOT],[34,"#fff"],[16,HOT2]].map(([q,f])=>c(160,104,q,f)).join("")+line("M164 100 266 36",INK,8)+line("M164 100 266 36",WOOD2,4)+p("M262 38 272 14 294 22 286 46z",GOLD),
reliable:street(168)+car(58,116,LEAF,1.45)+at(262,60,1.1,p("M0-36 30-24V2Q28 26 0 38-28 26-30 2V-24z",GOLD)+tick(0,2,.9)),
proof:room(PEACH,WOOD)+paper(132,108,1.7,5,{head:HOT})+at(196,150,1.1,line("M-10 12-18 44M10 12 18 44",HOT2,11)+c(0,0,25,GOLD)+tick(0,1,.85)),
conclude:room(WALL,WOOD)+[[52,HOT],[92,GOLD],[132,LEAF]].map(([y,f])=>r(34,y-22,62,30,f,4)+line(`M102 ${y-7}Q140 ${y-7} 164 86`,STONE,6)).join("")+arrow("M168 86H196",202,86,0)+bulb(252,82,1.35),
majority:room(SKY,WOOD)+[0,1,2,3,4,5,6].map(i=>person(40+i*40,i%2?92:80,{b:LEAF,k:i%3?SKIN:SKIN2,s:.72,half:1,r:"M17 8 24-22",l:"M-17 8-22 30",long:i%3===1})).join("")+[0,1,2,3].map(i=>person(60+i*48,156,{b:LEAF,k:i%2?SKIN:SKIN2,s:.8,half:1,r:"M17 8 24-22",long:i===2})).join("")+person(272,160,{b:HOT,s:.85,sad:1,half:1,l:"M-17 8-4 24 14 22",r:"M17 8 4 26-14 22"}),
misleading:sky()+flat("M0 178H320V240H0z",LEAF)+line("M160 226V44",WOOD2,11)+p("M170 48H262L282 66 262 84H170z","#fff")+txt(220,75,"MAR",22)+p("M150 98H58L38 116 58 134H150z","#fff")+txt(100,125,"MAR",22)+person(252,166,{b:HOT,s:.78,l:"M-17 8-28-4-10-24"})+txt(292,130,"?",36,HOT2),
consumer:room(WALL,WOOD)+person(94,120,{b:HOT,s:1.3,long:1,r:"M17 8 44 22"})+at(206,136,1.1,line("M-50-44H-34L-22 24H42",INK,6)+p("M-34-34H52L42 8H-26z",STONE)+c(-14,40,8,INK,"")+c(34,40,8,INK,"")+r(-22,-60,24,28,GOLD,2)+r(8,-54,28,22,LEAF,2)),
brain:room(PEACH,WOOD)+brain(160,108,1.65),
s37:room("#f3e3c8",WOOD)+r(24,20,84,62,"#bfe0e6",3)+line("M24 62H108",INK,3)+flat("M26 63H106V80H26z","#5aa3b8")+[[64,138,HOT,SKIN,0],[136,130,"#4b5f63",SKIN2,1],[206,130,LEAF,SKIN,0],[272,138,GOLD,SKIN2,1]].map(([x,y,f,k,l])=>person(x,y-14,{b:f,k,s:1,half:1,long:l,h:"#dcd8cc",l:"M-17 8-24 34",r:"M17 8 24 34"})).join("")+`<ellipse cx="168" cy="188" rx="146" ry="30" fill="${WOOD2}" ${S}/>`+cup(84,176,.45)+cup(152,170,.45,"#fff")+cup(236,176,.45,LEAF)+[[186,184,-14],[204,186,6]].map(([x,y,a])=>at(x,y,.5,r(-14,-20,28,40,"#fff",3)+txt(0,8,"♥",20,HOT2),a)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
