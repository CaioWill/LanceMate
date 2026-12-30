// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Percorre as leituras pelos controles do curso e confere os cartões que o texto abre.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try{
    const raw=await browser.newPage({viewport:{width:360,height:760},serviceWorkers:"block",hasTouch:true}),errors=[];
    raw.setDefaultTimeout(10000);
    raw.on("pageerror",e=>errors.push(e.message));
    await raw.addInitScript(()=>localStorage.setItem("lcCourse",'"english"'));
    const p=inCourse(raw);
    await p.goto(base+"raw/english.html");
    const click=a=>p.locator("[data-a="+a+"]").first().click();
    await click("start");await click("frases");
    assert.equal(await p.locator("[data-a=maisleitura]").count(),2);
    await p.locator("[data-a=tab][data-t=cartoes]").click();
    await click("mais");
    const count=await p.locator(".en-path [data-a=maisum]").count();
    assert.equal(count,142);
    let terms=0;
    for(let i=1;i<=count;i++){
      if(i===48)await raw.setViewportSize({width:760,height:360});
      if(i===97)await raw.setViewportSize({width:1280,height:800});
      const id="m"+i;
      await p.locator('.en-path [data-u='+id+']').evaluate(b=>b.click());
      await p.locator("[data-a=maisler]").waitFor();
      const result=await p.evaluate(async id=>{
        const one=s=>document.querySelector(s),many=s=>[...document.querySelectorAll(s)];
        const click=a=>one("[data-a="+a+"]").click();
        const frame=()=>new Promise(ok=>requestAnimationFrame(()=>ok()));
        const {words,scene}=EnglishMore.add(id);
        click("maisler");
        const story=one(".en-livre").textContent;
        const buttons=many("[data-a=maisresposta]");
        buttons.find(b=>b.textContent.trim().toLowerCase()===scene[2]).click();
        const links=[...new Set(many(".en-livre [data-a=open]").map(b=>b.dataset.w))];
        const overflow=many(".en-livre,[data-a=maisresposta],#enNext,.en-note").some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth+1);
        for(const key of links){
          one('.en-livre [data-w="'+key+'"]').click();
          await frame();
          const w=words.find(w=>w.id===key);
          if(!one(".en-cardwrap")||!one(".en-main").textContent.toLowerCase().includes(w.en))throw Error(key+" não abriu");
          click("close");
          if(!one(".en-quiz .y")||!one(".en-note").textContent.includes(scene[4]))throw Error(key+" perdeu a resposta");
        }
        click("exit");click("exit");
        return {overflow,text:story===scene[0],links:links.length};
      },id);
      assert.deepEqual(result,{overflow:false,text:true,links:2},id+JSON.stringify(result));
      terms+=result.links;
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",count,"leituras,",terms,"cartões e retornos sem perder a resposta.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
