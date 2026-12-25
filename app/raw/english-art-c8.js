/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 8. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,SKIN,STONE,WALL,WOOD,WOOD2,arrow,c,car,chair,flat,g,ground,house,line,p,person,puff,r,room,sky,tree}=A.kit;
const GREY="#b9bfae";
const DARK="#35505a";
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const S0=`stroke="none"`;
const door=(x,y,w,h,f,o=0)=>r(x-7,y-7,w+14,h+7,WOOD2,2)+r(x,y,w,h,o?DARK:f,1)+(o?p(`M${x} ${y}L${x+w*.62} ${y+14}V${y+h+12}L${x} ${y+h}z`,f)+c(x+w*.5,y+h*.56,4,GOLD):r(x+w*.18,y+h*.1,w*.64,h*.32,f,2)+r(x+w*.18,y+h*.54,w*.64,h*.34,f,2)+c(x+w*.86,y+h*.5,5,GOLD));
const horse=(x,y,f,k=1)=>at(x,y,k,line("M-52-8Q-72-4-68 24",INK,8)+p("M-54 52V2Q-54-20-30-20H14L32-58 44-70 50-60 74-42 68-30 50-32 38 6V52H25V18H-38V52z",f)+line("M14-20 32-58",INK,8)+c(50,-48,2.8,INK,""));
const bird=(x,y,f,k=1)=>at(x,y,k,p("M-34 4Q-30-22-4-20Q8-34 24-24L36-20 25-14Q24 14-4 16Q-22 16-34 4z",f)+p("M-16-4Q-20-34-40-36Q-34-8-4 2z",f)+c(18,-19,2.4,INK,""));
const note=(x,y,f,k=1)=>at(x,y,k,line("M-14 26V-26L22-36V16",f,7)+c(-22,27,10,f,"")+c(14,17,10,f,""));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const boat=(x,y,f,k=1)=>at(x,y,k,p("M-62 6H62L44 38H-44z",f)+line("M0 6V-62",INK,5)+p("M6-58Q44-34 46-6H6z","#fff")+p("M-6-46Q-30-26-34-6H-6z",STONE));
const waves=y=>flat(`M0 ${y}H320V240H0z`,"#8fbfcb")+line(`M0 ${y}H320`,INK,3)+line(`M30 ${y+24}q10-8 20 0t20 0M120 ${y+36}q10-8 20 0t20 0M230 ${y+22}q10-8 20 0t20 0`,"#fff",4);
const guitar=(x,y,f,k=1,a=0)=>at(x,y,k,r(-6,-92,12,80,WOOD2,2)+r(-11,-108,22,20,INK,3)+p("M0-26Q-26-28-26-6Q-26 6-20 12Q-36 22-34 42Q-30 66 0 66T34 42Q36 22 20 12Q26 6 26-6Q26-28 0-26z",f)+c(0,14,10,INK)+line("M-3-90V44M3-90V44","#fff",1.6)+r(-14,42,28,6,INK,2,""),a);
const hand5=(x,y,f,k=1,a=0)=>at(x,y,k,g("translate(40 6) rotate(38)",r(-9,-40,18,58,f,9))+r(-32,-66,17,70,f,8)+r(-13,-80,17,80,f,8)+r(6,-74,17,76,f,8)+r(25,-58,15,60,f,7)+p("M-32-10V34Q-32 62 0 62H10Q40 62 40 30V-10z",f,S0)+line("M-32-8V34Q-32 62 0 62H10Q40 62 40 24",INK,3),a);
const legs2=(x,y,k,f,a,b,o={})=>at(x,y,k,line(a,INK,17)+line(b,INK,17)+line(a,"#4b5f63",11)+line(b,"#4b5f63",11)+person(0,0,{b:f,half:1,...o}));
const lens=(x,y,f,k=1)=>at(x,y,k,line("M26 26 58 60",f,16)+c(0,0,36,"none",`stroke="${INK}" stroke-width="15"`)+c(0,0,36,GLASS,`stroke="${f}" stroke-width="9"`));
const key=(x,y,f,k=1,a=0)=>at(x,y,k,line("M14 0H66M50 0V16M64 0V20",INK,13)+line("M14 0H66M50 0V16M64 0V20",f,7)+c(0,0,20,f)+c(-4,0,7,"#fff"),a);
const think=(x,y,k,s)=>c(x-62*k,y+52*k,5,"#fff")+c(x-50*k,y+38*k,8,"#fff")+puff(x,y,1.6*k)+s;
A.add({
run:sky()+ground(204)+legs2(172,104,1.26,HOT,"M-4 46-24 62-46 54","M6 46 28 60 22 84",{l:"M-17 8-34 20-44 4",r:"M17 8 34 20 46 6"})+line("M40 84H96M26 116H92M44 148H88",HOT2,6),
jump:sky()+ground(210)+legs2(160,82,1.24,HOT,"M-6 46-22 60-14 76","M6 46 22 60 14 76",{l:"M-17 8-36-8-36-34",r:"M17 8 36-8 36-34"})+line("M126 196Q160 182 194 196M142 180Q160 172 178 180",HOT2,6),
sing:sky()+ground()+person(120,124,{b:HOT,s:1.3,long:1,r:"M17 8 34 4 18-8",l:"M-17 8-38-2-46-18"})+c(150,108,10,STONE)+line("M150 116 144 134",INK,6)+note(222,70,HOT,1)+note(270,110,HOT,.7)+note(212,140,HOT,.6),
"draw":room(WALL,WOOD)+r(20,160,280,14,WOOD2,3)+line("M42 174V230M278 174V230",INK,8)+A.kit.at(196,104,1,g("rotate(-4)",r(-74,-54,148,110,"#fff",4)+line("M-50 34V-4L-20-30 10-4V34zM-28 34V10H-12V34",HOT,6)+line("M34 34V8M20 4Q34-26 48 4z",HOT,6)))+person(74,96,{b:LEAF,s:1.25,half:1,l:"M-17 8-26 30-6 44",r:"M17 8 40 22 62 20"})+g("translate(164 118) rotate(42)",r(-5,-46,11,38,GOLD,2)+p("M-5-8H6L0 6z",WOOD)),
paint:room()+flat("M150 0H320V176H214V120H176V60H150z",HOT)+person(86,122,{b:LEAF,s:1.2,r:"M17 8 40-8 58-30"})+line("M156 86 172 60",INK,6)+r(150,34,56,24,HOT2,8)+p("M210 178H256L250 212H216z",STONE)+p("M210 178H256L254 188H212z",HOT),
ride:sky()+ground(206)+c(96,170,34,"none",`stroke="${INK}" stroke-width="7"`)+c(224,170,34,"none",`stroke="${INK}" stroke-width="7"`)+line("M96 170 128 118H200L150 170zM128 118 150 170M200 118 224 170M200 118 194 98H214",INK,13)+line("M96 170 128 118H200L150 170zM128 118 150 170M200 118 224 170",HOT,7)+line("M132 116 162 136 152 168",INK,17)+line("M132 116 162 136 152 168","#4b5f63",11)+person(130,66,{b:HOT,s:1.04,half:1,r:"M17 8 40 26 70 30",l:"M17 8 40 26 68 32"}),
fly:sky()+puff(66,64,.8)+puff(258,150,.9)+bird(164,112,HOT,2.1)+line("M44 126H88M32 150H80M62 174H98",HOT2,6),
see:sky()+ground(204)+at(98,108,1,p("M-76 0Q0-66 76 0Q0 60-76 0z","#fff")+c(6,-2,28,HOT)+c(12,-2,12,INK,""))+line("M178 100H214M178 118H214M178 82H214",HOT2,5,'stroke-dasharray="7 9"')+house(222,82,{s:.72})+tree(300,206,.6),
hear:sky()+p("M176 60Q178 24 214 24Q256 26 256 72Q254 104 230 122Q216 134 214 160Q206 190 180 180",HOT)+line("M196 70Q200 46 216 46Q236 50 234 76Q230 96 212 106",INK,6)+line("M124 74Q104 106 124 138M96 56Q66 106 96 156M66 40Q28 106 66 172",HOT2,8),
carry:sky()+ground()+legs2(132,118,1.2,LEAF,"M-4 46-18 80","M4 46 22 78",{l:"M-17 8-6 26 22 28",r:"M17 8 30 26 58 26"})+r(154,82,72,60,HOT,4)+line("M190 82V104M154 104H226",INK,3)+arrow("M206 176H262",270,176,0,HOT2),
find:room()+key(116,144,GOLD,1.1)+lens(140,122,HOT,1.4)+key(116,124,GOLD,.96)+spark([[232,60],[256,92]]),
open:room()+door(112,30,96,166,HOT,1)+arrow("M150 214Q104 224 84 200",80,192,-110,HOT2),
close:room()+r(105,23,110,173,WOOD2,2)+r(112,30,96,166,DARK,1)+p("M112 30 196 40V206L112 196z",HOT)+c(184,122,5,GOLD)+arrow("M246 210Q240 180 218 176",212,174,190,HOT2),
fix:room()+at(118,146,1.5,chair(0,0,GREY))+g("translate(210 112) rotate(40)",r(-9,-10,18,96,HOT,8)+p("M-26-46Q-26-14 0-8Q26-14 26-46L10-34V-22H-10V-34z",HOT))+r(110,168,24,14,HOT,3),
remember:sky()+ground()+person(76,134,{b:LEAF,s:1.12,r:"M17 8 34-6 24-28"})+think(210,74,1,r(168,38,84,72,HOT,5)+r(178,48,64,52,"#fff",2)+person(210,80,{b:GOLD,s:.62,half:1,long:1})),
guitar:room()+guitar(160,132,HOT,1.32,24),
piano:room()+r(50,52,220,154,HOT,6)+r(50,112,220,12,HOT2,2)+r(40,122,240,34,"#fff",3)+[...Array(13)].map((_,i)=>line(`M${58+i*17} 122V156`,INK,2)).join("")+[0,1,3,4,5,7,8,10,11].map(i=>r(70+i*17,122,10,20,INK,1,"")).join("")+r(110,68,100,34,"#fff",2)+line("M124 80H196M124 90H180",STONE,4),
ball:sky()+ground(204)+c(160,126,74,HOT)+p("M88 112Q160 154 232 112M160 52Q124 126 160 200M160 52Q196 126 160 200","none"),
horse:sky()+ground(204)+horse(150,130,HOT,1.42),
boat:sky()+c(264,46,20,GOLD)+waves(160)+boat(156,140,HOT,1.5),
hand:sky()+hand5(156,132,HOT,1.42),
leg:sky()+ground(214)+r(104,-6,112,42,GREY,4)+p("M106 30H156L152 118 150 194H176Q184 212 172 214H120V120z",HOT)+p("M166 30H216L210 120 206 194H232Q240 212 228 214H178L172 120z",HOT),
fast:sky()+flat("M0 176H320V240H0z","#9aa59e")+line("M0 176H320",INK,3)+car(116,116,HOT,1.4)+line("M20 100H92M8 128H84M30 156H96",HOT2,8),
well:sky()+ground()+person(84,132,{b:LEAF,s:1.16,long:1,r:"M17 8 34 4 18-8"})+c(110,118,9,STONE)+[0,1,2,3,4].map(i=>at(142+i*36,i%2?64:76,.62,p("M0-26 8-8 27-6 13 7 17 26 0 16-17 26-13 7-27-6-8-8z",HOT))).join("")+g("translate(224 146)",r(-40,-14,22,50,INK,4)+p("M-16-10H0L6-44Q24-46 22-24L18-10H42Q52 0 46 12Q46 34 32 38H-16z",HOT)),
touch:room()+r(92,20,136,190,STONE,14)+r(106,38,108,150,"#fff",4)+c(160,96,34,"none",`stroke="${HOT}" stroke-width="6"`)+c(160,96,18,HOT)+p("M148 104Q148 90 160 90T172 104V150L204 160Q214 166 210 184L200 240H140L122 186Q124 172 138 178L148 186z",SKIN)
});
})(typeof window!=="undefined"?window:globalThis);
