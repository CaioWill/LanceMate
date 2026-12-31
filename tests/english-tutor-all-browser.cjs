// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Prova do tutor nas 5.000 palavras e nas frases: no app aberto, segue só o botão que o tutor oferece, unidade por unidade.
// Cada palavra tem de ser oferecida, explicar o erro, voltar na revisão dentro de uma frase, voltar como cartão e contar nas conhecidas.
// LANCE_UNITS="0-14" roda só essas posições do curso; sem ele, quatro páginas dividem as 58.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";

/* roda dentro do curso: uma unidade inteira, do primeiro cartão até o tutor abrir a próxima e nada mais esperar */
async function walk(n){
  const X=EnglishStore,D=X.data,DAY=864e5,IDX=EnglishIndex,u=IDX[n],next=IDX[n+1],real=window.__real||(window.__real=Date.now.bind(Date));
  let off=window.__off||0;Date.now=()=>real()+(window.__off||0);
  const $=q=>document.querySelector(q),wait=async f=>{for(let i=0;i<400;i++){if(f())return;await new Promise(r=>setTimeout(r,5));}throw new Error("parou em "+u.id+": "+$(".en-page")?.innerText.slice(0,200));};
  const out={unit:u.id,offered:{},cardWrong:{},taught:{},reviewed:{},later:{},said:{},cardBack:{},owed:{},sets:[],heroes:[],days:0,clicks:0},text=()=>$(".en-page").innerText.toLowerCase();
  const word=id=>EnglishPoints.words.find(w=>w.id===id)||EnglishMore.words().find(w=>w.id===id),plain=s=>s.toLowerCase().replace(/\s+/g," ");
  const press=async el=>{out.clicks++;const was=$(".en-main");el.click();await wait(()=>$(".en-main")!==was&&!document.querySelector("[aria-busy=true]"));};
  const type=v=>{const m=$("#ans");m.value=v;m.dispatchEvent(new Event("input",{bubbles:true}));};
  const S=EnglishPoints.units.find(x=>x.id===u.id),phrases=id=>/^m\d+\./.test(id)?EnglishMore.sentences().find(s=>s.id===id):EnglishPoints.units.flatMap(EnglishPoints.sentences).concat(EnglishPoints.R,EnglishPractice).find(s=>s.id===id);
  
  for(let i=0;i<6000;i++){
    const Z=D.ses,hero=$(".en-hero [data-a=focus]"),main=$("#enNext");
    if(hero){
      const h=$(".en-hero h2").textContent;if(out.heroes.at(-1)!==h)out.heroes.push(h);
      const open=next&&h.includes(next.title);
      const alt=$(".en-hero [data-a=full]");if(alt){await press(alt);continue;}
      const setDone=!next&&out.sets.length&&!$(".en-step[data-a=maisunidade]:not(.en-done)")&&!/Revisão de hoje|Cartões de hoje/.test(h);
      const rest=h==="Continue no seu ritmo"||h==="Revisão de hoje concluída"||!next&&/· (Livro|Série)/i.test($(".en-hero").innerText),after=h==="Entender a regra"&&Object.keys(out.offered).length>0;
      if(open||setDone||after||rest){
        const left=Object.keys(out.offered).filter(id=>!out.later[id]||!out.cardBack[id]);
        // As palavras da unidade e dos conjuntos dela vêm dez por dia; a unidade acaba quando a próxima pede a regra.
        if(after){if(!left.length)break;}
        else if(!left.length&&(open||setDone))break;
        if(after){out.days++;window.__off=(window.__off||0)+DAY;const tab=window.parent.document.querySelector("#appNav [data-part=aprender]");if(out.days>=(window.__days||60)){out.left=left;break;}const was=$(".en-main");tab.click();await wait(()=>$(".en-main")!==was);continue;}
        if(out.days>=(window.__days||60)){out.left=left.map(id=>id+(out.later[id]?"":" sem frase")+(out.cardBack[id]?"":" sem cartão")+" "+JSON.stringify({p:D.M.pts["w:"+id]&&{...D.M.pts["w:"+id],ev:D.M.pts["w:"+id].ev.length,tr:0,due:Math.round((D.M.pts["w:"+id].due-Date.now())/DAY)},c:{...X.card(id),due:Math.round((X.card(id).due-Date.now())/DAY)}}));break;}
        out.days++;window.__off=(window.__off||0)+DAY;const tab=window.parent.document.querySelector("#appNav [data-part=aprender]");const was=$(".en-main");tab.click();await wait(()=>$(".en-main")!==was);continue;
      }
      await press(hero);continue;
    }
    if(Z&&Z.st==="end"){await press(main);continue;}
    if(Z&&$(".en-bar")){
      const it=Z.items[Z.i],id=it.id;
      if(Z.st==="fb"){await press(main);continue;}
      if(it.k==="card"){
        const w=word(id),lv=X.card(id).lv;
        if(lv===0){out.offered[id]=1;if(!text().includes(plain(w.pt)))throw new Error("cartão novo sem o português: "+id);await press(main);continue;}
        if(out.days&&!out.cardBack[id])out.cardBack[id]=1;
        if($("[data-a=opt]")){$(`[data-a=opt][data-w="${id}"]`).click();await wait(()=>!$("#enNext")?.disabled&&$("[data-a=opt][aria-pressed=true]"));await press($("#enNext"));continue;}
        const wrong=!out.cardWrong[id];
        if(wrong){
          out.cardWrong[id]=1;type("zzzz");await press(main);
          const T=text();out.taught[id]=+(T.includes(w.en.toLowerCase())&&T.includes(plain(w.pt))&&Boolean($(".en-ex")));
          if(!D.M.pts["w:"+id]?.err)throw new Error("o erro não entrou no tutor: "+id);
        }else{const v=$("h1.en-pt .en-gap")?EnglishTutorGap(id):w.en;type(v);await press(main);if(Z.fb&&!Z.fb.ok)out.bad=(out.bad||[]).concat(id+"="+v);}
        continue;
      }
      if($("#ans")){
        const s=phrases(id);if(!s)throw new Error("frase que não abriu: "+id);
        if(it.p?.startsWith("w:")&&s.w.includes(it.p.slice(2)))out.reviewed[it.p.slice(2)]=1;
        s.w=[...new Set([...s.w,...EnglishPlan.words(id)])];              // a frase do curso também treina as palavras dos conjuntos
        for(const w of s.w)if(out.cardWrong[w])out.later[w]=1;            // depois do erro, a palavra voltou em uma frase, pedida por ela ou da lição
        for(const w of s.w)if(out.days&&out.offered[w])out.cardBack[w]=1;  // em outro dia, a revisão da palavra pode ser a frase no lugar do cartão
        out.said[id]=1;type(s.model);await press(main);
        if(Z.fb&&!/certa|detalhe/.test(Z.fb.state))out.bad=(out.bad||[]).concat(id+": "+s.model+" → "+Z.fb.state);
        continue;
      }
      if($("[data-sel]")){const it2=it.id;const good=[...document.querySelectorAll("[data-sel]")].find(b=>b.dataset.i===it2)||$("[data-sel]");good.click();await wait(()=>!$("#enNext").disabled);await press($("#enNext"));continue;}
      await press(main);continue;
    }
    if(main?.dataset.a==="nexttoday"){await press(main);continue;}   // as frases de hoje, para ler em voz alta
    if($(".en-names")){                                   // a tela de um conjunto: as palavras novas, depois as frases dele, e volta ao Percurso
      const a=main.dataset.a,set=$(".en-names [data-w]").dataset.w.split(":")[0];if(!out.sets.includes(set))out.sets.push(set);
      if(a==="maisfrases"&&EnglishMore.sentences().filter(s=>s.unit===set).every(s=>D.M.done[s.id])){await press($("[data-a=exit]"));continue;}
      if(a==="maisrever"){await press($("[data-a=maisfrases]")&&!EnglishMore.sentences().filter(s=>s.unit===set).every(s=>D.M.done[s.id])?$("[data-a=maisfrases]"):$("[data-a=exit]"));continue;}
      await press(main);continue;
    }
    throw new Error("tela que a prova não conhece: "+$(".en-page").innerText.slice(0,200));
  }
  out.lv=Object.fromEntries(Object.keys(out.offered).map(id=>[id,X.card(id).lv]));
  out.S=S.S.map(s=>s.id);out.words=u.words;out.want=EnglishMoreSets.map((s,i)=>["m"+(i+1),s[3]]).filter(([,x])=>x===u.id).map(([id])=>id);
  out.setWords=EnglishMore.words().filter(w=>out.want.includes(w.unit)).map(w=>w.id);out.setS=EnglishMore.sentences().filter(s=>out.want.includes(s.unit)).map(s=>s.id);
  return out;
}

/* o ponto de partida: tudo antes desta unidade está feito e longe de vencer; nela, só a regra, a leitura e o ouvir */
async function start(p,n){
  await p.evaluate(async n=>{
    const X=EnglishStore,D=X.data,u=EnglishIndex[n],t=Date.now(),new0=X.blank();
    for(const k of Object.keys(D))delete D[k];Object.assign(D,X.clean(new0));
    D.began=true;D.unit=u.id;D.mode="escrever";D.cardMode="digitar";for(const x of EnglishIndex)D.modes[x.id]="escrever";
    for(const x of EnglishIndex.slice(0,n))D.steps[x.id]=6;
    // O plano apresenta as palavras numa ordem só, com os conjuntos junto da unidade: o que vem antes desta já foi estudado.
    for(const w of EnglishPlan.order.slice(0,EnglishPlan.order.indexOf(u.words[0])))D.cards[w]={lv:5,due:t+900*864e5,n:9,err:0,run:5,last:t};
    D.steps[u.id]=6;D.ref["+"+u.id]=1;D.ref[u.id]=1;X.save();
  },n);
  await p.reload();await p.locator(".en-main").waitFor();
  // A moldura aparece antes de a aula da unidade terminar de carregar.
  await p.waitForFunction(n=>window.EnglishPoints?.units?.some(x=>x.id===EnglishIndex[n].id),n,{timeout:15000});
  await p.evaluate(n=>{                                   // leitura e escuta desta unidade, já prontas: têm os testes delas
    const D=EnglishStore.data,u=EnglishPoints.units.find(x=>x.id===EnglishIndex[n].id),t=Date.now();
    for(const id of [...u.H,...(u.L||[]),...u.T.ask,u.T.Q,u.T.F].filter(Boolean).map(x=>x.id))D.M.done[id]={ok:true,ts:t,times:1};
    EnglishStore.save();
  },n);
  await p.reload();await p.locator(".en-hero").waitFor();
  await p.evaluate(()=>{window.EnglishTutorGap=id=>{            // o que falta na lacuna que está na tela: a frase do curso com o mesmo começo e o mesmo fim
    const h=document.querySelector("h1.en-pt").cloneNode(true),g=h.querySelector(".en-gap");g.textContent="\u0001";const [a,b]=h.textContent.split("\u0001");
    const s=[...EnglishPoints.units.flatMap(EnglishPoints.sentences),...EnglishMore.sentences()].find(s=>s.w.includes(id)&&s.model.startsWith(a)&&s.model.endsWith(b)&&s.model.length>a.length+b.length);
    return s.model.slice(a.length,s.model.length-b.length).toLowerCase();};});
}

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try{
    const total=58,[a,b]=(process.env.LANCE_UNITS||`0-${total-1}`).split("-").map(Number),queue=[...Array(b-a+1)].map((_,i)=>a+i),all=[],failed=[];
    const worker=async()=>{
      const context=await browser.newContext({viewport:{width:384,height:832},serviceWorkers:"block"}),raw=await context.newPage(),errors=[];raw.on("pageerror",e=>errors.push(e.message));
      await raw.addInitScript(()=>{if(!localStorage.lcCourse){localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({appearance:"light",language:"pt-BR",motion:"reduced"}));}});
      const p=inCourse(raw);await p.goto(base+"raw/english.html");
      for(let n;(n=queue.shift())!==undefined;){
        try{await start(p,n);if(process.env.LANCE_DAYS)await p.evaluate(d=>{window.__days=d;},+process.env.LANCE_DAYS);const r=await p.evaluate(walk,n);all.push(r);if(process.env.LANCE_VER)console.log(r.unit,"dias",r.days,"toques",r.clicks,"conjuntos",r.sets.join(),"ruins",(r.bad||[]).slice(0,4).join(" | "),"faltou",(r.left||[]).length,(r.left||[]).slice(0,8).join("\n   "));}
        catch(e){failed.push(`${n}: ${String(e.message).slice(0,700)}`);}
      }
      assert.deepEqual(errors,[]);await context.close();
    };
    await Promise.all([...Array(Math.min(+(process.env.LANCE_PAGES||4),queue.length))].map(worker));
    const sum={palavras:0,oferecidas:0,erradas:0,explicadas:0,naFrase:0,pedidaPorEla:0,cartaoVoltou:0,conhecidas:0,frases:0,frasesOferecidas:0},miss={};
    const lost=(k,ids)=>{if(ids.length)(miss[k]=miss[k]||[]).push(...ids);};
    for(const r of all){
      const W=[...r.words,...r.setWords],F=[...r.S,...r.setS];sum.palavras+=W.length;sum.frases+=F.length;
      for(const [k,o] of [["oferecidas",r.offered],["erradas",r.cardWrong],["explicadas",r.taught],["naFrase",r.later],["cartaoVoltou",r.cardBack]]){sum[k]+=W.filter(id=>o[id]).length;lost(k,W.filter(id=>!o[id]));}
      sum.pedidaPorEla+=W.filter(id=>r.reviewed[id]).length;
      sum.conhecidas+=W.filter(id=>r.lv[id]>1).length;lost("conhecidas",W.filter(id=>!(r.lv[id]>1)));
      sum.frasesOferecidas+=F.filter(id=>r.said[id]).length;   // o plano do dia escolhe frases pelas palavras: nem toda frase da unidade é pedida
      if(r.bad)lost("certa que não passou",r.bad);
    }
    console.log(JSON.stringify(sum),"dias",Math.max(...all.map(r=>r.days)),"toques",all.reduce((n,r)=>n+r.clicks,0));
    for(const [k,l] of Object.entries(miss))console.log("FALTOU",k,l.length,l.slice(0,+(process.env.LANCE_MAX||12)).join(" | "));
    for(const f of failed)console.log("FALHOU",f);
    assert.deepEqual(failed,[]);assert.deepEqual(Object.keys(miss),[]);
    if(!process.env.LANCE_UNITS)assert.equal(sum.palavras,5000);
    console.log("Tutor nas 5.000 palavras: aprovado.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
