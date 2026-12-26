// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Partida com um amigo, por convite: o aparelho fecha o app no meio e, ao abrir de novo, a pessoa volta para a mesma sala.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",code="1234567890abcdef12345678";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const {context,page,errors}=await signedApp(browser,openWorkspace,base,adminServer()),asked=[];
    let answer="playing",looks=null;
    const room=status=>({code,side:"b",status,revision:3,turn:"b",moves:["e2e4"],clock:{w:600000,b:590000},players:null,...(status==="over"&&{result:"1-0",reason:"Tempo esgotado"})});
    await context.route("https://testlance.supabase.co/rest/v1/rpc/lance_look",route=>looks?route.fulfill({json:looks}):route.fulfill({status:404,json:{}})); // a server without the 051
    await context.route("https://testlance.supabase.co/functions/v1/rooms*",route=>{
      const action=route.request().postDataJSON()||{};
      if(!["state","join","matchState","matchmake"].includes(action.type))return route.fulfill({json:{}});
      asked.push(action.type+(action.code?":"+(action.code===code):""));
      if(action.type==="matchmake")return route.fulfill({json:{queue:"waiting"}});if(action.type==="matchState")return route.fulfill({json:{queue:"idle"}});
      if(answer==="late"){answer="playing";return route.fulfill({status:409,json:{error:"Outra atualização chegou antes. Atualize a posição."}});}
      if(answer==="offline")return route.abort("internetdisconnected");
      if(answer==="gone")return route.fulfill({status:404,json:{error:"Sala indisponível."}});
      return route.fulfill({json:room(answer)});
    });
    const reopen=async()=>{await page.reload();await page.evaluate(()=>historyReady);await page.waitForFunction(()=>onlineRoom.session);asked.length=0;await page.evaluate(()=>selectTab("jogar"));};
    const row=()=>page.locator('#playSetup [data-network="online"]').innerText();
    await page.evaluate(()=>selectTab("jogar"));assert.doesNotMatch(await row(),/andamento/);
    await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>!onlineRoom.pending);await page.evaluate(code=>roomSend({type:"join",revision:0,code}),code);
    assert.equal(await page.evaluate(()=>onlineRoom.room?.status),"playing");

    // Fechou no meio: Jogar mostra que há partida, e Online abre nela, na posição e na cor certas.
    await reopen();assert.match(await row(),/Partida em andamento/);
    // O relógio corre no servidor: as duas telas de começo dizem no alto que há partida, com o caminho de volta.
    for(const place of ["aprender","jogar"]){await page.evaluate(place=>selectTab(place),place);assert.match(await page.locator("#openMatch").innerText(),/Partida online aberta/);}
    await page.locator('[data-open-match="online"]').click();
    await page.waitForFunction(()=>onlineRoom.room);assert.deepEqual(await page.evaluate(()=>[onlineRoom.room.code,onlineRoom.room.side,onlineRoom.position.history(),flip]),[code,"b",["e4"],true]);
    assert.deepEqual(asked,["state:true"]);
    // Sem internet ao abrir: o código continua guardado e a volta funciona depois.
    answer="offline";await reopen();await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>onlineRoom.error&&!onlineRoom.pending);assert.equal(await page.evaluate(()=>roomRemembered()),code);
    answer="playing";await page.evaluate(()=>{selectTab("jogar");selectTab("online");});await page.waitForFunction(()=>onlineRoom.room&&!onlineRoom.error);
    // A internet volta sozinha, ou o servidor pede para tentar de novo: a partida volta sem a pessoa tocar em nada.
    for(const first of ["offline","late"]){
      answer=first;await reopen();await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>onlineRoom.error&&!onlineRoom.pending);assert.equal(await page.evaluate(()=>roomRemembered()),code,first);
      answer="playing";await page.waitForFunction(()=>onlineRoom.room&&!onlineRoom.error,null,{timeout:9000});
    }
    // Pelo caminho da pessoa: Jogar, "Partida em andamento" e o botão principal levam à partida, nunca a buscar outro adversário por cima dela.
    await reopen();await page.locator('#playSetup [data-network="online"]').click();assert.match(await page.locator("#networkSetupOpen").innerText(),/Voltar à partida/);await page.locator("#networkSetupOpen").click();
    await page.waitForFunction(()=>onlineRoom.room);assert.deepEqual(asked,["state:true"]);
    // O atalho de jogo rápido e a busca do salão, sem internet, também esperam por ela.
    await reopen();await page.evaluate(()=>selectTab("online",{searchOnline:true}));await page.waitForFunction(()=>onlineRoom.room);assert.deepEqual(asked,["state:true"]);
    answer="offline";await reopen();await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>onlineRoom.error&&!onlineRoom.pending);answer="playing";
    await page.locator("#matchFind").click();await page.waitForFunction(()=>onlineRoom.room);assert.deepEqual([...new Set(asked)],["state:true"]);assert.equal(await page.evaluate(()=>roomRemembered()),code);
    // Acabou com o app fechado: mostra o resultado uma vez e não oferece mais.
    answer="over";await reopen();await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>onlineRoom.room?.status==="over");assert.equal(await page.evaluate(()=>roomRemembered()),"");
    await reopen();assert.doesNotMatch(await row(),/andamento/);await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>!onlineRoom.pending);assert.deepEqual(asked,["matchState"]);
    // A sala não existe mais, ou o código guardado não presta: segue para o salão, sem erro na tela.
    for(const saved of [code,"lixo"]){
      answer="gone";await page.evaluate(saved=>localStorage.setItem("lcRoom",saved),saved);await reopen();await page.evaluate(()=>selectTab("online"));await page.locator("#matchFind").waitFor();
      assert.deepEqual([asked.at(-1),await page.evaluate(()=>onlineRoom.error),await page.evaluate(()=>roomRemembered())],["matchState","",""],saved);
    }
    // O convite do amigo aparece onde a pessoa joga, com o ritmo, e aceita-se ali mesmo.
    looks={queue:"idle",invites:[{code,username:"bia_t",increment_ms:2000},{code:"x",username:"<b>"}],requests:2};answer="playing";
    await reopen();await page.waitForFunction(()=>/@bia_t · Blitz 3\+2/.test(document.querySelector('#playSetup [data-network="online"]')?.innerText));
    await page.locator('#playSetup [data-network="online"]').click();await page.locator("#networkSetupRooms").click();
    assert.deepEqual(await page.locator(".lobby-invite strong").allTextContents(),["Convite de @bia_t · Blitz 3+2","2 pedidos de amizade"]);
    await page.locator(".lobby-invite button",{hasText:"Entrar"}).click();await page.waitForFunction(()=>onlineRoom.room);assert.equal(asked.at(-1),"join:true");
    looks=null;await page.evaluate(()=>{roomRemember("");});await reopen();await page.evaluate(()=>selectTab("online"));await page.waitForFunction(()=>!onlineRoom.pending);
    // Sair da conta esquece a sala.
    answer="playing";await page.evaluate(code=>roomSend({type:"join",revision:0,code}),code);assert.equal(await page.evaluate(()=>roomRemembered()),code);await page.evaluate(()=>roomLogout());assert.equal(await page.evaluate(()=>localStorage.getItem("lcRoom")),null);
    assert.deepEqual(errors,[]);await context.close();
    console.log("Sala por convite: volta depois de fechar o app, espera a internet, mostra o fim uma vez e não prende em sala que não existe.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
