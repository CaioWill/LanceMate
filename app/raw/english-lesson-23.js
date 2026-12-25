/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 23: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Se eu soubesse do risco, eu não teria ido.|já passou; soubesse de = had known about|If I had known {about|of} the risk, I would not have gone.
A|Se você tivesse me avisado, eu teria esperado.|avisar, aqui = warn|If you had {warned|told} me, I would have waited.
A|Se ela tivesse tido mais cuidado, não teria caído.|ter cuidado = be careful|If she had been more careful, she would not have fallen{| down}.
A|Se ele não tivesse notado o aviso, teria entrado.|notar = notice; aviso = warning|If he had not {noticed|seen} the warning, he would have {gone in|entered|come in|gone inside}.
A|Eu teria te ajudado.||I would have helped you.
A|Ela não teria sobrevivido.|sobreviver = survive|She would not have survived.
A|O que você teria feito?||What would you have done{| instead}?
A|Se a ambulância tivesse chegado antes, ele teria sobrevivido.|antes, aqui = earlier|If the ambulance had {arrived|come|gotten there} {earlier|sooner}, he would have survived.
A|Nós teríamos evitado a batida.|batida = crash|We would have {avoided|prevented} the crash.
A|Se eu não tivesse ignorado o aviso, nada teria acontecido.|ignorar = ignore|If I had not ignored the warning, nothing would have happened.
A|Você teria feito a mesma escolha?|fazer uma escolha = make a choice|Would you have made the same {choice|decision}?
A|Eu poderia ter morrido.|poderia ter = could have|I could have died.
A|Se nós tivéssemos reagido mais rápido, teríamos salvado o gato.|reagir = react; salvar = save|If we had reacted {faster|more quickly|quicker}, we would have saved the cat.
A|O resultado teria sido diferente.||The {result|outcome} would have been different.
A|Ele não teria cometido esse erro.|cometer um erro = make a mistake|He would not have made {that|this} mistake.
A|Se você tivesse chamado, eu teria vindo imediatamente.|chamar = call|If you had called{| me}, I would have come {immediately|right away}.
A|Ela poderia ter perdido a última chance.||She {could|might} have {lost|missed} {her|the} last chance.
A|Se eles tivessem tido seguro, não teriam perdido tudo.|seguro = insurance|If they had had insurance, they would not have lost {everything|it all}.
A|Teria sido minha culpa.|culpa = fault|It would have been {my fault|my mistake}.
A|Eu teria te dado outra chance.||I would have given you {another|a second|one more} chance.
B|Foi só um erro.||It was {just|only} a mistake.
B|Não vale o risco.|vale o = is worth the|It is not worth the risk.
B|Isto é uma emergência!||{This|It} is an emergency!
B|Alguém chamou uma ambulância?||{Did {someone|somebody|anyone|anybody} call|Has {someone|somebody|anyone|anybody} called} {|for }an ambulance?
B|A vítima está viva?||Is the victim {|still }alive?
B|Houve alguma testemunha?|testemunha = witness|Were there any witnesses?
B|Por que você me ignorou?||Why did you ignore me?
B|Não me culpe.|culpar = blame|Do not blame me.
B|A culpa não é de ninguém.|não é de ninguém = is nobody’s|{It is {nobody's|no one's} fault|{Nobody|No one} is to blame}.
B|O seguro do carro é caro.||{Car insurance|The car insurance|The insurance for the car} is expensive.
B|Foi uma escolha difícil.||It was a {difficult|hard|tough} choice.
B|Qual foi o resultado?||What was the {result|outcome}?
B|Ele é um motorista descuidado.|descuidado = careless|He is a {careless|reckless} driver.
B|Os bombeiros resgataram o gato.|bombeiro = firefighter; resgatar = rescue|{The {firefighters|firemen}|Firefighters} {rescued|have rescued|saved} the cat.
B|A batida não foi grave.|grave = serious|The crash was not {serious|bad}.
B|A chuva danificou o telhado.|danificar = damage|The rain {damaged|has damaged} the roof.
B|Ela reagiu bem à notícia.||She reacted well to the news.
B|Você notou alguma coisa estranha?|alguma coisa, na pergunta = anything|{Did you {notice|see}|Have you noticed} {anything|something} strange?
B|Tome cuidado com essa faca!||Be careful with {that|this} knife!
B|Venha aqui imediatamente.||Come here {immediately|right away|right now|now|at once}.
C|A testemunha viu a batida.||The witness saw the {crash|accident|collision}.
C|O resgate salvou três vítimas.|resgate = rescue|The rescue {saved|rescued} three victims.
C|Nós podemos prevenir este tipo de acidente.|tipo = kind|We can prevent {this {kind|type|sort} of accident|accidents like this}.
C|Ela foi descuidada e cometeu um erro.||She was careless and made a mistake.
C|O seguro vai pagar o dano.|pagar, aqui = pay for|The insurance {will|is going to} {pay for|cover} the damage.
C|Eles culparam a vítima.||They blamed the victim.
C|Se ninguém tivesse notado o fogo, eles não teriam sobrevivido.||If {nobody|no one} had noticed the fire, they would not have survived.
C|O médico evitou mais danos.|evitar que aconteça = prevent; dano, sem plural = damage|The doctor {prevented|avoided} {more|further} damage.
C|Não corra esse risco.|correr um risco = take a risk|Do not {take|run} {that|this} risk.
C|Este é o seu último aviso.||This is your {last|final} warning.
C|Se ele tivesse reagido imediatamente, teria evitado a batida.||If he had reacted {immediately|right away}, he would have {avoided|prevented} the crash.
C|O gato ainda está vivo?||Is the cat {still alive|alive still}?
C|A ambulância chegou em cinco minutos.||The ambulance {arrived|came|got here|got there} in five minutes.
C|Em uma emergência, ligue para este número.||{In an emergency|In case of emergency}, {call|dial} this number.
C|Não ignore as testemunhas.||Do not ignore the witnesses.
C|Eu me culpo pelo resultado.|me culpar = blame myself|I blame myself for the {result|results}.
C|A culpa é dele, e não sua.|dele, depois de is = his; sua, no fim = yours|It is his fault, {|and }not yours.
C|Se você fosse mais cuidadoso, não perderia essa chance.|cuidadoso = careful; perder uma chance = miss|If you were more careful, you would not {miss|lose} {that|this} chance.
C|O motorista descuidado foi resgatado vivo.||The {careless|reckless} driver was {rescued|saved} alive.
C|Prevenir uma emergência é a melhor escolha.||{{Preventing|To prevent} an emergency is the best choice|The best choice is {to prevent|preventing} an emergency}.
D|Eu queria não ter ignorado o aviso.|queria, aqui = I wish|I wish {|that }I had not ignored the warning.
D|A vítima foi levada para o hospital.||{The victim was taken to {the |}hospital|They took the victim to {the |}hospital}.
D|Você sabe quem viu a batida?||Do you know who {saw|witnessed} the crash?
D|Embora fosse uma emergência, ninguém reagiu.||{Although|Even though|Though} it was an emergency, {nobody|no one} reacted.
D|Ela disse que a culpa era dela.|a culpa era dela = it was her fault|She said {that |}it was her fault.
D|Eu me arrependo da minha escolha.||I regret my choice.
D|Nós mandamos consertar o dano.||We {had|got} the damage {fixed|repaired}.
D|A testemunha cujo carro estava estacionado viu tudo.|estacionado = parked|The witness whose car was parked saw everything.
D|Eles deveriam ter chamado uma ambulância.||They should have called {an|for an} ambulance.
D|Se você não tomar cuidado, vai se machucar.|se machucar = get hurt|If you are not careful, you {will|are going to} {get hurt|hurt yourself|be hurt}.
D|Quantas pessoas sobreviveram?||How many people survived?
D|Ele perguntou se nós tínhamos seguro.||He asked {|us }{if|whether} we had insurance.
D|O gato foi resgatado pelos vizinhos.||The cat was {rescued|saved} by the neighbors.
D|Pare de culpar os outros.||Stop blaming {other people|others|everyone else}.
D|Existe muito risco neste negócio?|negócio = business|Is there {a lot of|much} risk in this business?
D|Quando eu cheguei, ele já tinha notado o erro.||When I arrived, he had already noticed the mistake.
D|É mais barato prevenir do que consertar.||It is cheaper to prevent than to {fix|repair}.
D|Os dois estão vivos.|os dois = both|{Both are alive|Both of them are alive|They are both alive|The two of them are alive}.
D|Você teria uma chance melhor se praticasse.||You would have a better chance if you practiced.
D|Ele é tão descuidado quanto o irmão.||He is as careless as his brother{| is}.
E|Desculpe, o erro foi meu.|o erro foi meu = it was my mistake|{I am sorry|Sorry}, {it was my mistake|the mistake was mine}.
E|O que você teria feito no meu lugar?|no meu lugar = in my place|What would you have done in my {place|shoes|position}?
E|O médico quer ver os resultados hoje.||{The doctor|My doctor} wants to see the results today.
E|Eu preciso de uma resposta imediatamente.||I need an answer {immediately|right away|right now}.
E|Eu teria ligado, mas o meu celular estava sem bateria.|estava sem bateria = was dead|I would have called, but my {phone|cell phone} {was dead|had died|had no battery|ran out of battery|was out of battery}.
E|Por que você não me contou?||Why {did you not|have you not} {tell|told} me?
E|Se eu soubesse, teria trazido um guarda-chuva.|já passou|If I had known, I would have {brought|taken} {an|my} umbrella.
E|Tudo teria sido mais fácil.||Everything would have been {|so |much |a lot }easier.
E|Nós quase perdemos o nosso voo.|quase = almost|We {almost|nearly} missed our flight.
E|Você teria gostado da festa.||You would have {liked|enjoyed|loved} the party.
E|Ainda não é tarde demais.|ainda não = not … yet|It is not too late{| yet}.
E|Quanto custou o conserto?|conserto = repair|How much did the {repair|repairs} cost?
E|Você se machucou?|a pergunta é sobre agora = are you hurt|{Are you {hurt|injured}|Did you {get hurt|hurt yourself}}?
E|Eu não teria conseguido sem você.|conseguir, aqui = do it|I {would|could} not have done {it|this|that} without you.
E|Eu deveria ter escutado a minha mãe.|escutar, aqui = listen to|I should have listened to my {mother|mom}.
E|Aonde você teria ido?||Where would you have gone?
E|Ainda bem que você está aqui.|ainda bem que, aqui = I am glad|I am {|so }{glad|happy} {|that }you are here.
E|Ela não teve culpa.|foi culpa dela = it was her fault|It was not her fault.
E|Se eu tivesse levado dinheiro, teria comprado os dois.|levar comigo = bring; os dois = both|If I had {brought|taken|had} {|the |some }money, I would have bought {both|both of them|them both}.
E|O pior já passou.|o pior = the worst; já passou, aqui = is over|The worst {is over|has passed|is behind us}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["mistake","erro","make a mistake",/\bmistakes?\b/,"Erro a gente *make*, e não *do*: *I **made** a mistake*."],
["risk","risco","take a risk",/\brisks?\b/],
["chance","chance, oportunidade","a second chance",/\bchances?\b/],
["choice","escolha","make a choice",/\bchoices?\b/,"Soa “tchóis”. O verbo é *choose*."],
["result","resultado","the test result",/\bresults?\b/],
["emergency","emergência","in an emergency",/\bemergenc(y|ies)\b/,"Com *an*: *an emergency*."],
["ambulance","ambulância","call an ambulance",/\bambulances?\b/,"A força fica no começo: “ÉMbiulans”."],
["rescue","resgatar, resgate","rescue the cat",/\brescu(e|es|ed|ing)\b/],
["survive","sobreviver","survive the crash",/\bsurviv(e|es|ed|ing)\b/],
["crash","batida","a car crash",/\bcrash(es|ed|ing)?\b/,"","acidente|colisão".split("|")],
["damage","dano, danificar","damage the roof",/\bdamag(e|es|ed|ing)\b/,"Sem plural: *a lot of damage*.","estrago|estragar".split("|")],
["prevent","evitar, prevenir","prevent an accident",/\bprevent(s|ed|ing)?\b/,"É evitar que aconteça. Fugir de algo é *avoid*."],
["careful","cuidadoso","be careful",/\bcareful\b/],
["careless","descuidado","a careless driver",/\bcareless\b/,"O final *-less* quer dizer “sem”: sem cuidado."],
["warning","aviso, alerta","a warning sign",/\bwarnings?\b/],
["ignore","ignorar","ignore the noise",/\bignor(e|es|ed|ing)\b/],
["notice","notar, perceber","notice the change",/\bnotic(e|es|ed|ing)\b/,"Não é “notícia”, que é *news*.","reparar".split("|")],
["blame","culpar","blame the driver",/\bblam(e|es|ed|ing)\b/],
["fault","culpa","It is my fault.",/\bfaults?\b/,"De quem é a culpa: *my fault, his fault*."],
["insurance","seguro","car insurance",/\binsurance\b/,"Seguro sem perigo é outra palavra: *safe*."],
["victim","vítima","help the victim",/\bvictims?\b/],
["witness","testemunha","the only witness",/\bwitness(es)?\b/],
["alive","vivo","still alive",/\balive\b/,"Vem depois do *be*: *he is alive*. Antes de coisa não entra."],
["react","reagir","react fast",/\breact(s|ed|ing)?\b/],
["immediately","imediatamente","leave immediately",/\bimmediately\b/,"","na hora|já|agora mesmo|de imediato".split("|")]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Ontem choveu, e você estava sem guarda-chuva. “Se eu soubesse, teria trazido um.” Como diria?",["If I knew, I would bring one.","If I would have known, I had brought one.","If I had known, I would have brought one."],2,"Tudo já passou e não dá para mudar. Cada parte ganha uma peça a mais. Errar neste passo não conta."]}],
[{r:[["*If I **had known**, I **would have gone**.*","Se eu soubesse, teria ido. Mas eu não sabia, e não fui."],["*She **would have helped** you.*","Ela teria te ajudado. Mas não ajudou."],["*I **could have died**.*","Eu poderia ter morrido. Ainda bem que não morri."]]},
 {q:["d1","*If he had seen the car, he would have stopped.* Ele parou?",["Sim","Não"],1,"A frase imagina um passado que não aconteceu. Ele não viu o carro e não parou."]},
 {q:["d2","*If I had time, I would help you.* Isto fala de quando?",["De agora","De ontem"],0,"Só *had time* e *would help* falam de agora. Para ontem: *If I had had time, I would have helped you*."]}],
[{t:"São duas partes. A do **se** leva *had* + a terceira forma. A do **resultado** leva *would have* + a terceira forma."},
 {r:[["se","If I **had known**…"],["resultado","…I **would have gone**."],["não","If I **had not** gone… I **would not have** seen it."],["pergunta","What **would** you **have done**?"]]},
 {t:"A ordem pode trocar: *I would have gone if I had known*. Aí some a vírgula."},
 {h:"Poderia ter"},{t:"Quando era só uma possibilidade, troque *would* por *could*: *You **could have** called me*."},
 {t:"Na fala, *would have* encolhe: “uúdav”. Na escrita curta: *I would've*, *I'd have*."}],
[{r:[["*If I **had known**…*","Não *if I would have known*.","Na parte do *if* não entra *would*."],["*I would **have** gone.*","Não *I would gone* nem *I would has gone*.","Depois de *would*, sempre *have*, inteiro."],["*I would have **gone**.*","Não *would have went*.","É a terceira forma: *gone*, *done*, *seen*."],["*I **would have** helped.*","*I had helped* é “eu tinha ajudado”.","“Teria” é *would have*."]]}],
[],
[{r:[["Se tivesse…","*If I **had known**, …*"],["…teria","*I **would have gone**.*"],["Poderia ter","*You **could have called**.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"cond3",q:"“Se eu soubesse, teria ido.” Já passou. Complete:",f:"If I ___, I would have gone.",o:["knew","had known","would have known"],a:1,why:"Na parte do *if*: *had* + a terceira forma, *known*."},
{p:"cond3",q:"“Se você não tivesse me avisado…” Complete:",f:"If you ___ warned me…",o:["had not","did not have","would not have"],a:0,why:"O *not* vem logo depois de *had*."},
{p:"wouldhave",q:"“Ela teria ajudado.” Complete:",f:"She ___ helped.",o:["had","would had","would have"],a:2,why:"“Teria” é *would have*. O *have* não muda, nem com *she*."},
{p:"wouldhave",q:"“O que você teria feito?” Qual está certa?",f:"",o:["What would you have done?","What you would have done?","What would have you done?"],a:0,why:"Só o *would* passa para a frente de *you*."},
{p:"couldhave",q:"“Você poderia ter ligado.” Complete:",f:"You ___ called.",o:["could","could have","can have"],a:1,why:"“Poderia ter” é *could have* + a terceira forma."},
{p:"w:fault",q:"“A culpa é minha.” Qual está certa?",f:"",o:["It is my blame.","The fault is me.","It is my fault."],a:2,why:"A culpa de alguém é *fault*. *Blame* é o verbo culpar."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
cond3|Se eu tivesse estudado, eu teria passado.|passar na prova = pass|If I had studied, I would have passed.
cond3|Se nós tivéssemos saído mais cedo, não teríamos perdido o ônibus.||If we had left earlier, we would not have missed the bus.
cond3|Se ela não tivesse ligado, eu teria esquecido.||If she had not called, I would have forgotten.
cond3|O que você teria dito se ele tivesse perguntado?||What would you have said if he had asked?
wouldhave|Eu teria comprado o azul.|o azul = the blue one|I would have bought the blue one.
wouldhave|Eles não teriam gostado do filme.||They would not have {liked|enjoyed} the {movie|film}.
wouldhave|Ela teria aceitado?|aceitar = accept|Would she have {accepted|said yes}?
wouldhave|Teria sido muito caro.||It would have been {very|too} expensive.
couldhave|Você poderia ter se machucado.|se machucar = get hurt|You could have {gotten hurt|been hurt|hurt yourself}.
couldhave|Nós poderíamos ter ficado em casa.||We could have stayed {home|at home}.
couldhave|Ele poderia ter me contado a verdade.||He could have told me the truth.
couldhave|Poderia ter sido pior.||It {could|might} have been worse.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|wouldhave|Eu teria ido.|I would have gone.|I would go.|I will have gone.|*Would have* encolhe na fala e soa “uúdav”.
L|Se eu soubesse, teria ligado.|já passou|If I had known, I would have called.#*Would have called* sai numa peça só: “uúdav cóld”.
T|cond3|Eu tranquei a porta, mas deixei a janela da cozinha aberta. Só percebi quando voltei do trabalho. A televisão tinha sumido, e o computador também. A polícia disse que levou menos de cinco minutos.|I locked the door, but I left the kitchen window open. I only noticed when I came back from work. The TV was gone, and so was the computer. The police said that it took less than five minutes.|What would have prevented this?|Closing the window.|Locking the door.|Staying up late.|A porta estava trancada. Foi pela janela aberta que entraram.
L|Você poderia ter se machucado.|se machucar = get hurt|You could have gotten hurt.#*Could have* soa “cúdav”, com o *l* mudo.
T|w:insurance|Boa tarde. Estou ligando por causa do meu carro. Uma árvore caiu em cima dele durante a tempestade. Ninguém se machucou, mas o vidro da frente quebrou, e a porta não abre. Eu queria saber se o meu contrato cobre isso.|Good afternoon. I am calling about my car. A tree fell on it during the storm. Nobody was hurt, but the front window is broken, and the door does not open. I would like to know if my contract covers this.|Who is she probably talking to?|An insurance company.|A hospital.|The weather service.|Ela pergunta se o contrato cobre o estrago. Isso é com o seguro.
H|w:careless|Ele foi descuidado.|He was careless.|He was careful.|He was at Carol’s.|*Careless* termina com som de *s*; *careful*, com som de *l*.
T|couldhave|Eu quase não fui àquela festa. Estava cansado, chovia e eu não conhecia ninguém. Aí a minha irmã insistiu, e eu fui por uma hora. Foi lá que eu conheci a sua mãe. Pense nisso quando quiser ficar em casa.|I almost did not go to that party. I was tired, it was raining, and I did not know anybody. Then my sister insisted, so I went for one hour. That is where I met your mother. Think about it when you want to stay home.|What is the speaker’s message?|One small choice can change your life.|Parties are always boring.|You should not go out in the rain.|Ele quase ficou em casa. Se tivesse ficado, não teria conhecido a mãe da pessoa.
L|Não foi culpa sua.|culpa = fault|It was not your fault.#*Fault* soa “fólt”.
T|w:blame|Eu não estou bravo por causa do dinheiro. Todo mundo erra. O que me incomoda é que você sabia desde segunda-feira e não me disse nada. Se você tivesse me contado, nós teríamos resolvido isso juntos.|I am not angry about the money. Everybody makes mistakes. What bothers me is that you knew on Monday, and you did not tell me anything. If you had told me, we would have solved this together.|Why is he upset?|The other person hid the problem.|The other person lost the money.|The other person works too much.|Ele diz que não é pelo dinheiro: *you knew on Monday, and you did not tell me anything*.
L|O que ela teria feito?||What would she have done?#*Would she have* se junta, e o *have* quase some: “uúd-xi-av”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Light in the Workshop",art:"s23",news:[["workshop","oficina"],["panic","entrar em pânico"],["upstairs","no andar de cima"],["ladder","escada de mão"],["badly","gravemente"],["hall","corredor"],["shook","apertou"],["awake","acordado"]],
G:`asleep=dormindo|fixed=fix:consertar|fix=consertar|reach=alcançar|picked=pick up:buscar (alguém)|tess=nome da sobrinha|marco=nome do irmão de Tess|walter=nome do tio, que conserta relógios|okafor=sobrenome da vizinha|mrs=senhora|okafor's=da senhora Okafor|workshop=oficina|panic=entrar em pânico|hill=morro (aqui, nome da rua)|upstairs=no andar de cima|ladder=escada de mão|badly=gravemente|hall=corredor|shook=shake:apertar (a mão); sacudir|awake=acordado|clocks=clock:relógio|eighty-one=oitenta e um|passed=pass:ultrapassar; passar|forty=quarenta|minutes=minute:minuto|midnight=meia-noite|cold=frio|tea=chá|key=chave|floor=chão|speak=falar|leg=perna|head=cabeça|hit=bater|moment=momento|shoes=shoe:sapato|arm=braço|busy=ocupado|thirty=trinta|used=use:usar|laughed=laugh:rir|nurse=enfermeira|keeps=keep:continuar (sem parar)|question=pergunta|finally=finalmente|almost=quase|careless=descuidado|truck=caminhão|bridge=ponte|fell=fall:cair`,
text:[
[["Tess was asleep when the phone rang.","Tess estava dormindo quando o telefone tocou."],["It was Mrs. Okafor, the neighbor of her uncle Walter.","Era a senhora Okafor, vizinha do tio Walter."],["“Do not panic,” she said. “He is alive, but you need to come immediately.”","“Não entre em pânico”, ela disse. “Ele está vivo, mas você precisa vir imediatamente.”"]],
[["Uncle Walter was eighty-one, and he fixed clocks in a small workshop on Hill Street.","O tio Walter tinha oitenta e um anos e consertava relógios numa pequena oficina na Hill Street."],["He lived alone upstairs, and he never asked anyone for help.","Ele morava sozinho no andar de cima e nunca pedia ajuda a ninguém."],["That night, he had climbed a ladder to reach an old clock on the wall.","Naquela noite, ele tinha subido numa escada para alcançar um relógio antigo na parede."],["The ladder was broken, and he knew it.","A escada estava quebrada, e ele sabia disso."]],
[["Tess picked up her brother Marco, and they drove through the rain.","Tess buscou o irmão, Marco, e eles dirigiram debaixo de chuva."],["On the bridge, a careless driver passed them and hit a truck.","Na ponte, um motorista descuidado ultrapassou os dois e bateu num caminhão."],["If Marco had not reacted so fast, they would have been in the crash too.","Se Marco não tivesse reagido tão rápido, eles também teriam entrado na batida."],["They stopped, called an ambulance and waited with the driver.","Eles pararam, chamaram uma ambulância e esperaram com o motorista."],["He was not badly hurt, but they lost forty minutes.","Ele não estava gravemente ferido, mas eles perderam quarenta minutos."]],
[["When they finally arrived at the hospital, Mrs. Okafor was sitting in the hall with a cup of cold tea.","Quando eles finalmente chegaram ao hospital, a senhora Okafor estava sentada no corredor com uma xícara de chá frio."],["“Every night, your uncle turns off the light at ten,” she said.","“Toda noite, o tio de vocês apaga a luz às dez”, ela disse."],["“Tonight it was almost midnight, and the light was still on.","“Hoje já era quase meia-noite, e a luz continuava acesa."],["At first I thought that he was working late. Then I noticed that the music had stopped.”","No começo eu achei que ele estava trabalhando até tarde. Aí eu notei que a música tinha parado.”"],["She had a key, so she went in.","Ela tinha uma chave, então entrou."],["Walter was on the floor and could not speak.","Walter estava no chão e não conseguia falar."]],
[["A doctor came out and shook their hands.","Uma médica saiu e apertou a mão deles."],["“He has broken a leg, and he hit his head,” she said.","“Ele quebrou uma perna e bateu a cabeça”, ela disse."],["“If your neighbor had waited until the morning, he would not have survived.”","“Se a vizinha tivesse esperado até de manhã, ele não teria sobrevivido.”"],["Nobody said anything for a moment. Marco looked at his shoes.","Ninguém disse nada por um momento. Marco olhou para os sapatos."],["“He called me on Sunday,” he said. “He asked me to fix that ladder.","“Ele me ligou no domingo”, ele disse. “Ele me pediu para consertar aquela escada."],["If I had gone, this would never have happened.”","Se eu tivesse ido, isto nunca teria acontecido.”"]],
[["Tess put her hand on his arm.","Tess pôs a mão no braço dele."],["“I was busy too,” she said. “I would have made the same mistake.”","“Eu também estava ocupada”, ela disse. “Eu teria cometido o mesmo erro.”"],["Mrs. Okafor finished her tea and stood up.","A senhora Okafor terminou o chá e se levantou."],["“Listen to me, you two,” she said. “I have lived next to that man for thirty years.","“Escutem, vocês dois”, ela disse. “Eu moro ao lado daquele homem há trinta anos."],["If you had brought a new ladder, he would have used the old one.”","Se vocês tivessem trazido uma escada nova, ele teria usado a velha.”"]],
[["For the first time that night, they laughed.","Pela primeira vez naquela noite, eles riram."],["Then a nurse opened the door.","Então uma enfermeira abriu a porta."],["“He is awake,” she said, “and he keeps asking the same question.”","“Ele está acordado”, ela disse, “e não para de fazer a mesma pergunta.”"],["“Is he asking about us?” said Tess.","“Ele está perguntando de nós?”, disse Tess."],["“No,” said the nurse. “He wants to know who has the clock.”","“Não”, disse a enfermeira. “Ele quer saber quem está com o relógio.”"]]],
ask:[
{q:"Why did Mrs. Okafor go into the workshop?",o:["The light was on, but there was no music.","Walter called her for help.","She heard him fall."],p:"w:notice",why:"Ela percebeu duas coisas: *the light was still on* e *the music had stopped*."},
{q:"What would have happened if she had waited until the morning?",o:["Walter would have died.","Walter would have called Tess.","Marco would have fixed the ladder."],p:"cond3",why:"A médica diz: *he would not have survived*."},
{q:"Why does Marco feel bad?",o:["He did not go when Walter asked for help.","He drove too fast on the bridge.","He sold the old clock."],p:"wouldhave",why:"*He asked me to fix that ladder. If I had gone, this would never have happened.*"}],
write:{q:"What would have happened without Mrs. Okafor?",start:"Walter would",pt:"Walter teria morrido.",nota:"",en:"{Walter|He|Uncle Walter|Their uncle|Her uncle} would {have died|not have survived}."},
free:{pt:"Conte uma coisa que deu errado para você e o que teria sido diferente.",min:2,max:4,points:[["uma frase com *if* e *had*"," if (?:\\w+ ){1,3}had ","If I had left earlier, …"],["o resultado com *would have* ou *could have*"," (?:would|could|might) (?:not )?have ","I would have arrived on time."],["*mistake*, *fault* ou *choice*"," (?:mistakes?|fault|choices?) ","It was my mistake."]],model:"Last year I missed a job interview. It was my mistake, because I left home late. If I had taken the first bus, I would have arrived on time."}};

/* ---------- regras desta unidade no corretor ---------- */
const PP="been|gone|done|known|seen|taken|given|come|told|made|had|lost|left|gotten|got|bought|brought|forgotten|fallen|said|died|(?!need|feed|speed|bleed|breed|proceed|succeed|embed)[a-z]+ed";
const TUTOR={verbs:"survive crash damage prevent ignore notice blame react rescue",
find:{cond3:/ if (?:\w+ ){1,3}?had (?:not )?\w+ (?=.*(?:would|could|might) (?:\w+ )?(?:not )?have )| if (?:\w+ ){1,3}?had (?:not )?\w+ $/,wouldhave:/ would (?:not )?(?:(?:i|you|he|she|it|we|they) )?have (?!to |a |an |the |more |no |time )\w+ /,couldhave:/ (?:could|might) (?:not )?have (?!to |a |an |the |more |no |time )\w+ /},
rules:[
[/^ if (?:\w+ ){1,3}would (?:not )?have \w+/,"cond3","Na parte do *if* não entra *would*. É *had* + a terceira forma: *if I had known*."],
[/ (?:would|could|might) (?:not )?(?:has|had) /,"wouldhave","Depois de *would* e *could*, o *have* não muda, nem com *he* e *she*: *would have*."],
[new RegExp(" would (?:(?:i|you|he|she|it|we|they) )?(?:not )?(?:"+PP+") "),"wouldhave","Faltou uma peça: “teria” é *would have* + a terceira forma."],
[new RegExp(" could (?:not )?(?:"+PP.replace("|come","").replace("|had","")+") "),"couldhave","Faltou uma peça: “poderia ter” é *could have* + a terceira forma."],
[/ would (?:not )?of /,"wouldhave","O som é parecido, mas se escreve *would have*, e não *would of*."],
[/ (?:would|could|might) (?:(?:i|you|he|she|it|we|they) )?(?:not )?have (went|did|saw|knew|took|gave|ate|drank|broke|fell|forgot|chose|spoke|wrote|drove|came|began|was|were|go|do|see|know|take|give|be|wait|help|happen|survive|call) /,"wouldhave","Depois de *would have* vai a terceira forma, como *gone*, *done*, *helped*. *$1* não serve aqui."],
[/ will (?:not )?have /,"wouldhave","*Will have* é “terá”. Para “teria”, use *would have*.",/ would (?:not )?have /],
[/ if (?:\w+ ){1,3}(?:have|has) (?:not )?\w+/,"cond3","Já passou e não aconteceu: *have* vira *had*. *If I had known*.",/ if (?:\w+ ){1,3}had .*(?:would|could) (?:\w+ )?(?:not )?have /],
[/ if (?:\w+ ){1,3}did not \w+/,"cond3","Aqui tudo já passou. “Se não tivesse” é *had not* + a terceira forma.",/ if (?:\w+ ){1,3}had not .*would (?:\w+ )?(?:not )?have /],
[/ would (?:not )?(?!have|not|i |you |he |she |it |we |they )\w+ /,"wouldhave","Já passou, então *would* sozinho não basta: *would have* + a terceira forma.",/ would (?:not )?have (?!a |the )\w+/],
[/^ if (?:(?!had )\w+ ){1,3}had (?!not |had )(?:\w+ )?(?:insurance|money|time) /,"cond3","“Tivesse tido” tem duas peças: *had had*. A primeira é a ajuda, a segunda é o verbo.",/ had had /],
[/^ if (?!.* had ).* (?:would|could) (?:not )?have /,"cond3","Tudo já passou e não mudou. Na parte do *if*, use *had* + a terceira forma.",/^ if .* had .*would (?:not )?have /],
[/ (?:did|do|does|had) (?:(?:i|you|he|she|it|we|they) )?(?:not )?have \w+/,"wouldhave","“Teria” é *would have* + a terceira forma. *Did* não entra aqui.",/ would (?:\w+ )?(?:not )?have (?!a )/],
[/ would have (i|you|he|she|it|we|they) /,"quest","Só o *would* passa para a frente de *$1*: *would $1 have* + a terceira forma.",/ would (?:i|you|he|she|it|we|they) have /],
[/ would (i|you|he|she|it|we|they) (?!have|not)\w+ /,"wouldhave","Já passou, então falta o *have*: *would $1 have* + a terceira forma.",/ would (?:i|you|he|she|it|we|they) have (?!a )/],
[/ (?:anything|anybody) would /,"neg","Sem *not* na frase, “nada” e “ninguém” são *nothing* e *nobody*.",/ (?:nothing|nobody) would /],
[/^ if .* had .* (?:i|you|he|she|it|we|they) had /,"wouldhave","*Had* é só para a parte do *if*. No resultado, “teria” é *would have* + a terceira forma.",/^ if .* would (?:not )?have /],
[/ did (?:not )?(damaged|ignored|noticed|survived|reacted|blamed|crashed|rescued|happened|made|gone|went) /,"did","Depois de *did*, o verbo fica puro: *$1* já está no passado."],
[/ (?:do|does|did) not worth /,"be","*Worth* pede o verbo *be*: *it **is** not worth it*."],
[/^(?!.* would )(?!.* if ).* had (?:not )?\w+/,"wouldhave","*Had* sozinho é “tinha”. “Teria” é *would have* + a terceira forma.",/^(?!.* if ).* would (?:not )?have (?!a )/],
[/ (?:can|may) (?:not )?have /,"couldhave","“Poderia ter” é *could have*. *Can* não serve para o passado.",/ could (?:not )?have /],
[/ could (?:not )?(?!have|not)\w+ /,"couldhave","Já passou: “poderia ter” é *could have* + a terceira forma.",/ could (?:not )?have \w+/],
[/ (?:do|did|does|done) (?:\w+ ){0,3}(?:mistakes?|choices?) /,"w:mistake","Erro e escolha a gente *make*: *make a mistake*, *make a choice*."],
[/ (?:my|your|his|her|our|their) blame /,"w:fault","*Blame* é o verbo culpar. A culpa de alguém é *fault*: *my fault*."],
[/ blam(?:e|ed|es|ing) of /,"w:blame","*Blame* vai direto na pessoa, sem *of*: *blame me*."],
[/ (?:a|many) damages? | damages /,"w:damage","*Damage* não se conta: sem *a* e sem plural."]
],
friend:`alarm|warning|Aqui é o aviso, *warning*. *Alarm* é o alarme que toca.
warning|advice|Aviso de perigo é *warning*. *Advice* é conselho.
notice|news|*Notice* é notar. “Notícia” é *news*.
insurance|safe|*Safe* é seguro, sem perigo. O seguro que se paga é *insurance*.
insurance|security|*Security* é segurança. O seguro que se paga é *insurance*.
alive|live|*Live* é o verbo morar, viver. “Vivo” é *alive*.
careful|careless|*Careless* é descuidado. “Cuidadoso” é *careful*.
careless|careful|*Careful* é cuidadoso. “Descuidado” é *careless*.
fault|guilt|*Guilt* é o sentimento de culpa. De quem é a culpa: *fault*.
fault|lack|*Lack* é falta. “Culpa” é *fault*.
choice|choose|*Choose* é o verbo escolher. “Escolha” é *choice*.
witness|testimony|*Testimony* é o depoimento. A pessoa é *witness*.
crash|hit|*Hit* é o verbo bater. A batida é *crash*.`,
same:`had i known => if i had known
made such a mistake => made that mistake
at once => immediately
right away => immediately
sooner => earlier
more quickly => faster
in case of an emergency => in an emergency
i could have gotten killed => i could have died
gotten => got
in spite of => despite
as though => as if
in order to => to
all of the => all the
towards => toward
i am looking forward to => i look forward to
(you|we|they) are looking forward to => $1 look forward to
(he|she) is looking forward to => $1 looks forward to
(?<=(?:said|says|think|thinks|thought|know|knows|knew|believe|believes|hope|hopes|realized|concluded|claims|sure|afraid|glad|sorry|true|denying|deny|predict|promised|noticed|discovered|feel|felt|told (?:me|us|him|her|them|you)) )that (?=(?:i|you|he|she|it|we|they|the|this|my|his|her|our|your|their|there|noone|nobody|someone|everyone) ) => 
\\^ (is|are|was|were|do|does|did|can|could|will|would|should|have|has) not (i|you|he|she|it|we|they) => ^ $1 $2 not`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"23",title:"Se eu soubesse, teria ido",sub:"If I had known, I would have gone",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
