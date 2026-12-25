// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O aviso do dia concluído: quando aparece, uma vez por dia, um só com a medalha, quem desligou não vê, e a mesma caixa do aviso de conquista em todas as telas.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(size={width:390,height:844},more={})=>{
    const context=await browser.newContext({viewport:size,serviceWorkers:"block",locale:"pt-BR",hasTouch:true,...more}),page=await context.newPage();page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    await page.evaluate(()=>selectTab("aprender"));
    return {context,page,day:page.locator("#studyDayNotice"),medal:page.locator("#recognitionNotice"),lesson:()=>page.evaluate(()=>recordTraining("puzzles")),
      past:(from,count)=>page.evaluate(([from,count])=>{const days={};for(let i=from;i<from+count;i++){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);const m=Math.floor(d/6e4);days[trainingDate(d)]=[1,m,m,Math.round(-d.getTimezoneOffset()/15)];}studyDays.keep({v:1,days});},[from,count])};
  };
  try {
    {const {context,page,day,lesson}=await open(); // o primeiro dia, uma vez só, e o toque abre o Perfil
      await lesson();await day.waitFor();assert.match(await day.innerText(),/Dia concluído\s+Primeiro dia\. Amanhã continua\./);assert.equal(await day.getAttribute("role"),"status");assert.equal(await day.locator("[data-done]").count(),1);
      await day.locator(".app-notice-open").click();assert.equal(await page.evaluate(()=>tab),"profile");await page.locator("#playerProfile [data-study-days]").waitFor();
      await page.evaluate(()=>LanceShell.studied());await lesson();await page.waitForTimeout(2600);assert.equal(await day.count(),0,"uma vez por dia");await context.close();}
    {const {context,page,day,lesson,past}=await open(); // espera a janela fechar, depois some sozinho
      await past(1,2);await page.evaluate(()=>{const d=document.createElement("dialog");d.id="naFrente";document.body.append(d);d.showModal();});await lesson();await page.waitForTimeout(2300);assert.equal(await day.count(),0,"não aparece por cima de uma janela");
      await page.evaluate(()=>naFrente.close());await day.waitFor();assert.match(await day.innerText(),/3 dias seguidos\. É o seu recorde\./);assert.equal(await day.locator("[data-today] .icon").evaluate(e=>getComputedStyle(e).animationName),"study-day-in");await page.waitForFunction(()=>document.querySelector("#studyDayNotice [data-today] .icon").getBoundingClientRect().width>12);await day.waitFor({state:"detached",timeout:9000});await context.close();}
    {const {context,page,day,past}=await open(); // no inglês, com o recorde maior que a sequência
      await past(4,5);await past(1,1);await page.evaluate(()=>selectTab("english"));await page.waitForFunction(()=>appShell.ready());await page.evaluate(()=>LanceShell.studied());await day.waitFor();assert.match(await day.innerText(),/2 dias seguidos\.(?! É)/);
      await day.locator(".app-notice-close").click();await day.waitFor({state:"detached"});assert.equal(await page.evaluate(()=>tab),"english");await context.close();}
    {const {context,page,day,medal,lesson,past}=await open(); // no sétimo dia, só a medalha
      await past(1,6);await lesson();await medal.waitFor();assert.match(await medal.innerText(),/Nova conquista/);await medal.locator(".app-notice-close").click();await page.waitForTimeout(2500);assert.equal(await day.count(),0,"um aviso só");await context.close();}
    {const {context,page,day,lesson}=await open(); // quem desligou a comemoração
      await page.evaluate(()=>recognitionTransaction(recognitionPlace(),data=>{data.celebrate=false;return {changed:true,result:null};}));await lesson();await page.waitForTimeout(2600);assert.equal(await day.count(),0);await context.close();}
    console.log("Aviso do dia: primeira lição, espera, inglês, medalha e desligado.");
    // Lado a lado com o aviso de conquista: a mesma caixa, no mesmo lugar, e as bolinhas do Perfil.
    const sizes=[["estreito",320,640],["em-pe",390,844],["deitado",844,390],["tablet",820,1180],["tablet-deitado",1280,800]];
    await Promise.all([0,1,2].map(async worker=>{
      const {context,page,day,medal,past}=await open(undefined,{reducedMotion:"reduce"});await past(1,3);
      const look=node=>node.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),t=getComputedStyle(e.querySelector("strong")),b=getComputedStyle(e.querySelector(".app-notice-body")),c=e.querySelector(".app-notice-close").getBoundingClientRect();
        return {left:r.left,top:r.top,width:r.width,right:r.right-c.right,radius:s.borderRadius,shadow:s.boxShadow,back:s.backgroundColor,border:s.border,title:[t.fontSize,t.fontWeight,t.color],body:[b.fontSize,b.color],close:c.width,bar:getComputedStyle(e.querySelector(".app-notice-line")).height};});
      for (const [index,[name,width,height,textSize,language,appearance]] of sizes.flatMap(size=>[["normal","pt-BR","light"],["normal","en","dark"],["extra","es","light"],["extra","pt-BR","dark"]].map(more=>[...size,...more])).entries()) if (index%3===worker) {
        const at=[name,textSize,language,appearance].join(" ");await page.setViewportSize({width,height});
        await page.evaluate(([language,appearance,textSize])=>{Object.assign(prefs,{language,appearance,textSize});applyPrefs();selectTab("aprender");selectTab("profile");},[language,appearance,textSize]);
        const dots=node=>node.locator(".study-days-week").evaluate(w=>{const i=[...w.querySelectorAll("i")].map(x=>x.getBoundingClientRect()),d=w.querySelector("[data-done] i"),m=d.firstElementChild.getBoundingClientRect(),s=getComputedStyle(d);return {html:w.outerHTML,color:s.backgroundColor,ink:getComputedStyle(d.firstElementChild).stroke,size:i.map(r=>r.width),round:i.every(r=>Math.abs(r.width-r.height)<=.5),gaps:i.slice(1).map((r,k)=>r.left-i[k].right),mark:m.width/d.getBoundingClientRect().width};});
        await page.evaluate(()=>renderRecognitionNotice([{id:"dias-semana"}],recognitionPlace()));await medal.waitFor();const first=await look(medal);if(photos)await page.screenshot({path:`${photos}/${name}-${textSize}-${language}-${appearance}-conquista.png`});await medal.locator(".app-notice-close").click();await medal.waitFor({state:"detached"});await page.waitForTimeout(280);
        await page.evaluate(()=>{const days=JSON.parse(localStorage.lcDays);const d=new Date();delete days.days[trainingDate(d)];localStorage.lcDays=JSON.stringify(days);studyDays.done("chess");});await day.waitFor({timeout:8000});
        assert.deepEqual(await day.evaluate(e=>[e,e.querySelector("[data-today] .icon")].map(x=>getComputedStyle(x).animationName)),["none","none"],at+": sem movimento para quem pediu menos");assert((await day.locator("[data-today] .icon").boundingBox()).width>12,at+": o certinho de hoje aparece");
        assert.deepEqual(await look(day),first,at+": a caixa é a mesma");
        const here=await dots(day),card=await dots(page.locator("#playerProfile [data-study-days]"));for(const key of ["html","color","ink"])assert.equal(here[key],card[key],at+": bolinhas iguais às do Perfil, "+key);
        assert(here.round&&Math.max(...here.gaps)-Math.min(...here.gaps)<=1&&Math.min(...here.gaps)>=2&&here.size[0]>=26&&Math.abs(here.mark-.56)<.06,at+": "+JSON.stringify(here));
        const over=await day.evaluate(e=>{const r=e.getBoundingClientRect(),nav=document.getElementById("appNav").getBoundingClientRect(),out=[...e.querySelectorAll("strong,.app-notice-body,.study-days-week,i,.icon")].some(x=>{const b=x.getBoundingClientRect();return b.left<r.left||b.right>r.right||b.top<r.top||b.bottom>r.bottom;}),menu=nav.width&&nav.top>innerHeight/2&&r.bottom>nav.top;return {out,menu,wide:document.documentElement.scrollWidth>innerWidth};});
        assert.deepEqual(over,{out:false,menu:false,wide:false},at);
        if(photos)await page.screenshot({path:`${photos}/${name}-${textSize}-${language}-${appearance}-dia.png`});
        await day.locator(".app-notice-close").click();await day.waitFor({state:"detached"});await page.waitForTimeout(280);
      }
      await context.close();
    }));
    assert.deepEqual(errors,[]);console.log("Aviso do dia: a mesma caixa da conquista em "+sizes.length*4+" combinações de tela, letra, idioma e cor.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
