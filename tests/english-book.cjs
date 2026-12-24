// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Livro do inglês: palavras já ensinadas, significado de cada uma, tamanho que cresce, perguntas com uma resposta só.
const assert=require("node:assert/strict");
const {app,C,words,count,known}=require("./english-taught.cjs"),show=process.argv.includes("--mostrar"),ok=t=>console.log("ok "+t);
/* arquivo, capítulos, menor e maior número de palavras por capítulo */
for(const [file,CH,MIN,MAX] of [["raw/english-book-1.js",8,120,250],["raw/english-book-2.js",10,250,400],["raw/english-book-3.js",12,400,600]].filter(([f])=>!process.env.LIVRO||f.includes("book-"+process.env.LIVRO))){
  const book=app(file),{base,knows}=known(book),sizes=[],seen=new Set(),used=new Set(),course=new Set(EnglishIndex.flatMap(u=>u.words));
  if(!show){assert.equal(book.chapters.length,CH);assert.equal(book.news.length,CH);}
  book.chapters.forEach((c,i)=>{
    C.chapter(book,i);const where="capítulo "+(i+1),all=c.pars.flat(),text=all.map(s=>s.en).join(" ");
    const n=count(text);sizes.push(n);
    const out=[...new Set([...words(text),...words(c.title),...c.ask.flatMap(([q,o])=>[...words(q),...o.flatMap(words)])].filter(w=>!knows(w)))];
    const news=book.news[i].map(([w])=>C.low(w));news.forEach(w=>seen.add(w));
    const extra=out.filter(w=>!base(w).some(x=>seen.has(x)));
    if(show)console.log(where,n,"palavras; novas:",news.join(", "),"| de fora no capítulo:",out.join(", "),extra.length?"| SEM AVISO: "+extra.join(", "):"");
    else{assert.deepEqual(extra,[],where+": palavra de fora sem aviso");assert(book.news[i].length<=(MAX>400?4:2),where+": palavras novas demais");}
    for(const w of news)assert(!show&&knows(w)?false:true,where+": "+w+" já é do curso");
    for(const s of all){
      assert(s.en&&s.pt,where+": frase sem tradução: "+s.en);assert(!/[_|]/.test(s.en+s.pt),"marca solta: "+s.en);assert.equal(s.w.map(x=>x.x??x.w).join(""),s.en);
      /* um significado para cada palavra, nem mais nem menos */
      const left=s.w.filter(x=>x.w&&!x.name).length?s.w.left:0;
      if(left||s.w.some(x=>x.w&&!x.pt))(show?console.log:assert.fail)(where+": significados fora de conta ("+left+"): "+s.en);
      for(const x of s.w)if(x.w){used.add(C.low(x.w));if(C.card(x)&&!course.has(x.en)&&!C.maps(book).base[x.en])(show?console.log:assert.fail)(where+": cartão sem significado: "+x.en);}
    }
    assert(c.ask.length>=3&&c.ask.length<=4,where+": 3 ou 4 perguntas");
    for(const [q,o,why] of c.ask){(show?(v,t)=>v||console.log("REVER "+t):assert)(/(\?”?|…)$/.test(q)&&o.length===3&&new Set(o).size===3&&why,where+": "+q);
      /* a prova citada é mesmo do texto */
      if(!/[à-ú]/i.test(why))for(const m of why.matchAll(/\*([^*]+)\*/g))for(const s of m[1].replace(/[“”]/g,"").split(/(?<=[.?!])\s+/))if(!text.replace(/[“”]/g,"").includes(s.replace(/[.?!]$/,"")))(show?console.log:assert.fail)(where+": a prova não está no texto: "+s);}
  });
  const extraForms=Object.keys(C.maps(book).from).filter(w=>!used.has(w));assert.deepEqual(extraForms,[],"forma que não está no livro");
  if(!show){for(let i=1;i<CH;i++)assert(sizes[i]>=sizes[i-1]*(CH===8?1:.92),"os capítulos crescem aos poucos: "+sizes);assert(sizes[0]>=MIN&&sizes[CH-1]<=MAX,`de ${MIN} a ${MAX} palavras: `+sizes);}
  ok(book.title+": "+sizes.join(", ")+" palavras por capítulo");
}
