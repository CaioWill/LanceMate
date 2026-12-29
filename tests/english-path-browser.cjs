// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O tutor do inglês alcança o curso inteiro: segue as unidades em ordem e, fora delas, chega a todo livro, série, conjunto de
// palavras e obra. O catálogo vem dos próprios arquivos do curso: material novo que o tutor não alcance reprova aqui.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:8876/";
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LANCE_CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--mute-audio"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",hasTouch:true}),raw=await context.newPage(),errors=[];
    raw.on("pageerror",e=>errors.push(e.message));
    await raw.addInitScript(()=>{const seed=sessionStorage.getItem("seed");if(seed){indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",seed);sessionStorage.removeItem("seed");}window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};if(!localStorage.lcCourse){localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({appearance:"light",language:"pt-BR"}));}});
    const p=inCourse(raw);await p.goto(base+"raw/english.html");await p.locator("[data-a=start]").first().waitFor();p.setDefaultTimeout(8000);
    const word=()=>p.locator(".en-hero h2").innerText();
    // uma pessoa que terminou a unidade u: palavras vistas e em dia, regra lida, frases, ouvir e ler feitos
    const put=async(units,change="")=>{
      await p.evaluate(async([units,change])=>{
        const EMPTY=EnglishStore.blank(),D=JSON.parse(top.bigSaved.get("lcEnglish")||"null")||EMPTY,now=Date.now(),all=EnglishIndex.map(u=>u.id),l=units==="all"?all:units;
        D.began=true;D.ses=null;D.unit=l.at(-1);
        const done=id=>{D.M.done[id]={ok:true,ts:now-864e5,times:1};};
        for(const id of l){
          D.steps[id]=6;for(const w of EnglishIndex.find(u=>u.id===id).words)D.cards[w]={lv:4,due:now+30*864e5,n:4,err:0,run:4};
          for(const k of "ABCDE")for(let i=1;i<=20;i++)done(`${id}.${k}${i}`);
          for(let i=1;i<=10;i++){done(`${id}.L${i}`);done(`${id}.H${i}`);}for(let i=1;i<=9;i++)for(const k of ["T","Q","F"]){done(`${id}.${k}${i}`);done(`${id}.${k}`);}
        }
        new Function("D",change)(D);sessionStorage.setItem("seed",JSON.stringify(D));
      },[units,change]);
      await p.reload();await p.locator(".en-hero h2").waitFor();
    };
    const ids=await p.evaluate(()=>EnglishIndex.map(u=>u.id));

    // 1. Terminou uma unidade sem história liberada: a próxima, em ordem, com um convite embaixo.
    await put([ids[0]]);
    // o conjunto de palavras ligado à unidade vem antes da próxima; dá para seguir sem ele
    assert.equal(await word(),"Natureza e cores");await p.locator("[data-a=skipset]").click();
    assert.match(await word(),/^Unidade 2: /);assert.equal(await p.locator(".en-hero .en-link").innerText(),"Ou aprender palavras mais usadas");
    await p.locator(".en-hero .en-link").click();await p.locator(".en-names").waitFor();await p.locator("[data-a=exit]").click();await p.locator("[data-a=exit]").click();

    // 2. O primeiro livro cabe no que já foi estudado: vem antes da unidade nova, e dá para seguir sem ele.
    const book=await p.evaluate(()=>EnglishBook.LIST[0]),at=ids.indexOf(book.after);
    await put(ids.slice(0,at+1));
    assert.equal(await word(),book.title);assert.match(await p.locator(".en-hero .en-tag").innerText(),/livro/i);
    await p.locator(".en-hero .en-link").click();assert.match(await word(),new RegExp(`^Unidade ${at+2}: `),"seguir sem o livro leva à próxima unidade");

    // 3. No fim das unidades, o tutor passa por tudo o que existe fora delas, uma coisa de cada vez.
    const want=await p.evaluate(()=>({books:EnglishBook.LIST.map(m=>m.title),series:EnglishSeries.LIST.map(m=>m.title),sets:EnglishMoreSets.length,works:EnglishStudyIndex.map(x=>x.titulo)}));
    // Na última unidade também: as palavras dela primeiro, e dá para deixar para depois.
    await put("all");
    // A unidade 46 tem dois conjuntos sem título e um com tema. O tema vem primeiro.
    assert.equal(await word(),"Verbos avançados","as palavras da última unidade vêm antes dos livros");
    assert.equal(await p.locator(".en-hero .en-tag").innerText(),"Próximo passo · Mais palavras");
    await p.locator("[data-a=skipset]").click();assert(want.books.concat(want.series).includes(await word()),"deixar para depois segue para os livros");
    const later='D.ref["="+EnglishIndex.at(-1).id]=1;';await put("all",later);
    const seen=[];
    for(let i=0;i<=want.books.length+want.series.length;i++){
      const h=await word();if(![...want.books,...want.series].includes(h))break;
      assert(!seen.includes(h),"o tutor repetiu "+h);seen.push(h);
      await p.locator(".en-hero [data-a=focus]").click();await p.locator(".en-hero").waitFor({state:"detached"});assert((await p.locator(".en-main").innerText()).includes(h),h+": o botão abre a história");
      await put("all",later+`const b=${JSON.stringify(want.books)}.indexOf(${JSON.stringify(h)}),s=${JSON.stringify(want.series)}.indexOf(${JSON.stringify(h)}),o=b>=0?(D.book??={}):(D.serie??={}),id=(b>=0?"b"+(b+1):"s"+(s+1));o[id]={seen:1,done:Object.fromEntries([...Array(20)].map((_,i)=>[i,{ok:1}]))};`);
    }
    assert.deepEqual([...seen].sort(),[...want.books,...want.series].sort(),"livros e séries");
    const sets=new Set();
    for(let i=0;i<want.sets;i++){
      sets.add(await word());
      if(!i){await p.locator(".en-hero [data-a=focus]").click();await p.locator(".en-names").waitFor();}
      // o conjunto indicado fica pronto, e o tutor passa ao seguinte
      await put([],`D.unit=EnglishIndex.at(-1).id;const at=id=>Object.keys(D.cards).some(k=>k.startsWith(id+":")),l=EnglishMoreSets.map((x,i)=>["m"+(i+1),x]).sort((a,b)=>!a[1][2]-!b[1][2]),[id,x]=l.find(([id])=>!at(id));for(let n=0;n<x[0];n++){D.cards[id+":w"+n]={lv:4,due:Date.now()+30*864e5,n:4,err:0,run:4};D.M.done[id+".S"+(n+1)]={ok:true,ts:Date.now(),times:1};}`);
    }
    assert.equal(sets.size,want.sets,"todos os conjuntos de palavras, cada um uma vez");
    const works=[];
    for(let i=0;i<want.works.length;i++){
      works.push(await word());
      if(!i){await p.locator(".en-hero [data-a=focus]").click();await p.locator("[data-a=estudopasso]").first().waitFor();}
      await put([],`D.unit=EnglishIndex.at(-1).id;const x=EnglishStudyIndex.find(x=>!D.estudo?.[x.id]);(D.estudo??={})[x.id]={seen:1,done:Object.fromEntries([...Array(x.n)].map((_,i)=>[i,{ok:1}]))};`);
    }
    assert.deepEqual(works,want.works,"séries e músicas de verdade");

    // 4. Terminou tudo: o tutor diz isso e ainda leva a algum lugar.
    assert.equal(await word(),"Tudo em dia");await p.locator(".en-hero [data-a=focus]").click();await p.locator(".livro-entrada").waitFor();
    assert.deepEqual(errors,[]);
    console.log(`tutor do inglês: ${ids.length} unidades, ${seen.length} histórias, ${sets.size} conjuntos de palavras e ${works.length} obras alcançados, sem beco`);
    console.log("PASS english-path-browser");
  } finally {await browser.close();}
})().catch(e=>{console.error("FAIL "+e.stack);process.exit(1);});
