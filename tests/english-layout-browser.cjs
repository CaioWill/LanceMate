// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Todas as telas do inglês em todos os tamanhos: nada cortado, alvos de 48 px, botão principal à vista, nada atrás do menu e axe-core.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",PHOTOS=process.env.LANCE_ENGLISH_REVIEW_DIR;
const {STATES,studied,X}=require("./english-states.cjs");
const audit=main=>{
  const W=innerWidth,H=innerHeight,bad=[],box=e=>e.getBoundingClientRect(),dialog=document.querySelector("dialog[open]"),root=dialog||document.body;
  const seen=e=>{const r=box(e);return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"&&(e.closest("svg")||e.checkVisibility())&&!e.closest(".en-sr,[aria-hidden=true],[hidden],svg")&&!(e.closest(".en-nav")&&e.matches("span")&&r.width<=1);};
  const name=e=>(e.className&&typeof e.className==="string"?"."+e.className.split(" ")[0]:e.tagName)+" "+(e.textContent||"").trim().slice(0,28);
  if(document.documentElement.scrollWidth>W||document.body.scrollWidth>W)bad.push("rolagem lateral na página");
  for(const e of root.querySelectorAll("*"))if(/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollWidth>e.clientWidth+1)bad.push("rolagem lateral em "+name(e));
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n;n=walk.nextNode();){
    const e=n.parentElement;if(!n.data.trim()||!seen(e))continue;
    const g=document.createRange();g.selectNodeContents(n);
    for(const r of g.getClientRects()){
      if(r.width<1)continue;
      if(r.left<-.5||r.right>W+.5)bad.push("texto fora da tela: "+n.data.trim().slice(0,30));
      for(let a=e;a&&a!==document.body;a=a.parentElement){
        const s=getComputedStyle(a);if(s.position==="absolute"&&a.closest(".en-nav"))break;
        if(s.overflowX==="hidden"){const b=box(a);if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-3||r.bottom>b.bottom+3){bad.push("texto cortado: "+n.data.trim().slice(0,30));break;}}
        if(/auto|scroll/.test(s.overflowY))break;
      }
    }
    for(const w of n.data.matchAll(/[\p{L}\p{N}']+/gu)){g.setStart(n,w.index);g.setEnd(n,w.index+w[0].length);const t=[...g.getClientRects()].filter(r=>r.width>1);if(t.some(r=>r.top>t[0].bottom-2))bad.push("palavra quebrada no meio: "+w[0]);}
    if(parseFloat(getComputedStyle(e).fontSize)<13)bad.push("letra menor que 13 px: "+n.data.trim().slice(0,30));
  }
  const hit=[...root.querySelectorAll("button,summary,input,textarea,a[href]")].filter(e=>seen(e)&&!e.closest(".en-face"));
  for(const e of hit){const r=box(e);if(r.width<47.5||r.height<(e.closest(".en-nav")?45.5:47.5))bad.push(`alvo de ${Math.round(r.width)}×${Math.round(r.height)}: ${name(e)}`);}
  for(let i=0;i<hit.length;i++)for(let j=i+1;j<hit.length;j++){
    const a=hit[i],b=hit[j];if(a.contains(b)||b.contains(a)||Boolean(a.closest(".en-nav"))!==Boolean(b.closest(".en-nav"))||Boolean(a.closest(".en-sheethead"))!==Boolean(b.closest(".en-sheethead"))||Boolean(a.closest(".en-foot"))!==Boolean(b.closest(".en-foot"))||Boolean(a.closest(".en-main"))!==Boolean(b.closest(".en-main")))continue;
    const p=box(a),q=box(b),w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>1&&h>1)bad.push(`alvos sobrepostos: ${name(a)} / ${name(b)}`);
  }
  const nav=document.querySelector(".en-nav"),fixed=nav&&getComputedStyle(nav).position==="fixed"&&box(nav).height>0,m=document.querySelector(".en-main");
  if(!dialog)for(const q of ["#enNext",...(main?[".en-hero .en-go"]:[])]){const e=document.querySelector(q);if(e){const r=box(e);if(r.top<0||r.bottom>(fixed&&!e.closest(".en-foot")?box(nav).top:H)+.5)bad.push(`botão principal fora da vista: ${Math.round(r.bottom)} de ${H}`);}}
  const mine=document.querySelector(".en-mine");if(mine){const r=box(mine),v=box(m);if(r.top<v.top-1||r.bottom>v.bottom+1)bad.push("a frase do aluno está escondida pela explicação");}
  for(const e of document.querySelectorAll(".art:not(.en-noart)")){const r=box(e),k=r.width/r.height/(4/3);if(r.width&&Math.min(k,1/k)<.97)bad.push("desenho cortado: "+Math.round(r.width)+"×"+Math.round(r.height));}
  if(H<=560&&W>=560){const v=document.querySelector(".en-res>.en-verdict h1"),f=document.querySelector(".en-foot"),r=v&&box(v);if(r&&(r.top<0||r.bottom>box(f).top))bad.push("não se vê se acertou: "+v.textContent);}
  for(const e of document.querySelectorAll(".en-hero .art")){const r=box(e);if(r.width>1&&r.width<70)bad.push("desenho pequeno demais para se ver: "+Math.round(r.width)+"×"+Math.round(r.height));}
  const input=document.querySelector("#ans");
  if(input){const r=box(input),f=document.querySelector(".en-foot");if(r.bottom>box(f).top+.5||r.top<0)bad.push("campo atrás do rodapé: "+Math.round(r.bottom)+" de "+Math.round(box(f).top));if(W>=760&&H>=700&&r.height<119)bad.push("campo baixo para a caneta: "+r.height);}
  if(fixed&&!dialog){const y=m.scrollTop;m.scrollTop=1e6;const last=box(document.querySelector(".en-page"));if(last.bottom>box(nav).top)bad.push("conteúdo atrás do menu");m.scrollTop=y;}
  return [...new Set(bad)];
};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),problems=[];let axeRuns=0;
  // LANCE_TAGS="1280x800-light,1366x768-light" roda só esses tamanhos; a volta completa é sem ele
  const TAGS=process.env.LANCE_TAGS?.split(",");
  const one=async(tag,w,h,theme,o={})=>{
    if(TAGS&&!TAGS.includes(tag))return;let at="";
    const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<1100,serviceWorkers:"block",reducedMotion:"reduce",colorScheme:theme});
    await c.addInitScript(({prefs,voz})=>{
      localStorage.setItem("lcPrefs",JSON.stringify(prefs));localStorage.setItem("lcCourse",'"english"');
      const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}
      const v=sessionStorage.getItem("voz");if(v?v==="1":voz)window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};
    },{prefs:{appearance:theme,textSize:o.text||"normal",...(o.palette?{palette:o.palette}:{})},voz:theme==="dark"||Boolean(o.voz)});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>problems.push(tag+" "+at+": "+(e.stack||e.message).split("\n").slice(0,5).join(" < ")));
    await p.goto(EN);
    for(const [name,data,act,fresh,voice] of STATES){
      if(process.env.LANCE_ONLY&&!process.env.LANCE_ONLY.split(",").includes(name))continue;
      if(o.only&&!o.only.includes(name)||o.skip?.includes(name))continue;
      at=name;const d=fresh||(data&&/vazio|cursos|unidades|mais/.test(name))?X.blank():studied();d.began=true;data?.(d);
      await p.evaluate(([s,v])=>{sessionStorage.setItem("seed",s);v?sessionStorage.setItem("voz",String(v)):sessionStorage.removeItem("voz");},[JSON.stringify(d),voice||0]);await p.reload();await p.locator(".en-hero, .en-starts").first().waitFor();
      try{await act?.(p);}catch(e){problems.push(`${tag} ${name}: ${e.message.split("\n")[0]}`);continue;}
      await p.evaluate(()=>document.fonts.ready);
      for(const b of await p.evaluate(audit,/^(aprender|cartoes|tutor-vazio)/.test(name)&&!o.text))problems.push(`${tag} ${name}: ${b}`);
      if(process.env.LANCE_AXE_SOURCE&&!o.quick){
        await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
        const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>v.id+" "+v.nodes.slice(0,3).map(n=>n.target+" "+(n.any[0]?.message||"")).join(" | ")));
        if(v.length)v.forEach(x=>problems.push(`${tag} ${name}: axe ${x}`));else{axeRuns++;console.log(`PASS axe ${tag} ${name}`);}
      }
      if(PHOTOS){fs.mkdirSync(PHOTOS,{recursive:true});await p.screenshot({path:path.join(PHOTOS,`${name}-${tag}.png`)});}
    }
    if(o.focus){                                        // teclado: todo alvo focado precisa de contorno
      for(let i=0;i<14;i++){
        await p.keyboard.press("Tab");
        const f=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return "";const s=getComputedStyle(e);return parseFloat(s.outlineWidth)>=2&&s.outlineStyle!=="none"||e.id==="ans"?"":(e.dataset.a||e.tagName);});
        if(f)problems.push(`${tag}: foco sem contorno em ${f}`);
      }
    }
    await c.close();
  };
  try{
    for(const [w,h] of [[320,640],[360,640],[390,844],[412,915],[844,390],[800,1280],[1280,800],[1366,768]])for(const t of ["light","dark"])await one(`${w}x${h}-${t}`,w,h,t,{focus:w===390||w===1366});
    await one("390x844-extra",390,844,"light",{text:"extra",voz:true});
    await one("320x640-extra",320,640,"dark",{text:"extra",quick:true});
    for(const palette of ["folha","oceano","cobre","estudio","aurora"])for(const t of ["light","dark"])await one(`390x844-${palette}-${t}`,390,844,t,{palette,only:["aprender","cartoes","tutor","aula-hoje","aula-situacao","aula-comparou","fim-da-sessao","erro-resposta","certa","teoria-confira","cartao-quase","ditado-fim","historia-palavra"]});
    // celular deitado com letra Muito grande; na terceira dica do menor, a tela desce até a dica e o campo fica logo acima
    await one("844x390-extra",844,390,"light",{text:"extra",quick:true,voz:true});
    await one("740x360-extra",740,360,"light",{text:"extra",quick:true,voz:true,skip:["dica-3"]});
    // teclado aberto: sobra pouca altura
    await one("360x340-teclado",360,340,"light",{quick:true,only:["frase","frase-longa","aula-completar","lembrar","usar","ditado","historia-escrita"]});
    await one("360x340-teclado-voz",360,340,"dark",{quick:true,only:["frase","lembrar","usar"]});
  }finally{await browser.close();}
  if(problems.length){console.log(problems.join("\n"));console.log(problems.length+" problemas");}
  assert.equal(problems.length,0);
  console.log(`Layout do inglês: aprovado (${axeRuns} telas no axe).`);
})().catch(e=>{console.error(e.message);process.exit(1);});
