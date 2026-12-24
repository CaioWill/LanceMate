// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
/* Tocar em uma palavra da frase: o sentido apontado é o daquela frase. A lista de baixo foi conferida à mão; "?" é a dúvida honesta:
   a tradução diz de outro jeito, e o app mostra os sentidos sem apontar um. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{execFileSync}=require("child_process"),app=path.join(__dirname,"../app"),raw=path.join(app,"raw");
require(path.join(raw,"english-skills.js"));
const T=require(path.join(app,"core/english-tutor.js")),B=globalThis.EnglishPoints=require(path.join(raw,"english-points.js")),G=require(path.join(raw,"english-gloss.js")),S=require(path.join(raw,"english-senses.js")),X=require(path.join(raw,"english-senses-more.js")),W=require(path.join(app,"core/english-words.js")),L=require(path.join(app,"core/english-look.js"));
const units=fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)).map(f=>require(path.join(raw,f))),all=[...units.flatMap(B.sentences),...B.R];T.setup(B.words,all);
const M=W.make({senses:S,words:w=>X.CARDS[w]||G[w]||""}),by=new Map(all.map(s=>[s.id,s]));
const look=(en,pt,w)=>M.at({model:en,pt},M.tokens(en).findIndex(t=>t.w===w)),seen=r=>r.sure?r.pt:"?";
/* 1. conferido à mão */
const HAND=[
  ["My wife has just gotten home from work.","Minha esposa acabou de chegar do trabalho.","just","acabou de"],
  ["She looks just like her mother.","Ela é a cara da mãe.","just","igualzinho, igualzinha"],
  ["My wife has just gotten home from work.","Minha esposa acabou de chegar do trabalho.","home","chegar em casa"],
  ["What kind of music do you listen to?","Que tipo de música você ouve?","kind","que tipo de"],
  ["The delivery man who delivered the furniture was very kind.","O entregador que entregou os móveis foi muito gentil.","kind","gentil"],
  ["It was, you know, weird.","Foi, sabe, estranho.","know","sabe, sabe como é"],
  ["Do you know whose scarf this is?","Você sabe de quem é este cachecol?","know","saber"],
  ["This clock was made by hand.","Este relógio foi feito à mão.","hand","à mão"],
  ["Education is a fundamental right.","A educação é um direito fundamental.","right","direito"],
  ["Turn right at the square and walk two blocks.","Vire à direita na praça e ande dois quarteirões.","right","direita"],
  ["Plug the speaker in and turn the volume up.","Ligue a caixa de som na tomada e aumente o volume.","up","aumentar"],
  ["They had put the poster on the wrong wall.","Eles tinham colado o cartaz na parede errada.","on","em, no, na"],
  ["When does the annual report come out?","Quando sai o relatório anual?","report","relatório"],
  ["My wife has just gotten home from work.","Minha esposa acabou de chegar do trabalho.","work","trabalho"],
  ["The machine does not work without a battery.","A máquina não funciona sem bateria.","work","funcionar"],
  ["Does your sister work here?","A sua irmã trabalha aqui?","work","trabalhar"],
  ["The store where I bought this gift closed.","A loja onde eu comprei este presente fechou.","closed","fechar"],
  ["Are you sure that the store is closed?","Você tem certeza de que a loja está fechada?","closed","fechado"],
  ["They built a shelter so that people would stay dry.","Eles construíram um abrigo para que as pessoas ficassem secas.","dry","seco"],
  ["She does not feel envy, and neither do I.","Ela não sente inveja, e eu também não.","do","repete o verbo"],
  ["What would you do if you won the lottery?","O que você faria se ganhasse na loteria?","do","fazer"],
  ["I do like you!","Eu gosto de você, sim!","do","reforça: sim, de verdade"],
  ["That cloud looks like a boat.","Aquela nuvem parece um barco.","that","esse, aquele"],
  ["I would not do that if I were you.","Eu não faria isso se fosse você.","that","isso"],
  ["I have lived on this street since March.","Eu moro nesta rua desde março.","since","desde"],
  ["While the audience was waiting, the director was looking for the actor.","Enquanto a plateia esperava, o diretor procurava o ator.","while","enquanto"],
  ["We have already paid, so we might as well stay.","Nós já pagamos, então vamos aproveitar e ficar.","might","já que é assim, melhor"],
  ["The wheels were replaced last week.","As rodas foram trocadas na semana passada.","last","passado"],
  ["How long did the delay last?","Quanto tempo durou o atraso?","last","durar"],
  ["If he had not drunk, he would be driving.","Se ele não tivesse bebido, estaria dirigindo.","drunk","beber"],
  ["We turned off the light and lit a candle.","Nós apagamos a luz e acendemos uma vela.","lit","acender"],
  ["We turned off the light and lit a candle.","Nós apagamos a luz e acendemos uma vela.","light","luz"],
  ["When the play ended, my father had already fallen asleep.","Quando a peça acabou, meu pai já tinha dormido.","play","peça de teatro"],
  ["Do you always play soccer?","Você sempre joga futebol?","play","jogar"],
  ["The thief took my watch.","O ladrão levou o meu relógio.","watch","relógio"],
  ["Not only did I watch the debate, but I also asked questions.","Não só eu vi o debate, como também fiz perguntas.","watch","ver"],
  ["The line was so long that we went back home.","A fila era tão longa que nós voltamos para casa.","line","fila"],
  ["The best scene is the last one.","A melhor cena é a última.","one","?"],
  ["It runs in the family.","É de família.","it","?"],
  ["If I had courage, I would get a tattoo.","Se eu tivesse coragem, faria uma tatuagem.","get","?"],
  ["That is not the point.","A questão não é essa.","point","?"],
  ["How old is she?","Quantos anos ela tem?","is","?"],
  ["Is there a discount for students?","Tem desconto para estudantes?","for","para"],
];
for(const [en,pt,w,want] of HAND)assert.equal(seen(look(en,pt,w)),want,`${w} em “${en}”`);
/* o cartão da expressão leva a forma de dicionário, e a lacuna corta a expressão */
assert.equal(look("My wife has just gotten home.","Minha esposa acabou de chegar em casa.","home").base,"get home");
assert.equal(look("The music is loud. Turn it down!","A música está alta. Abaixe!","down").base,"turn down");
assert.notEqual(look("My wife has just ; home.","Minha esposa acabou de chegar em casa.","home").pt,"chegar em casa");
/* 2. cobertura: quase todo toque aponta um sentido, e só ano fica sem nada */
let n=0,sure=0;const none=new Set();
for(const s of all)M.tokens(s.model).forEach((t,i)=>{const r=M.at(s,i);n++;if(r.sure||r.name)sure++;else if(!r.pt)none.add(t.w);assert.doesNotMatch([r.pt,r.why,...r.more.map(m=>m.pt)].join(" "),/undefined|null|%|[!=]\p{L}|—|–/u,`${t.w} em “${s.model}”`);});
assert.ok(sure/n>=.985,`${(100*sure/n).toFixed(1)}% dos toques com o sentido apontado`);assert.deepEqual([...none].filter(w=>!/^(19|20)\d\d$/.test(w)),[]);
/* 3. as frases de exemplo existem no curso e trazem aquele sentido; o arquivo gerado está em dia */
for(const [key,ids] of Object.entries(X.EX))for(const id of ids.split(" ")){const s=by.get(id);assert.ok(s,`${id} existe`);assert.ok(M.tokens(s.model).some((_,i)=>M.at(s,i).key===key),`${key} em ${id}`);}
execFileSync(process.execPath,[path.join(__dirname,"../tools/english-senses.cjs"),"--confere"]);
/* 4. o corretor não vê estas palavras: só o dicionário das histórias */
assert.equal(G.body,undefined);assert.ok(S.WORDS.body);for(const w in S.WORDS)assert.ok(!(w in G)||S.MORE[w],`${w} está nos dois`);
/* 5. texto de várias frases: cada uma com a sua tradução, quando a conta bate */
assert.deepEqual(L.split("Hi! I am Ana.","Oi! Eu sou a Ana.").map(x=>[x.model,x.pt]),[["Hi! ","Oi!"],["I am Ana.","Eu sou a Ana."]]);assert.equal(L.split("Hi! I am Ana.","Oi, eu sou a Ana.").length,1);
console.log(`Sentido das palavras: ${HAND.length} conferidas à mão, ${n} toques, ${(100*sure/n).toFixed(1)}% apontados, ${Object.keys(X.EX).length} sentidos com frase.`);
