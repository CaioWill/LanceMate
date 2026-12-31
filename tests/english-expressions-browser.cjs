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
    await p.waitForFunction(()=>EnglishStore.data.began); // the first unit loads after the touch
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
    // With a picture, the choosing shows no expression: it is completed in the remembering, and the answer shows it whole.
    let recalled=0;
    const recall=async()=>{
      const item=await p.evaluate(()=>{const z=EnglishStore.data.ses;return z.items[z.i].id;});
      const [,answer,example,blanks]=cases.find(x=>x[0]===item),art=await p.evaluate(id=>EnglishArt.has(id),item),level=await p.evaluate(id=>EnglishStore.data.cards[id].lv,item);
      if(art&&level===2){
        recalled++;
        assert.equal(await p.locator("h1 .en-gap").count(),blanks,item+" gap in the remembering");
        assert(!((await p.locator("h1").first().innerText()).toLowerCase().includes(answer.toLowerCase())),item+" the answer is not given");
      }
      await p.locator("#ans").fill(answer); // what fills the gap is accepted in its own form, like the plural
      await p.locator("#enNext").click();
      if(art&&level===2)assert((await p.locator(".en-main").innerText()).includes(example),item+" expression on the answer");
      if(art&&level===2)assert.equal(await p.evaluate(id=>EnglishStore.data.cards[id].lv,item),3,item+" accepted");
      await click("next");
    };
    for(const [id,answer,example,blanks] of cases){
      // A sessão intercala a evocação dos quatro primeiros cartões.
      for(let i=0;i<8&&await p.locator("#ans").count();i++)await recall();
      if(blanks===2)await raw.setViewportSize({width:760,height:360});
      const b=p.locator('[data-a=opt][data-w="'+id+'"]');
      // Com desenho, a escolha mostra só a imagem e a palavra; sem desenho, a expressão com lacuna.
      const art=await p.evaluate(id=>EnglishArt.has(id),id);
      assert.equal(await b.innerText(),art?id.split(":")[1]:answer,id);
      assert.equal(await p.locator("h1 .en-gap").count(),art?0:blanks,id);
      assert.equal(await p.locator(".en-ask .en-ptword").count(),art?0:1,id);
      if(!art)assert(!((await p.locator("h1").first().innerText()).toLowerCase().includes(answer.toLowerCase())));
      if(!art&&blanks===2)assert.match(await p.locator(".en-ptword").innerText(),/Uma parte da expressão em cada espaço/);
      assert(await p.locator("#enNext").isDisabled());
      await b.click();
      assert.equal(await p.evaluate(id=>EnglishStore.data.cards[id].lv,id),1);
      await p.locator("#enNext").click();
      assert.equal(await p.evaluate(id=>EnglishStore.data.cards[id].lv,id),2);
      assert((await p.locator(".en-main").innerText()).includes(example),id);
      await click("next");
    }
    for(let i=0;i<20&&await p.locator("#ans").count();i++)await recall();
    assert(recalled>=2,"picture cards remembered with the gap: "+recalled);
    const alone=async mode=>{
      await p.evaluate(mode=>{const d=EnglishStore.data;d.cardMode=mode;d.cards["m41:grape"]={lv:2,n:2,err:0,due:Date.now()};
        d.ses={title:"Cartões",items:[{k:"card",id:"m41:grape"}],st:"ask",at:Date.now(),i:0,res:[],add:0,hit:{},try:0};EnglishStore.save();},mode);
      await p.reload();await click("focus");
      assert.equal(await p.locator("h1 .en-gap").count(),1,"gap "+mode);
    };
    // A mistake shows the whole expression too.
    await alone("");await p.locator("#ans").fill("zzz");await p.locator("#enNext").click();
    assert((await p.locator(".en-main").innerText()).includes("a bunch of grapes"),"expression on the answer of a mistake");
    // Turning the card instead of writing: the gap is on the front.
    await alone("virar");await click("flip");
    assert.deepEqual(errors,[]);
    console.log("PASS escolha com imagem ou lacuna, plural, expressões separáveis, repetição parcial e progresso só após conferir.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
