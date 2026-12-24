/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 35: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Não só ele mentiu, como também aceitou suborno.|comece com Not only; aceitar suborno = take a bribe|Not only did he lie, {but he also|he also|but he} {took|accepted} {a bribe|bribes}.
A|Nunca eu vi tanta corrupção.|comece com Never|Never have I seen {so much|this much|such} corruption.
A|Se eu soubesse a verdade, não teria votado nele.|já passou; sem if: comece com Had|Had I known the truth, I would not have voted for him.
A|Raramente um político diz a verdade.|comece com Rarely|{Rarely|Seldom} does a politician tell the truth.
A|Não só ele era ganancioso, como também mentiu.|comece com Not only; ganancioso = greedy|Not only was he greedy, {but he also|he also|but he} lied.
A|Se o júri tivesse visto as provas, ele teria ido para a prisão.|sem if: comece com Had; provas = evidence|Had the jury seen the evidence, he would have {gone to|ended up in} {prison|jail}.
A|Nunca eu me senti tão traído.|comece com Never; trair = betray|{Never|Never before} have I felt so betrayed.
A|Só então eu entendi o problema.|comece com Only then|Only then did I understand the problem.
A|Não só os políticos são culpados, como também sabem disso.|comece com Not only; disso, aqui = it|Not only are the politicians guilty, {but they also|they also|but they} know it.
A|Se ele não tivesse sido ganancioso, os protestos nunca teriam começado.|sem if: comece com Had|Had he not been greedy, the protests would never have {started|begun}.
A|Mal o discurso tinha começado, a luz acabou.|comece com Hardly; a luz acabou = the power went out|{Hardly|Scarcely} had the speech {started|begun} when the power went out.
A|Em momento nenhum o juiz sorriu.|comece com At no point|At no {point|time} did the judge smile.
A|Se você tivesse visto o debate, teria votado nela.|sem if: comece com Had|Had you {seen|watched} the debate, you would have voted for her.
A|Não só a prefeita é honesta, como também é espirituosa.|comece com Not only; espirituoso = witty|Not only is the mayor honest, {but she is also|she is also|but she is} witty.
A|Nunca houve tantos protestos nesta cidade.|comece com Never; houve = have there been|Never have there been {so many|this many} protests in this {city|town}.
A|Raramente eu vou a comícios.|comece com Rarely; comício = rally|{Rarely|Seldom} do I go to rallies.
A|Se eles tivessem revelado a verdade antes, ele teria sido preso.|sem if: comece com Had; antes, aqui = earlier; prender = arrest|Had they revealed the truth {earlier|sooner|before}, he would have been arrested.
A|Só depois do julgamento nós descobrimos o escândalo.|comece com Only after; julgamento = trial|Only after the trial did we {find out about|discover|learn about|uncover} the scandal.
A|Não só eu vi o debate, como também fiz perguntas.|comece com Not only; fazer perguntas = ask questions|Not only did I {watch|see} the debate, {but I also|I also|but I} asked {|some }questions.
A|Nunca mais eu vou votar nela.|comece com Never again|Never again {will|shall} I vote for her.
B|Você foi ao comício?|comício = rally|Did you {go to|attend} the rally?
B|O candidato fez um discurso longo.|fazer um discurso = give a speech|The candidate {gave|made|delivered} a long speech.
B|Ninguém é inocente nesta história.||{Nobody|No one} is innocent in this story.
B|Você é culpado ou inocente?||Are you guilty or innocent?
B|O júri não acreditou nela.||The jury did not {believe|believe in} her.
B|O juiz mandou o ladrão para a prisão.||The judge sent the thief to {prison|jail}.
B|A campanha custou milhões.||The campaign cost millions{| of dollars}.
B|Ele traiu os próprios amigos.|os próprios = his own|He betrayed his own friends.
B|O meu cachorro é mais leal do que o meu chefe.|leal = loyal|My dog is more loyal than my boss.
B|Eu nunca aceitei suborno.|aceitar suborno = take a bribe|I have never {taken|accepted} {a bribe|bribes}.
B|A notícia chocou o país inteiro.|chocar = shock|The news shocked the {whole|entire} country.
B|Quando é o julgamento?||When is the trial{| going to be}?
B|Ela revelou um segredo na frente de todo mundo.|na frente de = in front of|She revealed a secret in front of {everybody|everyone}.
B|A polícia prendeu o prefeito ontem.||{The police arrested the mayor yesterday|Yesterday, the police arrested the mayor}.
B|Os jornais só falam do escândalo.||The {newspapers|papers} only talk about the scandal.
B|Quem cometeu o crime?|cometer = commit|Who committed the crime?
B|O político ganancioso perdeu tudo.||The greedy politician lost everything.
B|A candidata é inteligente e espirituosa.|espirituoso = witty|The candidate is {smart|intelligent|clever} and witty.
B|O comício começou na praça.||The rally {started|began} {in|at} the square.
B|Nos vemos no tribunal!|nos vemos = I will see you|{I will see you|See you|We will see each other} in court!
C|O tribunal fecha às cinco.||The court closes at five.
C|Eles prenderam o homem errado.||They arrested the wrong {man|guy}.
C|Por que o júri demorou tanto?|demorar, aqui = take|Why did the jury take {so|that|this} long?
C|A eleição foi um choque para todo mundo.||The election was a shock {to|for} {everybody|everyone}.
C|Eu não confio em candidatos que prometem demais.||I do not trust candidates {who|that} promise too much.
C|O juiz perguntou sobre o crime.||The judge asked {about|her about|him about|me about} the crime.
C|O escândalo acabou com a carreira dela.|acabar com, aqui = end|The scandal {ended|ruined|destroyed|put an end to} her career.
C|Você seria leal a um governo corrupto?|corrupto = corrupt|Would you be loyal to a corrupt government?
C|Quem revelou os segredos da campanha?||Who revealed {the secrets of the campaign|the campaign secrets|the campaign's secrets}?
C|Eles protestaram contra a corrupção.||They protested {against |}corruption.
C|O homem inocente passou dez anos na prisão.||The innocent man spent ten years in {prison|jail}.
C|A campanha dela é contra a corrupção.||Her campaign is against corruption.
C|Eu me sinto culpado quando minto.|mentir = lie|I feel guilty when I lie.
C|O discurso dele foi curto e espirituoso.||His speech was short and witty.
C|Ela prefere perder o debate a mentir.|prefere… a = would rather… than|She would rather lose the debate than lie.
C|O suborno estava dentro de um livro.||The bribe was {inside|in} a book.
C|Um amigo leal não te trai.||A loyal friend {does|will|would} not betray you.
C|O resultado do julgamento te chocou?||Did {the result of the trial|the trial result|the outcome of the trial} shock you?
C|O político chegou ao tribunal com três advogados.|advogado = lawyer|The politician {arrived at|got to|came to} {|the }court with three lawyers.
C|A cidade nunca esqueceu o crime.||The {city|town} never forgot the crime.
D|Eu queria que os políticos fossem mais honestos.|queria, aqui = I wish|I wish {|that }politicians were more honest.
D|A campanha está sendo organizada por voluntários.|voluntário = volunteer|The campaign is being {organized|run} by volunteers.
D|O prefeito, cuja irmã é juíza, não comentou o escândalo.|comentar = comment on|The mayor, whose sister is a judge, {did not comment|has not commented} on the scandal.
D|Embora as provas fossem fortes, o júri o considerou inocente.|considerar, aqui = find|{Although|Even though|Though} the evidence was strong, the jury found him {innocent|not guilty}.
D|Se ela não tivesse feito aquele discurso, teria perdido a eleição.||{If she had not|Had she not} {given|made} that speech, she would have lost the election.
D|Ele foi chamado de ganancioso pelo próprio irmão.|próprio = own|He was called greedy by his own brother.
D|Ele deveria ter revelado a verdade antes.|antes, aqui = earlier|He should have revealed the truth {earlier|sooner|before}.
D|Eu parei de confiar no candidato quando ele mentiu.|confiar em = trust; mentir = lie|I stopped trusting the candidate when he lied.
D|Ela perguntou se o julgamento já tinha terminado.||She asked {|me }{if|whether} the trial {had already {ended|finished}|was already over}.
D|Os ladrões foram presos e mandados para a prisão.|presos, aqui = arrested|The thieves were arrested and sent to {prison|jail}.
D|Eu estou acostumado a votar cedo.|estar acostumado = be used to|I am used to voting early{| in the day}.
D|Quantas pessoas foram ao protesto depois do comício?||How many people went to the protest after the rally?
D|Ele foi visto entrando no tribunal.||He was seen {entering|going into|walking into} {|the }court.
D|O homem que aceitou o suborno ainda trabalha aqui?||Does the man {who|that} {took|accepted} the bribe still work here?
D|Nós precisamos de um governo que nos escute.||We need a government {that|which} listens to us.
D|Se ninguém viu o crime, como a polícia descobriu?|descobrir, aqui = find out|If {nobody|no one} saw the crime, how did the police {find out|know}?
D|Se você me trair, eu nunca vou te perdoar.|perdoar = forgive|If you betray me, I {will never|am never going to} forgive you.
D|Ela foi leal à empresa por vinte anos.|já terminou|She was loyal to the company for {twenty} years.
D|O choque foi tão grande que ninguém falou nada.||The shock was so {big|great} {that |}{nobody|no one} said {anything|a word}.
D|Ele é a pessoa mais espirituosa que eu conheço.||He is the {wittiest|most witty} person {|that |who }I know.
E|Quem você acha que vai ganhar?|a pergunta é uma só|Who do you think {will|is going to} win?
E|Não me olhe assim, eu sou inocente!|assim, aqui = like that|Do not look at me {like that|that way}, I am innocent!
E|Eu me sinto culpado por sair mais cedo.|por sair = for leaving|I feel guilty {for|about} leaving early.
E|A corrupção existe em todos os países.||{Corruption exists in {every country|all countries}|There is corruption in {every country|all countries}}.
E|Posso te contar uma coisa em particular?|em particular = in private|{Can|May|Could} I tell you something in private?
E|Você promete que é verdade?||Do you promise {|that }it is true?
E|Eu não quero falar de política no jantar.|política, o assunto = politics|I do not want to talk about politics {at|during|over} dinner.
E|Chega de discurso, vamos comer!|chega de, aqui = no more|{No more speeches|Enough speeches|Enough with the speeches|Enough talking}, let us eat!
E|O que você achou do debate de ontem?|achar de = think of; debate = debate|What did you think {of|about} {yesterday's debate|the debate yesterday|last night's debate}?
E|Eu não tenho nada a esconder.||{I have nothing|I do not have anything} to hide.
E|Ninguém me perguntou nada.||{Nobody|No one} asked me anything.
E|Eu não acredito numa palavra do que ele diz.|do que ele diz = he says|I do not believe a word {|that |of what }he says.
E|Nunca se sabe.|quem nunca sabe, aqui, é you|You never know.
E|Eu bem que te avisei!|avisar, aqui = tell ou warn|I {told you so|told you|warned you|did tell you|did warn you}!
E|De que lado você está?|de que lado = whose side|{Whose|Which} side are you on?
E|Isso não é da sua conta.|da sua conta = your business|{That|This|It} is {none of your business|not your business}.
E|Vocês dois já se conhecem?||Do you two {|already }know each other?
E|Onde eu assino?||Where {do|should|can} I sign?
E|Fica para a próxima.|combinando outro dia|{{Maybe|Perhaps} {next|another|some other} time|Some other time|Another time|Next time}.
E|Vamos mudar de assunto?|mudar de assunto = change the subject|{Can|Could|Shall} we change the subject?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["candidate","candidato, candidata","an honest candidate",/\bcandidates?\b/],
["trial","julgamento","go on trial",/\btrials?\b/,"A pessoa que julga é *judge*. A sessão inteira é *trial*."],
["crime","crime","commit a crime",/\bcrimes?\b/],
["arrest","prender","arrest a thief",/\barrest(s|ed|ing)?\b/,"Prender alguém é *arrest*. O lugar é *prison*.","deter".split("|")],
["rally","comício","a political rally",/\brall(y|ies)\b/],
["debate","debate, debater","win the debate",/\bdebat(e|es|ed|ing)\b/],
["campaign","campanha","an honest campaign",/\bcampaigns?\b/,"O *g* não soa: “kempêin”."],
["scandal","escândalo","a big scandal",/\bscandals?\b/],
["bribe","suborno, propina","take a bribe",/\bbribes?\b/,"Aceitar suborno é *take a bribe*."],
["court","tribunal","see you in court",/\bcourts?\b/,"Quadra de esporte também é *court*.","corte|fórum".split("|")],
["judge","juiz, juíza","a fair judge",/\bjudges?\b/],
["jury","júri","the jury decides",/\bjur(y|ies)\b/],
["guilty","culpado","feel guilty",/\bguilty\b/,"O *u* não soa: “guílti”."],
["innocent","inocente","an innocent man",/\binnocent\b/],
["prison","prisão","go to prison",/\bprisons?\b/,"Sem *the* para quem está preso: *in prison*.","cadeia|presídio".split("|")],
["protest","protestar, protesto","a street protest",/\bprotest(s|ed|ing)?\b/],
["politician","político, política (a pessoa)","an honest politician",/\bpoliticians?\b/,"O assunto é *politics*; a pessoa é *politician*."],
["speech","discurso","give a speech",/\bspeech(es)?\b/,"Fazer discurso é *give a speech*."],
["greedy","ganancioso","a greedy man",/\bgreedy\b/,"","ambicioso demais".split("|")],
["betray","trair","betray a friend",/\bbetray(s|ed|ing)?\b/,"É trair a confiança. No namoro, diga *cheat on*."],
["loyal","leal, fiel","a loyal friend",/\bloyal\b/],
["reveal","revelar","reveal a secret",/\breveal(s|ed|ing)?\b/],
["shock","choque, chocar","a big shock",/\bshock(s|ed|ing)?\b/],
["corruption","corrupção","fight corruption",/\bcorruption\b/],
["witty","espirituoso","a witty answer",/\bwitt(y|ier|iest)\b/,"É quem tem humor rápido e inteligente.","engraçado|bem-humorado".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você quer dizer com força: “Nunca eu vi uma coisa dessas!” Qual soa mais forte?",["I have never seen anything like this.","Never have I seen anything like this.","Never I have seen anything like this."],1,"A primeira também está certa, mas é comum. Quando *Never* vai para a frente, a ordem vira de pergunta. Errar neste passo não conta."]}],
[{r:[["*He lied.*","Fato, sem força."],["***Not only** did he lie, but he also took a bribe.*","O primeiro fato já é ruim, e vem outro pior."],["***Never** have I seen this.*","A palavra que abre a frase carrega o peso."],["***Had I known**, I would have helped.*","O mesmo que *If I had known*, em tom mais formal."]]},
 {q:["d1","Onde você mais encontra *Never have I seen…*?",["Num discurso ou num texto","Pedindo um café"],0,"É para dar força: discurso, texto, história bem contada. No dia a dia, *I have never seen* basta."]},
 {q:["d2","*Had she called, I would have come.* Ela ligou?",["Sim","Não"],1,"É o mesmo que *If she had called*: não ligou, e eu não fui."]}],
[{t:"A palavra de força vai para a frente. Depois dela, a frase fica com **ordem de pergunta**, mas sem ser pergunta."},
 {r:[["passado","Not only **did he lie**…"],["presente","Rarely **do I agree**."],["com have","Never **have I seen**…"],["com be","Not only **is she** honest…"],["com will","Never again **will I vote**…"]]},
 {t:"As que mais aparecem: *never, rarely, not only, only then, only after…, at no point, hardly… when*."},
 {h:"Sem o if"},{t:"Tire o *if* e comece com *had*: *If I had known* vira *Had I known*. O *not* fica depois da pessoa: *Had he **not** resigned*."}],
[{r:[["*Not only **did he lie**…*","Não *Not only he lied*.","Com *did*, o verbo volta para a forma pura."],["*Never **have I** seen…*","Não *Never I have seen*.","A ajuda passa para a frente da pessoa."],["***Had I** known…*","Não *If had I known*.","Ou *if*, ou a ordem trocada. Nunca os dois."],["*Only after the election **did we** discover…*","Não *Only after did the election…*","A troca acontece na segunda parte, e não logo depois de *only after*."]]}],
[],
[{r:[["Não só…","*Not only **did he**…, but he also…*"],["Nunca, raramente","*Never **have I**…* *Rarely **do I**…*"],["Só então, só depois","*Only then **did I**…*"],["Se eu soubesse","***Had I known**, …*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"notonly",q:"“Não só ele chegou tarde, como também esqueceu os papéis.” Complete:",f:"Not only ___ late, but he also forgot the papers.",o:["he arrived","did he arrive","did he arrived"],a:1,why:"Ordem de pergunta depois de *Not only*, e com *did* o verbo fica puro."},
{p:"neverfirst",q:"“Nunca eu tive tanto medo.” Complete:",f:"Never ___ so afraid.",o:["I have been","have been I","have I been"],a:2,why:"Só o *have* passa para a frente: *Never have I been*."},
{p:"neverfirst",q:"“Raramente ela reclama.” Complete:",f:"Rarely ___.",o:["does she complain","she complains","does she complains"],a:0,why:"Como na pergunta: *does she complain*."},
{p:"hadi",q:"Diga o mesmo sem *if*: *If you had asked me…*",f:"",o:["If had you asked me…","Had you asked me…","Did you had asked me…"],a:1,why:"Tire o *if* e comece com *had*."},
{p:"neverfirst",q:"“Só depois do discurso eu entendi.” Complete:",f:"Only after the speech ___.",o:["did I understand","I understood","I did understand"],a:0,why:"A troca acontece na segunda parte: *did I understand*."},
{p:"w:arrest",q:"“A polícia prendeu o ladrão.” Qual está certa?",f:"",o:["The police prisoned the thief.","The police took the thief in jail.","The police arrested the thief."],a:2,why:"Prender alguém é *arrest*. *Prison* é o lugar."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
notonly|Não só ele chegou tarde, como também dormiu na reunião.|comece com Not only|Not only did he arrive late, {but he also|he also|but he} {slept|fell asleep} {in|during|at} the meeting.
notonly|Não só ela fala inglês, como também ensina.|comece com Not only; ensina = teaches it|Not only does she speak English, {but she also|she also|but she} teaches {it|English}.
notonly|Não só o hotel era caro, como também era sujo.|comece com Not only|Not only was the hotel expensive, {but it was also|it was also|but it was} dirty.
notonly|Não só eles perderam o voo, como também perderam as malas.|comece com Not only; perder o voo = miss|Not only did they miss {the|their} flight, {but they also|they also|but they} lost {the|their} {bags|suitcases|luggage}.
neverfirst|Nunca eu comi tão bem.|comece com Never|Never have I eaten so well.
neverfirst|Raramente o meu pai chora.|comece com Rarely|{Rarely|Seldom} does my {father|dad} cry.
neverfirst|Só então ela percebeu o erro.|comece com Only then|Only then did she {notice|realize|see} {the|her} mistake.
neverfirst|Nunca mais eu vou mentir para você.|comece com Never again|Never again will I lie to you.
hadi|Se nós tivéssemos saído antes, teríamos chegado a tempo.|sem if: comece com Had; a tempo = on time|Had we left {earlier|sooner|before}, we would have {arrived|gotten there|been} {on time|in time}.
hadi|Se ela tivesse estudado, teria passado.|sem if: comece com Had|Had she studied, she would have passed.
hadi|Se eu não tivesse olhado, eu teria caído.|sem if: comece com Had|Had I not looked, I would have fallen.
hadi|Se você tivesse ligado, eu teria te buscado.|sem if: comece com Had; buscar = pick up|Had you called{| me}, I would have picked you up.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|hadi|Se eu soubesse, teria ido.|Had I known, I would have gone.|Have I known, I would have gone.|How would I know? I would have gone.|*Had I* se junta numa palavra só: “rédai”.
L|Não só ele mentiu, como também foi embora.|foi embora = left|Not only did he lie, but he also left.#*But he also* corre junto: “bâri-ólsou”.
T|w:resign|Boa noite. O prefeito renunciou hoje à tarde, depois de três semanas de protestos. Num discurso de menos de dois minutos, ele disse que não cometeu crime nenhum, mas que a cidade merecia paz. Ele não respondeu a perguntas. A vice assume amanhã, e uma nova eleição deve acontecer antes do verão. Na praça, algumas pessoas comemoraram. Outras simplesmente foram para casa.|Good evening. The mayor resigned this afternoon, after three weeks of protests. In a speech that lasted less than two minutes, he said that he had committed no crime, but that the city deserved some peace. He did not take any questions. His deputy takes over tomorrow, and a new election should take place before the summer. In the square, some people celebrated. Others simply went home.|What did the mayor say about the accusations?|That he did nothing illegal.|That he was sorry for his crimes.|That he would answer them tomorrow.|Ele disse que não cometeu crime nenhum: *he had committed no crime*.
L|Nunca eu vi uma coisa dessas.|coisa dessas = anything like this|Never have I seen anything like this.#*Have I* se junta: “rêvai”.
T|w:jury|Eu fiz parte de um júri uma vez. Durante quatro dias, doze desconhecidos ficaram sentados numa sala sem janela, com café ruim, discutindo a vida de outra pessoa. No primeiro dia, onze de nós tinham certeza de que ele era culpado. Uma senhora quieta não tinha. Ela só fazia perguntas, uma de cada vez. No quarto dia, onze de nós tinham vergonha de nós mesmos.|I was on a jury once. For four days, twelve strangers sat in a room with no windows and bad coffee, talking about somebody else's life. On the first day, eleven of us were sure that he was guilty. One quiet old lady was not. She just asked questions, one at a time. By the fourth day, eleven of us were ashamed of ourselves.|What happened by the end?|The others changed their minds.|The old lady changed her mind.|Everybody was still sure he did it.|No começo, onze tinham certeza da culpa. No fim, sentiram vergonha: a senhora tinha razão.
L|Se eu tivesse perguntado, ela teria me contado.|sem if|Had I asked, she would have told me.#*Asked* perde o *k*: “ést”.
H|w:vote|Ela votou nele.|She voted for him.|She waited for him.|She wrote for him.|*Voted* tem som de *v*, com os dentes no lábio. *Waited* começa com “u”.
T|w:loyal|Todo mundo me pergunta por que eu fiquei. A empresa mentiu para nós, o salário era baixo, e os meus amigos foram saindo, um por um. Não foi por coragem, nem por amor ao trabalho. O meu chefe tinha me dado emprego quando ninguém mais queria. Quando ele perdeu tudo, eu achei que alguém deveria estar lá para apagar a luz com ele.|Everybody asks me why I stayed. The company lied to us, the pay was low, and my friends left, one by one. It was not courage, and it was not love for the job. My boss had hired me when nobody else would. When he lost everything, I thought that somebody should be there to turn off the lights with him.|Why did the speaker stay?|He felt he owed it to his boss.|He was afraid of not finding another job.|He expected a better salary.|O chefe deu emprego quando ninguém mais queria. Ele ficou por lealdade.
L|Só então eu entendi a piada.|comece com Only then|Only then did I get the joke.#*Did I* vira “dídai”, sem parada.
T|w:witty|Quer um conselho sobre discursos? Seja breve. Ninguém nunca saiu de um casamento dizendo: “Que pena que o discurso foi tão curto.” Conte uma história verdadeira, faça as pessoas rirem uma vez e pare antes de elas olharem o relógio. E, por favor, nada de lista de agradecimentos. As pessoas que merecem um obrigado preferem ouvir isso de você, em particular.|Do you want some advice about speeches? Keep it short. Nobody has ever left a wedding saying, “What a pity that the speech was so short.” Tell one true story, make people laugh once, and stop before they look at the clock. And please, no lists of names. The people who deserve a thank you would rather hear it from you in private.|What should you avoid, according to the speaker?|Thanking many people one by one.|Making the guests laugh.|Telling something that really happened.|*No lists of names*: o agradecimento vale mais em particular.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Envelope",art:"s35",news:[["envelope","envelope"],["package","pacote"],["publish","publicar"],["candidate","candidato"],["ashamed","com vergonha"],["poster","cartaz"],["permission","permissão"],["silence","silêncio"],["thick","grosso"],["library","biblioteca"]],
G:`nora=nome da repórter|bell=sobrenome de Nora|crane=sobrenome do prefeito|arthur=nome do prefeito|dean=sobrenome do outro candidato|paul=nome do outro candidato|millbrook=nome da cidade|mayor=prefeito|election=eleição|votes=vote:voto|cow=vaca|newspaper=jornal|threw=throw:jogar|suit=terno|twelve=doze|square=praça|workers=worker:trabalhador|posters=poster:cartaz|exists=exist:existir|notice=notar, perceber|noticed=notice:notar, perceber|shaking=shake:tremer; apertar (a mão)|mayor's=do prefeito|however=porém|articles=article:artigo|line=fila|outside=do lado de fora|eleven=onze|own=próprio|ladder=escada|correct=corrigir|wrong=errado|anybody=alguém (depois de not)`,
text:[
[["Nothing ever happened in Millbrook.","Nunca acontecia nada em Millbrook."],["The biggest story of the year was usually a lost cow.","A maior notícia do ano costumava ser uma vaca perdida."],["So when Nora Bell found an envelope under the door of the newspaper office, she almost threw it away.","Por isso, quando Nora Bell encontrou um envelope embaixo da porta do jornal, quase o jogou fora."]],
[["Inside, there were three photographs.","Dentro, havia três fotografias."],["In all of them, Mayor Crane was sitting in a dark restaurant with a man in a gray suit.","Em todas, o prefeito Crane estava sentado num restaurante escuro com um homem de terno cinza."],["In the last one, the man was giving him a thick brown package.","Na última, o homem lhe entregava um pacote marrom e grosso."],["On the back, somebody had written: “Ask him about the new bridge.”","No verso, alguém tinha escrito: “Pergunte a ele sobre a ponte nova.”"]],
[["Nora did not sleep that night.","Nora não dormiu naquela noite."],["Arthur Crane had been the mayor for twelve years.","Arthur Crane era o prefeito havia doze anos."],["Not only had he built the library, but he had also taught her to read there.","Não só ele tinha construído a biblioteca, como também a tinha ensinado a ler ali."],["Never had she heard anyone call him a thief.","Nunca ela tinha ouvido alguém chamá-lo de ladrão."]],
[["The next morning, she put the photographs on his desk and waited.","Na manhã seguinte, ela pôs as fotografias na mesa dele e esperou."],["He looked at them for a long time.","Ele olhou para elas por muito tempo."],["“Is it true?” she asked. “Did you take a bribe for the bridge?”","“É verdade?”, ela perguntou. “O senhor aceitou suborno pela ponte?”"],["The mayor took off his glasses. Suddenly he looked ten years older.","O prefeito tirou os óculos. De repente, parecia dez anos mais velho."],["“If you publish this,” he said quietly, “the election is over.”","“Se você publicar isto”, ele disse baixinho, “a eleição acabou.”"],["“That is not an answer, Mr. Crane.”","“Isso não é uma resposta, senhor Crane.”"]],
[["He walked to the window. In the square, two workers were putting up posters for his campaign.","Ele foi até a janela. Na praça, dois trabalhadores colocavam cartazes da campanha dele."],["“The man in the pictures is my brother,” he said at last.","“O homem das fotos é o meu irmão”, ele disse por fim."],["“He spent nine years in prison, and nobody in this town knows that he exists.","“Ele passou nove anos na prisão, e ninguém nesta cidade sabe que ele existe."],["Every month, he pays back a little of the money that he stole from our parents.","Todo mês, ele devolve um pouco do dinheiro que roubou dos nossos pais."],["That is what is in the package.”","É isso que está no pacote.”"]],
[["Nora did not know what to say. “So you are innocent.”","Nora não sabia o que dizer. “Então o senhor é inocente.”"],["“I never took a bribe,” he said. “But I told this town that I was an only child.","“Suborno eu nunca aceitei”, ele disse. “Mas eu disse a esta cidade que era filho único."],["Not once did I correct anybody.","Nem uma vez eu corrigi alguém."],["I was ashamed of him, and now I am ashamed of myself.”","Eu tinha vergonha dele, e agora tenho vergonha de mim.”"],["Only then did she notice that his hands were shaking.","Só então ela notou que as mãos dele tremiam."]],
[["Somebody wanted a scandal before Sunday, and Nora wanted to know who.","Alguém queria um escândalo antes de domingo, e Nora queria saber quem."],["She talked to the bank, to the court and to the waiter at the restaurant.","Ela falou com o banco, com o tribunal e com o garçom do restaurante."],["The mayor’s story was true.","A história do prefeito era verdadeira."],["Never had he taken a coin that was not his.","Nunca ele tinha pegado uma moeda que não fosse dele."],["The photographs, however, belonged to Paul Dean, the other candidate, the man with the biggest smile in Millbrook.","As fotografias, porém, eram de Paul Dean, o outro candidato, o homem com o maior sorriso de Millbrook."]],
[["On Friday, she wrote two articles and showed them both to the mayor.","Na sexta-feira, ela escreveu dois artigos e mostrou os dois ao prefeito."],["The first was about Dean and his camera.","O primeiro era sobre Dean e a câmera dele."],["The second was about two brothers and a long silence.","O segundo era sobre dois irmãos e um longo silêncio."],["“I will not publish this one without your permission,” she said.","“Este eu não publico sem a sua permissão”, ela disse."],["Crane read it twice. “Publish it,” he said.","Crane leu duas vezes. “Publique”, ele disse."],["“Had I told the truth twelve years ago, I would have slept much better.”","“Se eu tivesse contado a verdade doze anos atrás, eu teria dormido muito melhor.”"]],
[["On Sunday, the line outside the school was longer than ever.","No domingo, a fila do lado de fora da escola estava maior do que nunca."],["Dean finished last. Crane lost too, by eleven votes, to a young teacher that nobody had noticed.","Dean ficou em último. Crane também perdeu, por onze votos, para uma jovem professora em quem ninguém tinha reparado."]],
[["That evening, Nora found him in the square, taking down his own posters.","Naquela noite, Nora o encontrou na praça, tirando os próprios cartazes."],["A man in a gray suit was holding the ladder.","Um homem de terno cinza segurava a escada."],["“I am so sorry,” she said.","“Eu sinto muito”, ela disse."],["“Do not be,” said the old mayor, and he was smiling. “Come here. I want you to meet my brother.”","“Não sinta”, disse o velho prefeito, e ele estava sorrindo. “Venha cá. Quero que você conheça o meu irmão.”"]]],
ask:[
{q:"What did the photographs seem to show?",o:["A mayor taking a bribe.","A mayor robbing a bank.","A mayor meeting a reporter."],p:"w:bribe",why:"Um homem entrega um pacote ao prefeito, e no verso está escrito: *Ask him about the new bridge*."},
{q:"What was really in the package?",o:["Money that belonged to the family.","Money for the new bridge.","Pictures of the other candidate."],p:"w:reveal",why:"*He pays back a little of the money that he stole from our parents.*"},
{q:"Why is the old mayor smiling at the end?",o:["He no longer has anything to hide.","He won by eleven votes.","Nora decided not to publish the story."],p:"hadi",why:"Ele perdeu a eleição, mas apresenta o irmão em público: *I want you to meet my brother*."}],
write:{q:"Who was the man in the gray suit?",start:"He was",pt:"Ele era o irmão do prefeito.",nota:"",en:"{He|The man|The man in the gray suit} {was|is} {the mayor's brother|Mayor Crane's brother|Crane's brother|the brother of the mayor}."},
free:{pt:"Conte uma coisa que te surpreendeu de verdade. Dê força à história com a ordem trocada.",min:3,max:6,points:[["uma frase que começa com *never*, *rarely* ou *only then*"," (?:never|rarely|seldom|only then) (?:have|has|had|do|does|did|was|is) (?:i|you|he|she|it|we|they) ","Never have I been so surprised."],["*not only* com a ordem trocada"," not only (?:did|do|does|was|were|is|are|have|has|had) ","Not only did she call, but she also came."]],model:"Last year, my father ran a marathon. Never have I been so proud of him. Not only did he finish it, but he also stopped to help a stranger on the way. He arrived last, and everybody clapped."}};

/* ---------- regras desta unidade no corretor ---------- */
const WHO="(?:i|you|he|she|it|we|they|there|(?:the|a|an|my|your|his|her|our|their) \\w+)",AUX="(?:did|do|does|was|were|is|are|am|have|has|had|can|could|will|would)";
const TUTOR={
verbs:"bribe betray reveal shock protest vote resign judge",
find:{notonly:new RegExp("^ not only "+AUX+" "),neverfirst:new RegExp("^ (?:never|never again|rarely|seldom|hardly|scarcely|only then|only after the \\w+|at no (?:point|time)) "+AUX+" "),hadi:/^ had (?:the )?\w+ (?:not )?\w+ .* would (?:not )?have /},
rules:[
[/ (?:take|takes|took|taken|accept|accepted) bribe /,"art","*Bribe* é uma coisa que se conta: *a **bribe***, ou *bribes*."],
[new RegExp("^ not only "+WHO+" "),"notonly","Depois de *Not only* no começo, a frase fica com ordem de pergunta: *Not only **did he** lie*."],
[new RegExp("^ not only (?!"+AUX+" )\\w+ "),"notonly","Depois de *Not only* vem a ajuda, como na pergunta: *did he*, *is she*, *have they*.",/^ not only /],
[/^ (?!not only ).* not only /,"notonly","Para dar força, *Not only* abre a frase, e a ordem vira de pergunta.",/^ not only /],
[new RegExp("^ (?:never again|never) "+WHO+" "),"neverfirst","Com *Never* na frente, a ajuda vem antes da pessoa: *Never **have I** seen*."],
[new RegExp("^ (rarely|seldom) "+WHO+" "),"neverfirst","Com *Rarely* na frente, a ordem vira de pergunta: *Rarely **do I** agree*."],
[new RegExp("^ only then "+WHO+" "),"neverfirst","Depois de *Only then*, a ordem vira de pergunta: *Only then **did I** understand*."],
[new RegExp("^ only after "+AUX+" "),"neverfirst","A troca acontece na segunda parte: *Only after the election **did we** discover*."],
[new RegExp("^ only after the \\w+ "+WHO+" "),"neverfirst","Depois de *Only after…*, a segunda parte vira pergunta: ***did we** discover*."],
[new RegExp("^ at no (?:point|time|moment) (?!"+AUX+" )"),"neverfirst","Depois de *At no point*, a ordem vira de pergunta: *At no point **did he** smile*."],
[/^ (?:hardly|scarcely) (?!had )/,"neverfirst","Depois de *Hardly* vem *had*: *Hardly **had** the speech started when…*",/^ (?:hardly|scarcely) had /],
[/^ (?:hardly|scarcely) had .* (?:that|than|and|but) the /,"neverfirst","Com *Hardly*, a segunda parte começa com *when*.",/ when /],
[/^ (?!never )(?:\w+ ){1,3}never /,"neverfirst","A frase existe, mas aqui o treino é dar força: comece com *Never*, com a ajuda logo depois.",/^ never /],
[/^ (?!rarely |seldom )(?:\w+ ){1,3}(?:rarely|seldom|almost never) /,"neverfirst","A frase existe, mas aqui o treino é dar força: comece com *Rarely*, com a ajuda logo depois.",/^ rarely /],
[/^ .* only (?:then|after) /,"neverfirst","Aqui *only* abre a frase, e a segunda parte fica com ordem de pergunta.",/^ only /],
[/^ if had /,"hadi","Escolha um só: *If I had known* ou *Had I known*. Os dois juntos, não."],
[/^ if (?:\w+ ){1,3}(?:had|have|has) /,"hadi","Com *if* também existe. Aqui o treino é sem ele: comece com *Had*.",/^ had /],
[/^ had (?:i|you|he|she|it|we|they|the \w+) did not /,"hadi","O *not* vem depois da pessoa, sem *did*: *Had he **not** resigned*.",/^ had /],
[/^ had not /,"hadi","A pessoa vem antes do *not*: *Had **he not** resigned*.",/^ had \w+ not /],
[/^ (?:did|would|have|has|should) (?:i|you|he|she|it|we|they|the \w+) /,"hadi","Sem *if*, a frase começa com *had*: ***Had I** known*.",/^ had .* would /],
[/^ had .* would (?:not )?(?!have|not)\w+ /,"wouldhave","Já passou, então falta o *have*: *would have* + a terceira forma.",/^ had .* would (?:not )?have /],
[/ vot(?:e|ed|es|ing) (?:in|on|to) /,"w:vote","Votar em alguém é *vote **for***.",/ vot(?:e|ed|es|ing) for /],
[/ prefers? (?!to |not |the |a |an |my |his |her )\w+ (?:than|to) /,"w:resign","Preferir uma ação a outra: *would rather resign **than** lie*, ou *prefers resigning **to** lying*.",/ would rather /],
[/ i never (?!have)\w+ /,"perfever","“Nunca”, contando a vida toda até hoje, é *I **have** never*.",/ i have never /],
[/ evidences /,"w:evidence","*Evidence* não tem plural: *the evidence*."],
[/ (?:do|did|does|done) (?:a |an |the |that )?(?:\w+ )?speech(?:es)? /,"w:speech","Fazer discurso é *give a speech*."]
],
friend:`arrested|prisoned|*Prison* é o lugar. O verbo prender é *arrest*.
rally|comics|*Comics* são quadrinhos. O comício é *rally*.
trial|judgment|*Judgment* é a opinião ou a decisão. A sessão no tribunal é *trial*.
mayor|major|*Major* é major, ou principal. O prefeito é *mayor*.
mayor|bigger|*Bigger* é maior. O prefeito é *mayor*.
politician|politic|A pessoa é *politician*. O assunto é *politics*.
politicians|politics|*Politics* é a política. As pessoas são *politicians*.
politics|politicians|*Politicians* são as pessoas. O assunto é *politics*.
court|tribunal|O lugar do julgamento é *court*.
speech|discourse|*Discourse* é palavra de livro. O discurso falado é *speech*.
guilty|fault|*Fault* é a culpa. “Culpado” é *guilty*.
guilty|guilt|*Guilt* é a culpa que se sente. “Culpado” é *guilty*.
guilty|blame|*Blame* é culpar. “Culpado” é *guilty*.
citizens|cities|*Cities* são cidades. Os cidadãos são *citizens*.
witty|spiritual|*Spiritual* é da alma. “Espirituoso” é *witty*.`,
same:`jail => prison
such a lot of corruption => so much corruption
the general election => the election`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"35",title:"Dar força com a ordem trocada",sub:"Never have I seen…",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
