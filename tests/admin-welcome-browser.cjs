// SPDX-License-Identifier: AGPL-3.0-only
// Whoever has just been called to the team: the notice, the entry, the key, the first code and the Administration open. Fictional data.
const assert=require("node:assert/strict");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_PHOTOS;
// It is always noon here: in the quiet hours the notice waits, and the test would fail at night.
const ahead=12-new Date().getUTCHours(),timezoneId="Etc/GMT"+(ahead<0?"+":"-")+Math.abs(ahead);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const fits=async(page,name)=>assert.deepEqual(await page.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll("#mobileAdmin button,#mobileAdmin input")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent||e.name)]),[false,[]],name);
  try {
    // The server before the 043: everything as it was, and nothing in sight
    let server=adminServer({role:"administrator",member:false,noInvite:true}),work=await signedApp(browser,openWorkspace,base,server);
    await work.page.waitForFunction(()=>adminAccess.user);assert(await work.page.locator("#moreAdmin").isHidden());assert.deepEqual(work.errors,[]);await work.context.close();

    // Through the Android bridge, the key and its drawing arrive whole: up to 900 KB with a long email.
    server=adminServer({role:"administrator",invited:"administrator"});work=await signedApp(browser,openWorkspace,base,server);
    assert.equal(await work.page.evaluate(async()=>{
      if(typeof nativeOnlineExchange!=="function")await new Promise((done,fail)=>document.head.append(Object.assign(document.createElement("script"),{src:"./core/android-online.js",onload:done,onerror:fail})));
      const bytes=new TextEncoder().encode(JSON.stringify({totp:{qr_code:"x".repeat(900*1024)}}));
      window.LanceOnline={begin:()=>true,append:()=>true,cancel(){},commit(id){setTimeout(()=>lanceOnlineReady(id,200,bytes.length));return true;},
        readChunk:(id,offset)=>btoa(String.fromCharCode(...bytes.subarray(offset,offset+12*1024)))};
      try{return (await (await nativeOnlineExchange("/auth/v1/factors","{}")).json()).totp.qr_code.length;}catch(error){return error.message;}finally{delete window.LanceOnline;}
    }),900*1024);await work.context.close();

    for (const [width,height,language,theme,scale] of [[390,844,"pt-BR","dark"],[320,640,"es","light","extra"],[1300,812,"en","dark"]]) {
      server=adminServer({role:"administrator",invited:"administrator"});work=await signedApp(browser,openWorkspace,base,server,{width,height,language,theme,scale,timezoneId});
      const {page,panel,errors}=work,shot=async name=>{if(photos)await page.screenshot({path:photos+"/adm-"+width+"-"+name+".png"});};
      await page.waitForFunction(()=>adminAccess.invited==="administrator");
      // Told once, and it stays in Notifications
      assert.equal(await page.evaluate(()=>notifications.list().filter(item=>item.type==="team").length),1);await page.locator("#noticeBanner").waitFor();await shot("aviso");
      await page.evaluate(()=>adminFindEntry());assert.equal(await page.evaluate(()=>notifications.list().filter(item=>item.type==="team").length),1);
      await page.locator("#noticeBanner .app-notice-close").click();
      await page.locator(width>1000?"#navAdmin":"#moreAdmin").click();
      const create=panel.locator("button.adm-primary");await create.waitFor();await page.waitForTimeout(250);await fits(page,"intro");await shot("1");
      assert.equal(await panel.locator(".adm-steps li").count(),2);
      // Without an answer it says so, and the button works again
      server.down.add("factors");await create.click();await panel.locator("[role=alert]").filter({hasText:/\S/}).waitFor();server.down.delete("factors");
      await create.click();const key=panel.locator(".adm-key code");await key.waitFor();assert.equal(await key.textContent(),"JBSW Y3DP EHPK 3PXP JBSW Y3DP EHPK 3PXP");
      await page.context().grantPermissions(["clipboard-read","clipboard-write"]);await panel.locator(".adm-key button").click();
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),"JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP");
      assert.equal(await panel.locator(".adm-qr").isVisible(),width>=760,"the drawing is for whoever has the phone in the other hand");
      await fits(page,"key");await shot("2");
      // Back returns to the explanation, and the key leaves the screen
      await page.evaluate(()=>lanceNativeBack());await create.waitFor();assert.equal(await key.count(),0);await create.click();await key.waitFor();
      const code=panel.locator("input[autocomplete=one-time-code]");await code.fill("000000");await panel.locator(".adm-first [role=alert]").filter({hasText:/\S/}).waitFor();assert.equal(await code.inputValue(),"");
      await panel.locator(".adm-first").scrollIntoViewIfNeeded();await shot("3");
      await code.fill("123456");await panel.locator("[data-area=reports]").waitFor();await page.waitForTimeout(400);await shot("4");
      assert.equal(await page.evaluate(()=>JSON.stringify({...localStorage}).includes("JBSW")),false,"the key is never kept");
      // From now on it is an administrator like the others
      await page.evaluate(()=>{selectTab("more");return adminFindEntry();});assert.deepEqual(await page.evaluate(()=>[adminAccess.factors.length,adminAccess.invited]),[1,""]);
      assert.deepEqual(errors,[]);await work.context.close();console.log("ok",width,language);
    }
    // On a phone that never opens "Mais", the question is asked on its own, once
    server=adminServer({role:"administrator",invited:"moderator"});work=await signedApp(browser,openWorkspace,base,server);
    await work.page.evaluate(()=>{localStorage.removeItem("lcAdminAsked");adminAccess={user:null,factors:[],invited:""};selectTab("jogar");});await work.page.waitForFunction(()=>adminAccess.invited==="moderator");
    const asked=server.calls.filter(name=>name==="invited").length;await work.page.evaluate(()=>{selectTab("analysis");selectTab("jogar");});await work.page.waitForTimeout(400);
    assert.equal(server.calls.filter(name=>name==="invited").length,asked);assert.deepEqual(work.errors,[]);await work.context.close();
    console.log("Convite da equipe: aviso, chave, primeiro código e Administração aberta.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
