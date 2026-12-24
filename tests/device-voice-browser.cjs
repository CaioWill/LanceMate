// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que o tutor lê vai para a voz do aparelho, no idioma do texto. Em silêncio: a ponte é de mentira e só anota o pedido.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{frameOf}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",ok=text=>console.log("ok "+text);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async({language="pt-BR",android=true,voice="1"}={})=>{
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
    await context.addInitScript(({language,android,voice})=>{
      if(!localStorage.seeded){localStorage.seeded="1";localStorage.lcPrefs=JSON.stringify({language});localStorage.lcv=voice;}
      window.calls=[];
      if(android){
        // como no WebView do Android: não existe speechSynthesis, só a ponte
        delete window.speechSynthesis;delete Window.prototype.speechSynthesis;delete window.SpeechSynthesisUtterance;
        window.LanceVoice={disponivel:()=>true,falar:(text,rate)=>calls.push(["falar",text,rate]),narrar:(text,lang,rate)=>calls.push(["narrar",text,lang,rate]),parar:()=>calls.push(["parar"])};
      }else{
        const said=window.calls;Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{speak:part=>{said.push([part.text,part.lang]);setTimeout(()=>part.onend?.(),5);},cancel:()=>said.push(["cancel"]),getVoices:()=>[],addEventListener(){}}});
      }
    },{language,android,voice});
    const page=await context.newPage();page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,base);return page;
  };
  try{
    const TEXT="O cavalo pula sobre as peças. Jogue Cf3 e depois roque.";
    let page=await open();
    // o tutor de uma aula fala pela ponte, com o nome das peças por extenso
    await page.evaluate(()=>selectTab("aprender"));
    await page.evaluate(text=>{calls.length=0;msg(text);},TEXT);
    let calls=await page.evaluate(()=>calls.filter(call=>call[0]==="narrar"));
    assert.equal(calls.length,1,"um pedido de leitura");assert.equal(calls[0][2],"pt-BR");assert.match(calls[0][1],/cavalo f3/);
    assert(await page.locator(".av").evaluate(node=>node.classList.contains("talk")),"o retrato mostra que está falando");
    await page.evaluate(()=>lanceVoiceEnd(true));assert(!await page.locator(".av").evaluate(node=>node.classList.contains("talk")),"e para no fim");
    ok("o tutor do xadrez fala pela ponte do Android");
    // cada texto no seu idioma
    for(const language of ["en","es","pt-BR"]){
      await page.evaluate(language=>{calls.length=0;msg("Um texto qualquer que está escrito na tela.",false,{text:"A sentence long enough to be read aloud.",lang:language});},language);
      assert.equal(await page.evaluate(()=>calls.at(-1)[2]),language);
    }
    // desligar, trocar de tela e abrir o inglês param a leitura
    await page.evaluate(()=>{calls.length=0;tv();});assert.deepEqual(await page.evaluate(()=>calls),[["parar"]]);
    await page.evaluate(()=>{calls.length=0;tv();});assert.equal(await page.evaluate(()=>calls[0][0]),"narrar","ligar lê o que está na tela");
    await page.evaluate(()=>{calls.length=0;openShellDestination("english");});await frameOf(page);assert(await page.evaluate(()=>calls.some(call=>call[0]==="parar")));
    await page.evaluate(()=>{calls.length=0;deviceVoice.stop();});assert.deepEqual(await page.evaluate(()=>calls),[],"o que o inglês fala não é cortado pelo xadrez");
    ok("idioma de cada texto, ligar, desligar e trocar de curso");
    // texto comprido: frase por frase, sem perder nenhuma palavra
    const cut=await page.evaluate(()=>{const long=Array.from({length:60},(_,i)=>"Esta é a frase de número "+i+", com o lance 1.e4 e a nota 2.5 no meio.").join(" ");const list=deviceVoice.pieces(long);return {max:Math.max(...list.map(x=>x.length)),same:list.join(" ")===long,count:list.length};});
    assert(cut.same&&cut.max<=280&&cut.count>5,JSON.stringify(cut));
    // sem voz naquele idioma: diz uma vez o que fazer
    await page.evaluate(()=>{deviceVoice.say("Um texto para ler.","es");lanceVoiceEnd(false);});assert.match(await page.locator(".voice-missing").innerText(),/não tem voz neste idioma/);
    await page.evaluate(()=>{document.querySelector(".voice-missing").remove();deviceVoice.say("Um texto para ler.","es");lanceVoiceEnd(false);});assert.equal(await page.locator(".voice-missing").count(),0);
    ok("texto comprido e aparelho sem a voz");
    await page.context().close();
    // voz desligada: nenhum pedido
    page=await open({voice:"0"});await page.evaluate(text=>{selectTab("aprender");msg(text);},TEXT);assert.deepEqual(await page.evaluate(()=>calls),[]);await page.context().close();
    // a página do Android diz quando o inglês está na tela: teclado e microfone dependem disso
    page=await open();await page.evaluate(()=>{window.LanceFiles={...window.LanceFiles,englishOpen:on=>calls.push(["englishOpen",on])};calls.length=0;openShellDestination("english");});await frameOf(page);
    await page.evaluate(()=>openShellDestination("more"));await page.evaluate(()=>openShellDestination("english","tutor"));await page.evaluate(()=>LanceCourse.go("chess"));
    assert.deepEqual(await page.evaluate(()=>calls.filter(call=>call[0]==="englishOpen").map(call=>call[1])),[true,false,true,false]);await page.context().close();
    ok("o Android sabe quando o inglês está na tela");
    // navegador: a voz do navegador, no mesmo idioma
    page=await open({android:false});await page.evaluate(text=>{selectTab("aprender");calls.length=0;msg(text);},TEXT);
    const web=await page.evaluate(()=>calls.filter(call=>call[0]!=="cancel"));assert(web.length>=1&&web.every(call=>call[1]==="pt-BR"),JSON.stringify(web));
    await page.waitForFunction(()=>!document.querySelector(".av").classList.contains("talk"));await page.context().close();
    ok("no navegador, a voz do navegador");
    assert.deepEqual(errors,[]);console.log("Voz do aparelho: aprovado.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
