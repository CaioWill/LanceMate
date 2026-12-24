// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O que o aluno já viu até uma unidade: usado pelas provas dos livros e da série.
const path=require("node:path");
global.window=global;const app=f=>require(path.join(__dirname,"../app",f));
for(const f of ["core/english-tutor.js","raw/english-skills.js","raw/english-index.js"])app(f);
for(const u of EnglishIndex)app("raw/english-lesson-"+u.id+".js");
app("raw/english-points.js");
const C=app("core/english-book-core.js");
const words=t=>C.low(t).match(/mrs\.|[a-z]+(?:'[a-z]+)*/g)||[],count=t=>t.split(/\s+/).filter(x=>/[\p{L}\d]/u.test(x)).length;
function taught(last){
  const known=new Set(),units=EnglishPoints.units.filter(u=>/^c/.test(last)?/^c/.test(u.id)&&+u.id.slice(1)<=+last.slice(1):/^c/.test(u.id)||+u.id<=+last),add=t=>words(t).forEach(w=>known.add(w));
  for(const u of units){
    for(const s of EnglishPoints.sentences(u))add(s.model);
    EnglishIndex.find(x=>x.id===u.id).words.forEach(w=>add(w.replace(/-/g," ")));
    for(const x of JSON.stringify([u.TH,u.CHECK]).replace(/\*\*/g,"").split(/(?<!\\)"/))for(const m of x.matchAll(/\*([^*]+)\*/g))if(!/[à-ú]/i.test(m[1])&&!m[1].startsWith("-"))add(m[1]);
    add(u.T.title);u.T.text.flat().forEach(([en])=>add(en));u.T.news.forEach(([w])=>add(w));for(const a of u.T.ask){add(a.q);a.o.forEach(add);}
  }
  return known;
}
/* a mesma palavra com -s de "ela faz" ou de "vários", ou com o 's do dono, é a mesma palavra */
function known(book){
  const seen=taught(book.after),forms=w=>[w,w.replace(/s$/,""),w.replace(/es$/,""),w.replace(/ies$/,"y"),w+"s",
    /* do livro 2 em diante o aluno já formou estas: isn't, I've, easier, richest, quietly, falling, remembered */
    ...(/^c/.test(book.after)?[]:[w.replace(/(n't|'ve|'ll)$/,""),w.replace(/(i?er|i?est|ly|ing|ed)$/,""),w.replace(/i(er|est|ed)$/,"y"),w.replace(/[drn]$/,""),w.replace(/ing$/,"e"),w.replace(/(.)\1(ed|ing)$/,"$1"),/^[a-z]$/.test(w)?"a":w])];
  const base=v=>/'s$/.test(v)?[v,...forms(v.replace(/'s$/,""))]:forms(v);
  return {base,knows:w=>base(w).some(x=>seen.has(x))||book.names.includes(w.replace(/'s$/,""))};
}
module.exports={app,C,words,count,known};
