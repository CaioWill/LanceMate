/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 29: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|O homem sentado ali é o meu chefe.|sentado = sitting|The man {|who is |that is }{sitting|seated} {there|over there} is my boss.
A|O carro roubado ontem era meu.|roubado = stolen|The car {|that was |which was }stolen yesterday was mine.
A|Quem é a mulher de lenço vermelho?|de, para roupa = in; lenço = scarf|Who is the woman {in|with|wearing|who is wearing|that is wearing} {the|a} red scarf?
A|A menina encostada na parede é a minha prima.|encostada = leaning|The girl {|who is |that is }leaning {against|on} the wall is my cousin.
A|As fotos tiradas em Paris são lindas.|tirada = taken|The {photos|pictures} {|that were |which were }taken in Paris are {beautiful|gorgeous}.
A|O cachorro latindo lá fora é do vizinho.||The dog {|that is |which is }barking {outside|out there} {is {the|my|our} neighbor's|belongs to {the|my|our} neighbor}.
A|Eu vi um homem de tatuagem no pescoço.|de, para parte do corpo = with; pescoço = neck|I saw a man {with|who had|that had} a {tattoo on his neck|neck tattoo}.
A|A bicicleta abandonada no parque é dela.||The {bicycle|bike} {|that was |which was }{abandoned|left} {in|at} the park is hers.
A|Quem são as pessoas esperando lá fora?||Who are the people {|who are |that are }waiting {outside|out there}?
A|Os sapatos feitos na Itália custam mais.||{The shoes|Shoes} {|that are |which are }made in Italy cost more.
A|O homem careca de óculos está te encarando.|careca = bald; encarar = stare at|The bald man {with|in|wearing|with the} glasses is staring at you.
A|Eu ouvi alguém assobiando na rua.||I heard {someone|somebody} whistling {in|on} the street.
A|A casa construída pelo meu avô foi vendida.||The house {|that was |which was |that }built by my {grandfather|grandpa} {was|has been} sold.
A|A criança engatinhando debaixo da mesa é a minha filha.|engatinhar = crawl|The {child|kid} {|who is |that is }crawling {under|underneath} the table is my daughter.
A|O retrato pintado por ela está no museu.||The portrait {|that was |which was }painted by her is {in|at} the museum.
A|O policial perseguindo o ladrão caiu.||The {police officer|policeman|cop|officer} {|who was |that was }chasing the {thief|burglar|robber} fell{| down}.
A|Um bebê de meias listradas estava dormindo no carrinho.|de, para roupa = in; carrinho de bebê = stroller|A baby {in|with|wearing} striped socks was {sleeping|asleep} in the stroller.
A|Eu não conheço a mulher ajoelhada na frente da porta.|ajoelhar = kneel|I do not know the woman {|who is |that is }kneeling {|down }in front of the door.
A|Nenhuma das pessoas convidadas veio.|nenhuma das = none of the|None of the {people {|who were |that were }invited|invited people} {came|have come|showed up}.
A|A mulher de cadeira de rodas ganhou a corrida.||The woman {in|using} {a|the} wheelchair won the race.
B|Eu comprei uma jaqueta de couro.||I bought a leather jacket.
B|A camisa listrada é minha.||The striped shirt is mine.
B|A manga está rasgada.|rasgada = torn|The sleeve is {torn|ripped}.
B|O que tem no seu bolso?||What {is|do you have} in your pocket?
B|Ela perdeu um brinco.||She lost {an|one} earring.
B|Este colar era da minha avó.||This necklace {was my {grandmother's|grandma's}|belonged to my {grandmother|grandma}}.
B|A pulseira é de ouro.||The bracelet is {gold|made of gold}.
B|A minha mochila está pesada.||My backpack is heavy.
B|O meu pai é careca.||My {father|dad} is bald.
B|O vendedor de rua foi embora.|vendedor de rua = street vendor|The street vendor {left|went away|has left|is gone}.
B|A fonte fica no meio da praça.||The fountain is in the {middle|center} of the square.
B|Não encare os outros.|encarar = stare at|Do not stare at {other people|others|people}.
B|Ela fez que sim com a cabeça.|fazer que sim com a cabeça = nod|She nodded{| yes| her head}.
B|Por que o cachorro está latindo?||Why is {the|that|your} dog barking?
B|O bebê ainda não engatinha.||The baby {does not crawl yet|still does not crawl|is not crawling yet|can not crawl yet}.
B|Não se encoste na parede.|se encostar = lean|Do not lean {on|against} the wall.
B|Eles abandonaram o barco.||They abandoned the {boat|ship}.
B|Você tem alguma tatuagem?||Do you have {any tattoos|a tattoo|any tattoo}?
B|Está frio, então leve um cachecol.|levar com você = take|It is cold, so {take|bring} a scarf{| with you}.
B|Eu não sei assobiar.||I {can not|do not know how to} whistle.
C|O cachorro latiu para a cadeira de rodas.|latir para = bark at|The dog barked at the wheelchair.
C|O carrinho de bebê é mais leve do que a cadeira de rodas.||The {stroller|baby carriage} is lighter than the wheelchair.
C|O vendedor de rua vende pulseiras de couro.||The {street |}vendor sells leather bracelets.
C|Esta mochila de couro é cara.||This leather backpack is expensive.
C|Ela escondeu o colar no bolso.||She hid the necklace in {her|the} pocket.
C|O brinco caiu na fonte.||The earring fell {into|in} the fountain.
C|O homem careca se ajoelhou perto da fonte.|ajoelhar-se = kneel|The bald man {knelt|kneeled}{| down} {near|by|close to} the fountain.
C|A camisa listrada não tem mangas.||The striped shirt {has no sleeves|does not have {|any }sleeves}.
C|A manga esconde a tatuagem.||The sleeve {hides|covers} the tattoo.
C|No retrato, ela está usando um cachecol e um colar.||{In the portrait, she is wearing a scarf and a necklace|She is wearing a scarf and a necklace in the portrait}.
C|O vendedor fez que sim e pôs a pulseira no bolso.|vendedor de rua = vendor|The {street |}vendor nodded and put the bracelet in his pocket.
C|Ele se ajoelhou para procurar o brinco.||He {knelt|kneeled}{| down} to {look|search} for the earring.
C|O cachorro perseguiu o carrinho de bebê.||The dog {chased|ran after|was chasing} the stroller.
C|Nós perseguimos o homem de mochila.|de, para objeto = with|We chased the man {with|carrying|wearing} {the|a} backpack.
C|O bebê engatinhou até a porta e encarou o gato.||The baby crawled {to|up to|toward|towards} the door and stared at the cat.
C|Ele se encostou na mesa e assobiou.||He leaned {on|against} the table and whistled.
C|Alguém abandonou este retrato na rua.||{Someone|Somebody} {abandoned|has abandoned} this portrait {in|on} the street.
C|Ela não respondeu, só fez que sim.||She did not {answer|reply|respond}, {|but }she {just|only} nodded.
C|Quanto custa aquela jaqueta de couro?||How much {is that leather jacket|does that leather jacket cost}?
C|Você viu a minha pulseira nova?||{Have you seen|Did you see} my new bracelet?
D|Se eu tivesse coragem, faria uma tatuagem.|fazer uma tatuagem = get a tattoo|If I had {|the }courage, I would get a tattoo.
D|A minha mochila deve ter sido roubada.||{My backpack must have been stolen|{Someone|Somebody} must have stolen my backpack}.
D|Você sabe de quem é este cachecol?||Do you know {whose scarf this is|whose this scarf is|who this scarf belongs to|who owns this scarf}?
D|O retrato está sendo pintado.||The portrait is being painted.
D|Ela admitiu ter roubado o colar.||She admitted {|to }{stealing|having stolen|taking} the necklace.
D|Eu queria não ser careca.|queria, aqui = I wish|I wish {|that }I {were|was} not bald.
D|Até as seis, o vendedor de rua vai ter vendido tudo.||{By six, the {street |}vendor will have sold everything|The {street |}vendor will have sold everything by six}.
D|Embora a jaqueta seja de couro, ela não é cara.||{Although|Even though|Though} the jacket is {leather|made of leather}, it is not expensive.
D|O cachorro não parou de latir a noite toda.|a noite toda = all night|The dog did not stop barking all night{| long}.
D|Por que eles abandonaram o projeto?||Why did they {abandon|give up on} the project?
D|A fonte foi construída há um século.||The fountain was built {a century|a hundred years|one hundred years} ago.
D|Ele continuou me encarando.|continuar fazendo = keep doing|He kept {|on }staring at me.
D|Se você se encostar na porta, ela abre.||If you lean {on|against} the door, it {opens|will open}.
D|Ela perguntou onde eu tinha comprado os brincos.||She asked {|me }where I {had bought|bought|had gotten|got} the earrings.
D|Eles nos ajudaram com a cadeira de rodas.||They {helped|have helped} us with the wheelchair.
D|Esta pulseira é barata demais para ser de ouro.||This bracelet is too cheap to be {gold|made of gold|a gold one}.
D|Eu não sei o que tem no bolso dele.||I do not know what {is|he has} in his pocket.
D|A mãe cujo carrinho de bebê quebrou pediu ajuda.||The mother whose stroller broke {|down }asked for help.
D|A minha filha começou a engatinhar.||My daughter {started|began|has started} {crawling|to crawl}.
D|Ele não disse nada, mas fez que sim.||He {did not say anything|said nothing}, but {|he }nodded.
E|Por que você está assobiando?||Why are you whistling?
E|O gato está perseguindo um rato.|rato pequeno = mouse|The cat is chasing a {mouse|rat}.
E|Dobre as mangas.|dobrar para cima = roll up|Roll up {your|the} sleeves.
E|Eu prefiro a gravata listrada.|gravata = tie|I prefer the striped tie.
E|Os meus joelhos doem quando eu me ajoelho.|joelho = knee|{My knees hurt when I kneel{| down}|When I kneel{| down}, my knees hurt}.
E|Quem é a pessoa do seu lado?||Who is the person {next to|beside|sitting next to} you?
E|Você conhece alguém que fala japonês?|japonês = Japanese|Do you know {anyone|anybody|someone|somebody} {who|that} {speaks|can speak} Japanese?
E|O que você está olhando?||What are you {looking|staring} at?
E|Ela tem cabelo curto.||{She has short hair|Her hair is short}.
E|Eu não me lembro do rosto dele.||I {do not|can not} remember his face.
E|Tem alguém na porta.||There is {someone|somebody} at the door.
E|Qual deles é o seu irmão?||Which {one|one of them|of them} is your brother?
E|Ele é mais velho do que parece.|parecer = look|He is older than he {looks|seems}.
E|Como é a aparência dela?|aparência = look like|What does she look like?
E|Eu te vi ontem na rua.||{I saw you {on|in} the street yesterday|Yesterday, I saw you {on|in} the street}.
E|Nós estávamos sentados no fundo.|no fundo = in the back|We were {sitting|seated} {in|at} the back.
E|Cuidado com o cachorro.||{Be careful with|Beware of|Watch out for} the dog.
E|Por que você está usando o meu casaco?||Why are you wearing my {coat|jacket}?
E|Ninguém me reconheceu.||{Nobody|No one} recognized me.
E|Onde você comprou este chapéu?||Where did you {buy|get} this hat?
`;

/* ---------- palavras ---------- */
const W=[
["wheelchair","cadeira de rodas","push the wheelchair",/\bwheelchairs?\b/,"Quem usa está *in a wheelchair*."],
["stroller","carrinho de bebê","push the stroller",/\bstrollers?\b/,"No Reino Unido, *pushchair*.","carrinho".split("|")],
["leather","couro, de couro","a leather jacket",/\bleather\b/,"O *ea* soa “é”: “LÉther”."],
["striped","listrado","a striped shirt",/\bstriped\b/,"Uma batida só: “straipt”.","de listras".split("|")],
["sleeve","manga de roupa","a long sleeve",/\bsleeves?\b/,"","manga".split("|")],
["pocket","bolso","in my pocket",/\bpockets?\b/],
["earring","brinco","a silver earring",/\bearrings?\b/,"*Ear*, orelha, com *ring*, anel."],
["necklace","colar","a gold necklace",/\bnecklaces?\b/,"Soa “NÉclas”."],
["bracelet","pulseira","a leather bracelet",/\bbracelets?\b/],
["scarf","cachecol, lenço","a warm scarf",/\bscar(f|fs|ves)\b/],
["backpack","mochila","a heavy backpack",/\bbackpacks?\b/],
["tattoo","tatuagem","get a tattoo",/\btattoos?\b/,"O forte é o fim: “taTU”."],
["bald","careca","a bald man",/\bbald\b/,"Soa “bôld”. *Bold* é ousado."],
["lean","encostar-se, apoiar-se","lean on the wall",/\blean(s|ed|ing)?\b/,"","apoiar|inclinar".split("|")],
["kneel","ajoelhar-se","kneel on the floor",/\bkne(el|els|eled|eling|lt)\b/,"O *k* não soa: “níl”. Passado: *knelt*.","ajoelhar".split("|")],
["chase","perseguir, correr atrás","chase the bus",/\bchas(e|es|ed|ing)\b/],
["vendor","vendedor de rua","a street vendor",/\bvendors?\b/,"O de loja é *salesperson*.","ambulante|camelô|vendedor".split("|")],
["fountain","fonte, chafariz","sit by the fountain",/\bfountains?\b/,"Só a de água. A origem é *source*."],
["portrait","retrato","a portrait of my grandfather",/\bportraits?\b/],
["stare","encarar, olhar fixo","stare at the wall",/\bstar(e|es|ed|ing)\b/,"Sempre com ***at***.","fitar".split("|")],
["nod","fazer que sim com a cabeça","nod and smile",/\bnod(s|ded|ding)?\b/,"","acenar|assentir".split("|")],
["whistle","assobiar, apito","whistle a song",/\bwhistl(e|es|ed|ing)\b/,"O *t* não soa: “uíssəl”.","assobio".split("|")],
["bark","latir, latido","bark at the cat",/\bbark(s|ed|ing)?\b/,"Latir para é *bark **at***."],
["abandon","abandonar","abandon the car",/\babandon(s|ed|ing)?\b/],
["crawl","engatinhar, rastejar","crawl under the bed",/\bcrawl(s|ed|ing)?\b/]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","“O homem sentado ali é o meu chefe.” Como diria?",["The man sat there is my boss.","The man sitting there is my boss.","The man sits there is my boss."],1,"*Sitting there* mostra qual homem é. Errar neste passo não conta."]}],
[{r:[["*the man **sitting** there*","O homem faz a ação: *-ing*."],["*the car **stolen** yesterday*","O carro recebe a ação: terceira forma."],["*the woman **in** the red scarf*","De lenço vermelho: roupa com *in*."]]},
 {q:["d1","*The dog chasing the cat* e *the dog chased by the cat*: em qual o cachorro foge?",["No primeiro","No segundo"],1,"*Chased by the cat*: o cachorro recebe a ação, então o gato corre atrás dele."]}],
[{h:"Dois jeitos de dizer qual"},{r:[["completo","the man **who is** sitting there"],["curto","the man sitting there"],["completo","the car **that was** stolen"],["curto","the car stolen yesterday"]]},
 {t:"Tire *who is* ou *that was*, os dois juntos, e a frase continua certa."},
 {h:"O “de” que descreve"},{r:[["roupa","a man **in** a striped shirt"],["corpo ou objeto","a man **with** a beard, **with** a backpack"],["cadeira de rodas","a woman **in** a wheelchair"]]}],
[{r:[["*the man **sitting** there*","Não *the man sat there*, nem *the man who sitting there*.","Ou *who is sitting*, ou só *sitting*."],["*the car **stolen** yesterday*","Não *the car stealing yesterday*.","O carro não rouba ninguém."],["*the woman **with** blue eyes*","Não *the woman of blue eyes*.","Para descrever, o “de” nunca é *of*."],["*The house built by him **was sold**.*","Não *The house was built by him was sold*.","A frase tem um verbo principal só."]]}],
[],
[{r:[["Faz a ação","*the dog **barking** outside*"],["Recebe a ação","*the photos **taken** in Paris*"],["De roupa, de corpo","***in** a red coat, **with** a beard*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"whodoing",q:"“A moça falando com o Leo é médica.” Complete:",f:"The girl ___ to Leo is a doctor.",o:["talks","talking","talked"],a:1,why:"Ela faz a ação: *the girl **talking** to Leo*."},
{p:"whodoing",q:"“Quem é o menino que está chorando?” Complete:",f:"Who is the boy ___?",o:["who crying","cries","crying"],a:2,why:"Ou *who is crying*, ou só *crying*."},
{p:"whatdone",q:"“O bolo feito pela Ana acabou.” Complete:",f:"The cake ___ by Ana is gone.",o:["made","making","was made"],a:0,why:"O bolo recebe a ação: *made by Ana*. O verbo da frase é *is*."},
{p:"whatdone",q:"“As cartas escritas por ele são longas.” Complete:",f:"The letters ___ by him are long.",o:["writing","written","wrote"],a:1,why:"Terceira forma de *write*: *written*."},
{p:"inwith",q:"“Você viu um menino de camisa azul?” Complete:",f:"Did you see a boy ___ a blue shirt?",o:["of","on","in"],a:2,why:"Roupa é com *in*."},
{p:"w:stare",q:"“Por que ele está me encarando?” Complete:",f:"Why is he staring ___ me?",o:["at","to","for"],a:0,why:"Encarar alguém é *stare **at***."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
whodoing|A mulher dirigindo o ônibus é a minha tia.||The woman {|who is |that is }driving the bus is my aunt.
whodoing|Quem é o menino cantando?||Who is the boy {|who is |that is }singing?
whodoing|Os homens trabalhando no telhado estão cansados.||The men {|who are |that are }working on the roof are tired.
whodoing|Eu conheço a menina dançando com ele.||I know the girl {|who is |that is }dancing with him.
whatdone|O dinheiro encontrado no táxi era meu.||The money {|that was |which was }found in the taxi was mine.
whatdone|A comida servida no avião estava fria.||The food {|that was |which was }served on the plane was cold.
whatdone|Os livros escritos por ela são engraçados.||The books {|that were |which were |that are }written by her are funny.
whatdone|Esta é a janela quebrada pela bola.||This is the window {|that was |which was }broken by the ball.
inwith|O homem de chapéu preto é o meu tio.||The man {in|with|wearing} the black hat is my uncle.
inwith|Uma menina de cabelo comprido abriu a porta.||A girl with long hair opened the door.
inwith|Você conhece a mulher de casaco verde?||Do you know the woman {in|with|wearing} the green coat?
inwith|O menino de olhos azuis é meu primo.||The boy with {|the }blue eyes is my cousin.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|whatdone|O cachorro perseguido pelo gato.|The dog chased by the cat.|The dog chasing the cat.|The dog chose the cat.|*Chased by*: o *d* encosta no *b*. Em *chasing* há um “ing” no fim.
L|Quem é o homem encostado no carro?||Who is the man leaning on the car?#*Leaning on* se junta: “líningon”.
T|inwith|Atenção, por favor. Nós estamos com um menino de uns cinco anos na entrada principal. Ele está de camiseta verde e boné, e diz que o nome dele é Batman. Os pais podem vir buscar o menino. Ele já comeu dois sorvetes.|Attention, please. We have a boy who is about five years old at the main entrance. He is wearing a green shirt and a hat, and he says that his name is Batman. His parents can come and get him. He has already eaten two ice creams.|What has happened?|A child is lost.|A child is having a birthday party.|A child stole some ice cream.|O aviso descreve o menino e pede que os pais venham: ele se perdeu.
L|As janelas quebradas ontem já foram trocadas.|trocar por outro = replace|The windows broken yesterday have already been replaced.#*Have already been* encolhe: “əvolrédibin”.
T|w:stare|Tem um homem no ônibus que me encara todo dia. Ontem eu perdi a paciência e perguntei qual era o problema. Ele ficou vermelho e pediu desculpas. Ele disse que eu pareço a filha dele, que mora na Austrália. Nós conversamos até o meu ponto.|There is a man on the bus who stares at me every day. Yesterday I lost my patience and asked what the problem was. His face turned red, and he apologized. He said that I look like his daughter, who lives in Australia. We talked until my stop.|Why does the man stare?|He misses his daughter.|He is angry.|He wants the speaker’s seat.|A pessoa parece a filha dele, que mora longe: é saudade.
H|whodoing|O homem parado ali.|The man standing there.|The man stands there.|The man standing here.|O *-ing* de *standing* faz uma batida a mais, e *there* tem o som de *th*.
T|whatdone|Esta mesa foi feita com madeira de um barco abandonado. Está vendo este risco? É do gelo de uma viagem ao Alasca. A maioria dos clientes quer que eu tire o risco. Então eu conto a história, e eles pagam mais para eu deixar.|This table was made with wood from an abandoned boat. Do you see this scratch? It comes from the ice on a trip to Alaska. Most customers want me to remove it. Then I tell them the story, and they pay more to keep it.|Why do customers change their minds?|The story makes the scratch special.|The price goes down.|The scratch disappears.|Depois de ouvir a história, eles até pagam mais para manter o risco.
L|A mulher de azul está fazendo que sim.|de azul = in blue; fazer que sim = nod|The woman in blue is nodding.#*Nodding* em inglês americano soa “nórin”.
T|whodoing|Olha esta foto. O bebê engatinhando debaixo da mesa sou eu. A mulher rindo é a minha mãe. O homem dormindo na cadeira é o meu pai. E aquele braço no canto é do meu tio, que cortou a própria cabeça em todas as fotos da família.|Look at this photo. The baby crawling under the table is me. The woman laughing is my mother. The man sleeping in the chair is my father. And that arm in the corner is my uncle’s. He cut off his own head in every family photo.|Who probably took the photo?|The uncle.|The father.|The mother.|Só o braço dele aparece, e ele sempre corta a própria cabeça: era ele com a câmera na mão.
L|Ela viu alguém correndo.||She saw somebody running.#*Somebody running*: o *d* quase some.
`;

/* ---------- ler ---------- */
const STORY={title:"The Woman by the Fountain",art:"s29",news:[["stick","bengala"],["fired","demitiu"],["goodbye","adeus"],["pigeons","pombos"],["nothing","nada"]],
G:`hill=morro (aqui, nome da rua)|dared=dare:ter coragem|arm=braço|finally=até que enfim|tess=nome da sobrinha|marco=nome do irmão de Tess|walter=nome do tio|helen=nome da mulher da foto|moore=sobrenome de Helen|bed=cama|soup=sopa|photo=foto|hands=hand:mão|word=palavra|chair=cadeira|kitchen=cozinha|name=nome|engineer=engenheira|city=cidade|sunday=domingo|june=junho|stranger=desconhecido|dress=vestido|ice=gelo (ice cream: sorvete)|cream=creme (ice cream: sorvete)|clock=relógio|myself=eu mesmo|summer=verão|mayor=prefeito|tunnel=túnel|street=rua|drawing=desenho|river=rio|beneath=embaixo de|fired=fire:demitir|abroad=no exterior|night=noite|safe=seguro, guardado|goodbye=adeus|letter=carta|folded=fold:dobrar|paper=papel|afraid=com medo|opened=open:abrir|unfolded=unfold:desdobrar|slowly=devagar|forty=quarenta|year=ano|years=year:ano|courage=coragem|everybody=todo mundo|except=menos, exceto|yourself=você mesmo|exactly=exatamente|square=praça|dry=seco|leaves=leaf:folha|pigeons=pigeon:pombo|children=child:criança|sold=sell:vender|scarves=scarf:cachecol|older=old:velho|smiled=smile:sorrir|lady=senhora|blue=azul|coat=casaco|four=quatro|buys=buy:comprar|pointed=point:apontar|turned=turn:virar-se|around=em volta|silver=prateado|hair=cabelo|stick=bengala|surprised=surpreso|tea=chá|nothing=nada (for nothing: à toa)|monday=segunda-feira|brother=irmão|began=begin:começar`,
text:[
[["On Monday, Tess took the old photo to the hospital.","Na segunda, Tess levou a foto antiga para o hospital."],["Walter was sitting in bed with a bowl of soup. She put the photo in his hands without a word.","Walter estava sentado na cama com uma tigela de sopa. Ela pôs a foto nas mãos dele sem dizer nada."],["He stared at it for so long that the soup got cold.","Ele ficou olhando para ela por tanto tempo que a sopa esfriou."],["“Who is the woman sitting next to you?” asked Tess.","“Quem é a mulher sentada do seu lado?”, perguntou Tess."],["“Helen Moore,” he said. “She was the best engineer in the city.”","“Helen Moore”, ele disse. “Ela era a melhor engenheira da cidade.”"]],
[["“It was a Sunday in June. She was wearing a striped dress and one earring, because she had lost the other one in the fountain.","“Era um domingo de junho. Ela estava de vestido listrado e com um brinco só, porque tinha perdido o outro na fonte."],["The clock was the first one that I made myself. I gave it to her that day.”","O relógio foi o primeiro que eu mesmo fiz. Eu dei para ela naquele dia.”"]],
[["He told them the rest slowly.","Ele contou o resto devagar."],["That summer, the mayor wanted a tunnel under Hill Street, and Helen made the drawing.","Naquele verão, o prefeito queria um túnel embaixo da Hill Street, e Helen fez o desenho."],["Then she discovered the river beneath the houses, and she asked them to stop.","Depois ela descobriu o rio embaixo das casas e pediu que parassem."],["The men paying for the tunnel did not want to hear about a river. They fired her in one day.","Os homens que pagavam pelo túnel não queriam ouvir falar de rio. Eles a demitiram num dia só."],["Nobody dared to build it after that, but nobody gave her another job, so she went to work abroad.","Ninguém teve coragem de construir depois disso, mas ninguém deu outro emprego a ela, então ela foi trabalhar no exterior."]],
[["“The night before she left, she brought the clock back,” said Walter.","“Na noite antes de ir embora, ela trouxe o relógio de volta”, disse Walter."],["“She said, ‘Keep it safe. I will come back for it.’”","“Ela disse: ‘Guarde bem. Eu vou voltar para buscar.’”"],["“Years later, when I put Marco’s letter inside, I saw a folded paper.","“Anos depois, quando pus a carta do Marco lá dentro, eu vi um papel dobrado."],["I thought that it was a goodbye letter, and I was too afraid to open it.”","Eu achei que era uma carta de adeus e tive medo demais para abrir.”"],["He looked at Marco. “I told you that you had courage for everybody except yourself. I knew exactly what I was talking about.”","Ele olhou para Marco. “Eu te disse que você tinha coragem para todo mundo, menos para si mesmo. Eu sabia exatamente do que estava falando.”"]],
[["That afternoon, Tess and Marco went to the square in the photo.","Naquela tarde, Tess e Marco foram à praça da foto."],["The fountain was still there, but it was dry and full of leaves.","A fonte ainda estava lá, mas estava seca e cheia de folhas."],["Two children were chasing pigeons, and a bald man with a tattoo on his arm sold scarves on the corner.","Duas crianças corriam atrás dos pombos, e um homem careca de tatuagem no braço vendia cachecóis na esquina."],["Tess showed him the photo. “Do you know this woman? She is forty years older now.”","Tess mostrou a foto a ele. “O senhor conhece esta mulher? Ela está quarenta anos mais velha agora.”"],["He smiled. “The lady in the blue coat? She comes every day at four. She never buys anything.”","Ele sorriu. “A senhora de casaco azul? Ela vem todo dia às quatro. Nunca compra nada.”"],["Then he pointed behind them. “She is right there.”","Então ele apontou para trás deles. “Ela está bem ali.”"]],
[["They turned around.","Eles se viraram."],["A woman with silver hair was sitting by the fountain and leaning on a stick.","Uma mulher de cabelo prateado estava sentada perto da fonte, apoiada numa bengala."],["She did not look surprised at all.","Ela não parecia nem um pouco surpresa."],["“You must be Tess,” she said. “Finally. I was starting to think that I had made that tea for nothing.”","“Você deve ser a Tess”, ela disse. “Até que enfim. Eu já estava começando a achar que tinha feito aquele chá à toa.”"]]],
ask:[
{q:"Why did Helen lose her job?",o:["She told the truth about the river.","She lost the drawing.","She wanted to work abroad."],p:"whodoing",why:"Ela descobriu o rio e pediu para parar. *The men paying for the tunnel did not want to hear about a river.*"},
{q:"Why did Walter never open the folded paper?",o:["He was afraid of what it said.","He did not know that it was there.","Marco asked him not to."],p:"whatdone",why:"*I thought that it was a goodbye letter, and I was too afraid to open it.*"},
{q:"Who was in Walter’s kitchen before Tess and Marco?",o:["Helen","Mr. Dale","The man selling scarves"],p:"inwith",why:"Ela diz que fez *that tea*: o chá que ainda estava quente na cozinha dele."}],
write:{q:"Who was sitting by the fountain?",start:"A woman",pt:"Uma mulher de cabelo prateado estava sentada lá.",nota:"prateado = silver",en:"{A|The} woman {with|who had} silver hair was {sitting|seated} {there|by the fountain|near the fountain}."},
free:{pt:"Descreva uma foto da sua família: quem está nela e o que cada um está fazendo.",min:2,max:4,points:[["uma pessoa com *-ing*, como *the man sitting*"," (?:man|woman|girl|boy|baby|child|kid|people|person|one|dog|cat|men|women) (?:who is |who are |that is )?\\w+ing ","The man sitting is my father."],["*in* ou *with* para descrever"," (?:man|woman|girl|boy|baby|child|kid|person|one|dog|cat) (?:\\w+ing (?:\\w+ ){0,3})?(?:in|with) ","The girl in the red dress is Ana."],["um lugar ou uma data, como *taken in*, *behind* ou *next to*"," (?:taken|behind|next to|in front of|near|under|by) ","It was taken in Bahia."]],model:"This is a photo taken in Bahia. The man sitting next to my mother is my uncle. The girl in the striped dress is me, and I am eating ice cream."}};

/* ---------- regras desta unidade no corretor ---------- */
const WHO="(?:man|men|woman|girl|boy|dog|people|child|kid|officer|policeman|cop|baby|somebody|someone|person)",
WHAT="(?:car|photos|pictures|shoes|house|portrait|bicycle|bike|money|food|books|window|windows|people)",
DONE="(?:stolen|taken|made|built|painted|abandoned|left|found|served|written|broken|invited)";
const TUTOR={verbs:"lean kneel/knelt/knelt chase stare nod/nodded/nodded/nodding whistle/whistled/whistled/whistling bark abandon crawl",
find:{whodoing:new RegExp(" "+WHO+" (?:who is |that is )?(?!looking for)\\w+ing "),whatdone:new RegExp(" "+WHAT+" (?:that was |that were )?"+DONE+" "),inwith:new RegExp(" "+WHO+" (?:in|with) ")},
rules:[
[/ (?:who|that|which) (?!is |are |was |were |(?:some|any|every|no)?thing |morning |evening |wedding |building |spring |king |ring |string |during |bring |sing )\w+ing /,"whodoing","Ou *who **is** sitting*, ou só *sitting*. *Who* sozinho com *-ing* não existe."],
[new RegExp(" (?:who|that|which) (?:stolen|taken|painted|abandoned|found|served|written|broken|invited|built) "),"whatdone","Ou *that **was** stolen*, ou só *stolen*.",new RegExp(" (?:that was |that were )?"+DONE)],
[/ seating /,"whodoing","“Sentado” é ***sitting***. *Seating* é a arrumação dos lugares."],
[new RegExp(" "+WHO+" (?:sits?|sat|leans?|leaned|barks?|barked|waits?|waited|crawls?|crawled|chases?|chased|kneels?|knelt|kneeled|whistles?|whistled|drives?|drove|sings?|sang|works?|worked|dances?|danced|laying|wait) "),"whodoing","Quem faz a ação leva *-ing*: *the man **sitting** there*.",new RegExp(" "+WHO+" (?:who is )?\\w+ing ")],
[new RegExp(" "+WHAT+" (?:stealing|taking|making|building|painting|abandoning|leaving|finding|serving|writing|breaking|inviting) "),"whatdone","Quem recebe a ação usa a terceira forma: *the car **stolen** yesterday*."],
[new RegExp("^ (?:the )?"+WHAT+" (?:was|were|is|are) "+DONE+" .*(?: was | were | is | are | cost | has )"),"whatdone","A frase ficou com dois verbos principais. Tire o primeiro *was*: *the car stolen yesterday was mine*."],
[new RegExp("^ (?:the )?"+WHO+" is \\w+ing .* is "),"whodoing","A frase ficou com dois verbos principais. Tire o primeiro *is*: *the man sitting there is my boss*."],
[new RegExp(" "+WHAT+" (?:stole|took|maked|builded|stealed|taked|wrote|broke) "),"whatdone","Aqui vai a terceira forma: *stolen*, *taken*, *made*, *built*, *written*."],
[new RegExp(" "+WHO+" (?:of|from) (?!the (?:two|three))(?:the |a )?\\w+"),"inwith","O “de” que descreve nunca é *of*: roupa é com ***in***, corpo ou objeto é com ***with***.",new RegExp(" "+WHO+" (?:in|with) ")],
[/ (?:with|on|at|of) (?:a |the )?wheelchair (?!is)/,"inwith","De cadeira de rodas é ***in** a wheelchair*.",/ in a wheelchair /],
[new RegExp(" "+WHO+" (?:in|on) (?:a |the )?(?:tattoo|long hair|short hair|blue eyes|backpack)"),"inwith","Corpo e objeto são com ***with***. *In* é para roupa."],
[new RegExp(" "+WHO+" (?:on|at|by|to) (?:a |the )?(?:red|black|green|striped|scarf|hat|coat)"),"inwith","Roupa é com ***in***: *the woman **in** the red scarf*."],
[/ star(?:e|es|ed|ing) (?!at |back )\w+/,"w:stare","Encarar alguém é *stare **at***."],
[/ bark(?:s|ed|ing)? (?:to|for|against|in|on) /,"w:bark","Latir para é *bark **at***."],
[/ (?:of|from|in) leather /,"w:leather","O material vem antes, sem *of*: *a **leather** jacket*.",/ leather /],
[/ (?:did|made|make|makes|said|moved|gave) (?:that |a |an )?(?:yes|sign|head|her head|his head) /,"w:nod","Fazer que sim com a cabeça é um verbo só: *nod*.",/ nod/],
[/ is a bald (?!man|person|head)/,"w:bald","*Bald* descreve, então vai sem *a*: *My father is bald*."],
[/ how (?:is|does) (?:\w+ )look like | how (?:is|does) (?:\w+ )?look /,"quest","Para a aparência, a pergunta é ***What does** she look like?*",/ look like /],
[/ (?:make|do) (?:a |any )?tattoos? /,"w:tattoo","Fazer uma tatuagem é ***get** a tattoo*."]
],
friend:`scarf|handkerchief|*Handkerchief* é o lenço de assoar o nariz. O do pescoço é *scarf*.
stroller|cart|*Cart* é o carrinho de compras. O de bebê é *stroller*.
stroller|car|*Car* é o carro. O carrinho de bebê é *stroller*.
fountain|source|*Source* é a origem. O chafariz é *fountain*.
bald|bold|*Bold* é ousado. Careca é *bald*.
necklace|collar|*Collar* é a gola ou a coleira. O colar é *necklace*.
earring|ring|*Ring* é o anel. O brinco é *earring*.
vendor|seller|*Seller* é quem vende em geral. O da rua é *vendor*.
backpack|bag|*Bag* é qualquer bolsa. A mochila é *backpack*.
stare|look|*Look* é olhar. Olhar fixo, encarar, é *stare*.
stare|start|*Start* é começar. Encarar é *stare*.
chase|follow|*Follow* é seguir. Correr atrás para pegar é *chase*.
portrait|picture|*Picture* é qualquer imagem. O retrato de alguém é *portrait*.
leather|letter|*Letter* é a carta. O couro é *leather*.
crawl|creep|Bebê engatinhando é *crawl*.
sleeve|slave|*Slave* é outra palavra, bem diferente. A manga é *sleeve*.
striped|stripped|*Stripped* é despido. Listrado é *striped*, com um *p*.
tattoo|tatoo|Escreve-se *tattoo*, com dois *t* e dois *o*.
pocket|purse|*Purse* é a bolsa. O bolso é *pocket*.`,
same:"over there => there"
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"29",title:"O homem sentado ali, o carro roubado",sub:"the man sitting there, the car stolen yesterday",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
