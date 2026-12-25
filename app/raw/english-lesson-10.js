/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 10: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Se eu tivesse dinheiro, compraria uma casa.|hipótese|If I had {|the|some} money, I would buy a house.
A|O que você faria se ganhasse na loteria?|ganhar prêmio = win|What would you do if you won the lottery?
A|Se eu fosse você, guardaria este dinheiro.|guardar dinheiro = save|If I {were|was} you, I would {save|keep|put away} this money.
A|Ela viajaria pelo mundo se fosse rica.|pelo mundo = around the world|She would travel {around|all over|} the world if she {were|was} rich.
A|Se nós não tivéssemos dívidas, dormiríamos melhor.||If we {did not have {|any} {debts|debt}|were not in debt}, we would sleep better.
A|Eu abriria um negócio se o banco me emprestasse o dinheiro.|emprestar = lend|I would {open|start} a business if the bank {lent me the money|loaned me the money|gave me {a|the} loan}.
A|Se o anel fosse de ouro, custaria mais.|custar = cost|If the ring {were|was} {|made of} gold, it would {cost more|be more expensive}.
A|Se ele fosse pobre, você se casaria com ele?|casar-se com = marry; pobre = poor|If he {were|was} poor, would you marry him?
A|Se eu encontrasse uma carteira na rua, devolveria.|encontrar = find|If I found a wallet {on|in} the street, I would {return it|give it back|take it back}.
A|Ela não venderia o anel nem por um milhão.|nem por = even for|She would not sell the ring{,|} even for a million {|dollars}.
A|Se você pudesse ter um poder, qual escolheria?|qual, sozinho = which one; poder = power|If you could have {a|one} {power|superpower}, {which|what} {one|} would you choose?
A|Eu doaria metade se ganhasse o prêmio.|metade = half|I would {donate|give away} half {|of it} if I won the prize.
A|Se as moedas fossem de ouro, nós seríamos ricos.||If the coins were {|made of} gold, we would be rich.
A|Onde você moraria se pudesse escolher?||Where would you live if you could choose?
A|Se o palácio fosse meu, eu daria uma festa.|dar uma festa = have a party|If the palace {were|was} mine, I would {have|throw|give} a party.
A|Nós poderíamos comprar o carro se tivéssemos um empréstimo.|poder comprar = afford|We could {afford|buy} the car if we {had|got} a loan.
A|Se ela não gastasse tanto, não teria dívidas.|tanto = so much|If she did not spend so much, she would not {have {|any} debts|be in debt}.
A|Eu ficaria com medo se visse um ladrão.|ladrão = thief|I would be {scared|afraid} if I saw a thief.
A|Se eu tivesse sorte, ganharia um prêmio.|ter sorte = be lucky|If I {were|was} lucky, I would {win|get} a prize.
A|Se o investimento fosse seguro, todo mundo investiria.|seguro = safe; investimento = investment|If the investment {were|was} safe, {everybody|everyone} would invest.
B|O sonho dela é abrir um negócio.||Her dream is {to open|opening|to start|starting} a business.
B|Eu não posso pagar este hotel.|não ter dinheiro para = afford|I {can not|could not} afford this hotel.
B|Quanto dinheiro há na sua carteira?||How much money {is {there|} in your wallet|do you have in your wallet|is there in your wallet}?
B|O ladrão levou o meu relógio.|levar = take; relógio = watch|The thief {took|stole} my watch.
B|Eles economizaram durante anos.|economizar = save; durante = for|They saved {|money|up} for {|many} years.
B|Você tem uma moeda para a máquina?|máquina = machine|Do you have a coin for the machine?
B|Ela paga as dívidas todo mês.|dívida = debt|She pays {|off} {her|the} debts every month.
B|O milionário mora em uma ilha.||The millionaire lives on an island.
B|Eu nunca ganhei um prêmio.|em toda a vida|I have never won a prize {|before}.
B|O banco não me deu o empréstimo.||The bank did not give me {the|a} loan.
B|Doe as roupas que você não usa.|roupa = clothes|Donate the clothes {that|which|} you do not wear {|anymore}.
B|O anel é de ouro ou de prata?|prata = silver|Is the ring {|made of} gold or silver?
B|Nós visitamos um palácio antigo.|passado|We visited an old palace.
B|Ele apostou tudo e perdeu.|apostar = bet; tudo = everything|He bet {everything|it all} and lost {|it all}.
B|O tesouro está escondido em uma ilha.|escondido = hidden|The treasure is hidden on an island.
B|A sorte dela mudou.|mudar = change|Her luck {changed|has changed}.
B|Imagine uma vida sem trabalho.|sem = without|Imagine a life without {work|working}.
B|Ele não é rico, mas é generoso.||He is not rich, but he is generous.
B|Você acredita em sorte?|acreditar em = believe in|Do you believe in luck?
B|Um milhão é muito dinheiro.||{A|One} million is a lot of money.
C|Se eu falasse inglês, trabalharia no exterior.||If I spoke English, I would work abroad.
C|Imagine que você achou um tesouro. O que faria?||Imagine {that|} you found {a|some} treasure. What would you do?
C|Eu seria mais generoso se fosse milionário.||I would be more generous if I {were|was} a millionaire.
C|Eles não têm dívidas porque economizam.|economizar = save|They {do not have {|any}|have no} {debts|debt} because they save {|money}.
C|Se a loteria não existisse, as pessoas sonhariam menos.|existir = exist; menos = less|If the lottery did not exist, people would dream less.
C|Vocês investiriam neste negócio?||Would you invest in this business?
C|As pessoas pobres pagam mais juros.|juros = interest|Poor people pay {more|higher} interest.
C|A minha avó me deu uma moeda antiga.||My {grandmother|grandma} gave me an old coin.
C|Quem ganhou o primeiro prêmio?|primeiro = first|Who won {|the} first prize?
C|Se nós morássemos em um palácio, quem limparia tudo?|limpar = clean|If we lived in a palace, who would clean {everything|it all|it}?
C|Eu nunca imaginei que o anel fosse tão caro.|imaginar = imagine|I {never imagined|did not imagine} {that|} the ring was so expensive.
C|O empréstimo tem que ser pago em maio.|ter que = have to; pago = paid|The loan {has to|must} be paid {|back|off} in May.
C|O meu sonho custa um milhão. Eu não posso pagar.|custar = cost; ter dinheiro para = afford|My dream costs {a|one} million {|dollars}. I can not afford it.
C|Os ladrões não acharam o ouro.|ladrões = thieves|The thieves did not find the gold.
C|Uma pessoa generosa divide o que tem.|dividir = share; quem não se sabe se é ele ou ela = they|A generous person shares what {they have|he or she has|he has|she has}.
C|Se eu pudesse, doaria mais.||If I could, I would {donate|give} more.
C|O milionário esqueceu a carteira em um táxi.|esquecer em um lugar = leave|The millionaire {left|forgot} his wallet in a {taxi|cab}.
C|O tesouro não era nosso.|nosso, sozinho = ours|The treasure {was not ours|did not belong to us}.
C|O banco investiu em um negócio novo.|passado|The bank invested in a new business.
C|O que você compraria com o dinheiro da loteria?||What would you buy with the lottery money?
D|Se chover, nós vamos ao museu.|museu = museum|If it rains, we will go to the museum.
D|Eu deveria ter economizado mais.|arrependimento; economizar = save|I should have saved more {|money}.
D|Ele trabalha neste banco há seis anos.|e continua|He has {worked|been working} {at|in|for} this bank for six years.
D|O anel que ele me deu não era de ouro.|dar = give|The ring {that|which|} he gave me was not {|made of} gold.
D|O homem que roubou a carteira foi preso.|roubar = steal; preso = arrested|The man {who|that} stole the wallet {was|got} arrested.
D|Você já ganhou na loteria?|alguma vez|Have you ever won the lottery?
D|Este é o negócio mais antigo da cidade.||This is the oldest business in {the city|town}.
D|Minha família era pobre, mas feliz.||My family {was|used to be} poor{,|} but happy.
D|Eles estavam imaginando a vida em um palácio.||They were imagining life in a palace.
D|Eu pago o jantar hoje à noite.|decidido agora|I will pay for {|the} dinner {tonight|today|this evening}.
D|Se o salário fosse melhor, eu ficaria.||If the {salary|pay} {were|was} better, I would stay.
D|O prêmio é maior do que o do ano passado.|ano passado = last year|The prize is bigger than last year's {|prize}.
D|Ela vai pedir um empréstimo amanhã.|plano; pedir = ask for|She is {going to ask for|asking for|going to apply for|applying for} a loan tomorrow.
D|O garçom era tão generoso quanto os clientes.|tão … quanto = as … as|The {waiter|server} was as generous as the customers.
D|Nós não temos dívidas desde 2019.|e continuamos sem|We have not had {any debts|any debt|a debt|debts|debt} since 2019.
D|Se eu achar a moeda, te dou.|pode acontecer|If I find the coin, I will give {it to you|you it}.
D|O que você faria se perdesse o emprego?||What would you do if you lost your job?
D|Meu pai doava sangue todo ano.|antes, não mais; sangue = blood|My {father|dad} {used to donate|donated|would donate|used to give|gave} blood every year.
D|Alguém viu o ladrão? Ele estava usando luvas.||Did {anyone|anybody|someone|somebody} see the thief? He was wearing gloves.
D|Investir é mais difícil do que parece.|parecer = look|Investing is {harder|more difficult} than it {looks|seems}.
E|Se fosse verão, nós nadaríamos no lago.||If it {were|was} summer, we would swim in the lake.
E|Eu não faria isso se fosse você.||I would not do that if I {were|was} you.
E|Ela te ajudaria se soubesse do problema.|saber de = know about|She would help you if she knew about the problem.
E|Quem pagaria tanto por uma jaqueta?|tanto = so much|Who would pay {so|that|this} much for a jacket?
E|Se a casa não fosse tão longe, eu iria a pé.|longe = far; a pé = walk|If the house {were|was} not so far {|away}, I would {walk|go on foot}.
E|O sonho dele era ser piloto.|piloto = pilot|His dream was to be a pilot.
E|Se tivéssemos tempo, faríamos uma trilha.||If we had {|the} time, we would {go hiking|hike|go on a hike|go for a hike|take a hike}.
E|O ouro não derrete no sol.||Gold does not melt in the sun.
E|Eu apostaria que vai nevar.|apostar = bet|I would bet {that|} it {will|is going to} snow.
E|Se ela me ligasse, eu atenderia.|atender = answer|If she called me, I would {answer|pick up}.
E|Boa sorte na entrevista!|boa sorte em = good luck with|Good luck {with|in|on|at} {the|your} interview!
E|Se ela ganhasse mais dinheiro, moraria sozinha.|ganhar trabalhando = earn|If she {earned|made} more money, she would live alone.
E|O dono do restaurante é milionário.||The {owner of the restaurant|restaurant owner|restaurant's owner} is a millionaire.
E|Nós compramos o sofá mais barato porque não podíamos pagar o outro.|poder pagar = afford|We bought the cheapest {sofa|couch} because we {could not|were not able to} afford the other {one|}.
E|Se eu fosse uma ave, voaria para o sul.|ave = bird; sul = south|If I {were|was} a bird, I would fly south.
E|Você me emprestaria o seu guarda-chuva?|emprestar = lend|{Would|Could} you lend me your umbrella?
E|Eu perdi um milhão em um jogo.|jogo = game|I lost a million {|dollars} {in|on} a game.
E|Se eles soubessem dirigir, alugariam um carro.|saber fazer = know how to|If they {knew how to|could} drive, they would rent a car.
E|O mapa do tesouro foi um presente.||The treasure map was a {gift|present}.
E|Se eu tivesse a receita, faria o bolo.||If I had the recipe, I would {make|bake} the cake.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["money","dinheiro","a lot of money",/\bmoney\b/,"Não tem plural e não se conta: *much money*."],
["lottery","loteria","win the lottery",/\blotter(y|ies)\b/],
["million","milhão","a million dollars",/\bmillions?\b/,"Com número, sem *-s*: *two million*."],
["millionaire","milionário","become a millionaire",/\bmillionaires?\b/],
["bank","banco","money in the bank",/\bbanks?\b/,"O banco de sentar é *bench*."],
["loan","empréstimo","ask for a loan",/\bloans?\b|\bloaned\b/],
["debt","dívida","pay off a debt",/\bdebts?\b/,"O *b* não tem som: “dét”."],
["coin","moeda","an old coin",/\bcoins?\b/],
["wallet","carteira","lose your wallet",/\bwallets?\b/,"De homem ou de mulher. *Purse* é bolsa."],
["gold","ouro","a gold ring",/\bgold\b/],
["ring","anel","a gold ring",/\brings?\b/,"O verbo *ring* é tocar, como o telefone."],
["prize","prêmio","win a prize",/\bprizes?\b/,"*Price*, com *c*, é preço."],
["treasure","tesouro","find a treasure",/\btreasures?\b/,"O *s* soa como o “j” de “já”."],
["palace","palácio","live in a palace",/\bpalaces?\b/],
["business","negócio, empresa","start a business",/\bbusiness(es)?\b/,"Fale “BÍZ-nés”, com duas partes."],
["thief","ladrão","catch the thief",/\b(thief|thieves)\b/,"No plural, *thieves*."],
["luck","sorte","good luck",/\bluck(y)?\b/,"“Ter sorte” é *be lucky*."],
["dream","sonho, sonhar","my biggest dream",/\bdream(s|ed|t|ing)?\b/],
["save","guardar, economizar","save money",/\bsav(e|es|ed|ing)\b/,"*Save* também é salvar."],
["win","ganhar (prêmio, jogo)","win the game",/\b(wins?|won|winning)\b/,"Dinheiro de trabalho é *earn*. O passado é *won*."],
["invest","investir","invest in a business",/\binvest(s|ed|ing|ment|ments)?\b/],
["donate","doar","donate clothes",/\bdonat(e|es|ed|ing)\b/],
["afford","ter dinheiro para","I can't afford it",/\bafford\b/,"Quase sempre com *can* ou *could*."],
["imagine","imaginar","imagine a new life",/\bimagin(e|es|ed|ing)\b/],
["generous","generoso","a generous person",/\bgenerous\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Se eu tivesse dinheiro, compraria uma casa.” Como você diria?",["If I would have money, I would buy a house.","If I had money, I would buy a house.","If I have money, I bought a house."],1,"É imaginação: passado depois do *if*, *would* na outra parte. Errar neste passo não conta."]}],
[{r:[["*If I had money, I would buy a house.*","Se eu tivesse dinheiro, compraria uma casa. (não tenho)"],["*If I were you, I would save it.*","Se eu fosse você, guardaria. (não sou)"],["*If I find a coin, I will keep it.*","Se eu achar uma moeda, vou guardar. (pode acontecer)"]]},
 {q:["d1","Na primeira frase, a pessoa tem dinheiro?",["Tem","Não tem, está imaginando"],1,"*Had* aqui não é passado. É o sinal de imaginação, como o nosso “tivesse”."]},
 {q:["d2","O que muda da segunda para a terceira?",["A segunda é imaginação, a terceira pode acontecer","As duas dizem a mesma coisa"],0,"Imaginação: passado + *would*. Possível: presente + *will*."]}],
[{t:"Para **imaginar o que não é verdade agora**: *if* + passado, e *would* + verbo no resultado."},
 {r:[["“-sse” vira passado","*If I had, if she knew, if we lived*"],["“-ria” vira *would*","*I would buy, she would help*"],["Com *be*, use *were*","*If I were you, if she were rich*"]]},
 {h:"Could"},{r:[["“Pudesse” e “poderia”","*If I could, I would donate more.*"],["Pergunta","*What would you do if you won?*"]]}],
[{r:[["*If I had money…*","Não *If I would have money*.","O *would* nunca fica na parte do *if*."],["*I would buy a car.*","Não *I will buy a car*, nem *I bought a car*.","O “-ria” do português é sempre *would*."],["*If I were you…*","*If I was you* se ouve muito na fala.","Para não errar, use *were* com todas as pessoas."],["*If I won the lottery…*","Não *If I earned the lottery*.","Prêmio e jogo: *win*. Salário: *earn*."]]}],
[],
[{r:[["Condição imaginada","*if* + passado: *If I lived abroad*"],["Resultado","*would* + verbo: *I would miss my family*"],["Conselho","*If I were you, I would wait.*"],["Pode acontecer de verdade","presente + *will*: *If it rains, I will stay.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"cond2",q:"Complete:",f:"If I ___ rich, I would travel all year.",o:["would be","were","am"],a:1,why:"Imaginação depois de *if*: passado. Com *be*, *were*."},
{p:"cond2",q:"Complete:",f:"What ___ you do if you won a million?",o:["would","will","did"],a:0,why:"A outra parte tem *won*, que é imaginação. O resultado vai com *would*."},
{p:"cond2",q:"“Se eu soubesse, te contaria.” Qual está certa?",f:"",o:["If I would know, I would tell you.","If I know, I would tell you.","If I knew, I would tell you."],a:2,why:"“Soubesse” é *knew*, e “contaria” é *would tell*."},
{p:"ifwere",q:"“Se eu fosse você” é:",f:"",o:["If I would be you","If I were you","If I am you"],a:1,why:"A expressão é fixa: *If I were you*."},
{p:"cond1",q:"Pode chover hoje. Complete:",f:"If it rains, I ___ a taxi.",o:["would take","took","will take"],a:2,why:"É possível de verdade: presente + *will*."},
{p:"w:win",q:"“Ela ganhou um prêmio.” Complete:",f:"She ___ a prize.",o:["won","earned","saved"],a:0,why:"Prêmio é *win*, e o passado é *won*. *Earn* é ganhar trabalhando."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
cond2|Se eu tivesse um cachorro, passearia com ele.|passear com = walk|If I had a dog, I would walk {it|him|her}.
cond2|Ela compraria o vestido se fosse mais barato.|vestido = dress|She would buy the dress if it {were|was} cheaper.
cond2|O que você diria se eu te convidasse?||What would you say if I invited you?
cond2|Se nós saíssemos agora, chegaríamos cedo.|hipótese; cedo = early|If we left now, we would {arrive|get there|be} early.
cond2|Eu cozinharia mais se tivesse tempo.||I would cook more if I had {|the} time.
cond2|Se ele estudasse, passaria na prova.|passar = pass; prova = test, exam|If he studied, he would pass the {test|exam}.
ifwere|Se eu fosse você, pediria desculpas.|pedir desculpas = apologize|If I {were|was} you, I would {apologize|say sorry}.
ifwere|Se ela fosse minha chefe, eu sairia.|sair do emprego = quit|If she {were|was} my boss, I would {quit|leave}.
ifwere|Eu não compraria isso se fosse você.||I would not buy {that|this|it} if I {were|was} you.
ifwere|Se fosse domingo, eu estaria na praia.||If it {were|was} Sunday, I would be {at|on} the beach.
ifwere|Se eles estivessem aqui, nós riríamos.|rir = laugh|If they were here, we would laugh.
ifwere|Se a sopa não fosse tão salgada, eu comeria.||If the soup {were|was} not so salty, I would eat it.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|cond2|Eu compraria um carro.|I’d buy a car.|I’ll buy a car.|I bought a car.|*I’d* termina com um “d” curtinho. *I’ll* termina com som de “l”.
L|Se eu fosse você, eu esperaria.||If I were you, I would wait.#*If I were you* sai como uma palavra: “ifaiuâriu”.
L|O que você faria com um milhão?||What would you do with a million?#*Would you* costuma soar como “uúdju”.
H|w:prize|Ela ganhou um prêmio.|She won a prize.|She wants a prize.|She won the price.|*Won* soa igual a *one*. *Wants* tem “ts” no fim.
L|O ladrão achou a minha carteira.||The thief found my wallet.#Em *thief*, a língua fica entre os dentes no começo.
L|Nós não podemos pagar este empréstimo.|ter dinheiro para = afford|We cannot afford this loan.#O *t* de *can’t* quase some: ouça o “é” mais curto e seco.
H|w:debt|Ele tem uma dívida antiga.|He has an old debt.|He has an old date.|He had an old debt.|O *b* de *debt* não tem som: “dét”. *Date* tem “ei”.
L|Eu viajaria se tivesse tempo.||I would travel if I had time.#*Had time* junta o “d” e o “t”.
H|cond2|Se ela soubesse, ajudaria.|If she knew, she’d help.|If she knows, she’ll help.|If she’s new, she’d help.|*Knew* soa como *new*. *Knows* tem “ou” e “z”.
L|A sorte é melhor que o ouro.||Luck is better than gold.#*Than* é fraquinho: “dhân”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The House by the River",art:"forsale",news:[["sign","placa"],["roof","telhado"],["chickens","galinhas"],["paper","papel"]],
G:{laughed:["laugh","rir"],real:["real","de verdade"],himself:["himself","ele mesmo"],"by":["by","ao lado de"],garden:["garden","jardim, horta"],asked:["ask","perguntar"],quiet:["quiet","quieto, calado"],piece:["piece","pedaço"],something:["something","alguma coisa"]},
text:[
[["Before Rosa left, they all visited the old village.","Antes de Rosa ir embora, todos visitaram a antiga vila."],["Rosa’s house was still there, near the river.","A casa da Rosa ainda estava lá, perto do rio."],["The roof was broken, and there was a sign on the door: For Sale.","O telhado estava quebrado, e havia uma placa na porta: Vende-se."]],
[["“If I had the money, I would buy it today,” Rosa said.","“Se eu tivesse o dinheiro, compraria hoje mesmo”, disse Rosa."],["“If I won the lottery, I would buy the river too,” Theo said.","“Se eu ganhasse na loteria, compraria o rio também”, disse Theo."],["“If I were you, I would buy a new backpack first,” said Nina.","“Se eu fosse você, compraria uma mochila nova primeiro”, disse Nina."],["They sat on the old fence and imagined.","Eles se sentaram na velha cerca e imaginaram."],["“We would have a garden and six chickens,” Rosa said.","“Nós teríamos uma horta e seis galinhas”, disse Rosa."]],
[["Mr.\u00a0Duarte was very quiet.","O senhor Duarte estava muito quieto."],["“What would you do,” he asked, “if somebody had some money in the bank?","“O que você faria”, ele perguntou, “se alguém tivesse algum dinheiro no banco?"],["If this person drove a bus for forty years and never spent much?”","Se essa pessoa tivesse dirigido um ônibus por quarenta anos e nunca gastasse muito?”"],["Rosa looked at him. “I would ask how much,” she said.","Rosa olhou para ele. “Eu perguntaria quanto”, disse ela."]],
[["He wrote a number on a piece of paper.","Ele escreveu um número em um pedaço de papel."],["It was enough for half of the house.","Era o suficiente para metade da casa."],["“I have the other half,” Rosa said. “I sold my restaurant last month.”","“Eu tenho a outra metade”, disse Rosa. “Vendi o meu restaurante no mês passado.”"]]],
ask:[
{q:"What would Rosa do if she had the money?",o:["She would buy the house.","She would open a restaurant.","She would travel."],p:"cond2",why:"Ela diz: *If I had the money, I would buy it today.*"},
{q:"What does Nina think Theo should buy?",o:["A new backpack","The river","Six chickens"],p:"ifwere",why:"*If I were you, I would buy a new backpack first* é um conselho."},
{q:"How did Mr.\u00a0Duarte get his money?",o:["He saved it for many years.","He won the lottery.","He got a loan from the bank."],p:"w:save",why:"O texto fala de alguém que dirigiu um ônibus por quarenta anos e nunca gastou muito."}],
write:{q:"What would you do if you had that house?",start:"I would",pt:"Eu consertaria o telhado.",nota:"resposta sua; consertar = repair, fix; telhado = roof",en:"I would {{repair|fix} {the {|old|broken} roof|it|the house}|live {there|in it}|sell it|have {a garden|chickens|a garden and {|six|some} chickens}|{buy|get} {|some|six} chickens|paint it|invite my {friends|family}|swim in the river|rent it}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"10",title:"Se eu fosse rico…",sub:"if I had, I would; if I were you",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
