/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 34: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu vou te mandar uma mensagem.|solto: vou = gonna; mandar mensagem = text|I {am gonna|will} {text you|send you a {text|message|text message}}.
A|Quer sair com a gente?|solto: quer = wanna; sair para se divertir = hang out|{Wanna|Do you want to|You want to} {hang out|go out} with us?
A|Eu não quero falar disso.|solto: quero = wanna|I do not wanna {talk|speak} about {it|this|that}.
A|O que você vai postar?|solto: vai = gonna; postar = post|What {are you gonna|will you} post?
A|Eu tenho que tirar um cochilo.|solto: tenho que = gotta; tirar um cochilo = take a nap|I {gotta|have to|need to|have gotta|must} {take a nap|nap}.
A|Ela vai surtar.|solto: vai = gonna; surtar = freak out|She {is gonna|will} freak out.
A|Eu só quero ficar no sofá.|solto: quero = wanna; sofá = couch|I just wanna stay on the {couch|sofa}.
A|Eu estou meio cansado.|meio, um pouco = kind of|I am {kind of|sort of|a little|a bit|a little bit} tired.
A|Ele é meio estranho.|meio, um pouco = kind of; estranho = weird|He is {kind of|sort of|a little|a bit|a little bit} {weird|strange|odd}.
A|Eu meio que gosto dele.|meio que = kind of|I {kind of|sort of} like him.
A|O filme foi meio bobo.|meio, um pouco = kind of; bobo = silly|The movie was {kind of|sort of|a little|a bit|a little bit} silly.
A|Eu fiquei meio envergonhado.|meio, um pouco = kind of; envergonhado = embarrassed|I {was|got|felt} {kind of|sort of|a little|a bit|a little bit} embarrassed.
A|Foi meio nojento, mas foi legal.|meio, um pouco = kind of; nojento = gross; legal = cool|It was {kind of|sort of|a little|a bit|a little bit} {gross|disgusting}, but it was {cool|fun|nice}.
A|Foi, sabe, estranho.|sabe, no meio da fala = you know; estranho = weird|{It was, you know, {weird|strange|odd}|It was {weird|strange|odd}, you know}.
A|Quer dizer, ele é um cara legal.|quer dizer, no começo = I mean; cara = guy|I mean, he is a {cool|nice|good|great} {guy|dude}.
A|Enfim, foi um encontro horrível.|enfim, mudando de assunto = anyway; encontro romântico = date|Anyway, it was {a {terrible|horrible|bad}|an awful} date.
A|Ela é, sabe, bem tímida.|sabe, no meio da fala = you know; bem = very|She is, you know, {very|really|pretty|quite|so} shy.
A|Quer dizer, eu não aposto dinheiro.|quer dizer, no começo = I mean; apostar = bet|I mean, I do not bet {|any |with }money.
A|Enfim, o que você acha?|enfim, mudando de assunto = anyway|Anyway, what do you think{| about it| of it}?
A|Enfim, eu tenho que ir.|enfim, mudando de assunto = anyway; solto: tenho que = gotta|Anyway, I {gotta|have to|need to|have gotta|must} go.
B|Que legal!|legal, gíria = cool|{That is|How|That is so|This is|This is so|So} cool!
B|Que nojo!|nojento, gíria = gross|{That is|How|That is so|This is|This is so|So|It is} {gross|disgusting}!
B|Este bolo está incrível.|incrível, gíria = awesome|This cake is {awesome|amazing|incredible}.
B|Nós conversamos por horas.|conversar à toa = chat|We {chatted|talked} for hours.
B|Vamos tirar uma selfie.||Let us take a selfie{| together}.
B|Cadê as minhas coisas?|cadê = where is; coisas = stuff|Where {is {|all }my stuff|are my things}?
B|Custa dez pratas.|gíria: pratas = bucks|It {costs|is} ten {bucks|dollars}.
B|Tanto faz.|tanto faz = whatever|Whatever.
B|Com certeza!|totalmente = totally|{Totally|Absolutely|Definitely|For sure|Of course|Sure}!
B|Cara, onde você está?|cara, chamando um amigo = dude|{Dude|Man|Bro}, where are you?
B|Anime-se!|animar-se = cheer up|Cheer up!
B|Quem é aquele cara?|cara, um homem = guy|Who is that {guy|dude|man}?
B|Ele tem uma queda por ela.|queda, paixãozinha = crush; por = on|He has a crush on her.
B|O sofá é novo?|sofá = couch|Is the {couch|sofa} new?
B|Eu aposto que ela vem.|apostar = bet|I bet {|that }she {is coming|will come|comes|is gonna come}.
B|Não surte!|surtar = freak out|{Do not freak|No freaking} out!
B|Eu nunca posto nada.||I never post anything{| online}.
B|Você quer tirar um cochilo?|tirar um cochilo = take a nap|{Do you want to|Wanna|Would you like to} {take a nap|nap}?
B|Que pergunta boba!|bobo = silly|What a silly question!
B|Você está com vergonha?|estar com vergonha = be embarrassed|Are you embarrassed?
C|Cara, esta selfie ficou incrível.|cara, chamando um amigo = dude; ficou, aqui = is|{Dude|Man|Bro}, this selfie {is|looks|turned out|came out} {awesome|amazing|incredible}.
C|Ele me mandou mensagem depois do encontro.|mandar mensagem = text; encontro romântico = date|He {texted me|sent me a {text|message}} after {the|our} date.
C|Que coisa nojenta é essa no sofá?|coisa, sem dizer o nome = stuff; nojento = gross|What is {that|this} {gross|disgusting} {stuff|thing} on the {couch|sofa}?
C|Eu aposto dez pratas que ele vai ligar.|gíria: pratas = bucks|I bet {|you }ten {bucks|dollars} {|that }he {will|is gonna} call.
C|O encontro foi totalmente estranho.|encontro romântico = date; estranho = weird|The date was {totally|completely} {weird|strange|odd}.
C|Depois do cochilo, nós conversamos no sofá.|cochilo = nap; conversar à toa = chat|{After the nap, we {chatted|talked} on the {couch|sofa}|We {chatted|talked} on the {couch|sofa} after the nap}.
C|Não poste essa selfie boba!||Do not post {that|this} silly selfie!
C|Vamos sair e animar o seu irmão.|sair para se divertir = hang out; animar = cheer up|Let us {hang out|go out} and {cheer up your brother|cheer your brother up}.
C|Cara, por que você surtou?|cara, chamando um amigo = dude; surtar = freak out|{Dude|Man|Bro}, why did you freak out?
C|Eu fiquei com vergonha porque ela leu a mensagem.|ficar com vergonha = be embarrassed; mensagem de celular = text|I {was|got|felt} embarrassed because she read the {text|message|text message}.
C|Esse cara vende umas coisas incríveis.|cara = guy; coisas = stuff; incrível = awesome|{That|This} {guy|dude|man} sells {|some }{awesome|amazing|incredible} {stuff|things}.
C|A sua queda por ele não é segredo.|queda, paixãozinha = crush|Your crush on him is {not a|no} secret.
C|Tanto faz, isso não vale vinte pratas.|gíria: pratas = bucks; valer = be worth|Whatever, {it|that|this} is not worth twenty {bucks|dollars}.
C|O seu irmão tem uma queda pela vizinha?|queda, paixãozinha = crush|Does your brother have a crush on {the|your|his} neighbor?
C|Eu passo o tempo com eles aos sábados.|passar o tempo com amigos = hang out|I {hang out|spend time} with them on {Saturdays|Saturday}.
C|Esta música sempre me anima.|animar = cheer up|This {song|music} always cheers me up.
C|Eu não conversei com ninguém na festa.|conversar à toa = chat|I did not {chat|talk|speak} {with|to} {anyone|anybody} at the party.
C|Coma o que você quiser.|qualquer coisa que = whatever|Eat whatever you {want|like}.
C|Você está totalmente louco?|louco = crazy|Are you {totally|completely} crazy?
C|Eles não saem mais juntos.|sair juntos, como amigos = hang out|They do not {hang|go} out {|together }{anymore|any longer}{| together}.
D|Eu não deveria ter postado aquela foto.||I should not have posted that {photo|picture}.
D|Se eu tivesse o número dela, mandaria uma mensagem.|mandar mensagem = text|If I had her number, I would {text her|send her a {text|message}|send a {text|message}}.
D|Ele deve ter tirado um cochilo.|tirar um cochilo = take a nap|He must have {taken a nap|napped}.
D|Ela não aguenta mais as coisas dele no sofá.|aguentar = put up with; coisas = stuff|She can not {put up with|stand} his {stuff|things} on the {couch|sofa} {anymore|any longer}.
D|Eu estou totalmente acostumado com caras estranhos.|estranho = weird; cara = guy|I am {totally|completely} used to {weird|strange|odd} {guys|dudes}.
D|Eu queria não ter surtado.|queria, aqui = I wish; surtar = freak out|I wish {|that }I had not freaked out.
D|O cara cujo carro foi roubado está surtando.|cara = guy; surtar = freak out|The {guy|dude|man} whose car {was|got} stolen is freaking out.
D|Ela negou ter uma queda por ele.|queda, paixãozinha = crush|She denied having a crush on him.
D|Consertar o sofá custou cinquenta pratas.|diga custou cinquenta pratas consertar; gíria: pratas = bucks|{It cost {|me |us }fifty {bucks|dollars} to {fix|repair} the {couch|sofa}|{Fixing|Repairing} the {couch|sofa} cost fifty {bucks|dollars}}.
D|Embora o filme fosse bobo, ele me animou.|bobo = silly; animar = cheer up|{Although|Even though|Though} the movie was silly, it cheered me up.
D|Eu não vejo a hora de sair com vocês.|não ver a hora = look forward to; sair com amigos = hang out|I {am looking|look} forward to {hanging|going} out with you.
D|Foi ele que tirou a selfie.||{It was {he|him} who took the selfie|He is the one who took the selfie|He was the one who took the selfie}.
D|Ninguém vai, a não ser que você vá, cara.|a não ser que = unless; cara, chamando um amigo = dude|{Nobody|No one} {is gonna go|is going|will go|goes} unless you go, {dude|man|bro}.
D|Apesar de estar com vergonha, ele dançou.|apesar de = despite; estar com vergonha = be embarrassed|{{Despite|In spite of} being embarrassed, he danced|He danced {despite|in spite of} being embarrassed}.
D|O que eu quero é um lugar legal para conversar.|legal, gíria = cool; conversar à toa = chat|What I want is a {cool|nice|good} place {to {chat|talk}|for chatting}.
D|Eu aposto que eles já foram embora.|apostar = bet|I bet {|that }they {have already left|already left|have already gone|have left already|are already gone}.
D|Nós vamos precisar de mais tempo.|num e-mail de trabalho: vamos = are going to|We {are going to|will} need more time.
D|Eu quero pedir desculpas pela demora.|num e-mail de trabalho: quero = want to; demora = delay|I {want|would like} to apologize for the delay.
D|A sopa estava tão nojenta que eu saí.|nojento = gross|The soup was so {gross|disgusting} {|that }I left.
D|Aconteça o que acontecer, eu vou te ajudar.|aconteça o que acontecer = whatever happens|{{Whatever|No matter what} happens, I {will|am gonna} help you|I {will|am gonna} help you whatever happens}.
E|E aí, cara?|e aí = what’s up; cara, chamando um amigo = dude|{What is up|Hey|How is it going}, {dude|man|bro}?
E|Que vergonha!|que situação vergonhosa = embarrassing|{How|That is|That is so|This is so|So} embarrassing!
E|Sem problema!||{No problem|Not a problem}!
E|Já volto!|já volto = I’ll be right back|{I will be {right back|back soon|back in a minute}|Be right back|I will be back}!
E|Eu não faço a menor ideia.|não fazer ideia = have no idea|I {have no idea|do not have a clue|have no clue}.
E|Você está brincando!|brincar, zoar = kid|You {are|must be} {kidding|joking}{| me}!
E|Eu estou a caminho.|a caminho = on my way|I am on {my|the} way.
E|Eu estou morrendo de fome.|morrendo de fome = starving|I am {starving|so hungry|very hungry|dying of hunger}.
E|Eu te devo uma.|dever = owe; uma, aqui = one|I owe you one.
E|Relaxa!|relaxar = relax|{Relax|Chill|Chill out|Take it easy|Calm down}!
E|Fala sério!|você só pode estar de brincadeira = you can’t be serious|{You can not be serious|Seriously|Are you serious|Be serious}!
E|Deixa para lá.|deixa para lá = never mind|{Never mind|Forget {it|about it}|Let it go}.
E|Como foi o seu encontro?|encontro romântico = date|How {was {your|the} date|did {your|the} date go}?
E|Foi incrível!|incrível, gíria = awesome|It was {awesome|amazing|incredible}!
E|Enfim, boa noite!|enfim, mudando de assunto = anyway|Anyway, {good night|have a good night}!
E|Cara, você tem razão.|cara, chamando um amigo = dude|{Dude|Man|Bro}, you are right.
E|Por que está todo mundo sorrindo?||Why is {everybody|everyone} smiling?
E|Parabéns pelo bebê!|parabéns por = congratulations on|{Congratulations|Congrats} {on|for} {the|your} {|new }baby!
E|A gente se fala!|a gente se fala = talk to you later|{Talk to you {later|soon}|I will talk to you {later|soon}|See you {later|soon|around}}!
E|Que alívio!|alívio = relief|{What a|That is a} relief!
`;

/* ---------- palavras ---------- */
const W=[
["weird","estranho, esquisito","a weird noise",/\bweird(er|est|ly)?\b/,"Soa “uírd”.","esquisito".split("|")],
["awesome","incrível, demais (gíria)","an awesome trip",/\bawesome\b/,"Soa “ÓSSəm”.","demais|sensacional".split("|")],
["stuff","coisas, tralha","buy some stuff",/\bstuff\b/,"Nunca leva *-s*: *my stuff **is** here*.","coisa".split("|")],
["guy","cara, sujeito","a nice guy",/\bguys?\b/,"*You guys* é “vocês”.","rapaz|homem".split("|")],
["cool","legal, maneiro","a cool song",/\bcool(er|est)?\b/,"Também é “fresco”.","maneiro|fresco".split("|")],
["nap","cochilo, cochilar","take a nap",/\bnap(s|ped|ping)?\b/,"","soneca".split("|")],
["couch","sofá","sit on the couch",/\bcouch(es)?\b/,"Igual a *sofa*. Soa “cáutch”."],
["date","encontro, namoro","our first date",/\bdat(e|es|ed|ing)\b/,"Também é a data do calendário.","data|encontro romântico".split("|")],
["crush","queda, paixãozinha","have a crush on",/\bcrush(es)?\b/,"Quem está do outro lado vem com *on*: *a crush **on** her*.","paixonite|paixão".split("|")],
["bet","apostar, aposta","I bet it’s late.",/\bbets?\b/,"O passado também é *bet*."],
["totally","totalmente","totally different",/\btotally\b/,"Sozinho, é “com certeza!”.","completamente".split("|")],
["whatever","tanto faz, o que quer que","Whatever you want.",/\bwhatever\b/,"Sozinho, pode soar mal-educado."],
["anyway","enfim, de qualquer jeito","Anyway, let’s go.",/\banyway\b/,"","de qualquer forma|mesmo assim".split("|")],
["silly","bobo","a silly joke",/\bsill(y|ier|iest)\b/,"Mais leve que *stupid*.","boba".split("|")],
["embarrassed","envergonhado, com vergonha","feel embarrassed",/\bembarrass(ed|ing)?\b/,"Dois *r* e dois *s*. Grávida é *pregnant*.","constrangido".split("|")],
["chat","conversar, bate-papo","chat with friends",/\bchat(s|ted|ting)?\b/,"","bater papo|conversa".split("|")],
["text","mandar mensagem, mensagem","text a friend",/\btext(s|ed|ing)?\b/,"É também o texto de um livro.","texto".split("|")],
["post","postar, publicação","post a photo",/\bpost(s|ed|ing)?\b/,"","publicar|postagem".split("|")],
["hang-out","sair, passar o tempo com amigos","hang out at the park",/\b(hang(s|ing)?|hung) out\b/,"O passado é *hung out*.","sair|ficar de boa".split("|")],
["freak-out","surtar, pirar","Don’t freak out!",/\bfreak(s|ed|ing)? out\b/,"","pirar".split("|")],
["cheer-up","animar, animar-se","cheer up a friend",/\bcheer(s|ed|ing)? ((me|him|her|us|them|you|your \w+) )?up\b/,"","alegrar".split("|")],
["buck","dólar, prata (gíria)","twenty bucks",/\bbucks?\b/,"O jeito solto de dizer *dollar*.","prata|pratas".split("|")],
["selfie","selfie","take a selfie",/\bselfies?\b/],
["dude","cara, mano","Hey, dude!",/\bdudes?\b/,"Só com amigos.","mano".split("|")],
["gross","nojento","a gross smell",/\bgross(er|est)?\b/,"“Grosso” de grossura é *thick*; de mal-educado, *rude*.","nojo".split("|")]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Numa série, alguém diz: *I’m gonna call you.* O que a pessoa vai fazer?",["Vai ligar.","Quer ligar, mas não pode."],0,"*Gonna* é *going to* falado depressa. Errar neste passo não conta."]}],
[{t:"Na fala, três pedaços se juntam:"},{r:[["*going to* + verbo","*I’m **gonna** call you.*"],["*want to* + verbo","*I **wanna** sleep.*"],["*have got to* + verbo","*I **gotta** go.*"]]},
 {q:["d1","*She’s gonna freak out.* O que se esconde em *gonna*?",["*going to*","*want to*"],0,"*She is **going to** freak out*. O *is* continua ali."]}],
[{h:"Meio, meio que"},{r:[["estou meio cansado","*I’m **kind of** tired.*"],["meio que gosto","*I **kind of** like him.*"]]},
 {h:"Palavras que dão tempo de pensar"},{r:[["sabe","*It was, **you know**, weird.*"],["quer dizer","***I mean**, he’s nice.*"],["enfim","***Anyway**, let’s go.*"]]},
 {h:"Onde não usar"},{r:[["com amigos","*I’m **gonna** need more time, **dude**.*"],["no trabalho, por escrito","*I am **going to** need more time.*"]]}],
[{r:[["*I**’m** gonna call.*","Não *I gonna call*.","O *am, is, are* não some."],["*He **wants to** go.*","Não *He wanna go*.","Com *he* e *she*, o verbo leva *-s*, e *wanna* não serve."],["*I’m **kind of** tired.*","Não *I’m half tired*.","“Meio” de quantidade é *half*. “Meio cansado” é *kind of*."],["***I mean**, it’s far.*","Não *It wants to say, it’s far*.","“Quer dizer” não se traduz palavra por palavra."]]}],
[],
[{r:[["vou, quero, tenho que","*gonna, wanna, gotta*"],["meio","*kind of*"],["sabe, quer dizer, enfim","*you know, I mean, anyway*"],["num e-mail de trabalho","*going to, want to, have to*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"gonnawanna",q:"“Eu vou viajar.” Complete:",f:"___ travel.",o:["I gonna","I’m gonna","I’m gonna to"],a:1,why:"O *am* fica, e o *to* já está dentro de *gonna*."},
{p:"gonnawanna",q:"“Ela quer dormir.” Qual está certa?",f:"",o:["She wants to sleep.","She wanna sleep.","She wants sleep to."],a:0,why:"Com *she*, o verbo leva *-s*: *wants to*."},
{p:"gonnawanna",q:"Num e-mail para a chefe, qual combina?",f:"",o:["Gonna be late, dude.","I’m gonna be kind of late.","I am going to be late."],a:2,why:"Por escrito, no trabalho, *going to* inteiro."},
{p:"kindof",q:"“Eu estou meio triste.” Complete:",f:"I’m ___ sad.",o:["half","kind of","middle"],a:1,why:"“Meio triste” é *kind of sad*."},
{p:"youknow",q:"“Quer dizer, eu gosto dela.” Complete:",f:"___, I like her.",o:["It wants to say","Want to say","I mean"],a:2,why:"Para corrigir ou explicar melhor o que você disse, *I mean*."},
{p:"youknow",q:"“Enfim, vamos comer.” Complete:",f:"___, let’s eat.",o:["Anyway","Finally that","In end"],a:0,why:"*Anyway* fecha um assunto e abre outro."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
gonnawanna|Nós vamos nos atrasar.|solto: vamos = gonna; atrasar-se = be late|We {are gonna|will} be late.
gonnawanna|Você quer dançar?|solto: quer = wanna|{Do you wanna|Wanna|You wanna} dance?
gonnawanna|Eu tenho que acordar cedo.|solto: tenho que = gotta|I {gotta|have to|need to|have gotta|must} {wake|get} up early.
gonnawanna|Ele vai adorar isto.|solto: vai = gonna|He {is gonna|will} love {this|it|that}.
kindof|O quarto é meio pequeno.|meio, um pouco = kind of|The {room|bedroom} is {kind of|sort of|a little|a bit|a little bit} small.
kindof|Eu meio que esqueci.|meio que = kind of|I {kind of|sort of} forgot.
kindof|Está meio frio hoje.|meio, um pouco = kind of|{It is {kind of|sort of|a little|a bit|a little bit} cold today|Today it is {kind of|sort of|a little|a bit|a little bit} cold}.
kindof|Ela ficou meio brava.|meio, um pouco = kind of; brava = angry|She {was|got} {kind of|sort of|a little|a bit|a little bit} {angry|mad}.
youknow|Quer dizer, é longe demais.|quer dizer, no começo = I mean|I mean, it is too far.
youknow|Ele é, sabe, diferente.|sabe, no meio da fala = you know|He is, you know, different.
youknow|Enfim, nós perdemos o jogo.|enfim, mudando de assunto = anyway|Anyway, we lost the {game|match}.
youknow|Quer dizer, eu não tenho certeza.|quer dizer, no começo = I mean|I mean, I am not sure.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|gonnawanna|Eu vou contar para ela.|I’m gonna tell her.|I wanna tell her.|I gotta tell her.|*Gonna* soa “gânə”; *wanna*, “uánə”; *gotta*, “gárə”.
L|Eu vou me atrasar.|solto: vou = gonna; atrasar-se = be late|I am gonna be late.#*I’m gonna* vira “aimgânə”.
T|kindof|Então, o encontro. Ele chegou na hora, o que já é meio raro. Ele trouxe flores, e eu sou alérgica a flores. Aí ele pediu peixe e passou meia hora falando do peixe dele, que se chama Kevin. Quer dizer, foi estranho. Mas eu meio que quero conhecer o Kevin.|So, the date. He was on time, which is kind of rare. He brought flowers, and I am allergic to flowers. Then he ordered fish, and he talked for half an hour about his own fish, whose name is Kevin. I mean, it was weird. But I kind of wanna meet Kevin.|How does she feel at the end?|She would like to see him again.|She never wants to see him again.|She is angry about the flowers.|*I kind of wanna meet Kevin*: apesar de tudo, ela quer ver o cara de novo.
L|Quer ver um filme?|solto: quer = wanna|{Wanna|Do you wanna} {see|watch} a movie?#Na fala, o *Do you* some: “uánə síi”.
T|youknow|Você viu a minha mensagem? Tanto faz, eu te conto. O meu chefe entrou na reunião com a câmera ligada e, sabe, sem calça. Quer dizer, ele estava de cueca, mas era uma cueca com patinhos. Ninguém disse nada. No fim, ele perguntou: “Alguma dúvida?” E todo mundo tinha.|Did you see my text? Whatever, I will tell you. My boss joined the meeting with the camera on and, you know, without pants. I mean, he had underwear on, but it had little ducks on it. Nobody said anything. At the end he asked, “Any questions?” And everybody had one.|What was the problem in the meeting?|The boss was not fully dressed.|The camera did not work.|Nobody read the text.|O chefe entrou com a câmera ligada e sem calça, só com a cueca de patinhos.
H|gonnawanna|Eu tenho que ir.|I gotta go.|I got a goal.|I got to go once.|*Gotta* tem um *t* fraquinho, quase um “r” de “caro”: “gárə”.
T|gonnawanna|Mãe, não surta. Eu estou bem, o carro está quase bem, e o portão não está nada bem. Eu ia te mandar uma mensagem, mas achei melhor ligar. Eu vou pagar tudo, prometo. Só me diz uma coisa: aquele portão custou quanto? Mais de cem dólares? Mãe? Você está aí?|Mom, do not freak out. I am fine, the car is almost fine, and the gate is not fine at all. I was gonna text you, but I thought it was better to call. I am gonna pay for everything, I promise. Just tell me one thing: how much was that gate? More than a hundred bucks? Mom? Are you there?|What happened?|The speaker hit the gate with the car.|The speaker bought a new gate.|The speaker lost the car.|O carro está “quase bem” e o portão “nada bem”: bateu no portão.
L|Ele é meio chato, sabe?|meio, um pouco = kind of; chato = boring; sabe = you know|He is kind of {boring|annoying}, you know?#*Kind of* vira “cáində”.
T|w:whatever|Os meus avós têm um grupo de família no celular. O meu avô manda uma selfie toda manhã, sempre só da testa. A minha avó responde a tudo com um cavalo. Ninguém sabe por que o cavalo. Ontem eu contei que consegui um emprego. Vieram doze cavalos. Eu acho que ela ficou orgulhosa.|My grandparents have a family group on the phone. My grandfather sends a selfie every morning, and we only ever see the top of his head. My grandmother answers everything with a horse. Nobody knows why it is a horse. Yesterday I said that I had gotten a job. Twelve horses came. I think she was proud.|How did the grandmother answer the news about the job?|She sent a lot of horses.|She called the speaker.|She sent a selfie.|Ela responde a tudo com um cavalo. Desta vez, vieram doze.
L|Enfim, a gente se fala.|enfim = anyway; a gente se fala = talk to you later|Anyway, {|I will }talk to you later.#*Talk to you* vira “tóctəiə”.
`;

/* ---------- ler ---------- */
const STORY={title:"Right on Time",art:"s34",news:[["jealous","com inveja"],["famous","famoso"],["steps","degraus"],["complain","reclamar"],["hanging","pendurado"],["loud","alto, barulhento"]],
G:`although=embora|mean=querer dizer|freak=surtar (freak out)|relax=relaxar|ever=nunca, alguma vez|tess=nome da sobrinha|walter=nome do tio|marco=nome do irmão de Tess|helen=nome da engenheira|rosa=nome da colega de Tess|mrs=senhora|okafor=sobrenome da vizinha|quinn=sobrenome do dono da loja|hill=morro (aqui, nome da rua)|three=três|weeks=week:semana|tables=table:mesa|middle=meio|street=rua|cared=care:importar-se|traffic=trânsito|bakery=padaria|free=grátis|bread=pão|family=família|mouth=boca|full=cheio|missed=miss:perder|part=parte|neighbor=vizinha|city=cidade|hall=sede|city hall=prefeitura|pajamas=pijama|saw=see:ver|dancing=dance:dançar|selling=sell:vender|soup=sopa|two=dois|asked=ask:pedir|lawyer=advogada|gonna=vai (going to)|wanna=quero (want to)|gotta=tenho que|workshop=oficina|envelope=envelope|open=abrir|paper=papel|together=juntos|university=universidade|accepted=accept:aceitar|september=setembro|oldest=old:mais velho|class=turma|girls=girl:menina|stick=bengala|paid=pay:pagar|twenty=vinte|years=year:ano|ago=atrás|begin=começar|beginning=begin:começar|lost=lose:perder|money=dinheiro|six=seis|silence=silêncio|clock=relógio|blue=azul|above=em cima de|door=porta|needs=need:precisar|wind=dar corda|brought=bring:trazer|tea=chá|night=noite|music=música|stopped=stop:parar|helped=help:ajudar|uncle=tio|stairs=escada|through=através de|wall=parede|radio=rádio|singing=sing:cantar|badly=mal|closed=close:fechar|smiled=smile:sorrir|downstairs=lá embaixo|nine=nove|forty=quarenta|exactly=exatamente|laughed=laugh:rir|slowly=devagar|read=ler|speak=falar|gave=give:dar|eyes=eye:olho|clocks=clock:relógio|people=pessoas`,
text:[
[["Three weeks later, there were tables in the middle of Hill Street, and nobody cared about the traffic.","Três semanas depois, havia mesas no meio da Hill Street, e ninguém ligava para o trânsito."],["“Dude, your family is famous,” said Rosa, with her mouth full of free bread. “I am kind of jealous.”","“Cara, a sua família está famosa”, disse Rosa, com a boca cheia de pão grátis. “Eu estou meio com inveja.”"],["“You missed the best part,” said Tess. “My neighbor went to the city hall in pajamas.”","“Você perdeu a melhor parte”, disse Tess. “A minha vizinha foi à prefeitura de pijama.”"],["“I saw the selfie,” said Rosa. “Everybody saw the selfie.”","“Eu vi a selfie”, disse Rosa. “Todo mundo viu a selfie.”"]],
[["Mr. Quinn was dancing, which was weird. Mrs. Okafor was selling soup for two bucks, although nobody had asked her to.","O senhor Quinn estava dançando, o que era estranho. A senhora Okafor estava vendendo sopa por duas pratas, embora ninguém tivesse pedido."],["“It is for the lawyer,” she said. “She does not wanna take any money. Fine. She is gonna take soup.”","“É para a advogada”, ela disse. “Ela não quer aceitar dinheiro. Tudo bem. Vai aceitar sopa.”"]],
[["Marco was sitting on the steps of the workshop with an envelope in his hands.","Marco estava sentado nos degraus da oficina com um envelope nas mãos."],["“Are you gonna open it?” asked Tess. “I mean, it is only paper.” “What if they say no?” “Then we freak out together.”","“Você vai abrir?”, perguntou Tess. “Quer dizer, é só papel.” “E se eles disserem não?” “Aí a gente surta junto.”"],["He read it slowly, and then he gave it to her, because he could not speak.","Ele leu devagar e depois deu a ela, porque não conseguia falar."],["The university had accepted him.","A universidade tinha aceitado Marco."],["“I am gonna be the oldest guy in the class,” he said at last. “Totally,” said Tess. “Your girls are gonna be so embarrassed.”","“Eu vou ser o cara mais velho da turma”, ele disse, por fim. “Com certeza”, disse Tess. “As suas meninas vão morrer de vergonha.”"]],
[["Walter came out with his stick. “I paid for that twenty years ago,” he said.","Walter saiu com a bengala. “Eu paguei por isso há vinte anos”, ele disse."],["“I was beginning to think that they had lost my money.”","“Eu já estava começando a achar que eles tinham perdido o meu dinheiro.”"],["“I am kind of late,” said Marco. “Relax,” said Walter, and he looked at Helen. “In this family, nobody is ever on time.”","“Eu estou meio atrasado”, disse Marco. “Relaxa”, disse Walter, e olhou para Helen. “Nesta família, ninguém nunca chega na hora.”"]],
[["At six, he asked for silence. The blue clock was hanging above his door.","Às seis, ele pediu silêncio. O relógio azul estava pendurado em cima da porta dele."],["“A clock like this needs two people,” he said. “One to wind it, and one to complain.”","“Um relógio destes precisa de duas pessoas”, ele disse. “Uma para dar corda e uma para reclamar.”"],["Everybody looked at Helen. “I brought tea,” she said.","Todos olharam para Helen. “Eu trouxe chá”, ela disse."]],
[["That night, when the music had stopped, Tess helped her uncle up the stairs.","Naquela noite, quando a música tinha parado, Tess ajudou o tio a subir a escada."],["Through the wall, they could hear a radio, and somebody who was singing badly.","Pela parede, dava para ouvir um rádio e alguém que cantava mal."],["“It is kind of loud, you know,” she said. “Do you want me to talk to her?”","“É meio alto, sabe”, ela disse. “Quer que eu fale com ela?”"],["Walter closed his eyes and smiled. “Do not even think about it,” he said.","Walter fechou os olhos e sorriu. “Nem pense nisso”, ele disse."],["Downstairs, the blue clock rang nine times. For the first time in forty years, it was exactly on time.","Lá embaixo, o relógio azul tocou nove vezes. Pela primeira vez em quarenta anos, estava exatamente na hora certa."]]],
ask:[
{q:"Why is Mrs. Okafor selling soup?",o:["To thank the lawyer","To buy a new radio","To pay for the tunnel"],p:"gonnawanna",why:"*It is for the lawyer. She does not wanna take any money.*"},
{q:"What was in Marco’s envelope?",o:["Good news from the university","Money from his uncle","A letter from the mayor"],p:"youknow",why:"*The university had accepted him.*"},
{q:"What does Walter want Tess to do about the radio?",o:["Nothing at all","Ask the neighbor to turn it down","Buy him another one"],p:"kindof",why:"*Do not even think about it*: ele gosta de ouvir o rádio pela parede."}],
write:{q:"Rosa is jealous. How does she say it to her friend?",start:"I am kind of",pt:"Eu estou meio com inveja.",nota:"meio = kind of; com inveja = jealous",en:"{I am|I feel} {kind of|sort of|a little|a bit|a little bit} jealous{| of you| of your family|, you know}."},
free:{pt:"Mande uma mensagem para um amigo e conte como foi um encontro ou uma festa. Escreva como você falaria.",min:2,max:4,points:[["*gonna*, *wanna* ou *gotta*"," (?:gonna|wanna|gotta|going to|want to|got to) ","I gotta tell you something."],["*kind of*"," (?:kind of|sort of|kinda) ","It was kind of weird."],["*you know*, *I mean* ou *anyway*"," (?:you know|i mean|anyway) ","Anyway, call me later."]],model:"Dude, I gotta tell you about my date. It was kind of weird. I mean, he brought his mother! Anyway, wanna hang out tomorrow?"}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"nap/napped/napped/napping chat/chatted/chatted/chatting text post freak cheer bet/bet/bet/betting kid/kidded/kidded/kidding",
find:{gonnawanna:/ (?:going to|want to|got to) /,kindof:/ (?:kind|sort) of /,youknow:/ (?:you know|i mean|anyway) /},
rules:[
[/ (?:going|want|wants|got) to to /,"gonnawanna","O *to* já está dentro de *gonna*, *wanna* e *gotta*: *gonna **call***."],
[/ (?:i|you|we|they|he|she|nobody) going to /,"gonnawanna","O *am*, *is* ou *are* não some: *I**’m** gonna call*."],
[/ (?:he|she|it) want to /,"gonnawanna","Com *he* e *she*, não use *wanna*: *she **wants to** go*."],
[/ (?:am|are|is) (?:want|got) to /,"gonnawanna","Só *gonna* leva *am, is, are*. Com *wanna* e *gotta*, é direto: *I **wanna** go*."],
[/ (?:going|want|got) to (?!need |feed |bed |bring |sing |ring )(?:\w+ing|\w+ed) /,"gonnawanna","Depois de *gonna*, *wanna* e *gotta*, o verbo fica puro: *gonna **call***."],
[/ do i (?:got|going) to /,"gonnawanna","*I gotta* vai direto, sem *do*."],
[/ (?:half|middle|medium|semi|mean|more or less|kind|sort|type|some) (?!of )(?:tired|weird|strange|silly|embarrassed|gross|like|small|forgot|cold|angry|jealous|boring) /,"kindof","“Meio cansado” é ***kind of** tired*.",/ kind of | sort of /],
[/ (?:kind|sort) of (?:a|the|that) /,"kindof","*Kind of* vai direto, sem *a* nem *that*: *kind of **tired***."],
[/ (?:a|an|the) (?:kind|sort) of /,"kindof","Sem *a* na frente: *I am **kind of** tired*. *A kind of* é “um tipo de”."],
[/ kinds of /,"kindof","Aqui *kind* não muda: *kind of*."],
[/ (?:like|likes|liked|forgot|love) (?:kind|sort) of /,"kindof","*Kind of* vem antes do verbo: *I **kind of** like him*."],
[/ (?:half|half that|middle that|half than) (?=i |he |she |like |forgot )|^ (?:half|middle) /,"kindof","“Meio que” é *kind of*, antes do verbo.",/ kind of /],
[/^ (?:it |that |this |he |i )?(?:want|wants) (?:to )?(?:say|mean|tell|speak) /,"youknow","“Quer dizer” não se traduz palavra por palavra: é ***I mean***.",/^ i mean /],
[/^ (?:i say|means|it means|mean|that means|that is) /,"youknow","Para se corrigir ou explicar melhor, diga ***I mean***.",/^ i mean /],
[/ (?:do you know|did you know|you knew|you knows|understand|you see|knows) /,"youknow","O “sabe” que dá tempo de pensar é ***you know***.",/ you know /],
[/ (?:is|was) know /,"youknow","Faltou o *you*: ***you** know*.",/ you know /],
[/^ (?:finally|at last|in the end|at the end|in end|in resume|in short|so|well|in any way|any way|by the way|after all) /,"youknow","O “enfim” que muda de assunto é ***Anyway***.",/^ anyway /],
[/ (?:make|makes|made|do|did|pull|sleep|have|get|take out|pull out) (?:a )?nap /,"w:nap","Tirar um cochilo é ***take** a nap*."],
[/ (?:make|makes|made|do|did|pull|take out|get|took out) (?:a |the )?selfie /,"w:selfie","Tirar uma selfie é ***take** a selfie*."],
[/ stuffs /,"w:stuff","*Stuff* nunca leva *-s*."],
[/ (?:crush|fall) (?:for|by|in|at|with|to) /,"w:crush","Uma queda **por** alguém é *a crush **on** her*."],
[/ (?:has|have|having) (?:a )?(?:fall|drop|falling|passion) /,"w:crush","A paixãozinha é *crush*: *have a **crush** on her*."],
[/ (?:am|was|is|are|got|felt|being|feel|of) (?:with )?(?:shame|ashamed|shamed|shy) /,"w:embarrassed","Ficar sem graça é *be **embarrassed***. *Ashamed* é ter vergonha de um erro.",/ embarrassed /],
[/ with (?:shame|embarrassed) /,"w:embarrassed","“Com vergonha” é uma palavra só: *embarrassed*."],
[/ (?:am|was|are) (?:constipated|embarazada|embarrassing) /,"w:embarrassed","A situação é *embarrassing*. A pessoa fica *embarrassed*."],
[/ freak(?:s|ed|ing)? (?!out )/,"w:freak-out","Faltou o *out*: *freak **out***."],
[/ hang(?:s|ing)? (?!out )/,"w:hang-out","Faltou o *out*: *hang **out***."],
[/ (?:hanged|hang|hanging) outs? of /,"w:hang-out","É *hang out **with** friends*."],
[/ cheer(?:s|ed|ing)? (?:me|him|her|us|them|you|yourself|your \w+) (?!up )/,"w:cheer-up","Faltou o *up*: *cheer me **up***."],
[/ cheers? up (?:me|him|her|us|them) /,"phrasal","Com *me*, *him*, *her*, a peça fica no fim: *cheer **me** up*."],
[/ (?:text|texted|texting) (?:to|for) (?:me|you|him|her) /,"w:text","*Text* vai direto na pessoa: *text **you***."],
[/ (?:bet|bets) (?:in |on )that /,"w:bet","*Bet* vai direto: *I bet **she** is coming*."],
[/ congratulations? (?:by|to|with|from) /,"prep","Parabéns **por** é *congratulations **on***."],
[/ congratulations (?:on|for) (?:baby|birth) /,"the","Falta dizer qual bebê: *on **the** baby*."],
[/^ congratulation /,"prep","*Congratulations* sempre leva *-s*."]
],
friend:`couch|coach|*Coach* é o treinador. O sofá é *couch*, com *u*.
date|encounter|*Encounter* é encontrar por acaso. O encontro romântico é *date*.
date|meeting|*Meeting* é a reunião. O encontro romântico é *date*.
gross|thick|*Thick* é grosso de grossura. “Nojento” é *gross*.
gross|rude|*Rude* é mal-educado. “Nojento” é *gross*.
silly|stupid|*Stupid* é mais pesado. “Bobo” é *silly*.
silly|fool|*Fool* é a pessoa boba. Para descrever, *silly*.
embarrassed|embarrassing|*Embarrassing* é a situação. A pessoa fica *embarrassed*.
embarrassing|embarrassed|*Embarrassed* é a pessoa. A situação é *embarrassing*.
whatever|anyway|*Anyway* é “enfim”. “Tanto faz” é *whatever*.
anyway|whatever|*Whatever* é “tanto faz”. “Enfim” é *anyway*.
text|message|*Message* também serve. A palavra desta unidade é *text*.
chat|converse|*Converse* é formal demais. Entre amigos é *chat*.
buck|book|*Book* é livro. A prata é *buck*, com *u*.
weird|wired|*Wired* é ligado por fio. “Estranho” é *weird*.
awesome|awful|*Awful* é horrível. “Incrível” é *awesome*.
guy|gay|*Gay* é outra palavra. “Cara” é *guy*, e soa “gái”.
nap|nape|*Nape* é a nuca. O cochilo é *nap*.
post|poster|*Poster* é o cartaz. O verbo é *post*.
bet|beat|*Beat* é bater ou vencer. Apostar é *bet*.
crush|crash|*Crash* é a batida de carro. A paixãozinha é *crush*, com *u*.
hang-out|hangout|O verbo se escreve separado: *hang out*.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"34",title:"Inglês solto, como se fala",sub:"gonna, wanna, kind of, you know",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
