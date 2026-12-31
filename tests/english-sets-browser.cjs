// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Conjunto de palavras ligado a uma unidade: aparece no Percurso, o tutor o oferece quando a unidade acaba, dá para seguir sem ele,
// e quem já usava o curso continua com tudo o que tinha. A palavra sem imagem mostra o português no lugar do desenho.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try {
    const context=await browser.newContext({viewport:{width:384,height:832},serviceWorkers:"block",hasTouch:true}),raw=await context.newPage(),errors=[];
    raw.on("pageerror",e=>errors.push(e.message));
    await raw.addInitScript(()=>{if(!localStorage.lcCourse){localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({appearance:"light",language:"pt-BR"}));}});
    const p=inCourse(raw);await p.goto(base+"raw/english.html");await p.locator("[data-a=start]").first().click();
    const saved=()=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish"))),hero=()=>p.locator(".en-hero").innerText(),row=u=>p.locator(`.en-step[data-a=maisunidade][data-s=${u}]`);
    const put=o=>p.evaluate(o=>{Object.assign(EnglishStore.data,o);EnglishStore.save();},o);
    // no começo a linha já está no Percurso, por último, e o tutor manda primeiro o que é da unidade
    await row("m45").waitFor();assert.deepEqual(await p.locator(".en-step").evaluateAll(l=>l.slice(-2).map(x=>x.dataset.s)),["m45","m63"],"os dois conjuntos da unidade, no fim");assert.match(await row("m63").innerText(),/Primeiras palavras\s+mais 25 palavras/);assert.match(await row("m45").innerText(),/Natureza e cores\s+mais 25 palavras/);
    assert.doesNotMatch(await hero(),/Natureza e cores/);assert.equal(await row("m46").count(),0,"o da unidade 5 só aparece nela");

    // quem já tinha terminado a unidade 1 antes desta versão: nada do que está guardado muda, e a unidade continua terminada
    await p.evaluate(()=>{const D=EnglishStore.data,u=EnglishPoints.units.find(x=>x.id==="c1"),t=Date.now(),ids=[];
      for(const w of EnglishIndex[0].words)D.cards[w]={lv:4,due:t+6*864e5,err:0,n:4,run:2,last:t};
      const walk=o=>{if(o&&typeof o==="object"){if(typeof o.id==="string")ids.push(o.id);Object.values(o).forEach(walk);}};walk(u);
      for(const id of ids)D.M.done[id]={ok:true,ts:t,times:1};D.steps.c1=6;D.ses=null;EnglishStore.save();});
    const before=await saved();await p.reload();await p.locator(".en-hero").waitFor();
    const after=await saved();for(const k of ["cards","steps"])assert.deepEqual(after[k],before[k],k);assert.deepEqual(after.M.done,before.M.done);assert.equal(after.unit,"c1");
    assert.match(await hero(),/Mais palavras[\s\S]*Natureza e cores[\s\S]*25 palavras do dia a dia[\s\S]*Seguir para a Unidade 2/);

    // aprende cinco, com desenho, e volta para o Percurso, com a conta em dia
    await p.locator("[data-a=focus]").click();await p.locator(".en-names").waitFor();assert.equal(await p.locator(".en-names svg.art").count(),25);
    const learn=async()=>{for(let n=0;n<80;n++){
      const now=await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses;return Z&&{st:Z.st,id:Z.items[Z.i]?.id};});if(!now||now.st==="end")return;
      const w=await p.evaluate(id=>{const w=EnglishMore.words().find(w=>w.id===id);return {en:w.en,pt:w.pt};},now.id);
      if(now.st==="ask"&&await p.locator("[data-a=opt]").count()){assert(!await p.locator(".en-pt2").count());assert.equal(await p.locator("[data-a=reveal]").count(),1);await p.locator(`[data-a=opt][data-w="${now.id}"]`).click();}
      else if(now.st==="ask"&&await p.locator("#ans").count())await p.locator("#ans").fill(w.en);
      await p.locator("#enNext").click();}
      assert.fail("a sessão não acabou");};
    await p.locator("[data-a=maisnovas]").click();await learn();await p.locator("[data-a=finish]").click();await p.locator(".en-names").waitFor();
    await p.locator("[data-a=exit]").click();await row("m45").waitFor();assert.match(await row("m45").innerText(),/5 de 25/);
    assert.match(await hero(),/Palavras de hoje|Frases de hoje/);
    await p.evaluate(()=>{EnglishStore.data.M.intro={};EnglishStore.save();});await p.reload();
    assert.match(await hero(),/Natureza e cores[\s\S]*Você já viu 5 de 25/);

    // seguir sem o conjunto: o tutor abre a próxima, e o conjunto continua na lista
    await p.locator("[data-a=skipset]").click();assert.match(await hero(),/Unidade 2: /);assert.equal(await row("m45").count(),1);

    // quem já está adiante recebe o conjunto da unidade em que está, sem a fila dos anteriores; terminado ele, vem a unidade nova
    const finish=id=>p.evaluate(async id=>{const D=EnglishStore.data,t=Date.now(),u=EnglishIndex.find(x=>x.id===id),ids=[];for(const w of u.words)D.cards[w]={lv:4,due:t+6*864e5,err:0,n:4,run:2,last:t};
      const walk=o=>{if(o&&typeof o==="object"){if(typeof o.id==="string")ids.push(o.id);Object.values(o).forEach(walk);}};walk(EnglishPoints.units.find(x=>x.id===id));for(const x of ids)D.M.done[x]={ok:true,ts:t,times:1};
      D.steps[id]=6;D.unit=id;D.ref={["+"+id]:1};D.ses=null;EnglishStore.save();},id);
    await p.evaluate(()=>{EnglishStore.data.unit="c2";EnglishStore.save();});await p.reload();await row("m49").waitFor();await finish("c2");await p.reload();await row("m49").waitFor();
    assert.match(await hero(),/Mais palavras[\s\S]*Coisas de casa[\s\S]*Seguir para a Unidade 3/);
    // a unidade tem dois conjuntos: pronto o primeiro, o tutor oferece o segundo; prontos os dois, a unidade nova
    for(const [set,next] of [["m49",/Mais palavras[\s\S]*Números[\s\S]*Seguir para a Unidade 3/],["m64",/Unidade 3: /]]){
      await row(set).click();await p.locator(".en-names").waitFor();
      await p.evaluate(set=>{const D=EnglishStore.data,t=Date.now();for(const w of EnglishMore.words().filter(w=>w.unit===set))D.cards[w.id]={lv:4,due:t+6*864e5,err:0,n:4,run:2,last:t};EnglishStore.save();},set);
      await p.reload();await row(set).waitFor();
      assert.match(await row(set).innerText(),/25 de 25 cartões · 0 de 25 frases/);
      assert.equal(await row(set).evaluate(el=>el.classList.contains("en-done")),false);
      assert.match(await hero(),/0 de 25 frases/);
      await p.evaluate(set=>{
        const D=EnglishStore.data;
        for(let i=1;i<=25;i++)D.M.done[set+".S"+i]={ok:true,ts:Date.now(),times:1};
        EnglishStore.save();
      },set);
      await p.reload();await row(set).waitFor();assert.match(await row(set).innerText(),/prontas/);assert.match(await hero(),next);
    }assert.doesNotMatch(await hero(),/Natureza e cores/);

    // no conjunto da unidade 5, a palavra sem imagem traz o português grande e a frase, e a pergunta não mostra o inglês
    for(const [lv,flip] of [[0,"digitar"],[1,"digitar"],[2,"digitar"],[2,"virar"]]){
      await p.evaluate(([lv,flip])=>{const D=EnglishStore.data;if(lv)D.cards["m46:because"]={lv,due:1,err:0,n:lv};D.cardMode=flip;D.ses={title:"Cartões",items:[{k:"card",id:"m46:because"}],i:0,st:"ask",res:[],hit:{},at:Date.now(),try:0};EnglishStore.save();},[lv,flip]);
      await p.reload();await p.locator("[data-a=focus]").click();const box=p.locator(".en-ptword").first();await box.waitFor();
      if(lv===1){
        assert.match(await box.innerText(),/^porque \(na resposta\)$/);
        assert.equal(await p.locator("h1 .en-gap").count(),1);
      }else assert.match(await box.innerText(),/porque \(na resposta\)\s+Eu estou feliz porque você está aqui\./);
      assert.doesNotMatch(await box.innerText(),/because/);
      const [a,b]=[await box.boundingBox(),await box.evaluate(e=>e.scrollHeight-e.clientHeight)];assert(a.width>250&&b<=1,"o texto cabe no lugar da imagem");
      if(lv===1)assert.equal(await p.locator("[data-a=opt]").filter({hasText:/^(head|face|nose|mouth|ear|arm|finger|foot|knee|heart)$/}).count(),0,"as outras opções são do mesmo tipo");
      if(lv===2&&flip==="digitar")assert(!(await p.locator(".en-main").innerText()).includes("because"));
    }
    // a conta dos cartões inclui todos os conjuntos
    await p.evaluate(()=>{EnglishStore.data.ses=null;EnglishStore.save();});await p.reload();await p.locator("[data-a=tab][data-t=cartoes]").click();assert.match(await p.locator(".en-head").innerText(),/de 5\.000 palavras conhecidas/);
    assert.deepEqual(errors,[]);console.log("Conjunto ligado à unidade: aprovado.");
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
