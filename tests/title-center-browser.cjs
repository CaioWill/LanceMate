// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O título de cada tela do xadrez fica no centro do que está embaixo dele, no celular, no tablet e no computador.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",HALF=new Set(["jogar"]);   // Jogar tem duas colunas: o título fica no meio das duas
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});const problems=[];let seen=0;
 try{
for(const [w,h] of [[1280,800],[1920,1000],[800,1280],[390,844]]){const server=adminServer({features:true,measures:[]}),real=server.respond;server.respond=(a,x)=>{try{return a==="lance_my_measures"?{status:404,json:{}}:real(a,x);}catch(e){return {status:404,json:{}};}};
 const {context:c,page:p}=await signedApp(b,openWorkspace,url,server,{width:w,height:h});p.setDefaultTimeout(2500);
 await c.route("https://testlance.supabase.co/functions/v1/rooms*",r=>{const t=(r.request().postDataJSON()||{}).type;r.fulfill({json:t==="socialState"?{profile:{username:"caio",avatar:"knight",discoverable:true},contacts:[],invites:[],blocked:[]}:t==="communityList"?{items:[]}:t==="ratingSummary"?{ratings:[]}:{queue:"idle",revision:0,payload:{},changes:{}}});});
 const G={aprender:'openShellDestination("aprender")',plano:'openLearn("training")',puzzles:'openLearn("puzzles")',aberturas:'openLearn("openings")',finais:'openLearn("endings")',biblioteca:'openLearn("masters")',aulas:'openLearn("curriculum")',livro:'openLearn("book")',enciclopedia:'openLearn("encyclopedia")',laboratorio:'openLearn("lab")',caderno:'openLearn("notebook")',repertorio:'openLearn("repertoire")',jogar:'selectTab("jogar")',online:'selectTab("online")',conta:'selectTab("online",{account:true})',arena:'selectTab("arena")',analisar:'selectTab("analysis")',historico:'selectTab("hist")',perfil:'selectTab("profile")',conquistas:'selectTab("achievements")',config:'selectTab("config")',mais:'selectTab("more")',ajuda:'openShellDestination("help")',comunidade:'[...document.querySelectorAll("#morePage button")].find(x=>/comunidade/i.test(x.textContent))?.click()'};
 for(const [k,f] of Object.entries(G)){await p.evaluate(f=>{document.querySelectorAll("dialog[open]").forEach(d=>d.close());try{eval(f);}catch(e){window.falhou=e.message;}},f);await p.waitForTimeout(450);
  const m=await p.evaluate(()=>{const erro=window.falhou;window.falhou="";const vis=e=>e.checkVisibility()&&e.getBoundingClientRect().width>8,main=document.querySelector("#appMain"),M=main.getBoundingClientRect(),q=e=>{const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return r;};
   const hs=[...main.querySelectorAll("h1,h2.page-title,.page-head h2")].filter(vis),t=hs[0];if(!t)return {erro,sem:1};const T=q(t),bl=[...main.querySelectorAll("section,article,.settings-card,form")].filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.width>M.width*.3&&r.top>T.bottom-5);const L=Math.min(...bl.map(r=>r.left)),D=Math.max(...bl.map(r=>r.right));
   return {erro,t:t.textContent.trim().slice(0,30),align:getComputedStyle(t).textAlign,meio:Math.round(T.left+T.width/2),conteudo:bl.length?Math.round((L+D)/2):null,area:Math.round(M.left+M.width/2)};});
  if(k==="config"&&w>=850)continue;   // sem título próprio na tela larga
  assert(!m.erro&&!m.sem,w+" "+k+": "+(m.erro||"sem título"));seen++;
  const off=m.meio-(HALF.has(k)?m.area:m.conteudo??m.area);if(Math.abs(off)>6)problems.push(`${w} ${k} “${m.t}”: ${off} px fora do centro`);
 }await c.close();}
assert.deepEqual(problems,[]);console.log("Títulos no centro: "+seen+" telas em quatro tamanhos.");
 }finally{await b.close();}
})().catch(error=>{console.error(error.message);process.exit(1);});
