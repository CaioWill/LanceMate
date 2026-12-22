// SPDX-License-Identifier: AGPL-3.0-only
async function goToAppTab(page,tab) {
  const menu=page.locator("#workspaceOptions:visible");
  const target=page.locator('#appNav [data-t="'+tab+'"]:visible');
  if (!await target.count()&&await menu.count()) await menu.click();
  await target.first().click();
}

async function openSettings(page) {
  const sidebar=page.locator("#settingsNav");
  const menu=page.locator("#workspaceOptions:visible[aria-expanded=false]");
  if (await menu.count()) await menu.click();
  if (await sidebar.isVisible()) return sidebar.click();
  if (!await page.locator("#moreSettings").isVisible()) await goToAppTab(page,"more");
  return page.locator("#moreSettings").click();
}

async function openHistory(page) {
  const history=page.locator("#analysisHistory");
  if (!await history.isVisible()) await goToAppTab(page,"analysis");
  return history.click();
}

async function openPlayDestination(page,buttonId) {
  const button=page.locator("#"+buttonId);
  if (!await button.isVisible()) await goToAppTab(page,"jogar");
  return button.click();
}

async function openWorkspace(page,url) {
  await page.goto(url);
  await page.waitForFunction(()=>typeof historyReady!=="undefined");
  await page.evaluate(()=>historyReady);
  if (await page.locator("#welcomeOffline").isVisible()) await page.locator("#welcomeOffline").click();
  if (await page.locator("#welcomeSkip").isVisible()) await page.locator("#welcomeSkip").click();
  await page.locator("#welcomePanel").waitFor({state:"hidden"});
}

async function openLearnSection(page,section) {
  const button=page.locator('#learnMenu [data-section="'+section+'"]');
  if (!await button.isVisible()) {
    const mode=["curriculum","training"].includes(section)?"path":"explore";
    await page.locator('#learnMenu .tabs [data-learn-mode="'+mode+'"]').click();
    await page.waitForFunction(mode=>learnMode===mode,mode);
  }
  return button.click();
}

module.exports={goToAppTab,openLearnSection,openSettings,openHistory,openPlayDestination,openWorkspace};
