// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Explorar no inglês: o que fica em cada lado de Aprender, a ligação livre fora dos ajustes, a da unidade sem escolha de assunto,
// o botão voltar, a Ajuda, e a tela inteira em celular, tablet, letra enorme, claro e escuro.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{frameOf}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",axe=process.env.LANCE_AXE_SOURCE,shots=process.env.LANCE_SHOTS,ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async({width=384,height=781,able=true,letter="normal",look="light"}={})=>{
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
    await c.addInitScript(({able,letter,look})=>{
      if(!localStorage.semente){localStorage.semente=1;localStorage.lcFirstAccess='"done"';localStorage.lcCourse='"english"';localStorage.lcPrefs=JSON.stringify({textSize:letter,appearance:look});localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"12",
        ses:{title:"Frases",items:[{k:"new",id:"12.A1",prepared:true},{k:"new",id:"12.A2",prepared:true}],i:0,hit:{},add:0,res:[],st:"ask",try:0}});}
      if(window.top!==window)return;
      const total={"ligacao-en-1":1049615680,"ouvido-en-1":136490421,"vozes-en-1":72265148};
      window.LancePacks={state:id=>JSON.stringify({ready:Boolean(total[id]),got:total[id]||0,running:false}),start(){},pause(){},erase(){}};
      window.LanceCall={able:()=>able,facts:()=>JSON.stringify({android:35,arm64:true,dotprod:true,memTotal:7400,memLivre:3800,espaco:90000,bateria:80,carregando:false,economia:false,quente:false}),
        open(){setTimeout(()=>window.lanceCall("ready",0,0),10);},ask(){},stop(){},close(){}};
    },{able,letter,look});
    const p=await c.newPage();p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base);await p.waitForFunction(()=>!document.documentElement.dataset.startup);p.f=await frameOf(p);await p.f.locator(".en-hero").waitFor();return p;
  };
  const side=async(p,m)=>{await p.f.locator(`[data-a=learn][data-m=${m}]`).click();await p.f.locator(`[data-a=learn][data-m=${m}][aria-pressed=true]`).waitFor();},has=(p,s)=>p.f.locator(s).count();
  /* com que assunto a ligação abriu: é o que a tela entrega à IA */
  const spy=p=>p.evaluate(()=>{window.pedidas=[];const wait=setInterval(()=>{if(!window.LigacaoTela)return;clearInterval(wait);const cria=LigacaoTela.cria;window.LigacaoTela={...LigacaoTela,cria:o=>{const prepara=o.motor.prepara;return cria({...o,motor:{...o.motor,prepara:(who,unit,x)=>{pedidas.push(x.livre);return prepara?.call(o.motor,who,unit,x);}}});}};},1);});
  try{
    const p=await open();
    assert.equal(await has(p,"[data-a=serieabre],[data-a=livro],[data-a=ligarlivre]"),0,"o percurso fica só com as unidades");assert.equal(await has(p,"[data-a=ligar]")>0,true,"a ligação da unidade continua na unidade");
    await side(p,"explore");
    assert.equal(await has(p,"[data-a=serieabre]"),await p.f.evaluate(()=>EnglishSeries.LIST.length));assert.equal(await has(p,"[data-a=livro]")>=3,true);assert.equal(await has(p,"[data-a=ligarlivre]"),1);assert.equal(await has(p,".en-path"),0);
    ok("percurso com as unidades, Explorar com conversa, séries e livros");

    await spy(p);
    const call=async(from,free)=>{await from.scrollIntoViewIfNeeded();await from.click();await p.locator("#callStage [data-q=kai]").click();await p.locator("#callStage [data-t]").first().waitFor();
      assert.equal(await p.locator("#callStage [data-as]").count(),0,"o assunto vem de onde a pessoa tocou");await p.waitForFunction(()=>pedidas.length);assert.equal(await p.evaluate(()=>pedidas.at(-1)),free);
      await p.evaluate(()=>{pedidas.length=0;LanceCalls.close();});};
    await call(p.f.locator("[data-a=ligarlivre]"),true);await side(p,"path");await call(p.f.locator("[data-a=ligar]").first(),false);
    ok("ligação livre no Explorar e a da unidade na unidade, cada uma com o seu assunto");

    await side(p,"explore");await p.f.locator("[data-a=livro]").first().click();await p.f.locator(".en-path [data-a=livrocap]").first().waitFor();
    assert.equal(await p.f.evaluate(()=>lanceNativeBack()),true);assert.equal(await has(p,"[data-a=learn][data-m=explore][aria-pressed=true]"),1,"voltar do livro devolve ao Explorar");
    assert.equal(await p.f.evaluate(()=>lanceNativeBack()),true);assert.equal(await has(p,"[data-a=learn][data-m=path][aria-pressed=true]"),1);assert.equal(await p.f.evaluate(()=>lanceNativeBack()),false,"do percurso, sai do app");
    ok("o botão voltar desfaz um passo por vez");

    await p.evaluate(()=>settingsPages.open("settingsEnglish"));await p.locator("#englishCall").waitFor();
    assert.equal(await p.locator("button#englishCall").count(),0,"não se liga pelo Mais");assert.match(await p.locator("#englishCall + p").innerText(),/Explorar/);
    await p.evaluate(()=>openShellDestination("english","explorar"));await p.f.locator("[data-a=learn][data-m=explore][aria-pressed=true]").waitFor();assert.equal(await p.evaluate(()=>appShell.part()),"aprender");
    // com uma sessão pausada também: a pausa fica guardada e o Explorar aparece
    await side(p,"path");await p.f.locator(".en-hero .en-go").first().click();await p.f.waitForFunction(()=>document.body.classList.contains("en-focus"));await p.f.evaluate(()=>lanceNativeBack());await p.f.waitForFunction(()=>!document.body.classList.contains("en-focus"));
    assert.equal(await p.f.evaluate(()=>Boolean(JSON.parse(top.bigSaved.get("lcEnglish")).ses)),true,"a sessão ficou pausada");await p.f.evaluate(()=>EnglishCourse.tab("explorar"));await p.f.locator("[data-a=learn][data-m=explore][aria-pressed=true]").waitFor();
    await p.context().close();ok("o Mais aponta para o Explorar, e a Ajuda abre lá");

    const no=await open({able:false});await side(no,"explore");assert.equal(await has(no,"[data-a=ligarlivre]"),0);assert.equal(await has(no,"[data-a=livro]")>0,true);await no.context().close();
    ok("aparelho que não aguenta a ligação não a vê, e o resto continua lá");

    for(const [width,height,letter,look] of [[384,781,"normal","light"],[320,640,"extra","dark"],[781,384,"normal","dark"],[800,1280,"large","light"],[1280,800,"normal","dark"]]){
      const a=await open({width,height,letter,look}),n=[width,letter,look].join("-");if(shots)await a.screenshot({path:`${shots}/percurso-${n}.png`});await side(a,"explore");
      const bad=await a.f.evaluate(()=>{const m=document.querySelector(".en-main"),out=[];if(m.scrollWidth>m.clientWidth+1)out.push("rola de lado");
        for(const b of m.querySelectorAll("button")){const r=b.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1)out.push("fora: "+b.innerText);if(Math.min(r.width,r.height)<43.5)out.push("pequeno: "+b.innerText);if(b.scrollWidth>b.clientWidth+1)out.push("cortado: "+b.innerText);}return out;});
      assert.deepEqual(bad,[],n);if(shots)await a.screenshot({path:`${shots}/explorar-${n}.png`});
      if(axe){await a.f.addScriptTag({path:axe});assert.deepEqual(await a.f.evaluate(async()=>(await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(v=>v.id+" "+v.nodes[0].target)),[],n);}
      await a.context().close();
    }
    ok("Explorar inteiro em cinco telas, letras e cores");
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
