/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: formas e cores; a palavra de cor leva a cor de verdade. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,c,flat,g,GOLD,ground,HAIR,HILL,HOT,HOT2,INK,LEAF,line,p,r,scale,SKIN,sky,STONE,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,big=(d,f,w=15,k=INK)=>line(d,k,w)+line(d,f,w-6),dot=(l,f,q=3)=>l.map(([x,y])=>c(x,y,q,f,"")).join(""),eye=(x,y,q=4)=>c(x,y,q,INK,""),coco=(x,y,k=1,f=LEAF)=>at(x,y,k,p("M-5 0Q0-30-8-62L2-64Q8-30 7 0z",WOOD2)+[-165,-125,-55,-15].map(a=>at(-3,-64,1,p("M0 0Q20-18 44 4 22 2 0 6z",f),a+(a<-90?0:0))).join("")+c(-6,-58,4.5,WOOD)+c(3,-57,4.5,WOOD));
const Q=()=>bg("#f3ead6"),pd=(d,x="")=>p(d,HOT)+x,cam=(f,x="")=>bg("#e4eee8")+at(160,118,1.45,x+p("M-22-58Q0-44 22-58L46-48 76-6 54 12 44 0V66H-44V0L-54 12-76-6-46-48z",f)+line("M-20-54Q0-38 20-54",INK,4)),pano=(f,x="")=>cam(f,x);
A.add({
"m96:triangle": Q()+pd("M160 34 258 202H62z"),
"m96:rectangle": Q()+r(40,66,240,108,HOT,0),
"m96:oval": Q()+el(160,120,112,72,HOT),
"m96:cube": Q()+at(160,120,1.35,p("M-52-22 0-50 52-22 0 6z","#f29a78")+p("M-52-22 0 6V62L-52 34z",HOT)+p("M52-22 0 6V62L52 34z",HOT2)),
"m96:sphere": Q()+el(160,212,66,9,STONE,0,"")+c(160,118,84,HOT)+`<ellipse cx="160" cy="118" rx="84" ry="24" fill="none" stroke="${HOT2}" stroke-width="5"/>`+c(128,82,15,"#ffc9b8",""),
"m96:cone": Q()+p("M160 26 240 184Q160 226 80 184z",HOT)+line("M84 184Q160 150 236 184",HOT2,4,'stroke-dasharray="8 7"')+line("M150 66 116 168","#ffc9b8",7),
"m96:cylinder": Q()+p("M92 62V182Q160 224 228 182V62z",HOT)+el(160,62,68,24,"#f29a78")+line("M112 96V170","#ffc9b8",7),
"m96:hexagon": Q()+pd("M160 28 242 74V166L160 212 78 166V74z"),
"m96:spiral": Q()+line("M160 122Q174 108 184 124T160 150 124 122 162 82 212 124 158 180 92 120 164 48 246 124 180 208",HOT,13),
"m96:zigzag": Q()+line("M24 160 68 80 112 160 156 80 200 160 244 80 292 160",HOT,16),
"m96:dot": bg("#fff6e6")+line("M40 190H280",STONE,4)+c(160,130,20,HOT,"")+arrow("M160 40V84",160,96,90,GOLD),
"m96:curve": bg(HILL)+line("M80 270Q80 190 170 170T236 70 130 40 60-10",INK,54)+line("M80 270Q80 190 170 170T236 70 130 40 60-10",HOT,46)+line("M80 270Q80 190 170 170T236 70 130 40 60-10","#fff",5,'stroke-dasharray="16 13"')+at(274,164,1,line("M0 60V0",INK,6)+p("M0-34 32-2 0 30-32-2z",GOLD)+line("M-6 16V2Q-6-6 6-6V-18",INK,5)),
"m96:stripe": cam("#fff")+at(160,118,1.45,line("M-42-34H42M-43-12H43M-43 10H43M-43 32H43M-43 54H43",HOT,9)+line("M-60-28-70-14M60-28 70-14",HOT,.1)),
"m96:turquoise": bg("#3fc1b8")+line("M20 60q18-14 36 0t36 0M180 40q18-14 36 0t36 0M40 200q18-14 36 0t36 0M210 190q18-14 36 0t36 0","#a5e6df",6)+p("M96 150Q110 96 160 100T226 146 190 190 122 188 96 150z","#f0dfb4")+at(160,142,.75,coco?coco(0,0,1):""),
"m96:beige": bg("#f7f4ec")+at(160,120,1.4,p("M-22-68H22L50-56 62 34 42 38 36-10 44 74H-44L-36-10-42 38-62 34-50-56z","#dcc7a1")+p("M-22-68-34-44-6-22 0-40 6-22 34-44 22-68 0-56z","#c9b088")+line("M0-22V74",INK,3)+line("M-40 10H40",INK,12)+line("M-40 10H40","#c9b088",7)+dot([[-9,-8],[-9,30],[-9,50],[9,-8],[9,30],[9,50]],"#7d6a48",3)),
"m96:maroon": bg("#f7efe9")+at(160,116,1.45,p("M-22-58Q0-44 22-58L46-48 82 40 58 50 44 10V66H-44V10L-58 50-82 40-46-48z","#7a1f33")+line("M-20-52Q0-36 20-52M-42 58H42M-78 36-60 44M78 36 60 44","#571322",6)+line("M-14-20V46M0-16V46M14-20V46","#9c3a50",3)),
"m96:navy-blue": bg("#eef0f4")+at(160,122,1.4,p("M-20-72H20L0-20z","#fff")+p("M-5-62H5L8-22 0-10-8-22z",HOT)+p("M-22-72-52-58-60 80H-2L0-6z","#1f2f5c")+p("M22-72 52-58 60 80H2L0-6z","#1f2f5c")+p("M-22-72-36-34-20-30 0-4zM22-72 36-34 20-30 0-4z","#2f4480")+c(-6,20,3,GOLD)+c(-6,40,3,GOLD)+line("M-40 26H-20M20 26H40","#5a70ad",4)),
"m96:diagonal": Q()+r(56,36,208,168,"#fff",0)+line("M56 204 264 36",HOT,14),
"m96:checkered": cam("#fff")+at(160,118,1.45,[0,1,2,3,4].map(j=>[0,1,2,3].map(i=>(i+j)%2?"":r(-42+i*21,-32+j*19,21,19,HOT,0,"")).join("")).join("")+p("M-44-32V66H44V-32","none")),
"m96:spotted": bg("#dfeae3")+ground(196)+at(156,128,1.35,p("M50-8Q78-20 74-44",INK,"").replace(/fill="[^"]+"/,'fill="none"')+line("M50-4Q80-16 74-46",INK,13)+line("M50-4Q80-16 74-46","#fff",7)+[-32,-16,28,44].map(x=>r(x-6,20,13,36,"#fff",5)).join("")+r(-44,-22,100,50,"#fff",22)+p("M-84-40Q-84-62-58-64T-28-40-36-10-62-6-88-14-96-28z","#fff")+p("M-46-60Q-22-62-24-26-38-22-44-38z",HOT)+eye(-66,-42,3.4)+c(-94,-28,6,INK)+c(-20,-4,8,HOT,"")+c(6,8,10,HOT,"")+c(28,-10,7,HOT,"")+c(42,8,8,HOT,"")+c(-4,-14,5,HOT,"")+c(-30,14,6,HOT,"")+c(-60,-56,.1,HOT)),
"m96:hollow": sky()+ground(200)+p("M84 216Q104 170 98-10H222Q214 170 238 216 196 204 160 214 122 204 84 216z",WOOD2)+line("M118 20V90M206 10V80M122 170 116 196M204 164 208 196","#7d5f3c",5)+el(160,118,38,52,INK)+el(160,118,38,52,"none",0,`stroke="${HOT}" stroke-width="10"`)+at(160,140,.8,p("M-24 26Q-30-26-20-34L-8-26H8L20-34Q30-26 24 26z",WOOD)+c(-10,-12,9,"#fff")+c(10,-12,9,"#fff")+eye(-10,-12,4)+eye(10,-12,4)+p("M-4-4H4L0 5z",GOLD)),
"m96:symmetrical": bg("#dfeae3")+at(160,120,1.5,p("M-6-6Q-34-66-76-50-80-6-40 6-70 14-56 44-26 58-6 16z",HOT)+p("M6-6Q34-66 76-50 80-6 40 6 70 14 56 44 26 58 6 16z",HOT)+c(-50,-24,11,GOLD)+c(50,-24,11,GOLD)+c(-38,28,8,GOLD)+c(38,28,8,GOLD)+el(0,6,7,28,INK)+line("M-3-20Q-12-40-22-44M3-20Q12-40 22-44",INK,4))+line("M160 8V232",INK,4,'stroke-dasharray="10 9"'),
"m96:vertical": Q()+line("M160 28V212",HOT,17)+line("M40 212H280",STONE,4),
"m96:horizontal": Q()+line("M36 120H284",HOT,17)+line("M40 30V210",STONE,4),
"m96:upside-down": bg("#cfe3ea")+line("M-10 26H330",INK,17)+line("M-10 26H330",WOOD2,10)+`<g transform="translate(160 96) scale(1.35 -1.35)">${line("M-10 38-10 52M10 38 10 52","#4b5f63",15)+p("M-20 38V4Q-20-6-8-6H8Q20-6 20 4V38z",HOT)+c(0,-24,18,SKIN)+p("M-19-27C-22-54 22-54 19-27 10-38-8-39-19-27z",HAIR)+eye(-6,-24,2.2)+eye(7,-24,2.2)+line("M-6-14Q0-8 7-14",INK,2.6)+big("M-18 2-34-34",HOT,13)+big("M18 2 34-34",HOT,13)}</g>`+arrow("M270 80Q300 130 262 172",254,178,140,GOLD),
});
})(typeof window!=="undefined"?window:globalThis);
