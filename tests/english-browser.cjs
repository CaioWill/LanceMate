// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Curso de inglês de ponta a ponta: escolher, trocar, cartões, teoria, frases, erro com causa, revisão no outro dia, voltar e backup.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");

const {CERTA,said,title,choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict");
const {gunzipSync}=require("node:zlib"),{readFile}=require("node:fs/promises");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,openSettings}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html";
const ok=t=>console.log("ok "+t);

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(o={})=>{
    const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block",acceptDownloads:true,...o.ctx});
    // relógio que o teste adianta, e uma voz de mentira igual à ponte do Android
    await c.addInitScript(voz=>{
      const real=Date.now;Date.now=()=>real()+Number(localStorage.getItem("t_shift")||0);
      const s=sessionStorage.getItem("seed");if(s!==null){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");if(s)localStorage.setItem("lcEnglish",s);}
      if(voz){window.falas=[];window.LanceVoice={disponivel:()=>true,falar:(t,v)=>window.falas.push([t,v]),parar(){}};}
    },Boolean(o.voz));
    const p=inCourse(await c.newPage());p.on("pageerror",e=>errors.push(e.message));
    p.on("console",m=>{if(m.type()==="error"&&/english|course/.test(m.location().url||""))errors.push(m.text());});
    return p;
  };
  const D=p=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")||"null"));
  const tap=async(p,a,x="")=>{if(a==="serie"&&!await p.locator("[data-a=serie]").count())await p.locator("[data-a=frases]").click();return p.locator(`[data-a=${a}]${x}`).first().click();};// as cinco séries abrem em "Frases"
  // quem abre sem progresso passa pela tela de primeira vez; quem já tem progresso cai direto na aula
  const home=async p=>{await p.locator(".en-starts, .en-hero").first().waitFor();if(await p.locator(".en-starts").count())await tap(p,"start","[data-m=zero]");await p.locator(".en-hero").waitFor();};
  const h=title,foot=said;
  const back=p=>p.evaluate(()=>window.lanceNativeBack());
  const days=(p,n)=>p.evaluate(n=>localStorage.setItem("t_shift",String(Number(localStorage.getItem("t_shift")||0)+n*864e5)),n);
  const seed=(p,o)=>p.evaluate(s=>sessionStorage.setItem("seed",s),o?JSON.stringify(o):"");
  try{
    /* 1. primeira abertura escolhe inglês; o app reabre nele; troca nos dois sentidos */
    let p=await open();
    await p.goto(base);await p.evaluate(()=>historyReady);
    await p.locator("#welcomeCourse-english").click();await p.locator("#welcomeOffline").click();
    await p.waitForURL(EN);await p.locator(".en-starts").waitFor();
    // primeira vez: três caminhos, nada guardado antes de escolher; o voltar do celular sai do teste de nível
    assert.equal(await p.locator("[data-a=start]").count(),3);assert(!await p.app.locator("#appNav").isVisible());
    await tap(p,"start","[data-m=teste]");await p.locator("[data-a=lvl]").first().waitFor();await back(p);await p.locator(".en-starts").waitFor();
    const level=async pick=>{let n=0;while(await p.locator("[data-a=lvlgo]").count()===0){n++;assert(n<=9,"teste de nível longo demais");const i=pick(n);if(i===9)await tap(p,"lvl",'[data-i="9"]');else await choose(p,`[data-a=lvl][data-i="${i}"]`);}return [n,await p.locator("[data-a=lvlgo]").getAttribute("data-u")];};
    await tap(p,"start","[data-m=teste]");let [asked,to]=await level(()=>9);assert.equal(to,await p.evaluate(()=>EnglishIndex[0].id),"quem não sabe nada começa do começo");
    await tap(p,"exit");await tap(p,"start","[data-m=teste]");[asked,to]=await level(()=>0);assert.equal(to,await p.evaluate(()=>EnglishIndex.at(-1).id),"quem acerta tudo vai para o fim");
    for(let k=0;k<3;k++){await tap(p,"exit");await tap(p,"start","[data-m=teste]");while(await p.locator("[data-a=lvlgo]").count()===0){const c=p.locator(".en-opts [data-a=lvl]").nth(k);await c.click();await tap(p,"confirm");}const at=await p.evaluate(id=>EnglishIndex.findIndex(u=>u.id===id),await p.locator("[data-a=lvlgo]").getAttribute("data-u"));assert(at<12,`tocar sempre na opção ${k+1} leva à unidade ${at+1}`);}
    await tap(p,"exit");await tap(p,"start","[data-m=teste]");await level(()=>0);
    await tap(p,"lvlpick");await p.locator("dialog [data-a=unit]").first().waitFor();assert.equal(await p.locator("dialog [data-a=unit]").count(),await p.evaluate(()=>EnglishIndex.length),"nenhuma unidade trancada");
    await back(p);await p.locator(".en-hero").waitFor();assert.match(await p.locator(".en-head").innerText(),new RegExp("Unidade 1 de "+await p.evaluate(()=>EnglishIndex.length)));assert.match(await p.locator("[data-a=units]").first().getAttribute("aria-label"),/Ver todas as unidades/);
    ok("primeira vez: três caminhos e teste de nível em "+asked+" perguntas");
    assert.equal(await p.locator("h1").innerText(),await p.evaluate(()=>EnglishIndex[0].title));
    await p.goto(base);await p.waitForURL(EN);
    ok("primeira abertura e reabertura no inglês");
    await p.app.locator("#courseSwitch").click();assert.equal(await p.app.locator("#courseSheet [data-course]").count(),2);
    await p.app.locator("#courseSheet [data-course=chess]").click();await p.waitForURL(u=>!/english/.test(u.href));
    await p.evaluate(()=>historyReady);
    assert.equal(await p.evaluate(()=>localStorage.getItem("lcCourse")),'"chess"');
    await p.goto(base);await p.evaluate(()=>historyReady);assert.equal(await p.app.evaluate(()=>tab),"aprender","reabre no xadrez");
    await p.context().close();

    p=await open();await openWorkspace(p,base);
    await p.locator("#courseSwitch").click();await p.locator("#courseSheet [data-course=english]").click();
    await p.waitForURL(EN);await p.locator(".en-starts").waitFor();await tap(p,"start","[data-m=zero]");await p.locator(".en-hero").waitFor();
    ok("troca de curso nos dois sentidos");

    /* 1b. Começo: escolher, depois montar, depois escrever; escolher errado mostra o sentido e a frase volta */
    await seed(p,{v:2,unit:"c1",steps:{c1:6},cards:Object.fromEntries(["student","teacher","doctor","nurse","driver"].map(id=>[id,{lv:3,due:Date.now()+864e5,n:3,err:0}]))});await p.reload();await p.locator(".en-path").waitFor();await tap(p,"serie","[data-s=A]");
    const at=()=>p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,it=Z.items[Z.i];return {k:it.k,id:it.id,n:Z.items.length};});
    let it=await at();assert.equal(await p.locator("[data-a=chosen]").count(),3);assert.equal(await p.locator("#ans").count(),0);
    await choose(p,`[data-a=chosen]:not([data-i="${it.id}"])`);assert.match(await foot(p),/quer dizer/);assert.match(await foot(p),/volta no fim/);
    assert.equal((await at()).n,it.n+1);await tap(p,"next");it=await at();await choose(p,`[data-a=chosen][data-i="${it.id}"]`);assert.match(await h(p),CERTA);
    let e=await D(p);e.ses.i=0;e.ses.st="ask";e.ses.fb=null;e.ses.items=[{k:"new",id:"c1.B1"},{k:"new",id:"c1.C1"}];await seed(p,e);await p.reload();await p.locator(".en-hero").waitFor();await tap(p,"focus");
    assert(await p.locator("[data-a=tile]").count()>=4,"a série B do Começo é de montar");
    { // arrastar: do banco para a frase, no meio de duas, trocar de lugar e tirar; com o mouse e com o dedo. Tocar continua valendo
      const words=()=>p.locator("[data-a=untile]").allTextContents(),bank=p.locator("[data-a=tile]"),names=await bank.allTextContents(),middle=async(l,part=.5)=>{const r=await l.boundingBox();return [r.x+r.width*part,r.y+r.height/2];};
      const page=p.context().pages()[0],wire=await p.context().newCDPSession(page);
      const drag={async mouse(from,to) {await page.mouse.move(...from);await page.mouse.down();await page.mouse.move((from[0]+to[0])/2,(from[1]+to[1])/2);await page.mouse.move(...to);await page.mouse.up();},
        async dedo(from,to) {const go=(type,at)=>wire.send("Input.dispatchTouchEvent",{type,touchPoints:at?[{x:at[0],y:at[1]}]:[]});await go("touchStart",from);await go("touchMove",[(from[0]+to[0])/2,(from[1]+to[1])/2]);await go("touchMove",to);await go("touchEnd");}};
      for (const way of ["mouse","dedo"]) {
        const move=async(from,to)=>{await drag[way](from,to);await p.waitForTimeout(150);};
        await move(await middle(bank.nth(0)),await middle(p.locator(".en-drop")));assert.deepEqual(await words(),[names[0]],way+": do banco");
        await bank.nth(1).click();assert.deepEqual(await words(),[names[0],names[1]],"tocar põe no fim");
        await move(await middle(bank.nth(2)),await middle(p.locator("[data-a=untile]").nth(1),.2));assert.deepEqual(await words(),[names[0],names[2],names[1]],way+": no meio");
        await move(await middle(p.locator("[data-a=untile]").nth(2)),await middle(p.locator("[data-a=untile]").nth(0),.2));assert.deepEqual(await words(),[names[1],names[0],names[2]],way+": trocar de lugar");
        await move(await middle(p.locator("[data-a=untile]").nth(1)),[200,60]);assert.deepEqual(await words(),[names[1],names[2]],way+": tirar arrastando");
        await move(await middle(bank.nth(0)),[200,60]);assert.deepEqual(await words(),[names[1],names[2]],way+": solta fora não entra");
        for (let n=0;n<2;n++) await p.locator("[data-a=untile]").first().click();assert.deepEqual(await words(),[],"tocar tira");
      }
    }
    await tap(p,"mode","[data-m=escrever]");await p.locator("#ans").waitFor();assert.equal((await D(p)).modes.c1,"escrever");assert.notEqual((await D(p)).mode,"montar");
    ok("Começo: escolher, montar e escrever");
    await seed(p,{v:2,unit:"c1",steps:{c1:6},plan:{n:5,ts:Date.now()}});await p.reload();await p.locator(".en-hero").waitFor();

    /* 2. cartões: quatro níveis, quase, erro e volta no outro dia */
    const cards=async(resp={})=>{                  // responde a sessão inteira; resp[id] = primeira resposta diferente
      const seen=[];
      for(let i=0;i<80;i++){
        const d=await D(p),Z=d.ses;if(!Z)break;
        if(Z.st==="end"){await p.locator("h1",{hasText:/\sde\s/}).waitFor();await tap(p,"finish");break;}
        const id=Z.items[Z.i].id,lv=d.cards[id]?.lv||0,w=await p.evaluate(id=>EnglishPoints.words.find(w=>w.id===id).en,id);
        if(Z.st==="fb"){await tap(p,"next");continue;}
        seen.push(lv);
        if(lv===0)await tap(p,"cardnew");
        else if(lv===1)await choose(p,`.en-opt[data-w="${id}"]`);
        else{
          const want=await p.evaluate(id=>{const w=EnglishPoints.words.find(w=>w.id===id),g=document.querySelector(".en-gap");if(!g)return w.en;const pt=document.querySelector(".en-pt+p").textContent,s=EnglishPoints.units.flatMap(u=>u.S).find(s=>s.pt===pt&&s.w.includes(id));return s.model.match(new RegExp(w.re.source,"i"))[0].toLowerCase();},id);
          const alt=resp[lv]&&resp[lv](want,w);delete resp[lv];
          await p.fill("#ans",alt||want);await tap(p,"checkcard");
          if(alt)resp.saw=(resp.saw||[]).concat(await foot(p));
        }
      }
      return seen;
    };
    await tap(p,"focus");
    await p.waitForFunction(()=>EnglishStore.data.ses?.items.length);
    const r1={2:w=>w.slice(0,-1)+(w.endsWith("x")?"z":"x")},s1=await cards(r1);
    assert.deepEqual([...new Set(s1)].sort(),[0,1,2],"primeiro dia: conhecer, reconhecer, lembrar");
    assert.match(r1.saw[0],/Quase lá!/);assert.match(r1.saw[0],/Olhe a letra/);
    let d=await D(p);assert.equal(Object.keys(d.cards).length,5);
    assert.deepEqual(Object.values(d.cards).map(o=>o.lv).sort(),[2,3,3,3,3],"quatro prontos para a frase; o que saiu quase certo não sobe no mesmo dia");
    await p.reload();await p.locator(".en-hero").waitFor();
    await days(p,1.1);await p.reload();await p.locator(".en-hero h2",{hasText:"Revisão de hoje"}).waitFor();
    await tap(p,"focus");
    await p.waitForFunction(()=>EnglishStore.data.ses?.items.length);
    const r2={3:()=>"zebra"},s2=await cards(r2);
    assert(s2.includes(3),"segundo dia: usar na frase");assert.match(r2.saw[0],/Quase lá!|Vamos ver juntos/);assert.match(r2.saw[0],/aluguel|“|[A-Z]/,"mostra a palavra certa e a tradução");
    d=await D(p);assert(Object.keys(d.M.pts).some(k=>k.startsWith("w:")),"palavra errada entra no mapa do tutor");
    assert(Object.values(d.cards).some(o=>o.lv===4),"nível 4");
    ok("cartões nos quatro níveis, com quase e erro");

    /* 3. virar e arrastar */
    await seed(p,{v:2,tab:"cartoes",cardMode:"virar",cards:{rent:{lv:2,due:0,n:2,err:0},wall:{lv:2,due:0,n:2,err:0}}});
    await p.reload();await p.locator("[data-a=cards]").waitFor();await tap(p,"cards");
    const swipe=async dx=>{
      await p.locator(".en-flip").click();await p.locator("[data-a=self]").first().waitFor();
      const b=await p.locator(".en-flip").boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx/2,y,{steps:4});await p.mouse.move(x+dx,y,{steps:4});await p.mouse.up();
      await p.locator(".en-res h1").waitFor();return h(p);
    };
    const first=(await D(p)).ses.items[0].id;
    assert.match(await swipe(150),CERTA);await tap(p,"next");
    assert.doesNotMatch(await swipe(-150),CERTA);
    d=await D(p);assert.equal(d.cards[first].lv,3);
    ok("virar e arrastar: direita lembrei, esquerda não");

    /* 4. teoria em seis passos; erro na checagem vai para o mapa */
    await seed(p,{v:2});await p.reload();await p.locator(".en-path").waitFor();await tap(p,"teoria");
    for(let n=0;n<6;n++){
      assert.match(await p.locator(".en-page .en-sm").first().innerText(),new RegExp(`Passo ${n+1} de 6`));
      const qs=await p.locator(".en-quiz").count();
      if(qs)assert(await p.locator("[data-a=tnext]").isDisabled(),"só libera depois de responder");
      for(let q=0;q<qs;q++){const o=p.locator(".en-quiz").nth(q).locator(".en-opt"),right=+(await o.first().getAttribute("data-r"));await o.nth(n===4&&q===0?(right?0:1):right).click();}
      await tap(p,"tnext");
    }
    d=await D(p);assert.equal(d.steps["1"],6);assert.equal(Object.keys(d.M.pts).filter(k=>d.M.pts[k].err).length,1);
    ok("teoria completa");
    // As séries abertas abaixo pressupõem o vocabulário e as regras disponíveis.
    await p.evaluate(()=>{const d=EnglishStore.data;
      for(const id of EnglishPlan.order)d.cards[id]={lv:3,due:Date.now()+60*864e5,n:3,err:0};
      for(const u of EnglishIndex)d.steps[u.id]=6;
      EnglishStore.save();
    });

    /* 5. escrever: erro com causa, corrigir, reforço em outra frase, resposta sem sentido */
    await tap(p,"serie","[data-s=A]");
    await p.fill("#ans","The man what lives downstairs is a plumber");await tap(p,"check");
    assert.equal(await h(p),"Quase lá!");let t=await foot(p);assert.match(t,/What quer dizer/);assert.match(t,/[Vv]olta daqui a pouco, em outra frase/);
    assert(!t.includes("The man who lives"),"não entrega a resposta antes da segunda tentativa");
    await tap(p,"retry");assert.equal(await p.inputValue("#ans"),"The man what lives downstairs is a plumber");
    await p.fill("#ans","the man that lives downstairs is a plumber");await tap(p,"check");assert.match(await foot(p),/Isso mesmo![\s\S]*A correção foi sua/);
    d=await D(p);const rev=d.ses.items.findIndex(x=>x.k==="rev"&&x.p==="relwhat");assert(rev>0&&rev<=4,"reforço na mesma sessão");
    assert(!["1.A1"].includes(d.ses.items[rev].id),"em outra frase");
    await tap(p,"next");
    await p.fill("#ans","asdf qwer");await tap(p,"check");assert.equal(await h(p),"Vamos ver juntos");
    t=await foot(p);assert.match(t,/Em inglês fica/);assert.doesNotMatch(t,/reconhec|chutar|entendi|consegui/i,"o app não fala dele mesmo");assert.equal((await D(p)).ses.fb.causes.length,0);await tap(p,"next");
    ok("erro com causa, segunda tentativa, reforço e resposta não reconhecida");

    /* 5b. resposta que o corretor não conhece, mas sem erro: as duas frases lado a lado, sem contar falha */
    const list=require("fs").readFileSync(__dirname+"/english-right.txt","utf8").trim().split("\n").map(l=>[l.slice(0,l.indexOf("|")),l.slice(l.indexOf("|")+1)]);let may=null;
    for(let n=0;n<12&&!may;n++){
      may=await p.evaluate(list=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id,s=EnglishPoints.units.flatMap(u=>u.S).concat(EnglishPoints.R,EnglishPractice,EnglishMore.sentences()).find(s=>s.id===id);return list.filter(l=>l[0]===id).map(l=>l[1]).find(r=>EnglishTutor.analyze(r,s).state==="talvez")||null;},list);
      if(!may){await p.fill("#ans",await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id;return EnglishPoints.units.flatMap(u=>u.S).concat(EnglishPoints.R,EnglishPractice,EnglishMore.sentences()).find(s=>s.id===id).model;}));await tap(p,"check");await tap(p,"next");}
    }
    assert(may,"uma frase com resposta nova");d=await D(p);const before={n:d.ses.items.length,err:Object.values(d.M.pts).reduce((a,o)=>a+(o.err||0),0)};
    await p.fill("#ans",may);await tap(p,"check");assert.equal(await h(p),"Pode estar certa!");
    t=await foot(p);assert.match(t,/A sua/);assert.match(t,/O curso esperava:/);assert(t.includes(may),"mostra a frase da pessoa");
    d=await D(p);assert.equal(d.ses.res.at(-1).maybe,1,"fica fora da conta de acertos");assert.deepEqual({n:d.ses.items.length,err:Object.values(d.M.pts).reduce((a,o)=>a+(o.err||0),0)},before,"não volta e não conta erro");await tap(p,"next");
    ok("pode estar certa: compara as duas frases e não conta erro");

    /* 5c. resposta com outro sentido é erro, e o motivo é a palavra */
    await p.waitForFunction(()=>window.EnglishGloss);await p.fill("#ans",await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id,s=EnglishPoints.units.flatMap(u=>u.S).concat(EnglishPoints.R,EnglishPractice,EnglishMore.sentences()).find(s=>s.id===id),l=s.model.split(" ");for(let i=l.length-1;i>0;i--){const m=l.map((w,k)=>k===i?w.replace(/[a-z]+/i,"banana"):w).join(" "),x=EnglishTutor.analyze(m,s);if(x.causes?.[0]?.msg.includes("Banana"))return m;}}));await tap(p,"check");assert.equal(await h(p),"Quase lá!");assert.match(await foot(p),/Banana é “banana”, e a frase não fala disso/);await tap(p,"contest");assert.equal(await h(p),"Anotado!");await tap(p,"next");
    ok("resposta de outro sentido é erro, com o motivo");

    /* 6. montar com palavras */
    await tap(p,"mode","[data-m=montar]");
    const model=await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id;return EnglishPoints.units.flatMap(u=>u.S).concat(EnglishPoints.R,EnglishPractice,EnglishMore.sentences()).find(s=>s.id===id).model;});
    for(const w of model.replace(/[.?,]/g,"").split(" "))await p.locator("[data-a=tile]:not(.used)").filter({hasText:new RegExp("^"+w.replace(/[^\w]/g,"\\$&")+"$","i")}).first().click();
    await tap(p,"check");assert.match(await h(p),CERTA);await tap(p,"next");
    await tap(p,"mode","[data-m=escrever]");
    ok("montar com palavras");

    /* 7. sair no meio, fechar o app e continuar com o rascunho */
    await p.fill("#ans","I agree wi");const place=(await D(p)).ses.i;
    await tap(p,"exit");await p.locator(".en-nav").waitFor();
    await p.reload();await p.locator(".en-hero h2",{hasText:"Continuar de onde parou"}).waitFor();await tap(p,"focus");
    assert.equal((await D(p)).ses.i,place);assert.equal(await p.inputValue("#ans"),"I agree wi");
    ok("sair e continuar");

    /* 8. voltar do Android */
    assert.equal(await back(p),true);await p.locator(".en-nav").waitFor();
    await tap(p,"tab","[data-t=tutor]");await p.app.locator("#courseSwitch").click();assert.equal(await p.app.evaluate(()=>lanceNativeBack()),true);assert.equal(await p.app.locator("dialog[open]").count(),0);
    assert.equal(await p.locator("[data-t=tutor]").getAttribute("aria-current"),"page");
    assert.equal(await back(p),true);assert.equal(await p.locator("[data-t=aprender]").getAttribute("aria-current"),"page");
    assert.equal(await back(p),false,"em Aprender, o voltar sai do app");
    ok("voltar do Android: folha, exercício, aba, sair");

    /* 9. no outro dia, o erro volta e acertar afasta a revisão */
    d=await D(p);d.ses=null;d.M.pts={relwhat:d.M.pts.relwhat};d.M.pts.relwhat.err=1;d.M.back={};await seed(p,d);await days(p,1);await p.reload();
    await p.locator(".en-hero h2",{hasText:"Revisão de hoje"}).waitFor();await tap(p,"focus");
    d=await D(p);assert.deepEqual(d.ses.items.map(x=>x.k),["fix","rev"]);
    assert.equal(await p.inputValue("#ans"),"The man what lives downstairs is a plumber","a frase errada volta para ser corrigida");
    for(let i=0;i<2;i++){const m=await p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id;return EnglishPoints.units.flatMap(u=>u.S).concat(EnglishPoints.R,EnglishPractice,EnglishMore.sentences()).find(s=>s.id===id).model;});await p.fill("#ans",m);await tap(p,"check");assert.match(await h(p),CERTA);await tap(p,"next");}
    await tap(p,"finish");d=await D(p);const o=d.M.pts.relwhat,now=await p.evaluate(()=>Date.now());
    assert(o.step>=0&&o.due>now+.9*864e5&&o.due<now+3.1*864e5,"acertou: volta em outro dia");
    ok("revisão no outro dia");

    /* 10. todas as unidades abrem, com as próprias frases */
    const every=await p.evaluate(()=>EnglishIndex.map(u=>u.id));
    for(const n of [...every.filter(n=>n!=="1"),"1"]){
      await tap(p,"units");await p.locator(`dialog [data-a=unit][data-u="${n}"]`).click();
      await p.waitForFunction(n=>document.querySelector("h1")?.textContent===EnglishIndex.find(u=>u.id===n).title,n);
      await tap(p,"serie","[data-s=B]");await p.waitForFunction(()=>EnglishStore.data.ses?.items?.length);assert.match((await D(p)).ses.items[0].id,new RegExp("^"+n+"\\.B"));
      await tap(p,"exit");d=await D(p);d.ses=null;d.unit=n;await seed(p,d);await p.reload();await p.locator(".en-path").waitFor();
    }
    ok(every.length+" unidades abrem");

    /* 11. backup leva o inglês; backup antigo, sem o inglês, não apaga nada */
    const mine=await D(p);
    await p.app.evaluate(()=>LanceCourse.go("chess"));await p.waitForURL(u=>!/english/.test(u.href));await p.evaluate(()=>historyReady);
    await openSettings(p,"settingsAccount");
    const wait=p.waitForEvent("download",{timeout:30000});await p.locator("#backupExport").click();
    const file=await readFile(await (await wait).path()),pack=JSON.parse(file[0]===31?gunzipSync(file):file);
    assert.deepEqual(pack.values.lcEnglish.M.done,mine.M.done);assert("lcCourse" in pack.values);
    const kept=await p.evaluate(async v=>{
      const old=structuredClone(v);delete old.lcEnglish;delete old.lcCourse;
      const {revision}=await savedHistory();await restoreData(validateBackupValues(old),revision);
      return JSON.parse(top.bigSaved.get("lcEnglish")).M.done;
    },pack.values);
    assert.deepEqual(kept,mine.M.done,"backup antigo preserva o inglês");
    const bad=await p.evaluate(v=>{try{validateBackupValues({...v,lcEnglish:"x"});return false;}catch(e){return true;}},pack.values);
    assert(bad,"inglês estragado é recusado");
    ok("backup novo e antigo");
    await p.context().close();

    /* 12. voz: com voz aparece e fala em inglês; sem voz não há botão morto */
    p=await open({voz:true});await p.goto(EN);await home(p);await p.evaluate(()=>{EnglishStore.data.steps.c1=6;EnglishStore.save();});await tap(p,"focus");
    await p.locator("[data-a=say]").first().click();const falas=await p.evaluate(()=>window.falas);
    assert.equal(falas.length,1);assert(await p.evaluate(t=>EnglishPoints.words.some(w=>w.en===t),falas[0][0]));
    await p.context().close();
    p=await open();await p.goto(EN);await home(p);await p.evaluate(()=>{EnglishStore.data.steps.c1=6;EnglishStore.save();});await tap(p,"focus");assert.equal(await p.locator("[data-a=say]").count(),0);
    await p.context().close();
    ok("com voz e sem voz");

    /* 13. dados estragados não travam o curso */
    for(const v of ["{","[]",'{"v":2,"ses":{"items":[{"k":"new","id":"9.Z9"}],"i":0,"res":[],"hit":{}},"unit":"99"}','{"v":2,"M":{"pts":{"x":1},"done":{}},"cards":{"rent":3}}']){
      p=await open();await p.goto(EN);await p.evaluate(v=>sessionStorage.setItem("seed",v),v);await p.reload();await home(p);
      await tap(p,"tab","[data-t=cartoes]");await tap(p,"tab","[data-t=tutor]");await p.locator(".en-hero").waitFor();await p.context().close();
    }
    ok("progresso estragado volta ao padrão");

    /* 14. sem internet, depois da primeira visita */
    p=await open({ctx:{serviceWorkers:"allow"}});await p.goto(base);await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
    await p.context().setOffline(true);await p.goto(EN);await home(p);
    await tap(p,"units");await p.locator('dialog [data-a=unit][data-u="3"]').click();await p.locator("h1",{hasText:"Antes e agora"}).waitFor();
    await p.goto(base);await p.waitForURL(EN);await p.locator(".en-hero").waitFor();
    await p.context().close();
    ok("sem internet");

    /* 15. aviso do xadrez tocado com o inglês aberto, com o app fechado no inglês, e pelo navegador */
    p=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}).then(async c=>{
      await c.addInitScript(()=>{const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}const q=()=>localStorage.getItem("t_aviso")||"";
        window.LanceNotify={permission:()=>"granted",takeOpen:()=>{const v=q();localStorage.removeItem("t_aviso");return v;},request(){},post(){},dismiss(){},schedule(){},cancel(){}};});
      return inCourse(await c.newPage());});
    p.on("pageerror",e=>errors.push(e.message));
    await openWorkspace(p,base);
    // o aviso de versão nova abre as Configurações, que são do app: o curso continua o mesmo
    const landed=async()=>{await p.app.waitForFunction(()=>typeof tab!=="undefined"&&tab==="config"&&!document.documentElement.dataset.startup,null,{timeout:8000});assert.equal(await p.app.evaluate(()=>localStorage.getItem("lcCourse")),'"english"');};
    await p.evaluate(()=>LanceCourse.go("english"));await p.waitForURL(EN);await home(p);
    await seed(p,{v:2,ses:{title:"t",items:[{k:"new",id:"1.A1"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}});await p.reload();await home(p);
    await tap(p,"focus");await p.fill("#ans","The man wh");
    await p.app.evaluate(()=>{localStorage.setItem("t_aviso","update");lanceNoticeOpen();});await landed();
    assert.equal((await D(p)).ses.draft,"The man wh","o exercício fica guardado");assert.equal(await p.evaluate(()=>localStorage.getItem("t_aviso")),null);
    await p.app.locator("#appNav [data-part=aprender]").click();await p.locator(".en-hero").waitFor();
    await p.evaluate(()=>{localStorage.setItem("lcCourse",'"english"');localStorage.setItem("t_aviso","update");});await p.app.goto(base);await landed();
    await p.app.goto(base+"#notice=config");await p.app.reload();await landed();assert.equal(await p.app.evaluate(()=>location.hash),"");
    // o aviso de uma partida é do xadrez: abre o xadrez
    await p.app.evaluate(()=>openShellDestination("analysis"));assert.equal(await p.app.evaluate(()=>localStorage.getItem("lcCourse")),'"chess"');
    await p.context().close();
    ok("aviso tocado com o inglês aberto abre a tela certa e guarda o exercício");

    /* memória cheia no meio da frase: avisa ali mesmo, a resposta continua valendo e entra quando houver espaço */
    p=await open();await p.goto(EN);await home(p);const one={v:2,ses:{title:"t",items:[{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}};
    await seed(p,one);await p.reload();await home(p);await tap(p,"focus");
    await p.app.evaluate(()=>{window.gravar=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value,key){if(String(key).startsWith("saved:")){this.transaction.abort();throw new DOMException("cheio","QuotaExceededError");}return window.gravar.apply(this,arguments);};});
    await p.fill("#ans","I am a zebra");await p.locator("#enNext").click();await p.locator("[role=alert]",{hasText:"sem espaço"}).waitFor();
    assert.match(await p.locator("main").innerText(),/zebra/,"a resposta dada continua na tela");
    await p.app.evaluate(()=>{IDBObjectStore.prototype.put=window.gravar;});const held=await p.evaluate(()=>{return Object.keys(EnglishStore.data.M.done).length;});assert.equal(held,1);
    await p.locator("#enNext").click();await p.locator("[role=alert]",{hasText:"sem espaço"}).waitFor({state:"detached"});
    assert.equal(Object.keys((await D(p)).M.done).length,held,"o que foi respondido sem espaço ficou guardado");await p.context().close();
    ok("memória cheia no meio da frase avisa e não perde a resposta");

    /* data do aparelho um ano adiantada e depois certa: as revisões voltam para perto de hoje */
    p=await open();await p.goto(EN);await home(p);await days(p,400);await seed(p,one);await p.reload();await home(p);await tap(p,"focus");
    await p.fill("#ans","I am a zebra");await p.locator("#enNext").click();await p.locator(".en-res").waitFor();
    const far=o=>[...Object.values(o.cards||{}),...Object.values(o.M.pts),...Object.values(o.M.back||{})].filter(x=>x.due>Date.now()+62*864e5).length;
    assert(far(await D(p))>0,"a prova precisa de revisão marcada no futuro");await days(p,-400);await p.reload();await home(p);
    const fixed=await D(p);assert.equal(far(fixed),0,"revisão marcada para daqui a um ano");assert(Object.keys(fixed.M.back).length>0);await p.context().close();
    ok("data errada do aparelho não some com as revisões");

    assert.deepEqual(errors,[]);
    console.log("Curso de inglês: aprovado.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
