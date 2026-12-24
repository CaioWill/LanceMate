// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Conteúdo de cada unidade: quantidade, revisão das palavras, repetição, desenho e respostas aceitas.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const raw=path.join(__dirname,"../app/raw"),T=(require("../app/raw/english-skills.js"),require("../app/core/english-tutor.js")),C=require("../app/core/english-coach.js"),Art=require("../app/raw/english-art.js"),B=require("../app/raw/english-points.js"),Index=require("../app/raw/english-index.js");
const rank=f=>+f.match(/\d+/)+(/-c\d/.test(f)?0:100),easy=u=>u.id[0]==="c",far=u=>+u.id>22,farther=u=>+u.id>34;   // Começo (c1 a c12) vem antes de Seguinte (1 a 12)
const files=fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)).sort((a,b)=>rank(a)-rank(b));
for(const f of fs.readdirSync(raw).filter(f=>/^english-art-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const units=files.map(f=>require(path.join(raw,f))),all=units.flatMap(u=>u.S),errors=[],Gloss=require("../app/raw/english-gloss.js");
const need=(ok,msg)=>{if(!ok)errors.push(msg);};
T.setup(B.words,[...units.flatMap(B.sentences),...B.R]);
/* desenho com número errado some da tela sem avisar: nenhum traço pode ter NaN, undefined ou cor no lugar de posição */
for(const id of Art.ids){const m=Art.svg(id,"").match(/NaN|undefined|(?:fill|stroke)=""| d="[^"]*#[^"]*"/);need(!m,"desenho "+id+": traço quebrado ("+m?.[0]+")");}
const words=new Set();
units.forEach((u,i)=>{
  const n="unidade "+u.id;
  need(u.W.length===25,n+": precisa de 25 palavras, tem "+u.W.length);
  need(u.S.length===100,n+": precisa de 100 frases, tem "+u.S.length);
  need(u.CHECK.length>=6,n+": checagem com menos de 6 perguntas");
  for(const k of "ABCDE")need(u.S.filter(s=>s.serie===k).length===20,n+": série "+k+" sem 20 frases");
  for(const w of u.W){
    const c=x=>u.S.filter(s=>x.includes(s.serie)&&w.re.test(s.model.toLowerCase())).length;
    need(!words.has(w.en),n+": palavra repetida entre unidades: "+w.en);words.add(w.en);
    need(c("ABC")>=3,n+": "+w.en+" aparece "+c("ABC")+" vezes em A, B e C (mínimo 3)");
    need(c("DE")>=1,n+": "+w.en+" não volta em D ou E");
    need(Art.ids.includes(w.id),n+": sem desenho para "+w.id);
    need(u.S.some(s=>s.w.includes(w.id)&&s.model.split(" ").length<=11),n+": "+w.en+" sem frase curta de exemplo");
  }
  // palavra opcional não pode aparecer duas vezes na mesma resposta: "is now a teacher now"
  for(const s of u.S)for(const e of T.expand(s.en)){
    const t=T.tokens(e),twice=t.find((w,i)=>/^(now|today|nowadays|only|just|already|before|long|yet|still)$/.test(w)&&t.indexOf(w)!==i);
    need(!twice&&!/\b(?!had had\b)(\w+) \1\b/i.test(e),n+": "+s.id+" repete "+twice+": "+e);
  }
  const q=u.S.filter(s=>/\?$/.test(s.model)).length,neg=u.S.filter(s=>/\b(não|nunca|ninguém|nada|nenhum)\b/i.test(s.pt)).length;
  need(q>=15,n+": só "+q+" perguntas");need(neg>=(easy(u)?10:12),n+": só "+neg+" negativas");
  for(const s of [...u.S,...(i?[]:B.R)]){
    need(/[.?!]$/.test(s.pt)&&/[.?!]$/.test(s.model),n+": frase "+s.id+" sem pontuação");
    need((s.pt.endsWith("?"))===(s.model.endsWith("?")),n+": frase "+s.id+" pergunta de um lado só");
    for(const p of T.expand(s.en))if(T.analyze(p,s).state!=="certa")errors.push(n+": o corretor recusa a própria resposta: "+p);
  }
});
// índice, teoria e pontos: o que a tela mostra precisa bater com o conteúdo
need(Index.length===units.length,"índice com quantidade diferente de unidades");
units.forEach((u,i)=>{const x=Index[i]||{};need(x.id===u.id&&x.title===u.title&&x.sub===u.sub&&(x.words||[]).join()===u.W.map(w=>w.id).join(),"índice diferente da unidade "+u.id);
  need(u.TH.length===6&&u.TH.every((b,k)=>k===4||b.length),"unidade "+u.id+": teoria sem os seis passos");
  for(const c of u.CHECK)need((B.P[c.p]||B.words.some(w=>"w:"+w.id===c.p))&&c.o[c.a]&&c.why,"unidade "+u.id+": pergunta sem ponto ou resposta: "+c.q);
  need(new Set(u.CHECK.map(c=>c.a)).size>1,"unidade "+u.id+": a resposta certa está sempre no mesmo lugar");});
for(const p in B.P){const x=B.P[p];need(x.n&&x.r&&x.alt&&x.bad&&x.ok,"ponto incompleto: "+p);need(B.R.filter(s=>s.p===p&&s.lv!=="c").length>=4,"ponto com pouco reforço: "+p);if(x.c)need(x.c.r&&x.c.alt&&x.c.bad&&x.c.ok,"ponto do Começo incompleto: "+p);}
for(const s of B.R)need(B.P[s.p],"reforço de ponto que não existe: "+s.p);
/* ---------- ouvir e ler ---------- */
// palavras que um aluno A1 já conhece antes da unidade 1; as outras precisam ter aparecido no curso ou estar em "palavras novas"
const KNOWS=new Set("laura hugo alice toby costa mr but only second month name number time water hospital visit sit smile forget hello ouch four all right dog biscuit nina theo duarte rosa alba clara elena reis ivo run aunt boy girl fall word black white hundred thirty forty fifty end monday tuesday wednesday thursday friday saturday sunday shirt hair".split(" "));
const base=w=>T.form(w)?.b||w.replace(/'s$/,"").replace(/s$/,""),flat=t=>t.replace(/_/g,"");
const wordsOf=t=>[...t.matchAll(/_([^_]+)_|([\p{L}\d]+(?:[’'-][\p{L}\d]+)*)/gu)].map(m=>(m[1]||m[2]).toLowerCase().replace(/’/g,"'"));
const met=new Set(KNOWS);for(const s of B.R.filter(s=>s.lv!=="c"))for(const w of T.tokens(s.en.replace(/[{}|]/g," ")))met.add(base(w));
const explained=(w,u)=>{const G=Gloss,at=x=>u.T.G?.[x]||G[x];return at(w)||at(w.replace(/'s$/,""))||T.form(w)&&at(T.form(w).b)||/ /.test(w)&&T.form(w.split(" ")[0])&&at([T.form(w.split(" ")[0]).b,...w.split(" ").slice(1)].join(" "))||u.T.news.some(([n])=>n===w||n===T.form(w)?.b)||[u].some(v=>v.W.some(c=>new RegExp("^(?:"+c.re.source+")$").test(w)))||[["ies","y"],["es",""],["s",""],["er",""],["er","e"],["est",""],["est","e"],["ly",""]].concat([["ier","y"],["iest","y"]]).some(([a,b])=>w.endsWith(a)&&at(w.slice(0,-a.length)+b))||/(.)\1e(r|st)$/.test(w)&&at(w.replace(/(.)\1e(r|st)$/,"$1"));};
for(const u of units){
  const n="unidade "+u.id;
  if(!far(u))need(u.L.length===6&&u.H.length===4,n+": Ouvir precisa de 6 ditados e 4 escolhas");
  else{                                        // da 23 em diante: trechos inteiros, com pergunta sobre o sentido
    const talk=u.H.filter(h=>h.say),size=h=>h.say.split(/\s+/).length;
    need(u.L.length===4&&u.H.length===6&&talk.length===4,n+": Ouvir precisa de 4 ditados, 2 escolhas e 4 trechos");
    for(const h of talk){need(size(h)>=(farther(u)?55:30)&&size(h)<=(farther(u)?130:70),n+": trecho com "+size(h)+" palavras: "+h.say.slice(0,40));need(/\?$/.test(h.q)&&/[.!?”]$/.test(h.pt)&&!/[_{}]/.test(h.say),n+": trecho incompleto: "+h.q);
      need(!h.o.some(o=>o.length>12&&h.say.includes(o)),n+": a resposta do trecho é cópia do que foi dito: "+h.q);}
    const F=u.T.F;need(F&&F.pt&&F.points.length>=2&&F.points.length<=4&&F.model,n+": sem escrita livre");
    if(F){const r=C.free(F.model,F),e=C.free("I like my house. It is big.",F);need(r.points.every(p=>p.ok)&&!r.few&&!r.slips.length&&r.n<=(F.max||4)+(farther(u)?4:0),n+": o exemplo da escrita livre não cumpre o pedido: "+JSON.stringify(r));need(e.points.some(p=>!p.ok),n+": a escrita livre aceita qualquer texto");for(const [t,re,ex] of F.points)need(t&&new RegExp(re).test(" "+T.tokens(ex).join(" ")+" ")||new RegExp(re).test(" "+ex.toLowerCase()+" "),n+": o exemplo do ponto não serve: "+ex);}
  }
  for(const s of u.L){need(s.som,n+": ditado sem dica de som: "+s.model);need(T.analyze(T.natural(s.model),{...s,en:s.model}).state==="certa",n+": o ditado recusa a própria frase falada: "+T.natural(s.model));need(T.heard(T.natural(s.model),s.model).every(w=>w.ok),n+": marca palavra que não faltou: "+s.model);}
  for(const h of u.H)need(h.o.length===3&&new Set(h.o).size===3&&h.pt&&h.why&&(B.P[h.p]||B.words.some(w=>"w:"+w.id===h.p)),n+": escolha incompleta: "+h.o[0]);
  for(const s of [...u.L,...u.S])for(const w of T.tokens(s.en.replace(/[{}|]/g," ")))met.add(base(w));
  if(!u.T){errors.push(n+": sem história");continue;}
  const all=u.T.text.flat(),size=wordsOf(all.map(x=>flat(x[0])).join(" ")).length,news=u.T.news.flatMap(([w])=>w.split(" ")).map(base);
  need(easy(u)?size>=45&&size<=130:farther(u)?size>=500&&size<=800:far(u)?size>=350&&size<=500:size>=120&&size<=200,n+": história com "+size+" palavras");need(u.T.news.length>=3&&u.T.news.length<=(far(u)?14:8),n+": palavras novas: "+u.T.news.length);
  need(Art.has(u.T.art),n+": história sem desenho");need(all.every(([a,b])=>/[.?!”]$/.test(a)&&/[.?!”]$/.test(b)),n+": frase da história sem pontuação ou sem tradução");
  for(const [en] of all){for(const w of wordsOf(en))need(explained(w,u),n+": história sem significado para "+w);
    if(!far(u))for(const w of T.tokens(flat(en)))need(met.has(base(w))||met.has(w)||[["ier","y"],["er",""],["er","e"],["iest","y"],["est",""]].some(([a,b])=>w.endsWith(a)&&met.has(w.slice(0,-a.length)+b))||news.includes(base(w)),n+": palavra que o aluno nunca viu e não foi explicada: "+w);}
  for(const w of news)met.add(w);
  for(const [w] of u.T.news)need(all.some(([en])=>wordsOf(flat(en)).some(x=>x===w||base(x)===base(w)||w.includes(" "))),n+": palavra nova que não está na história: "+w);
  need(u.T.ask.length===3,n+": a história precisa de 3 perguntas de escolha e uma escrita");
  if(u.id[0]==="c")need([...u.T.ask.map(a=>a.pt),u.T.Q.qpt].every(t=>/\?$/.test(t||"")),n+": no Começo, toda pergunta da história tem tradução");
  for(const a of u.T.ask){need(a.o.length===3&&a.why&&(B.P[a.p]||B.words.some(w=>"w:"+w.id===a.p)),n+": pergunta incompleta: "+a.q);}
  const Q=u.T.Q;need(Q.q&&Q.start&&Q.pt&&Q.model.toLowerCase().startsWith(Q.start.toLowerCase().split(" ")[0])||T.expand(Q.en).some(e=>e.startsWith(Q.start)),n+": pergunta escrita sem começo que sirva");
  need(new Set(T.expand(Q.en)).size>=8,n+": a pergunta escrita aceita poucas respostas");
}
/* ---------- Começo: frase curta e só com o que já foi ensinado ---------- */
// palavrinhas de cada unidade: aparecem na teoria dela, ou são nomes. O resto vem dos cartões ou da nota da própria frase.
const LITTLE={c1:"i you he she it we they am is are not a an the my your and or but who where why at very yes no good nina theo rosa biscuit laura hugo alice toby",
  c2:"this that these those what in on",
  c3:"one two three four five six seven eight nine ten o'clock at it how many when time",
  c4:"have has his her our their name",
  c5:"every with after before to for english well",
  c6:"do does me him us them no",
  c7:"there any some near of",
  c8:"can bike",
  c9:"doing",
  c10:"was were did today's",
  c11:"had fell",
  c12:"going"};
{
  const got=new Set(),has=w=>got.has(w)||got.has(base(w))||[["ies","y"],["es",""],["s",""]].some(([a,b])=>w.endsWith(a)&&got.has(w.slice(0,-a.length)+b));
  for(const u of units.filter(easy)){
    const n="unidade "+u.id;need(LITTLE[u.id],n+": sem a lista de palavrinhas");for(const w of (LITTLE[u.id]||"").split(" "))got.add(w);
    for(const w of u.W)for(const t of w.en.split(" "))got.add(t);
    const taught=new Set(u.W.map(w=>w.id));
    for(const s of [...u.S,...u.L,u.T.Q,...B.R.filter(r=>r.id.startsWith(u.id+"."))]){
      const size=s.model.split(" ").length;need(size>=2&&size<=7,n+": "+s.id+" com "+size+" palavras: "+s.model);
      const hint=new Set(T.tokens((s.nota||"").split(";").map(x=>x.split("=")[1]||x.match(/use (.+)/)?.[1]||"").join(" ")).flatMap(w=>[w,base(w)]));
      for(const w of T.tokens(s.model))need(has(w)||u.W.some(c=>new RegExp("^(?:"+c.re.source+")$").test(w))||units.filter(easy).slice(0,units.indexOf(u)).some(v=>v.W.some(c=>new RegExp("^(?:"+c.re.source+")$").test(w)))||hint.has(w)||hint.has(base(w)),n+": "+s.id+" usa palavra não ensinada: "+w+" ("+s.model+")");
    }
    const talk=JSON.stringify([u.TH,u.CHECK.map(c=>[c.q,c.why])]);for(const t of talk.match(/\b(particípio|infinitivo|auxiliar(es)?|pronomes?|preposi[çc][ãõ]\w+|artigos?|adjetivos?|advérbios?|sujeito|gerúndio|substantivos?|predicado|presente simples|conjuga\w+)\b/gi)||[])errors.push(n+": termo técnico na teoria: "+t);
  }
}
// a certa de cada pergunta de história, escrita à parte e lida contra o texto: a tela dá por certa a primeira da lista
const KEY=require("fs").readFileSync(require("path").join(__dirname,"english-story-key.txt"),"utf8").trim().split("\n").map(l=>l.split("|")),asks=units.flatMap(u=>u.T.ask);
need(KEY.length===asks.length,"perguntas de história sem a certa anotada");for(const [id,q,right] of KEY){const a=asks.find(a=>a.id===id);need(a&&a.q===q&&a.o[a.a]===right,`história ${id}: “${q}” dá por certa “${a&&a.o[a.a]}”, e a certa é “${right}”`);}
const Level=require("../app/raw/english-level.js");for(const u of units){const x=Level[u.id];need(x&&x.q&&new Set(x.o).size===3,"teste de nível sem pergunta para a unidade "+u.id);if(x)need(x.o.every(o=>/[.?!]$/.test(o)),"teste de nível sem pontuação: "+u.id);}
// nenhum texto pode chegar ao aluno com asterisco solto (mesma conversão de english-app.js)
const plain=t=>t.replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\*([^*]+)\*/g,"$1");
const walk=(x,w)=>{if(typeof x==="string")need(!plain(x).includes("*"),w+": asterisco solto: "+x.slice(0,60));else if(x&&typeof x==="object"&&!(x instanceof RegExp))for(const v of Object.values(x))walk(v,w);};
for(const u of units)walk(u,"unidade "+u.id);walk(B.P,"pontos");
const seen=new Map();for(const s of units.flatMap(B.sentences)){need(!seen.has(s.pt),"frase repetida: "+s.pt);seen.set(s.pt,1);}
const alone=all.filter(s=>new Set(T.expand(s.en)).size===1).length;
console.log("Conteúdo do inglês: "+units.length+" unidades, "+all.length+" frases, "+words.size+" palavras, "+alone+" frases com uma só resposta aceita.");
if(errors.length){console.error(errors.slice(0,60).join("\n"));process.exitCode=1;}
