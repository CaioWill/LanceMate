// SPDX-License-Identifier: AGPL-3.0-only
// The web panel: sign-in, authenticator setup, ownership recovery and the same screens as the app. Fictional data.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {adminServer,FACTOR,CHALLENGE,PEOPLE,USER}=require("./admin-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const panelOrigin="https://admin.lance.test",project="https://synthetic.supabase.co",publishableKey="sb_publishable_test_only_000000000000";
const part=value=>Buffer.from(JSON.stringify(value)).toString("base64url"),tokenOf=aal=>part({alg:"none"})+"."+part({sub:USER,aal})+".signature";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:840},serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));page.on("console",item=>{if(item.type()==="error"&&/Content Security/.test(item.text()))errors.push(item.text());});
    let server=adminServer({role:"owner",features:true}),enroll=false,signouts=0,wrongPassword=true;
    server.community=[["7",true,false,0,0],["8",true,true,9,2],["9",true,true,3,1]].map(([number,shared,shown,ups,downs])=>({...server.suggestions[0],id:"d0000000-0000-4000-8000-00000000000"+number,title:"Sugestão "+number,shared,shown,ups,downs}));
    const requested=new Set(),shared=["capacity-admin.js","player-find.js","admin-panel.js","admin-panel.css","code-squares.js","code-squares.css"];
    await page.route(panelOrigin+"/**",async route=>{
      const name=new URL(route.request().url()).pathname.slice(1);requested.add(name);
      if(name===".env.panel.json")return route.fulfill({json:{url:project,publishableKey}});
      assert(["index.html","panel.js","panel.css",...shared].includes(name),name);
      return route.fulfill({contentType:{html:"text/html",js:"text/javascript",css:"text/css"}[name.split(".").at(-1)],body:await fs.readFile(path.join(__dirname,shared.includes(name)?"../app/core":"../online/admin",name))});
    });
    await page.route(project+"/**",route=>{
      const request=route.request(),url=new URL(request.url()),body=request.postDataJSON(),auth=request.headers().authorization;
      const headers={"access-control-allow-origin":panelOrigin,"access-control-allow-headers":"apikey, authorization, content-type","access-control-allow-methods":"GET, POST, OPTIONS"};
      const send=(json,status=200)=>route.fulfill(json===undefined?{headers,status}:{headers,status,json});
      if(request.method()==="OPTIONS")return send(undefined,204);
      assert.equal(request.headers().apikey,publishableKey);
      if(url.pathname==="/auth/v1/token"){
        assert.deepEqual(body,{email:"owner@example.org",password:"synthetic-test-password"});assert.equal(auth,undefined);
        if(wrongPassword){wrongPassword=false;return send({error_code:"invalid_credentials",msg:"detalhe interno de teste"},400);}
        server.level=0;return send({access_token:tokenOf("aal1"),refresh_token:"unused-refresh"});
      }
      assert.match(auth,/^Bearer /);
      if(url.pathname==="/auth/v1/user")return send({factors:enroll?[]:[{id:FACTOR,status:"verified",factor_type:"totp"}]});
      if(url.pathname==="/auth/v1/factors")return send({id:FACTOR,totp:{secret:"AAAAAAAAAAAAAAAA"}});
      if(url.pathname==="/auth/v1/logout"){assert.equal(url.searchParams.get("scope"),"local");signouts++;return send(undefined,204);}
      const answer=server.respond(url.pathname.split("/").at(-1).replace("lance_admin_",""),body??{});
      if(answer.json?.access_token)answer.json.access_token=tokenOf("aal2");
      return send(answer.json,answer.status);
    });
    const button=name=>page.getByRole("button",{name,exact:true}),panel=page.locator("#admin-panel"),dialog=page.locator("dialog.adm-dialog"),status=text=>panel.locator(".adm-status").getByText(text).waitFor();
    const login=async()=>{await page.getByLabel("E-mail").fill("owner@example.org");await page.getByLabel("Senha").fill("synthetic-test-password");await button("Entrar").click();};
    const code=page.locator("#verify [name=code]"),ready=()=>page.waitForFunction(()=>{const rows=[...document.querySelectorAll(".adm-rowtext span")];return rows.length&&!rows.some(row=>/Conferindo|Checking|Comprobando/.test(row.textContent));});
    const heading=text=>page.waitForFunction(text=>document.querySelector("#panel-title").textContent===text,text);

    await page.goto(panelOrigin+"/index.html");
    await login();await page.locator("#status").getByText("E-mail ou senha não conferem.").waitFor();
    assert.equal(await page.getByText("detalhe interno de teste").count(),0);assert(await page.locator("#verify").isHidden());
    await login();await code.fill("000000");await page.locator("#verify").getByText(/Código errado ou vencido/).waitFor();assert(!server.calls.includes("access"));
    await code.fill("123456");await ready(); // the sixth digit confirms and everything loads by itself
    assert.equal(await panel.locator("h2").first().textContent(),"5 coisas esperam por você");
    assert.deepEqual(await panel.locator(".adm-rowtext strong").allTextContents(),["Denúncias","Sugestões","Relatos de conteúdo","Falhas do app","Equipe","Servidor","Apoio","Histórico"]);
    // Same actions as in the app, and the browser's Back button
    await panel.locator("[data-area=reports]").click();await heading("Denúncias");await panel.locator("[data-answer=dismissed]").first().click();await button("Falta de prova").click();await status("Decisão registrada.");
    assert.equal(server.writes.at(-1)[1].explanation,"Falta de prova");assert.equal(server.codes,1);
    await page.goBack();await heading("Administração");await page.goForward();await heading("Denúncias");await page.locator(".adm-back").click();await ready();
    await panel.locator("[data-area=contributions]").click();await panel.locator("[data-answer=accepted]").first().click();await button("Enviar resposta").click();await status("Resposta enviada.");
    // The Community: what waits for the team comes first, then the best total; showing and removing are one touch
    await panel.locator("button[data-tab=community]").click();
    await panel.getByText("Na Comunidade · 9 a favor · 2 contra").waitFor();assert.equal(await panel.locator("button[data-tab=community]").textContent(),"Mais votadas");
    assert.deepEqual(await panel.locator(".adm-cards>.adm-card").evaluateAll(list=>list.map(card=>card.dataset.id)),server.community.map(row=>row.id));
    await button("Mostrar na Comunidade").click();await status("Agora ela aparece na Comunidade.");assert.deepEqual(server.writes.at(-1),["show_contribution",{target:server.community[0].id,show:true}]);
    const shown=panel.locator(`.adm-card[data-id="${server.community[1].id}"]`);await shown.getByRole("button",{name:"Tirar da Comunidade"}).click();await status("Ela saiu da Comunidade.");assert.deepEqual(server.writes.at(-1),["show_contribution",{target:server.community[1].id,show:false}]);
    await page.locator(".adm-back").click();await ready();
    await panel.locator("[data-area=staff]").click();await button("Adicionar pessoa").click();await panel.locator("form input").fill("cau");await panel.locator(".adm-list .adm-row").click();
    await panel.getByText("Personalizar").click();await panel.locator("input[value='reports.review']").check();await panel.locator("input[value='audit.read']").check();await button("Usar esta escolha").click();
    await panel.getByText("caua vai poder ler e decidir denúncias e ver o histórico da equipe.").waitFor();await button("Confirmar").click();await dialog.locator("input").fill("123456");await status("Pronto. caua já pode entrar na Administração.");
    assert.deepEqual(server.writes.at(-1)[1],{target:PEOPLE.caua,new_role:"administrator",grants:["reports.review","audit.read"]});
    await page.goBack();await heading("Adicionar pessoa");await page.evaluate(()=>history.go(-2));await heading("Administração");await ready();
    // Limits stay here, in the details, with a reason
    await panel.locator("[data-area=capacity]").click();await button("Ver detalhes").click();await heading("Detalhes do servidor");
    await panel.locator(".capacity-settings>summary").click();const form=panel.locator(".capacity-settings form").first();
    await form.locator("[name=budget]").fill("420000000");await form.locator("[name=reason]").fill("Planejamento fictício");server.capacity.settings.revision++;await form.locator("button").click();
    await page.waitForFunction(()=>!document.querySelector(".capacity-settings[open]"));assert.equal(server.writes.at(-1)[0],"capacity_config");assert.equal(server.writes.at(-1)[1].new_budget,420000000);
    // Content reports: most repeated first, copy, resolve, undo, stop one person and allow again
    await page.locator(".adm-back").click();await page.locator(".adm-back").click();await ready();
    assert.equal(await panel.locator("[data-area=content] .adm-rowtext span").textContent(),"Ainda não ligado");assert.equal(await panel.locator(".adm-retry").count(),0);
    const report=(number,sender,more={})=>({id:"f0000000-0000-4000-8000-"+String(number).padStart(12,"0"),sender,state:"new",course:"ingles",unit:"c1",item:"c1.A1",part:"frase",category:"portugues",excerpt:"Eu sou estudante.",expected:"I am a student.",note:"",answer:null,app_version:"1.2.0",language:"pt-BR",received_at:new Date().toISOString(),team:false,...more});
    server.content=[report(1,"x",{item:"c1.A2",excerpt:"Ela é médica.",note:"<img src=x onerror=alert(1)> palavra\nfeia"}),report(2,"y",{category:"resposta",answer:"I'm a student"}),report(3,"z",{team:true}),report(4,"y",{course:"xadrez",unit:"",item:"puzzle:00a1",part:"solution",category:"solucao",excerpt:"",expected:""})];
    await page.evaluate(()=>{window.copied=[];Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied.push(text);}}});});
    await panel.locator("[data-area=audit]").click();await page.locator(".adm-back").click();await ready();assert.equal(await panel.locator("[data-area=content] .adm-count").textContent(),"4");
    await panel.locator("[data-area=content]").click();await heading("Relatos de conteúdo");const cards=panel.locator(".adm-cards>.adm-card[data-item]"),items=()=>cards.evaluateAll(list=>list.map(card=>card.dataset.item));
    await cards.first().waitFor();assert.deepEqual(await items(),["c1.A1","c1.A2","puzzle:00a1"]);const text=await cards.first().innerText();for(const piece of [/2 relatos · 2 pessoas diferentes/,/O app esperava: I am a student\./,/Resposta da pessoa: I'm a student/,/da equipe/])assert.match(text,piece);
    assert.equal(await panel.locator("img").count(),0,"text stays text");assert.match(await cards.nth(1).innerText(),/<img src=x/);
    if(process.env.LANCE_ADMIN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_ADMIN_REVIEW_DIR+"/relatos-390.png",fullPage:true});
    await button("Copiar estes relatos").click();await status("Relatos copiados.");const copied=await page.evaluate(()=>window.copied[0]);assert.match(copied,/^1\. Inglês · c1\.A1 · frase \(2\)\n {3}Eu sou estudante\.\n {3}O app esperava: I am a student\./);assert.match(copied,/3\. Xadrez · puzzle:00a1/);
    await panel.locator("[data-course=xadrez]").click();await page.waitForFunction(()=>document.querySelectorAll(".adm-card[data-item]").length===1);assert.deepEqual(await items(),["puzzle:00a1"]);await panel.locator("[data-course=all]").click();await cards.nth(2).waitFor();
    await cards.first().locator("[data-answer=resolved]").click();await status("Marcado como resolvido.");assert.deepEqual(server.content.map(row=>row.state),["new","resolved","resolved","new"]);assert.deepEqual(await items(),["c1.A2","puzzle:00a1"]);
    await button("Desfazer").click();await status("Relato reaberto.");assert(server.content.every(row=>row.state==="new"));
    await cards.nth(1).locator("[data-answer=declined]").click();await status("Marcado como não procede.");await panel.locator("[data-tab=declined]").click();await button("Reabrir").first().click();await status("Relato reaberto.");await panel.locator("[data-tab=new]").click();await cards.nth(2).waitFor();
    const suspect=panel.locator('.adm-card[data-item="puzzle:00a1"]');await suspect.locator("summary").click();await suspect.getByText("A mesma pessoa mandou 2 no total").waitFor();await suspect.getByRole("button",{name:"Impedir esta pessoa de mandar relatos"}).click();
    await suspect.getByText("Só os relatos param. Estudar, jogar e a conta continuam iguais.").waitFor();await suspect.getByRole("button",{name:"Confirmar impedimento"}).click();await suspect.getByText("Escreva o motivo no campo acima.").waitFor();assert.equal(server.blocks.length,0);
    server.codeAt=Date.now()-301000;await suspect.locator("textarea").fill("Mandou ofensas");await suspect.getByRole("button",{name:"30 dias"}).click();await suspect.getByRole("button",{name:"Confirmar impedimento"}).click();
    await dialog.locator("input").fill("123456");await status("Pessoa impedida de mandar relatos.");assert.deepEqual(server.writes.at(-1),["block_reporter",{target:"f0000000-0000-4000-8000-000000000004",reason:"Mandou ofensas",days:30}]);
    await panel.getByRole("heading",{name:"Pessoas impedidas"}).waitFor();assert.match(await suspect.innerText(),/Impedida até/);await button("Permitir de novo").click();await status("A pessoa pode mandar relatos de novo.");assert.equal(server.blocks.length,0);
    await page.locator(".adm-back").click();await ready();await panel.locator("[data-area=audit]").click();await panel.getByText(/Você impediu alguém de mandar relatos/).waitFor();await page.locator(".adm-back").click();await ready();
    // More than one page: what was decided on the screen never hides what comes next
    const kept=server.content,many=(from,to)=>Array.from({length:to-from+1},(_,index)=>report(100+from+index,"m",{item:"m."+(from+index)}));
    server.content=many(1,30);await panel.locator("[data-area=content]").click();await cards.nth(24).waitFor();for(let left=24;left>21;left--){await cards.first().locator("[data-answer=resolved]").click();await page.waitForFunction(n=>document.querySelectorAll(".adm-card[data-item]").length===n,left);}
    await button("Mostrar mais").click();await page.waitForFunction(()=>document.querySelectorAll(".adm-card[data-item]").length===25);await button("Mostrar mais").click();await page.waitForFunction(()=>document.querySelectorAll(".adm-card[data-item]").length>25);assert.equal(new Set(await items()).size,27);assert.equal(await button("Mostrar mais").count(),0);
    server.content=many(1,26);await panel.locator("[data-tab=new]").click();await cards.nth(24).waitFor();await page.waitForFunction(()=>document.querySelectorAll(".adm-card[data-item]").length===25);
    for(let left=24;left>0;left--){await cards.first().locator("[data-answer=resolved]").click();await page.waitForFunction(n=>document.querySelectorAll(".adm-card[data-item]").length===n,left);}
    const last=(await items())[0];await cards.first().locator("[data-answer=resolved]").click();await page.waitForFunction(old=>{const card=document.querySelector(".adm-card[data-item]");return card&&card.dataset.item!==old;},last);assert.equal((await items()).length,1);
    server.content=kept;await page.locator(".adm-back").click();await ready();
    await panel.locator("[data-area=capacity]").click();await button("Ver detalhes").click();await heading("Detalhes do servidor");
    // Language and size, nothing cut
    await page.locator("#admin-language").selectOption("en");await heading("Server details");await page.locator(".adm-back").click();await heading("Server");await page.locator(".adm-back").click();await ready();
    assert.match(await panel.locator("h2").first().textContent(),/things are waiting for you/);
    if(process.env.LANCE_AXE_SOURCE)await page.evaluate(await fs.readFile(process.env.LANCE_AXE_SOURCE,"utf8"));
    for (const [width,height,theme,text,language] of [[320,640,"dark","extra","es"],[390,840,"light","normal","pt-BR"],[1280,850,"dark","large","pt-BR"]]) {
      await page.setViewportSize({width,height});await page.locator("#admin-theme").selectOption(theme);await page.locator("#admin-text").selectOption(text);await page.locator("#admin-language").selectOption(language);await ready();
      const cut=async()=>assert.deepEqual(await page.evaluate(()=>[Math.max(0,document.documentElement.scrollWidth-innerWidth),...[...document.querySelectorAll("button,select,summary")].filter(node=>node.getClientRects().length&&(node.getBoundingClientRect().height<43.5||node.getBoundingClientRect().right>innerWidth+1)).map(node=>node.textContent)]),[0],width+" "+language);
      if(process.env.LANCE_AXE_SOURCE)assert.deepEqual(await page.evaluate(async()=>(await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target.join(" ")])),[],width+" "+theme);
      await cut();if(process.env.LANCE_ADMIN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_ADMIN_REVIEW_DIR+"/web-"+width+"-"+theme+".png",fullPage:true});
      await panel.locator("[data-area=audit]").click();await panel.locator(".adm-history li").first().waitFor();await cut();await page.locator(".adm-back").click();await ready();
      await panel.locator("[data-area=content]").click();await cards.nth(2).waitFor();await panel.locator(".adm-report summary").first().click();await panel.locator(".adm-block>button").first().click();await cut();
      if(process.env.LANCE_AXE_SOURCE)assert.deepEqual(await page.evaluate(async()=>(await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target.join(" ")])),[],"content "+width+" "+theme);
      if(process.env.LANCE_ADMIN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_ADMIN_REVIEW_DIR+"/relatos-"+width+"-"+theme+".png",fullPage:true});await page.locator(".adm-back").click();await ready();
    }
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
    await button("Sair").click();await page.locator("#status").getByText("Você saiu.").waitFor();assert.equal(signouts,1);assert.equal(await panel.textContent(),"");

    // First authenticator, and access removed while the panel is open
    server=adminServer({role:"moderator",permissions:["reports.review"]});enroll=true;await login();await button("Gerar chave").click();await page.getByText("AAAAAAAAAAAAAAAA",{exact:true}).waitFor();await code.fill("123456");await ready();
    assert.deepEqual(await panel.locator(".adm-rowtext strong").allTextContents(),["Denúncias"]);assert.equal(await page.locator("#setup-key code").textContent(),"");
    server.denied=true;await panel.locator("[data-area=reports]").click();await panel.locator("[data-answer=dismissed]").first().click();await button("Falta de prova").click();await dialog.locator("input").fill("123456");
    await page.locator("#status").getByText("Sua conta não tem acesso à administração.").waitFor();assert.equal(signouts,2);assert.equal(await panel.textContent(),"");assert(await page.locator("#login").isVisible());
    // A bad word comes covered, and one touch shows it. The report always arrives, also when the check fails.
    const said="Ele disse zorbo, e depois zorbo de novo.";server=adminServer({role:"owner",features:true});server.rude=["zorbo,","zorbo"];server.reports[0].note=said;server.suggestions[0].title="Ideia zorbo";enroll=false;
    await login();await code.fill("123456");await ready();await panel.locator("[data-area=reports]").click();const covered=panel.locator(".adm-quote",{hasText:"•••"});await covered.waitFor();
    assert.equal(await covered.locator("span").textContent(),"Ele disse ••• e depois ••• de novo.");await covered.getByRole("button",{name:"Mostrar o texto"}).click();const open=panel.locator(".adm-quote",{hasText:said});await open.waitFor();await open.getByRole("button",{name:"Esconder o texto"}).click();await covered.waitFor();
    await panel.locator("summary",{hasText:"Nomes com palavrão"}).click();await panel.getByText("zorbo_antigo").waitFor();if(process.env.LANCE_SHOTS)await page.screenshot({path:process.env.LANCE_SHOTS+"/painel.png",fullPage:true});
    if(process.env.LANCE_AXE_SOURCE)assert.deepEqual(await page.evaluate(async()=>(await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target[0]])),[]);
    await page.locator(".adm-back").click();await ready();await panel.locator("[data-area=contributions]").click();await panel.locator("h2",{hasText:"Ideia •••"}).waitFor();server.down.add("rude");server.reports[0].note="Outro texto zorbo";
    await page.locator(".adm-back").click();await ready();await button("Sair").click();await login();await code.fill("123456");await ready();await panel.locator("[data-area=reports]").click();await panel.getByText("Outro texto zorbo").waitFor();await page.locator(".adm-back").click();await ready();await button("Sair").click();await page.locator("#status").getByText("Você saiu.").waitFor();
    // Ownership assignment waits for the operator
    server=adminServer({role:"owner"});enroll=false;await page.getByLabel(/Preparar esta conta/).check();await login();await code.fill("123456");await page.getByText("Autenticador confirmado",{exact:true}).waitFor();
    assert(!server.calls.includes("access"));await button("Abrir o painel").click();await ready();assert(server.calls.includes("access"));
    assert.deepEqual(errors,[]);
    const serve=await fs.readFile(path.join(__dirname,"../online/admin/serve.py"),"utf8");for(const name of requested)assert(serve.includes('"/'+name+'"'),name+" is not served");
    console.log("Painel web: entrada, autenticador, mesmas telas do app, voltar do navegador, limites, três idiomas e saída.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
