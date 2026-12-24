/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 3. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GOLD,HAIR,HOT,HOT2,INK,LEAF,SKIN,SKY,STONE,WOOD,WOOD2,arrow,bus,c,clock,cloud,flat,g,ground,house,line,p,person,r,room,sky,tree,win}=A.kit;
const GREY="#b9bfae";
const DARK="#35505a";
const PALE="#f3b9a6";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const sun=(x,y,q,f=GOLD)=>c(x,y,q,f)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${(x+Math.cos(a)*(q+8)).toFixed(1)} ${(y+Math.sin(a)*(q+8)).toFixed(1)}L${(x+Math.cos(a)*(q+18)).toFixed(1)} ${(y+Math.sin(a)*(q+18)).toFixed(1)}`,f,5);}).join("");
const moon=(x,y,k,f=GOLD)=>at(x,y,k,p("M8-30A30 30 0 1 0 30 12A25 25 0 0 1 8-30z",f));
const stars=l=>l.map(([x,y])=>c(x,y,2.6,"#fff","")).join("");
const dark=(f=DARK)=>flat("M0 0H320V240H0z",f)+flat("M0 196H320V240H0z",INK)+stars([[34,40],[84,24],[130,58],[210,30],[286,46],[260,96],[52,104],[300,120]]);
const bed=(x,y,f,k=1,o={})=>at(x,y,k,r(-104,-52,14,92,WOOD2,4)+r(92,-20,12,60,WOOD2,4)+r(-92,2,186,26,"#fff",5)+(o.x||r(-84,-18,46,22,"#fff",9))+p("M-40 4Q-36-18-10-18H82Q94-18 94-4V20H-40z",f));
const cal=(cell,n=3,m=7)=>r(48,30,224,166,"#fff",8)+p("M48 66V40Q48 30 58 30H262Q272 30 272 40V66z",STONE)+line("M92 20V42M228 20V42",INK,8)+[...Array(n)].map((_,i)=>[...Array(m)].map((_,j)=>cell(60+j*200/m,78+i*114/n,200/m-7,114/n-8,i*m+j)).join("")).join("");
const tick=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-9 0-2 8 11-9",f,5));
const dots=(n,m,y)=>[...Array(n)].map((_,i)=>c(160+(i%m-(Math.min(m,n)-1)/2)*20,y+(i/m|0)*20,6.5,HOT2,"")).join("");
A.add({
number:room()+say(76,146,"1",96,HOT)+say(160,146,"2",96,HOT)+say(244,146,"3",96,HOT),
year:room()+[0,1,2].map(i=>[0,1,2,3].map(j=>r(38+j*62,26+i*62,54,52,HOT,5)+r(38+j*62,40+i*62,54,38,"#fff",3)+say(65+j*62,68+i*62,i*4+j+1,24,HOT2)).join("")).join(""),
hour:room()+clock(160,116,66,STONE,120,0)+`<path d="M160 28A88 88 0 1 1 100 52" fill="none" stroke="${HOT}" stroke-width="11" stroke-linecap="round"/>`+flat("M84 34 118 38 98 66z",HOT),
minute:room()+c(160,122,84,STONE)+c(160,122,70,"#fff")+p("M160 122V52A70 70 0 0 1 174.500 53.500z",HOT)+line("M160 122V58",INK,5)+c(160,122,6,INK,"")+r(150,20,20,18,STONE,3)+[1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return c(160+Math.sin(a)*60,122-Math.cos(a)*60,3,INK,"");}).join(""),
morning:flat("M0 0H320V240H0z","#fbe3c4")+sun(160,150,46,HOT)+p("M-10 240V160Q80 128 160 158T330 150V240z",LEAF)+cloud(70,60,"#fff",.6)+clock(268,58,30,STONE,210,0),
afternoon:sky()+sun(160,62,34,HOT)+ground(180)+tree(70,186,1)+person(226,130,{b:GREY,s:.86})+clock(276,48,30,STONE,90,0),
evening:flat("M0 0H320V240H0z",PALE)+flat("M0 0H320V70H0z","#7f8fa6")+c(120,176,50,HOT)+flat("M0 176H320V240H0z",INK)+line("M0 176H320",INK,3)+house(190,92,{s:.76,wall:DARK,roof:INK})+r(206,140,14,15,GOLD,2)+r(252,140,14,15,GOLD,2)+clock(52,48,30,STONE,210,0),
night:dark()+moon(160,100,1.9,HOT)+house(30,130,{s:.62,wall:DARK,roof:INK}),
midnight:dark()+clock(160,108,78,HOT,0,0)+moon(282,46,.6),
day:flat("M0 0H160V240H0z",SKY)+flat("M160 0H320V240H160z",DARK)+ground(196)+sun(70,120,20)+moon(252,120,.7)+stars([[200,40],[290,60],[216,90]])+arrow("M52 84Q160-10 262 74",266,78,48,HOT),
week:room()+cal((x,y,w,h,i)=>r(x,y,w,h,i>6&&i<14?HOT:"#e9e6da",4,"")),
month:room()+cal((x,y,w,h)=>r(x,y,w,h,HOT,4,""),4),
tomorrow:room()+cal((x,y,w,h,i)=>r(x,y,w,h,i===9?STONE:i===10?HOT:"#e9e6da",4,"")+(i===9?tick(x+w/2,y+h/2,.7,INK):""))+arrow("M126 148Q144 176 162 152",163,148,-60,HOT2),
monday:room()+cal((x,y,w,h,i)=>r(x,y,w,h,i===1?HOT:"#e9e6da",4)+say(x+w/2,y+h*.62,"SMTWTFS"[i],19,i===1?"#fff":INK),1),
sunday:room()+cal((x,y,w,h,i)=>r(x,y,w,h,i===0?HOT:"#e9e6da",4)+say(x+w/2,y+h*.62,"SMTWTFS"[i],19,i===0?"#fff":INK),1),
twelve:room()+say(160,128,"12",110,HOT)+dots(12,12,196),
fifteen:room()+say(160,122,"15",110,HOT)+dots(15,8,186),
twenty:room()+say(160,122,"20",110,HOT)+dots(20,10,186),
thirty:room()+say(160,112,"30",104,HOT)+dots(30,10,172),
half:room()+c(160,112,76,"#fff")+p("M160 36A76 76 0 0 1 160 188z",HOT)+line("M160 30V194",INK,5),
early:room("#d9dfe6",WOOD)+r(24,24,96,72,"#fbe3c4",3)+p("M52 78A20 20 0 0 1 92 78z",GOLD)+r(24,78,96,18,LEAF,2)+clock(226,76,46,HOT,150,0)+bed(150,176,GREY,.92,{x:r(-84,-14,46,18,"#fff",8)+c(-56,-14,15,SKIN)+p("M-71-16Q-72-32-56-32T-41-16Q-50-24-71-16z",HAIR)}),
class:room()+r(60,22,200,86,HOT,5)+say(118,78,"A B",38,"#fff")+line("M170 52H236M170 74H216","#fff",6)+person(276,110,{b:GREY,s:.92,l:"M-17 8-34-4-46-20"})+[60,130,200].map((x,i)=>person(x,190,{b:LEAF,s:.86,half:1,h:[HAIR,"#7a4a2c",HAIR][i],long:i===1})).join(""),
movie:flat("M0 0H320V240H0z",DARK)+r(44,24,232,122,HOT,5)+r(56,36,208,98,"#fff",3)+p("M142 58 190 85 142 112z",HOT)+[50,106,162,218,274].map((x,i)=>c(x,190,19,[HAIR,"#7a4a2c",INK][i%3])+r(x-26,204,52,40,HOT2,8)).join(""),
bus:sky()+flat("M0 176H320V240H0z","#9aa59e")+line("M0 176H320",INK,3)+bus(42,78,HOT,"#fff",1.32),
school:sky()+ground(204)+r(38,98,244,106,HOT,3)+p("M108 98 160 50 212 98z",HOT2)+line("M160 50V18",INK,4)+p("M160 18H190L182 28 190 38H160z",GOLD)+clock(160,82,15,"#fff",90,0)+r(142,152,36,52,WOOD2,2)+[54,96,190,232].map(x=>win(x,122,30,32)).join("")
});
})(typeof window!=="undefined"?window:globalThis);
