/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 41: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Dito isso, eu adoro este podcast.|dito isso = that said|{That said|Having said that|That being said|With that said}, I love this podcast.
A|Justiça seja feita, o primeiro episódio foi bom.|justiça seja feita = to be fair|{To be fair|In all fairness}, the first episode was good.
A|Por coincidência, eu conheço essa influenciadora.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, I know that influencer.
A|O filme é superestimado. Se bem que eu dormi no meio.|se bem que = mind you|The {movie|film} is overrated. {Mind you|Then again}, I fell asleep in the middle.
A|Dito isso, toda tradição muda.|dito isso = that said|{That said|Having said that|That being said|With that said}, every tradition changes.
A|Justiça seja feita, o algoritmo acertou desta vez.|justiça seja feita = to be fair; acertar = be right|{To be fair|In all fairness}, the algorithm {was|got it} right this time.
A|Por coincidência, eu escrevi sobre esse estereótipo.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, I wrote about {that|this} stereotype.
A|Ele exagera muito. Se bem que a história é verdadeira.|se bem que = mind you|He exaggerates a lot. {Mind you|Then again}, the story is true.
A|Dito isso, há uma desvantagem.|dito isso = that said; desvantagem = drawback|{That said|Having said that|That being said|With that said}, there is {one|a} {drawback|disadvantage}.
A|Justiça seja feita, ninguém zombou dele.|justiça seja feita = to be fair; zombar de = mock|{To be fair|In all fairness}, {nobody|no one} {mocked|made fun of} him.
A|Por coincidência, nós vimos o mesmo episódio.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, we {watched|saw} the same episode.
A|O hotel é antiquado. Se bem que a vista é linda.|se bem que = mind you; vista = view|The hotel is {outdated|old-fashioned}. {Mind you|Then again}, the view is {beautiful|lovely|gorgeous}.
A|Dito isso, o tom dele foi grosseiro.|dito isso = that said; grosseiro = rude|{That said|Having said that|That being said|With that said}, his tone was rude.
A|Justiça seja feita, todos nós temos um viés.|justiça seja feita = to be fair; viés = bias|{To be fair|In all fairness}, {we all have|all of us have} a bias.
A|Por coincidência, esse horário é conveniente para mim.|por coincidência = as it happens; horário = time|{As it happens|It so happens that|By coincidence|Coincidentally}, that time is convenient for me.
A|Eu não gosto de elogios. Se bem que este foi gentil.|se bem que = mind you; elogio = compliment|I do not like compliments. {Mind you|Then again}, this one was {kind|nice}.
A|Dito isso, os benefícios são maiores do que os riscos.|dito isso = that said; risco = risk|{That said|Having said that|That being said|With that said}, the benefits are {greater|bigger} than the risks.
A|Justiça seja feita, ela é subestimada.|justiça seja feita = to be fair|{To be fair|In all fairness}, she is underrated.
A|Por coincidência, o meu avô também é viciado em xadrez.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, my {grandfather|grandpa} is {also addicted to chess|addicted to chess {too|as well}}.
A|O assunto é polêmico. Se bem que hoje todos concordam.|se bem que = mind you; polêmico = controversial|The {subject|topic|issue} is controversial. {Mind you|Then again}, {everybody|everyone} agrees {today|nowadays|now}.
B|Não exagere!||Do not exaggerate!
B|Obrigado pelo elogio.||{Thank you|Thanks} for the compliment.
B|O telefone é uma distração para você?||Is {the|your} phone a distraction {for|to} you?
B|Eu não gosto do seu tom.||I do not like your tone{| of voice}.
B|Isso é uma tradição de família?||Is {that|this|it} a family tradition?
B|Qual é a desvantagem?|desvantagem = drawback|What is the {drawback|disadvantage}?
B|Este café está na moda?|na moda = trendy|Is this café {trendy|in fashion|fashionable}?
B|Ela é viciada em podcasts.||She is addicted to podcasts.
B|O mapa está desatualizado.|desatualizado = outdated|The map is {outdated|out of date}.
B|Tente ver isso de outra perspectiva.||Try to {see|look at} {it|this|that} from {another|a different} perspective.
B|O café é uma obsessão para ele.||Coffee is an obsession {for|with} him.
B|Não zombe do meu sotaque.|zombar de = mock; sotaque = accent|Do not {mock|make fun of} my accent.
B|Esta música me enche de nostalgia.|encher = fill|This {song|music} fills me with nostalgia.
B|É inconveniente ligar a esta hora?|a esta hora = at this hour|Is it inconvenient to call at this {hour|time}?
B|O algoritmo decide o que nós vemos.||The algorithm decides what we {see|get to see}.
B|Um influenciador não é um médico.||An influencer is not a doctor.
B|Eu odeio esse estereótipo.||I hate {that|this} stereotype.
B|Abacaxi na pizza é um tema polêmico.|abacaxi = pineapple; polêmico = controversial|Pineapple on pizza is a controversial {topic|subject|issue}.
B|Este escritor é muito subestimado.||This {writer|author} is {very|really} underrated.
B|O jornal tem um viés claro.|viés = bias|The newspaper {has a clear bias|is clearly biased}.
C|O podcast tem duzentos episódios.||The podcast has two hundred episodes.
C|O influenciador zombou de uma tradição antiga.|zombar de = mock|The influencer {mocked|made fun of} an {old|ancient} tradition.
C|Quais são os benefícios?||What are the benefits?
C|O que é conveniente para você é inconveniente para mim.||What is convenient for you is inconvenient for me.
C|Ele exagera os benefícios e esconde as desvantagens.|desvantagem = drawback|He exaggerates the benefits and hides the {drawbacks|disadvantages}.
C|Viajar é superestimado.|comece com Traveling|{Traveling|Travel} is overrated.
C|O algoritmo tem um viés.|viés = bias|The algorithm {has a bias|is biased}.
C|A nostalgia vende.||Nostalgia sells.
C|Ela era viciada em jogos.||She {was|used to be} addicted to games.
C|Por que ele sempre usa roupas da moda?|da moda = trendy|Why {does he always wear|is he always wearing} {trendy|fashionable} clothes?
C|O chefe me fez um elogio num tom estranho.|fazer um elogio = pay a compliment|The boss {paid|gave} me a compliment in a {strange|weird} tone.
C|Esta perspectiva é nova para mim.||This perspective is new {to|for} me.
C|Esse estereótipo é ultrapassado.|ultrapassado = outdated|{That|This} stereotype is {outdated|out of date}.
C|O livro mais polêmico dela é também o mais subestimado.|polêmico = controversial|Her most controversial book is also {the|her} most underrated{| one}.
C|Eu desliguei o telefone para evitar distrações.|evitar = avoid|I {turned off {the|my} phone|turned {the|my} phone off} to avoid distractions.
C|A obsessão dele por relógios custa caro.|custar caro = be expensive|His obsession with watches is {|very |quite }{expensive|costly}.
C|Você acha a praia superestimada?|achar que = think|Do you think {|that }the beach is overrated?
C|O que está na moda hoje é nostalgia amanhã.|na moda = trendy|What is {trendy|in fashion|fashionable} today is nostalgia tomorrow.
C|É conveniente, mas é uma distração.||It is convenient, but {it is |}a distraction.
C|Da minha perspectiva, é uma obsessão inconveniente.||From my perspective, it is an inconvenient obsession.
D|Se o episódio fosse mais curto, eu teria ouvido até o fim.||If the episode {were|was} shorter, I would have listened {to|until} the end.
D|O podcast que você recomendou é ótimo.||The podcast {that |which |}you recommended is {great|excellent}.
D|Ela nega ter zombado dele.|zombar de = mock|She denies {mocking|having mocked|making fun of|having made fun of} him.
D|Eu gostaria de saber como o algoritmo funciona.||I would like to know how the algorithm works.
D|Ele foi acusado de ter um viés.|viés = bias|He was accused of {having a bias|being biased}.
D|Embora seja ultrapassado, o sistema funciona.|ultrapassado = outdated|{Although|Even though|Though} it is {outdated|out of date}, the system works.
D|Eu preferia que você não exagerasse.|comece com I would rather|I would rather {|that }you did not exaggerate.
D|Os benefícios parecem ser reais.||The benefits {seem|appear} to be real.
D|Nunca eu recebi um elogio tão estranho.|comece com Never; tão estranho = such a strange|Never have I received such a {strange|weird} compliment.
D|O estereótipo foi criado pela televisão.||The stereotype was created by {television|TV}.
D|Se eu não fosse viciado em açúcar, eu dormiria melhor.||If I {were|was} not addicted to sugar, I would sleep better.
D|Você se lembra da tradição de fazer pão aos domingos?||Do you remember the tradition of {making|baking} bread on Sundays?
D|Houve uma queda no interesse por influenciadores.|queda lenta = decline; comece com There|There {was|has been} a {decline|drop|decrease} in interest in influencers.
D|É provável que o filme seja polêmico.|comece com The movie; polêmico = controversial|The movie is likely to be controversial.
D|Não foi o que ela disse, foi o tom.||It was not what she said, it was {the|her} tone.
D|Embora o cantor seja superestimado, o irmão dele é subestimado.||{Although|Even though|Though} the singer is overrated, his brother is underrated.
D|Apesar das desvantagens, eles aceitaram a proposta.|desvantagem = drawback|{Despite|In spite of} the {drawbacks|disadvantages}, they accepted the {proposal|offer}.
D|Vista de outra perspectiva, a nostalgia é uma distração.|vista = seen|Seen from {another|a different} perspective, nostalgia is a distraction.
D|A obsessão por coisas da moda acaba sendo cara.|coisas da moda = trendy things; acabar sendo = turn out to be|The obsession with trendy things {turns|ends} {out to be|up being} {expensive|costly}.
D|Se for inconveniente, nós podemos escolher uma hora mais conveniente.|escolher = choose|If it is inconvenient, we can {choose|pick} a more convenient time.
E|Para ser sincero, eu não li.|para ser sincero = to be honest|To be honest, I {did not read|have not read} it.
E|Cá entre nós, eu não gosto dele.|cá entre nós = between you and me|Between you and me, I do not like him.
E|Pensando bem, eu vou com você.|pensando bem = on second thought|On second thought, I {will|am going to} go with you.
E|Obrigado mesmo assim.|mesmo assim = anyway|{Thanks|Thank you} anyway.
E|Falando nisso, você ligou para ela?|falando nisso = speaking of which|Speaking of which, {did you call|have you called} her?
E|Onde eu estava mesmo?|para retomar o que dizia|{Where was I|What was I saying|Now, where was I}?
E|Eu discordo.||I {disagree|do not agree}.
E|Você tem razão nesse ponto.|ter razão num ponto = have a point|You have a point{| there}.
E|Quem se importa?|se importar = care|Who cares?
E|No meu tempo, era diferente.|no meu tempo, quando eu era jovem = in my day|{In my day, {it was|things were} different|{It was|Things were} different in my day}.
E|Eu não estou nem aí.|I could not…: não poderia ligar menos|I could not care less.
E|Mude de canal.|canal de TV = channel|{Change|Switch} {the channel|channels}.
E|Que programa você está vendo?|programa de TV = show|{What|Which} show are you watching?
E|Você já ouviu falar dela?|ouvir falar de = hear of|Have you {|ever }heard of her?
E|Não leve para o lado pessoal.|para o lado pessoal = personally|Do not take it personally.
E|Eu só estou brincando.|brincar, de piada = kid|I am {just|only} {kidding|joking}.
E|Você está brincando, né?|né? = right?|You are {kidding {|me}|joking}, right?
E|Eu vou ser breve.|breve = brief|I {will|am going to} {be|keep it} brief.
E|Vamos concordar em discordar.|vamos, convite = let us|Let us agree to disagree.
E|Vamos direto ao ponto.|direto ao ponto = to the point|Let us get {straight |right |}to the point.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["podcast","podcast","listen to a podcast",/\bpodcasts?\b/],
["episode","episódio","the first episode",/\bepisodes?\b/,"","capítulo".split("|")],
["influencer","influenciador","a famous influencer",/\binfluencers?\b/,"","influenciadora|influencer".split("|")],
["exaggerate","exagerar","exaggerate the problem",/\bexaggerat(e|es|ed|ing)\b/,"Tem dois *g* e soa “egzédjereit”."],
["mock","zombar de","mock his accent",/\bmock(s|ed|ing)?\b/,"Vai direto, sem *of*: *mock him*.","debochar de|caçoar de|zombar|tirar sarro de|debochar".split("|")],
["compliment","elogio","pay a compliment",/\bcompliments?\b/,"Fazer um elogio é ***pay** a compliment*.","elogiar".split("|")],
["tone","tom (de voz)","in a serious tone",/\btones?\b/,"","tom|tom de voz".split("|")],
["stereotype","estereótipo","break a stereotype",/\bstereotypes?\b/],
["tradition","tradição","a family tradition",/\btraditions?\b/,"","costume".split("|")],
["nostalgia","nostalgia","feel nostalgia",/\bnostalgia\b/,"","saudade do passado|saudade".split("|")],
["overrated","superestimado","an overrated movie",/\boverrated\b/,"É mais famoso do que merece.","supervalorizado|valorizado demais".split("|")],
["underrated","subestimado","an underrated singer",/\bunderrated\b/,"É melhor do que a fama.","subvalorizado|pouco valorizado".split("|")],
["obsession","obsessão","an obsession with money",/\bobsessions?\b/,"Pede *with*: *an obsession **with** shoes*.","mania".split("|")],
["addicted","viciado","addicted to sugar",/\baddicted\b/,"Pede *to*: *addicted **to** coffee*.","dependente".split("|")],
["distraction","distração","avoid distractions",/\bdistractions?\b/],
["algorithm","algoritmo","the algorithm decides",/\balgorithms?\b/,"A força é no começo: “élgorithm”."],
["trendy","na moda, da moda","a trendy bar",/\btrendy\b/,"","moderno|descolado|na moda|da moda".split("|")],
["outdated","ultrapassado, desatualizado","an outdated system",/\boutdated\b/,"","antiquado|antigo|obsoleto|fora de moda".split("|")],
["convenient","conveniente, prático","a convenient time",/\bconvenient\b/,"","prático|cômodo".split("|")],
["inconvenient","inconveniente, pouco prático","an inconvenient time",/\binconvenient\b/,"","pouco prático|incômodo".split("|")],
["drawback","desvantagem","the main drawback",/\bdrawbacks?\b/,"","ponto negativo|ponto fraco|inconveniente".split("|")],
["benefit","benefício","health benefits",/\bbenefits?\b/,"","vantagem|ganho".split("|")],
["perspective","perspectiva","from another perspective",/\bperspectives?\b/,"","ponto de vista|visão".split("|")],
["bias","viés","a clear bias",/\bbias(es)?\b/,"É a preferência que atrapalha o julgamento. Soa “báias”.","parcialidade|preconceito|tendência".split("|")],
["controversial","polêmico","a controversial subject",/\bcontroversial\b/,"","controverso".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","*The restaurant is too loud. **That said**, the food is excellent.* A pessoa…",["gostou de tudo.","critica e depois equilibra com um elogio.","não quer voltar nunca mais."],1,"*That said* avisa: “eu disse isso, mas agora vem o outro lado”. Quem fala bem usa muito estas pontes. Errar neste passo não conta."]}],
[{r:[["***That said**, …*","Dito isso… Vem uma ideia que equilibra a anterior."],["***To be fair**, …*","Justiça seja feita… Você defende quem acabou de criticar."],["***As it happens**, …*","Por coincidência… Um fato que combina com a conversa."],["***Mind you**, …*","Se bem que… Um detalhe que você lembrou agora. É de conversa."]]},
 {q:["d1","*He is always late. **To be fair**, he lives far away.* A segunda frase…",["piora a crítica","dá um desconto para ele"],1,"*To be fair* é ser justo com quem se criticou."]},
 {q:["d2","*“I need a plumber.” “**As it happens**, my sister is one.”*",["Que coincidência útil!","Que azar!"],0,"*As it happens* traz um fato que cai bem naquela hora."]}],
[{t:"As quatro vêm **no começo da frase, com vírgula**. Elas não mudam nada no resto."},
 {r:[["dito isso","**That said**, I like it."],["também","**Having said that**, I like it."],["justiça seja feita","**To be fair**, she tried."],["sinceramente","**To be honest**, I forgot."],["por coincidência","**As it happens**, I know him."],["se bem que","**Mind you**, it was free."]]},
 {h:"Mind you não é ordem"},{t:"*Mind you* não fala da mente de ninguém. É só “se bem que”, “mas olha”. No texto formal, prefira *that said*."}],
[{r:[["***That said**, I agree.*","Não *Said this* nem *Told that*.","“Dito isso” é *that said*, com *that* na frente."],["***To be fair**, he tried.*","Não *To be just* nem *For be fair*.","*Just* aqui viraria “só”. O justo é *fair*."],["***As it happens**, I do.*","Não *How it happens* nem *As happens*.","As três palavras vão juntas, com o *it*."],["***Mind you**, it is cheap.*","Não *If well that*.","“Se bem que” não se traduz ao pé da letra."]]}],
[],
[{r:[["Dito isso…","***That said**, …*"],["Justiça seja feita…","***To be fair**, …*"],["Por coincidência…","***As it happens**, …*"],["Se bem que…","***Mind you**, …*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"thatsaid",q:"“A casa é pequena. Dito isso, eu gosto dela.” Complete:",f:"The house is small. ___, I like it.",o:["Said this","That said","It said"],a:1,why:"“Dito isso” é *that said*."},
{p:"thatsaid",q:"O que vem depois de *That said*?",f:"",o:["O outro lado da ideia.","A mesma ideia, repetida.","Uma pergunta."],a:0,why:"*That said* prepara um contraste leve."},
{p:"tobefair",q:"“Ele se atrasou. Justiça seja feita, chovia muito.” Complete:",f:"He was late. ___, it was raining hard.",o:["To be just","For be fair","To be fair"],a:2,why:"Ser justo, aqui, é *to be fair*."},
{p:"asithappens",q:"“Por coincidência, eu tenho duas.” Complete:",f:"___, I have two.",o:["As it happens","How it happens","As happens"],a:0,why:"As três palavras vão juntas: *as it happens*."},
{p:"mindyou",q:"“É longe. Se bem que o ônibus é rápido.” Complete:",f:"It is far. ___, the bus is fast.",o:["If well","Mind you","Your mind"],a:1,why:"“Se bem que”, na conversa, é *mind you*."},
{p:"w:addicted",q:"“Eu sou viciado em café.” Complete:",f:"I am ___ coffee.",o:["addicted to","addicted in","vicious in"],a:0,why:"*Addicted* pede *to*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
thatsaid|Dito isso, a decisão é sua.|dito isso = that said|{That said|Having said that|That being said|With that said}, {the decision is yours|it is your decision}.
thatsaid|O carro é velho. Dito isso, ele nunca quebra.|dito isso = that said; quebrar = break down|The car is old. {That said|Having said that|That being said|With that said}, it never breaks down.
thatsaid|Dito isso, eu entendo o lado dela.|dito isso = that said; lado = side|{That said|Having said that|That being said|With that said}, I understand her side.
thatsaid|Dito isso, ninguém é perfeito.|dito isso = that said|{That said|Having said that|That being said|With that said}, {nobody|no one} is perfect.
tobefair|Justiça seja feita, você me avisou.|justiça seja feita = to be fair; avisar de um perigo = warn|{To be fair|In all fairness}, you {warned|did warn} me.
tobefair|Justiça seja feita, o trânsito estava horrível.|justiça seja feita = to be fair|{To be fair|In all fairness}, {the |}traffic was {terrible|awful|horrible}.
tobefair|Ele perdeu. Justiça seja feita, ele só tem nove anos.|justiça seja feita = to be fair|He lost. {To be fair|In all fairness}, he is {only|just} {nine}{| years old}.
tobefair|Justiça seja feita, a culpa também foi minha.|justiça seja feita = to be fair|{To be fair|In all fairness}, it was {my fault too|also my fault|my fault as well}.
asithappens|Por coincidência, eu tenho um guarda-chuva extra.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, I have {an extra|a spare} umbrella.
asithappens|Por coincidência, hoje é o aniversário dela.|por coincidência = as it happens|{As it happens|It so happens that|By coincidence|Coincidentally}, {today is her birthday|it is her birthday today}.
asithappens|Por coincidência, nós estudamos na mesma escola.|por coincidência = as it happens; passado; estudar numa escola = go to|{As it happens|It so happens that|By coincidence|Coincidentally}, we {went to|studied at} the same school.
asithappens|Você precisa de um médico? Por coincidência, eu sou médica.|por coincidência = as it happens; na segunda parte, use one|Do you need a doctor? {As it happens|It so happens that|By coincidence|Coincidentally}, I am one.
mindyou|Eu estou cansado. Se bem que eu dormi tarde.|se bem que = mind you|I am tired. {Mind you|Then again}, I went to {bed|sleep} late.
mindyou|A cidade é linda. Se bem que eu só a vi à noite.|se bem que = mind you|The city is {beautiful|lovely|gorgeous}. {Mind you|Then again}, I {only|have only} {saw|seen} it at night.
mindyou|Ela fala cinco línguas. Se bem que a mãe dela fala sete.|se bem que = mind you|She speaks {five} languages. {Mind you|Then again}, her {mother|mom} speaks {seven}.
mindyou|O bolo queimou. Se bem que nós comemos tudo.|se bem que = mind you; queimar = burn|The cake burned. {Mind you|Then again}, we ate {it all|all of it|everything}.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
L|Dito isso, eu gosto dela.|dito isso = that said|That said, I like her.#*That said* tem dois *t* e um *s* grudados: “thétséd”. Depois vem uma pausa.
H|tobefair|Justiça seja feita, ela tentou.|To be fair, she tried.|To beat fear, she tried.|Two bears, she cried.|*To be fair* sai rápido: “tâ-bi-fér”.
T|w:algorithm|No ano passado, eu comprei uma bengala para o meu pai, pela internet. Desde então, o algoritmo acha que eu tenho oitenta anos. Eu vejo anúncios de dentadura, de cruzeiros, de cadeiras que ajudam a levantar. Tenho vinte e seis. Dito isso, a cadeira é ótima. Meus amigos riram dela por uma semana, e agora brigam para sentar primeiro. Talvez o algoritmo saiba de alguma coisa.|Last year, I bought a walking stick for my father online. Since then, the algorithm thinks that I am eighty. I see ads for slow boat trips, warm slippers and chairs that help you stand up. I am twenty-six. That said, the chair is great. My friends laughed at it for a week, and now they fight to sit in it first. Maybe the algorithm knows something.|How does the speaker feel about the chair?|It was a good surprise.|It was a waste of money.|It is only good for old people.|A pessoa equilibra com *that said, the chair is great*, e agora todos brigam por ela.
L|Por coincidência, eu sou médica.|por coincidência = as it happens|As it happens, I am a doctor.#*As it happens* vira uma palavra só: “ézitrépenz”.
T|w:compliment|A minha avó tem um jeito especial de elogiar. Quando eu mostrei a minha casa nova, ela olhou tudo, passou o dedo na estante e disse: “Bom, você tentou.” No meu casamento, ela me disse que eu estava quase bonita. Eu ficava chateada. Aí, no hospital, a enfermeira me disse que a minha avó não fala de outra coisa além de mim, e que eu sou, aparentemente, a melhor advogada do país.|My grandmother has a special way of paying compliments. When I showed her my new house, she looked at everything, put a finger on the shelf and said, “Well, you tried.” At my wedding, she told me that I looked almost beautiful. It used to hurt. Then, at the hospital, a nurse told me that my grandmother talks about nothing but me, and that I am, apparently, the best lawyer in the country.|What did the speaker find out?|Her grandmother is proud of her.|Her grandmother wants to be a lawyer.|Her grandmother does not like the house.|Para os outros, a avó diz que ela é *the best lawyer in the country*.
L|É caro. Se bem que é grande.|se bem que = mind you|It is expensive. Mind you, it is big.#*Mind you* vira “máindjiu”.
H|mindyou|Se bem que era de graça.|Mind you, it was free.|Mine is new, it was free.|My new one was free.|O *d* e o *y* juntam: “máindjiu”.
T|w:bias|Nós fizemos um teste na loja do meu tio. Pusemos o mesmo vinho em duas garrafas. Numa, escrevemos nove dólares; na outra, noventa. Todos preferiram a segunda. Um homem falou das flores e da madeira por cinco minutos. O meu tio, que vende vinho há quarenta anos, também escolheu a cara. Ele ficou vermelho, riu e disse que, pelo menos agora, sabe quanto vale a opinião dele: oitenta e um dólares.|We did a test at my uncle’s store. We put the same wine in two bottles. On one, we wrote nine dollars; on the other, ninety. Everybody preferred the second one. One man talked about flowers and wood for five minutes. My uncle, who has sold wine for forty years, also chose the expensive one. He turned red, laughed, and said that at least he now knows what his opinion is worth: eighty-one dollars.|What did the test show?|The price changes what we taste.|Expensive wine is really better.|The uncle does not know his job.|Era o mesmo vinho nas duas garrafas: só o preço mudava.
L|Para ser sincero, eu esqueci.|para ser sincero = to be honest|To be honest, I forgot.#O *h* de *honest* é mudo, e *to be honest* vira uma palavra só: “tâ-bi-ónest”.
T|w:nostalgia|O meu filho me perguntou como era a vida antes da internet. Eu falei das cartas, das tardes na rua, dos mapas de papel. Falei tão bonito que ele quis passar um fim de semana assim. No sábado, nós nos perdemos duas vezes, discutimos sobre o nome de um ator durante três horas e fomos dormir às nove. No domingo à noite, eu liguei o telefone antes dele.|My son asked me what life was like before the internet. I told him about letters, long afternoons on the street, and paper maps. I made it sound so beautiful that he wanted to spend a weekend like that. On Saturday, we got lost twice, argued about the name of an actor for three hours, and went to bed at nine. On Sunday night, I turned on my phone before he did.|What did the weekend teach the parent?|The past was not as good as it seemed.|Children cannot live without a phone.|Paper maps are better.|Quem correu para ligar o telefone primeiro foi quem tinha falado tão bem do passado.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Overrated, with Iris",art:"s41",news:[["microphone","microfone"],["cousins","primos"],["listeners","ouvintes"],["knees","joelhos"],["potato","batata"],["sink","pia"],["record","gravar"],["ready","pronto"]],
G:`iris=nome da avó|theo=nome do neto|listener=ouvinte|london=Londres|company=empresa|front=frente|died=morreu|counted=contei|own=própria|nineteen=dezenove|december=dezembro|sunsets=pôr do sol|mind=se bem que (mind you)|wine=vinho|eleven=onze|moon=lua|fair=justo|spring=primavera|age=idade|repeated=repetiam|café=café|homework=lição de casa|norway=Noruega|beard=barba|cuts=corta`,
text:[
[["My grandmother Iris does not like things.","A minha avó Iris não gosta das coisas."],["She does not like soup, boats, or people who say “no problem” in a happy tone.","Ela não gosta de sopa, de barcos nem de gente que diz “sem problema” em tom alegre."],["For years, only our family knew this. Then I lost my job, and I bought a microphone.","Durante anos, só a nossa família sabia disso. Aí eu perdi o emprego e comprei um microfone."]],
[["“What do you want me to say?” she asked.","“O que você quer que eu diga?”, ela perguntou."],["“Just tell me about something that is overrated.”","“É só me falar de alguma coisa superestimada.”"],["She thought for two seconds. “Sunsets,” she said. “It is the sun. It goes down. Mind you, I would not say no to the wine.”","Ela pensou por dois segundos. “Pôr do sol”, ela disse. “É o sol. Ele desce. Se bem que eu não diria não ao vinho.”"]],
[["That was the first episode. It was four minutes long, and eleven people listened to it. Nine of them were my cousins.","Esse foi o primeiro episódio. Tinha quatro minutos, e onze pessoas ouviram. Nove eram meus primos."],["We did a new one every Tuesday: weddings, the moon, being young.","Fazíamos um novo toda terça-feira: casamentos, a lua, ser jovem."],["“To be fair,” she said about being young, “the knees are better.”","“Justiça seja feita”, ela disse sobre ser jovem, “os joelhos são melhores.”"]],
[["In the spring, the algorithm found her. I still do not know why.","Na primavera, o algoritmo a encontrou. Até hoje não sei por quê."],["One morning, we had forty listeners, and by Friday, we had two million.","Numa manhã, tínhamos quarenta ouvintes, e na sexta-feira, dois milhões."],["Influencers half her age repeated her words. A trendy café in London put her face on a cup.","Influenciadores com metade da idade dela repetiam as suas palavras. Um café da moda em Londres pôs o rosto dela numa xícara."],["“I look like a potato,” she said, and she ordered six.","“Eu pareço uma batata”, ela disse, e encomendou seis."]],
[["People began to write to her. A teacher wanted to know if homework was overrated.","As pessoas começaram a escrever para ela. Um professor queria saber se lição de casa era superestimada."],["A man in Norway asked the same thing about his beard. “I cannot see it,” she said, “but yes.”","Um homem da Noruega perguntou a mesma coisa sobre a barba dele. “Eu não consigo ver”, ela disse, “mas sim.”"]],
[["Then a phone company called.","Aí ligou uma empresa de telefones."],["They wanted her to say, just once, that their new phone was underrated.","Queriam que ela dissesse, uma vez só, que o telefone novo deles era subestimado."],["The money was more than I had made in three years.","O dinheiro era mais do que eu tinha ganhado em três anos."],["My rent was two months late, and I did not tell her that.","O meu aluguel estava dois meses atrasado, e eu não contei isso a ela."],["Iris asked to try the phone, and she used it for a week.","Iris pediu para experimentar o telefone e o usou por uma semana."]],
[["On Tuesday, she sat down in front of the microphone.","Na terça-feira, ela se sentou na frente do microfone."],["“This week, somebody is paying me to talk about a phone,” she said, and I closed my eyes.","“Esta semana, alguém está me pagando para falar de um telefone”, ela disse, e eu fechei os olhos."],["“It is a good phone. That said, my children gave me one just like it when my husband died, so that we could talk every day. It rings on Sundays. The phone is not the problem.”","“É um bom telefone. Dito isso, os meus filhos me deram um igualzinho quando o meu marido morreu, para nós conversarmos todo dia. Ele toca aos domingos. O problema não é o telefone.”"]],
[["The company did not pay us.","A empresa não nos pagou."],["I was angry for about an hour. Then I counted the days since I had called my own mother. There were nineteen.","Fiquei com raiva por mais ou menos uma hora. Aí contei os dias desde que eu tinha ligado para a minha própria mãe. Eram dezenove."]],
[["The last episode was in December.","O último episódio foi em dezembro."],["Iris was tired, and she said that two million people were too many for one kitchen.","Iris estava cansada, e disse que dois milhões de pessoas eram gente demais para uma cozinha só."],["“One more question,” I said. “Is there anything that is underrated?”","“Mais uma pergunta”, eu disse. “Existe alguma coisa subestimada?”"],["For once, she did not have an answer ready. I could hear the clock on the wall.","Pela primeira vez, ela não tinha a resposta pronta. Dava para ouvir o relógio da parede."]],
[["“Tuesdays,” she said at last.","“As terças-feiras”, ela disse, por fim."],["“Somebody comes. You make coffee. You complain a little. Nobody calls it a tradition, but there are two cups in the sink.”","“Alguém vem. Você faz café. Reclama um pouco. Ninguém chama de tradição, mas ficam duas xícaras na pia.”"]],
[["That week, thousands of people wrote to us, and most of them said the same thing: they had just called somebody.","Naquela semana, milhares de pessoas nos escreveram, e a maioria dizia a mesma coisa: tinha acabado de ligar para alguém."],["I still go there every Tuesday, but we do not record anything.","Eu ainda vou lá toda terça-feira, mas nós não gravamos nada."],["She cuts the cake and tells me that it is too dry. To be fair, it is.","Ela corta o bolo e me diz que está seco demais. Justiça seja feita, está."],["“As it happens,” she says when she opens the door, “I was just making coffee.”","“Por coincidência”, ela diz quando abre a porta, “eu estava fazendo café.”"]]],
ask:[
{q:"What did Iris mean by “The phone is not the problem”?",o:["Her children do not call her enough.","The new phone works very well.","She does not know how to use a phone."],p:"thatsaid",why:"Deram o telefone para falar todo dia, mas *it rings on Sundays*."},
{q:"What does Iris think is underrated?",o:["Having somebody who visits every week.","Drinking coffee alone in the kitchen.","Being famous when you are old."],p:"w:underrated",why:"*Somebody comes. You make coffee.* É a visita da terça-feira, com duas xícaras na pia."},
{q:"Why does she say “I was just making coffee”?",o:["She was waiting for the visit.","She does not want to talk.","She forgot that it was Tuesday."],p:"asithappens",why:"Não é coincidência nenhuma: é terça-feira, e ela esperava a visita."}],
write:{q:"How many people listened to the first episode?",start:"Eleven",pt:"Onze pessoas ouviram.",nota:"",en:"{Eleven|Eleven people|Only eleven people|Just eleven people} {listened|heard it|listened to it|listened to the first episode|heard the first episode}."},
free:{pt:"Escolha uma coisa que todo mundo adora e que você acha superestimada. Seja justo com o outro lado.",min:3,max:6,points:[["*That said* ou *to be fair*"," (?:that said|having said that|to be fair|in all fairness) ","That said, the music is good."],["*mind you* ou *as it happens*"," (?:mind you|then again|as it happens) ","Mind you, I have never been there."],["uma palavra da unidade: *overrated*, *drawback*, *convenient*, *benefit*…"," (?:overrated|underrated|drawbacks?|benefits?|(?:in)?convenient|trendy|outdated|traditions?|nostalgia|distractions?|addicted|obsession|bias|perspective|controversial|exaggerate) ","I think that the beach is overrated."]],model:"I think that the beach is overrated. The sand gets everywhere, and it is always full. To be fair, my children love it, and one of the benefits is that it is free. Mind you, the parking is not. That said, I will probably go again on Saturday."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={
verbs:"exaggerate mock click record disagree kid care",
find:{thatsaid:/ (?:that said|having said that|that being said) /,tobefair:/ (?:to be fair|in all fairness) /,asithappens:/ (?:as it happens|it so happens) /,mindyou:/ (?:mind you|then again) /},
rules:[
[/ (?:(?<! having )said (?:this|that|so|it)|told (?:this|that)|this said|it said|that told|that says|that say) /,"thatsaid","“Dito isso” é ***that said***: *that* na frente, *said* depois.",/ that said /],
[/ (?:however|but|even so|still|nevertheless) (?!the way)/,"thatsaid","A ideia é essa. Aqui o treino é *that said*, “dito isso”.",/ that said /],
[/ (?:to be just|to be justice|for be fair|to be fairly|being fair|to being fair|justice be done|justice|to be honest|to be fare|to be faire|let us be fair) /,"tobefair","“Justiça seja feita” é ***to be fair***. *Just*, aqui, viraria “só”.",/ to be fair /],
[/ (?:as happens|how it happens|as it happen|as it happened|like it happens|as it is happening|as this happens) /,"asithappens","É ***as it happens***, sempre no presente e com o *it*.",/ as it happens /],
[/ (?:by accident|for coincidence|by chance|by the way|in coincidence|with coincidence) /,"asithappens","“Por coincidência”, no meio da conversa, é *as it happens*.",/ as it happens /],
[/ (?:mind (?!you )\w+|your mind|minding you|mind you that (?!one )|if well|although|even though|though|but|however|although that|good that|well that) /,"mindyou","“Se bem que”, na conversa, é ***mind you***, sozinho no começo da frase.",/ mind you /],
[/ (?:addicted|vicious|viciated|addict) (?:in|on|at|by|for|with) /,"w:addicted","*Addicted* pede *to*: *addicted **to** coffee*.",/ addicted to /],
[/ addicted (?:coffee|sugar|games|podcasts|chess) /,"w:addicted","Faltou o *to*: *addicted **to** games*."],
[/ mock\w* (?:of|from|at|about) /,"w:mock","*Mock* vai direto: *mock **him***. O que pede *of* é *make fun **of***."],
[/ (?:did|do|does|made|make|makes) (?:me )?(?:a )?compliment /,"w:compliment","Fazer um elogio é ***pay** a compliment*.",/ (?:paid|pay|gave) .*compliment /],
[/ obsession (?:for|by|in|on|about|of) (?!him |her |me )/,"w:obsession","*Obsession* pede *with*: *an obsession **with** watches*.",/ obsession with /],
[/ (?:in|of|on|by) (?:my|another|a different) perspective /,"w:perspective","De uma perspectiva é ***from***: ***from** my perspective*.",/ from (?:my|another) perspective /],
[/ (?:super|over) ?(?:estimated|valued|estimate) /,"w:overrated","Mais famoso do que merece é *overrated*.",/ overrated /],
[/ (?:sub|under) ?(?:estimated|valued|estimate) /,"w:underrated","Melhor do que a fama é *underrated*. *Underestimate* é o verbo, para uma pessoa ou um risco.",/ underrated /],
[/ (?:i|we|you) (?:am|are) (?:not )?(?:agree|disagree) /,"be","*Agree* já é verbo: *I **disagree***, sem *am*."]
],
friend:`compliment|complement|*Complement*, com *e*, é o que completa. O elogio é *compliment*, com *i*.
compliments|complements|*Complement*, com *e*, é o que completa. O elogio é *compliment*, com *i*.
drawback|inconvenience|*Inconvenience* é o incômodo. A desvantagem é *drawback*.
controversial|polemic|*Polemic* é um texto de ataque. Polêmico é *controversial*.
controversial|polemical|Polêmico, no dia a dia, é *controversial*.
trendy|modern|*Modern* é moderno. Na moda é *trendy*.
outdated|old|*Old* é só velho. O que ficou para trás é *outdated*.
outdated|ancient|*Ancient* é de séculos atrás. O que ficou para trás é *outdated*.
tone|tune|*Tune* é a melodia. O tom de voz é *tone*.
bias|tendency|*Tendency* é tendência em geral. O viés é *bias*.
bias|prejudice|*Prejudice* é preconceito contra gente. O viés é *bias*.
influencer|influence|*Influence* é a influência. A pessoa é *influencer*.
distraction|distracted|*Distracted* é distraído. A distração é *distraction*.
addicted|vicious|*Vicious* é cruel. Viciado é *addicted*.
obsession|obsessed|*Obsessed* é obcecado. A obsessão é *obsession*.
episode|chapter|*Chapter* é capítulo de livro. De série ou podcast, é *episode*.
convenient|useful|*Useful* é útil. O que facilita é *convenient*.
benefits|profits|*Profit* é lucro em dinheiro. A vantagem é *benefit*.`,
same:`you got a point => you have a point
i could care less => i could not care less`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"41",title:"Dito isso, justiça seja feita",sub:"That said, To be fair, Mind you",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
