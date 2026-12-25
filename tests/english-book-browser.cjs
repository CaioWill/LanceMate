// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Livro do inglês: do convite ao fim, com significado ao toque, cartões só pelo botão, perguntas, lugar guardado, sem internet e em todas as telas.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const {CERTA,said,choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t),axe=process.env.LANCE_AXE_SOURCE,photos=process.env.LANCE_PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  async function open(viewport,seed={},prefs={},more={}){
    const c=await browser.newContext({viewport,hasTouch:true,serviceWorkers:"block",...more});
    await c.addInitScript(([seed,prefs])=>{
      /* voz de mentira: anota o que o app pediu para falar */
      const said=window.said=[],voice={lang:"en-US",name:"Teste natural"};
      Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[voice],speak:u=>said.push(u.text),cancel(){},addEventListener(){}}});
      window.SpeechSynthesisUtterance=function(t){this.text=t;};
      if(!localStorage.getItem("t")){localStorage.setItem("t","1");localStorage.setItem("lcEnglish",JSON.stringify({v:2,began:true,unit:"c8",...seed}));localStorage.setItem("lcPrefs",JSON.stringify(prefs));localStorage.setItem("lcCourse","english");}
    },[seed,prefs]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(EN);await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();
    return {c,p,D:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("lcEnglish"))),tap:async(a,x="")=>{await p.locator(`[data-a=${a}]${x}`).first().click();if(a==="livro")await p.locator(".en-path [data-a=livrocap]").first().waitFor();},foot:()=>said(p)};
  }
  const right=p=>choose(p,'[data-a=livroresp][data-i="0"]');
  try{
    /* 1. convite, lista e leitura; o livro só é carregado quando abre */
    const {c,p,D,tap,foot}=await open({width:390,height:844}),before=await D();
    assert.equal(await p.evaluate(()=>typeof EnglishBooks),"undefined","o texto só carrega quando o livro abre");
    assert.match(await p.locator('[data-a=livro][data-i="0"]').innerText(),/The Midnight Bus[\s\S]*8 capítulos/);
    await tap("livro");assert.equal(await p.locator(".en-path [data-a=livrocap]").count(),8);assert.match(await foot(),/Começar a ler/);
    await p.locator(".en-foot [data-a=livrocap]").click();await p.locator(".en-story").waitFor();
    ok("convite, capa e primeiro capítulo");
    /* 2. o significado é o da frase; nada vai sozinho para os cartões */
    const word=async(t,n=0)=>{await p.locator(".en-w",{hasText:new RegExp("^"+t+"$")}).nth(n).click();return foot();};
    assert.match(await word("drives"),/drives dirige[\s\S]*Vem de drive[\s\S]*Ela dirige o ônibus/);assert.match(await word("is",0),/is é/);assert.match(await word("is",2),/is está/);
    assert.match(await word("Vera"),/nome de pessoa/);assert.equal(await p.locator("[data-a=livroguarda]").count(),0);
    await word("hungry");let d=await D();assert.deepEqual([Object.keys(d.cards||{}),Object.keys(d.extra||{})],[[],[]],"tocar não manda para os cartões");
    await tap("livroguarda");assert.match(await foot(),/Já está nos seus cartões/);await word("drives");await tap("livroguarda");d=await D();
    assert.equal(d.cards.drive.lv,1,"palavra do curso usa o cartão do curso");assert.equal(Object.keys(d.cards).length,2);
    await tap("livrofecha");assert.equal(await p.locator(".en-w.on").count(),0);
    ok("significado da frase e cartão pelo botão");
    /* 3. ouvir o parágrafo inteiro */
    await p.locator(".livro-ouvir").nth(1).click();assert.match(await p.evaluate(()=>said.at(-1)),/^At midnight, the city is quiet\. The stores .* Vera sings\.$/);
    ok("ouvir o parágrafo");
    /* 4. guarda onde parou, mesmo fechando o app */
    await p.locator(".livro-par").nth(3).evaluate(e=>e.scrollIntoView({block:"start"}));await p.waitForTimeout(400);d=await D();assert(d.book.b1.p>=2,"guardou o parágrafo: "+d.book.b1.p);const at=d.book.b1.p;
    await p.reload();await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();assert.match(await p.locator('[data-a=livro][data-i="0"]').innerText(),/capítulo 1 de 8/);
    await tap("livro");assert.match(await foot(),/Continuar no capítulo 1/);await p.locator(".en-foot [data-a=livrocap]").click();await p.locator(".en-story").waitFor();
    const top=await p.locator(".livro-par").nth(at).evaluate(e=>e.getBoundingClientRect().top-document.querySelector(".en-main").getBoundingClientRect().top);assert(Math.abs(top)<60,"voltou ao mesmo parágrafo: "+top);
    ok("volta aonde parou");
    /* 5. perguntas: errar mostra a prova, dá para rever a história, e nada disso vira erro de gramática */
    await tap("livroperg");await choose(p,'[data-a=livroresp][data-i="1"]');assert.match(await foot(),/Quase lá![\s\S]*he rides to the airport/);
    await tap("livroreler");await p.locator(".en-story").waitFor();await word("airport");assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.equal(await p.locator(".en-w.on").count(),0,"voltar fecha o significado");
    assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.match(await foot(),/Quase lá!/);await tap("livroprox");
    await p.reload();await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();await tap("livro");await p.locator(".en-foot [data-a=livrocap]").click();await tap("livroperg");assert.match(await p.locator(".en-main").innerText(),/Pergunta 2 de 3/,"perguntas continuam de onde pararam");
    for(let i=0;i<2;i++){await right(p);assert.match(await foot(),CERTA);await tap("livroprox");}
    assert.match(await p.locator(".en-main").innerText(),/Capítulo 1 lido[\s\S]*2 de 3 perguntas certas/);d=await D();
    assert.deepEqual(d.M.pts,before.M?.pts||{},"o tutor não muda");assert.deepEqual(d.M.done,before.M?.done||{});
    ok("perguntas sem mexer no tutor");
    /* 6. até o fim do livro, com o teclado também */
    for(let ch=2;ch<=8;ch++){
      await p.locator(".en-foot [data-a=livrocap]").click();await p.locator(".en-story").waitFor();assert.match(await p.locator(".en-main").innerText(),new RegExp("Capítulo "+ch+" de 8"));
      const bad=await p.evaluate(()=>{const n=document.querySelectorAll(".en-w").length,bad=[];for(let i=0;i<n;i++){const e=document.querySelectorAll(".en-w")[i],w=e.textContent;e.click();const g=document.querySelector(".en-gloss");if(!g||g.textContent.trim().length<=w.length+1)bad.push(w);}return bad;});assert.deepEqual(bad,[],"capítulo "+ch);
      await tap("livroperg");const n=await p.evaluate(ch=>EnglishBooks.b1.chapters[ch-1].ask.length,ch);
      for(let i=0;i<n;i++){if(ch===2){const k=await p.evaluate(()=>[...document.querySelectorAll("[data-a=livroresp]")].findIndex(b=>b.dataset.i==="0")+1);await p.keyboard.press(String(k));await p.keyboard.press("Enter");}else await right(p);assert.match(await foot(),CERTA);if(ch===2)await p.keyboard.press("Enter");else await tap("livroprox");}
    }
    assert.match(await p.locator(".en-main").innerText(),/Fim do livro/);await tap("livrolista");assert.equal(await p.locator(".en-path .en-done").count(),8);
    assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.match(await p.locator('[data-a=livro][data-i="0"]').innerText(),/Você leu o livro todo/);
    ok("livro inteiro, palavra por palavra");
    /* 7. quem está antes do Começo 8 é avisado; dado estragado não trava */
    await c.close();
    for(const book of ["x",{b1:{c:99,p:-4,done:[],q:{c:0}}},{b1:null},[]]){const t=await open({width:360,height:740},{unit:"c2",book});assert.match(await t.p.locator('[data-a=livro][data-i="0"]').innerText(),/Depois da unidade 8/);await t.tap("livro");await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();await t.c.close();}
    ok("aviso de nível e dado estragado");
    /* sem internet: o app guardado abre o livro, lê e pergunta */
    {const t=await open({width:390,height:844},{},{},{serviceWorkers:"allow"});
      await t.p.evaluate(()=>navigator.serviceWorker.register("../sw.js").then(r=>new Promise(ok=>{const w=r.active||r.waiting||r.installing;if(w.state==="activated")ok();else w.addEventListener("statechange",()=>w.state==="activated"&&ok());})));
      await t.p.reload();await t.p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});await t.c.setOffline(true);await t.p.reload();await t.p.locator(".en-hero").waitFor();await t.p.locator("[data-a=learn][data-m=explore]").click();
      await t.tap("livro");await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();assert.equal(await t.p.locator(".en-page>.en-card svg").count(),1);await t.tap("livroperg");await right(t.p);assert.match(await t.foot(),CERTA);await t.c.close();}
    ok("sem internet");
    /* os outros livros: cada um com o seu lugar guardado, do começo ao fim, sem mexer no primeiro */
    for(const [id,idx,title,N,last,after,num] of [["b2",1,"Who Took the Egg\\?",10,"12","c3",24],["b3",2,"The Empty Seat",12,"22","12",34]]){const pick=`[data-i="${idx}"]`,t=await open({width:390,height:844},{unit:last,book:{b1:{c:4,p:2,seen:1,done:{0:{ok:3}}}}}),two=t.p.locator("[data-a=livro]"+pick);
      assert.match(await two.innerText(),new RegExp(title+"[\\s\\S]*"+N+" capítulos"));await t.tap("livro",pick);assert.equal(await t.p.locator(".en-path [data-a=livrocap]").count(),N);
      for(let ch=1;ch<=N;ch++){
        await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();assert.match(await t.p.locator(".en-main").innerText(),new RegExp("Capítulo "+ch+" de "+N));assert.equal(await t.p.locator(".en-page>.en-card svg").count(),1);
        const bad=await t.p.evaluate(()=>{const n=document.querySelectorAll(".en-w").length,bad=[];for(let i=0;i<n;i++){const e=document.querySelectorAll(".en-w")[i],w=e.textContent;e.click();const g=document.querySelector(".en-gloss");if(!g||g.textContent.trim().length<=w.length+1)bad.push(w);}return bad;});assert.deepEqual(bad,[],id+", capítulo "+ch);
        await t.tap("livroperg");const n=await t.p.evaluate(([id,ch])=>EnglishBooks[id].chapters[ch-1].ask.length,[id,ch]);
        for(let i=0;i<n;i++){await right(t.p);assert.match(await t.foot(),CERTA);await t.tap("livroprox");}
      }
      assert.match(await t.p.locator(".en-main").innerText(),/Fim do livro/);await t.tap("livrolista");assert.equal(await t.p.evaluate(()=>lanceNativeBack()),true);
      assert.match(await two.innerText(),/Você leu o livro todo/);assert.match(await t.p.locator('[data-a=livro][data-i="0"]').innerText(),/capítulo 5 de 8/,"o primeiro livro continua onde estava");
      const d=await t.D();assert.equal(d.book.b1.c,4);assert.equal(Object.keys(d.book[id].done).length,N);await t.c.close();
      const u=await open({width:360,height:740},{unit:after});assert.match(await u.p.locator("[data-a=livro]"+pick).innerText(),new RegExp(N+" capítulos\\s+Depois da unidade "+num));await u.c.close();}
    ok("segundo e terceiro livros inteiros, e o primeiro no lugar");
    /* 8. telas: nada cortado, nada para fora, contraste e nomes */
    const sizes=[["em-pe",390,844],["estreito",320,640],["deitado",844,390],["tablet",820,1180],["tablet-deitado",1280,800]],looks=[["claro",{appearance:"light"}],["escuro",{appearance:"dark"}],["grande",{appearance:"light",textSize:"extra"}]];
    for(const [name,width,height] of sizes)for(const [look,prefs] of looks){
      const t=await open({width,height},{book:{b1:{c:4,p:0,seen:1,done:{0:{ok:3},1:{ok:2}}}}},prefs),shot=async s=>{
        await t.p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
        const bad=await t.p.evaluate(()=>{const o=[],m=document.querySelector(".en-main");if(document.documentElement.scrollWidth>innerWidth+1||m.scrollWidth>m.clientWidth+1)o.push("mais larga que a tela");
          for(const e of document.querySelectorAll("button,h1,h2,.en-w")){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>innerWidth+1||r.left<-1)o.push("fora: "+e.textContent.slice(0,20));if(e.matches("button")&&(r.height<43.5||r.width<43.5))o.push("pequeno: "+(e.dataset.a||"")+" "+r.width+"x"+r.height);if(e.matches("button")&&e.scrollWidth>e.clientWidth+2)o.push("cortado: "+e.textContent.slice(0,20));}
          const f=document.querySelector(".en-foot");if(f&&f.getBoundingClientRect().bottom>innerHeight+1)o.push("rodapé fora");if(m.clientHeight<90)o.push("sobra pouco para ler: "+m.clientHeight);return [...new Set(o)];});
        assert.deepEqual(bad,[],[name,look,s].join(" "));
        if(axe){await t.p.addScriptTag({path:axe});const v=await t.p.evaluate(()=>axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]}).then(r=>r.violations.map(v=>v.id+": "+v.nodes[0].html.slice(0,120))));assert.deepEqual(v,[],[name,look,s].join(" "));}
        if(photos){fs.mkdirSync(photos,{recursive:true});await t.p.screenshot({path:path.join(photos,[name,look,s].join("-")+".png")});}
      };
      await t.p.locator('[data-a=livro][data-i="0"]').scrollIntoViewIfNeeded();await shot("1-convite");await t.tap("livro");await shot("2-capa");
      await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();await shot("3-ler");
      await t.p.locator(".en-w",{hasText:/^restaurant$/}).first().click();await shot("4-palavra");await t.tap("livrofecha");await t.tap("livroperg");await shot("5-pergunta");await choose(t.p,'[data-a=livroresp][data-i="1"]');await shot("6-resposta");
      await t.tap("livroprox");for(let i=1;i<4;i++){await right(t.p);await t.tap("livroprox");}await shot("7-fim");
      await t.tap("livrolista");await t.p.evaluate(()=>lanceNativeBack());await t.tap("livro",'[data-i="1"]');await shot("8-capa-2");await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();await shot("9-ler-2");for(let i=0;i<4&&!await t.p.locator('[data-a=livro][data-i="2"]').count();i++){await t.p.evaluate(()=>lanceNativeBack());await t.p.waitForTimeout(150);}await t.tap("livro",'[data-i="2"]');await shot("10-capa-3");await t.p.locator(".en-foot [data-a=livrocap]").click();await t.p.locator(".en-story").waitFor();await shot("11-ler-3");await t.c.close();
    }
    ok(sizes.length*looks.length+" combinações de tela, cor e letra, com 11 telas cada");
    assert.deepEqual(errors,[]);console.log("Livro: aprovado.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
