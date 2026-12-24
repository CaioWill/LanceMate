/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 5: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu moro aqui.||I live here.
A|Ela mora em uma casa pequena.||She lives in a small house.
A|Nós bebemos café.||We drink coffee.
A|Ele bebe leite.||He drinks milk.
A|Eu leio à noite.|à noite = at night|I read {at night|in the evening}.
A|Minha irmã lê livros.||My sister reads books.
A|Eles falam inglês.||They speak English.
A|Meu pai fala inglês.||My {father|dad} speaks English.
A|Eu acordo às sete.||I {wake up|get up} at seven {|o'clock}.
A|Ela acorda cedo.||She {wakes up|gets up} early.
A|Nós comemos pão no almoço.|no almoço = for lunch|We {eat|have} bread {for|at} lunch.
A|Meu marido faz o jantar.|fazer comida = cook|My husband {cooks|makes} dinner.
A|Eu estudo à tarde.|à tarde = in the afternoon|I study in the afternoon.
A|O menino estuda música.||The boy studies music.
A|Os meninos brincam na escola.||The boys play at school.
A|Ele dirige um ônibus.||He drives a bus.
A|Eu cozinho, e ele limpa a cozinha.||I cook, and he cleans the kitchen.
A|O bebê dorme de manhã.|de manhã = in the morning|The baby sleeps in the morning.
A|A aula começa às nove.||The {class|lesson} {starts|begins} at nine {|o'clock}.
A|Nós tomamos café da manhã às oito.|tomar café da manhã = have breakfast|We {have|eat} breakfast at eight {|o'clock}.
B|Quem mora aqui?||Who lives here?
B|Quem bebe café?||Who drinks coffee?
B|O café não está na mesa.||The coffee is not on the table.
B|Quem cozinha na sua casa?|na sua casa = in your house|Who cooks {in|at} your {house|home}?
B|A água está na garrafa?||Is the water in the bottle?
B|Quem fala inglês aqui?||Who speaks English here?
B|O almoço é às doze?||Is lunch at {twelve {|o'clock}|noon}?
B|O jantar não é às seis.||Dinner is not at six {|o'clock}.
B|Quem escreve estes livros?||Who writes these books?
B|O leite não está aqui.||The milk is not here.
B|Quem limpa o banheiro?||Who cleans the bathroom?
B|Quem assiste a filmes na escola?||Who watches {movies|films} at school?
B|Quem começa o trabalho às sete?||Who {starts|begins} work at seven {|o'clock}?
B|A música é boa?|bom, boa = good|Is the music good?
B|Quem dirige o seu carro?||Who drives your car?
B|Esta água não está suja.||This water is not dirty.
B|Quem estuda à noite?|à noite = at night|Who studies {at night|in the evening}?
B|Quem termina o trabalho cedo?||Who finishes work early?
B|Onde está o pão?||Where is the bread?
B|Quem vai a pé para a escola?|ir a pé para = walk to|Who walks to school?
C|O filme termina à meia-noite.||The {movie|film} {finishes|ends} at midnight.
C|Eu como pão no café da manhã.|no café da manhã = for breakfast|I {eat|have} bread {for|at} breakfast.
C|Ela vai a pé para o trabalho.|ir a pé para = walk to|She walks to work.
C|Nós assistimos a filmes à noite.|à noite = at night|We watch {movies|films} {at night|in the evening}.
C|Minha avó assiste a este filme todo ano.|todo ano = every year|My {grandmother|grandma} watches this {movie|film} every year.
C|Ele escreve para a mãe dele.|para = to|He writes {to|} his {mother|mom}.
C|Eu escrevo com uma caneta azul.|com = with|I write with a blue pen.
C|O trabalho dela começa às seis.||Her {work|job} {starts|begins} at six {|o'clock}.
C|Nós terminamos o jantar às nove.||We finish dinner at nine {|o'clock}.
C|Minha filha toca música na escola.|tocar = play|My daughter plays music at school.
C|O gato bebe a água do cachorro.||The cat drinks the dog's water.
C|Eles dormem depois do almoço.|depois de = after|They sleep after lunch.
C|Eu acordo e bebo leite.||I wake up and {|I} drink milk.
C|Minha tia dirige para o trabalho.|para = to|My aunt drives to work.
C|Nós limpamos a casa no domingo.||We clean the house on {Sunday|Sundays}.
C|O gato dorme na minha cama.|em cima = on|The cat sleeps {on|in} my bed.
C|As meninas brincam depois da escola.|depois de = after|The girls play after school.
C|Eu leio antes do café da manhã.|antes de = before|I read before breakfast.
C|Quem come na cozinha?||Who eats in the kitchen?
C|Nós vamos a pé para a escola toda manhã.|ir a pé para = walk to; toda = every|We walk to school every morning.
D|Meu tio mora com a família dele.|com = with|My uncle lives with his family.
D|A médica trabalha à noite.|à noite = at night|The doctor works {at night|nights}.
D|Eu trabalho em uma escola.||I work {at|in} a school.
D|Minha mãe bebe café toda tarde.|toda = every|My {mother|mom} drinks coffee every afternoon.
D|O bebê dorme doze horas.||The baby sleeps {|for} twelve hours.
D|O jantar está na mesa.||Dinner is on the table.
D|Eles têm aula de música.||They have {music {class|classes|lessons}|a music {class|lesson}}.
D|Ela lê para o filho dela.|para = to|She reads to her son.
D|Nós não somos cantores.||We are not singers.
D|Theo escreve um livro por ano.|por ano = every year|Theo writes {a|one} book {every|a|per} year.
D|Meus pais acordam às cinco.||My parents {wake up|get up} at five {|o'clock}.
D|A janela da cozinha não está suja.||The kitchen window is not dirty.
D|Minha prima estuda em casa.||My cousin studies at home.
D|O leite não é para o gato.|para = for|The milk is not for the cat.
D|O almoço é às doze e meia.|e meia = half past|Lunch is at {half past twelve|twelve thirty}.
D|Eu ando com o meu cachorro.|andar a pé = walk|I walk {with|} my dog.
D|Você é um bom motorista?|bom = good|Are you a good driver?
D|Meu pai lê toda noite.|toda = every|My {father|dad} reads every {night|evening}.
D|Onde está a minha água?||Where is my water?
D|O trabalho dela termina às três.||Her {work|job} {finishes|ends} at three {|o'clock}.
E|Nina cozinha para os amigos.|para = for|Nina cooks for {her|} friends.
E|A enfermeira dirige um carro velho.||The nurse drives an old car.
E|Eu limpo o meu quarto no domingo.||I clean my {bedroom|room} on {Sunday|Sundays}.
E|Eles comem pão e bebem leite.||They eat bread and {|they} drink milk.
E|O café da manhã não é às nove.||Breakfast is not at nine {|o'clock}.
E|Quem joga com você?|com = with|Who plays with you?
E|Minha filha fala inglês na escola.||My daughter speaks English at school.
E|Nós assistimos a um filme toda semana.|toda = every|We watch a {movie|film} every week.
E|Este café não é muito bom.|bom = good|This coffee is not very good.
E|Ele mora aqui com a esposa.|com = with|He lives here with his wife.
E|O filme começa à meia-noite.||The {movie|film} {starts|begins} at midnight.
E|Meus primos estudam de manhã.||My cousins study in the morning.
E|A música não é muito boa.|bom, boa = good|The music is not very good.
E|Eu escrevo para o meu avô.|para = to|I write {to|} my {grandfather|grandpa}.
E|Quem dorme neste quarto?||Who sleeps in this {bedroom|room}?
E|Nosso gato acorda cedo.||Our cat {wakes up|gets up} early.
E|Elas trabalham em uma cozinha grande.||They work in a {big|large} kitchen.
E|Eu leio este livro todo ano.|todo ano = every year|I read this book every year.
E|A aula não é depois do almoço.|depois de = after|The {class|lesson} is not after lunch.
E|O médico fala com os meus pais.|falar com = speak to|The doctor {speaks|talks} {to|with} my parents.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["live","morar, viver","live in a house",/\bliv(e|es|ed|ing)\b/],
["eat","comer","eat dinner",/\beat(s|ing)?\b/],
["drink","beber","drink water",/\bdrink(s|ing)?\b/],
["read","ler","read a book",/\bread(s|ing)?\b/],
["write","escrever","write a book",/\bwrit(e|es|ing)\b/,"O *w* não tem som: “ráit”."],
["study","estudar","study English",/\bstud(y|ies|ied|ying)\b/,"Com *she*: *studies*."],
["speak","falar","speak English",/\bspeak(s|ing)?\b/],
["play","brincar, jogar, tocar","play music",/\bplay(s|ed|ing)?\b/,"Serve para brincar, jogar e tocar."],
["sleep","dormir","sleep eight hours",/\bsleep(s|ing)?\b/],
["wake-up","acordar","wake up early",/\bw(ake|akes|oke|aking) up\b/,"São duas palavras: *wake up*."],
["start","começar","start work",/\bstart(s|ed|ing)?\b/],
["finish","terminar","finish work",/\bfinish(es|ed|ing)?\b/,"Com *she*: *finishes*."],
["walk","andar a pé","walk to work",/\bwalk(s|ed|ing)?\b/,"O *l* não tem som: “uók”."],
["drive","dirigir","drive a car",/\bdriv(e|es|ing)\b/],
["clean","limpar, limpo","clean the house",/\bclean(s|ed|ing)?\b/],
["cook","cozinhar","cook dinner",/\bcook(s|ed|ing)?\b/],
["watch","assistir a","watch a movie",/\bwatch(es|ed|ing)?\b/,"Com *she*: *watches*."],
["water","água","a bottle of water",/\bwater\b/],
["coffee","café","a cup of coffee",/\bcoffees?\b/],
["milk","leite","a cup of milk",/\bmilk\b/],
["bread","pão","bread and milk",/\bbread\b/],
["breakfast","café da manhã","have breakfast",/\bbreakfast\b/,"Fale “brékfast”."],
["lunch","almoço","after lunch",/\blunch\b/],
["dinner","jantar","cook dinner",/\bdinner\b/],
["music","música","play music",/\bmusic\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Minha mãe trabalha aqui.” Qual você escolheria?",["My mother work here.","My mother works here.","My mother is work here."],1,"Com uma pessoa só, a ação ganha *-s*. Errar neste passo não conta."]}],
[{r:[["*I work here.*","Eu trabalho aqui."],["*They work here.*","Eles trabalham aqui."],["*She work**s** here.*","Ela trabalha aqui."],["*My brother work**s** here.*","Meu irmão trabalha aqui."]]},
 {q:["d1","Quando a ação ganha *-s*?",["Com *he*, *she*, *it* ou uma pessoa só","Quando são várias pessoas"],0,"É o contrário do que parece: uma pessoa só leva *-s*."]},
 {q:["d2","Em português há muitas formas: moro, mora, moram. E em inglês?",["Só duas: *live* e *lives*","Seis também"],0,"São só duas formas. É mais simples que em português."]}],
[{t:"Para contar o que você faz sempre, use a ação simples:"},
 {r:[["*I, you, we, they*","*I **live** here*, *they **live** here*"],["*he, she, it*","*she **lives** here*"]]},
 {h:"Como escrever"},
 {r:[["Quase sempre: *-s*","*work**s***, *read**s***, *live**s***"],["Final *sh, ch*: *-es*","*finish**es***, *watch**es***"],["*study* troca o *y*","*stud**ies***"]]},
 {h:"Quem?"},{t:"*Who* conta como uma pessoa só: *Who live**s** here?*"}],
[{r:[["*She lives here.*","Não *She live here*.","É o erro mais comum. O *-s* precisa aparecer."],["*My parents work.*","Não *My parents works*.","Duas pessoas: sem *-s*."],["*I work here.*","Não *I am work here*.","*Am* não entra junto da ação simples."],["*have breakfast*","Tomar café da manhã.","Almoçar é *have lunch*. Jantar é *have dinner*."],["*every day*","Todo dia, todos os dias.","Depois de *every*, um só: *every week*, *every year*."]]}],
[],
[{r:[["Eu, você, nós, eles","*I work*, *they work*"],["Ele, ela, uma pessoa","*she works*, *my father works*"],["*-es*","*watches*, *finishes*"],["Quem?","*Who cooks dinner?*"],["Sempre","*every day*, *every morning*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"s3",q:"“Meu pai dirige um ônibus.” Complete:",f:"My father ___ a bus.",o:["drive","drives","is drive"],a:1,why:"*My father* é uma pessoa só, como *he*: *drives*."},
{p:"s3",q:"“Eles moram aqui.” Complete:",f:"They ___ here.",o:["live","lives","are live"],a:0,why:"Com *they*, a ação fica simples."},
{p:"s3",q:"“Ela assiste a filmes.” Complete:",f:"She ___ movies.",o:["watch","watchs","watches"],a:2,why:"Palavra que termina em *ch* ganha *-es*: *watches*."},
{p:"s3",q:"“Quem fala inglês?” Complete:",f:"Who ___ English?",o:["speaks","speak","is speak"],a:0,why:"*Who* conta como uma pessoa só."},
{p:"prep",q:"“Eu vou a pé para a escola.” Complete:",f:"I walk ___ school.",o:["at","in","to"],a:2,why:"Quem vai em direção a um lugar usa *to*."},
{p:"be",q:"“Eu trabalho aqui.” Qual está certa?",f:"",o:["I am work here.","I work here.","I works here."],a:1,why:"Sem *am* e sem *-s*: *I work*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
s3|Meu avô acorda às seis.||My {grandfather|grandpa} {wakes up|gets up} at six {|o'clock}.
s3|Ela limpa a casa.||She cleans the house.
s3|A professora fala inglês.||The teacher speaks English.
s3|O cachorro bebe água.||The dog drinks water.
s3|Minha esposa estuda música.||My wife studies music.
s3|Eles moram em uma casa grande.||They live in a {big|large} house.
s3|Meus primos jogam depois da escola.|depois de = after|My cousins play after school.
s3|Ele assiste a este filme todo mês.|todo mês = every month|He watches this {movie|film} every month.
prep|Eu vou de carro para o trabalho.|ir de carro para = drive to|I drive to work.
prep|O jantar é às oito.||Dinner is at eight {|o'clock}.
prep|Ela dorme à tarde.|à tarde = in the afternoon|She sleeps in the afternoon.
be|O pão não está na caixa.||The bread is not in the box.
be|O almoço está na mesa.||Lunch is on the table.
quest|O café está na xícara?||Is the coffee in the cup?
quest|Quem cozinha o jantar?||Who cooks dinner?
quest|Onde está o leite?||Where is the milk?
neg|Esta música não é nova.||This music is not new.
neg|O café da manhã não é cedo.||Breakfast is not early.
poss|O filho dela lê muito bem.|muito bem = very well|Her son reads very well.
poss|Nossa mãe trabalha de manhã.|nosso, nossa = our|Our {mother|mom} works in the morning.
art|Meu irmão dirige um carro preto.||My brother drives a black car.
plur|Estas mulheres trabalham aqui.||These women work here.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|s3|Ela mora aqui.|She lives here.|She leaves here.|He lives here.|*Lives* tem um “i” curto. *Leaves*, que é “sai”, tem um “i” comprido.
L|Meu irmão trabalha à noite.||My brother works at night.#O *-s* de *works* é curtinho e gruda no *at*: “uârksét”.
L|Ele bebe café toda manhã.|toda manhã = every morning|He drinks coffee every morning.#*Every* tem só duas partes: “évri”.
H|w:walk|Eu ando até o trabalho.|I walk to work.|I work to walk.|I wake up at work.|*Walk* é “uók”. *Work* é “uârk”.
L|Nós jantamos às sete.|jantar = have dinner|We have dinner at seven.#*Dinner at* sai junto: “dínarét”.
L|Eu acordo às seis e meia.|e meia = half past|I wake up at half past six.#*Wake up at* sai colado: “uêikâpét”.
H|s3|Quem lê estes livros?|Who reads these books?|Who writes these books?|Who needs these books?|Em *writes*, o *w* não tem som: “ráits”. *Reads* é “rídz”.
L|O gato dorme no sofá.||The cat sleeps on the sofa.#Em *sleeps*, comece direto no “s”, sem “i” antes.
H|w:bread|Eu como pão de manhã.|I eat bread in the morning.|I bake bread in the morning.|I eat bread on Monday.|*Eat* é um “i” comprido com um *t* no fim.
L|A mãe dela estuda inglês.||Her mother studies English.#*Studies* termina com som de “z”: “stâdiz”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Alice’s Day",art:"breakfasttable",news:[["quiet","quieto, silencioso"],["cookie","biscoito"],["job","emprego"],["under","embaixo de"]],
G:{for:["for","para"],good:["good","bom, boa"],like:["like","como"]},
text:[
[["Alice lives in a small house with her dog, Toby.","Alice mora em uma casa pequena com o cachorro dela, Toby."],["She wakes up at six every morning.","Ela acorda às seis toda manhã."],["The house is very quiet.","A casa está muito silenciosa."]],
[["Alice drinks coffee with milk.","Alice bebe café com leite."],["She eats bread, and Toby eats a cookie.","Ela come pão, e Toby come um biscoito."],["After breakfast, they walk in the street.","Depois do café da manhã, eles andam na rua."]],
[["In the afternoon, Alice reads a book or writes to her sister.","À tarde, Alice lê um livro ou escreve para a irmã dela."],["Toby sleeps under the table.","Toby dorme embaixo da mesa."],["That is his job!","Esse é o trabalho dele!"]],
[["Laura finishes work at six and drives to Alice’s house.","Laura termina o trabalho às seis e dirige até a casa da Alice."],["They cook dinner and watch a movie.","Elas fazem o jantar e assistem a um filme."],["Who sleeps before the end? Alice!","Quem dorme antes do fim? Alice!"]]],
ask:[
{q:"Who lives with Alice?",pt:"Quem mora com Alice?",o:["Her dog.","Her sister.","Laura."],p:"s3",why:"*Alice lives in a small house with her dog, Toby.*"},
{q:"Where does Toby sleep?",pt:"Onde Toby dorme?",o:["Under the table.","In the street.","On the sofa."],p:"prep",why:"*Toby sleeps under the table.*"},
{q:"What time does Laura finish work?",pt:"A que horas Laura termina o trabalho?",o:["At six.","At midnight.","At half past six."],p:"prep",why:"*Laura finishes work at six.*"}],
write:{q:"What does Alice drink?",qpt:"O que Alice bebe?",start:"She drinks",pt:"Ela bebe café com leite.",nota:"com = with",en:"{She|Alice} drinks {coffee with milk|coffee|coffee and milk|milk and coffee|coffee with milk {for breakfast|at breakfast|every morning|in the morning}}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c5",title:"O dia a dia",sub:"I work, she works",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
