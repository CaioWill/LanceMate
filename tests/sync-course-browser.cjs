// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O curso aberto recebe o que veio de outro aparelho sem recarregar, e no meio de uma lição só envia. Dois aparelhos, sem servidor: a conta é um texto aqui.
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{acceptQuestions,openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict");
const base=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/").replace(/\/$/,"");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox","--mute-audio"]}),errors=[];
  const ENGINE=require("node:fs").readFileSync(__dirname+"/../app/core/account-sync.js","utf8");
  const device=async(name,viewport,id,word)=>{
    const page=await(await browser.newContext({serviceWorkers:"block",viewport})).newPage();page.on("pageerror",e=>errors.push(name+": "+e.message));
    // Só a parte do inglês: o motor, que tem os testes dele, dá lugar a um que anota quando é chamado.
    await page.route("**/core/account-sync.js",r=>r.fulfill({contentType:"text/javascript",body:ENGINE.replace("const accountSync=(","const accountSyncReal=(")+
      '\nconst accountSync={...accountSyncReal,touch:id=>(window.touched??=[]).push(id),mine:()=>Boolean(window.mineNow),run:async()=>false,arrived(){}};'}));
    await acceptQuestions(page);await openWorkspace(page,base);
    await page.evaluate(([id,word])=>{
      writeSaved("lcEnglish",{v:2,began:true,unit:"2",reports:[],cards:{[word]:{lv:3,due:Date.now()+9e8,n:4,err:1,last:Date.now()-1e6}},steps:{1:6},quiz:{},extra:{},M:{v:2,pts:{},done:{[id]:{ok:true,ts:Date.now()-1e6,times:1}},log:[],hist:{},n:1,back:{},days:{}}});
      window.touched=[];window.mineNow=false;
      const session={userId:"u1",token:"t",expiresAt:Date.now()+36e5};onlineRoom.session=session;onlineRoom.config={url:"https://testlance.supabase.co"};recognitionIssued.set(session,{project:onlineRoom.config.url,id:"u1"});
    },[id,word]);return page;
  };
  const open=page=>page.evaluate(async()=>{openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));document.querySelector("#englishFrame").contentWindow.stamp=1;});
  const course=page=>page.evaluate(()=>{const w=document.querySelector("#englishFrame").contentWindow,d=w.EnglishStore.data;return {stamp:w.stamp,done:Object.keys(d.M.done).sort(),cards:Object.keys(d.cards).sort(),saved:Object.keys(readSaved("lcEnglish",null).M.done).sort(),busy:w.EnglishCourse.busy(),ses:Boolean(d.ses),i:d.ses?.i,estudo:d.estudo?.friends?.done?.[0]?.ok,visto:d.visto>0};});
  const own=(page,id="english")=>page.evaluate(async id=>JSON.parse(JSON.stringify(await syncCourse[id].own())),id),can=page=>page.evaluate(()=>syncCourse.english.can());
  const join=(page,copy,id="english")=>page.evaluate(async([id,copy])=>JSON.parse(JSON.stringify(await syncCourse[id].join(syncCourse[id].account(copy)))),[id,copy]);
  try{
    const phone=await device("celular",{width:360,height:740},"1.A1","milk"),tablet=await device("tablet",{width:1280,height:800},"1.A2","bread");
    await open(phone);
    // 1. com o curso parado na tela, o que chegou aparece na hora, sem recarregar
    let account=await join(phone,await own(tablet)),now=await course(phone);
    assert.deepEqual([now.stamp,now.done,now.saved,now.cards,now.visto],[1,["1.A1","1.A2"],["1.A1","1.A2"],["bread","milk"],true]);
    // 2. juntar de novo não muda nada, e as duas cópias são iguais para a pessoa
    // O curso, ao desenhar, pode criar o dia de hoje ainda vazio: vai uma vez, e depois disso juntar não muda mais nada.
    let last=account,calm=0;for(let i=0;i<8&&calm<3;i++){const again=await join(phone,last);calm=await phone.evaluate(([a,b])=>syncCourse.english.same(a,b),[last,again])?calm+1:0;last=again;}
    assert.equal(calm,3,"juntar de novo não se acalma");assert.deepEqual(Object.keys(last.cards).sort(),Object.keys(account.cards).sort());
    // 3. o outro, com o curso fechado, recebe direto no guardado
    account=await join(tablet,account);assert.deepEqual(await tablet.evaluate(()=>Object.keys(readSaved("lcEnglish",null).M.done).sort()),["1.A1","1.A2"]);
    // 4. no meio de uma lição nada entra, mas o que há aqui pode ser enviado; ao sair, o motor é chamado e entra
    await phone.frameLocator("#englishFrame").locator("[data-a=focus]").first().click();
    await phone.waitForFunction(()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.busy(),null,{timeout:8000}).catch(async()=>{throw new Error("nenhuma lição abriu");});
    assert.equal(await can(phone),false);assert(await own(phone));const extra=structuredClone(account);extra.M.done["1.A7"]=[1,Date.now(),1];extra.M.estudo={friends:{seen:1,done:{0:{ok:3}}}};
    const before=await course(phone);await assert.rejects(join(phone,extra),/lição está aberta/);assert.deepEqual(await course(phone),before,"mexeu no meio da lição");
    await phone.evaluate(()=>{window.touched=[];document.querySelector("#englishFrame").contentWindow.EnglishCourse.back();});
    await phone.waitForFunction(()=>syncCourse.english.can()&&window.touched.includes("english"),null,{timeout:8000});
    await join(phone,extra);now=await course(phone);assert.deepEqual([now.stamp,now.done.includes("1.A7"),now.estudo,now.ses,now.i],[1,true,3,before.ses,before.i],"a lição pausada tem de continuar de onde parou");
    // 5. sem espaço: quem sincroniza fica sabendo que nada ficou guardado, e tenta de novo; com espaço, entra
    const full=structuredClone(extra);full.M.done["1.A8"]=[1,Date.now(),1];
    await phone.evaluate(()=>{const real=IDBObjectStore.prototype.put;window.room=()=>{IDBObjectStore.prototype.put=real;};IDBObjectStore.prototype.put=function(value,key){if(String(key).startsWith("saved:")){this.transaction.abort();throw new DOMException("cheio","QuotaExceededError");}return real.apply(this,arguments);};});
    await assert.rejects(join(phone,full),/Sem espaço/);assert.equal(await phone.evaluate(()=>bigSaved.settled()),false);
    await phone.evaluate(()=>window.room());await join(phone,full);assert.equal(await phone.evaluate(()=>bigSaved.settled()),true);assert((await course(phone)).saved.includes("1.A8"));
    // 6. recomeçar o curso, pelo botão de verdade das Configurações: o número viaja, e o outro não traz de volta
    await phone.evaluate(()=>document.querySelector("#englishFrame").contentWindow.EnglishStore.data.M.vida??null).then(v=>assert.equal(v,null));
    await phone.evaluate(()=>{const box=document.createElement("div");box.id="setBox";document.body.append(box);const draw=()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.settings(box);draw();box.querySelector("#englishReset").click();box.querySelector("#englishWipe").click();box.remove();});
    now=await course(phone);assert.deepEqual([now.done,now.saved],[[],[]]);account=await join(phone,await own(tablet));assert.deepEqual((await course(phone)).done,[],"o outro aparelho trouxe de volta o que a pessoa apagou");
    await join(tablet,account);assert.deepEqual(await tablet.evaluate(()=>Object.keys(readSaved("lcEnglish",null).M.done)),[],"o recomeço não chegou ao outro");
    // desfazer o recomeço: volta o que havia, fica o que foi feito depois, e o outro aparelho recebe tudo
    await phone.evaluate(()=>{const w=document.querySelector("#englishFrame").contentWindow;w.EnglishStore.data.M.done["2.A1"]=[1,Date.now(),1];w.EnglishStore.save();
      const box=document.createElement("div");box.id="setBox";document.body.append(box);w.EnglishCourse.settings(box);if(!/está guardado até/.test(box.innerText))throw Error(box.innerText);box.querySelector("#englishUndo").click();if(box.querySelector("#englishUndo"))throw Error("só uma vez");box.remove();});
    now=await course(phone);assert(now.done.includes("2.A1")&&now.done.length>1&&now.saved.length===now.done.length,"desfazer não trouxe: "+now.done);
    await join(tablet,await own(phone));assert.deepEqual((await tablet.evaluate(()=>Object.keys(readSaved("lcEnglish",null).M.done))).sort(),[...now.done].sort(),"o que voltou não chegou ao outro");
    // 7. conquistas: as do livro do aparelho só entram na conta quando o progresso é dela
    await phone.evaluate(()=>recognitionTransaction(recognitionOnDevice(),d=>{d.events.push({id:"1".padStart(32,"0"),source:"local-game",criteria:["primeiro"],date:100,conditions:{mode:"2p",terminal:true,plies:4,maia:0},version:1,authority:"local",state:"confirmed-local",provenance:RECOGNITION_PROOFS[1],dependencies:RECOGNITION_DEPENDENCIES["local-game"].split(",")});d.awards.push({id:"primeiro",version:1,date:100,seen:true});return {changed:true,result:null};}));
    assert.equal(await own(phone,"awards"),null,"conquista de quem ninguém confirmou foi para a conta");await phone.evaluate(()=>{window.mineNow=true;});
    const facts=await join(phone,null,"awards");assert.equal(facts.events.length,1);assert.deepEqual(await join(tablet,facts,"awards"),facts);assert.deepEqual(await join(phone,facts,"awards"),facts);
    // 8. dias
    const day=await join(tablet,await phone.evaluate(()=>studyDays.clean({v:1,days:{"2026-12-01":[1,0,0,0]}})),"days");assert(day.days["2026-12-01"],"o dia não entrou: "+JSON.stringify(day));assert(await phone.evaluate(([a,b])=>typeof syncCourse.days.same(a,b)==="boolean",[day,day]));
    assert.deepEqual(errors,[]);console.log("PASS curso aberto: entra sem recarregar, espera a lição, sem espaço não muda, conquistas só do dono, dias");
  }finally{await browser.close();}
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
