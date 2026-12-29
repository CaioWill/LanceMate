/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: medidas. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,c,flat,HOT,HOT2,INK,LEAF,line,p,r,txt,WALL,WOOD,WOOD2}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3),leaf=(x,y,a=0,k=1,f=LEAF)=>at(x,y,k,p("M0 0Q12-24 44-20 36 8 0 0z",f)+line("M8-4 30-14",INK,2),a);
A.add({
"m113:percent": bg("#f3ead6")+c(104,82,32,"none",`stroke="${HOT}" stroke-width="20"`)+c(216,162,32,"none",`stroke="${HOT}" stroke-width="20"`)+line("M222 48 98 196",HOT,20),
"m113:pile": table("#e4eee8")+[[160,196,130],[166,176,112],[154,156,118],[164,136,96],[156,116,104],[162,96,88],[156,76,80]].map(([x,y,w],i)=>r(x-w/2,y-10,w,20,i%2?HOT2:HOT,3)+line(`M${x-w/2+14} ${y}h${w*.4}`,"#ffd9b8",3.5)).join(""),
"m113:bunch": bg("#e4eee8")+line("M160 18V52",WOOD2,11)+leaf(164,44,-10,1.4,"#5d9c4c")+[[112,76],[144,72],[176,72],[208,76],[128,104],[160,102],[192,104],[144,134],[176,134],[128,132],[192,132],[160,162],[142,162],[178,162],[160,192]].map(([x,y])=>c(x,y,19,HOT)+line(`M${x-8} ${y-4}q2-8 9-9`,"#ffc9b8",3.5)).join(""),
"m113:width": table("#e4eee8")+r(50,60,220,96,WOOD2,3)+r(62,72,196,72,WOOD,2)+line("M66 194H254",HOT,10)+p("M46 194 74 178V210z",HOT)+p("M274 194 246 178V210z",HOT)+line("M42 172V216M278 172V216",HOT2,6),
"m113:liquid": table("#e4eee8")+p("M112 20 176 34 168 78 100 64z","#eef7f8")+line("M104 66Q96 130 120 190",HOT,20)+p("M36 206Q40 184 90 190 140 178 180 192 250 186 280 206 270 226 190 222 100 230 36 206z",HOT)+line("M80 204H130M190 208H230","#ffc9b8",6),
"m113:liter": table("#e4eee8")+at(150,122,1.45,r(-13,-78,26,14,HOT2,3)+p("M-12-64H12V-46Q36-36 36-12V60Q36 68 28 68H-28Q-36 68-36 60V-12Q-36-36-12-46z","#eef7f8")+p("M-36-14H36V60Q36 68 28 68H-28Q-36 68-36 60z",HOT,"")+p("M-12-64H12V-46Q36-36 36-12V60Q36 68 28 68H-28Q-36 68-36 60V-12Q-36-36-12-46z")+txt(0,38,"1 L",34,"#fff")),
"m113:kilogram": table("#e4eee8")+at(160,128,1.5,c(0,-46,15,"none",`stroke="${INK}" stroke-width="15"`)+c(0,-46,15,"none",`stroke="${HOT2}" stroke-width="9"`)+p("M-34-32H34L52 50H-52z",HOT)+txt(0,26,"1 kg",34,"#fff")),
});
})(typeof window!=="undefined"?window:globalThis);
