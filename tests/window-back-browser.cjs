// SPDX-License-Identifier: AGPL-3.0-only
// One way back everywhere: the round arrow beside the title. No strip that says "Voltar" on top, no grid on top that
// only jumps inside its own page, and the side menu offers the same as "Mais".
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const REPORT={v:1,id:"r1",curso:"xadrez",unidade:"",item:"lab:1",parte:"",categoria:"outro",trecho:"",esperado:"",texto:"Teste",versao:"1.2.3",idioma:"pt-BR",data:"2026-12-24T12:00:00.000Z",estado:"enviado"};
// [name, how it opens, the window, its arrow, the button that must take the focus back]
const WINDOWS=[
  ["Notificações",()=>{document.querySelector("#moreNotices").focus();document.querySelector("#moreNotices").click();},"#noticeCenter","#noticeBack","moreNotices"],
  ["Apoiar",()=>{document.querySelector("#moreSupport").focus();document.querySelector("#moreSupport").click();},"dialog.app-support","#supportBack","moreSupport"],
  ["Compartilhar",()=>{document.querySelector("#moreShare").focus();document.querySelector("#moreShare").click();},"#shareApp","#shareBack","moreShare"],
  ["Meus relatos",()=>{document.querySelector("#moreReports").focus();document.querySelector("#moreReports").click();},".content-report-dialog",".content-report-dialog [data-social-close]","moreReports"],
  ["Relógio",()=>{selectTab("jogar");document.querySelector("#openPhysicalClock").focus();document.querySelector("#openPhysicalClock").click();},"#physicalClock","#physicalClockClose","openPhysicalClock"],
  ["Tabuleiro",()=>{selectTab("config");document.querySelector('[data-appearance-open="board"]').click();},"#appearanceChoiceDialog","#appearanceChoiceBack",null],
  ["Tema",()=>{selectTab("config");document.querySelector('[data-appearance-open="palette"]').click();},"#appearanceChoiceDialog","#appearanceChoiceBack",null]
];
// A strip is a button that says only "go back", wider than an arrow, in the top of what is open.
const strips=(page,root)=>page.evaluate(root=>{
  const host=document.querySelector(root),top=host.getBoundingClientRect().top;
  return [...host.querySelectorAll("button")].filter(e=>e.getClientRects().length&&/^[‹←\s]*(Voltar|Back|Volver)$/i.test((e.getAttribute("aria-label")||e.textContent).trim()))
    .map(e=>e.getBoundingClientRect()).filter(r=>r.top-top<120&&r.width>48).length;
},root);
const SIZES=[[320,640,"es","extra","light"],[390,844,"pt-BR","normal","dark"],[844,390,"en","large","light"],[1180,760,"pt-BR","normal","dark"]];
// What "Mais" and the side menu offer, by name; Sharing and Support are shorter on the side.
const names=page=>page.evaluate(()=>{
  const shown=e=>!e.hidden&&(!e.dataset.only||e.dataset.only===appShell.course());
  const side=[...document.querySelectorAll("#appNav .desktop-destinations button")].filter(shown).map(e=>e.querySelector("span").textContent.trim());
  const more=[...document.querySelectorAll("#morePage button")].filter(shown).map(e=>e.querySelector("strong").textContent.trim()).map(name=>["Compartilhar","Apoiar"].map(short=>name===uiText(short+" o LanceMate")?uiText(short):"").join("")||name);
  return {side,more};
});

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height,language,scale,theme] of SIZES) {
      const {context,page,errors}=await signedApp(browser,openWorkspace,base,adminServer({role:"owner"}),{width,height,language,theme,scale}),size=[width,height,language,scale].join(" ");
      await page.locator("#moreAdmin:not([hidden])").waitFor({state:"attached"});
      // 1. The two lists, without reports and with one
      for (const reports of [0,1]) {
        await page.evaluate(row=>crSave(row?[row]:[]),reports?REPORT:null);
        const {side,more}=await names(page);
        assert.deepEqual([...side].sort(),[...more].sort(),size+": o menu do lado e o Mais oferecem o mesmo");
        assert.equal(side.length,reports?11:10,size+" "+side);
        assert(side.includes({"pt-BR":"Compartilhar",en:"Share",es:"Compartir"}[language]),size+": traduzido "+side);
      }
      const order=await page.evaluate(()=>[...document.querySelectorAll("#appNav .desktop-destinations button")].map(e=>e.id||e.dataset.t).slice(-6));
      assert.deepEqual(order,["settingsNav","navShare","navSupport","navReports","help","navAdmin"]);
      // 2. The windows
      for (const [name,open,root,arrow,opener] of WINDOWS) for (const way of ["seta","Esc"]) {
        await page.evaluate(()=>selectTab("more"));
        await page.evaluate(open);const dialog=page.locator(root),back=page.locator(arrow),where=size+" "+name;await dialog.waitFor();
        const m=await page.evaluate(([root,arrow])=>{
          const box=e=>e.getBoundingClientRect(),b=document.querySelector(arrow),d=document.querySelector(root),h=d.querySelector("h1,h2"),r=document.createRange();r.selectNodeContents(h);const t=box(r),head=box(b.closest(".window-head"));
          return {w:box(b).width,h:box(b).height,round:getComputedStyle(b).borderTopLeftRadius,label:b.getAttribute("aria-label"),text:b.textContent.trim(),beside:box(b).right<=t.left+1&&box(b).top<t.bottom&&box(b).bottom>t.top,
            centre:Math.abs(t.left+t.width/2-head.left-head.width/2),overflow:d.scrollWidth-d.clientWidth};
        },[root,arrow]);
        assert(m.w===44&&m.h===44&&m.round==="50%"&&m.text==="",where+" "+JSON.stringify(m));
        assert.equal(m.label,{"pt-BR":"Voltar",en:"Back",es:"Volver"}[language],where);
        assert(m.beside&&m.centre<=1&&m.overflow<=1,where+" "+JSON.stringify(m));
        assert.equal(await strips(page,root),0,where+": faixa Voltar");
        // The app's windows ignore a touch in the first 350 ms, the second one of a double tap: no person is that quick.
        await page.waitForTimeout(400);
        if (way==="seta") await back.click(); else await page.keyboard.press("Escape");
        // A window made on the spot leaves the page a moment after it closes; the next round looks for only one.
        await page.waitForFunction(root=>{const d=document.querySelector(root);return !d||!d.open&&(d.id||!d.isConnected);},root);
        if (opener) assert.equal(await page.evaluate(()=>document.activeElement.id),opener,where+": o foco volta ("+way+")");
      }
      // 3. Notices: what cannot be done is not shown, and adjusting opens the right place
      await page.evaluate(()=>{selectTab("more");notifications.openCenter();});
      assert(await page.locator("#noticeReadAll").isHidden()&&await page.locator("#noticeClear").isHidden(),size+": sem aviso não há o que limpar");
      await page.locator("#noticeAdjust").click();
      assert.equal(await page.evaluate(()=>tab),"config");
      assert(await page.locator(".notify-settings").isVisible(),size+": os ajustes dos avisos ficam à vista");
      const at=await page.locator("#notifySystem").evaluate(e=>e.closest("label").getBoundingClientRect().top);
      assert(at>0&&at<height,size+": abre na parte certa "+at);
      // 4. The side menu opens the same windows, and every item can be reached on a low screen
      if (width>=1100) {
        await page.evaluate(()=>{prefs.textSize="extra";applyPrefs();});await page.setViewportSize({width,height:530});
        for (const [id,root,arrow] of [["navShare","#shareApp","#shareBack"],["navReports",".content-report-dialog",".content-report-dialog [data-social-close]"]]) {
          await page.locator("#"+id).click();await page.locator(root).waitFor();await page.locator(arrow).click();
          assert.equal(await page.evaluate(()=>document.activeElement.id),id);
        }
        await page.locator("#navAdmin").scrollIntoViewIfNeeded();
        const last=await page.locator("#navAdmin").boundingBox();assert(last.y>=0&&last.y+last.height<=530,"o menu do lado rola até o fim");
        await page.setViewportSize({width,height});
      }
      // 5. The screens: no strip, and no group on top that only moves the same page
      for (const tab of ["aprender","jogar","analysis","more","library","profile","achievements","community","hist","help","admin","config"]) {
        await page.evaluate(tab=>{if(tab==="admin")document.querySelector("#moreAdmin").click();else ["aprender","jogar","analysis","more","config"].includes(tab)?selectTab(tab):openShellDestination(tab);},tab);
        await page.waitForTimeout(80);
        assert.equal(await strips(page,"#appMain"),0,size+" "+tab+": faixa Voltar");
        const jumps=await page.evaluate(()=>{
          const main=document.querySelector("#appMain"),own=Element.prototype.scrollIntoView;let moved=0;
          const groups=[...main.querySelectorAll("nav,[role=navigation]")].filter(e=>e.getClientRects().length&&e.querySelectorAll("button,a").length>2);
          Element.prototype.scrollIntoView=function(...a){moved++;return own.apply(this,a);};
          try {
            return groups.filter(group=>{const before=[...main.querySelectorAll("h1,h2")].map(e=>e.textContent).join();moved=0;[...group.querySelectorAll("button,a")].at(-1).click();
              return moved&&before===[...main.querySelectorAll("h1,h2")].map(e=>e.textContent).join();}).length;
          } finally {Element.prototype.scrollIntoView=own;}
        });
        assert.equal(jumps,0,size+" "+tab+": grade que só pula na página");
      }
      assert.deepEqual(errors,[],size);await context.close();
    }
    console.log("PASS window-back-browser");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
