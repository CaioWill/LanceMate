// SPDX-License-Identifier: AGPL-3.0-only
const assert = require("node:assert/strict");
const {capacityFixture}=require("./capacity-fixture.cjs");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || "playwright");

const panel = "https://admin.lance.test";
const project = "https://synthetic.supabase.co";
const factor = "a0000000-0000-4000-8000-000000000001";
const challenge = "a0000000-0000-4000-8000-000000000002";
const account = "a0000000-0000-4000-8000-000000000003";
const caseId = "a0000000-0000-4000-8000-000000000004";
const publishableKey = "sb_publishable_test_only_000000000000";
const firstToken = "local.password.signature";

(async () => {
  const browser = await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page = await browser.newPage({viewport:{width:390,height:840},serviceWorkers:"block"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(panel + "/**", async route => {
      const name = new URL(route.request().url()).pathname.slice(1);
      if (name === ".env.panel.json") return route.fulfill({json:{url:project,publishableKey}});
      assert(["index.html","panel.js","panel.css","capacity-admin.js"].includes(name));
      const contentType = {html:"text/html",js:"text/javascript",css:"text/css"}[name.split(".").at(-1)];
      return route.fulfill({contentType,body:await fs.readFile(name==="capacity-admin.js"?path.join(__dirname,"../app/core",name):path.join(__dirname,"../online/admin",name))});
    });

    let authenticated = 0, authorizations = 0, role = "owner", enroll = false, invalid = true, invalidLogin = true;
    let staff = [], revisions = [], signouts = 0, contributionState = "received";
    const bodyLog = {};
    const cap=capacityFixture();let capacityWrites=0;
    const permissions = () => role === "owner" ? ["staff.manage","reports.review","audit.read","community.review"] : ["reports.review"];
    await page.route(project + "/**", async route => {
      const req = route.request(), url = new URL(req.url()), body = req.postDataJSON();
      const auth = req.headers().authorization;
      const cors = {"access-control-allow-origin":panel,"access-control-allow-headers":"apikey, authorization, content-type",
        "access-control-allow-methods":"GET, POST, OPTIONS"};
      const send = (json, status = 200) => route.fulfill(json === null ? {headers:cors,status} : {headers:cors,status,json});
      if (req.method() === "OPTIONS") return send(null,204);
      assert.equal(req.headers().apikey,publishableKey);
      if (url.pathname === "/auth/v1/token") {
        assert.deepEqual(body,{email:"owner@example.org",password:"synthetic-test-password"});
        assert.equal(auth,undefined);
        if (invalidLogin) {
          invalidLogin = false;
          return send({error_code:"invalid_credentials",msg:"detalhe interno de teste"},400);
        }
        return send({access_token:firstToken,refresh_token:"unused-refresh"});
      }
      if (url.pathname === "/auth/v1/user") {
        assert.equal(auth,"Bearer " + firstToken);
        return send({factors:enroll ? [] : [{id:factor,status:"verified",factor_type:"totp"}]});
      }
      if (url.pathname === "/auth/v1/factors") {
        assert.deepEqual(body,{factor_type:"totp"});
        return send({id:factor,totp:{secret:"AAAAAAAAAAAAAAAA"}});
      }
      if (url.pathname === "/auth/v1/factors/" + factor + "/challenge") return send({id:challenge});
      if (url.pathname === "/auth/v1/factors/" + factor + "/verify") {
        assert.equal(body.challenge_id,challenge);
        if (invalid) { invalid = false; return send({code:"mfa_verification_failed"},400); }
        assert.equal(body.code,"123456");
        authenticated++;
        return send({access_token:"local.verified" + authenticated + ".signature"});
      }
      assert.equal(auth,"Bearer local.verified" + authenticated + ".signature");
      if (url.pathname === "/auth/v1/logout") {
        assert.equal(url.searchParams.get("scope"),"local");
        signouts++;
        return send(null,204);
      }
      const name = url.pathname.split("lance_admin_")[1];
      bodyLog[name] = body;
      switch (name) {
        case "access":
          authorizations++;
          return send([{member_role:role,permissions:permissions()}]);
        case "reports":
          if (role === "revoked") return send({code:"42501"},403);
          return send([{case_id:caseId,reported:account,category:"fair_play",note:"<em>Relato</em>",
            created_at:"2026-12-12T12:00Z",revision:revisions.length,decision:revisions[0]?.decision ?? "open"}]);
        case "report_history": return send(revisions);
        case "review_report":
          assert.equal(authenticated,2);
          revisions.unshift({revision:1,decision:body.resolution,rationale:body.explanation,decided_at:"2026-12-12T12:10Z"});
          return send(1);
        case "set_member":
          assert.equal(authenticated,3);
          staff = [{user_id:body.target,member_role:body.new_role,permissions:body.grants}];
          return send(null,200);
        case "contributions":
          return send(body.queue_state===contributionState?[{id:caseId,title:"<em>Ideia</em>",category:"idea",
            description:"<b>Descrição enviada</b>",submitted_at:"2026-12-12T12:00Z",state:contributionState,
            revision:contributionState==="received"?0:1}]:[]);
        case "review_contribution":
          assert.equal(authenticated,4);
          contributionState=body.next_state;
          return send(1);
        case "capacity": assert.equal(role,"owner");return send(cap);
        case "capacity_read":
          assert.equal(role,"owner");for(const a of cap.alerts)if(body.target_id===null||a.id===body.target_id)a.read=true;
          cap.unread=cap.alerts.filter(a=>!a.read).length;return send(null,200);
        case "capacity_config":
          assert.equal(role,"owner");capacityWrites++;
          assert.equal(body.target,"database");assert.equal(body.new_budget,420000000);
          assert.equal(body.reason,"Planejamento fictício");return send(null,200);
        case "staff": return send(staff);
        case "audit": return send([{id:1,at:"2026-12-12T12:00Z",actor:account,action:"owner.bootstrap",subject:account,details:{}}]);
        default: throw new Error("Rota inesperada no teste");
      }
    });

    await page.goto(panel + "/index.html");
    const button = name => page.getByRole("button",{name,exact:true});
    const text = (value) => page.getByText(value,{exact:true});
    const fillLogin = async () => {
      await page.getByLabel("E-mail").fill("owner@example.org");
      await page.getByLabel("Senha").fill("synthetic-test-password");
      await button("Entrar").click();
    };
    const confirm = async () => {
      await page.getByLabel("Código de seis dígitos").fill("123456");
      await button("Confirmar").click();
    };
    await fillLogin();
    await page.getByRole("status").getByText(/Confira o e-mail e a senha da conta de jogo/).waitFor();
    assert.equal(await page.getByText("detalhe interno de teste").count(),0);
    assert.equal(await page.getByLabel("Código de seis dígitos").isVisible(),false);
    await fillLogin();
    await confirm();
    await page.getByRole("status").getByText(/O autenticador não confirmou o código/).waitFor();
    assert.equal(authorizations,0);
    await confirm();
    await text("Função: Proprietário").waitFor();
    assert.equal(await page.locator(".admin-nav a:visible").count(),6);
    await page.locator("#admin-mode").selectOption("advanced");
    await page.locator('.admin-nav [data-section="cases"]').click();
    assert.equal(await page.locator('.admin-nav [data-section="cases"]').getAttribute("aria-current"),"location");
    await button("Consultar denúncias").click();
    await text("<em>Relato</em>").waitFor();
    assert.equal(await page.locator("#case-list em").count(),0);
    await page.locator("#case-list details").filter({has:page.locator("form")}).locator("summary").click();
    await page.getByLabel("Justificativa").fill("Coleta humana de contexto.");
    await button("Revisar decisão").click();
    await button("Cancelar").click();
    assert.equal(revisions.length,0);
    await button("Revisar decisão").click();
    await confirm();
    await text("Decisão registrada.").waitFor();
    assert.deepEqual(bodyLog.review_report,{target_case:caseId,expected_revision:0,
      resolution:"dismissed",explanation:"Coleta humana de contexto."});
    await text("Histórico da denúncia").click();
    await page.getByText(/Arquivada · Coleta humana/).waitFor();

    await page.getByLabel("UUID da conta").fill(account);
    await page.getByLabel("Função",{exact:true}).selectOption("moderator");
    assert(await page.getByLabel("Consultar auditoria",{exact:true}).isDisabled());
    await page.getByLabel("Revisar denúncias").check();
    await button("Revisar mudança de acesso").click();
    await confirm();
    await text("Permissões atualizadas.").waitFor();
    assert.deepEqual(bodyLog.set_member,{target:account,new_role:"moderator",grants:["reports.review"]});
    await button("Consultar auditoria").click();
    await page.getByText(/Atribuição de propriedade/).waitFor();
    await button("Consultar contribuições").click();
    await text("<em>Ideia</em>").waitFor();
    assert.equal(await page.locator("#community-list em, #community-list b").count(),0);
    await page.locator("#community-list details").filter({has:page.locator("form")}).locator("summary").click();
    await page.getByLabel("Resposta visível ao autor").fill("Vamos avaliar no próximo ciclo.");
    await button("Revisar contribuição").click();
    await confirm();
    await text("Contribuição atualizada.").waitFor();
    assert.deepEqual(bodyLog.review_contribution,{target:caseId,expected_revision:0,
      next_state:"reviewing",reply:"Vamos avaliar no próximo ciclo."});
    await page.getByLabel("Estado da fila").selectOption("reviewing");
    await button("Consultar contribuições").click();
    await text("<em>Ideia</em>").waitFor();
    await button("Consultar capacidade").click();
    await page.getByRole("heading",{name:"Capacidade da infraestrutura"}).waitFor();
    assert.equal(await page.locator("#capacity-content .capacity-card").count(),18);
    assert(await page.locator("#load-capacity").isHidden());
    assert(await page.getByRole("button",{name:"Atualizar painel",exact:true}).isVisible());
    await page.getByText("O orçamento por jogador refere-se ao servidor; não limita o armazenamento local.",{exact:true}).waitFor();
    await page.locator("#capacity-content").getByRole("button",{name:"Marcar como lido",exact:true}).first().click();
    await page.locator(".capacity-alert-count .capacity-value").filter({hasText:/^1$/}).waitFor();
    await page.locator("#capacity-content .capacity-settings > summary").click();
    const cfg=page.locator("#capacity-content form").first();
    await cfg.locator("[name=budget]").fill("420000000");
    await cfg.locator("[name=reason]").fill("Planejamento fictício");
    await cfg.getByRole("button",{name:"Revisar e confirmar"}).click();
    assert.equal(capacityWrites,0);
    await confirm();
    await page.getByRole("heading",{name:"Capacidade da infraestrutura"}).waitFor();
    assert.equal(capacityWrites,1);
    await page.locator("#capacity-language").selectOption("en");
    await page.getByRole("heading",{name:"Infrastructure capacity"}).waitFor();
    assert.equal(await page.locator("#cases > h2").textContent(),"Reports");
    assert.equal(await page.locator(".admin-nav [data-section=cases]").textContent(),"Reports");
    await page.locator("#capacity-language").selectOption("pt-BR");
    assert.deepEqual(await page.evaluate(() => [Object.keys(localStorage),localStorage.getItem("lm-admin-view"),sessionStorage.length]),[["lm-admin-view"],"advanced",0]);
    await button("Sair").click();
    await text("Sessão encerrada.").waitFor();
    assert.equal(signouts,1);

    role = "moderator";
    enroll = true;
    await fillLogin();
    await button("Gerar chave de configuração").click();
    await text("AAAAAAAAAAAAAAAA").waitFor();
    await confirm();
    await text("Função: Moderador").waitFor();
    assert.equal(await page.locator(".admin-nav a:visible").count(),2);
    assert.equal(await page.locator("#setup-key code").textContent(),"");
    assert(!(await button("Consultar auditoria").isVisible()));
    assert(!(await button("Consultar capacidade").isVisible()));
    assert(!(await button("Consultar equipe").isVisible()));
    assert(!(await button("Consultar contribuições").isVisible()));
    role = "revoked";
    await button("Consultar denúncias").click();
    await page.getByText(/Acesso administrativo indisponível/).waitFor();
    assert.equal(signouts,2);
    assert.equal(await page.locator("#case-list").textContent(),"");

    enroll = false;
    const previousChecks = authorizations;
    await page.getByLabel("Preparar conta para atribuição ou recuperação de propriedade").check();
    await fillLogin();
    await confirm();
    await text("Autenticador confirmado").waitFor();
    assert.equal(authorizations,previousChecks);
    role = "owner";
    await button("Abrir painel após a confirmação").click();
    await text("Função: Proprietário").waitFor();
    assert.equal(authorizations,previousChecks+1);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
