/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 2. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,SKY,STONE,WALL,WOOD,WOOD2,c,chair,cloud,drops,flat,g,ground,house,line,p,r,room,sky,tree}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const BROWN="#8d5f45";
const DARK="#35505a";
const PALE="#f3b9a6";
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const spot=()=>room(SKY,WOOD)+c(160,118,92,HOT,"");
const moon=(x,y,k,f=GOLD)=>at(x,y,k,p("M8-30A30 30 0 1 0 30 12A25 25 0 0 1 8-30z",f));
const night=(x,y,w,h)=>r(x,y,w,h,DARK,3)+moon(x+w*.5,y+h*.5,Math.min(w,h)/90)+line(`M${x+w/2} ${y}V${y+h}`,INK,2);
const cup=(x,y,f,k=1)=>at(x,y,k,p("M20-24Q42-26 38-8Q34 4 16 0","none")+p("M-24-32H24V-8Q24 10 8 10H-8Q-24 10-24-8z",f));
const steam=(x,y,k=1,f=STONE)=>at(x,y,k,line("M-12 0Q-20-10-12-20T-12-38M4 0Q-4-10 4-20T4-38",f,5));
const bottle=(x,y,f,k=1)=>at(x,y,k,p("M-9-62H9V-42Q24-32 24-14V44H-24V-14Q-24-32-9-42z",f)+r(-11,-76,22,15,INK,3,"")+r(-23,-6,46,28,"#fff",2));
const apple=(x,y,f,k=1)=>at(x,y,k,p("M0-22Q-14-36-32-26Q-48-12-38 14Q-26 40-8 34Q0 30 8 34Q26 40 38 14Q48-12 32-26Q14-36 0-22z",f)+line("M0-22Q0-36 8-44",WOOD2,5)+p("M6-36Q18-52 32-46Q26-30 6-36z",LEAF));
const phone=(x,y,f,k=1,a=0)=>at(x,y,k,r(-30,-54,60,108,f,10)+r(-22,-42,44,76,"#fff",3)+c(0,44,4,"#fff",""),a);
const bed=(x,y,f,k=1,o={})=>at(x,y,k,r(-104,-52,14,92,WOOD2,4)+r(92,-20,12,60,WOOD2,4)+r(-92,2,186,26,"#fff",5)+(o.x||r(-84,-18,46,22,"#fff",9))+p("M-40 4Q-36-18-10-18H82Q94-18 94-4V20H-40z",f));
const door=(x,y,w,h,f,o=0)=>r(x-7,y-7,w+14,h+7,WOOD2,2)+r(x,y,w,h,o?DARK:f,1)+(o?p(`M${x} ${y}L${x+w*.62} ${y+14}V${y+h+12}L${x} ${y+h}z`,f)+c(x+w*.5,y+h*.56,4,GOLD):r(x+w*.18,y+h*.1,w*.64,h*.32,f,2)+r(x+w*.18,y+h*.54,w*.64,h*.34,f,2)+c(x+w*.86,y+h*.5,5,GOLD));
const laptop=(x,y,f,k=1)=>at(x,y,k,r(-52,-66,104,70,f,6)+r(-44,-58,88,54,"#fff",2)+p("M-66 6H66L58 18H-58z",f));
const dog=(x,y,f,k=1)=>at(x,y,k,line("M-38-4Q-52-14-48-30",f,9)+p("M-40 34V-2Q-40-14-26-14H14V-34Q16-48 32-48Q46-48 50-36L64-32Q66-18 50-16H42V34H30V12H-26V34z",f)+p("M18-46Q8-40 10-22Q20-18 24-30z",INK,"")+c(38,-35,2.8,INK,"")+c(63,-28,4,INK,""));
const cat=(x,y,f,k=1)=>at(x,y,k,line("M16 28Q42 26 36 2",f,8)+p("M-20 34Q-26-6-6-12H6Q26-6 20 34z",f)+p("M-17-22-16-46-4-36H4L16-46 17-22Q14-4 0-4T-17-22z",f)+c(-6,-24,2.4,INK,"")+c(6,-24,2.4,INK,"")+line("M-3-16 0-13 3-16M-10-16-24-18M10-16 24-18",INK,2));
const flower=(x,y,f,k=1)=>at(x,y,k,line("M0 0V44",LEAF,6)+p("M0 34Q18 18 26 24Q18 40 0 38z",LEAF)+[0,1,2,3,4].map(i=>g(`rotate(${i*72})`,p("M0-4Q-14-24 0-32Q14-24 0-4z",f))).join("")+c(0,0,8,GOLD));
const shirt=(x,y,f,k=1)=>at(x,y,k,p("M-20-44Q0-30 20-44L56-26 44 4 30-4V50H-30V-4L-44 4-56-26z",f));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const pan=(x,y,f,k=1)=>at(x,y,k,line("M36 0H78",INK,9)+p("M-40-10H40V8Q40 18 28 18H-28Q-40 18-40 8z",f));
A.add({
house:sky()+ground(204)+house(82,34,{s:1.52,wall:HOT,roof:HOT2,door:"#fff"})+tree(40,206,.9),
door:room()+door(118,42,84,150,HOT)+r(234,70,44,54,"#fff",3)+line("M244 110 256 92 268 110",LEAF,5),
window:room()+r(88,28,144,130,HOT,5)+r(102,42,52,102,GLASS,2)+r(166,42,52,102,GLASS,2)+c(196,68,12,GOLD)+cloud(128,84,"#fff",.34)+r(78,154,164,14,HOT,3),
table:room()+r(44,104,232,20,HOT,4)+r(62,124,16,92,HOT,3)+r(242,124,16,92,HOT,3)+at(160,82,.62,flower(0,-34,GOLD,1)+r(-16,8,32,28,GLASS,4)),
chair:room()+at(116,142,1.75,chair(0,0,HOT)),
bed:room()+bed(160,156,HOT,1.18)+r(38,26,60,46,GLASS,3),
kitchen:room(PALE,WOOD)+r(20,122,92,78,HOT,4)+r(112,110,80,90,"#fff",4)+r(192,122,108,78,HOT,4)+r(122,142,60,44,DARK,4)+c(132,126,5,INK,"")+c(152,126,5,INK,"")+c(172,126,5,INK,"")+pan(150,94,STONE,.72)+steam(150,74,.7)+r(20,22,72,54,HOT,3)+r(220,22,80,54,HOT,3)+line("M56 22V76M260 22V76",INK,3)+line("M230 122V104Q230 92 244 94",INK,6),
bathroom:room(PALE,STONE)+p("M34 134H206Q206 192 174 192H66Q34 192 34 134z",HOT)+line("M62 192V206M178 192V206",INK,7)+line("M52 134V52Q52 38 72 40H92",INK,6)+p("M80 40H112L106 54H86z",STONE)+drops([[86,64],[98,64],[110,64],[90,92],[104,92]])+r(236,40,56,64,GLASS,28)+r(228,140,72,20,"#fff",9)+line("M264 160V204M264 140V126",INK,6),
bedroom:room(PALE,WOOD)+bed(132,164,HOT,.98)+night(34,24,64,58)+r(236,78,58,122,HOT,4)+line("M265 78V200",INK,3)+c(258,140,3.5,INK,"")+c(272,140,3.5,INK,""),
phone:room()+phone(160,112,HOT,1.42),
computer:room()+table(166)+laptop(160,146,HOT,1.4),
bag:room()+p("M112 92Q112 36 160 36T208 92","none",`stroke="${INK}" stroke-width="9"`)+p("M84 88H236L248 200H72z",HOT)+line("M96 116H224",HOT2,5)+c(160,116,8,GOLD),
book:room()+table(170)+g("translate(160 104) rotate(-8)",r(-50,-66,100,132,HOT,6)+line("M-36-66V66",INK,4)+r(-20,-42,54,34,"#fff",3)+line("M-10-30H24M-10-20H12",STONE,4)),
pen:room()+r(56,40,170,150,"#fff",4)+line("M78 72H190M78 98H170",STONE,6)+line("M80 142Q92 120 104 142T128 142T152 142",BLUE,5)+g("translate(166 146) rotate(38)",r(-10,-114,20,90,HOT,5)+p("M-10-24H10L0 0z",STONE)+r(-10,-124,20,14,INK,4)),
cup:room()+table(166)+p("M92 156H228Q220 170 200 170H120Q100 170 92 156z",STONE)+cup(158,136,HOT,1.8)+steam(160,66,.9),
plate:room(WALL,WOOD)+flat("M0 60H320V240H0z",WOOD)+line("M0 60H320",INK,3)+c(160,136,76,HOT)+c(160,136,50,"none",`stroke="${HOT2}" stroke-width="5"`)+line("M54 90V190M46 90V116Q54 128 62 116V90M266 90V190M266 90Q282 104 266 140",INK,5),
bottle:room()+table(178)+bottle(160,118,HOT,1.36),
box:room()+p("M76 92H244V200H76z",HOT)+p("M76 92 52 62H140L160 92zM244 92 268 62H180L160 92z","#f0ab93")+line("M100 172H136M100 184H124","#fff",5),
apple:spot()+apple(160,128,"#c0392f",1.5),
orange:spot()+c(136,124,50,"#f0a03c")+p("M136 74Q148 54 170 60Q160 78 136 74z",LEAF)+c(216,152,34,"#f0a03c")+c(216,152,26,"#ffe0a8","")+line("M216 128V176M192 152H240M199 135 233 169M233 135 199 169","#f0a03c",4),
big:sky()+ground()+dog(130,130,HOT,1.9)+cat(278,176,GREY,.6),
small:sky()+ground()+dog(120,130,GREY,1.9)+dog(274,180,HOT,.48),
new:room()+g("translate(196 150) scale(1.35)",chair(-20,0,HOT))+g("translate(66 158) scale(1.1)",chair(-20,0,GREY,1))+spark([[164,56],[276,72],[264,150]]),
dirty:room(SKY,WOOD)+shirt(160,118,HOT,1.6)+[[132,98,13],[178,130,18],[142,160,11],[196,92,8]].map(([x,y,q])=>c(x,y,q,BROWN,"")).join("")+c(154,170,5,BROWN,"")+c(198,150,5,BROWN,"")
});
})(typeof window!=="undefined"?window:globalThis);
