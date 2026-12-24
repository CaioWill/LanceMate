/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 40: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|A polícia vai investigar o caso.|investigar, dar uma olhada = look into|The police {will|are going to} {look into|investigate} the case.
A|Nós cancelamos a greve.|cancelar = call off|We {called off the strike|called the strike off|canceled the strike|cancelled the strike}.
A|Vamos resolver isto hoje.|vamos, convite = let us; resolver, acertar = sort out|Let us {sort this out|sort it out|solve this} today.
A|Eles querem acertar os últimos detalhes.|acertar detalhes = iron out|They want to iron out the {last|final} details.
A|O negócio não deu certo.|negócio = deal; não dar certo, gorar = fall through|The deal {fell through|has fallen through}.
A|O advogado redigiu o contrato.|redigir = draw up|The lawyer {drew up the contract|drew the contract up|wrote the contract}.
A|Um investidor voltou atrás.|voltar atrás, desistir = back out|{An|One} investor {backed out|has backed out}.
A|A diretora deixou o cargo.|deixar o cargo = step down|The director {stepped down|has stepped down}.
A|Quem vai mencionar o problema?|mencionar, puxar o assunto = bring up|Who {is going to|will} {bring up the problem|bring the problem up|mention the problem}?
A|Ela apontou uma falha no plano.|apontar, mostrar = point out; falha, defeito = flaw|She {pointed out a flaw|pointed a flaw out} in the plan.
A|Eu ainda não descobri como isto funciona.|descobrir, entender = figure out|I {have not figured out|still have not figured out} how {this|it} works{| yet}.
A|Acabou sendo só um mal-entendido.|comece com It; acabar sendo = turn out to be|It turned out to be {just|only} a misunderstanding.
A|Eu encontrei o seu pai no banco, por acaso.|encontrar por acaso = run into|I ran into your {father|dad} at the bank.
A|Entregue as chaves.|entregar, passar = hand over|{Hand over the keys|Hand the keys over}.
A|Nós executamos o plano.|executar = carry out|We {carried out the plan|carried the plan out}.
A|Ela deu seguimento com um e-mail.|dar seguimento = follow up|She followed up with an email.
A|Resolva isso.|isso = it; resolver, acertar = sort out|Sort it out.
A|Cancele a reunião. Cancele logo!|na segunda parte, use it; cancelar = call off; logo = now|{Call off the meeting|Call the meeting off}. Call it off now!
A|Eu vou averiguar isso.|averiguar, dar uma olhada = look into; isso = it|I {will|am going to} look into it.
A|As negociações não deram em nada.|não dar em nada, gorar = fall through|The negotiations fell through.
B|Foi só um mal-entendido.||It was {just|only} a misunderstanding.
B|A greve terminou ontem.||The strike {ended|finished} yesterday.
B|Qual foi o resultado da eleição?|resultado final = outcome|What was the {outcome|result} of the election?
B|A estreia é na sexta-feira.||The premiere is on Friday.
B|Existe uma pane no sistema?|pane = glitch|{Is there a glitch in the system|Does the system have a glitch}?
B|Não volte atrás agora!|voltar atrás, desistir = back out|Do not back out now!
B|Os investidores estão nervosos.||{The investors|Investors} are nervous.
B|As negociações vão durar uma semana.|durar = last|The negotiations {will|are going to} last {a|one} week.
B|Foi um pequeno contratempo.|contratempo = setback|It was a {small|minor|little} setback.
B|O plano tem uma falha grave.|falha, defeito = flaw; grave = serious|{The plan has a {serious|major} flaw|There is a {serious|major} flaw in the plan}.
B|Você descobriu a senha?|descobrir, entender = figure out|{Did you figure out the password|Did you figure the password out|Have you figured out the password}?
B|No fim, ela estava certa.|comece com It; no fim se viu que = turn out|It turned out {|that }she was right.
B|Eu não quero puxar esse assunto.|puxar o assunto = bring up|I do not want to {bring up {that|this} {subject|topic}|bring {{that|this} {subject|topic}|that|this|it} up}.
B|Ele apontou o meu erro.|apontar, mostrar = point out|He {pointed out my {mistake|error}|pointed my {mistake|error} out}.
B|O prefeito não vai deixar o cargo.|deixar o cargo = step down|The mayor {will not|is not going to} step down.
B|O ladrão entregou o dinheiro.|entregar, passar = hand over|The {thief|robber} {handed over the money|handed the money over}.
B|Adivinhe quem eu encontrei hoje!|encontrar por acaso = run into|Guess who I ran into {today|this morning}!
B|Quem montou esta lista?|montar, redigir = draw up|Who {drew up this list|drew this list up|made this list|wrote this list}?
B|Nós precisamos acertar algumas diferenças.|acertar detalhes = iron out|We need to iron out {some|a few} differences.
B|Os médicos realizaram três exames.|realizar = carry out; exame, aqui = test|The doctors {carried out|did|ran|performed} three tests.
C|A estreia foi cancelada por causa de uma pane.|cancelar = call off; pane = glitch|The premiere was {called off|canceled|cancelled} because of a glitch.
C|O contratempo fez um investidor voltar atrás.|contratempo = setback; voltar atrás = back out|The setback {made|caused} {an investor|one investor|an investor to} back out.
C|O resultado das negociações foi bom.|resultado final = outcome|The {outcome|result} of the negotiations was good.
C|Você pode averiguar isso para mim?|averiguar, dar uma olhada = look into|{Can|Could} you look into {this|it|that} for me?
C|Nós vamos resolver esta bagunça juntos.|resolver, acertar = sort out|We {will|are going to} {sort out this mess|sort this mess out} together.
C|Ninguém mencionou a greve.|mencionar, puxar o assunto = bring up|{Nobody|No one} {brought up the strike|brought the strike up|mentioned the strike}.
C|Eles acertaram tudo numa tarde.|acertar detalhes = iron out; numa tarde = in one afternoon|They {ironed everything out|ironed out everything} in {one|an} afternoon.
C|O negócio não deu certo por causa de uma falha no contrato.|negócio = deal; não dar certo, gorar = fall through|The deal fell through {because of|due to} a flaw in the contract.
C|Nós montamos um plano novo depois da estreia.|montar, redigir = draw up|We {drew up a new plan|drew a new plan up|made a new plan} after the premiere.
C|Depois do escândalo, ela deixou o cargo.|deixar o cargo = step down|{After the scandal, she stepped down|She stepped down after the scandal}.
C|Eu só quero apontar uma coisa.|apontar, mostrar = point out|I {just|only} want to {point out one thing|point one thing out|point something out}.
C|Como você descobriu a resposta?|descobrir, entender = figure out|How did you {figure out the answer|figure the answer out}?
C|O resultado não foi o que eu esperava.|resultado final = outcome|The {outcome|result} was not what I {expected|had expected}.
C|A festa acabou sendo ótima.|acabar sendo = turn out to be|The party turned out {|to be }{great|wonderful|excellent}.
C|O mal-entendido começou com um e-mail.||The misunderstanding {started|began} with an email.
C|Eu não quero encontrar o meu chefe no mercado.|encontrar por acaso = run into|I do not want to run into my boss at the {supermarket|market|grocery store}.
C|Você já deu seguimento ao pedido?|dar seguimento a = follow up on; pedido = request|Have you followed up on the request{| yet}?
C|Ele não quer entregar o telefone.|entregar, passar = hand over|He does not want to {hand over {his|the} phone|hand {his|the} phone over}.
C|Depois do contratempo, ela deu seguimento com uma ligação.|contratempo = setback; dar seguimento = follow up|After the setback, she followed up with a {call|phone call}.
C|O técnico realizou os testes e achou a pane.|realizar = carry out; pane = glitch; técnico = technician|The technician {carried out|did|ran} the tests and found the glitch.
D|Se o investidor não tivesse voltado atrás, o negócio não teria gorado.|voltar atrás = back out; gorar = fall through|{If the investor had not backed out, the deal would not have fallen through|The deal would not have fallen through if the investor had not backed out}.
D|O contrato está sendo redigido por um advogado.|redigir = draw up|The contract is being {drawn up|written} by a lawyer.
D|Nós deveríamos ter averiguado isso antes.|averiguar = look into|We should have looked into {it|this|that} {before|earlier|sooner}.
D|É provável que a greve seja cancelada.|comece com The strike; cancelar = call off|The strike is likely to be {called off|canceled|cancelled}.
D|Ela sugeriu resolver o mal-entendido pessoalmente.|resolver = sort out; pessoalmente = in person|She suggested {sorting out the misunderstanding|sorting the misunderstanding out} in person.
D|Tendo acertado os detalhes, eles assinaram.|comece com Having; acertar detalhes = iron out|Having ironed out the details, they signed.
D|Ele negou ter mencionado o assunto.|mencionar = bring up|He denied {bringing up|having brought up} the {subject|topic}.
D|Já está na hora de ele deixar o cargo.|comece com It is time; deixar o cargo = step down|It is time {|that }he stepped down.
D|A falha que você apontou é séria.|falha, defeito = flaw; apontar = point out|The flaw {that |which |}you pointed out is serious.
D|Eu estou tentando descobrir por que a pane aconteceu.|descobrir, entender = figure out|I am trying to figure out why the glitch {happened|occurred}.
D|Não era o resultado que nós queríamos.|resultado final = outcome|It was not the {outcome|result} {that |which |}we wanted.
D|A estreia foi atrasada por um contratempo.|atrasar = delay|The premiere was delayed {by|because of|due to} a setback.
D|Se você encontrar a Ana, diga oi por mim.|encontrar por acaso = run into|If you run into Ana, say {hi|hello} for me.
D|As negociações acabaram sendo mais difíceis do que nós pensávamos.|acabar sendo = turn out to be|The negotiations turned out to be {harder|more difficult} than we {thought|had thought}.
D|Eu me lembro de ter entregado os documentos.|entregar, passar = hand over|I remember {handing over the documents|handing the documents over|having handed over the documents}.
D|Ele prometeu dar seguimento, mas nunca deu.|dar seguimento = follow up|He promised to follow up, but {he |}never did.
D|A pesquisa foi realizada em doze países.|pesquisa, com perguntas = survey; realizar = carry out|The survey was {carried out|conducted|done} in {twelve} countries.
D|Ninguém sabe se a reunião foi cancelada.|cancelar = call off|{Nobody|No one} knows {if|whether} the meeting was {called off|canceled|cancelled}.
D|Se nós não tivéssemos investigado, não teríamos achado a falha.|investigar = look into it; falha, defeito = flaw|If we had not looked into it, we would not have found the flaw.
D|Não adianta voltar atrás agora.|não adianta = there is no point in|There is no point in backing out now.
E|Me mantenha informado.|manter informado = keep posted|Keep me {posted|informed}.
E|Eu te ligo de volta em dez minutos.||I will call you back in {ten} minutes.
E|Isso não depende de mim.|depender de mim = be up to me|{That|It|This} is not up to me.
E|Quem vai assumir a culpa?|assumir a culpa = take the blame|Who {is going to|will} take the blame?
E|Não me deixe esperando.|deixar esperando = keep someone waiting|Do not keep me waiting.
E|Pode contar comigo.||You can {count|rely} on me.
E|Qual é o prazo?|prazo = deadline|{What|When} is the deadline?
E|Nós estamos atrasados no cronograma.|uma expressão: behind schedule|We are behind schedule.
E|Alguma pergunta?||{Any|Do you have any|Are there any} questions?
E|Um passo de cada vez.||One step at a time.
E|Quem está cuidando disso?|cuidar de, aqui = take care of|Who is taking care of {it|this|that}?
E|Não deixe para depois.|deixar para depois = put off|Do not put it off.
E|Posso deixar isto nas suas mãos?||{Can|May|Could} I leave {this|it} in your hands?
E|Nós temos pouco tempo.|ter pouco, estar curto de = be short of|We are short {of|on} time.
E|O que deu errado?||What {went|has gone} wrong?
E|Não foi de propósito.|de propósito = on purpose|{It was not|I did not do it} on purpose.
E|A reunião demorou mais do que devia.|devia, aqui = it should have|The meeting took longer than it {should have|should have taken|should}.
E|Então nós estamos combinados?|estar combinado, aqui = have a deal|{So do we have a deal|So we have a deal}?
E|Deixe comigo.|deixar com alguém = leave it to|Leave {it|that|this} {to|with} me.
E|Eu não consigo lembrar nenhuma das minhas senhas.|nenhuma das minhas = any of my|I can not remember any of my passwords.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const v=(a,b)=>new RegExp("\\b("+a+")\\b.*\\b"+b.replace(/ /g,"\\b.*\\b")+"\\b");
const W=[
["look-into","averiguar, investigar","look into the problem",v("look|looks|looked|looking","into"),"Não se separa: *look into **it***.","investigar|dar uma olhada em|verificar".split("|")],
["iron-out","acertar (detalhes)","iron out the details",v("iron|irons|ironed|ironing","out"),"*Iron* é o ferro de passar: tira as rugas do plano.","acertar os detalhes|aparar as arestas".split("|")],
["follow-up","dar seguimento","follow up with a call",v("follow|follows|followed|following","up"),"A algo: *follow up **on** the request*.","dar sequência|acompanhar".split("|")],
["fall-through","não dar certo, gorar","the deal fell through",v("fall|falls|fell|fallen|falling","through"),"Quem cai é o plano: não se diz *I fell through*.","gorar|ir por água abaixo|dar errado|fracassar".split("|")],
["sort-out","resolver, acertar","sort out the mess",v("sort|sorts|sorted|sorting","out"),"","arrumar|solucionar|dar um jeito em".split("|")],
["carry-out","realizar, executar","carry out a plan",v("carry|carries|carried|carrying","out"),"","pôr em prática|fazer|cumprir".split("|")],
["draw-up","redigir, montar (documento)","draw up a contract",v("draw|draws|drew|drawn|drawing","up"),"É para contrato, plano e lista.","elaborar|preparar|escrever".split("|")],
["call-off","cancelar","call off the meeting",v("call|calls|called|calling","off")],
["back-out","voltar atrás, desistir","back out of the deal",v("back|backs|backed|backing","out"),"De algo: *back out **of** the deal*.","desistir|pular fora|dar para trás".split("|")],
["step-down","deixar o cargo","step down as director",v("step|steps|stepped|stepping","down"),"","renunciar|sair do cargo".split("|")],
["bring-up","mencionar, puxar o assunto","bring up a subject",v("bring|brings|brought|bringing","up"),"","puxar o assunto|tocar no assunto|trazer à tona|levantar".split("|")],
["point-out","apontar, mostrar","point out a mistake",v("point|points|pointed|pointing","out"),"Só *point* é apontar com o dedo.","chamar a atenção para|assinalar".split("|")],
["figure-out","descobrir, entender","figure out the answer",v("figure|figures|figured|figuring","out"),"É descobrir pensando.","sacar|resolver|desvendar".split("|")],
["turn-out","acabar sendo","turn out to be true",v("turn|turns|turned|turning","out"),"É o que se descobre no fim.","revelar-se|no fim ser".split("|")],
["run-into","encontrar por acaso","run into an old friend",v("run|runs|ran|running","into"),"Não se separa: *run into **him***.","dar de cara com|topar com|esbarrar em".split("|")],
["hand-over","entregar, passar","hand over the keys",v("hand|hands|handed|handing","over"),"","passar adiante|ceder".split("|")],
["glitch","pane, falha técnica","a computer glitch",/\bglitch(es)?\b/,"É pequena e passageira.","falha|defeito passageiro|bug".split("|")],
["setback","contratempo","a small setback",/\bsetbacks?\b/,"É o que faz o plano andar para trás.","revés|imprevisto".split("|")],
["outcome","resultado final","the outcome of the game",/\boutcomes?\b/,"","desfecho|resultado".split("|")],
["negotiation","negociação","a long negotiation",/\bnegotiations?\b/],
["investor","investidor","look for investors",/\binvestors?\b/],
["misunderstanding","mal-entendido","clear up a misunderstanding",/\bmisunderstandings?\b/],
["strike","greve","go on strike",/\bstrikes?\b/,"Estar em greve é *be **on** strike*.","paralisação".split("|")],
["flaw","falha, defeito","a flaw in the plan",/\bflaws?\b/,"É o defeito que já veio no plano ou na coisa.","imperfeição|erro".split("|")],
["premiere","estreia","the premiere of the movie",/\bpremieres?\b/,"É a primeira vez de um filme ou peça."]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","*The deal fell through, so they called off the party.* O que houve?",["O negócio gorou, e não teve festa.","O negócio caiu do céu, e teve festa.","Ligaram para a festa e fecharam negócio."],0,"*Fall through* é não dar certo. *Call off* é cancelar. No trabalho, estes verbos aparecem todo dia. Errar neste passo não conta."]}],
[{h:"Começar"},{r:[["*draw up*","redigir, montar um plano"],["*carry out*","executar"],["*look into*","averiguar"]]},
 {h:"No caminho"},{r:[["*bring up*","puxar um assunto"],["*point out*","mostrar um erro"],["*sort out*, *iron out*","resolver, acertar os detalhes"]]},
 {h:"Terminar mal"},{r:[["*fall through*","gorar"],["*back out*","voltar atrás"],["*call off*","cancelar"]]},
 {q:["d1","*He backed out at the last minute.* Ele…",["saiu pelos fundos","desistiu na última hora"],1,"*Back out* é voltar atrás num combinado."]},
 {q:["d2","*It turned out to be a dog.* No começo…",["ninguém sabia o que era","todos sabiam que era um cachorro"],0,"*Turn out* é o que se descobre no fim."]}],
[{h:"Estes abrem: a coisa entra no meio"},{r:[["com nome","call off **the meeting** ou call **the meeting** off"],["com *it*","call **it** off, sort **it** out, hand **them** over"]]},
 {h:"Estes não abrem"},{r:[["*look into*","I will look into **it**."],["*run into*","I ran into **her**."],["*follow up on*","Follow up on **it**."],["*back out of*","He backed out of **it**."]]},
 {h:"Estes não levam nada depois"},{r:[["sozinhos","The plan **fell through**. She **stepped down**."]]}],
[{r:[["*Call **it** off.*","Não *Call off it*.","*It*, *them* e *him* ficam no meio."],["*look into **it***","Não *look it into*.","*Into* sempre vem antes da coisa."],["*The deal **fell through**.*","Não *They fell through the deal*.","Quem cai é o negócio."],["*It **turned out** that she knew.*","Não *It turned that*.","Sem o *out*, *turn* é só virar."]]}],
[],
[{r:[["Resolva isso.","*Sort **it** out.*"],["Vou averiguar.","*I’ll look into **it**.*"],["Não deu certo.","*It fell through.*"],["No fim…","*It turned out that…*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"phrwork",q:"“O negócio não deu certo.” Complete:",f:"The deal ___.",o:["fell through","fell over","fell off"],a:0,why:"Um plano que não dá certo *falls through*."},
{p:"phrwork",q:"“Ela puxou esse assunto na reunião.” Complete:",f:"She ___ that subject in the meeting.",o:["pulled up","brought up","picked up"],a:1,why:"Puxar um assunto é *bring up*."},
{p:"phrsplit",q:"“A reunião? Eles cancelaram.” Complete:",f:"The meeting? They ___.",o:["called off it","called off","called it off"],a:2,why:"Com *it*, a coisa fica no meio: *called it off*."},
{p:"phrsplit",q:"“Entregue-as.” As chaves. Complete:",f:"___",o:["Hand them over.","Hand over them.","Them hand over."],a:0,why:"*Them* fica no meio: *hand them over*."},
{p:"phrstay",q:"“Nós vamos averiguar isso.” Complete:",f:"We will ___.",o:["look it into","look into it","look into"],a:1,why:"*Look into* não se separa: *look into it*."},
{p:"phrstay",q:"“Eu dei de cara com ela no trem.” Complete:",f:"I ___ on the train.",o:["ran her into","ran into her","ran over her"],a:1,why:"*Run into* não se separa. *Ran over her* seria atropelar!"}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
phrwork|O plano gorou no último minuto.|gorar = fall through|The plan fell through at the last {minute|moment}.
phrwork|O chefe realizou a pesquisa sozinho.|pesquisa, com perguntas = survey; realizar = carry out|The boss {carried out|conducted|did} the survey {alone|by himself|on his own}.
phrwork|No fim, o gato era do vizinho.|comece com It; no fim se viu que = turn out|It turned out {|that }the cat was {the neighbor's|my neighbor's|our neighbor's}.
phrwork|O rei não quer deixar o cargo.|deixar o cargo = step down|The king does not want to step down.
phrsplit|Está quebrado? Eu resolvo.|resolver = sort out; use it|Is it broken? I will sort it out.
phrsplit|O casamento? Eles cancelaram ontem.|cancelar = call off; use it|The wedding? They called it off yesterday.
phrsplit|A resposta? Eu descobri sozinho.|descobrir, entender = figure out; use it|The answer? I figured it out {by myself|on my own|alone|myself}.
phrsplit|As chaves? Ela as entregou hoje.|entregar = hand over; use them|The keys? She handed them over today.
phrstay|O barulho? O dono vai averiguar.|averiguar = look into; use it|The noise? The owner {will|is going to} look into it.
phrstay|Eu encontrei eles no aeroporto, por acaso.|encontrar por acaso = run into|I ran into them at the airport.
phrstay|Eu dei seguimento a isso ontem.|dar seguimento a = follow up on; isso = it|I followed up on it yesterday.
phrstay|Ele prometeu, mas voltou atrás.|voltar atrás em algo = back out of it|He promised, but he backed out of it.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|phrsplit|Eles cancelaram.|They called it off.|They called his office.|They cooled it off.|As três palavras grudam: “cól-dit-óf”.
L|O casamento gorou.|gorar = fall through|The wedding fell through.#*Through* tem o *th* de *think* e rima com *you*.
T|w:draw-up|A nossa filha queria um cachorro, então nós redigimos um contrato. Ela ia passear com ele todo dia, dar comida e recolher a sujeira. Ela assinou com lápis roxo. Isso foi há três anos. Hoje de manhã, na chuva, eu estava na rua com um saquinho na mão, e o cachorro me olhava com pena. Eu li o contrato outra vez. Ninguém anotou por quanto tempo valia.|Our daughter wanted a dog, so we drew up a contract. She would walk him every day, feed him, and clean up after him. She signed it with a purple pencil. That was three years ago. This morning, in the rain, I was out on the street with a little bag in my hand, and the dog was looking at me as if he felt sorry for me. I read the contract again. We had forgotten to say how long it would last.|Who takes care of the dog now?|The parent who is speaking.|The daughter, every day.|A neighbor with a bag.|É a pessoa que fala que está na rua, na chuva, com o saquinho.
L|No fim, era mentira.|comece com It; mentira = a lie|It turned out to be a lie.#*Turned out* gruda: “târn-dáut”.
T|w:look-into|Na primeira vez que eu liguei, um homem disse: “Vamos averiguar.” Na segunda, uma mulher disse: “Já estamos averiguando.” Na terceira, eles me pediram para avaliar o atendimento. Então escrevi uma carta, à mão, para o dono da empresa, e contei que a minha avó de noventa anos subia seis andares por causa daquele elevador. Ele apareceu no dia seguinte, com uma caixa de ferramentas.|The first time I called, a man said, “We will look into it.” The second time, a woman said, “We are looking into it.” The third time, they asked me to give the service a score. So I wrote a letter, by hand, to the owner of the company, and I told him that my ninety-year-old grandmother was climbing six floors because of that elevator. He showed up the next day, with a box of tools.|What finally worked?|A personal letter to the right person.|A bad score for the service.|A third phone call.|Só depois da carta escrita à mão é que o dono apareceu, com as ferramentas.
L|Eu dei de cara com ela ontem.|dar de cara com = run into|I ran into her yesterday.#*Into her* perde o *h*: “ín-tu-âr”.
H|w:back-out|Ele voltou atrás.|He backed out.|He baked it.|He packed up.|*Backed out*: o *ed* soa como *t*, “bék-táut”.
T|w:run-into|Eu dei de cara com o valentão da minha escola na semana passada. Ele me empurrava na escada quando eu tinha onze anos. Eu ensaiei o que diria a ele durante vinte e cinco anos. Aí ele entrou na sala, de jaleco branco, sorriu e disse: “Abra bem a boca.” Não achei que era o momento. Preciso admitir uma coisa: ele tem a mão muito leve.|I ran into the bully from my school last week. He used to push me on the stairs when I was eleven. For twenty-five years, I practiced what I would say to him. Then he walked into the room in a white coat, smiled, and said, “Open wide, please.” I did not think that it was the right moment. I have to admit one thing: he has very gentle hands.|What does the bully do now?|He is a dentist.|He is a teacher.|He is a cook.|Jaleco branco e *Open wide, please*: é o dentista.
L|Resolva isso até sexta.|resolver = sort out; isso = it|Sort it out by Friday.#*Sort it out* vira uma palavra só: “sórdidáut”.
T|w:call-off|O tempo no dia do nosso casamento estava tão ruim que o padre ligou para perguntar se nós íamos cancelar. A tenda tinha voado para dentro do lago. O bolo chegou em dois pedaços. A minha mãe chorava, e a dele também. Aí faltou luz, alguém achou um violão, e todos dançaram descalços na cozinha até as três. A gente já foi a casamentos perfeitos. Ninguém se lembra de nenhum.|The weather on our wedding day was so bad that people called to ask if we were going to call it off. The tent had flown into the lake. The cake arrived in two pieces. My mother was crying, and so was his. Then the power went out, somebody found a guitar, and everybody danced in the kitchen without shoes until three. We have been to perfect weddings since then. Nobody remembers any of them.|How does the speaker feel about that day?|The problems made it special.|They should have waited for the sun.|The guests ruined it.|*Perfect weddings… Nobody remembers any of them.* O deles, todo mundo lembra.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Things That Are Not in the Computer",art:"s40",news:[["theater","teatro"],["plant","planta"],["notebook","caderno"],["drawer","gaveta"],["roof","telhado"],["baker","padeiro"],["flour","farinha"],["stage","palco"],["clap","bater palmas"]],
G:`nadia=nome da nova diretora|oduya=sobrenome do antigo diretor|benny=nome do padeiro|lund=sobrenome de uma investidora|clapped=clap:bater palmas|director=diretor|thirty-two=trinta e dois|stepping=step down: deixar o cargo|cover=capa|computer=computador|drawn=draw up: montar|ninety=noventa|colors=color:cor|company=empresa|system=sistema|whole=inteiro|1=número um|1979=ano de 1979|4=número quatro|6=número seis|9=número nove|10=número dez|onto=para cima de|deep=fundo|breath=respiração|sorting=sort out: resolver|anybody=alguém|terrible=péssimo|enjoyed=enjoy:gostar de|sign=assinar|watered=water:regar|dead=morto|except=menos, exceto|line=linha|pen=caneta|smelled=smell:cheirar|singer=cantor|singers=singer:cantor|folded=fold:dobrar|wall=parede|own=próprio`,
text:[
[["On her first day as director of the theater, Nadia ran into the old director in the elevator. He was carrying a plant.","No primeiro dia como diretora do teatro, Nadia deu de cara com o antigo diretor no elevador. Ele carregava uma planta."],["“You must be the new me,” said Mr. Oduya.","“Você deve ser o novo eu”, disse o senhor Oduya."],["He had run the place for thirty-two years, and he was stepping down that afternoon.","Ele tinha dirigido o lugar por trinta e dois anos e deixava o cargo naquela tarde."]],
[["He handed over three things: the keys, the plant, and a small red notebook.","Ele entregou três coisas: as chaves, a planta e um caderninho vermelho."],["On the cover, he had written: “Things that are not in the computer.”","Na capa, ele tinha escrito: “Coisas que não estão no computador.”"],["Nadia had already drawn up a plan with ninety pages and six colors.","Nadia já tinha montado um plano com noventa páginas e seis cores."],["She thanked him, put the notebook in a drawer and forgot about it.","Ela agradeceu, pôs o caderno numa gaveta e se esqueceu dele."]],
[["For a month, everything went well. Then came the night of the premiere.","Por um mês, tudo correu bem. Aí veio a noite da estreia."],["Two investors were there, and they had almost decided to pay for a new roof.","Havia dois investidores lá, e eles tinham quase decidido pagar um telhado novo."],["The singers were ready, the street was full of cars, and there was not one empty chair.","Os cantores estavam prontos, a rua estava cheia de carros, e não havia uma cadeira vazia."],["At ten to eight, every light in the building went out.","Às dez para as oito, todas as luzes do prédio se apagaram."]],
[["Nadia called the company that had put in the new system.","Nadia ligou para a empresa que tinha instalado o sistema novo."],["“It is just a glitch,” said a young man. “Somebody will look into it on Monday, before lunch.”","“É só uma pane”, disse um rapaz. “Alguém vai dar uma olhada na segunda-feira, antes do almoço.”"],["In the dark, one of the investors stood up and started to look for his coat.","No escuro, um dos investidores se levantou e começou a procurar o casaco."]],
[["Nadia ran to her office to call the whole thing off.","Nadia correu para a sala dela para cancelar tudo."],["Looking for a phone number, she opened the drawer, and there was the notebook.","Procurando um número de telefone, ela abriu a gaveta, e lá estava o caderno."],["It looked older than she remembered, and it smelled of coffee.","Parecia mais velho do que ela lembrava, e cheirava a café."],["She read it by the light of her phone.","Ela leu com a luz do celular."]],
[["“Page 1. When the lights go out, do not call the company. Call Benny, the baker across the street. He put in the first lights in 1979, with his own hands. Do not bring up his brother.”","“Página 1. Quando as luzes se apagarem, não ligue para a empresa. Ligue para o Benny, o padeiro do outro lado da rua. Foi ele que instalou as primeiras luzes, em 1979, com as próprias mãos. Não puxe o assunto do irmão dele.”"],["“Page 4. Mrs. Lund is not angry. That is just her face.”","“Página 4. A senhora Lund não está brava. É só a cara dela.”"],["“Page 6. The singer in the hat always says that he is sick. He is not.”","“Página 6. O cantor de chapéu sempre diz que está doente. Não está.”"],["“Page 9. People do not leave because something goes wrong. They leave because nobody tells them anything.”","“Página 9. As pessoas não vão embora porque algo deu errado. Vão embora porque ninguém conta nada a elas.”"]],
[["Benny came in four minutes, white with flour, and Nadia did not ask about his brother.","Benny chegou em quatro minutos, branco de farinha, e Nadia não perguntou do irmão."],["She walked onto the dark stage and took a deep breath.","Ela subiu ao palco escuro e respirou fundo."],["“Good evening,” she said. “We have a problem, and a baker is sorting it out.”","“Boa noite”, ela disse. “Nós temos um problema, e um padeiro está resolvendo.”"],["Everybody laughed, and the man with the coat sat down again.","Todo mundo riu, e o homem do casaco se sentou de novo."],["When the lights came back, people clapped for Benny before anybody had sung a word.","Quando as luzes voltaram, as pessoas aplaudiram o Benny antes que alguém tivesse cantado uma palavra."]],
[["After the show, Mrs. Lund walked up to Nadia, and her face was terrible.","Depois do espetáculo, a senhora Lund foi até Nadia, e a cara dela era péssima."],["“I have never enjoyed a setback so much,” she said. “Where do I sign?”","“Eu nunca gostei tanto de um contratempo”, ela disse. “Onde eu assino?”"]],
[["The next day, Nadia watered the plant, which was almost dead.","No dia seguinte, Nadia regou a planta, que estava quase morta."],["She took the plan with six colors off the wall, and she folded it.","Ela tirou da parede o plano de seis cores e o dobrou."],["Then she turned to the last page of the notebook.","Depois foi até a última página do caderno."],["It was empty, except for one line: “One day, you will hand this over to somebody with a very good plan. Your turn.”","Estava vazia, menos por uma linha: “Um dia, você vai entregar isto a alguém com um plano muito bom. É a sua vez.”"],["Nadia thought for a while. Then she took a pen and wrote: “Page 10. Always read the notebook first.”","Nadia pensou um pouco. Depois pegou uma caneta e escreveu: “Página 10. Leia sempre o caderno primeiro.”"]]],
ask:[
{q:"Why did Nadia put the notebook in a drawer?",o:["She trusted her own plan more.","Mr. Oduya asked her to hide it.","She wanted to read it at home."],p:"w:draw-up",why:"Ela já tinha *a plan with ninety pages and six colors* e se esqueceu do caderno."},
{q:"Why did the man with the coat sit down again?",o:["Nadia had told people the truth.","The lights had come back.","He could not find his coat."],p:"w:sort-out",why:"É a página 9: as pessoas vão embora quando ninguém conta nada a elas. As luzes só voltaram depois."},
{q:"What did Mrs. Lund decide in the end?",o:["To pay for the new roof.","To complain about the show.","To leave the theater early."],p:"w:turn-out",why:"*Where do I sign?* A cara dela era péssima, mas isso é só a cara dela."}],
write:{q:"What did Mr. Oduya hand over to Nadia?",start:"He",pt:"Ele entregou as chaves, uma planta e um caderno.",nota:"",en:"{He|Mr. Oduya} {handed over|gave her|gave Nadia|handed her|handed Nadia} {the|his|some} keys, {a|the} plant{,|} and {a|the} {|small |red |small red }notebook."},
free:{pt:"Conte um plano seu que não deu certo, ou um problema que você resolveu.",min:3,max:6,points:[["um verbo que abre, com *it* ou nome"," (?:sort(?:ed)?|call(?:ed)?|figur(?:e|ed)|carr(?:y|ied)|draw|drew|hand(?:ed)?|iron(?:ed)?|point(?:ed)?|br(?:ing|ought)) (?:\\w+ ){0,3}(?:out|off|up|over) ","I sorted it out in one day."],["*fell through*, *turned out* ou *backed out*"," (?:f[ea]ll(?:en)? through|turn(?:ed)? out|back(?:ed)? out|stepp?(?:ed)? down) ","The plan fell through."],["uma palavra da unidade: *setback*, *glitch*, *outcome*, *flaw*…"," (?:setbacks?|glitch(?:es)?|outcomes?|flaws?|misunderstandings?|negotiations?|investors?|strike|premiere) ","It was only a small setback."]],model:"Last year, we planned a big party for my father. We drew up a list and called all his friends. Then there was a setback: the hall fell through, and I almost called it off. My sister sorted it out: we did it on the street. It turned out to be the best party of his life."}};

/* ---------- regras desta unidade no corretor ---------- */
const OB="(?:me|you|him|her|it|us|them|this|that)";
const TUTOR={
verbs:"iron sort step/stepped/stepped/stepping point figure carry hand draw/drew/drawn back investigate practice",
find:{phrsplit:new RegExp(" (?:sort\\w*|call\\w*|figur\\w+|hand\\w*|carr\\w+|dr[ae]w\\w*|iron\\w*|br[io]\\w+|point\\w*) (?:it|them|this|that|everything) (?:off|out|over|up) "),phrstay:/ (?:look\w* into|r[au]n\w* into|follow\w* up|back\w* out) /,phrwork:/ (?:fell through|fallen through|fall through|step\w* down|turn\w* out|carr\w+ out|dr[ae]w\w* up|call\w* off|sort\w* out|iron\w* out|br[io]\w+ up|point\w* out|figur\w+ out|hand\w* over) | call\w* the \w+ off /},
rules:[
[/ how (?:this|it) work /,"s3","*This* e *it* pedem *-s* no verbo: *how it **works***."],
[new RegExp(" (?:sort\\w*|figur\\w+|carr\\w+|iron\\w*|point\\w*) out "+OB+" "),"phrsplit","*It*, *this* e *them* ficam no meio: *sort **it** out*."],
[new RegExp(" call\\w* off "+OB+" | hand\\w* over "+OB+" | (?:dr[ae]w\\w*|br[io]\\w+) up "+OB+" (?!subject|topic|list)"),"phrsplit","*It* e *them* ficam no meio: *call **it** off*, *hand **them** over*."],
[new RegExp(" (?:look\\w*|r[au]n\\w*) "+OB+" (?:father |dad )?into "),"phrstay","Este não se separa: *look into **it***, *run into **her***."],
[new RegExp(" follow\\w* "+OB+" up | back\\w* "+OB+" out "),"phrstay","Este não se separa: *follow up on **it***, *back out of **it***."],
[/ look\w* (?:in|inside|on|over|at|for|after|up|the case|this|it|that) /,"phrstay","Averiguar é *look **into***.",/ look\w* into /],
[/ r[au]n\w* (?:in|on|over|to|with|across|at|up) /,"phrstay","Encontrar por acaso é *run **into***. *Run over* é atropelar!",/ r[au]n\w* into /],
[/ follow\w* (?!up )(?:the |with |on |it |this |that |an |a |to )?/,"phrstay","Dar seguimento é *follow **up***. *Follow* sozinho é seguir alguém.",/ follow\w* up /],
[/ follow\w* up (?:the|of|to|in|it|with it) /,"phrstay","Dar seguimento **a algo** é *follow up **on***.",/ follow\w* up on /],
[/ back\w* (?!out )(?:off|up|down|away|now|over|in) /,"phrstay","Voltar atrás num combinado é *back **out***.",/ back\w* out /],
[/ (?:gave|give|gives|quit|desisted|went|go|turned|came) (?:up|back|behind|off) /,"w:back-out","Aqui o verbo é *back out*: voltar atrás num combinado.",/ back\w* out /],
[/ f[ea]ll\w* (?:down|off|out|over|apart|by|under|in|across) /,"phrwork","O plano que não dá certo *falls **through***.",/ f[ea]ll\w* through /],
[/ (?:did not|does not|has not|do not) (?:work|works|worked|happen|go)(?: out| well)? /,"phrwork","A ideia está certa. Aqui o treino é *fall through*, não dar certo.",/ f[ea]ll\w* through /],
[/ call\w* (?:out|of|up|over|in|down|the strike|the meeting|it now) /,"phrwork","Cancelar é *call **off***.",/ (?:call\w* off|call\w* (?:the \w+|it) off) /],
[/ (?:made|make|wrote|write|did|do) (?:up )?(?:the contract|this list|a new plan) /,"phrwork","Montar um plano ou contrato é *draw **up***.",/ dr[ae]w\w* up /],
[/ dr[ae]w\w* (?!up )(?:out |on |down )?(?:the |this |a |by )/,"phrwork","Sem o *up*, *draw* é desenhar. Redigir é *draw **up***.",/ (?:dr[ae]w\w* up|dr[ae]w\w* the \w+ up) /],
[/ step\w* (?:off|out|back|away|up) /,"phrwork","Deixar o cargo é *step **down***.",/ step\w* down /],
[/ (?:leave|left|leaves|quit|exit) (?:the |his |her )?(?:position|post|office|charge|cargo|job|director) /,"phrwork","Deixar o cargo é *step down*, e basta.",/ step\w* down /],
[/ turn\w* (?!out )(?:to |that |into |great |up |it |she |on )/,"phrwork","O que se descobre no fim é *turn **out***.",/ turn\w* out /],
[/ turn\w* out (?:being|be) /,"phrwork","É *turn out **to be***.",/ turn\w* out to be /],
[/ (?:ended up|finished|in the end|at the end|finally) /,"phrwork","A ideia está certa. Aqui o treino é *turn out*.",/ turn\w* out /],
[/ carr\w+ (?!out |the \w+ out )/,"phrwork","Sem o *out*, *carry* é carregar. Realizar é *carry **out***.",/ carr\w+ (?:out|the \w+ out) /],
[/ (?:realize|realized|realizes|executed|execute) /,"phrwork","*Realize* é perceber. Realizar é *carry **out***.",/ carr\w+ out /],
[/ sort\w* (?!out |this out |it out |the \w+ out |this \w+ out )/,"phrwork","Faltou o *out*: *sort it **out***.",/ sort\w* /],
[/ iron\w* (?!out |everything out )/,"phrwork","Sem o *out*, *iron* é passar roupa. Acertar é *iron **out***.",/ iron\w* /],
[/ point\w* (?!out |a flaw out|my \w+ out|one thing out|something out)/,"phrwork","Só *point* é apontar com o dedo. Mostrar um erro é *point **out***.",/ point\w* out /],
[/ figur\w+ (?!out |the \w+ out |it out )/,"phrwork","Faltou o *out*: *figure **out** the answer*.",/ figur\w+ /],
[/ (?:discover|discovered|discovers) /,"phrwork","A ideia está certa. Descobrir pensando é *figure out*.",/ figur\w+ (?:out|it) /],
[/ br[io]\w+ (?!up |the \w+ up |(?:that|this) (?:\w+ )?up )(?:out |on |in |the |that |this )/,"phrwork","Puxar um assunto é *bring **up***.",/ br[io]\w+ .*up /],
[/ (?:pull|pulled|pushed|push|touch|touched) (?:up |in |on )?(?:that|this|the) /,"w:bring-up","Puxar um assunto é *bring up*.",/ br[io]\w+ /],
[/ hand\w* (?!over |the \w+ over |them over |his phone over |the money over )/,"phrwork","Faltou o *over*: *hand **over** the keys*.",/ hand\w* /],
[/ (?:make|makes|made|do|did|are|in) (?:in )?(?:a )?strike /,"w:strike","Fazer greve é *go **on** strike*, e estar em greve é *be **on** strike*.",/ on strike /],
[/ (?:last|take) (?:for )?one weeks /,"plur","É uma só: *one week*."]
],
friend:`glitch|panic|A pane é *glitch*.
glitch|crash|*Crash* é quando tudo trava de vez. A pane pequena é *glitch*.
outcome|income|*Income* é a renda. O resultado final é *outcome*.
investors|inventors|*Inventors* são inventores. Quem põe dinheiro é *investor*.
investor|inventor|*Inventor* é quem inventa. Quem põe dinheiro é *investor*.
flaw|fail|*Fail* é fracassar. O defeito é *flaw*.
flaw|fault|*Fault* é culpa de alguém. O defeito do plano é *flaw*.
flaw|floor|*Floor* é o chão. O defeito é *flaw*.
setback|accident|*Accident* é o acidente. O contratempo é *setback*.
strike|stroke|*Stroke* é o derrame. A greve é *strike*.
premiere|debut|*Debut* é a estreia de uma pessoa. A do filme ou da peça é *premiere*.
premiere|premium|*Premium* é o que tem mais qualidade. A estreia é *premiere*.
negotiation|negotiate|*Negotiate* é o verbo. A negociação é *negotiation*.
negotiations|business|*Business* é negócio, empresa. A negociação é *negotiation*.
misunderstanding|misunderstand|*Misunderstand* é o verbo entender mal. O mal-entendido é *misunderstanding*.`,
same:`called it off yesterday => canceled it yesterday`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"40",title:"Verbos do trabalho",sub:"look into, sort out, fall through",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
