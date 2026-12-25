// SPDX-License-Identifier: AGPL-3.0-only
/* Draws the medals of the achievements: node tools/build-medals.cjs [folder]. Original art, no internet, no fonts.
   The rule of the family:
   - Canvas 64×64. A disc of metal, a field of enamel, one symbol in relief and two ribbon tails below. Light from the top left.
   - Metal and outline say the effort: bronze is a plain disc, silver is scalloped, gold is a sun with points. Colour is never the only sign.
   - Enamel and ribbon say the group: learning green, participation blue, competition wine, community purple, English orange.
   - One symbol, filled, ivory, inside a circle of 15 around the centre. Details are cut in the dark enamel, 1.4 or wider. Gold only for one accent.
   - No text except one or two letters or digits drawn as shapes. Locked medals use the same file; the page takes the colour away. */
const fs=require("node:fs"),path=require("node:path");
const METAL={bronze:["#f3c79b","#b9743f","#74401d"],silver:["#ffffff","#b4bfc6","#66747d"],gold:["#fff0ae","#e2ac35","#93610f"]};
const GROUP={learning:["#2f8f6b","#0f4a37"],participation:["#3d7fc0","#173f70"],competition:["#c0455c","#65182b"],community:["#8a66c4","#432a74"],english:["#e07b3c","#8a3a10"]};
const pawn='<circle cy="-8.500" r="5"/><path d="M-5-4H5v2.400H3C3.300 2 4.800 4.600 7.500 7v2.500h-15V7C-4.800 4.600-3.300 2-3-1.600h-2z"/><path d="M-9.500 11h19v4h-19z"/>';
const rook='<path d="M-9.500-14h4.700v3.600h2.600V-14h4.400v3.600h2.600V-14h4.700v7.300L6.300-3.500v8.800L9 8v2H-9V8l2.700-2.700v-8.800l-3.200-3.200z"/><path d="M-11 11.500h22V15h-22z"/>';
const king='<path d="M-1.600-15.500h3.200v2.600h2.600v3H1.600v3h-3.200v-3h-2.600v-3h2.600z"/><path d="M0-5.200c2-2.800 5-4 8-3 4.300 1.500 5.200 6 2.300 10L7.300 6.500V9.700H-7.300V6.500L-10.300 1.800c-2.900-4-2-8.500 2.300-10 3-1 6 .2 8 3z"/><path d="M-9.500 11.200h19V15h-19z"/>';
const knight='<path d="M-8.500 9.700c-.4-6 2.200-9.200 6.300-12.200-2.400.4-4.400 1.200-6 3.700-1 1.500-3.200 1.300-4-.2-.8-1.600-.3-3 .8-4.500l4.700-7.300-.6-4.200 4.200 2.600C5.500-12.800 11.300-6 11 3.200c-.1 2.600-.7 4.700-1.600 6.500z"/><path d="M-10.500 11.200h22V15h-22z"/>';
const eye='<circle cx="-2.800" cy="-7.600" r="1.300"/>';
const at=(x,y,s,art,more="")=>`<g transform="translate(${x} ${y})${more} scale(${s})">${art}</g>`;
const check=(x,y,s=1,w=3.4)=>`<path d="M${x-5*s} ${y}l${3.6*s} ${3.8*s} ${6.600*s}-${7.800*s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const line=(d,w)=>`<path d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star=(x,y,r)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;return (i?"L":"M")+(x+q*Math.cos(a)).toFixed(1)+" "+(y+q*Math.sin(a)).toFixed(1);}).join("")}z"/>`;
const heart=(x,y,s)=>at(x,y,s,'<path d="M0 10C-7 4.800-10.500 1-10.500-3.600A5.600 5.600 0 0 1 0-6.400 5.600 5.600 0 0 1 10.500-3.600C10.500 1 7 4.800 0 10z"/>');
/* id: [metal, group, ivory shapes, shapes cut in the dark enamel, gold accent] */
const MEDALS={
fundamentos:["bronze","learning",at(0,-5,.72,pawn)+'<path d="M-8.500 7h17v3.600h-17zM-14 11.600h28v3.800h-28z"/>',line("M0 7.200v3M-5 11.800v3.300M5 11.800v3.300",1.4)],
calculo:["silver","learning",'<path d="M-7.500 7.500a6 6 0 0 1-3.500-10.300A7 7 0 0 1-2.500-11a7.500 7.500 0 0 1 12 2.300A6.300 6.300 0 0 1 9 4.500 6 6 0 0 1 2 7.300a7 7 0 0 1-9.500.2z"/><circle cx="-8" cy="10.800" r="2.300"/><circle cx="-12" cy="14.200" r="1.400"/>',at(0.500,-2.600,.5,king)],
garfo:["bronze","learning",at(-2.500,1,.9,knight),at(-2.500,1,.9,eye),line("M8-6l5-5M8.500-11.500h5v5M9 4l5 5M9 9.500h5v-5",2.400)],
finais:["silver","learning",at(-3.500,-1,.88,king),'<path d="M4.500 15.500V9.500L7 5.500a4.700 4.700 0 1 1 6.500 0l3 4v6z"/>',`<g fill="#fff6df">${at(10,5.500,.58,pawn)}</g>`],
aplicacao:["silver","learning",at(0,-6,.66,pawn)+'<path d="M0 8.500C-4 5.500-9 5-14 6v8.500c5-1 10-.5 14 2 4-2.500 9-3 14-2V6C9 5 4 5.500 0 8.500z"/>',line("M0 9v6.500",1.5)],
defesa:["bronze","learning",'<path d="M0-15.500 12.500-11v9.500C12.500 6.500 7.500 12 0 15.500-7.500 12-12.500 6.500-12.500-1.500V-11z"/>',at(0,-1,.58,rook)],
revisao:["silver","learning",line("M11.500-5.500A12.300 12.300 0 1 0 12 4.500",4)+'<path d="M14.800-13v10.500H4.500z"/>',"",check(-.8,1.200,1.05,3.8)],
evolucao:["silver","learning",'<path d="M-14 15v-6h7.500V4H.5v-5H14v16z"/>'+at(7,-8.300,.44,pawn),"",line("M-12.500 2.500-4-6M-9-6.500h5.500V-1",2.400)],
comunidade:["silver","community",'<path d="M0-13.500c5.800 0 9.800 4 9.800 9 0 3.600-2 5.800-3.600 7.800-1 1.200-1.600 2.200-1.700 3.500h-9c-.1-1.300-.7-2.300-1.700-3.500-1.600-2-3.600-4.200-3.600-7.800 0-5 4-9 9.800-9zM-4.300 8.300h8.600v2.600h-8.600zM-3 12.200h6v1.300L1.500 15.300h-3L-3 13.500z"/>',line("M-3.500-4 0-1l3.500-3M0-1v6",1.700),line("M-14-11.500l1.800 1.300M14-11.500l-1.800 1.300M-15-3h1.800M15-3h-1.800",2)],
qualidade:["silver","community",line("M5.500 5.500 12.500 12.500",5)+'<circle cx="-3" cy="-3" r="11"/>','<circle cx="-3" cy="-3" r="7.600"/>',check(-3.300,-3.200,.85,3)],
primeiro:["bronze","participation",line("M-11-14v29",3)+'<path d="M-9-13.500c5-2.500 9 2.500 14 1 3-.8 5.500-1.800 8-1.500V3c-2.500-.3-5 .7-8 1.500-5 1.500-9-3.500-14-1z"/>','<path d="M-9-13.500c2-1 3.700-.9 5.500-.4v5.600c-1.800-.5-3.500-.6-5.500.4zM-3.500-8.300c1.800.5 3.600 1.200 5.500 1.300v5.600c-1.900-.1-3.700-.8-5.500-1.300zM2-12.600c1 .1 2 .100 3-.100 1-.2 1.800-.5 2.600-.7v5.600C5.800-7.300 4-6.900 2-7zM7.600-7.800C9.400-8.300 11.200-8.700 13-8.500v5.600c-1.800-.2-3.600.2-5.400.7zM-9-2.300c2-1 3.700-.9 5.500-.4v5.500C-5.300 2.300-7 2.500-9 3.500zM2-1.400c2 .1 3.800-.3 5.600-.8v5.700C5.800 4.200 4 5 2 4.800z"/>'],
veterano:["gold","participation",'<path d="M-12.500-12.500h25v25h-25z"/>','<path d="M-6.250-12.500H0v6.250h-6.250zM6.250-12.500h6.250v6.250H6.250zM-12.500-6.250h6.250V0h-6.250zM0-6.250h6.250V0H0zM-6.250 0H0v6.250h-6.250zM6.250 0h6.250v6.250H6.250zM-12.500 6.250h6.250v6.250h-6.250zM0 6.250h6.250v6.250H0z"/>',`<g stroke="#12305c" stroke-width="1.600" stroke-linejoin="round">${star(0,.3,10.500)}</g>`],
maia:["bronze","participation",'<path d="M-1.300-13h2.600v4h-2.600z"/><circle cy="-13.300" r="2.500"/><path d="M-8-9H8a4 4 0 0 1 4 4V6.500a4 4 0 0 1-4 4H-8a4 4 0 0 1-4-4V-5a4 4 0 0 1 4-4zM-15.500-3.500h2.300V5h-2.300zM13.200-3.500h2.300V5h-2.300zM-6 11.800H6V15H-6z"/>','<circle cx="-5" cy="-2" r="2.700"/><circle cx="5" cy="-2" r="2.700"/><path d="M-5.500 4h11v2.600h-11z"/>'],
online:["bronze","competition",'<circle r="13.500"/>',line("M-13 0h26M-11.300-6.800h22.600M-11.300 6.800h22.600M0-13.300v26.600M0-13.300c-8 7.500-8 19 0 26.600M0-13.300c8 7.500 8 19 0 26.600",1.500)],
competitivo:["silver","competition",'<path d="M-14-14l5.500 1.200L6 3.700 3.700 6-12.800-8.500z"/><path d="M14-14l-5.500 1.200L-6 3.700-3.700 6 12.800-8.500z"/>',"",line("M1.500 9.300 9.300 1.500M-1.500 9.300-9.300 1.500",3)+line("M7 7l5.500 5.500M-7 7l-5.500 5.500",3.600)],
bullet:["bronze","participation",at(2.500,-2.500,.88,'<path d="M-5.800-3C-5.800-9-3.200-13.500 0-16.500 3.200-13.500 5.800-9 5.800-3v7.500H-5.800zM-5.800 6.200H5.800V10H-5.800z"/>'," rotate(45)"),"",at(2.500,-2.500,.88,line("M-4.200 13.500v4.500M0 13.500v7M4.200 13.500v4.500",2.500)," rotate(45)")],
blitz:["bronze","participation",'<path d="M4-15.500-10.500 2.500h8.300L-4.500 15.500 10.500-4H2.200z"/>',""],
rapida:["bronze","participation",'<path d="M-3.500-15.500h7v3h-7zM-1.500-13h3v3h-3zM9.300-11.300l3 3-2.200 2.200-3-3z"/><circle cy="2" r="12.300"/>','<circle cy="2" r="9"/>',line("M0-3.500V2l4 3",2.800)],
classica:["silver","participation",'<path d="M-10.500-15h21v3.600h-21zM-10.500 11.400h21V15h-21z"/><path d="M-8.500-10.200h17c0 5-2.500 7.600-6 10.200 3.500 2.600 6 5.200 6 10.200h-17c0-5 2.500-7.600 6-10.200-3.500-2.600-6-5.200-6-10.200z"/>',"",'<path d="M-5-5.500H5C4-3.500 2-2 0-.500-2-2-4-3.500-5-5.500zM-6 9c.5-3 3-4.500 6-6 3 1.500 5.500 3 6 6z"/>'],
siciliana:["bronze","learning",'<path d="M-4-4h8L14.500 14.500h-29z"/>',line("M-6 14.300-2.500 5M5.500 14.300 3.500 7",1.500),'<path d="M-4.500-4.200c-.4 2.500 0 4 1.500 4.200 1.200.2 1-2 2-2S.3 1.800 1.700 1.500 3 .2 4.500-4.200z"/>'+line("M0-7.500v-6M-4.500-8-8-12.500M4.500-8 8-12.500",2.700)],
najdorf:["silver","learning",'<path d="M-12-7h7.200c-1.600-2.300-1.200-6.500 2.800-6.500S2.400-9.300.8-7H8v7.200c2.300-1.600 6.500-1.200 6.500 2.800S10.300 7.400 8 5.800V13H.8c1.600-2.300 1.200-6-2.800-6s-4.400 3.700-2.800 6H-12z"/>',line("M-5.300-1.500a3.400 3.400 0 1 1 5 3C-1.600 2.200-2 3-2 3.600",0)+at(-2.200,-.2,.42,pawn)],
italiana:["bronze","learning",at(0,0,1,'<path d="M-4-15.500h8v5h-8zM-6-10h12v18H-6zM-7.500 9h15v4h-15z"/>'," rotate(9)")+'<path d="M-13 13.200h26v2.300h-26z"/>',at(0,0,1,line("M-6-4.500H6M-6 1.500H6",1.400)+'<path d="M-4-5.200v-2a1.300 1.300 0 0 1 2.600 0v2zM1.400-5.200v-2a1.300 1.300 0 0 1 2.600 0v2zM-4 .8v-2a1.300 1.300 0 0 1 2.600 0v2zM1.400.8v-2a1.300 1.300 0 0 1 2.600 0v2zM-1.600 8V4.800a1.600 1.600 0 0 1 3.200 0V8zM-1.200-12.500a1.200 1.200 0 0 1 2.400 0v2h-2.400z"/>'," rotate(9)")],
francesa:["bronze","learning",'<path d="M-14-6.500h5v3h4v-3H5v3h4v-3h5v20h-28z"/>',line("M-14 1.500h28M-14 7.500h28M-6-3v4M6-3v4M0 2v5M-9.500 2v5M9.500 2v5M-5 8v5.500M5 8v5.500",1.400),line("M0-4v-10.500",2)+'<path d="M.5-15 9-11.800.5-8.500z"/>'],
cavalos:["silver","learning",at(-7.200,0,.66,knight)+at(7.200,0,.66,knight," scale(-1 1)"),at(-7.200,0,.66,eye)+at(7.200,0,.66,eye," scale(-1 1)"),star(0,-12,3.600)],
estrategia:["silver","learning",'<path d="M-14-10.500-5-13.500 5-10.500l9-3v24l-9 3-10-3-9 3z"/>',line("M-5-13v23.500M5-10v23",1.400),line("M-10.500 6.500c2-5 4.500-1.500 6.500-4.500",2.300)+line("M0-1.500 .3-1.700",2.600)+line("M6.800-7.500l5 5M11.800-7.500l-5 5",2.500)],
mate:["silver","learning",at(0,0,.66,king),"",line("M-14.500 0a14.500 14.500 0 0 1 29 0a14.500 14.500 0 0 1-29 0M0-18v6M0 12v6M-18 0h6M12 0h6",2.600)],
impossivel:["gold","learning",'<path d="M-1.500-13h3v24h-3zM-7 11h14v4H-7z"/><circle cy="-13" r="2.600"/>'+line("M-11-8.500h22",2.800)+'<path d="M-15.500 2.500h10a5 5 0 0 1-10 0zM5.500 2.500h10a5 5 0 0 1-10 0z"/>'+line("M-10.500-8-14.500 2.500M-10.500-8-6.500 2.500M10.500-8 6.500 2.500M10.500-8 14.500 2.500",1.300),""],
biblioteca:["bronze","learning",'<path d="M-14-8l6.500 6L0-12.500 7.500-2 14-8l-2.300 16.500h-23.400zM-11.700 10h23.400v4h-23.400z"/><circle cx="-14" cy="-9.300" r="2.200"/><circle cy="-13.500" r="2.200"/><circle cx="14" cy="-9.300" r="2.200"/>','<circle cy="3.500" r="2.300"/><circle cx="-6.800" cy="4" r="1.600"/><circle cx="6.800" cy="4" r="1.600"/>'],
torneio:["silver","competition",'<path d="M-8.500-13.500h17V-6c0 5.500-3.500 9-7 9.800v4h4.500V11h-12V7.800h4.500v-4c-3.500-.8-7-4.300-7-9.800zM-8.500 12h17v3.300h-17z"/>'+line("M-9-10.500h-4.500c0 5 1.500 7.500 5.500 8.500M9-10.500h4.500c0 5-1.500 7.500-5.500 8.500",2.500),"",star(0,-6,4.600)],
legado:["gold","community",'<path d="M-14.500-5.500h3v2.500h2.500v-2.500h3v5h2.500V-10H-1v2.500h2V-10h2.500v9.500H6v-5h3V-3h2.500v-2.500h3v20h-29z"/>','<path d="M-3 14.500V9a3 3 0 0 1 6 0v5.500zM-11.200 2.500h2.600v4.500h-2.600zM8.600 2.500h2.600v4.500H8.600zM-1.300-4h2.600v3.800h-2.600z"/>',line("M0-10.500V-15",1.700)+'<path d="M.5-15.700 6.500-13.300.5-11z"/>'],
pioneiro:["gold","community",'<circle r="14"/>','<circle r="11"/>','<path d="M7.500-7.500 2.800 2.800-7.500 7.500-2.800-2.800z"/>'],
apoiador:["bronze","community",at(.2,-.6,.93,heart(0,-5.500,.98)+'<path d="M-15 6.500c3-1.800 6.300-1.600 9 .3l2.300 1.600H1.500a1.900 1.900 0 0 1 0 3.800h-5v.3h6.300L11 8.300a2.200 2.200 0 0 1 2.700 3.400L6.500 16h-14L-15 14.500z"/>')],
patrocinador:["silver","community",heart(0,.8,.74)+line("M-13.300 3.500A13.700 13.700 0 0 1 8.500-10.700M13.300-3.500A13.700 13.700 0 0 1-8.500 10.700",3),"",'<path d="M5.500-15.700 14-9.300 4.700-6z"/><path d="M-5.500 15.700-14 9.300-4.700 6z"/>'],
"en-unidade":["bronze","english",'<path d="M-10-13.500h20a4.500 4.500 0 0 1 4.500 4.500v11A4.500 4.500 0 0 1 10 6.500H0l-7.500 8v-8H-10A4.500 4.500 0 0 1-14.500 2V-9a4.500 4.500 0 0 1 4.500-4.500z"/>','<path d="M-9-9.500h3.200v4.300h4.300v-4.300h3.200V2.500h-3.200V-2.200h-4.300v4.700H-9zM4.800-5.500H8v8H4.800z"/><circle cx="6.400" cy="-8.500" r="1.900"/>'],
"en-dias":["silver","english",'<path d="M-10-12h20a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3V-9a3 3 0 0 1 3-3zM-8-15.500h3.400v5H-8zM4.600-15.500H8v5H4.600z"/>','<path d="M-13-6.500h26v2h-26zM-6-2H6V.8L.8 11.500h-4L1.800 1.300H-6z"/>'],
"en-frases":["gold","english",at(1,-2,1,'<path d="M-4-15h8v4h-8zM-4-9.800h8V7L0 14-4 7z"/>'," rotate(40)"),at(1,-2,1,line("M0-9.500V6.500",1.400)+'<path d="M-1.700 11 0 14l1.700-3z"/>'," rotate(40)"),line("M-13 14c3-2 5 1.200 8 0s5-1.500 8 0 5 .8 7 0",2.400)],
"en-palavras":["silver","english",at(-3,-1,1,'<path d="M-8-11.500H5a2 2 0 0 1 2 2V8.500a2 2 0 0 1-2 2H-8a2 2 0 0 1-2-2v-18a2 2 0 0 1 2-2z" opacity=".55"/>'," rotate(-12)")+'<path d="M-4-10.500h13a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H-4a2 2 0 0 1-2-2v-20a2 2 0 0 1 2-2z"/>','<path d="M.8-5.500h3.600L9 8H5.600l-.8-2.600H.3L-.5 8h-3.400zM1.200 2.700h2.700L2.600-1.700z"/>'],
"en-livro":["silver","english",'<path d="M-8-14.500h18.500v23H-7.500a2 2 0 0 0 0 3.600h18v2.900H-8a4 4 0 0 1-4-4v-21.500a4 4 0 0 1 4-4z"/>',line("M-7.500-14v22",1.400),'<path d="M1-14.500h6.500V-1L4.250-4 1-1z"/>'],
"en-serie":["silver","english",line("M-11.500 3V-1a11.500 11.500 0 0 1 23 0v4",3.400)+'<path d="M-14.500 1.500h4.300a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2h-1.300a3 3 0 0 1-3-3zM14.500 1.500h-4.300a2 2 0 0 0-2 2V12a2 2 0 0 0 2 2h1.300a3 3 0 0 0 3-3z"/>',"",line("M-4 2v7M0-2v14M4 2v7",2.400)],
"en-fala":["silver","english",'<path d="M0-15.500a5.700 5.700 0 0 1 5.700 5.700V0A5.700 5.700 0 0 1-5.700 0v-9.800A5.700 5.700 0 0 1 0-15.500zM-1.600 9h3.200v3.500H7v3H-7v-3h5.400z"/>'+line("M-10-1.500V0a10 10 0 0 0 20 0v-1.500",2.900),line("M-5.500-8.500h5M-5.500-4.500h5",1.500)],
"en-ligacao":["bronze","english",'<path d="M-11.500-13.500l4.800-.8c1 0 1.500.5 1.800 1.300l1.900 5c.3.900 0 1.700-.6 2.300l-2.400 2C-4 .500-.500 4 4 6.200l2-2.500c.6-.7 1.400-.9 2.300-.6l5 2c.9.300 1.300 1 1.200 1.900l-.8 4.600c-.3 1.800-1.500 2.800-3.200 2.800C-3 14-14 3-14-10.500c0-1.700.9-2.800 2.500-3z"/>',"",line("M2-8.500a7 7 0 0 1 6.500 6.500M3-14.500A12.500 12.500 0 0 1 14.500-3",2.700)],
"en-meio":["silver","english",'<path d="M-16 13.500 0-6.500 16 13.500z"/>',line("M-2 11V1",1.900)+'<path d="M-1.500.500 6.500 3.500-1.500 6.500z"/>',star(0,-11.500,5)],
"en-completo":["gold","english",'<path d="M0-11.500 16-4.500 0 2.500-16-4.500z"/><path d="M-9 .5 0 4.500 9 .5V7c-2 3-5.500 4.500-9 4.500S-9 10-9 7z"/>',"",line("M13-3.500V6",1.900)+'<path d="M11.200 5.500h3.600l1 6.500h-5.600z"/>']
};
const n=v=>+v.toFixed(2);
function outline(metal){
  if(metal==="bronze")return '<circle r="26"/>';
  const k=metal==="silver"?16:20,pts=Array.from({length:k*2},(_,i)=>{const a=i*Math.PI/k,r=metal==="silver"?(i%2?24:24.200):(i%2?23.800:27);return [n(r*Math.sin(a)),n(-r*Math.cos(a))];});
  if(metal==="gold")return `<path d="M${pts.map(p=>p.join(" ")).join("L")}z"/>`;
  const even=pts.filter((_,i)=>i%2===0);return `<path d="M${even[0].join(" ")}${[...even.slice(1),even[0]].map(p=>`A4.950 4.950 0 0 1 ${p.join(" ")}`).join("")}z"/>`;
}
const tidy=text=>text.replace(/(\.\d*?[1-9])0+(?=\D)/g,"$1").replace(/\.0+(?=\D)/g,"").replace(/(^|[^\d.])0\./g,"$1.");
function medal([metal,group,ivory,cut="",gold=""]){
  const [light,mid,dark]=METAL[metal],[top,deep]=GROUP[group];
  const paint=(color,art)=>art&&`<g fill="${color}" stroke="${color}" stroke-width="0">${art}</g>`;
  return tidy(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient><linearGradient id="r" x1="1" y1="1" x2="0" y2="0"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient><radialGradient id="e" cx=".35" cy=".25" r=".95"><stop stop-color="${top}"/><stop offset="1" stop-color="${deep}"/></radialGradient><g id="s">${ivory}</g></defs>`+
    `<path d="M15 42 9 61l8-2.500 5 5L30 46zM49 42l6 19-8-2.500-5 5L34 46z" fill="${deep}"/><path d="M19 46l-4.500 13 2.500-.5 2.500 2.500L25 47zM45 46l4.500 13-2.500-.5-2.500 2.500L39 47z" fill="${top}"/>`+
    `<g transform="translate(32 28)"><g fill="url(#m)" stroke="${dark}" stroke-width=".8">${outline(metal)}</g><circle r="21.500" fill="url(#r)"/><circle r="20" fill="url(#e)"/>`+
    `<g transform="translate(.8 1.400)" fill="#000" stroke="#000" stroke-width="0" opacity=".28"><use href="#s"/></g><g fill="#fff6df" stroke="#fff6df" stroke-width="0"><use href="#s"/></g>${paint(deep,cut)}${paint("#ffcf5c",gold)}</g></svg>\n`);
}
module.exports={MEDALS,medal};
if(require.main===module){
  const out=process.argv[2]||path.join(__dirname,"../app/raw/achievement-art");
  for(const [id,item] of Object.entries(MEDALS))fs.writeFileSync(path.join(out,id+".svg"),medal(item));
  console.log(Object.keys(MEDALS).length+" medals");
}
