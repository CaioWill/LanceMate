// SPDX-License-Identifier: AGPL-3.0-only
const {goToAppTab,openWorkspace,openLearnSection}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const axeSource=process.env.LANCE_AXE_SOURCE||require.resolve("axe-core/axe.min.js");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:360,height:720}});
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await page.context().setOffline(true);
    await page.reload();
    const square=code=>page.locator('[data-square="'+code+'"]');
    await openLearnSection(page,"curriculum");
    await page.locator('[data-lesson-stage=visualize]').click();
    await page.addScriptTag({path:axeSource});
    const runAxe=async()=>{
      const violations=await page.evaluate(async()=> (await axe.run({
        include:[[".board-column"],["#learnActivity"]]
      },{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}}))
        .violations.map(issue=>[issue.id,issue.nodes.map(node=>node.target)]));
      assert.deepEqual(violations,[]);
      console.log("PASS axe board");
    };
    await runAxe();
    assert.equal(await page.locator("#board").getAttribute("aria-readonly"),"true");
    assert.equal(await page.locator("#board button[tabindex='0']").count(),1);
    await square("e2").press("ArrowUp");
    assert.equal(await page.locator("#board :focus").getAttribute("data-square"),"e3");
    await square("e3").press("Enter");
    assert.equal(await page.evaluate(()=>g.history().length),0);

    await goToAppTab(page,"jogar");
    await page.locator('[data-m="2p"]').click();
    await page.locator('[data-group="4"]').click();
    const bishop=square("c1").locator('img[src$="atelier-wb.svg"]');
    await bishop.waitFor();
    await page.waitForFunction(()=>document.querySelector('[data-square="c1"] img').naturalWidth>0);
    assert.equal(await page.locator("#board").getAttribute("aria-readonly"),"false");
    assert(!(await square("e2").isDisabled()));
    await square("e2").press("Enter");
    await square("e2").press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    assert.deepEqual(await page.evaluate(()=>g.history()),["e4"]);
    assert.match(await page.locator("#boardStatus").textContent(),/Pretas jogam/);

    const axes=()=>page.evaluate(()=>{
      const root=document.querySelector("#board");
      const items=[...root.querySelectorAll(".co")];
      return [items.length,root.querySelector(".cr8").textContent,root.querySelector(".cf").textContent,
        items.every(label=>label.getAttribute("aria-hidden")==="true"&&
          document.elementFromPoint(label.getBoundingClientRect().x+1,label.getBoundingClientRect().y+1)
            ?.closest("button")===label.parentElement.firstElementChild)];
    });
    await page.locator("#board").scrollIntoViewIfNeeded();
    assert.deepEqual(await axes(),[16,"8","a",true]);
    await require("./navigation-helpers.cjs").gameTool(page,"#flipGame");
    await page.locator("#board").scrollIntoViewIfNeeded();
    assert.deepEqual(await axes(),[16,"1","h",true]);
    assert.match(await square("h1").getAttribute("aria-label"),/^h1 /);
    await runAxe();
    console.log("Tabuleiro acessível: axe-core, foco por teclado, grade de leitura e coordenadas nas duas orientações.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
