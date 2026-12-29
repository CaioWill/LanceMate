// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Texto hostil no inglês: o que o aluno escreve, dita ou procura, o que a ligação ouve e responde, e uma cópia de segurança
// alterada de propósito aparecem como letras. Nada disso roda, vira peça da tela ou sai para a internet.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{inCourse,frameOf}=require("./english-page.cjs"),{STATES,studied}=require("./english-states.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",origin=new URL(base).origin;
const RUN="(window.top.__furo=window.top.__furo||[]).push(1)";
const ATTACK=`<img src=x-furo onerror="${RUN}">"' data-furo="1" onfocus="${RUN}" autofocus x='<svg data-furo onload="${RUN}"><iframe srcdoc="<script>${RUN}</script>"></iframe>`;
const LISTEN=()=>{ // vê também a peça que aparece e some
  const bad=()=>document.querySelector("[data-furo],[src*='x-furo'],[onerror],[onfocus],[onload],iframe[srcdoc]"),look=()=>{const e=bad();if(e)(window.top.__furo=window.top.__furo||[]).push(e.outerHTML.slice(0,120));};
  new MutationObserver(look).observe(document,{subtree:true,childList:true,attributes:true});};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),bad=[],out=[];let screens=0,shown=0,fields=0;
  const guard=async c=>{await c.addInitScript(LISTEN);c.on("request",r=>{const t=r.url()+(r.postData()||"");if(/furo|onerror/i.test(decodeURIComponent(t.replace(/%(?![0-9a-f]{2})/gi,"%25"))))out.push(r.url().slice(0,160));if(!r.url().startsWith(origin+"/")&&!/^(blob|data):/.test(r.url()))out.push("fora: "+r.url().slice(0,160));});};
  const check=async(p,where)=>{screens++;const f=await (p.app||p).evaluate(()=>{const l=window.__furo||[];window.__furo=[];return l;});if(f.length)bad.push(where+": "+String(f[0]).slice(0,140));};
  const literal=p=>p.evaluate(()=>(document.querySelector(".en-main")?.textContent||"").includes("<img src=x-furo"));
  try{
    const c=await browser.newContext({viewport:{width:390,height:820},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});await guard(c);
    await c.addInitScript(()=>{localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};});
    const p=inCourse(await c.newPage()),errors=[];p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));await p.goto(EN);
    const open=async(d,where)=>{await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));const app=p.app;await app.reload();
      const fine=await app.waitForFunction(()=>{const f=document.querySelector("#englishFrame");return !document.documentElement.dataset.startup&&f?.contentWindow?.EnglishCourse&&f.contentDocument.querySelector(".en-main")?.textContent.trim();},null,{timeout:4000}).then(()=>true,()=>false);
      if(!fine){bad.push((where||"progresso")+": o curso não abriu");if(process.env.VER)console.log(bad.at(-1),(await app.evaluate(()=>{const f=document.querySelector("#englishFrame");return [document.documentElement.dataset.startup,document.documentElement.dataset.course,!!f,f?.contentDocument?.body?.innerText.slice(0,80)].join("|");})),errors.splice(0).slice(0,2));await app.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(studied()));}
      await p.reload();await p.locator(".en-main").waitFor();return fine;};
    const click=async a=>{const b=p.locator(`[data-a=${a}]:visible`).first();if(!await b.count()||await b.isDisabled())return false;await b.click();return true;};
    const tabs=async where=>{for(const t of ["tutor","cartoes","aprender"]){const m=p.locator(`[data-a=tab][data-t=${t}]`).first();if(!await m.isVisible())continue;await m.click();await p.waitForTimeout(40);
      await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>{d.open=true;}));if(await literal(p))shown++;await check(p,where+" › "+t);}};

    // o vigia tem de acusar um furo plantado, e a segunda trava da página não pode deixar o código dele rodar
    await p.evaluate(a=>{document.querySelector(".en-main").insertAdjacentHTML("beforeend",a);},ATTACK);await p.waitForTimeout(300);const bait=await p.app.evaluate(()=>window.__furo||[]);assert(bait.length,"o vigia não viu o furo plantado");
    if(!process.env.VER)assert(!bait.includes(1),"a segunda trava não segurou: o código plantado rodou");await p.app.evaluate(()=>{window.__furo=[];});out.length=0;

    // 1. tudo o que se escreve: frase, ditado, cartão, lacuna, pergunta da história, texto livre
    const wants=["frase","lembrar","usar","ditado","aula-completar","historia-escrita","escrita-livre"],near=(text,word)=>text.split(" ").map((w,i)=>i===2?word:w).join(" ");
    for(const name of wants){const s=STATES.find(x=>x[0]===name);assert(s,name);
      for(const text of [ATTACK,near("The man who lives downstairs is a plumber",ATTACK),"The man "+ATTACK]){
        const d=studied();s[1]?.(d);await open(d);await s[2]?.(p);const field=p.locator("#ans");await field.waitFor();await field.fill(text);await check(p,name+" escrito");
        for(const a of ["check","checkcard","freecheck"])if(await click(a))break;await p.locator(".en-res h1").waitFor();if(await literal(p))shown++;await check(p,name+" conferido");
        if(await click("retry")||await click("freeagain")){await check(p,name+" de novo");await p.locator("#ans").fill(text+" again");for(const a of ["check","freecheck"])if(await click(a))break;await check(p,name+" conferido de novo");}
        await click("show");await check(p,name+" resposta");await click("next");await check(p,name+" depois");await p.reload();await p.locator(".en-main").waitFor();await check(p,name+" reaberto");await tabs(name);}}
    assert(shown>=wants.length*3,"o texto escrito precisa aparecer como letras na tela: apareceu "+shown+" vezes");

    // 2. procurar palavra
    await open(studied());await p.locator("[data-a=tab][data-t=tutor]").first().click();
    for(const at of ["aprender","cartoes","tutor"]){await p.locator(`[data-a=tab][data-t=${at}]`).first().click();const f=p.locator("#enFind");if(!await f.count())continue;await f.first().fill(ATTACK);await p.waitForTimeout(250);await check(p,"procurar em "+at);shown+=1e3;}
    assert(shown>=1e3,"a busca não apareceu em nenhuma aba");

    assert.deepEqual([...new Set(errors)],[],"digitar, ditar e procurar não pode dar erro");

    // 3. cópia de segurança alterada: um campo de cada vez leva o ataque, no valor e no nome
    const full=studied();STATES.find(x=>x[0]==="fim-da-sessao")[1](full);full.extra={"x:heavy":{en:"heavy",pt:"pesado",form:"heavy",s:["He lifted a heavy box.","Ele levantou uma caixa pesada."]}};full.cards["x:heavy"]={lv:2,due:0,n:2,err:0};
    full.free={"23.F":"I went home."};full.short={1:{on:1,ids:["1.A1"]}};full.serie={s1:{e:1,l:0,seen:1,done:{0:{ok:2}}}};full.book={b1:{c:1,p:0,seen:1,done:{0:{ok:2}}}};full.estudo={friends:{seen:1,done:{0:{ok:2},1:{ok:1}}}};for(const x of Object.values(full.M.pts))Object.assign(x,{opp:3,err:1,dk:0});full.M.pts[Object.keys(full.M.pts)[0]].ev=[];full.quiz={"1q0":1};full.ref={1:1};full.fala={n:3,at:Date.now()};full.contest=[{id:"1.A1",resp:"x"}];
    full.calls={n:2,u:["1"],rever:[{antes:"I has",depois:"I have",porque:"Com I, use have.",ts:Date.now()}]};full.reports=[{id:"r1",at:Date.now(),where:"1.A1",text:"x",kind:"frase"}];full.slow=2;
    const kinds=new Map(),walk=(x,path)=>{if(x&&typeof x==="object"){for(const [k,v] of Object.entries(x))walk(v,[...path,k]);}else{const name=path.map((k,i)=>Array.isArray(path.slice(0,i).reduce((o,q)=>o[q],full))||["pts","done","cards","back","days","steps","tal","hit","extra"].includes(path[i-1])?"*":k).join(".");(kinds.get(name)||kinds.set(name,[]).get(name)).push(path);}};walk(full,[]);
    assert(kinds.size>50,"campos guardados: "+kinds.size);
    // as listas do livro, da série e do estudo, onde os acertos guardados aparecem escritos
    const stories=async where=>{for(const steps of [["livro",'data-i="0"'],["serieabre",'data-i="0"'],["estudo",'data-t="serie"',"estudoobra",'data-u="friends"']]){
      if(await p.locator("[data-a=exit]").count())await click("exit");await p.evaluate(()=>{if(!document.querySelector("dialog[open]"))window.EnglishCourse.tab("explorar");});const ran=await p.evaluate(async steps=>{const h=window.EnglishApp??window,out=[];for(let i=0;i<steps.length;i+=2){let b=null;for(let n=0;n<40&&!b;n++){b=document.querySelector(`[data-a=${steps[i]}][${steps[i+1]}]`)??document.querySelector(`[data-a=${steps[i]}]`);if(!b)await new Promise(done=>setTimeout(done,25));}if(!b)return out;b.click();out.push(steps[i]);await new Promise(done=>setTimeout(done,120));}return out;},steps);
      if(ran.length===steps.length/2)lists.add(steps[0]);if(await literal(p))shown++;await check(p,where+" › "+steps[0]);}},lists=new Set();
    const poisoned=async(what,d)=>{if(!await open(d,what))return;await check(p,what);await tabs(what);if(/book|serie|estudo/.test(what))await stories(what);if(d.ses&&await click("focus")){await check(p,what+" › sessão");for(const a of ["dunno","next"])if(await click(a))await check(p,what+" › "+a);}};
    for(const [name,paths] of kinds){const d=JSON.parse(JSON.stringify(full));for(const q of paths)q.slice(0,-1).reduce((o,k)=>o[k],d)[q.at(-1)]=ATTACK;await poisoned("cópia, "+name,d);}
    for(const box of ["cards","extra","steps","quiz","short","ref","free","book","serie","modes"]){const d=JSON.parse(JSON.stringify(full));d[box]={...d[box],[ATTACK]:Object.values(d[box]||{})[0]??1,["x:"+ATTACK]:Object.values(d[box]||{})[0]??1};await poisoned("cópia, nome em "+box,d);}
    for(const box of ["pts","done","back","days"]){const d=JSON.parse(JSON.stringify(full));d.M[box][ATTACK]=d.M[box]["w:"+ATTACK]=Object.values(d.M[box])[0]??1;await poisoned("cópia, nome em M."+box,d);}
    assert.deepEqual([...lists].sort(),["estudo","livro","serieabre"],"as três listas precisam abrir");
    // sessão salva no meio, com a correção na tela: cada campo dela também
    for(const name of ["erro","certa","pode-estar-certa","ditado-quase","cartao-quase","escrita-livre-falta","fim-da-sessao","aula-comparou","encurtar"]){
      const s=STATES.find(x=>x[0]===name);assert(s,name);const d=studied();s[1]?.(d);await open(d);await s[2]?.(p);await p.waitForTimeout(50);
      const kept=JSON.parse(await p.evaluate(()=>top.bigSaved.get("lcEnglish"))),leaves=new Map();if(!kept.ses)continue;
      const dig=(x,path)=>{if(x&&typeof x==="object")for(const [k,v] of Object.entries(x))dig(v,[...path,k]);else if(path.at(-1)!=="undo"){const n=path.map(k=>/^\d+$/.test(k)?"*":k).join(".");(leaves.get(n)||leaves.set(n,[]).get(n)).push(path);}};dig(kept.ses,["ses"]);fields+=leaves.size;
      for(const [leaf,paths] of leaves){const x=JSON.parse(JSON.stringify(kept));for(const q of paths)q.slice(0,-1).reduce((o,k)=>o[k],x)[q.at(-1)]=ATTACK;if(!await open(x,name+" salva, "+leaf))continue;await check(p,name+" salva, "+leaf);if(await click("focus"))await check(p,name+" salva, "+leaf+" › sessão");}}
    for(const i of [-1,99]){const d=JSON.parse(JSON.stringify(full));d.ses.i=i;await poisoned("sessão na posição "+i,d);}
    await c.close();errors.length=0; // uma sessão corrompida de propósito pode não seguir; o que se exige é que o curso abra e nada rode

    // 4. ligação: o aluno escreve, o ouvido entende e a pessoa responde texto hostil
    const q=await browser.newContext({viewport:{width:390,height:820},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});await guard(q);
    await q.addInitScript(({ATTACK})=>{localStorage.lcFirstAccess='"done"';localStorage.lcCourse='"english"';if(window.top!==window)return;const P={"ligacao-en-1":1049615680,"ouvido-en-1":136490421,"vozes-en-1":72265148};
      window.LancePacks={state:id=>JSON.stringify({ready:Boolean(P[id]),got:P[id]||0,running:false}),start(){},pause(){},erase(){}};window.pedidos=0;
      window.LanceCall={able:()=>true,facts:()=>JSON.stringify({android:35,arm64:true,dotprod:true,memTotal:7400,memLivre:3800,espaco:90000,bateria:80,carregando:false,economia:false,quente:false}),open(){setTimeout(()=>window.lanceCall("ready",0,0),10);},
        ask(id){pedidos++;setTimeout(()=>{window.lanceCall("part",id,"Oh, I like "+ATTACK+" very much. What do you like about "+ATTACK+"?");window.lanceCall("done",id,0);},15);},stop(){},close(){}};},{ATTACK});
    await q.route("**/core/voices-worker.js",r=>r.fulfill({contentType:"text/javascript",body:`self.onmessage=({data})=>{const {id,type}=data;if(type==="stop")return;if(type==="say")for(let k=0;k<4;k++)postMessage({id,pcm:Float32Array.from({length:1920},(_,i)=>.3*Math.sin(i/12))});postMessage({id,ok:true,value:24000});};`}));
    await q.route("**/core/call-ear-worker.js",r=>r.fulfill({contentType:"text/javascript",body:`self.onmessage=({data})=>postMessage({id:data.id,ok:1,texto:${JSON.stringify(ATTACK)},conf:1});`}));
    await q.route("**/pacotes/**",r=>r.fulfill({body:Buffer.alloc(2000,1)}));
    const t=await q.newPage();t.setDefaultTimeout(15000);t.on("pageerror",e=>errors.push(e.message));await t.goto(base);await t.waitForFunction(()=>!document.documentElement.dataset.startup);const f=await frameOf(t),first=f.getByText("Nunca estudei");if(await first.count()){await first.click();await t.waitForTimeout(250);}
    const S=s=>t.locator("#callStage "+s);await f.locator("button[data-a=ligar]").first().click();await S("[data-q=kai]").click();await S("[data-a=liga]").click();await S(".lig-esc input").waitFor();
    let seen=0;await t.evaluate(()=>{window.__lido="";new MutationObserver(()=>{window.__lido+=document.querySelector(".lig-fala")?.textContent||"";}).observe(document.querySelector("#callStage"),{subtree:true,childList:true,characterData:true});});
    for(const text of ["I like music. "+ATTACK,"I has a dog and "+ATTACK.slice(0,120),"I goed to the park yesterday","She like pizza"]){const n=await t.evaluate(()=>pedidos);await S(".lig-esc input").fill(text);await S(".lig-esc button").click();await t.waitForFunction(n=>pedidos>n,n,{timeout:6000}).catch(()=>{});
      if(!await S(".lig-esc input").waitFor({timeout:8000}).then(()=>true,()=>false))break;await check(t,"ligação, resposta");await S("[data-a=ajuda]").click();await t.waitForTimeout(80);await check(t,"ligação, ajuda");await S("[data-a=ajuda]").click().catch(()=>{});}
    seen=await t.evaluate(()=>__lido.split("x-furo").length-1);assert(seen>0,"a conversa hostil precisa aparecer como letras");
    if(await S("[data-a=desliga]").count())await S("[data-a=desliga]").click();await t.waitForTimeout(500);await check(t,"ligação, resumo");await t.keyboard.press("Escape");await t.waitForTimeout(200);await check(t,"depois da ligação");await q.close();

    assert.deepEqual(bad,[]);assert.deepEqual(out,[],"nada do que foi escrito sai em endereço ou pedido");assert.deepEqual([...new Set(errors)],[]);
    console.log(`Texto hostil no inglês: ${screens} telas olhadas, ${kinds.size+fields} campos da cópia alterados um a um, nada rodou e nada saiu.`);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
