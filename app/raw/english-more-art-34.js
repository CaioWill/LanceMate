/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 34. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{NIGHT,at,moon,GOLD,HOT,INK,LEAF,STONE,burst,c,flat,ground,line,p,sky,tree}=A.kit;
A.add({
"m34:ghost":flat("M0 0H320V240H0z",NIGHT)+moon(270,46,1)+flat("M0 206H320V240H0z","#46605a")+line("M0 206H320",INK,3)+p("M40 206V160Q40 138 60 138T80 160V206zM250 206V172Q250 154 267 154T284 172V206z","#7d8a88")+p("M98 196V104Q98 36 160 36T222 104V196L202 178 181 200 160 180 139 200 118 178z","#fff")+c(138,96,9,INK,"")+c(182,96,9,INK,"")+`<ellipse cx="160" cy="126" rx="11" ry="15" fill="${INK}"/>`+p("M100 124Q72 122 66 98Q86 92 102 104zM220 124Q248 122 254 98Q234 92 218 104z","#fff")+c(122,114,7,HOT,"")+c(198,114,7,HOT,""),
"m34:explosion":flat("M0 0H320V240H0z","#f4ecd8")+burst(160,118,108,HOT)+burst(160,118,70,GOLD)+burst(160,118,36,"#fff")+[[34,44,20],[286,40,-24],[28,196,50],[294,196,-40],[160,14,0]].map(([x,y,a])=>at(x,y,1,p("M-11-8 8-11 12 8-6 11z",STONE),a)).join("")+line("M58 66 46 56M264 62 274 52M54 180 42 188M268 180 280 188",INK,4),
"m34:snake":sky()+ground(168)+(()=>{const d="M36 206Q70 236 104 206T172 204 236 200Q270 176 236 150Q196 128 214 88";return line(d,INK,36)+line(d,HOT,29)+line(d,GOLD,7,'stroke-dasharray="3 21"');})()+p("M190 84Q190 44 222 40Q262 36 268 62Q268 86 236 98Q196 106 190 84z",HOT)+c(230,58,5.5,INK,"")+line("M264 72H284M284 72 296 64M284 72 296 80",INK,4)+line("M240 82Q254 80 262 72",INK,3)+tree(50,172,.8)+[[112,182],[280,206]].map(([x,y])=>line(`M${x} ${y}l-6-14M${x} ${y}v-18M${x} ${y}l7-13`,LEAF,4)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
