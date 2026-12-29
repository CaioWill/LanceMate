// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A linha em volta de um botão é de quem anda pelo app com teclado físico. Quem toca na tela não a vê, nem depois
// de escrever em um campo, nem depois do Voltar do Android. Título nunca tem linha, mas recebe o foco.
// Um robô toca em cada botão das telas principais, nos dois cursos, e compara o elemento com foco e sem foco.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{openWorkspace}=require("./navigation-helpers.cjs"),{studied}=require("./english-states.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),URL_=process.env.LANCE_TEST_URL||"http://127.0.0.1:8080/";
const SKIP=/sair|apagar|restaurar|google|baixar|ligar agora|compartilhar/i;
// tudo o que muda na tela por causa do foco: a linha, a borda, o fundo e a sombra, no botão, no ::after e no vizinho
const LOOK=()=>{
  let win=window,e=document.activeElement;
  while(e?.tagName==="IFRAME"){win=e.contentWindow;e=win.document.activeElement;}
  if(!e||e===win.document.body)return null;
  if(e.matches("textarea,input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=button])"))return null;
  if(!e.getClientRects().length)return null;
  // o que o próprio toque deixa aceso (:hover fica depois do dedo) não conta: vale a diferença entre ter e não ter o foco
  const parts=[e,e.nextElementSibling,e.closest("label"),win.document.querySelector(".settings-index-title")].filter(Boolean);
  const look=()=>parts.flatMap(x=>["","::after"].map(p=>{const s=win.getComputedStyle(x,p);return (s.outlineStyle==="none"||!parseFloat(s.outlineWidth)?"sem linha":"linha "+s.outlineWidth)+" borda "+s.borderTopColor+" fundo "+s.backgroundColor+" sombra "+s.boxShadow;}));
  const was=look(),quiet=x=>{x.stopImmediatePropagation();};
  for(const n of ["blur","focusout","focus","focusin"])win.addEventListener(n,quiet,true);
  e.blur();const now=look();e.focus({preventScroll:true});
  for(const n of ["blur","focusout","focus","focusin"])win.removeEventListener(n,quiet,true);
  const i=was.findIndex((x,k)=>x!==now[k]);
  return i<0?null:e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+"."+String(e.className).split(" ")[0]+" «"+(e.textContent||"").trim().slice(0,30)+"» "+was[i]+" | sem foco: "+now[i];
};
const STILL="*,*::before,*::after{transition:none!important;animation:none!important}";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),found=new Map(),errors=[];let taps=0;
  const see=async(p,from)=>{await p.waitForTimeout(70);const x=await p.evaluate(LOOK);if(x&&!found.has(x))found.set(x,from);};
  const context=async(size={width:390,height:844},init=()=>{},arg)=>{
    const c=await browser.newContext({viewport:size,hasTouch:true,isMobile:true,serviceWorkers:"block",locale:"pt-BR"}),p=await c.newPage();
    p.setDefaultTimeout(6000);p.on("pageerror",e=>errors.push(e.message));await p.addInitScript(init,arg);
    await p.addInitScript(css=>addEventListener("DOMContentLoaded",()=>{const s=document.createElement("style");s.textContent=css;document.head.append(s);}),STILL);return p;
  };
  // deixa o navegador achando que a pessoa está no teclado, como depois de escrever em qualquer campo
  const type=async p=>{
    await p.evaluate(()=>{let i=document.querySelector("#campoDeProva");if(!i){i=document.createElement("input");i.id="campoDeProva";i.style.cssText="position:fixed;top:0;left:0;z-index:99999;width:60px;height:30px";}(document.querySelector("dialog[open]")||document.body).append(i);i.focus();});
    await p.keyboard.type("oi");await p.evaluate(()=>{const i=document.querySelector("#campoDeProva");i.blur();i.remove();});
  };
  const tapAt=async(p,l)=>{const b=await l.boundingBox();if(!b)return false;await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);taps++;return true;};

  const chess=async tabs=>{
    const p=await context();await openWorkspace(p,URL_);await p.evaluate(()=>historyReady);
    const go=t=>p.evaluate(t=>{document.querySelectorAll("dialog[open]").forEach(d=>d.close());if(t.startsWith("settings"))settingsPages.open(t);else selectTab(t);document.activeElement?.blur?.();},t);
    for(const t of tabs){
      if(t==="menu"){
        const n=await p.locator("#appNav button:visible").count();
        for(let i=0;i<n;i++)for(const arm of ["campo","voltar"]){await go("more");if(arm==="campo")await type(p);await tapAt(p,p.locator("#appNav button:visible").nth(i));await see(p,arm+" > menu "+i);if(arm==="voltar"){await p.evaluate(()=>lanceNativeBack());await see(p,"Voltar depois do menu "+i);}}
        continue;
      }
      await go(t);const list=p.locator("#appMain button:visible, #appMain summary:visible, #appHeader button:visible"),n=Math.min(await list.count(),12);
      for(let i=0;i<n;i++){
        await go(t);const b=list.nth(i);if(!await b.count())break;
        const name=await b.evaluate(e=>{e.scrollIntoView({block:"center"});return (e.getAttribute("aria-label")||e.textContent||e.id).trim().slice(0,30);});if(SKIP.test(name))continue;
        await type(p);if(!await tapAt(p,b))continue;await see(p,t+" > "+name);
        await p.evaluate(()=>lanceNativeBack());await see(p,"Voltar em "+t+" > "+name);
      }
    }
    await p.context().close();
  };
  const english=async tabs=>{
    const p=await context(undefined,s=>{if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=s;localStorage.lcCourse='"english"';}},JSON.stringify({...studied(),began:true}));
    await p.goto(URL_);const frame=async()=>{const h=await p.waitForSelector("#englishFrame",{state:"attached"}),f=await h.contentFrame();await f.locator(".en-main .en-page").waitFor();return f;};
    let f=await frame();await p.waitForFunction(()=>!document.documentElement.dataset.startup);
    const box=async b=>{const r=await b.boundingBox();if(!r)return false;await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);taps++;return true;};
    const go=async t=>{await p.evaluate(()=>{document.querySelectorAll("dialog[open]").forEach(d=>d.close());});for(let k=0;k<4&&await f.locator("body.en-focus").count();k++)await p.evaluate(()=>lanceNativeBack());await p.evaluate(t=>document.querySelector("#appNav [data-part="+t+"]").click(),t);await p.evaluate(()=>document.activeElement?.blur?.());await f.evaluate(()=>document.activeElement?.blur?.());};
    for(const t of tabs){
      await go(t);const list=f.locator(".en-main button:visible, .en-main summary:visible"),n=Math.min(await list.count(),10);
      for(let i=0;i<n;i++){
        await go(t);const b=list.nth(i);if(!await b.count())break;const name=await b.evaluate(e=>{e.scrollIntoView({block:"center"});return (e.getAttribute("aria-label")||e.textContent).trim().slice(0,30);});if(SKIP.test(name))continue;
        await type(p);if(!await box(b))continue;await see(p,"inglês "+t+" > "+name);
        // dentro do exercício: escreve com o teclado da tela e confere
        const field=f.locator("#ans:visible");if(await field.count()){await field.focus();await p.keyboard.type("I am");await see(p,"escrevendo");await box(f.locator("#enNext"));await see(p,"inglês, depois de responder");}
        await p.evaluate(()=>lanceNativeBack());await see(p,"inglês, Voltar em "+t+" > "+name);
      }
    }
    await p.context().close();
  };
  // com teclado físico a linha continua, nos dois cursos; o toque seguinte a apaga; o teclado da tela não a acende
  const keys=async()=>{
    const p=await context();await openWorkspace(p,URL_);await p.evaluate(()=>{selectTab("more");document.activeElement?.blur?.();});
    const line=()=>p.evaluate(()=>{const e=document.activeElement,s=getComputedStyle(e);return e.tagName+" "+(s.outlineStyle!=="none"&&parseFloat(s.outlineWidth)>=2);});
    for(let i=0;i<3;i++)await p.keyboard.press("Tab");assert.match(await line(),/^BUTTON true$/,"Tab mostra a linha");
    await p.locator('#appNav [data-t="jogar"]').tap();assert.match(await line(),/false$/,"o toque apaga a linha");
    await p.evaluate(()=>{const b=document.querySelector("#appNav button");b.focus();b.dispatchEvent(new KeyboardEvent("keydown",{key:"Tab",code:"",bubbles:true}));});
    assert.equal(await p.evaluate(()=>document.documentElement.hasAttribute("data-keys")),false,"a tecla de avançar do teclado da tela não é teclado físico");
    await p.keyboard.press("Tab");await p.keyboard.press("Enter");await p.waitForTimeout(100);
    assert.equal(await p.evaluate(()=>{const e=document.activeElement;return /^H[1-6]$/.test(e.tagName)?getComputedStyle(e).outlineStyle:"none";}),"none","título não ganha linha nem com teclado");
    // o leitor de tela continua recebendo o título de cada tela
    await p.evaluate(()=>{document.querySelectorAll("dialog[open]").forEach(d=>d.close());selectTab("config");});
    for(const t of ["aprender","jogar","analysis","more"]){await p.locator('#appNav [data-t="'+t+'"]').tap();await p.waitForTimeout(80);assert.match(await p.evaluate(()=>document.activeElement.tagName),/^H[1-6]$/,"o foco vai para o título de "+t);}
    await p.context().close();
    const q=await context({width:1100,height:800},s=>{localStorage.lcEnglish=s;localStorage.lcCourse='"english"';},JSON.stringify({...studied(),began:true}));await q.goto(URL_);
    const f=await(await q.waitForSelector("#englishFrame",{state:"attached"})).contentFrame();await f.locator(".en-main button").first().waitFor();
    const seen=()=>f.evaluate(()=>{const e=document.activeElement,s=getComputedStyle(e);return e.tagName==="BUTTON"&&s.outlineStyle!=="none"&&parseFloat(s.outlineWidth)>=2;});
    // o teclado começou no menu do app e entra no curso: a linha vai junto
    await q.locator("#appNav [data-part=aprender]").focus();await q.keyboard.press("Tab");await f.locator(".en-main button").first().focus();assert.equal(await seen(),true,"a linha entra no curso");
    await q.locator("#appNav [data-part=tutor]").tap();await f.locator(".en-main button").first().focus();assert.equal(await seen(),false,"o toque no menu apaga no curso também");
    await q.context().close();
  };
  try{
    // o conjunto inteiro, em quatro telas ao mesmo tempo no mesmo navegador
    await Promise.all([chess(["menu","aprender","jogar"]),chess(["analysis","more","help"]),chess(["config","settingsPlay","profile","achievements"]),english(["aprender","cartoes","tutor"])]);
    console.log(taps+" toques, "+found.size+" marcas de foco");for(const [k,v] of found)console.log("- "+k+"   ["+v+"]");
    assert.equal(found.size,0,"ninguém tocou no teclado: nada fica marcado");await keys();
    assert.deepEqual(errors,[]);console.log("PASS focus-line-browser");
  }finally{await browser.close();}
})().catch(e=>{console.error(String(e.stack||e).slice(0,1500));process.exit(1);});
