/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 12. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,house,HILL,HOT,INK,WOOD2,flat,line,p,tree}=A.kit;
const wave=(l,f="#fff")=>l.map(([x,y])=>line(`M${x} ${y}q9-10 18 0t18 0`,f,4)).join("");
A.add({
"m12:coast":flat("M0 0H320V240H0z","#6fb0c8")+flat("M0 0H168Q128 44 160 76T146 138Q196 160 172 196T206 240H0z",HILL)+line("M168-6Q128 44 160 76T146 138Q196 160 172 196T206 246",INK,22)+line("M168-6Q128 44 160 76T146 138Q196 160 172 196T206 246",HOT,16)+wave([[212,56],[262,92],[220,132],[270,168],[236,206],[262,28]])+tree(44,74,.6)+tree(84,62,.5)+tree(56,214,.6)+house(56,112,{s:.5})+at(268,132,.55,p("M-34 0H34L22 18H-24z",WOOD2)+line("M0 0V-50",INK,4)+p("M4-48V-8H34z","#fff"))
});
})(typeof window!=="undefined"?window:globalThis);
