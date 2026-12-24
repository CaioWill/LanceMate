/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 18. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,clock,flat,g,ground,line,p,person,r,room,sky,tree}=A.kit;
const NIGHT="#35505a",PEACH="#ffd9c9";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const talk=(x,y,w,h,d=1,f="#fff")=>r(x,y,w,h,f,12)+p(`M${d>0?x+18:x+w-18} ${y+h-2}L${d>0?x+8:x+w-8} ${y+h+20} ${d>0?x+42:x+w-42} ${y+h-2}`,f)+flat(`M${d>0?x+20:x+w-44} ${y+h-6}h24v6h-24z`,f);
const box=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,r(-34,-56,68,112,INK,8)+c(0,-28,14,STONE)+c(0,18,24,STONE)+c(0,18,9,INK));
const waves=(x,y,n)=>Array.from({length:n},(_,i)=>line(`M${x+i*18} ${y-14-i*10}Q${x+16+i*20} ${y} ${x+i*18} ${y+14+i*10}`,HOT2,7)).join("");
const torch=(x,y,k,a)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-52,-13,66,26,HOT,6)+p("M12-15 34-26V26L12 15z",INK)+r(32,-27,9,54,GOLD,3)+r(-30,-18,18,8,INK,3));
const plug=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,line("M22-9H40M22 9H40",INK,6)+p("M-20-20H22V20H-20Q-32 0-20-20z","#fff")),shoe=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,p("M-26-18H-4Q0-2 24 0 34 4 32 14H-26z",HOT)+r(-28,12,62,8,"#fff",3));
const trash=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,p("M-30-34H30L24 44H-24z",STONE)+line("M-12-22-9 34M12-22 9 34",INK,4)),bus=(x,y,k,f=GOLD)=>g(`translate(${x} ${y}) scale(${k})`,r(-86,-62,172,104,f,14)+r(-74,-48,34,34,GLASS,4)+r(-32,-48,34,34,GLASS,4)+r(24,-48,40,90,"#fff",3)+c(-50,42,16,INK)+c(-50,42,6,STONE)+c(62,46,14,INK)+c(62,46,5,STONE));
A.add({
"give-up":room(PEACH,WOOD)+person(116,130,{b:HOT,s:1.2,sad:1,l:"M-17 8-36 24-40 34",r:"M17 8 36 24 40 34"})+line("M212 178V60",WOOD2,8)+p("M212 62Q236 50 256 64T294 62V108Q276 118 256 108T212 108z","#fff"),
"find-out":room(WALL,WOOD)+person(94,126,{b:LEAF,s:1.2,r:"M17 8 38 2 50-10"})+c(200,96,42,GLASS)+say(200,114,"!",52,HOT2)+line("M170 126 146 150",INK,17)+line("M170 126 146 150",WOOD2,10)+say(268,60,"?",34,STONE)+say(278,150,"?",28,STONE),
"pick-up":sky()+flat("M0 178H320V240H0z",STONE)+line("M0 178H320",INK,3)+g("translate(206 160)",p("M-84 20V-6L-54-12-34-44H34L56-12 82-4V20z",HOT)+p("M-42-14-26-36H-4V-14zM4-14V-36H28L42-14z",GLASS)+c(-46,22,17,INK)+c(-46,22,6,STONE)+c(46,22,17,INK)+c(46,22,6,STONE))+person(66,128,{b:LEAF,k:SKIN2,s:1.1,r:"M17 8 32-8 32-26"}),
"put-on":room(WALL,WOOD)+person(160,136,{b:LEAF,s:1.25,l:"M-17 8-34-20-26-44",r:"M17 8 34-20 26-44"})+p("M126 62Q128 22 160 22T194 62z",HOT)+r(110,56,100,13,HOT,6)+r(127,48,66,10,GOLD,0)+arrow("M250 34V72",250,86,90,HOT2),
"take-off":room(SKY,WOOD)+person(108,122,{b:LEAF,s:1.25,r:"M17 8 36 18 44 32"})+shoe(204,180,1)+shoe(262,192,1)+arrow("M186 118Q212 116 214 142",214,154,90,HOT2),
"throw-away":room(WALL,WOOD)+person(90,122,{b:HOT,s:1.2,r:"M17 8 36-6 42-20"})+trash(236,164,1.1)+g("translate(196 76) rotate(18)",r(-15,-15,30,30,"#fff",3)+line("M-8-4 6 2M-6 7 8-6",STONE,4))+line("M150 78Q168 62 182 66M214 88Q228 98 232 112",HOT2,6,'stroke-dasharray="9 8"'),
"turn-up":room(WALL,WOOD)+box(84,120,1.1)+waves(140,116,4)+arrow("M264 150V72",264,58,-90,HOT2),
"turn-down":room(WALL,WOOD)+box(84,120,1.1)+waves(140,116,1)+arrow("M264 66V142",264,158,90,HOT2),
"fill-out":room(SKY,WOOD)+r(82,30,132,164,"#fff",4)+[58,90,122].map((y,i)=>r(98,y,14,14,i<2?LEAF:"#fff",2)+line(`M124 ${y+7}H${i<2?198:156}`,i<2?INK:STONE,5)).join("")+line("M98 164H146",HOT2,5)+line("M158 134 226 72",INK,19)+line("M164 128 226 72",GOLD,12)+p("M150 142 156 122 170 136z",SKIN),
"look-after":room(WALL,WOOD)+person(110,112,{b:HOT,long:1,s:1.35,r:"M17 8 32 24 38 32"})+person(204,148,{b:GOLD,s:.85,l:"M-17 8-30-2-40-6"})+p("M160 44C148 26 126 34 132 52 136 64 152 70 160 80 168 70 184 64 188 52 194 34 172 26 160 44z",HOT2),
"break-down":sky()+flat("M0 172H320V240H0z",STONE)+line("M0 172H320",INK,3)+g("translate(120 160)",p("M-84 20V-6L-54-12-34-44H34L56-12 82-4V20z",LEAF)+p("M-42-14-26-36H-4V-14zM4-14V-36H28L42-14z",GLASS)+c(-46,22,17,INK)+c(-46,22,6,STONE)+c(46,22,17,INK)+c(46,22,6,STONE))+c(202,122,15,"#fff")+c(220,98,20,"#fff")+c(212,66,26,"#fff")+person(272,132,{b:HOT,s:1,sad:1,l:"M-17 8-28-8-18-22",r:"M17 8 28-8 18-22"}),
"run-out":room(SKY,WOOD)+person(92,122,{b:HOT,s:1.2,sad:1,r:"M17 8 38 0 54-4"})+g("translate(186 112) rotate(140)",p("M-20 40V-16L-10-34H10L20-16V40z","#fff")+r(-20,0,40,24,GLASS,0)+r(-10,-44,20,11,HOT,3))+c(170,176,5,GLASS)+line("M232 60 268 96M268 60 232 96",HOT2,9),
"come-back":sky()+ground(186)+r(196,82,96,104,WALL,2)+p("M182 86 244 36 306 86z",HOT)+r(228,126,32,60,WOOD2,2)+person(112,128,{b:LEAF,s:1.1,r:"M17 8 32-6 34-24"})+r(66,152,26,30,GOLD,4)+arrow("M36 74Q100 20 156 62",166,72,42,HOT2),
"put-away":room(WALL,WOOD)+r(186,30,104,156,WOOD2,4)+r(196,40,84,40,PEACH,2)+r(196,88,84,40,PEACH,2)+r(196,136,84,40,PEACH,2)+r(206,52,16,28,HOT,2)+r(224,56,14,24,LEAF,2)+c(258,68,12,GOLD)+person(94,122,{b:LEAF,s:1.2,k:SKIN2,r:"M17 8 44 4 72 0"})+r(180,104,34,24,HOT,3),
"plug-in":room(WALL,WOOD)+r(214,56,66,84,"#fff",8)+c(247,98,24,GLASS)+c(247,88,4,INK)+c(247,108,4,INK)+line("M20 176Q60 176 70 140T116 98",INK,9)+plug(144,98,1.35)+arrow("M176 36H214",226,36,0,HOT2),
"calm-down":room(PEACH,WOOD)+person(216,124,{b:HOT,s:1.2,sad:1,l:"M-17 8-30-8-20-24",r:"M17 8 30-8 20-24"})+line("M202 74 212 80M230 74 220 80",INK,5)+person(96,122,{b:LEAF,k:SKIN2,long:1,s:1.2,r:"M17 8 36 12 50 12"})+talk(96,12,92,42)+say(142,41,"Shhh",22,LEAF),
"hang-up":room(SKY,WOOD)+r(96,132,128,54,HOT,12)+c(160,160,18,"#fff")+r(112,122,18,14,INK,2)+r(190,122,18,14,INK,2)+g("translate(160 78)",p("M-66 14Q-70-20-40-22H40Q70-20 66 14H34V0H-34V14z",HOT))+arrow("M160 26V38",160,50,90,HOT2),
"show-up":room(WALL,WOOD)+r(172,34,92,150,WOOD2,3)+r(182,44,72,140,GLASS,2)+person(218,126,{b:HOT,s:1.15,l:"M-17 8-30-8-28-26"})+person(76,126,{b:LEAF,k:SKIN2,long:1,s:1.1,r:"M17 8 28-10 22-24"})+line("M160 30 150 20M172 22 168 10M264 22 270 10",GOLD,7),
"get-off":sky()+flat("M0 180H320V240H0z",STONE)+line("M0 180H320",INK,3)+bus(116,126,1.12)+person(238,136,{b:HOT,s:1,l:"M-17 8-28 20-24 32",r:"M17 8 28 20 24 32"})+arrow("M196 66H252",266,66,0,HOT2),
"set-up":sky()+ground(184)+p("M92 184 164 62 236 184z",GOLD)+p("M144 184 164 98 186 184z",INK)+line("M164 62V46M92 184 70 194M236 184 258 194",INK,6)+person(272,138,{b:HOT,s:.95,l:"M-17 8-30 2-44 6"}),
volume:room(SKY,WOOD)+c(160,112,62,"#fff")+c(160,112,44,INK)+line("M160 112 190 82",HOT,10)+Array.from({length:9},(_,i)=>{const a=(-225+i*33.7)*Math.PI/180;return c(160+Math.cos(a)*82,112+Math.sin(a)*82,4+i*.7,i<7?HOT2:STONE);}).join(""),
cable:room(WALL,WOOD)+line("M60 60Q150 20 160 100T90 170Q40 160 80 120T230 130",INK,17)+line("M60 60Q150 20 160 100T90 170Q40 160 80 120T230 130",HOT,10)+plug(248,132,1.1)+r(36,48,28,24,INK,4),
speaker:room(WALL,WOOD)+box(160,104,1.45)+waves(226,96,2)+g("translate(320 0) scale(-1 1)",waves(226,96,2)),
switch:room(SKY,SKY)+r(98,30,124,170,"#fff",12)+r(134,68,52,94,STONE,8)+r(134,68,52,47,GOLD,8)+say(160,98,"ON",20)+say(160,146,"OFF",18,"#6b7a78"),
flashlight:flat("M0 0H320V240H0z",NIGHT)+p("M176 88 318 20V196L176 138z","#fff4cf",'stroke="none"')+torch(124,113,1.4,0),
projector:flat("M0 0H320V240H0z",NIGHT)+r(172,22,134,102,"#fff4cf",3)+flat("M96 122 172 24V122L102 134z","#8f9a7a")+c(238,62,20,"#e9d2a5")+p("M216 62Q210 32 238 32T260 62L262 84H252Q256 60 238 52 222 60 226 84H214z","#7d6a4a")+line("M230 62H232M244 62H246M232 72Q238 77 244 72",INK,4)+p("M212 122Q214 88 238 88T264 122z","#b88f55")+flat("M0 186H320V240H0z",WOOD2)+line("M0 186H320",INK,3)+c(44,92,22,STONE)+c(44,92,6,INK)+c(82,84,16,STONE)+c(82,84,5,INK)+r(26,110,66,42,HOT,4)+p("M92 120 108 114V142L92 138z",INK)+line("M38 152 26 198M80 152 92 198",INK,7)+person(156,168,{b:LEAF,k:SKIN2,s:.8,long:1})+person(212,170,{b:GOLD,s:.8})+person(264,168,{b:HOT,s:.8,long:1,h:"#dcdcd2"})
});
})(typeof window!=="undefined"?window:globalThis);
