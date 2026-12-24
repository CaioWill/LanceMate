/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 5: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Você já provou este prato?|alguma vez; prato = dish|Have you {ever {tasted|tried}|{tasted|tried}} this dish {|before}?
A|Eu nunca comi uma comida tão apimentada.|tão = such, so|I have never {eaten|had|tasted|tried} {such spicy food|food {so|this|that} spicy}.
A|Ela nunca assou um bolo.||She has never {baked|made} a cake {|before}.
A|Vocês já foram àquele restaurante mexicano?|alguma vez; mexicano = Mexican|Have you {ever|} {been to|eaten at|gone to} that Mexican restaurant {|before}?
A|O garçom foi à cozinha. Ele volta logo.|foi e ainda não voltou; logo = soon|The {waiter|server} {has gone|went} {to|into} the kitchen. He {will be|is coming} back soon.
A|Meu pai nunca fritou um ovo na vida.|na vida = in his life|My {father|dad} has never fried an egg in his {|whole|entire} life.
A|Você já queimou o arroz?|alguma vez; arroz = rice|Have you ever {burned|burnt} {the|your|} rice?
A|Nós nunca convidamos os vizinhos para jantar.|em toda a vida|We have never invited {the|our} neighbors {{for|to|over for} dinner|{over|} to have dinner}.
A|Eles já pediram comida pela internet?|alguma vez; pela internet = online|Have they ever {ordered|bought} food {online|on the internet|over the internet}?
A|Esta é a melhor receita que eu já usei.||This is the best recipe {that|} I have ever {used|tried|made}.
A|Eu nunca usei este fogão.||I have never used this {stove|cooker} {|before}.
A|Você já deixou uma gorjeta tão grande?|alguma vez|Have you ever {left|given} {such a {big|large} tip|a tip {this|that|so} {big|large}}?
A|Eu nunca estive com tanta fome.|estar com fome = be hungry|I have never been {so|this|that} hungry {|before}.
A|Os convidados nunca viram uma geladeira tão vazia.|vazia = empty|{The|Our} guests have never seen {such an empty {fridge|refrigerator}|a {fridge|refrigerator} {so|this|that} empty}.
A|Nós nunca pedimos uma refeição tão salgada.|tão = such, so|We have never {ordered|had} {such a salty meal|a meal {so|this|that} salty}.
A|Meu filho nunca cortou pão com esta faca.|cortar em fatias = slice; pão = bread|My son has never {sliced|cut} {|the|any} bread with this knife.
A|Você já tomou sopa em uma tigela de pão?|alguma vez; tomar sopa = have soup|Have you ever {had|eaten} soup {in|from|out of} a bread bowl?
A|Eu nunca fervi leite.|leite = milk|I have never boiled milk {|before}.
A|As crianças nunca estiveram com tanta sede.|estar com sede = be thirsty|The {children|kids} have never been {so|this|that} thirsty.
A|Você já comeu pizza com uma colher?|alguma vez|Have you ever eaten {|a} pizza with a spoon?
B|Quem queimou o jantar?|jantar = dinner|Who {burned|burnt} {the|} dinner?
B|A sopa não está salgada o suficiente.|sopa = soup|The soup is not salty enough.
B|Eu preciso de uma faca para cortar o pão.|cortar em fatias = slice|I need a knife {to {slice|cut}|for {slicing|cutting}} the bread.
B|O garçom esqueceu o nosso pedido.|esquecer = forget|The {waiter|server} {forgot|has forgotten} our order.
B|Você quer um lanche antes da aula?|lanche rápido = snack|{Do you want|Would you like} a snack before {class|the {class|lesson}}?
B|Quantas fatias de bolo você comeu?|bolo = cake|How many {slices|pieces} of cake {did you {eat|have}|have you {eaten|had}}?
B|A água está fervendo. Desligue o fogão.|desligar = turn off|The water is boiling. Turn {off the {stove|cooker}|the {stove|cooker} off}.
B|Eu não convidei ninguém para o almoço.|passado; almoço = lunch|I {did not invite {anyone|anybody}|invited {nobody|no one}} {to|for|over for} lunch.
B|Nós deixamos uma gorjeta na mesa.|passado|We left a tip on the table.
B|Por que as colheres estão na geladeira?||Why are the spoons in the {fridge|refrigerator}?
B|O pão que ela assou estava doce demais.|doce demais = too sweet|The bread {that|which|} she {baked|made} was too sweet.
B|Você está com sede? Há água na geladeira.||Are you thirsty? {There is {some|} water in the {fridge|refrigerator}|The water is in the {fridge|refrigerator}}.
B|Eu gosto de comida apimentada, mas ele não gosta.||I like spicy food, but he {does not|does not like it}.
B|Esta tigela pertence à minha avó.||This bowl {belongs to my {grandmother|grandma}|is my {grandmother's|grandma's}}.
B|Os convidados chegaram com fome.||The guests {arrived hungry|came hungry|got here hungry|got there hungry|were hungry when they arrived}.
B|Qual prato é mais doce?||{Which|What} dish is sweeter?
B|O café da manhã é a refeição mais importante do dia.|café da manhã = breakfast; a mais importante = the most important|Breakfast is the most important meal of the day.
B|Ela estava fritando peixe quando eu cheguei.|peixe = fish|She was frying {|some|the} fish when I {arrived|got {there|here|home}|came|came in}.
B|Prove o molho antes de pôr mais sal.|molho = sauce; pôr mais = add; sal = salt|{Taste|Try} the sauce before {{you add|adding} more salt {|to it}|{you put in|putting in} more salt|you put {|any} more salt in it}.
B|Você pode me dar a receita deste bolo?||{Can|Could|Would|Will} you give me the recipe {for|of} this cake?
C|Eu nunca provei a comida do meu tio, e não quero provar.||I have never {tasted|tried|eaten|had} my uncle's {food|cooking}, and I do not want to {|{taste|try} it}.
C|O seu irmão já foi ao Japão?|alguma vez; Japão = Japan|Has your brother ever {been|gone|traveled} to Japan?
C|Minha irmã foi ao supermercado. A geladeira está vazia.|ainda não voltou; vazia = empty|My sister {has gone|went|is gone} to the {supermarket|grocery store}. {The|Our} {fridge|refrigerator} is empty.
C|Você já esqueceu uma panela no fogão?|alguma vez; esquecer em um lugar = leave; panela = pot|Have you ever {left|forgotten} a {pot|pan} on the {stove|cooker}?
C|Ferva os ovos por dez minutos.|ovo = egg|Boil the eggs for ten minutes.
C|O garçom nunca ouviu uma pergunta tão estranha.|estranha = strange|The {waiter|server} has never heard {such a {strange|weird} question|a question {so|this|that} {strange|weird}}.
C|Nós deveríamos ter convidado mais pessoas.|arrependimento|We should have invited more people.
C|As batatas fritas estão salgadas demais.|batatas fritas = fries|The {|french} fries are too salty.
C|Esta faca não corta nada.||This knife {does not cut {anything|at all}|cuts nothing|will not cut anything}.
C|A receita é da minha avó, e é bem apimentada.||{The|This} recipe {is my {grandmother's|grandma's}|belongs to my {grandmother|grandma}|is from my {grandmother|grandma}}, and it is {very|really|quite|pretty} spicy.
C|Eu não consigo achar a colher grande.||I {can not|could not|am not able to} find the {big|large} spoon.
C|Eu quero pedir o prato mais barato do cardápio.|cardápio = menu|I {want to|would like to} order the cheapest {dish|meal|item} {on|in} the menu.
C|Você já recebeu uma gorjeta?|alguma vez; receber = get|Have you ever {gotten|got|received|been given} a tip?
C|As crianças comeram um lanche doce depois da escola.||The {children|kids} {ate|had} a sweet snack after school.
C|Ninguém gosta de ir para a cama com fome.|ir para a cama = go to bed|{Nobody|No one} likes {to go|going} to {bed|sleep} hungry.
C|Ponha o arroz na tigela azul.|arroz = rice|Put the rice {in|into} the blue bowl.
C|O bolo queimou porque eu dormi.|dormir sem querer = fall asleep|The cake {burned|burnt|got burned|got burnt} because I {fell asleep|slept|was {asleep|sleeping}}.
C|Esta é a refeição mais cara que nós já comemos.||This is the most expensive meal {that|} we have ever {eaten|had}.
C|O nosso convidado estava com sede, mas não quis um lanche.||Our guest was thirsty, but {he|she|} {did not want|did not feel like} {a|any} snack.
C|Eu não sei assar pão, mas sei fritar ovos.|saber fazer = know how to|I {do not know how to|can not} {bake|make} bread, but I {know how to|can} fry {eggs|an egg}.
D|Eu estava com tanta fome que comi duas tigelas de arroz.|tanta = so|I was so hungry {that|} I {ate|had} two bowls of rice.
D|A mulher que assou este bolo morava lá embaixo.|antes, não mais|The woman {who|that} {baked|made} this cake {used to live|lived} downstairs.
D|Nós estávamos pedindo o jantar quando a luz acabou.|a luz acabou = the lights went out|We were ordering {|our|the} dinner when the {{lights|light} went out|power went out}.
D|Você não deveria fritar peixe com a janela fechada.|conselho; fechada = closed|You should not fry fish with the {window|windows} {closed|shut}.
D|O garçom que trabalhava aqui se mudou para o exterior.|antes, não mais|The {waiter|server} {who|that} {used to work|worked} here {moved|has moved} abroad.
D|Eu deveria ter provado a sopa antes de servir.|arrependimento; servir = serve|I should have {tasted|tried} the soup before {serving {|it}|I served it}.
D|Minha avó fervia água neste fogão velho.|antes, não mais|My {grandmother|grandma} {used to boil|boiled|would boil} {|the} water on this old {stove|cooker}.
D|A faca caiu enquanto ela cortava o pão.|cair = fall; cortar em fatias = slice|The knife {fell|dropped} {while|when|as} she was {slicing|cutting} the bread.
D|Você sempre deixa uma gorjeta no táxi?||Do you always {leave a tip|tip|give a tip} in {{the|a} {taxi|cab}|taxis|cabs}?
D|Se você está com sede, beba um pouco de água.||If you are thirsty, {drink|have} {some|a little|a bit of} water.
D|Os lanches que eles vendem na estação são caros.|vender = sell|The snacks {that|which|} they sell {at|in} the station are expensive.
D|O bolo está mais doce do que da última vez.|última vez = last time|The cake is sweeter than {it was|} {|the} last time.
D|Ela pegou emprestada a minha tigela e não devolveu.|devolver = give back|She borrowed my bowl and {she|} {did not {give it back|return it|bring it back}|never {gave it back|returned it|brought it back}|has not {given it back|returned it|brought it back}}.
D|Os vizinhos reclamaram do cheiro de peixe frito.|cheiro = smell|The neighbors complained about the {smell of fried fish|fried fish smell}.
D|A receita diz quanto tempo o bolo leva?|levar tempo = take|Does the recipe say how {long|much time} the cake takes {|to {bake|make}}?
D|Nós chegamos tarde, e não havia comida.||We {arrived|came|got there} late, and there was {no|not any} food {|left}.
D|Eu queimei a mão no fogão ontem.|mão = hand|I {burned|burnt} my hand on the {stove|cooker} yesterday.
D|Os passageiros receberam uma refeição durante o voo.|receber = get; durante = during|The passengers {got|received|were given|had} a meal {during|on} the flight.
D|Por que este queijo é tão salgado?|queijo = cheese|Why is this cheese so salty?
D|Eu convidei os meus pais, mas eles perderam o trem.||I invited my parents, but they missed {the|their} train.
E|Você já comeu em um restaurante sem cardápio?|alguma vez; sem = without; cardápio = menu|Have you ever eaten {in|at} a restaurant {without a menu|with no menu|without menus}?
E|Onde está o gerente? Ele foi almoçar.|ainda não voltou|Where is the manager? {He|She} {has gone|went} {{out|} {to|for} lunch|to {have|eat} lunch}.
E|Eu nunca estive em uma cozinha tão quente.|quente = hot|I have never been in {such a hot kitchen|a kitchen {so|this|that} hot}.
E|Eles se mudaram há um mês e ainda não têm fogão.||They moved {|in|out} {a|one} month ago and {they|} {still do not have a {stove|cooker}|do not have a {stove|cooker} yet|{still|} have no {stove|cooker}}.
E|Quantos convidados vocês chamaram?|chamar para uma festa = invite|How many guests {did you invite|have you invited}?
E|O garçom que nos serviu foi muito gentil.|servir = serve|The {waiter|server} {who|that} served us was {very|really} {kind|nice}.
E|Eu não vou pedir sobremesa. Estou cheio.|plano; sobremesa = dessert|I {am not going to|will not} {order|have} {|a} dessert. I am full.
E|Ela sabe fazer arroz sem queimar.||She {knows how to|can} {make|cook} rice without burning it.
E|As colheres que você comprou são pequenas demais.||The spoons {that|which|} you bought are too small.
E|Este prato é bom, mas o da minha mãe é melhor.||This dish is good, but {my {mother's|mom's}|the one my {mother|mom} makes} is better.
E|Nós já fomos a Salvador duas vezes.|fomos e voltamos; duas vezes = twice|We have {|already} been to Salvador {twice|two times}.
E|Você quer provar? Não está muito apimentado.||{Do you want|Would you like} to {{taste|try} {it|some|this}|try}? It is not {very|too|that|so} spicy.
E|Ponha o leite na geladeira antes de sair.||Put the milk in the {fridge|refrigerator} before {you {leave|go|go out}|{leaving|going out|going}}.
E|Com quem você dividiu o lanche?||{Who did you share {the|your} snack with|With whom did you share {the|your} snack}?
E|Eu não sabia que você cozinhava tão bem.||I did not know {that|} you {{cooked|could cook} so well|were so good at cooking|were such a good cook}.
E|A melhor refeição da viagem foi a mais barata.||The best meal {of|on} the trip was the cheapest {|one}.
E|Ferva a água e ponha o macarrão.|pôr na panela = add; macarrão = pasta|Boil the water and {add the pasta|put {in the pasta|the pasta in}}.
E|Alguém comeu a minha fatia de bolo.||{Someone|Somebody} {ate|has eaten} my {slice|piece} of cake.
E|Ninguém nunca me ensinou a assar um bolo.||{Nobody|No one} {has ever|ever} taught me {how|} to {bake|make} a cake.
E|Quando eu estou com fome, tudo é gostoso.|gostoso = delicious|When I am hungry, everything {is|tastes} {delicious|good}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["taste","provar, ter gosto de","taste the soup",/\btast(e|es|ed|ing)\b/,"Provar roupa é *try on*. Provar comida é *taste* ou *try*."],
["recipe","receita","a recipe for bread",/\brecipes?\b/,"Só de cozinha. A receita do médico é *prescription*."],
["spicy","apimentado","spicy food",/\bspic(y|ier|iest)\b/,"*Hot* também serve, mas pode ser só “quente”."],
["sweet","doce","a sweet cake",/\bsweet(er|est|s)?\b/,"O sabor. A sobremesa é *dessert*."],
["salty","salgado","too salty",/\bsalt(y|ier|iest)\b/,"O sal é *salt*. Com *y*, vira “salgado”."],
["dish","prato (comida)","my favorite dish",/\bdish(es)?\b/,"O prato de louça é *plate*. A comida pronta é *dish*."],
["meal","refeição","a big meal",/\bmeals?\b/,"Café, almoço e jantar são *meals*."],
["boil","ferver, cozinhar na água","boil the water",/\bboil(s|ed|ing)?\b/],
["fry","fritar","fry an egg",/\bfr(y|ies|ied|ying)\b/,"O *y* vira *i*: *fried*. Batatas fritas são *fries*."],
["bake","assar (no forno)","bake a cake",/\bbak(e|es|ed|ing)\b/,"Pão, bolo e torta. Carne no forno é *roast*."],
["slice","fatia, fatiar","a slice of bread",/\bslic(e|es|ed|ing)\b/],
["spoon","colher","a big spoon",/\bspoons?\b/],
["knife","faca","a sharp knife",/\bkni(fe|ves)\b/,"O *k* não tem som. No plural, *knives*."],
["bowl","tigela","a bowl of rice",/\bbowls?\b/],
["stove","fogão","on the stove",/\bstoves?\b/,"O forno é *oven*.",["cooker"]],
["fridge","geladeira","in the fridge",/\bfridges?\b/,"Forma curta de *refrigerator*.",["refrigerator"]],
["order","pedir, pedido","order dinner",/\border(s|ed|ing)?\b/,"No restaurante, pedir é *order*. Pedir um favor é *ask for*."],
["waiter","garçom","call the waiter",/\bwaiters?\b/,"Garçonete é *waitress*. *Server* serve para os dois.",["server"]],
["tip","gorjeta","leave a tip",/\btip(s|ped|ping)?\b/,"*Tip* também é uma dica."],
["snack","lanche rápido","an afternoon snack",/\bsnacks?\b/,"Coisa pequena entre as refeições."],
["hungry","com fome","I am hungry",/\bhungry\b/,"Fome é com *be*: *I am hungry*, não *I have hungry*."],
["thirsty","com sede","are you thirsty?",/\bthirsty\b/,"Sede é com *be*: *I am thirsty*."],
["guest","convidado, hóspede","our guests",/\bguests?\b/],
["burn","queimar","burn the rice",/\bburn(s|ed|t|ing)?\b/,"O passado é *burned* ou *burnt*. Os dois valem."],
["invite","convidar","invite a friend",/\binvit(e|es|ed|ing)\b/,"Convidar alguém **para** algo: *invite her to dinner*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você quer saber se um amigo já provou comida japonesa, alguma vez na vida. O que você pergunta?",["Did you already ate Japanese food?","Have you ever eaten Japanese food?","Are you ever eat Japanese food?"],1,"Experiência na vida, sem data: *have* + *ever* + terceira forma. Errar neste passo não conta."]}],
[{r:[["*Have you ever burned the rice?*","Você já queimou o arroz? (alguma vez na vida)"],["*I have never baked a cake.*","Eu nunca assei um bolo. (até hoje)"],["*I burned the rice yesterday.*","Eu queimei o arroz ontem. (tem data)"]]},
 {q:["d1","O que as duas primeiras frases têm em comum?",["Dizem o dia em que aconteceu","Falam da vida toda, sem dizer quando"],1,"Sem data, é experiência: *have* + terceira forma."]},
 {q:["d2","Na terceira, por que não há *have*?",["Porque *yesterday* diz quando foi","Porque *burned* é irregular"],0,"Com data, o *have* sai e fica só o passado comum."]}],
[{t:"“Já” e “nunca” **na vida** pedem *have* ou *has* + *ever* ou *never* + terceira forma."},
 {r:[["Pergunta: *ever* antes da terceira forma","*Have you ever eaten fish?*"],["Nunca: *never* no lugar de *not*","*She has never fried an egg.*"],["O melhor que eu já…","*The best cake I have ever eaten.*"]]},
 {h:"Been ou gone"},{r:[["*She has been to Japan.*","Ela já foi ao Japão. Foi e voltou."],["*She has gone to Japan.*","Ela foi ao Japão. Ainda está lá."]]}],
[{r:[["*Have you ever been to Bahia?*","Não *Did you already go to Bahia?*","“Já” de experiência é *ever*. *Already* é “já, antes do esperado”: *I have already eaten*."],["*I have never seen snow.*","Não *I have not never seen snow*.","*Never* já nega. Uma negação só."],["*I went there last year.*","Não *I have been there last year*.","Com data no passado, só o passado comum."],["*I am hungry.*","Não *I have hungry*.","Fome e sede vão com *be*: *I am hungry*, *I am thirsty*."]]}],
[],
[{r:[["Já, alguma vez?","*Have you ever* + terceira forma: *Have you ever baked bread?*"],["Nunca","*I have never* + terceira forma: *I have never baked bread.*"],["Foi e voltou","*been*: *I have been to Salvador.*"],["Foi e está lá","*gone*: *He has gone to lunch.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"perfever",q:"“Você já comeu peixe cru?” Complete:",f:"Have you ___ eaten raw fish?",o:["already","ever","never"],a:1,why:"Experiência na vida, em pergunta: *ever*. *Raw* é cru."},
{p:"perfever",q:"Complete:",f:"My brother has never ___ a cake.",o:["baked","bake","baking"],a:0,why:"Depois de *has never*, vem a terceira forma: *baked*."},
{p:"beengone",q:"O garçom foi à cozinha e ainda está lá. Complete:",f:"The waiter has ___ to the kitchen.",o:["been","went","gone"],a:2,why:"Foi e não voltou: *gone*. *Been* seria foi e voltou."},
{p:"beengone",q:"“Eu já fui a Recife.” Qual está certa?",f:"",o:["I have been to Recife.","I have gone to Recife.","I have been in the Recife."],a:0,why:"Você foi e voltou, e está contando: *been to*."},
{p:"perf",q:"“Eu queimei a mão ontem.” Qual está certa?",f:"",o:["I have burned my hand yesterday.","I burned my hand yesterday."],a:1,why:"*Yesterday* diz quando foi, então só o passado comum."},
{p:"w:hungry",q:"“Estou com fome.” Qual está certa?",f:"",o:["I have hungry.","I am with hungry.","I am hungry."],a:2,why:"*Hungry* é uma qualidade, como *tired*: vai com *be*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
perfever|Você já viu neve?|alguma vez; neve = snow|Have you ever seen snow?
perfever|Eu nunca dirigi um caminhão.||I have never driven a truck {|before}.
perfever|Ela já morou no exterior?|alguma vez|Has she ever lived abroad?
perfever|Nós nunca perdemos um voo.|em toda a vida|We have never missed a flight.
perfever|Este é o melhor café que eu já tomei.||This is the best coffee {that|} I have ever {had|drunk|tasted}.
perfever|Meus pais nunca andaram de avião.|andar de avião = fly|My parents have never {flown|been on {a plane|an airplane}} {|before}.
beengone|Você já foi a Recife?|alguma vez|Have you ever been to Recife?
beengone|Ela não está aqui. Ela foi à farmácia.|ainda não voltou|She is not here. She has gone to the {pharmacy|drugstore}.
beengone|Eu já fui àquele hotel três vezes.|fui e voltei; três vezes = three times|I have been to that hotel three times.
beengone|Meu tio nunca foi à praia.|praia = beach|My uncle has never been to the beach.
beengone|Onde estão as crianças? Elas foram para a escola.|ainda estão lá|Where are the {children|kids}? They have gone to school.
beengone|Nós já fomos à casa deles.|fomos e voltamos|We have {|already} been to their {house|place|home}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|perfever|Você já provou esta sopa?|Have you ever tasted this soup?|Have you never tasted this soup?|Did you ever taste this soap?|*Ever* e *never* só mudam no “n” do começo. *Soap* é sabão e soa como “soup” com “ou”.
L|Eu nunca comi neste restaurante.|em toda a vida|I have never eaten {at|in} this restaurant.#*I’ve never* sai em um sopro só: “aiv névar”.
L|O garçom trouxe o prato errado.||The {waiter|server} brought the wrong dish.#O *w* de *wrong* não tem som, e *brought* soa como “brót”.
H|beengone|Ela foi ao mercado e ainda não voltou.|She has gone to the store.|She has been to the store.|She is going to the store.|*Gone* tem um “ó” aberto. *Been* soa como “bin”.
L|Você está com fome ou com sede?||Are you hungry or thirsty?#Em *thirsty*, a língua fica entre os dentes no começo.
L|Ela já queimou o jantar duas vezes.|duas vezes = twice|She has {|already} {burned|burnt} {|the} dinner twice.#*Twice* rima com *nice* e termina em “s”.
H|w:knife|Há uma faca na mesa.|There is a knife on the table.|There is a wife at the table.|There is a night on the table.|O *k* de *knife* não tem som, mas o “n” tem. *Wife* é esposa.
L|Nós precisamos de tigelas maiores.||We need bigger bowls.#*Bowls* tem som de “bouls”, com “l” no fim.
H|w:bake|Ela assa pão todo sábado.|She bakes bread every Saturday.|She breaks bread every Saturday.|She baked bread every Saturday.|*Bakes* não tem “r”. *Breaks* tem.
L|Quem convidou todas estas pessoas?|passado|Who invited all these people?#*Invited* tem três partes: o *-ed* se ouve inteiro, porque vem depois de *t*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The First Dinner",art:"burn",news:[["laugh","rir"],["smell","cheirar"],["smoke","fumaça"],["yet","ainda (na negativa)"]],
G:{fish:["fish","peixe"],left:["left","aqui: sobrou"],first:["first","primeiro, primeira"],everything:["everything","tudo"],"at all":["at all","nem um pouco"]},
text:[
[["Mr.\u00a0Duarte has never cooked for guests.","O senhor Duarte nunca cozinhou para convidados."],["But last week, Rosa sent him a recipe from her restaurant.","Mas, na semana passada, Rosa enviou a ele uma receita do restaurante dela."],["It was the fish that they used to eat in the village.","Era o peixe que eles comiam na vila."],["“Have you ever made it?” she asked on the phone.","“Você já fez esse prato?”, ela perguntou ao telefone."],["“No,” he said, “but I have eaten it a hundred times!”","“Não”, disse ele, “mas já comi umas cem vezes!”"]],
[["So he invited Nina and Theo to dinner.","Então ele convidou Nina e Theo para jantar."],["He boiled the rice, sliced the bread and put four bowls on the table.","Ele cozinhou o arroz, fatiou o pão e pôs quatro tigelas na mesa."],["The fish was on the stove, and it smelled good.","O peixe estava no fogão, e cheirava bem."],["Then the phone rang. It was Rosa again.","Então o telefone tocou. Era Rosa de novo."]],
[["They talked for forty minutes.","Eles conversaram por quarenta minutos."],["When the guests arrived, there was smoke in the kitchen.","Quando os convidados chegaram, havia fumaça na cozinha."],["“I have never seen such a black fish,” Theo said.","“Eu nunca vi um peixe tão preto”, disse Theo."],["Everybody laughed, and Mr.\u00a0Duarte laughed too.","Todo mundo riu, e o senhor Duarte riu também."]],
[["“Where is Biscuit?” Nina asked.","“Onde está o Biscuit?”, perguntou Nina."],["“He has gone to the kitchen.”","“Ele foi para a cozinha.”"],["The dog was hungry, and there was no fish left at all.","O cachorro estava com fome, e não sobrou nada do peixe."],["In the end, they ate rice, bread and a very sweet cake.","No fim, eles comeram arroz, pão e um bolo muito doce."],["“Rosa has never been to this city,” Mr.\u00a0Duarte said. “Not yet.”","“Rosa nunca veio a esta cidade”, disse o senhor Duarte. “Ainda não.”"]]],
ask:[
{q:"Has Mr.\u00a0Duarte ever cooked this fish before?",o:["No, but he has eaten it many times.","Yes, he cooks it every week.","Yes, he cooked it in the village."],p:"perfever",why:"Ele responde: *No, but I have eaten it a hundred times!*"},
{q:"Why did the fish burn?",o:["Because he was talking to Rosa on the phone.","Because the stove was too old.","Because he went to the store."],p:"w:burn",why:"O texto diz: *They talked for forty minutes.* Enquanto isso, o peixe ficou no fogão."},
{q:"Where was the dog at the end?",o:["He was still in the kitchen.","He was at the restaurant.","He was with Rosa."],p:"beengone",why:"*He has gone to the kitchen*: foi e ainda estava lá."}],
write:{q:"What did they eat for dinner?",start:"They ate",pt:"Eles comeram arroz, pão e bolo.",nota:"arroz = rice; pão = bread; bolo = cake",en:"They {ate|had} {rice{,|} bread and {|a|a sweet|a very sweet|sweet|some} cake|rice{,|} {|a} cake and bread|bread{,|} rice and {|a|a sweet|a very sweet|sweet|some} cake|{|only} rice and bread|bread and rice}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"5",title:"Coisas que eu já fiz",sub:"have you ever, never, been, gone",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
