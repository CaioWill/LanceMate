/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Pontos que o tutor acompanha e frases de reforço, comuns a todas as unidades, e a montagem de cada unidade. */
(function(root){
"use strict";
const P={
relwhat:{n:"That ou what",f:"Juntar ideias",r:"Para dizer qual pessoa ou coisa é, use *who* ou *that*. *What* quer dizer “o que”.",alt:"Troque o “que” por “o qual”. Se couber, é *who* ou *that*. Se couber “aquilo que”, é *what*: *I know what you said*.",bad:"the man what called",ok:"the man who called"},
reldouble:{n:"Pessoa ou coisa repetida",f:"Juntar ideias",r:"*Who* e *that* já ocupam o lugar de *he*, *she*, *it* ou *they*. Não use os dois.",alt:"Pense em uma cadeira só. Se *who* sentou, *he* não cabe. Se *that* sentou, *it* não cabe.",bad:"the tool that I borrowed it",ok:"the tool that I borrowed"},
relwho:{n:"Who para gente, which para coisa",f:"Juntar ideias",r:"*Who* é só para pessoas. *Which* é só para coisas. *That* serve para os dois.",alt:"Na dúvida, use *that*: vale para pessoa e para coisa nesse tipo de frase.",bad:"the truck who broke down",ok:"the truck that broke down"},
relmiss:{n:"Faltou who ou that",f:"Juntar ideias",r:"Se logo depois vem o verbo, *who* ou *that* tem que aparecer.",alt:"Olhe a palavra seguinte. É *I*, *you*, *the owner*? Pode tirar. É *broke*, *lives*, *is*? Não pode.",bad:"the man lives downstairs is a plumber",ok:"the man who lives downstairs is a plumber"},
relwhere:{n:"Where ou that para lugar",f:"Juntar ideias",r:"*Where* é o lugar onde alguém faz algo. Se o próprio lugar “tem” ou “é” algo, use *that*.",alt:"Pergunte quem faz a ação. Uma pessoa, naquele lugar? *Where*. O próprio prédio? *That*.",bad:"the building where has an elevator",ok:"the building that has an elevator"},
s3:{n:"O -s de he, she, it",f:"Verbos",r:"No presente, uma pessoa ou coisa só pede *-s* no verbo: *she works*. Plural não leva.",alt:"O *-s* aparece uma vez só: ou na pessoa (*neighbors complain*) ou no verbo (*the neighbor complains*).",bad:"she work at night",ok:"she works at night"},
modal:{n:"Can e should sem to",f:"Verbos",r:"Depois de *can*, *could*, *should*, *must* e *might*, o verbo vem puro: sem *to*, sem *-s*.",alt:"Traduza palavra por palavra: “posso consertar” é *can repair*. Não existe um “para” no meio.",bad:"I can to repair it",ok:"I can repair it"},
did:{n:"Did com o verbo puro",f:"Verbos",r:"*Do*, *does* e *did* já mostram o tempo. O verbo principal volta a ser puro.",alt:"O tempo só aparece uma vez. Se *did* já é passado, *broke* volta a ser *break*.",bad:"did you broke it?",ok:"did you break it?"},
perf:{n:"Have + terceira forma",f:"Verbos",r:"Para ligar passado e presente, use *have* ou *has* + terceira forma: *has lived*, *have borrowed*.",alt:"São duas peças. Sem *have*, fica solto. Com data (*yesterday*), a ligação some e volta o passado comum.",bad:"she lives here for two years",ok:"she has lived here for two years"},
tense:{n:"Tempo do verbo",f:"Verbos",r:"Se a ação já acabou, o verbo vai no passado: *moved*, *broke*, *bought*.",alt:"Procure a pista de tempo no português: “comprei”, “mudou”. Depois confira se o verbo é irregular.",bad:"I buyed a chair",ok:"I bought a chair"},
be:{n:"Verbo to be",f:"Verbos",r:"*Is* para um, *are* para mais de um. Não use *to be* junto de outro verbo comum: *I agree*.",alt:"“Está” e “é” pedem *is* ou *are*. Se o português não tem “estar” nem “ser”, desconfie do *am*.",bad:"I am agree",ok:"I agree"},
ing:{n:"Ação acontecendo",f:"Verbos",r:"Ação em andamento usa *to be* + verbo com *-ing*: *it is leaking*.",alt:"“Está vazando” tem duas partes, e o inglês também: está = *is*, vazando = *leaking*.",bad:"the pipe is leak",ok:"the pipe is leaking"},
to:{n:"To entre dois verbos",f:"Verbos",r:"*Want*, *need*, *have* e *used* pedem *to* antes do outro verbo: *I want to move*.",alt:"Com *want*, *need* e *have*, ponha *to*. Com *can* e *should*, não.",bad:"I want move",ok:"I want to move"},
iff:{n:"Frases com if",f:"Verbos",r:"Futuro provável: *if* + presente, depois *will*. Imaginação: *if* + passado, depois *would*.",alt:"*Will* e *would* ficam do lado que não tem *if*.",bad:"if it will rain",ok:"if it rains"},
quest:{n:"Ordem da pergunta",f:"Frase",r:"Na pergunta, a primeira parte do verbo vem antes da pessoa: *does she live…?*, *can you…?*",alt:"Se *who* é quem faz a ação, não entra *do* nem *does*: *who lives here?*",bad:"where the truck is?",ok:"where is the truck?"},
neg:{n:"Uma negação só",f:"Frase",r:"Para negar, use *do not*, *does not* ou *did not*. E só uma negação por frase.",alt:"“Não vi ninguém” tem duas negações. Em inglês fica uma: *I didn’t see anybody*.",bad:"I didn’t see nobody",ok:"I didn’t see anybody"},
order:{n:"Ordem das palavras",f:"Frase",r:"A ordem comum é pessoa, verbo e complemento. *Always* e *never* ficam antes do verbo.",alt:"Monte primeiro quem faz e o que faz. Só depois ponha onde, como e quando.",bad:"she complains always",ok:"she always complains"},
art:{n:"A, an, the",f:"Palavras pequenas",r:"*A* ou *an* para um qualquer. *The* para um que já se sabe qual é. Nada para coisas em geral.",alt:"“Um” = *a* ou *an*. “O” específico = *the*. “Gosto de música” = *I like music*, sem *the*.",bad:"I like the music",ok:"I like music"},
prep:{n:"Preposição certa",f:"Palavras pequenas",r:"Aprenda o verbo junto da preposição: *complain about*, *belong to*, *wait for*, *agree with*.",alt:"Não traduza o “de” ou o “com”. Guarde o par inteiro, como se fosse uma palavra só.",bad:"this belongs me",ok:"this belongs to me"},
poss:{n:"De quem é",f:"Palavras pequenas",r:"O dono vem antes, com *'s*: *my father's car*. Antes do nome, *my*. Sozinho, *mine*.",alt:"Inverta o português: “o carro do meu pai” vira “meu pai’s carro”.",bad:"the car of my father",ok:"my father's car"},
pron:{n:"I ou me, he ou him",f:"Palavras pequenas",r:"Quem faz: *I, he, she, we, they*. Quem recebe: *me, him, her, us, them*.",alt:"Depois de verbo ou preposição, use a segunda lista: *call me*, *with them*.",bad:"he called I",ok:"he called me"},
plur:{n:"Plural e o que não se conta",f:"Palavras pequenas",r:"*People* e *children* já são plural. *Furniture*, *advice* e *noise* não ganham *-s*.",alt:"Para contar o que não se conta, use *piece*: *two pieces of furniture*.",bad:"two furnitures",ok:"some furniture"},
comp:{n:"Comparar",f:"Frase",r:"Palavra curta ganha *-er*. Palavra longa usa *more*. “Do que” é *than*.",alt:"Escolha um só: ou *-er*, ou *more*. *Bad* e *good* são especiais: *worse* e *better*.",bad:"more bigger that mine",ok:"bigger than mine"},
cont:{n:"Estava fazendo",f:"Verbos",r:"O que estava em andamento no passado usa *was* ou *were* + verbo com *-ing*: *I was driving*.",alt:"“Estava dirigindo” tem duas partes: estava = *was* ou *were*, dirigindo = *driving*. *Had* é “tinha” e não entra aqui.",bad:"I had driving when you called",ok:"I was driving when you called"},
whenw:{n:"When ou while",f:"Juntar ideias",r:"*While* vem antes da ação longa: *while I was driving*. *When* vem antes da ação curta: *when you called*.",alt:"Pense em uma linha e um ponto. *While* abre a linha, *when* marca o ponto. *During* só vai antes de um nome: *during the trip*.",bad:"I was driving while the tire went flat",ok:"I was driving when the tire went flat"},
state:{n:"Know, want e need sem -ing",f:"Verbos",r:"*Know*, *want*, *need* e *like* não falam de ação em andamento. Ficam sem *-ing*: *I knew*, *I wanted*.",alt:"Dá para filmar alguém dirigindo. Não dá para filmar alguém sabendo ou querendo. O que não dá para filmar fica sem *-ing*.",bad:"I was knowing the answer",ok:"I knew the answer"},
usedto:{n:"Used to para o que acabou",f:"Verbos",r:"Costume ou situação antiga usa *used to* + verbo puro: *I used to live here*. Costume de hoje é *usually*.",alt:"“Eu morava”, “eu brincava”: se hoje não é mais assim, comece com *used to*. A peça não muda: *used*, com *d*, e *to*.",bad:"I use to lived here",ok:"I used to live here"},
didused:{n:"Did e use to",f:"Verbos",r:"Na pergunta e na negativa, *did* já mostra o passado: *did you use to…?*, *I did not use to…*",alt:"O passado aparece uma vez só. Se *did* entrou, o *d* de *used* sai.",bad:"did you used to live here?",ok:"did you use to live here?"},
therebe:{n:"Havia: there used to be",f:"Verbos",r:"Para dizer que algo existia e não existe mais, use *there used to be*: *there used to be a river here*.",alt:"“Tinha um rio aqui” não fala de dono, fala de existir. Existir é sempre *there* com *be*. *Have* é ter.",bad:"it used to have a river here",ok:"there used to be a river here"},
shouldhave:{n:"Deveria ter feito",f:"Verbos",r:"Arrependimento usa *should have* + terceira forma: *I should have called*. O *have* não muda.",alt:"São três peças na mesma ordem do português: deveria = *should*, ter = *have*, ligado = *called*. *Should of* não existe, é só o som.",bad:"I should had went",ok:"I should have gone"},
ache:{n:"Estar com dor é have",f:"Verbos",r:"Dor de cabeça, febre e tosse a gente **tem** em inglês: *I have a headache*, *she has a fever*.",alt:"Troque “estou com” por “tenho uma”. “Estou com febre” vira “tenho uma febre”: *I have a fever*.",bad:"I am with headache",ok:"I have a headache"},
perfever:{u:"5",n:"Já e nunca na vida",f:"Verbos",r:"Experiência sem data usa *have* + *ever* ou *never* + terceira forma: *have you ever eaten fish?*",alt:"Troque “já” por “alguma vez na vida”. Se couber, é *ever*. *Already* é “já, antes do esperado”.",bad:"did you already eat sushi?",ok:"have you ever eaten sushi?"},
beengone:{u:"5",n:"Been ou gone",f:"Verbos",r:"Foi e voltou: *been to*. Foi e ainda está lá: *gone to*.",alt:"Pergunte: a pessoa está aqui contando? Então é *been*. Se ela ainda não voltou, é *gone*.",bad:"I have gone to Recife twice",ok:"I have been to Recife twice"},
perfnow:{u:"6",n:"Começou antes e continua",f:"Verbos",r:"O que começou antes e ainda vale usa *have* + terceira forma: *I have lived here for two years*.",alt:"O português diz “moro há dois anos”, no presente. Em inglês, pense “tenho morado”: *have lived*. Se acabou, só *lived*.",bad:"I live here for two years",ok:"I have lived here for two years"},
forsince:{u:"6",n:"For, since e ago",f:"Palavras pequenas",r:"*For* + quanto tempo: *for two years*. *Since* + quando começou: *since 2020*. *Ago* = há, para o que já passou: *two years ago*.",alt:"Dá para marcar no calendário? *Since*. É uma quantidade? *For*. Conta quando foi? *Ago*, no fim.",bad:"I work here since two years",ok:"I have worked here for two years"},
superl:{u:"7",n:"O mais de todos",f:"Frase",r:"“O mais” de todos é *the* + *-est*, ou *the most* antes de palavra longa: *the cheapest*, *the most useful*.",alt:"*More* e *-er* comparam dois. Se é o campeão entre todos, use *the* com *-est* ou *most*. Especiais: *the best*, *the worst*.",bad:"the more cheap store of the city",ok:"the cheapest store in the city"},
asas:{u:"7",n:"Tão… quanto",f:"Frase",r:"“Tão… quanto” é *as* dos dois lados: *as big as mine*. Na negativa: *not as big as mine*.",alt:"São duas portas iguais com a palavra no meio: *as* tall *as*. Não entram *so*, *than* nem *like*.",bad:"so tall like my father",ok:"as tall as my father"},
willnow:{u:"8",n:"Decidi agora: I'll",f:"Verbos",r:"Decisão na hora, oferta e promessa usam *will*: *I will help you*, *I will not forget*.",alt:"“Eu atendo”, “eu te ajudo”: o português usa o presente, o inglês não. Se decidiu enquanto falava, comece com *I'll*.",bad:"it is heavy, I help you",ok:"it is heavy, I will help you"},
goingto:{u:"8",n:"Plano: going to",f:"Verbos",r:"Plano já feito, ou algo que dá para ver que vai acontecer: *be* + *going to* + verbo. *I am going to travel*.",alt:"São três peças: *am, is* ou *are*, depois *going to*, depois o verbo puro. Com data marcada, *I am traveling in July* também serve.",bad:"I going travel in July",ok:"I am going to travel in July"},
cond1:{u:"9",n:"Se… vai: o resultado com will",f:"Frase",r:"*If* + presente na condição, *will* no resultado: *if it rains, we will stay home*.",alt:"Divida a frase em duas caixas. Na caixa do *if*, presente. Na outra, *will*. Nunca o *will* nas duas.",bad:"if it rains, we stay home tomorrow",ok:"if it rains, we will stay home"},
ifwhen:{u:"9",n:"If ou when",f:"Juntar ideias",r:"*If* é talvez: *if it rains*. *When* é certo, só falta a hora: *when summer comes*.",alt:"Pergunte: isso pode não acontecer? Se pode, *if*. Se vai acontecer com certeza, *when*.",bad:"if the summer comes, we will travel",ok:"when the summer comes, we will travel"},
cond2:{u:"10",n:"Se eu tivesse, eu faria",f:"Frase",r:"Para imaginar: *if* + passado, e *would* + verbo no resultado. *If I had money, I would buy a house*.",alt:"“-sse” vira passado: tivesse = *had*. “-ria” vira *would*: compraria = *would buy*. Os dois *would* juntos, nunca.",bad:"if I would have money, I would buy it",ok:"if I had money, I would buy it"},
ifwere:{u:"10",n:"Se eu fosse: if I were",f:"Frase",r:"“Se eu fosse” é *if I were*, com todas as pessoas: *if I were you*, *if she were rich*.",alt:"Guarde a frase pronta: *If I were you*. Ela serve para dar conselho. *Was* se ouve na conversa e também é aceito aqui.",bad:"if I would be you",ok:"if I were you"},
passive:{u:"11",n:"É feito, foi feito",f:"Verbos",r:"*Be* + terceira forma põe a coisa na frente: *it is made here*, *it was built in 1990*. Quem fez vem com *by*.",alt:"Traduza peça por peça: “foi” = *was*, “construída” = *built*. São sempre duas peças, e a segunda é a terceira forma.",bad:"it was build in 1990",ok:"it was built in 1990"},
bornbe:{u:"11",n:"Nascer: be born",f:"Verbos",r:"“Nascer” em inglês é “ser nascido”: *I was born*, *they were born*. *Born* nunca anda sozinho.",alt:"Decore com a sua data: *I was born in…* Na pergunta, o *be* vai para a frente: *Where were you born?*",bad:"I borned in May",ok:"I was born in May"},
mustnt:{u:"12",n:"Não pode ou não precisa",f:"Frase",r:"Proibido é *must not* ou *can't*. “Não precisa” é *don't have to*: a pessoa escolhe.",alt:"Pergunte: eu levo bronca se fizer? Se leva, *must not*. Se tanto faz, *don't have to*.",bad:"it is free, you must not pay",ok:"it is free, you don't have to pay"},
mustbe:{u:"12",n:"Deve ser, talvez, não pode ser",f:"Frase",r:"Quase certeza que sim: *must be*. Talvez: *might be*. Quase certeza que não: *can't be*.",alt:"Pense em porcentagem: *must be* é 95%, *might be* é 50%, *can't be* é 0%. *Should be* é o que seria certo, não o que você conclui.",bad:"she worked all day, she should be tired",ok:"she worked all day, she must be tired"},
haveto:{u:"12",n:"Ter que: have to",f:"Verbos",r:"*Have to* é verbo comum: *do I have to…?*, *she has to*, *I had to*. *Must* não aceita *do* nem *to*.",alt:"São sempre três peças: *have* + *to* + verbo puro. Só o *have* muda: *has to go*, *had to go*.",bad:"do you must work today?",ok:"do you have to work today?"},
pastperf:{u:"13",n:"Já tinha feito: had",f:"Verbos",r:"O que aconteceu antes de outro momento do passado usa *had* + a terceira forma: *she had left*. *Had* serve para todas as pessoas.",alt:"“Tinha saído” tem duas peças: tinha = *had*, saído = *left*. Não troque por *has* nem por *was*.",bad:"the movie had start when we arrived",ok:"the movie had started when we arrived"},
hadwhen:{u:"13",n:"O que veio primeiro",f:"Juntar ideias",r:"São dois momentos no passado. O *had* vai no que aconteceu **primeiro**: *when I arrived, she had left*.",alt:"Desenhe uma linha do tempo. O ponto da esquerda ganha *had*. O da direita fica no passado comum.",bad:"she realized that she loses the ticket",ok:"she realized that she had lost the ticket"},
perfcont:{u:"14",n:"Está fazendo há um tempo",f:"Verbos",r:"O que começou antes e ainda não parou usa *have been* + *-ing*: *I have been waiting for an hour*.",alt:"“Estou esperando há uma hora” usa o presente no português. Em inglês são três peças: *have*, *been*, *waiting*.",bad:"I am waiting for an hour",ok:"I have been waiting for an hour"},
perfcount:{u:"14",n:"Quantos terminou, ou desde quando sabe",f:"Verbos",r:"Se você conta o que terminou, use *have* + a terceira forma: *I have read two books*. Com *know*, *want* e *have* também: *I have known her for years*.",alt:"Dá para responder “quantos?”, “quantas vezes?”? Então não use *been* com *-ing*.",bad:"I have been reading two books this month",ok:"I have read two books this month"},
reported:{u:"15",n:"Ela disse que…",f:"Juntar ideias",r:"Para contar o que alguém falou, volte um passo no tempo: “I am tired” vira *she said she was tired*.",alt:"O português faz igual: “estou” vira “estava”, “vou” vira “ia”. Pedido vira *told me to wait*.",bad:"she told me that she is tired last night",ok:"she told me that she was tired"},
askedif:{u:"15",n:"Ela perguntou se, onde…",f:"Juntar ideias",r:"Pergunta contada fica na ordem comum, sem *do* nem *did*: *she asked where I lived*. “Perguntou se” é *asked if*.",alt:"Olhe o fim da frase: sem ponto de interrogação, a ordem é a comum.",bad:"she asked where did I live",ok:"she asked where I lived"},
whose:{u:"16",n:"Cujo, de quem: whose",f:"Juntar ideias",r:"“Cujo”, “cuja” e “de quem” são *whose*: *a friend whose brother is an artist*. Depois vem o nome, sem *the*.",alt:"*Whose* já diz de quem é. Se sobrou *his* ou *her*, tire.",bad:"a friend who his brother is an artist",ok:"a friend whose brother is an artist"},
whichcomma:{u:"16",n:"“O que” da frase inteira: which",f:"Juntar ideias",r:"Depois da vírgula, “o que” é *which*: *He was late, which was rude*.",alt:"*What* também é “o que”, mas não depois da vírgula, falando do que já foi dito.",bad:"he was late, what was rude",ok:"he was late, which was rude"},
prepend:{u:"16",n:"Com quem, de que: no fim",f:"Juntar ideias",r:"*To*, *with* e *about* ficam no fim: *the man I talked to*, *the movie I told you about*.",alt:"O português põe antes: “com quem falei”. O inglês deixa para o final: *I talked to*.",bad:"the man I talked",ok:"the man I talked to"},
gerund:{u:"17",n:"Verbos que pedem -ing",f:"Verbos",r:"Depois de *enjoy*, *mind*, *keep*, *suggest*, *finish*, *avoid* e *stop*, a ação leva *-ing*: *I enjoy cooking*.",alt:"“Gosto de cozinhar” e “quero cozinhar” usam a mesma forma. Em inglês, o verbo de antes decide: aqui ele pede *-ing*.",bad:"I enjoy to cook",ok:"I enjoy cooking"},
infin:{u:"17",n:"Verbos que pedem to",f:"Verbos",r:"Depois de *hope*, *expect*, *refuse*, *offer*, *decide* e *promise*, a ação leva *to*: *he refused to help*.",alt:"São verbos que olham para a frente: a ação ainda vai acontecer.",bad:"he refused helping",ok:"he refused to help"},
ingprep:{u:"17",n:"Sem dizer, bom em desenhar: -ing",f:"Verbos",r:"Depois de *before*, *without*, *for*, *at*, *of* e *about*, a ação leva *-ing*: *without saying*.",alt:"“Sem dizer”, “antes de sair”, “por ajudar”: palavrinha pequena antes, *-ing* depois.",bad:"he left without to say goodbye",ok:"he left without saying goodbye"},
phrasal:{u:"18",n:"Verbos de duas peças",f:"Verbos",r:"*Give up*, *look for*, *turn off*: a segunda peça faz parte do verbo e muda o sentido.",alt:"Trocar a palavrinha é trocar o verbo: *look for* é procurar, *look after* é cuidar.",bad:"do not give",ok:"do not give up"},
phrorder:{u:"18",n:"It e them ficam no meio",f:"Verbos",r:"Com *it*, *them*, *me* ou *you*, a coisa fica entre as duas peças: *turn it off*.",alt:"Com nome, os dois jeitos valem: *turn off the light*, *turn the light off*. Com *it*, só no meio.",bad:"turn off it",ok:"turn it off"},
phrkeep:{u:"18",n:"Os que não se separam",f:"Verbos",r:"*Look after*, *look for*, *get off* e *run out of* ficam juntos: *she looks after him*.",alt:"Aqui a pessoa ou a coisa vem sempre depois: *look for it*, *get off the bus*, *run out of milk*.",bad:"she looks him after",ok:"she looks after him"},
indirect:{u:"19",n:"Você sabe onde fica: ordem comum",f:"Frases e perguntas",r:"Depois de *Do you know*, *Could you tell me* e *I wonder*, a ordem é comum: *where the bank is*.",alt:"A inversão acontece uma vez só, no começo da frase. O *do* e o *does* de dentro somem.",bad:"do you know where is the bank",ok:"do you know where the bank is"},
indif:{u:"19",n:"Você sabe se: if",f:"Frases e perguntas",r:"“Você sabe se…” é *Do you know if…*, com a ordem comum depois: *if it is open*.",alt:"Pergunta de sim ou não precisa de *if* para entrar em outra pergunta.",bad:"do you know is it open",ok:"do you know if it is open"},
couldyou:{u:"19",n:"Pedir com educação",f:"Frases e perguntas",r:"“Você poderia” é *Could you* e o verbo puro: *Could you help me?* Com *Would you mind*, o verbo leva *-ing*.",alt:"“Eu gostaria de” é *I would like to*. *Could*, *would* e *would like* deixam o pedido mais gentil.",bad:"could you to help me",ok:"could you help me"},
muchmany:{u:"20",n:"Quanto e quantos: much, many",f:"Nomes e palavrinhas",r:"Com o que se conta, *many*: *how many eggs*. Com o que não se conta, *much*: *how much milk*.",alt:"Teste: dá para dizer “um, dois, três”? Então é *many*. Dinheiro, tempo e água pedem *much*.",bad:"how many money do you have",ok:"how much money do you have"},
fewlittle:{u:"20",n:"Poucos e alguns: few, a few, little",f:"Nomes e palavrinhas",r:"*Few* e *a few* vão com o que se conta. *Little* e *a little*, com o que não se conta.",alt:"O *a* muda o sentido: *few* é “poucos”, quase nenhum. *A few* é “alguns”.",bad:"I have little friends here",ok:"I have few friends here"},
tooenough:{u:"20",n:"Demais e o bastante: too, enough",f:"Nomes e palavrinhas",r:"“Demais” é *too* com qualidade (*too big*), *too many* ou *too much* com nome. *Enough* vem depois da qualidade e antes do nome.",alt:"*Big enough*, mas *enough money*. E *too* vem antes: *too loud*, *too many people*.",bad:"he is not enough old",ok:"he is not old enough"},
although:{u:"21",n:"Embora: although",f:"Ligar frases",r:"*Although* junta duas partes: *Although it was late, we stayed*. Não ponha *but* na segunda.",alt:"“Embora” e “mas” não andam juntos nem em português. Escolha um: *although* ou *but*.",bad:"although it rained but we went out",ok:"although it rained we went out"},
however:{u:"21",n:"Porém: however",f:"Ligar frases",r:"*However* começa a frase nova, depois do ponto, e leva vírgula: *It was late. However, we stayed*.",alt:"Teste: dá para pôr uma vírgula logo depois? *However, we stayed* dá. Depois de *although* vem direto alguém e um verbo.",bad:"it was late although we stayed",ok:"it was late however we stayed"},
sothat:{u:"21",n:"Para que: so that",f:"Ligar frases",r:"*So that* mostra o objetivo: *Speak slowly so that I can understand*. No passado, use *could* ou *would*.",alt:"“Para que” tem duas palavras, e *so that* também. *For* sozinho não abre uma frase com verbo.",bad:"speak slowly for I understand",ok:"speak slowly so that I can understand"},
wish:{u:"22",n:"Desejo de agora: I wish",f:"Tempos",r:"*I wish* + um passo para o passado: *I wish I **had** time*, *I wish I **could** stay*, *I wish it **were** summer*.",alt:"O desejo é o contrário da realidade: *I do not have time*, então *I wish I had time*.",bad:"I wish I have more time",ok:"I wish I had more time"},
wishhad:{u:"22",n:"Desejo sobre o passado: I wish I had…",f:"Tempos",r:"Já passou e não dá para mudar: *I wish I **had called** you*. É *had* + a terceira forma.",alt:"“Queria ter ligado” tem três peças, e o inglês também: *wish* + *had* + *called*.",bad:"I wish I called you yesterday",ok:"I wish I had called you yesterday"},
havedone:{u:"22",n:"Mandar fazer: have it fixed",f:"Verbos",r:"*Have* + a coisa + a terceira forma: *I **had** my car **fixed***. Outra pessoa fez o serviço.",alt:"A coisa fica no meio. *I had fixed the car* é outra frase: “eu tinha consertado o carro”.",bad:"I had fixed my car by a mechanic",ok:"I had my car fixed by a mechanic"},
cond3:{u:"23",n:"Se eu soubesse, teria ido",f:"Frases com if",r:"Passado que não aconteceu: *If I **had known**, I **would have gone***. Na parte do *if*, *had* + a terceira forma.",alt:"Na parte do *if* nunca entra *would*. *If I had known*, e não *if I would have known*.",bad:"If I would have known, I would have gone",ok:"If I had known, I would have gone"},
wouldhave:{u:"23",n:"Teria feito: would have",f:"Verbos",r:"“Teria” é *would have* + a terceira forma: *I **would have helped***. O *have* não muda, nem com *she*.",alt:"São três peças: *would*, *have* e o verbo. Falta uma? *I would gone* não existe.",bad:"I would helped you",ok:"I would have helped you"},
couldhave:{u:"23",n:"Poderia ter feito: could have",f:"Verbos",r:"“Poderia ter” é *could have* + a terceira forma: *You **could have called***. Era possível, mas não aconteceu.",alt:"Troque *would* por *could*, e o resto fica igual: *would have gone*, *could have gone*.",bad:"You could called me",ok:"You could have called me"},
mixnow:{u:"24",n:"Se tivesse feito, hoje seria",f:"Frases com if",r:"A causa é de antes e o resultado é de hoje: *If I **had studied**, I **would be** a doctor now*.",alt:"Olhe cada parte sozinha. De antes: *had studied*. De hoje: *would be*.",bad:"If I had studied, I would have been a doctor now",ok:"If I had studied, I would be a doctor now"},
mixpast:{u:"24",n:"Se eu fosse assim, teria feito",f:"Frases com if",r:"Um jeito de ser que continua, com resultado de antes: *If I **were** rich, I **would have bought** it*.",alt:"“Se eu fosse” é *if I were*. “Teria comprado” é *would have bought*. Cada parte no seu tempo.",bad:"If I am rich, I would have bought it",ok:"If I were rich, I would have bought it"},
ifonly:{u:"24",n:"Se ao menos: if only",f:"Frases com if",r:"*If only* + um passo para o passado: *If only I **knew**!* Para o que já passou: *If only I **had known**!*",alt:"A ordem importa. *If only* é “se ao menos”; *only if* é “só se”.",bad:"Only if I had more time!",ok:"If only I had more time!"},
musthave:{u:"25",n:"Deve ter: must have",f:"Verbos",r:"Conclusão sobre o que já passou: *She **must have left***. É *must have* + a terceira forma.",alt:"*Must have* conclui: “deve ter”. *Should have* reclama: “deveria ter”.",bad:"She must left early",ok:"She must have left early"},
mighthave:{u:"25",n:"Pode ter, talvez tenha: might have",f:"Verbos",r:"É só uma possibilidade: *He **might have missed** the bus*. Também vale *may have* e *could have*.",alt:"*Can have* não serve para “pode ter”. Na pergunta, use *could*: *Who could have done it?*",bad:"He can have missed the bus",ok:"He might have missed the bus"},
canthave:{u:"25",n:"Não pode ter: can’t have",f:"Verbos",r:"Quase certeza de que não aconteceu: *He **can’t have left***. Também vale *couldn’t have*.",alt:"É o contrário de *must have*. A luz está acesa? *He can’t have left*. Está apagada? *He must have left*.",bad:"He can’t left",ok:"He can’t have left"},
beingdone:{u:"26",n:"Está sendo feito: is being",f:"Verbos",r:"A ação está acontecendo com a coisa: *It **is being built***. É *is being* + a terceira forma. No passado, *was being built*.",alt:"Depois de *is* vem *being*. Depois de *has* vem *been*. *Is been* não existe.",bad:"The bridge is been repaired",ok:"The bridge is being repaired"},
passmodal:{u:"26",n:"Vai ser, precisa ser, já foi feito",f:"Verbos",r:"O *be* muda, o fim fica: *will **be** built*, *must **be** paid*, *has **been** sold*.",alt:"Sem o *be*, quem recebe a ação passa a fazer: *The house will sold* não existe.",bad:"The house will sold",ok:"The house will be sold"},
saidto:{u:"26",n:"Dizem que é: is said to",f:"Montar a frase",r:"Pessoa + *is said to* + verbo: *She **is said to be** rich*. Com esperar: *It **is expected to** rain*.",alt:"Na conversa, *They say she is rich* diz o mesmo. *Is said to* aparece em notícia e em texto.",bad:"She is said that is rich",ok:"She is said to be rich"},
repdoing:{u:"27",n:"Sugerir, admitir, negar: -ing",f:"Verbos",r:"*Suggest*, *recommend*, *admit* e *deny* pedem *-ing*: *She **suggested going** by train*.",alt:"*Suggest* não leva pessoa nem *to*. *She suggested me to go* não existe.",bad:"She suggested me to go by train",ok:"She suggested going by train"},
repprep:{u:"27",n:"Acusar de, insistir em, desculpar-se por",f:"Verbos",r:"Cada verbo tem a sua palavrinha, e depois vem *-ing*: *accuse **of***, *insist **on***, *apologize **for***.",alt:"Não traduza a palavrinha: insistir **em** é *insist **on***, e parabenizar **por** é *congratulate **on***.",bad:"They accused him to lie",ok:"They accused him of lying"},
repto:{u:"27",n:"Convencer a, ameaçar: to",f:"Verbos",r:"*Persuade*, *encourage* + pessoa + *to*: *He **persuaded me to** stay*. *Threaten* e *claim*, direto com *to*.",alt:"Para o “não”, o *not* vem antes do *to*: *persuaded me **not to** go*.",bad:"He persuaded me of stay",ok:"He persuaded me to stay"},
futperf:{u:"28",n:"Vou ter terminado: will have finished",f:"Verbos",r:"Antes do prazo, já vai estar pronto: *By Friday, I **will have finished***. É *will have* + a terceira forma.",alt:"*Have* não muda, nem com *she*. *I will finished* não existe.",bad:"By Friday, I will finished",ok:"By Friday, I will have finished"},
futcont:{u:"28",n:"Vou estar fazendo: will be doing",f:"Verbos",r:"Naquela hora, a ação vai estar no meio: *At ten, I **will be sleeping***. É *will be* + *-ing*.",alt:"Sem o *be*, o *-ing* fica solto: *I will working* não existe.",bad:"I will working on Saturday",ok:"I will be working on Saturday"},
bytime:{u:"28",n:"Até: by ou until",f:"Tempo",r:"Prazo é *by*: *Finish it **by** Friday*. Continuar até lá é *until*: *Work **until** Friday*. Depois de *by the time*, o verbo fica no presente.",alt:"Se dá para dizer “no máximo até”, é *by*.",bad:"I will finish it until Friday",ok:"I will finish it by Friday"},
whodoing:{u:"29",n:"O homem sentado ali: -ing",f:"Montar a frase",r:"Para dizer qual, junte a ação com *-ing*: *the man **sitting** there*. É *who is sitting* sem o *who is*.",alt:"Tire *who* e *is* juntos. *The man who sitting there* ficou pela metade.",bad:"The man who sitting there is my boss",ok:"The man sitting there is my boss"},
whatdone:{u:"29",n:"O carro roubado ontem",f:"Montar a frase",r:"Se a coisa recebe a ação, use a terceira forma: *the car **stolen** yesterday*, *shoes **made** in Italy*.",alt:"Pergunte: ele faz ou recebe? Faz, *-ing*. Recebe, terceira forma.",bad:"The car stealing yesterday was mine",ok:"The car stolen yesterday was mine"},
inwith:{u:"29",n:"De casaco azul, de barba: in, with",f:"Palavras pequenas",r:"O “de” que descreve: roupa com *in*, corpo ou objeto com *with*. *The man **in** the hat, **with** a beard*.",alt:"*Of* não descreve ninguém: *the woman of red scarf* não existe.",bad:"Who is the woman of red scarf?",ok:"Who is the woman in the red scarf?"},
whatineed:{u:"30",n:"O que eu preciso é: what I need is",f:"Montar a frase",r:"“O que”, no sentido de “a coisa que”, é *what*: ***What** I need **is** silence*. Depois vem *is* ou *was*, direto.",alt:"Sem *it* e sem *of*: *What I need it is of silence* não existe.",bad:"The what I need is silence",ok:"What I need is silence"},
itwas:{u:"30",n:"Foi a Ana que: it was Ana who",f:"Montar a frase",r:"Para dizer que foi essa pessoa, e não outra: ***It was** Ana **who** called*. Com coisa ou hora, *that*.",alt:"A frase nunca começa com *Was* sozinho, a não ser em pergunta: *Was it you?*",bad:"Was Ana who broke the glass",ok:"It was Ana who broke the glass"},
dodo:{u:"30",n:"Eu gosto, sim: I do like it",f:"Verbos",r:"O “sim” que insiste é *do*, *does* ou *did* antes do verbo: *I **do** like it*, *I **did** call*.",alt:"O verbo depois fica puro: *She does **care***, *I did **lock** it*.",bad:"I like you yes",ok:"I do like you"},
phrthree:{u:"31",n:"Três peças: put up with, get rid of",f:"Verbos",r:"Guarde o pacote inteiro com um sentido só: *put up with* é aguentar, *come up with* é bolar, *get rid of* é se livrar.",alt:"A última peça não pode faltar, e cada pacote tem a sua: *with*, *of*, *to*, *on* ou *for*.",bad:"I can not put up this noise",ok:"I can not put up with this noise"},
phrend:{u:"31",n:"It no fim: get rid of it",f:"Montar a frase",r:"Nos pacotes de três peças, nada entra no meio. *It*, *him* e *them* vão no fim: *get rid of **it***.",alt:"É diferente de *turn it off*, que tem só duas peças.",bad:"Get it rid of",ok:"Get rid of it"},
phrtoing:{u:"31",n:"Look forward to seeing: -ing",f:"Verbos",r:"Depois do pacote, o verbo leva *-ing*, mesmo quando a última peça é *to*: *I look forward to **seeing** you*.",alt:"Este *to* vale como *with* ou *of*. Não é o *to* de *want to*.",bad:"I am looking forward to see you",ok:"I am looking forward to seeing you"},
politeask:{u:"32",n:"Pedir com jeito: could you, would you mind",f:"Frases do dia a dia",r:"Com quem você não conhece: *Could you please…?*, *Would you mind* + *-ing*, *I would like to*. Com amigos, *Can you*.",alt:"*I want* e *Can you* não são erro. Só soam bruscos num pedido formal.",bad:"Would you mind to reschedule the meeting?",ok:"Would you mind rescheduling the meeting?"},
mailset:{u:"32",n:"Frases prontas de e-mail",f:"Frases do dia a dia",r:"Começo: *I am writing to ask…* Anexo: *Please find attached…* Fecho: *I look forward to hearing from you.*",alt:"Não traduza “segue em anexo” nem “aguardo retorno” palavra por palavra.",bad:"I write for ask about my order",ok:"I am writing to ask about my order"},
plainway:{u:"32",n:"Entre amigos: let me know, thanks",f:"Frases do dia a dia",r:"Para amigos, o curto é o certo: *Let me know!*, *Sorry I’m late!*, *Thanks!*, *Can you help me?*",alt:"*Please inform me* para uma amiga parece carta de banco.",bad:"Know to me if there is an update!",ok:"Let me know if there is an update!"},
unlessif:{u:"33",n:"A não ser que: unless",f:"Ligar frases",r:"*Unless* já traz o “não” dentro e pede o presente: *It will not heal **unless you rest***.",alt:"Teste: troque por *if… not*. *Unless you rest* é igual a *if you do not rest*.",bad:"It will not heal unless you do not rest",ok:"It will not heal unless you rest"},
aslongas:{u:"33",n:"Contanto que: as long as",f:"Ligar frases",r:"*As long as* põe uma condição, com o verbo no presente: *You can go **as long as** you rest*.",alt:"São três palavras, com *as* dos dois lados e sem *that*.",bad:"You can run as long that the pain does not come back",ok:"You can run as long as the pain does not come back"},
whereas:{u:"33",n:"Ao passo que: whereas",f:"Ligar frases",r:"*Whereas* põe duas coisas lado a lado para mostrar a diferença: *I like tea, **whereas** he likes coffee*.",alt:"No dia a dia, *while* também serve.",bad:"I like tea, to the step that he likes coffee",ok:"I like tea, whereas he likes coffee"},
despiting:{u:"33",n:"Apesar de: despite",f:"Ligar frases",r:"Depois de *despite* vem um nome ou *-ing*: ***despite** the pain*, *despite **being** sick*. Sem *of*.",alt:"Se depois vem uma frase inteira, com quem e verbo, use *although*.",bad:"Despite of the pain, she went to work",ok:"Despite the pain, she went to work"},
gonnawanna:{u:"34",n:"Gonna, wanna, gotta",f:"Verbos",r:"Na fala, *going to* vira *gonna*, *want to* vira *wanna* e *have got to* vira *gotta*: *I’m **gonna** call you*.",alt:"O *am, is, are* não some, e o *to* já está dentro. Por escrito, no trabalho, use a forma inteira.",bad:"I gonna to call you",ok:"I am gonna call you"},
kindof:{u:"34",n:"Meio, meio que: kind of",f:"Frases do dia a dia",r:"“Meio cansado” é ***kind of** tired*. “Eu meio que gosto” é *I **kind of** like it*, antes do verbo.",alt:"*Half* é metade de uma quantidade: *half an hour*.",bad:"I am half tired",ok:"I am kind of tired"},
youknow:{u:"34",n:"Sabe, quer dizer, enfim",f:"Frases do dia a dia",r:"“Sabe” é *you know*, “quer dizer” é *I mean*, e “enfim”, para mudar de assunto, é *anyway*.",alt:"São frases prontas. Traduzir palavra por palavra não funciona.",bad:"It wants to say, he is nice",ok:"I mean, he is nice"},
notonly:{u:"35",n:"Não só…, como também",f:"Dar força",r:"*Not only* na frente pede ordem de pergunta: *Not only **did he** lie, but he also took a bribe*.",alt:"Pense na pergunta *Did he lie?* e ponha *Not only* antes dela. Depois vem *but he also*, na ordem normal.",bad:"Not only he lied, but he also left",ok:"Not only did he lie, but he also left"},
neverfirst:{u:"35",n:"Nunca, raramente, só então na frente",f:"Dar força",r:"Quando *never*, *rarely* ou *only then* abre a frase, a ordem vira de pergunta: *Never **have I** seen this*.",alt:"A palavra de força pula para a frente e puxa a ajuda com ela: *have I*, *do I*, *did I*.",bad:"Never I have seen this",ok:"Never have I seen this"},
hadi:{u:"35",n:"Se eu soubesse, sem o if: Had I…",f:"Frases com if",r:"Tire o *if* e comece com *had*: ***Had I** known, I would have gone*. É mais formal.",alt:"Ou *If I had known*, ou *Had I known*. O *not* fica depois da pessoa: *Had he not called*.",bad:"If had I known, I would have gone",ok:"Had I known, I would have gone"},
ratherpast:{u:"36",n:"Eu preferia que você…",f:"Verbos",r:"*I would rather* + outra pessoa pede um passo para o passado: *I would rather you **stayed***.",alt:"Quem prefere é quem faz? Verbo puro: *I would rather **stay***. Outra pessoa faz? Passado: *I would rather you **stayed***.",bad:"I would rather you don't smoke here",ok:"I would rather you did not smoke here"},
timepast:{u:"36",n:"Já está na hora de nós…",f:"Verbos",r:"*It is time* + a pessoa pede um passo para o passado: *It is time we **left***.",alt:"Fala de agora, com verbo no passado, porque já devia ter acontecido: *It is time you **went** to bed*.",bad:"It is time we leave",ok:"It is time we left"},
asif:{u:"36",n:"Como se: as if",f:"Ligar frases",r:"“Como se” é *as if* + um passo para o passado: *He talks as if he **knew** everything*.",alt:"Com *be*, use *were* para todos: *as if I **were***. Se já aconteceu: *as if I **had seen** it*.",bad:"He talks like if he knows everything",ok:"He talks as if he knew everything"},
seemsto:{u:"37",n:"Parece: seems to",f:"Verbos",r:"*Seems to* + o verbo puro mostra que você não garante: *He **seems to know***.",alt:"Já aconteceu? *Seems to have* + a terceira forma: *He seems **to have forgotten***.",bad:"He seems know the answer",ok:"He seems to know the answer"},
tendsto:{u:"37",n:"Tende a: tends to",f:"Verbos",r:"*Tend to* + o verbo puro fala do que costuma acontecer: *People **tend to forget***.",alt:"É um verbo comum: *I tend to*, *she tends to*, *do you tend to…?*",bad:"People have tendency to forget",ok:"People tend to forget"},
likelyto:{u:"37",n:"É provável que: is likely to",f:"Verbos",r:"A pessoa ou a coisa + *is likely to* + o verbo puro: *Prices **are likely to rise***.",alt:"“Ter mais chance de” é *be more likely to*: *She is **more likely to** win*.",bad:"Prices are probable to rise",ok:"Prices are likely to rise"},
havingdone:{u:"38",n:"Tendo feito: having done",f:"Ligar frases",r:"*Having* + a terceira forma mostra o que veio antes: *Having **finished**, he left*.",alt:"No “não”, o *not* abre a frase: *Not having **eaten**, he was weak*.",bad:"Have finished the work, he left",ok:"Having finished the work, he left"},
notknowing:{u:"38",n:"Sem saber: not knowing",f:"Ligar frases",r:"O verbo com *-ing* no começo dá o motivo: *Not **knowing** the way, I asked*.",alt:"A pessoa depois da vírgula é quem faz as duas coisas: *Walking home, **I** saw a wolf*.",bad:"Without know the way, I asked",ok:"Not knowing the way, I asked"},
giventhat:{u:"38",n:"Dado que: given that",f:"Ligar frases",r:"“Dado que” é *given that* + a frase: *Given that **it is late**, let’s go*.",alt:"Com uma coisa só, tire o *that*: *Given **the price**, it is not bad*.",bad:"Giving that it is late, let us go",ok:"Given that it is late, let us go"},
risein:{u:"39",n:"Uma alta em: a rise in",f:"Palavras que andam juntas",r:"O que sobe, desce ou melhora pede *in*: *a rise **in** prices*, *a decline **in** sales*.",alt:"No texto formal, o verbo vira nome: *prices rose* vira *there was **a rise in** prices*.",bad:"There was a rise of the prices",ok:"There was a rise in prices"},
decisionto:{u:"39",n:"A decisão de: the decision to",f:"Palavras que andam juntas",r:"*Decision*, *proposal*, *attempt* e *right* pedem *to* + o verbo puro: *the decision **to close***.",alt:"A peça toda pode abrir a frase: ***The decision to close** was hard*.",bad:"The decision of close was hard",ok:"The decision to close was hard"},
dueto:{u:"39",n:"Devido a: due to",f:"Ligar frases",r:"*Due to* + uma coisa: *due to **the rain***.",alt:"Para uma frase inteira, use *because*: *because **it rained***.",bad:"It was canceled due the rain",ok:"It was canceled due to the rain"},
themore:{u:"46",n:"Quanto mais…, mais: the more…",f:"Comparar",r:"Ponha *the* + a forma de comparar nas duas metades: ***The more** I read, **the less** I know*.",alt:"A palavra curta ganha *-er*: *The **longer** we wait, the **worse** it gets*.",bad:"More we wait, worse it gets",ok:"The more we wait, the worse it gets"},
whiletrue:{u:"46",n:"É verdade que…, mas: while it is true",f:"Ligar frases",r:"Admita primeiro e vire depois: ***While it is true that** it is expensive, it works*. Sem *but*.",alt:"Quer usar *but*? Então tire o *while*: *It is true that it is expensive, **but** it works*.",bad:"While it is true that it is far, but it is worth it",ok:"While it is true that it is far, it is worth it"},
nodenying:{u:"46",n:"Não há como negar: there is no denying",f:"Verbos",r:"“Não há como” + verbo é *there is no* + *-ing*: *There is no **denying** it*.",alt:"Serve com outros verbos: *There is no **knowing** who did it*.",bad:"There is no how to deny it",ok:"There is no denying it"},
tosum:{u:"46",n:"Resumindo, considerando tudo",f:"Ligar frases",r:"Para fechar uma ideia: ***To sum up**, I agree*. Para pesar tudo: ***All things considered**, it was good*.",alt:"*Resume* não é resumir: é continuar depois de uma pausa.",bad:"Resuming, I agree with you",ok:"To sum up, I agree with you"},
idiomfix:{u:"45",n:"Expressão inteira: an arm and a leg",f:"Frases do dia a dia",r:"A expressão é uma peça só: *cost **an arm and a leg***, *spill **the beans***. Só o verbo muda de tempo.",alt:"Quando há uma pessoa dentro, ela também muda: *pull **my** leg*, *pull **his** leg*.",bad:"The wedding cost the eyes of the face",ok:"The wedding cost an arm and a leg"},
notexactly:{u:"45",n:"Ironia leve: not exactly",f:"Frases do dia a dia",r:"“Não é exatamente barato” é *it is **not exactly** cheap*: um jeito leve de dizer que é caro.",alt:"*Not* vem antes de *exactly*, e os dois vêm antes da palavra.",bad:"It is exactly not cheap",ok:"It is not exactly cheap"},
tellme:{u:"45",n:"Nem me fale, até parece",f:"Frases do dia a dia",r:"“Nem me fale!” é *Tell me about it!* “Até parece!” é *Yeah, right!* “Era só o que faltava!” é *That’s all I need!*",alt:"São respostas prontas. O tom da voz faz a ironia.",bad:"Do not tell me! I hate Mondays",ok:"Tell me about it! I hate Mondays"},
sodoi:{u:"44",n:"Eu também: so do I",f:"Ligar frases",r:"“E eu também” é *and **so do I***: *so*, o verbo pequeno e a pessoa. O verbo é o da frase: *He **is** tired, and so **am** I*.",alt:"Sem verbo pequeno na frase, entra *do*, *does* ou *did*: *He left, and so **did** I*.",bad:"He likes coffee, and I also",ok:"He likes coffee, and so do I"},
neitherdo:{u:"44",n:"Eu também não: neither do I",f:"Ligar frases",r:"“E eu também não” é *and **neither do I***. *Neither* já é negativo, então o verbo fica sem *not*.",alt:"O verbo pequeno é o mesmo da primeira parte: *He **can’t** swim, and neither **can** she*.",bad:"He does not smoke, and neither I do not",ok:"He does not smoke, and neither do I"},
ifso:{u:"44",n:"If so, I think so, I hope not",f:"Ligar frases",r:"*So* e *not* valem pela frase inteira: *I think **so**. I hope **not**. **If so**, call me.*",alt:"“Se for assim” é *if so*. “Se não for” é *if not*.",bad:"Is she coming? I think that yes",ok:"Is she coming? I think so"},
formerlatter:{u:"44",n:"O primeiro e o segundo: the former, the latter",f:"Nomes e palavrinhas",r:"De dois já citados, o primeiro é ***the former***, e o segundo é ***the latter***.",alt:"Só para dois. *Latter* tem dois tês; *later* é “mais tarde”.",bad:"Tea or coffee? I prefer the later",ok:"Tea or coffee? I prefer the latter"},
phrwork:{u:"40",n:"Verbos do trabalho: call off, fall through",f:"Verbos",r:"Cada par tem um sentido só: *call off* é cancelar, *fall through* é não dar certo, *carry out* é executar.",alt:"Trocar a segunda peça muda tudo: *call **off*** cancela, *call **back*** liga de volta.",bad:"The deal fell down",ok:"The deal fell through"},
phrsplit:{u:"40",n:"It no meio: sort it out",f:"Montar a frase",r:"Em *sort out*, *call off* e *hand over*, *it* e *them* ficam no meio: *sort **it** out*.",alt:"Com nome, os dois jeitos valem: *call off **the meeting***, *call **the meeting** off*.",bad:"Sort out it",ok:"Sort it out"},
phrstay:{u:"40",n:"Os que não abrem: look into it",f:"Montar a frase",r:"*Look into*, *run into* e *follow up on* não se separam: a coisa vem no fim, *look into **it***.",alt:"Se a última peça é *into*, *on* ou *of*, nada entra no meio.",bad:"I will look it into",ok:"I will look into it"},
thatsaid:{u:"41",n:"Dito isso: that said",f:"Juntar ideias",r:"*That said* abre a frase, com vírgula, e traz o outro lado do que você acabou de dizer.",alt:"“Dito isso” é *that* na frente e *said* depois. Também vale *having said that*.",bad:"Said this, I like it",ok:"That said, I like it"},
tobefair:{u:"41",n:"Justiça seja feita: to be fair",f:"Juntar ideias",r:"*To be fair* defende um pouco quem você acabou de criticar.",alt:"*Fair* é justo. *Just*, aqui, viraria “só”.",bad:"To be just, he tried",ok:"To be fair, he tried"},
asithappens:{u:"41",n:"Por coincidência: as it happens",f:"Juntar ideias",r:"*As it happens* traz um fato que combina com a conversa.",alt:"As três palavras vão sempre juntas e no presente: *as it happens*.",bad:"How it happens, I know her",ok:"As it happens, I know her"},
mindyou:{u:"41",n:"Se bem que: mind you",f:"Juntar ideias",r:"*Mind you* traz um detalhe que você lembrou agora e que muda um pouco o que disse.",alt:"É de conversa. Vem sozinho no começo: *mind you*, vírgula, a frase inteira.",bad:"If well that it was free",ok:"Mind you, it was free"},
neednothave:{u:"43",n:"Fiz à toa: need not have",f:"Verbos",r:"“Não precisava ter trazido” (trouxe à toa) é *You **need not have** brought it*, com a terceira forma.",alt:"*I **didn’t need to** pay* só diz que não foi preciso. *I **needn’t have** paid* diz que paguei à toa.",bad:"You did not need bring food",ok:"You need not have brought food"},
supposedto:{u:"43",n:"Era para: was supposed to",f:"Verbos",r:"“Era para eu assinar” é *I **was supposed to** sign*: começa com a pessoa, e o verbo fica puro.",alt:"“Não era para” é *was **not** supposed to*. No presente, *I **am** supposed to*.",bad:"It was for me to sign here",ok:"I was supposed to sign here"},
boundto:{u:"43",n:"Com certeza vai: is bound to",f:"Verbos",r:"“Com certeza vai chover” é *It **is bound to** rain*: *be*, *bound to* e o verbo puro.",alt:"É mais forte do que *is likely to*, que é só “é provável”.",bad:"It bounds to rain",ok:"It is bound to rain"},
mightaswell:{u:"43",n:"Já que é assim: might as well",f:"Verbos",r:"Quando não há nada melhor a fazer: *We **might as well** stay*. O verbo vem puro.",alt:"*You **had better** go* é conselho. *You **might as well** go* é “já que é assim, vá”.",bad:"We might as well to stay",ok:"We might as well stay"},
colladj:{u:"42",n:"Força com par certo: highly unlikely",f:"Palavras que andam juntas",r:"*Highly* anda com avaliação (*unlikely, qualified*), *deeply* com sentimento (*sorry, concerned*) e *bitterly* com decepção e frio.",alt:"Antes de uma qualidade, a palavra de força leva *-ly*: *deeply sorry*, nunca *deep sorry*.",bad:"I am highly sorry",ok:"I am deeply sorry"},
collverb:{u:"42",n:"Força antes do verbo: strongly recommend",f:"Palavras que andam juntas",r:"*Strongly*, *fully*, *deeply* e *sincerely* vêm antes do verbo: *I strongly recommend it*.",alt:"Nada entra entre o verbo e a coisa: não diga *recommend strongly this*.",bad:"I recommend strongly this book",ok:"I strongly recommend this book"},
collnoun:{u:"42",n:"Trânsito pesado: heavy traffic",f:"Palavras que andam juntas",r:"Quantidade é *heavy*: *traffic, rain, snow*. Gosto, cheiro e vento são *strong*. O sono é *deep*.",alt:"Aprenda o par inteiro, como uma palavra só: *heavy rain*, *strong coffee*, *deep sleep*.",bad:"There was strong traffic",ok:"There was heavy traffic"}
};


// ponto | português | nota | respostas aceitas
const REF=`
relwhat|A mulher que comprou o carro é minha vizinha.||The woman {who|that} bought the car is my neighbor.
relwhat|O contrato que está na mesa é seu.||The contract {that is|which is|} on the {table|desk} is yours.
relwhat|Eu conheço o homem que pintou esta parede.||I know the man {who|that} painted this wall.
relwhat|Eu não ouvi o que você disse.||I did not hear what you said.
relwhat|O barulho que me acordou veio da rua.|acordar = wake up|The noise {that|which} woke me up came from the street.
reldouble|O encanador que veio hoje é meu primo.||The plumber {who|that} came today is my cousin.
reldouble|A cadeira que eu quebrei era velha.||The chair {that|which|} I broke was old.
reldouble|As ferramentas que nós pegamos emprestadas estão no carro.||The tools {that|which|} we borrowed are in the car.
reldouble|O caminhão que eles compraram é azul.||The truck {that|which|} they bought is blue.
reldouble|A vizinha que reclamou mora sozinha.|sozinha = alone|The neighbor {who|that} complained lives {alone|by herself|on her own}.
relwho|O homem que mora lá em cima é médico.|lá em cima = upstairs|The man {who|that} lives upstairs is a doctor.
relwho|O prédio que pertence ao meu tio é antigo.||The building {that|which} belongs to my uncle is old.
relwho|A enfermeira que me ajudou foi gentil.||The nurse {who|that} helped me was {kind|nice}.
relwho|Onde está a chave que abre esta porta?||Where is the key {that|which} opens this door?
relwho|O dono que assinou o contrato mora em outra cidade.||The {owner|landlord} {who|that} signed the contract lives in another city.
relmiss|A mulher que trabalha aqui fala inglês.||The woman {who|that} works here speaks English.
relmiss|O cano que quebrou é velho.|cano = pipe|The pipe {that|which} broke is old.
relmiss|Eu tenho um amigo que conserta carros.||I have a friend {who|that} {repairs|fixes} cars.
relmiss|As pessoas que moram aqui são gentis.||The people {who|that} live here are {kind|nice}.
relmiss|O carpete que está molhado é novo.||The carpet {that|which} is wet is new.
relwhere|Esta é a rua onde ela mora.||This is the street {where she lives|{that|which|} she lives {on|in}}.
relwhere|Eu trabalho em um prédio que tem vinte andares.|andares = floors|I work in a building {{that|which} has|with} twenty floors.
relwhere|O hotel onde nós ficamos era barato.||The hotel {where we stayed|{that|which|} we stayed {in|at}} was cheap.
relwhere|Ele está procurando um apartamento que tenha duas janelas.||He is looking for an apartment {{that|which} has|with} two windows.
relwhere|A loja onde eu comprei a ferramenta fechou.||The {store|shop} {where I bought the tool|{that|which|} I bought the tool {from|at|in}} {closed|has closed}.
s3|Meu vizinho trabalha à noite.||My neighbor works {at night|nights}.
s3|O caminhão pertence à empresa.||The truck belongs to the company.
s3|Ela não reclama de nada.||She does not complain about anything.
s3|Quem paga o aluguel?||Who pays the rent?
s3|As pessoas deste prédio trabalham muito.||The people in this building work {hard|a lot}.
modal|Você pode consertar o telhado hoje?||{Can|Could} you {repair|fix} the roof today?
modal|Eu não posso assinar este contrato.||I {can not|may not} sign this contract.
modal|Nós deveríamos chamar um encanador.||We should call a plumber.
modal|Ela sabe dirigir um caminhão.||She {can drive|knows how to drive} a truck.
modal|Eu posso entregar a caixa amanhã.||I can deliver the box tomorrow.
did|Você pagou o aluguel?||{Did you pay|Have you paid} the rent?
did|Eles não entregaram o sofá.||They did not deliver the {sofa|couch}.
did|Onde você comprou este carpete?||Where did you buy this carpet?
did|Ele não concordou comigo.||He did not agree with me.
did|Você quebrou a janela?||Did you break the window?
perf|Eu já assinei o contrato.||I {have already|already} signed the contract.
perf|Ela mora aqui há dois anos.||She has {lived|been living} here for two years.
perf|Há quanto tempo você tem este carro?||How long have you had this car?
perf|Você já morou em outro país?|alguma vez|Have you ever lived in another country?
perf|O encanador ainda não chegou.||The plumber {has not arrived yet|has not arrived|still has not arrived|has still not arrived|did not arrive yet}.
tense|Nós nos mudamos em março.|passado|We moved in March.
tense|Eu peguei uma cadeira emprestada ontem.||I borrowed a chair yesterday.
tense|Ela reclamou do barulho ontem à noite.||She complained about the noise last night.
tense|Eu ouvi um barulho lá embaixo.||I heard a noise downstairs.
tense|Meu irmão quebrou a parede errada.||My brother broke the wrong wall.
be|Os móveis estão no caminhão.||The furniture is {in|on} the truck.
be|Meus pais estão lá embaixo.||My parents are downstairs.
be|Eu concordo com você.||I agree with you.
be|Este apartamento está disponível?||Is this apartment available?
be|As paredes estavam molhadas.||The walls were wet.
ing|O cano está vazando.|cano = pipe|The pipe is leaking.
ing|Eles estão pintando a parede.||They are painting the wall.
ing|Eu estava dormindo quando você ligou.||I was {sleeping|asleep} when you called.
ing|O que você está procurando?||What are you looking for?
to|Eu quero me mudar para outro apartamento.||I want to move to another apartment.
to|Nós precisamos consertar o telhado.||We need to {repair|fix} the roof.
to|Você tem que pagar o aluguel amanhã.||You {have to|must|need to} pay the rent tomorrow.
to|Eles vão entregar o carpete hoje.|plano|They {are going to deliver|are delivering|will deliver} the carpet today.
iff|Se chover, nós vamos ficar em casa.||If it rains, we {will|are going to} stay {at home|home}.
iff|Se o dono concordar, eu vou pintar a parede.||If the {owner|landlord} agrees, I {will|am going to} paint the wall.
iff|Se você quebrar a janela, vai ter que pagar.||If you break the window, you {will|are going to} have to pay {for it|}.
iff|Se eu fosse você, não assinaria.|hipótese|If I {were|was} you, I would not sign {it|}.
quest|Onde está o caminhão?||Where is the truck?
quest|Você concorda comigo?||Do you agree with me?
quest|Quanto custa este carpete?||How much {is this carpet|does this carpet cost}?
quest|Por que eles reclamaram?||Why did they complain?
quest|Quem mora neste apartamento?||Who lives in this apartment?
neg|Ninguém reclamou.||{Nobody|No one} complained.
neg|Eu não vi ninguém no prédio.||I {did not see {anybody|anyone}|saw {nobody|no one}} in the building.
neg|Não há nada na caixa.||There {is nothing|is not anything} in the box.
neg|Ela não tem móveis.||She {does not have {any|}|has no} furniture.
order|Ela sempre reclama do barulho.||She {always complains|is always complaining} about the noise.
order|Eu gosto muito deste prédio.||I {like this building {a lot|very much}|really like this building}.
order|Você pode me mostrar onde fica o elevador?||{Can|Could} you show me where the {elevator|lift} is?
order|Eu nunca assino um contrato à noite.||I never sign {a contract|contracts} at night.
art|Eu preciso de uma ferramenta.||I need a tool.
art|Ela mora em um apartamento antigo.||She lives in an old apartment.
art|O barulho vem do telhado.||The noise {comes|is coming} from the roof.
art|Eu gosto de música.||I like music.
art|Existe um elevador neste prédio?||Is there {an elevator|a lift} in this building?
prep|Ela reclamou do preço.||She complained about the price.
prep|Eu estou esperando o encanador.||I am waiting for the plumber.
prep|Isto pertence a mim.||This belongs to me.
prep|Nós concordamos com você.||We agree with you.
prep|Eu gosto deste carpete.||I like this carpet.
poss|O carro do meu pai é vermelho.||My {father's|dad's} car is red.
poss|Esta chave não é minha.||This key is not mine.
poss|A sua irmã mora neste prédio?||Does your sister live in this building?
poss|O apartamento da minha avó é pequeno.||My {grandmother's|grandma's} apartment is small.
pron|Ele me ligou ontem.||He called me yesterday.
pron|Você pode me ajudar com esta caixa?||{Can|Could} you help me with this box?
pron|O dono ligou para nós.||The {owner|landlord} called us.
pron|Eu moro com eles.||I live with them.
plur|Nós compramos alguns móveis.||We bought {some|} furniture.
plur|Ela me deu um conselho.||She gave me {some|a piece of|} advice.
plur|Quantas pessoas trabalham aqui?||How many people work here?
plur|Estas paredes são brancas.||These walls are white.
comp|Este apartamento é maior do que o outro.||This apartment is {bigger|larger} than the other {one|}.
comp|A ferramenta nova é mais pesada.||The new tool is heavier.
comp|O seu aluguel é mais caro do que o meu.||Your rent is {more expensive|higher} than mine.
comp|A minha ideia é melhor do que a sua.||My idea is better than yours.
cont|Ela estava cozinhando quando eu cheguei.|cozinhar = cook|She was cooking when I {arrived|got there|got home|got here}.
cont|Nós estávamos falando de você.||We were {talking|speaking} about you.
cont|O que você estava procurando?||What were you looking for?
cont|Eu não estava dormindo.||I was not {sleeping|asleep}.
cont|Eles estavam trabalhando ontem à noite?||Were they working last night?
whenw|Eu estava comendo quando o telefone tocou.|tocar (telefone) = ring|I was eating when the {phone|telephone} rang.
whenw|Enquanto nós estávamos esperando, começou a chover.||{While|As} we were waiting, it started {raining|to rain}.
whenw|Ela quebrou o prato enquanto estava limpando a mesa.|prato = plate|She broke the plate {while|when|as} {she was cleaning|cleaning} the table.
whenw|Meu irmão estava lendo quando a janela quebrou.||My brother was reading when the window broke.
whenw|Enquanto você estava dormindo, eu limpei a cozinha.|cozinha = kitchen|{While|When|As} you were {sleeping|asleep}, I cleaned the kitchen.
state|Eu não sabia a resposta.|resposta = answer|I did not know the answer.
state|Ela queria falar com você.||She wanted to {talk|speak} {to|with} you.
state|Nós precisávamos de ajuda.||We needed {help|some help}.
state|Ele já conhecia a minha irmã.||He already knew my sister.
state|O que você queria?||What did you want?
usedto|Eu trabalhava aqui.|antes, não mais|I {used to work|worked} here.
usedto|Ela costumava ler antes de dormir.|dormir = go to bed|She {used to read|read|would read} before {bed|going to bed|she went to bed|sleeping|going to sleep}.
usedto|Meu pai tinha um caminhão.|antes, não mais|My {father|dad} {used to have|had|used to own|owned} a truck.
usedto|Nós almoçávamos juntos todos os dias.|almoçar = have lunch; juntos = together|We {used to {have|eat}|had|ate|would {have|eat}} lunch together every day.
usedto|Eles moravam perto da estação.|antes, não mais|They {used to live|lived} {near|close to} the station.
didused|Você morava aqui?|antes, não mais|Did you {use to|} live here?
didused|Eu não gostava de café.|antes; agora gosto|I {did not {use to|} like|never used to like} coffee.
didused|Eles trabalhavam juntos?|antes; juntos = together|Did they {use to|} work together?
didused|Ela não falava inglês.|antes; agora fala|She {did not {use to|} speak|never used to speak} English.
didused|Onde você estudava?|antes, não mais|Where did you {use to|} study?
therebe|Havia uma escola nesta rua.|antes, não mais|There {used to be|was} a school {on|in} this street.
therebe|Havia mais árvores aqui.|antes, não mais; árvore = tree|There {used to be|were} more trees here.
therebe|Não havia tantos carros antigamente.|tantos = so many|There {did not use to be|were not|never used to be} {so many|as many|that many|this many} cars {in the past|before|back then|}.
therebe|Havia um elevador neste prédio?|antes|{Did there use to be|Was there} {an elevator|a lift} in this building?
therebe|Havia um hotel perto da ponte.|antes, não mais|There {used to be|was} a hotel {near|by|close to|next to} the bridge.
shouldhave|Eu deveria ter ligado para você.|arrependimento|I should have {called|phoned} you.
shouldhave|Você deveria ter visto aquele filme.|filme = movie|You should have {seen|watched} that {movie|film}.
shouldhave|Ele não deveria ter comprado o caminhão.||He should not have bought {the|that} truck.
shouldhave|Nós deveríamos ter pegado o trem.||We should have {taken|caught|got|gotten} the train.
shouldhave|Ela não deveria ter ido sozinha.|sozinha = alone|She should not have gone {alone|by herself|on her own}.
ache|Eu estou com dor de cabeça.||I have {|got} a headache.
ache|Meu filho está com febre.||My son has {|got} a fever.
ache|Ela estava com tosse na semana passada.|semana passada = last week|She had a cough last week.
ache|Vocês estão com febre?||{Do you have|Have you got} a fever?
ache|Ele não está com dor de cabeça.||He {does not have a headache|has not got a headache|has no headache}.
`;

/* ---------- os mesmos pontos, explicados para quem está no Começo ---------- */
const EASY={
be:{n:"Am, is, are",r:"*I am*, *you are*, *he is*, *she is*, *it is*, *we are*, *they are*. Vale para “ser” e para “estar”.",alt:"Uma pessoa ou coisa só: *is*. Mais de uma: *are*. Eu: *am*. Você: sempre *are*.",bad:"She are happy.",ok:"She is happy."},
art:{r:"*A* é “um” ou “uma”. Antes de som de vogal, vira *an*: *an apple*. *The* é “o, a, os, as”.",alt:"Profissão leva *a* em inglês, mesmo que o português não diga “um”: “Sou professor” é *I am a teacher*.",bad:"I am teacher.",ok:"I am a teacher."},
plur:{n:"Um ou mais de um",r:"Mais de um ganha *-s*: *two books*. *This* é um só, *these* são vários.",alt:"Alguns mudam por dentro e não levam *-s*: *man* vira *men*, *woman* vira *women*, *child* vira *children*.",bad:"this books",ok:"these books"},
poss:{r:"*My* é “meu, minha, meus, minhas” e nunca muda. Dele é *his*. Dela é *her*.",alt:"O dono vem antes, com *’s*: “o carro da Nina” é *Nina’s car*.",bad:"the car of Nina",ok:"Nina’s car"},
pron:{n:"Quem faz e quem recebe",r:"Toda frase diz quem: *I, you, he, she, it, we, they*. “É tarde” é *It is late*.",alt:"Depois da ação, a palavra muda: *I like him*, *she likes me*, *we know them*.",bad:"Is late.",ok:"It is late."},
s3:{r:"Com *he*, *she* ou *it*, a ação ganha *-s*: *she works*. Com os outros, não: *I work*, *they work*.",alt:"*Have* vira *has*, *do* vira *does*, *go* vira *goes*. Vale também para uma pessoa só: *my mother works*.",bad:"She work here.",ok:"She works here."},
quest:{n:"Como perguntar",r:"Na pergunta, a ordem muda: *You are* vira *Are you…?*, *You can* vira *Can you…?*",alt:"Com as outras ações, a pergunta começa com *do* ou *does*: *Do you like coffee?*, *Does she work here?*",bad:"You like coffee?",ok:"Do you like coffee?"},
neg:{n:"Dizer que não",r:"O *not* vem depois de *am, is, are* e *can*: *I am not sad*, *I can not swim*.",alt:"Com as outras ações, use *do not* ou *does not* antes: *I do not know*, *she does not work here*.",bad:"I not am sad.",ok:"I am not sad."},
order:{r:"A palavra que descreve vem antes da coisa: *a tall man*, *a blue car*.",alt:"Em português, “carro azul”. Em inglês, ao contrário: *blue car*. E ela não muda no plural: *blue cars*.",bad:"a car blue",ok:"a blue car"},
modal:{n:"Can, sem to",r:"*Can* é “sei” ou “posso”. A ação vem logo depois, sem nada no meio: *I can swim*.",alt:"*Can* é igual para todo mundo: *I can*, *she can*, *they can*. E a ação não ganha *-s*.",bad:"She can to swim.",ok:"She can swim."},
ing:{r:"O que acontece agora: *am, is* ou *are*, e a ação com *-ing*: *I am working*.",alt:"“Está chovendo” tem duas partes: está = *is*, chovendo = *raining*. Faltou uma, a frase quebra.",bad:"It raining.",ok:"It is raining."},
to:{r:"Entre duas ações entra *to*: *I want to eat*, *I need to go*.",alt:"Depois de *want*, *need* e *like*, entra *to*. Depois de *can*, não entra.",bad:"I want eat.",ok:"I want to eat."},
prep:{n:"At, in, on",r:"Estas palavrinhas andam em pares fixos: *at home*, *at seven*, *on Monday*, *in the morning*.",alt:"Guarde o par inteiro, como se fosse uma palavra só. Traduzir uma por uma não funciona.",bad:"in Monday",ok:"on Monday"},
tense:{n:"O que já passou",r:"Se já passou, a ação muda: *work* vira *worked*. Algumas mudam inteiras: *go* vira *went*.",alt:"Viu *yesterday* ou *last week*? Confira se a ação está na forma do passado.",bad:"I work yesterday.",ok:"I worked yesterday."},
did:{n:"Did e a ação simples",r:"*Did* já mostra que passou. A ação volta à forma simples: *Did you go?*, *I did not go*.",alt:"O passado aparece uma vez só. Se já tem *did*, *went* volta a ser *go*.",bad:"Did you went?",ok:"Did you go?"},
goingto:{r:"“Vou viajar” é *I am going to travel*: *am, is* ou *are*, *going to* e a ação.",alt:"São três partes. Troque só a primeira: *I am*, *she is*, *they are going to travel*.",bad:"I going to travel.",ok:"I am going to travel."}
};
for(const p in EASY)P[p].c=EASY[p];

/* ---------- montagem ---------- */
const split=(l,c)=>{const p=l.split("|");return [...p.slice(0,c),p.slice(c).join("|")];};
const first=en=>{let p=en,m;while(m=p.match(/\{([^{}]*)\}/))p=p.replace(m[0],()=>m[1].split("|")[0]);p=p.trim();return (p[0].toUpperCase()+p.slice(1)).replace(/\s+/g," ").replace(/ ([.?!,])/g,"$1").replace(/\bcan not\b/g,"cannot");};
const cnt={},R=[],units=[],words=[];
const reinforce=t=>t.trim().split("\n").forEach(l=>{const [p,pt,nota,en]=split(l,3),n=cnt[p]=(cnt[p]||0)+1;R.push({id:"r-"+p+n,serie:"R",p,n,pt,nota,en,model:first(en),w:[]});});
reinforce(REF);
/* unidades do Começo: o número da frase leva o nome da unidade, e "lv" separa as frases fáceis das outras */
const easy=(u,t)=>t.trim().split("\n").forEach((l,i)=>{const [p,pt,nota,en]=split(l,3);R.push({id:u+".R"+(i+1),serie:"R",lv:"c",p,n:i+1,pt,nota,en,model:first(en),w:[]});});
const rank=id=>id[0]==="c"?+id.slice(1):100+ +id;
/* Cada unidade entrega as frases em texto e recebe de volta as listas prontas.
   LISTEN: "L|português|nota|respostas#dica de som" é ditado; "H|ponto|português|certa|errada|errada|porquê" é escolher o que foi dito;
   "T|ponto|português do trecho|trecho|pergunta|certa|errada|errada|porquê" é ouvir um trecho e responder pelo sentido.
   STORY.free é a escrita livre: o pedido e os pontos que o app sabe conferir. */
function add({id,title,sub,RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR}){
  const old=units.find(u=>u.id===id);if(old)return old;
  if(TUTOR)root.EnglishTutor?.learn(id,TUTOR);
  const mine=id,had=R.length,list=W.map(([id,pt,col,re,care,syn])=>({id,unit:mine,en:id.replace(/-/g," "),pt,col,re,care:care||"",syn:syn||[]}));
  const one=(l,serie,n)=>{const [pt,nota,en]=split(l,2);return {id:id+"."+serie+n,unit:id,serie,n,pt,nota,en,model:first(en),w:[]};};
  const S=RAW.trim().split("\n").map((l,i)=>one(l.slice(2),l[0],i%20+1));
  const u={id,title,sub,S,W:list,TH,CHECK,L:[],H:[],T:null};
  for(const l of (LISTEN||"").trim().split("\n").filter(Boolean)){
    if(l[0]==="L"){const [en,som]=l.slice(2).split("#");u.L.push({...one(en,"L",u.L.length+1),som:som||""});}
    else if(l[0]==="T"){const [,p,pt,say,q,...o]=l.split("|");u.H.push({id:id+".H"+(u.H.length+1),unit:id,p,pt,say,q,o:o.slice(0,3),a:0,why:o[3]});}
    else{const [,p,pt,...o]=l.split("|");u.H.push({id:id+".H"+(u.H.length+1),unit:id,p,pt,o:o.slice(0,3),a:0,why:o[3]});}
  }
  if(STORY){
    const w=STORY.write;
    /* jeito curto: "palavra=sentido", ou "forma=palavra:sentido" */
    if(typeof STORY.G==="string")STORY.G=Object.fromEntries(STORY.G.trim().split(/\s*[|\n]\s*/).map(x=>{const [k,v]=x.split("="),i=v.indexOf(":");return [k,i<0?[k,v]:[v.slice(0,i),v.slice(i+1)]];}));
    u.T={...STORY,ask:STORY.ask.map((a,i)=>({...a,a:0,id:id+".T"+(i+1)})),Q:{...one(w.pt+"|"+(w.nota||"")+"|"+w.en,"Q",1),q:w.q,qpt:w.qpt||"",start:w.start},F:STORY.free?{...STORY.free,id:id+".F",unit:id}:null};
  }
  if(REF)id[0]==="c"?easy(id,REF):reinforce(REF);
  units.push(u);units.sort((a,b)=>rank(a.id)-rank(b.id));words.push(...list);
  /* quais palavras do curso cada frase usa: a frase nova procura todas, e a que já estava só as da unidade que chegou */
  const fresh=new Set([...sentences(u),...R.slice(had)]);
  for(const s of [...units.flatMap(sentences),...R]){const t=s.en.toLowerCase();for(const w of fresh.has(s)?words:list)if(w.re.test(t))s.w.push(w.id);}
  return u;
}
/* tudo o que se escreve em inglês na unidade: as cem frases, os ditados e a pergunta escrita da história */
const sentences=u=>[...u.S,...u.L,...(u.T?[u.T.Q]:[])];
root.EnglishPoints={P,R,add,units,words,first,sentences};
if(typeof module!=="undefined")module.exports=root.EnglishPoints;
})(typeof window!=="undefined"?window:globalThis);
