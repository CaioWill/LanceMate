/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 42: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|É altamente improvável que eles aceitem.|comece com It|It is highly unlikely {that |}they {will accept|accept}{| it}.
A|Eu sinto muitíssimo.|com deeply|I am deeply sorry.
A|Nós pegamos um trânsito pesado.|pegar trânsito = hit|We {hit|ran into|got stuck in|got into|got|had|were stuck in} heavy traffic.
A|Eu recomendo muito este tratamento.|muito, com recommend = strongly|I {strongly|highly} recommend this treatment.
A|Ela ficou amargamente decepcionada.||She was bitterly disappointed.
A|Ele tem um sotaque forte.|sotaque = accent|He has a {strong|heavy|thick} accent.
A|A polícia está seguindo o caso de perto.||The police {are|is} {closely following the case|following the case closely}.
A|Nós estamos totalmente cientes do problema.|totalmente = fully|We are fully aware of the problem.
A|Eu só tomo café forte.||I {only drink|drink only} strong coffee.
A|Eu sinceramente espero que você melhore.|melhorar de saúde = get better|I sincerely hope {that |}you get better.
A|Isso é completamente ridículo.|com utterly; ridículo = ridiculous|{That|This|It} is utterly ridiculous.
A|Foi um erro fatal, e ele se arrepende amargamente.|se arrepender = regret|It was a fatal {mistake|error}, and he {bitterly regrets it|regrets it bitterly}.
A|Ela é altamente qualificada para o cargo.|cargo = position|She is highly qualified for the {position|job|post}.
A|Eu discordo fortemente.||I {strongly disagree|disagree strongly}.
A|Ele caiu num sono profundo.|cair num sono = fall into a sleep|He fell into a deep sleep.
A|O meu avô está perfeitamente bem.||My {grandfather|grandpa} is perfectly {fine|well|all right|okay|OK}.
A|Nós concordamos plenamente com você.|plenamente = fully|We {fully|totally|completely} agree with you.
A|A chuva forte causou uma tragédia.||{Heavy rain|The heavy rain} caused a tragedy.
A|Nós estamos profundamente preocupados com ele.||We are deeply {concerned|worried} about him.
A|Eu lamento profundamente as minhas palavras.|lamentar o que fez = regret|I deeply regret my words.
B|O estado dele é grave?|estado de saúde = condition|Is his condition {serious|severe}?
B|Eu estou decepcionado com você.||I am disappointed {in|with} you.
B|Ninguém aplaudiu.||{Nobody|No one} applauded.
B|O incêndio foi uma tragédia.||The fire was a tragedy.
B|Qual é o tratamento?||What is the treatment?
B|O acidente foi fatal.||The accident was fatal.
B|Por que este momento é crucial?||Why is this moment {crucial|so crucial}?
B|Ela é uma mulher notável.|notável = remarkable|She is a remarkable woman.
B|Você está ciente do risco?||Are you aware of the risk?
B|Você é qualificado para isto?||Are you qualified for this?
B|O luto não tem prazo.|prazo = deadline|Grief {has no|does not have a} deadline.
B|Eu não quero a sua solidariedade.|solidariedade na dor = sympathy|I do not want your sympathy.
B|Parece improvável.||It {seems|looks|sounds} unlikely.
B|Ela fala inglês perfeitamente?||Does she speak English perfectly?
B|Ele ficou gravemente ferido?|gravemente = severely; ferido = injured|Was he {severely|seriously|badly} {injured|hurt|wounded}?
B|Olhe de perto.||Look closely.
B|A médica parece preocupada.|com concerned|The doctor {looks|seems} concerned.
B|O livro dela é amplamente conhecido?||Is her book widely known?
B|Eu não estou totalmente acordado.|totalmente = fully; acordado = awake|I am not {fully|completely|totally} awake{| yet}.
B|Está um frio de doer lá fora.|com bitterly|It is bitterly cold {outside|out there}.
C|O tratamento foi altamente eficaz.|eficaz = effective|The treatment was highly effective.
C|A plateia aplaudiu o discurso notável dela.|plateia = audience|The audience {applauded|clapped for} her remarkable speech.
C|Ele está gravemente doente, mas o estado dele não mudou.|gravemente = severely; doente = ill|He is {severely|seriously} {ill|sick}, but his condition {has not changed|did not change}.
C|A doença é amplamente conhecida e raramente é fatal.||The {disease|illness} is widely known{,|} and {it |}is {rarely|seldom} fatal.
C|Você sente solidariedade por ele?|solidariedade na dor = sympathy|Do you {feel|have} {any |}sympathy for him?
C|O luto dela durou anos depois da tragédia.||Her grief lasted {for |}years after the tragedy.
C|O tratamento é crucial no estado dela.||The treatment is crucial in her condition.
C|Foi uma recuperação notável.|recuperação = recovery|It was a {remarkable|notable} recovery.
C|Esta palavra é amplamente usada na Escócia?|Escócia = Scotland|Is this word widely used in Scotland?
C|A prefeita está preocupada: a ponte foi gravemente danificada.|com concerned; danificar = damage|The mayor is concerned: the bridge was {severely|seriously|badly} damaged.
C|O plano era completamente inútil, e ninguém aplaudiu.|com utterly; inútil = useless|The plan was utterly useless, and {nobody|no one} applauded.
C|Nós não estávamos cientes do luto dele.||We were not aware of his grief.
C|A ajuda é crucial, mas parece improvável.||Help is crucial, but it {seems|looks} unlikely.
C|Eu sinceramente agradeço a sua solidariedade.|agradecer algo = appreciate|I {sincerely|truly} appreciate your sympathy.
C|Eu sou fortemente contra: ele não é qualificado.|contra = against|I am strongly against it: he is {not qualified|unqualified}.
C|Por que você está tão decepcionado?||Why are you so disappointed?
C|Eu sinceramente duvido.||I sincerely doubt it.
C|As duas línguas são intimamente ligadas?|ligadas, da mesma família = related|Are the two languages closely {related|connected|linked}?
C|O silêncio era perfeitamente normal.||The silence was perfectly normal.
C|Depois do jogo, eu estava completamente exausto.|com utterly; exausto = exhausted|After the {game|match}, I was utterly exhausted.
D|Se eu soubesse do estado dele, eu teria ligado.|passado imaginado|If I had known about his condition, I would have called{| him}.
D|Nunca eu fiquei tão amargamente decepcionado.|comece com Never|Never have I been so bitterly disappointed.
D|Dito isso, é altamente improvável.|dito isso = that said|{That said|Having said that|That being said|With that said}, it is highly unlikely.
D|O paciente que recebeu o tratamento está perfeitamente bem.||The patient {who|that} {received|got} the treatment is perfectly {fine|well|all right|okay|OK}.
D|Justiça seja feita, ela é altamente qualificada.|justiça seja feita = to be fair|{To be fair|In all fairness}, she is highly qualified.
D|Embora o erro não fosse fatal, foi grave.||{Although|Even though|Though} the {mistake|error} was not fatal, it was serious.
D|A tragédia poderia ter sido evitada.|evitar que aconteça = prevent|The tragedy could have been {prevented|avoided}.
D|Ele falou como se não estivesse ciente do perigo.|perigo = danger|He {spoke|talked} as {if|though} he {were|was} not aware of the danger.
D|Eu preferia que você não aplaudisse.|comece com I would rather|I would rather {|that }you did not applaud.
D|Ela me perguntou por que eu estava tão preocupado.|com concerned|She asked me why I was so concerned.
D|O acordo é amplamente considerado um fracasso.|fracasso = failure|The {deal|agreement} is widely considered {|to be }a failure.
D|Os estudantes foram severamente punidos.|punir = punish|The students were {severely|harshly} punished.
D|Foi o silêncio dele que me mostrou o luto.|na segunda parte, his|It was his silence that showed me his grief.
D|Apesar do luto, ela fez um discurso notável.|apesar do luto dela; fazer um discurso = give|{Despite|In spite of} her grief, she {gave|made} a remarkable speech.
D|É crucial que você siga o tratamento.||It is crucial that you follow the treatment.
D|Seria completamente inútil ligar agora.|com utterly; inútil = useless|{It would be utterly useless to call now|Calling now would be utterly useless}.
D|Dado o risco, nós recomendamos fortemente um capacete.|dado = given; capacete = helmet|Given the risk, we {strongly|highly} recommend a helmet.
D|Se você olhar de perto, vai ver um erro.||If you look closely, you {will|are going to} see {a|one} {mistake|error}.
D|Dizem que ele está profundamente apaixonado.|dizem = they say|They say {that |}he is deeply in love.
D|Eu não estava totalmente preparado para tanta solidariedade.|totalmente = fully; solidariedade = sympathy|I was not fully {prepared|ready} for so much sympathy.
E|Eu agradeço sinceramente a sua ajuda.|agradecer algo = appreciate|I {sincerely|truly|really} appreciate your help.
E|Eu sinto muito pela sua perda.|quando alguém morre; perda = loss|I am {|so |very |deeply }sorry for your loss.
E|Aguente firme.|para dar força = hang in there|{|Just }{Hang|hang} in there.
E|Eu estou aqui se você precisar.||I am here if you need {me|anything}.
E|Como ele está aguentando?|aguentar um momento difícil = hold up|How is he holding up?
E|Leve o tempo que precisar.||Take {all the time|as much time as|as long as|the time} you need.
E|Dê um abraço nela por mim.|abraço = hug|Give her a hug {for|from} me.
E|Que notícia horrível!|notícia = news|What {terrible|awful|horrible} news!
E|Eu não sei nem o que dizer.|nem = even|I do not even know {what to say|what I should say}.
E|Qual é o horário de visita?|horário de visita = visiting hours|What are the visiting hours?
E|Ele já saiu do hospital?|estar fora de = be out of|Is he out of the hospital {yet|already}?
E|Posso levar alguma coisa para você?|levar até a pessoa = bring|Can I bring you {anything|something}?
E|Não se culpe.|culpar = blame|Do not blame yourself.
E|Um dia de cada vez.||One day at a time.
E|Você não está sozinho nisso.||You are not {alone in this|in this alone}.
E|Não fique sem comer.|ficar sem = go without|Do not go without {eating|food}.
E|Mande um abraço para a família.|com my best|Give my best to {the|your} family.
E|Chore se você quiser.|chorar = cry|Cry if you want{| to}.
E|Ela está em boas mãos.||She is in good hands.
E|Ligue a qualquer hora.||Call {me |}{any time|anytime|at any time}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["highly","altamente","highly unlikely",/\bhighly\b/,"Anda com *unlikely, qualified, effective* e *recommend*.","muito|extremamente".split("|")],
["deeply","profundamente","deeply sorry",/\bdeeply\b/,"Anda com sentimento: *sorry, concerned, in love*.","muito".split("|")],
["fully","totalmente, plenamente","fully aware",/\bfully\b/,"","completamente|totalmente|plenamente|inteiramente".split("|")],
["utterly","completamente","utterly ridiculous",/\butterly\b/,"Quase sempre com coisa ruim: *ridiculous, useless, exhausted*.","totalmente|absolutamente".split("|")],
["bitterly","amargamente","bitterly disappointed",/\bbitterly\b/,"Também é o frio que dói: *bitterly cold*."],
["strongly","fortemente","strongly recommend",/\bstrongly\b/,"","com força|firmemente".split("|")],
["widely","amplamente","widely known",/\bwidely\b/,"","muito|largamente".split("|")],
["severely","gravemente, severamente","severely damaged",/\bseverely\b/,"","seriamente|duramente|gravemente|severamente".split("|")],
["perfectly","perfeitamente","perfectly normal",/\bperfectly\b/],
["closely","de perto, intimamente","follow closely",/\bclosely\b/,"O *s* soa como em “cedo”, não como z.","atentamente|de perto|com atenção".split("|")],
["unlikely","improvável","highly unlikely",/\bunlikely\b/,"","pouco provável".split("|")],
["qualified","qualificado","highly qualified",/\bqualified\b/,"","capacitado|habilitado".split("|")],
["aware","ciente","aware of the risk",/\baware\b/,"Pede *of*: *aware **of** it*.","consciente|informado".split("|")],
["disappointed","decepcionado","disappointed in you",/\bdisappointed\b/,"*Deceived* é enganado.","desapontado|frustrado".split("|")],
["concerned","preocupado","deeply concerned",/\bconcerned\b/,"Com pessoa ou problema, pede *about*.","apreensivo".split("|")],
["applaud","aplaudir","applaud the singer",/\bapplaud(s|ed|ing)?\b/,"","bater palmas".split("|")],
["tragedy","tragédia","a family tragedy",/\btragedy|tragedies\b/],
["grief","luto","live with grief",/\bgrief\b/,"É a dor de quem perdeu alguém. O verbo é *grieve*.","dor|dor da perda|pesar".split("|")],
["sympathy","solidariedade","feel sympathy for her",/\bsympathy\b/,"Não é simpatia: é sentir junto a dor do outro.","compaixão|pêsames|condolências|pena".split("|")],
["fatal","fatal","a fatal mistake",/\bfatal\b/,"","mortal".split("|")],
["treatment","tratamento","a new treatment",/\btreatments?\b/],
["crucial","crucial","a crucial moment",/\bcrucial\b/,"","decisivo|essencial|fundamental".split("|")],
["remarkable","notável","a remarkable woman",/\bremarkable\b/,"","extraordinário|admirável|impressionante".split("|")],
["condition","estado (de saúde)","in a serious condition",/\bconditions?\b/,"","condição|estado de saúde|estado".split("|")],
["sincerely","sinceramente","sincerely hope",/\bsincerely\b/,"Também fecha uma carta: *Sincerely, Ana*.","atenciosamente|de verdade|de coração".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Em português, o café é forte e a chuva é forte. E em inglês?",["*strong coffee*, *strong rain*","*strong coffee*, *heavy rain*","*heavy coffee*, *heavy rain*"],1,"Cada palavra escolhe a sua companhia. É isso que faz o inglês soar natural. Errar neste passo não conta."]}],
[{r:[["***highly** unlikely*","Muito improvável. *Highly* gosta de avaliação: *qualified, effective*."],["***deeply** sorry*","Sinto muitíssimo. *Deeply* gosta de sentimento: *concerned, in love*."],["***bitterly** disappointed*","Decepção que dói. Serve para o frio também: *bitterly cold*."],["***heavy** traffic*","Trânsito pesado. *Heavy* é de quantidade: *rain, snow, smoker*."]]},
 {q:["d1","Qual combina com sentimento?",["*deeply*","*highly*"],0,"*Deeply* vai fundo, no sentimento: *deeply sorry*."]},
 {q:["d2","*It is highly unlikely.* Quer dizer que…",["é quase certo","quase não tem chance"],1,"*Unlikely* é improvável, e *highly* aumenta."]}],
[{t:"A palavra que dá força fica **antes** da qualidade e, quase sempre, **antes** do verbo."},
 {r:[["antes da qualidade","It is **fully** booked."],["antes do verbo","I **strongly** recommend it."],["no fim, também","Look **closely**."],["com coisa, sem *-ly*","**heavy** rain"],["","a **deep** sleep"],["","a **fatal** mistake"]]},
 {h:"Com ou sem -ly"},{t:"Se a palavra seguinte é uma **coisa**, não use *-ly*: *a **deep** sleep*. Se é uma **qualidade** ou um **verbo**, use: ***deeply** sorry*."}],
[{r:[["***deeply** sorry*","Não *deep sorry* nem *highly sorry*.","*Sorry* é uma qualidade e fala de sentimento."],["***heavy** traffic*","Não *strong traffic*.","*Strong* é de força e de gosto: *strong wind, strong coffee*."],["*I **strongly** recommend this book.*","Não *I recommend strongly this book*.","Nada entra entre o verbo e a coisa."],["*aware **of** the risk*","Não *aware about* nem *aware from*.","*Aware* pede sempre *of*."]]}],
[],
[{r:[["Muito, com avaliação…","***highly** unlikely*"],["Muito, com sentimento…","***deeply** sorry*"],["Muito, com verbo…","***strongly** recommend*"],["Muita quantidade…","***heavy** traffic*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"colladj",q:"“É altamente improvável.” Complete:",f:"It is ___ unlikely.",o:["high","highly","strongly"],a:1,why:"*Unlikely* anda com *highly*."},
{p:"colladj",q:"“Sinto muitíssimo.” Complete:",f:"I am ___ sorry.",o:["deeply","highly","deep"],a:0,why:"Sentimento pede *deeply*, com *-ly*."},
{p:"collnoun",q:"“Havia muito trânsito.” Complete:",f:"There was ___ traffic.",o:["strong","hard","heavy"],a:2,why:"Trânsito, chuva e neve são *heavy*."},
{p:"collnoun",q:"“Um café forte, por favor.” Complete:",f:"A ___ coffee, please.",o:["strong","heavy","strongly"],a:0,why:"Gosto e cheiro são *strong*."},
{p:"collverb",q:"Qual frase está certa?",f:"",o:["I recommend strongly this book.","I strongly recommend this book.","I strong recommend this book."],a:1,why:"*Strongly* vem antes do verbo, e nada separa o verbo da coisa."},
{p:"w:aware",q:"“Você está ciente do risco?” Complete:",f:"Are you ___ the risk?",o:["aware about","conscious","aware of"],a:2,why:"*Aware* pede *of*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
colladj|É altamente improvável que ela saiba.|comece com It|It is highly unlikely {that |}she knows.
colladj|Ela estava totalmente ciente dos riscos.|totalmente = fully|She was fully aware of the risks.
colladj|O filme foi completamente chato.|com utterly|The {movie|film} was utterly boring.
colladj|Nós ficamos amargamente decepcionados com o hotel.||We were bitterly disappointed {with|by|in} the hotel.
collverb|Eu recomendo muito o peixe.|muito, com recommend = strongly|I {strongly|highly} recommend the fish.
collverb|Eu acredito fortemente nisso.|acreditar em = believe in|I {strongly|firmly} believe in {it|this|that}.
collverb|Eu entendo plenamente a sua decisão.|plenamente = fully|I fully understand your decision.
collverb|Ele sinceramente pediu desculpas.|pedir desculpas = apologize|He {sincerely apologized|apologized sincerely}.
collnoun|Nós tivemos neve forte em janeiro.||We had heavy snow in January.
collnoun|Havia um cheiro forte de peixe.|cheiro = smell|There was a strong {smell|odor} of fish.
collnoun|O pai dele fumava muito.|diga era um fumante pesado|His father {was|used to be} a heavy smoker.
collnoun|O vento forte quebrou a janela.||{The strong|A strong|Strong} wind broke the window.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
L|É altamente improvável.||It is highly unlikely.#O *gh* de *highly* é mudo: “ráili”.
H|collnoun|Havia trânsito pesado.|There was heavy traffic.|There was every traffic.|There was a very traffic.|*Heavy* começa com ar, como em “rato”: “révi”.
T|w:condition|Bom dia, aqui é da clínica. Estou ligando por causa do Bruno. Ele passou bem a noite, comeu tudo e mordeu dois enfermeiros. O estado dele é muito bom. Na verdade, é bom até demais. A senhora poderia vir buscá-lo antes do almoço? O médico recomenda fortemente. E, por favor, traga a coleira mais grossa.|Good morning, this is the clinic. I am calling about Bruno. He had a good night, he ate everything, and he bit two nurses. His condition is very good. In fact, it is a little too good. Could you come and get him before lunch? The doctor strongly recommends it. And please bring the thicker leash.|Who is Bruno?|A dog who is ready to go home.|A patient who needs more treatment.|A doctor who works at night.|A pista é *leash*, a coleira de passear. E ele mordeu dois enfermeiros.
L|Nós sentimos muitíssimo.|com deeply|We are deeply sorry.#*Deeply* tem o *i* comprido: “díípli”.
T|w:applaud|Na nossa primeira noite, havia quatro pessoas na plateia, e uma delas dormia. Mesmo assim, no fim, alguém aplaudiu de pé, gritando o nome de cada ator. Nós choramos nos bastidores. Só depois a gente soube que ele era o dono do teatro, e que fazia isso toda noite, para todo mundo. Eu ainda acho que foi o melhor aplauso da minha vida.|On our first night, there were four people in the audience, and one of them was asleep. Even so, at the end, somebody stood up and applauded, shouting the name of every actor. We cried behind the curtain. Only later did we learn that he was the owner of the theater, and that he did it every night, for everybody. I still think that nobody has ever applauded me better.|How does the actor feel about the owner?|Grateful, even after learning the truth.|Angry, because it was a lie.|Sure that the show was perfect.|Mesmo sabendo que ele fazia isso com todos, o ator guarda o aplauso como o melhor da vida.
L|Ela está ciente de tudo.|ciente = aware|She is aware of everything.#*Aware of* junta: “auérov”.
H|colladj|Ela ficou amargamente decepcionada.|She was bitterly disappointed.|She was better, disappointed.|She was a bit disappointed.|*Bitterly* tem três sílabas: “bí-târ-li”. *A bit* seria só “um pouco”.
T|w:treatment|O meu médico me deu duas opções. A primeira era um tratamento caro, seis meses de comprimidos e nenhum café. A segunda era dormir oito horas, andar todo dia e parar de responder ao chefe à meia-noite. Eu perguntei qual era a mais difícil. Ele olhou para o telefone que tocava na minha mão e disse que, no meu caso, começaria pelos comprimidos.|My doctor gave me two choices. The first was an expensive treatment: six months of pills and no coffee. The second was to sleep eight hours, walk every day, and stop answering my boss at midnight. I asked him which one was harder. He looked at the phone that was ringing in my hand and said that, in my case, he would start with the pills.|What did the doctor think?|The patient would not change his life.|The pills were better for everybody.|The patient was not really sick.|O telefone tocando na mão do paciente respondeu por ele.
L|Eu recomendo muito.|muito, com recommend = strongly|I strongly recommend it.#Em *strongly*, o *g* quase não aparece: “stróngli”.
T|w:grief|Depois que a minha mãe morreu, as pessoas traziam comida. Eu tinha onze lasanhas no congelador. Todos diziam que o tempo cura tudo. A minha vizinha não disse nada disso. Ela tocou a campainha, olhou para a pia, arregaçou as mangas e lavou a louça de uma semana. Depois foi embora. Eu não me lembro do que ninguém falou. Eu me lembro da pia limpa.|After my mother died, people brought me food. I had eleven dishes of pasta in the freezer. Everybody told me that time heals everything. My neighbor did not say anything like that. She rang the bell, looked at the kitchen sink, and washed a week of dirty plates. Then she left. I do not remember what anybody said. I remember the clean sink.|What helped the speaker most?|A quiet, useful action.|The advice about time.|The food in the freezer.|*I remember the clean sink*: o que ficou foi o gesto, não as palavras.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Deeply Sorry",art:"s42",news:[["apologies","pedidos de desculpas"],["platform","plataforma"],["scarf","cachecol"],["newspaper","jornal"],["lifted","levantou"],["judge","juiz"],["loss","perda"],["suitcase","mala"],["exactly","exatamente"]],
G:`ruth=nome da viúva|bell=sobrenome dela|dolores=nome da maquinista|dear=prezada|accept=aceitar|address=endereço|apology=pedido de desculpas|arm=braço|awful=horrível|company=empresa|complaint=reclamação|computer=computador|correct=correto|died=morreu|fault=culpa|fill=preencher|form=formulário|front=frente|herself=ela mesma|mistake=engano|moment=momento|normal=normal|past=depois de (dez depois das sete)|pen=caneta|signed=assinou|situation=situação|slowed=diminuiu|thirty-one=trinta e um|vacation=férias`,
text:[
[["I write apologies for a living.","Eu escrevo pedidos de desculpas para viver."],["When a train is four hours late, or a suitcase comes back full of somebody else’s shoes, the company sends a letter, and the letter is mine.","Quando um trem atrasa quatro horas, ou uma mala volta cheia de sapatos de outra pessoa, a empresa manda uma carta, e a carta é minha."],["“We are deeply sorry” is mine. “We are fully aware of the problem” is mine too.","“Sentimos muitíssimo” é meu. “Estamos totalmente cientes do problema” também."]],
[["There are rules. You are never just sorry; you are deeply sorry. Nothing is ever our fault. It is “the situation.”","Há regras. Você nunca sente só muito; sente muitíssimo. Nada é culpa nossa. É “a situação”."],["I am very good at it. Last year, we lost a wedding cake, and the husband wrote back to thank us for the letter.","Eu sou muito bom nisso. No ano passado, nós perdemos um bolo de casamento, e o marido respondeu para agradecer a carta."]],
[["In March, a letter came to my desk by mistake. It was not a complaint.","Em março, uma carta chegou à minha mesa por engano. Não era uma reclamação."],["“Good morning,” it said. “My husband took your ten past seven train every day for thirty-one years. He died on Sunday. I think that somebody should tell the driver. Sincerely, Ruth Bell.”","“Bom dia”, dizia. “O meu marido pegou o seu trem das sete e dez todos os dias, durante trinta e um anos. Ele morreu no domingo. Acho que alguém deveria contar ao maquinista. Atenciosamente, Ruth Bell.”"]],
[["I opened a new page and wrote, “We are deeply sorry for your loss.”","Eu abri uma página nova e escrevi: “Sentimos muitíssimo pela sua perda.”"],["Then I looked at it. We had been deeply sorry about the cake, too.","Aí eu olhei para a frase. Também tínhamos sentido muitíssimo pelo bolo."],["I tried again. “Please accept our sympathy in your grief.” It was perfectly correct, and it was awful.","Tentei de novo. “Por favor, aceite a nossa solidariedade no seu luto.” Estava perfeitamente correto, e estava horrível."]],
[["At six, I gave up, went down to platform four and asked who drove the ten past seven.","Às seis, eu desisti, desci até a plataforma quatro e perguntei quem dirigia o trem das sete e dez."],["A woman with gray hair put up her hand. Her name was Dolores.","Uma mulher de cabelo grisalho levantou a mão. O nome dela era Dolores."],["“Blue scarf,” she said at once. “Third door. When I stopped in the right place, he lifted his newspaper, like a judge.”","“Cachecol azul”, ela disse na hora. “Terceira porta. Quando eu parava no lugar certo, ele levantava o jornal, como um juiz.”"],["She looked at the empty platform for a moment. “I thought that he was on vacation,” she said.","Ela olhou por um momento para a plataforma vazia. “Eu achei que ele estava de férias”, disse."],["“We never spoke. Not once.”","“Nós nunca nos falamos. Nem uma vez.”"]],
[["That night, I wrote a letter with no beautiful words in it at all.","Naquela noite, eu escrevi uma carta sem nenhuma palavra bonita."],["“Dear Ruth, the driver’s name is Dolores. She knew your husband by his blue scarf. He stood at the third door, and when she stopped in the right place, he lifted his newspaper. She always tried to stop in the right place. She thought that he was on vacation.”","“Prezada Ruth, o nome da maquinista é Dolores. Ela conhecia o seu marido pelo cachecol azul. Ele ficava na terceira porta e, quando ela parava no lugar certo, ele levantava o jornal. Ela sempre tentava parar no lugar certo. Ela achou que ele estava de férias.”"]],
[["My boss read it twice.","A minha chefe leu duas vezes."],["“It is highly unlikely that we can send this,” she said. “There is no apology in it, and you forgot the name of the company.”","“É altamente improvável que a gente possa mandar isto”, ela disse. “Não tem pedido de desculpas, e você esqueceu o nome da empresa.”"],["Then she took a pen, signed it herself, and asked me for the address.","Aí ela pegou uma caneta, assinou ela mesma e me pediu o endereço."]],
[["Ruth did not answer. I told myself that it was normal, and that I was not disappointed. Grief is not a form that you fill out and send back.","Ruth não respondeu. Eu disse a mim mesmo que era normal, e que não estava decepcionado. O luto não é um formulário que você preenche e devolve."]],
[["But one Monday in May, I had to visit an office in the north, so I took the ten past seven.","Mas, numa segunda-feira de maio, eu tive que visitar um escritório no norte, então peguei o trem das sete e dez."],["Near me, an old woman was waiting in a blue scarf that was too big for her.","Perto de mim, uma senhora esperava com um cachecol azul grande demais para ela."],["The train came in, slowed down, and stopped with the third door exactly in front of her.","O trem entrou, diminuiu a velocidade e parou com a terceira porta exatamente na frente dela."],["She had a newspaper under her arm. She lifted it.","Ela tinha um jornal debaixo do braço. Ela o levantou."]],
[["I still write apologies, and I still say “deeply,” because people like it.","Eu ainda escrevo pedidos de desculpas, e ainda digo “muitíssimo”, porque as pessoas gostam."],["But when I do not know what to say, I close the computer, go down to platform four, and ask somebody what they saw.","Mas, quando não sei o que dizer, eu fecho o computador, desço até a plataforma quatro e pergunto a alguém o que viu."]]],
ask:[
{q:"Why was “We are deeply sorry for your loss” not good enough?",o:["He used the same words for a lost cake.","The company did not lose anything.","The English was not correct."],p:"colladj",why:"*We had been deeply sorry about the cake, too*: a frase pronta não dizia nada."},
{q:"Why did Dolores think that he was on vacation?",o:["She had stopped seeing him at the third door.","He had told her about his trip.","His wife had written to her."],p:"w:closely",why:"Ela só o conhecia pelo cachecol azul na terceira porta, e ele tinha sumido."},
{q:"Why did the old woman lift the newspaper?",o:["To thank Dolores as her husband used to.","To read it before the train left.","To show that the train was late."],p:"w:grief",why:"Era o sinal dele quando ela parava no lugar certo. A senhora é a Ruth."}],
write:{q:"What color was the scarf?",start:"It was",pt:"Era azul.",nota:"",en:"{It was blue|Blue|The scarf was blue|His scarf was blue|Her scarf was blue|It was a blue scarf|A blue scarf|Ruth's scarf was blue|He wore a blue scarf}."},
free:{pt:"Um amigo recebeu uma notícia ruim. Escreva um bilhete curto para ele.",min:3,max:6,points:[["força antes da qualidade: *deeply sorry*, *highly qualified*, *fully aware*…"," (?:highly|deeply|fully|utterly|bitterly|perfectly|widely|severely) (?!recommend|hope|agree|understand|regret|believe)[a-z]+ ","I am deeply sorry."],["força antes do verbo: *sincerely hope*, *strongly recommend*, *fully understand*…"," (?:strongly|sincerely|fully|deeply|highly|closely) (?:recommend|hope|agree|understand|regret|believe|follow|doubt|appreciate) ","I sincerely hope that you feel better soon."],["uma palavra da unidade: *disappointed*, *treatment*, *concerned*, *grief*…"," (?:unlikely|qualified|aware|disappointed|concerned|applaud(?:ed)?|tragedy|grief|sympathy|fatal|treatment|crucial|remarkable|condition) ","You must be disappointed."]],model:"I am deeply sorry about the job. You must be disappointed, and I fully understand if you do not want to talk today. You are the most qualified teacher that I know. I sincerely hope that something better comes soon. Call me any time."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={
verbs:"applaud regret doubt blame",
find:{colladj:/ (?:highly|deeply|fully|utterly|bitterly|perfectly|widely|severely) (?:unlikely|sorry|aware|disappointed|qualified|ridiculous|useless|concerned|cold|effective|booked|normal|fine|known|exhausted|boring|awake|used|in love|ill|injured|damaged) /,collverb:/ (?:strongly|sincerely|fully|deeply|closely|bitterly) (?:recommend|hope|agree|disagree|understand|regrets?|believe|following|follow|doubt|appreciate|apologized) /,collnoun:/ (?:heavy (?:traffic|rain|snow|smoker|accent)|strong (?:coffee|accent|wind|smell)|deep sleep|fatal mistake) /},
rules:[
[/ (?:high|strong|deep|full|bitter|perfect|utter|wide|severe|total|complete) (?:unlikely|sorry|aware|disappointed|qualified|ridiculous|useless|concerned|worried|cold|effective|fine|well|normal|known|exhausted|boring|awake|used|ill|injured|damaged|punished|considered|prepared|in love) /,"colladj","Antes de uma qualidade, a força leva *-ly*: *high**ly** unlikely*, *deep**ly** sorry*."],
[/ (?:deeply|strongly|widely|bitterly|heavily|severely) (?:unlikely|qualified|effective) /,"colladj","Avaliação anda com *highly*: ***highly** unlikely*, ***highly** qualified*."],
[/ (?:highly|strongly|heavily|widely) (?:sorry|concerned|worried|in love) /,"colladj","Sentimento anda com *deeply*: ***deeply** sorry*."],
[/ (?:highly|strongly|heavily) (?:disappointed|cold|aware) /,"colladj","Cada um tem o seu par: ***bitterly** disappointed*, ***bitterly** cold*, ***fully** aware*."],
[/ (?:very|really|so|extremely|too|much|very much) (?:very )?(?:unlikely|sorry|disappointed|aware|qualified|ridiculous|useless|concerned|cold|effective|exhausted|known|damaged|ill|injured) /,"colladj","A frase existe. Aqui treine o par mais natural: *highly unlikely*, *deeply sorry*, *bitterly disappointed*."],
[/ (?:strong|hard|intense|big|much|a lot of|difficult|weighed|heavily) (?:traffic|rain|snow|smoker) /,"collnoun","Trânsito, chuva, neve e fumante são *heavy*: ***heavy** traffic*, ***heavy** rain*."],
[/ (?:heavy|hard|thick|strongly|intense) (?:coffee|wind|smell) /,"collnoun","Gosto, cheiro e vento são *strong*: ***strong** coffee*."],
[/ (?:profound|heavy|strong|hard|deeply|big) sleep /,"collnoun","O sono é *deep*: *a **deep** sleep*."],
[/ (?:fatally|mortal|deadly) (?:mistake|error) /,"collnoun","O par é *a **fatal** mistake*."],
[/ (?:recommend|understand|regret|agree|believe|follow|following|appreciate|hope) (?:strongly|fully|deeply|highly|sincerely|closely|very much|a lot|much) (?:this|the|my|your|a|with|in|that|you) /,"collverb","A força vem antes do verbo: *I **strongly** recommend this*, *we **fully** agree*."],
[/ (?:strong|full|deep|sincere|close|bitter) (?:recommend|agree|disagree|understand|regrets?|believe|hope|doubt|appreciate|following) /,"collverb","Antes de verbo, a força leva *-ly*: *strong**ly** recommend*."],
[/ (?:recommend|understand|regret|disagree|agree) (?:\w+ ){0,4}(?:a lot|very much|much|totally|completely) /,"collverb","Dá para entender. O par natural é *strongly recommend*, *fully agree*, *deeply regret*."],
[/ conscious (?:of|about) /,"w:aware","*Conscious* é acordado, com consciência. Ciente de algo é *aware **of***.",/ aware of /],
[/ aware (?:about|from|with|to|by|on|the|his) /,"w:aware","*Aware* pede *of*: *aware **of** the risk*.",/ aware of /],
[/ concerned (?:with|of|by|for|to) /,"w:concerned","Preocupado com alguém é *concerned **about***.",/ about /],
[/ disappointed (?:of|from|to|on|at) /,"w:disappointed","Decepcionado com alguém é *disappointed **in*** ou *disappointed **with***.",/ disappointed (?:in|with) /],
[/ qualified (?:to|in|by|at|of) /,"w:qualified","Qualificado para alguma coisa é *qualified **for***.",/ qualified for /],
[/ applaud\w* (?:to|for|at) (?!\w+ minutes)/,"w:applaud","*Applaud* vai direto: *applaud **the singer***.",/ applaud/],
[/ sympathy (?:by|to|with|of|from) /,"w:sympathy","Quem sente, sente *sympathy **for*** alguém.",/ sympathy for /],
[/ (?:has|have) no a /,"neg","*No* já faz o papel do *a*: ***has no** deadline*."]
],
friend:`bitterly|bitter|Antes de qualidade ou verbo, é *bitter**ly***.
utterly|utter|Antes de uma qualidade, é *utter**ly***.
aware|conscious|*Conscious* é acordado, com consciência. Ciente de algo é *aware*.
disappointed|deceived|*Deceived* é enganado. Decepcionado é *disappointed*.
disappointed|deceptioned|Decepcionado é *disappointed*.
concerned|preoccupied|*Preoccupied* é com a cabeça em outro lugar. Preocupado é *concerned*.
sympathy|solidarity|*Solidarity* é de causa e de grupo. Na dor de alguém é *sympathy*.
sympathy|simpathy|A grafia é *sympathy*, com dois *y*.
condition|state|*State* é estado em geral. O estado de saúde é *condition*.
grief|sadness|*Sadness* é tristeza. O luto é *grief*.
grief|mourning|*Mourning* é o período e o costume. A dor é *grief*.
grief|grieve|*Grieve* é o verbo. O nome é *grief*.
remarkable|notable|Dá para entender. O notável que impressiona é *remarkable*.
qualified|qualificated|A forma certa é *qualified*.
unlikely|improbable|*Improbable* existe, mas o par de *highly* é *unlikely*.
unlikely|impossible|*Impossible* não tem chance nenhuma. Improvável é *unlikely*.
closely|close|Com verbo, use *closely*: *look **closely***.
closely|nearly|*Nearly* é quase. De perto é *closely*.
widely|largely|*Largely* é em grande parte. Amplamente conhecido é *widely known*.
severely|gravely|O par é *severely injured*.
utterly|bitterly|*Bitterly* é amargamente. Completamente, aqui, é *utterly*.
crucial|cruel|*Cruel* é cruel. Decisivo é *crucial*.
applauded|clapped|*Clap* é bater palmas. Aqui o treino é *applaud*.
tragedy|tragic|*Tragic* é trágico. A tragédia é *tragedy*.
treatment|treat|*Treat* é o verbo tratar. O tratamento é *treatment*.
injured|damaged|*Damaged* é para coisas. Gente fica *injured*.
damaged|injured|*Injured* é para gente. Coisa fica *damaged*.`,
same:`i am strongly opposed to => i am strongly against`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"42",title:"Palavras que andam juntas",sub:"highly unlikely, deeply sorry, heavy traffic",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
