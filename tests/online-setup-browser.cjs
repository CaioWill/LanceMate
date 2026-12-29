// SPDX-License-Identifier: AGPL-3.0-only
// Jogar online: primeiro se escolhe, depois se busca. Abrir, voltar e mudar opções nunca entram na fila; o botão entra uma vez só, com o que foi escolhido.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const {context,page,errors}=await signedApp(browser,openWorkspace,base,adminServer(),{width:384,height:780}),asked=[];let queue="idle",slow=0;
    await context.route("https://testlance.supabase.co/rest/v1/rpc/lance_look",route=>route.fulfill({status:404,json:{}}));
    await context.route("https://testlance.supabase.co/functions/v1/rooms*",async route=>{
      const action=route.request().postDataJSON()||{};asked.push(action);if (slow) await new Promise(done=>setTimeout(done,slow));
      if (action.type==="matchmake") queue="waiting";
      if (action.type==="matchCancel") queue="idle";
      return route.fulfill({json:["matchmake","matchState","matchCancel"].includes(action.type)?{queue}:{}});
    });
    const searches=()=>asked.filter(action=>action.type==="matchmake"),still=()=>page.waitForFunction(()=>!onlineRoom.pending),hub=async()=>{await page.evaluate(()=>selectTab("jogar"));await page.locator('#playSetup [data-network="online"]').click();};
    for (let turn=0;turn<3;turn++) {
      await hub();await page.locator("#matchFind").waitFor();await still();
      await page.locator('[name=onlinePace][value='+["blitz","bullet","rapid"][turn]+']').check({force:true});
      await page.locator('[name=onlineMode][value='+["ranked","casual","ranked"][turn]+']').check({force:true});
      assert.match(await page.locator("#lobbyRatingHint").innerText(),turn===1?/Não vale rating/:/^Vale rating/);
      assert.match(await page.locator("#lobbySelection").innerText(),turn===1?/Casual/:/Competitiva/);
      if (turn===0) {await page.locator("#roomBack").click();assert.equal(await page.evaluate(()=>document.activeElement.dataset.network),"online","volta para onde estava");}
      else await page.evaluate(()=>lanceNativeBack());
    }
    await page.waitForTimeout(400);assert.deepEqual(searches(),[],"abrir, mudar e voltar não buscam");
    // Convidar um amigo e as salas estão na mesma tela, à vista, sem buscar. Os últimos botões param acima do menu flutuante, inteiros.
    await hub();await page.locator("#roomChallenge").waitFor();await page.locator("#roomOptions summary").click();await page.locator("#roomInput").waitFor();await still();assert.deepEqual(searches(),[]);
    for (const [width,height,size] of [[320,640,""],[384,780,""],[384,780,"extra"],[780,384,""]]) {
      await page.setViewportSize({width,height});await page.evaluate(size=>{prefs.textSize=size||"normal";applyPrefs();const main=document.querySelector("#appMain");main.scrollTop=main.scrollHeight;},size);
      const room=await page.evaluate(()=>{const nav=document.querySelector("#appNav").getBoundingClientRect();return [...document.querySelectorAll(".lobby-more button")].map(button=>button.getBoundingClientRect()).map(box=>document.documentElement.hasAttribute("data-rails")?Math.min(innerHeight-box.bottom,nav.left-box.right):nav.top-box.bottom); /* lying, the menu is on the right */});
      assert(room.every(gap=>gap>=16),JSON.stringify({width,height,size,room}));
    }
    await page.setViewportSize({width:384,height:780});await page.evaluate(()=>{prefs.textSize="normal";applyPrefs();});
    // O atalho de partida rápida também para antes da fila, com o resumo do que vai buscar.
    await page.evaluate(()=>{prefs.quickMode="online";quickPlay();});await page.locator("#matchFind").waitFor();await still();assert.deepEqual(searches(),[]);
    // A preferência continua e um toque repetido entra na fila uma vez.
    assert.deepEqual(await page.evaluate(()=>[document.querySelector("[name=onlinePace]:checked").value,document.querySelector("[name=onlineMode]:checked").value]),["rapid","ranked"]);
    await page.reload();await page.evaluate(()=>historyReady);await page.waitForFunction(()=>onlineRoom.session);await hub();await page.locator("#matchFind").waitFor();await still();
    assert.deepEqual(await page.evaluate(()=>[document.querySelector("[name=onlinePace]:checked").value,document.querySelector("[name=onlineMode]:checked").value]),["rapid","ranked"]);
    slow=250;await page.evaluate(()=>{const button=document.querySelector("#matchFind");button.click();button.click();startMatchSearch();document.querySelector("#matchFind")?.click();});await page.locator("#matchCancel").waitFor();await still();
    assert.deepEqual(searches().map(({type,speed,competitive})=>({type,speed,competitive})),[{type:"matchmake",speed:"rapid",competitive:true}]);slow=0;
    // Cancelar volta para as escolhas; a busca expirada explica e não recomeça sozinha.
    await page.locator("#matchCancel").click();await page.locator("#matchFind").waitFor();await page.waitForTimeout(300);assert.equal(searches().length,1);
    await page.locator("#matchFind").click();await page.locator("#matchCancel").waitFor();queue="idle";await page.evaluate(()=>{selectTab("jogar");selectTab("online",{newMatch:true});});await page.locator("#matchFind").waitFor();await still();await page.waitForTimeout(300);assert.equal(searches().length,2);
    // A tela online guarda só os dois atalhos; o resto da conta continua no lugar da conta.
    await page.evaluate(()=>{onlineRoom.config.community=true;roomRender();});
    const buttons=await page.locator(".lobby-more button").evaluateAll(list=>list.map(button=>button.id));assert.deepEqual(buttons,["roomRatings","roomSocial"]);
    assert.equal(await page.locator("#roomArea :is(#roomSync,#roomPrivacy,#roomLogout,#roomCommunity)").count(),0);assert.doesNotMatch(await page.locator("#roomArea").innerText(),/Conta e dados|Sincronização|Privacidade|Sair da conta|Comunidade/);
    const [one,two]=await page.locator(".lobby-more button").evaluateAll(list=>list.map(button=>{const r=button.getBoundingClientRect();return [r.width,r.height,r.top,r.left];}));assert(Math.abs(one[0]-two[0])<=1&&Math.abs(one[1]-two[1])<=1&&Math.abs(one[2]-two[2])<=1,"os dois atalhos com o mesmo tamanho");
    for (const id of buttons) {await page.locator("#"+id).click();await page.locator("dialog.social-dialog[open]").waitFor();await page.locator("dialog.social-dialog[open] [data-social-close]").click();assert.equal(await page.evaluate(()=>document.activeElement.id),id);}
    await page.evaluate(()=>selectTab("online",{account:true}));for (const id of ["roomSocial","roomCommunity","roomSync","roomPrivacy","roomLogout"]) assert.equal(await page.locator("#"+id).count(),1,id);
    await page.evaluate(()=>lanceNativeBack());await page.locator("#matchFind").waitFor();
    // Visitante: pede a conta, diz o que vem depois e não busca.
    await page.evaluate(()=>{accountSync?.off?.();onlineRoom.session=null;selectTab("jogar");});await hub();await page.getByText("Depois de entrar, você escolhe o ritmo e busca um adversário.",{exact:true}).waitFor();
    assert.equal(searches().length,2);assert.deepEqual(errors,[]);await context.close();
    console.log("Online: nenhuma busca ao abrir, voltar ou mudar; uma só ao confirmar, com as opções escolhidas; dois atalhos na tela.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
