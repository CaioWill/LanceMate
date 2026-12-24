/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 12. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,chair,clock,drops,flat,g,ground,line,p,person,puff,r,room,sky}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const stars=l=>l.map(([x,y])=>c(x,y,2.6,"#fff","")).join("");
const dark=(f=DARK)=>flat("M0 0H320V240H0z",f)+flat("M0 196H320V240H0z",INK)+stars([[34,40],[84,24],[130,58],[210,30],[286,46],[260,96],[52,104],[300,120]]);
const apple=(x,y,f,k=1)=>at(x,y,k,p("M0-22Q-14-36-32-26Q-48-12-38 14Q-26 40-8 34Q0 30 8 34Q26 40 38 14Q48-12 32-26Q14-36 0-22z",f)+line("M0-22Q0-36 8-44",WOOD2,5)+p("M6-36Q18-52 32-46Q26-30 6-36z",LEAF));
const book=(x,y,f,k=1)=>at(x,y,k,p("M0-26Q-30-42-66-34V34Q-30 26 0 42Q30 26 66 34V-34Q30-42 0-26z",f)+p("M0-20Q-28-34-58-28V26Q-28 20 0 34Q28 20 58 26V-28Q28-34 0-20z","#fff")+line("M0-20V34",INK,3)+line("M-46-14Q-28-16-12-8M-46 0Q-28-2-12 6M46-14Q28-16 12-8M46 0Q28-2 12 6",STONE,4));
const laptop=(x,y,f,k=1)=>at(x,y,k,r(-52,-66,104,70,f,6)+r(-44,-58,88,54,"#fff",2)+p("M-66 6H66L58 18H-58z",f));
const shirt=(x,y,f,k=1)=>at(x,y,k,p("M-20-44Q0-30 20-44L56-26 44 4 30-4V50H-30V-4L-44 4-56-26z",f));
const tick=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-9 0-2 8 11-9",f,5));
const cross=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-8-8 8 8M8-8-8 8",f,5));
const bulb=(x,y,f,k=1)=>at(x,y,k,p("M-12 22Q-12 12-22 2Q-34-14-24-32Q-14-46 0-46T24-32Q34-14 22 2Q12 12 12 22z",f)+r(-11,22,22,14,STONE,3));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const tooth=(x,y,f,k=1)=>at(x,y,k,p("M0-34Q-16-48-36-38Q-50-24-40 4Q-34 40-22 44Q-14 44-10 20Q-6 8 0 8T10 20Q14 44 22 44Q34 40 40 4Q50-24 36-38Q16-48 0-34z",f));
const envelope=(x,y,f,k=1)=>at(x,y,k,r(-56,-36,112,74,f,5)+line("M-54-32 0 10 54-32",INK,4));
const globe=(x,y,q,f)=>c(x,y,q,"#8fbfcb")+at(x,y,q/70,p("M-50-40Q-20-62 4-48Q16-34-6-22Q-14-4-30-6Q-52-16-50-40zM-16 8Q14 0 18 22Q10 52-6 56Q-20 34-16 8zM26-44Q56-34 60-2Q44 6 34-8Q20-22 26-44zM36 18Q54 16 50 32Q38 44 32 34z",f));
const bin=(x,y,f,k=1)=>at(x,y,k,p("M-40-34H40L32 54H-32z",f)+r(-48,-48,96,15,f,4)+r(-14,-60,28,13,f,4)+line("M-16-20-12 40M0-20V40M16-20 12 40","#fff",5));
A.add({
learn:room()+book(160,170,"#4d7563",1.1)+person(160,96,{b:LEAF,s:1.2,half:1,l:"M-17 8-34 26-28 42",r:"M17 8 34 26 28 42"})+p("M100 48 160 26 220 48 160 70z",HOT)+line("M208 52V78",HOT2,5)+c(208,82,5,HOT2,"")+arrow("M54 176V96",54,86,-90,HOT2)+arrow("M266 176V96",266,86,-90,HOT2),
change:room()+shirt(80,120,BLUE,.95)+shirt(240,120,HOT,.95)+arrow("M110 52Q160 24 206 48",214,54,38,HOT2)+arrow("M210 192Q160 218 114 196",106,190,-142,HOT2),
show:room()+r(172,30,120,96,HOT,6)+r(184,42,96,72,SKY,2)+p("M184 114 214 70 236 98 252 82 280 114z",LEAF)+person(120,124,{b:LEAF,s:1.16,r:"M17 8 36-4 52-18"})+person(44,130,{b:GREY,s:1.08,long:1}),
send:sky()+puff(240,170,.7)+p("M92 116 280 38 214 178 168 134z",HOT)+p("M168 134 280 38 150 122z",HOT2)+p("M168 134 172 172 190 154z",HOT2)+line("M86 152Q50 170 20 206M120 168Q92 184 74 212",HOT,6,'stroke-dasharray="12 12"'),
try:sky()+ground(206)+p("M150 206 214 60 300 206z",STONE)+p("M196 100 214 60 238 100 222 92 212 104z","#fff")+line("M214 60V24",INK,4)+p("M214 24H246L238 34 246 44H214z",GOLD)+g("translate(136 128) rotate(14)",person(0,0,{b:HOT,s:1.1,r:"M17 8 38-10 46-30",l:"M-17 8-30 24-14 34"}))+[[60,72],[84,52],[40,96]].map(([x,y])=>line(`M${x} ${y}l-4 12`,BLUE,5)).join(""),
"turn-off":room("#7f8d92","#7d6a58")+r(52,58,92,132,"#fff",8)+r(78,92,40,64,HOT,5)+flat("M80 124H116V154H80z",HOT2)+line("M98 136V146","#fff",5)+arrow("M164 88V148",164,158,90,HOT)+line("M236 0V48",INK,5)+g("rotate(180 236 84)",bulb(236,84,STONE,1.1)),
exercise:room()+person(160,108,{b:HOT,s:1.3,l:"M-17 8-42-2-48-30",r:"M17 8 42-2 48-30"})+[[98,62],[222,62]].map(([x,y])=>line(`M${x-20} ${y}H${x+20}`,INK,7)+r(x-28,y-14,12,28,HOT2,3)+r(x+16,y-14,12,28,HOT2,3)).join("")+drops([[126,38],[196,38]]),
cut:room()+r(168,40,130,150,"#fff",3)+line("M168 116H232",INK,3,'stroke-dasharray="8 8"')+line("M240 116 118 76M240 116 118 156",INK,17)+line("M240 116 118 76M240 116 118 156",STONE,11)+c(94,66,24,"none",`stroke="${INK}" stroke-width="17"`)+c(94,166,24,"none",`stroke="${INK}" stroke-width="17"`)+c(94,66,24,"none",`stroke="${HOT}" stroke-width="11"`)+c(94,166,24,"none",`stroke="${HOT}" stroke-width="11"`)+c(168,116,6,INK,""),
next:room()+[0,1,2].map(i=>r(24+i*98,84,76,84,i===1?HOT:i?"#fff":STONE,8)+say(62+i*98,142,i+1,46,i===1?"#fff":INK)).join("")+arrow("M62 66Q108 20 154 62",159,68,50,HOT2)+tick(62,184,1,INK),
later:room()+clock(92,116,54,STONE,90,0)+clock(238,116,54,HOT,180,0)+arrow("M116 42Q164 10 212 42",219,48,42,HOT2)+line("M152 116H164M174 116H180",INK,5),
soon:room()+line("M96 34H224M96 204H224",INK,12)+p("M108 40H212Q212 88 170 118Q212 150 212 198H108Q108 150 150 118Q108 88 108 40z","#fff")+flat("M140 92H180Q172 106 160 114Q148 106 140 92z",HOT)+flat("M112 196Q112 158 160 142Q208 158 208 196z",HOT)+line("M160 114V146",HOT,5),
maybe:sky()+ground()+person(160,132,{b:LEAF,s:1.24,l:"M-17 8-36 14-48-2",r:"M17 8 36 14 48-2"})+c(76,70,34,LEAF)+tick(76,70,1.9)+c(244,70,34,GREY)+cross(244,70,1.7)+say(160,72,"?",58,HOT),
country:flat("M0 0H320V240H0z","#8fbfcb")+p("M92 44Q130 20 164 40Q206 28 236 66Q262 100 232 130Q226 172 184 186Q172 216 154 210Q150 180 122 164Q84 150 78 116Q56 76 92 44z",HOT)+line("M160 124V60",INK,5)+p("M160 60H206L196 74 206 88H160z","#fff")+c(160,126,5,INK,"")+line("M24 60q10-8 20 0t20 0M250 190q10-8 20 0t20 0M30 196q10-8 20 0t20 0","#fff",4),
language:sky()+bubble(20,26,128,62,HOT,1)+say(84,70,"Olá!",34,"#fff")+bubble(172,26,128,62,HOT2,-1)+say(236,70,"Hello!",32,"#fff")+ground()+person(92,150,{b:LEAF,s:.96})+person(228,150,{b:GOLD,s:.96,long:1,k:SKIN2}),
world:dark("#35505a")+globe(160,116,86,HOT),
gym:room(WALL,STONE)+r(20,20,116,74,GLASS,3)+line("M54 94V206M104 94V206",INK,0.1)+r(84,152,152,18,HOT,6)+line("M104 170V206M216 170V206",INK,8)+line("M66 112H254",INK,8)+r(60,78,18,68,HOT2,5)+r(242,78,18,68,HOT2,5)+r(44,90,16,44,HOT2,4)+r(260,90,16,44,HOT2,4)+line("M108 152V104M212 152V104",INK,6),
email:room()+table(178)+laptop(160,160,GREY,1.4)+envelope(160,110,HOT,.86)+c(212,76,18,HOT2)+say(212,84,"1",24,"#fff"),
bill:room()+p("M96 20H224V210L208 198 192 210 176 198 160 210 144 198 128 210 112 198 96 210z","#fff")+line("M114 48H170M114 72H160M114 96H170",STONE,6)+line("M190 48H206M190 72H206M190 96H206",STONE,6)+line("M114 120H206",INK,3)+r(108,134,104,44,HOT,5)+say(160,168,"$ 30",32,"#fff"),
shower:room("#cfe2e4",STONE)+line("M236 200V34Q236 22 222 22H172",INK,9)+p("M132 46H212L198 22H146z",HOT)+[[140,60],[158,60],[176,60],[194,60]].map(([x,y])=>line(`M${x} ${y}V${y+18}M${x-4} ${y+30}V${y+46}`,BLUE,5)).join("")+person(166,142,{b:SKIN,s:1.06,half:1,l:"M-17 8-32-8-14-26",r:"M17 8 32-8 14-26"})+r(98,166,140,50,HOT,8)+[[150,102],[166,96],[182,102]].map(([x,y])=>c(x,y,9,"#fff")).join(""),
tooth:sky()+tooth(160,120,HOT,1.9)+p("M122 74Q130 60 146 66","none",`stroke="#fff" stroke-width="7" stroke-linecap="round"`)+spark([[60,70],[262,86],[252,170]]),
trash:sky()+ground(204)+bin(160,150,HOT,1.4)+p("M140 72Q150 40 176 52L172 72z",GREY)+apple(196,64,GOLD,.36)+c(62,196,10,GREY)+line("M246 200 268 190",GREY,7),
laundry:room(SKY,STONE)+r(30,50,120,156,"#fff",8)+line("M30 78H150",INK,3)+c(90,142,42,GLASS)+shirt(90,144,HOT,.46)+c(134,64,6,HOT)+p("M176 134H296L282 206H190z",WOOD)+line("M184 156H288M188 178H284",WOOD2,4)+shirt(218,124,HOT,.66)+p("M236 134Q240 98 270 104T288 134z",HOT2),
dentist:room(SKY,STONE)+person(108,112,{b:HOT,s:1.3,r:"M17 8 40 6 54-6"})+p("M92 90H124V100Q108 112 92 100z","#fff")+line("M176 104 196 72",INK,5)+c(198,68,9,STONE)+tooth(238,138,"#fff",1.1)+r(24,24,48,40,"#fff",3)+tooth(48,46,HOT,.32),
light:room("#5d6b72","#7d6a58")+p("M120 88 40 240H280L200 88z","#f6dfa0",'opacity=".75"')+line("M160 0V46",INK,5)+p("M104 90Q108 44 160 44T216 90z",HOT)+c(160,96,15,"#fff6d8")+chair(140,150,GREY),
job:room()+r(68,78,184,124,HOT,10)+p("M128 78V60Q128 48 140 48H180Q192 48 192 60V78","none",`stroke="${INK}" stroke-width="9"`)+line("M68 130H146M174 130H252",INK,4)+r(146,118,28,26,GOLD,4)
});
})(typeof window!=="undefined"?window:globalThis);
