/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 16: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu tenho um amigo cujo irmão é artista.|cujo = whose|I have a friend whose brother is an artist.
A|Esta é a colega de quarto de quem eu te falei.|colega de quarto = roommate; falar, aqui = tell|This is the roommate {|that|who|whom} I told you about.
A|A Lia, que é minha sobrinha, mora no Chile.|sobrinha = niece|Lia, who is my niece, lives in Chile.
A|A mulher cuja bolsa foi roubada está chorando.||The woman whose {bag|purse|handbag} was stolen is crying.
A|O casal com quem nós viajamos era muito gentil.|casal = couple; gentil = kind|The couple {|that|who|whom} we traveled with {was|were} very {kind|nice}.
A|Ele chegou atrasado, o que foi falta de educação.|chegar atrasado = arrive late; foi falta de educação = was rude|He {arrived|got here|got there|came|was} late, which was rude.
A|Eu conheço uma autora cujos livros são lidos em dez países.|país = country|I know an author whose books are read in ten countries.
A|Este é o motivo pelo qual eu a admiro.|motivo = reason; admirar = admire|This is {the reason {why|that|} I admire her|why I admire her|the reason for which I admire her}.
A|O estranho com quem você estava falando é o meu chefe.|estranho = stranger|The stranger {|that|who|whom} you were {talking|speaking} {to|with} is my boss.
A|Você se lembra do dia em que nós nos conhecemos?|conhecer, aqui = meet|Do you remember the day {|when|that} we met?
A|O menino cujo pai é bombeiro é meu colega de classe.|bombeiro = firefighter; colega de classe = classmate|The boy whose {father|dad} is a firefighter is my classmate.
A|O meu sobrinho, que tem cinco anos, já sabe ler.|sobrinho = nephew|My nephew, who is five{| years old}, {can already read|already knows how to read|can read already}.
A|De quem são estas chaves?||{Whose keys are these|Whose are these keys|Who do these keys belong to}?
A|Um líder é alguém em quem as pessoas confiam.|confiar em = trust|A leader is {someone|somebody} {|that|who|whom} people trust.
A|Eu tenho uma colega cujo marido é muito ciumento.|colega = coworker; ciumento = jealous|I have a {coworker|colleague} whose husband is very jealous.
A|Ele lavou a louça, o que me deixou feliz.|deixar, aqui = make|He {washed|did} the dishes, which made me happy.
A|O meu tio, que era preguiçoso, nunca teve um emprego.|preguiçoso = lazy|My uncle, who was lazy, never had a job.
A|A cidade de onde ele vem é pequena.|vir de = come from|The {city|town} {{|that|which} he comes from|where he comes from|he is from} is small.
A|A amizade é uma coisa de que todo mundo precisa.|coisa = something|Friendship is something {|that|which} {everyone|everybody} needs.
A|Os gêmeos cuja festa foi cancelada estavam tristes.|gêmeos = twins; cancelar = cancel|The twins whose party was canceled were {sad|upset}.
B|Não seja grosso com o garçom!|grosso = rude|Do not be rude to the waiter!
B|Ela é inteligente e honesta.|inteligente = clever|She is {clever|smart|intelligent} and honest.
B|Eu respeito os meus parentes.|parente = relative|I respect my relatives.
B|As crianças se comportaram bem na festa?|comportar-se = behave|Did the {children|kids} behave {|well} at the party?
B|O meu irmão gêmeo é mais preguiçoso que eu.|mais preguiçoso = lazier|My twin brother is lazier than {me|I am|I}.
B|Seja educado com os estranhos.|educado = polite|Be polite {to|with} strangers.
B|Ele é egoísta, mas tem muitos amigos.|egoísta = selfish|He is selfish, but he has {many|a lot of|lots of} friends.
B|O seu sobrinho é um menino gentil.|gentil = kind|Your nephew is a {kind|nice} boy.
B|Você tem ciúmes do meu colega de quarto?|ter ciúmes = be jealous|Are you jealous of my roommate?
B|Quem é o seu herói?||Who is your hero?
B|Ela parece muito confiante hoje.|parecer, aqui = look|She {looks|seems} very confident today.
B|O casal não tem filhos.|filhos = children|The couple {does not have {|any }{children|kids}|do not have {|any }{children|kids}|has no {children|kids}}.
B|Por que você não foi honesto comigo?||Why {weren't you|were you not} honest with me?
B|A artista pintou a própria sobrinha.|própria = own|The artist painted her own niece.
B|Que ideia inteligente!|inteligente = clever|What a {clever|smart|brilliant} idea!
B|A nossa amizade começou na escola.||Our friendship {started|began} {at|in} school.
B|Quem é a líder da sua equipe?||Who is {the leader of your team|your team's leader|your team leader}?
B|Todos os meus parentes moram perto daqui.||All {|of }my relatives live {near here|nearby|close by|close to here}.
B|Os heróis também têm medo.|ter medo = be afraid|{Heroes are {afraid|scared} {too|as well}|Heroes are also {afraid|scared}|Heroes get {scared|afraid} {too|as well}|Heroes also get {scared|afraid}}.
B|Ela admira o autor deste livro.||She admires {the author of this book|this book's author}.
C|O meu colega de classe é preguiçoso, mas educado.||My classmate is lazy but polite.
C|O autor se comportou como um herói.|como, aqui = like|The author behaved like a hero.
C|Eu admiro pessoas que são gentis com estranhos.||I admire people {who|that} are {kind|nice} to strangers.
C|A minha colega de quarto é egoísta. Ela nunca limpa a cozinha.||My roommate is selfish. She never cleans the kitchen.
C|Um bom líder respeita a equipe.||A good leader respects {the|his|their|his or her} team.
C|As gêmeas são tão confiantes quanto a mãe.||The twins are as confident as their {mother|mom}.
C|Os meus sobrinhos se comportam mal na escola.|só meninos; mal = badly|My nephews {behave badly|misbehave} {at|in} school.
C|Qual dos seus parentes é o mais grosso?|qual = which; grosso = rude|Which {|one }of your relatives is the {rudest|most rude}?
C|O casal estava discutindo porque ele tinha ciúmes.|discutir = argue|The couple {was|were} arguing because he was jealous.
C|Eu sou honesto com os meus colegas de classe.||I am honest with my classmates.
C|A minha sobrinha quer ser artista.||My niece wants to {be|become} an artist.
C|A amizade é mais importante que o dinheiro?|importante = important|Is friendship more important than money?
C|Não é egoísta pedir ajuda.|pedir = ask for|{It is not selfish to ask for help|Asking for help is not selfish}.
C|Aquela advogada é inteligente e confiante.|advogada = lawyer; inteligente = clever|That lawyer is {clever|smart|intelligent} and confident.
C|Por favor, sejam educados com a minha avó.||Please be polite {to|with} my {grandmother|grandma}.
C|Eles se respeitam?|um ao outro = each other|Do they respect {each other|one another}?
C|O homem cujo carro quebrou precisa de ajuda.|quebrar, aqui = break down|The man whose car {broke down|has broken down|broke} needs help.
C|O dia em que eu me mudei foi muito triste.|mudar-se = move|The day {|when|that} I moved was very sad.
C|Ela passou na prova, o que não foi fácil.|passar em = pass; prova = test|She passed the {test|exam}, which was not easy.
C|A loja onde eu comprei este presente fechou.|presente = gift|The {store|shop} where I {bought|got} this {gift|present} {closed|has closed}{| down}.
D|Quando eu cheguei, o casal já tinha ido embora.|ir embora = leave|When I {arrived|got {there|here}}, the couple had already {left|gone|gone home}.
D|Há quanto tempo vocês são colegas de quarto?|e continuam|How long have you been roommates?
D|O meu sobrinho disse que estava com fome.||My nephew said {that|} he was hungry.
D|Se você fosse mais educado, teria mais amigos.||If you were more polite, you would have more friends.
D|O livro foi escrito por um autor famoso.||The book was written by a famous author.
D|Você deve ser a irmã gêmea dela!|tenho quase certeza|You must be her twin sister!
D|O estranho me perguntou onde ficava o banco.|ficar, aqui = be|The stranger asked me where the bank was.
D|Nós éramos colegas de classe.|antes, não mais|We {used to be|were} classmates.
D|Esta é a pessoa mais honesta que eu conheço.||This is the most honest person {|that} I know.
D|Se você se comportar, eu vou comprar um sorvete para você.|comportar-se = behave|If you behave, I will {buy you an ice cream|buy an ice cream for you|get you an ice cream}.
D|Eu não deveria ter sido tão grosso.|grosso = rude|I should not have been so rude.
D|Você não precisa ser um herói.|não é necessário|You do not {have|need} to be a hero.
D|A minha sobrinha é mais inteligente que o professor dela.|inteligente = clever|My niece is {cleverer|more clever|smarter|more intelligent} than her teacher.
D|Ninguém respeita um líder egoísta.||{Nobody|No one} respects a selfish leader.
D|Eu estava com ciúmes enquanto eles dançavam.||I was jealous while they {were dancing|danced}.
D|Talvez a amizade deles acabe.|comece com Their; talvez = might; acabar = end|Their friendship {might|may} {end|be over}.
D|Eu era preguiçoso, mas mudei.|antes, não mais|I used to be lazy, but I {have |}changed.
D|Você já se sentiu tão confiante?|alguma vez na vida; sentir-se = feel|Have you ever felt {so|this|that} confident?
D|Ela é admirada por todos os alunos.|aluno = student|She is admired by {all {the |her |of the |of her |}students|every student}.
D|Os artistas têm trabalhado muito.||The artists have {been working|worked} {hard|a lot}.
E|A casa onde eu nasci não existe mais.|não … mais = not … anymore|{The house {where I was born|{|that |which }I was born in}} {does not exist anymore|no longer exists|is not there anymore}.
E|De quem é aquela bicicleta?||{Whose {bicycle|bike} is that|Whose is that {bicycle|bike}|Who does that {bicycle|bike} belong to}?
E|Foi muito gentil da sua parte me ligar.|comece com It; da sua parte = of you|It was very {kind|nice} of you to {call|phone} me.
E|O médico em quem eu confio está de férias.|confiar em = trust; de férias = on vacation|The doctor {|that|who|whom} I trust is on vacation.
E|Eu perdi o relógio que o meu avô me deu.|relógio de pulso = watch|I lost the watch {|that|which} my {grandfather|grandpa} gave me.
E|Qual é o filme de que você estava falando?|falar de = talk about|{What|Which} is the {movie|film} {|that|which} you were talking about?
E|Eles se casaram em 1990, o ano em que eu nasci.|casar-se = get married|They got married in 1990, the year {|when|that} I was born.
E|O meu parente mais velho tem cem anos.||My oldest relative is {one|a} hundred{| years old}.
E|A vizinha cujo cachorro late à noite se mudou.|latir = bark; mudar-se = move|The neighbor whose dog barks at night {has |}moved{| away| out}.
E|Esta é a cadeira em que a minha avó se sentava.|antes, não mais|This is the chair {{|that|which} my {grandmother|grandma} used to sit {in|on}|where my {grandmother|grandma} used to sit}.
E|Por que o bebê está chorando?||Why is the baby crying?
E|Sejam gentis uns com os outros.|uns aos outros = each other|Be {kind|nice} to {each other|one another}.
E|Eu não sei de quem é esta mala.||I do not know {whose {suitcase|bag|luggage} this is|who this {suitcase|bag|luggage} belongs to}.
E|O ônibus estava lotado, o que é normal às segundas-feiras.|normal = normal|The bus was {crowded|full|packed}, which is normal on Mondays.
E|O meu pai, que odeia barulho, mora ao lado de um bar.|barulho = noise|My {father|dad}, who hates noise, lives next {to|door to} a bar.
E|Nós precisamos de alguém que fale espanhol.|espanhol = Spanish|We need {someone|somebody} {who|that} {speaks|can speak} Spanish.
E|Você se lembra do verão em que choveu todos os dias?||Do you remember the summer {when|that|} it rained every day?
E|Ele nunca admite que está errado.|admitir = admit|He never admits {that|} he is wrong.
E|O colega com quem eu almoço é do Japão.|colega = coworker|The {coworker|colleague} {|that|who|whom} I {have|eat} lunch with is from Japan.
E|Tudo o que ela disse era mentira.|mentira = a lie|Everything {that|} she said was {a lie|lies|untrue|false}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["stranger","estranho, pessoa desconhecida","talk to a stranger",/\bstrangers?\b/,"*Strange* é esquisito. *Stranger* é quem você não conhece. Estrangeiro é *foreigner*."],
["roommate","colega de quarto ou de casa","my new roommate",/\broommates?\b/],
["classmate","colega de classe","a classmate from school",/\bclassmates?\b/],
["twin","gêmeo, gêmea","my twin sister",/\btwins?\b/],
["nephew","sobrinho","my little nephew",/\bnephews?\b/],
["niece","sobrinha","my niece and nephew",/\bnieces?\b/,"Soa “nís”."],
["relative","parente","visit my relatives",/\brelatives?\b/,"*Parents* são só o pai e a mãe."],
["couple","casal","a young couple",/\bcouples?\b/],
["leader","líder","the leader of the group",/\bleaders?\b/],
["artist","artista","a famous artist",/\bartists?\b/,"É quem faz arte, como pintura e música. Artista de novela é *actor*."],
["author","autor, autora","the author of the book",/\bauthors?\b/],
["hero","herói, heroína","my hero",/\bhero(es)?\b/],
["friendship","amizade","a long friendship",/\bfriendships?\b/],
["honest","honesto, sincero","be honest with me",/\bhonest\b/,"O *h* não tem som: “ónest”. Por isso é *an honest man*."],
["polite","educado","polite to everyone",/\bpolite\b/,"*Educated* é quem estudou muito. Quem tem bons modos é *polite*."],
["rude","grosso, mal-educado","a rude answer",/\brude(r|st)?\b/],
["selfish","egoísta","a selfish person",/\bselfish\b/],
["lazy","preguiçoso","a lazy Sunday",/\blaz(y|ier|iest)\b/],
["jealous","ciumento, com ciúmes","jealous of her sister",/\bjealous\b/],
["clever","inteligente, esperto","a clever idea",/\bclever(er|est)?\b/],
["confident","confiante","feel confident",/\bconfident\b/],
["kind","gentil, bondoso","kind to animals",/\bkind(er|est)?\b/,"*Kind* também é “tipo”: *what kind of music?*"],
["respect","respeitar, respeito","respect your parents",/\brespect(s|ed|ing)?\b/],
["behave","comportar-se","behave like a child",/\bbehav(e|es|ed|ing)\b/,"Não leva “se”: *They behaved well*."],
["admire","admirar","admire her work",/\badmir(e|es|ed|ing)\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Tenho um amigo cujo irmão é artista.” Como você diria?",["I have a friend that the brother is an artist.","I have a friend whose brother is an artist.","I have a friend who his brother is an artist."],1,"“Cujo” e “cuja” são uma palavra só em inglês: *whose*. Errar neste passo não conta."]}],
[{r:[["*This is Ana. **Her** brother is an artist.*","Duas frases."],["*This is Ana, **whose** brother is an artist.*","Uma frase só."],["*He was late, **which** was rude.*","“O que” fala da frase inteira."]]},
 {q:["d1","Na segunda frase, *whose* ocupou o lugar de qual palavra?",["*her*","*Ana*"],0,"*Whose* já diz de quem é. Por isso não sobra *her* nem *his*."]},
 {q:["d2","Na terceira frase, o que foi falta de educação?",["Ele","Ele chegar atrasado"],1,"*Which*, depois da vírgula, fala de tudo o que veio antes."]}],
[{t:"Quatro jeitos de juntar duas frases em uma."},
 {h:"De quem é: whose"},{r:[["O homem **cujo** carro quebrou","*The man **whose** car broke down*"],["**De quem** é esta bolsa?","***Whose** bag is this?*"]]},
 {h:"“O que”, da frase inteira: vírgula + which"},{r:[["Ele lavou a louça, **o que** me deixou feliz","*He washed the dishes, **which** made me happy.*"]]},
 {h:"Com quem, de que, em que: a palavrinha vai para o fim"},{r:[["O homem **com quem** eu falei","*The man I talked **to***"],["O filme **de que** eu te falei","*The movie I told you **about***"]]},
 {h:"Lugar, dia e motivo"},{r:[["A loja **onde**… O dia **em que**… O motivo **pelo qual**…","*The store **where**… The day **when**… The reason **why**…*"]]}],
[{r:[["*a friend **whose** brother is an artist*","Não *a friend who his brother is an artist*.","*Whose* já tem o “dele” dentro."],["*The man **whose car** broke down*","Não *the man whose the car broke down*.","Depois de *whose*, o nome vem direto, sem *the*."],["*He was late, **which** was rude.*","Não *He was late, what was rude*.","“O que”, depois da vírgula, é *which*."],["*The man I talked **to***","Não *the man with who I talked*.","Em inglês do dia a dia, *to*, *with* e *about* ficam no fim."]]}],
[],
[{r:[["cujo, cuja, de quem","*whose* + nome, sem *the*"],["…, o que…","vírgula + *which*"],["com quem, de que, em que","*to*, *with*, *about*, *in* no fim"],["o dia em que, o motivo pelo qual","*the day **when**, the reason **why***"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"whose",q:"“A mulher cujo filho está doente…” Complete:",f:"The woman ___ son is sick is my neighbor.",o:["who","that her","whose"],a:2,why:"“Cujo” é *whose*. Ele já diz de quem é o filho."},
{p:"whose",q:"“De quem é este casaco?” Qual está certa?",f:"",o:["Whose coat is this?","Who is this coat?","Of who is this coat?"],a:0,why:"“De quem” é *whose*, e vem primeiro."},
{p:"whichcomma",q:"“Ela me ligou, o que me surpreendeu.” Complete:",f:"She called me, ___ surprised me.",o:["what","which","that"],a:1,why:"“O que”, falando da frase inteira, é *which* depois da vírgula."},
{p:"prepend",q:"“O homem com quem eu trabalho” é…",f:"",o:["the man with who I work","the man I work with","the man I work"],a:1,why:"A palavrinha *with* vai para o fim."},
{p:"prepend",q:"Complete:",f:"This is the movie I told you ___.",o:["about","of it","for"],a:0,why:"“Falar de um filme para alguém” é *tell someone about a movie*, e *about* fica no fim."},
{p:"w:kind",q:"Complete com “gentil”:",f:"Thank you! You are very ___.",o:["polite of","rude","kind"],a:2,why:"*Kind* é quem trata bem os outros."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
whose|Eu conheço um homem cujo filho é piloto.|piloto = pilot|I know a man whose son is a pilot.
whose|De quem é este livro?||{Whose book is this|Whose is this book|Who does this book belong to}?
whose|A menina cujo gato sumiu está triste.|sumir = disappear|The girl whose cat {{has |}disappeared|went missing|has gone missing} is sad.
whose|Ela tem um vizinho cujas filhas são gêmeas.|filhas = daughters|She has a neighbor whose daughters are twins.
whichcomma|Ele esqueceu o meu aniversário, o que me deixou triste.|deixar, aqui = make|He forgot my birthday, which made me sad.
whichcomma|Ela sempre chega cedo, o que é bom.|chegar = arrive|She always {arrives|gets here|gets there|comes} early, which is good.
whichcomma|O trem atrasou, o que é normal.|atrasar, aqui = be late|The train was {late|delayed}, which is normal.
whichcomma|Ele não ligou, o que foi estranho.|estranho, aqui = strange|He did not call, which was {strange|weird|odd}.
prepend|A mulher com quem eu trabalho é do Peru.||The woman {|that|who|whom} I work with is from Peru.
prepend|Esta é a música de que eu te falei.|música, aqui = song; falar, aqui = tell|This is the song {|that|which} I told you about.
prepend|A casa em que eles moram é velha.|termine a primeira parte com in|The house {{|that|which} they live in|where they live} is old.
prepend|O ônibus que eu estou esperando está atrasado.|esperar = wait for; atrasado = late|The bus {|that|which} I am waiting for is late.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|whose|De quem é este casaco?|Whose coat is this?|Who’s cold in this?|Who cut this?|*Whose* e *who’s* soam iguais: “ruz”. O que vem depois é que diz qual é.
L|Eu tenho uma amiga cujo pai é médico.||I have a friend whose father is a doctor.#*Whose* soa “ruz”, com “z” no fim.
L|O homem com quem eu falei era educado.|falar com = talk to|The man I talked to was polite.#*Talked to*: os dois sons de *t* viram um só, “tóktu”.
H|whichcomma|Ele chegou cedo, o que foi bom.|He came early, which was good.|He came early, but it was good.|He came early, so it was good.|*Which* vem logo depois de uma pausa curta, e fala da frase inteira.
L|Este é o livro de que eu te falei.|falar, aqui = tell|This is the book I told you about.#*Told you* vira “tôldiu”, e *about* ganha força no fim.
L|A minha sobrinha é muito honesta.||My niece is very honest.#*Honest* perde o *h*: “ónest”.
H|w:couple|O casal é gentil.|The couple is kind.|The copper is kind.|The cup is mine.|*Couple* soa “câpol”, com a boca quase fechada no fim.
L|Não fale com estranhos.||Do not talk to strangers.#*Strangers* soa “strêindjers”, com o som de “dj”.
H|w:rude|Ela foi grossa comigo.|She was rude to me.|She was rooted to me.|She was good to me.|*Rude* tem o “u” comprido, e o *r* é aquele enrolado, de “porta” no interior.
L|Eles se comportaram bem.|comportar-se = behave|They behaved well.#*Behaved* soa “birrêivd”, com o *-d* bem leve.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Name on the Wall",art:"namewall",news:[["actress","atriz"],["behind","atrás de"],["quietly","baixinho"]],
G:{reporter:["reporter","repórter"],clara:["Clara","nome da repórter"],"clara's":["Clara's","de Clara"],elena:["Elena Reis","nome da atriz"],reis:["Elena Reis","nome da atriz"],famous:["famous","famoso"],reason:["reason","motivo"],alba:["Alba","nome de mulher"],theater:["theater","teatro"],stage:["stage","palco"],wall:["wall","parede"],came:["come","vir"],names:["name","nome"],written:["write","escrever"],said:["say","dizer"],asked:["ask","perguntar"],read:["read","ler"],pointed:["point","apontar"],stopped:["stop","parar"],looked:["look","olhar"],worked:["work","trabalhar"],knew:["know","saber, conhecer"],told:["tell","contar"],whispered:["whisper","cochichar"],everyone:["everyone","todo mundo"],smiled:["smile","sorrir"],eyes:["eye","olho"],there:["there","lá"],been:["be","ser, estar"]},
text:[
[["The reporter, whose name was Clara, came the next day.","A repórter, cujo nome era Clara, veio no dia seguinte."],["She was polite to everyone, which Alba liked.","Ela foi educada com todo mundo, o que agradou a Alba."],["“Show me the place where it all started,” Clara said.","“Me mostrem o lugar onde tudo começou”, disse Clara."]],
[["Alba took them behind the stage.","Alba levou todos para trás do palco."],["There was a wall where every artist had written their name.","Havia uma parede onde cada artista tinha escrito o seu nome."],["“These are the people I worked with,” Alba said.","“Estas são as pessoas com quem eu trabalhei”, disse Alba."],["“Some of them were very kind, and some were very lazy!”","“Alguns eram muito gentis, e alguns eram muito preguiçosos!”"]],
[["Clara read the names, and then she stopped.","Clara leu os nomes, e então parou."],["“Who is Elena Reis?” she asked quietly.","“Quem é Elena Reis?”, ela perguntou baixinho."],["“An actress whose voice was famous,” said Alba.","“Uma atriz cuja voz era famosa”, disse Alba."],["“She was the kindest person I knew.","“Era a pessoa mais gentil que eu conhecia."],["She left when the theater closed, and I never knew the reason why.”","Ela foi embora quando o teatro fechou, e eu nunca soube o motivo.”"]],
[["Clara’s eyes were wet.","Os olhos de Clara estavam molhados."],["“She was my grandmother,” she whispered.","“Ela era minha avó”, ela cochichou."],["“She never told us about this place, which is very strange.”","“Ela nunca nos contou sobre este lugar, o que é muito estranho.”"]]],
ask:[
{q:"Who is Clara?",o:["The reporter who came to the theater.","An old friend of Alba.","An actress."],p:"whose",why:"*The reporter, whose name was Clara, came the next day.*"},
{q:"What was on the wall?",o:["The names of the artists.","Old costumes.","A map of the village."],p:"w:artist",why:"*There was a wall where every artist had written their name.*"},
{q:"Why was Clara surprised?",o:["Her grandmother’s name was there.","Alba was rude to her.","The wall was wet."],p:"whose",why:"Ela lê o nome de Elena Reis e diz: *She was my grandmother.*"}],
write:{q:"Who was Elena Reis?",start:"She was an actress",pt:"Ela era uma atriz cuja voz era famosa.",nota:"",en:"{She|Elena|Elena Reis} was {an|the} actress whose voice was {|very }famous."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"16",title:"Cujo, com quem, o que",sub:"whose, which, the man I talked to",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
