// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O tutor do inglês na tela: aula curta, caminho mais fácil, limite por dia, unidade encurtada, reforço, dicas, "não sei", fim da sessão e aba do tutor.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const {CERTA,said,choose}=require("./english-ui.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const EN=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/")+"raw/english.html",ok=t=>console.log("ok "+t);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
  await c.addInitScript(()=>{
    const real=Date.now;Date.now=()=>real()+Number(localStorage.getItem("t_shift")||0);
    const s=sessionStorage.getItem("seed");if(s!==null){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}
    window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};
  });
  const p=inCourse(await c.newPage());p.on("pageerror",e=>errors.push(e.message));
  const D=()=>p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")));
  const tap=(a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click(),foot=()=>said(p),main=()=>p.locator(".en-main").innerText();
  const hero=async()=>{await p.locator(".en-hero").waitFor();await p.waitForTimeout(150);return p.locator(".en-hero").innerText();};
  const days=n=>p.evaluate(n=>localStorage.setItem("t_shift",String(Number(localStorage.getItem("t_shift")||0)+n*864e5)),n);
  const model=()=>p.evaluate(()=>{const Z=JSON.parse(top.bigSaved.get("lcEnglish")).ses,id=Z.items[Z.i].id;return EnglishPoints.units.flatMap(EnglishPoints.sentences).concat(EnglishPoints.R).find(s=>s.id===id).model;});
  /* progresso de mentira, feito com o próprio tutor: plan = [[habilidade, quantos dias atrás, erra?]…] na unidade u */
  const seed=async(u,plan,extra="")=>{
    await p.goto(EN);await p.evaluate(async([u,plan,extra])=>{
      localStorage.removeItem("t_shift");
      const at=EnglishIndex.findIndex(x=>x.id===u),T=EnglishTutor;
      for(const x of EnglishIndex.slice(0,at+1))if(!EnglishPoints.units.some(y=>y.id===x.id))await new Promise((r,j)=>{const s=document.createElement("script");s.src="english-lesson-"+x.id+".js";s.onload=r;s.onerror=j;document.head.append(s);});
      const S=EnglishPoints.units.filter(x=>EnglishIndex.findIndex(y=>y.id===x.id)<=at).flatMap(x=>x.S);T.setup(EnglishPoints.words,[...S,...EnglishPoints.R]);
      const d=EnglishStore.blank();d.began=true;d.unit=u;d.steps={[u]:6};d.mode="escrever";d.modes={[u]:"escrever"};const now=Date.now(),used={};
      for(const x of EnglishIndex.slice(0,at+1))d.steps[x.id]=6;
      const wrong={"prep.day":s=>s.model.replace(/ on (\w+day)/," in $1"),"s3.s":s=>s.model.replace(/^(\w+ )(\w+)s\b/,"$1$2")};
      for(const [q,ago,bad] of plan){const l=S.filter(s=>T.tests(s)[q]&&(!wrong[q]||wrong[q](s)!==s.model)),s=l[(used[q]=(used[q]||0)+1)%l.length],r=bad?wrong[q](s):s.model;T.record(d.M,s,T.analyze(r,s),r,now-ago*864e5-6e5);}
      new Function("d","T","S","now",extra)(d,T,S,now);
      sessionStorage.setItem("seed",JSON.stringify(d));
    },[u,plan,extra]);
    await p.reload();await p.locator(".en-hero").waitFor();
  };
  const right=async()=>{const m=await model();if(!await p.locator("#ans").count())await tap("mode","[data-m=escrever]");await p.fill("#ans",m);await tap("check");};
  try{
    /* 1. dois dias de erro: aula curta, com o motivo; cinco passos, nesta ordem; e usa o que o aluno escreveu */
    await seed("c5",[["prep.day",2,1],["prep.day",1,1]]);
    let h=await hero();assert.match(h,/Aula curta/i);assert.match(h,/On com o dia da semana/);assert.match(h,/Você escreveu “in \w+day” no lugar de “on \w+day”, e isso apareceu em 2 dias/);
    await tap("focus");let d=await D();assert.deepEqual(d.ses.items.map(x=>x.k+(x.m?":"+x.m:"")),["mini","cmp","gap","rev:montar","rev:escrever"]);
    assert.match(await main(),/Você escreveu[\s\S]*in \w+day → on \w+day/);const x0=(await D()).ses.items[0].x;assert([0,1,2].includes(x0));
    await p.reload();await hero();await tap("focus");assert.equal((await D()).ses.items[0].x,x0,"fechar e abrir não troca a explicação");
    await tap("next");assert.equal(await p.locator("[data-a=chosen]").count(),2);await choose(p,"[data-a=chosen][data-i=x]");assert.match(await foot(),/Quase lá!/);await tap("next");
    assert.match(await main(),/Complete a frase/);await p.fill("#ans","on");await tap("check");assert.match(await foot(),CERTA);await tap("next");
    assert(await p.locator("[data-a=tile]").count()>2,"montar");for(const w of (await model()).replace(/[.?,!]/g,"").split(" "))await p.locator("[data-a=tile]:not(.used)").filter({hasText:new RegExp("^"+w+"$","i")}).first().click();await tap("check");assert.match(await foot(),CERTA);await tap("next");
    assert(await p.locator("#ans").count(),"escrever");await right();assert.match(await foot(),CERTA);await tap("next");
    assert.equal((await D()).ses.items[(await D()).ses.i].k,"cmp","a comparação errada volta no fim");await choose(p,"[data-a=chosen]:not([data-i=x])");await tap("next");
    /* fim da sessão: um progresso; o que fica para cuidar só aparece se houve erro */
    h=await main();assert.match(h,/Um progresso/i);assert(!/Um ponto para cuidar/i.test(h));await tap("finish");
    d=await D();assert.equal(d.M.pts["prep.day"].les.n,1);assert(!/Aula curta/i.test(await hero()),"uma aula por dia para o mesmo ponto");
    ok("aula curta: explicar, comparar, completar, montar, escrever");
    // a explicação fala do erro que o aluno cometeu, mesmo quando a regra é mais larga
    for(const [u,id,bad,sk,re] of [["c5","c5.E16","Ours cat wakes up early","poss.his",/Antes de um nome, use our/],["c7","c7.A12","The store is next the hotel","prep.near",/Faltou to/],["c3","c3.A12","It is seven and half","w:half",/thirty depois da hora/]]){
      await seed(u,[],`const s=S.find(x=>x.id==="${id}");for(const n of [3,2]){const r=T.analyze("${bad}",s);T.record(d.M,s,r,"${bad}",now-n*864e5);}d.ses={title:"Aula curta",i:0,hit:{},add:0,res:[],st:"ask",try:0,items:[{k:"mini",p:"${sk}",les:1}]};`);
      if(!await p.locator(".en-lead").count())await tap("focus");await p.waitForTimeout(150);
      const m=await main();assert.match(m,re,bad+" → "+m.slice(0,300)+JSON.stringify((await D()).ses?.items));
    }
    ok("a explicação trata do erro cometido");
    /* 2. voltou a errar depois da aula: outro caminho, da habilidade de base, com outra explicação */
    await seed("c5",[["prep.day",3,1],["prep.day",2,1],["prep.day",.4,1]],'const o=d.M.pts["prep.day"];o.les={n:1,ts:now-1.5*864e5};o.xp=[1,0,0];');
    h=await hero();assert.match(h,/Depois da aula, você escreveu “.+” no lugar de “.+”\. Agora por um caminho mais fácil, que começa em/);await tap("focus");d=await D();
    assert.equal(d.ses.items[0].k,"mini");assert.notEqual(d.ses.items[0].p,"prep.day","começa pela base");assert(!d.ses.items.some(x=>x.m==="escrever"),"sem escrita nesta volta");
    const at=d.ses.items.findIndex(x=>x.k==="mini"&&x.p==="prep.day");while((await D()).ses.i<at){if(await p.locator("[data-a=tile]").count())await tap("mode","[data-m=escrever]");if(await p.locator("[data-a=chosen]").count()&&(await D()).ses.st!=="fb"){await choose(p,"[data-a=chosen]:not([data-i=x])");}else if(await p.locator("#ans").count())await right();await tap("next");}
    assert.notEqual((await D()).ses.items[at].x,0,"não repete a explicação já usada");
    ok("falhou de novo: caminho mais fácil e outra explicação");
    /* 3. uma semana fora: a revisão do dia tem limite, e a novidade continua ao alcance */
    await seed("c5",[],'for(const q in EnglishSkills.K){const l=S.filter(s=>T.tests(s)[q]);if(!l.length)continue;const s=l[0];T.lapse(d.M,q,{id:s.id,resp:"x",right:s.model,msg:""},now-9*864e5);}for(const s of S.slice(0,30))T.owe(d.M,s.id,now-9*864e5);for(const w of EnglishIndex.flatMap(u=>u.words).slice(0,125))d.cards[w]={lv:2,due:now-6*864e5,n:3,err:1};');
    h=await hero();assert.match(h,/Revisão de hoje/);assert.match(h,/em 12 exercícios/);await tap("focus");d=await D();assert.equal(d.ses.items.length,12);assert.equal(d.ses.items.filter(x=>x.why==="back").length>0,true,"mistura frases que não soube");
    assert(await p.evaluate(()=>{const a=JSON.parse(top.bigSaved.get("lcEnglish"));a.ses=null;const t=EnglishTutor.today(a.M,Date.now());t.rv=12;sessionStorage.seed=JSON.stringify(a);return true;}));await p.reload();
    h=await hero();assert.match(h,/Revisão de hoje/);assert.match(h,/palavras que deram mais trabalho/);assert.equal(await p.evaluate(()=>EnglishPlan.daily(EnglishStore.data,Date.now()).room),48);
    await p.evaluate(()=>{const a=JSON.parse(top.bigSaved.get("lcEnglish"));EnglishTutor.today(a.M,Date.now()).rc=48;sessionStorage.seed=JSON.stringify(a);});await p.reload();h=await hero();assert.match(h,/Revisão de hoje concluída/);
    assert.equal(await p.locator(".en-today > progress").getAttribute("value"),"100");
    // Com o mesmo limite, ao acertar os 48 cartões o atraso cai abaixo de duas cotas.
    await p.evaluate(()=>{const a=JSON.parse(top.bigSaved.get("lcEnglish"));for(const x of Object.values(a.cards).slice(0,48))x.due=Date.now()+864e5;sessionStorage.seed=JSON.stringify(a);});
    await p.reload();assert.match(await hero(),/Palavras de hoje/);
    // Ao retomar uma sessão com espaço no limite, ainda há revisão de palavras nos dois cenários.
    for(const [nv,want] of [[0,/Revisão de hoje/],[10,/Revisão de hoje/]]){await p.evaluate(nv=>{const a=JSON.parse(top.bigSaved.get("lcEnglish")),t=EnglishTutor.today(a.M,Date.now());t.rc=0;t.n=12;t.nv=nv;sessionStorage.seed=JSON.stringify(a);},nv);await p.reload();assert.match(await hero(),want);}
    ok("volta depois de uma semana: 12 exercícios e 48 cartões dentro do limite de 60, e depois novidade");
    // quem esquece muito: o mesmo cartão volta duas vezes na sessão, e não sem fim; "Mais palavras" traz palavra nova mesmo com cartões vencidos
    await seed("c5",[],'const l=EnglishIndex.find(u=>u.id==="c4").words;for(const w of l.slice(0,3))d.cards[w]={lv:2,due:now-864e5,n:3,err:1};for(const w of EnglishIndex.find(u=>u.id==="c5").words)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};');
    h=await hero();assert.match(h,/Revisão de hoje/);await tap("focus");let shown=0;
    while((await D()).ses.st!=="end"&&shown<40){if(await p.locator("[data-a=next]").count())await tap("next");else{shown++;if(await p.locator("[data-a=opt]").count()){const id=(await D()).ses.items[(await D()).ses.i].id;await choose(p,`[data-a=opt]:not([data-w="${id}"])`);}else{await p.fill("#ans","zzz");await tap("checkcard");}}await p.waitForTimeout(30);}
    assert.equal(shown,9,"três cartões, três vezes cada");
    await seed("c5",[],'for(const w of EnglishIndex.find(u=>u.id==="c4").words)d.cards[w]={lv:2,due:now-864e5,n:3,err:1};const t=EnglishTutor.today(d.M,now);t.n=60;t.rc=60;');
    h=await hero();assert.match(h,/Palavras de hoje/);await tap("focus");await p.waitForFunction(()=>EnglishStore.data.ses?.items?.length);const mix=await p.evaluate(()=>{const a=JSON.parse(top.bigSaved.get("lcEnglish"));return a.ses.items.map(x=>(a.cards[x.id]?.lv||0));});assert.deepEqual(mix.slice(0,5),[0,0,0,0,0],"palavras novas, com o limite do dia já cumprido");assert.equal(mix.length,10);
    ok("quem esquece muito não fica preso nos cartões");
    /* 4. quem acerta tudo pode encurtar a unidade; um erro volta ao caminho completo; recusar também vale */
    const good='for(const w of EnglishPlan.order)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};S.filter(s=>s.unit==="c5").slice(0,20).forEach((s,i)=>T.record(d.M,s,T.analyze(s.model,s),s.model,now-36e5+i*1e3));for(const w of EnglishIndex.find(u=>u.id==="c5").words)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};';
    await seed("c5",[],good);h=await hero();assert.match(h,/Encurtar esta unidade/);assert.equal(await p.locator("[data-a=full]").count(),1);await tap("full");h=await hero();assert.match(h,/Escrever frases/);
    await seed("c5",[],good);await tap("focus");d=await D();assert(d.short.c5.on&&d.short.c5.ids.length>=12&&d.short.c5.ids.length<=20);
    const cover=await p.evaluate(()=>{const ids=JSON.parse(top.bigSaved.get("lcEnglish")).short.c5.ids,S=EnglishPoints.units.find(u=>u.id==="c5").S,n={};for(const s of S.filter(s=>ids.includes(s.id)))for(const q in EnglishTutor.tests(s))n[q]=(n[q]||0)+1;return n;});assert(cover["s3.s"]>=3&&cover["s3.no"]>=3,"as frases provam a regra da unidade: "+JSON.stringify(cover));
    assert.match(await main(),/./);while((await D()).ses.items[(await D()).ses.i].k!=="new"){await right();await tap("next");}
    await p.fill("#ans",(await model()).split(" ").slice(1).join(" "));await tap("check");d=await D();
    if(d.ses.fb.state==="errada"){assert(d.short.c5.off);assert.match(await foot(),/volta ao caminho completo/);}
    ok("encurtar a unidade: aceitar, recusar e voltar ao caminho completo com erro");
    /* 5. fim da unidade com ponto fraco: reforço sugerido, sem trancar */
    await seed("c5",[],'for(const w of EnglishPlan.order)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};for(const s of S.filter(s=>s.unit==="c5"))d.M.done[s.id]={ok:true,ts:now-3*864e5,times:1};for(const w of EnglishIndex.find(u=>u.id==="c5").words)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};d.steps={c5:6};for(const u of EnglishPoints.units)for(const h of [...u.H,...u.T.ask])d.M.done[h.id]={ok:true,ts:now-3*864e5,times:1};const l=S.filter(s=>T.tests(s)["s3.s"]);for(let i=0;i<3;i++){const s=l[i],r=s.model.replace(/^(\\w+ )(\\w+)s\\b/,"$1$2");T.record(d.M,s,T.analyze(r,s),r,now-36e5+i*1e3);}for(const u of EnglishPoints.units)for(const s of EnglishPoints.sentences(u))d.M.done[s.id]=d.M.done[s.id]||{ok:true,ts:now-3*864e5,times:1};EnglishTutor.today(d.M,now).rv=12;');
    h=await hero();
    assert.match(h,/Antes de seguir/i);assert.match(h,/Um reforço curto agora/);assert.equal(await p.locator("[data-a=skipref]").count(),1);await tap("skipref");h=await hero();assert(!/Antes de seguir/i.test(h),"seguir sem reforço continua possível");
    // quem só tocou em "Não sei" não tem frase errada para mostrar: o motivo sai inteiro
    await seed("c5",[],'for(const w of EnglishPlan.order)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};for(const s of S.filter(s=>s.unit==="c5"))d.M.done[s.id]={ok:true,ts:now-3*864e5,times:1};for(const w of EnglishIndex.find(u=>u.id==="c5").words)d.cards[w]={lv:3,due:now+9*864e5,n:4,err:0};d.steps={c5:6};for(const u of EnglishPoints.units)for(const h of [...u.H,...u.T.ask])d.M.done[h.id]={ok:true,ts:now-3*864e5,times:1};const l=S.filter(s=>T.tests(s)["s3.s"]);for(let i=0;i<3;i++)T.dunno(d.M,l[i],now-36e5+i*1e3,"s3.s");d.M.back={};for(const u of EnglishPoints.units)for(const s of EnglishPoints.sentences(u))d.M.done[s.id]=d.M.done[s.id]||{ok:true,ts:now-3*864e5,times:1};EnglishTutor.today(d.M,now).rv=12;');
    h=await hero();assert.match(h,/Antes de seguir/i);assert.match(h,/mas esta regra ainda não saiu sem ajuda\./);
    ok("reforço no fim da unidade, sem trancar");
    /* 6. dicas em três degraus; com a regra na mão, o acerto não conta como prova */
    await seed("c5",[],'d.ses={title:"x",items:[{k:"new",id:"c5.C3"},{k:"new",id:"c5.C4"}],i:0,hit:{},add:0,res:[],st:"ask",try:0};');await tap("focus");
    await tap("hint");assert.equal(await p.locator(".en-hints p").count(),1);await tap("hint");assert.equal(await p.locator(".en-hints p").count(),2);await tap("hint");assert.equal(await p.locator(".en-hints p").count(),3);assert.match(await p.locator(".en-hints").innerText(),/Começa assim/);assert.equal(await p.locator("[data-a=hint]").count(),0);
    await right();assert.match(await foot(),CERTA);d=await D();assert.equal(Object.values(d.M.pts).reduce((a,o)=>a+o.opp,0),0);
    /* 7. "não sei": mostra a frase e a regra, não conta como erro, e a frase volta amanhã */
    await tap("next");await tap("dunno");h=await foot();assert.match(h,/Vamos ver juntos/);assert.match(h,/volta no fim, e de novo amanhã/);d=await D();const dk=Object.entries(d.M.pts).filter(([,o])=>o.dk);assert.equal(dk.length,1);assert.equal(dk[0][1].err,0);assert(h.includes(await p.evaluate(q=>EnglishSkills.K[q].n,dk[0][0])),"diz qual regra é");
    d.ses=null;for(const w of await p.evaluate(()=>EnglishIndex.find(u=>u.id==="c5").words))d.cards[w]={lv:3,due:Date.now()+9*864e5,n:4,err:0};await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));await days(1.1);await p.reload();h=await hero();assert.match(h,/Revisão de hoje/);assert.match(h,/1 frase que você não sabia/);await tap("focus");d=await D();assert(d.ses.items.some(x=>x.id==="c5.C4"));
    ok("dicas em degraus e “não sei” que ensina");
    /* 8. aba do tutor: um próximo passo no topo; melhora só com tentativas suficientes; semana sem cobrança */
    await seed("c5",[...Array(8)].map((_,i)=>["prep.day",4-i/10,i%2]).concat([...Array(9)].map((_,i)=>["prep.day",2-i/10,0]),[["s3.s",2,1],["s3.s",1,1]]));
    await tap("tab","[data-t=tutor]");h=await main();assert.equal(await p.locator(".en-hero").count(),1);assert(h.indexOf("O que melhorou")>0&&h.indexOf("O que melhorou")<h.indexOf("Em treino"),h);assert.match(h,/Antes, \d erros em \d+\. Nas últimas \d+, nenhum\./);assert.match(h,/2 erros nas últimas \d+ vezes, em 2 dias/);assert.match(h,/Sua semana/);assert(!/sequência|perdeu|falt(ou|aram) dias|streak/i.test(h),"sem cobrança");
    const top=await p.locator(".en-hero").boundingBox();assert(top.y<200,"o próximo passo vem primeiro");
    await seed("c5",[["prep.day",3,1],["prep.day",3,1],["prep.day",3,1],["prep.day",2,0]]);await tap("tab","[data-t=tutor]");assert(!/O que melhorou/.test(await main()),"um acerto ainda não é melhora");
    ok("aba do tutor");
    /* 9. "pode estar certa" repetido: oferta que não chama de erro */
    await seed("c5",[],'T.point(d.M,"prep.day").mb=[now-3e5,now-2e5,now-1e5];');await tap("tab","[data-t=tutor]");h=await main();assert.match(h,/Se quiser[\s\S]*Não é erro/i);await tap("lesson",'[data-p="prep.day"]');await p.locator(".en-lead").waitFor();assert.equal((await D()).ses.items[0].k,"mini");
    ok("oferta de treino sem chamar de erro");
    assert.deepEqual(errors,[]);console.log("Tutor na tela: aprovado.");
  }catch(e){console.log(e);console.log((await p.locator("body").innerText().catch(()=>"")).slice(0,900),errors);process.exitCode=1;}
  await browser.close();
})();
