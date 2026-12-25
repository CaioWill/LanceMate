/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 11. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bag,bubble,c,cloud,flat,g,ground,house,kid,line,p,person,puff,r,room,sky}=A.kit;
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const spot=()=>room(SKY,WOOD)+c(160,118,92,HOT,"");
const cup=(x,y,f,k=1)=>at(x,y,k,p("M20-24Q42-26 38-8Q34 4 16 0","none")+p("M-24-32H24V-8Q24 10 8 10H-8Q-24 10-24-8z",f));
const steam=(x,y,k=1,f=STONE)=>at(x,y,k,line("M-12 0Q-20-10-12-20T-12-38M4 0Q-4-10 4-20T4-38",f,5));
const apple=(x,y,f,k=1)=>at(x,y,k,p("M0-22Q-14-36-32-26Q-48-12-38 14Q-26 40-8 34Q0 30 8 34Q26 40 38 14Q48-12 32-26Q14-36 0-22z",f)+line("M0-22Q0-36 8-44",WOOD2,5)+p("M6-36Q18-52 32-46Q26-30 6-36z",LEAF));
const phone=(x,y,f,k=1,a=0)=>at(x,y,k,r(-30,-54,60,108,f,10)+r(-22,-42,44,76,"#fff",3)+c(0,44,4,"#fff",""),a);
const door=(x,y,w,h,f,o=0)=>r(x-7,y-7,w+14,h+7,WOOD2,2)+r(x,y,w,h,o?DARK:f,1)+(o?p(`M${x} ${y}L${x+w*.62} ${y+14}V${y+h+12}L${x} ${y+h}z`,f)+c(x+w*.5,y+h*.56,4,GOLD):r(x+w*.18,y+h*.1,w*.64,h*.32,f,2)+r(x+w*.18,y+h*.54,w*.64,h*.34,f,2)+c(x+w*.86,y+h*.5,5,GOLD));
const fishy=(x,y,f,k=1)=>at(x,y,k,p("M30 0 62-24V24z",f)+p("M-54 0Q-20-36 40 0Q-20 36-54 0z",f)+c(-32,-5,3.5,INK,"")+line("M-14-14Q-4 0-14 14",INK,3));
const heart=(x,y,f,k=1)=>at(x,y,k,p("M0 34Q-46 2-38-20Q-22-42 0-18Q22-42 38-20Q46 2 0 34z",f));
const bulb=(x,y,f,k=1)=>at(x,y,k,p("M-12 22Q-12 12-22 2Q-34-14-24-32Q-14-46 0-46T24-32Q34-14 22 2Q12 12 12 22z",f)+r(-11,22,22,14,STONE,3));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const bowl=(x,y,f,k=1)=>at(x,y,k,p("M-52-8H52Q50 34 18 40H-18Q-50 34-52-8z",f));
const envelope=(x,y,f,k=1)=>at(x,y,k,r(-56,-36,112,74,f,5)+line("M-54-32 0 10 54-32",INK,4));
const trainy=(x,y,f,k=1)=>at(x,y,k,p("M-100-40H60Q96-40 104 6V22H-100z",f)+[0,1,2].map(i=>r(-88+i*44,-26,32,24,GLASS,3)).join("")+p("M52-26H64Q80-24 86-2H52z",GLASS)+line("M-96 10H100","#fff",4)+[-76,-40,20,62].map(q=>c(q,26,10,INK,"")).join(""));
const cakey=(x,y,f,k=1)=>at(x,y,k,r(-52,-10,104,44,f,5)+p("M-52-6Q-52-22-40-22H40Q52-22 52-6V2Q42 14 32 2Q22 14 11 2Q0 14-11 2Q-22 14-32 2Q-42 14-52 2z","#fff")+line("M-24-24V-38M0-24V-38M24-24V-38",GOLD,5)+c(-24,-43,4,HOT2,"")+c(0,-43,4,HOT2,"")+c(24,-43,4,HOT2,"")+r(-64,34,128,8,STONE,4));
const legs2=(x,y,k,f,a,b,o={})=>at(x,y,k,line(a,INK,17)+line(b,INK,17)+line(a,"#4b5f63",11)+line(b,"#4b5f63",11)+person(0,0,{b:f,half:1,...o}));
const key=(x,y,f,k=1,a=0)=>at(x,y,k,line("M14 0H66M50 0V16M64 0V20",INK,13)+line("M14 0H66M50 0V16M64 0V20",f,7)+c(0,0,20,f)+c(-4,0,7,"#fff"),a);
const think=(x,y,k,s)=>c(x-62*k,y+52*k,5,"#fff")+c(x-50*k,y+38*k,8,"#fff")+puff(x,y,1.6*k)+s;
A.add({
go:sky()+ground(204)+legs2(110,112,1.22,HOT,"M-4 46-22 80","M4 46 24 78",{l:"M-17 8-32 26-22 40",r:"M17 8 32 24 42 14"})+line("M166 112H246",HOT,18)+p("M296 112 240 78V146z",HOT)+house(-46,90,{s:.96}),
"come":sky()+ground(200)+house(-22,66,{s:1.22})+person(136,122,{b:LEAF,s:1.1,k:SKIN2,long:1,l:"M-17 8-34-6-36-24",r:"M17 8 36-4 44-18"})+A.kit.at(258,140,1,line("M4 34-14 46-26 64M-4 34 10 50 28 46",INK,14)+line("M4 34-14 46-26 64M-4 34 10 50 28 46","#4b5f63",9))+A.kit.at(258,140,1,kid(0,0,{b:HOT,leg:"none",l:"M-15 8-32 0-38-14",r:"M15 8 28 14 36 4"}))+arrow("M296 62H212",200,62,180),
get:room()+person(84,120,{b:LEAF,s:1.24,r:"M17 8 40 14 58 10"})+envelope(204,128,HOT,.96)+arrow("M292 60Q262 60 244 78",238,84,130,HOT2)+spark([[270,150],[150,70]]),
give:sky()+ground()+person(78,124,{b:LEAF,s:1.18,r:"M17 8 40 16 56 14"})+person(246,124,{b:GREY,s:1.18,long:1,l:"M-17 8-34 22-42 20"})+r(142,112,42,40,HOT,3)+line("M163 112V152M142 128H184",'#fff',5)+p("M163 110Q146 88 146 104Q152 112 163 110Q180 88 180 104Q174 112 163 110z",GOLD)+arrow("M138 80H186",196,80,0,HOT2),
make:room()+table(164)+person(160,104,{b:LEAF,s:1.24,half:1,l:"M-17 8-34 28-22 40",r:"M17 8 34 10 20-4"})+bowl(150,144,HOT,.9)+line("M186 98 160 132",WOOD2,7)+r(52,132,40,32,"#fff",3)+line("M60 146H84",HOT,5)+c(244,154,10,"#fff")+c(268,154,10,"#fff")+puff(150,120,.3),
"take":room(WALL,WOOD)+r(150,166,150,12,WOOD2,3)+line("M168 178V230M282 178V230",INK,7)+p("M176 128H274Q270 166 226 166T176 128z",STONE)+c(204,116,17,GOLD)+c(248,116,17,GOLD)+person(62,120,{b:LEAF,s:1.3,r:"M17 8 60-12 102-24"})+c(204,72,24,HOT)+line("M204 50Q204 38 214 34",INK,4)+line("M190 86 200 94M222 82 214 92",INK,11)+line("M190 86 200 94M222 82 214 92",SKIN,6)+arrow("M246 92V56",246,46,-90),
bring:room()+table(170,190,120)+person(270,130,{b:GREY,s:.96,half:1,long:1})+r(190,170,120,13,WOOD2,3)+legs2(92,112,1.16,LEAF,"M-4 46-20 80","M4 46 22 78",{r:"M17 8 38 14 54 6"})+line("M132 118H196",INK,6)+cup(152,108,HOT,.56)+cakey(180,100,HOT,.26)+arrow("M118 60H196",206,60,0,HOT2),
tell:sky()+ground()+person(94,128,{b:LEAF,s:1.2,r:"M17 8 32 4 34-14"})+person(236,128,{b:GREY,s:1.2,long:1,l:"M-17 8-30 0-26-20"})+bubble(116,24,96,62,HOT,-1)+line("M130 44H196M130 62H176","#fff",6),
say:sky()+ground()+person(92,130,{b:LEAF,s:1.24,r:"M17 8 32 22 26 38"})+bubble(136,24,146,92,HOT,-1)+say(209,88,"“Hi!”",44,"#fff"),
think:sky()+ground()+person(86,134,{b:LEAF,s:1.2,r:"M17 8 30 8 12-6"})+c(128,86,6,HOT)+c(144,72,9,HOT)+cloud(224,66,HOT,1.5)+c(204,66,6,"#fff","")+c(224,66,6,"#fff","")+c(244,66,6,"#fff",""),
leave:room()+door(196,34,86,156,GREY,1)+legs2(136,114,1.16,HOT,"M-4 46-22 80","M4 46 22 78",{l:"M-17 8-28 26-30 40",r:"M17 8 32 24 42 14"})+bag(78,164,44,36,HOT,HOT2)+arrow("M60 34H142",152,34,0,HOT2),
meet:sky()+ground()+person(98,126,{b:HOT,s:1.24,r:"M17 8 34 20 48 16"})+person(222,126,{b:HOT,s:1.24,k:SKIN2,long:1,l:"M-17 8-34 20-50 16"})+c(160,146,9,SKIN)+bubble(24,20,62,42,"#fff",1)+say(55,49,"Oi!",22)+bubble(234,20,62,42,"#fff",-1)+say(265,49,"Oi!",22),
fall:sky()+ground(204)+g("translate(170 118) rotate(68)",line("M-4 46-20 76",INK,20)+line("M-4 46-20 76","#4b5f63",13)+line("M6 46 24 70",INK,20)+line("M6 46 24 70","#4b5f63",13)+person(0,0,{b:HOT,s:1.2,half:1,l:"M-17 8-36-8-32-30",r:"M17 8 38-4 36-28"}))+arrow("M262 60V140",262,150,90,HOT2)+p("M40 204Q60 184 84 204L96 196",GOLD)+line("M88 70 74 52M112 58 104 38",HOT2,5),
feel:sky()+ground()+person(160,122,{b:LEAF,s:1.6,half:1,l:"M-17 8-32 24-6 22",r:"M17 8 32 24 30 40"})+heart(172,146,HOT,.62)+line("M118 96 98 84M222 96 242 84M120 176 100 188M220 176 240 188",HOT2,6),
forget:room()+table(170,176,130)+key(212,156,HOT,.9)+person(84,124,{b:LEAF,s:1.2,l:"M-17 8-34 4-18-18"})+think(168,62,.6,say(168,78,"?",46,HOT)),
put:room()+r(150,140,150,12,WOOD2,3)+line("M170 152V206M282 152V206",INK,6)+r(196,94,56,46,HOT,3)+line("M224 94V110M196 110H252",INK,3)+person(84,120,{b:LEAF,s:1.22,r:"M17 8 48-4 88-16"})+arrow("M224 34V74",224,82,90,HOT2),
cake:room()+table(170)+cakey(160,124,HOT,1.42),
soup:room()+table(172)+bowl(160,130,HOT,1.6)+`<ellipse cx="160" cy="116" rx="80" ry="13" fill="#f2c84f" ${S}/>`+c(136,114,6,LEAF)+c(170,118,6,HOT2)+c(192,112,5,LEAF)+steam(150,92,1)+steam(186,92,1),
fish:flat("M0 0H320V240H0z","#8fbfcb")+fishy(156,120,HOT,1.7)+[[40,60,7],[58,40,5],[34,86,4]].map(([x,y,q])=>c(x,y,q,"#dff0f3")).join("")+line("M280 240Q262 204 284 180M36 240Q52 212 32 190",LEAF,9),
message:room()+phone(104,120,GREY,1.4)+bubble(132,40,156,84,HOT,-1)+line("M152 66H266M152 90H232","#fff",8),
idea:sky()+ground()+person(74,134,{b:LEAF,s:1.14,r:"M17 8 34-6 30-30"})+think(204,78,1.05,bulb(204,86,HOT,1.06))+line("M160 74H146M248 74H262M176 40 166 30M232 40 242 30",HOT2,5),
train:sky()+ground(188)+line("M0 192H320",INK,5)+trainy(150,146,HOT,1.4),
"ice-cream":spot()+p("M126 122H194L160 206z","#d9a25c")+line("M136 130 172 178M184 130 148 178",WOOD2,3)+c(160,68,30,"#f7c9c0")+c(138,102,30,"#fff")+c(182,102,30,"#6b4428"),
something:room()+table(176)+p("M96 98H224V176H96z",HOT)+r(86,76,148,26,HOT2,3)+say(160,162,"?",64,"#fff")+spark([[60,70],[262,60],[270,130]]),
everybody:sky()+`<ellipse cx="160" cy="132" rx="152" ry="96" fill="none" stroke="${HOT}" stroke-width="8"/>`+[[70,100],[130,84],[190,84],[250,100]].map(([x,y],i)=>person(x,y,{b:HOT2,s:.82,k:i%2?SKIN2:SKIN,long:i%2,h:i===3?"#fff":HAIR})).join("")+[[100,142],[160,134],[220,142]].map(([x,y],i)=>person(x,y,{b:HOT,s:.92,k:i%2?SKIN:SKIN2,long:i===0})).join("")
});
})(typeof window!=="undefined"?window:globalThis);
