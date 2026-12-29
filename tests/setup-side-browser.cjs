// SPDX-License-Identifier: AGPL-3.0-only
// "Suas peças" é o mesmo seletor das Configurações: mesma caixa, mesma letra, mesmo ícone, em todas as telas que o usam.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let seen=0;
  try {
    for (const [width,height] of [[320,640],[384,780],[800,1280],[1280,800]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block"}),page=await context.newPage(),errors=[];
      page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);
      for (const [language,textSize,appearance,palette] of [["pt-BR","normal","light","original"],["en","extra","dark","original"],["es","extra","light","oceano"],["pt-BR","extra","dark","cobre"]]) {
        await page.evaluate(p=>{const has=APP_PALETTES.some(x=>x.id===p.palette);Object.assign(prefs,p,has?{}:{palette:"original"});applyPrefs();selectTab("config");settingsPages.open("settingsPlay");},{language,textSize,appearance,palette});
        const look=selector=>page.evaluate(selector=>{
          const select=document.querySelector(selector),label=select.closest("label"),s=getComputedStyle(select),l=getComputedStyle(label),copy=label.querySelector(".settings-label-copy"),icon=label.querySelector("svg"),a=select.getBoundingClientRect(),b=copy.getBoundingClientRect(),host=label.parentElement.getBoundingClientRect();
          return {same:[s.backgroundColor,s.color,s.border,s.borderRadius,s.fontSize,s.fontFamily,s.fontWeight,s.minHeight,s.padding,s.backgroundImage,l.fontSize,l.columnGap,l.paddingTop,l.paddingBottom,l.color,getComputedStyle(icon).stroke,getComputedStyle(icon).width],
            height:a.height,inside:a.left>=host.left-1&&a.right<=host.right+1&&b.left>=host.left-1&&copy.scrollWidth<=copy.clientWidth+1,apart:b.right<=a.left+1||b.bottom<=a.top+1};
        },selector);
        const standard=await look('[data-pref="botDelay"]');
        for (const mode of ["bot","fixed","coached"]) {
          await page.evaluate(mode=>{selectTab("jogar");document.querySelector('#playSetup [data-m="'+mode+'"]').click();if(mode==="fixed")document.querySelector("#playConfig [data-level]").click();},mode);
          const own=await look("#setupSide"),name=[width,language,textSize,palette,mode].join(" ");
          assert.deepEqual(own.same,standard.same,name);assert(own.height>=44&&own.inside&&own.apart,name+JSON.stringify(own));seen++;
          if (photos&&mode==="bot") await page.screenshot({path:photos+"/lado-"+[width,language,textSize,palette].join("-")+".png"});
        }
      }
      // A escolha vale até fechar o app, o foco volta e o nome é lido.
      await page.evaluate(()=>{prefs.language="pt-BR";prefs.textSize="normal";applyPrefs();selectTab("jogar");document.querySelector('#playSetup [data-m="bot"]').click();});
      const side=page.getByLabel("Suas peças");await side.focus();await page.keyboard.press("Enter");
      const choice=page.getByRole("dialog",{name:"Suas peças",exact:true});
      await choice.waitFor();
      await page.waitForTimeout(380); // A janela ignora o segundo toque de um toque duplo por 350 ms.
      await choice.getByRole("option",{name:"Pretas",exact:true}).click();
      await choice.waitFor({state:"detached"});
      assert.equal(await side.inputValue(),"b");assert.equal(await page.evaluate(()=>document.activeElement.id),"setupSide");
      assert.deepEqual(await side.locator("option").allTextContents(),["Uma cor de cada vez","Brancas","Pretas"]);
      await page.evaluate(()=>{selectTab("aprender");selectTab("jogar");document.querySelector('#playSetup [data-m="bot"]').click();});assert.equal(await side.inputValue(),"b");
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Suas peças: "+seen+" telas iguais ao seletor das Configurações.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
