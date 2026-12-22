// SPDX-License-Identifier: AGPL-3.0-only
const {openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {capacityFixture}=require("./capacity-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:"block"});
    const origin="https://testlance.supabase.co";
    const user="10000000-0000-4000-8000-000000000001",factor=user.replace(/1$/,"2"),challenge=user.replace(/1$/,"3");
    let member=false, owner=false, verified=0, recent=false, revision=0, decision="open", rationale=null, deny=false, discovered=0;
    const errors=[];const cap=capacityFixture();
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/raw/online.json",route=>route.fulfill({json:{url:origin,
      publishableKey:"sb_publishable_test_only_0000000000000"}}));
    const authResult=()=>({access_token:"local.level"+verified+".signature",refresh_token:"test-refresh-"+verified,
      expires_in:3600,user:{id:user}});
    await page.route(origin+"/**",async route=>{
      const request=route.request(), path=new URL(request.url()).pathname;
      const json=(payload,status=200)=>route.fulfill({json:payload,status});
      if (path==="/auth/v1/token") return json(authResult());
      if (path==="/functions/v1/rooms") return json({});
      const action=path.split("/").at(-1).replace("lance_admin_","");
      if (action==="entry") {discovered++;return json(member?[{factor_id:factor}]:[]);}
      if (action==="challenge") return json({id:challenge});
      if (action==="verify") {
        assert.equal(request.postDataJSON().challenge_id,challenge);
        if (request.postDataJSON().code==="000000") return json({},422);
        assert.equal(request.postDataJSON().code,verified===1?"654321":"123456");
        verified++;
        recent=true;
        return json(authResult());
      }
      assert(verified>0);
      assert.equal(request.headers().authorization,"Bearer local.level"+verified+".signature");
      if (deny) return json({code:"42501"},403);
      if (action==="access") return json([owner?{member_role:"owner",permissions:["reports.review","community.review","audit.read","staff.manage"]}:
        {member_role:"moderator",permissions:["reports.review"]}]);
      if (action==="reports") return json([{case_id:challenge,reported:user,category:"fair_play",decision,revision,rationale,
        created_at:"2026-12-13T12:00:00Z",note:"<img src=x onerror=alert(0)>"}]);
      if (action==="review_report") {
        assert(recent);
        recent=false;
        assert.deepEqual(request.postDataJSON(),{target_case:challenge,expected_revision:0,
          resolution:"dismissed",explanation:"Relato revisado"});
        revision++;
        decision="dismissed";
        rationale="Relato revisado";
        return json(revision);
      }
      if (action==="report_history") return json([{decision,rationale,decided_at:"2026-12-13T13:00:00Z"}]);
      if (action==="contributions") {
        const {queue_state}=request.postDataJSON();
        return json(queue_state==="received"?[{id:challenge,title:"Sugestão de teste",description:"Detalhes da sugestão",
          state:"received",submitted_at:"2026-12-13T12:00:00Z",revision:0}]:[]);
      }
      if(action==="capacity"){assert(owner);return json(cap);}
      if(action==="capacity_read"){assert(owner);const {target_id}=request.postDataJSON();for(const a of cap.alerts)if(target_id===null||a.id===target_id)a.read=true;cap.unread=cap.alerts.filter(a=>!a.read).length;return route.fulfill({status:204});}
      if (action==="audit") return json([{id:42,action:"report.review",actor:user,subject:challenge,at:"2026-12-13T13:00:00Z"}]);
      throw new Error("unexpected request "+path);
    });
    await openWorkspace(page,base);
    const more=page.locator('#appNav [data-t=more]'), entry=page.locator("#moreAdmin"), admin=page.locator("#mobileAdmin");
    await more.click();
    assert(await entry.isHidden());
    const login=async()=>{
      await page.locator("#moreProfile").click();
      await page.locator("#profileSignIn").click();
      await page.locator('#roomLogin [name=email]').fill("staff-test@example.org");
      await page.locator('#roomLogin [name=password]').fill("test-password-only");
      await page.locator('#roomLogin button[type=submit]').click();
      await page.locator("#profileSignIn").waitFor({state:"detached"});
    };
    await login();
    await Promise.all([page.waitForResponse(response=>response.url().endsWith("lance_admin_entry")),more.click()]);
    assert.equal(discovered,1);
    assert(await entry.isHidden());
    member=true;
    await page.locator("#moreProfile").click();
    await more.click();
    await entry.click();
    const code=admin.locator('input[autocomplete="one-time-code"]');
    const confirm=admin.getByRole("button",{name:"Confirmar com autenticador"});
    await code.fill("000000");
    await confirm.click();
    await admin.getByText("Confira o código atual ou tente novamente.").waitFor();
    assert.equal(await code.inputValue(),"");
    await code.fill("123456");
    await confirm.click();
    await admin.locator(".admin-mobile-mode select").selectOption("advanced");
    await admin.getByText("<img src=x onerror=alert(0)>",{exact:true}).waitFor();
    assert.equal(await admin.locator("img").count(),0);
    assert.equal(await admin.locator(".admin-mobile-session h2").textContent(),"Moderador");
    assert.equal(await admin.locator("[data-admin-key=reports]").getAttribute("aria-current"),"true");
    assert.equal(await admin.getByRole("button",{name:"Registro de operações"}).count(),0);
    assert.equal(await admin.getByRole("button",{name:"Contribuições"}).count(),0);
    assert.equal(await admin.getByRole("button",{name:"Capacidade e alertas"}).count(),0);
    await admin.getByRole("button",{name:"Revisar",exact:true}).click();
    await admin.locator("textarea").fill("Relato revisado");
    await admin.getByRole("button",{name:"Continuar para confirmação"}).click();
    assert.equal(revision,0);
    await code.fill("654321");
    await confirm.click();
    await admin.getByText("Relato revisado",{exact:true}).waitFor();
    assert.equal(revision,1);
    assert.equal(verified,2);
    await admin.getByText("Decisões anteriores").click();
    await admin.getByText(/Arquivada.*Relato revisado/).waitFor();
    for (const [width,height] of [[320,640],[850,390],[800,1200],[1180,780]]) {
      await page.setViewportSize({width,height});
      assert(await admin.evaluate(node=>node.scrollWidth===node.clientWidth&&
        [...node.querySelectorAll("button")].filter(b=>b.getClientRects().length).every(button=>button.getBoundingClientRect().height>=44)));
      assert(await page.locator("#appNav").evaluate(node=>node.scrollWidth===node.clientWidth));
      if (process.env.LANCE_ADMIN_REVIEW_DIR) await page.screenshot({path:process.env.LANCE_ADMIN_REVIEW_DIR+"/"+width+".png"});
    }
    deny=true;
    await admin.getByRole("button",{name:"Denúncias",exact:true}).click();
    await admin.getByText("Acesso administrativo indisponível.").waitFor();
    assert.equal(await admin.locator("article").count(),0);
    assert(await admin.locator(".admin-mobile-session").isHidden());
    assert.equal(await admin.getByRole("button",{name:"Denúncias",exact:true}).count(),0);
    member=false;
    await Promise.all([page.waitForResponse(response=>response.url().endsWith("lance_admin_entry")),
      admin.getByRole("button",{name:"Voltar a Mais"}).click()]);
    assert(await entry.isHidden());
    await page.setViewportSize({width:360,height:740});
    deny=false;
    member=owner=true;
    await page.locator("#moreProfile").click();
    await more.click();
    await entry.click();
    await code.fill("123456");
    await confirm.click();
    await admin.getByRole("button",{name:"Contribuições",exact:true}).click();
    await admin.getByRole("heading",{name:"Sugestão de teste"}).waitFor();
    await admin.getByLabel("Estado da contribuição").selectOption("implemented");
    await admin.getByText("Nenhum registro nesta lista.").waitFor();
    await admin.getByRole("button",{name:"Registro de operações"}).click();
    await admin.getByText("Registro 42").waitFor();
    assert.equal(await admin.getByRole("button",{name:"Gerenciar equipe"}).count(),0);
    await admin.getByRole("button",{name:"Capacidade e alertas",exact:true}).click();
    await admin.getByRole("heading",{name:"Capacidade da infraestrutura"}).waitFor();
    await admin.getByRole("button",{name:"Marcar como lido",exact:true}).first().click();
    await admin.locator(".capacity-alert-count .capacity-value").filter({hasText:/^1$/}).waitFor();
    assert.equal(await admin.locator(".capacity-settings").count(),0);
    assert.equal(await admin.locator("[data-admin-key=capacity]").getAttribute("aria-current"),"true");
    await admin.getByText("O orçamento por jogador refere-se ao servidor; não limita o armazenamento local.",{exact:true}).waitFor();
    await admin.getByRole("button",{name:"Registro de operações"}).click();
    await admin.getByText("Registro 42").waitFor();
    assert.equal(await admin.locator(".admin-queue.capacity-panel").count(),0);
    await admin.getByRole("button",{name:"Capacidade e alertas",exact:true}).click();
    await admin.getByRole("heading",{name:"Capacidade da infraestrutura"}).waitFor();
    deny=true;
    await admin.getByRole("button",{name:"Atualizar painel",exact:true}).click();
    await admin.getByText("Monitoramento indisponível neste ambiente.",{exact:true}).waitFor();
    assert.equal(await admin.locator(".capacity-card").count(),0);
    assert.deepEqual(errors,[]);
    console.log("Administração mobile: entrada elegível, TOTP, reautenticação, revisão, revogação e quatro dimensões.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
