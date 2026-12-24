// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Uma cópia de segurança adulterada no xadrez: cada campo que o app lê leva um texto hostil, sozinho; com LANCE_HOSTILE_ALL=1, também em lista e em registro.
// O que a conferência da cópia deixa passar vai para o aparelho, e nenhuma tela pode rodar aquilo.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const RUN="(window.top.__furo=window.top.__furo||[]).push(1)",ATTACK=`<img src=x-furo onerror="${RUN}">"' data-furo="1" onfocus="${RUN}" autofocus x='<svg data-furo onload="${RUN}">`,SHORT=`'"><b data-furo>`; // o curto cabe nos campos com limite de tamanho
const WATCH=()=>{const look=()=>{const e=document.querySelector("[data-furo],[src*='x-furo']");if(e)(window.top.__furo=window.top.__furo||[]).push(e.outerHTML.slice(0,140));};new MutationObserver(look).observe(document,{subtree:true,childList:true,attributes:true});};
const GAME="an analysisLevel assessment av bot c clockByPly coached d date dl drills eco end event exercise fav finish firstPly id initialFen lang lanMatch level m mateAttempts mateReview mine name notes opening opponent openingPassed parts pace playedAt players r ratingAfter result score side source start theme time times topics variant white black elo clock openedAt reviewUnconfirmed".split(" ");
const FIELD="answered answeredAt at attempts best card cards chapter correct count cursor date day days done due error exercise fen game hint hints id index interval kind last level line moves name note notes of open openedAt passed ply points pr practice pv question rating reached result review right score seen side solved solvedAt stage start state status step steps streak theme themes time title total turn type unit ver visits".split(" ");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),bad=[];let screens=0,kept=0,refused=0;
  try{
    const c=await browser.newContext({viewport:{width:390,height:820},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});await c.addInitScript(WATCH);
    await c.addInitScript(()=>{localStorage.lcFirstAccess='"done"';localStorage.lcCourse='"chess"';const s=sessionStorage.getItem("seed");if(s&&window.top===window){sessionStorage.removeItem("seed");for(const [k,v] of Object.entries(JSON.parse(s)))localStorage.setItem(k,JSON.stringify(v));}});
    const p=await c.newPage();p.setDefaultTimeout(15000);p.on("dialog",d=>d.dismiss());
    const ready=()=>p.waitForFunction(()=>!document.documentElement.dataset.startup&&typeof openLearn==="function");
    const check=async where=>{screens++;const f=await p.evaluate(()=>{const l=window.__furo||[];window.__furo=[];return l;});if(f.length){bad.push(where+": "+String(f.find(x=>x!==1)||f[0]).slice(0,160));if(process.env.VER)console.log("FURO "+bad.at(-1));}};
    const tour=async(where,learn=["home","training","puzzles","notebook","repertoire","masters","openings","curriculum","endings","book"])=>{
      for(const s of learn){await p.evaluate(s=>{try{selectTab("aprender");openLearn(s);}catch(_){}},s);await p.waitForTimeout(25);await check(where+" › "+s);}
      for(const s of ["profile","achievements","config","community","jogar","hist"]){await p.evaluate(s=>{try{openShellDestination(s);}catch(_){}},s);await p.waitForTimeout(40);await check(where+" › "+s);}
      for(const id of ["historyLoadStats","historyLoadProfile"]){await p.evaluate(id=>document.getElementById(id)?.click(),id);await p.waitForTimeout(60);await check(where+" › "+id);}};
    await p.goto(url);await ready();
    // o vigia tem de acusar: um furo plantado na tela
    await p.evaluate(a=>{document.querySelector("#appMain").insertAdjacentHTML("beforeend","<div id=isca>"+a+"</div>");},ATTACK);await p.waitForTimeout(300);
    if(!process.env.VER)assert.equal(await p.evaluate(()=>window.__furo.includes(1)),false,"a segunda trava não segurou: o código plantado rodou");await check("isca");assert(bad.length===1,"o vigia não viu o furo plantado");bad.length=0;await p.reload();await ready();

    // partidas: cada campo, de três jeitos, uma partida por vez na restauração e todas na lista
    const all=[["texto curto",()=>SHORT],["texto",()=>ATTACK],["lista",()=>[ATTACK,ATTACK,ATTACK]],["registro",names=>Object.fromEntries([...names,"0","1","2","w","b","code","title","detail","reason","headline","me","n"].map(k=>[k,ATTACK]))]],forms=process.env.LANCE_HOSTILE_ALL?all:all.slice(0,2); // com a variável, também em lista e em registro (uns 25 minutos)
    const base={m:"2p",r:"Vitória",d:"Teste",playedAt:Date.now()-1e6,mv:["e4","e5","Qh5","Nc6","Bc4","Nf6","Qxf7#"],players:["Ana","Beto"],eco:["C20","Peão rei"],notes:{2:"nota"},c:"w",finish:{reason:"mate",headline:"Xeque-mate"}};
    const games=[];for(const m of ["2p","bot"])for(const k of GAME)for(const [form,make] of forms){if(k==="m")continue;games.push([m+", "+k+" em "+form,{...base,m,[k]:make(GAME)}]);}
    for(const [k,v] of [["finish",{reason:ATTACK,headline:ATTACK,winner:ATTACK}],["notes",{0:ATTACK,2:ATTACK,[ATTACK]:ATTACK}],["d",ATTACK],["r",ATTACK]])games.push(["inteira, "+k,{...base,[k]:v}]);
    const pass=await p.evaluate(list=>list.map(([,g])=>{try{validateBackupValues({lch:[g]});return g;}catch(_){return null;}}),games);
    const good=games.map(([n],i)=>[n,pass[i]]).filter(([,g])=>g);kept+=good.length;refused+=games.length-good.length;assert(good.length>40,"partidas que passam na conferência: "+good.length);
    for(let i=0;i<good.length;i+=25){const some=good.slice(i,i+25),title="partidas "+some[0][0]+" até "+some.at(-1)[0];
      await p.evaluate(async list=>{const {revision}=await savedHistory();await historyStore.replace(list,revision);},some.map(([,g])=>g));await p.reload();await ready();await tour(title,["home","training"]);
      for(const [name,g] of some){await p.evaluate(g=>{try{openHistoryGame(g);}catch(_){}},g);await p.waitForTimeout(25);await check("revisão, "+name);
        await p.evaluate(()=>{for(let k=0;k<3;k++)try{go(k);}catch(_){}document.querySelectorAll("#appMain details").forEach(d=>{d.open=true;});});await p.waitForTimeout(15);await check("revisão andando, "+name);}}
    await p.evaluate(async()=>{const {revision}=await savedHistory();await historyStore.replace([],revision);});

    // progresso, puzzles, biblioteca, rating, caderno, repertório, aparência e relatos
    const ids=await p.evaluate(()=>({lib:libraryKey(MASTER_GAMES[0]),op:OP.slice(0,3).map(o=>o.k||o.key||""),puzzle:(typeof PUZZLES!=="undefined"?PUZZLES:[]).slice(0,3).map(x=>x.id),keys:Object.keys(P)})),id="a".repeat(32),id2="b".repeat(32),now=Date.now();
    const start="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",cases=[];
    const box=(key,name,value)=>cases.push([key+", "+name,{[key]:value}]);
    for(const [form,make] of forms){const v=make(FIELD);
      box("lc","entradas em "+form,Object.fromEntries([...ids.keys,...ids.op,"$guides","$curriculum","$studies","$diagnostic","$books","$lessons",ATTACK].filter(k=>k!=="$training").map(k=>[k,record(v)?v:{ver:v,pr:v,pv:v}])));
      box("lcPuzzles","resultados em "+form,{rating:1200,results:Object.fromEntries([...ids.puzzle,"x1",ATTACK].map(k=>[k,v]))});
      for(const k of FIELD)box("lcPuzzles",k+" em "+form,{rating:1200,[k]:v,results:Object.fromEntries([...ids.puzzle,"x1"].map(q=>[q,{solved:true,at:now,due:now-1,theme:"fork",[k]:v}]))});
      for(const k of FIELD)box("lcLibrary",k+" em "+form,{[ids.lib]:{answered:true,cursor:1,[k]:v}});
      box("lcLibrary","nome em "+form,{[ATTACK]:record(v)?v:{notes:v}});
      for(const k of ["me","n","extra"])box("lcr",k+" em "+form,{me:1200,n:3,[k]:v});
      for(const k of ["botName","palette","pieces","boardTheme","language","textSize","seasonTheme","quickTime","trainingMinutes","learnEntry","navStyle","tutorVoice"])box("lcPrefs",k+" em "+form,{[k]:v});
      for(const k of ["title","note","question","fen","id","updatedAt","resolvedAt","category","extra","documentOrigin"])box("lcNotebook",k+" em "+form,[{id,fen:start,title:"T",note:"n",question:"q",updatedAt:now,[k]:v}]);
      for(const k of ["title","color","id","lines","extra","documentOrigin"])box("lcRepertoire",k+" em "+form,[{id,title:"R",color:"w",lines:[{id:id2,title:"L",moves:["e4","e5"]}],[k]:v}]);
      for(const k of ["title","moves","id","note","due","review","extra"])box("lcRepertoire","linha, "+k+" em "+form,[{id,title:"R",color:"w",lines:[{id:id2,title:"L",moves:["e4","e5"],[k]:v}]}]);
      for(const k of ["id","kind","text","at","where","screen","version","category","what","status"])box("lcContentReports",k+" em "+form,[{id,kind:"content",text:"t",at:now,where:"w",[k]:v}]);
      box("lcOwnLook","tudo em "+form,{board:v,pieces:v,avatar:v});}
    function record(x){return Boolean(x)&&typeof x==="object"&&!Array.isArray(x);}
    const kinds=await p.evaluate(list=>list.map(([,d])=>{try{return validateBackupValues({lch:null,...d});}catch(_){return null;}}),cases);
    const where={lc:["home","openings","curriculum","endings","training","book"],lcPuzzles:["home","puzzles","training"],lcLibrary:["home","masters"],lcNotebook:["home","notebook"],lcRepertoire:["home","repertoire"]};
    for(let i=0;i<cases.length;i++){if(!kinds[i]){refused++;continue;}kept++;const [name,d]=cases[i],key=Object.keys(d)[0],seed={lc:null,lcPuzzles:null,lcLibrary:null,lcr:null,lcPrefs:null,lcNotebook:null,lcRepertoire:null,lcContentReports:null,lcOwnLook:null,[key]:kinds[i][key]??null};
      await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(seed));await p.reload();
      if(!await ready().then(()=>true,()=>false)){bad.push(name+": o app não abriu");await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(!/FirstAccess|Course/.test(k))localStorage.removeItem(k);});await p.reload();await ready();continue;}
      await tour(name,where[key]||["home"]);
      if(key==="lcLibrary"){await p.evaluate(()=>{try{openMaster(MASTER_GAMES[0]);}catch(_){}});await p.waitForTimeout(80);await check(name+" › aula da biblioteca");}
      if(key==="lcNotebook"||key==="lcRepertoire"){await p.evaluate(k=>{selectTab("aprender");openLearn(k==="lcNotebook"?"notebook":"repertoire");document.querySelector("#learnMenu [data-open],#learnMenu [data-repertoire],#learnMenu article button")?.click();},key);await p.waitForTimeout(80);await check(name+" › aberto");}}
    assert.deepEqual(bad,[]);
    console.log(`Cópia adulterada no xadrez: ${kept} campos hostis passaram da conferência e ${refused} foram recusados; ${screens} telas olhadas, nada rodou.`);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
