// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:"block"});
    const auth="https://testlance.supabase.co", userId="10000000-0000-4000-8000-000000000001";
    const errors=[], calls=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/raw/online.json",route=>route.fulfill({json:{
      url:auth,publishableKey:"sb_publishable_test_only_0000000000000"
    }}));
    await page.route(auth+"/**",route=>{
      const request=route.request(), path=new URL(request.url()).pathname;
      if (path==="/auth/v1/token") {
        return route.fulfill({json:{access_token:"local.fake.signature",refresh_token:"test-refresh",
          expires_in:3600,user:{id:userId}}});
      }
      if (/\/rpc\/lance_admin_(?:entry|invited)$/.test(path)) return route.fulfill({json:[]});
      // The totals of the goals never carry the account; the badge of who supports always does. This server has neither yet.
      if (/\/rpc\/lance_support$/.test(path)) {assert.equal(request.headers().authorization,undefined);return route.fulfill({status:404,json:{code:"PGRST202"}});}
      assert.equal(request.headers().authorization,"Bearer local.fake.signature");
      if (/\/rpc\/lance_sponsor$/.test(path)) return route.fulfill({status:404,json:{code:"PGRST202"}});
      assert.equal(path,"/functions/v1/rooms");
      const {type}=request.postDataJSON();
      calls.push(type);
      if (type==="socialState") {
        return route.fulfill({json:{profile:{username:"teste_perfil",avatar:"bishop",discoverable:false},
          contacts:[],blocked:[],invites:[]}});
      }
      assert.equal(type,"ratingSummary");
      return route.fulfill({json:{ratings:[{pace:"rapid",rating:1482,games:9,deviation:72}]}});
    });
    await openWorkspace(page,base);
    const profile=page.locator("#playerProfile");
    const open=async()=>{
      await openSettings(page,"settingsAccount");
      await page.evaluate(()=>openPlayerProfile());
      await profile.waitFor();
    };
    await open();
    const equalCards=async()=>{const m=await profile.locator(".player-profile-grid").evaluate(grid=>{const [a,b]=[...grid.children].map(e=>e.getBoundingClientRect());return {sameRow:Math.abs(a.top-b.top)<1,widths:[a.width,b.width],heights:[a.height,b.height]};});if(m.sameRow){assert(Math.abs(m.widths[0]-m.widths[1])<=1&&Math.abs(m.heights[0]-m.heights[1])<=1,JSON.stringify(m));}return m;};
    for(const [width,height] of [[390,844],[800,1280],[1280,850]]){await page.setViewportSize({width,height});const m=await equalCards();if(width===800)assert(m.sameRow);if(width===390)assert(!m.sameRow);}
    await page.setViewportSize({width:360,height:740});
    assert.equal(await page.locator("#ttl").textContent(),"Meu perfil");
    assert(await page.locator("#settings").isHidden());
    assert.match(await profile.locator("#playerStatsContent").textContent(),/Nenhuma partida/);
    assert.equal(await profile.locator(".rating-chart").count(),0);
    assert.equal(await profile.locator("#profileRatingsStatus").textContent(),"Entre na sua conta para ver seus ratings online.");
    assert.deepEqual(calls,[]);
    await page.evaluate(async()=>{
      const fixture={m:"bot",c:"w",r:"Brancas venceram",opponent:"Maia",mv:["e4"],playedAt:Date.now()};
      await addHistoryGame({...fixture,ratingAfter:{me:1300,n:1}});
      await addHistoryGame({...fixture,r:"Pretas venceram",ratingAfter:{me:1210,n:2}});
      await saveCurriculumProgress("pawn-square",{practiceAt:Date.now()});
      await saveCurriculumProgress("training-diagnostic-v1",{answers:["found"]});
    });
    await profile.locator("#profileHistory").click();
    await page.locator("[data-history-fold=evolution] > summary").click();await page.locator("#statsPeriod").waitFor();
    assert.equal(await page.locator("#ttl").textContent(),"Histórico");
    await open();
    assert.match(await profile.locator("#playerStatsContent").textContent(),/1 vitória · 0 empates · 1 derrota em 2 partidas/);
    await profile.getByRole("img",{name:"Rating adaptativo de 1300 a 1210"}).waitFor();
    assert.match(await profile.textContent(),/Aulas praticadas: 1 de 20/);
    assert.match(await profile.textContent(),/Diagnóstico: 1 de 6 posições/);
    await profile.locator("#playerStatsPeriod").selectOption("30");
    assert.match(await profile.locator("#playerStatsContent").textContent(),/Período anterior de 30 dias/);
    await profile.locator("#profileSignIn").click();
    await page.locator("#roomBack").click();
    await profile.locator("#profileSignIn").click();
    await page.locator('#roomLogin [name=email]').fill("fixture@example.org");
    await page.locator('#roomLogin [name=password]').fill("synthetic-password");
    await page.locator('#roomLogin button[type=submit]').click();
    await profile.getByRole("heading",{name:"@teste_perfil"}).waitFor();
    await profile.getByText("1482 · 9 partidas",{exact:true}).waitFor();
    assert.equal(await profile.locator("#playerAvatar").textContent(),"♝");
    assert.equal(await profile.getByText("Sem partidas avaliadas",{exact:true}).count(),3);
    assert.equal(await page.evaluate(()=>onlineRoom.session?.userId),userId);
    for (const [width,height] of [[360,740],[850,390],[800,1200],[1180,780]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>document.fonts.ready);
      assert(await profile.evaluate(node=>node.scrollWidth===node.clientWidth&&
        [...node.querySelectorAll("button")].every(control=>control.getBoundingClientRect().height>=44)));
      await equalCards();
      if (process.env.LANCE_PROFILE_REVIEW_DIR) await page.screenshot({path:process.env.LANCE_PROFILE_REVIEW_DIR+"/"+width+".png"});
    }
    await profile.locator("#profilePrivacy").click();
    const privacy=page.getByRole("dialog",{name:"Privacidade da conta"});await privacy.waitFor();
    // Privacy is about choices; deleting is a separate step, and going back returns to the choices.
    assert.equal(await privacy.locator("[name=password],[name=confirmation]").count(),0);
    await privacy.locator("#privacyDelete").click();const leaving=page.getByRole("dialog",{name:"Excluir minha conta"});await leaving.locator("[name=confirmation]").waitFor();
    await leaving.locator("[data-social-close]").click();await privacy.waitFor();
    assert.deepEqual(errors,[]);
    console.log("Meu perfil: dados locais e estado vazio, gráfico e diagnóstico reais, sessão Web e ratings da API.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
