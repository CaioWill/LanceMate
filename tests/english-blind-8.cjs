// SPDX-License-Identifier: AGPL-3.0-only
// Prova às cegas da 1.2.4: 1.710 respostas de quem só viu o português e a nota. O que se cobra aqui é a explicação.
// "+|id|resposta certa" e "-|id|resposta errada|correção|causa". A leva c foi escrita depois do conserto e medida uma vez antes de qualquer ajuste.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const OLD=require("./english-old.cjs");   // frases trocadas na 1.2.4: "c1.A9v" é a antiga
const all=[...B.units.flatMap(B.sentences),...B.R,...OLD],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const PASS=new Set(["A raise like this had never happened before."]);   // *raise* e *rise*: o curso aceita os dois para "alta"
for(const n of ["a","b","c"]){
  const F={"+":0,"-":0},bad=[],mute=[],no=[];
  for(const l of fs.readFileSync(path.join(__dirname,`english-blind-8-${n}.txt`),"utf8").trim().split("\n")){
    const [k,id,x,right]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);F[k]++;
    const r=T.analyze(x,s),c=T.causes(s,r);
    if(k==="+"&&/errada|nao/.test(r.state))no.push(id+" "+x);
    if(k==="-"&&r.state==="certa"&&!PASS.has(x))bad.push(id+" "+x);
    if(k==="-"&&!c.length&&!r.tip&&!r.spell?.length)mute.push(`${id} ${x} => ${right}`);
  }
  console.log(`prova 8-${n}: ${F["+"]} certas, ${no.length} recusadas; ${F["-"]} erradas, ${bad.length} aceitas, ${mute.length} sem explicação`);
  assert.deepEqual(bad,[],"resposta errada aceita");assert(no.length<=F["+"]*.01,"certa recusada\n"+no.join("\n"));assert(mute.length<=F["-"]*.015,"erro sem nenhuma explicação\n"+mute.join("\n"));
}
// explicações que um professor de fora marcou como erradas: a mensagem fala do erro de verdade, e não de outra parte da frase
const find=(pt)=>all.find(s=>s.pt===pt);
for(const [pt,x,yes,no] of [
  ["Ela não é casada.","She is not marry.",/ação de casar/,/já terminou/],["O bebê tem dois dentes.","The baby is two teeth.",/“Ter”/,/até hoje/],
  ["O dono do prédio está morando no exterior.","The owner of the building living abroad.",/precisa/,/não vai com/],["O menino está sumido desde sexta-feira.","The boy has been missed since Friday.",/Sumido/,/acontecendo/],
  ["Tricotar é um hobby caro?","Is knit an expensive hobby?",/assunto da pergunta/,/acontecendo/],["Os meus amigos colecionam cartazes de filmes.","My friends collect movies posters.",/descreve outra/,/um só/],
  ["As gêmeas são tão confiantes quanto a mãe.","The twins are as confidents as their mother.",/plural/,/um só/],["Ela se acalmou.","She calm down.",/passou/,/to be/],
  ["Você poderia me trazer a conta, por favor?","Could you bring to me the check, please?",/não leva \*to\*/,/puro/],["Você poderia me dizer quanto custa?","Could you tell me how much costs?",/\*it\*/,/ordem/],
  ["Se eu conseguir a bolsa, vou me mudar.","I going to move if I get the scholarship.",/\*am\*/,/if I/],["O que houve?","What it happened?",/Tire o \*it\*/,/primeiro/],
  ["Nunca eu vi uma coisa dessas.","I've never saw anything like this.",/seen/,/A frase existe/],["Nunca eu vi uma coisa dessas.","I've never seen nothing like this.",/anything/,/A frase existe/],
  ["Como foi a viagem?","How did the journey went?",/\*go\*/,/make/], ["Eles menosprezam os pobres.","They look down to the poor.",/outra/,/Faltou/],
  // segundo professor de fora, com 535 respostas que o corretor nunca tinha visto: 15 explicações erradas
  ["Os estudantes estão felizes.","The students are happies.",/não vai para o plural/,/O plural aqui/],["Você é professor.","Your a teacher.",/seu/,/Faltou/],["Eles trabalharam juntos.","They worked togethers.",/nunca/,/um só/],
  ["Quanto custa o aluguel dos apartamentos que estão disponíveis?","How much costs the rent for the apartments that are available?",/does/,/Aqui é \*is\*/],["Guarde a tesoura na gaveta.","Keep the scissor in the drawer.",/sempre/,/mais de um/],
  ["Ela gastou mais do que ganhou este mês.","She spended more than she earned this month.",/spent/,/já terminou/],["Resumindo, ninguém tem culpa.","To sum up, no one has blame.",/be to blame/,/Faltou/],
  ["Eu não poderia concordar mais.","I couldn't agreed more.",/forma simples/,/poderia ter/],["A minha mochila deve ter sido roubada.","My backpack must have being stolen.",/been/,/só vem/],["Se você fosse mais cuidadoso, não perderia essa chance.","If you were more careful, you wouldn't missed this chance.",/forma simples/,/teria/],
  ["Tem sobras na geladeira.","Have leftovers in the fridge.",/there are/,/Houve/],["O anel é de ouro ou de prata?","Does the ring made of gold or silver?",/made/,/Com \*ring/],["Ele está dizendo a verdade?","Is he saying the truth?",/tell the truth/,/pessoa/],
  ["O arquiteto é rico e solteiro.","The architect is rich and is a single.",/sem \*a\*/,/já tem verbo/]
]){const s=find(pt);assert(s,"frase sumiu: "+pt);const r=T.analyze(x,s),m=T.causes(s,r).map(c=>c.msg).join(" ");assert.equal(r.state,"errada",x);assert.match(m,yes,x+" → "+m);assert.doesNotMatch(m,no,x);}
// inglês certo com a outra palavra do par: "talvez", com a diferença, e nunca erro. Sem o par, continua errado
for(const [pt,x,state] of [["Ela odeia pegar o metrô de manhã.","She hates catching the subway in the morning."],["O médico quer ver os resultados hoje.","The doctor wants to look at the results today."],["Depressa, venha ver o arco-íris!","Hurry up, come look at the rainbow!"],
  ["Nós subimos a montanha para ver o rio.","We climbed the mountain to look at the river."],["Se eu conseguir a bolsa, vou me mudar.","If I win the scholarship, I will move."],["Eu decidi mudar de carreira.","I decided to move careers."],["Os clientes não gostaram da mudança.","The customers did not like the move."],
  ["Se eu conseguir a bolsa, vou me mudar.","If I get the scholarship, I will change.","errada"],["O médico quer ver os resultados hoje.","The doctor wants to look the results today.","errada"],["Ela odeia pegar o metrô de manhã.","She hates catch the subway in the morning.","errada"]]){
  const r=T.analyze(x,find(pt));assert.equal(r.state,state||"talvez",x);if(!state)assert(r.tip,x);
}
console.log("Explicações do tutor: aprovado.");
