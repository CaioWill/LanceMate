/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 6. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WOOD,WOOD2,bubble,c,flat,g,ground,line,p,person,puff,r,room,sky,speech,txt}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const spot=()=>room(SKY,WOOD)+c(160,118,92,HOT,"");
const sun=(x,y,q,f=GOLD)=>c(x,y,q,f)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${(x+Math.cos(a)*(q+8)).toFixed(1)} ${(y+Math.sin(a)*(q+8)).toFixed(1)}L${(x+Math.cos(a)*(q+18)).toFixed(1)} ${(y+Math.sin(a)*(q+18)).toFixed(1)}`,f,5);}).join("");
const cup=(x,y,f,k=1)=>at(x,y,k,p("M20-24Q42-26 38-8Q34 4 16 0","none")+p("M-24-32H24V-8Q24 10 8 10H-8Q-24 10-24-8z",f));
const steam=(x,y,k=1,f=STONE)=>at(x,y,k,line("M-12 0Q-20-10-12-20T-12-38M4 0Q-4-10 4-20T4-38",f,5));
const glass=(x,y,f,k=1)=>at(x,y,k,p("M-24-46H24L18 34H-18z","#fff",S0)+flat("M-21-24H21L16.5 32H-16.5z",f)+p("M-24-46H24L18 34H-18z"));
const S0=`stroke="none"`;
const bottle=(x,y,f,k=1)=>at(x,y,k,p("M-9-62H9V-42Q24-32 24-14V44H-24V-14Q-24-32-9-42z",f)+r(-11,-76,22,15,INK,3,"")+r(-23,-6,46,28,"#fff",2));
const apple=(x,y,f,k=1)=>at(x,y,k,p("M0-22Q-14-36-32-26Q-48-12-38 14Q-26 40-8 34Q0 30 8 34Q26 40 38 14Q48-12 32-26Q14-36 0-22z",f)+line("M0-22Q0-36 8-44",WOOD2,5)+p("M6-36Q18-52 32-46Q26-30 6-36z",LEAF));
const phone=(x,y,f,k=1,a=0)=>at(x,y,k,r(-30,-54,60,108,f,10)+r(-22,-42,44,76,"#fff",3)+c(0,44,4,"#fff",""),a);
const cal=(cell,n=3,m=7)=>r(48,30,224,166,"#fff",8)+p("M48 66V40Q48 30 58 30H262Q272 30 272 40V66z",STONE)+line("M92 20V42M228 20V42",INK,8)+[...Array(n)].map((_,i)=>[...Array(m)].map((_,j)=>cell(60+j*200/m,78+i*114/n,200/m-7,114/n-8,i*m+j)).join("")).join("");
const tick=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-9 0-2 8 11-9",f,5));
const cross=(x,y,k=1,f="#fff")=>at(x,y,k,line("M-8-8 8 8M8-8-8 8",f,5));
const heart=(x,y,f,k=1)=>at(x,y,k,p("M0 34Q-46 2-38-20Q-22-42 0-18Q22-42 38-20Q46 2 0 34z",f));
const bulb=(x,y,f,k=1)=>at(x,y,k,p("M-12 22Q-12 12-22 2Q-34-14-24-32Q-14-46 0-46T24-32Q34-14 22 2Q12 12 12 22z",f)+r(-11,22,22,14,STONE,3));
const bowl=(x,y,f,k=1)=>at(x,y,k,p("M-52-8H52Q50 34 18 40H-18Q-50 34-52-8z",f));
const cakey=(x,y,f,k=1)=>at(x,y,k,r(-52,-10,104,44,f,5)+p("M-52-6Q-52-22-40-22H40Q52-22 52-6V2Q42 14 32 2Q22 14 11 2Q0 14-11 2Q-22 14-32 2Q-42 14-52 2z","#fff")+line("M-24-24V-38M0-24V-38M24-24V-38",GOLD,5)+c(-24,-43,4,HOT2,"")+c(0,-43,4,HOT2,"")+c(24,-43,4,HOT2,"")+r(-64,34,128,8,STONE,4));
const coin=(x,y,q=14)=>c(x,y,q,GOLD)+line(`M${x} ${y-q*.45}V${y+q*.45}`,INK,3);
A.add({
like:sky()+ground()+person(126,124,{b:LEAF,s:1.36,r:"M17 8 36 0 44-14"})+cup(214,104,"#fff",.9)+heart(214,46,HOT,.72),
love:sky()+heart(160,124,HOT,2.5)+person(160,130,{b:"#fff",s:1.1,half:1,l:"M-17 8-34 14-44 0",r:"M17 8 34 14 44 0"}),
want:sky()+ground()+person(82,130,{b:LEAF,s:1.1,r:"M17 8 38-4 52-16"})+c(128,86,5,"#fff")+c(142,74,8,"#fff")+puff(222,66,1.6)+cakey(222,72,HOT,.86),
"know":room(SKY,WOOD)+person(196,122,{b:HOT,s:1.35,l:"M-17 8-34-14-30-40",r:"M17 8 30 24 28 40"})+r(20,24,96,76,"#4d7a66",4)+txt(68,76,"?",50,"#fff")+speech(214,14,92,56,A.kit.tick(0,0,1.2,HOT2),-1)+person(48,152,{b:STONE,s:.85,k:SKIN2})+person(104,152,{b:STONE,s:.85,long:1}),
understand:sky()+ground()+person(74,126,{b:GREY,s:1.14,r:"M17 8 34 2 42-14"})+person(246,126,{b:HOT,s:1.14,l:"M-17 8-32 24-30 40"})+bubble(96,20,92,56,"#fff",-1)+line("M112 40H172M112 56H150",STONE,6)+c(246,48,24,HOT)+tick(246,48,1.5),
need:flat("M0 0H320V240H0z","#fbe3c4")+sun(268,48,24)+flat("M0 180Q80 156 170 180T320 176V240H0z",GOLD)+person(92,122,{b:LEAF,s:1.16,sad:1,r:"M17 8 40 4 58-2",l:"M-17 8-34 4-44-4"})+bottle(220,150,HOT,.86),
help:sky()+ground()+r(108,104,104,64,WOOD2,4)+line("M108 128H212M160 104V168",INK,3)+person(74,118,{b:GREY,s:1.14,r:"M17 8 32 24 34 38"})+person(246,118,{b:HOT,s:1.14,l:"M-17 8-32 24-34 38"}),
call:sky()+ground()+person(134,124,{b:LEAF,s:1.42,r:"M17 8 40 10 26-12"})+phone(176,96,HOT,.36,18)+line("M202 74Q216 90 206 108M222 60Q242 88 226 122M242 48Q268 86 246 136",HOT,7),
buy:room()+r(172,128,130,78,WOOD2,4)+person(246,92,{b:GREY,s:1.02,half:1,l:"M-17 8-34 20-46 18"})+person(88,120,{b:LEAF,s:1.18,r:"M17 8 40 12 60 8"})+p("M136 84H188L194 142H130z",HOT)+line("M148 84Q148 62 162 62T176 84",INK,5)+coin(210,120,12),
pay:room()+r(196,86,84,96,DARK,8)+r(208,98,60,28,GLASS,3)+[0,1,2].map(i=>[0,1,2].map(j=>r(210+j*20,136+i*14,14,9,"#fff",2,"")).join("")).join("")+g("translate(116 128) rotate(-8)",r(-62,-34,116,72,HOT,8)+r(-62,-18,116,14,INK,0,"")+r(-48,12,44,12,"#fff",2))+line("M20 176 66 140",INK,26)+line("M20 176 66 140",SKIN,20),
sell:sky()+ground()+r(66,130,188,72,WOOD2,3)+p("M54 74 74 36H246L266 74z",HOT)+line("M70 74V130M250 74V130",INK,5)+line("M106 38 98 72M160 38V72M214 38 222 72","#fff",8)+person(160,100,{b:HOT,s:.9,half:1,l:"M-17 8-38-2-48-16"})+[90,112].map(x=>apple(x,122,"#c0392f",.3)).join("")+[208,230].map(x=>c(x,122,10,GOLD)).join(""),
tea:spot()+cup(154,142,"#fff",1.8)+`<ellipse cx="154" cy="86" rx="40" ry="8" fill="#c98a3c" ${S}/>`+line("M130 86Q112 104 108 118",INK,3)+r(96,118,24,26,GOLD,3)+steam(158,72,.8,"#fff"),
juice:spot()+glass(150,126,"#f3a53c",1.6)+line("M160 98 186 34H204",BLUE,8)+c(230,166,26,"#f0a03c")+c(230,166,19,"#ffe0a8","")+line("M230 148V184M212 166H248","#f0a03c",3),
meat:spot()+p("M80 122Q82 74 146 76Q222 62 240 108Q250 160 196 164Q170 158 150 168Q78 176 80 122z","#b5453a")+p("M96 122Q98 90 148 92Q210 80 224 112Q230 146 194 148Q168 144 148 152Q94 158 96 122z","#d9776a",S0)+c(194,114,17,"#fff")+c(194,114,7,"#e9d8c0"),
chicken:spot()+p("M78 146Q78 88 140 84Q206 80 224 120Q232 160 190 164H112Q80 166 78 146z","#d58a43")+line("M202 128Q236 120 246 92","#fff",13)+c(248,84,9,"#fff")+c(258,94,8,"#fff")+p("M150 150Q206 150 212 122Q180 104 150 128z","#c2762f")+r(66,162,188,13,"#fff",6),
rice:spot()+p("M92 118Q104 72 160 72T228 118z","#fff")+[[120,102],[140,90],[158,100],[176,86],[196,102],[146,110],[182,110]].map(([x,y])=>line(`M${x} ${y}l7 -4`,STONE,4)).join("")+bowl(160,126,BLUE,1.4),
cheese:spot()+p("M72 122 216 70Q248 80 248 122z","#f2c84f")+p("M72 122H248V166H72z","#f2c84f")+c(112,144,10,"#d9a52e")+c(166,140,13,"#d9a52e")+c(218,150,8,"#d9a52e")+c(204,102,9,"#d9a52e"),
sugar:spot()+p("M88 106H232L218 168H102z",BLUE)+p("M92 106Q120 66 160 72T228 106z","#fff")+[[118,92],[146,84],[178,86],[200,96]].map(([x,y])=>c(x,y,2.5,GREY,"")).join("")+r(222,150,28,28,"#fff",3)+r(250,162,22,20,"#fff",3)+line("M190 84 238 40",INK,6),
fruit:room(SKY,WOOD)+c(160,114,92,HOT,"")+apple(120,98,"#c0392f",.88)+c(168,92,28,"#f0a03c")+p("M196 118Q234 110 236 66Q246 62 248 72Q256 122 208 134z","#f2c84f")+bowl(164,132,"#fff",1.5),
soccer:sky()+flat("M0 150H320V240H0z",LEAF)+line("M0 150H320",INK,3)+line("M196 150V70H306V150M214 70V150M240 70V150M266 70V150M196 96H306M196 122H306","#fff",4)+g("translate(92 112) scale(1.16)",line("M4 46 30 66",INK,17)+line("M4 46 30 66","#4b5f63",11)+r(-15,46,13,44,"#4b5f63",4)+person(0,0,{b:HOT,half:1,l:"M-17 8-38 0-46-14",r:"M17 8 32 22 42 18"}))+c(158,196,19,"#fff")+p("M158 184 169 192 165 205H151L147 192z",INK),
game:room()+at(120,120,1,r(-46,-46,92,92,HOT,14)+[[-24,-24],[24,24],[0,0],[24,-24],[-24,24]].map(([x,y])=>c(x,y,8,"#fff","")).join(""),-12)+at(222,144,.8,r(-46,-46,92,92,HOT,14)+[[-22,-22],[22,22]].map(([x,y])=>c(x,y,8,"#fff","")).join(""),14),
question:sky()+ground()+person(80,130,{b:LEAF,s:1.16,r:"M17 8 34-8 32-34"})+bubble(134,22,150,118,HOT,-1)+say(209,114,"?",92,"#fff"),
answer:sky()+ground()+person(240,130,{b:LEAF,s:1.16,l:"M-17 8-34 0-42-16"})+bubble(36,24,150,108,HOT,1)+tick(110,80,4)+g("translate(280 40)",say(0,14,"?",40,GREY)),
never:room()+cal((x,y,w,h)=>r(x,y,w,h,"#e9e6da",4,"")+cross(x+w/2,y+h/2,.8,HOT)),
always:room()+cal((x,y,w,h)=>r(x,y,w,h,HOT,4,"")+tick(x+w/2,y+h/2,.8))
});
})(typeof window!=="undefined"?window:globalThis);
