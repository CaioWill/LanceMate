/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 44: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu sou cautelosa, e a minha irmã também.|e a minha irmã também = and so…|I am cautious, and so is my sister.
A|Ele gosta de café, e eu também.|e eu também = and so…|He likes coffee, and so do I.
A|Eles trocaram de lugar, e nós também.|trocar um pelo outro = swap; e nós também = and so…|They swapped {places|seats}, and so did we.
A|O pai dela é extrovertido, e ela também.|e ela também = and so…|Her {father|dad} is outgoing, and so is she.
A|Eu já morei fora, e o meu rival também.|morar fora, em outro país = live abroad; também = so…|I have lived abroad, and so has my {rival|competitor}.
A|Eu não sou pessimista, e você também não.|e você também não = and neither…|I am not pessimistic{, and neither|, and nor|, nor} are you.
A|Ela não sente inveja, e eu também não.|e eu também não = and neither…|She does not feel {|any }envy{, and neither|, and nor|, nor} do I.
A|Ele não sabe nadar, e os irmãos dele também não.|irmãos e irmãs = siblings; também não = neither…|He {can not|does not know how to} swim{, and neither|, and nor|, nor} {can|do} his siblings.
A|Nós não notamos, e o chefe também não.|e o chefe também não = and neither…|We did not notice{, and neither|, and nor|, nor} did the boss.
A|Eu não tinha alternativa, e ela também não.|e ela também não = and neither…|I {had no {alternative|choice|option}|did not have {an alternative|a choice|an option|any alternative|any choice}}{, and neither|, and nor|, nor} did she.
A|Você tem irmãos? Se tiver, eles são parecidos?|irmãos e irmãs = siblings; se tiver, se for assim = if so|Do you have {|any }siblings? If so, are they {similar|alike}?
A|Foi coincidência? Se não foi, me conte a verdade.|se não foi, em duas palavras = if not|Was {it|that} a coincidence? If not, tell me the truth.
A|Ela volta hoje? Eu acho que sim.|achar = think|{Is she {coming|getting} back|Will she {come|be|get} back|Does she {come|get} back|Is she back} today? I think so.
A|Vai chover? Eu espero que não.|esperar, torcer = hope|{Is it going to|Will it} rain? I hope not.
A|Você tem alguma preferência? Se não tiver, eu escolho.|se não tiver, em duas palavras = if not|Do you have {a|any} preference? If not, I will choose.
A|Eu tenho um gato e um cachorro; o primeiro é reservado.|o primeiro dos dois = the former|I have a cat and a dog; the former is reserved.
A|Chá ou café? Eu prefiro o segundo.|o segundo dos dois = the latter|Tea or coffee? I {prefer|would rather have} the latter.
A|Ana e Rita são gêmeas; a primeira é impulsiva.|a primeira das duas = the former|Ana and Rita are twins; the former is impulsive.
A|Ele tem talento e ambição, e a segunda é perigosa.|a segunda das duas = the latter|He has talent and ambition, and the latter is dangerous.
A|O trem e o ônibus são baratos, mas o segundo não é rápido.|o segundo dos dois = the latter|The train and the bus are cheap, but the latter is not fast.
B|Os gêmeos são idênticos?||Are the twins identical?
B|Você se parece com a sua mãe.|use resemble|You resemble your {mother|mom}.
B|Ela herdou a casa.||She {|has }inherited the house.
B|Que traço você herdou?|traço de personalidade|{What|Which} trait did you inherit?
B|Ele tem uma personalidade forte.||He has a strong personality.
B|Eu sou otimista.||I am {optimistic|an optimist}.
B|Não seja tão pessimista.||Do not be {so|such a} {pessimistic|pessimist}.
B|Foi só uma coincidência?||Was it {just|only} a coincidence?
B|Siga o seu instinto.||{Follow|Trust} your {instinct|instincts}.
B|Existe alguma alternativa?||{Is there {an|any} alternative|Are there any alternatives}?
B|Nós temos um laço forte.|laço entre pessoas|We have a {strong|close} bond.
B|Quer trocar de lugar?|trocar um pelo outro = swap|{|Do you }want to swap {places|seats}?
B|Quem é o seu maior rival?||Who is your {biggest|greatest|main} rival?
B|Foi um desentendimento bobo.|bobo = silly|It was a {silly|stupid} disagreement.
B|Ela não tem ambição.||She {has no|does not have {|any }} ambition.
B|A inveja destrói amizades.||Envy {destroys|ruins} {friendships|friendship}.
B|Vocês têm gostos parecidos?|gosto = taste|Do you have similar tastes?
B|Eu tenho três irmãos.|dois homens e uma mulher|I have three siblings.
B|Ele não é extrovertido.||He is not outgoing.
B|Seja mais cautelosa.||Be more cautious.
C|O meu instinto dizia que não era coincidência.|comece com My|My {instinct|instincts} {told me|said} {|that }it was not a coincidence.
C|Eles não são idênticos, mas se parecem.|se parecem um com o outro: use resemble|They are not identical, but they resemble {each other|one another}.
C|Eu herdei o pior traço dele: a inveja.||I {inherited|have inherited} his worst trait: envy.
C|Ela é reservada, mas não é pessimista.||She is reserved, but {she is |}not pessimistic.
C|Personalidades parecidas nem sempre criam um laço.|nem sempre = do not always; laço entre pessoas|Similar personalities do not always {create|form|make} a bond.
C|O desentendimento acabou quando eles trocaram de lado.|trocar um pelo outro = swap|The disagreement {ended|was over} when they swapped sides.
C|Você é impulsivo ou só otimista?||Are you impulsive or {just|only} optimistic?
C|O meu rival é extrovertido, e isso me irrita.|irritar = annoy|My rival is outgoing, and {that|this|it} annoys me.
C|Qual é a sua preferência: a praia ou as montanhas?||What is your preference: {the beach|beach} or {the mountains|mountains}?
C|Uma pessoa cautelosa sempre tem uma alternativa.||A cautious person always has an alternative.
C|A ambição é um traço da família.|traço da família = family trait|Ambition {is a family trait|runs in the family}.
C|As duas assinaturas parecem idênticas.||{The two|Both} signatures {look|seem|appear} identical.
C|Os cachorros se parecem com os donos?|use resemble|Do {|the }dogs resemble their owners?
C|Não confie só no seu instinto.||Do not {just|only} trust your {instinct|instincts}.
C|Nada quebrou o laço entre eles.|laço entre pessoas|Nothing {broke|has broken} the bond between them.
C|Eu respeito a sua preferência, mas não concordo.||I respect your preference, but I {do not agree{| with it}|disagree}.
C|Nós vimos uma casa e um apartamento, e compramos a primeira.|a primeira das duas = the former|We saw a house and an apartment, and {|we }bought the former.
C|Por que você é tão reservado com a sua família?||Why are you so reserved with your family?
C|Por causa de um desentendimento, nós não vendemos o barco.|por causa de = because of|{Because of a disagreement, we did not sell the boat|We did not sell the boat because of a disagreement}.
C|Ela tem uma personalidade otimista e impulsiva.||She has an optimistic {and|but|} impulsive personality.
D|Se eu fosse menos impulsiva, eu não teria comprado este carro.||If I {were|was} less impulsive, I would not have bought this car.
D|Se eu tivesse sido mais cautelosa, eu ainda teria o meu celular.||If I had been more cautious, I would still have my {|cell }phone.
D|Dizem que os cachorros se parecem com os donos.|comece com Dogs; use resemble|Dogs are said to resemble their owners.
D|Eu queria ter herdado a paciência dela.|queria, aqui = I wish|I wish {|that }I had inherited her patience.
D|Foi a ambição que destruiu a banda.|comece com It|It was ambition that {destroyed|ruined} the band.
D|Embora sejam irmãos, eles não têm nada em comum.|uma mulher e dois homens; em comum = in common|{Although|Even though|Though} they are siblings, they {have nothing|do not have anything} in common.
D|Nunca eu vi duas casas tão parecidas.|comece com Never|Never have I seen two {houses {so|that} {similar|alike}|such similar houses}.
D|O rival dele, que também era o vizinho, nunca pediu desculpas.|pedir desculpas = apologize|His rival, who was also {his|the} neighbor, never apologized.
D|O que parecia inveja era medo.|comece com What; parecer = look like|What {looked|seemed} like envy was fear.
D|Eles disseram que as chaves eram idênticas.||They said {|that }the keys were identical.
D|Em vez de discutir, nós trocamos de quarto.|trocar um pelo outro = swap; em vez de = instead of|{Instead of arguing, we swapped rooms|We swapped rooms instead of arguing}.
D|Apesar do desentendimento, o laço entre elas continua forte.|apesar de = despite; continua = is still|{Despite|In spite of} the disagreement, the bond between them is still strong.
D|Se não houver alternativa, eu vou assinar.||If there {is no|is not {an|any}} alternative, I {will|am going to} sign.
D|Que traço você gostaria de ter herdado?|traço de personalidade|{What|Which} trait would you {like to have|have liked to have} inherited?
D|Embora seja otimista, ela sempre leva um guarda-chuva.||{Although|Even though|Though} she is optimistic, she always {takes|carries|brings} an umbrella.
D|Depois do acidente, ele se tornou mais reservado.|tornar-se = become|{After the accident, he became more reserved|He became more reserved after the accident}.
D|Dizem que a personalidade dele é difícil.|comece com His|His personality is said to be difficult.
D|Você poderia me dizer qual é a sua preferência?|pergunta dentro de pergunta|{Could|Can|Would} you {|please }tell me what your preference is?
D|Por que vocês não seguiram o instinto de vocês?||Why did you not {follow|trust} your {instinct|instincts}?
D|Quando você chegar, os gêmeos já vão ter trocado de roupa.|trocar um com o outro = swap; quando, até lá = by the time|By the time you {arrive|get {here|there}}, the twins will {have|have already|already have} swapped clothes.
E|Que coincidência!||What a coincidence!
E|Tal pai, tal filho.||Like father, like son.
E|Eu também!|respondendo a “I love it!”: comece com So|So do I!
E|Eu também não.|respondendo a “I don’t know.”: comece com Neither|{Neither|Nor} do I.
E|Eu acho que não.||{I do not think so|I guess not|I think not}.
E|Tomara que sim!||{{|I }hope so|Hopefully}!
E|Receio que não.|receio = I’m afraid|I am afraid not.
E|Se for o caso, me ligue.|se for o caso, em duas palavras = if so|{If so|If {that|this} is the case}, {call|phone} me.
E|Entre os dois, eu fico com o segundo.|ficar com = take; o segundo dos dois = the latter|{Between the two|Of the two}, I will {take|go with|choose} the latter.
E|O primeiro ou o segundo?|os dois já foram citados|The former or the latter?
E|Os opostos se atraem.|oposto = opposite; atrair = attract|Opposites attract.
E|Eles são farinha do mesmo saco.|diga pássaros de uma pena = birds of a feather|They are birds of a feather.
E|É de família.|o traço passa de pai para filho|It runs in the family.
E|Ela é a cara da mãe.||She {looks just|looks exactly|is just} like her {mother|mom}.
E|Cada um com o seu gosto.|diga para cada um, o seu próprio|To each {their|his|his or her} own.
E|Eu sou mais extrovertido do que pareço.||I am more outgoing than I {look|seem|appear}.
E|Deixe de ser pessimista!||Stop being {|so }pessimistic!
E|Os dois são muito diferentes.||{The two|The two of them|They|Both} are very different.
E|Eu não tenho preferência.||I {have no|do not have {a|any}} preference.
E|Tanto faz para mim.||{It is all the same to me|I do not care|It makes no difference to me|It does not matter to me|I do not mind|Either way is fine with me|Either is fine with me}.
`;

/* ---------- palavras ---------- */
const W=[
["former","o primeiro (de dois já citados)","the former, not the latter",/\bformer\b/,"Só para dois. Antes de nome, é “ex”: *my **former** boss*.","primeiro|ex".split("|")],
["latter","o segundo (de dois já citados)","I prefer the latter.",/\blatter\b/,"Não é *later*, “mais tarde”: aqui são dois tês.","segundo|último dos dois".split("|")],
["similar","parecido","similar tastes",/\bsimilar\b/,"Pede *to*: *similar **to** mine*.","semelhante|parecida".split("|")],
["identical","idêntico","identical twins",/\bidentical\b/,"","igual|idêntica".split("|")],
["resemble","parecer-se com","You resemble your mother.",/\bresembl(e|es|ed|ing)\b/,"Sem *with* nem *to*: *resemble **her***.","lembrar|se parecer com".split("|")],
["inherit","herdar","inherit a house",/\binherit(s|ed|ing)?\b/,""],
["trait","traço (de personalidade)","a family trait",/\btraits?\b/,"","característica|traço".split("|")],
["personality","personalidade","a strong personality",/\bpersonalit(y|ies)\b/,"","jeito de ser".split("|")],
["ambition","ambição","a woman with ambition",/\bambitions?\b/,""],
["optimistic","otimista","I’m optimistic about it.",/\b(optimistic|optimists?)\b/,"A pessoa também é *an optimist*."],
["pessimistic","pessimista","Don’t be so pessimistic.",/\b(pessimistic|pessimists?)\b/,""],
["cautious","cauteloso","a cautious driver",/\bcautious\b/,"","cauteloso|prudente|cuidadoso|cautelosa".split("|")],
["impulsive","impulsivo","an impulsive decision",/\bimpulsive\b/,"","impulsiva".split("|")],
["outgoing","extrovertido","an outgoing person",/\boutgoing\b/,"Quem “vai para fora”: sociável.","extrovertida|sociável".split("|")],
["reserved","reservado","quiet and reserved",/\breserved\b/,"","reservada|fechado".split("|")],
["sibling","irmão ou irmã","I have two siblings.",/\bsiblings?\b/,"Serve para homem e mulher. *Brothers* são só os homens.","irmão|irmã|irmãos".split("|")],
["rival","rival","my biggest rival",/\brivals?\b/,"","adversário".split("|")],
["envy","inveja","green with envy",/\benvy\b/,""],
["bond","laço (entre pessoas)","a strong bond",/\bbonds?\b/,"","vínculo|laço|ligação".split("|")],
["disagreement","desentendimento","a silly disagreement",/\bdisagreements?\b/,"","discordância|desacordo".split("|")],
["preference","preferência","I have no preference.",/\bpreferences?\b/,""],
["swap","trocar (um pelo outro)","swap places",/\bswap(s|ped|ping)?\b/,"Cada um fica com o do outro.","troca|fazer uma troca|trocar".split("|")],
["coincidence","coincidência","What a coincidence!",/\bcoincidences?\b/,""],
["instinct","instinto","Trust your instincts.",/\binstincts?\b/,"","intuição".split("|")],
["alternative","alternativa","the only alternative",/\balternatives?\b/,"","opção".split("|")]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","*She is cautious, and so is her brother.* Como é o irmão?",["Também é cauteloso.","É o contrário dela."],0,"*So is her brother* é “o irmão também”. Errar neste passo não conta."]}],
[{t:"Em vez de repetir tudo, o inglês repete só o verbo pequeno:"},{r:[["eu também (gosto)","*He likes it, and **so do I**.*"],["ela também (é)","*He is shy, and **so is she**.*"],["eu também não (gosto)","*He doesn’t like it, and **neither do I**.*"]]},
 {q:["d1","*I can’t swim, and neither can she.* Ela sabe nadar?",["Sabe.","Não sabe."],1,"*Neither* já é negativo: ela também não sabe."]}],
[{h:"Qual verbo pequeno usar"},{r:[["o mesmo da frase","*I **am** tired, and so **is** he. I **can** cook, and so **can** she.*"],["sem verbo pequeno, *do*","*They work here, and so **do** we. He left, and so **did** I.*"],["ordem de pergunta","*so **do I***, e não *so I do*"]]},
 {h:"Uma palavra no lugar da frase"},{r:[["acho que sim, espero que não","*I think **so**. I hope **not**.*"],["se for assim, se não for","*Are you free? **If so**, come. **If not**, call me.*"]]},
 {h:"O primeiro e o segundo"},{r:[["dois já citados","*Tea or coffee? **The former** is cold; **the latter** is hot.*"],["antes de nome, é “ex”","*my **former** boss*"]]}],
[{r:[["*He is tired, and **so am I**.*","Não *and me also*.","Depois do verbo de ligação, repita o verbo: *am*."],["*He doesn’t smoke, and **neither do I**.*","Não *and neither I don’t*.","*Neither* já traz o “não”. Com *don’t*, ficam dois."],["*I think **so**.*","Não *I think that yes*.","Depois de *think* e *hope*, “que sim” é *so*."],["*I prefer **the latter**.*","Não *the later*.","*Later* é “mais tarde”. O segundo de dois tem dois tês."]]}],
[],
[{r:[["também","***So** do I.*"],["também não","***Neither** do I.*"],["se for assim, se não for","***If so**…, **if not**…*"],["o primeiro, o segundo","***the former**, **the latter***"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"sodoi",q:"“Ela trabalha aqui, e eu também.” Complete:",f:"She works here, and ___.",o:["so am I","so I do","so do I"],a:2,why:"*Works* não tem verbo pequeno, então entra *do*, antes da pessoa."},
{p:"sodoi",q:"“Eles estão atrasados, e nós também.” Complete:",f:"They are late, and ___.",o:["so are we","so do we","so we are"],a:0,why:"A frase tem *are*, então repita *are*: *so are we*."},
{p:"neitherdo",q:"“Eu não sei dirigir, e ele também não.” Complete:",f:"I can’t drive, and ___.",o:["neither can’t he","neither can he","so can’t he"],a:1,why:"*Neither* já é negativo: *neither **can** he*."},
{p:"ifso",q:"“Você está livre? Se estiver, venha.” Complete:",f:"Are you free? ___, come over.",o:["If yes so","So if","If so"],a:2,why:"*If so* é “se for assim”."},
{p:"ifso",q:"“Vai demorar? Espero que não.” Complete:",f:"Will it take long? I ___.",o:["hope not","do not hope","hope no"],a:0,why:"“Espero que não” é *I hope **not***."},
{p:"formerlatter",q:"“Vinho ou suco? O segundo, por favor.” Complete:",f:"Wine or juice? ___, please.",o:["The later","The latter","The former"],a:1,why:"O segundo de dois é *the **latter***, com dois tês."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
sodoi|Ela fala francês, e o marido também.|e o marido também = and so…|She speaks French, and so does her husband.
sodoi|Eu estava nervoso, e o noivo também.|noivo = groom; também = so…|I was nervous, and so was the groom.
sodoi|Os meus pais sabem cozinhar, e eu também.|sabem = can; e eu também = and so…|My parents can cook, and so can I.
sodoi|Ele saiu cedo, e nós também.|e nós também = and so…|He left early, and so did we.
neitherdo|Eu não fumo, e ela também não.|e ela também não = and neither…|I do not smoke{, and neither|, and nor|, nor} does she.
neitherdo|Ele não está pronto, e eu também não.|e eu também não = and neither…|He is not ready{, and neither|, and nor|, nor} am I.
neitherdo|O gato não comeu, e o cachorro também não.|também não = neither…|The cat {did not eat|has not eaten}{, and neither|, and nor|, nor} {did|has} the dog.
neitherdo|Você não vai ganhar, e o seu primo também não.|também não = neither…|You {will not|are not going to} win{, and neither|, and nor|, nor} {will|is} your cousin.
ifso|Você está com fome? Se estiver, tem sopa.|se estiver, em duas palavras = if so|Are you hungry? If so, there is {|some }soup.
ifso|O voo está atrasado? Se não estiver, corra!|se não estiver, em duas palavras = if not|Is the flight {late|delayed}? If not, run!
ifso|Eles vão aceitar? Eu acho que sim.||{Will they|Are they going to} accept{| it}? I think so.
ifso|Quebrou? Eu espero que não.|esperar, torcer = hope|{Did it break|Is it broken|Has it broken}? I hope not.
formerlatter|Pizza ou sopa? Eu quero a primeira.|a primeira das duas = the former|Pizza or soup? I want the former.
formerlatter|O filme e o livro são bons, mas o segundo é longo.|o segundo dos dois = the latter|The {movie|film} and the book are good, but the latter is long.
formerlatter|Ele tem uma moto e um carro, e vendeu a primeira.|a primeira das duas = the former|He {has|had} a motorcycle and a car, and {|he }{sold|has sold} the former.
formerlatter|Amor ou dinheiro? O segundo acaba.|o segundo dos dois = the latter; acabar = run out|Love or money? The latter runs out.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|sodoi|Eu também.|So do I.|So I do.|Sold I.|A força vai no *I*: “sou du ÁI”.
L|Ela não ligou, e ele também não.|e ele também não = and neither…|She did not call{, and neither|, and nor|, nor} did he.#*Did he* se junta e perde o “h”: “dídi”.
T|sodoi|A minha irmã gêmea e eu vivíamos trocando de lugar na escola. Ela fazia as minhas provas de matemática, e eu fazia as dela de história. Ninguém nunca notou, ou era o que a gente achava. No último dia de aula, o professor de matemática me deu um presente: uma calculadora. No cartão estava escrito: “Para você, porque a sua irmã não vai estar sempre por perto.” Eu fiquei vermelha, e ela também.|My twin sister and I were always swapping places at school. She took my math tests, and I took her history tests. Nobody ever noticed, or so we thought. On the last day of school, the math teacher gave me a present: a calculator. The card said, “For you, because your sister will not always be around.” I turned red, and so did she.|What did the math teacher know?|The sisters had been swapping places.|The girl loved math.|The sister was going to move away.|O cartão entrega: a irmã não vai estar sempre por perto para fazer a prova.
L|Eu espero que não seja tarde demais.||I hope {|that }it is not too late.#*It is not* sai como *it’s not*: “itsnót”.
T|formerlatter|Bom dia. O restaurante fez duas mudanças esta semana: um cozinheiro novo e um cardápio novo. O primeiro chegou de Lisboa na segunda e já está discutindo com todo mundo. O segundo tem só oito pratos, e isso é de propósito. Se um cliente perguntar pela lasanha, diga que ela está descansando. Se ele perguntar de novo, chame o cozinheiro. Ele adora falar sobre a lasanha, e o cliente nunca mais vai perguntar.|Good morning. The restaurant has made two changes this week: a new cook and a new menu. The former arrived from Lisbon on Monday and is already arguing with everybody. The latter has only eight dishes, and that is on purpose. If a customer asks about the lasagna, say that it is resting. If they ask again, call the cook. He loves to talk about the lasagna, and the customer will never ask again.|What is true about the new menu?|It is short.|It came from Lisbon.|It has a new lasagna.|*The latter* é o segundo citado, o cardápio: só oito pratos.
H|ifso|Se for assim, me ligue.|If so, call me.|If sold, call me.|It’s so cold.|*If so* é curto e tem uma pausa depois: “if sóu, cól mi”.
T|neitherdo|Eu não gostava do meu cunhado, e ele também não gostava de mim. Nós éramos educados, falávamos do tempo e contávamos os minutos. Aí, num Natal, faltou luz por seis horas. Sem televisão e sem telefone, ele pegou um baralho velho. Nós jogamos até as três da manhã. Eu descobri que ele rouba no jogo, e ele descobriu que eu também. Desde então, nós somos inseparáveis.|I did not like my brother-in-law, and neither did he like me. We were polite, we talked about the weather, and we counted the minutes. Then, one Christmas, the power went out for six hours. With no TV and no phone, he found an old deck of cards. We played until three in the morning. I found out that he cheats, and he found out that so do I. We have been best friends ever since.|What do the two men have in common?|They both cheat at cards.|They both hate Christmas.|They both like talking about the weather.|*He cheats, and so do I*: os dois roubam no jogo.
L|Os irmãos não se parecem.|dois homens e uma mulher; use resemble|{The|These} siblings do not resemble {each other|one another}.#*Siblings* tem força no começo: “SÍblings”.
T|ifso|Obrigado por ligar para a Clínica Santa Rita. Você já é nosso paciente? Se for, tecle um. Se não for, tecle dois e tenha um documento na mão. Você está ligando por causa de uma dor forte? Se estiver, não espere na linha: venha agora, a porta da rua de trás fica aberta a noite toda. Se quiser só ouvir uma música bonita, continue na linha. A espera hoje é de quarenta minutos.|Thank you for calling the Santa Rita Clinic. Are you already one of our patients? If so, press one. If not, press two, and have a document in your hand. Are you calling because of a strong pain? If so, do not wait on the line: come now. The door on the back street is open all night. If you only want to listen to beautiful music, stay on the line. The wait today is forty minutes.|What should a person in strong pain do?|Go to the clinic right away.|Press two.|Stay on the line.|*If so* responde à pergunta da dor forte: não espere, venha agora.
L|Eu fico com o primeiro, por favor.|ficar com = take; o primeiro dos dois = the former|I will take the former, please.#*Former* tem força no começo: “FÓRmər”.
`;

/* ---------- ler ---------- */
const STORY={title:"The Former and the Latter",art:"s44",news:[["bakeries","padarias"],["critic","crítico (de comida, de cinema)"],["loaves","pães inteiros"],["flour","farinha"],["apron","avental"],["whispered","sussurrou"]],
G:`owen=nome de um dos irmãos|carl=nome do outro irmão|boone=sobrenome dos irmãos|mill=nome da rua|street=rua|bellamy=sobrenome da crítica|bakery=padaria|bread=pão|cakes=cake:bolo|cake=bolo|twin=gêmeo|twins=gêmeos|father=pai|died=die:morrer|grave=túmulo|across=do outro lado de|facing=face:ficar de frente para|spoken=speak:falar|twenty=vinte|eight=oito|changed=change:mudar|recipe=receita|newspaper=jornal|review=crítica|city=cidade|pity=pena|single=único|table=mesa|cut=cortar|window=vitrine|noon=meio-dia|same=mesmo|coat=casaco|coats=coat:casaco|grandson=neto|taste=sentir o gosto de|tasted=taste:ter gosto|tastes=taste:ter gosto|winter=inverno|spring=primavera|cold=resfriado|smell=cheiro|liar=mentiroso|argued=argue:discutir|customers=customer:cliente|customer=cliente|proud=orgulhoso|pride=orgulho|obviously=obviamente|doors=door:porta|door=porta|both=os dois|either=nenhum dos dois|wall=parede|pulled=pull:puxar|pulled down=pull down:derrubar|stairs=escada|broke=break:partir|half=metade|halves=half:metade|chewed=chew:mastigar|butter=manteiga|adding=add:acrescentar|sugar=açúcar|salt=sal|swore=swear:jurar|tell apart=distinguir|apart=separado|silence=silêncio|pointed=point:apontar|own=próprio|whole=inteiro|arguing=argue:discutir|neither=nenhum dos dois|tenth=décimo|confession=confissão|terrible=terrível|able=capaz|prefer=preferir|shops=shop:loja|shop=loja|impossible=impossível|loaves=loaf:pão inteiro|piece=pedaço|dad's=do papai|apologized=apologize:pedir desculpas|nose=nariz`,
text:[
[["There were two bakeries on Mill Street, one facing the other, and both were called Boone.","Havia duas padarias na rua Mill, uma de frente para a outra, e as duas se chamavam Boone."],["They belonged to Owen and Carl Boone, who were identical twins and had not spoken for twenty years.","Elas eram de Owen e Carl Boone, que eram gêmeos idênticos e não se falavam havia vinte anos."],["When their father died, each of them inherited half of his money and all of his recipe. A week later, each of them swore that the other had changed it.","Quando o pai morreu, cada um herdou metade do dinheiro e a receita inteira. Uma semana depois, cada um jurava que o outro tinha mudado a receita."]],
[["Then, one Sunday, a review came out in the newspaper. It was by Mrs. Bellamy, the only critic that the city was afraid of.","Então, num domingo, saiu uma crítica no jornal. Era da senhora Bellamy, a única crítica de quem a cidade tinha medo."],["“There are two bakeries on Mill Street,” she wrote. “The former has the best bread in the city. The latter has the best cakes. What a pity that nobody can put both on a single table.”","“Há duas padarias na rua Mill”, ela escreveu. “A primeira tem o melhor pão da cidade. A segunda tem os melhores bolos. Que pena que ninguém possa pôr as duas numa mesa só.”"]],
[["Owen read it three times, cut it out and put it in his window. Bread had been their father’s pride, and he was obviously the former.","Owen leu três vezes, recortou e pôs na vitrine. O pão era o orgulho do pai deles, e ele era obviamente a primeira."],["Across the street, Carl was putting the same review in his own window. He was obviously the former too.","Do outro lado da rua, Carl punha a mesma crítica na vitrine dele. Ele também era obviamente a primeira."],["By noon, the whole street was arguing. Nobody wanted to be the latter.","Ao meio-dia, a rua inteira discutia. Ninguém queria ser a segunda."]],
[["It went on for nine days. Owen could not sleep, and neither could Carl.","Isso durou nove dias. Owen não conseguia dormir, e Carl também não."],["On the tenth morning, Owen put on his best coat and went to the newspaper to ask Mrs. Bellamy which was which.","Na décima manhã, Owen vestiu o melhor casaco e foi ao jornal perguntar à senhora Bellamy qual era qual."],["Somebody was already waiting on the stairs. He was wearing the same coat.","Alguém já esperava na escada. Estava com o mesmo casaco."]],
[["Mrs. Bellamy looked at one face and then at the other, and she closed the door behind them.","A senhora Bellamy olhou para um rosto e depois para o outro, e fechou a porta atrás deles."],["“I have a confession to make,” she whispered. “I had a terrible cold last winter, and I have not been able to taste anything since. I sent my grandson. He is eight.”","“Eu tenho uma confissão a fazer”, ela sussurrou. “Eu tive um resfriado terrível no inverno passado, e desde então não sinto gosto de nada. Eu mandei o meu neto. Ele tem oito anos.”"]],
[["“And which of us did he prefer?” asked both brothers at the same time.","“E qual de nós ele preferiu?”, perguntaram os dois irmãos ao mesmo tempo."],["“That is the problem. He said that he had tried the bread in both shops, and that it was the same bread. He thought it was one bakery with two doors.”","“Esse é o problema. Ele disse que provou o pão nas duas lojas, e que era o mesmo pão. Ele achou que era uma padaria só, com duas portas.”"],["There was a long silence. “That is impossible,” said Owen. “He puts sugar in it.”","Houve um longo silêncio. “Impossível”, disse Owen. “Ele põe açúcar.”"],["“I have never put sugar in it!” said Carl. “You are the one who uses less salt!”","“Eu nunca pus açúcar!”, disse Carl. “É você que usa menos sal!”"]],
[["Mrs. Bellamy opened a drawer and took out two loaves, still warm. She had sent the boy again that morning.","A senhora Bellamy abriu uma gaveta e tirou dois pães, ainda quentes. Ela tinha mandado o menino de novo naquela manhã."],["Owen broke a piece from each one, closed his eyes and chewed. Then he did it again, more slowly.","Owen partiu um pedaço de cada um, fechou os olhos e mastigou. Depois fez de novo, mais devagar."],["“Well?” asked Carl. “Is it Dad’s?”","“E então?”, perguntou Carl. “É o do papai?”"],["“If so,” said Owen, and his voice was not quite right, “then so is the other one.”","“Se for”, disse Owen, e a voz dele não estava muito firme, “então o outro também é.”"]],
[["They walked home on the same side of the street, for the first time in twenty years.","Eles voltaram para casa pelo mesmo lado da rua, pela primeira vez em vinte anos."],["Neither of them apologized. They argued about butter all the way, and by the time they arrived, they had a plan.","Nenhum dos dois pediu desculpas. Discutiram sobre manteiga o caminho todo, e, quando chegaram, já tinham um plano."],["In spring, Carl closed his shop and crossed the street with his cakes and his apron. Owen put in a second door, so that the boy would be right.","Na primavera, Carl fechou a loja dele e atravessou a rua com os bolos e o avental. Owen abriu uma segunda porta, para que o menino tivesse razão."]],
[["The review is still in the window. Now and then, a new customer looks up at the two old men behind the bread and tries to tell them apart.","A crítica ainda está na vitrine. De vez em quando, um cliente novo olha para os dois velhos atrás do pão e tenta distinguir um do outro."],["“So which of you is the former?” she asks.","“Então, qual de vocês é a primeira?”, ela pergunta."],["“I am,” says Owen, with flour on his nose.","“Eu”, diz Owen, com farinha no nariz."],["“So am I,” says Carl.","“Eu também”, diz Carl."]]],
ask:[
{q:"Why did both brothers put the review in the window?",o:["Each one thought that he was the former.","They wanted to help each other.","Mrs. Bellamy asked them to do it."],p:"formerlatter",why:"*He was obviously the former* aparece para Owen e para Carl."},
{q:"What did the boy find out?",o:["The bread was the same in both shops.","Carl used too much sugar.","The cakes were better than the bread."],p:"sodoi",why:"*It was the same bread.* Nenhum dos dois tinha mudado a receita."},
{q:"What did Owen mean by “If so, then so is the other one”?",o:["Both loaves were their father’s bread.","Neither loaf was good.","The boy had made a mistake."],p:"ifso",why:"Se um é o pão do pai, o outro também é."}],
write:{q:"Owen could not sleep. What about Carl?",start:"Owen could not sleep, and",pt:"Owen não conseguia dormir, e Carl também não.",nota:"também não = neither…",en:"Owen {could not|was not able to} sleep, and {neither|nor} {could|was} Carl."},
free:{pt:"Compare você com alguém da sua família. No que vocês são parecidos e no que são diferentes? Use *so* ou *neither* para não repetir.",min:3,max:6,points:[["não repetir, com *so* ou *neither*"," (?:so|neither|nor) (?:do|does|did|is|are|am|was|were|can|has|have|will|would) ","and so is my brother"],["um traço de personalidade"," (?:cautious|impulsive|outgoing|reserved|optimistic|pessimistic|shy|quiet|patient|stubborn|ambition|generous|funny|serious|calm) ","He is outgoing."],["uma diferença"," (?:but|although|however|while|different|unlike) ","but he is more cautious"]],model:"My sister and I have similar personalities. She is stubborn, and so am I. She does not like waiting, and neither do I. However, she is cautious, while I am impulsive. The former saves money; the latter borrows it. That is why our bond is so strong."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"swap/swapped/swapped/swapping inherit resemble attract annoy",
find:{sodoi:/ and so (?:do|does|did|am|is|are|was|were|has|have|can) |^ so do i /,neitherdo:/ (?:neither|nor) (?:do|does|did|am|is|are|was|were|has|have|can|will|could) /,ifso:/ if (?:so|not) | (?:think|hope|guess) (?:so|not) | afraid not /,formerlatter:/ (?:former|latter) /},
rules:[
[/ and so (i|you|he|she|we|they|my \w+|her \w+|his \w+|the \w+) (?:do|does|did|am|is|are|was|were|has|have|can)(?: too| also)? /,"sodoi","O verbo pequeno vem antes da pessoa: ***so do I***, *so is she*.",/ and so /],
[/ (?:and|but) (?:(?:i|you|he|she|we|they|my \w+|her \w+|his \w+|the \w+) )(?:do |does |did |am |is |are |was |were |has |have |can )?(?:too|also|as well) /,"sodoi","Existe com *too*, mas aqui o treino é com *so* na frente: ***so do I***.",/ and so /],
[/ (?:and|but) (?:(?:too|also) (?:i|me|you|he|she|we|they|my|her|his|the)|me|us|him) (?:too |also )?/,"sodoi","“Eu também” é ***so do I*** ou *so am I*: a palavra *so*, o verbo pequeno e a pessoa.",/ and so /],
[/ and so (?:do|does|did|am|is|are|was|were|has|have|can) (?:me|him|her|us|them) /,"sodoi","Depois do verbo pequeno vem *I, he, she, we, they*.",/ and so /],
[/ likes .* so (?:am|is|does|did) i | (?:works|speaks) .* so (?:is|am|do) (?:i|he|she|her) /,"sodoi","A frase não tem verbo pequeno, então entra *do*: *so **do** I*, *so **does** he*.",/ and so /],
[/ (?:swapped|left|lived) .* so (?:do|does|are|am|is|were|was) /,"sodoi","O verbo pequeno fica no mesmo tempo da frase: *so **did** we*, *so **has** he*.",/ and so /],
[/ (?:am|is|are|was) .* so (?:do|does|did) /,"sodoi","A frase tem *be*, então repita *be*: *so **is** she*.",/ and so (?:am|is|are|was) /],
[/ (?:neither|nor) (?:(?:do|does|did|is|are|was|has|can|could|will) not|not) /,"neitherdo","*Neither* já é negativo, então o verbo fica sem *not*: *neither **do** I*."],
[/ (?:neither|nor) (?:i|you|he|she|we|they|me|him|her|us|my \w+|his \w+|the \w+|your \w+)(?: (?:do|does|did|am|is|are|was|has|have|can|could|will)(?: not)?)? /,"neitherdo","O verbo pequeno vem logo depois: *neither **do** I*, *neither **can** he*.",/ (?:neither|nor) /],
[/ and (?:so )?(?:(?:i|you|he|she|we|they|me|him|her|my \w+|his \w+|the \w+|your \w+) )?(?:(?:do|does|did|am|is|are|was|has|have|can|will) )?(?:also not|not also|too not|not too|not either|either|also (?:do|did|does|can|is|are|will) not|not) /,"neitherdo","Existe com *either*, mas aqui o treino é ***neither do I***: *neither*, o verbo pequeno e a pessoa.",/ (?:neither|nor) /],
[/ and so (?:do|does|did|am|is|are|was|has|have|can|will)(?: not)? /,"neitherdo","A primeira parte é negativa, então use *neither*: *and **neither** do I*.",/ and (?:neither|nor) /],
[/ (?:does|did|can|could|am|is|are) not .* neither (?:am|is|are|do|does|did|can|has|have) /,"neitherdo","O verbo pequeno é o mesmo da primeira parte: *She **does** not…, and neither **do** I*; *He **is** not…, and neither **am** I*.",/ (?:neither|nor) /],
[/^ (?:i|me) (?:also|too|do too|as well) |^ (?:me|also) (?:too|me|i) |^ so i (?:do|am) |^ so (?:am|did) i /,"sodoi","A resposta a *I love it!* é ***So do I!***",/^ so do i /],
[/ is not .* neither (?:do|does|did) /,"neitherdo","A primeira parte tem *be*, então repita *be*: *neither **am** I*.",/ (?:neither|nor) (?:am|is|are) /],
[/ stop to be /,"gerund","Parar de fazer é *stop* com *-ing*: *stop **being***.",/ stop being /],
[/ (?:think|hope|believe|guess|afraid) (?:that )?(?:yes|yeah|it yes|it is yes) /,"ifso","Depois de *think* e *hope*, “que sim” é ***so***: *I think **so***."],
[/ (?:think|hope|believe|guess|afraid) (?:that )?no /,"ifso","“Que não” é ***not***: *I hope **not***."],
[/ (?:do not|don't) hope(?: so| it| that)? /,"ifso","“Espero que não” é *I **hope not***, sem *do*."],
[/ if (?:yes|yeah|is|it so|have|has|to be|to have|that so|be|do) /,"ifso","“Se for assim” é ***if so***, em duas palavras.",/ if so /],
[/ if (?:you|it|they|he|she) (?:do|does|did|is|are|was|have|has|will)(?: |$)/,"ifso","Serve, mas aqui o treino é não repetir: ***if so***.",/ if so /],
[/ if (?:no|it no|you no|is not|have not|has not|was not|does not|do not) /,"ifso","“Se não for” é ***if not***, em duas palavras.",/ if not /],
[/ if (?:you|it|they|he|she) (?:do|does|did|is|are|was|have|has|will|would) not(?: |$)/,"ifso","Serve, mas aqui o treino é não repetir: ***if not***.",/ if not /],
[/ the (?:later|last|lastest|letter|ladder|lather) /,"formerlatter","O segundo de dois é ***the latter***, com dois tês. *Later* é “mais tarde”.",/ latter /],
[/ (?:the )?(?:second|other)(?: one)? /,"formerlatter","Serve, mas aqui o treino é ***the latter***, o segundo de dois.",/ latter /],
[/ the latter /,"formerlatter","*The latter* é o segundo. O primeiro de dois é ***the former***.",/ former /],
[/ the former /,"formerlatter","*The former* é o primeiro. O segundo de dois é ***the latter***.",/ latter /],
[/ (?:the )?first(?: one)? /,"formerlatter","Serve, mas aqui o treino é ***the former***, o primeiro de dois.",/ former /],
[/ the (?:form|formal|formers|first former|firmer) /,"formerlatter","O primeiro de dois é ***the former***.",/ former /],
[/(?<! the)(?<! my) (?:former|latter) /,"formerlatter","Faltou *the*: ***the** former*, ***the** latter*.",/ the (?:former|latter) /],
[/ resembl\w+ (?:with|to|like|as|of) /,"w:resemble","*Resemble* vai direto, sem *with* nem *to*: *resemble **her***."],
[/ (?:look|looks) (?:like|alike)/,"w:resemble","Certo, mas aqui treine *resemble*.",/ resemble /],
[/ (?:exchange|exchanged|exchanging|change|changed|changing|switch|switched) /,"w:swap","Trocar um pelo outro é ***swap***.",/ swap/],
[/ (?:brother and sister|brothers and sisters|brothers|brother|sisters) /,"w:sibling","Homens e mulheres juntos são ***siblings***. *Brothers* são só os homens.",/ siblings /],
[/ (?:extrovert|extroverted|extraverted|extrovertid) /,"w:outgoing","Serve, mas aqui treine ***outgoing***.",/ outgoing /],
[/ (?:discussion|fight|misunderstanding|argument) /,"w:disagreement","“Desentendimento” aqui é ***disagreement***.",/ disagreement /],
[/ careful /,"w:cautious","*Careful* também serve. Aqui o curso treina ***cautious***.",/ cautious /],
[/ (?:cautelous|caution) /,"w:cautious","“Cauteloso” aqui é ***cautious***.",/ cautious /],
[/ (?:tie|lace|knot|link|loop) /,"w:bond","*Lace* é cadarço ou renda. Laço entre pessoas é ***bond***.",/ bond /],
[/ (?:trace|traces|line|feature) /,"w:trait","Traço de personalidade é ***trait***. *Trace* é rastro.",/ trait /],
[/ envious /,"w:envy","*Envious* é “invejoso”. “Inveja” é ***envy***.",/ envy /],
[/ (?:jealousy|jealous|invidia) /,"w:envy","*Jealousy* é ciúme. Inveja é ***envy***.",/ envy /],
[/ (?:choice|option) /,"w:alternative","Serve, mas aqui treine ***alternative***.",/ alternative /],
[/ (?:gut|guts) /,"w:instinct","Serve, mas aqui treine ***instinct***.",/ instinct/],
[/^ (?:me|nor me|i) neither /,"neitherdo","Existe na fala, mas aqui o treino é ***Neither do I***.",/^ neither do i /],
[/ (?:equal|equals|the same) /,"w:identical","Serve, mas aqui treine ***identical***.",/ identical /]
],
friend:`latter|later|*Later* é “mais tarde”; o segundo de dois é *latter*.
sibling|brothers|*Brothers* são só os homens; irmãos e irmãs são *siblings*.
trait|trace|*Trace* é rastro; traço de personalidade é *trait*.
envy|jealousy|*Jealousy* é ciúme; inveja é *envy*.
bond|lace|*Lace* é cadarço ou renda; laço entre pessoas é *bond*.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"44",title:"Dizer sem repetir",sub:"so do I, neither did she, if so, the latter",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
