/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos próprios da série Thirty Years Late, um por episódio. O papelzinho é a única coisa em coral. Usa as peças da série 1. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js");if(!A.serie)require("./english-series-art-1.js");
const {GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,SKIN2,STONE,WOOD,WOOD2,c,flat,line,p,person,r}=A.kit,{BLUE,CREAM,FLOOR,NIGHT,PLUM,STEEL,TEAL,WALL2,WHITE,at,clock,cup,dora,guitar,leo,shelf,shut,thin,train}=A.serie;
/* o papel: 0,0 é o canto preso ao barbante */
const note=(x,y,k=1,a=0)=>at(x,y,k,line("M0 0 8 9",INK,1.8)+r(6,7,30,19,HOT,2,thin)+line("M11 14H31M11 20H25",CREAM,2.2),a);
const radio=(x,y,k=1)=>at(x,y,k,line("M14-34 30-58",INK,3)+c(30,-58,3,STONE,thin)+r(-32,-34,64,34,LEAF,6)+c(-14,-17,11,CREAM,thin)+c(-14,-17,5,STONE,thin)+r(4,-28,22,10,GLASS,2,thin)+c(9,-9,4,GOLD,thin)+c(21,-9,4,GOLD,thin));
const coat=(x,y,k=1)=>at(x,y,k,line("M0-50V-58Q0-64 6-62",INK,3)+p("M-12-48 12-48 30-14 20-8 14-20 16 0H-16L-14-20-20-8-30-14z",BLUE)+line("M0-46V0",INK,2)+[-34,-22,-10].map(v=>c(5,v,2.4,GOLD,thin)).join("")+p("M-10-48 0-36 10-48z",CREAM,thin));
const violin=(x,y,k=1,a=0)=>at(x,y,k,line("M0-24V-62",INK,5)+p("M-4-62H4V-70H-4z",WOOD2,thin)+p("M0-30Q14-30 12-18 8-12 14-4 16 12 0 12-16 12-14-4-8-12-12-18-14-30 0-30z","#b5683c")+line("M-3-20V6M3-20V6",CREAM,1.4)+r(-6,-2,12,3,INK,0,""),a);
const alarm=(x,y,k=1)=>at(x,y,k,line("M-12 0-17 6M12 0 17 6",INK,4)+c(-12,-36,7,GOLD,thin)+c(12,-36,7,GOLD,thin)+c(0,-17,19,CREAM)+line("M0-17V-29M0-17 8-12",INK,3));
const whistle=(x,y,k=1,a=0)=>at(x,y,k,r(-4,-11,34,11,STEEL,3)+c(-6,-1,13,STEEL)+c(-6,-1,5,INK,"")+line("M-19-2Q-34 8-30 22-20 34-6 26",INK,2.4),a);
const lamp=(x,y,k=1)=>at(x,y,k,p("M-60 90-14-6H14L60 90z","#e8d9a0","")+r(-10,-16,20,14,GOLD,3,thin)+line("M-6-16Q0-28 6-16",INK,2.4));
const stoneWide=(x,y,k,o={})=>person(x,y,{b:"#5d6b72",h:HAIR,s:k,...o})+at(x,y,k,line("M-7-11Q0-15 7-11",INK,3));
const room=flat("M0 0H320V240H0z",WALL2),desk=r(0,172,320,68,WOOD2,0)+r(-4,164,328,14,WOOD,2);
A.add({
serie2_1:room+r(16,20,288,130,"#cbd3c6",2)+shelf(16,58,288)+shelf(16,134,288)+[[36,"#3b4650"],[56,"#4a5660"],[76,"#3b4650"]].map(([x,f])=>shut(x,30,f)).join("")+guitar(262,40,.75,4)+guitar(226,40,.75,-3)+radio(160,134,1.25)+note(194,96,1.05,6)
 +dora(62,136,1.08,{half:1,l:"M-17 8-32 24-18 40",r:"M17 8 34 2 46-10"})+leo(264,136,1.08,{half:1,l:"M-17 8-36 0-46-14",r:"M17 8 30 24 22 40"})+desk,
serie2_2:room+flat("M0 150H320V240H0z",FLOOR)+line("M0 150H320",INK,3)+flat("M24 164H300L316 236H8z","#f4f0e4")+r(116,18,190,60,"#cbd3c6",2)+shelf(116,74,190)+coat(160,74,.86)+violin(246,64,.82,8)+note(262,30,.95,4)
 +at(222,200,1.35,p("M-10-13Q12-19 34-12 46-7 44 1 41 9 24 9 6 8-10 11-18 9-18-1-17-11-10-13z",STEEL,thin)+p("M-50-9Q-28-13-26-9V9Q-28 13-50 9-57 0-50-9z",STEEL,thin)+line("M0-8V4M10-9V4M20-9V4M30-8V3",INK,1.6),-14)
 +leo(74,124,1.12,{l:"M-17 8-32 22-22 38",r:"M17 8 36 14 52 26"}),
serie2_3:room+flat("M0 196H320V240H0z",FLOOR)+line("M0 196H320",INK,3)+r(176,18,130,112,"#cbd3c6",2)+shelf(176,70,130)+shelf(176,124,130)+shut(200,42,"#3b4650")+radio(256,70,.72)+coat(204,122,.7)+violin(270,112,.68,6)
 +stoneWide(84,120,1.16,{l:"M-17 8-30 24-20 40",r:"M17 8 32 14 44 6"})+at(134,122,1,p("M-13 6 0 40 13 6z",CREAM,thin)+[[-12,0,PLUM],[2,-8,GOLD],[14,1,BLUE],[0,6,PLUM]].map(([x,y,f])=>c(x,y,7,f,thin)+c(x,y,2.4,CREAM,"")).join(""))+dora(232,146,1.08,{half:1,l:"M-17 8-34 0-44-12",r:"M17 8 30 24 22 40"})+r(180,178,140,62,WOOD2,0)+r(174,170,150,13,WOOD,2),
serie2_4:flat("M0 0H320V240H0z",NIGHT)+r(20,20,74,70,"#33505f",2)+c(66,46,11,GOLD,thin)+line("M57 20V90M20 55H94",INK,2.5)+r(150,22,156,58,"#33434b",2)+shelf(150,76,156)+alarm(226,72,1.02)+note(252,40,.95,4)+flat("M0 200H320V240H0z","#2a3338")+lamp(50,140,.94)
 +leo(150,146,1.12,{half:1,l:"M-17 8-30 22-14 34",r:"M17 8 30 22 14 34"})+p("M106 158Q150 140 196 158L212 214H92z",PLUM)+line("M100 184H206M116 156 108 214M186 156 196 214",GOLD,3)+guitar(272,186,1.1,10)+guitar(302,190,1.1,16)+cup(236,214,1.15),
serie2_5:flat("M0 0H320V240H0z","#e9dcc0")+r(118,14,84,50,NIGHT,2)+c(176,32,9,GOLD,thin)+line("M160 14V64",INK,2.5)+dora(66,112,1.08,{half:1,l:"M-17 8-30 24-14 40",r:"M17 8 32 18 44 30"})+leo(256,112,1.08,{half:1,l:"M-17 8-34 16-46 28",r:"M17 8 30 24 16 40"})+desk
 +at(160,156,1,p("M0 0Q-26-14-56-6V-52Q-26-60 0-46 26-60 56-52V-6Q26-14 0 0z",CREAM)+line("M0-46V0",INK,2.4)+line("M-46-42-14-40M-46-32-14-30M-46-22-20-20",STONE,2.4)+at(30,-24,.62,whistle(0,0,1)))+[[46,196,-6],[112,200,4],[178,197,-3],[244,201,6]].map(([x,y,a])=>note(x-8,y-8,1.1,a)).join(""),
serie2_6:flat("M0 0H320V240H0z","#c9d8dc")+c(276,36,17,GOLD,thin)+train(210,126,1.16,"#5d8a94")+flat("M0 186H320V240H0z","#b9ad95")+line("M0 188H320",INK,3)+line("M0 206H320",GOLD,5)
 +dora(74,128,1.14,{l:"M-17 8-32 22-30 42",r:"M17 8 28 4 14-6"})+whistle(88,120,.62,-6)+at(40,196,1,r(-20,-24,40,24,PLUM,4)+line("M-9-24V-32H9V-24",INK,3))+leo(212,132,1.02,{l:"M-17 8-32-4-36-22",r:"M17 8 30 22 22 40"})+stoneWide(272,130,1.04,{l:"M-17 8-28 24-22 40",r:"M17 8 32-4 34-22"})+note(128,40,0.01)
});
if(typeof module!=="undefined")module.exports=A;
})(typeof window!=="undefined"?window:globalThis);
