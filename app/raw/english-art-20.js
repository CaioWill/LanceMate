/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Desenhos da unidade 20. As capas e as peças comuns ficam em english-art.js. */
(function(root){
"use strict";
const A=root.EnglishArt||require("./english-art.js"),{GLASS,GOLD,HOT,HOT2,INK,LEAF,S,SKIN,SKIN2,SKY,STONE,WALL,WOOD,WOOD2,arrow,bubble,c,clock,flat,g,ground,line,p,person,r,room,sky,tree}=A.kit;
const NIGHT="#35505a",PEACH="#ffd9c9";
const say=(x,y,t,q=30,f=INK)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${q}" font-weight="700" text-anchor="middle" fill="${f}">${t}</text>`;
const cup=(x,y,k,lv,f=GLASS)=>g(`translate(${x} ${y}) scale(${k})`,p("M-34-50H34L26 50H-26z","#fff")+(lv?flat(`M${-34+8*(100-lv)/100+2} ${50-lv}H${34-8*(100-lv)/100-2}L24 48H-24z`,f):"")+`<path d="M-34-50H34L26 50H-26z" fill="none" ${S}/>`);
const jar=(x,y,k,body)=>g(`translate(${x} ${y}) scale(${k})`,p("M-40-44H40Q50-40 50-28V52Q50 64 38 64H-38Q-50 64-50 52V-28Q-50-40-40-44z",GLASS)+(body||"")+r(-42,-62,84,18,HOT,4));
const coins=(l)=>l.map(([x,y])=>c(x,y,11,GOLD)).join("");
const egg=(x,y,k=1)=>g(`translate(${x} ${y}) scale(${k})`,p("M0-18C12-18 16-2 16 4A16 14 0 0 1-16 4C-16-2-12-18 0-18z","#fff"));
const shoe=(x,y,k,f=HOT)=>g(`translate(${x} ${y}) scale(${k})`,p("M-26-18H-4Q0-2 24 0 34 4 32 14H-26z",f)+r(-28,12,62,8,"#fff",3));
const chair=(x,y,k,f=LEAF)=>g(`translate(${x} ${y}) scale(${k})`,r(-22,-46,44,42,f,5)+r(-26,-6,52,12,f,3)+line("M-20 8V38M20 8V38",INK,7));
const bowl=(x,y,k,f="#fff")=>g(`translate(${x} ${y}) scale(${k})`,p("M-64-20H64Q58 44 20 50H-20Q-58 44-64-20z",f));
const heads=(l)=>l.map(([x,y,f,k,h],i)=>g(`translate(${x} ${y})`,p("M-24 44Q-24 18 0 18T24 44z",f)+c(0,0,16,k)+p("M-17 0Q-18-20 0-20T17 0Q6-10 0-8-6-10-17 0z",h||"#3f302b"))).join("");
A.add({
enough:room(WALL,WOOD)+[56,124,196,264].map((x,i)=>person(x,102,{b:[HOT,LEAF,GOLD,NIGHT][i],k:i%2?SKIN2:SKIN,s:.85,long:i%2})+chair(x,184,.72,PEACH)).join("")+p("M150 53 157 60 171 45","none",`stroke="${LEAF}" stroke-width="8"`),
few:room(SKY,WOOD)+[0,1,2,3,4,5].map(i=>chair(48+i*45,168,.72,i===1||i===4?HOT:STONE)).join("")+person(93,122,{b:GOLD,s:.75,half:1})+person(228,122,{b:LEAF,k:SKIN2,s:.75,half:1,long:1}),
several:room(WALL,WOOD)+[[46,HOT],[78,GOLD],[110,LEAF],[142,NIGHT],[174,HOT],[206,PEACH],[238,LEAF]].map(([x,f],i)=>r(x,70+(i%3)*8,28,108-(i%3)*8,f,2)+line(`M${x+6} ${88+(i%3)*8}H${x+22}`,"#fff",4)).join("")+r(34,178,244,10,WOOD2,2),
plenty:room(PEACH,WOOD)+r(40,150,240,12,WOOD2,2)+line("M60 162V210M260 162V210",INK,8)+p("M56 150Q56 118 92 118T128 150z",GOLD)+[[150,138],[172,138],[161,119],[194,138],[183,119],[172,100]].map(([x,y],i)=>c(x,y,12,i%2?LEAF:HOT)).join("")+r(212,104,20,46,LEAF,5)+r(238,96,26,54,"#fff",3)+c(78,104,14,HOT)+c(104,102,14,GOLD),
dozen:room(SKY,WOOD)+r(44,64,232,108,WOOD,8)+[0,1].map(j=>[0,1,2,3,4,5].map(i=>egg(68+i*37,98+j*46,1)).join("")).join("")+say(160,48,"12",34,HOT2),
pair:room(WALL,WOOD)+shoe(110,138,1.7)+g("translate(214 138) scale(-1 1)",shoe(0,0,1.7))+`<path d="M52 176H272" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>`+say(162,74,"2",40,HOT2),
amount:room(SKY,WOOD)+r(52,36,216,110,"#fff",6)+say(160,106,"$ 250",50)+line("M84 126H236",HOT2,7)+r(52,36,216,20,LEAF,6),
budget:room(WALL,WOOD)+r(38,28,150,150,"#fff",5)+[58,86,114].map((y,i)=>line(`M56 ${y}H112`,STONE,6)+line(`M136 ${y}H168`,INK,6)).join("")+line("M56 136H168",INK,4)+line("M136 156H168",HOT2,7)+c(242,104,46,GOLD)+p("M242 104V58A46 46 0 0 1 284 122z",HOT)+p("M242 104 284 122A46 46 0 0 1 226 147z",LEAF),
donation:room(SKY,WOOD)+r(120,110,100,74,HOT,4)+r(146,104,48,9,INK,3)+p("M170 166C164 156 150 160 154 170 156 178 166 180 170 184 174 180 184 178 186 170 190 160 176 156 170 166z","#fff")+c(170,78,14,GOLD)+say(170,85,"$",18)+line("M72 40Q120 34 152 62",INK,24)+line("M72 40Q120 34 152 62",LEAF,17)+c(154,64,11,SKIN)+arrow("M210 66V88",210,98,90,HOT2),
crowd:sky()+heads([[40,96,HOT,SKIN],[88,84,LEAF,SKIN2],[138,92,GOLD,SKIN],[190,82,NIGHT,SKIN],[238,94,HOT,SKIN2],[284,86,LEAF,SKIN],[22,140,GOLD,SKIN2],[68,134,NIGHT,SKIN],[114,142,HOT,SKIN,"#dcdcd2"],[162,132,LEAF,SKIN],[212,140,GOLD,SKIN2],[262,134,HOT,SKIN],[306,142,NIGHT,SKIN],[44,188,LEAF,SKIN],[94,192,HOT,SKIN2],[142,184,GOLD,SKIN],[192,190,LEAF,SKIN,"#dcdcd2"],[240,186,NIGHT,SKIN2],[288,192,GOLD,SKIN]]),
space:room(WALL,WOOD)+r(62,54,196,124,"none",0).replace('fill="none"','fill="#fff" stroke-dasharray="10 8"')+arrow("M120 116H86",74,116,180,HOT2)+arrow("M200 116H234",246,116,0,HOT2)+r(20,120,34,60,LEAF,3)+r(268,104,34,76,HOT,3),
flour:room(SKY,WOOD)+p("M92 60 104 44H176L188 60V180H92z","#fff")+r(92,92,96,46,GOLD,0)+line("M140 100V130M140 112Q128 110 128 100M140 112Q152 110 152 100M140 124Q128 122 128 112M140 124Q152 122 152 112",INK,4)+p("M198 182Q206 156 232 156T272 182z","#fff")+p("M246 160 280 130 288 138 256 168z",WOOD2),
butter:room(WALL,WOOD)+`<ellipse cx="160" cy="164" rx="112" ry="16" fill="#fff" ${S}/>`+p("M82 126 104 104H232L212 126z","#f6d98b")+r(82,126,130,36,GOLD,2)+p("M212 126 232 104V140L212 162z","#c99a3e")+line("M110 126V162M138 126V162",INK,3)+p("M222 92 284 60Q296 66 286 78L232 104z",STONE),
jar:room(SKY,WOOD)+jar(160,122,1.05,flat("M-46 4H46V50Q46 60 36 60H-36Q-46 60-46 50z",GOLD)+r(-28,-18,56,30,"#fff",3)+line("M-16-4H16",INK,4)),
thick:room(WALL,WOOD)+r(70,92,180,86,HOT,6)+r(82,104,168,62,"#fff",2)+[116,128,140,152].map(y=>line(`M92 ${y}H250`,STONE,3)).join("")+arrow("M44 124V108",44,94,-90,HOT2)+arrow("M44 146V162",44,176,90,HOT2),
thin:room(WALL,WOOD)+r(70,160,180,18,LEAF,4)+r(82,165,168,8,"#fff",1)+arrow("M44 128V142",44,154,90,HOT2)+arrow("M44 206V196",44,184,-90,HOT2),
tight:room(SKY,WOOD)+person(160,126,{b:HOT,s:1.45,sad:1,l:"M-17 8-36 12-22 22",r:"M17 8 36 12 22 22"})+p("M134 130Q160 140 186 130V146Q160 138 134 146z",INK)+line("M108 128 120 134M108 152 120 146M212 128 200 134M212 152 200 146",HOT2,6),
loose:room(SKY,WOOD)+person(160,122,{b:LEAF,s:1.2})+p("M130 116 190 116 226 186 96 186z",HOT)+p("M132 118 98 164 116 174 138 146zM188 118 222 164 204 174 182 146z",HOT)+c(108,172,8,SKIN)+c(212,172,8,SKIN),
loud:room(PEACH,WOOD)+person(88,126,{b:LEAF,s:1.15,sad:1,l:"M-17 8-30-8-20-24",r:"M17 8 30-8 20-24"})+p("M296 60 226 92V126L296 158z",GOLD)+r(204,96,24,26,INK,4)+line("M190 80 172 66M184 108H160M190 136 172 150",HOT2,8),
deep:sky()+flat("M0 70H320V240H0z",GLASS)+flat("M0 70H40Q60 200 160 206T280 70H320V240H0z",WOOD)+line("M0 70H40Q60 200 160 206T280 70H320",INK,3)+line("M44 74H276","#fff",4)+arrow("M160 84V176",160,190,90,HOT2)+p("M196 120Q212 106 228 120 212 134 196 120zM196 120 184 112V128z",HOT),
count:room(WALL,WOOD)+[[58,1],[130,2],[202,3],[274,4]].map(([x,n])=>c(x,132,24,GOLD)+say(x,142,n,28)).join("")+[[72,118],[144,190],[216,262]].map(([a,b])=>line(`M${a} 92Q${(a+b)/2} 66 ${b-8} 92`,HOT2,5)).join(""),
add:room(SKY,WOOD)+bowl(160,148,1.15)+flat("M94 128H226Q222 150 208 164H112Q98 150 94 128z",GOLD)+egg(120,62,1.1)+say(168,82,"+",54,HOT2)+r(200,40,34,42,LEAF,4)+c(209,88,2,INK,"")+c(222,96,2,INK,""),
pour:room(WALL,WOOD)+g("translate(116 72) rotate(62)",p("M-30-40H26L36-26 28 44H-30z",HOT)+line("M-30-22Q-60-18-56 8T-30 26",INK,8))+line("M168 78Q190 84 192 130",GLASS,12)+cup(196,148,.9,58),
mix:room(SKY,WOOD)+bowl(156,144,1.3)+flat("M80 122H232Q226 150 210 166H102Q86 150 80 122z",GOLD)+line("M170 124 222 40",INK,15)+line("M170 124 222 40",WOOD2,9)+line("M112 92Q156 68 196 96",HOT2,6)+arrow("M112 92 106 96",100,100,145,HOT2),
full:room(WALL,WOOD)+cup(106,120,1.2,96)+cup(222,120,1.2,0)+p("M92 34 104 46 126 20","none",`stroke="${LEAF}" stroke-width="9"`),
donationjar:room(WALL,WOOD)+r(196,26,86,150,WOOD2,3)+c(212,104,6,GOLD)+r(60,152,130,12,WOOD2,2)+line("M74 164V214M176 164V214",INK,8)+jar(126,96,.86,coins([[-34,50],[-10,52],[14,50],[36,50],[-24,32],[2,34],[26,32],[-34,16],[-8,16],[18,16],[36,14],[-22,0],[6,0],[28,-2]])+r(-34,-30,68,24,"#fff",3)+say(0,-12,"THANKS",14,HOT2))+[[30,146],[48,140],[36,130]].map(([x,y])=>"").join("")+person(256,136,{b:HOT,s:1,long:1,l:"M-17 8-34 2-50-8"})+c(204,120,8,GOLD)
});
})(typeof window!=="undefined"?window:globalThis);
