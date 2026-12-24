/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 4: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu tenho um irmão.||I have {a|one} brother.
A|Ela tem uma irmã.||She has {a|one} sister.
A|Esta é a minha mãe.||This is my {mother|mom}.
A|Meu pai é alto.||My {father|dad} is tall.
A|Nós temos um cachorro.||We have {a|one} dog.
A|Ele tem um carro azul.||He has a blue car.
A|Minha família é grande.||My family is {big|large}.
A|Eles têm um bebê.||They have a baby.
A|Meu tio é médico.||My uncle is a doctor.
A|Ela tem olhos castanhos.||She has brown eyes.
A|O gato é preto.||The cat is black.
A|Minha avó tem cabelo curto.||My {grandmother|grandma} has short hair.
A|Eu tenho um filho e uma filha.||I have {a|one} son and {a|one} daughter.
A|Meu avô tem um carro velho.||My {grandfather|grandpa} has an old car.
A|Meus pais estão em casa.||My parents are {at|} home.
A|A tia dela é professora.|dela = her|Her aunt is a teacher.
A|O marido dela é alto.||Her husband is tall.
A|A esposa dele é cantora.|dele = his|His wife is a singer.
A|Meu primo tem um gato.||My cousin has a cat.
A|Ela tem cabelo comprido.||She has long hair.
B|Este é o seu irmão?||Is this your brother?
B|Quem é a sua tia?||Who is your aunt?
B|Ela não é minha irmã.||She is not my sister.
B|O carro dela é azul?||Is her car blue?
B|Eles não são meus pais.||They are not my parents.
B|Quantos anos tem o bebê?||How old is the baby?
B|O cabelo dele não é preto.||His hair is not black.
B|Quem tem um cachorro?||Who has a dog?
B|Onde está a sua esposa?||Where is your wife?
B|O seu marido está em casa?||Is your husband {at|} home?
B|Nosso gato não é velho.|nosso, nossa = our|Our cat is not old.
B|A sua família é pequena?||Is your family small?
B|Os olhos dela não são azuis.||Her eyes are not blue.
B|Quem é o pai do bebê?||Who is the {baby's father|father of the baby|baby's dad}?
B|A filha dele é estudante?||Is his daughter a student?
B|Este cachorro não é marrom.||This dog is not brown.
B|Quem tem olhos azuis?||Who has blue eyes?
B|Meu avô não está doente.||My {grandfather|grandpa} is not {sick|ill}.
B|Qual é o nome do seu filho?|qual = what|What is your son's name?
B|A mãe dele não é casada.||His {mother|mom} is not married.
C|Minha avó tem um gato preto.||My {grandmother|grandma} has a black cat.
C|O carro do meu tio é novo.||My uncle's car is new.
C|A irmã da Nina é alta.||Nina's sister is tall.
C|Nós temos uma família pequena.||We have a small family.
C|Meus primos têm cabelo comprido.||My cousins have long hair.
C|A esposa do Theo é enfermeira.||Theo's wife is a nurse.
C|O irmão dela tem trinta anos.||Her brother is thirty {years old|}.
C|Os pais dele estão no trabalho.||His parents are at work.
C|Meu marido tem olhos castanhos.||My husband has brown eyes.
C|Minha filha tem um livro novo.||My daughter has a new book.
C|Quem é o seu avô?||Who is your {grandfather|grandpa}?
C|O filho dela não é baixo.||Her son is not short.
C|Aquela é a minha tia.||That is my aunt.
C|O cabelo da minha prima é comprido.||My cousin's hair is long.
C|Meu tio e minha avó estão aqui.||My uncle and {my|} {grandmother|grandma} are here.
C|O carro do seu pai é preto?||Is your {father's|dad's} car black?
C|A minha mãe não está em casa.||My {mother|mom} is not {at|} home.
C|Nosso carro é muito velho.||Our car is very old.
C|O cachorro deles é grande?|deles, delas = their|Is their dog {big|large}?
C|Ela tem três gatos e um cachorro.||She has three cats and {a|one} dog.
D|Meu irmão está na escola.||My brother is at school.
D|A enfermeira tem duas filhas.||The nurse has two daughters.
D|O quarto do meu filho é pequeno.||My son's bedroom is small.
D|Eu tenho aula na segunda-feira.||I have {|a} class on Monday.
D|O gato está na cama.|em cima = on|The cat is on the bed.
D|Nossa casa tem três quartos.||Our house has three bedrooms.
D|Minha avó não é velha.||My {grandmother|grandma} is not old.
D|Por que o bebê está triste?||Why is the baby sad?
D|Meu primo tem doze anos.||My cousin is twelve {years old|}.
D|A família dela está aqui hoje.||Her family is here today.
D|Aquele carro marrom é novo?||Is that brown car new?
D|Eu tenho uma caneta preta.||I have a black pen.
D|O marido dela não é motorista.||Her husband is not a driver.
D|Os seus pais são jovens?||Are your parents young?
D|O telefone da minha mãe é novo.||My {mother's|mom's} {phone|cell phone} is new.
D|A escola tem um ônibus azul.||The school has a blue bus.
D|Minha irmã e eu somos estudantes.||My sister and I are students.
D|O cachorro está na cozinha?||Is the dog in the kitchen?
D|Theo tem uma aula amanhã.||Theo has {a|} {class|lesson} tomorrow.
D|Quem é a mulher de cabelo comprido?|de cabelo = with hair|Who is the woman with {|the} long hair?
E|Meu avô tem um bom amigo.||My {grandfather|grandpa} has a good friend.
E|Minha tia não é casada.||My aunt is not married.
E|Eles têm quatro cadeiras pretas.||They have four black chairs.
E|O nome do cachorro é Biscuit.||The dog's name is Biscuit.
E|Meu tio está doente hoje.||My uncle is {sick|ill} today.
E|Qual é o nome dela?|qual = what|What is her name?
E|A esposa dele é muito alta.||His wife is very tall.
E|Nós temos um sofá marrom.||We have a brown {sofa|couch}.
E|O meu pai não está aqui.||My {father|dad} is not here.
E|Os olhos do bebê são azuis.||The baby's eyes are blue.
E|Esta é a sua irmã?||Is this your sister?
E|Eu tenho uma bolsa pequena.||I have a small {bag|purse}.
E|Nossa mãe é muito forte.||Our {mother|mom} is very strong.
E|O carro dele está sujo.||His car is dirty.
E|Os seus primos são casados?||Are your cousins married?
E|Ela tem um computador em casa.||She has a computer at home.
E|O cabelo da Rosa não é comprido.||Rosa's hair is not long.
E|Minha filha tem quinze anos.||My daughter is fifteen {years old|}.
E|Nosso filho está no quarto.||Our son is in {the|his} bedroom.
E|Quem tem um telefone preto?||Who has a black {phone|cell phone}?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["family","família","a big family",/\bfamil(y|ies)\b/],
["mother","mãe","my mother’s name",/\bmothers?\b/,"No dia a dia, *mom*."],
["father","pai","my father’s car",/\bfathers?\b/,"No dia a dia, *dad*."],
["parents","pais (pai e mãe)","my parents’ house",/\bparents\b/,"Não é “parentes”. Parentes são *relatives*."],
["brother","irmão","my little brother",/\bbrothers?\b/],
["sister","irmã","my older sister",/\bsisters?\b/],
["son","filho","my son’s school",/\bsons?\b/,"Fale igual a *sun*: “sân”."],
["daughter","filha","a young daughter",/\bdaughters?\b/,"O *gh* não tem som: “dóter”."],
["baby","bebê","a happy baby",/\bbab(y|ies)\b/],
["grandmother","avó","my grandmother’s house",/\bgrandmothers?\b/,"No dia a dia, *grandma*."],
["grandfather","avô","my old grandfather",/\bgrandfathers?\b/,"No dia a dia, *grandpa*."],
["uncle","tio","Uncle Theo",/\buncles?\b/],
["aunt","tia","Aunt Rosa",/\baunts?\b/],
["cousin","primo, prima","my cousin’s house",/\bcousins?\b/,"Vale para homem e para mulher. Fale “kâzen”."],
["wife","esposa","my wife and I",/\b(wife|wives)\b/],
["husband","marido","her husband",/\bhusbands?\b/],
["dog","cachorro","walk the dog",/\bdogs?\b/],
["cat","gato","a small cat",/\bcats?\b/],
["car","carro","a new car",/\bcars?\b/],
["hair","cabelo","long hair",/\bhair\b/,"Fica sempre no singular: *her hair is long*."],
["eye","olho","blue eyes",/\beyes?\b/,"Fale “ai”."],
["long","comprido, longo","a long day",/\blong\b/],
["blue","azul","a blue car",/\bblue\b/],
["brown","marrom, castanho","brown eyes",/\bbrown\b/],
["black","preto","a black dog",/\bblack\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Ela tem um gato.” Qual você escolheria?",["She have a cat.","She has a cat.","She is a cat."],1,"Com *she*, “tem” é *has*. A última diz que ela é um gato! Errar neste passo não conta."]}],
[{r:[["*I have a dog.*","Eu tenho um cachorro."],["*They have a dog.*","Eles têm um cachorro."],["*She has a dog.*","Ela tem um cachorro."],["*Her dog is black.*","O cachorro dela é preto."]]},
 {q:["d1","Quando “ter” vira *has*?",["Com uma pessoa só: *he*, *she*, *it*","Com todo mundo"],0,"*He, she, it* e uma pessoa ou coisa só: *has*. Os outros: *have*."]},
 {q:["d2","Em “o cachorro dela”, onde fica o “dela” em inglês?",["Antes: *her dog*","Depois: *dog her*"],0,"Em inglês o dono vem primeiro."]}],
[{t:"“Ter” tem só duas formas:"},
 {r:[["*have*","*I have, you have, we have, they have*"],["*has*","*he has, she has, my mother has*"]]},
 {h:"De quem é?"},
 {r:[["meu, minha","***my** car*"],["seu, sua (de você)","***your** car*"],["dele / dela","***his** car* / ***her** car*"],["nosso / deles","***our** car* / ***their** car*"]]},
 {h:"Com nome de gente"},{t:"Ponha *’s* no dono, e o dono na frente: *Nina**’s** car*, *my father**’s** car*."}],
[{r:[["*My mother has a car.*","Não *My mother have*.","“Minha mãe” é uma pessoa só, como *she*."],["*her husband, his wife*","O marido dela, a esposa dele.","Olhe quem é o dono, não a coisa. Dono mulher: *her*."],["*Nina’s sister*","Não *the sister of Nina*.","Ao contrário do português."],["*She is ten.*","Não *She has ten years*.","A idade continua com *is*."],["*parents*","Pai e mãe, não “parentes”.","Parece, mas não é."]]}],
[],
[{r:[["Ter","*I have*, *she has*"],["De alguém","*my, your, his, her, our, their*"],["Com nome","*Theo’s dog*"],["Quem tem?","*Who has a car?*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"s3",q:"“Meu irmão tem um carro.” Complete:",f:"My brother ___ a car.",o:["have","is","has"],a:2,why:"*My brother* é uma pessoa só, como *he*: *has*."},
{p:"s3",q:"“Eles têm dois gatos.” Complete:",f:"They ___ two cats.",o:["have","has","are"],a:0,why:"Com *they*, é *have*."},
{p:"poss",q:"“O marido dela.” Complete:",f:"___ husband",o:["His","Her","She"],a:1,why:"A dona é ela: *her*."},
{p:"poss",q:"“O carro do Theo”:",f:"",o:["Theo’s car","The car Theo","Car of Theo"],a:0,why:"O dono vem antes, com *’s*."},
{p:"be",q:"“Minha irmã tem doze anos.” Complete:",f:"My sister ___ twelve.",o:["has","have","is"],a:2,why:"Idade é com *is*, não com “ter”."},
{p:"order",q:"“Cabelo preto”:",f:"",o:["hair black","black hair","hair of black"],a:1,why:"A cor vem antes: *black hair*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
s3|Minha irmã tem um cachorro.||My sister has a dog.
s3|O médico tem olhos azuis.||The doctor has blue eyes.
s3|Meu tio tem duas casas.||My uncle has two houses.
s3|A professora tem um carro novo.||The teacher has a new car.
s3|A casa tem uma cozinha pequena.||The house has a small kitchen.
poss|O irmão dele é forte.|dele = his|His brother is strong.
poss|O cachorro dela é marrom.|dela = her|Her dog is brown.
poss|Este é o carro da minha mãe.||This is my {mother's|mom's} car.
poss|A esposa do meu primo é médica.||My cousin's wife is a doctor.
poss|A nossa casa é nova.|nosso, nossa = our|Our house is new.
poss|Os olhos do gato são azuis.||The cat's eyes are blue.
be|Meu avô não está em casa.||My {grandfather|grandpa} is not {at|} home.
be|A filha dela tem doze anos.||Her daughter is twelve {years old|}.
quest|Qual é o nome do bebê?|qual = what|What is the {baby's name|name of the baby}?
quest|Quem tem uma caneta?||Who has a pen?
quest|Os seus pais estão aqui?||Are your parents here?
order|Ela tem um gato preto.||She has a black cat.
order|Eu tenho cabelo castanho.||I have brown hair.
neg|Ele não é meu marido.||He is not my husband.
neg|Este não é o carro deles.|deles, delas = their|This is not their car.
plur|Meus filhos são altos.|só meninos = sons|My {sons|children|kids} are tall.
art|A tia dele tem um bebê.||His aunt has a baby.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|poss|O carro dela é novo.|Her car’s new.|His car’s new.|Our car’s new.|*Her* termina arredondado: “hâr”. *His* termina com som de “z”.
L|Meu pai tem um carro azul.||My father has a blue car.#*Has a* sai junto: “héza”.
L|A irmã dela é enfermeira.||Her sister is a nurse.#*Sister is a* sai colado: “sístariza”.
H|s3|Ela tem um filho.|She has a son.|She is a son.|She has a sofa.|*Has* começa com o “rr” de “carro”. *Is* começa direto na vogal.
L|Nós temos dois gatos pretos.||We have two black cats.#Em *two*, o *w* não tem som: “tu”.
H|w:cousin|Este é o meu primo.|This is my cousin.|This is my kitchen.|This is my uncle.|*Cousin* é “kâzen”. *Kitchen* é “kítchen”.
L|Os meus avós estão aqui.|avós = grandparents|My grandparents are here.#O *d* de *grand* quase some: “grénpérents”.
L|O bebê tem olhos grandes.||The baby has {big|large} eyes.#*Eyes* é uma vogal só com “z” no fim: “aiz”.
H|poss|Qual é o nome dele?|What’s his name?|What’s her name?|What’s your name?|*What’s his* sai como “uótsiz”.
L|Minha avó é muito forte.||My grandmother is very strong.#Em *mother*, ponha a língua entre os dentes no *th*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Family Photo",art:"familyphoto",news:[["photo","foto"],["now","agora"],["hat","chapéu"]],
G:{old:["old","velho; em years old, a idade"],good:["good","bom, boa"],with:["with","com"]},
text:[
[["This is an old photo of my family.","Esta é uma foto antiga da minha família."],["I am the baby in the photo!","Eu sou o bebê na foto!"],["I have big brown eyes and no hair.","Eu tenho olhos castanhos grandes e nenhum cabelo."]],
[["The tall man is my grandfather.","O homem alto é meu avô."],["He has a black hat and a blue car.","Ele tem um chapéu preto e um carro azul."],["His wife is Alice, my grandmother.","A esposa dele é Alice, minha avó."]],
[["The woman with long hair is my mother.","A mulher de cabelo comprido é minha mãe."],["My father has a small dog.","Meu pai tem um cachorro pequeno."],["The dog’s name is Toby.","O nome do cachorro é Toby."]],
[["Now I am thirty, and I have a son.","Agora eu tenho trinta anos e tenho um filho."],["He has my father’s eyes.","Ele tem os olhos do meu pai."],["And he has no hair!","E ele não tem cabelo!"]]],
ask:[
{q:"Who is Alice?",pt:"Quem é Alice?",o:["The grandmother.","The mother.","The sister."],p:"w:grandmother",why:"*His wife is Alice, my grandmother.*"},
{q:"Who has a blue car?",pt:"Quem tem um carro azul?",o:["The grandfather.","The father.","The son."],p:"s3",why:"*He has a black hat and a blue car.* “Ele” é o avô."},
{q:"Whose dog is Toby?",pt:"De quem é o cachorro Toby?",o:["The father’s.","The mother’s.","Alice’s."],p:"poss",why:"*My father has a small dog. The dog’s name is Toby.*"}],
write:{q:"Who has long hair?",qpt:"Quem tem cabelo comprido?",start:"The mother",pt:"A mãe tem cabelo comprido.",nota:"",en:"{The|Her|His|My} {mother|mom} {has long hair|has|does}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c4",title:"Minha família",sub:"I have, she has, my, her",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
