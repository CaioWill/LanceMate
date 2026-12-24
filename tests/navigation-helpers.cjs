// SPDX-License-Identifier: AGPL-3.0-only
async function goToAppTab(page,tab) {
  const menu=page.locator("#workspaceOptions:visible");
  const target=page.locator('#appNav [data-t="'+tab+'"]:visible');
  if (!await target.count()&&await menu.count()) await menu.click();
  await target.first().click();
}

// section: the subject of the list to open, by the id of its title ("settingsAccount").
async function openSettings(page,section) {
  await openSettingsList(page);
  if (section) await openSettingsSection(page,section);
}
const openSettingsSection=async(page,section)=>{
  if (await page.locator('.settings-layout[data-view="page"]').count()) await page.evaluate(()=>window.lanceNativeBack());
  await page.locator('[data-settings-target="'+section+'"]').click();
};
async function openSettingsList(page) {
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
  await button.click();
  // Each lesson folds its actions away; tests that use several keep them all open.
  if (section==="curriculum") await openLessons(page);
  // The plan shows one next step and folds the rest; tests that use the rest keep it open.
  if (section==="training") {
    await page.waitForFunction(()=>document.querySelector("#tutorMore"));
    await page.evaluate(()=>["tutorToday","tutorMore"].forEach(id=>{tutorOpenSections.add(id);document.getElementById(id).open=true;}));
  }
}

async function openLessons(page) {
  await page.evaluate(()=>document.querySelectorAll("details.curriculum-unit").forEach(unit=>{unit.open=true;lessonsOpen.add(unit.dataset.curriculum);}));
}

// In its usual corner the round button hides where it would cover something (screens-browser.cjs looks at that).
// Someone who chose a corner always sees it: tests about its size, touch and drag start from there.
// Giving up shows the result, like any other end; the next game starts from there.
async function giveUpGame(page) {
  await page.locator("#abandonGame").click();
  await page.locator("#confirmLeave").click();
  await page.waitForFunction(()=>outcome||!matchOpen);
  if (await page.evaluate(()=>matchOpen)) await page.locator("#newOptions").click();
  await page.waitForFunction(()=>!matchOpen);
}
async function chooseQuickCorner(page) {
  await page.evaluate(()=>{for(const way of ["portrait","landscape"])quickPlayPositions[way]??=[1,1];placeQuickPlay();});
}

// Answers "yes" to every question of the app, as a person who is sure would.
async function acceptQuestions(page) {
  const watch=()=>{
    if (window.lanceQuestions) return;
    window.lanceQuestions=[];
    new MutationObserver(()=>{
      const question=document.querySelector("dialog.app-ask[open]");
      if (question) {window.lanceQuestions.push(question.getAttribute("aria-label"));question.querySelector(".main").click();}
    }).observe(document,{childList:true,subtree:true});
  };
  await page.addInitScript(watch);await page.evaluate(watch);
}

module.exports={acceptQuestions,giveUpGame,chooseQuickCorner,openLessons,goToAppTab,openLearnSection,openSettings,openSettingsSection,openHistory,openPlayDestination,openWorkspace};
