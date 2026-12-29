// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O cartão Vozes, a janela com as 16 vozes, o pacote e quem fala em cada curso.
// O motor de verdade só roda com LANCE_VOICES_PACK=pasta (os arquivos do pacote "vozes-en-1"); sem ela, um motor de mentira devolve um apito.
require("./silencio.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{frameOf}=require("./english-page.cjs"),{VOICES}=require("../app/core/voices-core.js");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",REAL=process.env.LANCE_VOICES_PACK,PACK="vozes-en-1",axe=process.env.LANCE_AXE_SOURCE,shots=process.env.LANCE_SHOTS,ok=t=>console.log("ok "+t);
const NAMES=["model.q8.gguf","tokenizer.json","config.json","engine-fast.wasm.gz","engine.wasm.gz",...VOICES.map(v=>v.name+".safetensors")];
const body=name=>REAL?fs.readFileSync(path.join(REAL,name)):Buffer.alloc(name==="model.q8.gguf"?300000:2000,name);
const LIST=()=>({"fala-en-1":{site:"fala/en-1",files:[["tokens.txt",3,"x"]]},[PACK]:{site:"vozes/en-1",files:NAMES.map(name=>{const b=body(name);return [name,b.length,crypto.createHash("sha256").update(b).digest("hex")];})}});
const FAKE=`const off=new Set();self.onmessage=({data})=>{const {id,type}=data;if(type==="stop"){off.add(id);return;}
  if(type==="say"&&/[‘’]/.test(data.text))return postMessage({id,ok:false,error:"aspa curva"});
  if(type==="say"&&/demora/.test(data.text)){let k=0;const step=()=>{if(off.has(id)||k===6)return postMessage({id,ok:true});k++;const pcm=new Float32Array(4800).fill(.2);postMessage({id,pcm});setTimeout(step,60);};return step();}
  if(type==="say"){if(/quebra/.test(data.text))return postMessage({id,ok:false,error:"x"});for(let k=0;k<6;k++){const pcm=Float32Array.from({length:1920},(_,i)=>.3*Math.sin(i/12));postMessage({id,pcm});}}
  if(type==="load"&&!data.weights.byteLength)return postMessage({id,ok:false,error:"vazio"});postMessage({id,ok:true,value:24000});};`;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async({course="english",width=384,height=832,voice=true,net={},list=LIST(),...prefs}={})=>{
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block"});
    await c.addInitScript(({course,prefs,voice})=>{
      if(!localStorage.semente){localStorage.semente=1;localStorage.lcFirstAccess='"done"';localStorage.lcCourse=JSON.stringify(course);localStorage.lcPrefs=JSON.stringify(prefs);}
      window.falou=[];Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>voice?[{lang:"en-US",name:"Google US English"}]:[],speak:u=>{window.top.falou.push([u.lang,u.text]);setTimeout(()=>u.onend?.(),20);},cancel(){},addEventListener(){}}});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{constructor(t){this.text=t;}}});
    },{course,prefs,voice});
    if(!REAL)await c.route("**/core/voices-worker.js",r=>r.fulfill({contentType:"text/javascript",body:FAKE}));
    await c.route("**/core/packs-list.js",r=>r.fulfill({contentType:"text/javascript",body:"globalThis.LancePackList="+JSON.stringify(list)}));
    await c.route("https://caiowill.github.io/**",async r=>{
      const name=path.basename(r.request().url()),headers={"access-control-allow-origin":"*"};net.asked=(net.asked||0)+1;
      if(net.mode==="ausente")return r.fulfill({status:404,headers,body:""});if(net.mode==="fora")return r.abort();
      if(net.mode==="ruim")return r.fulfill({headers,body:Buffer.alloc(body(name).length,1)});
      if(net.mode==="lento")await new Promise(d=>setTimeout(d,400));
      return r.fulfill({headers,body:body(name)}).catch(()=>{});
    });
    const p=await c.newPage();p.setDefaultTimeout(REAL?60000:15000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base);await p.waitForFunction(()=>!document.documentElement.dataset.startup);p.course=course==="english"?await frameOf(p):null;return p;
  };
  const settings=async p=>{await p.evaluate(()=>settingsPages.open("settingsVoices"));await p.locator("#settingsVoices").waitFor();};
  const pick=(p,name)=>p.locator(`[data-voice="${name}"] .voice-pick`).click();
  const current=p=>p.locator("[data-current]").evaluateAll(l=>l.map(x=>x.dataset.voice));
  const close=async(p,id="voiceEnglish")=>{await p.click("#appearanceChoiceBack");await p.waitForFunction(id=>document.activeElement.id===id,id);}; // fechar a janela também cala a amostra
  const say=(p,text,slow=0)=>p.evaluate(([text,slow])=>new Promise(done=>{window.__tocou.length=0;const t=LanceVoices.say(text,{slow,groups:["one two","three."],end:()=>done(["fim",window.__tocou.length]),fail:()=>done(["falhou"])});if(!t)done(["não"]);}),[text,slow]);
  try{
    /* o mesmo cartão nos dois cursos */
    const chess=await open({course:"chess"}),p=await open();await settings(chess);await settings(p);
    const card=page=>page.locator("#settingsVoices .voice-line").evaluateAll(l=>l.map(x=>x.innerText.replace(/\s+/g," ")));
    assert.deepEqual(await card(chess),await card(p));assert.deepEqual(await card(p),["Em português Voz do aparelho ›","Em inglês Voz do aparelho ›"]);
    assert.equal(await chess.locator("#englishSlow").count(),0);assert.equal(await p.locator("#settingsVoices #englishSlow").count(),1);
    await p.selectOption("#englishSlow","2");assert.equal(JSON.parse(await p.evaluate(()=>top.bigSaved.get("lcEnglish"))).slow,2);await p.selectOption("#englishSlow","1");
    ok("um cartão só, nos dois cursos, e Voz devagar no inglês");

    /* português: só a voz do aparelho */
    await p.click("#voicePortuguese");assert.equal(await p.locator(".voice-row").count(),1);assert.equal(await p.locator("#appearanceChoiceTitle").innerText(),"Voz em português");
    await p.click(".voice-play");assert.deepEqual((await p.evaluate(()=>window.falou)).at(-1)?.[0],"pt-BR");
    await close(p,"voicePortuguese");ok("em português, a do aparelho");

    /* inglês: 16 vozes, na ordem, com amostra que não usa a rede */
    const net={},e=await open({net});await settings(e);await e.click("#voiceEnglish");
    assert.deepEqual(await e.locator(".voice-row").evaluateAll(l=>l.map(x=>x.dataset.voice)),["",...VOICES.map(v=>v.name)]);
    assert.deepEqual(await e.locator(".voice-list h3").allInnerTexts(),["Femininas","Masculinas"]);assert.deepEqual(await current(e),[""]);
    for(const v of VOICES){await e.click(`[data-voice="${v.name}"] .voice-play`);await e.waitForFunction(()=>document.querySelector("[data-playing]")&&window.__tocou.length);await e.evaluate(()=>window.__tocou.length=0);}
    assert.equal(await e.locator("[data-playing]").count(),1);await e.click('[data-voice="Spencer"] .voice-play');assert.equal(await e.locator("[data-playing]").count(),0);
    assert.equal(net.asked||0,0,"a amostra vem no app");assert.deepEqual(await current(e),[""],"ouvir não escolhe");ok("16 amostras tocam e param, sem internet e sem escolher");

    /* o tamanho que a tela diz é o da lista de verdade */
    require("../app/core/packs-list.js");const total=Math.round(LancePackList[PACK].files.reduce((n,f)=>n+f[1],0)/1e6),r=await open({list:LancePackList});
    await settings(r);await r.click("#voiceEnglish");await pick(r,"Zoey");assert(total>50);assert((await r.locator(".voice-pack p").innerText()).includes(total+" MB"));
    await r.waitForFunction(()=>{const x=getComputedStyle(document.querySelector(".voice-pack p"));return x.textAlign==="center"&&x.textAlignLast==="center";});await r.context().close();

    /* escolher sem o pacote: oferece; desistir devolve o lugar */
    await pick(e,"Miles");assert.match(await e.locator(".voice-pack").innerText(),/As 16 vozes vêm em um pacote só, de \d+ MB/);assert.equal(net.asked||0,0,"nada baixa sem pedir");
    await e.click('[data-pack="later"]');assert.equal(await e.locator(".voice-pack").count(),0);assert.equal(await e.evaluate(()=>document.activeElement.closest("[data-voice]").dataset.voice),"Miles");
    for(const [mode,text] of [["ausente",/ainda não estão disponíveis/],["fora",/internet caiu/],["ruim",/com defeito/]]){net.mode=mode;await pick(e,"Miles");await e.click('[data-pack="start"]');await e.locator('.voice-pack [role="alert"]').waitFor();assert.match(await e.locator(".voice-pack").innerText(),text);assert.deepEqual(await current(e),[""]);
      assert.equal(await e.locator('[data-pack="start"]').count(),mode==="ausente"?0:1);await e.click('[data-pack="later"]');}
    ok("sem pacote: explica, não baixa sozinho e diz o que houve");

    /* baixar, pausar, continuar e já ficar escolhida */
    net.mode="lento";await pick(e,"Miles");await e.click('[data-pack="start"]');await e.locator(".voice-bar").waitFor();
    if(!REAL){await e.click('[data-pack="pause"]');await e.locator('[data-pack="start"]').waitFor();await e.click('[data-pack="start"]');}
    net.mode="";await e.waitForFunction(()=>LanceVoices.on());await e.waitForFunction(()=>document.querySelector('[data-voice="Miles"][data-current]'));
    assert.deepEqual(await current(e),["Miles"]);assert.match(await e.locator("#voiceNote").innerText(),/Miles é a voz em inglês/);
    await pick(e,"Freya");assert.deepEqual(await current(e),["Freya"],"as outras já vieram");await close(e);
    assert.deepEqual((await card(e))[1],"Em inglês Freya ›");ok("baixa, pausa, continua, escolhe e troca sem baixar de novo");

    /* falar */
    for(const slow of [0,1,2]){const [how,sounds]=await say(e,"One two three.",slow);assert.equal(how,"fim");assert(sounds>0);}
    await e.evaluate(()=>{LanceVoices.say("One two three four five six seven.");LanceVoices.stop();});ok("normal, devagar e bem devagar");
    // Music of another app: it goes down when the voice starts and comes back when it ends or is stopped.
    await e.evaluate(()=>{window.__vez=[];window.LanceSpeaker={...window.LanceSpeaker,talk:on=>window.__vez.push(on)};});await say(e,"One two three.");
    let turns=await e.evaluate(()=>window.__vez.splice(0));assert.equal(turns[0],true);assert.equal(turns.at(-1),false);
    await e.evaluate(()=>{window.__tocou.length=0;LanceVoices.say("One two three four five six seven.");});await e.waitForFunction(()=>window.__vez.length);await e.evaluate(()=>LanceVoices.stop());
    turns=await e.evaluate(()=>window.__vez);assert.equal(turns.at(-1),false);ok("a música de outro app abaixa enquanto a voz fala");
    if(!REAL){assert.equal((await say(e,"I don’t know."))[0],"fim","a aspa curva dos livros chega reta ao motor");
      /* parada no meio, a frase não fica guardada pela metade: na outra vez toca inteira (6 pedaços de 0,2 s) */
      const long=await e.evaluate(async()=>{LanceVoices.say("Esta demora.");await new Promise(r=>setTimeout(r,150));LanceVoices.stop();await new Promise(r=>setTimeout(r,100));const t=performance.now();await new Promise(end=>LanceVoices.say("Esta demora.",{end}));return performance.now()-t;});
      assert(long>1100,"a frase parada volta inteira: "+Math.round(long)+" ms");ok("aspa curva e frase parada no meio");}
    await e.evaluate(()=>{window.falou.length=0;window.__tocou.length=0;deviceVoice.say("The knight takes the pawn. It is a good move.","en");});await e.waitForFunction(()=>window.__tocou.length);
    assert.equal(await e.evaluate(()=>window.falou.length),0);await e.evaluate(()=>{deviceVoice.stop();deviceVoice.say("O cavalo toma o peão.","pt-BR");});
    assert.deepEqual((await e.evaluate(()=>window.falou)).at(-1),["pt-BR","O cavalo toma o peão."]);ok("no xadrez, o que está em inglês usa a voz escolhida e o português continua na do aparelho");
    await e.reload();await e.waitForFunction(()=>!document.documentElement.dataset.startup);const f=await frameOf(e);await e.waitForFunction(()=>LanceVoices.on());
    await e.evaluate(()=>{window.falou.length=0;window.__tocou.length=0;});
    await f.evaluate(()=>{const b=document.createElement("button");b.dataset.a="say";b.dataset.x="Good morning.";document.querySelector(".en-main").append(b);b.click();});
    await e.waitForFunction(()=>window.__tocou.length);assert.equal(await e.evaluate(()=>window.falou.length),0);ok("depois de reabrir, os botões do curso falam com ela");
    if(!REAL){
      await f.evaluate(()=>{const b=document.createElement("button");b.dataset.a="say";b.dataset.x="quebra";document.querySelector(".en-main").append(b);b.click();});
      await e.waitForFunction(()=>window.falou.some(x=>x[1]==="quebra"));ok("se o motor falha, a voz do aparelho lê");
    }
    await e.reload();await e.waitForFunction(()=>!document.documentElement.dataset.startup);await e.waitForFunction(()=>LanceVoices.on());

    /* apagar em dois toques */
    await settings(e);await e.click("#voiceEnglish");await e.click('[data-pack="erase"]');assert.match(await e.locator('[data-pack="erase"]').innerText(),/^Apagar \d+ MB\? Toque de novo$/);
    await e.click('[data-pack="erase"]');await e.waitForFunction(()=>document.querySelector('[data-voice=""][data-current]'));assert.equal(await e.evaluate(()=>LanceVoices.on()),false);assert.equal(await e.locator('[data-pack="erase"]').count(),0);
    assert.deepEqual(await say(e,"One."),["não"]);ok("apagar pede confirmação e volta para a voz do aparelho");

    /* aparelho sem voz: escolher aqui faz o passo Ouvir aparecer */
    const mute=await open({voice:false});await settings(mute);assert.equal(await mute.locator("#englishSlow").count(),0);
    await mute.click("#voiceEnglish");await pick(mute,"Zoey");await mute.click('[data-pack="start"]');await mute.waitForFunction(()=>LanceVoices.on());await close(mute);
    await mute.locator("#englishSlow").waitFor();ok("aparelho sem voz em inglês passa a ouvir");

    /* tamanhos, línguas e leitura de tela */
    for(const size of [{width:320,height:640,textSize:"extra",appearance:"dark",language:"es"},{width:384,height:832,language:"en"},{width:800,height:1280},{width:1280,height:800,textSize:"large"},{width:740,height:360}]){
      const s=await open(size);await settings(s);await s.click("#voiceEnglish");await pick(s,"Lottie");
      const bad=await s.evaluate(()=>{const d=document.querySelector("#appearanceChoiceDialog"),r=d.getBoundingClientRect(),out=[];if(d.scrollWidth>d.clientWidth+1||r.left<0||r.right>innerWidth)out.push("janela");
        for(const x of d.querySelectorAll("button,strong,small,.voice-manner,p")){const b=x.getBoundingClientRect();if(!b.width||x.id==="voiceNote")continue;if(b.left<r.left-1||b.right>r.right+1)out.push(x.className+x.textContent.slice(0,20));if(x.tagName==="BUTTON"&&(b.height<44||b.width<44))out.push("pequeno "+x.className);}
        return out;});assert.deepEqual(bad,[],JSON.stringify(size));
      if(shots)await s.screenshot({path:shots+"/vozes-"+size.width+".png"});
      if(axe){await s.addScriptTag({path:axe});const v=await s.evaluate(async()=>(await axe.run("#appearanceChoiceDialog",{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(v=>v.id+" "+v.nodes[0].target));assert.deepEqual(v,[],JSON.stringify(size));}
      await close(s);if(shots){await s.evaluate(()=>document.querySelector("#settingsVoices").scrollIntoView());await s.screenshot({path:shots+"/cartao-"+size.width+".png"});}
      await s.context().close();
    }
    ok("320 a 1280, três línguas, escuro, letra grande e leitor de tela");
    assert.deepEqual(errors,[]);console.log("Vozes no navegador: aprovado"+(REAL?", com o motor de verdade.":"."));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
