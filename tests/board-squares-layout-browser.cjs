// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// GOAL_02 §14: every square stays square on all Arena boards and on the game board of a rearranged computer layout.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const windows=[[390,820],[844,390],[1100,700],[1280,850],[1920,1080]];
const layouts={default:null,wide:{width:520},narrow:{width:300},left:{side:"left",width:400}};

const measure=page=>page.evaluate(()=>[...document.querySelectorAll("#board,.arena-mini")]
  .filter(board=>board.getClientRects().length).map(board=>{
    const main=board.id==="board",cells=[...board.querySelectorAll(main?".sq":":scope > i")];
    const rects=cells.map(cell=>cell.getBoundingClientRect()),frame=board.getBoundingClientRect();
    const spread=values=>Math.max(...values)-Math.min(...values);
    const shades={};
    for (const cell of cells) {const color=getComputedStyle(cell).backgroundColor;shades[color]=(shades[color]||0)+1;}
    return {board:main?"#board":"mini",cells:cells.length,
      skew:Math.max(...rects.map(r=>Math.abs(r.width-r.height))),
      widths:spread(rects.map(r=>r.width)),heights:spread(rects.map(r=>r.height)),
      columns:new Set(rects.map(r=>Math.round(r.left))).size,rows:new Set(rects.map(r=>Math.round(r.top))).size,
      frame:Math.abs(frame.width-frame.height),side:frame.width,
      // Highlights repaint squares of the main board, so only the thumbnails are checked for shades.
      shades:main?null:Object.values(shades).sort(),
      outside:cells.filter((cell,index)=>[...cell.querySelectorAll(".pc")].some(piece=>{
        const p=piece.getBoundingClientRect(),r=rects[index];
        return p.left<r.left-1||p.right>r.right+1||p.top<r.top-1||p.bottom>r.bottom+1;})).length};
  }));
function check(measured,label) {
  for (const item of measured) {
    const where=label+" "+JSON.stringify(item);
    assert.equal(item.cells,64,where);
    assert.ok(item.side>=80,where);
    for (const key of ["skew","widths","heights","frame"]) assert.ok(item[key]<=1,key+" "+where);
    assert.deepEqual([item.columns,item.rows,item.outside],[8,8,0],where);
    if (item.shades) assert.deepEqual(item.shades,[32,32],where);
  }
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  let boards=0;
  async function run(width,height,label,body) {
    const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(15000);
    page.on("pageerror",error=>errors.push(error.message));
    await require("./navigation-helpers.cjs").acceptQuestions(page);
    try {
      await page.goto(url);
      await page.evaluate(async()=>{await historyReady;document.querySelector("#welcomeSkip")?.click();});
      const note=await body(page);
      assert.deepEqual(errors,[],label);
      console.log("PASS "+label+": "+note);
    } catch (error) {
      console.log("FAIL "+label+": "+error.message.split("\n")[0].slice(0,400));
      process.exitCode=1;
    } finally {await context.close();}
  }
  try {
    for (const [width,height] of windows) for (const textSize of ["normal","extra"])
      await run(width,height,"arena "+width+"x"+height+" "+textSize,async page=>{
        await page.evaluate(textSize=>{prefs.textSize=textSize;applyPrefs();selectTab("arena");},textSize);
        const count=await page.locator("#arenaCount option").last().evaluate(option=>option.value);
        await page.locator("#arenaCount").selectOption(count);
        await page.locator("#arenaStart").click();
        await page.locator(".arena-mini > i").first().waitFor({state:"attached"});
        const measured=await measure(page);
        assert.ok(measured.length>=Number(count),measured.length+" boards for "+count);
        check(measured,"arena");
        boards+=measured.length;
        return measured.length+" tabuleiros";
      });
    // The computer layout only exists from 1100 px; it must really move or resize the panel.
    for (const [width,height] of windows.filter(([width])=>width>=1100)) for (const textSize of ["normal","extra"]) {
      const panels={};
      for (const [name,layout] of Object.entries(layouts))
        await run(width,height,"partida "+width+"x"+height+" "+name+" "+textSize,async page=>{
          await page.evaluate(({layout,textSize})=>{
            prefs.textSize=textSize;applyPrefs();
            if (layout) workspaceLayout.configure(layout);
          },{layout,textSize});
          await page.evaluate(async()=>{
            const entry=pgnEntry('[White "A"]\n[Black "B"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *');
            await addHistoryGame(entry);openHistoryGame(entry);
          });
          await page.locator("#sidePanel:visible").waitFor();
          const panel=await page.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();
            return {width:Math.round(r("sidePanel").width),left:r("sidePanel").left<r("board").left};});
          panels[name]=panel;
          if (name!=="default") assert.ok(panel.left!==panels.default.left||panel.width!==panels.default.width,
            "layout had no effect "+JSON.stringify({panel,initial:panels.default}));
          const measured=await measure(page);
          assert.equal(measured.length,1);
          check(measured,name);
          boards++;
          return "painel "+panel.width+" px"+(panel.left?" à esquerda":"")+", tabuleiro "+Math.round(measured[0].side)+" px";
        });
    }
    console.log("Casas quadradas: "+boards+" tabuleiros medidos.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
