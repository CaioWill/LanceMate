// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Da unidade 23 em diante: trecho ouvido com pergunta de sentido e escrita livre, inclusive ao fechar o app no meio.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{inCourse}=require("./english-page.cjs"),{said:foot,choose}=require("./english-ui.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const URL=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(size,items,unit)=>{
    const c=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:"block"});
    await c.addInitScript(({items,unit})=>{if(!localStorage.t_seed){localStorage.t_seed=1;localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcEnglish",JSON.stringify({v:2,began:true,unit,ses:{title:"Unidade",items,at:Date.now(),i:0,hit:{},add:0,res:[],st:"ask",try:0}}));}
      window.falas=[];window.LanceVoice={disponivel:()=>true,falar:t=>window.falas.push(t),pausado:t=>window.falas.push(t),parar(){}};},{items,unit});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));await p.goto(URL);await go(p);return p;
  };
  const go=async p=>{await p.locator(".en-hero button").first().click();await p.locator(".en-foot,.en-bar,h1").first().waitFor();};
  const D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish"))),tap=(p,a)=>p.locator(`[data-a=${a}]`).first().click(),fits=async(p,w)=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+": sai para o lado");
  const say=p=>p.evaluate(()=>window.falas.splice(0));
  try{
    const probe=await open({width:390,height:844},[{k:"free",id:"23.F"}],"23");
    const units=await probe.evaluate(()=>EnglishIndex.map(u=>u.id).filter(id=>+id>22));await probe.context().close();
    for(const u of units){
      const p=await open({width:u%2?390:320,height:u%2?844:600},[{k:"free",id:u+".F"}],u);
      const F=await p.evaluate(u=>{const f=EnglishPoints.units.find(x=>x.id===u).T.F;return {model:f.model,points:f.points,pt:f.pt,min:f.min};},u);
      assert((await p.locator("body").innerText()).includes(F.pt),u+": mostra o pedido");await fits(p,u);
      /* texto que não cumpre: diz qual ponto falta e deixa mudar, sem perder o que foi escrito */
      const short=["I like my house.","It is big.","It is old.","I live there."].slice(0,F.min).join(" ");await p.fill("#ans",short);await tap(p,"freecheck");
      assert.match(await foot(p),/Falta(m \d pontos| um ponto) do pedido/);assert(await p.locator(".en-pede .no").count()>0);await fits(p,u);
      await tap(p,"freeagain");assert.equal(await p.inputValue("#ans"),short);
      await p.fill("#ans",F.model);await tap(p,"freecheck");assert.match(await foot(p),/Você usou tudo o que foi pedido/);
      assert.equal(await p.locator(".en-pede .ok").count(),F.points.length);assert.match(await p.locator("body").innerText(),/Ele não sabe dizer se o texto ficou natural/);
      const d=await D(p);assert.equal(d.free[u],F.model);assert.equal(d.M.done[u+".F"].ok,true);assert(!Object.values(d.M.pts).some(x=>x.err),"escrita livre não vira erro");
      await p.context().close();
    }
    ok("escrita livre em "+units.length+" unidades: o que falta, mudar o texto, o exemplo passa");
    {const p=await open({width:390,height:844},[{k:"free",id:"23.F"}],"23");
      await p.fill("#ans","Last year I would gone to Chile. If I had gone, I would have learned more.");await tap(p,"freecheck");assert.match(await p.locator("body").innerText(),/Olhe de novo[\s\S]*Last year I would gone to Chile\./);
      await p.reload();await go(p);assert.match(await p.locator("body").innerText(),/Last year I would gone to Chile/,"fechar o app no meio não perde o texto");
      await tap(p,"freeagain");await p.locator("[data-a=reread]").click();assert(await p.locator(".en-story,[data-a=unread]").count(),"a história abre de dentro da escrita");await p.context().close();}
    ok("erro conhecido aparece, e fechar no meio não perde nada");
    /* trecho: o texto não aparece antes; depois aparecem o texto, a tradução e o porquê */
    for(const [size,u] of [[{width:390,height:844},units[0]],[{width:320,height:600},units.at(-1)]]){
      const id=u+".H2",p=await open(size,[{k:"hear",id}],u),x=await p.evaluate(id=>EnglishPoints.units.flatMap(u=>u.H).find(h=>h.id===id),id);
      if(await p.locator("[data-a=prepared]").count()){
        assert.equal(await p.locator("[data-a=hear]").count(),0);
        assert.deepEqual(await say(p),[]);
        await tap(p,"prepared");
      }
      assert(x.say,id+" é trecho");assert(!(await p.locator("body").innerText()).includes(x.say.slice(0,20)),"o trecho não aparece antes");await say(p);
      await tap(p,"say");assert.deepEqual(await say(p),[x.say]);await fits(p,id);
      await choose(p,'[data-a=hear][data-i="1"]');const t=await p.locator("body").innerText();assert(t.includes(x.say)&&t.includes(x.pt)&&t.includes(x.o[0]),"mostra o texto, a tradução e a certa");await fits(p,id);
      await p.context().close();
    }
    ok("trecho ouvido com pergunta de sentido");
    assert.deepEqual(errors,[]);console.log("Nível de adulto: aprovado.");
  }catch(e){console.error(e);process.exitCode=1;}finally{await browser.close();}
})();
