// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert = require("node:assert/strict");
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || "playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.LANCE_CHROMIUM, args: ["--no-sandbox"] });
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 650 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const languages = ["pt-BR", "en", "es"];
    const titles = ["Relógio presencial", "In-person clock", "Reloj presencial"];
    const descriptions = ["Dois mostradores em tela cheia", "Two full-screen clock faces", "Dos relojes a pantalla completa"];
    const expired = [/Tempo esgotado/, /Time expired/, /Tiempo agotado/];
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      let logicalTime = 0, wallTime = 0, hidden = false;
      const originalDate = Date.now();
      Date.now = () => originalDate + wallTime;
      Object.defineProperty(performance, "now", { value: () => logicalTime });
      Object.defineProperty(document, "hidden", { get: () => hidden });
      window.advanceClock = (ms, slept) => {
        wallTime += ms;
        if (!slept) logicalTime += ms;
      };
      window.clockVisibility = state => {
        hidden = state;
        document.dispatchEvent(new Event("visibilitychange"));
      };
    });
    await openWorkspace(page,process.env.LANCE_TEST_URL || "http://127.0.0.1:3780/");
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await context.setOffline(true);
    for (const [index, language] of languages.entries()) {
      await page.reload();
      await openSettings(page);
      const languageSelect = page.locator('[data-pref="language"]');
      await languageSelect.selectOption(language);
      await page.locator('[data-t="jogar"]').click();
      const launcher = page.locator("#openPhysicalClock");
      assert.equal(await launcher.getAttribute("id"), "openPhysicalClock");
      assert(await page.getByRole("button", { name: titles[index] + " " + descriptions[index], exact: true }).isVisible());
      await launcher.tap();
      const dialog = page.getByRole("dialog", { name: titles[index] });
      const config = dialog.locator("#physicalClockSetup");
      await config.locator("#physicalClockPreset").selectOption("classical");
      assert.equal(await config.locator("fieldset").count(), 2);
      await config.locator("#physicalClockAdd").tap();
      assert.equal(await config.locator("fieldset").count(), 3);
      await config.locator("#physicalClockRemove").tap();
      assert.equal(await config.locator("fieldset").count(), 2);
      await config.locator("#physicalClockRemove").tap();
      await config.locator("#physicalClockMode").selectOption("delay");
      await config.locator('input[name="white"]').fill("2");
      await config.locator('input[name="black"]').fill("4");
      await config.locator('input[name="extra"]').fill("1");
      await config.locator("button[type=submit]").tap();
      const pad = side => dialog.locator('[data-clock-side="' + side + '"]');
      const time = side => pad(side).locator("time").textContent();
      const run = dialog.locator("#physicalClockRun");
      await run.press("Enter");
      await page.evaluate(() => {
        advanceClock(800);
        document.querySelector('[data-clock-side="0"]').click();
        document.querySelector('[data-clock-side="0"]').click();
      });
      assert.equal(await pad(1).getAttribute("aria-disabled"), "false");
      assert.equal(await time(0), language === "en" ? "0:02.0" : "0:02,0");
      await page.setViewportSize({ width: 650, height: 320 });
      const inBounds = await dialog.evaluate(node => {
        const box = node.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
      });
      assert(inBounds);
      await run.tap();
      await dialog.locator("#physicalClockAdjustPanel summary").tap();
      const adjustment = dialog.locator("#physicalClockAdjust");
      await adjustment.locator('input[name="black"]').fill("-1");
      await adjustment.locator("button[type=submit]").tap();
      assert.equal(await time(1), language === "en" ? "0:03.0" : "0:03,0");
      await dialog.locator("#physicalClockClose").tap();
      await page.evaluate(() => advanceClock(60000));
      await page.locator("#openPhysicalClock").tap();
      assert.equal(await time(1), language === "en" ? "0:03.0" : "0:03,0");
      await run.tap();
      await page.evaluate(() => {
        clockVisibility(true);
        advanceClock(4000, true);
        clockVisibility(false);
      });
      assert.match(await dialog.locator("#physicalClockStatus").textContent(), expired[index]);
      assert.equal(await time(1), "0:00");
      assert(await run.isDisabled());
      await page.setViewportSize({ width: 320, height: 650 });
    }
    assert.deepEqual(errors, []);
    console.log("Relógio presencial offline: três idiomas, toque e teclado, pausa, ajuste, rotação de viewport e suspensão simulada.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
