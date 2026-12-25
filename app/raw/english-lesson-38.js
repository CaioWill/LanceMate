/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 38: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Tendo chegado ao cume, ela gritou.|comece com Having; chegar a = reach|Having {reached|arrived at|got to|gotten to} the summit, she {screamed|shouted}.
A|Sem saber o caminho, nós paramos na caverna.|comece com Not; caminho = way|Not knowing the way, we stopped {at|in} the cave.
A|Dado que temos poucos mantimentos, vamos voltar amanhã.|dado que = given that; mantimentos = supplies|Given {|that }we have few supplies, we {will|are going to} {go back|return|turn back} tomorrow.
A|Tendo perdido a bússola, os exploradores seguiram o sol.|comece com Having|Having lost {the|their} compass, the explorers followed the sun.
A|Ouvindo um grito, eu corri até o precipício.|comece com Hearing; precipício = cliff|Hearing a scream, I ran to the {cliff|edge of the cliff}.
A|Dado que está quase escuro, vamos fazer uma fogueira.|dado que = given that; vamos, convite = let us|Given {|that }it is {almost|nearly} dark, let us {make|build|light|start} a {campfire|fire}.
A|Não tendo comido o dia todo, eles estavam morrendo de fome.|comece com Not; morrer de fome = starve|Not having eaten {|anything }all day, they were starving.
A|Tendo andado a noite inteira, ele estava exausto.|comece com Having|Having walked {all night|through the night|all night long}, he was exhausted.
A|Dada a distância, a viagem vai levar três dias.|dada = given; viagem, o trajeto = journey|Given the distance, the {journey|trip} {will|is going to} take three days.
A|Tremendo de frio, ela se aproximou da fogueira.|comece com Shivering; se aproximar de = approach|Shivering with cold, she approached the {campfire|fire}.
A|Não querendo perder o pôr do sol, nós corremos.|comece com Not; perder, aqui = miss|Not wanting to miss the sunset, we {ran|hurried|rushed}.
A|Tendo atravessado o deserto, eles choraram.|comece com Having; atravessar = cross|Having crossed the desert, they {cried|wept}.
A|Dado que é a nossa primeira tentativa, o resultado é bom.|dado que = given that|Given {|that }{it|this} is our first attempt, the result is good.
A|Não vendo o pântano, o guia tropeçou.|comece com Not; tropeçar = stumble|Not seeing the swamp, the guide {stumbled|tripped}.
A|Tendo hesitado tempo demais, nós perdemos o trem.|comece com Having; tempo demais = too long|Having hesitated {|for }too long, we missed the train.
A|Vagando pela cidade, eu achei um café.|comece com Wandering|Wandering {around|through} the {city|town}, I found a {café|coffee shop}.
A|Dadas as circunstâncias, ninguém hesitou.|dadas = given; circunstância = circumstance|Given the circumstances, {nobody|no one} hesitated.
A|Não tendo mapa, os exploradores esperaram o amanhecer.|comece com Not|Not having a map, the explorers waited for {dawn|sunrise}.
A|Agarrando a corda, ele desceu o precipício.|comece com Grabbing; descer = go down|Grabbing the rope, he {went|climbed} down the cliff.
A|Tendo terminado a caminhada, todos dormiram.|comece com Having; caminhada longa e difícil = trek|Having finished the trek, {everybody|everyone} {slept|fell asleep}.
B|Agarre a minha mão!||Grab my hand!
B|Eu estou exausto.||I am exhausted.
B|Não hesite em me ligar.||Do not hesitate to {call|phone|contact} me.
B|O deserto é frio à noite.||The desert is cold at night.
B|Vamos ver o pôr do sol.|vamos, convite = let us|Let us {watch|see} the sunset.
B|O barco sumiu no horizonte.|sumir = disappear|The boat {disappeared|vanished} {over|on|below|beyond} the horizon.
B|Os nossos mantimentos acabaram no domingo.|acabar, aqui = run out|{Our supplies ran out|We ran out of supplies} on Sunday.
B|Eu ouvi um eco na caverna.||I heard an echo in the cave.
B|Como foi a viagem?|viagem, o trajeto = journey|{How was the {journey|trip}|How did the {journey|trip} go}?
B|Nós saímos ao amanhecer.|sair, aqui = leave|We left at {dawn|sunrise}.
B|Ele tropeçou numa pedra.|tropeçar = stumble; pedra = rock|He {stumbled|tripped} {over|on} a {rock|stone}.
B|Para onde a bússola aponta?|apontar = point|Where does the compass point{| to}?
B|Ninguém chegou ao cume.|chegar a = reach|{Nobody|No one} {reached|got to} the summit.
B|Eu tremi de frio a noite inteira.|tremer de frio = shiver|I shivered all night{| long}.
B|Cuidado, o precipício é alto.|precipício = cliff|{Be careful|Careful|Watch out}, the cliff is high.
B|Um lobo se aproximou da barraca.|lobo = wolf; barraca = tent|A wolf {approached|came up to|came near} {the|our} tent.
B|Eu gosto de andar sem rumo pela praia.|andar sem rumo = wander; pela = along|I like {wandering|to wander} {along|around|on} the beach.
B|Há jacarés no pântano.|jacaré = alligator|There are alligators in the swamp.
B|A segunda tentativa deu certo.|dar certo = work|The second attempt {worked|worked out|was successful|succeeded}.
B|Eu estou morrendo de fome!|uma palavra depois de am|I am starving!
C|A caminhada até o cume é difícil.|caminhada longa e difícil = trek|The trek to the summit is {difficult|hard|tough}.
C|Só o eco respondeu.||Only the echo {answered|replied|responded}.
C|O sol apareceu no horizonte ao amanhecer.||The sun {appeared|came up} {on|over|above} the horizon at dawn.
C|Quem gritou?|gritar, de susto = scream|Who {screamed|shouted}?
C|Você sabe usar uma bússola?|saber fazer = know how to|{Do you know how to|Can you} use a compass?
C|O explorador escrevia um diário.|escrever um diário = keep a diary|The explorer kept a {diary|journal}.
C|Não entre na caverna sozinho.||Do not {go into|enter|go in} the cave {alone|by yourself|on your own}.
C|Eles vagaram pelo deserto por uma semana.|por, aqui = around|They wandered {around|through|in} the desert for {a|one} week.
C|Nós cantamos em volta da fogueira.|em volta de = around|We sang around the {campfire|fire}.
C|Muita gente passou fome naquele inverno.|passar fome, a ponto de morrer = starve|{Many|A lot of|Lots of} people starved that winter.
C|Por que o cachorro está tremendo?|tremer de frio = shiver|Why is the dog {shivering|shaking|trembling}?
C|O inverno está se aproximando.||Winter is {approaching|coming|getting closer|getting near}.
C|Quantas tentativas eles fizeram?||How many attempts did they make?
C|A caminhada pelo pântano levou seis horas.|caminhada longa e difícil = trek; por, aqui = through|The trek {through|across} the swamp took six hours.
C|Ela tropeçou e agarrou o meu braço.|tropeçar = stumble|She {stumbled|tripped} and {grabbed|held on to|grabbed on to|clutched} my arm.
C|Você viu o pôr do sol ontem?||Did you {see|watch} the sunset yesterday?
C|Existe alguma coisa no horizonte?||Is there {anything|something} on the horizon?
C|Um eco é um som que volta.|voltar, aqui = come back|An echo is a sound {that|which} {comes back|returns}.
C|Nós compramos mantimentos suficientes para a viagem?|viagem, o trajeto = journey|Did we buy enough supplies for the {journey|trip}?
C|Por que você está tão exausto?||Why are you {so|this} {exhausted|tired}?
D|Se nós tivéssemos levado uma bússola, não teríamos nos perdido.|levar = take; se perder = get lost|If we had {taken|brought} a compass, we would not have {gotten|got} lost.
D|O explorador que descobriu a caverna tinha dezesseis anos.|descobrir = discover|The explorer {who|that} {discovered|found} the cave was {sixteen}{| years old}.
D|Nunca eu vi um pôr do sol tão bonito.|comece com Never; tão bonito = such a beautiful|Never have I seen such a beautiful sunset.
D|Nós deveríamos ter trazido mais mantimentos.||We should have brought {more|extra} supplies.
D|O eco que nós ouvimos veio do precipício.|precipício = cliff|The echo {that |which |}we heard came from the cliff.
D|Eu preferia que você não gritasse.|comece com I would rather; gritar = scream|I would rather {|that }you did not {scream|shout|yell}.
D|Ele pode ter tropeçado no escuro.|tropeçar = stumble; escuro = dark|He {might|may|could} have {stumbled|tripped} in the dark.
D|Depois de três tentativas, eles desistiram.|desistir = give up|After three attempts, they {gave up|quit}.
D|Nós já tínhamos chegado ao cume quando começou a nevar.|chegar a = reach|We had already reached the summit when it {started|began} {to snow|snowing}.
D|O deserto é atravessado por poucos viajantes.|atravessar = cross; viajante = traveler|{The desert is crossed by {few|not many} travelers|Few travelers cross the desert}.
D|Já está na hora de nós acendermos a fogueira.|comece com It is time; acender = light|It is time {|that }we {lit|started} the {campfire|fire}.
D|Ela parecia estar tremendo de frio.|tremer de frio = shiver|She {seemed|appeared} to be shivering.
D|Eles vagaram até o amanhecer.||They wandered {around |}until {dawn|sunrise}.
D|Você não precisa hesitar.||You do not {need|have} to hesitate.
D|O navio que está se aproximando é nosso.|navio = ship|The ship {|that is |which is }approaching is ours.
D|A viagem foi mais longa do que eu esperava.|viagem, o trajeto = journey|The {journey|trip} was longer than I {expected|had expected}.
D|Quem caiu no pântano?||Who fell {into|in} the swamp?
D|Nós estávamos exaustos e morrendo de fome.||We were exhausted and starving.
D|Se você escorregar na caminhada, agarre a corda.|escorregar = slip; caminhada longa e difícil = trek; na, aqui = during|If you slip {during|on} the trek, grab the rope.
D|Ele olhou para o horizonte como se estivesse esperando alguém.||He looked at the horizon {as if|as though} he {were|was} waiting for {someone|somebody}.
E|Nós estamos perdidos?||Are we {|getting }lost?
E|Falta muito para chegar?|mais longe = farther|Is it much {farther|further}?
E|Eu preciso descansar um pouco.||I need to rest {a little|a bit|a little bit|for a while|for a bit}.
E|Que vista!|vista = view|What a view!
E|Eu não sinto os meus pés.|pés = feet|I cannot feel my feet.
E|Este lugar me dá arrepios.|dar arrepios = give the creeps|This place gives me the creeps.
E|Por que caminho nós vamos?|caminho, aqui = way|Which way {are we going|do we go|should we go|shall we go}?
E|Fique perto de mim.||Stay {close to|near} me.
E|Olhe onde pisa.|pisada = step|Watch your step.
E|Eu fico tonto em lugares altos.|tonto = dizzy|{I get dizzy in high places|High places make me dizzy}.
E|Valeu a pena.||It was worth it.
E|Quanto tempo falta para escurecer?|escurecer = get dark|How long until it gets dark?
E|Eu topo qualquer coisa.|topar = be up for|I am {up for|down for|open to} anything.
E|Não olhe para baixo.||Do not look down.
E|Aqui não tem sinal.|sinal, do celular = signal; comece com There|There is no {signal|service|reception} here.
E|Leve um casaco, por via das dúvidas.|por via das dúvidas = just in case|Take a {coat|jacket}, just in case.
E|Eu faria tudo de novo.||I would do it all {again|over again}.
E|Nós vamos voltar pelo mesmo caminho?||{Are we going|Will we go|Are we going to go} {back|home} {the same way|by the same route|the way we came}?
E|Já dá para ver a cidade daqui.|já dá = you can already|You can already see the {city|town} from here.
E|Finalmente em casa!||Home at last!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["journey","viagem, trajeto","a long journey",/\bjourneys?\b/,"É o caminho, a ida. *Trip* é a viagem inteira.","jornada|percurso".split("|")],
["explorer","explorador","a famous explorer",/\bexplorers?\b/],
["desert","deserto","cross the desert",/\bdeserts?\b/,"A força é no começo: “dézert”. *Dessert*, com dois *s*, é sobremesa."],
["cave","caverna","a dark cave",/\bcaves?\b/,"","gruta".split("|")],
["cliff","precipício","the edge of the cliff",/\bcliffs?\b/,"","penhasco|falésia".split("|")],
["summit","cume","reach the summit",/\bsummits?\b/,"","topo|pico".split("|")],
["compass","bússola","use a compass",/\bcompass(es)?\b/,"Não é “compasso”: é a que aponta para o norte."],
["supplies","mantimentos","buy supplies",/\bsupplies\b/,"Aqui, sempre no plural.","provisões|suprimentos".split("|")],
["exhausted","exausto","completely exhausted",/\bexhausted\b/,"O *h* não soa: “igzósted”.","esgotado|muito cansado".split("|")],
["hesitate","hesitar","hesitate to ask",/\bhesitat(e|es|ed|ing)\b/,"Pede *to*: *do not hesitate **to** call*."],
["swamp","pântano","a dangerous swamp",/\bswamps?\b/,"","brejo".split("|")],
["approach","aproximar-se","approach the house",/\bapproach(es|ed|ing)?\b/,"Vai direto, sem *to*: *approach the house*.","chegar perto de|se aproximar de|se aproximar".split("|")],
["attempt","tentativa","the first attempt",/\battempts?\b/],
["trek","caminhada longa","a three-day trek",/\btreks?\b/,"É longa, a pé e difícil.","caminhada|jornada a pé".split("|")],
["grab","agarrar","grab the rope",/\bgrab(s|bed|bing)?\b/,"","pegar com força|segurar".split("|")],
["stumble","tropeçar","stumble over a rock",/\bstumbl(e|es|ed|ing)\b/],
["scream","gritar, grito","scream for help",/\bscream(s|ed|ing)?\b/,"É grito de susto ou de dor.","berrar|berro".split("|")],
["echo","eco","hear an echo",/\bechoe?s?\b/],
["campfire","fogueira","sit around the campfire",/\bcampfires?\b/],
["horizon","horizonte","on the horizon",/\bhorizons?\b/,"A força é no meio: “roráizon”."],
["dawn","amanhecer","leave at dawn",/\bdawn\b/,"Ao amanhecer é ***at** dawn*.","aurora|madrugada|alvorada".split("|")],
["sunset","pôr do sol","watch the sunset",/\bsunsets?\b/],
["wander","vagar, andar sem rumo","wander around the city",/\bwander(s|ed|ing)?\b/,"Não confunda com *wonder*, que é se perguntar.","andar sem rumo|perambular".split("|")],
["shiver","tremer de frio","shiver with cold",/\bshiver(s|ed|ing)?\b/,"","tremer|tiritar".split("|")],
["starve","passar fome","starve to death",/\bstarv(e|es|ed|ing)\b/,"*I am starving* é o nosso “estou morrendo de fome”.","morrer de fome".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","*Having eaten all the food, they went home.* O que aconteceu primeiro?",["Eles foram para casa.","Eles comeram tudo.","As duas coisas juntas."],1,"*Having* + a terceira forma mostra o que veio antes. O resto conta o que veio depois. Errar neste passo não conta."]}],
[{r:[["***Having finished**, he left.*","Tendo terminado, ele saiu. Primeiro uma coisa, depois a outra."],["***Not knowing** the way, I asked.*","Sem saber o caminho, eu perguntei. É o motivo."],["***Given that** it is late, let’s go.*","Dado que é tarde, vamos. É um fato que os dois conhecem."]]},
 {q:["d1","*Not wanting to wake the baby, she whispered.* Por que ela sussurrou?",["Porque o bebê acordou","Para não acordar o bebê"],1,"A primeira parte dá o motivo da segunda."]},
 {q:["d2","*Given the price, I will not buy it.* O preço é…",["alto demais","uma surpresa boa"],0,"*Given the price* é “dado o preço”, “por esse preço”."]}],
[{t:"A frase começa com o verbo, sem dizer quem. **Quem faz aparece logo depois da vírgula**."},
 {r:[["já fez","**Having lost** the map, we stopped."],["não fez","**Not having eaten**, he was weak."],["sabendo","**Knowing** the answer, she smiled."],["sem saber","**Not knowing** what to say, I waited."],["dado que","**Given that** it is late, we should go."],["dado, dada","**Given** the weather, we should go."]]},
 {h:"O not vem antes"},{t:"*Not knowing*, *not wanting*, *not having*. O *not* abre a frase."},
 {t:"Na conversa, é mais comum dizer *because* e *after*. Estas formas aparecem mais em texto e em história."}],
[{r:[["***Having finished**, he left.*","Não *Have finished* nem *Having finish*.","*Having* + a terceira forma."],["***Not knowing** what to do, I left.*","Não *Without know* nem *No knowing*.","“Sem saber” é *not knowing*."],["*Walking home, **I** saw a wolf.*","Não *Walking home, a wolf saw me*, se quem andava era eu.","A pessoa depois da vírgula é quem faz as duas coisas."],["***Given that** we have no money…*","Não *Dated that* nem *Giving that*.","“Dado que” é *given that*."]]}],
[],
[{r:[["Tendo terminado…","***Having finished**, …*"],["Sem saber…","***Not knowing**, …*"],["Dado que…","***Given that** …*"],["Dado o tempo…","***Given the weather**, …*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"havingdone",q:"“Tendo lido a carta, ela chorou.” Complete:",f:"___ the letter, she cried.",o:["Have read","Having read","Having reading"],a:1,why:"*Having* + a terceira forma: *having read*."},
{p:"havingdone",q:"“Não tendo dormido, ele estava exausto.” Complete:",f:"___, he was exhausted.",o:["Not having slept","Having not sleep","No having slept"],a:0,why:"O *not* vem antes de *having*, e *sleep* vira *slept*."},
{p:"notknowing",q:"“Sem saber o que dizer, eu sorri.” Complete:",f:"___ what to say, I smiled.",o:["Without know","Not know","Not knowing"],a:2,why:"“Sem saber” é *not knowing*."},
{p:"notknowing",q:"Quem estava andando para casa? Qual frase está certa?",f:"",o:["Walking home, a dog followed by me.","Walking home, I saw a dog.","Walking home, the rain started me."],a:1,why:"Depois da vírgula vem quem andava: *I*."},
{p:"giventhat",q:"“Dado que é domingo, a loja está fechada.” Complete:",f:"___ it is Sunday, the store is closed.",o:["Given that","Giving that","Give that"],a:0,why:"“Dado que” é *given that*."},
{p:"w:wander",q:"“Nós andamos sem rumo pela cidade.” Complete:",f:"We ___ around the city.",o:["wondered","wandered","wounded"],a:1,why:"*Wander* é andar sem rumo. *Wonder* é se perguntar."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
havingdone|Tendo lido o livro, eu não quis ver o filme.|comece com Having|Having read the book, I did not want to {see|watch} the {movie|film}.
havingdone|Tendo fechado a porta, ela percebeu o erro.|comece com Having; perceber = realize|Having {closed|shut} the door, she {realized|noticed} {the|her} mistake.
havingdone|Não tendo dormido, eu estava de mau humor.|comece com Not|Not having slept, I was in a bad mood.
havingdone|Tendo morado lá, ele conhece todo mundo.|comece com Having|Having lived there, he knows {everybody|everyone}.
notknowing|Sem saber o que fazer, ela ligou para o pai.|comece com Not|Not knowing what to do, she called her {father|dad}.
notknowing|Não querendo acordar ninguém, eu entrei devagar.|comece com Not; devagar = slowly|Not wanting to wake {anybody|anyone}{| up}, I {went|came|walked} in slowly.
notknowing|Sabendo a verdade, nós ficamos calados.|comece com Knowing; ficar calado = say nothing|Knowing the truth, we said nothing.
notknowing|Voltando para casa, eu vi um acidente.|comece com Going|Going home, I saw an accident.
giventhat|Dado que é feriado, os bancos estão fechados.|dado que = given that; feriado = holiday|Given {|that }it is a holiday, the banks are closed.
giventhat|Dado que ela tem só dez anos, isso é incrível.|dado que = given that; incrível = amazing|Given {|that }she is {only|just} {ten}{| years old}, {that|this|it} is {amazing|incredible}.
giventhat|Dado o preço, a comida deveria ser melhor.|dado = given|Given the price, the food should be better.
giventhat|Dada a idade dele, ele corre muito bem.|dada = given|Given his age, he runs very well.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|havingdone|Tendo perdido o ônibus, ele andou.|Having lost the bus, he walked.|He has lost the bus. He walked.|Having left the bus, he walked.|*Having* encolhe e quase vira “révin”.
L|Sem saber o que dizer, eu sorri.|comece com Not|Not knowing what to say, I smiled.#O *k* de *knowing* não soa: “nôuin”.
T|w:dawn|Bom dia a todos. Três regras antes de sairmos. A primeira: nós voltamos às quatro, mesmo que falte só um minuto para o cume. A montanha vai continuar aqui no ano que vem, e eu quero que vocês também continuem. A segunda: se você está cansado, diga. Ninguém ganha medalha por ficar calado. A terceira: quem trouxe uma caixa de som deixa no carro.|Good morning, everyone. Three rules before we leave. Number one: we turn back at four, even if we are one minute from the summit. The mountain will still be here next year, and I want you to be here too. Number two: if you are tired, say so. Nobody gets a medal for being quiet. Number three: if you brought a speaker, leave it in the car.|What matters most to this guide?|Everybody gets home safely.|Everybody reaches the summit.|Everybody walks fast.|A montanha espera até o ano que vem: *I want you to be here too*.
L|Dado o tempo, nós vamos ficar em casa.|dado = given; tempo, aqui = weather|Given the weather, we will stay home.#*Given the* sai junto: “guívn-dâ”.
T|w:wander|Quando eu chego a uma cidade nova, guardo o telefone na mochila e ando sem rumo por duas horas. Não é por coragem. É que, com um mapa, eu só vejo o mapa. Sem ele, eu já entrei num casamento, achei o melhor pão da minha vida e aprendi a pedir desculpas em cinco línguas. Quando os meus pés doem, eu pego um táxi.|When I arrive in a new city, I put my phone in my backpack and wander for two hours. It is not because I am brave. With a map, I only see the map. Without one, I have walked into a wedding, found the best bread of my life and learned to say sorry in five languages. When my feet hurt, I take a taxi.|Why does this person walk without a map?|To notice more of the place.|To save some money.|To prove that it is not dangerous.|*With a map, I only see the map.* Sem ele, a pessoa repara na cidade.
L|Tendo terminado, ele foi embora.|comece com Having; ir embora = leave|Having finished{| it}, he left.#As duas partes têm uma pausa curta no meio.
H|notknowing|Sem querer entrar, ela esperou lá fora.|Not wanting to go in, she waited outside.|No one wanted to go in. She waited outside.|Not wanting to go, she waited inside.|*Not wanting* perde o *t*: “nát uónin”.
T|w:summit|O meu pai e eu tentamos subir aquela montanha quando eu tinha doze anos. Nós não chegamos ao cume. Começou a chover, eu torci o pé, e ele me carregou por três horas, contando a mesma piada ruim. No ano passado, eu voltei sozinho e cheguei ao topo num dia perfeito. A vista era linda. Mas é da outra vez que eu conto para os meus filhos.|My father and I tried to climb that mountain when I was twelve. We did not reach the summit. It started to rain, I hurt my foot, and he carried me for three hours, telling the same bad joke. Last year, I went back alone and got to the top on a perfect day. The view was beautiful. But the other time is the one that I tell my children about.|Which climb means more to the speaker?|The one with his father.|The one with the perfect view.|The one that he did alone.|Ele chegou ao topo no ano passado, mas a história que conta aos filhos é *the other time*.
L|Dado que é tarde, vamos pegar um táxi.|dado que = given that; vamos, convite = let us|Given that it is late, let us take a taxi.#*Given that* perde força: “guívn dâ”.
T|w:supplies|Aqui é do abrigo, no quilômetro quarenta. A tempestade deve durar até quinta-feira. Nós temos comida, água e lenha para uma semana, então ninguém vai passar fome. O que nós não temos é pilha, e o rádio está fraco. Se vocês não tiverem notícia nossa amanhã, não mandem ninguém. Só quer dizer que o rádio morreu, e não nós.|This is the cabin at kilometer forty. The storm will probably last until Thursday. We have food, water and wood for a week, so nobody is going to starve. What we do not have is batteries, and the radio is weak. If you do not hear from us tomorrow, do not send anyone. It only means that the radio is dead, and not us.|What should people do if there is no message tomorrow?|Stay calm and wait.|Send more food.|Look for another radio.|O silêncio só quer dizer que o rádio parou: *do not send anyone*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"What Is It Like Up There?",art:"s38",news:[["village","vila, aldeia"],["valley","vale"],["scarf","cachecol"],["handwriting","letra, caligrafia"],["metal","metal"],["bear","aguentar, suportar"],["view","vista"],["quietly","baixinho"]],
G:`ivo=nome do avô|tomas=nome do irmão dele|grandfather=avô|grandpa=vovô|summit=cume|1961=ano de 1961|october=outubro|9=dia nove|reached=reach:chegar a|photo=foto|subject=assunto|eighty-eight=oitenta e oito|expected=expect:esperar|below=abaixo de|rock=pedra|stones=stone:pedra|piece=pedaço|t=letra T|shaking=shake:tremer|sixty=sessenta|whole=inteiro|wondered=wonder:perguntar-se|strong=forte`,
text:[
[["Every child in our village knew the story of my grandfather.","Toda criança da nossa vila conhecia a história do meu avô."],["In 1961, he and his brother Tomas left at dawn to climb a mountain that nobody had ever climbed.","Em 1961, ele e o irmão, Tomas, saíram ao amanhecer para subir uma montanha que ninguém nunca tinha subido."],["Five days later, my grandfather came back alone, exhausted and starving.","Cinco dias depois, o meu avô voltou sozinho, exausto e morto de fome."]],
[["“We reached the summit together,” he told everybody. “On the way down, Tomas fell.”","“Nós chegamos ao cume juntos”, ele contou a todos. “Na descida, o Tomas caiu.”"],["There is a photo of my grandfather in the school, and there is a street with his name.","Há uma foto do meu avô na escola e uma rua com o nome dele."],["But he never talked about the view.","Mas ele nunca falava da vista."],["When people asked, he looked at the horizon and changed the subject.","Quando perguntavam, ele olhava para o horizonte e mudava de assunto."]],
[["When I turned thirty, I decided to make the same journey.","Quando fiz trinta anos, resolvi fazer a mesma viagem."],["Grandpa did not want me to go. Given that he was eighty-eight, I thought that he was just worried.","O vovô não queria que eu fosse. Dado que ele tinha oitenta e oito anos, achei que era só preocupação."],["On the last night, he put an old compass in my hand.","Na última noite, ele pôs uma bússola antiga na minha mão."],["“It was my brother’s,” he said. “He gave it to me up there.”","“Era do meu irmão”, ele disse. “Ele me deu lá em cima.”"]],
[["The trek was harder than I had expected.","A caminhada foi mais difícil do que eu esperava."],["I crossed a swamp, slept in the rain, and shivered until dawn.","Atravessei um pântano, dormi na chuva e tremi até o amanhecer."],["On the third day, not knowing which way to go, I opened the compass and walked north.","No terceiro dia, sem saber para que lado ir, abri a bússola e andei para o norte."],["The wind was so strong that I could hear nothing else, and I was the only person on that mountain.","O vento era tão forte que eu não ouvia mais nada, e eu era a única pessoa naquela montanha."],["An hour below the summit, there was a cave.","Uma hora abaixo do cume, havia uma caverna."]],
[["It was small and dry, and somebody had made a campfire there a long time ago.","Era pequena e seca, e alguém tinha feito uma fogueira ali muito tempo antes."],["Behind a rock, I saw a metal box.","Atrás de uma pedra, vi uma caixa de metal."],["Inside, there was one page, in handwriting that I did not know.","Dentro, havia uma página, numa letra que eu não conhecia."]],
[["“October 9, 1961. Ivo cannot feel his hands.","“9 de outubro de 1961. O Ivo não sente as mãos."],["Having shared our last piece of bread, we had to choose.","Tendo dividido o nosso último pedaço de pão, nós tivemos que escolher."],["I gave him my compass and told him to go down while there was light. I am going up.","Eu dei a minha bússola a ele e mandei que descesse enquanto havia luz. Eu vou subir."],["If I come back, I will tell him what it is like. If I do not, please tell him that it was my idea.”","Se eu voltar, conto a ele como é. Se eu não voltar, por favor, digam a ele que a ideia foi minha.”"]],
[["I read it three times.","Eu li três vezes."],["Then I climbed for one more hour, and there, under some stones, was a blue scarf with the letter T.","Depois subi por mais uma hora, e lá, embaixo de umas pedras, estava um cachecol azul com a letra T."],["Tomas had been there. He had been there alone.","O Tomas tinha estado ali. Tinha estado ali sozinho."]],
[["I sat next to the scarf until sunset.","Fiquei ao lado do cachecol até o pôr do sol."],["I thought about a young man walking home with two stories in his head: the true one, and the one that his mother could bear.","Pensei num rapaz voltando para casa com duas histórias na cabeça: a verdadeira, e a que a mãe dele conseguiria aguentar."],["All the way home, I wondered what I was going to say to him.","A volta inteira, eu me perguntei o que ia dizer a ele."]],
[["Grandpa was waiting for me at the door.","O vovô estava me esperando na porta."],["He did not ask if I was tired. He did not ask if I was hungry.","Não perguntou se eu estava cansada. Não perguntou se eu estava com fome."],["“Did you get there?” he said.","“Você chegou lá?”, ele disse."],["“Yes.”","“Cheguei.”"],["He hesitated, and his hands were shaking.","Ele hesitou, e as mãos dele tremiam."],["“And what is it like?” he asked quietly.","“E como é?”, ele perguntou baixinho."]],
[["For more than sixty years, everybody had believed that he knew.","Por mais de sessenta anos, todo mundo tinha acreditado que ele sabia."],["I made some coffee, sat down next to him and put the page on the table.","Eu fiz um café, sentei ao lado dele e pus a página na mesa."],["Then I told him everything: the wind, the light, the whole valley under the clouds.","Depois contei tudo a ele: o vento, a luz, o vale inteiro embaixo das nuvens."],["He held the compass and listened until it got dark.","Ele segurou a bússola e escutou até escurecer."],["“He always said that it would be beautiful,” he said at last.","“Ele sempre disse que seria lindo”, ele disse, por fim."]]],
ask:[
{q:"What did the page in the cave show?",o:["Only one of the brothers reached the summit.","The two brothers had a fight.","The compass was broken."],p:"havingdone",why:"Tomas mandou Ivo descer e subiu sozinho. O cachecol dele estava lá em cima."},
{q:"Why did the grandfather never talk about the view?",o:["He had never seen it.","He did not think that it was beautiful.","He had promised to keep it secret."],p:"w:summit",why:"Ele desceu antes do cume. Por isso pergunta, no fim: *And what is it like?*"},
{q:"What does the page say about Tomas?",o:["He did not want his brother to feel guilty.","He was angry that he had to go alone.","He wanted to be famous."],p:"notknowing",why:"*Please tell him that it was my idea*: Tomas tirou o peso das costas do irmão."}],
write:{q:"What was inside the metal box?",start:"There",pt:"Havia uma página.",nota:"",en:"There was {a|one|an old} {page|letter|note|piece of paper}{| inside| inside it| in it| in the box| inside the box| inside the metal box| in the metal box}."},
free:{pt:"Escreva sobre uma vez em que você se perdeu ou ficou exausto.",min:3,max:6,points:[["*Having* ou *Not* + verbo com *-ing*, no começo"," (?:having \\w+|not \\w+ing) ","Not knowing the way, I asked a woman on the street."],["*given*"," given ","Given that it was late, I took a taxi."],["uma palavra da unidade: *exhausted*, *journey*, *wander*, *starving*…"," (?:exhausted|journeys?|wander(?:ed|ing)?|starving|hesitated?|supplies|dawn|sunset|trek|stumbled|shivering|shivered) ","I was exhausted when I got home."]],model:"Last year, I got lost in Lima. Not knowing the city, I wandered around for two hours. Given that my phone was dead, I had to ask for help. I was exhausted when I got home, but it was worth it."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={
verbs:"hesitate approach attempt trek grab/grabbed/grabbed/grabbing stumble scream echo wander shiver starve disappear cross",
find:{havingdone:/ having (?!a |an |any |the |to )\w+/,notknowing:/^ (?:not )?(?!having |nothing |during |everything |something |evening |morning |anything |nagging |king )\w+ing |^ not having (?:a|an|any|the) /,giventhat:/^ given /},
rules:[
[/^ (?:after|when|once|as soon as|because|since|as|if) /,"havingdone","A frase existe assim. Aqui o treino é começar com *Having* + a terceira forma.",/^ (?:not )?having (?!a )/],
[/^ (?:without|because|since|as|while|when|if|by|for) /,"notknowing","Aqui o treino é começar direto com o verbo em *-ing*. “Sem saber” é *not knowing*.",/^ (?:not )?\w+ing /],
[/^ (?:have|has|had|to have) /,"havingdone","No começo da frase, é *having*: *Having **finished**, he left*.",/^ having /],
[/^ having (?:not|no|never) /,"havingdone","O *not* vem antes: *Not having **eaten***.",/^ not having /],
[/^ (?:no|do not|does not|did not|not to|never|don) (?:\w+ )?/,"notknowing","No começo, a negativa é *not* + o verbo com *-ing*: *Not knowing*, *Not having*.",/^ not \w+ing /],
[/^ (?:knowing|wanting|seeing|having|hearing) (?:not|no) /,"notknowing","O *not* vem antes: *Not knowing*.",/^ not \w+ing /],
[/^ (?:not )?having (?:\w+ing|reach|lose|walk|cross|hesitate|finish|eat|ate|see|saw|read(?:ed)|close|live|sleep|arrive|got lose) /,"havingdone","Depois de *having* vem a terceira forma: *having **finished***, *having **lost***.",/ having /],
[/^ (?:finished|reached|lost|walked|crossed|hesitated|closed|lived|eaten|arrived|finishing|reaching|losing|walking|crossing|hesitating|closing|living|reading) /,"havingdone","Veio antes, então comece com *having* + a terceira forma: *Having **finished***.",/^ (?:not )?having /],
[/^ not (?:eaten|slept|eating|sleeping|eat|sleep|have|had) /,"havingdone","Faltou *having*: *Not **having** eaten*.",/^ not having /],
[/^ (?:not )?(?:to )?(?:know|knew|known|want|wanted|see|saw|seen|hear|heard|shiver|shivered|wander|wandered|grab|grabbed|go|went|have|had) /,"notknowing","O verbo que abre a frase vai com *-ing*: *Knowing*, *Not wanting*.",/^ (?:not )?\w+ing /],
[/^ (?:giving|give|gave|gived|gives|dated|dado|said|to give) /,"giventhat","“Dado que” é ***given** that*. “Dado o preço” é ***given** the price*.",/^ given /],
[/^ (?:because|since|as|considering|seeing|once|how|for) /,"giventhat","A frase existe assim. Aqui o treino é *given that*, “dado que”.",/^ given /],
[/^ given (?:of|to|by|what|which|this) /,"giventhat","É *given **that*** + a frase, ou *given* + a coisa: *given the price*.",/^ given /],
[/ approach(?:ed|es|ing)? (?:to|of|from|at|in) /,"w:approach","*Approach* vai direto na coisa: *approach the house*."],
[/ hesitate(?:d|s)? (?:in|on|of|for|at) /,"w:hesitate","*Hesitate* pede *to* + o verbo: *hesitate **to** call*."],
[/ (?:in|on) (?:the )?(?:dawn|sunset) /,"w:dawn","Nessa hora do dia, é *at*: ***at** dawn*, ***at** sunset*.",/ at /],
[/ (?:make|makes|made|did) (?:a |the )?(?:journey|trek) /,"w:journey","Aqui a frase não usa *make*."],
[/ dying (?:of|from|with|for) (?:hunger|hungry) /,"w:starve","“Morrendo de fome” é uma palavra só: *starving*.",/ starving /],
[/ explorators? /,"w:explorer","O explorador é *explorer*."],
[/ (?:the )?sun ?(?:down|fall) /,"w:sunset","O pôr do sol é *sunset*."]
],
friend:`journey|travel|*Travel* é o verbo viajar. A viagem, o trajeto, é *journey*.
journey|voyage|*Voyage* é viagem de navio ou pelo espaço. Aqui é *journey*.
desert|dessert|*Dessert*, com dois *s*, é sobremesa. O deserto é *desert*.
wandered|wondered|*Wonder* é se perguntar. Andar sem rumo é *wander*.
wandering|wondering|*Wonder* é se perguntar. Andar sem rumo é *wander*.
stumbled|fell|*Fall* é cair. Tropeçar é *stumble*.
trek|walk|*Walk* é uma caminhada qualquer. A longa e difícil é *trek*.
trek|track|*Track* é a pista ou o rastro. A caminhada longa é *trek*.
supplies|foods|Mantimentos é *supplies*.
grab|take|*Take* é pegar. Agarrar, com força, é *grab*.
grabbed|took|*Take* é pegar. Agarrar, com força, é *grab*.
cliff|abyss|*Abyss* é o abismo sem fundo. O precipício de pedra é *cliff*.
summit|top|*Top* é o topo de qualquer coisa. O cume da montanha é *summit*.`,
same:`complete exhausted => exhausted
completely exhausted => exhausted
at sunrise => at dawn
dying for a drink => very thirsty`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"38",title:"Tendo terminado, sem saber, dado que",sub:"Having finished, Not knowing…",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
