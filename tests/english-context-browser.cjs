// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try{
    for(const audio of [false,true]){
      const raw=await browser.newPage({viewport:{width:360,height:760},serviceWorkers:"block",hasTouch:true}),errors=[];
      raw.setDefaultTimeout(7500);
      raw.on("pageerror",e=>errors.push(e.message));
      await raw.addInitScript(audio=>{
        localStorage.setItem("lcCourse",'"english"');
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
        Object.defineProperty(window,"speechSynthesis",{value:{cancel(){},speak(u){window.spoken=u.text;},getVoices:()=>audio?[{lang:"en-US",localService:true,name:"Teste"}]:[],addEventListener(){}}});
      },audio);
      const p=inCourse(raw),button=a=>p.locator("[data-a="+a+"]").first(),saved=()=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")));
      await p.goto(base+"raw/english.html");
      const row=()=>p.locator("[data-a=maisunidade][data-s=m45]");
      await button("start").click();
      await button("frases").click();await button("maisleitura").click();
      await button("maiscena").waitFor();await button("exit").click();
      await row().click();await button("maisler").click();
      assert.equal(await p.locator(".en-player").count(),+audio);
      const before=await saved();
      for(const [width,height] of [[360,760],[760,360],[1280,800]]){
        await raw.setViewportSize({width,height});
        await p.locator("[data-a=maisresposta]").first().waitFor();
        if(width>height)await p.locator("[data-split=reading] .en-col:nth-of-type(2) .en-quiz").waitFor();
        const fits=await p.evaluate(()=>[...document.querySelectorAll(".en-livre,[data-a=maisresposta],#enNext")].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth+1));
        assert(fits,"largura "+width);
      }
      await p.locator("[data-a=maisresposta]",{hasText:"sun"}).click();
      assert.match(await p.locator(".en-note[role=status]").first().innerText(),/Leia de novo/);
      await p.locator("[data-a=maisresposta]",{hasText:"moon"}).click();
      assert.match(await p.locator(".en-note[role=status]").first().innerText(),/Isso!/);
      assert.deepEqual((await saved()).M.done,before.M.done);
      assert.deepEqual((await saved()).cards,before.cards);
      await button("maiscena").click();
      assert.equal((await saved()).ses,null,"não cobra conteúdo ainda desconhecido");
      await p.evaluate(()=>{
        const d=EnglishStore.data;
        for(const u of ["c1","c2","c3","c4"])d.steps[u]=6;
        for(const id of ["student","teacher","strong","today","blue","full","m45:sun","m45:moon","m60:tonight"])d.cards[id]={lv:3,n:3,err:0,due:Date.now()+864e5};
        EnglishStore.save();
      });
      await button("maiscena").click();
      assert.deepEqual((await saved()).ses.items.map(x=>x.id),["m45.S1","m45.S2"]);
      await p.locator("[data-a=mode][data-m=escrever]").click();
      await p.locator("#ans").fill("The sun is strong today.");
      await button("check").click();await button("next").click();
      assert.equal((await saved()).M.done["m45.S1"].ok,true);
      if(audio){
        await p.locator(".en-player").waitFor();
        assert.doesNotMatch(await p.locator(".en-main").innerText(),/moon/i);
        await p.locator(".en-player [data-a=say]").first().click();
        await p.waitForFunction(()=>/moon/i.test(window.spoken||""));
      }else assert.equal(await p.locator(".en-player").count(),0);
      await p.reload();await button("focus").click();
      assert.equal((await saved()).ses.i,1);
      await p.locator("#ans").fill("The moon is full tonight.");
      await button("check").click();await button("next").click();await button("finish").click();
      await button("exit").click();assert.match(await row().innerText(),/2 de 25 cartões · 2 de 25 frases/);
      // Cartões de duas unidades. A série deve receber só a palavra local ainda sem frase.
      await p.evaluate(()=>{
        const d=EnglishStore.data;
        for(const id of ["m45:sun","m45:sky","m67:mango"])d.cards[id]={lv:2,n:2,err:0,due:Date.now()+864e5};
        EnglishStore.save();
      });
      await p.reload();if(!await button("serie").count())await button("frases").click();await button("serie").click();
      await p.waitForFunction(()=>EnglishStore.data.ses?.items.some(i=>i.extra));
      const z=(await saved()).ses;
      assert.deepEqual(z.items.filter(i=>i.extra).map(i=>i.id),["m45.S4"]);
      // Retomar direto na aplicação extra, pular ou responder com erro.
      await p.evaluate(()=>{
        const d=EnglishStore.data;
        d.ses.i=d.ses.items.findIndex(x=>x.extra);
        d.ses.tiles=d.ses.put=null;
        EnglishStore.save();
      });
      await p.reload();await button("focus").click();
      if(!audio){
        await button("skipword").click();const d=await saved();
        assert(!d.M.done["m45.S4"]);assert.equal(d.ses.res.length,0);
      }else{
        await p.locator("[data-a=mode][data-m=escrever]").click();
        await p.locator("#ans").fill("The train is late.");await button("check").click();
        const d=await saved();
        assert.equal(d.M.done["m45.S4"].ok,false);
        assert(d.ses.items.some(it=>it.again&&it.id==="m45.S4"));
      }
      assert.deepEqual(errors,[]);await raw.close();
    }
    console.log("PASS leitura, pergunta, escrita, voz simulada e sem voz, retorno, pulo e erro na série.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
