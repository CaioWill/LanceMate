/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 19: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Você sabe onde fica o metrô?|metrô = subway|Do you know where the subway {is|station is}?
A|Você poderia me dizer quanto custa?|custar = cost|{Could|Can|Would} you {|please }tell me {how much it costs|what it costs|how much it is}?
A|Eu não sei onde fica a saída.|saída = exit|I do not know where the exit is.
A|Eu queria saber se ela vem.|eu queria saber, aqui = I wonder|I wonder {if|whether} she {is coming|will come|is going to come}.
A|Você poderia repetir o endereço?|endereço = address|{Could|Can|Would} you {|please }repeat the address{|, please}?
A|Você sabe que horas são?||Do you know what time it is?
A|Com licença, você poderia me explicar o caminho?|com licença = excuse me; explicar o caminho = give directions|Excuse me, {could|can|would} you give me {|some }directions?
A|Você sabe se tem uma saída aqui perto?|aqui perto = nearby|Do you know {if|whether} there is an exit {nearby|near here|around here}?
A|Você poderia me dizer onde fica o banheiro?|banheiro público = restroom|{Could|Can|Would} you {|please }tell me where the {restroom|bathroom|toilet} is?
A|Você se lembra de como a praça se chama?|praça = square; se chamar = be called|Do you remember what {the square is called|the name of the square is|the square's name is}?
A|Nós não sabemos por que o elevador parou.|elevador = elevator|We do not know why the elevator {stopped|has stopped}.
A|Você se importaria de esperar no saguão?|importar-se = mind; saguão = lobby|Would you mind waiting in the lobby?
A|Você sabe quanto é a passagem?|passagem, o preço = fare|Do you know how much the {fare|ticket} {is|costs}?
A|Eu me pergunto quem é aquele turista.|eu me pergunto = I wonder|I wonder who that tourist is.
A|Você poderia me dizer como chegar ao centro?|centro = downtown|{Could|Can|Would} you {|please }tell me how to {get|go} {downtown|to downtown|to the city center}?
A|Me diga se eu devo virar ou seguir reto.|dever, aqui = should; seguir reto = go straight|Tell me {if|whether} I should turn or {go|keep going} straight.
A|Você sabe quanto custam estes mapas?||Do you know how much {these maps cost|these maps are}?
A|Ela não sabe se a guia fala português.|guia, a pessoa = guide|She does not know {if|whether} the guide speaks Portuguese.
A|Nós gostaríamos de fazer uma reserva.|fazer, aqui = make|We would like to make a reservation.
A|Você sabe de qual plataforma o trem sai?|plataforma = platform; de = from|Do you know {which|what} platform the train leaves from?
B|Siga reto.|siga, aqui = go; reto = straight|{Go|Keep|Keep going|Walk} straight{| ahead}.
B|Qual é o seu endereço?||What is your address?
B|A passagem de metrô é barata.|passagem, o preço = fare|{The|} subway {fare is|ticket is|fares are|tickets are} {cheap|inexpensive}.
B|Onde fica a entrada?|entrada = entrance|Where is the entrance?
B|Quanto é a passagem de ônibus?|passagem, o preço = fare|How much {is the bus {fare|ticket}|does the bus {fare|ticket} cost}?
B|O hotel fica a dois quarteirões daqui.|quarteirão = block; daqui, aqui = away|The hotel is two blocks {away|from here|away from here}.
B|Não atravesse aqui! Use a faixa.|atravessar = cross; faixa de pedestres = crosswalk|Do not cross here! Use the crosswalk.
B|Os turistas estão perdidos.||The tourists are lost.
B|A recepcionista foi muito educada.||The receptionist was very polite.
B|Tem uma farmácia aqui perto?|aqui perto = nearby|Is there a {pharmacy|drugstore} {nearby|near here|around here|close by}?
B|Você tem o horário dos trens?|a lista de horários = schedule|Do you have the {train schedule|schedule {for|of} the trains}?
B|As crianças estão brincando na calçada.|calçada = sidewalk|The children are playing on the sidewalk.
B|O elevador está quebrado.||The elevator is {broken|not working|out of order}.
B|Eu preciso de informações.||I need {|some }information.
B|Nós moramos no centro.||We live {downtown|in the city center}.
B|A praça é linda à noite.||The square is {beautiful|lovely|gorgeous} at night.
B|Este banheiro não está limpo.|banheiro público = restroom|This {restroom|bathroom|toilet} is not clean.
B|Você pode me explicar o caminho?|explicar o caminho = give directions|{Can|Could} you give me {|some }directions?
B|Quanto custam estas luvas?||How much {do these gloves cost|are these gloves}?
B|A nossa guia não chegou.||Our guide {has not arrived|did not arrive|has not come|did not come|is not here yet}.
C|Com licença, você sabe onde fica a entrada do metrô?|com licença = excuse me|Excuse me, do you know where the {subway entrance|subway station entrance|entrance {to|of} the subway} is?
C|A recepcionista quer saber se nós temos reserva.||The receptionist wants to know {if|whether} we have a reservation.
C|Você poderia me dizer se tem um banheiro neste andar?|andar = floor|{Could|Can|Would} you {|please }tell me {if|whether} there is a {restroom|bathroom|toilet} on this floor?
C|Vire à direita na praça e ande dois quarteirões.||Turn right at the square and walk {|for }two blocks.
C|Eu não faço ideia de onde fica a entrada.|não faço ideia = have no idea|I have no idea where the entrance is.
C|O mapa mostra todas as saídas.||The map shows {{all the|all of the} exits|every exit}.
C|A recepcionista está te esperando no saguão.||The receptionist is waiting for you in the lobby.
C|Você sabe quantos quarteirões nós andamos?|passado|Do you know how many blocks we {walked|have walked}?
C|Siga reto e atravesse na faixa.||{Go|Keep going|Walk} straight {|ahead }and cross {at|on|in|using} the crosswalk.
C|Os ônibus para o centro saem da plataforma três.|sair = leave; para o centro, aqui = to downtown|{The buses|Buses} {|going |that go }{to downtown|downtown|to the city center} leave from platform three.
C|A calçada é estreita demais para duas pessoas.|estreita demais = too narrow|The sidewalk is too narrow for two people.
C|O horário não mostra a plataforma.|a lista de horários = schedule|The schedule does not show the platform.
C|A guia nos deu informações sobre a cidade.||The guide gave us {|some }information about the {city|town}.
C|Ela me deu o endereço, mas não explicou o caminho.|explicar o caminho = give … directions|She gave me the address, but she did not give me {|any }directions.
C|O elevador fica no fim do saguão.|no fim de = at the end of|The elevator is at the end of the lobby.
C|Você poderia me dar mais informações sobre o horário?||{Could|Can|Would} you {|please }give me {more|some more} information {about|on} the schedule?
C|A reserva está no nome da minha irmã.|no nome de = under … name|The reservation is {under|in} my sister's name.
C|Tem uma faixa aqui perto?|faixa de pedestres = crosswalk|Is there a crosswalk {nearby|near here|around here|close by}?
C|Eu me pergunto para onde vão todos estes turistas.||I wonder where all {these|of these} tourists {are going|go}.
C|Ninguém sabe por que a calçada está molhada.||{Nobody|No one} knows why the sidewalk is wet.
D|A recepcionista perguntou se eu tinha reserva.||The receptionist asked {|me }{if|whether} I had a reservation.
D|Quando nós chegamos à plataforma, o trem já tinha saído.||When we {got to|arrived at|reached} the platform, the train had already left.
D|Eu estou esperando no saguão há meia hora.|meia hora = half an hour|I have been waiting in the lobby for {half an hour|thirty minutes}.
D|O turista cuja mala sumiu está nervoso.|sumir = disappear; nervoso = nervous|The tourist whose {suitcase|bag|luggage} disappeared is nervous.
D|Ela odeia pegar o metrô de manhã.||She hates {taking|to take} the subway in the morning.
D|Se você seguir reto, vai ver a praça.||If you go straight{| ahead}, you {will|are going to} see the square.
D|O elevador foi consertado ontem.||The elevator was {fixed|repaired} yesterday.
D|Nós pegamos a saída errada.||We took the wrong exit.
D|Esta calçada é mais larga que a rua.|larga = wide|This sidewalk is wider than the street.
D|Você deveria usar a faixa.||You should use the crosswalk.
D|A passagem costumava ser mais barata.|costumava = used to|The {fare|ticket} used to be cheaper.
D|O guia que nos ajudou era muito paciente.||The guide {who|that} helped us was very patient.
D|Se eu soubesse o endereço, eu te diria.|dizer, aqui = tell|If I knew the address, I would tell you.
D|Nós não conseguimos achar a entrada.|não conseguimos = could not|We {could not|were not able to} find the entrance.
D|Você já se perdeu no centro?|alguma vez na vida; perder-se = get lost|Have you ever {gotten|got|been} lost downtown?
D|Eles moram a três quarteirões da escola.||They live three blocks {from|away from} {the|} school.
D|Quanto custou a sua bicicleta?||How much {did your {bicycle|bike} cost|was your {bicycle|bike}}?
D|O banheiro fica entre o elevador e a escada.|escada, aqui = stairs|The {restroom|bathroom|toilet} is between the elevator and the stairs.
D|O horário mudou, o que foi um problema.||The schedule {changed|has changed}, which was a problem.
D|Um restaurante novo abriu aqui perto.||A new restaurant {opened|has opened} {nearby|near here|around here|close by}.
E|Você poderia falar mais devagar?|devagar = slowly|{Could|Can|Would} you {|please }{speak|talk} {more slowly|slower}?
E|Eu não me lembro de onde estacionei.|estacionar = park|I do not remember where I parked{| the car| my car}.
E|Você sabe quem ganhou o jogo?||Do you know who won the {game|match}?
E|Eu gostaria de um copo de água, por favor.||{I would like|I'd like} a glass of water, please.
E|Você poderia tirar uma foto nossa?|nossa, aqui = of us|{Could|Can|Would} you {|please }take a {picture|photo} of us?
E|Eu me pergunto o que tem nesta caixa.||I wonder what is {in|inside} this box.
E|Ela não me disse quando vai voltar.||She did not tell me when she {will|is going to|would} {come back|be back|return}.
E|Posso te fazer uma pergunta?||{Can|May|Could} I ask {you a question|a question}?
E|Você se importaria de fechar a janela?||Would you mind {closing|shutting} the window?
E|Você sabe como se diz isto em inglês?||Do you know how {to say|you say} {this|that} in English?
E|Eu esqueci o que eu ia dizer.||I forgot what I was going to say.
E|Me mostre como isto funciona.||Show me how {this|it} works.
E|Você poderia me trazer a conta, por favor?|conta do restaurante = check|{Could|Can|Would} you {bring me the {check|bill}, please|please bring me the {check|bill}}?
E|Ninguém sabia o que fazer.||{Nobody|No one} knew what to do.
E|Você sabe se ainda tem ingressos disponíveis?|ainda = still; disponíveis = available|Do you know {if|whether} {there are still {|any }tickets available|there are still {|any }tickets|there are {|any }tickets left|they still have {|any }tickets|there are {|any }tickets still {left|available}}?
E|Eu não tenho certeza se isto está certo.|ter certeza = be sure|I am not sure {if|whether} this is {right|correct}.
E|As suas indicações foram perfeitas.|indicações do caminho = directions; perfeitas = perfect|Your directions were perfect.
E|Com licença, este lugar está ocupado?|ocupado, aqui = taken|Excuse me, is {this seat taken|anyone sitting here|somebody sitting here}?
E|Eu adoraria saber como você fez isto!||I would love to know how you {did|made} {this|that|it}!
E|Muito obrigado pela informação.||{Thank you very much|Thank you so much|Thanks a lot|Many thanks} for the information.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["wonder","perguntar-se, querer saber","I wonder why",/\bwonder(s|ed|ing)?\b/,"É pensar numa pergunta. Fazer a pergunta a alguém é *ask*."],
["directions","indicações do caminho","give directions",/\bdirections?\b/],
["address","endereço","write your address",/\baddress(es)?\b/,"Tem dois *d* e dois *s*."],
["block","quarteirão","two blocks away",/\bblocks?\b/],
["downtown","centro da cidade","live downtown",/\bdowntown\b/,"Não leva *in* nem *to*: *I live downtown*, *go downtown*."],
["square","praça","the town square",/\bsquares?\b/,"Também é o quadrado."],
["crosswalk","faixa de pedestres","use the crosswalk",/\bcrosswalks?\b/],
["sidewalk","calçada","a wide sidewalk",/\bsidewalks?\b/],
["subway","metrô","take the subway",/\bsubways?\b/],
["platform","plataforma","platform three",/\bplatforms?\b/],
["schedule","horário, programação","the bus schedule",/\bschedules?\b/,"É a lista de horários. A hora do relógio é *time*."],
["fare","preço da passagem","pay the bus fare",/\bfares?\b/,"É o preço. O papel ou o cartão é *ticket*."],
["entrance","entrada","the main entrance",/\bentrances?\b/],
["exit","saída","the emergency exit",/\bexits?\b/,"Parece “êxito”, mas êxito é *success*."],
["restroom","banheiro público","a clean restroom",/\brestrooms?\b/,"Em casa, é *bathroom*."],
["elevator","elevador","take the elevator",/\belevators?\b/],
["lobby","saguão","the hotel lobby",/\blobb(y|ies)\b/],
["receptionist","recepcionista","ask the receptionist",/\breceptionists?\b/],
["reservation","reserva","make a reservation",/\breservations?\b/],
["tourist","turista","a lost tourist",/\btourists?\b/],
["guide","guia","a tour guide",/\bguides?\b/],
["information","informação","ask for information",/\binformation\b/,"Não tem plural nem *an*: *some information*."],
["cost","custar, custo","How much does it cost?",/\bcosts?\b/,"O passado é igual: *it cost ten dollars*."],
["nearby","aqui perto, por perto","a hotel nearby",/\bnearby\b/],
["straight","reto","go straight",/\bstraight\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Você sabe onde fica o banco?” Como você diria?",["Do you know where is the bank?","Do you know where the bank is?","Do you know where the bank?"],1,"A pergunta já está em *Do you know*. O resto anda na ordem comum. Errar neste passo não conta."]}],
[{r:[["*Where **is** the bank?*","Pergunta direta."],["*Do you know where the bank **is**?*","Pergunta educada."],["*Could you tell me where the bank **is**?*","Mais educada ainda."]]},
 {q:["d1","Na pergunta educada, onde vai o *is*?",["No fim, depois de *the bank*","Logo depois de *where*"],0,"A inversão acontece uma vez só, no começo: *Do you know…*"]},
 {q:["d2","“Where **does** she live?” vira “Do you know where she **lives**?”. O que sumiu?",["*she*","*does*"],1,"O *does* some, e o *-s* volta para o verbo: *lives*."]}],
[{t:"Para perguntar com educação, comece com *Do you know*, *Could you tell me* ou *I wonder*. O que vem depois segue a **ordem comum**: pessoa, depois verbo."},
 {r:[["*What time **is it**?*","*Do you know what time **it is**?*"],["*How much **does it cost**?*","*Could you tell me how much **it costs**?*"],["*Why **did he leave**?*","*I wonder why **he left**.*"]]},
 {h:"Pergunta de sim ou não"},{r:[["*Is it open?*","*Do you know **if** it is open?*"],["*Does she speak English?*","*I wonder **if** she speaks English.*"]]},
 {h:"Pedidos com educação"},{r:[["você poderia…?","***Could you** help me?*"],["você se importaria de…?","***Would you mind** wait**ing**?*"],["eu gostaria de…","***I would like** to make a reservation.*"]]}],
[{r:[["*Do you know where she **lives**?*","Não *where does she live*.","Depois de *Do you know*, não tem outro *do*."],["*I don’t know what time **it is**.*","Não *what time is it*.","A ordem é comum, mesmo sem ponto de interrogação."],["*Could you tell me **if** it is open?*","Não *tell me it is open*.","“Se” é *if*. Sem ele, a pergunta some."],["*Could you **help** me?*","Não *Could you to help me*.","Depois de *could*, o verbo vem puro."]]}],
[],
[{r:[["Pergunta direta","*Where is it? What does it cost?*"],["Pergunta educada, ordem comum","*Do you know where **it is**? … what **it costs**?*"],["Pergunta de sim ou não","*Do you know **if**…*"],["Pedido","*Could you… · Would you mind …-ing*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"indirect",q:"Qual está certa?",f:"",o:["Do you know what time it is?","Do you know what time is it?","Do you know what time is?"],a:0,why:"Depois de *Do you know*, a ordem é comum: *it is*."},
{p:"indirect",q:"“Você poderia me dizer onde ela mora?” Complete:",f:"Could you tell me where ___?",o:["does she live","she lives","she live"],a:1,why:"O *does* some, e o *-s* volta para o verbo."},
{p:"indif",q:"“Você sabe se tem um banco aqui perto?” Complete:",f:"Do you know ___ there is a bank nearby?",o:["that","so","if"],a:2,why:"“Se” numa pergunta é *if*."},
{p:"couldyou",q:"“Você poderia repetir?” Complete:",f:"Could you ___ that?",o:["to repeat","repeat","repeating"],a:1,why:"Depois de *could*, o verbo vem puro."},
{p:"couldyou",q:"“Você se importaria de esperar?” Complete:",f:"Would you mind ___?",o:["waiting","to wait","wait"],a:0,why:"*Mind* pede *-ing*."},
{p:"w:information",q:"“Eu preciso de informações.” Qual está certa?",f:"",o:["I need informations.","I need an information.","I need some information."],a:2,why:"*Information* não tem plural nem *an*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
indirect|Você sabe onde ela mora?||Do you know where she lives?
indirect|Eu não sei quem é ele.||I do not know who he is.
indirect|Você poderia me dizer que horas são?||{Could|Can|Would} you {|please }tell me what time it is?
indirect|Eu me pergunto por que ele saiu.|sair = leave|I wonder why he left.
indif|Você sabe se o banco está aberto?||Do you know {if|whether} the bank is open?
indif|Eu queria saber se ela gosta de peixe.|eu queria saber, aqui = I wonder|I wonder {if|whether} she likes fish.
indif|Você poderia me dizer se tem um hotel aqui perto?|aqui perto = nearby|{Could|Can|Would} you {|please }tell me {if|whether} there is a hotel {nearby|near here|around here|close by}?
indif|Eu não sei se eles fumam.|fumar = smoke|I do not know {if|whether} they smoke.
couldyou|Você poderia abrir a porta?||{Could|Can|Would} you {|please }open the door{|, please}?
couldyou|Você poderia me emprestar uma caneta?|emprestar = lend|{Could|Can|Would} you {|please }lend me a pen{|, please}?
couldyou|Você se importaria de falar mais baixo?|falar mais baixo = speak quietly|Would you mind {speaking|talking} {more quietly|quietly}?
couldyou|Eu gostaria de falar com a guia.||I would like to {speak|talk} {to|with} the guide.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|indirect|Você sabe onde é?|Do you know where it is?|Do you know where he is?|Do you know where this is?|*Where it is* se junta: “uérirís”. Em *he is*, há um sopro no *h*.
L|Você poderia me ajudar?||Could you help me?#*Could you* vira “cúdju”, uma palavra só.
L|Você sabe que horas eles saem?|sair = leave|Do you know what time they leave?#*What time* se junta: “uattáim”, com um *t* só.
H|w:fare|Quanto é a passagem?|How much is the fare?|How much is the food?|How much is the fur?|*Fare* soa “fér”. *Food* tem “u” comprido: “fúud”.
L|Você se importaria de esperar?||Would you mind waiting?#*Would you* vira “uúdju”, com som de “dj”.
L|Vire à direita e siga reto.|siga, aqui = go|Turn right and go straight.#*Straight* soa “strêit”: o *gh* não tem som.
H|w:exit|Onde fica a saída?|Where is the exit?|Where is the entrance?|Where is the elevator?|*Exit* é curtinho: “ÉGzit”. As outras duas são mais longas.
L|Fica a três quarteirões daqui.|comece com It; daqui, aqui = away|It is three blocks away.#Em *blocks away*, o *s* gruda no *a*: “blóksauêi”.
H|w:subway|Pegue o metrô.|Take the subway.|Take the sidewalk.|Take this away.|A força de *subway* está em *sub*: “SÂBuei”.
L|Eu me pergunto se ele vem.||I wonder {if|whether} he {is coming|will come|is going to come}.#*Wonder if* se junta: “uândârif”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Could You Tell Me…?",art:"pianoman",news:[["suit","terno"],["piano player","pianista"],["at last","finalmente"]],
G:{ivo:["Ivo","nome do pianista"],alba:["Alba","nome da senhora que cuida do teatro"],theater:["theater","teatro"],said:["say","dizer"],asked:["ask","perguntar"],excuse:["excuse me","com licença"],film:["film","filme"],everybody:["everybody","todo mundo"],
nobody:["nobody","ninguém"],answered:["answer","responder"],suit:["suit","terno"],wall:["wall","parede"],smiled:["smile","sorrir"],white:["white","branco"],late:["late","atrasado"],played:["play","tocar"],player:["piano player","pianista"],piano:["piano","piano"],stage:["stage","palco"],mind:["mind","importar-se"],led:["lead","levar"],name:["name","nome"],still:["still","ainda"],works:["work","trabalhar"]},
text:[
[["An old man in a white suit was standing on the platform.","Um senhor de terno branco estava em pé na plataforma."],["“Excuse me,” he asked Theo. “Could you tell me where the old theater is?”","“Com licença”, ele perguntou a Theo. “Você poderia me dizer onde fica o velho teatro?”"],["“Go straight for two blocks and turn left at the square,” said Theo.","“Siga reto por dois quarteirões e vire à esquerda na praça”, disse Theo."]],
[["The man walked slowly, because he was looking at everything.","O homem andou devagar, porque estava olhando tudo."],["At the entrance, he asked Nina another question.","Na entrada, ele fez outra pergunta a Nina."],["“Do you know if a woman called Alba still works here?”","“Você sabe se uma mulher chamada Alba ainda trabalha aqui?”"]],
[["“She does,” said Nina. “May I ask who you are?”","“Trabalha”, disse Nina. “Posso perguntar quem é o senhor?”"],["“My name is on your wall,” he said. “I am Ivo, the piano player.”","“O meu nome está na parede de vocês”, disse ele. “Eu sou o Ivo, o pianista.”"],["Nina took him to the stage and called Alba.","Nina o levou até o palco e chamou Alba."]],
[["Alba looked at him for a long time.","Alba olhou para ele por muito tempo."],["“I wonder why it took you forty years to come back,” she said at last.","“Eu me pergunto por que você levou quarenta anos para voltar”, disse ela, finalmente."],["Ivo smiled and sat down at the old piano.","Ivo sorriu e se sentou ao velho piano."],["“Would you mind singing?” he asked.","“Você se importaria de cantar?”, perguntou ele."]]],
ask:[
{q:"What did the man want to know first?",o:["Where the theater was.","When the train left.","How much the ticket cost."],p:"indirect",why:"*Could you tell me where the old theater is?*"},
{q:"Who is Ivo?",o:["The man who played the piano there.","A tourist who got lost.","The new receptionist."],p:"w:tourist",why:"*I am Ivo, the piano player.* O nome dele está na parede do teatro."},
{q:"What did Ivo ask Alba to do?",o:["Sing.","Sit down.","Play the piano."],p:"couldyou",why:"*“Would you mind singing?” he asked.*"}],
write:{q:"What did Ivo ask Nina?",start:"He asked if",pt:"Ele perguntou se Alba ainda trabalhava lá.",nota:"",en:"{He|Ivo|The man|The old man} asked {|her |Nina }{if|whether} {Alba|a woman called Alba} still worked {there|here}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"19",title:"Você sabe onde fica…?",sub:"Do you know where it is?",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
