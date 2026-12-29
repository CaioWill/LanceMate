// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
/* Som do curso: cada efeito na sua hora, a voz depois dele, silêncio enquanto a pessoa ouve, as duas chaves, e a leitura que nunca entrega a resposta. */
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{studied}=require("./english-states.cjs"),{inCourse,courseSettings}=require("./english-page.cjs");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",S=require("../app/core/english-sound.js").NOTES;
const COUNT=Object.fromEntries(Object.entries(S).map(([k,l])=>[k,l.length*2])),NAME=k=>Object.keys(COUNT).find(x=>S[x][0][0]===k);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(ses,change={},voice=true)=>{
    const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block"}),d={...studied(),began:true,...change};
    if(ses)d.ses={title:"Prova",at:Date.now(),i:0,hit:{},add:0,res:[],st:"ask",try:0,...ses};
    await c.addInitScript(([d,voice])=>{
      if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=d;localStorage.lcCourse='"english"';}
      window.__fez=[];const note=(k,v)=>window.__fez.push([k,v,performance.now()]);
      const start=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){note("nota",this.frequency.value);return start.apply(this,a);};
      if(voice)window.LanceVoice={disponivel:()=>true,falar(t){note("voz",t);},parar(){}};
    },[JSON.stringify(d),voice]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(EN);if(ses)await p.locator('[data-a=focus]').first().click();await p.locator(ses?".en-bar":".en-hero").waitFor();
    /* o que tocou desde a última pergunta: efeitos pelo nome, e o que a voz disse, na ordem */
    return p;
  };
  const heard=async(p,wait=700)=>{await p.waitForTimeout(wait);const l=await p.evaluate(()=>window.__fez.splice(0)),out=[];let i=0;
      while(i<l.length){if(l[i][0]==="voz"){out.push("voz: "+l[i++][1]);continue;}const k=NAME(l[i][1]);assert.ok(k,"nota desconhecida "+l[i][1]);const n=l.slice(i,i+COUNT[k]);assert.ok(n.length===COUNT[k]&&n.every(x=>x[0]==="nota"),k+" veio inteiro");i+=COUNT[k];const v=l[i];if(v?.[0]==="voz"&&k!=="toque")assert.ok(v[2]-n[0][2]>=Math.max(...S[k].map(x=>x[1]+x[2]))*1000,"a voz esperou o efeito "+k);out.push(k);}
      return out;
  };
  const shut=p=>p.context().close();
  const put=async(p,text)=>{for(const w of text.replace(/[.?!,]/g,"").split(" "))await p.locator(".en-tiles:not(.en-drop) button:not(.used)").filter({hasText:new RegExp("^"+w.replace(/['’]/g,"['’]")+"$","i")}).first().click();};
  const model=(p,id)=>p.evaluate(id=>window.EnglishPoints.units.flatMap(window.EnglishPoints.sentences).find(s=>s.id===id).model,id);
  try{
    // Montar: a palavra tocada faz o som e é lida; devolver só faz o som; acertar toca e lê a frase
    let p=await open({items:[{k:"new",id:"1.A1",m:"montar"},{k:"new",id:"1.A2",m:"montar"}]});const m=await model(p,"1.A1");
    await heard(p);const tile=p.locator(".en-tiles:not(.en-drop) button:not(.used)").first(),w=(await tile.textContent()).trim();
    await tile.click();assert.deepEqual(await heard(p),["toque","voz: "+w]);
    await p.locator(".en-drop button").click();assert.deepEqual(await heard(p),["toque"]);
    await put(p,m);await heard(p);await p.locator("#enNext").click();
    assert.deepEqual(await heard(p,1200),["acerto","voz: "+m]);
    // as duas chaves: valem na hora, ficam guardadas, e o que foi escrito não se perde
    await p.locator("#enNext").click();assert.deepEqual(await heard(p),[],"passar para a próxima não faz som");
    const snd=p.locator("[data-a=som]"),pop=p.locator(".en-pop");
    await snd.click();assert.equal(await snd.getAttribute("aria-expanded"),"true");
    await p.locator("[data-som=ler]").uncheck();await tile.click();assert.equal(await pop.count(),0,"tocar fora fecha");assert.deepEqual(await heard(p),["toque"]);
    await snd.click();await p.locator("[data-som=fx]").uncheck();assert.deepEqual(await heard(p),[]);
    await p.keyboard.press("Escape");assert.equal(await pop.count(),0);assert.equal(await p.evaluate(()=>document.activeElement.dataset.a),"som","o foco volta para o botão");assert.equal(await p.locator(".en-bar").count(),1,"voltar fecha só a caixa");
    await tile.click();assert.deepEqual(await heard(p),[],"tudo desligado, nada toca");
    assert.deepEqual(await p.evaluate(()=>{const d=JSON.parse(top.bigSaved.get("lcEnglish"));return [d.fx,d.ler];}),[0,0]);
    // as mesmas chaves em Configurações
    const cfg=await courseSettings(p);assert.equal(await cfg.locator("#englishEffects").isChecked(),false);assert.equal(await cfg.locator("#englishReads").isChecked(),false);
    await cfg.locator("#englishEffects").check();await cfg.locator("#englishReads").check();
    assert.deepEqual(await p.evaluate(()=>{const d=JSON.parse(top.bigSaved.get("lcEnglish"));return ["fx" in d,"ler" in d];}),[false,false]);await shut(p);

    // Quase lá: outro som, e a voz não lê a frase
    p=await open({items:[{k:"new",id:"1.A1",m:"escrever"}]});await p.locator("#ans").fill("banana banana");await heard(p);await p.locator("#enNext").click();
    assert.deepEqual((await heard(p)).filter(x=>x!=="quase"),[]);await shut(p);

    // Ouvir: enquanto a voz fala nada toca por cima, e escolher uma opção não lê a opção
    const hear=await (async()=>{const p=await open();const id=await p.evaluate(()=>window.EnglishPoints.units.find(u=>u.id===JSON.parse(top.bigSaved.get("lcEnglish")).unit).H.find(x=>!x.say).id);await shut(p);return id;})();
    p=await open({items:[{k:"hear",id:hear},{k:"hear",id:hear}]});await heard(p,900);
    await p.locator("[data-a=say]").first().click();await p.locator(".en-opt").first().click();
    let l=await heard(p);assert.equal(l.length,1);assert.match(l[0],/^voz: /,"só a voz: nem toque por cima, nem a opção lida");
    await p.locator("#enNext").click();l=await heard(p);assert.ok(l.length===1&&/^(acerto|quase)$/.test(l[0]),"resultado sem ler a resposta: "+l);
    await p.locator("#enNext").click();await shut(p);

    // Cartão: a opção é lida, o fim da sessão tem o seu som
    const id=await (async()=>{const p=await open();const id=await p.evaluate(()=>window.EnglishIndex.find(u=>u.id===JSON.parse(top.bigSaved.get("lcEnglish")).unit).words[0]);await shut(p);return id;})();
    p=await open({items:[{k:"card",id}]},{cards:{[id]:{lv:2,due:0,n:2,err:0}}});await heard(p);const en=await p.evaluate(id=>window.EnglishPoints.words.find(w=>w.id===id).en,id);
    await p.locator("#ans").fill(en);await p.locator("#enNext").click();assert.deepEqual(await heard(p,1200),["acerto","voz: "+en]);
    await p.locator("#enNext").click();assert.deepEqual(await heard(p,1200),["fim"]);await shut(p);
    p=await open({items:[{k:"card",id}]},{cards:{[id]:{lv:1,due:0,n:1,err:0}}});await heard(p);const opt=p.locator(".en-opt").first(),read=(await opt.textContent()).trim();
    await opt.click();assert.deepEqual(await heard(p),["toque","voz: "+read]);await shut(p);

    // Sem voz no aparelho: os efeitos seguem, sem erro
    p=await open({items:[{k:"new",id:"1.A1",m:"montar"}]},{},false);await heard(p);await p.locator(".en-tiles:not(.en-drop) button").first().click();assert.deepEqual((await heard(p)).filter(x=>!/^voz/.test(x)),["toque"]);await shut(p);
    assert.deepEqual(errors,[]);
    console.log("Som do curso: efeitos na hora certa, voz depois do efeito, silêncio ao ouvir, chaves guardadas e nenhuma resposta entregue.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
