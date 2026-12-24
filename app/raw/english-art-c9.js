/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 9. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,SKIN,SKIN2,SKY,STONE,WOOD2,arrow,bubble,bus,c,chair,clock,cloud,flat,g,ground,house,line,p,person,r,room,sky}=A.kit;
const BLUE="#5aa3b8";
const GREY="#b9bfae";
const DARK="#35505a";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const at=(x,y,k,s,a=0)=>g(`translate(${x} ${y})${a?` rotate(${a})`:""} scale(${k})`,s);
const table=(y=146,x=30,w=260,f=WOOD2)=>r(x,y,w,13,f,3)+line(`M${x+20} ${y+13}V214M${x+w-20} ${y+13}V214`,INK,7);
const sun=(x,y,q,f=GOLD)=>c(x,y,q,f)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${(x+Math.cos(a)*(q+8)).toFixed(1)} ${(y+Math.sin(a)*(q+8)).toFixed(1)}L${(x+Math.cos(a)*(q+18)).toFixed(1)} ${(y+Math.sin(a)*(q+18)).toFixed(1)}`,f,5);}).join("");
const shirt=(x,y,f,k=1)=>at(x,y,k,p("M-20-44Q0-30 20-44L56-26 44 4 30-4V50H-30V-4L-44 4-56-26z",f));
const shoe=(x,y,f,k=1)=>at(x,y,k,p("M-40-26H-10Q-2-6 26 0Q44 4 44 18H-42z",f)+r(-44,17,90,9,"#fff",4)+line("M-6-12 4-18M4-6 14-12",INK,3));
const hat=(x,y,f,k=1)=>at(x,y,k,p("M-34 6Q-36-40 0-40T34 6z",f)+p("M-62 12Q-40-2 0-2T62 12Q40 24 0 24T-62 12z",f)+line("M-33-2Q0-10 33-2",INK,6));
const eyes=(y=116)=>c(132,y,7,INK,"")+c(188,y,7,INK,"");
const face=(mouth,more="",f=SKIN,h=HAIR)=>sky()+p("M84 240Q88 196 160 196T236 240z",LEAF)+c(160,120,78,f)+p("M80 112Q78 34 160 34T240 112Q222 66 160 66T80 112z",h)+more+mouth;
const legs2=(x,y,k,f,a,b,o={})=>at(x,y,k,line(a,INK,17)+line(b,INK,17)+line(a,"#4b5f63",11)+line(b,"#4b5f63",11)+person(0,0,{b:f,half:1,...o}));
const lens=(x,y,f,k=1)=>at(x,y,k,line("M26 26 58 60",f,16)+c(0,0,36,"none",`stroke="${INK}" stroke-width="15"`)+c(0,0,36,GLASS,`stroke="${f}" stroke-width="9"`));
const dress2=(x,y,f,k=1)=>at(x,y,k,p("M-18-54Q0-40 18-54L30-46 20-10 48 60H-48L-20-10-30-46z",f)+line("M-20-10H20",INK,4));
const trousers=(x,y,f,k=1)=>at(x,y,k,p("M-34-60H34L42 64H10L0-20-10 64H-42z",f)+line("M-34-46H34",INK,3));
A.add({
wear:room()+r(196,24,96,176,GLASS,40)+person(244,116,{b:HOT,s:1.04})+at(244,116,1.04,line("M0 0V50",INK,3)+c(5,16,2.5,INK,"")+c(5,30,2.5,INK,"")+p("M-24-32Q-24-56 0-56T24-32z",HOT2))+person(108,118,{b:HOT,s:1.24,l:"M-17 8-30 24-8 30",r:"M17 8 30 24 10 18"})+at(108,118,1.24,line("M0 0V50",INK,3)+c(5,16,2.5,INK,"")+c(5,30,2.5,INK,"")+p("M-24-32Q-24-56 0-56T24-32z",HOT2)),
wash:room(SKY,STONE)+p("M66 128H254L236 206H84z",HOT)+[[90,120,17],[122,110,22],[160,116,19],[196,108,22],[232,120,16]].map(([x,y,q])=>c(x,y,q,"#fff")).join("")+shirt(160,78,GOLD,.86)+c(60,70,8,"#fff")+c(262,60,10,"#fff")+c(280,92,6,"#fff"),
wait:sky()+ground()+line("M244 60V204",INK,8)+r(212,34,64,44,HOT,6)+at(244,56,.24,bus(-88,-40,"#fff",STONE))+person(140,120,{b:HOT,s:1.2,l:"M-17 8-30 24-10 30",r:"M17 8 30 24 10 30"})+clock(56,62,32,STONE,120,0),
"look-for":room()+person(88,120,{b:LEAF,s:1.2,r:"M17 8 40 14 56 12"})+lens(182,120,HOT,.9)+say(250,92,"?",64,HOT)+r(230,160,52,40,WOOD2,3),
rain:flat("M0 0H320V240H0z","#c8d8d6")+ground(206)+cloud(160,72,HOT,1.7)+[[92,116],[128,128],[164,116],[200,128],[236,116],[104,158],[142,168],[182,158],[220,168]].map(([x,y])=>line(`M${x} ${y+6}l-8 22`,BLUE,8)).join(""),
cry:face(p("M126 174Q160 138 194 174Q160 186 126 174z",INK),line("M112 118Q128 130 146 118M174 118Q192 130 208 118",INK,6)+line("M110 92 142 82M210 92 178 82",INK,6)+p("M116 130Q94 166 110 178T128 130zM204 130Q192 166 210 178T216 130z",BLUE),HOT),
laugh:face(p("M112 136Q160 216 208 136z",HOT)+line("M112 136H208",INK,4),line("M112 118Q128 98 146 118M174 118Q192 98 208 118",INK,7)+line("M44 92 24 82M40 122H18M276 92 296 82M280 122H302",HOT2,7)),
smile:face(line("M114 138Q160 186 206 138",HOT,13),eyes()),
sit:room()+at(104,150,1.5,chair(0,0,GREY))+at(142,104,1.3,line("M-6 46 34 48 34 80",INK,17)+line("M-6 46 34 48 34 80","#4b5f63",11)+person(0,0,{b:HOT,half:1,r:"M17 8 26 26 34 34"})),
stand:room()+at(212,150,1.3,chair(0,0,GREY))+person(116,102,{b:HOT,s:1.36})+line("M58 198V52M44 68 58 50 72 68",HOT2,6),
talk:sky()+ground()+person(84,136,{b:LEAF,s:1.14,r:"M17 8 34 4 42-8"})+person(236,136,{b:GOLD,s:1.14,long:1,k:SKIN2,l:"M-17 8-34 4-42-8"})+bubble(92,22,72,50,HOT,-1)+bubble(170,40,72,50,HOT,1)+line("M106 40H150M106 54H136M184 58H228M184 72H214","#fff",5),
sweep:room()+person(116,114,{b:LEAF,s:1.24,r:"M17 8 36 12 46 24",l:"M-17 8 10 24 36 44"})+line("M150 90 206 184",WOOD2,9)+g("translate(210 190) rotate(-30)",p("M-22-14H22L36 26H-36z",HOT)+line("M-14-6-20 20M0-6V20M14-6 20 20",HOT2,4))+[[252,206],[270,200],[284,208]].map(([x,y])=>c(x,y,4,GREY,"")).join(""),
push:room()+r(182,96,106,104,STONE,4)+line("M182 126H288",INK,3)+legs2(104,112,1.24,HOT,"M-6 46-32 74","M2 46 4 80",{l:"M-17 8 20 6 54 6",r:"M17 8 34 18 58 20"})+arrow("M196 66H270",280,66,0,HOT2),
pull:room()+r(196,110,96,90,STONE,4)+line("M196 154H126",WOOD2,7)+legs2(84,114,1.24,HOT,"M4 46 26 76","M-2 46-8 80",{l:"M-17 8 8 26 30 30",r:"M17 8 32 28 44 32"})+arrow("M126 40H52",42,40,180,HOT2),
shirt:room()+line("M160 30V52",INK,4)+shirt(160,124,HOT,1.6)+line("M160 84V200",INK,3)+[110,136,162].map(y=>c(168,y,3.5,INK,"")).join("")+p("M136 60 160 84 184 60","#fff"),
shoe:room()+shoe(150,132,HOT,2.1),
dress:room()+line("M160 22V46",INK,4)+dress2(160,122,HOT,1.42),
pants:room()+trousers(160,116,HOT,1.42),
hat:room()+table(168)+hat(160,132,HOT,1.6),
coat:room()+line("M160 18V34",INK,4)+p("M122 44Q160 60 198 44L240 68 256 166H226L218 108V208H102V108L94 166H64L80 68z",HOT)+line("M160 58V208",INK,4)+[92,124,156].map(y=>c(172,y,5,GOLD)).join("")+r(112,146,34,8,HOT2,2)+r(180,166,30,8,HOT2,2),
sock:room()+p("M118 34H188V128Q190 150 214 158Q248 170 236 196Q226 208 196 206Q132 204 120 158z",HOT)+r(112,28,82,24,"#fff",4)+line("M122 84H186M122 104H186","#fff",8),
newspaper:room()+table(178)+g("rotate(-4 160 112)",r(72,40,176,138,"#fff",3)+r(86,52,148,26,HOT,2)+r(86,90,66,52,HOT,2)+line("M166 94H232M166 108H232M166 122H222M166 136H232M86 156H232M86 168H200",STONE,5)),
outside:sky()+sun(270,46,18)+ground(200)+house(8,46,{s:1.36,wall:STONE,door:DARK})+person(222,126,{b:HOT,s:1.04,l:"M-17 8-36-8-34-30",r:"M17 8 36-8 34-30"})+arrow("M108 214H176",186,214,0,HOT2),
now:room()+line("M28 140H292",INK,7)+[64,112,208,256].map(x=>line(`M${x} 128V152`,INK,5)).join("")+c(160,140,18,HOT)+p("M160 108 134 66H186z",HOT)+clock(160,40,26,HOT,90,0),
kid:sky()+ground()+person(160,130,{b:HOT,s:1,l:"M-17 8-34-8-36-32"})+person(62,96,{b:GREY,s:1.18})+person(258,96,{b:GREY,s:1.18,long:1})+c(206,194,13,GOLD)
});
})(typeof window!=="undefined"?window:globalThis);
