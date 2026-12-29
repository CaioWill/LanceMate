// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos com a mesma conta ficam iguais sozinhos. Escrito sem ler o motor: só o que a pessoa faz e o que ela vê.
// Precisa de um Node que lê TypeScript, porque roda a função do servidor de verdade; ver online/local-account-server.mjs.
if (!process.features.typescript) {
  const {spawnSync}=require("node:child_process"),run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(spawnSync(run,["--no-warnings",__filename,...process.argv.slice(2)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const assert=require("node:assert/strict"),{openDevices,until}=require("./account-sync-devices.cjs"),wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const only=process.argv[2],times={};
/* As partes chegam uma depois da outra: espera as duas ficarem iguais. Se em 20 s não ficarem, é defeito. */
const alike=async(a,b)=>{const until=Date.now()+20000,parts=["games","notes","rating","puzzles","puzzleRating","notebook","english","days"];for (;;) {const [x,y]=[await a.has(),await b.has()],off=parts.filter(k=>!require("node:util").isDeepStrictEqual(x[k],y[k]));
  if (!off.length) return x;if (Date.now()>until) for (const k of off) assert.deepEqual(x[k],y[k],k+" diferente entre "+a.name+" e "+b.name);await wait(200);}};
const cases={
  async "o aparelho novo recebe tudo, e o que se faz em um aparece no outro sem tocar"(o) {
    const a=await o.device("celular");await a.game("antes");await a.note("nota de antes");await a.puzzle(1);await a.sentence("1.A1");await a.signIn("ana");
    await wait(6000);const b=await o.device("tablet",{viewport:{width:1280,height:800}}),start=Date.now();await b.signIn("ana");
    await b.sees("tudo o que havia",x=>x.games.includes("antes")&&x.notebook.includes("nota de antes")&&x.puzzles===1&&x.english.includes("1.A1"));times["aparelho novo recebe tudo"]=Date.now()-start;
    assert.deepEqual(await b.asked(),[],"o aparelho novo perguntou");const born=[await a.born(),await b.born()];
    await a.game("partida nova");times.partida=await b.sees("partida",x=>x.games.includes("partida nova")&&x.shown.n===x.rating.n);
    await b.puzzle(2);times.puzzle=await a.sees("puzzle",x=>x.puzzles===2);
    await a.note("nota nova");times.nota=await b.sees("nota",x=>x.notebook.includes("nota nova"));
    await b.choose("premove","on");times.ajuste=await a.sees("ajuste",x=>x.prefs.premove==="on");assert.equal(await a.page.evaluate(()=>prefs.premove),"on","guardado, mas a tela não sabe");
    await a.gameNote("partida nova",2,"nota no lance");times["nota de partida"]=await b.sees("nota de partida",x=>x.notes["partida nova"]?.[2]==="nota no lance");
    await a.sentence("1.A2");times["inglês"]=await b.sees("frase",x=>x.english.includes("1.A2"));
    await b.dropGame("antes");times["partida apagada"]=await a.sees("apagada",x=>!x.games.includes("antes"));
    await alike(a,b);assert.deepEqual([await a.born(),await b.born()],born,"a página recarregou");
  },
  async "sem internet nos dois, a mesma coisa mudada nos dois"(o) {
    const a=await o.device("celular"),b=await o.device("tablet",{skew:-40*864e5});await a.game("g1");await a.note("começo");await a.signIn("ana");await b.signIn("ana");await b.sees("começo",x=>x.notebook.includes("começo")&&x.games.length===1);
    for (const d of [a,b]) await d.offline(true);
    await a.editNote("começo","mudei no celular");await b.editNote("começo","mudei no tablet");await a.gameNote("g1",1,"do celular");await b.gameNote("g1",1,"do tablet");await a.game("a2",7);await b.game("b2",-3);await a.puzzle(3);await b.puzzle(4,false);await a.sentence("1.A3");await b.sentence("1.A4");
    for (const d of [a,b]) await d.reopen();for (const d of [b,a]) await d.offline(false);
    const all=x=>x.games.length===3&&/do celular/.test(x.notes.g1?.[1])&&/do tablet/.test(x.notes.g1?.[1])&&x.notebook.join().includes("mudei no celular")&&x.notebook.join().includes("mudei no tablet")&&x.puzzles===2&&x.english.length===2;
    times["volta da internet, os dois"]=Math.max(await a.sees("tudo",all,60000),await b.sees("tudo",all,60000));const x=await alike(a,b);assert.equal(x.rating.n,3);assert.equal(x.rating.me,500+5+7-3);
  },
  async "a partida começa enquanto o servidor responde, e a pergunta espera ela acabar"(o) {
    const a=await o.device("tablet");await a.game("de antes");let held=0;
    await a.context.route("https://testlance.supabase.co/**",async route=>{const read=/rpc|functions/.test(route.request().url());if(read){held++;await wait(1500);}await route.fallback();});
    await a.signIn("ana");await a.page.waitForFunction(()=>accountSync.busy?.()??true);const before=held;for(let i=0;i<60&&held===before;i++)await wait(50);
    // Quem entrou vai jogar logo: o relógio anda.
    await a.page.evaluate(()=>{selectTab("jogar");matchOpen=true;outcome="";});await wait(9000);
    assert.ok(held,"nada foi pedido ao servidor");assert.deepEqual(await a.asked(),[],"a pergunta cobriu o tabuleiro no meio da partida");
    await a.page.evaluate(()=>{matchOpen=false;});await a.page.waitForFunction(()=>window.asked.length===1,null,{timeout:20000});await a.on();
  },
  async "a conta grava e a resposta se perde, e o app fecha logo depois"(o) {
    const a=await o.device("celular");await a.signIn("ana");await wait(5000);o.server.state.lose=2;await a.game("x1",4);await a.note("n1");await wait(4500);await a.reopen();await a.game("x2",6);await a.note("n2");await a.reopen();
    const b=await o.device("tablet");await b.signIn("ana");await b.sees("tudo",x=>x.games.length===2&&x.notebook.length===2,60000);const x=await alike(a,b);assert.deepEqual(x.rating,{me:510,n:2},"rating contado duas vezes");
  },
  async "apagar em um e mudar no outro"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");for (const n of ["fica","some"]) {await a.game(n);await a.note(n);}await a.signIn("ana");await b.signIn("ana");await b.sees("tudo",x=>x.games.length===2&&x.notebook.length===2);
    await b.offline(true);await a.dropGame("fica");await a.dropGame("some");await a.dropNote("fica");await a.dropNote("some");await b.gameNote("fica",1,"importante");await b.editNote("fica","fica, mudada");await wait(5000);await b.offline(false);
    const ok=x=>x.games.join()==="fica"&&x.notes.fica?.[1]==="importante"&&x.notebook.join()==="fica, mudada";await b.sees("só o que mudou",ok,60000);await a.sees("só o que mudou",ok,60000);await alike(a,b);
  },
  async "o progresso de uma pessoa nunca vai para a conta de outra"(o) {
    const a=await o.device("celular");await a.game("da ana");await a.note("segredo da ana");await a.sentence("1.A1");await a.signIn("ana");await wait(6000);
    const b=await o.device("tablet");await b.game("da bia");await b.note("segredo da bia");await b.signIn("bia");await wait(6000);
    await a.signOut();await a.signIn("bia");await a.sees("o que é da bia",x=>x.games.join()==="da bia");await a.on();await a.game("depois");await b.sees("depois",x=>x.games.includes("depois"));
    const copy=async id=>JSON.stringify([(await o.server.db.query("select * from public.account_sync where player_id=$1",[id])).rows,(await o.server.db.query("select * from public.account_history_part p join public.account_history_snapshot s using(upload_id) where s.player_id=$1",[id])).rows,(await o.server.db.query("select payload from public.english_progress where player_id=$1",[id])).rows]);
    const bia=await copy(o.server.people.bia);assert(!/da ana|1\.A1/.test(bia),"o que é da Ana foi para a conta da Bia");assert(!JSON.stringify(await a.has()).includes("da ana"));
    await a.signOut();await a.signIn("ana");await a.sees("o que é da ana",x=>x.games.includes("da ana"));await wait(6000);const now=await a.has();assert(!/da bia|depois/.test(JSON.stringify(now)+await copy(o.server.people.ana)),"o que é da Bia foi para a Ana");assert.deepEqual(now.english,["1.A1"]);assert.equal((await a.has()).games.filter(g=>g==="da ana").length,1,"voltar para a mesma conta duplicou");
  },
  async "o caso do Caio: os dois na 1.3.0, progresso diferente, cópia velha na conta, e os dois atualizam"(o) {
    for (const copy of [true,false]) {
      const who=copy?"ana":"carla",a=await o.device("celular "+who,{version:"v1.3.0"}),b=await o.device("tablet "+who,{version:"v1.3.0"});
      assert.equal(await a.page.evaluate(()=>typeof accountSync),"undefined","não é a 1.3.0");
      await a.game("velha",3);await a.note("velha");await a.sentence("1.A1");await a.signIn(who);
      if (copy) {await a.page.evaluate(()=>openSync());const says=()=>a.page.evaluate(()=>document.querySelector(".account-sync-dialog .social-status").textContent);
        for (let n=0;!/enviada/.test(await says());n++) { // a 1.3.0 pede para comparar de novo quando a análise de uma partida termina no meio
          assert(n<6,"a 1.3.0 não enviou: "+await says());if (n) await a.page.locator("#syncRefresh").click();await wait(2500);
          for (const g of ["history","training","notebook","settings"]) if (await a.page.locator("[data-sync-group="+g+"]").isEnabled()) await a.page.locator("[data-sync-group="+g+"]").check();await a.page.locator("#syncUpload").click();await wait(1500);
        }
        await a.page.evaluate(()=>document.querySelector(".account-sync-dialog").close());}
      await a.game("do celular",5);await a.note("do celular");await a.puzzle(1);await a.sentence("1.A2");
      await b.game("do tablet 1",4);await b.game("do tablet 2",4);await b.game("do tablet 3",4);await b.note("do tablet");await b.puzzle(2);await b.sentence("1.A3");await b.signIn(who);
      await a.update();await a.on();await wait(6000);await b.update();await b.on();
      const all=x=>["velha","do celular","do tablet 1","do tablet 2","do tablet 3"].every(g=>x.games.includes(g))&&["velha","do celular","do tablet"].every(n=>x.notebook.includes(n))&&x.puzzles===2&&x.english.length===3;
      times["1.3.0 para 1.3.1, "+(copy?"com":"sem")+" cópia"]=Math.max(await b.sees("a soma",all,60000),await a.sees("a soma",all,60000));const x=await alike(a,b);assert.equal(x.games.length,5,"partida repetida");
      const asked=[...await a.asked(),...await b.asked()];console.log("   perguntas "+(copy?"com":"sem")+" cópia: "+JSON.stringify(asked)+", rating "+JSON.stringify(x.rating));assert(asked.length<=2);
      await a.page.close();await b.page.close();
    }
  },
  async "duas pessoas que importaram a mesma partida famosa e estudaram no mesmo minuto não são a mesma"(o) {
    const a=await o.device("celular da ana");await a.famous();await a.game("da ana");await a.page.evaluate(()=>writeSaved("lcDays",{v:1,days:{"2026-12-20":[1,29500000,29500000,-12]}}));await a.signIn("ana");await a.on();await wait(6000);
    for (const [name,make] of [["partida",d=>d.famous()],["minuto",d=>d.page.evaluate(()=>writeSaved("lcDays",{v:1,days:{"2026-12-20":[1,29500000,29500040,-12]}}))]]) {
      const b=await o.device("tablet do irmão, "+name);await make(b);await b.game("do irmão");await b.answers("no");await b.signIn("ana");await wait(6000);
      // Responde que não é dele: vê o que é da conta, e o do irmão fica guardado aqui, fora dela.
      const x=await b.sees("só o que é da conta",x=>x.games.includes("da ana")).then(()=>b.has());assert(!x.games.includes("do irmão"),name+": juntou sem perguntar, "+x.games);await wait(3000);assert(!(await a.has()).games.includes("do irmão"));assert.equal(await b.page.evaluate(async()=>(await accountPeople.others(accountSync.key())).length),1);await b.page.close();
    }
  },
  async "fechado à força: o aparelho abre velho, no meio de um exercício, e não apaga da conta o que tinha recebido"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.sentence("1.A1");await a.signIn("ana");await a.on();await b.signIn("ana");await b.sees("frase",x=>x.english.includes("1.A1"));
    const old=await b.page.evaluate(()=>top.bigSaved.get("lcEnglish"));await a.sentence("1.A2");await b.sees("frase",x=>x.english.includes("1.A2"));await wait(4000);await a.offline(true);
    await b.offline(true);await b.page.evaluate(async old=>{appShell.freeze();bigSaved.set({lcEnglish:old});await bigSaved.settled();},old);await b.reopen();assert.deepEqual((await b.has()).english,["1.A1"],"o teste não deixou o aparelho velho");
    await b.course();await b.page.frameLocator("#englishFrame").locator("[data-a=focus]").first().click();await b.page.waitForFunction(()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.busy());
    const saved=async()=>Object.keys(require("../app/core/english-merge.js").open((await o.server.db.query("select payload from public.english_progress")).rows[0].payload).M.done).sort();
    await b.page.evaluate(()=>{const D=document.querySelector("#englishFrame").contentWindow.EnglishStore.data;D.M.done["1.A5"]={ok:true,ts:Date.now(),times:1};});await b.offline(false);await b.page.evaluate(()=>accountSync.touch());await wait(9000);assert((await saved()).includes("1.A2"),"o velho foi por cima do novo: "+await saved());
    await b.page.evaluate(()=>document.querySelector("#englishFrame").contentWindow.EnglishCourse.back());await b.sees("as três",x=>x.english.join()==="1.A1,1.A2,1.A5");await wait(5000);assert.deepEqual(await saved(),["1.A1","1.A2","1.A5"]);
  },
  async "fechado à força: a partida que veio do outro aparelho não conta duas vezes no rating, e a própria não se perde"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.game("g1",5);await a.signIn("ana");await a.on();await b.signIn("ana");await b.sees("g1",x=>x.games.includes("g1")&&x.rating.n===1);await wait(1500);
    const old=await b.page.evaluate(()=>["lcr","lcSync"].map(key=>[key,localStorage.getItem(key)]));
    const aged=async mark=>{await b.context.addInitScript(([mark,old])=>{if (!localStorage.getItem(mark)) {localStorage.setItem(mark,"1");for (const [key,value] of old) localStorage.setItem(key,value);}},[mark,old]);await b.reopen();};
    await a.game("g2",7);await b.sees("g2",x=>x.rating.n===2);await wait(1500);await aged("teste-1");await b.on();await wait(5000);let x=await alike(a,b);assert.deepEqual(x.rating,{me:512,n:2},"a partida recebida contou de novo");
    await b.offline(true);await b.game("g3",-3);await wait(1000);await aged("teste-2");await b.offline(false);await a.sees("g3",x=>x.games.includes("g3"),40000);x=await alike(a,b);assert.deepEqual(x.rating,{me:509,n:3},"a partida própria se perdeu ou contou duas vezes");
  },
  async "servidor sem a 048 também funciona"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.signIn("ana");await b.signIn("ana");await wait(5000);await a.game("g");await wait(5000);await b.away();await b.back();times["sem a 048, ao voltar para o app"]=await b.sees("partida",x=>x.games.includes("g"),45000);
  },
  async "uma sequência de puzzles vai em um envio só, ao sair dela"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.signIn("ana");await a.game("g");await a.on();await b.signIn("ana");await b.sees("g",x=>x.games.includes("g"));await wait(6000);
    const open=()=>a.page.evaluate(()=>{selectTab("aprender");startPuzzleEntry([...puzzleBaseEntries().values()].find(entry=>entry.length>2));}),sent=from=>o.server.log.slice(from).filter(x=>x.type==="syncWrite").length;
    await open();let from=o.server.log.length;for (let n=1;n<=6;n++) {await a.puzzle(n);await wait(4000);}
    assert.equal(sent(from),0,"mandou no meio da sequência");
    await a.page.evaluate(()=>selectTab("jogar"));times["puzzles chegam ao sair da sequência"]=await b.sees("os seis puzzles",x=>x.puzzles===6,12000);assert.equal(sent(from),1,"a sequência custou mais de um envio");
    // Saiu do app no meio: vai na hora.
    await open();await a.puzzle(7);await wait(500);await a.away();times["puzzle chega ao sair do app"]=await b.sees("o sétimo",x=>x.puzzles===7,8000);await a.back();
    // Fechou de repente no meio: vai quando abre.
    await open();await a.puzzle(8);await wait(1500);await a.reopen();await b.sees("o oitavo",x=>x.puzzles===8,20000);
    // Fora da sequência continua rápido.
    await a.game("depois");times["partida continua rápida"]=await b.sees("depois",x=>x.games.includes("depois"),12000);await alike(a,b);
  },
  async "o limite do servidor acaba: o app diz, não insiste, e nada se perde"(o) {
    const control=value=>fetch(o.server.url+"/__controle",{method:"POST",body:JSON.stringify(value)}).then(x=>x.json());
    const a=await o.device("celular"),b=await o.device("tablet");await a.signIn("ana");await a.game("antes");await a.on();await b.signIn("ana");await b.sees("antes",x=>x.games.includes("antes"));await wait(4000);
    await control({limit:true,refused:0});await a.game("sem servidor");await a.note("nota sem servidor");await wait(6000);
    assert.match(await a.page.evaluate(()=>accountSync.says()),/limite/i,"não disse que foi o limite do servidor");
    const first=(await control({})).refused;for (let n=0;n<3;n++) {await a.game("mais "+n);await wait(9000);}const later=(await control({})).refused;assert(later-first<=2,"insistiu "+(later-first)+" vezes em 27 s");
    assert.equal((await a.has()).games.length,5,"o aparelho deixou de guardar");
    const said=await a.page.evaluate(()=>roomFetch("/functions/v1/rooms",{type:"state"},AbortSignal.timeout(5000),onlineRoom.session.token).then(()=>"",e=>e.message));assert.match(said,/limite/i,"as salas não disseram o motivo: "+said);
    // Quem está criando a conta com o código certo na mão não pode ler que o código está errado.
    assert.equal(await a.page.evaluate(async()=>{const s=onlineRoom.session,c=onlineRoom.config;onlineRoom.session=null;onlineRoom.config={...c,allowSignUp:true,emailSignupCode:true};try {return await newAccount.confirm({email:"nova@example.org",code:"123456",password:"senha-apenas-no-teste"});} finally {onlineRoom.session=s;onlineRoom.config=c;}}),"limit");
    await control({limit:false});await a.away();await a.back();await b.away();await b.back();await b.sees("tudo o que foi feito sem o servidor",x=>x.games.length===5&&x.notebook.includes("nota sem servidor"),30000);await alike(a,b);
  },
  async "sair da conta manda o que faltava, e sem internet pergunta antes"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.game("primeira");await a.signIn("ana");await a.on();await b.signIn("ana");await b.sees("primeira",x=>x.games.includes("primeira"));await wait(5000);
    await a.game("logo antes de sair");await a.signOut();times["o que faltava, ao sair"]=await b.sees("a última partida",x=>x.games.includes("logo antes de sair"),8000);
    await a.signIn("ana");await a.on();await wait(5000);await a.offline(true);await a.game("sem internet");
    // O aparelho de teste responde com o botão principal: sair assim mesmo.
    await a.page.evaluate(()=>{window.leaving=roomLogout();});
    const ask=a.page.locator("dialog[open].app-ask");await ask.waitFor({timeout:9000});assert.match(await ask.innerText(),/ainda não foi para a sua conta/i);
    await a.page.waitForFunction(()=>!onlineRoom.session,null,{timeout:8000});assert((await a.has()).games.includes("sem internet"),"sair apagou o que não tinha ido");
    await a.offline(false);await a.signIn("ana");await b.sees("a partida feita sem internet",x=>x.games.includes("sem internet"),20000);await alike(a,b);
  },
  async "dois irmãos no mesmo aparelho: cada conta com o seu progresso"(o) {
    const t=await o.device("tablet"),ca=await o.device("celular da ana"),cb=await o.device("celular da bia");
    await cb.game("da bia");await cb.note("nota da bia");await cb.puzzle(5);await cb.sentence("1.A2");await cb.signIn("bia");await cb.on();
    await t.game("da ana",40);await t.note("nota da ana");await t.puzzle(1);await t.sentence("1.A1");await t.signIn("ana");await t.on();await ca.signIn("ana");await ca.sees("ana",x=>x.games.includes("da ana")&&x.english.length===1);await wait(4000);
    const only=(x,who,other)=>x.games.length>0&&x.games.every(g=>g.includes(who))&&x.notebook.every(n=>n.includes(who));
    const enter=async(person,test,what)=>{const born=await t.born(),asks=(await t.asked()).length;await t.signIn(person);await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});const ms=await t.sees(what,test);await t.on();return ms;};
    await t.signOut();assert.deepEqual((await t.has()).games,["da ana"],"só sair da conta mudou a tela");
    times["irmão entra e vê o seu"]=await enter("bia",x=>x.games.includes("da bia")&&x.notebook.includes("nota da bia")&&x.puzzles===1&&x.english.includes("1.A2"),"o progresso da bia");
    let x=await t.has();assert(only(x,"bia"),"misturou: "+JSON.stringify([x.games,x.notebook]));assert.deepEqual(x.english,["1.A2"]);assert.deepEqual(await t.asked(),[],"perguntou");
    await t.game("jogo da bia no tablet",-7);await cb.sees("a partida da bia",x=>x.games.length===2);await t.signOut();assert(only(await t.has(),"bia"));
    // A ana volta, sem baixar nada que não seja dela, e o que faz continua indo só para a conta dela.
    await enter("ana",x=>x.games.includes("da ana"),"o progresso da ana");x=await t.has();assert(only(x,"ana"));assert.deepEqual(x.english,["1.A1"]);assert.equal(x.puzzles,1);
    assert.deepEqual(await t.page.evaluate(()=>Object.keys(readSaved("lcEnglish",null)?.M?.done??{})),["1.A1"],"inglês salvo ao voltar à conta da Ana");
    await alike(t,ca);
    await t.game("outra da ana");await ca.sees("outra da ana",x=>x.games.length===2);await t.signOut();await enter("bia",x=>x.games.length===2,"a bia de novo");await alike(t,cb);assert(only(await ca.has(),"ana"));assert(only(await cb.has(),"bia"));
  },
  async "dois irmãos em duas abas: a aba velha não escreve no progresso do outro"(o) {
    const c=await o.device("celular da bia");await c.game("da bia");await c.sentence("1.A2");await c.signIn("bia");await c.on();await wait(3500);
    const t=await o.device("tablet");await t.game("da ana");await t.sentence("1.A1");await t.signIn("ana");await t.on();await wait(3500);
    // A Ana deixa outra aba aberta, no inglês, com uma frase feita que ainda não foi gravada.
    const old=await t.context.newPage();old.on("pageerror",e=>o.errors.push("aba velha: "+e.message));await old.goto(process.env.LANCE_TEST_URL);await old.waitForFunction(()=>typeof historyReady!=="undefined"&&onlineRoom.session);
    await old.evaluate(async()=>{await historyReady;window.old=1;openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));const store=document.querySelector("#englishFrame").contentWindow.EnglishStore;store.data.began=true;store.data.M.done["1.A9"]={ok:true,ts:Date.now(),times:1};});
    await t.signOut();const born=await t.born();await t.signIn("bia");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("o da bia",x=>x.games.join()==="da bia");
    // A troca de pessoa e a chegada da primeira partida podem recarregar a aba separadamente.
    // Observe o histórico na mesma página em que ficou pronto, sem ignorar falhas de navegação.
    const opponents=await until(old,async()=>{
      if(window.old||typeof historyReady==="undefined"||!onlineRoom.session)return false;
      await historyReady;
      return H.length?H.map(game=>game.opponent):false;
    },8000);
    assert.deepEqual(opponents,["da bia"],"a aba velha continuou com a ana");
    await old.evaluate(()=>addHistoryGame({d:"25/12/2026",playedAt:Date.now(),m:"bot",variant:"bot",r:"Empate",mv:["e4","e5"],fav:0,c:"w",opponent:"na outra aba da bia",dl:1,ratingAfter:{...RT}}));
    await c.sees("a partida da outra aba",x=>x.games.includes("na outra aba da bia"));await t.reopen();await wait(3000);const x=await t.has();assert(!x.games.some(g=>/ana$/.test(g)),"misturou: "+x.games);assert.deepEqual(x.english,["1.A2"],"o inglês da ana foi para a bia");
    assert(!/da ana|1\.A1|1\.A9/.test(JSON.stringify([(await o.server.db.query("select * from public.account_sync where player_id=$1",[o.server.people.bia])).rows,(await o.server.db.query("select payload from public.english_progress where player_id=$1",[o.server.people.bia])).rows])));
  },
  async "irmão com conta nova começa do zero, e quem usava sem conta acha o seu"(o) {
    const t=await o.device("tablet"),c=await o.device("celular da bia");
    await t.game("de quem não tem conta");await t.note("nota sem conta");await c.game("da bia");await c.signIn("bia");await c.on();await wait(4000);
    // Responde que não é dela: fica guardado, e ela vê o seu.
    await t.answers("no");let born=await t.born();await t.signIn("bia");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("o da bia",x=>x.games.join()==="da bia"&&!x.notebook.length);
    assert.match(await t.page.locator("body").innerText(),/ficou guardado para quem é dono/);
    born=await t.born();await t.page.evaluate(()=>{void roomLogout();});await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("o de quem não tem conta",x=>x.games.join()==="de quem não tem conta"&&x.notebook.join()==="nota sem conta");
    // É da ana: guarda na conta dela. Depois uma conta vazia entra: zero, sem pergunta, e nada da ana vai para ela.
    await t.answers("yes");await t.signIn("ana");await t.on();await wait(4000);await t.signOut();born=await t.born();await t.signIn("carla");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await wait(5000);
    let x=await t.has();assert.deepEqual([x.games,x.notebook,x.puzzles,x.english,x.rating?.n??0],[[],[],0,[],0],"a conta nova não começou do zero");assert.deepEqual(await t.asked(),[]);
    await t.game("primeira da conta nova");await wait(5000);await t.signOut();born=await t.born();await t.signIn("ana");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("ana",x=>x.games.join()==="de quem não tem conta");
    // Os dois eram da mesma pessoa: ela junta, em Sincronização.
    await t.on();await wait(5000);await t.page.evaluate(()=>void openSync());await t.page.locator("#syncMine").waitFor();born=await t.born();await t.page.locator("#syncMine").click();await t.page.waitForFunction(born=>window.born!==born,born,{timeout:25000});await t.sees("os dois juntos",x=>x.games.length===2&&x.notebook.length===1);await t.on();
  },
  async "uma conta vazia passa pelo aparelho: quem volta e sai continua vendo o seu"(o) {
    const t=await o.device("tablet");await t.game("da ana");await t.note("ana");await t.signIn("ana");await t.on();await wait(4000);await t.signOut();
    let born=await t.born();await t.signIn("bia");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("bia vazia",x=>!x.games.length);await t.on();await t.signOut();await wait(1500);
    born=await t.born();await t.signIn("ana");await t.page.waitForFunction(born=>window.born!==born,born,{timeout:20000});await t.sees("ana",x=>x.games.join()==="da ana");await t.on();born=await t.born();await t.signOut();await wait(2500);
    assert.equal(await t.born(),born,"a página abriu de novo sozinha");const x=await t.has();assert.deepEqual([x.games,x.notebook],[["da ana"],["ana"]],"o progresso sumiu da tela");
    assert.deepEqual(await t.page.evaluate(async()=>(await accountPeople.others("")).filter(one=>!one.owner)),[],"guardou uma gaveta vazia");
  },
  async "queda no meio da troca: ou antes, ou depois, nunca misturado"(o) {
    const t=await o.device("tablet");await t.game("da ana");await t.note("ana");await t.puzzle(1);await t.signIn("ana");await t.on();await wait(4000);await t.signOut();
    let who="ana";const whole=async()=>{const x=await t.has(),owner=await t.page.evaluate(()=>accountSync.state()&&JSON.parse(localStorage.getItem("lcSync")).owner.slice(-36));return {owner,x};};
    const mine={};let cut=0;for (let n=0;n<16;n++) {
      // A página cai contando do começo da gravação: antes dela, nela e logo depois.
      const next=who==="ana"?"bia":"ana";await t.page.evaluate(ms=>{const real=HistoryStore.prototype.prepareRestore;HistoryStore.prototype.prepareRestore=function(...a){sessionStorage.setItem("caiu","1");if (ms) setTimeout(()=>location.reload(),ms-1);else location.reload();return real.apply(this,a);};},n);
      const before=await t.born();await t.signIn(next);await t.page.waitForFunction(b=>window.born!==b,before,{timeout:20000});cut+=await t.page.evaluate(()=>{const was=Number(sessionStorage.getItem("caiu"));sessionStorage.removeItem("caiu");return was;});
      const {x}=await whole();assert(x.games.every(g=>g==="da ana")||!x.games.length,"misturou");assert(x.games.length===x.notebook.length&&x.puzzles===x.games.length,"metade de cada um: "+JSON.stringify([n,x.games,x.notebook,x.puzzles]));
      // A sessão volta sozinha e a troca termina.
      await t.sees(next,y=>next==="ana"?y.games.length===1&&y.notebook.length===1:!y.games.length&&!y.notebook.length,25000);await t.on();await t.signOut();who=next;
    }
    assert.equal(cut,16,"nem todas as quedas foram durante a troca");
    // O Android grava o banco na hora e o resto segundos depois: reabre com os ajustes velhos e o banco novo.
    const stale=await t.page.evaluate(()=>({...localStorage}));await t.signIn("ana");await t.sees("ana",y=>y.games.length===1);await t.on();await t.page.evaluate(old=>{localStorage.clear();for (const [k,v] of Object.entries(old)) localStorage.setItem(k,v);},stale);await t.reopen();
    const x=await t.has();assert.deepEqual([x.games,x.notebook,x.puzzles],[["da ana"],["ana"],1],"os ajustes velhos ficaram com o banco novo");
  },
  async "medida: quem tem 2 mil partidas faz uma sequência de puzzles"(o) {
    const a=await o.device("celular");await a.signIn("ana");
    await a.page.evaluate(async()=>{await historyReady;const games=[],bases=[];for (let n=0;n<40;n++) {const chess=new Chess(),moves=[];let r=n*7919+1;for (let k=0;k<50&&!chess.game_over();k++) {const legal=chess.moves();r=(r*1103515245+12345)%2147483648;const m=legal[r%legal.length];chess.move(m);moves.push(m);}
      bases.push(moves);}
      for (let n=0;n<2000;n++) games.push({d:"25/12/2026",playedAt:1.75e12+n*6e4,m:"bot",br:500,c:"w",r:"Brancas venceram",mv:bases[n%40],fav:0});
      const {revision}=await savedHistory({includeAnalysis:false});await joinHistoryGames(revision,{add:games,remove:[],change:[]},()=>{});});
    // Um puzzle resolvido só conta de novo no dia da revisão: os trinta últimos ficam para a sequência.
    const left=await a.page.evaluate(()=>{const ids=[...puzzleBaseEntries().keys()],last=ids.length-30;for (const id of ids.slice(0,last)) registerPuzzle({id,rating:1000,theme:"mate",marks:["correct"]});return last;});assert(left>30,"poucos puzzles no app: "+left);
    const count=()=>structuredClone(o.server.spent[o.server.people.ana]??{}),diff=(x,y)=>Object.fromEntries(Object.keys(y).map(k=>[k,y[k]-(x[k]??0)]));
    let from=count(),t=Date.now();await a.on();await a.page.evaluate(()=>accountSync.touch());await a.page.waitForFunction(()=>accountSync.state().status==="done",null,{timeout:90000});times["2 mil partidas: primeira vez"]={ms:Date.now()-t,...diff(from,count())};
    const b=await o.device("tablet");from=count();t=Date.now();await b.signIn("ana");await b.page.waitForFunction(()=>H.length===2000,null,{timeout:90000});times["2 mil partidas: aparelho novo"]={ms:Date.now()-t,...diff(from,count())};await wait(8000);
    const twelve=async(at)=>{const x=count(),had=(await a.has()).puzzles;await a.page.evaluate(()=>{selectTab("aprender");startPuzzleEntry([...puzzleBaseEntries().values()].find(entry=>entry.length>2));});for (let n=0;n<12;n++) {await a.puzzle(at+n);await wait(5000);}assert.equal((await a.has()).puzzles,had+12,"o teste não resolveu puzzles novos");await a.page.evaluate(()=>selectTab("jogar"));await wait(8000);const y=diff(x,count());assert(y.chamadas>0,"nenhum puzzle foi guardado na conta");return y;};
    times["12 puzzles em 1 minuto, os dois abertos"]=await twelve(left);from=count();await a.game("grande");await b.sees("partida",x=>x.games.includes("grande"));times["uma partida, com 2 mil guardadas"]=diff(from,count());
    await alike(a,b);await b.page.close();await wait(2000);times["12 puzzles em 1 minuto, o outro fechado"]=await twelve(left+15);
  },
  async "parado, quase não gasta"(o) {
    const a=await o.device("celular"),b=await o.device("tablet");await a.game("g");await a.signIn("ana");await b.signIn("ana");await b.sees("partida",x=>x.games.includes("g"));await wait(15000);
    const before=structuredClone(o.server.spent[o.server.people.ana]);await wait(60000);const after=o.server.spent[o.server.people.ana];times["chamadas em 1 minuto parado, dois aparelhos"]=after.chamadas-before.chamadas;assert(after.chamadas-before.chamadas<=1,"consulta demais: "+(after.chamadas-before.chamadas));
    const one=structuredClone(after);await a.game("mais uma");await b.sees("partida",x=>x.games.includes("mais uma"));await wait(4000);const end=o.server.spent[o.server.people.ana];times["uma partida gasta"]=Object.fromEntries(Object.keys(end).map(k=>[k,end[k]-(one[k]??0)]));assert(end.chamadas-one.chamadas<=5,"uma partida gastou "+(end.chamadas-one.chamadas)+" chamadas");
  }
};
(async()=>{
  let bad=0;
  for (const [name,work] of Object.entries(cases)) if (!only||name.includes(only)) {
    const o=await openDevices({without:/sem a 048/.test(name)?["048"]:[]});
    let limit;try {await Promise.race([work(o),new Promise((_,no)=>{limit=setTimeout(()=>no(new Error("passou de 4 minutos")),240000);})]);clearTimeout(limit);assert.deepEqual(o.errors,[]);console.log("ok "+name);} catch (e) {bad++;console.log("FALHOU "+name+"\n  "+(e.stack||e.message));if (process.env.LANCE_SYNC_LOG) {console.log(o.server.log.map(x=>x.type+" "+x.status+" "+x.up+"/"+x.down).join("; "));for (const d of o.all) console.log(d.name,JSON.stringify(await d.page.evaluate(()=>({sync:readSaved("lcSync",null),on:accountSync.mine(),asked:window.asked,erros:window.__e,estado:accountSync.state()})).catch(e=>e.message)));}
    if (process.env.FOTO) for (const d of o.all) await d.page.screenshot({path:process.env.FOTO+"-"+d.name+".png"}).catch(()=>{});} finally {await o.close();}
  }
  console.log("tempos em ms: "+JSON.stringify(times));if (bad) {console.error("FAIL "+bad+" casos");process.exit(1);}console.log("PASS dois aparelhos e uma conta");process.exit(0);
})();
