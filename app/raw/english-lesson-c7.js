/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 7: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Há um parque aqui.|há, tem = there is|There is a park here.
A|Há duas lojas.|há, vários = there are|There are two {stores|shops}.
A|Esta cidade é bonita.||This city is beautiful.
A|O hotel é na esquina.|na esquina = on the corner|The hotel is {on|at} the corner.
A|Há uma árvore no jardim.||There is a tree in the {garden|yard}.
A|Há flores na mesa.||There are {|some} flowers on the table.
A|O supermercado é perto daqui.|perto daqui = near here|The supermarket is {near|close to} here.
A|O hospital fica à esquerda.|à esquerda = on the left|The hospital is on the left.
A|O restaurante fica à direita.|à direita = on the right|The restaurant is on the right.
A|O gato está embaixo da cama.||The cat is under the bed.
A|O cachorro está atrás da porta.||The dog is behind the door.
A|A loja é ao lado do hotel.||The {store|shop} is {next to|beside} the hotel.
A|Há muitas pessoas aqui.|muitos, muitas = many|There are {many|a lot of|lots of} people here.
A|A rua está vazia.||The street is empty.
A|Há um banco embaixo da árvore.|banco de sentar = bench|There is a bench under the tree.
A|O aeroporto é novo.||The airport is new.
A|A estação é perto do parque.||The station is {near|close to} the park.
A|O parque fica entre dois hotéis.||The park is between two hotels.
A|Nosso jardim tem flores bonitas.||Our {garden|yard} has beautiful flowers.
A|Há pessoas na rua.||There are {|some} people {on|in} the street.
B|Há um hospital perto daqui?||Is there a hospital {near|close to} here?
B|Não há um aeroporto aqui.||There is {not an|no} airport here.
B|Há restaurantes nesta rua?||Are there {any|} restaurants {on|in} this street?
B|Onde fica a estação?||Where is the station?
B|Não há árvores aqui.||There are {no|not any} trees here.
B|Quantos quartos há?|quantos = how many|How many bedrooms are there?
B|O supermercado não é na esquina.||The supermarket is not {on|at} the corner.
B|A loja é à esquerda?||Is the {store|shop} on the left?
B|O que há embaixo da cama?||What is {|there} under the bed?
B|Quem está atrás da árvore?||Who is behind the tree?
B|Não há flores no jardim.||There are {no|not any} flowers in the {garden|yard}.
B|Este banco está vazio?|banco de sentar = bench|Is this bench empty?
B|O hotel não é bonito.||The hotel is not beautiful.
B|Há um parque perto da sua casa?||Is there a park {near|close to} your {house|home}?
B|Quantas lojas há?|quantas = how many|How many {stores|shops} are there?
B|A estação não fica à direita.||The station is not on the right.
B|Há pessoas no restaurante?||Are there {|any} people {in|at} the restaurant?
B|O jardim fica entre as casas?||Is the {garden|yard} between the houses?
B|Por que a cidade está vazia?||Why is the city empty?
B|Quem é a mulher ao lado dele?|dele, aqui = him|Who is the woman {next to|beside} him?
C|O supermercado fica atrás da escola.||The supermarket is behind the school.
C|O banco fica ao lado da porta.|banco de sentar = bench|The bench is {next to|beside|by} the door.
C|O hospital fica entre duas ruas.||The hospital is between two streets.
C|A loja na esquina vende frutas.||The {store|shop} {on|at} the corner sells {fruit|fruits}.
C|O aeroporto é muito grande.||The airport is very {big|large}.
C|Minha casa fica à esquerda.||My house is on the left.
C|As flores ficam à direita?||Are the flowers on the right?
C|Nós moramos perto de um parque bonito.||We live {near|close to} a beautiful park.
C|Ela trabalha em um hotel?||Does she work {at|in} a hotel?
C|Há três gatos embaixo do carro.||There are three cats under the car.
C|Não há leite no supermercado.||There is {no|not any} milk {at|in} the supermarket.
C|Eu não gosto desta cidade.||I do not like this city.
C|As pessoas aqui são felizes.||{The people|People} here are happy.
C|Há um ônibus para o aeroporto?|para = to|Is there a bus to the airport?
C|Os estudantes comem no parque.||The students eat {in|at} the park.
C|Esta rua não tem árvores.||This street {does not have {any|}|has no} trees.
C|O restaurante está vazio hoje.||The restaurant is empty today.
C|Onde fica o seu hotel?||Where is your hotel?
C|Há uma garrafa atrás do sofá.||There is a bottle behind the {sofa|couch}.
C|Meu tio vende flores na rua.||My uncle sells flowers {on|in} the street.
D|Há um computador no quarto?||Is there a computer in the bedroom?
D|Meu irmão mora em uma cidade pequena.||My brother lives in a small {city|town}.
D|Não há café na xícara.||There is {no|not any} coffee in the cup.
D|Você precisa de um hotel?||Do you need a hotel?
D|Há quinze alunos na aula.||There are fifteen students in {the|} class.
D|O bebê dorme embaixo da árvore.||The baby sleeps under the tree.
D|O ônibus está atrás do nosso carro.||The bus is behind our car.
D|A enfermeira trabalha neste hospital.||The nurse works {at|in} this hospital.
D|Quantos dias há em um mês?||How many days are {|there} in a month?
D|Minha avó tem um jardim bonito.||My {grandmother|grandma} has a beautiful {garden|yard}.
D|A cadeira entre as janelas é nova.||The chair between the windows is new.
D|Eu ando até a estação.|andar até = walk to|I walk to the station.
D|Ela não mora perto da escola.||She does not live {near|close to} the school.
D|As xícaras estão à direita.||The cups are on the right.
D|Há um filme bom hoje?|bom = good|Is there a good {movie|film} {today|on today}?
D|Nós compramos pão na esquina.|na esquina = on the corner|We buy bread {on|at} the corner.
D|As caixas estão vazias.||The boxes are empty.
D|Quem está no banco?|banco de sentar = bench|Who is on the bench?
D|O supermercado é ao lado da minha casa.||The supermarket is {next to|beside} my house.
D|Há muitas pessoas doentes aqui.||There are {many|a lot of|lots of} {sick|ill} people here.
E|Há um gato embaixo da janela.||There is a cat under the window.
E|A cidade não é muito grande.||The city is not very {big|large}.
E|Onde as pessoas comem?|as pessoas = people|Where do {|the} people eat?
E|Há água na garrafa?||Is there {|any|some} water in the bottle?
E|A loja não é à esquerda.||The {store|shop} is not on the left.
E|Esta flor é para você.|para = for|This flower is for you.
E|Não há ônibus à meia-noite.||There are {no|not any} buses at midnight.
E|Meus primos brincam na rua.||My cousins play {in|on} the street.
E|A estação é velha, mas bonita.||The station is old, but {|it is} beautiful.
E|Há uma escola entre os parques?||Is there a school between the parks?
E|Eu quero um banco no jardim.|banco de sentar = bench|I want a bench in {the|my} {garden|yard}.
E|O aeroporto não é perto da cidade.||The airport is not {near|close to} the city.
E|Quantas árvores há no parque?||How many trees are {|there} in the park?
E|Theo mora atrás do supermercado.||Theo lives behind the supermarket.
E|Há um restaurante na esquina.||There is a restaurant {on|at} the corner.
E|O hospital tem duas portas.||The hospital has two doors.
E|Quem mora ao lado de você?||Who lives {next to|beside} you?
E|O livro está embaixo da cadeira.||The book is under the chair.
E|Há um médico neste hotel?||Is there a doctor {in|at} this hotel?
E|A rua é bonita à noite.|à noite = at night|The street is beautiful at night.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["city","cidade","a big city",/\bcit(y|ies)\b/,"Cidade pequena é *town*."],
["street","rua","on this street",/\bstreets?\b/],
["park","parque","in the park",/\bparks?\b/],
["store","loja","a shoe store",/\bstores?\b/,"Na Inglaterra, *shop*."],
["supermarket","supermercado","at the supermarket",/\bsupermarkets?\b/],
["hospital","hospital","work in a hospital",/\bhospitals?\b/,"A força fica no começo: “RÓS-pitol”."],
["restaurant","restaurante","a good restaurant",/\brestaurants?\b/],
["hotel","hotel","a hotel room",/\bhotels?\b/,"A força fica no fim: “rou-TÉL”."],
["airport","aeroporto","at the airport",/\bairports?\b/],
["station","estação","the bus station",/\bstations?\b/,"Fale “stêichon”, sem “e” no começo."],
["corner","esquina, canto","on the corner",/\bcorners?\b/],
["garden","jardim","a flower garden",/\bgardens?\b/,"Nos Estados Unidos, o quintal é *yard*."],
["tree","árvore","under a tree",/\btrees?\b/],
["flower","flor","a beautiful flower",/\bflowers?\b/],
["people","pessoas","many people",/\bpeople\b/,"Já é plural: *people are*. Uma só é *person*."],
["near","perto de","near here",/\bnear\b/,"Sem *of* nem *to*: *near the park*."],
["behind","atrás de","behind the door",/\bbehind\b/,"Sem *of*: *behind the house*."],
["next-to","ao lado de","next to me",/\bnext to\b/],
["between","entre (dois)","between two chairs",/\bbetween\b/],
["under","embaixo de","under the table",/\bunder\b/],
["left","esquerda","on the left",/\bleft\b/],
["right","direita, certo","on the right",/\bright\b/,"O *gh* não tem som: “ráit”."],
["beautiful","bonito","a beautiful day",/\bbeautiful\b/,"Fale “biúriful”."],
["empty","vazio","an empty box",/\bempty\b/],
["bench","banco (de sentar)","a park bench",/\bbench(es)?\b/,"O banco do dinheiro é *bank*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Tem um gato na cozinha.” Qual você escolheria?",["Has a cat in the kitchen.","There is a cat in the kitchen.","It has a cat in the kitchen."],1,"“Tem” com sentido de “existe” não é *have*. É *there is*. Errar neste passo não conta."]}],
[{r:[["*There is a park.*","Há um parque. Tem um parque."],["*There are two parks.*","Há dois parques. Tem dois parques."],["*The city has a park.*","A cidade tem um parque."]]},
 {q:["d1","Quando usamos *there are*?",["Quando são vários","Quando é longe"],0,"Um só: *there is*. Vários: *there are*."]},
 {q:["d2","“Minha rua tem um hotel.” Aqui há um dono (a rua). Usamos:",["*has*","*there is*"],0,"Se alguém ou algum lugar tem, é *has*. Se só existe, é *there is*."]}],
[{t:"Para dizer o que existe em um lugar:"},
 {r:[["Um só","***There is** a tree here.*"],["Vários","***There are** three trees here.*"]]},
 {h:"Para perguntar"},{t:"Troque os dois de lugar: ***Is there** a hotel near here?* ***Are there** hotels near here?*"},
 {h:"Para dizer que não"},{t:"Com *no*: *There is **no** milk.* Ou com *not*: *There is **not** a park here.*"},
 {h:"Onde?"},
 {r:[["*under* / *behind*","embaixo de / atrás de"],["*next to* / *between*","ao lado de / entre"],["*on the left* / *on the right*","à esquerda / à direita"]]}],
[{r:[["*There is a cat here.*","Não *Have a cat here*.","“Ter” que quer dizer “existir” é *there is*."],["*near the park*","Não *near of the park*.","*Near, behind, under, between* já trazem o “de” dentro."],["*There are many people.*","Não *There is many people*.","*People* são várias pessoas."],["*How many stores are there?*","Quantas lojas há?","*There* vai para o fim."],["*There* e *they*","*There are* é “há”. *They are* é “eles são”.","Parecem iguais, mas não são."]]}],
[],
[{r:[["Há um","*There is a park.* Falando: *There’s*"],["Há vários","*There are two parks.*"],["Há…?","*Is there a park?* *Are there parks?*"],["Não há","*There is no park.*"],["Onde","*near, behind, next to, between, under*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"therebe",q:"“Há duas escolas aqui.” Complete:",f:"___ two schools here.",o:["There are","There is","Have"],a:0,why:"São duas: *there are*."},
{p:"therebe",q:"“Tem um banheiro aqui?” Qual está certa?",f:"",o:["Has a bathroom here?","There is a bathroom here?","Is there a bathroom here?"],a:2,why:"Na pergunta, *is* vem antes de *there*."},
{p:"prep",q:"“Perto do hotel”:",f:"",o:["near of the hotel","near the hotel","near at hotel"],a:1,why:"*Near* já traz o “de” dentro."},
{p:"therebe",q:"“Não há árvores aqui.” Complete:",f:"There are ___ trees here.",o:["no","not","none"],a:0,why:"Antes do nome da coisa: *no trees*."},
{p:"s3",q:"“A casa tem um jardim.” Complete:",f:"The house ___ a garden.",o:["there is","has","have"],a:1,why:"A casa é a dona do jardim: *has*."},
{p:"prep",q:"“À esquerda”:",f:"___ the left",o:["At","In","On"],a:2,why:"Guarde pronto: *on the left*, *on the right*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
therebe|Há uma flor na garrafa.||There is a flower in the bottle.
therebe|Há dois hospitais nesta cidade.||There are two hospitals in this city.
therebe|Há um telefone aqui?||Is there a {phone|telephone} here?
therebe|Não há pão na mesa.||There is {no|not any} bread on the table.
therebe|Quantas cadeiras há na cozinha?|quantas = how many|How many chairs are {|there} in the kitchen?
therebe|Há dois homens atrás da casa.||There are two men behind the house.
prep|O hotel é perto da estação.||The hotel is {near|close to} the station.
prep|Meu carro está atrás do ônibus.||My car is behind the bus.
prep|A bolsa está embaixo da mesa.||The {bag|purse} is under the table.
prep|O banheiro fica à direita.||The bathroom is on the right.
prep|Ela está entre os pais dela.||She is between her parents.
s3|A cidade tem um parque bonito.||The city has a beautiful park.
s3|Este hotel tem trinta quartos.|quarto de hotel = room|This hotel has thirty rooms.
plur|Aquelas flores são bonitas.||Those flowers are beautiful.
plur|As pessoas gostam deste restaurante.|as pessoas = people|People like this restaurant.
quest|Onde fica o supermercado?||Where is the supermarket?
quest|Você trabalha perto daqui?||Do you work {near|close to} here?
neg|Eu não moro nesta rua.||I do not live {on|in} this street.
neg|O parque não está vazio.||The park is not empty.
order|É uma cidade bonita.||It is a beautiful city.
art|O aeroporto é uma cidade pequena.||The airport is a small city.
pron|É perto do hospital.||It is {near|close to} the hospital.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|therebe|Há um hotel aqui.|There’s a hotel here.|There’s a hospital here.|They’re at a hotel here.|*There’s a* sai colado: “thérza”.
L|Há duas árvores no jardim.||There are two trees in the {garden|yard}.#*There are* sai rápido: “thérar”.
L|O restaurante fica à esquerda.||The restaurant is on the left.#*Left* termina com dois sons juntos: “f” e “t”.
H|w:near|A loja é perto da estação.|The store’s near the station.|The store’s next to the station.|The store’s in the station.|*Near* é “nír”. Em *next to*, o *t* do meio some: “nékstu”.
L|Há um hotel perto daqui?||Is there a hotel near here?#*Is there a* sai como “izthéra”.
L|O banco está vazio.|banco de sentar = bench|The bench is empty.#Em *empty*, o *p* quase não se ouve: “émti”.
H|plur|Há flores na mesa.|There are flowers on the table.|There’s a flower on the table.|There are flowers under the table.|Vários: *there are* e o “z” no fim de *flowers*.
L|Quantas pessoas há aqui?|quantas = how many|How many people are here?#*People are* sai junto: “pípolar”.
H|w:right|O hotel fica à direita.|The hotel’s on the right.|The hotel’s on the left.|The hotel’s on the street.|*Right* é “ráit”.
L|O parque é muito bonito.||The park is very beautiful.#Em *beautiful*, o *t* vira um “r” rápido: “biúriful”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Where Is the Hotel?",art:"citystreet",news:[["map","mapa"],["lost","perdido"],["bank","banco (do dinheiro)"]],
G:{ask:["ask","perguntar"],old:["old","velho"],there:["there","lá; em there is, há"],right:["right","direita"]},
text:[
[["Mr. Costa is in a new city.","O senhor Costa está em uma cidade nova."],["He has a map, but he is lost.","Ele tem um mapa, mas está perdido."],["“Is there a hotel near here?” he asks a woman.","“Tem um hotel perto daqui?”, ele pergunta a uma mulher."]],
[["“Yes, there are two hotels,” she says.","“Sim, há dois hotéis”, ela diz."],["“The old hotel is behind the station.","“O hotel velho fica atrás da estação."],["The new hotel is between the bank and the park.”","O hotel novo fica entre o banco e o parque.”"]],
[["Mr. Costa walks to the park.","O senhor Costa anda até o parque."],["There are beautiful flowers and a big tree.","Há flores bonitas e uma árvore grande."],["Under the tree, there is an empty bench.","Embaixo da árvore, há um banco vazio."]],
[["He sleeps on the bench for an hour.","Ele dorme no banco por uma hora."],["Then he looks to the right.","Depois ele olha para a direita."],["The hotel is there, next to the tree!","O hotel está ali, ao lado da árvore!"]]],
ask:[
{q:"How many hotels are there?",pt:"Quantos hotéis há?",o:["Two.","One.","Three."],p:"therebe",why:"*“Yes, there are two hotels.”*"},
{q:"Where is the old hotel?",pt:"Onde fica o hotel velho?",o:["Behind the station.","Next to the tree.","Near the airport."],p:"w:behind",why:"*The old hotel is behind the station.*"},
{q:"What is under the tree?",pt:"O que está embaixo da árvore?",o:["A bench.","A cat.","A map."],p:"w:bench",why:"*Under the tree, there is an empty bench.*"}],
write:{q:"Where is the new hotel?",qpt:"Onde fica o hotel novo?",start:"It is",pt:"Ele fica ao lado da árvore.",nota:"comece com It",en:"{It|The {|new} hotel} is {next to the {tree|park|bank}|between the bank and {|the} park|near the {park|tree}|on the right}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c7",title:"Pela cidade",sub:"there is, there are",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
