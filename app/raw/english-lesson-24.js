/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 24: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Se eu tivesse estudado medicina, hoje eu seria médico.|medicina = medicine|If I had studied medicine, I would be a doctor {today|now}.
A|Se ela tivesse aceitado o emprego, estaria morando no Canadá.|aceitar = accept|If she had {accepted|taken} the job, she would be living in Canada.
A|Se nós não tivéssemos perdido o voo, estaríamos na praia agora.||If we had not missed {the|our} flight, we would be {at|on} the beach {now|right now}.
A|Se eu fosse mais responsável, não teria esquecido.|você é assim até hoje|If I {were|was} more responsible, I would not have forgotten.
A|Se ele tivesse coragem, teria se candidatado.|ele não tem coragem, nem hoje; se candidatar = apply|If he {had {|the }courage|were {brave|courageous}}, he would have applied.
A|Se eu tivesse ganhado na loteria, não estaria aqui.||If I had won the lottery, I would not be here{| now| today}.
A|Se você falasse inglês fluente, teria conseguido a vaga.|conseguir a vaga = get the job|If you {spoke fluent English|spoke English fluently|were fluent in English}, you would have gotten the {job|position}.
A|Se ela não tivesse recusado a bolsa, estaria na faculdade.|recusar = reject; bolsa de estudos = scholarship|If she had not {rejected|turned down|refused|declined} the scholarship, she would be {in|at} college.
A|Se nós fôssemos ricos, teríamos comprado aquela casa.|rico = wealthy|If we were {wealthy|rich}, we would have bought that house.
A|Eles ainda estariam casados se tivessem conversado mais.|conversar = talk|They would still be married if they had talked more{| to each other}.
A|Onde você estaria se não tivesse se mudado?||Where would you be if you had not moved?
A|Se ao menos eu tivesse aceitado!|se ao menos = if only|If only I had accepted{| it}!
A|Se ao menos ele fosse mais independente!|se ao menos = if only|If only he {were|was} more independent!
A|Se ao menos eu tivesse tido essa oportunidade!|oportunidade = opportunity|If only I had had {that|this} opportunity!
A|Eu seria advogado se tivesse terminado a faculdade.|advogado = lawyer; faculdade = college|I would be a lawyer if I had {finished|completed|graduated from} college.
A|Você estaria com fome se não tivesse almoçado.||You would be hungry if you had not {had|eaten} lunch.
A|Se ele não fosse tão orgulhoso, teria pedido ajuda.|orgulhoso = proud|If he {were|was} not so proud, he would have asked for help.
A|Se eu não tivesse me divorciado, não seria tão independente.|me divorciar = get divorced|If I had not {gotten {divorced|a divorce}|divorced}, I would not be {so|this|as} independent.
A|O que você seria se não fosse engenheiro?||What would you be if you were not an engineer?
A|Se ela tivesse se formado, seria arquiteta hoje.|se formar = graduate|If she had graduated, she would be an architect {today|now}.
B|Ela é solteira.||She is single.
B|Meu pai é piloto.||My {father|dad} is a pilot.
B|Ele nasceu em uma família pobre.||He {was born {into|in|to}|comes from} a poor family.
B|Você é fluente em inglês?||Are you fluent in English?
B|Eu tenho um diploma em história.|diploma de faculdade = degree|I have a {degree in history|history degree}.
B|Os cientistas estavam errados.||The scientists were wrong.
B|Qual é a sua profissão?||What is your {profession|occupation|job}?
B|Eles não são ricos.||They are not {wealthy|rich}.
B|Eu me sinto sozinho à noite.|sozinho, de solidão = lonely|I feel {lonely|alone} at night.
B|Eles vão se divorciar.||They are {getting|going to get} {divorced|a divorce}.
B|Corra, senão você vai se atrasar.|senão = otherwise|{Hurry|Hurry up|Run}, {otherwise|or|or else} you {will|are going to} be late.
B|Eu preciso de um advogado.||I need {a lawyer|an attorney}.
B|Quem é o arquiteto?||Who is the architect?
B|Ela ganhou uma bolsa.||She {won|got|received|was given} a scholarship.
B|Quando você se formou?||When did you {graduate|finish college}?
B|Você já se candidatou a uma vaga?|já, na vida = ever; vaga = job|Have you {ever |already |}applied {for|to} {a {job|position}|any {jobs|job}}?
B|É uma ótima oportunidade.||{It|This} is a great {opportunity|chance}.
B|Eles rejeitaram a nossa ideia.||They {rejected|have rejected|turned down} our idea.
B|É preciso coragem para mudar.|é preciso, aqui = it takes|{It takes|You need} courage to change.
B|Seja responsável!||Be responsible!
C|Para ter sucesso, você precisa trabalhar muito.|ter sucesso = succeed|{To succeed|In order to succeed|To be successful}, you {need to|have to|must} work {hard|a lot}.
C|Muitos engenheiros aceitam empregos no exterior.||Many engineers {accept|take} jobs abroad.
C|O piloto é solteiro, e a irmã dele é divorciada.||The pilot is single, and his sister is divorced.
C|A cientista rejeitou o prêmio.||The scientist {rejected|refused|turned down|declined} the {prize|award}.
C|Ela é uma advogada independente.||She is an independent {lawyer|attorney}.
C|Nenhuma profissão é fácil.||{No profession is easy|There is no easy profession}.
C|Eu me sentia sozinha na faculdade.||I {felt|used to feel} {lonely|alone} {in|at} college.
C|Sem a bolsa, ela não teria se formado.||{Without the scholarship, she would not have graduated|She would not have graduated without the scholarship}.
C|Eu não preciso de um diploma para ter sucesso.||I do not need a degree {|in order }to {succeed|be successful}.
C|O engenheiro se candidatou ao emprego.||The engineer {applied|has applied} {for|to} the job.
C|Não perca esta oportunidade.||Do not {miss|lose} this {opportunity|chance}.
C|Os pais dela são pobres, mas responsáveis.||Her parents are poor{|,} but {|they are }responsible.
C|O arquiteto é rico e solteiro.||The architect is {wealthy|rich} and single.
C|Leve um casaco, senão você vai ficar com frio.||Take a coat, {otherwise|or|or else} you {will|are going to} {be|get|feel} cold.
C|O piloto é fluente em três línguas.||The pilot {is fluent in|speaks} three languages{| fluently}.
C|Os cientistas têm uma profissão solitária.|solitário, de solidão = lonely|{Scientists|The scientists} have a lonely profession.
C|Ele é pobre, mas tem coragem.||He is poor, but he {has courage|is brave|is courageous}.
C|Termine a faculdade, senão você não vai ter um diploma.||Finish college, {otherwise|or|or else} you {will not {have|get}|are not going to {have|get}} a degree.
C|Você acha que ele vai conseguir?|conseguir, aqui = succeed|Do you think {|that }he {will|is going to} {succeed|make it}?
C|Se ela fosse pobre, teria aceitado o dinheiro.|ela não é pobre|If she {were|was} poor, she would have {accepted|taken} the money.
D|Eu queria ser fluente em inglês.|queria, aqui = I wish|I wish {|that }I {{were|was} fluent in English|spoke {fluent English|English fluently}}.
D|Embora ele seja rico, ele se sente sozinho.||{Although|Even though|Though} he is {wealthy|rich}, he feels {lonely|alone}.
D|A mulher que recusou o emprego é arquiteta.||The woman {who|that} {rejected|turned down|refused|declined} the job is an architect.
D|Você sabe se ela é solteira?||Do you know {if|whether} she is single?
D|Ela perguntou qual era a minha profissão.||She asked {|me }what my {profession|occupation|job} was.
D|Meu tio trabalha como piloto há vinte anos.||My uncle has {worked|been working} as a pilot for twenty years.
D|Você deveria ter se candidatado.||You should have applied{| for it}.
D|Ele é o cientista cujo livro ficou famoso.||He is the scientist whose book became famous.
D|Se eu conseguir a bolsa, vou me mudar.||If I get the scholarship, I {will|am going to} move.
D|Ela é responsável por duas equipes.|responsável por = responsible for|She is {responsible for|in charge of} two teams.
D|Quantos engenheiros trabalham aqui?||How many engineers work here?
D|Eu já tinha me formado quando nós nos conhecemos.||I had already graduated {when|by the time} we met.
D|O advogado disse que nós podíamos aceitar.||The lawyer said {that |}we could accept{| it}.
D|Ela costumava ser pobre.||She used to be poor.
D|Os meus pais se divorciaram em 2010.||My parents {got {divorced|a divorce}|divorced} in 2010.
D|Fale baixo, senão o bebê vai acordar.|falar baixo = speak quietly|{Speak|Talk} {quietly|softly|low}, {otherwise|or|or else} the baby {will|is going to} wake up.
D|Foi a melhor oportunidade da minha vida.||It was the {best|greatest} {opportunity|chance} of my life.
D|Você tem coragem suficiente para recomeçar?|recomeçar = start over|Do you have enough courage to start {over|again}?
D|Ela é jovem demais para ser tão independente.||She is too young to be {so|this|that} independent.
D|Quem não tem diploma também pode ter sucesso.|quem, aqui = people who; também = also|{People {who|that} do not have {a degree|degrees}|People without {a degree|degrees}} can {also succeed|succeed too|also be successful|be successful too}.
E|O meu filho está na faculdade.||My son is {in|at} college.
E|Se você tivesse me escutado, não estaria com dor.|com dor = in pain|{If you had listened to me, you would not be in pain|You would not be in pain if you had listened to me}.
E|Se eu tivesse dormido bem, não estaria tão cansado.||If I had slept well, I would not be {so|this} tired.
E|Se ao menos você tivesse me contado!|se ao menos = if only|If only you had told me!
E|A entrevista foi melhor do que eu esperava.||The interview {went|was} better than I expected.
E|O que você estudou na faculdade?||{What did you study {in|at} college|What was your major}?
E|Você é casada ou solteira?||Are you married or single?
E|Eu não estaria aqui sem vocês.||I would not be here without {you|you all|all of you|you guys}.
E|Se eu fosse você, teria feito o mesmo.|o mesmo = the same|If I {were|was} you, I would have done the same{| thing}.
E|O que você quer ser?||What do you want to be?
E|Nunca é tarde para estudar.|tarde, aqui = too late|It is never too late to {study|learn}.
E|Ela mudou de profissão aos quarenta anos.|aos quarenta = at forty|She changed {her profession|professions|careers|her career|jobs} at {forty|the age of forty}.
E|Ele mora sozinho, mas não se sente só.|sozinho, sem ninguém = alone; só, de solidão = lonely|He lives {alone|by himself|on his own}, but he does not feel lonely.
E|Quem pagou a sua faculdade?|pagar, aqui = pay for|Who paid for {your college|you to go to college}?
E|Se nós tivéssemos saído antes, já estaríamos em casa.|antes, aqui = earlier|If we had left {earlier|sooner}, we would {already be {home|at home}|be {home|at home} {already|by now|now}}.
E|Não desista dos seus planos.|desistir de = give up on|Do not give up {on |}your plans.
E|Ele seria mais feliz se tivesse mudado de carreira.||He would be happier if he had changed {careers|his career|career|jobs}.
E|Eu recebi uma boa notícia hoje.||I {got|received|had} {|some }good news today.
E|A gente se formou no mesmo ano.|a gente = we|We graduated {in |}the same year.
E|Boa sorte no novo emprego!||Good luck {in|with|at} {the|your} new job!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["degree","diploma, formação superior","a degree in history",/\bdegrees?\b/,"É também o grau da temperatura.","grau".split("|")],
["college","faculdade","go to college",/\bcolleges?\b/,"Não é “colégio”, que é *high school*.","universidade".split("|")],
["graduate","formar-se","graduate from college",/\bgraduat(e|es|ed|ing)\b/,"Sem *myself*: *I graduated in May*."],
["scholarship","bolsa de estudos","win a scholarship",/\bscholarships?\b/,"","bolsa".split("|")],
["engineer","engenheiro","a young engineer",/\bengineers?\b/,"A força fica no fim: “endjiNÍR”."],
["lawyer","advogado","call a lawyer",/\blawyers?\b/,"Soa “lóier”."],
["scientist","cientista","a famous scientist",/\bscientists?\b/,"O *sc* soa como um *s* só: “sáientist”."],
["pilot","piloto","an airline pilot",/\bpilots?\b/,"Soa “páilot”."],
["architect","arquiteto","hire an architect",/\barchitects?\b/,"O *ch* soa “k”: “árkitect”."],
["fluent","fluente","fluent in English",/\bfluent\b/],
["opportunity","oportunidade","a great opportunity",/\bopportunit(y|ies)\b/],
["accept","aceitar","accept the job",/\baccept(s|ed|ing)?\b/],
["reject","rejeitar, recusar","reject the idea",/\breject(s|ed|ing)?\b/],
["wealthy","rico","a wealthy family",/\bwealthy\b/,"Um pouco mais formal que *rich*."],
["poor","pobre","a poor family",/\bpoor\b/],
["courage","coragem","have the courage to speak",/\bcourage\b/,"Com o verbo *have*: *I have the courage*."],
["divorce","divórcio, divorciar-se","get divorced",/\bdivorc(e|es|ed|ing)\b/,"No dia a dia: *they got divorced*."],
["single","solteiro","a single man",/\bsingle\b/,"","único|só um".split("|")],
["profession","profissão","change professions",/\bprofessions?\b/],
["apply","candidatar-se","apply for a job",/\bappl(y|ies|ied|ying)\b/,"Com *for* antes da vaga: *apply **for** a job*.","aplicar".split("|")],
["succeed","ter sucesso, conseguir","succeed in life",/\bsucceed(s|ed|ing)?\b/,"Aqui é o verbo. O sucesso é *success*."],
["independent","independente","an independent woman",/\bindependent\b/],
["responsible","responsável","responsible for the team",/\bresponsible\b/,"Termina em *-ible*, com *i*."],
["lonely","sozinho, solitário","feel lonely",/\blonely\b/,"É o sentimento de solidão. *Alone* é só estar sem ninguém."],
["otherwise","senão, caso contrário","Hurry, otherwise we will be late.",/\botherwise\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","“Se eu tivesse estudado, hoje eu seria médico.” O estudo é de antes, o resultado é de hoje. Como diria?",["If I had studied, I would be a doctor today.","If I had studied, I would have been a doctor today.","If I studied, I would be a doctor today."],0,"Cada parte segue o seu próprio tempo. Errar neste passo não conta."]}],
[{r:[["*If I **had studied**, I **would be** a doctor now.*","Não estudei antes. Por isso não sou médico hoje."],["*If I **were** responsible, I **would have called**.*","Eu não sou responsável, hoje também não. Por isso não liguei ontem."],["*If only I **had accepted**!*","Se ao menos eu tivesse aceitado!"]]},
 {q:["d1","*If she had taken the job, she would live in Paris.* Ela mora em Paris?",["Sim","Não"],1,"Ela não aceitou o emprego, então hoje ela não mora lá."]},
 {q:["d2","*If he were careful, he would not have fallen.* Ele caiu?",["Sim","Não"],0,"Ele caiu, porque não é cuidadoso."]}],
[{t:"Pergunte de cada parte: **é de antes ou é de agora?** Depois monte cada uma no seu tempo."},
 {h:"Antes, e o resultado hoje"},{r:[["antes","If I **had studied**…"],["hoje","…I **would be** a doctor."]]},
 {h:"Um jeito de ser, e o resultado antes"},{r:[["sempre","If I **were** richer…"],["antes","…I **would have bought** it."]]},
 {h:"Se ao menos"},{t:"*If only* fala de um desejo forte. O verbo volta um passo, igual a *I wish*: *If only I **knew**!* (agora), *If only I **had known**!* (antes)."}],
[{r:[["*…I would **be** a doctor now.*","Não *I would have been a doctor now*.","O resultado é de hoje: *would* + verbo."],["*If I **had** studied…*","Não *If I studied*, que fala de agora.","O estudo é de antes: *had* + terceira forma."],["*If I **were** careful, I would have…*","*If I had been careful* fala só daquele dia.","Um jeito de ser de sempre: *were*."],["***If only** I knew!*","Não *Only if I knew*.","*Only if* é “só se”."]]}],
[],
[{r:[["Antes → hoje","*If I **had studied**, I **would be** a doctor.*"],["Sempre → antes","*If I **were** careful, I **would have stopped**.*"],["Se ao menos","***If only** I had known!*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"mixnow",q:"“Se ela tivesse aceitado, estaria aqui hoje.” Complete:",f:"If she had accepted, she ___ here today.",o:["would have been","was","would be"],a:2,why:"O resultado é de hoje: *would be*."},
{p:"mixnow",q:"“Se eu tivesse dormido, não estaria cansado.” Complete:",f:"If I ___, I would not be tired.",o:["had slept","slept","would sleep"],a:0,why:"O sono é de ontem à noite: *had slept*."},
{p:"mixpast",q:"“Se eu fosse rico, teria comprado.” Eu não sou rico, nem hoje. Complete:",f:"If I ___ rich, I would have bought it.",o:["am","were","would be"],a:1,why:"Um jeito de ser que continua: *were*. A compra já passou: *would have bought*."},
{p:"ifonly",q:"“Se ao menos eu soubesse a resposta!” Complete:",f:"___ I knew the answer!",o:["Only if","If only","If at least"],a:1,why:"“Se ao menos” é *If only*, nesta ordem."},
{p:"w:apply",q:"“Ele se candidatou à vaga.” Complete:",f:"He ___ the job.",o:["applied for","applied","candidated to"],a:0,why:"*Apply* pede *for* antes da vaga."},
{p:"w:lonely",q:"“Eu moro sozinho, mas não me sinto só.” Complete:",f:"I live alone, but I do not feel ___.",o:["only","single","lonely"],a:2,why:"A solidão é *lonely*. *Single* é solteiro."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
mixnow|Se eu tivesse comido, não estaria com fome.||If I had eaten, I would not be hungry.
mixnow|Se nós tivéssemos economizado, teríamos dinheiro agora.|economizar = save|If we had saved{| money}, we would have {|some }money now.
mixnow|Se ele não tivesse bebido, estaria dirigindo.||If he had not {drunk|been drinking}, he would be driving.
mixnow|Ela seria famosa se tivesse aceitado o papel.|papel no teatro = role|She would be famous if she had {accepted|taken} the {role|part}.
mixpast|Se eu fosse mais alto, eu teria alcançado.|alcançar = reach|If I {were|was} taller, I would have reached {it|that}.
mixpast|Se ela não fosse honesta, teria ficado com o dinheiro.|ficar com = keep|If she {were|was} not honest, she would have kept the money.
mixpast|Se nós morássemos perto, teríamos visitado vocês.|perto = nearby|If we lived {nearby|close|near you}, we would have visited you.
mixpast|Se você me conhecesse, não teria dito isso.||If you knew me, you would not have said {that|this}.
ifonly|Se ao menos eu tivesse mais tempo!|se ao menos = if only|If only I had more time!
ifonly|Se ao menos ela estivesse aqui!|se ao menos = if only|If only she {were|was} here!
ifonly|Se ao menos nós tivéssemos esperado!|se ao menos = if only|If only we had waited!
ifonly|Se ao menos eu pudesse voltar!|se ao menos = if only; voltar = go back|If only I could {go|come} back!
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|mixnow|Eu estaria em casa.|I would be home.|I would have been home.|I will be home.|*Would be* são só duas batidas: “uúd bí”.
L|Se eu tivesse estudado, seria médico.||If I had studied, I would be a doctor.#*Had studied* se junta, com o *d* do meio quase mudo.
T|mixnow|Todo mundo pergunta por que eu nunca saí desta cidade. A verdade é que eu saí, por três semanas. Eu odiei. Se eu tivesse ficado na cidade grande, hoje eu teria um carro melhor e um coração pior.|Everybody asks me why I never left this town. The truth is that I did leave, for three weeks. I hated it. If I had stayed in the big city, today I would have a better car and a worse heart.|How does he feel about living in the town?|Glad to be there.|Sorry that he came back.|Ready to move away.|Ele diz que na cidade grande teria um carro melhor, mas um coração pior. Ele está contente com a escolha.
L|Onde você estaria agora?||Where would you be now?#*Would you* se junta e soa “uúdju”.
T|w:apply|Obrigada por vir. Eu li o seu currículo, e a sua experiência é ótima. O problema é a língua. Metade da equipe trabalha em Londres, e as reuniões são em inglês. Estude mais um ano e tente de novo.|Thank you for coming in. I read your resume, and your experience is great. The problem is the language. Half of the team works in London, and the meetings are in English. Study for one more year and try again.|What is she telling him?|He did not get the job this time.|He starts working on Monday.|He needs more experience.|A experiência é boa; o que falta é o inglês. *Try again* mostra que desta vez não deu.
H|w:lonely|Ela se sente sozinha.|She feels lonely.|She feels lovely.|She feels only pain.|*Lonely* tem som de *n* no meio; *lovely* tem som de *v*.
T|w:divorce|Nós fomos casados por doze anos. As pessoas acham que um divórcio é sempre uma guerra. O nosso não foi. Nós ainda jantamos juntos no domingo com as crianças, e ele me liga quando o carro dele quebra.|We were married for twelve years. People think that a divorce is always a war. Ours was not. We still have dinner together on Sundays with the kids, and he calls me when his car breaks down.|What is true about them?|They get along well.|They are getting married again.|They never see each other.|Eles jantam juntos, e ele liga quando precisa: os dois se dão bem.
L|Se ao menos eu soubesse!|se ao menos = if only|If only I knew!#*If only* se junta: “ifôunli”.
T|mixpast|Escute, se eu fosse uma pessoa ciumenta, teria ido embora daquele jantar na primeira hora. A sua ex-namorada falou de vocês dois a noite inteira. Mas a comida estava boa, então eu fiquei para a sobremesa.|Listen, if I were a jealous person, I would have left that dinner in the first hour. Your ex-girlfriend talked about the two of you all night. But the food was good, so I stayed for dessert.|What did the speaker do?|She stayed until the end.|She left early.|She talked all night.|*If I were a jealous person, I would have left*: ela não é, e não foi embora. Ficou até a sobremesa.
L|Ela se candidatou a três empregos.||She applied for three jobs.#*Applied for* se junta: “apláidfor”.
`;

/* ---------- ler ---------- */
const STORY={title:"Three in the Morning",art:"s24",news:[["machine","máquina"],["engineering","engenharia"],["furious","furioso"],["exist","existir"],["except","menos"],["let","deixou"],["face","mostrador"]],
G:`hall=corredor|quiet=silencioso|neither=nenhum dos dois|cold=frio|pay=pagar|tess=nome da sobrinha|marco=nome do irmão de Tess|walter=nome do tio|paula=nome da mulher de Marco|chicago=cidade dos Estados Unidos|asleep=dormindo|explain=explicar|machine=máquina|become=virar, tornar-se|laughed=laugh:rir|answer=responder|eighteen=dezoito|won=win:ganhar|last=último (at last = por fim)|engineering=engenharia|cup=xícara|dad=pai|lost=lose:perder|somebody=alguém|rent=aluguel|probably=provavelmente|exist=existir|girls=girl:menina|hand=mão|regret=arrepender-se|else=mais|furious=furioso|everybody=todos|except=menos, exceto|let=deixar|white=branco|bed=cama|eyes=eye:olho|bright=brilhante|face=mostrador (do relógio); rosto|blue=azul|clock=relógio|wall=parede|important=importante|closed=close:fechar|forty=quarenta|whole=inteiro|different=diferente|turned=turn:virar-se|inside=dentro|coffee=café|sleep=dormir|uncle=tio|doctor=médico|moment=momento`,
text:[
[["Walter had gone back to sleep before he could explain anything about the clock.","Walter tinha voltado a dormir antes de conseguir explicar qualquer coisa sobre o relógio."],["It was three in the morning, and Tess and Marco were sitting by the coffee machine.","Eram três da manhã, e Tess e Marco estavam sentados perto da máquina de café."],["The hall was quiet, and neither of them wanted to go home.","O corredor estava em silêncio, e nenhum dos dois queria ir para casa."],["“If you had not become a nurse, what would you be now?” asked Marco.","“Se você não tivesse virado enfermeira, o que seria hoje?”, perguntou Marco."],["Tess laughed. “Rich,” she said. “And you?”","Tess riu. “Rica”, ela disse. “E você?”"]],
[["Marco did not answer right away.","Marco não respondeu na hora."],["“When I was eighteen, I won a scholarship,” he said at last. “It was to study engineering in Chicago.”","“Quando eu tinha dezoito anos, ganhei uma bolsa”, ele disse por fim. “Era para estudar engenharia em Chicago.”"],["Tess put down her cup. “You never told me that.”","Tess largou a xícara. “Você nunca me contou isso.”"],["“I rejected it. Dad had just lost his job, and somebody had to help with the rent.","“Eu recusei. O papai tinha acabado de perder o emprego, e alguém tinha que ajudar com o aluguel."],["If I had accepted, I would be an engineer today.”","Se eu tivesse aceitado, hoje eu seria engenheiro.”"]],
[["“You would probably be wealthy too,” said Tess.","“Você provavelmente seria rico também”, disse Tess."],["“Maybe. But I would not have met Paula, and the girls would not exist.”","“Talvez. Mas eu não teria conhecido a Paula, e as meninas não existiriam.”"],["He looked at the coffee in his hand. It had been cold for a long time.","Ele olhou para o café na mão. Fazia tempo que estava frio."],["“I do not regret it. I only think about it when I cannot sleep.”","“Eu não me arrependo. Eu só penso nisso quando não consigo dormir.”"]],
[["“Who else knew?” asked Tess.","“Quem mais sabia?”, perguntou Tess."],["“Only Uncle Walter. He was furious.","“Só o tio Walter. Ele ficou furioso."],["He said that I had courage for everybody except myself.","Ele disse que eu tinha coragem por todos, menos por mim mesmo."],["I told him that courage does not pay the rent.","Eu disse a ele que coragem não paga o aluguel."],["After that, we did not talk for almost a year.”","Depois disso, nós ficamos quase um ano sem conversar.”"]],
[["At six, the doctor let them see him.","Às seis, a médica deixou que eles o vissem."],["Walter looked small in the big white bed, but his eyes were bright.","Walter parecia pequeno na cama branca e grande, mas os olhos dele brilhavam."],["“The clock,” he said. “The one with the blue face. Is it still on the wall?”","“O relógio”, ele disse. “Aquele do mostrador azul. Ele ainda está na parede?”"],["“We did not see any blue clock,” said Tess. “Why is it so important?”","“Nós não vimos nenhum relógio azul”, disse Tess. “Por que ele é tão importante?”"]],
[["Walter closed his eyes, and for a moment they thought that he was asleep.","Walter fechou os olhos, e por um momento eles acharam que ele estava dormindo."],["“Forty years ago, a woman left it with me,” he said. “She was going to come back for it.","“Quarenta anos atrás, uma mulher o deixou comigo”, ele disse. “Ela ia voltar para buscá-lo."],["If she had come back, my whole life would be different.”","Se ela tivesse voltado, a minha vida inteira seria diferente.”"],["Tess looked at her brother. In forty years, their uncle had never said a word about a woman.","Tess olhou para o irmão. Em quarenta anos, o tio deles nunca tinha dito uma palavra sobre uma mulher."],["Then Walter turned to Marco.","Depois Walter se virou para Marco."],["“And there is something inside it for you,” he said. “I put it there the day you rejected that scholarship.”","“E tem uma coisa para você dentro dele”, ele disse. “Eu coloquei lá no dia em que você recusou aquela bolsa.”"]]],
ask:[
{q:"Why did Marco reject the scholarship?",o:["His family needed money.","He did not like engineering.","He had already met Paula."],p:"w:reject",why:"*Dad had just lost his job, and somebody had to help with the rent.*"},
{q:"How does Marco feel about it now?",o:["He thinks about it, but he is not sorry.","He is still angry with his father.","He wants to move to Chicago."],p:"mixnow",why:"*I do not regret it. I only think about it when I cannot sleep.*"},
{q:"What do we learn about the blue clock?",o:["It belonged to a woman who never came back.","Walter bought it in Chicago.","Marco broke it when he was eighteen."],p:"mixnow",why:"*A woman left it with me. She was going to come back for it.*"}],
write:{q:"What would Marco be today if he had accepted?",start:"He would",pt:"Ele seria engenheiro.",nota:"",en:"{He|Marco} would be {an engineer|a wealthy engineer|a rich engineer}{| today| now}."},
free:{pt:"Conte uma decisão antiga e como a sua vida seria hoje se ela tivesse sido outra.",min:2,max:4,points:[["uma frase com *if* e *had*"," if (?:\\w+ ){1,3}had ","If I had moved, …"],["o resultado de hoje com *would*"," would (?:not )?(?!have (?!a |an |more |less |two |no )|not )\\w+ ","I would live in Lisbon today."],["*accept*, *apply*, *graduate* ou *opportunity*"," (?:accept|appl|graduat|opportunit)[a-z]{0,6} ","I did not accept the job."]],model:"Ten years ago, I did not apply for a job in Portugal. If I had accepted that opportunity, I would live in Lisbon today. I would probably be happy there too."}};

/* ---------- regras desta unidade no corretor ---------- */
const PP="(?:been|gone|done|known|seen|taken|given|come|told|made|had|lost|left|gotten|got|bought|brought|forgotten|fallen|said|won|slept|eaten|drunk|met|become|spoken|\\w+ed)",NOW="^(?=.* if .*had (?:not )?"+PP+" )(?!.* would (?:not )?have (?!a |more |some |money |less )).* would ";
const TUTOR={verbs:"graduate accept reject divorce apply succeed",
find:{mixnow:new RegExp(" if (?:\\w+ ){1,3}?had (?:not )?"+PP+" (?=(?!.* would (?:not )?have (?!a |more |some |money |less )).* would )|(?<= would (?:not |still )?(?!have |not |still )\\w+ (?:\\w+ ){1,5})if (?:\\w+ ){1,3}?had (?:not )?"+PP+" "),
mixpast:/ if (?:(?!had )\w+ ){2,7}?(?=(?:i|you|he|she|it|we|they) would (?:not )?have \w+(?:ed|en|t|ne|n|id|de) )/,ifonly:/ if only /},
rules:[
[/ would (?:\w+ )?(?:not |still )?have been /,"mixnow","O resultado é de hoje, então *would be* basta: *I **would be** a doctor now*.",new RegExp(NOW+"(?:\\w+ )?(?:not |still |already )?be ")],
[/^(?!.* had )(?=.* would ).* if /,"mixnow","A parte do *if* já passou: *had* + a terceira forma. O resultado é que é de hoje.",new RegExp(NOW)],
[/ if (?:i|you|he|she|it|we|they) would (?!like )/,"mixnow","Na parte do *if* não entra *would*.",/ if /],
[/ if (?:\w+ ){1,3}had (?:not )?been /,"mixpast","“Se fosse” fala de como a pessoa é, hoje também: *if I **were***, e não *had been*.",/ if (?:(?!had )\w+ ){1,3}(?:were|was) .*would (?:not )?have /],
[/ if (?:\w+ ){1,2}(?:am|is|are) /,"mixpast","É imaginação, então o *be* volta um passo: *if I **were***.",/ if (?:\w+ ){1,2}(?:were|was) /],
[/ only if /,"ifonly","*Only if* é “só se”. “Se ao menos” é *if only*.",/ if only /],
[/ if (?:at least|at less|least) | at least if /,"ifonly","“Se ao menos” tem jeito próprio: *if only*.",/ if only /],
[/ if only (?:(?!had )\w+ ){1,2}(?:told|waited|accepted|called|asked|knew|went) /,"ifonly","Já passou e não dá para mudar: *if only* + *had* + a terceira forma.",/ if only (?:\w+ ){1,2}?had (?:told|waited|accepted|called|asked|known|gone) /],
[/ if (?:\w+ ){1,3}?(?:has|have|knows?|lives?|speaks?|says) /,"mixpast","É imaginação, então o verbo do *if* volta um passo: *if he **had** courage*.",/ if (?:\w+ ){1,3}?(?:had|knew|lived|spoke) .*would (?:not )?have /],
[/ diploma /,"w:degree","*Diploma* é o papel. A formação que a pessoa tem é *degree*.",/ degree /],
[/ if only (?:\w+ ){1,2}(?:would )?(?:have|has|am|is|are|can|know|accept|tell|wait) /,"ifonly","Depois de *if only*, o verbo volta um passo, igual a *I wish*: *if only I **had**…*",/ if only /],
[/ (?:divorced|graduated) (?:me|my ?self|him ?self|her ?self|themselves|ourselves|yourself) /,"w:graduate","Em inglês não se diz “me”: *I graduated*, *they got divorced*."],
[/ (?:formed|formated) /,"w:graduate","“Se formar” na faculdade é *graduate*.",/ graduat/],
[/ (?:candidated?|candidating|candidate) /,"w:apply","“Se candidatar” é *apply*: *apply for a job*.",/ appl/],
[/ appl(?:y|ied|ies|ying) (?:a|the|any) (?:job|position|scholarship)/,"w:apply","*Apply* pede *for* antes da vaga: *apply **for** the job*."],
[/ (?:make|made|do|did) success /,"w:succeed","“Ter sucesso” é um verbo só: *succeed*."],
[/ (?:to|will|can|must|also) success /,"w:succeed","*Success* é “o sucesso”. Para “ter sucesso”, o verbo é *succeed*."],
[/ (?:need|needs|is|be) (?:of )?courage /,"w:courage","“É preciso coragem” é *it takes courage*.",/ it takes courage /]
],
friend:`college|school|Aqui é a faculdade: *college*. *School* é a escola.
college|faculty|*Faculty* são os professores. A faculdade é *college*.
lonely|only|*Only* é “só, apenas”. A solidão é *lonely*.
lonely|single|*Single* é solteiro. A solidão é *lonely*.
single|alone|*Alone* é sem ninguém por perto. “Solteiro” é *single*.
single|lonely|*Lonely* é solitário. “Solteiro” é *single*.
succeed|success|*Success* é “o sucesso”. O verbo é *succeed*.
lawyer|advocate|*Advocate* é quem defende uma ideia. A profissão é *lawyer*.
engineer|engineering|*Engineering* é a engenharia. A pessoa é *engineer*.
scientist|cientist|Em inglês, começa com *sc*: *scientist*.
poor|bad|*Bad* é ruim. “Pobre” é *poor*.
scholarship|bag|*Bag* é a bolsa de carregar. A bolsa de estudos é *scholarship*.
scholarship|purse|*Purse* é a bolsa de carregar. A bolsa de estudos é *scholarship*.`,
same:`had graduated from college => had graduated
graduated from college => graduated
i would be a doctor nowadays => i would be a doctor now
if only i would have accepted => if only i would have accepted`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"24",title:"Se tivesse feito, hoje seria",sub:"If I had studied, I would be…",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
