// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Medidor de simetria do inglês: uma coluna no centro, sobra igual dos dois lados, botões da mesma linha iguais, botão principal largo e
// sempre no mesmo lugar, exercício no meio da altura livre, nenhuma palavra sozinha na última linha e nada embaixo do menu.
// Cada tela abre uma vez e é medida em todos os tamanhos. LANCE_SYMMETRY_REPORT=1 só conta, sem falhar.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",PHOTOS=process.env.LANCE_ENGLISH_REVIEW_DIR,ONLY=process.env.LANCE_ONLY?.split(",");
const {STATES,studied,X}=require("./english-states.cjs");
const click=(p,a,x="")=>p.locator(`[data-a=${a}]${x}`).first().click();
// os livros moram no Explorar
const livro=(...steps)=>async p=>{await click(p,"learn","[data-m=explore]");await click(p,"livro");for(const [a,x] of steps){await click(p,a,x);if(a==="livroresp")await click(p,"confirm");await p.waitForTimeout(60);}};
const perguntas=[["livrocap"],["livroperg"]],acaba=async p=>{await livro(...perguntas)(p);while(await p.locator("[data-a=livroresp]:enabled").count()){await click(p,"livroresp",'[data-i="0"]');await click(p,"confirm");await click(p,"livroprox");}};
const LIVRO=[["livro-capa",()=>{},livro(),1],["livro-ler",()=>{},livro(["livrocap"]),1],["livro-palavra",()=>{},livro(["livrocap"],["livropal"]),1],["livro-pergunta",()=>{},livro(...perguntas),1],["livro-certa",()=>{},livro(...perguntas,["livroresp",'[data-i="0"]']),1],["livro-errada",()=>{},livro(...perguntas,["livroresp",'[data-i="1"]']),1],["livro-fim",()=>{},acaba,1]];
// 384x781 e 781x352: o A35 de verdade, já sem as barras do sistema
const VIEWS=[[320,640],[640,320],[384,781],[781,352],[384,832],[832,384],[412,915],[915,412],[800,1280],[1280,800],[1280,1024]];
const measure=()=>{
  const bad=[],W=innerWidth,H=innerHeight,box=e=>e.getBoundingClientRect(),dialog=document.querySelector("dialog[open]"),root=dialog||document.body,css=getComputedStyle;
  const seen=e=>{const r=box(e);return r.width>1&&r.height>1&&e.checkVisibility()&&css(e).visibility!=="hidden"&&!e.closest(".en-sr,[hidden]")&&(!e.closest("[aria-hidden=true]")||Boolean(e.closest(".used,.en-mark")))&&!(dialog&&!dialog.contains(e));};
  const name=e=>(typeof e.className==="string"&&e.className?"."+e.className.trim().split(" ")[0]:e.tagName.toLowerCase())+" “"+(e.textContent||"").trim().replace(/\s+/g," ").slice(0,26)+"”";
  const inner=e=>{const r=box(e),s=css(e);return {left:r.left+parseFloat(s.paddingLeft)+parseFloat(s.borderLeftWidth),right:r.right-parseFloat(s.paddingRight)-parseFloat(s.borderRightWidth)};};
  // o que fica à esquerda de propósito: linhas de lista e texto longo
  // Na escrita em duas colunas, as instruções formam uma lista à esquerda.
  for(const list of [...root.querySelectorAll(".en-col .en-pede")].filter(seen)){
    const k=inner(list);
    for(const li of [...list.children].filter(seen)){
      const r=box(li);
      if(Math.abs(r.left-k.left)>2||r.right>k.right+1||css(li).textAlign!=="left")
        bad.push(["lado","instrução fora da margem da lista"]);
    }
  }
  const LEFT=".en-col .en-pede,.en-home,.en-covers,.en-story,.en-long,.en-table,.en-step,.en-unitrow,.en-pick,.en-pts,.en-set,.en-grouphead,.en-mini,.en-top,.en-bar,.en-nav,.en-sheethead,.en-gloss,.en-ledger,textarea,input";
  const CELL=".en-ptword,.en-page,.en-head,.en-whole,.en-cx,.en-verdict,.en-proof,.en-more,.en-foot>div,.en-hero>div,.en-card>div,.en-under,.en-empty,.en-ev,.en-sheet>div,.en-vs>div,.en-note,.en-blocks,.en-pair p,.en-stats>div,.en-week>div,.en-recall>*,button,.en-chip";
  /* 1. blocos de primeiro nível: a mesma sobra dos dois lados */
  const ink=e=>{if(Array.isArray(e)){let a=1e9,b=-1e9;for(const n of e){const g=document.createRange();g.selectNode(n);for(const r of g.getClientRects())if(r.width>1){a=Math.min(a,r.left);b=Math.max(b,r.right);}}return a<b?[a,b]:null;}
    const s=css(e),r=box(e);if(e.matches("svg,button,input,textarea,.art,summary")||s.backgroundColor!=="rgba(0, 0, 0, 0)"||parseFloat(s.borderLeftWidth)||parseFloat(s.borderBottomWidth))return [r.left,r.right];
    let a=1e9,b=-1e9;const w=document.createTreeWalker(e,NodeFilter.SHOW_ALL);
    for(let n;n=w.nextNode();){if(n.nodeType===3){if(!n.data.trim()||!seen(n.parentElement))continue;const g=document.createRange();g.selectNodeContents(n);for(const q of g.getClientRects())if(q.width>1){a=Math.min(a,q.left);b=Math.max(b,q.right);}}
      else if(n.nodeType===1&&seen(n)){const t=css(n);if(n.matches("svg,button,input,textarea")||t.backgroundColor!=="rgba(0, 0, 0, 0)"||parseFloat(t.borderLeftWidth)||n.matches(".en-gap,.en-blank")){const q=box(n);a=Math.min(a,q.left);b=Math.max(b,q.right);}}}
    return a<b?[a,b]:null;};
  const cols=[...root.querySelectorAll(".en-page,.en-foot>div,.en-sheet>div,.en-hero>div,.en-list-sec,.en-empty,.en-ev,.en-res,.en-verdict,.en-proof,.en-cx,.en-recall,.en-ask")].filter(seen);
  for(const c of cols){if(c.closest(".en-home"))continue;const k=inner(c),g=css(c).gridTemplateColumns.split(" ").map(parseFloat);
    if(g.length>1){
      // Em paisagem, compare as proporções da ilustração e da tarefa.
      if(c.matches(".en-first")){
        const art=box(c.querySelector(".en-card")),choices=box(c.querySelector(".en-starts"));
        if(art.right>choices.left||choices.right>k.right+1)bad.push(["lado","a ilustração e as opções se sobrepõem"]);
      }
      const fraction=c.matches(".en-first")?1/1.4:({reading:.66,turn:.72,word:.86,assemble:.86}[c.dataset.split]||1);
      if(g.length!==2||Math.abs(g[0]-fraction*g[1])>2)bad.push(["lado",`${name(c)}: colunas de ${g.map(Math.round).join(" e ")}`]);continue;}   // As outras grades continuam com metades iguais.
    for(const e of c.children){if(!seen(e)||e.matches(LEFT)||e.closest(".en-long"))continue;if(css(e).display==="grid"&&css(e).gridTemplateColumns.split(" ").length>1)continue;const i=ink(e);if(!i)continue;const l=i[0]-k.left,r=k.right-i[1];if(Math.abs(l-r)>2)bad.push(["lado",`${name(e)}: ${Math.round(l)} à esquerda, ${Math.round(r)} à direita`]);}}
  const page=document.querySelector(".en-page"),main=document.querySelector(".en-main");
  if(page&&!dialog){const p=box(page),m=box(main);if(Math.abs((p.left-m.left)-(m.right-p.right))>2)bad.push(["lado","a coluna não está no centro"]);}
  /* as telas de menu são encostadas à esquerda: cada bloco começa na mesma margem, e nada passa da coluna */
  const home=document.querySelector(".en-home");
  if(home&&!dialog){const k=inner(home),two=css(home).gridTemplateColumns.split(" ").length>1;for(const e of home.children){if(!seen(e)||two&&e.matches(".en-tabs"))continue;if(e.matches(".en-head")&&W>=560&&W>H&&!home.matches(".estudo-home")){
      const title=e.querySelector("h1"),t=title&&ink(title);
      if(!t||Math.abs(t[0]+t[1]-k.left-k.right)>4)bad.push(["lado","título fora do centro"]);
      continue;
    }
    const i=ink(e);if(i&&(Math.abs(i[0]-k.left)>3||i[1]>k.right+1))bad.push(["lado",`${name(e)}: começa a ${Math.round(i[0]-k.left)} da margem`]);}}
  /* 2. texto: cada linha no meio da sua célula, e nenhuma palavra sozinha no fim */
  const blocks=new Set(),walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n;n=walk.nextNode();){if(!n.data.trim()||!seen(n.parentElement))continue;let e=n.parentElement;while(/^inline$|contents/.test(css(e).display)||e.matches(".en-tie"))e=e.parentElement;blocks.add(e);}
  for(const e of blocks){
    if(e.closest("svg,.en-nav,.en-top,.en-tiles:not(:has(.en-chip)),.en-blocks,textarea"))continue;   // svg: letra que faz parte de um desenho
    const words=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
    for(let n;n=w.nextNode();){if(!seen(n.parentElement))continue;for(const m of n.data.matchAll(/\S+/g)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);for(const r of g.getClientRects())if(r.width>1)words.push([r.left,r.right,r.top,r.bottom,m[0]]);}}   // "thirty-seven" pode quebrar no hífen: vale cada pedaço
    const lines=[];for(const q of words){const l=lines.at(-1);if(l&&(q[2]+q[3])/2<l.bottom&&(q[2]+q[3])/2>l.top){l.left=Math.min(l.left,q[0]);l.right=Math.max(l.right,q[1]);l.n+=/[\p{L}\p{N}]/u.test(q[4])?1:0;}else lines.push({left:q[0],right:q[1],top:q[2],bottom:q[3],n:/[\p{L}\p{N}]/u.test(q[4])?1:0,t:q[4]});}
    if(!e.closest(LEFT)&&!e.querySelector(".en-blank,.en-gap")){let c=e.closest(CELL);if(c&&css(c).gridTemplateColumns.split(" ").length>1)c=e;if(c){const k=inner(c),mid=(k.left+k.right)/2,b=e.closest(".en-btn,.en-seg button,.en-link,.en-pair p"),i=b?.querySelector("svg,[aria-hidden]")&&ink([...b.childNodes])||null;for(const l of i?[{left:i[0],right:i[1]}]:lines)if(Math.abs((l.left+l.right)/2-mid)>3){bad.push(["texto",`${name(e)}: ${Math.round((l.left+l.right)/2-mid)} px fora do meio`]);break;}}}
    const [q1,q2]=words.slice(-2),room=inner(e).right-inner(e).left,fit=q2&&q1[1]-q1[0]+q2[1]-q2[0]+8<=room;
    if(fit&&lines.length>1&&lines.length<6&&lines.at(-1).n<2&&words.length>4&&!e.closest(".en-story,.en-table,.en-long"))bad.push(["sozinha",`${name(e)}: “${lines.at(-1).t}”`]);
  }
  /* 3. botões da mesma linha: a mesma largura e a mesma altura */
  const btn=[...root.querySelectorAll("button")].filter(e=>seen(e)&&!e.closest(".en-top,.en-bar,.en-nav,.en-tiles,.en-gloss,.livro-par")),rows=new Map();
  for(const b of btn){const g=b.closest(".en-seg")||b.closest(".en-tools,.en-foot>div")||b.parentElement;(rows.get(g)||rows.set(g,[]).get(g)).push(b);}
  for(const l of rows.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=box(l[i]),b=box(l[j]);if(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4&&(Math.abs(a.width-b.width)>1.5||Math.abs(a.height-b.height)>1.5)){bad.push(["botões",`${name(l[i])} ${Math.round(a.width)}×${Math.round(a.height)} e ${name(l[j])} ${Math.round(b.width)}×${Math.round(b.height)}`]);j=l.length;}}
  for(const s of [...root.querySelectorAll(".en-seg")].filter(seen)){const r=box(s),i=inner(s.parentElement),n=css(s.parentElement).gridTemplateColumns.split(" ").length;if(n<2&&Math.abs(r.width-(i.right-i.left))>2)bad.push(["botões",`seletor de ${Math.round(r.width)} em ${Math.round(i.right-i.left)}`]);}
  /* 4. botão principal: a largura da coluna, sempre na mesma altura */
  for(const e of [...root.querySelectorAll(".en-go")].filter(seen)){const c=e.closest(".en-foot>div,.en-home .en-hero,.en-hero>div,.en-page,.en-sheet>div"),k=inner(e.closest(".en-home .en-hero")||c),r=box(e),want=k.right-k.left;if(e.closest(".en-choice")||H<=760&&e.closest(".en-reportfoot")||H<560&&e.closest(".en-two"))continue;const hero=e.closest(".en-home .en-hero"),tracks=hero?css(hero).gridTemplateColumns.split(" ").map(parseFloat):[];
    if(tracks.length===3&&W>H){
      if(Math.abs(r.width-tracks[2])>2||Math.abs(r.right-k.right)>2)bad.push(["principal","ação fora da coluna direita"]);
      continue;
    }
    if(Math.abs(r.width-want)>2&&!(H<560&&e.closest(".en-hero")))bad.push(["principal",`${name(e)}: ${Math.round(r.width)} de ${Math.round(want)}`]);}
  const nx=document.querySelector(".en-foot #enNext");if(nx&&seen(nx)&&Math.abs(H-box(nx).bottom-16)>1.5&&H>=560)bad.push(["principal",`${name(nx)}: a ${Math.round(H-box(nx).bottom)} px do fim, e não a 16`]);
  /* 5. exercício no meio da altura livre */
  if(document.body.classList.contains("en-focus")&&!dialog&&main.scrollHeight<=main.clientHeight+1&&!document.documentElement.dataset.pen){
    const k=[...page.children].flatMap(e=>css(e).display==="contents"?[...e.children]:[e]).filter(seen).map(box);if(k.length){const m=box(main),t=Math.min(...k.map(r=>r.top))-m.top,b=m.bottom-Math.max(...k.map(r=>r.bottom));const topAligned=page.matches("[data-split=reading],[data-split=catalog],[data-split=episode]");
    if(topAligned?Math.abs(t-parseFloat(css(main).paddingTop))>2:Math.abs(t-b)>12)bad.push(["altura",`${Math.round(t)} px em cima, ${Math.round(b)} embaixo`]);}}
  /* 6. desenho grande: a largura da coluna */
  for(const e of [...root.querySelectorAll(".en-card,.en-hero")].filter(e=>seen(e)&&e.querySelector(".art"))){const c=e.parentElement.closest(".en-recall,.en-ask,.en-proof,.en-cardwrap,.en-storytop,.livro-capa,.en-page"),k=inner(c),two=css(c).gridTemplateColumns.split(" ").length>1;const r=box(e);if(!two&&Math.abs((r.left-k.left)-(k.right-r.right))>2)bad.push(["desenho",`${Math.round(r.width)} de ${Math.round(k.right-k.left)}, fora do meio`]);if(!two&&H>800&&W<800&&k.right-k.left-r.width>2)bad.push(["desenho",`${Math.round(r.width)} de ${Math.round(k.right-k.left)}`]);}
  for(const e of [...root.querySelectorAll(".art.en-noart")].filter(seen)){const r=box(e),c=box(e.closest(".en-card,.en-hero,.en-thumb,.en-mini,.en-face")||e),t=e.firstElementChild&&box(e.firstElementChild);   // cartão só com a palavra: o texto cabe inteiro na faixa, e a faixa no cartão
    if(!t||t.top<r.top-1||t.bottom>r.bottom+1||t.left<r.left-1||t.right>r.right+1||r.top<c.top-1||r.bottom>c.bottom+1||r.left<c.left-1||r.right>c.right+1)bad.push(["cortado",`palavra em ${Math.round(r.width)}×${Math.round(r.height)}`]);}
  for(const e of [...root.querySelectorAll(".art:not(.en-noart)")].filter(seen)){const r=box(e),k=r.width/r.height/(4/3),c=box(e.closest(".en-card,.en-hero,.en-thumb,.en-mini,.en-face")||e);if(Math.abs(k-1)>.03||r.top<c.top-1||r.bottom>c.bottom+1||r.left<c.left-1||r.right>c.right+1)bad.push(["cortado",`desenho ${Math.round(r.width)}×${Math.round(r.height)}`]);}
  // desenho do próximo passo: de ponta a ponta no cartão, ou solto dos lados e em cima, como um quadro; e o menu não o cobre ao abrir a tela
  const hero=document.querySelector(".en-hero"),pic=hero?.querySelector(".art");
  if(pic&&!dialog&&seen(pic)){const a=box(pic),h=inner(hero),g=a.left-h.left;if(g>1&&(g<8||a.top-box(hero).top<8))bad.push(["desenho",`faixa fina de ${Math.round(g)} px ao lado do desenho`]);
    const n=document.querySelector(".en-nav");if(n&&css(n).position==="fixed"&&main.scrollTop===0&&document.querySelector("[data-t=aprender][aria-current=page]")&&parseFloat(css(document.documentElement).fontSize)<17&&a.bottom>box(n).top)bad.push(["menu",`o menu cobre ${Math.round(a.bottom-box(n).top)} px do desenho`]);}
  /* 7. na folha do relato, as duas ações aparecem sem rolar */
  if(dialog?.matches(".en-report"))for(const b of dialog.querySelectorAll("[data-k=guardar],[data-k=fechar]")){const r=box(b);if(r.top<0||r.bottom>H+1)bad.push(["relato",`“${b.textContent}” fora da tela`]);}
  // foco por teclado ou leitor de tela: a linha não fica escondida atrás do título fixo da lista
  if(dialog?.matches(".en-full")){const y=dialog.scrollTop,f=document.activeElement,top=box(dialog.querySelector(".en-sheethead")).bottom;for(const b of [...dialog.querySelectorAll(".en-unitrow")].reverse()){b.focus();if(box(b).top<top-1){bad.push(["menu",`${name(b)} atrás do título`]);break;}}f?.focus({preventScroll:true});dialog.scrollTop=y;}
  /* 8. fim da rolagem livre do menu */
  const nav=document.querySelector(".en-nav");if(nav&&!dialog&&css(nav).position==="fixed"){const y=main.scrollTop;main.scrollTop=1e6;const g=box(nav).top-box(page).bottom;if(g<8)bad.push(["menu",`conteúdo a ${Math.round(g)} px do menu`]);main.scrollTop=y;}
  return bad;
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),all=[],broken=[];let screens=0;
  // Turning the screen moves the menu from the side to the bottom: the page is measured after its frame has the new width.
  const settled=(p,wide)=>p.app.evaluate(async wide=>{const frame=document.querySelector("#englishFrame"),next=()=>new Promise(done=>requestAnimationFrame(done)),until=performance.now()+4000;let last=-1;
    for(;;){await next();const now=frame.getBoundingClientRect().width;if(now===last&&(!wide||now===wide))return;if(performance.now()>until)throw new Error("o quadro do inglês não assentou: "+now);last=now;}},wide);
  const run=async(list,theme)=>{
    const c=await browser.newContext({viewport:{width:384,height:832},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce",colorScheme:theme});
    await c.addInitScript(({theme})=>{localStorage.setItem("lcPrefs",JSON.stringify({appearance:theme}));localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}const v=sessionStorage.getItem("voz");if(v?v==="1":theme==="dark")window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};},{theme});
    const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>broken.push(e.message));await p.goto(EN);
    for(const [n,data,act,fresh,voice] of list){
      if(ONLY&&!ONLY.includes(n))continue;
      const d=fresh||(data&&/vazio|cursos|unidades|mais/.test(n))?X.blank():studied();d.began=true;data?.(d);
      await p.setViewportSize({width:384,height:832});
      await p.evaluate(([s,v])=>{sessionStorage.setItem("seed",s);v?sessionStorage.setItem("voz",String(v)):sessionStorage.removeItem("voz");},[JSON.stringify(d),voice||0]);await p.reload();await p.locator(".en-hero, .en-starts").first().waitFor();
      try{await act?.(p);}catch(e){broken.push(`${n} (${theme}): ${e.message.split("\n")[0]}`);continue;}
      await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(80);
      for(const text of ["normal","extra"]){await p.evaluate(t=>{document.documentElement.dataset.textSize=t;},text);
        for(const [w,h] of VIEWS){await p.setViewportSize({width:w,height:h});await settled(p,w<h&&w<600?w:0);screens++;const tag=`${w}x${h} ${theme} ${text}`;
          for(const [k,t] of await p.evaluate(measure))all.push([k,`${n} ${tag}: ${t}`]);
          if(PHOTOS&&text==="normal"&&(w===384||w===800)&&theme==="light"){fs.mkdirSync(PHOTOS,{recursive:true});await p.screenshot({path:path.join(PHOTOS,`${n}-${w}.png`)});}}}
    }
    await c.close();
  };
  try{const S=[...STATES,...LIVRO],half=S.length>>1;await Promise.all(["light","dark"].flatMap(t=>[run(S.slice(0,half),t),run(S.slice(half),t)]));}finally{await browser.close();}
  const by={};for(const [k] of all)by[k]=(by[k]||0)+1;
  const where=new Set(all.map(([,t])=>t.split(":")[0]));
  console.log(all.map(a=>a.join(" | ")).join("\n"));console.log(broken.join("\n"));
  console.log(`Simetria: ${all.length} desvios em ${where.size} de ${screens} telas medidas. ${Object.entries(by).map(([k,n])=>`${k} ${n}`).join(", ")}`);
  if(process.env.LANCE_SYMMETRY_REPORT)return;
  assert.equal(broken.length,0);assert.equal(all.length,0);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
