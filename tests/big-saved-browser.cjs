// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O inglês sai do localStorage e mora no banco do histórico: a mudança, o que acontece se ela cai no meio, e o que cabe agora.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),only=process.argv[2];
const D=(done,more={})=>({v:2,began:true,unit:"1",reports:[],steps:{},quiz:{},cards:Object.fromEntries(done.map(id=>["w"+id,{lv:1,due:Date.now()+864e5,n:1,err:0,last:Date.now()}])),extra:{},short:{},ref:{},M:{v:2,pts:{},done:Object.fromEntries(done.map(id=>[id,{ok:true,ts:Date.now()-6e5,times:1}])),log:[],hist:{},n:0,back:{},days:{}},...more});
const url=process.env.LANCE_TEST_URL.replace(/\/$/,"");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox","--mute-audio"]});
  const fresh=async()=>{const c=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:800}}),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await openWorkspace(p,url);return {c,p,errors};};
  const ready=p=>p.waitForFunction(()=>typeof historyReady!=="undefined"&&!document.documentElement.dataset.startup&&window.bigSaved.home("lcEnglish"),null,{timeout:20000});
  const again=async p=>{await p.reload();await ready(p);};
  const now=p=>p.evaluate(()=>({big:JSON.parse(bigSaved.get("lcEnglish")||"null"),old:localStorage.getItem("lcEnglish"),before:JSON.parse(bigSaved.get("lcEnglishBefore")||"null")}));
  // O que está mesmo no banco, sem passar pelo app.
  const stored=(p,key="saved:lcEnglish")=>p.evaluate(key=>new Promise((ok,no)=>{const r=indexedDB.open("lance-certo-history");r.onerror=()=>no(r.error);r.onsuccess=()=>{const g=r.result.transaction("state").objectStore("state").get(key);g.onsuccess=()=>{ok(g.result??null);r.result.close();};};}),key);
  const plant=(p,key,value)=>p.evaluate(([key,value])=>new Promise(ok=>{const r=indexedDB.open("lance-certo-history");r.onsuccess=()=>{const t=r.result.transaction("state","readwrite");t.objectStore("state").put(value,key);t.oncomplete=()=>{r.result.close();ok();};};}),[key,value]);
  const course=p=>p.evaluate(async()=>{openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));});
  const cases={
    async "a mudança"() {
      const {c,p,errors}=await fresh();await p.evaluate(d=>{localStorage.setItem("lcEnglish",JSON.stringify(d));localStorage.setItem("lcEnglishBefore",JSON.stringify({at:Date.now()-1000,data:d}));},D(["1.A1","1.A2"]));
      await again(p);let x=await now(p);assert.deepEqual(Object.keys(x.big.M.done),["1.A1","1.A2"]);assert.equal(x.old,null,"o antigo ficou para trás");assert(x.before.data);assert.equal(await stored(p),JSON.stringify(x.big));
      await again(p);assert.deepEqual((await now(p)).big,x.big);
      // O curso, dentro da moldura, lê e grava no mesmo lugar.
      await course(p);await p.evaluate(()=>{const S=document.querySelector("#englishFrame").contentWindow.EnglishStore;S.data.M.done["1.A3"]={ok:true,ts:Date.now(),times:1};if(!S.save())throw Error("não gravou");});
      await again(p);x=await now(p);assert(x.big.M.done["1.A3"]);assert.equal(x.old,null);assert.deepEqual(errors,[]);await c.close();
    },
    async "queda no meio da mudança, e uma versão antiga que voltou a gravar"() {
      const {c,p}=await fresh();await p.evaluate(d=>localStorage.setItem("lcEnglish",JSON.stringify(d)),D(["1.A1"]));await again(p);const was=await stored(p);
      // Gravou no banco e caiu antes de apagar o antigo: os dois iguais.
      await p.evaluate(t=>localStorage.setItem("lcEnglish",t),was);await again(p);assert.deepEqual((await now(p)).big,JSON.parse(was));assert.equal((await now(p)).old,null);
      // O site voltou à versão anterior por um tempo, e a pessoa estudou nela: os dois se juntam.
      await p.evaluate(d=>localStorage.setItem("lcEnglish",JSON.stringify(d)),D(["1.B7"]));await again(p);assert.deepEqual(Object.keys((await now(p)).big.M.done).sort(),["1.A1","1.B7"]);
      // Um antigo estragado não leva o bom junto, e um banco estragado é guardado à parte.
      await p.evaluate(()=>localStorage.setItem("lcEnglish","{quebrado"));await again(p);assert.deepEqual(Object.keys((await now(p)).big.M.done).sort(),["1.A1","1.B7"]);
      await plant(p,"saved:lcEnglish",'{"v":2,"M":');await again(p);assert.equal((await now(p)).big,null);assert.equal(await stored(p,"aside:lcEnglish"),'{"v":2,"M":');await c.close();
    },
    async "o app abre direto no inglês"() {
      // A página do curso é criada junto com o app, antes de o banco responder: ela não pode achar que não há nada, e gravar isso por cima.
      const {c,p,errors}=await fresh();await p.evaluate(d=>{localStorage.setItem("lcEnglish",JSON.stringify(d));localStorage.setItem("lcCourse",'"english"');},D(["1.A1","1.A2"]));
      await c.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...rest){const q=open.call(this,name,...rest);if(name!=="lance-certo-history")return q;
        let work=null;Object.defineProperty(q,"onsuccess",{set(f){work=f;}});q.addEventListener("success",e=>setTimeout(()=>work?.call(q,e),700));return q;};});
      for (let i=0;i<3;i++) {
        await again(p);await p.waitForFunction(()=>document.querySelector("#englishFrame")?.contentWindow?.EnglishCourse);
        assert.deepEqual(Object.keys(await p.evaluate(()=>document.querySelector("#englishFrame").contentWindow.EnglishStore.data.M.done)),["1.A1","1.A2"],"o curso abriu vazio");
        await p.evaluate(()=>{selectTab("config");selectTab("english");document.querySelector("#englishFrame").contentWindow.EnglishStore.save();});await p.evaluate(()=>bigSaved.settled());
        assert.deepEqual(Object.keys(JSON.parse(await stored(p)).M.done),["1.A1","1.A2"],"gravou o vazio por cima");
      }
      assert.deepEqual(errors,[]);await c.close();
    },
    async "recomeçar com o disco cheio"() {
      const {c,p}=await fresh();await p.evaluate(d=>localStorage.setItem("lcEnglish",JSON.stringify(d)),D(["1.A1"]));await again(p);await course(p);
      const said=await p.evaluate(async()=>{const S=document.querySelector("#englishFrame").contentWindow.EnglishStore,real=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){const q=real.call(this,v,k);if(k==="saved:lcEnglishBefore")this.transaction.abort();return q;};
        S.restart();S.save();await new Promise(ok=>setTimeout(ok,300));const safe=await bigSaved.settled(),second=S.restart();IDBObjectStore.prototype.put=real;return {safe,second};});
      assert.deepEqual(said,{safe:false,second:false},"disse que estava guardado");
      const disk=JSON.parse(await stored(p));assert(disk.M.done["1.A1"]||await stored(p,"saved:lcEnglishBefore"),"apagou sem guardar a volta");
      await p.evaluate(()=>bigSaved.settled());await again(p);const x=await now(p);assert(x.big.M.done["1.A1"]||x.before?.data.M.done["1.A1"],"nem o curso, nem a volta dele");await c.close();
    },
    async "o banco não abre"() {
      const {c,p}=await fresh();await p.evaluate(d=>localStorage.setItem("lcEnglish",JSON.stringify(d)),D(["1.A1"]));await again(p);
      await c.addInitScript(()=>{if(sessionStorage.fechado){const open=indexedDB.open.bind(indexedDB);IDBFactory.prototype.open=function(name,...rest){if(name==="lance-certo-history")throw new DOMException("x","UnknownError");return open(name,...rest);};}});
      await p.evaluate(()=>{sessionStorage.fechado=1;});await p.reload();await p.waitForFunction(()=>!document.documentElement.dataset.startup,null,{timeout:20000});
      assert.equal(await p.evaluate(()=>bigSaved.home("lcEnglish")),false);await p.evaluate(d=>writeSaved("lcEnglish",d),D(["1.C1"]));assert(await p.evaluate(()=>localStorage.getItem("lcEnglish")));
      await p.evaluate(()=>{delete sessionStorage.fechado;});await again(p);assert.deepEqual(Object.keys((await now(p)).big.M.done).sort(),["1.A1","1.C1"],"o que foi feito sem o banco não se juntou");await c.close();
    },
    async "não consegue gravar"() {
      const {c,p}=await fresh();await p.evaluate(d=>localStorage.setItem("lcEnglish",JSON.stringify(d)),D(["1.A1"]));await again(p);await course(p);
      const save=id=>p.evaluate(id=>{const S=document.querySelector("#englishFrame").contentWindow.EnglishStore;S.data.M.done[id]={ok:true,ts:Date.now(),times:1};return S.save();},id);
      await p.evaluate(()=>{const real=IDBObjectStore.prototype.put;window.fix=()=>{IDBObjectStore.prototype.put=real;};IDBObjectStore.prototype.put=function(value,key){if(String(key).startsWith("saved:")){this.transaction.abort();throw new DOMException("x","QuotaExceededError");}return real.apply(this,arguments);};});
      await save("1.A2");await wait(200);assert.equal(await p.evaluate(()=>bigSaved.settled()),false);assert.equal(await save("1.A3"),false,"não avisou que não gravou");
      await p.evaluate(()=>window.fix());await save("1.A4");await wait(200);assert.equal(await p.evaluate(()=>bigSaved.settled()),true);assert.deepEqual(Object.keys(JSON.parse(await stored(p)).M.done).sort(),["1.A1","1.A2","1.A3","1.A4"]);await c.close();
    },
    async "fechado logo depois de gravar"() {
      const {c}=await fresh();for (let i=0;i<8;i++) {
        const p=await c.newPage();await p.goto(url+"/");await ready(p);
        await p.evaluate(([i,d])=>{const v=JSON.parse(bigSaved.get("lcEnglish")||"null")??d;v.M.done["1.A"+(i+1)]={ok:true,ts:Date.now(),times:1};v.enche="x".repeat(2e6);writeSaved("lcEnglish",v);if(i%2)location.reload();else window.close();},[i,D([])]).catch(()=>{});
        await wait(i%3*30);await p.close().catch(()=>{});
      }
      const p=await c.newPage();await p.goto(url+"/");await ready(p);assert.equal(Object.keys((await now(p)).big.M.done).length,8,"perdeu o que foi gravado antes de fechar");await c.close();
    },
    async "duas abas"() {
      const {c,p}=await fresh(),q=await c.newPage();await q.goto(url+"/");await ready(q);await ready(p);await p.evaluate(d=>writeSaved("lcEnglish",d),D(["1.A1"]));
      await q.waitForFunction(()=>JSON.parse(bigSaved.get("lcEnglish")||"null")?.M.done["1.A1"],null,{timeout:5000});await q.evaluate(()=>{const v=readSaved("lcEnglish",null);v.M.done["1.A2"]={ok:true,ts:Date.now(),times:1};writeSaved("lcEnglish",v);});
      await p.waitForFunction(()=>JSON.parse(bigSaved.get("lcEnglish")).M.done["1.A2"],null,{timeout:5000});await c.close();
    },
    async "o que não cabia"() {
      const {c,p}=await fresh();const size=await p.evaluate(d=>{const text=(i,j)=>"the student number "+i+" wrote this answer "+j+" with one wrong word, and the right one is here";for(let i=0;i<5000;i++){d.cards["word"+i]={lv:3,due:Date.now()+1e8,n:9,err:2,run:3,last:Date.now()};d.M.pts["skill"+i]={opp:40,err:6,days:["2026-12-1"],step:1,due:Date.now(),run:2,lesson:0,tr:Array.from({length:40},(_,k)=>[Date.now()-k*1e6,1]),ev:Array.from({length:6},(_,k)=>({ts:Date.now()-k*1e6,id:"c1.A"+k,resp:text(i,k),right:text(i,k+9)}))};}writeSaved("lcEnglish",d);return bigSaved.get("lcEnglish").length;},D([]));
      assert(size>9e6);await p.evaluate(()=>bigSaved.settled());await again(p);const t=Date.now();const x=await p.evaluate(()=>{const t=performance.now(),v=readSaved("lcEnglish",null);return [Object.keys(v.M.pts).length,Math.round(performance.now()-t)];});assert.equal(x[0],5000);
      console.log("   "+(size/1e6).toFixed(1)+" milhões de caracteres (o localStorage inteiro guarda 5), lidos em "+x[1]+" ms");await c.close();
    },
    async "backup grande que cai antes de o localStorage chegar ao disco"() {
      const {c,p}=await fresh();await p.evaluate(d=>{const D=d;for(let i=0;i<9000;i++)D.M.log.push({id:"c1.A1",ok:true,state:"certa",resp:"x".repeat(900),right:"y",p:[],ts:i});window.big=D;},D(["1.C3"]));
      await p.evaluate(async()=>{const at=localStorage.getItem(RESTORE_MARKER);await restoreData({lch:[],lcEnglish:window.big});if(at===null)localStorage.removeItem(RESTORE_MARKER);else localStorage.setItem(RESTORE_MARKER,at);});
      for (let i=0;i<2;i++) {await p.reload();await wait(1500);await p.waitForFunction(()=>historyStore&&bigSaved.home("lcEnglish"),null,{timeout:15000});const x=await now(p);assert(x.big.M.done["1.C3"]);assert.equal(x.old,null);}
      assert(!JSON.stringify(await p.evaluate(()=>historyStore.studyTransaction("readonly",s=>historyRequest(s.get("committedRestore"))))).includes("lcEnglish"),"guardou o inglês duas vezes");await c.close();
    },
    async "backup que volta"() {
      const {c,p,errors}=await fresh();await p.evaluate(d=>writeSaved("lcEnglish",d),D(["1.A1"]));await p.evaluate(()=>addHistoryGame({...pgnEntry('[White "A"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 e5 1-0'),opponent:"x"}));
      await p.evaluate(async d=>{await restoreData({lch:[],lcEnglish:d});},D(["1.C3"]));let x=await now(p);assert.deepEqual(Object.keys(x.big.M.done),["1.C3"]);assert.deepEqual(Object.keys(JSON.parse(await stored(p)).M.done),["1.C3"]);assert.equal(x.old,null);
      await again(p);assert.deepEqual(Object.keys((await now(p)).big.M.done),["1.C3"]);
      // A volta do backup que falha no fim deixa tudo como estava.
      const failed=await p.evaluate(async d=>{const real=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value,key){if(key==="committedRestore")throw new DOMException("x","QuotaExceededError");return real.apply(this,arguments);};try{await restoreData({lch:[],lcEnglish:d});return "";}catch(e){return e.name;}finally{IDBObjectStore.prototype.put=real;}},D(["1.D4"]));
      assert(failed);assert.deepEqual(Object.keys((await now(p)).big.M.done),["1.C3"]);await again(p);assert.deepEqual(Object.keys((await now(p)).big.M.done),["1.C3"],"a volta que falhou trocou o inglês");assert.deepEqual(errors,[]);await c.close();
    }
  };
  try {for (const [name,work] of Object.entries(cases)) {if (only&&!name.includes(only)) continue;const t=Date.now();await work();console.log("PASS "+name+" ("+Math.round((Date.now()-t)/1000)+" s)");}}
  finally {await browser.close();}
})().catch(error=>{console.error("FAIL",error);process.exit(1);});
