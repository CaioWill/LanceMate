/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 28: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Até sexta, eu vou ter terminado.|até, com prazo = by; vou ter terminado = will have finished|{By Friday, I will have finished|I will have finished by Friday}.
A|Amanhã a esta hora, eu vou estar voando.|a esta hora, amanhã = this time tomorrow|{This time tomorrow, I will be flying|At this time tomorrow, I will be flying|I will be flying {|at }this time tomorrow}.
A|Quando você chegar, nós já vamos ter saído.|quando, com ideia de prazo = by the time|{By the time|When} you {arrive|get here|get there}, we will have {already |}left.
A|Ela não vai ter completado o curso até segunda.|curso = course|{She will not have {completed|finished} the course by Monday|By Monday, she will not have {completed|finished} the course}.
A|O que você vai estar fazendo às dez?||What will you be doing at ten{| o'clock}?
A|Em uma década, os robôs vão ter mudado tudo.|em, daqui a = in|{In {a decade|ten years}, robots will have changed everything|Robots will have changed everything in {a decade|ten years}}.
A|Eu vou estar trabalhando no sábado.||{I will be working on Saturday|On Saturday, I will be working}.
A|Você vai ter economizado o suficiente até o ano que vem?|economizar = save|Will you have saved enough{| money} by next year?
A|Não ligue às oito, porque nós vamos estar jantando.|jantar, no verbo = have dinner|Do not call at eight because we will be {having|eating} dinner.
A|Até o fim do século, o clima do planeta vai ter mudado.||By the end of the century, {the planet's climate|the climate of the planet} will have changed.
A|Os médicos preveem que ele vai estar andando dentro de um mês.|dentro de, em menos de = within|{The doctors|Doctors} predict {|that }he will be walking within {a|one} month.
A|Até maio, nós vamos ter pagado o financiamento da casa.|financiamento da casa = mortgage|{By May, we will have paid {|off }{the|our} mortgage|We will have paid {|off }{the|our} mortgage by May}.
A|Daqui a uma década, nós não vamos estar usando estes aparelhos.|aparelho = device|{{In a decade|A decade from now|In ten years}, we will not be using these devices|We will not be using these devices {in a decade|a decade from now|in ten years}}.
A|Até lá, eu vou ter esquecido.|até lá, no tempo = by then|{By then, I will have forgotten{| it}|I will have forgotten{| it} by then}.
A|Quantas pessoas vão ter chegado até as nove?||How many people will have {arrived|shown up|come} by nine{| o'clock}?
A|Quando ela se aposentar, vai ter trabalhado quarenta anos.|quando, com ideia de prazo = by the time|{By the time|When} she retires, she will have worked {|for }{forty|40} years.
A|À meia-noite, todo mundo vai estar dançando.||{At midnight, {everyone|everybody} will be dancing|{Everyone|Everybody} will be dancing at midnight}.
A|O foguete já vai ter sido lançado até domingo.|foguete = rocket; lançar = launch|{The rocket will have {already |}been launched by Sunday|By Sunday, the rocket will have {already |}been launched}.
A|Quem vai estar cuidando das crianças?||Who will be {taking care of|looking after} the {kids|children}?
A|Até o almoço, nós vamos ter completado metade da viagem.||{By {lunch|lunchtime}, we will have {completed|finished} {half of|half} the {trip|journey}|We will have {completed|finished} {half of|half} the {trip|journey} by {lunch|lunchtime}}.
B|Qual é o seu objetivo?|objetivo, meta = goal|What is your goal?
B|O financiamento da casa é caro.||{{The|My|Our} mortgage{| on the house}|The house mortgage|The home mortgage} is {expensive|high}.
B|A nossa geração é diferente.||Our generation is different.
B|Este carro é elétrico.||This {car is electric|is an electric car}.
B|O preço vai aumentar.|aumentar = increase|The price {will|is going to} {increase|go up|rise}.
B|As vendas diminuíram.|diminuir = decrease|{Sales|The sales} {have decreased|decreased|went down|have gone down|fell|have fallen|dropped|have dropped}.
B|Ninguém pode prever o futuro.||{Nobody|No one} can {predict|foresee} the future.
B|O programa novo é lento.|programa de computador = software|The new software is slow.
B|A Terra é um planeta pequeno.|a Terra = Earth|{Earth|The Earth} is a small planet.
B|O sol é uma fonte de energia.||The sun is {a source of energy|an energy source}.
B|O clima está mudando.|clima do planeta = climate|The climate is changing.
B|Ela usou as economias para pagar o financiamento da casa.|economias = savings|She used her savings to pay {|off |for }the mortgage.
B|Eu não tenho energia hoje.||I {do not have {|any }energy|have no energy} today.
B|No fim das contas, ele aceitou.|no fim, depois de muito tempo = eventually|{Eventually, he accepted|He eventually {accepted|agreed}|In the end, he accepted}{| it}.
B|Tomara que não chova.|tomara que = hopefully|{Hopefully,|I hope} it {will not|does not} rain.
B|O robô limpa o chão.||The robot {cleans|is cleaning} the {floor|floors}.
B|Este aparelho não funciona.||This device {does not work|is not working}.
B|Responda dentro de dois dias.|dentro de, em menos de = within|{Reply|Answer} within two days.
B|Quando eles vão lançar o celular novo?||When {will they|are they going to} {launch|release} the new {phone|cell phone|cellphone}?
B|Eu alcancei o meu objetivo.|alcançar um objetivo = achieve|I {achieved|have achieved|reached|have reached} my goal.
C|A tecnologia muda a cada década.||Technology changes every {decade|ten years}.
C|O rio é a nossa única fonte de água.||The river is our only {source of water|water source}.
C|A próxima geração vai alcançar mais.||The next generation {will|is going to} achieve more.
C|Os jovens desta geração adoram tecnologia.||{The young people|Young people} {of|in|from} this generation love technology.
C|O futuro é elétrico.||The future is electric.
C|Eles completaram o projeto dentro de um ano.|dentro de = within|They {completed|finished} the project within {a|one} year.
C|O crescimento rápido aumenta a poluição.||{Fast|Quick|Rapid} growth increases pollution.
C|Houve uma diminuição do crescimento.|diminuição de = decrease in|There {was|has been} a {decrease|drop} in growth.
C|Os ônibus elétricos são silenciosos.||{Electric buses|The electric buses} are {quiet|silent}.
C|A empresa lançou um aparelho para cegos.|cego = blind|The company {launched|has launched|released|has released} a device for {the blind|blind people}.
C|De qual planeta você é?||{What|Which} planet are you from?
C|O crescimento da cidade diminuiu.||{The city's growth|The growth of the city} {has decreased|decreased|has slowed|slowed}{| down}.
C|A tecnologia nova usa menos energia.||The new technology uses less {energy|power}.
C|As minhas economias estão no banco.||My savings are in the bank.
C|Tomara que as nossas economias aumentem.||{Hopefully,|I hope} our savings {will increase|increase|will grow|grow}.
C|Eu não acredito nesta fonte.|acreditar em = trust ou believe, sem palavrinha|I do not {trust|believe} this source.
C|Tomara que o robô não quebre.||{Hopefully,|I hope} the robot {will not|does not} break{| down}.
C|O programa prevê o clima do futuro.|programa de computador = software|The software predicts the {climate of the future|future climate}.
C|No fim, eles alcançaram o objetivo.|no fim, depois de muito tempo = eventually|{{Eventually|In the end}, they {achieved|reached} {the|their} goal|They eventually {achieved|reached} {the|their} goal}.
C|Mais cedo ou mais tarde, o programa vai ser substituído.|mais cedo ou mais tarde = eventually; substituir = replace|{Eventually, the software will be replaced|The software will eventually be replaced|{Sooner or later}, the software will be replaced}.
D|Se eu tivesse um robô, não lavaria a louça.||If I had a robot, I would not {wash|do} the dishes.
D|O aparelho que eu comprei já quebrou.||The device {|that |which }I bought {has already broken|already broke|is already broken}{| down}.
D|Ela não desistiu até alcançar o objetivo dela.|até acontecer = until|She did not give up until she {achieved|reached|had achieved|had reached} her goal.
D|Eles sugeriram lançar o programa em maio.|programa de computador = software|They suggested {launching|releasing|{|that }we launch} the software in May.
D|Dizem que o clima está mudando rápido demais.|dizem que, aqui = they say|{{They say|People say|It is said} {|that }the climate is changing too {fast|quickly}|The climate is said to be changing too {fast|quickly}}.
D|Se a tecnologia não existisse, como nós trabalharíamos?||{If technology did not exist, how would we work|How would we work if technology did not exist}?
D|O financiamento da casa deve ter sido recusado.||The mortgage must have been {refused|denied|rejected|turned down}.
D|Embora eu ganhe mais, as minhas economias diminuíram.||{Although|Even though|Though} I {earn|make} more, my savings {have decreased|decreased|have gone down|went down}.
D|Eu queria que o meu carro fosse elétrico.|queria, aqui = I wish|I wish {|that }my car {were|was} electric.
D|Ele admitiu que a fonte estava errada.||He admitted {|that }the source was wrong.
D|A minha geração cresceu sem internet.||My generation grew up without {the |}internet.
D|O crescimento deveria ter sido previsto.||The growth should have been {predicted|foreseen}.
D|Você sabe quantos planetas existem?||Do you know how many planets {there are|exist}?
D|O trabalho está quase completo.||The {work|job} is almost {complete|completed|done|finished}.
D|Os preços estão aumentando há uma década.||{Prices|The prices} have been {increasing|rising|going up} for a decade.
D|No fim, ela o perdoou.|no fim, depois de muito tempo = eventually|{{Eventually|In the end}, she forgave him|She eventually forgave him}.
D|Eu não me preocupo com o futuro.||I do not worry {|too much }about the future.
D|O relatório precisa ser entregue dentro de uma semana.|relatório = report; entregar = deliver|The report {must|has to|needs to} be {delivered|handed in|turned in} within {a|one} week.
D|Tomara que eles tenham ouvido a gente.||{Hopefully,|I hope} they {heard|have heard} us.
D|Eu gastei toda a minha energia no jardim.|gastar, usar = use|I {used|spent|used up} all {|of }my energy in the {garden|yard}.
E|Eu vou estar pensando em você.||I will be thinking {about|of} you.
E|Daqui a um ano, você vai rir disso.||{{In a year|A year from now}, you {will be laughing|will laugh|are going to laugh} {about|at} {this|that|it}|You {will be laughing|will laugh|are going to laugh} {about|at} {this|that|it} {in a year|a year from now}}.
E|Onde você se vê daqui a cinco anos?|você se vê = see yourself|Where do you see yourself {in five years|five years from now}?
E|Eu te aviso até quinta.|avisar = let you know|I will let you know by {Thursday|this Thursday}.
E|Você vai usar o carro hoje à noite?||{Will you be using|Are you going to use|Will you use|Are you using} the car tonight?
E|Nós vamos estar te esperando.||We will be {waiting for|expecting} you.
E|A que horas você vai ter terminado?||{What time|When|By what time} will you {have finished|be finished|be done}?
E|Eu ainda não decidi o que fazer.||I {have not decided what to do yet|still have not decided what to do|have not decided yet what to do|have not yet decided what to do}.
E|Não deixe para a última hora.|a última hora = the last minute|Do not leave it {until|to|till|for} the last minute.
E|Você vai estar em casa à tarde?||Will you be {at |}home in the afternoon?
E|As coisas mudam.||Things change.
E|Eu não sei o que vai acontecer.||I do not know what {will|is going to} happen.
E|Eu só acredito no que vejo.||I only believe {|in }what I {see|can see}.
E|Ela sempre quis morar no exterior.||She {has always|always} wanted to live {abroad|overseas}.
E|Este problema não vai se resolver sozinho.|sozinho, aqui = itself|This problem {will not|is not going to} {solve|fix} itself.
E|Vale a pena esperar.|valer a pena = be worth|It is worth {waiting{| for}|the wait}.
E|Quem vai pagar por isso?||Who {will|is going to} pay for {this|it|that}?
E|Eu prefiro viver no presente.|o presente = the present|I {prefer {living|to live}|would rather live} in the present.
E|Você tem planos para o fim de semana?||Do you have {|any }plans for {the|this} weekend?
E|Nós ainda temos muito trabalho pela frente.|pela frente = ahead of us|We still have {a lot of|lots of|much} work {ahead of us|ahead|to do}.
`;

/* ---------- palavras ---------- */
const W=[
["future","futuro","in the future",/\bfutures?\b/],
["decade","década","the last decade",/\bdecades?\b/],
["generation","geração","the next generation",/\bgenerations?\b/],
["robot","robô","a small robot",/\brobots?\b/,"Soa “rôubat”."],
["technology","tecnologia","new technology",/\btechnolog(y|ies)\b/],
["software","programa de computador","new software",/\bsoftware\b/,"Sem plural e sem *a*: *some software*, e nunca *a software*.","software|programa".split("|")],
["device","aparelho","an electronic device",/\bdevices?\b/,"","dispositivo".split("|")],
["goal","objetivo, meta","set a goal",/\bgoals?\b/,"No futebol, é gol.","gol".split("|")],
["achieve","alcançar, conseguir","achieve a goal",/\bachiev(e|es|ed|ing)\b/,"Primeiro o *i*, depois o *e*: ach**ie**ve.","atingir".split("|")],
["predict","prever","predict the future",/\bpredict(s|ed|ing)?\b/],
["eventually","no fim, mais cedo ou mais tarde","eventually find the answer",/\beventually\b/,"Falso amigo: “eventualmente”, de vez em quando, é *occasionally*.","finalmente".split("|")],
["complete","completar, completo","complete the course",/\bcomplet(e|es|ed|ing)\b/,"","terminar".split("|")],
["launch","lançar, lançamento","launch a new product",/\blaunch(es|ed|ing)?\b/,"Um produto, um site ou um foguete."],
["planet","planeta","save the planet",/\bplanets?\b/],
["electric","elétrico","an electric car",/\belectric\b/],
["increase","aumentar, aumento","increase the price",/\bincreas(e|es|ed|ing)\b/,"O verbo é forte no fim: “inCRIS”. O nome, no começo: “INcris”.","subir".split("|")],
["decrease","diminuir, diminuição","decrease by half",/\bdecreas(e|es|ed|ing)\b/,"","reduzir|cair".split("|")],
["mortgage","financiamento da casa","pay the mortgage",/\bmortgages?\b/,"O *t* não soa: “mórguidj”.","hipoteca".split("|")],
["savings","economias, dinheiro guardado","use my savings",/\bsavings\b/,"","poupança".split("|")],
["energy","energia","solar energy",/\benerg(y|ies)\b/],
["climate","clima, de uma região ou do planeta","climate change",/\bclimates?\b/,"O tempo de hoje é *weather*. Soa “cláimat”."],
["growth","crescimento","fast growth",/\bgrowth\b/,"O verbo é *grow*."],
["within","dentro de, em menos de","within a week",/\bwithin\b/,"É um limite: *within a week* é no máximo uma semana."],
["hopefully","tomara que, se tudo der certo","Hopefully, it will work.",/\bhopefully\b/,"Vai na frente da frase toda.","espero que".split("|")],
["source","fonte, origem","a source of energy",/\bsources?\b/,"A fonte da praça é *fountain*."]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Hoje é terça. O trabalho acaba na quinta. “Até sexta, eu vou ter terminado.” Como diria?",["By Friday, I will finished.","By Friday, I will have finished.","Until Friday, I will finish."],1,"Você olha para trás a partir da sexta: ali, já está pronto. Errar neste passo não conta."]}],
[{r:[["*By Friday, I **will have finished**.*","Na sexta, já vai estar pronto."],["*At ten, I **will be sleeping**.*","Às dez, a ação vai estar no meio."]]},
 {q:["d1","*When you arrive, we will be having dinner.* A pessoa chega e…",["o jantar já acabou","o jantar está no meio"],1,"*Will be having*: a ação está acontecendo naquela hora."]},
 {q:["d2","*When you arrive, we will have eaten.* Sobrou jantar com todos na mesa?",["Sim","Não, eles já comeram"],1,"*Will have eaten*: antes de você chegar, já terminou."]}],
[{h:"Já vai ter acabado"},{r:[["vou ter terminado","I **will have finished**"],["não vai ter chegado","She **won’t have arrived**"],["pergunta","**Will** you **have finished**?"]]},
 {h:"Vai estar no meio"},{r:[["vou estar voando","I **will be flying**"],["pergunta","What **will** you **be doing**?"]]},
 {h:"O prazo"},{r:[["até sexta","**by** Friday"],["até lá","**by then**"],["quando você chegar","**by the time** you arrive"]]},
 {t:"Depois de *by the time*, o verbo fica no presente: *by the time you **arrive***."}],
[{r:[["*I will **have** finished.*","Não *I will finished*, nem *will has finished*.","São sempre três peças: *will*, *have* e a terceira forma."],["*I will **be** working.*","Não *I will working*.","Sem *be*, o *-ing* fica solto."],["***By** Friday*","Não *until Friday*, quando há prazo.","*Until* é ficar fazendo até lá: *I will work until Friday*."],["*By the time she **arrives***","Não *By the time she will arrive*.","Como depois de *when* e *if*."]]}],
[],
[{r:[["Pronto antes do prazo","*By Friday, I **will have finished**.*"],["No meio, naquela hora","*At ten, I **will be sleeping**.*"],["Até: prazo ou duração","***by** Friday* · ***until** Friday*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"futperf",q:"“Até junho, ela vai ter vendido a casa.” Complete:",f:"By June, she ___ the house.",o:["will sold","will be selling","will have sold"],a:2,why:"Pronto antes do prazo: *will have* + *sold*."},
{p:"futperf",q:"“Eles não vão ter comido.” Complete:",f:"They ___ eaten.",o:["won’t have","won’t be","haven’t will"],a:0,why:"O *not* gruda em *will*: *won’t have eaten*."},
{p:"futcont",q:"“Às nove, eu vou estar dirigindo.” Complete:",f:"At nine, I ___.",o:["will driving","will be driving","will have driven"],a:1,why:"Vai estar no meio da ação: *will be* + *driving*."},
{p:"bytime",q:"“Eu preciso da resposta até segunda.” Complete:",f:"I need the answer ___ Monday.",o:["until","within","by"],a:2,why:"É um prazo: *by Monday*. *Until* seria ficar fazendo algo até lá."},
{p:"bytime",q:"“Quando ela chegar, vai ser tarde.” Complete:",f:"By the time she ___, it will be late.",o:["gets here","will get here","got here"],a:0,why:"Depois de *by the time*, o verbo fica no presente."},
{p:"w:eventually",q:"“Eles discutiram por horas e, no fim, concordaram.” Complete:",f:"They argued for hours, and they ___ agreed.",o:["hopefully","eventually","actually"],a:1,why:"*Eventually* é no fim, depois de muito tempo."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
futperf|Até amanhã, ela vai ter lido a carta.||{By tomorrow, she will have read the letter|She will have read the letter by tomorrow}.
futperf|Até dezembro, eles vão ter construído a ponte.||{By December, they will have built the bridge|They will have built the bridge by December}.
futperf|Você vai ter terminado até as cinco?||Will you have finished by five?
futperf|O filme não vai ter começado.||The {movie|film} will not have {started|begun}.
futcont|Às sete, eu vou estar cozinhando.||{At seven, I will be cooking|I will be cooking at seven}.
futcont|Amanhã nós vamos estar viajando.||{Tomorrow, we will be traveling|We will be traveling tomorrow}.
futcont|Você vai estar dormindo quando eu chegar?||Will you be sleeping when I {arrive|get there|get here|get home}?
futcont|Ela não vai estar trabalhando na sexta.||She will not be working on Friday.
bytime|Eu preciso do dinheiro até quarta.|até, com prazo = by|I need the money by Wednesday.
bytime|Quando a polícia chegar, ele vai ter fugido.|fugir = run away; quando, com ideia de prazo = by the time|{By the time|When} the police {arrive|get here|get there}, he will have {run away|escaped|gotten away}.
bytime|Fique aqui até o ônibus chegar.|até acontecer = until|Stay here {until|till} the bus {arrives|comes|gets here}.
bytime|A loja fecha às seis, então chegue até as cinco e meia.|chegar aqui = get here; cinco e meia = five thirty|The {store|shop} closes at six, so {get|be} here by {five thirty|half past five}.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|futperf|Ele vai ter saído.|He will have left.|He will leave.|He will be left.|*Will have* encolhe: “uíləv”. O *left* termina seco.
L|Às nove, eu vou estar dormindo.||At nine, I will be sleeping.#*I will be* vira “áiəlbi”.
T|futcont|Pode vir a qualquer hora depois das seis. Eu vou estar no jardim, então a campainha não adianta. Dê a volta pela lateral da casa e grite bem alto. O cachorro vai latir, mas ele só quer carinho. E traga gelo, porque o nosso acabou.|You can come any time after six. I will be working in the garden, so the doorbell will not help. Walk around the side of the house and shout. The dog will make a lot of noise, but he only wants love. And bring ice, because we ran out of it.|How should the guest let the speaker know?|By calling out loudly.|By ringing the doorbell.|By sending a message.|Quem fala vai estar no jardim e não ouve a campainha: é para gritar.
L|Até lá, vai ser tarde demais.|até lá = by then|By then, it will be too late.#*It will be* vira “ítəlbi”.
T|futperf|O novo sistema de trens fica pronto em junho. A prefeitura diz que, até lá, mais de cem ônibus velhos vão ter saído das ruas. Quem mora longe vai economizar uma hora por dia. O preço da passagem não muda neste ano.|The new train system will be ready in June. The city says that, by then, more than a hundred old buses will have left the streets. People who live far away will save an hour a day. The price of the ticket will not change this year.|What is good news for people who live far away?|Their trip will be shorter.|Their ticket will be cheaper.|They will get new buses.|*Save an hour a day*: a viagem deles vai durar uma hora a menos.
H|futcont|O que você vai estar fazendo?|What will you be doing?|What were you doing?|What would you do?|*Will you be* tem três batidas antes do *doing*; *were you*, só duas.
T|w:savings|Eu tenho sessenta e quatro anos, e o meu neto me ensinou a usar o banco no celular. Agora eu vejo as minhas economias todo dia. Antes eu dormia bem. Hoje eu olho aquele número às três da manhã. Acho que vou apagar o aplicativo.|I am sixty-four, and my grandson taught me how to use the bank on my phone. Now I look at my savings every day. I used to sleep well. Today I look at that number at three in the morning. I think I am going to delete the app.|Why does the speaker want to delete the app?|It makes them worry.|It is too difficult to use.|It lost their money.|Antes a pessoa dormia bem; agora olha o número às três da manhã. O aplicativo traz preocupação.
L|Ela já vai ter saído.||She will have already left.#*Will have already* se junta: “uíləvolrédi”.
T|w:robot|O hotel tem um robô que leva as toalhas até o quarto. Ele é educado e nunca fica cansado. Ontem ele entrou no elevador errado e passou a noite na cozinha. De manhã, alguém tinha colocado um chapéu de chef nele. Agora ele trabalha lá.|The hotel has a robot that takes towels to the rooms. It is polite, and it never gets tired. Yesterday it got into the wrong elevator and spent the night in the kitchen. In the morning, somebody had put a cook’s hat on it. Now it works there.|How do the people in the hotel feel about the robot?|They like it.|They are afraid of it.|They want to sell it.|Alguém pôs um chapéu nele e o deixou ficar na cozinha: é carinho.
L|Nós vamos ter terminado até sexta.||We will have finished by Friday.#*Will have finished*: o *have* quase some.
`;

/* ---------- ler ---------- */
const STORY={title:"A Letter to the Future",art:"s28",news:[["ticking","fazendo tique-taque"],["drawing","desenho"],["envelope","envelope"],["engineer","engenheiro"],["beneath","embaixo de"],["underground","subterrâneo"],["lines","linhas"],["corner","canto"]],
G:`anyway=mesmo assim|terrible=terrível|matter=importar|accept=aceitar|workshop=oficina|notice=perceber|tess=nome da sobrinha|marco=nome do irmão de Tess|marco's=de Marco|walter=nome do tio|walter's=de Walter|okafor=sobrenome da vizinha|chicago=cidade dos Estados Unidos|hill=morro (aqui, nome da rua)|mrs=senhora|box=caixa|brown=marrom|front=da frente|ticking=tick:fazer tique-taque|blue=azul|face=mostrador, rosto|clock=relógio|note=bilhete|sunday=domingo|morning=manhã|name=nome|inside=dentro|small=pequeno|back=parte de trás|sat=sit:sentar|kitchen=cozinha|table=mesa|between=entre|spoken=speak:falar|since=desde|tool=ferramenta|dear=querido|stupid=burro|stubborn=teimoso|boy=menino, rapaz|words=word:palavra|rejected=reject:recusar|scholarship=bolsa de estudos|probably=provavelmente|married=casado|children=child:filho|gray=grisalho|hair=cabelo|turned=turn:fazer, completar (idade)|eighty=oitenta|dead=morto|hundred=cem|hundreds=centenas|watch=relógio de pulso|watches=watch:relógio de pulso|repaired=repair:consertar|every=cada|month=mês|account=conta|school=faculdade, escola|late=tarde|excuses=excuse:desculpa|love=com amor|uncle=tio|wiped=wipe:enxugar|eyes=eye:olho|bank=banco|second=segundo|older=old:velho|yellow=amarelado|folded=fold:dobrar|drawing=desenho|unfolded=unfold:desdobrar|street=rua|lines=line:linha|numbers=number:número|line=linha|thick=grosso|crossed=cross:atravessar|whole=inteiro|handwriting=letra (de quem escreve)|beneath=embaixo de|underground=subterrâneo|river=rio|stone=pedra|sand=areia|tunnel=túnel|slowly=devagar|corner=canto|signed=sign:assinar|date=data|initials=iniciais|whoever=quem quer que|h=letra H|m=letra M|forty=quarenta|houses=house:casa|fall=cair|falling=fall:cair|dig=cavar|digging=dig:cavar|under=embaixo de|angry=bravo|smell=cheirar|smelled=smell:cheirar|perfume=perfume|flowers=flower:flor|third=terceiro|left=leave:deixar`,
text:[
[["On Sunday morning, there was a brown box in front of Tess’s door.","No domingo de manhã, havia uma caixa marrom em frente à porta de Tess."],["There was no name on it, and it smelled of flowers.","Não havia nome nela, e ela cheirava a flores."],["It was ticking.","Ela fazia tique-taque."],["She had not spoken to Marco since the meeting, but she called him anyway.","Ela não falava com Marco desde a reunião, mas ligou para ele mesmo assim."],["“Bring a small tool,” she said. “The blue clock is back.”","“Traga uma ferramenta pequena”, ela disse. “O relógio azul voltou.”"]],
[["They sat at the kitchen table with the clock between them.","Eles se sentaram à mesa da cozinha com o relógio entre os dois."],["Marco opened the back. Inside, there was an envelope with his name on it.","Marco abriu a parte de trás. Dentro, havia um envelope com o nome dele."],["He knew his uncle’s handwriting, and he read the letter in a low voice.","Ele conhecia a letra do tio e leu a carta em voz baixa."]],
[["“Dear stubborn boy: You rejected your scholarship today, and I said some terrible things. I am sorry.","“Querido menino teimoso: Você recusou a sua bolsa hoje, e eu disse coisas horríveis. Me desculpe."],["By the time you read this, you will have forgotten my words. You will probably be married, and you will be working too much.","Quando você ler isto, vai ter esquecido as minhas palavras. Provavelmente vai estar casado e trabalhando demais."],["I will have repaired hundreds of watches. For every watch, I am going to put a little money in an account with your name.","Eu vou ter consertado centenas de relógios. Para cada relógio, vou pôr um pouco de dinheiro numa conta com o seu nome."],["Eventually, it will be enough for a school. It does not matter if you have gray hair by then.","No fim, vai dar para pagar uma faculdade. Não importa se você já estiver grisalho até lá."],["I do not accept excuses. Walter.”","Eu não aceito desculpas. Walter.”"]],
[["Marco could not speak. Tess forgot that she was angry with him, and she took his hand.","Marco não conseguia falar. Tess esqueceu que estava brava com ele e pegou a mão dele."],["“You sold his workshop,” she said, “and he was saving for you.”","“Você vendeu a oficina dele”, ela disse, “e ele estava economizando para você.”"],["“I know,” he said. “I know.”","“Eu sei”, ele disse. “Eu sei.”"]],
[["Then Tess saw a second paper. It was older than the letter, and it was yellow and folded very small.","Então Tess viu um segundo papel. Era mais velho do que a carta, amarelado e dobrado bem pequeno."],["Marco opened it on the table. It was a drawing, full of lines and numbers.","Marco o abriu na mesa. Era um desenho cheio de linhas e números."],["“This is Hill Street,” he said slowly. “An engineer made this. Look, here are the houses, and this is a tunnel.”","“Isto é a Hill Street”, ele disse devagar. “Um engenheiro fez isto. Olhe, aqui estão as casas, e isto é um túnel.”"],["“The new one?”","“O novo?”"],["“No. Look at the date. Somebody wanted to build the same tunnel forty years ago.”","“Não. Olhe a data. Alguém queria construir o mesmo túnel há quarenta anos.”"]],
[["A thick blue line crossed the whole street, beneath the houses.","Uma linha azul grossa atravessava a rua inteira, embaixo das casas."],["Next to it, there were three words: “Underground river. Stop.”","Ao lado dela, havia três palavras: “Rio subterrâneo. Parem.”"],["Marco’s face turned white. “If they dig there, the water will come in,” he said.","O rosto de Marco ficou branco. “Se eles cavarem ali, a água vai entrar”, ele disse."],["“By the time they notice, half of the street will have fallen into the tunnel.”","“Quando eles perceberem, metade da rua vai ter caído dentro do túnel.”"],["In the corner, the engineer had signed the drawing with two letters: H. M.","No canto, o engenheiro tinha assinado o desenho com duas letras: H. M."]]],
ask:[
{q:"What did Walter do for Marco?",o:["He saved money for his studies.","He sold the workshop for him.","He found him a job in Chicago."],p:"futperf",why:"Walter guardou um pouco de dinheiro por relógio consertado. *Eventually, it will be enough for a school.*"},
{q:"Why was the first tunnel never built?",o:["There is water under the street.","The city had no money.","The residents voted against it."],p:"bytime",why:"O desenho mostra um rio embaixo da rua, com o aviso para parar."},
{q:"Why is the old drawing so important now?",o:["It shows that the new tunnel is dangerous.","It is worth a lot of money.","It has Walter’s name on it."],p:"futperf",why:"*Half of the street will have fallen into the tunnel*: o plano novo repete o mesmo perigo."}],
write:{q:"What will have happened to the street by the time they notice the water?",start:"Half of the street",pt:"Metade da rua vai ter caído.",nota:"cair: fall, fell, fallen",en:"{Half of the street|Half the street|It} will have fallen{| down| in| into the tunnel}."},
free:{pt:"Como vai ser a sua vida daqui a dez anos?",min:2,max:4,points:[["*will have* + terceira forma"," will (?:probably |not |hopefully )?have (?:\\w+ )?(?:\\w+ed|paid|bought|built|written|found|seen|done|made|gone|become|learned|gotten|left|sold|read|won|had|been) ","I will have paid for my house."],["*will be* + *-ing*"," will (?:probably |not |hopefully )?be (?:\\w+ )?\\w+ing ","I will be living abroad."],["um prazo com *by* ou *in*"," (?:by (?:then|the|that|20\\d\\d|next)|in (?:ten|a|five|\\w+ years)) ?","By then, I will have a dog."]],model:"In ten years, I will be living near the beach. By then, I will have paid the mortgage. Hopefully, I will not be working on Saturdays."}};

/* ---------- regras desta unidade no corretor ---------- */
const PP="(?:finished|left|changed|saved|completed|paid|forgotten|arrived|worked|been|launched|read|built|started|begun|run|gone|escaped|fallen|gotten|eaten|sold|done|made|seen|written)",
ING="(?:flying|doing|working|having|eating|walking|using|dancing|taking|looking|thinking|laughing|waiting|cooking|traveling|sleeping|driving)",
SUB="(?:i|you|he|she|it|we|they|people|robots|everyone|everybody|movie|film|rocket|\\w+ people)";
const TUTOR={verbs:"predict achieve/achieved/achieved/achieving complete launch increase decrease retire/retired/retired/retiring exist",
find:{futperf:new RegExp(" will (?:not )?(?:"+SUB+" )?(?:already )?have (?:already )?(?:been )?"+PP+" "),futcont:/ will (?:not )?(?:\w+ )?be \w+ing /,bytime:/ by (?:the time|the end|then|\w+day|next|may|june|december|nine|five|lunch|lunchtime|tomorrow|what time) | until /},
rules:[
[/ (?:will|wo) (?:not )?(?:\w+ )?(?:has|had) /,"futperf","Depois de *will*, o *have* não muda: *she will **have** finished*.",/ will (?:not )?(?:\w+ )?have /],
[new RegExp(" (?:will|wo) (?:not )?(?:already )?(?!be |have |not |read |run |already )"+PP+" "),"futperf","Faltou o *have*: “vou ter terminado” é *will **have** finished*.",/ will (?:not )?(?:\w+ )?have /],
[new RegExp("^ (?:.* )?will (?:you|he|she|they|we|people) (?!be |have |read |run )"+PP+" "),"futperf","Faltou o *have*: *Will you **have** finished?*",/ will \w+ have /],
[/ will (?:not )?(?:\w+ )?have (?:already )?(?:finish|leave|change|save|complete|pay|forget|forgot|arrive|work|launch|build|start|began|begin|went|go|fall|fell|ran)(?: |$)/,"futperf","Depois de *will have* vai a terceira forma, como *finished*, *left*, *forgotten*.",/ will (?:not )?(?:\w+ )?have /],
[new RegExp(" (?:will|wo) (?:not )?(?:"+SUB+" )?be (?:already )?(?:finished|left|changed|saved|completed|paid|forgotten|arrived|worked) "),"futperf","“Vou **ter** terminado” usa *have*: *will **have** finished*.",/ will (?:not )?(?:\w+ )?have /],
[new RegExp(" (?:am|is|are) (?:not )?going to have "+PP+" "),"futperf","Para “vou ter terminado”, o costume é *will have*, e não *going to have*.",/ will /],
[new RegExp(" (?:have|has) (?:not |already )?"+PP+" "),"futperf","Assim já aconteceu. Para o futuro, falta o *will*: ***will** have finished*.",/ will (?:not )?(?:\w+ )?have /],
[new RegExp(" (?:will|wo) (?:not )?(?:"+SUB+" |you )?"+ING+" "),"futcont","Faltou o *be*: “vou estar trabalhando” é *will **be** working*.",/ will (?:not )?(?:\w+ )?be \w+ing /],
[/ will (?:not )?(?:\w+ )?be (?:fly|do|work|have|eat|walk|use|dance|take|look|think|wait|cook|travel|sleep)(?: |$)/,"futcont","Depois de *will be*, o verbo leva *-ing*: *will be **working***."],
[/ will (?:not )?(?:\w+ )?(?:is|are|been|being) /,"futcont","Depois de *will*, o *be* não muda: *will **be***.",/ will (?:not )?(?:\w+ )?be /],
[/ will (?:not )?(?:stay|staying) \w+ing /,"futcont","“Vou estar voando” é *will **be** flying*.",/ will (?:not )?(?:\w+ )?be \w+ing /],
[/^ (?:until|till) (?:friday|monday|sunday|may|then|the end|the lunch|lunch|tomorrow|december|next)|.+ (?:until|till|to) (?:friday|monday|sunday|wednesday|thursday|may|next year|nine|five|then|tomorrow|lunch|december)(?: |$)/,"bytime","É um prazo, então use ***by***. *Until* é ficar fazendo a mesma coisa até lá.",/ by /],
[/^ (?:in|on|at) (?:friday|monday|sunday|may|then|lunch|tomorrow|december) /,"bytime","“Até”, com prazo, é ***by***: *by Friday*.",/ by /],
[/ by the time (?:that )?(?:\w+ ){1,2}will /,"bytime","Depois de *by the time*, o verbo fica no presente: *by the time you **arrive***."],
[/ (?:when|until) (?:\w+ ){1,2}will /,"bytime","Depois de *when* e *until*, o verbo fica no presente, mesmo falando do futuro.",/ (?:when|by the time|until|till) /],
[/ by (?:the bus|she) /,"bytime","“Até acontecer” é *until*: *until the bus arrives*. *By* pede uma data ou hora.",/ (?:until|till) /],
[/ in until /,"w:within","“Em até” é uma palavra só: ***within** two days*."],
[/ softwares | (?:a|an|two) (?:new )?software /,"w:software","*Software* não tem plural nem leva *a*: *the software*, *some software*."],
[/ econom(?:y|ies) /,"w:savings","*Economy* é a economia do país. O dinheiro guardado é *savings*.",/ savings /],
[/ (?:increase|decrease|growth) of (?!the city)/,"w:decrease","Aumento ou diminuição **de** algo é *increase **in***, *decrease **in***.",/ (?:increase|decrease|drop) in /],
[/ (?:hope|wish) that (?:not )?(?:rain|rains) /,"w:hopefully","“Tomara que não chova” é *Hopefully, it won’t rain*."]
],
friend:`climate|weather|*Weather* é o tempo de hoje. O clima do planeta é *climate*.
eventually|finally|*Finally* é “finalmente”, com alívio. “No fim, depois de muito tempo” é *eventually*.
savings|economies|*Economies* são as economias dos países. O dinheiro guardado é *savings*.
savings|economy|*Economy* é a economia do país. O dinheiro guardado é *savings*.
source|fountain|*Fountain* é a fonte da praça. A origem é *source*.
source|font|*Font* é o tipo de letra. A origem é *source*.
mortgage|financing|O financiamento da casa tem nome próprio: *mortgage*.
mortgage|loan|*Loan* é qualquer empréstimo. O da casa é *mortgage*.
electric|electrical|*Electrical* fala de eletricidade em geral, como *electrical engineer*. O carro é *electric*.
electric|electronic|*Electronic* é eletrônico. O carro é *electric*.
goal|objective|*Objective* existe, mas soa formal. No dia a dia, o objetivo é *goal*.
software|program|Aqui o curso usa *software*.
predict|preview|*Preview* é uma prévia. Prever é *predict*.
launch|lunch|*Lunch* é o almoço. Lançar é *launch*.
growth|grow|*Grow* é crescer. “Crescimento” é *growth*.
device|apparatus|O aparelho do dia a dia é *device*.
increase|augment|No dia a dia, aumentar é *increase*.
decrease|diminish|No dia a dia, diminuir é *decrease*.
within|inside|*Inside* é dentro de um lugar. Dentro de um prazo é *within*.`,
same:`till => until
quickly => fast`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"28",title:"Vou ter terminado, vou estar fazendo",sub:"will have finished, will be working",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
