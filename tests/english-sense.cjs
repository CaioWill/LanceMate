// SPDX-License-Identifier: AGPL-3.0-only
// O sentido: uma frase bem escrita que diz outra coisa não é "pode estar certa", e a explicação do erro tem de ser verdadeira.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R,...require("./english-old.cjs")];T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const of=pt=>{const s=all.find(s=>s.pt===pt);assert(s,"frase sumiu: "+pt);return s;};
// [português, resposta, o que a explicação precisa dizer, o que ela não pode dizer]
const WRONG=[
  ["Eu estou feliz.","We are happy",/“Eu” é \*I\*/],
  ["Você está triste.","They are here",/“Você” é \*you\*/],
  ["Ele não é estudante.","He is my friend",/nega/],
  ["Ela é enfermeira.","She is my nurse",/de quem é/],
  ["Eles estão em casa.","They are not at home",/não nega/,/uma negação só/],
  ["Ela é médica.","She is not a doctor",/não nega/,/uma negação só/],
  ["Os pássaros sabem voar.","Birds can not fly",/não nega/,/uma negação só/],
  ["Eu sei cantar.","I know sing",/\*can sing\*/,/Confira o \*to\*/],
  ["Ela sabe desenhar.","She knows draw",/\*can draw\*/,/Confira o \*to\*/],
  ["Os homens estão tristes.","The mans are sad",/\*men\*/],
  ["Eu conheço uma autora cujos livros são lidos em dez países.","I know an author whose book are read in ten countries",/\*whose books/,/no verbo/],
  ["Eu conheço uma autora cujos livros são lidos em dez países.","I know an author whose books are read in ten country",/\*ten countries\*/],
  ["Este é o motivo pelo qual eu a admiro.","This is the reason why I admire him",/\*her\*/,/Antes de um nome/],
  ["Este é o prédio onde eu trabalho.","This is the building where I work in",/Tire o \*in\*/,/Use \*that\*/],
  ["Eu tenho um amigo cujo irmão é artista.","I have a friend who's brother is an artist",/\*whose\*/],
  ["O garçom foi à cozinha. Ele volta logo.","The waiter has been to the kitchen. He will be back soon.",/\*gone\*/]
];
for(const [pt,a,need,never] of WRONG){
  const r=T.analyze(a,of(pt)),say=(r.causes||[]).map(c=>c.msg).join(" | ");
  assert.equal(r.state,"errada",`${pt} <= ${a}: ${r.state}`);assert(need.test(say),`${a}: ${say}`);if(never)assert(!never.test(say),`${a}: ${say}`);
}
assert.equal(T.analyze("I am glad",of("Eu estou no trabalho hoje.")).state,"nao-reconhecida");
// jeitos certos que as regras acima não podem recusar
for(const [pt,a] of [["Ele me aconselhou a não assinar o contrato.","He advised me against signing the contract."],["Não se esqueça de guardar os pratos.","Remember to put the plates away."],["Ele deveria ter ido à farmácia ontem.","He should have been to the pharmacy yesterday."],["Eu não vi ninguém.","I saw nobody."]])
  if(all.some(s=>s.pt===pt))assert(!/errada|nao/.test(T.analyze(a,of(pt)).state),`${pt} recusou ${a}`);
// a frase inteira de outro exercício: quase nunca pode virar dúvida, e nunca pode ser aceita
let seed=7,n=0,doubt=0;const rnd=m=>Math.floor((seed=(seed*48271)%2147483647)/2147483647*m),units=new Map();
for(const s of all){if(!units.has(s.unit))units.set(s.unit,[]);units.get(s.unit).push(s);}
for(let i=0;i<5000;i++){
  const s=all[rnd(all.length)],u=i%2?all[rnd(all.length)]:units.get(s.unit)[rnd(units.get(s.unit).length)];if(u.pt===s.pt)continue;
  const r=T.analyze(u.model,s);n++;if(r.state==="talvez")doubt++;assert(r.state!=="certa"||T.analyze(s.model,u).state==="certa",`${s.pt} aceitou ${u.model}`);
}
assert(doubt<=n*.01,`“pode estar certa” para outra frase: ${doubt} de ${n}`);
console.log(`Sentido: aprovado. ${WRONG.length} explicações conferidas; ${doubt} dúvidas em ${n} frases trocadas.`);
