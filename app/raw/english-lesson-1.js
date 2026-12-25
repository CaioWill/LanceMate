/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 1: 25 palavras, teoria e 100 frases. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O homem que mora no apartamento de baixo é encanador.||The man {who|that} lives {in the {apartment downstairs|downstairs apartment|apartment below}|downstairs} is a plumber.
A|Este é o prédio onde eu trabalho.||This is the building {where I work|{that|which|} I work in|in which I work}.
A|Ela ligou para o dono que aluga o apartamento.|alugar para alguém = rent out|She {called|phoned} the {owner|landlord} {who|that} {rents|is renting} {out the apartment|the apartment out|the apartment}.
A|Você conhece alguém que conserta telhados?||Do you know {anyone|someone|anybody|somebody} {who|that} {repairs|fixes} roofs?
A|O caminhão que entregou os móveis quebrou ontem.|quebrar no caminho = break down|The truck {that|which} delivered the furniture broke down yesterday.
A|Os vizinhos que reclamaram do barulho não estão em casa.||The neighbors {who|that} complained about the noise are not {at home|home}.
A|A ferramenta que eu peguei emprestada pertence ao meu tio.||The tool {that|which|} I borrowed belongs to my uncle.
A|Nós não assinamos o contrato que o dono nos enviou.|passado|We did not sign the contract {that|which|} the {owner|landlord} sent {us|}.
A|Há um vazamento na parede que você pintou.||There is a leak {in|on} the wall {that|which|} you painted.
A|O carpete que nós compramos ainda não chegou.|ainda não = not yet|The carpet {that|which|} we bought {has not arrived yet|still has not arrived|has not arrived|has still not arrived|did not arrive yet}.
A|Quem são as pessoas que vão se mudar amanhã?|plano|Who are the people {{who|that} {are going to move|are moving|will move}|moving} tomorrow?
A|Existe um estacionamento onde eu possa deixar o carro?||Is there a parking lot where I {can|could} {leave|park} {the|my} car?
A|O apartamento que está disponível fica perto da estação.||The apartment {that|which} is available is {near|close to} the station.
A|Eu concordo com a mulher que falou primeiro.|primeiro = first|I agree with the woman {who|that} spoke first.
A|Ele não é o encanador que nós chamamos.|passado|He is not the plumber {who|that|} we called.
A|O barulho que você ouviu veio do telhado.||The noise {that|which|} you heard came from the roof.
A|Eles moram em um prédio que não tem elevador.||They live in a building {{that|which} does not have {an elevator|a lift}|{that|which} has no {elevator|lift}|without {an elevator|a lift}}.
A|Meu irmão quebrou a cadeira que eu peguei emprestada.||My brother broke the chair {that|which|} I borrowed.
A|O contrato diz quem paga os consertos?||Does the contract say who pays for {the repairs|repairs}?
A|Os móveis que estão lá embaixo pertencem à minha avó.||The furniture {{that|which} is |}downstairs belongs to my {grandmother|grandma}.
B|Eu me mudei para um apartamento que tem duas janelas grandes.||I moved {to|into} an apartment {{that|which} has|with} two {big|large} windows.
B|O aluguel que nós pagamos é mais caro do que o seu.|mais… do que = more… than|The rent {that|which|} we pay is {more expensive|higher} than yours.
B|Você já conheceu o dono deste prédio?|alguma vez|Have you {ever met the {owner|landlord} of this building|met the {owner|landlord} of this building {|yet}|already met the {owner|landlord} of this building}?
B|A loja onde eu comprei os móveis não entrega aos domingos.||The {store|shop} {where I bought the furniture|{that|which|} I bought the furniture {from|at|in}} does not deliver on Sundays.
B|Se o cano quebrar, nós vamos chamar um encanador.|cano = pipe|If the pipe breaks, we {will|are going to} call a plumber.
B|Ninguém concordou com o preço que ele pediu.|concordar com um preço = agree to; pedir (preço) = ask for; ninguém = nobody|{Nobody|No one} agreed {to|with} the price {that|which|} he asked for.
B|Há quanto tempo o apartamento está disponível?||How long has the apartment been available {|for}?
B|O homem estava consertando o telhado quando começou a chover.||The man was {repairing|fixing} the roof when it started {raining|to rain}.
B|De quem são as ferramentas que estão no carpete?|de quem = whose|{Whose tools are on the carpet|Whose are the tools {that are|which are|} on the carpet|Who do the tools {that are|which are|} on the carpet belong to}?
B|Nós precisamos de um caminhão que seja grande o suficiente.|suficiente = enough|We need a truck {that|which} is {big|large} enough.
B|A parede que separa os quartos está molhada.|separar = separate|The wall {that|which} separates the {bedrooms|rooms} is wet.
B|Ela reclama do barulho todas as noites.||She complains {about|of} the noise every night.
B|O estacionamento fica atrás do prédio onde nós moramos.||The parking lot is behind the building {where we live|{that|which|} we live in|in which we live}.
B|Você não deveria assinar um contrato que não leu.|conselho; não deveria = should not|You should not sign a contract {that|which|} you {have not|did not} read.
B|O vazamento foi pior do que nós pensávamos.|pior = worse|The leak was worse than we {thought|expected|had thought}.
B|A família que mora lá embaixo tem três filhos.|filhos = children|The family {that|who|which} lives downstairs has three {children|kids}.
B|Eles entregaram o carpete errado.||They delivered the wrong carpet.
B|Posso pegar emprestada a ferramenta que está na mesa?||{Can|Could|May} I borrow the tool {that is|which is|} on the {table|desk}?
B|Este carro pertence à enfermeira que trabalha à noite.||This car belongs to the nurse {who|that} works {at night|nights}.
B|O dono ainda não consertou a janela que quebrou.|ainda = still|The {owner|landlord} {still has not {repaired|fixed} the window {that|which} broke|has not {repaired|fixed} the window {that|which} broke yet|has not {repaired|fixed} the window {that|which} broke|has not yet {repaired|fixed} the window {that|which} broke}.
C|Eu estou procurando um apartamento que não seja caro.||I am looking for an apartment {that|which} is not expensive.
C|O encanador que veio ontem encontrou outro vazamento.|outro = another|The plumber {who|that} came yesterday found another leak.
C|Quanto custa o aluguel dos apartamentos que estão disponíveis?||{How much is the rent {for|of|on}|What is the rent {for|of|on}} the apartments {that|which} are available?
C|O caminhão está no estacionamento lá embaixo.||The truck is in the parking lot downstairs.
C|Meus pais compraram móveis que não cabem na sala.|caber = fit; sala = living room|My parents bought furniture {that|which} does not fit in the living room.
C|Por que você concordou com um contrato tão ruim?|concordar com um contrato = agree to; tão ruim = such a bad|Why did you agree {to|with} such a bad contract?
C|O telhado que eles consertaram já está com vazamento.|já = already|The roof {that|which|} they {repaired|fixed} {is already leaking|already has a leak|is leaking already}.
C|A mulher que reclamou mora ao lado do elevador.||The woman {who|that} complained lives {next to|beside} the {elevator|lift}.
C|Vocês vão se mudar antes ou depois das férias?|plano|{Are you going to move|Are you moving|Will you move} before or after {the vacation|vacation|the holidays|your vacation}?
C|O barulho do caminhão me acordou.|acordar = wake up|The {noise {of|from} the truck|truck noise|truck's noise} woke me up.
C|Aquela é a parede onde eu quero pendurar o espelho.|pendurar = hang; espelho = mirror|That is the wall {where I want to hang the mirror|{that|which|} I want to hang the mirror on}.
C|Se você quebrar alguma coisa, tem que pagar.||If you break {something|anything}, you {have to|must} pay {for it|}.
C|O entregador que entregou os móveis foi muito gentil.|entregador = delivery man|The delivery {man|guy|person|driver} {who|that} delivered the furniture was very {kind|nice}.
C|Eu nunca peguei emprestado o carro do meu pai.||I {have never|never} borrowed my {father's|dad's} car.
C|O prédio onde ela trabalha pertence a uma empresa grande.|empresa = company|The building {where she works|{that|which|} she works in} belongs to a {big|large} company.
C|O carpete que está na sala é mais escuro que a parede.|escuro = dark|The carpet {that is|which is|} in the living room is darker than the wall.
C|Quem é o dono do carro que está no estacionamento?||Who {is the owner of|owns} the car {that is|which is|} in the parking lot?
C|Nós não temos as ferramentas que o encanador precisa.||We do not have the tools {that|which|} the plumber needs.
C|Ele concorda que o telhado precisa de conserto?||Does he agree {that|} the roof needs {repair|repairs|to be repaired|to be fixed|repairing|fixing}?
C|Os vizinhos reclamaram porque nós nos mudamos à noite.|porque = because|The neighbors complained because we moved {|in|out} at night.
D|A professora que me ensinou inglês se mudou para outra cidade.|ensinou = taught|The teacher {who|that} taught me English {moved|has moved} to {another|a different} city.
D|Quantas pessoas moram no seu prédio?||How many people live in your building?
D|Posso pegar emprestado o seu guarda-chuva?|guarda-chuva = umbrella|{Can|Could|May} I borrow your umbrella?
D|Eu moro nesta rua desde março.|desde = since|I have {lived|been living} {on|in} this street since March.
D|O seu colega sabe dirigir um caminhão?|colega de trabalho = colleague|{Can your {colleague|coworker} drive|Does your {colleague|coworker} know how to drive} a truck?
D|Se chover, o estacionamento fica escorregadio.|fato geral; ficar = get; escorregadio = slippery|If it {rains|is raining}, the parking lot {gets|is|becomes} slippery.
D|Ontem havia muito barulho na sala de aula.|sala de aula = classroom|{Yesterday there was {a lot of|lots of|much} noise in the classroom|There was {a lot of|lots of|much} noise in the classroom yesterday}.
D|Ela é a pessoa mais gentil que eu já conheci.|pessoa = person; mais gentil = kindest|She is the {kindest|nicest} person {that|who|} I have ever {met|known}.
D|Você não precisa pagar o aluguel hoje.|sem obrigação|You {do not {have|need} to|need not} pay the rent today.
D|O relatório que o gerente pediu está na pasta azul.|relatório = report; gerente = manager; pasta = folder|The report {that|which|} the manager {asked for|requested} is in the blue folder.
D|Meu avô consertava móveis todos os sábados.|costume antigo = used to|My {grandfather|grandpa} {used to {repair|fix}|{repaired|fixed}} furniture every Saturday.
D|A mochila que está debaixo da escrivaninha é minha.|mochila = backpack; escrivaninha = desk; minha, sozinho = mine|The backpack {that is|which is|} under the desk is mine.
D|Vocês estavam dormindo quando a janela quebrou?||Were you {sleeping|asleep} when the window broke?
D|Eu preciso de um conselho sobre este contrato.|conselho = advice|I need {some|a piece of|} advice {about|on} this contract.
D|A clínica onde minha prima trabalha fica no centro.|no centro = downtown; clínica = clinic|The clinic where my cousin works is downtown.
D|Quanto tempo eles levaram para entregar o sofá?|levar tempo = take|How long did {they take|it take them} to deliver the {sofa|couch}?
D|Nenhum destes casacos pertence a mim.||None of these coats {belongs|belong} to me.
D|O café que você fez está mais forte do que o meu.|forte = strong|The coffee {that|which|} you made is stronger than mine.
D|Minha esposa acabou de chegar do trabalho.|acabar de = just; chegar do trabalho = get home from work|My wife {{has just|just} {gotten home|got home|arrived|arrived home|gotten back|got back}|has just come {home|}|just came {home|}} from work.
D|Você pode me mostrar onde fica a saída?|saída = exit|{Can|Could} you show me where the exit is?
E|O funcionário que perdeu a senha ligou para o gerente.|perdeu = lost; funcionário = employee; senha = password|The employee {who|that} lost {the|his|her|their} password {called|phoned} the manager.
E|Eu não gosto de lugares onde há muitas pessoas.|lugar = place|I do not like places {where there are {many|a lot of|lots of}|with {many|a lot of|lots of}} people.
E|Há quanto tempo a sua irmã tem esse carro?||How long has your sister had {that|this} car?
E|O carpete que nós limpamos ainda está sujo.||The carpet {that|which|} we cleaned is still dirty.
E|Ninguém pode pendurar nada nesta parede.|nada, depois de ninguém = anything; pendurar = hang|{Nobody|No one} can hang anything on this wall.
E|Esta é a chave que abre a porta lá de baixo?|chave = key|Is this the key {that|which} opens the {door downstairs|downstairs door}?
E|Estas ferramentas são mais pesadas do que as minhas.|mais pesado = heavier|These tools are heavier than mine.
E|Talvez o apartamento ainda esteja disponível.|talvez esteja = might be|{The apartment {might|may} still be available|Maybe the apartment is still available|Perhaps the apartment is still available}.
E|Meus sapatos estão molhados porque o telhado tem um vazamento.||My shoes are wet because the roof {has a leak|is leaking|leaks}.
E|Quem quebrou o prato que estava na pia?|pia = sink|Who broke the plate {that was|which was|} in the sink?
E|Você se lembra do hotel onde nós ficamos?||Do you remember the hotel {where we stayed|{that|which|} we stayed {in|at}}?
E|O encanador disse que vai voltar na sexta-feira.|voltar = come back|The plumber said {that|} he {will|is going to|would} {come back|return|be back} on Friday.
E|Os alunos que estudam todos os dias aprendem mais rápido.||{The students|Students} {who|that} study every day learn {faster|more quickly}.
E|Eu deveria ter lido o contrato antes de assinar.|should have + terceira forma|I should have read the contract before {signing|signing it|I signed|I signed it}.
E|A mulher com quem eu falei mora neste prédio.||The woman {{who|that|} I {spoke|talked} {to|with}|{to|with} whom I {spoke|talked}} lives in this building.
E|Nós nos mudaríamos se o aluguel fosse mais barato.|hipótese; mais barato = cheaper|We would move if the rent {were|was} {cheaper|lower}.
E|Ele reclamou de tudo o que nós fizemos.|tudo = everything|He complained about everything {that|} we did.
E|Este é o carregador que você estava procurando?|carregador = charger|Is this the charger {that|which|} you were looking for?
E|O dono e o encanador não concordam sobre o vazamento.||The {owner|landlord} and the plumber do not agree {about|on} the leak.
E|A caixa que o caminhão entregou pertence ao vizinho de baixo.||The box {that|which|} the truck delivered belongs to the {neighbor downstairs|downstairs neighbor}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["apartment","apartamento","an apartment downstairs",/\bapartments?\b/],
["rent","aluguel, alugar","pay the rent",/\brents?\b/,"Alugar de alguém e alugar para alguém usam a mesma palavra."],
["owner","dono, dona","the owner of the building",/\bowner\b/],
["building","prédio","live in a building",/\bbuildings?\b/],
["furniture","móveis","some furniture",/\bfurniture\b/,"Não tem plural: *some furniture*, nunca *furnitures*."],
["wall","parede","on the wall",/\bwalls?\b/],
["roof","telhado","repair the roof",/\broofs?\b/,"*Roof* é por fora. O teto por dentro é *ceiling*."],
["truck","caminhão","drive a truck",/\btrucks?\b/],
["tool","ferramenta","borrow a tool",/\btools?\b/],
["noise","barulho","make noise",/\bnoise\b/],
["leak","vazamento, vazar","a leak in the roof",/\bleak(s|ing)?\b/],
["repair","consertar, conserto","repair the roof",/\brepair(s|ed|ing)?\b/,"*Fix* também serve e é mais comum na conversa."],
["borrow","pegar emprestado","borrow a car from a friend",/\bborrow(s|ed)?\b/,"Pegar é *borrow*. Emprestar para alguém é *lend*."],
["move","mudar-se","move to another city",/\bmov(e|ed|ing)\b/,"O “se” não aparece: *I moved*, nunca *I moved myself*."],
["belong","pertencer","belong to me",/\bbelongs?\b/,"Sempre com *to*: *it belongs to me*."],
["complain","reclamar","complain about the noise",/\bcomplain(s|ed)?\b/,"Reclamar de algo é *complain about*."],
["agree","concordar","agree with someone",/\bagreed?\b/,"*Agree* já é o verbo: *I agree*, nunca *I am agree*."],
["deliver","entregar","deliver the furniture",/\bdeliver(s|ed)?\b/],
["break","quebrar","break a window",/\b(break|breaks|broke)\b/,"Passado: *broke*. Particípio: *broken*."],
["contract","contrato","sign a contract",/\bcontract\b/],
["parking-lot","estacionamento","in the parking lot",/\bparking lot\b/,"*Parking* sozinho não é o lugar. O lugar é *parking lot*."],
["downstairs","lá embaixo","live downstairs",/\bdownstairs\b/,"Sem preposição: *she is downstairs*."],
["carpet","carpete","on the carpet",/\bcarpet\b/,"Cobre o chão todo. O tapete solto é *rug*."],
["plumber","encanador, encanadora","call a plumber",/\bplumber\b/,"O *b* não é pronunciado: “plâmer”."],
["available","disponível","still available",/\bavailable\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","A sua pia está vazando. Você ligou para o encanador que mora no andar de baixo. Qual frase está certa?",["I called the plumber what lives downstairs.","I called the plumber who lives downstairs.","I called the plumber he lives downstairs."],1,"*What* não faz o papel do nosso “que” aqui, e *he* começaria outra frase. Errar neste passo não conta."]}],
[{r:[["*The woman who called is my sister.*","A mulher que ligou é minha irmã."],["*The truck that broke down is outside.*","O caminhão que quebrou está lá fora."],["*The tool I borrowed is heavy.*","A ferramenta que eu peguei emprestada é pesada."],["*This is the building where I work.*","Este é o prédio onde eu trabalho."]]},
 {q:["d1","Em qual frase o “que” sumiu?",["Na do caminhão","Na da ferramenta","Na do prédio"],1,"*The tool I borrowed*: não aparece *that*."]},
 {q:["d2","O que vem logo depois de *tool*?",["Quem faz a ação","O verbo"],0,"Vem *I*. Essa é a pista que diz quando a palavra pode sumir."]}],
[{t:"Estas palavras dizem **qual** pessoa, coisa ou lugar é, sem começar outra frase."},
 {r:[["*who* para pessoas","*the woman who called*"],["*that* para coisas e, na conversa, pessoas","*the truck that broke down*"],["*which* para coisas, mais formal","*the contract which I signed*"],["*where* para o lugar onde algo acontece","*the building where I work*"]]},
 {h:"Como montar"},{r:[["Comece com duas frases","*The man is a plumber. He lives downstairs.*"],["Troque *he* por *who*","*who lives downstairs*","É troca, não soma: *who he lives* está errado."],["Encaixe depois da pessoa","*The man who lives downstairs is a plumber.*"]]},
 {h:"Quando pode sumir"},{r:[["Depois vem quem faz a ação: pode tirar","*the tool (that) I borrowed*"],["Depois vem o verbo: tem que ficar","*the truck that broke down*"]]}],
[{r:[["*the man who lives here*","Não *what*.","*What* é “o que”: *I know what you said*."],["*the tool that I borrowed*","Sem *it* no fim.","*That* já ocupa o lugar de *it*."],["*the people who live here*","Sem *-s*.","*People* é plural."],["*the building that has an elevator*","Não *where*.","O próprio prédio é quem “tem”."],["*the woman I spoke to*","Não *with who*.","Na conversa, a preposição vai para o fim."]]}],
[],
[{r:[["Pessoa: *who* ou *that*","Coisa: *that* ou *which*. Lugar onde algo acontece: *where*."],["Uma palavra só","Ela substitui *he*, *she*, *it* ou *they*. Nunca use as duas."],["Olhe o que vem depois","Quem faz a ação? Pode tirar. O verbo? Tem que ficar."]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"relwho",q:"Complete:",f:"The neighbor ___ complained lives next to me.",o:["who","which","what"],a:0,why:"O vizinho é uma pessoa, então é *who*. *That* também serviria."},
{p:"relwhere",q:"Complete:",f:"This is the parking lot ___ I leave my car.",o:["that","where","what"],a:1,why:"Eu deixo o carro nesse lugar, então é *where*."},
{p:"relmiss",q:"Dá para tirar *that*?",f:"The roof that they repaired is new.",o:["Sim","Não"],a:0,why:"Depois vem *they*, quem faz a ação. Pode tirar."},
{p:"relmiss",q:"Dá para tirar *that*?",f:"The window that broke is old.",o:["Sim","Não"],a:1,why:"Depois vem *broke*, o verbo. Tem que ficar."},
{p:"reldouble",q:"Qual está certa?",f:"",o:["The carpet that I bought it is blue.","The carpet that I bought is blue."],a:1,why:"*That* já ocupa o lugar de *it*."},
{p:"relwhat",q:"Qual junta as duas frases? *I know a woman. She repairs roofs.*",f:"",o:["I know a woman what repairs roofs.","I know a woman who she repairs roofs.","I know a woman who repairs roofs."],a:2,why:"*Who* entra no lugar de *she*. *What* não liga duas ideias."}
];
/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|s3|O dono mora lá embaixo.|The owner lives downstairs.|The owner lived downstairs.|The owners live downstairs.|O *-s* de *lives* tem som de “z”. Em *lived* se ouve um “d” no fim.
L|O vizinho reclamou do barulho.||The neighbor complained about {the noise|noise}.#Na fala, *complained about* sai grudado, como se fosse uma palavra só.
L|Eu preciso pegar uma ferramenta emprestada.||I need to borrow a tool.#Em *need to*, o *d* quase some.
H|w:roof|Há um vazamento no telhado.|There is a leak in the roof.|There is a leak in the room.|There was a leak in the roof.|*Roof* termina com som de “f”. *Room* termina com a boca fechada.
L|O caminhão que entregou os móveis é azul.||The truck {that|which} delivered the furniture is blue.#O *that* fica bem fraquinho no meio da frase, quase “thât”.
L|Quando você se mudou para este prédio?||When did you move {to|into} this building?#*Did you* costuma soar como “didja”.
H|art|Ele assinou um contrato.|He signed a contract.|He signed the contract.|He signs a contract.|*A* soa como um “â” curtinho. *The* tem a língua entre os dentes.
L|O apartamento ainda está disponível?||Is the apartment still available?#Em *available*, a força fica no meio: a-VAI-la-ble.
H|did|Nós não concordamos com o preço.|We did not agree with the price.|We do not agree with the price.|We did not agree with the prize.|*Didn’t* tem dois sons de “d”. *Price* termina em “s” e *prize*, em “z”.
L|Esta é a parede que nós pintamos.|passado|This is the wall {that|which|} we painted.#O *-ed* de *painted* se ouve inteiro, porque vem depois de *t*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Letter in the Wall",art:"leak",news:[["letter","carta"],["dry","seco"],["inside","dentro"]],
G:{second:["second","segundo, segunda"],running:["run","correr; aqui, a água escorria"],right:["right","certo; aqui, as ferramentas certas"],still:["still","ainda"],only:["only","só, somente"],tools:["tool","ferramenta"]},
text:[
[["Nina is a nurse who works at night.","Nina é uma enfermeira que trabalha à noite."],["Last month, she rented an apartment that is near the hospital.","No mês passado, ela alugou um apartamento que fica perto do hospital."],["The building is old, but the rent is not expensive.","O prédio é antigo, mas o aluguel não é caro."]],
[["On her second night, she heard a noise that came from the kitchen wall.","Na segunda noite, ela ouviu um barulho que vinha da parede da cozinha."],["It was a leak!","Era um vazamento!"],["The water was running down to the apartment downstairs.","A água estava escorrendo para o apartamento de baixo."],["The neighbor who lives there is Mr. Duarte, an old man who has a small dog, Biscuit.","O vizinho que mora lá é o senhor Duarte, um homem idoso que tem um cachorro pequeno, o Biscuit."],["He did not complain.","Ele não reclamou."],["He only said, “This wall is older than you!”","Ele só disse: “Esta parede é mais velha do que você!”"]],
[["Nina called a plumber who had all the right tools.","Nina chamou um encanador que tinha todas as ferramentas certas."],["He broke the wall where the noise was stronger.","Ele quebrou a parede onde o barulho era mais forte."],["Behind the pipe, there was a small box that was still dry.","Atrás do cano, havia uma caixa pequena que ainda estava seca."],["Inside the box, Nina found a letter that nobody opened.","Dentro da caixa, Nina achou uma carta que ninguém abriu."]],
[["The plumber repaired the leak, and Nina cleaned the carpet.","O encanador consertou o vazamento, e Nina limpou o carpete."],["Then she looked at the letter.","Depois ela olhou para a carta."],["There was only a name on it: Rosa.","Havia só um nome nela: Rosa."],["“Who is Rosa?” she asked.","“Quem é Rosa?”, ela perguntou."],["Mr. Duarte looked at the letter for a long time, but he did not answer.","O senhor Duarte olhou para a carta por muito tempo, mas não respondeu."]]],
ask:[
{q:"Why did Nina call a plumber?",o:["Because there was a leak in the wall.","Because she wanted a new kitchen.","Because Mr. Duarte broke a pipe."],p:"w:leak",why:"O texto diz: *It was a leak!* O barulho vinha da parede da cozinha."},
{q:"What did Mr. Duarte do about the leak?",o:["He did not complain.","He complained every night.","He repaired it."],p:"w:complain",why:"O texto diz: *He did not complain.* Ele até fez uma piada com a idade da parede."},
{q:"What was inside the box?",o:["A letter that nobody opened","The tools that the plumber lost","A contract with the owner’s name"],p:"relwhat",why:"*A letter that nobody opened*: o *that* liga a carta ao que se diz dela."}],
write:{q:"Where was the box?",start:"It was",pt:"A caixa estava atrás do cano.",nota:"cano = pipe",en:"{The box|It} was {behind the pipe|{in|inside|behind} the {wall|kitchen wall}|behind the pipe {in|inside} the {wall|kitchen wall}|in the {wall|kitchen wall} behind the pipe|behind the pipe in the kitchen}."}};

const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"1",title:"Juntar duas ideias",sub:"who, that, which, where",RAW,W,TH,CHECK,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
