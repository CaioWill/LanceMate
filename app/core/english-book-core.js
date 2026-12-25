/* SPDX-License-Identifier: AGPL-3.0-only */
/* Livro do inglês: junta cada palavra do texto ao que ela quer dizer naquela frase. Sem tela. */
(function(root){
"use strict";
const low=w=>w.toLowerCase().replace(/’/g,"'").replace(/_/g," ");
const WORD=/(Mrs\.|[\p{L}\d]+(?:[’'_-][\p{L}\d]+)*)|([^\p{L}\d]+)/gu;
/* palavrinhas que não viram cartão: sozinhas, não querem dizer quase nada */
const SMALL=new Set("a an the and or but so to of in on at for from with as is am are be do does did have has can not no yes i you he she it we they me him her us them my your his our their this that these those here there what who where when why how then very now one two three four five six ten sixty every".split(" "));
const plain=en=>en.replace(/_/g," ");
function maps(book){
  if(book.maps)return book.maps;const from={},base={};
  for(const x of book.forms.split("|")){const [b,...l]=x.split(" ");l.forEach(f=>{from[low(f)]=b;});}
  for(const x of book.base.split("|")){const [w,pt]=x.split("=");base[w]=pt;}
  return book.maps={from,base};
}
/* uma frase vira pedaços: {x} é pontuação; {w,en,pt} é palavra que se toca; en é a palavra do cartão */
function pieces(book,en,gloss){
  const {from}=maps(book),g=(gloss||"").split("|"),out=[];let n=0;
  for(const m of en.matchAll(WORD)){
    if(m[2]!==undefined){out.push({x:m[2]});continue;}
    const l=low(m[1]),bare=l.replace(/'s$/,""),name=book.names.includes(bare);
    if(name)out.push({w:plain(m[1]),en:l,name:1,pt:bare===l?"nome de pessoa":"de "+bare[0].toUpperCase()+bare.slice(1)});
    else out.push({w:plain(m[1]),en:from[l]||from[bare]||(/'s$/.test(l)&&/^d[aoe]s? /.test(g[n]||"")?bare:l),pt:(g[n++]||"").trim()});
  }
  out.left=g.length-n;return out;
}
/* capítulo pronto: parágrafos de frases, cada uma com os pedaços, o texto limpo e a tradução */
function chapter(book,i){
  const c=book.chapters[i];if(c.pars)return c;
  c.pars=c.text.trim().split(/\n\s*\n/).map(p=>p.split("\n").map(line=>{const [en,pt,g]=line.replace(/^\/ /,"").split(" || ");return {en:plain(en),pt,w:pieces(book,en,g),br:line[0]==="/"};}));
  return c;
}
/* episódio da série: falas em ordem. "QUEM: " no começo troca de pessoa; sem isso, continua a mesma */
function script(series,i){
  const c=series.chapters[i];if(c.turns)return c;
  c.turns=[];
  for(const line of c.text.trim().split("\n")){
    const [all,pt,g]=line.split(" || "),who=all.match(/^([A-Z]): /),en=who?all.slice(3):all,said={en:plain(en),pt,w:pieces(series,en,g)};
    if(who)c.turns.push({who:who[1],lines:[said]});else c.turns.at(-1).lines.push(said);
  }
  return c;
}
const card=w=>!w.name&&!SMALL.has(w.en)&&!/[' ]/.test(w.en);
const api={pieces,plain,chapter,script,card,maps,low};
root.BookCore=api;
if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
