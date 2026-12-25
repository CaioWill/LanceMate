/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 25: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eles devem ter ido embora.|quase certeza, sobre o passado = must have|They must have {left|gone}.
A|O ladrão deve ter entrado pela garagem.|ladrão de casa = burglar|The burglar must have {come|gotten|gone|broken} in through the garage.
A|Ela pode ter esquecido.|é possível = might have|She {might|may|could} have forgotten.
A|Ele não pode ter feito isso.|tenho certeza de que não|He {can not|could not} have done {that|this|it}.
A|O cachorro deve ter deixado essas migalhas.||The dog must have left {those|these|the} crumbs.
A|Talvez eu tenha deixado a chave no carro.|talvez tenha = might have|{I {might|may|could} have|Maybe I} left {the|my} {key|keys} in the car.
A|Alguém deve ter tocado a campainha.|tocar = ring; campainha = doorbell|{Someone|Somebody} must have rung the doorbell.
A|Você não pode ter visto uma sombra.|sombra = shadow|You {can not|could not} have seen a shadow.
A|Eles podem ter se perdido.|se perder = get lost|They {might|may|could} have gotten lost.
A|O bebê pode ter engolido um botão.|engolir = swallow|The baby {might|may|could} have swallowed a button.
A|Deve ter sido o vento.||It must have {|just }been the wind.
A|Não pode ter sido ela.||It {can not|could not} have been her.
A|O suspeito pode ter fugido.|suspeito = suspect; fugir = escape|The suspect {might|may|could} have {escaped|run away|gotten away}.
A|Ele deve ter entrado escondido no porão.|entrar escondido = sneak into; porão = basement|He must have {sneaked|snuck} into the basement.
A|Você deve ter derrubado o envelope.|derrubar, aqui = drop|You must have dropped the envelope.
A|O gato não pode ter virado a maçaneta.|virar = turn; maçaneta = handle|The cat {can not|could not} have turned the {handle|door handle|doorknob}.
A|Talvez nós não tenhamos notado.|talvez não tenha = might not have|{We {might|may} not have noticed|Maybe we did not notice}{| it}.
A|Quem pode ter feito essa mancha?|na pergunta = could have; mancha = stain|Who could have {made|left} {that|this} stain?
A|Para onde eles podem ter ido?|na pergunta = could have|Where could they have gone?
A|O rato deve ter roído o fio.|roer = chew|The mouse must have chewed {|through |on }the wire.
B|Isso é óbvio.||{That|This|It} is obvious.
B|Que estranho!|estranho = odd|{How {odd|strange|weird}|That is {odd|strange|weird}}!
B|Tem uma mancha na camisa.||There is a stain on {the|my|your} shirt.
B|Quem arranhou o carro?||Who scratched the car?
B|O copo tem uma rachadura.|rachadura = crack|{The glass has a crack|There is a crack in the glass}{| in it}.
B|Nós ouvimos passos.|passos, o som = footsteps|We {heard|have heard} {|some }footsteps.
B|O sótão é escuro.|sótão = attic|The attic is dark.
B|Não há provas.|prova, em um caso = evidence, sem plural|There is {no|not any} evidence.
B|Chegou algum pacote?|pacote = package|{Did {any {package|packages}|a package} {arrive|come}|{Has {any|a} package|Have any packages} {arrived|come}}?
B|Suba a escada.|escada da casa = stairs|{Go up|Climb|Take|Walk up} the stairs.
B|A campainha não está funcionando.||The doorbell {is not working|does not work}.
B|A maçaneta está quebrada.||The {handle|door handle|doorknob} is broken.
B|O chão está cheio de migalhas.|migalha = crumb|The floor is {full of|covered in|covered with} crumbs.
B|O cachorro machucou a pata.|pata = paw|The dog {hurt|injured} {its|his} paw.
B|Siga a trilha.||Follow the {trail|path}.
B|Não mastigue com a boca aberta.|mastigar = chew; boca = mouth|Do not chew with your mouth open.
B|Ele entrou escondido na cozinha.||He {sneaked|snuck} into the kitchen.
B|Dói quando eu engulo.||It hurts when I swallow.
B|O suspeito está mentindo?||Is the suspect lying?
B|É possivelmente uma rachadura.|possivelmente = possibly|{It is possibly|It is maybe|It might be|It may be} a crack.
C|A prova estava no envelope.||The evidence was {|inside |}in the envelope.
C|Os passos vinham do sótão.|vinham = were coming|The footsteps {were coming|came} from the attic.
C|Tem arranhões na maçaneta.||There are scratches on the {handle|door handle|doorknob}.
C|O ladrão subiu a escada.||The burglar {went up|climbed|came up|walked up} the stairs.
C|A mancha no porão é estranha.||The stain in the basement is {odd|strange|weird}.
C|A rachadura na garagem é óbvia.||The crack in the garage is obvious.
C|Havia marcas de patas na escada.|marca de pata = paw print|There were paw prints on the stairs.
C|O pacote está possivelmente na garagem.||The package {is possibly|might be|may be} in the garage.
C|A sombra era do gato.|era do gato = was the cat’s|{The shadow was the cat's|It was the cat's shadow}.
C|Eles seguiram uma trilha de migalhas.||They followed a {trail of {crumbs|bread crumbs|breadcrumbs}|crumb trail|bread crumb trail}.
C|O suspeito entrou escondido no porão.||The suspect {sneaked|snuck} into the basement.
C|Quem mastigou o envelope?||Who chewed {|on |up }the envelope?
C|A campainha tocou, mas não havia ninguém.||The doorbell rang, but {there was {nobody|no one}{| there}|{nobody|no one} was there}.
C|Não engula sem mastigar.||Do not swallow without chewing.
C|O gato arranhou a porta do sótão.||The cat scratched the {attic door|door of the attic|door to the attic}.
C|A prova contra o ladrão é óbvia.||The evidence against the burglar is obvious.
C|Eu vi uma sombra estranha na parede.||I saw {an odd|a strange|a weird} shadow on the wall.
C|O ladrão possivelmente tinha uma chave.||The burglar {possibly had|might have had|may have had} a key.
C|O cachorro abriu o pacote com a pata.||The dog opened the package with {its|his} paw.
C|A trilha de passos acaba aqui.|acabar = end|The trail of footsteps {ends|stops} here.
D|Se nós tivéssemos trancado a garagem, o ladrão não teria entrado.|entrar, aqui = get in|If we had locked the garage, the {burglar|thief} would not have {gotten|come|broken} in.
D|Você sabe de quem são esses passos?||Do you know whose footsteps {those|these|they} are?
D|O envelope foi aberto por alguém.||The envelope was opened by {someone|somebody}.
D|Ela perguntou o que tinha no sótão.||She asked {|me }what was in the attic.
D|A mancha não sai.|sair, aqui = come out|The stain {does|will} not come out.
D|Faz anos que eu não vou ao porão.||I have not {been to|gone to|been in} the basement {for|in} years.
D|Eu mandei consertar a campainha.||I {had|got} the doorbell {fixed|repaired}.
D|Embora houvesse provas, ninguém acreditou nela.||{Although|Even though|Though} there was evidence, {nobody|no one} believed her.
D|Eu prefiro ir pela escada.|ir pela escada = take the stairs|I {prefer {to take|taking}|would rather take} the stairs.
D|Você se importaria de carregar este pacote?||{Would|Do} you mind carrying this package?
D|O que está arranhando a porta?||What is scratching {|at }the door?
D|É óbvio que ela gosta de você.||It is obvious {|that }she likes you.
D|Este remédio é grande demais para engolir.|remédio, aqui = pill|This pill is too {big|large} to swallow.
D|Quem foi o primeiro suspeito?||Who was the first suspect?
D|O copo que tem uma rachadura é meu.||The glass {{that|which} has|with} a crack is mine.
D|Se você puxar com força, a maçaneta vai quebrar.|com força = hard|If you pull {hard|too hard}, the {handle|door handle|doorknob} {will|is going to} break.
D|O gato estava lavando a pata.||The cat was {washing|cleaning|licking} its paw.
D|Ela tem medo da própria sombra.|a própria = her own|She is {afraid|scared} of her own shadow.
D|Mastigue devagar.||Chew slowly.
D|Eles costumavam sair escondidos à noite.|sair escondido = sneak out|They used to sneak out {at|during the|in the} night.
E|É estranho que ele não tenha ligado.||It is {odd|strange|weird} {|that }he {has not|did not} {called|call}.
E|Esta trilha vai até o lago.||This {trail|path} {goes|leads} to the lake.
E|Limpe as migalhas da mesa.|limpar, aqui = clean … off|{Clean|Wipe} the crumbs off the table.
E|É possivelmente o melhor restaurante da cidade.||It is possibly the best restaurant in {the city|town}.
E|Eu devo ter deixado o celular no táxi.||I must have left my {phone|cell phone} in the {taxi|cab}.
E|Você deve estar brincando!|brincar, de piada = kid|You must be {kidding|joking}!
E|Ela deve ter ficado feliz.||She must have been happy.
E|Eles ainda não chegaram. Pode ter acontecido alguma coisa.||They have not arrived yet. Something {might|may|could} have happened.
E|Onde eu posso ter deixado os meus óculos?|na pergunta = could have|Where could I have {left|put} my glasses?
E|Eu não gostei nada disso.|nada, aqui = at all|I did not like {it|that|this} at all.
E|Você deve ter trabalhado muito hoje.||You must have worked {hard|a lot|very hard} today.
E|Talvez ela não tenha visto a sua mensagem.||{She {might|may} not have seen|Maybe she {did not see|has not seen}} your message.
E|A que horas o pacote vai chegar?||{What time|When} {will the package|is the package going to} {arrive|come}?
E|Você ouviu a campainha?||Did you hear the doorbell?
E|Deve ter sido caro.||{It|That} must have been expensive.
E|Por que a luz está acesa?|acesa = on|Why {is the light|are the lights} on?
E|Eu devo ter pegado o ônibus errado.||I must have {taken|caught|gotten on} the wrong bus.
E|Não se preocupe. Ele pode ter perdido o ônibus.||Do not worry. He {might|may|could} have missed the bus.
E|Alguém bateu na porta?|bater na porta = knock on|Did {someone|somebody|anyone|anybody} knock {on|at} the door?
E|Você me assustou!||You {scared|frightened|startled} me!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["suspect","suspeito","the main suspect",/\bsuspects?\b/,"A pessoa: *SÂspect*, com a força no começo."],
["evidence","prova, evidência","find evidence",/\bevidence\b/,"Sem plural: *a lot of evidence*. A prova da escola é *test*."],
["burglar","ladrão de casa","catch the burglar",/\bburglars?\b/,"Entra nas casas. O ladrão em geral é *thief*.","ladrão|assaltante".split("|")],
["stain","mancha","a coffee stain",/\bstains?\b/],
["scratch","arranhar, arranhão","scratch the door",/\bscratch(es|ed|ing)?\b/],
["crack","rachadura","a crack in the wall",/\bcracks?\b/],
["shadow","sombra","a shadow on the wall",/\bshadows?\b/,"É a sombra com forma. À sombra da árvore é *shade*."],
["footstep","passo","hear footsteps",/\bfootsteps?\b/,"Quase sempre no plural: *footsteps*."],
["basement","porão","in the basement",/\bbasements?\b/],
["attic","sótão","a dark attic",/\battics?\b/],
["garage","garagem","open the garage",/\bgarages?\b/,"A força fica no fim: “garáj”."],
["envelope","envelope","open the envelope",/\benvelopes?\b/,"A força fica no começo: “ÉNvelôup”."],
["package","pacote, encomenda","a heavy package",/\bpackages?\b/],
["stairs","escada","go up the stairs",/\bstairs\b/,"A escada da casa, sempre no plural. A de mão é *ladder*.","escadas|degraus".split("|")],
["doorbell","campainha","ring the doorbell",/\bdoorbells?\b/],
["handle","maçaneta, cabo","the door handle",/\bhandles?\b/,"","alça".split("|")],
["crumb","migalha","bread crumbs",/\bcrumbs?\b/,"O *b* não soa: “crâm”."],
["paw","pata","the dog’s paw",/\bpaws?\b/],
["trail","trilha, rastro","follow the trail",/\btrails?\b/],
["odd","estranho","an odd noise",/\bodd\b/,"Os números ímpares também são *odd*.","esquisito|ímpar".split("|")],
["obvious","óbvio","an obvious mistake",/\bobvious\b/],
["possibly","possivelmente","possibly true",/\bpossibly\b/,"","talvez".split("|")],
["sneak","ir escondido, sem ser visto","sneak into the house",/\b(sneak(s|ed|ing)?|snuck)\b/,"No passado: *sneaked* ou *snuck*.","entrar escondido|andar escondido|sair escondido".split("|")],
["swallow","engolir","swallow a pill",/\bswallow(s|ed|ing)?\b/],
["chew","mastigar, roer","chew the food",/\bchew(s|ed|ing)?\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","As luzes estão apagadas e o carro sumiu. “Eles devem ter saído.” Como diria?",["They must have left.","They should have left.","They must left."],0,"É uma dedução sobre algo que já passou. Errar neste passo não conta."]}],
[{r:[["*They **must have** left.*","Devem ter ido embora. Quase certeza: as luzes estão apagadas."],["*They **might have** left.*","Podem ter ido embora. É só uma possibilidade."],["*They **can’t have** left.*","Não podem ter ido embora. Quase certeza de que não: o carro está aqui."]]},
 {q:["d1","*She must have forgotten.* Quem fala viu ela esquecer?",["Sim, com certeza","Não, está concluindo"],1,"*Must have* é uma conclusão a partir de pistas."]},
 {q:["d2","*He might have missed the bus.* É certeza?",["Sim","Não"],1,"*Might have* deixa em aberto: pode ter perdido, pode não ter."]}],
[{t:"As três têm a mesma montagem: **a certeza + have + a terceira forma**."},
 {r:[["quase certo","They **must have** left."],["é possível","They **might have** left."],["quase certo que não","They **can’t have** left."],["talvez não","They **might not have** left."]]},
 {t:"*May have* e *could have* também servem para “pode ter”."},
 {h:"Na pergunta"},{t:"Use *could*: *Who **could have** done this? Where **could** they **have** gone?*"},
 {t:"Na fala: *must have* soa “mâstav”, *might have* soa “máitav”. Muitos americanos dizem *couldn’t have* no lugar de *can’t have*."}],
[{r:[["*He must **have left**.*","Não *He must left*.","Falta o *have*, que não muda nunca."],["*He **must** have left.*","*He **should** have left* é “ele deveria ter saído”.","*Must have* conclui. *Should have* reclama."],["*He **might** have left.*","Não *He can have left*.","*Can have* não serve para “pode ter”."],["*He **can’t** have left.*","Não *He doesn’t must have left*.","A certeza de que não é *can’t have*."]]}],
[],
[{r:[["Deve ter","*He **must have** left.*"],["Pode ter, talvez tenha","*He **might have** left.*"],["Não pode ter","*He **can’t have** left.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"musthave",q:"A rua está molhada. “Deve ter chovido.” Complete:",f:"It ___ rained.",o:["must","must have","should have"],a:1,why:"Uma conclusão sobre o passado: *must have* + a terceira forma."},
{p:"mighthave",q:"“Ela pode ter perdido o ônibus.” Não tenho certeza. Complete:",f:"She ___ missed the bus.",o:["might have","can have","must"],a:0,why:"“Pode ter”, sem certeza, é *might have*."},
{p:"canthave",q:"“Ele não pode ter comido tudo.” Complete:",f:"He ___ eaten everything.",o:["must not","did not can","can’t have"],a:2,why:"A certeza de que não aconteceu é *can’t have*."},
{p:"musthave",q:"Qual delas é uma conclusão, e não uma reclamação?",f:"",o:["You should have called.","You must have called.","You had to call."],a:1,why:"*Must have* conclui: “você deve ter ligado”. *Should have* é “deveria ter ligado”."},
{p:"mighthave",q:"“Talvez eles não tenham visto.” Complete:",f:"They might ___ seen it.",o:["have not","not","not have"],a:2,why:"O *not* vem logo depois de *might*: *might not have*."},
{p:"w:evidence",q:"“Não há provas.” No caso do roubo. Complete:",f:"There is no ___.",o:["evidences","evidence","test"],a:1,why:"*Evidence* não tem plural. *Test* é a prova da escola."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
musthave|Deve ter chovido ontem à noite.||It must have rained last night.
musthave|Vocês devem ter se divertido.|se divertir = have fun|You must have had {fun|a good time|a great time}.
musthave|Ele deve ter pegado o meu casaco.||He must have taken my {coat|jacket}.
musthave|Ela deve ter saído cedo.||She must have left early.
mighthave|Ele pode ter mudado de ideia.|mudar de ideia = change his mind|He {might|may|could} have changed his mind.
mighthave|Eu posso ter cometido um erro.||I {might|may|could} have made a mistake.
mighthave|Eles podem ter ido para casa.||They {might|may|could} have gone home.
mighthave|Talvez ele não tenha entendido.|talvez não tenha = might not have|{He {might|may} not have understood|Maybe he did not understand}.
canthave|Você não pode ter lido o livro inteiro!||You {can not|could not} have read the {whole|entire} book!
canthave|Eles não podem ter ido longe.|longe = far|They {can not|could not} have gone far.
canthave|Ela não pode ter dito isso.||She {can not|could not} have said {that|this}.
canthave|Não pode ter sido fácil.||It {can not|could not} have been easy.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|musthave|Ele deve ter saído.|He must have left.|He must leave.|He just left.|*Must have* soa “mâstav”: as duas palavras viram uma.
L|Deve ter sido o cachorro.||It must have been the dog.#*Must have been* soa “mâstavbin”.
T|musthave|Quando nós chegamos do cinema, a porta dos fundos estava aberta. Nada tinha sumido. Tinha comida no chão, o lixo estava virado, e umas marcas pequenas iam da mesa até o jardim. O meu marido riu primeiro.|When we came back from the movies, the back door was open. Nothing was missing. There was food on the floor, the trash was on its side, and small prints went from the table to the garden. My husband laughed first.|Who was probably in the house?|An animal.|A burglar.|A friend.|Comida no chão, marcas pequenas até o jardim e nada roubado: deve ter sido um bicho.
L|Ela pode ter se esquecido de você.|é possível = might have|She might have forgotten you.#*Might have* soa “máitav”.
T|mighthave|Oi, sou eu. São sete e meia, e eu estou na frente do restaurante há meia hora. Você não atende o celular. Ou eu errei o dia, ou você está no trânsito. Me ligue quando ouvir isto.|Hi, it is me. It is seven thirty, and I have been in front of the restaurant for half an hour. You are not answering your phone. Either I got the wrong day, or you are in traffic. Call me when you hear this.|What does the caller know for sure?|The other person is not there.|The other person is in traffic.|They chose the wrong day.|O trânsito e o dia errado são só possibilidades. Certeza, só uma: a outra pessoa não chegou.
H|canthave|Eles não podem ter nos ouvido.|They can’t have heard us.|They can hear us.|They have never heard us.|Em *can’t*, o *a* é aberto e o *t* corta a palavra no fim.
T|w:evidence|A polícia acha que foi o vizinho, porque ele tinha uma chave. Mas ele estava no hospital naquela noite, e três enfermeiras falaram com ele. Alguém mais tem uma chave. É essa pessoa que nós precisamos achar.|The police think that it was the neighbor, because he had a key. But he was in the hospital that night, and three nurses spoke to him. Somebody else has a key. That is the person we need to find.|What does the speaker believe?|The neighbor did not do it.|The neighbor lied to the nurses.|Nobody had a key.|Três enfermeiras falaram com ele no hospital: ele não pode ter estado lá.
L|Eles não podem ter ido longe.|longe = far|They can’t have gone far.#*Can’t have* soa “quéntav”.
T|w:stain|Não fique bravo. Eu lavei a sua camisa branca com as minhas meias vermelhas. Eu sei, eu sei. A boa notícia é que rosa combina muito com você. A má notícia é que a camisa também ficou menor.|Do not be angry. I washed your white shirt with my red socks. I know, I know. The good news is that pink looks great on you. The bad news is that the shirt is also smaller now.|What happened to the shirt?|It changed color and size.|It got lost in the laundry.|It has a hole.|A camisa branca ficou rosa e menor.
L|Quem pode ter feito isso?|na pergunta = could have|Who could have done this?#*Could have* soa “cúdav”.
`;

/* ---------- ler ---------- */
const STORY={title:"Somebody Was Here",art:"s25",news:[["empty","vazio"],["square","quadrado"],["dust","poeira"],["fresh","recente"],["silver","de prata"],["whispered","sussurrou"],["photograph","fotografia"]],
G:`sixty=sessenta|ladder=escada de mão|can't=não poder|checked=check:conferir|picked=pick up:pegar|hammer=martelo|sound=som, barulho|visitor=visita|warm=quente|soft=leve, macio|tea=chá|cup=xícara|tess=nome da sobrinha|marco=nome do irmão de Tess|walter=nome do tio|okafor=sobrenome da vizinha|mrs=senhora|workshop=oficina|clocks=clock:relógio|clock=relógio|sunday=domingo|both=os dois|empty=vazio|square=quadrado|pale=claro|dust=poeira|fresh=recente, fresco|silver=de prata, prata|expensive=caro|whispered=whisper:sussurrar|photograph=fotografia|locked=lock:trancar|front=da frente|back=de trás|forced=force:forçar|blue=azul|face=mostrador (do relógio)|wall=parede|wide=largo|small=pequeno|thin=fino|shoe=sapato|nose=nariz|stopped=stop:parar|quiet=silencioso|suddenly=de repente|above=acima|biscuit=biscoito|cat=gato|laughed=laugh:rir|gray=cinza|chair=cadeira|knee=joelho|young=jovem|fountain=chafariz|nobody=ninguém|key=chave|six=seis|police=polícia|thief=ladrão|money=dinheiro|drawer=gaveta|wooden=de madeira|box=caixa|hill=morro (aqui, nome da rua)|noise=barulho|slowly=devagar|floor=chão|leg=perna|eat=comer|smiled=smile:sorrir|picture=foto|woman=mulher|lost=lose:perder`,
text:[
[["On Sunday afternoon, Tess and Marco went back to the workshop on Hill Street.","No domingo à tarde, Tess e Marco voltaram à oficina da Hill Street."],["The front door was locked, and nothing looked wrong.","A porta da frente estava trancada, e nada parecia errado."],["Marco had the key. It was the first time that he had come back since the accident.","Marco tinha a chave. Era a primeira vez que ele voltava desde o acidente."],["Inside, more than sixty clocks were making the same quiet noise.","Lá dentro, mais de sessenta relógios faziam o mesmo barulho baixinho."],["But on the wall, above the broken ladder, there was a pale, empty square.","Mas na parede, acima da escada quebrada, havia um quadrado claro e vazio."]],
[["“The blue clock must have been there,” said Tess.","“O relógio azul devia estar ali”, disse Tess."],["“It can’t have been there last week,” said Marco. “Look at the dust.”","“Na semana passada ele não podia estar”, disse Marco. “Olhe a poeira.”"],["Everything in that room was gray with dust.","Tudo naquela sala estava cinza de poeira."],["Tess looked. There was no dust in the square at all.","Tess olhou. Não havia poeira nenhuma no quadrado."],["“You are wrong,” she said. “Somebody took it a day or two ago. It might have been the same night.”","“Você está errado”, ela disse. “Alguém levou faz um ou dois dias. Pode ter sido na mesma noite.”"]],
[["Marco checked the drawers. The money was still there, and so were three silver watches.","Marco conferiu as gavetas. O dinheiro ainda estava lá, e três relógios de prata também."],["“A burglar would have taken these,” he said. “They are expensive.”","“Um ladrão teria levado estes”, ele disse. “Eles são caros.”"],["“Then it can’t have been a burglar,” said Tess. “It was somebody who only wanted one thing.”","“Então não pode ter sido um ladrão”, disse Tess. “Foi alguém que só queria uma coisa.”"]],
[["He sat down and tried to think. Uncle Walter did not have many visitors, and he never talked about that clock.","Ele se sentou e tentou pensar. O tio Walter não recebia muitas visitas e nunca falava daquele relógio."]],
[["They went to the back door. There were fresh scratches around the handle.","Eles foram até a porta dos fundos. Havia arranhões recentes em volta da maçaneta."],["Suddenly they heard footsteps above their heads. Slow, soft footsteps.","De repente, eles ouviram passos acima da cabeça. Passos lentos e leves."],["“Uncle Walter lives alone,” whispered Marco. “Who could that be?”","“O tio Walter mora sozinho”, sussurrou Marco. “Quem pode ser?”"],["“The door was locked,” Tess whispered back. “They must have used a key.”","“A porta estava trancada”, Tess sussurrou de volta. “Devem ter usado uma chave.”"],["Tess picked up a hammer, and they went up the stairs without a sound.","Tess pegou um martelo, e eles subiram a escada sem fazer barulho."]],
[["In the kitchen, a big gray cat was sitting on the table and eating a biscuit.","Na cozinha, um gato cinza e grande estava sentado na mesa, comendo um biscoito."],["Marco laughed so hard that he had to sit down.","Marco riu tanto que teve que se sentar."],["“You must have made those scratches too,” he said to the cat.","“Você também deve ter feito aqueles arranhões”, ele disse ao gato."]],
[["But Tess was not laughing. She was looking at the chair by the window.","Mas Tess não estava rindo. Ela olhava para a cadeira perto da janela."],["On it, there was a cup of tea, and it was still warm.","Nela havia uma xícara de chá, e ainda estava quente."],["Next to the cup, somebody had left an old photograph.","Ao lado da xícara, alguém tinha deixado uma fotografia antiga."],["A young man and a young woman were sitting by a fountain. He was holding a clock with a blue face.","Um rapaz e uma moça estavam sentados perto de um chafariz. Ele segurava um relógio de mostrador azul."],["“That is Uncle Walter,” said Tess. “But who is she?”","“Esse é o tio Walter”, disse Tess. “Mas quem é ela?”"]]],
ask:[
{q:"How did Tess know that somebody took the clock a short time ago?",o:["There was no dust in the empty square.","The front door was broken.","The cat was on the table."],p:"musthave",why:"*There was no dust in the square at all.* Se fizesse tempo, haveria poeira."},
{q:"Why did they think that it was not a burglar?",o:["The money and the watches were still there.","The back door had scratches.","Walter lives alone."],p:"canthave",why:"*A burglar would have taken these.* O dinheiro e os relógios de prata ficaram."},
{q:"What shows that a person had just been upstairs?",o:["The tea was still warm.","The cat was eating a biscuit.","The clocks were working."],p:"w:footstep",why:"*There was a cup of tea, and it was still warm.* Um gato não faz chá."}],
write:{q:"What do you think happened to the clock?",start:"Somebody must",pt:"Alguém deve ter levado o relógio.",nota:"levar, aqui = take",en:"{Somebody|Someone} must have {taken|stolen} {it|the clock|the blue clock}."},
free:{pt:"Você chega em casa: a janela está aberta e o bolo sumiu. Escreva o que deve ter acontecido e o que não pode ter acontecido.",min:2,max:4,points:[["uma conclusão com *must have*"," must have ","The dog must have eaten it."],["uma possibilidade com *might have*, *may have* ou *could have*"," (?:might|may|could) (?:not )?have ","I might have left the window open."],["uma certeza de que não: *can’t have* ou *couldn’t have*"," (?:can|could) not have ","It can’t have been my son."]],model:"The dog must have eaten the cake. It can’t have been my son, because he is at school. I might have left the window open this morning."}};

/* ---------- regras desta unidade no corretor ---------- */
const PP="(?:been|gone|done|known|seen|taken|given|come|told|made|had|lost|left|gotten|got|bought|brought|forgotten|fallen|said|eaten|broken|stolen|rung|snuck|run|put|hidden|caught|heard|understood|read|worked|escaped|swallowed|dropped|chewed|turned|noticed|missed|rained|changed|happened|sneaked)";
const TUTOR={verbs:"scratch swallow chew crack stain sneak/sneaked",
find:{musthave:/ must have \w+/,mighthave:/ (?:might|may) (?:not )?have (?!a |to )\w+| could (?:i|you|he|she|it|we|they) have \w+| who could have \w+/,canthave:/ (?:can|could) not have (?!a |to )\w+/},
rules:[
[/ must (?:has|had) /,"musthave","Depois de *must*, o *have* não muda: *must have* + a terceira forma."],
[new RegExp(" must "+PP+" "),"musthave","Faltou o *have*: “deve ter” é *must have* + a terceira forma."],
[/ must to (?:have )?/,"musthave","*Must* não leva *to*: *must have* + a terceira forma.",/ must have /],
[/ should have /,"musthave","*Should have* é “deveria ter”, uma reclamação. A conclusão “deve ter” é *must have*.",/ must have /],
[/ (?:ought|had) to have /,"musthave","A conclusão “deve ter” é *must have*.",/ must have /],
[/ must have (?:went|did|saw|took|gave|ate|broke|forgot|came|was|were|be|go|do|leave|eat|take|rang|ring|sneak|chew|drop|come|get|rain|work) /,"musthave","Depois de *must have* vai a terceira forma, como *gone*, *eaten*, *left*."],
[/ must be /,"musthave","*Must be* fala de agora: “deve ser”. “Deve ter sido” é *must have been*.",/ must have been /],
[/ can not be /,"canthave","*Can’t be* fala de agora: “não pode ser”. “Não pode ter sido” é *can’t have been*.",/ can not have been /],
[/ must (?!have|be|not)\w+ /,"musthave","Já passou, então falta o *have*: *must have* + a terceira forma.",/ must have /],
[/ (?:might|may|could) have (?:went|did|saw|took|gave|ate|broke|forgot|came|was|were|be|go|do|leave|eat|take|get|swallow|escape|forget|happen|miss) /,"mighthave","Depois de *might have* vai a terceira forma, como *gone*, *eaten*, *forgotten*."],
[/ (?:might|may) (?:not )?(?:has|had) /,"mighthave","Depois de *might*, o *have* não muda: *might have*."],
[new RegExp(" (?:might|may) (?:not )?"+PP+" "),"mighthave","Faltou o *have*: “pode ter” é *might have* + a terceira forma."],
[/ (?:do|does|did) not (?:can|must|might|could) /,"canthave","*Can* e *must* não usam *do*: a certeza de que não é *can’t have*."],
[/ can not (?:has|had) /,"canthave","Depois de *can’t*, o *have* não muda: *can’t have*."],
[new RegExp(" can not "+PP+" "),"canthave","Faltou o *have*: “não pode ter” é *can’t have* + a terceira forma."],
[/ can not (?!have|be)\w+ /,"canthave","Já passou: “não pode ter” é *can’t have* + a terceira forma.",/ can not have /],
[/ could not (?!have|be)\w+ /,"canthave","*Couldn’t* sozinho é “não conseguiu”. “Não pode ter” é *can’t have* ou *couldn’t have*.",/ can not have /],
[/ can not have (?:went|did|saw|took|gave|ate|broke|came|was|were|be|go|do|see|turn|say) /,"canthave","Depois de *can’t have* vai a terceira forma, como *gone*, *done*, *been*."],
[/ (?:should|would) not have /,"canthave","“Não pode ter” é uma certeza: *can’t have*. *Should not have* é “não deveria ter”.",/ can not have /],
[/ (?<!not )can (?:(?:i|you|he|she|it|we|they) )?have /,"mighthave","Para “pode ter” no passado, *can have* não serve. Use *might have*; na pergunta, *could have*.",/ (?:might|could) (?:\w+ )?have /],
[/ must have /,"mighthave","*Must have* é “deve ter”, quase certeza. “Pode ter” é *might have*.",/ might (?:not )?have /],
[/ (?:might|may) have /,"musthave","*Might have* é só “pode ter”. “Deve ter”, quase certeza, é *must have*.",/ must have /],
[/ (?:a|an|many) evidences? | evidences /,"w:evidence","*Evidence* não se conta: sem *a* e sem plural."],
[/ stair /,"w:stairs","A escada da casa é sempre no plural: *stairs*."],
[/ enter(?:ed|s|ing)? hidden /,"w:sneak","“Entrar escondido” é um verbo só: *sneak into*."]
],
friend:`evidence|proof|*Proof* é a prova final, que não deixa dúvida. As pistas de um caso são *evidence*.
evidence|test|*Test* é a prova da escola. A de um caso é *evidence*.
burglar|robber|*Robber* rouba com ameaça, como num banco. Quem entra na casa é *burglar*.
stairs|ladder|*Ladder* é a escada de mão. A da casa é *stairs*.
shadow|shade|*Shade* é ficar à sombra, longe do sol. A sombra com forma é *shadow*.
footstep|step|*Steps* também serve. Aqui o curso treina *footsteps*, o som de quem anda.
paw|foot|*Foot* é o pé de gente. A pata do bicho é *paw*.
paw|leg|*Leg* é a perna. A pata é *paw*.
basement|attic|*Attic* é o sótão, em cima. O porão, embaixo, é *basement*.
attic|basement|*Basement* é o porão, embaixo. O sótão, em cima, é *attic*.
crack|scratch|*Scratch* é arranhão. A rachadura é *crack*.
scratch|crack|*Crack* é rachadura. O arranhão é *scratch*.
stain|spot|*Spot* é uma pintinha ou um lugar. A sujeira que não sai é *stain*.
swallow|chew|*Chew* é mastigar. Engolir é *swallow*.
chew|swallow|*Swallow* é engolir. Mastigar é *chew*.`,
same:`perhaps => maybe
<sneak> in to => <sneak> into
snuck => sneaked
broken in => come in`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"25",title:"Deve ter, pode ter, não pode ter",sub:"must have, might have, can’t have",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
