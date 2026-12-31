// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Achados da auditoria final do inglês: cada um deles falhava antes do conserto. O número é o de AUDITORIA_RESULTADO.md.
require("./silencio.cjs");
const {inCourse,courseSettings}=require("./english-page.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",ok=t=>console.log("ok "+t),DAY=864e5;
(async()=>{
  const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(w=384,h=781,text="normal")=>{
    const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<1000,serviceWorkers:"block",reducedMotion:"reduce"});
    await c.addInitScript(t=>{localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({textSize:t}));window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}},text);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));await p.goto(base+"raw/english.html");return p;};
  const tap=(p,a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),h=p=>p.locator(".en-res h1").innerText(),main=p=>p.locator(".en-main").innerText(),D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")));
  const seed=async(p,d)=>{await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify({v:2,began:true,unit:"c1",...d}));await p.reload();await p.locator(".en-nav,.en-starts").first().waitFor();};
  const ses=(items,x={})=>({ses:{title:"t",items,i:0,hit:{},add:0,res:[],st:"ask",try:0,at:Date.now(),...x}});
  const card=(id,lv,x={})=>({...ses([{k:"card",id}]),cards:{[id]:{lv,due:Date.now()-1000}},...x});
  const seen=async(p,s)=>{const r=await p.locator(s).first().boundingBox(),foot=p.locator(".en-foot"),f=await (await foot.count()?foot:p.app.locator("#appNav")).first().boundingBox();/* lying down, the menu stands at the side */if(f.height>f.width)return r.height>0&&r.x>=0&&r.y>=0&&r.x+r.width<=f.x+1&&r.y+r.height<=p.app.viewportSize().height;return r.y>=0&&r.y+r.height<=f.y+1&&r.height>0;};
  try{
    let p=await open();
    await seed(p,ses([{k:"mini",p:"pron.he",x:1}]));await tap(p,"focus");let t=await p.locator(".en-pair").innerText();
    assert.match(t,/Para dizer “Eles são médicos”/);assert.equal(await p.locator(".en-pair s").innerText(),"We","só a palavra trocada é riscada");ok("32: a comparação traz o português e risca só o que está errado");

    await seed(p,{});const q=await p.evaluate(()=>{const s=EnglishPoints.units.find(u=>u.id==="c1").T.Q;return {id:s.id,pt:s.pt,other:EnglishTutor.expand(s.en).find(x=>EnglishTutor.tokens(x).join()!==EnglishTutor.tokens(s.model).join())};});
    assert(q.other,"pergunta com mais de uma resposta");await seed(p,ses([{k:"new",id:q.id,q:1}]));await tap(p,"focus");await p.fill("#ans",q.other);await tap(p,"check");await p.locator(".en-res").waitFor();assert(!(await main(p)).includes(q.pt),"tradução só ao lado da frase dela");ok("33: a tradução é da frase mostrada");

    await seed(p,{...ses([{k:"new",id:"c1.E1"},{k:"new",id:"c1.E2"}]),modes:{c1:"escrever"}});await tap(p,"focus");await p.fill("#ans","i am student zzz");await tap(p,"check");if(await p.locator("[data-a=contest]").count()){await tap(p,"contest");
      assert.equal(await h(p),"Anotado!");assert.match(await main(p),/O curso esperava/);assert.equal((await D(p)).ses.res.at(-1).maybe,1);}ok("34: “Acho que acertei” mostra a resposta do curso e fica fora da conta");

    for(const [id,v] of [["doctor","physician"],["student","pupil"]]){await seed(p,card(id,2));await tap(p,"focus");await p.waitForFunction(()=>window.EnglishGloss);await p.fill("#ans",v);await tap(p,"checkcard");assert.equal(await h(p),"Também serve!",v);}
    await seed(p,card("doctor",2));await tap(p,"focus");await p.waitForFunction(()=>window.EnglishGloss);await p.fill("#ans","banana");await tap(p,"checkcard");assert.equal(await h(p),"Quase lá!");ok("35: outra palavra certa no cartão não é erro");
    for(const s of [".en-pt2",".en-player"])assert(await seen(p,s),"51: à vista depois do erro: "+s);ok("51: tradução e som à vista no cartão errado");

    await seed(p,{steps:{c1:6}});assert.match(await p.locator("[data-a=teoria]").innerText(),/pronta/);assert.match(await p.locator("[data-a=palavras]").innerText(),/novas| de /);ok("36: cada parte da unidade diz quanto falta");
    await seed(p,ses([{k:"ask",id:"c1.T1"}]));await tap(p,"focus");await tap(p,"ask",":not([data-i='0'])");await tap(p,"confirm");assert.deepEqual(Object.keys((await D(p)).M.pts).filter(k=>!k.startsWith("w:")),[],"erro de leitura não é erro de gramática");ok("38: errar a história não vira ponto de gramática");
    await seed(p,ses([{k:"new",id:"c1.A2"},{k:"new",id:"c1.A1"}]));await tap(p,"focus");await tap(p,"mode","[data-m=montar]");await p.locator("[data-a=tile]").first().waitFor();await tap(p,"mode","[data-m=escolher]");await p.locator("[data-a=chosen]").first().waitFor();ok("42: dá para voltar a escolher");
    await seed(p,ses([{k:"new",id:"c1.C1"}]));await tap(p,"focus");assert.match(await p.locator(".en-tools .en-seg").innerText(),/Ditado/);ok("41: o modo se chama Ditado");
    for(let i=0;i<12;i++){await seed(p,{...card("teacher",1),ses:{...ses([]).ses,i,items:Array.from({length:i+1},()=>({k:"card",id:"teacher"}))}});await tap(p,"focus");assert.doesNotMatch(await p.locator(".en-opts").innerText(),/^(woman|man|boy|girl|person)$/m);}ok("43: nenhuma opção errada combina com o desenho");
    await seed(p,card("student",2,{cardMode:"virar"}));await tap(p,"focus");assert.doesNotMatch(await p.locator(".en-face:not(.back)").innerText(),/estudante/);
    assert.equal(await p.locator(".en-face:not(.back) svg.art").count(),1);
    await tap(p,"reveal");assert.match(await p.locator(".en-pt2").innerText(),/estudante/);
    await p.locator(".en-flip").click();await p.locator(".en-player").waitFor();ok("44: virar mostra só a imagem, revela a tradução com a pista e tem som");
    await seed(p,ses([{k:"story",u:"c1"}]));await tap(p,"focus");assert.equal(await p.locator(".en-story .livro-ouvir").count(),await p.locator(".en-story>p").count());ok("45: cada parágrafo da história pode ser ouvido");
    await seed(p,{...ses([{k:"new",id:"c1.A2"}],{at:Date.now()-31*DAY}),steps:{c1:6}});assert.doesNotMatch(await p.locator(".en-hero").innerText(),/Continuar de onde parou/);ok("46: sessão velha não passa na frente da revisão");
    await seed(p,{began:false});await tap(p,"start","[data-m=teste]");await p.locator("[data-a=lvl]").first().waitFor();assert.match(await main(p),/Como se diz em inglês/);for(let i=0;i<20&&!await p.locator("[data-a=lvlgo]").count();i++){await tap(p,"lvl",'[data-i="0"]');if(await p.locator("[data-a=confirm]").count())await tap(p,"confirm");}assert.match(await main(p),/Você acertou \d+ de \d+/);ok("40: o teste diz o que fazer e quanto acertou");
    await seed(p,{tab:"cartoes",filter:"todas",open:"22",unit:"22",cards:{doctor:{lv:1,due:0},teacher:{lv:3,due:Date.now()+DAY}}});for(const n of await p.locator(".en-mini").allInnerTexts())assert.equal((n.match(/\(/g)||[]).length,(n.match(/\)/g)||[]).length,"nome cortado: "+n);assert.match(await main(p),/^1 de 5\.000 palavras conhecidas/m,"só conta a que você já acertou");ok("54: nome inteiro na lista, e palavra só vista não é conhecida");
    const app=await courseSettings(p);await app.locator("#englishReset").click();assert.match(await app.locator("#settingsEnglishBody").innerText(),/Por 7 dias, dá para desfazer/);await app.locator("#englishKeep").click();assert.equal(await app.locator("#englishReset").innerText(),"Começar o inglês do zero");assert.equal((await D(p)).began,true);
    // sem espaço para guardar a volta, nada se apaga, e a tela diz
    await app.locator("#englishReset").click();const full=on=>p.app.evaluate(on=>{const own=IDBObjectStore.prototype;window.realPut??=own.put;own.put=on?function(v,k){const q=realPut.call(this,v,k);if(k==="saved:lcEnglishBefore")this.transaction.abort();return q;}:realPut;},on);
    await full(true);await app.locator("#englishWipe").click();await app.locator("#settingsEnglishBody",{hasText:"Nada foi apagado"}).waitFor();assert.equal((await D(p)).began,true,"apagou sem ter como voltar");await full(false);ok("54: apagar tudo avisa e deixa cancelar");
    await seed(p,ses([{k:"new",id:"c1.E1"}]));await tap(p,"focus");if(await p.locator("[data-m=escrever]").count())await tap(p,"mode","[data-m=escrever]");await p.locator("#ans").pressSequentially("I am a stu");await p.waitForTimeout(700);assert.equal((await D(p)).ses.draft,"I am a stu","guardado sem sair da tela");ok("54: o que foi escrito não se perde se o app for fechado à força");

    /* segunda passagem: 65, 66, 67, 70 e 71 */
    const day=n=>{const d=new Date(Date.now()-n*DAY);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();},hero=p=>p.locator(".en-hero").innerText();
    await seed(p,{...ses([{k:"new",id:"c1.A2"}],{at:Date.now()-3600e3}),steps:{c1:2}});assert.match(await hero(p),/t: falta/);await tap(p,"teoria");await p.locator("[data-a=tback]").waitFor();
    for(let i=0;i<9&&await p.locator("[data-a=quiz]:not([disabled])").count();i++)await p.locator("[data-a=quiz]:not([disabled])").first().click();await tap(p,"tnext");await p.reload();await p.locator(".en-hero").waitFor();
    assert.match(await hero(p),/Continuar de onde parou[\s\S]*passo 4 de 6/);await tap(p,"focus");assert.match(await main(p),/Passo 4 de 6/);
    await tap(p,"exit");await seed(p,{...(await D(p)),steps:{c1:6}});assert.match(await hero(p),/t: falta/,"regra pronta: volta o exercício pausado");ok("65: volta para a última coisa aberta");
    await seed(p,{});await tap(p,"palavras");assert.match(await p.locator("h1").innerText(),/Palavras desta unidade/);assert.equal(await p.locator(".en-mini").count(),25);
    await p.locator(".en-mini").nth(20).click();await p.locator("[data-a=close]").waitFor();await tap(p,"close");assert.equal(await p.locator(".en-mini").count(),25);assert(await p.locator(".en-main").evaluate(e=>e.scrollTop)>200,"volta na mesma altura");
    await p.locator(".en-mini").nth(20).click();assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.equal(await p.locator(".en-mini").count(),25);await tap(p,"exit");await p.locator(".en-path").waitFor();assert.equal((await D(p)).tab,"aprender");
    await tap(p,"palavras");await tap(p,"newwords");await p.locator("[data-a=cardnew]").waitFor();ok("67: as palavras da unidade abrem nela mesma, e o voltar funciona");
    await seed(p,ses([{k:"ask",id:"c1.T2"},{k:"new",id:"c1.Q1",q:1}]));await tap(p,"focus");assert.match(await main(p),/Where is Alice\?\s+Onde está Alice\?/);await tap(p,"skipask");assert.equal(await h(p),"Vamos ver juntos");assert.match(await main(p),/She is here\./);
    {const d=await D(p);assert.equal(d.M.done["c1.T2"].ok,false);assert.deepEqual(Object.keys(d.M.pts),[]);}await tap(p,"next");assert.match(await main(p),/Quem é Hugo\?/);ok("70: a pergunta da história tem tradução e Não sei");
    {const cards={};for(const id of await p.evaluate(()=>EnglishIndex[0].words.slice(0,6)))cards[id]={lv:2,due:Date.now()-9*DAY,n:2,err:0};
      await seed(p,{cards,M:{v:2,pts:{},done:{},log:[],back:{"c1.A1":{due:Date.now()-DAY,step:0},"c1.A2":{due:Date.now()-DAY,step:0}},days:{[day(31)]:{n:9,ok:8,nv:9,rv:0,ct:0,au:0,fm:0}}}});
      assert.match(await hero(p),/que bom ver você de novo[\s\S]*Faz 31 dias, e nada do que você aprendeu se perdeu/i);const badge=async t=>Number(await p.app.locator(`#appNav [data-part=${t}] .nav-count`).first().innerText());
      const c=await badge("cartoes"),t=await badge("tutor");await tap(p,"tab","[data-t=tutor]");assert.equal(Number(await p.locator(".en-week span").first().innerText()),c+t,"o gráfico soma os números das abas");
      assert.match(await main(p),new RegExp(`Hoje: ${t} exercícios? do tutor e ${c} cartões`));
      await seed(p,{M:{v:2,pts:{},done:{},log:[],days:{[day(31)]:{n:9},[day(2)]:{n:3}}}});assert.doesNotMatch(await hero(p),/de novo/i);ok("71: a volta depois de um mês acolhe, e os números batem");}
    await p.context().close();

    for(const [w,h0,text] of [[844,390,"normal"],[320,640,"extra"]]){p=await open(w,h0,text);
      for(const d of [ses([{k:"hear",id:"c1.H1"}]),card("apartment",1),ses([{k:"ask",id:"c1.T1"}])]){await seed(p,d);await tap(p,"focus");const f=await p.locator(".en-foot").boundingBox();for(const o of await p.locator(".en-opt").all()){const r=await o.boundingBox();assert(r.y+r.height<=f.y+1,`${w}: opção escondida em ${d.ses.items[0].id} por ${r.y+r.height-f.y}px`);}}
      await seed(p,{...ses([{k:"new",id:"9.D11"}]),mode:"montar",unit:"9"});await tap(p,"focus");await p.locator("[data-a=tile]").first().waitFor();const cue=()=>p.locator(".en-foot").evaluate(e=>e.classList.contains("en-below")),more=()=>p.locator(".en-main").evaluate(e=>e.scrollHeight-e.clientHeight>14);
      assert.equal(await cue(),await more(),"a seta avisa que há mais abaixo");await p.locator(".en-main").evaluate(e=>{e.scrollTop=1e6;});await p.waitForTimeout(100);assert.equal(await cue(),false,"no fim, sem seta");await p.context().close();}
    ok("66: opções à vista; quando não cabe, uma seta avisa");

    p=await open();
    await seed(p,card("monday",0,{unit:"c3",cards:{}}));await tap(p,"focus");assert.equal(await p.locator(".en-word").first().innerText(),"Monday");
    await seed(p,card("sunday",1,{unit:"c3"}));await tap(p,"focus");assert((await p.locator(".en-opt").allInnerTexts()).map(x=>x.trim()).includes("Sunday"));
    await seed(p,card("monday",2,{unit:"c3"}));await tap(p,"focus");await p.fill("#ans","mondey");await tap(p,"checkcard");assert(!/\bmonday\b/.test(await main(p)));assert.match(await main(p),/Monday/);
    await seed(p,card("monday",2,{unit:"c3"}));await tap(p,"focus");await p.fill("#ans","monday");await tap(p,"checkcard");assert.notEqual(await h(p),"Quase lá!");ok("Monday e Sunday com maiúscula nos cartões; digitar com minúscula vale");
    await seed(p,{...ses([{k:"new",id:"c3.A1"},{k:"new",id:"c3.A2"}]),unit:"c3",modes:{c3:"escrever"}});await tap(p,"focus");await tap(p,"prepared");const typed=await p.evaluate(()=>EnglishPoints.units.find(u=>u.id==="c3").S.find(s=>s.id==="c3.A1").model.replace(/[.?!]$/,"").toUpperCase()+" Chile");
    await p.fill("#ans",typed);await tap(p,"check");assert((await p.locator(".en-res").innerText()).replace(/\s+/g," ").includes("Chile"),"68: mostra o que foi digitado");
    await seed(p,{unit:"c1",steps:{c1:4},teoria:1});await p.evaluate(()=>{});const none=await p.evaluate(()=>EnglishPoints.units.find(u=>u.id==="c1").CHECK.findIndex(c=>c.o.includes("(nada)")));assert(none>=0);
    await tap(p,"teoria");for(let i=0;i<8&&!await p.locator(`[data-a=quiz][data-q=c${none}]`).count();i++)await p.locator("#enNext").click();
    const wrongOpt=await p.evaluate(n=>EnglishPoints.units.find(u=>u.id==="c1").CHECK[n].o.indexOf("(nada)"),none);await p.locator(`[data-a=quiz][data-q=c${none}][data-i="${wrongOpt}"]`).click();
    const kept=JSON.stringify((await D(p)).M.pts);assert.match(kept,/"pick":1/);assert(!kept.includes("(nada)"),"68: “(nada)” não é palavra da frase");ok("68: “Você escreveu” traz o que a pessoa escreveu");
    await p.context().close();

    p=await open(844,390);await seed(p,card("student",2));await tap(p,"focus");await p.fill("#ans","dog");await tap(p,"checkcard");assert(await seen(p,".en-res h1"),"47: o resultado aparece sem rolar");await p.context().close();ok("47: deitado, o resultado do cartão aparece");
    p=await open(320,640,"extra");await seed(p,{});assert(await seen(p,".en-hero [data-a=focus]"),"48: Começar atrás do menu");await p.context().close();for(const size of ["normal","large","extra"]){for(const unit of ["c1","12"]){p=await open(384,781,size);await seed(p,{unit});for(const [w,h] of [[320,568],[360,640],[360,800],[384,781],[384,832],[412,892],[412,915],[640,360],[781,352],[800,339],[844,390],[932,430],[960,540]]){await p.app.setViewportSize({width:w,height:h});await p.waitForTimeout(80);assert(await seen(p,".en-hero [data-a=focus]"),`48: Começar atrás do menu em ${w}x${h}, letra ${size}, unidade ${unit}`);}await p.context().close();}}
    ok("48: Começar à vista no celular pequeno com letra maior, em pé e deitado");
    p=await open(1280,800);await seed(p,{began:false});const mid=await p.locator(".en-first").evaluate(e=>{
      const r=e.getBoundingClientRect(),art=e.querySelector(".en-card").getBoundingClientRect(),choices=e.querySelector(".en-starts").getBoundingClientRect();
      if(art.width<1||choices.width<1||art.right>choices.left||choices.right>r.right+1)return Infinity;return Math.abs(r.left+r.width/2-innerWidth/2);});assert(mid<2,"49: fora do centro por "+mid);ok("49: a primeira tela fica no centro do tablet deitado");
    await seed(p,card("doctor",0,{cards:{}}));await tap(p,"focus");await p.locator(".en-cardwrap").waitFor();assert(await seen(p,".en-player"),"50: som fora da tela");await p.context().close();ok("50: som à vista no tablet deitado");
    assert.deepEqual(errors,[]);console.log("Achados da auditoria do inglês: aprovado.");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
