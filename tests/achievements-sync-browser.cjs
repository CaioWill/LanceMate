// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos com a mesma conta ficam com as mesmas conquistas, no banco local com a proposta 037.
const assert=require("node:assert/strict"),{syncDevices}=require("./sync-devices.cjs");
(async()=>{
  const {db,ana,errors,state,propose,device,row,note,says,join,again,reopen,fits,names,close}=await syncDevices("awards");
  try{
    // O livro de cada aparelho, gravado pela mesma função do app. Partidas têm nome próprio; exercícios têm o mesmo nome nos dois.
    const save=async facts=>{await recognitionTransaction(recognitionScope(),data=>{
      for(const [source,id,criteria,date,conditions] of facts)data.events.push({id,source,criteria,date,conditions,version:1,authority:"local",state:"confirmed-local",provenance:"issued-grant+authenticated-read+source-v1",dependencies:RECOGNITION_DEPENDENCIES[source].split(",")});
      for(const id of Object.keys(RECOGNITION_RULES)){const own=data.events.filter(e=>e.criteria.includes(id));if(own.length>=RECOGNITION_RULES[id].goal)data.awards.push({id,version:1,date:own[RECOGNITION_RULES[id].goal-1].date,seen:true});}
      return {changed:true,result:null};});};
    const game=(n,date,extra=[])=>["local-game",n.toString(16).padStart(32,"0"),["primeiro","veterano",...extra],date,{mode:"2p",terminal:true,plies:4,maia:0,...(extra.length?{speed:extra[0]}:{})}];
    const task=(kind,id,date)=>["study-task","task:"+kind+":"+id,[kind],date,{correct:true,kind:"puzzle"}];
    const own=page=>page.evaluate(async()=>{const d=await recognitionTransaction(recognitionScope());return {ids:d.awards.map(a=>a.id).sort(),events:d.events.map(e=>e.id).sort(),dates:Object.fromEntries(d.awards.map(a=>[a.id,a.date])),unseen:d.awards.filter(a=>!a.seen).map(a=>a.id),copy:JSON.stringify(canonicalSync(recognitionCopy(d)))};});
    // Celular: 3 partidas blitz e dois garfos. Tablet: 2 partidas blitz e dois garfos, um deles o mesmo do celular.
    const phone=await device("celular",{width:360,height:740},save,[game(1,100,["blitz"]),game(2,200,["blitz"]),game(3,300,["blitz"]),task("garfo","p1",150),task("garfo","p2",160)]);
    const tablet=await device("tablet",{width:1280,height:800},save,[game(4,50,["blitz"]),game(5,400,["blitz"]),task("garfo","p2",90),task("garfo","p3",170)]);
    assert.deepEqual([(await own(phone)).ids,(await own(tablet)).ids],[["primeiro"],["primeiro"]]);
    // O servidor ainda não tem a novidade: a linha não aparece, e o resto da janela é o mesmo
    assert.equal(await row(phone).count(),0);assert.equal(await phone.locator("[data-sync-group]").count(),4);assert.equal(await note(phone),"");
    await propose("037_local_awards.sql");
    for(const page of [phone,tablet]){await reopen(page);await row(page).waitFor();assert.match(await row(page).innerText(),/^Conquistas\s*só neste aparelho$/);}
    // Sem internet: nada muda aqui, e o botão continua valendo
    const before=(await own(phone)).copy;state.off=true;await phone.locator("[data-sync-group=awards]").check();await phone.locator("#syncUpload").click();await phone.waitForFunction(()=>{const t=document.querySelector(".account-sync-dialog .social-status").textContent;return t&&!t.includes("Consultando");});
    assert.doesNotMatch(await note(phone),/Pronto/);assert.equal((await own(phone)).copy,before);assert.equal(await phone.locator("#syncUpload").isEnabled(),true);state.off=false;
    await join(phone,"Pronto. As conquistas");assert.match(await row(phone).innerText(),/iguais/);assert.equal(await phone.locator("[data-sync-group=awards]").isDisabled(),true);
    // Outro aparelho grava bem no meio: o app lê de novo e nada se perde. Os dois juntos completam o que nenhum tinha sozinho.
    state.between=async()=>{const now=(await db.query("select payload,revision from public.local_awards")).rows[0];const extra=structuredClone(now.payload.events.find(e=>e.id==="task:garfo:p1"));
      extra.id="task:defesa:d1";extra.criteria=["defesa"];now.payload.events.push(extra);await db.query("select public.lance_awards_sync($1,'awardsWrite',$2,$3)",[ana,now.revision,now.payload]);};
    await again(tablet);assert.match(await row(tablet).innerText(),/os dois se juntam, nada se apaga/);await join(tablet,"Pronto","#syncDownload");
    const joined=await own(tablet);assert.deepEqual(joined.ids,["blitz","garfo","primeiro"]);assert.equal(joined.events.length,9,"nenhum feito repetido, nenhum perdido");assert(joined.events.includes("task:defesa:d1"));
    assert.deepEqual(joined.unseen.sort(),["blitz","garfo"],"o que os dois completaram juntos é novidade aqui");assert.equal(joined.dates.primeiro,50,"vale a data mais antiga");
    await again(phone);await join(phone);const other=await own(phone);assert.equal(other.copy,joined.copy,"os dois aparelhos ficam iguais");assert.deepEqual(other.unseen,[],"o outro aparelho já avisou");
    // Juntar de novo não muda nada nem grava de novo
    const writes=state.writes;for(const page of [phone,tablet]){await again(page);assert.match(await row(page).innerText(),/iguais/);}assert.equal(state.writes,writes);
    assert.equal(await phone.evaluate(()=>rewardOwned(RECOGNITION_CATALOG.find(a=>a.id==="garfo").reward)),true,"a recompensa abre no outro aparelho");
    for(const page of [phone,tablet])await fits(page);
    // Cópia estragada na conta: a janela abre, o aparelho não muda e a cópia não é trocada em silêncio
    await db.query("update public.local_awards set payload=jsonb_set(payload,'{events,0,criteria}','[\"inventada\"]')");
    await reopen(phone);await row(phone).waitFor();await join(phone,"Não deu certo agora");assert.equal((await own(phone)).copy,other.copy);
    assert.equal((await db.query("select payload->'events'->0->'criteria'->>0 c from public.local_awards")).rows[0].c,"inventada");
    // Apagar vale para tudo da conta, com um botão só, e o aparelho fica como estava. Depois o aparelho pode mandar de novo.
    await phone.locator("#syncDelete").click();await says(phone,"Cópia apagada");assert.equal((await own(phone)).copy,other.copy);
    assert.deepEqual((await db.query("select payload from public.local_awards")).rows[0].payload,{});assert.equal(await phone.locator("#syncDelete").count(),0);await join(phone);
    // As duas linhas juntas, com uma frase só no fim
    await propose("032_english_progress.sql");await phone.evaluate(()=>writeSaved("lcEnglish",{v:2,began:true,unit:"1",M:{done:{"1.A1":{ok:true,ts:10,times:1}}}}));
    await db.query("select public.lance_awards_sync($1,'awardsDelete',(select revision from public.local_awards),null)",[ana]);await reopen(phone);await row(phone).waitFor();
    await phone.locator("[data-sync-group=english]").check();await join(phone,"Pronto. O inglês e as conquistas");
    await names(phone,{en:"Achievements",es:"Logros"});
    // As telas mostram o mesmo número
    for(const page of [phone,tablet])assert.deepEqual((await own(page)).ids,["blitz","garfo","primeiro"]);
    assert.deepEqual(errors,[]);console.log("PASS conquistas na conta: servidor antigo, sem internet, dois aparelhos ao mesmo tempo, cópia estragada, apagar, três línguas");
  }finally{await close();}
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
