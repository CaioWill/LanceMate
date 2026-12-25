// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dias seguidos: o que conta, o que não conta, o cartão no Perfil, a simetria dele, a cópia de segurança e os três idiomas.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",locale:"pt-BR"}),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("lcDays"))),card=page.locator("#playerProfile [data-study-days]");
    // Abrir o app, ler e jogar não contam.
    await page.evaluate(()=>selectTab("aprender"));assert.equal(await page.locator("#learnMenu [data-study-days]").count(),0,"o cartão fica só no Perfil");await page.evaluate(()=>selectTab("profile"));await card.waitFor();
    assert.deepEqual(Object.keys((await saved()).days),[]);assert.match(await card.innerText(),/Faça uma lição de xadrez ou de inglês para começar/);
    // Um exercício conta, uma vez, e o cartão muda sozinho.
    assert.equal(await page.evaluate(()=>recordTraining("puzzles")),true);assert.match(await card.innerText(),/1 dia seguido\s+Hoje já contou/);
    await page.evaluate(()=>recordTraining("puzzles"));assert.equal(Object.keys((await saved()).days).length,1);
    assert.equal(await page.evaluate(()=>LanceShell.studied().first),false);assert.equal(Object.values((await saved()).days)[0][0],3,"xadrez e inglês no mesmo dia");
    // Onze dias antes: doze seguidos, medalha da semana.
    const past=(from,count)=>page.evaluate(([from,count])=>{const days={};for(let i=from;i<from+count;i++){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);const m=Math.floor(d/6e4);days[trainingDate(d)]=[1,m,m,Math.round(-d.getTimezoneOffset()/15)];}studyDays.keep({v:1,days});},[from,count]);
    await past(1,11);assert.match(await card.innerText(),/12 dias seguidos\s+Hoje já contou. É o seu recorde/);assert.equal(await card.locator("[data-done]").count(),7);
    // the mark inside a studied day never stretches it: every day is round and on the same line
    const days=await card.locator(".study-days-week i").evaluateAll(l=>l.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height,r.top].map(Math.round);}));
    assert.equal(days.length,7);for(const [width,height,top] of days){assert.equal(height,width,"dia oval");assert.equal(top,days[0][2],"dia fora da linha");}
    for(let i=0;i<80&&!(await page.evaluate(async()=>(await recognitionTransaction(recognitionPlace())).awards.some(a=>a.id==="dias-semana")));i++)await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(async()=>(await recognitionTransaction(recognitionPlace())).awards.map(a=>a.id)),["dias-semana"]);
    
    // Cópia de segurança: vai e volta igual, e um valor estragado não impede o resto.
    const before=await saved(),values=await page.evaluate(()=>Object.fromEntries(DATA_KEYS.map(key=>[key,key==="lch"?null:readSaved(key,null)])));assert.deepEqual(values.lcDays,before);
    await page.evaluate(()=>localStorage.removeItem("lcDays"));
    await page.evaluate(async values=>restoreData(validateBackupValues(values)),{...values,lcDays:{v:1,days:{...before.days,"2026-02-30":[1,0,0,0],"x":3}}});assert.deepEqual(await saved(),before);
    // Uma cópia antiga, sem os dias, traz os que os cursos já guardavam.
    const old={...values};delete old.lcDays;await page.evaluate(()=>localStorage.removeItem("lcDays"));await page.evaluate(async values=>restoreData(validateBackupValues(values)),old);assert.equal(Object.keys((await saved()).days).length,1);
    // Quem parou: o recorde fica, sem palavra de culpa. Nos três idiomas, claro e escuro, letra grande, tela pequena.
    await page.evaluate(()=>localStorage.removeItem("lcDays"));await past(5,12);await page.evaluate(()=>selectTab("profile"));
    const text=await page.locator("[data-study-days]:visible").innerText();assert.match(text,/Comece de novo quando quiser\s+Seu recorde: 12 dias\./);assert.doesNotMatch(text,/perd|falh|quebr/i);
    // Três dias soltos, para ver o certinho entre bolinhas vazias. A fileira é medida por dentro: sobra igual dos dois lados, espaço igual, o certinho no centro.
    await page.evaluate(()=>localStorage.removeItem("lcDays"));for(const from of [0,1,3])await past(from,1);
    for(const [name,width,height] of [["estreito",320,640],["em-pe",384,781],["meio",640,900],["deitado",844,390],["tablet",820,1180],["tablet-deitado",1280,800]])for(const textSize of ["normal","extra"])for(const [language,appearance] of [["pt-BR","light"],["pt-BR","dark"],["en","light"],["es","dark"]]){
      await page.setViewportSize({width,height});await page.evaluate(([language,appearance,textSize])=>{Object.assign(prefs,{language,appearance,textSize});applyPrefs();selectTab("aprender");selectTab("profile");},[language,appearance,textSize]);
      const at=[name,textSize,language,appearance].join(" "),box=await card.evaluate(e=>{const r=x=>{const b=x.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height};},week=e.querySelector(".study-days-week"),text=e.querySelector(".study-days-text");
        return {over:e.scrollWidth-e.clientWidth,page:document.documentElement.scrollWidth-innerWidth,text:e.innerText,card:r(e),words:r(text),dots:[...week.querySelectorAll("i")].map(r),marks:[...week.querySelectorAll("[data-done] i")].map(i=>[r(i),r(i.firstElementChild),getComputedStyle(i.firstElementChild).fill,getComputedStyle(i.firstElementChild).stroke,getComputedStyle(i).backgroundColor]),all:[...e.querySelectorAll("*")].map(r)};});
      assert(box.over<=0&&box.page<=0,at+" passa da tela");if(language!=="pt-BR")assert.doesNotMatch(box.text,/dias? seguidos?|Seu recorde/);
      const {card:c,dots,words}=box,left=dots[0].l-c.l,right=c.r-dots[6].r,gaps=dots.slice(1).map((d,i)=>d.l-dots[i].r);assert.equal(dots.length,7);
      if(words.b<=dots[0].t)assert(Math.abs(left-right)<=1.5,at+`: sobra ${left} de um lado e ${right} do outro`);else assert(right<=48,at+": longe da borda "+right);
      assert(Math.max(...gaps)-Math.min(...gaps)<=1&&Math.min(...gaps)>=3,at+": espaços "+gaps);for(const d of dots)assert(Math.abs(d.w-d.h)<=.5&&Math.abs(d.t-dots[0].t)<=.5&&d.w>=30,at+": bolinha torta");
      assert.equal(box.marks.length,3);for(const [i,m,fill,stroke,back] of box.marks){assert(m.w>12&&m.w<i.w&&m.h<i.h,at+": certinho de "+m.w);assert(Math.abs(m.l+m.r-i.l-i.r)<=2&&Math.abs(m.t+m.b-i.t-i.b)<=2,at+": certinho fora do centro");assert.equal(fill,"none");assert.notEqual(stroke,"none");assert.notEqual(stroke,back);}
      for(const x of box.all)assert(x.l>=c.l-.5&&x.r<=c.r+.5&&x.t>=c.t-.5&&x.b<=c.b+.5,at+": algo sai do cartão");
      if(process.env.LANCE_PHOTOS&&language==="pt-BR"){await card.scrollIntoViewIfNeeded();await page.screenshot({path:`${process.env.LANCE_PHOTOS}/dias-${name}-${textSize}-${appearance}.png`});}
    }
    // Nenhum desenho de linha solto por cima de outra tela: em qualquer lugar ele é pequeno, sem recheio e no fluxo.
    const loose=await page.evaluate(()=>{const e=document.createElement("div");document.body.append(e);e.innerHTML=learnIcon("check");const s=getComputedStyle(e.firstElementChild),r=[s.position,s.fill,s.width];e.remove();return r;});assert.deepEqual(loose,["static","none","20px"]);
    assert.deepEqual(errors,[]);console.log("Dias seguidos: lição conta, abrir não conta, cartão, medalha, cópia de segurança e três idiomas.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
