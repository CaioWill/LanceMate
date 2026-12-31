// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
require("./silencio.cjs");
const {inCourse,courseSettings}=require("./english-page.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 const errors=[];
 try{
  const context=await b.newContext({viewport:{width:1280,height:800},hasTouch:true,serviceWorkers:"block"});
  const p=inCourse(await context.newPage(),{firstInk:true});
  p.setDefaultTimeout(6000);p.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
  const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
  await context.addInitScript(()=>{
   localStorage.setItem("lcCourse",'"english"');
   if(!localStorage.getItem("planSeed")){
    localStorage.setItem("planSeed","1");
    const t=Date.now();
    localStorage.setItem("lcEnglish",JSON.stringify({v:2,unit:"c1",began:true,steps:{c1:6},pen:1,cards:{student:{lv:4,n:8,run:4,due:t+86400000,err:0}},M:{v:2,done:{"c1.A1":{ok:true,ts:t,times:1}},pts:{}}}));
   }
  });
  await p.goto(base+"raw/english.html");
  const act=a=>p.locator("[data-a="+a+"]").first().click();
  await p.locator(".en-today").waitFor();
  for(const [width,height] of [[390,844],[844,390],[800,1280],[1280,800]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(180);
   assert(await p.evaluate(()=>[document.documentElement,document.querySelector(".en-main"),document.querySelector(".en-today")].every(x=>x.scrollWidth<=x.clientWidth+2)),String(width));
   if(process.env.LM_SHOTS)await p.screenshot({path:process.env.LM_SHOTS+"/today"+width+".png"});
  }
  await p.locator("[data-t=cartoes]").click();
  await act("mixwords");
  await p.locator("[data-a=reveal]").waitFor();
  assert(!(await p.locator("body").innerText()).includes("estudante"));
  await p.app.locator("dialog.app-ask").waitFor();await p.waitForTimeout(400);await p.app.getByRole("button",{name:"Agora não",exact:true}).click();await p.app.locator("dialog.app-ask").waitFor({state:"hidden"});
  await p.locator("#ans").fill("stu");await act("reveal");
  assert.equal(await p.locator("#ans").inputValue(),"stu");
  assert((await p.locator("body").innerText()).includes("estudante"));
  await p.locator("#ans").fill("student");await act("checkcard");
  const state=await p.evaluate(()=>({x:EnglishStore.card("student"),n:EnglishStore.data.ses.items.length}));
  assert.equal(state.x.lv,4);assert.equal(state.x.err,0);assert.equal(state.n,1);
  await act("next");await act("finish");
  await p.locator("[data-t=cartoes]").click();await act("mixsent");
  assert.deepEqual(await p.evaluate(()=>EnglishStore.data.ses.items.map(x=>x.id)),["c1.A1"]);
  await p.locator("#ans").fill("I am a student.");await act("check");
  await act("next");await act("finish");
  const page=await courseSettings(p);
  await page.locator("#englishPace").selectOption("20");
  assert.equal(await p.evaluate(()=>EnglishStore.data.plan.n),20);
  await page.locator("#englishDays").fill("1000");await page.locator("#englishDays").press("Tab");
  assert.equal(await p.evaluate(()=>EnglishStore.data.plan.n),5);
  // Uma palavra de apoio do ditado não pode ser ouvida ou cobrada antes de ensinada.
  await p.evaluate(()=>{
    const d=EnglishStore.data,id="c3.A1";d.unit="c3";d.tab="aprender";d.steps.c3=6;
    for(const w of EnglishPlan.words(id))d.cards[w]={lv:3,n:3,err:0,due:Date.now()+864e5};
    d.ses={title:"Frases",items:[{k:"new",id,m:"escrever"}],i:0,hit:{},add:0,res:[],st:"ask",try:0,at:Date.now()};
    EnglishStore.save();
  });
  await p.reload();await act("focus");await p.locator("[data-a=prepared]").waitFor();
  assert.match(await p.locator(".en-main").innerText(),/o'clock.*em ponto/s);
  assert.equal(await p.locator("#ans").count(),0);
  await act("prepared");await p.locator("#ans").waitFor({state:"attached"});
  assert(!await p.evaluate(()=>EnglishStore.data.M.done["c3.A1"]));
  await p.reload();await act("focus");await p.locator("#ans").waitFor({state:"attached"});
  // Uma resposta aceita pode usar outro termo. Só a forma escrita sem dica
  // reprograma o cartão vencido, sem dar crédito por montar a mesma frase.
  async function answerDue(id,word,text,how="escrever"){
   await p.evaluate(({id,word,how})=>{
    const d=EnglishStore.data;d.unit=id.split(".")[0];d.tab="aprender";d.steps[d.unit]=6;
    for(const w of EnglishPlan.words(id))d.cards[w]={lv:4,run:2,n:8,err:0,due:Date.now()+(w===word?-1:1)*864e5};
    d.ses={title:"Revisão",items:[{k:"rev",id,m:how==="montar"?how:"escrever",day:1}],i:0,hit:{},add:0,res:[],st:"ask",try:0,at:Date.now()};
    EnglishStore.save();
   },{id,word,how});
   await p.reload();await act("focus");
   if(how==="montar"){
    for(const part of text.replace(/[.?,]/g,"").split(" "))await p.locator("[data-a=tile]:not(.used)").filter({hasText:new RegExp("^"+part+"$","i")}).first().click();
   }else{
    if(how==="dica")await act("hint");
    await p.locator("#ans").fill(text);
   }
   await act("check");
   const result=await p.evaluate(w=>({card:EnglishStore.card(w),answer:EnglishStore.data.ses.fb?.state}),word);
   assert.match(result.answer,/^(certa|detalhe)$/,id+" "+how+" "+text);
   return result.card.run;
  }
  assert.equal(await answerDue("c11.A14","leave","The train left at six."),3);
  assert.equal(await answerDue("c7.A8","left","The hospital is on the left."),3);
  console.log("ok revisão de left como direção e de leave no passado");
  const near="The parents are on the bench near the playground.";
  assert.equal(await answerDue("c7.P28","near",near),3);
  assert.equal(await answerDue("c7.P28","near",near.replace("near","by")),2);
  assert.equal(await answerDue("c7.P28","near",near,"dica"),2);
  assert.equal(await answerDue("c7.P28","near",near,"montar"),2);
  assert.equal(await answerDue("c8.P62","m52:seatbelt","This seat belt is too short."),3);
  console.log("ok revisão escrita, sinônimo, dica, montagem e grafia de seat belt");
  assert.deepEqual(errors,[]);
  console.log("ok Hoje, 4 tamanhos, pista, rascunho, treinos e ritmo");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
