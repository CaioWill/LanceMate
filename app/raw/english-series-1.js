/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Série em áudio 1, para as unidades 13 a 24: Lost and Found. História própria, para ouvir com as vozes do aparelho.
   Cada linha: "QUEM: inglês || português || o que cada palavra quer dizer nesta frase". Sem QUEM, continua a mesma pessoa.
   Pista de ouvido: o aviso das cinco horas é sempre igual, palavra por palavra. */
(function(root){
"use strict";
const SERIES={id:"s1",title:"Lost and Found",pt:"Achados e perdidos",after:"12",art:"serie1",
about:"Em uma estação de trem, alguém liga toda sexta-feira, às cinco horas, e pergunta a mesma coisa. Descubra quem é, só ouvindo.",
names:"leo dora max stone tom salem green lake".split(" "),
/* voz: f ou m, e o tom para quando o aparelho só tem uma */
cast:{N:["Narração","f",1,"","Harper"],D:["Dora","f",.82,"","Delia"],L:["Leo","m",1.12,"","Micah"],M:["Max","m",.8,"","Russell"],V:["Voz no telefone","m",.8,"M"],W:["Uma mulher","f",1.2,"","Brooklyn"],S:["Senhor Stone","m",.92,"","Trevor"],B:["Um menino","f",1.45,"","Zoey"],G:["Uma avó","f",.9,"","Marlowe"],T:["Tom","m",1.3,"","Easton"],P:["Um homem","m",.95,"","Miles"]},
/* palavras que não são das unidades 1 a 24: no máximo três por episódio */
news:[[["platform","plataforma"],["excuse me","com licença"],["nothing","nada"]],[],[],[["voice","voz"],["take care","cuidar"]],[["recording","gravação"]],[]],
chapters:[
{title:"Three Rules",pt:"Três regras",art:"serie1",text:`
N: Nobody starts a new job on a Friday. || Ninguém começa em um emprego novo numa sexta-feira. || ninguém|começa|um|novo|emprego|em|uma|sexta-feira
But Leo did. || Mas Leo começou. || mas|fez isso
The first person he heard was Max, who announced the trains. || A primeira pessoa que ele ouviu foi o Max, que anunciava os trens. || a|primeira|pessoa|ele|ouviu|foi|que|anunciava|os|trens
M: Good morning. || Bom dia. || bom|dia (manhã)
This is Max. || Aqui é o Max. || este|é
The train to Green Lake is late. || O trem para Green Lake está atrasado. || o|trem|para|está|atrasado
The train to Salem is late. || O trem para Salem está atrasado. || o|trem|para|está|atrasado
I was late, too. || Eu também me atrasei. || eu|estava|atrasado|também
Thank you for waiting. || Obrigado por esperar. || obrigado|(a você)|por|esperar
L: Hello? Is this the lost and found? || Olá? Aqui é o achados e perdidos? || olá|é|este|o|perdidos|e|achados
D: Yes. What have you lost? || Sim. O que você perdeu? || sim|o que|tem|você|perdido
L: Nothing. I’m Leo. I’m the new employee. || Nada. Eu sou o Leo. Sou o funcionário novo. || nada|eu sou|eu sou|o|novo|funcionário
D: You’re ten minutes late. || Você está dez minutos atrasado. || você está|dez|minutos|atrasado
L: I know. I got lost. || Eu sei. Eu me perdi. || eu|sei|eu|fiquei|perdido
D: Then you came to the right place. || Então você veio ao lugar certo. || então|você|veio|para|o|certo|lugar
I’m Dora. I’ve worked here for thirty years. || Eu sou a Dora. Trabalho aqui há trinta anos. || eu sou|eu tenho|trabalhado|aqui|por|trinta|anos
L: What’s the strangest thing in this office? || Qual é a coisa mais estranha deste escritório? || qual é|a|mais estranha|coisa|em|este|escritório
D: Last year, somebody left a wedding cake on the train. || No ano passado, alguém deixou um bolo de casamento no trem. || passado|ano|alguém|deixou|um|de casamento|bolo|em|o|trem
We waited for a day. || Nós esperamos um dia. || nós|esperamos|por|um|dia
L: And then? || E depois? || e|depois
D: It was delicious. || Estava uma delícia. || ele|estava|delicioso
Now listen. There are three rules here. || Agora escute. Aqui há três regras. || agora|escute|(há)|(há)|três|regras|aqui
One. Ask questions before you give anything back. || Um. Faça perguntas antes de devolver qualquer coisa. || um|faça|perguntas|antes que|você|dê|qualquer coisa|de volta
Two. After a year, we sell everything. || Dois. Depois de um ano, vendemos tudo. || dois|depois de|um|ano|nós|vendemos|tudo
Three. Don’t touch the red suitcase. || Três. Não toque na mala vermelha. || três|não|toque|a|vermelha|mala
L: Why not? || Por que não? || por que|não
D: Look, a customer. || Olhe, uma cliente. || olhe|uma|cliente
W: Good morning. I’ve lost my umbrella. || Bom dia. Eu perdi o meu guarda-chuva. || bom|dia (manhã)|eu tenho|perdido|meu|guarda-chuva
L: What color is it? || De que cor ele é? || que|cor|é|ele
W: Black. || Preto. || preto
L: Dora, do we have a black umbrella? || Dora, nós temos um guarda-chuva preto? || (faz a pergunta)|nós|temos|um|preto|guarda-chuva
D: We have two hundred. || Temos duzentos. || nós|temos|dois|cem
L: Is yours different from the others? || O seu é diferente dos outros? || é|o seu|diferente|de|os|outros
W: Yes. It doesn’t open. || É. Ele não abre. || sim|ele|não|abre
L: It’s broken? Why do you want it back? || Está quebrado? Por que a senhora o quer de volta? || ele está|quebrado|por que|(faz a pergunta)|a senhora|quer|ele|de volta
W: It rained on our wedding day, and it didn’t open then. || Choveu no dia do nosso casamento, e ele não abriu naquele dia. || (o tempo)|choveu|em|nosso|de casamento|dia|e|ele|não|abriu|naquele dia
We got very wet, and we laughed all day. || Ficamos muito molhados e rimos o dia inteiro. || nós|ficamos|muito|molhados|e|nós|rimos|todo|dia
D: Shelf nine, Leo. Behind the guitars. || Prateleira nove, Leo. Atrás dos violões. || prateleira|nove|atrás de|os|violões
L: How did you know? || Como você sabia? || como|(faz o passado)|você|saber
D: I tried to open it yesterday. My finger still hurts. || Tentei abrir ontem. Meu dedo ainda está doendo. || eu|tentei|(liga os verbos)|abrir|ele|ontem|meu|dedo|ainda|dói
N: At five o’clock, two things happened at the same time. || Às cinco horas, aconteceram duas coisas ao mesmo tempo. || às|cinco|horas|duas|coisas|aconteceram|em|o|mesmo|tempo
M: Good afternoon. The five o’clock train to Green Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
Please watch the doors, and... oh, excuse me. || Por favor, cuidado com as portas e... ah, com licença. || por favor|cuidado com|as|portas|e|ah|desculpe|me
Have a good trip. || Boa viagem. || tenha|uma|boa|viagem
N: And the phone on Dora’s desk was ringing, too. || E o telefone da mesa da Dora também estava tocando. || e|o|telefone|em|mesa|estava|tocando|também
D: Lost and found. || Achados e perdidos. || perdidos|e|achados
V: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
D: Yes. || Está. || sim
V: Thank you. || Obrigado. || obrigado|(a você)
L: That was short. Who was it? || Essa foi rápida. Quem era? || essa|foi|rápida|quem|era|(a pessoa)
D: He has never told me his name. || Ele nunca me disse o nome dele. || ele|tem|nunca|dito a|mim|dele|nome
He calls every Friday, at five o’clock. || Ele liga toda sexta-feira, às cinco horas. || ele|liga|toda|sexta-feira|às|cinco|horas
L: For how long? || Há quanto tempo? || por|quanto|tempo
D: For three years. And he always asks the same question. || Há três anos. E ele sempre faz a mesma pergunta. || por|três|anos|e|ele|sempre|faz|a|mesma|pergunta
L: And what is still there? || E o que é que ainda está aqui? || e|o que|está|ainda|aqui
N: Dora didn’t answer. She was looking at the red suitcase. || Dora não respondeu. Ela estava olhando para a mala vermelha. || não|respondeu|ela|estava|olhando|para|a|vermelha|mala
`,ask:[
["What was on the train last year?",["A cake","A guitar","A suitcase"],"*Last year, somebody left a wedding cake on the train.*"],
["Why does the woman want her umbrella back?",["She remembers a happy day.","It was a very expensive one.","It opens very fast."],"*We got very wet, and we laughed all day.*"],
["Which rule is about the red suitcase?",["Don’t touch it.","Sell it after a year.","Ask questions about it."],"*Don’t touch the red suitcase.*"],
["What does the man on the phone do every Friday?",["He asks the same question.","He says his name.","He asks for a new ticket."],"*And he always asks the same question.*"]]},
{title:"The Fast Train",pt:"O trem rápido",art:"serie2",text:`
N: A week later, a man came into the office. || Uma semana depois, um homem entrou no escritório. || uma|semana|depois|um|homem|veio|para dentro de|o|escritório
He was wearing very expensive shoes. || Ele estava usando sapatos muito caros. || ele|estava|usando|muito|caros|sapatos
S: Good morning. My name is Stone. || Bom dia. Meu nome é Stone. || bom|dia (manhã)|meu|nome|é
I’m here for my suitcase. || Vim buscar a minha mala. || eu estou|aqui|por|minha|mala
It’s the red one, on the top shelf. || É a vermelha, na prateleira de cima. || ela é|a|vermelha|(a mala)|em|a|de cima|prateleira
L: Dora! Somebody wants the red suitcase! || Dora! Alguém quer a mala vermelha! || alguém|quer|a|vermelha|mala
D: I heard him. Rule one, Leo. || Eu ouvi. Regra um, Leo. || eu|ouvi|ele|regra|um
L: Right. Questions. When did you lose it? || Certo. Perguntas. Quando o senhor a perdeu? || certo|perguntas|quando|(faz o passado)|o senhor|perder|ela
S: Last week. || Na semana passada. || passada|semana
L: Last week? It’s been here for three years. || Na semana passada? Ela está aqui há três anos. || passada|semana|ela tem|estado|aqui|por|três|anos
S: Yes. I lost it three years ago. I remembered it last week. || Isso. Eu a perdi três anos atrás. Eu me lembrei dela na semana passada. || sim|eu|perdi|ela|três|anos|atrás|eu|lembrei|dela|passada|semana
D: And which train were you on? || E em que trem o senhor estava? || e|qual|trem|estava|o senhor|em
S: The fast one. || No rápido. || o|rápido|(o trem)
D: We don’t have a fast one. || Nós não temos um rápido. || nós|não|temos|um|rápido|(o trem)
S: It was fast for me. || Para mim foi rápido. || ele|foi|rápido|para|mim
L: What’s inside your suitcase? || O que tem dentro da sua mala? || o que está|dentro de|sua|mala
S: Everything! My clothes, my books, my money. || Tudo! Minhas roupas, meus livros, meu dinheiro. || tudo|minhas|roupas|meus|livros|meu|dinheiro
Be careful. It’s very heavy. || Cuidado. É muito pesada. || tenha|cuidado|ela é|muito|pesada
D: Leo, please get it for him. || Leo, pegue para ele, por favor. || por favor|pegue|ela|para|ele
N: Leo climbed on a chair, took the suitcase, and pulled hard. || Leo subiu em uma cadeira, pegou a mala e puxou com força. || subiu|em|uma|cadeira|pegou|a|mala|e|puxou|com força
Then he fell. || Aí ele caiu. || então|ele|caiu
D: Are you okay? || Você está bem? || está|você|bem
L: Yes, but it isn’t heavy, Dora. It’s lighter than my lunch! || Estou, mas ela não é pesada, Dora. É mais leve que o meu almoço! || sim|mas|ela|não é|pesada|ela é|mais leve|que|meu|almoço
D: How strange. Your money must be very light, Mr. Stone. || Que estranho. Seu dinheiro deve ser muito leve, senhor Stone. || que|estranho|seu|dinheiro|deve|ser|muito|leve|senhor
S: Then somebody stole it! I’m going to call the police! || Então alguém roubou! Vou chamar a polícia! || então|alguém|roubou|ele|eu estou|indo|(liga os verbos)|chamar|a|polícia
D: Good idea. They were here yesterday. || Boa ideia. Eles estiveram aqui ontem. || boa|ideia|eles|estiveram|aqui|ontem
They’re looking for a thief who wears very nice shoes. || Estão procurando um ladrão que usa sapatos muito bonitos. || eles estão|procurando|por|um|ladrão|que|usa|muito|bonitos|sapatos
S: Oh. Look at the time. My train is leaving. || Ah. Olhe a hora. Meu trem está saindo. || ah|olhe|para|a|hora|meu|trem|está|saindo
L: Which train? || Que trem? || qual|trem
D: The fast one. || O rápido. || o|rápido|(o trem)
L: But why did he want it? || Mas por que ele queria a mala? || mas|por que|(faz o passado)|ele|querer|ela
D: It was on the top shelf. Thieves think that the best things are always on the top shelf. || Ela estava na prateleira de cima. Os ladrões acham que as melhores coisas estão sempre na prateleira de cima. || ela|estava|em|a|de cima|prateleira|os ladrões|acham|que|as|melhores|coisas|estão|sempre|em|a|de cima|prateleira
N: At five o’clock, Leo was sitting next to the phone, and it rang. || Às cinco horas, Leo estava sentado ao lado do telefone, e ele tocou. || às|cinco|horas|estava|sentado|ao lado|de|o|telefone|e|ele|tocou
M: Good afternoon. The five o’clock train to Green Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
Please watch the doors, and... oh, excuse me. || Por favor, cuidado com as portas e... ah, com licença. || por favor|cuidado com|as|portas|e|ah|desculpe|me
Have a good trip. || Boa viagem. || tenha|uma|boa|viagem
L: Lost and found! || Achados e perdidos! || perdidos|e|achados
V: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
L: Yes, but a man tried to take it today! || Está, mas um homem tentou levá-la hoje! || sim|mas|um|homem|tentou|(liga os verbos)|levar|ela|hoje
V: Did he open it? || Ele abriu? || (faz o passado)|ele|abrir|ela
L: No, he didn’t. Who are you? What’s inside it? Hello? || Não, não abriu. Quem é você? O que tem dentro dela? Alô? || não|ele|não fez|quem|é|você|o que está|dentro|dela|alô
N: But there was nobody on the phone. || Mas não havia mais ninguém no telefone. || mas|(havia)|(havia)|ninguém|em|o|telefone
L: He was scared, Dora. I could hear it. || Ele estava com medo, Dora. Deu para ouvir. || ele|estava|assustado|eu|podia|ouvir|isso
He speaks so quietly! || Ele fala tão baixo! || ele|fala|tão|baixo
Why is the suitcase so light? Is it empty? || Por que a mala é tão leve? Está vazia? || por que|é|a|mala|tão|leve|está|ela|vazia
D: No. There’s one thing inside it. || Não. Tem uma coisa dentro dela. || não|(há)|uma|coisa|dentro|dela
Close the door, and I’ll show you. || Feche a porta, que eu mostro. || feche|a|porta|e|eu vou|mostrar a|você
`,ask:[
["What showed Dora and Leo that Mr. Stone was lying?",["The suitcase was very light.","The suitcase was open.","His name was on the suitcase."],"*It’s lighter than my lunch!*"],
["Why did Mr. Stone leave so fast?",["He was afraid of the police.","He forgot his money on the train.","He found his money."],"*They’re looking for a thief who wears very nice shoes.*"],
["What did the man on the phone want to know this time?",["If someone opened the suitcase","If the suitcase was heavy","If the thief was still in the station"],"*Did he open it?*"]]},
{title:"One Thing",pt:"Uma coisa",art:"serie3",text:`
N: Dora put the red suitcase on the desk. || Dora pôs a mala vermelha na mesa. || pôs|a|vermelha|mala|em|a|mesa
L: But that’s rule three! We can’t touch it! || Mas é a regra três! Não podemos tocar nela! || mas|isso é|regra|três|nós|não podemos|tocar|nela
And rule two says that we sell everything after a year! || E a regra dois diz que a gente vende tudo depois de um ano! || e|regra|dois|diz|que|a gente|vende|tudo|depois de|um|ano
D: I wrote the rules, Leo. I can break them. || Eu escrevi as regras, Leo. Eu posso quebrá-las. || eu|escrevi|as|regras|eu|posso|quebrar|elas
And you touched it an hour ago. || E você tocou nela uma hora atrás. || e|você|tocou|nela|uma|hora|atrás
N: She opened it slowly. || Ela a abriu devagar. || ela|abriu|ela|devagar
There was only a small piece of paper at the bottom. || Só havia um pedacinho de papel no fundo. || (havia)|(havia)|só|um|pequeno|pedaço|de|papel|em|o|fundo
L: It’s a train ticket to Green Lake. || É uma passagem de trem para Green Lake. || ela é|uma|de trem|passagem|para
The five o’clock train, on a Friday, three years ago. || O trem das cinco, numa sexta-feira, três anos atrás. || o|cinco|horas|trem|em|uma|sexta-feira|três|anos|atrás
Nobody used it. || Ninguém a usou. || ninguém|usou|ela
D: What else? || O que mais? || o que|mais
L: There’s no return ticket. || Não tem passagem de volta. || (há)|nenhuma|de volta|passagem
And look, the price is still on the suitcase. It was new! || E olhe, o preço ainda está na mala. Ela era nova! || e|olhe|o|preço|está|ainda|em|a|mala|ela|era|nova
D: Good. So what happened? || Muito bem. Então o que aconteceu? || bom|então|o que|aconteceu
L: A man bought a suitcase and a ticket. || Um homem comprou uma mala e uma passagem. || um|homem|comprou|uma|mala|e|uma|passagem
But he didn’t pack anything, and he didn’t get on the train. || Mas ele não pôs nada na mala e não entrou no trem. || mas|ele|não|pôs na mala|nada|e|ele|não|entrou|em|o|trem
Who travels with an empty suitcase? || Quem viaja com uma mala vazia? || quem|viaja|com|uma|vazia|mala
D: Maybe somebody who wants to start again. || Talvez alguém que queira começar de novo. || talvez|alguém|que|queira|(liga os verbos)|começar|de novo
N: Then a small boy came in. || Aí entrou um menino pequeno. || então|um|pequeno|menino|veio|para dentro
B: Excuse me. I lost my grandmother. || Com licença. Eu perdi a minha avó. || desculpe|me|eu|perdi|minha|avó
L: Oh, no! When did you last see her? || Ah, não! Quando você a viu pela última vez? || ah|não|quando|(faz o passado)|você|por último|ver|ela
B: Now. She’s behind you. || Agora. Ela está atrás de você. || agora|ela está|atrás de|você
G: I’m not lost. I’m looking at umbrellas. || Eu não estou perdida. Estou olhando os guarda-chuvas. || eu estou|não|perdida|eu estou|olhando|para|guarda-chuvas
How much is this yellow one? || Quanto custa este amarelo? || quanto|(quanto)|é|este|amarelo|(o guarda-chuva)
D: Not yet. That’s rule two. Come back in May. || Ainda não. É a regra dois. Volte em maio. || não|ainda|isso é|regra|dois|venha|de volta|em|maio
G: Then I’ll come back in May. What a beautiful store! || Então eu volto em maio. Que loja linda! || então|eu vou|vir|de volta|em|maio|que|uma|linda|loja
N: The next Friday, Leo had a plan. || Na sexta-feira seguinte, Leo tinha um plano. || a|próxima|sexta-feira|tinha|um|plano
He was not going to ask anything. He was going to listen. || Ele não ia perguntar nada. Ele ia escutar. || ele|estava|não|indo|(liga os verbos)|perguntar|nada|ele|estava|indo|(liga os verbos)|escutar
At five o’clock, the phone rang. || Às cinco horas, o telefone tocou. || às|cinco|horas|o|telefone|tocou
V: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
N: Leo didn’t speak. Max was talking about a train. || Leo não falou. Max estava falando de um trem. || não|falou|estava|falando|de|um|trem
M: Good afternoon. The five o’clock train to Green Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
Please watch the doors, and... oh, excuse me. || Por favor, cuidado com as portas e... ah, com licença. || por favor|cuidado com|as|portas|e|ah|desculpe|me
Have a good trip. || Boa viagem. || tenha|uma|boa|viagem
L: Yes, the suitcase is still here. || Sim, a mala ainda está aqui. || sim|a|mala|está|ainda|aqui
V: Thank you. || Obrigado. || obrigado|(a você)
L: Dora! I heard Max twice! || Dora! Eu ouvi o Max duas vezes! || eu|ouvi|duas vezes
D: He talks a lot. || Ele fala muito. || ele|fala|(muito)|muito
L: No, listen! I heard him through the window, and I heard him on the phone! || Não, escute! Eu o ouvi pela janela e o ouvi no telefone! || não|escute|eu|ouvi|ele|através de|a|janela|e|eu|ouvi|ele|em|o|telefone
D: And what does that tell you? || E o que isso te diz? || e|o que|(faz a pergunta)|isso|dizer a|você
L: The man isn’t far away. He’s here, Dora. || O homem não está longe. Ele está aqui, Dora. || o|homem|não está|longe|(longe)|ele está|aqui
He’s calling from inside the station! || Ele está ligando de dentro da estação! || ele está|ligando|de|dentro de|a|estação
`,ask:[
["What was inside the suitcase?",["An old ticket","New clothes","A lot of money"],"*There was only a small piece of paper at the bottom.*"],
["What did the grandmother want?",["To buy an umbrella","To find the boy","To sell her umbrella"],"*How much is this yellow one?*"],
["How did Leo know that the man was near?",["He heard the station on the phone.","He saw him through the window.","The man told him."],"*I heard him through the window, and I heard him on the phone!*"]]},
{title:"Hot Tea",pt:"Chá quente",art:"serie4",text:`
N: On Monday morning, Leo couldn’t stop talking. || Na segunda-feira de manhã, Leo não parava de falar. || em|segunda-feira|manhã|não conseguia|parar de|falar
L: Which men work in this station every Friday at five? || Que homens trabalham nesta estação toda sexta-feira às cinco? || quais|homens|trabalham|em|esta|estação|toda|sexta-feira|às|cinco
There are only two. Tom, who sells the tickets, and Max. || Só dois. Tom, que vende as passagens, e Max. || (há)|(há)|só|dois|que|vende|as|passagens|e
D: And you. || E você. || e|você
L: I was answering the phone, Dora! || Eu estava atendendo o telefone, Dora! || eu|estava|atendendo|o|telefone
And it can’t be Max. He’s always talking at five o’clock. || E não pode ser o Max. Ele está sempre falando às cinco horas. || e|(a pessoa)|não pode|ser|ele está|sempre|falando|às|cinco|horas
We hear him every time. || A gente ouve o Max toda vez. || a gente|ouve|ele|toda|vez
D: Yes. We always hear him. || É. A gente sempre ouve o Max. || sim|a gente|sempre|ouve|ele
L: So it must be Tom! || Então só pode ser o Tom! || então|(a pessoa)|deve|ser
N: Leo ran to the ticket window. || Leo correu até o guichê. || correu|para|a|de passagens|janela
T: Good morning, Leo. Where are you going? || Bom dia, Leo. Para onde você vai? || bom|dia (manhã)|onde|está|você|indo
L: Here. Can you say something for me? || Para cá. Você pode dizer uma coisa para mim? || aqui|pode|você|dizer|algo|para|mim
Say, "Is it still there?" || Diga: “Ela ainda está aí?” || diga|está|ela|ainda|aí
T: Is what still there? || O que ainda está aí? || está|o que|ainda|aí
L: No, just say it. || Não, só diga a frase. || não|só|diga|isso
T: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
Leo, did you lose something? You work at the lost and found! || Leo, você perdeu alguma coisa? Você trabalha no achados e perdidos! || (faz o passado)|você|perder|algo|você|trabalha|em|o|perdidos|e|achados
L: It isn’t your voice. His voice is deeper. || Não é a sua voz. A voz dele é mais grave. || ela|não é|sua|voz|dele|voz|é|mais grave
Thank you, Tom! || Obrigado, Tom! || obrigado|(a você)
N: On Friday, Leo had a better plan. || Na sexta-feira, Leo tinha um plano melhor. || em|sexta-feira|tinha|um|melhor|plano
L: I can’t hear him well, Dora. I think it’s a very old phone! || Eu não consigo ouvi-lo bem, Dora. Acho que é um telefone muito antigo! || eu|não consigo|ouvir|ele|bem|eu|acho|ele é|um|muito|velho|telefone
N: There was only one old phone in the station, on platform one. || Só havia um telefone antigo na estação, na plataforma um. || (havia)|(havia)|só|um|velho|telefone|em|a|estação|em|plataforma|um
At five o’clock, Dora stayed at her desk, and Leo ran. But a customer stopped him. || Às cinco horas, Dora ficou na mesa dela, e Leo correu. Mas um cliente o parou. || às|cinco|horas|ficou|em|dela|mesa|e|correu|mas|um|cliente|parou|ele
M: Good afternoon. The five o’clock train to Green Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
Please watch the doors, and... oh, excuse me. || Por favor, cuidado com as portas e... ah, com licença. || por favor|cuidado com|as|portas|e|ah|desculpe|me
Have a good trip. || Boa viagem. || tenha|uma|boa|viagem
N: Leo got to the old phone two minutes late. || Leo chegou ao telefone antigo dois minutos atrasado. || chegou|a|o|velho|telefone|dois|minutos|atrasado
L: Nobody! But the phone is still warm. || Ninguém! Mas o telefone ainda está quente. || ninguém|mas|o|telefone|está|ainda|quente
Somebody has just used it. || Alguém acabou de usá-lo. || alguém|tem|agorinha|usado|ele
And what’s this? A cup of tea. It’s hot! || E o que é isto? Uma xícara de chá. Está quente! || e|o que é|isto|uma|xícara|de|chá|ele está|quente
N: He ran back to the office with the cup. || Ele correu de volta para o escritório com a xícara. || ele|correu|de volta|para|o|escritório|com|a|xícara
L: Did he call? || Ele ligou? || (faz o passado)|ele|ligar
D: Yes. He asked, I answered, and he said thank you. || Ligou. Ele perguntou, eu respondi, e ele disse obrigado. || sim|ele|perguntou|eu|respondi|e|ele|disse|obrigado|(a você)
L: I was too late! But look, he left his tea. || Cheguei tarde demais! Mas olhe, ele deixou o chá. || eu|estava|demais|atrasado|mas|olhe|ele|deixou|dele|chá
Everybody here drinks coffee. Who drinks tea? || Todo mundo aqui toma café. Quem toma chá? || todo mundo|aqui|bebe|café|quem|bebe|chá
D: Somebody who takes care of his voice, maybe. || Alguém que cuida da voz, talvez. || alguém|que|toma|cuidado|de|dele|voz|talvez
L: A singer? In a train station? || Um cantor? Em uma estação de trem? || um|cantor|em|uma|de trem|estação
D: Go home, Leo. || Vá para casa, Leo. || vá|para casa
N: Leo went home, but he couldn’t sleep. || Leo foi para casa, mas não conseguiu dormir. || foi|para casa|mas|ele|não conseguiu|dormir
He was thinking about tea. || Estava pensando em chá. || ele|estava|pensando|em|chá
`,ask:[
["Why does Leo think that the man can’t be Max?",["He hears Max at five o’clock.","Max can’t walk to the old phone.","Max doesn’t work on Fridays."],"*He’s always talking at five o’clock.*"],
["How did Leo know that it wasn’t Tom?",["Tom’s voice was different.","Tom was drinking coffee.","Tom was selling tickets at five o’clock."],"*It isn’t your voice. His voice is deeper.*"],
["What did Leo find next to the old phone?",["Something to drink","Something to wear","Something to read"],"*A cup of tea. It’s hot!*"],
["What does Dora say about the person who drinks tea?",["Maybe he takes care of his voice.","Maybe he can’t sleep at night.","Maybe he doesn’t like coffee."],"*Somebody who takes care of his voice, maybe.*"]]},
{title:"No Trains Today",pt:"Hoje não tem trem",art:"serie5",text:`
N: The next Friday, there was a very bad storm. || Na sexta-feira seguinte, houve uma tempestade muito forte. || a|próxima|sexta-feira|(havia)|(havia)|uma|muito|ruim|tempestade
M: Good morning. This is Max. || Bom dia. Aqui é o Max. || bom|dia (manhã)|este|é
A very big tree fell in front of a very small train. || Uma árvore muito grande caiu na frente de um trem muito pequeno. || uma|muito|grande|árvore|caiu|em|frente|de|um|muito|pequeno|trem
Everybody is fine, but there are no trains today. || Todos estão bem, mas hoje não há trens. || todos|estão|bem|mas|(há)|(há)|nenhum|trens|hoje
Go home, if you can. || Vão para casa, se puderem. || vão|para casa|se|vocês|puderem
If you can’t, drink something hot. I’m drinking mine. || Se não puderem, bebam alguma coisa quente. Eu estou bebendo a minha. || se|vocês|não puderem|bebam|algo|quente|eu estou|bebendo|a minha
N: The station was quiet, but one man was running. || A estação estava quieta, mas um homem estava correndo. || a|estação|estava|quieta|mas|um|homem|estava|correndo
P: Help! I’ve lost my phone! || Socorro! Perdi o meu telefone! || socorro|eu tenho|perdido|meu|telefone
L: What’s your number? I’ll call it. || Qual é o seu número? Vou ligar. || qual é|seu|número|eu vou|ligar para|ele
N: Something started ringing inside the man’s hat. || Alguma coisa começou a tocar dentro do chapéu do homem. || algo|começou a|tocar|dentro de|o|do homem|chapéu
P: Oh. It was raining, and I wanted to keep it dry. || Ah. Estava chovendo, e eu queria que ele ficasse seco. || ah|(o tempo)|estava|chovendo|e|eu|queria|(liga os verbos)|manter|ele|seco
Do I have to pay? || Eu tenho que pagar? || (faz a pergunta)|eu|tenho|que|pagar
D: No. Just call home. Your family is waiting. || Não. Só ligue para casa. A sua família está esperando. || não|só|ligue para|casa|sua|família|está|esperando
N: At five o’clock, Leo was looking out the window. || Às cinco horas, Leo estava olhando pela janela. || às|cinco|horas|estava|olhando|por|a|janela
M: Good afternoon. The five o’clock train to Green Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
Please watch the doors, and... oh, excuse me. || Por favor, cuidado com as portas e... ah, com licença. || por favor|cuidado com|as|portas|e|ah|desculpe|me
Have a good trip. || Boa viagem. || tenha|uma|boa|viagem
N: The phone was ringing, and Leo answered it. || O telefone estava tocando, e Leo atendeu. || o|telefone|estava|tocando|e|atendeu|ele
V: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
L: Yes, it is. || Está, sim. || sim|ela|está
V: Thank you. || Obrigado. || obrigado|(a você)
N: Leo put the phone down and looked out the window again. || Leo desligou o telefone e olhou pela janela de novo. || pôs|o|telefone|para baixo|e|olhou|por|a|janela|de novo
L: Dora, what train? || Dora, que trem? || que|trem
D: I don’t understand. || Não entendi. || eu|não|entendo
L: Max said the train is on platform four. || O Max disse que o trem está na plataforma quatro. || disse|o|trem|está|em|plataforma|quatro
But there are no trains today! Platform four is empty! || Mas hoje não há trens! A plataforma quatro está vazia! || mas|(há)|(há)|nenhum|trens|hoje|plataforma|quatro|está|vazia
D: Is it? || Está? || está|ela
L: And he says "oh, excuse me" every Friday. || E ele diz “ah, com licença” toda sexta-feira. || e|ele|diz|ah|desculpe|me|toda|sexta-feira
The same words, at the same time! || As mesmas palavras, na mesma hora! || as|mesmas|palavras|em|a|mesma|hora
Dora, that isn’t Max. It’s a recording! || Dora, aquilo não é o Max. É uma gravação! || aquilo|não é|ela é|uma|gravação
D: So at five o’clock, Max isn’t working. || Então, às cinco horas, o Max não está trabalhando. || então|às|cinco|horas|não está|trabalhando
L: He’s free. He can walk to platform one and use the old phone. || Ele está livre. Pode ir até a plataforma um e usar o telefone antigo. || ele está|livre|ele|pode|andar|para|plataforma|um|e|usar|o|velho|telefone
He takes care of his voice. He drinks tea! || Ele cuida da voz. Ele toma chá! || ele|toma|cuidado|de|dele|voz|ele|bebe|chá
Dora, the man on the phone is Max! || Dora, o homem do telefone é o Max! || o|homem|em|o|telefone|é
D: Four weeks. Not bad. || Quatro semanas. Nada mau. || quatro|semanas|não|mau
The last employee worked here for two years, and he never knew. || O último funcionário trabalhou aqui por dois anos e nunca soube. || o|último|funcionário|trabalhou|aqui|por|dois|anos|e|ele|nunca|soube
L: You knew? || Você sabia? || você|sabia
D: Get your coat and bring the suitcase. || Pegue o casaco e traga a mala. || pegue|seu|casaco|e|traga|a|mala
It’s time to break rule three again. || Está na hora de quebrar a regra três de novo. || é|hora|de|quebrar|regra|três|de novo
`,ask:[
["Why were there no trains?",["A tree fell.","The driver was sick.","The station was closed."],"*A very big tree fell in front of a very small train.*"],
["Where was the man’s phone?",["In his hat","On the train","In his coat"],"*Something started ringing inside the man’s hat.*"],
["What was wrong with the words at five o’clock?",["There was no train on platform four.","Max forgot to say good afternoon.","The train was late on platform four again."],"*Platform four is empty!*"],
["What did Leo understand in the end?",["Max is the man on the phone.","Dora is the voice on the phone.","Max has left the station."],"*Dora, the man on the phone is Max!*"]]},
{title:"Is It Still There?",pt:"Ela ainda está aí?",art:"serie6",text:`
N: Max worked in a small room at the top of the station. || Max trabalhava em uma salinha no alto da estação. || trabalhava|em|uma|pequena|sala|em|o|alto|de|a|estação
When Dora opened the door, he was drinking tea. || Quando Dora abriu a porta, ele estava tomando chá. || quando|abriu|a|porta|ele|estava|bebendo|chá
M: Dora? There are no trains tonight. Go... oh. || Dora? Hoje à noite não há trens. Vá... ah. || (há)|(há)|nenhum|trens|hoje à noite|vá|ah
N: He was looking at the red suitcase. || Ele estava olhando para a mala vermelha. || ele|estava|olhando|para|a|vermelha|mala
D: Good evening, Max. Is this yours? || Boa noite, Max. Isto é seu? || boa|noite|é|isto|seu
L: Wait! Rule one. What’s inside it? || Espere! Regra um. O que tem dentro dela? || espere|regra|um|o que está|dentro|dela
M: A ticket to Green Lake, and nothing else. || Uma passagem para Green Lake e mais nada. || uma|passagem|para|e|nada|mais
I used to sing, you know. || Eu cantava antigamente, sabe? || eu|costumava|(liga os verbos)|cantar|você|sabe
My sister has a small hotel in Green Lake, and she wanted a singer. || Minha irmã tem um hotelzinho em Green Lake, e ela queria um cantor. || minha|irmã|tem|um|pequeno|hotel|em|e|ela|queria|um|cantor
L: But why was the suitcase empty? || Mas por que a mala estava vazia? || mas|por que|estava|a|mala|vazia
M: I wanted to start again. I didn’t want to take old things with me. || Eu queria começar de novo. Não queria levar coisas velhas comigo. || eu|queria|(liga os verbos)|começar|de novo|eu|não|queria|(liga os verbos)|levar|velhas|coisas|com|mim
So I walked to platform four, and the train was there. || Então andei até a plataforma quatro, e o trem estava lá. || então|eu|andei|para|plataforma|quatro|e|o|trem|estava|lá
The doors were open. || As portas estavam abertas. || as|portas|estavam|abertas
L: And? || E aí? || e
M: And I was scared. || E eu fiquei com medo. || e|eu|estava|assustado
The train left, and I left the suitcase on a bench. || O trem partiu, e eu deixei a mala em um banco. || o|trem|partiu|e|eu|deixei|a|mala|em|um|banco
Then I came back up here and announced the next train. || Depois voltei aqui para cima e anunciei o próximo trem. || depois|eu|vim|de volta|para cima|aqui|e|anunciei|o|próximo|trem
L: And you called from platform one? || E você ligava da plataforma um? || e|você|ligava|de|plataforma|um
M: There’s no phone up here. So I made a recording, and I went down the stairs before five o’clock. || Aqui em cima não tem telefone. Então fiz uma gravação e descia a escada antes das cinco. || (há)|nenhum|telefone|em cima|aqui|então|eu|fiz|uma|gravação|e|eu|ia|para baixo|a|escada|antes de|cinco|horas
Today I forgot to stop it. || Hoje eu esqueci de parar a gravação. || hoje|eu|esqueci de|(liga os verbos)|parar|ela
L: And "oh, excuse me"? || E o “ah, com licença”? || e|ah|desculpe|me
M: Somebody opened my door while I was making the recording. || Alguém abriu a minha porta enquanto eu fazia a gravação. || alguém|abriu|minha|porta|enquanto|eu|estava|fazendo|a|gravação
D: I was bringing his tea. || Eu estava trazendo o chá dele. || eu|estava|trazendo|dele|chá
L: But why every Friday? || Mas por que toda sexta-feira? || mas|por que|toda|sexta-feira
M: If the suitcase was still there, I could still go. || Se a mala ainda estivesse lá, eu ainda poderia ir. || se|a|mala|estivesse|ainda|lá|eu|poderia|ainda|ir
L: And when did you find out, Dora? || E quando você descobriu, Dora? || e|quando|(faz o passado)|você|descobrir|(descobrir)
D: The first time he called. || Na primeira vez que ele ligou. || a|primeira|vez|ele|ligou
I’ve heard that voice every day for thirty years. || Eu ouço essa voz todos os dias há trinta anos. || eu tenho|ouvido|essa|voz|todo|dia|por|trinta|anos
M: Why didn’t you say anything? || Por que você não disse nada? || por que|não|você|disse|nada
D: You never asked for the suitcase, Max. You asked if it was still there. || Você nunca pediu a mala, Max. Você perguntou se ela ainda estava lá. || você|nunca|pediu|por|a|mala|você|perguntou|se|ela|estava|ainda|lá
And it was. || E estava. || e|ela|estava
N: For a minute, nobody spoke. || Por um minuto, ninguém falou. || por|um|minuto|ninguém|falou
N: Max opened the suitcase and took out the ticket. || Max abriu a mala e tirou a passagem. || abriu|a|mala|e|tirou|para fora|a|passagem
L: But this ticket is three years old. He can’t use it. || Mas esta passagem tem três anos. Ele não pode usá-la. || mas|esta|passagem|é|três|anos|de idade|ele|não pode|usar|ela
D: Look again. || Olhe de novo. || olhe|de novo
M: It’s a new one. It’s for next Friday! || É uma nova. É para a próxima sexta-feira! || ela é|uma|nova|(a passagem)|ela é|para|próxima|sexta-feira
D: I bought it on Monday. Leo was getting close. || Eu comprei na segunda-feira. O Leo estava chegando perto. || eu|comprei|ela|em|segunda-feira|estava|ficando|perto
I called your sister, too. She still needs a singer. || Eu também liguei para a sua irmã. Ela ainda precisa de um cantor. || eu|liguei para|sua|irmã|também|ela|ainda|precisa de|um|cantor
N: The next Friday, at five o’clock, there was a new voice in the station. || Na sexta-feira seguinte, às cinco horas, havia uma voz nova na estação. || a|próxima|sexta-feira|às|cinco|horas|(havia)|(havia)|uma|nova|voz|em|a|estação
L: Good afternoon. This is Leo. || Boa tarde. Aqui é o Leo. || boa|tarde|este|é
The five o’clock train to Green Lake is on platform four. I think. || O trem das cinco para Green Lake está na plataforma quatro. Eu acho. || o|cinco|horas|trem|para|está|em|plataforma|quatro|eu|acho
Yes, four. Please watch the doors. || Isso, quatro. Por favor, cuidado com as portas. || sim|quatro|por favor|cuidado com|as|portas
And don’t be scared, Max. Have a good trip. || E não tenha medo, Max. Boa viagem. || e|não|fique|assustado|tenha|uma|boa|viagem
N: One week later, at five o’clock, the station had a new recording. || Uma semana depois, às cinco horas, a estação tinha uma gravação nova. || uma|semana|depois|às|cinco|horas|a|estação|tinha|uma|nova|gravação
L: Good afternoon. The five o’clock train to Green Lake is on platform four. I think. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. Eu acho. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro|eu|acho
N: And the phone on the desk rang. || E o telefone da mesa tocou. || e|o|telefone|em|a|mesa|tocou
L: Lost and found. || Achados e perdidos. || perdidos|e|achados
M: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
L: No, it isn’t. Somebody came and took it. || Não está, não. Alguém veio e levou. || não|ela|não está|alguém|veio|e|levou|ela
M: Good. || Que bom. || bom
`,ask:[
["Why didn’t Max get on the train three years ago?",["He was afraid.","He lost his ticket.","He was sick."],"*And I was scared.*"],
["Why did Max call every Friday?",["He wanted to know that he could still go.","He wanted to talk to Dora.","He wanted to ask Dora for a cheaper ticket."],"*If the suitcase was still there, I could still go.*"],
["When did Dora buy the new ticket?",["Before the storm","During the storm","Three years ago"],"*I bought it on Monday.*"],
["Why does Max say “Good” at the end?",["He has the suitcase, and he is happy.","Dora has sold the suitcase.","He wants to come back to his old job soon."],"*Somebody came and took it.*"]]}
],
forms:"start starts started|hear heard|be was been were|train trains|wait waiting waited|minute minutes|get got getting|come came|work worked working|year years|leave left|rule rules|question questions|other others|break broken|rain rained raining|laugh laughed|guitar guitars|try tried|hurt hurts|thing things|happen happened|door doors|ring ringing rang|tell told|call calls calling called|ask asks asked|look looking looked|wear wearing wears|shoe shoes|want wants wanted|remember remembered|book books|climb climbed|take took takes|pull pulled|fall fell|steal stole|go going went|sit sitting|can could|speak speaks spoke|quiet quietly|say says said|write wrote|touch touched|open opened|slow slowly|use used|buy bought|travel travels|umbrella umbrellas|have had|talk talking talks|sell sells|ticket tickets|answer answering answered|run ran running|good better|stay stayed|stop stopped|drink drinks drinking|think thinking|word words|week weeks|know knew|walk walked|make made|stair stairs|forget forgot|bring bringing|need needs",
base:"nobody=ninguém|friday=sexta-feira|first=primeiro, primeira|person=pessoa|announced=anunciou, anunciava|good=bom, boa|too=também|hello=oi, olá|lost=perdido; perdeu: é o passado de lose|found=achado; achou: é o passado de find|nothing=nada|employee=funcionário, funcionária|place=lugar|strangest=o mais estranho|thing=coisa|somebody=alguém|listen=escutar|before=antes de|anything=alguma coisa; com not: nada|back=de volta|after=depois de|everything=tudo|red=vermelho|suitcase=mala|look=olhar; look at: olhar para|color=cor|hundred=cem|yours=seu, sua|different=diferente|other=outro, outra|all=todos, todas; todo|nine=nove|finger=dedo|still=ainda|happen=acontecer|same=mesmo, mesma|time=tempo; hora|please=por favor|oh=ah|excuse=excuse me: com licença|desk=balcão; escrivaninha|name=nome|into=para dentro de|top=topo, parte de cima|ago=atrás: years ago, anos atrás|which=que; qual|inside=dentro; dentro de|clothes=roupas|careful=cuidadoso, cuidadosa|hard=com força; difícil; duro|okay=bem; tudo certo|lighter=mais leve|than=que, do que (comparando)|must=dever; ter que|mr=senhor (antes do nome)|nice=bonito, legal|leaving=saindo, partindo|thieves=ladrões|best=o melhor, a melhor|scared=assustado, com medo|slow=lento, lenta|only=só|piece=pedaço|paper=papel|bottom=fundo, parte de baixo|else=mais, outro: what else, o que mais|again=de novo|much=muito, muita|yellow=amarelo|yet=ainda|may=maio|have=ter|about=sobre|twice=duas vezes|lot=a lot: muito|through=através de, por|far=longe|away=para longe; far away: longe|stop=parar|men=homens|just=só|voice=voz|deeper=mais grave; mais fundo|warm=quente, quentinho|hot=quente; com calor|care=cuidado|bad=ruim|front=frente|if=se|mine=meu, minha|out=para fora|down=para baixo|word=palavra|recording=gravação|room=sala; quarto|tonight=hoje à noite|up=para cima|stair=degrau; stairs: escada|while=enquanto; a while: um tempinho|making=fazendo"};
(root.EnglishSeriesData=root.EnglishSeriesData||{}).s1=SERIES;
if(typeof module!=="undefined")module.exports=SERIES;
})(typeof window!=="undefined"?window:globalThis);
