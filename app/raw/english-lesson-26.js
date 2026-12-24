/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 26: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Um estádio está sendo construído aqui.|está sendo = is being|A stadium is being built here.
A|A ponte está sendo reformada.|reformar um prédio, uma ponte = renovate|The bridge is being {renovated|repaired}.
A|O túnel estava sendo construído quando choveu.||The tunnel was being built when it {rained|started raining|started to rain}.
A|Dizem que o prefeito é honesto.|dizem que ele é = he is said to be; prefeito = mayor|{The mayor is said to be honest|{They say|People say|It is said} {|that }the mayor is honest}.
A|O prédio vai ser demolido.|vai ser = will be; demolir = demolish|The building {will|is going to} be {demolished|torn down|knocked down}.
A|O imposto precisa ser pago hoje.|imposto = tax|The tax {must|has to|needs to} be paid today.
A|O aeroporto está sendo ampliado.|ampliar = expand|The airport is being {expanded|enlarged}.
A|O novo arranha-céu já foi terminado.|já foi = has already been; arranha-céu = skyscraper|The new skyscraper has {already |}been {finished|completed}.
A|O que está sendo feito sobre a poluição?|poluição = pollution|What is being done about {pollution|the pollution}?
A|Dizem que esta árvore tem um século.|dizem que ela tem = is said to be … old|{This tree is said to be {a century|a hundred years|one hundred years|100 years} old|{They say|People say|It is said} {|that }this tree is {a century|a hundred years|one hundred years|100 years} old}.
A|Nós não estamos sendo ouvidos.||We are not being {heard|listened to}.
A|O lixo não está sendo recolhido.|lixo de uma cidade = waste; recolher = collect|The {waste|trash|garbage} is not being {collected|picked up}.
A|Espera-se que a população cresça.|espera-se que ela … = it is expected to|{The population is expected to {grow|increase}|It is expected that the population will {grow|increase}}.
A|O canteiro de obras não pode ser visitado.|canteiro de obras = construction site|The construction site can not be visited.
A|Os votos estão sendo contados.||{The votes are being counted|They are counting the votes}.
A|Quando o túnel vai ser aberto?||When {will the tunnel|is the tunnel going to} {be opened|open}?
A|Dizem que ela é a melhor arquiteta do país.|dizem que ela é = she is said to be|{She is said to be|{They say|People say|It is said} {|that }she is} the best architect in the country.
A|O museu nunca foi reformado.||The museum has never been renovated.
A|Ele estava sendo seguido.||He was being followed.
A|O custo está sendo estimado.|estimar = estimate|The {cost is|costs are} being estimated.
B|A eleição é em outubro.||The election is in October.
B|Em quem você votou?|votar em = vote for|{Who|Whom} did you vote for?
B|O governo mudou.||The government {has changed|changed}.
B|Esta é uma escola pública.||This is a public school.
B|Este é um hospital privado?||Is this a private hospital?
B|O mercado local é pequeno.||The local {market|supermarket|grocery store} is small.
B|Cada cidadão tem um voto.|cidadão = citizen|{Each|Every} citizen has one vote.
B|Os moradores estão bravos.|morador = resident|The residents are {angry|mad}.
B|Os impostos são altos demais.||{Taxes|The taxes} are too high.
B|O guindaste é enorme.|guindaste = crane; enorme = huge|The crane is {huge|enormous|gigantic|very big}.
B|Qual é a população do Brasil?||What is {the population of Brazil|Brazil's population}?
B|Nós visitamos uma cidade muito antiga.|dos povos de antes = ancient|We {visited|have visited} {an ancient|a very ancient|a very old} {city|town}.
B|Não desperdice água.|desperdiçar = waste|Do not waste water.
B|O estádio está vazio.||The stadium is empty.
B|Quem é o prefeito?||Who is the mayor?
B|O arranha-céu tem noventa andares.|andar de prédio = floor; noventa = ninety|The skyscraper {has|is} ninety {floors|stories}{| high| tall}.
B|A poluição é um problema sério.||Pollution is a {serious|major} problem.
B|A obra começou em maio.|obra = construction|{The construction|Construction|The construction work} {started|began} in May.
B|Eles querem expandir a loja.||They want to expand {the|their} {store|shop}.
B|Por que eles demoliram o cinema?||Why did they {demolish|tear down|knock down} the {movie theater|cinema}?
C|Os moradores votaram contra o túnel.||{The residents|Residents} voted against the tunnel.
C|O governo local aumentou os impostos.|aumentar, aqui = raise|The local government {raised|increased|has raised|has increased} {|the }taxes.
C|O século passado foi difícil.||{The last|Last} century was {difficult|hard}.
C|Há dois guindastes no canteiro de obras.||There are two cranes {at|on|in} the construction site.
C|Os cidadãos escolheram um novo prefeito.||{The citizens|Citizens} {chose|elected|have chosen|have elected} a new mayor.
C|A população local respira esta poluição.||The local population breathes this pollution.
C|O estádio é público ou privado?||Is the stadium public or private?
C|O governo demoliu um prédio público.||The government {demolished|tore down|has demolished} a public building.
C|Uma empresa privada está reformando o museu.||A private {company|firm} is renovating the museum.
C|Os cidadãos reclamam do desperdício.|desperdício = waste|{The citizens|Citizens} complain about {the |}waste.
C|A estimativa está errada.|estimativa = estimate|The estimate is wrong.
C|Nenhum morador votou nesta eleição.|nenhum, aqui = no … no plural|{No {residents|resident}|None of the residents} voted in this election.
C|Quem estimou o custo da eleição?||Who estimated the cost of the election?
C|As paredes antigas têm vinte séculos.|de povos de antes = ancient; têm = are … old|The ancient walls are {twenty centuries|two thousand years} old.
C|O guindaste caiu em cima do arranha-céu.||The crane fell {on|on top of|onto} the skyscraper.
C|A cidade se expandiu em volta do rio.|se expandir = expand|The city {expanded|has expanded|grew} around the river.
C|O mapa antigo mostra um rio.|muito antigo, de povos de antes = ancient|The {ancient|old} map shows a river.
C|O canteiro de obras é perigoso à noite.||The construction site is dangerous at night.
C|A rua está fechada por causa da obra.||The {street|road} is closed {because of|due to} the construction.
C|Nada foi construído neste século.||Nothing {has been|was} built {in |}this century.
D|Se o imposto fosse menor, mais gente pagaria.|menor, aqui = lower|If {the tax {were|was}|taxes were} {lower|smaller}, more people would pay{| it}.
D|Embora a obra seja barulhenta, ninguém reclama.|barulhento = loud|{Although|Even though|Though} the construction is {loud|noisy}, {nobody|no one} complains.
D|Você sabe quando o estádio foi construído?||Do you know when the stadium {was|got} built?
D|O morador cuja casa foi demolida está triste.||The resident whose house was {demolished|torn down|knocked down} is sad.
D|O guindaste deve ter quebrado.||The crane must have broken{| down}.
D|Eu queria que a cidade tivesse menos poluição.|queria, aqui = I wish|I wish {|that }the city had less pollution.
D|Ela perguntou em quem eu tinha votado.||She asked {|me }{who|whom} I {had voted|voted} for.
D|O prefeito prometeu reformar a praça.||The mayor {promised|has promised} {to|that he would|he would|that she would|she would} renovate the square.
D|Os cidadãos deveriam ter sido ouvidos.||{The citizens|Citizens} should have been {heard|listened to}.
D|Se nós tivéssemos um túnel, não haveria trânsito.||If we had a tunnel, there would {be no|not be any|not be} traffic.
D|O governo parou de construir escolas.||The government {stopped|has stopped} building schools.
D|A população desta ilha é pequena.||{The population of this island|This island's population} is small.
D|Qual é o arranha-céu mais alto do mundo?||{What|Which} is the tallest skyscraper in the world?
D|Um hospital privado é mais caro do que um público.|um público = a public one|A private hospital is more expensive than a public {one|hospital}.
D|Pare de desperdiçar o meu tempo.||{Stop|Quit} wasting my time.
D|Eles acabaram de expandir a cozinha.|acabaram de = have just|They {have just|just} expanded {the|their} kitchen.
D|Esta loja está aberta há um século.||This {store|shop} has been open for a century.
D|O canteiro de obras foi fechado pela polícia.||The construction site was closed{| down} by the police.
D|Ninguém sabe quem vai ganhar a eleição.||{Nobody|No one} knows who {will|is going to} win the election.
D|Eu adoro história antiga.|dos povos de antes = ancient|I love ancient history.
E|A comida local é deliciosa.||{The local|Local} food is delicious.
E|Você pode estimar quanto vai custar?||{Can|Could} you estimate how much it {will|is going to} cost?
E|O meu carro está sendo consertado.||My car is being {fixed|repaired}.
E|O senhor já foi atendido?|atender numa loja = help|{Have you {already |}been helped|Have you been helped yet|Are you being helped}?
E|O elevador está sendo limpo agora.||The elevator is being cleaned {now|right now}.
E|Dizem que vai chover.|dizem que, aqui = they say|{They say|People say} {|that }it {will|is going to} rain.
E|Isto precisa ser feito hoje.||This {must|has to|needs to} be done today.
E|O jantar vai ser servido às oito.||Dinner {will|is going to} be served at eight.
E|Por que esta rua está fechada?||Why is this {street|road} closed?
E|Eu nunca fui convidado para a casa deles.||I have never been invited to their {house|home|place}.
E|Quantas pessoas moram nesta cidade?||How many people live in this {city|town}?
E|Este restaurante é famoso pelo peixe.||This restaurant is famous for {its|the} fish.
E|O seu pedido está sendo preparado.||Your order is being {prepared|made}.
E|Nós fomos avisados.||We were {warned|told}.
E|Dizem que ele é rico.|dizem que ele é = he is said to be|{He is said to be|{They say|People say|It is said} {|that }he is} {rich|wealthy}.
E|A loja foi vendida no ano passado.||The {store|shop} was sold last year.
E|O que vai ser construído ali?||What {will|is going to} be built {there|over there}?
E|Quando a carta foi enviada?||When was the letter {sent|mailed}?
E|Ninguém foi avisado da mudança.||{Nobody|No one} was {told|warned} about the change.
E|As chaves foram encontradas?||{Were the keys|Have the keys been} found?
`;

/* ---------- palavras ---------- */
const W=[
["construction","construção, obra","under construction",/\bconstruction\b/],
["stadium","estádio","a soccer stadium",/\bstadiums?\b/,"Soa “stêidium”."],
["tunnel","túnel","a long tunnel",/\btunnels?\b/],
["mayor","prefeito","the new mayor",/\bmayors?\b/,"Soa “mêier”. Não confunda com *major*, maior."],
["citizen","cidadão","a good citizen",/\bcitizens?\b/],
["resident","morador","the residents of the building",/\bresidents?\b/],
["tax","imposto","pay taxes",/\btax(es)?\b/,"","taxa|tributo".split("|")],
["population","população","the population of the city",/\bpopulations?\b/],
["demolish","demolir","demolish the building",/\bdemolish(es|ed|ing)?\b/,"No dia a dia, dizem muito *tear down*.","derrubar".split("|")],
["expand","expandir, ampliar","expand the business",/\bexpand(s|ed|ing)?\b/,"","aumentar|crescer".split("|")],
["renovate","reformar","renovate the kitchen",/\brenovat(e|es|ed|ing)\b/,"É a reforma de prédio. *Reform* é a de leis.","renovar".split("|")],
["skyscraper","arranha-céu","a tall skyscraper",/\bskyscrapers?\b/],
["crane","guindaste","a yellow crane",/\bcranes?\b/,"É também o nome de uma ave de pernas longas."],
["site","local, canteiro de obras","a construction site",/\bsites?\b/,"O da internet é *website*, ou só *site*.","lugar|terreno".split("|")],
["pollution","poluição","air pollution",/\bpollution\b/,"Sem plural."],
["waste","desperdiçar, desperdício, lixo","waste time",/\bwast(e|es|ed|ing)\b/],
["estimate","estimar, estimativa","estimate the cost",/\bestimat(e|es|ed|ing)\b/],
["century","século","the last century",/\bcentur(y|ies)\b/],
["ancient","antigo, de povos antigos","an ancient city",/\bancient\b/,"Muito antigo. Uma casa de cem anos é só *old*."],
["local","local, da região","the local market",/\blocal\b/,"Quer dizer “da região”. “O local” é *the place*."],
["public","público","a public school",/\bpublic\b/],
["private","particular, privado","a private school",/\bprivate\b/],
["government","governo","the new government",/\bgovernments?\b/],
["election","eleição","win the election",/\belections?\b/],
["vote","votar, voto","vote for her",/\bvot(e|es|ed|ing)\b/,"Votar em alguém é *vote **for***."]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Os operários estão trabalhando na ponte. “A ponte está sendo reformada.” Como diria?",["The bridge is renovating.","The bridge is being renovated.","The bridge is been renovated."],1,"A ponte não faz nada: ela recebe a ação, e a ação está acontecendo. Errar neste passo não conta."]}],
[{r:[["*A stadium **is being built** here.*","Está sendo construído. A obra está acontecendo."],["*It **will be demolished**.*","Vai ser demolido."],["*He **is said to be** honest.*","Dizem que ele é honesto."]]},
 {q:["d1","*The house was being painted when we arrived.* A pintura já tinha terminado?",["Sim","Não"],1,"*Was being painted*: estava no meio da pintura."]},
 {q:["d2","*She is said to be rich.* Quem fala tem certeza?",["Sim","Não, ouviu dizer"],1,"*Is said to* é “dizem que”. Quem fala não garante."]}],
[{t:"Você já sabe *is built* e *was built*. Agora o *be* muda de forma, e o fim continua igual: **a terceira forma**."},
 {r:[["está sendo","is **being** built"],["estava sendo","was **being** built"],["vai ser","will **be** built"],["precisa ser","must **be** built"],["já foi","has **been** built"]]},
 {h:"Dizem que"},{t:"Comece pela pessoa: **pessoa + is said to + verbo**. *The mayor **is said to be** honest.*"},
 {r:[["espera-se","It **is expected to** rain."],["dizem","He **is said to have** ten cars."],["na conversa","**They say** he is honest."]]}],
[{r:[["*It is **being** built.*","Não *It is been built*.","*Being* é agora; *been* só vem depois de *have*."],["*It is **being built**.*","Não *It is building*, porque o prédio não constrói nada.","Ele recebe a ação."],["*It will **be** built.*","Não *It will built*.","Sem *be*, o prédio é que faria a obra."],["*He **is said to be** rich.*","Não *He is said that is rich*.","Depois de *said* vem *to* + verbo."]]}],
[],
[{r:[["Está sendo feito","*It **is being built**.*"],["Vai ser, já foi","*It **will be built**. It **has been built**.*"],["Dizem que é","*He **is said to be** honest.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"beingdone",q:"“O carro está sendo consertado.” Complete:",f:"The car is ___ fixed.",o:["been","being","be"],a:1,why:"Está acontecendo agora: *is **being** fixed*."},
{p:"beingdone",q:"“Eles estavam sendo seguidos.” Complete:",f:"They ___ followed.",o:["were being","were","have being"],a:0,why:"No passado, só o *be* do começo muda: *were being followed*."},
{p:"passmodal",q:"“A conta vai ser paga amanhã.” Complete:",f:"The bill will ___ tomorrow.",o:["paid","being paid","be paid"],a:2,why:"Depois de *will*, o *be* fica puro: *will be paid*."},
{p:"passmodal",q:"“A casa já foi vendida.” Complete:",f:"The house ___ sold.",o:["has being","has been","is been"],a:1,why:"Depois de *has* vem *been*: *has been sold*."},
{p:"saidto",q:"“Dizem que ela é famosa.” Complete:",f:"She ___ famous.",o:["is said to be","is said that is","says to be"],a:0,why:"Pessoa + *is said to* + verbo: *She is said to be famous*."},
{p:"w:ancient",q:"“O meu avô mora numa casa antiga.” Complete:",f:"My grandfather lives in an ___ house.",o:["ancient","elderly","old"],a:2,why:"*Ancient* é de povos de milhares de anos atrás. Uma casa antiga é *old*."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
beingdone|A casa está sendo pintada.||The house is being painted.
beingdone|As janelas estavam sendo limpas.||The windows were being {cleaned|washed}.
beingdone|O problema está sendo resolvido?||Is the problem being {solved|fixed}?
beingdone|Eu não estou sendo pago por isso.||I am not being paid for {this|that|it}.
passmodal|A reunião vai ser cancelada.|cancelar = cancel|The meeting {will|is going to} be {canceled|cancelled}.
passmodal|Isto pode ser consertado?||Can {this|it} be {fixed|repaired}?
passmodal|O relatório precisa ser entregue hoje.|relatório = report; entregar = deliver|The report {must|has to|needs to} be {delivered|handed in|turned in} today.
passmodal|Os ingressos já foram vendidos.|ingresso = ticket|The tickets have {already |}been sold.
saidto|Dizem que ela fala seis línguas.|dizem que ela fala = she is said to speak|{She is said to speak|{They say|People say|It is said} {|that }she speaks} six languages.
saidto|Dizem que o hotel é caro.|dizem que ele é = it is said to be|{The hotel is said to be|{They say|People say|It is said} {|that }the hotel is} expensive.
saidto|Espera-se que ele ganhe.|espera-se que ele = he is expected to|{He is expected to win|It is expected that he will win}.
saidto|Dizem que este castelo é o mais velho do país.|castelo = castle|{This castle is said to be|{They say|People say|It is said} {|that }this castle is} the oldest in the country.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|beingdone|Está sendo consertado.|It is being fixed.|It has been fixed.|It was fixed.|*Being* tem duas batidas: “bí-in”. *Been* tem uma só: “bin”.
L|Um hotel está sendo construído.||A hotel is being built.#*Is being built* soa “izbí-in bilt”.
T|beingdone|Senhores passageiros, o trem para Boston está atrasado. Uma árvore caiu nos trilhos perto da ponte, e ela está sendo retirada agora. Nós esperamos sair em quarenta minutos. O café da plataforma dois está aberto.|Dear passengers, the train to Boston is late. A tree fell on the tracks near the bridge, and it is being removed now. We expect to leave in forty minutes. The coffee shop on platform two is open.|Why is the train late?|There is a tree in the way.|The bridge is broken.|The driver has not arrived.|A árvore caiu nos trilhos e está sendo retirada.
L|Isto precisa ser feito hoje à noite.||This must be done tonight.#*Must be* perde o *t*: “mâsbi”.
T|w:tax|O prefeito diz que não há dinheiro para as escolas. Mas ele achou dinheiro para uma mesa nova, um carro novo e uma viagem a Paris. Em março, nós vamos votar. Eu espero que as pessoas tenham boa memória.|The mayor says that there is no money for the schools. But he found money for a new desk, a new car and a trip to Paris. In March, we are going to vote. I hope people have good memories.|What does the speaker want people to do?|Vote for somebody else.|Travel to Paris.|Pay more for the schools.|Ele lista os gastos do prefeito e espera que as pessoas se lembrem disso na hora de votar.
H|passmodal|Vai ser vendido.|It will be sold.|It will be cold.|It was being sold.|*Sold* começa com *s*; *cold*, com som de *k*.
T|saidto|Este é o quarto mais famoso do hotel. Dizem que uma cantora viveu aqui por trinta anos e nunca pagou a conta. O dono estava apaixonado por ela. O piano ainda é dela, e ninguém pode tocar.|This is the most famous room in the hotel. A singer is said to have lived here for thirty years, and she never paid the bill. The owner was in love with her. The piano is still hers, and nobody may play it.|Why did she never pay?|The owner loved her.|She was the owner.|She sold her piano.|*The owner was in love with her*: por isso ele nunca cobrou.
L|Dizem que ele é muito rico.|dizem que ele é = he is said to be|He is said to be very rich.#*Said to be* se junta: “sétubi”.
T|w:pollution|Quando eu era criança, nós nadávamos neste rio. Depois vieram as fábricas, e os peixes morreram. Hoje o rio está mais limpo, e os pássaros voltaram. Eu ainda não nadaria nele, mas os meus netos talvez nadem.|When I was a child, we used to swim in this river. Then the factories came, and the fish died. Today the river is cleaner, and the birds are back. I still would not swim in it, but my grandchildren might.|How does the speaker feel about the river?|Hopeful.|Angry with the birds.|Ready to swim today.|O rio melhorou, e talvez os netos nadem nele: há esperança.
L|Quando ele vai ser aberto?||When will it be opened?#*Will it be* se junta: “uílitbi”.
`;

/* ---------- ler ---------- */
const STORY={title:"A Yellow Paper on Every Door",art:"s26",news:[["notice","aviso"],["area","região"],["north","norte"],["shouted","gritou"],["fair","justo"],["card","cartão"],["ink","tinta"],["land","terreno"]],
G:`marco=nome do irmão de Tess|strangely=estranhamente|terrible=terrível|means=mean:querer dizer|voice=voz|seat=lugar|vote=votar|tess=nome da sobrinha|walter=nome do tio|walter's=de Walter|okafor=sobrenome da vizinha|mrs=senhora|mr=senhor|dale=sobrenome do homem da prefeitura|yellow=amarelo|paper=papel|every=cada|twice=duas vezes|believe=acreditar|dear=caro, querido|notice=aviso|under=embaixo de|area=região|north=norte|side=lado|spring=primavera|workshop=oficina|hill=morro (aqui, nome da rua)|forty=quarenta|met=meet:encontrar-se|school=escola|husband's=do marido|grandfather=avô|stood=stand:ficar de pé|children=child:filho|born=be born:nascer|mine=meu, minha|baby=bebê|shouted=shout:gritar|laughed=laugh:rir|gray=cinza|suit=terno|needed=need:precisar|explained=explain:explicar|growing=grow:crescer|less=menos|fair=justo|price=preço|decides=decide:decidir|papers=paper:papel|raised=raise:levantar|empty=vazio|river=rio|nobody=ninguém|whom=quem|land=terreno|noise=barulho|dry=seco|leaves=leaf:folha|leaf=folha|mayor's=do prefeito|cook=cozinheira|loud=alto (som)|belong=pertencer|brother=irmão|rumor=boato|face=rosto|red=vermelho|chairs=chair:cadeira|card=cartão|name=nome|six=seis|words=word:palavra|blue=azul|ink=tinta|inside=dentro|clock=relógio|allowed=allow:permitir|closed=close:fechar|bag=pasta, bolsa|answer=resposta|painted=paint:pintar|answered=answer:responder|build=construir|everyone=todos|buildings=building:prédio`,
text:[
[["On Monday morning, there was a yellow paper on every door on Hill Street.","Na segunda de manhã, havia um papel amarelo em cada porta da Hill Street."],["Tess read the notice twice, because she could not believe it.","Tess leu o aviso duas vezes, porque não conseguia acreditar."],["“Dear resident,” it said. “A new tunnel is being built under this area.","“Caro morador”, dizia. “Um túnel novo está sendo construído embaixo desta região."],["All the buildings on the north side of the street will be demolished in the spring.”","Todos os prédios do lado norte da rua vão ser demolidos na primavera.”"],["Walter’s workshop was on the north side.","A oficina de Walter ficava no lado norte."]],
[["That night, forty residents met at the local school.","Naquela noite, quarenta moradores se reuniram na escola do bairro."],["“My house was built by my grandfather,” said an old man. “It has stood there for a century.”","“A minha casa foi construída pelo meu avô”, disse um senhor. “Ela está lá há um século.”"],["“My children were born in mine,” said a woman with a baby.","“Os meus filhos nasceram na minha”, disse uma mulher com um bebê."],["“And mine is being painted right now!” shouted a young man.","“E a minha está sendo pintada agora mesmo!”, gritou um rapaz."],["Everyone laughed, but not for long.","Todos riram, mas não por muito tempo."]],
[["Then a man in a gray suit came in. His name was Mr. Dale, and he worked for the mayor.","Então entrou um homem de terno cinza. O nome dele era senhor Dale, e ele trabalhava para o prefeito."],["“The tunnel is needed,” he explained. “The population is growing, and the traffic is terrible.","“O túnel é necessário”, ele explicou. “A população está crescendo, e o trânsito é terrível."],["Less traffic means less pollution. And you will all be paid a fair price.”","Menos trânsito quer dizer menos poluição. E vocês todos vão receber um preço justo.”"],["“Who decides what is fair?” asked Mrs. Okafor.","“Quem decide o que é justo?”, perguntou a senhora Okafor."],["Mr. Dale looked at his papers and said nothing.","O senhor Dale olhou para os papéis e não disse nada."]],
[["Marco was sitting next to her, and he was strangely quiet.","Marco estava sentado ao lado dela, estranhamente calado."],["Tess raised her hand.","Tess levantou a mão."],["“Why our street?” she asked. “There is empty land next to the river. Nobody lives there.”","“Por que a nossa rua?”, ela perguntou. “Tem um terreno vazio ao lado do rio. Ninguém mora lá.”"],["“That site is private,” he answered. “It has already been sold.”","“Aquele terreno é particular”, ele respondeu. “Já foi vendido.”"],["“Who bought it?”","“Quem comprou?”"],["“I am not allowed to say.”","“Eu não tenho permissão para dizer.”"]],
[["A noise went around the room, like wind in dry leaves.","Um barulho correu pela sala, como vento em folhas secas."],["Mrs. Okafor knew half of the city, and she knew the mayor’s cook very well.","A senhora Okafor conhecia metade da cidade e conhecia muito bem a cozinheira do prefeito."],["“A stadium is going to be built by the river,” she said in a loud voice.","“Um estádio vai ser construído perto do rio”, ela disse em voz alta."],["“And the land is said to belong to the mayor’s brother.”","“E dizem que o terreno é do irmão do prefeito.”"],["Mr. Dale closed his bag. “That is only a rumor,” he said, but his face was red.","O senhor Dale fechou a pasta. “Isso é só um boato”, ele disse, mas o rosto dele estava vermelho."]],
[["Nobody voted that night, because there was nothing to vote on.","Ninguém votou naquela noite, porque não havia nada para votar."],["After the meeting, Tess helped to put the chairs away.","Depois da reunião, Tess ajudou a guardar as cadeiras."],["On the last one, somebody had left a small white card for her.","Na última, alguém tinha deixado um pequeno cartão branco para ela."],["There was no name on it, only six words in blue ink.","Não havia nome nele, só seis palavras em tinta azul."],["“The answer is inside the clock.”","“A resposta está dentro do relógio.”"]]],
ask:[
{q:"What will happen to the workshop if the plan does not change?",o:["It will be demolished.","It will be renovated.","It will be sold to the mayor."],p:"passmodal",why:"*All the buildings on the north side of the street will be demolished*, e a oficina fica no lado norte."},
{q:"Why can’t the tunnel start at the empty land by the river?",o:["Somebody has already bought that land.","Too many people live there.","The river is too deep."],p:"passmodal",why:"*That site is private. It has already been sold.*"},
{q:"Why did Mr. Dale’s face turn red?",o:["The rumor was probably true.","The room was too hot.","He had forgotten his papers."],p:"saidto",why:"Ele disse que era só um boato, mas ficou vermelho: o rosto mostrou o contrário."}],
write:{q:"What is being built under Hill Street?",start:"A tunnel",pt:"Um túnel está sendo construído.",nota:"",en:"{A tunnel|A new tunnel} is being built{| there| under the street| under Hill Street| under it}."},
free:{pt:"Conte o que está mudando no seu bairro ou na sua cidade.",min:2,max:4,points:[["uma obra de agora, com *is being* ou *are being*"," (?:is|are) (?:not )?being ","A park is being built."],["uma com *has been*, *have been* ou *will be*"," (?:has been|have been|will be|going to be) ","The street has been closed."],["*residents*, *mayor*, *public* ou *construction*"," (?:residents?|mayor|public|construction) ","The residents are happy."]],model:"A new park is being built near my house. The old factory has been demolished. The residents are happy, but the construction is very loud."}};

/* ---------- regras desta unidade no corretor ---------- */
const PS="(?:built|done|paid|sold|sent|seen|found|made|taken|given|told|heard|held|hurt|stolen|broken|written|torn|(?!need|tired|excited|bored|interested|married|scared)[a-z]+ed)",BASE="(?:build|pay|do|sell|send|see|find|make|take|give|hear|renovate|demolish|expand|collect|count|finish|open|clean|paint|follow|estimate|visit|prepare|serve|repair|fix|solve|cancel|deliver|complete)";
const TUTOR={verbs:"demolish expand renovate waste estimate vote elect tear/tore/torn cancel/canceled/canceled/canceling",
find:{beingdone:new RegExp(" (?:am|is|are|was|were) (?:not )?(?:(?:the|it|he|she|they|you) (?:\\w+ )?)?being "+PS+" "),passmodal:new RegExp(" (?:will|must|can|should|has to|have to|needs to|need to|going to) (?:(?!be )\\w+ ){0,2}be "+PS+" | (?:has|have) (?:\\w+ )?(?:not )?been "+PS+" "),saidto:/ (?:is|are) (?:said|expected|known|believed) to /},
rules:[
[/ (?:am|is|are|was|were) (?:not )?been /,"beingdone","Depois de *is* e *was*, use *being*. *Been* só vem depois de *have* e *has*."],
[/ (?:has|have) (?:not |never |already )?being /,"passmodal","Depois de *has* e *have*, use *been*. *Being* só vem depois de *is* e *was*."],
[new RegExp(" being "+BASE+" "),"beingdone","Depois de *being* vai a terceira forma, como *built*, *done*, *painted*."],
[new RegExp(" (?:will|must|can|should|to) (?:not )?be "+BASE+" "),"passmodal","Depois de *be* vai a terceira forma, como *built*, *done*, *paid*.",/ be \w+/],
[/^(?!.* (?:they|we|i|you|he|she|people|someone|somebody|workers) (?:is|are|was|were|am) (?:not )?\w+ing (?:an?|the|this|that|these|those|it|them|your|my|his|her|our|their|new|every|all) ).* (?:is|are|was|were) (?:not )?(?:building|renovating|expanding|collecting|counting|following|estimating|cleaning|preparing|fixing|repairing|painting|making|doing|hearing|listening) /,"beingdone","Quem recebe a ação está na frente, então entra o *being*: *is **being*** + a terceira forma.",/ being /],
[new RegExp(" (?:am|is|are|was|were) (?:not )?"+PS+" "),"beingdone","Assim fica “é feito” ou “foi feito”. Para “está sendo”, falta o *being*: *is **being** built*.",/ being /],
[new RegExp(" (?:will|must|can|should) (?:not )?"+PS+" | (?:going|has|have|needs?) to "+PS+" "),"passmodal","Faltou o *be*: “vai ser feito” é *will **be** done*, e não *will done*.",new RegExp(" (?:will|must|can|should|to) (?:not )?be "+PS)],
[/ (?:will|must|can|should|going to|has to|needs to) (?:not )?(?:been|being|is|are) /,"passmodal","Depois de *will*, *must* e *can*, o *be* fica puro: *will be*.",/ be /],
[new RegExp(" (?:has|have) (?:already |never |not )?(?!been)"+PS+" "),"passmodal","Quem recebe a ação está na frente, então entra o *been*: *has **been*** + a terceira forma.",/ (?:has|have) (?:already |never |not )?been /],
[/^ (?!it )(?:\w+ ){1,4}(?:is|are) said that /,"saidto","Com a pessoa na frente, use *to*: *he is said **to be***. Com *that*, comece por *it*: *it is said that he is*."],
[/ (?:is|are) (?:said|expected) (?!to|that|by)\w+/,"saidto","Depois de *is said* e *is expected* vem *to* + verbo."],
[/ (?:nobody|no one|noone|no \w+) did not /,"neg","Duas negações na mesma frase não entram em inglês: com *no* ou *nobody*, o verbo fica na forma comum."],
[/ (?:has|have) (?:a|one|\w+) (?:century|centuries|years?) /,"be","Idade usa *be*: *it is a century **old***.",/ old /],
[/ (?:had|has|have) (?:not )?being /,"beingdone","“Estava sendo” é *was being*, e “está sendo” é *is being*. *Being* não anda com *have*.",/ (?:is|are|was|were|am) (?:not )?being /],
[/ should (?:not )?(?:had )?been /,"shouldhave","“Deveria ter sido” é *should **have** been*: o *have* fica inteiro.",/ should (?:not )?have been /],
[/ should be /,"passmodal","“Deveria ter sido” fala do que já passou: *should have been*.",/ should have been /],
[/ (?:is|are) (?:told|spoken|talked) (?:to|that) /,"saidto","“Dizem que” é *is **said** to*.",/ said to /],
[/^ (?:it )?(?:says?|said|tells?) that /,"saidto","“Dizem que” pede quem diz, *they say*, ou o jeito desta unidade: *he is said to be*.",/ said to | they say /],
[/ (?:waits?|is waited|is hoped|hopes?) /,"saidto","“Espera-se que” é *is **expected** to*. *Wait* é esperar o ônibus.",/ expected to /],
[/ vot(?:e|ed|es|ing) (?:in|on) (?=who|whom|him|her|he|she|$)/,"w:vote","Votar em alguém é *vote **for***."],
[/^ in (?:who|whom) did/,"w:vote","A pequena palavra vai para o fim, e votar em é *vote for*: *Who did you vote **for**?*",/ vote for /],
[/ (?:make|makes|making|made) (?:a |the )?reforms? | reform(?:ed|ing|s)? /,"w:renovate","Reformar um prédio é *renovate*. *Reform* é mudar leis.",/ renovat/]
],
friend:`mayor|major|*Major* é “maior, importante”. O prefeito é *mayor*.
mayor|prefect|Em inglês, o prefeito é *mayor*.
resident|citizen|*Citizen* é cidadão. Quem mora no lugar é *resident*.
citizen|resident|*Resident* é quem mora no lugar. “Cidadão” é *citizen*.
tax|rate|*Rate* é a proporção, como uma taxa de juros. O imposto é *tax*.
tax|fee|*Fee* é a taxa de um serviço. O imposto é *tax*.
ancient|old|*Old* é velho, antigo. De povos de milhares de anos atrás é *ancient*.
ancient|antique|*Antique* é objeto de antiquário. De povos de antes é *ancient*.
private|particular|*Particular* é “específico”. “Particular, privado” é *private*.
waste|lose|*Lose* é perder. Desperdiçar é *waste*.
waste|spend|*Spend* é gastar. Gastar à toa é *waste*.
site|sight|*Sight* é a vista. O local da obra é *site*.
government|govern|*Govern* é governar. “Governo” é *government*.
pollution|polution|Escreve-se com dois *l*: *pollution*.`,
same:`torn down => demolished
tear down => demolish
tore down => demolished
people say => they say`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"26",title:"Está sendo feito, dizem que é",sub:"is being built, is said to be",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
