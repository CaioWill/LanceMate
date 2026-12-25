/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 30: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O que eu preciso é de silêncio.|o que, no sentido de “a coisa que” = what|What I need is {|some }silence.
A|Foi a Ana que quebrou o copo.||It was Ana {who|that} broke the {glass|cup}.
A|Eu gosto de você, sim!|gosto, sim = do like|I {|really }do like you!
A|O que me incomoda é o barulho.|incomodar = bother|What {bothers|annoys} me is the noise.
A|Foi por isso que você ligou?|foi por isso que = that is why|{Is|Was} {that|this} why you called?
A|É a qualidade que importa.|importar = matter|{It is {the |}quality that matters|What matters is {|the }quality}.
A|O que ela quer é liberdade.||What she wants is freedom.
A|Ele trabalha muito, sim, mas ganha pouco.|trabalha, sim = does work|He does work {a lot|hard}, but he {does not {earn|make} much{| money}|{earns|makes} {little|very little}}.
A|Não foi o dinheiro que me convenceu.||It was not the money that {convinced|persuaded} me.
A|O que você fez foi muito corajoso.||What you did was very {brave|courageous}.
A|Foi ontem que ela me contou.||It was yesterday {|that }she told me.
A|Foi você que me ligou?||Was it you {who|that} called me?
A|Eu agradeço, sim, o que você fez.|agradeço, sim = do appreciate|I {|really }do appreciate what you {did|have done}.
A|O que importa para mim é a minha família.||{What matters to me is my family|It is my family that matters to me}.
A|Foi a bondade dela que me inspirou.||It was her kindness {that|which} inspired me.
A|Quem decide sou eu.|quem decide sou eu = I am the one who|{I am the one {who|that} decides|It is {me|I} who decides}.
A|O que nos surpreendeu foi o preço.||What surprised us {|the most }was the price.
A|Eu tranquei a porta, sim!|tranquei, sim = did lock|I {|really }did lock the door!
A|A única coisa que eu quero é dormir.||{The only thing {|that }I want|All {|that }I want} is {to sleep|sleep|some sleep}.
A|Não é o que você diz, é como você diz.||It is not what you say, {|but |{it is|it's} }how you say it.
B|Preste atenção.|prestar atenção = pay attention|Pay attention.
B|Eu preciso de privacidade.||I need {|some }privacy.
B|Obrigado pelo apoio.||{Thank you|Thanks} for {your|the} support.
B|Não importa.||{{It|That} does not matter|Never mind}.
B|Qual é o motivo?||What is the reason{| for that| for this| for it}?
B|A justiça leva tempo.||Justice takes time.
B|A saúde é a nossa prioridade.|saúde = health|{Health|Our health} is our priority.
B|Qual é a finalidade desta reunião?|finalidade = purpose|What is the purpose of this meeting?
B|Na verdade, eu sou médico.||{Actually, I am a doctor|I am actually a doctor|In fact, I am a doctor}.
B|Eu adoro música, especialmente à noite.||I love music, {especially|particularly} at night.
B|Ele me irrita.|irritar = annoy|He {annoys me|irritates me|gets on my nerves}.
B|Ela quer impressionar o chefe.||She wants to impress {her|the} boss.
B|Eu agradeço a sua ajuda.|agradecer, dar valor = appreciate|I {appreciate|am grateful for} your help.
B|Você merece um descanso.|descanso = break|You deserve a {break|rest}.
B|Qual é o significado desta palavra?||{What is the meaning of this word|What does this word mean}?
B|Sinceramente, eu não sei.||{Honestly|To be honest}, I do not know.
B|São exatamente dez horas.||It is exactly ten{| o'clock}.
B|O conforto custa caro.||Comfort {is expensive|costs a lot}.
B|Ela me inspira.||She inspires me.
B|Um pouco de gentileza ajuda muito.|gentileza = kindness|A {little|bit of|little bit of} kindness helps a lot.
C|A liberdade tem mais valor do que o conforto.||Freedom {has more value|is worth more} than comfort.
C|Toda criança merece atenção e apoio.||{Every child deserves|All children deserve} attention and support.
C|Nós damos valor à nossa privacidade.|dar valor = value|We {|really }value our privacy.
C|O silêncio dele me incomoda.|incomodar = bother|His silence {bothers|annoys} me.
C|Ela merece justiça e liberdade.||She deserves justice and freedom.
C|O que me impressionou foi a qualidade.||What impressed me was the quality.
C|O conforto dos pacientes é a nossa prioridade.||{The comfort of {the |our |}patients|{Our |The |}patients' comfort} is our priority.
C|Eu agradeço o seu apoio e a sua atenção.||I appreciate your support and {|your }attention.
C|O silêncio dela tem um significado.||Her silence has {a|one} meaning.
C|Ele me irritou de propósito.|de propósito = on purpose|He {annoyed|irritated} me {on purpose|deliberately|intentionally}.
C|Este é exatamente o motivo da minha visita.||This is exactly the reason {for my visit|why I came|I came|I am here|why I am here}.
C|Na verdade, esse não é o motivo.||{Actually, {that|this} is not the reason|{That|This} is actually not the reason|{That|This} is not actually the reason}.
C|O barulho me irrita, especialmente de manhã.||The noise {annoys|bothers|irritates} me, {especially|particularly} in the morning.
C|Sinceramente, a qualidade não me impressiona.||{Honestly|To be honest}, the quality does not impress me.
C|O sentido da vida não é a minha prioridade hoje.||The meaning of life is not my {|top }priority today.
C|Nós damos valor à bondade, especialmente em um chefe.||We value kindness, {especially|particularly} in a boss.
C|As nossas histórias têm uma finalidade: inspirar.|finalidade = purpose|Our stories have {a|one} purpose: to inspire.
C|Na verdade, a privacidade não existe na internet.||{Actually, privacy does not exist|Privacy does not actually exist|Privacy actually does not exist} on the internet.
C|Desculpe incomodar, mas que horas são exatamente?||Sorry to bother you, but {what time is it exactly|what time exactly is it|exactly what time is it}?
C|Sinceramente, eu não acredito na justiça.||{Honestly|To be honest}, I do not believe in justice.
D|Se você não prestar atenção, vai se perder.|prestar atenção = pay attention|{If you do not pay attention, you {will|are going to} get lost|You {will|are going to} get lost if you do not pay attention}.
D|O silêncio dele deve ter sido um sinal.|sinal = sign|His silence must have been a sign.
D|Eu queria que os vizinhos respeitassem a minha privacidade.|queria, aqui = I wish|I wish {|that }{the|my} neighbors respected my privacy.
D|Sem o seu apoio, eu teria desistido.||{Without your support, I would have given up|I would have given up without your support}.
D|Ele foi acusado de irritar os clientes de propósito.||He was accused of annoying {the |}customers on purpose.
D|Embora a justiça seja lenta, ela chega.||{Although|Even though|Though} justice is slow, it {comes|arrives}.
D|Eu nunca vou esquecer a bondade deles.||I {will never|am never going to} forget {their kindness|how kind they were}.
D|Se este quadro tivesse valor, já teria sido vendido.|quadro = painting|If this painting {had {|any }value|{were|was} {valuable|worth something|worth anything}}, it would {have already|already have|have} been sold.
D|Você sabe qual é a prioridade hoje?||Do you know what {the priority is today|today's priority is}?
D|Ela pediu demissão sem dar um motivo.||She {resigned|quit} without giving {a|any} reason.
D|Na verdade, a loja estava sendo vendida.||{Actually, the {store|shop} was being sold|The {store|shop} was actually being sold}.
D|Eu senti falta de tudo, especialmente da comida.||I missed {everything|it all}, {especially|particularly} the food.
D|Ele nem se deu ao trabalho de responder.|se dar ao trabalho = bother|He did not even bother {to {answer|reply|respond}|{answering|replying|responding}}.
D|A professora que me inspirou se aposentou.||The teacher {who|that} inspired me {retired|has retired}.
D|O seu trabalho deveria ter sido mais valorizado.|valorizar = appreciate|Your work should have been {appreciated more|more appreciated}.
D|Eles merecem ser ouvidos.||They deserve to be {heard|listened to}.
D|A qualidade está diminuindo há anos.||{The quality|Quality} has been {decreasing|going down|falling|dropping|declining} for years.
D|Ela perguntou qual era o significado do sonho.||She asked {|me }what {the meaning of the dream was|the dream meant}.
D|Nós estamos pagando pelo conforto.||We are paying for {|the }comfort.
D|Ninguém sabe exatamente quando ele vai voltar.||{Nobody|No one} knows exactly when he {will|is going to} {come back|return|be back|get back}.
E|Sinceramente, eu esperava mais.||{Honestly|To be honest}, I expected more.
E|Nada disso importa agora.||{None of {this|that} matters|Nothing matters} now.
E|Liberdade não é fazer tudo o que você quer.||Freedom is not doing {everything|whatever|all} {|that }you want.
E|Eu não estou tentando te impressionar.||I am not {trying|attempting} to impress you.
E|O que você quer dizer com isso?||What do you mean by {that|this}?
E|Foi um prazer te conhecer.||It was {a pleasure|nice} {to meet|meeting} you.
E|Por que você fez isso comigo?||Why did you do {this|that} to me?
E|Eu não sei o que fazer com isso.||I do not know what to do {with|about} {this|that|it}.
E|Você tem toda a razão.|toda a razão = absolutely right|You are {absolutely|completely|totally} right.
E|Que tipo de música você ouve?||What {kind|type|sort} of music do you listen to?
E|Isto é tudo o que eu tenho.||This is {all|everything} {|that }I have.
E|Quem te ensinou a cozinhar?||Who taught you {|how }to cook?
E|Qual é o problema dele?||What is {his problem|wrong with him}?
E|Faça o que quiser.||Do {what|whatever} you {want|like}.
E|A verdade dói.||{|The }truth hurts.
E|Não é tão simples assim.|tão … assim = that|It is not {that|so} {simple|easy}.
E|Você está falando sério?|falar sério = be serious|Are you {|being }serious?
E|O que te faz feliz?||What makes you happy?
E|Quanto tempo você ficou lá?||How long {did you stay|were you} there?
E|Você ainda se lembra da minha voz?||Do you still remember my voice?
`;

/* ---------- palavras ---------- */
const W=[
["matter","importar, ter importância","It doesn't matter.",/\bmatter(s|ed)?\b/,"*What's the matter?* é “qual é o problema?”.","assunto".split("|")],
["attention","atenção","pay attention",/\battention\b/,"Prestar atenção é ***pay** attention*."],
["silence","silêncio","in silence",/\bsilence\b/,"Soa “SÁIləns”."],
["privacy","privacidade","respect my privacy",/\bprivacy\b/],
["support","apoio, apoiar","support a friend",/\bsupport(s|ed|ing)?\b/,"Falso amigo: “não suporto isso” é *I can't stand it*."],
["freedom","liberdade","freedom to choose",/\bfreedom\b/],
["justice","justiça","ask for justice",/\bjustice\b/],
["kindness","bondade, gentileza","an act of kindness",/\bkindness\b/,"","gentileza".split("|")],
["value","valor, dar valor","value my time",/\bvalu(e|es|ed|ing)\b/,"","valorizar".split("|")],
["priority","prioridade","my first priority",/\bpriorit(y|ies)\b/],
["reason","motivo, razão","a good reason",/\breasons?\b/,"Ter razão não é *have reason*: é *be right*."],
["purpose","finalidade, propósito","on purpose",/\bpurposes?\b/,"","objetivo".split("|")],
["actually","na verdade","Actually, I'm a doctor.",/\bactually\b/,"Falso amigo: “atualmente” é *currently* ou *nowadays*."],
["especially","especialmente","especially at night",/\bespecially\b/,"","principalmente".split("|")],
["bother","incomodar","Don't bother me.",/\bbother(s|ed|ing)?\b/],
["annoy","irritar","annoy the neighbors",/\bannoy(s|ed|ing)?\b/,"","incomodar".split("|")],
["impress","impressionar","impress the boss",/\bimpress(es|ed|ing)?\b/],
["inspire","inspirar","inspire the team",/\binspir(e|es|ed|ing)\b/],
["appreciate","agradecer, dar valor","I appreciate your help.",/\bappreciat(e|es|ed|ing)\b/,"Aqui não vai *for*: *I appreciate **your help***.","apreciar|valorizar".split("|")],
["deserve","merecer","deserve a prize",/\bdeserv(e|es|ed|ing)\b/],
["quality","qualidade","good quality",/\bqualit(y|ies)\b/],
["honestly","sinceramente","Honestly, I don't know.",/\bhonestly\b/,"O *h* não soa: “ÓNestli”.","honestamente|para ser sincero".split("|")],
["meaning","significado, sentido","the meaning of life",/\bmeanings?\b/],
["comfort","conforto, consolar","a life of comfort",/\bcomfort(s|ed|ing)?\b/,"Com *m*: *comfort*."],
["exactly","exatamente","exactly the same",/\bexactly\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Perguntam quem quebrou o copo. “Foi a Ana que quebrou.” Como diria?",["Was Ana that broke it.","It was Ana who broke it.","Ana was that broke it."],1,"Em inglês, “foi” nunca começa a frase sozinho. Errar neste passo não conta."]}],
[{t:"Três jeitos de dar força ao que importa:"},{r:[["***What** I need **is** silence.*","O que eu preciso é de silêncio."],["***It was** Ana **who** broke the glass.*","Foi a Ana que quebrou o copo."],["*I **do** like you!*","Eu gosto de você, sim!"]]},
 {q:["d1","*It was Ana who called.* A pessoa quer destacar…",["quem ligou","que a ligação aconteceu"],0,"*It was Ana who*: foi ela, e não outra pessoa."]}],
[{h:"O que eu quero é…"},{r:[["***What** + frase + **is***","***What** she wants **is** freedom.*"],["no passado","***What** I liked **was** the food.*"]]},
 {h:"Foi a Ana que…"},{r:[["pessoa","***It was** Ana **who** called.*"],["coisa ou hora","***It was** the noise **that** woke me up.*"],["não foi","***It wasn’t** me.*"]]},
 {h:"Sim, eu gosto"},{r:[["agora","I **do** like it. She **does** care."],["passado","I **did** lock the door."]]},
 {t:"Na fala, o *do* sai mais forte. O verbo depois dele fica puro."}],
[{r:[["***What** I need is silence.*","Não *The what I need*, nem *That I need*.","“O que” é uma palavra só: *what*."],["*What I need **is** silence.*","Não *What I need it is of silence*.","Sem *it* e sem *of*."],["***It** was Ana who called.*","Não *Was Ana who called*.","A frase precisa do *it* na frente."],["*I **do like** it.*","Não *I like yes*.","E não *I do likes* nem *I did locked*."]]}],
[],
[{r:[["A coisa que eu quero","***What** I want **is** time.*"],["Foi ela, não outra","***It was** Ana **who** called.*"],["É verdade, sim","*I **do** like it. I **did** call.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"whatineed",q:"“O que ele quer é dinheiro.” Complete:",f:"___ he wants is money.",o:["That","What","The what"],a:1,why:"“O que”, com sentido de “a coisa que”, é *what*."},
{p:"whatineed",q:"“O que me assustou foi o silêncio.” Complete:",f:"What scared me ___ the silence.",o:["it was","was of","was"],a:2,why:"Depois da parte com *what*, vem o *was* direto."},
{p:"itwas",q:"“Foi o meu irmão que ligou.” Complete:",f:"___ my brother who called.",o:["It was","Was","He was"],a:0,why:"A frase precisa do *it* na frente: *It was*."},
{p:"itwas",q:"“Não foi o preço que me assustou.” Complete:",f:"It wasn’t the price ___ scared me.",o:["what","that","who"],a:1,why:"Para coisa, use *that*."},
{p:"dodo",q:"“Ela gosta de você, sim!” Complete:",f:"She ___ you!",o:["does like","do likes","likes yes"],a:0,why:"O reforço é *does*, e o verbo fica puro."},
{p:"w:actually",q:"“Na verdade, eu moro aqui.” Complete:",f:"___, I live here.",o:["Currently","Eventually","Actually"],a:2,why:"*Actually* é na verdade. *Currently* é atualmente."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
whatineed|O que eu quero é uma resposta.||What I want is an answer.
whatineed|O que ele disse foi estranho.||What he said was {strange|odd|weird}.
whatineed|O que me preocupa é o preço.|preocupar = worry|What worries me is the price.
whatineed|O que nós precisamos é de tempo.||What we need is {|more }time.
itwas|Foi o meu pai que construiu esta casa.||It was my {father|dad} {who|that} built this house.
itwas|É a chuva que me acorda.||It is the rain that wakes me up.
itwas|Não fui eu que comi o bolo.||It was not me {who|that} ate the cake.
itwas|Foi aqui que nós nos conhecemos.|se conhecer = meet|It was here that we met.
dodo|Eu te avisei, sim!|avisei, sim = did warn|I did {warn|tell} you!
dodo|Ela se importa, sim.|se importa, sim = does care|She does care.
dodo|Nós pagamos a conta, sim!|pagamos, sim, ontem = did pay|We did pay the {bill|check}!
dodo|Eu acredito em você, sim.|acredito, sim = do believe|I do believe {|in }you.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|dodo|Eu gosto do carro, sim.|I do like the car.|I'd like the car.|I don't like the car.|*I do like*: o *do* sai forte e longo. *I'd like* é “eu gostaria”.
L|O que eu quero é dormir.||What I want is to sleep.#*What I* se junta: “uaraí”.
T|whatineed|Todo ano, o meu marido me pergunta o que eu quero de aniversário. Todo ano, eu digo que não quero nada. No ano passado, ele acreditou. O que eu ganhei foi nada mesmo. Este ano eu escrevi uma lista, com fotos e o endereço da loja.|Every year, my husband asks me what I want for my birthday. Every year, I say that I do not want anything. Last year, he believed me. What I got was exactly nothing. This year I wrote a list, with pictures and the address of the store.|Why did the speaker write a list?|They want a present this year.|Their husband forgot the date.|The store asked for it.|Dizer “nada” deu em nada mesmo. Com a lista, desta vez vem presente.
L|Foi ela que me ajudou.||It was she who helped me.#*It was* vira “ítuəz”.
T|itwas|Muita gente acha que fui eu que salvei o menino. Não foi. Foi o meu cachorro que ouviu o menino na água e não parou de latir. Eu só estava irritada com o barulho e fui ver o que era. Então, por favor, deem o prêmio para ele.|Many people think that it was me who saved the boy. It was not. It was my dog that heard him in the water and did not stop barking. I was only annoyed by the noise, and I went to see what it was. So, please, give the prize to him.|Who does the speaker want to thank?|The dog.|The boy.|The people.|*It was my dog that heard him*: quem merece o prêmio é o cachorro.
H|itwas|Foi o Tom que ligou.|It was Tom who called.|It wasn't Tom who called.|Was it Tom who called?|Em *wasn't* há uma batida a mais, com *nt* no fim.
T|w:privacy|Obrigado por ligar para o doutor Lima. Se o senhor quer marcar uma consulta, aperte um. Se quer falar de uma conta, aperte dois. Se é a senhora Prado, a sua gata está ótima e pode ir para casa hoje. Ela mordeu três de nós.|Thank you for calling Doctor Lima. If you want to make an appointment, press one. If you want to talk about a bill, press two. If this is Mrs. Prado, your cat is fine and can go home today. She bit three of us.|What kind of doctor is Doctor Lima?|An animal doctor.|A dentist.|A doctor for children.|A gata estava lá e já pode ir para casa: é um veterinário.
L|Eu tentei, sim.|tentei, sim = did try|I did try.#O peso está no *did*. Sem ele, *I tried* é só “eu tentei”.
T|dodo|Eu sei que pareço uma chefe difícil. Eu reclamo, eu grito, eu esqueço os aniversários. Mas eu me importo, sim, com vocês. É por isso que amanhã ninguém trabalha. Fiquem em casa. E, por favor, não me liguem, porque eu também vou dormir.|I know that I seem like a difficult boss. I complain, I shout, I forget birthdays. But I do care about you. That is why nobody works tomorrow. Stay home. And please do not call me, because I am going to sleep too.|What is the boss giving the team?|A day off.|A party.|More money.|*Nobody works tomorrow. Stay home*: é um dia de folga.
L|O que importa é a qualidade.||What matters is the quality.#*What matters is* se junta: “uatmérərzis”.
`;

/* ---------- ler ---------- */
const STORY={title:"What Walter Wanted",art:"s30",news:[["through","através de"],["row","fila de cadeiras"],["folder","pasta"],["proof","prova"],["radio","rádio"]],
G:`surprised=surpreso|either=também (com not)|measure=medir|envelope=envelope|fear=medo|excuses=excuse:desculpa|shook=shake:balançar|tess=nome da sobrinha|marco=nome do irmão de Tess|marco's=de Marco|walter=nome do tio|helen=nome da engenheira|helen's=de Helen|okafor=sobrenome da vizinha|okafor's=da senhora Okafor|dale=sobrenome do homem da prefeitura|mrs=senhora|mr=senhor|hill=morro (aqui, nome da rua)|kitchen=cozinha|soup=sopa|smelled=smell:cheirar|table=mesa|four=quatro|herself=ela mesma|himself=ele mesmo|wall=parede|thirty=trinta|name=nome|spring=primavera|letter=carta|april=abril|clock=relógio|drawing=desenho|card=cartão|last=último|old=velho|woman=mulher|anymore=mais|key=chave|leg=perna|promised=promise:prometer|forty=quarenta|years=year:ano|afraid=com medo|street=rua|evening=fim da tarde|hospital=hospital|window=janela|traffic=trânsito|terrible=terrível|late=atrasado|smiled=smile:sorrir|minute=minuto|signature=assinatura|signed=sign:assinar|sold=sell:vender|workshop=oficina|angry=bravo|care=se importar|wake=acordar|morning=manhã|radio=rádio|neighbor=vizinho|nodded=nod:fazer que sim|opened=open:abrir|folder=pasta|copies=copy:cópia|city=cidade|vote=votação|nine=nove|laughed=laugh:rir|quietly=baixinho|cup=xícara|tea=chá|hands=hand:mão|leg=perna|steps=step:degrau|fountain=fonte|cold=frio|wet=molhado|sat=sit:sentar|river=rio|lunch=almoço`,
text:[
[["It was too cold to talk by the fountain, so they went to Mrs. Okafor’s kitchen.","Estava frio demais para conversar na fonte, então eles foram para a cozinha da senhora Okafor."],["There was soup on the table, and there were four cups. She was not surprised either.","Havia sopa na mesa e quatro xícaras. Ela também não estava surpresa."],["“It was you who found her,” said Tess.","“Foi a senhora que a encontrou”, disse Tess."],["“Walter talks to himself when he works,” said Mrs. Okafor. “I have heard that man through my wall for thirty years. What I heard most was the name Helen.","“O Walter fala sozinho quando trabalha”, disse a senhora Okafor. “Eu escuto aquele homem pela minha parede há trinta anos. O que eu mais ouvi foi o nome Helen."],["When the first men came to measure the street, I wrote her a letter.”","Quando vieram os primeiros homens medir a rua, eu escrevi uma carta para ela.”"]],
[["“And the key?” asked Marco.","“E a chave?”, perguntou Marco."],["“That was me too.”","“Também fui eu.”"],["“I did take the clock,” said Helen. “What I needed was my old drawing. Then I saw an envelope with Marco’s name on it, and I knew that the clock was not only mine anymore.”","“Eu peguei o relógio, sim”, disse Helen. “O que eu precisava era do meu desenho antigo. Aí eu vi um envelope com o nome do Marco e soube que o relógio não era mais só meu.”"],["“So it was you who left the card at the meeting.”","“Então foi a senhora que deixou o cartão na reunião.”"],["“I sat in the last row. Nobody pays attention to an old woman,” she said. “It can be very useful.”","“Eu me sentei na última fila. Ninguém presta atenção numa velha”, ela disse. “Isso pode ser muito útil.”"]],
[["“Why have you not gone to the hospital?” asked Tess.","“Por que a senhora não foi ao hospital?”, perguntou Tess."],["Helen looked at her hands for a minute.","Helen olhou para as próprias mãos por um minuto."],["“I promised to come back, and it took me forty years,” she said. “Honestly, what I feel is fear. He might not want to see me.”","“Eu prometi voltar e levei quarenta anos”, ela disse. “Sinceramente, o que eu sinto é medo. Ele pode não querer me ver.”"],["Mrs. Okafor gave her a coat. “Then let us go and ask him,” she said.","A senhora Okafor deu um casaco a ela. “Então vamos lá perguntar a ele”, disse."]],
[["Walter was looking out of the window when they came in.","Walter estava olhando pela janela quando eles entraram."],["He saw Helen’s face in the glass, and for a long time nobody broke the silence.","Ele viu o rosto de Helen no vidro, e por um bom tempo ninguém quebrou o silêncio."],["“You are late,” he said at last.","“Você está atrasada”, ele disse por fim."],["“The traffic was terrible,” said Helen.","“O trânsito estava terrível”, disse Helen."]],
[["Then it was Marco who had to speak. He told his uncle about the signature, and he did not look for excuses.","Depois foi Marco quem teve de falar. Ele contou ao tio sobre a assinatura e não procurou desculpas."],["Tess waited for the old man to shout, but he only shook his head.","Tess esperou que o velho gritasse, mas ele só balançou a cabeça."],["“It is not the workshop that matters to me,” said Walter. “What I want is to wake up in the morning and hear that radio through the wall.”","“Não é a oficina que importa para mim”, disse Walter. “O que eu quero é acordar de manhã e ouvir aquele rádio pela parede.”"],["“You always say that my radio annoys you,” said Mrs. Okafor.","“Você sempre diz que o meu rádio te irrita”, disse a senhora Okafor."],["“It does annoy me,” he said. “That is the purpose of a neighbor.”","“Irrita, sim”, ele disse. “É para isso que serve um vizinho.”"]],
[["Everybody laughed, even the nurse at the door.","Todo mundo riu, até a enfermeira na porta."],["But Helen was already opening a folder on the bed.","Mas Helen já estava abrindo uma pasta em cima da cama."],["“We do have proof,” she said. “What we do not have is time.","“Nós temos provas, sim”, ela disse. “O que nós não temos é tempo."],["The city is going to vote in nine days.”","A cidade vai votar daqui a nove dias.”"]]],
ask:[
{q:"Who asked Helen to come back?",o:["Mrs. Okafor","Walter","Marco"],p:"itwas",why:"*I wrote her a letter*: foi a senhora Okafor que escreveu para ela."},
{q:"Why had Helen not visited Walter?",o:["She was afraid of his reaction.","She did not know that he was in the hospital.","She was still angry with him."],p:"whatineed",why:"*What I feel is fear. He might not want to see me.*"},
{q:"What does Walter care about most?",o:["His life on that street, next to his neighbor.","The money for the workshop.","The blue clock."],p:"whatineed",why:"*What I want is to wake up in the morning and hear that radio through the wall.*"}],
write:{q:"What do they not have?",start:"What they do not have",pt:"O que eles não têm é tempo.",nota:"",en:"{What they {do not have|have not got|lack} is {|enough |much |more }time|They do not have {|enough |much |any }time}."},
free:{pt:"O que é mais importante para você no trabalho ou nos estudos? Explique.",min:2,max:4,points:[["*What … is*, como *what I need is*"," what (?:\\w+ ){1,5}is ","What I want is time."],["*It is … that/who*, ou *do* de reforço"," (?:it (?:is|was) (?:\\w+ ){1,5}(?:that|who)|(?:i|we|they|you) do (?:like|love|want|need|appreciate|value|care|believe|work)|(?:she|he) does \\w+) ","I do like my job."],["*because*, *especially* ou *reason*"," (?:because|especially|reason) ","I like it, especially on Fridays."]],model:"What I value most is freedom. I do like money, but it is the people that make me happy, especially my team."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"matter bother annoy impress inspire appreciate deserve value support convince surprise",
find:{whatineed:/^ (?:honestly |actually )?what (?:(?!is |are |do |does |did |was )\w+ )(?:\w+ ){0,4}(?:is|was) /,itwas:/ (?:it (?:is|was) (?:not )?(?:\w+ ){1,3}(?:who|that|which)|it was yesterday|it was here|was it you|i am the one|(?:is|was) that why) /,dodo:/ (?:i|we|you|they|he|she) (?:really )?(?:do|does|did) (?:like|work|lock|appreciate|warn|tell|care|pay|believe|try|annoy|have) /},
rules:[
[/^ (?:the what|that what|the that|that which|which|that|the which) (?:\w+ ){1,5}(?:is|was) /,"whatineed","“O que”, no sentido de “a coisa que”, é uma palavra só: ***what***.",/^ what /],
[/^ (?:the )?thing what /,"whatineed","Ou *what*, ou *the thing that*: ***What** I need is silence*."],
[/^ what (?:\w+ ){1,4}(?:it|this|he|that) (?:is|was) /,"whatineed","Sem o *it*: depois da parte com *what*, vem o *is* direto.",/^ what (?:\w+ ){1,4}(?:is|was) /],
[/^ what (?:\w+ ){1,4}(?:is|was) of /,"whatineed","Sem *of*: *What I need is **silence***.",/^ what /],
[/^ what (?:do|does|did) (?:\w+ ){1,3}(?:is|was) /,"whatineed","Isto não é pergunta, então não leva *do*: *What **she wants** is freedom*.",/^ what (?:\w+ ){1,4}(?:is|was) /],
[/^ what (bother|annoy|matter|worry|surprise|impress)(?= )/,"whatineed","*What* conta como uma coisa só, então o verbo leva *-s*, ou vai para o passado."],
[/^ what (?:\w+ ){1,3}(?:need|want|matters|wants|fez|did|said|me|us) (?!is |was |to )(?:silence|freedom|very|the|my|an|time|strange|quality)/,"whatineed","Faltou o *is* ou *was* no meio: *What I need **is** silence*.",/^ what (?:\w+ ){1,4}(?:is|was) /],
[/^ (?:not )?(?:was|is|were|been) (?:not )?(?!it |that |this )(?:\w+ ){1,3}(?:who|that|what|which|she|matters) /,"itwas","Em inglês, “foi” não começa a frase sozinho: ***It was** Ana who*.",/^ (?:it|what) (?:is|was|matters) /],
[/^ (?:he|she|they|there|this) (?:is|was|were) (?:not )?(?:\w+ ){1,3}(?:who|that) /,"itwas","Para destacar, a frase começa por *it*: ***It was** Ana who*.",/^ it (?:is|was) /],
[/^ (?:was|were|is) (?!it )(?:you|he|she) (?:who|that) /,"itwas","A pergunta leva *it*: ***Was it** you who called me?*",/^ was it /],
[/ (?:it|was it) (?:(?:is|was) )?(?:not )?(?:\w+ ){1,3}what /,"itwas","Para destacar, use *who* com pessoa e *that* com coisa. *What* não serve aqui.",/ (?:who|that) /],
[/^ it (?:is|was) (?:not )?(?:ana|the money|her kindness|my father|my dad|me|the rain|quality|the quality|you) (?:broke|convinced|persuaded|inspired|built|ate|wakes|matters|called)/,"itwas","Faltou *who* ou *that* depois de quem é destacado."],
[/^ (?:is|was) (?:for )?(?:this|that|because of this|because of that) (?:that|which) /,"itwas","“Foi por isso que” é *that is **why***.",/ why /],
[/^ (?:who|the one who) (?:broke|decides?|called|built|ate|helped) (?:\w+ ){0,3}(?:is|was|am|are) /,"itwas","“Quem quebrou foi a Ana” vira *It was Ana **who** broke it*."],
[/ (?:do|does|did) (likes|works|locked|warned|appreciated|appreciates|cares|paid|told|believed|liked|worked|cared) /,"dodo","Depois do *do* de reforço, o verbo fica puro."],
[/ (?:like|likes|work|works|lock|locked|appreciate|warned|care|cares|paid|believe|told) (?:\w+ ){0,3}yes | yes (?:like|works?|locked|warned|appreciate|cares?|paid|believe) /,"dodo","O “sim” de reforço não é *yes*: é *do*, *does* ou *did* antes do verbo."],
[/^ (?:i|we) (?:like|locked|warned|told|paid|appreciate|believe) |^ (?:he|she) (?:works|cares) /,"dodo","O português insiste com “sim”. Em inglês, esse peso vem do ***do***, *does* ou *did* antes do verbo.",/^ (?:i|we|he|she) (?:do|does|did) (?!not )/],
[/ (?:do|give|make|put|lend|take|have) attention /,"w:attention","Prestar atenção é ***pay** attention*."],
[/ (?:of|by|with|in|for) purpose /,"w:purpose","De propósito é ***on** purpose*.",/ on purpose /],
[/ reason of /,"w:reason","O motivo de algo é *the reason **for***.",/ reason for /],
[/ appreciate for /,"w:appreciate","*Appreciate* vai direto, sem *for*: *I appreciate your help*."],
[/ (?:thank|thanks) your /,"w:appreciate","*Thank* pede a pessoa: *thank you for*. Direto com a coisa, use *appreciate*.",/ appreciate /],
[/ (?:give|gives) value /,"w:value","Dar valor é um verbo só: *value*.",/ value /],
[/ (?:have|has) (?:all |all the |total )?reason /,"be","Ter razão é *be right*.",/ right /]
],
friend:`actually|currently|*Currently* é “atualmente”. “Na verdade” é *actually*.
actually|nowadays|*Nowadays* é “hoje em dia”. “Na verdade” é *actually*.
reason|motive|*Motive* é o motivo de um crime. O motivo comum é *reason*.
reason|cause|*Cause* é o que faz algo acontecer. O motivo de alguém é *reason*.
purpose|propose|*Propose* é propor. A finalidade é *purpose*.
matter|import|*Import* é trazer de outro país. Ter importância é *matter*.
silence|quiet|*Quiet* descreve: *a quiet room*. “Silêncio” é *silence*.
silence|silent|*Silent* descreve. “Silêncio” é *silence*.
freedom|free|*Free* é livre. “Liberdade” é *freedom*.
kindness|kind|*Kind* é gentil. “Gentileza, bondade” é *kindness*.
especially|specially|*Specially* é “feito para um fim”. “Principalmente” é *especially*.
honestly|sincerely|*Sincerely* fecha carta. Na conversa, diga *honestly*.
meaning|sense|*Sense* é o bom senso ou um dos cinco sentidos. O significado é *meaning*.
privacy|private|*Private* é particular. “Privacidade” é *privacy*.
comfort|confort|Em inglês é com *m*: *comfort*.
bother|disturb|*Disturb* é atrapalhar quem está ocupado. Incomodar no dia a dia é *bother*.
deserve|merit|No dia a dia, merecer é *deserve*.
value|worth|*Worth* anda com *be*: *it is worth ten dollars*. O valor é *value*.
exactly|exact|*Exact* descreve: *the exact time*. “Exatamente” é *exactly*.
support|suport|Escreve-se com dois *p*: *support*.
annoy|bore|*Bore* é entediar. Irritar é *annoy*.`,
same:`to be honest => honestly
in fact => actually`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"30",title:"O que eu preciso é, foi ela que",sub:"what I need is, it was Ana who, I do like it",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
