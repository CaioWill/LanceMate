// SPDX-License-Identifier: AGPL-3.0-only
const assert = require('node:assert/strict');
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || 'playwright');

const url = process.env.LANCE_TEST_URL || 'http://127.0.0.1:3780/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LANCE_CHROMIUM,
    args: ['--no-sandbox']
  });
  try {
    // Playwright's temporary context keeps the benchmark away from user histories.
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    const result = await page.evaluate(async () => {
      const board = new Chess();
      let seed = 58063;
      while (board.history().length < 80 && !board.game_over()) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const legal = board.moves();
        board.move(legal[seed % legal.length]);
      }
      const entry = {
        m: 'bot', variant: 'bot', d: '12/12/2026, 12:00', playedAt: 1797076800000,
        r: 'Inacabada', mv: board.history(), fav: 0, c: 'w', opponent: 'Maia',
        time: '10 min', notes: { 4: 'Identificar a ameaça antes de mobilizar a peça.' }
      };
      const analysis = await analyzeGame(entry, TK, () => {}, 'rapid');
      if (!analysis || analysis.length !== entry.mv.length) throw Error('Análise incompleta');
      const { an, av, ...withoutAnalysis } = entry;
      const bytes = value => new TextEncoder().encode(JSON.stringify(value)).length;
      const sizes = [];
      for (const withAnalysis of [false, true]) {
        H = [];
        saveH();
        for (const count of [100, 500, 1000, 2000, 5000, 10000]) {
          const template = withAnalysis ? entry : withoutAnalysis;
          const previous = localStorage.getItem('lch');
          H = Array.from({ length: count }, (_, i) => ({ ...template, playedAt: template.playedAt - i * 60000 }));
          const start = performance.now();
          saveH();
          const saveMs = +(performance.now() - start).toFixed(2);
          const saved = localStorage.getItem('lch');
          sizes.push({
            withAnalysis, count, historyBytes: bytes(H),
            syncBytes: bytes({ history: { lch: H.map(({ an, av, ...game }) => game) } }),
            saveMs, savedGames: JSON.parse(saved).length, previousSnapshotKept: saved === previous
          });
        }
      }
      return {
        plies: entry.mv.length, evaluatedPlies: analysis.length,
        gameBytes: bytes(withoutAnalysis), analyzedGameBytes: bytes(entry), sizes
      };
    });
    assert.equal(result.plies, 80);
    assert(result.evaluatedPlies > 0);
    console.log(JSON.stringify({ browser: browser.version(), ...result }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
