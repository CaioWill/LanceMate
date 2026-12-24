/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 25. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,NIGHT,PEACH,PALE,arrow,at,bubble,c,car,clock,desk,door,face,flat,g,ground,house,lens,line,moon,p,paper,paw,person,r,room,say,shine,sky,tick,tri,txt}=A.kit;
const thief=(x,y,k,o={})=>at(x,y,k,person(0,0,{b:INK,cap:NIGHT,...o})+[14,26,38].map(v=>line(`M-19 ${v}H19`,PALE,4)).join("")+r(-15,-27,30,10,INK,4)+c(-7,-22,2.6,"#fff","")+c(7,-22,2.6,"#fff",""));
const step=(x,y,a,f=INK)=>at(x,y,1,`<ellipse cx="0" cy="-8" rx="8" ry="13" fill="${f}"/><ellipse cx="0" cy="13" rx="6" ry="7" fill="${f}"/>`,a);
const stairs=(x,y,n,w,h,f)=>p(`M${x} ${y}`+Array.from({length:n},(_,i)=>`V${y-(i+1)*h}H${x+(i+1)*w}`).join("")+`V${y}z`,f);
const shirt=(x,y,k,f)=>at(x,y,k,p("M-24-50-60-34-46-4-34-10V50H34V-10L46-4 60-34 24-50Q0-32-24-50z",f));
const cat=(x,y,k,f="#9aa59e")=>at(x,y,k,p("M-22 36V6Q-22-10 0-10T22 6V36z",f)+p("M-21-12-20-40-7-29H7L20-40 21-12Q18 6 0 6T-21-12z",f)+c(-8,-16,3,INK,"")+c(8,-16,3,INK,"")+line("M-3-8H3",INK,3)+line("M22 30Q42 28 38 6",f,8));
A.add({
suspect:room(PALE,STONE)+[0,1,2,3].map(i=>line(`M20 ${60+i*28}H300`,"#b9bfb4",3)).join("")+[["#9aa59e",70],[HOT,160],["#9aa59e",250]].map(([f,x],i)=>person(x,128,{b:f,s:1.1,k:i?SKIN:SKIN2,sad:1})).join("")+arrow("M160 20V34",160,46,90,HOT2),
evidence:room(SKY,WOOD)+at(118,110,1.2,r(-46,-52,92,104,"rgba(255,255,255,.75)",5)+r(-46,-52,92,20,HOT,5)+at(0,16,1,c(-14,-6,13,"none")+line("M0-2 28 14M18 8 12 18M26 13 20 23",INK,6)))+lens(222,104,1,step(0,0,20,HOT2)),
burglar:flat("M0 0H320V240H0z","#33454f")+moon(52,44,.9)+r(170,40,150,170,"#5f6d6a",0)+r(196,66,88,86,GLASS,3)+line("M240 66V152M196 108H284",INK,4)+thief(120,130,1.2,{r:"M17 8 40 0 54-8"})+p("M66 140Q58 116 74 108T100 128Q104 158 84 162T66 140z",WOOD2),
stain:room(SKY,WOOD)+shirt(160,112,1.45,"#fff")+flat("M150 100Q160 86 176 94T196 108Q204 122 188 130T160 134Q142 128 150 100z","#8a5a3a")+c(204,140,5,"#8a5a3a","")+c(142,92,4,"#8a5a3a",""),

crack:room("#efe6cf",WOOD)+line("M150 0 166 34 144 58 172 92 150 118 176 150 162 176",INK,6)+line("M144 58 116 72M172 92 204 100 216 88M150 118 122 134",INK,4),
shadow:room("#f1dfae",WOOD)+g("translate(222 100) scale(1.55 1.35)",`<g opacity=".38">${flat("M-18 58V8Q-18-4-8-4H8Q18-4 18 8V58z",INK)}${c(0,-22,18,INK,"")}${line("M-17 10-38-4M17 10 38-4",INK,10)}</g>`)+person(96,132,{b:HOT,s:.95,l:"M-17 8-36-6",r:"M17 8 36-6"}),
footstep:room(WALL,WOOD).replace("176H320V240","60H320V240").replace('M0 176H320"','M0 60H320"')+[[48,196,60],[92,164,60],[122,196,62],[168,150,60],[200,178,62],[246,132,60]].map(([x,y,a])=>step(x,y,a)).join("")+line("M268 90Q282 104 276 122M284 80Q302 102 294 130",HOT2,5),
basement:flat("M0 0H320V240H0z",SKY)+at(160,68,.86,house(-60,-52,{s:1}))+flat("M0 110H320V240H0z","#8a6a4a")+line("M0 110H320",INK,3)+r(74,122,172,98,"#cbb68f",3)+stairs(82,218,5,16,18,WOOD2)+r(192,184,40,34,HOT,3)+r(200,156,28,28,GOLD,3)+line("M160 122V136",INK,3)+c(160,142,6,GOLD),
attic:sky()+p("M20 200 160 24 300 200z",WOOD)+p("M52 200 160 62 268 200z",WALL)+c(160,112,17,GLASS)+line("M160 95V129M143 112H177",INK,3)+r(98,164,46,36,WOOD2,3)+line("M98 178H144",INK,3)+r(178,150,38,50,HOT,3)+r(188,136,20,14,GOLD,2)+line("M4 206H316",INK,5),
garage:sky()+ground(196)+p("M54 88 160 34 266 88z",HOT)+r(66,88,188,108,WALL,2)+r(88,108,144,16,STONE,2)+flat("M90 124H230V196H90z",NIGHT)+car(108,164,LEAF,.76),
envelope:room(WALL,WOOD)+at(160,112,1.7,r(-50,-32,100,64,"#f6e4b8",4)+line("M-48-29 0 8 48-29",INK,3)+c(0,8,9,HOT)),
package:room(SKY,WOOD)+p("M84 94 160 66 236 94 160 124z",WOOD)+p("M84 94 160 124V200L84 168z",WOOD2)+p("M236 94 160 124V200L236 168z","#b8915f")+p("M112 84 188 113V138L198 134V109L122 80z",GOLD)+r(176,146,0,0,"none",0,""),
stairs:room(WALL,WOOD)+stairs(60,204,6,34,24,WOOD)+line("M70 128 240 8",INK,7)+[0,1,2,3,4].map(i=>line(`M${84+i*34} ${178-i*24}V${120-i*24}`,INK,4)).join(""),
doorbell:room("#d9c7a6",WOOD)+r(96,48,92,130,"#fff",12)+c(142,112,25,PALE)+c(142,112,15,HOT)+line("M204 86Q222 112 204 138M224 70Q252 112 224 154",HOT2,7)+at(142,72,.6,p("M-14 8Q-12-14 0-16T14 8z",GOLD)+c(0,13,4,GOLD)),
handle:flat("M0 0H320V240H0z",WOOD2)+r(40,20,240,200,"#c9a67a",4)+r(132,62,40,116,STONE,10)+r(146,92,118,24,GOLD,12)+c(152,104,15,GOLD)+p("M152 140a8 8 0 0 1 5 14l3 12h-16l3-12a8 8 0 0 1 5-14z",INK),
crumb:room(SKY,WOOD)+at(118,136,1.2,p("M-46 26V-8Q-60-34-30-38H30Q60-34 46-8V26z",WOOD)+p("M20-38Q30-20 18-10T26 10 14 26H46V-8Q60-34 30-38z",SKY,""))+[[176,150],[196,166],[190,184],[214,172],[236,186],[206,196],[252,170],[160,190]].map(([x,y],i)=>p(`M${x} ${y}l${6+i%3} -5 6 6-4 7-8-1z`,WOOD)).join(""),
paw:room(PEACH,WOOD)+p("M118 240V132Q112 84 160 80T202 132V240z",WOOD)+at(160,118,1.5,`<path d="M0 26C-24 26-24 6-10-2-4-8 4-8 10-2 24 6 24 26 0 26z" fill="#e79a86" ${S}/>`+[[-26,-10],[-10,-24],[10,-24],[26,-10]].map(([x,y])=>c(x,y,7.5,"#e79a86")).join("")),
trail:sky()+flat("M0 110Q80 84 160 108T320 100V240H0z",LEAF)+flat("M120 240Q180 204 130 178T170 134Q198 122 176 106H186Q218 124 194 142T176 180Q226 206 196 240z","#ead7b0")+[[52,150],[264,140],[284,190],[40,206]].map(([x,y])=>at(x,y,.62,r(-5,-34,10,36,WOOD2,2)+p("M0-92 28-34H-28z","#4d7a5c"))).join("")+line("M226 206V166",WOOD2,6)+p("M206 154H242L254 164 242 174H206z","#fff"),
odd:room(WALL,WOOD)+[0,1,2,3,4,5,6,7].map(i=>i===5?at(56+(i%4)*70,70+(i>3)*68,1,p("M0-28 28 22H-28z",HOT)):c(56+(i%4)*70,70+(i>3)*68,25,LEAF)).join(""),
obvious:sky()+ground(190)+at(196,118,1.5,p("M-60 48Q-64-10-26-24 2-34 26-22 40-40 58-28 70-14 52-6 50 10 40 18V48H22V26H-22V48z","#9aa59e")+c(42,-18,3,INK,"")+line("M58-18Q74 0 62 22",INK,14)+line("M58-18Q74 0 62 22","#9aa59e",9)+p("M8-14Q22-10 20 6T0 8z",STONE))+person(58,140,{b:HOT,s:.95,r:"M17 8 40-2"})+line("M58 66V54M34 74 26 64M82 74 90 64",GOLD,5),
possibly:room(SKY,WOOD)+person(160,126,{b:LEAF,s:1.2,l:"M-17 8-40 4-46-8",r:"M17 8 40 4 46-8"})+txt(80,84,"?",52,HOT2)+txt(240,84,"?",52,HOT2)+txt(160,42,"50%",30),
sneak:flat("M0 0H320V240H0z","#46606a")+flat("M0 186H320V240H0z","#33454f")+line("M0 186H320",INK,3)+r(222,44,70,142,WOOD2,2)+flat("M222 44H240V186H222z","#ffe6a1")+person(130,132,{b:HOT,s:1.1,l:"M-17 8-36 0-42-12",r:"M17 8 36 0 42-12"})+[[60,196],[92,206]].map(([x,y])=>step(x,y,90,"#22343c")).join("")+say(150,16,58,34,"psiu",-1,"#fff",17),
swallow:room(WALL,WOOD)+face(110,104,1.15,{shut:1,mouth:"flat"})+p("M92 158H128V206H92z",SKIN)+at(110,184,1,r(-11,-6,22,12,HOT,6)+flat("M0-5H5Q11-5 11 0T5 5H0z","#fff"))+arrow("M146 166V188",146,202,90,HOT2)+at(230,124,1.1,p("M-26-34H26L20 38H-20z",GLASS)+flat("M-23-10H23L18 35H-18z","#5aa3b8")),
chew:room(PEACH,WOOD)+face(130,112,1.4,{mouth:0})+c(158,126,17,SKIN)+line("M114 138Q130 146 146 138",INK,5)+line("M196 104Q208 120 196 138M214 94Q232 120 214 148",HOT2,6)+at(256,160,1,p("M-26 16V-8Q-26-22 0-22T26-8V16z",WOOD)+p("M8-22Q0-8 12-4T26-8Q24-22 8-22z",PEACH,"")),
s25:flat("M0 0H320V240H0z","#d8c7a4")+flat("M0 180H320V240H0z",WOOD2)+line("M0 180H320",INK,3)+[[42,50,20,HOT,20,140],[44,118,15,LEAF,-60,30],[278,48,18,GOLD,90,200],[284,116,14,NIGHT,10,100]].map(([x,y,q,f,h,m])=>clock(x,y,q,f,h,m)).join("")+r(112,22,96,92,"#efe4c8",2,`stroke="#b9a67e" stroke-width="3" stroke-dasharray="6 5"`)+line("M88 214 108 122M124 214 116 122",INK,6)+[0,1,2].map(i=>line(`M${92+i*5} ${196-i*24}H${122-i*2}`,INK,5)).join("")+person(196,146,{b:LEAF,s:.95,long:1,l:"M-17 8-34-6-36-24"})+person(250,144,{b:NIGHT,s:.95,l:"M-17 8-32 14"})
});
A.add({scratch:A.kit.sky()+flat("M0 180H320V240H0z","#9aa59e")+line("M0 180H320",INK,3)+car(16,128,HOT,2.1).replace("scale(2.1 2.1)","scale(2.1 2.1)")+line("M150 146 214 158M156 158 222 170M168 134 226 146","#fff",5)});
})(typeof window!=="undefined"?window:globalThis);
