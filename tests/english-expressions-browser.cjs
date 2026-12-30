// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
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
    await click("start");
    const cases=[
      ["m45:sun","sun","the morning sun",1],
      ["m41:grape","grapes","a bunch of grapes",1],
      ["m112:pay-back","pay back","pay me back tomorrow",2],
      ["m126:tell-apart","tell apart","tell the twins apart",2],
      ["m135:so-far","so far","so far, so good",1],
      ["m65:may","May","in May",1]
    ];
    await p.evaluate(ids=>{
      const d=EnglishStore.data;
      for(const id of ids)d.cards[id]={lv:1,n:1,err:0,due:Date.now()+864e5};
      d.ses={title:"Cartões",items:ids.map(id=>({k:"card",id})),st:"ask",at:Date.now(),i:0,res:[],add:0,hit:{},try:0};
      EnglishStore.save();
    },cases.map(x=>x[0]));
    await p.reload();await click("focus");
    for(const [id,answer,example,blanks] of cases){
      // A sessão intercala a evocação dos quatro primeiros cartões.
      for(let i=0;i<4&&await p.locator("#ans").count();i++){
        const item=await p.evaluate(()=>{const z=EnglishStore.data.ses;return z.items[z.i].id;});
        await p.locator("#ans").fill(item.split(":")[1].replace(/-/g," "));
        await p.locator("#enNext").click();await click("next");
      }
      if(blanks===2)await raw.setViewportSize({width:760,height:360});
      const b=p.locator('[data-a=opt][data-w="'+id+'"]');
      assert.equal(await b.innerText(),answer,id);
      assert.equal(await p.locator("h1 .en-gap").count(),blanks);
      assert(!((await p.locator("h1").first().innerText()).toLowerCase().includes(answer.toLowerCase())));
      if(blanks===2)assert.match(await p.locator(".en-ptword").innerText(),/Uma parte da expressão em cada espaço/);
      assert(await p.locator("#enNext").isDisabled());
      await b.click();
      assert.equal(await p.evaluate(id=>EnglishStore.data.cards[id].lv,id),1);
      await p.locator("#enNext").click();
      assert.equal(await p.evaluate(id=>EnglishStore.data.cards[id].lv,id),2);
      assert((await p.locator(".en-main").innerText()).includes(example),id);
      await click("next");
    }
    assert.deepEqual(errors,[]);
    console.log("PASS escolha, plural, expressões separáveis, repetição parcial e progresso só após conferir.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
