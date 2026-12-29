/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 38. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{HOT,INK,SKIN,flat,line,p}=A.kit;
A.add({
"m38:lip":flat("M0 0H320V240H0z",SKIN)+line("M138 34Q132 66 142 72Q160 82 178 72Q188 66 182 34",INK,4)+line("M160 84V100",INK,3)+p("M48 148Q96 118 134 108Q148 104 160 116Q172 104 186 108Q224 118 272 148Q216 142 160 148Q104 142 48 148z",HOT)+p("M48 148Q104 142 160 148Q216 142 272 148Q232 202 160 204T48 148z",HOT)+line("M48 148Q104 142 160 148Q216 142 272 148",INK,5)+line("M112 176Q158 190 206 176",'#f7a48f',7)+line("M130 224Q160 234 190 224",INK,3)
});
})(typeof window!=="undefined"?window:globalThis);
