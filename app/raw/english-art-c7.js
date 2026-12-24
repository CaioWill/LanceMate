/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 7. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,STONE,WALL,WOOD2,arrow,c,clock,flat,g,ground,house,line,p,person,plane,r,room,sky,tree,win}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const glass=(x,y,f,k=1)=>at(x,y,k,p("M-24-46H24L18 34H-18z","#fff",S0)+flat("M-21-24H21L16.5 32H-16.5z",f)+p("M-24-46H24L18 34H-18z"));
const S0=`stroke="none"`;
const plate=(x,y,q,f="#fff",d=STONE)=>c(x,y,q,f)+c(x,y,q*.66,"none",`stroke="${d}" stroke-width="4"`);
const bed=(x,y,f,k=1,o={})=>at(x,y,k,r(-104,-52,14,92,WOOD2,4)+r(92,-20,12,60,WOOD2,4)+r(-92,2,186,26,"#fff",5)+(o.x||r(-84,-18,46,22,"#fff",9))+p("M-40 4Q-36-18-10-18H82Q94-18 94-4V20H-40z",f));
const flower=(x,y,f,k=1)=>at(x,y,k,line("M0 0V44",LEAF,6)+p("M0 34Q18 18 26 24Q18 40 0 38z",LEAF)+[0,1,2,3,4].map(i=>g(`rotate(${i*72})`,p("M0-4Q-14-24 0-32Q14-24 0-4z",f))).join("")+c(0,0,8,GOLD));
const shirt=(x,y,f,k=1)=>at(x,y,k,p("M-20-44Q0-30 20-44L56-26 44 4 30-4V50H-30V-4L-44 4-56-26z",f));
const cross=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-8-8 8 8M8-8-8 8",f,5));
const heart=(x,y,f,k=1)=>at(x,y,k,p("M0 34Q-46 2-38-20Q-22-42 0-18Q22-42 38-20Q46 2 0 34z",f));
const spark=(l,f=GOLD)=>l.map(([x,y])=>p(`M${x} ${y-12}L${x+4} ${y-4} ${x+12} ${y} ${x+4} ${y+4} ${x} ${y+12} ${x-4} ${y+4} ${x-12} ${y} ${x-4} ${y-4}z`,f)).join("");
const trainy=(x,y,f,k=1)=>at(x,y,k,p("M-100-40H60Q96-40 104 6V22H-100z",f)+[0,1,2].map(i=>r(-88+i*44,-26,32,24,GLASS,3)).join("")+p("M52-26H64Q80-24 86-2H52z",GLASS)+line("M-96 10H100","#fff",4)+[-76,-40,20,62].map(q=>c(q,26,10,INK,"")).join(""));
A.add({
city:sky()+ground(204)+r(26,96,52,108,HOT,2)+r(84,46,58,158,HOT2,2)+r(148,78,56,126,HOT,2)+r(210,30,48,174,HOT2,2)+r(264,110,40,94,HOT,2)+[[36,108],[56,108],[36,134],[56,134],[36,160],[56,160],[96,60],[118,60],[96,88],[118,88],[96,116],[118,116],[96,144],[118,144],[158,92],[180,92],[158,120],[180,120],[158,148],[180,148],[220,46],[240,46],[220,74],[240,74],[220,102],[240,102],[220,130],[240,130],[272,124],[288,124],[272,150],[288,150]].map(([x,y])=>r(x,y,10,14,"#ffe9b8",1,"")).join(""),
street:sky()+house(14,40,{s:.8})+house(210,40,{s:.8})+tree(160,130,.7)+p("M118 128H202L300 240H20z",HOT)+line("M160 140V156M160 172V192M160 208V234","#fff",7),
park:sky()+flat("M0 120H320V240H0z",LEAF)+line("M0 120H320",INK,3)+tree(58,168,1.3,HOT)+tree(262,160,1.2,HOT)+`<ellipse cx="164" cy="204" rx="74" ry="20" fill="${GLASS}" ${S}/>`+r(116,132,92,10,HOT,3)+r(116,148,92,9,HOT,3)+line("M126 142V176M198 142V176",INK,5),
store:sky()+ground(204)+r(62,74,196,130,WALL,3)+p("M50 104 68 60H252L270 104z",HOT)+line("M104 62 96 102M136 62V102M184 62V102M216 62 224 102","#fff",9)+r(78,122,96,56,GLASS,3)+r(194,122,44,82,HOT,3)+shirt(112,152,GOLD,.4)+at(150,160,.5,flower(0,-24,HOT)),
supermarket:room(WALL,STONE)+[36,78].map(y=>line(`M20 ${y+24}H300`,WOOD2,8)+[...Array(9)].map((_,i)=>r(28+i*31,y-(i%3)*4,22,20+(i%3)*4,[LEAF,GOLD,BLUE][(i+y)%3],2)).join("")).join("")+line("M52 116H78L98 182H206",INK,7)+p("M82 128H228L208 172H96z",HOT)+line("M112 130 118 170M144 130V170M176 130V170M204 130 196 170","#fff",4)+c(116,200,11,INK,"")+c(192,200,11,INK,""),
hospital:sky()+ground(204)+r(48,70,224,134,HOT,3)+r(124,34,72,170,"#fff",3)+p("M152 48H168V62H182V78H168V92H152V78H138V62H152z",HOT)+r(142,158,36,46,GLASS,2)+[62,92,206,236].map(x=>win(x,88,22,24)+win(x,130,22,24)).join(""),
restaurant:room()+person(66,112,{b:GREY,s:.9,half:1})+person(254,112,{b:GREY,s:.9,half:1,long:1})+p("M60 146H260L250 176H70z",HOT)+r(150,176,20,36,INK,2)+plate(114,142,1)+p("M92 138H136L128 148H100z","#fff")+p("M184 138H228L220 148H192z","#fff")+line("M160 146V112",'#fff',8)+p("M160 106Q150 96 160 82Q170 96 160 106z",GOLD)+c(160,40,28,HOT)+line("M152 26V54M146 26V34Q148 40 152 40Q156 40 158 34V26M168 26Q178 34 168 44V54","#fff",4),
hotel:sky()+ground(204)+r(86,40,148,164,HOT,3)+[0,1,2].map(i=>[0,1,2,3].map(j=>win(100+j*32,82+i*26,20,18)).join("")).join("")+r(140,164,40,40,"#fff",2)+p("M130 164H190L182 150H138z",HOT2)+r(112,48,96,28,"#fff",4)+at(160,64,.24,bed(0,0,INK)),
airport:sky()+flat("M0 170H320V240H0z","#9aa59e")+line("M0 170H320",INK,3)+r(20,122,150,48,HOT,3)+[32,64,96,128].map(x=>r(x,134,24,18,GLASS,2)).join("")+r(196,72,20,98,"#fff",2)+p("M180 72 188 44H224L232 72z",HOT)+r(192,50,28,14,GLASS,2)+plane(110,58,"#fff",.72,-12)+line("M60 206H100M140 206H180M220 206H260","#fff",6),
station:sky()+flat("M0 190H320V240H0z",STONE)+line("M0 190H320M0 206H320",INK,4)+p("M20 62 60 34H260L300 62z",HOT)+line("M44 62V190M276 62V190",HOT,9)+trainy(166,154,"#fff",1.1)+clock(160,84,20,"#fff",90,0),
corner:sky()+flat("M0 0H320V240H0z",LEAF)+flat("M0 96H320V150H0zM138 0H192V240H138z","#9aa59e")+line("M8 123H120M210 123H312M165 8V80M165 166V232","#fff",5,'stroke-dasharray="14 14"')+r(16,16,104,66,STONE,4)+r(210,16,98,66,STONE,4)+r(16,166,104,66,STONE,4)+r(210,166,98,66,STONE,4)+c(200,88,24,HOT)+c(200,88,9,"#fff"),
garden:sky()+flat("M0 128H320V240H0z",LEAF)+line("M0 128H320",INK,3)+house(196,32,{s:.84})+[20,52,84,116,148].map(x=>p(`M${x} 160V112L${x+10} 100 ${x+20} 112V160z`,"#fff")).join("")+line("M16 124H172M16 146H172","#fff",6)+[[46,166],[104,176],[164,166],[222,178],[278,166]].map(([x,y],i)=>flower(x,y,HOT,.92)).join(""),
tree:sky()+ground(206)+g("translate(160 210) scale(2.1)",r(-6,-36,12,38,WOOD2,2)+p("M0-92Q30-92 28-64Q42-44 20-32H-20Q-42-44-28-64Q-30-92 0-92z",HOT)),
flower:sky()+ground(210)+flower(160,104,HOT,2.3),
people:sky()+ground()+[[44,84],[108,80],[172,84],[236,80],[284,86]].map(([x,y],i)=>person(x,y,{b:HOT2,s:.86,k:i%2?SKIN2:SKIN,long:i%3===1,h:i===4?"#fff":HAIR})).join("")+[[74,122],[140,118],[206,122],[264,124]].map(([x,y],i)=>person(x,y,{b:HOT,s:1,k:i%2?SKIN:SKIN2,long:i%2===0})).join(""),
near:sky()+ground(204)+house(28,100,{s:.94})+house(170,100,{s:.94})+arrow("M154 74H172",176,74,0,HOT)+arrow("M168 74H152",146,74,180,HOT)+line("M88 74V92M234 74V92",HOT,5)+line("M88 74H146M176 74H234",HOT,5,'stroke-dasharray="6 10"'),
behind:room()+c(196,116,42,HOT)+p("M76 92H204V200H76z",STONE)+p("M76 92H204V122H76z",GREY)+line("M140 92V122",INK,3),
"next-to":room()+p("M52 92H172V200H52z",STONE)+p("M52 92H172V122H52z",GREY)+line("M112 92V122",INK,3)+c(222,158,42,HOT),
between:room()+r(26,110,84,90,STONE,3)+r(26,110,84,24,GREY,3)+r(212,110,84,90,STONE,3)+r(212,110,84,24,GREY,3)+c(161,160,40,HOT),
under:room()+r(44,76,232,18,STONE,4)+r(62,94,15,110,STONE,3)+r(243,94,15,110,STONE,3)+c(160,166,38,HOT),
left:sky()+ground(200)+line("M224 66H112",HOT,30)+p("M40 66 122 20V112z",HOT)+person(236,142,{s:.96,b:GREY,l:"M-17 8-38 0-54-8"}),
right:sky()+ground(200)+line("M96 66H208",HOT,30)+p("M280 66 198 20V112z",HOT)+person(84,142,{s:.96,b:GREY,r:"M17 8 38 0 54-8"}),
beautiful:room()+r(78,20,164,132,GOLD,4)+r(92,34,136,104,"#fbe3c4",2)+c(160,104,28,HOT)+p("M92 138V112Q126 92 160 112T228 106V138z",LEAF)+flower(120,96,HOT,.6)+flower(204,92,HOT,.6)+spark([[52,48],[270,60],[262,130]])+person(60,186,{b:GREY,s:.9,half:1,r:"M17 8 26-6 14-16"})+heart(104,164,HOT,.4),
empty:room()+glass(104,128,"#8fc7d6",1.24)+at(222,128,1.24,p("M-24-46H24L18 34H-18z",HOT)+p("M-18-40H18L13 28H-13z","#fff"))+c(222,40,18,HOT)+cross(222,40,1),
bench:sky()+ground(200)+tree(276,202,1.2)+r(40,84,196,16,HOT,4)+r(40,106,196,16,HOT,4)+r(32,142,212,15,HOT,4)+line("M58 84V206M218 84V206",INK,8)
});
})(typeof window!=="undefined"?window:globalThis);
