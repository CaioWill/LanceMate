// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// As vozes em português na janela Vozes e na leitura do tutor, com o motor e o baixador do Android de mentira.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{VOICES,PACK}=require("../app/core/voices-pt-core.js");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",axe=process.env.LANCE_AXE_SOURCE,shots=process.env.LANCE_SHOTS,ok=text=>console.log("ok "+text);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  /* mode: how the fake engine behaves; bridge:false is the browser; able:false is a device without memory */
  const open=async({bridge=true,able=true,ready=false,width=390,height=844,language="pt-BR",mode="",saved=null}={})=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block"});
    await context.addInitScript(({bridge,able,ready,language,mode,saved})=>{
      if (!localStorage.semente) {localStorage.semente=1;localStorage.lcFirstAccess='"done"';localStorage.lcCourse='"chess"';localStorage.lcv="1";localStorage.lcPrefs=JSON.stringify({language});if (saved) localStorage.lcVoices=JSON.stringify(saved);}
      window.device=[];window.asked=[];window.calls=[];window.mode=mode;
      Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>[],speak:part=>{window.device.push([part.lang,part.text]);setTimeout(()=>part.onend?.(),20);},cancel(){},addEventListener(){}}});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{constructor(text){this.text=text;}}});
      if (!bridge) return;
      let have=ready||localStorage.pacote==="1";
      window.LancePacks={state:id=>JSON.stringify(id==="vozes-pt-1"?{ready:have,got:have?145312462:0,running:false}:{ready:false,got:0,running:false}),pause(){},
        start(id) {window.lancePack(id,"progress",50000000);setTimeout(()=>{have=true;localStorage.pacote="1";window.lancePack(id,"done",0);},window.mode==="devagar"?1500:80);},erase() {have=false;localStorage.pacote="0";}};
      window.LanceTutorVoice={able:()=>able,open:()=>window.calls.push("abre"),close:()=>window.calls.push("fecha"),stop:()=>window.calls.push("para"),
        say(id,text,speaker,steps) {window.asked.push([text,speaker,steps]);
          const n=window.asked.length, bad=window.mode==="quebra"||window.mode==="quebra depois"&&n>1;
          setTimeout(()=>window.lanceTutorVoice(id,bad?-1:window.mode==="lento"?2000:100),window.mode==="demora"?600:30);}};
    },{bridge,able,ready,language,mode,saved});
    const sound=Buffer.alloc(8820);for (let i=0;i<4410;i++) sound.writeInt16LE(Math.round(6000*Math.sin(i/20)),2*i); // 0,1 s
    await context.route("**/voz-tutor/*",route=>route.fulfill({contentType:"application/octet-stream",body:sound}));
    const page=await context.newPage();page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));
    await page.goto(base);await page.waitForFunction(()=>!document.documentElement.dataset.startup);return page;
  };
  const card=page=>page.locator("#settingsVoices .voice-line").evaluateAll(list=>list.map(line=>line.innerText.replace(/\s+/g," ")));
  const window_=async(page,id="voicePortuguese")=>{await page.evaluate(()=>settingsPages.open("settingsVoices"));await page.locator("#settingsVoices").waitFor();await page.click("#"+id);};
  const pick=(page,name)=>page.locator(`[data-voice="${name}"] .voice-pick`).click();
  const read=(page,text)=>page.evaluate(text=>new Promise(done=>{if (!deviceVoice.say(text,"pt-BR",()=>done("fim"))) done("não");}),text);
  try {
    /* a janela: dez vozes, amostra, oferta com tamanho e regras */
    const page=await open();await window_(page);
    assert.deepEqual(await page.locator(".voice-row").evaluateAll(list=>list.map(row=>row.dataset.voice)),["",...VOICES.map(voice=>voice.name)]);
    assert.deepEqual(await page.locator(".voice-list h3").allInnerTexts(),["Femininas","Masculinas"]);
    for (const voice of VOICES) {await page.click(`[data-voice="${voice.name}"] .voice-play`);await page.waitForFunction(name=>document.querySelector("[data-playing]")?.dataset.voice===name&&window.__tocou.length,voice.name);await page.evaluate(()=>window.__tocou.length=0);}
    assert.deepEqual(await page.evaluate(()=>window.asked),[],"a amostra vem no app");
    await page.click('[data-voice="Vicente"] .voice-play');ok("dez vozes, cada uma com a sua amostra");
    await pick(page,"Lívia");const offer=page.locator(".voice-pack");assert.match(await offer.innerText(),/As 10 vozes vêm em um pacote só, de 145 MB/);
    await page.click(".voice-rules summary");assert.match(await offer.innerText(),/Supertonic 3[\s\S]*Não use para: violar a lei[\s\S]*Open RAIL-M/);
    if (axe) {await page.addScriptTag({path:axe});const found=await page.evaluate(()=>axe.run("#appearanceChoiceDialog",{runOnly:["wcag2a","wcag2aa"]}));assert.deepEqual(found.violations.map(item=>item.id),[]);}
    if (shots) await page.screenshot({path:shots+"/vozes-pt.png"});
    await page.click('[data-pack="start"]');await page.waitForFunction(()=>LanceTutorVoices.on());
    await page.locator('[data-voice="Lívia"][data-current]').waitFor();assert.equal(await page.locator("#voiceNote").innerText(),"Lívia é a voz em português.");
    await page.click("#appearanceChoiceBack");assert.deepEqual(await card(page),["Em português Lívia ›","Em inglês Voz do aparelho ›"]);
    assert.deepEqual(JSON.parse(await page.evaluate(()=>localStorage.lcVoices)),{pt:"Lívia"});ok("baixa, escolhe e mostra no cartão");

    /* a leitura: grafia certa, primeiro pedaço curto, em ordem, uma vez cada */
    await page.evaluate(()=>window.asked.length=0);
    await page.evaluate(()=>{R=R||null;speak("Cf3+ ataca a torre em d4. Procure sempre os xeques, as capturas e as ameaças antes de jogar o seu lance no tabuleiro! Depois, 80% das vezes, a coluna e fica aberta.","pt-BR");});
    await page.waitForFunction(()=>window.asked.length>=3);const said=await page.evaluate(()=>window.asked);
    assert.equal(said.map(part=>part[0]).join(" "),"Cavalo éfe três, cheque ataca a torre em dê quatro. Procure sempre os cheques, as capturas e as ameaças antes de jogar o seu lance no tabuleiro! Depois, oitenta por cento das vezes, a coluna ê fica aberta.".replace("Cavalo","cavalo"));
    assert(said[0][0].length<=80);assert(said.every(part=>part[1]===1&&part[2]===5),"a Lívia, com 5 passos");assert.deepEqual(await page.evaluate(()=>window.device),[],"o aparelho fica calado");
    assert.equal(await read(page,"Boa jogada, continue assim."),"fim");const before=await page.evaluate(()=>window.asked.length);
    assert.equal(await read(page,"Boa jogada, continue assim."),"fim");assert.equal(await page.evaluate(()=>window.asked.length),before,"a mesma frase não é feita de novo");ok("lê os lances por extenso, na voz escolhida");

    /* parar e trocar no meio */
    await page.evaluate(()=>window.mode="demora");
    const cut=await page.evaluate(()=>new Promise(done=>{let ended=0;deviceVoice.say("Esta frase vai ser cortada antes de sair.","pt-BR",()=>ended++);setTimeout(()=>{deviceVoice.stop();window.__tocou.length=0;setTimeout(()=>done([ended,window.__tocou.length,window.calls.includes("para")]),900);},100);}));
    assert.deepEqual(cut,[0,0,true],"parada, nada toca depois");
    await page.evaluate(()=>{window.mode="";window.asked.length=0;});assert.equal(await read(page,"Outra frase, agora inteira."),"fim");
    ok("parar corta na hora e a próxima frase sai normal");

    /* o português não mexe no inglês, e o inglês não apaga o português */
    assert.equal(await page.evaluate(()=>LanceVoices.on()),false);
    await page.evaluate(()=>{window.device.length=0;deviceVoice.say("The knight attacks.","en");deviceVoice.say("El caballo ataca.","es");});
    assert.deepEqual((await page.evaluate(()=>window.device)).map(part=>part[0]),["en","es"]);
    await window_(page,"voiceEnglish");assert.equal(await page.locator(".voice-row").count(),17);await pick(page,"");await page.click("#appearanceChoiceBack");
    assert.deepEqual(JSON.parse(await page.evaluate(()=>localStorage.lcVoices)),{pt:"Lívia",en:""});assert.equal((await card(page))[0],"Em português Lívia ›");
    await page.reload();await page.waitForFunction(()=>!document.documentElement.dataset.startup);await page.waitForFunction(()=>LanceTutorVoices.on());ok("cada idioma guarda a sua, também depois de fechar");

    /* fora da tela a voz para; no inglês o motor fecha e devolve a memória */
    await page.evaluate(()=>{window.mode="demora";window.calls.length=0;});
    const hidden=await page.evaluate(()=>new Promise(done=>{let ended=0;deviceVoice.say("O app sai da tela no meio desta frase.","pt-BR",()=>ended++);setTimeout(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden;window.__tocou.length=0;setTimeout(()=>done([ended,window.__tocou.length]),900);},100);}));
    assert.deepEqual(hidden,[1,0]);await page.evaluate(()=>window.mode="");
    await page.evaluate(()=>openShellDestination("english"));await page.waitForFunction(()=>window.calls.includes("fecha"));ok("fora da tela para, e no inglês o motor fecha");

    /* voltar para a do aparelho e apagar */
    await window_(page);await pick(page,"");assert.equal(await page.evaluate(()=>LanceTutorVoices.on()),false);await pick(page,"Tiago");assert.equal(await page.evaluate(()=>LanceTutorVoices.on()),true,"as outras já vieram");
    await page.click('[data-pack="erase"]');assert.match(await page.locator('[data-pack="erase"]').innerText(),/Apagar 145 MB\? Toque de novo/);await page.click('[data-pack="erase"]');
    await page.waitForFunction(()=>!LanceTutorVoices.on());assert(await page.evaluate(()=>window.calls.includes("fecha")),"a memória volta");
    await page.click("#appearanceChoiceBack");await page.evaluate(()=>window.device.length=0);assert.equal(await read(page,"Sem o pacote, lê a voz do aparelho."),"fim");assert.equal((await page.evaluate(()=>window.device)).length,1);
    await page.context().close();ok("trocar, voltar à do aparelho e apagar");

    /* a reserva: motor que falha, que falha no meio e aparelho lento demais */
    const story="Primeira frase para a voz do pacote dizer agora mesmo, com calma e sem pressa nenhuma, até o fim. Segunda frase, que o aparelho termina de ler no lugar dela, porque o motor parou no caminho.";
    for (const [mode,left] of [["quebra",/^Primeira[\s\S]*Segunda/],["quebra depois",/Segunda/]]) {
      const broken=await open({ready:true,mode,saved:{pt:"Marina"}});await broken.waitForFunction(()=>LanceTutorVoices.on());
      assert.equal(await read(broken,story),"fim");const rest=(await broken.evaluate(()=>window.device)).map(part=>part[1]).join(" ");assert.match(rest,left);
      if (mode!=="quebra") assert(!rest.includes("Primeira"),"o que já foi dito não se repete");
      assert.equal(await broken.evaluate(()=>LanceTutorVoices.on()),false);await broken.context().close();
    }
    const slow=await open({ready:true,mode:"lento",saved:{pt:"Marina"}});await slow.waitForFunction(()=>LanceTutorVoices.on());
    assert.equal(await read(slow,Array.from({length:9},(_,index)=>"Esta é a frase de número "+(index+1)+" de uma leitura comprida, que não cabe com a vizinha no mesmo pedaço.").join(" ")),"fim");const steps=(await slow.evaluate(()=>window.asked)).map(part=>part[2]);
    assert(steps.includes(4),"primeiro, menos passos");assert.equal(await slow.evaluate(()=>LanceTutorVoices.on()),false,"depois, a voz do aparelho");assert((await slow.evaluate(()=>window.device)).length>0);
    await slow.context().close();ok("falha ou lentidão: a voz do aparelho termina a leitura");

    /* onde não há motor: só a do aparelho, com a explicação */
    for (const [options,text] of [[{bridge:false},/só funcionam no app para Android/],[{able:false},/Este aparelho não consegue/]]) {
      const plain=await open({...options,saved:{pt:"Marina"}});await window_(plain);assert.equal(await plain.locator(".voice-row").count(),1);assert.match(await plain.locator(".voice-list").innerText(),text);
      assert.equal(await read(plain,"O aparelho lê como sempre."),"fim");assert.equal((await plain.evaluate(()=>window.device)).length,1);await plain.context().close();
    }
    ok("navegador e aparelho sem memória continuam como antes");

    /* larguras, temas e línguas */
    for (const [language,width,height] of [["en",320,640],["es",390,844],["pt-BR",844,390],["pt-BR",1280,800]]) {
      const wide=await open({language,width,height});await window_(wide);await pick(wide,"Henrique");await wide.click(".voice-rules summary");
      const spill=await wide.evaluate(()=>[...document.querySelectorAll("#appearanceChoiceDialog, #appearanceChoiceDialog *")].filter(item=>item.scrollWidth>item.clientWidth+1&&getComputedStyle(item).overflowX!=="visible"&&item.clientWidth>1).map(item=>item.className||item.tagName));
      assert.deepEqual(spill,[],language+" "+width);const small=await wide.locator("#appearanceChoiceDialog :is(button,summary):visible").evaluateAll(list=>list.filter(item=>item.getBoundingClientRect().height<43.5).map(item=>item.className));assert.deepEqual(small,[]);
      if (language!=="pt-BR") assert(!/Baixe uma vez|Regras de uso|Firme e expressiva/.test(await wide.locator("#appearanceChoiceDialog").innerText()),"traduzida");
      if (shots) await wide.screenshot({path:`${shots}/vozes-pt-${language}-${width}.png`});await wide.context().close();
    }
    ok("três línguas, celular estreito, deitado e computador");
    assert.deepEqual(errors,[]);console.log("PASS vozes em português");
  } finally {await browser.close();}
})().catch(error=>{console.log("FAIL "+(error.stack||error).toString().slice(0,900));process.exitCode=1;});
