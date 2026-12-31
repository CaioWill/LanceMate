// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Ouvir: velocidade normal e devagar, ditado com as palavras que faltaram, escolher o que foi dito, erro no tutor e aparelho sem voz.
require("./silencio.cjs");
const {inCourse,courseSettings}=require("./english-page.cjs");
const {CERTA,said:foot,choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(voz,data)=>{
    const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
    await c.addInitScript(({voz,data})=>{
      const real=Date.now;Date.now=()=>real()+Number(localStorage.getItem("t_shift")||0);
      if(!localStorage.getItem("t_seed")){localStorage.setItem("t_seed","1");localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcEnglish",JSON.stringify(data||{v:2}));}
      if(voz||sessionStorage.getItem("voz")){window.falas=[];window.LanceVoice={disponivel:()=>true,falar:(t,v)=>window.falas.push([t,v]),pausado:(t,v,ms)=>window.falas.push([t,v,ms]),parar(){}};}
    },{voz,data});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(10000);p.on("pageerror",e=>errors.push(e.message));await p.goto(EN);await p.locator(".en-hero").waitFor();
    await p.evaluate(()=>{
      const d=EnglishStore.data;
      for(const u of EnglishIndex)d.steps[u.id]=6;
      for(const id of EnglishPlan.order)d.cards[id]={lv:3,due:Date.now()+7*864e5,n:3,err:0};
      EnglishStore.save();
    });
    return p;
  };
  const D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")||"null")),tap=(p,a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click();
  const said=p=>p.evaluate(()=>window.falas.splice(0)),item=async p=>{const Z=(await D(p)).ses;return Z.items[Z.i];};
  const info=(p,id)=>p.evaluate(id=>{const u=EnglishPoints.units.find(u=>id.startsWith(u.id+".")),x=[...u.H,...u.L].find(x=>x.id===id);return {...x,falada:x.model?EnglishTutor.natural(x.model):x.o[0]};},id);
  try{
    let p=await open(true);const units=await p.evaluate(()=>EnglishIndex.map(u=>u.id));
    /* 1. a frase fala sozinha uma vez; ouvir e devagar repetem a mesma frase; a tela não entrega o texto */
    await tap(p,"ouvir");await p.waitForFunction(()=>window.falas.length>0);
    let it=await item(p),x=await info(p,it.id);assert.equal(it.k,"hear");
    assert.deepEqual((await said(p)).map(f=>f[0]),[x.falada]);
    await tap(p,"say");await tap(p,"say","[data-v]");const f=await said(p);
    assert.deepEqual(f.map(f=>f[0]),[x.falada,x.falada]);assert(f[0][1]/f[1][1]>=1.9&&f[1][1]>=.3,"devagar dura perto do dobro, e a ponte do Android aceita");
    /* Bem devagar, em Mais: as mesmas palavras, com pausa; "a" e "the" ficam com a palavra seguinte */
    const slow=async n=>{await tap(p,"exit");const app=await courseSettings(p);await app.locator("#englishSlow").selectOption(String(n));assert.equal(await app.locator("#englishSlow").inputValue(),String(n));await tap(p,"tab","[data-t=tutor]");await tap(p,"focus");await said(p);};
    await slow(2);await tap(p,"say","[data-v]");const [b]=await said(p),parts=b[0].split("\n");assert.equal(parts.join(" "),x.falada);assert(parts.length>1&&b[2]>=200&&b[1]===f[1][1]);assert(!parts.some(w=>/^(an?|the|to|of)$/i.test(w)),b[0]);
    await tap(p,"say");assert.equal((await said(p))[0].length,2,"Ouvir continua no ritmo normal");assert.equal((await D(p)).slow,2);
    await slow(1);await tap(p,"say","[data-v]");assert.equal((await said(p))[0].length,2);assert.equal((await D(p)).slow,undefined);assert.equal((await item(p)).id,it.id);
    /* voz que encurta a velocidade (medida pela ponte do Android): Devagar fala por partes, sem deixar "to" ou "the" no fim de uma */
    await p.evaluate(()=>{window.LanceVoice.encurta=()=>true;});await tap(p,"say","[data-v]");const all=await said(p),c=all.at(-1);const bits=c[0].split("\n");
    assert.equal(bits.join(" "),x.falada);assert.equal(c[1],f[1][1]);if(bits.length>1)assert(c[2]>=150&&c[2]<b[2]);assert(!bits.some(w=>/(^| )(an?|the|to|of)$/i.test(w)),c[0]);await tap(p,"say");assert.equal((await said(p))[0].length,2);
    assert.deepEqual(await p.evaluate(()=>["She walks to work every day.","My brother asked me to close the window.","If it rains, we will stay at home.","The owner lives downstairs.","Yes.","I agree."].map(t=>{const b=document.createElement("button"),host=document.querySelector("[data-a=say][data-v]").parentNode;b.dataset.a="say";b.dataset.v="slow";b.dataset.x=t;host.append(b);window.falas.length=0;b.click();b.remove();return window.falas.splice(0)[0][0].replace(/\n/g,"|");})),["She walks|to work|every day.","My brother asked me|to close|the window.","If it rains,|we will stay|at home.","The owner|lives downstairs.","Yes.","I agree."]);await p.evaluate(()=>{delete window.LanceVoice.encurta;});
    ok("ouvir, devagar e bem devagar");
    /* 2. escolher o que foi dito: errar mostra a certa, o motivo, e entra no tutor */
    assert.equal(await p.locator("[data-a=hear]").count(),3);
    await choose(p,'[data-a=hear][data-i="1"]');assert.match(await foot(p),/Quase lá!/);
    assert.equal((await p.locator("dd.en-right").innerText()).trim(),x.falada);let d=await D(p);
    const bad=Object.entries(d.M.pts).filter(([,o])=>o.err);assert.equal(bad.length,1);assert.equal(await p.evaluate(q=>EnglishSkills.K[q]?.p||q,bad[0][0]),x.p,"a habilidade é do assunto da frase");assert.deepEqual([bad[0][1].err,bad[0][1].ev[0].right],[1,x.falada]);await tap(p,"next");
    ok("escolher o que foi dito");
    /* 3. ditado: na primeira vez, só os espaços; na segunda, a frase; o erro volta no fim */
    it=await item(p);x=await info(p,it.id);assert.equal(it.k,"dit");
    assert(!(await p.locator(".en-main").innerText()).includes(x.falada.slice(0,12)),"a frase não aparece antes");
    const w=x.model.replace(/[.?,]/g,"").split(" "),cut=w.filter((_,i)=>i!==1&&i!==w.length-1).join(" ");
    await p.fill("#ans",cut);await tap(p,"check");assert.match(await foot(p),/Faltaram 2 palavras/);
    assert.equal(await p.locator(".en-blank").count(),2);assert(!(await p.locator("body").innerText()).includes(x.model),"não entrega na primeira");
    await tap(p,"retry");await p.fill("#ans",cut);await tap(p,"check");
    assert.deepEqual((await p.locator(".en-right mark").allInnerTexts()).map(t=>t.replace(/[.?,]/g,"")),[w[1],w[w.length-1]]);
    d=await D(p);assert.deepEqual([d.ses.items.at(-1).k,d.ses.items.at(-1).id],["dit",it.id]);assert.equal(d.M.done[it.id].ok,false);await tap(p,"next");
    ok("ditado marca as palavras que faltaram");
    /* 4. termina a sessão certo, com contração ou por extenso, e o passo fica completo */
    for(let i=0;i<20;i++){
      if(await p.locator("[data-a=finish]").count())break;
      if(await p.locator("[data-a=prepared]").count())await tap(p,"prepared");
      it=await item(p);x=await info(p,it.id);
      if(it.k==="hear")await choose(p,'[data-a=hear][data-i="0"]');
      else{await p.fill("#ans",(i%2?x.model:x.falada).toLowerCase().replace(/[.?,]/g,""));await tap(p,"check");}
      assert.match(await foot(p),CERTA,x.falada);await tap(p,"next");
    }
    await tap(p,"finish");assert.match(await p.locator("[data-a=ouvir]").innerText(),/Ouvir\s+pronto/);
    ok("sessão inteira e passo completo");
    /* 5. no outro dia, a frase do ditado volta na revisão do tutor, para corrigir */
    d=await D(p);const ev=Object.values(d.M.pts).flatMap(o=>o.ev);assert(ev.some(e=>/\.L/.test(e.id)),"o ditado errado está no mapa do tutor");
    await p.evaluate(()=>localStorage.setItem("t_shift",String(1.1*864e5)));await p.reload();await p.locator(".en-hero h2",{hasText:"Revisão de hoje"}).waitFor();await tap(p,"focus");
    assert((await D(p)).ses.items.some(x=>x.k==="fix"&&/\.L/.test(x.id)));await p.context().close();
    ok("o erro volta na revisão");
    /* 6. todas as unidades têm o passo */
    p=await open(true);
    for(const u of units){await tap(p,"units");await p.locator(`dialog [data-a=unit][data-u="${u}"]`).click();await p.waitForFunction(u=>document.querySelector("h1")?.textContent===EnglishIndex.find(x=>x.id===u).title,u);
      await tap(p,"ouvir");const Z=(await D(p)).ses;assert.equal(Z.items.length,10);assert(Z.items.every(x=>x.id.startsWith(u+".")));await tap(p,"exit");}
    await p.context().close();ok(units.length+" unidades com Ouvir");
    /* 7. sem voz: explica, não trava, não conta erro; quando a voz chega, o passo volta */
    p=await open(false,{v:2,steps:{1:6}});await tap(p,"ouvir");
    assert.match(await p.locator(".en-main").innerText(),/ainda não tem voz em inglês/);assert.equal(await p.locator("#ans,[data-a=say],[data-a=hear]").count(),0);
    await tap(p,"mute");d=await D(p);assert.equal(d.ses,null);assert.deepEqual(d.M.pts,{});assert.deepEqual(d.M.done,{});
    assert.match(await p.locator("[data-a=ouvir]").innerText(),/Precisa de voz/i);assert(!/en-now/.test(await p.locator("[data-a=ouvir]").getAttribute("class")));
    await p.evaluate(()=>sessionStorage.setItem("voz","1"));await p.reload();await p.locator(".en-hero").waitFor();await tap(p,"ouvir");assert.equal((await item(p)).k,"hear");
    /* a sessão já começada num aparelho com voz também não trava em outro sem voz */
    await p.evaluate(()=>sessionStorage.removeItem("voz"));await p.reload();await tap(p,"focus");assert.match(await p.locator(".en-main").innerText(),/precisa de voz/);await tap(p,"mute");await p.locator(".en-path").waitFor();
    await p.context().close();ok("sem voz");
    /* 8. sem fone agora: por uma hora o próximo passo é outro, nada conta como erro, e depois Ouvir volta de onde estava */
    p=await open(true,{v:2,steps:{1:6}});
    await p.evaluate(()=>{const u=EnglishPoints.units.find(u=>u.id==="1"),d=EnglishStore.data,at=Date.now();d.began=true;for(const x of [...u.S.filter(s=>/[ABC]/.test(s.serie)),u.H[0]])d.M.done[x.id]={ok:true,ts:at,times:1};
      for(const w of EnglishIndex.find(x=>x.id==="1").words)d.cards[w]={lv:3,due:at+9e8,n:3,err:0,last:at};EnglishStore.save();});
    await p.reload();const hero=async()=>{await p.locator(".en-hero").waitFor();return p.locator(".en-hero h2,.en-hero h1").first().innerText();};
    assert.equal(await hero(),"Ouvir");await tap(p,"focus");await tap(p,"semsom");assert.match(await p.locator(".en-toast").innerText(),/Por uma hora/);assert.notEqual(await hero(),"Ouvir");
    d=await D(p);assert.equal(d.ses,null);assert.deepEqual(d.M.pts||{},{});await p.reload();assert.notEqual(await hero(),"Ouvir","vale também depois de fechar o app");
    await p.evaluate(()=>localStorage.setItem("t_shift",String(61*6e4)));await p.reload();assert.equal(await hero(),"Ouvir");
    await tap(p,"focus");while((await item(p)).k!=="dit"){await tap(p,"hear",'[data-i="0"]');await tap(p,"check");await tap(p,"next");}
    assert.equal(await p.locator("[data-a=semsom]").count(),1);await p.context().close();ok("não posso ouvir agora");
    assert.deepEqual(errors,[]);console.log("Ouvir: aprovado.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
