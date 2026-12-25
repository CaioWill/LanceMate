/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos do Começo 1. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HAIR,HOT,HOT2,INK,LEAF,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,at,c,car,clock,cup,flat,g,ground,house,kid,laptop,line,p,person,r,room,sky,tree}=A.kit;
const BLUE="#5aa3b8",GREY="#b9bfae",say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
/* rosto grande, para o que a pessoa sente */
const head=(mouth,more="",hair=HAIR)=>sky()+p("M84 240Q88 196 160 196T236 240z",LEAF)+c(160,120,78,HOT)+p("M80 112Q78 34 160 34T240 112Q222 66 160 66T80 112z",hair)+more+mouth;
const eyes=(y=116)=>c(132,y,7,INK,"")+c(188,y,7,INK,"");
const dress=(x,y,f,k=SKIN,s=1,h=HAIR)=>g(`translate(${x} ${y}) scale(${s})`,r(-13,60,10,34,k,4)+r(3,60,10,34,k,4)+p("M-13 4H13L30 66H-30z",f))+person(x,y,{s,b:f,k,h,long:1,half:1});
A.add({
student:room()+r(34,30,120,74,"#4d7563",4)+line("M52 54H112M52 74H92","#fff",4)+r(172,88,64,62,HOT2,14)+person(204,112,{b:HOT,s:1.1,l:"M-17 8-30 22-10 30",r:"M17 8 32 22 10 32"})+g("translate(204 140)",r(-26,-14,52,34,"#fff",3)+line("M0-14V20",INK,2.5)),
teacher:room()+r(24,26,170,104,"#4d7563",4)+say(108,72,"A B C",34,"#fff")+line("M52 98H164","#fff",4)+person(238,120,{b:HOT,s:1.08,l:"M-17 8-38-6-62-24",long:1})+line("M172 94 142 78",WOOD2,5),
doctor:room(SKY,STONE)+r(34,40,62,62,"#fff",6)+p("M58 50H72V64H86V78H72V92H58V78H44V64H58z",LEAF)+person(182,112,{b:"#fff",long:1,s:1.2,r:"M17 8 36 18 30 34"})+line("M170 112Q168 144 184 146T196 112",INK,4)+c(184,150,7,STONE)+r(212,140,30,40,"#fff",3)+line("M219 152H235M219 162H235",INK,2.5),
nurse:room(SKY,STONE)+person(120,112,{b:HOT,s:1.14,long:1,r:"M17 8 40 14 58 4"})+p("M100 72Q100 58 120 58T140 72z","#fff")+line("M120 60V70M115 65H125",HOT,3.5)+r(180,136,120,20,"#fff",8)+r(176,154,128,14,GREY,4)+line("M186 168V204M294 168V204",INK,6)+c(276,126,15,SKIN2)+p("M190 136Q196 116 230 116H256Q262 122 260 136z",BLUE),
driver:sky()+flat("M0 178H320V240H0z","#9aa59e")+line("M0 178H320",INK,3)+line("M20 214H76M132 214H188M244 214H300","#fff",5)+car(52,136,GOLD,1.6)+g("translate(158 132) scale(.86)",c(0,-6,14,SKIN)+p("M-15-10Q-14-24 0-24T15-10H24V-5H-15z",HOT)+p("M-18 14Q-16 6 0 6T18 14z",HOT)),
singer:room("#35505a","#24423a")+p("M100 0H220L270 240H50z","#f1dfa6",'opacity=".35"')+person(156,122,{b:HOT,s:1.2,long:1,r:"M17 8 32 4 18-8",l:"M-17 8-42-4-54-24"})+c(184,106,9,STONE)+line("M184 114 178 132",INK,6)+line("M238 62V38L262 32V56M56 76V52L80 46V70",GOLD,5)+c(231,63,8,GOLD)+c(255,57,8,GOLD)+c(49,77,8,GOLD)+c(73,71,8,GOLD),
friend:sky()+ground()+person(118,112,{b:HOT,s:1.1,r:"M17 8 40 6 58 10",k:SKIN2})+person(200,112,{b:HOT,s:1.1,l:"M-17 8-40 2-58 8"})+line("M250 60Q258 48 266 60Q274 48 282 60Q280 74 266 82Q252 74 250 60z",HOT2,5),
"boy":sky()+ground(206)+kid(160,130,{b:HOT,s:1.5,cap:HOT2})+c(236,204,22,"#fff")+flat("M236 193l10 8-4 12h-12l-4-12z",INK),
"girl":sky()+ground(206)+kid(160,130,{b:HOT,s:1.5,long:1,k:SKIN2,leg:SKIN2})+c(236,96,20,GOLD)+line("M236 116Q228 140 200 170",INK,2.5),
"man":sky()+ground(214)+person(104,120,{b:HOT,s:1.4})+p("M81 88Q83 116 104 116T127 88Q122 102 104 102T81 88z",HAIR)+line("M96 103Q104 109 112 103","#fff",3)+person(222,122,{b:STONE,s:1.35,long:1,k:SKIN2}),
"woman":sky()+ground(214)+person(98,122,{b:STONE,s:1.35,k:SKIN})+person(218,120,{b:HOT,s:1.4,long:1,k:SKIN2})+p("M191 176 178 206H258L245 176z",HOT),
happy:head(p("M118 142Q160 196 202 142z","#fff")+line("M118 142H202",INK,3),line("M118 118Q132 100 146 118M174 118Q188 100 202 118",INK,7)),
sad:head(line("M126 168Q160 138 194 168",INK,7)+p("M196 130Q208 148 196 154T186 142z",BLUE),eyes()+line("M112 94 142 84M208 94 178 84",INK,6)),
angry:head(r(124,146,72,22,"#fff",6)+line("M142 146V168M160 146V168M178 146V168",INK,3),eyes(120)+line("M108 84 148 104M212 84 172 104",INK,8)+line("M256 48 270 34M264 66 284 62M64 48 50 34M56 66 36 62",HOT2,6)),
sick:head(line("M134 160Q147 148 160 160T186 160",INK,6)+g("translate(196 156) rotate(28)",r(0,-6,64,12,"#fff",6)+r(4,-3,24,6,HOT2,3,"")),line("M118 118H146M174 118H202",INK,6)+p("M96 84Q160 52 224 84L228 60Q160 26 92 60z","#fff")),
young:sky()+ground()+person(112,122,{b:HOT,s:.94,l:"M-17 8-36-10-44-34",r:"M17 8 36-10 44-34"})+person(224,116,{b:GREY,h:"#e9e6da",s:1.02,l:"M-17 8-30 24-30 40"})+line("M194 156V206",WOOD2,6),
old:sky()+ground()+person(196,116,{b:HOT,h:"#fff",s:1.05,l:"M-17 8-32 24-34 38"})+line("M160 154V208",WOOD2,7)+c(188,94,7,"none")+c(204,94,7,"none")+person(84,128,{b:GREY,s:.88}),
tall:sky()+ground()+g("translate(160 0)",p("M-20 66H20V130H-20z",HOT)+r(-16,128,14,74,"#4b5f63",4)+r(2,128,14,74,"#4b5f63",4))+person(160,64,{b:HOT,s:1,half:1})+person(236,146,{b:GREY,s:.62})+person(76,146,{b:GREY,s:.62})+arrow("M284 196V34",284,30,-90),
short:sky()+ground()+person(152,158,{b:HOT,s:.5})+person(76,104,{b:GREY,s:1.08})+person(232,104,{b:GREY,s:1.08}),
strong:sky()+ground()+person(160,122,{b:HOT,s:1.06,l:"M-17 8-42 0-40-44",r:"M17 8 42 0 40-44"})+line("M92 66H228",INK,9)+r(70,34,20,64,HOT2,5)+r(230,34,20,64,HOT2,5)+r(54,46,16,40,HOT2,4)+r(250,46,16,40,HOT2,4),
married:sky()+ground()+person(116,116,{b:"#4b5f63",s:1.04,r:"M17 8 32 18 44 18"})+dress(204,116,"#fff",SKIN2,1.04)+p("M182 88Q176 64 204 62T226 88L236 150H224L220 90z","#fff",'opacity=".6"')+c(158,48,18,"none",`stroke="${HOT}" stroke-width="7"`)+c(182,48,18,"none",`stroke="${HOT}" stroke-width="7"`),
home:sky()+ground(200)+house(88,44,{s:1.36,wall:HOT,roof:HOT2,door:"#fff"})+tree(276,204,1)+line("M34 200Q60 186 88 200",LEAF,8)+p("M160 134Q138 118 142 105Q150 94 160 107Q170 94 178 105Q182 118 160 134z","#fff"),
"work":room(WALL,WOOD)+r(20,22,76,62,GLASS,3)+line("M58 22V84",INK,3)+person(150,102,{b:HOT,s:1.3,half:1,l:"M-17 8-34 26-20 44",r:"M17 8 34 26 20 44"})+p("M150 102 144 134 150 142 156 134z",INK)+at(150,152,.85,laptop(0,0,1,c(0,-8,7,GOLD)))+r(26,176,268,14,WOOD2,3)+line("M46 190V232M274 190V232",INK,8)+[0,1,2,3].map(i=>r(228+(i%2)*4,164-i*11,52,11,"#fff",2)).join("")+cup(66,160,.55)+clock(258,48,26,GOLD,270,0),
here:sky()+ground(170)+flat("M0 170H320V240H0z",LEAF)+line("M0 206Q80 176 160 204T320 196",WALL,14)+p("M160 188Q104 128 104 90Q104 34 160 34T216 90Q216 128 160 188z",HOT)+c(160,90,26,"#fff"),
today:room()+r(76,34,168,164,"#fff",8)+p("M76 74V44Q76 34 86 34H234Q244 34 244 44V74z",STONE)+line("M112 24V46M208 24V46",INK,8)+[0,1,2,3].map(i=>[0,1,2].map(j=>i===2&&j===1?r(88+i*38,84+j*36,34,32,HOT,6)+line(`M${96+i*38} ${100+j*36}l7 8 12-16`,"#fff",5):r(92+i*38,88+j*36,26,24,"#e9e6da",4,"")).join("")).join("")
});
})(typeof window!=="undefined"?window:globalThis);
