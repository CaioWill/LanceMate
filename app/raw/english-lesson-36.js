/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 36: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu preferia que você falasse comigo em vez de ficar emburrado.|comece com I would rather; ficar emburrado = sulk; em vez de = instead of|I would rather {|that }you {talked|spoke} {to|with} me instead of sulking.
A|Eu preferia que você não roncasse tão alto.|comece com I would rather; roncar = snore; tão alto = so loudly|I would rather {|that }you did not snore so {loudly|loud}.
A|Já está na hora de nós irmos embora.|comece com It is time; ir embora = leave|It is time {|that }we {left|went home}.
A|Já está na hora de você esquecer esse rancor.|comece com It is time; rancor = grudge|It is time {|that }you {forgot|forgot about|let go of|dropped} {that|this} grudge.
A|Ele fala como se soubesse tudo.|como se = as if|He {talks|speaks} {as if|as though} he knew everything.
A|Ela me trata como se eu fosse criança.|tratar = treat|She treats me {as if|as though} I {were|was} a {child|kid}.
A|Eu preferia que você não me provocasse na frente dos outros.|comece com I would rather; provocar, de brincadeira = tease|I would rather {|that }you did not tease me in front of {other people|others|everyone|everybody}.
A|Já está na hora de o seu filho arrumar o próprio quarto.|comece com It is time; arrumar = tidy|It is time {|that }your son {tidied|tidied up|cleaned} his own room.
A|Não me trate como se eu fosse enxerido.|enxerido = nosy; tratar = treat|Do not treat me {as if|as though|like} I {were|was} nosy.
A|Você preferia que eu parasse de pegar no seu pé?|use rather; pegar no pé de = nag|Would you rather {|that }I stopped nagging you?
A|Ela reagiu como se eu a tivesse insultado.|já aconteceu; insultar = insult|She reacted {as if|as though} I had insulted her.
A|Não está na hora de você pôr limites?|comece com Is it not time; pôr limites = set boundaries|Is it not time {|that }you set {|some }boundaries?
A|Eu preferia que você não batesse a porta.|comece com I would rather; bater, com força = slam|I would rather {|that }you did not slam the door.
A|Ela age como se não nos tolerasse.|agir = act|She {acts|behaves} {as if|as though} she {did not|could not} tolerate us.
A|Já está na hora de ele arrumar a cozinha.|comece com It is time; arrumar = tidy|It is time {|that }he {tidied|tidied up|cleaned} the kitchen.
A|O meu pai preferia que nós não provocássemos a nossa irmã.|use rather; provocar, de brincadeira = tease|My {father|dad} would rather {|that }we did not tease our sister.
A|Ele me deu bronca como se eu fosse o filho dele.|dar bronca = scold|He scolded me {as if|as though} I {were|was} his son.
A|Você preferia que eu não falasse palavrão?|use rather; falar palavrão = swear|Would you rather {|that }I did not {swear|curse}?
A|Já está na hora de nós pararmos de mimar os gatos.|comece com It is time; mimar = spoil|It is time {|that }we stopped spoiling the cats.
A|Você fala como se a bagunça fosse minha.|bagunça = mess|You {talk|speak} {as if|as though} the mess {were|was} mine.
B|Você está sendo sarcástico?||Are you being sarcastic?
B|O vento bateu a porta.|bater, com força = slam|The wind slammed the door{| shut}.
B|Ela pega no meu pé por causa da bagunça.|pegar no pé de = nag; por causa de, aqui = about|She {nags|nags at|is always nagging} me about the mess.
B|De quem é a vez de fazer as tarefas de casa?|tarefas de casa = chores|Whose turn is it to do the {chores|housework}?
B|Ele fica teimoso quando está de mau humor.|de mau humor = in a bad mood|He {gets|is|becomes} stubborn when he is in a bad mood.
B|O meu vizinho é enxerido.|enxerido = nosy|My neighbor is nosy.
B|Ele ficou emburrado, e o jantar foi constrangedor.|ficar emburrado = sulk; constrangedor = awkward|He sulked, and {|the }dinner was awkward.
B|Que alívio! Eu achei que estava encrencado.|encrencado = in trouble|What a relief! I thought {|that }I was in trouble.
B|O meu tio rabugento guarda rancor.|rabugento = grumpy; guardar rancor = hold a grudge|My grumpy uncle holds {a grudge|grudges}.
B|A minha avó mima os netos.|mimar = spoil; netos = grandchildren|My {grandmother|grandma} spoils {her|the} grandchildren.
B|Não fale palavrão na frente das crianças.|falar palavrão = swear|Do not {swear|curse} in front of the {children|kids}.
B|Por que você é tão rabugento de manhã?|rabugento = grumpy|Why are you so grumpy in the {morning|mornings}?
B|Ele é teimoso como uma mula.|mula = mule|He is {as |}stubborn as a mule.
B|A nossa vizinha é muito atenciosa.|atencioso = considerate|Our neighbor is very {considerate|thoughtful}.
B|O meu avô ronca como um urso.|roncar = snore|My {grandfather|grandpa} snores like a bear.
B|Você me insultou.||You {insulted|have insulted} me.
B|A professora deu bronca nos dois pela falta de educação.|dar bronca = scold; falta de educação = bad manners|The teacher scolded {both of them|them both|the two of them} for {their |}bad manners.
B|Cadê a sua educação?|educação, aqui = manners|Where are your manners?
B|Você se meteu em confusão de novo?|se meter em confusão = get in trouble|{Did you get|Have you gotten|Are you} {in|into} trouble again?
B|Quem tolera tudo não tem limites.|comece com People|People {who|that} tolerate everything {have no|do not have any|do not have} {boundaries|limits}.
C|É falta de educação bater a porta.|falta de educação = bad manners; bater, com força = slam|It is {bad manners|rude} to slam {the door|a door|doors}.
C|O meu irmão me provoca quando está de bom humor.|de bom humor = in a good mood|My brother teases me when he is in a good mood.
C|Arrume esta bagunça, por favor.|arrumar = tidy up|{Tidy|Clean} up this mess, please.
C|Lavar a louça é a tarefa de que eu menos gosto.|louça = dishes; de que eu menos gosto = I like least|{Washing|Doing} the dishes is {the chore {|that }I like {|the }least|my least favorite chore}.
C|As crianças fazem as tarefas de casa antes de brincar.||The {children|kids} do {their|the} {chores|housework} before {playing|they play}.
C|Não guarde rancor, isso só traz problemas.|guardar rancor = hold a grudge; problemas, aqui = trouble|Do not hold {a grudge|grudges}, {it|that} only {brings|causes} trouble.
C|A piada dele foi sarcástica, não engraçada.||His joke was sarcastic, not funny.
C|Eu não estou com humor para piadas.|estar com humor = be in the mood|I am not in {the|a} mood for jokes.
C|Uma pessoa atenciosa não é enxerida.|enxerido = nosy|A {considerate|thoughtful} person is not nosy.
C|Você precisa pôr limites.|pôr, aqui = set|You need to set {|some }boundaries.
C|Foi um alívio não ter que tolerar o barulho.||It was a relief not to have to {tolerate|put up with} the noise.
C|Foi um alívio ouvir a sua voz.||It was a relief to {|be able to }hear your voice.
C|É constrangedor quando ela fica emburrada.|constrangedor = awkward; ficar emburrado = sulk|It is awkward when she sulks.
C|Pegar no pé de gente teimosa não funciona.|pegar no pé de = nag; comece com Nagging|Nagging stubborn people does not work.
C|O cachorro ronca mais do que eu.||The dog snores more than {I do|me|I}.
C|Foi constrangedor quando ele insultou o garçom.||It was {awkward|embarrassing} when he insulted the waiter.
C|Vocês mimam demais essa criança.||You {|guys |two }spoil {that|this} {child|kid} too much.
C|O porteiro é rabugento, mas é atencioso.|porteiro = doorman|The doorman is grumpy, but {he is |}considerate.
C|A mãe dele deu bronca nele por falar palavrão.||His {mother|mom} scolded him for {swearing|cursing}.
C|Por que você é sempre tão sarcástico?||Why are you always {so|this|being so} sarcastic?
D|Se ele não fosse tão teimoso, nós teríamos resolvido isso ontem.||If he {were|was} not so stubborn, we would have solved {this|it|that} yesterday.
D|A mãe que mima o filho também dá bronca nele.||The mother {who|that} spoils her son also scolds him.
D|Quem fez esta bagunça deveria arrumar tudo.|quem, aqui = whoever|{Whoever|The person who} made this mess should {tidy|clean} {everything up|up everything|it all up|it up}.
D|Eu me arrependo de ter insultado o meu chefe.||I regret {insulting|having insulted} my boss.
D|Se eu não pegasse no pé dele, ele não ajudaria.|pegar no pé de = nag|{If I did not nag him, he would not help|He would not help if I did not nag him}.
D|Ela está emburrada desde que eu pedi ajuda.|ficar emburrado = sulk; está assim até agora|She has been sulking {ever |}since I asked for help.
D|As tarefas de casa já foram feitas.||The chores {have already been|were already} done.
D|Embora fosse constrangedor, eu contei a verdade.||{Although|Even though|Though} it was {awkward|embarrassing}, I told the truth.
D|Eu queria que a minha tia fosse menos enxerida.|queria, aqui = I wish; enxerido = nosy|I wish {|that }my aunt {were|was} less nosy.
D|Ele perguntou por que eu tinha batido a porta.|bater, com força = slam|He asked {|me }why I had slammed the door.
D|Se você for atencioso, ninguém vai reclamar.||If you are {considerate|thoughtful}, {nobody|no one} {will|is going to} complain.
D|Piadas sarcásticas não são toleradas aqui.||Sarcastic jokes are not tolerated here.
D|Ela estaria de melhor humor se tivesse dormido.|de melhor humor = in a better mood|{She would be in a better mood if she had {slept|gotten some sleep}|If she had slept, she would be in a better mood}.
D|Se você roncasse menos, eu dormiria melhor.||{If you snored less, I would sleep better|I would sleep better if you snored less}.
D|O meu vizinho guarda rancor de mim há dez anos.|guardar rancor de = hold a grudge against|My neighbor has {held|been holding} a grudge against me for {ten} years.
D|Que alívio não ter que acordar cedo!||What a relief not {to have|having} to {wake|get} up early!
D|Ele está acostumado a ser provocado pelos irmãos.|estar acostumado = be used to|He is used to being teased by his {brothers|siblings}.
D|Ela me ensinou a pôr limites.||She taught me {|how }to set {|some }boundaries.
D|Você estaria encrencado se ela soubesse?||{Would you be in trouble if she knew|If she knew, would you be in trouble}?
D|Um vizinho rabugento é melhor do que um barulhento.|barulhento = noisy|A grumpy neighbor is better than a {noisy|loud} one.
E|Desculpe incomodar, você tem um minuto?||{Sorry|I am sorry} to {bother|disturb} you, do you have a {minute|moment|second}?
E|Foi mal, eu não te vi.|foi mal = my bad|{My bad|Sorry|I am sorry}, I did not see you.
E|Você se importa se eu sentar aqui?|se importar = mind|{Do you mind if I {sit|sit down}|Would you mind if I {sat|sit}} here?
E|Deixe o seu irmão em paz.|deixar em paz = leave alone|Leave your brother {alone|in peace}.
E|Com licença, tem alguém sentado aqui?|a pergunta comum é sobre o lugar: seat; ocupado = taken|Excuse me, {is this seat taken|is {anyone|anybody|someone|somebody} sitting here}?
E|Por que você está sussurrando?||{Why are you whispering|How come you are whispering}?
E|Eu juro que não fui eu.|jurar = swear|I swear {|that }it was not me.
E|Ela tem boas maneiras.||She {has {good|nice} manners|is well mannered|is polite}.
E|Faça o que você quiser.||Do {what|whatever} you want.
E|Por mim, tudo bem.|tudo bem, aqui = fine|{It|That} is {fine|okay|OK|all right} {with|by} me.
E|Você quer uma mão com as malas?|uma mão, ajuda = a hand|Do you {want|need} {a hand|help|some help} with {the|your|those} {bags|suitcases|luggage}?
E|Não precisa gritar, eu estou do seu lado.|gritar = shout|{You do not {have|need} to|There is no need to} {shout|yell|scream}, I am {|right }next to you.
E|Quem fez essa bagunça na cozinha?||Who made {this|that} mess in the kitchen?
E|Eu sei que não é da minha conta, mas você está bem?|da minha conta = my business|I know {|that }it is {none of|not} my business, but are you {okay|OK|all right}?
E|Eu perdi a paciência com ele.|perder a paciência = lose my patience|I lost {my |}patience with him.
E|Hoje eu só quero silêncio.||{Today I {just|only} want {|some }silence|I {just|only} want {|some }silence today}.
E|Cuidado com o que você fala.||{Be careful {with |}what you say|Watch what you say}.
E|Dá para abaixar o som?|abaixar o som = turn it down|{Can|Could} you turn {it|the volume|the music|the sound} down?
E|Eu nem percebi.|nem, aqui = did not even|I did not even {notice|realize}.
E|Não foi nada, acontece.|respondendo a um pedido de desculpas|{It is okay|It is OK|It is all right|No problem|No worries|It is nothing|It was nothing|Do not worry}, it happens.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["slam","bater com força","slam the door",/\bslam(s|med|ming)?\b/,"É fechar com força e barulho."],
["sarcastic","sarcástico","a sarcastic joke",/\bsarcastic\b/,"","irônico".split("|")],
["tease","provocar, de brincadeira","tease your brother",/\bteas(e|es|ed|ing)\b/,"","zoar|implicar|caçoar|provocar".split("|")],
["scold","dar bronca","scold a child",/\bscold(s|ed|ing)?\b/,"","repreender|ralhar|brigar com".split("|")],
["spoil","mimar, estragar","spoil the dog",/\bspoil(s|ed|ing)?\b/,"Comida estragada também: *spoiled milk*."],
["swear","jurar, falar palavrão","swear in public",/\b(swear(s|ing)?|swore|sworn)\b/,"São dois sentidos: *I swear* é “eu juro”.","xingar".split("|")],
["insult","insultar, insulto","insult the waiter",/\binsult(s|ed|ing)?\b/],
["snore","roncar","snore all night",/\bsnor(e|es|ed|ing)\b/],
["tolerate","tolerar","tolerate the noise",/\btolerat(e|es|ed|ing)\b/,"","aguentar|suportar".split("|")],
["tidy","arrumar, arrumado","tidy your room",/\btid(y|ies|ied|ying|ier|iest)\b/,"","organizar|arrumada".split("|")],
["mess","bagunça","make a mess",/\bmess(es)?\b/,"Fazer bagunça é *make a mess*."],
["chore","tarefa de casa","do the chores",/\bchores?\b/,"É limpar, lavar, varrer. A tarefa da escola é *homework*.","tarefa doméstica|serviço de casa".split("|")],
["trouble","encrenca, problema","be in trouble",/\btroubles?\b/,"Quem está encrencado está *in trouble*.","confusão|problemas".split("|")],
["manners","educação, boas maneiras","good manners",/\bmanners\b/,"*Education* é o estudo. A educação à mesa é *manners*.","maneiras|modos".split("|")],
["boundary","limite (entre pessoas)","set boundaries",/\bboundar(y|ies)\b/,"","limites|fronteira".split("|")],
["nosy","enxerido","a nosy neighbor",/\bnosy\b/,"Vem de *nose*, nariz: quem mete o nariz em tudo.","intrometido|curioso demais|bisbilhoteiro".split("|")],
["sulk","ficar emburrado","sulk all day",/\bsulk(s|ed|ing)?\b/,"É ficar de cara fechada, sem falar.","emburrar|fazer bico|ficar de bico".split("|")],
["mood","humor (de momento)","in a good mood",/\bmoods?\b/,"De mau humor: ***in a** bad mood*."],
["awkward","constrangedor","an awkward silence",/\bawkward\b/,"","sem jeito|desajeitado|embaraçoso".split("|")],
["relief","alívio","What a relief!",/\brelief\b/],
["nag","pegar no pé de","nag someone about it",/\bnag(s|ged|ging)?\b/,"É repetir a mesma cobrança: *She **nags** me about the mess*.","cobrar|encher o saco|azucrinar".split("|")],
["grumpy","rabugento","a grumpy neighbor",/\bgrump(y|ier|iest)\b/,"","mal-humorado|resmungão".split("|")],
["stubborn","teimoso","as stubborn as a mule",/\bstubborn\b/],
["considerate","atencioso","a considerate neighbor",/\bconsiderate\b/,"É quem pensa nos outros.","gentil|solícito".split("|")],
["grudge","rancor","hold a grudge",/\bgrudges?\b/,"Guardar rancor é ***hold** a grudge*. De alguém: *against*.","mágoa|ressentimento".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você divide a casa, e a pessoa fuma na sala. Qual pedido soa educado e natural?",["I would rather you don’t smoke here.","I would rather you didn’t smoke here.","I prefer that you not smoked here."],1,"O pedido é sobre agora, mas o verbo dá um passo para o passado. Errar neste passo não conta."]}],
[{r:[["*I **would rather** you **didn’t** smoke.*","Eu preferia que você não fumasse. É um pedido, com jeito."],["***It’s time** we **left**.*","Já está na hora de a gente ir. E já devia ter ido."],["*He talks **as if** he **knew** everything.*","Ele fala como se soubesse tudo. Mas não sabe."]]},
 {q:["d1","*It’s time we left.* A gente já foi embora?",["Sim","Não, ainda não"],1,"*Left* está no passado, mas fala de agora: ainda estamos aqui."]},
 {q:["d2","*She acts as if she were rich.* Ela é rica?",["Provavelmente não","Com certeza sim"],0,"Ela age como se fosse. O passo para o passado mostra que não é verdade."]}],
[{t:"As três formas pedem a mesma coisa: **o verbo dá um passo para o passado**, mesmo falando de agora."},
 {r:[["prefiro que","I would rather you **stayed**."],["prefiro que não","I would rather you **did not** stay."],["já está na hora","It is time we **went**."],["como se","He acts as if he **were** the boss."]]},
 {t:"Na fala, *I would rather* vira *I’d rather*, “aid-ré-dâr”."},
 {h:"Uma pessoa só ou duas"},{t:"Se quem prefere é quem faz, o verbo fica puro: *I would rather **stay***. Se é outra pessoa que faz, vai para o passado: *I would rather **you stayed***."},
 {h:"Como se, no passado"},{t:"Se já aconteceu, use *had*: *She reacted as if I **had insulted** her*."}],
[{r:[["*I would rather you **came**.*","Não *I would rather you come*.","É outra pessoa que faz? Passo para o passado."],["*It is time we **left**.*","Não *It is time we leave*.","Também existe *It is time to leave*, sem dizer quem."],["*as if he **knew***","Não *like if he knows*.","“Como se” é *as if* ou *as though*."],["*as if I **were***","*As if I was* também se ouve.","Com *as if*, *were* serve para todas as pessoas."]]}],
[],
[{r:[["Eu preferia que você…","*I would rather you **did**…*"],["Já está na hora de nós…","*It is time we **did**…*"],["Como se…","*As if he **did**…*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"ratherpast",q:"“Eu preferia que você ficasse.” Complete:",f:"I would rather you ___.",o:["stay","will stay","stayed"],a:2,why:"É outra pessoa que faz, então o verbo dá um passo para o passado: *stayed*."},
{p:"ratherpast",q:"“Eu prefiro ficar em casa.” Quem prefere é quem fica. Complete:",f:"I would rather ___ home.",o:["stay","stayed","to stay"],a:0,why:"Uma pessoa só: verbo puro, sem *to*."},
{p:"timepast",q:"“Já está na hora de ele procurar um emprego.” Complete:",f:"It is time he ___ for a job.",o:["looks","looked","look"],a:1,why:"*It is time he* pede o passo para o passado: *looked*."},
{p:"asif",q:"“Ela age como se fosse a dona.” Complete:",f:"She acts ___ she were the owner.",o:["like as","how if","as if"],a:2,why:"“Como se” é *as if*."},
{p:"asif",q:"“Ele fala como se tivesse visto tudo.” Já aconteceu. Complete:",f:"He talks as if he ___ everything.",o:["had seen","has seen","sees"],a:0,why:"Para o que veio antes, *had* + a terceira forma."},
{p:"w:grudge",q:"“Ele guarda rancor de mim.” Complete:",f:"He ___ a grudge against me.",o:["keeps on","saves","holds"],a:2,why:"Guardar rancor é *hold a grudge*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
ratherpast|Eu preferia que você viesse amanhã.|comece com I would rather|I would rather {|that }you came tomorrow.
ratherpast|Eu preferia que ela não soubesse.|comece com I would rather|I would rather {|that }she did not know.
ratherpast|Nós preferíamos que eles ficassem no hotel.|comece com We would rather|We would rather {|that }they stayed {at|in} the hotel.
ratherpast|Você preferia que eu dirigisse?|use rather|Would you rather {|that }I drove?
timepast|Já está na hora de você ir para a cama.|comece com It is time|It is time {|that }you went to bed.
timepast|Já está na hora de nós comprarmos um carro novo.|comece com It is time|It is time {|that }we {bought|got} a new car.
timepast|Já está na hora de ela saber a verdade.|comece com It is time|It is time {|that }she knew the truth.
timepast|Já está na hora de eles pararem de reclamar.|comece com It is time|It is time {|that }they stopped complaining.
asif|Ela canta como se estivesse sozinha.||She sings {as if|as though} she {were|was} alone.
asif|Ele me olhou como se não me conhecesse.||He looked at me {as if|as though} he did not know me.
asif|Eles gastam como se fossem ricos.||They spend {|money }{as if|as though} they were rich.
asif|Você parece que não dorme há uma semana.|comece com You look as if; já aconteceu|You look {as if|as though} you {had not slept|have not slept} {for|in} {a|one} week.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|ratherpast|Eu preferia que você ficasse.|I would rather you stayed.|I would rather you say it.|I would rather not stay.|O *d* de *stayed* quase some. O que ajuda é o *you*: outra pessoa é quem fica.
L|Já está na hora de nós irmos.|ir, aqui = go|It is time we went.#*It’s time we* sai colado: “its-táim-ui”.
T|w:chore|Eu coloquei uma lista na geladeira. Segunda, terça e quarta são minhas. Quinta e sexta são suas. No fim de semana, a gente faz junto. Isso faz três semanas. Eu já lavei a sua louça onze vezes, eu contei. Não estou bravo, de verdade. Eu só acho que a lista não está funcionando, então estou pensando em esconder todos os pratos, menos dois.|I put a list on the fridge. Monday, Tuesday and Wednesday are mine. Thursday and Friday are yours. On weekends, we do it together. That was three weeks ago. Since then, I have washed your dishes eleven times. I counted. I am not angry, really. I just think that the list is not working, so I am thinking about hiding all the plates except two.|What is the real problem?|The roommate does not do their share.|There are not enough plates.|The list got lost.|A pessoa lavou a louça do outro onze vezes: *I have washed your dishes eleven times*.
L|Ela fala como se fosse a dona.||She talks as if she were the owner.#*As if she* se junta: “ézif-xi”.
T|w:apologize|Oi, sou eu. Olha, sobre ontem à noite. Eu não deveria ter falado aquilo na frente da sua família. Eu achei que era engraçado, e só percebi depois, quando ninguém riu. Não vou dizer que eu estava cansado, porque isso não muda nada. Eu errei. Não precisa me ligar de volta. Eu só queria que você ouvisse isso de mim, e não de outra pessoa.|Hi, it is me. Listen, about last night. I should not have said that in front of your family. I thought it was funny, and I only understood later, when nobody laughed. I am not going to say that I was tired, because that changes nothing. I was wrong. You do not have to call me back. I just wanted you to hear this from me, and not from somebody else.|What makes this a good apology?|The speaker does not make excuses.|The speaker explains that he was tired.|The speaker promises to bring a gift.|Ele diz que o cansaço não muda nada: *I was wrong*, sem desculpa.
L|Eu preferia que você não perguntasse.||I would rather you did not ask.#*Didn’t ask*: o *t* some, “dídn-ésk”.
H|w:mood|Ela está de bom humor.|She is in a good mood.|She is in a good room.|She is in the woods.|*Mood* tem o som comprido de “muud”, com os lábios em bico.
T|w:boundary|A minha sogra tinha a chave da nossa casa. Ela entrava sem bater, abria a geladeira e mudava os móveis de lugar. O meu marido dizia: “Ela é assim mesmo.” Um dia, eu a convidei para um café e falei com calma: “Eu gosto muito quando a senhora vem. Mas eu preferia que ligasse antes.” Ela ficou em silêncio, me devolveu a chave e, desde então, somos amigas.|My mother-in-law had a key to our house. She walked in without knocking, opened the fridge and moved the furniture around. My husband used to say, “That is just how she is.” One day, I invited her for coffee and said calmly, “I love it when you visit. But I would rather you called first.” She was quiet for a moment, gave me back the key, and we have been friends ever since.|How did the speaker solve the problem?|She said clearly what she wanted.|She changed the lock on the door.|She asked her husband to talk to his mother.|Ela falou com calma, direto com a sogra: *I would rather you called first*.
L|Já está na hora de ele pedir desculpas.|pedir desculpas = apologize|It is time he apologized.#*Apologized* tem a força no *po*: “apóledjaizd”.
T|w:compromise|O meu marido gosta de dormir com a janela aberta, mesmo no inverno. Eu gosto de não morrer congelada. Durante anos, um de nós dormia mal. Tentamos cobertores, meias, até dormir em quartos separados. No fim, a solução custou vinte dólares: ele ficou com o lado da janela, e eu, com dois gatos muito gordos. Todo mundo dorme bem agora, principalmente os gatos.|My husband likes to sleep with the window open, even in the winter. I like not freezing to death. For years, one of us slept badly. We tried blankets, socks, even separate rooms. In the end, the solution was simple: he got the side near the window, and I got two very fat cats. Everybody sleeps well now, especially the cats.|How does she stay warm now?|With her pets.|With an extra blanket.|By sleeping in another room.|*I got two very fat cats*: os gatos esquentam o lado dela.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Rules on the Fridge",art:"s36",news:[["rent","aluguel"],["ghost","fantasma"],["handwriting","letra (de mão)"],["furious","furioso"],["label","etiqueta"],["dawn","amanhecer"],["stairs","escada"],["list","lista"],["bunch","buquê"]],
G:`maya=nome da moça|pike=sobrenome do dono da casa|harold=nome do dono da casa|ellen=nome da mulher de Harold|silva=sobrenome da vizinha|rules=rule:regra|rule=regra|fridge=geladeira|shelf=prateleira|third=terceira|captain=capitão|ship=navio|ships=ship:navio|cheap=barato|eleven=onze|twelve=doze|singing=sing:cantar|sang=sing:cantar|knock=bater (na porta)|widow=viúva|yogurt=iogurte|untouched=intocado|seventy-four=setenta e quatro|twenty-three=vinte e três|rather=de preferência (would rather: preferia)|noticing=notice:perceber|noticed=notice:perceber|shaking=shake:tremer; apertar (a mão)|upstairs=para o andar de cima|died=die:morrer|anybody=alguém (depois de not)|line=linha, risco|bottom=parte de baixo|piano=piano|lid=tampa|once=uma vez|dust=poeira|closed=fechado|touched=touch:tocar, mexer|noise=barulho|silence=silêncio|apologize=pedir desculpas|excuses=excuse:desculpa inventada`,
text:[
[["The room was cheap, the street was quiet, and there was only one problem: Mr. Pike.","O quarto era barato, a rua era tranquila, e só havia um problema: o senhor Pike."],["Harold Pike was seventy-four, he had been the captain of a ship, and he ran his house as if it were still at sea.","Harold Pike tinha setenta e quatro anos, tinha sido capitão de navio e mandava na casa como se ela ainda estivesse no mar."]],
[["On the fridge, there was a list of eleven rules in perfect handwriting.","Na geladeira, havia uma lista de onze regras, com uma letra perfeita."],["Rule one: no shoes in the house. Rule four: no singing before nine.","Regra um: nada de sapatos em casa. Regra quatro: nada de cantar antes das nove."],["Rule eleven: I would rather you did not ask questions.","Regra onze: eu preferia que você não fizesse perguntas."]],
[["Maya was twenty-three, and she was not a tidy person.","Maya tinha vinte e três anos e não era uma pessoa arrumada."],["She left cups on the stairs and books in the bathroom, and she sang without noticing.","Ela deixava xícaras na escada e livros no banheiro, e cantava sem perceber."],["Mr. Pike never scolded her. He just looked at the mess, then at her, as if she were a ghost that he had not invited.","O senhor Pike nunca dava bronca nela. Só olhava para a bagunça, e depois para ela, como se ela fosse um fantasma que ele não tinha convidado."],["She paid the rent on time, and he said good morning. That was all.","Ela pagava o aluguel em dia, e ele dizia bom dia. Era só isso."]],
[["There was also a piano in the living room, but the lid was closed, and there was dust on it.","Havia também um piano na sala, mas a tampa estava fechada e cheia de poeira."],["“Do you play?” Maya asked him once. He looked at rule eleven, and so did she.","“O senhor toca?”, Maya perguntou uma vez. Ele olhou para a regra onze, e ela também."]],
[["The strangest thing was the fridge.","O mais estranho era a geladeira."],["The first shelf was his, and the second was hers.","A primeira prateleira era dele, e a segunda era dela."],["The third was always empty, with a small label: “Please do not use.”","A terceira estava sempre vazia, com uma etiqueta pequena: “Por favor, não usar.”"],["One Friday, Maya came home with too much food, and she was in a hurry.","Numa sexta, Maya chegou com comida demais, e estava com pressa."],["She put a cake on the third shelf and went to bed.","Ela pôs um bolo na terceira prateleira e foi dormir."]],
[["In the morning, the cake was on the table, and Mr. Pike was standing next to it.","De manhã, o bolo estava na mesa, e o senhor Pike, de pé ao lado dele."],["He was not furious. It was worse: his voice was shaking.","Ele não estava furioso. Era pior: a voz dele tremia."],["“I asked for one thing,” he said, and he went upstairs.","“Eu pedi uma coisa só”, ele disse, e subiu a escada."],["For three days, there was an awkward silence in the house.","Por três dias, houve um silêncio constrangedor na casa."]],
[["On Monday, Maya met Mrs. Silva, the neighbor, at the gate.","Na segunda, Maya encontrou a senhora Silva, a vizinha, no portão."],["“He is stubborn, but he is not a bad man,” said Mrs. Silva.","“Ele é teimoso, mas não é um homem mau”, disse a senhora Silva."],["“That shelf belonged to his wife. Ellen kept her flowers there, so that they would last longer.","“Aquela prateleira era da mulher dele. A Ellen guardava as flores ali, para que durassem mais."],["He played the piano, and she sang all day long, that woman. We could hear them from the street.","Ele tocava piano, e ela cantava o dia inteiro, aquela mulher. A gente ouvia os dois da rua."],["Since she died, he has not let anybody touch anything.”","Desde que ela morreu, ele não deixou ninguém mexer em nada.”"]],
[["That night, Maya knocked on his door.","Naquela noite, Maya bateu na porta dele."],["“I came to apologize,” she said. “And I am not going to make excuses.”","“Eu vim pedir desculpas”, ela disse. “E não vou inventar desculpa.”"],["She was holding a bunch of yellow flowers.","Ela segurava um buquê de flores amarelas."],["“I thought that these could go on the third shelf. But only if you want.”","“Eu pensei que estas podiam ficar na terceira prateleira. Mas só se o senhor quiser.”"],["Mr. Pike looked at the flowers for a long time.","O senhor Pike olhou para as flores por muito tempo."],["“Yellow,” he said at last. “She would have liked yellow.”","“Amarelas”, ele disse por fim. “Ela teria gostado de amarelo.”"]],
[["The next day, Maya went down to the kitchen at dawn, with her shoes in her hand, trying not to make any noise.","No dia seguinte, Maya desceu para a cozinha ao amanhecer, com os sapatos na mão, tentando não fazer barulho."],["The list was still on the fridge, but somebody had changed it.","A lista ainda estava na geladeira, mas alguém a tinha mudado."],["There was a line through rule four and another through rule eleven.","Havia um risco na regra quatro e outro na regra onze."],["The lid of the piano was open, and the dust was gone.","A tampa do piano estava aberta, e a poeira tinha sumido."],["At the bottom of the list, in the same perfect handwriting, there was a new one.","No fim da lista, com a mesma letra perfeita, havia uma nova."],["Rule twelve: it is time somebody sang in this house again.","Regra doze: já está na hora de alguém voltar a cantar nesta casa."]]],
ask:[
{q:"Why was the third shelf always empty?",o:["It had belonged to his wife.","It was broken.","He was going to rent it."],p:"w:boundary",why:"*That shelf belonged to his wife.* Ela guardava as flores ali."},
{q:"How did Maya apologize?",o:["She brought something for the shelf.","She made another cake.","She paid more rent."],p:"w:apologize",why:"Ela levou flores e disse: *these could go on the third shelf*."},
{q:"What does rule twelve mean?",o:["He wants music in the house again.","He wants her to leave.","He wants silence before nine."],p:"timepast",why:"*It is time somebody sang in this house again*: ele sente falta de quem cantava."}],
write:{q:"What did Mr. Pike’s wife do all day long?",start:"She",pt:"Ela cantava o dia inteiro.",nota:"o dia inteiro = all day long",en:"{She|His wife|Ellen|Mr. Pike's wife} {sang|used to sing} {all day long|all day}."},
free:{pt:"Você divide a casa com alguém. Escreva um recado educado sobre uma coisa que te incomoda.",min:3,max:6,points:[["*I would rather you* + o passado"," would rather (?:you|we) (?:\\w+ed|did|came|went|left|put|kept|told|said|took|made|got|\\w+ not) ","I would rather you did not smoke in the kitchen."],["*it is time we* ou *as if*"," (?:it is time (?:we|you)|as if|as though) ","It is time we made a list."],["uma palavra da unidade: *mess*, *chores*, *privacy*…"," (?:mess|chores?|privacy|silence|bother|annoy|annoys|tidy|compromise|boundaries|mood) ","The kitchen is a mess."]],model:"Hi, Tom! I love living with you, but the kitchen is always a mess. I would rather you washed your plates at night. I think it is time we made a list of chores. I can cook on Mondays, if you want!"}};

/* ---------- regras desta unidade no corretor ---------- */
const WHO="(?:i|you|he|she|it|we|they|somebody|nobody|(?:the|my|your|his|her|our|their) \\w+)";
const BASE="(?:be|am|is|are|have|has|do|does|go|goes|leave|leaves|know|knows|stay|stays|come|comes|apologize|apologizes|tidy|tidies|clean|cleans|respect|respects|talk|talks|slam|slams|tolerate|tolerates|reach|reaches|tease|teases|annoy|annoys|bother|bothers|set|sets|stop|stops|swear|swears|buy|buys|drive|drives|find|finds|grow|talk|talks|speak|sleep|spend|insult|insults|get|gets|put|puts|smoke|make|makes|sing|sings|sit|sits)";
const TUTOR={
verbs:"slam/slammed/slammed/slamming sulk tolerate tease scold spoil swear/swore/sworn insult tidy snore nag/nagged/nagged/nagging hum/hummed/hummed/humming",
find:{ratherpast:new RegExp(" would (?:"+WHO+" )?rather (?:that )?"+WHO+" "),timepast:new RegExp(" time (?:that )?"+WHO+" "),asif:/ as (?:if|though) /},
rules:[
[new RegExp(" rather (?:that )?"+WHO+" (?:do|does|will|would|to|must|should)(?: not)? "),"ratherpast","Outra pessoa faz a ação, então o verbo dá um passo para o passado: *I would rather you **did not***."],
[new RegExp(" rather (?:that )?"+WHO+" not "),"ratherpast","No “não”, use *did not*: *I would rather you **did not** ask*."],
[new RegExp(" rather (?:that )?"+WHO+" "+BASE.replace("set|","")+" "),"ratherpast","Outra pessoa faz a ação, então o verbo dá um passo para o passado: *I would rather you **stayed***.",/ would .*rather /],
[/ (?:prefer|preferred|prefers) /,"ratherpast","A frase com *prefer* existe. Aqui o treino é *would rather* + a pessoa + um passo para o passado.",/ would .*rather /],
[/ rather (?:for|than) (?:you|me|him|her|us|them|i|we) /,"ratherpast","Depois de *would rather* vem a pessoa direto: *I would rather **you** stayed*.",/ would .*rather /],
[/ (?:wanted|want|wish|like|liked) /,"ratherpast","“Eu preferia que” é *I would rather* + a pessoa + um passo para o passado.",/ would .*rather /],
[new RegExp(" time (?:that )?"+WHO+" "+BASE.replace("set|","")+" "),"timepast","Depois de *It is time we*, o verbo dá um passo para o passado: *It is time we **left***.",/ time /],
[new RegExp(" time (?:that )?"+WHO+" to "),"timepast","Escolha um: *It is time we **left*** ou *It is time **for us to** leave*.",/ time /],
[/ time (?:for|to|of) (?:i|we|he|she|they) | time to (?:me|us|him|them) | time of /,"timepast","Não entra *for* nem *to* antes da pessoa: *It is time **we left***.",/ time (?:that )?(?!to |for |of )\w+ /],
[/ time (?:for|to) /,"timepast","A frase existe. Aqui o treino é com a pessoa logo depois: *It is time **we left***.",/ time (?:that )?(?!to |for |of )\w+ /],
[/ (?:hour|moment) (?:of|for|to|that) /,"timepast","“Já está na hora” é *It is **time***.",/ it is time /],
[/ (?:like|how|as like|than) if /,"asif","“Como se” é *as if* ou *as though*.",/ as (?:if|though) /],
[/ as (?:if|though) (?:\w+ ){1,2}?(?:is|am|are) /,"asif","Não é verdade, então o verbo dá um passo para o passado: *as if he **were***.",/ as (?:if|though) (?:\w+ ){1,2}?(?:were|was|did|had|knew) /],
[/ as (?:if|though) (?:\w+ ){1,2}?(?:do|does)(?: not)? /,"asif","Depois de *as if*, um passo para o passado: *as if he **did not** know*.",/ as (?:if|though) .* did not /],
[/ as (?:if|though) (?:he|she|it|nothing|they|we|i|you) (knows|know|bothers|bother|cares) /,"asif","Depois de *as if*, o verbo dá um passo para o passado.",/ as (?:if|though) /],
[/ as (?:if|though) i (?:have |has )?insult(?:ed|s)? /,"asif","Já aconteceu, então use *had* + a terceira forma: *as if I **had insulted** her*.",/ had insulted /],
[/ (?:talks?|speaks?|looks?|sings?|treats?|smiles?|reacted|scolded|looked) (?:me |at me )?(?:like|how) (?!if )/,"asif","“Como se” é *as if* + um passo para o passado.",/ as (?:if|though) /],
[/ (?:keep|keeps|kept|guard|guards|have|has|save|saves) (?:a |any )?grudges? /,"w:grudge","Guardar rancor é ***hold** a grudge*.",/ (?:hold|holds|held|holding) /],
[/ grudges? (?:of|with|from|to|for) (?:me|him|her|you|them|us) /,"w:grudge","Rancor de alguém é *a grudge **against** me*."],
[/ star(?:e|es|ed|ing) (?:me|him|her|us|them|you|to|in|people|others) /,"w:stare","Encarar alguém é *stare **at***."],
[/ (?:do|did|does|done|doing) (?:a |this |that |the )?mess /,"w:mess","Fazer bagunça é *make a mess*."],
[/ (?:make|makes|made|making) (?:the |their |my )?chores /,"w:chore","Fazer as tarefas de casa é *do the chores*."],
[/ (?:of|with|on) (?:a |the )?(?:good |bad |better )?(?:humor|humour|mood) /,"w:mood","De bom ou mau humor é *in a good mood*, *in a bad mood*. Sem vontade: *not in the mood*.",/ mood /],
[/ in (?:good|bad|better) mood /,"art","O *mood* pede *a*: *in **a** good mood*, *in **a** bad mood*."],
[/ (?:good|bad) humou?r /,"w:mood","O humor do momento é *mood*: *in a bad mood*.",/ mood /]
],
friend:`grudge|anger|*Anger* é raiva, que passa. O rancor que se guarda é *grudge*.
nags|annoys|*Annoy* é irritar. Pegar no pé, cobrando sempre, é *nag*.
manners|education|*Education* é o estudo. A boa educação é *manners*.
mood|humor|*Humor* é graça, comédia. O humor do momento é *mood*.
stubborn|obstinate|*Obstinate* existe, mas soa a livro. O comum é *stubborn*.
nosy|curious|*Curious* é curioso, e pode ser elogio. Quem se mete na vida dos outros é *nosy*.
slammed|hit|*Hit* é bater em algo ou em alguém. Fechar a porta com força é *slam*.
slam|knock|*Knock* é bater para alguém abrir. Fechar com força é *slam*.
relief|relieve|*Relieve* é o verbo aliviar. O alívio é *relief*.
boundaries|limits|*Limits* são limites de quantidade. Entre pessoas, *boundaries*.
considerate|attentive|*Attentive* é atento. Quem pensa nos outros é *considerate*.
chore|homework|*Homework* é a lição da escola. O serviço de casa é *chore*.
chores|homework|*Homework* é a lição da escola. O serviço de casa é *chores*.
chores|tasks|*Task* serve para o trabalho. O serviço de casa é *chores*.`,
same:`clean up => tidy up
gets in a bad mood => is in a bad mood
in a foul mood => in a bad mood
picks on me => teases me`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"36",title:"Preferia que, já está na hora, como se",sub:"I’d rather you didn’t",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
