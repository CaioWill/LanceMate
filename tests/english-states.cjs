// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// As telas do inglês que os testes de layout e de simetria percorrem: nome, progresso, passos, se começa do zero e se há voz.
const path=require("node:path"),fs=require("node:fs");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");const X=require("../app/core/english-store.js");
const units=fs.readdirSync(path.join(__dirname,"../app/raw")).map(f=>f.match(/^english-lesson-(c?\d+)\.js$/)?.[1]).filter(Boolean).sort((a,b)=>(a.replace("c","")-b.replace("c",""))+(a[0]==="c")*100-(b[0]==="c")*100).map(n=>require(`../app/raw/english-lesson-${n}.js`)),all=[...units.flatMap(B.sentences),...B.R],by=Object.fromEntries(all.map(s=>[s.id,s]));
T.setup(B.words,all);
const DAY=864e5,now=Date.now();

/* progresso de quem já estuda há uns dias, com erros reais passados pelo corretor */
function studied(){
  const d=X.blank();d.began=true;d.steps={1:6};
  const say=(id,t,ago)=>T.record(d.M,by[id],T.analyze(t,by[id]),t,now-ago*DAY);
  units[0].S.slice(0,26).forEach((s,i)=>say(s.id,s.model,6-i%5));
  say("1.A1","The man what lives downstairs is a plumber",3);say("1.A4","Do you know anyone what repairs roofs",2);
  say("1.B12","She complain about the noise every night",3);say("1.A7","The tool that I lent belongs to my uncle",1);say("1.C1","I am looking an apartment that is not expensive",0);
  units[0].W.slice(0,14).forEach((w,i)=>{d.cards[w.id]={lv:1+i%5,due:now+(i%6-1)*DAY,n:3,err:i%3?0:1,run:i%4};});
  return d;
}
const ses=(items,o={})=>({title:"Primeiras frases",items,i:0,hit:{},add:0,res:[],st:"ask",try:0,...o});
const card=(id,lv)=>d=>{d.cards[id]={lv,due:0,n:3,err:0,run:1};d.ses=ses([{k:"card",id},{k:"card",id:"wall"}],{title:"Cartões"});};
// prepared: a tela de palavras de apoio, que vem antes de uma frase com palavra ainda não estudada, já passou.
const frase=(id,x={})=>d=>{d.ses=ses([{k:"new",id,prepared:true,...x},{k:"new",id:"1.A2"}]);};
const ear=id=>d=>{d.unit=id[0];d.ses=ses([{k:"dit",id},{k:"new",id:"1.A2"}],{title:"Ouvir"});};
const livre=(k,id)=>d=>{d.unit="23";d.ses=ses([{k,id,prepared:true},{k:"new",id:"1.A2"}],{title:"Ler"});};
/* Ouvir só oferece frases de palavras já estudadas. */
require("../app/raw/english-plan-index.js");
const estudou=(d,u)=>{const {data,groups}=globalThis.EnglishPlanIndex,order=groups.flatMap(g=>g[2]);d.steps[u]=6;
  for(const [id,row] of Object.entries(data))if(id.startsWith(u+"."))for(const n of row.slice(1))d.cards[order[n]]={lv:3,due:now+9*DAY,n:3,err:0,run:1};};
const PICK=/^(chosen|hear|ask|opt|lvl)$/;   // escolher: o toque marca, e Conferir responde
const tap=async(p,a,x="")=>{await p.locator(`[data-a=${a}]${x}`).first().click();if(PICK.test(a)&&!/data-i="?9/.test(x))await p.locator("[data-a=confirm]").click();};
const wrong=async p=>{await p.fill("#ans","The man what he live downstair is plumber");await tap(p,"check");await p.locator(".en-res h1").waitFor();};
/* o tutor: aula curta, unidade encurtada, melhora com dados e fim da sessão */
const K=globalThis.EnglishSkills.K,say=(d,id,t,ago)=>T.record(d.M,by[id],T.analyze(t,by[id]),t,now-ago*DAY);
const aula=(k,x={})=>d=>{d.ses=ses([{k,id:"1.B12",p:"s3.s",les:1,...x},{k:"new",id:"1.A2"}],{title:K["s3.s"].n});},falhou=d=>say(d,"1.B12","She complain about the noise every night",1.2);
const wide=Object.keys(K).filter(p=>/^\d/.test(K[p].u)).sort((a,b)=>K[b].x[2].length+K[b].v.join().length-K[a].x[2].length-K[a].v.join().length)[0];
const provou=d=>{d.steps={1:6};d.M.log=[];d.M.pts={};d.M.back={};units[0].S.slice(0,40).forEach((s,i)=>say(d,s.id,s.model,.1-i/2000));for(const w of units[0].W)d.cards[w.id]={lv:3,due:now+9*DAY,n:3,err:0,run:1};};
const melhorou=d=>{for(let i=0;i<18;i++){const s=by["1.B12"];say(d,s.id,i<8&&i%2?"She complain about the noise every night":s.model,4-i/5);}};
const LONGA=units.flatMap(u=>u.S).sort((a,b)=>b.pt.length+b.model.length-a.pt.length-a.model.length)[0].id,MAIOR=units.flatMap(u=>u.H).filter(h=>h.say).sort((a,b)=>b.say.length-a.say.length)[0];
const LONG="3.E19";                                      // a frase mais comprida do curso
/* nome, progresso, o que fazer depois de abrir */
const STATES=[
  ["aprender-vazio",()=>{},null,1],
  ["primeira-vez",d=>{d.began=false;},null,1],
  ["nivel-pergunta",d=>{d.began=false;},p=>tap(p,"start","[data-m=teste]"),1],
  ["nivel-resultado",d=>{d.began=false;},async p=>{await tap(p,"start","[data-m=teste]");await p.locator("[data-a=lvl]").first().waitFor();for(let i=0;i<9&&await p.locator("[data-a=lvl]").count();i++)await tap(p,"lvl",`[data-i="${i%2?9:0}"]`);await p.locator("[data-a=lvlgo]").waitFor();},1],
  ["comeco-escolher",d=>{d.unit="c1";d.ses=ses([{k:"new",id:"c1.A2"},{k:"new",id:"c1.A1"}]);},p=>tap(p,"focus"),1],
  ["comeco-escolheu-errado",d=>{d.unit="c1";d.ses=ses([{k:"new",id:"c1.A2"},{k:"new",id:"c1.A1"}]);},async p=>{await tap(p,"focus");await tap(p,"chosen",':not([data-i="c1.A2"])');},1],
  ["comeco-montar",d=>{d.unit="c1";d.ses=ses([{k:"new",id:"c1.C1"},{k:"new",id:"c1.A1"}]);d.modes={c1:"montar"};},async p=>{await tap(p,"focus");await p.locator("[data-a=tile]:not(.used)").first().click();},1],
  ["unidades",()=>{},p=>tap(p,"units")],
  ["cartoes-vazio",()=>{},p=>tap(p,"tab","[data-t=cartoes]"),1],
  ["tutor-vazio",()=>{},p=>tap(p,"tab","[data-t=tutor]"),1],
  ["aprender",null,null],
  ["cartoes",null,p=>tap(p,"tab","[data-t=cartoes]")],
  ["cartoes-hoje",null,async p=>{await tap(p,"tab","[data-t=cartoes]");await tap(p,"filter","[data-m=hoje]");await p.locator(".en-main").evaluate(e=>{e.scrollTop=0;});}],
  ["tutor",null,async p=>{await tap(p,"tab","[data-t=tutor]");await p.locator(".en-pts summary").first().click();}],
  ["cartao-aberto",null,async p=>{await tap(p,"tab","[data-t=cartoes]");await tap(p,"open");}],
  ["cartao-novo",d=>{d.ses=ses([{k:"card",id:"parking-lot"}],{title:"Cartões"});},p=>tap(p,"focus")],
  ["reconhecer",card("neighborhood",1),p=>tap(p,"focus")],
  ["lembrar",card("furniture",2),p=>tap(p,"focus")],
  ["usar",card("appointment",3),p=>tap(p,"focus")],
  ["virar",d=>{card("climb",2)(d);d.cardMode="virar";},p=>tap(p,"focus")],
  ["virado",d=>{card("climb",2)(d);d.cardMode="virar";},async p=>{await tap(p,"focus");await p.locator(".en-flip").click();await p.locator("[data-a=self]").first().waitFor();}],
  ["cartao-quase",card("furniture",2),async p=>{await tap(p,"focus");await p.fill("#ans","furnitre");await tap(p,"checkcard");}],
  ["frase",frase("1.A1"),p=>tap(p,"focus")],
  ["frase-longa",d=>{frase(LONG)(d);d.ses.hint=1;},p=>tap(p,"focus")],
  ["montar",d=>{frase(LONG)(d);d.mode="montar";},async p=>{await tap(p,"focus");for(let i=0;i<4;i++)await p.locator("[data-a=tile]:not(.used)").first().click();}],
  ["erro",frase("1.A1"),async p=>{await tap(p,"focus");await wrong(p);}],
  ["pode-estar-certa",frase("9.C14"),async p=>{await tap(p,"focus");await p.fill("#ans","The big old tree was struck by lightning.");await tap(p,"check");await p.locator(".en-res h1",{hasText:"Pode estar certa"}).waitFor();}],
  ["erro-resposta",frase("1.A1"),async p=>{await tap(p,"focus");await wrong(p);await tap(p,"show");}],
  ["certa",frase("1.A1"),async p=>{await tap(p,"focus");await p.fill("#ans","The man who lives downstairs is a plumber");await tap(p,"check");}],
  ["outro-jeito",d=>{d.ses=ses([{k:"mini",p:"relwhat"},{k:"new",id:"1.A2"}]);},p=>tap(p,"focus")],
  ["relatorio",d=>{d.ses=ses([{k:"new",id:"1.A1"}],{res:[{id:"1.A2",ok:true,p:[]},{id:"1.A4",ok:false,p:["relwhat"]},{id:"1.B12",ok:false,p:["s3"]}]});},async p=>{await tap(p,"focus");await p.fill("#ans","The man who lives downstairs is a plumber");await tap(p,"check");await tap(p,"next");}],
  ["trecho",livre("hear","23.H2"),p=>tap(p,"focus"),0,1],["trecho-errou",livre("hear","23.H2"),async p=>{await tap(p,"focus");await tap(p,"hear",'[data-i="1"]');},0,1],
  ["escrita-livre",livre("free","23.F"),p=>tap(p,"focus")],["escrita-livre-falta",livre("free","23.F"),async p=>{await tap(p,"focus");await p.fill("#ans","Last year I missed a job interview. If I had taken the bus, I would arrived on time.");await tap(p,"freecheck");}],
  ["aula-hoje",falhou,null],["aula-regra",d=>{falhou(d);aula("mini",{x:0})(d);},p=>tap(p,"focus")],["aula-portugues",d=>{falhou(d);aula("mini",{x:1})(d);},p=>tap(p,"focus")],
  ["aula-situacao",d=>{d.ses=ses([{k:"mini",p:wide,x:2,les:1},{k:"new",id:"1.A2"}]);},p=>tap(p,"focus")],
  ["aula-comparar",aula("cmp",{e:0}),p=>tap(p,"focus")],["aula-comparou",aula("cmp",{e:0}),async p=>{await tap(p,"focus");await tap(p,"chosen","[data-i=x]");}],
  ["aula-completar",aula("gap"),p=>tap(p,"focus")],["aula-montar",aula("rev",{m:"montar"}),p=>tap(p,"focus")],
  ["dica-3",frase("1.B12"),async p=>{await tap(p,"focus");for(let i=0;i<3;i++)await tap(p,"hint");await p.locator(".en-main").evaluate(m=>{m.scrollTop=0;});}],["nao-sei",frase("1.B12"),async p=>{await tap(p,"focus");await tap(p,"dunno");}],
  ["encurtar",provou,null],["tutor-melhorou",melhorou,p=>tap(p,"tab","[data-t=tutor]")],
  ["fim-da-sessao",d=>{melhorou(d);say(d,"1.C1","I am looking an apartment that is not expensive",0);d.ses=ses([{k:"new",id:"1.A1"}],{res:[{id:"1.A2",ok:true,p:[]},{id:"1.C1",ok:false,p:[]}],tal:{"s3.s":[3,0],"prep.verb":[0,1]}});},async p=>{await tap(p,"focus");await p.fill("#ans","The man who lives downstairs is a plumber");await tap(p,"check");await tap(p,"next");await p.locator("[data-a=finish]").waitFor();}],
  ["ouvir-escolher",d=>{d.unit="3";estudou(d,"3");},p=>tap(p,"ouvir"),1,1],
  ["palavras-de-apoio",frase("9.C14",{prepared:false}),p=>tap(p,"focus")],
  ["ouvir-escolhido",d=>{d.unit="3";estudou(d,"3");},async p=>{await tap(p,"ouvir");await tap(p,"hear",'[data-i="1"]');},1,1],
  ["ditado",ear("2.L6"),p=>tap(p,"focus"),0,1],
  ["ditado-quase",ear("2.L6"),async p=>{await tap(p,"focus");await p.fill("#ans","We were crossing bridge");await tap(p,"check");},0,1],
  ["ditado-fim",ear("2.L2"),async p=>{await tap(p,"focus");await p.fill("#ans","We lost the bus because traffic");await tap(p,"check");await tap(p,"show");},0,1],
  ["ouvir-sem-voz",d=>estudou(d,"1"),p=>tap(p,"ouvir"),1,-1],
  ["historia",d=>{d.unit="4";},async p=>{await tap(p,"ler");await p.locator(".en-story").waitFor();},1],
  ["historia-palavra",d=>{d.unit="4";},async p=>{await tap(p,"ler");await p.locator(".en-w",{hasText:"breathe"}).first().click();},1],
  ["historia-pergunta",d=>{d.unit="4";},async p=>{await tap(p,"ler");await p.locator(".en-story").waitFor();await tap(p,"next");await tap(p,"ask",'[data-i="2"]');},1],
  ["historia-escrita",d=>{d.unit="2";d.ses=ses([{k:"new",id:"2.Q1",q:1}],{title:"Ler"});},async p=>{await tap(p,"focus");},1],
  ["cartao-historia",d=>{d.extra={"x:heavy":{en:"heavy",pt:"pesado",form:"heavy",s:["He lifted a heavy box and hurt his back.","Ele levantou uma caixa pesada e machucou as costas."]}};d.cards["x:heavy"]={lv:2,due:0,n:2,err:0};d.ses=ses([{k:"card",id:"x:heavy"}],{title:"Cartões"});},p=>tap(p,"focus")],
  ["teoria-tente",d=>{d.unit="4";},p=>tap(p,"teoria"),1],
  ["teoria-regra",d=>{d.unit="3";d.steps={3:2};},p=>tap(p,"teoria"),1],
  ["teoria-confira",d=>{d.unit="4";d.steps={4:4};d.quiz={"4c0":2,"4c1":1};},p=>tap(p,"teoria"),1],
  // unidades 5 a 12: o quadro da regra de cada uma, as histórias novas e as frases mais compridas
  ...["5","6","7","8","9","10","11","12"].map(u=>["teoria-u"+u,d=>{d.unit=u;d.steps={[u]:u%2?2:3};},p=>tap(p,"teoria"),1]),
  ...["9","10","11","12"].map(u=>["historia-u"+u,d=>{d.unit=u;},async p=>{await tap(p,"ler");await p.locator(".en-story").waitFor();},1]),
  ["historia-longa",d=>{d.unit="23";},async p=>{await tap(p,"ler");await p.locator(".en-story").waitFor();},1],["teoria-u23",d=>{d.unit="23";d.steps={23:3};},p=>tap(p,"teoria"),1],
  // do 35 ao 46 (C1): teoria, histórias de adulto, expressões compridas nos cartões e o maior exercício de cada tipo
  ...["37","43","45","46"].map(u=>["teoria-u"+u,d=>{d.unit=u;d.steps={[u]:u%2?2:3};},p=>tap(p,"teoria"),1]),
  ...["43","46"].map(u=>["historia-u"+u,d=>{d.unit=u;},async p=>{await tap(p,"ler");await p.locator(".en-story").waitFor();},1]),
  ["palavras-u45",d=>{d.unit="45";},p=>tap(p,"palavras")],["aprender-u46",d=>{d.unit="46";},null],
  // palavra que não dá para mostrar em imagem: o português fica no lugar do desenho
  ["sem-imagem",d=>{d.ses=ses([{k:"card",id:"m46:because"}],{title:"Cartões"});},p=>tap(p,"focus")],["sem-imagem-escolher",card("m46:because",1),p=>tap(p,"focus")],["sem-imagem-lembrar",card("m46:because",2),p=>tap(p,"focus")],
  ["sem-imagem-virar",d=>{card("m46:because",2)(d);d.cardMode="virar";},p=>tap(p,"focus")],["sem-imagem-virado",d=>{card("m46:because",2)(d);d.cardMode="virar";},async p=>{await tap(p,"focus");await p.locator(".en-flip").click();await p.locator("[data-a=self]").first().waitFor();}],
  ["cartao-expressao",d=>{d.unit="45";d.ses=ses([{k:"card",id:"cost-an-arm-and-a-leg"}],{title:"Cartões"});},p=>tap(p,"focus")],
  ["lembrar-expressao",card("cost-an-arm-and-a-leg",2),p=>tap(p,"focus")],["reconhecer-expressao",card("once-in-a-blue-moon",1),p=>tap(p,"focus")],
  ["trecho-maior",livre("hear",MAIOR.id),async p=>{await tap(p,"focus");await tap(p,"hear",'[data-i="1"]');},0,1],
  ["escrita-u46",livre("free","46.F"),p=>tap(p,"focus")],["frase-maior",d=>{frase(LONGA)(d);d.ses.hint=1;},p=>tap(p,"focus")],
  ["historia-escrita-u10",d=>{d.unit="10";d.ses=ses([{k:"new",id:"10.Q1",q:1}],{title:"Ler"});},p=>tap(p,"focus"),1],
  ["frase-longa-u7",d=>{d.unit="7";frase("7.C14")(d);d.ses.hint=1;},p=>tap(p,"focus")],
  ["palavras-unidade",()=>{},p=>tap(p,"palavras")],
  ["pergunta-comeco",d=>{d.unit="c1";d.ses=ses([{k:"ask",id:"c1.T2"}],{title:"Ler"});},p=>tap(p,"focus"),1],
  ["pergunta-nao-sei",d=>{d.unit="c1";d.ses=ses([{k:"ask",id:"c1.T2"}],{title:"Ler"});},async p=>{await tap(p,"focus");await tap(p,"skipask");},1],
  ["volta-depois",d=>{for(const k in d.M.days)delete d.M.days[k];const o=new Date(now-31*DAY);d.M.days[o.getFullYear()+"-"+(o.getMonth()+1)+"-"+o.getDate()]={n:9,ok:8,nv:9,rv:0,ct:0,au:0,fm:0};}],
  ["erro-u10",d=>{d.unit="10";frase("10.E14")(d);},async p=>{await tap(p,"focus");await p.fill("#ans","We buy the more cheap sofa because we can not pay the other");await tap(p,"check");await tap(p,"show");}]
];
module.exports={STATES,studied,X};
