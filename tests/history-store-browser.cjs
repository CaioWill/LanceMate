// SPDX-License-Identifier: AGPL-3.0-only
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || 'playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LANCE_CHROMIUM,
    args: ['--no-sandbox']
  });
  try {
    const context = await browser.newContext();
    const source = await readFile(require.resolve('../app/core/history-store.js'), 'utf8');
    // Use a dedicated origin with no app or service worker and no existing user data.
    const url = 'https://history-test.invalid/';
    await context.route(url, route => route.fulfill({contentType: 'text/html', body: '<!doctype html>'}));
    async function newTab() {
      const page = await context.newPage();
      await page.goto(url);
      await page.addScriptTag({content: source});
      await page.evaluate(async () => { window.store = new HistoryStore(await openHistoryDatabase()); });
      return page;
    }

    const first = await newTab();
    const legacy = await first.evaluate(() => {
      const game = {
        m: 'bot', mv: ['e4', 'e5', 'Nf3', 'Nc6'], fav: 1, notes: {2: 'Proteção ♞'},
        ratingAfter: {me: 900, n: 1}, an: [{san: 'e4', from: 'e2', to: 'e4'}]
      };
      const games = Array.from({length: 10000}, (_, i) => ({...game, playedAt: 1730000000000 - i}));
      const raw = JSON.stringify(games);
      localStorage.setItem('lch', raw);
      return raw;
    });
    const second = await newTab();
    const load = page => page.evaluate(() => store.migrate(() => JSON.parse(localStorage.getItem('lch'))));
    await Promise.all([load(first), load(second)]);
    const initial = await first.evaluate(() => store.snapshot());
    assert.equal(initial.revision, 0);
    assert.deepEqual(initial.entries.map(({game}) => game), JSON.parse(legacy));
    assert.equal(await second.evaluate(() => localStorage.getItem('lch')), legacy);
    const light = await first.evaluate(() => store.snapshot({includeAnalysis:false}));
    assert.equal(light.revision,initial.revision);
    assert.equal(light.entries.length,10000);
    assert(light.entries.every(({game})=>!Object.hasOwn(game,'an')));
    const firstPage = await first.evaluate(() => store.page(50));
    assert.deepEqual(firstPage.entries, light.entries.slice(0, 50));
    assert.equal(firstPage.next, initial.entries[49].id);
    const following = await second.evaluate(before => store.page(50, before), firstPage.next);
    assert.deepEqual(following.entries, light.entries.slice(50, 100));
    assert.deepEqual(await first.evaluate(before => store.page(50, before), initial.entries.at(-1).id),
      {entries: [], next: null});
    assert.deepEqual(await first.evaluate(()=>store.numberedPage(50,500)),
      {total:10000,page:199,entries:light.entries.slice(-50)});
    assert.deepEqual(await first.evaluate(()=>store.numberedPage(50,0,51)),
      {total:10051,page:0,entries:[]});
    assert.deepEqual(await first.evaluate(()=>store.numberedPage(50,1,51)),
      {total:10051,page:1,entries:light.entries.slice(0,49)});
    assert.deepEqual(await first.evaluate(()=>store.numberedPage(50,2,51)),
      {total:10051,page:2,entries:light.entries.slice(49,99)});

    const latest = initial.entries[0].id;
    await Promise.all([
      first.evaluate(id => store.patch(id, {fav: 0}, {notes: {1: 'Peão central'}}), latest),
      second.evaluate(id => store.patch(id, {mine: 'b'}, {notes: {3: 'Desenvolvimento'}}), latest)
    ]);
    const afterEdit = await first.evaluate(() => store.snapshot());
    assert.equal(afterEdit.revision, 2);
    assert.equal(afterEdit.entries[0].game.fav, 0);
    assert.equal(afterEdit.entries[0].game.mine, 'b');
    assert.deepEqual(afterEdit.entries[0].game.an,initial.entries[0].game.an);
    assert.deepEqual(afterEdit.entries[0].game.notes, {...initial.entries[0].game.notes, 1: 'Peão central', 3: 'Desenvolvimento'});
    assert.deepEqual(afterEdit.entries.slice(1), initial.entries.slice(1));

    await Promise.all([
      first.evaluate(() => store.append({m: '2p', mv: ['d4']})),
      second.evaluate(() => store.append({m: '2p', mv: ['c4']}))
    ]);
    await assert.rejects(first.evaluate(() => store.replace([], 2)), /History changed in another session/);
    const beforeAbort = await second.evaluate(() => store.snapshot());
    assert.equal(beforeAbort.entries.length, 10002);
    assert.deepEqual(beforeAbort.entries.slice(0, 2).map(({game}) => game.mv[0]).sort(), ['c4', 'd4']);
    assert.deepEqual(await second.evaluate(before => store.page(50, before), firstPage.next), following);

    // The first insert and the clear must roll back when a subsequent write cannot be cloned.
    await assert.rejects(first.evaluate(revision => store.replace([
      {bad: () => {}}, {mv: ['e4']}
    ], revision), beforeAbort.revision), /could not be cloned/);
    await first.close();
    const reopened = await newTab();
    await reopened.evaluate(() => store.migrate(() => { throw new Error('Legacy migration ran again'); }));
    assert.deepEqual(await reopened.evaluate(() => store.snapshot()), beforeAbort);

    const afterDelete = await reopened.evaluate(id => store.remove(id), latest);
    const withoutLatest = await reopened.evaluate(() => store.snapshot());
    assert.deepEqual(withoutLatest.entries, beforeAbort.entries.filter(entry => entry.id !== latest));
    assert.equal(await reopened.evaluate(id => historyRequest(store.database.transaction("analyses").objectStore("analyses").get(id)),latest),undefined);
    await assert.rejects(second.evaluate(id => store.patch(id, {fav: 1}), latest), /History game no longer exists/);
    await assert.rejects(second.evaluate(id => store.remove(id), latest), /History game no longer exists/);
    await reopened.evaluate(revision => store.replace([{m: '2p', mv: ['a3']}], revision), afterDelete.revision);
    const replaced = await reopened.evaluate(() => store.snapshot());
    assert.deepEqual(replaced.entries.map(({game}) => game.mv), [['a3']]);
    assert.equal(await reopened.evaluate(() => historyRequest(store.database.transaction("analyses").objectStore("analyses").count())),0);
    assert.equal(await reopened.evaluate(() => localStorage.getItem('lch')), legacy);

    // Reuse a fresh browser context so the retry exercises the first migration.
    const retry = await browser.newContext();
    const page = await retry.newPage();
    await retry.route(url, route => route.fulfill({body: '<!doctype html>', contentType: 'text/html'}));
    await page.goto(url);
    await page.addScriptTag({content: source});
    assert.deepEqual(await page.evaluate(async () => {
      const store = new HistoryStore(await openHistoryDatabase());
      let rolledBack = false;
      try { await store.migrate(() => [{bad: () => {}}, {mv: ['Nf3']}]); }
      catch (error) { rolledBack = error.name === 'DataCloneError'; }
      const empty = await store.snapshot();
      await store.migrate(() => [{mv: ['e4']}]);
      return [rolledBack, empty.entries.length, (await store.snapshot()).entries.map(({game}) => game.mv)];
    }), [true, 0, [['e4']]]);

    const previous = await browser.newContext();
    await previous.route(url, route => route.fulfill({body:'<!doctype html>',contentType:'text/html'}));
    const legacyTab=await previous.newPage();
    await legacyTab.goto(url);
    await legacyTab.addScriptTag({content:source});
    const savedGame={mv:['c4'],notes:{0:'Nota ♟'},drills:{0:{level:1}},fav:1,an:[{san:'c4'}],av:5};
    await legacyTab.evaluate(async game=>{
      const request=indexedDB.open(HISTORY_DATABASE,1);
      request.onupgradeneeded=()=>{
        request.result.createObjectStore('games',{keyPath:'id',autoIncrement:true}).add({id:73,game});
        const state=request.result.createObjectStore('state');
        state.put(9,'revision');
        state.put({values:{lch:[game]}},'syncRecovery');
      };
      const database=await historyRequest(request);
      database.onversionchange=()=>database.close();
    },savedGame);
    const migrated=await legacyTab.evaluate(async()=>{
      const store=window.v2=new HistoryStore(await openHistoryDatabase());
      const light=await store.snapshot({includeAnalysis:false});
      const full=await store.snapshot();
      return {light,full,recovery:await store.recovery()};
    });
    const {an,av,...original}=savedGame;
    assert.deepEqual(migrated,{light:{revision:9,entries:[{id:73,game:original}]},
      full:{revision:9,entries:[{id:73,game:savedGame}]},recovery:{values:{lch:[savedGame]}}});
    const nextAnalysis=[{san:'c4',cls:1}];
    const after=await legacyTab.evaluate(async an=>{
      await v2.patch(73,{an});
      return (await v2.snapshot()).entries[0].game;
    },nextAnalysis);
    assert.deepEqual(after,{...savedGame,an:nextAnalysis});

    const beta59 = await browser.newContext();
    await beta59.route(url, route => route.fulfill({body:'<!doctype html>',contentType:'text/html'}));
    const beta59Tab=await beta59.newPage();
    await beta59Tab.goto(url);
    await beta59Tab.addScriptTag({content:source});
    const beta59Result=await beta59Tab.evaluate(async()=>{
      const request=indexedDB.open(HISTORY_DATABASE,2);
      request.onupgradeneeded=()=>{
        const games=request.result.createObjectStore('games',{keyPath:'id',autoIncrement:true});
        games.add({id:9,game:{mv:['d4'],lanMatch:'sala-antiga',ratingAfter:{me:1320,n:52}}});
        games.add({id:10,game:{mv:['e4'],ratingAfter:{me:1100,n:30}}});
        request.result.createObjectStore('state').put(17,'revision');
        request.result.createObjectStore('analyses').put({an:[{san:'d4'}],av:5},9);
      };
      (await historyRequest(request)).close();
      const store=new HistoryStore(await openHistoryDatabase());
      return {
        version:store.database.version, full:await store.snapshot(), rating:await store.latestRating(),
        oldRoom:await store.hasLanMatch('sala-antiga'), unknownRoom:await store.hasLanMatch('outra-sala')
      };
    });
    assert.deepEqual(beta59Result,{
      version:4, full:{revision:17,entries:[
        {id:10,game:{mv:['e4'],ratingAfter:{me:1100,n:30}}},
        {id:9,game:{mv:['d4'],lanMatch:'sala-antiga',ratingAfter:{me:1320,n:52},an:[{san:'d4'}],av:5}}
      ]}, rating:{me:1320,n:52},oldRoom:true,unknownRoom:false
    });
    console.log('IndexedDB: 10.000 partidas, migrações v1 e v2 para v4, índices de rating e LAN, concorrência e rollback.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
