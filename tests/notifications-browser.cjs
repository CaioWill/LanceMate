// SPDX-License-Identifier: AGPL-3.0-only
// Local notices: preferences, quiet hours, privacy, account boundary and delivery.
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {goToAppTab,openSettings}=require("./navigation-helpers.cjs");

const app="https://lancemate.test", auth="https://testlance.supabase.co";
const owner="10000000-0000-4000-8000-000000000001";
const root=path.join(__dirname,"../app");
const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",
  ".woff2":"font/woff2",".png":"image/png",".json":"application/json",".wasm":"application/wasm",".mjs":"text/javascript"};
const cors={"access-control-allow-origin":app,"access-control-allow-methods":"GET, POST, OPTIONS",
  "access-control-allow-headers":"content-type, apikey, authorization"};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    await context.route("**/*",async route=>{
      const request=route.request(), url=new URL(request.url());
      if (url.origin===app) {
        if (url.pathname==="/raw/online.json") return route.fulfill({json:{url:auth,publishableKey:"sb_publishable_test_only_0000000000000"}});
        const file=path.join(root,url.pathname==="/"?"index.html":url.pathname);
        const body=await fs.readFile(file).catch(()=>null);
        return body?route.fulfill({body,contentType:types[path.extname(file)]||"application/octet-stream"}):
          route.fulfill({status:404,body:""});
      }
      if (url.origin!==auth) return route.abort();
      if (request.method()==="OPTIONS") return route.fulfill({status:204,headers:cors});
      const send=json=>route.fulfill({json,headers:cors});
      if (url.pathname==="/auth/v1/token") return send({access_token:"test.access.token",refresh_token:"test-refresh",
        expires_in:3600,user:{id:owner,identities:[{provider:"email"}]}});
      if (url.pathname==="/auth/v1/logout") return route.fulfill({status:204,headers:cors});
      return send({ratings:[],profile:null,invites:[{code:"a".repeat(24),username:"rival_teste"}],
        contacts:[{username:"colega",state:"received"}],blocked:[]});
    });
    // Record system notifications and allow the test to move the app to the background.
    await context.addInitScript(()=>{
      window.systemNotices=[];
      localStorage.setItem("lcFirstAccess",'"done"');
      window.Notification=class {
        static permission="granted";
        static requestPermission() {return Promise.resolve("granted");}
        constructor(title,options) {window.systemNotices.push({title,body:options.body});}
      };
      Object.defineProperty(document,"hidden",{configurable:true,get:()=>Boolean(window.backgrounded)});
      // Fixed daytime so quiet hours never depend on when the test runs.
      const Real=Date, start=new Real(2026,11,21,12,30,0).getTime(), base=Real.now();
      window.Date=class extends Real {
        constructor(...args) {super(...(args.length?args:[start+Real.now()-base]));}
        static now() {return start+Real.now()-base;}
      };
    });
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const load=async()=>{
      await page.goto(app+"/");
      await page.evaluate(async()=>{await historyReady;await accountSession.read();});
    };
    const types_=()=>page.evaluate(()=>notifications.list().map(item=>item.type));
    await load();

    await goToAppTab(page,"more");
    assert.equal(await page.locator("#moreNotices [data-notice-count]").isHidden(),true);
    await page.locator("#moreNotices").click();
    assert.equal(await page.locator("#noticeCenter .notice-empty").textContent(),"Nenhum aviso por enquanto.");
    await page.locator("#noticeBack").click();

    // A visible app shows a short banner once; the same event is not repeated.
    assert.deepEqual(await page.evaluate(()=>[
      notifications.notify("review",{key:"r1",params:{count:2}}),notifications.notify("review",{key:"r1"})]),[true,false]);
    await page.locator("#noticeBanner").waitFor();
    assert.equal(await page.locator("#noticeBanner p").textContent(),"Há revisões prontas para quando você quiser.");
    for (const button of await page.locator("#noticeBanner button").all()) assert.ok((await button.boundingBox()).height>=44);
    await page.locator("#noticeBanner button").last().click();
    assert.equal(await page.locator("#noticeBanner").count(),0);
    assert.equal(await page.locator("#moreNotices [data-notice-count]").textContent(),"1");

    // Preferences persist and a disabled category records nothing.
    await openSettings(page);
    await page.locator('[data-notify="review"]').uncheck();
    await page.locator("#notifyDetails").selectOption("on");
    await page.locator("#notifyStudyAt").selectOption("19:00");
    await load();
    assert.deepEqual(await page.evaluate(()=>{const s=notifications.settings();return [s.categories.review,s.details,s.studyAt];}),[false,true,"19:00"]);
    assert.equal(await page.evaluate(()=>notifications.notify("review",{key:"r2"})),false);
    await openSettings(page);
    await page.locator("#notifyDefaults").click();
    assert.deepEqual(await page.evaluate(()=>{const s=notifications.settings();return [s.categories.review,s.details,s.studyAt,s.system,s.quiet];}),
      [true,false,"",false,true]);
    assert.equal(await page.locator('[data-notify="review"]').isChecked(),true);

    // Quiet hours keep the record and stay silent.
    assert.deepEqual(await page.evaluate(()=>{
      const at=hour=>{const d=new Date();d.setHours(hour,30,0,0);return d;};
      return [23,7,8,14].map(hour=>notifications.quietAt(at(hour)));
    }),[true,true,false,false]);
    await page.evaluate(()=>notifications.configure({quietFrom:"00:00",quietTo:"23:59"}));
    assert.equal(await page.evaluate(()=>notifications.notify("round",{key:"quiet"})),true);
    assert.equal(await page.locator("#noticeBanner").count(),0);
    await page.evaluate(()=>notifications.configure({quietFrom:"22:00",quietTo:"08:00"}));

    // Background: system notices only after the player turns them on.
    await page.evaluate(()=>{window.backgrounded=true;notifications.notify("turn",{key:"t1",hiddenOnly:true});});
    assert.deepEqual(await page.evaluate(()=>window.systemNotices),[]);
    await page.evaluate(()=>{window.backgrounded=false;});
    await page.locator("#notifySystem").selectOption("on");
    assert.equal(await page.locator("#notifyStatus").textContent(),"Os avisos também aparecem quando o aplicativo está em segundo plano.");
    assert.equal(await page.evaluate(()=>notifications.notify("turn",{key:"t2",hiddenOnly:true})),false,"visible app");
    await page.evaluate(()=>{window.backgrounded=true;notifications.notify("turn",{key:"t3",hiddenOnly:true});});
    await page.waitForFunction(()=>window.systemNotices.length===1);
    assert.deepEqual(await page.evaluate(()=>window.systemNotices[0]),{title:"Sua vez",body:"A partida online aguarda seu lance."});
    await page.evaluate(()=>{window.backgrounded=false;});

    // Invitations from the signed-in account, without names unless requested.
    await page.evaluate(()=>selectTab("online",{account:true}));
    await page.locator("#roomLogin [name=email]").fill("owner@example.org");
    await page.locator("#roomLogin [name=password]").fill("only-a-test-password");
    await page.locator("#roomLogin [type=submit]").click();
    await page.waitForFunction(()=>Boolean(onlineRoom.session));
    await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction(()=>notifications.list().some(item=>item.type==="contact"));
    assert.ok((await types_()).includes("invite"));
    await page.evaluate(()=>notifications.openCenter());
    const center=page.locator("#noticeCenter");
    assert.doesNotMatch(await center.textContent(),/rival_teste|colega/);
    await page.locator("#noticeReadAll").click();
    assert.equal(await page.evaluate(()=>notifications.unread()),0);
    await page.locator("#noticeBack").click();
    await page.evaluate(()=>roomLogout());
    const left=await types_();
    assert.ok(!left.some(type=>["invite","contact","turn"].includes(type)),"account notices leave with the account");
    assert.ok(left.includes("review"));
    assert.doesNotMatch(await page.evaluate(()=>localStorage.getItem("lcNotices")),/rival_teste/);

    // The study reminder follows the chosen time.
    await page.evaluate(()=>{notifications.configure({studyAt:"12:00"});document.dispatchEvent(new Event("visibilitychange"));});
    assert.ok((await types_()).includes("study"));
    assert.equal(await page.evaluate(()=>{notifications.configure({studyAt:"07:00",quietFrom:"06:00",quietTo:"09:00"});
      return new Date(notifications.nextReminder()).getHours();}),9);

    // Android gets one reminder at a time, never worth showing more than an hour late or inside quiet hours.
    const grace=await page.evaluate(()=>{const calls=[];
      window.LanceNotify={permission:()=>"granted",schedule:(id,at,minutes)=>calls.push(minutes),cancel(){},post(){}};
      notifications.configure({system:true,studyAt:"12:00",quietFrom:"22:00",quietTo:"08:00"});
      notifications.configure({studyAt:"21:00",quietFrom:"21:30"});
      delete window.LanceNotify;notifications.configure({system:false});return calls;});
    assert.deepEqual(grace,[60,30]);

    // Android: the reminder alarm owns the study notice, sign-out removes account notices from the
    // status bar and a tapped notice opens its screen.
    const native=await page.evaluate(async()=>{const posted=[],dismissed=[];let tapped="study";
      window.LanceNotify={permission:()=>"granted",schedule(){},cancel(){},post:id=>posted.push(id),
        dismiss:id=>dismissed.push(id),takeOpen(){const value=tapped;tapped="";return value;}};
      Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});
      notifications.configure({system:true,quiet:false,categories:{study:true,tournament:true,invite:true,match:true,review:true,update:true}});
      notifications.notify("study",{key:"native-study"});notifications.notify("round",{key:"native-round"});
      await new Promise(resolve=>setTimeout(resolve,50));
      delete document.hidden;
      notifications.forgetAccount();
      selectTab("config");window.lanceNoticeOpen();
      const screen={tab,section:learnSection};
      delete window.LanceNotify;notifications.configure({system:false,quiet:true});
      return {posted,dismissed,screen};});
    assert.deepEqual(native.posted,["round"]);
    assert.deepEqual(native.dismissed,["invite","contact","turn","matched"]);
    assert.deepEqual(native.screen,{tab:"aprender",section:"training"});

    await page.evaluate(()=>notifications.openCenter());
    await page.locator("#noticeClear").click();
    assert.equal(await center.locator(".notice-item").count(),0);
    assert.deepEqual(errors,[]);
    console.log("Notificações: preferências, silêncio, privacidade, conta e entrega local.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
