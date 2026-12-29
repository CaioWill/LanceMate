// SPDX-License-Identifier: AGPL-3.0-only
const {goToAppTab,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {mkdtemp,rm,truncate}=require("node:fs/promises");
const {tmpdir}=require("node:os");
const path=require("node:path");
const { _electron: electron }=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {installStockfish,stockfishPath}=require("../desktop/stockfish-package.cjs");

(async()=>{
  const executablePath=process.env.LANCE_DESKTOP_EXECUTABLE;
  if (!executablePath) throw Error("Informe o executável desktop empacotado.");
  const profile=await mkdtemp(path.join(tmpdir(),"lance-desktop-check-"));
  const launch=()=>electron.launch({executablePath,args:["--user-data-dir="+profile],chromiumSandbox:true});
  let runtime;
  try {
    runtime=await launch();
    assert.equal(await runtime.evaluate(({app})=>app.getPath("userData")),profile);
    const page=await runtime.firstWindow();
    await page.waitForFunction(()=>typeof historyReady!=="undefined");
    await page.evaluate(()=>historyReady);
    // First run shows the welcome screens.
    for (const id of ["#welcomeOffline","#welcomeSkip"]) if (await page.locator(id).isVisible()) await page.locator(id).click();
    await page.locator("#welcomePanel").waitFor({state:"hidden"});
    assert.equal(page.url(),"lance-certo://app/index.html");
    assert.deepEqual(await page.evaluate(()=>[isSecureContext,typeof require,typeof process]),[true,"undefined","undefined"]);
    await runtime.context().setOffline(true);
    const engines=await page.evaluate(async()=>{
      const chess=new Chess();
      const fen=chess.fen();
      const [bot,analysis]=await Promise.all([
        maiaMove(fen,chess.moves({verbose:true}),1000,1000,"equilibrado"),
        evalFen(fen,"full")
      ]);
      return [Boolean(bot&&chess.move(bot)),analysis?.source,Boolean(analysis?.best)];
    });
    assert.deepEqual(engines,[true,"Stockfish 19 Lite",true]);
    // The update card asks GitHub only after a press, and only opens the fixed releases page.
    await runtime.evaluate(({dialog,shell})=>{
      const seen=globalThis.lanceSeen={requests:[],dialogs:[],opened:[]};
      globalThis.fetch=async url=>{
        seen.requests.push(url);
        if (seen.offline) throw new Error("offline");
        return new Response(JSON.stringify({tag_name:seen.tag,draft:false,prerelease:false,html_url:"https://elsewhere.invalid"}));
      };
      dialog.showMessageBox=async(_window,options)=>{seen.dialogs.push(options.message);return {response:seen.answer};};
      shell.openExternal=async url=>{seen.opened.push(url);};
    });
    await page.evaluate(()=>{selectTab("config");draw();});
    await page.locator('[data-settings-target="settingsAccount"]').click();
    const card=page.locator("#desktopUpdates");
    await card.waitFor();
    const version=await runtime.evaluate(({app})=>app.getVersion());
    await page.locator("#desktopVersion").filter({hasText:version}).waitFor();
    assert.deepEqual(await runtime.evaluate(()=>lanceSeen.requests),[]);
    for (const [state,expected] of [
      [{tag:"v"+version},"Você já tem a versão mais recente."],
      [{tag:"v99.0.0",answer:0},"Versão 99.0.0 disponível"],
      [{tag:"v99.0.0",answer:1},"Versão 99.0.0 disponível"],
      [{offline:true},"Não foi possível consultar a atualização."]
    ]) {
      await runtime.evaluate((_electron,next)=>Object.assign(lanceSeen,next),state);
      await card.click();
      await page.locator("#desktopUpdateStatus").filter({hasText:expected}).waitFor();
    }
    assert.deepEqual(await runtime.evaluate(()=>[lanceSeen.requests.length,lanceSeen.dialogs,lanceSeen.opened]),
      [4,["A versão 99.0.0 está disponível","A versão 99.0.0 está disponível"],["https://github.com/CaioWill/LanceMate/releases/latest"]]);
    if (process.env.LANCE_STOCKFISH_ARCHIVE||process.env.LANCE_STOCKFISH_ONLINE==="1") {
      await page.locator('[data-t="aprender"]').click();
      await openLearnSection(page,"lab");
      const analysis=page.locator("#desktopAnalysis");
      await analysis.getByRole("button",{name:"Baixar Stockfish completo"}).waitFor();
      await runtime.evaluate(({dialog})=>{dialog.showMessageBox=async()=>({response:0});});
      await analysis.getByRole("button",{name:"Baixar Stockfish completo"}).click();
      await analysis.getByText("Operação cancelada.").waitFor();
      const engineDir=path.join(profile,"engines");
      if (process.env.LANCE_STOCKFISH_ONLINE==="1") {
        await runtime.evaluate(({dialog})=>{dialog.showMessageBox=async()=>({response:1});});
        await analysis.getByRole("button",{name:"Baixar Stockfish completo"}).click();
        await analysis.getByText("Stockfish completo instalado.").waitFor({timeout:120000});
      } else {
        await installStockfish(engineDir,{archive:process.env.LANCE_STOCKFISH_ARCHIVE});
        // Recomeçar só fica disponível depois do primeiro lance no laboratório.
        const reset=page.locator("#studioReset");
        assert.equal(await reset.isDisabled(),true);
        for (const square of ["e2","e4"]) await page.locator('[data-square="'+square+'"]').click();
        await reset.click();
        assert.equal(await reset.isDisabled(),true);
        assert.equal(await page.evaluate(()=>g.fen()===new Chess().fen()),true);
      }
      await analysis.getByRole("button",{name:"Análise completa"}).click();
      await analysis.locator("#desktopEngineStatus").getByText(/Stockfish 19 completo/).waitFor();
      assert.deepEqual(await page.evaluate(async()=>{
        const fen=new Chess().fen();
        const bad=await LanceDesktopEngine.analyze("invalid FEN");
        const search=LanceDesktopEngine.analyze(fen);
        await LanceDesktopEngine.cancel();
        return [bad.ok,(await search).cancelled];
      }),[false,true]);
      await truncate(stockfishPath(engineDir),0);
      await analysis.getByRole("button",{name:"Análise completa"}).click();
      await analysis.locator("#desktopEngineStatus").getByText(/Stockfish 19 Lite/).waitFor();
      console.log("Desktop Linux: opção completa offline, consentimento recusado, busca cancelada e retorno ao Lite com executável inválido.");
    }
    await goToAppTab(page,"jogar");
    await page.locator('[data-m="2p"]').click();
    await page.locator('[data-group="4"]').click();
    for (const [from,to] of [["f2","f3"],["e7","e5"],["g2","g4"],["d8","h4"]]) {
      await page.locator('[data-square="'+from+'"]').click();
      await page.locator('[data-square="'+to+'"]').click();
    }
    await page.waitForFunction(()=>outcome?.w==="b");
    await page.evaluate(()=>historyWrites);
    await runtime.close();
    runtime=await launch();
    const reopened=await runtime.firstWindow();
    await reopened.waitForFunction(()=>typeof historyReady!=="undefined");
    await reopened.evaluate(()=>historyReady);
    assert.deepEqual(await reopened.evaluate(()=>H[0]?.mv),["f3","e5","g4","Qh4#"]);
    assert.equal(await reopened.evaluate(()=>window.open("https://lichess.org")===null),true);
    console.log("Desktop empacotado: Maia e Stockfish, partida offline, histórico na reabertura e isolamento do renderizador.");
  } finally {
    if (runtime) await runtime.close();
    await rm(profile,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
