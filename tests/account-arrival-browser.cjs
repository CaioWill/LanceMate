// SPDX-License-Identifier: AGPL-3.0-only
// Quem entra na conta: o que a tela diz enquanto o progresso vem, a sincronização ligada desde o começo e a escolha de quem desliga.
const {syncDevices,phone}=require("./sync-devices.cjs"),assert=require("node:assert/strict"),only=process.env.SO,shots=process.env.EVIDENCE;
const shot=(page,name)=>shots?page.screenshot({path:shots+"/"+name+".png"}):null;
const door=async page=>{await page.evaluate(()=>{localStorage.clear();return new Promise(done=>{const wait=indexedDB.deleteDatabase("nada");wait.onsuccess=done;wait.onerror=done;});});await page.reload();await page.locator("#welcomeEmail").waitFor();};
const sign=async(page,who)=>{await page.locator("#welcomeEmail").click();await page.locator("#roomLogin [name=email]").fill(who+"@example.org");await page.locator("#roomLogin [name=password]").fill("senha-apenas-no-teste");await page.locator("#roomLogin [type=submit]").click();};
const rows=async server=>(await server.db.query("select count(*)::int n from public.account_sync")).rows[0].n;
const slow=(page,ms)=>page.route("https://testlance.supabase.co/functions/**",async r=>{await new Promise(done=>setTimeout(done,ms));await r.fallback();});
const tests={
  async "conta com histórico em aparelho novo: busca, e abre no lugar certo sem perguntar como começar"(x){
    const {device,enter,play,answer,calm,until}=x,a=await device("celular",phone);await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    const b=await device("novo",phone);await door(b);await slow(b,700);await sign(b,"ana");
    await b.waitForFunction(()=>document.querySelector("#welcomeHeading")?.textContent==="Buscando seu progresso…");await shot(b,"conta-buscando");
    assert.equal(await b.locator("[data-welcome-path]").count(),0,"perguntou como começar enquanto buscava");
    await until(b,()=>document.querySelector("#welcomeScreen").hidden&&H.length===1&&tab==="aprender",null,"abrir com o progresso");await shot(b,"conta-chegou");
    assert.equal(await b.locator("dialog[open]").count(),0);
  },
  async "conta sem nada: ligada desde o começo, e a primeira partida vai sem pergunta"(x){
    const {device,enter,play,calm,until,server}=x,a=await device("celular",phone);await door(a);await sign(a,"bia");await until(a,()=>document.querySelectorAll("[data-welcome-path]").length===3,null,"escolher como começar");
    assert.equal(await a.locator(".welcome-lost").count(),0);await a.locator("#welcomeSkip").click();await until(a,()=>/^Ligada\. /.test(accountSync.says()),null,"dizer que está ligada");
    await a.evaluate(()=>openSync());assert.equal(await a.locator("#syncOn").isChecked(),true);assert.equal(await a.locator(".sync-delete").isVisible(),false,"ofereceu apagar o que não existe");await shot(a,"conta-vazia");await a.evaluate(()=>closeSocialDialog());
    assert.equal(await rows(server),0,"mandou uma cópia vazia");await play(a,["e4"]);await calm(a);assert.equal(await rows(server),1);assert.equal(await a.locator("dialog[open]").count(),0,"perguntou de novo");
    await a.evaluate(()=>openSync());assert.equal(await a.locator(".sync-delete").isVisible(),true);assert.equal(await a.locator("#syncDelete").isVisible(),false,"a exclusão está à mostra");await shot(a,"conta-ligada");
  },
  async "quem desliga na conta vazia continua desligado ao abrir de novo"(x){
    const {device,enter,play,until,server}=x,a=await device("celular",phone);await enter(a,"bia");await until(a,()=>/^Ligada\. /.test(accountSync.says()));await a.evaluate(()=>openSync());await a.locator(".sync-switch").click();
    await until(a,()=>/Desligada/.test(accountSync.says()));await a.evaluate(()=>closeSocialDialog());await play(a,["e4"]);await a.reload();await a.waitForFunction(()=>typeof onlineRoom!=="undefined"&&onlineRoom.session);await a.waitForTimeout(3500);
    assert.match(await a.evaluate(()=>accountSync.says()),/Desligada/);assert.equal(await rows(server),0,"voltou a mandar sozinha");assert.equal(await a.locator("dialog[open]").count(),0);
  },
  async "a janela aberta acompanha a busca"(x){
    const {device,enter,play,answer,calm,until}=x,a=await device("celular",phone);await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    const b=await device("novo",phone);await slow(b,900);await enter(b);await b.evaluate(()=>openSync());await until(b,()=>/Buscando/.test(document.querySelector(".sync-line").textContent),null,"dizer que busca");
    assert.deepEqual(await b.evaluate(()=>[document.querySelector("#syncOn").checked,document.querySelector(".sync-delete").hidden,document.querySelector("#syncNow").hidden]),[true,true,true]);await shot(b,"janela-buscando");
    await until(b,()=>/Sincronizado agora/.test(document.querySelector(".sync-line").textContent)&&document.querySelector("#syncOn").checked&&!document.querySelector(".sync-delete").hidden,null,"a janela mudar sem reabrir");await shot(b,"janela-pronta");
  },
  async "sem servidor na chegada: diz o que houve, deixa começar e tenta de novo"(x){
    const {device,enter,play,answer,calm,until}=x,a=await device("celular",phone);await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    const b=await device("novo",phone);await door(b);let down=true;await b.route("https://testlance.supabase.co/functions/**",r=>down?r.abort("connectionreset"):r.fallback());await sign(b,"ana");
    await b.locator(".welcome-lost").waitFor();assert.equal(await b.locator("[data-welcome-path]").count(),3);await shot(b,"conta-sem-rede");down=false;await b.locator("#welcomeAgain").click();
    await until(b,()=>document.querySelector("#welcomeScreen").hidden&&H.length===1,null,"trazer depois");
  },
  async "aparelho compartilhado: o que outra pessoa fez depois da conta vazia sair não vai para ela sozinho"(x){
    const {device,enter,leave,play,until,server}=x,a=await device("celular",phone);await enter(a,"bia");await until(a,()=>/^Ligada\. /.test(accountSync.says()));await leave(a);await a.waitForFunction(()=>!onlineRoom.session);
    await play(a,["e4","e5"]);await enter(a,"bia");await a.locator("dialog[open].app-ask").waitFor();assert.equal(await a.locator("dialog[open].app-ask h2").innerText(),"Guardar seu progresso na conta?");assert.equal(await rows(server),0);
  },
  async "conta criada aqui: o progresso do aparelho vai junto, com aviso e sem pergunta"(x){
    const {device,enter,play,calm,server}=x,a=await device("celular",phone);await play(a,["e4","e5"]);await enter(a,"bia");await a.evaluate(()=>accountSync.created());await calm(a);
    assert.equal(await rows(server),1);assert.equal(await a.locator("dialog[open]").count(),0);await a.locator("#syncNotice").waitFor();await shot(a,"conta-criada");
  }
};
(async()=>{let bad=0;for(const [name,run] of Object.entries(tests)){if(only&&!name.includes(only))continue;const x=await syncDevices(),t=Date.now();try{await run(x);await x.done();console.log("PASS",name,Date.now()-t+" ms");}catch(e){bad++;console.log("FAIL",name,e.stack.split("\n").slice(0,5).join(" | "));await x.browser.close();await x.server.close();}}process.exitCode=bad?1:0;})();
