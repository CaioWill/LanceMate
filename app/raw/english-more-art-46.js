/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos das palavras do dia a dia: partes do corpo. As outras palavras deste conjunto não têm imagem: o cartão mostra a palavra em português. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{HAIR,HOT,HOT2,INK,LEAF,SKIN,SKIN2,STONE,WOOD,arrow,at,c,face,g,line,p,person,r,room}=A.kit;
const bust=(s="",b=LEAF,k=SKIN)=>at(160,196,1.5,p("M-62 60V22Q-60 2-34-2H34Q60 2 62 22V60z",b)+r(-15,-24,30,30,k,6)+s);
A.add({
"m46:head":room()+bust()+face(160,104,1.6,{k:HOT,h:HOT2})+line("M66 52 48 40M254 52 272 40M60 104H40M260 104H280",HOT2,6),
"m46:face":room()+bust()+at(160,108,1.6,p("M-46-14Q-48-62 0-62T46-14V20H-46z",HAIR)+p("M-36-14Q-34-38 0-38T36-14V8Q36 46 0 46T-36 8z",HOT)+c(-14,-6,4.5,INK,"")+c(14,-6,4.5,INK,"")+line("M-13 20Q0 32 13 20",INK,4)+line("M0 0V10",HOT2,4)),
"m46:nose":room()+bust()+face(160,110,1.65,{mouth:0})+line("M142 162Q160 174 178 162",INK,6)+at(160,110,1.55,p("M-4-12Q0-15 4-12Q6 0 11 5Q15 13 7 15Q0 18-7 15Q-15 13-11 5Q-6 0-4-12z",HOT)),
"m46:mouth":room()+bust("",STONE,SKIN2)+face(160,106,1.75,{k:SKIN2,mouth:0})+at(160,146,1.75,p("M-22-6Q-8-13 0-8Q8-13 22-6Q14 14 0 14T-22-6z",HOT)+p("M-15-4H15Q8 3 0 3T-15-4z","#fff",`stroke="${INK}" stroke-width="1.8"`)),
"m46:ear":room()+bust()+at(108,108,1.75,p("M0-20Q-24-26-22 0T-2 18z",HOT)+line("M-6-8Q-14-10-13 0T-5 8",HOT2,3.5))+at(212,108,1.75,p("M0-20Q24-26 22 0T2 18z",HOT)+line("M6-8Q14-10 13 0T5 8",HOT2,3.5))+face(160,106,1.75),
"m46:arm":room()+at(118,128,1.6,p("M-40 72V14Q-38-4-16-6H16Q38-4 40 14V72z",LEAF)+r(-10,-20,20,20,SKIN,4))+face(118,72,.95)+line("M168 142 232 178 262 104",INK,35)+line("M168 142 232 178 262 104",HOT,28)+at(266,86,.62,A.kit.palm(0,0,1,14)),
"m46:finger":room()+at(150,142,1.5,p("M-34-6Q-34-18-22-18H32V34Q32 50 14 50H-14Q-34 50-34 32z",SKIN)+[[-8,-22],[8,-20],[24,-16]].map(([x,y])=>r(x-1,y,16,30,SKIN,8)).join("")+r(-28,-76,17,72,HOT,8.5)+p("M-24-66Q-24-72-19.5-72T-15-66V-60H-24z","#fff",`stroke="${INK}" stroke-width="1.8"`)+p("M-34 12Q-52 4-46 22Q-38 38-22 36",SKIN)+r(-26,48,50,26,LEAF,4))+line("M108 20 96 10M144 20 156 10",HOT2,6),
"m46:foot":room()+at(150,112,1.5,p("M-46-62H-8L-4-4Q20 4 52 10Q74 16 72 32Q70 40 58 40H-34Q-52 40-52 22z",HOT)+line("M46 40V30M56 40V30M66 38V31",HOT2,3.5)+line("M-40 14Q-34 24-22 24",HOT2,3.5)+p("M-52-86H-2L-6-52H-50z",LEAF)),
"m46:knee":room()+line("M34 122H150L176 214",INK,51)+line("M34 122H150L176 214",SKIN,44)+line("M20 122H88",INK,64)+line("M20 122H86",LEAF,57)+c(150,126,29,HOT)+line("M140 118Q150 110 162 118",HOT2,4)+line("M192 92 206 80M200 118H218M168 80 172 62",HOT2,6)+p("M154 212H196Q222 218 222 236H152z",WOOD),
"m46:heart":room()+at(160,116,2.05,p("M0 44Q-52 8-44-22Q-34-44-12-34Q-4-30 0-20Q4-30 12-34Q34-44 44-22Q52 8 0 44z",HOT)+line("M-32-16Q-30-26-20-26","#fff",5))+line("M42 84Q30 108 42 132M278 84Q290 108 278 132",HOT2,6)
});
})(typeof window!=="undefined"?window:globalThis);
