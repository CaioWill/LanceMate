// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O curso de inglês abre dentro da página do app. inCourse(page) devolve a mesma página com os pedidos
// (locator, evaluate, getByText...) feitos dentro do curso; navegar, teclado, dedo, foto e tamanho seguem no app.
// O menu é do app: ".en-nav" e "[data-a=tab][data-t=...]" levam aos botões dele. page.app é a página inteira.
const OF_PAGE=new Set(["goto","reload","keyboard","mouse","touchscreen","viewportSize","setViewportSize","on","once","off","route","unroute","context","screenshot","close","isClosed","waitForTimeout",
  "setDefaultTimeout","setDefaultNavigationTimeout","bringToFront","emulateMedia","waitForEvent","url","addInitScript","exposeFunction","exposeBinding","coverage","frames","mainFrame","request","pdf","video","goBack","goForward","workers","setContent","waitForRequest","waitForResponse","addLocatorHandler","evaluateOnNewDocument"]);
const MENU={aprender:"[data-part=aprender]",cartoes:"[data-part=cartoes]",tutor:"[data-part=tutor]",mais:"[data-t=more]"};
const menu=selector=>{
  const tab=/^(?:\.en-nav )?(?:\[data-a="?tab"?\])?\[data-t="?(\w+)"?\]$/.exec(selector.trim());
  if(tab&&MENU[tab[1]])return "#appNav "+MENU[tab[1]];
  return /^\.en-nav\b/.test(selector)&&!selector.includes(",")?selector.replace(/^\.en-nav\b/,"#appNav"):null;
};
async function frameOf(page) {
  const handle=await page.waitForSelector("#englishFrame",{state:"attached",timeout:30000}),frame=await handle.contentFrame();
  const opened=async()=>{
    await frame.waitForFunction(()=>window.EnglishCourse&&document.querySelector(".en-main"),null,{timeout:30000});
    await page.waitForFunction(()=>!document.documentElement.dataset.startup,null,{timeout:30000});
  };
  await opened().catch(async error=>{
    const seen=await Promise.race([page.evaluate(()=>{const f=document.querySelector("#englishFrame"),w=f?.contentWindow;return {startup:document.documentElement.dataset.startup,page:document.readyState,history:Boolean(historyStore),home:bigSaved.home("lcEnglish"),src:f?.src,at:w?.location.href,frame:w?.document.readyState,course:Boolean(w?.EnglishCourse),main:Boolean(w?.document.querySelector(".en-main")),body:w?.document.body?.innerText.slice(0,200)};}).catch(e=>e.message),new Promise(ok=>setTimeout(()=>ok("a página não responde"),3000))]);
    throw new Error("o curso não abriu: "+JSON.stringify(seen)+" "+error.message.split("\n")[0]);
  });
  return frame;
}
function inCourse(page,{firstInk=false}={}) {
  // A oferta inicial é testada separadamente em english-ink e english-plan.
  if(!firstInk)void page.addInitScript(()=>{localStorage.setItem("lmInkOffered","1");});
  let frame=null;
  const app=async()=>{frame=await frameOf(page);};
  const chess=async()=>{await page.waitForFunction(()=>typeof tab!=="undefined"&&tab!=="english"&&!document.documentElement.dataset.startup);frame=null;};
  return new Proxy(page,{get(target,name) {
    if(name==="app")return page;
    if(name==="goto")return async(url,...rest)=>{const answer=await page.goto(url,...rest);if(/raw\/english\.html/.test(url)||await page.evaluate(()=>document.documentElement.dataset.course==="english"))await app();else frame=null;return answer;};
    // trocar de curso não muda o endereço: esperar pelo endereço do curso é esperar por ele na tela
    if(name==="waitForURL")return url=>typeof url==="string"&&/raw\/english\.html/.test(url)?app():chess();
    if(name==="reload")return async(...rest)=>{const answer=await page.reload(...rest);await app();return answer;};
    if(name==="locator")return (selector,...rest)=>{
      const own=typeof selector==="string"&&menu(selector);
      if(own)return page.locator(own,...rest);
      if(typeof selector==="string")selector=selector.replace(/\.en-nav(?=,|$)/,"body:not(.en-focus) .en-main");
      return (frame||page).locator(selector,...rest);
    };
    const from=OF_PAGE.has(name)||!frame?page:frame,value=from[name];
    return typeof value==="function"?value.bind(from):value;
  }});
}
// A seção "Inglês" das Configurações do app, com os controles do curso.
async function courseSettings(p) {
  const page=p.app||p;
  await page.evaluate(()=>settingsPages.open("settingsEnglish"));await page.locator("#englishSize").waitFor();return page;
}
module.exports={inCourse,frameOf,courseSettings};
