/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 9: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu estou trabalhando agora.||I am working now.
A|Está chovendo.||It is raining.
A|O bebê está chorando.||The baby is crying.
A|Ela está usando um vestido azul.|usar no corpo = wear|She is wearing a blue dress.
A|Eles estão esperando o ônibus.|esperar = wait for|They are waiting for the bus.
A|Nina está lavando as meias.||Nina is washing {the|her} socks.
A|Nós estamos conversando.||We are {talking|chatting}.
A|O homem está lendo o jornal.||The man is reading the {newspaper|paper}.
A|As crianças estão brincando lá fora.||The {kids|children} are playing outside.
A|Ele está varrendo a cozinha.||He is sweeping the kitchen.
A|Você está sorrindo.||You are smiling.
A|Meu tio está empurrando o carro.||My uncle is pushing the car.
A|Ela está sentada na cama.|está sentada = is sitting|She is sitting on the bed.
A|O professor está em pé.|está em pé = is standing|The teacher is standing {|up}.
A|Eu estou procurando meu chapéu.||I am looking for my hat.
A|Minha camisa é preta.||My shirt is black.
A|Os sapatos dele são novos.||His shoes are new.
A|Esta calça é curta.|calça = pants, sempre no plural|{These pants are|This pair of pants is} short.
A|As crianças estão rindo.||The {kids|children} are laughing.
A|Eu tenho um casaco comprido.||I have a long coat.
B|Você está trabalhando?||Are you working?
B|O que você está fazendo?||What are you doing?
B|Eu não estou chorando.||I am not crying.
B|Está chovendo lá fora?||Is it raining outside?
B|Ela não está usando sapatos.|usar no corpo = wear|She is not wearing {|any} shoes.
B|Quem está rindo?||Who is laughing?
B|Por que a criança está chorando?||Why is the {kid|child} crying?
B|O que você está procurando?||What are you looking for?
B|Não está chovendo agora.||It is not raining now.
B|Onde ele está esperando?||Where is he waiting?
B|Você está usando o meu casaco?|usar no corpo = wear|Are you wearing my {coat|jacket}?
B|Eles não estão conversando.||They are not {talking|chatting}.
B|Quem está sentado na minha cadeira?|está sentado = is sitting|Who is sitting {in|on} my chair?
B|Por que o cachorro está puxando a meia?||Why is the dog pulling the sock?
B|Ela está lavando o vestido?||Is she washing {the|her} dress?
B|Nós não estamos empurrando a porta.||We are not pushing the door.
B|Por que você está em pé?|está em pé = is standing|Why are you standing {|up}?
B|Theo não está varrendo a rua.||Theo is not sweeping the street.
B|Onde está o jornal?||Where is the {newspaper|paper}?
B|Esta camisa está suja?||Is this shirt dirty?
C|Minha mãe está lavando a minha calça.||My {mother|mom} is washing my pants.
C|O bebê está sorrindo agora.||The baby is smiling now.
C|Eu estou esperando lá fora.||I am waiting outside.
C|Ele está procurando os sapatos dele.||He is looking for his shoes.
C|As mulheres estão rindo e conversando.||The women are laughing and {talking|chatting}.
C|A menina de chapéu está sorrindo.|de chapéu = in the hat|The girl {in|with} the hat is smiling.
C|Meu avô está sentado no jardim.|está sentado = is sitting|My {grandfather|grandpa} is sitting in the {garden|yard}.
C|Dois homens estão em pé na esquina.|estão em pé = are standing|Two men are standing {on|at} the corner.
C|Minha filha está varrendo o quarto.||My daughter is sweeping {the|her} {bedroom|room}.
C|Eles estão empurrando o ônibus?||Are they pushing the bus?
C|O menino está puxando o meu casaco.||The boy is pulling my {coat|jacket}.
C|Por que você está puxando o meu cabelo?||Why are you pulling my hair?
C|Ela está usando uma camisa marrom.|usar no corpo = wear|She is wearing a brown shirt.
C|O seu vestido está na cama.||Your dress is on the bed.
C|Onde está a minha calça preta?|calça = pants, sempre no plural|Where are my black pants?
C|O chapéu dele está sujo.||His hat is dirty.
C|Há uma meia embaixo da cama.||There is a sock under the bed.
C|Meu pai lê o jornal todo dia.|todo dia = every day|My {father|dad} reads the {newspaper|paper} every day.
C|Eu estou estudando inglês.||I am studying English.
C|Sim, está.|resposta curta para “Is it raining?”|Yes, it is.
D|Meu marido está cozinhando agora.||My husband is cooking now.
D|Nina usa um chapéu todo domingo.|usar no corpo = wear; todo = every|Nina wears a hat every Sunday.
D|O que as crianças estão comendo?||What are the {kids|children} eating?
D|Eu não entendo este jornal.||I do not understand this {newspaper|paper}.
D|Os bebês choram à noite.|à noite = at night|Babies cry at night.
D|Quem está tocando piano?|tocar = play|Who is playing {the|} piano?
D|A enfermeira está sentada perto de você.|está sentada = is sitting|The nurse is sitting {near|close to|by} you.
D|Você pode esperar lá fora?||Can you wait outside?
D|Estes sapatos são muito grandes.||These shoes are {very|too} {big|large}.
D|Minha tia está falando com o médico.|falar com = talk to|My aunt is {talking|speaking} {to|with} the doctor.
D|O supermercado vende meias?||Does the supermarket sell socks?
D|Theo está correndo para a estação.|para = to|Theo is running to the station.
D|Por que eles estão rindo?||Why are they laughing?
D|Eu lavo as minhas camisas no domingo.||I wash my shirts on {Sunday|Sundays}.
D|Nós estamos procurando um hotel.||We are looking for a hotel.
D|Não está chovendo na cidade.||It is not raining in the city.
D|Há um casaco na cadeira.||There is a {coat|jacket} on the chair.
D|Ela sempre sorri para mim.|sorrir para = smile at|She always smiles at me.
D|O motorista está dormindo no ônibus?|no ônibus = on the bus|Is the driver sleeping {on|in} the bus?
D|Meu filho não varre o quarto dele.||My son does not sweep his {bedroom|room}.
E|Eu estou limpando os sapatos.||I am cleaning {the|my} shoes.
E|Por que você está chorando?||Why are you crying?
E|Duas pessoas estão empurrando o carro.||Two people are pushing the car.
E|A menina está puxando o cavalo.||The girl is pulling the horse.
E|O que ela está usando?|usar no corpo = wear|What is she wearing?
E|Meu vestido novo é bonito.||My new dress is {beautiful|pretty|nice}.
E|Eles não estão esperando você.|esperar = wait for|They are not waiting for you.
E|Os estudantes estão em pé.|estão em pé = are standing|The students are standing {|up}.
E|Quem está sentado lá fora?|está sentado = is sitting|Who is sitting outside?
E|A sua calça está na caixa.|calça = pants, sempre no plural|Your pants are in the box.
E|Eu estou escrevendo para a minha irmã.|para = to|I am writing {to|} my sister.
E|Meu chapéu está lá fora.||My hat is outside.
E|Nós estamos comendo agora.||We are eating now.
E|Meu irmão não está usando meias.|usar no corpo = wear|My brother is not wearing {|any} socks.
E|Não, ele não está.|resposta curta para “Is he sleeping?”|No, he is not.
E|Rosa está varrendo a rua.||Rosa is sweeping the street.
E|Ele lê o jornal de manhã.||He reads the {newspaper|paper} in the morning.
E|Elas estão rindo do meu chapéu.|rir de = laugh at|They are laughing at my hat.
E|Eu não estou falando com você.|falar com = talk to|I am not {talking|speaking} {to|with} you.
E|Onde as crianças estão agora?||Where are the {kids|children} now?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["wear","usar, vestir (no corpo)","wear a hat",/\b(wear|wears|wore|wearing)\b/,"Para roupa e óculos. *Use* é para outras coisas."],
["wash","lavar","wash the dress",/\bwash(es|ed|ing)?\b/],
["wait","esperar","wait for the bus",/\bwait(s|ed|ing)?\b/,"Esperar alguém é *wait **for***."],
["look-for","procurar","look for a job",/\blook(s|ed|ing)? for\b/],
["rain","chover, chuva","it’s raining",/\brain(s|ed|ing)?\b/],
["cry","chorar","cry at night",/\b(cry|cries|cried|crying)\b/],
["laugh","rir","laugh together",/\blaugh(s|ed|ing)?\b/,"O *gh* tem som de “f”: “léf”."],
["smile","sorrir","smile at me",/\bsmil(e|es|ed|ing)\b/],
["sit","sentar, estar sentado","sit on the sofa",/\b(sit|sits|sat|sitting)\b/],
["stand","ficar em pé","stand on the corner",/\b(stand|stands|stood|standing)\b/],
["talk","conversar, falar","talk to a friend",/\btalk(s|ed|ing)?\b/,"O *l* não tem som: “tók”."],
["sweep","varrer","sweep the kitchen",/\b(sweep|sweeps|swept|sweeping)\b/],
["push","empurrar","push the door",/\bpush(es|ed|ing)?\b/,"Cuidado na porta: *push* é empurre, não “puxe”."],
["pull","puxar","pull the door",/\bpull(s|ed|ing)?\b/,"*Pull* é puxe."],
["shirt","camisa","a clean shirt",/\bshirts?\b/],
["shoe","sapato","new shoes",/\bshoes?\b/,"Fale “chu”."],
["dress","vestido","a long dress",/\bdress(es)?\b/],
["pants","calça","black pants",/\bpants\b/,"Sempre no plural: *these pants*."],
["hat","chapéu","a big hat",/\bhats?\b/],
["coat","casaco","a long coat",/\bcoats?\b/],
["sock","meia","clean socks",/\bsocks?\b/],
["newspaper","jornal","read the newspaper",/\bnewspapers?\b/],
["outside","lá fora","play outside",/\boutside\b/],
["now","agora","right now",/\bnow\b/],
["kid","criança","three kids",/\bkids?\b/,"Mais formal: *child*, e *children* para várias."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Está chovendo.” Qual você escolheria?",["Is raining.","It raining.","It is raining."],2,"São três partes: *it*, *is* e a ação com *-ing*. Errar neste passo não conta."]}],
[{r:[["*I am working.*","Eu estou trabalhando. (agora)"],["*I work here.*","Eu trabalho aqui. (sempre)"],["*She is reading.*","Ela está lendo. (agora)"],["*She reads every day.*","Ela lê todo dia. (sempre)"]]},
 {q:["d1","O *-ing* no fim lembra qual pedaço do português?",["-ando, -endo, -indo","-ar, -er, -ir"],0,"Trabalhando: *working*. Lendo: *reading*."]},
 {q:["d2","Basta o *-ing* para dizer “estou trabalhando”?",["Não, precisa de *am*, *is* ou *are*","Sim"],0,"“Estou” é uma palavra em português e também em inglês."]}],
[{t:"Para o que acontece agora: ***am, is, are*** e a ação com ***-ing***."},
 {r:[["Sim","*They **are** talk**ing**.*"],["Não","*They **are not** talk**ing**.*"],["Pergunta","***Are** they talk**ing**?*"]]},
 {h:"Como escrever"},
 {r:[["Quase sempre: junte *-ing*","*read**ing**, wash**ing***"],["Final *-e*: ele sai","*smile* → *smil**ing***"],["Palavra curta dobra a última letra","*sit* → *si**tt**ing*, *run* → *ru**nn**ing*"]]}],
[{r:[["*It is raining.*","Não *Is raining*.","O tempo lá fora também precisa do *it*."],["*He is sitting.*","Ele está sentado.","Em inglês, sentado e em pé levam *-ing*."],["*What are you doing?*","Não *What you are doing?*","Na pergunta, *are* vem antes de *you*."],["*I like it. I know him.*","Não *I am liking*, *I am knowing*.","Gostar, saber, querer e precisar não levam *-ing*."],["*wear a hat*","Usar chapéu.","Roupa é *wear*. *Use* é para um telefone, uma caneta."]]}],
[],
[{r:[["Agora","*I am working.* *It is raining.*"],["Sempre","*I work here.* *She works here.*"],["Não","*He is not sleeping.*"],["Pergunta","*What are they doing?*"],["Escrita","*smiling*, *sitting*, *running*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"ing",q:"“Nós estamos comendo.” Complete:",f:"We are ___.",o:["eat","eats","eating"],a:2,why:"Depois de *are*, a ação leva *-ing*."},
{p:"be",q:"“O bebê está chorando.” Complete:",f:"The baby ___ crying.",o:["(nada)","is","are"],a:1,why:"“Está” precisa aparecer: *is*."},
{p:"pron",q:"“Está chovendo?” Qual está certa?",f:"",o:["Is raining?","Is it raining?","It raining?"],a:1,why:"O *it* precisa aparecer: *Is it raining?*"},
{p:"quest",q:"“O que ela está lendo?” Qual está certa?",f:"",o:["What is she reading?","What she is reading?","What does she reading?"],a:0,why:"Primeiro *is*, depois *she*."},
{p:"cont",q:"“Eu trabalho aqui todo dia.” Complete:",f:"I ___ here every day.",o:["am working","working","work"],a:2,why:"Todo dia é sempre, não é só agora: *I work*."},
{p:"w:wear",q:"“Ela está usando um casaco.” Complete:",f:"She is ___ a coat.",o:["wearing","using","having"],a:0,why:"Roupa no corpo é *wear*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
ing|Eu estou lendo um livro.||I am reading a book.
ing|Minha irmã está dormindo.||My sister is sleeping.
ing|Eles estão jogando futebol.||They are playing {soccer|football}.
ing|Ela está bebendo água.||She is drinking water.
ing|O senhor Duarte está escrevendo.|senhor Duarte = Mr. Duarte|Mr. Duarte is writing.
be|Nós estamos esperando aqui.||We are waiting here.
be|Eu estou lavando o carro.||I am washing the car.
be|O homem está empurrando a mesa.||The man is pushing the table.
pron|Está chovendo muito hoje?|chover muito = rain a lot|Is it raining {a lot|hard} today?
pron|Não está chovendo aqui.||It is not raining here.
quest|O que ele está lavando?||What is he washing?
quest|Vocês estão me ouvindo?|ouvir com atenção = listen to|Are you listening to me?
quest|Quem está varrendo?||Who is sweeping?
neg|Ela não está sorrindo.||She is not smiling.
neg|Eu não estou usando meias.|usar no corpo = wear|I am not wearing {|any} socks.
cont|Meu pai trabalha todo dia.|todo dia = every day|My {father|dad} works every day.
cont|Eu ando no parque todo dia.|andar = walk|I walk in the park every day.
plur|Estes sapatos estão sujos.||These shoes are dirty.
plur|Minha calça é nova.|calça = pants, sempre no plural|My pants are new.
prep|Eu estou esperando a minha mãe.|esperar = wait for|I am waiting for my {mother|mom}.
prep|Ela está procurando o casaco dela.|procurar = look for|She is looking for her {coat|jacket}.
s3|Minha avó lava os vestidos.||My {grandmother|grandma} washes the dresses.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|ing|Ele está lavando o carro.|He’s washing the car.|He’s watching the car.|He washes the car.|*Washing* tem “ch” suave. *Watching* tem “tch”.
L|Está chovendo de novo.|de novo = again|It is raining again.#*It is* vira *It’s*: “itsrêinin”.
L|O que eles estão fazendo?||What are they doing?#*What are they* sai como “uârthei”.
H|be|Eles estão rindo.|They’re laughing.|They’re leaving.|They laugh.|*Laughing* é “léfin”. *Leaving* é “lívin”.
L|Eu estou procurando as minhas meias.||I am looking for my socks.#Na fala, o *g* de *-ing* some: “lúkin”.
L|Ela não está usando um chapéu.|usar no corpo = wear|She is not wearing a hat.#*Isn’t* sai como “íznt”.
H|w:sit|Nós estamos sentados.|We’re sitting.|We’re singing.|We’re standing.|*Sitting* tem um “r” rápido no meio: “síRin”.
L|As crianças estão brincando agora.||The kids are playing now.#*Kids are* sai junto: “kídzar”.
H|w:push|Ela está empurrando a porta.|She’s pushing the door.|She’s pulling the door.|She’s painting the door.|*Push* é “puch”. Não é “puxar”: é empurrar.
L|Com quem você está falando?|falar com = talk to|Who are you talking to?#O *to* fica no fim da pergunta.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"It Is Raining",art:"rainywindow",news:[["wet","molhado"],["other","outro, outra"],["look","olhar"]],
G:{for:["for","para; em wait for e look for, faz parte da ação"],like:["like","gostar de"]},
text:[
[["It is raining, and Hugo is standing at the door.","Está chovendo, e Hugo está em pé na porta."],["He is wearing a coat, a hat and one shoe.","Ele está usando um casaco, um chapéu e um sapato só."],["He is looking for the other shoe.","Ele está procurando o outro sapato."]],
[["“What are you doing?” asks Laura.","“O que você está fazendo?”, pergunta Laura."],["“I am looking for my shoe,” says Hugo.","“Eu estou procurando o meu sapato”, diz Hugo."],["“My class starts in ten minutes!”","“A minha aula começa em dez minutos!”"]],
[["Laura looks outside, and she is laughing.","Laura olha lá para fora e está rindo."],["Toby is sitting in the rain.","Toby está sentado na chuva."],["He is wet and very happy.","Ele está molhado e muito feliz."]],
[["And what is under the dog?","E o que está embaixo do cachorro?"],["It is Hugo’s shoe!","É o sapato do Hugo!"],["Toby is waiting for him to play.","Toby está esperando por ele para brincar."]]],
ask:[
{q:"What is Hugo looking for?",pt:"O que Hugo está procurando?",o:["His shoe.","His hat.","His coat."],p:"w:look-for",why:"*“I am looking for my shoe,” says Hugo.*"},
{q:"Where is Toby?",pt:"Onde está Toby?",o:["Outside, in the rain.","On the sofa.","Behind the door."],p:"prep",why:"*Toby is sitting in the rain.*"},
{q:"What is Laura doing?",pt:"O que Laura está fazendo?",o:["She is laughing.","She is crying.","She is sleeping."],p:"ing",why:"*Laura looks outside, and she is laughing.*"}],
write:{q:"What is Hugo wearing?",qpt:"O que Hugo está vestindo?",start:"He is wearing",pt:"Ele está usando um casaco.",nota:"usar no corpo = wear",en:"{He|Hugo} is wearing {a coat|a coat and a hat|a coat, a hat and one shoe|a hat and a coat|a hat|one shoe}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c9",title:"O que está acontecendo",sub:"I am working, it is raining",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
