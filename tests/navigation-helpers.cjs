// SPDX-License-Identifier: AGPL-3.0-only
// One option of the three dots of the game or of the review.
async function chooseBoardOption(page,id) {
  await page.locator("#workspaceOptions").click();
  await page.locator('.game-menu [data-for="'+id+'"]').click();
}

// From "my analysis" back to the review of the tutor; when already there, there is nothing to tap.
async function backToTutorReview(page) {
  await page.waitForFunction(()=>tab==="rev"&&Boolean(R));
  if (await page.evaluate(()=>R.self)) await page.locator("#engineReview").click();
}

async function goToAppTab(page,tab) {
  await closeEndCard(page,false);
  const menu=page.locator("#workspaceOptions:visible");
  const target=page.locator('#appNav [data-t="'+tab+'"]:visible');
  // In a game and in a review the three dots are of the board: going somewhere else asks the same question as the arrow at the top.
  if (!await target.count()&&await page.evaluate(()=>["game","review"].includes(document.body.dataset.focusView))) return page.evaluate(tab=>openShellDestination(tab),tab);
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
  if (await page.evaluate(()=>["game","review"].includes(document.body.dataset.focusView))) await page.evaluate(()=>openShellDestination("more"));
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
  // With an account already open the app first looks for the progress; these tests do not wait for it.
  if (await page.locator("#welcomeNoWait").isVisible()) await page.locator("#welcomeNoWait").click({timeout:3000}).catch(()=>{});
  if (await page.locator("#welcomeSkip").isVisible()) await page.locator("#welcomeSkip").click();
  await page.locator("#welcomePanel").waitFor({state:"hidden"});
}

async function openLearnSection(page,section) {
  // The plan has its own button in the heading, on both tabs. The rest is in Explorar.
  const button=section==="training"?page.locator('#learnMenu .learnhead [data-learn-action="plan"]'):page.locator('#learnMenu .explorelist [data-section="'+section+'"]');
  if (!await button.isVisible()) {
    const mode="explore";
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
  if (await page.evaluate(()=>Boolean(boardCard.key))) {await page.waitForTimeout(400);await page.locator(".board-card-close").click();}
  if (await page.evaluate(()=>matchOpen)) await page.locator("#newOptions").click();
  await page.waitForFunction(()=>!matchOpen);
}
// The card of the end stands over the page until it is closed.
async function closeEndCard(page,must=true) {
  if (must) await page.waitForFunction(()=>boardCard.key);
  else if (!await page.evaluate(()=>Boolean(boardCard.key))) return;
  await page.waitForTimeout(400);
  await page.locator(".board-card-close").click();
}
// What is done to the board in a game: a button in sight, or inside the three dots when the device stands.
async function gameTool(page,id) {
  const button=page.locator(id);
  if (await button.isVisible()) return button.click();
  await page.locator("#workspaceOptions").click();
  await page.waitForTimeout(400); // a window ignores the second touch of a double tap
  await page.locator('.game-menu [data-for="'+id.slice(1)+'"]').click();
}
async function chooseQuickCorner(page) {
  await page.evaluate(()=>{for(const way of ["portrait","landscape"])quickPlayPositions[way]??=[1,1];placeQuickPlay();});
}

// Online opens straight from its row. With rooms, the part of rooms and codes is already unfolded.
async function openOnlineRooms(page) {
  await page.evaluate(()=>{const kept=document.querySelector("#roomOptions");if (kept) kept.open=true;onlineRoom.privateOptions=true;});
  await page.locator('#playSetup [data-network="online"]').click();
}

// Answers "yes" to every question of the app, as a person who is sure would; or "no" to every one.
async function acceptQuestions(page,yes=true) {
  const watch=yes=>{
    if (window.lanceQuestions) return;
    window.lanceQuestions=[];
    new MutationObserver(()=>{
      const question=document.querySelector("dialog.app-ask[open]");
      if (question) {window.lanceQuestions.push(question.getAttribute("aria-label"));question.querySelector(yes?".main":"button:not(.main)").click();}
    }).observe(document,{childList:true,subtree:true});
  };
  await page.addInitScript(watch,yes);await page.evaluate(watch,yes);
}

// Closes the card of a solved exercise with its ×, as who wants to look at the page does. puzzle-alternatives checks the card itself.
async function closeLessonCards(page) {
  const watch=()=>{
    if (window.lanceLessonCards) return;
    window.lanceLessonCards=true;
    new MutationObserver(()=>{if (typeof boardCard!=="undefined"&&boardCard.key==="lesson") document.querySelector("#boardCard[open] .board-card-close")?.click();}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
  };
  await page.addInitScript(watch);await page.evaluate(watch);
}

module.exports={backToTutorReview,closeEndCard,chooseBoardOption,gameTool,closeLessonCards,openOnlineRooms,acceptQuestions,giveUpGame,chooseQuickCorner,openLessons,goToAppTab,openLearnSection,openSettings,openSettingsSection,openHistory,openPlayDestination,openWorkspace};
