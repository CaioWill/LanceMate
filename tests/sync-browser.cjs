// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// De quem é o progresso, e o que acontece quando dá errado: perguntas, outra conta, apagar a cópia, recuperar, backup, resposta perdida e servidor antigo.
const {syncDevices,published,phone,tablet}=require("./sync-devices.cjs"),assert=require("node:assert/strict");
const has=id=>H.some(game=>AccountMerge.gameId(game)===id);
/* A 1.3.0 de verdade: a partida entra pelo saveGame dela, e a cópia vai pelos botões dela. */
const oldPlay=(page,moves,result="Brancas venceram")=>page.evaluate(async([moves,result])=>{mode="bot";exam=null;gameSaved=false;BS={br:500,c:"w"};g=new Chess();for(const m of moves)if(!g.move(m))throw Error("lance "+m);outcome={w:"w",headline:"Fim",reason:"Mate",detail:""};saveGame(result);matchOpen=false;await historyWrites;outcome=null;g=new Chess();},[moves,result]);
const oldSend=async(page,groups)=>{await page.evaluate(()=>openSync());await page.locator("#syncUpload").waitFor();for(const g of groups){const box=page.locator('[data-sync-group="'+g+'"]');if(await box.isEnabled())await box.check();}
  await page.locator("#syncUpload").click();const yes=page.locator("dialog[open].app-ask .main");await yes.waitFor({timeout:2500}).then(async()=>{await page.waitForTimeout(400);await yes.click();}).catch(()=>{});
  await page.waitForFunction(()=>/enviada|Pronto|juntad/i.test(document.querySelector(".account-sync-dialog .social-status")?.textContent??""),null,{timeout:12000});await page.evaluate(()=>closeSocialDialog());};
/* O caso de quem já usa: cada aparelho com o seu, a mesma conta, e a atualização. */
async function upgrade(x,copy){
  const old=published("v1.3.0");if(!old)return console.log("   sem a etiqueta v1.3.0: caso não rodado");
  const {device,enter,calm,until,equal,server}=x,a=await device("celular",phone,null,null,old),b=await device("tablet",tablet,null,null,old);
  assert.equal(await a.evaluate(()=>typeof accountSync),"undefined","não começou na 1.3.0");
  const note=(page,id,text)=>page.evaluate(([id,text])=>saveNotebookItems([{id:id.repeat(32),fen:new Chess().fen(),title:"T",note:text,question:"",updatedAt:Date.now()}],playerStudy.capture()),[id,text]);
  await oldPlay(a,["e4","e5"]);await oldPlay(a,["Nf3"]);await note(a,"a","do celular");await oldPlay(b,["d4","d5"]);await note(b,"b","do tablet");
  for(const p of [a,b])await enter(p);if(copy){await oldSend(a,["history","notebook"]);await oldPlay(a,["g3"]);}
  const asked=[];
  for(const p of [a,b]){p.old=null;await p.reload();await p.waitForFunction(()=>typeof accountSync==="object"&&onlineRoom.session);
    // A pessoa só toca no botão verde do que aparecer; conta quantas vezes foi.
    const until_=Date.now()+30000;while(Date.now()<until_){const box=p.locator("dialog[open].app-ask");if(await box.count()){asked.push(p.name+": "+await box.locator("h2").innerText());await p.waitForTimeout(400);await box.locator(".main").click();}if(await p.evaluate(()=>accountSync.state().status==="done"))break;await p.waitForTimeout(150);}
    await calm(p);}
  const games=copy?4:3;for(const p of [a,b])await until(p,n=>H.length===n&&notebookItems().length===2,games,"a soma",25000);await calm(a);await calm(b);
  const all=await equal(a,b);assert.equal(all.games.length,games);assert(asked.length<=2&&new Set(asked).size===asked.length,"perguntou demais: "+asked);console.log("   perguntas: "+(asked.join(" | ")||"nenhuma")+" · rating "+all.rating);
}
/* Quantas partidas o aparelho guarda; a tela mostra uma página de cada vez. */
const stored=async(page,n)=>{for(let i=0;i<120;i++){const now=await page.evaluate(async()=>typeof historyStore==="undefined"||!historyStore?-1:(await historyStore.snapshot({includeAnalysis:false})).entries.length).catch(()=>-1);if(now===n)return;await page.waitForTimeout(200);}throw Error(page.name+": não guardou "+n+" partidas");};
const cases={
  async "outra conta não recebe nada sem pergunta, e voltar não duplica"(x){
    const {device,enter,leave,play,answer,calm,view,server}=x,a=await device("celular",phone);
    await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);const before=await view(a);
    // Outra conta entra: o que estava aqui fica guardado para quem é dono, e ela começa do que é dela.
    const swap=async who=>{const again=a.waitForEvent("load",{timeout:20000});await enter(a,who);await again;await a.waitForFunction(()=>typeof historyReady!=="undefined"&&onlineRoom.session);await a.evaluate(()=>historyReady);};
    await leave(a);await swap("bia");await a.waitForTimeout(3000);assert.equal((await view(a)).games.length,0,"a outra conta viu o que não é dela");
    assert.deepEqual((await server.db.query("select player_id from public.account_sync")).rows.map(r=>r.player_id),[server.people.ana],"nada foi para a outra conta");
    await play(a,["d4"]);await calm(a);assert.equal((await server.db.query("select count(*)::int n from public.account_sync")).rows[0].n,2,"o que ela jogou vai para a dela");
    await leave(a);await swap("ana");await calm(a);const after=await view(a);assert.equal(after.games.length,before.games.length);assert.equal(after.rating[0],before.rating[0],"o rating não soma de novo");
  },
  async "conta nova nos dois aparelhos vazios: o primeiro a guardar chega no outro sem reabrir"(x){
    const {device,enter,play,answer,calm,until,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);await enter(b);await enter(a);await until(b,()=>accountSync.state().line,null,"escutando");
    const calls=server.log.length;await b.waitForTimeout(3000);assert.equal(server.log.length,calls,"vazio e ainda pedindo");
    const id=await play(a,["e4"]);await until(b,has,id,"a primeira partida da conta",8000);assert.equal(await a.locator("dialog[open]").count(),0,"perguntou o que já era da conta");await calm(b);assert.equal(await b.locator("dialog[open]").count(),0);
  },
  async "fechado à força antes de o Android gravar: o texto novo volta da conta, e o velho não vai por cima"(x){
    const {device,enter,play,answer,calm,until,equal}=x,a=await device("celular",phone),b=await device("tablet",tablet),n={id:"d".repeat(32),fen:"8/8/8/8/8/8/8/K1k5 w - - 0 1",title:"T",question:""};
    const write=(page,note)=>page.evaluate(([n,note])=>saveNotebookItems([{...n,note,updatedAt:Date.now()},...notebookItems().filter(x=>x.id!==n.id)],playerStudy.capture()),[n,note]);
    await play(a,["e4"]);await write(a,"texto velho");await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>notebookItems()[0]?.note==="texto velho",null,"a nota");await calm(b);
    const disk=await a.evaluate(()=>JSON.stringify(localStorage));await write(a,"texto novo");await play(a,["d4"]);await until(b,()=>notebookItems()[0]?.note==="texto novo"&&H.length===2,null,"a mudança");await calm(a);
    // O que o disco tinha: o banco com tudo, o resto de antes
    await a.evaluate(disk=>{localStorage.clear();for(const [k,v] of Object.entries(JSON.parse(disk)))localStorage.setItem(k,v);},disk);await a.reload();
    await until(a,()=>notebookItems()[0]?.note==="texto novo",null,"o texto novo de volta");await calm(a);await a.waitForTimeout(3500);await calm(b);const all=await equal(a,b);assert.equal(all.notebook.length,1);assert.equal(all.notebook[0].note,"texto novo");assert.equal(all.rating[0],2,"o rating voltou certo");
  },
  async "Agora não: pergunta uma vez, e a chave liga depois"(x){
    const {device,enter,play,answer,calm,server}=x,a=await device("celular",phone);await play(a,["e4"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Agora não");
    await play(a,["d4"]);await a.waitForTimeout(4500);assert.equal(await a.locator("dialog[open]").count(),0,"perguntou de novo");
    await a.reload();await a.waitForFunction(()=>typeof onlineRoom!=="undefined"&&onlineRoom.session);await a.waitForTimeout(3000);assert.equal(await a.locator("dialog[open]").count(),0,"perguntou ao abrir de novo");
    assert.equal((await server.db.query("select count(*)::int n from public.account_sync")).rows[0].n,0);
    await a.evaluate(()=>openSync());assert.equal(await a.locator("#syncOn").isChecked(),false);await a.locator(".sync-switch").click();await calm(a);assert.equal(await a.locator("#syncOn").isChecked(),true);
    assert.equal((await server.db.query("select count(*)::int n from public.account_sync")).rows[0].n,1);assert.match(await a.locator(".account-sync-dialog [data-sync-line]").innerText(),/Sincronizado agora/);
    // Desligar para tudo, e o que já foi continua na conta.
    await a.locator(".sync-switch").click();await a.waitForTimeout(300);const calls=server.log.length;await a.evaluate(()=>closeSocialDialog());await play(a,["c4"]);await a.waitForTimeout(4000);assert.equal(server.log.length,calls,"desligada e ainda enviando");
  },
  async "progresso diferente dos dois lados: pergunta de quem é e junta; quem mandou só uma parte é perguntado"(x){
    const {device,enter,play,answer,calm,equal,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);
    await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    await play(b,["d4","d5"]);await enter(b);await answer(b,"Este progresso é seu?","É meu, juntar");await calm(b);await a.waitForTimeout(2500);await calm(a);assert.equal((await equal(a,b)).games.length,2);
    // A 1.3.0 tinha mandado só o Caderno: as partidas têm nomes, e a pessoa nunca escolheu mandá-las.
    const c=await device("antigo",phone),note={id:"b".repeat(32),fen:"8/8/8/8/8/8/8/K1k5 w - - 0 1",title:"Rei",note:"n",question:"",updatedAt:1766000000000};
    await server.db.query("select public.lance_sync($1,'syncWrite',0,$2)",[server.people.carla,{notebook:{lcNotebook:[note]}}]);await c.evaluate(note=>writeSaved("lcNotebook",[note]),note);
    await play(c,["c4"]);await enter(c,"carla");await answer(c,"Guardar seu progresso na conta?","Agora não");await c.waitForTimeout(500);assert.equal((await server.db.query("select payload from public.account_sync where player_id=$1",[server.people.carla])).rows[0].payload.history,undefined);
  },
  async "quem já tinha tudo na conta é avisado antes do primeiro envio"(x){
    const {device,enter,play,calm,server}=x,a=await device("celular",phone);await play(a,["e4","e5"]);
    const games=await a.evaluate(async()=>(await savedHistory({includeAnalysis:false})).entries.map(e=>e.game));await server.db.query("select public.lance_sync($1,'syncWrite',0,$2)",[server.people.ana,{history:{lch:games}}]);
    await enter(a);await a.locator("#syncNotice").waitFor({timeout:10000}).catch(async e=>{throw Error(await a.evaluate(()=>JSON.stringify([accountSync.state(),accountSync.says(),document.querySelector("dialog[open]")?.textContent,document.querySelector(".app-notice")?.outerHTML.slice(0,300)])));});assert.match(await a.locator("#syncNotice").innerText(),/sincroniza sozinha/);assert.equal(await a.locator("dialog[open]").count(),0);
    await calm(a);assert(server.log.some(l=>/Write/.test(l.type)));await a.locator("#syncNotice .app-notice-open").click();await a.locator("#syncOn").waitFor();
  },
  async "dois aparelhos na 1.3.0, a mesma conta, sem cópia: os dois atualizam e ficam com a soma"(x){await upgrade(x,false);},
  async "dois aparelhos na 1.3.0, com cópia velha na conta: os dois atualizam e ficam com a soma"(x){await upgrade(x,true);},
  async "um aparelho ainda na 1.3.0 e outro na 1.3.1: ninguém perde"(x){
    const old=published("v1.3.0");if(!old)return console.log("   sem a etiqueta v1.3.0: caso não rodado");
    const {device,enter,answer,calm,until,play,server}=x,a=await device("novo",phone),b=await device("na 1.3.0",tablet,null,null,old);
    const one=await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    // A 1.3.0 recebe à mão a cópia que a 1.3.1 gravou
    await enter(b);await b.evaluate(()=>openSync());await b.locator("#syncDownload").waitFor();await b.locator('[data-sync-group="history"]').check();const load=b.waitForEvent("load",{timeout:15000}).catch(()=>null);await b.locator("#syncDownload").click();
    const yes=b.locator("dialog[open].app-ask .main");await yes.waitFor({timeout:3000}).then(async()=>{await b.waitForTimeout(400);await yes.click();}).catch(()=>{});await load;
    await b.waitForFunction(()=>typeof historyReady!=="undefined"&&H.length===1,null,{timeout:15000});
    // Joga na antiga, envia à mão, e a nova junta
    await oldPlay(b,["d4"]);await b.waitForFunction(()=>onlineRoom.session);await oldSend(b,["history"]);const two=await play(a,["c4"]);await until(a,()=>H.length===3,null,"a partida da 1.3.0",25000);await calm(a);assert(await a.evaluate(has,one)&&await a.evaluate(has,two));
    b.old=null;await b.reload();await b.waitForFunction(()=>typeof accountSync==="object");await until(b,()=>H.length===3,null,"tudo depois de atualizar",25000);await calm(b);await calm(a);await x.equal(a,b);
  },
  async "a 1.3.0 lê o histórico que a 1.3.1 guardou em partes, e devolve o dela"(x){
    const old=published("v1.3.0");if(!old)return console.log("   sem a etiqueta v1.3.0: caso não rodado");
    const {device,enter,answer,calm,until,equal,server}=x,a=await device("novo",phone),b=await device("na 1.3.0",tablet,null,null,old);
    await a.evaluate(async()=>{const list=[];for(let i=0;i<150;i++)list.push({d:"01/01/2026, 10:00",playedAt:1767000000000+i*6e4,m:"2p",variant:"2p",r:"Empate",mv:["e4","e5"],fav:0,notes:{1:"nota "+i+" "+"x".repeat(200)}});for(const y of list)historyIds.set(y,(await historyStore.append(y)).value);H=[...list].reverse();});
    await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);assert(server.log.some(l=>l.type==="syncHistoryPut"),"não foi em partes");
    await enter(b);await b.evaluate(()=>openSync());await b.locator("#syncDownload").waitFor();await b.locator('[data-sync-group="history"]').check();const load=b.waitForEvent("load",{timeout:15000}).catch(()=>null);await b.locator("#syncDownload").click();
    const yes=b.locator("dialog[open].app-ask .main");await yes.waitFor({timeout:3000}).then(async()=>{await b.waitForTimeout(400);await yes.click();}).catch(()=>{});await load;
    await stored(b,150);await oldPlay(b,["d4"]);await b.waitForFunction(()=>onlineRoom.session);await oldSend(b,["history"]);
    await stored(a,151);b.old=null;await b.reload();await b.waitForFunction(()=>typeof accountSync==="object");await calm(b);await calm(a);assert.equal((await equal(a,b)).games.length,151);
  },
  async "apagar a cópia: o outro para e pergunta, e nenhum aparelho perde nada"(x){
    const {device,enter,play,answer,calm,until,view,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);
    await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>H.length===1,null,"recebe");await calm(b);await until(b,()=>accountSync.state().line,null,"linha");
    await a.evaluate(()=>openSync());await a.locator(".sync-delete > summary").click();await a.locator("#syncDelete").click();await answer(a,"Apagar os dados da conta?","Apagar");await a.waitForFunction(()=>/Cópia apagada/.test(document.querySelector(".account-sync-dialog .social-status").textContent));
    await answer(b,"Continuar guardando na conta?","Parar");await b.waitForTimeout(1500);for(const p of [a,b])assert.equal((await view(p)).games.length,1);
    assert.deepEqual((await server.db.query("select payload from public.account_sync")).rows[0].payload,{},"o outro aparelho não devolveu a cópia sozinho");
    await b.evaluate(()=>openSync());await b.locator(".sync-switch").click();await calm(b);assert.equal((await server.db.query("select payload from public.account_sync")).rows[0].payload.history.lch.length,1);
  },
  async "recuperar o de antes, e desfazer a recuperação"(x){
    const {device,enter,play,answer,calm,until,view}=x,a=await device("celular",phone),b=await device("tablet",tablet);
    const mine=await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
    const other=await play(b,["d4","d5"]);await b.evaluate(()=>saveNotebookItems([{id:"c".repeat(32),fen:new Chess().fen(),title:"T",note:"do tablet",question:"",updatedAt:Date.now()}],playerStudy.capture()));
    await enter(b);await answer(b,"Este progresso é seu?","É meu, juntar");await calm(b);await until(a,has,other,"partida do outro");await calm(a);assert.equal((await view(a)).notebook.length,1);
    const back=async want=>{await a.evaluate(()=>openSync());await a.locator("#syncBack").click();const go=a.waitForEvent("load");await answer(a,"Voltar ao que era antes?","Restaurar");await go;await a.waitForFunction(()=>typeof historyReady!=="undefined");await a.evaluate(()=>historyReady);const v=await view(a);assert.deepEqual([v.games.length,v.notebook.length],want);await a.waitForFunction(()=>onlineRoom.session);};
    await back([1,0]);assert(await a.evaluate(has,mine));assert.match(await a.evaluate(()=>accountSync.says()),/Desligada/);assert.equal((await view(b)).games.length,2,"o outro não muda");
    await back([2,1]);await a.evaluate(()=>openSync());await a.locator(".sync-switch").click();await calm(a);const v=await view(a);assert.deepEqual([v.games.length,v.notebook.length,v.rating[0]],[2,1,(await view(b)).rating[0]]);
  },
  async "backup restaurado: o que voltou fica, e nada do outro some"(x){
    const {device,enter,play,answer,calm,until,equal}=x,a=await device("celular",phone),b=await device("tablet",tablet),one=await play(a,["e4","e5"]);await play(a,["d4","d5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>H.length===2,null,"duas");await calm(b);
    const saved=await a.evaluate(async()=>({lch:(await savedHistory({includeAnalysis:false})).entries.map(e=>e.game),lcr:readSaved("lcr",null),lcPuzzles:null,lcLibrary:null,lc:null,lcPrefs:readSaved("lcPrefs",null),lcv:null}));
    await a.evaluate(id=>removeHistoryGame(H.find(g=>AccountMerge.gameId(g)===id)),one);await until(b,()=>H.length===1,null,"apagada");await calm(b);const extra=await play(b,["c4"]);await until(a,has,extra,"nova");await calm(a);
    await a.evaluate(v=>restoreData(v),saved);await a.reload();await until(a,()=>accountSync.state().status==="done",null,"depois do backup");await a.waitForTimeout(1500);await until(b,has,one,"a partida que o backup trouxe");await calm(b);await calm(a);const all=await equal(a,b);assert.equal(all.games.length,3);assert.equal(all.rating[0],3);
  },
  async "resposta perdida e servidor lento: nada some nem soma duas vezes"(x){
    const {device,enter,play,answer,calm,until,equal,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>H.length===1,null,"uma");await calm(b);
    server.state.lose=1;await play(a,["d4"]);await a.waitForFunction(()=>accountSync.state().fails>0,null,{timeout:12000});assert.match(await a.evaluate(()=>accountSync.says()),/tenta de novo/);
    server.state.slow=250;await play(b,["c4"]);await play(a,["Nf3"]);await a.evaluate(()=>accountSync.run());await calm(a);server.state.slow=0;await until(a,()=>H.length===4,null,"quatro no celular");await until(b,()=>H.length===4,null,"quatro no tablet");await a.waitForTimeout(3500);await calm(a);await calm(b);const all=await equal(a,b);assert.equal(all.rating[0],4);
  },
  async "conta de um servidor sem a 048: ao abrir e ao voltar, e sem pedir à toa"(){
    const x=await syncDevices({without:["048"]}),{device,enter,play,answer,calm,until,equal,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);
    await play(a,["e4","e5"]);await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>H.length===1,null,"recebe ao entrar");await calm(b);
    const id=await play(a,["d4"]);await a.waitForFunction(()=>true);await a.waitForTimeout(4000);const calls=server.log.length;await a.waitForTimeout(3000);assert.equal(server.log.length,calls);
    await b.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));await until(b,has,id,"ao voltar para o app");await calm(b);await equal(a,b);await x.done();
  },
  async "histórico grande vai em partes, e uma partida nova não manda tudo de novo"(x){
    const {device,enter,answer,calm,until,play,equal,server}=x,a=await device("celular",phone),b=await device("tablet",tablet);
    await a.evaluate(async()=>{const c=new Chess(),mv=[];while(mv.length<90){const l=c.moves();c.move(l[(mv.length*7)%l.length]);mv.push(c.history().at(-1));if(c.game_over())break;}const list=[];for(let i=0;i<700;i++)list.push({d:"01/01/2026, 10:00",playedAt:1767000000000+i*6e4,m:"2p",variant:"2p",r:"Empate",mv,fav:0,notes:{1:"nota "+i+" "+"x".repeat(200)}});for(const x of list)historyIds.set(x,(await historyStore.append(x)).value);H=[...list].reverse();});
    await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await until(a,()=>accountSync.state().status==="done",null,"700 partidas",40000);assert(server.log.some(l=>l.type==="syncHistoryPut"));
    await enter(b);await until(b,()=>H.length>=700,null,"700 no tablet",40000);await calm(b);await until(b,()=>accountSync.state().line,null,"linha");const mark=server.log.length,id=await play(a,["e4"]);const ms=await until(b,has,id,"a nova",25000);await calm(b);
    const later=server.log.slice(mark),sum=k=>later.reduce((n,l)=>n+l[k],0);assert.equal((await equal(a,b)).games.length,701);console.log("   700 partidas: a seguinte em "+(ms/1000).toFixed(1)+" s, "+later.length+" chamadas, "+Math.round(sum("up")/1024)+" KB enviados, "+Math.round(sum("down")/1024)+" KB baixados");
    assert(sum("up")<400*1024,"mandou tudo de novo");
    // Com muitas partidas na conta, uma nota não traz todas de volta: a resposta de cada gravação é a cópia inteira
    const from=server.log.length;await a.evaluate(()=>saveNotebookItems([{id:"e".repeat(32),fen:new Chess().fen(),title:"T",note:"leve",question:"",updatedAt:Date.now()}],playerStudy.capture()));await until(b,()=>notebookItems()[0]?.note==="leve",null,"a nota");await calm(b);
    const down=server.log.slice(from).reduce((n,l)=>n+l.down,0);assert(down<40*1024,"uma nota baixou "+down+" bytes");
  }
};
(async()=>{
  const {spawn}=require("node:child_process"),only=process.argv[2];
  if(only){
    let x=null;const t=Date.now();
    try{x=/048/.test(only)?null:await syncDevices();await cases[only](x);await x?.done();console.log("ok "+only+" ("+((Date.now()-t)/1000).toFixed(0)+" s)");process.exit(0);}
    catch(e){console.error("FALHOU "+only+": "+String(e.message).slice(0,900));process.exit(1);}
  }
  // Cada história no seu processo, com o seu servidor e os seus aparelhos: três por vez.
  const names=Object.keys(cases);let failed=0;
  // Somar dentro do await perderia a conta das outras filas, e uma falha sairia como PASS.
  const one=async()=>{for(let n;(n=names.shift());){const bad=await new Promise(ok=>spawn(process.execPath,[...process.execArgv,__filename,n],{stdio:"inherit"}).on("exit",code=>ok(code?1:0)));failed+=bad;}};
  await Promise.all([one(),one(),one()]);
  if(failed)process.exit(1);console.log("PASS sync-browser");
})();
