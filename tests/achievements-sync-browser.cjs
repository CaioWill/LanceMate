// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos com a mesma conta ficam com as mesmas conquistas sozinhos, com o servidor local.
const assert=require("node:assert/strict"),{syncDevices,phone,tablet}=require("./sync-devices.cjs");
(async()=>{
  const x=await syncDevices(),{device,enter,answer,calm,until,play,server}=x,{ana}=server.people;
  // O livro de cada aparelho, gravado pela mesma função do app. Partidas têm nome próprio; exercícios têm o mesmo nome nos dois.
  const save=(page,facts)=>page.evaluate(async facts=>{await recognitionTransaction(recognitionScope(),data=>{
    for(const [source,id,criteria,date,conditions] of facts)data.events.push({id,source,criteria,date,conditions,version:1,authority:"local",state:"confirmed-local",provenance:"issued-grant+authenticated-read+source-v1",dependencies:RECOGNITION_DEPENDENCIES[source].split(",")});
    for(const id of Object.keys(RECOGNITION_RULES)){const own=data.events.filter(e=>e.criteria.includes(id));if(own.length>=RECOGNITION_RULES[id].goal&&!data.awards.some(a=>a.id===id))data.awards.push({id,version:1,date:own[RECOGNITION_RULES[id].goal-1].date,seen:true});}
    return {changed:true,result:null};});syncTouch("awards");},facts);
  const game=(n,date,extra=[])=>["local-game",n.toString(16).padStart(32,"0"),["primeiro","veterano",...extra],date,{mode:"2p",terminal:true,plies:4,maia:0,...(extra.length?{speed:extra[0]}:{})}];
  const task=(kind,id,date)=>["study-task","task:"+kind+":"+id,[kind],date,{correct:true,kind:"puzzle"}];
  const own=page=>page.evaluate(async()=>{const d=await recognitionTransaction(recognitionScope());return {ids:d.awards.map(a=>a.id).sort(),events:d.events.map(e=>e.id).sort(),dates:Object.fromEntries(d.awards.map(a=>[a.id,a.date])),unseen:d.awards.filter(a=>!a.seen).map(a=>a.id).sort()};});
  const a=await device("celular",phone),b=await device("tablet",tablet);await play(a,["e4"]);
  await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);await enter(b);await until(b,()=>H.length===1,null,"recebe");await calm(b);
  for(const p of [a,b])await until(p,()=>accountSync.state().line,null,"linha");
  await a.evaluate(()=>recognitionTransaction(recognitionScope(),d=>{d.events=[];d.awards=[];return {changed:true,result:null};}));
  await save(a,[game(1,100,["blitz"]),game(2,200,["blitz"]),game(3,300,["blitz"]),task("garfo","p1",150),task("garfo","p2",160)]);
  await save(b,[game(4,50,["blitz"]),game(5,400,["blitz"]),task("garfo","p2",90),task("garfo","p3",170)]);
  // Espera por fora: uma pergunta ao banco da página não cabe no waitForFunction.
  const both=async page=>{for(let i=0;i<100;i++){const d=await own(page);if(["blitz","garfo","primeiro"].every(id=>d.ids.includes(id))&&d.events.filter(id=>/^0{31}[1-5]$|^task:garfo/.test(id)).length===8)return;await page.waitForTimeout(150);}throw Error(page.name+": as conquistas dos dois não se juntaram "+JSON.stringify([await own(page),await page.evaluate(()=>accountSync.state()),server.log.slice(-6)]));};
  await both(a);await both(b);await calm(a);await calm(b);
  const [p,q]=[await own(a),await own(b)];assert.deepEqual(p.events,q.events,"os dois aparelhos ficam iguais");assert.deepEqual(p.ids,q.ids);assert.equal(p.dates.primeiro,50,"vale a data mais antiga");
  assert.equal(await a.evaluate(()=>rewardOwned(RECOGNITION_CATALOG.find(a=>a.id==="garfo").reward)),true,"a recompensa abre no outro aparelho");
  // Cópia estragada na conta: o aparelho não muda, a cópia não é trocada em silêncio, e o resto continua
  await server.db.query("update public.local_awards set payload=jsonb_set(payload,'{events,0,criteria}','[\"inventada\"]'),revision=revision+1 where player_id=$1",[ana]);
  await a.evaluate(()=>accountSync.run());assert.deepEqual(await own(a),p);assert.equal((await server.db.query("select payload->'events'->0->'criteria'->>0 c from public.local_awards")).rows[0].c,"inventada");
  const id=await play(a,["d4","d5"]);await until(b,id=>H.some(g=>AccountMerge.gameId(g)===id),id,"a partida passa mesmo assim",25000);
  await x.done();console.log("PASS conquistas na conta: juntam sozinhas, data mais antiga, recompensa, cópia estragada");process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
