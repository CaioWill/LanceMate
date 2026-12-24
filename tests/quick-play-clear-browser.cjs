// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The round play button and the "report a problem" button of the tutor card are both free: at any point of
// the scroll, standing and lying down, with normal and large text, on either side of the screen.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}), page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    let stops=0, moved=0;
    for (const [language,scale] of [["pt-BR","normal"],["pt-BR","extra"],["en","normal"],["es","extra"]])
    for (const [width,height] of [[320,640],[360,780],[390,844],[412,915],[640,360],[780,360],[844,390],[915,412],[800,1280],[1280,800]])
    for (const section of ["home","training"]) {
      await page.setViewportSize({width,height});
      await page.evaluate(({language,scale,section})=>{prefs.language=language;prefs.textSize=scale;applyPrefs();selectTab("aprender");openLearn(section);},{language,scale,section});
      for (const side of section==="home"?[1,0]:[1]) {
        await page.evaluate(side=>{for (const way of ["portrait","landscape"]) quickPlayPositions[way]=[side,1];placeQuickPlay();},side);
        const seen=await page.evaluate(async()=>{
          const main=[document.scrollingElement,...document.querySelectorAll("#appMain, main")].find(node=>node.scrollHeight>node.clientHeight+1&&getComputedStyle(node).overflowY!=="visible")??document.querySelector("#appMain");
          const button=document.querySelector("#quickPlay"), out=[];
          const limit=Math.min(main.scrollHeight-main.clientHeight,900);
          for (let top=0;;top+=37) {
            main.scrollTop=top;
            placeQuickPlay();
            const at=button.getBoundingClientRect(), area=quickPlayBounds();
            const marks=[...document.querySelectorAll("#appMain .content-report-action")].filter(node=>node.checkVisibility()).map(node=>node.getBoundingClientRect()).filter(rect=>rect.bottom>0&&rect.top<innerHeight);
            out.push({top,visible:!button.hidden&&button.style.visibility!=="hidden",marks:marks.length,
              cover:marks.some(rect=>rect.left<at.right&&rect.right>at.left&&rect.top<at.bottom&&rect.bottom>at.top),
              inside:at.left>=area.left-1&&at.top>=area.top-1&&at.left<=area.left+area.width+1&&at.top<=area.top+area.height+1,
              aside:!button.hidden&&button.style.visibility!=="hidden"&&Math.abs(at.top-area.top-area.height)>1});
            if (top>=limit) break;
          }
          return out;
        });
        for (const stop of seen) {
          assert(!stop.cover,"covered: "+JSON.stringify({language,scale,width,height,section,side,...stop}));
          assert(!stop.visible||stop.inside,"outside: "+JSON.stringify({language,scale,width,height,section,side,...stop}));
          assert(stop.marks||!stop.aside,"it did not go back to its place: "+JSON.stringify({width,height,section,...stop}));
          stops++; moved+=stop.aside;
        }
        if (section==="home") assert(seen.some(stop=>stop.marks),"no report button on the card "+width);
      }
    }
    // Without help: a person scrolls, and the button moves by itself when the page stops, and back again.
    await page.setViewportSize({width:844,height:390});
    const alone=await page.evaluate(async()=>{
      prefs.language="pt-BR";prefs.textSize="normal";applyPrefs();quickPlayPositions.landscape=[1,1];openLearn("home");
      document.querySelector("#learnMenu").style.paddingTop="220px"; // the card starts high on the screen: room to scroll it down to the button
      const button=document.querySelector("#quickPlay"), mark=document.querySelector("#learnMenu .content-report-action"), stop=()=>new Promise(done=>setTimeout(done,300));
      await stop();
      const area=quickPlayBounds(), home={top:area.top+area.height,bottom:area.top+area.height+button.offsetHeight}, main=[...document.querySelectorAll("#appMain, main"),document.scrollingElement].find(node=>node.scrollHeight>node.clientHeight+1&&/auto|scroll/.test(getComputedStyle(node).overflowY))??document.scrollingElement;
      const scroll=async top=>{main.scrollTop=top;await stop();};
      await scroll(main.scrollTop+mark.getBoundingClientRect().top-home.top);
      const a=button.getBoundingClientRect(), b=mark.getBoundingClientRect(), beside=Math.abs(b.top-home.top)<40;
      const free=a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right;
      await scroll(main.scrollTop+b.bottom+20);
      const end=mark.getBoundingClientRect(), gone=end.bottom<home.top-8||end.top>home.bottom+8;
      return {beside,free,aside:Math.abs(a.top-home.top)>1,gone,back:Math.abs(button.getBoundingClientRect().top-home.top)<=1};
    });
    await page.evaluate(()=>{document.querySelector("#learnMenu").style.paddingTop="";});
    assert.deepEqual([alone.beside,alone.free,alone.aside,alone.gone,alone.back],[true,true,true,true,true],JSON.stringify(alone));
    assert(moved,"the button never had to step aside: the test is not looking at the right place");
    // While it is out of the way, both still work.
    await page.setViewportSize({width:844,height:390});
    await page.evaluate(()=>{prefs.language="pt-BR";prefs.textSize="normal";applyPrefs();openLearn("home");document.querySelector("#learnMenu .content-report-action").scrollIntoView({block:"end"});});
    await page.waitForTimeout(250);
    await page.locator("#learnMenu .content-report-action").first().click();
    assert(await page.locator("dialog[open]").count(),"the report button did not open");
    await page.keyboard.press("Escape");
    await page.locator("#quickPlay").click();
    await page.waitForFunction(()=>matchOpen||tab!=="aprender");
    if (process.env.LANCE_PHOTOS) for (const [width,height,textSize] of [[844,390,"normal"],[844,390,"extra"],[360,780,"normal"],[360,780,"extra"]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(textSize=>{prefs.textSize=textSize;applyPrefs();if (matchOpen) {tab="aprender";matchOpen=false;}selectTab("aprender");openLearn("home");},textSize);
      await page.waitForTimeout(400); await page.screenshot({path:process.env.LANCE_PHOTOS+"/botao-"+width+"-"+textSize+".png"});
    }
    assert.deepEqual(errors,[]);
    console.log("Botão de jogar e “!” livres em",stops,"paradas da rolagem; o botão desviou em",moved+".");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
