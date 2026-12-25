/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 8: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O telefone está tocando. Eu atendo!|decidido agora; atender = get, answer|The phone is ringing. I will {get|answer} it.
A|Nós vamos à praia no sábado.|plano já feito|We are going {|to go} to the beach {on|this|} Saturday.
A|Esta mala está pesada. Eu te ajudo.|decidido agora|This {suitcase|bag} is heavy. {I will|Let me} help you.
A|Ela vai viajar em julho.|plano; viajar = travel; julho = July|She is {going to travel|traveling|going to take a trip|taking a trip|going on a trip} in July.
A|Eu vou nadar amanhã de manhã.|plano|I am {going to swim|going swimming|going to go swimming|swimming} tomorrow morning.
A|O que você vai fazer neste fim de semana?|plano|What are you {going to do|doing} {this|on the|over the|at the|for the} weekend?
A|Eu prometo que não vou esquecer.||I promise {that|} I will not forget.
A|Eles vão se casar em maio.|plano; casar-se = get married; maio = May|They are {going to get|getting} married in May.
A|Está bem, eu levo as bebidas.|decidido agora; bebidas = drinks; levar = bring|{Okay|OK|All right|Fine}, I will {bring|take|get} the drinks.
A|Nós vamos comemorar o aniversário dela no domingo.|plano|We are {going to celebrate|celebrating} her birthday {on|} Sunday.
A|Olhe aquelas nuvens! Vai chover.|dá para ver que vai; nuvem = cloud|Look at those clouds! It is going to rain.
A|Eu não vou à festa hoje à noite.|plano; hoje à noite = tonight|I am not {going|going to go|coming} to the party tonight.
A|Vocês vão acampar nesta barraca?|plano; acampar = camp|Are you {going to camp|camping|going camping|going to go camping} {in|with} this tent?
A|Eu acho que você vai gostar do show.|opinião; show = concert|I think {that|} you {will|are going to} {like|enjoy|love} the concert.
A|Quando eles vão fazer as malas?|plano; fazer as malas = pack|When {are they {going to pack|packing}|will they pack} {|their {bags|suitcases}}?
A|Depressa! Eu vou com você.|decidido agora|{Hurry|Hurry up}! {I will {go|come}|I am coming} with you.
A|Meu irmão vai gastar tudo na viagem.|plano; tudo = everything|My brother is going to spend {everything|it all|all of it} on the trip.
A|Nós não vamos fazer trilha se chover.|plano; fazer trilha = hike|We are not {going to hike|hiking|going hiking|going to go hiking|going to go on a hike} if it rains.
A|Ela vai decidir amanhã.|promessa ou previsão|She {will|is going to} decide tomorrow.
A|Não se preocupe, eu não conto para ninguém.|promessa; contar = tell|Do not worry, I will not tell {anyone|anybody}.
B|Você está pronto para a viagem?||Are you ready for the trip?
B|O casamento é em um museu.|casamento, a festa = wedding; museu = museum|The wedding is {at|in} a museum.
B|Eu estou livre neste fim de semana.||I am free {this|on the|over the|at the} weekend.
B|Ela comprou um presente para o pai.||She {bought|got} {a {gift|present} for her {father|dad}|her {father|dad} a {gift|present}}.
B|Depressa! O show começa às oito.|às oito = at eight|{Hurry|Hurry up}! The concert {starts|begins} at eight.
B|Você passou protetor solar?|passar = put on|{{Did you|Have you} put {on {|the|your} sunscreen|{the|your|} sunscreen on}|Are you wearing sunscreen}?
B|Nós decidimos relaxar em casa.|passado|We decided to relax at home.
B|Eu gosto de relaxar na praia.||I like {to relax|relaxing} {at|on} the beach.
B|Quer se juntar a nós para um piquenique?|juntar-se a = join|{Do you want to|Would you like to|Want to} join us for a picnic?
B|Eles dançaram a noite toda.|a noite toda = all night|They danced all night {|long}.
B|Eu ainda não fiz a mala.|fazer a mala = pack|I have not packed {my {bag|bags|suitcase|suitcases}|} yet.
B|Quanto você gastou no presente?||How much did you spend on the {gift|present}?
B|A barraca é pequena demais para quatro pessoas.||The tent is too small for four people.
B|Ela sabe nadar muito bem.||She {{can|knows how to} swim|swims} very well.
B|Quando é o seu aniversário?||When is your birthday?
B|Eu não tenho planos para hoje.||I {do not have {any|}|have no} plans {for|} today.
B|Ele prometeu ajudar.||He promised {to help|{that|} he would help}.
B|Quem vai à festa?|combinado|Who is {going|coming|going to go} to the party?
B|A trilha leva três horas.|a trilha, caminhada = hike; levar = take|The hike takes three hours.
B|Nós comemoramos e dançamos até tarde.|passado; até tarde = until late|We celebrated and danced {until late|late|late into the night}.
C|Eu não estou pronto. Eu faço a mala agora.|decidido agora|I am not ready. I will pack {my {bag|bags|suitcase|suitcases}|} now.
C|Você vai convidar os vizinhos para o casamento?|plano|Are you {going to invite|inviting} {the|your} neighbors to the wedding?
C|Eu não vou gastar muito dinheiro no presente.|plano; dinheiro = money|I {am not going to|will not} spend {much|a lot of|too much} money on the {gift|present}.
C|Eu estou livre agora. Eu me junto a vocês!|decidido agora|I am free now. I will join you.
C|Leve um chapéu e protetor solar para o piquenique.|levar = take, bring; chapéu = hat|{Take|Bring} a hat and {some|} sunscreen {to|for} the picnic.
C|A festa de aniversário vai ser no jardim.|plano; jardim = garden|The birthday party {is going to be|will be|is} in the {garden|yard|backyard}.
C|Eles já decidiram a data do show?|data = date|Have they {already {decided on|decided|chosen|picked|set} {the|a} date {for|of} the concert|{decided on|decided|chosen|picked|set} {the|a} date {for|of} the concert {|yet}}?
C|Você está livre para comemorar com a gente?||{Are you|Would you be} free to celebrate with us?
C|Eu te ligo quando estiver pronto.|promessa|I will call you when {I am|it is} ready.
C|O piquenique na praia vai ser divertido.|previsão; divertido = fun|The picnic {at|on} the beach {will|is going to} be fun.
C|Ela não vai nadar porque esqueceu o protetor solar.|plano|She is not {going to swim|swimming|going swimming|going to go swimming} because she forgot {her|the|} sunscreen.
C|Vamos para casa. A trilha é longa demais.|sugestão|{Let us|Let's} go home. The {hike|trail} is too long.
C|Você promete que vai voltar?||Do you promise {that|} you will {come back|be back|return}{| again}?
C|Eu vou relaxar este fim de semana.|plano|I am {going to relax|relaxing} this weekend.
C|Dance comigo!||Dance with me.
C|Qual é o plano para o casamento?||What is the plan for the wedding?
C|Nós precisamos nos apressar.|apressar-se = hurry up|We {need|have} to hurry {up|}.
C|Posso me juntar à sua equipe?||{Can|May|Could} I join your team?
C|Eu levo a barraca, e você leva a comida.|decidido agora; levar = bring|I {will|am going to} {bring|take} the tent, and you {will|are going to|} {bring|take} the food.
C|Nós não temos planos para a viagem.||We {do not have {any|}|have no} plans for the trip.
D|Eu vou devolver a jaqueta que não serviu.|plano|I am {going to return|returning|going to take back|taking back} the jacket {that|which} {did|does} not fit {|me}.
D|Nós estávamos dançando quando a chuva começou.||We were dancing when {the rain started|it started {raining|to rain}}.
D|Você já acampou na praia?|alguma vez; acampar = camp|Have you ever {camped|gone camping|been camping} {on|at} the beach?
D|Eu deveria ter feito a mala ontem.|arrependimento|I should have packed {my {bag|bags|suitcase}|} yesterday.
D|A gente passava as férias na fazenda.|antes, não mais; férias = vacation; passar = spend|We used to spend {our|the|} {vacation|vacations|holidays} {on|at} the farm.
D|Este é o melhor presente que eu já ganhei.|ganhar = get|This is the best {gift|present} {that|} I have ever {gotten|got|received|had}.
D|Ela está planejando a festa há dois meses.|e continua|She has {been planning|planned} the party for two months.
D|O próximo fim de semana vai ser mais quente que este.|próximo = next; quente = hot|Next weekend {will|is going to} be {hotter|warmer} than this {one|weekend|}.
D|A mulher que se juntou à equipe é minha vizinha.|juntar-se a = join|The woman {who|that} joined {the|our|my} team is my neighbor.
D|Você não deveria nadar depois de uma refeição grande.||You should not swim {{|right|straight|just} after a {big|large|heavy} meal}.
D|Enquanto nós fazíamos a trilha, ele preparava o almoço.|preparar = make|{While|As} we were hiking, he was {making|preparing|cooking} lunch.
D|Eles não comemoram o aniversário dele desde 2020.||They have not celebrated his birthday since 2020.
D|O gerente vai contratar mais gente em junho.|plano; junho = June|The manager is {going to hire|hiring} more people in June.
D|A nossa barraca é tão velha quanto esta mochila.||Our tent is as old as this backpack.
D|Eu perdi o recibo do presente.||I {lost|have lost} the receipt for the {gift|present}.
D|Ela gastou mais do que ganhou este mês.|ganhou trabalhando = earned|She {spent|has spent} more than she {|has} {earned|made} this month.
D|O garçom esqueceu a gente. Vou chamá-lo.|decidido agora; chamar até a mesa = call over|The {waiter|server} forgot {about|} us. I will call {him|her} {over|}.
D|Havia uma festa nesta rua todo ano.|antes, não mais|There used to be a party {on|in} this street every year.
D|Meu avô nunca foi a um show.|em toda a vida; show = concert|My {grandfather|grandpa} has never been to a concert.
D|O voo que nós vamos pegar sai às seis.|combinado; sair = leave; às seis = at six|The flight {that|which|} we are {taking|going to take|catching} {leaves|departs} at six.
E|Você vai trabalhar amanhã?|combinado|Are you {working|going to work} tomorrow?
E|Alguém está na porta. Eu vou ver quem é.|decidido agora|{Someone|Somebody} is at the door. I will {see|check|go see|go and see} who it is.
E|Eu decidi mudar de carreira.||I {|have} decided to change {careers|{my|} career}.
E|A loja vai fechar mais cedo hoje.|combinado|The {store|shop} is {closing|going to close} early {today|}.
E|Ele não vai se aposentar este ano.|plano|He is not {going to retire|retiring} this year.
E|Tome cuidado! Você vai cair!|dá para ver que vai|{Be careful|Watch out|Look out|Careful}! You are going to fall.
E|Depressa, o médico vai te atender agora!|atender (médico) = see|Hurry {up|}, the doctor will see you now.
E|Quem vai pagar o jantar?|plano; pagar = pay for|Who is {going to pay|paying} for {the|} dinner?
E|Eu vou comprar um travesseiro macio para a viagem.|plano|I am {going to buy|buying|going to get|getting} a soft pillow for the trip.
E|Eu não relaxo desde o casamento.|e continua assim|I have not relaxed since the wedding.
E|Vai demorar muito?|demorar = take long|{Will it|Is it going to} take {long|a long time}?
E|Tudo está pronto para o piquenique, menos o protetor solar.|menos = except|Everything is ready for the picnic, except {for|} the sunscreen.
E|Ela me prometeu um emprego.||She promised me a job.
E|Eu não vou assinar este contrato.|plano|I {am not going to|will not} sign this contract.
E|O encanador vem na quinta-feira.|combinado|The plumber is {coming|going to come} {on|} Thursday.
E|Você está livre para conversar?||Are you free to {talk|chat}?
E|Eles se mudaram porque queriam viver perto da praia.||They moved because they wanted to live {near|close to|by} the beach.
E|Meu inglês vai melhorar.|previsão|My English {will|is going to} {improve|get better}.
E|Quanto tempo vocês vão ficar?|combinado|How long are you {staying|going to stay}?
E|Eu te mostro o quarto. Venha comigo.|decidido agora; mostrar = show|I will show you {the|your} room. Come with me.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["weekend","fim de semana","this weekend",/\bweekends?\b/,"“No fim de semana” é *on the weekend* ou *this weekend*."],
["party","festa","a birthday party",/\bpart(y|ies)\b/,"Partido político também é *party*."],
["gift","presente","a birthday gift",/\b(gifts?|presents?)\b/,"",["present"]],
["concert","show de música","a rock concert",/\bconcerts?\b/,"*Show* é programa de TV ou peça. Com banda, é *concert*."],
["beach","praia","go to the beach",/\bbeach(es)?\b/,"Alongue o “i”: “bíitch”."],
["picnic","piquenique","have a picnic",/\bpicnics?\b/],
["trip","viagem","take a trip",/\btrips?\b/,"*Travel* é o verbo viajar. Uma viagem é *a trip*."],
["tent","barraca","sleep in a tent",/\btents?\b/],
["birthday","aniversário","happy birthday",/\bbirthdays?\b/,"De casamento, é *anniversary*."],
["wedding","casamento (a festa)","a beautiful wedding",/\bweddings?\b/,"A festa é *wedding*. A vida a dois é *marriage*."],
["sunscreen","protetor solar","put on sunscreen",/\bsunscreen\b/],
["pack","fazer a mala","pack a suitcase",/\bpack(s|ed|ing)?\b/],
["join","juntar-se a","join a team",/\bjoin(s|ed|ing)?\b/,"Sem *to* nem *with*: *join us*."],
["relax","relaxar, descansar","relax at home",/\brelax(es|ed|ing)?\b/],
["swim","nadar","swim in the river",/\b(swims?|swam|swum|swimming)\b/],
["dance","dançar","dance with me",/\bdanc(e|es|ed|ing)\b/],
["celebrate","comemorar","celebrate a birthday",/\bcelebrat(e|es|ed|ing)\b/],
["hike","fazer trilha; trilha","hike in the mountains",/\bhik(e|es|ed|ing)\b/,"O passeio é *a hike*. O caminho é *a trail*."],
["promise","prometer","I promise",/\bpromis(e|es|ed|ing)\b/,"O fim soa como “iss”, não “aize”."],
["decide","decidir","decide to go",/\bdecid(e|es|ed|ing)\b/],
["spend","gastar; passar (tempo)","spend money",/\bspen(d|ds|t|ding)\b/,"Vale para dinheiro e para tempo: *spend a day*."],
["hurry","apressar-se","hurry up!",/\bhurr(y|ies|ied|ying)\b/],
["plan","plano, planejar","make plans",/\bplan(s|ned|ning)?\b/],
["ready","pronto","ready to go",/\bready\b/,"Gente ou coisa preparada. “Pronto!” no telefone é *hello*."],
["free","livre; grátis","free time",/\bfree\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","A mala do amigo está pesada. Você resolve ajudar na hora. O que você diz?",["I help you.","I’ll help you.","I’m going to help you."],1,"Decidiu na hora em que falou: *I’ll*. Errar neste passo não conta."]}],
[{r:[["*The phone is ringing. I’ll get it.*","O telefone está tocando. Eu atendo."],["*I’m going to travel in July.*","Eu vou viajar em julho."],["*They’re getting married on Saturday.*","Eles vão se casar no sábado."]]},
 {q:["d1","Em qual frase a pessoa decidiu na hora de falar?",["*I’ll get it.*","*I’m going to travel in July.*"],0,"Ninguém planeja atender o telefone. Decisão na hora: *I’ll*."]},
 {q:["d2","A terceira tem dia marcado. O que ela usa?",["*Will* + verbo","*Be* + verbo com *-ing*"],1,"Combinado com data e hora: o mesmo *-ing* de agora, com uma palavra de futuro."]}],
[{t:"O português diz “vou” para tudo. O inglês escolhe pelo **momento em que você decidiu**."},
 {r:[["Decidi agora, prometo, ofereço","*will*: *I’ll help you.*"],["Já era plano, ou dá para ver","*be going to*: *It’s going to rain.*"],["Está combinado, com data","*be* + *-ing*: *We’re leaving at six.*"]]},
 {h:"Acho que vai…"},{r:[["Opinião sobre o futuro","*I think you will like it.*"],["Negativa","*will not* = *won’t*"]]}],
[{r:[["*I’ll help you.*","Não *I help you* nem *I go help you*.","O presente simples não oferece ajuda. O “vou” da oferta é *will*."],["*I’m going to travel.*","Não *I going to travel*.","Falta o *am*. São três peças: *be* + *going* + *to*."],["*I’m going to the beach.*","Também serve *I’m going to go to the beach*.","As duas estão certas. Não use *I will go to go*."],["*I will call you **when I am** ready.*","Não *when I will be ready*.","Depois de *when*, o futuro fica no presente."]]}],
[],
[{r:[["Na hora","*I’ll get it.*"],["Promessa","*I promise I won’t forget.*"],["Plano","*I’m going to relax this weekend.*"],["Marcado","*We’re leaving at six.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"willnow",q:"Alguém bate na porta e você se levanta. Complete:",f:"___ open it.",o:["I’m going to","I’ll","I"],a:1,why:"Você decidiu agora: *I’ll*."},
{p:"willnow",q:"“Prometo que não vou esquecer.” Complete:",f:"I promise I ___ forget.",o:["won’t","don’t","am not"],a:0,why:"Promessa vai com *will*. A negativa é *won’t*."},
{p:"goingto",q:"As passagens já estão compradas. Qual está certa?",f:"",o:["We will travel, I think.","We travel tomorrow maybe.","We’re going to travel in July."],a:2,why:"Já é plano, então *be going to*."},
{p:"goingto",q:"O céu está preto. Complete:",f:"Look! It ___ rain.",o:["is going to","going to","goes to"],a:0,why:"Dá para ver que vai: *is going to*. O *is* não pode faltar."},
{p:"tense",q:"“Eu te ligo quando chegar.” Complete:",f:"I’ll call you when I ___ home.",o:["will get","get","got"],a:1,why:"Depois de *when*, o futuro fica no presente."},
{p:"w:join",q:"“Junte-se a nós!” Qual está certa?",f:"",o:["Join with us!","Join to us!","Join us!"],a:2,why:"*Join* já tem o “a” dentro. Não leva preposição."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
willnow|Está escuro aqui. Eu acendo a luz.|decidido agora; acender = turn on|It is dark {in|} here. I will turn {on the {light|lights}|the {light|lights} on}.
willnow|Não se levante. Eu pego a água.|decidido agora; pegar = get|Do not get up. I will get {the|some|your} water.
willnow|Eu prometo que vou estudar mais.|mais = more|I promise {that|} I will study {more|harder}.
willnow|Você esqueceu a carteira? Eu pago.|decidido agora; carteira = wallet|{Did you forget|Have you forgotten} your wallet? I will pay.
willnow|Eu acho que ela vai dizer sim.|opinião|I think {that|} she {will|is going to} say yes.
willnow|Eu te devolvo o dinheiro amanhã.|promessa|I will {give you {the|your} money back|return {the|your} money|pay you back|give you back {the|your} money|give the money back to you|return the money to you} tomorrow.
goingto|Nós vamos pintar a sala no sábado.|plano; sala = living room|We are {going to paint|painting} the living room {on|} Saturday.
goingto|Ela vai estudar medicina.|plano; medicina = medicine|She is going to study medicine.
goingto|Cuidado, o copo vai cair!|dá para ver que vai; copo = glass|{Careful|Be careful|Watch out|Look out}, the glass is going to fall.
goingto|Eu não vou comprar aquele carro.|plano|I am not {going to buy|buying|going to get|getting} that car.
goingto|Vocês vão jantar fora hoje?|plano; jantar fora = eat out|Are you {going to eat|eating} out {today|tonight}?
goingto|Meus pais vão me visitar em agosto.|plano; agosto = August|My parents are {going to visit|visiting} me in August.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|willnow|Eu te ajudo com a barraca.|I’ll help you with the tent.|I helped you with the tent.|I help you with the tent.|*I’ll* soa como “aiâl”, com a língua no céu da boca no fim.
L|Nós vamos à praia amanhã.|plano|We are going to the beach tomorrow.#Na conversa rápida, *going to* antes de verbo vira “gâna”. Antes de lugar, não.
L|Eu prometo que não vou me atrasar.|atrasar-se = be late|I promise I will not be late.#*Won’t* soa como “uôunt”, com o som fechado.
H|goingto|Ela vai fazer a mala hoje à noite.|She’s going to pack tonight.|She’s going to park tonight.|She was going to pack tonight.|*Pack* tem um “é” aberto. *Park*, de estacionar, tem “a” e “r”.
L|Quem vai levar o presente?|combinado; levar = bring|Who is bringing the {gift|present}?#*Who is* vira “ruiz”.
L|O show começa daqui a uma hora.|daqui a uma hora = in an hour|The concert starts in an hour.#Em *an hour*, o *h* não tem som: “anauâr”.
H|w:spend|Nós gastamos demais na viagem.|We spent too much on the trip.|We spend too much on the trip.|We sent too much on the trip.|*Spent* termina em “t”, sem voz. *Sent* não tem o “p”.
L|Você está pronto para nadar?||Are you ready to swim?#*Ready to* perde força: “rédi tâ”.
H|w:join|Eles não querem se juntar a nós.|They do not want to join us.|They want to join us.|They did not want to join us.|Ouça o *don’t*: ele é curto, mas muda a frase inteira.
L|Vai chover no casamento.|dá para ver que vai|It is going to rain at the wedding.#*It’s going to* sai como “its gâna”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Rosa Is Coming",art:"flowers",news:[["flower","flor"],["iron","passar roupa"],["hug","abraçar"]],
G:{"i'll":["I will","eu vou (decidi agora)"],getting:["get","aqui: chegar"],get:["get","buscar, pegar"],shirt:["shirt","camisa"],everything:["everything","tudo"],smaller:["small","menor"],turned:["turn","virar-se"],one:["one","uma, um"],back:["back","de volta"]},
text:[
[["Rosa is arriving on Saturday at ten.","Rosa chega no sábado, às dez."],["Mr.\u00a0Duarte has planned everything.","O senhor Duarte planejou tudo."],["On Saturday, they are going to have lunch at home.","No sábado, eles vão almoçar em casa."],["On Sunday, they are going to have a picnic near the river.","No domingo, vão fazer um piquenique perto do rio."],["“I am not nervous,” he said, but he cleaned the kitchen three times.","“Eu não estou nervoso”, disse ele, mas limpou a cozinha três vezes."]],
[["On Saturday morning, he could not find his blue shirt.","No sábado de manhã, ele não conseguia achar a camisa azul."],["“I will iron the white one,” Nina said.","“Eu passo a branca”, disse Nina."],["“We do not have flowers!” he said.","“Nós não temos flores!”, disse ele."],["“I will get some,” Theo said, and he ran to the store.","“Eu busco”, disse Theo, e correu até a loja."],["“Hurry! We are leaving in ten minutes!”","“Depressa! Nós vamos sair em dez minutos!”"]],
[["At the airport, Theo was not there, and there were no flowers.","No aeroporto, Theo não estava, e não havia flores."],["Then a small woman with white hair came through the door.","Então uma mulher pequena de cabelo branco passou pela porta."],["She was carrying a kite.","Ela estava carregando uma pipa."],["Mr.\u00a0Duarte forgot all the words that he wanted to say.","O senhor Duarte esqueceu todas as palavras que queria dizer."]],
[["“You are late,” Rosa said. “Fifty years late.”","“Você está atrasado”, disse Rosa. “Cinquenta anos atrasado.”"],["“I promise I will not be late again,” he said, and he hugged her.","“Prometo que não vou me atrasar de novo”, disse ele, e a abraçou."],["Then Theo arrived with the flowers. He was late again.","Então Theo chegou com as flores. Atrasado de novo."]]],
ask:[
{q:"What are Rosa and Mr.\u00a0Duarte going to do on Sunday?",o:["They are going to have a picnic.","They are going to clean the kitchen.","They are going to buy flowers."],p:"goingto",why:"O texto diz: *On Sunday, they are going to have a picnic near the river.*"},
{q:"Why did Theo go to the store?",o:["To get flowers","To buy a white shirt","To meet Rosa"],p:"willnow",why:"Ele decidiu na hora: *I will get some*."},
{q:"What was Rosa carrying?",o:["A kite","An old letter","Some flowers"],p:"cont",why:"O texto diz: *She was carrying a kite.* É a pipa de quando eram crianças."}],
write:{q:"What did Mr.\u00a0Duarte promise?",start:"He promised",pt:"Ele prometeu não se atrasar de novo.",nota:"atrasar-se = be late; de novo = again",en:"He promised {not to be late|{that|} he {would|will} not be late|to be on time|{that|} he {would|will} never be late|never to be late} {again|}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"8",title:"Planos para o fim de semana",sub:"will, going to, we’re leaving",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
