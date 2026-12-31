// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Palavras mais usadas: entra pelos Cartões, abre um conjunto (o arquivo só vem nessa hora), aprende, erra, escreve,
// sai e volta, e o que venceu entra na mesma revisão. Nada muda na unidade nem na trilha.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try {
    const context=await browser.newContext({viewport:{width:384,height:832},serviceWorkers:"block",hasTouch:true}),raw=await context.newPage(),errors=[],asked=[];
    raw.on("pageerror",e=>errors.push(e.message));raw.on("request",r=>{const m=/english-more-\d+\.js/.exec(r.url());if(m)asked.push(m[0]);});
    await raw.addInitScript(()=>{if(!localStorage.lcCourse){localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({appearance:"light",language:"pt-BR"}));}});
    const p=inCourse(raw);await p.goto(base+"raw/english.html");await p.locator("[data-a=start]").first().click();
    const saved=()=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")));
    const text=()=>p.locator(".en-main").innerText();
    await p.locator("[data-a=tab][data-t=cartoes]").click();await p.locator("[data-a=mais]").waitFor();const {unit}=await saved();
    assert.match(await p.locator("[data-a=mais]").innerText(),/3\.550 palavras para praticar nas unidades, como banana e escova de dentes\./);
    await p.locator("[data-a=mais]").click();await p.locator(".en-path").waitFor();
    assert.equal(await p.locator("[data-a=maisum]").count(),143,"cento e quarenta e dois conjuntos e o botão de começar");
    // os temas do dia a dia vêm primeiro, com nome em português; os numerados continuam com o mesmo número
    assert.deepEqual(await p.locator(".en-path b").evaluateAll(l=>l.slice(0,22).map(x=>x.textContent)),["Comida","Casa e escola","Corpo e bichos","Gente e jeitos","Natureza e cores","Corpo e dia a dia","Bichos","Cozinha e feira","Coisas de casa","Roupas","Cidade e campo","Transporte","Escola e escritório","Esporte e música","Gente e profissões","Ferramentas","Ações","Como é, como está","Palavrinhas úteis","Quando e quanto","Verbos do dia a dia","Ideias"]);
    assert.equal(await p.locator(".en-path b").nth(102).textContent(),"include, example…","os numerados vêm depois dos 102 temas");
    assert.deepEqual(await p.locator(".en-path b").evaluateAll(l=>l.slice(0,102).filter(x=>x.getClientRects().length>1||x.offsetHeight>30).map(x=>x.textContent)),[],"o nome do tema cabe em uma linha");
    assert.deepEqual(asked,[],"a lista não baixa nenhum conjunto");
    await p.locator(".en-path [data-u=m3]").click();await p.locator(".en-names").waitFor();
    assert.deepEqual(asked,["english-more-3.js"],"só o conjunto aberto é baixado");
    assert.equal(await p.locator(".en-names .en-mini").count(),25);assert.equal(await p.locator(".en-names svg.art").count(),1,"no conjunto numerado, só a palavra que dá para mostrar tem desenho");assert.match(await text(),/Palavras 51 a 75/);
    await p.locator("[data-a=exit]").click();await p.locator(".en-path [data-u=m41]").click();await p.locator(".en-names").waitFor();assert.match(await text(),/Palavras do dia a dia/);assert.match(await text(),/Comida/);
    assert.deepEqual(asked.splice(1),["english-more-41.js"]);
    // o tema tem desenho próprio, na lista e no cartão, com o pedaço em que a palavra costuma vir; no numerado, só o que dá para mostrar
    assert.equal(await p.locator(".en-names .en-mini svg.art").count(),25,"os 25 desenhos do tema");
    await p.locator("[data-a=open]").first().click();assert.equal(await p.locator(".en-cardwrap svg.art").count(),1);assert.match(await text(),/Combina com: a ripe banana/);await p.locator("[data-a=close]").click();await p.locator("[data-a=exit]").click();await p.locator(".en-path [data-u=m3]").click();await p.locator(".en-names").waitFor();

    // o cartão aberto da lista volta para ela; o X sobe um andar de cada vez
    await p.locator("[data-a=open]").nth(8).click();await p.locator("[data-a=close]").click();await p.locator(".en-names").waitFor();
    await p.locator("[data-a=exit]").click();await p.locator(".en-path").waitFor();
    await p.locator("[data-a=exit]").click();await p.locator("[data-a=mais]").waitFor();

    // cinco palavras novas: conhecer, reconhecer com o sentido escrito, lembrar
    await p.locator("[data-a=mais]").click();await p.locator(".en-path [data-u=m3]").click();await p.locator("[data-a=maisnovas]").click();
    const lesson=await p.evaluate(()=>EnglishMore.words().filter(w=>w.unit==="m3").slice(0,5).map(w=>({id:w.id,en:w.en,pt:w.pt})));
    let wrong=lesson[1],missed=false,steps=0;
    for(;steps<80;steps++){
      const now=await p.evaluate(()=>{const D=JSON.parse(top.bigSaved.get("lcEnglish")),Z=D.ses;return Z&&{st:Z.st,id:Z.items[Z.i]?.id};});
      if(!now||now.st==="end")break;
      if(now.st==="ask"&&await p.locator("[data-a=opt]").count()){
        const w=lesson.find(w=>w.id===now.id);assert((await text()).includes(w.pt),"a escolha mostra o sentido");
        const miss=w===wrong&&!missed;if(miss)missed=true;
        await p.locator(miss?`[data-a=opt]:not([data-w="${w.id}"])`:`[data-a=opt][data-w="${w.id}"]`).first().click();
      } else if(now.st==="ask"&&await p.locator("#ans").count()){
        const w=lesson.find(w=>w.id===now.id);assert(!(await text()).toLowerCase().split(/\W+/).includes(w.en),"a pergunta não entrega a palavra");
        await p.locator("#ans").fill(w.en);
      }
      await p.locator("#enNext").click();
    }
    assert(missed&&steps<80);await p.locator("[data-a=finish]").click();await p.locator(".en-names").waitFor();
    assert.match(await text(),/Você já viu 5 de 25/);
    let D=await saved();assert.equal(D.unit,unit);for(const w of lesson)assert(D.cards[w.id].lv>0,w.id);assert.equal(D.cards[wrong.id].err,1);

    // O cenário de tradução pressupõe que os demais termos da frase e a regra já apareceram.
    await p.evaluate(()=>{
      const d=EnglishStore.data;
      for(const w of EnglishMore.words().filter(w=>w.unit==="m3").slice(0,5)){
        const row=EnglishPlanIndex.data[w.s.id];if(!row)continue;
        for(const id of EnglishPlan.words(w.s.id))d.cards[id]??={lv:3,due:Date.now()+86400000,n:3,err:0};
        d.steps[row[0]<=12?"c"+row[0]:String(row[0]-12)]=6;
      }
    });
    // escrever: a tela diz que palavra usar, o erro é explicado e a frase certa conta
    await p.locator("[data-a=maisfrases]").first().click();await p.locator("[data-a=mode][data-m=escrever]").click();
    const s=await p.evaluate(()=>{const s=EnglishMore.sentences().find(s=>s.id==="m3.S1");return {model:s.model,w:s.w[0]};});
    assert((await text()).includes("Use "+s.w.split(":")[1].replace(/-/g," ")));
    await p.locator("#ans").fill(s.model);await p.locator("#enNext").click();await p.locator("#enNext").waitFor();
    D=await saved();assert.equal(D.M.done["m3.S1"].ok,true);

    // fechar no meio e reabrir: a sessão continua, e o conjunto certo é carregado de novo
    await p.reload();await p.locator("[data-a=tab][data-t=aprender]").click();
    assert.match(await text(),/Continuar de onde parou/);await p.locator("[data-a=focus]").click();await p.locator("#ans,#enNext").first().waitFor();
    await p.locator("[data-a=exit]").click();

    // o que venceu entra em Cartões de hoje, junto dos outros, já com o nome em português carregado
    await p.evaluate(()=>{const k="lcEnglish",D=JSON.parse(top.bigSaved.get(k));for(const id in D.cards)if(id.startsWith("m3:"))Object.assign(D.cards[id],{lv:3,due:Date.now()-1000});D.ses=null;EnglishStore.data=D;top.bigSaved.set({[k]:JSON.stringify(D)});});
    await p.evaluate(()=>EnglishCourse.freeze());await p.reload();
    await p.locator("[data-a=tab][data-t=cartoes]").click();assert.match(await text(),/5 cartões para hoje/);
    await p.locator("[data-a=filter][data-m=hoje]").click();assert.match(await text(),/Palavras mais usadas\s+5 cartões/);
    await p.locator("[data-a=cards]").click();assert.match(await text(),/Complete a frase/);
    const due=await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,w=EnglishMore.words().find(w=>w.id===Z.items[Z.i].id);return w.s.model.match(new RegExp(w.re.source,"i"))[0];});
    await p.locator("#ans").fill(due);await p.locator("#enNext").click();assert.match(await text(),/volta em 3 dias|volta amanhã|volta em \d+ dias/);
    await p.locator("[data-a=exit]").click();

    // a palavra guardada pode sair dos cartões, e voltar como estava; a da unidade de agora não, porque a lição a traria de novo
    {const w=lesson[0],lv=id=>p.evaluate(id=>EnglishStore.card(id).lv,id),find=async en=>{await p.locator("[data-a=tab][data-t=cartoes]").click();await p.locator("#enFind").fill(en);await p.locator(".en-foundrow").first().click();await p.locator("[data-a=close]").waitFor();};
      await find(w.en);const was=await lv(w.id);assert(was>0);await p.locator("[data-a=drop]").click();assert.match(await text(),/Fora dos seus cartões/);assert.equal(await lv(w.id),0);
      await p.locator("[data-a=undrop]").click();assert.equal(await lv(w.id),was);await p.locator("[data-a=drop]").click();await p.locator("[data-a=close]").click();await p.locator("#enFind").fill("");
      await p.locator("[data-a=filter][data-m=hoje]").click();assert(!(await text()).includes(w.pt),"a palavra tirada continua na revisão");
      const own=await p.evaluate(()=>{const id=EnglishIndex.find(u=>u.id===EnglishStore.data.unit).words[0];EnglishStore.grade(id,true);return id.replace(/-/g," ");});await find(own);assert.equal(await p.locator("[data-a=drop]").count(),0);await p.locator("[data-a=close]").click();await p.locator("#enFind").fill("");}

    // no celular, o campo sobe ao receber o toque, e o primeiro resultado fica à vista, com e sem o teclado aberto e sem o menu por cima
    for(const size of [{width:384,height:832},{width:384,height:450}]){
      await p.app.setViewportSize(size);await p.locator("[data-a=tab][data-t=aprender]").click();await p.locator("[data-a=tab][data-t=cartoes]").click();
      await p.locator("#enFind").tap?.().catch(()=>p.locator("#enFind").click());await p.locator("#enFind").fill("casa");await p.locator(".en-foundrow").first().waitFor();await p.waitForTimeout(450);
      const r=await p.locator(".en-foundrow").first().boundingBox(),f=await p.locator("#enFind").boundingBox(),nav=await p.app.locator("#appNav").boundingBox(),head=await p.app.evaluate(()=>document.querySelector("#englishFrame").getBoundingClientRect().top);
      assert(f.y>=head,"o campo ficou atrás do topo "+JSON.stringify({f,head}));assert(r.y+r.height<=Math.min(size.height,nav&&nav.y>size.height/2?nav.y:size.height),"o primeiro resultado ficou coberto "+JSON.stringify({size,r,nav}));
      await p.locator("#enFind").fill("");
    }
    // procurar: aparece enquanto se escreve, em inglês ou português, sem acento, e abre o cartão que já existe, mesmo de unidade ainda fechada
    await p.locator("[data-a=tab][data-t=cartoes]").click();const find=p.locator("#enFind"),rows=p.locator(".en-foundrow");
    await find.fill("o");await p.waitForFunction(()=>/mais uma letra/.test(document.querySelector("#enFindNote").textContent));
    await find.fill("orcamento");await rows.first().waitFor();assert.match(await rows.first().innerText(),/budget\s+orçamento/);
    await find.fill("xyzw");await p.waitForFunction(()=>/Nenhuma palavra/.test(document.querySelector("#enFindNote").textContent));assert.equal(await rows.count(),0);
    await find.fill("inclu");await rows.first().waitFor();assert((await rows.count())<=8);await rows.first().click();await p.locator("[data-a=close]").waitFor();if(process.env.FOTO)await raw.screenshot({path:process.env.FOTO});   // tela ainda baixa: o cartão aberto aparece mesmo com 450 px de altura
    assert.match(await text(),/include/);
    await p.locator("[data-a=close]").click();await rows.first().waitFor();assert.equal(await find.inputValue(),"inclu","a procura continua depois de fechar o cartão");
    await find.fill("budget");await p.waitForFunction(()=>document.querySelectorAll(".en-foundrow").length===1);await rows.first().click();await p.locator("[data-a=close]").click();await find.fill("");
    await p.waitForFunction(()=>!document.querySelector(".en-foundrow"));

    // as duas telas cabem em todo tamanho (15, 24 e 27 têm as palavras mais compridas), sem palavra cortada nem alvo pequeno
    for(const [width,height,size,theme] of [[320,640,"extra","dark"],[384,832,"normal","light"],[384,832,"large","light"],[384,832,"extra","light"],[844,390,"large","dark"],[800,1280,"normal","light"],[800,1280,"large","light"],[1280,800,"normal","light"],[1280,800,"extra","dark"]]){
      await raw.setViewportSize({width,height});
      // a letra e o tema mudam no app, e a página do inglês os copia, como quando a pessoa escolhe em Configurações
      for(const where of [raw,p])await where.evaluate(([size,theme])=>{document.documentElement.dataset.textSize=size;document.documentElement.dataset.theme=theme;},[size,theme]);
      await p.waitForFunction(([size,theme])=>document.documentElement.dataset.textSize===size&&document.documentElement.dataset.theme===theme,[size,theme]);
      await p.locator("[data-a=tab][data-t=cartoes]").click().catch(()=>{});
      for(const step of ["mais","m3","m15","m24","m27"]){
        if(step!=="mais"&&step!=="m3")await p.locator("[data-a=exit]").click();
        await p.locator(step==="mais"?"[data-a=mais]":`.en-path [data-u=${step}]`).click();await p.locator(step==="mais"?".en-path":".en-names").waitFor();
        const r=await p.evaluate(()=>({wide:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll("button")].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<44).length,
          letter:document.documentElement.dataset.textSize,
          out:[...document.querySelectorAll(".en-main button")].filter(b=>b.scrollWidth>b.clientWidth+1).length,
          cut:[...document.querySelectorAll(".en-names .en-mini>span>span:first-child")].filter(e=>{const k=document.createTreeWalker(e,4);for(let n;n=k.nextNode();)for(const m of n.data.matchAll(/\p{L}+/gu)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const c=[...g.getClientRects()].filter(q=>q.width>1);if(c.length>1&&c.at(-1).top-c[0].top>4)return true;}return false;}).map(e=>e.textContent)}));
        assert.deepEqual(r,{letter:size,wide:0,small:0,out:0,cut:[]},`${width}×${height} ${size} ${step}`);
      }
      await p.locator("[data-a=exit]").click();await p.locator("[data-a=exit]").click();
    }
    assert.deepEqual(errors,[]);await context.close();
    console.log("ok Palavras mais usadas: 142 conjuntos, um arquivo por vez; aprender, escolher, escrever, sair, voltar e rever");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
