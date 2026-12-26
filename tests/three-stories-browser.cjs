// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Três histórias inteiras, como uma pessoa as vive: uma semana sem conta e a troca de aparelho; dois irmãos no mesmo tablet; três dias sem internet e a volta.
// Roda a função do servidor de verdade neste computador; ver account-sync-devices-browser.cjs.
if (!process.features.typescript) {
  const {spawnSync}=require("node:child_process"),run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(spawnSync(run,["--no-warnings",__filename,...process.argv.slice(2)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const assert=require("node:assert/strict"),{openDevices}=require("./account-sync-devices.cjs"),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),only=process.argv[2];
/* O dia muda como muda para a pessoa: o app fechado num dia e aberto no outro. */
async function calendar(d) {
  await d.context.addInitScript(()=>{const skew=Number(localStorage.getItem("teste-dias")||0)*864e5;if(!skew)return;const Real=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(Real.now()+skew);}static now(){return Real.now()+skew;}};});
  d.day=async n=>{await d.page.evaluate(n=>localStorage.setItem("teste-dias",n),n);await d.reopen();await d.page.evaluate(async()=>{await historyReady;});};
  d.study=()=>d.page.evaluate(()=>studyDays.done("chess"));
  d.streak=()=>d.page.evaluate(()=>studyDays.state().run);
  // Ao trocar de pessoa a página reabre sozinha: espera a conta dela estar no lugar.
  d.enter=async who=>{await d.signIn(who);for (let n=0;;n++) {if (await d.page.evaluate(()=>typeof accountSync!=="undefined"&&Boolean(onlineRoom.session)&&accountSync.mine()).catch(()=>false)) {await wait(700);if (await d.page.evaluate(()=>typeof accountSync!=="undefined"&&accountSync.mine()).catch(()=>false)) break;}if (n>=100) assert.fail(d.name+": a conta de "+who+" não ligou "+JSON.stringify(await d.page.evaluate(()=>({user:onlineRoom.session?.userId,key:accountSync.key(),games:H.map(x=>x.opponent),asked:window.asked,open:[...document.querySelectorAll("dialog[open]")].map(x=>x.innerText.slice(0,200)),kept:localStorage.lcSync,keys:Object.keys(localStorage)}))));await wait(250);}await d.page.evaluate(async()=>{await historyReady;});};
  return d;
}
const quiet=async d=>assert.equal(await d.page.locator("dialog[open]").count(),0,d.name+": ficou uma janela aberta");
const cases={
  async "uma semana sem conta, cria a conta e troca de aparelho"(o) {
    const old=await calendar(await o.device("celular antigo"));
    for (let day=-6;day<=0;day++) {await old.day(day);await old.study();await old.game("dia "+day);await old.puzzle(10+day);await old.sentence("1.A"+(7+day));if (day%3===0) await old.note("nota do dia "+day);}
    assert.equal(await old.streak(),7);await old.choose("premove","on");const mine=await old.has();assert.deepEqual([mine.games.length,mine.puzzles,mine.english.length,mine.notebook.length],[7,7,7,3]);
    await old.enter("ana");assert.deepEqual(await old.asked(),["Guardar seu progresso na conta?"],"uma pergunta só, e que se entende");await wait(6000);
    const fresh=await calendar(await o.device("celular novo",{viewport:{width:412,height:900}}));await fresh.signIn("ana");
    await fresh.sees("a semana inteira",x=>x.games.length===7&&x.puzzles===7&&x.english.length===7&&x.notebook.length===3&&x.days.length===7&&x.prefs.premove==="on",60000);
    assert.equal(await fresh.streak(),7,"os dias seguidos não vieram");assert.deepEqual((await fresh.has()).rating,mine.rating);assert.deepEqual(await fresh.asked(),[]);
    // o antigo vai para outra pessoa: sai da conta, e o novo continua com tudo e segue
    await old.signOut();await fresh.game("no novo");await fresh.reopen();const now=await fresh.has();assert.deepEqual([now.games.length,now.puzzles,now.english.length],[8,7,7]);await quiet(fresh);
  },
  async "dois irmãos no mesmo tablet"(o) {
    const t=await calendar(await o.device("tablet",{viewport:{width:1280,height:800}}));
    await t.game("da ana 1");await t.sentence("1.A1");await t.note("da ana");await t.enter("ana");await t.choose("premove","on");await wait(5000);
    await t.signOut();await t.enter("bia");let x=await t.has();assert.deepEqual([x.games,x.notebook,x.english],[[],[],[]],"a Bia viu o que é da Ana");
    await t.game("da bia 1");await t.puzzle(3);await t.sentence("1.A9");await t.choose("premove","off");await wait(5000);
    for (let turn=0;turn<2;turn++) {
      await t.signOut();await t.enter("ana");x=await t.sees("o que é da Ana",x=>x.games.length===1+turn&&x.prefs.premove==="on",60000)&&await t.has();
      assert.deepEqual([x.games.every(g=>/ana/.test(g)),x.notebook,x.english,x.puzzles],[true,["da ana"],["1.A1"],0]);await t.game("da ana "+(turn+2));await wait(4500);
      await t.signOut();await t.enter("bia");await t.sees("o que é da Bia",x=>x.games.length===1+turn&&x.prefs.premove!=="on",60000);x=await t.has();
      assert.deepEqual([x.games.every(g=>/bia/.test(g)),x.notebook,x.english,x.puzzles],[true,[],["1.A9"],1]);await t.game("da bia "+(turn+2));await wait(4500);
    }
    // cada um em casa, no seu aparelho: só o que é dele
    for (const [who,sentence] of [["ana","1.A1"],["bia","1.A9"]]) {const own=await o.device("celular de "+who);await own.signIn(who);await own.sees("só o que é de "+who,x=>x.games.length===3&&x.games.every(g=>g.includes(who))&&x.english.join()===sentence,60000);}
    await quiet(t);
  },
  async "três dias sem internet e a volta"(o) {
    const a=await calendar(await o.device("celular"));await a.day(-3);await a.study();await a.game("antes");await a.enter("ana");await wait(5000);
    const b=await o.device("tablet",{viewport:{width:1280,height:800}});await b.signIn("ana");await b.sees("o começo",x=>x.games.length===1,60000);
    await a.offline(true);
    for (let day=-2;day<=0;day++) {await a.day(day);await quiet(a);await a.study();await a.game("sem internet "+day);await a.puzzle(20+day);await a.sentence("1.A"+(10+day));await a.note("nota "+day);assert.equal(await a.page.evaluate(()=>Boolean(onlineRoom.session||accountSession.stored?.()||accountSync.key())),true,"saiu da conta sozinho");}
    assert.equal(await a.streak(),4);await b.game("no tablet");await b.note("do tablet");await wait(4500);
    await a.offline(false);const all=x=>x.games.length===5&&x.puzzles===3&&x.english.length===3&&x.notebook.length===4&&x.days.length>=4;
    await a.sees("tudo, sem entrar de novo",all,60000);await b.sees("tudo no tablet",all,60000);assert.equal(await a.streak(),4);assert.deepEqual([await a.asked(),await b.asked()],[[],[]]);
    assert.deepEqual((await a.has()).rating,(await b.has()).rating);await quiet(a);
  }
};
(async()=>{
  let bad=0,ran=0;
  for (const [name,work] of Object.entries(cases)) if (!only||name.includes(only)) {
    ran++;const o=await openDevices(),start=Date.now();let limit;
    try {await Promise.race([work(o),new Promise((_,no)=>{limit=setTimeout(()=>no(new Error("passou de 5 minutos")),+process.env.LIMITE||300000);})]);assert.deepEqual(o.errors,[]);console.log("ok "+name+" ("+Math.round((Date.now()-start)/1000)+" s)");}
    catch (e) {bad++;console.log("FALHOU "+name+"\n  "+e.message.slice(0,1500));if (process.env.FOTO) for (const d of o.all) await d.page.screenshot({path:process.env.FOTO+"-"+d.name+".png"}).catch(()=>{});}
    finally {clearTimeout(limit);await o.close();}
  }
  if (!ran) {console.error("FAIL nenhuma história com esse nome");process.exit(1);}
  if (bad) {console.error("FAIL "+bad+" histórias");process.exit(1);}console.log("PASS três histórias");process.exit(0);
})();
