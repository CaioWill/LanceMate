// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Série em áudio: vozes, ordem das falas, pausa, repetir, pular, velocidade, texto, perguntas, lugar guardado, sem voz, sem internet e telas.
require("./silencio.cjs");
const {CERTA,said,choose}=require("./english-ui.cjs"),{inCourse}=require("./english-page.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t),axe=process.env.LANCE_AXE_SOURCE,photos=process.env.LANCE_PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  /* motor de mentira: anota cada fala e só termina quando o teste manda (ou sozinho, com auto) */
  async function open(viewport,seed={},prefs={},{voice=true,android="",...more}={}){
    const c=await browser.newContext({viewport,hasTouch:true,serviceWorkers:"block",...more});
    await c.addInitScript(([seed,prefs,voice,android])=>{
      window.spoken=[];window.auto=0;let now=null;window.finish=()=>{const f=now;now=null;f?.();};
      const list=voice?["Ann female","Bob male","Carl male"].map(name=>({name,lang:"en-US",localService:true})):[];
      Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>list,speak:u=>{spoken.push({t:u.text,v:u.voice?.name,p:u.pitch,r:u.rate});now=()=>u.onend?.();if(auto)setTimeout(finish,auto);},cancel(){now=null;},addEventListener(){}}});
      window.SpeechSynthesisUtterance=function(t){this.text=t;};
      if(android){window.LanceVoice={disponivel:()=>true,falar(t,r){spoken.push({t,r});},parar(){now=null;}};if(android==="novo")Object.assign(LanceVoice,{vozes:()=>"en-us-x-iob-local\nen-us-x-iom-local\nen-us-x-iol-local",dizer(t,r,v,p,n){spoken.push({t,r,v,p,n});now=()=>lanceVoiceDone(n);}});}
      if(!localStorage.getItem("t")){localStorage.setItem("t","1");localStorage.setItem("lcEnglish",JSON.stringify({v:2,began:true,unit:"12",...seed}));localStorage.setItem("lcPrefs",JSON.stringify(prefs));localStorage.setItem("lcCourse","english");}
    },[seed,prefs,voice,android]);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));
    await p.goto(EN);await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();
    const tap=async(a,x="")=>{await p.locator(`[data-a=${a}]${x}`).first().click();if(a==="serieabre")await p.locator(".en-path [data-a=serieepi]").first().waitFor();};
    return {c,p,tap,D:()=>p.evaluate(()=>JSON.parse(localStorage.getItem("lcEnglish"))),foot:()=>said(p),
      enter:async()=>{await tap("serieabre");await p.locator(".en-foot [data-a=serieepi]").click();await p.locator("[data-a=serietexto]").first().waitFor();},
      last:()=>p.evaluate(()=>spoken.at(-1)),n:()=>p.evaluate(()=>spoken.length),
      end:async()=>{const n=await p.evaluate(()=>{const n=spoken.length;finish();return n;});await p.waitForFunction(n=>spoken.length>n,n);}};
  }
  const right=p=>choose(p,'[data-a=serieresp][data-i="0"]');
  try{
    /* 1. convite; nada toca sozinho; o texto só carrega quando abre */
    const t=await open({width:390,height:844}),{p,tap,D,foot,last,n,end}=t,before=await D();
    assert.equal(await p.evaluate(()=>typeof EnglishSeriesData),"undefined");assert.match(await p.locator("[data-a=serieabre][data-i='0']").innerText(),/Lost and Found[\s\S]*6 episódios/);
    await t.enter();assert.equal(await n(),0,"nada toca sem pedir");assert.equal(await p.locator(".serie-texto").count(),0,"começa só com o som");assert.equal(await p.locator(".serie-quem").innerText(),"Narração");
    ok("convite e primeiro episódio");
    /* 2. falas em ordem, cada um com a sua voz; a voz do telefone é a do Max */
    await tap("serietoca");assert.deepEqual([await last()].map(x=>[x.t,x.v]),[["Nobody starts a new job on a Friday.","Ann female"]]);
    await end();assert.equal((await last()).t,"But Leo did.");await end();await end();const max=await last();assert.equal(max.t,"Good morning.");assert.equal(max.v,"Carl male");assert.equal(await p.locator(".serie-quem").innerText(),"Max");
    const cast=await p.evaluate(()=>EnglishSeries.casting(["Ann female","Bob male","Carl male"],EnglishSeriesData.s1.cast));assert.equal(cast.V.name,cast.M.name);assert(cast.V.tone<cast.M.tone);
    for(const names of [[],["Ann female"],["Ann female","Bob male"],["Ann female","Bob male","Carl male"],["x"]]){const who=await p.evaluate(a=>{const c=EnglishSeries.casting(a,EnglishSeriesData.s1.cast);return ["L","D","M","N"].map(k=>c[k].name+"/"+c[k].tone.toFixed(2));},names);assert.equal(new Set(who).size,4,"os quatro principais soam diferentes: "+who);}
    ok("ordem das falas e vozes");
    /* 3. pausar, continuar, repetir, voltar uma, pular */
    await tap("serietoca");let k=await n();await p.evaluate(()=>finish());await p.waitForTimeout(700);assert.equal(await n(),k,"pausado não anda");assert.match(await foot(),/Continuar/);
    await tap("serietoca");assert.equal((await last()).t,"Good morning.","continua da mesma fala");await p.waitForTimeout(1300);
    await tap("serierep");assert.equal((await last()).t,"Good morning.");await tap("serierep");assert.equal((await last()).t,"The first person he heard was Max, who announced the trains.","dois toques seguidos voltam uma fala");
    await tap("seriepula");await tap("seriepula");assert.equal((await last()).t,"This is Max.");
    ok("pausar, repetir e pular");
    /* 4. velocidade e texto no meio, sem perder o lugar */
    await tap("serievel",'[data-m="2"]');assert.deepEqual([(await last()).t,(await last()).r],["This is Max.",.7]);await tap("serievel",'[data-m="1"]');assert.equal((await last()).r,.92);
    await tap("serietexto",'[data-m="1"]');assert.equal(await p.locator(".serie-fala.on").innerText(),"This is Max.");assert.equal((await last()).t,"This is Max.");
    await end();assert.equal(await p.locator(".serie-fala.on").innerText(),"The train to Green Lake is late.");
    await p.locator(".serie-fala.on .en-w",{hasText:/^late$/}).click();assert.match(await foot(),/late atrasado[\s\S]*O trem para Green Lake está atrasado/);await p.waitForTimeout(300);assert.equal((await last()).t,"late","a palavra tocada é lida, e só ela");k=await n();await p.evaluate(()=>finish());await p.waitForTimeout(700);assert.equal(await n(),k,"tocar na palavra pausa");
    let d=await D();assert.deepEqual([Object.keys(d.cards||{}),d.serie.s1.l,d.serie.s1.t],[[],5,1]);await tap("serieguarda");assert.match(await foot(),/Já está nos seus cartões/);
    assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.equal(await p.locator(".en-w.on").count(),0,"voltar fecha o significado");
    ok("velocidade, texto e significado");
    /* 5. fecha e volta na mesma fala; sair para outro app pausa */
    await p.reload();await p.locator(".en-hero").waitFor();await p.locator("[data-a=learn][data-m=explore]").click();assert.match(await p.locator("[data-a=serieabre][data-i='0']").innerText(),/episódio 1 de 6/);await t.enter();await tap("serietoca");assert.equal((await last()).t,"The train to Green Lake is late.");
    await p.evaluate(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));});assert.match(await foot(),/Continuar/);await p.evaluate(()=>{Object.defineProperty(document,"hidden",{value:false,configurable:true});});
    ok("volta na mesma fala e pausa ao sair");
    /* 6. até o fim: todas as falas de todos os episódios, perguntas, errar mostra a prova, ouvir de novo no meio da pergunta */
    for(let e=1;e<=6;e++){
      if(e>1){await p.locator(".en-foot [data-a=serieepi]").click();await p.locator("[data-a=serietexto]").first().waitFor();}
      assert.match(await p.locator(".en-main").innerText(),new RegExp("Episódio "+e+" de 6"));assert(await p.locator(".en-page>.en-card svg").count());
      const from=(await D()).serie.s1.l||0,want=await p.evaluate(([e,from])=>BookCore.script(EnglishSeriesData.s1,e-1).turns.flatMap(t=>t.lines).map(l=>l.en).slice(from),[e,from]);
      await p.evaluate(()=>{spoken.length=0;auto=1;});await tap("serietoca");await p.locator(".en-foot [data-a=serieperg]").waitFor({timeout:120000});
      assert.deepEqual(await p.evaluate(()=>spoken.map(x=>x.t)),want,"episódio "+e+": todas as falas, na ordem");await p.evaluate(()=>{auto=0;});
      assert.match(await foot(),/Ouvir de novo[\s\S]*Ir para as perguntas/);
      const bad=await p.evaluate(()=>{const n=document.querySelectorAll(".en-w").length,bad=[];for(let i=0;i<n;i++){const e=document.querySelectorAll(".en-w")[i],w=e.textContent;e.click();const g=document.querySelector(".en-gloss");if(!g||g.textContent.trim().length<=w.length+1)bad.push(w);}return n?bad:["sem texto"];});assert.deepEqual(bad,[],"episódio "+e);
      await tap("seriefecha");await tap("serieperg");const q=await p.evaluate(e=>EnglishSeriesData.s1.chapters[e-1].ask.length,e);
      for(let i=0;i<q;i++){
        if(e===1&&!i){await choose(p,'[data-a=serieresp][data-i="1"]');assert.match(await foot(),/Quase lá![\s\S]*wedding cake/);await tap("serierever");assert.match(await foot(),/Voltar à pergunta/);assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.match(await foot(),/Quase lá!/);}
        else{await right(p);assert.match(await foot(),CERTA);}
        await tap("serieprox");
      }
      assert.match(await p.locator(".en-main").innerText(),e<6?new RegExp("Fim do episódio "+e):/Fim da temporada/);
    }
    d=await D();assert.equal(Object.keys(d.serie.s1.done).length,6);assert.equal(d.serie.s1.done[0].ok,3);assert.deepEqual(d.M.pts,before.M?.pts||{},"o tutor não muda");
    await tap("serielista");assert.equal(await p.locator(".en-path .en-done").count(),6);assert.equal(await p.evaluate(()=>lanceNativeBack()),true);assert.match(await p.locator("[data-a=serieabre][data-i='0']").innerText(),/Você ouviu a série toda/);await t.c.close();
    ok("série inteira, fala por fala e palavra por palavra");
    /* a segunda série abre inteira: a capa, o desenho e o texto dos seis episódios, sem mexer no que foi ouvido da primeira */
    {const a=await open({width:384,height:781});
      await a.c.route("**/english-series-art-1.js",async route=>{await new Promise(ok=>setTimeout(ok,400));await route.continue();}); // the drawings of the second use pieces of the first, even when the first arrives late
      await a.tap("serieabre","[data-i='1']");assert.match(await a.p.locator(".en-main").innerText(),/Thirty Years Late/);
      for(let i=0;i<6;i++){await a.p.locator(`.en-path [data-a=serieepi][data-i="${i}"]`).click();await a.p.locator("[data-a=serietexto]").first().waitFor();assert(await a.p.locator(".en-main svg[viewBox] path").count()>5,"desenho do episódio "+(i+1));
        await a.p.evaluate(()=>lanceNativeBack());await a.p.locator(".en-path [data-a=serieepi]").first().waitFor();}
      const D=await a.D();assert(D.serie.s2);assert(!D.serie.s1?.seen,"a primeira série fica como estava");await a.c.close();ok("segunda série: seis episódios abrem com desenho e texto");}
    /* 7. Android novo avisa pela ponte; Android sem a ponte nova anda pelo relógio; sem voz, dá para ler */
    {const a=await open({width:390,height:844},{},{},{android:"novo"});await a.enter();await a.tap("serietoca");let x=await a.last();assert.deepEqual([x.t,x.v],["Nobody starts a new job on a Friday.","en-us-x-iob-local"]);await a.end();assert.equal((await a.last()).t,"But Leo did.");await a.c.close();
      const b=await open({width:390,height:844},{},{},{android:"velho"});await b.enter();await b.tap("serietoca");await b.p.waitForFunction(()=>spoken.length>1,null,{timeout:20000});assert.equal((await b.last()).t,"But Leo did.");await b.c.close();
      const s=await open({width:390,height:844},{},{},{voice:false});await s.tap("serieabre");await s.p.locator(".en-foot [data-a=serieepi]").click();await s.p.locator(".serie-texto").waitFor();assert.match(await s.p.locator(".en-main").innerText(),/instale uma voz em inglês/);assert.equal(await s.p.locator("[data-a=serietoca]").count(),0);await s.tap("serieperg");await right(s.p);await s.c.close();}
    ok("ponte nova, ponte antiga e aparelho sem voz");
    /* com uma das 16 vozes do app escolhida: uma para cada personagem, a próxima fala pedida antes, e o aparelho assume se ela falhar */
    {const a=await open({width:390,height:844});
      await a.p.app.evaluate(()=>{window.app=[];const old=window.LanceVoices;window.LanceVoices={...old,chosen:"Zoey",on:()=>!window.quebrou,stop(){},warm(){},say(t,o){if(window.quebrou)return false;app.push({t,voice:o.voice,tone:o.tone,pace:o.pace,next:o.next});window.fim=o.end;window.falhou=()=>{window.quebrou=1;o.fail();};return true;}};});
      const app=()=>a.p.app.evaluate(()=>window.app.at(-1)),fim=async()=>{const n=await a.p.app.evaluate(()=>{const n=app.length;fim();return n;});await a.p.app.waitForFunction(n=>app.length>n,n);};
      await a.enter();await a.tap("serietoca");assert.deepEqual(await app(),{t:"Nobody starts a new job on a Friday.",voice:"Harper",tone:1,pace:1,next:{voice:"Harper",text:"But Leo did."}});assert.equal(await a.n(),0,"o aparelho fica quieto");
      await fim();await fim();await fim();assert.equal((await app()).voice,"Russell");
      await a.tap("serievel",'[data-m="2"]');assert.equal((await app()).pace.toFixed(2),"1.31");
      const cast=await a.p.evaluate(()=>EnglishSeries.acting(EnglishSeriesData.s1.cast)),own=Object.entries(cast).filter(([k])=>k!=="V").map(([,x])=>x.app);
      assert.equal(new Set(own).size,own.length,"cada personagem com a sua");assert.deepEqual([cast.V.app,cast.V.tone<1],[cast.M.app,true],"a voz do telefone é a do Max, mais grave");
      const real=await a.p.app.evaluate(()=>VoicesCore.VOICES.map(v=>v.name+v.group));for(const [k,x] of Object.entries(cast))assert(real.includes(x.app+(await a.p.evaluate(k=>EnglishSeriesData.s1.cast[k][1],k))),"voz de "+k);
      await a.p.app.evaluate(()=>falhou());await a.p.waitForFunction(()=>spoken.length>0);assert.equal((await a.last()).t,"Good morning.","a mesma fala, pela voz do aparelho");await a.end();assert.equal((await a.last()).t,"This is Max.");await a.c.close();}
    ok("uma voz do app para cada personagem");
    /* 8. nível e dado estragado */
    for(const serie of ["x",{s1:{e:99,l:-4,done:[],q:{e:0}}},{s1:{e:0,l:9999,seen:1}},{s1:null},[]]){const a=await open({width:360,height:740},{unit:"c2",serie});if(!serie.s1?.seen)assert.match(await a.p.locator("[data-a=serieabre][data-i='0']").innerText(),/Depois da unidade 24/);await a.enter();await a.tap("serietoca");assert.equal(await a.n(),1);await a.c.close();}
    ok("aviso de nível e dado estragado");
    {const a=await open({width:390,height:844},{},{},{serviceWorkers:"allow"});
      await a.p.evaluate(()=>navigator.serviceWorker.register("../sw.js").then(r=>new Promise(ok=>{const w=r.active||r.waiting||r.installing;if(w.state==="activated")ok();else w.addEventListener("statechange",()=>w.state==="activated"&&ok());})));
      await a.p.reload();await a.p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});await a.c.setOffline(true);await a.p.reload();await a.p.locator(".en-hero").waitFor();await a.p.locator("[data-a=learn][data-m=explore]").click();await a.enter();await a.tap("serietoca");assert.equal(await a.n(),1);assert.equal(await a.p.locator(".en-page>.en-card svg").count(),1);await a.c.close();}
    ok("sem internet");
    /* 9. telas */
    const sizes=[["em-pe",390,844],["estreito",320,640],["deitado",844,390],["tablet",820,1180],["tablet-deitado",1280,800]],looks=[["claro",{appearance:"light"}],["escuro",{appearance:"dark"}],["grande",{appearance:"light",textSize:"extra"}]];
    for(const [name,width,height] of sizes)for(const [look,prefs] of looks){
      const a=await open({width,height},{},prefs),shot=async s=>{
        await a.p.evaluate(()=>Promise.all(document.getAnimations().map(x=>x.finished.catch(()=>{}))));
        const bad=await a.p.evaluate(()=>{const o=[],m=document.querySelector(".en-main");if(document.documentElement.scrollWidth>innerWidth+1||m.scrollWidth>m.clientWidth+1)o.push("mais larga que a tela");
          for(const e of document.querySelectorAll("button,h1,h2,.en-w")){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>innerWidth+1||r.left<-1)o.push("fora: "+e.textContent.slice(0,20));if(e.matches("button")&&(r.height<43.5||r.width<43.5))o.push("pequeno: "+(e.dataset.a||""));if(e.matches("button")&&e.scrollWidth>e.clientWidth+2)o.push("cortado: "+e.textContent.slice(0,20));}
          const f=document.querySelector(".en-foot");if(f&&f.getBoundingClientRect().bottom>innerHeight+1)o.push("rodapé fora");if(m.clientHeight<90)o.push("sobra pouco para ler: "+m.clientHeight);return [...new Set(o)];});
        assert.deepEqual(bad,[],[name,look,s].join(" "));
        if(axe){await a.p.addScriptTag({path:axe});const v=await a.p.evaluate(()=>axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]}).then(r=>r.violations.map(v=>v.id+": "+v.nodes[0].html.slice(0,120))));assert.deepEqual(v,[],[name,look,s].join(" "));}
        if(photos){fs.mkdirSync(photos,{recursive:true});await a.p.screenshot({path:path.join(photos,[name,look,s].join("-")+".png")});}
      };
      await a.p.locator("[data-a=serieabre][data-i='0']").scrollIntoViewIfNeeded();await shot("1-convite");await a.tap("serieabre");await shot("2-capa");await a.p.locator(".en-foot [data-a=serieepi]").click();await a.p.locator("[data-a=serietexto]").first().waitFor();await shot("3-ouvir");
      await a.tap("serietoca");await a.end();await a.end();await shot("4-tocando");await a.tap("serietexto",'[data-m="1"]');for(let i=0;i<6;i++)await a.end();await a.p.waitForTimeout(500);await shot("5-com-texto");
      await a.p.locator(".serie-fala.on .en-w").first().click();await shot("6-palavra");await a.tap("seriefecha");await a.p.evaluate(()=>{auto=1;});await a.tap("serietoca");for(let i=0;i<70&&!await a.p.locator(".en-foot [data-a=serieperg]").count();i++)await a.tap("seriepula").catch(()=>{});await shot("7-fim-do-som");
      await a.tap("serieperg");await shot("8-pergunta");await a.tap("serierever");await shot("9-rever");
      await a.c.close();
    }
    ok(sizes.length*looks.length+" combinações de tela, cor e letra, com 9 telas cada");
    assert.deepEqual(errors,[]);console.log("Série: aprovada.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
