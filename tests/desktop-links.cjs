// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Programa de computador: o QR code e o endereço da equipe abrem no navegador da pessoa. Aqui o navegador é trocado por uma lista: nada abre de verdade.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {mkdtemp,rm}=require("node:fs/promises");
const {_electron:electron}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const SITE=/const SHARE_URL="([^"]+)"/.exec(fs.readFileSync(path.join(__dirname,"../app/core/share.js"),"utf8"))[1],TEAM="https://github.com/CaioWill/LanceMate/issues",HOME="lance-certo://app/index.html";
(async()=>{
  const executablePath=process.env.LANCE_ELECTRON;if(!executablePath)throw Error("Informe o Electron em LANCE_ELECTRON.");
  const profile=await mkdtemp(path.join(os.tmpdir(),"lance-links-"));let app;
  try{
    app=await electron.launch({executablePath,args:["--no-sandbox","--mute-audio","--ozone-platform=headless","--user-data-dir="+profile,path.resolve(__dirname,"../desktop/main.cjs")]});
    const p=await app.firstWindow(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    assert.equal(await app.evaluate(({shell})=>{globalThis.asked=[];globalThis.refuse=false;const list=async address=>{globalThis.asked.push(address);if(globalThis.refuse)throw Error("sem navegador");};shell.openExternal=list;return shell.openExternal===list;}),true,"o navegador precisa estar trocado antes de qualquer toque");
    await p.waitForFunction(()=>typeof historyReady!=="undefined");await p.evaluate(()=>historyReady);
    await p.evaluate(()=>{delete document.body.dataset.entry;for(const d of document.querySelectorAll("dialog[open]"))d.close();});
    for(const [open,links,status,address] of [["openShare()",["#shareOpen"],"#shareStatus",SITE],["selectTab('help');helpTeam()",["#helpTeamLink","#helpTeamOpen"],"#helpTeamStatus",TEAM]]){
      await p.evaluate(open);
      for(const link of links){
        if(!await p.locator(link).isVisible())continue;
        for(const refuse of [false,true]){
          await app.evaluate((_,refuse)=>{globalThis.asked=[];globalThis.refuse=refuse;},refuse);
          await p.locator(link).click();await p.waitForTimeout(150);await p.locator(link).focus();await p.keyboard.press("Enter");await p.waitForTimeout(150);
          assert.deepEqual(await app.evaluate(()=>globalThis.asked),[address,address],link+": mouse e teclado");
          assert.equal(Boolean(await p.locator(status).textContent()),refuse,link+": só avisa quando não abre");
          assert.equal(p.url(),HOME);assert.equal(app.windows().length,1,link+": nenhuma janela a mais");
        }
        console.log("ok "+link+" abre "+address);
      }
      await p.keyboard.press("Escape");
    }
    assert.deepEqual(errors,[]);console.log("Links de fora no computador: aprovados.");
  }finally{await app?.close();await rm(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
