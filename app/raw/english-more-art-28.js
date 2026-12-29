/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 28. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{txt,at,house,GLASS,GOLD,HILL,HOT,INK,LEAF,STONE,WOOD,WOOD2,arrow,c,cloud,flat,ground,line,p,r,sky,tree}=A.kit;
const mount=(x,y,w,h,f)=>p(`M${x-w/2} ${y}L${x} ${y-h}L${x+w/2} ${y}z`,f);
A.add({
"m28:mount":flat("M0 0H320V240H0z","#dfeae3")+mount(44,206,150,74,STONE)+mount(284,206,140,64,STONE)+p("M14 210 142 44Q160 26 178 44L306 210z",HOT)+p("M106 90 142 44Q160 26 178 44L214 90 196 82 180 102 160 84 142 104 126 84z","#fff")+line("M160 34V8",INK,4)+p("M160 8H186L178 16 186 24H160z",GOLD)+cloud(72,132,"#fff",.55)+cloud(258,118,"#fff",.5)+ground(208)+tree(50,214,.4)+tree(274,214,.4)+line("M112 188 142 158 130 138 158 116",'#fff',4,'stroke-dasharray="1 9"'),
"m28:gear":flat("M0 0H320V240H0z","#4b5f63")+r(34,30,252,196,STONE,18)+p("M84 214 104 156H216L236 214z",INK)+line("M160 184 178 112",INK,19)+line("M160 184 178 112",STONE,12)+c(182,86,45,HOT)+line("M162 70V102M182 70V102M202 70V102M162 86H202",'#fff',5)+[["1",160,66],["3",182,66],["5",204,66],["2",160,116],["4",182,116]].map(([s,x,y])=>txt(x,y,s,13,"#fff")).join("")+arrow("M92 128V74",92,68,-90)+arrow("M262 74V128",262,134,90),
"m28:railway":sky()+flat("M0 92H320V240H0z",HILL)+line("M0 92H320",INK,3)+mount(70,92,120,46,STONE)+house(216,96,{s:.56})+house(24,104,{s:.5})+(()=>{const d="M-10 226Q110 220 150 178T250 170 330 132";return line(d,INK,42)+line(d,WOOD,36)+line(d,WOOD2,36,'stroke-dasharray="7 13" stroke-linecap="butt"').replace('stroke-linecap="round"',"")+line("M-10 214Q104 208 142 168T246 158 330 121M-10 238Q118 232 160 190T256 182 330 144",HOT,6);})()+at(176,150,.0001,"")+tree(120,150,.4)+tree(290,226,.6)+at(64,186,.62,p("M-100-40H60Q96-40 104 6V22H-100z",LEAF)+[0,1,2].map(i=>r(-88+i*44,-26,32,24,GLASS,3)).join("")+p("M52-26H64Q80-24 86-2H52z",GLASS)+[-76,-40,20,62].map(q=>c(q,26,11,INK,"")).join(""),-6)
});
})(typeof window!=="undefined"?window:globalThis);
