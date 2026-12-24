/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 15. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,clock,flat,g,ground,line,p,person,r,room,sky,tree}=A.kit;
const NIGHT="#35505a",PEACH="#ffd9c9",CREAM="#f7efe0";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
// balão de fala: canto de cima, tamanho e para que lado aponta
const talk=(x,y,w,h,d=1,f="#fff")=>r(x,y,w,h,f,12)+p(`M${d>0?x+18:x+w-18} ${y+h-2}L${d>0?x+8:x+w-8} ${y+h+20} ${d>0?x+42:x+w-42} ${y+h-2}`,f)+flat(`M${d>0?x+20:x+w-44} ${y+h-6}h24v6h-24z`,f);
const lines=(x,y,w,n=3,d=14,f=STONE)=>Array.from({length:n},(_,i)=>line(`M${x} ${y+i*d}H${x+(i===n-1?w*.6:w)}`,f,5)).join("");
const mic=(x,y,k,a=0)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-5,8,10,42,INK,4)+c(0,0,14,STONE)+line("M-10-4H10M-10 4H10",INK,2)+r(-9,12,18,9,HOT,2,`stroke="${INK}" stroke-width="3"`));
const sheet=(x,y,k,a,body)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-60,-76,120,152,"#fff",3)+body);
const head=(x,y,k,o={})=>g(`translate(${x} ${y}) scale(${k})`,person(0,0,{half:1,...o}));
const mark=(x,y,ok,k=1)=>g(`translate(${x} ${y}) scale(${k})`,c(0,0,22,ok?LEAF:HOT2)+line(ok?"M-10 0-3 8 11-8":"M-8-8 8 8M8-8-8 8","#fff",6));
A.add({
news:room(SKY,WOOD)+r(44,24,232,142,INK,8)+r(54,34,212,122,GLASS,3)+person(108,110,{b:HOT,half:1,s:.85})+r(158,50,96,52,"#fff",3)+flat("M162 98V84L182 66 200 82 214 70 250 98z",LEAF)+c(236,62,7,GOLD)+r(54,130,212,26,HOT2,0)+line("M70 143H196M210 143H250","#fff",6)+line("M130 166 118 188M190 166 202 188",INK,7),
article:room(WALL,WOOD)+sheet(160,112,1.2,-4,r(-48,-62,96,14,INK,0,"")+r(-48,-40,44,40,PEACH,0,`stroke="${INK}" stroke-width="3"`)+flat("M-46-2V-14L-32-28-20-14-6-2z",HOT)+lines(6,-36,42,4,12)+lines(-46,16,38,4,13)+lines(6,16,42,4,13)),
headline:room(SKY,WOOD)+g("translate(160 112) rotate(3)",r(-116,-80,232,164,"#fff",3)+r(-104,-66,208,44,HOT,2)+say(0,-34,"BIG NEWS!",32,"#fff")+lines(-102,2,92,5,15)+lines(10,2,92,5,15)),
magazine:room(WALL,WOOD)+g("translate(172 114) rotate(8)",r(-62,-82,124,166,HOT2,3)+r(-70,-86,124,166,GOLD,3)+say(-8,-52,"STYLE",30,INK)+g("translate(-8 8) scale(1.2)",person(0,0,{half:1,long:1,b:HOT}))+r(-70,56,124,24,HOT,0)+line("M-60 68H20","#fff",5)),
reporter:sky()+ground(194)+person(128,116,{b:HOT,s:1.4,k:SKIN2,long:1,l:"M-17 8-32 26-20 36",r:"M17 8 38 14 40-4"})+mic(186,94,1,18)+r(228,60,58,74,"#fff",3)+lines(238,76,38,4,13)+r(236,146,54,8,"none",0,'opacity="0"')+r(84,132,18,24,"#fff",2),
rumor:room(SKY,WOOD)+[[54,124,HOT],[126,124,LEAF],[198,124,HOT],[270,124,LEAF]].map(([x,y,b],i)=>person(x,y,{b,s:.95,k:i%2?SKIN2:SKIN,long:i%2})).join("")+[[64,14,36],[136,10,48],[208,4,62]].map(([x,y,w],i)=>r(x,y+16,w,w*.62,"#fff",8)+say(x+w/2,y+16+w*.45,"?",w*.42,HOT2)).join("")+line("M78 98 104 98M150 98 176 98M222 98 248 98",HOT2,5),
gossip:room(WALL,WOOD)+head(104,132,1.5,{b:HOT,long:1,r:"M17 8 26-4 20-18"})+head(214,132,1.5,{b:LEAF,k:SKIN2,l:"M-17 8-28 22-20 32"})+talk(126,16,80,46,1)+[146,166,186].map(x=>c(x,39,5,HOT2,"")).join(""),
opinion:room(SKY,WOOD)+person(76,122,{b:HOT,s:1.1,r:"M17 8 34-2 38-18"})+person(244,122,{b:LEAF,k:SKIN2,s:1.1,l:"M-17 8-34-2-38-18"})+talk(88,14,66,50,1,PEACH)+talk(168,14,66,50,-1,GLASS)+line("M108 38 118 48 136 28",HOT2,7)+line("M190 28 212 50M212 28 190 50",INK,7),
argue:room(PEACH,WOOD)+head(80,142,1.7,{b:HOT,sad:1,r:"M17 8 40-6 58-10"})+head(240,142,1.7,{b:LEAF,k:SKIN2,sad:1,l:"M-17 8-40-6-58-10"})+line("M150 24 138 52 158 52 144 82M176 24 170 50 186 48 176 78",HOT2,7)+line("M54 76 72 84M106 76 88 84M214 76 232 84M266 76 248 84",INK,5),
admit:room(SKY,WOOD)+person(116,116,{b:HOT,s:1.35,sad:1,l:"M-17 8-30 24-22 34",r:"M17 8 26 24 4 20"})+g("translate(232 160)",p("M-34 14-28-18-14-6 0-24 8-4 26-16 32 14z",GLASS)+line("M-44 24-30 20M40 22 28 18",INK,4))+talk(152,22,86,50,1)+say(195,57,"It’s me",20,HOT2),
deny:room(WALL,WOOD)+person(118,120,{b:HOT,s:1.4,l:"M-17 8-36 0-34-20",r:"M17 8 36 0 34-20"})+talk(180,24,96,58,1)+say(228,65,"No!",32,HOT2),
reply:room(SKY,WOOD)+r(74,16,172,180,INK,16)+r(84,30,152,146,"#fff",4)+r(94,42,92,42,GLASS,10)+lines(106,56,66,2,14,INK)+r(128,104,98,48,HOT,10)+lines(142,120,68,2,15,"#fff")+arrow("M104 146Q92 112 118 124",122,126,24,HOT2),
mention:room(WALL,WOOD)+person(80,122,{b:LEAF,s:1.2,k:SKIN2,r:"M17 8 34 0 36-16"})+talk(106,20,176,70,1)+lines(122,40,40,1)+r(170,30,66,22,HOT,6)+say(203,48,"ANA",18,"#fff")+line("M246 41H268M122 70H238",STONE,5),
explain:room(WALL,WOOD)+r(112,22,184,118,"#fff",4)+c(152,62,20,PEACH)+arrow("M176 62H206",214,62,0,HOT)+r(222,44,38,38,GLASS,3)+arrow("M241 88V104",241,112,90,HOT)+line("M206 126H276",STONE,6)+person(64,120,{b:HOT,s:1.25,long:1,r:"M17 8 36-4 48-22"})+line("M126 92 142 78",WOOD2,6),
advise:room(SKY,WOOD)+person(88,124,{b:LEAF,s:1.2,h:"#dcdcd2",r:"M17 8 36-2 42-18"})+person(248,134,{b:HOT,k:SKIN2,s:1.05,l:"M-17 8-26 4-14-6"})+talk(114,14,112,66,1)+arrow("M134 58Q150 32 176 34",186,34,0,LEAF)+line("M134 62H206",STONE,5)+c(204,34,10,GOLD),
convince:room(WALL,WOOD)+person(84,122,{b:HOT,s:1.2,l:"M-17 8-34-2-36-18",r:"M17 8 36 2 46-10"})+person(238,122,{b:LEAF,k:SKIN2,s:1.2,r:"M17 8 32 0 32-18"})+talk(108,14,92,48,1)+line("M124 32H184M124 46H166",STONE,5)+arrow("M146 122H182",194,122,0,HOT2)+mark(212,40,1,.9),
warn:sky()+ground(168)+flat("M20 240 96 168H224L300 240z",STONE)+line("M20 240 96 168M224 168 300 240",INK,3)+p("M206 30 272 146H140z",GOLD)+line("M206 66V106",INK,13)+c(206,127,8,INK,"")+person(70,124,{b:HOT,s:1.15,l:"M-17 8-34-4-32-24",r:"M17 8 38 2 52-6"}),
comment:room(SKY,WOOD)+r(46,22,228,88,"#fff",5)+flat("M50 106V84L96 48 132 82 160 60 206 106z",LEAF)+c(232,48,13,GOLD)+[[46,HOT,130,150],[46,LEAF,170,110]].map(([x,f,y,w])=>c(x+18,y+4,15,f)+r(x+42,y-12,w,32,"#fff",10)+line(`M${x+56} ${y+4}H${x+w+22}`,STONE,6)).join(""),
topic:room(WALL,WOOD)+talk(34,22,252,118,1)+c(160,80,32,HOT)+say(160,92,"?",36,"#fff")+[[84,54],[84,106],[236,54],[236,106]].map(([x,y])=>line(`M${x<160?x+16:x-16} ${y}L${x<160?132:188} ${y<80?68:94}`,INK,4)+c(x,y,16,PEACH)).join(""),
detail:room(SKY,WOOD)+tree(112,176,1.7)+c(196,86,58,"#fff")+g("translate(196 86)",p("M-34 24Q-36-26 30-32 32 28-34 24z",LEAF)+line("M-34 24 20-22M-18 10-20-14M-4-2-4-24M-8 4 14 8M6-10 24-8",INK,4)+c(14,6,7,HOT))+c(196,86,58,"none",`stroke="${INK}" stroke-width="9"`)+line("M238 128 284 176",INK,20)+line("M242 132 282 172",WOOD2,11),
confirm:room(WALL,WOOD)+r(66,28,188,150,"#fff",6)+r(66,28,188,32,HOT,6)+line("M104 18V40M216 18V40",INK,8)+[0,1,2,3,4].map(i=>[0,1,2].map(j=>r(82+i*32,72+j*32,24,22,STONE,3,"")).join("")).join("")+g("translate(190 118)",mark(0,0,1,1.8)),
interrupt:room(SKY,WOOD)+person(74,126,{b:LEAF,k:SKIN2,s:1.15})+person(244,122,{b:HOT,s:1.2,l:"M-17 8-40-2-54-14"})+r(94,20,92,48,"#fff",12)+line("M110 38H150M110 52H136",STONE,5)+p("M154 10 200 8 238 18 246 48 206 62 172 56 148 34z",HOT)+say(198,46,"Wait!",24,"#fff"),
joke:room(PEACH,WOOD)+person(78,122,{b:HOT,s:1.2,l:"M-17 8-34-4-40-20",r:"M17 8 34-4 40-20"})+[[186,136,LEAF,SKIN2],[244,136,GOLD,SKIN]].map(([x,y,b,k])=>person(x,y,{b,k,s:1})+line(`M${x-9} ${y-16}Q${x} ${y-4} ${x+9} ${y-16}z`,INK,3,'style="fill:#fff"')).join("")+say(198,56,"Ha!",30,HOT2)+say(254,82,"Ha!",26,HOT2),
trust:sky()+ground(190)+person(104,122,{b:HOT,s:1.25,r:"M17 8 36 20 46 14"})+person(216,122,{b:LEAF,k:SKIN2,s:1.25,l:"M-17 8-36 20-46 14"})+p("M160 72C146 48 118 58 126 80 132 94 150 100 160 112 170 100 188 94 194 80 202 58 174 48 160 72z",HOT2),
announce:sky()+ground(196)+person(82,128,{b:LEAF,s:1.2,r:"M17 8 32 0 34-14"})+g("translate(122 98) rotate(-14)",p("M0-12 74-44V44L0 12z",HOT)+r(-16,-13,18,26,HOT2,4)+line("M74-44V44",INK,7))+line("M222 44 256 26M232 76H272M226 108 258 126",GOLD,9),
albanews:flat("M0 0H320V240H0z",NIGHT)+flat("M0 178H320V240H0z",WOOD2)+line("M0 178H320",INK,3)+p("M0 0H52Q48 70 24 104 40 146 30 178H0z","#8fa7a0")+g("translate(204 86) rotate(4)",r(-82,-62,164,126,"#fff",3)+r(-70,-50,140,24,INK,0,"")+say(0,-32,"THE END?",19,"#fff")+r(-66,-16,62,52,PEACH,0,`stroke="${INK}" stroke-width="3"`)+p("M-58 32V4L-35-10-12 4V32z",HOT)+r(-41,14,12,18,INK,0,"")+lines(10,-10,56,4,14))+person(74,134,{s:1.15,long:1,h:"#dcdcd2",b:HOT,r:"M17 8 34-6 48-14"})+c(158,226,19,"#4b5f63")+c(212,230,19,"#4b5f63")+c(266,226,19,"#4b5f63")
});
})(typeof window!=="undefined"?window:globalThis);
