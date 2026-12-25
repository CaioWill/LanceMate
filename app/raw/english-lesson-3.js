/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 3: 25 palavras, teoria e 100 frases. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu morava em uma fazenda quando era criança.|antes, não mais|I {used to live|lived} on a farm {when I was {a child|a kid|little|young}|as a {child|kid}}.
A|Antigamente havia um rio aqui.|antes, não mais|{There used to be a river here|There was {once|} a river here {in the past|before|a long time ago|long ago|years ago|}|There once was a river here}.
A|Meu avô criava galinhas na fazenda.|galinha = chicken|My {grandfather|grandpa} {used to raise|raised|used to keep|kept|would raise} chickens on {the|his} farm.
A|Nós brincávamos no campo depois da escola.|brincar = play|We {used to play|played|would play} in the {field|fields} after school.
A|Ela era tímida, mas agora fala com todo mundo.|antes, não mais; todo mundo = everyone|She {used to be|was} shy, but {now she {talks|speaks} {to|with} {everyone|everybody}|she {talks|speaks} {to|with} {everyone|everybody} now|she now {talks|speaks} {to|with} {everyone|everybody}}.
A|Este bairro não era tão cheio.|cheio de gente = crowded|This neighborhood {did not use to be|was not|never used to be} {so|this|that|as} crowded.
A|Nós costumávamos soltar pipa perto do rio.|soltar pipa = fly a kite|We {used to fly|flew|would fly} {kites|a kite|our kites} {near|by|close to|next to} the river.
A|Você usava uniforme na escola?|usar no corpo = wear|Did you {use to|} wear {a uniform|uniforms|a school uniform} {at|to|in} school?
A|Minha avó escrevia cartas toda semana.||My {grandmother|grandma} {used to write|wrote|would write} {letters|a letter} every week.
A|Eu escondia meus brinquedos debaixo da cama.||I {used to hide|hid|would hide} my toys {under|underneath|beneath} {the|my} bed.
A|Meus irmãos e eu dividíamos um quarto.||My {brothers|siblings|brothers and sisters} and I {used to share|shared} a {room|bedroom}.
A|Nós subíamos na cerca para ver os cavalos.|cavalo = horse|We {used to climb|climbed|would climb} {onto|on|up|on to|} the fence to {see|watch|look at} the horses.
A|Não havia luz na vila, então nós usávamos velas.|luz = electricity|There {was no|was not any|did not use to be {any|}|used to be no} {electricity|power} in the village, so we {used|used to use|would use} candles.
A|Meu pai ouvia rádio todas as manhãs.||My {father|dad} {used to listen|listened|would listen} to the radio every morning.
A|Eu fingia estar dormindo quando minha mãe entrava.|dormindo, como estado = asleep|I {used to pretend|pretended|would pretend} {to be {asleep|sleeping}|{that|} I was {asleep|sleeping}} when my {mother|mom} {came in|came into the room|walked in|entered|entered the room}.
A|Ela ia para a escola de bicicleta.||She {{used to go|went|would go} to school {by {bicycle|bike}|on {a|her} {bicycle|bike}}|{used to ride|rode|would ride} {her|a} {bicycle|bike} to school|{used to bike|biked|used to cycle|cycled} to school}.
A|Você era quieto quando era criança?|antes, não mais|{Did you {use to|} be|Were you} quiet {when you were {a child|a kid|little|young}|as a {child|kid}}?
A|Eu cresci em uma vila pequena.|cresci = grew up|I grew up in a {small|little} village.
A|Ele tocava violão, mas parou há dois anos.|tocar = play; violão = guitar; parar de vez = quit; há dois anos = two years ago|He {used to play|played} {the|} guitar, but {he|} {quit|stopped|gave up|gave it up} two years ago.
A|Eu tinha uma fotografia da minha infância nesta parede.|antes, não mais|I {used to have|had} a {{photograph|photo|picture} {from|of} my childhood|childhood {photograph|photo|picture}} on this wall.
B|Como era o seu bairro antigamente?|como era = what … like|{What did your neighborhood use to be like|What was your neighborhood like {in the past|before|back then|years ago|}}?
B|Nós não tínhamos rádio na fazenda.|antes, não mais|We {did not {use to|} have {a radio|radios|any radio}|never used to have a radio|had no {radio|radios}} {on|at} the farm.
B|Você tinha medo de subir em árvores?|antes, não mais; ter medo = be afraid; árvore = tree|{Did you use to be|Were you} {afraid|scared} {of climbing|to climb} {|up} trees?
B|Quem criou você?||{Who {raised you|brought you up}|Who were you raised by}?
B|Eu não gostava de usar uniforme.|antes, não mais; usar no corpo = wear|I {{did not {use to|} like|never {used to like|liked}} {wearing|to wear}|did not {use to|} enjoy wearing} {a uniform|my uniform|the uniform|uniforms}.
B|Esta vila era tranquila, mas agora está cheia de turistas.|tranquila = quiet; turista = tourist|This village {used to be|was} {quiet|peaceful|calm}, but {now it is|it is now} {full of|crowded with|packed with} tourists.
B|Por que você largou o seu emprego?|emprego = job|Why did you {quit|leave|give up} your job?
B|As crianças ainda soltam pipa neste campo?||Do {the|} {children|kids} still fly {kites|a kite|their kites} {in|on} this field?
B|O cachorro pulou a cerca e fugiu.|pular = jump; fugir = run away|The dog jumped {over|} the fence and {ran away|ran off|escaped|got away}.
B|Eu não divido o meu quarto com ninguém.||I {do not share my {room|bedroom} with {anyone|anybody}|share my {room|bedroom} with {no one|nobody}}.
B|Onde você escondeu a chave?||Where {did you hide|have you hidden} the key?
B|Ela não é tímida, ela só é quieta.|só = just|She is not shy, {she is|} {just|only} quiet.
B|O rio não era tão sujo antes.|sujo = dirty|The river {did not use to be|was not|never used to be} {so|that|this|as} dirty {|before|in the past}.
B|De quantas velas nós precisamos para o bolo?|bolo = cake|How many candles do we need for the cake?
B|Você recebeu a carta que eu enviei para você?||{Did you {get|receive}|Have you {gotten|got|received}} the letter {that|which|} I sent {you|}?
B|Não finja que você não me ouviu.||Do not {pretend|act like} {{that|} you {did not hear|have not heard} me|not to {hear|have heard} me|you can not hear me}.
B|Normalmente eu vou para o trabalho de bicicleta.|hoje em dia|{I {usually|normally|generally}|{Usually|Normally|Generally}{,|} I} {{go|get} to work {by {bicycle|bike}|on {my|a} {bicycle|bike}}|ride {my|a} {bicycle|bike} to work|{bike|cycle} to work}.
B|Os ônibus ficam cheios de manhã.|ficar = get; cheio de gente = crowded|{The|} buses {get|are|become} {crowded|full|full of people|packed} in the {morning|mornings}.
B|Meu filho não brinca mais com estes brinquedos.|não mais = anymore|My son {does not play with these toys {anymore|any more|any longer}|no longer plays with these toys}.
B|Ela tirou uma fotografia da ponte.|tirar foto = take|She took a {photograph|photo|picture} of the bridge.
C|Eu cresci neste bairro e nunca quis sair.|sair = leave|I grew up in this neighborhood and {|I} {never wanted|have never wanted|did not ever want} to leave {|it}.
C|Ela teve uma infância feliz em uma fazenda.|feliz = happy|She had a happy childhood on a farm.
C|Havia uma cerca entre as duas casas.|antes, não mais; entre = between|There {used to be|was} a fence between the two houses.
C|Meus avós criaram cinco filhos nesta casa.||My grandparents {raised|brought up} five {children|kids} in this house.
C|O que você quer ser quando crescer?||What do you want to be when you {grow up|are {grown up|older}}?
C|Nós apagamos a luz e acendemos uma vela.|apagar = turn off; acender = light, lit|We {{turned|switched} off the {light|lights}|{turned|switched} the {light|lights} off} and {lit|lighted} a candle.
C|Eu parei de tomar café no ano passado.|parar de vez = quit|I {quit|stopped|gave up} drinking coffee last year.
C|As pessoas escreviam mais cartas antes da internet.||People {used to write|wrote} more letters before the internet.
C|O bairro fica muito quieto à noite.||The neighborhood {is|gets|becomes} {very|really|so} quiet at night.
C|Meu irmão subiu no telhado para pegar a pipa.||My brother climbed {onto|on|up on|up to|up onto|on to|} the roof to {get|grab|catch|fetch|pick up} {the|his} kite.
C|Você compartilhou a fotografia com a sua família?||{Did you share|Have you shared} {the|your|that} {photograph|photo|picture} with your family?
C|Ela fingiu que não me conhecia.||She pretended {{that|} she did not know|not to know|to not know} me.
C|O rádio da cozinha não funciona mais.|cozinha = kitchen; não mais, no fim = anymore|The {radio in the kitchen|kitchen radio} {does not work {anymore|any more|any longer}|no longer works|is not working {anymore|any more|any longer}|is no longer working}.
C|O meu uniforme não cabe mais em mim.|caber = fit|My uniform {does not fit {me|} {anymore|any more|any longer}|no longer fits {me|}}.
C|Esta fotografia me faz lembrar da minha infância.|fazer lembrar de = remind … of|This {photograph|photo|picture} {reminds me of|makes me {remember|think of|think about}} my childhood.
C|Quem deixou a bicicleta no meio da rua?|meio = middle|Who left {the|a|their|this|that} {bicycle|bike} in the middle of the {street|road}?
C|Ele está escondendo alguma coisa de nós.||He is hiding something from us.
C|O trem estava tão cheio que eu não consegui entrar.|cheio de gente = crowded; entrar no trem = get on|The train was so {crowded|full|packed} {that|} I {could not|was not able to|did not manage to} {get on|get in|get on it|board|board it|enter}.
C|Eles dividiram os brinquedos com o primo tímido.||They shared {the|their} toys with {their|the} shy cousin.
C|Nós estávamos atravessando o campo quando vimos os cavalos.|cavalo = horse|We were crossing the field when we saw the horses.
D|O homem que morava aqui se mudou para o exterior.|antes, não mais|The man {who|that} {used to live|lived} here {moved|has moved} {abroad|overseas}.
D|Nós alugávamos o apartamento de cima.|antes, não mais; de cima = upstairs|We {used to rent|rented} the {apartment {upstairs|above}|upstairs apartment}.
D|Eu perdi a carta que você me deu.||I {lost|have lost} the letter {that|which|} you gave {me|to me}.
D|Você se lembra da ponte que havia aqui?|antes, não mais|Do you remember the bridge {{that|which} {used to be|was} here|{that|which|} there used to be here}?
D|O trânsito era melhor do que é agora.|antes, não mais; melhor = better|{The traffic|Traffic} {used to be|was} better than {it is|} {now|today}.
D|Nós não deveríamos esconder isso do dono.||We should not hide {this|that|it} from the {owner|landlord}.
D|Quem estava subindo na cerca quando você chegou?||Who was climbing {|up|on|onto|over|on to} the fence when you {arrived|got here|got there|came}?
D|Se o ônibus estiver cheio, eu vou de bicicleta.|cheio de gente = crowded|If the bus is {crowded|full|packed}, {I {will|am going to} {go by {bicycle|bike}|go on my {bicycle|bike}|{ride|take} my {bicycle|bike}|bike|cycle}|I am {going by {bicycle|bike}|{taking|riding} my {bicycle|bike}}}.
D|Meu tio consertava caminhões, mas agora vende bicicletas.||My uncle {used to {repair|fix}|repaired|fixed} trucks, but {now {he|} sells {bicycles|bikes}|he {now sells {bicycles|bikes}|sells {bicycles|bikes} now}}.
D|Os vizinhos reclamavam do rádio do meu irmão.||The neighbors {used to complain|complained|would complain} about my brother's radio.
D|Esta fotografia pertence à minha tia.||This {photograph|photo|picture} belongs to my aunt.
D|Eu estava procurando uma vela quando a luz voltou.|a luz voltou = the power came back on|I was {looking|searching} for a candle when the {power|light|lights|electricity} {came back {on|}|returned|came on again}.
D|Você pode dividir este brinquedo com a sua irmã?||{Can|Could|Will|Would} you share this toy with your sister?
D|As passagens eram mais baratas antigamente.|antes, não mais|{Tickets|The tickets|Fares|The fares} {used to be|were} cheaper {|in the past|before|back then}.
D|De repente, todas as crianças ficaram quietas.|ficar = get|{Suddenly{,|} all {the|of the} {children|kids} {got|went|became|fell|were}|All {the|of the} {children|kids} suddenly {got|went|became|fell}} quiet.
D|Ela é a aluna mais tímida da turma.|turma = class|She is the {shyest|most shy} student in {the {class|classroom}|her {class|classroom}|class}.
D|Há quanto tempo vocês moram neste bairro?||How long have you {lived|been living} in this neighborhood?
D|Ninguém queria atravessar o campo à noite.||{Nobody|No one} wanted to cross the field at night.
D|O uniforme que você comprou é grande demais.|grande demais = too big|The uniform {that|which|} you bought is too {big|large}.
D|Não deixe a vela cair no carpete.||Do not {drop the candle|let the candle {fall|drop}} {on|onto} the carpet.
E|Quando eu era pequeno, nós tínhamos uma pipa vermelha.||When I was {little|young|small|a child|a kid|a little boy|a boy}, we {had|used to have} a red kite.
E|Meu pai cresceu em uma vila sem luz.|luz = electricity; sem = without|My {father|dad} grew up in a village {without {|any}|with no|that had no} {electricity|power}.
E|Vocês sempre se escondiam no mesmo lugar?||Did you {always {|use to} hide|use to always hide} in the same place?
E|Eu larguei o emprego porque queria ter mais tempo.|emprego = job|I {quit|left|gave up} {my|the} job because I wanted {to have|} more time.
E|Ela criou dois filhos enquanto estudava à noite.||She {raised|brought up} two {children|kids} while {she was studying|she studied|studying} at night.
E|Não havia cercas entre as fazendas.|entre = between|There {were no|were not any|did not use to be {any|}|used to be no} fences between the farms.
E|Eu vou fingir que não vi nada.||I {am going to|will} pretend {{that|} I {did not see anything|saw nothing|have not seen anything}|not to have seen anything}.
E|Onde fica a fazenda onde você cresceu?||Where is the farm {where you grew up|{that|which|} you grew up on|on which you grew up}?
E|As lojas ficam muito cheias aos sábados.|cheio de gente = crowded|{The|} {stores|shops} {are|get|become} {very|really|so} {crowded|full|full of people|busy|packed} on {Saturdays|Saturday}.
E|Meu primo era o menino mais quieto da escola.|menino = boy|My cousin {was|used to be} the {quietest|most quiet} {boy|kid} {in|at} {the|our|} school.
E|Você ainda tem as cartas que ele escreveu para você?||Do you still have the letters {that|which|} he wrote {you|to you|}?
E|Nós subimos a montanha para ver o rio.|montanha = mountain|We {climbed {|up}|went up} the mountain to see the river.
E|Meus pais não me deixavam brincar na estrada.|deixar = let|My parents {{did not|would not} let me|never let me|did not use to let me|never used to let me|{did not|would not} allow me to} play {{in|on|by} the road|{in|on} the street}.
E|Este brinquedo é mais caro do que a minha bicicleta.||This toy {is more expensive than|costs more than} my {bicycle|bike}.
E|Ela gosta de ouvir rádio enquanto cozinha.||She {likes {listening|to listen}|enjoys listening} to the radio {{while|when} {she cooks|she is cooking|cooking}|as she cooks}.
E|A menina tímida da minha turma agora é professora.|menina = girl; turma = class|The shy girl {from|in} my class {is now a teacher|is a teacher {now|}|now is a teacher}.
E|Eu mostrei para ele as fotografias da minha infância.||I showed {him {the|my|} {{photographs|photos|pictures} {from|of} my childhood|childhood {photographs|photos|pictures}}|{the|my} {photographs|photos|pictures} {from|of} my childhood to him}.
E|Três jogadores largaram o time este ano.|jogador = player; time = team|Three players {have|} {quit|left} the team this year.
E|Nós usávamos uniforme, mas hoje os alunos usam o que querem.|usar no corpo = wear|We {used to wear|wore} {uniforms|a uniform}, but {{today|now|nowadays|these days} {|the} students wear {what|whatever} they want|{the|} students {today|now|nowadays|these days} wear {what|whatever} they want|{the|} students wear {what|whatever} they want {today|now|nowadays|these days|}}.
E|Meu bairro mudou muito desde a minha infância.||My neighborhood has changed {a lot|so much|very much} since {my childhood|I was {a child|a kid|little|young}}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["childhood","infância","a happy childhood",/\bchildhood\b/],
["neighborhood","bairro","a quiet neighborhood",/\bneighborhoods?\b/,"*Neighbor* é o vizinho. *Neighborhood* é o bairro. Na Inglaterra se escreve *neighbourhood*."],
["village","vila, povoado","a small village",/\bvillages?\b/],
["farm","fazenda, sítio","live on a farm",/\bfarms?\b/,"“Na fazenda” é *on the farm*, não *in*."],
["field","campo","play in the field",/\bfields?\b/],
["river","rio","cross the river",/\brivers?\b/],
["fence","cerca","climb the fence",/\bfences?\b/],
["bicycle","bicicleta","ride a bicycle",/\bbicycles?\b/,"Na conversa, quase sempre *bike*.",["bike"]],
["toy","brinquedo","play with a toy",/\btoys?\b/],
["kite","pipa, papagaio","fly a kite",/\bkites?\b/,"Soltar pipa é *fly a kite*: fazer a pipa voar."],
["uniform","uniforme","wear a uniform",/\buniforms?\b/,"Diz-se *a uniform*, não *an*: o som do começo é de “iu”."],
["candle","vela","light a candle",/\bcandles?\b/],
["radio","rádio","listen to the radio",/\bradios?\b/],
["letter","carta, letra","write a letter",/\bletters?\b/,"A mesma palavra serve para a carta e para a letra do alfabeto."],
["photograph","fotografia","take a photograph",/\bphotographs?\b/,"Na conversa, *photo* ou *picture*. *Photographer* é o fotógrafo.",["photo","picture"]],
["grow-up","crescer, virar adulto","grow up on a farm",/\b(grow|grows|grew|grown|growing) up\b/,"Passado: *grew up*."],
["climb","subir, escalar","climb a tree",/\bclimb(s|ed|ing)?\b/,"O *b* não tem som."],
["share","dividir, compartilhar","share a room",/\bshar(e|es|ed|ing)\b/],
["hide","esconder","hide the key",/\b(hide|hides|hid|hidden|hiding)\b/,"Passado: *hid*."],
["pretend","fingir","pretend to sleep",/\bpretend(s|ed|ing)?\b/,"Não é “pretender”. Pretender é *plan* ou *intend*."],
["raise","criar filhos ou animais","raise a child",/\brais(e|es|ed|ing)\b/,"Criar uma coisa nova é *create*.",["bring up"]],
["quit","largar, parar de vez","quit your job",/\bquit(s|ting)?\b/,"O passado é igual: *quit*. O verbo seguinte leva *-ing*: *quit drinking*."],
["shy","tímido, tímida","a shy child",/\bsh(y|yer|yest)\b/],
["quiet","quieto, silencioso","a quiet street",/\bquiet(er|est)?\b/,"Não confunda com *quite*, que é “bastante”."],
["crowded","cheio de gente, lotado","a crowded bus",/\bcrowded\b/,"Só para gente. Um copo cheio é *full*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você morava em uma fazenda. Hoje mora na cidade. Qual frase conta isso?",["I use to live on a farm.","I used to live on a farm.","I am used to live on a farm."],1,"*Used to* + verbo diz como era antes e não é mais. Errar neste passo não conta."]}],
[{r:[["*I used to play in the field.*","Eu brincava no campo. Hoje não brinco mais."],["*There used to be a river here.*","Antigamente havia um rio aqui. Hoje não há."],["*Did you use to wear a uniform?*","Você usava uniforme?"]]},
 {q:["d1","Na primeira frase, a pessoa ainda brinca no campo?",["Sim, todo dia","Não, parou"],1,"*Used to* mostra o contraste: era assim, não é mais."]},
 {q:["d2","O que aconteceu com *used* na pergunta com *did*?",["Virou *use*, sem *d*","Continuou *used*"],0,"O *did* já mostra o passado, então o *d* sai de *used*."]}],
[{t:"*Used to* é uma peça só. Não muda com a pessoa. Depois dela, o verbo vem **puro**."},
 {r:[["Era assim","*I used to be shy.*"],["Não era assim: *did not use to*","*I didn’t use to like coffee.*"],["Era assim?: *did … use to*","*Did you use to live here?*"],["Havia: *there used to be*","*There used to be a fence here.*"]]},
 {h:"Quando usar"},{r:[["Costume antigo","*She used to write letters.*"],["Situação antiga","*They used to have a farm.*"],["Aconteceu uma vez só? Passado simples.","*I moved in March.*","Não *I used to move in March*."]]},
 {h:"E hoje?"},{t:"Para costume de hoje, use *usually*: *I usually go by bike*. *Used to* nunca fala do presente."}],
[{r:[["*I used to live here*","Não *I costumed to live here*.","*Costume* em inglês é fantasia. “Eu morava” também é *I used to live*."],["*I usually wake up early*","Não *I use to wake up early*.","É costume de hoje. *Used to* é só para o que acabou."],["*Did you use to play?*","Não *Did you used to play?*","Com *did*, o *d* de *used* sai."],["*There used to be a river*","Não *It used to have a river*.","“Ter” com sentido de existir é *there … be*."],["*She pretends to sleep*","Ela finge dormir.","*Pretend* não é “pretender”. Pretender é *plan* ou *intend*."]]}],
[],
[{r:[["Antes, não mais","*used to* + verbo puro: *I used to climb trees.*"],["Com *did*, sem o *d*","*Did you use to…?* e *I didn’t use to…*"],["Havia e hoje","“Havia” é *there used to be*. Costume de hoje é *usually*."]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"usedto",q:"Eles tinham uma fazenda. Hoje não têm. Complete:",f:"They ___ a farm.",o:["used to have","use to have","used to had"],a:0,why:"*Used*, com *d*, e depois o verbo puro: *have*."},
{p:"didused",q:"Complete:",f:"Did you ___ share a room?",o:["used to","use to","using to"],a:1,why:"O *did* já mostra o passado. O *d* de *used* sai."},
{p:"usedto",q:"É um costume de hoje. Complete:",f:"I ___ take the bus at eight.",o:["used to","am used to","usually"],a:2,why:"*Used to* só fala do que acabou. Costume de hoje é *usually*."},
{p:"therebe",q:"“Havia uma cerca aqui.” Qual está certa?",f:"",o:["It used to have a fence here.","There used to be a fence here."],a:1,why:"Quando “haver” ou “ter” quer dizer existir, use *there used to be*."},
{p:"didused",q:"Qual frase negativa está certa?",f:"",o:["I didn’t use to like the radio.","I don’t used to like the radio.","I used not like the radio."],a:0,why:"É passado, então *didn’t*. Depois dele, *use* sem *d*."},
{p:"w:pretend",q:"O que quer dizer *He pretends to work*?",f:"",o:["Ele pretende trabalhar.","Ele finge trabalhar."],a:1,why:"*Pretend* é fingir. “Ele pretende trabalhar” é *He plans to work*."}
];
/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|usedto|Ele morava em uma fazenda.|He used to live on a farm.|He used to leave the farm.|He used to work on a farm.|*Live* tem um “i” curto. Em *leave*, o “i” é comprido.
L|Nós subíamos naquela cerca.|antes, não mais|We used to climb that fence.#*Used to* soa como “iústu”. O *b* de *climb* não tem som.
L|Havia um rio atrás da minha casa.|antes, não mais|There {used to be|was} a river behind my house.#*Used to be* sai grudado: “iústubi”.
H|w:shy|Ela era uma menina tímida.|She was a shy girl.|She was a shy child.|She is a shy girl.|*Girl* tem “r” e “l” no fim. *Child* começa com “tch”.
L|Você ia de bicicleta para a escola?|antes, não mais; ir de bicicleta = ride a bicycle|Did you {use to|} {ride a bicycle|ride a bike|ride your bicycle} to school?#*Did you use to* fica “didju iústu”.
L|O bairro está mais tranquilo hoje.||The neighborhood is quieter {today|now}.#Em *neighborhood*, o *gh* não tem som.
H|didused|Eu não gostava de velas.|I did not use to like candles.|I do not usually like candles.|I did use to like candles.|Ouça o “t” de *didn’t*: sem ele, a frase diz o contrário.
L|Meu avô me criou nesta vila.||My {grandfather|grandpa} raised me in this village.#*Raised me in* sai junto: “reizd-mi-in”.
H|w:hide|As crianças esconderam o brinquedo.|The children hid the toy.|The children had the toy.|The children hide the toys.|*Hid* tem um “i” curto. Em *hide* se ouve “ai”.
L|A rua ficava lotada aos sábados.|antes, não mais|The street {used to be|was} crowded on {Saturdays|Saturday}.#Em *crowded*, o *-ed* final se ouve inteiro: “craudid”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Boy with the Kite",art:"photograph",news:[["send","enviar"],["fifty","cinquenta"],["dog","cachorro"]],
G:{sit:["sit","sentar"],last:["last","último, última"],so:["so","então; antes de uma qualidade, tão"],too:["too","demais"],then:["then","depois, então"],behind:["behind","atrás de"],hand:["hand","mão"],one:["one","um, uma; aqui, uma noite dessas"],holding:["hold","segurar"],waited:["wait","esperar"]},
text:[
[["Mr. Duarte _used to_ drive a bus, but he quit ten years ago.","O senhor Duarte dirigia ônibus, mas parou há dez anos."],["Now he usually sits near the window with his dog and listens to an old radio.","Agora ele costuma se sentar perto da janela com o cachorro e ouvir um rádio antigo."],["He is a quiet man.","Ele é um homem calado."]],
[["One night, Nina showed him the letter again.","Uma noite, Nina mostrou a carta a ele de novo."],["“A woman on the bus talked about a river,” she said.","“Uma mulher no ônibus falou de um rio”, disse ela."],["Mr. Duarte went to his room and came back with a photograph.","O senhor Duarte foi até o quarto e voltou com uma fotografia."],["Two children were sitting on a fence, and there was a kite in the boy’s hand.","Duas crianças estavam sentadas em uma cerca, e havia uma pipa na mão do menino."]],
[["“This is me, and this is Rosa,” he said.","“Este sou eu, e esta é a Rosa”, disse ele."],["“We _grew up_ in a village near a river.","“Nós crescemos em uma vila perto de um rio."],["We _used to_ climb trees and share one bicycle.","A gente subia em árvores e dividia uma bicicleta."],["Rosa was not shy, but I was.","A Rosa não era tímida, mas eu era."],["So I did not _use to_ talk much. I _used to_ write.”","Então eu não falava muito. Eu escrevia.”"]],
[["“When we were twenty, her family moved abroad, and I moved to this building.","“Quando nós tínhamos vinte anos, a família dela se mudou para o exterior, e eu me mudei para este prédio."],["I _used to_ live in your apartment, Nina.","Eu morava no seu apartamento, Nina."],["I wrote one last letter, but I was too shy to send it.","Eu escrevi uma última carta, mas era tímido demais para enviar."],["I hid it in the wall and pretended to forget.”","Eu a escondi na parede e fingi que esqueci.”"],["Nina looked at the letter. “It waited for fifty years,” she said.","Nina olhou para a carta. “Ela esperou cinquenta anos”, disse."]]],
ask:[
{q:"What did Mr. Duarte use to do?",o:["He used to drive a bus.","He used to repair radios.","He used to work on a farm."],p:"usedto",why:"O texto diz: *Mr. Duarte used to drive a bus, but he quit ten years ago.*"},
{q:"What did the two children share?",o:["A bicycle","A kite","A letter"],p:"w:share",why:"O texto diz: *We used to climb trees and share one bicycle.*"},
{q:"Why did he hide the letter?",o:["He was too shy to send it.","Rosa did not want to read it.","He pretended to be another person."],p:"w:hide",why:"*I was too shy to send it. I hid it in the wall.* *Hid* é o passado de *hide*."}],
write:{q:"Where did Rosa and Mr. Duarte grow up?",start:"They grew up",pt:"Eles cresceram em uma vila perto de um rio.",nota:"crescer = grow up",en:"{They|Rosa and Mr. Duarte|Mr. Duarte and Rosa} {grew up|used to live|lived} in {a|the same|a small} village {{near|close to|by|next to} {a|the} river|}."}};

const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"3",title:"Antes e agora",sub:"used to, there used to be",RAW,W,TH,CHECK,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
