// SPDX-License-Identifier: AGPL-3.0-only
// The screens of "Criar conta" and "Entrar", from the first tap to the first copy, against a pretend account server.
// What the server really answers is proved by online/security/new-accounts.mjs; the calls, by new-account-browser.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const app="https://lancemate.test",server="https://testlance.supabase.co",id="10000000-0000-4000-8000-000000000003";
const mail="pessoa@example.org",password="uma frase bem comprida";
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const errors=[];
  async function device({width=390,height=844,language="pt-BR",config={}}={}) {
    const context=await browser.newContext({serviceWorkers:"block",viewport:{width,height},permissions:["clipboard-read","clipboard-write"]}),page=await context.newPage(),calls=[],answers={};
    let cloud={revision:0,payload:{},updated_at:null,notebook:1};
    const network={config:"",reads:0},joined={english:{revision:0,progress:null},awards:{revision:0,progress:null},days:{revision:0,progress:null}};
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
    await context.route("**/*",async route=>{
      const request=route.request(),url=new URL(request.url());
      if (url.origin===server) {
        const headers={"access-control-allow-origin":app,"access-control-allow-methods":"GET, POST, PUT, OPTIONS","access-control-allow-headers":"content-type,apikey,authorization"};
        if (request.method()==="OPTIONS") return route.fulfill({status:204,headers});
        let body=null;try {body=request.postDataJSON();} catch (_) {}
        const last=url.pathname.split("/").at(-1),name=last==="rooms"?body.type:last;calls.push([name,body]);
        const answer=answers[name]?.shift();
        if (answer==="down") return route.abort("internetdisconnected");
        if (answer) return route.fulfill({status:answer[0],headers,json:answer[1]});
        const now=new Date().toISOString();
        if (name==="verify") return route.fulfill({headers,json:{access_token:"synthetic.grant.token",refresh_token:"synthetic-refresh",expires_in:3600,user:{id,email:mail,created_at:now,last_sign_in_at:now,identities:[{provider:"email"}]}}});
        if (name==="logout") return route.fulfill({status:204,headers});
        if (name==="deleteAccount") return route.fulfill({headers,json:{deleted:true}});
        if (name==="syncRead") return route.fulfill({headers,json:cloud});
        if (name==="syncWrite") {cloud={revision:cloud.revision+1,payload:{...cloud.payload,...body.changes},updated_at:now,notebook:1};return route.fulfill({headers,json:cloud});}
        const [,kind,act]=/^(english|awards|days)(Read|Write)$/.exec(name)??[];
        if (act==="Write") joined[kind]={revision:body.revision+1,progress:body.progress};
        if (kind) return route.fulfill({headers,json:joined[kind]});
        return route.fulfill({headers,json:name==="lance_admin_entry"?[]:{id}});
      }
      if (url.origin!==app) return route.abort();
      if (url.pathname==="/raw/online.json") network.reads++;
      if (url.pathname==="/raw/online.json"&&network.config==="down") return route.abort();
      if (url.pathname==="/raw/online.json") return route.fulfill({json:{url:server,publishableKey:"sb_publishable_test_only_0000000000000",allowSignUp:true,emailSignupCode:true,emailRecovery:true,googleOAuth:true,googleSignUp:true,...config}});
      const root=path.resolve(__dirname,"../app"),file=path.resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname));
      if (!file.startsWith(root+path.sep)) return route.fulfill({status:404});
      try {return await route.fulfill({contentType:mime[path.extname(file)]||"application/octet-stream",body:await fs.readFile(file)});} catch {return route.fulfill({status:404});}
    });
    const open=async()=>{await page.goto(app);await page.evaluate(()=>historyReady);};
    await open();
    if (language!=="pt-BR") await page.evaluate(language=>{prefs.language=language;savePrefs();applyPrefs();renderWelcome();},language);
    const step=name=>page.locator('.entry-page[data-step="'+name+'"]').waitFor(),press=name=>page.locator(name).click(),said=()=>page.locator("#roomStatus").textContent();
    const fits=async()=>assert.deepEqual(await page.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,
      [...document.querySelectorAll(".entry-page button,.entry-page input:not([name=code])")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.id||e.name||e.className)]),[false,[]]);
    const asked=name=>calls.filter(call=>call[0]===name);
    const typeAccount=async()=>{await page.locator("[name=email]").fill(mail);await page.locator("[name=password]").fill(password);await press("#roomSignupForm [type=submit]");};
    // What Google leaves when it comes back: a session, new or old
    const google=(age=0)=>page.evaluate(([id,age])=>{const now=Date.now();onlineRoom.session=roomSession({access_token:"synthetic.google.token",refresh_token:"synthetic-refresh",expires_in:3600,
      user:{id,email:"pessoa@example.org",created_at:new Date(now-age).toISOString(),last_sign_in_at:new Date(now).toISOString(),identities:[{provider:"google"}]}});newAccount.arrive();},[id,age]);
    return {context,page,network,calls,answers,open,step,press,said,fits,asked,typeAccount,google};
  }
  const journeys={
    // 1. The whole way by email, on the first screen of the app
    async email() {
      const {context,page,answers,step,press,said,fits,asked,typeAccount,calls}=await device();
      await press("#welcomeSignup");await step("age");await fits();
      assert.equal(await page.locator(".entry-page .auth-primary").count(),0,"the two answers weigh the same");
      await press("#entryAdult");await step("ways");await fits();
      assert.equal(asked("signup").length,0);
      await press("#entryEmail");await step("email");
      await page.locator("[name=email]").fill(mail);await page.locator("[name=password]").fill("curta");await press("#roomSignupForm [type=submit]");
      assert.match(await said(),/senha ainda está curta/);assert.equal(asked("signup").length,0);assert.equal(await page.locator("[data-count]").textContent(),"5 de 15");
      // Nothing to correct in the fields: a screen of its own, which tries again for real
      answers.signup=["down","down",[429,{code:429,msg:"lance_signup_busy"}],[403,{code:403,msg:"lance_signup_closed"}]];
      await typeAccount();
      for (const [title,signs] of [["Sem resposta do servidor",1],["Sem resposta do servidor",2],["Muita gente criando conta agora",3],["Contas novas estão fechadas agora",4]]) {
        if (signs>1) await press("#entryRetry");
        await page.waitForFunction(title=>document.querySelector('.entry-page[data-step=trouble]:not([aria-busy=true]) h2')?.textContent===title,title);await fits();
        assert.equal(asked("signup").length,signs,"each try is a real one");assert.equal(await page.locator("#entryLeave").count(),1);assert.equal(await page.locator(".entry-page .auth-primary").count(),1);
        if (signs===2) assert.match(await said(),/Ainda não deu/);
      }
      await press("#entrySignIn");await step("signin");await press("#roomSignup");await press("#entryAdult");await press("#entryEmail");
      answers.signup=["down"];await typeAccount();await step("trouble");await press("#roomBack");await step("email");
      assert.deepEqual([await page.locator("[name=email]").inputValue(),await page.locator("[name=password]").inputValue()],[mail,password],"nothing typed is lost");await fits();
      await typeAccount();await step("code");await fits();
      const text=await page.locator(".entry-page").textContent();
      for (const words of [mail,"spam","lancemate.app@gmail.com"]) assert.ok(text.includes(words),words);
      assert.doesNotMatch(text,/hora|minuto/,"never says for how long the code is good");
      assert.equal(await page.locator("#signupResend").isDisabled(),true);
      // Back keeps what was typed
      await press("#roomBack");await step("email");assert.equal(await page.locator("[name=email]").inputValue(),mail);
      await page.evaluate(()=>authEmailSendTimes.get(onlineRoom.config).clear());await press("#roomSignupForm [type=submit]");await step("code");
      // Wrong clears, no internet keeps
      const code=page.locator("[name=code]");
      answers.verify=[[403,{error_code:"otp_expired"}],"down"];
      await code.fill("111111");await page.waitForFunction(()=>document.querySelector("#signupConfirm").dataset.state==="wrong");
      assert.match(await said(),/errado ou vencido/);assert.equal(await code.inputValue(),"");
      await code.fill("222222");await page.waitForFunction(()=>/internet/.test(document.querySelector("#roomStatus").textContent));assert.equal(await code.inputValue(),"222222");
      // Another one
      await page.evaluate(()=>{authEmailSendTimes.get(onlineRoom.config).clear();});await page.waitForFunction(()=>!document.querySelector("#signupResend").disabled);
      await press("#signupResend");await page.waitForFunction(()=>/outro código/.test(document.querySelector("#roomStatus").textContent));assert.equal(asked("resend").length,1);
      // Pasted with a space in the middle
      await page.evaluate(()=>navigator.clipboard.writeText(" 482 913 "));await code.focus();await page.keyboard.press("Control+V");
      await step("name");await fits();assert.equal(asked("verify").at(-1)[1].token,"482913");
      assert.equal(await page.locator("#roomBack").count(),0,"the account exists: there is nothing to go back to");
      // The name
      answers.profileSave=[[409,{error:"Este nome de usuário já está em uso."}],"down"];
      const name=page.locator("[name=username]"),save=async value=>{await name.fill(value);await press("#entryName [type=submit]");};
      await save("José Silva");assert.match(await said(),/De 3 a 24/);assert.equal(asked("profileSave").length,0);
      await save("ocupado");await page.waitForFunction(()=>/outra pessoa/.test(document.querySelector("#roomStatus").textContent));
      await save("@Maria_1");await page.waitForFunction(()=>/internet/.test(document.querySelector("#roomStatus").textContent));
      await save("@Maria_1");
      // Nothing done yet: nothing to copy, and the app goes on
      await page.locator("#welcomePanel").waitFor();
      assert.deepEqual(asked("profileSave").at(-1)[1],{type:"profileSave",username:"maria_1",avatar:"knight",discoverable:false});
      assert.equal(asked("syncWrite").length,0);
      const kept=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
      assert.ok(!kept.includes(password)&&!kept.includes("lcAccountStep")&&!/18|adult|minor/i.test(JSON.stringify(calls.map(call=>call[1]))),"neither the password nor the answer about age stays or leaves");
      await context.close();
    },
    // 2. Not 18: nothing is created or kept, and the app goes on
    async minor() {
      const {context,page,calls,step,press,fits}=await device();
      // The app writes its own things meanwhile (checks of the start, awards): only the keys it always has may be there.
      const stored=()=>page.evaluate(()=>Object.entries({...localStorage}).filter(([key])=>!["lcFaults","lcStudyAwards"].includes(key)).sort()),before=await stored();
      await press("#welcomeSignup");await step("age");await press("#entryMinor");await step("minor");await fits();
      assert.deepEqual(await stored(),before,"the answer is not kept");
      await press("#entryLeave");await page.locator("#welcomeOffline").waitFor();
      assert.equal(calls.filter(call=>["signup","authorize"].includes(call[0])).length,0);
      await press("#welcomeSignup");await step("age");
      await context.close();
    },
    // 3. Google by "Entrar": who is new is asked too; not 18 deletes the account that was just born
    async google() {
      const {context,page,answers,step,press,said,asked,google}=await device();
      await press("#welcomeEmail");await step("signin");await google();await step("age");
      answers.deleteAccount=[[500,{error:"x"}]];
      await press("#entryMinor");await page.waitForFunction(()=>/Não deu para apagar/.test(document.querySelector("#roomStatus").textContent));
      assert.ok(await page.evaluate(()=>onlineRoom.session),"not said to be deleted before it is");
      await press("#entryMinor");await step("minor");assert.match(await page.locator(".entry-page").textContent(),/foi apagada/);
      assert.deepEqual(asked("deleteAccount").at(-1)[1],{type:"deleteAccount",confirmation:"EXCLUIR",googleProof:"synthetic.google.token"});
      assert.deepEqual(await page.evaluate(()=>[onlineRoom.session,localStorage.getItem("lcAccountStep")]),[null,null]);
      await press("#entryLeave");await page.locator("#welcomeOffline").waitFor();
      // Who already had an account just goes in
      await press("#welcomeEmail");await step("signin");await google(864e5);await page.locator("#welcomePanel").waitFor();assert.equal(await page.locator(".entry-page:visible").count(),0);
      await context.close();
    },
    // 4. Google by "Criar conta": the age comes before Google and is not asked twice. Closed in the middle, it goes on from there
    async again() {
      const {context,page,step,press,asked,google,open}=await device();
      await press("#welcomeSignup");await press("#entryAdult");await step("ways");await page.locator("#roomGoogle").waitFor();
      await google();await step("name");
      await page.evaluate(()=>{setWelcomeStage("done");prefs.palette="oceano";savePrefs();return addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv:["e4","e5"]});});
      const session=await page.evaluate(()=>({...onlineRoom.session,fresh:undefined}));
      await open();await page.evaluate(session=>{onlineRoom.session=session;selectTab("online",{account:true});},session);await step("name");
      // A new account keeps what is on the device from the start, without another question
      await press("#entryLater");await page.waitForFunction(()=>!document.querySelector(".entry-page")&&accountSync.state().done>0,null,{timeout:15000});
      const sent=asked("syncWrite");assert.ok(sent.length>0,"the copy went");assert.deepEqual([sent[0][1].changes.history?.lch.length,Boolean(sent[0][1].changes.settings)],[1,true],"the games and the settings");
      assert.equal(await page.evaluate(()=>localStorage.getItem("lcAccountStep")),null);
      assert.equal(await page.locator("dialog[open]").count(),0);
      await context.close();
    },
    // 5. Without the server the account opens anyway: Sincronização says so, stays on and tries again
    async copy() {
      const {context,page,answers,step,press,google,asked}=await device();
      await page.evaluate(()=>{setWelcomeStage("done");selectTab("online",{account:true});return addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv:["e4","e5"]});});
      await page.waitForFunction(()=>onlineRoom.config);await press("#roomSignup");await press("#entryAdult");await google();await step("name");answers.syncRead=["down","down","down"];await press("#entryLater");
      await page.waitForFunction(()=>!document.querySelector(".entry-page")&&accountSync.state().fails>0,null,{timeout:15000});
      assert.match(await page.evaluate(()=>accountSync.says()),/tenta de novo sozinho/);assert.equal(asked("syncWrite").length,0);assert.equal(await page.locator("dialog[open]").count(),0);
      await context.close();
    },
    // 6. The pair of buttons in Perfil and in Conta e dados, the arrow and the back key of Android
    async inside() {
      const {context,page,step,press}=await device();
      await page.evaluate(()=>{setWelcomeStage("done");selectTab("config");settingsPages.open("settingsAccount");});
      await press("#settings [data-entry-open=new]");await step("age");await press("#entryAdult");await press("#entryEmail");await step("email");
      const back=()=>page.evaluate(()=>lanceNativeBack());
      assert.equal(await back(),true);await step("ways");assert.equal(await back(),true);await page.locator("#settings [data-entry-open=new]").waitFor();
      await press("#settingsOpenAccount");await step("signin");await press("#roomSignup");await step("age");await press("#roomBack");await step("signin");
      await page.evaluate(()=>openPlayerProfile());await press("#playerProfile [data-entry-open=new]");await step("age");
      assert.equal(await page.locator("#roomBack").count(),1);assert.equal(await back(),true);assert.equal(await page.locator("#playerProfile").isVisible(),true);
      await press("#profileSignIn");await step("signin");
      await context.close();
    },
    // 7. Without the service: a way out and a real new try. A version without accounts does not offer them
    async service() {
      const {context,page,step,press,fits,network}=await device();
      await page.evaluate(()=>{setWelcomeStage("done");onlineRoom.config=null;});
      network.config="down";
      await page.evaluate(()=>selectTab("online",{account:true}));await step("trouble");await fits();
      assert.match(await page.locator(".entry-page").textContent(),/Conta indisponível agora/);
      const reads=network.reads;await press("#entryRetry");await page.waitForFunction(()=>/Ainda não deu/.test(document.querySelector("#roomStatus")?.textContent));assert.ok(network.reads>reads,"the service is read again");
      network.config="";await press("#entryRetry");await step("signin");
      network.config="down";await page.evaluate(()=>{selectTab("config");settingsPages.open("settingsAccount");onlineRoom.config=null;selectTab("online",{account:true});});await step("trouble");
      await press("#entryLeave");await page.locator("#settings").waitFor();
      await context.close();
      const plain=await device({config:{url:""}});
      await plain.page.evaluate(()=>{setWelcomeStage("done");selectTab("config");settingsPages.open("settingsAccount");});await plain.page.locator("#settings .entry-nowhere").waitFor();assert.equal(await plain.page.locator("#settings [data-entry-open]").count(),0);
      await plain.page.evaluate(()=>openPlayerProfile());await plain.page.locator("#playerProfile .entry-nowhere").waitFor();
      await plain.context.close();
    },
    // 8. Google that comes back without letting in says why, on a screen that goes on
    async refused() {
      const {context,page,step,press,said}=await device(),back=reason=>page.evaluate(reason=>{
        // What the Google window does when it comes back
        const attempt=googleAttempt={config:onlineRoom.config,session:null,controller:new AbortController(),timeout:0,authorized:true};return finishGoogleAccount(attempt,undefined,reason);},reason);
      await page.evaluate(()=>{window.open=()=>{window.tried=(window.tried||0)+1;return null;};});
      await press("#welcomeSignup");await press("#entryAdult");await step("ways");
      for (const [reason,words] of [["cancelled",/cancelada/],["exists",/já tem conta/],["x",/Não foi possível/]]) {await back(reason);await step("ways");assert.match(await said(),words);assert.equal(await page.locator("#roomGoogle").isEnabled(),true);}
      await back("busy");await step("trouble");await press("#entryRetry");await step("ways");assert.equal(await page.evaluate(()=>window.tried),1,"Google is opened again");
      await page.evaluate(()=>stopGoogleAccount());await back("closed");await step("trouble");await press("#entrySignIn");await step("signin");
      await back("closed");await step("trouble");await press("#roomBack");await page.locator(".entry-page").waitFor();await context.close();
    },
    // 9. Only the ways this version has; without any, no "Criar conta"
    async ways() {
      for (const [config,want] of [[{googleSignUp:false},"email"],[{emailSignupCode:false},"ways"],[{allowSignUp:false,googleSignUp:false},""]]) {
        const {context,page,step,press}=await device({config});
        if (want) {await press("#welcomeSignup");await press("#entryAdult");await step(want);if (want==="ways") assert.equal(await page.locator("#entryEmail").count(),0);}
        else {assert.equal(await page.locator("#welcomeSignup").count(),0);await press("#welcomeEmail");await step("signin");assert.equal(await page.locator("#roomSignup").count(),0);assert.match(await page.locator(".entry-page").textContent(),/ainda não estão abertas/);}
        await context.close();
      }
    },
    // 10. Small, large and in the other languages: nothing cut and nothing left in Portuguese
    async languages() {
      await Promise.all([["en",320,640],["es",320,568],["en",1280,800],["es",800,1280]].map(async([language,width,height])=>{
        const {context,page,answers,step,press,fits,typeAccount}=await device({language,width,height}),seen=[];
        const look=async name=>{await step(name);await fits();seen.push(await page.locator(".entry-page").innerText());};
        await press("#welcomeSignup");await look("age");await press("#entryMinor");await look("minor");await press("#entryLeave");
        await press("#welcomeSignup");await press("#entryAdult");await look("ways");await press("#entryEmail");await look("email");for (const [answer,kind] of [["down","offline"],[[429,{code:429,msg:"lance_signup_busy"}],"busy"],[[403,{code:403,msg:"lance_signup_closed"}],"closed"]]) {answers.signup=[answer];await typeAccount();await look("trouble");await press("#roomBack");await step("email");}await typeAccount();await look("code");
        await page.evaluate(()=>addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv:["e4","e5"]}));await page.locator("[name=code]").fill("482913");await look("name");await press(".entry-privacy summary");await look("name");
        assert.doesNotMatch(seen.join("\n"),/(?<!\p{L})(você|não|conta|senha|apelido|aparelho|depois|guardar uma)(?!\p{L})/iu,language+" "+width);
        await context.close();
      }));
    }
  };
  try {
    const only=process.env.ONLY,names=Object.keys(journeys).filter(name=>!only||name===only);
    const ends=await Promise.allSettled(names.map(name=>journeys[name]()));
    ends.forEach((end,index)=>console.log((end.status==="fulfilled"?"ok ":"FAIL ")+names[index]+(end.reason?": "+(end.reason.stack||end.reason).slice(0,700):"")));
    assert.ok(ends.every(end=>end.status==="fulfilled"));assert.deepEqual(errors,[]);
    console.log("PASS account-entry-browser");
  } finally {await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
