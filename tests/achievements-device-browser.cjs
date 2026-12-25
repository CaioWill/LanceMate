// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Conquistas sem conta: ganhas offline, guardadas só no aparelho, separadas da conta e juntadas só quando a pessoa pede.
// E as do curso de inglês, contadas do progresso que o curso guarda, com a janela do curso avisando a do app.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{recognitionRoutes,signRecognition,realLocalMatch}=require("./recognition-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
// Uma unidade inteira do jeito que o curso guarda, mais livro, série, fala, ligação e dias.
const course=()=>{
  const done={};for(const s of ["A","B","C","D","E"])for(let i=1;i<=20;i++)done[`c1.${s}${i}`]={ok:true,ts:1,times:1};
  for(let i=1;i<=10;i++)done[`c1.L${i}`]={ok:true,ts:1,times:1};for(const q of ["T1","T2","T3","Q1"])done[`c1.${q}`]={ok:true,ts:1,times:1};
  return {v:2,M:{done,pts:{},days:Object.fromEntries([1,2,3,4,5,6,7].map(d=>["2026-12-"+d,{n:3}]))},steps:{c1:6},cards:{bread:{lv:3,due:1},milk:{lv:1,due:1}},short:{},
    book:{b1:{done:Object.fromEntries([...Array(8)].map((_,i)=>[i,{ok:2}]))},b2:{done:{0:{ok:1}}}},serie:{s1:{done:{0:{},1:{}}}},fala:{done:{"c1.A1":1}},calls:{u:["c1"]}};
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),state=await recognitionRoutes(context,base),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    const panel=page.locator("#achievementsPage"),card=id=>panel.locator('[data-achievement="'+id+'"]'),open=async()=>{await page.evaluate(()=>{selectTab("profile");selectTab("achievements");});await panel.locator("#recognitionCatalog").click();};
    const awards=()=>page.evaluate(async()=>(await recognitionTransaction(recognitionPlace())).awards.map(a=>a.id).sort());
    const until=async wanted=>{for(let i=0;i<80;i++){if(JSON.stringify(await awards())===JSON.stringify(wanted))return;await page.waitForTimeout(50);}assert.deepEqual(await awards(),wanted);};

    // Sem conta: catálogo inteiro, o que é do servidor diz que pede uma conta, e nada vai para a rede.
    await open();assert.equal(await panel.locator(".achievement-card").count(),45);assert.match(await panel.innerText(),/Sem conta, suas conquistas ficam só neste aparelho/);
    assert.match(await card("online").innerText(),/Pede uma conta/);assert.equal(await card("online").locator("progress").count(),0);assert.equal(await panel.locator("#recognitionJoin").count(),0);
    // Celular pequeno, letra Muito grande, inglês e espanhol: nenhum botão parte palavra e nada fica em português.
    await page.setViewportSize({width:320,height:640});
    for(const language of ["en","es"]){
      await page.evaluate(language=>{Object.assign(prefs,{language,textSize:"extra"});applyPrefs();draw();},language);await open();
      assert.deepEqual(await page.evaluate(()=>{const bad=[],walk=document.createTreeWalker(document.querySelector("#achievementsPage"),NodeFilter.SHOW_TEXT);
        while(walk.nextNode()){const text=walk.currentNode;if(/Disponível/.test(text.data))bad.push(text.data);if(!text.parentElement.closest("button"))continue;
          for(const word of text.data.matchAll(/[^\s-]+/g)){const range=document.createRange();range.setStart(text,word.index);range.setEnd(text,word.index+word[0].length);if(new Set([...range.getClientRects()].map(box=>Math.round(box.top))).size>1)bad.push(word[0]);}}
        return [...new Set(bad)];}),[],language);
    }
    await page.evaluate(()=>{Object.assign(prefs,{language:"pt-BR",textSize:"normal"});applyPrefs();draw();});await page.setViewportSize({width:390,height:844});await open();
    // Uma partida de verdade, sem internet, conta e é comemorada uma vez.
    await context.setOffline(true);await realLocalMatch(page);await until(["primeiro"]);await open();await page.locator("#recognitionNotice").waitFor();await context.setOffline(false);
    assert.match(await card("primeiro").innerText(),/Concluída/);await page.locator("#recognitionNotice .app-notice-close").click();
    await panel.locator("#recognitionCollection").click();await panel.locator("#recognition-avatar-dama").click();await panel.locator("#recognition-avatar-dama[aria-pressed=true]").waitFor();
    assert.equal(await page.evaluate(()=>rewardOwned("avatar:dama")),true);assert.equal(await page.evaluate(()=>rewardOwned("avatar:torre")),false);
    assert.deepEqual(state.calls,[],"sem conta, nenhuma pergunta ao servidor");

    // O curso guarda na janela dele; a do app ouve, confere e dá as que já foram feitas. As outras mostram o quanto falta.
    await page.evaluate(()=>new Promise(done=>{const frame=document.createElement("iframe");frame.src="raw/lancemate-monogram.svg";frame.id="fakeCourse";frame.onload=done;document.body.append(frame);}));
    await page.evaluate(saved=>document.querySelector("#fakeCourse").contentWindow.localStorage.setItem("lcEnglish",JSON.stringify(saved)),course());
    // Days from before the record come in when the app opens, syncs or restores a copy: the same call as those three.
    await page.evaluate(()=>studyDays.adopt());
    await until(["dias-semana","en-dias","en-ligacao","en-livro","en-unidade","primeiro"]);await open();
    assert.match(await card("en-meio").innerText(),/1 de 29/);assert.match(await card("en-frases").innerText(),/100 de 500/);assert.match(await card("en-palavras").innerText(),/1 de 200/);assert.match(await card("en-serie").innerText(),/2 de 6/);assert.match(await card("en-livro").innerText(),/Concluída/);
    await panel.locator('[data-achievement-category="english"]').click();assert.equal(await panel.locator(".achievement-card").count(),10);await panel.locator('[data-achievement-category="all"]').click();
    // Progresso estragado ou de outra versão não derruba a tela.
    for(const bad of ["{","null",'{"v":2,"M":null,"cards":[1],"book":3}','{"v":9}']){await page.evaluate(text=>localStorage.setItem("lcEnglish",text),bad);await open();}
    assert.deepEqual(await awards(),["dias-semana","en-dias","en-ligacao","en-livro","en-unidade","primeiro"]);

    // Com a conta aberta: começa vazia, oferece juntar, junta uma vez e não oferece de novo. O aparelho continua com as dele.
    await signRecognition(page,"a",true);await open();assert.equal(await panel.locator(".achievement-hero progress").getAttribute("value"),"0");
    assert.deepEqual(await awards(),[]);await panel.locator("#recognitionJoin").click();await panel.locator("#recognitionJoin").waitFor({state:"detached"});
    assert.deepEqual(await awards(),["dias-semana","en-dias","en-ligacao","en-livro","en-unidade","primeiro"]);await open();assert.equal(await panel.locator("#recognitionJoin").count(),0);
    await page.evaluate(()=>{onlineRoom.session=null;});await open();assert.match(await panel.innerText(),/ficam só neste aparelho/);assert.equal((await awards()).length,6);
    await signRecognition(page,"b",true);await open();assert.equal(await panel.locator("#recognitionJoin").count(),1);assert.deepEqual(await awards(),[],"a outra conta não recebe nada sem pedir");
    // Com a conta aberta e sem internet (ou com a rede caindo no meio): conta no aparelho, e a conta recebe quando a pessoa juntar.
    await page.evaluate(()=>{onlineRoom.session=null;});await signRecognition(page,"a",true);await open();assert.equal(await panel.locator("#recognitionJoin").count(),0);
    await page.evaluate(()=>{window.midway=recognitionBegin("study-task","task:garfo:meio");recognitionTouch(midway);});await context.setOffline(true);await page.waitForTimeout(200);
    assert.deepEqual(await page.evaluate(async()=>{recognitionTouch(midway);return [await recognitionFinish(midway,["garfo"],{correct:true}),await recognitionTask("garfo","sem-rede-1","puzzle"),await recognitionTask("garfo","sem-rede-1","puzzle"),await recognitionTask("garfo","sem-rede-2","puzzle")];}),[true,true,false,true]);
    await context.setOffline(false);await page.waitForFunction(()=>navigator.onLine);await open();await panel.locator("#recognitionCatalog").waitFor();assert(!(await awards()).includes("garfo"));await panel.locator("#recognitionJoin").click();await panel.locator("#recognitionJoin").waitFor({state:"detached"});assert((await awards()).includes("garfo"));
    assert.deepEqual(errors,[]);console.log("Conquistas no aparelho: sem conta, sem internet, do inglês e juntadas à conta só a pedido.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
