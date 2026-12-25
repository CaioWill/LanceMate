/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 46: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Quanto mais eu leio, menos certeza eu tenho.|quanto mais = the more; certeza, aqui = sure|The more I read, the less {sure|certain} I am.
A|Quanto mais a gente espera, pior fica.|quanto mais tempo = the longer; ficar = get|The {longer|more} we wait, the worse it {gets|becomes|will get}.
A|Quanto menor a escola, melhor a educação?|quanto menor = the smaller|The smaller the school, the better the education?
A|Quanto maior a pobreza, maior a desigualdade.|quanto maior = the greater|The {{greater|higher|bigger} the|more} poverty, the {{greater|higher|bigger} the|more} inequality.
A|Quanto mais você enfatiza isso, menos eles escutam.|quanto mais = the more|The more you {emphasize|stress} {it|that|this}, the less they listen.
A|É verdade que a educação é cara, mas a ignorância custa mais.|comece com While|{While it is true that education is expensive, ignorance costs more|It is true that education is expensive, but ignorance costs more}.
A|É verdade que o meu adversário tem dinheiro, mas ele não tem um plano.|comece com While|{While it is true that my opponent has money, he {does not have a|has no} plan|It is true that my opponent has money, but he {does not have a|has no} plan}.
A|É verdade que não existe solução fácil, mas nós temos de tentar.|comece com While; solução, remédio = remedy|{While it is true {that |}there is no easy {remedy|solution|fix}, we {have to|must|need to} try|It is true that there is no easy {remedy|solution|fix}, but we {have to|must|need to} try}.
A|É verdade que a sociedade mudou, mas as leis não mudaram.|comece com While|{While it is true that society has changed, the laws {have not|have not changed}|It is true that society has changed, but the laws {have not|have not changed}}.
A|É verdade que houve um consenso, mas foi por medo.|comece com While; por medo = out of fear|{While it is true {that |}there was {a |}consensus, it was {out of|because of|from} fear|It is true {that |}there was {a |}consensus, but it was {out of|because of|from} fear}.
A|Não há como negar que o argumento dele é convincente.|não há como negar = there is no denying|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }his argument is {compelling|convincing}.
A|Não há como negar que os recursos estão acabando.|não há como negar = there is no denying; acabar aos poucos = run out|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }{|the |our }resources are running out.
A|Não há como negar que a sua objeção é justa.|não há como negar = there is no denying|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }your objection is {fair|valid|reasonable}.
A|Não há como negar que o meio ambiente está em perigo.|não há como negar = there is no denying|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }the environment is in danger.
A|Não há como negar que isto é fundamental.|não há como negar = there is no denying|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }{this|it} is {fundamental|essential}.
A|Resumindo, a posição dela é clara.|resumindo = to sum up; posição firme = stance|{To sum up|In short|In summary|Summing up}, her {stance|position} is clear.
A|Resumindo, nós temos um dilema.|resumindo = to sum up|{To sum up|In short|In summary|Summing up}, we have a dilemma.
A|Considerando tudo, foi um bom ano.|considerando tudo = all things considered|{All things considered|Considering everything|Everything considered|All in all}, it was a good year.
A|Considerando tudo, a conclusão é justa.|considerando tudo = all things considered|{All things considered|Considering everything|Everything considered|All in all}, the conclusion is fair.
A|Considerando tudo, você faria isso de novo?|considerando tudo = all things considered|{All things considered|Considering everything|Everything considered|All in all}, would you do {it|this|that} again?
B|Qual é a sua posição?|posição firme sobre um assunto = stance|What is your {stance|position}?
B|Eu entendo o seu ponto de vista.||I {understand|see} your {viewpoint|point of view}.
B|Escreva um resumo.||Write a summary.
B|Qual é a sua conclusão?||What is your conclusion{| about this}?
B|O meu adversário não respondeu.||My opponent did not {answer|reply|respond}.
B|Ninguém conseguiu refutar isso.||{Nobody|No one} could refute {that|this|it}.
B|Você tem alguma objeção?||Do you have any {objections|objection}?
B|No geral, eu gostei.|no geral = overall|{Overall|In general|On the whole}, I liked it.
B|Além disso, é caro demais.|formal: além disso = furthermore|{Furthermore|Moreover|In addition|Besides|Also}, it is too expensive.
B|Mesmo assim, eles continuaram.|formal: mesmo assim = nevertheless|{Nevertheless|Nonetheless|Even so|Still}, they {continued|went on|carried on|kept going}.
B|No fim das contas, a escolha é sua.|no fim das contas = ultimately|{Ultimately|In the end|At the end of the day}, {the choice is yours|it is your choice|the choice is up to you|it is up to you}.
B|Isto é um dilema?||Is {this|it} a dilemma?
B|Nós chegamos a um consenso.|chegar a = reach|We {reached|have reached|came to} a consensus.
B|A água é um recurso precioso.|precioso = precious|Water is a precious resource.
B|Existe algum remédio para a solidão?|remédio, solução = remedy; solidão = loneliness|Is there {a|any} {remedy|cure} for loneliness?
B|Como você justifica isso?||How {do|can} you justify {that|this|it}?
B|Reconheça o seu erro.|reconhecer, admitir = acknowledge|{Acknowledge|Admit} your {mistake|error}.
B|Eu quero enfatizar um ponto.||I want to {emphasize|stress} {one|a} point.
B|A desigualdade não é natural.||Inequality is not natural.
B|Que tipo de sociedade nós queremos?||What {kind|type|sort} of society do we want?
C|O resumo ignora o ponto de vista dos professores.||The summary ignores {the teachers’ {viewpoint|point of view}|the {viewpoint|point of view} of the teachers}.
C|Nada justifica a pobreza em um país rico.||Nothing justifies poverty in a rich country.
C|Ela refutou a objeção em duas frases.|frase = sentence|She refuted the objection in two sentences.
C|No geral, o argumento dela foi mais convincente.|no geral = overall|{Overall|In general|On the whole}, her argument was more {compelling|convincing}.
C|O seu adversário reconheceu o erro?|reconhecer, admitir = acknowledge|Did your opponent {acknowledge|admit} the {mistake|error}?
C|Além disso, a pobreza prejudica a educação.|formal: além disso = furthermore|{Furthermore|Moreover|In addition|Besides}, poverty {harms|hurts|damages} education.
C|Os fatos são claros; mesmo assim, eles mudaram a conclusão.|formal: mesmo assim = nevertheless; fato = fact|The facts are clear; {nevertheless|nonetheless|even so|still}, they changed the conclusion.
C|No fim das contas, o meio ambiente não é um luxo.|no fim das contas = ultimately; luxo = luxury|{Ultimately|In the end|At the end of the day}, the environment is not a luxury.
C|É uma diferença fundamental de ponto de vista.|de, aqui = in|It is a fundamental difference {in|of} {viewpoint|viewpoints|point of view|perspective}.
C|O consenso não justifica uma mentira.||{Consensus|A consensus|The consensus} does not justify a lie.
C|O resumo não enfatiza a desigualdade.||The summary does not {emphasize|stress} inequality.
C|Por que ninguém refuta um argumento tão convincente?|tão… argumento = such a|Why does {nobody|no one} refute such a {compelling|convincing} argument?
C|Além disso, os recursos são limitados.|formal: além disso = furthermore; limitado = limited|{Furthermore|Moreover|In addition|Besides}, {|the |our }resources are limited.
C|Todo dilema tem uma solução?|solução, remédio = remedy|Does every dilemma have a {remedy|solution}?
C|A educação é um direito fundamental.||Education is a {fundamental|basic} right.
C|No geral, a posição do governo não mudou.|no geral = overall; posição firme = stance|{Overall|In general|On the whole}, the {government’s {stance|position}|{stance|position} of the government} {has not changed|did not change}.
C|Eles reconheceram o problema; mesmo assim, nada mudou.|reconhecer, admitir = acknowledge; formal: mesmo assim = nevertheless|They {acknowledged|admitted} the problem; {nevertheless|nonetheless|even so|still}, nothing {changed|has changed}.
C|No fim das contas, é a sociedade que paga.|no fim das contas = ultimately|{Ultimately|In the end|At the end of the day}, it is society that pays.
C|O meio ambiente não pode esperar.||The environment can not wait.
C|Vale a pena defender esta ideia?|valer a pena = be worth|Is {this idea worth defending|it worth defending this idea}?
D|Se nós tivéssemos reconhecido o problema antes, hoje haveria mais recursos.|reconhecer, admitir = acknowledge|If we had {acknowledged|admitted} the problem {earlier|sooner|before}, {there would be more resources {today|now}|today there would be more resources}.
D|Ela não só refutou o argumento, como também fez o adversário rir.|comece com Not only|Not only did she refute the argument, but she also made {her|the} opponent laugh.
D|A conclusão deveria ter sido escrita por outra pessoa.||The conclusion should have been written by {someone else|somebody else|another person}.
D|Eu preferia que você não enfatizasse isso.|preferia que = would rather|I would rather you did not {emphasize|stress} {that|this|it}.
D|A professora cujo resumo eu li parece ter esquecido a pobreza.||The teacher whose summary I read {seems|appears} to have forgotten {|about }poverty.
D|Tendo ouvido os dois pontos de vista, eu mudei de ideia.|comece com Having|Having {heard|listened to} {both {viewpoints|points of view}|the two {viewpoints|points of view}}, I changed my mind.
D|Até lá, metade da floresta vai ter desaparecido.|até lá = by then|{By then, half {|of }the forest will have disappeared|Half {|of }the forest will have disappeared by then}.
D|É provável que a desigualdade aumente.|comece com Inequality|Inequality is likely to {increase|grow|rise|go up}.
D|O que a sociedade precisa é de coragem para mudar.||What society needs is {|the }courage to change.
D|Nunca houve um argumento mais convincente.|comece com Never|Never has there been a more {compelling|convincing} argument.
D|Eles chegaram a um consenso, apesar de não se darem bem.|apesar de = despite; dar-se bem = get along|They {reached|came to} a consensus {despite|in spite of} not getting along{| well}.
D|Não há como justificar uma decisão que ninguém entende.|não há como negar = there is no denying|There is no {justifying|way to justify} a decision {|that |which }{nobody|no one} understands.
D|Dizem que a educação é o melhor remédio.|comece com Education; remédio, solução = remedy|Education is said to be the best {remedy|cure}.
D|Eu estou acostumado a ouvir objeções.||I am used to {hearing|listening to} objections.
D|Ele mudou de posição, o que surpreendeu todo mundo.|posição firme = stance|He {changed|shifted} his {stance|position}, which surprised {everybody|everyone}.
D|Eu queria ter enfrentado esse dilema antes.|queria, aqui = I wish; enfrentar = face|I wish {|that }I had faced {that|this} dilemma {earlier|sooner|before}.
D|No fim das contas, foi ela que protegeu o meio ambiente.|no fim das contas = ultimately|{Ultimately|In the end|At the end of the day}, it was {she|her} who protected the environment.
D|No geral, eu não me arrependo de ter defendido os dois.|no geral = overall|{Overall|In general|On the whole}, I do not regret {defending|having defended} {them both|both of them|both|the two of them}.
D|A proposta foi rejeitada; mesmo assim, valeu a pena tentar.|formal: mesmo assim = nevertheless; valer a pena = be worth|The proposal was rejected; {nevertheless|nonetheless|even so|still}, it was worth {trying|a try|it to try}.
D|Além disso, eu gostaria de agradecer a todos que me apoiaram.|formal: além disso = furthermore|{Furthermore|Moreover|In addition|Besides}, I would like to thank {everyone|everybody|all those} who supported me.
E|Nós discordamos em um ponto fundamental.||We disagree on {a|one} fundamental point.
E|Aonde você quer chegar?|qual é o ponto que você quer provar?|{What is your point|What are you {getting at|trying to say}}?
E|Eu não poderia concordar mais.||I could not agree more.
E|Eu não estou convencida.||I am not {|so }convinced.
E|A questão não é essa.|questão, aqui = point|That is not the point.
E|Deixe-me terminar.||Let me finish{| speaking| talking}.
E|Eu nunca tinha pensado nisso assim.|assim = that way|I had never thought {of|about} {it {that way|like that|in that way|this way|like this}|that}.
E|Você acha mesmo?|diga mesmo que assim|Do you really think so?
E|Por um lado, é barato; por outro, é feio.|por um lado = on the one hand|On {the |}one hand, it is cheap; on the other{| hand}, it is ugly.
E|Em que sentido?|sentido, aqui = way|In what {way|sense}?
E|Nisso você tem razão.|você tem um bom ponto = have a point|{You have {|got }a point{| there}|You have a good point|That is a good point|You are right about that}.
E|Vamos votar.|votar uma proposta = take a vote|Let us {take a vote|vote|vote on it}.
E|O que te fez mudar de ideia?||{What {made you|caused you to} change|Why did you change} your mind?
E|Eu retiro o que disse.|retirar o que disse = take back|I take {it back|that back|back what I said}.
E|Não me leve a mal.|levar a mal, entender errado = get wrong|Do not {get me wrong|take {it|this} the wrong way}.
E|Uma última pergunta.||One {last|final|more} question.
E|Obrigado por ouvir.||{Thank you|Thanks} for listening.
E|Foi uma longa jornada.|até agora|It {has been|was} a long journey.
E|E agora?|e agora, o que vem depois?|{What now|Now what|What is next|And now|What next}?
E|Você conseguiu!||You {did|made} it!
`;

/* ---------- palavras ---------- */
const W=[
["stance","posição firme sobre um assunto","a clear stance",/\bstances?\b/,"*A stance **on** something*: sobre algo.","posição|postura".split("|")],
["viewpoint","ponto de vista","a different viewpoint",/\bviewpoints?\b/,"Igual a *point of view*."],
["summary","resumo","write a summary",/\bsummar(y|ies)\b/,"*Resume* é o currículo."],
["conclusion","conclusão","reach a conclusion",/\bconclusions?\b/],
["opponent","adversário","a strong opponent",/\bopponents?\b/,"A força fica no meio: “apôunənt”.","oponente".split("|")],
["refute","refutar, provar que está errado","refute an argument",/\brefut(e|es|ed|ing)\b/,"*Refuse* é recusar.","rebater".split("|")],
["objection","objeção","raise an objection",/\bobjections?\b/],
["compelling","convincente, que prende","a compelling argument",/\bcompelling\b/,"","envolvente|forte".split("|")],
["overall","no geral, geral","Overall, it was good.",/\boverall\b/,"","em geral".split("|")],
["furthermore","além disso (formal)","Furthermore, it’s cheap.",/\bfurthermore\b/,"No dia a dia, *also* ou *besides*."],
["nevertheless","mesmo assim (formal)","Nevertheless, we tried.",/\bnevertheless\b/,"No dia a dia, *even so* ou *still*.","apesar disso|no entanto".split("|")],
["ultimately","no fim das contas","Ultimately, it’s your choice.",/\bultimately\b/,"“Ultimamente” é *lately*.","por fim|em última análise".split("|")],
["fundamental","fundamental","a fundamental right",/\bfundamental\b/],
["dilemma","dilema","face a dilemma",/\bdilemmas?\b/,"Dois *m*."],
["inequality","desigualdade","reduce inequality",/\binequalit(y|ies)\b/],
["environment","meio ambiente, ambiente","protect the environment",/\benvironments?\b/,"O meio ambiente leva *the*.","ambiente".split("|")],
["consensus","consenso","reach a consensus",/\bconsensus\b/,"Chegar a um consenso é ***reach** a consensus*, sem *to*."],
["poverty","pobreza","live in poverty",/\bpoverty\b/],
["education","educação, estudo","a good education",/\beducation\b/,"Boa educação à mesa é *good manners*.","ensino|estudo".split("|")],
["society","sociedade","a fair society",/\bsociet(y|ies)\b/,"Em geral, sem *the*: *society has changed*."],
["resource","recurso","natural resources",/\bresources?\b/],
["remedy","remédio, solução","a remedy for boredom",/\bremed(y|ies)\b/,"O remédio que se toma é *medicine*.","solução".split("|")],
["justify","justificar","justify a decision",/\bjustif(y|ies|ied|ying)\b/],
["acknowledge","reconhecer, admitir","acknowledge a mistake",/\backnowledg(e|es|ed|ing)\b/,"Reconhecer um rosto é *recognize*.","admitir".split("|")],
["emphasize","enfatizar","emphasize a point",/\bemphasiz(e|es|ed|ing)\b/,"Vai direto, sem *on*.","destacar|ressaltar".split("|")]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Num debate, alguém começa com *While it is true that…* O que vem depois?",["Um ponto contra o que acabou de admitir.","Um exemplo que confirma o que disse."],0,"Quem admite primeiro convence melhor depois. Errar neste passo não conta."]}],
[{t:"Quatro peças para defender uma ideia:"},{r:[["admitir e virar","***While it is true that** it is expensive, it works.*"],["dar por certo","***There is no denying that** it works.*"],["ligar duas mudanças","***The more** we wait, **the worse** it gets.*"],["fechar","***To sum up**, we should try.*"]]},
 {q:["d1","*There is no denying that he is fast.* O que a pessoa acha dele?",["Que ele é rápido, sem dúvida.","Que ele negou ser rápido."],0,"*There is no denying* é “não há como negar”."]}],
[{h:"Quanto mais…, mais…"},{r:[["com verbo","***The more** I read, **the less** I know.*"],["com qualidade","***The older** the wine, **the better**.*"]]},
 {h:"Não há como"},{r:[["negar","*There is **no denying** that…*"],["justificar","*There is **no justifying** this.*"]]},
 {h:"Fechar"},{r:[["resumindo","***To sum up**, …*"],["considerando tudo","***All things considered**, …*"]]}],
[{r:[["***The more** I read, **the less** I know.*","Não *More I read, less I know*.","São dois *the*, um em cada metade."],["***While** it is true, it is not enough.*","Não *While it is true, but it is not enough*.","*While* já faz o papel do “mas”."],["*There is no **denying** it.*","Não *There is no how to deny it*.","“Não há como” + verbo vira *no* + *-ing*."],["***To sum up**, I agree.*","Não *Resuming, I agree*.","*Resume* é continuar depois de uma pausa."]]}],
[],
[{r:[["quanto mais, menos","*the more…, the less…*"],["é verdade que…, mas","*while it is true that…, …*"],["não há como negar que","*there is no denying that*"],["resumindo, considerando tudo","*to sum up, all things considered*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"themore",q:"“Quanto mais ele fala, menos eu entendo.” Complete:",f:"The more he talks, ___ I understand.",o:["less","the less","the least"],a:1,why:"Os dois lados levam *the*: *the more…, **the less**…*"},
{p:"themore",q:"“Quanto antes, melhor.” Qual está certa?",f:"",o:["The sooner, the better.","Sooner, better.","The soon, the better."],a:0,why:"*The* + a forma com *-er*, dos dois lados."},
{p:"whiletrue",q:"“É verdade que é longe, mas vale a pena.” Complete:",f:"While it is true that it is far, ___ worth it.",o:["but it is","but is","it is"],a:2,why:"*While* já traz o contraste. Sem *but*."},
{p:"nodenying",q:"“Não há como negar que ela é boa.” Complete:",f:"There is no ___ that she is good.",o:["how deny","denying","deny"],a:1,why:"*There is no* + verbo com *-ing*."},
{p:"tosum",q:"“Resumindo, foi um sucesso.” Complete:",f:"___, it was a success.",o:["Resuming","In resume","To sum up"],a:2,why:"*To sum up*. *Resume* é continuar o que parou."},
{p:"w:ultimately",q:"“No fim das contas, a decisão é dela.” Complete:",f:"___, the decision is hers.",o:["Ultimately","Lately","At last"],a:0,why:"*Ultimately* é “no fim das contas”. *Lately* é “ultimamente”."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
themore|Quanto mais cedo, melhor.|quanto mais cedo = the sooner|The {sooner|earlier}, the better.
themore|Quanto mais ela explica, menos eu entendo.|quanto mais = the more|The more she explains, the less I understand.
themore|Quanto mais velho ele fica, mais ele parece o pai.|ficar = get; parecer = look like|The older he gets, the more he looks like his {father|dad}.
themore|Quanto menos você dorme, mais você come.|quanto menos = the less|The less you sleep, the more you eat.
whiletrue|É verdade que ele é jovem, mas ele sabe muito.|comece com While|{While it is true that he is young, he knows a lot|It is true that he is young, but he knows a lot}.
whiletrue|É verdade que chove muito aqui, mas eu amo esta cidade.|comece com While|{While it is true that it rains a lot here, I love this {city|town}|It is true that it rains a lot here, but I love this {city|town}}.
whiletrue|É verdade que nós perdemos, mas aprendemos alguma coisa.|comece com While|{While it is true that we lost, we learned something|It is true that we lost, but we learned something}.
whiletrue|É verdade que o plano é bom, mas ele não é novo.|comece com While|{While it is true that the plan is good, it is not new|It is true that the plan is good, but it is not new}.
nodenying|Não há como negar que ela trabalha muito.|não há como negar = there is no denying|{There is no {denying|way to deny}|{You|We} can not deny|It can not be denied} {|that }she works {hard|a lot}.
nodenying|Não há como negar os fatos.|não há como negar = there is no denying|There is no {denying|way to deny} the facts.
nodenying|Não há como saber quem começou.|não há como + verbo = there is no + -ing|There is no {knowing|way to know|way of knowing|telling} who started{| it}.
nodenying|Não há como voltar atrás agora.|voltar atrás = go back|There is no {going|turning} back now.
tosum|Resumindo, eu concordo com você.|resumindo = to sum up|{To sum up|In short|In summary|Summing up}, I agree with you.
tosum|Considerando tudo, nós tivemos sorte.|considerando tudo = all things considered|{All things considered|Considering everything|Everything considered|All in all}, we were lucky.
tosum|Resumindo, a cidade precisa de mais árvores.|resumindo = to sum up|{To sum up|In short|In summary|Summing up}, the city needs more trees.
tosum|Considerando tudo, não foi tão caro.|considerando tudo = all things considered|{All things considered|Considering everything|Everything considered|All in all}, it was not {so|that} expensive.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|themore|Quanto mais, melhor.|The more, the merrier.|The more you marry her.|The more than Mary.|É uma frase pronta de festa: *the more, the merrier*, “quanto mais gente, mais alegre”.
L|Quanto antes você começar, melhor.|quanto antes = the sooner|The {sooner|earlier} you start, the better.#Os dois *the* ficam fraquinhos: “ðə súnər… ðə bérər”.
T|themore|Na minha escola, nós acabamos com a lição de casa por um ano. Os pais ficaram furiosos, e eu também tinha as minhas dúvidas. Quanto mais eu olhava os números, porém, mais surpreso eu ficava. As notas não caíram. As crianças dormiam mais e liam mais, porque ninguém mandava. Só uma coisa piorou. Os pais disseram que não sabiam mais sobre o que brigar com os filhos no jantar.|At my school, we stopped giving homework for a year. The parents were furious, and I had my doubts too. The more I looked at the numbers, however, the more surprised I was. The grades did not go down. The children slept more, and they read more, because nobody told them to. Only one thing got worse. The parents said that they no longer knew what to fight with their kids about at dinner.|What did the experiment show?|Children did well without homework.|Children stopped reading.|Parents had been right from the start.|As notas não caíram, e as crianças dormiram e leram mais.
L|Não há como negar que funcionou.|não há como negar = there is no denying|There is no {denying|way to deny} {|that }it worked.#*No denying* corre junto: “nou dináin”.
T|whiletrue|A árvore na frente do meu prédio tem cento e dez anos. Um vizinho quer cortá-la. É verdade que as raízes estão quebrando a calçada, e é verdade que as folhas entopem os ralos. Mas eu medi a temperatura na rua em janeiro. Embaixo da árvore, vinte e nove graus. Do outro lado, trinta e sete. Eu levei o termômetro para a reunião e não disse mais nada. O vizinho agora varre as folhas.|The tree in front of my building is a hundred and ten years old. One of my neighbors wants to cut it down. While it is true that the roots are breaking the sidewalk, and that the leaves fall everywhere, I measured the temperature on our street in January. Under the tree, it was twenty-nine degrees. On the other side, thirty-seven. I took the thermometer to the meeting, and I did not say anything else. That neighbor sweeps up the leaves now.|How did the speaker win the argument?|With a simple measurement.|With a long speech.|With a letter to the city.|Mostrou o termômetro: oito graus a menos embaixo da árvore.
H|w:refute|Ela refutou a ideia.|She refuted the idea.|She refused the idea.|She repeated the idea.|*Refute* é provar que está errado; *refuse* é recusar. O *t* faz a diferença.
T|w:consensus|Na minha família, nada é decidido sem consenso. Parece bonito, mas não é. No verão passado, nós levamos três semanas para escolher uma praia. A minha tia queria silêncio, os gêmeos queriam ondas, e o meu avô queria um bom hospital por perto. No fim, nós fomos para um lugar que ninguém queria. Foi a melhor viagem da nossa vida, porque pela primeira vez todo mundo reclamou da mesma coisa.|In my family, nothing is decided without a consensus. It sounds nice, but it is not. Last summer, we took three weeks to choose a beach. My aunt wanted silence, the twins wanted waves, and my grandfather wanted a good hospital nearby. In the end, we went to a place that nobody wanted. It was the best trip of our lives, because for the first time, we were all complaining about the same thing.|Why was the trip a success?|Everybody was unhappy together.|The aunt chose the beach.|They found the perfect place.|Ninguém queria aquele lugar, e reclamar da mesma coisa uniu a família.
L|Resumindo, ninguém tem culpa.|resumindo = to sum up; ter culpa = be to blame|{To sum up|In short|In summary}, {nobody|no one} is to blame.#*Sum up* se junta: “sâmâp”.
T|tosum|Eu fui juíza por trinta e quatro anos, e me pediram que eu resumisse o que aprendi. Todo mundo mente um pouco, até as testemunhas honestas. Quem grita quase sempre está com medo. E a pergunta mais útil não é “quem fez isso?”, mas “o que aconteceu antes?”. Considerando tudo, eu mudaria umas doze decisões. Eu sei quais são. Eu ainda sei os nomes. Obrigada, e agora alguém, por favor, corte o bolo.|I was a judge for thirty-four years, and they asked me to sum up what I have learned. Everybody lies a little, even honest witnesses. People who shout are almost always afraid. And the most useful question is not “Who did it?” but “What happened before that?” All things considered, I would change about twelve decisions. I know which ones they are. I still know the names. Thank you, and now, please, would somebody cut the cake?|How does the speaker feel about the past?|Some cases still trouble her.|She has forgotten most of it.|She believes that she was never wrong.|*I would change about twelve decisions. I still know the names.*
L|Por um lado, eu concordo.|por um lado = on the one hand|On {the |}one hand, I agree.#*On the one hand* se junta: “onðəuân rrénd”.
`;

/* ---------- ler ---------- */
const STORY={title:"The Case Against Myself",art:"s46",news:[["debate","debate"],["cruel","cruel"],["roof","telhado"],["notice","aviso"],["holes","buracos"],["fortune","fortuna"],["single","único"],["filmed","filmou"]],
G:`ines=nome da menina|abreu=sobrenome do professor|rui=nome do adversário|mr=senhor|case=argumento, causa|town=cidade pequena|library=biblioteca|hat=chapéu|final=final|simple=simples|piece=pedaço|joke=piada|nineteen=dezenove|facts=fact:fato|became=become:tornar-se|anymore=mais (em frase com não)|row=fileira|cure=curar|shaking=shake:tremer|votes=vote:voto|vote=votação|none=nenhum|brilliant=brilhante|sounded=sound:soar|sounds=sound:soar|sound=soar|speech=discurso|eleven=onze|mayor=prefeito|quoted=quote:citar|denying=deny:negar|appeared=appear:aparecer|council=conselho da cidade, os vereadores|mean=querer dizer|frightens=frighten:assustar|list=lista|front=frente|argument=argumento|difficult=difícil|homework=lição de casa|counted=count:contar|considered=consider:considerar|shook=shake:balançar|pencils=pencil:lápis|card=cartão`,
text:[
[["In the final of the school debate, nobody chooses a side.","Na final do debate da escola, ninguém escolhe um lado."],["You put your hand in a hat, and the hat decides.","Você põe a mão num chapéu, e o chapéu decide."],["The question that year was simple: should the town close its library?","A pergunta daquele ano era simples: a cidade deveria fechar a biblioteca?"],["Ines opened her piece of paper and read one word. “Yes.”","Ines abriu o papelzinho e leu uma palavra. “Sim.”"]],
[["It was a cruel joke. Her mother had worked in that library for nineteen years, and Ines had learned to read under the big table by the window.","Era uma piada cruel. A mãe dela trabalhava naquela biblioteca havia dezenove anos, e Ines tinha aprendido a ler embaixo da mesa grande, perto da janela."],["“You do not have to believe it,” said Mr. Abreu, her teacher. “You only have to make them believe it.”","“Você não precisa acreditar nisso”, disse o senhor Abreu, o professor dela. “Só precisa fazer com que eles acreditem.”"]],
[["So she did. She spent two weeks looking for facts, and the more she read, the stronger her case became.","E ela fez. Passou duas semanas procurando fatos, e quanto mais lia, mais forte ficava o seu argumento."],["Few people borrowed books anymore. The roof was leaking. The money could pay for a second doctor.","Pouca gente ainda pegava livros emprestados. O telhado estava vazando. O dinheiro poderia pagar um segundo médico."],["On the day, she spoke for seven minutes without looking at the third row, where her mother was sitting.","No dia, ela falou por sete minutos sem olhar para a terceira fileira, onde a mãe estava sentada."],["“While it is true that we love this place,” she finished, “love does not repair a roof, and it does not cure the sick.”","“É verdade que nós amamos este lugar”, ela terminou, “mas o amor não conserta um telhado e não cura os doentes.”"],["Her opponent, a boy called Rui, tried to refute her, but his voice was shaking. She won by five votes to none.","O adversário, um menino chamado Rui, tentou refutar, mas a voz dele tremia. Ela venceu por cinco votos a zero."],["Her mother hugged her at the door. “You were brilliant,” she said, and it sounded like a goodbye.","A mãe a abraçou na porta. “Você foi brilhante”, ela disse, e soou como uma despedida."]],
[["Somebody had filmed the speech. By Monday, eleven thousand people had seen it.","Alguém tinha filmado o discurso. Até segunda, onze mil pessoas já tinham visto."],["On Wednesday, the mayor quoted it on the radio. “There is no denying that the girl is right,” he said.","Na quarta, o prefeito citou o discurso no rádio. “Não há como negar que a menina tem razão”, ele disse."],["On Friday, a notice appeared on the library door. The council was going to vote at the end of the month.","Na sexta, apareceu um aviso na porta da biblioteca. O conselho ia votar no fim do mês."]],
[["“It was only a game,” Ines told her mother that night. “I did not mean a word of it.”","“Era só um jogo”, Ines disse à mãe naquela noite. “Eu não acreditava em uma palavra daquilo.”"],["Her mother was washing the same plate for the third time. “I know,” she said. “That is what frightens me.","A mãe estava lavando o mesmo prato pela terceira vez. “Eu sei”, ela disse. “É isso que me assusta."],["You were better at lying than most people are at telling the truth.”","Você foi melhor mentindo do que a maioria das pessoas é dizendo a verdade.”"]],
[["On the day of the vote, the room was full. The mayor smiled when he saw her name on the list.","No dia da votação, a sala estava cheia. O prefeito sorriu quando viu o nome dela na lista."],["Ines walked to the front with no paper in her hands. “You have all heard my argument,” she said. “I am here to refute it.","Ines foi até a frente sem nenhum papel nas mãos. “Vocês todos já ouviram o meu argumento”, ela disse. “Eu estou aqui para refutá-lo."],["It should not be difficult. I know where the holes are, because I was the one who hid them.”","Não deve ser difícil. Eu sei onde estão os buracos, porque fui eu que escondi.”"]],
[["A few people laughed, but she did not.","Algumas pessoas riram, mas ela não."],["“I told you that few people borrow books, and that is true.","“Eu disse que pouca gente pega livros emprestados, e é verdade."],["I did not tell you that forty children do their homework there every day, because their homes are cold or loud. I counted them, and I left the number out.","Eu não disse que quarenta crianças fazem a lição lá todo dia, porque as casas delas são frias ou barulhentas. Eu contei, e deixei o número de fora."],["I told you that the roof would cost a fortune. I had two prices, and I gave you the higher one.","Eu disse que o telhado custaria uma fortuna. Eu tinha dois preços, e dei o mais alto."],["I told you that the money would pay for a doctor. Nobody has ever promised you a doctor. Ask him.”","Eu disse que o dinheiro pagaria um médico. Ninguém nunca prometeu um médico a vocês. Perguntem para ele.”"],["Everybody looked at the mayor, who was looking at his shoes.","Todos olharam para o prefeito, que estava olhando para os sapatos."]],
[["“All things considered, it was a good speech,” said Ines. “It won a cup.","“Considerando tudo, foi um bom discurso”, disse Ines. “Ganhou uma taça."],["But the better a speech sounds, the more questions you should ask, and nobody asked me any. Not one of you.” She stopped for a second. “So please, ask me now.”","Mas quanto melhor um discurso soa, mais perguntas a gente deveria fazer, e ninguém me fez nenhuma. Nenhum de vocês.” Ela parou por um segundo. “Então, por favor, perguntem agora.”"]],
[["They asked for two hours. Some of the questions were hard, and twice she had to say, “I do not know.” Rui asked the best one.","Eles perguntaram por duas horas. Algumas perguntas eram difíceis, e duas vezes ela teve de dizer: “Eu não sei.” Rui fez a melhor."],["In the end, the library was saved by a single vote, and only for a year, until somebody found the money for the roof.","No fim, a biblioteca foi salva por um único voto, e só por um ano, até que alguém achasse o dinheiro para o telhado."]],
[["The next day, Ines tried to give the cup back, but Mr. Abreu shook his head.","No dia seguinte, Ines tentou devolver a taça, mas o senhor Abreu fez que não com a cabeça."],["“Keep it,” he said. “You won the same debate twice, once on each side. I have never seen that before.”","“Fique com ela”, ele disse. “Você venceu o mesmo debate duas vezes, uma de cada lado. Eu nunca vi isso antes.”"],["Today the cup is on the big table by the window. It is full of pencils, and somebody has put a small card in front of it.","Hoje a taça está na mesa grande, perto da janela. Está cheia de lápis, e alguém pôs um cartãozinho na frente dela."],["“Take one,” it says. “Ask something.”","“Pegue um”, está escrito. “Pergunte alguma coisa.”"]]],
ask:[
{q:"Why was the speech so difficult for Ines?",o:["She had to argue for something that would hurt her mother.","She had never spoken in public before.","She did not have time to look for facts."],p:"whiletrue",why:"*Her mother had worked in that library for nineteen years*, e Ines teve de defender o fechamento."},
{q:"What does Ines admit at the town meeting?",o:["She had hidden some of the facts.","She had copied her speech from Rui.","She had asked the mayor for help."],p:"nodenying",why:"*I counted them, and I left the number out. I had two prices, and I gave you the higher one.*"},
{q:"What does Ines want people to learn?",o:["To question even a speech that sounds good","To stop having debates at school","To trust young people more"],p:"themore",why:"*The better a speech sounds, the more questions you should ask.*"}],
write:{q:"What happened to the library in the end?",start:"The library",pt:"A biblioteca foi salva por um voto.",nota:"",en:"{The library|It} was saved{| by {one|a single|only one|just one} vote| for {a|one} year| for {a|one} more year}."},
free:{pt:"Defenda uma ideia sua sobre a cidade, a escola ou o trabalho. Admita um ponto contra, responda a ele e termine com um resumo.",min:3,max:6,points:[["um ponto contra, com *while it is true that*"," (?:while it is true|it is true that|there is no denying) ","There is no denying that buses are slow."],["um par como *The more…, the less…*"," the (?:more|less|better|worse|sooner|longer|older|bigger|higher|earlier|fewer|smaller|greater|easier|harder|faster|cheaper) [^.]+ the (?:more|less|better|worse|longer|bigger|higher|fewer|smaller|greater|easier|harder|faster|cheaper|happier|safer|stronger) ","The more we wait, the worse it gets."],["uma ligação, como *nevertheless*"," (?:furthermore|nevertheless|ultimately|overall|however|therefore) ","Ultimately, the choice is ours."],["o fecho, com *to sum up*"," (?:to sum up|all things considered|in short|in summary|in conclusion) ","To sum up, we should try."]],model:"My city should close its center to cars on Sundays. While it is true that some stores would lose customers, the more people walk, the more they stop and buy. Furthermore, children would have a safe place to play. To sum up, we should at least try it for one summer."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"refute justify/justified/justified/justifying acknowledge emphasize disagree/disagreed/disagreed defend face protect reject regret/regretted/regretted/regretting ignore",
find:{themore:/ the (?:more|less|longer|greater|smaller|sooner|older|earlier|higher|bigger) .*the (?:more|less|worse|better|greater|higher|bigger) /,whiletrue:/ it is true that /,nodenying:/ there is no (?:\w+ing|way) /,tosum:/ (?:to sum up|in short|in summary|all things considered|considering everything) /},
rules:[
[/^ (?!the )(?:how much |how |quite |as |so )?(?:the )?(?:more|less|longer|greater|smaller|sooner|earlier|older|bigger|higher) /,"themore","“Quanto mais” leva *the*: ***The more** I read*.",/^ the (?:more|less|longer|greater|smaller|sooner|earlier|older|bigger|higher) /],
[/^ the (?:more|less|longer|greater|smaller|sooner|earlier|older|bigger|higher) (?:(?!the (?:more|less|worse|better|greater|higher|bigger) )\w+ )*$/,"themore","A segunda metade também leva *the*: *the more…, **the less**…*",/^ the (?:more|less|longer|greater|smaller|sooner|earlier|older|bigger|higher) .*the (?:more|less|worse|better|greater|higher|bigger) /],
[/ the (?:worst|best|least|most|greatest|biggest) (?=it |the |they |i |$)/,"themore","Nesse par, use a forma de comparar: *the **better***, *the **worse***.",/^ the (?:more|less|longer|smaller|sooner|earlier) /],
[/ the more (?:time|big|great|small|old|soon|early|long|good|bad) /,"themore","A palavra curta ganha *-er*: *the **longer***, *the **older***."],
[/^ (?:while|although|though) (?:(?!but )\w+ )+but /,"whiletrue","*While* já traz o “mas”. Tire o *but*.",/ while it is true | it is true that /],
[/^ (?:while|although)? ?(?:it )?is (?:the )?truth /,"whiletrue","“É verdade” é *it is **true***. *Truth* é a verdade, como coisa."],
[/^ (?:while |although )?is true /,"whiletrue","Falta o *it*: *While **it** is true*."],
[/^ (?:while|although) it is true (?!that )/,"whiletrue","Ligue as partes com *that*: *it is true **that**…*",/ true that /],
[/ (?:no|not|not have|no have) how (?:to )?\w+ /,"nodenying","“Não há como negar” é *there is **no denying***."],
[/ there is (?:not|no) (?:deny|to deny|a deny|know|to know|go|to go|justify|to justify|denial) /,"nodenying","Depois de *there is no*, o verbo leva *-ing*: *there is no **denying***."],
[/ (?:it|that|he|she) (?:is|has) (?:no|not) (?:denying|justifying) /,"nodenying","“Não há” é *there is*: ***there is** no denying*."],
[/ there is not (?:denying|justifying|knowing|going) /,"nodenying","É *there is **no** denying*, sem *not*."],
[/ (?:it is|that is|it has|you can|we can|has|have|do not have|does not have) (?:impossible to |no |not |no way )?(?:deny|denying|how to deny)(?= |$)/,"nodenying","A frase pronta é ***there is no** denying*.",/ there is no /],
[/ no denying (?:of|about|in) /,"nodenying","*No denying* vai direto, ou com *that*."],
[/^ (?:resuming|in resume|resume|to resume|summarizing up|to summary|in resumed|resumed) /,"tosum","*Resume* é continuar depois de uma pausa. “Resumindo” é ***to sum up***.",/^ (?:to sum up|in short) /],
[/^ to sum (?!up )/,"tosum","Faltou o *up*: *to sum **up***."],
[/^ (?:all considered|all the things considered|all thing considered|considering all|considered everything|considered all|everything considering|all things considering) /,"tosum","A frase pronta é ***all things considered***.",/^ all things considered /],
[/ (?:lately|last|at last|finally|in the end of the day|at the end of the (?:accounts?|bills?)) /,"w:ultimately","“No fim das contas” é *ultimately*. *Lately* é “ultimamente”.",/ ultimately /],
[/ (?:beyond|besides of|above|further|beside|more than) (?:this|that|of this|of that|more) /,"w:furthermore","“Além disso”, no texto formal, é uma palavra só: *furthermore*.",/ furthermore /],
[/ (?:same so|even that|even like this|same like this|never the less|even this way|same this way) /,"w:nevertheless","“Mesmo assim”, no texto formal, é *nevertheless*, tudo junto.",/ nevertheless /],
[/ (?:middle environment|middle ambient|ambient|half environment|medium environment|ambience) /,"w:environment","“Meio ambiente” é uma palavra só: *environment*.",/ environment /],
[/ (?:reach|reached|reaches|reaching) (?:to|in|at) /,"w:consensus","*Reach* vai direto, sem *to*: *reach a consensus*."],
[/ (?:arrive|arrived|got|get) (?:in|at|on|to) (?:a |an )?(?:consensus|consense|agreement) /,"w:consensus","Chegar a um consenso é ***reach** a consensus*."],
[/ the (?:society|poverty|inequality|education) /,"the","A ideia em geral vai sem *the*: ***society** needs*.",/ (?<!the )(?:society|poverty|inequality|education) /],
[/ emphasize (?:in|on|to) /,"w:emphasize","*Emphasize* vai direto, sem *on*."],
[/ (?:give|make|put|do) (?:an )?emphasis (?:in|on|to) /,"w:emphasize","O verbo é *emphasize*, e vai direto."],
[/ discord(?:ed|s)? /,"w:disagree","Discordar é *disagree*."],
[/ (?:am|are|is|was) (?:disagree|agree)(?: |$)/,"be","*Agree* e *disagree* já são verbos: sem *am*, *are*."],
[/ concord(?:ed|s)? /,"w:agree","Concordar é *agree*."],
[/ worth (?:to|the pain|pain) /,"ing","Depois de *worth*, *-ing*: *worth **trying***."]
],
friend:`refute|refuse|*Refuse* é recusar. Provar que está errado é *refute*, com *t*.
refute|deny|*Deny* é negar. Provar que está errado é *refute*.
summary|resume|*Resume* é o currículo. O resumo é *summary*.
summary|abstract|*Abstract* é o resumo de um artigo científico. Em geral, *summary*.
opponent|adversary|*Adversary* é raro. No jogo e no debate é *opponent*.
remedy|medicine|*Medicine* é o remédio que se toma. A solução para um problema é *remedy*.
acknowledge|recognize|*Recognize* é reconhecer um rosto. Admitir um erro é *acknowledge*.
ultimately|lately|*Lately* é “ultimamente”. “No fim das contas” é *ultimately*.
environment|ambient|“Meio ambiente” é *environment*.
inequality|unequality|A desigualdade é *inequality*, com *in-*.
inequality|difference|*Difference* é diferença. A desigualdade social é *inequality*.
poverty|poor|*Poor* é pobre. A pobreza é *poverty*.
poverty|poorness|A pobreza é *poverty*.
emphasize|emphasis|*Emphasis* é a ênfase. O verbo é *emphasize*.
objection|objective|*Objective* é o objetivo. A objeção é *objection*.
resource|recourse|*Recourse* é outra coisa. O recurso natural é *resource*.
resource|appeal|*Appeal* é o recurso na justiça. O recurso natural é *resource*.
conclusion|ending|*Ending* é o final de um filme. A conclusão é *conclusion*.
stance|posture|*Posture* é a do corpo. A posição num assunto é *stance*.
viewpoint|view|*View* também serve. A palavra desta unidade é *viewpoint*.
education|manners|*Manners* é a boa educação. O estudo é *education*.
society|company|*Company* é a empresa. A sociedade é *society*.
fundamental|basic|*Basic* também serve. A palavra desta unidade é *fundamental*.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"46",title:"Defender uma ideia e resumir",sub:"the more…, while it is true, to sum up",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
