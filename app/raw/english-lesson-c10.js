/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 10: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu estava em casa ontem.||I was {at|} home yesterday.
A|A prova foi fácil.||The {test|exam} was easy.
A|Ela trabalhou ontem.||She worked yesterday.
A|Nós visitamos a minha avó.||We visited my {grandmother|grandma}.
A|O filme foi engraçado.||The {movie|film} was funny.
A|O jantar estava delicioso.||{The dinner|Dinner} was {delicious|great}.
A|Eles chegaram cedo.||They arrived early.
A|Eu usei o seu telefone.||I used your {phone|cell phone}.
A|Ele viajou no mês passado.|mês passado = last month|He traveled last month.
A|Nós ficamos em um hotel.||We stayed {at|in} a hotel.
A|O dia estava ensolarado.||{The day was sunny|It was {a sunny day|sunny}}.
A|As aulas foram chatas.||The {classes|lessons} were boring.
A|Meu irmão estava sozinho.||My brother was alone.
A|Eu perguntei o preço.||I asked {the price|about the price}.
A|A lição de casa foi difícil.||The homework was {difficult|hard}.
A|Ela me agradeceu.||She thanked me.
A|Eles trabalharam juntos.||They worked together.
A|O restaurante era caro.||The restaurant was expensive.
A|A resposta estava errada.||The answer was wrong.
A|Eu gostei da história.||I liked the story.
B|Você estava em casa ontem?||Were you {at|} home yesterday?
B|Eu não estava sozinho.||I was not alone.
B|A prova foi difícil?||Was the {test|exam} {difficult|hard}?
B|Eles não chegaram ontem.||They did not arrive yesterday.
B|Você gostou da música?|música cantada = song|Did you like the song?
B|Como foram as suas férias?|como = how|How was your vacation?
B|Ela não usou o computador.||She did not use the computer.
B|Quem visitou você?||Who visited you?
B|Onde vocês ficaram?|ficar em um lugar = stay|Where did you stay?
B|A história não foi chata.||The story was not boring.
B|O preço estava errado?||Was the price wrong?
B|Eu não trabalhei na semana passada.|semana passada = last week|I did not work last week.
B|Por que ele viajou sozinho?||Why did he travel alone?
B|Nós não estávamos juntos.||We were not together.
B|O que ela perguntou?||What did she ask?
B|O café não era caro.||The coffee was not expensive.
B|Você terminou a lição de casa?||Did you finish {your|the} homework?
B|Quando eles chegaram?|quando = when|When did they arrive?
B|Estava ensolarado ontem?||Was it sunny yesterday?
B|Eu não agradeci ao professor.||I did not thank the teacher.
C|Nós viajamos juntos nas férias.|nas férias = on vacation|We traveled together on vacation.
C|A última música foi engraçada.|última = last|The last song was funny.
C|O frango estava delicioso ontem?||Was the chicken delicious yesterday?
C|Meus primos visitaram o parque.||My cousins visited the park.
C|Eu fiquei em casa no domingo.||I stayed {at|} home on Sunday.
C|Ela me perguntou o seu nome.||She asked me {|for} your name.
C|Nós agradecemos ao médico.||We thanked the doctor.
C|Quem usou a minha caneta?||Who used my pen?
C|As férias foram curtas.||{The|My} vacation was short.
C|A última prova não foi fácil.|última = last|The last {test|exam} was not easy.
C|A lição de casa de hoje é fácil.|de hoje = today's|Today's homework is easy.
C|Ela tocou a nossa música.|tocar = play; música cantada = song|She played our song.
C|A sua história é muito engraçada.||Your story is very funny.
C|O preço do hotel é bom.|bom = good|The {hotel price|price of the hotel} is good.
C|Este livro é difícil e chato.||This book is {difficult|hard} and boring.
C|Estes sapatos eram muito caros.||These shoes were very expensive.
C|O arroz estava delicioso.||The rice was delicious.
C|É um dia ensolarado.||It is a sunny day.
C|Este número está errado.||{This number is wrong|This is the wrong number}.
C|Sim, eu gostei.|resposta curta para “Did you like it?”|Yes, I did.
D|Ela limpou a casa ontem.||She cleaned the house yesterday.
D|Eu não usei o açúcar.||I did not use the sugar.
D|O hospital estava vazio.||The hospital was empty.
D|Nós jogamos futebol na segunda-feira.|aconteceu na semana passada|We played {soccer|football} on Monday.
D|Você me ligou?||Did you call me?
D|As crianças estavam lá fora.||The {kids|children} were outside.
D|Meu tio estudou nesta escola.||My uncle studied {at|in} this school.
D|Onde você estava ontem à noite?|ontem à noite = last night|Where were you last night?
D|Quem cozinhou o jantar?||Who cooked {|the} dinner?
D|Choveu na semana passada.|semana passada = last week|It rained last week.
D|Minha mãe sempre viaja sozinha.||My {mother|mom} always travels alone.
D|O bebê não chorou.||The baby did not cry.
D|Esta história é muito comprida.||This story is very long.
D|Os meus pais visitaram a escola.||My parents visited the school.
D|Ela consertou o computador.||She fixed the computer.
D|Nós assistimos a um filme chato.|já aconteceu|We watched a boring {movie|film}.
D|Havia um cachorro no jardim.|havia = there was|There was a dog in the {garden|yard}.
D|O aeroporto não era perto do hotel.||The airport was not {near|close to} the hotel.
D|Você pode usar o meu carro.||You can use my car.
D|Eles vendem frutas caras.||They sell expensive {fruit|fruits}.
E|Eu terminei a lição de casa.||I finished {the|my} homework.
E|A prova não foi difícil.||The {test|exam} was not {difficult|hard}.
E|Nina ficou com a avó dela.|com = with|Nina stayed with her {grandmother|grandma}.
E|As suas férias foram boas?|boas = good|Was your vacation good?
E|Eles chegaram juntos ontem.||They arrived together yesterday.
E|Eu perguntei o nome dele.||I asked {|him} his name.
E|O café da manhã estava delicioso.||{Breakfast|The breakfast} was delicious.
E|Nós andamos até a estação.|já aconteceu; andar até = walk to|We walked to the station.
E|Por que você estava sozinho?||Why were you alone?
E|O último ônibus é à meia-noite.|último = last|The last bus is at midnight.
E|Ela não gostou da resposta.||She did not like the answer.
E|Hoje não está ensolarado.||It is not sunny today.
E|Theo agradeceu ao motorista.||Theo thanked the driver.
E|Aquela música é muito engraçada.|música cantada = song|That song is very funny.
E|O chapéu era muito caro?||Was the hat very expensive?
E|O meu número estava errado.||My number was wrong.
E|Os meninos pularam na água.|pular na água = jump into the water|The boys jumped {into|in} the water.
E|Qual é o preço deste vestido?|qual = what; de = of|What is the price of this dress?
E|Esta prova é fácil.||This {test|exam} is easy.
E|Não, eu não estava.|resposta curta para “Were you at home?”|No, I was not.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["yesterday","ontem","yesterday morning",/\byesterday\b/],
["last","último, passado","last week",/\blast\b/,"Sem *the* em *last week*, *last month*."],
["visit","visitar","visit a friend",/\bvisit(s|ed|ing)?\b/],
["travel","viajar","travel by train",/\btravel(s|ed|ing)?\b/],
["stay","ficar (em um lugar)","stay at a hotel",/\bstay(s|ed|ing)?\b/],
["arrive","chegar","arrive early",/\barriv(e|es|ed|ing)\b/],
["ask","perguntar, pedir","ask a question",/\bask(s|ed|ing)?\b/,"No passado, *asked* sai como “éskt”."],
["thank","agradecer","thank you",/\bthank(s|ed|ing)?\b/],
["use","usar","use my phone",/\bus(e|es|ed|ing)\b/,"Para roupa, é *wear*."],
["vacation","férias","on vacation",/\bvacations?\b/,"No singular: *my vacation was*. Na Inglaterra, *holiday*."],
["test","prova","an English test",/\btests?\b/],
["homework","lição de casa","do your homework",/\bhomework\b/,"Nunca vai para o plural."],
["song","música, canção","sing a song",/\bsongs?\b/,"*Song* é uma canção. *Music* é música em geral."],
["story","história","a funny story",/\bstor(y|ies)\b/],
["price","preço","a good price",/\bprices?\b/],
["easy","fácil","an easy question",/\beasy\b/],
["difficult","difícil","a difficult test",/\bdifficult\b/,"Também se diz *hard*."],
["boring","chato, sem graça","a boring movie",/\bboring\b/],
["funny","engraçado","a funny story",/\bfunny\b/],
["delicious","delicioso","a delicious dinner",/\bdelicious\b/,"Fale “di-LÍ-chas”."],
["expensive","caro","an expensive car",/\bexpensive\b/],
["sunny","ensolarado","a sunny day",/\bsunny\b/],
["alone","sozinho","live alone",/\balone\b/],
["together","junto, juntos","work together",/\btogether\b/],
["wrong","errado","the wrong number",/\bwrong\b/,"O *w* não tem som: “rong”."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Ela trabalhou ontem.” Qual você escolheria?",["She work yesterday.","She worked yesterday.","She was work yesterday."],1,"Já passou, então a ação ganha *-ed*. Errar neste passo não conta."]}],
[{r:[["*I am at home.*","Eu estou em casa. (hoje)"],["*I was at home.*","Eu estava em casa. (ontem)"],["*They work here.*","Eles trabalham aqui."],["*They worked here.*","Eles trabalharam aqui."]]},
 {q:["d1","*Am* e *is* viram o quê no passado?",["*was*","*were*"],0,"*I was, he was, she was, it was.* Já *are* vira *were*."]},
 {q:["d2","No passado, *she worked* e *they worked* são diferentes?",["Não, *worked* serve para todos","Sim"],0,"O *-ed* é igual para todo mundo. É mais fácil que o presente."]}],
[{h:"Ser e estar"},{r:[["*I, he, she, it*","***was***: *She **was** alone.*"],["*you, we, they*","***were***: *They **were** together.*"]]},
 {h:"As outras ações: *-ed*"},{t:"*work**ed**, visit**ed**, arriv**ed**, stud**ied***"},
 {h:"Perguntar e dizer que não"},{t:"Com *was* e *were*, como antes: *Were you alone?* *I was not alone.*"},{t:"Com as outras, entra ***did***, e o *-ed* sai: ***Did** she work?* *She **did not** work.*"}],
[{r:[["*Did you like it?*","Não *Did you liked*.","O passado já está em *did*. Aparece uma vez só."],["*Were you at home?*","Não *Did you were*.","*Was* e *were* perguntam sozinhos."],["*My vacation was short.*","Não *were short*.","*Vacation* é uma coisa só em inglês."],["*last week*","A semana passada.","Sem *in* e sem *the*: *He traveled last week*."],["*studied, cried*","*study* → *studied*","O *y* depois de consoante vira *-ied*. Mas *play* → *played*."]]}],
[],
[{r:[["Ser, estar","*I was*, *she was*, *they were*"],["Outras ações","*I worked*, *she worked*"],["Pergunta","*Were you…?* *Did you work?*"],["Não","*I was not…* *I did not work.*"],["Quando","*yesterday*, *last night*, *last week*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"tense",q:"“Eu visitei a minha tia ontem.” Complete:",f:"I ___ my aunt yesterday.",o:["visit","visited","was visit"],a:1,why:"Já passou: *visited*."},
{p:"be",q:"“Eles estavam sozinhos.” Complete:",f:"They ___ alone.",o:["were","was","did"],a:0,why:"Com *they*, é *were*."},
{p:"did",q:"“Você gostou do filme?” Complete:",f:"Did you ___ the movie?",o:["liked","likes","like"],a:2,why:"*Did* já está no passado. A ação fica simples."},
{p:"did",q:"“Ela não trabalhou ontem.” Complete:",f:"She ___ yesterday.",o:["did not work","did not worked","not worked"],a:0,why:"*Did not* e a ação simples."},
{p:"quest",q:"“A prova foi fácil?” Qual está certa?",f:"",o:["Did the test was easy?","Was the test easy?","The test was easy?"],a:1,why:"*Was* pergunta sozinho e vem primeiro."},
{p:"prep",q:"“Na semana passada”:",f:"",o:["in the last week","at last week","last week"],a:2,why:"Só *last week*, sem nada antes."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
tense|Eu trabalhei com o seu pai.|com = with|I worked with your {father|dad}.
tense|Eles usaram a cozinha.||They used the kitchen.
tense|O filme terminou à meia-noite.||The {movie|film} {finished|ended} at midnight.
tense|Minha tia estudou música.||My aunt studied music.
tense|Nós chegamos à estação ontem.|chegar à = arrive at|We arrived at the station yesterday.
did|Você visitou o hospital?||Did you visit the hospital?
did|Ele não terminou a prova.||He did not finish the {test|exam}.
did|Ela gostou do hotel?||Did she like the hotel?
did|Nós não ficamos em casa.|ficar em um lugar = stay|We did not stay {at|} home.
did|Quando vocês viajaram?|quando = when|When did you travel?
be|A história era engraçada.||The story was funny.
be|Meus pais estavam em casa.||My parents were {at|} home.
be|Os livros eram muito caros.||The books were very expensive.
quest|O jantar estava delicioso?||Was {the|} dinner delicious?
quest|Vocês estavam juntos ontem?||Were you together yesterday?
neg|A resposta não estava errada.||The answer was not wrong.
neg|Ele não me perguntou.||He did not ask me.
prep|Ela viajou na semana passada.|semana passada = last week|She traveled last week.
prep|Eu trabalhei na segunda-feira.||I worked on Monday.
pron|Estava ensolarado.||It was sunny.
pron|Nós agradecemos a ela.|a ela = her|We thanked her.
order|Foi uma prova difícil.||It was a {difficult|hard} {test|exam}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|tense|Eles trabalharam aqui.|They worked here.|They work here.|They walked here.|*Worked* é uma parte só: “uârkt”. *Walked* é “uókt”.
L|Eu estava em casa ontem à noite.|ontem à noite = last night|I was at home last night.#*Was at* sai junto: “uâzét”.
L|Você gostou da história?||Did you like the story?#*Did you* sai como “didju”.
H|be|Ela estava sozinha.|She was alone.|She is alone.|She wasn’t alone.|*Was* é fraquinho: “uâz”. *Wasn’t* tem um “nt” no fim.
L|Nós visitamos o meu tio.|já aconteceu|We visited my uncle.#Depois de *t*, o *-ed* ganha som: “vízitid”.
L|A prova não foi fácil.||The test was not easy.#*Wasn’t easy* sai junto: “uâzntízi”.
H|did|Eles não chegaram.|They didn’t arrive.|They don’t arrive.|They did arrive.|*Didn’t* é “dídnt”. *Don’t* é “dount”.
L|O preço estava errado.||The price was wrong.#Em *wrong*, comece direto no “r”.
H|w:stay|Ela ficou em casa.|She stayed home.|She stays home.|She started home.|*Stayed* termina em “d”: “stêid”. *Stays* termina em “z”.
L|Eu perguntei o seu nome.|já aconteceu|I asked your name.#*Asked* sai como “ést”: o *k* quase some.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"A Sunny Vacation",art:"sunnytrip",news:[["beach","praia"],["food","comida"],["danced","dançou, dançaram"]],
G:{last:["last","passado, último"],like:["like","como"],for:["for","por, para"],arrived:["arrived","chegou, chegaram"]},
text:[
[["Last month, Laura and Hugo traveled together.","No mês passado, Laura e Hugo viajaram juntos."],["The hotel was near the beach, and it was not expensive.","O hotel ficava perto da praia e não era caro."],["“A sunny vacation!” said Hugo.","“Férias ensolaradas!”, disse Hugo."]],
[["They arrived on Monday, and it rained.","Eles chegaram na segunda-feira, e choveu."],["It rained for five days.","Choveu por cinco dias."],["They stayed in the hotel and played games.","Eles ficaram no hotel e jogaram jogos."]],
[["But the food was delicious, and the people were funny.","Mas a comida era deliciosa, e as pessoas eram engraçadas."],["An old man played songs every night.","Um senhor tocava músicas toda noite."],["Hugo laughed, and Laura danced.","Hugo riu, e Laura dançou."]],
[["On the last day, it was sunny.","No último dia, estava ensolarado."],["They walked on the beach for ten minutes.","Eles andaram na praia por dez minutos."],["Then the bus arrived!","Então o ônibus chegou!"]]],
ask:[
{q:"Was the hotel expensive?",pt:"O hotel era caro?",o:["No, it wasn’t.","Yes, it was.","Yes, very expensive."],p:"be",why:"*The hotel was near the beach, and it was not expensive.*"},
{q:"When was it sunny?",pt:"Quando fez sol?",o:["On the last day.","On Monday.","Every day."],p:"w:sunny",why:"*On the last day, it was sunny.*"},
{q:"Who played songs every night?",pt:"Quem tocava músicas toda noite?",o:["An old man.","Hugo.","Laura."],p:"tense",why:"*An old man played songs every night.*"}],
write:{q:"Did it rain on Monday?",qpt:"Choveu na segunda-feira?",start:"Yes, it",pt:"Sim, choveu.",nota:"",en:"{Yes,|} it {rained|did|rained on Monday|rained for five days}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c10",title:"Ontem",sub:"was, were, worked, did you",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
