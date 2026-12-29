/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: verbos de duas palavras. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{arrow,flat,GOLD,ground,HOT,HOT2,line,p,person,r,STONE,WALL}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f);
A.add({
"m126:put-together": bg("#e4eee8")+p("M30 70H140V96Q168 90 168 120T140 144V190H30z",HOT)+p("M292 60H196V88Q224 84 224 112T196 136V180H292z",HOT2)+arrow("M250 210H190",178,210,180,GOLD),
"m126:stand-out": bg("#dfe6ee")+ground(204)+[50,105,215,270].map(x=>person(x,136,{s:.85,b:STONE,k:"#d9d5cc",h:"#94a1a4"})).join("")+person(160,104,{s:1.2,b:HOT,l:"M-17 8 -32 -20",r:"M17 8 32 -20"})+line("M160 26V10M196 36 208 22M124 36 112 22",GOLD,7),
});
})(typeof window!=="undefined"?window:globalThis);
