/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 4: 25 palavras, teoria e 100 frases. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Você deveria descansar um pouco.|conselho|You should {rest {a little|a bit|a little bit|for a while|}|{get|have|take} {some|a little|a} rest}.
A|Eu estou cansado. Eu deveria ter dormido mais cedo.|arrependimento; dormir mais cedo = go to bed earlier|I am tired. I should have {gone to {bed|sleep}|slept} {earlier|sooner}.
A|Ela está com dor de cabeça e deveria descansar.||She has {|got} a headache and {|she} should {rest|{get|have|take} {some|a} rest}.
A|Vocês não deveriam pular a aula de hoje.|conselho; pular = skip|You should not {skip|miss} {today's {class|lesson}|{the|} class today}.
A|Eu deveria ter marcado uma consulta.|arrependimento; marcar = make|I should have {made|booked|scheduled|set up} an appointment.
A|Nós deveríamos alongar antes de correr.|correr = run|We should stretch before {running|we run|a run|we go running|going running|going for a run}.
A|Ele deveria ter ido à farmácia ontem.||He should have {gone|been} to the {pharmacy|drugstore|chemist|chemist's} yesterday.
A|Você não deveria se preocupar tanto.|tanto = so much|You should not worry {so much|that much|too much}.
A|Eu machuquei as costas. Não deveria ter levantado aquela caixa.|costas = back; levantar = lift|I {hurt|have hurt|injured} my back. I should not have {lifted|picked up} that box.
A|Você deveria respirar devagar e alongar o pescoço.|devagar = slowly; pescoço = neck|You should breathe slowly and stretch your neck.
A|Ela não deveria ter ignorado a dor.|ignorar = ignore|She should not have ignored the pain.
A|Eles deveriam evitar o trânsito.||They should avoid {|the} traffic.
A|Nós deveríamos ter levado curativos na viagem.|levar = bring, take|We should have {brought|taken|packed} {some|} {bandages|band-aids} {on|for} {the|our} trip.
A|O paciente deveria esperar aqui?||Should the patient wait here?
A|Você acha que eu deveria fazer um check-up?|fazer check-up = get|Do you think {that|} I should {get|have|go for|go in for} a checkup?
A|Eu deveria ter largado esse hábito antes.|arrependimento; largar = quit|I should have {quit|broken|stopped|given up|dropped|kicked} {that|this} habit {earlier|sooner|before}.
A|Ele estava com febre e tosse. Deveria ter ficado em casa.|ficar em casa = stay home|He had {a fever and {a|} cough|a cough and {a|} fever}. He should have stayed {|at} home.
A|Nós não deveríamos levar o estresse para casa.|levar = bring|We should not {bring|take|carry} {|the|our} stress home {|with us}.
A|Você não deveria ter jogado fora as verduras.|jogar fora = throw away|You should not have {thrown {away|out} the vegetables|thrown the vegetables {away|out}}.
A|Quem deveria ter comprado os comprimidos na farmácia?||Who {should have bought|was supposed to buy} the pills {at|from} the {pharmacy|drugstore|chemist's}?
B|Há quanto tempo você está com essa tosse?||How long have you had {this|that} cough?
B|Minha avó esqueceu de tomar o comprimido.|esquecer = forget; tomar remédio = take|My {grandmother|grandma} forgot to take {her|the} pill.
B|O jogador se recuperou da lesão?|jogador = player|{Did the player recover|Has the player recovered} from {the|his|her|their} injury?
B|O peso da mochila está machucando os meus ombros.|ombro = shoulder|{The weight of {the|my} backpack|The backpack's weight} is hurting my shoulders.
B|Eu me sinto mais saudável quando durmo bem.|sentir-se = feel; mais saudável = healthier|I feel {healthier|more healthy} when I sleep well.
B|Você está com dor de cabeça?||{Do you have|Have you got} a headache?
B|Eu pulei a página errada.|página = page|I skipped the wrong page.
B|A farmácia fica aberta à noite?||{Is the {pharmacy|drugstore} open|Does the {pharmacy|drugstore} {stay open|open}} at night?
B|Não se preocupe, a dor já passou.|passar (dor) = go away|Do not worry, the pain {has gone away|is gone|is already gone|is gone now|is gone already|has {already|} {gone away|gone|passed|stopped}|{already|} went away|went away already|{already|} stopped}.
B|Meu pai se recuperou da febre em dois dias.||My {father|dad} {{recovered|has recovered} from|got over} {the|his} fever in two days.
B|Por que você cancelou a consulta?|cancelar = cancel|Why did you cancel {the|your} appointment?
B|A enfermeira trocou o curativo do paciente.||The nurse changed {the patient's {bandage|dressing}|the {bandage|dressing} {of|on} the patient}.
B|O motorista evitou um acidente.|motorista = driver|The driver avoided an accident.
B|Eu não consigo respirar com esta máscara.|máscara = mask; com a máscara no rosto = with this mask on|I {can not|am not able to} breathe {with this mask {on|}|in this mask|wearing this mask|through this mask}.
B|Quais legumes vocês compraram?||{What|Which} vegetables did you buy?
B|Ninguém se machucou no acidente.||{Nobody|No one} {{was|got} {hurt|injured}|was harmed} in the accident.
B|Ler antes de dormir é um hábito saudável.|ler = reading; antes de dormir = before bed|{Reading|To read} before {bed|bedtime|going to bed|sleeping|going to sleep|you sleep|you go to bed} is a healthy habit.
B|O trabalho novo tem menos estresse.|menos = less|The new job {{has|involves} less stress|is less stressful}.
B|Os atletas alongaram as pernas e descansaram.|atleta = athlete; perna = leg|The athletes stretched their legs and {|they} {rested|took a rest|got some rest}.
B|Você não está cansado de esperar?||{Are you not|Are not you} tired of waiting?
C|A dor de cabeça passou, mas a febre voltou.|passar = go away; voltar = come back|{The|My} headache {went away|has gone away|is gone|stopped|has gone}, but {the|my} fever {came back|has come back|is back|returned|has returned}.
C|A tosse do bebê acordou todo mundo.|bebê = baby; acordar = wake up|The baby's {cough|coughing} woke {{everyone|everybody} up|up {everyone|everybody}|{everyone|everybody}}.
C|Onde você colocou os comprimidos?||Where {did you put|have you put} {the|your} pills?
C|Ele jogou com uma lesão no joelho.|joelho = knee|He played with {a knee injury|an injured knee|an injury {to|in|on} his knee}.
C|Eu deveria ter colocado um curativo no dedo.|dedo = finger|I should have put a bandage on {my|the} finger.
C|A minha consulta é às dez da manhã.||My appointment is at ten {{|o'clock} in the morning|a.m|am}.
C|Faz anos que meu tio não faz um check-up.|faz anos = in years|My uncle {has not {had|gotten|got|gone for|been for}} a checkup {in|for} years.
C|Os pacientes estão reclamando da demora.|demora = wait|The patients are complaining {about|of} the {wait|long wait|delay}.
C|No check-up, a médica anotou o meu peso.|médica = doctor; anotar = write down|{At {the|my} checkup{,|} the doctor {wrote down my weight|wrote my weight down|noted {down|} my weight}|{During|In} the checkup{,|} the doctor {wrote down my weight|wrote my weight down|noted {down|} my weight}|The doctor {wrote down my weight|wrote my weight down|noted {down|} my weight} {at|during} {the|my} checkup}.
C|Os peixes respiram debaixo da água.|peixe = fish; debaixo da água = underwater|{Fish|The fish} {|can} breathe {underwater|under water|under the water|in {the|} water}.
C|Ela se recuperou da lesão e voltou ao trabalho.|voltar = go back|She {recovered|has recovered} from {the|her} injury and {|she} {went back|came back|returned|got back|has gone back|is back} {to|at} work.
C|As crianças parecem saudáveis e felizes.|parecer = look; feliz = happy|{The|} {children|kids} {look|seem} {healthy and happy|happy and healthy}.
C|Eu estava cansado demais para carregar aquele peso.|cansado demais = too tired; carregar = carry|I was too tired to carry that {weight|much weight}.
C|Pare de se preocupar com o que os outros pensam.|os outros = other people|Stop worrying about what {other people|others|the others|people} think.
C|Nós sempre evitamos aquela rua à noite.|costume de hoje|We always avoid that street at night.
C|Ela pulou a primeira pergunta da prova.|primeira = first; prova = test|She skipped the first question {on|of|in} the {test|exam}.
C|Eu ainda sinto dor no joelho quando corro.|joelho = knee; correr = run|{I still {feel|have|get} {pain|a pain|some pain} in my knee|My knee still hurts} when {I run|I am running|running}.
C|Você come verduras todos os dias?||Do you eat {vegetables|your vegetables} every day?
C|Há muito estresse neste escritório.|escritório = office|There is {a lot of|lots of|so much|much|too much} stress in this office.
C|É difícil mudar um hábito antigo.|difícil = hard|{It is {hard|difficult} to {change|break} an old habit|{Changing|Breaking} an old habit is {hard|difficult}|An old habit is {hard|difficult} to {change|break}|Old habits are {hard|difficult} to {change|break}}.
D|Nós deveríamos ter saído antes da tempestade.|sair = leave|We should have {left|gone out|gone} before the storm.
D|Eu deveria ter comprado a passagem mais cedo.||I should have bought {the|my} ticket {earlier|sooner}.
D|Minha mãe trabalhava nesta farmácia.|antes, não mais|My {mother|mom} {used to work|worked} {at|in} this {pharmacy|drugstore}.
D|Eu estava descansando quando a campainha tocou.|campainha = doorbell; tocar = ring|I was {resting|taking a rest} when the {doorbell|bell} rang.
D|Você deveria ter usado o cinto de segurança.|usar no corpo = wear|You should have {worn {your|a|the} seat belt|had {your|a|the} seat belt on}.
D|Eles não deveriam ter assinado o contrato.||They should not have signed the contract.
D|A consulta é mais cara do que eu esperava.|esperar = expect|The appointment {is more expensive|costs more} than I {expected|had expected|was expecting|thought}.
D|O paciente que perdeu o ônibus chegou atrasado.||The patient {who|that} missed the bus {arrived|was|came|got here|got there} late.
D|Se você estiver cansado, nós podemos parar.||If you are tired, we can stop.
D|Eu não gostava de legumes quando era criança.|antes; hoje eu gosto|I {did not {use to|} like|never {liked|used to like}} vegetables {when I was {a child|a kid|little|young}|as a {child|kid}}.
D|Onde eu deveria virar?||Where should I turn?
D|Existe uma farmácia do outro lado da ponte?|lado = side|Is there a {pharmacy|drugstore} {on the other side of|across} the bridge?
D|O barulho me deu dor de cabeça.||The noise {gave me|has given me} a headache.
D|Meu avô subia a montanha sem ficar cansado.|antes; montanha = mountain|My {grandfather|grandpa} {{used to climb|climbed|would climb} {|up}|used to go up|went up|would go up} the mountain without {getting|feeling|being} tired.
D|Nós deveríamos ter pegado outra estrada.||We should have {taken|used|gone on} {another|a different|the other} road.
D|Ela está procurando os curativos e os comprimidos.||She is {looking|searching} for {the bandages and {the|} pills|the pills and {the|} bandages}.
D|O estresse no trânsito é pior às sextas-feiras.||{Traffic stress|{The|} stress in {|the} traffic|The stress of {|the} traffic} is worse on {Fridays|Friday}.
D|Eu perdi o hábito de escrever cartas.|perder o hábito de = get out of the habit of|I {{got|have gotten|have got} out of|{lost|have lost}} the habit of writing letters.
D|O menino escondeu dos pais a lesão.|menino = boy|The boy hid {the|his} injury from {his|the} parents.
D|Não pule a última parte do livro.|última = last|Do not skip the last part of the book.
E|Eu deveria ter estudado mais para a prova.|prova = test|I should have studied {more|harder} for the {test|exam}.
E|O que eu deveria fazer agora?||What should I do now?
E|Você deveria ter me contado a verdade.|contar = tell; verdade = truth|You should have told me the truth.
E|Abra a janela. Eu preciso respirar.||Open the window. I need to breathe.
E|A minha perna doeu a semana toda.|perna = leg; a semana toda = all week|My leg {hurt|has hurt|was hurting|has been hurting} {all week {|long}|the whole week}.
E|Ela não deveria ter se preocupado com isso.||She should not have worried about {that|it|this}.
E|Nós evitamos falar de trabalho no jantar.|costume; jantar = dinner|We avoid {talking|speaking} about work {at|during|over} dinner.
E|Alongar de manhã me ajuda a acordar.|acordar = wake up|Stretching in the morning helps me {|to} wake up.
E|Quanto tempo você levou para se recuperar?|levar tempo = take|How long did {it take you|you take|it take for you} to recover?
E|O meu check-up durou só vinte minutos.|durar = last; só = only|My checkup {{only|just} {lasted|took} twenty minutes|{lasted|took} {only|just} twenty minutes|was only twenty minutes {|long}}.
E|A tosse dela parece pior hoje.|parecer (som) = sound|Her cough {sounds|seems|is|looks} worse today.
E|Você consegue adivinhar o peso desta caixa?|adivinhar = guess|{Can|Could} you guess {the weight of this box|this box's weight|how much this box weighs}?
E|Ninguém deveria trabalhar com febre.||{Nobody|No one} should work with a fever.
E|Meus avós são velhos, mas são muito saudáveis.||My grandparents are old, but {they are|} {very|really} healthy.
E|A dor foi embora depois que eu descansei.|ir embora = go away|The pain {went away|was gone|disappeared|stopped} after {I {rested|had rested|got some rest|took a rest}|resting}.
E|Eu não deveria ter comido tanto bolo.|tanto = so much; bolo = cake|I should not have eaten {so much|that much|all that} cake.
E|Por que você não me ligou? Eu estava preocupada.|preocupada = worried|Why {did you not|did not you} {call|phone} me? I was worried.
E|A motorista estava tão cansada que parou o carro.|motorista = driver|The driver was so tired {that|} {she|he} stopped the car.
E|Você deveria ter visto a cara dele.|cara = face|You should have seen his face.
E|Nós não deveríamos ter vendido aquela casa.||We should not have sold that house.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["headache","dor de cabeça","have a headache",/\bheadaches?\b/,"Em inglês, a gente **tem**: *I have a headache*."],
["fever","febre","have a fever",/\bfevers?\b/,"Diz-se *have a fever*, com *a*."],
["cough","tosse, tossir","a bad cough",/\bcough(s|ed|ing)?\b/,"Soa como “cóf”: o *gh* tem som de *f*."],
["pill","comprimido","take a pill",/\bpills?\b/,"Tomar comprimido é *take*, não *drink*."],
["bandage","curativo, faixa","put on a bandage",/\bbandages?\b/],
["injury","lesão, ferimento","a knee injury",/\binjur(y|ies)\b/,"Ficar machucado é *get hurt* ou *be injured*."],
["appointment","consulta, hora marcada","make an appointment",/\bappointments?\b/,"Marcar é *make an appointment*."],
["pharmacy","farmácia","go to the pharmacy",/\bpharmac(y|ies)\b/,"Na conversa americana, também *drugstore*.",["drugstore"]],
["checkup","check-up, exame de rotina","get a checkup",/\bcheckups?\b/,"",["check-up","check up"]],
["patient","paciente","the next patient",/\bpatients?\b/,"Também quer dizer “paciente” de ter paciência: *be patient*."],
["habit","hábito","a good habit",/\bhabits?\b/],
["stress","estresse","a lot of stress",/\bstress\b/,"Sem *a* e sem plural. Estressado é *stressed*."],
["weight","peso","guess the weight",/\bweight\b/,"Soa como *wait*. O verbo “pesar” é *weigh*."],
["pain","dor","feel pain",/\bpains?\b/,"*Pain* é a dor. *Hurt* é doer: *my leg hurts*."],
["vegetable","legume, verdura","fresh vegetables",/\bvegetables?\b/],
["rest","descansar, descanso","rest for a while",/\brest(s|ed|ing)?\b/],
["hurt","machucar, doer","hurt your back",/\bhurt(s|ing)?\b/,"O passado é igual: *hurt*. *Hurted* não existe."],
["avoid","evitar","avoid the traffic",/\bavoid(s|ed|ing)?\b/,"O verbo seguinte leva *-ing*: *avoid talking*."],
["skip","pular, deixar de fazer","skip a page",/\bskip(s|ped|ping)?\b/,"Pular do chão é *jump*."],
["breathe","respirar","breathe slowly",/\bbreath(e|es|ed|ing)\b/,"*Breathe* é respirar. *Breath*, sem *e*, é a respiração."],
["recover","recuperar-se","recover from an injury",/\brecover(s|ed|ing)?\b/,"O “se” não aparece: *I recovered*. Depois vem *from*."],
["worry","preocupar-se","worry about work",/\bworr(y|ies|ied|ying)\b/,"O “com” é *about*: *worry about it*."],
["stretch","alongar, esticar","stretch your legs",/\bstretch(es|ed|ing)?\b/],
["healthy","saudável","a healthy habit",/\bhealth(y|ier|iest)\b/,"*Health* é a saúde. *Healthy* é saudável."],
["tired","cansado, cansada","feel tired",/\btired\b/,"Cansado de algo é *tired of*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você dormiu tarde e hoje está cansado. O que você diz?",["I should have gone to bed earlier.","I should go to bed earlier yesterday.","I should had went to bed earlier."],0,"Para o que já passou, *should have* + terceira forma: *should have gone*. Errar neste passo não conta."]}],
[{r:[["*You should rest.*","Você deveria descansar. Ainda dá tempo."],["*You should have rested.*","Você deveria ter descansado. Já passou."],["*I should not have eaten so much cake.*","Eu não deveria ter comido tanto bolo."]]},
 {q:["d1","Em qual frase ainda dá tempo de fazer?",["*You should rest.*","*You should have rested.*"],0,"*Should* + verbo é conselho para agora ou para depois."]},
 {q:["d2","O que muda quando já passou?",["O *should* vira *shoulded*","Entra *have* + terceira forma"],1,"*Should* não muda nunca. Quem mostra o passado é *have rested*."]}],
[{t:"*Should* é “deveria”. Não muda com a pessoa e vai direto no verbo, **sem** *to*."},
 {r:[["Conselho: *should* + verbo puro","*You should rest.*"],["Conselho para não fazer","*You shouldn’t worry.*"],["Pedir conselho: *should* vem antes","*Should I call her?*"]]},
 {h:"Já passou"},{r:[["Deveria ter: *should have* + terceira forma","*I should have called.*"],["Não deveria ter","*I shouldn’t have called.*","Na conversa: *should’ve*, *shouldn’t have*."]]},
 {h:"Dor, febre e tosse"},{t:"Em português a gente **está com**. Em inglês, a gente **tem**: *I have a headache*, *she has a fever*."}],
[{r:[["*You should rest*","Não *You should to rest*.","Depois de *should*, nada de *to*."],["*I should have gone*","Não *I should had went*.","Sempre *have*, e depois a terceira forma: *gone, seen, eaten, taken*."],["*I should have called*","Não *I should of called*.","*Should’ve* soa como *should of*, mas *of* não existe aqui."],["*I have a headache*","Não *I am with headache*.","“Estar com” dor, febre ou tosse é *have*, e com *a*."],["*I hurt my back yesterday*","Não *I hurted my back*.","*Hurt* é igual no presente e no passado."]]}],
[],
[{r:[["Conselho","*should* + verbo puro: *You should rest.*"],["Arrependimento","*should have* + terceira forma: *I should have rested.*"],["Estou com…","*I have a headache, a fever, a cough.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"modal",q:"Complete:",f:"You should ___ a day off.",o:["to take","taking","take"],a:2,why:"Depois de *should*, o verbo vai puro, sem *to* e sem *-ing*."},
{p:"shouldhave",q:"Você perdeu o voo ontem. Complete:",f:"I should ___ home earlier.",o:["have left","had left","left"],a:0,why:"Já passou: *should have* + terceira forma. O *have* nunca vira *had*."},
{p:"ache",q:"“Estou com dor de cabeça.” Qual está certa?",f:"",o:["I am with headache.","I have a headache."],a:1,why:"“Estar com” dor é *have*, e a palavra pede *a*."},
{p:"shouldhave",q:"Qual está escrita certo?",f:"",o:["You should have told me.","You should of told me.","You should have tell me."],a:0,why:"*Have* + terceira forma: *told*. *Should of* é só o som de *should’ve*."},
{p:"quest",q:"Como pedir um conselho?",f:"",o:["I should wait here?","Do I should wait here?","Should I wait here?"],a:2,why:"*Should* vem antes de *I* e dispensa *do*."},
{p:"w:hurt",q:"Complete:",f:"She ___ her knee yesterday.",o:["hurted","hurt","hurts"],a:1,why:"*Hurt* não muda no passado."}
];
/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|shouldhave|Você deveria ter descansado.|You should have rested.|You should rest.|You should have tested it.|*Should have* soa como “shudâv”. Se você ouviu o “v”, a frase fala do que já passou.
L|Você não deveria pular o jantar.|conselho; jantar = dinner|You should not skip dinner.#O *l* de *should* não tem som, e o *t* de *shouldn’t* quase some.
L|Eu deveria ter ligado para o médico.|arrependimento|I should have called the doctor.#*Should have called* soa como “shudâv cóld”.
H|ache|Ela está com febre.|She has a fever.|She had a fever.|She has the fever.|*Has* termina em “z”. *Had* termina em “d”.
L|Minhas costas doem quando eu respiro.|costas = back|My back hurts when I breathe.#O fim de *breathe* tem a língua entre os dentes, com som.
L|Quando é a sua próxima consulta?||When is your next appointment?#Em *next appointment*, o *t* gruda no “a” seguinte.
H|w:worry|Não se preocupe com o peso.|Do not worry about the weight.|Do not worry about the way.|Do not hurry with the weight.|*Weight* termina em “t”. *Way*, que é caminho, termina em vogal.
L|Ela se recuperou da lesão.||She {recovered|has recovered} from {the|her} injury.#*Recovered from* sai junto, e o *-ed* é só um “d”.
H|modal|Nós deveríamos evitar esta rua.|We should avoid this street.|We should have a wide street.|We shouldn’t avoid this street.|Em *avoid* se ouve “âvóid”. Sem o “n” de *shouldn’t*, é um conselho a favor.
L|Legumes são saudáveis e baratos.|barato = cheap|Vegetables are healthy and cheap.#*Vegetables* tem só três partes na fala: “védj-tâ-bols”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"What You Should Have Done",art:"hurt",news:[["heavy","pesado"],["tea","chá"],["restaurant","restaurante"]],
G:{lifted:["lift","levantar (uma coisa)"],back:["back","costas; depois de verbo, “de volta”"],help:["help","ajuda, ajudar"],down:["put down","pôr no lugar; aqui, desligou antes de discar"],put:["put","pôr, colocar"],hello:["hello","olá, alô"],start:["start","começar"],still:["still","ainda"],ouch:["ouch","ai!"],done:["do","fazer"],last:["last","passado, passada"],pocket:["pocket","bolso"]},
text:[
[["On Friday, Theo was helping Mr. Duarte in his apartment.","Na sexta-feira, Theo estava ajudando o senhor Duarte no apartamento dele."],["He lifted a heavy box and hurt his back.","Ele levantou uma caixa pesada e machucou as costas."],["“You should have asked for help,” Nina said.","“Você deveria ter pedido ajuda”, disse Nina."],["“Now you should rest. And you should breathe slowly.”","“Agora você deveria descansar. E respirar devagar.”"]],
[["Mr. Duarte made some tea. He looked tired.","O senhor Duarte fez um chá. Ele parecia cansado."],["“I have a headache,” he said. “I did not sleep last night.","“Estou com dor de cabeça”, disse ele. “Eu não dormi na noite passada."],["I was thinking about the letter.","Eu estava pensando na carta."],["I should not have hidden it. I should have sent it.”","Eu não deveria ter escondido. Eu deveria ter enviado.”"]],
[["“It is not too late,” Nina said.","“Não é tarde demais”, disse Nina."],["“There is a woman abroad who has a small restaurant. Her name is Rosa, and she _grew up_ near a river.","“Existe uma mulher no exterior que tem um restaurante pequeno. O nome dela é Rosa, e ela cresceu perto de um rio."],["This is her phone number.”","Este é o número de telefone dela.”"]],
[["Mr. Duarte took the phone. He put it down. He took it again.","O senhor Duarte pegou o telefone. Pôs no lugar. Pegou de novo."],["“What should I say?” he asked.","“O que eu deveria dizer?”, ele perguntou."],["“You should start with hello,” Theo said from the sofa. “Ouch!”","“Você deveria começar com alô”, disse Theo, do sofá. “Ai!”"],["A woman answered. “Hello? Who is it?”","Uma mulher atendeu. “Alô? Quem é?”"],["“Rosa,” he said, “I should have called you fifty years ago.”","“Rosa”, disse ele, “eu deveria ter ligado para você há cinquenta anos.”"]]],
ask:[
{q:"How did Theo hurt his back?",o:["He lifted a heavy box.","He slept on the sofa.","He was stretching."],p:"w:hurt",why:"O texto diz: *He lifted a heavy box and hurt his back.* *Hurt* não muda no passado."},
{q:"What does Mr. Duarte think about the letter now?",o:["He should have sent it.","He should have hidden it better.","He should open it."],p:"shouldhave",why:"*I should have sent it*: ele não enviou, e hoje se arrepende."},
{q:"Why was Mr. Duarte tired?",o:["He did not sleep last night.","He had a fever.","He worked all day."],p:"w:tired",why:"O texto diz: *I did not sleep last night.* Ele estava pensando na carta."}],
write:{q:"What should Theo do now?",start:"He should",pt:"Ele deveria descansar e respirar devagar.",nota:"conselho; devagar = slowly",en:"{He|Theo} should {rest|{get|have|take} {some|a} rest} {and breathe slowly|and breathe|on the sofa|now|}."}};

const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"4",title:"Conselho e arrependimento",sub:"should, should have",RAW,W,TH,CHECK,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
