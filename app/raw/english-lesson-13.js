/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 13: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Quando eu cheguei, ela já tinha saído.||When I {arrived|got {there|here|home}}, she had already {left|gone {|out}}.
A|A peça já tinha começado quando nós entramos no teatro.|peça = play|The play had already {started|begun} when we {entered|went into|walked into|came into|got into|got to} the theater.
A|Eu nunca tinha visto um palco tão grande.||I had never seen {such a {big|large} stage|a stage {so|that|this} {big|large}}.
A|Os atores tinham ensaiado por três meses.||The actors had {rehearsed|practiced|been rehearsing|been practicing} for three months.
A|Quando as luzes se apagaram, a plateia já tinha se sentado.|apagar-se = go out|When the lights went {out|off|down}, the audience had already sat down.
A|Ela percebeu que tinha perdido o ingresso.|ingresso = ticket|She {realized|noticed} {that|} she had lost {her|the} ticket.
A|Eu não reconheci o ator, porque ele tinha cortado o cabelo.||I did not recognize the actor because he had {cut his hair|gotten a haircut|had a haircut|had his hair cut|gotten his hair cut}.
A|Alguém tinha derramado pipoca no chão.|chão = floor|Someone had {spilled|dropped} {|some} popcorn on the floor.
A|A última cena já tinha terminado?||{Had the {last|final} scene {already {finished|ended}|{finished|ended} {already|yet}}|Was the {last|final} scene already over}?
A|Nós não tínhamos ensaiado aquela cena.||We had not {rehearsed|practiced} that scene.
A|Ela já tinha lido o livro, então sabia o final.||She had already read the book, so she knew {the ending|the end|how it ended|how it ends}.
A|Quando o diretor chegou, todo mundo já tinha ido embora.||When the director {arrived|got {there|here}}, everyone had already {left|gone {|away|home}}.
A|A fila tinha desaparecido quando nós voltamos.|fila = line|The line had {disappeared|vanished} when we {{came|got|went} back|returned}.
A|Vocês já tinham comprado os ingressos antes de chegar lá?|ingresso = ticket|Had you {already|} {bought|gotten|purchased} the tickets before {you {got|arrived} there|{getting|arriving} there}?
A|Ele estava dormindo porque tinha trabalhado a noite toda.|dormindo = asleep|He was {asleep|sleeping} because he had {worked|been working} {all night {|long}|the whole night|through the night}.
A|Eles tinham colado o cartaz na parede errada.|colar, aqui = put|They had {put|hung|stuck} the poster {|up} on the wrong wall.
A|O ator famoso ainda não tinha chegado.||The famous actor {had not arrived {yet|}|still had not arrived|had still not arrived}.
A|Eu nunca tinha visto um final tão emocionante.||I had never seen {such an exciting ending|an ending {so|that|this} exciting}.
A|Quando a peça acabou, meu pai já tinha dormido.|peça = play; dormir, aqui = fall asleep|When the play {ended|finished|was over}, my {father|dad} had already fallen asleep.
A|Ela nunca tinha se apresentado em um palco.|apresentar-se = perform|She had never performed on {a|} stage.
B|Onde são os nossos lugares?|lugar, aqui = seat|Where are our seats?
B|A fila está muito longa.|fila = line|The line is {very|so|too} long.
B|O que vocês tinham comido antes do filme?||What had you eaten before the movie?
B|Não cochiche durante o filme.|cochichar = whisper|Do not whisper during the movie.
B|Quem é o seu personagem preferido?|preferido = favorite|Who is your favorite character?
B|Eu não percebi que era tão tarde.||I did not {realize|notice} {that|} it was {so|that} late.
B|Ela se apresentou na frente de duzentas pessoas.|na frente de = in front of|She performed in front of two hundred people.
B|O bebê já tinha dormido quando você ligou?|dormir, aqui = fall asleep|{Had the baby {already|} fallen asleep|Was the baby already asleep} when you called?
B|A plateia aplaudiu por cinco minutos.||The audience {clapped|applauded} for five minutes.
B|O diretor não gostou do figurino.|figurino = costume|The director did not like the {costume|costumes}.
B|Nós sentamos na primeira fileira.||We sat in the {first|front} row.
B|Por que eles tinham cancelado o show?|cancelar = cancel; show = concert|Why had they canceled the {concert|show}?
B|Você me reconhece?||Do you recognize me?
B|A última cena é a mais emocionante.||The {last|final} scene is the most exciting {|one}.
B|Eu tinha esquecido o nome daquele personagem famoso.|esquecido = forgotten|I had forgotten {that famous character's name|the name of that famous character}.
B|Quantos lugares tem este teatro?|lugar, aqui = seat|How many seats {does this theater have|are there in this theater|are in this theater}?
B|Nós ensaiamos às terças-feiras.||We {rehearse|practice|have {rehearsals|rehearsal}} {on Tuesdays|every Tuesday}.
B|O filme não é tão emocionante quanto o livro.||The movie is not {as|so} exciting as the book {|is}.
B|O cartaz desapareceu ontem à noite.||The poster {disappeared|vanished|went missing} last night.
B|Cuidado! Você vai derramar a pipoca.|dá para ver que vai acontecer; cuidado = be careful|{Be careful|Careful|Watch out|Look out}! You are going to {spill|drop} the popcorn.
C|Quando nós encontramos os nossos lugares, o filme já tinha começado.|encontrar = find|When we found our seats, the movie had already {started|begun}.
C|Eu percebi que já tinha visto o filme.||I realized {that|} I had {already seen {the|that} movie|seen {the|that} movie {before|already}}.
C|Por que a plateia estava cochichando?||Why was the audience whispering?
C|O ator não tinha ensaiado a última cena.||The actor had not {rehearsed|practiced} the {last|final} scene.
C|Eles já tinham se apresentado neste teatro?|apresentar-se = perform|Had they {already performed {in|at} this theater|{|ever} performed {in|at} this theater {|before}}?
C|Ela sussurrou alguma coisa no meu ouvido.|ouvido = ear|She whispered something in{|to} my ear.
C|Depois que a plateia aplaudiu, os atores saíram do palco.||After the audience {clapped|applauded|had clapped|had applauded}, the actors {left|got off|walked off|came off|went off} the stage.
C|Quem derramou suco no meu figurino?||Who {spilled|dropped|has spilled} juice on my costume?
C|Este cartaz é mais antigo que o teatro.||This poster is older than the theater.
C|Eu reconheci a voz dela, porque nós já tínhamos nos falado.|voz = voice; já, aqui = before|I recognized her voice because we had {{spoken|talked} before|already {spoken|talked}}.
C|A última fileira estava vazia.||The {last|back} row was empty.
C|O menino já tinha comido toda a pipoca quando o filme começou.||The boy had already eaten all {|of} the popcorn when the movie {started|began}.
C|Você tinha reservado os lugares?|reservar = book, reserve; lugar = seat|Had you {booked|reserved} the seats?
C|O personagem desaparece na primeira cena.||The character {disappears|vanishes} in the {first|opening} scene.
C|As crianças estavam dormindo na última fileira.|dormindo = asleep|The children were {asleep|sleeping} in the {last|back} row.
C|Não me conte o final!||Do not tell me {the ending|the end|how it ends}!
C|Ela ficou famosa depois daquele filme.|ficar famoso = become famous|She {became|got} famous after that movie.
C|A fila era tão longa que nós voltamos para casa.|fila = line|The line was so long {that|} we {{went|came} back home|went home|returned home}.
C|Vocês aplaudiram no final?||Did you {clap|applaud} at the end?
C|O diretor já tinha escolhido os figurinos.|escolhido = chosen|The director had already {chosen|picked {|out}|selected} the costumes.
D|Se você chegar cedo, vai conseguir um bom lugar.|conseguir = get; lugar = seat|If you {arrive|get there|get here|come} early, you {will|are going to} {get|have|find} a good seat.
D|O homem que está na primeira fileira é o diretor.||The man {{who|that} is|} in the {first|front} row is the director.
D|Você já se apresentou em um teatro?|alguma vez na vida|Have you ever performed {in|at} a theater?
D|Nós estávamos na fila quando começou a chover.|fila = line|We were {|standing |waiting }in {|the }line when it {started|began} {raining|to rain}.
D|Este teatro foi construído há cem anos.||This theater was built {a|one} hundred years ago.
D|Eles ensaiavam aqui quando eram jovens.|antes, não mais; jovem = young|They {used to {rehearse|practice}|rehearsed|practiced} here when they were young.
D|O ator deve estar nervoso.|tenho quase certeza; nervoso = nervous|The actor must be nervous.
D|Você deveria ter aplaudido no final.|crítica|You should have {clapped|applauded} at the end.
D|Se eu fosse famoso, moraria em uma ilha.||If I {were|was} famous, I would live on an island.
D|Não é permitido comer pipoca no museu.|comece com Eating; permitir = allow|{Eating popcorn is not {allowed|permitted}|You are not allowed to eat popcorn|It is not {allowed|permitted} to eat popcorn} {in|at|inside} the museum.
D|Este é o final mais estranho que eu já vi.||This is the {strangest|weirdest} ending {that|} I have ever seen.
D|O cartaz foi impresso ontem.||The poster was printed yesterday.
D|Enquanto a plateia esperava, o diretor procurava o ator.||While the audience {was waiting|waited}, the director was looking for the actor.
D|O ator está no palco desde as oito.|e continua|The actor has been on {|the} stage since eight {|o'clock}.
D|Você não precisa cochichar. Ele não está dormindo.|não é necessário; dormindo = asleep|You do not {have|need} to whisper. He is not {asleep|sleeping}.
D|O segundo filme é mais emocionante que o primeiro.||The second movie is more exciting than the first {|one|movie}.
D|Talvez eu não reconheça o seu primo.|talvez, aqui = might|{I {might|may} not recognize|Maybe I will not recognize} your cousin.
D|Ele derramou café no figurino e não contou para ninguém.|contar = tell|He spilled coffee on the costume and {did not tell anyone|told {nobody|no one}}.
D|Quanto custam os lugares perto do palco?|lugar, aqui = seat|How much {are the seats {near|by|close to} the stage|do the seats {near|by|close to} the stage cost}?
D|O cachorro desapareceu enquanto ela dormia.||The dog {disappeared|vanished|went missing} while she was {asleep|sleeping}.
E|Eu estava cansado porque não tinha dormido bem.||I was tired because I {had|did} not {slept|sleep} well.
E|Eu percebi que você tinha razão.|ter razão = be right|I realized {that|} you were right.
E|Quando ela abriu a carteira, o dinheiro tinha sumido.|sumir = disappear|When she opened her wallet, the money {had {disappeared|vanished}|was {gone|missing}}.
E|Nós nunca tínhamos viajado de avião.|de avião = by plane|We had never {traveled {by plane|on a plane|by air}|flown|been on a plane|gone by plane|taken a plane}.
E|Por que você não me avisou que tinha chegado?|avisar, aqui = tell|Why {did you not|did not you} {tell me|let me know} {that|} you had arrived?
E|O personagem do livro é mais velho que o ator.||The character {in|from|of} the book is older than the actor.
E|Quando a polícia chegou, o ladrão já tinha fugido.|fugir = escape, run away|When the police {arrived|came|got there|showed up}, the thief had already {escaped|run away|gotten away|fled|left|run off}.
E|Eu não tinha trancado a porta.||I had not locked the door.
E|Quem você reconhece nesta foto?||{Who|Whom} do you recognize in this {photo|photograph|picture}?
E|Feche a porta. O bebê está dormindo.|dormindo = asleep|{Close|Shut} the door. The baby is {asleep|sleeping}.
E|Ele ficou triste porque o time tinha perdido.|ficar triste = be sad|He {was|got|became|felt} sad because {his|the} team {had|} lost.
E|Você já tinha estado em Manaus antes?||Had you {|ever|already} been to Manaus before?
E|Quando eu voltei, alguém tinha comido o meu bolo.||When I {{came|got} back|returned}, someone had eaten my cake.
E|Eu não uso fantasia em festas.|fantasia = costume|I do not wear {costumes|a costume} {to|at} parties.
E|O trem já tinha saído quando ela chegou à estação?||Had the train already {left|departed|gone} when she {got to|arrived at|reached} the station?
E|Coloque o cartaz ao lado da porta.||{Put|Place|Hang} the poster {next to|beside|by} the door.
E|Nós estávamos molhados porque tinha chovido.|molhado = wet|We were wet because it had {rained|been raining}.
E|Todo mundo aplaudiu, menos o meu tio.|menos = except|Everyone {clapped|applauded} except {|for} my uncle.
E|Ela não se lembrava de onde tinha deixado o carro.|deixar = leave|She {did not|could not} remember where she had {left|parked|put} {the|her} car.
E|A melhor cena é a última.||The best scene is the last {one|}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["theater","teatro","go to the theater",/\btheaters?\b/,"Nos Estados Unidos, *movie theater* é o cinema."],
["stage","palco","on the stage",/\bstages?\b/],
["seat","lugar, assento","a good seat",/\bseats?\b/,"É onde a gente senta. Lugar no mapa é *place*."],
["audience","plateia, público","a big audience",/\baudiences?\b/,"Não é “audiência” com o juiz. Essa é *hearing*."],
["actor","ator, atriz","a famous actor",/\bactors?\b/,"Serve para homem e mulher. *Actress*, atriz, também existe."],
["scene","cena","the last scene",/\bscenes?\b/,"O *c* não tem som: “sín”, igual a *seen*."],
["character","personagem","the main character",/\bcharacters?\b/,"O começo soa “ké”: “kérecter”."],
["ending","final (de história)","a happy ending",/\bendings?\b/],
["director","diretor","a movie director",/\bdirectors?\b/],
["poster","cartaz","a movie poster",/\bposters?\b/],
["costume","figurino, fantasia","wear a costume",/\bcostumes?\b/,"Não é “costume” de hábito. Esse é *habit*."],
["popcorn","pipoca","a bag of popcorn",/\bpopcorn\b/,"Não vai para o plural: *some popcorn*."],
["row","fileira","the front row",/\brows?\b/],
["line","fila","stand in line",/\blines?\b/,"Na Inglaterra, fila é *queue*."],
["clap","aplaudir, bater palmas","clap your hands",/\bclap(s|ped|ping)?\b/],
["perform","apresentar-se","perform on stage",/\bperform(s|ed|ing)?\b/],
["rehearse","ensaiar","rehearse a play",/\brehears(e|es|ed|ing)\b/],
["whisper","cochichar, sussurrar","whisper in my ear",/\bwhisper(s|ed|ing)?\b/],
["realize","perceber, dar-se conta","realize the mistake",/\brealiz(e|es|ed|ing)\b/,"Não é “realizar”. Realizar um sonho é *make a dream come true*."],
["recognize","reconhecer","recognize a voice",/\brecogniz(e|es|ed|ing)\b/],
["spill","derramar","spill the coffee",/\bspill(s|ed|ing)?\b/],
["disappear","desaparecer, sumir","disappear suddenly",/\bdisappear(s|ed|ing)?\b/],
["famous","famoso","become famous",/\bfamous\b/],
["exciting","emocionante","an exciting game",/\bexciting\b/,"A coisa é *exciting*. Quem está animado está *excited*."],
["asleep","dormindo","fall asleep",/\basleep\b/,"*Fall asleep* é pegar no sono. *Sleepy* é com sono."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Quando eu cheguei, ela já tinha saído.” Como você diria?",["When I arrived, she already has left.","When I arrived, she had already left.","When I arrived, she was already left."],1,"“Tinha saído” é *had left*. Errar neste passo não conta."]}],
[{r:[["*When I arrived, she left.*","Eu cheguei. Aí ela saiu."],["*When I arrived, she had left.*","Ela saiu antes. Eu não a vi."],["*The show had started when we sat down.*","O show começou, e só depois nós sentamos."]]},
 {q:["d1","Em qual frase eu encontrei a pessoa?",["*When I arrived, she left.*","*When I arrived, she had left.*"],0,"Na primeira, ela saiu depois que eu cheguei. *Had left* diz que ela saiu antes."]},
 {q:["d2","O que o *had* marca?",["O que aconteceu primeiro","O que aconteceu por último"],0,"São dois momentos no passado. O *had* fica no mais antigo."]}],
[{t:"Para o que aconteceu **antes** de outro momento do passado, use *had* + a terceira forma do verbo."},
 {h:"Afirmar"},{r:[["Eu tinha comido","*I **had eaten**.*"],["Ela tinha saído","*She **had left**.*"],["Eles já tinham começado","*They **had already started**.*"]]},
 {h:"Negar e perguntar"},{r:[["Eu não tinha visto","*I **had not seen** it.*"],["Você já tinha ido lá?","***Had** you **been** there before?*"]]},
 {t:"*Had* serve para todas as pessoas. Na conversa ele encolhe: *I’d, she’d, they’d*."}],
[{r:[["*She **had** left.*","Não *She has left*.","“Tem” e “tinha” são diferentes também em inglês: *has* é agora, *had* é antes."],["*I had **gone** home.*","Não *I had went home*.","Depois de *had* vem a terceira forma: *gone, seen, eaten*."],["*They had **already** left.*","Prefira a *They already had left*.","O “já” fica no meio: *had already left*."],["*When I arrived…*","Não *When I had arrived…*","O *had* vai só no que veio primeiro. A chegada veio depois."]]}],
[],
[{r:[["Antes de outro passado","*had* + terceira forma"],["Já tinha","*had already* + terceira forma"],["Nunca tinha","*had never* + terceira forma"],["O outro momento","passado comum: *when I arrived*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"pastperf",q:"Complete:",f:"The movie ___ when we arrived.",o:["had started","has started","had start"],a:0,why:"Começou antes de a gente chegar: *had* + *started*."},
{p:"pastperf",q:"“Eu nunca tinha visto neve.” Qual está certa?",f:"",o:["I never had saw snow.","I had never saw snow.","I had never seen snow."],a:2,why:"*Had*, depois *never*, depois a terceira forma: *seen*."},
{p:"pastperf",q:"Complete a pergunta:",f:"___ they left before the storm?",o:["Did","Had","Was"],a:1,why:"*Left* aqui é a terceira forma. Quem pergunta é o *had*."},
{p:"hadwhen",q:"O que aconteceu primeiro?",f:"She was sad because she had lost her keys.",o:["Ela ficou triste.","Ela perdeu as chaves."],a:1,why:"O *had* está em *had lost*. Primeiro ela perdeu, depois ficou triste."},
{p:"hadwhen",q:"Ele comeu às sete. Eu cheguei às oito. Qual está certa?",f:"",o:["When I arrived, he had eaten.","When I had arrived, he ate.","When I arrived, he ate."],a:0,why:"Comer veio primeiro, então o *had* fica com *eaten*."},
{p:"w:realize",q:"“Eu percebi que era tarde.” Qual está certa?",f:"",o:["I realized a dream.","I realized it was late.","I performed late."],a:1,why:"*Realize* é perceber, dar-se conta."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
pastperf|O ônibus já tinha saído.||The bus had already {left|gone|departed}.
pastperf|Eu nunca tinha comido este prato.|prato = dish|I had never {eaten|tried|had|tasted} this dish {|before}.
pastperf|Ela não tinha visto a mensagem.||She had not seen the message.
pastperf|Eles já tinham jantado?|jantar = have dinner|Had they {already {had|eaten} dinner|{had|eaten} dinner {already|yet}}?
pastperf|Nós tínhamos vendido a casa.||We had sold {the|our} house.
pastperf|A loja já tinha fechado.||The {store|shop} had already closed.
hadwhen|Quando eu acordei, a chuva já tinha parado.||When I {woke up|got up}, {the rain had already stopped|it had already stopped raining}.
hadwhen|Ele chorou porque tinha perdido o brinquedo.||He cried because he {had|} lost {his|the} toy.
hadwhen|Eu vi que ela tinha saído.||I saw {that|} she had {left|gone {|out}}.
hadwhen|O bolo queimou porque ele tinha dormido.|dormir, aqui = fall asleep|The cake burned because he {had fallen|fell} asleep.
hadwhen|Nós só entramos depois que eles tinham limpado tudo.|tudo = everything|We only {went in|entered|came in} after they {had|} cleaned everything {|up}.
hadwhen|Ela me contou que tinha se mudado.|contar = tell|She told me {that|} she had moved {|house}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|pastperf|Ela já tinha saído.|She’d already left.|She’s already left.|She’ll already be left.|*She’d* tem um “d” curtinho antes de *already*. Em *She’s* o som é de “z”.
L|Nós tínhamos ensaiado.||We had rehearsed.#*Had* aqui é fraco. Quase só se ouve “wíed”.
L|O filme já tinha começado.|use start|The movie had already started.#*Had already* se junta: “hédolrédi”.
H|hadwhen|Quando eu cheguei, eles tinham comido.|When I arrived, they had eaten.|When I arrived, they ate it.|When I arrived, they had to eat.|*Had eaten* soa “hédíten”. O “n” no fim mostra a terceira forma.
L|Eu nunca tinha visto este ator.||I had never seen this actor.#*I had* falado rápido vira *I’d*.
H|w:row|Esta é a nossa fileira.|This is our row.|This is our road.|This is our room.|*Row* termina com a boca em “u”. *Road* tem “d” no fim, e *room* tem “m”.
L|Ela percebeu que era tarde.|perceber = realize|She realized {that|} it was late.#*Realized*: a força fica no começo, “RÍ-a-laizd”.
L|A plateia estava sussurrando.|sussurrar = whisper|The audience was whispering.#*Audience* começa com “ó”: “ÓDIENS”.
H|w:asleep|O bebê está dormindo.|The baby is asleep.|The baby is sleepy.|The baby has slept.|*Asleep* é dormindo e termina em “p”. *Sleepy* é com sono e termina em “i”.
L|Não derrame a pipoca.|derramar = spill|Do not spill the popcorn.#*Spill the* sai colado: “spíldâ”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Door Was Open",art:"oldtheater",news:[["empty","vazio"],["nobody","ninguém"],["push","empurrar"],["surprise","surpresa"],["bark","latir"]],
G:{bought:["buy","comprar"],married:["marry","casar-se com"],closed:["close","fechar"],opened:["open","abrir"],needed:["need","precisar"],pushed:["push","empurrar"],cleaned:["clean","limpar"],eaten:["eat","comer"],heard:["hear","ouvir"],stopped:["stop","parar"],ran:["run","correr"],still:["still","ainda"],warm:["warm","quentinho"],light:["light","luz"],behind:["behind","atrás de"],piano:["piano","piano"],went:["go","ir; go out: apagar-se"]},
text:[
[["Mr.\u00a0Duarte had a surprise for Rosa.","O senhor Duarte tinha uma surpresa para Rosa."],["Before the wedding, he had bought the old theater in the village.","Antes do casamento, ele tinha comprado o velho teatro da vila."],["It had closed thirty years before, and nobody had used it since then.","Ele tinha fechado trinta anos antes, e ninguém o tinha usado desde então."]],
[["On Saturday they all went to see it.","No sábado, todos foram vê-lo."],["Theo had brought the key, but they did not need it.","Theo tinha trazido a chave, mas eles não precisaram dela."],["He pushed the door, and it opened.","Ele empurrou a porta, e ela abriu."],["Someone had arrived before them.","Alguém tinha chegado antes deles."]],
[["The old posters were still on the walls, and the seats were empty.","Os cartazes antigos ainda estavam nas paredes, e os lugares estavam vazios."],["But somebody had cleaned the stage.","Mas alguém tinha limpado o palco."],["In the last row, Nina found a bag of popcorn.","Na última fileira, Nina achou um saco de pipoca."],["“It is still warm,” she whispered.","“Ainda está quentinha”, ela sussurrou."]],
[["Then they heard a piano.","Então eles ouviram um piano."],["Biscuit barked, the music stopped, and a light went out behind the curtain.","Biscuit latiu, a música parou, e uma luz se apagou atrás da cortina."],["Theo ran to the piano, but the person had already disappeared.","Theo correu até o piano, mas a pessoa já tinha desaparecido."]]],
ask:[
{q:"Why did they not need the key?",o:["Somebody had already opened the door.","Theo had lost the key.","The theater had no door."],p:"pastperf",why:"*He pushed the door, and it opened. Someone had arrived before them.*"},
{q:"When did Mr.\u00a0Duarte buy the theater?",o:["Before the wedding.","After the wedding.","On Saturday."],p:"hadwhen",why:"O *had* mostra o que veio primeiro: *Before the wedding, he had bought the old theater.*"},
{q:"How did Nina know that someone was there?",o:["The popcorn was still warm.","The seats were new.","She saw a person."],p:"w:popcorn",why:"Ela achou a pipoca e disse: *It is still warm.*"}],
write:{q:"What had the person done before they arrived?",start:"The person had",pt:"A pessoa tinha limpado o palco.",nota:"",en:"{The person|Someone|Somebody|He or she|They} had {|already} {cleaned the stage {|and {played the piano|eaten popcorn|opened the door}}|opened the door {|and cleaned the stage}|played the piano|eaten {|some} popcorn}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"13",title:"Já tinha saído",sub:"had left, had already started",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
