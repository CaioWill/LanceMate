// SPDX-License-Identifier: AGPL-3.0-only
// "Já apoiei": who has an account asks for a thank you, gives up, and shows or hides the badge. Invented account; the server is of this test.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_PHOTOS,axe=process.env.LANCE_AXE_SOURCE,project="https://testlance.supabase.co";
// The last day, as the server sends it: a day without hours. The badge still counts, so its switch is there.
const LATER=new Date().toLocaleDateString("sv",{timeZone:"America/Sao_Paulo"}),EMPTY={open:true,visible:true,until:null,request:null};
const local=(back=0)=>{const date=new Date();date.setDate(date.getDate()-back);return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  // server: what each function answers next; a number or {status,code} is a refusal
  async function app({state={...EMPTY},stay=false,...options}={}) {
    const server={state,calls:[],fail:null,badge:null},work=await signedApp(browser,openWorkspace,base,adminServer({role:"player"}),{...options,stay:true}),{context,page}=work;
    await context.route(project+"/rest/v1/rpc/lance_sponsor*",route=>{
      const name=route.request().url().split("/").at(-1).replace("lance_sponsor",""),body=route.request().postDataJSON();server.calls.push([name,body,/^Bearer /.test(route.request().headers().authorization??"")]);
      const fail=server.fail;if (fail) {if (fail.once) server.fail=null;return fail.down?route.abort("internetdisconnected"):route.fulfill({status:fail.status,json:{code:fail.code??"",message:"x"}});}
      if (name==="_ask") server.state={...server.state,request:body};
      if (name==="_cancel") server.state={...server.state,request:null};
      if (name==="_show") server.state={...server.state,visible:body.visible};
      return route.fulfill({json:server.state});
    });
    await context.route(project+"/rest/v1/rpc/lance_support",route=>route.fulfill({json:{shown:true,started:false,goals:[]}}));
    await context.route(project+"/functions/v1/rooms**",route=>route.request().postDataJSON()?.type==="socialState"?
      route.fulfill({json:{profile:{username:"pessoa_teste",avatar:"knight",discoverable:true,badge:server.state?.until&&server.state.visible?"sponsor":server.badge},players:[],invites:[]}}):route.fulfill({json:{}}));
    if (!stay) await work.login();
    return Object.assign(work,{server,window:page.locator("dialog.app-support"),host:page.locator("#supportThanks")});
  }
  const show=async({page,window})=>{await page.evaluate(()=>openSupport());await window.waitFor();await page.waitForTimeout(400);};
  const layout=async(work,where)=>{
    const found=await work.window.evaluate(dialog=>{const body=dialog.querySelector(".app-window-body"),seen=node=>node.getClientRects().length;return {wide:document.documentElement.scrollWidth>innerWidth||body.scrollWidth>body.clientWidth,
      small:[...dialog.querySelectorAll("button,fieldset label,[type=date],.support-mark")].filter(node=>seen(node)&&node.getBoundingClientRect().height<44).map(node=>node.outerHTML.slice(0,80)),
      cut:[...dialog.querySelectorAll("h2,h3,p,strong,span,small,legend")].filter(node=>seen(node)&&node.scrollWidth>node.clientWidth+1&&getComputedStyle(node).display!=="inline").map(node=>node.textContent)};});
    assert.deepEqual(found,{wide:false,small:[],cut:[]},where);
    if (axe) {await work.page.addScriptTag({path:axe});assert.deepEqual(await work.page.evaluate(()=>axe.run("dialog.app-support").then(result=>result.violations.map(item=>[item.id,item.nodes.length,item.nodes[0].target]))),[],where+" axe");}
    if (photos) {await work.host.scrollIntoViewIfNeeded();await work.page.screenshot({path:photos+"/obrigado-"+where.replaceAll(" ","-")+".png"});}
  };
  try {
    const WORDS={"pt-BR":["Já apoiei","Pedido enviado","Mostrar o selo Patrocinador no meu nome","Patrocinador"],en:["I have donated","Request sent","Show the Sponsor badge on my name","Sponsor"],es:["Ya apoyé","Pedido enviado","Mostrar la insignia Patrocinador en mi nombre","Patrocinador"]};
    await Promise.all([[390,844,"pt-BR","light"],[320,640,"es","dark","extra"],[844,390,"en","light"],[1180,760,"pt-BR","dark"]].map(async([width,height,language,theme,scale])=>{
      const size=[width,language,theme].join(" "),work=await app({width,height,language,theme,scale}),{page,host,server}=work;await show(work);
      await host.locator("#supportGave").waitFor();assert.equal(await host.locator("#supportGave strong").textContent(),WORDS[language][0]);await layout(work,size+" pedir");
      await host.locator("#supportGave").click();assert(await host.evaluate(node=>node.contains(document.activeElement)),"the focus goes along");await layout(work,size+" formulário");
      // Nothing is chosen for the person: without a mark, nothing is sent
      await host.locator("[type=submit]").click();assert.equal(server.calls.filter(call=>call[0]==="_ask").length,0);
      await host.locator("[value=card]").check();await host.locator("[value=month]").check();const day=host.locator("[name=day]");
      assert.deepEqual(await day.evaluate(node=>[node.min,node.max,node.value]),[local(60),local(),local()]);await day.fill(local(61));await host.locator("[type=submit]").click();assert.equal(server.calls.filter(call=>call[0]==="_ask").length,0,"too long ago");
      await day.fill(local(3));await host.locator("[type=submit]").click();await host.getByText(WORDS[language][1],{exact:true}).waitFor();
      assert.deepEqual(server.calls.at(-1),["_ask",{way:"card",kind:"month",day:local(3)},true],"only this goes");assert(await host.evaluate(node=>node.contains(document.activeElement)));await layout(work,size+" enviado");
      await host.locator(".support-drop").click();await host.locator("#supportGave").waitFor();assert.deepEqual(server.calls.at(-1).slice(0,2),["_cancel",{}]);
      // The badge: until when, and off and on
      server.state={...EMPTY,until:LATER};await page.locator("#supportBack").click();await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+301000;});await show(work);
      const box=host.locator("[role=switch]");await box.waitFor();assert.equal(await host.locator(".support-mark strong").textContent(),WORDS[language][2]);assert(await box.isChecked());await layout(work,size+" selo");
      await page.locator("#supportBack").click();await page.evaluate(()=>selectTab("profile"));await page.locator("#playerName .player-badge").waitFor();assert.equal(await page.locator("#playerName .player-badge").textContent(),WORDS[language][3]);
      if (photos) await page.screenshot({path:photos+"/perfil-"+size.replaceAll(" ","-")+".png"});
      const own=page.locator("#profileBadge [role=switch]");await own.uncheck();await page.locator("#playerName .player-badge").waitFor({state:"detached"});assert.deepEqual(server.calls.at(-1).slice(0,2),["_show",{visible:false}]);
      server.fail={down:true,once:true};await own.click();await page.waitForFunction(()=>document.querySelector("#profileBadge [role=status]").textContent&&!document.querySelector("#profileBadge input").disabled);assert.equal(await own.isChecked(),false,"no internet: it stays as it was");
      await own.check();await page.locator("#playerName .player-badge").waitFor();assert.deepEqual(work.errors,[]);await work.context.close();
    }));
    // Refusals say why and keep what was marked; asked before on another device, that one appears
    let work=await app(),{host,server}=work;await show(work);await host.locator("#supportGave").click();await host.locator("[value=pix]").check();await host.locator("[value=once]").check();
    for (const [fail,text] of [[{status:429,code:"PT429"},/muitos pedidos/],[{status:400,code:"22023"},/Confira o dia/],[{status:500},/Não deu certo/],[{down:true},/Sem internet/]]) {server.fail={...fail,once:true};await host.locator("[type=submit]").click();await host.locator("[role=alert]").getByText(text).waitFor();assert(await host.locator("[value=pix]").isChecked());}
    server.state={...EMPTY,request:{way:"card",kind:"once",day:local(1)}};server.fail={status:409,code:"P0409",once:true};await host.locator("[type=submit]").click();await host.getByText("Você já tinha um pedido esperando.").waitFor();await host.getByText(/Cartão · Uma vez/).waitFor();
    server.fail={down:true,once:true};await host.locator(".support-drop").click();await host.getByText(/Sem internet/).waitFor();assert(await host.locator(".support-drop").isEnabled());
    // The owner closed the requests while the person was writing: it does not say there was one
    await host.locator(".support-drop").click();await host.locator("#supportGave").click();await host.locator("[value=pix]").check();await host.locator("[value=once]").check();
    server.state={...EMPTY,open:false,until:LATER};server.fail={status:409,code:"P0409",once:true};await host.locator("[type=submit]").click();await host.getByText("Os pedidos estão fechados agora.").waitFor();server.state={...EMPTY};
    assert.deepEqual(work.errors,[]);await work.context.close();
    // Closed by the server, not there yet, strange answers, a date that passed: nothing appears, and the rest of the screen is the same
    const strange=[{...EMPTY,open:1},{...EMPTY,until:"x"},{...EMPTY,request:{way:"boleto",kind:"once",day:local()}},{...EMPTY,request:{way:"pix",kind:"once",day:"<b>"}},null,[]];
    await strange.concat([{...EMPTY,open:false},404,{...EMPTY,open:false,until:null}]).reduce(async(before,state)=>{
      await before;const work=await app({state});if (state===404) work.server.fail={status:404,code:"PGRST202"};await show(work);await work.page.waitForTimeout(200);assert(await work.host.isHidden(),JSON.stringify(state));assert.equal(await work.window.locator("#supportPix").count(),1);
      if (state===404) {await work.page.locator("#supportBack").click();const calls=work.server.calls.length;await show(work);assert.equal(work.server.calls.length,calls,"a server without it is asked once");}
      assert.deepEqual(work.errors,[]);await work.context.close();
    },Promise.resolve());
    // Without an account: one line, no request
    work=await app({stay:true});await show(work);await work.host.getByText(/Com uma conta no app/).waitFor();assert.equal(work.server.calls.length,0);assert.equal(await work.host.locator("button").count(),0);assert.deepEqual(work.errors,[]);await work.context.close();
    // A shop version: one word in support.js closes the links and the thank you, and takes the entries away
    work=await app({stay:true,init:()=>{}});await work.context.route("**/core/support.js*",async route=>{const answer=await route.fetch(),text=await answer.text();assert.equal(text.split("SUPPORT_OUTSIDE=true").length,2);await route.fulfill({response:answer,body:text.replace("SUPPORT_OUTSIDE=true","SUPPORT_OUTSIDE=false")});});
    await work.page.reload();await work.page.evaluate(()=>historyReady);await work.page.evaluate(()=>selectTab("more"));assert(await work.page.locator("#moreSupport").isHidden());await show(work);await work.window.getByText(/O apoio está fechado agora/).waitFor();
    assert.equal(await work.window.locator("#supportPix,#supportCard,#supportThanks").count(),0);assert.deepEqual(work.errors,[]);await work.context.close();
    console.log("Já apoiei: pedir, desistir, selo ligado e desligado, recusas, servidor sem isto e sem conta.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
