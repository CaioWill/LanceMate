// SPDX-License-Identifier: AGPL-3.0-only
// The Android update notice asks the page if this is a quiet moment, and Settings has one simple card.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    await context.addInitScript(()=>{
      window.updateCalls=[];
      window.LanceFiles={initialInstallation:()=>true,setLanguage(){},openUpdates(){updateCalls.push("open");},requestUpdateStatus(){window.lanceUpdateStatus("Versão instalada 1.0.1.");}};
    });
    const p=await context.newPage(),errors=[];p.on("pageerror",error=>errors.push(error.message));
    await p.goto(url);await p.waitForFunction(()=>typeof historyReady!=="undefined");await p.evaluate(()=>historyReady);
    await p.locator("#welcomePanel").waitFor();
    assert.equal(await p.evaluate(()=>window.lanceUpdateSafe()),false,"nunca sobre as boas-vindas");
    await openWorkspace(p,url);
    const quiet=()=>p.evaluate(()=>window.lanceUpdateSafe());
    for (const tab of ["aprender","jogar","analysis","more","config"]) {
      await p.evaluate(tab=>{selectTab(tab);draw();},tab);
      await p.waitForFunction(()=>window.lanceUpdateSafe(),null,{timeout:8000});
    }
    const card=p.locator("#androidUpdates");
    assert.equal(await card.textContent(),"Verificar atualizações");
    assert.equal(await p.locator("#androidUpdateStatus").textContent(),"Versão instalada 1.0.1.");
    await card.click();assert.deepEqual(await p.evaluate(()=>updateCalls),["open"]);
    await p.evaluate(()=>{prefs.quickMode="2p";selectTab("jogar");quickPlay();});
    await p.waitForFunction(()=>Boolean(document.body.dataset.focusView));
    assert.equal(await quiet(),false,"nunca no meio de uma partida");
    assert.deepEqual(errors,[]);
    console.log("PASS aviso de atualização: livre nas telas principais, calado em boas-vindas e partidas");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
