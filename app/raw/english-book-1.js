/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Livro 1, nível Começo: The Midnight Bus. História própria, com as palavras do Começo 1 ao 8.
   Cada linha é "inglês || português || o que cada palavra quer dizer nesta frase", uma por palavra, na ordem.
   there_is é uma peça só; nome de gente não leva significado; / no começo é linha nova, quando fala outra pessoa.
   Linha em branco separa os parágrafos. Só é carregado quando o livro abre. */
(function(root){
"use strict";
const BOOK={id:"b1",title:"The Midnight Bus",pt:"O ônibus da meia-noite",level:"Começo",after:"c8",art:"bus1",
about:"Toda noite, o mesmo homem leva uma caixa ao aeroporto. Ele nunca viaja. De manhã, a caixa volta vazia.",
names:"vera leo ana clara otto reed joan".split(" "),
/* palavras que não são do Começo 1 a 8: no máximo duas novas por capítulo */
news:[[],[],[["last","último"],["Saturday","sábado"]],[["Mrs.","senhora (antes do nome)"]],[["nobody","ninguém"],["key","tecla"]],[["idea","ideia"],["poster","cartaz"]],[["wrong","errado"]],[["white","branco"],["song","música, canção"]]],
chapters:[
{title:"The Man with the Box",pt:"O homem da caixa",art:"bus1",text:`
Vera is a bus_driver. || Vera é motorista de ônibus. || é|uma|motorista de ônibus
She drives the midnight bus. || Ela dirige o ônibus da meia-noite. || ela|dirige|o|da meia-noite|ônibus
Her bus is big, blue and very old, and she loves it. || O ônibus dela é grande, azul e muito velho, e ela o adora. || dela|ônibus|é|grande|azul|e|muito|velho|e|ela|adora|ele (o ônibus)

At midnight, the city is quiet. || À meia-noite, a cidade está silenciosa. || à (hora)|meia-noite|a|cidade|está|silenciosa
The stores are not open, and the streets are empty. || As lojas não estão abertas, e as ruas estão vazias. || as|lojas|estão|não|abertas|e|as|ruas|estão|vazias
When people sleep on the bus, Vera sings. || Quando as pessoas dormem no ônibus, Vera canta. || quando|as pessoas|dormem|em|o|ônibus|canta

Four people ride this bus every night. || Quatro pessoas andam neste ônibus toda noite. || quatro|pessoas|andam em|este|ônibus|toda|noite
Ana is a nurse at the hospital. || Ana é enfermeira no hospital. || é|uma|enfermeira|em|o|hospital
Her son, Leo, is ten, and he is always hungry. || O filho dela, Leo, tem dez anos e está sempre com fome. || dela|filho|tem (idade)|dez|e|ele|está|sempre|com fome
They live near the airport. || Eles moram perto do aeroporto. || eles|moram|perto de|o|aeroporto
A woman with a black bag writes numbers in a small book. || Uma mulher de bolsa preta escreve números em um caderno pequeno. || uma|mulher|com|uma|preta|bolsa|escreve|números|em|um|pequeno|caderno
She never speaks. || Ela nunca fala. || ela|nunca|fala

And there_is an old man with a black hat and a brown box. || E há um velho de chapéu preto, com uma caixa marrom. || e|há|um|velho|homem|com|um|preto|chapéu|e|uma|marrom|caixa
The box is small, but he carries it with two hands. || A caixa é pequena, mas ele a carrega com as duas mãos. || a|caixa|é|pequena|mas|ele|carrega|ela (a caixa)|com|duas|mãos
Every night, he rides to the airport, but he never flies. || Toda noite, ele vai de ônibus até o aeroporto, mas nunca viaja de avião. || toda|noite|ele|vai de ônibus|até|o|aeroporto|mas|ele|nunca|viaja de avião

At six in the morning, he rides home. || Às seis da manhã, ele volta para casa. || às (hora)|seis|de|a|manhã|ele|vai de ônibus|para casa
His hands are dirty, and the box is empty. || As mãos dele estão sujas, e a caixa está vazia. || dele|mãos|estão|sujas|e|a|caixa|está|vazia

“What is in that box?” Leo asks Vera. || “O que tem naquela caixa?”, Leo pergunta a Vera. || o que|está|dentro de|aquela|caixa|pergunta
Vera does_not know. || Vera não sabe. || não|sabe
But it’s a very good question. || Mas é uma pergunta muito boa. || mas|é (it is)|uma|muito|boa|pergunta
`,ask:[
["Where does the old man ride every night?",["To the airport.","To the hospital.","To the station."],"*Every night, he rides to the airport, but he never flies.*"],
["At six in the morning, the box is…",["empty.","heavy.","dirty."],"*His hands are dirty, and the box is empty.*"],
["When does Vera sing?",["When people sleep on the bus.","When the bus is empty.","When Leo is hungry."],"*When people sleep on the bus, Vera sings.*"]]},

{title:"Three Questions",pt:"Três perguntas",art:"bus2",text:`
It is Sunday night, and Leo does_not want his bread and cheese. || É domingo à noite, e Leo não quer o pão com queijo dele. || (não se traduz)|é|domingo|noite|e|não|quer|dele|pão|e|queijo
He wants an answer. || Ele quer uma resposta. || ele|quer|uma|resposta
He walks to the old man and looks at the box. || Ele anda até o velho e olha para a caixa. || ele|anda|até|o|velho|homem|e|olha|para|a|caixa

“Can I ask you three questions?” says Leo. || “Posso fazer três perguntas ao senhor?”, diz Leo. || posso|eu|fazer (perguntas)|ao senhor|três|perguntas|diz
/ “Yes,” says the old man. || “Pode”, diz o velho. || sim|diz|o|velho|homem
“And that’s one.” || “E essa já é uma.” || e|essa é (that is)|uma

“No!” says Leo. || “Não!”, diz Leo. || não|diz
He touches the box. || Ele encosta na caixa. || ele|encosta em|a|caixa
“Can I eat it?” || “Posso comer?” || posso|eu|comer|isso
/ “No,” says the old man. || “Não”, diz o velho. || não|diz|o|velho|homem
“And that’s two.” || “E com essa são duas.” || e|essa é (that is)|duas

“Leo!” says his mother. || “Leo!”, diz a mãe dele. || diz|dele|mãe
“You have one question now.” || “Agora você tem uma pergunta.” || você|tem|uma|pergunta|agora

Leo does_not speak for ten minutes. || Leo não fala por dez minutos. || não|fala|por (tempo)|dez|minutos
For Leo, that is a very long time. || Para o Leo, isso é muito tempo. || para|isso|é|um|muito|longo|tempo
Then he asks, “What is in the box?” || Então ele pergunta: “O que tem na caixa?” || então|ele|pergunta|o que|está|dentro de|a|caixa

The old man looks at him. || O velho olha para ele. || o|velho|homem|olha|para|ele
“Music,” he says. || “Música”, ele diz. || música|ele|diz

Leo looks at the box, but he can’t hear music. || Leo olha para a caixa, mas não consegue ouvir música. || olha|para|a|caixa|mas|ele|não consegue|ouvir|música

At the airport, everybody says good night. || No aeroporto, todo mundo diz boa noite. || em|o|aeroporto|todo mundo|diz|boa|noite
Now the bus is empty, and Vera cleans it. || Agora o ônibus está vazio, e Vera o limpa. || agora|o|ônibus|está|vazio|e|limpa|ele (o ônibus)
Near the door, she finds an old photo. || Perto da porta, ela acha uma foto antiga. || perto de|a|porta|ela|acha|uma|antiga|foto
In the photo, a beautiful young woman is at a piano. || Na foto, uma mulher jovem e bonita está ao piano. || em|a|foto|uma|bonita|jovem|mulher|está|diante de|um|piano
Behind her, there_is a big window. || Atrás dela, há uma janela grande. || atrás de|ela|há|uma|grande|janela
And in the window, there_is a plane. || E na janela há um avião. || e|em|a|janela|há|um|avião
`,ask:[
["What is in the box? What does the old man say?",["Music.","Bread and cheese.","A photo."],"*“Music,” he says.*"],
["Why does Leo have one question now, not three?",["“Can I ask?” and “Can I eat it?” are two questions.","The old man is angry with him.","His mother asks two questions."],"O velho conta cada pergunta: *that’s one*, *that’s two*."],
["What does Vera find on the bus?",["A photo of a woman at a piano.","A small book with numbers.","The old man’s hat."],"*Near the door, she finds an old photo. In the photo, a beautiful young woman is at a piano.*"]]},

{title:"The Woman in the Photo",pt:"A mulher da foto",art:"bus3",text:`
On Monday, the old man is at the station early. || Na segunda-feira, o velho está cedo na estação. || em (dia)|segunda-feira|o|velho|homem|está|em|a|estação|cedo
He looks under every bench. || Ele olha embaixo de cada banco. || ele|olha|embaixo de|cada|banco (de sentar)
“Is this your photo?” asks Vera. || “Esta foto é sua?”, pergunta Vera. || é|esta|sua|foto|pergunta

“Yes!” he says. || “É!”, ele diz. || sim|ele|diz
“This is Clara, my wife.” || “Esta é a Clara, minha esposa.” || esta|é|minha|esposa
/ “She’s beautiful,” says Ana. || “Ela é linda”, diz Ana. || ela é (she is)|linda|diz
“Where is she now?” || “Onde ela está agora?” || onde|está|ela|agora

“In a hospital, in a big city. || “Em um hospital, em uma cidade grande. || em|um|hospital|em|uma|grande|cidade
But she’s well now! || Mas agora ela está bem! || mas|ela está (she is)|bem (de saúde)|agora
She’s home on Sunday. || No domingo ela está em casa. || ela está (she is)|em casa|em (dia)|domingo
Her plane is at midnight.” || O avião dela é à meia-noite.” || dela|avião|é|à (hora)|meia-noite
The old man is very happy. || O velho está muito feliz. || o|velho|homem|está|muito|feliz

Leo looks at the photo. || Leo olha para a foto. || olha|para|a|foto
“I know that window!” he says. || “Eu conheço aquela janela!”, ele diz. || eu|conheço|aquela|janela|ele|diz
“It’s at our airport. || “Ela fica no nosso aeroporto. || ela está (it is)|em|nosso|aeroporto
But there’s no piano at our airport.” || Mas não tem nenhum piano no nosso aeroporto.” || mas|há (there is)|nenhum|piano|em|nosso|aeroporto
/ “No?” says the old man. || “Não?”, diz o velho. || não|diz|o|velho|homem
And he closes his eyes. || E ele fecha os olhos. || e|ele|fecha|dele|olhos

Leo always draws on the bus. || Leo sempre desenha no ônibus. || sempre|desenha|em|o|ônibus
Tonight, he draws the old man and his hat. || Hoje à noite, ele desenha o velho e o chapéu dele. || hoje à noite|ele|desenha|o|velho|homem|e|dele|chapéu
Then he draws the woman with the black bag. || Depois ele desenha a mulher da bolsa preta. || depois|ele|desenha|a|mulher|com|a|preta|bolsa
He can see her small book. || Ele consegue ver o caderno pequeno dela. || ele|consegue|ver|dela|pequeno|caderno
It has numbers in it: four, four, four. || Tem números nele: quatro, quatro, quatro. || ele (o caderno)|tem|números|dentro de|ele (o caderno)|quatro|quatro|quatro

“Do you like numbers?” asks Leo. || “A senhora gosta de números?”, pergunta Leo. || (marca a pergunta)|a senhora|gosta de|números|pergunta
/ She closes the book fast. || Ela fecha o caderno depressa. || ela|fecha|o|caderno|depressa
“No,” she says. || “Não”, ela diz. || não|ela|diz
“I like people.” || “Eu gosto de gente.” || eu|gosto de|gente

At six in the morning, Vera looks at her phone. || Às seis da manhã, Vera olha para o celular. || às (hora)|seis|de|a|manhã|olha|para|dela|celular
“The last midnight bus is on Saturday,” she reads. || “O último ônibus da meia-noite é no sábado”, ela lê. || o|último|da meia-noite|ônibus|é|em (dia)|sábado|ela|lê
`,ask:[
["Who is Clara?",["The old man’s wife.","The woman with the black bag.","Leo’s mother."],"*“This is Clara, my wife.”*"],
["Why is the old man happy?",["His wife is home on Sunday.","He has a new photo of his wife.","Leo has a photo of the airport."],"*“She’s home on Sunday.”*"],
["Where is the window in the photo?",["At the airport.","At the hospital.","At the station."],"*“I know that window!” he says. “It’s at our airport.”*"],
["What does Vera read on her phone?",["There is no midnight bus on Sunday.","Clara’s plane is late.","The old man wants his photo."],"*“The last midnight bus is on Saturday,” she reads.* No domingo já não há."]]},

{title:"Five Nights",pt:"Cinco noites",art:"bus4",text:`
At midnight, Vera opens the bus door, but she does_not say hello. || À meia-noite, Vera abre a porta do ônibus, mas não diz oi. || à (hora)|meia-noite|abre|a|do ônibus|porta|mas|ela|não|diz|oi
“Are you sick?” asks Ana. || “Você está doente?”, pergunta Ana. || está|você|doente|pergunta
/ “No,” says Vera. || “Não”, diz Vera. || não|diz
“I’m angry. || “Estou com raiva. || estou (I am)|com raiva
The last midnight bus is on Saturday.” || O último ônibus da meia-noite é no sábado.” || o|último|da meia-noite|ônibus|é|em (dia)|sábado

“Why?” asks Leo. || “Por quê?”, pergunta Leo. || por quê|pergunta
/ “A bus needs many people,” says Vera. || “Um ônibus precisa de muita gente”, diz Vera. || um|ônibus|precisa de|muitas|pessoas|diz
“We have four.” || “Nós temos quatro.” || nós|temos|quatro

Ana looks at her son. || Ana olha para o filho. || olha|para|dela|filho
“I finish work late, and we don’t_have a car,” she says. || “Eu termino o trabalho tarde, e nós não temos carro”, ela diz. || eu|termino|trabalho|tarde|e|nós|não temos|um|carro|ela|diz
“We need this bus.” || “Nós precisamos deste ônibus.” || nós|precisamos de|este|ônibus
/ “And I need this job,” says Vera. || “E eu preciso deste emprego”, diz Vera. || e|eu|preciso de|este|emprego|diz

The old man looks at his photo. || O velho olha para a foto dele. || o|velho|homem|olha|para|dele|foto
“I need six nights,” he says. || “Eu preciso de seis noites”, ele diz. || eu|preciso de|seis|noites|ele|diz
“I have five.” || “Eu tenho cinco.” || eu|tenho|cinco
/ “Six nights for what?” asks Leo. || “Seis noites para quê?”, pergunta Leo. || seis|noites|para|quê|pergunta
/ The old man does_not answer. || O velho não responde. || o|velho|homem|não|responde

“Who can help us?” asks Ana. || “Quem pode nos ajudar?”, pergunta Ana. || quem|pode|ajudar|nos|pergunta
/ “Mrs. Reed,” says Vera. || “A senhora Reed”, diz Vera. || senhora|diz
“They’re her buses. || “Os ônibus são dela. || eles são (they are)|dela|ônibus (vários)
I call her, but she never answers her phone.” || Eu ligo para ela, mas ela nunca atende o telefone.” || eu|ligo para|ela|mas|ela|nunca|atende|dela|telefone

Behind them, the woman with the black bag closes her small book. || Atrás deles, a mulher da bolsa preta fecha o caderno pequeno. || atrás de|eles|a|mulher|com|a|preta|bolsa|fecha|dela|pequeno|caderno
She looks at the street for a long time. || Ela olha para a rua por muito tempo. || ela|olha|para|a|rua|por (tempo)|um|longo|tempo

At the airport, everybody says good night. || No aeroporto, todo mundo diz boa noite. || em|o|aeroporto|todo mundo|diz|boa|noite
The old man walks very fast for an old man. || O velho anda muito rápido para um velho. || o|velho|homem|anda|muito|rápido|para|um|velho|homem
Leo looks at his mother. || Leo olha para a mãe. || olha|para|dele|mãe
His mother looks at Vera. || A mãe dele olha para Vera. || dele|mãe|olha|para
Vera closes the bus door. || Vera fecha a porta do ônibus. || fecha|a|do ônibus|porta
“We have ten minutes,” she says. || “Nós temos dez minutos”, ela diz. || nós|temos|dez|minutos|ela|diz
They walk behind him, and they are very quiet. || Eles andam atrás dele e ficam bem quietos. || eles|andam|atrás de|ele|e|eles|estão|muito|quietos
`,ask:[
["Why is the last midnight bus on Saturday?",["Four people ride it, and that is not many.","Vera is sick.","The airport is not open on Sunday."],"*“A bus needs many people,” says Vera. “We have four.”*"],
["Why does Ana need the bus?",["She works late and has no car.","She starts work early in the morning.","Her car is at the airport."],"*“I finish work late, and we don’t have a car.”*"],
["What does Mrs. Reed have?",["The buses.","A hospital.","A restaurant."],"*“They’re her buses.”*"],
["What do Vera, Ana and Leo do at the airport?",["They walk behind the old man.","They ride home.","They open the box."],"*They walk behind him, and they are very quiet.*"]]},

{title:"Behind the Small Door",pt:"Atrás da porta pequena",art:"bus5",text:`
At the airport, there_is an old restaurant. || No aeroporto, há um restaurante antigo. || em|o|aeroporto|há|um|antigo|restaurante
Nobody eats there now. || Ninguém mais come lá. || ninguém|come|lá|agora
Behind the restaurant, there_is a small door. || Atrás do restaurante, há uma porta pequena. || atrás de|o|restaurante|há|uma|pequena|porta
The old man opens it, and then he closes it. || O velho abre a porta e depois a fecha. || o|velho|homem|abre|ela (a porta)|e|depois|ele|fecha|ela (a porta)

Vera, Ana and Leo are behind a tree. || Vera, Ana e Leo estão atrás de uma árvore. || e|estão|atrás de|uma|árvore
It is a very small tree. || É uma árvore muito pequena. || ela (a árvore)|é|uma|muito|pequena|árvore
Then they hear something, and it is not beautiful. || Então eles ouvem alguma coisa, e não é bonito. || então|eles|ouvem|alguma coisa|e|isso|é|não|bonito
“Is that a cat?” asks Leo. || “Isso é um gato?”, pergunta Leo. || é|isso|um|gato|pergunta

The old man opens the door. || O velho abre a porta. || o|velho|homem|abre|a|porta
“It’s a piano,” he says. || “É um piano”, ele diz. || é (it is)|um|piano|ele|diz
“And I can see six legs behind that tree.” || “E eu consigo ver seis pernas atrás dessa árvore.” || e|eu|consigo|ver|seis|pernas|atrás de|essa|árvore

Behind the small door, there_is a big black piano. || Atrás da porta pequena, há um grande piano preto. || atrás de|a|pequena|porta|há|um|grande|preto|piano
It is open, and twelve keys are not there. || Ele está aberto, e faltam doze teclas. || ele (o piano)|está|aberto|e|doze|teclas|estão|não|lá
The old man opens his box. || O velho abre a caixa dele. || o|velho|homem|abre|dele|caixa
There_are two piano keys in it. || Há duas teclas de piano nela. || há|duas|de piano|teclas|dentro de|ela (a caixa)
“Music!” says Leo. || “Música!”, diz Leo. || música|diz
“There_is music in the box!” || “Tem música na caixa!” || há|música|dentro de|a|caixa

“I fix the keys at home,” says the old man. || “Eu conserto as teclas em casa”, diz o velho. || eu|conserto|as|teclas|em|casa|diz|o|velho|homem
“Then I carry them here, two every night.” || “Depois eu trago as teclas para cá, duas por noite.” || depois|eu|carrego|elas (as teclas)|para cá|duas|cada|noite

He looks at his photo. || Ele olha para a foto dele. || ele|olha|para|dele|foto
“This is Clara’s piano. || “Este é o piano da Clara. || este|é|piano
In this photo, she’s thirty, and she plays here every evening. || Nesta foto, ela tem trinta anos e toca aqui toda noite. || em|esta|foto|ela tem (idade; she is)|trinta|e|ela|toca|aqui|toda|noite
At midnight, she rides home on a big blue bus. || À meia-noite, ela vai para casa em um grande ônibus azul. || à (hora)|meia-noite|ela|vai de ônibus|para casa|em|um|grande|azul|ônibus
And I am the driver.” || E eu sou o motorista.” || e|eu|sou|o|motorista

“A blue bus?” asks Vera. || “Um ônibus azul?”, pergunta Vera. || um|azul|ônibus|pergunta
“My bus?” || “O meu ônibus?” || meu|ônibus
/ “Our bus,” says the old man. || “O nosso ônibus”, diz o velho. || nosso|ônibus|diz|o|velho|homem

“On Sunday, this piano is for Clara. || “No domingo, este piano é para a Clara. || em (dia)|domingo|este|piano|é|para
But it needs twelve keys. || Mas ele precisa de doze teclas. || mas|ele (o piano)|precisa de|doze|teclas
That’s six nights, and I have five. || São seis noites, e eu tenho cinco. || isso é (that is)|seis|noites|e|eu|tenho|cinco
And now there_is no bus on Sunday, and we can’t ride home.” || E agora não há ônibus no domingo, e nós não podemos voltar para casa.” || e|agora|há|nenhum|ônibus|em (dia)|domingo|e|nós|não podemos|ir de ônibus|para casa

Vera looks at Ana, and Ana looks at Leo. || Vera olha para Ana, e Ana olha para Leo. || olha|para|e|olha|para
“You have five nights,” says Vera, “and you have three friends.” || “O senhor tem cinco noites”, diz Vera, “e tem três amigos.” || o senhor|tem|cinco|noites|diz|e|o senhor|tem|três|amigos
`,ask:[
["What is in the box at night?",["Piano keys.","Old photos.","A phone with music."],"*There are two piano keys in it.*"],
["Who can Vera, Ana and Leo hear behind the door?",["The old man at the piano.","Clara at the piano.","A cat in the restaurant."],"*“It’s a piano,” he says.* Quem está lá dentro é o velho."],
["When Clara is thirty, what is the old man’s job?",["He drives the midnight bus.","He plays the piano.","He cooks at the restaurant."],"*“At midnight, she rides home on a big blue bus. And I am the driver.”*"],
["The piano needs twelve keys. Why does the old man need help?",["He carries two keys every night, and he has five nights.","He can’t find the twelve keys.","He can’t open the piano."],"*“Then I carry them here, two every night.” “That’s six nights, and I have five.”*"]]},

{title:"The Horse in the Window",pt:"O cavalo na vitrine",art:"bus6",text:`
Now everybody has a job. || Agora todo mundo tem uma tarefa. || agora|todo mundo|tem|uma|tarefa
Vera carries the box. || Vera carrega a caixa. || carrega|a|caixa
Ana cleans the keys, and the old man fixes them. || Ana limpa as teclas, e o velho as conserta. || limpa|as|teclas|e|o|velho|homem|conserta|elas (as teclas)
Now there_are three keys in the box every night. || Agora há três teclas na caixa toda noite. || agora|há|três|teclas|dentro de|a|caixa|toda|noite
And Leo? || E o Leo? || e
Leo eats cookies and asks many questions. || Leo come biscoitos e faz muitas perguntas. || come|biscoitos|e|faz (perguntas)|muitas|perguntas

“What can I do?” he asks. || “O que eu posso fazer?”, ele pergunta. || o que|posso|eu|fazer|ele|pergunta
/ “What can you do well?” asks the old man. || “O que você sabe fazer bem?”, pergunta o velho. || o que|sabe|você|fazer|bem|pergunta|o|velho|homem
/ “I can eat,” says Leo. || “Eu sei comer”, diz Leo. || eu|sei|comer|diz
“And I can draw.” || “E sei desenhar.” || e|eu|sei|desenhar

Leo opens his book. || Leo abre o caderno dele. || abre|dele|caderno
In it, there_are four people on a bus. || Nele, há quatro pessoas em um ônibus. || em|ele (o caderno)|há|quatro|pessoas|em|um|ônibus
Then he has an idea. || Então ele tem uma ideia. || então|ele|tem|uma|ideia
“Our bus needs people,” he says. || “O nosso ônibus precisa de gente”, ele diz. || nosso|ônibus|precisa de|gente|ele|diz
“And who doesn’t like music?” || “E quem não gosta de música?” || e|quem|não|gosta de|música

He draws a big poster with a bus and a piano. || Ele desenha um cartaz grande, com um ônibus e um piano. || ele|desenha|um|grande|cartaz|com|um|ônibus|e|um|piano
He writes: “Music at the airport! || Ele escreve: “Música no aeroporto! || ele|escreve|música|em|o|aeroporto
Ride the midnight bus on Sunday!” || Ande no ônibus da meia-noite no domingo!” || ande em|o|da meia-noite|ônibus|em (dia)|domingo

“That’s a beautiful horse,” says the old man. || “Que cavalo bonito”, diz o velho. || esse é (that is)|um|bonito|cavalo|diz|o|velho|homem
/ “It’s a bus,” says Leo. || “É um ônibus”, diz Leo. || é (it is)|um|ônibus|diz

“But there’s no bus on Sunday,” says Ana. || “Mas não tem ônibus no domingo”, diz Ana. || mas|há (there is)|nenhum|ônibus|em (dia)|domingo|diz
/ “I know,” says Leo. || “Eu sei”, diz Leo. || eu|sei|diz
“But there_are many people in this city. || “Mas tem muita gente nesta cidade. || mas|há|muitas|pessoas|em|esta|cidade
Can Mrs. Reed say no to them?” || A senhora Reed consegue dizer não a elas?” || consegue|senhora|dizer|não|a|elas (as pessoas)

In the morning, there_are posters at the school, at the hospital and in every store window. || De manhã, há cartazes na escola, no hospital e na vitrine de cada loja. || de|a|manhã|há|cartazes|em|a|escola|em|o|hospital|e|em|cada|de loja|vitrine
People look at them. || As pessoas olham para eles. || as pessoas|olham|para|eles (os cartazes)
“Is that a horse?” they ask. || “Isso é um cavalo?”, elas perguntam. || é|isso|um|cavalo|elas|perguntam

That night, Vera sees a poster in a black bag. || Naquela noite, Vera vê um cartaz dentro de uma bolsa preta. || aquela|noite|vê|um|cartaz|dentro de|uma|preta|bolsa
It is the quiet woman’s bag. || É a bolsa da mulher calada. || ela (a bolsa)|é|a|calada|da mulher|bolsa
“Why does she want a poster?” Vera asks Ana. || “Por que ela quer um cartaz?”, Vera pergunta a Ana. || por que|(marca a pergunta)|ela|quer|um|cartaz|pergunta
Ana doesn’t know. || Ana não sabe. || não|sabe

On Saturday, every key is there. || No sábado, todas as teclas estão lá. || em (dia)|sábado|toda|tecla|está|lá
They carry the piano to the old restaurant. || Eles carregam o piano até o restaurante antigo. || eles|carregam|o|piano|até|o|antigo|restaurante
Leo carries the cookies. || Leo carrega os biscoitos. || carrega|os|biscoitos
“It’s not broken now!” says Leo. || “Não está mais quebrado!”, diz Leo. || ele está (it is)|não|quebrado|agora|diz
“Tomorrow you play, and everybody sings!” || “Amanhã o senhor toca, e todo mundo canta!” || amanhã|o senhor|toca|e|todo mundo|canta

The old man looks at his hands. || O velho olha para as mãos. || o|velho|homem|olha|para|dele|mãos
He does_not answer. || Ele não responde. || ele|não|responde
`,ask:[
["Why does Leo draw a poster?",["He wants many people on the bus.","He wants a horse.","The old man asks for a poster."],"*“Our bus needs people,” he says.*"],
["Leo draws a bus. What do people see?",["A horse.","A cat.","An old man."],"*“Is that a horse?” they ask.*"],
["Who has a poster in her bag?",["The quiet woman on the bus.","Clara.","Ana."],"*Vera sees a poster in a black bag. It is the quiet woman’s bag.*"],
["What does the old man do when Leo says “Tomorrow you play”?",["He looks at his hands and does not answer.","He opens the piano and plays.","He says yes and sings."],"*The old man looks at his hands. He does not answer.*"]]},

{title:"Sixty People and No Bus",pt:"Sessenta pessoas e nenhum ônibus",art:"bus7",text:`
It is late on Sunday night, and there_are sixty people at the station! || É domingo, tarde da noite, e há sessenta pessoas na estação! || (não se traduz)|é|tarde|em (dia)|domingo|noite|e|há|sessenta|pessoas|em|a|estação
There_are students, nurses, grandmothers and babies. || Há estudantes, enfermeiras, avós e bebês. || há|estudantes|enfermeiras|avós|e|bebês
A small girl has a cat in her bag. || Uma menina pequena está com um gato dentro da bolsa. || uma|pequena|menina|tem|um|gato|dentro de|dela|bolsa
But there_is no bus. || Mas não há ônibus. || mas|há|nenhum|ônibus

“I call and I call,” says Vera, “but Mrs. Reed never answers.” || “Eu ligo e ligo”, diz Vera, “mas a senhora Reed nunca atende.” || eu|ligo|e|eu|ligo|diz|mas|senhora|nunca|atende
/ Leo looks at his poster. || Leo olha para o cartaz dele. || olha|para|dele|cartaz
“It’s a bad idea,” he says. || “É uma ideia ruim”, ele diz. || é (it is)|uma|ruim|ideia|ele|diz
/ “Sixty people are here,” says his mother. || “Sessenta pessoas estão aqui”, diz a mãe dele. || sessenta|pessoas|estão|aqui|diz|dele|mãe
“It’s a very good idea.” || “É uma ideia muito boa.” || é (it is)|uma|muito|boa|ideia

Then they hear something big and old. || Então eles ouvem alguma coisa grande e velha. || então|eles|ouvem|alguma coisa|grande|e|velha
It is the blue bus! || É o ônibus azul! || (não se traduz)|é|o|azul|ônibus
But who is the driver? || Mas quem é o motorista? || mas|quem|é|o|motorista

Now the bus is between a bench and a tree. || Agora o ônibus está entre um banco e uma árvore. || agora|o|ônibus|está|entre|um|banco (de sentar)|e|uma|árvore
It is very, very near the tree. || Ele está muito, muito perto da árvore. || ele (o ônibus)|está|muito|muito|perto de|a|árvore
The door opens. || A porta se abre. || a|porta|se abre
It is the woman with the black bag! || É a mulher da bolsa preta! || (não se traduz)|é|a|mulher|com|a|preta|bolsa

“I’m not a good driver,” she says. || “Eu não dirijo bem”, ela diz. || eu sou (I am)|não|uma|boa|motorista|ela|diz
“My name is Joan Reed. || “Meu nome é Joan Reed. || meu|nome|é
These are my buses.” || Estes ônibus são meus.” || estes|são|meus|ônibus (vários)

Nobody speaks. || Ninguém fala. || ninguém|fala
Then the cat says something, and everybody looks at the cat. || Então o gato diz alguma coisa, e todo mundo olha para o gato. || então|o|gato|diz|alguma coisa|e|todo mundo|olha|para|o|gato

“But you ride my bus every night!” says Vera. || “Mas a senhora anda no meu ônibus toda noite!”, diz Vera. || mas|a senhora|anda em|meu|ônibus|toda|noite|diz
/ “Yes, and I write the number four in my book,” says Mrs. Reed. || “Sim, e escrevo o número quatro no meu caderno”, diz a senhora Reed. || sim|e|eu|escrevo|o|número|quatro|em|meu|caderno|diz|senhora
“It’s a bad number for a bus. || “É um número ruim para um ônibus. || é (it is)|um|ruim|número|para|um|ônibus
But a boy eats his dinner on that bus. || Mas um menino janta naquele ônibus. || mas|um|menino|come|dele|jantar|em|aquele|ônibus
His mother sleeps for ten minutes. || A mãe dele dorme por dez minutos. || dele|mãe|dorme|por (tempo)|dez|minutos
The driver knows their names. || A motorista sabe o nome deles. || a|motorista|sabe|deles|nomes
My book is wrong.” || O meu caderno está errado.” || meu|caderno|está|errado

She looks at the people, and then at the tree. || Ela olha para as pessoas, e depois para a árvore. || ela|olha|para|as|pessoas|e|depois|para|a|árvore
“Vera,” she says, “can you drive?” || “Vera”, ela diz, “você pode dirigir?” || ela|diz|pode|você|dirigir

But where is the old man? || Mas onde está o velho? || mas|onde|está|o|velho|homem

Then Vera hears her phone. || Então Vera ouve o celular dela. || então|ouve|dela|celular
“I’m at the airport,” says the old man. || “Estou no aeroporto”, diz o velho. || estou (I am)|em|o|aeroporto|diz|o|velho|homem
“It’s a very long walk. || “É uma caminhada muito longa. || é (it is)|uma|muito|longa|caminhada
Vera, I need help. || Vera, eu preciso de ajuda. || eu|preciso de|ajuda
People want music, and I can’t play the piano!” || As pessoas querem música, e eu não sei tocar piano!” || as pessoas|querem|música|e|eu|não sei|tocar|o|piano
`,ask:[
["Who drives the bus to the station?",["Mrs. Reed.","Vera.","The old man."],"*“My name is Joan Reed. These are my buses.”*"],
["Why does Mrs. Reed write the number four?",["Four people ride the bus.","She has four buses.","It is four in the morning."],"Ela conta quem anda no ônibus. No capítulo 4, Vera diz: *“We have four.”*"],
["Why does she say “My book is wrong”?",["The bus is good for people, and that is not in her book.","There are six people on the bus, not four.","She can’t find her book."],"Ela viu o menino que janta, a mãe que dorme e a motorista que sabe os nomes. No caderno só há um número."],
["Why does the old man need help?",["He can’t play the piano.","He can’t find the airport.","The piano is broken."],"*“People want music, and I can’t play the piano!”*"]]},

{title:"Music at the Airport",pt:"Música no aeroporto",art:"bus8",text:`
At midnight, there_are sixty people in the old restaurant. || À meia-noite, há sessenta pessoas no restaurante antigo. || à (hora)|meia-noite|há|sessenta|pessoas|em|o|antigo|restaurante
It is clean now, and there_are flowers on every table. || Ele está limpo agora, e há flores em todas as mesas. || ele (o restaurante)|está|limpo|agora|e|há|flores|em cima de|cada|mesa
The old man is behind the piano with his hat in his hands. || O velho está atrás do piano, com o chapéu nas mãos. || o|velho|homem|está|atrás de|o|piano|com|dele|chapéu|em|dele|mãos

“I can fix a piano,” he says, “but I can’t play!” || “Eu sei consertar um piano”, ele diz, “mas não sei tocar!” || eu|sei|consertar|um|piano|ele|diz|mas|eu|não sei|tocar
/ “Does your wife know?” asks Leo. || “A sua esposa sabe?”, pergunta Leo. || (marca a pergunta)|sua|esposa|sabe|pergunta

Then the door opens. || Então a porta se abre. || então|a|porta|se abre
It is a small old woman with long white hair. || É uma senhora baixinha, de cabelo branco e comprido. || (não se traduz)|é|uma|pequena|velha|mulher|com|comprido|branco|cabelo
She sees the people. || Ela vê as pessoas. || ela|vê|as|pessoas
Then she sees the piano. || Então ela vê o piano. || então|ela|vê|o|piano

“Otto,” she says, “that piano is broken.” || “Otto”, ela diz, “aquele piano está quebrado.” || ela|diz|aquele|piano|está|quebrado
/ “Not tonight,” says the old man. || “Hoje, não”, diz o velho. || não|hoje à noite|diz|o|velho|homem
/ Clara touches a key. || Clara encosta em uma tecla. || encosta em|uma|tecla
“Can you play it now?” she asks. || “Agora você sabe tocar?”, ela pergunta. || sabe|você|tocar|ele (o piano)|agora|ela|pergunta
/ “No,” he says. || “Não”, ele diz. || não|ele|diz
/ “Good,” says Clara. || “Que bom”, diz Clara. || que bom|diz
“I can.” || “Eu sei.” || eu|sei

She plays an old song. || Ela toca uma música antiga. || ela|toca|uma|antiga|música
“This song needs a singer,” she says. || “Esta música precisa de alguém que cante”, ela diz. || esta|música|precisa de|um|cantor|ela|diz
/ Sixty people look at the tables. || Sessenta pessoas olham para as mesas. || sessenta|pessoas|olham|para|as|mesas
/ “Vera can sing!” says Leo. || “A Vera sabe cantar!”, diz Leo. || sabe|cantar|diz
/ “How do you know?” asks Vera. || “Como você sabe?”, pergunta Vera. || como|(marca a pergunta)|você|sabe|pergunta
/ “I close my eyes on the bus,” says Leo, “but I don’t sleep.” || “Eu fecho os olhos no ônibus”, diz Leo, “mas não durmo.” || eu|fecho|meus|olhos|em|o|ônibus|diz|mas|eu|não|durmo

Everybody looks at Vera. || Todo mundo olha para Vera. || todo mundo|olha|para
And Vera sings. || E Vera canta. || e|canta
Then everybody sings with her. || Então todo mundo canta com ela. || então|todo mundo|canta|com|ela
Otto is not a good singer, but Clara loves it. || Otto não canta bem, mas Clara adora. || é|não|um|bom|cantor|mas|adora|isso

At two in the morning, they ride home on the blue bus. || Às duas da manhã, eles vão para casa no ônibus azul. || às (hora)|duas|de|a|manhã|eles|vão de ônibus|para casa|em|o|azul|ônibus
Otto and Clara are behind the driver, and Clara’s hand is in his. || Otto e Clara estão atrás da motorista, e a mão de Clara está na dele. || e|estão|atrás de|a|motorista|e|mão|está|em|a dele (a mão)
Mrs. Reed opens her small book. || A senhora Reed abre o caderno pequeno dela. || senhora|abre|dela|pequeno|caderno
Tonight there_is no number. || Hoje não há número. || hoje à noite|há|nenhum|número
She writes: “The midnight bus, every night.” || Ela escreve: “O ônibus da meia-noite, toda noite.” || ela|escreve|o|da meia-noite|ônibus|toda|noite

On Monday, Otto is on the bus with his brown box. || Na segunda-feira, Otto está no ônibus com a caixa marrom. || em (dia)|segunda-feira|está|em|o|ônibus|com|dele|marrom|caixa
“What is in the box now?” asks Leo. || “O que tem na caixa agora?”, pergunta Leo. || o que|está|dentro de|a|caixa|agora|pergunta
/ Otto does_not answer. || Otto não responde. || não|responde
/ Leo touches the box. || Leo encosta na caixa. || encosta em|a|caixa
“Can I eat it?” || “Posso comer?” || posso|eu|comer|isso
/ “Yes,” says Otto. || “Pode”, diz Otto. || sim|diz
“And that’s two.” || “E com essa são duas.” || e|essa é (that is)|duas
`,ask:[
["Who can play the piano?",["Clara.","Otto.","Vera."],"*“Can you play it now?” she asks. “No,” he says. “Good,” says Clara. “I can.”*"],
["How does Leo know that Vera can sing?",["He hears her on the bus.","He asks his mother.","It is on the poster."],"*“I close my eyes on the bus,” says Leo, “but I don’t sleep.”*"],
["What does Mrs. Reed write in her book?",["There is a midnight bus every night.","There are sixty people on the bus.","Vera is a good singer."],"*She writes: “The midnight bus, every night.”*"],
["Why does Otto say “And that’s two”?",["Leo asks two questions.","He has two keys in the box.","It is two in the morning."],"É a brincadeira do capítulo 2: ele conta as perguntas do Leo."]]}
],
/* de que palavra vem cada forma, para o cartão */
forms:"drive drives|sing sings|write writes|speak speaks|fly flies|ask asks|know knows|love loves|want wants|walk walks|say says|touch touches|eat eats|hear hears|clean cleans|find finds|close closes|draw draws|see sees|open opens|need needs|answer answers|fix fixes|carry carries|play plays|look looks|ride rides|read reads|sleep sleeps|have has|bus buses|store stores|street streets|number numbers|hand hands|night nights|minute minutes|question questions|eye eyes|leg legs|key keys|friend friends|cookie cookies|poster posters|student students|nurse nurses|grandmother grandmothers|baby babies|name names|flower flowers|table tables|driver bus_driver",
/* o que vai no cartão, quando a palavra não é de nenhuma unidade */
base:"good=bom, boa|bad=ruim|look=olhar; look at: olhar para|photo=foto|plane=avião|time=tempo; hora|tonight=hoje à noite|hello=oi, olá|many=muitos, muitas|broken=quebrado|cookie=biscoito|name=nome|last=último|saturday=sábado|mrs.=senhora (antes do nome)|key=tecla; também é chave|idea=ideia|poster=cartaz|nobody=ninguém|wrong=errado|white=branco|song=música, canção"
};
(root.EnglishBooks=root.EnglishBooks||{})[BOOK.id]=BOOK;
if(typeof module!=="undefined")module.exports=BOOK;
})(typeof window!=="undefined"?window:globalThis);
