// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A ligação dentro do app, com aparelho, IA e voz de mentira: aparece só para quem pode, baixa, liga, conversa por escrito,
// aguenta a IA que cai e a tela que apaga, fecha tudo ao sair e não guarda a conversa.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{frameOf}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",axe=process.env.LANCE_AXE_SOURCE,shots=process.env.LANCE_SHOTS,ok=t=>console.log("ok "+t);
const VOICE=`self.onmessage=({data})=>{const {id,type}=data;if(type==="stop")return;if(type==="say")for(let k=0;k<4;k++)postMessage({id,pcm:Float32Array.from({length:1920},(_,i)=>.3*Math.sin(i/12))});postMessage({id,ok:true,value:24000});};`;
const EAR=`self.onmessage=({data})=>postMessage({id:data.id,ok:1,texto:"",conf:0});`;
const TOTAL={"ligacao-en-1":1049615680,"ouvido-en-1":136490421,"vozes-en-1":72265148};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async({width=384,height=781,able=true,has=1,facts={},letter="normal",look="light",sound=null,motion="reduce",course="english",notice=""}={})=>{
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:motion});
    await c.addInitScript(({able,has,facts,TOTAL,letter,look,sound,course,notice})=>{
      if(!localStorage.semente){localStorage.semente=1;localStorage.lcFirstAccess='"done"';localStorage.lcCourse=JSON.stringify(course);localStorage.lcPrefs=JSON.stringify({textSize:letter,appearance:look});}
      if(window.top!==window)return;if(notice)window.LanceNotify={takeOpen(){const n=notice;notice="";return n;}};
      const P=window.pacotes=Object.fromEntries(Object.entries(TOTAL).map(([id,t])=>[id,{got:has?t:0,total:t,running:false}]));
      window.LancePacks={state:id=>JSON.stringify(P[id]?{ready:P[id].got>=P[id].total,got:P[id].got,running:P[id].running}:{ready:false,got:0,running:false}),
        start(id){P[id].running=true;setTimeout(()=>{if(!P[id].running)return;P[id].got=Math.max(P[id].got,Math.round(P[id].total/2));window.lancePack(id,"progress",P[id].got);},20);},
        pause(id){P[id].running=false;setTimeout(()=>window.lancePack(id,"paused",0),10);},erase(id){P[id].got=0;setTimeout(()=>window.lancePack(id,"erased",0),10);}};
      window.chega=id=>{P[id].got=P[id].total;P[id].running=false;window.lancePack(id,"done",0);};
      window.ia={abriu:0,fechou:0,pedidos:0,modo:"boa"};
      const F=["Oh, that sounds lovely to me. What do you like about it?","Ha, I like that too. Where do you usually go?","That is really interesting. Who do you do that with?","Nice, I want to try it one day. When did you start?","I can picture that so well. What happened after that?"];
      /* microfone que funciona, em silêncio, e a saída de som do Android de mentira: ouvido, viva-voz e fone */
      if(sound){
        const A=window.AudioContext;window.ordem=[];window.trilhas=[];window.AudioContext=class extends A{constructor(...a){super(...a);ordem.push("saida");}};
        navigator.mediaDevices.getUserMedia=async()=>{ordem.push("microfone");const s=new A().createMediaStreamDestination().stream;trilhas.push(...s.getTracks());return s;};
        const S=window.saida={fones:false,alto:null,aberta:0,fim:0,...sound};S.estado=()=>JSON.stringify({out:S.fones?"headset":S.tablet?"speaker":S.alto??S.nasce==="speaker"?"speaker":"ear",choice:!S.tablet});
        window.LanceSpeaker={begin(c){S.aberta++;S.pediu=c;S.alto=c?c==="loud":null;return S.estado();},set(on){S.alto=on;return S.estado();},end(){if(S.aberta>S.fim)S.fim=S.aberta;S.alto=null;}};
      }
      window.LanceCall={able:()=>able,facts:()=>JSON.stringify({android:35,arm64:true,dotprod:true,memTotal:7400,memLivre:3800,espaco:90000,bateria:80,carregando:false,economia:false,quente:false,...facts}),
        open(){ia.abriu++;setTimeout(()=>ia.modo==="nao abre"?window.lanceCall("error",0,"start"):window.lanceCall("ready",0,0),10);},
        ask(id){ia.pedidos++;ia.pensando=(ia.pensando||0)+1;setTimeout(()=>{ia.pensando--;},15);if(ia.modo==="cai")return setTimeout(()=>window.lanceCall("error",0,"gone"),10);setTimeout(()=>{window.lanceCall("part",id,F[ia.pedidos%F.length]);window.lanceCall("done",id,0);},15);},stop(){},close(){ia.fechou++;}};
    },{able,has,facts,TOTAL,letter,look,sound,course,notice});
    await c.route("**/core/voices-worker.js",r=>r.fulfill({contentType:"text/javascript",body:VOICE}));
    await c.route("**/core/call-ear-worker.js",r=>r.fulfill({contentType:"text/javascript",body:EAR}));
    await c.route("**/pacotes/**",r=>r.fulfill({body:Buffer.alloc(2000,1)}));
    const p=await c.newPage();p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base);await p.waitForFunction(()=>!document.documentElement.dataset.startup);p.f=await frameOf(p);
    const first=p.f.getByText("Nunca estudei");if(!notice&&await first.count()){await first.click();await p.waitForTimeout(250);}
    return p;
  };
  const row=p=>p.f.locator("button[data-a=ligar]").first(), stage=(p,s)=>p.locator("#callStage "+s), title=(p,t)=>p.locator("#callStage h1").filter({hasText:t}).waitFor();
  const shot=async(p,n)=>{if(shots)await p.screenshot({path:shots+"/call-"+n+".png"});};
  const enter=async p=>{await row(p).scrollIntoViewIfNeeded();await row(p).click();await stage(p,"h1").waitFor();};
  const dial=async(p,who="kai")=>{await stage(p,`[data-q=${who}]`).click();await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();};
  const write=async(p,text)=>{const n=await p.evaluate(()=>ia.pedidos);await stage(p,".lig-esc input").fill(text);await stage(p,".lig-esc button").click();await p.waitForFunction(n=>ia.pedidos>n,n);await stage(p,".lig-esc input").waitFor();};
  const gone=p=>p.evaluate(()=>[document.querySelector("#callStage"),document.querySelectorAll("[inert]").length,document.querySelectorAll("[data-call-behind]").length].join());
  // letra grande com o celular deitado: os nomes dos botões não se encostam, e o que importa aparece sem rolar
  const apart=async(p,name)=>assert.deepEqual(await stage(p,".lig-botoes").evaluate(row=>{const l=[...row.children].map(e=>{const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect(),m=e.getBoundingClientRect();return {t:e.textContent.trim(),a:Math.min(b.left,m.left),z:Math.max(b.right,m.right)};}),bad=[];for(let i=1;i<l.length;i++)if(l[i].a<l[i-1].z-.5)bad.push(l[i-1].t+" encosta em "+(l[i].t||"microfone"));if(l.at(-1).z>innerWidth)bad.push("sai da tela");return bad;}),[],name);
  const seen=async(p,what,name)=>assert.equal(await stage(p,what).first().evaluate(e=>{const b=e.getBoundingClientRect(),box=e.closest(".lig-rola").getBoundingClientRect();return b.top>=box.top-1&&b.bottom<=box.bottom+1;}),true,name+" fica escondido");
  const inside=async(p,name)=>{ // nada sai da tela, nada cortado, e a leitura por voz não tem queixa
    const bad=await p.evaluate(()=>{const s=document.querySelector("#callStage"),w=innerWidth,h=innerHeight,out=[];if(s.scrollWidth>w+1)out.push("rola de lado");
      for(const b of s.querySelectorAll("button,input,h1,h2,p")){const r=b.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>w+1)out.push("fora: "+b.textContent.slice(0,30));if(b.tagName==="BUTTON"&&Math.min(r.width,r.height)<43.5)out.push("botão pequeno: "+(b.getAttribute("aria-label")||b.textContent).slice(0,30));}
      const foot=s.querySelector(".lig-pe,.lig-botoes,.lig-cham");if(foot&&foot.getBoundingClientRect().bottom>h+1)out.push("rodapé cortado");return out;});
    assert.deepEqual(bad,[],name);
    if(axe){if(!await p.evaluate(()=>Boolean(window.axe)))await p.addScriptTag({path:axe});const v=await p.evaluate(async()=>(await axe.run("#callStage",{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(v=>v.id+" "+v.nodes[0].target+" "+(v.nodes[0].any[0]?.message||"")));assert.deepEqual(v,[],name);}
  };

  { // quem não pode nem fica sabendo
    const p=await open({able:false});assert.equal(await p.f.locator("button[data-a=ligar]").count(),0);
    await p.evaluate(()=>settingsPages.open("settingsEnglish"));await p.waitForTimeout(300);assert.equal(await p.locator("#englishCall").isVisible().catch(()=>false),false);
    await p.context().close();ok("sem o programa da ligação, nada aparece no curso nem nas configurações");
  }
  { // toque duplo com os arquivos ainda chegando: uma tela só, e ela sai por inteiro
    const p=await open();await p.route("**/core/call-*.js",async r=>{await new Promise(k=>setTimeout(k,60));await r.continue();});
    await row(p).scrollIntoViewIfNeeded();await row(p).dblclick();await stage(p,"h1").first().waitFor();await p.waitForTimeout(400);assert.equal(await p.locator("[id=callStage]").count(),1);
    await p.keyboard.press("Escape");await p.waitForTimeout(200);assert.equal(await gone(p),",0,0");await p.context().close();ok("toque duplo na primeira vez abre uma tela só");
  }
  { // sai do app antes de atenderem: volta para a pessoa, e a chamada seguinte funciona
    const p=await open();await enter(p);await stage(p,"[data-q=kai]").click();await stage(p,"[data-a=liga]").click();await stage(p,".lig-cham").waitFor();
    const hide=on=>p.evaluate(on=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>on});document.dispatchEvent(new Event("visibilitychange"));},on);
    await hide(true);await stage(p,"[data-a=liga]").waitFor();assert.equal(await stage(p,".lig-cham").count(),0);assert.ok(await p.evaluate(()=>ia.fechou>0));
    await hide(false);await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();await p.context().close();ok("sair durante o Chamando não deixa a tela presa");
  }
  { // o aparelho não aguenta: diz por quê e não oferece baixar
    const p=await open({has:0,facts:{memTotal:3700}});await enter(p);assert.equal(await stage(p,"[data-a=baixa]").count(),0);assert.ok(await stage(p,".lig-ck .nao").count());
    await p.keyboard.press("Escape");assert.equal(await gone(p),",0,0");await p.context().close();ok("aparelho fraco: mostra o motivo e não oferece o pacote");
  }
  { // baixa os três em sequência, pausa, continua, erra e termina
    const p=await open({has:0});await enter(p);await stage(p,"[data-a=baixa]").click();await p.waitForFunction(()=>pacotes["ouvido-en-1"].running);
    assert.deepEqual(await p.evaluate(()=>Object.values(pacotes).filter(x=>x.running).length),1);await stage(p,"#ligPct").waitFor();
    await stage(p,"[data-a=pausa]").click();await p.waitForFunction(()=>!pacotes["ouvido-en-1"].running);await stage(p,"#ligPct").filter({hasText:"Pausado"}).waitFor();
    await stage(p,"[data-a=pausa]").click();await p.waitForFunction(()=>pacotes["ouvido-en-1"].running);
    await p.evaluate(()=>chega("ouvido-en-1"));await p.waitForFunction(()=>pacotes["vozes-en-1"].running);await p.evaluate(()=>chega("vozes-en-1"));await p.waitForFunction(()=>pacotes["ligacao-en-1"].running);
    await p.evaluate(()=>{pacotes["ligacao-en-1"].running=false;lancePack("ligacao-en-1","error","damaged");});await stage(p,"[role=alert]").waitFor();await shot(p,"erro-baixar");
    await stage(p,"[data-a=baixa],[data-a=pausa]").first().click();await p.waitForFunction(()=>pacotes["ligacao-en-1"].running);await p.evaluate(()=>chega("ligacao-en-1"));
    await title(p,"Com quem você quer falar?");await p.context().close();ok("os três pacotes chegam um de cada vez, com pausa, erro e volta");
  }
  { // uma ligação inteira, por escrito
    const p=await open();await enter(p);await title(p,"Com quem");await dial(p,"kai");assert.match(await stage(p,".lig-placa b").textContent(),/Kai/);
    await stage(p,"[data-a=ajuda]").click();assert.equal(await stage(p,".lig-ideias > *").count(),2);await stage(p,"[data-a=ajuda]").click();
    await write(p,"My orange cat sleeps all day");await write(p,"i eated fish yesterday");await write(p,"I like to walk near the river");
    const before=await p.evaluate(()=>ia.pedidos);await stage(p,"[data-a=repete]").click();await p.waitForTimeout(200);await stage(p,".lig-esc input").waitFor();assert.equal(await p.evaluate(()=>ia.pedidos),before);
    await stage(p,"[data-a=desliga]").click();await title(p,"Boa conversa!");assert.match(await stage(p,".lig-tr b").textContent(),/ate fish/i);
    await stage(p,"[data-a=sai]").click();assert.equal(await gone(p),",0,0");assert.ok(await p.evaluate(()=>ia.fechou>0));
    const kept=await p.evaluate(()=>JSON.stringify(localStorage))+await p.f.evaluate(()=>JSON.stringify(localStorage));
    assert.doesNotMatch(kept,/orange cat|near the river/i,"a conversa ficou guardada");assert.match(kept,/lcCall/);
    await p.evaluate(()=>document.querySelector("#appNav [data-part=tutor]").click());await p.f.getByText(/ate fish/i).first().waitFor();
    await p.context().close();ok("ligação inteira: ajuda, repetir, fim, o que rever no Tutor, e a conversa não fica guardada");
  }
  { // a IA some no meio, não abre, e a tela apaga
    const p=await open();await enter(p);await dial(p,"clari");await p.evaluate(()=>{ia.modo="cai";});await stage(p,".lig-esc input").fill("I like the stars");await stage(p,".lig-esc button").click();
    await title(p,"A ligação caiu");assert.match(await stage(p,".lig-num").textContent(),/1fala sua/);await p.evaluate(()=>{ia.modo="nao abre";});await stage(p,"[data-a=liga]").click();await title(p,"A ligação não abriu");
    await p.evaluate(()=>{ia.modo="boa";});await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();const was=await p.evaluate(()=>ia.fechou);
    await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));});
    await p.waitForFunction(n=>ia.fechou>n,was);await stage(p,"h1").waitFor();await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:false});});
    assert.equal(await p.evaluate(()=>lanceNativeBack()!==false),true);await p.waitForTimeout(150);for(let k=0;k<4&&await stage(p,"").count();k++){await p.keyboard.press("Escape");await p.waitForTimeout(100);}
    assert.equal(await gone(p),",0,0");await p.context().close();ok("a IA que cai ou não abre vira aviso com nova tentativa; a tela apagada desliga e fecha a IA");
  }
  { // pouca memória: avisa antes de ligar; e, se o Android derruba a página no meio, o app volta dizendo o que houve, uma vez só
    const p=await open({facts:{memLivre:900},letter:"extra"});await enter(p);assert.match(await stage(p,".lig-aperto").textContent(),/Feche outros aplicativos/);await inside(p,"pouca memória");await shot(p,"aperto");
    await dial(p,"kai");await p.evaluate(()=>window.addEventListener("visibilitychange",e=>e.stopImmediatePropagation(),true));await p.reload();const fell=p.locator("#callFell");await fell.waitFor();assert.match(await fell.textContent(),/A ligação caiu[\s\S]*memória/);await p.reload();await p.waitForTimeout(2200);assert.equal(await fell.count(),0);await p.context().close();
    const q=await open();await enter(q);assert.equal(await stage(q,".lig-aperto").count(),0);await dial(q,"kai");await stage(q,"[data-a=desliga]").click();await stage(q,".lig-num").waitFor();await q.reload();await q.waitForTimeout(2200);assert.equal(await q.locator("#callFell").count(),0,"desligou por conta própria");await q.context().close();
    ok("pouca memória avisa antes, e a página derrubada volta com o motivo");
  }
  { // viva-voz: liga e desliga, o fone manda, a escolha fica para a próxima, e o som volta ao normal ao desligar, ao cair e ao sair
    const p=await open({sound:{}}),speaker=stage(p,".lig-alto"),said=stage(p,".lig-nota"),call=async()=>{await stage(p,"[data-a=liga]").click();await stage(p,".lig-folha").waitFor();},closed=()=>p.waitForFunction(()=>saida.fim===saida.aberta);
    await enter(p);await stage(p,"[data-q=kai]").click();await call();await speaker.waitFor();
    assert.deepEqual(await p.evaluate(()=>ordem.slice(-2)),["microfone","saida"],"a saída abre depois do microfone: só assim ela obedece ao botão");
    const box=await speaker.boundingBox(),other=await stage(p,".lig-aviso").boundingBox();assert.deepEqual([box.width,box.height,box.x,box.y],[other.width,other.height,12,other.y],"do tamanho do !, no outro canto");
    assert.equal(await speaker.getAttribute("aria-pressed"),"false");await speaker.click();assert.equal(await speaker.getAttribute("aria-pressed"),"true");assert.equal(await said.textContent(),"Viva-voz ligado");assert.equal(await p.evaluate(()=>saida.alto),true);await stage(p,".lig-fala[data-k=vez]").waitFor();await inside(p,"viva-voz ligado");await shot(p,"viva-voz");
    await speaker.click();assert.equal(await said.textContent(),"Viva-voz desligado");await speaker.click();
    await p.evaluate(()=>{saida.fones=true;lanceSpeaker(JSON.parse(saida.estado()));});assert.equal(await speaker.getAttribute("aria-pressed"),"false");assert.equal(await said.textContent(),"O som foi para o fone");
    await speaker.click();assert.equal(await said.textContent(),"Com o fone, o som sai nele");assert.equal(await speaker.getAttribute("aria-pressed"),"false");
    await p.evaluate(()=>{saida.fones=false;lanceSpeaker(JSON.parse(saida.estado()));});assert.equal(await speaker.getAttribute("aria-pressed"),"true");
    await stage(p,"[data-a=desliga]").click();await stage(p,".lig-num").waitFor();await closed();assert.ok(await p.evaluate(()=>trilhas.every(t=>t.readyState==="ended")),"o microfone fechou");
    await call();await speaker.waitFor();assert.equal(await speaker.getAttribute("aria-pressed"),"true","a escolha ficou");assert.equal(await p.evaluate(()=>saida.pediu),"loud");
    await p.evaluate(()=>window.lanceCall("error",0,"gone"));await title(p,"A ligação não abriu");await closed();
    await stage(p,"[data-a=liga]").click();await speaker.waitFor();await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));});await closed();await p.context().close();
    // tablet: não há o que escolher. Sem microfone, a conversa é por escrito e o som é o de sempre
    const t=await open({sound:{tablet:true}});await enter(t);await stage(t,"[data-q=kai]").click();await stage(t,"[data-a=liga]").click();await stage(t,".lig-folha").waitFor();const fixed=stage(t,".lig-alto");
    assert.equal(await fixed.getAttribute("aria-pressed"),"true");await fixed.click();
    assert.equal(await stage(t,".lig-nota").textContent(),"Este aparelho só tem viva-voz");
    assert.equal(await t.evaluate(()=>saida.alto),null,"não tenta desligar a única saída");
    await t.evaluate(()=>{saida.fones=true;lanceSpeaker(JSON.parse(saida.estado()));});
    assert.equal(await fixed.getAttribute("aria-label"),"Som no fone");await t.context().close();
    const n=await open();await enter(n);await dial(n);assert.equal(await stage(n,".lig-alto").count(),0);await n.context().close();
    for(const [width,height] of [[320,640],[781,384]]){const q=await open({width,height,letter:"extra",look:"dark",sound:{nasce:"speaker"}});await enter(q);await stage(q,"[data-q=diego]").click();await stage(q,"[data-a=liga]").click();await stage(q,".lig-fala[data-k=vez]").waitFor();await stage(q,".lig-alto").click();await inside(q,"viva-voz "+width);
      const c=await q.evaluate(()=>{const b=s=>document.querySelector("#callStage "+s).getBoundingClientRect(),a=b(".lig-alto"),p=b(".lig-placa"),n=b(".lig-nota"),x=b(".lig-aviso");const longe=(i,j)=>i.right<=j.left||j.right<=i.left||i.bottom<=j.top+2||j.bottom<=i.top+2;return {nome:longe(a,p)&&longe(p,x)&&longe(a,x),nota:longe(n,p)&&n.left>=0&&n.right<=innerWidth};});assert.deepEqual(c,{nome:true,nota:true},"nada se encosta em "+width);await shot(q,"viva-voz-"+width);await q.context().close();}
    for(const [width,height] of [[1300,812],[781,384]]){const q=await open({width,height});await enter(q);
      const faces=await stage(q,".lig-gente .p svg").evaluateAll(nodes=>nodes.map(e=>[e.getAttribute("viewBox"),e.getAttribute("preserveAspectRatio"),e.getBoundingClientRect().bottom<=document.querySelector(".lig-pe").getBoundingClientRect().top]));
      assert.deepEqual(faces,Array(6).fill(["0 0 400 400","xMidYMin meet",true]));
      await stage(q,"[data-q=kai]").click();await stage(q,"[data-a=liga]").click();await stage(q,".lig-cham").waitFor();
      const corte=s=>q.locator("#callStage "+s+">svg").first().getAttribute("viewBox"),chamando=await corte(".lig-anel"),largo=(await stage(q,".lig-anel").boundingBox()).width;await stage(q,".lig-folha").waitFor();
      assert.equal(chamando,await corte(".lig-palco"),"deitado, chamando tem o mesmo corte da conversa");assert.equal(largo,(await stage(q,".lig-palco").boundingBox()).width);
      const c=await q.evaluate(()=>{const b=s=>document.querySelector("#callStage "+s).getBoundingClientRect(),f=b(".lig-palco"),p=b(".lig-placa"),x=b(".lig-aviso");return {aviso:x.left>=f.right&&innerWidth-x.right<20,nome:p.top>f.height*.7&&p.bottom<=innerHeight&&p.right<=f.right};});assert.deepEqual(c,{aviso:true,nome:true},"deitado, nada em cima do rosto em "+width);await q.context().close();}
    ok("viva-voz: botão, fone, próxima ligação, e o som volta ao normal nos três fins");
  }
  { // o rosto: a boca só abre com som, a cara acompanha a conversa, a cabeça não se mexe, e a folha de trás nunca é redesenhada
    const p=await open({motion:"no-preference"}),face=()=>p.evaluate(()=>LanceCalls.face);await enter(p);await stage(p,"[data-q=kai]").click();await stage(p,".lig-cara .cara").waitFor();
    await p.evaluate(()=>{window.cenas=[];window.outras=0;const see=()=>{const f=document.querySelector("#callStage .lig-fala"),e=LanceCalls.face;if(e&&f)cenas.push({k:f.dataset.k||"",pensando:Boolean(ia.pensando),...e});requestAnimationFrame(see);};see();
      new MutationObserver(l=>{for(const m of l)if(m.target.closest?.(".cam:not(.cara)"))outras++;}).observe(document.querySelector("#callStage"),{subtree:true,childList:true,attributes:true});});
    await stage(p,"[data-a=liga]").click();await stage(p,".lig-fala[data-k=vez]").waitFor();await p.waitForTimeout(350);assert.equal((await face()).aberta,false,"na vez da pessoa a boca fica fechada");
    await write(p,"I like music and I like soccer.");await p.waitForTimeout(350);await stage(p,".lig-esc input").fill("My dog died yesterday");await stage(p,".lig-esc button").click();await stage(p,".lig-fala[data-k=dela]").waitFor();await stage(p,".lig-esc input").waitFor();await p.waitForTimeout(350);const seen=await p.evaluate(()=>cenas);
    assert(seen.some(x=>x.k==="dela"&&x.a>.3),"a boca abre com a voz");assert(!seen.some(x=>x.pensando&&x.aberta&&x.a>.3),"boca fechada enquanto a IA pensa");assert(seen.some(x=>x.cara==="pensando"),"cara de quem pensa");assert(seen.some(x=>x.cara==="preocupada"),"notícia triste muda a cara");const sad=seen.findIndex(x=>x.cara==="preocupada");assert(seen.slice(sad+25).every(x=>x.s===0),"sem sorriso na conversa triste");
    assert.equal(await p.evaluate(()=>outras),0,"só a folha do rosto muda");assert.equal(await p.evaluate(()=>document.querySelector("#callStage .lig-palco").getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length),0,"nenhuma animação contínua no retrato");
    // as seis vozes de verdade, quadro a quadro: o centro da boca não pula, a largura muda devagar, e nenhuma parte dela fica transparente
    const steps=await p.evaluate(async()=>{const E=ExpressaoChamada,out={},c=new OfflineAudioContext(1,48000,48000);
      const box=n=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<60;i+=6)for(let k=0;k<7;k++){const t=k/6,u=1-t,q=j=>u*u*u*n[i+j]+3*u*u*t*n[i+2+j]+3*u*t*t*n[i+4+j]+t*t*t*n[i+6+j];x0=Math.min(x0,q(0));x1=Math.max(x1,q(0));y0=Math.min(y0,q(1));y1=Math.max(y1,q(1));}return [(x0+x1)/20,(y0+y1)/20,(x1-x0)/10];};
      for(const who in Gente.JEITO){const s=(await c.decodeAudioData(await(await fetch("raw/voices/"+who+".ogg")).arrayBuffer())).getChannelData(0),m=[0,0,0];let open=0;
        for(const smile of [0,Gente.JEITO[who].feliz,1]){const hear=E.ouvido(48000),L=E.labios();L.A.s=L.B.s=1;L.A.f=smile;let was=null;for(let t=0;t<s.length/48+1500;t+=1000/30){const at=Math.floor(t*48);if(at+512<s.length){const o=hear.le(s.subarray(at,at+512),t);L.som(o.a,o.r,t);}else L.cala();L.passo(1000/30,t);if(L.B.a>.3)open++;const b=box(Gente.forma(who,L.B));if(was)b.forEach((v,i)=>{m[i]=Math.max(m[i],Math.abs(v-was[i]));});was=b;}if(L.B.s!==1||L.B.a)m[0]=99;}
        out[who]=[...m,open];}return out;});
    for(const [who,[x,y,wide,open]] of Object.entries(steps))assert(x<=1.2&&y<=2.5&&wide<=6.5&&open>60,`${who}: pulo de ${x.toFixed(1)}, ${y.toFixed(1)}, largura ${wide.toFixed(1)}, aberta em ${open}`);
    assert.equal(await p.evaluate(()=>document.querySelectorAll("#callStage .ba").length===1&&!document.querySelector("#callStage .ba[style*=opacity]")&&getComputedStyle(document.querySelector("#callStage .ba")).opacity==="1"),true,"uma boca só, sempre inteira");
    // "Ouvir a voz": a boca segue a gravação e para com ela
    await stage(p,"[data-a=desliga]").click();await stage(p,"[data-a=sai]").click();await enter(p);await stage(p,"[data-q=clari]").click();await stage(p,"[data-a=amostra]").click();await p.waitForFunction(()=>LanceCalls.face.a>.3);await stage(p,"[data-a=amostra]").click();await p.waitForFunction(()=>!LanceCalls.face.aberta);
    await p.context().close();
    // quem desliga as animações: nada pisca, e a boca só alterna entre fechada e uma abertura fixa
    const q=await open();await enter(q);await q.evaluate(()=>{window.cenas=[];const see=()=>{const e=LanceCalls.face;if(e)cenas.push(e);requestAnimationFrame(see);};see();});await dial(q);const still=await q.evaluate(()=>cenas);assert(still.every(x=>x.olho!=="fechados"&&x.olho!=="meio"&&!x.quadro),"sem movimento");assert(still.every(x=>!x.aberta||x.a===.4));await q.context().close();
    ok("o rosto: boca pelo som, cara pela conversa, uma folha só é redesenhada, e respeita quem desliga as animações");
  }
  { // Clari no lugar da Noor: o que contaram passa uma vez só; e a roupa nunca repete a da última ligação
    const p=await open();await p.evaluate(()=>{localStorage.lcCall=JSON.stringify({noor:["Likes the moon.","Told Noor about a dog.","Has two sisters."],clari:["Drinks tea."],kai:["Likes rice."],vezes:3});});
    await enter(p);assert.equal(await stage(p,"[data-q=noor]").count(),0);assert.equal(await stage(p,"[data-q=clari]").count(),1);await stage(p,"[data-q=clari]").click();await stage(p,".lig-cara .cara").waitFor();
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.lcCall)),{clari:["Likes the moon.","Has two sisters.","Drinks tea."],kai:["Likes rice."],vezes:3});
    const looks=[];for(let k=0;k<4;k++){await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();looks.push(await p.evaluate(()=>JSON.parse(localStorage.lcCall).visual.clari));await stage(p,"[data-a=desliga]").click();await stage(p,".lig-num").waitFor();}
    assert(looks.every((x,i)=>x>=0&&x<3&&x!==looks[i-1]),"visuais: "+looks);assert.equal(await p.evaluate(()=>{localStorage.lcCall=JSON.stringify({visual:{kai:1},vezes:1});return LanceCalls.remembers();}),false,"a roupa não é lembrança");
    await p.context().close();ok("Clari no lugar da Noor, com o que já contaram; a roupa muda a cada ligação");
  }
  { // enquanto a IA lê a frase, o rosto quase não redesenha: no A35, cada desenho atrasava a primeira palavra dela (449 ms parado, 543 ms com vinte desenhos)
    const p=await open({motion:"no-preference"});await enter(p);
    const seen=await p.evaluate(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),out={};
      for(const who of Object.keys(Gente.JEITO)){const box=document.createElement("div");box.className="lig-vivo";box.style.cssText="position:fixed;inset:0;z-index:99";document.body.append(box);
        const face=Gente.vivo(box,who,{}),eyes=[...box.querySelectorAll(".ir")];face.cara("feliz");await wait(700);let changed=false,n=0,last="";const watch=new MutationObserver(()=>{changed=true;});watch.observe(box,{subtree:true,attributes:true});
        face.cala();face.ritmo(true);face.pensa();const from=performance.now();while(performance.now()-from<1000){await new Promise(requestAnimationFrame);const now=eyes.map(e=>getComputedStyle(e).transform).join();if(changed||last&&now!==last)n++;changed=false;last=now;}
        const {cara,quadro}=face.estado;watch.disconnect();face.ritmo(false);face.cara("feliz");await wait(900);out[who]={n,cara,quadro,volta:face.estado.cara,sorri:face.estado.s>.9};face.para();box.remove();}
      return out;});
    for(const [who,x] of Object.entries(seen)){assert(x.n<=6,`${who} redesenha ${x.n} vezes enquanto a IA lê`);assert.deepEqual({...x,n:0},{n:0,cara:"pensando",quadro:false,volta:"feliz",sorri:true},who);}
    await p.context().close();ok("pensando, o rosto muda em poucos desenhos e deixa o processador para a IA");
  }
  { // configurações: esquecer e apagar o pacote
    const p=await open();await p.evaluate(()=>{localStorage.lcCall=JSON.stringify({kai:["He likes rice."],vezes:2});settingsPages.open("settingsEnglish");});await p.locator("#englishCall").scrollIntoViewIfNeeded();
    await p.locator("#englishCallForget").click();assert.equal(await p.evaluate(()=>localStorage.lcCall||""),"");
    const erase=()=>p.locator("#englishCallErase");await erase().click();assert.ok(await p.evaluate(()=>pacotes["ligacao-en-1"].got>0));await erase().click();
    await p.waitForFunction(()=>!pacotes["ligacao-en-1"].got&&!pacotes["ouvido-en-1"].got);assert.ok(await p.evaluate(()=>pacotes["vozes-en-1"].got>0));await p.context().close();ok("configurações: esquece o que lembram, apaga o pacote em dois toques e deixa as vozes");
  }
  { // o widget do celular: abre a pessoa escolhida, e a ligação só começa com outro toque
    const p=await open(),go=who=>p.evaluate(who=>homeWidgets.go("widgetcall"+who),who),quiet=async()=>{await p.waitForTimeout(300);assert.deepEqual(await p.evaluate(()=>[mic,document.querySelectorAll("#callStage .lig-cham,#callStage .lig-esc").length]),[0,0],"não liga sozinho nem abre o microfone"); /* the AI may already be getting ready, as in every opening of this screen */};
    await p.evaluate(()=>{window.mic=0;const real=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=(...a)=>{mic++;return real(...a);};});
    await p.evaluate(()=>selectTab("jogar"));await go("clari");await title(p,"Clari");await quiet();
    await go("kai");await title(p,"Kai");await quiet();assert.equal(await p.locator("#callStage").count(),1);
    await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();assert.equal(await p.evaluate(()=>mic),1,"o microfone é pedido em Ligar");await go("zoe");await p.waitForTimeout(300);assert.match(await stage(p,".lig-placa").innerText(),/Kai/,"quem está conversando não é trocado");
    await stage(p,"[data-a=desliga]").click();await stage(p,".lig-num").waitFor();await go("zoe");await title(p,"Zoe");await stage(p,"[data-a=escolher]").click();await title(p,"Com quem");await stage(p,"[data-a=sai]").click();assert.equal(await gone(p),",0,0");
    await p.f.locator("[data-m=explore][aria-pressed=true]").waitFor();
    // com partida aberta, pergunta antes
    await p.evaluate(()=>{selectTab("jogar");});await p.evaluate(()=>{window.pediu=0;const real=confirmExit;confirmExit=f=>{pediu++;window.seguir=()=>real(f);};});await go("diego");await p.waitForTimeout(300);assert.deepEqual(await p.evaluate(()=>[pediu,Boolean(document.querySelector("#callStage"))]),[1,false]);await p.context().close();
    const q=await open({has:0});await q.evaluate(()=>homeWidgets.go("widgetcallclari"));await stage(q,"[data-a=baixa]").waitFor();await q.context().close();
    const no=await open({able:false});await no.evaluate(()=>homeWidgets.go("widgetcallclari"));await no.f.locator("[data-m=explore][aria-pressed=true]").waitFor();await no.waitForTimeout(300);assert.equal(await no.locator("#callStage").count(),0);await no.context().close();
    for(const course of ["chess","english"]){const cold=await open({course,notice:"widgetcallclari"});await title(cold,"Clari");await cold.context().close();} // o toque é que abre o app
    ok("widget de ligação: a pessoa escolhida, sem ligar sozinho, com pergunta antes de sair da partida, sem pacote e sem aparelho para ligar");
  }
  for(const [width,height,letter,look,who="diego"] of [[384,781,"normal","light"],[320,640,"extra","dark","clari"],[800,1280,"normal","light","zoe"],[781,384,"normal","dark","clari"],[740,360,"extra","light","maya"],[844,390,"extra","dark"]]){
    const p=await open({width,height,letter,look,has:0}),n=width+"-"+look;await enter(p);await inside(p,n+" porta");await stage(p,"[data-a=baixa]").click();await stage(p,"#ligPct").waitFor();await p.waitForTimeout(80);await inside(p,n+" baixando");
    await p.evaluate(()=>{for(const id in pacotes)chega(id);});await title(p,"Com quem");await inside(p,n+" escolher");await shot(p,n+"-escolher");await stage(p,`[data-q=${who}]`).click();await inside(p,n+" pessoa");await seen(p,"h1",n+" nome da pessoa");assert(await p.evaluate(who=>{const m=document.querySelector("#callStage .cara").getScreenCTM(),low=Math.max(...["bem","o","riso"].flatMap(k=>ArteGente[who].b[k].slice(0,62).filter((_,i)=>i%2)))/10+2;return m.d*low+m.f<=document.querySelector("#callStage .ouvir").getBoundingClientRect().top;},who),n+": o botão não cobre a boca aberta");await shot(p,n+"-pessoa");
    await stage(p,"[data-a=liga]").click();await stage(p,".lig-cham").waitFor();await inside(p,n+" chamando");await stage(p,".lig-esc input").waitFor();await inside(p,n+" conversa");await apart(p,n+" conversa");await shot(p,n+"-conversa");
    await stage(p,"[data-a=ajuda]").click();await inside(p,n+" ajuda");await shot(p,n+"-ajuda");await write(p,"i eated fish yesterday");await stage(p,"[data-a=desliga]").click();await stage(p,".lig-num").waitFor();await inside(p,n+" fim");await seen(p,"h1",n+" título do fim");await seen(p,".lig-num",n+" resultado do fim");await shot(p,n+"-fim");
    await p.context().close();ok("telas em "+width+"×"+height+", letra "+letter+", "+look);
  }
  assert.deepEqual(errors,[]);await browser.close();console.log("PASS call-browser");
})().catch(e=>{console.error(e);process.exit(1);});
