// SPDX-License-Identifier: AGPL-3.0-only
const {openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

(async()=>{
  const executablePath=process.env.LANCE_CHROMIUM;
  const browser=await chromium.launch({
    ...(executablePath?{executablePath}:{channel:"chromium"}),args:["--no-sandbox"]
  });
  try {
    const context=await browser.newContext();
    const open=async(firstAccess=false)=>{
      const page=await context.newPage();
      if (firstAccess) await openWorkspace(page,url);
      else await page.goto(url);
      await page.locator('[data-section="curriculum"]').waitFor();
      return page;
    };
    let page=await open(true);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.evaluate(async()=>{
      await addHistoryGame({m:"2p",r:"Empate",d:"Original",mv:["e4"]});
      writeSaved("lcPrefs",{botName:"Preferência anterior"});
      writeSaved("lcr",{me:650,n:2});
    });

    const afterFailure=await page.evaluate(async()=>{
      const setItem=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value) {
        if(key==="lcPrefs"&&value.includes("Preferência nova")) throw new DOMException("Quota simulada","QuotaExceededError");
        return setItem.call(this,key,value);
      };
      try {
        await applySavedValues({
          lch:[{m:"2p",r:"Empate",d:"Nova",mv:["d4"]}],
          lcr:{me:900,n:7},lcPrefs:{botName:"Preferência nova"}
        });
        throw Error("Expected simulated quota failure");
      } catch (error) {
        if(error.name!=="QuotaExceededError") throw error;
      } finally { Storage.prototype.setItem=setItem; }
      return [readSaved("lcr",null).me,readSaved("lcPrefs",null).botName,
        (await savedHistory()).entries[0].game.mv[0],restoreMarker()];
    });
    assert.deepEqual(afterFailure,[650,"Preferência anterior","e4",null]);

    const secondTab=await open();
    await page.exposeFunction("changePreferenceInSecondTab",()=>secondTab.evaluate(()=>
      writeSaved("lcPrefs",{botName:"Edição em outra aba"})));
    const conflict=await page.evaluate(async()=>{
      const prepare=historyStore.prepareRestore.bind(historyStore);
      historyStore.prepareRestore=async(...args)=>{
        await prepare(...args);
        await window.changePreferenceInSecondTab();
      };
      try {
        await applySavedValues({lcPrefs:{botName:"Cópia a restaurar"}});
        return null;
      } catch (error) {
        return [error.message,readSaved("lcPrefs",null).botName];
      } finally { historyStore.prepareRestore=prepare; }
    });
    assert.match(conflict?.[0],/mudou em outra sessão/);
    assert.equal(conflict[1],"Edição em outra aba");
    await secondTab.close();

    await page.evaluate(async()=>{
      const {revision}=await savedHistory();
      await historyStore.prepareRestore(revision,{id:"before-write",previousMarker:restoreMarker(),
        before:{lcPrefs:localStorage.getItem("lcPrefs")},after:{lcPrefs:'{"botName":"Backup"}'}});
      writeSaved("lcPrefs",{botName:"Edição antes da troca"});
    });
    await page.close();
    page=await open();
    assert.equal(await page.evaluate(()=>prefs.botName),"Edição antes da troca");
    await page.evaluate(()=>writeSaved("lcPrefs",{botName:"Preferência anterior"}));

    // Represent an interruption after the first local write, before the history commit.
    await page.evaluate(async()=>{
      const {revision}=await savedHistory();
      await historyStore.prepareRestore(revision,{id:"interrupted",previousMarker:restoreMarker(),
        before:{lcPrefs:localStorage.getItem("lcPrefs"),lcr:localStorage.getItem("lcr")},
        after:{lcPrefs:'{"botName":"Incompleta"}',lcr:'{"me":900,"n":7}'}});
      localStorage.setItem(RESTORE_MARKER,"writing:interrupted");
      writeSaved("lcPrefs",{botName:"Incompleta"});
    });
    const browserSession=await browser.newBrowserCDPSession();
    const {processInfo}=await browserSession.send("SystemInfo.getProcessInfo");
    await browserSession.detach();
    const renderers=processInfo.filter(process=>process.type==="renderer").map(process=>process.id);
    assert(renderers.length>0 && renderers.every(pid=>Number.isSafeInteger(pid)&&pid>1));
    const crashed=page.waitForEvent("crash",{timeout:10000});
    // Terminate only renderers reported by the fresh browser owned by this test.
    // The browser's storage process and the isolated context must survive.
    for (const pid of renderers) {
      try { process.kill(pid,"SIGKILL"); }
      catch (error) { if (error.code!=="ESRCH") throw error; }
    }
    await crashed;
    await page.close();
    page=await open();
    assert.deepEqual(await page.evaluate(()=>[prefs.botName,RT.me,H[0].mv[0],restoreMarker()]),
      ["Preferência anterior",650,"e4",null]);

    // Commit a real restore, then represent storage losing its most recent writes.
    await page.evaluate(async()=>{
      await applySavedValues({
        lch:[{m:"2p",r:"Empate",d:"Nova",mv:["d4"]}],
        lcr:{me:900,n:7},lcPrefs:{botName:"Preferência nova"}
      });
      localStorage.removeItem(RESTORE_MARKER);
      writeSaved("lcr",{me:650,n:2});
      writeSaved("lcPrefs",{botName:"Preferência anterior"});
    });
    await page.close();
    page=await open();
    assert.deepEqual(await page.evaluate(()=>[prefs.botName,RT.me,H[0].mv[0]]),["Preferência nova",900,"d4"]);
    await page.evaluate(()=>writeSaved("lcPrefs",{botName:"Editada após recuperação"}));
    await page.close();
    page=await open();
    assert.equal(await page.evaluate(()=>prefs.botName),"Editada após recuperação");
    console.log("Restauração offline: falha de quota, queda do renderizador, reaplicação e edição posterior.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
