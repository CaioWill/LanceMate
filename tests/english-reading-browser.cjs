// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Ler: história, significado de cada palavra ao toque, palavra mandada para os cartões, quatro perguntas, voltar à história e teclado.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const {CERTA,said,choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
  await c.addInitScript(()=>{const real=Date.now;Date.now=()=>real()+Number(localStorage.getItem("t_shift")||0);const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}if(!localStorage.getItem("lcCourse"))localStorage.setItem("lcCourse",'"english"');});
  const p=inCourse(await c.newPage());p.setDefaultTimeout(10000);p.on("pageerror",e=>errors.push(e.message));
  const D=()=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")||"null")),tap=(a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),foot=()=>said(p);
  const word=t=>p.locator(".en-w",{hasText:new RegExp("^"+t+"$")}).first().click();
  try{
    await p.goto(EN);await p.locator(".en-starts").waitFor();await p.evaluate(()=>sessionStorage.setItem("seed",JSON.stringify({v:2,unit:"1"})));await p.reload();await p.locator(".en-hero").waitFor();
    assert.equal(await p.evaluate(()=>typeof EnglishGloss),"undefined","o dicionário só carrega quando uma história abre");
    await tap("ler");await p.locator(".en-story").waitFor();
    /* 1. toda palavra de toda história mostra significado, a frase traduzida e a fala não quebra */
    const units=await p.evaluate(()=>EnglishIndex.map(u=>u.id));
    await word("carpet");assert.match(await foot(),/carpet\s+carpete/i);assert.match(await foot(),/Nina limpou o carpete/);
    await word("complain");assert.match(await foot(),/reclamar/);
    await word("Nina");assert.equal(await p.locator("[data-a=keep]").count(),0,"nome de pessoa não vira cartão");
    await word("the");assert.equal(await p.locator("[data-a=keep]").count(),0,"artigo não vira cartão");
    ok("tocar na palavra mostra o significado e a frase");
    /* 2. mandar para os cartões: palavra do curso e palavra só da história */
    await word("complain");await tap("keep");assert.match(await foot(),/Já está nos seus cartões/);
    await word("Inside");await tap("keep");let d=await D();assert.equal(d.cards.complain.lv,1);assert.equal(d.cards["x:inside"].lv,1);assert.equal(d.extra["x:inside"].pt,"dentro");
    await tap("unword");assert.equal(await p.locator(".en-w.on").count(),0);
    ok("mandar para os cartões");
    /* 3. teclado: uma parada só; as setas andam; Enter abre */
    await p.locator(".en-w").first().focus();await p.keyboard.press("ArrowRight");await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");
    assert.equal(await p.locator(".en-w.on").innerText(),await p.locator(".en-w").nth(2).innerText());assert.equal(await p.locator('.en-w[tabindex="0"]').count(),1);
    ok("teclado");
    /* 4. perguntas: errar mostra a prova e entra no tutor; dá para voltar à história e a pergunta continua */
    await tap("next");let q=await p.evaluate(()=>EnglishPoints.units.find(u=>u.id==="1").T.ask.map(a=>({q:a.q,p:a.p})));
    assert.equal(await p.locator(".en-pt").innerText(),q[0].q);await tap("reread");await p.locator(".en-story").waitFor();await word("plumber");assert.match(await foot(),/encanador/);
    assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.equal(await p.locator(".en-pt").innerText(),q[0].q,"voltar da história cai na pergunta");
    await choose(p,'[data-a=ask][data-i="1"]');assert.match(await foot(),/Quase lá![\s\S]*O texto diz/);d=await D();const of=await p.evaluate(()=>Object.fromEntries(Object.entries(EnglishSkills.K).map(([k,v])=>[k,v.p]))),errs=pt=>Object.entries(d.M.pts).filter(([k])=>(of[k]||k)===pt).reduce((a,[,o])=>a+o.err,0);assert.equal(errs(q[0].p),1);await tap("next");
    for(let i=1;i<3;i++){await choose(p,'[data-a=ask][data-i="0"]');assert.match(await foot(),CERTA);await tap("next");}
    /* 5. a pergunta escrita usa o mesmo corretor */
    await p.fill("#ans","It were behind the pipe");await tap("check");assert.match(await foot(),/Quase lá!/);await tap("retry");await p.fill("#ans","It was behind the pipe");await tap("check");assert.match(await foot(),/A correção foi sua/);
    d=await D();assert(errs("be")>=1);assert.equal(d.M.done["1.Q1"].ok,false);
    for(let i=0;i<6&&!(await p.locator("[data-a=finish]").count());i++){if(await p.locator("#ans").count()){const m=await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id;return EnglishPoints.units.flatMap(EnglishPoints.sentences).concat(EnglishPoints.R).find(s=>s.id===id).model;});await p.fill("#ans",m);await tap("check");}await tap("next");}
    await tap("finish");assert.match(await p.locator("[data-a=ler]").innerText(),/Ler\s+pronto/);assert.match(await p.locator("[data-a=ler]").getAttribute("class"),/en-done/);
    ok("quatro perguntas, uma escrita");
    /* 6. o cartão da palavra da história: reconhecer, lembrar na hora, usar na frase no outro dia, sem desenho e com a frase */
    d=await D();d.cards={"x:inside":d.cards["x:inside"]};await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));await p.reload();await p.locator(".en-hero").waitFor();
    await tap("tab","[data-t=cartoes]");await tap("filter","[data-m=todas]");assert.match(await p.locator(".en-group",{hasText:"Das histórias"}).innerText(),/1 cartão/);await p.locator('.en-grouphead[data-u="x"]').click();await tap("open",'[data-w="x:inside"]');assert.match(await p.locator(".en-main").innerText(),/dentro/);await tap("close");
    await tap("cards");assert.equal((await D()).ses.items[0].id,"x:inside");await choose(p,'[data-a=opt][data-w="x:inside"]');assert.match(await foot(),CERTA);
    ok("cartão de palavra da história");
    /* 7. dicionário completo: cada palavra de cada história responde ao toque */
    let n=0;for(const u of units){
      await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify({v:2,unit:u}));await p.reload();await p.locator(".en-path").waitFor();await tap("ler");await p.locator(".en-story").waitFor();
      const bad=await p.evaluate(()=>{const l=document.querySelectorAll(".en-w").length,bad=[];for(let i=0;i<l;i++){const e=document.querySelectorAll(".en-w")[i],w=e.textContent;e.click();const g=document.querySelector(".en-gloss");if(!g||g.textContent.trim().length<=g.querySelector("b").textContent.length+1)bad.push(w);}return {l,bad};});
      assert.deepEqual(bad.bad,[],"unidade "+u);n+=bad.l;
    }
    ok(n+" palavras com significado em "+units.length+" histórias");
    assert.deepEqual(errors,[]);console.log("Ler: aprovado.");
    /* voltar à lição antes de as palavras dela chegarem: o app espera por elas, e o cartão vem inteiro */
    const w=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:"block"}),late=[];let slow=false;
    await w.addInitScript(()=>{localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}});
    await w.route("**/english-lesson-9.js",async route=>{if(slow)await new Promise(done=>setTimeout(done,1500));await route.continue();});
    const lap=inCourse(await w.newPage());lap.setDefaultTimeout(10000);lap.on("pageerror",e=>late.push(e.message));await lap.goto(EN);
    const far=await lap.evaluate(()=>EnglishIndex.find(u=>u.id==="9").words[0]);slow=true;
    await lap.evaluate(id=>sessionStorage.setItem("seed",JSON.stringify({v:2,unit:"1",began:true,cards:{[id]:{lv:1,due:0,n:1,err:0}},ses:{title:"Cartões",items:[{k:"card",id}],at:Date.now(),i:0,hit:{},add:0,res:[],st:"ask",try:0}})),far);
    await lap.reload();await lap.waitForFunction(()=>EnglishPoints.units.some(u=>u.id==="1"));await lap.evaluate(()=>EnglishCourse.day());
    assert.equal(await lap.evaluate(()=>EnglishPoints.units.some(u=>u.id==="9")),false,"a prova precisa tocar antes de as palavras chegarem");
    await lap.locator(".en-hero [data-a=focus]").click();await lap.locator("[data-a=opt]").first().waitFor();assert.deepEqual(late,[]);await w.close();
    ok("voltar à lição antes de as palavras chegarem espera por elas");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
