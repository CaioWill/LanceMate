// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O app no navegador quando sai uma versão nova: a página aberta continua com os arquivos dela, e a troca espera a hora certa.
require("./silencio.cjs");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const APP=path.resolve(__dirname,"../app"),LAZY="core/english-boot.js",TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".wasm":"application/wasm"};
let version="9.0.1";
const server=http.createServer((request,response)=>{
  const name=decodeURIComponent(new URL(request.url,"http://x").pathname).slice(1)||"index.html",file=path.join(APP,name);
  if(!file.startsWith(APP+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){response.statusCode=404;return response.end();}
  let body=fs.readFileSync(file);
  if(name==="sw.js")body=String(body).replace(/lance-certo-[\d.]+/,"lance-certo-"+version);
  if(name===LAZY)body=body+"\n//versão "+version;
  // Como o site de verdade: o navegador pode guardar cada arquivo por dez minutos.
  response.writeHead(200,{"content-type":TYPES[path.extname(name)]||"application/octet-stream","cache-control":name==="sw.js"?"no-cache":"max-age=600"});response.end(body);
});
(async()=>{
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const base="http://127.0.0.1:"+server.address().port+"/",browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  // Uma página que recarrega no meio da pergunta só pergunta de novo.
  const until=async(page,ask,value)=>{for(let left=100;left--;){if(await page.evaluate(ask,value).catch(()=>false))return;await new Promise(done=>setTimeout(done,150));}throw new Error("esperou demais: "+ask);};
  const lazy=page=>page.evaluate(file=>fetch("./"+file).then(answer=>answer.text()).then(text=>text.match(/versão ([\d.]+)$/)[1]),LAZY);
  const open=async context=>{
    const page=await context.newPage();page.setDefaultTimeout(20000);await page.goto(base+"index.html");
    await page.waitForFunction(()=>typeof historyReady!=="undefined"&&!document.documentElement.dataset.startup);
    if(await page.locator("#welcomeOffline").isVisible()){await page.locator("#welcomeOffline").click();await page.getByRole("button",{name:"Escolher depois"}).click();}
    await page.waitForFunction(()=>window.lanceUpdateSafe());return page;
  };
  const release=async(page,next)=>{version=next;await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(one=>one.update()));
    await until(page,()=>navigator.serviceWorker.getRegistration().then(one=>Boolean(one.waiting)));};
  const hide=(page,hidden)=>page.evaluate(hidden=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>hidden});document.dispatchEvent(new Event("visibilitychange"));},hidden);
  const changed=(page,next)=>until(page,async next=>!window.antes&&(await caches.keys()).join()==="lance-certo-"+next&&typeof lanceUpdateSafe==="function"&&lanceUpdateSafe(),next);
  try{
    const context=await browser.newContext({viewport:{width:390,height:844}});
    await context.addInitScript(()=>{window.pedidos=0;navigator.storage.persisted=async()=>false;navigator.storage.persist=async()=>{window.pedidos++;return true;};});
    const page=await open(context);
    assert.equal(await page.evaluate(()=>pedidos),0,"ainda não há o que perder");await page.evaluate(()=>recordTraining("puzzles"));await until(page,()=>pedidos===1);
    console.log("ok pede ao navegador para não jogar fora o que foi guardado");
    await until(page,()=>navigator.serviceWorker.controller&&caches.keys().then(keys=>keys.length===1));assert.equal(await lazy(page),"9.0.1");
    // No meio de uma janela: nada muda, nem os arquivos que ainda vão ser abertos.
    await page.evaluate(()=>{window.antes=true;const dialog=document.createElement("dialog");dialog.id="meio";document.body.append(dialog);dialog.showModal();});
    await release(page,"9.0.2");
    assert.equal(await lazy(page),"9.0.1","a página aberta recebeu arquivo da versão nova");
    await hide(page,true);await page.waitForTimeout(700);await hide(page,false);assert.equal(await page.evaluate(()=>window.antes),true,"recarregou no meio");
    console.log("ok versão nova espera, e a página aberta continua com os arquivos dela");
    await page.evaluate(()=>{document.querySelector("#meio").remove();const note=document.createElement("textarea");note.id="escrito";document.querySelector("main").prepend(note);note.value="meia frase";});
    await hide(page,true);await page.waitForTimeout(700);await hide(page,false);assert.equal(await page.evaluate(()=>window.antes),true,"perdeu o que estava sendo escrito");
    await page.evaluate(()=>document.querySelector("#escrito").remove());
    const notice=page.locator("#siteNotice .app-notice-open");await notice.waitFor();assert.match(await notice.innerText(),/Versão nova pronta/);
    await notice.click();await changed(page,"9.0.2");assert.equal(await lazy(page),"9.0.2","a cópia nova tem arquivo da versão velha");
    console.log("ok toque no aviso abre a versão nova, inteira");
    // Duas páginas abertas: nenhuma tira a outra do lugar.
    const other=await open(context);for(const one of [page,other])await one.evaluate(()=>{window.antes=true;});
    await release(page,"9.0.3");await hide(page,true);await page.waitForTimeout(700);await hide(page,false);
    // Quem toca no aviso fica sabendo o que falta, e o aviso volta.
    const said=text=>page.locator("#siteNotice",{hasText:text}).waitFor(),touch=()=>page.locator("#siteNotice .app-notice-open",{hasText:"Versão nova pronta"}).click();
    await page.bringToFront(); // atrás de outra aba o navegador não desenha, e o toque nunca chega
    await touch();await said("Feche as outras abas do LanceMate");await page.mouse.move(5,800);await hide(page,false);
    await page.evaluate(()=>{const note=document.createElement("textarea");note.id="escrito";document.querySelector("main").prepend(note);note.value="meia frase";});
    await touch();await said("Termine o que está fazendo ou escrevendo");await page.evaluate(()=>document.querySelector("#escrito").remove());
    console.log("ok diz por que a versão nova ainda espera");
    assert.deepEqual([await page.evaluate(()=>window.antes),await other.evaluate(()=>window.antes),await lazy(other)],[true,true,"9.0.2"]);
    // A que se fecha também pede a troca, e some antes da resposta: a que fica não pode receber arquivos de outra versão.
    await hide(other,true);await other.close();await page.waitForTimeout(1500);
    assert.deepEqual([await page.evaluate(()=>window.antes),await lazy(page),await page.evaluate(()=>caches.keys().then(keys=>keys.includes("lance-certo-9.0.2")))],[true,"9.0.2",true],"fechar uma aba trocou a versão por baixo da outra");
    console.log("ok fechar uma aba não mexe na outra");
    await hide(page,true);await changed(page,"9.0.3");console.log("ok fora da vista troca sozinha, e só com uma página aberta");
    await context.close();console.log("Versão nova no navegador: aprovada.");
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exit(1);});
