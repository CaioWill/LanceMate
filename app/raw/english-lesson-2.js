/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 2: 25 palavras, teoria e 100 frases. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu estava atravessando a ponte quando a tempestade começou.||I was crossing the bridge when the storm {started|began}.
A|Eles estavam dirigindo para o aeroporto quando o pneu furou.|aeroporto = airport; furar = go flat|They were driving to the airport when {{the|their|a} tire {went flat|blew|blew out}|they {got|had} a flat tire}.
A|Enquanto eu estava procurando minha passagem, o voo saiu.|sair = leave|{While|As|When} I was {looking|searching} for my ticket, {the|my} {flight|plane} {left|departed|took off}.
A|O motor estava fazendo um barulho estranho.|estranho = strange|The engine was making {a {strange|weird|funny}|an odd} noise.
A|Nós estávamos esperando no portão quando anunciaram o atraso.|anunciar = announce|We were waiting at the gate when {they announced the delay|the delay was announced}.
A|Ela não estava usando o cinto de segurança quando o acidente aconteceu.|usar no corpo = wear; acontecer = happen|She was not wearing {a|her|the} seat belt when the accident happened.
A|O que você estava fazendo quando perdeu a bagagem?||What were you doing when you lost {your|the} {luggage|baggage|bags}?
A|De repente, um cachorro atravessou a estrada.||{Suddenly{,|} a dog {crossed|ran across}|A dog suddenly {crossed|ran across}} the road.
A|Eu deixei o mapa cair enquanto estava correndo.||I dropped the map {while|when|as} {I was running|running}.
A|Estava chovendo quando nós paramos no posto de gasolina.|parar = stop|It was raining when we stopped at the {gas station|petrol station}.
A|Os passageiros estavam dormindo quando o ônibus virou à direita.||The passengers were {sleeping|asleep} when the bus turned {right|to the right}.
A|Eu perdi o ônibus porque estava falando ao telefone.||I missed the bus because I was {talking on|speaking on|on} the {phone|telephone}.
A|Nós não estávamos prestando atenção no trânsito.|prestar atenção = pay attention|We were not paying attention to the traffic.
A|Nós pegamos o último trem enquanto a tempestade estava chegando.||We {caught|took|got} the last train {while|as|when} the storm was {coming|coming in|arriving|approaching}.
A|Você estava morando no exterior quando ele nasceu?|nascer = be born|Were you living {abroad|overseas} when he was born?
A|Meu pai estava trocando o pneu quando eu liguei para ele.||My {father|dad} was changing {the|a} tire when I {called|phoned} him.
A|O avião estava atrasado porque havia uma tempestade.||The plane was {late|delayed} because there was a storm.
A|De repente, o motor parou de funcionar.|funcionar = work|{Suddenly{,|} the engine|The engine suddenly} stopped working.
A|Quem estava dirigindo quando o acidente aconteceu?||Who was driving when the accident {happened|occurred}?
A|Eu estava olhando o mapa, então não vi a placa.|placa = sign; então = so|I was looking at the map, so I {did not see|missed} the sign.
B|O seu voo está atrasado?||Is your flight {late|delayed}?
B|Nós vamos perder o avião se não sairmos agora.|sair = leave|We {will|are going to} miss {the|our} {plane|flight} if we do not leave {now|right now}.
B|Você já morou no exterior?|alguma vez|Have you ever lived {abroad|overseas}?
B|Por que eles não estavam usando o cinto de segurança?|usar no corpo = wear|Why {were they not|were not they} wearing {their|the|} seat {belts|belt}?
B|Cada passageiro pode levar duas malas.|mala = suitcase; cada = each|{Each|Every} passenger {can|may} {take|bring|carry} two {suitcases|bags}.
B|O portão ainda estava fechado quando nós chegamos.||The gate was still {closed|shut} when we {arrived|got there|got here}.
B|Vire à esquerda depois da ponte.|conselho de caminho|{Turn {left|to the left} after the bridge|Take a left after the bridge|After the bridge, turn {left|to the left}}.
B|Eu não conhecia aquela estrada.||I did not know that road.
B|Eu queria comprar uma passagem, mas o voo estava cheio.|cheio = full|I wanted to buy a ticket, but the flight was {full|fully booked}.
B|Ela perdeu as chaves no posto de gasolina.||She lost {her|the} keys at the {gas station|petrol station}.
B|Quanto tempo durou o atraso?|durar = last|How long {did the delay last|was the delay}?
B|A tempestade não estava tão forte de manhã.|forte = strong|The storm was not {as|so|that} {strong|heavy|bad} {in the morning|this morning}.
B|Cuidado para não deixar os ovos caírem.|cuidado = be careful; ovos = eggs|Be careful not to drop the eggs.
B|Eu pego o ônibus das sete todos os dias.||I {catch|take|get} the {seven {o'clock|} bus|bus at seven {o'clock|}} every day.
B|O acidente não foi culpa do motorista.|culpa = fault; motorista = driver|The accident was not {the driver's fault|the fault of the driver}.
B|Nós atravessamos a rua e entramos na loja errada.||We crossed the {street|road} and {entered|went into|walked into|went in} the wrong {store|shop}.
B|Este mapa não mostra os postos de gasolina.||This map does not show {the|any|} {gas stations|petrol stations}.
B|Havia muito trânsito na estrada ontem à noite?||Was there {a lot of|much|lots of|heavy} traffic on the road last night?
B|O motor deste carro é mais velho do que eu.||{This car's engine|The engine {of|in} this car} is older than {me|I am|I}.
B|A sua bagagem chegou no mesmo voo?|mesmo = same|Did your {luggage|baggage} {arrive|come} on the same flight?
C|O avião estava saindo quando nós chegamos ao portão.||The plane was {leaving|departing} when we {got to|arrived at|reached} the gate.
C|Os passageiros estavam reclamando do atraso.||The passengers were complaining {about|of} the delay.
C|Eu conheci minha esposa enquanto estava morando no exterior.||I met my wife {while|when} {I was living|living} {abroad|overseas}.
C|O trânsito estava tão ruim que eu cheguei atrasado.||The traffic was so bad {that|} I {arrived|was|got there} late.
C|Ele estava virando à esquerda quando perdeu o controle do carro.|controle = control|He was turning {left|to the left} when he lost control of {the|his} car.
C|De repente, todas as luzes se apagaram.|apagar-se = go out|{Suddenly{,|} all {the|of the} lights went out|All {the|of the} lights suddenly went out|{Suddenly{,|} all {the|of the} lights went off|All {the|of the} lights suddenly went off}}.
C|Alguém encontrou a bagagem que eu perdi?||{Did {anyone|anybody|someone|somebody} find|Has {anyone|anybody|someone|somebody} found} the {luggage|baggage} {that|which|} I lost?
C|A ponte estava fechada por causa do acidente.|por causa de = because of|The bridge was closed {because of|due to} the accident.
C|Ele deixou os bilhetes caírem quando saiu do carro.|sair do carro = get out of|He dropped the tickets when he {got out of|left} the car.
C|Eu sinto falta dos meus amigos quando estou no exterior.||I miss my friends when I am {abroad|overseas}.
C|O próximo voo sai às dez da noite.|próximo = next|The next flight {leaves|departs|is} at ten {at night|in the evening|p.m|pm}.
C|Nós não ouvimos o barulho porque estávamos escutando música.|escutar música = listen to music|We did not hear the noise because we were listening to music.
C|Enquanto o mecânico consertava o pneu, nós tomamos um café.|mecânico = mechanic|{While|As} the mechanic {was {repairing|fixing}|{repaired|fixed}} the tire, we {had|drank} {a coffee|coffee|some coffee|a cup of coffee}.
C|Que horas eram quando vocês pegaram o trem?||What time was it when you {caught|took|got} the train?
C|Não ligue o motor antes de colocar o cinto de segurança.|ligar o motor = start; colocar = put on|Do not {start|turn on} the engine before {putting on {your|the|a} seat belt|putting {your|the} seat belt on|you put on {your|the} seat belt|you put {your|the} seat belt on}.
C|Ninguém estava usando o mapa, então nós viramos na rua errada.|virar em uma rua = turn onto|{Nobody|No one} was using the map, so we turned {onto|into|down|on|at} the wrong {street|road}.
C|Para onde eles estavam indo quando o motor quebrou?|quebrar no caminho = break down|Where were they {going|going to|heading|headed} when the engine {broke down|broke|failed|died}?
C|Eu não queria perder o começo do filme.|começo = beginning|I did not want to miss the {beginning|start} of the {movie|film}.
C|A mulher que perdeu a carteira estava esperando no portão.|carteira = wallet|The woman {who|that} lost {her|the} {wallet|purse} was waiting {at|by} the gate.
C|Eu sempre verifico os pneus antes de uma viagem longa.|verificar = check; viagem = trip|I always check {the|my} tires before a long {trip|journey|drive}.
D|A mulher que me vendeu a passagem foi muito gentil.|vendeu = sold|The woman {who|that} sold me the ticket was very {kind|nice}.
D|Esta é a estrada onde o acidente aconteceu.||This is the road {where|on which} the accident {happened|occurred}.
D|O caminhão que perdeu um pneu está no posto de gasolina.||The truck {that|which} lost a tire is at the {gas station|petrol station}.
D|O aluguel é mais barato do outro lado da ponte.|lado = side|{The rent|Rent} is {cheaper|lower} on the other side of the bridge.
D|Se o trânsito estiver ruim, eu vou pegar o metrô.|metrô = subway|If {the traffic|traffic} is bad, I {will|am going to} {take|catch|get} the {subway|metro|underground|tube}.
D|De quem é aquela bagagem no portão?||{Whose {luggage|baggage} is that {|over there} at the gate|Whose is {that|the} {luggage|baggage} {that is|which is|} at the gate|Who does {that|the} {luggage|baggage} {that is|which is|} at the gate belong to}?
D|O dono do prédio está morando no exterior.||The {owner of the building|building's owner|building owner|landlord} {is living|lives} {abroad|overseas}.
D|Você pode me emprestar o seu mapa?|emprestar para alguém = lend|{Can|Could|Will|Would} you lend me your map?
D|Eles ainda não consertaram a estrada.||They {have not {repaired|fixed} the road yet|still have not {repaired|fixed} the road|have still not {repaired|fixed} the road|have not yet {repaired|fixed} the road|have not {repaired|fixed} the road|did not {repair|fix} the road yet}.
D|Quantos passageiros estavam no voo?||How many passengers were {|there} on the flight?
D|A tempestade foi pior do que nós esperávamos.|esperar = expect|The storm was worse than we {expected|had expected|were expecting|thought}.
D|Meus vizinhos reclamaram porque eu cheguei em casa tarde e fiz barulho.|chegar em casa = come home|My neighbors complained because I {came home|got home|arrived home|arrived} late and {|I} made {noise|some noise|a noise|a lot of noise}.
D|Eu não vi ninguém atravessando a ponte.||I {did not see {anyone|anybody}|saw {no one|nobody}} crossing the bridge.
D|O motor que eles consertaram já está com problema.|problema = problem|The engine {that|which|} they {repaired|fixed} {already has {a problem|problems}|is already having {a problem|problems}|has {a problem|problems} already}.
D|Quem deixou cair este copo no carpete?|copo = glass|Who dropped this {glass|cup} on the carpet?
D|Você sempre deveria usar o cinto de segurança.|conselho|You {should always|always should} wear {your|a|the} seat belt.
D|Há quanto tempo você está esperando o ônibus?||How long have you {been waiting|waited} for the bus?
D|Minha irmã se mudou para o exterior em março.||My sister moved {abroad|overseas} in March.
D|O apartamento não estava mais disponível quando eu liguei.|não mais = no longer, anymore|The apartment was {no longer available|not available {anymore|any longer|any more}} when I {called|phoned}.
D|Vocês não podem deixar os móveis no portão.||You {can not|may not|must not} leave the furniture {at|by|in front of} the gate.
E|Enquanto eu pagava a gasolina, alguém pegou a minha mochila.|gasolina = gas; mochila = backpack; alguém = someone|{While|As|When} I {was paying|paid} for {the gas|gas|the petrol|petrol}, {someone|somebody} {took|grabbed} my {backpack|bag}.
E|O que eles estavam fazendo quando a luz acabou?|a luz acabou = the power went out|What were they doing when the {power|light|lights|electricity} went out?
E|Eu perdi o voo, mas não perdi a bagagem.||I missed {my|the} {flight|plane}, but {I|} did not lose {my|the} {luggage|baggage}.
E|De repente, o motorista parou no meio da estrada.|motorista = driver; meio = middle|{Suddenly{,|} the driver|The driver suddenly} stopped in the middle of the road.
E|Você estava falando comigo?||Were you {talking|speaking} {to|with} me?
E|O homem que estava atravessando a rua deixou o celular cair.|celular = phone|The man {who was|that was|} crossing the {street|road} dropped {his|the} {phone|cell phone|cellphone|mobile|mobile phone}.
E|Se você virar à direita, vai ver o posto de gasolina.||If you turn {right|to the right}, you {will|are going to} see the {gas station|petrol station}.
E|Eu não sabia que o voo estava atrasado.||I did not know {that|} the flight was {late|delayed}.
E|Nunca há trânsito nesta estrada à noite.||There is never {any|} traffic on this road at night.
E|Quando a tempestade passou, nós continuamos a viagem.|continuar = continue; viagem = trip|{When|Once|After} the storm {passed|had passed|was over|ended|stopped}, we {continued|carried on with|went on with} {our|the} {trip|journey}.
E|Os turistas estavam tirando fotos da ponte.|turista = tourist; tirar fotos = take pictures|The tourists were taking {pictures|photos|photographs} {of|from} the bridge.
E|Eu ouvi o acidente, mas não vi nada.||I heard the accident, but {I|} {did not see anything|saw nothing}.
E|O atraso não foi culpa nossa.|culpa = fault|The delay was not our fault.
E|A porta do ônibus abriu enquanto ele ainda estava andando.|andar (ônibus) = move|The {bus door|door of the bus} opened {while|when|as} {it|the bus} was still moving.
E|Quantas vezes você perdeu o ônibus este mês?||How many times {have you missed|did you miss} the bus this month?
E|O passageiro ao meu lado não parava de falar.|não parava de = would not stop|The passenger {next to|beside} me {would not stop|did not stop|never stopped|kept|kept on} {talking|speaking}.
E|Eu acho que nós deixamos o mapa no posto de gasolina.||I think {that|} we left the map at the {gas station|petrol station}.
E|Ela estava chorando porque perdeu o gato.|chorar = cry|She was crying because she {lost|had lost} {her|the} cat.
E|Você consegue pegar a bola com uma mão só?|bola = ball|{Can|Could} you catch {the|a} ball with {one hand|only one hand|just one hand}?
E|Meu passaporte estava na mala que eles perderam.|passaporte = passport; mala = suitcase|My passport was in the {suitcase|bag} {that|which|} they lost.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["road","estrada","on the road",/\broads?\b/],
["bridge","ponte","cross the bridge",/\bbridges?\b/],
["traffic","trânsito","heavy traffic",/\btraffic\b/,"Não tem plural: *a lot of traffic*."],
["accident","acidente","a car accident",/\baccidents?\b/],
["engine","motor","start the engine",/\bengines?\b/,"O motor do carro é *engine*. *Motor* é mais usado para motor elétrico."],
["tire","pneu","a flat tire",/\btires?\b/,"Na Inglaterra se escreve *tyre*.",["tyre"]],
["passenger","passageiro, passageira","a bus passenger",/\bpassengers?\b/],
["luggage","bagagem","heavy luggage",/\bluggage\b/,"Não tem plural: *some luggage*. *Baggage* quer dizer a mesma coisa.",["baggage"]],
["ticket","passagem, bilhete","a plane ticket",/\btickets?\b/],
["flight","voo","a long flight",/\bflights?\b/,"*Flight* é a viagem. *Plane* é o avião."],
["gate","portão","wait at the gate",/\bgates?\b/,"No aeroporto, também é o portão de embarque."],
["delay","atraso","a long delay",/\bdelays?\b/,"*Delay* é o atraso. Quem está atrasado está *late*."],
["storm","tempestade","a big storm",/\bstorms?\b/],
["map","mapa","look at the map",/\bmaps?\b/],
["seat-belt","cinto de segurança","wear a seat belt",/\bseat ?belts?\b/,"Usar o cinto é *wear*, não *use*.",["seatbelt"]],
["gas-station","posto de gasolina","stop at a gas station",/\bgas stations?\b/,"Na Inglaterra é *petrol station*.",["petrol station"]],
["drop","deixar cair","drop your phone",/\bdrop(s|ped|ping)?\b/,"Passado com dois *p*: *dropped*."],
["catch","pegar no ar, pegar um ônibus","catch the bus",/\b(catch|catches|caught|catching)\b/,"Passado: *caught*."],
["miss","perder um ônibus, sentir falta","miss the bus",/\bmiss(es|ed|ing)?\b/,"Perder um objeto é *lose*."],
["turn","virar","turn left",/\bturn(s|ed|ing)?\b/],
["cross","atravessar","cross the street",/\bcross(es|ed|ing)?\b/],
["lose","perder um objeto","lose your keys",/\b(lose|loses|lost|losing)\b/,"Passado: *lost*. Perder um ônibus é *miss*."],
["suddenly","de repente","suddenly stop",/\bsuddenly\b/,"",["all of a sudden"]],
["late","atrasado, tarde","arrive late",/\blate\b/,"*Lately* é outra palavra: quer dizer “ultimamente”."],
["abroad","no exterior","live abroad",/\babroad\b/,"Sem *in* e sem *the*: *she lives abroad*.",["overseas"]]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você estava no meio da ponte. Aí a tempestade começou. Qual frase conta isso?",["I had crossing the bridge when the storm started.","I crossed the bridge when the storm was starting.","I was crossing the bridge when the storm started."],2,"“Estava atravessando” é *was crossing*. A tempestade veio de uma vez: *started*. Errar neste passo não conta."]}],
[{r:[["*I was sleeping when the phone rang.*","Eu estava dormindo quando o telefone tocou."],["*They were driving when the tire went flat.*","Eles estavam dirigindo quando o pneu furou."],["*While she was waiting, it started to rain.*","Enquanto ela estava esperando, começou a chover."]]},
 {q:["d1","Na primeira frase, qual ação já estava acontecendo antes?",["O telefone tocar","Dormir"],1,"Dormir ocupa um tempo. O toque do telefone cai no meio."]},
 {q:["d2","Como o inglês mostra a ação que estava em andamento?",["*was* ou *were* + verbo com *-ing*","*had* + verbo com *-ing*"],0,"*Was sleeping*, *were driving*, *was waiting*."]}],
[{t:"Pense em uma linha e um ponto. A linha é o que **estava acontecendo**. O ponto é o que **aconteceu** no meio."},
 {r:[["A linha: *was* ou *were* + *-ing*","*I was crossing the bridge*"],["O ponto: passado comum","*the storm started*"]]},
 {h:"Qual usar"},{r:[["*was* com *I, he, she, it*","*she was driving*"],["*were* com *you, we, they*","*they were driving*"],["Pergunta: troque a ordem","*Were you driving?*"],["Negativa: ponha *not*","*I was not driving.*","Na conversa: *wasn’t*, *weren’t*."]]},
 {h:"*When* e *while*"},{r:[["*when* + o ponto","*when the storm started*"],["*while* + a linha","*while I was crossing the bridge*"],["Pode começar pelos dois lados","*When the storm started, I was crossing the bridge.*"]]}],
[{r:[["*I was driving*","Não *I had driving*.","“Estava” pede *was* ou *were*. *Had* é “tinha”."],["*She was waiting*","Não *she was wait*.","O *-ing* faz o papel do nosso “-ndo”. Ele não some."],["*It was raining*","Não *was raining*.","O inglês precisa do *it*, mesmo quando não há ninguém."],["*I knew the road*","Não *I was knowing*.","*Know*, *want* e *need* ficam no passado comum."],["*I missed the bus. I lost my keys.*","São dois “perder”.","Ônibus, voo e aula: *miss*. Objeto que some: *lose*."]]}],
[],
[{r:[["A linha","*was* ou *were* + *-ing*: o que estava acontecendo."],["O ponto","Passado simples: o que aconteceu no meio."],["*When* antes do ponto","*While* antes da linha. *Know*, *want* e *need* nunca viram linha."]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"cont",q:"Complete:",f:"They ___ waiting at the gate.",o:["had","were","was"],a:1,why:"“Estavam” é *were*, porque são eles. *Had* é “tinham”."},
{p:"cont",q:"O pneu furou no meio da viagem. Complete:",f:"We were driving when the tire ___ flat.",o:["went","was going","goes"],a:0,why:"O pneu furou de uma vez. É o ponto, então vai no passado comum."},
{p:"whenw",q:"Complete:",f:"___ I was looking at the map, I missed the bus.",o:["During","While","For"],a:1,why:"Depois vem a ação longa, com *was* e *-ing*. *During* só vai antes de um nome: *during the trip*."},
{p:"state",q:"Qual está certa?",f:"",o:["I was wanting a ticket.","I wanted a ticket."],a:1,why:"*Want* não vai com *-ing* aqui, mesmo que o português diga “estava querendo”."},
{p:"cont",q:"Qual pergunta está certa?",f:"",o:["Were you sleeping when I called?","Did you sleeping when I called?","You was sleeping when I called?"],a:0,why:"*Were* vem antes de *you*. *Did* não combina com *-ing*."},
{p:"w:lose",q:"Você não achou mais o celular. O que aconteceu?",f:"",o:["I missed my phone.","I lost my phone."],a:1,why:"Objeto que some é *lose*. *I missed my phone* seria sentir falta dele."}
];
/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|cont|Eles estavam esperando no portão.|They were waiting at the gate.|They are waiting at the gate.|They were waiting at the lake.|*Were* soa como “uâr”. *Are* começa com “a”.
L|Eu estava dormindo quando o avião pousou.|pousar = land|I was {sleeping|asleep} when the plane landed.#O *was* fica fraquinho: “uâz”.
L|Nós perdemos o ônibus por causa do trânsito.|por causa de = because of|We missed the bus because of {the|} traffic.#*Missed the* sai como “mist the”: o *-ed* aqui tem som de “t”.
H|w:tire|O pneu está vazio.|The tire is flat.|The tire was flat.|The tie is flat.|*Tire* tem o “r” enrolado no fim. *Tie* é gravata.
L|De repente, começou a chover.||{Suddenly{,|} it started {raining|to rain}|It suddenly started {raining|to rain}}.#Em *started*, o *t* do meio soa quase como um “r” rápido.
L|O que você estava fazendo na estrada?||What were you doing on the road?#*What were you* vira quase uma palavra só.
H|w:lose|Não perca a sua passagem.|Do not lose your ticket.|Do not use your ticket.|Did you lose your ticket?|*Lose* tem som de “u” e termina em “z”. *Use* começa com “iu”.
L|O voo está três horas atrasado.||The flight is three hours late.#Em *hours*, o *h* não tem som: “auârs”.
H|whenw|Ela me ligou enquanto eu dirigia.|She called me while I was driving.|She called me when I was arriving.|She calls me while I am driving.|*While* termina com som de “l”. Olhe também *called*, com “d” no fim.
L|Nós estávamos atravessando a ponte devagar.|devagar = slowly|We were crossing the bridge slowly.#Em *bridge*, o fim tem som de “dj”, sem “i” depois.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Bus to the North",art:"storm",news:[["north","norte"],["writing","letra, jeito de escrever"],["village","vila, povoado"],["river","rio"],["shout","gritar"]],
G:{"got off":["get off","descer (do ônibus)"],last:["last","último, última"],writing:["writing","letra, jeito de escrever"],only:["only","só, somente"],face:["face","rosto"],while:["while","enquanto"],bags:["bag","mala, bolsa"],next:["next","próximo"]},
text:[
[["On Saturday, Nina and her brother Theo were waiting for a bus to the north.","No sábado, Nina e o irmão dela, Theo, estavam esperando um ônibus para o norte."],["They were going to visit their aunt.","Eles iam visitar a tia."],["Theo arrived late, and he was carrying four bags.","Theo chegou atrasado, e estava carregando quatro malas."],["“We are staying for two days,” Nina said. “You are not moving abroad!”","“Nós vamos ficar dois dias”, disse Nina. “Você não está se mudando para o exterior!”"]],
[["While the bus was crossing a long bridge, a storm started.","Enquanto o ônibus atravessava uma ponte comprida, começou uma tempestade."],["Suddenly, the driver stopped, and Theo’s backpack fell.","De repente, o motorista parou, e a mochila do Theo caiu."],["He dropped his ticket, his map and the old letter that was in his hand.","Ele deixou cair a passagem, o mapa e a carta antiga que estava na mão dele."]],
[["An old woman who was sitting behind them caught the letter.","Uma senhora que estava sentada atrás deles pegou a carta."],["She was smiling, but then she looked at the name and stopped.","Ela estava sorrindo, mas aí olhou para o nome e parou."],["“I know this writing,” she said. “A boy in my village wrote like this.”","“Eu conheço esta letra”, disse ela. “Um menino da minha vila escrevia assim.”"],["“What was his name?” Nina asked.","“Qual era o nome dele?”, perguntou Nina."]],
[["But the bus was stopping at a _gas station_, and the woman was late for her next bus.","Mas o ônibus estava parando em um posto, e a mulher estava atrasada para o próximo ônibus."],["She took her luggage and _got off_.","Ela pegou a bagagem e desceu."],["While they were leaving, she shouted something from the road.","Enquanto eles saíam, ela gritou alguma coisa da estrada."],["Nina only heard two words: “the river”.","Nina só ouviu duas palavras: “o rio”."]]],
ask:[
{q:"Where was the bus when the storm started?",o:["It was on a bridge.","It was at a gas station.","It was at the airport."],p:"whenw",why:"O texto diz: *While the bus was crossing a long bridge, a storm started.* A ação longa vem com *while*."},
{q:"What did the old woman catch?",o:["The letter","Theo’s ticket","The map"],p:"w:catch",why:"*Caught* é o passado de *catch*: *An old woman caught the letter.*"},
{q:"Why did the woman get off the bus?",o:["She had to catch another bus.","She was afraid of the storm.","She lost her luggage."],p:"w:late",why:"O texto diz: *the woman was late for her next bus.*"}],
write:{q:"What was the woman doing when she caught the letter?",start:"She was",pt:"Ela estava sentada atrás deles no ônibus.",nota:"estar sentado = sit, com -ing",en:"She was {{sitting|seated} {{behind|near|next to|close to} {them|Nina and Theo|Theo|Theo and Nina|Nina}|{on|in} the bus|} {on the bus|in the bus|}|smiling|sitting and smiling|sitting behind them and smiling}."}};

const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"2",title:"O que estava acontecendo",sub:"was crossing, when, while",RAW,W,TH,CHECK,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
