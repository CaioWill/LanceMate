// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Every list screen looks like the others: title in the true centre and at the same height, one "back",
// one typeface, and a round play button that never hides what is written or what can be touched.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const SCREENS=[["home","aprender","home"],["explore","aprender","home","explore"],...["curriculum","training","puzzles","endings","openings","masters","repertoire","notebook","collections","encyclopedia","lab"].map(id=>[id,"aprender",id]),
  ...["jogar","arena","broadcast","online","analysis","hist","more","profile","achievements","config","community"].map(id=>[id,id])];
const TOP=["home","explore","jogar","analysis","more"]; // the four menu screens have nowhere to go back to
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:384,height:832},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}), page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await context.route("https://**/*",route=>route.abort());
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    const go=async([name,tab,section,mode])=>{
      await page.evaluate(({tab,section,mode})=>{if(section==="home")learnMode=mode||"path";selectTab(tab);if(section)openLearn(section);document.querySelector("#appMain").scrollTop=0;scrollTo(0,0);},{tab,section,mode});
      await page.waitForTimeout(name==="broadcast"?500:220);
    };
    let covered=0;
    for (const [width,height,textSize,language] of [[384,832,"normal","pt-BR"],[320,640,"large","en"],[320,640,"extra","pt-BR"],[360,780,"extra","es"],[844,390,"normal","es"],[800,1280,"normal","pt-BR"],[1280,800,"normal","pt-BR"]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(({textSize,language})=>{prefs.language=language;prefs.textSize=textSize;applyPrefs();},{textSize,language});
      const tops=new Map();
      for (const screen of SCREENS) {
        const [name]=screen, where=name+" "+width+"x"+height+" "+textSize;
        await go(screen);
        const seen=await page.evaluate(()=>{
          const main=document.querySelector("#appMain"), shown=node=>node.checkVisibility({visibilityProperty:true})&&node.getBoundingClientRect().width>2;
          const words=node=>{const range=document.createRange();range.selectNodeContents(node);return [...range.getClientRects()].filter(box=>box.width>1);};
          const title=[...main.querySelectorAll("h1")].find(shown), boxes=title?words(title):[], area=main.getBoundingClientRect(), style=getComputedStyle(main);
          const left=area.left+parseFloat(style.paddingLeft), right=area.left+main.clientWidth-parseFloat(style.paddingRight);
          const back=[...main.querySelectorAll(".screen-back,#learnHome,#competitionBack,#roomBack")].filter(shown).map(node=>{const box=node.getBoundingClientRect();return {width:box.width,height:box.height,name:node.getAttribute("aria-label"),text:node.innerText.trim(),radius:getComputedStyle(node).borderRadius,left:Math.round(box.left-left),same:boxes.length?Math.abs((box.top+box.bottom)/2-(boxes[0].top+boxes.at(-1).bottom)/2):99};});
          const button=document.querySelector("#quickPlay"), fab=button.getBoundingClientRect(), hides=[];
          if (shown(button)) for (const node of main.querySelectorAll("*")) {
            if (!shown(node)) continue;
            const meets=box=>box.left<fab.right-3&&box.right>fab.left+3&&box.top<fab.bottom-3&&box.bottom>fab.top+3;
            if (node.matches("button,a,input,select,summary,svg,img")&&meets(node.getBoundingClientRect())||[...node.childNodes].some(child=>{if(child.nodeType!==3||!child.data.trim())return false;const range=document.createRange();range.selectNodeContents(child);return [...range.getClientRects()].some(meets);})) hides.push(node.tagName+" "+node.textContent.trim().slice(0,30));
          }
          const fonts=new Set([...main.querySelectorAll("*")].filter(node=>shown(node)&&!node.closest("code,pre,.pc,#settingsPreview,[class*=preview],svg")&&[...node.childNodes].some(child=>child.nodeType===3&&child.data.trim())).map(node=>getComputedStyle(node).fontFamily));
          return {title:title?.textContent,lines:new Set(boxes.map(box=>Math.round(box.top/8))).size,centre:boxes.length?(Math.min(...boxes.map(box=>box.left))+Math.max(...boxes.map(box=>box.right)))/2-(left+right)/2:null,top:title&&Math.round((boxes[0].top+boxes[0].bottom)/2),back,hides,shown:shown(button),fonts:[...fonts],wide:document.documentElement.scrollWidth-innerWidth,wait:main.innerText};
        });
        assert(seen.wide<=0,"wider than the screen: "+where);
        const sidebar=name==="config"&&width>=1100; // there the settings have their own index
        if (!sidebar) {
          assert(seen.title,"no title: "+where);
          assert(seen.lines<=seen.title.trim().split(/[\s-]+/).length,"a word of the title is broken: "+where+" "+seen.title);
          assert(Math.abs(seen.centre)<=1,"title off centre: "+where+" "+JSON.stringify(seen.centre));
          tops.set(name,seen.top);
          assert.equal(seen.back.length,TOP.includes(name)?0:1,"back: "+where+" "+JSON.stringify(seen.back));
          for (const back of seen.back) {
            assert(Math.round(back.width)===44&&Math.round(back.height)===44&&back.radius==="50%"&&back.name&&Math.abs(back.left)<=(width<1100?60:120),"back looks different: "+where+" "+JSON.stringify(back));
            assert(back.same<=3,"back is not beside the title: "+where+" "+JSON.stringify(back));
          }
        }
        assert.deepEqual(seen.hides,[],"the play button hides something: "+where);
        covered+=seen.shown;
        assert.equal(seen.fonts.length,1,"two typefaces: "+where+" "+JSON.stringify(seen.fonts));
        assert.doesNotMatch(seen.wait,/autoria não confirmada|legados pertencem|atribuídos automaticamente|ferramenta essencial|neste endereço|origem documental|meios-lances|\. ·/i,"system wording: "+where);
      }
      const heights=[...tops.values()];
      if (width<1100) assert(Math.max(...heights)-Math.min(...heights)<=(textSize==="normal"?12:30),"titles at different heights: "+width+" "+JSON.stringify([...tops]));
    }
    assert(covered>10,"the play button almost never shows");
    // The start: two choices, one line each, same letter; and lying down, the card can be read before scrolling.
    await page.setViewportSize({width:384,height:832});
    await page.evaluate(()=>{prefs.language="pt-BR";prefs.textSize="normal";applyPrefs();});
    await go(SCREENS[0]);
    const start=await page.evaluate(()=>[...document.querySelectorAll(".journey-actions > button")].map(button=>{const range=document.createRange();range.selectNodeContents(button.lastChild);return [range.getClientRects().length,getComputedStyle(button).fontSize];}));
    assert.deepEqual(start,[[1,"16px"],[1,"16px"]]);
    await page.setViewportSize({width:844,height:390});
    for (const screen of [SCREENS[0],SCREENS.find(([name])=>name==="training")]) {
      await go(screen);
      const free=await page.evaluate(()=>{ // lying down, the menu stands at the right: the title ends before it and above the end of the screen
        const nav=document.querySelector("#appNav").getBoundingClientRect(),title=document.querySelector(".startband h2").getBoundingClientRect();
        return nav.height>nav.width?Math.min(nav.left-title.right,innerHeight-title.bottom):nav.top-title.bottom;
      });
      assert(free>=0,"the menu covers the title of the card: "+screen[0]+" "+free);
    }
    await page.setViewportSize({width:384,height:832});
    // Nothing yet, or no internet: say so once and offer what works.
    await go(["hist","hist"]);
    assert.deepEqual(await page.evaluate(()=>[document.querySelector("#historyPlay").checkVisibility(),document.querySelector("#historySearch").checkVisibility(),Boolean(document.querySelector("#historyLoadProfile")?.checkVisibility())]),[true,false,false]);
    await page.locator("#historyPlay").click();assert.equal(await page.evaluate(()=>tab),"jogar");
    await go(["online","online"]);
    assert.equal(await page.evaluate(()=>[...document.querySelectorAll("#appMain :is(h1,h2)")].filter(node=>node.checkVisibility()&&node.textContent==="Jogar online").length),1);
    await page.locator("#roomOffline").click();assert.equal(await page.evaluate(()=>tab),"jogar");
    await go(["broadcast","broadcast"]);await page.locator("#liveArea .page-notice [role=status]").waitFor();
    assert.equal(await page.locator(".live-catalog-section:visible").count(),0);assert.equal(await page.locator("#liveReload").textContent(),"Tentar de novo");
    // "Back" goes back, from every screen that has it.
    for (const [from,to] of [["hist","analysis"],["profile","more"],["config","more"],["community","more"]]) {
      await page.evaluate(id=>{contextualClear();selectTab(id==="hist"?"analysis":"more");},from);await page.evaluate(id=>openShellDestination(id),from);
      await page.locator(".screen-back").click();assert.equal(await page.evaluate(()=>tab),to);
    }
    // A lesson is written in the same typeface as the rest of the app.
    await page.evaluate(()=>{selectTab("aprender");openLearn("curriculum");openCurriculumStage(lessonOrder()[0],"example");});
    await page.locator("#msg .bb").waitFor();
    assert.doesNotMatch(await page.evaluate(()=>getComputedStyle(document.querySelector("#msg .bb")).fontFamily),/Georgia|(^|,\s*)serif/);
    // The report never carries half an emoji: the field may stop in the middle of one.
    const half=await page.evaluate(()=>{const context=crContext("ending",STUDIES[0].id,"material"),made=contentReportMake(context,"outro",("a".repeat(499)+"😀").slice(0,500));return [made.texto.length,/[\uD800-\uDFFF]/.test(made.texto),contentReportMake(context,"outro","Um texto com 😀 inteiro no meio").texto.includes("😀")];});
    assert.deepEqual(half,[499,false,true]);
    assert.deepEqual(errors,[]);
    console.log("PASS: one heading, one back, one typeface and a free play button on "+SCREENS.length+" screens.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
