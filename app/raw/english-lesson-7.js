/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 7: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Este travesseiro é mais macio que o meu.||This pillow is softer than mine.
A|Esta é a jaqueta mais barata da loja.||This is the cheapest jacket in the {store|shop}.
A|O espelho é mais pesado que a prateleira.||The mirror is heavier than the shelf.
A|A nossa rua é mais estreita que a sua.||Our street is narrower than yours.
A|Este é o sofá mais confortável de todos.|de todos = of all|This is the most comfortable {sofa|couch} of {all|them all|all of them}.
A|A cortina nova é melhor do que a velha.||The new {curtain is better than the old {one|curtain}|curtains are better than the old {ones|curtains}}.
A|Qual é a caixa mais pesada?||{{Which|What} is the heaviest box|Which box is {the|} heaviest}?
A|Esta luminária é tão útil quanto a outra.|tão … quanto = as … as|This lamp is as useful as the other {one|lamp}.
A|O meu cobertor não é tão grande quanto o seu.|tão … quanto = as … as|My blanket is not {as|so} big as yours.
A|A gaveta de cima é mais larga que a de baixo.|de cima = top; de baixo = bottom|The top drawer is wider than the bottom {one|drawer}.
A|Este é o pior espelho da casa.||This is the worst mirror in the house.
A|As toalhas brancas são mais macias.|branca = white|The white towels are softer.
A|A pia do banheiro é menor que a da cozinha.|pia do banheiro = bathroom sink|The bathroom sink is smaller than {the kitchen {sink|one}|the one in the kitchen}.
A|Este tamanho é mais confortável.||This size is more comfortable.
A|Pagar em dinheiro é mais barato.|em dinheiro = with cash|{{Paying|To pay} {with|in|by} cash is cheaper|It is cheaper to pay {with|in|by} cash}.
A|A liquidação deste ano é maior que a do ano passado.|ano passado = last year|This year's sale is bigger than last year's {|sale}.
A|Esta é a coisa mais útil que eu já comprei.|coisa = thing|This is the most useful thing {that|} I have ever bought.
A|O corredor é tão estreito quanto a porta.|corredor = hall; tão … quanto = as … as|The {hall|hallway|corridor} is as narrow as the door.
A|Meu quarto é maior do que era antes.||My {room|bedroom} is bigger than it {was|used to be} {before|}.
A|Ela escolheu a cortina mais cara.||She {chose|picked} the most expensive {curtain|curtains}.
B|Onde fica o provador? Eu quero experimentar isto.|provador = fitting room|Where is the fitting room? I {want to|would like to} try this on.
B|Esta jaqueta não serve em mim.|servir no corpo = fit|This jacket {does not fit me|does not fit}.
B|Você tem este em um tamanho maior?||Do you have {this {|one} in|} a {bigger|larger} size?
B|Eu perdi o recibo.||I {lost|have lost} the receipt.
B|Posso pagar em dinheiro?||{Can|May|Could} I pay {in|with|by} cash?
B|Os livros estão na prateleira de cima.|de cima = top|The books are on the top shelf.
B|Ela dobrou o cobertor e o guardou na gaveta.|dobrar = fold; guardar = put|She folded the blanket and put it in the drawer.
B|Você pode devolver a jaqueta amanhã.|devolver na loja = return|You can return the jacket tomorrow.
B|A liquidação termina no domingo.|terminar = end|The sale ends on Sunday.
B|Há uma toalha limpa no banheiro.|limpa = clean|There is a clean towel in the bathroom.
B|A luminária não está funcionando.|funcionar = work|The lamp {is not working|does not work}.
B|Feche a cortina, por favor.||{{Please|} close the {curtain|curtains}|Close the {curtain|curtains}{,|} please}.
B|Eu não consigo escolher uma cor.|cor = color|I {can not|am not able to} {choose|pick} a color.
B|Estes sapatos não são confortáveis.||These shoes are not comfortable.
B|A pia está cheia de pratos.|cheia de = full of; prato de louça = plate|The sink is full of {plates|dishes}.
B|Esta caixa é pesada demais para mim.|pesada demais = too heavy|This box is too heavy for me.
B|O rio não é largo aqui.||The river is not wide here.
B|Por que você devolveu o travesseiro?|passado|Why did you {return the pillow|take the pillow back|take back the pillow}?
B|Um mapa é mais útil do que você pensa.||A map is more useful than you think{| it is}.
B|Ela experimentou três jaquetas.||She tried on three jackets.
C|O recibo está na gaveta da cozinha.||The receipt is in the kitchen drawer.
C|Qual é o tamanho mais popular?|popular = popular|{What|Which} is the most popular size?
C|Dinheiro vivo ainda é útil em vilas pequenas.||Cash is still useful in small {villages|towns}.
C|Nós compramos esta luminária em uma liquidação.|em uma liquidação = on sale|We bought this lamp {on sale|{in|at|during} a sale}.
C|O espelho não passa pela porta estreita.|passar (caber) = fit; pela = through|The mirror {does|will} not {fit|go} through the narrow door.
C|Este é o cobertor mais quente que nós temos.|quente e gostoso = warm|This is the warmest blanket {that|} we have.
C|Eles escolheram a prateleira mais larga.||They chose the widest shelf.
C|A sua mala é mais leve do que parece.|leve = light; parecer = look|Your {suitcase|bag} is lighter than it {looks|seems}.
C|Nunca pague sem pedir o recibo.|conselho direto; sem = without|Never pay without {asking for|getting} {the|a} receipt.
C|O travesseiro mais macio nem sempre é o melhor.|nem sempre = not always|The softest pillow is not always the best {|one}.
C|Você já devolveu alguma coisa sem recibo?|alguma vez; alguma coisa = something|Have you ever returned {something|anything} without {a|the} receipt?
C|A pia nova é mais funda.|funda = deep|The new sink is deeper.
C|Experimente este. É menos caro.|experimentar roupa = try on; menos = less|Try this {one|} on. It is {less expensive|cheaper}.
C|As lojas do centro são mais baratas que as do shopping.|do centro = downtown; do shopping = at the mall|{The downtown {stores|shops}|The {stores|shops} downtown|Downtown {stores|shops}} are cheaper than the ones {at|in} the mall.
C|Esta toalha é tão velha quanto eu.|tão … quanto = as … as|This towel is as old as {I am|me}.
C|Escolher um presente é mais difícil para ela.|presente = gift|{Choosing|To choose} a {gift|present} is {harder|more difficult} for her.
C|Eu gosto mais desta cor do que daquela.|cor = color|I like this color {more|better} than that one.
C|Quanto custa o cobertor mais pesado?|custar = cost|How much {does the heaviest blanket cost|is the heaviest blanket}?
C|A jaqueta serve bem, mas é feia.|feia = ugly|The jacket fits {|me} well, but it is ugly.
C|A pessoa mais alta da minha família é a minha mãe.|alta = tall|The tallest person in my family is my {mother|mom}.
D|Os móveis que nós escolhemos eram os mais baratos.||The furniture {that|which|} we chose was the cheapest {|one}.
D|Eu deveria ter guardado o recibo.|arrependimento; guardar = keep|I should have kept the receipt.
D|Ela estava experimentando uma jaqueta quando a luz acabou.|a luz acabou = the lights went out|She was trying on a jacket when the {{lights|light} went out|power went out}.
D|Esta loja era mais barata.|antes, não mais|This {store|shop} used to be cheaper.
D|Eu nunca dormi em um travesseiro tão macio.|em toda a vida; tão = such, so|I have never slept on {such a soft pillow|a pillow {so|this|that} soft}.
D|Nós temos esta luminária há vinte anos.|e continuamos|We have had this lamp for twenty years.
D|O meu chefe atual é mais gentil do que o antigo.|atual = current; antigo = old|My current boss is {kinder|nicer|more kind} than {the|my} old one.
D|Você deveria comparar os preços antes de escolher.|comparar = compare|You should compare {the|} prices before {choosing|you choose}.
D|O recibo que você perdeu estava na gaveta.||The receipt {that|which|} you lost was in the drawer.
D|O trânsito é pior às sextas-feiras?||Is {the|} traffic worse on {Fridays|Friday}?
D|A minha avó costurava as próprias cortinas.|antes, não mais; costurar = sew; próprias = own|My {grandmother|grandma} {used to {sew|make}|sewed|made} her own curtains.
D|Este é o turno mais longo da semana.||This is the longest shift {of|in} the week.
D|Ela não compra toalhas desde a mudança.|mudança = move|She has not bought {|any} towels since {the move|she moved}.
D|Eu queimei o cobertor com a vela.|vela = candle|I {burned|burnt} the blanket with the candle.
D|O vazamento embaixo da pia está pior.||The leak under the sink is {worse|getting worse}.
D|Você já pagou o aluguel em dinheiro?|alguma vez|Have you ever paid {the|your} rent {in|with|by} cash?
D|A mala mais pesada pertence ao passageiro atrasado.|atrasado = late|The heaviest {suitcase|bag} belongs to the late passenger.
D|Minha irmã trabalha em uma fábrica que faz espelhos.|fazer = make|My sister works {in|at} a factory {that|which} makes mirrors.
D|A ponte estreita é mais velha que a estrada larga?||Is the narrow bridge older than the wide road{| is}?
D|Enquanto ela escolhia, eu esperava na rua.|as duas ao mesmo tempo; na rua = outside|{While|As} she was choosing, I was waiting {outside|on the street|in the street}.
E|Hoje está mais frio do que ontem.|frio = cold|{Today is colder|It is colder today} than {|it was} yesterday.
E|O meu inglês está melhor do que no ano passado.||My English is better than {|it was} last year.
E|Quem é o jogador mais rápido da equipe?|rápido = fast|Who is the fastest player {on|in|of} the team?
E|Esta é a menor cozinha que eu já vi.||This is the smallest kitchen {that|} I have ever seen.
E|O jantar estava bom, mas o almoço estava melhor.|almoço = lunch|{Dinner|The dinner} was good, but {lunch|the lunch} was better.
E|A liquidação já começou?|já, no fim da pergunta = yet|{Has the sale started {yet|}|Did the sale start {yet|}|Has the sale already started}?
E|Eu quero devolver isto. Não funciona.|devolver na loja = return|I {want to|would like to} return this. It does not work.
E|Você é mais velho que o seu irmão?|velho = old|Are you older than your brother?
E|O quarto mais barato não tem janela.||The cheapest room {does not have {a window|windows|any windows}|has no {window|windows}}.
E|Este livro é mais útil que o outro?||Is this book more useful than the other {one|book}?
E|Eu não sou tão tímida quanto a minha irmã.|tão … quanto = as … as|I am not {as|so} shy as my sister {|is}.
E|Quanto mais cedo, melhor.|quanto mais … melhor = the … the|The {sooner|earlier}{,|} the better.
E|O vizinho comprou uma prateleira e me emprestou as ferramentas.|emprestar = lend|The neighbor bought a shelf and {he|} lent me {the|his} tools.
E|Onde você achou uma jaqueta tão bonita?|bonita = nice|Where did you find such a {nice|beautiful|pretty} jacket?
E|O remédio mais caro nem sempre é o melhor.|remédio = medicine|The most expensive medicine is not always the best {|one}.
E|Eu estou aqui há mais tempo do que você.|e continuo|I have been here longer than you {|have}.
E|Fevereiro é o mês mais curto do ano.|curto = short; fevereiro = February|February is the shortest month {of|in} the year.
E|Este tamanho não serve no meu filho.|filho = son|This size does not fit my son.
E|Nenhum lugar é tão confortável quanto a nossa casa.|nenhum lugar = no place|{No place|Nowhere} is as comfortable as our {home|house}.
E|Ela dorme melhor quando está chovendo.||She sleeps better when it {is raining|rains}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["shelf","prateleira","on the top shelf",/\bshel(f|ves)\b/,"No plural, *shelves*, como *knife* e *knives*."],
["drawer","gaveta","open the drawer",/\bdrawers?\b/,"Fale em um som só: “dróar”."],
["lamp","luminária, abajur","turn on the lamp",/\blamps?\b/,"A lâmpada que queima é *light bulb*."],
["mirror","espelho","look in the mirror",/\bmirrors?\b/],
["curtain","cortina","close the curtains",/\bcurtains?\b/],
["pillow","travesseiro","a soft pillow",/\bpillows?\b/,"A almofada do sofá é *cushion*."],
["blanket","cobertor","a warm blanket",/\bblankets?\b/],
["towel","toalha","a clean towel",/\btowels?\b/,"A toalha de mesa é *tablecloth*."],
["sink","pia","the kitchen sink",/\bsinks?\b/,"O verbo *sink* é afundar."],
["jacket","jaqueta","a blue jacket",/\bjackets?\b/],
["sale","liquidação, venda","on sale",/\bsales?\b/,"*For sale* é “à venda”. *On sale* é “em promoção”."],
["receipt","recibo","keep the receipt",/\breceipts?\b/,"O *p* não tem som: “ri-SIT”. Receita de cozinha é *recipe*."],
["size","tamanho","a bigger size",/\bsizes?\b/],
["cash","dinheiro vivo","pay in cash",/\bcash\b/,"Notas e moedas. Dinheiro em geral é *money*."],
["choose","escolher","choose a color",/\bcho(ose|oses|osing|se|sen)\b/,"O passado é *chose*, com som de “ou”.",["pick"]],
["fit","servir, caber","it fits me",/\bfit(s|ted|ting)?\b/,"É do tamanho certo. Combinar é *match*."],
["try-on","experimentar (roupa)","try on a jacket",/\btr(y|ies|ied|ying)\b(?=[^.?]*\bon\b)/,"Provar comida é só *try* ou *taste*, sem *on*."],
["return","devolver","return the jacket",/\breturn(s|ed|ing)?\b/,"Na loja, é levar de volta. *Return* também é voltar."],
["cheap","barato","a cheap hotel",/\bcheap(er|est)?\b/],
["heavy","pesado","a heavy box",/\bheav(y|ier|iest)\b/,"O contrário é *light*, leve."],
["narrow","estreito","a narrow street",/\bnarrow(er|est)?\b/],
["wide","largo","a wide road",/\bwid(e|er|est)\b/,"*Large* não é largo. *Large* é grande."],
["soft","macio","a soft pillow",/\bsoft(er|est)?\b/],
["comfortable","confortável","a comfortable chair",/\bcomfortable\b/,"Na fala, “CÂMF-tâ-bol”, com três partes."],
["useful","útil","a useful tool",/\buseful\b/,"Um *l* só no fim."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Esta caixa é maior que aquela.” Como você diria?",["This box is more big that that one.","This box is bigger than that one.","This box is bigger that that one."],1,"Palavra curta ganha *-er*, e “que” na comparação é *than*. Errar neste passo não conta."]}],
[{r:[["*This box is heavier than that one.*","Esta caixa é mais pesada que aquela."],["*This sofa is more comfortable than mine.*","Este sofá é mais confortável que o meu."],["*This is the cheapest jacket.*","Esta é a jaqueta mais barata (de todas)."]]},
 {q:["d1","Por que uma usa *-er* e a outra usa *more*?",["*Heavy* é curta, *comfortable* é longa","*Heavy* é ruim, *comfortable* é boa"],0,"Uma parte, ou duas com *y* no fim: *-er*. Palavra mais longa: *more* antes."]},
 {q:["d2","Na terceira frase, com quantas jaquetas se compara?",["Com uma só","Com todas"],1,"A mais barata de todas: *the* + *-est*."]}],
[{t:"Para **comparar dois**, *-er* ou *more*, e depois *than*. Para **o mais de todos**, *the* + *-est* ou *the most*."},
 {r:[["Curta","*cheap, cheaper, the cheapest*"],["Termina em *y*","*heavy, heavier, the heaviest*"],["Longa","*useful, more useful, the most useful*"]]},
 {h:"Tão… quanto"},{r:[["Igual","*This lamp is as old as me.*"],["Menos","*It is not as big as yours.*"]]}],
[{r:[["*It is bigger than mine.*","Não *It is more big that mine*.","Ou *-er* ou *more*, nunca os dois. E “do que” é *than*, não *that*."],["*This one is better.*","Não *This one is more good*.","*Good, better, the best*. *Bad, worse, the worst*."],["*The best store **in** the city.*","Não *the best store of the city*.","Com lugar e grupo, use *in*. O *of* fica para *of all* e *of the year*."],["*This is the cheapest.*","Não *This is the more cheap*.","“O mais” de todos nunca é *more*: é *the* + *-est*, ou *the most*."]]}],
[],
[{r:[["Comparar dois","*cheaper than*, *more useful than*"],["O mais de todos","*the cheapest*, *the most useful*"],["Especiais","*better, the best*; *worse, the worst*"],["Igual ou menos","*as big as*; *not as big as*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"comp",q:"Complete:",f:"This street is ___ than ours.",o:["more narrow that","narrower","narrowest"],a:1,why:"Comparando duas ruas: *narrower than*."},
{p:"comp",q:"Complete:",f:"My pillow is softer ___ yours.",o:["that","then","than"],a:2,why:"“Do que” é *than*. *Then* é depois, e *that* é aquele."},
{p:"superl",q:"“A caixa mais pesada de todas” é:",f:"",o:["the heaviest box","the more heavy box","the heavier box"],a:0,why:"De todas: *the* + *-est*. O *y* vira *i*: *heaviest*."},
{p:"superl",q:"Complete:",f:"This is the ___ store in the city.",o:["goodest","most good","best"],a:2,why:"*Good* é especial: *better, the best*."},
{p:"asas",q:"“Não é tão grande quanto o seu.” Qual está certa?",f:"",o:["It is not as big as yours.","It is not so big than yours.","It is not as big like yours."],a:0,why:"São dois *as*, um de cada lado: *as big as*."},
{p:"w:receipt",q:"Você quer devolver a jaqueta. O que a loja pede?",f:"",o:["The recipe","The receipt","The resume"],a:1,why:"*Receipt* é o recibo. *Recipe* é receita de cozinha, e *resume*, currículo."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
superl|Este é o hotel mais barato da cidade.||This is the cheapest hotel in {the city|town}.
superl|Ela é a pessoa mais gentil que eu conheço.||She is the {kindest|nicest} person {that|} I know.
superl|Qual é a palavra mais difícil?||{What|Which} is the {hardest|most difficult} word?
superl|O dia mais quente foi domingo.|quente = hot|The hottest day was Sunday.
superl|Foi a pior viagem da minha vida.||It was the worst trip of my life.
superl|Este é o lugar mais bonito do mundo.|bonito = beautiful; mundo = world|This is the most beautiful place in the world.
asas|O filme não é tão bom quanto o livro.||The {movie|film} is not {as|so} good as the book.
asas|Ela é tão alta quanto o pai.|alta = tall|She is as tall as her {father|dad}.
asas|A minha mala é tão pesada quanto a sua.||My {suitcase|bag} is as heavy as yours.
asas|Hoje não está tão frio quanto ontem.|frio = cold|{Today is not {as|so} cold|It is not {as|so} cold {today|}} as {|it was} yesterday.
asas|Este sofá é tão macio quanto uma cama.||This {sofa|couch} is as soft as a bed.
asas|Eu não sou tão rápido quanto você.|rápido = fast|I am not {as|so} fast as you {|are}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|comp|Esta toalha é mais macia.|This towel is softer.|This towel is soft.|These towels are softer.|O *-er* do fim é um som curto, quase “âr”. É ele que faz a comparação.
L|A caixa azul é mais leve que a verde.|leve = light; verde = green|The blue box is lighter than the green one.#*Than* fica bem fraquinho: “dhân”. Não é *that*.
L|Qual é a loja mais barata daqui?|daqui = here|{Which|What} is the cheapest {store|shop} here?#Em *cheapest store*, o *t* e o *s* se juntam.
H|w:receipt|Você tem o recibo?|Do you have the receipt?|Do you have the recipe?|Do you have a receipt?|*Receipt* é “ri-SIT”, sem som de *p*. *Recipe* é “RÉ-sâ-pi”.
L|Esta jaqueta não me serve.|servir no corpo = fit|This jacket does not fit me.#*Doesn’t fit* perde o *t* do meio: “dâzn fit”.
L|O cobertor está na gaveta de baixo.|de baixo = bottom|The blanket is in the bottom drawer.#*Drawer* soa em um pedaço só: “dróar”.
H|superl|É a rua mais larga da cidade.|It is the widest street in the city.|It is the whitest street in the city.|It is a wide street in the city.|*Widest* tem “d” no meio. *Whitest*, de branco, tem “t”.
L|Ela experimentou o maior tamanho.|passado|She tried on the {biggest|largest} size.#*Tried on* sai grudado: “traidón”.
H|w:cash|Nós pagamos em dinheiro.|We paid in cash.|We pay in cash.|We paid the catch.|*Paid* termina em “d”, que gruda em *in*: “peidin”.
L|O travesseiro é tão velho quanto a cama.|tão … quanto = as … as|The pillow is as old as the bed.#Os dois *as* são fracos: “âzôldâz”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Most Comfortable Sofa",art:"sofa",news:[["real","de verdade"],["legs","pernas; pés do móvel"],["stairs","escada"],["eyes","olhos"]],
G:{carried:["carry","carregar"],only:["only","só, somente"],first:["first","primeiro, primeira"],last:["last","último"],one:["one","aqui: o sofá"],second:["second","segundo"],sleeping:["sleep","dormir"],"sat down":["sit down","sentar-se"],spring:["spring","primavera; aqui, mola"]},
text:[
[["Rosa is going to visit Mr.\u00a0Duarte in two weeks.","Rosa vai visitar o senhor Duarte daqui a duas semanas."],["His sofa is older than Theo, and it is not as soft as the floor.","O sofá dele é mais velho que o Theo, e não é tão macio quanto o chão."],["“You need a real sofa,” Nina said.","“O senhor precisa de um sofá de verdade”, disse Nina."],["So on Saturday, the three of them went to the biggest sale in the city.","Então, no sábado, os três foram à maior liquidação da cidade."]],
[["The first sofa was too wide, and the second was too expensive.","O primeiro sofá era largo demais, e o segundo era caro demais."],["Theo tried every sofa in the store.","Theo experimentou todos os sofás da loja."],["“This is the most comfortable one,” he said, and he closed his eyes.","“Este é o mais confortável”, disse ele, e fechou os olhos."],["Ten minutes later, he was sleeping.","Dez minutos depois, ele estava dormindo."],["“We have found it,” Mr.\u00a0Duarte said.","“Achamos”, disse o senhor Duarte."]],
[["It was cheaper than the others, and he paid in cash.","Era mais barato que os outros, e ele pagou em dinheiro."],["But the building has narrow stairs, and the elevator is narrower.","Mas o prédio tem uma escada estreita, e o elevador é mais estreito."],["Theo and Nina carried the sofa up and down for an hour.","Theo e Nina carregaram o sofá para cima e para baixo por uma hora."],["It did not fit through the door.","Ele não passava pela porta."]],
[["“I kept the receipt,” Mr.\u00a0Duarte said. “We can return it.”","“Eu guardei o recibo”, disse o senhor Duarte. “Podemos devolver.”"],["Then Nina looked at the sofa again.","Então Nina olhou para o sofá de novo."],["“Wait,” she said. “Can we take off the legs?”","“Esperem”, disse ela. “Dá para tirar os pés?”"],["It was the best idea of the day.","Foi a melhor ideia do dia."],["Biscuit sat down on it before everybody.","O Biscuit se sentou nele antes de todo mundo."]]],
ask:[
{q:"Why did they buy a new sofa?",o:["Because the old one was not comfortable.","Because Theo broke the old one.","Because the old one was too wide."],p:"asas",why:"O texto diz: *It is not as soft as the floor.* O sofá velho era duro."},
{q:"Which sofa did they choose?",o:["The one where Theo was sleeping","The most expensive one in the store","The widest one in the store"],p:"superl",why:"Theo disse *This is the most comfortable one* e dormiu nele."},
{q:"What was the problem at home?",o:["The sofa did not fit through the door.","They lost the receipt.","The elevator was not working."],p:"w:fit",why:"O texto diz: *It did not fit through the door.*"}],
write:{q:"What was Nina’s best idea?",start:"They took off",pt:"Eles tiraram os pés do sofá.",nota:"tirar = take off; pés do móvel = legs",en:"{They|She|Nina} {took the legs off {|of} the sofa|took off the {legs|sofa's legs|legs of the sofa}|took the {legs|sofa's legs} off}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"7",title:"Maior, melhor, mais barato",sub:"-er, more, than, the -est, as … as",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
