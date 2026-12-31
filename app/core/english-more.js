/* SPDX-License-Identifier: AGPL-3.0-only */
/* Palavras mais usadas: conjuntos de 25, abertos a qualquer momento, ligados às unidades, sem prender a trilha.
   Leitura e prática de vocabulário usam os mesmos IDs dos cartões e frases; cartão, frase, revisão e correção são os do curso (english-app.js).
   A palavra leva o conjunto no nome ("m1:include"), e a frase dela também ("m1.S1"). */
(function(root){
"use strict";
const SETS=root.EnglishMoreSets||[],ready={},num=id=>+id.slice(1);
/* palavra | português | pedaço | formas | nota da palavra | outros sentidos, com ; | frase em português | dica | respostas aceitas */
function add(id,text,scene){
  if(ready[id])return ready[id];
  const words=[],S=[];
  text.trim().split("\n").forEach((line,i)=>{
    const [w,pt,col,forms,care,alt,say,nota,...en]=line.split("|"),wid=id+":"+w,all=en.join("|");
    const s={id:`${id}.S${i+1}`,unit:id,serie:"M",n:i+1,pt:say,nota,en:all,model:root.EnglishPoints.first(all),w:[wid]};
    S.push(s);words.push({id:wid,unit:id,en:w.replace(/-/g," "),pt,col,care,alt:alt.split(";").map(x=>x.trim()).filter(Boolean),syn:[],re:new RegExp(`\\b(?:${forms.replace(/\//g,"|")})\\b`,"i"),s});
  });
  return ready[id]={id,words,S,scene};
}
const setOf=wid=>/^m\d+(?=:)/.exec(wid||"")?.[0]||"",has=id=>/^m\d+$/.test(id||"")&&num(id)>=1&&num(id)<=SETS.length;
const from=id=>SETS.slice(0,num(id)-1).reduce((n,[x])=>n+x,1),range=id=>`${from(id)} a ${from(id)+SETS[num(id)-1][0]-1}`,tema=id=>SETS[num(id)-1]?.[2]||"",unit=id=>SETS[num(id)-1]?.[3]||"",name=id=>has(id)?tema(id)||"Palavras "+range(id):"";
const list=()=>Object.values(ready),TITLE="Palavras mais usadas",total=SETS.reduce((n,[x])=>n+x,0);
// Na escolha do cartão, o trecho do conjunto dá uma pista de uso. Guardamos
// as formas reais (por exemplo, grapes) e as lacunas para verbos separáveis.
function expression(w){
  const parts=[];let answer;
  let pos=0;
  for(const match of w.col.matchAll(new RegExp(w.re.source,"gi"))){
    // A segunda ocorrência de "as" em "as good as" é outra lacuna.
    // Já "so" sozinho no final de "so far, so good" não é "so far".
    if(answer&&match[0].toLowerCase()!==answer.toLowerCase())continue;
    answer=answer||match[0];
    parts.push(w.col.slice(pos,match.index));
    pos=match.index+match[0].length;
  }
  if(answer)return {parts:[...parts,w.col.slice(pos)],answer};
  // "pay me back", "talk him into going" e "tell the twins apart".
  const pair=w.en.split(" ");
  if(pair.length!==2)return null;
  const m=w.col.match(new RegExp("^("+pair[0]+")( .+? )("+pair[1]+")\\b(.*)$","i"));
  return m?{parts:["",m[2],m[4]],answer:w.en}:null;
}
const title=id=>typeof SETS[num(id)-1][5]==="string"?SETS[num(id)-1][5]:name(id);
root.EnglishMore={add,setOf,has,name,expression,loaded:id=>Boolean(ready[id]),file:id=>`english-more-${num(id)}.js`,art:id=>SETS[num(id)-1]?.[4]?`english-more-art-${num(id)}.js`:"",words:()=>list().flatMap(m=>m.words),sentences:()=>list().flatMap(m=>m.S),attach(h){
  const {ic,go,wide,top}=h,ids=SETS.map((_,i)=>"m"+(i+1)).sort((a,b)=>!tema(a)-!tema(b)),linked=ids.filter(unit),V=()=>h.view()?.k==="mais"?h.view():null;
  /* quanto já fez, contando também o conjunto que não está aberto */
  function count(){
    const c={};for(const [id,o] of Object.entries(h.D().cards)){const m=setOf(id);if(m&&o.lv>0)(c[m]=c[m]||{w:0,s:0}).w++;}
    for(const id of Object.keys(h.D().M.done)){const [,m,i]=/^(m\d+)\.S([1-9]\d*)$/.exec(id)||[];if(has(m)&&+i<=SETS[num(m)-1][0])(c[m]=c[m]||{w:0,s:0}).s++;}
    return id=>{const o=c[id]||{w:0,s:0},n=SETS[num(id)-1][0];return {...o,n,v:(Math.min(n,o.w)+o.s)/(2*n)};};
  }
  const card=()=>{if(!SETS.length)return "";const at=count(),seen=ids.reduce((n,id)=>n+at(id).w,0);
    return `<section class="en-list-sec"><button class="en-pick" data-a="mais"><span class="en-startic">${ic("page")}</span><span><b>${TITLE}</b><span class="en-sm">${seen?`Você já viu ${seen} de ${total}.`:`${total.toLocaleString("pt-BR")} palavras para praticar nas unidades, como banana e escova de dentes.`}</span></span>${ic("go")}</button></section>`;};
  function all(){
    const at=count(),now=ids.find(id=>at(id).v>0&&at(id).v<1)||ids.find(id=>at(id).v<1)||ids[0];
    return [`${top("Cartões e frases das unidades",TITLE)}<ol class="en-path">${ids.map(id=>{const o=at(id);return `<li><button class="en-step ${o.v>=1?"en-done":id===now?"en-now":""}" data-a="maisum" data-u="${id}">${h.ring(o.v,o.v>=1?ic("check"):tema(id)?ic("cards"):num(id))}${tema(id)?`<b>${tema(id)}</b>`:`<b lang="en">${h.esc(SETS[num(id)-1][1])}…</b>`}<span class="en-sm">${o.v>=1?"pronto":o.w||o.s?progress(o):tema(id)?`${o.n} palavras`:""}</span>${ic("go")}</button></li>`;}).join("")}</ol>`,
      go("maisum",ids.some(id=>at(id).v)?tema(now)?`Continuar em ${tema(now)}`:`Continuar no conjunto ${num(now)}`:"Começar",`data-u="${now}"`),"",ids.reduce((n,id)=>n+at(id).v,0)/ids.length];
  }
  const progress=o=>`${o.w} de ${o.n} cartões · ${o.s} de ${o.n} frases`;
  // A pergunta de compreensão não dá crédito por um cartão ou por uma frase.
  const options=m=>num(m.id)%2?[m.scene[3],m.scene[2]]:m.scene.slice(2,4);
  // Só os dois termos selecionados na edição da história abrem cartões.
  // Usa a grafia do texto, inclusive em expressões de mais de uma palavra.
  function passage(m){
    const words=m.words.filter(w=>m.scene.slice(2,4).includes(w.en));
    const re=new RegExp("\\b("+words.map(w=>w.en).join("|")+")\\b","gi");
    return m.scene[0].split(re).map((chunk,i)=>{
      if(i%2===0)return h.esc(chunk);
      const w=words.find(w=>w.en===chunk.toLowerCase());
      return `<button class="en-w en-t" data-a="open" data-w="${h.esc(w.id)}">${h.esc(chunk)}</button>`;
    }).join("");
  }
  function reading(m){
    const [text,q,answer,,why]=m.scene,v=V();
    const buttons=options(m).map((w,i)=>{
      const marked=v.pick===w;
      return `<button class="en-opt${marked?w===answer?" y":" n":""}" data-a="maisresposta" data-i="${i}" aria-pressed="${marked}"><span lang="en">${h.esc(h.named(w))}</span>${marked?ic(w===answer?"check":"x"):""}</button>`;
    });
    const feedback=v.pick?`<div class="en-note" role="status"><b>${v.pick===answer?"Isso!":"Leia de novo."}</b> ${h.esc(why)}</div>`:"";
    return [`${top("Leitura curta",h.esc(title(m.id)))}<p class="en-livre" lang="en">${passage(m)}</p>${h.audio(text)}<div class="en-quiz"><b>${h.esc(q)}</b><div class="en-opts${options(m).some(x=>x.length>10)?" en-list":""}" role="group" aria-label="${h.esc(q)}">${buttons.join("")}</div>${feedback}</div>`,
      go("maiscena","Praticar as duas palavras"),"",count()(m.id).v];
  }
  function one(){
    const m=ready[V().n],o=count()(m.id),due=h.due(m.words.map(w=>w.id)).length;
    if(V().reading&&m.scene)return reading(m);
    const story=m.scene?wide("maisler","Ler uma história curta","page"):"";
    const practice=o.w<o.n&&pending(m).length?wide("maispratica","Usar os cartões em frases","pen"):"";
    const say=!o.w?"":o.w<o.n?`Você já viu ${o.w} de ${o.n}. `:`As ${o.n} já foram vistas. `,write=(main)=>main?go("maisfrases",o.s<o.n?"Escrever as frases":"Escrever de novo"):wide("maisfrases",`Escrever as frases: ${o.s}&nbsp;de&nbsp;${o.n}`,"pen");
    return [`${top(tema(m.id)?"Palavras do dia a dia":"Conjunto "+num(m.id),name(m.id))}<p class="en-mut">${say}Toque em uma palavra para ver o cartão.</p>${story}${practice}${o.w<o.n||due?write():""}<div class="en-grid en-names">${m.words.map(w=>h.tile(w.id)).join("")}</div>`,
      o.w<o.n?go("maisnovas","Aprender palavras novas"):due?go("maisrever","Rever os cartões deste conjunto"):write(1),"",o.v];
  }
  const open=(n,from)=>{h.setView({k:"mais",n,...(from?{from}:{})});},mine=()=>ready[V().n],begin=(title,items,set)=>h.begin(title,items,set,V().from);
  // A fila de cartões e a oferta de fim da unidade têm critérios diferentes.
  const about=(id,at)=>{const o=at(id);return {id,name:name(id),story:SETS[num(id)-1][5]?title(id):"",seen:o.w,...o,progress:progress(o)};};
  function inUnit(u){const at=count();return linked.filter(id=>unit(id)===u).map(id=>about(id,at));}
  function due(units){
    const at=count(),ids=linked.filter(id=>units.includes(unit(id))).sort((a,b)=>units.indexOf(unit(a))-units.indexOf(unit(b)));
    const id=ids.find(id=>at(id).w<at(id).n);return id?about(id,at):null;
  }
  const pending=m=>m.words.filter(w=>h.allowed?.(w.s)!==false&&h.D().cards[w.id]?.lv>0&&!h.D().M.done[w.s.id]);
  // O índice não traz os pares. Carregamos apenas conjuntos com cartões vistos
  // e conferimos se a frase de cada cartão está pendente.
  async function extra(u,avoid){
    for(const o of inUnit(u)){
      if(!o.w||o.s===o.n)continue;
      try{await h.load(o.id);}catch{continue;} // Sem o arquivo opcional, a série ainda funciona.
      const w=pending(ready[o.id]).find(w=>!avoid.includes(w.s.id));
      if(w)return {k:"new",id:w.s.id,extra:1};
    }
  }
  function practice(m,words,from){
    const items=words.filter(w=>h.allowed?.(w.s)!==false).slice(0,5).map((w,i)=>({k:"new",id:w.s.id,...(i%2&&h.hear()?{m:"ouvir"}:{})}));
    if(items.length)h.begin(name(m.id),items,m.id,from);else h.note?.("Estude os cartões desta leitura primeiro.");
  }
  function followup(Z){
    if(!Z.res.some(x=>x.card))return "";
    const ids=new Set(Z.res.filter(x=>x.card).map(x=>x.id));
    const m=[...new Set([...ids].map(setOf))].map(id=>ready[id]).find(m=>m&&pending(m).some(w=>ids.has(w.id)));
    return m?wide("maisusar","Usar em frases","pen",`data-s="${m.id}"`):"";
  }
  /* os nomes dos cartões de um conjunto que ainda não foi aberto não são conhecidos: quem chama abre o conjunto antes */
  const fresh=id=>(ready[id]?.words||[]).map(w=>w.id).filter(id=>!h.lv(id));
  const todo=()=>{const at=count(),id=ids.find(id=>at(id).v>0&&at(id).v<1)||ids.find(id=>at(id).v<1);return id?about(id,at):null;};
  return {total:SETS.reduce((n,s)=>n+s[0],0),card,todo,inUnit,due,fresh,extra,followup,screen:()=>V().n?one():all(),key:()=>V().reading?V().n+".ler":V().n||"",exit:()=>{if(!V()?.n)return false;if(V().reading&&!V().direct){open(V().n,V().from);return true;}h.setView(V().from?null:{k:"mais"});return true;},act:{
    mais:()=>h.setView({k:"mais"}),maisum:b=>h.load(b.dataset.u).then(()=>open(b.dataset.u)),maisunidade:b=>h.load(b.dataset.s).then(()=>open(b.dataset.s,"unidade")),
    maisleitura:b=>h.load(b.dataset.s).then(()=>h.setView({k:"mais",n:b.dataset.s,from:"unidade",reading:true,direct:true})),
    maisler:()=>{V().reading=true;},
    maisresposta:b=>{V().pick=options(mine())[+b.dataset.i];},
    maiscena:()=>{const m=mine(),targets=m.scene.slice(2,4);practice(m,m.words.filter(w=>targets.includes(w.en)),V().from);},
    maispratica:()=>practice(mine(),pending(mine()),V().from),
    maisusar:b=>{
      const m=ready[b.dataset.s],Z=h.D().ses,ids=new Set(Z.res.filter(x=>x.card).map(x=>x.id));
      practice(m,pending(m).filter(w=>ids.has(w.id)),Z.from||(!Z.set?"unidade":undefined));
    },
    maisnovas:()=>{const m=mine(),l=m.words.map(w=>w.id),old=h.due(l).slice(0,3);begin(name(m.id),[...l.filter(id=>!h.lv(id)).slice(0,5),...old].map(id=>({k:"card",id})),m.id);},
    maisrever:()=>{const m=mine();begin(name(m.id),h.due(m.words.map(w=>w.id)).slice(0,8).map(id=>({k:"card",id})),m.id);},
    maisfrases:()=>{const m=mine(),D=h.D(),left=m.S.filter(s=>h.allowed?.(s)!==false&&!D.M.done[s.id]),l=left.length?left:m.S.filter(s=>D.M.done[s.id]).sort((a,b)=>D.M.done[a.id].ts-D.M.done[b.id].ts);if(!l.length)return h.note?.("Aprenda as palavras e a regra antes de escrever estas frases.");begin(name(m.id),l.slice(0,D.size).map(s=>({k:"new",id:s.id})),m.id);}
  }};
}};
if(typeof module!=="undefined")module.exports=root.EnglishMore;
})(typeof window!=="undefined"?window:globalThis);
