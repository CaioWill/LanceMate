/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 45: 25 expressões, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O casamento custou os olhos da cara.||The wedding cost {|us |me |them }an arm and a leg.
A|A minha irmã deu com a língua nos dentes.||My sister {spilled|has spilled} the beans.
A|Ele amarelou na última hora.|na última hora = at the last minute|He got cold feet at the last {minute|moment}.
A|Nós não concordamos sobre dinheiro.|use a expressão com eye|We do not see eye to eye {on|about|over} money.
A|Você está me zoando?|use a expressão com leg|Are you pulling my leg?
A|Não enrole.|fazer rodeios, não ir direto ao ponto|{Do not|Never} beat {around|about} the bush.
A|Ela acertou em cheio.|disse exatamente o que era|She hit the nail on the head.
A|Vamos encerrar por hoje.|parar de trabalhar|Let us call it a day.
A|Decorar quarenta nomes não é exatamente moleza.|decorar = learn by heart; não é exatamente = is not exactly|{Learning|Knowing} forty names by heart is not exactly a piece of cake.
A|O hotel não é exatamente barato; ele custa os olhos da cara.|não é exatamente = is not exactly|The hotel is not exactly cheap; it costs an arm and a leg.
A|Eles não são exatamente amigos; raramente concordam.|não são exatamente = are not exactly; concordar: a expressão com eye|They are not exactly friends; they {rarely|seldom} see eye to eye.
A|Não foi exatamente uma surpresa; ele vive em maus lençóis.|não foi exatamente = was not exactly; vive = is always|It was not exactly a surprise; he is {always|constantly} in hot water.
A|Não foi exatamente um sucesso, mas quebrou o gelo.|não foi exatamente = was not exactly|It was not exactly a success, but it broke the ice.
A|Ela não está exatamente doente, só meio indisposta.|não está exatamente = is not exactly; meio indisposta: a expressão com weather|She is not exactly {sick|ill}, {just|only} {|a little |a bit }under the weather.
A|Nem me fale! Essa foi a gota d’água.|nem me fale, concordando = tell me about it|Tell me about it! {That|It|This} was the {last|final} straw.
A|Até parece! Ele liga uma vez na vida e outra na morte.|até parece, sem acreditar = yeah, right|Yeah, right! He {calls|phones} once in a blue moon.
A|Nem me fale! É mais fácil falar do que fazer.|nem me fale, concordando = tell me about it|{Tell me about it! {It is|That is} easier said than done|Tell me about it! Easier said than done}.
A|Até parece! Isso não é moleza.|até parece, sem acreditar = yeah, right|Yeah, right! {That|This|It} is {not a|no} piece of cake.
A|Era só o que faltava! O chefe apareceu do nada.|era só o que faltava = that’s all I need; aparecer = show up|That is all I need! The boss {showed|turned} up out of the blue.
A|Era só o que faltava! Eu estou meio indisposto.|era só o que faltava = that’s all I need; meio indisposto: a expressão com weather|That is all I need! I am {|feeling }under the weather.
B|Eu ainda estou em cima do muro.||I am still {on the fence|sitting on the fence}.
B|Foi um mal que veio para o bem.||It was a blessing in disguise.
B|A prova foi moleza.||The {test|exam} was a piece of cake.
B|Esse nome te soa familiar?|use a expressão com bell|Does {that|this} name ring a bell?
B|Fique de olho na sopa.||Keep an eye on {the|that} soup.
B|Pense duas vezes.||Think twice.
B|Você sabe a música de cor?|de cor, na memória|Do you know the song by heart?
B|Nós temos de encarar.|fazer logo o que é ruim|We {have to|must|need to|have got to} bite the bullet.
B|Ela sempre vai além.|faz mais do que pedem|She always goes the extra mile.
B|A longo prazo, vale a pena.||{In the long run, it is worth it|It is worth it in the long run}.
B|Quem vai quebrar o gelo?||Who {is going to|will} break the ice?
B|Eu estou em maus lençóis.||I am in {{|a lot of |deep }hot water|{|big |deep |serious }trouble}.
B|Isso é mais fácil de falar do que de fazer.||{That|This|It} is easier said than done.
B|Ele ligou do nada.|sem ninguém esperar|He {called|phoned} out of the blue.
B|Essa foi a gota d’água?||Was {that|it} the {last|final} straw?
B|Nós saímos uma vez na vida e outra na morte.|sair, passear = go out|We go out once in a blue moon.
B|Não amarele agora!||Do not get cold feet now!
B|Quem deu com a língua nos dentes?||Who spilled the beans?
B|Você está em cima do muro?||Are you {|sitting }on the fence?
B|Por que você não encerra por hoje?|encerrar o trabalho|Why do {you not|not you} call it a day?
C|A longo prazo, perder o emprego foi um mal que veio para o bem.||In the long run, losing {my|the} job was a blessing in disguise.
C|Fique de olho nele; ele vive me zoando.|vive fazendo = is always doing|Keep an eye on him; he is always {pulling my leg|teasing me|making fun of me}.
C|Pare de enrolar: quem deu com a língua nos dentes?||{Stop|Quit} beating {around|about} the bush: who spilled the beans?
C|Pense duas vezes; isso vai custar os olhos da cara.||Think twice; {it|this|that} {will|is going to} cost {|you |us }an arm and a leg.
C|Ela encarou e aprendeu tudo de cor.|encarar: a expressão com bullet|She bit the bullet and learned {everything|it all} by heart.
C|O seu nome me soa familiar, mas o seu rosto não.|use a expressão com bell|Your name rings a bell, but your face does not.
C|Você acertou em cheio: ele amarelou.||You hit the nail on the head: he got cold feet.
C|Eu estava em cima do muro, mas o vendedor foi além.|ir além: a expressão com mile|I was on the fence, but the {salesman|seller|salesperson} went the extra mile.
C|Esta é a gota d’água; vamos encerrar por hoje.||This is the {last|final} straw; let us call it a day.
C|Ela está meio indisposta; fique de olho na febre.|use a expressão com weather|She is {|feeling |a little |a bit }under the weather; keep an eye on {the|her} fever.
C|Nós concordamos uma vez na vida e outra na morte.|concordar: a expressão com eye|{We see eye to eye once in a blue moon|Once in a blue moon, we see eye to eye}.
C|A chuva foi um mal que veio para o bem?||Was the rain a blessing in disguise?
C|Do nada, ela quebrou o gelo com uma piada.|sem ninguém esperar|Out of the blue, she broke the ice {with|by telling} a joke.
C|Por que você está enrolando?|fazendo rodeios|Why are you beating {around|about} the bush?
C|Vale a pena ir além, a longo prazo?|valer a pena = be worth|{Is it worth going the extra mile in the long run|In the long run, is it worth going the extra mile}?
C|Pensar duas vezes é mais fácil de falar do que de fazer.||Thinking twice is easier said than done.
C|Eu não estou te zoando.|use a expressão com leg|I am not pulling your leg.
C|Encare, ou você vai ficar em maus lençóis.|encarar: a expressão com bullet|Bite the bullet, or you will {be|end up|get} in hot water.
C|Foi a minha avó que acertou em cheio.|comece com It|It was my {grandmother|grandma} {who|that} hit the nail on the head.
C|Esse endereço não me soa familiar.|use a expressão com bell|{That|This} address does not ring {a bell|any bells}.
D|Se eu não tivesse amarelado, nós estaríamos casados hoje.||If I had not {{gotten|had} cold feet|chickened out}, {we would be married {today|now}|today we would be married}.
D|Eu queria não ter dado com a língua nos dentes.|queria, aqui = I wish|I wish {|that }I had not spilled the beans.
D|Ela só podia estar me zoando.|certeza sobre o passado: must; zoar: a expressão com leg|She must have been pulling my leg.
D|Nunca nós concordamos em nada.|comece com Never; concordar: a expressão com eye|Never have we seen eye to eye {on|about} anything.
D|Embora fosse caro, nós encaramos.|encarar: a expressão com bullet|{Although|Even though|Though} it was expensive, we bit the bullet.
D|O poema que ela sabe de cor tem cem linhas.|poema = poem|The poem {|that |which }she knows by heart has {a|one} hundred lines.
D|Apesar de estar meio indisposto, ele foi trabalhar.|apesar de = despite; a expressão com weather|{Despite|In spite of} {being|feeling} {|a little |a bit }under the weather, he went to work.
D|É provável que isto custe os olhos da cara.|comece com This|This is likely to cost {|us |you |me }an arm and a leg.
D|Se você não parar de enrolar, eu vou embora.|enrolar, fazer rodeios|If you do not {stop|quit} beating {around|about} the bush, I {will leave|am leaving|am going to leave|will go}.
D|Ser demitida foi um mal que veio para o bem.|ser demitida = being fired|{Being|Getting} fired was a blessing in disguise.
D|Tendo quebrado o gelo, ela contou a verdade.|comece com Having|Having broken the ice, she told the truth.
D|Me pediram para ficar de olho nas malas.|comece com I|I was asked to keep an eye on the {suitcases|bags|luggage}.
D|Embora ela tenha ido além, ninguém notou.|ir além: a expressão com mile|{Although|Even though|Though} she {went|had gone} the extra mile, {nobody|no one} noticed.
D|Eu teria pensado duas vezes antes de assinar.||I would have thought twice before {signing|signing it|I signed}.
D|O que ele disse foi a gota d’água.||What he said was the {last|final} straw.
D|Você deve ter acertado em cheio, porque ela ficou vermelha.|certeza sobre o passado: must; ficar vermelha = turn red|You must have hit the nail on the head, because she turned red.
D|Já está na hora de nós encerrarmos por hoje.|já está na hora = it is time|It is {|about |high }time we called it a day.
D|Ele perguntou se o nome me soava familiar.|use a expressão com bell|He asked {|me }{if|whether} the name rang a bell.
D|A longo prazo, ela vai ter economizado uma fortuna.|economizar = save|{In the long run, she will have saved a fortune|She will have saved a fortune in the long run}.
D|O cara que apareceu do nada era o meu irmão.|cara = guy; aparecer = show up|The {guy|man} {who|that} {showed|turned} up out of the blue was my brother.
E|Para ser sincero, eu continuo em cima do muro.|para ser sincero = to be honest|To be honest, I am still {on the fence|sitting on the fence}.
E|Moleza!||{Piece|A piece|It is a piece} of cake!
E|Uma vez na vida e outra na morte.|quase nunca|Once in a blue moon.
E|Você ficou em maus lençóis por minha causa?|por causa de = because of|{Did you get|Were you|Did you end up} in hot water because of me?
E|Falar é fácil!|é mais fácil falar do que fazer|Easier said than done!
E|Arrase no palco!|desejo de sorte antes de um show: quebre uma perna|Break a leg!
E|Que mundo pequeno!||{What a small|It is a small|Small} world!
E|Antes tarde do que nunca.||Better late than never.
E|Longe dos olhos, longe do coração.|diga fora da vista, fora da mente; vista = sight|Out of sight, out of mind.
E|Eu matei dois coelhos com uma cajadada só.|diga dois pássaros com uma pedra; matar = kill|I killed two birds with one stone.
E|Não chore sobre o leite derramado.|derramado = spilled|{Do not cry|There is no use crying|It is no use crying} over {spilled|spilt} milk.
E|A grama do vizinho é sempre mais verde.|diga do outro lado = on the other side; grama = grass|The grass is always greener on the other side{| of the fence}.
E|O que deu em você?|que bicho te mordeu?|What {has gotten|got} into you?
E|Eu estou brincando, claro.|claro = of course|I am {just |only |}{kidding|joking}, of course.
E|Isso foi ironia?|a pessoa estava sendo irônica|{Was that {ironic|irony|sarcastic}|{Were|Are} you being {ironic|sarcastic}}?
E|Que ótimo, mais uma reunião.|ironia; mais uma = another|{Great|Oh great|Wonderful|Perfect}, {another|one more} meeting.
E|Obrigado por nada.|ironia|{Thanks|Thank you} for nothing.
E|Grande coisa!|ironia = big deal|Big deal!
E|Como se eu me importasse!|como se = as if; importar-se = care|{As if|Like} I {cared|care}!
E|Eu não entendi a piada.|entender uma piada = get|I did not {get|understand} {the joke|it}.
`;

/* ---------- palavras ---------- */
const W=[
["on-the-fence","em cima do muro, indeciso","still on the fence",/\bon the fence\b/,"*Fence* é cerca: em inglês, a pessoa fica na cerca.","indeciso".split("|")],
["blessing-in-disguise","um mal que vem para o bem","It was a blessing in disguise.",/\bblessings? in disguise\b/,"Uma bênção fantasiada de problema."],
["piece-of-cake","moleza, muito fácil","It’s a piece of cake.",/\bpiece of cake\b/,"Um pedaço de bolo: fácil de engolir.","muito fácil|mamão com açúcar".split("|")],
["once-in-a-blue-moon","uma vez na vida e outra na morte","It rains once in a blue moon.",/\bonce in a blue moon\b/,"Lua azul quase não existe.","quase nunca|raramente".split("|")],
["cost-an-arm-and-a-leg","custar os olhos da cara","It cost an arm and a leg.",/\bcosts? ((me|you|us|him|her|them) |\{[^}]*\})?an arm and a leg\b/,"Em inglês, custa um braço e uma perna.","custar uma fortuna|muito caro".split("|")],
["hit-the-nail-on-the-head","acertar em cheio","You hit the nail on the head.",/\bhit(s|ting)? the nail on the head\b/,"Bater na cabeça do prego.","acertar na mosca".split("|")],
["under-the-weather","meio indisposto, meio doente","feel under the weather",/\bunder the weather\b/,"","adoentado|indisposto".split("|")],
["spill-the-beans","dar com a língua nos dentes","Who spilled the beans?",/\bspill(s|ed|ing)? the beans\b/,"Derramar os feijões: contar o segredo.","contar o segredo".split("|")],
["break-the-ice","quebrar o gelo","a joke to break the ice",/\b(break(s|ing)?|broke|broken) the ice\b/,"Esta é igual nas duas línguas."],
["last-straw","a gota d’água","That was the last straw!",/(\blast|\{last\|final\}) straw\b/,"A última palha nas costas do camelo.","gota d'água|gota dágua|gota de água".split("|")],
["bite-the-bullet","encarar, fazer logo o que é ruim","bite the bullet and pay",/\b(bit(e|es|ing|ten)?) the bullet\b/,"Morder a bala.","aguentar firme|engolir o sapo".split("|")],
["call-it-a-day","encerrar por hoje","Let’s call it a day.",/\bcall(s|ed|ing)? it a day\b/,"","parar por hoje".split("|")],
["beat-around-the-bush","enrolar, fazer rodeios","Stop beating around the bush.",/\bbeat(s|ing|en)? (around|about|\{around\|about\}) the bush\b/,"Bater em volta da moita.","fazer rodeios|dar voltas".split("|")],
["in-hot-water","em maus lençóis, encrencado","He’s in hot water again.",/\bin hot water\b/,"","encrencado|numa fria".split("|")],
["out-of-the-blue","do nada, sem aviso","She called out of the blue.",/\bout of the blue\b/,"Como um raio num céu azul.","de repente".split("|")],
["see-eye-to-eye","concordar, pensar igual","We don’t see eye to eye.",/\b(see(s|ing|n)?|saw) eye to eye\b/,"Quase sempre no “não”: *We **don’t** see eye to eye*.","concordar com|se entender".split("|")],
["pull-my-leg","me zoar, brincar comigo","Are you pulling my leg?",/\bpull(s|ed|ing)? (my|your|his|her|our|their) legs?\b/,"Muda a pessoa: *pull **his** leg*.","zoar|tirar sarro".split("|")],
["get-cold-feet","amarelar, perder a coragem","get cold feet before the wedding",/\b(get(s|ting)?|got|gotten|have|had) cold feet\b/,"Ficar com os pés frios.","dar para trás".split("|")],
["keep-an-eye-on","ficar de olho em","keep an eye on the kids",/\b(keep(s|ing)?|kept) an eye on\b/,"Um olho só: ***an** eye*.","vigiar".split("|")],
["ring-a-bell","soar familiar","That name rings a bell.",/\b(ring(s|ing)?|rang|rung) a bell\b/,"Tocar um sininho na memória.","lembrar alguma coisa".split("|")],
["go-the-extra-mile","ir além, fazer mais que o pedido","She goes the extra mile.",/\b(go(es|ing)?|went|gone) the extra mile\b/,"Andar uma milha a mais.","se esforçar mais".split("|")],
["think-twice","pensar duas vezes","think twice before signing",/\b(think(s|ing)?|thought) twice\b/,"*Twice* é “duas vezes”, em uma palavra."],
["by-heart","de cor","learn a poem by heart",/\bby heart\b/,"Pelo coração.","de memória".split("|")],
["in-the-long-run","a longo prazo","cheaper in the long run",/\bin the long run\b/,"","no fim das contas".split("|")],
["easier-said-than-done","mais fácil falar do que fazer","That’s easier said than done.",/\beasier said than done\b/,"","falar é fácil".split("|")]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","*The repair cost an arm and a leg.* O que aconteceu?",["O conserto foi caríssimo.","Alguém se machucou no conserto."],0,"Em português, custaria os olhos da cara. Errar neste passo não conta."]}],
[{t:"A imagem muda, a ideia é a mesma:"},{r:[["custar os olhos da cara","*cost **an arm and a leg***"],["em cima do muro","***on the fence***"],["do nada","***out of the blue***"],["a gota d’água","***the last straw***"]]},
 {q:["d1","*He’s on the fence about the job.* Ele já decidiu?",["Sim, aceitou.","Ainda não."],1,"*On the fence* é “em cima do muro”."]}],
[{h:"O que muda dentro da expressão"},{r:[["o verbo","*He **spilled** the beans. She **is pulling** my leg.*"],["a pessoa","*pull **my** leg, pull **his** leg*"],["o resto","não muda nunca: *beans* no plural, *leg* no singular"]]},
 {h:"Ironia"},{r:[["não é exatamente","*It’s **not exactly** cheap.* (é caro)"],["nem me fale","***Tell me about it!***"],["até parece","***Yeah, right!***"],["era só o que faltava","***That’s all I need!***"]]},
 {h:"Quando não usar"},{r:[["com quem está aprendendo","Diga a ideia simples: *It was very expensive.*"],["em texto formal","*The cost was high*, e não *an arm and a leg*."]]}],
[{r:[["*It cost **an arm and a leg**.*","Não *It cost the eyes of the face*.","A imagem do português não existe em inglês."],["*He spilled **the beans**.*","Não *He spilled the bean*.","A expressão é uma peça só. Só o verbo muda de tempo."],["*It’s **not exactly** easy.*","Não *It’s exactly not easy*.","*Not* vem antes de *exactly*. É um jeito leve de dizer que é difícil."],["***Tell me about it!***","Não *Don’t even tell me!*","Aqui ninguém quer que você conte. É “concordo, eu sei bem”."]]}],
[],
[{r:[["muda só o verbo","*spill the beans → **spilled** the beans*"],["ironia leve","*not exactly cheap*"],["respostas prontas","*Tell me about it! Yeah, right! That’s all I need!*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"idiomfix",q:"“Ela deu com a língua nos dentes.” Complete:",f:"She ___.",o:["spilled the bean","spilled the beans","hit the teeth"],a:1,why:"O verbo vai para o passado, e *the beans* não muda."},
{p:"idiomfix",q:"“Ele está zoando a irmã.” Complete:",f:"He is pulling ___.",o:["her leg","my leg","her legs off"],a:0,why:"A pessoa muda: a perna é *her leg*."},
{p:"notexactly",q:"“O filme não foi exatamente curto.” Complete:",f:"The movie was ___ short.",o:["exactly no","no exactly","not exactly"],a:2,why:"*Not exactly* vem antes da palavra: foi longo, e com ironia."},
{p:"tellme",q:"— *Mondays are terrible.* — “Nem me fale!” Complete:",f:"___",o:["Tell me about it!","Do not tell me!","Tell me something!"],a:0,why:"*Tell me about it!* é concordar com quem reclama."},
{p:"tellme",q:"— *I will call you every day.* — “Até parece!” Complete:",f:"___",o:["You are right!","Right now!","Yeah, right!"],a:2,why:"*Yeah, right!* mostra que você não acreditou."},
{p:"idiomfix",q:"Num relatório para um cliente, qual combina?",f:"",o:["It cost an arm and a leg.","The cost was very high.","It was a piece of cake, dude."],a:1,why:"Expressões são para a conversa. No texto formal, diga a ideia direto."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
idiomfix|Os meus sapatos custaram os olhos da cara.||My shoes cost {|me }an arm and a leg.
idiomfix|O noivo amarelou.|noivo = groom|The groom got cold feet.
idiomfix|Eles estavam zoando o irmão mais novo.|mais novo, entre irmãos = little|They were pulling their {little|younger} brother’s leg.
idiomfix|Isso te soou familiar?|use a expressão com bell|Did {that|this|it} ring a bell?
notexactly|O chefe não é exatamente paciente.|não é exatamente = is not exactly|The boss is not exactly patient.
notexactly|Isso não é exatamente uma boa notícia.|não é exatamente = is not exactly|{That|This|It} is not exactly good news.
notexactly|Eu não fiquei exatamente feliz.|não fiquei exatamente = was not exactly|I was not exactly happy.
notexactly|Os trens não são exatamente rápidos aqui.|não são exatamente = are not exactly|{|The }trains are not exactly fast here.
tellme|Nem me fale! Eu odeio segundas-feiras.|nem me fale, concordando = tell me about it|Tell me about it! I hate Mondays.
tellme|Até parece! Você nunca acorda cedo.|até parece, sem acreditar = yeah, right|Yeah, right! You never {wake|get} up early.
tellme|Era só o que faltava! Acabou o café.|era só o que faltava = that’s all I need; acabou = we are out of|That is all I need! {We are out of coffee|We ran out of coffee|We have run out of coffee|There is no {more coffee|coffee left}}.
tellme|Nem me fale! O meu vizinho é pior.|nem me fale, concordando = tell me about it|Tell me about it! My neighbor is worse.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|idiomfix|Ele amarelou.|He got cold feet.|He has got gold feet.|His coat fits.|*Got cold* se junta e os sons quase somem: “gócôul-fíit”.
L|O número te soa familiar?|use a expressão com bell|Does the number ring a bell?#*Ring a bell* corre junto: “ringâbél”.
T|w:on-the-fence|O meu irmão está em cima do muro há oito meses. Ele tem uma oferta de emprego em outra cidade e fez uma lista: de um lado, as vantagens; do outro, as desvantagens. As duas listas têm onze itens. Ontem eu pedi para ver. Do lado das vantagens, o número onze era “sair de casa”. Do lado das desvantagens, o número onze era “deixar a mãe”. Eu falei com a mamãe. Ela já comprou as malas.|My brother has been on the fence for eight months. He has a job offer in another city, and he made a list, with the good things on one side and the bad things on the other. Both sides have eleven items. Yesterday, I asked to see it. The last good thing was “leaving home,” and the last bad thing was “leaving Mom.” So I talked to Mom. She has already bought the suitcases.|What does the mother think?|It is time for him to go.|He should stay with her.|She has not heard about the job.|A mãe já comprou as malas: por ela, ele pode ir.
L|Pense duas vezes antes de responder.||Think twice before {answering|you answer|replying|you reply|responding|you respond}.#*Twice* termina em “s”: “tuáis”.
T|notexactly|Bem-vindos ao nosso passeio. O castelo não é exatamente antigo. Ele foi construído em 1987 por um dentista rico que adorava filmes. O fantasma também não é exatamente real; o nome dele é Pedro, e ele trabalha de quinta a domingo. Mas a vista é verdadeira, e os bolos da cozinha são os melhores da região. Se vocês ouvirem um grito na torre, não se preocupem. Pedro tem medo de aranha.|Welcome to our tour. The castle is not exactly ancient. It was built in 1987 by a rich dentist who loved movies. The ghost is not exactly real either; his name is Pedro, and he works from Thursday to Sunday. But the view is real, and the cakes from the kitchen are the best in the region. If you hear a scream in the tower, do not worry. Pedro is afraid of spiders.|What does the guide admit about the castle?|It is not as old as it looks.|It is dangerous at night.|It is closed on Thursdays.|*Not exactly ancient* é ironia: foi construído em 1987.
H|tellme|Nem me fale!|Tell me about it!|Tell me a bit of it!|Don’t tell me about it!|A força vai no *me* e no *bout*: “tél MI abÁUrit”.
T|w:blessing-in-disguise|No dia da minha entrevista, eu entrei no ônibus errado. Quando notei, já estava do outro lado da cidade, na chuva, sem guarda-chuva. Eu entrei numa loja de consertos para esperar. O dono estava gritando com um computador. Eu sentei e consertei em dez minutos. Ele me perguntou quanto eu queria ganhar por mês. Isso foi há seis anos. Hoje a loja é metade minha, e eu ainda não sei pegar ônibus.|On the day of my interview, I got on the wrong bus. By the time I noticed, I was on the other side of the city, in the rain, without an umbrella. I went into a repair shop to wait. The owner was shouting at a computer. I sat down and fixed it in ten minutes. He asked me how much I wanted to make a month. That was six years ago. Today, half of the shop is mine, and I still cannot take the bus.|Why was the wrong bus a good thing?|It led to a better job.|It arrived earlier than the right one.|The interview was on that side of the city.|Pegou o ônibus errado, consertou um computador e acabou dono de metade da loja.
L|Falar é fácil.|é mais fácil falar do que fazer; comece com That|That is easier said than done.#*Said than done* sai junto: “séddəndân”.
T|w:beat-around-the-bush|Eu não vou enrolar. O bolo de aniversário da vovó caiu no chão. A parte de cima está boa. A parte de baixo tem um pouco de cachorro. Eu pensei em comprar outro, mas a padaria já fechou, e ela chega em vinte minutos. O meu plano é o seguinte: a gente corta a parte de baixo, põe muita vela e ninguém diz uma palavra. O cachorro já comeu a parte dele e parece feliz.|I will not beat around the bush. The birthday cake for Grandma fell on the floor. The top is fine. The bottom has a little dog on it. I thought about buying another one, but the bakery has already closed, and she arrives in twenty minutes. So here is my plan: we cut off the bottom, we put a lot of candles on it, and nobody says a word. The dog has already eaten his part, and he looks happy.|What does the speaker want to do?|Hide what happened to the cake.|Buy a new cake.|Tell Grandma the truth.|Cortar a parte de baixo, encher de vela e ninguém dizer nada.
L|Eu sei o número dela de cor.||I know her number by heart.#*By heart* se junta: “bairrárt”.
`;

/* ---------- ler ---------- */
const STORY={title:"The Interpreter",art:"s45",news:[["interpreter","intérprete"],["idioms","expressões"],["goats","cabras"],["mud","lama"],["elegant","elegante"],["sip","gole"],["proudly","com orgulho"]],
G:`lia=nome da intérprete|hale=sobrenome do comprador|mr=senhor|dona=dona (tratamento)|celeste=nome da dona da fábrica|texas=Texas|boston=Boston|portuguese=português|ma'am=senhora|ministers=minister:ministro|prepared=prepare:preparar|factory=fábrica|village=vila|four=quatro|hundred=cem|owner=dona|horse=cavalo|cut=cortar|small=pequeno|piece=pedaço|falling apart=fall apart:cair aos pedaços|falling=fall:cair|apart=em pedaços|opinion=opinião|war=guerra|admires=admire:admirar|nodded=nod:fazer que sim com a cabeça|compliment=elogio|worked=work:trabalhar|threw=throw:jogar|across=de um lado a outro de|stones=stone:pedra|caught=catch:pegar|place=lugar|field=campo|quite=bem|named=name:dizer (um preço)|price=preço|low=baixo|opportunity=oportunidade|single=único|chewing=chew:mastigar|cleaned=clean:limpar|offices=office:escritório|chair=cadeira|color=cor|wine=vinho|nervous=nervoso|milk=ordenhar, tirar leite|twice=duas vezes|half=metade|bothering=bother:incomodar|understood=understand:entender|alone=sozinha|crossing=cross:atravessar|covered=cover:cobrir|ready=pronto|flown=fly:voar|seventy-six=setenta e seis|blessing=bênção|disguise=disfarce|beat=bater|bush=moita|arm=braço|supposed=dever, ter de|either=também não|exactly=exatamente|moon=lua|mouth=boca|dear=querida|extra=a mais|mile=milha|eleven=onze|front=frente|sounded=sound:soar|noticed=notice:notar|sign=assinar|signed=sign:assinar|pointed=point:apontar`,
text:[
[["Lia had been an interpreter for nine years, and she had worked for ministers, doctors and one very angry singer. Nothing had prepared her for Mr. Hale.","Lia era intérprete havia nove anos e já tinha trabalhado para ministros, médicos e uma cantora muito brava. Nada a tinha preparado para o senhor Hale."],["He had flown from Texas to buy a cheese factory in a village of four hundred people, and he spoke almost only in idioms.","Ele tinha voado do Texas para comprar uma fábrica de queijo numa vila de quatrocentas pessoas, e falava quase só por expressões."]],
[["The owner, Dona Celeste, was seventy-six. She put bread, cheese and three glasses on the table, sat down and waited.","A dona, Dona Celeste, tinha setenta e seis anos. Ela pôs pão, queijo e três copos na mesa, sentou e esperou."],["“Let us break the ice!” said Mr. Hale. “My flight was late, but that was a blessing in disguise, because now I could eat a horse.”","“Vamos quebrar o gelo!”, disse o senhor Hale. “O meu voo atrasou, mas foi um mal que veio para o bem, porque agora eu comeria um boi.”"],["Lia looked at the old woman. “He says that he is happy to be here,” she said in Portuguese, “and that he would love some cheese.”","Lia olhou para a senhora. “Ele diz que está feliz de estar aqui”, ela disse em português, “e que adoraria um pouco de queijo.”"],["Dona Celeste cut him a very small piece.","Dona Celeste cortou para ele um pedaço bem pequeno."]],
[["“I will not beat around the bush,” he went on. “This place cost you an arm and a leg, and it is falling apart. You are in hot water, ma’am.”","“Eu não vou enrolar”, ele continuou. “Este lugar custou os olhos da cara, e está caindo aos pedaços. A senhora está em maus lençóis.”"],["Lia took a sip of water. An interpreter is not supposed to have an opinion, but she is not supposed to start a war either.","Lia tomou um gole de água. Uma intérprete não deve ter opinião, mas também não deve começar uma guerra."],["“He says that he admires your work,” she said, “and he knows that it has not been easy.”","“Ele diz que admira o seu trabalho”, ela disse, “e sabe que não foi fácil.”"]],
[["Dona Celeste nodded slowly. “Tell him that his shoes are very clean,” she said in Portuguese.","Dona Celeste fez que sim, devagar. “Diga a ele que os sapatos dele estão muito limpos”, ela disse em português."],["It was not exactly a compliment. In that village, clean shoes were for people who had never worked.","Não era exatamente um elogio. Naquela vila, sapato limpo era de quem nunca tinha trabalhado."],["“She says that you are very elegant,” said Lia. “Well, thank you!” said Mr. Hale, and he looked at his shoes proudly.","“Ela diz que o senhor é muito elegante”, disse Lia. “Ora, obrigado!”, disse o senhor Hale, e olhou para os sapatos com orgulho."]],
[["It went on like that for two hours. He threw idioms across the table like stones, and Lia caught them one by one and put flowers in their place.","Foi assim por duas horas. Ele jogava expressões por cima da mesa como pedras, e Lia pegava uma por uma e punha flores no lugar."],["When he said that he was on the fence about the goats, she had to think twice.","Quando ele disse que estava em cima da cerca sobre as cabras, ela teve de pensar duas vezes."],["Then he named a price. It was too low, and everybody at the table knew it.","Então ele disse um preço. Era baixo demais, e todos na mesa sabiam."],["“Tell her that an opportunity like this comes once in a blue moon,” he said.","“Diga a ela que uma oportunidade destas aparece uma vez na vida e outra na morte”, ele disse."],["Lia opened her mouth, and nothing came out. She could not find a single flower.","Lia abriu a boca, e não saiu nada. Ela não conseguiu achar uma única flor."]],
[["“You can rest, my dear,” said Dona Celeste. “You have gone the extra mile.”","“Pode descansar, minha querida”, disse Dona Celeste. “Você já foi além.”"],["She had said it in perfect English. Mr. Hale stopped chewing.","Ela tinha dito aquilo em inglês perfeito. O senhor Hale parou de mastigar."],["“I lived in Boston for eleven years,” she told him. “I cleaned offices at night, and I learned English from people who talked in front of me as if I were a chair.","“Eu morei em Boston por onze anos”, ela contou. “Eu limpava escritórios à noite, e aprendi inglês com gente que falava na minha frente como se eu fosse uma cadeira."],["This factory did not cost me an arm and a leg, Mr. Hale. It cost me eleven years.”","Esta fábrica não me custou os olhos da cara, senhor Hale. Ela me custou onze anos.”"]],
[["Nobody spoke. His face had turned the color of the wine.","Ninguém falou. O rosto dele tinha ficado da cor do vinho."],["“I am sorry,” he said at last, and for the first time that day, he sounded like a person. “I talk like that when I am nervous. I have never bought anything this big, and I do not know anything about cheese.”","“Me desculpe”, ele disse, por fim, e pela primeira vez naquele dia soou como uma pessoa. “Eu falo assim quando estou nervoso. Eu nunca comprei nada tão grande, e não sei nada de queijo.”"],["“I noticed,” said Dona Celeste, and she cut him another piece. This one was bigger.","“Eu notei”, disse Dona Celeste, e cortou outro pedaço para ele. Este era maior."]],
[["They did not sign anything that day. They signed four months later, after he had spent three weeks getting up at five to milk the goats.","Eles não assinaram nada naquele dia. Assinaram quatro meses depois, quando ele já tinha passado três semanas acordando às cinco para tirar leite das cabras."],["He bought half of the factory, at twice the price. She kept the other half, and the last word.","Ele comprou metade da fábrica, pelo dobro do preço. Ela ficou com a outra metade e com a última palavra."]],
[["On that day, Lia asked the question that had been bothering her. “If you understood everything, why did you not stop me?”","Naquele dia, Lia fez a pergunta que a incomodava. “Se a senhora entendia tudo, por que não me interrompeu?”"],["“Because his words told me what he wanted,” said Dona Celeste, “and yours told me that I was not alone.”","“Porque as palavras dele me diziam o que ele queria”, disse Dona Celeste, “e as suas me diziam que eu não estava sozinha.”"],["Then she pointed at Mr. Hale, who was crossing the field. His shoes were covered in mud. “Look at that,” she said proudly. “Now he is elegant.”","Depois ela apontou para o senhor Hale, que atravessava o campo. Os sapatos dele estavam cobertos de lama. “Olhe só”, ela disse com orgulho. “Agora ele está elegante.”"]]],
ask:[
{q:"What did Lia do with Mr. Hale’s words?",o:["She made them kinder.","She translated them exactly.","She refused to translate them."],p:"idiomfix",why:"*He threw idioms like stones, and Lia put flowers in their place.*"},
{q:"Why did Dona Celeste say that his shoes were clean?",o:["She thought that he had never really worked.","She liked elegant men.","She wanted him to take them off."],p:"notexactly",why:"*It was not exactly a compliment.* Sapato limpo, ali, era de quem não trabalhava."},
{q:"What surprised everybody at the table?",o:["Dona Celeste spoke perfect English.","Mr. Hale knew a lot about cheese.","Lia lost her voice."],p:"tellme",why:"*She had said it in perfect English.* Ela morou onze anos em Boston."}],
write:{q:"Mr. Hale’s price was too low. How could Dona Celeste say it with irony?",start:"Your price is not",pt:"O seu preço não é exatamente justo.",nota:"não é exatamente = is not exactly; justo = fair",en:"{Your price|The price|That|That price|Your offer} is not exactly {fair|generous|good|high}{|, Mr. Hale}."},
free:{pt:"Conte uma coisa que deu errado e acabou bem. Use pelo menos uma expressão da unidade e um pouco de ironia.",min:3,max:6,points:[["uma expressão da unidade"," (?:blessing in disguise|out of the blue|last straw|in hot water|cold feet|an arm and a leg|on the fence|the beans|piece of cake|the ice|the bullet|under the weather|blue moon|by heart|long run|said than done) ","It was a blessing in disguise."],["um pouco de ironia, com *not exactly*"," not exactly ","I was not exactly happy."],["o passado, para contar o que houve"," (?:was|were|had|went|got|lost|missed|found|met|came|did|made|took|said|told|bought) ","I missed my train."]],model:"Last winter, I missed my train and lost my phone on the same day. I was not exactly happy. Then, out of the blue, a woman called my wife and said that she had found the phone. She is our neighbor, and today she is our best friend. It was a blessing in disguise."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"spill/spilled/spilled/spilling bite/bit/bitten/biting beat/beat/beaten/beating pull ring/rang/rung/ringing",
find:{idiomfix:/ (?:an arm and a leg|the beans|cold feet|eye to eye|(?:my|your|his|her|their|brother's) legs?|the bush|the nail|it a day|a bell|the bullet|the ice|extra mile) /,notexactly:/ not exactly /,tellme:/ (?:tell me about it|yeah right|that is all i need|all i need) /},
rules:[
[/ (?:eyes? (?:of|from) (?:the |my |your )?(?:face|head)|the eyes) /,"idiomfix","A imagem muda: em inglês, custa ***an arm and a leg***.",/ an arm and a leg /],
[/ (?:legs?|one arm|the arm|my arm|arms) and (?:an? |the |my |one )?(?:legs?|arms?) | an arm and (?:the |my |one |an )?(?:leg|arm) /,"idiomfix","A expressão é ***an** arm and **a** leg*, nessa ordem.",/ an arm and a leg /,/ an arm and a leg /],
[/ (?:tongue|language|teeth|tooth) /,"idiomfix","A imagem muda: em inglês, a pessoa derrama os feijões, *spill **the beans***.",/ the beans /],
[/ (?:spill\w*|spilt) (?:the bean|beans|a bean|the secret|of beans) /,"idiomfix","A expressão é *spill **the beans***, sempre assim."],
[/ (?:yellow\w*|became yellow|got yellow|turned yellow) /,"idiomfix","“Amarelar” é ficar com os pés frios: *get **cold feet***.",/ cold feet /],
[/ (?:a |the )?cold (?:foot|foots|feets) | the cold feet | (?:frozen|cool) feet /,"idiomfix","A expressão é *get **cold feet***, sem *the* e no plural."],
[/ (?:see|sees|saw|seen) (?:eyes to eyes|eye by eye|eye in eye|eyes in eyes|eye for eye|eye to the eye|the eye to eye) /,"idiomfix","A expressão é *see **eye to eye***."],
[/ (?:pull|pulls|pulled|pulling) (?:the leg of me|me the leg|the my leg|my foot|my legs|me leg|on my leg|my hair) /,"idiomfix","A expressão é *pull **my leg***."],
[/ (?:beat|beating|beats) (?:around bush|the bush|in the bush|around the bushes|on the bush|around a bush|around of the bush) /,"idiomfix","A expressão é *beat **around the bush***."],
[/ (?:roll|rolling|wrap|wrapping|rolls) /,"idiomfix","“Enrolar”, aqui, é fazer rodeios: *beat around the bush*.",/ the bush /],
[/ hit (?:the nail in the head|the nail on head|the nail on its head|on the nail|in full|the head|nail on the head|the nail of the head|in the nail|it in full|in full|the mark) /,"idiomfix","A expressão é *hit **the nail on the head***."],
[/ (?:call|called|calls|calling) (?:the day|a day|it the day|it day|it for today|for today|to it a day) /,"idiomfix","A expressão é *call **it a day***."],
[/ (?:finish|end|close|stop) (?:for |by )?(?:today|the day) /,"idiomfix","Serve, mas a expressão desta unidade é *call **it a day***.",/ it a day /],
[/ (?:ring|rings|rang|rung) (?:the|my|an?y?|some)? ?bells? /,"idiomfix","A expressão é *ring **a bell***.",/ a bell /,/ a bell /],
[/ (?:sound|sounds|seem|seems|sounded) (?:to me |to you |me |you )?familiar /,"idiomfix","Certo, mas aqui treine a expressão: *ring **a bell***.",/ a bell /],
[/ (?:bite|bit|bitten|biting) (?:a bullet|bullet|the bullets|bullets) /,"idiomfix","A expressão é *bite **the bullet***."],
[/ (?:go|goes|went|gone|going) (?:extra mile|an extra mile|the extra miles|one extra mile|the mile extra|beyond|the more mile|the extra kilometer) /,"idiomfix","A expressão é *go **the extra mile***.",/ extra mile /],
[/ (?:break|broke|broken|breaking) (?:ice|an ice|the ices) /,"idiomfix","A expressão é *break **the ice***."],
[/ (?:bad sheets|bad bedsheets|evil sheets|sheets|the hot water|hot waters|a hot water) /,"w:in-hot-water","“Em maus lençóis” é ***in hot water***, sem *the*.",/ in hot water /],
[/ in trouble /,"w:in-hot-water","Certo, mas aqui treine a expressão: ***in hot water***.",/ in hot water /],
[/ (?:rarely|almost never|hardly ever|seldom) /,"w:once-in-a-blue-moon","Certo, mas aqui treine a expressão: ***once in a blue moon***.",/ once in a blue moon /],
[/ (?:the cat|told the secret|tell the secret|told everything) /,"idiomfix","Certo, mas aqui treine a expressão desta unidade: *spill **the beans***.",/ the beans /],
[/ (?:wall|walls|in the fence|on fence|above the fence|over the fence|on top of the fence) /,"w:on-the-fence","Em inglês, a pessoa fica na cerca: ***on the fence***.",/ on the fence /],
[/ (?:from|of|out of) (?:the )?(?:nothing|blue sky) | out of (?:a )?blue /,"w:out-of-the-blue","“Do nada” é ***out of the blue***.",/ out of the blue /],
[/ (?:drop|drops) (?:of )?/,"w:last-straw","“A gota d’água” é a última palha: ***the last straw***.",/ straw /],
[/ (?:a last straw|last straws|the last straws|the last straw of) /,"w:last-straw","A expressão é ***the last straw***."],
[/ (?:one|once|a) (?:time )?in (?:the |a )?(?:life|lifetime|death|blue moons|blue month|blue sky|blue) (?!moon)/,"w:once-in-a-blue-moon","A imagem muda: ***once in a blue moon***.",/ once in a blue moon /],
[/ (?:once in the blue moon|once in blue moon|one time in a blue moon|once on a blue moon|once in a moon) /,"w:once-in-a-blue-moon","A expressão é ***once in a blue moon***."],
[/ (?<!a )piece of cake /,"w:piece-of-cake","Faltou o *a*: ***a** piece of cake*.",/ a piece of cake /],
[/ (?:piece of the cake|piece cake|piece of a cake|slice of cake|piece of cakes) /,"w:piece-of-cake","A expressão é ***a piece of cake***."],
[/ (?:softness|very easy|so easy|really easy|sugar) /,"w:piece-of-cake","A expressão desta unidade é ***a piece of cake***.",/ piece of cake /],
[/ (?:blessing disguised|bless in disguise|blessing on disguise|blessing in the disguise|disguised blessing) | (?:bad|evil) (?:thing )?that (?:came|comes) /,"w:blessing-in-disguise","A expressão é ***a blessing in disguise***."],
[/ under (?:weather|a weather|the time|the climate) | (?:half|middle) (?:sick|ill|indisposed) | indisposed /,"w:under-the-weather","A expressão é ***under the weather***.",/ under the weather /],
[/ (?:stay|be|keep|have|staying) (?:of |with )?(?:the |an |a |your )?eyes? (?:in|on|at|of) /,"w:keep-an-eye-on","A expressão é ***keep an eye on***.",/ an eye on /,/ keep an eye on /],
[/ (?:keep|keeps|kept|keeping) (?:an eye (?:in|at|for|of)|eye on|the eye on|eyes on|your eyes on|one eye on|a eye on) /,"w:keep-an-eye-on","A expressão é *keep **an eye on***."],
[/ (?:think|thinks|thought|thinking) (?:two times|two time|twice times|in twice|double) /,"w:think-twice","“Duas vezes” é uma palavra só: *think **twice***."],
[/ (?:of|from|by|with|in) (?:the )?(?:color|memory|the heart|my heart|your heart|her heart|mind|core) /,"w:by-heart","“De cor” é ***by heart***.",/ by heart /],
[/ (?:decorate|decorating|decorated|memoriz\w+) /,"w:by-heart","*Decorate* é enfeitar. Decorar um texto é *learn **by heart***.",/ by heart /],
[/ (?:at|to|on|in) (?:the |a )?long (?:term|time|deadline|period|way|date|race) | (?:in long run|on the long run|at the long run|in a long run) /,"w:in-the-long-run","A expressão é ***in the long run***.",/ in the long run /],
[/ (?:speak|speaking|talk|talking|to say|say|saying) is easy | easier (?:to )?(?:say|speak|talk|speaking|saying|spoken|talked|to speak) (?:than|that|then) | easier said (?:that|then|of|to) /,"w:easier-said-than-done","A expressão é ***easier said than done***.",/ easier said than done /],
[/ (?:exactly not|no exactly|not exact|not exacty) /,"notexactly","*Not* vem antes: ***not exactly** cheap*."],
[/ (?:do not|did not|does not) exactly /,"notexactly","Com *be*, é direto: *it **is not exactly** cheap*.",/ (?:is|are|was|were) not exactly /],
[/ (?:do not|don't) (?:even )?(?:tell|speak|talk|say) (?:me|to me)|^ (?:nor|neither) (?:tell|speak|talk) | not even (?:tell|talk|speak) /,"tellme","“Nem me fale”, concordando, é ***Tell me about it!***",/ tell me about it /],
[/^ (?:tell me|tell me this|tell me of it|tell me of this|tell me that) (?!about)/,"tellme","A resposta pronta é ***Tell me about it!***",/ tell me about it /],
[/^ (?:until|it even|even|as if|to seems?|seems?|looks?|yes right|ya right|even seems?|until seems?|until it seems) /,"tellme","“Até parece”, sem acreditar, é ***Yeah, right!***",/^ yeah right /],
[/ (?:was|is) only (?:what|that|this) (?:was )?(?:miss\w*|lack\w*|need\w*)|^ (?:it was only|only (?:this|that) (?:was )?miss\w*|it was just|just what (?:was|i)) /,"tellme","“Era só o que faltava” é ***That’s all I need!***",/ all i need /],
[/ (?:stone|stick|hit|strike) (?:only|alone) | two rabbits /,"idiomfix","Em inglês, são pássaros: *two **birds** with one **stone***.",/ birds /]
],
friend:`by-heart|by hard|De cor é *by **heart***.
think-twice|think two times|“Duas vezes” é *twice*.
last-straw|last drop|A gota d’água é *the last **straw***.
on-the-fence|on the wall|Em inglês é a cerca: *on the **fence***.
in-hot-water|in hot waters|É *in hot **water***.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"45",title:"Expressões e ironia",sub:"on the fence, a blessing in disguise",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
