/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 11: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Esta casa foi construída em 1990.||This house was built in 1990.
A|Este relógio foi feito à mão.|de parede; à mão = by hand|This clock {was {made|built} by hand|{was|is} handmade}.
A|A roda foi inventada há milhares de anos.|milhares de = thousands of; inventar = invent|The wheel was invented thousands of years ago.
A|Onde esta câmera foi feita?||Where was this camera {made|manufactured|produced}?
A|A estátua foi roubada ontem à noite.||The statue was stolen {last night|yesterday evening}.
A|Estas garrafas são feitas de plástico.|garrafa = bottle|These bottles are made {of|from|out of} plastic.
A|Quando o museu foi construído?||When was the museum built?
A|A tela foi trocada ontem.|trocar por outra = replace|The screen was {replaced|changed} yesterday.
A|Este livro foi impresso no Brasil.|imprimir = print|This book was printed in Brazil.
A|O vidro é reciclado aqui.||{Glass|The glass} is recycled here.
A|A ponte antiga foi destruída pela tempestade.||The old bridge was destroyed {by|in} the storm.
A|A chave foi achada embaixo do sofá.||The key was found {under|underneath} the {sofa|couch}.
A|Estas máquinas são produzidas nesta fábrica.||These machines are {produced|made|manufactured} {in|at} this factory.
A|Esta ilha foi descoberta por acaso.|por acaso = by chance|This island was discovered {by {chance|accident}|accidentally}.
A|Pilhas são vendidas aqui.|vender = sell|{Batteries|The batteries} are sold here.
A|Meu avô nasceu em 1940.|avô = grandfather|My {grandfather|grandpa} was born in 1940.
A|Fala-se inglês aqui?|falar = speak|Is English spoken here?
A|As portas são trancadas às dez.|trancar = lock|The doors are locked at ten {|o'clock}.
A|A cadeira foi projetada por um aluno.|projetar = design|The chair was designed by a student.
A|Os fios foram cortados.|cortar = cut|The wires {were|have been} cut.
B|Aperte o botão na tela.|apertar = press|{Press|Push|Tap} the button on the screen.
B|A máquina não funciona sem bateria.|funcionar = work|The machine does not work without {{a|the} battery|batteries}.
B|O inventor trabalhava sozinho.|sozinho = alone|The inventor {worked|used to work} {alone|by himself|on his own}.
B|Eu não consigo achar as minhas chaves.||I {can not|am not able to} find my keys.
B|A tela do meu celular está quebrada.|celular = phone|{My phone screen|My phone's screen|The screen of my phone|The screen on my phone|My cell phone screen} is {broken|cracked}.
B|O museu abre às nove.||The museum opens at nine {|o'clock}.
B|Nós reciclamos plástico e vidro em casa.||We recycle {plastic and glass|glass and plastic} at home.
B|Esta mesa é de metal.|é de = is made of|{This table is {made {of|from|out of}|} metal|This is a metal table}.
B|Qual invenção é a mais útil?||{{Which|What} invention is {the|} most useful|What is the most useful invention}?
B|Ela projeta móveis.|móveis = furniture|She designs furniture.
B|O relógio da parede está errado.|errado = wrong|The {clock on the wall|wall clock} is wrong.
B|Não toque neste fio!|tocar em = touch|Do not touch this wire!
B|Ela tirou uma foto com a câmera nova.|tirar foto = take a photo|She took a {photo|picture|photograph} with {her|the} new camera.
B|Eles estão construindo uma escola.||They are building a school.
B|O fogo destruiu a fábrica.|fogo = fire|The fire destroyed the factory.
B|Alguém roubou a minha bicicleta.||{Somebody|Someone} {stole|has stolen} my {bicycle|bike}.
B|Você pode imprimir esta página?|página = page|{Can|Could} you print this page?
B|O carro precisa de uma roda nova.||The car needs a new wheel.
B|A estátua tem quinhentos anos.||The statue is five hundred years old.
B|Nós precisamos trocar a bateria.|trocar por outra = replace|We {need|have} to {replace|change} the battery.
C|O botão foi apertado por uma criança.|apertar = press|The button was {pressed|pushed} by a {child|kid}.
C|Onde estas chaves foram achadas?||Where were these keys found?
C|A estátua é feita de metal.||The statue is made {of|from|out of} metal.
C|A primeira câmera não era pequena.|primeira = first|The first camera was not small.
C|Um planeta novo foi descoberto este ano.|planeta = planet|A new planet was discovered this year.
C|Quanto plástico é produzido por dia?|por dia = every day|How much plastic is {produced|made} {every|each|a|per} day?
C|Este museu é visitado por milhares de pessoas.|milhares de = thousands of|This museum is visited by thousands of people.
C|O inventor não foi pago.|pagar = pay|The inventor was not paid.
C|As rodas foram trocadas na semana passada.|trocar por outra = replace|The wheels were {replaced|changed} last week.
C|A porta de vidro foi quebrada pela bola.|bola = ball|The glass door was broken by the ball.
C|Minha carteira foi roubada no ônibus.||My wallet was stolen on the bus.
C|A máquina foi projetada para ajudar os médicos.|projetar = design|The machine was designed to help doctors.
C|Telefones velhos são reciclados nesta fábrica?||Are old {phones|telephones} recycled {in|at} this factory?
C|Esta fábrica produz caixas de metal.||This factory {produces|makes} metal boxes.
C|Por que os fios estão escondidos na parede?|escondido = hidden|Why are the wires hidden {in|inside|behind} the wall?
C|Os contratos foram impressos e assinados.|imprimir = print|The contracts were printed and signed.
C|O relógio só tem um botão.|relógio de parede; só = only|The clock {only has|has only} one button.
C|As invenções dele mudaram o mundo.|mudar = change|His inventions {changed|have changed} the world.
C|O inventor não descobriu o problema.||The inventor did not {discover|find} the problem.
C|A vila foi destruída, mas foi reconstruída.|reconstruir = rebuild|The village was destroyed, but it was {rebuilt|built again}.
D|Se eu fosse inventor, construiria um robô.|robô = robot|If I {were|was} an inventor, I would {build|make} a robot.
D|Você já visitou este museu?|alguma vez|Have you ever {visited|been to} this museum?
D|A estátua que foi roubada era muito pequena.||The statue {that|which} was stolen was very small.
D|A gente reciclava plástico na escola.|antes, não mais|We used to recycle plastic {at|in} school.
D|Se você apertar este botão, a máquina vai parar.|apertar = press|If you {press|push} this button, the machine {will|is going to} stop.
D|Eu deveria ter trocado a bateria.|arrependimento; trocar por outra = replace|I should have {replaced|changed} the battery.
D|Ele estava imprimindo as passagens quando a luz acabou.|a luz acabar = the power go out|He was printing the tickets when the {power|lights|light} went out.
D|Este é o relógio mais antigo do museu.|relógio de parede|This is the oldest clock in the museum.
D|Eles moram aqui desde que a casa foi construída.|e continuam; desde que = since|They have {lived|been living} here since the house was built.
D|Esta câmera é tão pequena quanto uma moeda.|tão … quanto = as … as|This camera is as small as a coin.
D|Se a chave estivesse aqui, eu abriria a caixa.||If the key {were|was} here, I would open the box.
D|A luminária não acende. Eu verifico os fios.|decidido agora; luminária = lamp; acender = turn on; verificar = check|The lamp {is not turning|will not turn|does not turn} on. I will check the wires.
D|As rodas da minha mala estão quebradas.|mala = suitcase|{The wheels {on|of} my suitcase|My suitcase wheels} are broken.
D|O vidro é mais pesado do que o plástico.||{Glass|The glass} is heavier than {|the} plastic.
D|Se a tempestade destruir a ponte, nós vamos de barco.|barco = boat|If the storm destroys the bridge, we will {go by|take {a|the}} boat.
D|Esta invenção é mais útil do que parece.|parecer = look|This invention is more useful than it {looks|seems}.
D|Ela vai projetar uma luminária nova.|plano; projetar = design; luminária = lamp|She is {going to design|designing} a new lamp.
D|Eles já descobriram o problema?|pergunta; já = até agora|Have they {discovered|found} the problem {yet|already}?
D|A fábrica produzia brinquedos?|antes, não mais|Did the factory {use to {produce|make}|produce|make} toys?
D|Esta tela não é tão larga quanto a minha.||This screen is not {as|so} wide as mine.
E|Onde você nasceu?||Where were you born?
E|As minhas filhas nasceram no inverno.|filha = daughter|My daughters were born in {the|} winter.
E|A carta foi escrita pela minha tia.|escrever = write|The letter was written by my aunt.
E|O bolo foi feito pelos vizinhos.||The cake was {made|baked} by the neighbors.
E|Onde este queijo é feito?|queijo = cheese|Where is this cheese {made|produced}?
E|A colher de metal não foi lavada.|lavar = wash|The metal spoon was not {washed|cleaned}.
E|O aluguel é pago todo mês.||The rent is paid {every|each} month.
E|O casamento foi celebrado na praia.||The wedding was {celebrated|held} {on|at} the beach.
E|Se eu tivesse um milhão, compraria este quadro.|quadro = painting|If I had {a|one} million {|dollars}, I would buy this painting.
E|As roupas são lavadas às segundas.|roupa = clothes; lavar = wash|The clothes are washed {on Mondays|on Monday|every Monday}.
E|Ninguém foi ferido no acidente.|ferido = hurt|{Nobody|No one} {was|got} {hurt|injured} in the accident.
E|O anel de ouro não foi achado no lago.||The gold ring was not found in the lake.
E|Peixe é vendido neste mercado?|peixe = fish; mercado = market|Is fish sold {at|in} this market?
E|O ladrão foi visto perto do banco.||The thief was seen {near|close to|by} the bank.
E|Eu fui convidado para a festa, mas estava cansado.||I was invited to the party, but I was tired.
E|O café da manhã é servido até as dez.|servir = serve; até = until|Breakfast is served until ten {|o'clock}.
E|O tesouro não foi escondido na ilha.||The treasure was not hidden on the island.
E|As sementes não foram plantadas no verão.||The seeds were not planted in {the|} summer.
E|As florestas são protegidas neste país?|país = country|Are {the|} forests protected in this country?
E|A reunião foi cancelada por causa da neve.|cancelar = cancel|The meeting was {canceled|cancelled} because of the snow.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["museum","museu","visit a museum",/\bmuseums?\b/,"Fale “miu-ZI-âm”, com força no meio."],
["invention","invenção","a useful invention",/\binvent(ions?|s|ed|ing)?\b/,"O verbo é *invent*."],
["inventor","inventor","a young inventor",/\binventors?\b/],
["machine","máquina","a washing machine",/\bmachines?\b/,"Fale “mâ-XIN”. Máquina de foto é *camera*."],
["battery","bateria, pilha","a new battery",/\bbatter(y|ies)\b/],
["wheel","roda","the back wheel",/\bwheels?\b/],
["screen","tela","a phone screen",/\bscreens?\b/],
["button","botão","press the button",/\bbuttons?\b/,"Da máquina e da camisa: é a mesma palavra."],
["wire","fio (de metal)","a red wire",/\bwires?\b/,"Fio de pipa ou barbante é *string*."],
["key","chave","the house key",/\bkeys?\b/],
["clock","relógio (de parede)","a wall clock",/\bclocks?\b/,"O de pulso é *watch*."],
["camera","câmera","a digital camera",/\bcameras?\b/],
["statue","estátua","a stone statue",/\bstatues?\b/],
["glass","vidro","made of glass",/\bglass\b/,"*A glass* é um copo. *Glasses* são óculos."],
["metal","metal","a metal box",/\bmetal\b/],
["plastic","plástico","a plastic bag",/\bplastic\b/],
["build","construir","build a house",/\b(re)?buil(d|ds|t|ding)\b/,"*Build, built, built*. O *u* não tem som."],
["design","projetar, desenhar","design a machine",/\bdesign(s|ed|ing)?\b/,"O *g* não tem som: “dizáin”."],
["discover","descobrir","discover the truth",/\bdiscover(s|ed|ing)?\b/],
["produce","produzir","produce toys",/\bproduc(e|es|ed|ing)\b/],
["print","imprimir","print a page",/\bprint(s|ed|ing)?\b/],
["replace","trocar por outro","replace the battery",/\breplac(e|es|ed|ing)\b/],
["recycle","reciclar","recycle plastic",/\brecycl(e|es|ed|ing)\b/],
["destroy","destruir","destroy the bridge",/\bdestroy(s|ed|ing)?\b/],
["steal","roubar","steal a wallet",/\b(steal(s|ing)?|stole|stolen)\b/,"*Steal, stole, stolen*. A coisa é que é *stolen*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Esta ponte foi construída em 1950.” Como você diria?",["This bridge was build in 1950.","This bridge built in 1950.","This bridge was built in 1950."],2,"São duas peças: *was* e *built*. Errar neste passo não conta."]}],
[{r:[["*Somebody stole the statue.*","Alguém roubou a estátua."],["*The statue was stolen.*","A estátua foi roubada."],["*These machines are produced here.*","Estas máquinas são produzidas aqui."]]},
 {q:["d1","Na segunda frase, a gente sabe quem roubou?",["Sabe","Não sabe, e não importa"],1,"Esta forma põe na frente **a coisa**, não quem fez."]},
 {q:["d2","O que mostra se é hoje ou se já passou?",["O verbo *be*: *are* ou *was*","A palavra *stolen*"],0,"Só o *be* muda com o tempo. O particípio fica igual."]}],
[{t:"Para dizer **o que acontece com a coisa**: *be* + terceira forma. É igual ao português “é feito”, “foi feito”."},
 {r:[["Hoje, sempre","*Glass **is recycled** here.*"],["Já passou","*The bridge **was destroyed**.*"],["Pergunta e negativa","*When **was** it **built**? It **wasn’t paid**.*"]]},
 {h:"Quem fez"},{r:[["“Por” é *by*","*The letter was written by my aunt.*"],["“Nascer” também é assim","*I **was born** in 1990.*"]]}],
[{r:[["*It was built in 1990.*","Não *was build* nem *was builded*.","Depois de *be*, a terceira forma: *built, made, stolen, found*."],["*The bridge was destroyed.*","Não *The bridge destroyed*.","Sem o *was*, parece que a ponte destruiu alguma coisa."],["*I was born in May.*","Não *I born* nem *I borned*.","*Born* nunca anda sozinho: *was born*, *were born*."],["*Made by my aunt.*","Não *made for my aunt*.","Quem fez é *by*. *For* é para quem."]]}],
[],
[{r:[["Presente","*is/are* + terceira forma: *They are made here.*"],["Passado","*was/were* + terceira forma: *They were made here.*"],["Quem fez","*by*: *It was designed by a student.*"],["Nascer","*be born*: *Where were you born?*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"passive",q:"Complete:",f:"This house was ___ in 1990.",o:["build","built","builded"],a:1,why:"Depois de *was* vem a terceira forma: *built*."},
{p:"passive",q:"Complete:",f:"These phones ___ in this factory every day.",o:["are recycled","recycled","are recycling"],a:0,why:"Os telefones não reciclam nada, eles **são reciclados**."},
{p:"passive",q:"“Quando a estátua foi roubada?” é:",f:"",o:["When did the statue stole?","When the statue was stolen?","When was the statue stolen?"],a:2,why:"Na pergunta, o *was* passa para a frente da coisa."},
{p:"bornbe",q:"Complete:",f:"My sister ___ in 2005.",o:["was born","born","borned"],a:0,why:"*Born* sempre com *be*."},
{p:"bornbe",q:"“Onde você nasceu?” é:",f:"",o:["Where did you born?","Where were you born?","Where are you born?"],a:1,why:"Já passou, e é *you*: *were you born*."},
{p:"prep",q:"“O bolo foi feito pela Rosa.” Complete:",f:"The cake was made ___ Rosa.",o:["for","from","by"],a:2,why:"Quem fez é *by*. *For Rosa* é para a Rosa."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
passive|O jantar é servido às oito.|servir = serve|Dinner is served at eight {|o'clock}.
passive|O carro foi lavado ontem.|lavar = wash|The car was washed yesterday.
passive|Estes sapatos são feitos à mão.|à mão = by hand|These shoes are {made by hand|handmade}.
passive|As janelas não foram fechadas.|fechar = close|The windows were not closed.
passive|Este filme foi feito em 1950.|filme = movie|This {movie|film} was made in 1950.
passive|O e-mail foi enviado para o chefe.|enviar = send|The {email|e-mail} was sent to the boss.
bornbe|Eu nasci em março.||I was born in March.
bornbe|Quando ela nasceu?||When was she born?
bornbe|Os meus pais nasceram no Brasil.||My parents were born in Brazil.
bornbe|O bebê nasceu à meia-noite.|bebê = baby|The baby was born at midnight.
bornbe|Eles não nasceram aqui.||They were not born here.
bornbe|Em que ano você nasceu?|ano = year|{What|Which} year were you born {|in}?
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|passive|A ponte foi construída aqui.|The bridge was built here.|The bridge is built here.|The bridge was big here.|*Was* é curto e fraco: “uâz”. O *t* de *built* quase não sai.
L|A minha câmera foi roubada.||My camera was stolen.#*Camera* tem duas partes na fala: “CÉM-râ”.
L|Os relógios são feitos à mão.|relógio de parede; à mão = by hand|The clocks are made by hand.#*Clocks are* gruda: “clóksâr”.
H|bornbe|Onde você nasceu?|Where were you born?|Where are you, Bob?|Were you bored?|*Where were you* passa bem rápido. *Born* termina em “n”.
L|A tela foi trocada hoje.|trocar por outra = replace|The screen was replaced today.#O *-ed* de *replaced* é só um “t”: “ripléist”.
L|O museu foi projetado por uma mulher.|projetar = design|The museum was designed by a woman.#Em *designed*, o *g* não tem som.
H|w:wire|O fio foi cortado.|The wire was cut.|The wine was cut.|The wires were cut.|Só um fio: *wire was*. Com mais de um, *wires were*.
L|O plástico é reciclado aqui.||Plastic is recycled here.#*Plastic is* gruda: “plésticâz”.
H|w:print|Os livros foram impressos.|The books were printed.|The books were painted.|The book was printed.|*Printed* tem “r” logo no começo. *Painted* tem “ei”.
L|Quem inventou esta máquina?||Who invented this machine?#O *-ed* de *invented* é uma parte a mais: “in-VEN-tid”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Radio in the Kitchen",art:"oldradio",news:[["inside","dentro"],["music","música"],["woman","mulher"]],
G:{sold:["sell","vender"],written:["write","escrever"],given:["give","dar"],looked:["look","olhar"],hand:["hand","mão"],put:["put","pôr"],pressed:["press","apertar"],small:["small","pequeno"],string:["string","barbante"],open:["open","abrir"],played:["play","tocar"],then:["then","então"],something:["something","alguma coisa"],never:["never","nunca"]},
text:[
[["In the winter, the house was sold to Rosa and Mr.\u00a0Duarte.","No inverno, a casa foi vendida para a Rosa e o senhor Duarte."],["The roof was repaired, and the old windows were replaced.","O telhado foi consertado, e as janelas velhas foram trocadas."],["In the kitchen, behind the stove, Theo found a radio.","Na cozinha, atrás do fogão, Theo achou um rádio."]],
[["They took it to the museum.","Eles o levaram ao museu."],["A woman looked at it and smiled.","Uma mulher olhou para ele e sorriu."],["“This was not produced in a factory,” she said. “It was made by hand, a long time ago.”","“Isto não foi produzido em uma fábrica”, disse ela. “Foi feito à mão, há muito tempo.”"],["“Look, a name is written inside.” The name was Duarte.","“Olhem, há um nome escrito dentro.” O nome era Duarte."]],
[["“It was my father’s,” Mr.\u00a0Duarte said. “He was an inventor, but his inventions were never sold.","“Era do meu pai”, disse o senhor Duarte. “Ele era inventor, mas as invenções dele nunca foram vendidas."],["This radio was given to Rosa’s family when I was a boy.”","Este rádio foi dado à família da Rosa quando eu era menino.”"]],
[["He put in a new battery and pressed the button.","Ele pôs uma pilha nova e apertou o botão."],["The radio played music, very quiet, and Rosa smiled.","O rádio tocou música, bem baixinho, e Rosa sorriu."],["Then something fell on the table.","Então alguma coisa caiu na mesa."],["It was a small key on a red string.","Era uma chave pequena em um barbante vermelho."],["“What does it open?” Nina asked. Nobody knew.","“O que ela abre?”, perguntou Nina. Ninguém sabia."]]],
ask:[
{q:"Where was the radio made?",o:["At home, by Mr. Duarte’s father","In a big factory","At the museum"],p:"passive",why:"O texto diz: *It was made by hand*, e o pai dele era inventor."},
{q:"What happened to the old windows?",o:["They were replaced.","They were stolen.","They were sold."],p:"passive",why:"*The old windows were replaced*: foram trocadas."},
{q:"What fell on the table?",o:["A key","A battery","A letter"],p:"w:key",why:"*It was a small key on a red string.*"}],
write:{q:"Where was the radio found?",start:"It was",pt:"O rádio foi achado na cozinha, atrás do fogão.",nota:"comece com It; cozinha = kitchen; atrás de = behind; fogão = stove",en:"{It|The radio} was {found|} {in the kitchen, behind the stove|in the kitchen|behind the stove|in the kitchen behind the stove|in {the|an} old house|in the kitchen of the {|old} house|in Rosa's {|old} {house|kitchen}}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"11",title:"Foi feito…",sub:"it is made, it was built",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
