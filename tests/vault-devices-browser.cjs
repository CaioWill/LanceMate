// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O inglês inteiro na conta, em arquivos: aparelhos novos e um da 1.3.5 na mesma conta. O servidor é o deste computador, com a proposta 053.
if (!process.features.typescript) {
  const {spawnSync}=require("node:child_process"),run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(spawnSync(run,["--no-warnings",__filename,...process.argv.slice(2)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const assert=require("node:assert/strict"),{openDevices}=require("./account-sync-devices.cjs"),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),only=process.argv[2];
const Merge=require("../app/core/english-merge.js"),DAY=864e5;
/* Um aluno que não cabe na cópia antiga: 2.000 cartões, 2.400 frases, 40 tentativas e 6 erros com texto em cada habilidade, no formato do curso. */
function student(words=2000,sentences=2400,skills=327) {
  const now=Date.now(),day=t=>new Date(t).toISOString().slice(0,10).replace(/-0/g,"-"),text=(i,j)=>"the student number "+i+" wrote this answer "+j+" with one wrong word",id=i=>"c"+(1+i%60)+".A"+(1+Math.floor(i/60)%40);
  const D={v:2,began:true,unit:"1",steps:{},quiz:{},cards:{},extra:{},short:{},ref:{},reports:[],M:{v:2,pts:{},done:{},log:[],hist:{},n:300,back:{},days:{}}};
  for (let i=0;i<words;i++) D.cards["palavra"+i]={lv:1+i%5,due:now+DAY*(1+i%30),n:4+i%9,err:i%4,run:i%6,last:now-DAY*(1+i%200)};
  for (let i=0;i<sentences;i++) D.M.done[id(i)]={ok:true,ts:now-DAY*(2+i%300)-i*1000,times:3};
  for (let i=0;i<skills;i++) {
    const at=k=>now-DAY*(1+k)-i*60000;
    D.M.pts["ponto"+i]={opp:40,err:6,days:[day(at(5)),day(at(0))],step:1,due:now+DAY*(1+i%9),run:3,lesson:0,ev:Array.from({length:6},(_,k)=>({ts:at(5-k),id:id(i+k),resp:text(i,k),right:text(i,k+9)})),tr:Array.from({length:40},(_,k)=>[at(39-k),k%7?1:0])};
  }
  D.M.log=Array.from({length:300},(_,i)=>({id:id(i),ok:i%5!==0,state:i%5?"certa":"errada",resp:text(i,0),right:text(i,1),p:["ponto"+i%skills],ts:now-DAY-i*60000}));
  return Merge.full(Merge.merge(structuredClone(D),structuredClone(D),now));
}
const whole=x=>Object.keys(x.M.pts).length===327&&Object.values(x.M.pts).every(p=>p.tr.length===40&&p.ev.length===6&&p.ev.every(e=>e.resp&&e.right));
const saved=d=>d.page.evaluate(()=>readSaved("lcEnglish",null)), size=x=>Buffer.byteLength(JSON.stringify(x));
const put=(d,value)=>d.page.evaluate(value=>{writeSaved("lcEnglish",value);syncTouch("english");},value);
const study=(d,id)=>d.page.evaluate(id=>{const v=readSaved("lcEnglish",null);v.M.done[id]={ok:true,ts:Date.now(),times:1};v.cards["nova "+id]={lv:1,due:Date.now()+864e5,n:1,err:0,last:Date.now()};writeSaved("lcEnglish",v);syncTouch("english");},id);
// A marca que a 1.3.5 guarda sem saber (M.cofre) não é progresso.
const full=x=>{const {cofre,...M}=x.M;return Merge.full({...x,M});};
/* Os primeiros campos que não são iguais. */
function apart(x,y,at="",out=[]) {
  if (out.length>5) return out;
  if (x&&y&&typeof x==="object"&&typeof y==="object") for (const k of new Set([...Object.keys(x),...Object.keys(y)])) apart(x[k],y[k],at+"/"+k,out);
  else if (x!==y) out.push(at+" "+JSON.stringify(x)?.slice(0,80)+" ≠ "+JSON.stringify(y)?.slice(0,80));
  return out;
}
async function equal(a,b,what,ms=30000) {
  const until=Date.now()+ms;for (;;) {const [x,y]=[await saved(a),await saved(b)];if (x&&y&&Merge.same(full(x),full(y))) return x;if (Date.now()>until) assert.fail(what+": "+[x,y].map(v=>v&&[size(v),Object.keys(v.M?.done??{}).length,Object.keys(v.cards??{}).length].join("/")).join(" ≠ ")+"\n"+(x&&y?apart(full(x),full(y)).join("\n"):""));await wait(200);}
}
const calls=(o,from=0)=>o.server.log.slice(from).map(x=>x.type).filter(type=>/vault|english/.test(type));
/* Parado de verdade: nenhuma gravação do inglês durante um tempo inteiro, com o que cada aparelho verifica sozinho. */
async function calm(o,what,ms=12000) {
  await wait(4000);const from=o.server.log.length;await wait(ms);const wrote=calls(o,from).filter(type=>/Write|commit|upload|ticket/.test(type));assert.deepEqual(wrote,[],what+": gravação sem fim");
}
const cases={
  async "celular novo igual ao antigo"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("celular");await put(a,student());await a.signIn("ana");await a.on();
      const b=await o.device("tablet");await b.signIn("ana");await b.on();const x=await equal(a,b,"o tablet não recebeu tudo");
      assert(whole(x),"histórico ou textos cortados");
      assert(size(x)>460*1024,"o aluno do teste cabia na cópia antiga");
      const old=(await o.server.db.query("select octet_length(payload::text) n from public.english_progress")).rows;assert.deepEqual(old,[],"sem app antigo, nada de inglês no banco");
      await calm(o,"dois novos");const from=o.server.log.length;await study(a,"c61.A1");const t=Date.now();for (;;) {if ((await saved(b)).M.done["c61.A1"]) break;assert(Date.now()-t<20000,"a frase não chegou: "+JSON.stringify(calls(o,from)));await wait(100);}
      const down=o.server.log.slice(from).filter(x=>/vault/.test(x.type)).reduce((n,x)=>n+x.down+x.up,0);assert(down<8000,"uma frase gastou "+down+" bytes: "+JSON.stringify(o.server.log.slice(from).map(x=>[x.type,x.up,x.down,x.status])));
      console.log("   uma frase chega em "+(Date.now()-t)+" ms e gasta "+down+" bytes; o progresso tem "+Math.round(size(x)/1024)+" KB");
      assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "a 1.3.5 no meio"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("novo"),old=await o.device("antigo",{version:"v1.3.5"});
      await put(old,student());await old.signIn("ana");await old.on();for (const until=Date.now()+30000;!calls(o).includes("englishWrite");) {assert(Date.now()<until);await wait(200);}
      await a.signIn("ana");await a.on();for (const until=Date.now()+30000;Object.keys((await saved(a))?.cards??{}).length<2000;) {assert(Date.now()<until,"o novo não recebeu o do antigo");await wait(200);}
      await wait(3000);await study(a,"c61.A1");for (const until=Date.now()+30000;!(await saved(old)).M.done["c61.A1"];) {assert(Date.now()<until,"o antigo não recebeu a frase do novo");await wait(200);}
      await study(old,"c61.A2");for (const until=Date.now()+30000;!(await saved(a)).M.done["c61.A2"];) {assert(Date.now()<until,"o novo não recebeu a frase do antigo");await wait(200);}
      const c=await o.device("terceiro");await c.signIn("ana");await c.on();await equal(a,c,"o terceiro ficou diferente do novo");
      await Promise.all([study(a,"c61.A3"),study(old,"c61.A4"),study(c,"c61.A5")]);
      for (const d of [a,old,c]) for (const until=Date.now()+40000;;) {const x=await saved(d);if (["A1","A2","A3","A4","A5"].every(k=>x.M.done["c61."+k])) break;assert(Date.now()<until,d.name+": falta frase dos outros");await wait(200);}
      for (const d of [a,old,c]) {const x=await saved(d);assert(Object.keys(x.M.done).every(k=>x.M.done[k].times<=3),d.name+": contou duas vezes");}
      await calm(o,"dois novos e um antigo",20000);
      // O antigo é atualizado: o que só ele tinha inteiro vai para a conta, e todos ficam iguais.
      await old.update();await equal(old,a,"depois de atualizar",60000);const x=await saved(a);assert(whole(x),"o histórico inteiro não chegou depois da atualização");
      await calm(o,"os três novos");assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "queda em cada ponto"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("celular"),b=await o.device("tablet");await put(a,student(300,300,60));await a.signIn("ana");await a.on();await b.signIn("ana");await b.on();await equal(a,b,"começo");let n=0;
      for (const cut of ["ticket","upload","commit"]) for (const after of [false,true]) {
        Object.assign(o.server.state,{cut,after});const id="c70.A"+(++n);await study(a,id);
        for (const until=Date.now()+90000;!(await saved(b)).M.done[id];) {assert(Date.now()<until,"queda "+(after?"depois":"antes")+" de "+cut+": a frase não chegou");await wait(200);}
        assert.equal(o.server.state.cut,null,"a queda não aconteceu");const x=await equal(a,b,"queda em "+cut);assert.equal(x.M.done[id].times,1);
      }
      assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "apagar a cópia da conta"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("celular"),b=await o.device("tablet");await put(a,student(50,60,9));await a.signIn("ana");await a.on();await b.signIn("ana");await b.on();await equal(a,b,"começo");
      await b.answers("no");await a.page.evaluate(()=>accountSync.erase());const live=async()=>(await o.server.db.query("select count(*)::int n from lance_vault.file where state<>'trash'")).rows[0].n;assert.equal(await live(),0,"sobrou arquivo valendo");
      await wait(6000);assert.equal(await live(),0,"o outro aparelho trouxe a cópia de volta sem perguntar");assert((await b.asked()).includes("Continuar guardando na conta?"),"não perguntou");assert.equal(Object.keys((await saved(b)).cards).length,50,"apagou o que era do aparelho");
      await o.server.db.query("update lance_vault.file set until=now()-interval '1 day'");await o.server.vault.sweep();assert.equal(o.server.vault.bytes.size,0,"a limpeza deixou arquivo");
    } finally {await o.close();}
  },
  async "versão mais nova na conta"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("novo");await put(a,student(50,60,9));await a.signIn("ana");await a.on();for (const until=Date.now()+30000;!calls(o).includes("vault commit");) {assert(Date.now()<until);await wait(200);}
      await wait(3000);await o.server.db.query("update lance_vault.file set format=2");const files=(await o.server.db.query("select path from lance_vault.file order by path")).rows;
      const b=await o.device("parado no tempo");await b.game("minha");await b.sentence("1.A1");await b.signIn("ana");
      const says=()=>b.page.evaluate(()=>accountSync.says());for (const until=Date.now()+30000;!/Atualize o LanceMate/.test(await says());) {assert(Date.now()<until,"não avisou: "+await says());await wait(300);}
      await a.sees("a partida do outro",x=>x.games.includes("minha"));assert.deepEqual((await b.has()).english,["1.A1"],"mexeu no inglês do aparelho");await b.sentence("1.A2");await wait(6000);
      assert.deepEqual((await o.server.db.query("select path from lance_vault.file order by path")).rows,files,"gravou por cima de uma versão mais nova");
    } finally {await o.close();}
  },
  async "o app antigo que ninguém usa mais"() {
    const o=await openDevices({files:true});try {
      const old=await o.device("antigo",{version:"v1.3.5"}),weigh=async()=>(await o.server.db.query("select octet_length(payload::text) n,revision from public.english_progress")).rows[0]??{n:0};
      await put(old,student());await old.signIn("ana");await old.on();for (const until=Date.now()+30000;(await weigh()).n<1e5;) {assert(Date.now()<until);await wait(200);}
      await old.offline(true);await o.server.db.query("update public.english_progress set updated_at=now()-interval '100 days'");
      const a=await o.device("novo");await a.signIn("ana");await a.on();for (const until=Date.now()+30000;(await weigh()).n>400;) {assert(Date.now()<until,"a cópia antiga continua pesando "+(await weigh()).n);await wait(200);}
      const b=await o.device("outro novo");await b.signIn("ana");await b.on();await equal(a,b,"o segundo novo");assert.equal(Object.keys((await saved(b)).cards).length,2000);await calm(o,"sem app antigo");
      // Meses depois o antigo volta: ninguém perde nada, ele não acha que a cópia foi apagada, e volta a ser atendido.
      await study(old,"c61.A7");await old.offline(false);for (const until=Date.now()+60000;!(await saved(a)).M.done["c61.A7"];) {assert(Date.now()<until,"o que o antigo fez não chegou");await wait(300);}
      assert.deepEqual(await old.asked(),["Guardar seu progresso na conta?"],"só a pergunta da primeira entrada; achar a cópia quase vazia não é achar que apagaram");assert.equal(Object.keys((await saved(old)).cards).length,2001);await study(a,"c61.A8");for (const until=Date.now()+60000;!(await saved(old)).M.done["c61.A8"];) {assert(Date.now()<until,"o antigo deixou de receber");await wait(300);}
      await calm(o,"o antigo voltou",20000);assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "o app antigo apaga a cópia da conta"() {
    const o=await openDevices({files:true});try {
      const old=await o.device("antigo",{version:"v1.3.5"}),a=await o.device("novo");await put(old,student(50,60,9));await old.signIn("ana");await old.on();await a.signIn("ana");await a.on();await wait(9000);await a.answers("no");
      const live=async()=>(await o.server.db.query("select count(*)::int n from lance_vault.file where state<>'trash'")).rows[0].n;assert(await live()>0);await old.page.evaluate(()=>accountSync.erase());
      for (const until=Date.now()+40000;await live();) {assert(Date.now()<until,"os arquivos ficaram na conta");await wait(300);}
      await wait(5000);assert.equal(await live(),0);assert((await a.asked()).includes("Continuar guardando na conta?"));assert.equal(Object.keys((await saved(a)).cards).length,50);
    } finally {await o.close();}
  },
  async "progresso que não cabe na cópia antiga"() {
    const o=await openDevices({files:true});try {
      const old=await o.device("antigo",{version:"v1.3.5"}),a=await o.device("novo"),huge=student(5000,2400,4000);assert.equal(Merge.pack(structuredClone(huge)),null,"este aluno ainda cabe");
      await put(old,student(50,60,9));await old.signIn("ana");await old.on();await a.signIn("ana");await a.on();for (const until=Date.now()+30000;Object.keys((await saved(a))?.cards??{}).length<50;) {assert(Date.now()<until);await wait(200);}
      await put(a,Merge.full(Merge.merge(huge,await saved(a))));await study(old,"c61.A2");for (const until=Date.now()+60000;!(await saved(a)).M.done["c61.A2"];) {assert(Date.now()<until,"a frase do antigo não chegou");await wait(300);}
      await study(a,"c61.A3");assert(!/cheia/.test(await a.page.evaluate(()=>accountSync.says())));
      const b=await o.device("celular novo");await b.signIn("ana");await b.on();const x=await equal(a,b,"o celular novo",90000);assert(x.M.done["c61.A2"]&&x.M.done["c61.A3"]);assert.equal(Object.keys(x.M.pts).length,4000);
      await calm(o,"progresso enorme",15000);assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "recomeço do curso"() {
    const o=await openDevices({files:true});try {
      const old=await o.device("antigo",{version:"v1.3.5"}),a=await o.device("um"),b=await o.device("dois");await put(a,student(300,300,40));await a.signIn("ana");await a.on();
      for (const until=Date.now()+30000;!calls(o).includes("vault commit");) {assert(Date.now()<until);await wait(200);}
      await b.signIn("ana");await b.on();await equal(a,b,"o segundo aparelho");await put(old,student(5,5,2));await old.signIn("ana");await old.on();for (const until=Date.now()+40000;Object.keys((await saved(old))?.cards??{}).length<300;) {assert(Date.now()<until,"o antigo não recebeu");await wait(300);}
      // O segundo e o antigo estão sem internet quando a pessoa recomeça, pelo botão de verdade, no primeiro.
      await b.offline(true);await old.offline(true);await study(b,"c1.B1");
      await a.page.evaluate(async()=>{openShellDestination("english");await new Promise(ok=>appShell.whenReady(ok));const box=document.createElement("div");document.body.append(box);document.querySelector("#englishFrame").contentWindow.EnglishCourse.settings(box);box.querySelector("#englishReset").click();box.querySelector("#englishWipe").click();box.remove();});
      // O que se estudou sem internet depois da última junção fica: na dúvida, o app guarda. Todo o resto sai.
      const none=async(d,kept=[])=>{const x=await saved(d);return Object.keys(x?.M?.done??{}).every(id=>kept.includes(id))&&Object.keys(x?.cards??{}).every(id=>kept.includes(id.replace("nova ","")));};
      for (const until=Date.now()+10000;!(await none(a));) {assert(Date.now()<until,"o botão não recomeçou");await wait(100);}
      await wait(6000);await b.offline(false);await old.offline(false);
      for (const [name,d] of [["o segundo",b],["o antigo",old]]) for (const until=Date.now()+60000;!(await none(d,["c1.B1"]));) {assert(Date.now()<until,name+" não recomeçou");await wait(300);}
      await wait(6000);assert(await none(a,["c1.B1"]),"o que foi jogado fora voltou");assert((await saved(a)).M.done["c1.B1"],"o que foi estudado depois se perdeu");
      await a.sentence("1.A2");for (const [name,d] of [["o segundo",b],["o antigo",old]]) for (const until=Date.now()+60000;!(await saved(d)).M.done["1.A2"];) {assert(Date.now()<until,"o curso novo não chegou: "+name);await wait(300);} // the course is open here: what is done goes through it
      const c=await o.device("celular novo");await c.signIn("ana");await c.on();assert.deepEqual(Object.keys((await equal(a,c,"o celular novo")).M.done).sort(),["1.A2","c1.B1"]);await calm(o,"depois do recomeço");assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "hora do aparelho errada"() {
    const o=await openDevices({files:true});try {
      const clock=async(name,shift)=>{const d=await o.device(name);await d.context.addInitScript(shift=>{const Real=Date;window.Date=class extends Real {constructor(...a) {if (a.length) super(...a);else super(Real.now()+shift);} static now() {return Real.now()+shift;}};},shift);await d.reopen();return d;};
      const a=await o.device("certo");await put(a,student(300,300,40));await a.signIn("ana");await a.on();for (const until=Date.now()+30000;!calls(o).includes("vault commit");) {assert(Date.now()<until);await wait(200);}
      const all=[a];for (const [name,days] of [["adiantado",400],["atrasado",-400]]) {const d=await clock(name,days*DAY);await d.signIn("ana");await d.on();await equal(a,d,name+" não recebeu tudo",60000);all.push(d);}
      for (const [i,d] of all.entries()) await study(d,"c61.A"+(i+1));
      const ids=["c61.A1","c61.A2","c61.A3"];for (const [i,d] of all.entries()) for (const until=Date.now()+90000;!ids.every(id=>d.now?.M.done[id]);) {assert(Date.now()<until,"aparelho "+i+" sem as três frases");await wait(300);d.now=await saved(d);}
      // O aparelho certo traz para hoje o que está marcado para meses à frente (mend): a hora difere, o que foi feito não.
      const work=x=>[Object.keys(x.M.done).sort(),Object.keys(x.cards).sort(),Object.keys(x.M.pts).sort(),Object.values(x.M.pts).map(p=>[p.opp,p.tr.length,p.ev.map(e=>e.resp).sort()]).sort()];
      const x=await saved(a);assert.equal(Object.keys(x.cards).length,303);assert.equal(Object.keys(x.M.pts).length,40);for (const d of all.slice(1)) assert.deepEqual(work(await saved(d)),work(x));
      await calm(o,"com horas diferentes",20000);assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "a ponte do Android"() {
    const o=await openDevices({files:true});try {
      const a=await o.device("computador");await put(a,student());await a.signIn("ana");await a.on();for (const until=Date.now()+30000;!calls(o).includes("vault commit");) {assert(Date.now()<until);await wait(200);}
      // Como NativeOnline.java: pedaços de 12 KB em base64, só os caminhos conhecidos, os limites de OnlinePolicy.java e JSON só onde é JSON.
      const b=await o.device("android");await b.context.addInitScript(host=>{
        const jobs=new Map(),CHUNK=12*1024,ID="[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",up=new RegExp("^/storage/v1/object/progresso/"+ID+"/english/"+ID+"$"),down=new RegExp("^/storage/v1/object/authenticated/progresso/"+ID+"/english/"+ID+"$");
        window.androidFiles=[];
        window.LanceOnline={
          begin(id,path,token) {if (jobs.size>=3||!/^\/(auth|functions|rest\/v1\/rpc)\//.test(path)&&!up.test(path)&&!down.test(path)) return false;jobs.set(id,{path,token,body:[]});return true;},
          append(id,text) {const job=jobs.get(id),bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));if (bytes.length>CHUNK) return false;job.body.push(...bytes);return job.body.length<=(up.test(job.path)?4000000:516*1024);},
          commit(id) {
            const job=jobs.get(id);if (!job.body.length) return false;const file=down.test(job.path),sent=up.test(job.path);if (file||sent) window.androidFiles.push([file?"down":"up",job.body.length]);
            fetch(host+job.path,{method:file?"GET":job.path==="/auth/v1/user"?"PUT":"POST",headers:{"Content-Type":sent?"application/octet-stream":"application/json",...(job.token?{Authorization:"Bearer "+job.token}:{})},body:file?undefined:new Uint8Array(job.body)})
              .then(async r=>{const type=r.headers.get("content-type")??"",ok=/json/.test(type)||file&&r.status===200&&type==="application/octet-stream";job.answer=ok?new Uint8Array(await r.arrayBuffer()):new Uint8Array();if (jobs.get(id)===job) lanceOnlineReady(id,r.status,job.answer.length);},()=>{if (jobs.get(id)===job) lanceOnlineReady(id,0,0);});return true;
          },
          readChunk(id,at) {return btoa(String.fromCharCode(...jobs.get(id).answer.subarray(at,at+CHUNK)));},
          cancel(id) {jobs.delete(id);}
        };
      },"https://testlance.supabase.co");
      await b.reopen();await b.signIn("ana");await b.on();const x=await equal(a,b,"o Android não recebeu tudo",60000);assert(whole(x));
      await b.page.evaluate(()=>{window.androidFiles.length=0;});await study(b,"c61.A1");for (const until=Date.now()+30000;!(await saved(a)).M.done["c61.A1"];) {assert(Date.now()<until,"a frase do Android não chegou");await wait(200);}
      const files=await b.page.evaluate(()=>window.androidFiles);assert(files.some(([way,size])=>way==="up"&&size<2000),JSON.stringify(files));assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  },
  async "servidor sem os arquivos"() {
    const o=await openDevices();try {
      const a=await o.device("celular"),b=await o.device("tablet");await put(a,student(50,60,9));await a.signIn("ana");await a.on();await b.signIn("ana");await b.on();await equal(a,b,"como hoje");
      assert(!calls(o).some(type=>/vault/.test(type)));assert(calls(o).includes("englishWrite"));await calm(o,"sem o cofre");assert.deepEqual(o.errors,[]);
    } finally {await o.close();}
  }
};
(async()=>{for (const [name,work] of Object.entries(cases)) {if (only&&!name.includes(only)) continue;const t=Date.now();await work();console.log("PASS "+name+" ("+Math.round((Date.now()-t)/1000)+" s)");}})().catch(error=>{console.error("FAIL",error);process.exit(1);});
