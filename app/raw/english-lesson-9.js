/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 9: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Se nevar amanhã, a escola vai fechar.||If it snows tomorrow, {the|} school {will|is going to} {close|be closed}.
A|Se você não levar um guarda-chuva, vai se molhar.|molhar-se = get wet|If you do not {take|bring} an umbrella, you {will|are going to} get wet.
A|Se o vento parar, nós vamos ao lago.||If the wind {stops|dies down}, we {will go|are going|are going to go} to the lake.
A|Se a temperatura cair, o lago vai congelar.||If the temperature {falls|drops|goes down}, the lake {will|is going to} freeze.
A|Eu vou usar luvas se estiver frio.||I {will|am going to} wear {|my} gloves if it is cold.
A|Se houver neblina, o avião não vai pousar.|pousar = land|If {there is fog|it is foggy}, the {plane|airplane} {will not {land|be able to land}|is not going to land}.
A|O que você vai fazer se nevar neste fim de semana?||What {will you do|are you going to do} if it snows {this|on the|over the|at the} weekend?
A|Se o sol brilhar, o gelo vai derreter.||If the sun {shines|is shining|comes out}, the ice {will|is going to} melt.
A|Quando o verão chegar, nós vamos para a ilha.||When {|the} summer {comes|arrives|gets here|starts}, we {will go|are going|are going to go} to the island.
A|Se você plantar esta semente, uma árvore vai crescer.|crescer = grow; plantar = plant|If you plant this seed, a tree {will|is going to} grow.
A|Nós vamos ver um arco-íris se o sol sair?|sair (o sol) = come out|{Will we|Are we going to} see a rainbow if the sun comes out?
A|Se a previsão estiver certa, vai nevar nas montanhas.|certa = right|If the forecast is {right|correct}, it {will|is going to} snow in the mountains.
A|Os pássaros vão embora quando o inverno chegar.|ir embora = leave|The birds {will|are going to} {leave|go away|fly away} when {|the} winter {comes|arrives|gets here|starts}.
A|Se ela não usar luvas, as mãos dela vão congelar.|mão = hand|If she does not wear {|her} gloves, her hands {will|are going to} freeze.
A|Se as ondas forem altas demais, nós não vamos nadar.|alta = high|If the waves are too {high|big|tall}, we {will not {swim|go swimming}|are not going {to swim|swimming}}.
A|Se nós nos perdermos na floresta, eu vou usar o mapa.|perder-se = get lost|If we get lost in the forest, I {will|am going to} use {the|my} map.
A|Este chapéu vai te proteger se fizer sol.|fazer sol = be sunny; chapéu = hat|This hat {will|is going to} protect you if it is sunny.
A|Se as nuvens forem embora, a noite vai ser fria.|ir embora = go away|If the clouds {go away|leave|disappear}, {the night {will|is going to} be cold|it {will|is going to} be a cold night}.
A|Se houver raios, saia da água.|sair da água = get out of the water|If there is lightning, get out of the water.
A|Se não chover logo, as folhas vão cair.|logo = soon|If it does not rain soon, the leaves {will|are going to} fall {|off}.
B|Qual é a previsão para amanhã?||{What is the {|weather} forecast|What does the {|weather} forecast say} for tomorrow?
B|Qual é a temperatura agora?||What is the temperature {now|right now}?
B|Não há nuvens no céu hoje.|céu = sky|There are {no|not any} clouds in the sky today.
B|O vento está forte demais.|forte = strong|The wind is too strong.
B|Eu não consigo ver a estrada na neblina.||I {can not|am not able to} see the road {in|because of|through} the fog.
B|O gelo na estrada é perigoso.|perigoso = dangerous|{The ice|Ice} on the road is dangerous.
B|Os raios assustaram o cachorro.|assustar = scare|The lightning {scared|frightened} the dog.
B|As crianças viram um arco-íris depois da tempestade.||The {children|kids} saw a rainbow after the storm.
B|De quem é este guarda-chuva?||{Whose umbrella is this|Whose is this umbrella}?
B|Eu perdi uma luva no ônibus.||I {lost|have lost} {a glove|one glove|one of my gloves} on the bus.
B|O inverno aqui é mais longo que o verão.||{{The winter|Winter} here is longer than {the|} summer|{The winter|Winter} is longer than {the|} summer here}.
B|Há uma casa pequena na floresta.||There is a {small|little} house in the {forest|woods}.
B|Nós subimos a montanha em três horas.|passado; subir = climb|We climbed {|up} the mountain in three hours.
B|Eles moram em uma ilha.||They live on an island.
B|As ondas não são grandes hoje.||The waves are not {big|large|high} today.
B|As folhas ficam amarelas no outono.|ficar = turn; outono = fall; amarelo = yellow|{The leaves|Leaves} {turn|become|get|are|go} yellow in {the|} {fall|autumn}.
B|Os pássaros comeram as sementes.||The birds {ate|have eaten} the seeds.
B|A manteiga derreteu no sol.|manteiga = butter|The butter {melted|has melted} in the sun.
B|Esta jaqueta te protege do vento.||This jacket protects you {from|against} the wind.
B|Por que a lua está brilhando tanto?|brilhar tanto = shine so brightly; lua = moon|Why is the moon {shining so {brightly|much|bright}|so bright}?
C|Leve um guarda-chuva. As nuvens estão escuras.|escuro = dark|{Take|Bring} an umbrella. The clouds are dark.
C|O gelo no lago não é seguro.|seguro = safe|The ice on the lake is not safe.
C|A água congela nesta temperatura?||Does {|the} water freeze at this temperature?
C|Nós nos perdemos na floresta por causa da neblina.|perder-se = get lost|We got lost in the {forest|woods} because of the fog.
C|O sol brilha até as nove no verão.|até as nove = until nine|The sun shines until nine {|o'clock} in {the|} summer.
C|O seu sorvete está derretendo!|sorvete = ice cream|Your ice cream is melting!
C|Há muitos pássaros nesta ilha?||Are there {many|a lot of|lots of} birds on this island?
C|Não plante estas sementes no inverno.||Do not plant these seeds in {the|} winter.
C|Eu nunca vi um arco-íris tão grande.|em toda a vida; tão = such, so|I have never seen {such a big rainbow|a rainbow {so|this|that} big|such a large rainbow}.
C|A previsão estava errada de novo.|errada = wrong|The {|weather} forecast was wrong again.
C|Qual é a montanha mais alta do Brasil?|alta = high, tall|{What|Which} is the {highest|tallest} mountain in Brazil?
C|Uma onda levou os meus sapatos.|levar = take|A wave took my shoes {|away}.
C|Nós precisamos proteger as florestas.||We {need|have} to protect {the|our|} forests.
C|Um raio atingiu a árvore.|atingir = hit|{Lightning|A {lightning bolt|bolt of lightning}} {hit|struck} the tree.
C|Uma folha caiu na minha sopa.||A leaf fell {in|into} my soup.
C|Eu te ligo se a previsão mudar.|mudar = change|I will call you if the forecast changes.
C|Eu não vou sair se o vento não parar.|sair = go out|I {will not go|am not going to go|am not going} {out|outside} if the wind does not stop.
C|Quando a neve derreter, o rio vai subir.|subir (a água) = rise|When the snow melts, the river {will|is going to} {rise|go up}.
C|Vocês vão para a ilha se houver ondas grandes?||{Will you go|Are you going|Are you going to go} to the island if there are {big|large|high} waves?
C|Se nós corrermos, vamos chegar antes da tempestade.|correr = run|If we {run|hurry}, we {will|are going to} {arrive|get there|get home} before the storm.
D|Eu deveria ter trazido um guarda-chuva.|arrependimento; trazer = bring|I should have {brought|taken} an umbrella.
D|Nós estávamos subindo a montanha quando a neblina chegou.|subir = climb|We were climbing {|up} the mountain when the fog {arrived|came|came in|rolled in}.
D|Não neva aqui há dez anos.|nevar = snow|It has not snowed here {for|in} ten years.
D|Este é o inverno mais frio que eu já vi.|ver = see|This is the coldest winter {that|} I have ever {seen|had}.
D|As luvas que você me deu são muito quentes.|dar = give; quente = warm|The gloves {that|which|} you gave me are very warm.
D|A gente nadava neste lago todo verão.|antes, não mais|We used to swim in this lake every summer.
D|Você já viu um pássaro azul?|alguma vez|Have you ever seen a blue bird?
D|O homem que mora na ilha não tem telefone.||The man {who|that} lives on the island {does not have a|has no} phone.
D|As ondas estão maiores do que ontem?||Are the waves {bigger|larger|higher} than {|they were} yesterday?
D|Ela plantou as sementes há duas semanas.|quando foi; plantar = plant|She planted the seeds two weeks ago.
D|Os turistas foram para a floresta e ainda não voltaram.|turista = tourist; voltar = come back|The tourists {went|have gone} {to|into} the {forest|woods} and {|they} have not {come back|returned|gotten back} yet.
D|Pegue o cobertor. A temperatura vai cair.|dá para ver que vai; pegar = get, take|{Get|Take|Bring|Grab} the blanket. The temperature is going to {fall|drop|go down}.
D|O voo atrasou por causa dos raios.|atrasar = be delayed|The flight was {delayed|late} because of {the|} lightning.
D|Se você convidar os vizinhos, eu faço um bolo.||If you invite the neighbors, I will {make|bake} a cake.
D|Se o garçom não vier logo, nós vamos embora.|ir embora = leave|If the {waiter|server} does not come soon, we {will leave|are leaving|are going to leave}.
D|O seu chefe vai ficar bravo se você perder o prazo?|ficar bravo = be angry|{Will your boss|Is your boss going to} {be|get} {angry|mad} if you miss the deadline?
D|Quem deixou o sorvete derreter?|deixar = let|Who let the ice cream melt?
D|Se a jaqueta não servir, eu vou devolver.||If the jacket does not fit {|me}, I {will|am going to} {return it|take it back}.
D|O vento quebrou a janela da cozinha.||The wind broke the kitchen window.
D|A previsão é pior do que a de ontem.||The forecast is worse than {yesterday's|yesterday|the one from yesterday}.
E|Se você estiver com fome, há comida na geladeira.||If you are hungry, there is {|some} food in the fridge.
E|Você vai ficar bravo se eu te contar?|ficar bravo = be angry|{Will you|Are you going to} {be|get} {angry|mad} if I tell you?
E|Se nós sairmos agora, não vamos perder o trem.|sair = leave|If we leave now, we {will not|are not going to} miss the train.
E|Quando eu crescer, vou morar perto do mar.|mar = sea, ocean|When I grow up, I {will|am going to} live {near|by|close to} the {sea|ocean}.
E|Se ela ligar, diga que eu estou em uma reunião.|dizer a alguém = tell|If she calls, {tell her|say} {that|} I am in a meeting.
E|O gelo é mais fino no meio do lago.|fino = thin; meio = middle|The ice is thinner in the middle of the lake.
E|O protetor solar protege a sua pele.|pele = skin|Sunscreen protects your skin.
E|A água congelou durante a noite.|durante a noite = overnight; congelou = froze|The water froze {overnight|during the night|at night|last night}.
E|O sol não brilha aqui desde segunda-feira.||The sun has not {shone|shined|been shining} here since Monday.
E|Depressa, venha ver o arco-íris!||Hurry {up|}, come {and|} see the rainbow!
E|O cachorro está correndo atrás das folhas.|correr atrás de = run after, chase|The dog is {running after|chasing} the leaves.
E|Aquela nuvem parece um barco.|parecer = look like; barco = boat|That cloud looks like a boat.
E|Se você não dormir, vai ficar cansado amanhã.||If you do not sleep, you {will|are going to} be tired tomorrow.
E|Eu vou pagar se você esquecer a carteira.|carteira = wallet|I {will|am going to} pay if you forget your wallet.
E|O que vai acontecer se o banco fechar?|banco = bank|What {will|is going to} happen if the bank closes?
E|Se você apertar este botão, a porta vai abrir.|apertar = press; botão = button|If you {press|push} this button, the door {will|is going to} open.
E|Eles não vão assinar se o aluguel for alto demais.|alto, de preço = high|They {will not|are not going to} sign if the rent is too {high|expensive}.
E|Quanto tempo você vai ficar se conseguir o emprego?|conseguir = get|How long {will you|are you going to} stay if you get the job?
E|Se a febre não passar, ligue para o médico.|passar = go away|If the fever does not {go away|go down|stop}, call {the|a} doctor.
E|Nós vamos nos mudar quando a casa estiver pronta.||We {will|are going to} move when the house is ready.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["forecast","previsão do tempo","the weather forecast",/\bforecasts?\b/],
["temperature","temperatura","a low temperature",/\btemperatures?\b/,"Na fala, “TEM-prâ-tchur”, com três partes."],
["cloud","nuvem","a dark cloud",/\bclouds?\b/,"Com nuvens é *cloudy*."],
["wind","vento","a strong wind",/\bwinds?\b/,"Com vento é *windy*."],
["fog","neblina","thick fog",/\bfog(gy)?\b/],
["snow","neve, nevar","play in the snow",/\bsnow(s|ed|ing)?\b/,"É nome e é verbo: *it snows*."],
["ice","gelo","ice on the road",/\bice\b/,"Fale “aiss”. *Eyes*, olhos, soa “aiz”."],
["lightning","raio, relâmpago","thunder and lightning",/\blightning\b/,"Não tem plural e não se conta. O barulho é *thunder*."],
["rainbow","arco-íris","see a rainbow",/\brainbows?\b/,"*Rain*, chuva, e *bow*, arco."],
["umbrella","guarda-chuva","open the umbrella",/\bumbrellas?\b/],
["gloves","luvas","wear gloves",/\bgloves?\b/,"Uma só é *a glove*."],
["winter","inverno","in the winter",/\bwinters?\b/],
["summer","verão","last summer",/\bsummers?\b/],
["forest","floresta","in the forest",/\bforests?\b/],
["mountain","montanha","climb a mountain",/\bmountains?\b/],
["lake","lago","swim in the lake",/\blakes?\b/],
["island","ilha","on an island",/\bislands?\b/,"O *s* não tem som: “ailand”."],
["wave","onda","a big wave",/\bwaves?\b/,"O verbo *wave* é acenar."],
["leaf","folha (de planta)","a green leaf",/\b(leaf|leaves)\b(?! (now|at|the)\b)/,"No plural, *leaves*. Folha de papel é *sheet*."],
["seed","semente","plant a seed",/\bseeds?\b/],
["bird","pássaro","a small bird",/\bbirds?\b/],
["freeze","congelar","the lake will freeze",/\b(freez(e|es|ing)|froze|frozen)\b/,"*Freeze, froze, frozen*."],
["melt","derreter","the ice melts",/\bmelt(s|ed|ing)?\b/],
["protect","proteger","protect your eyes",/\bprotect(s|ed|ing)?\b/,"Proteger **de** é *protect from*."],
["shine","brilhar","the sun shines",/\b(shin(e|es|ed|ing)|shone)\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Se chover, nós vamos ficar em casa.” Como você diria?",["If it will rain, we will stay home.","If it rains, we will stay home.","If it rains, we stayed home."],1,"Uma parte só leva *will*, e não é a do *if*. Errar neste passo não conta."]}],
[{r:[["*If it rains, we will stay home.*","Se chover, nós vamos ficar em casa."],["*We will go if the wind stops.*","Nós vamos se o vento parar."],["*When winter comes, the birds will leave.*","Quando o inverno chegar, os pássaros vão embora."]]},
 {q:["d1","Em qual parte da frase está o *will*?",["Na parte do *if*","Na outra parte"],1,"O *will* fica no resultado. Depois de *if*, só o presente."]},
 {q:["d2","O inverno pode não chegar?",["Pode, por isso *if*","Não, por isso *when*"],1,"O que com certeza acontece é *when*. O que pode ou não acontecer é *if*."]}],
[{t:"**Uma condição possível** e o que vai acontecer: *if* + presente, e na outra parte *will* + verbo."},
 {r:[["A condição","*If it snows,*"],["O resultado","*the school will close.*"],["Ao contrário, sem vírgula","*The school will close if it snows.*"]]},
 {h:"If ou when"},{r:[["Pode ser que sim","*If it rains tomorrow…*"],["É certo, só falta a hora","*When summer comes…*"]]}],
[{r:[["*If it rains, I will stay.*","Não *If it will rain*.","O português diz “se chover”, com cara de futuro. O inglês usa o presente."],["*If she calls, tell me.*","Não *If she call*.","É o presente normal, então *he*, *she* e *it* pedem *-s*."],["*When I grow up, I will…*","Não *When I will grow up*.","Com *when* a regra é a mesma."],["*If you don’t sleep, you will be tired.*","Não *If you won’t sleep*.","A negativa da condição é *don’t* ou *doesn’t*."]]}],
[],
[{r:[["Condição","*if* + presente: *If the wind stops*"],["Resultado","*will* + verbo: *we will go to the lake*"],["Também vale ordem","*If you see her, call me.*"],["Certeza","*when*, não *if*: *When summer comes*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"iff",q:"Complete:",f:"If it ___ tomorrow, we will stay home.",o:["will snow","snows","snowed"],a:1,why:"Depois de *if*, o presente: *snows*."},
{p:"cond1",q:"Complete:",f:"If the sun shines, the ice ___.",o:["will melt","melted","melting"],a:0,why:"O resultado vai com *will*."},
{p:"iff",q:"“Se você não vier, eu vou sozinho.” Qual está certa?",f:"",o:["If you won’t come, I’ll go alone.","If you not come, I’ll go alone.","If you don’t come, I’ll go alone."],a:2,why:"A negativa da condição é a do presente: *don’t come*."},
{p:"ifwhen",q:"Todo ano o inverno chega. Complete:",f:"___ winter comes, the birds will leave.",o:["When","If"],a:0,why:"É certo que o inverno vem: *when*."},
{p:"ifwhen",q:"Talvez ela ligue, talvez não. Complete:",f:"___ she calls, tell her I’m busy.",o:["When","If"],a:1,why:"Pode ser que não ligue: *if*."},
{p:"w:protect",q:"“Este chapéu te protege do sol.” Complete:",f:"This hat protects you ___ the sun.",o:["of","from","by"],a:1,why:"Proteger **de** é *protect from*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
cond1|Se eu achar a sua chave, te ligo.|chave = key|If I find your key, I will call you.
cond1|Se você estudar, vai passar na prova.|passar = pass; prova = test, exam|If you study, you {will|are going to} pass the {test|exam}.
cond1|Ela vai ficar triste se você não vier.|triste = sad|She {will|is going to} be sad if you do not come.
cond1|Se nós pegarmos um táxi, chegamos na hora.|pegar = take; na hora = on time|If we {take|get} a {taxi|cab}, we will {arrive|be there|get there|be} on time.
cond1|Se o cachorro fugir, nós vamos procurar.|fugir = run away; procurar = look for|If the dog runs away, we {will|are going to} look for {it|him|her}.
cond1|Eu lavo a louça se você cozinhar.|combinado; lavar a louça = wash the dishes|I will {wash|do} the dishes if you cook.
ifwhen|Eu te ligo quando chegar em casa.|é certo que vai chegar|I will call you when I {get|arrive} home.
ifwhen|Se você vir a Nina, diga oi.|pode ser que não veja; dizer oi = say hi|If you see Nina, say {hi|hello} {|to her}.
ifwhen|Quando o filme acabar, nós vamos comer.|acabar = end|When the {movie|film} {ends|finishes|is over}, we {will|are going to} eat.
ifwhen|Se o trem atrasar, espere na estação.|pode ser que não atrase; atrasar = be late|If the train is {late|delayed}, wait at the station.
ifwhen|Quando ela acordar, vai estar com fome.|é certo que vai acordar; acordar = wake up|When she wakes up, she {will|is going to} be hungry.
ifwhen|Se ninguém atender, tente de novo.|pode ser que atendam; atender = answer|If {nobody|no one} answers, try again.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|iff|Se chover, eu fico aqui.|If it rains, I’ll stay here.|If it rained, I’d stay here.|If it trains, I’ll stay here.|*Rains* termina em “z”. *Rained* termina em “d”.
L|Se nevar, nós vamos ficar em casa.||If it snows, we will stay home.#*If it* sai grudado: “ifit”.
L|A temperatura vai cair hoje à noite.|dá para ver que vai|The temperature is going to {drop|fall} tonight.#*Temperature* tem três partes na fala: “tem-prâ-tchur”.
H|w:leaf|As folhas estão caindo.|The leaves are falling.|The leaf is falling.|He leaves in the fall.|*Leaves* tem um “i” comprido e termina em “z”.
L|O gelo do lago está derretendo.||The ice on the lake is melting.#*Ice on* sai junto: “aisson”.
L|Leve um guarda-chuva se for sair.|sair = go out|Take an umbrella if you go out.#Em *an umbrella*, o *n* gruda: “anâmbréla”.
H|ifwhen|Quando ela vier, nós vamos comer.|When she comes, we’ll eat.|If she comes, we’ll eat.|When she comes, we eat.|Ouça o começo: *when* é certo, *if* é talvez.
L|Os pássaros voltam no verão.|voltar = come back|The birds come back in the summer.#*Come back in* sai em um sopro: “câmbékin”.
H|w:wave|Uma onda molhou o mapa.|A wave got the map wet.|A wave got the mat wet.|The waves got the map wet.|*Map* fecha a boca no fim. *Mat*, que é tapetinho, termina em “t”.
L|O sol não brilha no inverno.|exagero; no inverno = in the winter|The sun does not shine in the winter.#*Doesn’t shine* perde o “t”: “dâzn xain”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"If It Rains",art:"rainbow",news:[["bench","banco de praça"],["string","linha, barbante"],["fly","voar; aqui, empinar"]],
G:{looked:["look","olhar"],sky:["sky","céu"],under:["under","embaixo de"],yet:["yet","ainda"],only:["only","só, somente"],flew:["fly","voar"],ran:["run","correr"],pulled:["pull","puxar"],wet:["wet","molhado"]},
text:[
[["On Sunday, the four of them went to the river with Biscuit.","No domingo, os quatro foram ao rio com o Biscuit."],["“If the forecast is right, it will rain at three,” Nina said.","“Se a previsão estiver certa, vai chover às três”, disse Nina."],["“If it rains, we will eat under a tree,” Rosa said. “We used to do that.”","“Se chover, a gente come embaixo de uma árvore”, disse Rosa. “Era o que a gente fazia.”"]],
[["Rosa took the old kite out of her bag.","Rosa tirou a pipa velha da bolsa."],["Mr.\u00a0Duarte looked at the sky.","O senhor Duarte olhou para o céu."],["“There is no wind,” he said. “It will not fly.”","“Não há vento”, disse ele. “Ela não vai voar.”"],["“If you run, it will,” she said.","“Se você correr, vai”, disse ela."],["“I am an old man!” “And I am an old woman. Run!”","“Eu sou um velho!” “E eu sou uma velha. Corra!”"]],
[["He ran. Biscuit ran behind him.","Ele correu. O Biscuit correu atrás dele."],["The kite went up a little, and then the wind came.","A pipa subiu um pouco, e então o vento veio."],["It flew over the trees and the river, and the two of them caught the string.","Ela voou por cima das árvores e do rio, e os dois pegaram a linha."],["Theo took a photograph.","Theo tirou uma fotografia."]],
[["At three, dark clouds arrived, and everybody got wet.","Às três, chegaram nuvens escuras, e todo mundo se molhou."],["Biscuit ate the bread under the bench.","O Biscuit comeu o pão embaixo do banco."],["Then the sun came out, and there was a rainbow over the water.","Então o sol saiu, e havia um arco-íris sobre a água."],["“When summer comes, will you come back?” he asked.","“Quando o verão chegar, você vai voltar?”, ele perguntou."],["“If you write to me,” Rosa said, “and if you send the letter this time.”","“Se você me escrever”, disse Rosa, “e se enviar a carta desta vez.”"]]],
ask:[
{q:"What will they do if it rains?",o:["They will eat under a tree.","They will go home.","They will fly the kite."],p:"cond1",why:"Rosa diz: *If it rains, we will eat under a tree.*"},
{q:"Why did Mr.\u00a0Duarte think the kite would not fly?",o:["There was no wind.","It was raining.","The kite was too heavy."],p:"w:wind",why:"O texto diz: *There is no wind. It will not fly.*"},
{q:"What does Rosa want him to do?",o:["Write to her and send the letter","Buy a new kite","Go back to the village"],p:"iff",why:"*If you write to me, and if you send the letter this time.* Da primeira vez, ele não enviou."}],
write:{q:"What did they see after the rain?",start:"They saw",pt:"Eles viram um arco-íris sobre a água.",nota:"arco-íris = rainbow; sobre = over",en:"{They saw|There was} a {|big|beautiful} rainbow {over the {water|river}|above the {water|river}|in the sky|}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"9",title:"Se chover…",sub:"if it rains, we will stay",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
