/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 33: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O seu pé não vai sarar, a não ser que você descanse.|a não ser que = unless|Your foot will not {heal|get better} {unless you rest|if you do not rest}.
A|A não ser que você tenha alergia, a vacina é segura.|a não ser que = unless|{Unless you have an allergy, the vaccine is safe|The vaccine is safe unless you have an allergy}.
A|Não tome isto a não ser que você tenha uma receita.|a não ser que = unless; receita do médico = prescription|{Do not take {this|it} unless you have a prescription|Unless you have a prescription, do not take {this|it}}.
A|A clínica vai fechar, a não ser que a cidade ajude.|a não ser que = unless|The clinic {will|is going to} close unless the city helps.
A|Eu não vou fazer cirurgia, a não ser que seja necessário.|a não ser que = unless; fazer cirurgia = have surgery; necessário = necessary|I {will not|am not going to} have surgery unless it is necessary.
A|Você pode correr, contanto que a dor não volte.|contanto que = as long as|You can run as long as the pain does not {come back|return}.
A|Contanto que você siga a dieta, vai ficar bem.|contanto que = as long as|{As long as you follow the diet, you will be {fine|okay|ok|all right|alright}|You will be {fine|okay|ok|all right|alright} as long as you follow the diet}.
A|Contanto que a dose esteja certa, não há risco.|contanto que = as long as|{As long as the dose is {right|correct}, there is no risk|There is no risk as long as the dose is {right|correct}}.
A|O vírus não é perigoso, contanto que você tome a vacina.|contanto que = as long as; tomar vacina = get|The virus is not dangerous as long as you {get|take|have} the vaccine.
A|Eu faço terapia, contanto que seja com ela.|contanto que = as long as; fazer terapia = do|I {will do|will go to|will have|do} therapy as long as it is with her.
A|A minha irmã sempre fica gripada, ao passo que eu nunca fico doente.|gripada = have a cold; ao passo que = whereas|My sister always has a cold, {whereas|while} I {never get|am never} sick.
A|Um resfriado dura uma semana, ao passo que uma doença crônica dura anos.|ao passo que = whereas|A cold lasts {a|one} week, {whereas|while} a chronic {disease|illness} lasts {|for }years.
A|Ele come proteína, ao passo que ela só come salada.|ao passo que = whereas|He eats protein, {whereas|while} she {only eats|eats only|just eats} salad.
A|A perna sara rápido, ao passo que a cabeça demora.|demorar = take time; ao passo que = whereas|{The|A} leg heals {fast|quickly}, {whereas|while} {the|a} head takes time.
A|As vitaminas são baratas, ao passo que a terapia é cara.|ao passo que = whereas|{|The }vitamins are cheap, {whereas|while} {|the }therapy is expensive.
A|Apesar da dor, ela foi trabalhar.|apesar de = despite|{{Despite|In spite of} the pain, she went to work|She went to work {despite|in spite of} {the pain|being in pain}|Although she was in pain, she went to work}.
A|Apesar de ter alergia, ele tem três gatos.|apesar de = despite|{{Despite|In spite of} {having {an allergy|allergies}|being allergic}, he has three cats|He has three cats {despite|in spite of} {having {an allergy|allergies}|being allergic}}.
A|Apesar dos sintomas, ele não foi ao médico.|apesar de = despite|{{Despite|In spite of} the symptoms, he did not {go to|see} the doctor|He did not {go to|see} the doctor {despite|in spite of} the symptoms}.
A|Apesar de estar acima do peso, ela corre todo dia.|apesar de = despite; acima do peso = overweight|{{Despite|In spite of} being overweight, she runs {every day|daily}|She runs {every day|daily} {despite|in spite of} being overweight}.
A|Ele dormiu bem, apesar da ansiedade.|apesar de = despite|{He slept well {despite|in spite of} {the|his} anxiety|{Despite|In spite of} {the|his} anxiety, he slept well}.
B|Esta clínica é nova?||Is this {clinic new|a new clinic}?
B|Eu esqueci a minha receita.|a receita do médico = prescription|I {forgot|have forgotten} my prescription.
B|O meu nariz está sangrando.|nariz = nose|{My nose is bleeding|I have a nosebleed}.
B|Quais são os sintomas?||What are {the|your|his|her} symptoms?
B|Esta doença tem cura?|diga existe uma cura para|{Is there a cure for this disease|Does this disease have a cure|Is this disease curable}?
B|Eu tomo vitaminas de manhã.||I take {|my }vitamins in the morning.
B|O bebê precisa de duas vacinas.||The baby needs two {vaccines|shots|vaccinations}.
B|Qual é a dose certa?||What is the {right|correct} dose?
B|Ovos têm muita proteína.||Eggs have {a lot of|lots of} protein.
B|A cirurgia foi um sucesso.|sucesso = success|The surgery was {a success|successful}.
B|Você está de dieta?|de dieta = on a diet|Are you on a diet?
B|Eu consigo ouvir o seu batimento.|batimento do coração = heartbeat|I can hear your {heartbeat|heart beating}.
B|Fumar prejudica os pulmões.|prejudicar, fazer mal = harm|Smoking {harms|damages|is bad for} {the|your} lungs.
B|É um vírus novo.||{It|This} is a new virus.
B|A terapia me ajudou muito.||{Therapy|The therapy} {helped|has helped} me {a lot|very much}.
B|Ele está acima do peso.|uma palavra só = overweight|He is overweight.
B|A minha perna já sarou.||My leg {has already healed|already healed|has healed already}.
B|A saúde mental é importante.||Mental health is important.
B|Eu tenho ansiedade.||I have anxiety.
B|Você tem alguma alergia?||{Do you have {any allergies|any allergy|an allergy}|Are you allergic to anything}?
C|A infecção chegou ao pulmão.|chegar a = reach|The infection {{has |}reached|{has gotten|got} to|{has |}spread to} the {lung|lungs}.
C|Exercício físico ajuda a saúde mental.||Physical exercise {helps|helps with|is good for} mental health.
C|Não existe cura para este vírus.|existe, há = there is|{There is no cure for this virus|This virus has no cure}.
C|A dor crônica é física e mental.||Chronic pain is physical and mental.
C|Uma dose maior pode te fazer mal.|fazer mal a = harm|A {larger|bigger|higher} dose {can|could|may|might} {harm you|hurt you|be harmful to you}.
C|A clínica não aceitou a minha receita.|a receita do médico = prescription|The clinic did not {accept|take} my prescription.
C|Depois da cirurgia, ele sangrou muito.|sangrar = bleed|{After {the|his} surgery, he bled {a lot|heavily}|He bled {a lot|heavily} after {the|his} surgery}.
C|A médica ouviu o meu pulmão e o meu batimento.|ouvir com atenção = listen to; pulmão, aqui no plural = lungs|The doctor listened to my {lungs|lung} and {|to }my heartbeat.
C|A infecção é um sintoma ou a causa?|causa = cause|Is the infection a symptom or {the|a} cause?
C|A terapia não é uma cura, mas ajuda.||{Therapy|The therapy} is not a cure, but it {helps|does help}.
C|Esta dieta tem proteína demais?||Does this diet {have|contain} too much protein?
C|A ansiedade pode causar sintomas físicos.|causar = cause|Anxiety {can|may} cause physical symptoms.
C|Vitaminas demais podem te fazer mal.|fazer mal a = harm|Too many vitamins {can|may|could} {harm you|be bad for you}.
C|A doença dele é crônica.||{His disease|His illness} is chronic.
C|Por que a minha boca está sangrando?||Why is my mouth bleeding?
C|O seu batimento está rápido demais.||Your heartbeat is {|beating |way }too fast.
C|Estar acima do peso não é uma doença.||Being overweight is not {a disease|an illness}.
C|Quem vai pagar a cirurgia?|pagar algo comprado = pay for|Who {is going to|will} pay for the surgery?
C|A infecção não está sarando.||The infection is not {healing|getting better|clearing up}.
C|Eu não preciso de dieta, eu preciso de sono.||I do not need a diet, I need {|some |to }sleep.
D|Se eu tivesse tomado a vacina, não teria ficado doente.|tomar vacina = get|If I had {gotten|taken|had} the vaccine, I would not have {gotten|been} sick.
D|A receita deveria ter sido assinada pela médica.|a receita do médico = prescription|The prescription should have been signed by the doctor.
D|Embora a cirurgia fosse longa, correu tudo bem.|correr tudo bem = everything goes well|{Although|Even though|Though} the surgery was long, everything went {well|fine}.
D|A mulher cujos sintomas desapareceram foi para casa.|desaparecer = disappear|The woman whose symptoms {disappeared|had disappeared|went away} went home.
D|Ele negou ter parado com a dieta.||He denied {stopping|quitting|having stopped|having quit|giving up} {the|his} diet.
D|Eu não aguento mais esta alergia.|aguentar = put up with|I can not {put up with|stand} this allergy {anymore|any longer}.
D|O vírus ainda está sendo estudado.||The virus is still being studied.
D|Ele parou de fumar porque os pulmões estavam fracos.|fraco = weak|He {quit|stopped|gave up} smoking because his lungs were weak.
D|Eu queria não ter ansiedade.|queria, aqui = I wish|I wish {|that }I {did not have|had no} anxiety.
D|O que me ajudou foi a terapia.||What helped me was {|the }therapy.
D|A clínica onde eu nasci não existe mais.||The clinic where I was born {does not exist anymore|no longer exists|does not exist any longer|is gone}.
D|Até o fim do ano, eles vão ter encontrado uma cura para esta doença.||{By the end of the year, they will have found a cure for this disease|They will have found a cure for this disease by the end of the year}.
D|Você deveria ter me falado da infecção.||You should have told me about {the|your|this} infection.
D|O meu dedo não para de sangrar.|não para de = will not stop|My finger {will|does} not stop bleeding.
D|Ela perguntou se a dose estava certa.||She asked {if|whether} the dose was {right|correct}.
D|Ele não está tão acima do peso como antes.||He is not as overweight as {|he was }before.
D|Viver com dor crônica não é fácil.||{{Living with chronic pain is not easy|It is not easy {living|to live} with chronic pain}|It is not easy {living|to live} with chronic pain}.
D|Eu estou acostumado a comer muita proteína.||I am used to eating {a lot of|lots of} protein.
D|Um trabalho desses pode fazer mal à sua saúde.|um trabalho desses = a job like that; fazer mal a = harm|A job like that {can|could|may} {harm|be bad for} your health.
D|Nós ouvimos o batimento do bebê pela primeira vez.||{We heard the baby’s heartbeat for the first time|For the first time, we heard the baby’s heartbeat}.
E|Cuide da sua saúde mental.||{Take care of|Look after} your mental health.
E|O tempo cura tudo.|curar, sarar = heal|Time heals {everything|all wounds}.
E|O trabalho dela é muito físico.||Her {job|work} is {very|really} physical.
E|O que houve?||What {happened|has happened|is wrong|is the matter|is going on}?
E|Melhoras!|melhoras = get well soon|{Get well soon|Feel better|Get better soon|Feel better soon}!
E|Está doendo?||{Does|Is} it {hurt|hurting}?
E|Onde dói?||Where {{does|is} it {hurt|hurting}|is the pain}?
E|Hoje eu não estou me sentindo muito bem.|sentir-se bem = feel well|{I {am not feeling|do not feel} very {well|good} today|Today I am not feeling very {well|good}}.
E|Desde quando você está assim?|diga há quanto tempo|How long have you been {like this|feeling like this|feeling this way|this way}?
E|Respire fundo.|respirar fundo = take a deep breath|{Take a deep breath|Breathe deeply|Breathe deep}.
E|Eu preciso marcar uma consulta.|marcar uma consulta = make an appointment|I need to {make|schedule|book} an appointment.
E|Beba um copo de água.||{Drink|Have} a glass of water.
E|Chame uma ambulância!||Call {an|for an} ambulance!
E|Não é nada sério.||It is {nothing|not anything} serious.
E|Quantas vitaminas você toma por dia?||How many vitamins do you take {a|per|each|every} day?
E|Eu tomo antes ou depois do almoço?|tomar um remédio = take|{Do|Should} I take it before or after lunch?
E|Você está com febre?|estar com febre = have a fever|Do you have a fever?
E|Eu já me sinto melhor.||{I already feel better|I feel better already|I am already feeling better}.
E|Volte se a dor piorar.|piorar = get worse|{Come back|Return} if the pain gets worse.
E|Obrigado por cuidar de mim.||{Thank you|Thanks} for {taking care of|looking after} me.
`;

/* ---------- palavras ---------- */
const W=[
["disease","doença","a rare disease",/\bdiseases?\b/,"Soa “dizíz”."],
["virus","vírus","catch a virus",/\bvirus(es)?\b/,"Soa “váirəs”."],
["vaccine","vacina","get a vaccine",/\bvaccines?\b/],
["surgery","cirurgia","have surgery",/\bsurger(y|ies)\b/,"Sem *a*: *have surgery*.","operação".split("|")],
["symptom","sintoma","a common symptom",/\bsymptoms?\b/],
["infection","infecção","a lung infection",/\binfections?\b/],
["allergy","alergia","a milk allergy",/\ballerg(y|ies)\b/],
["diet","dieta","on a diet",/\bdiets?\b/,"De dieta é *on a diet*."],
["vitamin","vitamina","take vitamins",/\bvitamins?\b/],
["protein","proteína","eat more protein",/\bproteins?\b/,"Soa “prôutin”, duas sílabas."],
["therapy","terapia","go to therapy",/\btherap(y|ies)\b/],
["anxiety","ansiedade","feel anxiety",/\banxiet(y|ies)\b/,"Soa “engzáiəti”."],
["clinic","clínica, posto de saúde","a small clinic",/\bclinics?\b/,"","posto|consultório".split("|")],
["heal","sarar, curar","heal fast",/\bheal(s|ed|ing)?\b/,"*Heal* é o corpo sarar. Curar uma doença é *cure*.","cicatrizar".split("|")],
["prescription","receita do médico","write a prescription",/\bprescriptions?\b/,"A receita de bolo é *recipe*."],
["dose","dose","one dose a day",/\bdos(e|es)\b/],
["harm","prejudicar, fazer mal a","harm your health",/\bharm(s|ed|ing|ful)?\b/,"","mal|dano".split("|")],
["mental","mental","mental health",/\bmental\b/],
["physical","físico","physical pain",/\bphysical\b/],
["bleed","sangrar","bleed a little",/\b(bleed(s|ing)?|bled)\b/,"No passado é *bled*."],
["lung","pulmão","strong lungs",/\blungs?\b/],
["heartbeat","batimento do coração","a fast heartbeat",/\bheartbeats?\b/],
["chronic","crônico","chronic pain",/\bchronic\b/],
["overweight","acima do peso","be overweight",/\boverweight\b/],
["cure","cura, curar","find a cure",/\bcur(e|es|ed|ing)\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","*I will go unless it rains.* E se chover?",["A pessoa vai.","A pessoa não vai."],1,"*Unless* é “a não ser que”. Errar neste passo não conta."]}],
[{t:"Quatro jeitos de dizer “depende” e “mesmo assim”:"},{r:[["condição","*You can go **as long as** you rest.*"],["exceção","*Do not go **unless** you feel well.*"],["contraste","*I am sick, **whereas** she is fine.*"],["mesmo assim","***Despite** the pain, he went.*"]]},
 {q:["d1","*You can stay as long as you are quiet.* O que a pessoa pede?",["Silêncio","Pressa"],0,"*As long as* é “contanto que”: pode ficar, contanto que faça silêncio."]}],
[{h:"Frase inteira depois"},{r:[["contanto que","***as long as** you rest*"],["a não ser que","***unless** you rest*"],["ao passo que","***whereas** she rests*"]]},
 {h:"Nome ou *-ing* depois"},{r:[["apesar da dor","***despite** the pain*"],["apesar de estar doente","***despite being** sick*"]]},
 {t:"*In spite of* é igual a *despite*. Só ele leva *of*."}],
[{r:[["*Unless you **rest**, it will not heal.*","Não *Unless you do not rest*.","*Unless* já traz o “não” dentro."],["*As long as you **rest**, it will heal.*","Não *As long as you will rest*.","Fala do futuro, mas com o verbo no presente."],["***Despite the** pain, he went.*","Não *Despite of the pain*.","*Despite* anda sozinho. Quem leva *of* é *in spite of*."],["***Although he was** sick, he went.*","Não *Despite he was sick*.","Com frase inteira, use *although*."]]}],
[],
[{r:[["a não ser que","*unless you rest*"],["contanto que","*as long as you rest*"],["ao passo que","*whereas she rests*"],["apesar de","*despite the pain, despite being sick*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"unlessif",q:"“Eu não vou, a não ser que você vá.” Complete:",f:"I will not go ___ you go.",o:["unless","despite","as long"],a:0,why:"“A não ser que” é *unless*."},
{p:"unlessif",q:"“A não ser que chova, nós vamos.” Complete:",f:"Unless it ___, we will go.",o:["does not rain","will rain","rains"],a:2,why:"*Unless* já tem o “não” e pede o presente: *unless it rains*."},
{p:"aslongas",q:"“Pode ficar, contanto que ajude.” Complete:",f:"You can stay ___ you help.",o:["as long that","as long as","so long"],a:1,why:"São três palavras: *as long **as***."},
{p:"whereas",q:"“Eu gosto de chá, ao passo que ele gosta de café.” Complete:",f:"I like tea, ___ he likes coffee.",o:["whereas","despite","unless"],a:0,why:"*Whereas* põe as duas coisas lado a lado."},
{p:"despiting",q:"“Apesar do frio, ela nadou.” Complete:",f:"___ the cold, she swam.",o:["Despite of","Although","Despite"],a:2,why:"Antes de um nome, *despite*, sem *of*."},
{p:"despiting",q:"“Apesar de estar cansado, ele correu.” Complete:",f:"Despite ___ tired, he ran.",o:["he was","being","to be"],a:1,why:"Depois de *despite*, o verbo leva *-ing*: *being*."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
unlessif|Eu não vou assinar, a não ser que você me explique.|a não ser que = unless|I will not sign {|it }unless you explain it{| to me}.
unlessif|A não ser que chova, nós vamos a pé.|a não ser que = unless|{Unless it rains, we {will|are going to} walk|We {will|are going to} walk unless it rains}.
unlessif|Ele nunca liga, a não ser que precise de dinheiro.|a não ser que = unless|He never calls unless he needs money.
unlessif|Nós vamos perder o ônibus, a não ser que a gente corra.|a não ser que = unless|We {will|are going to} miss the bus unless we run.
aslongas|Você pode usar o meu carro, contanto que não fume nele.|contanto que = as long as|You can {use|drive|take} my car as long as you do not smoke in it.
aslongas|Contanto que você esteja feliz, eu estou feliz.|contanto que = as long as|{As long as you are happy, I am happy|I am happy as long as you are happy}.
aslongas|O cachorro pode ficar, contanto que não suba no sofá.|subir em = get on; contanto que = as long as|The dog can stay as long as {it|he|she} does not {get|climb|jump} on the {couch|sofa}.
aslongas|Eu vou à festa, contanto que você dirija.|contanto que = as long as|I will go to the party as long as you drive.
whereas|Eu gosto de silêncio, ao passo que ele adora barulho.|ao passo que = whereas|I like silence, {whereas|while} he loves noise.
whereas|O meu irmão é alto, ao passo que eu sou baixo.|ao passo que = whereas|My brother is tall, {whereas|while} I am short.
whereas|O norte é frio, ao passo que o sul é quente.|ao passo que = whereas|The north is cold, {whereas|while} the south is {hot|warm}.
whereas|Ela poupa dinheiro, ao passo que ele gasta tudo.|ao passo que = whereas|She saves money, {whereas|while} he spends {everything|it all|all of it}.
despiting|Apesar do trânsito, nós chegamos na hora.|apesar de = despite|{{Despite|In spite of} the traffic, we {arrived|got there|got here} on time|We {arrived|got there|got here} on time {despite|in spite of} the traffic}.
despiting|Apesar de ser rico, ele anda de ônibus.|apesar de = despite; andar de = take|{{Despite|In spite of} being rich, he {takes|rides} the bus|He {takes|rides} the bus {despite|in spite of} being rich}.
despiting|Ela sorriu, apesar das más notícias.|apesar de = despite|{She smiled {despite|in spite of} the bad news|{Despite|In spite of} the bad news, she smiled}.
despiting|Apesar de morar perto, eu sempre chego atrasado.|apesar de = despite|{{Despite|In spite of} living {nearby|close|close by|near}, I {am always late|always arrive late|always get there late}|I {am always late|always arrive late} {despite|in spite of} living {nearby|close|close by}}.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|unlessif|A não ser que ele ligue.|Unless he calls.|And if he calls.|Until he calls.|*Unless* tem a força no fim: “ânLÉS”. *Until* termina em *l*: “ântíl”.
L|Você vai ficar bem, contanto que descanse.|contanto que = as long as|You will be {fine|okay|ok} as long as you rest.#*As long as* se junta: “əzlónguəz”.
T|aslongas|A senhora pode voltar ao trabalho na segunda, contanto que não levante nada pesado. Nada de caixas, nada de sacolas, nada de netos. Se a dor voltar, ligue para mim. E, por favor, não procure os seus sintomas na internet. Na semana passada, a senhora achou que tinha uma doença que só peixe tem.|You can go back to work on Monday as long as you do not lift anything heavy. No boxes, no bags, no grandchildren. If the pain comes back, call me. And please do not look for your symptoms on the internet. Last week, you thought that you had a disease that only fish get.|When can she go back to work?|On Monday, if she does not lift heavy things.|When the pain goes away.|After a new surgery.|*As long as* põe a condição: pode voltar na segunda, contanto que não levante peso.
L|Apesar de tudo, ela sorriu.||Despite everything, she smiled.#*Despite* tem a força no fim: “dispáit”.
T|whereas|Os meus dois avós moram na mesma rua. Um come salada, caminha todo dia e nunca bebeu. O outro come carne no café da manhã e dança até meia-noite. O primeiro tem setenta anos e está sempre doente, ao passo que o segundo tem noventa. Eu não sei bem o que aprender com isso.|My two grandfathers live on the same street. One eats salad, walks every day and has never drunk. The other eats meat for breakfast and dances until midnight. The first is seventy and always sick, whereas the second is ninety. I am not sure what to learn from this.|What is surprising?|The one with bad habits is older and healthier.|The two men do not know each other.|The one who dances is always sick.|*Whereas* mostra o contraste: quem se cuida vive doente, e quem abusa tem noventa anos.
H|despiting|Apesar da chuva.|Despite the rain.|Beside the train.|Because of the rain.|*Despite* soa “dispáit”: ouça o *t* no fim.
T|unlessif|Atenção, passageiros. Devido a uma tempestade, o último trem vai sair às oito, e não às dez. A não ser que vocês morem perto daqui, saiam do trabalho mais cedo hoje. O trem das oito vai estar cheio. Quem tiver uma bicicleta vai precisar deixá-la na estação.|Attention, passengers. Because of a storm, the last train will leave at eight, not at ten. Unless you live near here, leave work early today. The eight o’clock train will be full. If you have a bike, you will need to leave it at the station.|Who does not need to leave work early?|People who live near the station.|People who have a bike.|People who take the ten o’clock train.|*Unless you live near here*: quem mora perto não precisa se preocupar.
L|Não ligue, a não ser que seja urgente.|a não ser que = unless|Do not call unless it is urgent.#*Unless it is* se junta: “ânlésitiz”.
T|despiting|Eu parei de fumar há dois anos, apesar dos meus amigos, do meu trabalho e da loja embaixo do meu apartamento. O primeiro mês foi terrível. Eu comi tanto que nenhuma calça servia. Mas ontem eu subi seis andares sem parar. O meu pulmão não disse nada. Eu acho que ele estava surpreso.|I quit smoking two years ago, despite my friends, my job and the store under my apartment. The first month was terrible. I ate so much that none of my pants fit. But yesterday I walked up six floors without stopping. My lungs did not say anything. I think they were surprised.|What happened yesterday?|The speaker climbed six floors without a problem.|The speaker bought new pants.|The speaker smoked again.|Subiu seis andares sem parar, e o pulmão nem reclamou.
L|Um é rico, ao passo que o outro é feliz.|ao passo que = whereas|One is rich, {whereas|while} the other {|one }is happy.#*Whereas* soa “uérAZ”, com a força no fim.
`;

/* ---------- ler ---------- */
const STORY={title:"Nine Votes",art:"s33",news:[["pajamas","pijama"],["council","conselho da cidade, os vereadores"],["rows","fileiras"],["judge","juiz"],["shoulder","ombro"],["raised","levantou"]],
G:`despite=apesar de|whereas=ao passo que|unless=a não ser que|explain=explicar|vote=votar|tess=nome da sobrinha|walter=nome do tio|walter's=de Walter|marco=nome do irmão de Tess|helen=nome da engenheira|mrs=senhora|okafor=sobrenome da vizinha|dale=sobrenome do homem da prefeitura|cole=sobrenome do prefeito|hill=morro (aqui, nome da rua)|city=cidade|hall=sede|city hall=prefeitura|seven=sete|morning=manhã|whole=inteiro|street=rua|refused=refuse:recusar-se|breathe=respirar|mayor=prefeito|eight=oito|expected=expect:esperar|nine=nove|empty=vazio|ninety=noventa|meeting=reunião|open=aberto|public=público|lawyer=advogada|paid=pay:pagar|message=mensagem|sheet=folha|six=seis|minutes=minute:minuto|drawing=desenho|river=rio|tunnel=túnel|longer=long:mais comprido|against=contra|wet=molhado|line=linha|laughed=laugh:rir|engineer=engenheiro|drew=draw:desenhar|hand=mão|land=terra, terreno|belongs=belong:pertencer|brother=irmão|room=sala|quiet=quieto|votes=vote:voto|four=quatro|last=último|spoken=speak:falar|thirty=trinta|years=year:ano|ago=atrás|fixed=fix:consertar|watch=relógio de pulso|accept=aceitar|remember=lembrar|shouted=shout:gritar|cried=cry:chorar|noise=barulho|window=janela|alone=sozinha|forty=quarenta|underground=embaixo da terra|stop=parar|pencil=lápis|under=embaixo de|below=abaixo|word=palavra|friend=amigo|plan=plano|front=frente|stay=ficar|leg=perna|smiling=smile:sorrir|answer=responder|side=lado|voted=vote:votar|quietly=baixinho|wrote=write:escrever`,
text:[
[["By seven in the morning, the whole street was standing in front of the city hall. Some people were still in pajamas.","Às sete da manhã, a rua inteira estava em frente à prefeitura. Algumas pessoas ainda estavam de pijama."],["Walter had refused to stay at home.","Walter tinha se recusado a ficar em casa."],["“As long as I can breathe, I am going,” he had said, despite his leg and despite three doctors.","“Contanto que eu consiga respirar, eu vou”, ele tinha dito, apesar da perna e apesar de três médicos."]],
[["Mayor Cole walked in at eight and stopped smiling.","O prefeito Cole entrou às oito e parou de sorrir."],["He had expected nine empty rows, whereas now there were ninety people looking at him.","Ele esperava nove fileiras vazias, ao passo que agora havia noventa pessoas olhando para ele."],["“This meeting is not open to the public,” said Mr. Dale.","“Esta reunião não é aberta ao público”, disse o senhor Dale."],["“It is,” said the lawyer, who had come without being paid. “Unless you want to explain this message to a judge.”","“É, sim”, disse a advogada, que tinha vindo sem receber nada. “A não ser que o senhor queira explicar esta mensagem a um juiz.”"],["She put a sheet of paper on the table, and he sat down.","Ela pôs uma folha de papel na mesa, e ele se sentou."]],
[["Helen spoke for six minutes.","Helen falou por seis minutos."],["“Despite what you have heard, I am not against the tunnel,” she said.","“Apesar do que vocês ouviram, eu não sou contra o túnel”, ela disse."],["“But there is a river under Hill Street, and it will not leave because we vote.","“Mas existe um rio embaixo da Hill Street, e ele não vai embora porque nós votamos."],["The new line is longer, whereas the old one is wet.”","A linha nova é mais comprida, ao passo que a antiga é molhada.”"],["Even the council laughed.","Até os vereadores riram."]],
[["“Who drew the new plan?” asked a woman from the council. “I did,” said Marco. “Are you an engineer?”","“Quem desenhou o plano novo?”, perguntou uma mulher do conselho. “Fui eu”, disse Marco. “O senhor é engenheiro?”"],["“No,” he said. Helen put her hand on his shoulder. “Not yet,” she said.","“Não”, ele disse. Helen pôs a mão no ombro dele. “Ainda não”, ela disse."],["“And who does this empty land belong to?”","“E de quem é este terreno vazio?”"],["Marco looked at the mayor and did not answer. The room was very quiet.","Marco olhou para o prefeito e não respondeu. A sala ficou muito quieta."],["“It is my brother’s,” the mayor said at last.","“É do meu irmão”, disse o prefeito, por fim."]],
[["There were nine votes. Four people voted for the old plan, despite everything, and four voted for the new one.","Eram nove votos. Quatro pessoas votaram no plano antigo, apesar de tudo, e quatro votaram no novo."],["The last was an old man who had not spoken all morning. He was looking at Walter.","O último era um velho que não tinha falado a manhã toda. Ele estava olhando para Walter."],["“Thirty years ago, you fixed my father’s watch,” he said. “He was sick, and you did not accept any money.”","“Há trinta anos, você consertou o relógio do meu pai”, ele disse. “Ele estava doente, e você não aceitou dinheiro nenhum.”"],["“I do not remember,” said Walter.","“Eu não lembro”, disse Walter."],["“I do,” said the man, and he raised his hand for the new plan.","“Eu lembro”, disse o homem, e levantou a mão pelo plano novo."]],
[["Nobody shouted at first. Then Mrs. Okafor sat down and cried, and ninety people started talking at the same time.","No começo, ninguém gritou. Depois a senhora Okafor se sentou e chorou, e noventa pessoas começaram a falar ao mesmo tempo."],["Tess looked for Helen. She was alone by the window with the drawing from forty years ago.","Tess procurou Helen. Ela estava sozinha perto da janela, com o desenho de quarenta anos atrás."],["“Underground river. Stop,” it said. Helen took out a pencil, and below that she wrote two words.","“Rio subterrâneo. Parem”, dizia. Helen pegou um lápis e, abaixo daquilo, escreveu duas palavras."],["“They did.”","“Eles pararam.”"]]],
ask:[
{q:"Why did Mr. Dale sit down?",o:["The lawyer had his secret message.","He was tired of standing.","The mayor told him to leave."],p:"unlessif",why:"*Unless you want to explain this message to a judge.*"},
{q:"What does Helen think about the tunnel?",o:["It should follow another line.","It should never be built.","It should go under Hill Street."],p:"whereas",why:"*I am not against the tunnel. The new line is longer, whereas the old one is wet.*"},
{q:"Why did the last man vote for the new plan?",o:["He remembered something kind that Walter did.","He wanted to buy the land.","He was a friend of the mayor."],p:"despiting",why:"*You fixed my father’s watch, and you did not accept any money.*"}],
write:{q:"What did Walter do despite his leg?",start:"Despite his leg, he",pt:"Apesar da perna, ele foi à reunião.",nota:"apesar de = despite",en:"{Despite|In spite of} his {|bad |broken }leg, {he|Walter} {went to the {meeting|city hall|vote|council}|did not stay {at |}home|refused to stay {at |}home|left {home|the house}|was there|came to the {meeting|city hall|vote}}."},
free:{pt:"Um amigo quer correr dez quilômetros amanhã, mas está com dor no pé. Dê conselhos: o que pode, o que não pode e por quê.",min:2,max:4,points:[["uma condição, com *as long as* ou *unless*"," (?:as long as|unless) ","You can go as long as it does not hurt."],["um contraste, com *despite*, *although* ou *whereas*"," (?:despite|in spite of|although|even though|whereas) ","Although you are strong, it is a risk."],["uma palavra da saúde, como *heal* ou *physical*"," (?:heal(?:s|ed|ing)?|harm(?:s|ed|ful)?|physical|clinic|doctor|dose|symptoms?|bleed(?:s|ing)?|pain|surgery|infection|therapy|prescription) ","Your foot needs time to heal."]],model:"Do not run tomorrow unless the pain goes away. You can walk as long as you go slowly. Although you feel strong, your foot needs time to heal."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"heal harm bleed/bled/bled/bleeding cure cause exist",
find:{unlessif:/ unless /,aslongas:/ as long as /,whereas:/ whereas /,despiting:/ (?:despite|in spite of) /},
rules:[
[/ unless (?:that )?(?:\w+ ){1,3}not /,"unlessif","*Unless* já traz o “não” dentro: *unless **you rest***."],
[/ unless that /,"unlessif","*Unless* não leva *that*: *unless **you** rest*."],
[/ unless (?:\w+ ){1,2}(?:will|would|is going|are going|am going) /,"unlessif","Fala do futuro, mas depois de *unless* o verbo fica no presente."],
[/ unless (?:of|to|if|be) /,"unlessif","Depois de *unless* vem a frase inteira, com quem: *unless **you rest***."],
[/ (?:a |at |to )?(?:not|no|do not) (?:be|being|is) that | (?:except|besides|only) (?:that|if) | (?:at least|less) (?:that|you|it|the|he|we) /,"unlessif","“A não ser que” é uma palavra só: *unless*.",/ unless /],
[/ as long as (?:that )?(?:\w+ ){1,2}(?:will|would|is going|are going) /,"aslongas","Fala do futuro, mas depois de *as long as* o verbo fica no presente."],
[/ as long as that you /,"aslongas","*As long as* não leva *that*."],
[/ (?:as|so) long (?:that|if|how|like|than) | as long (?!as |that |if |how |like |than )(?=\w)| (?:so|too) much (?:as|that) | (?:since|as soon as|with the condition|on condition|counting|enough|with) (?:that|as) /,"aslongas","“Contanto que” são três palavras: ***as long as***.",/ as long as /],
[/ (?!as )\w+ long as /,"aslongas","Faltou o primeiro *as*: ***as** long as*.",/ as long as /],
[/ as long as (?:not|be|of|to|follow|rest|take|do) /,"aslongas","Depois de *as long as* vem a frase inteira, com quem: *as long as **you** rest*."],
[/ (?:to|at|in) (?:the )?(?:step|pass|pace) (?:that|as|than|of) | (?:whereas|while|where as|meanwhile) that | where as | as (?:the )?(?:step|pass) /,"whereas","“Ao passo que” é uma palavra só: *whereas*.",/ whereas /],
[/ (?:despite|unless|although|as long as|meanwhile) (?:i|the other|he|she|a|the|that|therapy|the therapy) /,"whereas","Para pôr duas coisas lado a lado, use *whereas*.",/ whereas /],
[/ whereas (?:of|to) /,"whereas","Depois de *whereas* vem a frase inteira: *whereas **she** is fine*."],
[/ despite of /,"despiting","*Despite* anda sozinho. Quem leva *of* é *in spite of*."],
[/ (?:in spite|inspite)(?! of) /,"despiting","Com *in spite*, falta o *of*: *in spite **of***."],
[/ (?:inspite of|in despite|in despite of|with despite|besides|beside|apart|even|even with|although|though|even though|however) (?:of )?(?:the|his|her|my|being|having|living|everything|all|bad)(?= |$)/,"despiting","Antes de um nome ou de *-ing*, use *despite*. *Although* pede a frase inteira.",/ (?:despite|in spite of) /],
[/ (?:despite|in spite of) (?:that )?(?:i|he|she|we|they|it|you) (?:is|was|are|were|am|has|had|have|lives|live) /,"despiting","Depois de *despite*, nome ou *-ing*: *despite **being** sick*. Com frase inteira, *although*."],
[/ (?:despite|in spite of) (?:to )?(?:be|is|was|have|has|had|live|lives|to) /,"despiting","Depois de *despite*, o verbo leva *-ing*: *despite **having***."],
[/ (?:make|makes|made|making|do|does|did|doing) (?:a |the )?surgery /,"w:surgery","Fazer cirurgia, como paciente, é ***have** surgery*."],
[/ (?:make|making|makes) therapy /,"w:therapy","Fazer terapia é ***do** therapy* ou *go to therapy*."],
[/ (?:in|of|with|doing|making) (?:a )?diet /,"w:diet","Estar de dieta é *be **on a** diet*."],
[/ recipes? /,"w:prescription","*Recipe* é a receita de cozinha. A do médico é *prescription*.",/ prescription /],
[/ (?:make|makes|do|does) (?:bad|badly|evil|harm|damage) /,"w:harm","Fazer mal a alguém é um verbo só: *harm **you***.",/ harms? /],
[/ harms? (?:to|for) /,"w:harm","*Harm* vai direto, sem *to*: *harm **you***."],
[/ (?:above|over|up) (?:of )?(?:the )?weight | overweighted | over weighted /,"w:overweight","“Acima do peso” é uma palavra só: *overweight*."],
[/ (?:bleeded|bleded) | bloo?d(?:ing|ed)? (?=a lot)/,"w:bleed","No passado, *bleed* vira *bled*."],
[/ (?:am|are|is) with (?:an? )?(?:anxiety|infection|allergy) /,"ache","“Estar com” uma doença ou um sintoma é *have*: ***have** anxiety*."],
[/ mark an? /,"w:appointment","Marcar uma consulta é ***make** an appointment*."],
[/ still been /,"beingdone","“Está sendo” é *is **being***, e não *been*."]
],
friend:`prescription|receipt|*Receipt* é o recibo da compra. A receita do médico é *prescription*.
prescription|revenue|A receita do médico é *prescription*.
heal|cure|*Cure* é acabar com a doença. O corpo ou o corte sara sozinho: *heal*.
heal|health|*Health* é a saúde. O verbo é *heal*.
cure|heal|*Heal* é o corpo sarar. Aqui se fala da cura de uma doença: *cure*.
cure|healing|A cura de uma doença é *cure*.
anxiety|anxious|*Anxious* é ansioso. A ansiedade é *anxiety*.
allergy|allergic|*Allergic* é alérgico. A alergia é *allergy*.
physical|physic|“Físico” é *physical*.
physical|physics|*Physics* é a matéria da escola. “Físico” é *physical*.
physical|physicist|*Physicist* é quem estuda física. “Físico” é *physical*.
lung|long|*Long* é comprido. O pulmão é *lung*, com *u*.
disease|illness|*Illness* também é doença. A palavra desta unidade é *disease*.
disease|sickness|*Sickness* é o mal-estar. A doença é *disease*.
surgery|operation|*Operation* também serve. A palavra desta unidade é *surgery*.
harm|hurt|*Hurt* é machucar, doer. Fazer mal à saúde é *harm*.
harm|prejudice|*Prejudice* é preconceito. Prejudicar é *harm*.
heartbeat|heartbreak|*Heartbreak* é o coração partido. O batimento é *heartbeat*.
vaccine|vaccination|*Vaccination* é o ato de vacinar. A vacina é *vaccine*.
infection|inflammation|*Inflammation* é inflamação. Infecção é *infection*.
overweight|fat|*Fat* pode ofender. “Acima do peso” é *overweight*.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"33",title:"A não ser que, contanto que, apesar de",sub:"unless, as long as, despite",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
