// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Estudar com séries e músicas de verdade: os cartões do Explorar, a aula, a obra inteira, os cartões guardados, a busca fora do app, voltar, dado estragado, sem internet e telas.
require("./silencio.cjs");
const {CERTA,said,choose}=require("./english-ui.cjs"),{inCourse}=require("./english-page.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t),axe=process.env.LANCE_AXE_SOURCE,photos=process.env.LANCE_PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  async function open(viewport,seed={},prefs={},{place="android",...more}={}){
    const c=await browser.newContext({viewport,hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce",...more});
    await c.addInitScript(([seed,prefs,place])=>{
      window.asked=[];
      if(window.top===window){
        if(place==="android")window.LanceFiles={openSearch:(p,t)=>{asked.push([p,t]);return !window.noApp;}};
        if(place==="desktop")window.LanceDesktopSearch={open:async(p,t)=>{asked.push([p,t]);return true;}};
        if(place==="site")window.open=(...a)=>{asked.push(a);return null;};
      }
      if(!localStorage.getItem("t")){localStorage.setItem("t","1");localStorage.setItem("lcEnglish",JSON.stringify({v:2,began:true,unit:"12",...seed}));localStorage.setItem("lcPrefs",JSON.stringify(prefs));localStorage.setItem("lcCourse","english");}
    },[seed,prefs,place]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(EN);await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();
    const tap=(a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),main=()=>p.locator(".en-main").innerText(),h1=t=>p.locator(".en-main h1",{hasText:t}).first().waitFor();
    return {c,p,tap,main,h1,D:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("lcEnglish"))),asked:()=>p.app.evaluate(()=>window.asked),back:()=>p.evaluate(()=>lanceNativeBack()),
      work:async(t,id,title)=>{await tap("estudo",`[data-t=${t}]`);await tap("estudoobra",`[data-u=${id}]`);await h1(title);}};
  }
  const right=p=>choose(p,'[data-a=estudoresp][data-i="0"]');
  async function answer(a,n){for(let i=0;i<n;i++){await a.h1(/./);await right(a.p);assert.match(await said(a.p),CERTA);await a.tap("estudoprox");}}
  try{
    /* 1. a aula do método e a lista por nível */
    const t=await open({width:390,height:844}),{p,tap,D,main,h1,back}=t,started=await D();
    assert.equal(await p.evaluate(()=>typeof EnglishStudyData),"undefined","o material só carrega quando abre");
    await tap("estudo","[data-t=serie]");await h1("Estudar com séries");await tap("estudometodo");await p.locator(".estudo-passos").waitFor();assert(await p.locator(".estudo-passos li").count()>=4);assert.match(await main(),/Faça agora/);
    assert.equal(await back(),true);await h1("Estudar com séries");assert.match(await main(),/não tem ligação com os artistas/);ok("aula do método");
    /* 2. a série: idade, sotaque, palavras, cartões */
    await tap("estudoobra","[data-u=friends]");await h1("Friends");assert.match(await main(),/A partir de 14 anos[\s\S]*Sotaque[\s\S]*Bons episódios/);assert.equal(await p.locator("[data-a=estudoepi]").count(),3);
    await tap("estudopasso",'[data-p="antes"]');await h1("Palavras para acompanhar");const n=await p.locator(".estudo-palavras li").count();assert(n>=8);assert.deepEqual((await D()).cards||{},started.cards||{},"nada vira cartão sozinho");
    const left=await p.locator("[data-a=estudoguarda][data-i]").count();await tap("estudoguarda","[data-i]");assert.equal(await p.locator("[data-a=estudoguarda][data-i]").count(),left-1);await tap("estudoguarda",":not([data-i])");await p.locator(".en-have").waitFor();
    let d=await D();assert.equal(Object.keys(d.cards).length,left);for(const x of Object.values(d.extra)){assert(x.s[0].includes(x.form),x.en);assert.doesNotMatch(x.pt,/\*/);}ok("palavras viram cartão só pelo botão");
    /* o celular fecha o app enquanto a pessoa assiste: ao voltar, um toque leva ao mesmo lugar; quem saiu porque quis abre no percurso */
    await tap("estudopasso",'[data-p="durante"]');await h1("Enquanto assiste");await p.reload();await tap("estudovolta");await h1("Enquanto assiste");
    assert.equal(await back(),true);await h1("Friends");assert.equal(await p.locator("#enNext").innerText(),"Continuar");await p.reload();await p.locator("[data-a=learn][data-m=path][aria-pressed=true]").waitFor();
    await tap("learn","[data-m=explore]");await tap("estudovolta");await h1("Enquanto assiste");await back();await tap("estudopasso",'[data-p="antes"]');ok("volta de onde parou");
    /* 3. durante, a busca fora do app, perguntas certas e uma errada, ponto e fim */
    await tap("estudopasso",'[data-p="durante"]');await h1("Enquanto assiste");assert.equal(await p.locator("[data-m=spotify]").count(),0);await tap("estudofora","[data-m=youtube]");await p.app.waitForFunction(()=>asked.length===1);const [[place,text]]=await t.asked();assert.equal(place,"youtube");assert.match(text,/Friends/);
    await p.app.evaluate(()=>{window.noApp=1;});await tap("estudofora","[data-m=youtube]");await p.locator("[role=status]",{hasText:"Não deu para abrir"}).waitFor();
    await tap("estudopasso",'[data-p="perg"]');await h1(/./);const asks=await p.evaluate(()=>EnglishStudyData.friends.partes[0].perguntas.length);
    await choose(p,'[data-a=estudoresp][data-i="1"]');assert.match(await said(p),/Quase lá![\s\S]*Você escolheu[\s\S]*O certo/);await tap("estudoprox");await answer(t,asks-1);
    assert.deepEqual((await D()).estudo.friends,{seen:1,done:{0:{ok:asks-1}}});assert((await D()).M.pts,"o tutor continua lá");
    await p.locator(".estudo-exemplos").waitFor();await tap("estudopasso",'[data-p="fim"]');await h1("Muito bem!");assert.match(await main(),new RegExp(`${asks-1} de ${asks}`));ok("busca, perguntas, ponto e fim");
    /* 4. os três episódios, do começo ao fim, e a volta pelo botão do celular */
    for(let e=1;e<=3;e++){await tap("estudoepi",`[data-i="${e}"]`);await p.locator(".en-main",{hasText:"temporada"}).waitFor();await tap("estudopasso",'[data-p="perg"]');await answer(t,await p.evaluate(e=>EnglishStudyData.friends.partes[e].perguntas.length,e));await h1("Muito bem!");}
    assert.equal(Object.keys((await D()).estudo.friends.done).length,4);
    for(let i=0;i<6&&!await p.locator("[data-a=estudo]").count();i++)assert.equal(await back(),true);assert(await p.locator("[data-a=estudo]").count(),"voltar chega ao Explorar");
    await tap("estudo","[data-t=serie]");assert.equal(await p.locator(".estudo-home .en-path .en-done").count(),1);await t.c.close();ok("série inteira e botão voltar");
    /* 5. todas as obras abrem, com desenho e todas as partes */
    {const a=await open({width:390,height:844},{},{},{place:"site"}),all=await a.p.evaluate(()=>EnglishStudyIndex);
      for(const x of all){await a.work(x.tipo,x.id,x.titulo);assert(await a.p.locator(".en-main svg.art *").count()>5,x.id+": desenho");assert.equal(await a.p.locator("[data-a=estudoepi]").count(),x.n-1);
        for(const s of ["antes","durante","perg","ponto"]){await a.p.evaluate(s=>{document.querySelector(`[data-a=estudopasso][data-p=${s}]`).click();},s);await a.h1(/./);if(s==="durante"&&x.tipo==="musica")assert.equal(await a.p.locator("[data-a=estudofora]").count(),2);assert.equal(await a.back(),true);await a.h1(x.titulo);}
        await a.back();await a.back();}
      await a.work("musica",all.find(x=>x.tipo==="musica").id,/./);await a.tap("estudopasso",'[data-p="durante"]');await a.tap("estudofora","[data-m=spotify]");await a.p.app.waitForFunction(()=>asked.length);
      const [[url,target,how]]=await a.asked();assert.match(url,/^https:\/\/open\.spotify\.com\/search\/[^/?#]+$/);assert.deepEqual([target,how],["_blank","noopener,noreferrer"]);await a.c.close();ok(all.length+" obras abrem inteiras, e o site abre a busca em outra aba");}
    {const a=await open({width:390,height:844},{},{},{place:"desktop"});await a.work("serie","friends","Friends");await a.tap("estudopasso",'[data-p="durante"]');await a.tap("estudofora");await a.p.app.waitForFunction(()=>asked.length);assert.equal((await a.asked())[0][0],"youtube");
      assert.deepEqual(await a.p.app.evaluate(async()=>[await outsideSearch("https://example.org/","a"),await outsideSearch("youtube",""),await outsideSearch("youtube","a".repeat(81)),await outsideSearch("toString","a"),asked.length]),[false,false,false,false,1]);await a.c.close();ok("computador, e nenhum outro endereço");}
    /* 6. dado estragado e sem internet */
    for(const estudo of ["x",[],{friends:null},{friends:{done:[]}},{friends:{done:{0:null,7:"a"}}},{nada:{done:{0:{ok:1}}}}]){const a=await open({width:360,height:740},{estudo});await a.work("serie","friends","Friends");await a.tap("estudopasso",'[data-p="antes"]');await a.h1("Palavras");await a.c.close();}
    {const a=await open({width:390,height:844},{},{},{serviceWorkers:"allow"});
      await a.p.evaluate(()=>navigator.serviceWorker.register("../sw.js").then(r=>new Promise(ok=>{const w=r.active||r.waiting||r.installing;if(w.state==="activated")ok();else w.addEventListener("statechange",()=>w.state==="activated"&&ok());})));
      await a.p.reload();await a.p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});await a.c.setOffline(true);await a.p.reload();await a.p.locator(".en-hero").waitFor();await a.p.locator("[data-a=learn][data-m=explore]").click();await a.work("serie","friends","Friends");await a.tap("estudopasso",'[data-p="antes"]');await a.h1("Palavras");await a.c.close();}
    ok("dado estragado e sem internet");
    /* 7. telas */
    const sizes=[["em-pe",390,844],["estreito",320,640],["deitado",844,390],["tablet",820,1180],["tablet-deitado",1280,800]],looks=[["claro",{appearance:"light"}],["escuro",{appearance:"dark"}],["grande",{appearance:"light",textSize:"extra"}]];
    for(const [name,width,height] of sizes)for(const [look,prefs] of looks){
      const a=await open({width,height},{},prefs),shot=async s=>{
        await a.p.evaluate(()=>Promise.all(document.getAnimations().map(x=>x.finished.catch(()=>{}))));
        const bad=await a.p.evaluate(()=>{const o=[],m=document.querySelector(".en-main");if(document.documentElement.scrollWidth>innerWidth+1||m.scrollWidth>m.clientWidth+1)o.push("mais larga que a tela");
          for(const e of document.querySelectorAll("button,h1,h2,p,dd")){const r=e.getBoundingClientRect();if(!r.width||e.closest(".en-sr"))continue;if(r.right>innerWidth+1||r.left<-1)o.push("fora: "+e.textContent.slice(0,20));if(e.matches("button")&&(r.height<43.5||r.width<43.5))o.push("pequeno: "+(e.dataset.a||""));if(e.matches("button")&&e.scrollWidth>e.clientWidth+2)o.push("cortado: "+e.textContent.slice(0,20));}
          const f=document.querySelector(".en-foot");if(f&&f.getBoundingClientRect().bottom>innerHeight+1)o.push("rodapé fora");if(m.clientHeight<90)o.push("sobra pouco para ler: "+m.clientHeight);return [...new Set(o)];});
        assert.deepEqual(bad,[],[name,look,s].join(" "));
        if(axe){await a.p.addScriptTag({path:axe});const v=await a.p.evaluate(()=>axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]}).then(r=>r.violations.map(v=>v.id+": "+v.nodes[0].html.slice(0,120))));assert.deepEqual(v,[],[name,look,s].join(" "));}
        if(photos){fs.mkdirSync(photos,{recursive:true});await a.p.screenshot({path:path.join(photos,[name,look,s].join("-")+".png")});}
      };
      await a.p.locator("[data-a=estudo]").first().scrollIntoViewIfNeeded();await shot("1-convite");await a.tap("estudo","[data-t=musica]");await a.h1("Estudar com");await shot("2-lista");assert(await a.p.locator(".estudo-home .en-path .en-step").evaluateAll(l=>l.every(x=>{const [n,q]=["b",".en-sm"].map(k=>x.querySelector(k)),r=n.getBoundingClientRect();return r.width>x.getBoundingClientRect().width*.45&&(!q.textContent||Math.abs(q.getBoundingClientRect().left-r.left)<1);})),name+": o artista fica embaixo do nome, sem espremer");
      assert(await a.p.locator(".estudo-home").evaluate(o=>{const L=o.querySelector("h1").getBoundingClientRect().left;return [...o.querySelectorAll("h2,.en-head p,.en-step>.en-ring")].every(x=>Math.abs(x.getBoundingClientRect().left-L)<1.5&&!["center","right"].includes(getComputedStyle(x.matches("h2,p")?x:o).textAlign));}),name+": a lista começa toda na mesma margem, à esquerda");await a.tap("estudometodo");await a.p.locator(".estudo-passos").waitFor();await shot("3-metodo");await a.back();await a.back();
      await a.work("serie","friends","Friends");await shot("4-obra");await a.tap("estudopasso",'[data-p="antes"]');await a.h1("Palavras");await a.tap("estudoguarda","[data-i]");await shot("5-antes");assert(await a.p.locator(".estudo-palavras li").evaluateAll(l=>l.every(li=>{const k=[...li.children].map(x=>x.getBoundingClientRect());return k[0].top-li.getBoundingClientRect().top<16&&k.slice(1).every((r,i)=>r.top-k[i].bottom<=5);})),name+": o texto do cartão fica junto, no alto");await a.tap("estudopasso",'[data-p="durante"]');await a.h1("Enquanto");await shot("6-durante");
      await a.tap("estudopasso",'[data-p="perg"]');await a.h1(/./);await shot("7-pergunta");await choose(a.p,'[data-a=estudoresp][data-i="2"]');await shot("8-errou");await a.back();await a.h1("Friends");await a.p.locator('[data-p="ponto"]').click();await a.p.locator(".estudo-exemplos").waitFor();await shot("9-ponto");
      await a.tap("estudopasso",'[data-p="fim"]');await a.h1("Faltam as perguntas");await shot("10-fim");await a.c.close();
    }
    ok(sizes.length*looks.length+" combinações de tela, cor e letra, com 10 telas cada");
    assert.deepEqual(errors,[]);console.log("Séries e músicas de verdade: aprovadas.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
