// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Um app, dois cursos: topo, menu, "Mais", Configurações, notificações, conta e ajuda são os mesmos, item por item.
// O que pode ser diferente está escrito aqui embaixo. Item novo em um curso só, fora da lista, derruba este teste.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {frameOf}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",ok=t=>console.log("ok "+t);
const DIFFERENT={
  menu:{chess:["Aprender","Jogar","Analisar"],english:["Aprender","Cartões","Tutor"]},
  more:{chess:[],english:[]},
  tiles:{chess:["Jogo"],english:["Inglês"]},
  titles:{ // títulos dentro das Configurações
    chess:["Atelier · Verde LanceMate · Original","Tabuleiro e peças","Jogo","Desempenho","Tutor","Vozes","Bot adaptativo","Durante a partida","Atalho de partida","Arquivo de partida","Documento de estudo"],
    english:["Inglês","Vozes","Escrita com caneta","Plano de hoje","Estudo","Treino de fala","Recomeçar"]},
  notices:{chess:["Convites","Partidas","Torneios","Jogadores seguidos"],english:[]}
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(course,{width=390,height=844,...prefs}={})=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,isMobile:width<1100,serviceWorkers:"block"});
    await context.addInitScript(({course,prefs})=>{if(localStorage.seeded)return;localStorage.seeded="1";localStorage.lcFirstAccess='"done"';localStorage.lcCourse=JSON.stringify(course);localStorage.lcPrefs=JSON.stringify(prefs);localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"c5"});},{course,prefs});
    const page=await context.newPage();page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(course+": "+error.message));
    await page.goto(base);await page.waitForFunction(()=>!document.documentElement.dataset.startup);if(course==="english")await frameOf(page);return page;
  };
  const seen=(page,selector,attribute="")=>page.locator(selector).evaluateAll((list,attribute)=>list.filter(node=>node.checkVisibility()).map(node=>(attribute&&node.getAttribute(attribute)||node.textContent).replace(/\s+/g," ").trim()),attribute);
  const visit=async(page,course)=>{
    const out={};
    out.top=await page.evaluate(()=>{const box=node=>{const r=node.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round);};
      return [...document.querySelectorAll("#appHeader button, #appHeader img, #appHeader strong, #appHeader small")].filter(node=>node.checkVisibility()).map(node=>[node.id||node.tagName,node.id==="courseSwitch"?"":node.textContent.trim(),...box(node)]);});
    out.menu=await seen(page,"#appNav button[data-t]");
    await page.evaluate(()=>openShellDestination("more"));out.more=await seen(page,"#morePage button strong");out.moreText=await seen(page,"#morePage button");
    await page.evaluate(()=>openShellDestination("config"));if(course==="english")await page.locator("#englishSize").waitFor({state:"attached"});
    out.tiles=await seen(page,"[data-settings-target] strong");out.titles=[];out.notices=[];out.controls=[];
    // cada assunto em sua tela
    for(const id of await page.locator("[data-settings-target]").evaluateAll(list=>list.map(node=>node.dataset.settingsTarget))){
    await page.evaluate(id=>settingsPages.open(id),id);
    // no celular, o nome do assunto é o título da tela
    if(!await page.locator("#"+id).isVisible())out.titles.push(await page.locator("#ttl").textContent());
    out.titles.push(...await seen(page,"#settings :is(h2,h3)"));out.notices.push(...await seen(page,"#settings .notify-category strong"));
    out.controls.push(...await page.evaluate(()=>[...document.querySelectorAll("#settings :is(select,input,button,textarea,summary)")].filter(node=>node.checkVisibility()&&!node.closest('[data-only],[data-settings-target]')).map(node=>node.id||node.dataset.pref||node.dataset.notify||node.textContent.trim())));}
    out.course=await page.evaluate(()=>document.documentElement.dataset.course);assert.equal(out.course,course,"abrir Mais e Configurações não troca de curso");
    return out;
  };
  const without=(list,extra)=>list.filter(item=>!extra.includes(item));
  try{
    for(const size of [{},{width:320,height:640,textSize:"extra"},{width:800,height:1280,navStyle:"classic"},{width:1280,height:800}]){
      const tag=(size.width||390)+"x"+(size.height||844),pages={},got={};
      for(const course of ["chess","english"]){pages[course]=await open(course,size);got[course]=await visit(pages[course],course);}
      const {chess,english}=got;
      assert.deepEqual(english.top,chess.top,tag+": o topo é o mesmo, no mesmo lugar");
      if(!size.width)assert.deepEqual(chess.top.map(item=>item[1]).filter(Boolean).slice(0,3),["LanceMateEvolua a cada lance.","LanceMate","Evolua a cada lance."],"marca, nome e frase no topo");
      const allowed={...DIFFERENT,titles:{...DIFFERENT.titles,chess:[...DIFFERENT.titles.chess,...(size.width>=1100?["Painéis no computador"]:[])]}}; // os painéis ao lado do tabuleiro
      for(const key of ["menu","more","tiles","titles","notices"]){
        for(const course of ["chess","english"])for(const item of allowed[key][course])assert(got[course][key].includes(item),`${tag} ${key}: "${item}" está na lista do que muda, mas não aparece em ${course}: ${got[course][key]}`);
        assert.deepEqual(without(english[key],allowed[key].english),without(chess[key],allowed[key].chess),`${tag} ${key}: um item existe em um curso só e não está na lista`);
      }
      assert.deepEqual(english.controls,chess.controls,tag+": os mesmos controles nas Configurações");
      assert(!/Trocar de curso|Unidades/.test(english.moreText.join()),tag);
      await Promise.all(Object.values(pages).map(page=>page.context().close()));
    }
    ok("topo, menu, Mais e Configurações iguais nos dois cursos, em quatro telas");

    /* tudo na mesma página: nada recarrega entre um curso e outro, e o que a pessoa fez continua */
    {
      const page=await open("english",{language:"pt-BR"}),frame=await frameOf(page);let loads=0;page.on("load",()=>loads++);
      await frame.locator("[data-a=focus]").click();await page.locator("#appNav").waitFor({state:"hidden"});assert.equal(await page.locator("#appNav").isVisible(),false,"no exercício, o topo e o menu saem");assert.equal(await page.locator("#appHeader").isVisible(),false);
      assert.equal(await page.evaluate(()=>lanceNativeBack()),true);await page.locator("#appNav").waitFor();
      const y=await frame.evaluate(()=>{const main=document.querySelector(".en-main");main.scrollTop=300;return main.scrollTop;});
      await page.locator("#appNav [data-t=more]").click();await page.locator("#moreSettings").click();await page.locator("#englishSize").waitFor({state:"attached"});const part=id=>page.evaluate(id=>settingsPages.open(id),id);await part("settingsLook");
      await page.locator('#settings [data-pref="appearance"]').selectOption("dark");await part("settingsAccess");await page.locator('#settings [data-pref="textSize"]').selectOption("large");await part("settingsEnglish");await page.locator("#englishSize").selectOption("20");
      assert.deepEqual(await frame.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.textSize,JSON.parse(top.bigSaved.get("lcEnglish")).size]),["dark","large",20],"tema e letra chegam ao curso na hora");
      await part("settingsAccess");await page.locator('#settings [data-pref="motion"]').selectOption("off");
      assert.deepEqual(await frame.evaluate(()=>{const button=document.querySelector("button");button.style.transition="opacity 1s";return [document.documentElement.dataset.motion,getComputedStyle(button).transitionProperty];}),["off","none"],"Animações: Desativado vale também no curso");
      await page.locator("#appNav [data-part=tutor]").click();await frame.getByText("Seu tutor").waitFor();
      await page.locator("#appNav [data-part=aprender]").click();await frame.locator(".en-hero").waitFor();
      assert.equal(await page.evaluate(()=>lanceNativeBack()),false,"na primeira tela do curso, o voltar do Android sai do app");
      await page.locator("#courseSwitch").click();await page.locator("#courseSheet [data-course=chess]").click();
      assert.deepEqual(await page.evaluate(()=>[tab,LanceCourse.current(),document.querySelector("#courseSwitch").getAttribute("aria-label")]),["aprender","chess","Xadrez. Trocar de curso"]);
      await page.locator("#appNav [data-t=more]").click();assert.equal(await page.locator("#moreLibrary,#appNav [data-t=library]").count(),0,"a Biblioteca é conteúdo: fica em Aprender");
      await page.locator("#courseSwitch").click();await page.locator("#courseSheet [data-course=english]").click();await frame.locator(".en-hero").waitFor();
      // The button says the course and what it does in the language of the app, in both courses.
      assert.deepEqual(await page.evaluate(()=>LanceCourse.COURSES.flatMap(course=>["en","es"].map(language=>UI_MESSAGES[course.name+". Trocar de curso"]?.[language==="en"?0:1]||course.name))),["Chess. Switch course","Ajedrez. Cambiar de curso","English. Switch course","Inglés. Cambiar de curso"]);
      assert.equal(await page.evaluate(()=>[tab,LanceCourse.current()].join()),"english,english");assert.equal(loads,0,"nada recarregou");assert(y>0);
      // uma tela do xadrez aberta a partir do perfil leva ao xadrez, e o voltar devolve ao perfil no curso de antes
      await page.evaluate(()=>openShellDestination("profile"));assert.equal(await page.evaluate(()=>document.documentElement.dataset.course),"english");
      await page.evaluate(()=>openShellDestination("hist"));assert.equal(await page.evaluate(()=>document.documentElement.dataset.course),"chess");
      await page.evaluate(()=>lanceNativeBack());assert.deepEqual(await page.evaluate(()=>[tab,document.documentElement.dataset.course]),["profile","english"]);
      await page.context().close();ok("trocar de curso e abrir as telas do app sem recarregar");
    }
    /* um lembrete só: conta as revisões dos dois cursos e abre o curso que tem o que rever */
    {
      const page=await open("english"),frame=await frameOf(page);
      const counts=await frame.evaluate(()=>{
        const now=Date.now(),D=JSON.parse(top.bigSaved.get("lcEnglish")),ids=EnglishIndex.flatMap(unit=>unit.words).slice(0,6),K=Object.keys(EnglishCoach.K||{});
        D.cards=Object.fromEntries(ids.map((id,i)=>[id,{lv:i%4,due:now+(i<4?-1:1)*36e5,n:1,err:0}]));
        D.M={...EnglishStore.blank().M,...D.M,pts:{"w:cat":{err:2,dk:0,due:now-5,step:0,opp:3,tr:[],ev:[]},"w:dog":{err:0,dk:0,due:now-5,step:0,opp:3,tr:[],ev:[]},"w:sun":{err:1,dk:0,due:now+36e5,step:0,opp:3,tr:[],ev:[]}},back:{"c5.A1":{n:1,step:0,due:now-5},"c5.A2":{n:1,step:0,due:now+36e5}}};
        const text=JSON.stringify(D);top.bigSaved.set({lcEnglish:text});
        EnglishStore.load?.();return {want:EnglishCoach.due(D.M,now).length+EnglishCoach.owed(D.M,now).length+ids.filter(id=>D.cards[id].lv>0&&D.cards[id].due<=now).length,text};
      });
      const seen=await page.evaluate(text=>{top.bigSaved.set({lcEnglish:text});return englishDueTimes().filter(due=>due<=Date.now()).length;},counts.text);
      assert(counts.want>=5);assert.equal(seen,counts.want,"a mesma conta que o curso faz");
      const plan=await page.evaluate(text=>{const plans=[];top.bigSaved.set({lcEnglish:text});window.LanceNotify={permission:()=>"granted",plan:value=>plans.push(JSON.parse(value)),shown:()=>0,takeOpen:()=>"",dismiss(){},post(){}};notifications.configure({system:true,details:true,studyAt:"19:00"});return plans.at(-1).reminders.find(item=>item.id==="review");},counts.text);
      assert.match(plan.body,/Revisões prontas: [5-9]/);
      const tap=type=>page.evaluate(type=>{window.LanceNotify.takeOpen=()=>type;lanceNoticeOpen();return [tab,document.documentElement.dataset.course,learnSection];},type);
      assert.deepEqual((await tap("study")).slice(0,2),["english","english"],"o horário de estudo abre o curso em uso");
      await page.evaluate(()=>LanceCourse.go("chess"));assert.deepEqual(await tap("study"),["aprender","chess","training"]);
      await page.evaluate(text=>{top.bigSaved.set({lcEnglish:text});},counts.text);assert.deepEqual((await tap("review")).slice(0,2),["english","english"],"só o inglês tem o que rever");
      await page.context().close();ok("um lembrete para os dois cursos");
    }
    /* o aviso não entra por cima de um exercício: sai quando ele começa e volta quando ele acaba */
    {
      const page=await open("english"),frame=await frameOf(page),strip=page.locator("#noticeBanner");
      const tell=()=>page.evaluate(()=>{notifications.configure({quiet:false});return notifications.notify("review",{key:"aviso"+performance.now()});});
      const stage=()=>page.evaluate(()=>JSON.stringify(document.querySelector("#englishStage").getBoundingClientRect())),still=await stage();await tell();await strip.waitFor();
      assert.equal(await stage(),still,"o aviso flutua: o curso não se mexe");
      // sai junto com a abertura do exercício: se saísse depois, a tela pularia debaixo do dedo
      const jump=await frame.evaluate(()=>{document.querySelector("[data-a=focus]").click();return new Promise(done=>{const wait=()=>document.body.classList.contains("en-focus")?done(Boolean(parent.document.querySelector("#noticeBanner"))):requestAnimationFrame(wait);wait();});});assert.equal(jump,false,"o aviso ficou por cima do exercício");
      await tell();await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));await page.waitForTimeout(500);assert.equal(await strip.count(),0,"o aviso cobre o exercício");
      await page.evaluate(()=>lanceNativeBack());await page.locator("#appNav").waitFor();await strip.waitFor({timeout:8000});
      await page.context().close();ok("o aviso espera o exercício acabar");
    }
    /* o Android fala com a página do app; o que é do curso tem de chegar ao curso, que mora dentro dela */
    {
      const java=require("node:fs").readFileSync(__dirname+"/../android/java/br/com/lancecerto/app/EnglishVoice.java","utf8"),names=[...new Set([...java.matchAll(/window\.(lance\w+)/g)].map(m=>m[1]))];
      const page=await open("english"),frame=await frameOf(page),own=await frame.evaluate(names=>names.filter(name=>typeof window[name]==="function"),names);assert(own.includes("lanceVoiceDone")&&own.includes("lanceVoiceReady"));
      for(const name of own){await frame.evaluate(name=>{window[name]=value=>{window.arrived=[name,value??null];};},name);await page.evaluate(name=>window[name]?.(7),name);assert.equal(await frame.evaluate(()=>window.arrived?.[0]),name,name+" não chega ao curso");}
      assert.equal(await frame.evaluate(()=>{window.arrived=null;parent.lanceVoiceDone(7);return window.arrived[1];}),7,"o número da fala vai junto");
      await page.context().close();ok("o que o Android avisa sobre a voz chega ao curso");
    }
    /* endereço antigo do curso, por um atalho guardado */
    {
      const page=await open("chess");await page.goto(base+"raw/english.html");await frameOf(page);assert(!/english/.test(page.url()));assert.equal(await page.evaluate(()=>tab),"english");await page.context().close();ok("o endereço antigo do curso abre dentro do app");
    }
    assert.deepEqual(errors,[]);console.log("Um app só: aprovado.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
