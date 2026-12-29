// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O dia concluído é contado dentro da página: no resumo do estudo, no fim da lição de inglês ou, depois de um puzzle, no alto de Aprender.
// Uma vez por dia, sem cobrir nada, com hoje escrito, e sai quando a pessoa muda de tela. Com a medalha do dia, só a medalha. Quem desligou não vê.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(size={width:390,height:844},more={})=>{
    const context=await browser.newContext({viewport:size,serviceWorkers:"block",locale:"pt-BR",hasTouch:true,...more}),page=await context.newPage();page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    await page.evaluate(()=>{selectTab("aprender");openLearn("home");});
    return {context,page,day:page.locator("#studyDayStrip"),medal:page.locator("#recognitionNotice"),lesson:()=>page.evaluate(()=>recordTraining("puzzles")),
      past:(from,count)=>page.evaluate(([from,count])=>{const days={};for(let i=from;i<from+count;i++){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);const m=Math.floor(d/6e4);days[trainingDate(d)]=[1,m,m,Math.round(-d.getTimezoneOffset()/15)];}studyDays.keep({v:1,days});},[from,count])};
  };
  try {
    {const {context,page,day,lesson}=await open(); // o primeiro dia, uma vez só, e não acompanha a pessoa
      await lesson();await day.waitFor();assert.match(await day.innerText(),/Dia concluído\s+Primeiro dia\. Amanhã continua\./);assert.equal(await day.getAttribute("role"),"status");assert.equal(await day.locator("[data-done]").count(),1);
      assert.equal(await day.locator("[data-today]").innerText(),"hoje");assert.equal(await page.locator("#studyDayNotice").count(),0,"nada flutua");
      await page.evaluate(()=>renderLearnMenu());assert.equal(await day.count(),1,"a tela redesenhada por outra causa não apaga o dia");
      await page.evaluate(()=>openLearn("openings"));assert.equal(await day.count(),0);const back=page.locator("#screenBack, #learnHome").filter({visible:true}).first();await back.click();
      await page.waitForFunction(()=>learnSection==="home");assert.equal(await day.count(),0,"quem já viu não vê de novo na volta");
      await page.evaluate(()=>LanceShell.studied());await lesson();await page.waitForTimeout(1200);assert.equal(await day.count(),0,"uma vez por dia");await context.close();}
    {const {context,page,day,lesson,past}=await open(); // terminou em outra tela: espera a pessoa chegar a Aprender
      await past(1,2);await page.evaluate(()=>openLearn("puzzles"));await lesson();await page.waitForTimeout(1200);assert.equal(await day.count(),0,"não cobre o exercício");
      await page.evaluate(()=>openLearn("home"));await day.waitFor();assert.match(await day.innerText(),/3 dias seguidos\. É o seu recorde\./);assert.equal(await day.locator("[data-today] .icon").evaluate(e=>getComputedStyle(e).animationName),"study-day-in");await context.close();}
    {const {context,page,day}=await open(); // um puzzle de verdade, e a volta pelo botão do aparelho até Aprender: antes, o dia se dava por visto escondido
      await page.evaluate(()=>{openLearn("puzzles");startPuzzle({id:"dia",fen:"6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",rating:900,total:1,tree:{a1a8:null},theme:"backRankMate"});});
      for(const at of ["a1","a8"])await page.locator('#board [data-square="'+at+'"]').click();await page.locator("#boardCard[open]").waitFor();await page.waitForTimeout(500);
      for(let n=0;n<4&&!await page.evaluate(()=>learnSection==="home"&&!document.body.dataset.focusView);n++){await page.evaluate(()=>window.lanceNativeBack());await page.waitForTimeout(300);}
      await day.waitFor();await page.evaluate(()=>openLearn("openings"));await page.evaluate(()=>openLearn("home"));assert.equal(await day.count(),0,"visto uma vez, não volta");await context.close();}
    {const {context,page,day,past}=await open(); // no resumo de um estudo
      await past(1,2);await page.evaluate(()=>openGuide("ending","escada"));await page.waitForFunction(()=>studio?.guide);await page.evaluate(()=>{studio.guide.right=4;guideFinish();});await day.waitFor();
      assert.equal(await day.evaluate(e=>Boolean(e.closest("[data-day-strip]").nextElementSibling?.matches(".guide-actions"))),true,"acima dos botões do resumo");await page.evaluate(()=>{contextualBack()||openLearn("home");});await page.waitForTimeout(300);assert.equal(await day.count(),0);await context.close();}
    {const {context,page,past}=await open(); // no inglês, com o recorde maior que a sequência
      await past(4,5);await past(1,1);await page.evaluate(()=>selectTab("english"));await page.waitForFunction(()=>appShell.ready());const frame=await(await page.waitForSelector("#englishFrame")).contentFrame(),day=frame.locator("#studyDayStrip");
      await frame.locator("[data-a=start]").first().click();await frame.locator(".en-hero").waitFor();await page.evaluate(()=>LanceShell.studied());await day.waitFor();assert.match(await day.innerText(),/2 dias seguidos\.(?! É)/);
      await page.locator("#appNav [data-part=tutor]").click();await day.waitFor({state:"detached"});await page.locator("#appNav [data-part=aprender]").click();await frame.locator(".en-hero").waitFor();assert.equal(await day.count(),0);await context.close();}
    {const {context,page,day,medal,lesson,past}=await open(); // no sétimo dia, só a medalha
      await past(1,6);await lesson();await medal.waitFor();assert.match(await medal.innerText(),/Nova conquista/);assert.equal(await day.count(),0,"um aviso só");await context.close();}
    {const {context,page,day,lesson}=await open(); // quem desligou a comemoração
      await page.evaluate(()=>recognitionTransaction(recognitionPlace(),data=>{data.celebrate=false;return {changed:true,result:null};}));await lesson();await page.waitForTimeout(1500);assert.equal(await day.count(),0);await context.close();}
    console.log("Dia concluído: primeira lição, outra tela, resumo, inglês, medalha e desligado.");
    const sizes=[["estreito",320,568],["em-pe",390,844],["deitado",844,390],["tablet",820,1180],["computador",1280,800]];
    await Promise.all([0,1].map(async worker=>{
      const {context,page,day,past}=await open(undefined,{reducedMotion:"reduce"});await past(1,3);
      for (const [index,[name,width,height,textSize,language,appearance]] of sizes.flatMap(size=>[["normal","pt-BR","light"],["normal","en","dark"],["extra","es","light"],["extra","pt-BR","dark"]].map(more=>[...size,...more])).entries()) if (index%2===worker) {
        const at=[name,textSize,language,appearance].join(" ");await page.setViewportSize({width,height});
        await page.evaluate(([language,appearance,textSize])=>{Object.assign(prefs,{language,appearance,textSize});applyPrefs();selectTab("profile");selectTab("aprender");openLearn("home");
          const days=JSON.parse(localStorage.lcDays);delete days.days[trainingDate(new Date())];localStorage.lcDays=JSON.stringify(days);studyDays.done("chess");},[language,appearance,textSize]);await day.waitFor();
        const seen=await day.evaluate(e=>{const r=e.getBoundingClientRect(),dots=[...e.querySelectorAll("i")].map(x=>x.getBoundingClientRect()),names=[...e.querySelectorAll(".study-days-week span")].map(x=>{const g=document.createRange();g.selectNodeContents(x.lastChild);return g.getBoundingClientRect();}),mark=e.querySelector("[data-today] .icon").getBoundingClientRect(),
          over=x=>{const b=x?.getBoundingClientRect();return b&&b.width&&b.bottom>r.top+1&&b.top<r.bottom-1&&b.right>r.left&&b.left<r.right;};
          return {round:dots.every(d=>Math.abs(d.width-d.height)<=.6&&Math.abs(d.top-dots[0].top)<=.6),size:dots[0].width,mark:mark.width,move:getComputedStyle(e.querySelector("[data-today] .icon")).animationName,out:[...dots,...names].some(b=>b.left<r.left||b.right>r.right||b.bottom>r.bottom),
            close:names.slice(1).some((b,i)=>b.left<names[i].right+1),head:over(document.querySelector("#appHeader"))||over(document.querySelector("#learnMenu .learnhead")),wide:document.documentElement.scrollWidth>innerWidth};});
        assert(seen.round&&seen.size>=20&&seen.mark>9,at+" "+JSON.stringify(seen));assert.deepEqual([seen.out,seen.close,seen.head,seen.wide,seen.move],[false,false,false,false,"none"],at);
        if(photos)await page.screenshot({path:`${photos}/dia-${name}-${textSize}-${language}-${appearance}.png`});
      }
      await context.close();
    }));
    assert.deepEqual(errors,[]);console.log("Dia concluído: "+sizes.length*4+" combinações, sem cobrir o cabeçalho.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
