/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 4. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GOLD,HAIR,HOT,INK,LEAF,PEACH,SKIN,SKIN2,SKY,STONE,WOOD,c,car,flat,g,ground,heart,line,p,person,r,room,sky}=A.kit;
const GREY="#b9bfae";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const dog=(x,y,f,k=1)=>at(x,y,k,line("M-38-4Q-52-14-48-30",f,9)+p("M-40 34V-2Q-40-14-26-14H14V-34Q16-48 32-48Q46-48 50-36L64-32Q66-18 50-16H42V34H30V12H-26V34z",f)+p("M18-46Q8-40 10-22Q20-18 24-30z",INK,"")+c(38,-35,2.8,INK,"")+c(63,-28,4,INK,""));
const cat=(x,y,f,k=1)=>at(x,y,k,line("M16 28Q42 26 36 2",f,8)+p("M-20 34Q-26-6-6-12H6Q26-6 20 34z",f)+p("M-17-22-16-46-4-36H4L16-46 17-22Q14-4 0-4T-17-22z",f)+c(-6,-24,2.4,INK,"")+c(6,-24,2.4,INK,"")+line("M-3-16 0-13 3-16M-10-16-24-18M10-16 24-18",INK,2));
const eyes=(y=116)=>c(132,y,7,INK,"")+c(188,y,7,INK,"");
/* árvore curta: só quem importa para a palavra, grande o bastante para ler em 145 px */
const me=(x,y,k=.95)=>person(x,y,{b:GOLD,s:k,half:1})+say(x,y+34*k,"me",21*k);
const up=(h,o={})=>sky()+ground(222)+line("M96 62H224M160 62V126",INK,5)+person(96,60,{b:h.includes("father")?HOT:STONE,s:.98,half:1,...o})+person(224,60,{b:h.includes("mother")?HOT:STONE,s:.98,half:1,long:1,...o})+me(160,172);
const side=(o)=>sky()+ground(222)+line("M124 40H196M160 40V104M88 134V104H232V134",INK,5)+person(124,40,{b:STONE,s:.66,half:1})+person(196,40,{b:STONE,s:.66,half:1,long:1})+me(88,166,1.02)+person(232,166,{b:HOT,s:1.02,half:1,...o});
const old=(h)=>sky()+ground(232)+line("M100 44H220M160 44V196",INK,5)+person(100,48,{b:h==="m"?HOT:STONE,s:.84,half:1,h:"#fff"})+person(220,48,{b:h==="f"?HOT:STONE,s:.84,half:1,h:"#fff",long:1})+person(160,120,{b:STONE,s:.62,half:1})+me(160,194,.72);
const elders=line("M132 26H188M160 26V66M88 66H232V84M88 66V84",INK,5)+person(132,28,{b:STONE,s:.5,half:1,h:"#fff"})+person(188,28,{b:STONE,s:.5,half:1,h:"#fff",long:1});
const besides=(o)=>sky()+ground(228)+elders+line("M88 110V150",INK,5)+person(88,100,{b:STONE,s:.72,half:1,long:!o.long,k:o.k})+person(232,104,{b:HOT,s:.9,half:1,...o})+me(88,180,.84);
const kin2=(hot,w)=>{const M=(n,x,y,o={})=>person(x,y,{s:1.02,half:1,b:hot===n?HOT:n==="me"?GOLD:GREY,...o});return sky()+line("M100 72H220M160 72V126M100 126H220M100 126V150M220 126V150",INK,5)+M("me",100,58,{h:"#7a4a2c",long:w})+M(w?"husband":"wife",220,58,{long:!w,k:SKIN2})+M("son",100,182)+M("daughter",220,182,{long:1})+say(100,90,"me",18);};
A.add({
family:sky()+ground()+person(66,112,{b:HOT,s:1.08,k:SKIN2})+person(124,116,{b:HOT,s:1.04,long:1})+person(182,142,{b:HOT,s:.72})+person(226,150,{b:HOT,s:.62,long:1})+person(272,116,{b:HOT,h:"#fff",s:1}),
mother:up(["mother"]),father:up(["father"]),parents:up(["mother","father"]),
brother:side({}),sister:side({long:1}),
son:kin2("son"),daughter:kin2("daughter"),
baby:room(SKY,WOOD)+p("M72 186Q70 120 128 118H200Q246 122 246 186z",HOT)+c(120,96,46,SKIN)+c(104,94,4.5,INK,"")+c(136,94,4.5,INK,"")+line("M108 114Q120 126 132 114",INK,4)+line("M112 52Q124 38 130 54",HAIR,5)+c(84,186,13,SKIN)+c(152,188,13,SKIN)+c(240,186,14,SKIN)+c(276,170,17,GOLD),
grandmother:old("f"),grandfather:old("m"),
uncle:besides({k:SKIN2}),aunt:besides({long:1,k:SKIN}),
cousin:sky()+ground(228)+elders+line("M88 110V150M232 110V150",INK,5)+person(88,100,{b:STONE,s:.72,half:1})+person(232,100,{b:STONE,s:.72,half:1,long:1})+me(88,180,.84)+person(232,180,{b:HOT,s:.84,half:1}),
"husband":room(PEACH,WOOD)+person(102,126,{b:HOT,s:1.25,k:SKIN2,r:"M17 8 34 16 46 22"})+person(212,126,{b:STONE,s:1.25,long:1,k:SKIN2,l:"M-17 8-34 16-46 22"})+heart(157,58,1)+c(148,204,14,"none",`stroke="${INK}" stroke-width="9"`)+c(148,204,14,"none",`stroke="${GOLD}" stroke-width="5"`)+c(168,204,14,"none",`stroke="${INK}" stroke-width="9"`)+c(168,204,14,"none",`stroke="${GOLD}" stroke-width="5"`),
"wife":room(PEACH,WOOD)+person(102,126,{b:STONE,s:1.25,r:"M17 8 34 16 46 22"})+person(212,126,{b:HOT,s:1.25,long:1,l:"M-17 8-34 16-46 22"})+heart(157,58,1)+c(148,204,14,"none",`stroke="${INK}" stroke-width="9"`)+c(148,204,14,"none",`stroke="${GOLD}" stroke-width="5"`)+c(168,204,14,"none",`stroke="${INK}" stroke-width="9"`)+c(168,204,14,"none",`stroke="${GOLD}" stroke-width="5"`),
dog:sky()+ground()+dog(150,136,HOT,1.76),
cat:room()+cat(156,136,HOT,1.92),
car:sky()+flat("M0 176H320V240H0z","#9aa59e")+line("M0 176H320",INK,3)+car(48,112,HOT,1.75),
hair:sky()+p("M84 240Q88 200 160 200T236 240z",LEAF)+p("M66 226Q48 28 160 28T254 226Q232 240 214 214V110H106V214Q88 240 66 226z",HOT)+c(160,122,60,SKIN)+p("M100 116Q100 62 160 62T220 116Q196 82 160 84T100 116z",HOT)+eyes(126)+line("M142 152Q160 166 178 152",INK,5),
eye:flat("M0 0H320V240H0z",SKIN)+p("M34 126Q160 14 286 126Q160 226 34 126z","#fff")+c(160,120,50,HOT)+c(160,120,23,INK,"")+c(174,106,8,"#fff","")+line("M70 72 54 50M112 48 102 24M160 40V14M208 48 218 24M250 72 266 50",INK,7),
long:room()+g("translate(26 66)",r(0,0,226,34,HOT,3)+p("M226 0 266 17 226 34z",WOOD)+r(-6,0,24,34,STONE,4))+g("translate(26 146)",r(0,0,50,34,GREY,3)+p("M50 0 90 17 50 34z",WOOD)+r(-6,0,24,34,STONE,4)),
blue:room()+p("M66 118Q52 54 118 56Q150 22 198 50Q268 50 256 114Q272 168 206 174Q170 206 124 180Q58 178 66 118z","#2f7fc1"),
brown:room()+p("M66 118Q52 54 118 56Q150 22 198 50Q268 50 256 114Q272 168 206 174Q170 206 124 180Q58 178 66 118z","#7b4a2b"),
black:room()+p("M66 118Q52 54 118 56Q150 22 198 50Q268 50 256 114Q272 168 206 174Q170 206 124 180Q58 178 66 118z","#141414")
});
})(typeof window!=="undefined"?window:globalThis);
