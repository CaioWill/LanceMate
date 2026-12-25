/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 10. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HILL,HOT,HOT2,INK,LEAF,SKIN,SKIN2,STONE,WALL,WOOD,WOOD2,arrow,bag,bubble,c,car,clock,flat,g,ground,house,line,p,person,plane,r,room,sky,sofa,stride,tree}=A.kit;
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const sun=(x,y,q,f=GOLD)=>c(x,y,q,f)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${(x+Math.cos(a)*(q+8)).toFixed(1)} ${(y+Math.sin(a)*(q+8)).toFixed(1)}L${(x+Math.cos(a)*(q+18)).toFixed(1)} ${(y+Math.sin(a)*(q+18)).toFixed(1)}`,f,5);}).join("");
const moon=(x,y,k,f=GOLD)=>at(x,y,k,p("M8-30A30 30 0 1 0 30 12A25 25 0 0 1 8-30z",f));
const night=(x,y,w,h)=>r(x,y,w,h,DARK,3)+moon(x+w*.5,y+h*.5,Math.min(w,h)/90)+line(`M${x+w/2} ${y}V${y+h}`,INK,2);
const daywin=(x,y,w,h)=>r(x,y,w,h,GLASS,3)+c(x+w*.72,y+h*.34,h*.15,GOLD)+line(`M${x+w/2} ${y}V${y+h}`,INK,3);
const book=(x,y,f,k=1)=>at(x,y,k,p("M0-26Q-30-42-66-34V34Q-30 26 0 42Q30 26 66 34V-34Q30-42 0-26z",f)+p("M0-20Q-28-34-58-28V26Q-28 20 0 34Q28 20 58 26V-28Q28-34 0-20z","#fff")+line("M0-20V34",INK,3)+line("M-46-14Q-28-16-12-8M-46 0Q-28-2-12 6M46-14Q28-16 12-8M46 0Q28-2 12 6",STONE,4));
const bed=(x,y,f,k=1,o={})=>at(x,y,k,r(-104,-52,14,92,WOOD2,4)+r(92,-20,12,60,WOOD2,4)+r(-92,2,186,26,"#fff",5)+(o.x||r(-84,-18,46,22,"#fff",9))+p("M-40 4Q-36-18-10-18H82Q94-18 94-4V20H-40z",f));
const door=(x,y,w,h,f,o=0)=>r(x-7,y-7,w+14,h+7,WOOD2,2)+r(x,y,w,h,o?DARK:f,1)+(o?p(`M${x} ${y}L${x+w*.62} ${y+14}V${y+h+12}L${x} ${y+h}z`,f)+c(x+w*.5,y+h*.56,4,GOLD):r(x+w*.18,y+h*.1,w*.64,h*.32,f,2)+r(x+w*.18,y+h*.54,w*.64,h*.34,f,2)+c(x+w*.86,y+h*.5,5,GOLD));
const flower=(x,y,f,k=1)=>at(x,y,k,line("M0 0V44",LEAF,6)+p("M0 34Q18 18 26 24Q18 40 0 38z",LEAF)+[0,1,2,3,4].map(i=>g(`rotate(${i*72})`,p("M0-4Q-14-24 0-32Q14-24 0-4z",f))).join("")+c(0,0,8,GOLD));
const note=(x,y,f,k=1)=>at(x,y,k,line("M-14 26V-26L22-36V16",f,7)+c(-22,27,10,f,"")+c(14,17,10,f,""));
const shoe=(x,y,f,k=1)=>at(x,y,k,p("M-40-26H-10Q-2-6 26 0Q44 4 44 18H-42z",f)+r(-44,17,90,9,"#fff",4)+line("M-6-12 4-18M4-6 14-12",INK,3));
const face=(mouth,more="",f=SKIN,h=HAIR)=>sky()+p("M84 240Q88 196 160 196T236 240z",LEAF)+c(160,120,78,f)+p("M80 112Q78 34 160 34T240 112Q222 66 160 66T80 112z",h)+more+mouth;
const cal=(cell,n=3,m=7)=>r(48,30,224,166,"#fff",8)+p("M48 66V40Q48 30 58 30H262Q272 30 272 40V66z",STONE)+line("M92 20V42M228 20V42",INK,8)+[...Array(n)].map((_,i)=>[...Array(m)].map((_,j)=>cell(60+j*200/m,78+i*114/n,200/m-7,114/n-8,i*m+j)).join("")).join("");
const tick=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-9 0-2 8 11-9",f,5));
const heart=(x,y,f,k=1)=>at(x,y,k,p("M0 34Q-46 2-38-20Q-22-42 0-18Q22-42 38-20Q46 2 0 34z",f));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const key=(x,y,f,k=1,a=0)=>at(x,y,k,line("M14 0H66M50 0V16M64 0V20",INK,13)+line("M14 0H66M50 0V16M64 0V20",f,7)+c(0,0,20,f)+c(-4,0,7,"#fff"),a);
const tag=(x,y,f,t,k=1,a=0)=>at(x,y,k,p("M-60-30H34L62 0 34 30H-60z",f)+c(38,0,6,"#fff")+say(-14,13,t,36,"#fff"),a);
A.add({
yesterday:room()+cal((x,y,w,h,i)=>r(x,y,w,h,i===10?STONE:i===9?HOT:"#e9e6da",4,"")+(i===10?tick(x+w/2,y+h/2,.7,INK):""))+arrow("M162 150Q144 178 126 154",125,150,-120,HOT2),
last:sky()+ground()+[250,196,142].map(x=>person(x,124,{b:GREY,s:1})).join("")+person(80,124,{b:HOT,s:1})+arrow("M80 40V70",80,76,90,HOT2)+r(280,70,30,130,WOOD2,2),
visit:sky()+ground(204)+r(176,30,144,174,WALL,2)+door(200,70,70,134,STONE,1)+person(246,136,{b:GREY,h:"#fff",s:.86,long:1})+person(94,122,{b:HOT,s:1.16,r:"M17 8 36 10 50 2"})+flower(156,98,HOT,.7)+flower(172,106,GOLD,.6),
travel:sky()+plane(166,66,"#fff",1.1,-10)+ground(204)+bag(170,118,96,78,HOT,HOT2)+person(98,130,{b:LEAF,s:1.02,r:"M17 8 34 2 70-14"})+p("M78 100Q78 78 98 78T118 100z",GOLD),
"stay":room(WALL,WOOD)+A.kit.door(256,50,58,134)+arrow("M206 44H236",246,44,0,INK)+stride(204,124,.85,{b:STONE,r:"M17 8 34 4 40-8"})+stride(160,126,.0001,{b:STONE})+A.kit.at(18,0,1,sofa(16,122,HOT,HOT2))+person(92,116,{b:LEAF,s:1.15,half:1,l:"M-17 8-36 0-42 18",r:"M17 8 36 0 42 18"})+line("M80 156V200M106 156V200",INK,16)+line("M80 156V200M106 156V200","#4b5f63",10),
arrive:sky()+flat("M0 178H320V240H0z","#9aa59e")+line("M0 178H320",INK,3)+line("M16 210H172",HOT,8,'stroke-dasharray="16 12"')+car(42,126,GOLD,1.2)+p("M250 178Q206 128 206 96Q206 52 250 52T294 96Q294 128 250 178z",HOT)+c(250,96,20,"#fff"),
ask:sky()+ground()+person(92,130,{b:HOT,s:1.16,r:"M17 8 34 0 38-22"})+person(244,130,{b:GREY,s:1.16})+bubble(112,20,76,64,HOT,-1)+say(150,68,"?",46,"#fff"),
thank:sky()+ground()+person(88,130,{b:HOT,s:1.16,l:"M-17 8-24 24 2 20",r:"M17 8 26 24 6 24"})+person(244,130,{b:GREY,s:1.16,long:1,l:"M-17 8-34 14-44 8"})+r(168,132,34,30,GOLD,3)+bubble(108,18,84,68,"#fff",-1)+heart(150,56,HOT,.6),
"use":room(WALL,WOOD)+r(20,164,220,14,WOOD2,3)+line("M40 178V230M220 178V230",INK,8)+A.kit.at(196,150,1,line("M0 14V-10M-10-10H10",INK,6))+person(84,104,{b:LEAF,s:1.35,half:1,r:"M17 8 34-6 44-30",l:"M-17 8-26 28-8 40"})+g("translate(150 70) rotate(52)",r(-6,-6,12,70,WOOD2,4)+r(-26,-28,52,24,HOT,5))+line("M214 118 226 106M222 134H238M178 118 168 108",HOT2,5),
vacation:sky()+sun(262,48,22)+flat("M0 130H320V170H0z","#8fbfcb")+line("M0 130H320",INK,3)+flat("M0 162Q120 148 320 164V240H0z","#efd9a8")+line("M124 210V64",WOOD2,8)+p("M40 102Q124 0 208 102Q180 90 166 104Q144 90 124 104Q104 90 82 104Q68 90 40 102z",HOT)+p("M150 206 236 206 278 160 266 154 228 190H150z",HOT)+c(56,196,15,GOLD),
test:room()+r(78,18,164,196,"#fff",4)+[56,92,128,164].map((y,i)=>line(`M124 ${y}H214`,STONE,7)+r(94,y-10,20,20,"#fff",3)+tick(104,y,.8,HOT)).join("")+c(222,40,30,HOT)+say(222,52,"A",34,"#fff"),
homework:room()+daywin(28,20,70,54)+table(164)+r(96,92,128,74,HOT,4)+r(106,82,122,76,"#fff",3)+line("M120 100H214M120 116H214M120 132H180",STONE,5)+g("translate(214 142) rotate(36)",r(-6,-64,12,52,GOLD,2)+p("M-6-12H6L0 0z",INK))+at(254,60,.5,p("M-54 0 0-46 54 0V52H-54z",HOT)+r(-14,16,28,36,"#fff",2)),
song:room()+r(56,34,208,136,"#fff",4)+[70,86,102,118,134].map(y=>line(`M70 ${y}H250`,STONE,3)).join("")+note(112,100,HOT,1.1)+note(176,86,HOT,1.1)+line("M228 126V72",HOT,7)+c(220,128,11,HOT,""),
story:room()+book(160,162,HOT,1.4)+p("M118 118V70H132V58H142V70H152V44H168V70H178V58H188V70H202V118z",HOT)+r(152,92,16,26,"#fff",2)+line("M160 44V24",INK,3)+p("M160 24H180L174 31 180 38H160z",GOLD)+spark([[86,64],[236,60],[220,96]]),
price:room()+table(170)+shoe(130,142,STONE,1.2)+tag(206,86,HOT,"$",1.24,-18),
easy:room()+r(44,28,232,132,"#4d7563",5)+say(140,112,"1+1=",56,"#fff")+say(238,112,"2",60,HOT)+person(160,190,{b:HOT,s:.9,half:1,r:"M17 8 34-6 30-30"}),
difficult:room()+r(26,20,268,116,"#4d7563",5)+say(160,62,"7(x²−4)÷√y",36,"#fff")+say(160,112,"+ 38x³ = ?",36,"#fff")+person(160,176,{b:HOT,s:1.06,half:1,sad:1,l:"M-17 8-36-4-16-24",r:"M17 8 36-4 16-24"}),
boring:room()+table(170)+person(160,120,{b:HOT,s:1.4,half:1,sad:1,l:"M-17 8-32 30-14 34",r:"M17 8 34 14 14-6"})+say(228,64,"z",26,GREY)+say(252,42,"z",36,GREY)+clock(56,52,30,STONE,90,180),
funny:face(p("M112 146Q160 204 208 146z","#fff")+line("M112 146H208",INK,4),line("M112 108Q128 90 146 108M174 108Q192 90 208 108",INK,7)+c(160,126,20,HOT)+p("M52 92Q32 60 62 46Q74 18 104 34Q92 70 84 104z",HOT)+p("M268 92Q288 60 258 46Q246 18 216 34Q228 70 236 104z",HOT)),
delicious:face(line("M116 142Q160 178 204 142",INK,6)+p("M168 160Q172 194 192 190T200 146z",HOT),line("M112 112Q128 96 146 112M174 112Q192 96 208 112",INK,7))+heart(48,60,HOT,.5)+heart(272,60,HOT,.5),
expensive:room()+c(130,140,46,"none",`stroke="${INK}" stroke-width="17"`)+c(130,140,46,"none",`stroke="${GOLD}" stroke-width="10"`)+p("M100 72 114 54H146L160 72 130 100z",GLASS)+tag(230,100,HOT,"$$$",1.1,-10)+spark([[84,46],[176,44]]),
sunny:sky()+ground(190)+sun(160,92,50,HOT)+tree(48,198,.9)+house(224,112,{s:.74}),
alone:sky()+flat("M0 168H320V240H0z",HILL)+line("M0 168H320",INK,3)+r(108,166,104,10,WOOD2,3)+line("M120 176V206M200 176V206",INK,6)+person(160,128,{b:HOT,s:.9,half:1,sad:1})+tree(292,172,.6),
together:sky()+ground()+person(62,124,{b:HOT,s:1.04,r:"M17 8 30 16 42 10"})+person(128,124,{b:HOT,s:1.04,k:SKIN2,long:1,l:"M-17 8-20 14-22 10",r:"M17 8 30 16 42 10"})+person(194,124,{b:HOT,s:1.04,l:"M-17 8-20 14-22 10",r:"M17 8 30 16 42 10"})+person(260,124,{b:HOT,s:1.04,h:"#fff",l:"M-17 8-20 14-22 10"}),
wrong:room()+r(74,22,172,188,"#fff",4)+say(160,84,"2+2=5",40)+line("M118 112 202 184M202 112 118 184",HOT,17)
});
})(typeof window!=="undefined"?window:globalThis);
