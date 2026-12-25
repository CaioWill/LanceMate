/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 1: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu sou estudante.||I am a student.
A|Você é professor.||You are a teacher.
A|Ela é médica.||She is a doctor.
A|Ele é motorista.||He is a driver.
A|Eu estou feliz.||I am {happy|glad}.
A|Você está triste.||You are sad.
A|Nós somos amigos.||We are friends.
A|Eles estão em casa.|em casa = at home|They are {at|} home.
A|A enfermeira e o médico estão aqui.|e = and|The nurse and {the|} doctor are here.
A|A menina é alta.||The girl is tall.
A|Nós estamos aqui.||We are here.
A|Ela é cantora.||She is a singer.
A|Você é um bom amigo.|bom = good|You are a good friend.
A|Eles estão doentes.||They are {sick|ill}.
A|Eu sou casado.||I am married.
A|Hoje eu estou em casa.||{Today I am {at|} home|I am {at|} home today}.
A|O homem é velho.||The man is old.
A|A mulher está brava.|brava = com raiva|The woman is {angry|mad}.
A|O menino é baixo.||The boy is short.
A|Meu amigo está no trabalho.|meu, minha = my; no trabalho = at work|My friend is at work.
B|Você é estudante?||Are you a student?
B|Eu não sou médico.||I am not a doctor.
B|Ela está feliz?||Is she happy?
B|Nós não estamos tristes.||We are not sad.
B|Ele é seu amigo?|seu, sua = your|Is he your friend?
B|Eles não estão aqui.||They are not here.
B|Você está bravo?||Are you {angry|mad}?
B|Seu amigo não está em casa.|seu, sua = your|Your friend is not {at|} home.
B|Quem é ela?|quem = who|Who is she?
B|Ela é a enfermeira.||She is the nurse.
B|Onde você está?|onde = where|Where are you?
B|Eu estou no trabalho.|no trabalho = at work|I am at work.
B|O motorista está doente?||Is the driver {sick|ill}?
B|Você não é velho. Você é jovem!||You are not old. You are young!
B|A professora é casada?||Is the teacher married?
B|O menino não é forte.||The boy is not strong.
B|Eles estão em casa hoje?||Are they {at|} home today?
B|A menina não está triste.||The girl is not sad.
B|Quem é o homem alto?||Who is the tall man?
B|Eu não sou cantor.||I am not a singer.
C|Eu sou velho, mas sou forte.|mas = but|I am old, but {I am|} strong.
C|A mulher baixa é minha amiga.||The short woman is my friend.
C|Quem está doente? O médico!||Who is {sick|ill}? The doctor!
C|O médico está aqui?||Is the doctor here?
C|Por que a professora não está aqui?|por que = why|Why is the teacher not here?
C|Por que os estudantes estão felizes?|por que = why|Why are the students happy?
C|Onde está a menina?||Where is the girl?
C|Ela é uma mulher forte.||She is a strong woman.
C|O cantor alto é casado?||Is the tall singer married?
C|Quem é a mulher jovem?||Who is the young woman?
C|Eles são meninos altos.||They are tall boys.
C|Vocês estão bravos hoje?||Are you {angry|mad} today?
C|A enfermeira está aqui. E o médico?|e = and|The nurse is here. And the doctor?
C|O motorista é jovem.||The driver is young.
C|Meus amigos são casados.||My friends are married.
C|Os meninos não estão em casa hoje.||The boys are not {at|} home today.
C|O homem baixo é muito forte.|muito = very|The short man is very strong.
C|Eu não estou no trabalho hoje.||I am not at work today.
C|Minha amiga está muito feliz aqui.|muito = very|My friend is very happy here.
C|Por que você está triste?|por que = why|Why are you sad?
D|Meu professor é muito alto.|muito = very|My teacher is very tall.
D|Você está muito feliz hoje! Por quê?||You are very happy today! Why?
D|Elas são enfermeiras?||Are they nurses?
D|Meu médico é um homem muito alto.||My doctor is a very tall man.
D|Eu estou em casa, não no trabalho.||I am {at|} home, not at work.
D|Eu sou jovem e forte.|e = and|I am young and strong.
D|A menina doente está em casa.||The {sick|ill} girl is {at|} home.
D|Por que ele está bravo?||Why is he {angry|mad}?
D|Nós não somos médicos. Nós somos enfermeiros.||We are not doctors. We are nurses.
D|Quem é o menino baixo?||Who is the short boy?
D|Ela é cantora ou professora?|ou = or|Is she a singer or a teacher?
D|A mulher brava é a minha professora!||The {angry|mad} woman is my teacher!
D|Vocês são estudantes?||Are you students?
D|Por que vocês estão em casa hoje?||Why are you {at|} home today?
D|Onde estão os meninos?||Where are the boys?
D|Minha amiga é uma mulher alta.||My friend is a tall woman.
D|Você não está doente. Você está triste.||You are not {sick|ill}. You are sad.
D|O homem velho está muito feliz hoje.||The old man is very happy today.
D|Ela está aqui hoje?||Is she here today?
D|Nós somos amigos. Nós não somos casados!||We are friends. We are not married!
E|Eu sou o médico, não o motorista!||I am the doctor, not the driver!
E|Quem são eles?||Who are they?
E|Meu médico é velho.||My doctor is old.
E|Você é forte, mas não é alto.||You are strong, but {|you are} not tall.
E|As meninas estão em casa?||Are the girls {at|} home?
E|Ele é meu professor, não meu amigo.||He is my teacher, not my friend.
E|Onde estão os motoristas?||Where are the drivers?
E|A enfermeira é muito boa.|boa = good|The nurse is very good.
E|Eu estou doente e triste.||I am {sick|ill} and sad.
E|O cantor está doente hoje.||The singer is {sick|ill} today.
E|Onde está o seu professor?||Where is your teacher?
E|Elas são mulheres fortes.||They are strong women.
E|Você está no trabalho ou em casa?||Are you at work or {at|} home?
E|Você está feliz aqui?||Are you happy here?
E|Você não está no trabalho hoje?||Are you not at work today?
E|Eu sou velho?||Am I old?
E|Eles são amigos. Por que estão bravos?||They are friends. Why are they {angry|mad}?
E|Onde estão a professora e os estudantes?||Where are the teacher and {the|} students?
E|Meus amigos são altos.||My friends are tall.
E|Por que eles estão felizes?||Why are they happy?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["student","estudante, aluno, aluna","a good student",/\bstudents?\b/],
["teacher","professor, professora","my English teacher",/\bteachers?\b/,"Vale para homem e para mulher."],
["doctor","médico, médica","see a doctor",/\bdoctors?\b/],
["nurse","enfermeiro, enfermeira","a kind nurse",/\bnurses?\b/],
["driver","motorista","a taxi driver",/\bdrivers?\b/],
["singer","cantor, cantora","a famous singer",/\bsingers?\b/],
["friend","amigo, amiga","my best friend",/\bfriends?\b/,"O *i* não tem som: “frend”."],
["boy","menino","a little boy",/\bboys?\b/],
["girl","menina","a little girl",/\bgirls?\b/],
["man","homem","a tall man",/\b(man|men)\b/,"Mais de um: *men*, sem *-s*."],
["woman","mulher","a young woman",/\b(woman|women)\b/,"Mais de uma: *women*. Fale “uímen”."],
["happy","feliz","a happy boy",/\bhappy\b/],
["sad","triste","a sad song",/\bsad\b/],
["angry","bravo, com raiva","angry with me",/\bangry\b/],
["sick","doente","a sick child",/\bsick\b/],
["young","jovem","a young man",/\byoung\b/],
["old","velho","an old friend",/\bold\b/],
["tall","alto","very tall",/\btall\b/,"Só para gente, árvore e prédio."],
["short","baixo, curto","a short man",/\bshort\b/],
["strong","forte","a strong man",/\bstrong\b/],
["married","casado, casada","a married man",/\bmarried\b/],
["home","casa, lar","at home",/\bhome\b/,"Em casa: *at home*. O prédio é *house*."],
["work","trabalho, trabalhar","at work",/\bwork(s|ed|ing)?\b/,"No trabalho: *at work*, sem *the*."],
["here","aqui","come here",/\bhere\b/,"O *h* sai como o “rr” de “carro”."],
["today","hoje","today is Monday",/\btoday\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu estou feliz.” Qual você escolheria?",["I happy.","I am happy.","Me happy."],1,"Em inglês, “estou” precisa aparecer: *am*. Errar neste passo não conta."]}],
[{r:[["*I am sad.*","Eu estou triste."],["*I am a teacher.*","Eu sou professor."],["*She is sad.*","Ela está triste."],["*They are sad.*","Eles estão tristes."]]},
 {q:["d1","“Sou” e “estou” são palavras diferentes em inglês?",["Sim, são duas","Não, é a mesma"],1,"*I am* serve para “eu sou” e para “eu estou”."]},
 {q:["d2","O que muda quando troca a pessoa?",["*am*, *is*, *are*","*sad*"],0,"*Sad* fica igual para todo mundo. Quem muda é *am*, *is*, *are*."]}],
[{t:"“Ser” e “estar” são uma coisa só em inglês. Guarde em três grupos:"},
 {r:[["Eu","*I **am***"],["Ele, ela, isso","*he **is**, she **is**, it **is***"],["Você, nós, eles","*you **are**, we **are**, they **are***"]]},
 {h:"Para perguntar"},{t:"Troque os dois de lugar: *You are sad.* → *Are you sad?*"},
 {h:"Para dizer que não"},{t:"Ponha *not* depois: *I am **not** sad.*"}],
[{r:[["*I am a teacher.*","Não *I am teacher*.","Profissão leva *a*, que é “um” ou “uma”."],["*a tall man*","Não *a man tall*.","A palavra que descreve vem antes."],["*tall boys*","Não *talls boys*.","Quem ganha *-s* é só *boys*. *Tall* nunca muda."],["*at home, at work*","Não *in home*, *in the work*.","“Em casa” e “no trabalho” são assim mesmo, prontos."]]}],
[],
[{r:[["Eu","*I am*, falando: *I’m*"],["Um só","*he is*, *she is*, falando: *he’s*, *she’s*"],["Você e grupos","*you are*, *we are*, *they are*, falando: *you’re*, *we’re*, *they’re*"],["Pergunta","*Is she happy?*"],["Não","*She is not happy.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"be",q:"“Eu estou aqui.” Complete:",f:"I ___ here.",o:["is","am","are"],a:1,why:"Com *I*, é sempre *am*."},
{p:"be",q:"“Eles são amigos.” Complete:",f:"They ___ friends.",o:["are","is","am"],a:0,why:"Mais de uma pessoa: *are*."},
{p:"quest",q:"“Ela está doente?” Qual está certa?",f:"",o:["She is sick?","Sick is she?","Is she sick?"],a:2,why:"Na pergunta, *is* vem antes de *she*."},
{p:"neg",q:"“Eu não estou triste.” Qual está certa?",f:"",o:["I am not sad.","I not am sad.","I no sad."],a:0,why:"O *not* vem depois de *am*."},
{p:"art",q:"“Ele é médico.” Complete:",f:"He is ___ doctor.",o:["(nada)","a","at"],a:1,why:"Profissão leva *a*: *a doctor*."},
{p:"order",q:"“Uma mulher alta”:",f:"",o:["a woman tall","tall a woman","a tall woman"],a:2,why:"A palavra que descreve vem antes: *tall woman*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
be|Eu estou no trabalho hoje.||I am at work today.
be|Ela é minha amiga.||She is my friend.
be|Os homens estão tristes.||The men are sad.
be|Você é jovem.||You are young.
be|O professor está aqui.||The teacher is here.
quest|Ele está em casa?||Is he {at|} home?
quest|Vocês são médicos?||Are you doctors?
quest|A mulher está triste?||Is the woman sad?
quest|Onde estão as meninas?|onde = where|Where are the girls?
neg|Ela não está em casa.||She is not {at|} home.
neg|Nós não somos altos.||We are not tall.
neg|O motorista não está doente.||The driver is not {sick|ill}.
neg|Você não é meu professor.||You are not my teacher.
art|Eu sou motorista.||I am a driver.
art|Você é cantora?||Are you a singer?
art|Ele não é estudante.||He is not a student.
order|Ela é uma menina feliz.||She is a happy girl.
order|O médico alto é meu amigo.||The tall doctor is my friend.
order|Ele é um homem velho.||He is an old man.
plur|As mulheres estão aqui.||The women are here.
plur|Eles são homens fortes.||They are strong men.
prep|Minha amiga está no trabalho.|no trabalho = at work|My friend is at work.
prep|Eu não estou em casa.|em casa = at home|I am not {at|} home.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|be|Ela está aqui.|She’s here.|He’s here.|She’s sick.|*She* começa com “ch”, como em “chuva”. *He* começa com o “rr” de “carro”.
L|Eu estou em casa.||I am at home.#Falando, *I am* vira *I’m*: “áim”.
L|Ela é uma boa médica.|boa = good|She is a good doctor.#*She is* vira *She’s*: “chiz”.
H|w:man|Os homens estão aqui.|The men are here.|The man is here.|The women are here.|*Men* tem um “é” curto. *Man* é mais aberto, entre “é” e “á”.
L|Nós somos bons amigos.|bons = good|We are good friends.#*We are* vira *We’re*, curtinho: “uíer”.
H|quest|Você está feliz?|Are you happy?|You are happy.|Are they happy?|Na pergunta, *are* vem primeiro e a voz sobe no fim.
L|Por que você está bravo?|por que = why|Why are you angry?#*Are you* sai quase junto: “aríu”.
L|Ele não é baixo.||He is not short.#Falando, *is not* vira *isn’t*: “íznt”.
H|w:sad|Eu estou triste.|I’m sad.|I’m sick.|I’m strong.|*Sad* tem um som bem aberto. *Sick* é curto e fecha com “k”.
L|O professor está no trabalho.||The teacher is at work.#Em *teacher*, o *ch* é “tch”: “títcher”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Four Friends",art:"fourfriends",news:[["dog","cachorro"],["name","nome"],["good","bom, boa"]],
G:{hello:["hello","olá"]},
text:[
[["Hello! My name is Laura.","Olá! Meu nome é Laura."],["I am a doctor.","Eu sou médica."],["Today I am at home.","Hoje eu estou em casa."]],
[["Hugo is my friend.","Hugo é meu amigo."],["He is a teacher.","Ele é professor."],["He is young and very tall.","Ele é jovem e muito alto."]],
[["Alice is old, but she is strong.","Alice é velha, mas é forte."],["She is not at work today.","Ela não está no trabalho hoje."],["She is here.","Ela está aqui."]],
[["And who is Toby?","E quem é Toby?"],["Toby is a dog!","Toby é um cachorro!"],["He is short, and he is happy.","Ele é baixo e está feliz."],["We are good friends.","Nós somos bons amigos."]]],
ask:[
{q:"Is Laura a teacher?",pt:"Laura é professora?",o:["No, she is a doctor.","Yes, she is a teacher.","No, she is a nurse."],p:"be",why:"Laura diz: *I am a doctor.*"},
{q:"Where is Alice?",pt:"Onde está Alice?",o:["She is here.","She is at work.","She is sick."],p:"prep",why:"*She is not at work today. She is here.*"},
{q:"Who is very tall?",pt:"Quem é muito alto?",o:["Hugo","Alice","Toby"],p:"w:tall",why:"*He is young and very tall.* É o Hugo."}],
write:{q:"Who is Hugo?",qpt:"Quem é Hugo?",start:"He is",pt:"Ele é professor.",nota:"",en:"{He|Hugo} is {a teacher|{a|her|Laura's} friend|a young {man|teacher}|a tall {man|teacher}|a {good|young and tall} friend|young and {|very} tall|{|very} tall}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c1",title:"Quem é quem",sub:"I am, you are, she is",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
