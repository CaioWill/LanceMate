/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Habilidades que o tutor acompanha. Cada uma cabe em uma explicação só, e tem três explicações diferentes:
   a regra curta, a comparação com o português e uma situação. "u" é a unidade em que ela pode ser explicada:
   os textos só usam inglês que já apareceu até ali (o teste english-coach confere). */
(function(root){
"use strict";
const K={},ORDER=[];
/* id, ponto do corretor, unidade, habilidade de base, nome, onde olhar, peças da frase (* = a que importa), [regra, português, situação], [português, errada, certa]… */
function k(id,p,u,base,n,w,v,x,...ex){K[id]={id,p,u,base,n,w,v:v.split("|"),x,ex:ex.map(e=>e.split("|"))};ORDER.push(id);}

/* ---------- am, is, are ---------- */
k("be.pro","be","c1","","Am, is, are com I, you, he","Olhe a palavra logo depois da pessoa.","They|are*|friends",[
"Cada pessoa tem o seu par: *I am*, *you are*, *he is*, *she is*, *we are*, *they are*.",
"O português muda bastante: sou, é, somos, estou, está. O inglês tem só três: *am* com *I*, *is* com *he* e *she*, *are* com *you*, *we* e *they*. Servem para “ser” e “estar”.",
"Aponte para você: *I am*. Fale com alguém: *you are*, sempre. Aponte para uma pessoa só: *he is*, *she is*. Aponte para um grupo: *they are*. Se você está no grupo: *we are*."],
"Eles são amigos.|They is friends.|They are friends.","Você é alto.|You is tall.|You are tall.","Ela é médica.|She are a doctor.|She is a doctor.");
k("be.n","be","c1","be.pro","Is para um, are para vários","Conte de quantos a frase fala.","The boys|are*|tall",[
"Conte o nome que está na frase. Um só: *is*. Dois ou mais: *are*. *The boy is tall. The boys are tall.* Só “eu” e “você” não seguem essa conta.",
"O português faz igual: “o menino é”, “os meninos são”. Troque o nome por “ele” ou “eles”: ele pede *is*, eles pede *are*.",
"Conte nos dedos de quem a frase fala. Parou no um? *The girl is happy.* Passou do um? *The girls are happy.*"],
"Os meninos são altos.|The boys is tall.|The boys are tall.","A menina está feliz.|The girl are happy.|The girl is happy.","As enfermeiras estão aqui.|The nurses is here.|The nurses are here.");
k("be.miss","be","c1","be.pro","A frase precisa de am, is ou are","Olhe entre a pessoa e o resto da frase.","She|is*|happy",[
"Para dizer quem é, como está ou onde está, a frase precisa de *am*, *is* ou *are* no meio: *I am happy*.",
"“Ela é alta” tem três partes, e o inglês também: ela = *she*, é = *is*, alta = *tall*. *She is tall.*",
"Pense em uma ponte. De um lado, a pessoa. Do outro, como ela está. *Am, is* ou *are* é a ponte: sem ela, os dois lados ficam soltos."],
"Eu estou feliz.|I happy.|I am happy.","Ela é enfermeira.|She a nurse.|She is a nurse.","Eles estão em casa.|They at home.|They are at home.");
k("be.extra","be","c5","be.miss","Uma ação só, sem am nem is","Veja se a frase já tem uma ação.","I|work*|here",[
"Se a frase já tem uma ação simples, como *work* ou *live*, não ponha *am*, *is* nem *are* junto: *I work here*.",
"“Eu trabalho” são duas palavras: eu e trabalho. Em inglês também: *I work*. *I am work* seria “eu sou trabalho”.",
"A frase tem uma cadeira só para a ação. Se *live* já sentou, *are* fica de fora: *They live here*."],
"Eu trabalho aqui.|I am work here.|I work here.","Eles moram aqui.|They are live here.|They live here.","Nós comemos em casa.|We are eat at home.|We eat at home.");
k("be.age","be","c3","be.pro","Idade com am, is, are","Olhe a palavra antes do número.","I|am*|twenty years old",[
"Idade em inglês usa *am*, *is* ou *are*, e nunca *have*: *I am twenty years old*.",
"O português diz “tenho vinte anos”. O inglês diz “sou vinte anos velho”: *I am twenty years old*. No fim, *years old* pode cair, sempre as duas juntas: *I am twenty*.",
"Imagine um bolo com velas. Alguém pergunta *How old are you?* A resposta usa a mesma família de palavras: *I am twelve*."],
"Eu tenho vinte anos.|I have twenty years.|I am twenty years old.","Eles têm dez anos.|They have ten years.|They are ten years old.");
k("be.feel","be","5","be.miss","Estar com fome é be","Olhe a palavra antes de hungry ou thirsty.","I|am*|hungry",[
"Fome e sede usam *to be*: *I am hungry*, *she is thirsty*. Sem *have* e sem *with*.",
"O português diz “estou com fome” ou “tenho fome”. O inglês diz “estou faminto”: *I am hungry*. O “com” some.",
"*Hungry* é um jeito de estar, como *happy* e *tired*. Você diz *I am tired*, então diz *I am hungry*."],
"Eu estou com fome.|I have hungry.|I am hungry.","Ela está com sede.|She is with thirsty.|She is thirsty.");
k("there","be","c7","be.n","Existe é there is","Veja se “tem” quer dizer “existe”.","There is*|a park|here",[
"Para dizer que algo existe em um lugar: *there is* para um, *there are* para vários. *There is a park here.*",
"“Tem um parque aqui” não fala de dono, fala de existir. Existir é *there is*. *Have* é só para quem tem alguma coisa: *I have a car*.",
"Você chega a uma cidade nova e conta o que vê: *There is a hotel. There are two stores.* Para perguntar, troque a ordem: *Is there a hospital?*"],
"Tem um parque aqui.|Have a park here.|There is a park here.","Tem dois hotéis nesta cidade.|Have two hotels in this city.|There are two hotels in this city.","Tem um hospital perto daqui?|Have a hospital near here?|Is there a hospital near here?");
k("be.was","be","c10","be.pro","Was e were","Veja se já passou e de quantos se fala.","We|were*|at home",[
"No passado, *am* e *is* viram *was*, e *are* vira *were*: *I was*, *she was*, *you were*, *they were*.",
"“Era”, “estava” e “fui” (de ser) cabem em duas palavras: *was* para um só, *were* para vários e para *you*.",
"Pense em uma foto de ontem. No dia da foto você dizia *It is sunny*. Hoje você diz *It was sunny*. E *They are here* vira *They were here*."],
"Nós estávamos em casa.|We was at home.|We were at home.","A prova foi difícil.|The test did difficult.|The test was difficult.","Eles estavam felizes ontem?|Was they happy yesterday?|Were they happy yesterday?");

/* ---------- perguntas ---------- */
k("quest.be","quest","c1","be.pro","Pergunta com is e are","Olhe as duas primeiras palavras da pergunta.","Is*|he*|your friend?",[
"Na pergunta, *is* e *are* vêm antes da pessoa: *He is your friend* vira *Is he your friend?*",
"O português pergunta só com a voz: “Ele é seu amigo?”. O inglês troca duas palavras de lugar: *he is* vira *is he*.",
"É como duas pessoas que trocam de cadeira: *you are* vira *are you*. Se há *where* ou *who*, essa palavra senta antes das duas: *Where are you?*"],
"Você é professor?|You are a teacher?|Are you a teacher?","Onde ela está?|Where she is?|Where is she?","Eles estão em casa?|They are at home?|Are they at home?");
k("quest.do","quest","c6","s3.does","Pergunta com do e does","Olhe o que vem antes da pessoa.","Do*|you|like tea?",[
"Com ações como *like* e *work*, a pergunta começa com *do*. Com *he*, *she* ou um só (pessoa, bicho ou coisa), começa com *does*: *Does she work here?*",
"“Você gosta de chá?” em português só muda a voz. O inglês põe na frente uma palavra a mais, que não tem tradução: *Do you like tea?*",
"*Do* é como uma placa que avisa: aí vem pergunta. Se há *what* ou *where*, a placa vem logo depois: *What do you want?*"],
"Você gosta de café?|You like coffee?|Do you like coffee?","Onde você mora?|Where you live?|Where do you live?","Ela trabalha aqui?|She works here?|Does she work here?");
k("quest.can","quest","c8","quest.be","Pergunta com can","Olhe onde está o can.","Can*|you|swim?",[
"Na pergunta, *can* vem antes da pessoa, sem *do*: *You can swim* vira *Can you swim?*",
"“Você sabe nadar?” não muda de ordem em português. Em inglês, *can* passa para a frente, como *is* e *are*: *Can you swim?*",
"*Can* já sabe perguntar sozinho e não precisa da ajuda de *do*: *Can she sing?* Com *what*, fica *What can you see?*"],
"Você pode me ajudar?|You can help me?|Can you help me?","Você sabe cantar?|Do you can sing?|Can you sing?","O que você consegue ver?|What you can see?|What can you see?");
k("quest.mod","quest","1","quest.can","Pergunta com should, will e would","Olhe onde está should, will ou would.","What|should*|I|do?",[
"Na pergunta, *should*, *will* e *would* vêm antes da pessoa, sem *do*: *Should I call?*",
"“O que eu deveria fazer?” muda de ordem em inglês, como se fosse “o que deveria eu fazer?”: *What should I do?*",
"*Will* e *should* são da mesma turma de *can*. Você já diz *Can you help me?* Então diga *Will you help me?*"],
"O que eu deveria fazer?|What I should do?|What should I do?","Você vai me ajudar?|You will help me?|Will you help me?");
k("quest.did","quest","c10","quest.do","Pergunta com did","Olhe o que vem antes da pessoa.","Did*|you|work yesterday?",[
"Para perguntar sobre uma ação que já passou, use *did* antes da pessoa. É igual para todo mundo: *Did you work yesterday?*",
"“Você trabalhou ontem?” só muda a voz em português. O inglês põe *did* na frente, e é ele que mostra que já passou: *Did you work yesterday?*",
"*Did* é a mesma placa de pergunta que *do*, com a data de ontem. Se há *where* ou *why*, ela vem logo depois: *Why did he travel?*"],
"Você trabalhou ontem?|You worked yesterday?|Did you work yesterday?","Por que ele viajou sozinho?|Why he traveled alone?|Why did he travel alone?","Quando eles chegaram?|When they arrived?|When did they arrive?");
k("quest.who","quest","c5","s3.s","Who é quem faz a ação","Veja se who é a própria pessoa que faz.","Who|lives*|here?",[
"Quando *who* é quem faz a ação, ela vem logo depois, com *-s*: *Who lives here?* Não entra *is* nem *does*.",
"“Quem mora aqui?” tem a mesma ordem nas duas línguas: quem = *who*, mora = *lives*, aqui = *here*.",
"Imagine que *who* está guardando o lugar de *she*. *She works here* vira *Who works here?* Só a primeira palavra mudou."],
"Quem fala inglês?|Who is speak English?|Who speaks English?","Quem mora aqui?|Who does live here?|Who lives here?");
k("quest.perf","quest","5","quest.did","Pergunta com have","Olhe onde está o have.","Have*|you|ever|been to Japan?",[
"Na pergunta, *have* e *has* vêm antes da pessoa: *Have you ever eaten fish?*",
"“Você já comeu peixe?” não muda de ordem em português. Em inglês, *have* passa para a frente de *you*, e *ever* fica logo depois.",
"São três peças: *you*, *have*, *eaten*. Na pergunta, só a peça *have* se mexe e vai para a frente: *Have you eaten?*"],
"Você já provou este prato?|You have ever tasted this dish?|Have you ever tasted this dish?","Há quanto tempo você mora aqui?|How long you have lived here?|How long have you lived here?");
k("short","did","c6","quest.do","Resposta curta","Olhe a primeira palavra da pergunta.","Do you like tea?|Yes, I do*",[
"A resposta curta repete o *do*, o *does* ou o *is* da pergunta: *Do you like tea? Yes, I do.* Só *are you* muda: *Yes, I am.*",
"O português responde com a ação: “Gosto”. O inglês não repete *like*, repete o *do* da pergunta: *Yes, I do*, ou *No, I do not*.",
"Pense em um eco. *Is she here?* *Yes, she is.* *Does he work?* *Yes, he does.* O começo da pergunta volta no fim da resposta."],
"Você gosta de chá? Sim.|Yes, I like.|Yes, I do.","Ela trabalha aqui? Não.|No, she is not work.|No, she does not.");

/* ---------- dizer que não ---------- */
k("neg.be","neg","c1","be.pro","Dizer que não com is e are","Olhe onde está o not.","She|is|not*|happy",[
"O *not* vem logo depois de *am*, *is* ou *are*: *I am not sad*.",
"O português põe o “não” antes: “ela não está”. O inglês põe depois: *she is not*. E a palavra é *not*, e não *no*.",
"Monte primeiro a frase sem o “não”: *She is happy.* Depois encaixe *not* logo após o *is*: *She is not happy.*"],
"Eu não estou triste.|I not am sad.|I am not sad.","Ele não é alto.|He no is tall.|He is not tall.","Nós não estamos em casa.|We are no at home.|We are not at home.");
k("neg.do","neg","c6","neg.be","Dizer que não com do e does","Olhe o que vem antes da ação.","I|do not*|like|tea",[
"Com ações, use *do not* antes delas: *I do not like tea*. Com *he*, *she* ou um só (pessoa, bicho ou coisa), use *does not*.",
"“Eu não gosto” tem um “não” só. O inglês precisa de duas palavras no lugar dele: *do not*. Na fala, elas se juntam: *don’t*.",
"*Not* não fica sozinho antes de uma ação. Ele leva *do* ou *does* junto: *They do not know*, *he does not know*."],
"Eu não gosto de chá.|I no like tea.|I do not like tea.","Ela não come carne.|She not eats meat.|She does not eat meat.","Eles não o conhecem.|They not know him.|They do not know him.");
k("neg.can","neg","c8","neg.be","Can com not","Olhe onde está o not.","I|can’t*|swim",[
"O *not* se junta ao fim de *can*, sem *do*: *I can’t swim*, *she can’t walk*.",
"“Não sei nadar” começa pelo “não”. O inglês começa pelo *can* e gruda o “não” no fim dele: *can’t*. *I can’t swim.*",
"*Can’t* funciona como um sinal vermelho antes da ação: *She can’t walk. We can’t open the door.* Uma palavra só resolve."],
"Eu não sei nadar.|I don’t can swim.|I can’t swim.","A bebê não sabe andar.|The baby no can walk.|The baby can’t walk.");
k("neg.mod","neg","1","neg.can","Should, will e must com not","Olhe onde está o not.","You|should not*|go",[
"*Not* vem depois de *should*, *will*, *would* e *must*, sem *do*: *You should not go*.",
"“Você não deveria ir”: em português o “não” vem antes. Em inglês, vem depois: *you should not go*. *Don’t should* não existe.",
"*Should* e *will* são da mesma turma de *can*: dizem “não” sem a ajuda de *do*. *I should not go*, *I will not go*."],
"Você não deveria ir.|You don’t should go.|You should not go.","Eu não vou esquecer.|I no will forget.|I will not forget.");
k("neg.did","neg","c10","neg.do","Dizer que não com did","Olhe o que vem antes da ação.","I|did not*|work|yesterday",[
"Para dizer que não aconteceu: *did not* e a ação simples, com qualquer pessoa: *I did not work yesterday*.",
"“Não trabalhei” mostra o passado na ação. Em inglês quem mostra é *did*, e a ação fica simples: *did not work*.",
"Compare os dois dias. Todo dia: *I do not work*. Ontem: *I did not work*. Só uma palavra mudou."],
"Eles não chegaram ontem.|They not arrived yesterday.|They did not arrive yesterday.","Eu não gostei da história.|I no liked the story.|I did not like the story.");
k("neg.perf","neg","5","neg.did","Have com not","Olhe onde está o not.","They|have not*|arrived",[
"*Not* vem logo depois de *have* ou *has*, sem *do*: *They have not arrived yet*.",
"“Eles ainda não chegaram”: o “não” vai para depois de *have*: *they have not arrived*. O *yet* fica no fim.",
"Encaixe *not* no meio das duas peças: *have* de um lado, *arrived* do outro. *She has not called.*"],
"Eles ainda não chegaram.|They not have arrived yet.|They have not arrived yet.","Ela não ligou ainda.|She don’t have called yet.|She has not called yet.");
k("neg.never","neg","c6","neg.do","Never já diz que não","Conte quantos “nãos” a frase tem.","I|never*|drink coffee",[
"*Never* já quer dizer “não”. Não ponha *not* junto: *I never drink coffee*.",
"“Não bebo café nunca” diz “não” duas vezes. O inglês diz uma vez só: *I never drink coffee*.",
"É uma vaga só. Se *never* entrou, *do not* sai. Se *do not* entrou, *never* sai."],
"Eu nunca bebo café.|I don’t never drink coffee.|I never drink coffee.","Ele nunca paga.|He not never pays.|He never pays.");
k("neg.one","neg","1","neg.did","Um “não” só por frase","Conte quantas palavras da frase negam.","I|did not*|see|anybody*",[
"Uma negação por frase. Com *not*, use *anybody* e *anything*. Com *nobody*, tire o *not*.",
"“Não vi ninguém” nega duas vezes, e em português está certo. O inglês nega uma vez só: *I did not see anybody*.",
"Imagine que cada frase ganha um cartão de “não”, um só. Gastou em *did not*? Então vem *anybody*. Gastou em *nobody*? Então o *not* sai."],
"Eu não vi ninguém.|I did not see nobody.|I did not see anybody.","Ninguém reclamou.|Nobody did not complain.|Nobody complained.");

/* ---------- a, an, the ---------- */
k("art.job","art","c1","","A ou an antes da profissão","Olhe a palavra antes da profissão.","I am|a*|teacher",[
"A profissão de uma pessoa só leva *a*: *I am a teacher*, *she is a nurse*.",
"O português diz “sou professor”, sem “um”. O inglês diz “sou um professor”: *I am a teacher*.",
"Imagine uma sala cheia de médicos. Você é um deles: *a doctor*. Se são vários, o *a* some: *They are doctors*."],
"Eu sou estudante.|I am student.|I am a student.","Ela é enfermeira.|She is nurse.|She is a nurse.","Ele é médico.|He is doctor.|He is a doctor.");
k("art.a","art","c1","art.job","A para um ou uma","Olhe antes da pessoa ou da coisa: falta algo?","She is|a*|strong woman",[
"Uma pessoa ou coisa só, qualquer uma, leva *a* antes: *a man*, *a tall woman*.",
"“Um” e “uma” são a mesma palavra em inglês: *a*. “Ela é uma boa amiga” é *She is a good friend*.",
"Imagine que *man* e *friend*, quando são um só, não saem de casa sozinhos. Alguém vai na frente: *a* (qualquer um), *the* (aquele) ou *my* (o meu)."],
"Ela é uma mulher forte.|She is strong woman.|She is a strong woman.","Ele é um bom amigo.|He is good friend.|He is a good friend.");
k("art.an","art","c2","art.a","A ou an","Escute o som que começa a palavra seguinte.","It is|an*|apple",[
"Antes de som de vogal, *a* vira *an*: *an apple*. Antes dos outros sons fica *a*: *a house*. Só importa a palavra que vem logo depois.",
"No português, “um” não muda por causa do som. Em inglês muda: *a* vira *an* antes de vogal, *an orange*. Se entra outra palavra no meio, volta: *a big orange*.",
"Diga *a apple* em voz alta: a boca trava entre as duas vogais. O *n* serve de ponte: *an apple*. Sem vogal depois, não precisa de ponte: *a bag*."],
"Isto é uma maçã.|This is a apple.|This is an apple.","É uma casa velha.|It is a old house.|It is an old house.","Ela é professora.|She is an teacher.|She is a teacher.");
k("art.the","art","c1","","The é o, a, os, as","Olhe antes da pessoa ou da coisa.","The*|girl|is tall",[
"*The* é “o”, “a”, “os” e “as”. Use quando já se sabe de quem se fala: *the girl*, *the girls*.",
"“A menina é alta” tem um “a” na frente de menina. Em inglês esse “a” é *the*: *The girl is tall*. O *a* do inglês é outra palavra, quer dizer “uma”.",
"Você aponta e diz “a menina”. Apontou, é *the*: *the girl*. É uma menina qualquer, sem apontar? É *a girl*."],
"A menina é alta.|Girl is tall.|The girl is tall.","O médico está aqui.|Doctor is here.|The doctor is here.","Onde está a professora?|Where is teacher?|Where is the teacher?");
k("art.my","art","c1","art.the","My e your, sem the","Olhe antes de my ou your.","My*|friend|is here",[
"*My* e *your* já dizem de quem é. Não ponha *the* antes: *my friend*, *your teacher*.",
"O português deixa dizer “o meu amigo”. Em inglês esse “o” cai: só *my friend*.",
"*The* e *my* disputam a mesma vaga, antes da pessoa. Cabe um só: *the teacher* ou *my teacher*."],
"O meu amigo está aqui.|The my friend is here.|My friend is here.","Ela é a minha professora.|She is the my teacher.|She is my teacher.");
k("art.name","art","c1","art.the","Nome de gente, sem the","Olhe antes do nome.","Hugo*|is here",[
"Nome de gente não leva *the*: *Hugo is here*, *Laura is happy*.",
"O português aceita “o Hugo” e “a Laura”. O inglês não põe nada antes do nome: só *Hugo*, só *Laura*.",
"*The* serve para mostrar de quem você fala. O nome já faz isso sozinho: *Laura is my friend*."],
"O Hugo está aqui.|The Hugo is here.|Hugo is here.","A Laura está em casa.|The Laura is at home.|Laura is at home.");
k("art.adj","art","c1","art.job","Como a pessoa é, sem a","Olhe a última palavra: é alguém ou é só o jeito?","He is|tall*",[
"*A* só entra quando há uma pessoa ou coisa depois. Se a frase diz só como ela é, não entra: *He is tall*.",
"“Ele é alto” não tem “um”, e o inglês também não: *He is tall*. “Ele é um homem alto” tem: *He is a tall man*.",
"Olhe a última palavra. É alguém, como *man* ou *girl*? Leva *a*. É só o jeito, como *tall* ou *happy*? Não leva."],
"Ela está feliz.|She is a happy.|She is happy.","Ele é alto.|He is a tall.|He is tall.");
k("art.unc","art","c4","art.a","O que não se conta vai sem a","Olhe antes da coisa que não se conta.","She has|long hair*",[
"O que não se conta um por um vai sem *a*: *She has long hair*.",
"“Ela tem um cabelo comprido” ou “o cabelo comprido”: em inglês, nada antes. *She has long hair.* Água, café e pão fazem igual.",
"Dá para contar? *A car*, *two cats*. O cabelo é um monte só, como a água de um copo. Sem *a*: *black hair*."],
"Ela tem cabelo comprido.|She has a long hair.|She has long hair.","Ele tem cabelo preto.|He has a black hair.|He has black hair.");
k("art.zero","art","c6","art.the","Sem the quando é em geral","Pergunte: é aquele ali ou é em geral?","I like|music*",[
"Para falar de uma coisa em geral, não use *the*: *I like music*, *I never eat meat*.",
"O português põe “o” até para falar de tudo: “o chá é bom”. O inglês não põe: *Tea is good*. “Gosto de música” é *I like music*.",
"É aquele chá ali na mesa? *The tea is here.* É chá em geral, todo chá do mundo? *I like tea.* Falou do mundo todo, vai sem *the*."],
"Eu gosto de música.|I like the music.|I like music.","Ela não come carne.|She does not eat the meat.|She does not eat meat.");

/* ---------- palavrinhas de lugar e tempo ---------- */
k("prep.home","prep","c1","","At home, at work","Olhe a palavrinha antes de home ou work.","She is|at*|home",[
"“Em casa” é *at home*. “No trabalho” é *at work*. É sempre *at*, e sem *the*.",
"O “em” e o “no” do português não ajudam aqui. Guarde o par pronto: *at home*, *at work*.",
"Alguém liga e pergunta: *Where are you?* A resposta sai inteira, como se fosse uma palavra só: *At home!* ou *At work!*"],
"Ela está em casa.|She is in home.|She is at home.","Eu estou no trabalho.|I am in the work.|I am at work.");
k("prep.in","prep","c2","","In é dentro, on é em cima","Pergunte: está dentro ou em cima?","The book is|on*|the table",[
"*In* é dentro: *in the bag*, *in the kitchen*. *On* é em cima: *on the table*, *on the bed*.",
"O português diz “no” e “na” para tudo: na cama, na cozinha. Em inglês, pergunte antes: dentro ou em cima? *On the bed*, *in the kitchen*.",
"Imagine um livro e uma caixa. Dentro dela: *in the box*. Em cima dela: *on the box*. A caixa é a mesma, a palavrinha muda."],
"O livro está na mesa.|The book is in the table.|The book is on the table.","O telefone está na bolsa.|The phone is on the bag.|The phone is in the bag.","Minha amiga está na cozinha.|My friend is on the kitchen.|My friend is in the kitchen.");
k("prep.gen","prep","c2","prep.in","O pedaço inteiro, não a palavrinha","Olhe a palavrinha antes da coisa.","at home|on the table|in the kitchen",[
"*At*, *in* e *on* não se escolhem sozinhas. Aprenda o pedaço inteiro: *at home*, *in the kitchen*, *on the table*.",
"Um “em” do português pode ser *at*, *in* ou *on*. Por isso, traduzir só a palavrinha quase sempre dá errado.",
"Pense em peças de encaixe. *Home* só encaixa com *at*. *Table* encaixa com *on*. Quando errar uma, repita o par certo em voz alta."],
"O copo está na mesa.|The cup is at the table.|The cup is on the table.","A caneta está na bolsa.|The pen is at the bag.|The pen is in the bag.");
k("prep.hour","prep","c3","prep.home","At com a hora","Olhe a palavrinha antes da hora.","The class is|at*|nine",[
"Hora leva *at*: *at seven*, *at half past ten*, *at midnight*.",
"“Às sete” e “à meia-noite”: esse “às” é sempre *at*. *At seven*, *at midnight*.",
"O relógio marca um ponto certo, e ponto certo pede *at*: *The bus is at six*. Nem *in*, nem *on*."],
"A aula é às nove.|The class is in nine.|The class is at nine.","O filme é às oito.|The movie is on eight.|The movie is at eight.","O ônibus é à meia-noite.|The bus is in midnight.|The bus is at midnight.");
k("prep.time","prep","c3","prep.hour","In para “daqui a”","Pergunte: é a hora ou é quanto falta?","The bus is|in*|ten minutes",[
"“Daqui a” é *in*: *The bus is in ten minutes*. A hora certa continua com *at*: *at seven*.",
"“Daqui a dez minutos” tem duas palavras antes do número. O inglês tem uma: *in ten minutes*.",
"Olhe o relógio. O ponteiro para em um ponto: *at six*. Falta um tempo até lá: *in ten minutes*."],
"A aula é daqui a vinte minutos.|The class is at twenty minutes.|The class is in twenty minutes.","O ônibus é daqui a uma hora.|The bus is on one hour.|The bus is in one hour.");
k("prep.day","prep","c3","prep.hour","On com o dia da semana","Olhe a palavrinha antes do dia.","The movie is|on*|Sunday",[
"Dia da semana leva *on*: *on Monday*, *on Sunday morning*.",
"“Na segunda” faz pensar em *in*, mas é *on*: *on Monday*. *Today* e *tomorrow* vão sem nada.",
"Imagine um calendário na parede. Você põe o dedo em cima do dia. Em cima é *on*: *on Monday*."],
"A aula é na segunda.|The class is in Monday.|The class is on Monday.","O filme é no domingo.|The movie is at Sunday.|The movie is on Sunday.");
k("prep.part","prep","c3","prep.hour","In the morning, at night","Olhe as palavrinhas antes da parte do dia.","in the*|morning",[
"*In the morning*, *in the afternoon*, *in the evening*. Só *night* é diferente: *at night*.",
"“De manhã”, “à tarde”: não siga o “de” nem o “à”. É *in the morning*, *in the afternoon*. “À noite” é *at night*, sem *the*.",
"A manhã é comprida, e você está dentro dela: *in the morning*. Já *at night* é uma peça pronta, que se guarda de cor."],
"A aula é de manhã.|The class is at the morning.|The class is in the morning.","Ela está no trabalho à noite.|She is at work in the night.|She is at work at night.","O filme é à tarde.|The movie is on the afternoon.|The movie is in the afternoon.");
k("prep.to","prep","c5","prep.home","To mostra aonde se vai","Olhe a palavrinha depois da ação de ir.","I walk|to*|school",[
"Para dizer aonde alguém vai, use *to*: *I walk to school*.",
"“Ando para a escola”, “ando até a escola”: os dois são *to*. *I walk to school.* Não use *for* nem *in*.",
"Imagine uma seta no chão, que vai de você até a porta. A seta é *to*. Só *home* não precisa dela: *I walk home*."],
"Eu ando até a escola.|I walk for school.|I walk to school.","Eles andam até a cozinha.|They walk in the kitchen.|They walk to the kitchen.");
k("prep.like","prep","c6","","Like e need, sem of","Olhe o que vem logo depois da ação.","I|like*|tea",[
"*Like* e *need* vão direto na coisa, sem *of*: *I like tea*, *I need help*.",
"“Gosto de chá”, “preciso de ajuda”: esse “de” não passa para o inglês. *I like tea. I need help.*",
"Imagine a mão que pega a xícara. Não há nada entre as duas: *like*, *tea*. Se apareceu *of* no meio, tire."],
"Eu gosto de chá.|I like of tea.|I like tea.","Quem precisa de ajuda?|Who needs of help?|Who needs help?","Ela não gosta de carne.|She doesn’t like of meat.|She doesn’t like meat.");
k("prep.dir","prep","c5","","Ação direta, sem palavrinha","Olhe entre a ação e a coisa.","I|watch*|movies",[
"Muitas ações vão direto na coisa, sem nada no meio: *I watch movies*, *I clean the house*.",
"Na escrita formal é “assistir a um filme”. Na fala, quase todo mundo diz “assistir um filme”. O inglês faz como a nossa fala, sem nada no meio: *watch a movie*.",
"Leia a ação e a coisa, uma logo depois da outra: *watch*, *movies*. Se sobrou uma palavrinha no meio, tire."],
"Ele assiste a filmes.|He watches to movies.|He watches movies.","Nós assistimos a um filme.|We watch to a movie.|We watch a movie.");
k("prep.for","prep","c5","prep.gen","For: para quem, para quê","Pergunte: é para alguém ou é um caminho?","This coffee is|for*|you",[
"O que foi feito ou guardado para alguém leva *for*: *This coffee is for you*. “Para” um lugar é *to*: *I walk to school*.",
"O português tem um “para” só. O inglês tem dois: *for* é o presente ou o motivo, *to* é o caminho.",
"Imagine uma caixa. O nome de quem vai ganhar é *for*: *for my mother*. O lugar aonde ela vai é *to*: *to the kitchen*."],
"Este café é para você.|This coffee is to you.|This coffee is for you.","O leite é para o gato.|The milk is to the cat.|The milk is for the cat.");
k("prep.meal","prep","c5","prep.for","For breakfast, for lunch","Olhe a palavrinha antes da refeição.","I eat bread|for*|breakfast",[
"O que se come em cada refeição leva *for*: *bread for breakfast*, *bread for dinner*. Sem *the*.",
"“No café da manhã” e “no almoço” não são *in the*. Para dizer o que você come, é *for breakfast*, *for lunch*.",
"Pense no pão na mesa: ele está ali para o café da manhã. Para = *for*: *We eat bread for breakfast*."],
"Eu como pão no café da manhã.|I eat bread in the breakfast.|I eat bread for breakfast.","Eles comem pão no jantar.|They eat bread in the dinner.|They eat bread for dinner.");
k("prep.after","prep","c5","","After e before, sem of","Olhe o que vem depois de after ou before.","I work|after*|lunch",[
"*After* e *before* já têm o “de” dentro: *after lunch*, *before breakfast*. Sem *of*.",
"“Depois do almoço”, “antes da aula”: esse “do” e esse “da” somem. *After lunch*, *before the class*.",
"Imagine um relógio e uma linha no meio-dia. De um lado, *before lunch*. Do outro, *after lunch*. Duas palavras bastam."],
"Eu leio antes do café da manhã.|I read before of breakfast.|I read before breakfast.","Eles dormem depois do almoço.|They sleep after of lunch.|They sleep after lunch.");
k("prep.side","prep","c7","prep.in","On the left, on the corner","Olhe a palavrinha antes do lado.","The hotel is|on*|the left",[
"Lado e esquina levam *on*: *on the left*, *on the right*, *on the corner*.",
"“À direita” é *on the right*, e “na esquina” é *on the corner*. Nada de *in*.",
"Você explica o caminho a alguém na rua: *The park is on the left. The store is on the corner.* Lado não é caixa, ninguém fica dentro."],
"O hotel fica à esquerda.|The hotel is in the left.|The hotel is on the left.","A loja fica na esquina.|The store is in the corner.|The store is on the corner.");
k("prep.near","prep","c7","prep.in","Near, behind e under, sem of","Olhe o que vem depois de near ou behind.","The hotel is|near*|the park",[
"*Near*, *behind* e *under* já têm o “de” dentro: *near the park*. Já *next to* precisa do *to*.",
"“Perto do parque”, “atrás da loja”: o “de” desaparece em inglês. *Near the park*, *behind the store*.",
"Pense em uma seta que encosta direto na coisa: *behind*, *the door*. Não sobra espaço para *of* no meio."],
"O hotel é perto do parque.|The hotel is near of the park.|The hotel is near the park.","O gato está embaixo da cama.|The cat is under of the bed.|The cat is under the bed.","A loja fica atrás da escola.|The store is behind of the school.|The store is behind the school.");
k("prep.verb","prep","c9","prep.to","Wait for, look for, talk to","Olhe o que vem depois da ação.","I am|waiting for*|you",[
"Algumas ações só funcionam com a palavrinha junto: *wait for*, *look for*, *talk to*.",
"“Esperar o ônibus” e “procurar os sapatos” não têm nada no meio. Em inglês têm: *wait for the bus*, *look for my shoes*.",
"Pense em um par de sapatos. *Wait* sem *for* sai com um pé descalço. O par completo é *I am waiting for you*."],
"Eu estou esperando você.|I am waiting you.|I am waiting for you.","Ele está procurando o chapéu.|He is looking his hat.|He is looking for his hat.","Ela está falando com o médico.|She is talking the doctor.|She is talking to the doctor.");
k("prep.pair","prep","c10","prep.verb","O par certo da palavra","Olhe a palavrinha que anda com a outra.","ask|about*|the price",[
"Muitas palavras têm um par certo: *ask about the price*, *on vacation*. Aprenda as duas juntas.",
"O “de”, o “em” e o “com” do português não dizem qual é o par. “De férias” é *on vacation*. É para guardar, não para traduzir.",
"Guarde como nome e sobrenome: *wait for*, *talk to*, *ask about*. Só o nome não basta para achar a pessoa."],
"Nós estamos de férias.|We are in vacation.|We are on vacation.","Ela perguntou sobre o preço.|She asked of the price.|She asked about the price.");
k("prep.none","prep","c10","prep.day","Last week, sem in","Olhe antes de last, next ou outside.","I worked|last week*",[
"*Last week*, *next month* e *outside* vão sozinhos, sem *in* nem *on*: *I worked last week*.",
"“Na semana passada” perde o “na”: *last week*. “No mês que vem” perde o “no”: *next month*.",
"*Yesterday*, *today* e *tomorrow* andam sozinhos. *Last week* e *next week* são da mesma turma."],
"Eu viajei na semana passada.|I traveled in last week.|I traveled last week.","A aula é na semana que vem.|The class is on the next week.|The class is next week.");
k("prep.give","prep","c11","prep.for","Give me, sem to","Olhe o que vem logo depois da ação.","She|gave|me*|a book",[
"Com *give*, *tell* e *bring*, a pessoa vem logo depois, sem *to*: *She gave me a book*.",
"“Ela me deu um livro”: em português a pessoa vem antes da ação. Em inglês vem logo depois: *She gave me a book*. Se a coisa vem primeiro, entra *to*: *She gave a book to me*.",
"Imagine a entrega em ordem: quem dá, a ação, quem recebe, o presente. *She*, *gave*, *me*, *a book*."],
"Ele me deu um livro.|He gave to me a book.|He gave me a book.","Ela me contou a história.|She told to me the story.|She told me the story.");
k("prep.by","prep","11","passive","By é quem fez","Olhe a palavrinha antes de quem fez.","destroyed|by*|the storm",[
"Quem fez, ou o que causou, vem com *by*: *The bridge was destroyed by the storm*.",
"Esse “por”, “pelo” ou “pela” é *by*, e não *for*: “feito pela minha avó” é *made by my grandmother*.",
"Pense na assinatura no canto de um quadro: *by Nina*. O nome de quem fez vem sempre depois de *by*."],
"A ponte foi destruída pela tempestade.|The bridge was destroyed for the storm.|The bridge was destroyed by the storm.","O bolo foi feito pelos vizinhos.|The cake was made for the neighbors.|The cake was made by the neighbors.");

/* ---------- de quem é ---------- */
k("poss.my","poss","c1","","My e your","Olhe a palavra antes da pessoa ou coisa.","He is|my*|friend",[
"“Meu” e “minha” são *my*. “Seu” e “sua” são *your*. Elas vêm antes e nunca mudam: *my friend*, *my friends*.",
"“Meu, minha, meus, minhas”: quatro palavras em português, uma só em inglês, *my*. O mesmo com *your*.",
"Não confunda a pessoa com o que é dela. “Eu” é *I*, “meu” é *my*. “Você” é *you*, “seu” é *your*: olhe o *r* no fim."],
"Ele é meu amigo.|He is me friend.|He is my friend.","Onde está a sua professora?|Where is you teacher?|Where is your teacher?");
k("poss.his","poss","c4","poss.my","His é dele, her é dela","Pergunte: quem é o dono?","Theo|and|his*|sister",[
"Dele é *his*, dela é *her*, deles é *their*, nosso é *our*. Olhe o dono, e não a coisa: *his mother*, *her father*.",
"O “seu” do português confunde: pode ser de você, dele ou dela. Em inglês cada dono tem a sua palavra: *your* é de você, *his* é dele, *her* é dela.",
"Theo tem uma irmã: *his sister*, porque o dono é ele. Rosa tem um irmão: *her brother*, porque a dona é ela. Eu e você temos um gato: *our cat*."],
"A irmã dele é alta.|He sister is tall.|His sister is tall.","O carro dela é novo.|She car is new.|Her car is new.");
k("poss.s","poss","c4","poss.my","O dono vem antes, com ’s","Procure o dono: ele vem primeiro.","my mother|’s*|car",[
"O dono vem primeiro, com *’s*, e a coisa vem depois: *my mother’s car*.",
"Vire o português ao contrário: “o carro da minha mãe” vira “minha mãe ’s carro”, *my mother’s car*. O “da” some.",
"O *’s* é como uma etiqueta com o nome do dono, colada antes da coisa: *Theo’s phone*, *the baby’s bed*."],
"O carro do meu pai é novo.|My father car is new.|My father’s car is new.","O telefone da minha mãe está aqui.|My mother phone is here.|My mother’s phone is here.");
k("poss.mine","poss","1","poss.my","My ou mine","Veja se a coisa vem logo depois.","This key is|mine*",[
"Com a coisa depois, *my*: *my key*. Sem a coisa, *mine*: *this key is mine*.",
"O português diz “meu” nos dois casos. O inglês troca: “meu carro” é *my car*, “o carro é meu” é *the car is mine*.",
"Pense em *mine* como uma caixa fechada, com a coisa já dentro: *Is this yours? Yes, it is mine.* Se a coisa ainda está do lado de fora, é *my*: *my key*."],
"Esta chave é minha.|This key is my.|This key is mine.","A sua caixa é mais pesada que a minha.|Your box is heavier than my.|Your box is heavier than mine.");

/* ---------- quem faz e quem recebe ---------- */
k("pron.subj","pron","c1","","A frase sempre diz quem","Olhe a primeira palavra da frase.","She*|is|happy",[
"Toda frase diz de quem se fala: *I*, *you*, *he*, *she*, *we* ou *they*. *She is happy.*",
"“Está feliz” já basta em português. Em inglês falta a pessoa: *She is happy* ou *He is happy*.",
"Quem ouve não sabe de quem você fala. A primeira palavra mostra: *We are friends. They are nurses.*"],
"Ela está feliz.|Is happy.|She is happy.","Nós somos amigos.|Are friends.|We are friends.");
k("pron.he","pron","c1","","He ou she","Pergunte: é homem, mulher ou um grupo?","She*|is|my friend",[
"Homem é *he*, mulher é *she*. Um grupo de homens ou de mulheres é *they*. Se você está no grupo, é *we*.",
"O português tem “eles” e “elas”. O inglês tem uma palavra só para os dois: *they*. Mas “ele” e “ela” são diferentes: *he* e *she*.",
"Você mostra fotos a um amigo. Aponta para o seu pai: *he*. Para a sua irmã: *she*. Para os vizinhos: *they*. Você também saiu na foto? Aí é *we*."],
"Ela é minha amiga.|He is my friend.|She is my friend.","Eles são médicos.|We are doctors.|They are doctors.");
k("pron.it","pron","c3","pron.subj","It para hora, dia e tempo","Olhe se há alguma palavra antes do is.","It*|is|early",[
"Hora, dia e tempo precisam de *it*: *It is early*, *It is Monday*, *Is it seven o’clock?*",
"“É cedo” não tem ninguém antes do “é”. O inglês não deixa esse lugar vazio: *It is early*.",
"Imagine uma cadeira antes de *is*. Alguém tem que sentar nela. Se não há ninguém, quem senta é *it*: *It is seven o’clock*."],
"É cedo.|Is early.|It is early.","É domingo.|Is Sunday.|It is Sunday.","São dez horas?|Is ten o’clock?|Is it ten o’clock?");
k("pron.dup","pron","c4","pron.he","Diga a pessoa uma vez só","Veja se a pessoa apareceu duas vezes.","My sister*|is|at home",[
"Já disse quem é? Não repita com *he* ou *she*: *My sister is at home*.",
"Na fala, o português repete: “a minha irmã, ela está em casa”. Em inglês, escolha um dos dois: *my sister* ou *she*.",
"Há uma cadeira só antes de *is*. Se *my brother* já sentou, *he* não cabe: *My brother is here*."],
"Minha irmã está em casa.|My sister she is at home.|My sister is at home.","Meu pai é médico.|My father he is a doctor.|My father is a doctor.");
k("pron.obj","pron","c6","pron.he","Me, him, her depois da ação","Veja se a pessoa vem antes ou depois da ação.","She|knows|me*",[
"Antes da ação: *I, he, she, we, they*. Depois dela: *me, him, her, us, them*. *She knows me.*",
"Na conversa a gente diz “eu ajudo ele”, e “ele” não muda. Em inglês muda: *he* vira *him* depois da ação. *I help him.* “Ela me conhece” é *She knows me*.",
"Pense em um jogo de bola. Quem chuta vem antes: *I*. Quem recebe vem depois: *me*. *I help him, he helps me.*"],
"Ela me conhece.|She knows I.|She knows me.","Eu o ajudo.|I help he.|I help him.","Eles nos chamam.|They call we.|They call us.");
k("pron.se","pron","c11","pron.obj","O “se” e o “me” que somem","Veja se o “me” do português está sobrando.","I|feel*|well",[
"Muitas ações que levam “se” ou “me” em português não levam nada em inglês: *I feel well*.",
"Sentir-se, lembrar-se, esquecer-se, mexer-se: o inglês usa só a ação. *I feel*, *I remember*, *I forget*.",
"Quem sente é a própria pessoa, e isso todo mundo já sabe. O inglês não repete: *She felt sick*."],
"Eu não me sinto bem.|I don’t feel me well.|I don’t feel well.","Eu não me lembro.|I don’t remember me.|I don’t remember.");

/* ---------- um ou mais de um ---------- */
k("plur.s","plur","c1","","Mais de um leva -s","Veja se há mais de um.","We are|friends*",[
"Mais de um quase sempre leva *-s* no fim: *a boy*, *the boys*. Poucas palavras fogem disso.",
"“Os meninos altos” marca o plural em três palavras. O inglês marca em uma: *the tall boys*. *The* e *tall* não mudam.",
"Uma menina na foto: *a girl*. Várias: *girls*. O *-s* conta a quem ouve que há mais de uma."],
"Nós somos amigos.|We are friend.|We are friends.","Eles são médicos.|They are doctor.|They are doctors.");
k("plur.adj","plur","c1","order.adj","O jeito nunca ganha -s","Olhe a palavra que diz como a pessoa é.","tall*|boys",[
"A palavra que diz como a pessoa é não muda: *a tall boy*, *tall boys*. Só *boys* ganha *-s*.",
"“Meninos altos” tem dois “s”. Em inglês, um só, no fim: *tall boys*.",
"Há um *-s* só para cada par, e quem fica com ele é a pessoa ou a coisa: *strong drivers*, *happy girls*."],
"Eles são meninos altos.|They are talls boys.|They are tall boys.","Elas são meninas felizes.|They are happys girls.|They are happy girls.");
k("plur.this","plur","c2","be.n","This, these, that, those","Pergunte: é um ou são vários? Perto ou longe?","These*|books|are new",[
"Um só: *this* (perto) e *that* (longe). Vários: *these* (perto) e *those* (longe).",
"“Este livro”, ou “esse livro aqui”, é *this book*. “Estes livros”, ou “esses aqui”, é *these books*. “Aquele” e “aqueles”: *that book*, *those books*.",
"Um livro na sua mão: *this book*. Vários na sua mão: *these books*. Um livro na outra mesa: *that book*. Vários lá: *those books*."],
"Estes livros são novos.|This books are new.|These books are new.","Aquelas janelas são grandes.|That windows are big.|Those windows are big.","Esta porta é velha.|These door is old.|This door is old.");
k("plur.irr","plur","c1","","Man vira men","Veja se a palavra muda por dentro.","the men*|are tall",[
"*Man* e *woman* mudam por dentro e não levam *-s*: *men*, *women*.",
"“Homem” vira “homens”, com “s”. Em inglês, a letra do meio muda: *man*, *men*. *Woman*, *women*. *Mans* não existe.",
"Um homem na porta: *the man*. Entram outros dois: *the men*. O *a* virou *e*, e mais nada mudou."],
"Os homens são altos.|The mans are tall.|The men are tall.","As mulheres estão aqui.|The womans are here.|The women are here.");
k("plur.irr2","plur","c9","plur.irr","People e children já são vários","Veja se a palavra já fala de vários.","The children*|are|here",[
"*Children* e *people* já são plural. Não levam *-s*, e pedem *are*: *The children are here*.",
"“O pessoal está aqui” fala de um só em português. *People* são vários e pedem *are*: *The people are here*.",
"Uma criança: *a child*. Várias: *children*. Uma pessoa: *a man* ou *a woman*. Várias: *people*. O *-s* não entra em nenhuma."],
"As crianças estão aqui.|The childrens are here.|The children are here.","Tem muitas pessoas aqui.|There are many peoples here.|There are many people here.");
k("plur.every","plur","c5","plur.s","Every pede um só","Olhe a palavra depois de every.","every|morning*",[
"Depois de *every* vem um só, sem *-s*: *every day*, *every morning*.",
"“Todos os dias” é plural em português. Em inglês, pense em “cada dia”: *every day*.",
"*Every* olha os dias um por um no calendário: este domingo, e este, e este. Por isso é um só: *every Sunday*."],
"Eu trabalho todos os dias.|I work every days.|I work every day.","Nós andamos todas as manhãs.|We walk every mornings.|We walk every morning.");
k("plur.count","plur","c5","plur.s","O que não se conta","Veja se é algo como água, café ou pão.","I eat|bread*",[
"*Water*, *bread* e *coffee* não se contam em inglês: ficam sem *-s*. *I eat bread.*",
"“Os pães” tem plural em português. O inglês trata pão como trata água: *bread*, sem *-s*. Lição de casa, dinheiro e móveis fazem igual.",
"Dá para contar nos dedos? *Two books*. É um monte só, como areia? Sem *-s*: *water*, *long hair*."],
"Eu como pão.|I eat breads.|I eat bread.","Ela bebe água.|She drinks waters.|She drinks water.");
k("plur.much","plur","1","plur.count","Much ou many","Pergunte: dá para contar um por um?","How|many*|people?",[
"Dá para contar? *Many*: *many people*. Não dá? *Much*: *much noise*. “Quanto custa?” é sempre *How much*.",
"“Quantos” e “quanto” quase resolvem: quantos = *how many*, quanto = *how much*. *How many rooms? How much noise?*",
"Pense em moedas e em areia. O que se conta como moeda é *many*. O que se mede como areia é *much*."],
"Quantas pessoas moram aqui?|How much people live here?|How many people live here?","Não há muito barulho.|There is not many noise.|There is not much noise.");

/* ---------- ordem ---------- */
k("order.adj","order","c1","","O jeito vem antes","Olhe a ordem das duas palavras.","a|tall*|man",[
"A palavra que diz como a pessoa é vem antes dela: *a tall man*, *a good friend*.",
"“Homem alto” fica ao contrário em inglês, como “alto homem”: *tall man*.",
"Pense em tinta e parede: primeiro a cor, depois a coisa. *Happy*… *girl*. Quem ouve já sabe como ela é antes de saber quem é."],
"Ele é um homem alto.|He is a man tall.|He is a tall man.","Ela é uma boa amiga.|She is a friend good.|She is a good friend.");
k("order.very","order","c1","","Very vem antes","Olhe onde está o very.","The girl is|very*|happy",[
"*Very* vem antes da palavra que ele aumenta: *very tall*, *very happy*.",
"“Muito alto” tem a mesma ordem nas duas línguas: muito = *very*, alto = *tall*. Aqui é só seguir o português.",
"Pense no volume do rádio. Primeiro você aumenta, depois vem o som: *very*… *happy*."],
"O professor está muito feliz.|The teacher is happy very.|The teacher is very happy.","Ela é muito alta.|She is tall very.|She is very tall.");
k("order.two","order","c3","order.adj","A palavra principal vem no fim","Pergunte: é um tipo de quê?","the|bus|driver*",[
"Quando duas palavras formam uma coisa só, a principal fica no fim: *bus driver*, *kitchen window*.",
"“Motorista de ônibus” começa pelo motorista. O inglês começa pelo ônibus, e o “de” some: *bus driver*.",
"Pergunte: é um tipo de quê? *Bus driver* é um tipo de *driver*, então *driver* fecha. *Kitchen window* é um tipo de *window*."],
"O motorista de ônibus é velho.|The driver bus is old.|The bus driver is old.","A janela da cozinha é nova.|The window kitchen is new.|The kitchen window is new.");
k("order.freq","order","c6","order.gen","Always e never têm lugar certo","Olhe onde está always ou never.","She|always*|pays",[
"*Always* e *never* vêm antes da ação: *I always drink tea*. Com *am, is, are*, vêm depois: *she is always happy*.",
"“Ela paga sempre”, “ela sempre paga”: o português deixa escolher. O inglês não: *She always pays*.",
"Pense em uma fila: a pessoa, *always*, a ação. *He*, *never*, *calls*. Ninguém troca de lugar."],
"Ela sempre paga.|She pays always.|She always pays.","Eu nunca como carne.|I eat never meat.|I never eat meat.");
k("order.gen","order","c1","","A ordem da frase","Olhe a ordem: quem, depois o resto.","She*|is|at home|today",[
"Primeiro a pessoa, depois *is*, e só então o resto: *She is at home today*. Só o dia também pode abrir a frase: *Today she is at home*.",
"O português deixa mudar a ordem: “ela hoje está em casa”, “ela está hoje em casa”. O inglês quase não deixa: pessoa, *is*, lugar, dia.",
"Monte como um trem. A pessoa é a locomotiva e vai na frente: *Hugo*, *is*, *at work*, *today*."],
"Ela está em casa hoje.|She is today at home.|She is at home today.","Hoje eu estou no trabalho.|I today am at work.|I am at work today.");

/* ---------- a ação com he e she ---------- */
k("s3.has","s3","c4","be.pro","Have ou has","Olhe quem tem.","She|has*|a dog",[
"*I, you, we, they* pedem *have*. *He*, *she* ou um só, seja pessoa, bicho ou coisa, pede *has*: *She has a dog*.",
"“Tenho, tem, temos, têm”: o português muda quase sempre. O inglês troca uma vez só: *have* vira *has* com *he* e *she*.",
"Troque o nome por *he* ou *she*. Coube? Então é *has*: *my brother* é *he*, e *he has a car*."],
"Ela tem um cachorro.|She have a dog.|She has a dog.","Meu irmão tem um carro.|My brother have a car.|My brother has a car.","Eles têm duas filhas.|They has two daughters.|They have two daughters.");
k("s3.s","s3","c5","s3.has","O -s de he e she","Olhe quem faz a ação: é um só?","She|works*|here",[
"Com *he*, *she* ou um só, seja pessoa, bicho ou coisa, a ação ganha *-s*: *she works*, *the cat sleeps*.",
"O português muda a ação com quase toda pessoa: moro, mora, moram. O inglês só muda com *he* e *she*, e é só um *-s*: *she lives*.",
"O *-s* é o crachá de *he* e *she*: *he works*, *she works*. Grupo não usa crachá: *they work*. Eu e você também não usamos."],
"Ela trabalha aqui.|She work here.|She works here.","Meu pai bebe café.|My father drink coffee.|My father drinks coffee.","O gato dorme na cama.|The cat sleep on the bed.|The cat sleeps on the bed.");
k("s3.no","s3","c5","s3.s","I e they, sem -s","Olhe quem faz a ação: é I, you ou um grupo?","The boys|play*|here",[
"Com *I, you, we, they* e com grupos, a ação fica sem *-s*: *I work*, *the boys play*.",
"O *-s* da ação não é plural. “Os meninos brincam” é *The boys play*: quem mostra que são vários é *boys*.",
"Entre o nome e a ação há um *-s* só: *the boys play*, *the boy plays*. Com *I*, *you*, *we* e *they* não há nenhum: *I work*, *they work*."],
"Eu trabalho aqui.|I works here.|I work here.","Os meninos jogam na escola.|The boys plays at school.|The boys play at school.");
k("s3.does","s3","c6","s3.has","Does com he e she","Olhe a pessoa: é he, she ou uma só?","She|does not*|like meat",[
"Com *he*, *she* ou um só (pessoa, bicho ou coisa), *do* vira *does*: *Does she like tea?*, *he does not know*.",
"“Ele não sabe” e “eles não sabem” têm o mesmo “não”. O inglês muda: *he does not know*, *they do not know*.",
"O *-s* é um só. Se *does* já ficou com ele, a ação vai sem: *Does he work?*, e não *Does he works?*"],
"Ela não gosta de carne.|She don’t like meat.|She doesn’t like meat.","Ele mora aqui?|Do he live here?|Does he live here?");

/* ---------- can, should, to, -ing ---------- */
k("modal.can","modal","c8","","Can e a ação simples","Olhe a palavra logo depois de can.","She|can|swim*",[
"Depois de *can*, a ação vem logo e vem simples, sem *to* e sem *-s*: *She can swim*.",
"“Ela sabe nadar” e “ela pode nadar” são ditas do mesmo jeito: *She can swim*. Para “saber fazer”, use *can*. *Know* sozinho não serve.",
"*Can* e a ação andam de mãos dadas. Não cabe *to* no meio: *can open*, *can fly*. E *can* é igual para todo mundo."],
"Ela sabe nadar.|She can to swim.|She can swim.","Ele não sabe cantar.|He can’t sings.|He can’t sing.","Os pássaros sabem voar.|Birds know to fly.|Birds can fly.");
k("modal","modal","1","modal.can","Verbo puro depois de should e will","Olhe a palavra logo depois de should, must ou will.","You|should|call*",[
"Depois de *should*, *must*, *might*, *will* e *would*, o verbo vem puro: sem *to*, sem *-s* e sem *-ing*. *You should call.*",
"“Você deveria ligar”: em português também não há nada entre os dois. Nada de “deveria para ligar”: *You should call*.",
"*Should*, *will* e *must* mudam o sentido do verbo, mas não mexem nele: *go*, *should go*, *will go*, *must go*."],
"Você deveria ligar.|You should to call.|You should call.","Ela vai ajudar.|She will helps.|She will help.");
k("ing","ing","c9","be.miss","Está acontecendo: is e -ing","Procure as duas partes: is e -ing.","She|is*|cooking*",[
"O que acontece agora tem duas partes: *am, is* ou *are*, e a ação com *-ing*. *She is cooking.*",
"“Está chovendo” também tem duas partes: está = *is*, chovendo = *raining*. *It is raining.*",
"Imagine que você narra um vídeo: *He is running. The dog is sitting. They are laughing.* As duas partes estão em todas as frases."],
"Ela está cozinhando.|She is cook.|She is cooking.","Eu estou trabalhando.|I working.|I am working.","Eles estão rindo.|They laughing.|They are laughing.");
k("ing.n","ing","2","ing","Verbo com -ing depois de stop","Olhe o verbo que vem depois.","He stopped|working*",[
"Depois de *stop*, e de palavrinhas como *without* e *of*, o verbo vai com *-ing*: *He stopped working*.",
"“Parou de trabalhar”: o “de” e o verbo viram uma palavra só, *working*. *He stopped to work* seria “ele parou para trabalhar”.",
"O *-ing* transforma a ação em uma coisa. Dá para parar essa coisa: *stop talking*. Dá para sair sem ela: *without paying*."],
"Ele parou de trabalhar.|He stopped to work.|He stopped working.","Ela saiu sem pagar.|She left without pay.|She left without paying.");
k("to","to","c12","","To entre duas ações","Olhe entre as duas ações.","I want|to*|eat",[
"Depois de *want*, *need* e *try*, a segunda ação leva *to* antes: *I want to eat*, *I need to go*.",
"“Quero comer” não tem nada no meio. O inglês põe *to*: *I want to eat*. É o contrário do “gosto de”, que perde o “de”.",
"*Want* e *eat* são dois vagões. O engate entre eles é *to*: *want to eat*, *try to sleep*. Já *can* anda sem engate: *I can swim*."],
"Eu quero comer.|I want eat.|I want to eat.","Nós precisamos ir.|We need go.|We need to go.","Ela está tentando dormir.|She is trying sleep.|She is trying to sleep.");
k("to.base","to","2","to","Depois de to, verbo puro","Olhe o verbo logo depois de to.","We had|to|sell*",[
"Depois de *to*, o verbo volta à forma pura: *I had to go*, *she wants to buy it*.",
"“Tivemos que vender”: só “tivemos” está no passado. Em inglês também: *We had to sell*, e não *to sold*.",
"O tempo da frase já apareceu antes, em *had* ou *wanted*. Quando chega o *to*, o verbo descansa: *had to work*."],
"Eu tive que ir.|I had to went.|I had to go.","Ela queria comprar.|She wanted to bought.|She wanted to buy.");
k("let","to","8","modal","Let’s sem to","Olhe a palavra logo depois de let’s.","Let’s|go*|home",[
"Depois de *let’s*, o verbo vem puro, sem *to*: *Let’s go home*.",
"“Vamos para casa” e “vamos comer” começam com *let’s* quando são um convite. Depois dele, direto o verbo: *Let’s eat*.",
"*Let’s* é da turma de *can* e *should*, que não gosta de *to*: *Let’s go. Let’s relax.*"],
"Vamos para casa.|Let’s to go home.|Let’s go home.","Vamos relaxar.|Let’s to relax.|Let’s relax.");
k("howto","to","5","to","Saber fazer: know how to","Olhe o que vem depois de know.","I know|how to*|cook",[
"Saber fazer algo é *know how to* e o verbo: *I know how to cook*. *Can* também serve: *I can cook*.",
"“Sei cozinhar” tem duas palavras. O inglês diz “sei como cozinhar”: *I know how to cook*. O *how* não pode faltar.",
"*Know* sozinho é para informação: *I know his name*. Para uma coisa que as mãos aprenderam a fazer, *know how to*."],
"Eu sei cozinhar.|I know cook.|I know how to cook.","Ele sabe consertar carros.|He knows fix cars.|He knows how to fix cars.");
k("goingto","goingto","c12","ing","Vou fazer: going to","Procure as três peças: am, going to e a ação.","I|am*|going to*|travel",[
"“Vou viajar” tem três peças: *am, is* ou *are*, *going to* e a ação simples. *I am going to travel.*",
"O “vou” do português é uma palavra só. Em inglês ele vira três: *am going to*. *I am going to travel tomorrow.*",
"Pense em uma mala já pronta: o plano existe. *She is going to travel. We are going to travel.* Trocou a pessoa, só a primeira peça muda."],
"Eu vou viajar.|I going to travel.|I am going to travel.","Ela vai cozinhar.|She is going cook.|She is going to cook.");

/* ---------- o que já passou ---------- */
k("tense.ed","tense","c10","be.was","O -ed do que já passou","Procure a pista de tempo: ontem, semana passada.","We|played*|yesterday",[
"Já passou? A maioria das ações ganha *-ed*, igual para todo mundo: *I worked*, *she worked*. Algumas têm forma própria.",
"“Trabalhei, trabalhou, trabalhamos”: o português muda com a pessoa. O inglês tem uma forma só: *worked*.",
"Viu *yesterday* ou *last week*? É um aviso de que a ação ficou para trás: *We played soccer yesterday*."],
"Eu trabalhei ontem.|I work yesterday.|I worked yesterday.","Ela chegou sozinha.|She arrive alone.|She arrived alone.");
k("tense.irr","tense","c11","tense.ed","O passado que muda inteiro","Pense na forma de ontem dessa ação.","go|went*",[
"Algumas ações não usam *-ed*: mudam inteiras. *Go* vira *went*, *take* vira *took*, *make* vira *made*.",
"O português também tem isso: “eu vou” vira “eu fui”. Ninguém segue a regra comum ali. Em inglês, *go* vira *went*, e *goed* não existe.",
"Aprenda em pares, como uma foto de hoje e outra de ontem: *come*, *came*. *Give*, *gave*. *Get*, *got*."],
"Nós fomos ao hospital.|We goed to the hospital.|We went to the hospital.","Eles pegaram o trem.|They taked the train.|They took the train.","Ela veio sozinha.|She come alone.|She came alone.");
k("tense.aff","tense","c10","tense.ed","Sem did na frase comum","Veja se a frase é pergunta, se diz não, ou se é comum.","They|arrived*|early",[
"*Did* só entra para perguntar ou para dizer não. Na frase comum, a ação vai sozinha: *They arrived early*.",
"“Eles chegaram” são duas palavras. Em inglês também: *They arrived*. Não ponha *did* no meio.",
"*Did* é um ajudante que trabalha em dois casos: pergunta e *not*. Na frase comum ele está de folga: *I worked yesterday*."],
"Eles chegaram cedo.|They did arrived early.|They arrived early.","Eu perguntei o nome dele.|I did asked his name.|I asked his name.");
k("did","did","c10","tense.ed","Depois de did, a ação simples","Olhe a ação que vem depois de did.","Did you|finish*|the test?",[
"*Did* já mostra que passou. A ação volta à forma simples: *Did you finish?*, *I did not finish*.",
"“Você terminou?” mostra o passado na ação. Em inglês ele já apareceu em *did*, então a ação perde o *-ed*: *Did you finish?*",
"O passado é um chapéu só. Se *did* está com ele, a ação vai sem: *Did they arrive?*, e não *Did they arrived?*"],
"Você terminou a prova?|Did you finished the test?|Did you finish the test?","Ela não me ligou.|She did not called me.|She did not call me.");
k("cont","cont","c10","ing","Estava fazendo","Procure as duas partes: was e -ing.","I|was*|sleeping*|when you arrived",[
"O que estava acontecendo usa *was* ou *were* e a ação com *-ing*: *I was sleeping*.",
"“Estava dormindo” tem duas partes: estava = *was*, dormindo = *sleeping*. Só o *am* ou *is* de hoje virou *was*.",
"Pense em um vídeo de ontem, no meio da cena: *She was cooking. They were talking.* A ação ainda não tinha acabado."],
"Eu estava dormindo.|I was sleep.|I was sleeping.","Eles estavam falando.|They were talk.|They were talking.");

/* ---------- Seguinte 1: juntar ideias ---------- */
k("relwhat","relwhat","1","","That ou what","Troque o “que” por “o qual” e veja se cabe.","the man|who*|called",[
"Para dizer qual pessoa ou coisa é, use *who* ou *that*. *What* quer dizer “aquilo que”: *I know what you said*.",
"O “que” do português faz os dois serviços. Se couber “o qual”, é *who* ou *that*. Se couber “aquilo que”, é *what*.",
"*What* anda sozinho, sem ninguém antes. Se logo antes está a pessoa ou a coisa, como em *the man*, ele não entra: *the man who called*."],
"O homem que ligou é meu vizinho.|The man what called is my neighbor.|The man who called is my neighbor.","Eu não ouvi o que você disse.|I did not hear that you said.|I did not hear what you said.");
k("reldouble","reldouble","1","relwhat","Pessoa ou coisa repetida","Veja se a coisa apareceu duas vezes.","the tool|that|I borrowed*",[
"*Who* e *that* já ocupam o lugar de *he*, *she*, *it* ou *them*. Não use os dois: *the tool that I borrowed*.",
"“A ferramenta que eu peguei” não diz “que eu peguei ela”. Em inglês também não: *the tool that I borrowed*, e para aí.",
"Há uma cadeira só. Se *that* já sentou no lugar da ferramenta, *it* não cabe mais."],
"A ferramenta que eu peguei emprestada é nova.|The tool that I borrowed it is new.|The tool that I borrowed is new.","A mulher que é médica ligou.|The woman who she is a doctor called.|The woman who is a doctor called.");
k("relwho","relwho","1","relwhat","Who para gente, which para coisa","Pergunte: é pessoa ou é coisa?","the truck|that*|broke down",[
"*Who* é só para pessoas. *Which* é só para coisas. *That* serve para os dois.",
"O “que” do português serve para gente e para coisa. O inglês separa: *the man who*, *the truck which*. Na dúvida, *that* serve aqui.",
"*Who* é a mesma palavra que pergunta “quem?”. Ninguém pergunta “quem?” para um caminhão: *the truck that broke down*."],
"O caminhão que quebrou é novo.|The truck who broke down is new.|The truck that broke down is new.","A enfermeira que me ligou é gentil.|The nurse which called me is kind.|The nurse who called me is kind.");
k("relmiss","relmiss","1","relwhat","Faltou who ou that","Olhe a palavra seguinte: é um verbo?","the man|who*|lives downstairs",[
"Se logo depois vem o verbo, *who* ou *that* tem que aparecer: *the man who lives downstairs*.",
"“O homem que mora embaixo”: ninguém tira esse “que” em português. Em inglês, ele também fica quando o verbo vem logo depois.",
"Olhe a palavra seguinte. É *I*, *you*, *the owner*? O *that* pode sair. É *lives*, *broke*, *is*? Ele não sai."],
"O homem que mora embaixo é encanador.|The man lives downstairs is a plumber.|The man who lives downstairs is a plumber.","O cano que quebrou é velho.|The pipe broke is old.|The pipe that broke is old.");
k("relwhere","relwhere","1","relwhat","Where ou that para lugar","Pergunte: cabe “em que” ou só cabe “que”?","the building|where*|I work",[
"*Where* é o lugar em que alguém está ou faz algo: *the building where I work*. Se não cabe “em que”, use *that*: *the building that has an elevator*.",
"Teste no português. Cabe “em que”? *Where*. Só cabe “que”? *That*: “o prédio que tem elevador”, *the building that has an elevator*.",
"Imagine a cena. Há uma pessoa dentro do lugar, fazendo algo? *Where*. O lugar está sozinho na frase? *That*."],
"O prédio que tem elevador é novo.|The building where has an elevator is new.|The building that has an elevator is new.","Esta é a rua onde ela mora.|This is the street that she lives.|This is the street where she lives.");
k("perf","perf","1","tense.irr","Have com a terceira forma","Procure as duas peças: have e a terceira forma.","She|has*|lived*|here for two years",[
"Para ligar o passado ao presente, use *have* ou *has* e a terceira forma, a de “morado” e “assinado”: *She has lived here for two years*.",
"“Ela mora aqui há dois anos” fica no presente em português. O inglês pede duas peças: *has lived*.",
"Pense em um elástico esticado de antes até agora: *I have signed it*, e está assinado. Se há data, como *yesterday*, o elástico solta: *I signed it yesterday*."],
"Ela mora aqui há dois anos.|She lives here for two years.|She has lived here for two years.","Eu já assinei o contrato.|I already have sign the contract.|I have already signed the contract.");
k("iff","iff","1","","Depois de if, sem will","Olhe o verbo do lado do if.","If|it rains*|, I will stay home",[
"No lado do *if*, o verbo fica no presente. O *will* vai no outro lado: *If it rains, I will stay home*.",
"“Se chover” não é “se vai chover”. O inglês também evita o futuro ali: *if it rains*, e nunca *if it will rain*. Com *when*, igual.",
"Divida a frase em duas caixas. Na caixa do *if*, o presente. Na outra caixa, o *will*. Ele nunca entra na primeira."],
"Se chover, eu vou ficar em casa.|If it will rain, I will stay home.|If it rains, I will stay home.","Se ele ligar, eu vou te contar.|If he will call, I will tell you.|If he calls, I will tell you.");
k("comp","comp","1","","Mais… do que","Olhe o fim da palavra e o que vem depois.","heavier*|than*|mine",[
"Palavra curta ganha *-er*, palavra longa usa *more*. “Do que” é *than*: *heavier than yours*, *more expensive than mine*.",
"O “mais” do português serve para tudo. O inglês escolhe: *cheaper* ou *more expensive*. Nunca *more cheaper*. Só “melhor” e “pior” têm palavra própria.",
"Imagine uma balança com dois pratos, e *than* no meio: *my box*, *than*, *your box*. *My box is heavier than your box.*"],
"Esta caixa é mais pesada do que a minha.|This box is more heavy than mine.|This box is heavier than mine.","O seu apartamento é mais barato que o meu.|Your apartment is cheaper that mine.|Your apartment is cheaper than mine.");

/* ---------- Seguinte 2, 3 e 4 ---------- */
k("whenw","whenw","2","cont","When ou while","Pergunte: qual ação é comprida e qual é rápida?","I was driving|when*|you called",[
"*While* vem antes da ação longa: *while I was driving*. *When* vem antes da ação curta: *when you called*.",
"“Quando” e “enquanto” ajudam: quando = *when*, enquanto = *while*. *During* é “durante” e só vai antes de um nome: *during the storm*.",
"Desenhe uma linha e um ponto. A linha é o que estava acontecendo, e *while* abre a linha. O ponto é o que aconteceu, e *when* marca o ponto."],
"Eu estava dirigindo quando o pneu furou.|I was driving while the tire went flat.|I was driving when the tire went flat.","Enquanto eu estava dormindo, você ligou.|During I was sleeping, you called.|While I was sleeping, you called.");
k("state","state","2","cont","Know, want e need sem -ing","Pergunte: dá para filmar essa ação?","I|knew*|the answer",[
"*Know*, *want*, *need* e *like* não falam de ação em andamento. Ficam sem *-ing*: *I knew*, *I wanted*.",
"“Eu estava querendo” é comum no português. Em inglês, só *I wanted*. “Eu sabia” é *I knew*, e nunca *I was knowing*.",
"Dá para filmar alguém dirigindo. Não dá para filmar alguém sabendo. O que a câmera não vê fica sem *-ing*."],
"Eu sabia a resposta.|I was knowing the answer.|I knew the answer.","Ela queria ajuda.|She was wanting help.|She wanted help.");
k("usedto","usedto","3","tense.irr","Used to para o que acabou","Pergunte: isso ainda acontece hoje?","I|used to*|live here",[
"Costume ou situação antiga usa *used to* e o verbo puro: *I used to live here*. Hoje já não é assim.",
"“Eu morava”, “eu trabalhava”: quando é costume ou situação antiga, use *used to*. Costume de hoje é outra palavra: *I usually walk*.",
"Pense em uma foto antiga. *I used to have a bicycle.* Hoje a bicicleta não existe mais, só a foto."],
"Eu morava aqui.|I use to live here.|I used to live here.","Ela trabalhava à noite.|She used to working at night.|She used to work at night.");
k("didused","didused","3","usedto","Did e use to","Veja se já há um did na frase.","Did you|use to*|live here?",[
"Com *did*, o *d* de *used* sai: *Did you use to live here?*, *I did not use to like it*.",
"“Você morava aqui?” não muda em português. Em inglês entra *did*, e só ele mostra o passado: *Did you use to live here?*",
"O passado é um chapéu só. *Did* está com ele, então *used* tira o *d* e vira *use*."],
"Você morava aqui?|Did you used to live here?|Did you use to live here?","Eu não gostava de café.|I did not used to like coffee.|I did not use to like coffee.");
k("therebe","therebe","3","usedto","Havia: there used to be","Veja se “tinha” quer dizer “existia”.","There|used to be*|a river here",[
"O que existia e não existe mais: *There used to be a river here*.",
"“Tinha um rio aqui” não fala de dono, fala de existir. Existir é *there* com *be*. *Have* fica para quem é dono.",
"Você volta à rua onde cresceu e mostra a um amigo: *There used to be a school here. There used to be more trees.*"],
"Havia um rio aqui.|It used to have a river here.|There used to be a river here.","Havia uma escola nesta rua.|Used to have a school on this street.|There used to be a school on this street.");
k("shouldhave","shouldhave","4","modal","Deveria ter feito","Procure as três peças: should, have e a terceira forma.","I|should have*|called*",[
"Arrependimento usa *should have* e a terceira forma: *I should have called*. O *have* não muda.",
"São três peças na mesma ordem do português: deveria = *should*, ter = *have*, ligado = *called*.",
"Você perdeu o ônibus e pensa no que não fez: *I should have left earlier*. Na fala parece *should of*, mas se escreve *should have*."],
"Eu deveria ter ligado.|I should had called.|I should have called.","Você deveria ter ido.|You should have go.|You should have gone.");
k("ache","ache","4","s3.has","Estar com dor é have","Olhe o verbo antes da dor.","I|have*|a headache",[
"Dor de cabeça, febre e tosse a gente tem, em inglês: *I have a headache*, *she has a fever*.",
"Com dor e doença, troque “estou com” por “tenho uma”: “estou com febre” vira “tenho uma febre”, *I have a fever*. O *a* não pode faltar.",
"Imagine a febre como uma coisa que a pessoa carrega na mão até melhorar: *He has a fever. She has a cough.*"],
"Eu estou com dor de cabeça.|I am with headache.|I have a headache.","Ela está com febre.|She is with fever.|She has a fever.");

/* ---------- Seguinte 5 a 8 ---------- */
k("perfever","perfever","5","perf","Já e nunca na vida","Veja se há data: sem data, é have.","Have you|ever*|eaten fish?",[
"Experiência sem data usa *have* com *ever* ou *never*: *Have you ever eaten fish?*, *I have never tried it*.",
"Troque “já” por “alguma vez na vida”. Coube? É *ever*. *Already* é outro “já”, o de “mais cedo do que eu esperava”.",
"Pense em um álbum com tudo o que você já fez na vida, sem datas. *Have you ever…?* pergunta se a foto está no álbum."],
"Você já comeu peixe?|Did you already eat fish?|Have you ever eaten fish?","Eu nunca provei este prato.|I have never taste this dish.|I have never tasted this dish.");
k("beengone","beengone","5","perf","Been ou gone","Pergunte: a pessoa já voltou?","I have|been to*|Japan",[
"Foi e voltou: *been to*. Foi e ainda está lá: *gone to*.",
"O português diz “foi” nos dois casos. O inglês mostra se a pessoa voltou: *She has been to Japan* (voltou), *she has gone to Japan* (está lá).",
"Olhe em volta. A pessoa está aqui contando a viagem? *Been*. A cadeira dela está vazia? *Gone*."],
"Eu já fui ao Japão duas vezes.|I have gone to Japan twice.|I have been to Japan twice.","Ela não está aqui, foi ao banco.|She is not here, she has been to the bank.|She is not here, she has gone to the bank.");
k("perfnow","perfnow","6","perf","Começou antes e continua","Pergunte: isso ainda vale hoje?","I|have lived*|here for two years",[
"O que começou antes e ainda vale usa *have* e a terceira forma: *I have lived here for two years*.",
"“Moro aqui há dois anos” está no presente em português. O inglês pensa “tenho morado”: *I have lived here for two years*.",
"Desenhe uma linha que começa no passado e chega até hoje: *have worked*. Se a linha parou antes, é só *worked*."],
"Eu moro aqui há dois anos.|I live here for two years.|I have lived here for two years.","Ela trabalha aqui desde janeiro.|She works here since January.|She has worked here since January.");
k("forsince","forsince","6","perfnow","For, since e ago","Pergunte: é uma quantidade ou um começo?","for*|two years",[
"*For* e quanto tempo: *for two years*. *Since* e quando começou: *since January*. *Ago* vem no fim: *two years ago*.",
"O “há” do português se divide em dois. “Moro há dois anos” é *for two years*. “Mudei há dois anos” é *two years ago*.",
"Dá para marcar o dia no calendário? *Since*. É uma quantidade, como uma pilha de dias? *For*. Você conta para trás a partir de hoje? *Ago*."],
"Eu trabalho aqui há dois anos.|I have worked here since two years.|I have worked here for two years.","Ela trabalha aqui desde janeiro.|She has worked here for January.|She has worked here since January.");
k("superl","superl","7","comp","O mais de todos","Pergunte: compara dois ou é o campeão?","the*|cheapest*|store",[
"“O mais” de todos é *the* com *-est*, ou *the most* antes de palavra longa: *the cheapest*, *the most useful*.",
"“Mais barato” e “o mais barato” quase não mudam no português. Em inglês mudam: *cheaper* e *the cheapest*.",
"Pense em uma corrida. Entre dois, *faster*. Quem chega na frente de todos é *the fastest*. Especiais: *the best*, *the worst*."],
"Esta é a loja mais barata da cidade.|This is the cheaper store in the city.|This is the cheapest store in the city.","É o quarto mais confortável.|It is the comfortablest room.|It is the most comfortable room.");
k("asas","asas","7","comp","Tão… quanto","Veja se há as dos dois lados.","as*|big|as*|mine",[
"“Tão… quanto” é *as* dos dois lados: *as big as mine*. Para negar: *not as big as mine*.",
"O português usa duas palavras diferentes, “tão” e “quanto”. O inglês repete a mesma: *as tall as my father*.",
"São duas portas iguais, com a palavra no meio: *as*, *tall*, *as*. Não entram *so*, *than* nem *like*."],
"Ele é tão alto quanto o meu pai.|He is so tall like my father.|He is as tall as my father.","O meu quarto é tão grande quanto o seu.|My room is as big than yours.|My room is as big as yours.");
k("willnow","willnow","8","modal","Decidi agora: I’ll","Pergunte: a decisão é de agora?","I|will*|help you",[
"Decisão na hora, oferta e promessa usam *will*: *I will help you*, *I will not forget*.",
"“Eu te ajudo”, “eu atendo”: o português usa o presente. O inglês não: *I will help you*. Na fala, *I’ll*.",
"O telefone toca e você resolve naquele segundo: *I’ll get it!* Se o plano já existia antes, é *going to*."],
"Está pesado, eu te ajudo.|It is heavy, I help you.|It is heavy, I will help you.","Eu não vou esquecer.|I don’t forget.|I will not forget.");
k("plan","goingto","8","ing","Plano com dia marcado","Veja se a frase tem o dia do plano.","We|are going*|to the beach|on Saturday",[
"Plano com dia marcado usa *am, is* ou *are* e o verbo com *-ing*: *We are going to the beach on Saturday*.",
"“Vamos à praia no sábado” está no presente em português. O inglês não diz *we go*, diz *we are going*.",
"Abra a sua agenda. O que está escrito lá, com dia e hora, leva *-ing*: *The plumber is coming on Friday*."],
"O encanador vem na sexta.|The plumber comes on Friday.|The plumber is coming on Friday.","Nós vamos à praia no sábado.|We go to the beach on Saturday.|We are going to the beach on Saturday.");

/* ---------- Seguinte 9 a 12 ---------- */
k("cond1","cond1","9","iff","Se… vai: o resultado com will","Olhe o lado que não tem if.","If it rains,|we will stay*|home",[
"*If* e o presente na condição, *will* no resultado: *If it rains, we will stay home*.",
"“Se chover, a gente fica em casa” usa o presente no resultado. O inglês usa *will*: *we will stay home*.",
"São duas caixas. Na do *if* está o que pode acontecer. Na outra está o que vai vir depois, com *will*: *it will grow*."],
"Se chover, a gente fica em casa.|If it rains, we stayed home.|If it rains, we will stay home.","Se você plantar, vai crescer.|If you plant it, it grew.|If you plant it, it will grow.");
k("ifwhen","ifwhen","9","iff","If ou when","Pergunte: isso pode não acontecer?","When*|the summer comes",[
"*If* é talvez: *if it rains*. *When* é certo, só falta a hora: *when the summer comes*.",
"“Se” e “quando” funcionam igual nas duas línguas: se = *if*, quando = *when*. O que muda é o verbo, que fica no presente.",
"O verão sempre chega: *when*. A chuva pode não vir: *if*. Se dá para apostar contra, use *if*."],
"Quando o verão chegar, nós vamos viajar.|If the summer comes, we will travel.|When the summer comes, we will travel.","Se chover, nós vamos ficar.|When it rains, we will stay.|If it rains, we will stay.");
k("cond2","cond2","10","cond1","Se eu tivesse, eu faria","Olhe os dois lados: passado e would.","If I had* money,|I would buy*|a house",[
"Para imaginar: *if* e o passado de um lado, *would* e o verbo do outro. *If I had money, I would buy a house.*",
"O “-sse” vira passado: tivesse = *had*. O “-ria” vira *would*: compraria = *would buy*.",
"Pense em um sonho com duas portas. Na porta do *if* fica o passado: *had*. Na outra fica o *would*. Nunca ponha *would* nas duas."],
"Se eu tivesse dinheiro, compraria uma casa.|If I would have money, I would buy a house.|If I had money, I would buy a house.","Se ela ganhasse na loteria, viajaria.|If she won the lottery, she will travel.|If she won the lottery, she would travel.");
k("ifwere","ifwere","10","cond2","Se eu fosse: if I were","Olhe o verbo logo depois do if.","If I|were*|you",[
"“Se eu fosse” é *if I were*, com todas as pessoas: *if I were you*, *if she were rich*.",
"“Fosse” e “estivesse” são os dois *were* aqui, com qualquer pessoa. *Was* se ouve na conversa e também passa.",
"Guarde a frase pronta para dar conselho: *If I were you, I would wait*. Troque só o conselho no fim."],
"Se eu fosse você, eu esperaria.|If I would be you, I would wait.|If I were you, I would wait.","Se ela fosse rica, ela viajaria.|If she is rich, she would travel.|If she were rich, she would travel.");
k("passive","passive","11","be.was","É feito, foi feito","Procure as duas peças: was e a terceira forma.","It|was*|built*|here",[
"*Be* e a terceira forma põem a coisa na frente: *It is made here*, *it was built here*.",
"Vá peça por peça: foi = *was*, construída = *built*. São sempre duas, e a segunda é a terceira forma.",
"Você olha uma casa antiga e não sabe quem fez. O importante é a casa: *It was built a hundred years ago*."],
"A casa foi construída aqui.|The house was build here.|The house was built here.","O relógio foi roubado.|The clock stolen.|The clock was stolen.");
k("bornbe","bornbe","11","passive","Nascer: be born","Olhe o que vem antes de born.","I|was*|born|here",[
"“Nascer” é *be born*: *I was born here*, *they were born here*. *Born* não anda sozinho: para contar onde alguém nasceu, ponha *was* ou *were* antes.",
"O português diz “nasci”, em uma palavra. O inglês diz “fui nascido”: *I was born*.",
"Decore com a sua história: *I was born in…* e a sua cidade. Para perguntar, troque a ordem: *Where were you born?*"],
"Eu nasci aqui.|I born here.|I was born here.","Onde você nasceu?|Where did you born?|Where were you born?");
k("mustnt","mustnt","12","haveto","Não pode ou não precisa","Pergunte: é proibido ou tanto faz?","You|must not*|smoke here",[
"Proibido é *must not* ou *can’t*. “Não precisa” é *don’t have to*: a pessoa escolhe.",
"“Não deve” e “não tem que” parecem próximos no português. No inglês são opostos: *you must not go* proíbe, *you don’t have to go* libera.",
"Imagine uma placa vermelha na parede: *You must not smoke here*. Agora um bilhete na mesa: *You don’t have to wait*."],
"É de graça, você não precisa pagar.|It is free, you must not pay.|It is free, you don’t have to pay.","É proibido fumar aqui.|You don’t have to smoke here.|You must not smoke here.");
k("mustbe","mustbe","12","modal","Deve ser, talvez, não pode ser","Pergunte: quanta certeza você tem?","She|must be*|tired",[
"Quase certeza que sim: *must be*. Talvez: *might be*. Quase certeza que não: *can’t be*.",
"Você viu as pistas e concluiu “ela deve estar cansada”? É *must be*. Aqui *should be* soaria como “deveria estar”, que é outra ideia.",
"Você é o detetive. As pistas dizem que sim: *He must be the thief*. Podem ser: *he might be*. Não fecham: *he can’t be*."],
"Ela trabalhou o dia todo, deve estar cansada.|She worked all day, she should be tired.|She worked all day, she must be tired.","Talvez ele esteja em casa.|He must be at home.|He might be at home.");
k("haveto","haveto","12","to","Ter que: have to","Procure as três peças: have, to e o verbo.","She|has to*|go",[
"*Have to* funciona como os verbos comuns: *Do I have to go?*, *she has to go*, *I had to go*.",
"“Tenho que ir” tem três peças, e o inglês também: tenho = *have*, que = *to*, ir = *go*.",
"Só a primeira peça muda com a pessoa e com o tempo: *has to go*, *had to go*. As outras duas ficam paradas."],
"Você tem que trabalhar hoje?|Do you must work today?|Do you have to work today?","Ela tem que ir.|She have to go.|She has to go.");

/* ---------- unidades 13 a 22 ---------- */
k("pastperf","pastperf","13","perf","Já tinha feito: had","Procure o had e a terceira forma do verbo.","She|had*|left*|already",[
"O que aconteceu antes de outro momento do passado usa *had* e a terceira forma: *she had left*, *they had eaten*. *Had* serve para todas as pessoas.",
"“Tinha saído” são duas palavras, e o inglês também: tinha = *had*, saído = *left*. “Tem” é *has*, e aqui não entra.",
"Você chega à festa e só encontra pratos vazios. O bolo acabou antes de você chegar: *They had eaten the cake*."],
"Quando eu cheguei, ela já tinha saído.|When I arrived, she has already left.|When I arrived, she had already left.","Eles tinham comido o bolo.|They had ate the cake.|They had eaten the cake.");
k("hadwhen","hadwhen","13","pastperf","O que veio primeiro","Pergunte qual das duas coisas veio antes.","When I arrived,|she had left*",[
"São dois momentos no passado. O mais antigo leva *had*, e o outro fica no passado comum: *When I arrived, she had left*.",
"O português marca igual: “cheguei” é simples, “tinha saído” é o de trás. Copie: *arrived* de um lado, *had left* do outro.",
"Conte a história de trás para a frente. *I was sad* é onde você está. *I had lost my keys* é o motivo, que ficou lá atrás."],
"Quando eu cheguei, ela tinha saído.|When I had arrived, she left.|When I arrived, she had left.","Eu vi que ela tinha saído.|I saw that she leaves.|I saw that she had left.");
k("perfcont","perfcont","14","perf","Está fazendo há um tempo: have been","Começou antes e ainda não parou?","I|have been*|waiting*|for an hour",[
"O que começou antes e ainda não parou usa três peças: *have*, *been* e o verbo com *-ing*. *I have been waiting for an hour.*",
"O português diz “estou esperando há uma hora”, com “estou”. O inglês não aceita *I am* aqui, porque a espera começou antes.",
"Pense em um relógio que ainda está correndo. Você chegou às duas, são três, e continua na fila: *I have been waiting for an hour*."],
"Eu estou esperando há uma hora.|I am waiting for an hour.|I have been waiting for an hour.","Ela está dormindo desde as nove.|She has been sleep since nine.|She has been sleeping since nine.");
k("perfcount","perfcount","14","perfcont","Quantos já fez, sem -ing","Dá para contar quantos? Então é have + terceira forma.","I|have read*|two books",[
"Quando você conta o que já terminou, não use *been* com *-ing*. Use *have* e a terceira forma: *I have read two books*.",
"“Conheço a Nina há dois anos” vira *I have known Nina for two years*. *Know*, *want* e *have* não levam *-ing* nesse caso.",
"Terminou e virou número? *I have written three letters*. Ainda está no meio? *I have been writing letters*."],
"Eu li dois livros este mês.|I have been reading two books this month.|I have read two books this month.","Eu conheço a Nina há dois anos.|I have been knowing Nina for two years.|I have known Nina for two years.");
k("reported","reported","15","tense.irr","Ela disse que…","O verbo volta um passo: is vira was.","She|said|she was*|tired",[
"Para contar o que alguém falou, o verbo volta um passo no tempo. “I am tired” vira *She said she was tired*. *Will* vira *would*.",
"O português também volta um passo: “estou” vira “estava”, “vou” vira “ia”. Copie: estava = *was*, ia = *would*, tinha = *had*.",
"Imagine que você ouviu ontem e conta hoje. O que ela falou já é passado: *She said she lived here*. Se foi um pedido, use *to*: *She told me to wait*."],
"Ela disse que estava cansada.|She said she is tired.|She said she was tired.","Ele me disse para esperar.|He told me wait.|He told me to wait.");
k("askedif","askedif","15","reported","Ela perguntou se, onde…","Pergunta contada não leva did.","She asked|where|I lived*",[
"A pergunta contada fica na ordem comum, sem *do* nem *did*: *She asked where I lived*. “Perguntou se” é *asked if*.",
"“Ela perguntou onde eu morava”: em português a ordem também é a comum, eu + morava. Faça igual: *where I lived*.",
"Olhe o fim da frase. Tem ponto de interrogação? É pergunta: *Where do you live?* Tem ponto final? É só a história: *She asked where I lived.*"],
"Ela me perguntou onde eu morava.|She asked me where did I live.|She asked me where I lived.","Ele perguntou se eu estava pronto.|He asked that I was ready.|He asked if I was ready.");
k("whose","whose","16","relwho","Cujo e de quem: whose","Cujo é uma palavra só: whose.","a friend|whose*|brother|is an artist",[
"“Cujo”, “cuja” e “de quem” são a mesma palavra: *whose*. Depois dela vem o nome, sem *the*: *a friend whose brother is an artist*.",
"No português falado a gente diz “um amigo que o irmão dele…”. Em inglês não dá: “que o irmão dele” vira *whose brother*.",
"Pegue duas frases: *I have a friend. His brother is an artist.* Troque *his* por *whose* e junte: *I have a friend whose brother is an artist.*"],
"Eu tenho um amigo cujo irmão é artista.|I have a friend who his brother is an artist.|I have a friend whose brother is an artist.","De quem é este livro?|Of who is this book?|Whose book is this?");
k("whichcomma","whichcomma","16","relwho","“O que” da frase toda: which","Vírgula e which.","He was late,|which*|was rude",[
"Quando “o que” fala da frase inteira, use vírgula e *which*: *He was late, which was rude.*",
"“O que” tem duas traduções. Em pergunta é *what*: *What did you buy?* Depois da vírgula é *which*: *He called me, which was nice.*",
"Teste: dá para trocar por “e isso”? “Ele chegou tarde, e isso foi feio.” Então é *which*: *He was late, which was rude.*"],
"Ele chegou atrasado, o que foi falta de educação.|He was late, what was rude.|He was late, which was rude.","Ela me ligou, o que foi gentil.|She called me, what was kind.|She called me, which was kind.");
k("prepend","prepend","16","relwho","Com quem, de que: no fim","A palavrinha vai para o fim.","the man|I talked|to*",[
"“Com quem eu falei” vira *I talked to*. A palavrinha *to*, *with* ou *about* fica no fim: *The man I talked to is my boss.*",
"O português põe “com”, “de” e “em” antes de “quem” e “que”. O inglês deixa no lugar onde ela estava: *I work with her*, *the woman I work with*.",
"Monte a frase simples primeiro: *I told you about the movie.* Agora puxe *the movie* para a frente e deixe o resto: *the movie I told you about*."],
"A mulher com quem eu trabalho é médica.|The woman with who I work is a doctor.|The woman I work with is a doctor.","Esta é a música de que eu te falei.|This is the song I told you.|This is the song I told you about.");
k("gerund","gerund","17","ing.n","Verbos que pedem -ing","Enjoy pede -ing.","I|enjoy|cooking*",[
"*Enjoy*, *mind*, *keep*, *suggest*, *finish*, *avoid* e *stop* pedem *-ing* na ação seguinte: *I enjoy cooking*, nunca *enjoy to cook*.",
"Aprenda o par inteiro, como se fosse uma palavra só: *enjoy doing*, *keep doing*, *stop doing*, *avoid doing*.",
"Se a ação é o assunto da frase, ela também leva *-ing*: “Fumar é ruim” vira *Smoking is bad*."],
"Eu gosto de cozinhar.|I enjoy to cook.|I enjoy cooking.","Continue andando.|Keep to walk.|Keep walking.");
k("infin","infin","17","to","Verbos que pedem to","Recusar, esperar, prometer: to.","He refused|to*|help",[
"*Hope*, *expect*, *refuse*, *offer*, *decide*, *promise* e *learn* pedem *to* e o verbo puro: *he refused to help*.",
"São verbos que olham para a frente: a ação ainda vai acontecer. *I hope to see you* fala de um encontro que ainda não aconteceu.",
"Aprenda o par inteiro: *want to do*, *hope to do*, *offer to do*, *decide to do*."],
"Ele se recusou a ajudar.|He refused helping.|He refused to help.","Eu espero ver você.|I hope seeing you.|I hope to see you.");
k("ingprep","ingprep","17","ing.n","Sem dizer, antes de sair: -ing","Palavrinha antes, -ing depois.","without|saying*|goodbye",[
"Depois de *before*, *after*, *without*, *for*, *at*, *of* e *about*, a ação leva *-ing*: *without saying*, *good at cooking*.",
"“Sem dizer”, “antes de sair”, “por ajudar”: o português usa o verbo puro. O inglês põe *-ing* depois da palavrinha.",
"Olhe a palavrinha antes da ação. Se for *for*, *at*, *of* ou *without*, não use *to* nem o verbo puro: *thank you for helping*."],
"Obrigado por ajudar.|Thank you for help.|Thank you for helping.","Ele saiu sem comer.|He left without to eat.|He left without eating.");
k("phrasal","phrasal","18","","Verbos de duas peças","A segunda peça muda o verbo.","Do not|give|up*",[
"Alguns verbos têm duas peças: *give up* é desistir, e *give* sozinho é dar. Sem a segunda peça, a frase diz outra coisa.",
"A palavrinha troca o sentido: *turn up* aumenta, *turn down* abaixa, *turn off* desliga.",
"Guarde as duas peças juntas, como uma palavra só, dentro de uma frase curta: *put on a coat*, *look for my keys*."],
"Não desista!|Do not give!|Do not give up!","Ela cuida do bebê.|She looks for the baby.|She looks after the baby.");
k("phrorder","phrorder","18","phrasal","Turn it off: it no meio","It e them ficam no meio.","Turn|it*|off",[
"*It*, *them*, *me* e *you* ficam entre as duas peças: *turn it off*, *pick me up*.",
"Com nome, a coisa pode ficar no fim: *turn off the light*. Quando ela vira *it*, vai para o meio: *turn it off*.",
"Pense num sanduíche: as duas peças são o pão, e *it* é o recheio. *Throw it away*, *put them on*."],
"A luz está acesa. Apague!|The light is on. Turn off it!|The light is on. Turn it off!","Você pode me buscar?|Can you pick up me?|Can you pick me up?");
k("phrkeep","phrkeep","18","phrasal","Os que não se separam","Look after him, tudo junto.","She|looks after*|him",[
"*Look after*, *look for* e *get off* não se separam. A pessoa ou a coisa vem depois: *she looks after him*.",
"Nestes verbos, a palavrinha olha para o que vem depois dela: *look **for** it*, *get off **the bus***.",
"Para dizer o que acabou, são três peças, sempre juntas: *run out of*. *We ran out of milk*."],
"Ela cuida dele.|She looks him after.|She looks after him.","Nós ficamos sem leite.|We ran out milk.|We ran out of milk.");
k("indirect","indirect","19","askedif","Você sabe onde fica: ordem comum","Pessoa primeiro, verbo depois.","Do you know|where|the bank is*",[
"Depois de *Do you know*, a ordem é comum: *where the bank is*, com o *is* no fim.",
"Só o começo da frase tem cara de pergunta. Por isso o *do* e o *does* de dentro somem: *where she lives*, não *where does she live*.",
"Pense na resposta: *The bank is there.* Troque *there* por *where* e ponha na frente: *where the bank is*."],
"Você sabe onde fica o banco?|Do you know where is the bank?|Do you know where the bank is?","Eu não sei onde ela mora.|I don't know where does she live.|I don't know where she lives.");
k("indif","indif","19","askedif","Você sabe se: if","“Se” é if.","Do you know|if*|it is open",[
"“Você sabe se” é *Do you know if*. Depois do *if*, a ordem é comum: *if it is open*.",
"Uma pergunta de sim ou não só entra dentro de outra com *if*: *Is it open?* vira *Do you know if it is open?*",
"Em português o “se” também não pode faltar: “você sabe se está aberto”. Ponha *if* no mesmo lugar."],
"Você sabe se está aberto?|Do you know is it open?|Do you know if it is open?","Eu não sei se ela vem.|I don't know she is coming.|I don't know if she is coming.");
k("couldyou","couldyou","19","modal","Pedir com educação","Could you e o verbo puro.","Could you|help*|me?",[
"“Você poderia” é *Could you* e o verbo puro, sem *to*: *Could you help me?*",
"Cada começo pede um final: *Could you **help***, *Would you mind **helping***, *I would like **to help***.",
"*Can you* também serve, com amigos. *Could you* é mais gentil, e *Would you mind* é mais gentil ainda."],
"Você poderia me ajudar?|Could you to help me?|Could you help me?","Você se importaria de esperar?|Would you mind to wait?|Would you mind waiting?");
k("muchmany","muchmany","20","plur.much","Quanto e quantos","Dá para contar? Many.","How|much*|money?",[
"Primeiro pergunte: dá para contar? Ovos, pessoas e vezes, sim: *how many eggs*. Leite, tempo e dinheiro, não: *how much time*.",
"Dica do português: se você diz “quantos”, é *many*. Se diz “quanto”, é *much*.",
"Ponha um número na frente: “três cadeiras” funciona, então *many chairs*. “Três dinheiros” não funciona, então *much money*."],
"Quanto dinheiro você tem?|How many money do you have?|How much money do you have?","Tem muita gente aqui.|There are much people here.|There are many people here.");
k("fewlittle","fewlittle","20","plur.much","Poucos, alguns, um pouco","Few conta. Little não conta.","I have|a few*|friends",[
"Com o que se conta: *few* é “poucos” e *a few* é “alguns”. Com o que não se conta: *little* é “pouco” e *a little* é “um pouco de”.",
"O *a* deixa a frase mais alegre: *I have a few friends* é ter alguns. *I have few friends* é ter quase nenhum.",
"São duas perguntas. Dá para contar? Escolha *few* ou *little*. É “alguns” ou “um pouco”? Ponha *a*."],
"Eu tenho alguns amigos aqui.|I have a little friends here.|I have a few friends here.","Tem pouco leite.|There is few milk.|There is little milk.");
k("tooenough","tooenough","20","plur.much","Demais e o bastante","Too antes, enough depois da qualidade.","He is not|old|enough*",[
"*Too* vem antes: *too big*, *too much noise*, *too many people*. *Enough* vem depois da qualidade: *big enough*.",
"Com um nome, *enough* passa para a frente: *enough money*, *enough chairs*. Com qualidade, fica atrás: *old enough*.",
"“Demais” muda de lugar: em português vai no fim, “alto demais”. Em inglês vai no começo: *too loud*."],
"Ele não é alto o bastante.|He is not enough tall.|He is not tall enough.","A sopa está quente demais.|The soup is too much hot.|The soup is too hot.");
k("although","although","21","relwhat","Embora: although","Although de um lado, but nenhum.","Although*|it was late,|we stayed.",[
"*Although* junta duas partes numa frase só e mostra uma surpresa: *Although it was cold, we swam*.",
"Escolha um dos dois: *although* ou *but*. Os dois juntos dizem “embora” e “mas” na mesma frase.",
"Depois de *although* vem sempre alguém e um verbo: *although **it was** cold*. Só *although the cold* não fica em pé."],
"Embora fosse tarde, nós ficamos.|Although it was late, but we stayed.|Although it was late, we stayed.","Embora estivesse frio, eu nadei.|Although the cold, I swam.|Although it was cold, I swam.");
k("however","however","21","although","Porém: however","Ponto, However, vírgula.","It was late.|However,*|we stayed.",[
"*However* começa uma frase nova e leva vírgula: *It was cold. However, we swam*.",
"Olhe a vírgula. *However* tem uma vírgula logo depois. *Although* vai direto para alguém e um verbo.",
"*However* já diz “porém”, então não precisa de *but* do lado."],
"Estava frio. Porém, nós nadamos.|It was cold. Although, we swam.|It was cold. However, we swam.","O filme é longo. Porém, é bom.|The movie is long. But however, it is good.|The movie is long. However, it is good.");
k("sothat","sothat","21","relwhat","Para que: so that","So that mais uma frase inteira.","Speak slowly|so that*|I can understand.",[
"“Para que” é *so that*, e depois vem alguém e um verbo: *so that **I can** hear*.",
"Olhe o tempo. No presente, *so that you **can** see*. No passado, *so that she **could** see*.",
"*For* vai com uma coisa: *a gift for you*. Com uma frase inteira, use *so that*."],
"Fale devagar para que eu possa entender.|Speak slowly for I can understand.|Speak slowly so that I can understand.","Ela me ligou para que eu não esquecesse.|She called me so that I will not forget.|She called me so that I would not forget.");
k("wish","wish","22","cond2","Desejo de agora","I wish e um passo para trás.","I wish|I had*|more time.",[
"Depois de *I wish*, o verbo volta um passo: *have* vira *had*, *can* vira *could*, *is* vira *were*.",
"Pense no contrário da realidade: *I do not know*, então *I wish I knew*.",
"É o mesmo passado de *If I had wings*. Os dois falam do que não é real."],
"Eu queria ter um cachorro.|I wish I have a dog.|I wish I had a dog.","Eu queria poder ficar.|I wish I can stay.|I wish I could stay.");
k("wishhad","wishhad","22","wish","Desejo sobre o passado","Já passou? I wish I had…","I wish|I had* called*|you.",[
"O que já passou e você queria diferente é *I wish I had* mais a terceira forma: *I wish I had called you*.",
"Compare: *I wish I had time* é agora. *I wish I had had time* é ontem.",
"“Queria ter ligado”: o “ter ligado” do português é o *had called* do inglês."],
"Eu queria ter visto o jogo.|I wish I saw the game.|I wish I had seen the game.","Eu queria não ter dito isso.|I wish I did not say that.|I wish I had not said that.");
k("havedone","havedone","22","passive","Mandar fazer","Have, a coisa, o serviço.","I had|my car|fixed*.",[
"Outra pessoa faz o serviço para você: *have* + a coisa + a terceira forma. *I had my hair cut*.",
"Só o *have* muda de tempo: *I **had** it fixed*, *I need to **have** it fixed*, *I will **have** it fixed*.",
"Olhe a ordem. *I had my car fixed*: o mecânico consertou. *I had fixed my car*: eu mesmo consertei."],
"Eu mandei consertar o carro.|I had fixed my car.|I had my car fixed.","Eu preciso cortar o cabelo.|I need to have cut my hair.|I need to have my hair cut.");

/* ---------- da unidade 23 em diante: B2 ---------- */
k("cond3","cond3","23","cond2","Se eu soubesse, teria ido","If, had, terceira forma.","If I|had known*|, I would have gone.",[
"Use para um passado que não aconteceu: *If I **had known**, I would have gone*. Na parte do *if* vai *had* + a terceira forma.",
"Compare. Para agora: *If I **knew**, I would go*. Para ontem: *If I **had known**, I would have gone*. Cada parte ganha uma peça.",
"Se escreveu *would* logo depois de *if*, tire. O *would* mora na outra metade da frase."],
"Se eu tivesse visto, teria parado.|If I would have seen, I had stopped.|If I had seen, I would have stopped.","Se ela tivesse ligado, eu teria ido.|If she called, I would have gone.|If she had called, I would have gone.");
k("wouldhave","wouldhave","23","modal","Teria feito","Would, have, terceira forma.","I|would have helped*|you.",[
"“Teria ajudado” é *would have helped*: sempre as três peças.",
"O *have* fica inteiro com todo mundo: *I would have*, *she would have*, *they would have*. Nunca *would has* nem *would had*.",
"Compare: *I had helped* é “eu tinha ajudado”. *I would have helped* é “eu teria ajudado”."],
"Eu teria esperado.|I would waited.|I would have waited.","Ela teria gostado.|She would has liked it.|She would have liked it.");
k("couldhave","couldhave","23","wouldhave","Poderia ter feito","Could, have, terceira forma.","You|could have called*|me.",[
"Era possível, mas não aconteceu: *You **could have called** me*.",
"É igual a *would have*, só troca a primeira peça: *would have gone*, teria ido; *could have gone*, poderia ter ido.",
"Já passou? Então *could* sozinho não basta. *I could call* fala de agora; *I could have called*, de ontem."],
"Você poderia ter caído.|You could fallen.|You could have fallen.","Poderia ter sido pior.|It could be worse yesterday.|It could have been worse.");

k("mixnow","mixnow","24","cond3","Se tivesse feito, hoje seria","Causa antes, resultado hoje.","If I|had studied*|, I|would be*|a doctor.",[
"A causa é de antes: *had* + terceira forma. O resultado é de hoje: *would* + verbo. *If I **had studied**, I **would be** a doctor*.",
"Procure “hoje” ou “agora” na segunda parte. Se couber, use *would be*, e não *would have been*.",
"Faça duas perguntas. Quando foi o *if*? Antes: *had*. Quando é o resultado? Hoje: só *would*."],
"Se eu tivesse comido, não estaria com fome.|If I had eaten, I would not have been hungry now.|If I had eaten, I would not be hungry now.","Se ela tivesse ficado, moraria aqui.|If she stayed, she would live here.|If she had stayed, she would live here.");
k("mixpast","mixpast","24","mixnow","Se eu fosse assim, teria feito","Jeito de ser, resultado antes.","If I|were*|rich, I|would have bought*|it.",[
"A pessoa é assim até hoje, então a primeira parte usa *were* ou o passado simples: *If I **were** rich*. O resultado já passou: *I **would have bought** it*.",
"Compare. *If I **were** careful* fala de como eu sou. *If I **had been** careful* fala só daquele dia.",
"“Se eu fosse”: *if I were*. “Se eu morasse”: *if I lived*. “Se eu soubesse inglês”: *if I knew English*. Depois, *would have* + terceira forma."],
"Se eu fosse alto, teria visto.|If I am tall, I would have seen it.|If I were tall, I would have seen it.","Se nós morássemos perto, teríamos ido.|If we lived near, we would go yesterday.|If we lived near, we would have gone.");
k("ifonly","ifonly","24","wish","Se ao menos","If only, um passo para trás.","If only|I|had*|more time!",[
"*If only* é um *I wish* mais forte: *If only I **had** more time!*",
"De agora: *If only I **knew**!* De antes: *If only I **had known**!* É a mesma volta no tempo de *I wish*.",
"Não troque a ordem. *Only if you help me* quer dizer “só se você me ajudar”."],
"Se ao menos ele estivesse aqui!|Only if he were here!|If only he were here!","Se ao menos eu pudesse!|If only I can!|If only I could!");

k("musthave","musthave","25","mustbe","Deve ter","Must, have, terceira forma.","She|must have left*|early.",[
"Você não viu, mas as pistas mostram: *She must have left*. São as três peças, com *have* sempre inteiro.",
"De hoje: *She **must be** at home*. De antes: *She **must have been** at home*. O português também muda: “deve estar”, “deve ter estado”.",
"*Must have* conclui: *You must have forgotten*, você deve ter esquecido. *Should have* reclama: *You should have called*, você deveria ter ligado."],
"Deve ter chovido.|It should have rained.|It must have rained.","Ele deve ter esquecido.|He must forgot.|He must have forgotten.");
k("mighthave","mighthave","25","couldhave","Pode ter, talvez tenha","Might, have, terceira forma.","He|might have missed*|the bus.",[
"Você não sabe, é só uma possibilidade: *He **might have missed** the bus*. *May have* e *could have* dizem o mesmo.",
"“Talvez ele não tenha visto”: *He might **not** have seen it*. O *not* fica logo depois de *might*.",
"Na pergunta, troque por *could*: *Where **could** they **have gone**?* E nunca use *can have* para isso."],
"Ela pode ter esquecido.|She can have forgotten.|She might have forgotten.","Talvez ele não tenha ouvido.|He might have not hear.|He might not have heard.");
k("canthave","canthave","25","musthave","Não pode ter","Can’t, have, terceira forma.","He|can’t have done*|that.",[
"Quase certeza de que não aconteceu: *He **can’t have done** that*. Nos Estados Unidos, dizem muito *couldn’t have*.",
"É o contrário de *must have*. Luz apagada: *They must have left*. Luz acesa: *They can’t have left*.",
"*Can’t* fala de agora: *He can’t go*. Com *have* e a terceira forma, a frase passa para antes: *He can’t have gone*."],
"Ela não pode ter dito isso.|She can’t said that.|She can’t have said that.","Não pode ter sido ele.|It must not be him yesterday.|It can’t have been him.");

k("beingdone","beingdone","26","passive","Está sendo feito","Is, being, terceira forma.","The bridge|is being repaired*|now.",[
"A coisa recebe a ação, e a ação está no meio: *The bridge is being repaired*.",
"Junte duas ideias que você já sabe. *Is working*: está acontecendo. *Is repaired*: recebe a ação. As duas juntas: *is being repaired*.",
"No passado, só o começo muda: *It **was being painted** when we arrived*. E nunca *is been*: *been* só anda com *have* e *has*."],
"O carro está sendo lavado.|The car is been washed.|The car is being washed.","As luzes estavam sendo trocadas.|The lights were changing.|The lights were being changed.");
k("passmodal","passmodal","26","passive","Vai ser, precisa ser, já foi feito","O be muda, o fim fica.","It|will be sold*|tomorrow.",[
"Vai ser: *will **be** sold*. Precisa ser: *must **be** sold*. Já foi: *has **been** sold*. O verbo do fim fica sempre na terceira forma.",
"Troque só a primeira parte: *It **can** be done. It **should** be done. It **has to** be done*.",
"Se tirar o *be*, muda quem faz: *He will pay* é “ele vai pagar”; *He will be paid* é “ele vai receber”."],
"A porta precisa ser trancada.|The door must locked.|The door must be locked.","A casa já foi vendida.|The house has already sold.|The house has already been sold.");
k("saidto","saidto","26","passmodal","Dizem que é","Is said to, mais verbo.","He|is said to be*|honest.",[
"Quando muita gente diz, mas você não garante: *He **is said to be** honest*.",
"Comece pela pessoa: *She is said to speak six languages*. Ou por *it*: *It is said that she speaks six languages*. Não misture os dois.",
"Com o que se espera, é igual: *The population **is expected to** grow*."],
"Dizem que ele é rico.|He is said that is rich.|He is said to be rich.","Espera-se que chova.|It is expected rain.|It is expected to rain.");

k("repdoing","repdoing","27","gerund","Sugerir, admitir, negar","Estes pedem -ing.","She|suggested going*|by train.",[
"*Suggest*, *recommend*, *admit* e *deny* andam com *-ing*: *He denied **taking** the money*.",
"Em português dizemos “me sugeriu ir”. Em inglês, a pessoa some: *She suggested **going***.",
"Quer dizer quem vai? Use uma frase inteira: *She suggested that **we go***. Depois de *that*, o verbo fica puro."],
"Ele sugeriu esperar.|He suggested me to wait.|He suggested waiting.","Ela negou ter dito isso.|She denied to say it.|She denied saying it.");
k("repprep","repprep","27","ingprep","Acusar de, insistir em, desculpar-se por","A palavrinha certa, depois -ing.","They|accused|him|of lying*|.",[
"Decore em par: *accuse someone **of***, *apologize **for***, *insist **on***, *congratulate someone **on***, *forgive someone **for***.",
"O que vem depois da palavrinha leva sempre *-ing*, mesmo que o português use o verbo puro: “acusou de mentir”, *accused of **lying***.",
"Se for uma coisa, e não uma ação, não precisa de *-ing*: *She apologized for the noise*."],
"Ela insistiu em pagar.|She insisted in pay.|She insisted on paying.","Ele me acusou de roubar.|He accused me to steal.|He accused me of stealing.");
k("repto","repto","27","infin","Convencer a, encorajar a, ameaçar","Pessoa, to, verbo.","He|persuaded me to stay*|.",[
"Com *persuade* e *encourage*, diga quem e depois *to*: *She encouraged **me to** try*.",
"*Threaten*, *agree* e *claim* vão direto: *He threatened **to** leave*, *She claims **to** know him*.",
"Para negar, ponha *not* antes de *to*: *They persuaded me **not to** sell*."],
"Ela me convenceu a ir.|She persuaded me of go.|She persuaded me to go.","Ele ameaçou sair.|He threatened leaving.|He threatened to leave.");

k("futperf","futperf","28","perf","Vou ter terminado","Will, have, terceira forma.","By Friday|, I|will have finished*|.",[
"Vá até a sexta e olhe para trás: o trabalho já acabou. *By Friday, I **will have finished***.",
"São três peças que não mudam: *will*, *have* e a terceira forma. Com *she* também é *have*: *She will **have** left*.",
"Compare. *I will finish on Friday*: acabo na sexta. *I will have finished by Friday*: na sexta, já acabou."],
"Até lá, ela vai ter saído.|By then, she will left.|By then, she will have left.","Eles vão ter chegado até as oito.|They will have arrive by eight.|They will have arrived by eight.");
k("futcont","futcont","28","ing","Vou estar fazendo","Will, be, -ing.","At ten|, I|will be sleeping*|.",[
"Escolha uma hora do futuro e tire uma foto: o que está acontecendo nela? *At ten, I **will be sleeping***.",
"É o *I am sleeping* de sempre, só que o *am* virou *will be*.",
"Serve também para perguntar com jeito sobre os planos de alguém: *Will you **be using** the car tonight?*"],
"Amanhã eu vou estar viajando.|Tomorrow I will traveling.|Tomorrow I will be traveling.","Ela vai estar esperando.|She will be wait.|She will be waiting.");
k("bytime","bytime","28","ifwhen","Até: by ou until","Prazo é by, continuar é until.","I will finish|by Friday*|.",[
"*By Friday* é o prazo: pode ser antes, mas não depois. *Until Friday* é sem parar até lá.",
"Pense na loja: *It is open **until** six* e *Come **by** six*.",
"Com uma frase no lugar da data, use *by the time* e o presente: ***by the time** you arrive*, e não *you will arrive*."],
"Termine até segunda.|Finish it until Monday.|Finish it by Monday.","Quando ela chegar, vai ser tarde.|By the time she will arrive, it will be late.|By the time she arrives, it will be late.");

k("whodoing","whodoing","29","relwho","O homem sentado ali","Quem, -ing, e a frase segue.","The man|sitting there*|is my boss.",[
"Você quer mostrar qual homem é. Aponte com a ação dele: *the man **sitting there***.",
"Parta da frase longa: *the man who is sitting there*. Corte *who is*. Só um dos dois não pode sair.",
"Cuidado com o português: “sentado”, “encostado” e “ajoelhado” parecem prontos, mas em inglês são *sitting*, *leaning* e *kneeling*."],
"A menina lendo é a minha irmã.|The girl who reading is my sister.|The girl reading is my sister.","O cachorro dormindo é meu.|The dog sleeps is mine.|The dog sleeping is mine.");
k("whatdone","whatdone","29","passive","O carro roubado ontem","A coisa, terceira forma, e a frase segue.","The car|stolen yesterday*|was mine.",[
"O carro não fez nada: roubaram ele. Por isso *stolen*, e não *stealing*.",
"Pela frase longa: *the car **that was** stolen yesterday*. Corte *that was*.",
"Conte os verbos principais: tem de sobrar um só. *The house built by him **was** sold*, e não *was built… was sold*."],
"A comida feita por ela é ótima.|The food making by her is great.|The food made by her is great.","As fotos tiradas ontem sumiram.|The pictures were taken yesterday are gone.|The pictures taken yesterday are gone.");
k("inwith","inwith","29","relwho","De casaco azul, de barba","Roupa é in, corpo e objeto é with.","The woman|in the red scarf*|is my aunt.",[
"A roupa fica em volta da pessoa, então ela está dentro: ***in** a blue coat*, ***in** a hat*.",
"O que a pessoa tem ou carrega vai com *with*: ***with** long hair*, ***with** a backpack*.",
"Uma exceção fácil de guardar: de cadeira de rodas é ***in** a wheelchair*."],
"O homem de chapéu é o meu tio.|The man of hat is my uncle.|The man in the hat is my uncle.","Uma mulher de cabelo curto ligou.|A woman of short hair called.|A woman with short hair called.");

k("whatineed","whatineed","30","relwhat","O que eu preciso é","What, frase, is.","What|I need is*|silence.",[
"Guarde o assunto para o fim, e ele ganha força: *What I need is **silence***.",
"*What* aqui vale por *the thing that*. Por isso *the what* e *that what* sobram.",
"A parte toda com *what* conta como uma coisa só: *What she wants **is** freedom*. No passado, *What I liked **was** the food*."],
"O que eu quero é paz.|That I want is peace.|What I want is peace.","O que me surpreendeu foi o preço.|What surprised me it was the price.|What surprised me was the price.");
k("itwas","itwas","30","relwho","Foi a Ana que","It was, quem foi, who.","It was|Ana who*|broke the glass.",[
"Ligue o holofote numa pessoa só: *It was **Ana** who broke the glass*. Foi ela, e mais ninguém.",
"Pessoa pede *who*. Coisa, lugar e hora pedem *that*: *It was the noise **that** woke me up*.",
"“Foi por isso que” tem um atalho: *That is **why** I called*."],
"Foi o meu pai que ligou.|Was my father who called.|It was my father who called.","Não foi o dinheiro que me convenceu.|It wasn’t the money what convinced me.|It wasn’t the money that convinced me.");
k("dodo","dodo","30","didused","Eu gosto, sim","Do antes do verbo puro.","I|do like*|you!",[
"Alguém duvida, e você insiste: *I **do** like you!* Na fala, o *do* sai mais forte do que o resto.",
"É o mesmo *do* das perguntas, agora numa frase comum. Por isso o verbo volta à forma pura: *She does **like** it*.",
"No passado é *did*: *I **did** call you*. Quem diz *I called you* só conta; quem diz *I did call you* responde a quem duvidou."],
"Ela gosta de você, sim.|She likes you yes.|She does like you.","Eu liguei, sim!|I did called!|I did call!");

k("phrthree","phrthree","31","phrasal","Três peças, um sentido só","Verbo, peça, peça.","I can’t|put up with*|this noise.",[
"Não some os sentidos de cada peça. *Put up with*, junto, é aguentar. *Come up with* é bolar. *Get away with* é se safar.",
"A última peça liga com o que vem depois. Sem ela a frase quebra: *cut down **on** sugar*, *get rid **of** the sofa*.",
"Um par para guardar: *look up to* é admirar, olhar para cima; *look down on* é menosprezar, olhar de cima."],
"Ela bolou um plano.|She came up a plan.|She came up with a plan.","Livre-se do sofá velho.|Get rid the old sofa.|Get rid of the old sofa.");
k("phrend","phrend","31","phrorder","It vai no fim","O pacote inteiro, depois it.","I can’t|put up with|it*|.",[
"Com duas peças, o *it* fica no meio: *turn **it** off*. Com três, ele vai para o fim: *put up with **it***.",
"Pense no pacote fechado com fita: nada entra. *Get rid of **them***, *look up to **her***.",
"Na pergunta, a última peça espera no fim: *Who do you look up **to**?*"],
"Livre-se disso.|Get it rid of.|Get rid of it.","Eu admiro ela.|I look her up to.|I look up to her.");
k("phrtoing","phrtoing","31","ingprep","Depois do pacote, -ing","Look forward to, verbo com -ing.","I’m|looking forward to|seeing* you|.",[
"*Forward to* termina em *to*, mas é uma peça do pacote. O verbo que vem depois leva *-ing*: *looking forward to **seeing** you*.",
"Faça o teste com um nome: *looking forward to the party*. Se cabe um nome ali, o verbo vai com *-ing*.",
"Vale para todos: *He got away with **stealing** it*."],
"Eu não vejo a hora de viajar.|I look forward to travel.|I look forward to traveling.","Ele se safou de mentir.|He got away with lie.|He got away with lying.");

k("politeask","politeask","32","couldyou","Pedir com jeito","Would you mind, mais -ing.","Would you mind|waiting*|?",[
"Quanto menos você conhece a pessoa, mais longa fica a frase: *Can you wait?*, *Could you please wait?*, *Would you mind waiting?*",
"*Would you mind* pergunta se incomoda. Por isso vem *-ing*, e a resposta gentil é *Not at all*: não incomoda nada.",
"“Eu gostaria de” é *I would like **to*** + verbo. *I want* serve em casa, mas soa como ordem para um desconhecido."],
"O senhor se importaria de esperar?|Would you mind to wait?|Would you mind waiting?","Eu gostaria de cancelar.|I would like cancel.|I would like to cancel.");
k("mailset","mailset","32","phrtoing","Frases prontas de e-mail","I am writing to, mais verbo.","I am writing|to ask*|about my order.",[
"O começo quase nunca muda: *I am writing **to ask***, *I am writing **to confirm***, *I am writing **regarding** my order*.",
"O arquivo vai com *Please find attached*. É uma frase congelada: decore inteira, como um carimbo.",
"Para fechar: *I look forward to **hearing** from you*. O *-ing* é o mesmo de *looking forward to seeing you*."],
"Escrevo para confirmar.|I write for confirm.|I am writing to confirm.","Aguardo a sua resposta.|I wait your answer.|I look forward to your answer.");
k("plainway","plainway","32","couldyou","Entre amigos","Curto e direto.","|Let me know*|if you need help!",[
"Com amigos, o curto é o educado: *Thanks!*, *Sorry I’m late!*, *Can you help me?*",
"“Me avisa” é *Let me know*. Guarde as três palavras juntas.",
"Troque só o tom, e não o recado: *We apologize for the delay* para a cliente, *Sorry for the delay* para a amiga."],
"Me avisa!|Advise me!|Let me know!","Valeu pela ajuda!|Thanks by the help!|Thanks for the help!");

k("unlessif","unlessif","33","cond1","A não ser que","Unless, sem outro não.","It will not heal|unless*|you rest.",[
"*Unless* já tem um “não” escondido. Por isso o que vem depois não leva *not*: *unless you **rest***.",
"Troque por *if… not* para conferir: *unless it rains* é *if it does **not** rain*.",
"Mesmo falando do futuro, o verbo fica no presente: *unless he **calls***."],
"Eu não vou, a não ser que você vá.|I will not go unless you do not go.|I will not go unless you go.","A não ser que chova, nós vamos.|Unless it will rain, we will go.|Unless it rains, we will go.");
k("aslongas","aslongas","33","cond1","Contanto que","As long as, mais o presente.","You can stay|as long as*|you help.",[
"*As long as* abre uma condição: pode, contanto que cumpra isto.",
"São três palavras, com *as* dos dois lados. Sem *that*: *as long **as** you help*.",
"O verbo fica no presente, mesmo falando do futuro: *as long as you **help***."],
"Pode ficar, contanto que ajude.|You can stay as long that you help.|You can stay as long as you help.","Contanto que você descanse, vai sarar.|As long as you will rest, it will heal.|As long as you rest, it will heal.");
k("whereas","whereas","33","although","Ao passo que","Duas coisas, lado a lado.","I like tea,|whereas*|he likes coffee.",[
"*Whereas* compara: de um lado uma coisa, do outro o contrário.",
"Não é surpresa, é contraste. Para surpresa, use *although*: *Although he is rich, he takes the bus*.",
"No dia a dia, *while* faz o mesmo papel: *I like tea, **while** he likes coffee*."],
"Eu acordo cedo, ao passo que ela acorda tarde.|I wake up early, unless she wakes up late.|I wake up early, whereas she wakes up late.","Ele é alto, ao passo que eu sou baixo.|He is tall, despite I am short.|He is tall, whereas I am short.");
k("despiting","despiting","33","although","Apesar de","Despite, mais nome ou -ing.","Despite*|the pain,|she went to work.",[
"Depois de *despite* vem um nome: *despite **the pain***, *despite **the rain***.",
"Se for um verbo, ele leva *-ing*: *despite **being** sick*, *despite **having** no money*.",
"*Although* pede a frase inteira: *although she **was** sick*. E só *in spite* leva *of*: *in spite **of** the pain*."],
"Apesar da chuva, nós fomos.|Despite of the rain, we went.|Despite the rain, we went.","Apesar de ser rico, ele anda de ônibus.|Despite he is rich, he takes the bus.|Despite being rich, he takes the bus.");

k("gonnawanna","gonnawanna","34","goingto","Gonna, wanna, gotta","O pedaço junto, mais o verbo.","I’m|gonna*|call you.",[
"Fale *going to* bem depressa, várias vezes. Vira *gonna*. O mesmo acontece com *want to* e *wanna*.",
"O *to* já está dentro: *gonna call*, e não *gonna to call*. E o *am*, *is* ou *are* não some: *I’m gonna*.",
"É para falar e mandar mensagem. Num e-mail de trabalho, escreva *going to*, *want to*, *have to*."],
"Eu vou ligar.|I gonna to call.|I’m gonna call.","Eu quero dormir.|I’m wanna sleep.|I wanna sleep.");
k("kindof","kindof","34","","Meio, meio que","Kind of, antes do que ele suaviza.","I’m|kind of*|tired.",[
"“Meio cansado” não é metade: é “um pouco”. Em inglês, ***kind of** tired*.",
"Serve também antes do verbo: *I **kind of** like it*, eu meio que gosto.",
"Sem *a* na frente. *A kind of* quer dizer “um tipo de”: *a kind of cake*."],
"Eu estou meio triste.|I am half sad.|I am kind of sad.","Eu meio que gosto dela.|I like kind of her.|I kind of like her.");
k("youknow","youknow","34","","Sabe, quer dizer, enfim","A frase pronta, depois a vírgula.","|I mean*,|he is nice.",[
"“Quer dizer” serve para se corrigir: *I mean*. Nada de *want to say*.",
"“Sabe”, no meio da fala, é *you know*: *It was, **you know**, weird*.",
"“Enfim”, para mudar de assunto, é *anyway*. Não confunda com “finalmente”, que é o fim de uma espera."],
"Quer dizer, é longe.|It wants to say, it is far.|I mean, it is far.","Enfim, eu tenho que ir.|In the end, I have to go.|Anyway, I have to go.");
/* unidade 35 */
k("notonly","notonly","35","did","Não só…, como também","Not only, e ordem de pergunta.","Not only|did he lie*|, but he also left.",[
"*Not only* na frente deixa a frase com cara de pergunta: *Not only **did he** lie, but he also left*.",
"Faça a pergunta primeiro: *Is she smart?* Agora ponha *Not only* antes: *Not only **is she** smart, but she is also kind*.",
"Só a primeira metade troca a ordem. Depois de *but*, tudo volta ao normal: *but **he also** left*."],
"Não só ela veio, como também trouxe bolo.|Not only she came, but she also brought cake.|Not only did she come, but she also brought cake.","Não só ele é rico, como também é famoso.|Not only he is rich, but he is also famous.|Not only is he rich, but he is also famous.");
k("neverfirst","neverfirst","35","perfever","Nunca, raramente, só então na frente","A ajuda vem antes da pessoa.","Never|have I seen*|this.",[
"Com *Never* na frente, a ajuda vem antes da pessoa: *Never **have I** seen this*.",
"Vale para *rarely*, *only then* e *at no point*: *Rarely **do I** agree*, *Only then **did I** understand*.",
"Com *Only after…*, espere a segunda metade: *Only after the party **did we** notice*."],
"Raramente ela sai.|Rarely she goes out.|Rarely does she go out.","Só então eu vi o carro.|Only then I saw the car.|Only then did I see the car.");
k("hadi","hadi","35","cond3","Se eu soubesse, sem o if","Had no lugar do if.","|Had I known*|, I would have gone.",[
"*If I had known* pode perder o *if*. Aí o *had* vai para a frente: *Had I known, I would have gone*.",
"A outra metade não muda: *would have* + a terceira forma.",
"No “não”, a pessoa vem antes: *Had he **not** called*. Nunca *Had not he*, nem *Hadn’t he*."],
"Se ela tivesse ligado, eu teria ido.|If had she called, I would have gone.|Had she called, I would have gone.","Se eu não tivesse visto, teria caído.|Had not I seen, I would have fallen.|Had I not seen, I would have fallen.");
/* fim 35 */
/* unidade 36 */
k("ratherpast","ratherpast","36","cond2","Eu preferia que você…","Outra pessoa faz? Passo para o passado.","I would rather you|stayed*|.",[
"Quando outra pessoa faz a ação, o verbo dá um passo para o passado: *I would rather you stayed*.",
"No “não”, use *did not*: *I would rather you **did not** smoke*. É um pedido educado sobre agora.",
"Compare quem faz: em *I would rather stay*, quem fica é a própria pessoa. Em *I would rather you stayed*, quem fica é a outra."],
"Eu preferia que você viesse.|I would rather you come.|I would rather you came.","Eu preferia que ela não soubesse.|I would rather she does not know.|I would rather she did not know.");
k("timepast","timepast","36","cond2","Já está na hora de nós…","It is time, a pessoa, passado.","It is time we|left*|.",[
"Depois de *It is time we*, o verbo vai para o passado: *It is time we left*.",
"A frase fala de agora e reclama do atraso: já devia ter acontecido. *It is time you apologized*.",
"Quer usar *to*? Aí a frase muda: *It is time to leave*, ou *It is time for us to leave*. Não misture."],
"Já está na hora de você dormir.|It is time you sleep.|It is time you slept.","Já está na hora de ele saber.|It is time he knows.|It is time he knew.");
k("asif","asif","36","cond2","Como se: as if","As if, e um passo para o passado.","He talks as if he|knew*|everything.",[
"“Como se” é *as if*: *He talks **as if** he knew everything*. *As though* é igual.",
"Não é verdade, então o verbo dá um passo para o passado: *as if she **were** rich*, *as if he **did not** care*.",
"Se a coisa imaginada veio antes, use *had*: *as if I **had insulted** her*."],
"Ela age como se fosse rica.|She acts like if she is rich.|She acts as if she were rich.","Ele me olhou como se não me conhecesse.|He looked at me as if he does not know me.|He looked at me as if he did not know me.");
/* fim 36 */
/* unidade 37 */
k("seemsto","seemsto","37","to","Parece: seems to","Seems to, e o verbo puro.","He|seems to know*|the answer.",[
"“Parece saber” é *seems to know*: sempre *to* + o verbo puro.",
"Já aconteceu? Use *to have* + a terceira forma: *She seems **to have liked** it*.",
"“Parece haver” é *there*: *There seems to be a problem*, e não *It seems to have*."],
"Ela parece entender.|She seems understand.|She seems to understand.","Eles parecem ter saído.|They seem to left.|They seem to have left.");
k("tendsto","tendsto","37","to","Tende a: tends to","Tend to, e o verbo puro.","People|tend to forget*|names.",[
"*Tend to* fala do que costuma acontecer, sem dizer que é sempre: *People tend to forget*.",
"É um verbo como os outros: *he tend**s** to*, *do you tend to*…? Depois do *to*, verbo puro.",
"Não use *have*: *have a tendency* existe, mas pesa. *I **tend to** arrive early* resolve."],
"Eu tendo a dormir tarde.|I tend sleep late.|I tend to sleep late.","Ele tende a exagerar.|He has tendency to exaggerate.|He tends to exaggerate.");
k("likelyto","likelyto","37","to","É provável que: is likely to","Be, likely to, verbo puro.","It|is likely to rain*|.",[
"Comece com quem ou o quê: *She **is likely to** win*. É provável que ela ganhe.",
"*Likely* precisa do verbo *be*: *they **are** likely to*, *it **is** likely to*.",
"“Tem mais chance de” é *is more likely to*. “Pouco provável” é *not likely* ou *unlikely*."],
"É provável que eles venham.|They are probable to come.|They are likely to come.","Quem tem mais chance de ganhar?|Who has more chance of win?|Who is more likely to win?");
/* fim 37 */
/* unidade 38 */
k("havingdone","havingdone","38","perf","Tendo feito: having done","Having, e a terceira forma.","|Having finished*|, he left.",[
"“Tendo terminado” é *having finished*. Primeiro acontece isso, depois o resto da frase.",
"Use a terceira forma do verbo, a mesma do *have*: *having lost*, *having seen*, *having eaten*.",
"No “não”, o *not* abre a frase: *Not having slept, I was tired*."],
"Tendo lido a carta, ela chorou.|Having reading the letter, she cried.|Having read the letter, she cried.","Tendo perdido o trem, eu voltei.|Have lost the train, I went back.|Having lost the train, I went back.");
k("notknowing","notknowing","38","ing","Sem saber: not knowing","O verbo que abre a frase leva -ing.","|Not knowing*| the way, I asked.",[
"Um verbo com *-ing* no começo dá o motivo: *Knowing the answer, she smiled*.",
"“Sem saber” não usa *without*: é *not knowing*. “Sem querer” é *not wanting*.",
"Confira a vírgula: quem vem depois dela faz as duas coisas. *Walking home, **I** saw a dog*."],
"Sem saber o que dizer, eu sorri.|Without know what to say, I smiled.|Not knowing what to say, I smiled.","Ouvindo a música, ela dançou.|Hear the music, she danced.|Hearing the music, she danced.");
k("giventhat","giventhat","38","","Dado que: given that","Given that, e a frase inteira.","|Given that*| it is late, let’s go.",[
"“Dado que” é *given that* + uma frase completa: *Given that **we have** no money, we will walk*.",
"Se depois vem só uma coisa, não use *that*: *Given the weather, we should stay*.",
"Serve para um fato que todo mundo já sabe. Na conversa do dia a dia, *since* e *because* também resolvem."],
"Dado que é domingo, vamos dormir.|Giving that it is Sunday, let us sleep.|Given that it is Sunday, let us sleep.","Dado o preço, eu não vou.|Given of the price, I will not go.|Given the price, I will not go.");
/* fim 38 */
/* unidade 39 */
k("risein","risein","39","","Uma alta em: a rise in","O que sobe ou desce pede in.","There was a rise|in*|prices.",[
"Depois de *rise*, *decline*, *reduction* e *improvement*, a palavra é *in*: *a decline **in** sales*.",
"O português diz “alta dos preços” e “queda nas vendas”. O inglês usa *in* nos dois casos.",
"É assim que se escreve um relatório: *Sales fell* vira *There was **a fall in** sales*."],
"Houve uma alta nos preços.|There was a rise of prices.|There was a rise in prices.","Houve uma melhora no serviço.|Had an improvement of the service.|There was an improvement in the service.");
k("decisionto","decisionto","39","to","A decisão de: the decision to","O nome, to, e o verbo puro.","The decision|to close*|was hard.",[
"“A decisão de fechar” é *the decision **to** close*. O “de” vira *to*.",
"Vale para *proposal*, *attempt*, *right*, *promise* e *plan*: *the right to know*.",
"Depois do *to*, o verbo não muda: nada de *to closing* nem *to closed*."],
"A decisão de sair foi minha.|The decision of leave was mine.|The decision to leave was mine.","Você tem o direito de saber.|You have the right of know.|You have the right to know.");
k("dueto","dueto","39","","Devido a: due to","Due to, e depois uma coisa.","The flight was canceled|due to*|the snow.",[
"“Devido a” é *due to*, sempre com o *to*: *due **to** the snow*, *due **to** an accident*.",
"Depois vem uma coisa, e não uma frase: *due to the rain*, mas *because it rained*.",
"No começo também serve: *Due to high demand, there are no tickets*."],
"Fechado devido à chuva.|Closed due the rain.|Closed due to the rain.","O atraso foi devido a um erro.|The delay was due of a mistake.|The delay was due to a mistake.");
/* fim 39 */
/* unidade 40 */
k("phrwork","phrwork","40","phrasal","Verbos do trabalho","Cada par, um sentido.","The deal|fell through*|.",[
"Aprenda o par como uma palavra só: *call off* é cancelar, *step down* é deixar o cargo, *draw up* é redigir.",
"A segunda peça muda o verbo inteiro: *turn off* é desligar, mas *turn out* é o que se descobre no fim.",
"Pense na cena: *fall through* é o negócio que cai por um buraco, *back out* é sair de costas do combinado."],
"O negócio gorou.|The deal fell down.|The deal fell through.","Eles cancelaram a greve.|They called out the strike.|They called off the strike.");
k("phrsplit","phrsplit","40","phrorder","Sort it out: it no meio","It e them entram no meio.","Sort|it*|out.",[
"*It*, *them*, *this* e *him* ficam entre as duas peças: *call **it** off*, *hand **them** over*.",
"Com o nome da coisa, tanto faz: *figure out the answer* ou *figure the answer out*.",
"Diga em voz alta: “sortidáut”, “colidóf”. O *it* quase some, mas fica sempre no meio."],
"Resolva isso.|Sort out it.|Sort it out.","Entregue-as hoje.|Hand over them today.|Hand them over today.");
k("phrstay","phrstay","40","phrkeep","Look into it: tudo junto","Into, on, of: a coisa vem depois.","I will|look into|it*|.",[
"*Look into* e *run into* não abrem: *look into it*, *I ran into her*.",
"“Dar seguimento a algo” tem três peças: *follow up **on** it*. “Voltar atrás em algo” também: *back out **of** it*.",
"Um teste rápido: terminou em *into*, *on* ou *of*? Então o *it* vai para o fim."],
"Eu vou averiguar.|I will look it into.|I will look into it.","Eu dei de cara com ela.|I ran her into.|I ran into her.");
/* fim 40 */
/* unidade 41 */
k("thatsaid","thatsaid","41","","Dito isso: that said","A ponte para o outro lado.","|That said*|, I like it.",[
"*That said* faz a curva: você disse uma coisa, e agora vem o outro lado dela.",
"Em português, “dito” vem primeiro. Em inglês, *that* vem na frente: *that said*.",
"Quer mais ênfase? *Having said that* diz a mesma coisa."],
"Dito isso, eu gosto dela.|Said this, I like her.|That said, I like her.","Dito isso, é caro.|It said, it is expensive.|That said, it is expensive.");
k("tobefair","tobefair","41","to","Justiça seja feita: to be fair","Defende quem você criticou.","|To be fair*|, he tried.",[
"Criticou alguém e quer dar um desconto? Comece com *to be fair*.",
"*Fair* é justo, como em um jogo limpo. *Just* quase sempre é “só”.",
"A forma nunca muda: *to be fair*, vírgula, e a frase inteira."],
"Justiça seja feita, ela tentou.|To be just, she tried.|To be fair, she tried.","Justiça seja feita, chovia.|For be fair, it was raining.|To be fair, it was raining.");
k("asithappens","asithappens","41","","Por coincidência: as it happens","Um fato que cai bem.","|As it happens*|, I know her.",[
"Alguém precisa de um médico, e a sua irmã é médica: *as it happens* apresenta essa coincidência.",
"São três palavras fixas: *as*, *it*, *happens*. Sem o *it*, a expressão quebra.",
"Fica no presente mesmo quando a história é passada."],
"Por coincidência, eu tenho duas.|How it happens, I have two.|As it happens, I have two.","Por coincidência, ela está aqui.|As happens, she is here.|As it happens, she is here.");
k("mindyou","mindyou","41","","Se bem que: mind you","O detalhe que você lembrou agora.","|Mind you*|, it was free.",[
"Você disse uma coisa e lembrou de um detalhe que muda um pouco: *mind you*.",
"Não é ordem e não fala da mente de ninguém. É o “se bem que” da conversa.",
"No texto formal, troque por *that said*."],
"Se bem que era de graça.|If well that it was free.|Mind you, it was free.","Se bem que é longe.|Mind that it is far.|Mind you, it is far.");
/* fim 41 */
/* unidade 42 */
k("colladj","colladj","42","","Highly unlikely: o par certo","Cada qualidade tem a sua palavra de força.","It is|highly*|unlikely.",[
"*Highly* avalia: *unlikely, qualified, effective*. *Deeply* sente: *sorry, concerned, in love*.",
"Antes de uma qualidade, não esqueça o *-ly*: *fully aware*, *bitterly cold*.",
"*Very* quase sempre passa, mas o par certo soa muito mais natural."],
"Eu sinto muitíssimo.|I am highly sorry.|I am deeply sorry.","É altamente improvável.|It is high unlikely.|It is highly unlikely.");
k("collverb","collverb","42","","Strongly recommend: antes do verbo","A força vem antes do verbo.","I|strongly*|recommend it.",[
"Em português, “recomendo muito” põe a força depois. Em inglês, ela vem antes: *strongly recommend*.",
"Os pares mais úteis: *strongly recommend*, *fully agree*, *deeply regret*, *sincerely hope*.",
"O verbo e a coisa ficam grudados. Nada entra entre *recommend* e *this book*."],
"Eu recomendo muito este livro.|I recommend strongly this book.|I strongly recommend this book.","Nós concordamos plenamente.|We full agree.|We fully agree.");
k("collnoun","collnoun","42","","Heavy traffic, strong coffee","Com coisa, sem o -ly.","We hit|heavy*|traffic.",[
"O que cai ou enche em grande quantidade é *heavy*: *rain*, *snow*, *traffic*.",
"O que se sente no gosto, no cheiro ou no rosto é *strong*: *coffee*, *smell*, *wind*.",
"Um fumante também é *heavy*, e o sono é *deep*. Guarde o par inteiro."],
"Havia chuva forte.|There was strong rain.|There was heavy rain.","Eu gosto de café forte.|I like heavy coffee.|I like strong coffee.");
/* fim 42 */

k("themore","themore","46","comp","Quanto mais…, mais","The mais a forma de comparar, duas vezes.","The more|I read,|the less*|I know.",[
"São duas metades, e cada uma começa com *the*. A segunda depende da primeira.",
"A palavra curta ganha *-er*: *the longer*, *the older*, *the sooner*. A comprida leva *more*: *the more expensive*.",
"Depois vem a pessoa e o verbo, na ordem comum: *the more **I read***."],
"Quanto mais ele fala, menos eu entendo.|More he talks, less I understand.|The more he talks, the less I understand.","Quanto antes, melhor.|Sooner, better.|The sooner, the better.");
k("whiletrue","whiletrue","46","although","É verdade que…, mas","While it is true that, e o seu ponto.","While it is true that|it is far,|it is worth it*|.",[
"Admitir um ponto do outro lado, antes de responder, dá força ao seu.",
"*While* já faz o papel do “mas”. Por isso a segunda parte vem sem *but*.",
"Prefere o *but*? Tire o *while*: *It is true that it is far, **but** it is worth it*."],
"É verdade que é caro, mas funciona.|While it is true that it is expensive, but it works.|While it is true that it is expensive, it works.","É verdade que ele é jovem, mas sabe muito.|While is true that he is young, he knows a lot.|While it is true that he is young, he knows a lot.");
k("nodenying","nodenying","46","ingprep","Não há como negar","There is no, verbo com -ing.","There is no|denying*|that he is good.",[
"“Não há como” não se traduz com *how*. É *there is no* + verbo com *-ing*.",
"Depois pode vir uma coisa, *no denying **the facts***, ou uma frase com *that*.",
"Troque o verbo e use à vontade: *There is no **knowing***, *There is no **going** back*."],
"Não há como negar.|There is no how to deny it.|There is no denying it.","Não há como voltar.|There is no go back.|There is no going back.");
k("tosum","tosum","46","however","Resumindo","A frase pronta, vírgula, a ideia.","|To sum up*|, I agree with you.",[
"*To sum up* abre o fecho: depois dele vem uma ideia só, curta.",
"*All things considered* pesa os dois lados antes de concluir: *All things considered, it was a good year*.",
"Cuidado: *resume* parece “resumir”, mas é continuar depois de uma pausa."],
"Resumindo, eu concordo.|Resuming, I agree.|To sum up, I agree.","Considerando tudo, foi bom.|Considered everything, it was good.|All things considered, it was good.");

k("idiomfix","idiomfix","45","","A expressão inteira","Uma peça só. O verbo muda.","It cost|an arm and a leg*|.",[
"Cada língua tem as suas imagens. O português paga com “os olhos da cara”; o inglês, com um braço e uma perna.",
"Dentro da expressão, só o verbo muda de tempo: *spill the beans*, *spilled the beans*. O resto fica congelado.",
"Se não lembrar da expressão, diga a ideia simples: *It was very expensive*. Todo mundo entende."],
"Ele amarelou.|He got yellow.|He got cold feet.","Ela contou o segredo.|She spilled the bean.|She spilled the beans.");
k("notexactly","notexactly","45","","Ironia leve","Not exactly, e a palavra contrária.","It is|not exactly*|cheap.",[
"É dizer menos do que se pensa: *not exactly cheap* quer dizer bem caro.",
"*Not* e *exactly* andam juntos, nessa ordem, antes da palavra.",
"Funciona com nomes também: *He is **not exactly** a hero*."],
"Não é exatamente fácil.|It is exactly not easy.|It is not exactly easy.","Ele não é exatamente jovem.|He does not exactly young.|He is not exactly young.");
k("tellme","tellme","45","","Nem me fale, até parece","A resposta pronta, com o tom certo.","|Tell me about it*|! I hate Mondays.",[
"*Tell me about it!* parece um pedido, mas é o contrário: você já sabe, e concorda.",
"*Yeah, right!* parece um sim, mas quer dizer que você não acreditou.",
"*That’s all I need!* é para quando mais um problema aparece."],
"Nem me fale! Eu estou cansado.|Do not tell me! I am tired.|Tell me about it! I am tired.","Até parece! Ele nunca ajuda.|Until seems! He never helps.|Yeah, right! He never helps.");

k("sodoi","sodoi","44","","Eu também: so do I","So, o verbo pequeno e a pessoa.","He likes coffee, and|so do*|I.",[
"Para não repetir a frase toda, o inglês guarda só o verbo pequeno: *He is tired, and so **am** I*.",
"Sem verbo pequeno na frase, *do* faz esse papel: *She works here, and so **do** I*.",
"A ordem é de pergunta: o verbo vem antes da pessoa."],
"Ela é cautelosa, e eu também.|She is cautious, and I also.|She is cautious, and so am I.","Ele saiu, e nós também.|He left, and so do we.|He left, and so did we.");
k("neitherdo","neitherdo","44","sodoi","Eu também não: neither do I","Neither já é negativo.","He does not smoke, and|neither do*|I.",[
"É o par negativo de *so do I*: se a primeira parte tem *not*, a segunda começa com *neither*.",
"*Neither* já traz o “não”. Por isso o verbo fica limpo: *neither **do** I*.",
"*Nor* faz o mesmo papel: *He can’t swim, and **nor** can she*."],
"Eu não notei, e ela também não.|I did not notice, and neither she did not.|I did not notice, and neither did she.","Ele não é rico, e eu também não.|He is not rich, and so am I.|He is not rich, and neither am I.");
k("ifso","ifso","44","","If so, I think so, I hope not","Uma palavra no lugar da frase.","Is she coming? I think|so*|.",[
"*So* fica no lugar de um “sim” inteiro: *I think so*, *I hope so*.",
"Para negar, *hope* e *guess* pedem *not* no fim: *I hope not*. Com *think*, o comum é negar antes: *I do not think so*.",
"Depois de uma pergunta, *if so* é “se for assim”, e *if not* é “se não for”."],
"Eu acho que sim.|I think that yes.|I think so.","Está frio? Se estiver, feche a porta.|Is it cold? If yes, close the door.|Is it cold? If so, close the door.");
k("formerlatter","formerlatter","44","","The former, the latter","O primeiro e o segundo de dois.","Tea or coffee? I prefer|the latter*|.",[
"Você citou duas coisas e não quer repetir o nome: *the former* é a primeira, *the latter* é a segunda.",
"Só funciona com duas. Com três, repita o nome.",
"É mais comum na escrita. Na conversa, muita gente diz *the first one* e *the second one*."],
"Chá ou café? O segundo.|Tea or coffee? The later.|Tea or coffee? The latter.","Um gato e um cachorro: o primeiro dorme.|A cat and a dog: former sleeps.|A cat and a dog: the former sleeps.");

k("neednothave","neednothave","43","","Fiz à toa: need not have","Need not have e a terceira forma.","You|need not have*|brought food.",[
"Alguém fez uma coisa, e depois se viu que não era preciso. É para isso que serve *need not have*.",
"*I did not need to pay* só diz que não foi preciso. *I need not have paid* diz que o dinheiro foi embora.",
"Na fala, *need not have* vira *needn’t have*."],
"Você não precisava ter esperado.|You did not need wait.|You need not have waited.","Eu não precisava ter corrido.|I need not have run to.|I need not have run.");
k("supposedto","supposedto","43","","Era para: was supposed to","A pessoa primeiro.","I|was supposed to*|sign here.",[
"“Era para” fala do combinado: *I was supposed to call*. Quase sempre, não aconteceu.",
"Em português, a frase começa com “era”. Em inglês, começa com a pessoa: *I was*, *she was*, *they were*.",
"“Não era para” proíbe: *You were **not** supposed to tell her*."],
"Era para ela trazer o bolo.|It was for her bring the cake.|She was supposed to bring the cake.","Não era para você ver.|You did not suppose to see.|You were not supposed to see.");
k("boundto","boundto","43","","Com certeza vai: is bound to","Be, bound to e o verbo puro.","It|is bound to*|rain.",[
"É uma certeza sobre o futuro: *He **is bound to** notice*.",
"O *be* muda com a pessoa: *I **am** bound to*, *they **are** bound to*.",
"Sem tanta certeza, use *is likely to*."],
"Com certeza vai chover.|It bounds to rain.|It is bound to rain.","Com certeza eles vão notar.|They are bound notice.|They are bound to notice.");
k("mightaswell","mightaswell","43","","Já que é assim: might as well","Nada melhor a fazer.","We have paid, so we|might as well*|stay.",[
"Não é entusiasmo: é “já que é assim, vamos logo”.",
"As três palavras não se separam, e o verbo vem puro: *might as well **go***.",
"Para dar conselho, use *had better*."],
"Vamos aproveitar e ficar.|We might as well to stay.|We might as well stay.","O ônibus já foi, então é melhor irmos a pé.|The bus has left, so we must as well walk.|The bus has left, so we might as well walk.");

root.EnglishSkills={K,ORDER};
if(typeof module!=="undefined")module.exports=root.EnglishSkills;
})(typeof window!=="undefined"?window:globalThis);
