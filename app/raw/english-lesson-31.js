/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 31: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu não aguento mais este barulho.|aguentar = put up with|I can not {put up with|stand} this noise {anymore|any longer}.
A|Ela teve uma ideia ótima.|ter uma ideia, bolar = come up with|She {came up with|had} a {great|brilliant|wonderful} idea.
A|Eu estou ansioso para te ver.|estar ansioso, com alegria = look forward to|I am looking forward to {seeing|meeting} you.
A|Você se dá bem com os seus colegas?|se dar bem com = get along with|Do you get along {|well }with your {colleagues|coworkers}?
A|Nós precisamos nos livrar desta tralha.|se livrar de = get rid of; tralha = junk|We {need|have} to get rid of this junk.
A|Eu não consigo acompanhar você.|acompanhar o ritmo = keep up with|I {can not|can hardly|am not able to} keep up with you.
A|O médico me disse para diminuir a cafeína.|diminuir o consumo = cut down on|The doctor told me to cut {down|back} on caffeine.
A|Ele colou na prova e se safou.|se safar de algo = get away with it|He cheated on the {test|exam} and got away with it.
A|As crianças admiram o avô.|admirar alguém = look up to|{The children|The kids|Children|Kids} {look up to|admire} their {grandfather|grandpa}.
A|Ela defendeu a irmã.|defender, tomar o partido = stand up for|She {stood up for|defended} her sister.
A|Ele largou a faculdade.|largar os estudos = drop out of|He {dropped out of|quit|left} {college|university}.
A|Nada compensa o tempo perdido.|compensar = make up for; perdido = lost|Nothing makes up for {lost|wasted} time.
A|Não menospreze ninguém.|menosprezar = look down on|Do not look down on {anyone|anybody}.
A|Com quem ele não se dá bem?|se dar bem com = get along with|{Who|Whom} does he not get along {with|well with}?
A|Eu não vejo a hora de viajar.|não ver a hora de = look forward to|I am looking forward to {traveling|the trip|my trip}.
A|Livre-se dele.|dele, de uma coisa = it|Get rid of it.
A|Você não vai se safar desta.|se safar de = get away with; desta = this|You {will not|are not going to} get away with {this|it}.
A|Você precisa se defender.|se defender = stand up for yourself|You {need to|have to|must} stand up for yourself.
A|Ela bolou uma desculpa.|bolar = come up with|She {came up with|made up|invented} an excuse.
A|Eu não vou mais aturar isso.|aturar = put up with|I {will not|am not going to} put up with {this|that|it} {anymore|any longer}.
B|Que bobagem!|bobagem = nonsense|What nonsense!
B|Eu estou sob muita pressão.||I am under {a lot of|lots of|much} pressure.
B|A garagem está cheia de tralha.||The garage is {full of|filled with} junk.
B|A minha rotina é simples.||My routine is simple.
B|Café tem cafeína.||Coffee {has|contains} caffeine.
B|A minha carga de trabalho aumentou.||My workload {has increased|increased|has grown|grew}.
B|A gasolina está cara.||{Gasoline|Gas} is expensive.
B|Eu esqueci as compras no carro.|compras de mercado = groceries|I {forgot|left} the groceries in the car.
B|Quantas calorias isto tem?||How many calories {does this have|are {there |}in this}?
B|Eu não bebo refrigerante.||I do not drink {soda|pop|soft drinks}.
B|Ela resistiu à tentação.|resistir a = resist, sem palavrinha|She resisted {the |}temptation.
B|Ele era o valentão da escola.|valentão = bully|He was the school bully.
B|Você admira alguém?|admirar alguém = look up to|Do you {look up to|admire} {anyone|anybody|someone|somebody}?
B|Eles menosprezam os pobres.|menosprezar = look down on|They look down on {poor people|the poor}.
B|Por que você largou o curso?|largar os estudos = drop out of|Why did you {{drop out of|quit|leave} the course|drop out of {college|school}}?
B|Eu não consigo acompanhar as notícias.|acompanhar o ritmo = keep up with|I can not keep up with the news.
B|Diminua o sal.|diminuir o consumo = cut down on|Cut {down|back} on {|the }salt.
B|Como eu posso compensar o meu erro?||How can I make up for my mistake?
B|A tentação era grande demais.||The temptation was too {great|strong|big}.
B|A pressão está aumentando.||The pressure is {increasing|rising|growing|going up}.
C|Eu não aturo valentões.|aturar = put up with|I do not put up with {bullies|bullying}.
C|Ele defendeu o menino contra o valentão.|defender, tomar o partido = stand up for|He {stood up for|defended} the boy against the bully.
C|Eu preciso diminuir o refrigerante.|diminuir o consumo = cut down on|I {need|have} to cut {down|back} on soda.
C|Refrigerante tem calorias demais.||Soda {has|contains} too many calories.
C|Eu não dou conta da minha carga de trabalho.|dar conta de acompanhar = keep up with|I can not keep up with my workload.
C|Ele largou a escola por causa da pressão.||He {dropped out of|quit|left} school because of the pressure.
C|Você se livrou daquela tralha velha?||{Did you get|Have you gotten|Have you got} rid of that old junk?
C|Ele menospreza a minha rotina.||He looks down on my routine.
C|A minha rotina começa com cafeína.||My routine {starts|begins} with caffeine.
C|Um bom salário não compensa esta carga de trabalho.||{A good salary|Good pay} does not make up for this workload.
C|Ela bolou um jeito de gastar menos gasolina.|bolar = come up with; jeito = way|She came up with a way {to {use|spend}|of {using|spending}} less {gasoline|gas}.
C|Nós gastamos mais com compras do que com gasolina.|compras de mercado = groceries; gastar com = spend on|We spend more {|money }on groceries than {on |}{gasoline|gas}.
C|Quem vai guardar as compras?|guardar no lugar = put away|Who {is going to|will} {put away the groceries|put the groceries away}?
C|Ela se dá bem com todo mundo.||She gets along {|well }with {everyone|everybody}.
C|Ele fala bobagem e se safa.|falar bobagem = talk nonsense|He {talks|speaks} nonsense and gets away with it.
C|Eu admiro quem resiste à tentação.|quem, em geral = people who|I {look up to|admire} {people who|those who|anyone who} {resist|resists} {|the }temptation.
C|Contar calorias é bobagem.||Counting calories is {|such }nonsense.
C|Nós estamos ansiosos pela festa.|estar ansioso, com alegria = look forward to|We are looking forward to {the|your|our} party.
C|Esta bobagem me irrita.||This nonsense {annoys|bothers|irritates} me.
C|Você compra refrigerante toda semana?||Do you buy soda every week?
D|Se eu tivesse menos pressão, dormiria melhor.||If I {had|were under|was under} less pressure, I would sleep better.
D|Ele foi acusado de menosprezar os colegas.||He was accused of looking down on his {colleagues|coworkers}.
D|Embora ela se dê bem com ele, eles discutem.|discutir, brigar = argue|{Although|Even though|Though} she gets along {|well }with him, they argue.
D|Eu queria ter me livrado disso antes.|queria, aqui = I wish; disso, de uma coisa = it|I wish {|that }I had gotten rid of {it|this|that} {earlier|sooner|before}.
D|Ele deveria ter bolado um plano.||He should have {come up with|made} a plan.
D|O valentão se desculpou por me ameaçar.||The bully apologized for {threatening|having threatened} me.
D|Até junho, ela vai ter largado a faculdade.||{By June, she will have {dropped out of|quit|left} {college|university}|She will have {dropped out of|quit|left} {college|university} by June}.
D|A gasolina que eu comprei não foi suficiente.||The {gasoline|gas} {|that |which }I bought was not enough.
D|As compras estão sendo entregues.|compras de mercado = groceries|{The groceries are being delivered|They are delivering the groceries}.
D|Não é a carga de trabalho que me incomoda.||It is not the workload that {bothers|annoys} me.
D|O que compensa tudo é a equipe.||What makes up for {everything|it all} is the team.
D|Você sabe quantas calorias tem um refrigerante?||Do you know how many calories {a soda has|are in a soda|there are in a soda}?
D|Ela sugeriu diminuir a cafeína.||She suggested {cutting {down|back} on|reducing} {|the }caffeine.
D|O professor que eu admiro se aposentou.||The teacher {|who |that |whom }I {look up to|admire} {has retired|retired}.
D|Se ninguém nos defender, quem vai?||If {nobody|no one} {stands up for|defends} us, who will?
D|Eles não deveriam ter se safado disso.||They should not have gotten away with {it|that|this}.
D|Eu me cansei da minha rotina.|se cansar de = get tired of|I {got|am|have gotten} tired of my routine.
D|Chocolate é a minha maior tentação.||Chocolate is my {biggest|greatest} temptation.
D|Ele disse que a notícia era bobagem.||He said {|that }the news was nonsense.
D|Ela não aguentava mais o marido.|aguentar = put up with|She could not {put up with|stand} her husband {anymore|any longer}.
E|Não vejo a hora!|não ver a hora = look forward to it|{I am looking forward to {it|this|that}|I can not wait}!
E|Vá mais devagar, eu não consigo te acompanhar.|ir mais devagar = slow down|{Slow down|Go slower|Go more slowly}, I can not keep up with you.
E|Jogue essa tralha fora.||Throw {away {that|this} junk|{that|this} junk away|out {that|this} junk|{that|this} junk out}.
E|O que tem na geladeira?||What {is|do we have|is there} in the {fridge|refrigerator}?
E|Eu estou tentando comer melhor.||I am trying to eat {better|healthier|more healthily}.
E|Você dorme quantas horas por noite?||How many hours {|of sleep }do you {sleep|get} {a|per|every|each} night?
E|O meu irmão mora comigo.||My brother lives with me.
E|Eu preciso fazer mais exercício.||I {need|have} to {exercise more|{do|get} more exercise}.
E|Ele nunca chega na hora.|na hora certa = on time|He {never arrives|is never|never gets here|never comes} on time.
E|De quem foi essa ideia?||{Whose idea was {that|this|it}|Who had {that|this} idea}?
E|A gente se vê amanhã.||{See you|I will see you|We will see each other} tomorrow.
E|Não é da sua conta.|da sua conta = your business|{It|That|This} is {not|none of} your business.
E|Você já tomou café da manhã?||{Have you {already |}had breakfast|Have you had breakfast yet|Did you {have|eat} breakfast}?
E|Eu acordei atrasado hoje.||I {woke|got} up late {today|this morning}.
E|Deixa comigo.|deixa comigo = leave it to me|{Leave it to|Leave that to|Leave this to} me.
E|Quem é o próximo da fila?||Who is {next|the next|the next one} in line?
E|Esta dieta não é para mim.|dieta = diet|This diet is not {for|right for} me.
E|O que aconteceu com o seu braço?|acontecer com = happen to|What {happened|has happened} to your arm?
E|Vamos pedir uma pizza?||{Shall we|Should we|Do you want to|How about we} order {|a }pizza?
E|Você está com pressa?|com pressa = in a hurry|Are you in a {hurry|rush}?
`;

/* ---------- palavras ---------- */
const v=(a,b)=>new RegExp("\\b("+a+")\\b.*\\b"+b.replace(/ /g,"\\b.*\\b")+"\\b");
const W=[
["put-up-with","aguentar, aturar","put up with the noise",v("put|puts|putting","up with"),"","suportar|tolerar".split("|")],
["come-up-with","ter uma ideia, bolar","come up with a plan",v("come|comes|came|coming","up with"),"","inventar|pensar em".split("|")],
["look-forward-to","estar ansioso por, não ver a hora de","look forward to the trip",v("look|looks|looked|looking","forward to"),"Depois dele, verbo com *-ing*: *look forward to **seeing** you*.","esperar com alegria".split("|")],
["get-along-with","se dar bem com","get along with my boss",v("get|gets|got|gotten|getting","along"),"Sem ninguém depois, o *with* cai: *We get along*."],
["get-rid-of","se livrar de","get rid of the old sofa",v("get|gets|got|gotten|getting","rid of"),"","jogar fora".split("|")],
["keep-up-with","acompanhar o ritmo de","keep up with the class",v("keep|keeps|kept|keeping","up with"),"","acompanhar|dar conta de".split("|")],
["cut-down-on","diminuir o consumo de","cut down on sugar",v("cut|cuts|cutting","(down|back) on"),"","reduzir|diminuir".split("|")],
["get-away-with","se safar de, fazer e não ser punido","get away with a lie",v("get|gets|got|gotten|getting","away with"),"","escapar de".split("|")],
["look-up-to","admirar alguém","look up to my father",v("look|looks|looked|looking","up to"),"Você olha para cima: a pessoa está acima.","admirar".split("|")],
["stand-up-for","defender, tomar o partido de","stand up for a friend",v("stand|stands|stood|standing","up for"),"","defender".split("|")],
["drop-out-of","largar os estudos","drop out of school",v("drop|drops|dropped|dropping","out of"),"","abandonar|largar".split("|")],
["make-up-for","compensar","make up for a mistake",v("make|makes|made|making","up for")],
["look-down-on","menosprezar, olhar de cima","look down on others",v("look|looks|looked|looking","down on"),"É o contrário de *look up to*.","desprezar".split("|")],
["junk","tralha, coisa sem valor","a box of junk",/\bjunk\b/,"*Junk food* é comida que faz mal, como salgadinho.","porcaria|lixo".split("|")],
["nonsense","bobagem, absurdo","talk nonsense",/\bnonsense\b/,"Sem *a* e sem plural.","besteira|bobagem".split("|")],
["pressure","pressão","work under pressure",/\bpressures?\b/,"Soa “PRÉxər”."],
["bully","valentão, quem maltrata os mais fracos","the school bully",/\bbull(y|ies|ied|ying)\b/,"Daí vem a palavra *bullying*.","intimidar".split("|")],
["routine","rotina","my morning routine",/\broutines?\b/,"O forte é o fim: “ruTÍN”."],
["caffeine","cafeína","too much caffeine",/\bcaffeine\b/],
["workload","carga de trabalho","a heavy workload",/\bworkloads?\b/],
["gasoline","gasolina","buy gasoline",/\bgas(oline)?\b/,"No dia a dia, só *gas*. No Reino Unido, *petrol*."],
["groceries","compras de mercado","buy groceries",/\bgrocer(y|ies)\b/,"","compras|mantimentos".split("|")],
["calorie","caloria","count calories",/\bcalories?\b/],
["soda","refrigerante","a can of soda",/\bsodas?\b/,"Falso amigo: a soda de limpeza é outra coisa.","refri".split("|")],
["temptation","tentação","resist temptation",/\btemptations?\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","“Eu não aguento mais este barulho.” Como diria?",["I can’t put up this noise anymore.","I can’t put up with this noise anymore.","I can’t put this noise up with anymore."],1,"São três peças num pacote só. Errar neste passo não conta."]}],
[{r:[["*I can’t **put up with** this noise.*","Aguentar."],["*She **came up with** a plan.*","Bolar, ter a ideia."],["*I’m **looking forward to** the party.*","Não ver a hora."]]},
 {t:"Traduzir peça por peça não funciona. Guarde o pacote inteiro com um sentido só."},
 {q:["d1","*He got away with it.* O que aconteceu com ele?",["Foi punido","Se safou"],1,"*Get away with* é fazer algo errado e não ser punido."]}],
[{h:"Três peças que não se separam"},{r:[["verbo + peça + peça","**put up with** the noise"],["*it* e pessoas, no fim","**put up with** it"],["na pergunta também","What do you **put up with**?"]]},
 {h:"A última peça muda"},{r:[["with","come up **with**, keep up **with**, get along **with**"],["of","get rid **of**, drop out **of**, run out **of**"],["to","look forward **to**, look up **to**"],["on, for","cut down **on**, look down **on**, stand up **for**"]]},
 {h:"Verbo depois do pacote"},{t:"Leva *-ing*, mesmo depois de *to*: *I look forward **to seeing** you*."}],
[{r:[["*put up **with** the noise*","Não *put up the noise*.","Sem a última peça, o sentido muda ou some."],["*get rid of **it***","Não *get it rid of*.","Nos pacotes de três peças, nada entra no meio."],["*looking forward to **seeing** you*","Não *looking forward to see you*.","Este *to* é uma peça do pacote, como *with*."],["*look **up to** him*","Não *look down on him*.","*Look up to* é admirar; *look down on* é menosprezar."]]}],
[],
[{r:[["O pacote inteiro","*put **up with**, come **up with**, get **rid of***"],["It no fim","*I can’t put up with **it**.*"],["Depois, -ing","*I look forward to **seeing** you.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"phrthree",q:"“Ela sempre tem boas ideias.” Complete:",f:"She always comes ___ good ideas.",o:["up","up with","with up"],a:1,why:"O pacote inteiro é *come up **with***."},
{p:"phrthree",q:"“Eu preciso diminuir o açúcar.” Complete:",f:"I need to cut down ___ sugar.",o:["on","of","with"],a:0,why:"A última peça deste pacote é *on*."},
{p:"phrend",q:"“O sofá é velho. Livre-se dele.” Complete:",f:"The sofa is old. ___.",o:["Get it rid of","Get rid it of","Get rid of it"],a:2,why:"Nada entra no meio do pacote: o *it* vai para o fim."},
{p:"phrtoing",q:"“Eu não vejo a hora de te ver.” Complete:",f:"I’m looking forward to ___ you.",o:["see","seeing","saw"],a:1,why:"Depois do pacote, o verbo leva *-ing*."},
{p:"w:look-up-to",q:"“Ela admira a mãe.” Complete:",f:"She ___ her mother.",o:["looks down on","looks after","looks up to"],a:2,why:"*Look up to* é admirar. *Look after* é cuidar."},
{p:"w:get-away-with",q:"“Ele mentiu e se safou.” Complete:",f:"He lied and got ___ it.",o:["rid of","away with","along with"],a:1,why:"Se safar é *get away with*."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
phrthree|Nós temos de acompanhar a turma.|acompanhar o ritmo = keep up with|We {have to|need to|must} keep up with the class.
phrthree|Ela aguenta tudo.|aguentar = put up with|She puts up with everything.
phrthree|Eles bolaram uma solução.|bolar = come up with|They came up with a solution.
phrthree|Eu me livrei do sofá velho.|se livrar de = get rid of|I got rid of the old {sofa|couch}.
phrend|O meu vizinho é chato, mas eu me dou bem com ele.|chato = annoying|My neighbor is annoying, but I get along {|well }with him.
phrend|Eu gosto do meu avô; eu admiro ele.|admirar alguém = look up to|I like my {grandfather|grandpa}, {|and }I {look up to|admire} him.
phrend|Este emprego é horrível. Eu não aguento.|aguentar = put up with|This job is {terrible|horrible|awful}. I can not {put up with|stand} it.
phrend|Café faz mal para mim, então eu diminuí.|diminuir o consumo de algo = cut down on it|Coffee is bad for me, so I {cut|have cut} {down|back} on it.
phrtoing|Nós estamos ansiosos para conhecer você.|estar ansioso, com alegria = look forward to|We are looking forward to meeting you.
phrtoing|Ele se safou de roubar o carro.|se safar de = get away with|He got away with stealing the car.
phrtoing|Eu não vejo a hora de dormir.|não ver a hora de = look forward to|I am looking forward to {sleeping|going to {sleep|bed}}.
phrtoing|Ela não está ansiosa para trabalhar amanhã.|estar ansioso, com alegria = look forward to|She is not looking forward to working tomorrow.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|phrthree|Ele a admira.|He looks up to her.|He looked after her.|He looks like her.|*Looks up to* se junta: “lukâptə”.
L|Eu não aguento isso.|aguentar = put up with|I can not put up with this.#*Put up with* se junta: “purâpuith”.
T|phrthree|A minha filha quer largar a faculdade para abrir uma padaria. O pai dela diz que é bobagem. Eu também achava, até a semana passada. Aí ela fez um bolo de limão para o meu aniversário. Agora eu estou procurando uma loja para ela.|My daughter wants to drop out of college to open a bakery. Her father says that it is nonsense. I thought so too, until last week. Then she made a lemon cake for my birthday. Now I am looking for a store for her.|What changed the speaker’s mind?|The taste of the cake.|What the father said.|The price of the college.|Depois do bolo, ela já está procurando a loja: o bolo a convenceu.
L|Livre-se disso agora.|disso, de uma coisa = it|Get rid of it now.#*Rid of it* soa “ríravit”.
T|phrend|O meu chefe e eu não nos damos bem. Ele me liga aos domingos e me menospreza na frente dos clientes. Todo mundo pergunta por que eu aguento. Bom, a filha dele dirige uma empresa maior. Eu começo lá na segunda, e ela sabe de tudo.|My boss and I do not get along. He calls me on Sundays, and he looks down on me in front of the customers. Everybody asks why I put up with it. Well, his daughter runs a bigger company. I start there on Monday, and she knows everything.|What is the speaker going to do on Monday?|Start a new job.|Talk to the boss.|Take a day off.|*I start there on Monday*: a pessoa vai trabalhar na empresa da filha dele.
H|phrend|Ela se livrou dele.|She got rid of him.|She got bored of him.|She got rude to him.|*Got rid of* é curto e seco; *bored* tem o som longo de “ó”.
T|w:caffeine|Dia um sem café: eu gritei com a impressora. Dia dois: eu chorei num comercial de sabão. Dia três: eu dormi durante uma reunião, e ninguém notou. Dia quatro: um colega pôs uma xícara de café na minha mesa sem dizer nada. Eu admiro esse homem.|Day one without coffee: I shouted at the printer. Day two: I cried because of a soap commercial. Day three: I slept during a meeting, and nobody noticed. Day four: a colleague put a cup of coffee on my desk without a word. I look up to that man.|What was the speaker trying to do?|Cut down on caffeine.|Find a better job.|Sleep less.|São quatro dias sem café. No quarto, o colega acabou com o plano.
L|Eu estou ansioso para começar.|estar ansioso, com alegria = look forward to|I am looking forward to starting.#*Forward to* soa “fóruârtə”.
T|phrtoing|Obrigado pela sua mensagem. Eu vou estar fora do escritório até o dia vinte. Se é urgente, fale com a Marta. Se não é urgente, fale com a Marta também, porque eu não vou responder. Não vejo a hora de não ler o seu e-mail.|Thank you for your message. I will be out of the office until the twentieth. If it is urgent, talk to Marta. If it is not urgent, talk to Marta too, because I will not answer. I am looking forward to not reading your email.|Where is the speaker?|On vacation.|In a meeting.|At Marta’s desk.|Está fora do escritório e não quer ler e-mail: são férias.
L|Ela sempre me defende.|defender, tomar o partido = stand up for|She always stands up for me.#*Stands up for* se junta: “sténdzâpfər”.
`;

/* ---------- ler ---------- */
const STORY={title:"Running Out of Time",art:"s31",news:[["curve","curva"],["experts","especialistas"],["ruler","régua"],["map","mapa"],["empty","vazio"],["meters","metros"]],
G:`bakery=padaria|drew=draw:desenhar|demolish=demolir|fight=brigar|picked=pick:pegar|date=data|mayor=prefeito|tess=nome da sobrinha|marco=nome do irmão de Tess|marco's=de Marco|walter=nome do tio|walter's=de Walter|helen=nome da engenheira|okafor=sobrenome da vizinha|quinn=sobrenome do vendedor de sapatos|mrs=senhora|mr=senhor|hill=morro (aqui, nome da rua)|seven=sete|days=day:dia|left=que restam|workshop=oficina|looked=look:parecer|like=como|office=escritório|office's=do escritório|papers=paper:papel|clocks=clock:relógio|cups=cup:xícara|lawyer=advogado|cost=custar|residents=resident:morador|collected=collect:juntar|enough=suficiente|weeks=week:semana|shoes=shoe:sapato|envelope=envelope|table=mesa|afternoon=tarde|accused=accuse:acusar|sold=sell:vender|wrong=errado|wall=parede|quietly=em voz baixa|angry=bravo|city=cidade|experts=expert:especialista|expert=especialista|drawing=desenho|forty=quarenta|years=year:ano|old=velho|modern=moderno|solution=solução|only=só|problem=problema|tired=cansado|midnight=meia-noite|fell=fall:cair|fallen=fall:cair|asleep=dormindo|chair=cadeira|heard=hear:ouvir|noise=barulho|floor=chão|map=mapa|pencil=lápis|ruler=régua|curve=curva|line=linha|straight=reto|river=rio|land=terreno|empty=vazio|two=dois|hundred=cem|meters=meter:metro|houses=house:casa|tunnel=túnel|shorter=short:curto|cheaper=cheap:barato|nobody=ninguém|numbers=number:número|checked=check:conferir|three=três|times=time:vez|taught=teach:ensinar|books=book:livro|girls=girl:menina|asleep=dormindo|engineering=engenharia|kitchen=cozinha|every=cada|night=noite|twenty=vinte|white=branco|smiled=smile:sorrir|mayor's=do prefeito|brother=irmão|brother's=do irmão|stadium=estádio|public=público|choose=escolher|street=rua|front=frente|face=rosto|excited=empolgado|stubborn=teimoso`,
text:[
[["There were seven days left, and Walter’s workshop looked like an office.","Faltavam sete dias, e a oficina de Walter parecia um escritório."],["There were papers between the clocks, and cold coffee in every cup.","Havia papéis entre os relógios e café frio em todas as xícaras."],["They had found a lawyer, but she cost more than they had.","Eles tinham encontrado uma advogada, mas ela custava mais do que eles tinham."],["“We are running out of money,” said Tess. “And we are running out of soup too.”","“O nosso dinheiro está acabando”, disse Tess. “E a sopa também.”"]],
[["In the afternoon, Mr. Quinn came in and put an envelope on the table.","À tarde, o senhor Quinn entrou e pôs um envelope na mesa."],["“It is from the bakery, the school and my store,” he said. “It is not much.”","“É da padaria, da escola e da minha loja”, ele disse. “Não é muito.”"],["Then he turned to Marco. “I accused you in front of everybody. I do not know how to make up for that.”","Depois ele se virou para Marco. “Eu acusei você na frente de todo mundo. Não sei como compensar isso.”"],["“You were not wrong,” said Marco. “I am the one who has to make up for something.”","“O senhor não estava errado”, disse Marco. “Quem tem de compensar alguma coisa sou eu.”"]],
[["At dinner, Helen looked worried.","No jantar, Helen parecia preocupada."],["“The drawing is not enough,” she said. “The city will say that it is forty years old.","“O desenho não basta”, ela disse. “A cidade vai dizer que ele tem quarenta anos."],["They will bring five experts, and I am one old woman. If we only say no, they will not listen. We have to come up with something better.”","Eles vão trazer cinco especialistas, e eu sou uma velha só. Se nós só dissermos não, eles não vão ouvir. Temos de bolar alguma coisa melhor.”"]],
[["By midnight, Mrs. Okafor had gone home and Tess had fallen asleep in a chair.","À meia-noite, a senhora Okafor já tinha ido para casa e Tess tinha dormido numa cadeira."],["She woke up because of a noise. Marco was on the floor with a map, a pencil and a ruler.","Ela acordou com um barulho. Marco estava no chão com um mapa, um lápis e uma régua."],["“Why does it have to be straight?” he asked nobody.","“Por que tem de ser reto?”, ele perguntou para ninguém."],["He drew a curve. The line left Hill Street, went around the river and crossed the empty land on the other side.","Ele desenhou uma curva. A linha saía da Hill Street, contornava o rio e atravessava o terreno vazio do outro lado."],["“It is two hundred meters longer,” he said, “but they would not have to demolish the houses or fight the water. It would be cheaper.”","“Fica duzentos metros mais longo”, ele disse, “mas eles não teriam de demolir as casas nem brigar com a água. Sairia mais barato.”"]],
[["Helen put on her glasses. She checked his numbers three times.","Helen pôs os óculos. Ela conferiu os números dele três vezes."],["“Who taught you this?” she asked at last.","“Quem te ensinou isto?”, ela perguntou por fim."],["His face turned red. “I read engineering books,” he said. “At night, in the kitchen, when the girls are asleep. I have done it for twenty years.”","O rosto dele ficou vermelho. “Eu leio livros de engenharia”, ele disse. “De noite, na cozinha, quando as meninas estão dormindo. Faço isso há vinte anos.”"],["“You did not drop out of anything,” said Helen. “You were only late.”","“Você não largou nada”, disse Helen. “Só se atrasou.”"]],
[["Tess looked at the map again, and she stopped smiling.","Tess olhou de novo para o mapa e parou de sorrir."],["“That empty land,” she said. “That is where they want to build the stadium.”","“Este terreno vazio”, ela disse. “É onde querem construir o estádio.”"],["“It belongs to the mayor’s brother,” said Marco slowly.","“É do irmão do prefeito”, disse Marco devagar."],["Helen picked up the pencil and wrote a date on the map.","Helen pegou o lápis e escreveu uma data no mapa."],["“Good,” she said. “Then the mayor will have to choose between his brother and the city, and he will have to do it in public.”","“Ótimo”, ela disse. “Então o prefeito vai ter de escolher entre o irmão e a cidade, e vai ter de fazer isso em público.”"]]],
ask:[
{q:"What is Marco’s idea?",o:["The tunnel can go around the street.","The city can build the tunnel next year.","The residents can buy the land."],p:"phrthree",why:"Ele desenha uma curva que sai da Hill Street e passa pelo terreno vazio."},
{q:"How did Marco learn to do that?",o:["He studied by himself at night.","Helen taught him that week.","He finished college last year."],p:"phrthree",why:"*I read engineering books… At night, in the kitchen, when the girls are asleep.*"},
{q:"Why is the plan difficult for the mayor?",o:["It uses his brother’s land.","It costs more than the old plan.","It makes the river disappear."],p:"phrend",why:"O terreno é do irmão dele, e ele teria de escolher na frente de todo mundo."}],
write:{q:"What are they running out of?",start:"They are",pt:"O tempo e o dinheiro deles estão acabando.",nota:"",en:"{They are|The residents are} running out of {time and money|money and time|time|money|both time and money}."},
free:{pt:"Conte um hábito seu que você quer mudar e o que você vai fazer.",min:2,max:4,points:[["um pacote de três peças, como *cut down on* ou *get rid of*"," (?:cut(?:ting)? (?:down|back) on|g[eo]t(?:ting)? rid of|put(?:ting)? up with|c[oa]m(?:e|es|ing) up with|keep(?:ing)? up with|make up for|look(?:ing)? forward to|get(?:ting)? along with|run(?:ning)? out of) ","I need to cut down on sugar."],["*look forward to* ou *instead of* com *-ing*, ou um plano com *going to*"," (?:forward to \\w+ing|instead of \\w+ing|going to \\w+|without \\w+ing) ","I am going to walk every day."],["*routine*, *soda*, *caffeine*, *junk* ou *pressure*"," (?:routine|soda|caffeine|junk|pressure|calories|temptation|workload) ","My routine is terrible."]],model:"I want to change my routine. I am going to cut down on soda and get rid of the junk food in my kitchen. I am looking forward to feeling better."}};

/* ---------- regras desta unidade no corretor ---------- */
const OB="(?:me|you|him|her|it|us|them|this|that)";
const TUTOR={verbs:"stand/stood/stood resist admire bully argue",
find:{phrthree:/ (?:p[ua]t\w* up with|c[ao]m\w+ up with|look\w* forward to|g[eo]t\w* along|g[eo]t\w* rid of|ke\w+ up with|cut\w* (?:down|back) on|g[eo]t\w* away with|look\w* up to|st[ao]+n?d?\w* up for|drop\w* out of|m[ak]\w+ up for|look\w* down on) /,phrend:/ (?:up with|away with|rid of|up to|along with|along well with|down on|up for|forward to) (?:it|him|her|them|me|you|us|this|that|yourself) |who does he not get along with /,phrtoing:/ (?:forward to|away with) (?:not )?\w+ing /},
rules:[
[new RegExp(" g[eo]t\\w* "+OB+" rid of? | g[eo]t\\w* rid "+OB+" of "),"phrend","Nada entra no meio do pacote: ***get rid of** it*."],
[new RegExp(" (?:put|puts|come|came|keep|kept) "+OB+" up with "),"phrend","Nada entra no meio do pacote: *put up with **it***."],
[new RegExp(" (?:put|puts|keep|kept|come|came) up "+OB+" with "),"phrend","Nada entra no meio do pacote: *put up with **it***."],
[new RegExp(" (?:look|looks|looked) (?:up |down )?"+OB+" (?:up to|down on|to|on) "),"phrend","Nada entra no meio do pacote: *look up to **him***."],
[/ (?:put|puts) (?:this|that|the|my) \w+ up with | stand (?:your|her|him|my) ?self up for /,"phrend","Nada entra no meio do pacote: *put up with **the noise***."],
[/^ with who /,"prepend","O *with* espera no fim: *Who does he not get along **with**?*"],
[new RegExp(" (?:cut|stand|stands|stood) "+OB+" (?:down on|up for) "),"phrend","Nada entra no meio do pacote: *cut down on **it***."],
[/ g[eo]t\w* (?:it|this|that) away with? /,"phrend","Nada entra no meio do pacote: *get away with **it***."],
[/ g[eo]t\w* (?:away|off|free|scot free) with $| g[eo]t\w* away (?:from|of|by|to) /,"phrthree","Se safar de algo é *get away **with** it*, com o *it* no fim."],
[/ g[eo]t\w* away $/,"phrthree","Sozinho, *got away* é “fugiu”. Se safar é *get away **with it***."],
[/ forward to (?:not )?(see|travel|meet|sleep|go|work|start|take|visit|be|read)(?= |$)/,"phrtoing","Este *to* é uma peça do pacote, então o verbo leva *-ing*: *looking forward to **seeing***."],
[/ (?:away with) (?:to )?(steal|cheat|lie)(?= |$)/,"phrtoing","Depois do pacote, o verbo leva *-ing*: *get away with **stealing***."],
[/ (?:looking|look|looked) forward (?!to )/,"phrthree","Faltou a última peça: *look forward **to***.",/ forward to /],
[/ (?:looking|look|looked) (?:for|ahead|to) (?:to )?(?:see|seeing|travel|traveling|the party|meet|meeting) /,"phrthree","O pacote é *look **forward to***.",/ forward to /],
[/ (?:am|is|are) (?:not )?(?:anxious|ansious|nervous) (?:to|for|about) /,"phrthree","*Anxious* é ansioso de preocupação. De alegria, diga *look forward to*.",/ forward to /],
[/ p[ua]ts? up (?!with )/,"phrthree","Faltou a última peça: *put up **with***.",/ put\w* up with /],
[/ (?:put|puts) (?:with|on with|down with) /,"phrthree","O pacote é *put **up with***.",/ put\w* up with /],
[/ c[ao]m\w+ up (?!with )/,"phrthree","Faltou a última peça: *come up **with***.",/ c[ao]m\w+ up with /],
[/ c[ao]m\w+ (?:with|out with|on with|in with) /,"phrthree","O pacote é *come **up with***.",/ c[ao]m\w+ up with /],
[/ ke\w+ up (?!with )/,"phrthree","Faltou a última peça: *keep up **with***.",/ keep\w* up with /],
[/ (?:keep|follow|accompany|kept) (?:with |the |my |you)/,"phrthree","Acompanhar o ritmo é *keep **up with***.",/ keep\w* up with /],
[/ (?:get|gets|got) rid (?!of )/,"phrthree","Faltou a última peça: *get rid **of***.",/ rid of /],
[/ rid (?:from|with|off) /,"phrthree","A última peça é *of*: *get rid **of***.",/ rid of /],
[/ cut\w* (?:down|back) (?!on )/,"phrthree","Faltou a última peça: *cut down **on***.",/ (?:down|back) on /],
[/ cut\w* (?:on|the|soda|salt|caffeine) /,"phrthree","Diminuir o consumo é *cut **down on***. *Cut* sozinho é cortar.",/ (?:down|back) on /],
[/ st[ao]+n?d?\w* up (?:to|by|with|her|him|the|us|yourself|me|against) /,"phrthree","Defender alguém é *stand up **for***.",/ up for /],
[/ (?:stand|stands|stood) (?:for|by|with) /,"phrthree","O pacote é *stand **up for***.",/ up for /],
[/ drop\w* out (?!of )/,"phrthree","Faltou a última peça: *drop out **of***.",/ out of /],
[/ drop\w* (?:the |out from |of |from |off )?(?:college|school|course|university) /,"phrthree","Largar os estudos é *drop **out of***.",/ out of /],
[/ m[ak]\w+ up (?!for )(?!an )/,"phrthree","Compensar é *make up **for***. Sem *for*, *make up* é inventar.",/ up for /],
[/ look\w* (?:up|upon) (?!to )/,"phrthree","Admirar é *look up **to***. *Look up* sozinho é procurar a palavra no dicionário.",/ look\w* up to /],
[/ look\w* down (?!on )/,"phrthree","Faltou a última peça: *look down **on***.",/ down on /],
[/ look\w* up to /,"w:look-down-on","*Look up to* é admirar. Menosprezar é *look **down on***.",/ look\w* down on /],
[/ look\w* down on /,"w:look-up-to","*Look down on* é menosprezar. Admirar é *look **up to***.",/ look\w* up to /],
[/ g[eo]t\w* along (?!with |well with |well$)\w+/,"phrthree","Faltou a última peça: *get along **with***.",/ along (?:well )?with /],
[/ g[eo]t\w* along (?:well )?with (?:who|whom) /,"prepend","Na pergunta, *who* vem na frente e o *with* fica no fim."],
[/ g[eo]t\w* (?:on |well |good )(?:well )?with /,"phrthree","Se dar bem com é *get **along** with*.",/ along (?:well )?with /],
[/ (?:give|gives|gave) (?:well |good )with /,"phrthree","Se dar bem com é *get **along** with*."],
[/ (?:a|an|many|some) nonsenses? | nonsenses /,"w:nonsense","*Nonsense* não se conta: sem *a* e sem plural."],
[/ resist\w* to /,"w:temptation","*Resist* vai direto, sem *to*: *resist temptation*."],
[/ (?:in|with|below|on) (?:a lot of |much )?pressure /,"w:pressure","Sob pressão é ***under** pressure*.",/ under /],
[/ happened with /,"prep","Acontecer **com** alguém é *happen **to***.",/ happened to /]
],
friend:`junk|trash|*Trash* é o lixo da lixeira. Tralha guardada é *junk*.
junk|garbage|*Garbage* é o lixo da lixeira. Tralha guardada é *junk*.
soda|refrigerant|*Refrigerant* é o gás da geladeira. O refrigerante é *soda*.
soda|soft drink|*Soft drink* também existe. Aqui o curso usa *soda*.
groceries|purchases|*Purchases* são compras em geral. As de mercado são *groceries*.
groceries|shopping|*Shopping* é o ato de comprar. O que vem na sacola é *groceries*.
gasoline|petrol|*Petrol* é do inglês britânico. Nos Estados Unidos é *gasoline* ou *gas*.
workload|charge|*Charge* é cobrar ou carregar a bateria. A carga de trabalho é *workload*.
bully|brave|*Brave* é corajoso. O valentão que maltrata os outros é *bully*.
nonsense|bullshit|Essa é palavrão. No dia a dia, diga *nonsense*.
pressure|pression|Em inglês é *pressure*.
routine|rotine|Escreve-se com *ou*: *routine*.
temptation|tentation|Em inglês é com *mp*: *temptation*.
caffeine|coffee|*Coffee* é a bebida. O que tira o sono é *caffeine*.`,
same:`cut back on => cut down on
get along well with => get along with
gets along well with => gets along with`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"31",title:"Aguentar, bolar, não ver a hora",sub:"put up with, come up with, look forward to",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
