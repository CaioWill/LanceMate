// SPDX-License-Identifier: AGPL-3.0-only
const {openPlayDestination,openWorkspace}=require("./navigation-helpers.cjs");
const assert = require('node:assert/strict');
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || 'playwright');

const url = process.env.LANCE_TEST_URL || 'http://127.0.0.1:3780/';

async function checkBoards(page, width, height, boardCount) {
  await page.setViewportSize({ width, height });
  const boards = await page.locator('#board, .arena-mini').evaluateAll(elements =>
    elements.map(element => {
      const cells = element.querySelectorAll(element.id === 'board' ? '[role="gridcell"]' : ':scope > i');
      const bounds = element.getBoundingClientRect();
      return [...cells].map(cell => {
        const rect = cell.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          inside: rect.top >= bounds.top - 1 && rect.left >= bounds.left - 1 &&
            rect.right <= bounds.right + 1 && rect.bottom <= bounds.bottom + 1
        };
      });
    })
  );
  assert.equal(boards.length, boardCount + 1);
  for (const [board, cells] of boards.entries()) {
    assert.equal(cells.length, 64);
    for (const [square, { width: w, height: h, inside }] of cells.entries()) {
      assert(w > 0 && Math.abs(w - h) <= 1 && inside,
        `${width}×${height}, tabuleiro ${board}, casa ${square}: ${w}×${h}, dentro=${inside}`);
    }
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LANCE_CHROMIUM,
    args: ['--no-sandbox']
  });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('dialog', dialog => dialog.accept());
    await openWorkspace(page,url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await openPlayDestination(page,"playOpenArena");
    const counts = await page.locator('#arenaCount option').evaluateAll(options => options.map(option => option.value));
    for (const count of [counts[0], counts.at(-1)]) {
      await page.locator('#arenaCount').selectOption(count);
      await page.locator('#arenaColors').selectOption('mix');
      await page.locator('#arenaStart').click();
      for (const [width, height] of [[320, 640], [640, 320], [800, 1100], [1100, 800], [1440, 900]]) {
        await checkBoards(page, width, height, Number(count));
      }
      await page.locator('[data-arena-index="1"]').click();
      await page.waitForFunction(() => arena.session.boards[arena.selected].human === 'b');
      await checkBoards(page, 320, 640, Number(count));
      const ranksAndFiles=await page.locator('.arena-mini').evaluateAll(boards=>boards.slice(0,2).map(board=>[
        [...board.querySelectorAll('[data-rank]')].map(cell=>cell.dataset.rank).join(''),
        [...board.querySelectorAll('[data-file]')].map(cell=>cell.dataset.file).join('')
      ]));
      assert.deepEqual(ranksAndFiles,[['87654321','abcdefgh'],['12345678','hgfedcba']]);
      await page.locator('#arenaStop').click();
    }
    console.log('Arena: 64 casas quadradas por tabuleiro em cinco tamanhos de janela e nas duas orientações de jogo.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
