// SPDX-License-Identifier: AGPL-3.0-only
// Bottom menu style (floating capsule or fixed bar) and the default name of the adaptive bot.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const labels={"pt-BR":["Aprender","Jogar","Analisar","Mais"],en:["Learn","Play","Analyze","More"],es:["Aprender","Jugar","Analizar","Más"]};
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));

// Real geometry: capsule or bar, icons only with hidden names, touch targets and nothing trapped behind the menu.
const measure=p=>p.evaluate(()=>{
  const nav=document.querySelector("#appNav"),main=document.querySelector("#appMain"),fab=document.querySelector("#quickPlay"),box=e=>e.getBoundingClientRect();
  const n=box(nav),f=box(fab),m=box(main),style=getComputedStyle(nav);
  main.scrollTop=main.scrollHeight;
  const covered=[...main.querySelectorAll("button,a[href],select,input,summary,textarea")].filter(e=>e.getClientRects().length&&!e.closest("dialog:not([open])"))
    .filter(e=>{const r=box(e);return r.bottom>n.top-1&&r.top<n.bottom&&r.right>n.left&&r.left<n.right;}).map(e=>e.id||e.textContent.trim().slice(0,30));
  main.scrollTop=0;
  return {position:style.position,radius:parseFloat(style.borderTopLeftRadius),width:n.width,height:n.height,left:n.left,right:innerWidth-n.right,bottom:innerHeight-n.bottom,top:n.top,
    mainBottom:m.bottom,covered,overflow:document.documentElement.scrollWidth-innerWidth,
    fabVisible:!fab.hidden&&getComputedStyle(fab).visibility!=="hidden",fabGap:n.top-f.bottom,
    items:[...nav.querySelectorAll("button[data-t]")].filter(e=>e.getClientRects().length).map(e=>{
      const r=box(e),s=e.querySelector("span"),t=box(s),cs=getComputedStyle(e);
      return {tab:e.dataset.t,text:s.textContent,w:r.width,h:r.height,named:t.width>1||t.height>1,icon:[...e.querySelectorAll("svg")].filter(i=>i.getClientRects().length).map(i=>box(i)).map(i=>i.width>=22&&i.height>=22&&Math.abs(i.left+i.right-r.left-r.right)<=2&&Math.abs(i.top+i.bottom-r.top-r.bottom)<=2),
        current:e.getAttribute("aria-current"),background:cs.backgroundColor,shadow:cs.boxShadow,round:parseFloat(cs.borderTopLeftRadius)};
    })};
});

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const scenes=[[320,640,"pt-BR","normal",""],[320,640,"es","extra",""],[390,844,"pt-BR","normal",""],[390,844,"en","extra","christmas"],[390,844,"es","large","halloween"],
      [760,1024,"pt-BR","normal",""],[1099,800,"en","normal","chess"],[844,390,"pt-BR","normal",""],[844,390,"es","extra","junina"],[1100,800,"pt-BR","normal",""],[1440,900,"en","normal","newyear"]];
    for (const [width,height,language,textSize,season] of scenes) for (const theme of ["dark","light"]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,colorScheme:theme,serviceWorkers:"block"});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      const p=await context.newPage(),errors=[],name=[width,height,language,textSize,season||"padrão",theme].join(" ");
      p.on("pageerror",error=>errors.push(error.message));
      p.on("console",message=>{if(message.type()==="error"&&!/ERR_FAILED|404|Failed to load/.test(message.text()))errors.push(message.text());});
      p.setDefaultTimeout(8000);
      try {
        await openWorkspace(p,url);
        assert.equal(await p.evaluate(()=>document.documentElement.dataset.navStyle),"floating","flutuante é o padrão");
        await p.evaluate(([language,textSize,season])=>{
          Object.assign(prefs,{language,textSize});if(season)Object.assign(prefs,{seasonMode:"manual",seasonTheme:season});applyPrefs();
        },[language,textSize,season]);
        const desktop=width>=1100;
        for (const tab of ["aprender","jogar","analysis","more","profile"]) {
          await p.evaluate(tab=>{selectTab(tab);draw();},tab);await settle(p);
          const m=await measure(p),info=name+" "+tab+" "+JSON.stringify(m);
          assert(m.overflow<=1,info);
          if (desktop) { assert(m.position!=="fixed"&&m.left===0&&m.height>=height-1,info);continue; }
          assert.equal(m.position,"fixed",info);
          if (height<550) assert(m.right===0&&m.top===0&&m.bottom===0&&m.width<=64,info); // deitado: na lateral, ver side-bars-browser
          else {assert(m.radius>=m.height/2-1,info);assert(m.left>=11&&m.right>=11&&m.bottom>=7,info);assert(Math.abs(m.left-m.right)<=1,info);}
          assert.deepEqual(m.covered,[],info);
          assert.deepEqual(m.items.map(item=>item.text),labels[language],info);
          assert(m.items.every(item=>item.w>=44&&item.h>=44&&!item.named&&item.icon.length===1&&item.icon[0]),info);
          if (m.fabVisible&&height>=550) assert(m.fabGap>=8,info);
          const on=m.items.filter(item=>item.current),off=m.items.filter(item=>!item.current);
          assert(on.length===1&&on[0].round>=(height<550?16:20)&&!/inset 0px -3px/.test(on[0].shadow),info);
          assert(off.every(item=>item.background!==on[0].background),info);
        }
        await p.evaluate(()=>{selectTab("aprender");draw();});
        if (process.env.LANCE_AXE_SOURCE) {
          if (!await p.evaluate(()=>Boolean(window.axe))) await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE}).catch(async()=>p.evaluate(require("node:fs").readFileSync(process.env.LANCE_AXE_SOURCE,"utf8")));
          const result=await p.evaluate(()=>axe.run(document.querySelector("#appNav"),{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}}));
          assert.deepEqual(result.violations.map(v=>v.id+": "+v.nodes.map(n=>n.failureSummary).join(" | ")),[],name);
          console.log("PASS axe",name);
        }

        // The choice lives in Settings, Appearance; it applies at once and survives a reload.
        await p.evaluate(()=>{settingsPages.open("settingsLook");draw();});
        const select=p.locator('.settings-group[aria-labelledby="settingsLook"] [data-pref="navStyle"]');
        assert.equal(await select.inputValue(),"floating");
        assert.deepEqual(await select.locator("option").evaluateAll(options=>options.map(o=>o.value)),["floating","classic"]);
        assert.equal(await p.locator(".nav-style-note").isVisible(),desktop);
        await select.selectOption("classic");await settle(p);
        assert.equal(await p.evaluate(()=>document.documentElement.dataset.navStyle),"classic");
        assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("lcPrefs")).navStyle),"classic");
        if (!desktop) {
          const m=await measure(p),info=name+" barra fixa "+JSON.stringify(m);
          assert(m.items.every(item=>!item.named),info);
          if (height<550) assert(m.right===0&&m.top===0&&m.bottom===0&&m.width<=64,info);
          else assert(m.position!=="fixed"&&m.left===0&&m.right===0&&m.bottom===0&&Math.abs(m.mainBottom-m.top)<=1,info);
          if (m.fabVisible&&height>=550) assert(m.fabGap>=8,info);
        }
        // Before any application script runs, the first paint already knows the saved style.
        await p.addInitScript(()=>document.addEventListener("readystatechange",()=>{window.firstNavStyle??=document.documentElement.dataset.navStyle;}));
        await p.reload();await p.evaluate(()=>historyReady);
        assert.deepEqual(await p.evaluate(()=>[window.firstNavStyle,document.documentElement.dataset.navStyle,prefs.navStyle]),["classic","classic","classic"]);
        await p.evaluate(()=>{settingsPages.open("settingsLook");draw();});
        await select.selectOption("floating");await settle(p);
        assert.equal(await p.evaluate(()=>document.documentElement.dataset.navStyle),"floating");

        // Activities hide the menu and reopen it as the usual side list, in either style.
        await p.evaluate(()=>{selectTab("aprender");openLab();});await settle(p);
        assert(await p.locator("#appNav").isHidden());
        await p.locator("#workspaceOptions").click();await settle(p);
        const menu=await p.locator("#appNav").evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {column:s.flexDirection,radius:s.borderTopLeftRadius,top:r.top,bottom:r.bottom,right:r.right,vw:innerWidth,vh:innerHeight};});
        assert(menu.column==="column"&&menu.radius==="8px"&&menu.top>=0&&menu.bottom<=menu.vh&&menu.right<=menu.vw,name+JSON.stringify(menu));
        await p.keyboard.press("Escape");assert(await p.locator("#appNav").isHidden());
        assert.deepEqual(errors,[],name);
        console.log("PASS menu",name);
      } finally { await context.close(); }
    }

    // Maia is the default name; a saved name wins everywhere, and old records only change on screen.
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const p=await context.newPage(),errors=[];p.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(p,url);
    for (const [language,detail] of [["pt-BR","Contra o app · no seu nível"],["en","Against the app · at your level"],["es","Contra la app · a tu nivel"]]) {
      await p.evaluate(language=>{prefs.language=language;prefs.botName="";applyPrefs();selectTab("jogar");draw();},language);
      const row=p.locator('[data-m="bot"]').first();
      assert.equal(await row.locator("strong").textContent(),"Maia");assert.equal(await row.locator("small").textContent(),detail);
      assert.deepEqual(await p.evaluate(()=>{mode="bot";return [modeTitle("bot",true),opponentName(),historyTitle({m:"bot",mv:[]}),historyTitle({m:"bot",opponent:"Bot adaptativo",mv:[]}),historyTitle({m:"bot",opponent:"Zeca",mv:[]})];}),
        ["Maia","Maia","Maia","Maia","Zeca"]);
      await p.evaluate(()=>{settingsPages.open("settingsPlay");draw();});
      assert.equal(await p.locator("#botName").getAttribute("placeholder"),"Maia");assert.equal(await p.locator("#botName").inputValue(),"");
      assert.equal(await p.locator('[data-pref=quickMode] option[value=bot]').textContent(),"Maia");
    }
    await p.locator("#botName").fill("<b>Zeca</b>");
    assert.equal(await p.locator('[data-pref=quickMode] option[value=bot]').textContent(),"<b>Zeca</b>");
    await p.evaluate(()=>{selectTab("jogar");draw();});
    assert.equal(await p.locator('[data-m="bot"] strong').first().textContent(),"<b>Zeca</b>");
    assert.deepEqual(errors,[]);await context.close();
    console.log("PASS nome Maia nos três idiomas e nome personalizado preservado");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
