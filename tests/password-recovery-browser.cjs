// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {readFile}=require("node:fs/promises");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({serviceWorkers:"block",viewport:{width:360,height:740}});
    const base="https://lancemate.test",auth="https://testlance.supabase.co";
    const owner="10000000-0000-4000-8000-000000000001",email="owner@example.org";
    const token="local.recovery.signature",newPassword="a-new-test-password";
    const page=await context.newPage();
    let disabled=false, off=false, verified=0, updated=0, loggedOut=0;
    await context.route(base+"/**",async route=>{
      const url=new URL(route.request().url());
      if (url.pathname==="/raw/online.json") return route.fulfill({json:{
        url:auth,publishableKey:"sb_publishable_test_only_0000000000000",emailRecovery:!disabled,googleOAuth:true
      }});
      const file=url.pathname==="/"?"/index.html":url.pathname;
      if (!/^\/(index\.html|(?:core|raw)\/[\w.-]+)$/.test(file)) return route.fulfill({status:404});
      const type=file.endsWith(".js")?"application/javascript":file.endsWith(".html")?"text/html":
        file.endsWith(".svg")?"image/svg+xml":file.endsWith(".css")?"text/css":"application/octet-stream";
      return route.fulfill({contentType:type,body:await readFile(path.join(__dirname,"../app",file))});
    });
    const cors={"access-control-allow-origin":base,"access-control-allow-methods":"POST, PUT, OPTIONS",
      "access-control-allow-headers":"content-type, apikey, authorization"};
    await context.route(auth+"/**",route=>{
      const request=route.request(), url=new URL(request.url());
      if (off&&/recover|verify/.test(url.pathname)) return off===402?route.fulfill({headers:cors,json:{},status:402}):route.abort("internetdisconnected");
      if (request.method()==="OPTIONS") return route.fulfill({headers:cors,status:204});
      const body=request.postDataJSON(), credential=request.headers().authorization;
      const send=(json,status=200)=>route.fulfill({headers:cors,json,status});
      // The totals of the goals are asked without the account. This server does not have them.
      if (url.pathname==="/rest/v1/rpc/lance_support") {assert.equal(credential,undefined);return send({code:"PGRST202"},404);}
      if (url.pathname==="/auth/v1/recover") {
        assert.equal(request.method(),"POST");
        assert.equal(credential,undefined);
        assert.equal(url.search,"");
        assert.deepEqual(Object.keys(body),["email"]);
        return body.email===email?send({}):send({},429);
      }
      if (url.pathname==="/auth/v1/verify") {
        assert.equal(request.method(),"POST");
        assert.equal(credential,undefined);
        assert.deepEqual(body,{email,type:"recovery",token:body.token});
        verified++;
        if (body.token!=="123456") return send({},400);
        return send({access_token:token,refresh_token:"discarded-token",expires_in:3600,user:{id:owner,email}});
      }
      if (url.pathname==="/auth/v1/user") {
        assert.equal(request.method(),"PUT");
        assert.deepEqual(body,{password:newPassword});
        assert.equal(credential,"Bearer "+token);
        updated++;
        return send({id:owner,email});
      }
      assert.equal(url.pathname,"/auth/v1/logout");
      assert.equal(url.search,"?scope=local");
      assert.equal(credential,"Bearer "+token);
      loggedOut++;
      return route.fulfill({headers:cors,status:204});
    });
    async function account() {
      await openWorkspace(page,base);
      await openSettings(page,"settingsAccount");
      await page.locator("#settingsOpenAccount").click();
      await page.locator("#roomLogin").waitFor();
    }
    async function requestCode(address) {
      await page.locator('#roomLogin [name=email]').fill(address);
      await page.getByRole("button",{name:"Esqueci minha senha"}).click();
      assert.equal(await page.locator("#recoveryEmail [name=email]").inputValue(),address);
      await page.getByRole("button",{name:"Receber o código"}).click();
      const reset=page.locator("#recoveryReset");
      await reset.waitFor();
      return (await page.locator(".auth-recovery").innerText()).replace(address,"");
    }
    await account();
    const login=page.locator("#roomLogin");
    for (const [width,height] of [[360,740],[850,390],[800,1200],[1180,780]]) {
      await page.setViewportSize({width,height});
      assert(await login.evaluate(form=>form.scrollWidth===form.clientWidth&&
        [...form.querySelectorAll("button,input")].filter(control=>!control.hidden)
          .every(control=>control.getBoundingClientRect().height>=44)));
    }
    await page.setViewportSize({width:360,height:740});
    await page.waitForFunction(()=>document.querySelector("#roomGoogle img")?.naturalWidth>0);
    await login.getByRole("button",{name:"Continuar com Google"}).waitFor();
    if (process.env.LANCE_AUTH_REVIEW_IMAGE) await page.screenshot({path:process.env.LANCE_AUTH_REVIEW_IMAGE});
    // Sem resposta do servidor nada foi enviado: a tela diz isso, não promete um código, e o mesmo toque tenta de novo.
    await page.locator('#roomLogin [name=email]').fill(email);await page.getByRole("button",{name:"Esqueci minha senha"}).click();
    for (const [how,words] of [[true,/Confira a internet/],[402,/chegou ao limite/]]) {
      off=how;await page.getByRole("button",{name:"Receber o código"}).click();await page.locator(".auth-recovery").getByText(words).waitFor();
      assert.equal(await page.locator("#recoveryReset").count(),0);assert.equal(await page.locator("#recoveryEmail [name=email]").inputValue(),email);
    }
    off=false;await page.locator(".auth-recovery [data-social-close]").click();
    const unknown=await requestCode("other@example.org");
    await page.locator(".auth-recovery [data-social-close]").click();
    assert.equal(await requestCode(email),unknown);
    const form=page.locator("#recoveryReset");
    const set=(name,value)=>form.locator('[name="'+name+'"]').fill(value);
    const submit=()=>form.getByRole("button",{name:"Trocar a senha"}).click();
    await set("code","456789");
    await set("password",newPassword);
    await set("confirm",newPassword+"-different");
    await submit();
    await page.getByText("As senhas não coincidem.").waitFor();
    assert.equal(verified,0);
    await set("confirm",newPassword);
    // A internet cai na hora de trocar: o que foi escrito fica, e nada é chamado de errado.
    off=true;await submit();await page.locator(".auth-recovery").getByText(/Confira a internet/).waitFor();
    assert.deepEqual(await form.evaluate(f=>[f.elements.code.value,f.elements.password.value,f.elements.confirm.value,f.dataset.state||""]),["456789",newPassword,newPassword,""]);off=false;
    await submit();
    await page.getByText(/Não deu para trocar a senha/).waitFor();
    assert.equal(updated,0);
    await set("code","123456");
    await set("password",newPassword);
    await set("confirm",newPassword);
    await submit();
    await page.getByText("Senha alterada. Entre com a nova senha.",{exact:true}).waitFor();
    assert.deepEqual([verified,updated,loggedOut],[2,1,1]);
    assert.equal(await page.evaluate(()=>onlineRoom.session),null);
    assert(await page.locator('#roomLogin [name=password]').evaluate(input=>document.activeElement===input));
    disabled=true;
    await account();
    assert.equal(await page.locator("#roomRecover").count(),0);
    console.log("Recuperação por e-mail: resposta neutra, código inválido, troca de senha e revogação da sessão temporária.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
