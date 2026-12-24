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
  const open=async({width=384,height=781,able=true,has=1,facts={},letter="normal",look="light",sound=null,motion="reduce"}={})=>{
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",reducedMotion:motion});
    await c.addInitScript(({able,has,facts,TOTAL,letter,look,sound})=>{
      if(!localStorage.semente){localStorage.semente=1;localStorage.lcFirstAccess='"done"';localStorage.lcCourse='"english"';localStorage.lcPrefs=JSON.stringify({textSize:letter,appearance:look});}
      if(window.top!==window)return;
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
    },{able,has,facts,TOTAL,letter,look,sound});
    await c.route("**/core/voices-worker.js",r=>r.fulfill({contentType:"text/javascript",body:VOICE}));
    await c.route("**/core/call-ear-worker.js",r=>r.fulfill({contentType:"text/javascript",body:EAR}));
    await c.route("**/pacotes/**",r=>r.fulfill({body:Buffer.alloc(2000,1)}));
    const p=await c.newPage();p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base);await p.waitForFunction(()=>!document.documentElement.dataset.startup);p.f=await frameOf(p);
    const first=p.f.getByText("Nunca estudei");if(await first.count()){await first.click();await p.waitForTimeout(250);}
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
    const p=await open();await enter(p);await dial(p,"noor");await p.evaluate(()=>{ia.modo="cai";});await stage(p,".lig-esc input").fill("I like the stars");await stage(p,".lig-esc button").click();
    await title(p,"A ligação não abriu");await p.evaluate(()=>{ia.modo="nao abre";});await stage(p,"[data-a=liga]").click();await title(p,"A ligação não abriu");
    await p.evaluate(()=>{ia.modo="boa";});await stage(p,"[data-a=liga]").click();await stage(p,".lig-esc input").waitFor();const was=await p.evaluate(()=>ia.fechou);
    await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));});
    await p.waitForFunction(n=>ia.fechou>n,was);await stage(p,"h1").waitFor();await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:false});});
    assert.equal(await p.evaluate(()=>lanceNativeBack()!==false),true);await p.waitForTimeout(150);for(let k=0;k<4&&await stage(p,"").count();k++){await p.keyboard.press("Escape");await p.waitForTimeout(100);}
    assert.equal(await gone(p),",0,0");await p.context().close();ok("a IA que cai ou não abre vira aviso com nova tentativa; a tela apagada desliga e fecha a IA");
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
    const t=await open({sound:{tablet:true}});await enter(t);await stage(t,"[data-q=kai]").click();await stage(t,"[data-a=liga]").click();await stage(t,".lig-folha").waitFor();assert.equal(await stage(t,".lig-alto").count(),0);await t.context().close();
    const n=await open();await enter(n);await dial(n);assert.equal(await stage(n,".lig-alto").count(),0);await n.context().close();
    for(const [width,height] of [[320,640],[781,384]]){const q=await open({width,height,letter:"extra",look:"dark",sound:{nasce:"speaker"}});await enter(q);await stage(q,"[data-q=diego]").click();await stage(q,"[data-a=liga]").click();await stage(q,".lig-fala[data-k=vez]").waitFor();await stage(q,".lig-alto").click();await inside(q,"viva-voz "+width);
      const c=await q.evaluate(()=>{const b=s=>document.querySelector("#callStage "+s).getBoundingClientRect(),a=b(".lig-alto"),p=b(".lig-placa"),n=b(".lig-nota"),x=b(".lig-aviso");const longe=(i,j)=>i.right<=j.left||j.right<=i.left||i.bottom<=j.top+2||j.bottom<=i.top+2;return {nome:longe(a,p)&&longe(p,x)&&longe(a,x),nota:longe(n,p)&&n.left>=0&&n.right<=innerWidth};});assert.deepEqual(c,{nome:true,nota:true},"nada se encosta em "+width);await shot(q,"viva-voz-"+width);await q.context().close();}
    for(const [width,height] of [[1300,812],[781,384]]){const q=await open({width,height});await enter(q);await stage(q,"[data-q=kai]").click();await stage(q,"[data-a=liga]").click();await stage(q,".lig-cham").waitFor();
      const corte=s=>q.locator("#callStage "+s+">svg").getAttribute("viewBox"),chamando=await corte(".lig-anel"),largo=(await stage(q,".lig-anel").boundingBox()).width;await stage(q,".lig-folha").waitFor();
      assert.equal(chamando,await corte(".lig-palco"),"deitado, chamando tem o mesmo corte da conversa");assert.equal(largo,(await stage(q,".lig-palco").boundingBox()).width);
      const c=await q.evaluate(()=>{const b=s=>document.querySelector("#callStage "+s).getBoundingClientRect(),f=b(".lig-palco"),p=b(".lig-placa"),x=b(".lig-aviso");return {aviso:x.left>=f.right&&innerWidth-x.right<20,nome:p.top>f.height*.7&&p.bottom<=innerHeight&&p.right<=f.right};});assert.deepEqual(c,{aviso:true,nome:true},"deitado, nada em cima do rosto em "+width);await q.context().close();}
    ok("viva-voz: botão, fone, próxima ligação, e o som volta ao normal nos três fins");
  }
  { // a cabeça parada enquanto a IA abre, escuta e pensa: balançando, a tela tirava processador dela
    const p=await open({motion:"no-preference"}),head=()=>p.evaluate(()=>[...new Set([...document.querySelectorAll("#callStage .lig-vivo .cab")].map(e=>getComputedStyle(e).animationPlayState))].join());
    await enter(p);await stage(p,"[data-q=kai]").click();await stage(p,"h1").filter({hasText:"Kai"}).waitFor();assert.equal(await head(),"paused","na página da pessoa");
    await p.evaluate(()=>{window.cenas=new Set();new MutationObserver(()=>{const f=document.querySelector("#callStage .lig-fala"),h=document.querySelector("#callStage .lig-vivo .cab");if(h)cenas.add((f?f.dataset.k||"fala":"chamando")+(ia.pensando?" pensando":"")+" "+getComputedStyle(h).animationPlayState);}).observe(document.querySelector("#callStage"),{subtree:true,childList:true,attributes:true});});
    await stage(p,"[data-a=liga]").click();await stage(p,".lig-fala[data-k=vez]").waitFor();assert.equal(await head(),"paused","na vez da pessoa");
    await p.waitForTimeout(100);const seen=await p.evaluate(()=>[...cenas]);assert(seen.includes("chamando paused")&&!seen.includes("chamando running"),seen.join());assert(seen.some(x=>/running$/.test(x)),"ela balança quando fala: "+seen.join());
    await write(p,"I like music and I like soccer.");await p.waitForTimeout(100);const all=await p.evaluate(()=>[...cenas]);assert(all.some(x=>/pensando paused/.test(x))&&!all.some(x=>/pensando running/.test(x)),"parada enquanto a IA pensa: "+all.join());
    await p.context().close();ok("a cabeça só balança enquanto a pessoa fala");
  }
  { // configurações: esquecer e apagar o pacote
    const p=await open();await p.evaluate(()=>{localStorage.lcCall=JSON.stringify({kai:["He likes rice."],vezes:2});settingsPages.open("settingsEnglish");});await p.locator("#englishCall").scrollIntoViewIfNeeded();
    await p.locator("#englishCallForget").click();assert.equal(await p.evaluate(()=>localStorage.lcCall||""),"");
    const erase=()=>p.locator("#englishCallErase");await erase().click();assert.ok(await p.evaluate(()=>pacotes["ligacao-en-1"].got>0));await erase().click();
    await p.waitForFunction(()=>!pacotes["ligacao-en-1"].got&&!pacotes["ouvido-en-1"].got);assert.ok(await p.evaluate(()=>pacotes["vozes-en-1"].got>0));await p.context().close();ok("configurações: esquece o que lembram, apaga o pacote em dois toques e deixa as vozes");
  }
  for(const [width,height,letter,look] of [[384,781,"normal","light"],[320,640,"extra","dark"],[800,1280,"normal","light"],[781,384,"normal","dark"],[740,360,"extra","light"],[844,390,"extra","dark"]]){
    const p=await open({width,height,letter,look,has:0}),n=width+"-"+look;await enter(p);await inside(p,n+" porta");await stage(p,"[data-a=baixa]").click();await stage(p,"#ligPct").waitFor();await p.waitForTimeout(80);await inside(p,n+" baixando");
    await p.evaluate(()=>{for(const id in pacotes)chega(id);});await title(p,"Com quem");await inside(p,n+" escolher");await shot(p,n+"-escolher");await stage(p,"[data-q=diego]").click();await inside(p,n+" pessoa");await seen(p,"h1",n+" nome da pessoa");await shot(p,n+"-pessoa");
    await stage(p,"[data-a=liga]").click();await stage(p,".lig-cham").waitFor();await inside(p,n+" chamando");await stage(p,".lig-esc input").waitFor();await inside(p,n+" conversa");await apart(p,n+" conversa");await shot(p,n+"-conversa");
    await stage(p,"[data-a=ajuda]").click();await inside(p,n+" ajuda");await shot(p,n+"-ajuda");await write(p,"i eated fish yesterday");await stage(p,"[data-a=desliga]").click();await stage(p,".lig-num").waitFor();await inside(p,n+" fim");await seen(p,"h1",n+" título do fim");await seen(p,".lig-num",n+" resultado do fim");await shot(p,n+"-fim");
    await p.context().close();ok("telas em "+width+"×"+height+", letra "+letter+", "+look);
  }
  assert.deepEqual(errors,[]);await browser.close();console.log("PASS call-browser");
})().catch(e=>{console.error(e);process.exit(1);});
