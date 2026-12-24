/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 20: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Quanto dinheiro tem no orçamento?|orçamento = budget|How much money {is there|is|do we have} in the budget?
A|Quantas doações nós recebemos?|passado; doação = donation|How many donations {did we {get|receive}|have we {gotten|received}}?
A|Não tem cadeiras suficientes.|suficiente = enough|There are not enough chairs.
A|A sopa está grossa demais.|grossa, aqui = thick; demais = too|The soup is too thick.
A|Nós não temos muito espaço.|espaço = space|We do not have {much|a lot of} {space|room}.
A|Eu tenho poucos amigos aqui.|poucos = few|I {have {few|very few|not many}|do not have many} friends here.
A|Tem pouco leite na geladeira.|pouco = little|There is {little|very little|not much} milk in the {fridge|refrigerator}.
A|Este buraco não é fundo o bastante.|buraco = hole; fundo = deep; bastante = enough|This hole is not deep enough.
A|Nós temos comida demais.||We {have|have got} too much food.
A|As caixas de som estão altas demais.|alta, aqui = loud|The speakers are too loud.
A|Ela comprou pares de sapatos demais.|par = pair|She bought too many pairs of shoes.
A|Eu tenho algumas ideias.|algumas = a few|I have {a few|some|several} ideas.
A|Coloque um pouco de manteiga.|colocar, aqui = add; um pouco de = a little; manteiga = butter|{Add|Put in} {a little|some|a bit of|a little bit of} butter.
A|O orçamento não é grande o bastante.||The budget is not {big|large} enough.
A|Quantas pessoas tem na multidão?|multidão = crowd|How many people {are there|are} in the crowd?
A|Esta calça está apertada demais.|calça = pants; apertada = tight|These pants are too tight.
A|Não tem espaço suficiente no carro.||There is not enough {space|room} in the car.
A|Quanta farinha você usou?|farinha = flour|How much flour did you use?
A|Vários vizinhos ajudaram.|vários = several|{Several|Many|A number of} neighbors helped.
A|Nós temos bastante comida.|bastante, aqui = plenty of|We have {plenty of|a lot of|lots of} food.
B|A música está alta demais!||The music is too loud!
B|Conte o dinheiro, por favor.|contar = count|{Please count the money|Count the money, please}.
B|O lago é fundo?||Is the lake deep?
B|Este livro é grosso, mas aquele é fino.|fino = thin|This book is thick, but that {one |}is thin.
B|Fatias finas, por favor.||Thin slices, please.
B|Conte as moedas no pote.|pote = jar|Count the coins in the jar.
B|Eu comprei uma dúzia de ovos.|dúzia = dozen|I bought {a|one} dozen eggs.
B|Eu preciso de um par de luvas.||I need a pair of gloves.
B|Qual foi a quantia da doação?|quantia = amount|{What was the amount of the donation|How much was the donation}?
B|Adicione a farinha devagar.|devagar = slowly|{Add the flour slowly|Slowly add the flour}.
B|Misture os ovos e o açúcar.|misturar = mix|Mix the eggs and {the |}sugar.
B|Ela despejou a água no copo.|despejar = pour|She poured the water {into|in} the glass.
B|O cinema está cheio?|cheio = full|Is the {movie theater|theater|cinema} full?
B|O meu dente está mole.|mole, aqui = loose|My tooth is loose.
B|Tem uma multidão lá fora.|lá fora = outside|There is a crowd {outside|out there}.
B|Uma dúzia é suficiente?||Is {a|one} dozen enough?
B|Já chega!|já chega = that is enough|That is enough!
B|Não despeje óleo na pia.|óleo = oil; pia = sink|Do not pour oil {in|into|down} the sink.
B|A quantia está errada.||The amount is {wrong|incorrect}.
B|Quanto custa este pote de mel?|mel = honey|How much {does this jar of honey cost|is this jar of honey}?
C|Poucas pessoas sabem disso.||{Few|Very few|Not many} people know {this|that|about this|about that}.
C|O orçamento é pequeno, mas é suficiente.||The budget is small, but it is enough.
C|Você colocou manteiga demais no bolo.|colocar, aqui = put|You {put|added} too much butter {in|into|to} the cake.
C|O primeiro par era apertado, e o segundo era largo demais.|largo, aqui = loose|The first pair was tight, and the second {one |}was too loose.
C|A multidão era grande demais para a praça.||The crowd was too {big|large} for the square.
C|Esta corda não é grossa o bastante.||This rope is not thick enough.
C|Eu li vários livros este ano.||I {read|have read} {several|many} books this year.
C|Várias doações chegaram hoje.||{Several|Many} donations {arrived|have arrived|came} today.
C|Conte até dez e despeje a água.||Count {to|up to} ten and pour {|in }the water.
C|Não corra! Nós temos bastante tempo.|bastante, aqui = plenty of|Do not run! We have {plenty of|a lot of|lots of|enough} time.
C|O gelo está fino demais para andar nele.|gelo = ice|The ice is too thin {to walk on|for walking on}.
C|O rio não é fundo o bastante para nadar.||The river is not deep enough {to swim in|to swim|for swimming}.
C|Tem bastante espaço para todo mundo.|bastante, aqui = plenty of|There is {plenty of|a lot of|lots of|enough} {space|room} for {everyone|everybody}.
C|Misture um pouco de manteiga com a farinha.||Mix {a little|some|a bit of|a little bit of} butter {with|into|and} the flour.
C|Adicione uma dúzia de ovos e misture tudo.||Add {a|one} dozen eggs and mix everything{| together}.
C|Os potes estão cheios de moedas.||The jars are full of coins.
C|A televisão está alta demais. Eu não consigo dormir.||The {television|TV} is too loud. I can not sleep.
C|Nós gastamos uma quantia grande de dinheiro.||We spent a {large|big|huge} amount of money.
C|Esta camisa é apertada, mas aquela é larga.|larga, aqui = loose|This shirt is tight, but that {one |}is loose.
C|O ônibus está cheio. Não tem lugares suficientes.||The bus is full. There are not enough {seats|places to sit}.
D|O dono não tinha contado o dinheiro.|dono = owner|The owner had not counted the money.
D|Eles estão misturando a tinta há uma hora.|tinta = paint|They have been mixing the paint for {an|one} hour.
D|Ela disse que o orçamento era pequeno demais.||She said {that |}the budget was too small.
D|O homem cuja doação nos ajudou é muito rico.|rico = rich|The man whose donation helped us is very {rich|wealthy}.
D|Ela odeia estar numa multidão.||She hates {being|to be} in a crowd.
D|Abaixe a música! Está alta demais.||Turn {down the music|the music down}! It is too loud.
D|Você sabe quanto espaço nós temos?||Do you know how much {space|room} we have?
D|Se nós tivéssemos farinha suficiente, faríamos dois bolos.||If we had enough flour, we would {make|bake} two cakes.
D|Vários ingressos foram vendidos hoje.||{Several|Many} tickets were sold today.
D|Este casaco é mais grosso que o meu.||This coat is thicker than mine.
D|Este é o lago mais fundo do país.||This is the deepest lake in the country.
D|Você deveria adicionar mais manteiga.||You should add more butter.
D|Os meus sapatos costumavam ser apertados.|costumavam = used to|My shoes used to be tight.
D|Quantos pares de tênis você já comprou?|tênis = sneakers|How many pairs of sneakers have you {bought|already bought}{| so far}?
D|Ela estava despejando o leite quando o pote quebrou.||She was pouring the milk when the jar broke.
D|Nós ficamos sem farinha.|ficar sem = run out of|We {ran|have run} out of flour.
D|Fatias finas são melhores que as grossas.||Thin slices are better than thick {ones|slices}.
D|Você poderia contar de novo?||{Could|Can|Would} you {|please }count {|it |them }again?
D|O restaurante já estava cheio quando nós chegamos.||The restaurant was already full when we {arrived|got there}.
D|Uma dúzia de ovos custa menos aqui.|menos = less|A dozen eggs {costs|cost} less here.
E|Eu estou cansado demais para cozinhar.||I am too tired to cook.
E|Ele não tem idade suficiente para dirigir.|ter idade suficiente = be old enough|He is not old enough to drive.
E|Tem bastante comida na geladeira.|bastante, aqui = plenty of|There is {plenty of|a lot of|lots of|enough} food in the {fridge|refrigerator}.
E|Quanto tempo falta?|faltar, aqui = be left|How much {time is left|time do we have left|longer}?
E|Só tem um pouco de leite.||There is only a {little|little bit of|bit of} milk{| left}.
E|Eu já fiz isso vezes demais.||I have {|already }done {that|this|it} too many times.
E|Você bebe água suficiente?||Do you drink enough water?
E|Tem muito barulho aqui.|barulho = noise|{There is {a lot of|so much|too much|lots of} noise here|It is very noisy {here|in here}}.
E|Quase ninguém veio.|quase = almost|{Almost {nobody|no one}|Hardly {anyone|anybody}} came.
E|Eu te ligo daqui a alguns minutos.|daqui a = in|I will call you {|back }in a few minutes.
E|Fale mais alto, por favor.|mais alto, aqui = louder|{Please speak {louder|up}|Speak {louder|up}, please}.
E|Quantas vezes você já viu este filme?||How many times have you {seen|watched} this movie?
E|Esta mala é pesada demais para mim.|mala = suitcase|This {suitcase|bag} is too heavy for me.
E|A quantia não está certa.||The amount is not {right|correct}.
E|O meu cinto está frouxo.|cinto = belt; frouxo = loose|My belt is loose.
E|Nós não temos pão suficiente para todo mundo.||We do not have enough bread for {everyone|everybody}.
E|Muita gente não sabe disso.||{Many|A lot of|Lots of} people do not know {this|that|about this|about that}.
E|Ela fala rápido demais.||She {speaks|talks} too {fast|quickly}.
E|Quanto açúcar você quer no café?||How much sugar {do you {want|take}|would you like} in your coffee?
E|Menos é mais.|menos = less|Less is more.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["enough","suficiente, bastante","enough money",/\benough\b/,"Vem antes do nome (*enough time*) e depois da qualidade (*big enough*). Soa “inâf”."],
["few","poucos, poucas","few people",/\bfew\b/,"*Few* é quase nada. *A few* é “alguns”."],
["several","vários, várias","several times",/\bseveral\b/],
["plenty","bastante, de sobra","plenty of time",/\bplenty\b/,"Antes do nome, junte *of*: *plenty of food*."],
["dozen","dúzia","a dozen eggs",/\bdozens?\b/,"Sem *of*: *a dozen eggs*."],
["pair","par","a pair of shoes",/\bpairs?\b/],
["amount","quantia, quantidade","a small amount",/\bamounts?\b/],
["budget","orçamento","a small budget",/\bbudgets?\b/],
["donation","doação","make a donation",/\bdonations?\b/],
["crowd","multidão","a big crowd",/\bcrowds?\b/],
["space","espaço","enough space",/\bspaces?\b/],
["flour","farinha","a cup of flour",/\bflour\b/,"Soa igual a *flower*, a flor."],
["butter","manteiga","bread and butter",/\bbutter\b/],
["jar","pote de vidro","a jar of honey",/\bjars?\b/],
["thick","grosso, espesso","a thick book",/\bthick(er|est)?\b/],
["thin","fino, magro","thin slices",/\bthin(ner|nest)?\b/],
["tight","apertado","tight shoes",/\btight(er|est)?\b/],
["loose","solto, frouxo, largo","a loose shirt",/\bloose(r|st)?\b/,"Com dois *o*. Com um só, *lose* é perder."],
["loud","alto (som)","a loud noise",/\bloud(er|est)?\b/],
["deep","fundo, profundo","deep water",/\bdeep(er|est)?\b/],
["count","contar (números)","count to ten",/\bcount(s|ed|ing)?\b/,"Contar uma história é *tell*."],
["add","adicionar, somar","add some salt",/\badd(s|ed|ing)?\b/],
["pour","despejar, servir (líquido)","pour the milk",/\bpour(s|ed|ing)?\b/],
["mix","misturar","mix the eggs",/\bmix(es|ed|ing)?\b/],
["full","cheio","full of water",/\bfull\b/,"O contrário é *empty*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Tem gente demais e cadeiras de menos.” Como você diria?",["There are too much people and not chairs enough.","There are too many people and not enough chairs.","There are people too many and few enough chairs."],1,"Gente e cadeira dá para contar, e *enough* vem antes do nome. Errar neste passo não conta."]}],
[{r:[["*How **many** eggs?*","Um ovo, dois ovos."],["*How **much** milk?*","Leite ninguém conta: “um leite, dois leites”."],["*How **much** money?*","A gente conta reais, não “dois dinheiros”."]]},
 {q:["d1","Quando se usa *many*?",["Com o que dá para contar","Com o que não dá para contar"],0,"*Many* e *few* vão com coisas contadas. *Much* e *little*, com o resto."]},
 {q:["d2","*big enough*, *enough money*. Onde fica o *enough*?",["Sempre antes","Depois da qualidade, antes do nome"],1,"*Tall enough*, *deep enough*, mas *enough time*, *enough chairs*."]}],
[{t:"Primeiro pergunte: **dá para contar?**"},
 {r:[["quantos, quantas","How **many** tickets?"],["quanto, quanta","How **much** time?"],["poucos, poucas","**few** friends"],["pouco, pouca","**little** milk"],["alguns, algumas","**a few** minutes"],["um pouco de","**a little** butter"]]},
 {h:"Demais"},{r:[["com qualidade","***too** loud, **too** small*"],["com o que se conta","***too many** people*"],["com o que não se conta","***too much** noise*"]]},
 {h:"O bastante"},{r:[["antes do nome","***enough** chairs, **enough** time*"],["depois da qualidade","*big **enough**, old **enough***"]]}],
[{r:[["*There are **too many** people.*","Não *too much people*.","*People* conta: uma pessoa, duas pessoas."],["*The soup is **too** salty.*","Não *too much salty*.","Antes de uma qualidade, *too* vai sozinho."],["*He is not old **enough**.*","Não *enough old*.","*Enough* vem depois da qualidade."],["*I have **a few** friends.*","*I have **few** friends* é triste: quase nenhum.","O *a* muda o sentido: *a few* é “alguns”."]]}],
[],
[{r:[["Dá para contar","*many, few, a few, too many*"],["Não dá para contar","*much, little, a little, too much*"],["Demais, com qualidade","*too big, too loud*"],["O bastante","*enough money, big enough*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"muchmany",q:"“Quanta água você bebe?” Complete:",f:"How ___ water do you drink?",o:["many","much","few"],a:1,why:"Água não se conta, então é *much*."},
{p:"tooenough",q:"“Ele não é alto o bastante.” Qual está certa?",f:"",o:["He is not enough tall.","He is not tall enough.","He is not too tall."],a:1,why:"*Enough* vem depois da qualidade."},
{p:"fewlittle",q:"“Tem poucas cadeiras.” Complete:",f:"There are ___ chairs.",o:["few","little","much"],a:0,why:"Cadeira dá para contar, então é *few*."},
{p:"tooenough",q:"“Tem barulho demais.” Complete:",f:"There is ___ noise.",o:["too","too many","too much"],a:2,why:"Barulho não se conta: *too much noise*."},
{p:"fewlittle",q:"“Espere alguns minutos.” Complete:",f:"Wait ___ minutes.",o:["few","a little","a few"],a:2,why:"“Alguns” é *a few*. *Few* sozinho é “poucos”."},
{p:"w:loose",q:"“A minha calça está larga.” Complete:",f:"My pants are ___.",o:["loose","lose","lost"],a:0,why:"Largo ou solto é *loose*, com dois *o*. *Lose* é perder."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
muchmany|Quantos livros você tem?||How many books do you have?
muchmany|Quanto leite você quer?||How much milk {do you want|would you like}?
muchmany|Eu não tenho muitos amigos.||I do not have {many|a lot of} friends.
muchmany|Nós não temos muito dinheiro.||We do not have {much|a lot of} money.
fewlittle|Tem poucas cadeiras aqui.|poucas = few|There are {few|very few|not many} chairs here.
fewlittle|Eu tenho pouco tempo.|pouco = little|I {have {little|very little|not much}|do not have much} time.
fewlittle|Espere alguns minutos.|alguns = a few|Wait {a few|some} minutes.
fewlittle|Eu falo um pouco de inglês.|um pouco de = a little|I speak {a little|some|a little bit of|a bit of} English.
tooenough|Este café está quente demais.||This coffee is too hot.
tooenough|Tem carros demais nesta rua.||There are too many cars {on|in} this street.
tooenough|O quarto não é grande o bastante.|bastante = enough|The {room|bedroom} is not {big|large} enough.
tooenough|Nós temos água suficiente.|suficiente = enough|We have enough water.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|w:loose|A camisa está larga.|The shirt is loose.|The shirt is lost.|The shirt is blue.|*Loose* soa “lúus” e termina com som de *s*. *Lost* tem um “t” no fim.
L|Quantos ovos você quer?||How many eggs do you want?#*Many eggs* se junta: “méniégz”.
L|Eu não tenho muito tempo.||I do not have much time.#*Much* soa “mâtch”, curto.
H|fewlittle|Eu tenho alguns amigos.|I have a few friends.|I have few friends.|I have no friends.|Escute o *a* bem fraco antes de *few*: “révâfiu”.
L|Está alto demais.|comece com It; alto, aqui = loud|It is too loud.#*Too* tem o “u” comprido: “túu”.
L|Não tem lugares suficientes.|lugar = seat|There are not enough seats.#*Enough* termina em som de *f*: “inâf”.
H|w:pour|Despeje o leite.|Pour the milk.|Put the milk down.|Buy the milk.|*Pour* soa “pór”, com o “ó” comprido. *Put* termina seco, num “t”.
L|Uma dúzia de ovos, por favor.||A dozen eggs, please.#*Dozen* soa “dâzen”, com a força no começo.
H|w:thin|O livro é fino.|The book is thin.|The book is thick.|The book is his.|O *th* sai com a língua entre os dentes. *Thin* termina no nariz, e *thick* termina seco.
L|Nós temos bastante espaço.|bastante, aqui = plenty of|We have plenty of space.#*Plenty of* se junta: “pléniâv”, e o *t* quase some.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Not Enough Seats",art:"donationjar",news:[["screen","tela"],["cookies","biscoitos"],["left","sobrando"],["list","lista"]],
G:{alba:["Alba","nome da senhora que cuida do teatro"],ivo:["Ivo","nome do pianista"],mayor:["mayor","prefeita"],theater:["theater","teatro"],said:["say","dizer"],asked:["ask","perguntar"],sold:["sell","vender"],tickets:["ticket","ingresso"],seats:["seat","lugar"],screen:["screen","tela"],cookies:["cookie","biscoito"],baked:["bake","assar"],put:["put","colocar"],door:["door","porta"],week:["week","semana"],counted:["count","contar"],money:["money","dinheiro"],hundred:["hundred","cem, centenas"],answered:["answer","responder"],smiled:["smile","sorrir"],large:["large","grande"],list:["list","lista"],left:["left","sobrando"],much:["much","muito"],many:["many","muitos"],too:["too","demais"],little:["little","pouco"],written:["write","escrever"],laughed:["laugh","rir"],bring:["bring","trazer"],chairs:["chair","cadeira"],own:["own","próprio"]},
text:[
[["“How much money do we have?” asked Nina.","“Quanto dinheiro nós temos?”, perguntou Nina."],["Duarte counted it again. “Very little,” he said.","Duarte contou de novo. “Muito pouco”, disse ele."],["“The budget is too small. We cannot buy a new screen.”","“O orçamento é pequeno demais. Não podemos comprar uma tela nova.”"]],
[["Rosa mixed butter and flour, and she baked a few dozen cookies.","Rosa misturou manteiga e farinha, e assou algumas dúzias de biscoitos."],["Theo put an empty jar next to the door.","Theo colocou um pote vazio ao lado da porta."],["On the jar, he had written: “Every coin helps.”","No pote, ele tinha escrito: “Toda moeda ajuda.”"]],
[["A week later, there were no cookies left, and the jar was too heavy to carry.","Uma semana depois, não sobrava nenhum biscoito, e o pote estava pesado demais para carregar."],["Several people had made large donations.","Várias pessoas tinham feito doações grandes."],["“Now we have enough money for a screen!” said Duarte.","“Agora nós temos dinheiro suficiente para uma tela!”, disse Duarte."]],
[["“How many tickets did we sell?” asked Alba.","“Quantos ingressos nós vendemos?”, perguntou Alba."],["Nina looked at her list. “Too many! There are not enough seats.”","Nina olhou a lista. “Ingressos demais! Não tem lugares suficientes.”"],["Alba laughed. “In forty years, I have never had that problem.”","Alba riu. “Em quarenta anos, eu nunca tive esse problema.”"]]],
ask:[
{q:"What was the problem at the beginning?",o:["They did not have enough money.","They had too many cookies.","The jar was too heavy."],p:"tooenough",why:"*“The budget is too small. We cannot buy a new screen.”*"},
{q:"What happened to the jar?",o:["People put money in it.","It broke.","Rosa put cookies in it."],p:"w:jar",why:"O pote estava vazio e ficou *too heavy to carry*, porque as pessoas fizeram doações."},
{q:"What is the problem at the end?",o:["There are more tickets than seats.","Nobody bought a ticket.","The screen is too small."],p:"muchmany",why:"*“Too many! There are not enough seats.”*"}],
write:{q:"Why was the jar heavy?",start:"It was full",pt:"O pote estava cheio de moedas.",nota:"",en:"{It|The jar} was {full of|filled with} {coins|money|donations}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"20",title:"Demais, poucos, o bastante",sub:"too many, few, enough",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
