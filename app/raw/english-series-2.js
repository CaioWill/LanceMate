/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Série em áudio 2, para as unidades 25 a 36: Thirty Years Late, a segunda história do achados e perdidos. História própria.
   Cada linha: "QUEM: inglês || português || o que cada palavra quer dizer nesta frase". Sem QUEM, continua a mesma pessoa.
   Pista de ouvido: quem devolve as coisas sempre diz "for me", nos papéis e quando fala. */
(function(root){
"use strict";
const SERIES={id:"s2",title:"Thirty Years Late",pt:"Trinta anos de atraso",after:"24",art:"serie2_1",
about:"Toda segunda-feira aparece, na prateleira nove, uma coisa perdida há trinta anos. A porta estava trancada. Descubra quem devolve, só ouvindo.",
names:["leo","dora","max","stone","tom","green lake"],
/* voz: f ou m, e o tom para quando o aparelho só tem uma */
cast:{N:["Narração","f",1,"","Harper"],D:["Dora","f",.82,"","Delia"],L:["Leo","m",1.12,"","Micah"],S:["Senhor Stone","m",.92,"","Trevor"],M:["Max","m",.8,"","Russell"],T:["Tom","m",1.3,"","Easton"],W:["Uma mulher","f",1.2,"","Brooklyn"],B:["Um menino","f",1.45,"","Zoey"]},
/* palavras que não são das unidades 1 a 36: no máximo três por episódio */
news:[[],[["feet","pés"],["mouth","boca"]],[["slow","lento, lenta"],["opposite","contrário"]],[["sandwich","sanduíche"],["whistle","apito"]],[],[["pocket","bolso"]]],
chapters:[
{title:"One More Thing",pt:"Uma coisa a mais",art:"serie2_1",text:`
N: Dora had worked at the lost and found for thirty years, and she was going to leave in six weeks. || Dora trabalhava no achados e perdidos havia trinta anos, e ia embora dali a seis semanas. || tinha|trabalhado|em|o|perdidos|e|achados|por|trinta|anos|e|ela|estava|indo|(futuro)|sair|em|seis|semanas
L: Six weeks? What will I do without you? || Seis semanas? O que eu vou fazer sem você? || seis|semanas|o que|(futuro)|eu|fazer|sem|você
D: The same thing you do now, but in my chair. || A mesma coisa que você faz agora, mas na minha cadeira. || a|mesma|coisa|você|faz|agora|mas|em|minha|cadeira
It’s a very good chair, Leo. || É uma cadeira muito boa, Leo. || é|uma|muito|boa|cadeira
N: On Friday evening, they counted everything in the office. || Na sexta à noite, eles contaram tudo o que havia no escritório. || em|sexta-feira|noite|eles|contaram|tudo|em|o|escritório
L: Two hundred and six umbrellas. Twelve guitars. One yellow boat. || Duzentos e seis guarda-chuvas. Doze violões. Um barco amarelo. || dois|cem|e|seis|guarda-chuvas|doze|violões|um|amarelo|barco
D: And shelf nine? || E a prateleira nove? || e|prateleira|nove
L: Shelf nine is empty. || A prateleira nove está vazia. || prateleira|nove|está|vazia
D: Good. Lock the door and go home. || Ótimo. Tranque a porta e vá para casa. || bom|tranque|a|porta|e|vá|para casa
N: On Monday morning, Leo opened the door and looked at shelf nine. || Na segunda de manhã, Leo abriu a porta e olhou para a prateleira nove. || em|segunda-feira|manhã|abriu|a|porta|e|olhou|para|prateleira|nove
It wasn’t empty. || Ela não estava vazia. || ela|não estava|vazia
L: Dora, did you put a radio on shelf nine? || Dora, você pôs um rádio na prateleira nove? || (pergunta no passado)|você|pôs|um|rádio|em|prateleira|nove
D: No. I don’t like radios. They never answer. || Não. Eu não gosto de rádios. Eles nunca respondem. || não|eu|não|gosto|rádios|eles|nunca|respondem
L: Then who did? The door was locked! || Então quem foi? A porta estava trancada! || então|quem|fez isso|a|porta|estava|trancada
D: Are you sure? || Tem certeza? || está|você|certo disso
L: Yes! I locked it, I went home, and then I came back and locked it again. || Tenho! Eu tranquei, fui para casa, e depois voltei e tranquei de novo. || sim|eu|tranquei|ela|eu|fui|para casa|e|depois|eu|vim|de volta|e|tranquei|ela|de novo
D: Is there a name on the radio? || Tem algum nome no rádio? || há|(existe)|um|nome|em|o|rádio
L: No, but there’s a small piece of paper. || Não, mas tem um pedacinho de papel. || não|mas|há|um|pequeno|pedaço|de|papel
It says, "It was too loud for me." || Está escrito: "Era alto demais para mim." || ele|diz|ele|era|demais|barulhento|para|mim
D: That isn’t a name. || Isso não é um nome. || isso|não é|um|nome
L: Dora, people come here because they’ve lost something. || Dora, as pessoas vêm aqui porque perderam alguma coisa. || as pessoas|vêm|aqui|porque|elas têm|perdido|alguma coisa
Nobody breaks into an office to leave something! || Ninguém invade um escritório para deixar alguma coisa! || ninguém|invade|(para dentro)|um|escritório|para|deixar|alguma coisa
D: Look, a customer. || Olhe, uma cliente. || olhe|uma|cliente
W: Good morning. I lost my husband’s hat. || Bom dia. Eu perdi o chapéu do meu marido. || bom|dia (manhã)|eu|perdi|meu|do marido|chapéu
D: Does he know? || Ele sabe? || (pergunta)|ele|sabe
W: Not yet. He’s sleeping on the train. He thinks he’s wearing it. || Ainda não. Ele está dormindo no trem. Ele acha que está com o chapéu. || não|ainda|ele está|dormindo|em|o|trem|ele|acha|ele está|usando|ele
D: Shelf two. Go now, and be quiet. || Prateleira dois. Vá agora, e sem barulho. || prateleira|dois|vá|agora|e|fique|em silêncio
N: When the woman had left, Dora took an old book out of her desk. || Depois que a mulher saiu, Dora tirou um livro velho da gaveta. || quando|a|mulher|tinha|saído|tirou|um|velho|livro|para fora|de|dela|mesa
L: What’s that? || O que é isso? || o que é|isso
D: My first year in this office. || O meu primeiro ano neste escritório. || meu|primeiro|ano|em|este|escritório
I wrote down everything that people were looking for. || Eu anotei tudo o que as pessoas estavam procurando. || eu|escrevi|(anotei)|tudo|que|as pessoas|estavam|procurando|(por)
I found most of it. But not everything. || Achei a maior parte. Mas não tudo. || eu|achei|a maior parte|de|isso|mas|não|tudo
N: She turned the pages slowly. Then she stopped. || Ela virou as páginas devagar. Aí ela parou. || ela|virou|as|páginas|devagar|então|ela|parou
D: "One small green radio. It’s very loud." || "Um rádio verde pequeno. Ele é muito alto." || um|pequeno|verde|rádio|ele é|muito|barulhento
L: This one is green. || Este é verde. || este|(rádio)|é|verde
D: Turn it on, Leo. || Ligue o rádio, Leo. || ligue|ele|(ligar)
L: Oh! It’s very loud! || Nossa! É muito alto! || oh|ele é|muito|barulhento
D: I looked for that radio for a month. || Eu procurei esse rádio durante um mês. || eu|procurei|(por)|esse|rádio|por|um|mês
L: So somebody lost it thirty years ago, and somebody brought it back last weekend? || Então alguém perdeu esse rádio há trinta anos, e alguém trouxe de volta no fim de semana passado? || então|alguém|perdeu|ele|trinta|anos|atrás|e|alguém|trouxe|ele|de volta|passado|fim de semana
D: Yes. Thirty years late. || Sim. Com trinta anos de atraso. || sim|trinta|anos|atrasado
`,ask:[
["What did Leo find on Monday morning?",["A radio.","An old hat.","An umbrella."],"*Dora, did you put a radio on shelf nine?*"],
["What happened to the radio thirty years ago?",["Somebody lost it.","Dora broke it.","Leo sold it to a customer."],"*So somebody lost it thirty years ago*"],
["Why doesn’t Leo understand it?",["The door was locked.","The radio was broken.","Dora was at home all weekend."],"*Then who did? The door was locked!*"]]},

{title:"Flour on the Floor",pt:"Farinha no chão",art:"serie2_2",text:`
N: The next Monday, there was a coat on shelf nine. || Na segunda-feira seguinte, havia um casaco na prateleira nove. || a|próxima|segunda-feira|(havia)|havia|um|casaco|em|prateleira|nove
It was blue, and it was very small. || Era azul e muito pequeno. || ele|era|azul|e|ele|era|muito|pequeno
L: Dora! It happened again! || Dora! Aconteceu de novo! || isso|aconteceu|de novo
D: What does the paper say? || O que diz o papel? || o que|(pergunta)|o|papel|diz
L: "It was too small for me." || "Era pequeno demais para mim." || ele|era|demais|pequeno|para|mim
D: Wait. "One blue coat. My daughter is five, and she’s cold." || Espere. "Um casaco azul. Minha filha tem cinco anos e está com frio." || espere|um|azul|casaco|minha|filha|tem|cinco|e|ela está|com frio
I remember that girl. || Eu me lembro daquela menina. || eu|lembro|aquela|menina
L: Did you find her another coat? || Você achou outro casaco para ela? || (pergunta no passado)|você|achou|para ela|outro|casaco
D: I gave her mine. It was too big for her, but she laughed and laughed. || Eu dei o meu. Era grande demais para ela, mas ela riu sem parar. || eu|dei|para ela|o meu|ele|era|demais|grande|para|ela|mas|ela|riu|e|riu
L: And how many things are still lost? || E quantas coisas ainda estão perdidas? || e|quantas|(quantidade)|coisas|estão|ainda|perdidas
D: Only three. A violin, a clock, and... one more thing. || Só três. Um violino, um relógio e... mais uma coisa. || só|três|um|violino|um|relógio|e|uma|mais|coisa
L: What is it? || O que é? || o que|é|ela
D: It isn’t important. || Não é importante. || ela|não é|importante
N: Leo knew that it was important. But first, he had a plan. || Leo sabia que era importante. Mas, primeiro, ele tinha um plano. || sabia|que|isso|era|importante|mas|primeiro|ele|tinha|um|plano
On Friday evening, he put flour all over the floor. || Na sexta à noite, ele espalhou farinha pelo chão todo. || em|sexta-feira|noite|ele|pôs|farinha|todo|por cima de|o|chão
D: I’m not going to clean that. || Eu não vou limpar isso. || eu estou|não|indo|(futuro)|limpar|isso
L: If somebody comes in, they’ll leave footprints! || Se alguém entrar, vai deixar pegadas! || se|alguém|vier|para dentro|a pessoa vai|deixar|pegadas
D: And if nobody comes in, we’ll make a cake. || E, se ninguém entrar, a gente faz um bolo. || e|se|ninguém|vier|para dentro|nós vamos|fazer|um|bolo
N: On Monday morning, there was a violin on shelf nine. || Na segunda de manhã, havia um violino na prateleira nove. || em|segunda-feira|manhã|(havia)|havia|um|violino|em|prateleira|nove
L: The paper says, "It was too difficult for me." || O papel diz: "Era difícil demais para mim." || o|papel|diz|ele|era|demais|difícil|para|mim
D: And your flour? || E a sua farinha? || e|sua|farinha
L: It’s gone! He cleaned the floor! || Sumiu! Ele limpou o chão! || ela está|sumida|ele|limpou|o|chão
D: What a good thief. He can come every week. || Que ladrão bom. Ele pode vir toda semana. || que|um|bom|ladrão|ele|pode|vir|toda|semana
L: Wait. He missed one place, behind the door. || Espere. Faltou um lugar, atrás da porta. || espere|ele|deixou passar|um|lugar|atrás de|a|porta
One footprint! It’s long, and it’s very narrow. || Uma pegada! É comprida e muito estreita. || uma|pegada|ela é|comprida|e|ela é|muito|estreita
Nobody at this station wears shoes like that. || Ninguém nesta estação usa sapatos assim. || ninguém|em|esta|estação|usa|sapatos|como|esse
D: My feet hurt when I look at it. || Meus pés doem só de olhar para ela. || meus|pés|doem|quando|eu|olho|para|ela
N: Then a small boy came in. || Aí entrou um menininho. || então|um|pequeno|menino|veio|para dentro
B: Excuse me. I lost my tooth. || Com licença. Eu perdi o meu dente. || com licença|(a mim)|eu|perdi|meu|dente
L: On the train? || No trem? || em|o|trem
B: Yes. It was in my mouth, and then it was in my apple, and now I don’t know. || Foi. Ele estava na minha boca, depois estava na minha maçã, e agora eu não sei. || sim|ele|estava|em|minha|boca|e|depois|ele|estava|em|minha|maçã|e|agora|eu|não|sei
I need it tonight. I want to put it under my pillow. || Eu preciso dele hoje à noite. Quero pôr embaixo do meu travesseiro. || eu|preciso|dele|hoje à noite|eu|quero|(para)|pôr|ele|embaixo de|meu|travesseiro
D: We don’t have your tooth. But somebody left this for you. || Nós não temos o seu dente. Mas alguém deixou isto para você. || nós|não|temos|seu|dente|mas|alguém|deixou|isto|para|você
B: A coin! Thank you! || Uma moeda! Obrigado! || uma|moeda|obrigado|(a você)
L: Who left it, Dora? || Quem deixou, Dora? || quem|deixou|ela
D: I did. Just now. || Fui eu. Agorinha. || eu|fiz isso|bem|agora
N: That evening, Leo turned on the green radio, and they heard a voice that they knew. || Naquela noite, Leo ligou o rádio verde, e eles ouviram uma voz que conheciam. || aquela|noite|ligou|(ligar)|o|verde|rádio|e|eles|ouviram|uma|voz|que|eles|conheciam
M: Good evening from Green_Lake. This is Max. || Boa noite, direto de Green Lake. Aqui é o Max. || boa|noite|de|este|é
This is a song about a suitcase, and about a friend who kept it for me. || Esta é uma música sobre uma mala, e sobre uma amiga que a guardou para mim. || esta|é|uma|música|sobre|uma|mala|e|sobre|uma|amiga|que|guardou|ela|para|mim
L: Dora, are you crying? || Dora, você está chorando? || está|você|chorando
D: No. It’s the flour. || Não. É a farinha. || não|é|a|farinha
L: Dora, there’s no flour now. || Dora, não tem mais farinha. || há|nenhuma|farinha|agora
`,ask:[
["Why did Leo put flour on the floor?",["He wanted to see footprints.","He was making a cake for Dora.","He wanted Dora to clean it."],"*If somebody comes in, they’ll leave footprints!*"],
["What did Dora do for the cold girl?",["She gave her a coat.","She made her some hot tea.","She called her mother."],"*I gave her mine.*"],
["What do the shoes look like?",["They’re long and narrow.","They’re short and very wide.","They’re small and dirty."],"*It’s long, and it’s very narrow.*"],
["Who is the song about?",["A friend who kept a suitcase.","A girl who lost her blue coat.","A thief who cleaned the floor."],"*This is a song about a suitcase, and about a friend who kept it for me.*"]]},

{title:"A Different Man",pt:"Um outro homem",art:"serie2_3",text:`
N: Two days later, a tall man came into the office with flowers. || Dois dias depois, um homem alto entrou no escritório com flores. || dois|dias|depois|um|alto|homem|veio|(para dentro)|o|escritório|com|flores
S: Good morning, Dora. || Bom dia, Dora. || bom|dia (manhã)
L: I know you! You’re Mr. Stone! || Eu conheço o senhor! É o senhor Stone! || eu|conheço|você|você é|senhor
You said that the red suitcase was yours! || O senhor disse que a mala vermelha era sua! || você|disse|que|a|vermelha|mala|era|sua
S: That was a year ago. I’m a different man now. || Isso foi há um ano. Eu sou outro homem agora. || isso|foi|um|ano|atrás|eu sou|um|diferente|homem|agora
D: What did you lose this time, Mr. Stone? || O que o senhor perdeu desta vez, senhor Stone? || o que|(pergunta no passado)|você|perdeu|esta|vez|senhor
S: Nothing. Is it true that you’re leaving? || Nada. É verdade que a senhora vai embora? || nada|é|isso|verdade|que|você está|saindo
D: In three weeks. || Daqui a três semanas. || em|três|semanas
S: Three weeks. That’s too soon for me. || Três semanas. É cedo demais para mim. || três|semanas|isso é|demais|cedo|para|mim
L: Too soon? Why? || Cedo demais? Por quê? || demais|cedo|por quê
S: Oh... too soon for everybody. These are for you. || Ah... cedo demais para todo mundo. Estas são para a senhora. || oh|demais|cedo|para|todo mundo|estas|são|para|você
D: Did you steal them? || O senhor roubou? || (pergunta no passado)|você|roubou|elas
S: I bought them! I have the receipt! || Eu comprei! Tenho o recibo! || eu|comprei|elas|eu|tenho|o|recibo
D: Then thank you. Nobody has ever brought me flowers here. || Então obrigada. Ninguém nunca me trouxe flores aqui. || então|obrigada|(a você)|ninguém|tem|alguma vez|trazido|para mim|flores|aqui
S: Nobody? In thirty years? || Ninguém? Em trinta anos? || ninguém|em|trinta|anos
D: One day, somebody left a fish. || Um dia, alguém deixou um peixe. || um|dia|alguém|deixou|um|peixe
N: Mr. Stone looked at everything on the walls. || O senhor Stone olhou tudo o que havia nas paredes. || senhor|olhou|para|tudo|em|as|paredes
S: You’ve kept everything so clean. || A senhora conservou tudo tão limpo. || você tem|mantido|tudo|tão|limpo
L: We have help. || Nós temos ajuda. || nós|temos|ajuda
S: Do you? || Têm? || (pergunta)|vocês
L: Yes. Somebody comes at night. He leaves old things, and he cleans the floor. || Temos. Alguém vem à noite. Ele deixa coisas velhas e limpa o chão. || sim|alguém|vem|de|noite|ele|deixa|velhas|coisas|e|ele|limpa|o|chão
S: How strange. Oh, look at the time. My train is leaving. || Que estranho. Ah, olhe a hora. Meu trem está saindo. || que|estranho|oh|olhe|para|a|hora|meu|trem|está|saindo
D: The fast one? || O rápido? || o|rápido|(trem)
S: No. I take the slow one now. || Não. Agora eu pego o lento. || não|eu|pego|o|lento|(trem)|agora
N: After he left, Leo looked at the floor. || Depois que ele foi embora, Leo olhou para o chão. || depois que|ele|saiu|olhou|para|o|chão
L: Dora, did you see his shoes? || Dora, você viu os sapatos dele? || (pergunta no passado)|você|viu|dele|sapatos
D: Yes. They were old and wide. He looked comfortable. || Vi. Eram velhos e largos. Ele parecia bem à vontade. || sim|eles|eram|velhos|e|largos|ele|parecia|confortável
L: So it isn’t him. || Então não é ele. || então|isso|não é|ele
D: Why did you think it was? || Por que você achou que era? || por que|(pergunta no passado)|você|achou|isso|era
L: He’s a thief, Dora! || Ele é um ladrão, Dora! || ele é|um|ladrão
D: A thief takes things. This one brings them back. || Um ladrão leva as coisas. Este traz de volta. || um|ladrão|leva|coisas|este|(homem)|traz|elas|de volta
L: Then we’re looking for the opposite of a thief. || Então a gente está procurando o contrário de um ladrão. || então|nós estamos|procurando|(por)|o|contrário|de|um|ladrão
D: Do you have a word for that? || Você tem uma palavra para isso? || (pergunta)|você|tem|uma|palavra|para|isso
L: No. || Não. || não
D: Neither do I. || Eu também não. || também não|(tenho)|eu
N: On Sunday evening, Leo had another plan. He was going to sleep in the office. || No domingo à noite, Leo tinha outro plano. Ele ia dormir no escritório. || em|domingo|noite|tinha|outro|plano|ele|estava|indo|(futuro)|dormir|em|o|escritório
`,ask:[
["What did Mr. Stone want to know?",["If Dora was leaving.","If the red suitcase was still there.","If Leo had found a thief."],"*Is it true that you’re leaving?*"],
["How did he get the flowers?",["He bought them.","He stole them from a store.","He found them on a train."],"*I bought them! I have the receipt!*"],
["Why does Leo think that it isn’t Mr. Stone?",["His shoes are wide.","He has a new job.","He was on the train that night."],"*They were old and wide.*"]]},

{title:"Two in the Morning",pt:"Duas da manhã",art:"serie2_4",text:`
N: It was two o’clock in the morning, and Leo was sitting behind the guitars. || Eram duas da manhã, e Leo estava sentado atrás dos violões. || (hora)|eram|duas|horas|em|a|manhã|e|estava|sentado|atrás de|os|violões
He had a flashlight, a sandwich, and the green radio. || Ele tinha uma lanterna, um sanduíche e o rádio verde. || ele|tinha|uma|lanterna|um|sanduíche|e|o|verde|rádio
L: I’m not going to sleep. I’m not even tired. || Eu não vou dormir. Nem cansado eu estou. || eu estou|não|indo|(futuro)|dormir|eu estou|não|nem|cansado
N: Five minutes later, he was asleep. || Cinco minutos depois, ele estava dormindo. || cinco|minutos|depois|ele|estava|dormindo
When he woke up, the sun was shining, and there was a blanket on him. || Quando ele acordou, o sol brilhava, e havia um cobertor em cima dele. || quando|ele|acordou|(acordar)|o|sol|estava|brilhando|e|(havia)|havia|um|cobertor|em|ele
Next to him, there was a cup of tea. || Ao lado dele, havia uma xícara de chá. || ao lado|de|ele|(havia)|havia|uma|xícara|de|chá
D: Good morning. Did you catch him? || Bom dia. Você pegou o homem? || bom|dia (manhã)|(pergunta no passado)|você|pegou|ele
L: No. I think he caught me. || Não. Acho que foi ele que me pegou. || não|eu|acho|ele|pegou|a mim
D: The clock is here. || O relógio está aqui. || o|relógio|está|aqui
L: What does the paper say? || O que diz o papel? || o que|(pergunta)|o|papel|diz
D: "It was too slow for me." || "Era lento demais para mim." || ele|era|demais|lento|para|mim
There’s another one, on your blanket. || Tem outro, no seu cobertor. || há|outro|(papel)|em|seu|cobertor
L: What does it say? || O que diz? || o que|(pergunta)|ele|diz
D: "You were too cold for me." || "Você estava com frio demais para mim." || você|estava|demais|com frio|para|mim
N: Leo tried the tea. It was still hot. || Leo provou o chá. Ainda estava quente. || provou|o|chá|ele|estava|ainda|quente
L: The door was locked, and the windows were closed. || A porta estava trancada, e as janelas estavam fechadas. || a|porta|estava|trancada|e|as|janelas|estavam|fechadas
Dora, who has a key to this office? || Dora, quem tem a chave deste escritório? || quem|tem|uma|chave|de|este|escritório
D: You, me, and Tom. || Você, eu e o Tom. || você|eu|e
N: Leo ran to the ticket window. || Leo correu até o guichê. || correu|para|a|de passagens|janela
T: Good morning, Leo. Do you want me to say something again? || Bom dia, Leo. Você quer que eu diga alguma coisa de novo? || bom|dia (manhã)|(pergunta)|você|quer|a mim|(para)|dizer|alguma coisa|de novo
L: Not today. Where’s your key to the lost and found? || Hoje não. Cadê a sua chave do achados e perdidos? || não|hoje|onde está|sua|chave|de|o|perdidos|e|achados
T: I gave it to the man who cleans the station at night. || Eu dei para o homem que limpa a estação à noite. || eu|dei|ela|para|o|homem|que|limpa|a|estação|de|noite
He started two months ago. He’s very good. || Ele começou há dois meses. É muito bom. || ele|começou|dois|meses|atrás|ele é|muito|bom
L: What’s his name? || Como ele se chama? || qual é|dele|nome
T: I never asked. He’s quiet, and he always takes the slow train home. || Eu nunca perguntei. Ele é calado, e sempre pega o trem lento para casa. || eu|nunca|perguntei|ele é|calado|e|ele|sempre|pega|o|lento|trem|para casa
L: The slow train. Where have I heard that? || O trem lento. Onde foi que eu ouvi isso? || o|lento|trem|onde|tenho|eu|ouvido|isso
T: From me, just now. || De mim, agorinha. || de|mim|bem|agora
N: When Leo came back, Dora wasn’t there. || Quando Leo voltou, Dora não estava lá. || quando|veio|de volta|não estava|lá
Her old book was on the desk, open to page one. || O livro velho dela estava na mesa, aberto na página um. || dela|velho|livro|estava|em|a|mesa|aberto|em|página|um
L: "One silver whistle. It was on my desk this morning." || "Um apito de prata. Estava na minha mesa hoje de manhã." || um|de prata|apito|ele|estava|em|minha|mesa|esta|manhã
"Name: Dora." || "Nome: Dora." || nome
`,ask:[
["What did the man do for Leo?",["He gave him a blanket.","He made him a sandwich.","He opened the window for him."],"*there was a blanket on him.*"],
["Who has Tom’s key now?",["The man who cleans at night.","The man who sings on the radio.","The man who announces the trains."],"*I gave it to the man who cleans the station at night.*"],
["Who lost the silver whistle?",["Dora.","Tom.","Max."],"*Name: Dora.*"]]},

{title:"Page One",pt:"Página um",art:"serie2_5",text:`
N: Leo didn’t say anything until the end of the day. || Leo não disse nada até o fim do dia. || não|disse|nada|até|o|fim|de|o|dia
L: Dora, I read page one. I’m sorry. || Dora, eu li a página um. Desculpe. || eu|li|página|um|eu estou|(peço desculpas)
D: I left it open, Leo. I don’t forget things. || Eu deixei aberto, Leo. Eu não esqueço as coisas. || eu|deixei|ele|aberto|eu|não|esqueço|coisas
L: What happened to your whistle? || O que aconteceu com o seu apito? || o que|aconteceu|com|seu|apito
D: It was my father’s. He worked on these trains. || Era do meu pai. Ele trabalhava nestes trens. || ele|era|meu|do pai|ele|trabalhava|em|estes|trens
He gave it to me on my first day here. || Ele me deu no meu primeiro dia aqui. || ele|deu|ele|para|mim|em|meu|primeiro|dia|aqui
I put it on this desk, and I went to look for a man’s hat. || Eu pus nesta mesa e fui procurar o chapéu de um homem. || eu|pus|ele|em|esta|mesa|e|eu|fui|(para)|procurar|(por)|um|de homem|chapéu
When I came back, the man was gone, and the whistle was gone. || Quando voltei, o homem tinha sumido, e o apito tinha sumido. || quando|eu|vim|de volta|o|homem|estava|sumido|e|o|apito|estava|sumido
L: So you were the first customer. || Então a primeira cliente foi você. || então|você|foi|a|primeira|cliente
D: Yes. I only wanted to work here for a week. || Fui. Eu só queria trabalhar aqui uma semana. || sim|eu|só|queria|(para)|trabalhar|aqui|por|uma|semana
But I thought that somebody would bring it back. || Mas eu achei que alguém ia trazer de volta. || mas|eu|achei|que|alguém|(condicional)|trazer|ele|de volta
L: And you waited for thirty years? || E você esperou trinta anos? || e|você|esperou|por|trinta|anos
D: I was busy, Leo. People lose a lot of umbrellas. || Eu estava ocupada, Leo. As pessoas perdem muito guarda-chuva. || eu|estava|ocupada|as pessoas|perdem|um|monte|de|guarda-chuvas
N: Leo put the small pieces of paper on the desk, next to each other. || Leo pôs os pedacinhos de papel na mesa, um ao lado do outro. || pôs|os|pequenos|pedaços|de|papel|em|a|mesa|ao lado|de|cada|outro
L: Too loud for me. Too small for me. Too difficult for me. Too slow for me. || Alto demais para mim. Pequeno demais para mim. Difícil demais para mim. Lento demais para mim. || demais|barulhento|para|mim|demais|pequeno|para|mim|demais|difícil|para|mim|demais|lento|para|mim
Dora, people don’t write like that. But I know somebody who talks like that! || Dora, ninguém escreve assim. Mas eu conheço alguém que fala assim! || as pessoas|não|escrevem|como|isso|mas|eu|conheço|alguém|que|fala|como|isso
D: Who? || Quem? || quem
L: "That’s too soon for me!" || "É cedo demais para mim!" || isso é|demais|cedo|para|mim
And last year, when you said that there was no fast train? || E no ano passado, quando você disse que não havia trem rápido? || e|passado|ano|quando|você|disse|que|(havia)|havia|nenhum|rápido|trem
D: "It was fast for me." || "Para mim foi rápido." || ele|foi|rápido|para|mim
L: And now he takes the slow one! || E agora ele pega o lento! || e|agora|ele|pega|o|lento|(trem)
D: But his shoes were wide. || Mas os sapatos dele eram largos. || mas|dele|sapatos|eram|largos
L: He works here at night. He saw the flour, and he bought different shoes! || Ele trabalha aqui à noite. Ele viu a farinha e comprou sapatos diferentes! || ele|trabalha|aqui|de|noite|ele|viu|a|farinha|e|ele|comprou|diferentes|sapatos
D: So Mr. Stone took my whistle. || Então o senhor Stone levou o meu apito. || então|senhor|levou|meu|apito
L: I’m going to wait for him tonight, and this time I won’t sleep! || Eu vou esperar por ele hoje à noite, e desta vez não vou dormir! || eu estou|indo|(futuro)|esperar|por|ele|hoje à noite|e|esta|vez|eu|não vou|dormir
D: No, Leo. If you catch him, he’ll be a thief again. || Não, Leo. Se você pegar o homem, ele vai ser um ladrão de novo. || não|se|você|pegar|ele|ele vai|ser|um|ladrão|de novo
Let him finish. || Deixe ele terminar. || deixe|ele|terminar
N: Dora took a piece of paper, and she wrote something on it. || Dora pegou um pedaço de papel e escreveu uma coisa nele. || pegou|um|pedaço|de|papel|e|ela|escreveu|alguma coisa|em|ele
Then she put it on shelf nine, and she went home. || Depois ela pôs o papel na prateleira nove e foi para casa. || então|ela|pôs|ele|em|prateleira|nove|e|ela|foi|para casa
Leo couldn’t wait. He read it. || Leo não aguentou esperar. Ele leu. || não conseguiu|esperar|ele|leu|ele
L: "The door is open during the day, too." || "A porta também fica aberta de dia." || a|porta|está|aberta|durante|o|dia|também
`,ask:[
["Who gave Dora the whistle?",["Her father.","Her first customer.","A man who lost his hat."],"*He gave it to me on my first day here.*"],
["How did Leo know that it was Mr. Stone?",["He always says \"for me\".","He always buys flowers for Dora.","He left his name on the paper."],"*But I know somebody who talks like that!*"],
["Why doesn’t Dora want to catch him?",["She wants him to finish.","She’s scared of him.","She doesn’t need her whistle now."],"*Let him finish.*"],
["What does Dora’s paper tell him?",["He can come during the day.","He has to give back Tom’s key.","He must not clean the floor again."],"*The door is open during the day, too.*"]]},

{title:"Too Heavy for Me",pt:"Pesado demais para mim",art:"serie2_6",text:`
N: For two weeks, nothing happened. Then it was Dora’s last Friday, and there was a very big cake on the desk. || Durante duas semanas, nada aconteceu. Aí chegou a última sexta-feira da Dora, e havia um bolo muito grande na mesa. || por|duas|semanas|nada|aconteceu|então|(tempo)|era|última|sexta-feira|e|(havia)|havia|um|muito|grande|bolo|em|a|mesa
D: Did somebody leave it on the train? || Alguém esqueceu no trem? || (pergunta no passado)|alguém|deixou|ele|em|o|trem
L: No, I bought it. I have the receipt. || Não, eu comprei. Tenho o recibo. || não|eu|comprei|ele|eu|tenho|o|recibo
N: At ten minutes to five, a tall man opened the door. || Às dez para as cinco, um homem alto abriu a porta. || em|dez|minutos|para|cinco|um|alto|homem|abriu|a|porta
S: Good afternoon. I found something. || Boa tarde. Eu achei uma coisa. || boa|tarde|eu|achei|alguma coisa
D: Rule one, Mr. Stone. I ask the questions. What did you find? || Regra um, senhor Stone. Quem faz as perguntas sou eu. O que o senhor achou? || regra|um|senhor|eu|faço|as|perguntas|o que|(pergunta no passado)|você|achou
S: A silver whistle. || Um apito de prata. || um|de prata|apito
D: Where was it? || Onde ele estava? || onde|estava|ele
S: In my pocket. For thirty years. || No meu bolso. Há trinta anos. || em|meu|bolso|por|trinta|anos
L: Why didn’t you sell it? || Por que o senhor não vendeu? || por que|não|você|vendeu|ele
S: I tried. I was young, and I stole things on these trains every day. || Eu tentei. Eu era jovem e roubava coisas nestes trens todo dia. || eu|tentei|eu|era|jovem|e|eu|roubava|coisas|em|estes|trens|todo|dia
I sold almost everything. But I kept five things. || Vendi quase tudo. Mas guardei cinco coisas. || eu|vendi|quase|tudo|mas|eu|guardei|cinco|coisas
D: Why those five? || Por que essas cinco? || por que|essas|cinco
S: Because I had seen the people who were looking for them. || Porque eu tinha visto as pessoas que estavam procurando por elas. || porque|eu|tinha|visto|as|pessoas|que|estavam|procurando|por|elas
You were looking for my hat, Dora. I saw you through the window. || A senhora estava procurando o meu chapéu, Dora. Eu vi pela janela. || você|estava|procurando|(por)|meu|chapéu|eu|vi|você|através de|a|janela
You looked for an hour. And I had your whistle. || A senhora procurou durante uma hora. E eu estava com o seu apito. || você|procurou|por|uma|hora|e|eu|tinha|seu|apito
N: He put it on the desk, with a small piece of paper. || Ele pôs o apito na mesa, com um pedacinho de papel. || ele|pôs|ele|em|a|mesa|com|um|pequeno|pedaço|de|papel
L: "It was too heavy for me." || "Era pesado demais para mim." || ele|era|demais|pesado|para|mim
But it’s a whistle! It’s lighter than my lunch! || Mas é um apito! É mais leve que o meu almoço! || mas|ele é|um|apito|ele é|mais leve|que|meu|almoço
D: Not for him, Leo. || Para ele, não, Leo. || não|para|ele
L: And the red suitcase? Why did you want it? || E a mala vermelha? Por que o senhor queria a mala? || e|a|vermelha|mala|por que|(pergunta no passado)|você|queria|ela
S: I wanted to put the five things in it, and leave it at your door. || Eu queria pôr as cinco coisas dentro dela e deixar na sua porta. || eu|queria|(para)|pôr|as|cinco|coisas|em|ela|e|deixar|ela|em|sua|porta
I didn’t have a suitcase. I had sold them all. || Eu não tinha mala. Tinha vendido todas. || eu|não|tinha|uma|mala|eu|tinha|vendido|elas|todas
D: You could have asked. || O senhor podia ter pedido. || você|podia|ter|pedido
S: If I had known how to ask, I wouldn’t have been a thief. || Se eu soubesse pedir, não teria sido ladrão. || se|eu|tivesse|sabido|como|(para)|pedir|eu|não (condicional)|ter|sido|um|ladrão
Then, two months ago, I heard a song on the radio. || Aí, há dois meses, eu ouvi uma música no rádio. || então|dois|meses|atrás|eu|ouvi|uma|música|em|o|rádio
Somebody had kept an old suitcase, and a man had started again. || Alguém tinha guardado uma mala velha, e um homem tinha começado de novo. || alguém|tinha|guardado|uma|velha|mala|e|um|homem|tinha|começado|de novo
N: Dora picked up the whistle. She didn’t speak for a long time. || Dora pegou o apito. Ela ficou um bom tempo sem falar. || pegou|(pegar)|o|apito|ela|não|falou|por|um|longo|tempo
D: Leo needs somebody here. Somebody who cleans, and who knows how thieves think. || O Leo precisa de alguém aqui. Alguém que limpe e que saiba como os ladrões pensam. || precisa|alguém|aqui|alguém|que|limpa|e|que|sabe|como|os ladrões|pensam
S: Me? I’m thirty years late. || Eu? Estou trinta anos atrasado. || eu|eu estou|trinta|anos|atrasado
L: What happened? || O que aconteceu? || o que|aconteceu
S: I got lost. || Eu me perdi. || eu|fiquei|perdido
D: Then you came to the right place. || Então o senhor veio ao lugar certo. || então|você|veio|para|o|certo|lugar
N: At five o’clock, Dora was standing next to the train with a small bag. || Às cinco horas, Dora estava ao lado do trem com uma bolsa pequena. || em|cinco|horas|estava|de pé|ao lado|de|o|trem|com|uma|pequena|bolsa
She was going to visit an old friend who sings. || Ela ia visitar um velho amigo que canta. || ela|estava|indo|(futuro)|visitar|um|velho|amigo|que|canta
L: Good afternoon. The five o’clock train to Green_Lake is on platform four. || Boa tarde. O trem das cinco para Green Lake está na plataforma quatro. || boa|tarde|o|cinco|horas|trem|para|está|em|plataforma|quatro
It can’t leave yet. We’re waiting for something. || Ele ainda não pode partir. Estamos esperando uma coisa. || ele|não pode|partir|ainda|nós estamos|esperando|por|alguma coisa
N: Dora smiled, and she blew her father’s whistle for the first time. || Dora sorriu e soprou o apito do pai pela primeira vez. || sorriu|e|ela|soprou|dela|do pai|apito|por|a|primeira|vez
And the train left. || E o trem partiu. || e|o|trem|partiu
On Monday, the phone on the desk rang. || Na segunda-feira, o telefone da mesa tocou. || em|segunda-feira|o|telefone|em|a|mesa|tocou
S: Lost and found. || Achados e perdidos. || perdidos|e|achados
D: Is it still there? || Ela ainda está aí? || está|ela|ainda|aí
S: Is what still there? || Ela o quê? || está|o que|ainda|aí
D: My chair. || A minha cadeira. || minha|cadeira
S: Yes. But Leo is sitting in it. || Está. Mas o Leo está sentado nela. || sim|mas|está|sentado|em|ela
D: Good. || Ótimo. || bom
`,ask:[
["Why didn’t he sell the five things?",["He had seen the people who lost them.","They were too old, and nobody wanted to buy them.","He had bought them for his family."],"*Because I had seen the people who were looking for them.*"],
["Why did he want the red suitcase last year?",["He wanted to bring the things back in it.","He knew that Max’s money was inside it.","He wanted to travel to Green Lake with Max."],"*I wanted to put the five things in it, and leave it at your door.*"],
["What will Mr. Stone do now?",["He’ll work with Leo.","He’ll go away with Dora.","He’ll sing on the radio."],"*Leo needs somebody here.*"],
["What was still there on Monday?",["Dora’s chair.","Dora’s whistle.","Dora’s cake."],"*My chair.*"]]}
],
/* a forma que aparece na série leva à palavra do cartão */
forms:"have had|work worked works|year years|be was were been|go going went gone|week weeks|count counted|umbrella umbrellas|guitar guitars|open opened|look looked looking|radio radios|lock locked|come came comes|say says said|break breaks|sleep sleeping|think thinks thought|wear wearing wears|leave left leaves|take took takes|write wrote|turn turned|page pages|slow slowly|stop stopped|bring brought brings|happen happened|give gave|laugh laughed|thing things|know knew known knows|footprint footprints|clean cleaned cleans|miss missed|shoe shoes|foot feet|hear heard|keep kept|cry crying|day days|flower flowers|buy bought|wall walls|sit sitting|minute minutes|wake woke|shine shining|catch caught|try tried|window windows|close closed|run ran|start started|month months|ask asked|train trains|want wanted|wait waited waiting|piece pieces|talk talks|see saw seen|question questions|steal stole|sell sold|can could|pick picked|need needs|get got|stand standing|sing sings|smile smiled|blow blew|ring rang",
base:"lost=perdido; perdeu: é o passado de lose|found=achado; achou: é o passado de find|will=marca o futuro|without=sem|same=mesmo, mesma|thing=coisa|good=bom, boa|friday=sexta-feira|everything=tudo|hundred=cem|yellow=amarelo|nine=nove|look=olhar; look at: olhar para|back=de volta|again=de novo|name=nome|piece=pedaço|paper=papel|too=também|because=porque|nobody=ninguém|into=para dentro de|yet=ainda|out=para fora|desk=balcão; escrivaninha|first=primeiro, primeira|down=para baixo|most=a maior parte; mais|page=página|slow=lento, lenta|stop=parar|green=verde|oh=ah|somebody=alguém|ago=atrás: years ago, anos atrás|happen=acontecer|cold=frio, fria|another=outro, outra|mine=meu, minha|many=muitos, muitas|still=ainda|only=só|more=mais|important=importante|all=todos, todas; todo|over=por cima de; all over: por todo o|if=se|place=lugar|foot=pé|mouth=boca|tonight=hoje à noite|just=só|voice=voz|about=sobre|suitcase=mala|mr=senhor (antes do nome)|red=vermelho|yours=seu, sua|different=diferente|time=tempo; hora|nothing=nada|true=verdadeiro; verdade|leaving=saindo, partindo|ever=alguma vez; com not ou nobody: nunca|after=depois de|opposite=contrário|word=palavra|neither=também não; nenhum dos dois|sandwich=sanduíche|even=até; not even: nem|wake=acordar (wake up)|up=para cima|sun=sol|hot=quente; com calor|silver=prata; de prata|anything=alguma coisa; com not: nada|until=até|end=fim|sorry=desculpe; I’m sorry: sinto muito|would=ia, faria: marca o que aconteceria|lot=a lot: muito|each=cada|other=outro, outra|let=deixar|during=durante|almost=quase|through=através de, por|lighter=mais leve|than=que, do que (comparando)|pick=escolher; pick up: pegar do chão ou da mesa|thieves=ladrões"};
(root.EnglishSeriesData=root.EnglishSeriesData||{}).s2=SERIES;
if(typeof module!=="undefined")module.exports=SERIES;
})(typeof window!=="undefined"?window:globalThis);
