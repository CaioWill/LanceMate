// SPDX-License-Identifier: AGPL-3.0-only
const {goToAppTab,openHistory,openSettings,openWorkspace,openLearnSection}=require("./navigation-helpers.cjs");
const assert = require('node:assert/strict');
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || 'playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LANCE_CHROMIUM,
    args: ['--no-sandbox']
  });
  try {
    const context = await browser.newContext({viewport: {width: 390, height: 840}});
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.analysisReads=0;
      window.gameAnalysisReads=0;
      window.allGamesReads=0;
      window.cursorValues=0;
      const value=Object.getOwnPropertyDescriptor(IDBCursorWithValue.prototype,'value');
      Object.defineProperty(IDBCursorWithValue.prototype,'value',{
        ...value,get() {
          if (this.source.name==='games') window.cursorValues++;
          return value.get.call(this);
        }
      });
      const get=IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get=function(key) {
        if (this.name==='analyses') window.gameAnalysisReads++;
        return get.call(this,key);
      };
      const getAll=IDBObjectStore.prototype.getAll;
      IDBObjectStore.prototype.getAll=function(...args) {
        if (this.name==='analyses') window.analysisReads++;
        if (this.name==='games') window.allGamesReads++;
        return getAll.apply(this,args);
      };
      if (localStorage.getItem('lch')) return;
      const games = Array.from({length: 10003}, (_, i) => ({
        m: '2p', variant: 'pgn', r: 'Importada', d: 'Data não informada',
        players: ['Partida ' + (i+1), 'Visitante'], mv: ['e4', 'e5'], fav: 0
      }));
      games.at(-1).an=[{san:'e4'},{san:'e5'}];
      games.at(-1).av=5;
      games.at(-1).ratingAfter={me:1420,n:71};
      games[1].ratingAfter={me:900,n:1};
      localStorage.setItem('lch', JSON.stringify(games));
    });
    await openWorkspace(page,process.env.LANCE_TEST_URL || 'http://127.0.0.1:3780/');
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.evaluate(() => historyReady);
    assert.deepEqual(await page.evaluate(()=>[H.length,window.allGamesReads,window.analysisReads,basicHistoryReady,analysesReady,RT.me]),
      [50,0,0,false,false,1420]);
    await page.evaluate(()=>{
      const original=historyStore.analysesFor.bind(historyStore);
      historyStore.analysesFor=()=>{
        historyStore.analysesFor=original;
        return Promise.reject(new DOMException('Leitura indisponível','AbortError'));
      };
    });
    await openHistory(page);
    await page.locator('#hl').getByText('Não foi possível abrir as análises salvas.').waitFor();
    await page.locator('#hl').getByRole('button',{name:'Tentar novamente'}).click();
    await page.locator('.history-item').first().waitFor();
    assert.deepEqual(await page.evaluate(()=>[window.analysisReads,window.gameAnalysisReads,analysesReady,H.at(-1).an]),
      [0,50,false,undefined]);
    assert.deepEqual(await page.evaluate(()=>[H.length,window.allGamesReads,basicHistoryReady]),[50,0,false]);
    assert.equal(await page.locator('.history-item').count(), 50);
    assert.equal(await page.locator('#historyRange').textContent(), 'Partidas 1 a 50 de 10003');
    assert(await page.locator('#historyPrevious').isDisabled());
    const beforeNext=await page.evaluate(()=>window.cursorValues);
    await page.locator('#historyNext').click();
    await page.waitForFunction(()=>document.querySelector('#historyRange')?.textContent==='Partidas 51 a 100 de 10003');
    assert.equal(await page.evaluate(()=>window.cursorValues),beforeNext+50);
    assert(await page.locator('#historyRange').evaluate(element => document.activeElement === element));
    await page.locator('#historyJump input').fill('201');
    await page.locator('#historyJump button').click();
    await page.waitForFunction(()=>document.querySelectorAll('.history-item').length===3);
    assert.equal(await page.evaluate(()=>window.cursorValues),beforeNext+53);
    assert.deepEqual(await page.evaluate(()=>[window.analysisReads,window.gameAnalysisReads,historyPageGames.at(-1).an[0].san]),[0,103,'e4']);
    assert.equal(await page.locator('#historyRange').textContent(), 'Partidas 10001 a 10003 de 10003');
    assert(await page.locator('#historyNext').isDisabled());
    const final = page.locator('.history-item').last();
    assert.match(await final.textContent(), /Partida 10003/);
    await final.getByRole('button', {name: 'Favorito'}).click();
    await page.waitForFunction(()=>document.querySelector('.history-item:last-child .st')?.getAttribute('aria-pressed')==='true');
    await final.locator('.history-open').click();
    assert.deepEqual(await page.evaluate(() => [R.g.players[0],R.an[0].san]), ['Partida 10003','e4']);
    await openHistory(page);
    await page.locator('[data-history-fold=evolution] > summary').click();
    await page.locator('#historyLoadStats').click();
    await page.locator('#statsPeriod').waitFor();
    assert.deepEqual(await page.evaluate(()=>[window.allGamesReads,window.analysisReads,basicHistoryReady]),[1,0,true]);
    await page.locator('#historyLoadProfile').click();
    await page.locator('#hl').getByRole('heading',{name:'Meus erros'}).waitFor();
    assert.deepEqual(await page.evaluate(()=>[window.analysisReads,analysesReady]),[1,true]);
    assert.equal(await page.locator('#historyRange').textContent(), 'Partidas 10001 a 10003 de 10003');
    await page.evaluate(()=>historyWrites);
    await page.reload();
    await page.evaluate(()=>historyReady);
    await openHistory(page);
    await page.locator('.history-item').first().waitFor();
    await page.locator('#historyJump input').fill('201');
    await page.locator('#historyJump button').click();
    await page.waitForFunction(()=>document.querySelector('#historyRange')?.textContent==='Partidas 10001 a 10003 de 10003');
    assert.equal(await page.evaluate(() => historyPageGames.at(-1).fav),1);
    await page.evaluate(() => {
      const patch = historyStore.patch;
      historyStore.patch = async () => { throw new DOMException('Quota simulada', 'QuotaExceededError'); };
      window.restoreStorageForTest = () => { historyStore.patch = patch; };
    });
    await final.getByRole('button', {name: 'Favorito'}).click();
    await page.waitForFunction(() => document.querySelector('#historyWriteStatus').textContent.includes('histórico não foi salvo'));
    assert.deepEqual(await page.evaluate(async () => [
      historyPageGames.at(-1).fav, (await historyStore.snapshot()).entries.at(-1).game.fav, JSON.parse(localStorage.getItem('lch')).at(-1).fav
    ]), [0, 1, 0]);
    await page.evaluate(() => window.restoreStorageForTest());
    await page.locator('#retryHistoryWrite').click();
    await page.locator('#historyWriteStatus').waitFor({state: 'hidden'});
    assert.equal(await page.evaluate(async () => (await historyStore.snapshot()).entries.at(-1).game.fav), 0);
    const other = await context.newPage();
    await other.goto(page.url());
    await other.evaluate(()=>historyReady);
    await openSettings(page,"settingsAccount");
    await page.locator('#backupOpen').click();
    await page.locator('#localImport').setInputFiles({
      name: 'backup.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({app: 'Lance Certo', format: 1, values: {lch: []}}))
    });
    await page.locator('dialog[open]').waitFor();
    await other.evaluate(()=>addHistoryGame({m:'2p',mv:['d4'],d:'Teste',r:'Empate'}));
    await page.locator('dialog[open] button[value="restore"]').click();
    await page.waitForFunction(()=>document.querySelector('#fileStatus').textContent.includes('mudou em outra sessão'));
    assert.equal(await page.evaluate(async () => (await savedHistory()).entries.length), 10004);
    await other.close();
    await page.bringToFront();
    await openHistory(page);
    // Reopening History keeps the selected page and reads the other tab's change.
    await page.waitForFunction(()=>document.querySelector('#historyRange')?.textContent==='Partidas 10001 a 10004 de 10004');
    const removeButton=final.getByRole('button',{name:'Excluir partida'});
    await final.locator('.history-dots').click();
    await removeButton.click();
    const dialog=page.getByRole('dialog',{name:'Excluir esta partida?'});
    assert.match(await dialog.textContent(),/Partida 10003/);
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    // The close handler restores focus and removes the dialog after it stops being visible.
    await page.locator('#historyDeleteCancel').waitFor({state:'detached'});
    assert(await removeButton.evaluate(button=>document.activeElement===button));
    assert.equal(await page.evaluate(async () => (await savedHistory()).entries.length),10004);

    await page.evaluate(()=>{
      const remove=historyStore.remove;
      historyStore.remove=async()=>{throw new DOMException('Falha simulada','AbortError');};
      window.restoreDeleteForTest=()=>{historyStore.remove=remove;};
    });
    await removeButton.click();
    await dialog.getByRole('button',{name:'Excluir partida'}).click();
    await page.locator('#historyDeleteStatus').getByText(/Não foi possível excluir/).waitFor();
    assert.equal(await page.evaluate(async () => (await savedHistory()).entries.at(-1).game.players[0]),'Partida 10003');
    await page.evaluate(()=>window.restoreDeleteForTest());
    await dialog.getByRole('button',{name:'Excluir partida'}).click();
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.locator('#scan').textContent(),'Partida excluída do histórico.');
    assert.match(await final.textContent(),/Partida 10002/);
    assert.equal(await page.evaluate(async () => (await savedHistory()).entries.length),10003);
    await page.reload();
    await page.evaluate(()=>historyReady);
    await openHistory(page);
    await page.locator('.history-item').first().waitFor();
    assert.deepEqual(await page.evaluate(async () => [
      (await historyStore.numberedPage(50,200)).entries.at(-1).game.players[0], JSON.parse(localStorage.getItem('lch')).at(-1).players[0]
    ]),['Partida 10002','Partida 10003']);
    await page.evaluate(async()=>{
      writeSaved('lcr',{me:1400,n:71});
      await addHistoryGame({m:'bot',d:'Teste de rating',r:'Empate',mv:['d4'],ratingAfter:{me:1436,n:72}});
      await hist();
    });
    await page.locator('.history-dots').first().click();
    await page.locator('.history-item').first().getByRole('button',{name:'Excluir partida'}).click();
    await dialog.getByRole('button',{name:'Excluir partida'}).click();
    await dialog.waitFor({state:'hidden'});
    await page.reload();
    await page.evaluate(()=>historyReady);
    assert.deepEqual(await page.evaluate(()=>RT),{me:1436,n:72});
    await page.evaluate(async()=>{
      const day=86400000;
      const games=Array.from({length:10003},(_,i)=>({
        m:"2p",variant:"pgn",mine:i<60?"":"w",r:"Empate",d:"Amostra "+i,mv:["e4"],
        playedAt:Date.now()-i*day,fav:0,av:i>=60&&i<75?4:5,
        an:[{san:"e4",cls:5,theme:"material",drop:10,b:{from:"d2",to:"d4",san:"d4"}}]
      }));
      games[75].variant="prova";
      games[76].an=[];
      Object.assign(games[77],{
        initialFen:"8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 12 7",mv:["Ka5"],
        an:[{san:"Ka5",from:"b5",to:"a5",cls:6,theme:"material",drop:20,source:STOCKFISH_SOURCE,sure:1, // the plan only uses mistakes already checked
          b:{from:"d4",to:"b4",san:"Tb4"}}]
      });
      // A larger drop outside the daily sample still participates in the explicitly requested exercise.
      games[120].an[0].drop=90;
      await historyStore.replace(games,await historyStore.revision());
    });
    await page.reload();
    await page.evaluate(()=>historyReady);
    await openLearnSection(page,"training");
    await page.locator('#trainingMinutes').waitFor();
    assert.deepEqual(await page.evaluate(()=>[
      H.length,window.allGamesReads,window.analysisReads,window.gameAnalysisReads,trainingHistoryGames.length,
      trainingHistoryGames[0]?.d,trainingHistoryGames.at(-1)?.d
    ]),[50,0,0,21,20,"Amostra 77","Amostra 96"]);
    assert.equal(await page.evaluate(()=>trainingEvidence(trainingHistoryGames).count),20);
    await page.locator('#trainingLucena').click();
    await page.locator('#curriculumReturn').click();
    assert.deepEqual(await page.evaluate(()=>[R.g.d,R.idx]),["Amostra 77",1]);
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"training");
    // The next step comes from the daily sample: the whole history is not read again to choose it.
    assert.equal(await page.evaluate(()=>window.analysisReads),0);
    // The search looks at every game, keeps the field in use while typing, and counts what it found.
    await openHistory(page);
    await page.locator('#historySearch').click();
    const typed=Date.now();
    await page.locator('#historySearch').pressSequentially('amostra 9001');
    await page.waitForFunction(()=>document.querySelector('#historyFilterStatus')?.textContent==='1 de 10003 partidas');
    console.log('busca em 10.003 partidas:',Date.now()-typed,'ms');
    assert.deepEqual(await page.evaluate(()=>[document.activeElement.id,historySearch,historyPageGames.map(game=>game.d),document.querySelectorAll('.history-item').length]),['historySearch','amostra 9001',['Amostra 9001'],1]);
    await page.locator('#historySearch').fill('nada disso');
    await page.waitForFunction(()=>document.querySelector('#historyFilterStatus')?.textContent==='Nenhuma partida encontrada.');
    await page.locator('#historySearch').fill('amostra 90');
    await page.waitForFunction(()=>document.querySelector('#historyFilterStatus')?.textContent==='111 de 10003 partidas');
    // At the end of the list the next page is right there.
    await page.locator('[data-history-step="1"]').click();
    await page.waitForFunction(()=>document.querySelector('#historyRange')?.textContent==='Partidas 51 a 100 de 111');
    await page.locator('#historySearch').fill('');
    await page.waitForFunction(()=>document.querySelector('#historyRange')?.textContent==='Partidas 1 a 50 de 10003');
    console.log('Histórico offline: 10.003 partidas, revisão, favoritos e exclusão seletiva com cancelamento, falha e recarga.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
