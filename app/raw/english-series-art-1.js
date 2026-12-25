/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos próprios da série Lost and Found, um por episódio. A mala é a única coisa em coral. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,SKIN2,STONE,WOOD,WOOD2,c,flat,g,line,p,person,r}=A.kit;
const NIGHT="#22343d",WHITE="#f1efe8",CREAM="#fffaf0",STEEL="#9fb5b0",BLUE="#6f97b0",TEAL="#4b7f8a",PLUM="#8d6f9c",FLOOR="#5b4a3f",WALL2="#dfe4da";
const thin=`stroke="${INK}" stroke-width="2"`,at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const glasses=c(-7,-20,5.5,"none",thin)+c(7,-20,5.5,"none",thin)+line("M-1.500-20H1.500",INK,2);
const dora=(x,y,k,o={})=>person(x,y,{b:PLUM,h:WHITE,long:1,s:k,...o})+at(x,y,k,glasses),leo=(x,y,k,o={})=>person(x,y,{b:LEAF,h:HAIR,k:SKIN2,s:k,...o});
const max=(x,y,k,o={})=>person(x,y,{b:TEAL,h:"#8b8578",s:k,...o})+at(x,y,k,p("M-19-36Q0-56 19-36z",INK,thin)+r(-21,-38,42,6,GOLD,2,thin));
const stone=(x,y,k,o={})=>person(x,y,{b:"#3b4650",h:HAIR,s:k,...o})+at(x,y,k,p("M-7-2 0 12 7-2z",CREAM,thin)+line("M-7-11Q0-15 7-11",INK,3));
/* mala: 0,0 é o meio da base */
const bag=(x,y,k=1,a=0)=>at(x,y,k,line("M-10-40V-49H10V-40",INK,4)+r(-32,-40,64,40,HOT,5)+r(-22,-40,7,40,HOT2,0,"")+r(15,-40,7,40,HOT2,0,"")+line("M-22-40V0M-15-40V0M15-40V0M22-40V0",INK,1.6)+r(-5,-26,10,8,GOLD,2,thin),a);
const phone=(x,y,k=1,b=INK)=>at(x,y,k,p("M-20 0-14-16H14L20 0z",b,thin)+c(0,-7,5,STONE,thin)+p("M-22-16Q-24-26-14-26H14Q24-26 22-16L12-15 10-20H-10L-12-15z",b,thin));
const cup=(x,y,k=1)=>at(x,y,k,r(-9,-15,18,15,CREAM,3,thin)+line("M9-12Q17-12 16-6Q15-2 9-3",INK,2.4)+line("M-4-20Q-8-25-4-30M4-20Q0-25 4-30",STONE,2.6));
const shut=(x,y,f,a=0)=>at(x,y,1,p("M0-26 7 14H-7z",f,thin)+line("M0 14V24Q0 30 6 28",INK,3),a);
const shelf=(x,y,w)=>r(x,y,w,7,WOOD,1,thin),clock=(x,y)=>c(x,y,15,CREAM)+line(`M${x} ${y}V${y-10}M${x} ${y}L${x+4} ${y+7}`,INK,2.6);
const guitar=(x,y,k=1,a=0)=>at(x,y,k,line("M0-14V-44",WOOD2,6)+c(0,4,14,WOOD)+c(0,-12,10,WOOD)+c(0,-2,4,INK,""),a);
const train=(x,y,k=1,f=TEAL)=>at(x,y,k,p("M-120 40V-20Q-120-44-96-44H110V40z",f)+r(-108,-32,30,26,GLASS,4,thin)+[-62,-22,18,58].map(v=>r(v,-32,30,26,GLASS,3,thin)).join("")+r(92,-34,16,70,CREAM,2,thin)+line("M-120 10H88",CREAM,4)+[-90,-50,20,60].map(v=>c(v,42,10,INK,"")+c(v,42,4,STONE,"")).join(""));
const rain=[...Array(44).keys()].map(i=>{const x=(i*47)%196,y=(i*31)%108;return line(`M${x} ${y}l-6 16`,"#b9ccd4",2.4);}).join("");
/* a série 2 usa as mesmas pessoas e os mesmos objetos */
A.serie={BLUE,CREAM,FLOOR,NIGHT,PLUM,STEEL,TEAL,WALL2,WHITE,at,bag,clock,cup,dora,guitar,leo,max,phone,rain,shelf,shut,stone,thin,train};
A.add({
serie1:flat("M0 0H320V240H0z",WALL2)+r(16,20,288,120,"#cbd3c6",2)+shelf(16,72,288)+shelf(16,134,288)+[[34,"#3b4650"],[52,"#3b4650"],[70,"#4a5660"],[88,"#3b4650"]].map(([x,f])=>shut(x,44,f)).join("")+bag(262,72,.92)+guitar(206,56,.8,4)+at(150,72,1,r(-20,-30,36,30,GOLD,3,thin)+p("M-20-30-2-40 16-30z",WOOD,thin))+at(40,134,1,r(-14,-26,36,26,BLUE,3,thin)+line("M-14-14H22",INK,2))+[[100,HAIR],[122,"#8a5f3f"]].map(([x,f])=>at(x,134,1,r(-12,-8,24,8,f,3,thin)+p("M-8-8Q0-24 8-8z",f,thin))).join("")+clock(168,106)
 +dora(84,128,1.06,{half:1,l:"M-17 8-32 24-18 40",r:"M17 8 30 24 18 40"})+leo(250,128,1.06,{half:1,l:"M-17 8-34 0-36-20",r:"M17 8 30 24 22 40"})+r(0,172,320,68,WOOD2,0)+r(-4,164,328,14,WOOD,2)+phone(166,164,1.05),
serie2:flat("M0 0H320V240H0z",WALL2)+flat("M0 196H320V240H0z",FLOOR)+line("M0 196H320",INK,3)+r(150,20,154,64,"#cbd3c6",2)+shelf(150,80,154)+shut(282,54,"#3b4650")+shut(264,54,"#4a5660")+at(206,80,1,r(-16,-26,32,26,BLUE,3,thin)+line("M-16-13H16",INK,2))
 +stone(72,118,1.12,{l:"M-17 8-30 20-18 30",r:"M17 8 34 4 42-10"})+[[-9,1],[12,1]].map(([d])=>at(72+d*1.1,216,1,p("M-9 6V-3Q0-8 10 2L16 3V6z","#c99a4b",thin)+line("M-3-14V-20M8-12 13-17M-12-10-17-14",GOLD,2.4))).join("")+at(214,196,1,line("M-22 0V-34M22 0V-34",INK,7)+line("M-22 0V-34M22 0V-34",WOOD,3.5)+r(-28,-42,56,9,WOOD,3))+leo(214,102,.92,{l:"M-17 8-34-8-30-32",r:"M17 8 34-8 30-32"})+at(214,72,1,bag(0,0,.98,-7)),
serie3:flat("M0 0H320V240H0z","#e9dcc0")+r(118,16,84,56,NIGHT,2)+c(172,36,10,GOLD,thin)+line("M160 16V72",INK,2.5)+dora(66,112,1.08,{half:1,l:"M-17 8-28 26-10 40",r:"M17 8 32 16 44 26"})+leo(258,112,1.08,{half:1,l:"M-17 8-34 14-50 18",r:"M17 8 28 26 10 40"})+r(0,168,320,72,WOOD2,0)+r(-4,160,328,14,WOOD,2)
 +at(160,160,1,p("M-52-34H52L44-86H-44z",HOT)+p("M-43-41H43L37-79H-37z","#f0c9a8",thin)+r(-52,-34,104,34,HOT,5)+line("M-34-34V0M34-34V0",INK,1.800)+r(-6,-26,12,9,GOLD,2,thin))+at(160,106,1,r(-27,-15,54,30,CREAM,3)+line("M12-15V15",INK,2,'stroke-dasharray="3 4"')+p("M-20 5V-4Q-20-8-16-8H4V5z",TEAL,thin)+r(-16,-5,7,5,GLASS,1,"")+r(-6,-5,7,5,GLASS,1,"")+line("M17-6H22M17 2H22",INK,2),-6),
serie4:flat("M0 0H320V240H0z","#c9d8dc")+flat("M0 0H320V34H0z",STEEL)+line("M0 34H320",INK,3)+[40,280].map(x=>r(x-6,34,12,160,"#6d7a78",0)).join("")+flat("M0 192H320V240H0z","#d8cdb6")+line("M0 194H320",INK,3)+line("M0 212H320",GOLD,5)+clock(160,62)
 +at(108,120,1,r(-34,-52,68,92,TEAL,5)+r(-25,-42,50,40,NIGHT,3,thin)+r(-11,-36,22,24,STEEL,2,thin)+[[-5,-30],[0,-30],[5,-30],[-5,-24],[0,-24],[5,-24],[-5,-18],[0,-18],[5,-18]].map(([x,y])=>c(x,y,1.6,INK,"")).join("")+line("M24 20Q22 34 6 32Q-14 30-18 12",INK,2.6)+at(24,4,1,r(-5,-14,10,30,INK,5,"")+r(-10,-17,13,9,INK,4,"")+r(-10,10,13,9,INK,4,""))+r(-38,38,76,8,WOOD,2)+line("M0 46V74",INK,8))+cup(82,158,1.1)
 +leo(222,122,1.12,{l:"M-17 8-36 6-50-6",r:"M17 8 32 22 44 14"})+line("M262 96H284M264 110H290M262 124H282",INK,3),
serie5:flat("M0 0H320V240H0z",WALL2)+r(20,16,190,130,"#4d626d",3)+g("translate(20 16)",`<svg x="0" y="0" width="190" height="130" viewBox="0 0 190 130">`+flat("M0 106H190V130H0z","#d8cdb6")+rain+train(100,82,.62)+at(70,58,1,line("M-70 52Q-20 10 64-6",INK,15)+line("M-70 52Q-20 10 64-6",WOOD2,10)+c(64,-14,22,LEAF)+c(88,2,18,LEAF)+c(90,-24,17,LEAF))+"</svg>")+line("M115 16V146M20 81H210",INK,4)+line("M18 148H212",INK,5)+clock(262,42)
 +leo(250,124,1.12,{half:1,l:"M-17 8-34 20-26 38",r:"M17 8 36 0 24-16"})+at(270,106,1,r(-5,-15,10,30,INK,5,"")+r(-10,-17,12,9,INK,4,"")+r(-10,9,12,9,INK,4,""))+r(0,176,320,64,WOOD2,0)+r(-4,168,328,14,WOOD,2)+bag(66,168,1)+at(166,168,1,p("M-20 0-14-16H14L20 0z",INK,thin)+c(0,-7,5,STONE,thin))+line("M184 162Q214 178 236 158Q262 140 272 124",INK,2.6),
serie6:flat("M0 0H320V240H0z",NIGHT)+c(268,36,15,GOLD,thin)+[[24,26],[70,14],[118,34],[176,18],[214,44],[300,72]].map(([x,y])=>c(x,y,2.2,CREAM,"")).join("")+train(196,130,1.16,"#5d8a94")+flat("M0 186H320V240H0z","#b9ad95")+line("M0 188H320",INK,3)+line("M0 204H320",GOLD,5)
 +max(98,124,1.14,{l:"M-17 8-30 26-26 44",r:"M17 8 34-2 38-22"})+bag(56,200,.94)+dora(232,130,1,{l:"M-17 8-32-2-36-20",r:"M17 8 28 26 22 40"})+leo(284,132,1,{l:"M-17 8-28 26-22 40",r:"M17 8 30-4 28-22"})
});
})(typeof window!=="undefined"?window:globalThis);
