// SPDX-License-Identifier: AGPL-3.0-only
const {chooseQuickCorner,openSettings,openSettingsSection,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:850},hasTouch:true,serviceWorkers:"block"});
    const page=await context.newPage();
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await chooseQuickCorner(page);
    const floating=page.locator("#quickPlay"), normal=page.locator("#quickPlayConventional");
    const state=()=>page.evaluate(()=>[tab,matchOpen]);
    const stored=()=>page.evaluate(()=>readSaved("lcQuickPlayLayout",{}));
    await floating.waitFor();
    const nav=page.getByRole("navigation",{name:"Navegação principal"});
    const learn=nav.getByRole("button",{name:"Aprender"});
    const play=nav.getByRole("button",{name:"Jogar"});
    assert.equal(await learn.getAttribute("aria-current"),"page");
    assert.equal(await page.getByRole("region",{name:"Percurso"}).locator("[data-section=training]").count(),1);
    assert.equal(await page.getByRole("region",{name:"Explorar",includeHidden:true}).locator("[data-section=masters]").count(),1);
    assert.equal(await page.locator("#learnMenu [data-section]").count(),11);
    for (const [width,height] of [[320,640],[800,1200],[1180,780],[390,850]]) {
      await page.setViewportSize({width,height});
      const bounds=await nav.boundingBox();
      // Floating capsule: inside the screen, centred, with a gap on both sides and below.
      const left=bounds.x, right=width-bounds.x-bounds.width;
      assert(width>=1100?bounds.width===220:
        left>=8&&Math.abs(left-right)<=1&&bounds.y>height/2&&height-bounds.y-bounds.height>=8);
      // What is drawn stays inside; the touch area of the buttons goes beyond on purpose.
      assert(await nav.evaluate(element=>{const box=element.getBoundingClientRect();
        return [...element.querySelectorAll("button,button svg,button span")].filter(item=>item.getClientRects().length).every(item=>{const r=item.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1;});}));
      assert(await nav.locator("button[data-t]:visible").evaluateAll(buttons=>buttons.every(button=>{
        const rect=button.getBoundingClientRect();
        return rect.width>=44&&rect.height>=44&&parseFloat(getComputedStyle(button).borderTopLeftRadius)>0;
      })));
    }
    await learn.focus();
    await page.keyboard.press("Tab");
    assert(await play.evaluate(element=>element===document.activeElement&&element.matches(":focus-visible")));
    const cdp=await context.newCDPSession(page);
    const start=await floating.boundingBox();
    const bottomBar=await nav.boundingBox();
    assert(start.y+start.height<bottomBar.y&&bottomBar.y-start.y-start.height<30);
    assert(await page.evaluate(()=>{
      const main=document.querySelector("#appMain"),button=document.querySelector("#quickPlay");
      const measure=()=>JSON.stringify([main.getBoundingClientRect().toJSON(),main.clientWidth,main.clientHeight]);
      const before=measure();
      button.hidden=true;
      const unchanged=before===measure();
      button.hidden=false;
      return unchanged;
    }));
    const x=Math.round(start.x+start.width/2),y=Math.round(start.y+start.height/2);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:Math.round(390*.35),y:y-75}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await page.waitForFunction(()=>readSaved("lcQuickPlayLayout",{}).positions?.portrait?.[0]===0);
    assert.deepEqual(await state(),["aprender",false]);
    const saved=await stored();
    await page.reload();
    await floating.waitFor();
    assert.deepEqual(await stored(),saved);
    await page.setViewportSize({width:850,height:390});
    const bounds=await page.locator("#quickPlayBounds").evaluate(element=>element.getBoundingClientRect().toJSON());
    await page.waitForFunction(({left,top,right,bottom})=>{
      const rect=document.querySelector("#quickPlay").getBoundingClientRect();
      return rect.left>=left&&rect.top>=top&&rect.right<=right&&rect.bottom<=bottom;
    },bounds);
    const landscape=await floating.boundingBox();
    await page.mouse.move(landscape.x+20,landscape.y+20);
    await page.mouse.down();
    await page.mouse.move(260,Math.max(90,landscape.y-34),{steps:4});
    await page.mouse.up();
    assert.deepEqual(await state(),["aprender",false]);
    assert((await stored()).positions.landscape[0]===0);
    await openSettings(page,"settingsLook");
    const appearance=page.locator(".appearance-card");
    const preview=appearance.locator("#appearanceFullBoard");
    for (const [width,height] of [[320,640],[850,390],[1180,780]]) {
      await page.setViewportSize({width,height});
      const sizes=await appearance.evaluate(element=>[element.scrollWidth,element.clientWidth]);
      assert.equal(sizes[0],sizes[1],JSON.stringify({width,height,sizes}));
      assert(await preview.locator(":scope > span").evaluateAll(cells=>cells.length===64&&cells.every(cell=>{
        const {width,height}=cell.getBoundingClientRect();
        return width>0&&Math.abs(width-height)<1;
      })));
    }
    await appearance.locator('[data-appearance-open="pieces"]').click();
    await page.locator('#appearanceChoiceDialog [data-appearance-value="cburnett"]').click();
    assert.equal(await preview.locator("img").count(),32);
    const bishops=preview.locator('[data-type="b"] img');
    await page.waitForFunction(()=>[...document.querySelectorAll('#appearanceFullBoard [data-type="b"] img')].filter(image=>image.naturalWidth>0).length===4);
    assert(await bishops.evaluateAll(images=>images.every(image=>image.getAttribute("src")===
      PIECE_ASSETS.cburnett[image.parentElement.dataset.color+"B"])));
    const boardColor=()=>preview.locator(".l").first().evaluate(cell=>getComputedStyle(cell).backgroundColor);
    const before=await boardColor();
    await appearance.locator('[data-appearance-open="board"]').click();
    await page.locator('#appearanceChoiceDialog [data-appearance-value="grafite"]').click();
    assert.notEqual(await boardColor(),before);
    await page.setViewportSize({width:850,height:390});
    await openSettingsSection(page,"settingsPlay");
    await page.locator("#quickPlayPosition").selectOption("0,1");
    assert.deepEqual((await stored()).positions.landscape,[0,1]);
    await page.locator("#quickPlayReset").click();
    assert.deepEqual((await stored()).positions,{});
    await page.locator("#quickPlayStyle").selectOption("normal");
    await page.locator('[data-pref="quickMode"]').selectOption("2p");
    await page.locator('[data-pref="quickTime"]').selectOption("3+2");
    await learn.click();
    assert(await page.locator("#learnMenu .learnhead + #quickConventional").isVisible());
    assert.equal(await page.locator("#quickPlaySummary").textContent(),"Dois jogadores · 3 + 2");
    await page.getByRole("button",{name:"Explorar",exact:true}).click();
    assert(await page.locator("#learnMenu .learnhead + #quickConventional").isVisible());
    await page.locator('[data-t="jogar"]').click();
    await floating.waitFor({state:"hidden"});
    assert(await page.locator("#playSetup .playhead + #quickConventional").isVisible());
    await normal.press("Enter");
    assert.deepEqual(await page.evaluate(()=>[mode,matchOpen,timeChoice]),["2p",true,[3,2]]);
    await floating.waitFor({state:"hidden"});
    await normal.waitFor({state:"hidden"});
    // "None": no shortcut on any screen, scrolling, turning or opening again; the place is kept for when it comes back.
    const none=await context.newPage();await openWorkspace(none,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await none.evaluate(()=>{quickPlayPositions.portrait=[0,.5];quickPlayStyle="floating";saveQuickPlayLayout();});
    await openSettings(none,"settingsPlay");await none.locator("#quickPlayStyle").selectOption("none");
    assert.deepEqual(await none.evaluate(()=>[...document.querySelectorAll("#quickPlayStyle option")].map(option=>option.value)),["normal","floating","none"]);
    for (const reopened of [false,true]) {
      if (reopened) {await none.reload();await none.waitForFunction(()=>typeof selectTab==="function"&&!document.body.dataset.entry);}
      for (const [width,height] of [[390,850],[850,390]]) {
        await none.setViewportSize({width,height});
        for (const place of ["aprender","jogar","hist","config","more"]) {
          await none.evaluate(place=>selectTab(place),place);await none.evaluate(()=>{document.querySelector("#appMain").scrollTop=200;});await none.waitForTimeout(160);
          for (const id of ["quickPlay","quickPlayConventional","quickConventional"]) assert.equal(await none.locator("#"+id).isVisible(),false,[reopened,width,place,id].join(" "));
        }
      }
    }
    await none.setViewportSize({width:390,height:850});await openSettings(none,"settingsPlay");
    assert.equal(await none.locator("#quickPlayStyle").inputValue(),"none");
    for (const id of ["quickPlayPosition","quickPlayReset"]) assert.equal(await none.locator("#"+id).isVisible(),false,id);
    await none.locator("#quickPlayStyle").selectOption("floating");assert.equal(await none.locator("#quickPlayPosition").isVisible(),true);
    assert.deepEqual(await none.evaluate(()=>readSaved("lcQuickPlayLayout",{})),{style:"floating",positions:{portrait:[0,.5]}});
    await none.evaluate(()=>selectTab("aprender"));await none.locator("#quickPlay").waitFor();await none.close();
    const landing=await context.newPage();
    await landing.route("**/raw/online.json",route=>route.fulfill({json:{
      url:"https://testlance.supabase.co",publishableKey:"sb_publishable_test_only_0000000000000"
    }}));
    await openWorkspace(landing,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    for (const [style,id] of [["normal","quickPlayConventional"],["floating","quickPlay"]]) {
      await openSettings(landing,"settingsPlay");
      await landing.locator('[data-pref="quickMode"]').selectOption("online");
      await landing.locator("#quickPlayStyle").selectOption(style);
      await landing.locator('[data-t="jogar"]').click();
      await chooseQuickCorner(landing);
      await landing.locator("#"+id).press("Enter");
      await landing.getByText("Depois de entrar, você escolhe o ritmo e busca um adversário.",{exact:true}).waitFor();
      assert.deepEqual(await landing.evaluate(()=>[tab,matchOpen,onlineRoom.newMatch]),["online",false,true]);
      await landing.locator("#roomBack").click();
      assert.equal(await landing.evaluate(()=>onlineRoom.newMatch),false);
    }
    await landing.locator('#appNav [data-t="jogar"]').click();
    await landing.locator('[data-m="bot"]').click();
    await landing.locator("#playConfig").getByRole("button",{name:"5 + 3",exact:true}).click();
    await landing.locator("#startConfigured").click();
    assert.deepEqual(await landing.evaluate(()=>[mode,matchOpen,timeChoice]),["bot",true,[5,3]]);
    console.log("Partida rápida: arraste por toque e mouse, persistência local, rotação, reset, teclado e partida real.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
