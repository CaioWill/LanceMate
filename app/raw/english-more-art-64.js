/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: números. O que está em coral é a palavra. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{c,flat,g,GOLD,HOT,INK,LEAF,line,PAPER,person,r,SKIN2,STONE,txt,WALL,WOOD}=A.kit;
const bg=(f=WALL)=>flat("M0 0H320V240H0z",f),table=(w=WALL,y=178,f=WOOD)=>bg(w)+flat(`M0 ${y}H320V240H0z`,f)+line(`M0 ${y}H320`,INK,3);
const SEA="#cfe0d6",num=n=>bg(SEA)+`<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${txt(160,n>9?122:128,n,n>9?112:124,HOT)}</g>`;
const pips=n=>num(n)+[...Array(n)].map((_,i)=>{const a=n>10?10:n,row=i<a?0:1,m=row?n-10:a;return c(160+(i-row*10-(m-1)/2)*26,n>10?168+row*32:184,9,GOLD);}).join("");
const tens=n=>num(n)+[...Array(n/10)].map((_,i)=>{const x=160+(i-(n/10-1)/2)*31;return r(x-10,150,20,72,GOLD,3)+line([1,2,3,4,5,6,7,8,9].map(j=>`M${x-10} ${150+j*7.2}h20`).join(""),INK,1.5);}).join("");
const podium=(a,b,d)=>table(SEA,214,STONE)+r(50,146,74,68,b,3)+r(124,110,74,104,a,3)+r(198,166,74,48,d,3)+txt(87,192,2,34)+txt(161,166,1,40)+txt(235,203,3,30)+person(87,96,{half:1,b:"#8dbccb"})+person(161,60,{half:1,b:LEAF,k:SKIN2})+person(235,116,{half:1,b:GOLD,long:1});
A.add({
"m64:one": pips(1),
"m64:two": pips(2),
"m64:three": pips(3),
"m64:four": pips(4),
"m64:five": pips(5),
"m64:six": pips(6),
"m64:seven": pips(7),
"m64:eight": pips(8),
"m64:nine": pips(9),
"m64:ten": pips(10),
"m64:eleven": pips(11),
"m64:thirteen": pips(13),
"m64:fourteen": pips(14),
"m64:sixteen": pips(16),
"m64:seventeen": pips(17),
"m64:eighteen": pips(18),
"m64:nineteen": pips(19),
"m64:forty": tens(40),
"m64:fifty": tens(50),
"m64:sixty": tens(60),
"m64:seventy": tens(70),
"m64:eighty": tens(80),
"m64:ninety": tens(90),
"m64:first": podium(HOT,PAPER,PAPER),
"m64:third": podium(PAPER,PAPER,HOT),
});
})(typeof window!=="undefined"?window:globalThis);
