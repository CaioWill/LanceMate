/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 27: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Ela sugeriu ir de trem.|sugerir = suggest|She suggested {going by train|taking the train|{|that }we {go by train|take the train}}.
A|Ele admitiu ter roubado o dinheiro.|admitir = admit|He admitted {|to }{stealing|having stolen|taking} the money.
A|Eles o acusaram de mentir.|acusar = accuse|They accused him of {lying|telling lies}.
A|Ela se desculpou por chegar tarde.|se desculpar = apologize|She apologized for {being|arriving|coming} late.
A|Eu recomendo reservar uma mesa.|reservar = book ou reserve|I recommend {booking|reserving} a table.
A|O meu colega insistiu em pagar.|insistir em = insist on|My {colleague|coworker} insisted on paying.
A|Ele ameaçou chamar a polícia.|ameaçar = threaten|He threatened to call the police.
A|Ela me encorajou a me candidatar.|encorajar = encourage|She encouraged me to {apply{| for it}|submit an application}.
A|O médico o proibiu de beber.|proibir = forbid|The doctor forbade him {to drink|from drinking}.
A|Eles nos criticaram por gastar demais.||They criticized us for {spending|having spent} too much{| money}.
A|Ela me parabenizou por passar na prova.|parabenizar por = congratulate on|She congratulated me {on|for} passing the {test|exam}.
A|Quem te convenceu a ficar?|convencer alguém a fazer = persuade|Who {persuaded|convinced} you to stay?
A|Ele negou ter copiado a ideia.|negar = deny|He denied {copying|having copied} the idea.
A|Eu sugeri que ele pedisse demissão.|pedir demissão = resign|I suggested {|that }he {resign|should resign|quit|should quit}.
A|Você já acusou alguém de trapacear?|já, na vida = ever; trapacear = cheat|Have you ever accused {someone|somebody|anyone|anybody} of cheating?
A|Nós concordamos em achar uma solução.||We agreed to {find|look for|come up with} a solution.
A|Eu não me desculpei por dizer a verdade.||I did not apologize for {telling|saying} the truth.
A|Ele afirma conhecer o prefeito.|afirmar, sem provar = claim|He claims {to know|that he knows|he knows} the mayor.
A|Me perdoe por gritar.|perdoar = forgive|Forgive me for {shouting|yelling|screaming}.
A|Eles me convenceram a não contar a ninguém.||They {persuaded|convinced} me not to tell {anyone|anybody}.
B|Que comportamento estranho!||What {strange|odd|weird} behavior!
B|Eu não gosto da sua atitude.||I do not like your attitude.
B|Eles tiveram uma discussão ontem.|discussão, briga = argument|They had {an argument|a fight} yesterday.
B|Depois do filme, houve um debate.|debate, troca de ideias = discussion|After the {movie|film}, there was a discussion.
B|Nós chegamos a um acordo.|chegar a um acordo = reach an agreement|We {reached|came to|have reached} {an agreement|a deal}.
B|Isso é só uma desculpa.|desculpa que se inventa = excuse|{That|This|It} is {just|only} an excuse.
B|Eu tenho uma reclamação.||I have a complaint{| to make}.
B|Qual é a solução?||What is the solution?
B|Nós achamos um meio-termo.|meio-termo = compromise|We {found|have found|reached} a compromise.
B|Ele pediu demissão ontem.||He {resigned|quit} yesterday.
B|Ela colou na prova.|colar = cheat|She cheated {on|in} the {test|exam}.
B|Não copie a minha resposta.||Do not copy my {answer|answers}.
B|Você me perdoa?||{Do|Will|Can} you forgive me?
B|É proibido fumar aqui.||{Smoking is {forbidden|not allowed|prohibited} here|It is forbidden to smoke here}.
B|Os meus colegas são legais.||My {colleagues|coworkers} are {nice|great|cool}.
B|Não me critique na frente dos outros.||Do not criticize me in front of {other people|others|everyone}.
B|Eu quero parabenizar você.||I want to congratulate you.
B|Você está me ameaçando?||Are you threatening me?
B|Ela afirma que não viu nada.||She claims {|that }she {did not see anything|saw nothing}.
B|Eu não quero ir, mas ele insiste.||I do not want to go, but he insists{| on it}.
C|Não há desculpa para esse comportamento.||There is no excuse for {that|this} behavior.
C|A discussão começou por causa da atitude dele.|discussão, briga = argument|The {argument|fight} {started|began} because of his attitude.
C|Depois de um longo debate, eles chegaram a um acordo.||After a long discussion, they {reached|came to} an agreement.
C|O meio-termo não é uma solução perfeita.||{The compromise|A compromise|Compromise} is not {a|the} perfect solution.
C|Ela me convenceu a perdoar o meu colega.||She {persuaded|convinced} me to forgive my {colleague|coworker}.
C|Ele afirma ter um acordo.||He claims {to have|that he has|he has} {an agreement|a deal}.
C|Alunos que copiam estão trapaceando.||{Students|The students} {who|that} copy are cheating.
C|Por que você não aceita a minha reclamação?||Why {do|will} you not accept my complaint?
C|Eu recomendo mudar de atitude.|mudar de atitude = change your attitude|I recommend changing {your|the} attitude.
C|A lei proíbe este comportamento.||The law {forbids|prohibits|does not allow} this behavior.
C|O meu chefe não me encoraja.||My boss does not encourage me.
C|Foi um debate, e não uma briga.|briga de palavras = argument|It was a discussion, {|and }not {an argument|a fight}.
C|Ele ameaçou pedir demissão.||He threatened to {resign|quit}.
C|Nós parabenizamos a equipe pela solução.||We congratulated the team {on|for} the solution.
C|Ela se desculpou, mas era só uma desculpa.||She apologized, but it was {just|only} an excuse.
C|Eles criticaram o meio-termo.||They criticized the compromise.
C|Alguém escreveu uma reclamação sobre o barulho.||{Someone|Somebody} wrote a complaint about the noise.
C|Os meus pais me encorajaram a insistir.||My parents encouraged me to insist.
C|Do que eles te acusam?||What {do they accuse|are they accusing} you of?
C|Que filme você recomenda?||{What|Which} {movie|film} do you recommend?
D|Se ele tivesse se desculpado, eu o teria perdoado.||{If he had apologized, I would have forgiven him|I would have forgiven him if he had apologized}.
D|Ele deve ter copiado o relatório.|relatório = report|He must have copied the report.
D|Ela foi acusada de roubar.||She was accused of stealing.
D|Você se lembra da nossa primeira discussão?|discussão, briga = argument|Do you remember our first {argument|fight}?
D|Eu não sei qual é a solução.||I do not know what the solution is.
D|Embora fosse um bom acordo, ele não assinou.|assinar = sign|{Although|Even though|Though} it was a good {agreement|deal}, he did not sign{| it}.
D|O colega com quem eu trabalho pediu demissão.||The {colleague|coworker} {|who |that }I work with {resigned|quit|has resigned}.
D|A sua reclamação está sendo lida.||Your complaint is being read.
D|Dizem que ele trapaceia.|dizem que ele = he is said to|{He is said to cheat|{They say|People say|It is said} {|that }he cheats}.
D|Eu queria que você não me criticasse tanto.|queria, aqui = I wish|I wish {|that }you did not criticize me {so|that} much.
D|Esse comportamento não deveria ser ignorado.||{That|This} behavior should not be ignored.
D|Você sabe quem a encorajou?||Do you know who encouraged her?
D|Se eu fosse você, não aceitaria essa desculpa.||If I {were|was} you, I would not accept {that|this} excuse.
D|O debate deve ter sido chato.||The {discussion|debate} must have been {boring|dull}.
D|Ele continua insistindo.|continuar fazendo = keep doing|He {keeps insisting|keeps on insisting|is still insisting|continues to insist|continues insisting}.
D|Nenhum dos lados quer um meio-termo.|nenhum dos lados = neither side|Neither side wants {a|to} compromise.
D|A atitude dela mudou desde que ela voltou.||Her attitude has changed since she {came back|got back|returned}.
D|Fotos são proibidas no museu.||{Photos|Pictures} are {forbidden|not allowed|prohibited} {in|at} the museum.
D|O hotel que você recomendou é ótimo.||The hotel {|that |which }you recommended is {great|excellent}.
D|Ninguém conseguiu convencer o meu pai.||{Nobody|No one} {could|was able to|managed to} {persuade|convince} my {father|dad}.
E|Eu liguei para te parabenizar.||I {called|am calling} to congratulate you.
E|Ela afirma ter visto o acidente.||She claims {to have seen|that she saw|she saw} the accident.
E|Não me ameace.||Do not threaten me.
E|Obrigado por ter vindo tão rápido.||{Thank you|Thanks} for coming so {fast|quickly}.
E|Me desculpe por não ter ligado.||{I am sorry|Sorry} {for not calling|{|that }I did not call|for not having called}.
E|O que você sugere?||What {do|would} you suggest?
E|Eu sugiro começar pelo mais difícil.|o mais difícil = the hardest one|I suggest starting with the {hardest|most difficult}{| one| part}.
E|Vamos parar de discutir.|discutir, brigar = argue|{Let us|We should} stop {arguing|fighting}.
E|A culpa foi minha, e eu peço desculpas.||It was my fault, and I {apologize|am sorry}.
E|Por que você está tão quieta?||Why are you so quiet?
E|Ele negou tudo.||He denied {everything|it all}.
E|Eu não queria te assustar.||I did not {want|mean} to scare you.
E|Você está brava comigo?||Are you {angry|mad} {with|at} me?
E|Ela me agradeceu por ouvir.||She thanked me for listening.
E|Nós precisamos conversar.||We {need|have} to talk.
E|Quem teve essa ideia?||{Who had {that|this} idea|Whose idea was {that|this|it}}?
E|Você se importa de repetir?||{Do|Would} you mind repeating{| that| it}?
E|Ele prometeu não fazer isso de novo.||He promised {not to|that he would not|he would not} do {it|that|this} again.
E|Me dê uma boa razão.|razão = reason|Give me {a|one} good reason.
E|Como foi a reunião?||How {was the meeting|did the meeting go}?
`;

/* ---------- palavras ---------- */
const W=[
["accuse","acusar","accuse him of lying",/\baccus(e|es|ed|ing)\b/,"Sempre com ***of***: *accuse someone **of** something*."],
["apologize","desculpar-se, pedir desculpas","apologize for being late",/\bapologiz(e|es|ed|ing)\b/,"Para a pessoa, *to*: *apologize **to** her*.","pedir desculpa".split("|")],
["recommend","recomendar","recommend a hotel",/\brecommend(s|ed|ing)?\b/,"Um *c* e dois *m*."],
["insist","insistir","insist on paying",/\binsist(s|ed|ing)?\b/,"Insistir em é *insist **on***."],
["threaten","ameaçar","threaten to leave",/\bthreaten(s|ed|ing)?\b/,"O *ea* soa “é”: “THRÉten”."],
["encourage","encorajar, incentivar","encourage the kids",/\bencourag(e|es|ed|ing)\b/],
["forbid","proibir","forbid smoking",/\bforb(id|ids|ade|idden|idding)\b/,"*Forbid, forbade, forbidden*."],
["criticize","criticar","criticize the government",/\bcriticiz(e|es|ed|ing)\b/],
["congratulate","parabenizar","congratulate the team",/\bcongratulat(e|es|ed|ing)\b/,"No aniversário não se usa: diga *Happy birthday*.","dar os parabéns".split("|")],
["persuade","convencer a fazer","persuade him to stay",/\bpersuad(e|es|ed|ing)\b/,"Soa “persuêid”.","persuadir|convencer".split("|")],
["claim","afirmar, sem provar","claim to be a doctor",/\bclaim(s|ed|ing)?\b/,"Não é “clamar”.","alegar".split("|")],
["cheat","trapacear, colar","cheat on a test",/\bcheat(s|ed|ing)?\b/,"No namoro, *cheat on* é trair.","trair|enganar".split("|")],
["copy","copiar, cópia","copy the file",/\bcop(y|ies|ied|ying)\b/],
["colleague","colega de trabalho","a new colleague",/\bcolleagues?\b/,"Soa “cólig”. O de escola é *classmate*."],
["excuse","desculpa, pretexto","a bad excuse",/\bexcuses?\b/,"É o motivo que se dá. Pedir desculpas é *apologize*."],
["resign","pedir demissão","resign from the job",/\bresign(s|ed|ing)?\b/,"O *g* não soa: “rizáin”.","demitir-se|renunciar".split("|")],
["complaint","reclamação, queixa","make a complaint",/\bcomplaints?\b/,"O verbo é *complain*."],
["behavior","comportamento","good behavior",/\bbehaviors?\b/,"Sem *a*: *strange behavior*."],
["attitude","atitude, postura","a positive attitude",/\battitudes?\b/],
["argument","discussão, briga","have an argument",/\barguments?\b/,"Pode ser também um argumento.","argumento".split("|")],
["agreement","acordo","reach an agreement",/\bagreements?\b/],
["discussion","debate, conversa","an interesting discussion",/\bdiscussions?\b/,"Falso amigo: não é briga. Briga de palavras é *argument*."],
["solution","solução","find a solution",/\bsolutions?\b/],
["compromise","meio-termo, acordo em que os dois cedem","reach a compromise",/\bcompromis(e|es|ed|ing)\b/,"Falso amigo: um compromisso na agenda é *appointment*.","concessão|ceder".split("|")],
["forgive","perdoar","forgive a friend",/\bforg(ive|ives|ave|iven|iving)\b/,"*Forgive, forgave, forgiven*."]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","“Ela sugeriu ir de trem.” Como diria?",["She suggested to go by train.","She suggested going by train.","She suggested me to go by train."],1,"Cada verbo de contar o que alguém disse pede um jeito. Errar neste passo não conta."]}],
[{r:[["*She **suggested going**.*","Sugeriu ir."],["*They **accused** him **of lying**.*","Acusaram ele de mentir."],["*He **persuaded** me **to stay**.*","Me convenceu a ficar."]]},
 {t:"Em vez de *She said: “Let’s go!”*, um verbo só conta tudo: *She suggested going*."},
 {q:["d1","*He admitted breaking the window.* Quem quebrou?",["Ele","Outra pessoa"],0,"*Admit* + *-ing*: ele confessa o que fez."]}],
[{h:"Com -ing"},{r:[["suggest, recommend","suggest **going**"],["admit, deny","deny **taking** it"]]},
 {h:"Com uma palavrinha e -ing"},{r:[["accuse… of","accused me **of** lying"],["apologize for","apologized **for** being late"],["insist on","insisted **on** paying"],["congratulate… on","congratulated me **on** winning"],["criticize, forgive… for","forgave me **for** shouting"]]},
 {h:"Com to"},{r:[["persuade, encourage + pessoa","persuaded me **to** stay"],["threaten, agree, claim","threatened **to** leave"],["não","persuaded me **not to** go"]]},
 {t:"*Suggest* também aceita uma frase inteira: *I suggested that he **go***. O verbo fica puro."}],
[{r:[["*She suggested **going**.*","Não *suggested to go*, nem *suggested me*.","*Suggest* não leva pessoa nem *to*."],["*He accused me **of** lying.*","Não *accused me to lie*, nem *for lying*.","Acusar **de** é *accuse of*."],["*They insisted **on** paying.*","Não *insisted in pay*.","Depois de *on*, *of* e *for*, o verbo leva *-ing*."],["*She persuaded me **to** stay.*","Não *persuaded me of stay*.","Convencer alguém **a** é *persuade someone to*."]]}],
[],
[{r:[["Sugerir, admitir, negar","*suggest **going**, admit **stealing***"],["Acusar, desculpar-se, insistir","*accuse **of**, apologize **for**, insist **on** + -ing*"],["Convencer, encorajar, ameaçar","*persuade me **to** go, threaten **to** go*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"repdoing",q:"“Eu recomendo ligar antes.” Complete:",f:"I recommend ___ first.",o:["calling","to call","you to call"],a:0,why:"*Recommend* pede *-ing*: *recommend calling*."},
{p:"repdoing",q:"“Ele negou ter pegado a chave.” Complete:",f:"He denied ___ the key.",o:["to take","take","taking"],a:2,why:"*Deny* pede *-ing*: *denied taking*."},
{p:"repprep",q:"“Ela me acusou de mentir.” Complete:",f:"She accused me ___.",o:["for lying","of lying","to lie"],a:1,why:"*Accuse* anda com *of*, e depois vem o *-ing*."},
{p:"repprep",q:"“Nós insistimos em ajudar.” Complete:",f:"We insisted ___.",o:["in helping","to help","on helping"],a:2,why:"Insistir **em** é *insist **on***."},
{p:"repto",q:"“Eles me encorajaram a tentar.” Complete:",f:"They encouraged me ___.",o:["trying","to try","of trying"],a:1,why:"Encorajar alguém **a**: *encourage someone **to***."},
{p:"w:argument",q:"“Meus vizinhos tiveram uma discussão feia.” Complete:",f:"My neighbors had a terrible ___.",o:["argument","discussion","complaint"],a:0,why:"Briga de palavras é *argument*. *Discussion* é troca de ideias."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
repdoing|Ela sugeriu esperar.||She suggested {waiting|{|that }we wait}.
repdoing|Ele admitiu ter quebrado o copo.||He admitted {|to }{breaking|having broken} the {glass|cup}.
repdoing|O guia recomenda levar água.|guia = guide; levar com você = bring ou take|The guide recommends {bringing|taking} {|some }water.
repdoing|Eles negaram ter visto o carro.||They denied {seeing|having seen} the car.
repprep|Ele me acusou de roubar a caneta dele.||He accused me of {stealing|taking} his pen.
repprep|Eu me desculpei por esquecer o aniversário dela.||I apologized for forgetting her birthday.
repprep|Ela insistiu em dirigir.||She insisted on driving.
repprep|Ele me perdoou por perder o relógio.||He forgave me for losing {the|his} watch.
repto|Os meus amigos me convenceram a viajar.||My friends {persuaded|convinced} me to travel.
repto|Ela ameaçou contar tudo.||She threatened to tell everything.
repto|O professor nos encorajou a perguntar.||The teacher encouraged us to ask{| questions}.
repto|Ele me convenceu a não vender a casa.||He {persuaded|convinced} me not to sell the house.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|repdoing|Ela sugeriu parar.|She suggested stopping.|She suggested shopping.|She just did the shopping.|*Stopping* tem o som de *t* depois do *s*; *shopping* começa com “x”.
L|Ele se desculpou por chegar tarde.||He apologized for being late.#*For being* fica leve: “ferbí-in”.
T|repprep|Você se desculpou por esquecer o jantar, e eu aceitei. Você se desculpou por esquecer o cinema, e eu aceitei. Hoje eu esperei uma hora na chuva. Eu não quero mais uma desculpa. Eu quero um calendário na sua geladeira.|You apologized for forgetting the dinner, and I accepted. You apologized for forgetting the movie, and I accepted. Today I waited in the rain for an hour. I do not want another apology. I want a calendar on your fridge.|What is the speaker’s complaint?|The other person forgets their plans.|The other person never says sorry.|The other person cannot cook.|A pessoa sempre pede desculpas; o problema é que sempre esquece. Por isso o calendário.
L|Eles me convenceram a ficar.||They persuaded me to stay.#*Persuaded me* quase perde o *d* do fim.
T|w:compromise|Ela queria um cachorro, e eu não queria bicho nenhum. Nós conversamos durante um mês. No fim, cada um cedeu um pouco. Agora nós temos um peixe chamado Rex. Ninguém está muito feliz, mas ninguém precisa sair com ele na chuva.|She wanted a dog, and I did not want any animals. We talked for a month. In the end, each of us gave up a little. Now we have a fish called Rex. Nobody is very happy, but nobody has to walk him in the rain.|How did they solve the problem?|They found a middle way.|She got what she wanted.|They stopped talking to each other.|Nem cachorro, nem casa sem bicho: um peixe. É um *compromise*, um meio-termo.
H|w:cheat|Ele colou na prova.|He cheated on the test.|He sat down for the test.|He treated the guest.|*Cheated* começa com o som de “tch”.
T|repto|Obrigado a todos por virem. Como vocês sabem, dona Clara trabalhou aqui por trinta anos. Ontem ela me disse que quer descansar. Eu tentei convencê-la a ficar, e ela riu. Então, em vez de um contrato, eu comprei um bolo.|Thank you all for coming. As you know, Clara has worked here for thirty years. Yesterday she told me that she wants to rest. I tried to persuade her to stay, and she laughed. So, instead of a contract, I bought a cake.|What is happening?|A goodbye party.|A job interview.|A wedding.|Ela vai parar de trabalhar depois de trinta anos, e há um bolo: é uma festa de despedida.
L|Eles chegaram a um acordo ontem.|chegar a = reach|They reached an agreement yesterday.#*Reached an* se junta: “rítxtan”.
T|repdoing|O meu irmão nega ter comido a torta. Ele diz que foi o cachorro. É uma boa história, mas tem dois problemas. O cachorro está na casa da minha tia desde sexta-feira. E o meu irmão tem chocolate no nariz.|My brother denies eating the pie. He says that it was the dog. It is a good story, but there are two problems. The dog has been at my aunt’s house since Friday. And my brother has chocolate on his nose.|Who ate the pie?|The brother.|The dog.|The aunt.|O cachorro nem estava em casa, e o irmão tem chocolate no nariz.
L|Não há desculpa para isso.|isso, aqui = that|There is no excuse for that.#Aqui *excuse* termina com som de *s*: “iquisquiús”.
`;

/* ---------- ler ---------- */
const STORY={title:"The Man Who Signed",art:"s27",news:[["bakery","padaria"],["signature","assinatura"],["signed","assinou"],["spoon","colher"],["side","lado"],["pointed","apontou"],["office","escritório"],["safe","seguro"]],
G:`suggested=suggest:sugerir|front=frente|tess=nome da sobrinha|marco=nome do irmão de Tess|marco's=de Marco|walter=nome do tio|okafor=sobrenome da vizinha|quinn=sobrenome do vendedor de sapatos|dale=sobrenome do homem da prefeitura|dale's=do senhor Dale|mrs=senhora|mr=senhor|residents=resident:morador|bakery=padaria|thursday=quinta-feira|newspaper=jornal|lawyer=advogado|shoes=shoe:sapato|twelve=doze|side=lado|hall=prefeitura (city hall)|nephew=sobrinho|continued=continue:continuar|workshop=oficina|clock=relógio|signature=assinatura|signed=sign:assinar|sign=assinar|pointed=point:apontar|morning=manhã|laugh=rir|shouting=shout:gritar|throw=jogar|coffee=café|hit=bater|spoon=colher|table=mesa|silence=silêncio|three=três|weeks=week:semana|uncle=tio|right=direito|eyes=eye:olho|office=escritório|price=preço|stairs=escada|ladder=escada de mão|safe=seguro, sem perigo|angry=bravo|coat=casaco|outside=para fora|followed=follow:seguir|rain=chuva|else=mais|old=velho|woman=mulher|silver=prateado|hair=cabelo|blue=azul|name=nome|question=pergunta|worked=work:funcionar|quiet=silencioso|floor=chão|chair=cadeira|lie=mentir|lying=lie:mentir|everybody=todo mundo|number=número|nobody=ninguém|deny=negar|bad=ruim|once=uma vez|sat=sit:sentar|down=para baixo`,
text:[
[["The residents met again on Thursday, this time in the back of the bakery.","Os moradores se reuniram de novo na quinta, desta vez nos fundos da padaria."],["Mrs. Okafor suggested writing to the newspaper, and somebody else recommended calling a lawyer.","A senhora Okafor sugeriu escrever para o jornal, e outra pessoa recomendou chamar um advogado."],["Then Mr. Quinn, who sold shoes at number twelve, stood up.","Então o senhor Quinn, que vendia sapatos no número doze, se levantou."],["“Before we choose a solution, I want to know who is on our side,” he said.","“Antes de escolher uma solução, eu quero saber quem está do nosso lado”, ele disse."],["“One of us has already agreed to sell.”","“Um de nós já concordou em vender.”"]],
[["The room went quiet.","A sala ficou em silêncio."],["“My nephew works at the city hall,” he continued. “He saw the agreement.","“O meu sobrinho trabalha na prefeitura”, ele continuou. “Ele viu o acordo."],["It is for the clock workshop, and it has a signature on it.”","É da oficina de relógios, e tem uma assinatura nele.”"],["He pointed at Marco. “I asked him this morning, and he accused me of lying.","Ele apontou para Marco. “Eu perguntei a ele hoje de manhã, e ele me acusou de mentir."],["Let him deny it now, in front of everybody.”","Que ele negue agora, na frente de todo mundo.”"]],
[["Tess waited for her brother to laugh, but he was looking at the floor.","Tess esperou o irmão rir, mas ele estava olhando para o chão."],["“I do not deny it,” he said at last. “I signed.”","“Eu não nego”, ele disse por fim. “Eu assinei.”"],["People started shouting. A woman threatened to throw her coffee at him.","As pessoas começaram a gritar. Uma mulher ameaçou jogar o café nele."],["Mrs. Okafor hit the table with a spoon until there was silence. “Let the man speak,” she said.","A senhora Okafor bateu na mesa com uma colher até fazer silêncio. “Deixem o homem falar”, ela disse."]],
[["“It was three weeks ago,” said Marco. “Last year, when his eyes got bad, Uncle Walter gave me the right to sign for him.","“Foi há três semanas”, disse Marco. “No ano passado, quando a vista dele piorou, o tio Walter me deu o direito de assinar por ele."],["Mr. Dale came to my office and persuaded me to sell before the price went down.","O senhor Dale foi ao meu escritório e me convenceu a vender antes que o preço caísse."],["I thought about those stairs, and about that ladder. I wanted him to live in a safe place.","Eu pensei naquela escada, e na escada de mão. Eu queria que ele morasse num lugar seguro."],["I know that this is not an excuse. I should have asked him first, and I apologize to all of you.”","Eu sei que isso não é desculpa. Eu deveria ter perguntado a ele antes, e peço desculpas a todos vocês.”"]],
[["“And when were you going to tell me?” asked Tess.","“E quando você ia me contar?”, perguntou Tess."],["“Every day,” said Marco. “I was going to tell you every day.”","“Todo dia”, disse Marco. “Eu ia te contar todo dia.”"],["She was so angry that she could not look at him. She took her coat and went outside.","Ela estava tão brava que não conseguia olhar para ele. Ela pegou o casaco e foi para fora."]],
[["He followed her into the rain.","Ele foi atrás dela na chuva."],["“You do not have to forgive me,” he said, “but there is something else.","“Você não precisa me perdoar”, ele disse, “mas tem outra coisa."],["On the day I signed, an old woman was sitting in Mr. Dale’s office. She had silver hair and a blue coat.","No dia em que eu assinei, uma senhora idosa estava sentada no escritório do senhor Dale. Ela tinha cabelo prateado e um casaco azul."],["She did not say her name. She only asked me one question.”","Ela não disse o nome. Ela só me fez uma pergunta.”"],["“What question?”","“Que pergunta?”"],["“She asked if the blue clock still worked.”","“Ela perguntou se o relógio azul ainda funcionava.”"]]],
ask:[
{q:"What did Marco do?",o:["He agreed to sell the workshop.","He stole the agreement.","He wrote to the newspaper."],p:"repdoing",why:"*I do not deny it. I signed.* Ele assinou o acordo de venda da oficina."},
{q:"Why did he do it?",o:["He was worried about his uncle.","He needed the money.","He wanted to help Mr. Quinn."],p:"repto",why:"*I thought about those stairs, and about that ladder. I wanted him to live in a safe place.*"},
{q:"Why is the woman in the blue coat important?",o:["She already knew about the clock.","She wants to buy shoes.","She is Mr. Dale’s boss."],p:"w:agreement",why:"*She asked if the blue clock still worked.* Ela conhecia o relógio."}],
write:{q:"What did Mr. Quinn accuse Marco of?",start:"He accused",pt:"Ele acusou Marco de vender a oficina.",nota:"",en:"{He|Mr. Quinn} accused {him|Marco} of {selling|having sold} {the workshop|the clock workshop|it}."},
free:{pt:"Conte uma discussão que você teve ou viu, e como ela terminou.",min:2,max:4,points:[["*accused … of*, *apologized for* ou *insisted on*"," (?:accus\\w+ \\w+ (?:\\w+ )?of|apologiz\\w+ (?:to \\w+ (?:\\w+ )?)?for|insist\\w+ on) ","She accused me of lying."],["*suggested*, *admitted* ou *denied* com *-ing*"," (?:suggest|recommend|admit|den)\\w+ (?:not )?\\w+ing ","He admitted breaking the cup."],["*argument*, *agreement*, *solution* ou *compromise*"," (?:argument|agreement|solution|compromise)s? ","We found a solution."]],model:"My sister and I had an argument about the car. She accused me of driving too fast. I admitted breaking the light, and she suggested paying half. It was a good solution."}};

/* ---------- regras desta unidade no corretor ---------- */
const P="(?:me|you|him|her|us|them|it|marco|someone|somebody|anyone|\\w+ \\w+)";
const TUTOR={verbs:"accuse apologize recommend insist threaten encourage forbid/forbade/forbidden/forbidding criticize congratulate persuade claim cheat copy resign compromise forgive/forgave/forgiven suggest admit/admitted/admitted/admitting deny",
find:{repdoing:/ (?:suggest|recommend|admit|den)(?:s|ed|ted|ies|ied|y)? (?:to )?(?:not )?\w+ing | suggest(?:s|ed)? (?:that )?(?:i|he|she|we|they|you) /,repprep:/ (?:accus|criticiz|congratulat|forg|thank)\w* \w+ (?:\w+ )?(?:of|for|on) | accuse you of | accused of | (?:apologiz|insist)\w* (?:for|on) /,repto:/ (?:persuad|convinc|encourag|forb[ai]d)\w* \w+ (?:not )?to | (?:threaten|claim|agre|promis)\w* (?:not )?to /},
rules:[
[/ (?:suggest|recommend)(?:s|ed|ing)? (?:me|him|her|us|them|you) (?:to |\w+ing)/,"repdoing","*Suggest* e *recommend* não levam a pessoa: *she suggested **going***, sem *me* e sem *to*."],
[/ (?:suggest|recommend)(?:s|ed|ing)? (?:not )?to (?!me|him|her|us|them|you)\w+/,"repdoing","*Suggest* e *recommend* pedem *-ing*, e não *to*: *she suggested **going***."],
[/ (?:admit|admits|admitted|deny|denies|denied) (?:not )?to (?!\w+ing)\w+/,"repdoing","*Admit* e *deny* pedem *-ing*: *he admitted **stealing***."],
[/ (?:suggest|recommend|admit|den)(?:s|ed|ted|ies|ied|y)? (?:have|go|book|reserve|take|steal|copy|change|start|wait|break|see|bring|call|pay)(?: |$)/,"repdoing","Depois deste verbo, o outro leva *-ing*, como *going*, *booking*.",/ (?:suggest|recommend|admit|den)\w* \w+ing /],
[new RegExp(" accus\\w* "+P+" (?:for|to|by|with|in) "),"repprep","Acusar **de** é *accuse **of***, e depois o verbo leva *-ing*."],
[new RegExp(" accus\\w* "+P+" (?:lying|stealing|cheating|taking) "),"repprep","Faltou a palavrinha: *accuse someone **of***."],
[/ accused (?:for|to|by) \w+ing | accused to /,"repprep","Acusar **de** é *accuse **of***, e depois o verbo leva *-ing*."],
[/ apologiz\w* (?:of|by|about|to (?!me|him|her|us|them|you|my|his|the|all|every)) ?/,"repprep","Desculpar-se **por** é *apologize **for***, e depois o verbo leva *-ing*."],
[/ apologiz\w* (?:me|my ?self|her ?self|him ?self|your ?self) /,"w:apologize","“Se desculpar” não leva *me* nem *myself*: só *apologize*."],
[/ insist\w* (?:in|to|at|for|about|of) /,"repprep","Insistir **em** é *insist **on***, e depois o verbo leva *-ing*."],
[/ insist\w* \w+ing /,"repprep","Faltou a palavrinha: *insist **on*** + *-ing*."],
[new RegExp(" congratulat\\w* "+P+" (?:by|of|to|with|because) "),"repprep","Parabenizar **por** é *congratulate someone **on***, e depois o verbo leva *-ing*."],
[new RegExp(" (?:criticiz|forgiv|forgav)\\w* "+P+" (?:by|of|to|on|because) "),"repprep","Criticar ou perdoar alguém **por** é com ***for***, e depois o verbo leva *-ing*."],
[/ (?:of|for|on) (?:lie|steal|cheat|spend|pass|pay|shout|yell|say|tell|arrive|be|drive|lose|forget|win|help|copy|sell) /,"repprep","Depois de *of*, *for* e *on*, o verbo leva *-ing*: *of **lying***, *for **being***.",/ (?:of|for|on) \w+ing /],
[/ (?:persuad|convinc|encourag)\w* (?:me|him|her|us|them|you) (?:of|in|for|on|at) /,"repto","Convencer alguém **a** fazer é *persuade someone **to*** + verbo."],
[/ (?:persuad|convinc|encourag)\w* (?:me|him|her|us|them|you) (?:not )?(?!to|that|not|in|on|at|yesterday|very|a|with)\w+/,"repto","Faltou o *to*: *persuade someone **to*** + verbo.",/ (?:persuad|convinc|encourag)\w* \w+ (?:not )?to /],
[/ (?:persuad|convinc|encourag)\w* to /,"repto","Diga quem: *persuade **me** to stay*.",/ (?:persuad|convinc|encourag)\w* (?:me|him|her|us|them|you) /],
[/ (?:persuad|convinc|encourag)\w* (?:me|him|her|us|them|you) to not /,"repto","O *not* vem antes do *to*: *persuaded me **not to** go*."],
[/ threaten\w* (?:of|in|with|\w+ing|call|leave|resign|quit|tell)(?: |$)/,"repto","Ameaçar fazer é *threaten **to*** + verbo.",/ threaten\w* to /],
[/ (?:forbade|forbid|forbids|forbidden) (?:me|him|her|us|them|you) (?:of|for|drink|drinking|smoke|smoking)/,"repto","Proibir alguém **de** fazer é *forbid someone **to*** + verbo."],
[/ (?:denied|admitted|claims?|claimed|suggested) that (?:copied|stole|took|saw|did|knows?|had) /,"repdoing","Depois de *that*, diga quem: *he denied that **he** copied it*. Ou use só *-ing*: *he denied copying it*."],
[/ a (?:\w+ )?behavior /,"w:behavior","*Behavior* anda sem *a*: *What strange behavior!*"],
[/ claim(?:s|ed)? (?:know|have|see|knowing|having|seeing) /,"repto","Depois de *claim* vem *to* + verbo, ou *that*: *he claims **to know***."],
[/ (?:made|make|do|did) a? ?(?:excuse|excuses|apolog\w+) /,"w:apologize","Pedir desculpas é *apologize*. *Make excuses* é inventar pretextos.",/ apologiz/],
[/ (?:ask|asks|asked|asking) (?:for )?(?:my |his |her |your )?(?:resignation|demission|dismissal) /,"w:resign","“Pedir demissão” é um verbo só: *resign*."],
[/ (?:arrive|arrived|arrives|came|come|get|got|reached) (?:in|at|on) an? agreement /,"w:agreement","Chegar a um acordo é *reach an agreement*, sem palavrinha.",/ agreement /]
],
friend:`excuse|apology|*Apology* é o pedido de desculpas. O pretexto é *excuse*.
excuse|sorry|*Sorry* é para se desculpar. O pretexto que alguém dá é *excuse*.
argument|discussion|*Discussion* é troca de ideias, sem briga. Discussão com briga é *argument*.
discussion|argument|*Argument* é briga de palavras. O debate de ideias é *discussion*.
complaint|reclamation|*Reclamation* é outra coisa em inglês. A reclamação é *complaint*.
complaint|complain|*Complain* é o verbo reclamar. “Reclamação” é *complaint*.
compromise|commitment|*Commitment* é um compromisso que se assume. O meio-termo é *compromise*.
colleague|classmate|*Classmate* é da escola. O colega de trabalho é *colleague*.
colleague|college|*College* é a faculdade. O colega é *colleague*.
cheat|glue|*Glue* é cola de papel. Colar na prova é *cheat*.
cheat|paste|*Paste* é colar um texto. Colar na prova é *cheat*.
behavior|behave|*Behave* é o verbo. “Comportamento” é *behavior*.
agreement|agree|*Agree* é o verbo concordar. “Acordo” é *agreement*.
forbid|prohibit|*Prohibit* aparece mais em leis e placas. Aqui o curso usa *forbid*.
resign|fire|*Fire* é demitir alguém. Quem sai por vontade própria *resigns*.
claim|clame|Escreve-se *claim*.
solution|resolution|*Resolution* é uma decisão. A saída de um problema é *solution*.`,
same:`apologized to me for => apologized for
convinced => persuaded
co worker => colleague
co workers => colleagues
coworkers => colleagues
coworker => colleague`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"27",title:"Sugeriu ir, acusou de, convenceu a",sub:"suggested going, accused him of",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
