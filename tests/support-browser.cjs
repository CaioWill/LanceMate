// SPDX-License-Identifier: AGPL-3.0-only
// Support LanceMate: goals, months without a gift, no server, hidden by the owner, strange answers and the way out of the app. Invented amounts.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_PHOTOS,axe=process.env.LANCE_AXE_SOURCE,project="https://testlance.supabase.co";
const goal=(key,kind,target,raised,name=key)=>({key,name,kind,target,raised});
const GOALS=[goal("server","month",14000,14000),goal("play","once",14000,3550),goal("claude","month",55000,0),goal("extra","month",9900,0,"Um microfone <b>novo</b>")];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  async function app({width=390,height=844,language="pt-BR",theme="light",scale="normal",server=true,answer={shown:true,started:true,goals:GOALS},init}={}) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}),page=await context.newPage(),errors=[],asked=[],state={answer};
    page.on("pageerror",error=>errors.push(error.message));
    await context.addInitScript(()=>{window.__opened=[];window.open=(...args)=>{window.__opened.push(args);return null;};});if (init) await context.addInitScript(init);
    if (server) {
      await context.route("**/raw/online.json",route=>route.fulfill({json:{url:project,publishableKey:"sb_publishable_test_only_0000000000000"}}));
      await context.route(project+"/**",route=>{
        const request=route.request();if (!request.url().endsWith("/rpc/lance_support")) return route.abort();
        asked.push([request.method(),request.postData(),request.headers().authorization??""]);
        return state.answer==="down"?route.abort("internetdisconnected"):typeof state.answer==="number"?route.fulfill({status:state.answer,json:{}}):route.fulfill({json:state.answer});
      });
    }
    await openWorkspace(page,base);
    await page.evaluate(({language,theme,scale})=>{prefs.language=language;prefs.appearance=theme;prefs.textSize=scale;applyPrefs();},{language,theme,scale});
    return {page,errors,asked,state,context,window:page.locator("dialog.app-support")};
  }
  const show=async({page,window})=>{await page.evaluate(()=>selectTab("more"));await page.locator("#moreSupport:visible,#navSupport:visible").first().click();await window.waitFor();await page.waitForTimeout(400);};
  try {
    // Sizes, languages, themes and big letters: nothing cut, every target big enough, the bars with a name and a value
    for (const [width,height,language,theme,scale] of [[390,844,"pt-BR","light"],[390,844,"pt-BR","dark"],[320,640,"es","dark","extra"],[360,640,"en","light","large"],[800,1280,"es","light"],[1280,800,"en","dark"],[844,390,"pt-BR","light"]]) {
      const work=await app({width,height,language,theme,scale}),{page,window}=work;await show(work);await window.locator("[role=progressbar]").first().waitFor();
      const found=await window.evaluate(dialog=>{const body=dialog.querySelector(".app-window-body");return {wide:document.documentElement.scrollWidth>innerWidth||body.scrollWidth>body.clientWidth,
        small:[...dialog.querySelectorAll("button")].filter(node=>node.getBoundingClientRect().height<44).map(node=>node.id),
        cut:[...dialog.querySelectorAll("h2,h3,p,strong,span,small,b")].filter(node=>node.scrollWidth>node.clientWidth+1&&getComputedStyle(node).display!=="inline").map(node=>node.textContent),
        bars:[...dialog.querySelectorAll("[role=progressbar]")].map(bar=>[bar.getAttribute("aria-label"),bar.getAttribute("aria-valuenow"),bar.getAttribute("aria-valuetext")]),focus:dialog.contains(document.activeElement)};});
      assert.deepEqual([found.wide,found.small,found.cut,found.focus],[false,[],[],true],width+" "+language);
      assert.deepEqual(found.bars.map(bar=>bar[1]),["100","25","0","0"]);assert.equal(found.bars[3][0],"Um microfone <b>novo</b>","the name is only text");
      if (language==="pt-BR") assert.match(found.bars[1][2].replace(/\u00a0/g," "),/^25%\. R\$ 35,50 de R\$ 140\. Faltam R\$ 104,50$/);
      if (axe) {await page.addScriptTag({path:axe});assert.deepEqual(await page.evaluate(()=>axe.run("dialog.app-support").then(result=>result.violations.map(item=>[item.id,item.nodes.length,item.nodes[0].target]))),[],width+" axe");}
      if (photos) await page.screenshot({path:photos+"/apoio-"+width+"-"+theme+".png"});
      await window.locator("#supportPix").click();assert.deepEqual(await page.evaluate(()=>__opened),[["https://livepix.gg/lancemate","_blank","noopener,noreferrer"]]);
      await window.locator("#supportCard").click();assert.deepEqual(await page.evaluate(()=>__opened[1]),["https://github.com/sponsors/CaioWill","_blank","noopener,noreferrer"]);
      assert(work.asked.length&&work.asked.every(call=>call.join("|")==="POST|{}|"),"no account goes along");
      await window.locator("#supportBack").click();assert.equal(await window.count(),0);assert.deepEqual(work.errors,[]);await work.context.close();
    }
    // Gave outside and came back: the goals are asked again, and the bar shows the new total without leaving the screen
    {const work=await app();await show(work);const bar=work.window.locator("[role=progressbar]").nth(1);await bar.waitFor();assert.equal(await bar.getAttribute("aria-valuenow"),"25");
      const seen=on=>work.page.evaluate(on=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>!on});document.dispatchEvent(new Event("visibilitychange"));},on),calls=work.asked.length;
      await seen(false);await seen(true);assert.equal(work.asked.length,calls,"only after opening the page of the donation");
      work.state.answer={shown:true,started:true,goals:GOALS.map((item,at)=>at===1?{...item,raised:7000}:item)};await work.window.locator("#supportPix").click();await seen(false);await seen(true);
      await work.page.waitForFunction(()=>document.querySelectorAll("#supportGoals [role=progressbar]")[1]?.getAttribute("aria-valuenow")==="50");assert.deepEqual(work.errors,[]);await work.context.close();}
    // Opened again at once, it does not ask again
    {const work=await app();await show(work);await work.window.locator("[role=progressbar]").first().waitFor();await work.window.locator("#supportBack").click();const calls=work.asked.length;await show(work);assert.equal(await work.window.locator("[role=progressbar]").count(),4);assert.equal(work.asked.length,calls);await work.context.close();}
    // Nothing given this month: the same bars, at zero, with how much is missing and what each one is for
    for (const [language,said,why] of [["pt-BR",/^0%\. R\$ 0 de R\$ 140\. Faltam R\$ 140$/,"Contas, partidas pela internet e a cópia do seu progresso."],["en",/^0%\. R\$ 0 of R\$ 140\. R\$ 140 to go$/,"Accounts"],["es",/^0%\. R\$ 0 de R\$ 140\. /,"Cuentas"]]) {
      const work=await app({language,answer:{shown:true,started:false,goals:GOALS.map(item=>({...item,raised:0}))}}),{window}=work;await show(work);await window.locator("[role=progressbar]").first().waitFor();
      const bars=window.locator("[role=progressbar]");assert.deepEqual(await bars.evaluateAll(list=>list.map(bar=>bar.getAttribute("aria-valuenow"))),["0","0","0","0"]);
      assert.match((await bars.first().getAttribute("aria-valuetext")).replace(/\u00a0/g," "),said);assert.equal(await window.locator("[data-done],.support-why").count(),0);
      assert((await window.locator(".support-goals li").first().textContent()).includes(why));assert.equal(await window.locator(".support-reason").count(),3,"a goal the owner wrote has no reason to show");
      if (photos) await work.page.screenshot({path:photos+"/apoio-zero-"+language+".png"});
      assert.deepEqual(work.errors,[]);await work.context.close();
    }
    // From the first real a small piece shows, and what is written stays true; at zero there is none, and a full one stays full
    {const work=await app({answer:{shown:true,started:true,goals:[goal("server","month",15000,15000),goal("play","once",15000,1),goal("claude","month",59000,200),goal("x","once",15000,0)]}}),{window}=work;await show(work);await window.locator("[role=progressbar]").first().waitFor();
      const bars=await window.locator("[role=progressbar]").evaluateAll(list=>list.map(bar=>[bar.getAttribute("aria-valuenow"),bar.getAttribute("aria-valuetext").replace(/\u00a0/g," "),Math.round(bar.firstElementChild.getBoundingClientRect().width),Math.round(bar.getBoundingClientRect().width)]));
      assert.deepEqual(bars.map(bar=>bar[2]),[bars[0][3],8,8,0]);assert.deepEqual(bars.map(bar=>bar[0]),["100","0","0","0"]);assert.equal(bars[1][1],"0%. R$ 0,01 de R$ 150. Faltam R$ 149,99");assert.equal(bars[2][1],"0%. R$ 2 de R$ 590. Faltam R$ 588");
      if (photos) await work.page.screenshot({path:photos+"/apoio-pedacinho.png"});await work.context.close();}
    // No server, no internet, refused and strange answers: the reasons, no bar with an invented zero, and the button works
    const strange=[{shown:true,started:true,goals:[goal("x","year",1,0)]},{shown:true,started:true,goals:[goal("x","month",0,0)]},{shown:true,started:true,goals:[goal("x","month",10,-1)]},{shown:true,started:true,goals:Array(9).fill(GOALS[0])},{shown:true,goals:GOALS},{shown:1,started:true,goals:[]},[],null];
    for (const options of [{server:false},{answer:"down"},{answer:404},{answer:429},...strange.map(answer=>({answer}))]) {
      const work=await app(options);await show(work);await work.page.waitForTimeout(250);
      assert.equal(await work.window.locator("[role=progressbar]").count(),0);assert((await work.window.locator(".support-why li").count())>=3,JSON.stringify(options));
      if (photos&&options.server===false) await work.page.screenshot({path:photos+"/apoio-sem-metas.png"});
      await work.window.locator("#supportPix").click();assert.equal(await work.page.evaluate(()=>__opened.length),1);assert.deepEqual(work.errors,[]);await work.context.close();
    }
    // Hidden by the owner: the screen says so, the entries go away and stay away, and come back when the owner shows it again
    let work=await app({answer:{shown:false,started:false,goals:[]}});await work.page.evaluate(()=>openSupport());await work.window.locator("#supportGoals [role=status]").waitFor();
    assert.equal(await work.window.locator("#supportPix").count(),0);await work.window.locator("#supportBack").click();await work.page.evaluate(()=>selectTab("more"));assert(await work.page.locator("#moreSupport").isHidden());
    await work.page.reload();await work.page.evaluate(()=>historyReady);await work.page.evaluate(()=>selectTab("more"));assert(await work.page.locator("#moreSupport").isHidden());
    const before=work.asked.length;await work.page.evaluate(()=>{selectTab("jogar");selectTab("more");});await work.page.waitForTimeout(200);assert.equal(work.asked.length,before,"once a day");
    work.state.answer={shown:true,started:true,goals:GOALS};await work.page.evaluate(()=>{writeSaved("lcSupport",{shown:false,at:Date.now()-90000000});});await work.page.reload();await work.page.evaluate(()=>historyReady);await work.page.evaluate(()=>selectTab("more"));await work.page.locator("#moreSupport").waitFor();assert.deepEqual(work.errors,[]);await work.context.close();
    // Android opens the page itself; when it can not, the address is on the screen
    work=await app({server:false,init:()=>{addEventListener("DOMContentLoaded",()=>{window.__native=0;setTimeout(()=>{window.LanceDesktopSupport={open:async()=>{if(++window.__native>1)throw new Error("no");},card:async()=>{throw new Error("no");}};});});}});
    await show(work);await work.window.locator("#supportPix").click();assert.equal(await work.window.locator("#supportStatus").textContent(),"");
    await work.window.locator("#supportPix").click();await work.window.locator("#supportStatus b").waitFor();assert.equal(await work.window.locator("#supportStatus b").textContent(),"livepix.gg/lancemate");
    await work.window.locator("#supportCard").click();await work.page.waitForFunction(()=>document.querySelector("#supportStatus b")?.textContent==="github.com/sponsors/CaioWill");
    assert.deepEqual(await work.page.evaluate(()=>[__native,__opened.length]),[2,0]);assert.deepEqual(work.errors,[]);await work.context.close();
    console.log("Apoiar o LanceMate: metas, mês sem doação, sem servidor, escondida, respostas estranhas e saída do app.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
