/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 5. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,S,SKIN,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,car,clock,drops,flat,g,ground,house,line,p,person,r,room,sky,sofa,tree}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const spot=()=>room(SKY,WOOD)+c(160,118,92,HOT,"");
const sun=(x,y,q,f=GOLD)=>c(x,y,q,f)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${(x+Math.cos(a)*(q+8)).toFixed(1)} ${(y+Math.sin(a)*(q+8)).toFixed(1)}L${(x+Math.cos(a)*(q+18)).toFixed(1)} ${(y+Math.sin(a)*(q+18)).toFixed(1)}`,f,5);}).join("");
const moon=(x,y,k,f=GOLD)=>at(x,y,k,p("M8-30A30 30 0 1 0 30 12A25 25 0 0 1 8-30z",f));
const stars=l=>l.map(([x,y])=>c(x,y,2.6,"#fff","")).join("");
const dark=(f=DARK)=>flat("M0 0H320V240H0z",f)+flat("M0 196H320V240H0z",INK)+stars([[34,40],[84,24],[130,58],[210,30],[286,46],[260,96],[52,104],[300,120]]);
const night=(x,y,w,h)=>r(x,y,w,h,DARK,3)+moon(x+w*.5,y+h*.5,Math.min(w,h)/90)+line(`M${x+w/2} ${y}V${y+h}`,INK,2);
const daywin=(x,y,w,h)=>r(x,y,w,h,GLASS,3)+c(x+w*.72,y+h*.34,h*.15,GOLD)+line(`M${x+w/2} ${y}V${y+h}`,INK,3);
const cup=(x,y,f,k=1)=>at(x,y,k,p("M20-24Q42-26 38-8Q34 4 16 0","none")+p("M-24-32H24V-8Q24 10 8 10H-8Q-24 10-24-8z",f));
const steam=(x,y,k=1,f=STONE)=>at(x,y,k,line("M-12 0Q-20-10-12-20T-12-38M4 0Q-4-10 4-20T4-38",f,5));
const glass=(x,y,f,k=1)=>at(x,y,k,p("M-24-46H24L18 34H-18z","#fff",S0)+flat("M-21-24H21L16.5 32H-16.5z",f)+p("M-24-46H24L18 34H-18z"));
const S0=`stroke="none"`;
const plate=(x,y,q,f="#fff",d=STONE)=>c(x,y,q,f)+c(x,y,q*.66,"none",`stroke="${d}" stroke-width="4"`);
const book=(x,y,f,k=1)=>at(x,y,k,p("M0-26Q-30-42-66-34V34Q-30 26 0 42Q30 26 66 34V-34Q30-42 0-26z",f)+p("M0-20Q-28-34-58-28V26Q-28 20 0 34Q28 20 58 26V-28Q28-34 0-20z","#fff")+line("M0-20V34",INK,3)+line("M-46-14Q-28-16-12-8M-46 0Q-28-2-12 6M46-14Q28-16 12-8M46 0Q28-2 12 6",STONE,4));
const bed=(x,y,f,k=1,o={})=>at(x,y,k,r(-104,-52,14,92,WOOD2,4)+r(92,-20,12,60,WOOD2,4)+r(-92,2,186,26,"#fff",5)+(o.x||r(-84,-18,46,22,"#fff",9))+p("M-40 4Q-36-18-10-18H82Q94-18 94-4V20H-40z",f));
const note=(x,y,f,k=1)=>at(x,y,k,line("M-14 26V-26L22-36V16",f,7)+c(-22,27,10,f,"")+c(14,17,10,f,""));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const pan=(x,y,f,k=1)=>at(x,y,k,line("M36 0H78",INK,9)+p("M-40-10H40V8Q40 18 28 18H-28Q-40 18-40 8z",f));
const tv=(x,y,f,k=1)=>at(x,y,k,r(-58,-40,116,74,f,8)+r(-48,-32,96,58,"#fff",3)+line("M-20 34-28 48M20 34 28 48",INK,6)+p("M-10-18 16-3-10 12z",f));
A.add({
live:sky()+ground(204)+house(56,22,{s:1.62,wall:WALL,roof:STONE,x:r(48,72,24,40,DARK,2)+person(60,86,{b:HOT,s:.5,l:"M-17 8-32-4-38-22"})})+tree(284,206,.9),
eat:room()+person(160,112,{b:HOT,s:1.3,half:1,r:"M17 8 34 10 18-8",l:"M-17 8-30 24-12 34"})+table(176)+plate(140,172,1)+p("M108 164H190L176 178H122z","#fff")+c(134,160,9,LEAF)+c(152,158,9,GOLD)+c(168,161,8,LEAF)+line("M188 112V82",INK,5),
drink:sky()+ground()+person(150,126,{b:HOT,s:1.5,half:1,r:"M17 8 40 0 24-14",l:"M-17 8-30 28-26 44"})+g("translate(196 88) rotate(-52)",glass(0,0,"#8fc7d6",.62)),
read:room()+sofa(100,120,GREY,STONE)+person(160,112,{b:HOT,s:1.14,l:"M-17 8-28 22-14 26",r:"M17 8 28 22 14 26"})+book(160,144,HOT,.62),
write:room()+table(150)+r(112,122,96,34,"#fff",3)+person(160,86,{b:HOT,s:1.2,half:1,l:"M-17 8-34 26-24 42",r:"M17 8 34 20 18 40"})+r(112,128,96,26,"#fff",3)+line("M122 140H160",BLUE,4)+g("translate(168 142) rotate(30)",r(-4,-42,8,36,HOT,2)+p("M-4-8H4L0 0z",INK)),
study:room()+table(156)+person(152,98,{b:HOT,s:1.14,half:1,l:"M-17 8-34 18-20 34",r:"M17 8 34 4 18-8"})+book(150,146,"#fff",.56)+r(222,112,52,14,LEAF,2)+r(226,126,46,14,HOT,2)+r(220,140,54,16,GOLD,2)+line("M62 156V112L84 96",INK,5)+p("M74 88 98 84 104 108 84 110z",GOLD),
speak:sky()+ground()+person(96,122,{b:HOT,s:1.3,r:"M17 8 36 6 44-12"})+bubble(150,30,132,72,HOT,-1)+line("M172 54H258M172 76H232","#fff",7),
play:room()+person(120,140,{b:HOT,s:1.04,half:1,r:"M17 8 34 12 46 4",l:"M-17 8-30 18-38 10"})+r(166,160,40,40,HOT,4)+r(210,160,40,40,GOLD,4)+r(188,118,40,40,LEAF,4)+say(186,188,"A",24,"#fff")+say(230,188,"B",24,"#fff")+say(208,146,"C",24,"#fff")+c(56,186,18,BLUE)+line("M42 176Q56 188 70 176",INK,3),
sleep:room(DARK,"#7d6a58")+night(210,24,70,56)+bed(158,166,HOT,1.24,{x:r(-84,-18,46,22,"#fff",9)+c(-56,-18,17,SKIN)+p("M-73-20Q-74-38-56-38T-39-20Q-50-28-73-20z",HAIR)+line("M-63-15H-59M-53-15H-49",INK,2.5)})+say(120,96,"z",26,"#fff")+say(144,72,"z",34,"#fff"),
"wake-up":room("#fbe3c4",WOOD)+daywin(30,22,76,62)+bed(176,176,GREY,1.06)+person(112,128,{b:HOT,s:1.1,half:1,l:"M-17 8-38-8-34-38",r:"M17 8 38-8 34-38"})+clock(276,92,24,GOLD,210,0),
start:sky()+flat("M0 130H320V240H0z","#d9a98a")+line("M0 130H320M0 176H320",INK,3)+line("M112 130V240",HOT,14)+person(84,120,{b:HOT,s:1.02,l:"M-17 8-34 16-44 2",r:"M17 8 32 18 42 8"})+arrow("M150 90H262",272,90,0,HOT)+line("M112 130V40",INK,5)+p("M112 40H156L146 54 156 68H112z",HOT),
finish:sky()+flat("M0 150H320V240H0z","#d9a98a")+line("M0 150H320",INK,3)+line("M96 206V46M250 206V46",INK,7)+r(88,36,170,34,"#fff",3)+[0,1,2,3,4,5,6,7,8,9].map(i=>r(88+i*17,36+(i%2)*17,17,17,INK,0,"")).join("")+line("M96 116Q172 132 250 110",HOT,8)+person(172,118,{b:HOT,s:1.06,l:"M-17 8-38-10-36-38",r:"M17 8 38-10 36-38"}),
walk:sky()+ground(202)+tree(276,204,1)+g("translate(136 108) scale(1.2)",line("M-4 46-22 80M4 46 24 78",INK,17)+line("M-4 46-22 80M4 46 24 78","#4b5f63",11)+person(0,0,{b:HOT,half:1,l:"M-17 8-32 26-22 40",r:"M17 8 32 24 42 14"}))+arrow("M54 218H196",206,218,0,HOT),
drive:sky()+flat("M0 178H320V240H0z","#9aa59e")+line("M0 178H320",INK,3)+car(34,116,GREY,1.86,{x:p("M46 7 55-6H69V7z",GLASS)})+person(166,108,{b:HOT,s:.62,half:1,r:"M17 8 30 14 38 6"})+c(196,116,11,"none")+arrow("M60 218H236",246,218,0,HOT),
clean:room()+r(188,48,100,110,GLASS,4)+line("M238 48V158",INK,4)+person(112,116,{b:HOT,s:1.2,r:"M17 8 44-8 74-14"})+r(188,84,30,22,HOT,5)+spark([[250,76],[268,128],[214,138]])+p("M44 176H76L72 208H48z",HOT)+line("M46 176Q60 154 74 176",INK,4),
cook:room()+r(170,140,124,66,"#fff",4)+r(188,158,88,36,DARK,4)+person(108,112,{b:HOT,s:1.2,r:"M17 8 40 22 56 14"})+p("M88 66Q82 48 98 48Q108 38 120 48Q136 48 128 66V74H88z","#fff")+pan(220,126,HOT,.94)+steam(214,104,.9),
watch:room()+tv(238,96,HOT,1.04)+line("M206 152H272",WOOD2,10)+sofa(24,128,GREY,STONE)+person(88,122,{b:HOT,s:1.06,r:"M17 8 34 12 44 0"}),
water:spot()+glass(160,122,"#9ed0de",1.66)+drops([[84,60],[232,58],[250,96]],"#ffffff"),
coffee:spot()+p("M96 162H224Q214 178 196 178H124Q106 178 96 162z",STONE)+cup(154,140,"#fff",1.72)+c(154,90,1,INK,"")+`<ellipse cx="154" cy="88" rx="38" ry="8" fill="#6b4428" ${S}/>`+steam(156,74,.8,"#fff"),
milk:spot()+glass(200,136,"#fff",1.3)+p("M96 70 108 48H140L152 70V170H96z","#fff")+line("M96 70H152",INK,3)+r(96,96,56,40,BLUE,0)+p("M124 102Q134 116 124 126T124 102","#fff"),
bread:spot()+p("M82 162Q66 160 70 130Q64 100 92 98H214Q256 92 252 132Q256 162 236 162z","#d99a52")+line("M116 104Q128 120 116 134M150 102Q162 120 150 134M184 102Q196 120 184 134","#fff1d6",6),
breakfast:room("#fbe3c4",WOOD)+sun(56,54,22)+table(156,20,280,WOOD2)+r(92,120,82,40,HOT,8)+p("M100 122Q96 100 118 104H148Q170 100 166 122V150H100z","#d99a52")+cup(222,138,HOT,1.1)+steam(222,96,.7)+c(56,140,16,"#fff")+c(56,140,7,GOLD),
lunch:room()+clock(258,54,34,STONE,0,0)+table(170,20,280,WOOD2)+c(136,122,64,HOT)+c(136,122,46,"#fff")+p("M106 122Q112 92 140 96Q150 122 132 144Q110 142 106 122z","#f3ecd2")+c(156,112,13,LEAF)+c(156,138,13,"#b5533c")+line("M50 84V152M222 84V152",INK,6),
dinner:dark("#4a4356")+moon(270,46,.8)+table(176,20,280,WOOD2)+p("M66 160Q66 88 148 88T230 160z",HOT)+c(148,82,9,HOT2)+r(52,160,192,12,"#fff",5)+line("M276 176V126",'#fff',9)+p("M276 118Q264 108 276 90Q288 108 276 118z",GOLD),
music:room()+note(112,104,HOT,1.7)+note(214,84,HOT,1.2)+note(236,166,HOT,.9)
});
})(typeof window!=="undefined"?window:globalThis);
