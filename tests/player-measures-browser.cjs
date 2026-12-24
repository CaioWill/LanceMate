// SPDX-License-Identifier: AGPL-3.0-only
// Warnings and suspensions: the buttons on the report and what the player sees. Fictional data, server in memory.
const assert=require("node:assert/strict"),fs=require("node:fs/promises");
const {adminServer,signedApp,PEOPLE,USER,id}=require("./admin-fixture.cjs"),{openWorkspace}=require("./navigation-helpers.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL,DIR=process.env.LANCE_ADMIN_REVIEW_DIR,AXE=process.env.LANCE_AXE_SOURCE;
const audit=async(page,label)=>{
  assert.deepEqual(await page.evaluate(()=>[Math.max(0,document.documentElement.scrollWidth-innerWidth),...[...document.querySelectorAll(".adm button,.adm summary,.measure-notices button,.measure-notices textarea")].filter(node=>node.getClientRects().length&&(node.getBoundingClientRect().height<43.5||node.getBoundingClientRect().right>innerWidth+1)).map(node=>node.textContent)]),[0],label);
  assert.deepEqual(await page.evaluate(()=>{const bad=[];
    for(const root of document.querySelectorAll(".adm,.online-lobby")){const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      while(walk.nextNode()){const text=walk.currentNode;if(!text.parentElement.checkVisibility())continue;
        for(const word of text.data.matchAll(/[^\s-]+/g)){const range=document.createRange();range.setStart(text,word.index);range.setEnd(text,word.index+word[0].length);if(new Set([...range.getClientRects()].map(box=>Math.round(box.top))).size>1)bad.push(word[0]);}}}
    return bad;}),[],label+": palavra partida");
  if(AXE){await page.evaluate(await fs.readFile(AXE,"utf8"));assert.deepEqual(await page.evaluate(async()=>(await axe.run(document.querySelector(".measure-notices")?.isConnected&&document.querySelector(".measure-notices").getClientRects().length?".measure-notices":".adm",{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(item=>[item.id,item.nodes[0].target.join(" ")])),[],label);}
  if(DIR)await page.screenshot({path:DIR+"/medidas-"+label+".png",fullPage:true});
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    // ---- The team
    const reports=()=>[["abuse",PEOPLE.ana],["fair_play",PEOPLE.bia]].map(([category,reported],index)=>({case_id:id("c",index+1),reported,category,note:"Texto fictício",created_at:new Date(Date.now()-(index+1)*36e5).toISOString(),revision:0,decision:"open",rationale:null}));
    const open=async(server,options)=>{
      const app=await signedApp(browser,openWorkspace,base,server,options),{page,panel}=app;
      await page.locator("#moreAdmin").click();const code=panel.locator(".adm-code input");await code.waitFor();await code.fill("123456");await panel.locator("[data-area=reports]").click();await panel.locator(".adm-card").first().waitFor();return app;
    };
    // Without proposal 029 the panel is the one of today.
    let server=adminServer({features:true,reports:reports()}),app=await open(server),{page,panel}=app;
    const substantiate=async()=>{await panel.locator("[data-answer=substantiated]").first().click();await panel.locator(".adm-choice:not([hidden]) .adm-chips button").first().click();};
    const status=text=>panel.locator(".adm-status").getByText(text,{exact:true}).waitFor(),press=(where,name)=>where.getByRole("button",{name,exact:true}).click();
    await substantiate();await status("Decisão registrada.");await panel.locator("[data-tab=done]").click();await panel.locator(".adm-card").first().waitFor();
    assert.equal(await panel.locator("[data-measures]").count(),0);assert.deepEqual(app.errors,[]);await app.context.close();

    server=adminServer({features:true,reports:reports(),measures:[]});({page,panel}=app=await open(server));
    await substantiate();await status("Decisão registrada. Para avisar ou suspender, abra Resolvidas.");
    await panel.locator("[data-tab=done]").click();const card=panel.locator(".adm-card").first(),box=card.locator("[data-measures]"),chip=name=>box.getByRole("button",{name,exact:true});
    await box.locator("summary").click();await box.getByRole("heading",{name:"O que fazer com ana?"}).waitFor();
    assert.equal(await chip("Só avisar").getAttribute("aria-pressed"),"true");assert.match(await box.locator("textarea").inputValue(),/^Você ofendeu outra pessoa/);
    await audit(page,"painel-390");
    await box.locator("textarea").fill(" ");await press(box,"Enviar aviso");await box.getByText("Escreva o motivo no campo acima.").waitFor();assert.equal(server.measures.length,0);
    await box.locator("textarea").fill("Trate bem as pessoas.");await press(box,"Enviar aviso");await status("Aviso enviado.");
    assert.deepEqual(server.writes.at(-1),["measure",{person:PEOPLE.ana,days:null,why:"Trate bem as pessoas.",report:id("c",1)}]);await box.getByRole("heading",{name:"Aviso",exact:true}).waitFor();
    // An old code asks again and keeps what was written.
    server.codeAt=Date.now()-301000;await chip("Suspender 7 dias").click();await box.getByText(/não começa partida online nova/).waitFor();await box.locator(":scope textarea").last().fill("Ofendeu de novo.");await press(box,"Suspender");
    await page.locator("dialog.adm-dialog input").fill("123456");await status("Pessoa suspensa das partidas online.");assert.equal(server.measures[0].kind,"suspension");await box.getByRole("heading",{name:/^Suspensão até/}).waitFor();
    // Undo: needs a reason; someone above on the team cannot be overruled.
    server.measures[0].reply="Não fui eu.";server.measures[0].higher=true;await panel.locator("[data-tab=waiting]").click();await panel.locator("[data-tab=done]").click();await box.locator("summary").click();await box.getByText("Resposta da pessoa: Não fui eu.").waitFor();
    const first=box.locator(".adm-report").first();await press(first,"Desfazer");await press(first,"Confirmar");await first.getByText("Escreva o motivo no campo acima.").waitFor();await first.locator("textarea").fill("Foi engano");await press(first,"Confirmar");
    await first.getByText("Outra pessoa da equipe precisa desfazer.").waitFor();assert.equal(await first.locator("textarea").inputValue(),"Foi engano");
    server.measures[0].higher=false;await press(first,"Confirmar");await status("Suspensão retirada. A pessoa já pode jogar online.");await first.getByText(/^Retirado .*Foi engano$/).waitFor();assert.equal(await first.getByRole("button",{name:"Desfazer"}).count(),0);
    await audit(page,"painel-historico-390");
    server.untouchable=PEOPLE.ana;await press(box,"Enviar aviso");await box.getByText("Você não pode fazer isto com esta conta.").waitFor();
    await panel.locator(".adm-back").click();await panel.locator("[data-area=audit]").click();await panel.getByText(/Você suspendeu ana/).waitFor();await panel.getByText(/Você avisou ana/).waitFor();await panel.getByText(/Você desfez um aviso ou uma suspensão/).waitFor();
    // Someone nobody reported: found while typing, with an empty reason to be written, and no report attached.
    await panel.locator(".adm-back").click();await panel.locator("[data-area=reports]").click();await panel.getByRole("button",{name:"Procurar jogador",exact:true}).click();
    await panel.locator("form input").pressSequentially("du");await panel.locator(".adm-list .adm-row strong").getByText("duda",{exact:true}).waitFor();await audit(page,"procurar-390");
    await panel.locator(".adm-list .adm-row").click();await panel.getByRole("heading",{name:"O que fazer com duda?"}).waitFor();const found=panel.locator("[data-measures]");
    assert.equal(await found.locator("textarea").inputValue(),"");await press(found,"Enviar aviso");await found.getByText("Escreva o motivo no campo acima.").waitFor();
    server.codeAt=Date.now();await found.locator("textarea").fill("Nome de usuário ofensivo.");await press(found,"Enviar aviso");await status("Aviso enviado.");
    assert.deepEqual(server.writes.at(-1),["measure",{person:PEOPLE.duda,days:null,why:"Nome de usuário ofensivo.",report:null}]);await audit(page,"procurado-390");
    await panel.getByRole("button",{name:"Procurar outra pessoa",exact:true}).click();await panel.locator("form input").waitFor();await panel.locator(".adm-back").click();await panel.locator("button[data-tab=waiting]").waitFor();
    // An answer waits here for the team: it counts, says to what it answers, and leaves with one touch.
    server.measures[0].reply="Vou trocar o nome.";server.measures.slice(1).forEach(row=>{row.seen=true;});await panel.locator(".adm-back").click();const line=panel.locator("[data-area=reports]");
    const waits=server.reports.filter(row=>row.decision==="open").length+1;await line.getByText(waits===1?"1 esperando resposta":waits+" esperando resposta",{exact:true}).waitFor();await line.click();
    const answer=panel.locator("[data-reply]");await answer.getByRole("heading",{name:"duda respondeu"}).waitFor();await answer.getByText("Vou trocar o nome.",{exact:true}).waitFor();await answer.getByText("A equipe escreveu: Nome de usuário ofensivo.").waitFor();await audit(page,"resposta-390");
    server.down.add("reply_seen");await press(answer,"Marcar como lida");await answer.getByText("Sem internet. Tente de novo quando a conexão voltar.").waitFor();server.down.clear();
    await press(answer,"Marcar como lida");await status("Resposta lida.");assert.equal(await answer.count(),0);assert.equal(server.measures[0].seen,true);await panel.locator("[data-tab=done]").click();await panel.locator("[data-tab=waiting]").click();await panel.locator(".adm-cards:not([hidden]) .adm-card, .adm-empty").first().waitFor();assert.equal(await answer.count(),0);
    assert.deepEqual(app.errors,[]);await app.context.close();
    for(const [width,height,language,theme,scale] of [[320,640,"es","dark","extra"],[844,390,"en","light"],[1280,800,"pt-BR","dark"]]){
      server=adminServer({features:true,reports:reports().map(row=>({...row,decision:"substantiated",revision:1,rationale:"Ofensa clara"})),measures:[{target:PEOPLE.ana,id:id("f",1),kind:"warning",reason:"Motivo fictício",created_at:new Date().toISOString(),created_by:USER,ends_at:null,lifted_at:null,lift_reason:null,reply:"Resposta fictícia",replied_at:null}]});
      const wide=await signedApp(browser,openWorkspace,base,server,{width,height,language,theme,scale});await wide.page.locator("#moreAdmin").click();const input=wide.panel.locator(".adm-code input");await input.waitFor();await input.fill("123456");await wide.panel.locator("[data-area=reports]").click();
      await wide.panel.locator("[data-tab=done]").click();await wide.panel.locator("[data-measures] summary").first().click();await wide.panel.locator("[data-measures] .adm-chips").first().waitFor();await audit(wide.page,"painel-"+width);assert.deepEqual(wide.errors,[]);await wide.context.close();
    }

    // ---- The player
    const day=864e5,row=(number,more)=>({id:id("f",number),kind:"warning",reason:"Trate bem quem joga com você.",created_at:new Date().toISOString(),ends_at:null,lifted_at:null,lift_reason:null,reply:null,active:false,...more});
    const player=async(options={},rows=[],missing=false)=>{
      const state={rows,missing,calls:0,replies:[],failReply:false},one=adminServer({member:false}),respond=one.respond;
      one.respond=(name,body)=>{
        if(name==="lance_my_measures"){state.calls++;return state.missing?{status:404,json:{code:"PGRST202"}}:{status:200,json:state.rows};}
        if(name==="lance_reply_measure"){if(state.failReply)return {abort:true};if(state.rows.find(item=>item.id===body.measure).reply)return {status:500,json:{code:"P0409"}};state.replies.push(body);state.rows.find(item=>item.id===body.measure).reply=body.message;return {status:204};}
        return respond(name,body);
      };
      const app=await signedApp(browser,openWorkspace,base,one,options);await app.page.evaluate(()=>{onlineRoom.accountView=false;selectTab("online");});await app.page.locator("#matchFind").waitFor();await app.page.waitForFunction(()=>!onlineRoom.pending);return {...app,state,notices:app.page.locator(".measure-notices")};
    };
    // Today's server: nothing on the screen and it does not ask again.
    let one=await player({},[],true);await one.page.waitForFunction(()=>playerMeasures.missing);await one.page.evaluate(()=>{roomRender();roomRender();});assert.equal(one.state.calls,1);assert.equal(await one.notices.isVisible(),false);assert.equal(await one.page.locator("#matchFind").isEnabled(),true);assert.deepEqual(one.errors,[]);await one.context.close();
    // Suspended: reads why and until when, cannot start, answers once; what was typed survives a failure and a redraw.
    one=await player({},[row(2,{kind:"suspension",reason:"Ofensa <img src=x onerror=alert(1)>",ends_at:new Date(Date.now()+3*day).toISOString(),active:true}),row(1)]);
    await one.notices.getByRole("heading",{name:/^Suas partidas online estão suspensas até/}).waitFor();assert.equal(await one.notices.locator("img").count(),0);assert.equal(await one.notices.locator(".measure-notice").count(),2);
    for(const control of ["#matchFind","#roomCreate","#roomSimul","#roomJoin button"])assert.equal(await one.page.locator(control).isEnabled(),false,control);
    assert(await one.page.locator("#matchFind").evaluate(node=>Number(getComputedStyle(node).opacity))<1,"o botão desligado parece desligado");assert.equal(await one.page.locator("#roomStudy").isEnabled(),true);
    await audit(one.page,"jogador-390");
    const suspension=one.notices.locator(".measure-notice").first();assert.equal(await suspension.getByRole("button",{name:"Entendi"}).count(),0);
    await press(suspension,"Responder à equipe");await suspension.locator("textarea").fill("Não fui eu.");await one.page.evaluate(()=>roomRender());assert.equal(await suspension.locator("textarea").inputValue(),"Não fui eu.");assert.equal(await suspension.locator("textarea").evaluate(node=>node===document.activeElement),true);
    one.state.failReply=true;await press(suspension,"Mandar resposta");await suspension.getByText("Não deu para mandar agora. O que você escreveu continua aqui.").waitFor();assert.equal(await suspension.locator("textarea").inputValue(),"Não fui eu.");
    one.state.failReply=false;await press(suspension,"Mandar resposta");await suspension.getByText("Resposta enviada. A equipe vai ler.").waitFor();await suspension.getByText("Você respondeu: Não fui eu.").waitFor();assert.deepEqual(one.state.replies,[{measure:id("f",2),message:"Não fui eu."}]);assert.equal(await suspension.locator("textarea").count(),0);
    // The warning leaves with one tap and does not come back.
    await press(one.notices.locator(".measure-notice").nth(1),"Entendi");await one.page.waitForFunction(()=>document.querySelectorAll(".measure-notice").length===1);await one.page.evaluate(()=>roomRender());assert.equal(await one.notices.locator(".measure-notice").count(),1);
    // Removed by the team: the screen says so and opens again.
    Object.assign(one.state.rows[0],{active:false,lifted_at:new Date().toISOString(),lift_reason:"Foi engano nosso."});await one.page.evaluate(()=>{playerMeasures.at=0;roomRender();});await one.notices.getByRole("heading",{name:"Sua suspensão foi retirada"}).waitFor();await one.notices.getByText("Foi engano nosso.").waitFor();
    assert.equal(await one.page.locator("#matchFind").isEnabled(),true);await press(one.notices,"Entendi");assert.equal(await one.notices.isVisible(),false);
    // The same notice in the account screen.
    one.state.rows.unshift(row(3,{reason:"Outro aviso"}));await one.page.evaluate(()=>{playerMeasures.at=0;onlineRoom.accountView=true;roomRender();});await one.notices.getByText("Outro aviso").waitFor();
    // Already answered on another device: the answer sent there appears, and nobody is told that it failed.
    const again=one.notices.locator(".measure-notice").first();await press(again,"Responder à equipe");await again.locator("textarea").fill("Segunda resposta");one.state.rows[0].reply="Primeira resposta";await press(again,"Mandar resposta");await again.getByText("Você respondeu: Primeira resposta").waitFor();assert.equal(await again.locator("textarea").count(),0);assert.deepEqual(one.errors,[]);await one.context.close();
    for(const [width,height,language,theme,scale] of [[320,640,"es","dark","extra"],[844,390,"en","light"],[1280,800,"pt-BR","dark"]]){
      const other=await player({width,height,language,theme,scale},[row(2,{kind:"suspension",ends_at:new Date(Date.now()+3*day).toISOString(),active:true})]);await other.notices.locator(".action-grid button").first().click();await other.notices.locator("textarea").waitFor();await audit(other.page,"jogador-"+width);assert.deepEqual(other.errors,[]);await other.context.close();
    }
  } finally {await browser.close();}
  console.log("Avisos e suspensões: painel, jogador, resposta, desfazer e servidor sem a proposta: OK");
})().catch(error=>{console.error(error);process.exit(1);});
