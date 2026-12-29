/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: ciência. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,at,c,flat,GOLD,ground,HOT,HOT2,INK,LEAF,line,p,r,sky,STONE,txt,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),el=(x,y,a,b,f,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${A.kit.S}${t?` transform="rotate(${t} ${x} ${y})"`:""}/>`,dot=(l,f,q=3)=>l.map(([x,y])=>c(x,y,q,f,"")).join(""),eye=(x,y,q=4)=>c(x,y,q,INK,""),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3),leaf=(x,y,a=0,k=1,f=LEAF)=>at(x,y,k,p("M0 0Q12-24 44-20 36 8 0 0z",f)+line("M8-4 30-14",INK,2),a);
A.add({
"m124:equation": bg("#3f6658")+r(12,12,296,204,"none",4,`stroke="${WOOD}" stroke-width="12"`)+txt(160,138,"2x + 3 = 7",50,"#fff")+line("M50 170H270",HOT,8),
"m124:geometry": bg("#fff6e6")+line("M40 200H280V60z",HOT,9)+r(254,174,26,26,"none",0,`stroke="${HOT}" stroke-width="6"`)+c(100,80,42,"none",`stroke="${HOT2}" stroke-width="7"`)+line("M100 80H142",HOT2,5)+line("M196 30 170 100M196 30 222 100",INK,9)+c(196,28,9,GOLD),
"m124:fraction": bg("#f3ead6")+c(108,120,72,"#ffd9b8")+p("M108 120V48A72 72 0 1 1 36 120z",HOT)+line("M108 48V192M36 120H180",INK,3)+txt(246,106,"3",62,HOT)+line("M212 122H280",INK,8)+txt(246,186,"4",62),
"m124:molecule": bg("#e8eef2")+line("M160 116 92 66M160 116 236 78M160 116 178 192M92 66 50 110",INK,12)+c(160,116,38,HOT)+c(92,66,24,HOT2)+c(236,78,26,"#8dbccb")+c(178,192,22,GOLD)+c(48,114,16,"#fff")+line("M138 100q6-12 18-12","#ffc9b8",6),
"m124:atom": bg("#e8eef2")+[0,60,120].map(a=>`<ellipse cx="160" cy="120" rx="104" ry="36" fill="none" stroke="${HOT}" stroke-width="7" transform="rotate(${a} 160 120)"/>`).join("")+c(160,120,18,HOT2)+c(150,110,9,GOLD)+[[264,120],[108,30],[108,210]].map(([x,y])=>c(x,y,11,"#8dbccb")).join(""),
"m124:bacteria": bg("#e8eef2")+c(160,120,106,"#dff1e4")+[[110,84,24],[200,96,-30],[150,160,60],[226,160,10]].map(([x,y,a],i)=>at(x,y,1.05,[...Array(5)].map((_,j)=>line(`M${-22+j*11}-16v-10M${-22+j*11} 16v10`,HOT2,3.5)).join("")+r(-32,-16,64,32,HOT,16)+(i===0?eye(-10,-2,3)+eye(8,-2,3)+line("M-6 6Q0 10 5 6",INK,2.4):dot([[-14,-2],[0,4],[14,-3]],HOT2,4)),a)).join("")+c(160,120,106,"none",`stroke="${INK}" stroke-width="7"`),
"m124:gravity": sky()+ground(200)+line("M30-10Q160 40 330-10",.1,.1)+line("M-10 40Q80 60 190 30",INK,15)+line("M-10 40Q80 60 190 30",WOOD2,9)+leaf(120,44,-30,1,"#5d9c4c")+leaf(60,50,20,.9,"#5d9c4c")+at(180,140,1.3,c(0,0,26,HOT)+leaf(2,-26,-20,.6,"#5d9c4c"))+line("M180 50V96",HOT,7,'stroke-dasharray="10 9"')+arrow("M262 60V160",262,178,90,GOLD),
"m124:laser": bg("#22343c")+at(76,124,1.2,r(-56,-22,86,44,"#5a6f75",6)+r(30,-12,20,24,STONE,2)+c(-34,0,8,HOT))+line("M136 124H288",HOT,16)+line("M136 124H288","#ffd9b8",5)+r(284,60,20,128,STONE,2)+line("M282 124 262 96M282 124 258 130M282 124 264 152",GOLD,5),
"m124:fossil": bg("#c9b08a")+p("M30 130Q30 40 130 36 250 20 290 100 300 190 210 212 60 230 30 130z","#a98f68")+line("M160 126Q176 110 188 128T158 158 120 124 164 78 222 128 160 190 86 128",HOT,18)+line("M196 92 212 74M218 128 240 128M196 164 210 184M150 184 146 206M106 164 88 178M98 118 76 112M126 80 114 62",HOT2,6),
"m124:vapor": table("#e4eee8")+p("M70 130H232V176Q232 206 204 206H98Q70 206 70 176z","#5a7a84")+line("M232 146H290",INK,16)+line("M232 146H290","#5a7a84",9)+el(151,130,81,15,INK)+[104,150,196].map((x,i)=>line(`M${x} 116q-22-18 0-38t0-38${i===1?" 0-24":""}`,HOT,12)).join(""),
"m124:mathematics": bg("#3f6658")+r(12,12,296,204,"none",4,`stroke="${WOOD}" stroke-width="12"`)+line("M64 74H112M88 50V98M210 74H258",HOT,12)+line("M68 146 108 186M108 146 68 186",HOT,12)+line("M210 166H258",HOT,12)+c(234,144,7,HOT,"")+c(234,188,7,HOT,"")+line("M160 36V196M40 120H280","#fff",3),
});
})(typeof window!=="undefined"?window:globalThis);
