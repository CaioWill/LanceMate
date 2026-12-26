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
    assert.equal(await page.locator("#noticeBanner .app-notice-body").textContent(),"Há revisões prontas para quando você quiser.");
    for (const button of await page.locator("#noticeBanner button").all()) assert.ok(Math.round((await button.boundingBox()).height)>=44);
    await page.locator("#noticeBanner button").last().click();
    assert.equal(await page.locator("#noticeBanner").count(),0);
    assert.equal(await page.locator("#moreNotices [data-notice-count]").textContent(),"1");

    // It floats: whatever the screen, it fits, nothing moves, and the line, the hand, the focus and the pull do their part.
    const strip=page.locator("#noticeBanner"), tellNow=key=>page.evaluate(key=>{notifications.clear();notifications.notify("review",{key});},key);
    for (const [width,height,size] of [[320,640,"extra"],[384,800,"normal"],[844,390,"normal"],[800,1280,"normal"],[1280,800,"normal"]]) {
      await page.setViewportSize({width,height});
      const seen=await page.evaluate(async size=>{
        prefs.textSize=size;applyPrefs();selectTab("aprender");openLearn("home");notifications.clear();
        const places=()=>[...document.querySelectorAll("#appHeader,#appMain,#appNav")].map(node=>{const box=node.getBoundingClientRect();return [box.top,box.left,box.width,box.height].map(Math.round).join(",");}).join(" ");
        const before=places();notifications.notify("review",{key:"strip"+innerWidth});const node=document.querySelector("#noticeBanner"),after=places();
        await Promise.all(node.getAnimations().map(item=>item.finished));const box=node.getBoundingClientRect();
        return {still:before===after,inside:box.left>=0&&box.right<=innerWidth&&box.top>=0&&box.bottom<innerHeight/2,wide:[...node.querySelectorAll("*")].every(part=>part.scrollWidth<=part.clientWidth+1||getComputedStyle(part).display==="inline"),page:document.documentElement.scrollWidth<=innerWidth};
      },size);
      assert.deepEqual(seen,{still:true,inside:true,wide:true,page:true},"the notice at "+width);
      await strip.locator(".app-notice-close").click();assert.equal(await strip.count(),0);
    }
    await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{prefs.textSize="normal";applyPrefs();});
    // Six seconds and it leaves; a held finger stops the time.
    await tellNow("time");const began=Date.now();await strip.waitFor({state:"detached",timeout:8000});assert(Date.now()-began>5200,"left too soon: "+(Date.now()-began));
    await page.waitForTimeout(300);await tellNow("held");await page.waitForTimeout(350);const box=await strip.boundingBox();
    await page.mouse.move(box.x+90,box.y+25);await page.mouse.down();await page.waitForTimeout(6300);assert.equal(await strip.count(),1,"held");
    // A small pull comes back and does not open; a long one to the side, or up, sends it away without opening.
    await page.mouse.move(box.x+130,box.y+25,{steps:4});await page.mouse.up();await page.waitForTimeout(150);assert.equal(await strip.count(),1);assert.equal(await page.evaluate(()=>tab),"aprender");
    await page.mouse.move(box.x+60,box.y+25);await page.mouse.down();await page.mouse.move(box.x+190,box.y+30,{steps:5});await page.mouse.up();assert.equal(await strip.count(),0);
    await page.waitForTimeout(300);await tellNow("up");await page.waitForTimeout(350);await page.mouse.move(box.x+90,box.y+40);await page.mouse.down();await page.mouse.move(box.x+92,box.y+2,{steps:5});await page.mouse.up();assert.equal(await strip.count(),0);
    assert.equal(await page.evaluate(()=>notifications.unread()),1);
    // The next one waits for this one, and both are in the list.
    await page.waitForTimeout(300);await page.evaluate(()=>{notifications.clear();notifications.notify("review",{key:"q1"});notifications.notify("round",{key:"q2"});});
    assert.deepEqual(await page.locator(".app-notice strong").allTextContents(),["Revisões disponíveis"]);await strip.locator(".app-notice-close").click();
    await page.waitForFunction(()=>document.querySelector("#noticeBanner strong")?.textContent==="Rodada encerrada");assert.equal(await page.evaluate(()=>notifications.list().length),2);
    // With the focus inside it stays, and Esc sends it away. With a screen reader there is no clock.
    await strip.locator(".app-notice-open").focus();await page.waitForTimeout(6300);assert.equal(await strip.count(),1,"focus");await page.keyboard.press("Escape");assert.equal(await strip.count(),0);
    await page.waitForTimeout(300);await page.evaluate(()=>{window.LanceNotify={state:()=>'{"reader":true}',permission:()=>"denied",dismiss(){}};});await tellNow("reader");
    assert.equal(await strip.locator(".app-notice-line").count(),0);await page.waitForTimeout(6300);assert.equal(await strip.count(),1,"reader");await page.evaluate(()=>{delete window.LanceNotify;});
    // A touch opens what it is about and marks it as read.
    await strip.locator(".app-notice-open").click();assert.deepEqual(await page.evaluate(()=>[learnSection,notifications.unread(),document.querySelectorAll("#noticeBanner").length]),["training",0,0]);
    await page.evaluate(()=>{selectTab("aprender");openLearn("home");});await page.waitForTimeout(300);


    // It waits for the end of a lesson of either course, and leaves when one starts.
    const tell=key=>page.evaluate(key=>notifications.notify("review",{key}),key), tick=()=>page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
    await page.evaluate(()=>notifications.clear());await tell("before");await page.locator("#noticeBanner").waitFor();
    await page.evaluate(()=>openGuide("book",BOOKS[0].id+"/"+BOOKS[0].chapters[0].id,{card:0}).then(()=>{}));
    await page.locator("#noticeBanner").waitFor({state:"detached",timeout:2000});
    await tell("during");await tick();assert.equal(await page.locator("#noticeBanner").count(),0,"over a lesson");
    await page.evaluate(()=>{window.lanceNativeBack();selectTab("aprender");openLearn("home");});
    await page.locator("#noticeBanner").waitFor({timeout:8000});await page.locator("#noticeBanner button").last().click();
    // The rest of the file counts one notice.
    await page.evaluate(()=>{notifications.clear();notifications.notify("review",{key:"r1b"});});await page.locator("#noticeBanner button").last().click();

    // Preferences persist and a disabled category records nothing.
    await openSettings(page,"settingsNotify");
    await page.locator('[data-notify="review"]').uncheck();
    await page.locator("#notifyDetails").selectOption("on");
    await page.locator("#notifyStudyAt").selectOption("19:00");
    await load();
    assert.deepEqual(await page.evaluate(()=>{const s=notifications.settings();return [s.categories.review,s.details,s.studyAt];}),[false,true,"19:00"]);
    assert.equal(await page.evaluate(()=>notifications.notify("review",{key:"r2"})),false);
    await openSettings(page,"settingsNotify");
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

    // Inside the quiet hours a notice waits and appears once when they end; read before that, it stays quiet.
    const held=await page.evaluate(async()=>{
      const banners=()=>[...document.querySelectorAll("#noticeBanner strong")].map(node=>node.textContent);
      const wait=()=>new Promise(resolve=>setTimeout(resolve,30)),tick=()=>document.dispatchEvent(new Event("visibilitychange"));
      notifications.clear();document.querySelector("#noticeBanner")?.remove();
      notifications.configure({studyAt:"",quiet:true,quietFrom:"00:00",quietTo:"23:59"});
      notifications.notify("champion",{key:"held-1"});tick();await wait();const inside=banners();
      notifications.configure({quietFrom:"22:00",quietTo:"08:00"});tick();await wait();const after=banners();
      document.querySelector("#noticeBanner")?.remove();tick();await wait();const again=banners();
      notifications.configure({quietFrom:"00:00",quietTo:"23:59"});notifications.notify("round",{key:"held-2"});notifications.read();
      notifications.configure({quietFrom:"22:00",quietTo:"08:00"});tick();await wait();
      return {inside,after,again,read:banners()};});
    assert.deepEqual(held,{inside:[],after:["Torneio concluído"],again:[],read:[]});

    // Android: the page sends one plan. The alarm owns the reminder, so the page does not repeat it on screen.
    const native=await page.evaluate(async()=>{
      const plans=[],posted=[],dismissed=[],tests=[],opened=[];let tapped="study",state={blocked:[],dnd:false,restricted:false},permission="granted",shown=0;
      window.nativeState=(next,right="granted")=>{state=next;permission=right;document.dispatchEvent(new Event("visibilitychange"));};
      window.LanceNotify={permission:()=>permission,state:()=>JSON.stringify(state),plan:text=>plans.push(JSON.parse(text)),
        post:(id,category,title)=>posted.push([id,category,title]),dismiss:id=>dismissed.push(id),shown:id=>id==="review"?shown:0,
        test:(title,body)=>tests.push([title,body]),openSettings:what=>opened.push(what),request:()=>{permission="granted";window.lanceNotifyPermission("granted");},
        takeOpen(){const value=tapped;tapped="";return value;}};
      window.nativeCalls={plans,posted,dismissed,tests,opened};
      const on={invite:true,match:true,tournament:true,study:true,review:true,update:true};
      notifications.clear();document.querySelector("#noticeBanner")?.remove();dismissed.length=0;
      notifications.configure({system:true,quiet:true,quietFrom:"22:00",quietTo:"08:00",studyAt:"19:00",categories:on});
      const first=plans.at(-1);
      notifications.configure({studyAt:"19:00"});const repeated=plans.length;
      // Reviews due tomorrow at 10:00 are told tomorrow at the study time, with the same alarm.
      const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);tomorrow.setHours(10,0,0,0);
      await saveCurriculumProgress(Object.keys(CURRICULUM_LESSONS)[0],{due:tomorrow.getTime()});
      notifications.configure({details:true});const reviews=plans.at(-1);
      // Another course adds its own reminder without touching this file.
      notifications.addReminder("other",{title:"Outro curso",body:"Hora do outro curso.",open:"training",next:now=>({at:now.getTime()+3600000,daily:true})});
      const added=plans.at(-1).reminders.map(item=>item.id);
      notifications.configure({details:false,categories:{...on,study:false,update:false}});const off=plans.at(-1);
      notifications.configure({system:false});const none=plans.at(-1);
      // 12:30 with the reminder at 12:00: with Android in charge the page only records it.
      localStorage.setItem("lcNotices","{}");
      notifications.configure({system:true,studyAt:"12:00",categories:on});document.dispatchEvent(new Event("visibilitychange"));
      const quietly={list:notifications.list().map(item=>item.type).filter(type=>type==="study"),banner:document.querySelectorAll("#noticeBanner").length,posted:posted.length};
      // The category is off in Android: the page says it itself.
      localStorage.setItem("lcNotices","{}");nativeState({blocked:["study"]});
      const instead=document.querySelector("#noticeBanner strong")?.textContent;document.querySelector("#noticeBanner")?.remove();
      nativeState({blocked:[]});
      // Android already told about the reviews today.
      localStorage.setItem("lcNotices","{}");shown=Date.now()-3600000;
      await saveCurriculumProgress(Object.keys(CURRICULUM_LESSONS)[0],{due:Date.now()-1000});document.dispatchEvent(new Event("visibilitychange"));
      const reviewed={listed:notifications.list().some(item=>item.type==="review"),banner:document.querySelector("#noticeBanner strong")?.textContent??null};
      // Quiet hours: Android keeps it and shows it at the end.
      notifications.configure({quietFrom:"00:00",quietTo:"23:59"});posted.length=0;notifications.notify("round",{key:"native-quiet"});
      const waiting={posted:[...posted],banner:document.querySelectorAll("#noticeBanner").length};
      notifications.configure({quiet:false});dismissed.length=0;
      notifications.forgetAccount();
      selectTab("config");window.lanceNoticeOpen();
      const screen={tab,section:learnSection};
      return {first,repeated,reviews,added,off,none,quietly,instead,reviewed,waiting,dismissed:[...dismissed],screen};});
    assert.deepEqual(native.first.quiet,[1320,480]);assert.equal(native.first.update,true);
    assert.deepEqual(native.first.reminders.map(item=>[item.id,item.category,item.daily,new Date(item.at).getHours(),item.grace]),[["study","study",true,19,180]]);
    assert.equal(native.repeated,1,"the same plan is sent once");
    const review=native.reviews.reminders.find(item=>item.id==="review"), study=native.reviews.reminders.find(item=>item.id==="study");
    assert.deepEqual([review.daily,review.body,new Date(review.at).getHours(),review.at-study.at],[false,"Revisões prontas: 1.",19,86400000]);
    assert.deepEqual(native.added,["study","review","other"]);
    assert.deepEqual([native.off.update,native.off.reminders.map(item=>item.id)],[false,["review"]]);
    assert.deepEqual([native.none.update,native.none.reminders],[false,[]]);
    assert.deepEqual(native.quietly,{list:["study"],banner:0,posted:0},"one notice, on the Android bar");
    assert.equal(native.instead,"Horário de estudo");
    assert.deepEqual(native.reviewed,{listed:true,banner:null});
    assert.deepEqual(native.waiting,{posted:[["round","tournament","Rodada encerrada"]],banner:0});
    assert.deepEqual(native.dismissed,["invite","contact","turn","matched","team"]);
    assert.deepEqual(native.screen,{tab:"aprender",section:"training"});

    // Settings say what is in the way, with the screen that solves it, and send a real test.
    await openSettings(page,"settingsNotify");
    const status=page.locator("#notifyStatus"),fix=page.locator("#notifyFix");
    for (const [state,permission,text,action] of [
      [{blocked:[]},"denied","O Android está bloqueando os avisos do LanceMate.","app"],
      [{blocked:["match"]},"granted","A categoria Partidas está desligada no Android.","match"],
      [{blocked:[],restricted:true},"granted","O Android está impedindo o LanceMate de funcionar em segundo plano. O lembrete pode não chegar.","restricted"],
      [{blocked:[],dnd:true},"granted","O Não perturbe está ligado. O aviso chega à barra, mas pode ficar sem som e sem aparecer na tela.","dnd"]]) {
      await page.evaluate(([state,permission])=>nativeState(state,permission),[state,permission]);
      assert.equal(await status.textContent(),text);
      await fix.click();
      assert.equal(await page.evaluate(()=>nativeCalls.opened.at(-1)),action);
    }
    await page.evaluate(()=>nativeState({blocked:[]},"default"));
    assert.equal(await status.textContent(),"Falta permitir os avisos neste aparelho.");
    await fix.click();
    assert.equal(await status.textContent(),"Tudo certo: os avisos chegam à barra do aparelho.");
    assert.equal(await fix.isHidden(),true);
    assert.match(await page.locator(".notify-settings").textContent(),/Com o aplicativo fechado chegam o lembrete de estudo/);
    await page.locator("#notifyTest").click();
    assert.deepEqual(await page.evaluate(()=>nativeCalls.tests),[["Aviso de teste","Os avisos do LanceMate estão chegando neste aparelho."]]);
    assert.match(await page.locator("#notifyTestStatus").textContent(),/5 segundos/);
    await page.locator("#notifySystem").selectOption("off");
    assert.match(await status.textContent(),/está desativado/);
    // Invitations with the app closed: one code for the account, never its own access.
    const closed=await page.evaluate(async()=>{
      const log=[],bridge=window.LanceNotify,wait=()=>new Promise(done=>setTimeout(done,30)),keep={session:onlineRoom.session,ask:window.roomAuthorized,send:window.roomFetch},person=n=>({token:"a.b.c",userId:"00000000-0000-4000-8000-00000000000"+n});
      let code="",user="",on=false,server="ready";const fresh="ab".repeat(32);
      Object.assign(bridge,{accountNotices(text){if(!text){on=false;log.push("pause");return "off";}const wanted=JSON.parse(text);if(wanted.user!==user){user=wanted.user;code="";}on=true;log.push(wanted.invite[0]+"|"+wanted.contact[0]);return code?"on":"code";},
        accountCode(who,value){if(who===user)code=value;},accountForget(){const last=code;code=user="";on=false;return last;},accountKnown:(kind,count)=>log.push(kind+count),accountWatching:()=>on&&Boolean(code)});
      const asked=[];window.roomAuthorized=async path=>{asked.push(path);if(path.startsWith("/functions"))return {invites:[],contacts:[]};if(server==="old")throw Object.assign(new Error("x"),{status:404});return fresh;};window.roomFetch=async(path,data,signal,token)=>{asked.push([path,data,token??null]);};
      const tick=async()=>{document.dispatchEvent(new Event("visibilitychange"));await wait();},codes=()=>asked.filter(item=>item==="/rest/v1/rpc/lance_notice_code").length,result={};
      notifications.configure({system:true,quiet:false,details:false,categories:{invite:true,match:true,tournament:true,study:true,review:true,update:true}});
      const clock=Date.now;Date.now=()=>clock()+240000;onlineRoom.session=person(1);await tick();await tick();Date.now=clock;result.first=[codes(),code===fresh,on,log.includes("Convite de partida|Solicitação de contato")];
      result.text=notifications.settingsMarkup().includes("os convites e os pedidos de contato");
      notifications.configure({categories:{...notifications.settings().categories,invite:false}});await wait();result.off=[on,code===fresh];
      notifications.configure({categories:{...notifications.settings().categories,invite:true}});await wait();result.again=[on,codes()];
      onlineRoom.session=null;await wait();result.out=[code,on,asked.at(-1)];
      server="old";onlineRoom.session=person(2);await tick();await tick();result.old=[codes(),on,code];
      onlineRoom.session=keep.session;window.roomAuthorized=keep.ask;window.roomFetch=keep.send;return {...result,known:log.some(item=>item==="invite0")};});
    assert.deepEqual(closed.first,[1,true,true,true],"one code is enough");assert.equal(closed.text,true);assert.deepEqual(closed.off,[false,true],"switched off, it only pauses");assert.deepEqual(closed.again,[true,1]);
    assert.deepEqual(closed.out,["",false,["/rest/v1/rpc/lance_notice_forget",{code:"ab".repeat(32)},null]],"signing out cancels the code");assert.deepEqual(closed.old,[2,false,""],"a server without the proposal is asked once");assert.equal(closed.known,true);
    // Invitations with the app open: the database is asked, and the server function only when something is new.
    const spent=await page.evaluate(async()=>{
      const bridge=window.LanceNotify,keep={session:onlineRoom.session,ask:window.roomAuthorized,now:Date.now},wait=()=>new Promise(done=>setTimeout(done,20));delete window.LanceNotify;
      let ahead=3600000,answer={invites:0,invite_mark:"a",contacts:0,contact_mark:"a"},asked=[];Date.now=()=>keep.now()+ahead;
      window.roomAuthorized=async path=>{asked.push(path.split("/").at(-1));if(path.startsWith("/functions"))return {invites:[{code:"CONV"+ahead,username:"bia"}],contacts:[]};if(!answer)throw Object.assign(new Error("x"),{status:404});return answer;};
      const rounds=async times=>{asked=[];for(let i=0;i<times;i++){ahead+=200000;document.dispatchEvent(new Event("visibilitychange"));await wait();}return asked.join();};
      onlineRoom.session={token:"a.b.c",userId:"00000000-0000-4000-8000-000000000009"};
      const result={};result.quiet=await rounds(3);
      answer={...answer,invites:1,invite_mark:"b"};const before=notifications.list().length;result.fresh=await rounds(3);result.told=notifications.list().length-before;
      answer={...answer,invite_mark:"c"};result.other=await rounds(2);
      answer=null;result.old=await rounds(2);
      onlineRoom.session=keep.session;window.roomAuthorized=keep.ask;Date.now=keep.now;window.LanceNotify=bridge;return result;});
    assert.deepEqual(spent,{quiet:"lance_waiting,lance_waiting,lance_waiting",fresh:"lance_waiting,rooms,lance_waiting,lance_waiting",told:1,other:"lance_waiting,rooms,lance_waiting",old:"lance_waiting,rooms,rooms"});
    await openSettings(page,"settingsNotify");
    // In the browser the test is also a real notice.
    await page.evaluate(()=>{delete window.LanceNotify;window.systemNotices.length=0;});
    await page.locator("#notifyTest").click();
    await page.waitForFunction(()=>window.systemNotices.length===1,null,{timeout:8000});
    assert.equal(await page.evaluate(()=>window.systemNotices[0].title),"Aviso de teste");

    await page.evaluate(()=>notifications.openCenter());
    await page.locator("#noticeClear").click();
    assert.equal(await center.locator(".notice-item").count(),0);
    assert.deepEqual(errors,[]);
    console.log("Notificações: preferências, silêncio, privacidade, conta e entrega local.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
