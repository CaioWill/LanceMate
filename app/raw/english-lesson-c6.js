/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 6: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu gosto de chá.||I like tea.
A|Eu não gosto de carne.||I do not like meat.
A|Você gosta de queijo?||Do you like cheese?
A|Ela ama futebol.||She loves {soccer|football}.
A|Nós queremos suco.||We want {|some} juice.
A|Ele não quer açúcar.||He does not want {|any} sugar.
A|Você quer arroz?||Do you want {|some|any} rice?
A|Eu não entendo.||I do not understand.
A|Eu não sei.||I do not know.
A|Ela conhece você.||She knows you.
A|Eu preciso de ajuda.||I need {|some} help.
A|Nós compramos frutas no domingo.||We buy {fruit|fruits} on {Sunday|Sundays}.
A|Eles vendem frango.||They sell chicken.
A|Ele sempre paga.||He always pays.
A|Eu nunca como carne.||I never eat meat.
A|Você me ama?|me = me|Do you love me?
A|Ele me liga todo dia.|ligar = call; todo dia = every day|He calls me every day.
A|Eu tenho uma pergunta.||I have a question.
A|Este jogo é bom.|bom = good|This game is good.
A|Ela nunca me ajuda.||She never helps me.
B|Você fala inglês?||Do you speak English?
B|Ela gosta de frango?||Does she like chicken?
B|Ele não entende a pergunta.||He does not understand the question.
B|Vocês vendem queijo?||Do you sell cheese?
B|O que você quer?||What do you want?
B|Nós não precisamos de açúcar.||We do not need {|any} sugar.
B|Onde ela compra frutas?||Where does she buy {fruit|fruits}?
B|Você sabe a resposta?||Do you know the answer?
B|Meu pai não bebe chá.||My {father|dad} does not drink tea.
B|Eles querem suco?||Do they want {|some|any} juice?
B|Você sempre joga futebol?||Do you always play {soccer|football}?
B|Ela não come arroz.||She does not eat rice.
B|Quem precisa de ajuda?||Who needs {|some} help?
B|Eu não conheço este jogo.||I do not know this game.
B|Por que você nunca liga?||Why do you never call {|me}?
B|O seu irmão paga o jantar?|pagar o jantar = pay for dinner|Does your brother pay for {|the} dinner?
B|Você entende esta resposta?||Do you understand this answer?
B|Eles não vendem carne.||They do not sell meat.
B|Do que ela precisa?||What does she need?
B|Sim, eu gosto.|resposta curta para “Do you like it?”|Yes, I do.
C|Não, ela não gosta.|resposta curta para “Does she like it?”|No, she does not.
C|Sim, nós queremos.|resposta curta para “Do you want it?”|Yes, we do.
C|O bebê ama suco de laranja.||The baby loves orange juice.
C|Quem me liga à noite?|à noite = at night|Who calls me at night?
C|Eu compro queijo e frutas.||I buy cheese and {fruit|fruits}.
C|Você quer açúcar no chá?|no chá = in your tea|Do you want {|some|any} sugar in {your|the} tea?
C|Nós comemos arroz com frango.|com = with|We eat rice {with|and} chicken.
C|Ela sempre paga o almoço.|pagar o almoço = pay for lunch|She always pays for {|the} lunch.
C|Meu filho assiste ao jogo de futebol.||My son watches the {soccer|football} {game|match}.
C|O aluno não sabe a resposta.||The student does not know the answer.
C|Eu não entendo as suas perguntas.||I do not understand your questions.
C|Você conhece o meu primo?||Do you know my cousin?
C|Eu gosto dele.|dele, aqui = him|I like him.
C|Eles não nos ajudam.|nos = us|They do not help us.
C|Vocês precisam de um computador novo?||Do you need a new computer?
C|Onde você mora?||Where do you live?
C|Minha esposa não dirige.||My wife does not drive.
C|A que horas a aula termina?||What time does the {class|lesson} {finish|end}?
C|Eu nunca bebo café à noite.|à noite = at night|I never drink coffee {at night|in the evening}.
C|Eu não conheço essas pessoas. E você?|essas pessoas = them|I do not know them. {Do|And} you?
D|Meu cachorro não come frutas.||My dog does not eat {fruit|fruits}.
D|A sua irmã trabalha aqui?||Does your sister work here?
D|Eu não tenho carro.||I do not have a car.
D|O que você come no almoço?|no almoço = for lunch|What do you {eat|have} for lunch?
D|Ele não acorda cedo.||He does not {wake up|get up} early.
D|Estas laranjas são para o suco.|para = for|These oranges are for {the|} juice.
D|Meus pais não bebem leite.||My parents do not drink milk.
D|Você estuda à tarde?||Do you study in the afternoon?
D|Ela não tem um telefone.||She does not have a {phone|cell phone}.
D|Onde os seus avós moram?|avós = grandparents|Where do your grandparents live?
D|Este queijo não é bom.|bom = good|This cheese is not good.
D|Vocês assistem a filmes em inglês?||Do you watch {movies|films} in English?
D|Meu tio vende carros.||My uncle sells cars.
D|Quando ele liga para você?|quando = when|When does he call you?
D|Nós sempre comemos em casa.||We always eat at home.
D|A menina quer um gato.||The girl wants a cat.
D|Eu não durmo à tarde.||I do not sleep in the afternoon.
D|Ela paga com o telefone.|com = with|She pays with {her|the} {phone|cell phone}.
D|O açúcar não está na mesa.||The sugar is not on the table.
D|Quem sabe o nome dele?||Who knows his name?
E|Você não me entende.||You do not understand me.
E|Meu avô ama música.||My {grandfather|grandpa} loves music.
E|O que você bebe de manhã?||What do you drink in the morning?
E|Eles nunca jogam futebol.||They never play {soccer|football}.
E|Sua mãe precisa de você.||Your {mother|mom} needs you.
E|Nós não compramos carne.||We do not buy meat.
E|Esta não é a resposta.||This is not the answer.
E|Ela lê os seus livros?||Does she read your books?
E|Eu quero uma xícara de chá.|de = of|I want a cup of tea.
E|Você nos ajuda na cozinha?|nos = us|Do you help us in the kitchen?
E|O jogo começa às quatro.||The {game|match} {starts|begins} at four {|o'clock}.
E|Ela não gosta do meu gato.||She does not like my cat.
E|Você tem uma pergunta?||Do you have a question?
E|Arroz com queijo é muito bom.|com = with; bom = good|Rice {with|and} cheese is very good.
E|Ele nunca responde às minhas perguntas.||He never answers my questions.
E|Os bebês não bebem suco.||Babies do not drink juice.
E|Vocês vendem água?||Do you sell water?
E|Meu marido não gosta de frango.||My husband does not like chicken.
E|Nós precisamos de pão e leite.||We need {|some} bread and milk.
E|Não, eu não sei.|resposta curta para “Do you know?”|No, I do not {|know}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["like","gostar de","like coffee",/\blik(e|es|ed)\b/,"Sem *of*: gostar de chá é *like tea*."],
["love","amar, adorar","love music",/\blov(e|es|ed)\b/],
["want","querer","want some water",/\bwant(s|ed)?\b/],
["know","saber, conhecer","know the answer",/\b(know|knows|knew)\b/,"O *k* não tem som: “nou”."],
["understand","entender","understand the question",/\b(understand|understands|understood)\b/],
["need","precisar de","need help",/\bneed(s|ed)?\b/,"Sem *of*: precisar de ajuda é *need help*."],
["help","ajudar, ajuda","need help",/\bhelp(s|ed|ing)?\b/],
["call","ligar, chamar","call a friend",/\bcall(s|ed|ing)?\b/,"Ligar para mim é *call me*, sem *to*."],
["buy","comprar","buy bread",/\b(buy|buys|bought|buying)\b/],
["pay","pagar","pay for lunch",/\b(pay|pays|paid|paying)\b/,"Pagar o almoço é *pay for lunch*."],
["sell","vender","sell cars",/\b(sell|sells|sold|selling)\b/],
["tea","chá","a cup of tea",/\bteas?\b/],
["juice","suco","orange juice",/\bjuices?\b/,"Fale “djus”."],
["meat","carne","eat meat",/\bmeat\b/],
["chicken","frango, galinha","chicken with rice",/\bchickens?\b/],
["rice","arroz","rice and chicken",/\brice\b/],
["cheese","queijo","bread and cheese",/\bcheeses?\b/],
["sugar","açúcar","coffee with sugar",/\bsugar\b/,"Começa com “ch”: “chúgar”."],
["fruit","fruta","fruit juice",/\bfruits?\b/,"Fale “frut”, sem o *i*. Quase sempre no singular."],
["soccer","futebol","play soccer",/\bsoccer\b/,"Na Inglaterra, *football*."],
["game","jogo","a soccer game",/\bgames?\b/],
["question","pergunta","ask a question",/\bquestions?\b/],
["answer","resposta, responder","the right answer",/\banswer(s|ed|ing)?\b/,"O *w* não tem som: “énser”."],
["never","nunca","never late",/\bnever\b/],
["always","sempre","always early",/\balways\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Você gosta de café?” Qual você escolheria?",["You like coffee?","Do you like coffee?","Are you like coffee?"],1,"A pergunta com ação começa com *do*. Errar neste passo não conta."]}],
[{r:[["*You like tea.*","Você gosta de chá."],["***Do** you like tea?*","Você gosta de chá?"],["*She likes tea.*","Ela gosta de chá."],["***Does** she like tea?*","Ela gosta de chá?"]]},
 {q:["d1","O que *do* quer dizer nessas perguntas?",["Nada. Só avisa que é pergunta","“Fazer”"],0,"Aqui ele não se traduz. É só o sinal da pergunta."]},
 {q:["d2","Em *Does she like*, o que aconteceu com o *-s* de *likes*?",["Foi para o *does*","Sumiu por engano"],0,"O *-s* aparece uma vez só. Ele já está em *does*."]}],
[{t:"Para perguntar e para dizer que não, a ação chama uma ajudante: *do* ou *does*."},
 {r:[["*I, you, we, they*","***Do** you like tea?* / *I **do not** like tea.*"],["*he, she, it*","***Does** she like tea?* / *She **does not** like tea.*"]]},
 {h:"Falando"},{t:"*Do not* vira *don’t*. *Does not* vira *doesn’t*."},
 {h:"Resposta curta"},{t:"*Do you like tea?* *Yes, I **do**.* ou *No, I **don’t**.*"},
 {h:"Sempre e nunca"},{t:"Vêm antes da ação: *He **always** pays*, *I **never** eat meat*. Com *never*, não use *not*."}],
[{r:[["*Does she like tea?*","Não *Does she likes*.","Depois de *does*, a ação fica simples."],["*Are you happy?*","Não *Do you happy*.","Com *am, is, are*, nada muda: sem *do*."],["*I like tea.*","Não *I like of tea*.","Gostar e precisar não levam “de” em inglês."],["*I like him.*","Não *I like he*.","Depois da ação: *me, you, him, her, it, us, them*."],["*Who needs help?*","Sem *do*.","Quando a pergunta é “quem”, a frase já está pronta."]]}],
[],
[{r:[["Pergunta","*Do you…?* *Does she…?*"],["Não","*I don’t…* *She doesn’t…*"],["Curta","*Yes, I do.* *No, she doesn’t.*"],["Sempre, nunca","*I always pay.* *I never pay.*"],["Quem recebe","*me, you, him, her, it, us, them*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"quest",q:"“Você fala inglês?” Complete:",f:"___ you speak English?",o:["Are","Do","Does"],a:1,why:"Com *you* e uma ação: *Do you speak*."},
{p:"quest",q:"“Ela mora aqui?” Complete:",f:"Does she ___ here?",o:["live","lives","living"],a:0,why:"O *-s* já está em *does*. A ação fica simples."},
{p:"neg",q:"“Ele não come carne.” Complete:",f:"He ___ eat meat.",o:["do not","is not","does not"],a:2,why:"Com *he*, é *does not*."},
{p:"pron",q:"“Eu conheço ele.” Complete:",f:"I know ___.",o:["he","him","his"],a:1,why:"Depois da ação, “ele” é *him*."},
{p:"neg",q:"“Eu nunca bebo café.” Qual está certa?",f:"",o:["I never drink coffee.","I don’t never drink coffee.","Never I drink coffee."],a:0,why:"*Never* já diz que não, e vem antes da ação."},
{p:"quest",q:"“Vocês estão felizes?” Complete:",f:"___ you happy?",o:["Do","Does","Are"],a:2,why:"*Happy* não é ação. Aqui vale *are*, sem *do*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
quest|Você quer café?||Do you want {|some|any} coffee?
quest|Ela mora em uma casa grande?||Does she live in a {big|large} house?
quest|O que ele come de manhã?||What does he {eat|have} in the morning?
quest|Onde eles jogam?||Where do they play?
quest|O seu pai cozinha?||Does your {father|dad} cook?
quest|Vocês gostam de música?||Do you like music?
neg|Eu não bebo leite.||I do not drink milk.
neg|Meu irmão não estuda.||My brother does not study.
neg|Nós não falamos inglês.||We do not speak English.
neg|Ela não gosta de futebol.||She does not like {soccer|football}.
neg|Eles não têm um carro.||They do not have a car.
s3|Ele sempre ajuda a mãe.||He always helps his {mother|mom}.
s3|Minha tia vende queijo.||My aunt sells cheese.
s3|O médico conhece o meu pai.||The doctor knows my {father|dad}.
pron|Eu amo ela.|ela, aqui = her|I love her.
pron|O professor nos conhece.|nos = us|The teacher knows us.
pron|Você me ajuda?||{Do|Can|Will} you help me?
prep|Eu preciso de um telefone.||I need a {phone|cell phone}.
prep|Ela gosta de chá com leite.|com = with|She likes tea with milk.
order|Nós nunca jogamos aos domingos.|aos domingos = on Sundays|We never play on {Sundays|Sunday}.
be|Você está bravo com ele?|com = with|Are you {angry|mad} {with|at} him?
be|Meus amigos não estão em casa.||My friends are not {at|} home.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|neg|Eu não gosto de chá.|I don’t like tea.|I do like tea.|I don’t like cheese.|O *don’t* tem um “n” forte no meio. O *t* do fim quase some.
L|Você quer suco?||Do you want juice?#*Do you* sai rápido: “dju” ou “diu”.
L|Ela não entende inglês.||She does not understand English.#Falando, *does not* vira *doesn’t*: “dâznt”.
H|quest|Ele precisa de ajuda?|Does he need help?|Do you need help?|Does she need help?|*Does he* sai junto: “dâzi”.
L|O que você quer no almoço?|no almoço = for lunch|What do you want for lunch?#*What do you* sai como “uâdiu”.
L|Eu sempre pago o café.|pagar o café = pay for coffee|I always pay for coffee.#Em *always*, a força fica no começo: “ÓL-ueiz”.
H|pron|Eu não conheço ele.|I don’t know him.|I don’t know them.|I don’t need him.|*Him* e *them* perdem o começo na fala: “im” e “em”.
L|Eles nunca ligam para nós.|para nós = us|They never call us.#*Call us* sai junto: “cólâs”.
H|w:meat|Você come carne?|Do you eat meat?|Do you eat much?|Do you eat mint?|*Meat* tem um “i” comprido, com o *t* no fim.
L|Onde ela mora?||Where does she live?#*Does she* sai como “dâchi”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Dinner for Hugo",art:"teaorjuice",news:[["pizza","pizza"],["hungry","com fome"],["easy","fácil"]],
G:{"don't":["don’t","não (com I, you, we, they)"],ask:["ask","perguntar"],for:["for","para"],like:["like","gostar de"],too:["too","também"]},
text:[
[["Hugo is at Laura’s house, and he is hungry.","Hugo está na casa da Laura e está com fome."],["“Do you like chicken?” asks Laura.","“Você gosta de frango?”, pergunta Laura."],["“No, I don’t eat meat,” says Hugo.","“Não, eu não como carne”, diz Hugo."]],
[["“Do you want rice and cheese?”","“Você quer arroz e queijo?”"],["“I don’t like cheese,” says Hugo.","“Eu não gosto de queijo”, diz Hugo."],["Laura does not know what to cook.","Laura não sabe o que cozinhar."]],
[["“What do you eat at home?” asks Laura.","“O que você come em casa?”, pergunta Laura."],["“That is an easy question,” says Hugo.","“Essa é uma pergunta fácil”, diz Hugo."],["“I love pizza!”","“Eu amo pizza!”"]],
[["“But pizza has cheese!” says Laura.","“Mas pizza tem queijo!”, diz Laura."],["“I know,” says Hugo. “I don’t understand it.”","“Eu sei”, diz Hugo. “Eu não entendo isso.”"],["Laura calls the pizza store, and Hugo pays.","Laura liga para a loja de pizza, e Hugo paga."]]],
ask:[
{q:"Does Hugo eat chicken?",pt:"Hugo come frango?",o:["No, he doesn’t.","Yes, he does.","Yes, he loves it."],p:"quest",why:"Hugo diz: *I don’t eat meat.*"},
{q:"What does Hugo love?",pt:"O que Hugo ama?",o:["Pizza.","Cheese.","Rice."],p:"w:love",why:"*“I love pizza!”*"},
{q:"Who pays for the pizza?",pt:"Quem paga a pizza?",o:["Hugo.","Laura.","The store."],p:"w:pay",why:"*Laura calls the pizza store, and Hugo pays.*"}],
write:{q:"Does Hugo eat meat?",qpt:"Hugo come carne?",start:"No, he",pt:"Não, ele não come carne.",nota:"",en:"{|No,} {he|Hugo} {does not eat meat|does not|never eats meat}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c6",title:"Você gosta?",sub:"do you, does she, I don’t",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
