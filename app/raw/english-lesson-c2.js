/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 2: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Esta é a minha casa.||This is my {house|home}.
A|Isto é uma mesa.||This is a table.
A|Aquilo é uma cadeira.||That is a chair.
A|Esta é a cozinha.||This is the kitchen.
A|A porta é nova.||The door is new.
A|A janela está suja.||The window is dirty.
A|Isto é uma maçã.||This is an apple.
A|Aquela é uma laranja pequena.||That is a {small|little} orange.
A|Meu computador é velho.||My computer is old.
A|Estes são os meus livros.|estes, estas = these|These are my books.
A|O sofá é grande.||The {sofa|couch} is {big|large}.
A|Este é o seu telefone.||This is your {phone|cell phone}.
A|O banheiro é pequeno.||The bathroom is small.
A|Aquela é a minha bolsa.||That is my {bag|purse|handbag}.
A|Minha cama é nova.||My bed is new.
A|Aquelas são canetas novas.|aqueles, aquelas = those|Those are new pens.
A|O prato está sujo.||The plate is dirty.
A|Aquilo é uma caixa grande.||That is a {big|large} box.
A|Esta é uma garrafa velha.||This is an old bottle.
A|As xícaras são pequenas.||The cups are small.
B|Isto é uma laranja?||Is this an orange?
B|Esta não é a minha caneta.||This is not my pen.
B|Aquele é o seu computador?||Is that your computer?
B|O que é aquilo?|o que = what|What is that?
B|A cama está no quarto?|dentro = in|Is the bed in the bedroom?
B|A cozinha está suja?||Is the kitchen dirty?
B|Onde está o meu telefone?||Where is my {phone|cell phone}?
B|Estes pratos não são novos.||These plates are not new.
B|Aquelas são as suas xícaras?||Are those your cups?
B|Meus livros não estão na caixa.|dentro = in|My books are not in the box.
B|O livro está na mesa.|em cima = on|The book is on the table.
B|O que é isto?||What is this?
B|Aquilo não é uma maçã.||That is not an apple.
B|A garrafa está na cozinha.|dentro = in|The bottle is in the kitchen.
B|O banheiro é aqui?||Is {the bathroom here|this the bathroom}?
B|Quem está na minha cadeira?|na cadeira = in|Who is {in|on} my chair?
B|A janela é nova?||Is the window new?
B|Aquele não é o meu livro.||That is not my book.
B|Onde estão as cadeiras?||Where are the chairs?
B|O sofá é novo, mas pequeno.|mas = but|The {sofa|couch} is new, but {|it is} small.
C|Esta porta é muito velha.||This door is very old.
C|Aquela casa grande é nova.||That {big|large} house is new.
C|A maçã está na bolsa.|dentro = in|The apple is in the {bag|purse}.
C|As laranjas estão na caixa.|dentro = in|The oranges are in the box.
C|Sua bolsa está na cadeira.|em cima = on|Your {bag|purse} is on the chair.
C|Meu telefone está na cama.|em cima = on|My {phone|cell phone} is on the bed.
C|O computador é velho, mas bom.|bom = good|The computer is old, but {|it is} good.
C|O quarto está muito sujo.||The bedroom is very dirty.
C|Onde é o banheiro?||Where is the bathroom?
C|Por que estes pratos estão no sofá?|em cima = on|Why are these plates on the {sofa|couch}?
C|A xícara e a garrafa estão aqui.||The cup and {the|} bottle are here.
C|Onde é a sua casa nova?||Where is your new house?
C|A mesa nova está na cozinha.||The new table is in the kitchen.
C|Estes sofás são grandes?||Are these {sofas|couches} {big|large}?
C|Quem está no quarto?||Who is in the bedroom?
C|As portas e as janelas estão sujas.||The doors and {the|} windows are dirty.
C|Minhas canetas estão na sua bolsa!|dentro = in|My pens are in your {bag|purse}!
C|O seu amigo está na cozinha?||Is your friend in the kitchen?
C|Aquelas janelas são muito grandes.||Those windows are very {big|large}.
C|O que está na caixa?||What is in the box?
D|Este é o meu amigo.||This is my friend.
D|Aquela mulher é médica.||That woman is a doctor.
D|As meninas estão na cozinha.||The girls are in the kitchen.
D|Estes meninos são estudantes.||These boys are students.
D|Quem é aquele homem?||Who is that man?
D|Meu telefone novo é pequeno.||My new {phone|cell phone} is small.
D|Minha casa é aqui.||My house is here.
D|Os livros não estão na bolsa.||The books are not in the bag.
D|Por que a janela está suja?||Why is the window dirty?
D|A enfermeira está no quarto.||The nurse is in the bedroom.
D|Esta maçã é pequena e velha.||This apple is small and old.
D|A cama e o sofá são novos.||The bed and {the|} {sofa|couch} are new.
D|Aquele é o seu professor?||Is that your teacher?
D|O computador não está na mesa.||The computer is not on the table.
D|A garrafa está na cama! Por quê?||The bottle is on the bed! Why?
D|Os pratos sujos estão aqui.||The dirty plates are here.
D|Aquela porta é nova?||Is that door new?
D|Eu não estou no banheiro.||I am not in the bathroom.
D|Estas cadeiras são muito velhas.||These chairs are very old.
D|O telefone é novo, mas está sujo.|mas = but|The phone is new, but dirty.
E|As canetas estão na caixa?||Are the pens in the box?
E|Isto é uma xícara ou um prato?||Is this a cup or a plate?
E|Aquelas não são as minhas laranjas.||Those are not my oranges.
E|Minha amiga está no sofá.||My friend is on the {sofa|couch}.
E|O seu quarto é grande?||Is your bedroom {big|large}?
E|Este livro é muito bom.|bom = good|This book is very good.
E|Aquela caixa velha está suja.||That old box is dirty.
E|O cantor não está em casa.||The singer is not {at|} home.
E|Onde estão as xícaras e os pratos?||Where are the cups and {the|} plates?
E|Estas canetas são novas ou velhas?||Are these pens new or old?
E|A casa é velha, mas grande.||The house is old, but {|it is} {big|large}.
E|O que são aquelas caixas?||What are those boxes?
E|O banheiro novo é muito pequeno.||The new bathroom is very small.
E|Seu computador está aqui, no meu quarto.||Your computer is here, in my bedroom.
E|Quem é a mulher na janela?|na janela = at the window|Who is the woman {at|in} the window?
E|Aquela menina alta é minha amiga.||That tall girl is my friend.
E|Este não é o seu prato.||This is not your plate.
E|O seu professor está na porta!|na porta = at the door|Your teacher is at the door!
E|Os livros estão na mesa?||Are the books on the table?
E|Aquilo é uma laranja ou uma maçã?||Is that an orange or an apple?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["house","casa","a big house",/\bhouses?\b/,"*House* é o prédio. O seu lar é *home*."],
["door","porta","open the door",/\bdoors?\b/],
["window","janela","open the window",/\bwindows?\b/],
["table","mesa","on the table",/\btables?\b/],
["chair","cadeira","an old chair",/\bchairs?\b/],
["bed","cama","a new bed",/\bbeds?\b/],
["sofa","sofá","on the sofa",/\bsofas?\b/,"Também se diz *couch*."],
["kitchen","cozinha","in the kitchen",/\bkitchens?\b/],
["bathroom","banheiro","the bathroom door",/\bbathrooms?\b/],
["bedroom","quarto de dormir","a small bedroom",/\bbedrooms?\b/],
["phone","telefone, celular","on the phone",/\bphones?\b/],
["computer","computador","a new computer",/\bcomputers?\b/],
["bag","bolsa, sacola","in my bag",/\bbags?\b/],
["book","livro","read a book",/\bbooks?\b/],
["pen","caneta","a new pen",/\bpens?\b/],
["cup","xícara","a cup of coffee",/\bcups?\b/],
["plate","prato","a clean plate",/\bplates?\b/,"É o prato de pôr na mesa, não a comida."],
["bottle","garrafa","a bottle of water",/\bbottles?\b/],
["box","caixa","a big box",/\bbox(es)?\b/,"Mais de uma: *boxes*."],
["apple","maçã","a red apple",/\bapples?\b/,"Começa com vogal: *an apple*."],
["orange","laranja","orange juice",/\boranges?\b/,"Começa com vogal: *an orange*."],
["big","grande","a big city",/\bbig\b/],
["small","pequeno","a small town",/\bsmall\b/],
["new","novo","a new house",/\bnew\b/],
["dirty","sujo","dirty hands",/\bdirty\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você aponta para uma maçã na sua mão. O que diz?",["This is an apple.","This is a apple.","That is apple."],0,"Perto de você é *this*. E *apple* começa com vogal, então é *an*. Errar neste passo não conta."]}],
[{r:[["*This is my cup.*","Esta é a minha xícara. (na mão)"],["*That is my house.*","Aquela é a minha casa. (lá longe)"],["*These are my books.*","Estes são os meus livros."],["*Those are my chairs.*","Aquelas são as minhas cadeiras."]]},
 {q:["d1","*This* muda para masculino e feminino?",["Sim","Não"],1,"*This* serve para este, esta e isto. Só muda quando é mais de um."]},
 {q:["d2","Quando são vários, perto de você, usamos:",["*these*","*this*"],0,"*This* é um só. *These* são vários."]}],
[{t:"Pense em duas perguntas: está perto ou longe? É um ou são vários?"},
 {r:[["Perto","um: ***this***, vários: ***these***"],["Longe","um: ***that***, vários: ***those***"]]},
 {h:"Um, uma"},{t:"*A cup*, *a door*. Antes de som de vogal, *an*: *an apple*, *an old door*."},
 {h:"O, a, os, as"},{t:"Tudo isso é uma palavra só: *the*. *The book*, *the books*."}],
[{r:[["*an apple*","Não *a apple*.","O *an* evita duas vogais juntas."],["*a small orange*","Não *an small orange*.","Vale a palavra que vem logo depois."],["*these books*","Não *this books*.","Vários: *these* ou *those*."],["*on the table, in the box*","“Na mesa” e “na caixa”.","Em cima é *on*. Dentro é *in*."],["*What is this?*","Não *What this is?*","Na pergunta, *is* vem antes."]]}],
[],
[{r:[["Perto","*this cup*, *these cups*"],["Longe","*that cup*, *those cups*"],["Um, uma","*a door*, *an apple*"],["O, a, os, as","*the door*, *the doors*"],["Onde","*on the table*, *in the box*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"art",q:"“Isto é uma laranja.” Complete:",f:"This is ___ orange.",o:["a","an","the"],a:1,why:"*Orange* começa com som de vogal: *an orange*."},
{p:"plur",q:"“Estes livros são novos.” Complete:",f:"___ books are new.",o:["This","That","These"],a:2,why:"São vários e estão perto: *these*."},
{p:"quest",q:"“O que é aquilo?” Qual está certa?",f:"",o:["What that is?","What is that?","That is what?"],a:1,why:"Na pergunta, *is* vem logo depois de *what*."},
{p:"prep",q:"“O telefone está na mesa.” Complete:",f:"The phone is ___ the table.",o:["on","in","at"],a:0,why:"Em cima de alguma coisa: *on*."},
{p:"plur",q:"“Aquelas são as minhas xícaras.” Complete:",f:"___ are my cups.",o:["That","Those","These"],a:1,why:"Vários e longe: *those*."},
{p:"order",q:"“Uma caixa grande”:",f:"",o:["a big box","a box big","big a box"],a:0,why:"O tamanho vem antes da coisa: *big box*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
art|Aquilo é uma maçã velha.||That is an old apple.
art|Isto não é uma laranja.||This is not an orange.
art|Este é um livro novo.||This is a new book.
art|Aquela é uma casa velha?||Is that an old house?
art|O livro está na cadeira.|em cima = on|The book is on the chair.
plur|Estes são os meus pratos.||These are my plates.
plur|Aquelas caixas são novas.||Those boxes are new.
plur|Estas canetas são velhas.||These pens are old.
plur|Aqueles são os seus livros?||Are those your books?
quest|Isto é uma garrafa?||Is this a bottle?
quest|Onde está a minha caneta?||Where is my pen?
quest|O que está na bolsa?|dentro = in|What is in the {bag|purse}?
neg|Isto não é um telefone.||This is not a phone.
neg|Aquelas não são as minhas cadeiras.||Those are not my chairs.
neg|A porta não é nova.||The door is not new.
prep|A caneta está na mesa.|em cima = on|The pen is on the table.
prep|As xícaras estão na caixa.|dentro = in|The cups are in the box.
prep|O computador está no quarto.|dentro = in|The computer is in the bedroom.
order|Esta é uma cozinha pequena.||This is a small kitchen.
order|A cadeira velha está suja.||The old chair is dirty.
be|As janelas estão sujas.||The windows are dirty.
be|Minhas canetas estão aqui.||My pens are here.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|plur|Estes são os meus livros.|These are my books.|This is my book.|Those are my books.|*This* é curto, com “s”. *These* é longo, com “z”: “thiiz”.
L|Este é o meu quarto.||This is my bedroom.#*This is* sai colado: “thissiz”.
L|O que é aquilo na mesa?|em cima = on|What is that on the table?#Falando, *What is* vira *What’s*: “uóts”.
H|art|É uma maçã.|It’s an apple.|It’s a table.|It’s the apple.|*An apple* sai junto: “anépou”.
L|Aquela é a sua casa?||Is that your house?#Em *house*, o *h* tem som, como o “rr” de “carro”.
H|w:kitchen|A garrafa está na cozinha.|The bottle’s in the kitchen.|The bottle’s in the bathroom.|The bottle’s on the table.|*Kitchen* é “kítchen”: o *t* quase some.
L|As caixas são grandes.||The boxes are {big|large}.#O *-es* de *boxes* tem som: “bóksiz”.
L|O telefone não está aqui.||The phone is not here.#*Phone* começa com som de “f”.
H|w:cup|Onde está a minha xícara?|Where’s my cup?|Where’s my cap?|Where’s my pen?|*Cup* tem um “â” fechado. *Cap*, que é boné, é aberto.
L|Estas laranjas são pequenas.||These oranges are small.#Em *oranges*, o final é “djiz”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Big Box",art:"bigbox",news:[["heavy","pesado"],["cat","gato"],["open","aberto, abrir"],["ask","perguntar"]],
G:{for:["for","para"],you:["you","você"],good:["good","bom, boa"]},
text:[
[["A big box is in the kitchen.","Uma caixa grande está na cozinha."],["It is new and very heavy.","Ela é nova e muito pesada."],["“Is this your box?” asks Laura.","“Esta caixa é sua?”, pergunta Laura."]],
[["“No, that is not my box,” says Hugo.","“Não, aquela não é a minha caixa”, diz Hugo."],["“My box is small.","“A minha caixa é pequena."],["It is on the table.”","Ela está na mesa.”"]],
[["“What is in this box?” asks Laura.","“O que tem nesta caixa?”, pergunta Laura."],["“Is it a chair?","“É uma cadeira?"],["Is it a computer?”","É um computador?”"]],
[["The box is open now.","A caixa está aberta agora."],["“These are not cups, and those are not plates,” says Hugo.","“Estas não são xícaras, e aqueles não são pratos”, diz Hugo."],["In the box is a happy cat!","Na caixa está um gato feliz!"]]],
ask:[
{q:"Where is the big box?",pt:"Onde está a caixa grande?",o:["In the kitchen.","On the table.","In the bedroom."],p:"prep",why:"*A big box is in the kitchen.*"},
{q:"Is Hugo’s box big?",pt:"A caixa do Hugo é grande?",o:["No, it is small.","Yes, it is very big.","No, it is dirty."],p:"w:small",why:"Hugo diz: *My box is small.*"},
{q:"What is in the big box?",pt:"O que tem na caixa grande?",o:["A cat.","A computer.","Cups and plates."],p:"be",why:"*In the box is a happy cat!*"}],
write:{q:"Where is Hugo’s box?",qpt:"Onde está a caixa do Hugo?",start:"It is",pt:"Ela está na mesa.",nota:"em cima = on; comece com It",en:"{It|{His|Hugo's} box|The {small|little} box} is {on the table|in the kitchen}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c2",title:"O que é isto?",sub:"this, that, a, an",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
