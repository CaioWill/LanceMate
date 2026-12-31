// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Falar, na tela: pacote (baixar, parar, defeito, apagar), microfone que para sozinho, palavras, dica, tutor, permissão negada, sair e segundo plano.
// Sem o pacote de verdade, o reconhecedor é um dublê. Com LANCE_FALA_PACOTE=pasta (model.int8.onnx, tokens.txt) e LANCE_FALA_SOM=arquivo.wav + LANCE_FALA_FRASE, roda o de verdade.
require("./silencio.cjs");
const {inCourse,courseSettings}=require("./english-page.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{createHash}=require("node:crypto");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t),PHOTOS=process.env.LANCE_PHOTOS;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"fala-")),REAL=process.env.LANCE_FALA_PACOTE;
function wav(name,plan){const r=48000,n=Math.round(plan.reduce((a,[,s])=>a+s,0)*r),b=Buffer.alloc(44+2*n);b.write("RIFF");b.writeUInt32LE(36+2*n,4);b.write("WAVEfmt ",8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(r,24);b.writeUInt32LE(2*r,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write("data",36);b.writeUInt32LE(2*n,40);let i=0;for(const [v,s] of plan)for(let k=0;k<s*r;k++,i++)b.writeInt16LE(Math.round(32000*v*Math.sin(i/30)*Math.sin(i/2000)),44+2*i);const f=path.join(dir,name);fs.writeFileSync(f,b);return f;}
const talk=wav("fala.wav",[[0,1],[.5,1.4],[0,30]]),hush=wav("nada.wav",[[0,30]]);
const model=Buffer.alloc(300000,7),tokens=Buffer.from("▁a 0\n"),sum=b=>createHash("sha256").update(b).digest("hex");
const WORKER=`let n=0;self.onmessage=({data})=>{if(data.type==="load")return postMessage({id:data.id,ok:data.model.byteLength===300000});
 fetch("/teste-resposta").then(r=>r.json()).then(r=>postMessage({id:data.id,ok:true,ms:5,secs:data.samples.length/16000,...r,words:(r.words||data.sentences[0].split(" ").map(show=>({show,state:"sim",score:0,small:/^(i|a|an|am|is|are|the|to|of|you|it)$/i.test(show)}))).map((w,i)=>(r.bad||[]).includes(i)?{...w,state:"nao",score:-12}:(r.maybe||[]).includes(i)?{...w,state:"talvez",score:-5}:w)}));};`;
(async()=>{
  const errors=[],browsers=[];
  const start=async(sound,{size={width:390,height:844},permission=true,voz=true,pack="bom",text="normal",theme="light",mic=true}={})=>{
    const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox","--use-fake-device-for-media-stream","--use-file-for-fake-audio-capture="+sound+"%noloop",...(permission?["--use-fake-ui-for-media-stream"]:["--deny-permission-prompts"])]});browsers.push(browser);
    const c=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:"block"}),state={answer:{},pack,asked:0,opened:0};
    await c.addInitScript(({voz,text,theme,mic,permission})=>{
      if(!mic)Object.defineProperty(Navigator.prototype,"mediaDevices",{get:()=>undefined});
      const real=Date.now;Date.now=()=>real()+Number(localStorage.getItem("t_shift")||0);
      if(!localStorage.getItem("t_seed")){localStorage.setItem("t_seed","1");localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcEnglish",JSON.stringify({v:2,unit:"c1"}));localStorage.setItem("lcPrefs",JSON.stringify({textSize:text,appearance:theme}));}
      if(voz){window.falas=[];window.LanceVoice={disponivel:()=>true,falar:(t,v)=>window.falas.push([t,v]),parar(){}};}
      window.trilhas=[];if(mic){const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async o=>{window.pedidos=(window.pedidos||[]).concat(o);if(!permission)throw new DOMException("Permission denied","NotAllowedError");const s=await get(o);window.trilhas.push(...s.getTracks());return s;};}
      const W=window.Worker;window.vivos=0;window.Worker=class extends W{constructor(...a){super(...a);window.vivos++;}terminate(){window.vivos--;super.terminate();}};
    },{voz,text,theme,mic,permission});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));
    const others=[];p.on("request",r=>{if(!r.url().startsWith(new URL(EN).origin)&&!/^(data|blob):/.test(r.url()))others.push(r.url());});
    if(!REAL)await p.route("**/core/english-speech-worker.js",r=>r.fulfill({contentType:"text/javascript",body:WORKER}));
    await p.route("**/teste-resposta",r=>r.fulfill({json:state.answer}));
    await c.route("https://caiowill.github.io/**",async r=>{
      state.asked++;const model_=/model\.int8\.onnx$/.test(r.request().url()),body=REAL?fs.readFileSync(path.join(REAL,model_?"model.int8.onnx":"tokens.txt")):model_?model:tokens;
      if(state.pack==="fora")return r.abort();if(state.pack==="preso")return;if(state.pack==="falta")return r.fulfill({status:404,headers:{"access-control-allow-origin":"*"},body:"not found"});
      return r.fulfill({headers:{"access-control-allow-origin":"*"},body:state.pack==="ruim"&&model_?Buffer.concat([Buffer.from([1]),body.subarray(1)]):body});
    });
    if(!REAL)await c.route("**/core/packs-list.js",r=>r.fulfill({contentType:"text/javascript",body:"globalThis.LancePackList="+JSON.stringify({"fala-en-1":{site:"fala/en-1",files:[["model.int8.onnx",300000,sum(model)],["tokens.txt",tokens.length,sum(tokens)]]}})}));
    await p.goto(EN);await p.locator(".en-hero").waitFor();
    await p.evaluate(()=>{
      const d=EnglishStore.data;
      for(const u of EnglishIndex)d.steps[u.id]=6;
      for(const s of EnglishPoints.units.find(u=>u.id===d.unit).S)
        for(const id of EnglishPlan.words(s.id))d.cards[id]={lv:3,due:Date.now()+7*864e5,n:3,err:0};
      EnglishStore.save();
    });
    return {p,state,others,c};
  };
  const tap=(p,a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish"))),foot=p=>p.locator(".en-foot").innerText();
  const live=p=>p.evaluate(()=>window.trilhas.filter(t=>t.readyState==="live").length),photo=(p,n)=>PHOTOS?p.screenshot({path:path.join(PHOTOS,n+".png")}):null;
  const speak=async p=>{await tap(p,"falagrava");await p.locator(".fala-res h2").waitFor({timeout:30000});};
  const main=p=>p.locator("main").innerText();
  /* simetria: sobra igual dos dois lados, botões da mesma linha iguais e o principal na largura da coluna */
  const even=async(p,what)=>{const r=await p.evaluate(()=>{const bad=[],box=e=>e.getBoundingClientRect(),page=box(document.querySelector(".en-page")),mid=page.left+page.width/2,wide=!!document.querySelector(".fala-cols")&&getComputedStyle(document.querySelector(".fala-cols")).gridTemplateColumns.split(" ").length>1;
    if(Math.abs(page.left-(innerWidth-page.right))>2&&document.querySelector(".en-main").scrollHeight<=document.querySelector(".en-main").clientHeight)bad.push("coluna fora do centro");
    if(!wide)for(const e of document.querySelectorAll(".en-page>*,.fala-cols>*,.fala-txt>*,.fala-rec>*,.fala-topo>*")){const b=box(e);if(b.width&&Math.abs(b.left+b.width/2-mid)>2)bad.push("fora do centro: "+e.className+" "+e.textContent.slice(0,20));}
    for(const row of document.querySelectorAll(".en-two,.en-player,.en-seg")){const l=[...row.children].map(box);if(l.some(b=>Math.abs(b.width-l[0].width)>1||Math.abs(b.height-l[0].height)>1))bad.push("botões diferentes: "+row.textContent);}
    const foot=[...document.querySelectorAll(".en-foot .en-btn")].map(box),f=box(document.querySelector(".en-foot>div")),end=Math.max(...foot.map(b=>b.right)),start=Math.min(...foot.map(b=>b.left));if(Math.abs(start-f.left)>2||Math.abs(end-f.right)>2)bad.push("rodapé não ocupa a coluna");return bad;});assert.deepEqual(r,[],what);};
  const inside=async(p,what)=>{const r=await p.evaluate(()=>{const w=innerWidth,bad=[];if(document.documentElement.scrollWidth>w+1)bad.push("rolagem lateral");for(const b of document.querySelectorAll("button")){const r=b.getBoundingClientRect();if(!r.width)continue;if(r.width<47.5||r.height<47.5)bad.push("alvo pequeno: "+(b.getAttribute("aria-label")||b.textContent)+" "+r.width.toFixed(0)+"x"+r.height.toFixed(0));if(r.left<-1||r.right>w+1)bad.push("fora da tela: "+b.textContent);}return bad;});assert.deepEqual(r,[],what);};
  try{
    /* 1. pacote */
    let {p,state,others}=await start(REAL?process.env.LANCE_FALA_SOM:talk);
    await p.locator("[data-a=falar]",{hasText:"Opcional"}).waitFor();assert.equal(others.length,0,"nada é baixado sem pedir");
    await tap(p,"falar");assert.match(await p.locator("main").innerText(),/46 MB|0 MB/);assert.match(await p.locator("main").innerText(),/Sua voz não sai deste aparelho/);await inside(p,"tela do pacote");await photo(p,"pacote");
    state.pack="fora";await tap(p,"falabaixa");await p.locator("[role=alert]",{hasText:"O pacote não chegou"}).waitFor();
    /* pacote ainda não publicado: diz isso, sem culpar a internet, e volta ao curso */
    assert.match(await foot(p),/Tentar de novo/);state.pack="falta";await tap(p,"falabaixa");await p.locator("[role=alert]",{hasText:"ainda não está disponível"}).waitFor();assert.doesNotMatch(await p.locator("main").innerText(),/Confira a internet|Baixando/);assert.match(await foot(p),/Voltar ao curso/);await inside(p,"pacote não publicado");await photo(p,"nao-publicado");
    await tap(p,"exit",":has-text('Voltar ao curso')");await p.locator(".en-hero").waitFor();assert(await p.locator("[data-a=palavras]").count()>0);await tap(p,"falar");await p.locator("[data-a=falabaixa]",{hasText:"Baixar"}).waitFor();await tap(p,"falabaixa");await tap(p,"falabaixa",":has-text('Ver se já')");await p.locator("[role=alert]",{hasText:"ainda não está disponível"}).waitFor();
    if(!REAL){
      state.pack="ruim";await tap(p,"falabaixa");await p.locator("[role=alert]",{hasText:"com defeito e não foi guardado"}).waitFor();
      state.pack="preso";await tap(p,"falabaixa");await p.locator(".en-meter").waitFor();await photo(p,"baixando");await tap(p,"falapara");await p.locator("[data-a=falabaixa]").waitFor();
    }
    state.pack="bom";await tap(p,"falabaixa");await p.locator("h1",{hasText:"Falar está pronto"}).waitFor({timeout:60000});ok("pacote: tamanho na tela, sem internet, com defeito, parar e baixar");
    await p.reload();await p.locator("[data-a=falar]",{hasText:"0 de 20"}).waitFor();state.pack="fora";const before=state.asked;
    if(!REAL){
    /* 2. falar, com a gravação que para sozinha */
    await tap(p,"falar");const s=(await D(p)).ses;assert.equal(s.items.length,10);assert(s.items.every(x=>x.k==="say"));assert.equal(await p.evaluate(()=>(window.pedidos||[]).length),0,"o microfone só abre no toque");await inside(p,"antes de falar");await photo(p,"antes");
    const phrase=await p.locator(".en-pt").innerText();state.answer={bad:[0]};
    await tap(p,"falagrava");await p.locator(".fala-mic.on").waitFor();await p.getByText("Pode falar").waitFor();assert.equal(await live(p),1);await photo(p,"ouvindo");
    await p.locator(".fala-res h2").waitFor();assert.equal(await live(p),0,"o microfone fecha sozinho");
    const o=await p.evaluate(()=>window.pedidos[0]);assert.equal(o.video,false);assert.match(await main(p),/Excelente!/,"no Começo, uma palavrinha perdida não é erro");assert.equal(await p.locator(".fala-w.foco").count(),0);
    assert(!/errad|pronúncia|sotaque|entendi\b|não consegui/i.test(await p.locator("body").innerText()),"o app não fala de si mesmo");assert.equal(await p.evaluate(()=>document.activeElement.textContent),"Excelente!");
    assert.deepEqual(await p.locator(".fala-w").allInnerTexts(),phrase.split(" "));await inside(p,"resultado");await photo(p,"nao-entendi");
    await p.locator(".fala-w").nth(1).click();assert.equal((await p.evaluate(()=>window.falas.at(-1)))[0],phrase.split(" ")[1].replace(/\W+$/,""),"tocar na palavra faz ouvir");
    const heard=await p.evaluate(()=>{window.tocadas=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){window.tocadas+=this.buffer.duration;return start.apply(this,arguments);};document.querySelector("[data-a=falaminha]").click();return window.tocadas;});assert(heard>1.4&&heard<3,"ouvir a própria voz, sem o silêncio em volta: "+heard);
    ok("falar: abre no toque, para no silêncio, mostra as palavras e solta o microfone");
    /* 3. uma palavra para melhorar, no máximo; só vai para o treino na segunda falha; a escrita não muda */
    const gram=JSON.stringify((await D(p)).M),W=(show,state="sim",score=0,more={})=>({show,state,score,...more});
    const five=(...bad)=>({words:["Three","dogs","work","here","today."].map((x,i)=>bad.includes(i)?W(x,"nao",-20-i):W(x))});
    state.answer=five(0,1);await speak(p);assert.match(await main(p),/Muito bem![\s\S]*Deu para entender a frase[\s\S]*Para melhorar: (Three|dogs)/);assert.equal(await p.locator(".fala-w.foco").count(),1,"uma palavra só");await photo(p,"muito-bem");await inside(p,"muito bem");await even(p,"muito bem");
    const one=(await D(p)).fala;assert.deepEqual(one.w,{},"uma falha não vira treino");assert.equal(Object.keys(one.q).length,1);
    state.answer=five(0);await speak(p);state.answer=five(0);await speak(p);assert.deepEqual(Object.keys((await D(p)).fala.w),["three"],"duas tentativas: volta amanhã");assert.match(await p.locator(".fala-dica").innerText(),/ponta da língua/);
    /* não passou: tenta de novo; na terceira, seguir vira o caminho principal e ninguém fica preso */
    await tap(p,"falasegue");state.answer=five(0,1,2,3);
    for(const n of [1,2]){await speak(p);assert.match(await main(p),/Quase![\s\S]*Tente mais uma vez/);assert.match(await p.locator(".en-foot .en-go").innerText(),/Falar de novo/,"tentativa "+n);assert(await p.locator("[data-a=falasegue]").count());}
    await photo(p,"quase");await even(p,"quase");await speak(p);assert.match(await main(p),/Bom treino!/);assert.equal(await p.locator(".en-foot .en-go").innerText(),"Continuar");await photo(p,"terceira");
    state.answer={maybe:[1]};await speak(p);assert.match(await main(p),/Excelente!/,"quase claro conta como claro");state.answer={};await speak(p);assert.match(await main(p),/Excelente!/);await photo(p,"excelente");await even(p,"excelente");
    assert.equal(JSON.stringify((await D(p)).M),gram,"a gramática não muda");assert.equal((await D(p)).fala.w.three.bad,2);assert(!JSON.stringify(await D(p)).includes("samples"));
    ok("uma palavra para melhorar, treino só na segunda falha, três tentativas e a escrita igual");
    /* 4. traduzir, pular, sair no meio, segundo plano */
    await tap(p,"falasegue");await tap(p,"falamodo","[data-m=pt]");assert.equal(await p.locator("main [data-a=say]").count(),0,"no modo Traduzir, ouvir entregaria a resposta");await photo(p,"traduzir");
    await tap(p,"falagrava");await p.getByText("Pode falar").waitFor();await tap(p,"exit");await p.locator(".en-nav").waitFor();assert.equal(await live(p),0,"sair fecha o microfone");assert.equal(await p.evaluate(()=>window.vivos),0,"sair fecha o reconhecedor");
    await tap(p,"focus");await tap(p,"falagrava");await p.getByText("Pode falar").waitFor();
    await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"));});assert.equal(await live(p),0,"segundo plano fecha o microfone");await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});
    await p.getByText("Toque e fale").waitFor();for(let i=0;i<12&&await p.locator("[data-a=falapula]").count();i++)await tap(p,"falapula");
    assert.match(await p.locator("main").innerText(),/frases? claras?/);assert.match(await p.locator("main").innerText(),/treinar amanhã[\s\S]*three/i);await photo(p,"fim");await tap(p,"finish");
    ok("traduzir, pular, sair e segundo plano sem microfone aberto");
    /* 5. amanhã o tutor traz a palavra */
    await p.evaluate(()=>localStorage.setItem("t_shift",String(864e5)));await p.reload();await p.locator(".en-hero").waitFor();await tap(p,"tab","[data-t=tutor]");await p.locator(".en-hero h2",{hasText:"Falar de novo"}).waitFor();assert.match(await p.locator("main").innerText(),/Palavras para falar[\s\S]*three/);await photo(p,"tutor");
    await tap(p,"focus");const again=await D(p);const word=await p.evaluate(()=>EnglishPoints.units[0].S.length);assert.equal(word,100);assert(again.ses.items.every(x=>x.k==="say"));ok("o tutor traz de volta no dia seguinte");
    await tap(p,"exit");
    }else{
      await p.evaluate(([t,w])=>{const s=EnglishPoints.units[0].S[0];s.model=t;},[process.env.LANCE_FALA_FRASE]);await tap(p,"falar");await speak(p);
      console.log("de verdade:",await p.locator(".fala-w").evaluateAll(l=>l.map(b=>b.textContent+"="+b.className.replace("fala-w ","")).join(" ")),await foot(p));
    }
    /* 6. nada saiu do aparelho além do pacote; apagar */
    assert(others.every(u=>u.startsWith("https://caiowill.github.io/LanceMate/fala/en-1/")),"endereços: "+others);assert.equal(state.asked,before,"sem internet o treino funciona");
    if(REAL)return;
    await (await courseSettings(p)).locator("#englishSpeech").click();await tap(p,"falaapaga");assert.match(await p.locator("[data-a=falaapaga]").innerText(),/Toque de novo/);await tap(p,"falaapaga");await p.locator("[data-a=falabaixa]").waitFor();ok("apagar o pacote, e nada além dele passou pela internet");
    /* 7. silêncio, permissão negada, sem voz, aparelho sem microfone */
    const prepare=async o=>{const x=await start(o.sound||talk,o);await tap(x.p,"falar");await tap(x.p,"falabaixa");await x.p.locator("[data-a=falar]",{hasText:"Começar"}).click();await x.p.locator(".fala-mic").waitFor();return x;};
    await Promise.all([
      prepare({sound:hush}).then(async x=>{await tap(x.p,"falagrava");await x.p.getByText("Não ouvi bem").waitFor({timeout:20000});assert.equal(await live(x.p),0);await x.p.locator("[data-a=falagrava]").waitFor();}),
      prepare({permission:false,voz:false}).then(async x=>{assert.equal(await x.p.locator("main [data-a=say]").count(),0);await tap(x.p,"falagrava");await x.p.getByText("O microfone está desligado").waitFor();await even(x.p,"negado");assert.equal(await x.p.locator("[data-a=falaajustes]").count(),0,"no navegador não há ajustes para abrir");
        await x.p.evaluate(()=>{window.LanceNotify={...window.LanceNotify,openSettings:what=>{window.ajustes=what;}};});await tap(x.p,"falagrava");await x.p.locator("[data-a=falaajustes]").waitFor();await photo(x.p,"negado");await tap(x.p,"falaajustes");assert.equal(await x.p.evaluate(()=>window.ajustes),"restricted");
        await tap(x.p,"falapula");await x.p.getByText("Toque e fale").waitFor();}),
      // Uma ligação toma o microfone no meio da frase: nada é avaliado nem guardado, e dá para falar de novo.
      prepare({}).then(async x=>{const kept=()=>x.p.evaluate(()=>JSON.stringify(JSON.parse(top.bigSaved.get("lcEnglish")).fala||null)),was=await kept();await tap(x.p,"falagrava");await x.p.getByText("Pode falar").waitFor();await x.p.waitForTimeout(1600);
        await x.p.evaluate(()=>window.trilhas.at(-1).dispatchEvent(new Event("ended")));await x.p.getByText("O som foi interrompido").waitFor();await x.p.waitForTimeout(1500);assert.equal(await live(x.p),0);assert.equal(await x.p.locator(".fala-said").count(),0);assert.equal(await kept(),was);await photo(x.p,"cortou");
        await tap(x.p,"falagrava");await x.p.getByText("Pode falar").waitFor();}),
      start(talk,{mic:false}).then(async x=>{assert.equal(await x.p.locator("[data-a=falar]").count(),0);assert.equal(await x.p.locator(".en-step:not([data-a=maisunidade])").count(),5);assert.equal(await (await courseSettings(x.p)).locator("#englishSpeech").count(),0);await tap(x.p,"tab","[data-t=aprender]");await tap(x.p,"focus");await x.p.locator(".en-bar").waitFor();})
    ]);ok("silêncio, permissão negada, som interrompido e aparelho sem microfone não travam");
    /* 8. tamanhos, letra extra, claro e escuro */
    const sizes=[[320,640,"normal","light"],[360,640,"extra","dark"],[844,390,"normal","light"],[800,1280,"large","dark"],[1366,768,"normal","light"]];
    for(let i=0;i<sizes.length;i+=3)await Promise.all(sizes.slice(i,i+3).map(async([width,height,text,theme])=>{
      const x=await prepare({size:{width,height},text,theme}),n=`${width}x${height}-${text}`;await inside(x.p,n+" antes");await even(x.p,n+" antes");assert(await x.p.locator(".fala-mic").evaluate(b=>{const r=b.getBoundingClientRect(),f=document.querySelector(".en-foot").getBoundingClientRect();return r.top>=0&&r.bottom<=f.top+1;}),n+": microfone visível sem rolar");await photo(x.p,n+"-antes");
      x.state.answer={words:["The","children","comfortable","neighborhood","today."].map((show,i)=>({show,state:i===2?"nao":"sim",score:i===2?-20:0}))};await speak(x.p);await inside(x.p,n+" depois");await even(x.p,n+" depois");await photo(x.p,n+"-depois");
    }));ok("cinco tamanhos, letra extra, claro e escuro");
    assert.deepEqual(errors,[]);
  }finally{for(const b of browsers)await b.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
