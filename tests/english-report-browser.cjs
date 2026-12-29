// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O botão "!" do inglês: está em toda tela, no mesmo canto; não apaga o que foi escrito; a resposta só vai com permissão; guarda, copia, compartilha, apaga e entra na cópia de segurança.
require("./silencio.cjs");
const {inCourse,courseSettings}=require("./english-page.cjs");
const {choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",ok=t=>console.log("ok "+t);
const {STATES,studied,X}=require("./english-states.cjs");
const VERSION=fs.readFileSync(path.join(__dirname,"../android/AndroidManifest.xml"),"utf8").match(/versionName="([^"]+)"/)[1];
(async()=>{
  assert.equal(fs.readFileSync(path.join(__dirname,"../app/core/content-report.js"),"utf8").match(/CR_VERSION="([^"]+)"/)[1],VERSION,"a versão do relato é a do app");
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[],outside=[];
  const open=async(o={})=>{
    const c=await browser.newContext({viewport:{width:384,height:832},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce",permissions:["clipboard-read","clipboard-write"],...o.ctx});
    await c.addInitScript(o=>{if(!localStorage.lcCourse)localStorage.setItem("lcCourse",'"english"');if(o.prefs)localStorage.setItem("lcPrefs",JSON.stringify(o.prefs));const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}
      if(o.voz)window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};
      if(o.app){window.enviados=[];window.LanceFiles={shareReports:t=>{window.enviados.push(t);return true;},deviceState:()=>'{"version":"9.8.7"}'};}},{voz:o.voz,app:o.app,prefs:o.prefs});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith(base)&&!/^(data|blob):/.test(r.url()))outside.push(r.url());});
    await p.goto(EN);return p;
  };
  const D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish"))),tap=(p,a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),
    // a janela é a do app, igual nos dois cursos
    W=p=>p.app.locator(".content-report-dialog"),R=p=>p.evaluate(()=>JSON.parse(localStorage.lcContentReports||"[]")),
    pick=(p,k)=>W(p).locator({guardar:".social-primary",fechar:"[data-social-close]"}[k]||`[data-kind=${k}]`).click();
  const seed=async(p,d)=>{await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));await p.reload();await p.locator(".en-nav,.en-starts").first().waitFor();};
  const ses=(items,extra={})=>({v:2,began:true,unit:"1",steps:{1:6},mode:"escrever",...extra,ses:{title:"t",items,i:0,hit:{},add:0,res:[],st:"ask",try:0}});
  try{
    /* 1. em toda tela cheia: um botão só, no mesmo canto direito, com o X no esquerdo, e o relato diz de onde veio */
    let p=await open({voz:true});const parts={},kindsSeen=new Set();
    const LIVRO=[["livro-capa",["livro"]],["livro-capitulo",["livro","livrocap"]],["livro-pergunta",["livro","livrocap","livroperg"]]].map(([n,l])=>[n,()=>{},async p=>{await tap(p,"learn","[data-m=explore]");for(const a of l){await tap(p,a);await p.waitForTimeout(60);}},1]);
    for(const [n,data,act,fresh] of [...STATES,...LIVRO]){
      const d=fresh?X.blank():studied();d.began=true;data?.(d);await seed(p,d);await act?.(p);if(!/^(aprender|cartoes|tutor|unidades|primeira-vez|encurtar|aula-hoje|volta-depois)/.test(n))await p.locator("body.en-focus").waitFor().catch(async()=>{throw Error(n+" não abriu: "+(await p.locator("body").innerText()).slice(0,300));});
      if(/^livro/.test(n))await p.locator("body.en-focus").waitFor().catch(async()=>{throw Error(n+" não abriu: "+(await p.locator("body").innerText()).slice(0,300));});
      const at=await p.evaluate(()=>{if(!document.body.classList.contains("en-focus"))return null;const b=[...document.querySelectorAll("[data-a=relatar]")].map(e=>e.getBoundingClientRect()),x=document.querySelector(".en-bar [data-a=exit]").getBoundingClientRect();return {n:b.length,right:innerWidth-b[0]?.right,top:b[0]?.top,left:x.left,xtop:x.top,w:b[0]?.width,h:b[0]?.height};});
      if(!at){assert.match(n,/^(aprender|cartoes|tutor|unidades|primeira-vez|encurtar|aula-hoje|volta-depois)/,"sem o botão: "+n);continue;}
      assert.deepEqual(at,{n:1,right:8,top:4,left:8,xtop:4,w:48,h:48},n+": o botão no canto");
      // as palavras da frase viram botões assim que o arquivo delas chega: a tela só está inteira depois disso
      await p.waitForFunction(()=>!document.querySelector(".en-tap:not([data-ok])")).catch(()=>{throw Error(n+": frase que não ficou tocável");});
      const before=await p.locator("body").innerHTML(),answered=await p.locator(".en-res").count();
      await tap(p,"relatar");await W(p).waitFor();
      const kinds=await W(p).locator("[data-kind]").evaluateAll(l=>l.map(e=>e.dataset.kind));const has=await p.evaluate(()=>[Boolean(document.querySelector(".en-main .art")),Boolean(document.querySelector(".en-focus :is([data-a=say],[data-a=falaminha])"))]);assert.deepEqual(kinds.filter(k=>k!=="resposta"),["portugues","ingles",...(has[0]?["desenho"]:[]),...(has[1]?["som"]:[]),"outro"],n+": só o que existe na tela");kindsSeen.add(kinds.join());
      await pick(p,"outro");await W(p).locator("summary").click();const goes=await W(p).locator("dl").innerText();
      if(!answered&&/^(frase|lembrar|usar|reconhecer|ouvir-escolher|ditado|comeco-escolher|nivel-pergunta|livro-pergunta)$/.test(n))assert.match(goes,/aparece depois que você responder/,n+": o relato não entrega a resposta");
      await pick(p,"guardar");await W(p).getByText("Relato guardado").waitFor();await pick(p,"fechar");await p.waitForTimeout(20);
      assert.equal(await p.locator("body").innerHTML(),before,n+": a tela fica como estava");
      const x=(await R(p)).at(-1);assert(x.item&&x.trecho&&x.parte&&x.lugar&&x.curso==="ingles",n+": "+JSON.stringify(x));assert(!("resposta" in x),n);(parts[x.parte]||(parts[x.parte]=[])).push(n);
    }
    for(const need of ["frase","cartao","ouvir","ditado","historia","regra","nivel","pergunta","aula curta","livro"])assert(parts[need],"sem relato de "+need+": "+Object.keys(parts));
    ok(Object.values(parts).flat().length+" telas com o botão no mesmo canto, em "+Object.keys(parts).length+" partes do curso");
    /* 2. no meio da frase: nada do que foi escrito some; voltar do Android e Esc fecham só o relato, e o que foi contado espera */
    const back=p=>p.app.evaluate(()=>lanceNativeBack()),shut=p=>W(p).waitFor({state:"detached"}),clean=p=>p.evaluate(()=>localStorage.removeItem("lcContentReports"));
    await clean(p);await seed(p,ses([{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}]));await tap(p,"focus");await p.fill("#ans","The man what lives");
    await tap(p,"relatar");assert.equal(await W(p).locator("[data-kind=resposta]").count(),0,"sem resposta dada, não há o que contestar");
    assert(await W(p).locator(".social-primary").isDisabled(),"falta dizer o que está errado");
    await pick(p,"portugues");await W(p).locator("textarea").fill("falta uma vírgula");await pick(p,"ingles");assert.equal(await W(p).locator("textarea").inputValue(),"falta uma vírgula","trocar de opção não apaga o texto");
    assert.equal(await back(p),true);await shut(p);assert.equal(await p.inputValue("#ans"),"The man what lives");
    await tap(p,"relatar");assert.equal(await W(p).locator("textarea").inputValue(),"falta uma vírgula","o rascunho espera");await W(p).locator("textarea").fill("");
    await p.keyboard.press("Escape");await shut(p);assert.equal(await p.inputValue("#ans"),"The man what lives");
    assert.equal((await R(p)).length,0,"fechar não guarda nada");
    ok("no meio da frase: o texto fica, e voltar fecha só o relato");
    /* 3. depois de responder: a resposta só vai junto quando a pessoa diz que estava certa, e a tela mostra antes */
    await p.fill("#ans","The man what lives downstairs is a plumber");await tap(p,"check");await p.locator(".en-res").waitFor();
    await tap(p,"relatar");await W(p).locator("summary").click();
    await pick(p,"portugues");assert.doesNotMatch(await W(p).innerText(),/Sua resposta/);await pick(p,"guardar");await pick(p,"fechar");await shut(p);
    await tap(p,"relatar");await pick(p,"resposta");await W(p).locator("summary").click();let t=await W(p).innerText();assert.match(t,/Sua resposta vai junto/);assert.match(t,/The man what lives downstairs is a plumber/);assert.match(t,/O relato fica neste aparelho/);assert.match(t,/Unidade \d+, frase 1\b/);
    await W(p).locator("textarea").fill('<img src=x onerror="document.title=1"> \u0007ok');await pick(p,"guardar");await W(p).getByText("Relato guardado").waitFor();await pick(p,"fechar");await shut(p);
    let l=await R(p);assert.equal(l.length,2);assert(!("resposta" in l[0]));assert.equal(l[1].resposta,"The man what lives downstairs is a plumber");assert.equal(l[1].texto,'<img src=x onerror="document.title=1"> ok');
    assert.deepEqual({...l[1],id:0,data:0,texto:0,lugar:0},{v:1,id:0,curso:"ingles",unidade:"1",item:"1.A1",parte:"frase",categoria:"resposta",trecho:"O homem que mora no apartamento de baixo é encanador.",esperado:"The man who lives in the apartment downstairs is a plumber.",texto:0,resposta:"The man what lives downstairs is a plumber",versao:VERSION,idioma:"pt-BR",data:0,estado:"guardado",lugar:0});
    assert(!Number.isNaN(Date.parse(l[1].data)));assert.notEqual(l[0].id,l[1].id);assert.equal((await D(p)).ses.st,"fb","o exercício continua onde estava");
    ok("a resposta só vai com permissão");
    /* 4. Mais, Meus relatos: os dois cursos numa lista só; ver, copiar todos, apagar um, apagar todos com dois toques */
    await p.app.evaluate(()=>crSave([...crList(),contentReportMake(crContext("puzzle","00a1","material",{origin:"third-party",source:"lichess"}),"posicao","","Mate em 2")]));
    const mine=async p=>{await tap(p,"exit");await p.locator("[data-a=tab][data-t=mais]").click();await p.app.locator("#moreReports").click();await W(p).waitFor();};
    await mine(p);t=await W(p).innerText();for(const x of [/Os dois cursos na mesma lista/,/Inglês, \d\d\/\d\d/,/Xadrez, \d\d\/\d\d/,/Minha resposta estava certa/,/O português está errado/,/Posição ou lance errado/,/<img src=x/])assert.match(t,x);assert.equal(await W(p).locator("img").count(),0);
    await W(p).getByRole("button",{name:"Copiar todos"}).click();await W(p).getByText("Copiado").waitFor();const copied=await p.app.evaluate(()=>navigator.clipboard.readText());
    for(const x of [/Meus relatos \(3\)/,/Inglês, Minha resposta estava certa/,/Xadrez, Posição ou lance errado/,/\(1\.A1, frase\)/,/O curso esperava: The man who lives/,/Sua resposta: The man what/,new RegExp("Versão "+VERSION.replace(/\./g,"\\."))])assert.match(copied,x);
    await W(p).getByRole("button",{name:"Apagar: Minha resposta estava certa"}).click();assert.equal((await R(p)).length,2);
    const wipe=W(p).locator(".content-report-tools button").last();await wipe.click();assert.equal((await R(p)).length,2,"o primeiro toque só pergunta");await wipe.click();assert.equal((await R(p)).length,0);assert.match(await W(p).innerText(),/Nenhum relato ainda/);await pick(p,"fechar");
    ok("Meus relatos: os dois cursos, copiar, apagar um e apagar todos");
    /* 5. os relatos guardados pela versão anterior, dentro do progresso: passam todos, uma vez só; o que não presta fica de fora */
    const many=Array.from({length:120},(_,i)=>({...l[1],id:"r"+i,lugar:undefined})),old=[null,3,{id:"x"},{...l[1],categoria:"zzz"},{...l[1],trecho:{}},...many];
    for(const course of ["english","chess"]){
      await p.app.evaluate(c=>{localStorage.removeItem("lcContentReports");localStorage.setItem("lcCourse",JSON.stringify(c));},course);await p.app.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify({...ses([{k:"new",id:"1.A1"}]),reports:old}));
      await p.app.reload();await p.app.waitForFunction(()=>!document.documentElement.dataset.startup&&JSON.parse(localStorage.lcContentReports||"[]").length===120&&!JSON.parse(top.bigSaved.get("lcEnglish")).reports.length);
      await p.app.reload();await p.app.waitForFunction(()=>!document.documentElement.dataset.startup);assert.equal((await p.app.evaluate(()=>crList())).length,120,course+": sem repetir");assert(await p.app.evaluate(()=>!document.querySelector("#moreReports").hidden));
    }
    assert.equal(await p.app.evaluate(()=>/[\uD800-\uDFFF]$/.test(crClean("a".repeat(299)+"😀",300))),false,"emoji inteiro ou nada");
    /* começar do zero não apaga os relatos */
    await p.app.evaluate(()=>LanceCourse.go("english"));await p.waitForURL(EN);const app=await courseSettings(p);await app.locator("#englishReset").click();await app.locator("#englishWipe").click();await p.waitForTimeout(80);assert.equal((await p.app.evaluate(()=>crList())).length,120);
    await p.context().close();ok("120 relatos da versão anterior e dado estragado");
    /* 6. no app do celular: a folha do sistema abre com o texto */
    p=await open({app:true});await seed(p,ses([{k:"new",id:"1.A1"}]));await tap(p,"focus");await tap(p,"relatar");await pick(p,"ingles");await pick(p,"guardar");await pick(p,"fechar");await shut(p);
    await mine(p);await W(p).getByRole("button",{name:"Compartilhar"}).click();await p.waitForTimeout(60);const sent=await p.app.evaluate(()=>enviados);assert.equal(sent.length,1);assert.match(sent[0],/Meus relatos \(1\)/);await p.context().close();
    ok("compartilhar pela folha do sistema");
    /* 7. a cópia de segurança leva os relatos */
    p=await open();await p.app.evaluate(()=>historyReady);assert(await p.app.evaluate(()=>DATA_KEYS.includes("lcContentReports")),"a ida e a volta completas estão em courses-browser");await p.context().close();ok("entra na cópia de segurança");
    /* 8. cabe em toda tela, em letra normal e muito grande, e passa no axe */
    const axe=process.env.LANCE_AXE_SOURCE&&fs.readFileSync(process.env.LANCE_AXE_SOURCE,"utf8");let n=0;
    for(const [width,height] of [[320,640],[844,390],[384,832],[800,1280],[1280,800]])for(const textSize of ["normal","extra"])for(const appearance of ["light","dark"]){
      p=await open({ctx:{viewport:{width,height}},prefs:{textSize,appearance}});const tag=`${width}x${height} ${textSize} ${appearance}`;
      await seed(p,{...ses([{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}]),ses:ses([{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}]).ses});await p.evaluate(l=>localStorage.setItem("lcContentReports",JSON.stringify(l)),l);await tap(p,"focus");await p.fill("#ans","The man what lives downstairs is a plumber");await tap(p,"check");await tap(p,"relatar");await pick(p,"resposta");await W(p).locator("summary").click();
      const check=async what=>{
        const bad=await p.app.evaluate(()=>{const o=[],root=document.querySelector("dialog[open]")||document.body;if(document.documentElement.scrollWidth>innerWidth)o.push("passa da tela");for(const e of root.querySelectorAll("button,summary,textarea,p,dd,dt,b,h1,h2")){if(!e.checkVisibility()||e.closest(".en-sr"))continue;const r=e.getBoundingClientRect();if(r.width&&(r.left<-.5||r.right>innerWidth+.5))o.push("para fora: "+e.textContent.slice(0,30));if(e.matches("button,summary")&&(r.height<43.5||r.width<43.5))o.push("alvo pequeno: "+e.textContent.slice(0,30));}return o;});assert.deepEqual(bad,[],tag+" "+what);
        if(axe){await p.app.evaluate(axe);const v=await p.app.evaluate(async()=>(await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>v.id+" "+v.nodes.map(n=>n.target).join(" ")));assert.deepEqual(v,[],tag+" "+what);n++;}
      };
      await check("relatar");await pick(p,"guardar");await W(p).getByText("Relato guardado").waitFor();await check("guardado");await W(p).locator(".content-report-mine").click();await W(p).getByText("Os dois cursos").waitFor();await check("meus relatos");await p.context().close();
    }
    ok("cinco tamanhos, duas letras, claro e escuro ("+n+" telas no axe)");
    assert.deepEqual(outside,[],"nada sai do aparelho");assert.deepEqual(errors,[]);console.log("Relatos do inglês: aprovado.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
