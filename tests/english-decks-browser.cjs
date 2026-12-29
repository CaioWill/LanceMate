// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Cartões por assunto: a lista, um baralho novo, a sessão de cinco, a volta para o baralho, o que já foi visto, e as telas em celular e tablet.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{inCourse}=require("./english-page.cjs"),{choose}=require("./english-ui.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",axe=process.env.LANCE_AXE_SOURCE,shots=process.env.LANCE_SHOTS,ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(viewport,seed={},prefs={})=>{
    const c=await browser.newContext({viewport,hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});
    await c.addInitScript(([seed,prefs])=>{if(!localStorage.t){localStorage.t=1;localStorage.lcCourse='"english"';localStorage.lcFirstAccess='"done"';localStorage.lcPrefs=JSON.stringify(prefs);localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"c5",...seed});}},[seed,prefs]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));await p.goto(EN);await p.locator(".en-hero").waitFor();
    await p.app.locator("#appNav [data-part=cartoes]").click();await p.locator("[data-a=assuntos]").click();await p.locator("[data-a=assunto]").first().waitFor();return {p,c};
  };
  try{
    const {p,c}=await open({width:384,height:781});
    assert.equal(await p.locator("[data-a=assunto]").count(),await p.evaluate(()=>EnglishSubjects.length));
    await p.locator("[data-a=assunto][data-u=comida]").click();await p.locator("[data-a=assuntonovas]").waitFor();assert.equal(await p.locator(".en-grid .en-mini").count(),0);assert.match(await p.locator(".en-main").innerText(),/Comece por cinco/);
    await p.locator("[data-a=assuntonovas]").click();await p.locator("[data-a=cardnew]").waitFor();await p.waitForFunction(()=>JSON.parse(top.bigSaved.get("lcEnglish")).ses);
    // cada palavra nova volta na mesma sessão: conhecer, reconhecer, lembrar
    const now=()=>p.evaluate(()=>{const D=JSON.parse(top.bigSaved.get("lcEnglish")),Z=D.ses,id=Z?.items[Z.i]?.id;return {st:Z?.st,id,lv:D.cards[id]?.lv||0,i:Z?.i};});let z;
    for(let k=0;k<80&&(z=await now()).st&&z.st!=="end";k++){
      if(z.st==="fb")await p.locator("[data-a=next]").click();else if(z.lv===0)await p.locator("[data-a=cardnew]").click();else if(z.lv===1)await choose(p,`.en-opt[data-w="${z.id}"]`);
      else{await p.locator("#ans").fill(await p.evaluate(id=>{const w=EnglishPoints.words.find(w=>w.id===id),g=document.querySelector(".en-gap");if(!g)return w.en;const pt=document.querySelector(".en-pt+p").textContent,s=EnglishPoints.units.flatMap(u=>u.S).find(s=>s.pt===pt&&s.w.includes(id));return s.model.match(new RegExp(w.re.source,"i"))[0].toLowerCase();},z.id));await p.locator("[data-a=checkcard]").click();}
      await p.waitForFunction(z=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses;return !Z||Z.i!==z.i||Z.st!==z.st;},z);
    }
    assert.equal(z.st,"end","a sessão termina");
    await p.locator("[data-a=finish]").first().click();await p.locator(".en-grid .en-mini").first().waitFor();
    assert.equal(await p.locator(".en-grid .en-mini").count(),5,"as cinco aparecem no baralho");assert.match(await p.locator(".en-main").innerText(),/Comida e cozinha/);
    const seen=await p.evaluate(()=>Object.entries(JSON.parse(top.bigSaved.get("lcEnglish")).cards).filter(([,o])=>o.lv>0).map(([id])=>id));
    assert.deepEqual(await p.evaluate(l=>l.filter(id=>!EnglishSubjects[0].w.includes(id)),seen),[]);
    ok("baralho novo: cinco palavras do assunto, e a sessão volta para ele");
    await p.locator(".en-grid .en-mini").first().click();await p.waitForFunction(()=>!document.querySelector(".en-grid"));await p.evaluate(()=>lanceNativeBack());await p.locator(".en-grid .en-mini").first().waitFor();
    await p.evaluate(()=>lanceNativeBack());await p.locator("[data-a=assunto]").first().waitFor();assert.match(await p.locator("[data-u=comida]").innerText(),/5 de \d+/);
    await p.evaluate(()=>lanceNativeBack());await p.locator("[data-a=assuntos]").waitFor();await c.close();ok("voltar: cartão, baralho, lista, Cartões");
    for(const [w,h,textSize,appearance] of [[384,781,"normal","light"],[320,640,"extra","dark"],[781,384,"normal","dark"],[800,1280,"large","light"]]){
      const cards=Object.fromEntries("kitchen cup plate bottle apple orange eat drink".split(" ").map((id,i)=>[id,{lv:1+i%4,due:9e12,n:2,err:0}])),a=await open({width:w,height:h},{cards},{textSize,appearance}),n=[w,textSize,appearance].join("-");
      const tidy=async t=>{const bad=await a.p.evaluate(()=>{const m=document.querySelector(".en-main"),out=[];if(m.scrollWidth>m.clientWidth+1)out.push("rola de lado");for(const b of document.querySelectorAll("button")){const r=b.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>innerWidth+1)out.push("fora: "+b.innerText);if(Math.min(r.width,r.height)<43.5)out.push("pequeno: "+(b.ariaLabel||b.innerText));}return out;});assert.deepEqual(bad,[],n+" "+t);
        if(axe){await a.p.addScriptTag({path:axe});assert.deepEqual(await a.p.evaluate(async()=>(await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(v=>v.id+" "+v.nodes[0].target)),[],n+" "+t);}if(shots)await a.p.app.screenshot({path:`${shots}/assuntos-${t}-${n}.png`});};
      await tidy("lista");await a.p.locator("[data-a=assunto][data-u=comida]").click();await a.p.locator(".en-grid .en-mini").first().waitFor();await tidy("baralho");await a.c.close();
    }
    ok("lista e baralho inteiros em quatro telas");assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
