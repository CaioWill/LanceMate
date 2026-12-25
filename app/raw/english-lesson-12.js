/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 12: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Você tem que usar capacete.|regra|You {must|have to|need to} wear a helmet.
A|Você não pode fumar aqui.|é proibido|You {must not|can not|are not allowed to|may not} smoke here.
A|Você não precisa pagar a multa hoje.|se quiser, pode|You do not {have|need} to pay the fine today.
A|Ele deve ser o detetive.|tenho quase certeza|He {must|has to|has got to} be the detective.
A|Isso não pode ser verdade.|impossível; verdade, aqui = true|{That|This|It} can not be {true|the truth}.
A|Talvez a polícia venha.||{The police {might|may} come|Maybe the police will come}.
A|Eu tenho que mostrar o meu passaporte?|mostrar = show|{Do I {have|need} to|Must I} show my passport?
A|Nós temos que obedecer à lei.||We {have to|must|need to} {obey|follow} the law.
A|Talvez ele esteja mentindo.|mentir = lie, lying|{He {might|may} be|Maybe he is} lying.
A|Você não pode esquecer a senha.|é muito importante|You {must not|can not} forget {the|your} password.
A|A chave deve estar na gaveta.|tenho quase certeza|The key {must|has to|has got to} be in the drawer.
A|Nós temos que trancar a porta?||{Do we {have|need} to|Must we} lock the door?
A|Talvez ela saiba o segredo.||{She {might|may} know|Maybe she knows} the secret.
A|Esta pista deve ser importante.|tenho quase certeza|This clue {must|has to} be important.
A|Você não precisa adivinhar.|é só perguntar|You do not {have|need} to guess.
A|Eles devem estar com fome.|tenho quase certeza|They {must|have to} be hungry.
A|Você tem que seguir as regras.|seguir = follow|You {have to|must|need to} {follow|obey} the rules.
A|Talvez a carteira de motorista dela esteja no carro.|carteira de motorista = license|{Her {|driver's} license {might|may} be|Maybe her {|driver's} license is} in the car.
A|Todo motorista tem que ter carteira.|regra; motorista = driver|{Every driver {must|has to|needs to} have a {|driver's} license|All drivers {must|have to|need to} have {a {|driver's} license|{|driver's} licenses}}.
A|Tem certeza? Não pode ser meia-noite!|impossível|Are you sure? It can not be midnight!
B|Qual é a senha?||What is the password?
B|O alarme acordou os vizinhos.|acordar alguém = wake up|The alarm woke {up the neighbors|the neighbors {up|}}.
B|As pegadas param na porta.|parar = stop|The footprints {stop|end} at the door.
B|Ele nunca diz a verdade.|dizer = tell|He never tells the truth.
B|Ela mentiu para a polícia.||She lied to the police.
B|Não é permitido fumar aqui.|permitir = allow|{Smoking is not {allowed|permitted}|You are not allowed to smoke} here.
B|Cachorros são permitidos no hotel?||Are dogs allowed {in|at} the hotel?
B|O detetive achou uma pista.||The detective {found|has found} a clue.
B|É um mistério estranho.||{It|This} is a strange mystery.
B|Meu passaporte sumiu.|está sumido = missing|My passport is {missing|gone}.
B|Você sabe guardar um segredo?|guardar = keep|Can you keep a secret?
B|Você tem certeza?||Are you {sure|certain}?
B|Adivinhe quem vem para o jantar!|já está combinado|Guess who is coming {to|for} dinner!
B|Ele pagou a multa ontem.||He paid the fine yesterday.
B|Há uma lei nova para os motoristas.|motorista = driver|There is a new law for drivers.
B|Tranque a janela antes de sair.|sair = leave|Lock the window before {you leave|leaving|you go|you go out}.
B|Este capacete é pequeno demais.||This helmet is too small.
B|Meu pai não fuma.||My {father|dad} does not smoke.
B|Ninguém resolveu o mistério.|passado|{Nobody|No one} {solved|has solved} the mystery.
B|O meu cachorro não me obedece.||My dog does not obey me.
C|A regra é estranha, mas é boa.||The rule is strange, but it is good.
C|O alarme tocou?|tocar (alarme) = go off|{Did the alarm {go off|ring|sound}|Has the alarm gone off}?
C|De quem são estas pegadas?||{Whose {footprints are these|are these footprints}|Who do these footprints belong to}?
C|Ele está dizendo a verdade?|dizer = tell|Is he telling the truth?
C|Eu não tenho certeza.||I am not {sure|certain}.
C|Quem resolveu este problema?|passado|Who solved this problem?
C|Por que você mentiu para mim?||Why did you lie to me?
C|Duas bicicletas sumiram.|estão sumidas = missing|Two {bicycles|bikes} are {missing|gone}.
C|Onde está a sua carteira de motorista?|carteira de motorista = license|Where is your {|driver's} license?
C|A polícia achou o menino que estava sumido.|sumido, antes do nome = missing|The police found the {missing boy|boy {who|that} was missing}.
C|A lei não permite isso.||The law does not {allow|permit} {this|that|it}.
C|Eu ouvi um barulho estranho ontem à noite.|ouvir = hear|I heard a {strange|weird} noise last night.
C|Se você quebrar as regras, vai pagar uma multa.||If you break the rules, you {will|are going to} pay a fine.
C|Você consegue adivinhar a minha senha?||Can you guess my password?
C|Você precisa de passaporte para viajar?||Do you need a passport to travel?
C|O mistério não é mais segredo.|não mais = anymore|The mystery is not a secret {anymore|any longer}.
C|O detetive seguiu as pegadas.|seguir = follow|The detective followed the footprints.
C|O alarme é novo, mas a fechadura é velha.|fechadura = lock|The alarm is new, but the lock is old.
C|Esta pista talvez resolva o mistério.||{This clue {might|may|could} solve|Maybe this clue will solve} the mystery.
C|As crianças têm que obedecer a esta regra e usar capacete.|regra|{The children|Children|Kids|The kids} {must|have to|need to} {obey|follow} this rule and wear {a helmet|helmets}.
D|Se eu fosse o detetive, seguiria as pegadas.|seguir = follow|If I {were|was} the detective, I would follow the footprints.
D|O passaporte foi achado em uma gaveta.||The passport was found in a drawer.
D|Se você não trancar a porta, o alarme vai tocar.|tocar (alarme) = go off|If you do not lock the door, the alarm {will|is going to} {go off|ring|sound}.
D|Você já pagou uma multa?|alguma vez|Have you ever paid a fine?
D|Ele fumava quando era jovem.|antes, não mais; jovem = young|He {used to smoke|smoked} when he was young{|er}.
D|Você deveria ter dito a verdade.|crítica; dizer = tell|You should have told {|me} the truth.
D|Este é o mistério mais estranho do ano.|ano = year|This is the strangest mystery of the year.
D|O menino está sumido desde sexta-feira.|e continua|The boy has been missing since Friday.
D|Ela estava tentando adivinhar a senha quando eu cheguei.|tentar = try|She was trying to guess the password when I {arrived|got {there|here|home}|came {in|}}.
D|A lei foi mudada no ano passado.|mudar = change|The law was changed last year.
D|Vá para casa. Eu resolvo este problema.|decidido agora|Go home. I will solve this problem.
D|O que você faria se eles mentissem para você?||What would you do if they lied to you?
D|A regra nova é tão ruim quanto a antiga.|tão … quanto = as … as|The new rule is as bad as the old {one|rule}.
D|O homem que achou a pista era garçom.||The man {who|that} found the clue was a {waiter|server}.
D|Meu avô nunca teve carteira de motorista.|a vida toda; carteira = license|My {grandfather|grandpa} has never had a {|driver's} license.
D|Cachorros não são permitidos no museu.||Dogs are not allowed {in|at|inside} the museum.
D|O ladrão estava jantando quando a polícia chegou.|jantar = have dinner|The thief was {having|eating} dinner when the police {arrived|came|got there|showed up}.
D|Se o meu cachorro me obedecesse, eu o levaria à festa.|levar = take|If my dog obeyed me, I would take {him|it|her} to the party.
D|Você tem certeza de que a loja está fechada?|loja = store; fechada = closed|Are you sure {that|} the {store|shop} is closed?
D|O capacete mais barato não é o mais seguro.|seguro = safe|The cheapest helmet is not the safest {|one}.
E|Você não precisa lavar a louça hoje.|se quiser, pode; louça = dishes|You do not {have|need} to {wash|do} the dishes today.
E|Você não pode nadar aqui. O rio é perigoso.|é proibido; perigoso = dangerous|You {must not|can not|may not|are not allowed to} swim here. The river is dangerous.
E|Ela não atende. Deve estar ocupada.|quase certeza; atender = answer|She is not {answering|picking up}. She {must|has to} be busy.
E|Ele não pode estar com fome. Ele comeu tudo!|impossível; tudo = everything|He can not be hungry. He ate everything!
E|Leve um guarda-chuva. Talvez chova.||{Take|Bring} an umbrella. {It {might|may|could} rain|Maybe it will rain}.
E|Você tem que trabalhar no sábado?||Do you {have|need} to work on Saturday?
E|Nós tivemos que vender o carro.|passado|We had to sell {the|our} car.
E|O médico disse que eu tenho que descansar.||The doctor said {that|} I {have to|must|need to|had to} rest.
E|Talvez eles não venham à festa.||{They {might|may} not come|Maybe they will not come} to the party.
E|Deve haver um engano.|tenho quase certeza; engano = mistake|There {must|has to} be {a|some} mistake.
E|Você tem que guardar este segredo.|é muito importante; guardar = keep|You {must|have to|need to} keep this secret.
E|Ela não precisa saber.|não é necessário|She does not {have|need} to know.
E|Eu tenho que assinar o contrato agora?||{Do I {have|need} to|Must I} sign the contract {now|right now}?
E|As luvas devem estar na sua jaqueta.|tenho quase certeza|{The|Your} gloves {must|have to} be in your jacket.
E|Talvez eu me atrase amanhã.|atrasar-se = be late|{I {might|may} be|Maybe I will be} late tomorrow.
E|Aquela não pode ser a Nina. Ela está no exterior.|impossível|That can not be Nina. She is abroad.
E|Você tem que virar à esquerda na ponte.|esquerda = left|You {have to|must|need to} turn left at the bridge.
E|Os passageiros têm que usar cinto de segurança.|regra|{Passengers|The passengers} {must|have to|need to} wear {a seat belt|seat belts|their seat belts}.
E|Talvez a gente se mude no ano que vem.|ano que vem = next year|{We {might|may} move|Maybe we will move} next year.
E|Você teve que esperar muito?|passado; muito tempo = long|Did you {have|need} to wait {{|for} {|a} long|{|for} a long time}?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["rule","regra","follow the rules",/\brules?\b/],
["law","lei","against the law",/\blaws?\b/,"Fale “ló”. *Low*, baixo, soa “lôu”."],
["license","carteira, licença","a driver's license",/\blicenses?\b/,"Carteira de dinheiro é *wallet*."],
["passport","passaporte","show your passport",/\bpassports?\b/],
["police","polícia","call the police",/\bpolice\b/,"Vai com o plural: *the police **are** here*."],
["fine","multa","pay a fine",/\bfines?\b/,"É a mesma palavra de *I'm fine*, estou bem."],
["helmet","capacete","wear a helmet",/\bhelmets?\b/],
["password","senha","forget the password",/\bpasswords?\b/],
["alarm","alarme","a fire alarm",/\balarms?\b/],
["lock","trancar, fechadura","lock the door",/\block(s|ed|ing)?\b/,"É verbo e é nome. Cadeado é *padlock*."],
["secret","segredo","keep a secret",/\bsecrets?\b/],
["clue","pista","find a clue",/\bclues?\b/],
["mystery","mistério","solve the mystery",/\bmyster(y|ies)\b/],
["detective","detetive","a famous detective",/\bdetectives?\b/],
["footprint","pegada","footprints in the snow",/\bfootprints?\b/,"*Foot*, pé, e *print*, marca."],
["guess","adivinhar","guess the answer",/\bguess(es|ed|ing)?\b/,"O *u* não tem som: “gués”."],
["truth","verdade","tell the truth",/\btru(th|e)\b/,"*Truth* é a verdade. *True* é verdadeiro."],
["lie","mentir, mentira","tell a lie",/\b(lies?|lied|lying)\b/,"Com *-ing*, *lying*. *Lie* também é deitar."],
["solve","resolver","solve a problem",/\bsolv(e|es|ed|ing)\b/],
["obey","obedecer","obey the law",/\bobey(s|ed|ing)?\b/,"Sem *to*: *obey me*, *obey the law*."],
["allow","permitir","not allowed here",/\ballow(s|ed|ing)?\b/,"“É proibido” quase sempre é *not allowed*."],
["smoke","fumar, fumaça","smoke a lot",/\bsmok(e|es|ed|ing)\b/],
["strange","estranho","a strange noise",/\bstrange(r|st)?\b/,"*A stranger* é um desconhecido."],
["sure","certo, seguro","I'm not sure",/\bsure\b/,"“Tenho certeza” é *I **am** sure*."],
["missing","sumido, faltando","a missing key",/\bmissing\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Você não precisa pagar.” Como você diria?",["You mustn’t pay.","You don’t have to pay.","You don’t must pay."],1,"*You mustn’t pay* quer dizer que é **proibido** pagar. Errar neste passo não conta."]}],
[{r:[["*You must not smoke here.*","Você não pode fumar aqui. (é proibido)"],["*You don’t have to wait.*","Você não precisa esperar. (mas pode)"],["*She must be tired.*","Ela deve estar cansada. (quase certeza)"],["*She might be at home.*","Talvez ela esteja em casa."]]},
 {q:["d1","Qual frase deixa a pessoa escolher?",["*You must not smoke here.*","*You don’t have to wait.*"],1,"*Don’t have to* tira a obrigação. *Must not* proíbe."]},
 {q:["d2","Na terceira frase, *must* é uma ordem?",["É uma ordem","É uma conclusão de quem fala"],1,"Com *be*, *must* quase sempre é conclusão: “deve estar”."]}],
[{t:"**Regras** e **conclusões** usam as mesmas palavrinhas. O verbo depois delas vai puro."},
 {h:"Regra"},{r:[["Tem que","*You **must** stop. You **have to** stop.*"],["É proibido","*You **must not** enter.*"],["Não precisa","*You **don’t have to** pay.*"]]},
 {h:"Conclusão"},{r:[["Deve ser","*It **must be** Theo.*"],["Talvez seja","*It **might be** Theo.*"],["Não pode ser","*It **can’t be** Theo.*"]]}],
[{r:[["*You don’t have to come.*","Não *You mustn’t come*.","“Não precisa” é *don’t have to*. *Mustn’t* proíbe."],["*It must be late.*","Não *It should be late*.","O “deve ser” de quem conclui é *must be*. Na conversa também se ouve *It has to be*."],["*I must go.*","Não *I must to go*.","*Must*, *might* e *can’t* não levam *to*. *Have to* leva."],["*Do you have to work?*","Não *Do you must work?*","*Have to* funciona como verbo comum: *do*, *does*, *did*. No passado, *had to*."]]}],
[],
[{r:[["100%, regra","*must, have to*"],["Proibido e livre","*must not* e *don’t have to*"],["Quase certeza","*must be* (sim), *can’t be* (não)"],["Talvez","*might* + verbo: *It might rain.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"mustnt",q:"A entrada é de graça. Complete:",f:"You ___ pay.",o:["must not","might","don’t have to"],a:2,why:"Não é proibido pagar, só **não precisa**: *don’t have to*."},
{p:"mustnt",q:"Na placa: é proibido nadar. Complete:",f:"You ___ swim here.",o:["must not","don’t have to","might not"],a:0,why:"Proibido é *must not*."},
{p:"mustbe",q:"Ela trabalhou doze horas. Complete:",f:"She ___ tired.",o:["must be","can’t be","should to be"],a:0,why:"É uma conclusão quase certa: *must be*."},
{p:"mustbe",q:"“Não pode ser ele, ele está viajando.” Complete:",f:"It ___ him.",o:["mustn’t be","can’t be","doesn’t have to be"],a:1,why:"“Não pode ser”, impossível, é *can’t be*."},
{p:"haveto",q:"Complete:",f:"___ she have to work today?",o:["Must","Does","Is"],a:1,why:"*Have to* é verbo comum. Com *she*, a pergunta usa *does*."},
{p:"haveto",q:"“Eu tive que sair.” Qual está certa?",f:"",o:["I must left.","I had to left.","I had to leave."],a:2,why:"O passado de *have to* é *had to*, e o verbo fica puro."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
mustnt|Você não precisa correr. Nós temos tempo.|correr = run, hurry|You do not {have|need} to {run|hurry|rush}. We have time.
mustnt|Você não pode abrir esta porta.|é proibido|You {must not|can not|may not|are not allowed to} open this door.
mustnt|Ele não precisa usar gravata.|gravata = tie|He does not {have|need} to wear a tie.
mustnt|Os alunos não podem usar o celular aqui.|é proibido; usar = use|{Students|The students} {must not|can not|may not|are not allowed to} use {their|the|} {phones|phone|cell phones} here.
mustnt|Vocês não precisam trazer nada.|trazer = bring; nada = anything|You do not {have|need} to bring anything.
mustnt|Você não pode tocar nesta tela.|é proibido; tocar = touch|You {must not|can not|may not|are not allowed to} touch this screen.
mustbe|Você deve estar cansado.|tenho quase certeza|You {must|have to} be tired.
mustbe|Não pode ser o Theo. Ele nunca chega cedo.|impossível|It can not be Theo. He {is never|never {arrives|comes|gets here}} early.
mustbe|Talvez a loja esteja fechada.|loja = store; fechada = closed|{The {store|shop} {might|may} be|Maybe the {store|shop} is} closed.
mustbe|Este deve ser o seu irmão.|tenho quase certeza|This {must|has to} be your brother.
mustbe|Talvez ela esteja doente.|doente = sick|{She {might|may} be|Maybe she is} {sick|ill}.
mustbe|Estes sapatos não podem ser meus.|impossível; meus = mine|These shoes can not be mine.
haveto|Ela tem que acordar cedo.|acordar = get up|She {has to|must|needs to} {get|wake} up early.
haveto|Eu tive que andar até em casa.|andar = walk|I had to walk home.
haveto|Nós temos que esperar aqui?||{Do we {have|need} to|Must we} wait here?
haveto|Ele não teve que pagar.|passado|He did not {have|need} to pay.
haveto|Ela tem que trabalhar hoje?||{Does she {have|need} to|Must she} work today?
haveto|Eles tiveram que fechar a loja.|loja = store|They had to close the {store|shop}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|mustnt|Você não pode falar.|You mustn’t talk.|You must talk.|You must walk.|Em *mustn’t*, o primeiro *t* some: “mâsnt”. Ouça o “n” no meio.
L|Ele deve ser o dono.|tenho quase certeza|He must be the owner.#*Must be* perde o “t”: “mâsbí”.
L|Eu tenho que ir agora.||I have to go now.#*Have to* sai como “réftu”.
H|mustbe|Não pode ser ela.|It can’t be her.|It can be her.|It can’t be here.|*Can’t* é forte e termina seco. *Can* quase some: “kân”.
L|Talvez neve hoje à noite.|use might|It might snow tonight.#*Might snow* perde o “t”: “maisnôu”.
L|Ela tem que usar capacete.|use has to|She has to wear a helmet.#*Has to* sai como “réstu”.
H|w:law|A lei é nova.|The law is new.|The low is new.|The lawn is new.|*Law* tem um “ó” aberto e comprido.
L|Você não precisa esperar.|use have to|You do not have to wait.#*Don’t have to* é rápido: “dounréftu”.
H|haveto|Nós tivemos que esperar.|We had to wait.|We have to wait.|We had two weights.|*Had to* soa “rértu”. *Have to* soa “réftu”.
L|O detetive descobriu a verdade.||The detective {discovered|found|found out|uncovered} the truth.#Em *truth*, a língua fica entre os dentes no fim.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"What the Key Opens",art:"lastkey",news:[["ground","chão"],["marry","casar-se com"],["finally","finalmente"],["note","bilhete"],["reason","motivo"],["brave","corajoso"]],
G:{box:["box","caixa"],small:["small","pequeno"],opens:["open","abrir"],opened:["open","abrir"],barked:["bark","latir"],ran:["run","correr"],stopped:["stop","parar"],under:["under","embaixo de"],told:["tell","dizer"],married:["marry","casar-se"],time:["time","vez"],life:["life","vida"],inside:["inside","dentro"],ask:["ask","perguntar, pedir"],front:["front","da frente"],laughed:["laugh","rir"],arrived:["arrive","chegar"],garden:["garden","jardim"]},
text:[
[["“It cannot be for the front door,” Nina said. “This key is too small.”","“Não pode ser da porta da frente”, disse Nina. “Esta chave é pequena demais.”"],["“It might open a treasure!” said Theo.","“Talvez ela abra um tesouro!”, disse Theo."],["“It must be something in this house,” Rosa said. “His father made it for a reason.”","“Deve ser alguma coisa nesta casa”, disse Rosa. “O pai dele a fez por um motivo.”"]],
[["They looked in every room, but there were no clues.","Eles procuraram em todos os quartos, mas não havia pistas."],["Then Biscuit ran to the old tree and stopped.","Então o Biscuit correu até a árvore velha e parou."],["There was a metal box in the ground.","Havia uma caixa de metal no chão."],["Mr.\u00a0Duarte tried the key, and the box opened.","O senhor Duarte experimentou a chave, e a caixa abriu."]],
[["Inside, they found a photograph and a note.","Dentro, eles acharam uma fotografia e um bilhete."],["In the photograph, a boy and a girl were holding a kite.","Na fotografia, um menino e uma menina seguravam uma pipa."],["The note said: “Son, you do not have to be rich, and you do not have to be brave.","O bilhete dizia: “Filho, você não precisa ser rico, e não precisa ser corajoso."],["You only have to ask her.”","Você só tem que pedir a ela.”"]],
[["Mr.\u00a0Duarte looked at Rosa. “I had to wait fifty years to read this,” he said.","O senhor Duarte olhou para Rosa. “Eu tive que esperar cinquenta anos para ler isto”, disse ele."],["“Then you must not wait another day,” she said.","“Então você não pode esperar mais nem um dia”, disse ela."],["He finally asked.","Ele finalmente pediu."],["They married in the summer, near the river, and Theo arrived early.","Eles se casaram no verão, perto do rio, e Theo chegou cedo."]]],
ask:[
{q:"Why can’t the key be for the front door?",o:["It is too small.","It is too old.","It is broken."],p:"mustbe",why:"Nina diz: *It cannot be for the front door. This key is too small.*"},
{q:"What does the note say?",o:["He does not have to be rich.","He must be rich.","He must not ask."],p:"mustnt",why:"*You do not have to be rich*: não precisa. *You only have to ask her.*"},
{q:"Who found the place of the box?",o:["Biscuit","Theo","Rosa"],p:"w:clue",why:"*Biscuit ran to the old tree and stopped.* A caixa estava lá."}],
write:{q:"What did they find inside the box?",start:"They found",pt:"Eles acharam uma fotografia e um bilhete.",nota:"bilhete = note",en:"{They found|There was} {a {photograph|photo|picture} and a note|a note and a {photograph|photo|picture}|a note|{a|an old} {photograph|photo|picture}} {|inside {|the box}|in {the box|it}}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"12",title:"Tem que, deve ser, talvez",sub:"must, have to, might, can't",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
