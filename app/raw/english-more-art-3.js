/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 3. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,lens,HOT,HOT2,INK,c,flat,line,p}=A.kit;
A.add({
"m3:skin":flat("M0 0H320V240H0z","#dfeae3")+at(120,150,1,p("M-128 34Q-70-22 0-30Q50-38 96-62L122-96Q138-104 138-86L126-54Q170-84 184-80Q194-70 160-46Q200-60 200-46T158-18Q186-20 182-8T134 10Q80 32 20 40Q-60 56-128 98z",HOT))+[[34,164],[58,150],[84,152],[40,190],[70,178],[112,176]].map(([x,y])=>line(`M${x} ${y}l6-9`,HOT2,3)).join("")+lens(140,108,1.35,c(0,0,34,HOT,"")+[[-14,-12],[8,-18],[-20,8],[2,4],[18,2],[-4,20],[14,18]].map(([x,y])=>line(`M${x} ${y}q1-9 6-11`,INK,2.4)+c(x,y,2.2,HOT2,"")).join(""),70)
});
})(typeof window!=="undefined"?window:globalThis);
