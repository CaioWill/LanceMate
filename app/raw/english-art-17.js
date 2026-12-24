/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 17. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,clock,flat,g,ground,line,p,person,r,room,sky,tree}=A.kit;
const NIGHT="#35505a",PEACH="#ffd9c9";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const talk=(x,y,w,h,d=1,f="#fff")=>r(x,y,w,h,f,12)+p(`M${d>0?x+18:x+w-18} ${y+h-2}L${d>0?x+8:x+w-8} ${y+h+20} ${d>0?x+42:x+w-42} ${y+h-2}`,f)+flat(`M${d>0?x+20:x+w-44} ${y+h-6}h24v6h-24z`,f);
const ladder=(x,y,h,a=0,w=46)=>g(`translate(${x} ${y}) rotate(${a})`,line(`M0 0V${h}M${w} 0V${h}`,INK,13)+line(`M0 0V${h}M${w} 0V${h}`,WOOD2,7)+Array.from({length:Math.floor(h/26)},(_,i)=>line(`M0 ${16+i*26}H${w}`,INK,11)+line(`M2 ${16+i*26}H${w-2}`,GOLD,5)).join(""));
const hammer=(x,y,k,a)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-8,-40,16,118,WOOD2,6)+p("M-34-66H22Q44-62 50-40L34-46Q24-40 12-40H-34z",STONE)+r(-46,-70,16,34,STONE,3));
const nail=(x,y,k,a)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,p("M-4-40H4V34L0 48-4 34z",STONE)+r(-13,-48,26,9,STONE,3));
const bucket=(x,y,k,f=HOT,w=GLASS)=>g(`translate(${x} ${y}) scale(${k})`,line("M-44-34Q0-92 44-34",INK,5)+p("M-46-34H46L34 52H-34z",f)+`<ellipse cx="0" cy="-34" rx="46" ry="12" fill="${w}" ${S}/>`);
const broom=(x,y,k,a=0)=>g(`translate(${x} ${y}) rotate(${a}) scale(${k})`,r(-5,-108,10,120,WOOD2,4)+p("M-16 8H16L34 64H-34z",GOLD)+line("M-14 30-20 60M0 26V62M14 30 20 60",WOOD2,4)+r(-18,4,36,12,HOT,3));
const cloud=(x,y,k,f="#d9cdb6")=>g(`translate(${x} ${y}) scale(${k})`,p("M-40 16Q-58 14-52-4-46-20-28-14-20-34 4-26 26-32 30-10 52-10 46 8 42 18 28 16z",f));
A.add({
enjoy:sky()+ground(190)+line("M66 60V190M254 60V190",WOOD2,9)+line("M66 74Q160 190 254 74",INK,30)+line("M66 74Q160 190 254 74",HOT,23)+c(116,102,20,SKIN)+p("M97 98Q96 78 118 78T136 100Q122 90 97 98z","#3f302b")+line("M108 104H114M122 104H128M112 112Q118 116 124 111",INK,3)+line("M138 116Q168 142 200 118",INK,17)+line("M138 116Q168 142 200 118",LEAF,11)+c(268,40,18,GOLD)+r(196,170,26,30,"#fff",3)+line("M214 170 224 150",HOT2,5),
mind:room(WALL,WOOD)+person(94,122,{b:HOT,s:1.2,r:"M17 8 34 0 36-16"})+person(228,122,{b:LEAF,k:SKIN2,s:1.2,l:"M-17 8-34-2-30-20",r:"M17 8 34-2 30-20"})+talk(150,14,96,44,-1)+say(198,45,"It’s OK",22,LEAF),
suggest:room(SKY,WOOD)+person(94,122,{b:HOT,long:1,s:1.2,r:"M17 8 34-6 34-26"})+person(238,124,{b:LEAF,s:1.15})+talk(112,12,104,62,1)+c(142,42,18,PEACH)+line("M142 34V50M134 42H150",HOT2,5)+arrow("M166 42H182",192,42,0,HOT2),
refuse:room(PEACH,WOOD)+person(108,122,{b:HOT,s:1.3,sad:1,l:"M-17 8-22 28 6 30",r:"M17 8 40 2 58-8"})+line("M94 68 104 74M124 68 114 74",INK,5)+g("translate(238 126)",r(-34,-8,68,14,"#fff",3)+p("M-26-8Q-22-40 0-40T26-8z",LEAF)+line("M0 12V60",WOOD2,9))+line("M196 60 214 78M214 60 196 78",HOT2,8),
offer:room(WALL,WOOD)+person(94,122,{b:LEAF,k:SKIN2,s:1.25,r:"M17 8 38 6 54 6"})+person(242,122,{b:HOT,s:1.2,long:1})+r(150,118,48,8,"#fff",3)+p("M158 118V94H184V118z",HOT)+line("M184 100Q198 104 184 112",INK,5)+line("M164 84Q160 76 166 68M176 84Q172 76 178 68",STONE,4),
expect:room(SKY,WOOD)+r(26,28,96,100,GLASS,3)+line("M74 28V128M26 78H122",INK,3)+person(168,122,{b:HOT,s:1.2,l:"M-17 8-34 0-40-14"})+clock(256,60,30,"#fff",90,0)+r(226,146,56,44,GOLD,3)+line("M254 146V190M226 162H282",HOT2,7),
prefer:room(WALL,WOOD)+person(160,130,{b:LEAF,s:1.15,r:"M17 8 38 2 52-8",l:"M-17 8-24 26-22 38"})+c(70,84,34,PEACH)+c(250,84,40,"#fff",`stroke="${LEAF}" stroke-width="7"`)+g("translate(70 88)",r(-14,-14,24,26,"#fff",3)+line("M10-8Q20-4 10 6",INK,4))+g("translate(250 90)",p("M-16-14H16L12 18H-12z",GLASS)+line("M4-14 12-34",HOT2,5)),
hope:flat("M0 0H320V240H0z",NIGHT)+flat("M0 190Q160 150 320 190V240H0z",LEAF)+c(256,52,20,"#f4e6b4")+[[60,40],[120,24],[186,58],[40,96],[290,110]].map(([x,y])=>c(x,y,4,"#fff","")).join("")+line("M150 54 116 28",GOLD,5)+c(154,58,7,GOLD)+person(150,130,{b:HOT,s:1.15,long:1,l:"M-17 8-12 26 4 20",r:"M17 8 12 26-4 20"}),
keep:sky()+ground(180)+flat("M0 196H320V240H0z",STONE)+person(232,122,{b:HOT,s:1.1,l:"M-17 8-32 14-30 28",r:"M17 8 32-2 44 4"})+[[40,214],[82,206],[124,214],[166,206]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="${INK}"/>`).join("")+arrow("M50 60H168",182,60,0,HOT2)+arrow("M50 88H128",142,88,0,GOLD),
hate:room(PEACH,WOOD)+person(108,122,{b:LEAF,k:SKIN2,s:1.3,sad:1,l:"M-17 8-30-8-20-24",r:"M17 8 30-8 20-24"})+line("M94 74 104 80M124 74 114 80",INK,5)+r(206,60,60,76,INK,8)+c(236,84,12,STONE)+c(236,114,16,STONE)+line("M190 60 176 50M188 92H172M190 124 178 134",HOT2,7),
ladder:sky()+ground(196)+r(180,30,112,166,WALL,2)+r(214,58,44,48,GLASS,2)+ladder(122,40,168,12),
hammer:room(SKY,WOOD)+hammer(166,116,1.3,34),
nail:room(WALL,WOOD)+nail(108,112,1.5,-24)+nail(190,104,1.5,12)+nail(236,150,1.2,64),
floor:room(WALL,WALL)+p("M20 128H300L318 238H2z",WOOD)+line("M0 176H320M64 128 40 238M118 128 106 238M202 128 214 238M256 128 280 238",WOOD2,4)+line("M12 176H308",WOOD2,4)+r(132,46,56,82,HOT,2)+c(178,90,4,GOLD)+arrow("M250 72V148",250,164,90,HOT2),
ceiling:room(WALL,WOOD)+p("M0 0H320L280 62H40z",HOT)+line("M40 62H280M40 62V176M280 62V176",INK,3)+line("M160 34V78",INK,5)+p("M138 100Q140 76 160 76T182 100z",GOLD)+arrow("M92 134V88",92,74,-90,HOT2),
brick:room(SKY,WOOD)+[0,1,2,3].map(j=>[0,1,2,3].map(i=>r(38+i*62+(j%2?30:0)-(i===3&&j%2?0:0),86+j*30,i===3&&j%2?32:62,30,j%2===i%2?HOT:HOT2,2)).join("")).join("")+g("translate(214 52) rotate(-10)",r(-36,-17,72,34,HOT,3)+c(-16,0,5,INK,"")+c(0,0,5,INK,"")+c(16,0,5,INK,"")),
wood:sky()+ground(170)+[[100,170],[178,170],[139,126]].map(([x,y])=>r(x,y-26,96,48,WOOD2,22)+c(x+4,y-2,24,WOOD)+c(x+4,y-2,14,"none",`stroke="${WOOD2}" stroke-width="4"`)+c(x+4,y-2,5,WOOD2,"")).join(""),
glue:room(WALL,WOOD)+g("translate(142 122)",r(-32,-34,64,94,"#fff",10)+p("M-20-34 -8-66H8L20-34z",HOT)+r(-32,-6,64,34,HOT,0)+line("M-20 11H20","#fff",7))+p("M206 176Q200 152 222 154T262 164Q288 176 262 186T206 176z","#fff"),
bucket:room(SKY,WOOD)+bucket(160,128,1.45),
rope:room(WALL,WOOD)+[0,1,2,3].map(i=>`<ellipse cx="146" cy="${164-i*18}" rx="76" ry="24" fill="none" stroke="${INK}" stroke-width="21"/><ellipse cx="146" cy="${164-i*18}" rx="76" ry="24" fill="none" stroke="${i%2?HOT2:HOT}" stroke-width="14"/>`).join("")+line("M222 112Q262 92 252 48",INK,21)+line("M222 112Q262 92 252 48",HOT,14),
dust:room(WALL,WOOD)+r(66,120,188,12,WOOD2,2)+r(100,66,30,54,HOT,2)+r(134,58,26,62,LEAF,2)+cloud(150,176,.95)+cloud(222,104,.7)+[[70,60],[210,54],[256,72],[84,92],[186,84]].map(([x,y])=>c(x,y,5,"#cdbf9f","")).join(""),
broom:room(SKY,WOOD)+broom(166,126,1.3,16),
measure:room(WALL,WOOD)+r(48,64,224,44,WOOD,2)+r(48,128,190,24,GOLD,2)+Array.from({length:12},(_,i)=>line(`M${62+i*15} 128V${i%3?138:144}`,INK,3)).join("")+r(224,116,56,50,HOT,10)+c(252,141,13,"#fff")+line("M48 48V56H272V48",HOT2,5),
volunteer:sky()+ground(190)+person(160,114,{b:LEAF,s:1.4,cap:HOT,l:"M-17 8-34 20-30 34",r:"M17 8 32-12 30-34"})+p("M160 150C154 140 142 145 146 154 148 160 156 162 160 168 164 162 172 160 174 154 178 145 166 140 160 150z","#fff")+bucket(110,186,.5)+person(258,136,{b:LEAF,k:SKIN2,cap:HOT,s:.95})+person(58,136,{b:LEAF,s:.95,long:1}),
scissors:room(SKY,WOOD)+g("translate(160 104) rotate(28)",p("M-8 14 16-86Q24-80 20-66L6 20z",STONE)+p("M8 14-16-86Q-24-80-20-66L-6 20z",STONE)+c(-20,46,21,"none",`stroke="${INK}" stroke-width="17"`)+c(20,46,21,"none",`stroke="${INK}" stroke-width="17"`)+c(-20,46,21,"none",`stroke="${HOT}" stroke-width="10"`)+c(20,46,21,"none",`stroke="${HOT}" stroke-width="10"`)+c(0,12,5,INK,"")),
volunteers:flat("M0 0H320V240H0z",WALL)+p("M0 0H320L286 44H34z",GLASS)+line("M34 44H286",INK,3)+flat("M0 180H320V240H0z",WOOD)+line("M0 180H320",INK,3)+ladder(196,48,146,6)+person(212,78,{b:GOLD,s:.8,r:"M17 8 26-14 24-34"})+line("M232 50 236 38",WOOD2,5)+person(62,132,{b:HOT,s:1.05,long:1,h:"#dcdcd2",r:"M17 8 34 6 42 18"})+broom(106,160,.62,10)+person(142,134,{b:LEAF,k:SKIN2,s:1,cap:HOT})+person(270,130,{b:NIGHT,s:1,long:1,l:"M-17 8-30-6-28-24"})+bucket(238,206,.5)
});
})(typeof window!=="undefined"?window:globalThis);
