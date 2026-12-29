/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos de palavras mais usadas, conjunto 16. O que está em coral é a palavra; onde o coral ensinaria errado, vai a cor de verdade. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{at,house,GOLD,HILL,HOT,HOT2,INK,LEAF,SKIN,STONE,WOOD2,c,car,flat,ground,line,p,person,r,sky,tree}=A.kit;
const wave=(l,f="#fff")=>l.map(([x,y])=>line(`M${x} ${y}q9-10 18 0t18 0`,f,4)).join("");
const crown=(x,y,k,f=GOLD)=>at(x,y,k,p("M-24 12-28-16-12-2 0-22 12-2 28-16 24 12z",f));
const castle=(x,y,k,f)=>at(x,y,k,r(-60,-70,120,70,f,2)+p("M-60-70V-84H-44V-76H-28V-84H-12V-76H12V-84H28V-76H44V-84H60V-70z",f)+[-74,74].map(a=>r(a-18,-104,36,104,f,2)+p(`M${a-24}-104L${a}-142L${a+24}-104z`,f)+r(a-5,-86,10,18,INK,5,"")).join("")+p("M-16 0V-28Q-16-46 0-46T16-28V0z",INK));
A.add({
"m16:bay":flat("M0 0H320V240H0z",HILL)+flat("M58-4Q66 40 44 82Q26 150 100 188Q160 214 224 186Q292 150 272 84Q250 40 262-4z","#6fb0c8")+line("M58-6Q66 40 44 82Q26 150 100 188Q160 214 224 186Q292 150 272 84Q250 40 262-6",INK,20)+line("M58-6Q66 40 44 82Q26 150 100 188Q160 214 224 186Q292 150 272 84Q250 40 262-6",HOT,14)+wave([[96,30],[186,22],[80,92],[204,78],[120,164],[178,156]])+at(146,104,.8,p("M-34 0H34L22 18H-24z",WOOD2)+line("M0 0V-50",INK,4)+p("M4-48V-8H34z","#fff"))+at(214,132,.5,p("M-34 0H34L22 18H-24z",WOOD2)+line("M0 0V-50",INK,4)+p("M4-48V-8H34z","#fff"))+tree(20,100,.5)+tree(296,96,.55)+tree(28,208,.6)+tree(292,214,.6)+tree(20,40,.4)+house(136,206,{s:.3})+house(190,204,{s:.28}),
"m16:fuel":sky()+flat("M0 200H320V240H0z","#9aa59e")+line("M0 200H320",INK,3)+car(168,152,LEAF,1.12)+r(38,54,84,146,HOT,8)+r(50,68,60,40,"#fff",4)+at(80,88,.55,p("M0-28Q24 4 24 16A24 24 0 0 1-24 16Q-24 4 0-28z",HOT))+line("M52 124H108M52 138H108",HOT2,5)+r(28,194,104,14,STONE,3)+line("M122 84Q148 84 146 118V150Q148 168 162 164Q174 160 174 146",INK,11)+line("M122 84Q148 84 146 118V150Q148 168 162 164Q174 160 174 146",HOT,5)+at(180,146,1,r(-12,-8,24,15,INK,4)),
"m16:prince":sky()+ground(200)+castle(236,196,.72,STONE)+at(112,104,1.2,p("M-22 0H22L42 76Q0 90-42 76z",HOT))+person(112,104,{s:1.2,b:"#fff",k:SKIN,l:"M-17 8-30 34",r:"M17 8 32 30"})+at(112,104,1.2,p("M-22-2Q0 10 22-2L18 10Q0 20-18 10z",HOT)+c(0,10,4,GOLD))+crown(112,58,.86,HOT)+at(196,206,.62,p("M-26 12Q-30-14 0-14T26 12z","#6f9f5f")+c(-10,-16,8,"#6f9f5f")+c(10,-16,8,"#6f9f5f")+c(-10,-17,3,INK,"")+c(10,-17,3,INK,"")+line("M-10-2Q0 5 10-2",INK,3))
});
})(typeof window!=="undefined"?window:globalThis);
