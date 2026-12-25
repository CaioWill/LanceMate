// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// As séries em áudio: palavras já ensinadas, significado de cada uma, duração, vozes, perguntas e a pista que se ouve em cada uma.
const assert=require("node:assert/strict");
const {app,C,words,count,known}=require("./english-taught.cjs"),show=process.argv.includes("--mostrar"),ok=t=>console.log("ok "+t),fail=show?console.log:assert.fail;
/* na segunda, a pista é o jeito de falar: todo bilhete termina em "for me", e no episódio 3, antes da revelação, só uma pessoa fala assim */
function forMe(S){
  const says=(c,who)=>c.turns.filter(t=>t.who===who).flatMap(t=>t.lines).map(s=>s.en),notes=S.chapters.slice(0,4).flatMap(c=>c.turns.flatMap(t=>t.lines)).map(s=>s.en).filter(t=>/"It was too /.test(t));
  assert(notes.length>=3,"bilhetes na história: "+notes.length);for(const t of notes)assert.match(t,/\bfor me\b/);
  const who=Object.keys(S.cast).filter(k=>says(S.chapters[2],k).some(t=>/\btoo \w+ for me\b/.test(t)));assert.deepEqual(who,["S"],"quem fala como os bilhetes no episódio 3");
}
/* a pista só vale se a gravação das cinco for sempre a mesma, e se só o Max e a voz do telefone tiverem a mesma voz */
function tape(S){
  const taped=S.chapters.slice(0,5).map(c=>c.turns.filter(t=>t.who==="M").flatMap(t=>t.lines).map(s=>s.en).filter(t=>/^(Good afternoon\. The five|Please watch|Have a good)/.test(t)).slice(0,2).join(" "));
  if(new Set(taped).size!==1)fail("a gravação mudou de um episódio para outro");
  assert.deepEqual(S.cast.V.slice(1,3),S.cast.M.slice(1,3));
}
for(const [n,clue] of [[1,tape],[2,forMe]]){
  const S=app(`raw/english-series-${n}.js`)&&EnglishSeriesData["s"+n],{base,knows}=known(S),used=new Set(),seen=new Set(),course=new Set(EnglishIndex.flatMap(u=>u.words)),mins=[];
  assert.equal(S.chapters.length,6);assert.equal(S.news.length,6);
  S.chapters.forEach((c,i)=>{
    C.script(S,i);const where=S.title+", episódio "+(i+1),all=c.turns.flatMap(t=>t.lines),text=all.map(s=>s.en).join(" ");
    for(const t of c.turns)assert(S.cast[t.who],where+": voz sem dono: "+t.who);
    /* 125 palavras por minuto na velocidade normal, e meio segundo entre as pessoas */
    mins.push((count(text)/125+c.turns.length*.5/60).toFixed(1));
    const out=[...new Set([...words(text),...words(c.title),...c.ask.flatMap(([q,o])=>[...words(q),...o.flatMap(words)])].filter(w=>w!=="oh"&&!knows(w)))],news=S.news[i].flatMap(([w])=>words(w)).filter(w=>!["me","take"].includes(w));
    news.forEach(w=>{seen.add(w);if(knows(w))fail(where+": "+w+" já é do curso");});
    const extra=out.filter(w=>!base(w).some(x=>seen.has(x)));if(extra.length)fail(where+": palavra de fora sem aviso: "+extra);
    assert(news.length<=3,where+": palavras novas demais");
    for(const s of all){
      assert(s.en&&s.pt&&!/[_|]/.test(s.en+s.pt),where+": "+s.en);assert.equal(s.w.map(x=>x.x??x.w).join(""),s.en);
      const left=s.w.filter(x=>x.w&&!x.name).length?s.w.left:0;if(left||s.w.some(x=>x.w&&!x.pt))fail(where+": significados fora de conta ("+left+"): "+s.en);
      for(const x of s.w)if(x.w){used.add(C.low(x.w));if(C.card(x)&&!course.has(x.en)&&!C.maps(S).base[x.en])fail(where+": cartão sem significado: "+x.en);}
      /* o que a voz do aparelho recebe cabe no limite da ponte */
      assert(s.en.length<=300);
    }
    assert(c.ask.length>=3&&c.ask.length<=4,where+": 3 ou 4 perguntas");
    for(const [q,o,why] of c.ask){assert(/\?$/.test(q)&&o.length===3&&new Set(o).size===3&&why,where+": "+q);for(const m of why.matchAll(/\*([^*]+)\*/g))if(!text.includes(m[1].replace(/[.?!]$/,"")))fail(where+": a prova não está no texto: "+m[1]);}
    if(!show)assert(mins[i]>=2&&mins[i]<=4.2,where+": de 2 a 4 minutos, tem "+mins[i]);
  });
  const extra=Object.keys(C.maps(S).from).filter(w=>!used.has(w));assert.deepEqual(extra,[],"forma que não está na série");
  clue(S);
  const longest=S.chapters.flatMap(c=>c.ask).filter(([,o])=>o[0].length>Math.max(o[1].length,o[2].length)).length;
  ok(`${S.title}: ${mins.join(", ")} minutos por episódio; ${S.chapters.flatMap(c=>c.ask).length} perguntas, a certa é a mais comprida em ${longest}`);
}
