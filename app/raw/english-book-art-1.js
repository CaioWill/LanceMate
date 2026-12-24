/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos próprios do livro The Midnight Bus, um por capítulo. As peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,PAPER,SKIN,SKIN2,STONE,WALL,WOOD,WOOD2,c,flat,g,line,p,person,plane,r,tree}=A.kit;
const NIGHT="#2f4a55",NIGHT2="#3d5d69",BLUE="#5b93b5",BLUE2="#3f7494",BLACK="#2b3133",CREAM="#fffaf0",BROWN="#a5714a",WHITE="#f1efe8";
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const stars=l=>l.map(([x,y,q=2.4])=>c(x,y,q,CREAM,"")).join(""),moon=(x,y,q=17)=>c(x,y,q,GOLD);
const night=(y=188)=>flat("M0 0H320V240H0z",NIGHT)+flat(`M0 ${y}H320V240H0z`,NIGHT2)+line(`M0 ${y}H320`,INK,3);
const town=()=>[[8,88,44],[58,112,38],[226,96,42],[274,74,40]].map(([x,y,w])=>r(x,y,w,190-y,"#466873",2)+[0,1,2].map(i=>r(x+8,y+12+i*24,9,11,i===1?GOLD:NIGHT,1,"")+r(x+w-18,y+12+i*24,9,11,NIGHT,1,"")).join("")).join("");
/* chapéu preto, para pôr na cabeça da pessoa desenhada em x,y */
const hat=(x,y,k=1)=>at(x,y,k,p("M-16-31V-52Q0-59 16-52V-31z",BLACK)+r(-26,-34,52,7,BLACK,3)+line("M-15-37H15",HOT,4));
const box=(x,y,k=1)=>at(x,y,k,r(-22,-17,44,34,BROWN,3)+line("M-22-6H22M0-17V-6",INK,2.5)+line("M-8-17Q0-27 8-17",INK,3));
const bus=(x,y,k=1,door=0)=>at(x,y,k,r(0,0,196,88,BLUE,14)+r(4,58,188,10,CREAM,0,"")+[0,1,2,3].map(i=>r(14+i*31,16,24,26,GOLD,3)).join("")+(door?r(142,14,30,72,"#fff1c4",3):r(142,14,30,72,GLASS,3)+line("M157 14V86",INK,2.5))+c(40,90,16,INK,"")+c(40,90,6,STONE,"")+c(118,90,16,INK,"")+c(118,90,6,STONE,"")+c(188,66,5,CREAM));
const keys=(x,y,w,n)=>r(x,y,w,13,CREAM,1)+Array.from({length:n-1},(_,i)=>line(`M${x+(i+1)*w/n} ${y+1}V${y+12}`,INK,1.5)).join("")+Array.from({length:n-1},(_,i)=>i%7===2||i%7===6?"":r(x+(i+1)*w/n-2,y,4,7,BLACK,0,"")).join("");
const piano=(x,y,k=1,open=0)=>at(x,y,k,r(0,0,132,66,BLACK,4)+r(8,8,116,28,open?"#5b4a3c":"#3d4548",2)+(open?Array.from({length:12},(_,i)=>line(`M${16+i*9} 11V33`,GOLD,1.5)).join(""):"")+r(-6,42,144,9,BLACK,2)+keys(2,42,128,18)+r(4,66,12,40,BLACK,1)+r(116,66,12,40,BLACK,1)+r(16,66,100,26,"#3d4548",1));
const note=(x,y,f,k=1)=>at(x,y,k,line("M-10 20V-18L16-26V12",f,5)+c(-16,21,7.5,f,"")+c(10,13,7.5,f,""));
const vera=(x,y,k,o={})=>person(x,y,{b:HOT,k:SKIN2,long:1,s:k,...o}),leo=(x,y,k,o={})=>person(x,y,{b:LEAF,s:k,...o}),ana=(x,y,k,o={})=>person(x,y,{b:GLASS,h:"#7a4a30",long:1,s:k,...o});
const otto=(x,y,k,o={})=>person(x,y,{b:STONE,h:WHITE,s:k,...o})+(o.bare?"":hat(x,y,k)),clara=(x,y,k,o={})=>person(x,y,{b:BLUE,h:WHITE,long:1,s:k,...o}),reed=(x,y,k,o={})=>person(x,y,{b:"#8a7fa3",h:HAIR,long:1,s:k,...o});
const sack=(x,y,k=1)=>at(x,y,k,line("M-9-12Q0-28 9-12",BLACK,4)+r(-16,-12,32,27,BLACK,5)+r(-4,-7,8,6,GOLD,1,""));
const wide=(x,y,w,h)=>r(x,y,w,h,NIGHT,3)+line(`M${x+w/2} ${y}V${y+h}`,INK,3);
const hall=()=>flat("M0 0H320V240H0z","#e6dfcb")+flat("M0 178H320V240H0z","#c9c2ad")+line("M0 178H320",INK,3);
/* o ônibus do cartaz do Leo: é um ônibus, mas parece um cavalo */
const horsebus=(x,y,k)=>at(x,y,k,p("M-40 22V-8Q-40-16-30-16H22L36-42 44-50 48-43 62-32 58-24 46-25 40-4V22z",BLUE)+[0,1,2].map(i=>r(-32+i*18,-9,12,12,CREAM,1,`stroke="${INK}" stroke-width="2"`)).join("")+line("M-40-8Q-54-6-50 14",INK,4)+c(-24,24,8,INK,"")+c(24,24,8,INK,"")+c(45,-37,2,INK,""));
const poster=(x,y,k,a=0)=>at(x,y,k,r(-62,-76,124,152,CREAM,2)+line("M-44-58H44",HOT,7)+line("M-30-44H30",HOT,5)+horsebus(-4,2,1)+at(-32,38,.42,piano(0,0,1))+note(38,58,HOT,.7),a);
A.add({
bus1:night()+stars([[30,30],[84,52],[128,24],[176,48],[212,20],[300,34]])+moon(262,44)+town()+bus(100,92,1)+otto(58,136,.98,{l:"M-17 8-22 30-6 36",r:"M17 8 22 30 8 36"})+box(58,172,.92),
bus2:flat("M0 0H320V240H0z","#d8e3df")+flat("M0 190H320V240H0z","#9fb5b0")+line("M0 190H320",INK,3)+[12,118,224].map(x=>r(x,22,84,68,NIGHT,8)+stars([[x+20,42],[x+58,36],[x+44,66,1.8]])).join("")+line("M0 10H320",GOLD,6)+line("M108 10V190",GOLD,6)
 +r(176,122,96,72,BLUE2,10)+otto(222,118,1.06,{half:1,l:"M-17 8-28 34-12 42",r:"M17 8 28 34 12 42"})+r(186,160,72,34,"#4b5f63",8)+box(222,154,1.1)+leo(142,136,.92,{r:"M17 8 38 10 54 16",l:"M-17 8-28 24-16 34"}),
bus3:flat("M0 0H320V240H0z",WOOD)+[60,120,180].map(y=>line(`M0 ${y}H320`,WOOD2,2.5)).join("")+at(160,120,1,r(-122,-92,244,184,CREAM,3)+r(-108,-78,216,146,"#e9d6b2",2)+r(-92,-66,120,84,"#b9c7bd",3)+line("M-32-66V18",INK,3)+plane(-34,-24,CREAM,.5,-6,HOT)+piano(-6,-6,.72)+person(78,8,{b:HOT,s:.86,long:1,h:HAIR,l:"M-17 8-30 16-36 26",r:"M17 8 14 26-6 30"}),-4),
bus4:hall()+r(150,26,150,92,NIGHT,4)+stars([[176,48],[208,40],[284,56]])+line("M225 26V118",INK,3)+plane(222,82,CREAM,.5,0,HOT)+otto(264,140,1,{l:"M-17 8-24 32-4 38",r:"M17 8 26 30 14 38"})+box(268,178,.9)+vera(44,140,.98,{l:"M-17 8-28 22-22 38",r:"M17 8 24-6 6-10"})+ana(96,142,.94)+leo(142,152,.76,{r:"M17 8 30 20 26 36"}),
bus5:hall()+r(196,38,100,142,"#fff1c4",2)+line("M196 180V38H296V180",WOOD2,9)+piano(204,106,.66,1)+otto(226,104,.7,{half:1,r:"M17 8 34-6 40-18"})
 +vera(50,128,.98,{l:"M-17 8-26 24-22 40"})+ana(126,130,.96,{r:"M17 8 26 24 22 40"})+leo(88,156,.72)+g("translate(88 228)",r(-20,-22,40,24,HOT2,4)+r(-3,-36,6,16,WOOD2,1)+p("M0-74Q22-72 20-54Q30-42 12-34H-12Q-30-42-20-54Q-22-72 0-74z",LEAF)),
bus6:flat("M0 0H320V240H0z","#dfeae3")+flat("M0 200H320V240H0z",STONE)+line("M0 200H320",INK,3)+r(62,18,196,182,WALL,3)+r(78,46,164,140,GLASS,3)+p("M56 18H264L272 44H48z",HOT)+line("M100 18 96 44M144 18 142 44M188 18 190 44M230 18 234 44",CREAM,5)+poster(160,118,.84)+leo(278,140,.86,{l:"M-17 8-34-4-42-20"})+otto(38,130,.96,{r:"M17 8 32-4 24-22"}),
bus7:night(196)+stars([[24,28],[70,18],[120,36],[196,22],[300,60]])+moon(284,32,14)+bus(56,86,.98,1)+at(276,200,1.28,tree(0,0,1))+line("M250 128 238 118M254 112 244 100",GOLD,4)+reed(212,142,.72)+sack(196,176,.7)
 +[[22,170,HOT,HAIR,1],[58,176,GOLD,"#7a4a30",0],[132,176,LEAF,WHITE,0]].map(([x,y,b,h,l],i)=>person(x,y,{b,h,long:l,k:i===1?SKIN2:SKIN,s:.74,r:i===1?"M17 8 30-8 34-26":undefined})).join("")+person(94,184,{b:"#fff",s:.62,long:1,h:HAIR})+at(114,214,.8,r(-14,-8,28,22,HOT2,5)+c(0,-14,10,STONE)+p("M-9-19-10-30-2-23zM9-19 10-30 2-23z",STONE)+c(-3.500,-15,1.6,INK,"")+c(3.500,-15,1.6,INK,"")),
bus8:flat("M0 0H320V240H0z","#f3e3c0")+flat("M0 184H320V240H0z",WOOD)+line("M0 184H320",INK,3)+r(20,20,170,84,NIGHT,4)+line("M105 20V104",INK,3)+stars([[40,40],[84,34],[134,46],[176,36]])+moon(160,66,12)+plane(66,72,CREAM,.42,0,HOT)
 +otto(136,122,.94,{bare:1,l:"M-17 8-24 26-8 36",r:"M17 8 24 26 8 36"})+at(136,186,.8,hat(0,0,1))+piano(160,122,.92)+clara(246,112,.98,{half:1,l:"M-17 8-34 22-42 38",r:"M17 8 8 32-20 40"})+r(222,162,50,12,WOOD2,3)+r(230,174,8,34,WOOD2,1)+r(256,174,8,34,WOOD2,1)+vera(52,132,1.04,{l:"M-17 8-34-2-42-18",r:"M17 8 34-2 42-18"})+note(98,52,HOT)+note(206,60,HOT,.8)+note(286,40,HOT,.7)
});
})(typeof window!=="undefined"?window:globalThis);
