// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
/* Tocar em uma palavra da frase: a janela abre com o sentido daquela frase, não mexe na tela de baixo, e nada entrega a resposta antes da hora. */
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{studied}=require("./english-states.cjs"),{inCourse}=require("./english-page.cjs");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",AXE=process.env.LANCE_AXE_SOURCE;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(items,{w=390,h=844,theme="light",size="normal",...change}={})=>{
    const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block",colorScheme:theme});
    await c.addInitScript(([d,theme,size])=>{
      if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=d;localStorage.lcCourse='"english"';localStorage.lcPrefs=JSON.stringify({appearance:theme,textSize:size});}
      window.__voz=[];window.LanceVoice={disponivel:()=>true,falar(t){window.__voz.push(t);},parar(){}};
    },[JSON.stringify({...studied(),began:true,...change,ses:{title:"Prova",at:Date.now(),i:0,hit:{},add:0,res:[],st:"ask",try:0,items}}),theme,size]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(EN);await p.locator("[data-a=focus]").first().click();await p.locator(".en-bar").waitFor();return p;
  };
  const shut=p=>p.context().close(),see=async p=>{await p.locator("[data-a=dunno]").first().click();await p.locator(".en-res .en-t").first().waitFor();};
  const word=(p,w)=>p.locator(".en-res .en-t").filter({hasText:new RegExp("^"+w+"$","i")}).first(),win=p=>p.locator(".en-look"),kept=p=>p.evaluate(()=>{const d=JSON.parse(top.bigSaved.get("lcEnglish"));return Object.keys(d.extra||{});});
  const tap=async(p,w)=>{await word(p,w).click();await p.locator(".en-exs h3,.en-keep button").first().waitFor();await p.waitForTimeout(120);};
  const said=(p,wait=250)=>p.waitForTimeout(wait).then(()=>p.evaluate(()=>window.__voz.splice(0)));
  const model=(p,id)=>p.evaluate(id=>window.EnglishPoints.units.flatMap(window.EnglishPoints.sentences).find(s=>s.id===id).model,id);
  try{
    let p=await open([{k:"rev",id:"1.D19",m:"escrever"},{k:"rev",id:"3.B12",m:"escrever"}]);
    /* antes de responder, a frase certa não aparece e nada nela é tocável */
    await p.waitForTimeout(400);assert.equal(await p.locator(".en-t").count(),0);await see(p);
    /* os botões não mudam o texto; a expressão que está junta é um botão só */
    const m=await model(p,"1.D19");assert.equal(await p.locator(".en-said").innerText(),m);
    assert.deepEqual(await p.locator(".en-said .en-t").allTextContents(),["My","wife","has","just","gotten home","from","work"]);
    assert.ok(await p.locator(".en-tip").isVisible());await said(p);
    await tap(p,"just");let t=await win(p).innerText();assert.match(t,/Nesta frase\s+acabou de/);assert.match(t,/Também pode ser/);assert.match(t,/\nsó\n/);assert.deepEqual(await said(p),["just"],"a voz diz a palavra");
    assert.equal(await p.evaluate(()=>document.activeElement.id),"enLookT","o foco vai para a janela");assert.ok(await word(p,"just").evaluate(e=>e.classList.contains("on")));
    await p.locator(".en-hear").click();assert.deepEqual(await said(p),["just"]);
    /* Enter e os números não respondem por baixo; voltar, X, fora e Esc fecham só a janela */
    await p.locator(".en-look h2").focus();await p.keyboard.press("Enter");await p.keyboard.press("1");assert.equal(await win(p).count(),1);assert.equal(await p.locator(".en-said").count(),1);
    await p.keyboard.press("Escape");assert.equal(await win(p).count(),0);assert.equal(await p.locator(".en-said").innerText(),m);assert.equal(await p.locator(".en-t.on").count(),0);
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),"just","o foco volta para a palavra");
    await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");await win(p).waitFor();assert.match(await win(p).innerText(),/chegar em casa/);await p.locator("[data-look=close]").click();assert.equal(await win(p).count(),0);
    await tap(p,"work");assert.equal(await p.evaluate(()=>window.lanceNativeBack()),true);assert.equal(await win(p).count(),0);
    await tap(p,"work");await p.waitForTimeout(400);await p.app.mouse.click(195,12);assert.equal(await win(p).count(),0);assert.equal(await p.locator(".en-said").count(),1);
    /* guardar: a expressão inteira, na forma de dicionário, com a frase */
    await tap(p,"gotten home");await p.locator("[data-look=keep]").click();assert.ok(await p.locator("[data-look=keep]").isDisabled());assert.match(await win(p).innerText(),/Guardada nos seus cartões/);
    const x=await p.evaluate(()=>{const d=JSON.parse(top.bigSaved.get("lcEnglish"));return [d.extra["x:get home"],d.cards["x:get home"].lv];});assert.deepEqual(x,[{en:"get home",pt:"chegar em casa",form:"gotten home",s:[m,"Minha esposa acabou de chegar do trabalho."]},1]);
    await p.locator("[data-look=close]").click();await tap(p,"gotten home");assert.ok(await p.locator("[data-look=keep]").isDisabled(),"já guardada");await p.locator("[data-look=close]").click();
    /* palavrinha não vira cartão */
    await tap(p,"from");assert.equal(await p.locator("[data-look=keep]").count(),0);await p.locator("[data-look=close]").click();
    await p.locator("#enNext").click();await see(p);assert.equal(await p.locator(".en-said").innerText(),await model(p,"3.B12"));await shut(p);

    /* lacuna: o resto da frase é tocável, e a expressão cortada não entrega o que falta */
    p=await open([{k:"gap",id:"1.D19",p:"w:wife"}]);await p.locator(".en-hole .en-t").first().waitFor();assert.doesNotMatch((await p.locator(".en-hole .en-t").allTextContents()).join(" "),/wife/i);
    await p.locator("#ans").fill("wi");await p.locator(".en-hole .en-t").first().click();await win(p).waitFor();assert.doesNotMatch(await win(p).innerText(),/\bwife\b/);await p.locator("[data-look=close]").click();
    assert.equal(await p.locator("#ans").inputValue(),"wi","o que foi escrito continua");await shut(p);

    /* escolher, montar e ouvir: as opções e as peças não abrem a janela */
    for(const m of ["escolher","montar"]){p=await open([{k:"new",id:"c5.A1",m}],{unit:"c5"});await p.locator(m==="montar"?".en-tiles button":".en-opt").first().waitFor();await p.waitForTimeout(300);assert.equal(await p.locator(".en-opt .en-t,.en-tiles .en-t").count(),0,m);await shut(p);}
    p=await open([{k:"dit",id:"1.A1"}]);await p.locator("#ans").fill("banana");await p.waitForTimeout(300);assert.equal(await p.locator(".en-t").count(),0,"no ditado, nada antes de responder");await p.locator("#enNext").click();
    await p.locator(".en-res").waitFor();await p.waitForTimeout(300);assert.equal(await p.locator(".en-t").count(),0,"na segunda chance, também não");await p.locator("[data-a=show]").click();await p.locator(".en-right .en-t").first().waitFor();await shut(p);
    /* errar: a certa é tocável; a que não é inglês, não */
    p=await open([{k:"rev",id:"1.A1",m:"escrever"}]);for(let k=0;k<2;k++){await p.locator("#ans").fill("I banana the house");await p.locator("#enNext").click();const n=p.locator("[data-a=show]");await p.locator(".en-res").waitFor();if(await n.count()){await n.click();break;}if(await p.locator("#enNext[data-a=retry]").count())await p.locator("#enNext").click();else break;}
    await p.locator(".en-right .en-t").first().waitFor();assert.equal(await p.locator(".en-cmp dd:not(.en-right) .en-t").count(),0);await shut(p);

    /* tela: cabe em todos os tamanhos, o título fica à vista, e o axe não acha nada */
    for(const o of [{w:320,h:640,theme:"dark",size:"extra"},{w:844,h:390},{w:1100,h:760,theme:"dark"},{w:390,h:780}]){
      p=await open([{k:"rev",id:"45.E20",m:"escrever"}],o);await see(p);await tap(p,"get");
      const g=await p.evaluate(()=>{const d=document.querySelector(".en-look"),r=d.getBoundingClientRect();d.scrollTop=9999;const h=d.querySelector("h2").getBoundingClientRect(),k=d.querySelector(".en-keep button").getBoundingClientRect();return {x:d.scrollWidth-d.clientWidth,l:r.left,r:innerWidth-r.right,t:r.top,b:innerHeight-r.bottom,h:h.top-r.top,hb:r.bottom-k.bottom,page:document.documentElement.scrollWidth-innerWidth};});
      assert.ok(g.x<=0&&g.page<=0&&g.l>=0&&g.r>=0&&g.t>=0&&g.b>=-1&&g.h>=0&&g.h<40&&g.hb>=0,JSON.stringify([o,g]));
      if(AXE){await p.evaluate(require("fs").readFileSync(AXE,"utf8"));const v=await p.evaluate(()=>window.axe.run(document,{rules:{"target-size":{enabled:false}}}).then(r=>r.violations.map(v=>v.id+": "+v.nodes[0].html.slice(0,140))));assert.deepEqual(v,[],JSON.stringify(o));}
      await shut(p);
    }
    assert.deepEqual(errors,[]);console.log("Palavras da frase: janela, voz, teclado, voltar, guardar, lacuna, ditado e quatro telas.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
