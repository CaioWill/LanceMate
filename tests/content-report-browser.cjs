// SPDX-License-Identifier: AGPL-3.0-only
// Relato de conteúdo do xadrez, da tela até o painel, com a proposta 030 num banco local. Dados fictícios.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {goToAppTab,openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,FACTOR,USER}=require("./admin-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const host="https://testlance.supabase.co",key="sb_publishable_test_only_0000000000000",RPC="/rest/v1/rpc/lance_report_content";
const APP=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",FOTOS=process.env.FOTOS;
(async()=>{
  const {database,file}=await import("../online/reports-fixture.mjs"),{ana}=await import("../online/db-fixture.mjs");
  const {db,rows,guest,signIn}=await database();await db.exec(await file("optional","030_content_reports.sql"));
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  try{
    let down=false,reports=true;const sent=[];
    const open=async(options={})=>{
      const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",...options}),page=await context.newPage();page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));
      await context.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey:key,...(reports&&{reports:true})}}));
      await context.route(host+"/**",async route=>{
        const request=route.request(),url=new URL(request.url()),headers={"access-control-allow-origin":"*","access-control-allow-headers":"*"};
        if(request.method()==="OPTIONS")return route.fulfill({status:204,headers});if(url.pathname!==RPC)return route.fulfill({status:404,headers,json:{}});if(down)return route.abort();
        assert.equal(request.headers().authorization,undefined,"a conta não vai junto");const body=request.postDataJSON();sent.push(body);await guest();
        try{const [row]=await rows("select public.lance_report_content($1,$2) as r",[body.sender_code,JSON.stringify(body.report)]);return route.fulfill({headers,json:row.r});}
        catch(error){return route.fulfill({status:400,headers,json:{code:error.code}});}
      });
      return {context,page};
    };
    const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("lcContentReports")||"[]")),dialog=page=>page.locator("dialog.content-report-dialog"),shot=(page,name)=>FOTOS&&page.screenshot({path:FOTOS+"/"+name+".png"});
    const ready=page=>openWorkspace(page,APP);
    const mark=async(page,selector="#learnMenu .content-report-action")=>{await page.evaluate(()=>{selectTab("aprender");openLearn("home");});await page.locator(selector).first().click();await dialog(page).waitFor();};

    // 1. Uma escolha basta; o texto da pessoa é opcional; a referência aparece antes de enviar
    let {context,page}=await open();await ready(page);await mark(page);const box=dialog(page);
    assert.equal(await box.locator("h2").textContent(),"O que está errado?");assert(await box.getByRole("button",{name:/^(Enviar|Guardar) relato$/}).isDisabled());
    await box.getByText("Mande só problemas de verdade. Quem usar para brincadeira ou ofensa pode ser bloqueado.").waitFor();await shot(page,"xadrez-formulario");
    await box.locator("summary").click();const facts=await box.locator("dd").allTextContents();assert(facts.length>=2&&facts.at(-1)===await page.evaluate(()=>CR_VERSION));await box.getByText("Suas partidas, respostas e conta não vão junto.").waitFor();
    await box.locator("[data-kind=texto]").click();assert.equal(await box.locator("[data-kind=texto]").getAttribute("aria-pressed"),"true");await box.locator("textarea").fill("Falta uma vírgula. <img src=x onerror=alert(1)>");
    await box.getByRole("button",{name:"Enviar relato"}).click();await box.getByText("Obrigado! A equipe vai olhar.").waitFor({timeout:6000});await shot(page,"xadrez-enviado");
    let list=await saved(page);assert.deepEqual(list.map(row=>row.estado),["enviado"]);assert.equal(sent.length,1);
    assert.deepEqual(Object.keys(sent[0].report).sort(),["categoria","curso","esperado","id","idioma","item","parte","texto","trecho","unidade","v","versao"]);assert.equal(sent[0].report.curso,"xadrez");
    await box.getByRole("button",{name:"Voltar"}).click();assert.equal(await page.evaluate(()=>document.activeElement.className),"content-report-action","o foco volta para o botão");

    // 2. Sem internet o relato espera; quando a conexão volta, vai sozinho, uma vez
    down=true;await mark(page);await box.locator("[data-kind=outro]").click();await box.getByRole("button",{name:"Enviar relato"}).click();await box.getByText(/Relato guardado neste aparelho. Ele vai quando a conexão voltar./).waitFor();await box.getByRole("button",{name:"Voltar"}).click();
    assert.deepEqual((await saved(page)).map(row=>row.estado),["enviado","fila"]);
    down=false;await page.evaluate(()=>localStorage.removeItem("lcReportPause"));await page.reload();await page.waitForFunction(()=>JSON.parse(localStorage.lcContentReports).every(row=>row.estado==="enviado"),null,{timeout:20000});assert.equal(sent.length,2);

    // 3. O sexto do dia fica guardado, com a frase combinada
    for(let count=3;count<=6;count++){await mark(page);await box.locator("[data-kind=conceito]").click();await box.getByRole("button",{name:"Enviar relato"}).click();await box.getByText(count<6?"Obrigado! A equipe vai olhar.":/Você já mandou 5 hoje\. Este fica guardado e vai amanhã\./).waitFor();await box.getByRole("button",{name:"Voltar"}).click();}
    assert.equal((await saved(page)).filter(row=>row.estado==="fila").length,1);

    // 4. Meus relatos: aparece em Mais, copia, apaga um e apaga todos com dois toques
    await goToAppTab(page,"more");await page.locator("#moreReports").click();await box.locator("article").nth(5).waitFor();await shot(page,"xadrez-meus");
    assert.equal(await box.locator("article").first().locator(".content-report-state").textContent(),"Esperando para enviar");assert.equal(await box.locator("img").count(),0,"texto continua texto");
    await box.getByRole("button",{name:/^Apagar:/}).nth(1).click();assert.equal((await saved(page)).length,5);
    await box.getByRole("button",{name:"Apagar todos"}).click();assert.equal((await saved(page)).length,5);await box.getByRole("button",{name:"Toque de novo para apagar"}).click();await box.getByText("Nenhum relato ainda.").waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem("lcContentReports")),null);
    await box.getByRole("button",{name:"Voltar"}).click();assert(await page.locator("#moreReports").isHidden());await context.close();

    // 5. O relato chega ao painel, com o texto como texto, e é resolvido lá
    const panelOrigin="https://admin.lance.test",web=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),panel=await web.newPage(),server=adminServer({role:"owner",features:true}),shared=["capacity-admin.js","player-find.js","admin-panel.js","admin-panel.css","code-squares.js","code-squares.css"];panel.setDefaultTimeout(15000);panel.on("pageerror",error=>errors.push(error.message));
    const token=aal=>["none",{sub:USER,aal}].map(value=>Buffer.from(JSON.stringify(value)).toString("base64url")).join(".")+".signature";
    await panel.route(panelOrigin+"/**",async route=>{const name=new URL(route.request().url()).pathname.slice(1);if(name===".env.panel.json")return route.fulfill({json:{url:host,publishableKey:key}});return route.fulfill({contentType:{html:"text/html",js:"text/javascript",css:"text/css"}[name.split(".").at(-1)],body:await fs.readFile(path.join(__dirname,shared.includes(name)?"../app/core":"../online/admin",name))});});
    await panel.route(host+"/**",async route=>{
      const request=route.request(),url=new URL(request.url()),body=request.postDataJSON()??{},name=url.pathname.split("/").at(-1).replace("lance_admin_",""),headers={"access-control-allow-origin":panelOrigin,"access-control-allow-headers":"apikey, authorization, content-type","access-control-allow-methods":"GET, POST, OPTIONS"};
      const send=(json,status=200)=>route.fulfill(json===undefined?{headers,status}:{headers,status,json});if(request.method()==="OPTIONS")return send(undefined,204);
      if(url.pathname==="/auth/v1/token")return send({access_token:token("aal1"),refresh_token:"unused"});if(url.pathname==="/auth/v1/user")return send({factors:[{id:FACTOR,status:"verified",factor_type:"totp"}]});if(url.pathname==="/auth/v1/logout")return send(undefined,204);
      if(!["content_reports","content_waiting","decide_content","report_blocks"].includes(name)){const answer=server.respond(name,body);if(answer.json?.access_token)answer.json.access_token=token("aal2");return send(answer.json,answer.status);}
      await signIn(ana);const args=Object.keys(body).map((arg,index)=>arg+" => $"+(index+1)+(arg==="targets"?"::uuid[]":"")).join(","),values=Object.values(body);
      try{if(["content_waiting","decide_content"].includes(name))return send((await rows(`select public.lance_admin_${name}(${args}) as r`,values))[0].r);return send(await rows(`select * from public.lance_admin_${name}(${args})`,values));}
      catch(error){return send({code:error.code},error.code==="42501"?403:500);}
    });
    await panel.goto(panelOrigin+"/index.html");await panel.getByLabel("E-mail").fill("owner@example.org");await panel.getByLabel("Senha").fill("synthetic-test-password");await panel.getByRole("button",{name:"Entrar",exact:true}).click();await panel.locator("#verify [name=code]").fill("123456");
    await panel.locator("[data-area=content] .adm-count").getByText("5").waitFor();await panel.locator("[data-area=content]").click();const card=panel.locator(".adm-card[data-item]");await card.first().waitFor();
    const words=await card.first().innerText();assert.match(words,/Xadrez · /);assert.match(words,/Falta uma vírgula\. <img src=x onerror=alert\(1\)>/);assert.equal(await panel.locator("img").count(),0);assert.match(words,/5 relatos/);await shot(panel,"painel-recebido");
    await card.first().locator("[data-answer=resolved]").click();await panel.getByText("Marcado como resolvido.").waitFor();await db.exec("reset role");
    assert.deepEqual(await rows("select state,count(*)::int total from lance_admin.content_reports group by state"),[{state:"resolved",total:5}]);await web.close();

    // 6. Envio desligado, como hoje: guarda no aparelho e nada sai; inglês, espanhol, letra grande e tela estreita sem corte
    reports=false;const before=sent.length;
    for(const [language,theme,textSize,width,height,title,save] of [["en","dark","extra",320,640,"What is wrong?","Save report"],["es","light","large",844,390,"¿Qué está mal?","Guardar informe"],["pt-BR","light","normal",1280,800,"O que está errado?","Guardar relato"]]){
      ({context,page}=await open({viewport:{width,height}}));await ready(page);await page.evaluate(([language,theme,textSize])=>{prefs.language=language;prefs.theme=theme;prefs.textSize=textSize;applyPrefs();},[language,theme,textSize]);await mark(page);const own=dialog(page);
      assert.equal(await own.locator("h2").textContent(),title);await own.locator("summary").click();await shot(page,"formulario-"+width);
      const cut=await own.evaluate(node=>[...node.querySelectorAll("button,summary,textarea,p,dd")].filter(item=>item.getClientRects().length).filter(item=>{const rect=item.getBoundingClientRect(),limit=node.getBoundingClientRect();return rect.left<limit.left-1||rect.right>limit.right+1||item.scrollWidth>item.clientWidth+1||item.matches("button,summary")&&rect.height<43.5;}).map(item=>item.textContent));assert.deepEqual(cut,[],width+" "+language);
      await own.locator("[data-kind=outro]").click();await own.getByRole("button",{name:save}).click();await page.waitForFunction(()=>JSON.parse(localStorage.lcContentReports||"[]").length===1);assert.equal((await saved(page))[0].estado,"guardado");await context.close();
    }
    assert.equal(sent.length,before);

    // 7. Aparelho sem espaço: avisa e não fecha
    ({context,page}=await open());await ready(page);await mark(page);await page.evaluate(()=>{const real=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name==="lcContentReports")throw new DOMException("cheio","QuotaExceededError");return real.call(this,name,value);};});
    await dialog(page).locator("[data-kind=outro]").click();await dialog(page).getByRole("button",{name:"Guardar relato"}).click();await dialog(page).getByText("Não deu para guardar: o aparelho está sem espaço.").waitFor();await context.close();

    // A versão que vai no relato é a do app
    const version=(await fs.readFile(path.join(__dirname,"../app/sw.js"),"utf8")).match(/VERSION="lance-certo-([\d.]+)"/)[1];assert.equal((await fs.readFile(path.join(__dirname,"../app/core/content-report.js"),"utf8")).match(/CR_VERSION="([\d.]+)"/)[1],version);
    assert.deepEqual(errors,[]);console.log("Relatos do xadrez: envio, sem internet, limite do dia, Meus relatos, painel com banco local, três idiomas e sem espaço.");
  }finally{await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
