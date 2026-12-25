/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 3: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|São sete horas.||It is seven {o'clock|}.
A|É cedo.||It is early.
A|Hoje é segunda-feira.||{Today is Monday|It is Monday {|today}}.
A|Eu tenho vinte anos.|idade: use I am|I am twenty {years old|}.
A|Ela tem trinta anos.|idade: use is|She is thirty {years old|}.
A|Amanhã é domingo.||Tomorrow is Sunday.
A|O filme é às oito.|às (hora) = at|The {movie|film} is at eight {|o'clock}.
A|A aula é de manhã.|de manhã = in the morning|{The|My} {class|lesson} is in the morning.
A|O ônibus está aqui.||The bus is here.
A|A escola é nova.||The school is new.
A|É meia-noite.||It is midnight.
A|São sete e meia.|e meia = half past|It is {half past seven|seven thirty}.
A|Meu amigo tem quinze anos.||My friend is fifteen {years old|}.
A|Este é o meu número.||This is my {number|phone number}.
A|A aula é à noite.|à noite, até umas nove = in the evening|{The|My} {class|lesson} is {in the evening|at night}.
A|O filme é à tarde.|à tarde = in the afternoon|The {movie|film} is in the afternoon.
A|Hoje é um bom dia.|bom = good|Today is a good day.
A|Este mês é curto.||This month is short.
A|Esta semana é curta.||This week is short.
A|O ônibus é à meia-noite.||The bus is at midnight.
B|Que horas são?|que horas = what time|What time is it?
B|Que dia é hoje?|que dia = what day|What day is {it|today|it today}?
B|Quantos anos você tem?|quantos anos = how old|How old are you?
B|Eu não tenho doze anos.||I am not twelve {years old|}.
B|Hoje é domingo?||{Is today Sunday|Is it Sunday {|today}}?
B|Amanhã não é segunda-feira.||Tomorrow is not Monday.
B|A sua aula é de uma hora?|de uma hora = one hour|Is your {class|lesson} {one|an} hour {|long}?
B|É cedo?||Is it early?
B|O filme não é à noite.|à noite, mais tarde = at night|The {movie|film} is not {at night|in the evening}.
B|Quantos anos ela tem?|quantos anos = how old|How old is she?
B|A sua escola é à noite?|à noite = at night|Is your school {at night|in the evening}?
B|Qual é o seu número?|qual = what|What is your {number|phone number}?
B|Esta casa não é a número trinta.||This house is not number thirty.
B|Que horas é a aula?|que horas = what time|What time is {the|your} {class|lesson}?
B|Quando é o filme?|quando = when|When is the {movie|film}?
B|A aula não é de manhã.||{The|My} {class|lesson} is not in the morning.
B|São dez e meia?|e meia = half past|Is it {half past ten|ten thirty}?
B|Não é meia-noite.||It is not midnight.
B|Ele tem trinta anos?||Is he thirty {years old|}?
B|Este não é um bom mês.|bom = good|This is not a good month.
C|A aula é daqui a vinte minutos.|daqui a = in|{The|My} {class|lesson} is in twenty minutes.
C|O filme é daqui a uma hora.|daqui a = in|The {movie|film} is in {an|one} hour.
C|O ônibus é às seis e meia.|e meia = half past|The bus is at {half past six|six thirty}.
C|A aula é na segunda à noite.|na segunda = on Monday|{The|My} {class|lesson} is on Monday {evening|night}.
C|A sua aula é amanhã à tarde?||Is your {class|lesson} tomorrow afternoon?
C|Por que você está triste esta semana?||Why are you sad this week?
C|Meu amigo faz doze anos hoje!|faz doze anos = is twelve|My friend {is|turns} twelve {years old|} today!
C|É meio-dia e quinze.|doze e quinze|It is {twelve fifteen|fifteen past twelve|a quarter past twelve|quarter past twelve}.
C|É cedo. São cinco horas.||It is early. It is five {o'clock|}.
C|Os seus amigos estão na escola?|na escola = at school|Are your friends at school?
C|O ônibus é daqui a quinze minutos.|daqui a = in|The bus is in fifteen minutes.
C|O filme é de sessenta minutos.|sessenta = sixty|The {movie|film} is {sixty minutes|{an|one} hour} {|long}.
C|O filme é daqui a duas horas?|daqui a = in|Is the {movie|film} in two hours?
C|Que dia é a aula esta semana?|que dia = what day|What day is {the|your} {class|lesson} this week?
C|Eu não estou no trabalho à noite.|à noite = at night|I am not at work at night.
C|Nós estamos em casa domingo de manhã.|no domingo = on Sunday|We are {at|} home on Sunday morning.
C|Qual é o número do ônibus?|qual = what|What is the {bus number|number of the bus}?
C|A aula da tarde é às três e vinte.|aula da tarde = afternoon class|The afternoon {class|lesson} is at {three twenty|twenty past three}.
C|Boa noite! Você é a médica?|boa noite, ao chegar = good evening|Good evening! Are you the doctor?
C|O filme novo é este mês.||The new {movie|film} is this month.
D|O motorista do ônibus é velho.||The bus driver is old.
D|Quantos anos tem o seu professor?||How old is your teacher?
D|Aquele é o número da casa?||Is that the {house number|number of the house}?
D|Os estudantes estão na escola.||The students are at school.
D|Hoje é segunda ou domingo?||{Is today Monday or Sunday|Is it Monday or Sunday {|today}}?
D|Você tem quinze ou vinte anos?||Are you fifteen or twenty {years old|}?
D|Eu estou feliz esta semana.||I am happy this week.
D|Aquele filme é muito velho.||That {movie|film} is very old.
D|Meu livro está na escola.||My book is at school.
D|Que horas é o ônibus?||What time is the bus?
D|São três horas da tarde.|da tarde = in the afternoon|It is three {|o'clock} in the afternoon.
D|Esta casa tem vinte anos.||This house is twenty years old.
D|Amanhã é um novo dia.||Tomorrow is a new day.
D|Nós não estamos em casa à noite.||We are not {at|} home {at night|in the evening}.
D|Por que a aula é cedo?||Why is the {class|lesson} early?
D|Minha amiga não tem trinta anos.||My friend is not thirty {years old|}.
D|Estes ônibus são novos.||These buses are new.
D|O filme é às sete ou às oito?||Is the {movie|film} at seven or {|at} eight?
D|Onde é a sua aula?||Where is your {class|lesson}?
D|Você está em casa segunda de manhã?||Are you {at|} home {on|} Monday morning?
E|O ano novo é amanhã?||Is the new year tomorrow?
E|A aula é daqui a trinta minutos.|daqui a = in|The {class|lesson} is in {thirty minutes|half an hour}.
E|É meia-noite, e você está aqui!||It is midnight, and you are here!
E|O ônibus da escola é às nove.|ônibus da escola = school bus|The school bus is at nine {o'clock|}.
E|Boa tarde! Você é o motorista?|bom, boa = good|Good afternoon! Are you the driver?
E|Os domingos são bons, mas as segundas não são.|bons = good|Sundays are good, but Mondays are not {|good}.
E|A porta da escola é nova.||The {school door|door of the school} is new.
E|São duas e meia.|e meia = half past|It is {half past two|two thirty}.
E|Amanhã não é um bom dia.||Tomorrow is not a good day.
E|O filme é à noite?|à noite, até umas nove = in the evening|Is the {movie|film} {in the evening|at night}?
E|Este é o meu número novo.||This is my new {number|phone number}.
E|Quem tem doze anos aqui?||Who is twelve {years old|} here?
E|Que mês é este?||What month is {this|it}?
E|A aula não é na segunda-feira.||The {class|lesson} is not on Monday.
E|Eu estou no trabalho às oito.||I am at work at eight {|o'clock}.
E|O ônibus é daqui a uma hora.|daqui a = in|The bus is in {an|one} hour.
E|Vinte anos? Não, ela tem trinta!||Twenty {|years old}? No, she is thirty {|years old}!
E|Você é jovem. Você tem quinze anos!||You are young. You are fifteen {|years old}!
E|Os filmes são na escola?||Are the {movies|films} at {|the} school?
E|Não é cedo. É meia-noite!||It is not early. It is midnight!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["number","número","my phone number",/\bnumbers?\b/],
["year","ano","this year",/\byears?\b/],
["hour","hora (60 minutos)","in an hour",/\bhours?\b/,"O *h* não tem som: “áuer”. Por isso é *an hour*."],
["minute","minuto","ten minutes",/\bminutes?\b/,"Fale “mínit”."],
["morning","manhã","in the morning",/\bmornings?\b/],
["afternoon","tarde (meio-dia às seis)","in the afternoon",/\bafternoons?\b/],
["evening","noite (até umas nove)","in the evening",/\bevenings?\b/,"*Good evening* é para chegar. *Good night* é para se despedir."],
["night","noite","at night",/\bnights?\b/,"O *gh* não tem som: “náit”."],
["midnight","meia-noite","at midnight",/\bmidnight\b/],
["day","dia","a good day",/\bdays?\b/],
["week","semana","this week",/\bweeks?\b/],
["month","mês","this month",/\bmonths?\b/],
["tomorrow","amanhã","tomorrow morning",/\btomorrow\b/],
["monday","segunda-feira","on Monday",/\bmondays?\b/i,"Dia da semana leva letra maiúscula."],
["sunday","domingo","on Sunday",/\bsundays?\b/i],
["twelve","doze","twelve months",/\btwelve\b/],
["fifteen","quinze","fifteen minutes",/\bfifteen\b/],
["twenty","vinte","twenty years old",/\btwenty\b/],
["thirty","trinta","thirty days",/\bthirty\b/,"*Thirty* é 30. *Thirteen* é 13."],
["half","metade, meia","half past six",/\bhalf\b/,"O *l* não tem som. *Half past six* é seis e meia."],
["early","cedo, adiantado","early in the morning",/\bearly\b/],
["class","aula","English class",/\bclass(es)?\b/],
["movie","filme","a good movie",/\bmovies?\b/,"Na Inglaterra, *film*."],
["bus","ônibus","the bus driver",/\bbus(es)?\b/],
["school","escola","at school",/\bschools?\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu tenho vinte anos.” Como fica em inglês?",["I have twenty years.","I am twenty years old.","I am twenty years."],1,"A idade é com *am, is, are*, como se você “fosse” vinte. Errar neste passo não conta."]}],
[{r:[["*It is seven o’clock.*","São sete horas."],["*It is Monday.*","É segunda-feira."],["*She is thirty years old.*","Ela tem trinta anos."],["*He is thirty.*","Ele tem trinta anos."]]},
 {q:["d1","Em português, “São sete horas” não diz quem. O que o inglês põe no começo?",["*It*","Nada"],0,"Toda frase em inglês começa dizendo quem ou o quê. Para hora e dia, é *it*."]},
 {q:["d2","Dá para dizer a idade sem *years old*?",["Sim: *He is thirty*","Não"],0,"Dá. Mas, se puser *years*, ponha *old* também."]}],
[{t:"Hora, dia e idade usam o que você já sabe: *am, is, are*."},
 {r:[["Hora","***It is** seven o’clock.*"],["Dia","***It is** Monday.*"],["Idade","*I **am** twenty years old.*"]]},
 {h:"Quando? Três palavrinhas"},
 {r:[["Hora","***at** seven*, ***at** midnight*, ***at** night*"],["Dia","***on** Monday*, ***on** Sunday morning*"],["Parte do dia","***in** the morning*, ***in** the afternoon*, ***in** the evening*"]]}],
[{r:[["*I am twenty years old.*","Não *I have twenty years*.","Idade nunca é com “ter”."],["*It is early.*","Não *Is early*.","O *it* não pode faltar."],["*half past six*","Seis e meia.","Ao pé da letra: “meia depois das seis”. *Six thirty* também vale."],["*in ten minutes*","Daqui a dez minutos.","O mesmo *in*, agora para quanto falta."],["*What time is it?*","Que horas são?","*How old are you?* é “quantos anos você tem?”."]]}],
[],
[{r:[["Horas","*It is seven.* *It is half past seven.*"],["Idade","*She is ten years old.*"],["*at*","*at eight*, *at midnight*, *at night*"],["*on*","*on Monday*"],["*in*","*in the morning*, *in ten minutes*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"be",q:"“Ela tem trinta anos.” Complete:",f:"She ___ thirty years old.",o:["has","is","are"],a:1,why:"Idade é com *is*: *She is thirty*."},
{p:"pron",q:"“É cedo.” Qual está certa?",f:"",o:["Is early.","Early is.","It is early."],a:2,why:"O *it* precisa aparecer: *It is early*."},
{p:"prep",q:"“A aula é às oito.” Complete:",f:"The class is ___ eight.",o:["at","on","in"],a:0,why:"Hora é com *at*."},
{p:"prep",q:"“O filme é no domingo.” Complete:",f:"The movie is ___ Sunday.",o:["in","on","at"],a:1,why:"Dia é com *on*."},
{p:"quest",q:"“Quantos anos você tem?” Qual está certa?",f:"",o:["How old are you?","How years you have?","How old you are?"],a:0,why:"*How old*, depois *are you*."},
{p:"prep",q:"“De manhã”:",f:"___ the morning",o:["At","On","In"],a:2,why:"Parte do dia: *in the morning*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
be|Meu professor tem trinta anos.||My teacher is thirty {years old|}.
be|Eu não tenho vinte anos.||I am not twenty {years old|}.
be|A cantora tem vinte anos?||Is the singer twenty {years old|}?
be|Elas têm doze anos.||They are twelve {years old|}.
pron|São nove horas.||It is nine {o'clock|}.
pron|Não é cedo.||It is not early.
pron|É domingo?||Is it Sunday?
pron|É um bom ano.|bom = good|It is a good year.
prep|A aula é na segunda-feira.||The {class|lesson} is on Monday.
prep|O ônibus é às três.||The bus is at three {|o'clock}.
prep|Eu estou em casa de manhã.||I am {at|} home in the morning.
prep|A escola é escura à noite.|escura = dark|The school is dark at night.
prep|O filme é à meia-noite.||The {movie|film} is at midnight.
quest|Quantos anos tem a menina?||How old is the girl?
quest|Que horas é o filme?||What time is the {movie|film}?
quest|Amanhã é segunda-feira?||Is tomorrow Monday?
quest|Quando é a sua aula?|quando = when|When is your {class|lesson}?
neg|Hoje não é domingo.||{Today is not Sunday|It is not Sunday {|today}}.
neg|O ônibus não é às sete.||The bus is not at seven {|o'clock}.
plur|Os dias são curtos este mês.||The days are short this month.
plur|Estas aulas são à tarde.||These {classes|lessons} are in the afternoon.
art|É um dia triste.||It is a sad day.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|w:thirty|Ela tem trinta anos.|She’s thirty.|She’s thirteen.|She’s twenty.|Em *thirty*, a força fica no começo: “THÂR-ti”. Em *thirteen*, no fim: “thar-TIIN”.
L|São duas e quinze.||It is two fifteen.#*It is* vira *It’s*: “its”.
L|A aula é às dez.||The class is at ten.#*Is at* sai junto: “izét”.
H|prep|O filme é na segunda.|The movie’s on Monday.|The movie’s on Sunday.|The movie’s in the morning.|*Monday* começa com “mân”. *Sunday* começa com “sân”.
L|Que horas são agora?|agora = now|What time is it now?#Sai colado: “uotáimizit”.
H|be|Quantos anos ele tem?|How old is he?|How old are you?|Who is he?|*Is he* sai como “izi”: o *h* quase some.
L|É cedo. Eu estou na escola.||It is early. I am at school.#Em *school*, não ponha “i” antes: comece direto no “s”.
L|O ônibus é em vinte minutos.||The bus is in twenty minutes.#*Twenty* muitas vezes sai “tuêni”, sem o segundo *t*.
H|w:night|Eu estou em casa à noite.|I’m home at night.|I’m home at nine.|I’m home at noon.|*Night* termina com um *t* curto. *Nine* termina com “n”.
L|Hoje é meu primeiro dia.|primeiro = first|Today is my first day.#Em *first day*, o *t* some: “fârs dei”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"What Day Is It?",art:"lateclass",news:[["student","estudante, aluno, aluna"],["phone","telefone"],["late","atrasado, tarde"]],
G:{students:["students","estudantes, alunos"],past:["past","depois; half past eight é oito e meia"],ask:["ask","perguntar"],for:["for","para"],good:["good","bom, boa"],on:["on","na, no"]},
text:[
[["It is eight o’clock in the morning.","São oito horas da manhã."],["Hugo’s class is at half past eight.","A aula do Hugo é às oito e meia."],["He is a teacher.","Ele é professor."]],
[["He is at the bus station at ten minutes past eight.","Ele está no terminal de ônibus às oito e dez."],["The bus is not here.","O ônibus não está aqui."],["“Am I late?” asks Hugo.","“Eu estou atrasado?”, pergunta Hugo."]],
[["It is half past eight, and Hugo is at school.","São oito e meia, e Hugo está na escola."],["The door is not open.","A porta não está aberta."],["Where are the students?","Onde estão os estudantes?"]],
[["“What day is it?” asks Hugo on the phone.","“Que dia é hoje?”, pergunta Hugo no telefone."],["“It is Sunday!” says Laura.","“É domingo!”, diz Laura."],["“Your class is tomorrow.”","“A sua aula é amanhã.”"]]],
ask:[
{q:"What time is Hugo’s class?",pt:"A que horas é a aula do Hugo?",o:["At half past eight.","At eight o’clock.","At midnight."],p:"prep",why:"*Hugo’s class is at half past eight.*"},
{q:"Where is Hugo at half past eight?",pt:"Onde está o Hugo às oito e meia?",o:["At school.","At home.","In the bus."],p:"prep",why:"*It is half past eight, and Hugo is at school.*"},
{q:"Why is the school empty?",pt:"Por que a escola está vazia?",o:["It is Sunday.","It is midnight.","Hugo is late."],p:"w:sunday",why:"Laura diz: *It is Sunday!* No domingo não há aula."}],
write:{q:"When is Hugo’s class?",qpt:"Quando é a aula do Hugo?",start:"It is",pt:"Ela é amanhã.",nota:"comece com It",en:"{It|{His|Hugo's|The} class} is {tomorrow|on Monday|tomorrow morning|on Monday morning|at half past eight|at eight thirty|tomorrow at half past eight}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c3",title:"Que horas são?",sub:"it is seven, she is ten",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
