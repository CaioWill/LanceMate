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
      await page.evaluate(({language,scale,section})=>{prefs.language=language;prefs.textSize=scale;applyPrefs();selectTab("aprender");openLearn(section);
        document.querySelector("#learnMenu").style.paddingTop=section==="home"?innerHeight+"px":""; // the card starts below the screen, so its button crosses the round one on the way up
      },{language,scale,section});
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
    // Settings and history: a button the person put in a corner never lies over a control, and the chosen place stays saved.
    let lists=0, shown=0;
    for (const [width,height] of [[320,640],[384,832],[832,384],[800,1280]]) for (const size of ["normal","extra"]) for (const area of ["settingsPlay","settingsAccount","hist"]) {
      await page.setViewportSize({width,height});
      const seen=await page.evaluate(async({size,area})=>{
        prefs.language="pt-BR";prefs.textSize=size;applyPrefs();quickPlayPositions.portrait=quickPlayPositions.landscape=[1,1];
        if (area==="hist") {if(!H.length)for(let i=0;i<6;i++){const g=new Chess();for(const move of ["e4","e5","Nf3","Nc6"])g.move(move);H.unshift({d:"18/12/2026",playedAt:Date.now()-i*9e7,m:"bot",bot:"maia",r:"Brancas venceram",mv:g.history(),t:[10,0],rt:20,c:"w",end:"checkmate"});}selectTab("hist");await hist();}
        else {selectTab("config");settingsPages.open(area);const card=document.querySelector("#syncRecoveryCard");if(card)card.hidden=false;}
        await new Promise(done=>setTimeout(done,150));
        const main=document.querySelector("#appMain"),button=document.querySelector("#quickPlay"),out=[],end=main.scrollHeight-main.clientHeight;
        for (let top=0;;top+=61) {main.scrollTop=top;await new Promise(requestAnimationFrame);placeQuickPlay();const visible=!button.hidden&&button.style.visibility!=="hidden";out.push({top,visible,covers:visible&&quickPlayCovers()});if(top>=end)break;}
        return {out,saved:JSON.stringify(quickPlayPositions)};
      },{size,area});
      for (const stop of seen.out) {assert(!stop.covers,"over a control: "+JSON.stringify({width,height,size,area,...stop}));lists++;shown+=stop.visible;}
      assert.equal(seen.saved,'{"portrait":[1,1],"landscape":[1,1]}');
    }
    assert(shown>lists/5,"the button is almost never there: "+shown+" of "+lists);
    // Just dropped, it stays where the finger left it until the page scrolls.
    await page.setViewportSize({width:384,height:832});
    await page.evaluate(()=>{prefs.textSize="normal";applyPrefs();selectTab("config");settingsPages.open("settingsPlay");quickPlayPositions.portrait=[1,1];document.querySelector("#appMain").scrollTop=0;});
    await page.waitForTimeout(300);
    const held=await page.locator("#quickPlay").boundingBox(),target=await page.locator("#settings select:visible").first().boundingBox();
    await page.mouse.move(held.x+28,held.y+28);await page.mouse.down();await page.mouse.move(340,target.y+20,{steps:5});await page.mouse.up();await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(()=>[document.querySelector("#quickPlay").style.visibility,quickPlayCovers()]),["",true]);
    await page.evaluate(()=>{document.querySelector("#appMain").scrollTop=30;});await page.waitForTimeout(350);
    assert(await page.evaluate(()=>document.querySelector("#quickPlay").style.visibility==="hidden"||!quickPlayCovers()));
    await page.evaluate(()=>{quickPlayPositions.portrait=quickPlayPositions.landscape=[1,1];selectTab("aprender");});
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
