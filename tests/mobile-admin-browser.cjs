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
    const badge=page.locator("#appNav [data-t=more] [data-admin-count]"),answer=(value,index=0)=>panel.locator('[data-answer="'+value+'"]').nth(index);
    await page.locator("#moreAdmin").waitFor();assert(await badge.isHidden());
    await page.locator("#moreAdmin").click();
    const code=panel.locator("input[autocomplete=one-time-code]");
    await code.fill("000000"); // the sixth digit already confirms
    await panel.getByText("Código errado ou vencido. Tente com o código que aparece agora.").waitFor();assert.equal(await code.inputValue(),"");
    await page.evaluate(()=>navigator.clipboard?.writeText("").catch(()=>{}));
    await code.evaluate(node=>{const data=new DataTransfer();data.setData("text","123 456");node.value="123 456";node.dispatchEvent(new InputEvent("input",{bubbles:true,data:"123 456"}));}); // pasted, with a space
    await work.ready();
    assert.equal(await panel.locator("h2").first().textContent(),"5 coisas esperam por você");
    assert.deepEqual(await panel.locator(".adm-rowtext strong").allTextContents(),["Denúncias","Sugestões","Relatos de conteúdo","Falhas do app","Equipe","Servidor","Apoio","Testes do app","Histórico"]);
    assert.equal(await badge.textContent(),"5","o aviso do limite do servidor conta com o painel fechado");assert.equal(await panel.locator("select,img").count(),0);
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
    await page.locator("#adminBack").click();await work.ready();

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
    await page.locator("#adminBack").click();await work.ready();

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
    await page.locator("#adminBack").click();await work.ready();

    // History in sentences, codes only in the details
    await panel.locator("[data-area=audit]").click();await panel.locator(".adm-history li").first().waitFor();
    const story=await panel.locator(".adm-history li>p").allTextContents();
    assert(story.some(text=>/^Você colocou uma pessoa na equipe, /.test(text)),story.join("|"));assert(story.some(text=>/^Você arquivou uma denúncia, hoje às /.test(text)));assert.doesNotMatch(story.join(),/0000-/);
    // One area out: only its line says so, with its own button
    await page.locator("#adminBack").click();await work.ready();server.down.add("staff");
    await page.evaluate(()=>{adminView.panel.go("audit");});await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+120000;});await page.locator("#adminBack").click();await work.ready();
    assert.match(await work.line("staff"),/Não carregou\. Sem internet/);assert.equal(await panel.locator(".adm-retry").count(),1);assert.match(await work.line("reports"),/1 esperando/);
    server.down.clear();await panel.locator(".adm-retry").click();await work.ready();assert.equal(await panel.locator(".adm-retry").count(),0);
    // Leaving and coming back does not ask again; another account leaves nothing behind
    await page.locator("#adminBack").click();await page.locator("#moreAdmin").click();await work.ready();
    await page.evaluate(()=>selectTab("more"));assert.equal(await panel.textContent(),"");assert.equal(await page.locator("#moreAdmin [data-admin-count]").textContent(),"1");
    server.member=false;await page.locator("#moreProfile").click();await page.evaluate(()=>{onlineRoom.session=null;selectTab("more");});
    assert(await page.locator("#moreAdmin").isHidden());assert(await badge.isHidden());
    assert.deepEqual(errors,[]);await work.context.close();
    console.log("Dono: contagem ao entrar, denúncia e sugestão em 3 toques, código vencido no meio, equipe, servidor e histórico.");

    // ---- With the proposed migration: names, search and one count
    server=adminServer({role:"owner",features:true});work=await app(server);({page,panel,errors,tap,named}=work);await work.enter();
    assert.equal(server.calls.includes("reports"),false);
    await panel.locator("[data-area=reports]").click();await panel.getByText(/^Contra bia/).waitFor();
    await panel.locator("[data-tab=done]").click();await panel.getByText(/Por bia/).waitFor();await page.locator("#adminBack").click();
    taps=0;await tap("[data-area=staff]");await panel.getByRole("heading",{name:"ana"}).waitFor();await tap(named("Adicionar pessoa"));await panel.locator("form input").fill("dud");
    await tap(panel.locator(".adm-list .adm-row"));await tap("[data-role^=moderator] >> nth=1");await panel.getByText("duda vai poder ler e responder sugestões e relatos de conteúdo.").waitFor();await tap(named("Confirmar"));await work.status("Pronto. duda já pode entrar na Administração.");assert.equal(taps,5);
    await named("Adicionar pessoa").click();await panel.locator("form input").fill("zzz");await panel.getByText("Ninguém com esse nome.").waitFor();
    // The code of the account keeps working in the same field, and shows whose it is before anything is chosen.
    await panel.locator("form input").fill(PEOPLE.duda.slice(0,20));await panel.getByText("Esse código não está completo.").waitFor();
    await panel.locator("form input").fill(PEOPLE.duda);await panel.locator(".adm-list .adm-row strong").getByText("duda",{exact:true}).waitFor();
    assert.deepEqual(errors,[]);await work.context.close();

    // ---- New accounts, with the proposed migration: what is open, the switch and its code, and a screen that got old
    server=adminServer({role:"owner",features:true,signups:{google:true,email:false,today:3,hour:4,hourly:60,day:7,daily:200,email_hour:1,email_hourly:25,full:false}});work=await app(server);({page,panel,errors,named}=work);await work.enter();
    await panel.locator("[data-area=capacity]").click();const card=panel.locator("[data-signups]");await card.waitFor();
    assert.deepEqual(await card.locator(".adm-barline").allTextContents(),["Com o GoogleAberto","Com e-mail e senhaFechado","Na última hora4 de 60","Nas últimas 24 horas7 de 200"]);
    assert.deepEqual(await card.getByRole("button").allTextContents(),["Abrir com e-mail e senha","Fechar cadastro"]);await card.getByText("3 contas novas hoje.").waitFor();
    // Giving up on the code changes nothing; opening always asks for a new one
    const ask=page.locator("dialog.adm-dialog"),codesBefore=server.codes;await named("Abrir com e-mail e senha").click();await ask.waitFor();assert.match(await ask.textContent(),/Qualquer pessoa vai poder criar conta com e-mail e senha/);
    await page.keyboard.press("Escape");await ask.waitFor({state:"detached"});assert.equal(server.signups.email,false);assert.equal(server.writes.length,0);
    await named("Abrir com e-mail e senha").click();await ask.locator("input").fill("123456");await work.status("Cadastro aberto.");assert.equal(server.codes,codesBefore+1);
    assert.deepEqual(server.writes.at(-1),["signups_set",{open_google:true,open_email:true,seen_google:true,seen_email:false}]);assert.deepEqual(await card.getByRole("button").allTextContents(),["Fechar cadastro"]);
    await named("Fechar cadastro").click();await ask.locator("input").fill("123456");await work.status("Cadastro fechado.");assert.deepEqual([server.signups.google,server.signups.email],[false,false]);
    // Someone changed it in the panel of the server while this screen was open
    server.signups.email=true;await named("Abrir com o Google").click();await ask.locator("input").fill("123456");await work.status(/já tinha mudado/);assert.equal(server.signups.google,false);
    assert.deepEqual(await card.getByRole("button").allTextContents(),["Abrir com o Google","Fechar cadastro"]);
    server.signups.full=true;await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=capacity]").click();await card.getByText(/quase cheio/).waitFor();
    await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=audit]").click();await panel.locator(".adm-history li").first().waitFor();
    assert.deepEqual((await panel.locator(".adm-history li>p").allTextContents()).slice(0,2).map(text=>text.split(",")[0]),["Você fechou o cadastro","Você abriu o cadastro"]);
    assert.deepEqual(errors,[]);await work.context.close();

    // ---- Support goals: only the owner, everything with a new code, and the words when LivePix is not ready
    const goal=(n,name,kind,target,raised)=>({id:id("6",n),key:"k"+n,name,kind,target,raised});
    const support=(more={})=>({shown:true,revision:4,month:"2026-12-01",carry:0,raised:20000,connected:null,goals:[goal(1,"Servidor","month",15000,15000),goal(2,"Entrar na Play Store","once",15000,5000)],entries:[{id:id("5",1),source:"livepix",cents:20000,at:new Date().toISOString(),undone:false}],
      dollar:null,github:{seen:null,waiting:0,monthly:0,due:0,due_usd:0},...more});
    const plus=n=>new Date(Date.now()+n*86400000).toLocaleDateString("sv"),crew=()=>({open:true,active:2,requests:[{person:PEOPLE.ana,name:"ana_joga",way:"card",kind:"month",day:plus(-1),until:null},{person:PEOPLE.bia,name:null,way:"pix",kind:"once",day:plus(0),until:null}],ending:[{person:PEOPLE.caua,name:"caio_t",until:plus(3)},{person:PEOPLE.duda,name:"dora",until:plus(-2)}]});
    server=adminServer({role:"owner",features:true,support:support(),sponsors:crew()});work=await app(server);({page,panel,errors,named}=work);await work.enter();
    assert.match(await work.line("support"),/^R\$\s200,00 este mês · 2 pedidos de selo$/);await panel.locator("[data-area=support]").click();
    const code2=page.locator("dialog.adm-dialog"),confirm=async text=>{await code2.waitFor();if(text)assert.match(await code2.textContent(),text);await code2.locator("input").fill("123456");};
    const goals=panel.locator(".adm-goals:has([name=name])>li"),names=()=>goals.locator("[name=name]").evaluateAll(list=>list.map(field=>field.value));await goals.first().waitFor();
    assert.deepEqual(await panel.locator(".adm-bars .adm-barline").allTextContents().then(list=>list.map(text=>text.replace(/\s/g," "))),["ServidorR$ 150,00 de R$ 150,00","Entrar na Play StoreR$ 50,00 de R$ 150,00"]);
    // From the first real a small piece shows; at zero, nothing. The amounts written stay the true ones
    // How much is painted is read from a picture: the page cannot say it about this part of the browser
    const sheet=await work.context.newPage(),piece=async()=>{const found=[];for(const bar of await panel.locator(".adm-bars progress").all()){await bar.scrollIntoViewIfNeeded();const shot=(await bar.screenshot()).toString("base64");
      found.push([await bar.evaluate(node=>node.value),await sheet.evaluate(async shot=>{const image=await createImageBitmap(new Blob([Uint8Array.from(atob(shot),c=>c.charCodeAt(0))])),canvas=new OffscreenCanvas(image.width,image.height),pen=canvas.getContext("2d");pen.drawImage(image,0,0);
        const row=pen.getImageData(0,image.height>>1,image.width,1).data,at=x=>row[x*4]+row[x*4+1]+row[x*4+2];let wide=0;for(let x=2;x<image.width-2;x++)if(at(x)<450)wide++;return Math.round(wide/image.width*100);},shot)]);}return found;};
    let drawn=await piece();assert.deepEqual(drawn.map(bar=>bar[0]),[15000,5000]);assert(drawn[0][1]>95&&Math.abs(drawn[1][1]-33)<=2,JSON.stringify(drawn));
    const raised=server.support.goals.map(row=>row.raised);[server.support.goals[0].raised,server.support.goals[1].raised]=[100,0];await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=support]").click();await goals.first().waitFor();drawn=await piece();assert.deepEqual([drawn[0][0],drawn[1]],[100,[0,0]]);assert(drawn[0][1]>=1&&drawn[0][1]<=4,JSON.stringify(drawn));await sheet.close();
    if(process.env.FOTO)await panel.locator(".adm-bars").screenshot({path:process.env.FOTO+"-pedacinho.png"});
    server.support.goals.forEach((row,index)=>row.raised=raised[index]);await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=support]").click();await goals.first().waitFor();
    // Order, a new goal and wrong amounts, which never reach the server
    await panel.getByRole("button",{name:"Descer: Servidor"}).click();assert.deepEqual(await names(),["Entrar na Play Store","Servidor"]);
    await named("Adicionar meta").click();await named("Guardar metas").click();await panel.getByText("Escreva o nome de cada meta.").waitFor();
    await goals.nth(2).locator("[name=name]").fill("Domínio");
    for(const bad of ["","0","-5","0,99","1.2.3","abc","1000000,01","1e5"]){await goals.nth(2).locator("[name=target]").fill(bad);await named("Guardar metas").click();await panel.getByText(/^Escreva um valor de 1 real/).waitFor();assert.equal(await code2.count(),0,bad);}
    await goals.nth(2).locator("[name=target]").fill("R$ 1.234,5");await goals.nth(2).locator("[name=kind]").selectOption("once");await named("Guardar metas").click();await confirm(/Todo mundo vai ver/);await work.status("Metas guardadas.");
    assert.deepEqual(server.writes.at(-1),["support_save",{seen:4,visible:true,list:[{id:id("6",2),name:"Entrar na Play Store",kind:"once",target:15000},{id:id("6",1),name:"Servidor",kind:"month",target:15000},{id:"",name:"Domínio",kind:"once",target:123450}]}]);
    // Another device saved first: nothing is written over it
    server.support.revision=9;await panel.getByLabel("Mostrar a tela de apoio no app").uncheck();await named("Guardar metas").click();await confirm(/vai sumir do app/);await work.status(/já tinham mudado/);assert.equal(server.support.shown,true);assert.equal(server.writes.length,1);
    // Adding by hand and giving back
    await panel.locator("[name=cents]").fill("12,34");await named("Somar").click();await confirm(/R\$\s12,34/);await work.status(/12,34 somados/);assert.deepEqual({...server.writes.at(-1)[1],request:0},{way:"pix",amount:1234,dollar:null,request:0});
    // In dollars: the sum in reais shows before anything is confirmed
    const gift=panel.locator("form:has([name=way])");await gift.locator("[name=way]").selectOption("github");assert(await gift.locator("[name=cents]").isHidden());await gift.locator("[name=usd]").fill("5");await gift.locator("[name=rate]").fill("0,5");await named("Somar").click();await gift.getByText(/^Escreva quanto vale 1 dólar/).waitFor();assert.equal(await code2.count(),0);
    await gift.locator("[name=rate]").fill("5,4321");await gift.getByText(/^Dá R\$\s27,16\.$/).waitFor();await named("Somar").click();await confirm(/US\$\s5,00, com o dólar a R\$\s5,4321: vai somar R\$\s27,16/);await work.status(/27,16 somados/);assert.deepEqual({...server.writes.at(-1)[1],request:0},{way:"github",amount:500,dollar:54321,request:0});
    await panel.getByText(/^GitHub · US\$\s5,00$/).waitFor();await panel.getByText("Pix por fora",{exact:true}).last().waitFor();
    // The rate, what waited for it, and the months GitHub does not tell
    const dollarCard=panel.locator("form:has([name=dollar])");await dollarCard.getByText(/^Avisos desligados/).waitFor();for(const wrong of ["","0,99","101","5,43219","abc"]){await dollarCard.locator("[name=dollar]").fill(wrong);await named("Guardar cotação").click();await dollarCard.getByText(/^Escreva quanto vale 1 dólar/).waitFor();assert.equal(await code2.count(),0,wrong);}
    Object.assign(server.support.github,{seen:new Date().toISOString(),waiting:1000,monthly:2,due:2,due_usd:3000});await dollarCard.locator("[name=dollar]").fill("5");await named("Guardar cotação").click();await confirm(/1 dólar passa a valer R\$\s5,00/);await work.status("Cotação guardada.");assert.deepEqual(server.writes.at(-1),["support_dollar",{dollar:50000}]);
    await dollarCard.getByText(/^Avisos ligados/).waitFor();await dollarCard.getByText(/^Faltam 2 doações mensais neste mês: US\$\s30,00\. O GitHub não avisa a cada mês/).waitFor();await panel.getByRole("button",{name:/^Somar R\$\s150,00$/}).click();await confirm(/vai somar R\$\s150,00/i);await work.status(/150,00 somados/);await dollarCard.getByText("2 doações mensais, já somadas neste mês.").waitFor();
    // The automatic rate: whose it is, by hand and back, and what the bank sent that was refused
    const again=async()=>{await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=support]").click();await dollarCard.locator("h3").waitFor();},rateLine=()=>dollarCard.locator(".adm-barline").textContent().then(text=>text.replace(/\s/g," "));
    Object.assign(server.support,{dollar:56500,rate:{auto:true,bank:false,day:null,last:null,last_day:null,seen:null,odd:null,odd_day:null}});await again();assert.equal(await rateLine(),"R$ 5,65Automática");await dollarCard.getByText("Guardada por você. A do Banco Central entra sozinha.").waitFor();
    Object.assign(server.support,{dollar:56779,rate:{auto:true,bank:true,day:"2026-12-24",last:56779,last_day:"2026-12-24",seen:new Date().toISOString(),odd:null,odd_day:null}});await again();
    assert.equal(await rateLine(),"R$ 5,6779Automática");await dollarCard.getByText("Banco Central do Brasil, 24/12/2026. Muda sozinha uma vez por dia.").waitFor();assert(await dollarCard.locator("[name=dollar]").isHidden());assert(await named("Guardar cotação").isHidden());assert.equal(await dollarCard.getByText(/muito diferente|Sem resposta/).count(),0);
    if(process.env.FOTO)await dollarCard.screenshot({path:process.env.FOTO+"-auto.png"});
    await gift.locator("[name=way]").selectOption("github");await gift.getByText("Automática, do Banco Central, 24/12/2026.").waitFor();assert(await gift.getByRole("button",{name:"Voltar para a automática"}).isHidden());await gift.locator("[name=usd]").fill("10");await gift.getByText(/^Dá R\$\s56,78\.$/).waitFor();
    await gift.locator("[name=rate]").fill("6");await gift.getByText("Na mão, só nesta doação.").waitFor();await gift.getByText(/^Dá R\$\s60,00\.$/).waitFor();await gift.getByRole("button",{name:"Voltar para a automática"}).click();assert.equal(await gift.locator("[name=rate]").inputValue(),"5,6779");await gift.getByText(/^Dá R\$\s56,78\.$/).waitFor();
    await gift.locator("[name=way]").selectOption("pix");assert.equal(await gift.getByText(/Banco Central/).isVisible(),false);
    await named("Trocar na mão").click();assert.equal(await page.evaluate(()=>document.activeElement.name),"dollar");await dollarCard.locator("[name=dollar]").fill("6,1");await named("Guardar cotação").click();await confirm(/1 dólar passa a valer R\$\s6,10/);await work.status("Cotação guardada.");
    assert.equal(await rateLine(),"R$ 6,10Na mão");await dollarCard.getByText(/^Desde 25\/12\/2026\. Fica assim/).waitFor();await dollarCard.getByText(/^A do Banco Central é R\$\s5,6779, de 24\/12\/2026\.$/).waitFor();
    await gift.locator("[name=way]").selectOption("github");await gift.getByText("A que você guardou.").waitFor();await gift.locator("[name=rate]").fill("7");await gift.getByRole("button",{name:"Usar a guardada"}).click();assert.equal(await gift.locator("[name=rate]").inputValue(),"6,10");
    if(process.env.FOTO)await dollarCard.screenshot({path:process.env.FOTO+"-mao.png"});
    await dollarCard.getByRole("button",{name:"Voltar para a automática"}).click();await confirm(/volta a valer o que o Banco Central diz/);await work.status("Cotação automática de novo.");assert.deepEqual(server.writes.at(-1),["support_rate",{}]);assert.equal(await rateLine(),"R$ 5,6779Automática");
    Object.assign(server.support.rate,{odd:56.5,odd_day:"2026-12-25",seen:new Date(Date.now()-5*86400000).toISOString()});await again();await dollarCard.getByText(/^O Banco Central mandou R\$\s56,50 em 25\/12\/2026, muito diferente da anterior\./).waitFor();await dollarCard.getByText(/^Sem resposta do Banco Central desde /).waitFor();assert.equal(await rateLine(),"R$ 5,6779Automática");
    // Badges: confirm, decline, renew, take away, and what another device had already decided
    const rowOf=who=>panel.locator('li[data-person="'+who+'"]'),press=(who,name)=>rowOf(who).getByRole("button",{name,exact:true}).click();
    assert.deepEqual(await rowOf(PEOPLE.ana).locator("p").allTextContents(),["Cartão · Todo mês · "+await page.evaluate(day=>new Date(day+"T12:00").toLocaleDateString("pt-BR"),plus(-1))]);
    await rowOf(PEOPLE.ana).locator("[name=until]").fill(plus(-1));await press(PEOPLE.ana,"Confirmar");await panel.getByText("Escolha um dia de hoje até daqui a um ano.").waitFor();assert.equal(await code2.count(),0);
    await rowOf(PEOPLE.ana).locator("[name=until]").fill(plus(31));await press(PEOPLE.ana,"Confirmar");await confirm(/ana_joga ganha o selo até .* Apoiador e Patrocinador/);await work.status("Apoio confirmado.");assert.deepEqual(server.writes.at(-1),["sponsor_give",{person:PEOPLE.ana,until:plus(31),asked:true}]);
    server.sponsors.requests=[];await press(PEOPLE.bia,"Recusar");await confirm(/O pedido some/);await work.status(/já tinha mudado/);await panel.getByText("Nenhum pedido agora.").waitFor();
    await press(PEOPLE.caua,"Renovar por mais um mês");await confirm(/por mais um mês/);await work.status("Selo renovado.");assert.deepEqual(server.writes.at(-1),["sponsor_renew",{person:PEOPLE.caua,seen:plus(3)}]);assert.equal(await panel.getByRole("button",{name:"Tirar selo"}).count(),0,"over already: nothing to take away");
    await panel.getByLabel("Aceitar pedidos de selo no app").click();await confirm(/“Já apoiei” some do app/);await work.status("Pedidos fechados.");assert.equal(await panel.getByLabel("Aceitar pedidos de selo no app").isChecked(),false);
    // Straight to someone, found by name; back returns to the support screen
    await named("Dar selo a alguém").click();await panel.locator("input[type=text]").first().fill("ana");await panel.locator(".adm-list .adm-row").first().click();await panel.locator("[name=kind]").selectOption("once");assert(await panel.locator("[name=until]").isHidden());await named("Confirmar").click();await confirm(/ganha a conquista Apoiador\./);await work.status("Apoio confirmado.");assert.equal(server.writes.at(-1)[1].until,null);
    await named("Dar selo a alguém").click();await panel.locator("input[type=text]").first().waitFor();await page.locator("#adminBack").click();await goals.first().waitFor();server.support.raised=21234;
    await panel.getByRole("button",{name:/^Desfazer: R\$\s200,00$/}).click();await confirm(/dinheiro foi devolvido/);await work.status("Doação desfeita.");assert.equal(server.support.raised,1234);await panel.getByText("Desfeita · LivePix",{exact:true}).waitFor();
    // Turning the notices on: each thing that may be missing has its own sentence
    for(const [word,text] of [["missing",/Falta colocar a chave/],["refused",/não aceitou a chave/],["empty",/nenhuma doação no LivePix/]]){server.connect=word;await named("Ligar os avisos").click();await confirm(/a cada doação/);await panel.locator(".adm-error").getByText(text).waitFor();}
    // LivePix asks to wait: the screen counts, tries again by itself without a new code, and stops when asked
    server.connect=null;const tries=()=>server.calls.filter(call=>call==="connect").length,line=panel.locator(".adm-wait"),turn=async waits=>{server.waits=waits;const before=tries();await named("Ligar os avisos").click();await confirm();return before;};
    let from=await turn([53,53]);await line.getByText("O LivePix pediu para esperar 53 segundos. O app tenta de novo sozinho.").waitFor();assert.match(await line.locator("strong").textContent(),/^5[0-3] s$/);assert.equal(await named("Ligar os avisos").count(),0,"no second tap");
    await named("Parar").click();await named("Ligar os avisos").waitFor();assert.equal(await line.textContent(),"");await page.waitForTimeout(700);assert.equal(tries()-from,1);assert.equal(await panel.locator(".adm-error").allTextContents().then(list=>list.join("")),"");
    from=await turn([4,4,4,4,4,4]);await panel.getByText("O LivePix continua ocupado. Tente de novo daqui a pouco.").waitFor();assert.equal(tries()-from,6);assert.equal(await line.textContent(),"");
    from=await turn([91]);await panel.getByText("O LivePix pediu uma espera longa. Tente de novo mais tarde.").waitFor();assert.equal(tries()-from,1);
    // Another change gives up the wait; leaving the screen too
    await turn([null]);await line.getByText(/60 segundos/).waitFor();await panel.locator("[name=cents]").fill("1");await named("Somar").click();await code2.waitFor();assert.equal(await line.textContent(),"");await page.keyboard.press("Escape");await code2.waitFor({state:"detached"});
    from=await turn([6]);await line.getByText(/6 segundos/).waitFor();await page.locator("#adminBack").click();await work.ready();await page.waitForTimeout(3500);assert.equal(tries()-from,1,"closed in the middle");await panel.locator("[data-area=support]").click();await goals.first().waitFor();
    from=await turn([6]);await work.status("Avisos ligados.");assert.equal(tries()-from,2);await panel.getByText("Ligados. Cada doação entra sozinha.").waitFor();await named("Ligar de novo").waitFor();
    await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=audit]").click();await panel.locator(".adm-history li").first().waitFor();
    assert.deepEqual((await panel.locator(".adm-history li>p").allTextContents()).slice(0,3).map(text=>text.split(",")[0]),["Você desfez uma doação","Você reconheceu o apoio de ana","Você mudou os pedidos de selo"]);
    assert.deepEqual(errors,[]);await work.context.close();
    // Three languages, light and dark, large letters, phone, short landscape and tablet: nothing leaves the screen
    for(const [language,theme,scale,width,height] of [["pt-BR","light","normal",320,640],["en","dark","extra",360,740],["es","light","extra",740,340],["en","light","normal",1280,800]]){
      server=adminServer({role:"owner",features:true,sponsors:crew(),support:support({dollar:61000,rate:{auto:false,bank:false,day:"2026-12-25",last:56779,last_day:"2026-12-24",seen:new Date(Date.now()-5*86400000).toISOString(),odd:56.5,odd_day:"2026-12-25"}})});work=await app(server,{language,theme,scale,width,height});await work.enter();await work.panel.locator("[data-area=support]").click();await work.panel.locator(".adm-goals:has([name=name])>li").first().waitFor();
      server.waits=[53];await work.panel.locator(".adm-bars button").click();const fresh=work.page.locator("dialog.adm-dialog");await fresh.waitFor();await fresh.locator("input").fill("123456");await work.panel.locator(".adm-wait strong").waitFor();
      assert.equal(await work.panel.locator(".adm-wait button").textContent(),{"pt-BR":"Parar",en:"Stop",es:"Detener"}[language]);assert.match(await work.panel.locator(".adm-wait p").textContent(),{"pt-BR":/pediu para esperar/,en:/asked to wait/,es:/pidió esperar/}[language]);
      // The rate with everything it can say, and the donation in dollars with a rate of its own
      const money=work.panel.locator("form:has([name=dollar])"),extra=work.panel.locator("form:has([name=way])");await money.locator("button:not(.adm-primary):not([type=submit])").click();await money.locator("[name=dollar]").waitFor();
      await extra.locator("[name=way]").selectOption("github");await extra.locator("[name=usd]").fill("10");await extra.locator("[name=rate]").fill("7");await extra.getByRole("button",{name:{"pt-BR":"Usar a guardada",en:"Use the saved one",es:"Usar la guardada"}[language]}).waitFor();
      if(process.env.FOTO){await money.screenshot({path:process.env.FOTO+"-pior-"+language+width+".png"});await extra.screenshot({path:process.env.FOTO+"-somar-"+language+width+".png"});}
      const wide=await work.page.evaluate(()=>[...document.querySelectorAll("#mobileAdmin *")].filter(node=>node.getClientRects().length&&(node.getBoundingClientRect().right>innerWidth+1||node.scrollWidth>node.clientWidth+2&&getComputedStyle(node).overflowX==="visible"&&node.clientWidth)).map(node=>node.className||node.tagName));
      assert.deepEqual(wide,[],language+width);
      if(language!=="pt-BR")assert(!/Metas de|Somar|Desfazer|Tirar|Guardar metas|Nenhum|Cotação|Na mão/.test(await work.panel.locator(".adm-body").textContent().then(text=>language==="es"?text.replace(/Guardar metas/g,""):text)),language);
      if(process.env.LANCE_SHOTS)await work.page.locator("#mobileAdmin").screenshot({path:process.env.LANCE_SHOTS+"/apoio-admin-"+language+"-"+width+".png"});
      assert.deepEqual(work.errors,[]);await work.context.close();
    }

    // ---- The numbers on the home screen: only the Android app says how to put them there, and nothing leaves the screen
    assert(!/Widgets/.test(await (async()=>{work=await app(adminServer({role:"owner"}));await work.enter();const text=await work.panel.innerText();await work.context.close();return text;})()),"fora do Android não fala em widget");
    for(const [language,theme,scale,width,height,says] of [["pt-BR","light","normal",320,640,/tela inicial do aparelho por 24 horas/],["en","dark","extra",360,740,/24 hours after the code/],["es","light","extra",740,340,/24 horas después del código/],["pt-BR","dark","normal",820,1180,/toque em Widgets/]]){
      work=await app(adminServer({role:"owner",features:true}),{language,theme,scale,width,height,init:()=>{window.LanceNotify=new Proxy({widgetAdmin(){return true;},widgetAdminFor(){}},{get:(o,k)=>o[k]});}});await work.enter();
      const line=work.panel.locator(".adm-list + p");assert.match(await line.innerText(),says);await line.scrollIntoViewIfNeeded();
      assert(await line.evaluate(x=>x.getBoundingClientRect().right<=innerWidth&&x.scrollWidth<=x.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth),language+width);
      if(process.env.LANCE_PHOTOS)await work.page.screenshot({path:process.env.LANCE_PHOTOS+"/admin-widget-"+language+width+".png"});
      assert.deepEqual(work.errors,[]);await work.context.close();
    }

    // ---- Moderator, suggestions only, administrator and an ordinary account
    for (const [role,permissions,areas] of [["moderator",["reports.review"],["reports"]],["moderator",["community.review"],["contributions","content","faults"]],["administrator",undefined,["reports","contributions","content","faults","tests","audit"]]]) {
      server=adminServer({role,permissions});work=await app(server);await work.enter();
      assert.deepEqual(await work.panel.locator(".adm-row").evaluateAll(rows=>rows.map(row=>row.dataset.area)),areas);
      assert(!server.calls.some(name=>name.startsWith("capacity")||name==="staff"));await work.context.close();
    }
    server=adminServer({member:false});work=await app(server);await work.page.waitForTimeout(300);assert(await work.page.locator("#moreAdmin").isHidden());
    assert(await work.page.locator("#appNav [data-t=more] [data-admin-count]").isHidden());assert.equal(await work.page.evaluate(()=>typeof createAdminPanel),"undefined");assert.deepEqual([...new Set(server.calls)],["entry","invited"]);await work.context.close();

    // ---- Lost access, expired session, offline, own suggestion, changed by someone else, unknown account
    server=adminServer({role:"moderator"});work=await app(server);({page,panel,errors,named}=work);await work.enter();
    server.own=id("d",1);await panel.locator("[data-area=contributions]").click();await panel.locator('[data-id="'+id("d",1)+'"] [data-answer=declined]').click();await named("Enviar resposta").click();
    await panel.getByText("Esta sugestão é sua. Outra pessoa da equipe precisa responder.").waitFor();assert.match(await panel.locator("textarea").inputValue(),/Obrigado pela ideia/);
    server.suggestions[1].revision++;await panel.locator('[data-id="'+id("d",2)+'"] [data-answer=accepted]').click();await named("Enviar resposta").last().click();await work.status(/Outra pessoa mexeu/);
    await page.locator("#adminBack").click();await work.ready();await panel.locator("[data-area=reports]").click();await panel.locator(".adm-card").first().waitFor();
    server.down.add("*");await panel.locator("[data-answer=dismissed]").first().click();await named("Falta de prova").click();await panel.getByText("Sem internet. Tente de novo quando a conexão voltar.").waitFor();server.down.clear();
    server.permissions=["community.review"];await named("Falta de prova").click();await page.locator("dialog.adm-dialog input").fill("123456");await work.status("Sua conta não tem mais acesso a esta área.");
    assert.deepEqual(await panel.locator(".adm-row").evaluateAll(rows=>rows.map(row=>row.dataset.area)),["contributions","content","faults"]);
    // Rechecking permissions clears the lists. Wait for the home screen to repopulate
    // the suggestions before testing the cached view and then the expired one.
    await work.ready();assert.match(await work.line("contributions"),/^2 esperando/);
    const suggestionReads=()=>server.calls.filter(name=>name==="contributions").length,loaded=suggestionReads();
    const cachedSuggestion=panel.locator('[data-id="'+id("d",1)+'"]');
    server.denied=true;await panel.locator("[data-area=contributions]").click();await cachedSuggestion.waitFor();
    await page.locator("#adminBack").click();await work.ready();
    await panel.locator("[data-area=contributions]").click();await cachedSuggestion.waitFor();
    assert.equal(suggestionReads(),loaded);assert.equal(await page.locator("dialog.adm-dialog").count(),0);
    await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+120000;adminView.panel.go("contributions");});
    await page.locator("dialog.adm-dialog input").fill("123456");assert(suggestionReads()>loaded);
    await panel.getByText("Sua conta não tem acesso à administração.").waitFor();assert.equal(await panel.locator(".adm-card,.adm-row").count(),0);
    assert.deepEqual(errors,[]);await work.context.close();
    server=adminServer();work=await app(server);await work.enter();server.expired=true;await work.page.evaluate(()=>{onlineRoom.session.refreshToken=null;adminView.panel.go("audit");});
    await work.panel.getByText("Sua sessão terminou. Entre de novo na sua conta.").waitFor();assert.equal(await work.panel.locator(".adm-row").count(),0);await work.context.close();

    // ---- Nothing waiting and 200 waiting
    server=adminServer({many:0});server.capacity.resources.forEach(item=>{item.level=0;item.percent=10;item.used=1;item.availability="fresh";});server.capacity.unread=0;work=await app(server);await work.enter();
    assert.equal(await work.panel.locator("h2").first().textContent(),"Tudo em dia");assert.equal(await work.line("staff"),"Só você, por enquanto");
    await work.panel.locator("[data-area=reports]").click();await work.panel.getByText("Nenhuma denúncia esperando.").waitFor();await work.page.locator("#adminBack").click();await work.panel.locator("[data-area=audit]").click();await work.panel.getByText("Nada registrado ainda.").waitFor();await work.context.close();
    server=adminServer({many:200});work=await app(server);await work.enter();assert.match(await work.line("reports"),/^200\+? esperando resposta$/);
    await work.panel.locator("[data-area=reports]").click();await work.panel.locator(".adm-card").first().waitFor();const shown=await work.panel.locator(".adm-card").count();assert(shown>=50&&shown<=200);
    while(await work.named("Mostrar mais").count()){const count=await work.panel.locator(".adm-card").count();await work.named("Mostrar mais").click();await work.page.waitForFunction(count=>document.querySelectorAll("#mobileAdmin .adm-card").length>count||![...document.querySelectorAll("#mobileAdmin button")].some(item=>item.textContent==="Mostrar mais"),count);}
    assert.equal(await work.panel.locator(".adm-card").count(),200);await work.context.close();
    console.log("Papéis, acesso perdido, sessão vencida, sem internet, lista vazia e lista com 200 denúncias.");

    // ---- The code screen: one field under six squares
    {
    server=adminServer({role:"owner"});work=await app(server);({page,panel}=work);
    await page.context().grantPermissions(["clipboard-read","clipboard-write"]);
    const field=panel.locator("input[autocomplete=one-time-code]"),form=panel.locator(".adm-code"),shown=()=>panel.locator(".adm-cells i").allTextContents().then(list=>list.join(""));
    const spots=()=>panel.locator(".adm-cells i").evaluateAll(cells=>cells.map(cell=>{const box=cell.getBoundingClientRect();return [box.left+box.width/2,box.top+box.height/2];}));
    const open=async()=>{await page.evaluate(()=>{selectTab("more");if(onlineRoom.session)onlineRoom.session.adminConfirmed=false;});await page.locator("#moreAdmin").click();await field.waitFor();};
    await open();
    for (const [x,y] of await spots()) assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y).autocomplete,[x,y]),"one-time-code");
    await page.evaluate(()=>navigator.clipboard.writeText("123 456"));
    for (let square=0;square<6;square++) { // a finger on any square, with something typed before or not
      await field.fill(square%2?"98":"");
      const before=server.codes;await page.mouse.click(...(await spots())[square]);await page.keyboard.press("ControlOrMeta+V");await work.ready();
      assert.equal(server.codes,before+1);await open();
    }
    await field.fill("12");await page.mouse.click(...(await spots())[0]);await page.keyboard.type("3");assert.equal(await shown(),"123"); // always added at the end
    await page.keyboard.press("Backspace");assert.equal(await shown(),"12");
    await panel.locator(".adm-link").click();assert.match(await panel.locator(".adm-code-help").textContent(),/Sem ele, a Administração não abre/);assert(await form.isVisible());
    const refuse=reply=>page.route("**/verify",reply,{times:1}),note=()=>panel.locator(".adm-code-note:not([hidden])").first().textContent();
    let release;await refuse(async route=>{await new Promise(done=>{release=done;});await route.fulfill({status:429,json:{error_code:"over_request_rate_limit"}});});
    await field.fill("123456");await panel.locator("[data-state=checking]").waitFor();assert(await field.evaluate(node=>node.readOnly));assert(await panel.locator(".adm-primary").isDisabled());
    while(!release)await page.waitForTimeout(20);release();await panel.getByText("Muitas tentativas. Espere um pouco e tente de novo.").waitFor();assert.equal(await shown(),"");
    await refuse(route=>route.abort("internetdisconnected"));await field.fill("123456");await panel.getByText("Sem internet. Tente de novo quando a conexão voltar.").waitFor();
    await page.keyboard.type("1");assert.equal(await form.getAttribute("data-state"),"");assert.equal(await panel.locator(".adm-error").textContent(),"");
    // Keyboard open: only the squares and the button, and the menu gives way
    await page.setViewportSize({width:390,height:440});assert(await page.locator("#appNav").isHidden());assert(await panel.locator(".adm-shield").isHidden());
    const bottom=await panel.locator(".adm-code .adm-primary").evaluate(node=>node.getBoundingClientRect().bottom);assert(bottom<=440,"button at "+bottom);
    await page.setViewportSize({width:390,height:844});assert(await page.locator("#appNav").isVisible());
    await page.locator("#adminBack").click();assert.equal(await page.evaluate(()=>tab),"more");
    // Two authenticators: the choice of the app, and the chosen one is used
    await page.route("**/lance_admin_entry",route=>route.fulfill({json:[1,2].map(n=>({factor_id:"00000000-0000-4000-8000-00000000000"+n}))}));
    await page.evaluate(async()=>{await adminFinding?.answer;await adminFindEntry();});await page.locator("#moreAdmin").click();await field.waitFor();
    await panel.locator("select").selectOption({index:1});const asked=page.waitForRequest(/factors.*challenge/);await field.fill("123456");assert.match((await asked).url(),/0002\/challenge/);
    assert.deepEqual(work.errors.filter(text=>!/unexpected/.test(text)),[]);await work.context.close();
    console.log("Código: colar em qualquer quadrado, estados, teclado aberto, dois autenticadores.");
    }

    // ---- Menu at the side: an item of its own, only for the team
    server=adminServer({role:"owner"});work=await app(server,{width:1180,height:760});({page,panel}=work);
    const side=page.locator("#navAdmin");await side.waitFor();assert.equal(await side.evaluate(node=>node.previousElementSibling.dataset.t),"help");
    await page.locator("#appNav [data-t=profile]").click();await side.click();
    await panel.locator("input[autocomplete=one-time-code]").fill("123456");await work.ready();
    assert.equal(await side.getAttribute("aria-current"),"page");assert.equal(await side.locator("[data-admin-count]").textContent(),"5","o aviso do limite do servidor conta com o painel fechado");
    await panel.locator("[data-area=reports]").click();await panel.locator(".adm-card").first().waitFor();
    await page.setViewportSize({width:760,height:1180});assert(await side.isHidden());assert.equal(await page.locator("#ttl").textContent(),"Denúncias");assert(await panel.locator(".adm-card").first().isVisible());
    await page.setViewportSize({width:1180,height:760});assert(await side.isVisible());
    await page.locator("#adminBack").click();await work.ready();await page.locator("#adminBack").click();assert.equal(await page.evaluate(()=>tab),"profile"); // where it was opened from
    await side.click();await work.ready();await page.evaluate(()=>roomLogout());await page.waitForFunction(()=>!onlineRoom.session);await page.evaluate(()=>selectTab("aprender"));assert(await side.isHidden());
    assert.deepEqual(work.errors,[]);await work.context.close();
    server=adminServer({member:false});work=await app(server,{width:1180,height:760,stay:true});await work.page.evaluate(()=>{window.renderMore=()=>{};});await work.login();
    // A common account is asked about once while the app is open: not at every screen, nor when the session is renewed.
    await work.page.waitForTimeout(400);const asked=()=>server.calls.filter(name=>name==="entry").length,first=asked();assert(first>=1&&first<=2,"perguntas ao entrar: "+first);
    for(const to of ["aprender","jogar","profile","analysis"])await work.page.evaluate(to=>selectTab(to),to);
    await work.page.evaluate(()=>{onlineRoom.session={...onlineRoom.session};selectTab("aprender");selectTab("jogar");});await work.page.waitForTimeout(400);
    assert.equal(asked(),first);assert(await work.page.locator("#navAdmin").isHidden());await work.context.close();
    console.log("Menu lateral: entrada, número, girar com o painel aberto, sair e conta comum.");

    // ---- Sizes, themes, large text and languages: nothing cut, every button easy to touch
    for (const [width,height,theme,language,scale] of [[320,640,"light","pt-BR","extra"],[390,844,"dark","en"],[844,390,"light","es"],[800,1200,"dark","pt-BR"],[1280,850,"light","en"]]) {
      server=adminServer({role:"owner"});work=await app(server,{width,height,theme,language,scale});({page,panel}=work);
      const check=async name=>{const cut=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll("#mobileAdmin :is(button,summary,input:not([type=checkbox]),textarea)")].filter(node=>node.getClientRects().length).filter(node=>{const box=node.getBoundingClientRect();return box.height<43.5||box.right>innerWidth+1||box.left<-1||node.matches("button")&&node.scrollWidth-node.clientWidth>2;}).map(node=>node.textContent||node.type)]);assert.deepEqual(cut,[0],[width,language,name].join(" "));
        if(process.env.LANCE_AXE_SOURCE){if(!await page.evaluate(()=>typeof axe!=="undefined"))await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});assert.deepEqual(await page.evaluate(async()=>(await axe.run("#mobileAdmin",{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target.join(" "),item.nodes[0].failureSummary])),[],[width,theme,language,name].join(" "));}
        if(language!=="pt-BR")assert.doesNotMatch(await panel.textContent(),/ção|ões|Você|Denúncia|Sugest[ãõ]|Equipe\b|Esperando\b|undefined/,language+" "+name);};
      await page.locator("#moreAdmin").click();const code=panel.locator("input[autocomplete=one-time-code]");await code.pressSequentially("482");await check("code");await panel.locator(".adm-code").evaluate(form=>form.querySelector(".adm-link").click());await check("help");
      await code.fill("000000");await panel.locator("[data-state=wrong]").waitFor();await check("wrong");await code.fill("123456");await work.ready();
      await check("home");
      for (const area of ["reports","contributions","staff","capacity","audit"]) {
        await panel.locator('[data-area="'+area+'"]').click();await panel.locator(".adm-card,.adm-history").first().waitFor();if(area!=="reports"&&area!=="contributions"||language==="pt-BR")await check(area);
        if(area==="staff"){await panel.locator(".adm-primary").first().click();await check("add");await page.locator("#adminBack").click();}
        await page.locator("#adminBack").click();await work.ready();
      }
      assert.deepEqual(work.errors,[]);await work.context.close();
    }
    console.log("Cinco tamanhos, claro e escuro, letra maior e três idiomas sem corte.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
