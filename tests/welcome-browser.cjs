// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

// The English course opens inside the app: the address stays, the course changes.
const inEnglish=async page=>{await page.waitForFunction(()=>document.documentElement.dataset.course==="english");await page.locator("#englishFrame").waitFor();};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    async function fresh(setup) {
      const context=await browser.newContext({viewport:{width:360,height:740},serviceWorkers:"block"});
      if (setup) await context.addInitScript(setup);
      const page=await context.newPage();
      await page.goto(base);
      await page.evaluate(()=>historyReady);
      return page;
    }
    const page=await fresh();
    const welcome=page.getByRole("region",{name:"Boas-vindas ao LanceMate"});
    await welcome.waitFor();
    assert(await page.locator("#appMain").isHidden());
    assert(await page.locator("#appNav").isHidden());
    assert(await page.locator("#quickPlay").isHidden());
    for (const [width,height] of [[360,740],[850,390],[800,1200],[1180,780]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>document.fonts.ready);
      assert(await welcome.evaluate(region=>region.scrollWidth===region.clientWidth&&
        [...region.querySelectorAll("button")].every(btn=>btn.getBoundingClientRect().height>=44)));
      if (process.env.LANCE_WELCOME_REVIEW_DIR) {
        await page.screenshot({path:process.env.LANCE_WELCOME_REVIEW_DIR+"/"+width+".png"});
      }
    }
    // Escolha do curso: xadrez vem marcado, trocar muda só o texto e continuar segue no xadrez.
    assert.deepEqual(await welcome.locator("[data-welcome-course]").evaluateAll(list=>list.map(b=>[b.dataset.welcomeCourse,b.getAttribute("aria-pressed")])),[["chess","true"],["english","false"]]);
    await welcome.locator("[data-welcome-course=english]").click();
    assert.equal(await page.evaluate(()=>[document.activeElement.id,localStorage.getItem("lcCourse")].join()),"welcomeCourse-english,");
    await welcome.locator("[data-welcome-course=chess]").click();
    await welcome.getByRole("button",{name:"Começar",exact:true}).click();
    const paths=page.getByRole("region",{name:"Como você quer começar?"});
    assert(await page.locator("#welcomeHeading").evaluate(node=>document.activeElement===node));
    await page.reload();
    await paths.waitFor();
    await paths.getByRole("button",{name:/Começar pelas regras/}).click();
    await page.waitForFunction(()=>learnSection==="book");
    assert.match(await page.locator("#learnMenu").textContent(),/Primeiros passos.*Cada casa tem um nome.*Peões não voltam/s);
    await page.reload();
    await page.locator("#welcomePanel").waitFor({state:"hidden"});
    assert(await page.locator("#appNav").isVisible());
    // Who chose a course on the welcome screen is never told about it again; who comes from a version without English is, once.
    assert.equal(await page.locator("#englishNotice").count(),0);
    await page.evaluate(()=>localStorage.removeItem("lcEnglishNotice"));await page.reload();
    const notice=page.locator("#englishNotice");await notice.waitFor();
    if(process.env.LANCE_SHOTS)await page.screenshot({path:process.env.LANCE_SHOTS});
    await notice.getByRole("button",{name:"Agora não"}).click();assert.equal(await notice.count(),0);
    await page.reload();await page.locator(".journeygrid").waitFor();assert.equal(await notice.count(),0);
    await page.evaluate(()=>localStorage.removeItem("lcEnglishNotice"));await page.reload();
    await notice.getByRole("button",{name:"Conhecer o inglês"}).click();await inEnglish(page);
    const basic=await fresh();
    await basic.locator("#welcomeOffline").click();
    await basic.locator("[data-welcome-path=basic]").click();
    await basic.waitForFunction(()=>studio?.diagnostic);
    assert.deepEqual(await basic.evaluate(()=>[learnSection,studio.diagnostic,studio.index]),["training",true,0]);
    const game=await fresh();
    await game.locator("#welcomeOffline").click();
    await game.locator("[data-welcome-path=game]").click();
    await game.waitForFunction(()=>mode==="diagnostic"&&matchOpen);
    assert.deepEqual(await game.evaluate(()=>[mode,matchOpen,BS.assessment.model]),["diagnostic",true,"Maia-3 5M"]);
    const update=await fresh(()=>{window.LanceFiles={initialInstallation:()=>false};});
    assert(await update.locator("#welcomePanel").isHidden());
    const installation=await fresh(()=>{window.LanceFiles={initialInstallation:()=>true};});
    await installation.locator("#welcomeOffline").waitFor();
    assert.equal(await installation.locator("#welcomeEmail,#welcomeSignup").count(),0);
    const learner=await fresh();
    await learner.locator("[data-welcome-course=english]").click();
    await learner.locator("#welcomeOffline").click();
    await inEnglish(learner);
    await learner.goto(base);
    await inEnglish(learner); // reabre no último curso
    const existing=await fresh(()=>{localStorage.setItem("lcPrefs",JSON.stringify({palette:"oceano"}));});
    assert(await existing.locator("#welcomePanel").isHidden());
    assert.equal(await existing.evaluate(()=>prefs.palette),"oceano");

    const ctx=await browser.newContext({serviceWorkers:"block"});
    const signed=await ctx.newPage(), supabase="https://testlance.supabase.co";
    await signed.route("**/raw/online.json",route=>route.fulfill({json:{
      url:supabase,publishableKey:"sb_publishable_test_only_0000000000000"
    }}));
    await signed.route(supabase+"/auth/v1/token?grant_type=password",route=>{
      assert.equal(route.request().postDataJSON().email,"test@example.org");
      return route.fulfill({json:{access_token:"local.fake.signature",refresh_token:"refresh@example.org",expires_in:3600,
        user:{id:"10000000-0000-4000-8000-000000000001"}}});
    });
    await signed.goto(base);
    await signed.locator("#welcomeEmail").click();
    await signed.locator("#roomLogin").waitFor();
    assert(await signed.locator("#appNav").isHidden());
    await signed.locator("#roomBack").click();
    assert.equal(await signed.locator("#welcomeHeading").evaluate(node=>document.activeElement===node),true);
    await signed.locator("#welcomeEmail").click();
    assert.equal(await signed.locator("#welcomeSignup").count(),0);
    let privateSignupRequests=0;
    await signed.route(supabase+"/auth/v1/signup",route=>{privateSignupRequests++;return route.fulfill({status:403,json:{}});});
    assert.equal(await signed.evaluate(()=>{accountEntry.open();return newAccount.email({email:"new@example.org",password:"synthetic-long-password"});}),"closed");
    assert.equal(privateSignupRequests,0);
    assert.equal(await signed.locator("#roomSignup").count(),0);
    await signed.locator('#roomLogin [name=email]').fill("test@example.org");
    await signed.locator('#roomLogin [name=password]').fill("synthetic-password");
    await signed.locator('#roomLogin button[type=submit]').click();
    await signed.waitForFunction(()=>onlineRoom.session&&tab==="aprender"&&document.querySelector("#welcomePanel").classList.contains("welcome-paths-panel"));
    assert.equal(await signed.evaluate(()=>onlineRoom.session?.userId),"10000000-0000-4000-8000-000000000001");
    // Public registration is tested only with synthetic responses; the private configuration is unchanged.
    const registration=await browser.newContext({serviceWorkers:"block"});
    const applicant=await registration.newPage();
    await applicant.route("**/raw/online.json",route=>route.fulfill({json:{url:supabase,publishableKey:"sb_publishable_test_only_0000000000000",allowSignUp:true,emailSignupCode:true}}));
    let signupRequests=0;
    await applicant.route(supabase+"/auth/v1/signup",route=>{
      signupRequests++;
      assert.deepEqual(route.request().postDataJSON(),{email:"new@example.org",password:"synthetic-long-password"});
      return route.fulfill({json:{user:{id:"10000000-0000-4000-8000-000000000002"}}});
    });
    await applicant.goto(base);
    await applicant.locator("#welcomeEmail:enabled").waitFor();
    assert.deepEqual(await applicant.locator(".welcome-actions button").allTextContents(),["Criar conta","Entrar","Começar sem conta"]);
    await applicant.locator("#welcomeSignup").click();
    await applicant.locator("#entryAdult").click();
    const signup=applicant.locator("#roomSignupForm");
    await signup.locator("[name=email]").fill("new@example.org");
    await signup.locator("[name=password]").fill("synthetic-long-password");
    await signup.locator("button[type=submit]").click();
    await applicant.locator("#signupConfirm").waitFor();
    assert.equal(signupRequests,1);
    assert.equal(await applicant.evaluate(()=>Boolean(onlineRoom.session)),false);
    await registration.close();
    // O toque sempre abre o app: nem uma mudança durante a gravação nem um armazenamento que não responde prendem a pessoa aqui.
    for (const [button,hinder] of [["#welcomeSkip","TK++"],["[data-welcome-path=beginner]","TK++"],["#welcomeSkip","hang"]]) {
      const stuck=await fresh();await stuck.locator("#welcomeOffline").click();await stuck.locator(button).waitFor();
      await stuck.evaluate(([button,hinder])=>{if (hinder==="hang") historyStore.studyTransaction=()=>new Promise(()=>{});document.querySelector(button).click();if (hinder==="TK++") TK++;},[button,hinder]);
      await stuck.locator("#welcomePanel").waitFor({state:"hidden",timeout:6000});assert.equal(await stuck.evaluate(()=>localStorage.getItem("lcFirstAccess")?.includes("done")??true),true);
      await stuck.context().close();
    }
    console.log("Primeiro acesso: offline, caminhos existentes, instalação atualizada, conta privada, recuperação voluntária e cadastro simulado sob autorização.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
