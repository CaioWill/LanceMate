// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos com a mesma conta juntam o inglês, no banco local com a proposta 032.
const assert=require("node:assert/strict"),{syncDevices}=require("./sync-devices.cjs");
(async()=>{
  const {db,ana,errors,state,propose,device,row,note,says,join,again,reopen,fits,names,close}=await syncDevices("english");
  try{
    const own=page=>page.evaluate(()=>readSaved("lcEnglish",null)),save=x=>writeSaved("lcEnglish",x);
    const progress=(id,word,extra={})=>({v:2,began:true,unit:"2",slow:2,reports:[],cards:{[word]:{lv:3,due:9,n:4,err:1}},steps:{1:6},quiz:{},extra:{},M:{v:2,pts:{},done:{[id]:{ok:true,ts:10,times:1}},log:[],hist:{},n:1,back:{},days:{}},...extra});
    const phone=await device("celular",{width:360,height:740},save,progress("1.A1","milk")),tablet=await device("tablet",{width:1280,height:800},save,progress("1.A2","bread"));
    // O servidor ainda não tem a novidade: a linha não aparece, e o resto da janela é o mesmo
    assert.equal(await row(phone).count(),0);assert.equal(await phone.locator("[data-sync-group]").count(),4);assert.equal(await note(phone),"");
    await propose("032_english_progress.sql");
    for(const page of [phone,tablet]){await reopen(page);await row(page).waitFor();assert.match(await row(page).innerText(),/^Inglês\s*só neste aparelho$/);}
    // Sem internet: o aparelho continua inteiro, e depois junta do mesmo jeito
    state.off=true;await phone.locator("[data-sync-group=english]").check();await phone.locator("#syncUpload").click();await phone.waitForFunction(()=>{const t=document.querySelector(".account-sync-dialog .social-status").textContent;return t&&!t.includes("Consultando");});
    assert.doesNotMatch(await note(phone),/Pronto/);assert.deepEqual(Object.keys((await own(phone)).M.done),["1.A1"]);assert.equal(await phone.locator("#syncUpload").isEnabled(),true);state.off=false;
    await join(phone);assert.match(await row(phone).innerText(),/iguais/);assert.equal(await phone.locator("[data-sync-group=english]").isDisabled(),true);
    // O outro aparelho grava bem no meio: o app lê de novo e junta os três. Receber faz o mesmo que enviar.
    state.between=async()=>{const now=(await db.query("select payload,revision from public.english_progress")).rows[0];now.payload.M.done["1.A9"]=[1,30,1];
      await db.query("select public.lance_english_sync($1,'englishWrite',$2,$3)",[ana,now.revision,now.payload]);};
    await again(tablet);assert.match(await row(tablet).innerText(),/os dois se juntam, nada se apaga/);
    await join(tablet,"Pronto","#syncDownload");assert.deepEqual(Object.keys((await own(tablet)).M.done).sort(),["1.A1","1.A2","1.A9"]);
    // Com o curso aberto neste aparelho: ele não grava o antigo por cima, e mostra o que chegou
    await phone.evaluate(()=>{appShell.load();return new Promise(ok=>appShell.whenReady(ok));});await again(phone);await join(phone);
    await phone.waitForFunction(()=>appShell.ready()&&document.querySelector("#englishFrame").contentWindow.EnglishStore?.data?.M?.done?.["1.A2"]);
    assert.equal(await phone.evaluate(()=>document.querySelector("#englishFrame").contentWindow.EnglishStore.data.cards.bread.lv),3);
    const a=await own(phone),b=await own(tablet);assert.deepEqual(Object.keys(a.M.done).sort(),Object.keys(b.M.done).sort());assert.deepEqual(Object.keys(a.cards).sort(),["bread","milk"]);assert.equal(a.slow,2);
    for(const page of [phone,tablet])await fits(page);
    // Apagar vale para os dois cursos, com um botão só, e o aparelho fica como estava
    await phone.locator("#syncDelete").click();await says(phone,"Cópia apagada");
    assert.equal(Object.keys((await own(phone)).M.done).length,3);assert.deepEqual((await db.query("select payload from public.english_progress")).rows[0].payload,{});assert.equal(await phone.locator("#syncDelete").count(),0);
    await names(phone,{en:"English",es:"Inglés"});
    assert.deepEqual(errors,[]);console.log("PASS inglês na conta: servidor antigo, sem internet, dois aparelhos ao mesmo tempo, apagar, três línguas");
  }finally{await close();}
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
