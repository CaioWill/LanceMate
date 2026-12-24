// SPDX-License-Identifier: AGPL-3.0-only
// Computer panels: resize, side, order, visibility, persistence and the untouched default.
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openSettings,openHistory}=require("./navigation-helpers.cjs");

const app="https://lancemate.test", root=path.join(__dirname,"../app");
const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",
  ".woff2":"font/woff2",".png":"image/png",".json":"application/json",".wasm":"application/wasm",".mjs":"text/javascript"};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:1366,height:800},serviceWorkers:"block"});
    await context.route("**/*",async route=>{
      const url=new URL(route.request().url());
      if (url.origin!==app||url.pathname==="/raw/online.json") return route.abort();
      const file=path.join(root,url.pathname==="/"?"index.html":url.pathname);
      const body=await fs.readFile(file).catch(()=>null);
      return body?route.fulfill({body,contentType:types[path.extname(file)]||"application/octet-stream"}):
        route.fulfill({status:404,body:""});
    });
    await context.addInitScript(()=>localStorage.setItem("lcFirstAccess",'"done"'));
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const load=async()=>{await page.goto(app+"/");await page.evaluate(async()=>{await historyReady;});};
    await load();
    await page.evaluate(()=>importPGN('[White "A"]\n[Black "B"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *'));
    const review=async()=>{
      await openHistory(page);
      await page.locator(".history-open").first().click();
      await page.locator("#engineReview").click().catch(()=>{});
      await page.locator("#sidePanel:visible").waitFor();
    };
    const measure=()=>page.evaluate(()=>{
      const box=id=>document.querySelector(id).getBoundingClientRect();
      const board=box("#board"),panel=box("#sidePanel");
      return {board:[Math.round(board.left),Math.round(board.width),Math.round(board.height)],panel:[Math.round(panel.left),Math.round(panel.width)],
        overlap:board.left<panel.right&&panel.left<board.right&&board.top<panel.bottom&&panel.top<board.bottom,
        overflow:document.documentElement.scrollWidth-innerWidth,cells:document.querySelectorAll("#board [data-square]").length,
        columns:getComputedStyle(appMain).gridTemplateColumns};
    });
    const sound=(value,tag)=>{
      assert.equal(value.overlap,false,tag);assert.ok(value.overflow<=1,tag);assert.equal(value.cells,64,tag);
      assert.ok(Math.abs(value.board[1]-value.board[2])<=2,tag+" square board "+value.board);
    };
    const order=()=>page.evaluate(()=>[...document.querySelector("#sidePanel").children].map(node=>node.id));

    await review();
    const before=await measure(), originalOrder=await order();
    sound(before,"default");
    assert.equal(await page.evaluate(()=>Object.keys(document.body.dataset).filter(key=>key.startsWith("layout")).length),0,"default untouched");
    const divider=page.locator("#layoutDivider");
    assert.equal(await divider.getAttribute("role"),"separator");
    assert.equal(await divider.getAttribute("aria-label"),"Largura do painel");

    // Drag the divider towards the board: the panel grows, the board stays square.
    const handle=await divider.boundingBox();
    await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
    await page.mouse.down();await page.mouse.move(handle.x-90,handle.y+handle.height/2,{steps:6});await page.mouse.up();
    let after=await measure();sound(after,"drag");
    const dragged=await page.evaluate(()=>workspaceLayout.settings().width);
    assert.ok(dragged>=280&&Math.abs(after.panel[1]-dragged)<=2&&after.panel[1]>before.panel[1],JSON.stringify([before,after,dragged]));
    // Keyboard: arrows, limits and reset.
    await divider.focus();await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(()=>workspaceLayout.settings().width),dragged-16);
    await page.keyboard.press("Home");after=await measure();sound(after,"minimum");assert.equal(after.panel[1],280);
    await page.keyboard.press("End");after=await measure();sound(after,"maximum");assert.ok(after.panel[1]>=500);
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(()=>workspaceLayout.settings().width),0);
    assert.deepEqual((await measure()).board,before.board);

    // Settings: left side, another order, hidden moves. All survive a reload.
    await openSettings(page,"settingsPlay");
    await page.locator("#layoutSide").selectOption("left");
    await page.locator("#layoutWidth").selectOption("400");
    await page.locator('.layout-settings [data-group="moves"] [data-move="-1"]').click();
    await page.locator('.layout-settings [data-group="moves"] [data-move="-1"]').click();
    await page.locator('.layout-settings [data-group="moves"] [data-move="-1"]').click();
    assert.deepEqual(await page.evaluate(()=>workspaceLayout.settings().order),["moves","status","actions","analysis","messages"]);
    for (const button of await page.locator(".layout-settings li button").all()) {
      const size=await button.boundingBox();assert.ok(size.height>=44&&size.width>=44);
    }
    await load();await review();
    after=await measure();sound(after,"left");
    assert.ok(after.panel[0]<after.board[0],"panel on the left");assert.ok(Math.abs(after.panel[1]-400)<=2);
    assert.equal(await page.evaluate(()=>document.querySelector("#rv").firstElementChild.id),"reviewMoves");
    await openSettings(page,"settingsPlay");
    await page.locator("#layoutMovesShown").uncheck();
    await load();await review();
    assert.equal(await page.locator("#reviewMoves").isVisible(),false);

    // Smaller screens always use the designed layout and order.
    await page.setViewportSize({width:1024,height:768});
    await page.waitForFunction(()=>!document.body.dataset.layoutSide);
    assert.deepEqual(await order(),originalOrder);
    assert.equal(await page.locator("#layoutDivider").isVisible(),false);
    await page.setViewportSize({width:1366,height:800});
    await page.waitForFunction(()=>document.body.dataset.layoutSide==="left");

    // "Restaurar padrões de jogo" also restores the panels.
    await openSettings(page,"settingsPlay");
    await page.locator("#gameDefaults").click();
    assert.equal(await page.evaluate(()=>localStorage.getItem("lcLayout")),null);
    assert.equal(await page.locator("#layoutSide").inputValue(),"right");
    await load();await review();
    assert.deepEqual(await order(),originalOrder);
    assert.deepEqual((await measure()).columns,before.columns);
    assert.deepEqual(errors,[]);
    console.log("Painéis: largura, lado, ordem, ocultação, persistência, telas menores e restauração.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
