// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O inglês e as conquistas de dois aparelhos com a mesma conta, com o servidor local: juntam sozinhos, e no meio de uma lição nada muda.
const assert=require("node:assert/strict"),{syncDevices,phone,tablet}=require("./sync-devices.cjs");
(async()=>{
  const x=await syncDevices(),{device,enter,answer,calm,until,server}=x;
  const save=v=>writeSaved("lcEnglish",v),done=page=>page.evaluate(()=>Object.keys(readSaved("lcEnglish",null).M.done).sort());
  const progress=(id,word)=>({v:2,began:true,unit:"2",slow:2,reports:[],cards:{[word]:{lv:3,due:9,n:4,err:1}},steps:{1:6},quiz:{},extra:{},M:{v:2,pts:{},done:{[id]:{ok:true,ts:10,times:1}},log:[],hist:{},n:1,back:{},days:{}}});
  const a=await device("celular",phone,save,progress("1.A1","milk")),b=await device("tablet",tablet,save,progress("1.A2","bread"));
  // Dois aparelhos com inglês feito, sem partida nenhuma: o primeiro é perguntado se quer guardar, o segundo, de quem é.
  await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await answer(b,"Este progresso é seu?","É meu, juntar");await calm(b);
  await until(a,()=>Object.keys(readSaved("lcEnglish",null).M.done).length===2,null,"o inglês do tablet");assert.deepEqual(await done(a),["1.A1","1.A2"]);assert.deepEqual(await done(b),["1.A1","1.A2"]);assert.equal(await a.evaluate(()=>readSaved("lcEnglish",null).slow),2);
  // Com o curso aberto no celular, o que chega aparece sem recarregar
  await a.evaluate(async()=>{openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));document.querySelector("#englishFrame").contentWindow.stamp=1;});
  await until(b,()=>accountSync.state().line,null,"linha");await until(a,()=>accountSync.state().line,null,"linha");
  const more=(page,id)=>page.evaluate(id=>{const v=readSaved("lcEnglish",null);v.M.done[id]={ok:true,ts:Date.now(),times:1};writeSaved("lcEnglish",v);syncTouch("english");},id);
  await more(b,"1.A7");const ms=await until(a,()=>{const w=document.querySelector("#englishFrame").contentWindow;return w.EnglishStore.data.M.done["1.A7"]&&w.stamp===1;},null,"a lição do tablet no curso aberto");
  // No meio de uma lição nada entra; quando ela acaba, entra
  await a.frameLocator("#englishFrame").locator("[data-a=focus]").first().click();await a.waitForFunction(()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.busy());
  await more(b,"1.A8");await until(a,()=>accountSync.state().waiting,null,"esperando a lição");assert(!(await done(a)).includes("1.A8"),"mexeu no meio da lição");
  await a.evaluate(()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.back());await until(a,()=>Boolean(readSaved("lcEnglish",null).M.done["1.A8"]),null,"depois da lição");
  // Uma série aberta também viaja: na 1.3.0 a conta recusava o inglês inteiro de quem abria uma
  await b.evaluate(()=>{const v=readSaved("lcEnglish",null);v.estudo={friends:{seen:1,done:{0:{ok:3}}}};v.M.done["1.A9"]={ok:true,ts:Date.now(),times:1};writeSaved("lcEnglish",v);syncTouch("english");});
  await until(a,()=>readSaved("lcEnglish",null).estudo?.friends?.done?.[0]?.ok===3&&Boolean(readSaved("lcEnglish",null).M.done["1.A9"]),null,"a série");
  assert.deepEqual(server.log.filter(l=>l.status!==200).map(l=>l.type+l.status),[],"o servidor recusou algo");
  await x.done();console.log("PASS inglês na conta: junta sozinho, curso aberto em "+(ms/1000).toFixed(1)+" s, espera a lição acabar, séries");process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
