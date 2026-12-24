// SPDX-License-Identifier: AGPL-3.0-only
// Administration inside the app: who sees it, how many taps each task takes, the code asked only when the
// server requires it, lost access, offline, long lists, three languages and four sizes. Fictional data.
const assert=require("node:assert/strict");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp,PEOPLE,id}=require("./admin-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  let taps=0;
  const app=async(server,options)=>{const work=await signedApp(browser,openWorkspace,base,server,options);
    work.tap=async target=>{taps++;await (typeof target==="string"?work.panel.locator(target):target).click();};
    work.named=(name,exact=true)=>work.panel.getByRole("button",{name,exact});
    work.ready=()=>work.page.waitForFunction(()=>{const rows=[...document.querySelectorAll("#mobileAdmin .adm-rowtext span")];return rows.length&&!rows.some(row=>/Conferindo|Checking|Comprobando/.test(row.textContent));});
    work.enter=async()=>{await work.page.locator("#moreAdmin").click();const code=work.panel.locator("input[autocomplete=one-time-code]");await code.fill("123456");await work.ready();};
    work.line=area=>work.panel.locator('[data-area="'+area+'"] .adm-rowtext span').textContent();
    work.status=text=>work.panel.locator(".adm-status").getByText(text).waitFor();
    return work;};
  try {
    // ---- Owner, server as it is today (no names, no single count)
    let server=adminServer({role:"owner"}),work=await app(server);
    let {page,panel,errors,tap,named}=work;
    const badge=page.locator("#appNav [data-admin-count]"),answer=(value,index=0)=>panel.locator('[data-answer="'+value+'"]').nth(index);
    await page.locator("#moreAdmin").waitFor();assert(await badge.isHidden());
    await page.locator("#moreAdmin").click();
    const code=panel.locator("input[autocomplete=one-time-code]");
    await code.fill("000000"); // the sixth digit already confirms
    await panel.getByText("Código errado ou vencido. Tente com o código que aparece agora.").waitFor();assert.equal(await code.inputValue(),"");
    await page.evaluate(()=>navigator.clipboard?.writeText("").catch(()=>{}));
    await code.evaluate(node=>{const data=new DataTransfer();data.setData("text","123 456");node.value="123 456";node.dispatchEvent(new InputEvent("input",{bubbles:true,data:"123 456"}));}); // pasted, with a space
    await work.ready();
    assert.equal(await panel.locator("h2").first().textContent(),"5 coisas esperam por você");
    assert.deepEqual(await panel.locator(".adm-rowtext strong").allTextContents(),["Denúncias","Sugestões","Relatos de conteúdo","Falhas do app","Equipe","Servidor","Testes do app","Histórico"]);
    assert.equal(await badge.textContent(),"4");assert.equal(await panel.locator("select,img").count(),0);
    assert.equal(server.codes,1);

    // Report: Denúncias → É problema → reason, without a new code
    taps=0;await tap("[data-area=reports]");assert.equal(await page.locator("#ttl").textContent(),"Denúncias");
    await panel.locator(".adm-card").first().waitFor();
    assert.match(await panel.locator(".adm-card").first().textContent(),/Conta sem nome disponível/);assert.equal(await panel.locator(".adm-card").first().locator(".adm-details p").first().isVisible(),false);
    await tap(answer("substantiated"));assert(await panel.getByText("Isto só registra a decisão. Ninguém é avisado, suspenso nem perde pontos.").isVisible());
    await tap(named("Trapaça clara"));await work.status("Decisão registrada.");
    assert.equal(taps,3);assert.equal(server.codes,1);
    assert.deepEqual(server.writes.at(-1),["review_report",{target_case:id("c",1),expected_revision:0,resolution:"substantiated",explanation:"Trapaça clara"}]);
    assert.equal(await panel.locator(".adm-card").count(),1);assert(await panel.locator(".adm-card h2").first().evaluate(node=>node===document.activeElement));
    await named("Reabrir").click();await work.status("Denúncia reaberta.");assert.equal(await panel.locator(".adm-card").count(),2);
    // "Outro" needs words; free text completes a ready reason
    await answer("dismissed").click();await named("Outro").click();await panel.getByText("Escreva o motivo no campo acima.").waitFor();
    await panel.locator("textarea").fill("Vi a partida inteira.");await named("Falta de prova").click();await work.status("Decisão registrada.");
    assert.equal(server.writes.at(-1)[1].explanation,"Falta de prova. Vi a partida inteira.");
    // Old code in the middle: asked once over the same card, repeated once, text kept
    server.codeAt=Date.now()-301000;const writes=server.writes.length;
    await answer("dismissed").click();await panel.locator("textarea").fill("Texto que não pode sumir.");await named("Conversa normal").click();
    const dialog=page.locator("dialog.adm-dialog");await dialog.waitFor();assert.equal(server.writes.length,writes);
    await page.evaluate(()=>lanceNativeBack());assert.equal(await dialog.count(),0);assert.equal(await panel.locator("textarea").inputValue(),"Texto que não pode sumir.");
    await named("Conversa normal").click();await dialog.locator("input").fill("123456");await work.status("Decisão registrada.");
    assert.equal(server.writes.length,writes+1);assert.equal(server.writes.at(-1)[1].explanation,"Conversa normal. Texto que não pode sumir.");
    await panel.getByText("Nenhuma denúncia esperando.").waitFor();
    // Finished ones in the other tab, with earlier decisions and reopening
    await panel.locator("[data-tab=done]").click();assert.equal(await panel.locator(".adm-card").count(),3);
    const many=panel.locator('.adm-card[data-id="'+id("c",1)+'"]');await many.getByText("Ver detalhes").click();await many.locator("li").nth(2).waitFor();
    await many.getByRole("button",{name:"Reabrir"}).click();await work.status("Denúncia reaberta.");
    // Android's own Back goes one step at a time
    await page.evaluate(()=>lanceNativeBack());assert.equal(await page.locator("#ttl").textContent(),"Administração");await work.ready();
    assert.equal(await work.line("reports"),"1 esperando resposta");

    // Suggestion: Sugestões → Aceitar → Enviar; the server's two steps happen alone
    taps=0;await tap("[data-area=contributions]");await panel.locator(".adm-card").first().waitFor();
    await tap(answer("accepted"));assert.equal(await panel.locator("textarea").inputValue(),"Boa ideia! Vamos fazer. Obrigado por ajudar.");
    await tap(named("Enviar resposta"));await work.status("Resposta enviada.");assert.equal(taps,3);
    assert.deepEqual(server.writes.slice(-2).map(([,body])=>body.next_state),["reviewing","accepted"]);
    await answer("duplicate").click();await panel.locator("textarea").fill("Já está em Configurações.");await named("Enviar resposta").click();await work.status("Resposta enviada.");
    assert.equal(server.writes.at(-1)[1].reply,"Já está em Configurações.");await panel.getByText("Nenhuma sugestão esperando.").waitFor();
    await panel.locator("[data-tab=done]").click();await panel.locator(".adm-card").nth(2).waitFor();await named("Marcar como feita").first().click();await named("Enviar resposta").click();await work.status("Resposta enviada.");
    await panel.locator(".adm-back").click();await work.ready();

    // Team: today by account code; removing always asks for a new code
    taps=0;await tap("[data-area=staff]");await panel.locator(".adm-card").nth(1).waitFor();const before=server.codes;
    await tap(named(/^Remover/,false).first());await dialog.waitFor();assert.match(await dialog.textContent(),/vai sair da equipe/);assert.equal(server.staff.length,2);
    await dialog.locator("input").fill("123456");await work.status(/saiu da equipe/);assert.equal(taps,2);assert.equal(server.codes,before+1);assert.equal(server.staff.length,1);
    await named("Adicionar pessoa").click();await panel.locator("form input").fill("errado");await panel.getByText("Esse código não está completo.").waitFor();
    await panel.locator("form input").fill(PEOPLE.duda);await panel.locator(".adm-list .adm-row").click();await panel.locator("[data-role^=moderator]").first().click();
    await panel.getByText("Esta pessoa vai poder ler e decidir denúncias.").waitFor();await named("Confirmar").click();await work.status(/já pode entrar/);
    assert.deepEqual(server.writes.at(-1)[1],{target:PEOPLE.duda,new_role:"moderator",grants:["reports.review"]});assert.equal(server.codes,before+1);
    await named(/^Mudar/,false).last().click();await panel.locator("[data-role^=administrator]").click();await named("Confirmar").click();await dialog.locator("input").fill("123456");await work.status(/mudou/);
    assert.equal(server.staff.at(-1).member_role,"administrator");assert.equal(server.codes,before+2);
    await panel.locator(".adm-back").click();await work.ready();

    // Server: one screen, four bars; details collapsed; alerts can be read
    await panel.locator("[data-area=capacity]").click();await panel.locator(".adm-light").waitFor();
    assert.equal(await panel.locator(".adm-bars progress").count(),4);assert.equal(await panel.locator(".adm-light").getAttribute("data-colour"),"red");
    assert(await panel.evaluate(node=>node.scrollHeight)<900);
    await named("Ver detalhes").click();assert.equal(await page.locator("#ttl").textContent(),"Detalhes do servidor");
    await panel.getByRole("button",{name:"Marcar como lido",exact:true}).first().click();await panel.locator(".capacity-alert-count .capacity-value").filter({hasText:/^1$/}).waitFor();
    assert.equal(await panel.locator(".capacity-settings").count(),0);
    await page.evaluate(()=>lanceNativeBack());assert.equal(await page.locator("#ttl").textContent(),"Servidor");
    server.capacity=null;await page.evaluate(()=>lanceNativeBack());await work.ready();assert.equal(await work.line("capacity"),"Medição ainda não ligada");
    await panel.locator("[data-area=capacity]").click();await panel.getByText("A medição do servidor ainda não foi ligada").waitFor();assert.equal(await panel.locator("[role=alert]:not(:empty)").count(),0);
    await panel.locator(".adm-back").click();await work.ready();

    // History in sentences, codes only in the details
    await panel.locator("[data-area=audit]").click();await panel.locator(".adm-history li").first().waitFor();
    const story=await panel.locator(".adm-history li>p").allTextContents();
    assert(story.some(text=>/^Você colocou uma pessoa na equipe, /.test(text)),story.join("|"));assert(story.some(text=>/^Você arquivou uma denúncia, hoje às /.test(text)));assert.doesNotMatch(story.join(),/0000-/);
    // One area out: only its line says so, with its own button
    await panel.locator(".adm-back").click();await work.ready();server.down.add("staff");
    await page.evaluate(()=>{adminView.panel.go("audit");});await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+120000;});await panel.locator(".adm-back").click();await work.ready();
    assert.match(await work.line("staff"),/Não carregou\. Sem internet/);assert.equal(await panel.locator(".adm-retry").count(),1);assert.match(await work.line("reports"),/1 esperando/);
    server.down.clear();await panel.locator(".adm-retry").click();await work.ready();assert.equal(await panel.locator(".adm-retry").count(),0);
    // Leaving and coming back does not ask again; another account leaves nothing behind
    await panel.locator(".adm-back").click();await page.locator("#moreAdmin").click();await work.ready();
    await page.evaluate(()=>selectTab("more"));assert.equal(await panel.textContent(),"");assert.equal(await page.locator("#moreAdmin [data-admin-count]").textContent(),"1");
    server.member=false;await page.locator("#moreProfile").click();await page.evaluate(()=>{onlineRoom.session=null;selectTab("more");});
    assert(await page.locator("#moreAdmin").isHidden());assert(await badge.isHidden());
    assert.deepEqual(errors,[]);await work.context.close();
    console.log("Dono: contagem ao entrar, denúncia e sugestão em 3 toques, código vencido no meio, equipe, servidor e histórico.");

    // ---- With the proposed migration: names, search and one count
    server=adminServer({role:"owner",features:true});work=await app(server);({page,panel,errors,tap,named}=work);await work.enter();
    assert.equal(server.calls.includes("reports"),false);
    await panel.locator("[data-area=reports]").click();await panel.getByText(/^Contra bia/).waitFor();
    await panel.locator("[data-tab=done]").click();await panel.getByText(/Por bia/).waitFor();await panel.locator(".adm-back").click();
    taps=0;await tap("[data-area=staff]");await panel.getByRole("heading",{name:"ana"}).waitFor();await tap(named("Adicionar pessoa"));await panel.locator("form input").fill("dud");
    await tap(panel.locator(".adm-list .adm-row"));await tap("[data-role^=moderator] >> nth=1");await panel.getByText("duda vai poder ler e responder sugestões e relatos de conteúdo.").waitFor();await tap(named("Confirmar"));await work.status("Pronto. duda já pode entrar na Administração.");assert.equal(taps,5);
    await named("Adicionar pessoa").click();await panel.locator("form input").fill("zzz");await panel.getByText("Ninguém com esse nome.").waitFor();
    // The code of the account keeps working in the same field, and shows whose it is before anything is chosen.
    await panel.locator("form input").fill(PEOPLE.duda.slice(0,20));await panel.getByText("Esse código não está completo.").waitFor();
    await panel.locator("form input").fill(PEOPLE.duda);await panel.locator(".adm-list .adm-row strong").getByText("duda",{exact:true}).waitFor();
    assert.deepEqual(errors,[]);await work.context.close();

    // ---- Moderator, suggestions only, administrator and an ordinary account
    for (const [role,permissions,areas] of [["moderator",["reports.review"],["reports"]],["moderator",["community.review"],["contributions","content","faults"]],["administrator",undefined,["reports","contributions","content","faults","tests","audit"]]]) {
      server=adminServer({role,permissions});work=await app(server);await work.enter();
      assert.deepEqual(await work.panel.locator(".adm-row").evaluateAll(rows=>rows.map(row=>row.dataset.area)),areas);
      assert(!server.calls.some(name=>name.startsWith("capacity")||name==="staff"));await work.context.close();
    }
    server=adminServer({member:false});work=await app(server);await work.page.waitForTimeout(300);assert(await work.page.locator("#moreAdmin").isHidden());
    assert(await work.page.locator("#appNav [data-admin-count]").isHidden());assert.equal(await work.page.evaluate(()=>typeof createAdminPanel),"undefined");assert.deepEqual(server.calls,["entry"]);await work.context.close();

    // ---- Lost access, expired session, offline, own suggestion, changed by someone else, unknown account
    server=adminServer({role:"moderator"});work=await app(server);({page,panel,errors,named}=work);await work.enter();
    server.own=id("d",1);await panel.locator("[data-area=contributions]").click();await panel.locator('[data-id="'+id("d",1)+'"] [data-answer=declined]').click();await named("Enviar resposta").click();
    await panel.getByText("Esta sugestão é sua. Outra pessoa da equipe precisa responder.").waitFor();assert.match(await panel.locator("textarea").inputValue(),/Obrigado pela ideia/);
    server.suggestions[1].revision++;await panel.locator('[data-id="'+id("d",2)+'"] [data-answer=accepted]').click();await named("Enviar resposta").last().click();await work.status(/Outra pessoa mexeu/);
    await panel.locator(".adm-back").click();await work.ready();await panel.locator("[data-area=reports]").click();await panel.locator(".adm-card").first().waitFor();
    server.down.add("*");await panel.locator("[data-answer=dismissed]").first().click();await named("Falta de prova").click();await panel.getByText("Sem internet. Tente de novo quando a conexão voltar.").waitFor();server.down.clear();
    server.permissions=["community.review"];await named("Falta de prova").click();await page.locator("dialog.adm-dialog input").fill("123456");await work.status("Sua conta não tem mais acesso a esta área.");
    assert.deepEqual(await panel.locator(".adm-row").evaluateAll(rows=>rows.map(row=>row.dataset.area)),["contributions","content","faults"]);
    server.denied=true;await panel.locator("[data-area=contributions]").click();await panel.locator(".adm-back").click();await work.page.evaluate(()=>adminView.panel.go("contributions"));
    await work.page.waitForTimeout(200);await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+120000;});await page.evaluate(()=>adminView.panel.go("contributions"));await page.locator("dialog.adm-dialog input").fill("123456");
    await panel.getByText("Sua conta não tem acesso à administração.").waitFor();assert.equal(await panel.locator(".adm-card,.adm-row").count(),0);
    assert.deepEqual(errors,[]);await work.context.close();
    server=adminServer();work=await app(server);await work.enter();server.expired=true;await work.page.evaluate(()=>{onlineRoom.session.refreshToken=null;adminView.panel.go("audit");});
    await work.panel.getByText("Sua sessão terminou. Entre de novo na sua conta.").waitFor();assert.equal(await work.panel.locator(".adm-row").count(),0);await work.context.close();

    // ---- Nothing waiting and 200 waiting
    server=adminServer({many:0});server.capacity.resources.forEach(item=>{item.level=0;item.percent=10;item.used=1;item.availability="fresh";});server.capacity.unread=0;work=await app(server);await work.enter();
    assert.equal(await work.panel.locator("h2").first().textContent(),"Tudo em dia");assert.equal(await work.line("staff"),"Só você, por enquanto");
    await work.panel.locator("[data-area=reports]").click();await work.panel.getByText("Nenhuma denúncia esperando.").waitFor();await work.panel.locator(".adm-back").click();await work.panel.locator("[data-area=audit]").click();await work.panel.getByText("Nada registrado ainda.").waitFor();await work.context.close();
    server=adminServer({many:200});work=await app(server);await work.enter();assert.match(await work.line("reports"),/^200\+? esperando resposta$/);
    await work.panel.locator("[data-area=reports]").click();await work.panel.locator(".adm-card").first().waitFor();const shown=await work.panel.locator(".adm-card").count();assert(shown>=50&&shown<=200);
    while(await work.named("Mostrar mais").count()){const count=await work.panel.locator(".adm-card").count();await work.named("Mostrar mais").click();await work.page.waitForFunction(count=>document.querySelectorAll("#mobileAdmin .adm-card").length>count||![...document.querySelectorAll("#mobileAdmin button")].some(item=>item.textContent==="Mostrar mais"),count);}
    assert.equal(await work.panel.locator(".adm-card").count(),200);await work.context.close();
    console.log("Papéis, acesso perdido, sessão vencida, sem internet, lista vazia e lista com 200 denúncias.");

    // ---- Sizes, themes, large text and languages: nothing cut, every button easy to touch
    for (const [width,height,theme,language,scale] of [[320,640,"light","pt-BR","extra"],[390,844,"dark","en"],[844,390,"light","es"],[800,1200,"dark","pt-BR"],[1280,850,"light","en"]]) {
      server=adminServer({role:"owner"});work=await app(server,{width,height,theme,language,scale});({page,panel}=work);await work.enter();
      const check=async name=>{const cut=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll("#mobileAdmin :is(button,summary,input:not([type=checkbox]),textarea)")].filter(node=>node.getClientRects().length).filter(node=>{const box=node.getBoundingClientRect();return box.height<43.5||box.right>innerWidth+1||box.left<-1||node.matches("button")&&node.scrollWidth-node.clientWidth>2;}).map(node=>node.textContent||node.type)]);assert.deepEqual(cut,[0],[width,language,name].join(" "));
        if(process.env.LANCE_AXE_SOURCE){if(!await page.evaluate(()=>typeof axe!=="undefined"))await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});assert.deepEqual(await page.evaluate(async()=>(await axe.run("#mobileAdmin",{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target.join(" "),item.nodes[0].failureSummary])),[],[width,theme,language,name].join(" "));}
        if(language!=="pt-BR")assert.doesNotMatch(await panel.textContent(),/ção|ões|Você|Denúncia|Sugest[ãõ]|Equipe\b|Esperando\b|undefined/,language+" "+name);};
      await check("home");
      for (const area of ["reports","contributions","staff","capacity","audit"]) {
        await panel.locator('[data-area="'+area+'"]').click();await panel.locator(".adm-card,.adm-history").first().waitFor();if(area!=="reports"&&area!=="contributions"||language==="pt-BR")await check(area);
        if(area==="staff"){await panel.locator(".adm-primary").first().click();await check("add");await panel.locator(".adm-back").click();}
        await panel.locator(".adm-back").click();await work.ready();
      }
      assert.deepEqual(work.errors,[]);await work.context.close();
    }
    console.log("Cinco tamanhos, claro e escuro, letra maior e três idiomas sem corte.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
