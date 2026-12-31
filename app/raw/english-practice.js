// SPDX-License-Identifier: CC-BY-SA-4.0
// Frases de prática. Mantenha os números, pois fazem parte do progresso salvo.
// Número ~ português ~ modelo e alternativas ~ dica opcional ~ palavra de apoio em foco ou @id para indicar o sentido
(function(root){
"use strict";
const list=[];
function add(unit,lines){
 for(const line of lines.trim().split("\n")){
  const [number,pt,en,nota="",focus=""]=line.split("~");
  list.push({id:unit+".P"+number,unit,serie:"P",n:+number,focus,pt,nota,en,model:root.EnglishPoints.first(en),w:[]});
 }
}
add("c1",`
1~Você é o médico?~Are you the doctor?
2~O menino é meu amigo.~The boy is my friend.
3~Você e o menino são estudantes.~You and the boy are students.
4~A menina é amiga dele.~The girl is his friend.
5~O menino e a menina são cantores.~The boy and the girl are singers.
6~O homem é meu professor.~The man is my teacher.
7~Sou amigo daquele homem.~I am {that man's friend|a friend of that man}.
8~Aquele homem é médico?~Is that man a doctor?
9~A mulher é motorista.~The woman is a driver.
10~Aquela mulher é sua amiga?~Is that woman your friend?
11~O homem e a mulher são médicos.~The man and the woman are doctors.
12~Sua professora é jovem?~Is your teacher young?
13~O sol está forte?~Is the sun strong?
14~Os meninos estão no sol.~The boys are in the sun.
15~A jovem está feliz ao sol.~{The young woman|The young girl} is happy in the sun.
16~É a lua?~Is {it|that} the moon?
17~O sol e a lua estão aqui.~The sun and the moon are here.
18~É a lua ou o sol?~Is {it|that} the moon or the sun?
19~Ela é uma estrela!~She is a star!
20~O cantor é uma estrela.~The singer is a star.
21~O sol é uma estrela.~The sun is a star.
22~A lua está no céu.~The moon is in the sky.
23~São estrelas no céu?~Are {those|they} stars in the sky?
24~O sol e a lua estão no céu.~The sun and the moon are in the sky.
25~A médica está à beira-mar.~The doctor is {by the sea|near the sea|by the seaside|at the seaside}.
26~Você está no mar?~{Are you at sea|Are you in the sea}?
27~A lua está sobre o mar.~The moon is {over|above} the sea.
28~Aquela é a nossa colina.~That is our hill.
29~O professor está no morro.~The teacher is on the hill.
30~A colina fica à beira-mar.~The hill is {by the sea|near the sea|by the seaside|at the seaside}.
31~A menina está na pedra.~The girl is on the {rock|stone}.
32~São pedras ou estrelas?~Are {they|those} {rocks|stones} or stars?
33~Essa pedra é do mar.~{That|This} {rock|stone} is from the sea.
34~A raiz está sob a pedra.~The root is under the {rock|stone}.
35~São raízes?~Are {they|those} roots?
36~As raízes são fortes.~The roots are strong.
37~Minha planta está aqui.~My plant is here.
38~As raízes da planta são curtas.~{The roots of the plant|The plant's roots} are short.
39~As plantas estão no sol?~Are the plants in the sun?
40~Esta rosa é para você.~This rose is for you.
41~Suas rosas estão aqui.~Your roses are here.
42~É uma rosa ou uma estrela?~Is it a rose or a star?
43~A Terra é nosso lar.~{|The} Earth is our home.
44~A Terra é uma estrela?~Is {|the} Earth a star?
45~O sol e a Terra são estrelas?~Are the sun and {the|} Earth stars?
46~É primavera aqui.~It is spring here.
47~Na primavera, estamos em casa.~{In spring we are at home|We are at home in spring}.
48~É primavera ou outono?~Is it spring or autumn?
49~É outono aqui hoje.~It is autumn here today.
50~São rosas de outono?~Are they {autumn|fall} roses?
51~A primavera e o outono são curtos.~Spring and autumn are short.
52~Aquele morro é um vulcão?~Is that hill a volcano?
53~O vulcão fica à beira-mar.~The volcano is {by the sea|near the sea|by the seaside|at the seaside}.
54~O vulcão fica aqui?~Is the volcano here?
55~Meus amigos estão na cachoeira.~My friends are at the waterfall.
56~A cachoeira fica aqui?~Is the waterfall here?
57~Aquela pedra é da cachoeira.~That {rock|stone} is from the waterfall.
58~O cacto é uma planta.~The cactus is a plant.
59~Meu cacto é alto.~My cactus is tall.
60~Aquele cacto é seu?~{Is that cactus yours|Is that your cactus}?
61~A lama está aqui.~The mud is here.
62~As pedras estão na lama.~The {rocks|stones} are in the mud.
63~É lama ou é uma pedra?~{Is it mud or a rock|Is it mud or a stone|Is it mud or is it a rock|Is it mud or is it a stone}?
64~Esta concha é do mar.~This shell is from the sea.
65~A concha está na lama.~The shell is in the mud.
66~São conchas ou pedras?~Are {they|those} shells or {rocks|stones}?
67~O ninho fica no cacto.~The nest is {in|on} the cactus.
68~O ninho está aqui, na pedra.~The nest is here on the {rock|stone}.
69~É um ninho de lama?~{Is it a mud nest|Is that a mud nest|Is it a nest of mud}?
70~É uma rosa vermelha?~Is it a red rose?
71~Suas conchas são vermelhas?~Are your shells red?
72~Hoje o céu está vermelho.~{The sky is red today|Today the sky is red}.
73~O cacto é verde.~The cactus is green.
74~O mar está verde hoje?~Is the sea green today?
75~Na primavera, os morros ficam verdes.~{In spring the hills are green|The hills are green in spring|In spring the hills turn green|The hills turn green in spring|In spring the hills get green|The hills get green in spring}.
76~Minhas rosas são brancas.~My roses are white.
77~O ninho está na pedra branca.~The nest is on the white {rock|stone}.
78~É uma estrela branca ou vermelha?~{Is it a white or red star|Is it a white or a red star|Is it a white star or a red one}?
79~O sol é amarelo.~The sun is yellow.
80~A rosa amarela é para ela.~The yellow rose is for her.
81~Sua planta está amarela?~Is your plant yellow?
82~O céu está rosa.~The sky is pink.
83~Uma concha rosa para você!~A pink shell for you!
84~As rosas são brancas e cor-de-rosa.~The roses are white and pink.
85~A pedra cinza está na colina.~The gray {rock|stone} is on the hill.
86~O mar e o céu estão cinza.~The sea and {the|} sky are gray.
87~O ninho é cinza ou verde?~Is the nest gray or green?
88~Olá, sou sua professora.~{Hello|Hi}, I am your teacher.
89~Olá, você está aqui?~{Hello|Hi}, are you here?
90~Oi, estamos em casa!~{Hi|Hello}, we are {at|} home!
91~Oi, você é o motorista?~{Hi|Hello}, are you the driver?
92~Adeus, meu amigo.~{Goodbye|Bye}, my friend.
93~Tchau, meninas e meninos!~{Goodbye|Bye}, girls and boys!
94~Sim, ela é enfermeira.~Yes, she is a nurse.
95~Sim, somos amigos.~Yes, we are friends.
96~Sim, a concha é rosa.~Yes, the shell is pink.
97~Não, sou estudante.~No, I am a student.
98~Não, eles estão no trabalho.~No, they are at work.
99~Não, é um vulcão.~No, it is a volcano.
100~Uma rosa, por favor.~{A|One} rose, please.
101~O médico, por favor.~The doctor, please.
102~Por favor, é aqui?~{Is it here, please|Excuse me, is it here|Please, is it here}?
103~Desculpe, estou no trabalho.~{Sorry|I am sorry}, I am at work.
104~Sinto muito, ela está doente.~{I am sorry|I am so sorry|Sorry}, she is sick.
105~Desculpa, você é o professor?~{Sorry|Excuse me}, are you the teacher?
106~Ela e eu somos amigas.~She and I are friends.~~and
107~A lua e as estrelas estão no céu.~The moon and {the|} stars are in the sky.~~and
108~Meu médico é jovem e forte.~My doctor is young and strong.~~and
109~Você é aluno ou professor?~Are you a student or {a|} teacher?~~or
110~Vermelho ou amarelo?~Red or yellow?~~or
111~Estou triste, mas estou aqui.~I am sad, but I am here.~~but
112~O menino é jovem, mas forte.~The boy is young but strong.~~but
113~Ela é cantora, mas ele é médico.~She is a singer, but he is a doctor.~~but
114~Não sou o motorista.~I am not the driver.~~not
115~Eles não estão em casa.~They are not {at|} home.~~not
116~Eu também estou aqui.~{I am here too|I am also here}.
117~A lua também é branca?~{Is the moon white too|Is the moon also white}?
118~Essa planta é alta demais.~{That|This} plant is too tall.
119~O mar está tão verde!~The sea is so green!
120~Por que você está tão triste?~Why are you so sad?
121~É para mim?~Is {it|this|that} for me?~~me
122~O motorista está comigo.~The driver is with me.~~me
123~Ela está brava comigo.~She is {angry with|angry at|mad at} me.~~me
124~Você é meu médico?~Are you my doctor?~~you
125~Estou aqui com você.~I am here with you.~~you
126~Ele é meu aluno.~He is my student.~~he
127~Ele está com a enfermeira?~Is he with the nurse?~~he
128~Ele é tão alto!~He is so tall!~~he
129~Ela está em casa hoje?~Is she {at|} home today?~~she
130~Ela é minha médica.~She is my doctor.~~she
131~Estamos na colina.~We are on the hill.~~we
132~Nós somos os professores.~We are the teachers.~~we
133~Por que estamos aqui?~Why are we here?~~we
134~Eles são meus amigos.~They are my friends.~~they
135~Eles estão com você?~Are they with you?~~they
136~Elas não estão no trabalho.~They are not at work.~~they
137~É uma cachoeira?~Is it a waterfall?~~it
138~É para o professor.~It is for the teacher.~~it
139~É outono hoje.~It is autumn today.~~it
140~Minha mãe é motorista.~My mom is a driver.
141~Sua mãe está aqui?~Is your mom here?
142~Estamos com a mamãe.~We are with Mom.
143~O papai está no trabalho.~Dad is at work.
144~Seu pai é médico?~Is your dad a doctor?
145~Minha mãe e meu pai estão em casa.~My mom and {my|} dad are {at|} home.
146~Sim, senhor.~Yes, sir.
147~A rosa é para o senhor.~The rose is for you, sir.
148~Desculpe, senhor, estou no trabalho.~{Sorry|I am sorry|Excuse me}, sir, I am at work.
149~Tudo bem, estou aqui.~{Okay|All right}, I am here.
150~O seu pai está bem?~Is your dad {okay|all right|fine|well}?
151~Sim, estamos bem.~Yes, we are {okay|fine|good|well|all right}.
152~A lua está aqui hoje.~The moon is here today.
153~O céu está sobre o mar.~The sky is {over|above} the sea.
154~O sol está no céu.~The sun is in the sky.
155~Estamos no mar.~We are {at sea|in the sea}.
156~O vulcão é antigo.~The volcano is old.
157~O morro é alto?~Is the hill {tall|high}?
158~Estamos na Terra.~We are on {|the} Earth.
159~É primavera hoje?~Is it spring today?
160~Tchau, senhor.~{Goodbye|Bye}, sir.
161~Você está tão feliz hoje!~You are so happy today!
162~Você é médico ou enfermeiro?~Are you a doctor or {a|} nurse?~~or
`);
add("c2",`
1~Esta é a casa da minha mãe.~This is my mom's house.
2~Aquela porta é verde.~That door is green.
3~A janela está aqui.~The window is here.
4~A porta e a janela são brancas.~The door and {the|} window are white.
5~A rosa está na mesa?~Is the rose on the table?
6~Aquela é a sua mesa?~Is that your table?
7~Esta é a minha cama.~This is my bed.
8~A cama fica perto da janela.~The bed is {by|near} the window.
9~Ele está na cama?~Is he {in|on the} bed?
10~O sofá é cinza.~The sofa is gray.
11~Minha mãe está no sofá.~My mom is on the sofa.
12~A bolsa amarela é minha.~The yellow bag is mine.
13~Minha caneta está na bolsa.~My pen is in the bag.
14~A xícara está na mesa.~The cup is on the table.
15~Esta é a sua xícara?~Is this your cup?
16~A cama é da menina.~{The bed is the girl's|It is the girl's bed}.
17~A mesa está aqui na casa.~The table is here in the house.
`);
add("c2",`
18~Minha casa tem uma chaminé.~My house has a chimney.
19~A chaminé é cinza?~Is the chimney gray?
20~O ninho fica na chaminé.~The nest is in the chimney.
21~As plantas estão na varanda.~The plants are on the balcony.
22~Esta é a varanda do meu quarto.~This is {my bedroom balcony|the balcony of my bedroom|the balcony of my room|my room's balcony}.
23~Minha mãe está na varanda?~Is my mom on the balcony?
24~As rosas estão no vaso.~The roses are in the vase.
25~O vaso amarelo é seu?~Is the yellow vase yours?
26~Aquele é um vaso de flores.~That is a {vase|flower vase}.
27~A torneira da cozinha é nova.~The kitchen {faucet|tap} is new.
28~A torneira está suja?~Is the {faucet|tap} dirty?
29~A concha está debaixo da torneira.~The shell is under the faucet.
30~Esta é a torneira da banheira.~This is the bathtub faucet.
31~A banheira é pequena demais?~Is the bathtub too small?
32~A banheira está suja de lama.~The bathtub is {dirty with mud|muddy}.
33~O vaso sanitário é branco.~The toilet is white.
34~O telefone está no vaso sanitário!~The phone is in the toilet!
35~O vaso sanitário fica perto da banheira?~Is the toilet {by|near|close to|next to} the bathtub?
36~Os pratos estão na lava-louças.~The plates are in the dishwasher.
37~A lava-louças nova é pequena?~Is the new dishwasher small?
38~As xícaras também estão na lava-louças.~{The cups are in the dishwasher too|The cups are also in the dishwasher}.
39~O prato está no micro-ondas.~The plate is in the microwave.
40~Esse micro-ondas é da sua mãe?~Is {that|this} your mom's microwave?
41~A caixa em cima do micro-ondas é nova.~The box on the microwave is new.
42~Onde está o liquidificador?~Where is the blender?
43~Este liquidificador é muito antigo.~This blender is very old.
44~O liquidificador está na caixa verde.~The blender is in the green box.
45~Isso é uma torradeira?~Is {that|this} a toaster?
46~A torradeira fica perto do liquidificador.~The toaster is {by|near|close to|next to} the blender.
47~Minha torradeira é vermelha e branca.~My toaster is red and white.
48~O bule na mesa é branco?~Is the teapot on the table white?
49~Este bule é seu ou meu?~Is this teapot yours or mine?
50~O bule e as xícaras são brancos.~The teapot and {the|} cups are white.
51~Por que a frigideira está aqui?~Why is the {pan|frying pan} here?
52~Esta é a frigideira da minha mãe.~This is my mom's {pan|frying pan}.
53~A frigideira está na lava-louças?~Is the {pan|frying pan} in the dishwasher?
54~A panela é grande demais.~The pot is too big.
55~A maçã está na panela ou na caixa?~Is the apple in the pot or in the box?
56~Aquilo é uma frigideira ou uma panela?~Is {that|it} a {pan|frying pan} or a pot?
57~A tampa é da panela.~{The lid is for the pot|The lid belongs to the pot|It is the pot's lid}.
58~Esta é a tampa do liquidificador?~Is this the blender lid?
59~A tampa branca está na mesa.~The white lid is on the table.
60~As xícaras estão na bandeja.~The cups are on the tray.
61~Aquela bandeja é de quem?~{Whose tray is that|Whose is that tray}?
62~A bandeja de maçãs está na cozinha.~The tray of apples is in the kitchen.
63~Minha caneca está no micro-ondas?~Is my mug in the microwave?
64~A caneca do meu pai é verde.~My dad's mug is green.
65~Esta é uma caneca ou um vaso?~Is this a mug or a vase?
66~Um canudo, por favor.~{A|One} straw, please.
67~O canudo na garrafa é rosa.~The straw in the bottle is pink.
68~O canudo rosa é para você.~The pink straw is for you.
69~Onde estão os guardanapos?~Where are the napkins?
70~Seu guardanapo está sob o prato.~Your napkin is under the plate.
71~O guardanapo e o canudo estão na bandeja.~The napkin and the straw are on the tray.
72~A toalha de mesa está suja.~The tablecloth is dirty.
73~Esta é a nossa toalha de mesa nova.~This is our new tablecloth.
74~A toalha de mesa e os guardanapos são amarelos?~Are the tablecloth and {the|} napkins yellow?
75~A esponja está perto da torneira.~The sponge is {by|near} the {faucet|tap}.
76~Qual é a esponja da cozinha?~{Which is|Which one is} the kitchen sponge?
77~Esta esponja é para a banheira.~This sponge is for the bathtub.
78~O esfregão está na cozinha.~The mop is in the kitchen.
79~Por que o esfregão está na varanda?~Why is the mop on the balcony?
80~O esfregão do banheiro é novo?~Is the {mop in the bathroom|bathroom mop} new?
81~Este ferro de passar é muito velho.~This iron is very old.
82~O ferro está na mesa?~Is the iron on the table?
83~Aquela é a caixa do ferro.~That is the box for the iron.
84~Os cabides são de quem?~{Whose hangers are these|Whose hangers are those|Whose hangers are they|Whose are the hangers}?
85~O cabide está na cadeira.~The hanger is on the chair.
86~Este cabide é pequeno demais.~This hanger is too small.
87~O guarda-roupa está no quarto.~The wardrobe is in the bedroom.
88~As portas do guarda-roupa são brancas.~The wardrobe doors are white.
89~Os cabides estão no guarda-roupa?~Are the hangers in the wardrobe?
90~O colchão novo está aqui.~The new mattress is here.
91~Este colchão é para a cama pequena?~Is this mattress for the small bed?
92~Por que o colchão está no sofá?~Why is the mattress on the sofa?
93~A chaminé é alta.~The chimney is tall.
94~É uma chaminé ou um vulcão?~Is it a chimney or a volcano?
95~Aquele esfregão é seu?~{Is that mop yours|Is that your mop}?
96~O ferro é da minha mãe.~The iron is my mom's.
97~A esponja é verde ou amarela?~Is the sponge green or yellow?
98~O liquidificador é meu.~The blender is mine.
99~Este é o esfregão da cozinha.~This is the kitchen mop.
`);
add("c2",`
100~Uma das janelas está suja.~One of the windows is dirty.
101~Uma maçã para mim, por favor.~{One|An} apple for me, please.
102~Uma das rosas é para você.~One of the roses is for you.
103~Duas das cadeiras são novas.~Two of the chairs are new.
104~Estes dois são meus amigos.~These two are {my friends|friends of mine}.
105~As três enfermeiras estão aqui?~Are the three nurses here?
106~Três xícaras e uma caneca, por favor.~Three cups and {one|a} mug, please.
107~Estas três xícaras são suas?~Are these three cups yours?
108~Quatro professores estão em casa hoje.~Four teachers are {at home|home} today.
109~Os quatro livros são para você.~{The four books are for you|All four books are for you}.
110~Somos quatro professores aqui.~{We are four teachers here|There are four of us teachers here}.
111~Cinco dos alunos são meus amigos.~Five of the students are my friends.
112~Estas são as cinco janelas da cozinha.~These are the five {kitchen windows|windows in the kitchen|windows of the kitchen}.
113~As seis garrafas estão na caixa?~Are the six bottles in the box?
114~Seis das canetas são verdes.~Six of the pens are green.
115~Das seis cadeiras, duas estão na varanda.~{Two of the six chairs are on the balcony|Of the six chairs, two are on the balcony}.
116~Sete rosas para minha mãe, por favor.~Seven roses for my mom, please.
117~Sete dos meninos estão em casa.~Seven of the boys are {at home|home}.
118~Aqui estão seus sete livros.~Here are your seven books.
119~Oito das maçãs estão verdes.~Eight of the apples are green.
120~As oito mesas estão sujas?~Are the eight tables dirty?
121~Uma caixa com oito livros é minha.~{One|A} box with eight books is mine.
122~Tenho nove anos.~I am nine{| years old}.
123~Estas nove rosas são para você.~These nine roses are for you.
124~Onde estão os nove alunos?~Where are the nine students?
125~Nós dez somos professores.~{The ten of us are teachers|All ten of us are teachers}.
126~As dez canetas não estão na bolsa.~The ten pens are not in the bag.
127~Os dez pratos estão na bandeja.~The ten plates are on the tray.
128~A Ana tem onze anos hoje.~Ana is eleven{| years old} today.
129~As onze canecas são brancas?~Are the eleven mugs white?
130~Onze dos professores estão no trabalho.~Eleven of the teachers are at work.
131~O Pedro tem treze anos?~Is Pedro thirteen{| years old}?
132~As treze caixas são minhas.~The thirteen boxes are mine.
133~Treze alunos estão com a professora.~Thirteen students are with the teacher.
134~Quatorze dos livros são novos.~Fourteen of the books are new.
135~Quatorze maçãs em uma caixa?~Fourteen apples in {one|a} box?
136~Os quatorze motoristas são seus amigos?~Are the fourteen drivers your friends?
137~Você tem dezesseis anos também?~{Are you sixteen too|Are you also sixteen|Are you sixteen years old too|Are you also sixteen years old}?
138~Dezesseis dos cantores são estudantes.~Sixteen of the singers are students.
139~Minha amiga tem dezessete anos.~My friend is seventeen{| years old}.
140~Esta é a caixa dezessete?~Is this box {seventeen|number seventeen}?
141~Dezessete das cadeiras são pequenas.~Seventeen of the chairs are small.
142~O Paulo e eu temos dezoito anos.~Paulo and I are eighteen{| years old}.
143~Os dezoito alunos estão aqui?~Are the eighteen students here?
144~Ela tem dezenove ou dezoito anos?~Is she nineteen or eighteen{| years old}?
145~Dezenove das janelas são novas.~Nineteen of the windows are new.
146~A mesa dezenove é para dois.~Table nineteen is for {two|two people}.
147~Minha mãe tem quarenta anos hoje.~My mom is forty{| years old} today.
148~Quarenta livros em uma bolsa só?~Forty books in {one bag|a single bag|only one bag|one bag only}?
149~Quarenta dos alunos estão aqui.~Forty of the students are here.
150~Seu pai tem cinquenta anos?~Is your dad fifty{| years old}?
151~As cinquenta rosas são para ela.~The fifty roses are for her.
152~Cinquenta dos livros estão nas caixas.~Fifty of the books are in the boxes.
153~Sessenta dos livros são meus.~Sixty of the books are mine.
154~A médica tem sessenta anos.~The doctor is sixty{| years old}.
155~As sessenta garrafas estão em seis caixas.~The sixty bottles are in six boxes.
156~Meu pai tem setenta anos hoje.~My dad is seventy{| years old} today.
157~Dos setenta alunos, dez estão doentes.~{Ten of the seventy students are sick|Of the seventy students, ten are sick}.
158~Essas setenta rosas são para ela?~Are {those|these} seventy roses for her?
159~Oitenta estudantes estão aqui hoje.~Eighty students are here today.
160~Ela tem oitenta anos e é muito forte.~She is eighty{| years old} and very strong.
161~As oitenta caixas são do meu pai.~The eighty boxes are {my dad's|my dad's boxes}.
162~Minha professora de inglês tem noventa anos.~My English teacher is ninety{| years old}.
163~Noventa das caixas estão na cozinha.~Ninety of the boxes are in the kitchen.
164~Este é meu primeiro livro em inglês.~This is my first {book in English|English book}.
165~Quem é o primeiro?~{Who is first|Who is the first|Who is the first one}?
166~A primeira maçã é para você.~The first apple is for you.
167~Esta é a terceira janela?~Is this the third window?
168~Um terço dos alunos está em casa.~{One third|A third} of the students {are|is} {at home|home}.
`);
add("c3",`
1~Este é meu primeiro ano aqui.~This is my first year here.
2~A casa tem um ano.~The house is {one year|a year} old.
3~Seu computador tem dois anos?~Is your computer two years old?
4~O médico está aqui por uma hora.~The doctor is here for {one|an} hour.
5~Duas horas ou uma hora?~Two hours or {one|an} hour?
6~É uma hora de trabalho.~It is {an|one} hour of work.
7~Um minuto, por favor.~{One|A} minute, please.
8~Uma hora equivale a sessenta minutos.~{One hour is|An hour is|One hour equals|An hour equals|One hour is equal to|An hour is equal to} sixty minutes.
9~O médico está aqui por dez minutos.~The doctor is here for ten minutes.
10~A enfermeira está aqui de manhã.~The nurse is here in the morning.
11~Estamos em casa esta manhã.~We are {home|at home} this morning.
12~Minha mãe está no trabalho esta tarde.~My mom is at work this afternoon.
13~Seu pai está em casa à tarde?~Is your dad {at home|home} in the afternoon?
14~O céu está rosa esta noite.~The sky is pink this evening.~Use evening para o começo da noite.
15~Você está em casa esta noite?~Are you {home|at home} this evening?~Use evening para o começo da noite.
16~Meus amigos estão aqui à noite.~My friends are here in the evening.~Pense no começo da noite.
17~Hoje é meu primeiro dia aqui.~Today is my first day here.
18~O terceiro dia é domingo?~Is the third day Sunday?
19~Este é meu terceiro dia no trabalho.~This is my third day at work.
20~O primeiro mês é curto.~The first month is short.
21~Amanhã é o primeiro dia do mês?~Is tomorrow the first day of the month?
22~Meia garrafa é para mim.~Half a bottle is for me.
23~A metade da maçã é sua.~{Half of the apple|Half the apple} is yours.
24~Meia hora são trinta minutos.~Half an hour is thirty minutes.
25~Metade dos alunos está aqui.~{Half of the students|Half the students} {are|is} here.
26~O tigre está ao sol.~The tiger is in the sun.
27~Esse tigre é muito jovem.~{That|This} tiger is very young.
28~Os dois tigres estão na colina.~The two tigers are on the hill.
29~O sapo verde está embaixo da mesa.~The green frog is under the table.
30~Aquilo é uma pedra ou um sapo?~Is that a {rock|stone} or a frog?
31~Por que o sapo está na caneca?~Why is the frog in the mug?
32~A tartaruga está no mar.~The turtle is in the sea.
33~As duas tartarugas são verdes?~Are {the two|both} turtles green?
34~O sapo está em cima da tartaruga.~The frog is {on|on top of} the turtle.
35~O tubarão está debaixo de uma rocha.~The shark is under a rock.
36~O tubarão é cinza ou branco?~Is the shark {gray|grey} or white?
37~Os tubarões são grandes, mas aquele é pequeno.~The sharks are big, but that one is small.
38~Aquilo é um golfinho, não um tubarão.~That is a dolphin, not a shark.
39~Os golfinhos estão aqui hoje?~Are the dolphins here today?
40~Onde está o golfinho cinza?~Where is the gray dolphin?
41~Uma borboleta amarela está na janela.~A yellow butterfly is {on|at|in} the window.
42~As borboletas estão nas rosas.~The butterflies are on the roses.
43~Aquela borboleta é branca ou rosa?~Is that butterfly white or pink?
44~A formiga está na maçã verde.~The ant is on the green apple.
45~As formigas estão na minha cozinha!~The ants are in my kitchen!
46~Esta formiga não é vermelha.~This ant is not red.
47~O caracol está no vaso, embaixo da rosa.~The snail is in the vase, under the rose.
48~Este caracol é bem pequeno.~This snail is {very|quite} small.
49~Essa é a concha de um caracol?~{Is that a snail's shell|Is that a snail shell|Is this a snail's shell|Is this a snail shell|Is that the shell of a snail}?
50~À meia-noite, a coruja está no ninho.~{At midnight the owl is in the nest|The owl is in the nest at midnight}.
51~A coruja é branca e cinza.~The owl is white and gray.
52~A coruja é branca ou cinza?~Is the owl white or {gray|grey}?
53~O pinguim está sobre a rocha.~The penguin is on the rock.
54~Onde está o pinguim pequeno?~Where is the small penguin?
55~Os pinguins estão no mar esta manhã.~The penguins are in the sea this morning.
56~A girafa é alta, mas é jovem.~The giraffe is tall, but {it is|she is|} young.
57~As girafas estão na colina.~The giraffes are on the hill.
58~Onde está a girafa pequena?~Where is the small giraffe?
59~A zebra está com as girafas.~The zebra is with the giraffes.
60~Essas duas zebras estão na colina.~Those two zebras are on the hill.
61~É um lobo ou um tigre?~Is it a wolf or a tiger?
62~Dois lobos estão na colina.~Two wolves are on the hill.~O plural de wolf é wolves.
63~O lobo cinza não está aqui hoje.~The gray wolf is not here today.
64~Esse veado é jovem.~{That|This} deer is young.
65~Os três veados estão no morro.~The three deer are on the hill.~O plural de deer também é deer.
66~Onde estão os veados esta manhã?~Where are the deer this morning?
67~O camelo está no sol.~The camel is in the sun.
68~Os dois camelos estão com o motorista.~The two camels are with the driver.
69~Estes camelos são muito fortes.~These camels are very strong.
70~O ninho da águia está na rocha.~The {eagle's nest|eagle nest} is on the rock.
71~Aquela é uma águia no céu?~Is that an eagle in the sky?
72~São águias ou corujas?~Are they eagles or owls?
73~O polvo está debaixo de uma rocha.~The octopus is under a rock.
74~Aquele polvo não é pequeno.~That octopus is not small.
75~A baleia está com dois golfinhos.~The whale is with two dolphins.
76~A baleia é muito jovem?~Is the whale very young?
77~Aquilo no mar é uma baleia?~Is that a whale in the sea?
78~O caranguejo está na lama.~The crab is in the mud.
79~Os caranguejos estão debaixo das pedras?~Are the crabs under the {rocks|stones}?
80~Este caranguejo é vermelho, mas aquele é cinza.~This crab is red, but that one is gray.
81~O papagaio da Ana é verde.~Ana's parrot is green.
82~O papagaio está na varanda?~Is the parrot on the balcony?
83~Os papagaios estão na janela da escola.~The parrots are at the school window.
84~O galo está na janela da cozinha.~The rooster is {at|in} the kitchen window.
85~Seu galo é branco?~Is your rooster white?
86~Os dois galos são brancos?~Are {the two|both} roosters white?
87~O esquilo está em cima da caixa.~The squirrel is on the box.
88~Dois esquilos estão no ninho.~Two squirrels are in the nest.
89~Aquele esquilo está na janela do quarto.~That squirrel is {at|in} the bedroom window.
90~Aquilo é um rato, não um esquilo.~That is a rat, not a squirrel.~Use rat para o rato maior.
91~Os ratos estão na cozinha?~Are the rats in the kitchen?
92~O rato cinza está embaixo da cama.~The gray rat is under the bed.
93~O crocodilo está na lama com as tartarugas.~The crocodile is in the mud with the turtles.
94~Estes dois crocodilos são jovens?~Are these two crocodiles young?
95~Aquilo não é uma rocha, é um crocodilo!~That is not a rock! It is a crocodile!
96~Os cangurus são da Austrália.~{|The} kangaroos are from Australia.
97~O canguru está no ônibus!~The kangaroo is on the bus!
98~Esse canguru é muito forte.~{That|This} kangaroo is very strong.
`);
add("c3",`
99~Amanhã é terça-feira?~Is tomorrow Tuesday?
100~O primeiro filme é na terça-feira.~The first movie is on Tuesday.
101~A manhã de quarta é para os alunos.~Wednesday morning is for the students.
102~É segunda ou quarta hoje?~{Is it Monday or Wednesday today|Is today Monday or Wednesday}?
103~Minha mãe está em casa na quarta à noite.~My mom is {at home|home} on Wednesday {night|evening}.
104~Quinta à noite é a aula de inglês?~Is the English class on Thursday {night|evening}?
105~Hoje é quinta e estou no trabalho.~Today is Thursday and I am at work.
106~A primeira quinta-feira do mês é amanhã.~The first Thursday of the month is tomorrow.
107~Minha aula de inglês é na sexta.~My English class is on Friday.
108~É sexta à noite e estamos em casa.~It is Friday {night|evening} and we are {home|at home}.
109~O filme é sexta ou domingo?~Is the movie on Friday or Sunday?
110~Meu pai está aqui no sábado de manhã.~My dad is here on Saturday morning.
111~A aula de sábado é cedo demais.~{The Saturday class|Saturday's class} is too early.
112~Janeiro é o primeiro mês do ano.~January is the first month of the year.
113~Hoje é primeiro de janeiro?~Is today {January first|January 1st|the first of January}?
114~É janeiro e o céu está cinza.~It is January and the sky is gray.
115~A primeira terça de fevereiro é hoje.~{The first Tuesday of February is today|The first Tuesday in February is today|Today is the first Tuesday of February|Today is the first Tuesday in February}.
116~Estamos em casa em fevereiro.~We are {at home|home} in February.
117~O filme novo é em março?~Is the new movie in March?
118~Março é o terceiro mês do ano.~March is the third month of the year.
119~É março e estamos na escola.~It is March and we are at school.
120~A primeira semana de abril é curta.~The first week of April is short.
121~Amanhã é primeiro de abril.~Tomorrow is {April first|April 1st|April the first|the first of April}.
122~Estamos em maio?~{Is it May|Are we in May}?~~may
123~As rosas são para a primeira semana de maio.~The roses are for the first week of May.~~may
124~O filme novo é em maio, não em abril.~The new movie is in May, not in April.~~may
125~Hoje é dia primeiro de junho.~Today is {June first|the first of June}.
126~É junho e estamos no mar.~It is June and we are {at sea|in the sea}.
127~Sua primeira aula é em junho?~Is your first class in June?
128~Ele está no Brasil em julho.~He is in Brazil in July.
129~A primeira sexta-feira de julho é amanhã.~{The first Friday in July is tomorrow|The first Friday of July is tomorrow|Tomorrow is the first Friday in July|Tomorrow is the first Friday of July}.
130~O filme é em junho ou julho?~Is the movie in {June or July|June or in July}?
131~Em agosto, estou em casa com minha mãe.~In August, I am {at home|home} with my mom.
132~Hoje é três de agosto.~Today is {August third|August 3rd|the third of August}.
133~O primeiro dia de aula é em agosto.~The first day of {school|class} is in August.
134~A aula é no dia primeiro de setembro?~Is the class on {September first|the first of September}?
135~É primavera em setembro aqui.~{It is spring here in September|Here it is spring in September}.
136~A primeira segunda de setembro é hoje.~{The first Monday of September is today|The first Monday in September is today|Today is the first Monday of September|Today is the first Monday in September}.
137~Aqui é outono em outubro.~It is autumn here in October.
138~Seu primeiro dia no trabalho é em outubro?~Is your first day at work in October?
139~Outubro é o mês do meu primeiro dia de aula.~October is the month of my first day of {school|class}.
140~Minha mãe está no Canadá em novembro.~My mom is in Canada in November.
141~Novembro é o mês da nossa primeira aula.~November is the month of our first class.
142~O filme é em novembro?~Is the movie in November?
143~A primeira aula de dezembro é amanhã.~{The first class in December is tomorrow|The first class of December is tomorrow|Tomorrow is the first class in December|Tomorrow is the first class of December}.
144~Hoje é primeiro de dezembro.~Today is {December first|December 1st|the first of December}.
145~É dezembro e estou com meus amigos.~It is December and I am with my friends.
146~Segunda-feira é dia de semana.~Monday is a weekday.
147~O sábado é dia de semana?~Is Saturday a weekday?
148~A aula é ao meio-dia ou à uma?~Is the class at noon or at one?
149~Meu pai está no trabalho ao meio-dia.~My dad is at work at noon.
150~Hoje é véspera de Ano-Novo.~Today is New Year's Eve.
151~Onde você está na véspera de Ano-Novo?~Where are you on New Year's Eve?
152~A véspera de Ano-Novo é em dezembro.~New Year's Eve is in December.
153~Este é meu primeiro semestre aqui.~This is my first semester here.
154~Estamos no primeiro semestre?~Are we in the first semester?
155~Meu semestre é de janeiro a maio.~My semester is from January to May.~~may
156~O Natal é numa sexta-feira este ano.~Christmas is on a Friday this year.
157~Estamos em casa na Páscoa.~We are {home|at home} {for|at|on} Easter.
158~É domingo de Páscoa?~Is it Easter Sunday?
159~O Halloween é em outubro?~Is Halloween in October?
160~A lua está amarela na noite de Halloween.~The moon is yellow on {Halloween night|the night of Halloween}.
161~O carnaval é em março este ano.~Carnival is in March this year.
162~É carnaval e estamos em casa!~It is Carnival and we are {at home|home}!
163~O filme de Natal é esta noite.~The Christmas movie is {this evening|tonight}.
164~O Natal é em uma semana.~Christmas is in {one|a} week.
165~Hoje é domingo de Páscoa.~Today is Easter Sunday.
166~Amanhã é Halloween.~Tomorrow is Halloween.
167~O primeiro dia de carnaval é sábado.~The first day of Carnival is {Saturday|on Saturday}.
`);
add("c4",`
1~Minha avó tem oitenta anos hoje.~My {grandmother|grandma} is eighty{ years old|} today.
2~A avó da Ana é minha professora.~Ana's {grandmother|grandma} is my teacher.
3~Seu primo é o motorista do ônibus?~Is your cousin the bus driver?
4~Meu cabelo está muito curto?~Is my hair {too|very} short?
5~O cabelo da minha irmã é muito curto.~My sister's hair is very short.
6~Os olhos do bebê são verdes?~Are the baby's eyes green?
7~O gato tem olhos verdes.~The cat has green eyes.
8~O olho do meu cachorro está vermelho.~My dog's eye is red.
9~Quem é a menina de olhos verdes?~Who is the girl with green eyes?
10~O cabelo da minha mãe é grisalho.~My {mother's|mom's} hair is {gray|grey}.
11~Meus primos estão aqui para o carnaval.~My cousins are here for Carnival.
`);
add("c4",`
12~Por que o ovo está na minha caneca?~Why is the egg in my mug?
13~Esses dois ovos são para o meu pai.~{Those|These} two eggs are for my father.
14~O sal está na cozinha ou na mesa?~Is the salt in the kitchen or on the table?
15~Estes ovos estão sem sal.~These eggs {have no salt|do not have salt|do not have any salt|are without salt}.
16~Sal para os ovos, por favor.~Salt for the eggs, please.
17~A pizza é para nós três.~The pizza is for {the three of us|us three}.
18~É uma pizza grande ou duas pequenas?~Is it one big pizza or two small {pizzas|ones}?
19~Os morangos estão na sua bolsa?~Are the strawberries in your bag?
20~Aquele morango verde não é para o bebê.~That green strawberry is not for the baby.
21~Minha pizza tem abacaxi.~My pizza has pineapple{ on it| in it|}.
22~Metade desse abacaxi é minha.~Half of {that|this} pineapple is mine.
23~Minha mãe tem uma melancia grande.~My mother has a big watermelon.
24~A melancia não é para o bebê.~The watermelon is not for the baby.
25~Duas melancias em uma sacola pequena?~Two watermelons in {one|a} small bag?
26~Os amendoins estão na caixa branca?~Are the peanuts in the white box?
27~Os amendoins são para os alunos.~The peanuts are for the students.
28~Os ovos são meus e o bacon é seu.~The eggs are mine and the bacon is yours.
29~Hoje não temos bacon.~{We have no bacon today|We do not have bacon today|We do not have any bacon today}.
30~O que tem na pizza de linguiça?~What is {on|in} the sausage pizza?
31~As três salsichas na frigideira são para você.~The three sausages in the pan are for you.
32~De quem é o mel na mesa?~Whose honey is on the table?
33~A garrafa de mel é da minha avó.~The bottle of honey is my grandmother's.
34~Nós temos mel, mas não temos sal.~{We have honey but no salt|We have honey but we do not have salt|We have honey but we do not have any salt}.
35~A cereja no meu prato é sua!~The cherry on my plate is yours!
36~As cerejas e os morangos estão na caixa?~Are the cherries and the strawberries in the box?
37~Meu macarrão está sem sal.~My {noodles have|pasta has} no salt.
38~Temos dois pratos de macarrão para a mesa três.~We have two plates of {noodles|pasta} for table three.
39~O macarrão é para a minha filha.~The {noodles are|pasta is} for my daughter.
40~As panquecas com mel são para mim!~The pancakes with honey are for me!
41~Minha panqueca tem morangos e mel.~My pancake has strawberries and honey.
42~Esta panqueca é de coco?~Is this a coconut pancake?
43~Meu pai tem dois cocos na bolsa.~My dad has two coconuts in {his|the} bag.
44~A alface está suja.~The lettuce is dirty.
45~Temos alface e ovos, mas não temos sal.~We have lettuce and eggs but {no salt|we do not have salt|we do not have any salt}.
46~A alface é para o seu pai?~Is the lettuce for your father?
47~É alface ou repolho?~Is it lettuce or cabbage?
48~Metade do repolho está na panela.~{Half the cabbage|Half of the cabbage} is in the pot.
49~O pepino está embaixo da alface.~The cucumber is under the lettuce.
50~Os pepinos são para a mesa dois?~Are the cucumbers for table two?
51~O brócolis é para o meu irmão.~The broccoli is for my brother.
52~Não temos brócolis para a pizza.~{We have no broccoli|We do not have broccoli|We do not have any broccoli} for the pizza.
53~Uma das berinjelas está na panela.~One of the eggplants is in the pot.
54~Minha irmã tem duas berinjelas e um pepino.~My sister has two eggplants and a cucumber.
55~É pizza de berinjela?~Is {it|this} {|an }eggplant pizza?
56~O chocolate é para os dois meninos.~The chocolate is for the two boys.
57~Estas panquecas têm chocolate.~These pancakes have chocolate{ in them| on them|}.
58~Meu cereal tem três morangos.~My cereal has three strawberries.
59~Onde está a caixa de cereal nova?~Where is the new {box of cereal|cereal box}?
60~A salada de pepino está sem sal.~The cucumber salad {has no salt|does not have salt|is without salt}.
61~O que tem na sua salada?~What is in your salad?
62~Metade da salada é para ela.~{Half of the salad|Half the salad} is for her.
63~De quem é esta garrafa de vinagre?~{Whose bottle of vinegar is this|Whose vinegar bottle is this}?
64~O vinagre é para a salada de repolho.~The vinegar is for the cabbage salad.
65~Morangos com creme, por favor.~Strawberries with cream, please.
66~Essas cerejas estão no creme?~Are {those|these} cherries in the cream?
67~As panquecas têm mel e creme.~The pancakes have honey and cream.
68~O abacate da minha mãe é grande.~My mother's avocado is big.
69~A salada tem abacate e pepino.~The salad has avocado and cucumber.
70~Dois abacates são para o seu pai.~Two avocados are for your father.
71~A vovó está com o bebê.~Grandma is with the baby.
72~Esta bolsa é da vovó?~Is this {bag Grandma's|Grandma's bag}?
73~Meu vovô tem o cabelo branco.~My grandpa has white hair.
74~O vovô está na cozinha com a vovó.~Grandpa is in the kitchen with Grandma.
75~O neto deles é meu aluno.~Their grandson is my student.
76~Minha avó tem três netos.~My {grandmother|grandma} has three {grandsons|grandchildren}.
77~Minha primeira neta tem um ano.~My first granddaughter is one year old.
78~A neta dela é a menina de olhos azuis?~Is her granddaughter the girl with blue eyes?
79~Meus avós estão aqui para o Natal.~My grandparents are here for Christmas.
80~Quem são os avós do bebê?~Who are the baby's grandparents?
81~Os avós dela têm quatro netos e uma neta.~Her grandparents have four grandsons and one granddaughter.
82~Meu padrasto é professor de inglês.~My stepfather is an English teacher.
83~O carro azul é do seu padrasto?~Is the blue car your stepfather's?
84~Meu padrasto tem dois irmãos.~My stepfather has two brothers.
85~Aquela mulher é minha madrasta.~That woman is my stepmother.
86~Minha madrasta e eu temos olhos verdes.~My stepmother and I have green eyes.
87~O filho da minha esposa é meu enteado.~My wife's son is my stepson.
88~O seu enteado tem dez anos?~Is your stepson ten{| years old}?
89~Minha sogra é a mãe da minha esposa.~My mother-in-law is my wife's mother.
90~Os dois gatos são da minha sogra.~The two cats are my mother-in-law's.
91~O pai do meu marido é meu sogro.~My husband's father is my father-in-law.
92~Meu sogro não está no trabalho hoje.~My father-in-law is not at work today.
93~O seu sogro é do Canadá?~Is your father-in-law from Canada?
94~O irmão da minha esposa é meu cunhado.~My wife's brother is my brother-in-law.
95~Meu cunhado tem uma casa com varanda.~My brother-in-law has a house with a balcony.
96~Aquele motorista é o seu cunhado?~Is that driver your brother-in-law?
97~Minha cunhada é a irmã do meu marido.~My sister-in-law is my husband's sister.
98~O cachorro é da minha cunhada.~The dog is my sister-in-law's.
99~Sua cunhada está aqui com o bebê?~Is your sister-in-law here with the baby?
100~Meu tio também é meu padrinho.~{My uncle is my godfather too|My uncle is also my godfather}.
101~O padrinho da Ana é meu avô.~Ana's godfather is my grandfather.
102~Minha professora é a madrinha do meu filho.~My teacher is my son's godmother.
103~Quem é a madrinha do bebê?~Who is the baby's godmother?
104~O recém-nascido está com o pai dele.~The {newborn|newborn baby} is with his father.
105~Nossa filha recém-nascida tem cabelo preto.~Our newborn daughter has black hair.
106~A enfermeira está com os dois recém-nascidos.~The nurse is with the two {newborns|newborn babies}.
107~A criança pequena está na cadeira?~Is the toddler {on|in} the chair?
108~O bebê e a criança pequena são irmãos.~The baby and the toddler are {brothers|siblings}.
109~Essas três meninas são trigêmeas.~These three girls are triplets.
110~Os trigêmeos têm olhos azuis.~The triplets have blue eyes.
111~Minha tia é viúva e tem dois filhos.~My aunt is a widow and has two sons.~Filhos homens.
112~A viúva é a mulher de cabelo branco.~The widow is the woman with white hair.
113~O órfão está com os avós dele.~The orphan is with his grandparents.
114~Os dois irmãos são órfãos.~The two {brothers|siblings} are orphans.
115~Ele é solteiro, mas tem uma filha.~He is a bachelor but {he|} has a daughter.~Use o substantivo bachelor.
116~Meu primo é solteiro?~Is my cousin a bachelor?~Use o substantivo bachelor.
117~A noiva dele é minha irmã.~His fiancée is my sister.
118~Quem é a noiva do seu irmão?~Who is your brother's fiancée?
119~Meu apelido é Bia.~My nickname is Bia.
120~Qual é o apelido do seu pai?~What is your father's nickname?
121~O apelido do meu irmão é Leo.~My brother's nickname is Leo.
122~Seu sobrenome é Santos?~Is your {surname|last name} Santos?
123~Meu sobrenome não é Costa.~My {surname|last name} is not Costa.
124~O papagaio é nosso animal de estimação.~The parrot is our pet.
125~Seu primeiro animal de estimação é um gato?~Is your first pet a cat?
126~Um dos meus antepassados é da Itália.~One of my ancestors is from Italy.
127~Seus antepassados são do Brasil?~Are your ancestors from Brazil?
`);
add("c5",`
1~Meus pais comem em casa aos domingos.~My parents eat {at home|home} on Sundays.
2~Eu como brócolis com ovos.~I eat broccoli with eggs.
3~Nós comemos e bebemos em casa.~We eat and drink at home.
4~O gato bebe da minha xícara!~The cat {drinks|is drinking} from my cup!
5~Os gatos bebem na cozinha.~The cats drink in the kitchen.
6~Meus filhos brincam na varanda.~My {sons|children} play on the balcony.
7~Meu irmão acorda às sete e meia.~My brother wakes up at {seven thirty|half past seven}.
8~Observamos os golfinhos da varanda.~We watch the dolphins from the balcony.
9~Eu como pão com mel.~I eat bread with honey.
10~Meu pai prepara o almoço para nós.~My {dad|father} cooks lunch for us.
11~O papagaio está na cabeça do meu irmão!~The parrot is on my brother's head!
12~Ele tem a cabeça pequena e olhos grandes.~He has a small head and big eyes.
13~Você tem sal no rosto.~You have salt on your face.
14~O rosto dele está vermelho.~His face is red.
15~O bebê está com chocolate no rosto.~The baby has chocolate on {his|her|its|the} face.
16~Meu nariz está vermelho hoje.~My nose is red today.
17~O que é isso no seu nariz?~What is that on your nose?
18~O que há na boca do cachorro?~What is in the dog's mouth?
19~O bebê está com cereal na boca.~The baby has cereal in {his|her|its} mouth.
20~Minha orelha está vermelha.~My ear is red.
21~O cachorro tem orelhas grandes.~The dog has big ears.
22~O que é aquilo na orelha do gato?~What is that on the cat's ear?
23~Minha filha dorme nos meus braços.~My daughter sleeps in my arms.
24~O menino tem braços fortes.~The boy has strong arms.
25~Seu braço está em cima do meu livro.~Your arm is on my book.
26~Por que o seu dedo está vermelho?~Why is your finger red?
27~Tenho chocolate nos dedos.~I have chocolate on my fingers.
28~Eu escrevo com o dedo no celular.~{I write with my finger on my phone|I write on my phone with my finger}.
29~O gato dorme nos meus pés.~The cat sleeps {at|on} my feet.
30~Uma formiga está no seu pé!~An ant is on your foot!
31~Tenho lama nos pés.~I have mud on my feet.
32~O gato está no meu joelho.~The cat is on my knee.
33~O menino tem lama nos joelhos.~The boy has mud on his knees.
34~Por que seu joelho está vermelho?~Why is your knee red?
35~O coração na porta é vermelho.~The heart on the door is red.
36~Esse coração é para a sua mãe?~Is {that|this} heart for your mother?
37~Minha filha tem um coração na bolsa.~My daughter has a heart {on|in} her bag.
38~Meu irmão está em casa de novo.~My brother is home again.
39~É segunda-feira de novo?~Is it Monday again?
40~Por favor, leia o livro de novo.~Please read the book again.
41~Já é quase meia-noite.~{It is almost midnight|It is already almost midnight|It is almost midnight already}.
42~O filme tem quase duas horas.~The movie is almost two hours{ long|}.
43~Nossa turma tem quase trinta alunos.~Our class has almost thirty students.
44~Ele está em casa porque hoje é domingo.~He is {at home|home} because today is Sunday.
45~Ela está feliz porque hoje é sexta-feira.~She is happy because it is Friday.
46~Os meninos já estão na escola?~Are the boys already at school?
47~Ele já fala inglês.~He already speaks English.
48~Eu estudo até as dez da noite.~I study until {ten at night|10 p.m.|ten p.m.}.
49~Meu filho dorme até o meio-dia no domingo.~My son sleeps until noon on Sunday.
50~Embora esteja doente, ele lê na cama.~Although he is sick, he reads in bed.
51~Embora more no Brasil, ela fala inglês.~Although she lives in Brazil, she speaks English.
52~Embora seja meia-noite, o bebê está feliz.~Although it is midnight, the baby is happy.
53~Meu pai dirige. Eu vou a pé em vez disso.~My father drives. I walk instead.~Em vez de dirigir, vou a pé. Use instead no fim.
54~Eu tomo café. Ela toma leite em vez disso.~I drink coffee. She drinks milk instead.
55~Eu estudo à noite. Meu irmão joga em vez disso.~I study at night. My brother plays instead.
56~Ele geralmente faz o café da manhã.~He usually {cooks|makes} breakfast.
57~Geralmente acordamos cedo aos sábados.~We usually wake up early on Saturdays.
58~Normalmente, o ônibus está aqui às oito.~{The bus is usually here at eight|Usually the bus is here at eight|Normally the bus is here at eight|The bus is normally here at eight}.
59~Talvez a aula seja amanhã.~{Perhaps the class is tomorrow|The class may be tomorrow|The class might be tomorrow}.
60~Talvez ela esteja em casa com os avós.~Perhaps she is at home with her grandparents.
61~Talvez seja cedo demais para almoçar.~Perhaps it is too early {for lunch|to have lunch}.
62~O que acontece às seis?~What happens at six?
63~Isso acontece na escola.~{It|This|That} happens at school.
64~Isso acontece aqui às sextas.~{That|This} happens here on Fridays.
65~Ela se torna professora em junho.~She becomes a teacher in June.
66~As noites ficam longas no outono.~The nights become long in autumn.
67~As noites ficam curtas em junho.~The nights become short in June.
68~Seus pais parecem felizes.~Your parents seem happy.~Use seem para parecer.
69~A casa parece pequena daqui.~The house seems small from here.~Use seem para parecer.
70~Hoje ele parece doente.~He {seems|looks} sick today.
71~Este livro vale uma hora do seu dia?~Is this book worth {one|an} hour of your day?
72~Vale a pena ver o filme.~{The movie is worth watching|The movie is worth seeing|It is worth watching the movie|It is worth seeing the movie}.
73~Vale a pena ler de novo.~It is worth reading {|it }again.
74~Seu pai provavelmente está na escola.~Your father is probably at school.
75~Provavelmente é meu ônibus.~{It|That} is probably my bus.
76~Às vezes, eu durmo no ônibus.~{Sometimes I sleep|I sometimes sleep} on the bus.
77~Minha mãe às vezes lê à noite.~{My mother sometimes reads at night|Sometimes my mother reads at night}.
78~Às vezes tomo café no almoço.~{I sometimes drink coffee at lunch|Sometimes I drink coffee at lunch}.
`);
add("c5",`
79~Meu pai come manga no café da manhã.~My {father|dad} eats {|a }mango {for|at} breakfast.
80~De quem é a manga na mesa?~Whose mango is on the table?
81~Duas das mangas estão verdes.~Two of the {mangoes|mangos} are green.
82~Temos mamão no almoço.~We have papaya for lunch.
83~Ela come meio mamão com mel.~She eats {half a|half of a} papaya with honey.
84~É manga ou mamão?~Is it {|a }mango or {|a }papaya?
85~Estas ameixas são do meu avô.~These plums are my {grandfather's|grandpa's}.
86~A ameixa da minha filha está no prato.~My daughter's plum is on the plate.
87~Meu irmão tem duas ameixas na bolsa.~My brother has two plums in {his|the} bag.
88~O pão de damasco é para a mesa três.~The apricot bread is for table three.
89~Meu pai come damascos no café da manhã.~My father eats apricots for breakfast.
90~Este damasco é para o bebê?~Is this apricot for the baby?
91~Esse kiwi é para mim ou para ela?~Is {that|this} kiwi for me or for her?
92~Nós comemos kiwi com cereal.~We eat {kiwi|kiwis} with cereal.
93~Os kiwis estão embaixo das maçãs.~The kiwis are under the apples.
94~Esta é a minha água com limão?~Is this my water with lime?~Limão verde.
95~Quem come limão com sal?~Who eats lime with salt?~Limão verde.
96~Metade do limão é para a salada.~{Half the lime|Half of the lime} is for the salad.~Limão verde.
97~A panqueca de framboesa é minha.~The raspberry pancake is mine.
98~O bebê tem uma framboesa na boca.~The baby has a raspberry in {his|her|its} mouth.
99~Minha irmã come framboesas com creme.~My sister eats raspberries with cream.
100~Essas amoras estão quase pretas.~{Those|These} blackberries are almost black.
101~A amora está embaixo da cadeira do bebê.~The blackberry is under the baby's chair.
102~O cereal tem amoras e framboesas.~The cereal has blackberries and raspberries.
103~Meu filho come mirtilos na escola.~My son eats blueberries at school.
104~São mirtilos ou amoras?~Are they blueberries or blackberries?
105~Os mirtilos já estão na mesa?~Are the blueberries already on the table?
106~As cranberries são vermelhas, mas o prato também é vermelho.~{The cranberries are red but the plate is red too|The cranberries are red but the plate is also red}.
107~O que tem no pão de cranberry?~What is in the cranberry bread?
108~Às vezes ela come cranberries no almoço.~{Sometimes she eats cranberries at lunch|She sometimes eats cranberries at lunch}.
109~O figo está no meu prato.~The fig is on my plate.
110~Este pão é de figo?~Is this fig bread?
111~Meu tio tem dois figos para nós.~My uncle has two figs for us.
112~O que é aquilo? É uma romã.~What is that? {It|That} is a pomegranate.
113~Onde estão as três romãs?~Where are the three pomegranates?
114~O meu avô come romã com mel.~My grandfather eats {pomegranate|pomegranates} with honey.
115~Aquilo é um melão ou uma melancia?~Is that a melon or a watermelon?
116~A metade do melão é para os alunos.~{Half of the melon|Half the melon} is for the students.
117~Ela come melão à noite.~She eats melon {at night|in the evening}.
118~Tenho uma toranja para o seu café da manhã.~I have a grapefruit for your breakfast.
119~A toranja é para ela, a manga é para mim.~The grapefruit is for her and the mango is for me.
120~Eu como uma tangerina no ônibus.~I eat a tangerine on the bus.
121~Essas tangerinas são para a minha avó.~{Those|These} tangerines are for my grandmother.
122~Minha filha tem uma tangerina na bolsa.~My daughter has a tangerine in her bag.
123~A goiaba está na bolsa da minha mãe.~The guava is in my mother's bag.
124~As goiabas estão na mesa da cozinha.~The guavas are on the kitchen table.
125~As goiabas estão na mesa?~Are the guavas on the table?
126~O creme de maracujá é da minha mãe.~The passion fruit cream is my mother's.
127~O maracujá está na cozinha?~Is the passion fruit in the kitchen?
128~Ele come maracujá com mel.~He eats passion fruit with honey.
129~Esse pão tem passas.~{That|This} bread has raisins{ in it|}.
130~Ele come passas com cereal.~He eats raisins with cereal.
131~Por que as passas estão na minha salada?~Why are the raisins in my salad?
132~O leite de amêndoa é para as panquecas?~Is the almond milk for the pancakes?
133~Eu como amêndoas com chocolate.~I eat almonds with chocolate.
134~De quem são estas amêndoas?~Whose almonds are these?
135~Ele come uma noz com o café.~He eats a walnut with {his|the|} coffee.
136~Nós já temos nozes em casa.~We already have walnuts at home.
137~Este pão de nozes não tem leite.~This walnut bread {has no|does not have} milk.
138~O creme de avelã é para as panquecas.~The hazelnut cream is for the pancakes.
139~Os meninos comem avelãs com mel.~The boys eat hazelnuts with honey.
140~Meu pai costuma comer castanhas de caju no trabalho.~My father usually eats {cashews|cashew nuts} at work.
141~A salada tem castanha de caju.~The salad has {cashews|cashew nuts}.
142~Quem tem a caixa de castanhas de caju?~Who has the box of {cashews|cashew nuts}?
143~É creme de pistache ou de avelã?~Is it pistachio cream or hazelnut cream?
144~As cascas de pistache estão no prato.~The pistachio shells are on the plate.
145~Os pistaches são para o jantar?~Are the pistachios for dinner?
146~Comemos castanhas no Natal.~We eat chestnuts {at|on|for} Christmas.~Use chestnuts.
147~O que é uma castanha?~What is a chestnut?
148~Meu avô cozinha as castanhas na panela.~My grandpa cooks the chestnuts in the pot.
149~Minha salada de frutas tem kiwi.~My fruit salad has kiwi{ in it|}.
150~A salada de frutas do meu pai tem mel.~My father's fruit salad has honey.
151~Minha família come salada de frutas no café da manhã.~My family eats fruit salad for breakfast.
`);
add("c5",`
152~O bebê acorda com o sol.~The baby wakes up with the sun.~~the
153~Onde está o livro do professor?~Where is the teacher's book?~~the
154~O cachorro está lá fora?~Is the dog out?~Use out.~out
155~Meu pai está fora hoje.~My father is out today.~Use out.~out
156~Desculpe, o médico não está.~Sorry, the doctor is out.~Use out para indicar que saiu.~out
157~Ela lê na cama à noite.~She reads in bed at night.~~in
158~Eu estudo à tarde na cozinha.~{I study in the kitchen in the afternoon|I study in the afternoon in the kitchen}.~~in
159~A escola é em Londres.~The school is in London.~~in
160~O livro está na cadeira?~Is the book on the chair?~~on
161~Eles estudam aos sábados.~They study on Saturdays.~~on
162~Ele toma café da manhã às seis e meia.~He {has|eats} breakfast at six thirty.~~at
163~Por que você está na escola ao meio-dia?~Why are you at school at noon?~~at
164~Escrevo para minha avó aos domingos.~I write to my grandmother on Sundays.~~to
165~O papai lê para o bebê à noite.~Dad reads to the baby at night.~~to
166~Meu irmão vai a pé para a escola.~My brother walks to school.~~to
167~De onde são seus avós?~Where are your grandparents from?~~from
168~As aulas vão de março a julho.~{The classes are|Classes are|The classes go|Classes go|The classes run|Classes run} from March to July.~~from
169~Minha prima mora com a mãe.~My cousin lives with her mother.~~with
170~Café com leite para nós dois, por favor.~Coffee with milk for {the two of us|both of us|us two}, please.~~with
171~Eu estudo com a Ana de manhã.~I study with Ana in the morning.~~with
172~O café é para o meu pai.~The coffee is for my father.~~for
173~Estes dois livros são para quem?~Who are these two books for?~~for
174~Estudo por quatro horas.~I study for four hours.~~for
175~Um dos ovos está na mesa.~One of the eggs is on the table.~~of
176~Ela bebe uma xícara de café.~She drinks a cup of coffee.~~of
177~Metade dos livros é dele.~{Half of the books|Half the books} are his.~~of
178~A cadeira fica perto da janela.~The chair is by the window.~Use by.~by
179~Eu leio perto do mar.~I read by the sea.~Use by.~by
180~O gato dorme perto da porta.~The cat sleeps by the door.~Use by.~by
181~Nós escrevemos sobre a escola.~We write about {|the} school.~Use about.~about
182~Este livro é sobre uma família?~Is this book about a family?~Use about.~about
183~De quem é este livro de inglês?~{Whose English book is this|Whose is this English book}?~~this
184~Quem mora nesta casa amarela?~Who lives in this yellow house?~~this
185~Lemos este livro na escola.~We read this book at school.~~this
186~Aquela menina escreve em inglês.~That girl writes in English.~~that
187~Quem é aquele menino de olhos verdes?~Who is that boy with green eyes?~~that
188~Estas rosas são para vocês duas.~These roses are for {you two|both of you|the two of you}.~~these
189~Qual destas caixas é sua?~Which of these boxes is yours?~~these
190~Estes são os meus pais.~These are my parents.~~these
191~Quem são aqueles alunos?~Who are those students?~~those
192~Aquelas janelas estão sujas de novo.~Those windows are dirty again.~~those
193~Aqueles livros são para a aula de hoje?~Are those books for {today's class|the class today}?~~those
194~Meu irmão estuda lá.~My brother studies there.~Use there.~there
195~Minha família mora lá.~My family lives there.~~there
196~Eu escrevo no meu livro.~I write in my book.~~my
197~Minha avó lê na varanda.~My grandmother reads on the balcony.~~my
198~Qual é o número do seu telefone?~What is your phone number?~~your
199~Onde estão seus pais?~Where are your parents?~~your
200~Seu cachorro dorme aqui.~Your dog sleeps here.~~your
201~O carro dele é branco?~Is his car white?~~his
202~Ele lê para a filha dele.~He reads to his daughter.~~his
203~Ela mora com a irmã dela.~She lives with her sister.~~her
204~O livro dela é sobre gatos.~Her book is about cats.~~her
205~Estas rosas amarelas são para ela.~These yellow roses are for her.~~her
206~A nossa aula começa ao meio-dia.~Our class starts at noon.~~our
207~Este é o nosso cachorro, não o deles.~This is our dog, not theirs.~~our
208~Quem é a nossa professora hoje?~Who is our teacher today?~~our
209~Onde está a casa deles?~Where is their house?~~their
210~As filhas deles são minhas alunas.~Their daughters are my students.~~their
211~Eles escrevem para os avós deles.~They write to their grandparents.~~their
212~Alguns alunos estudam em casa.~Some students study at home.~Use some.~some
213~Ela bebe um pouco de leite no café da manhã.~She drinks {some|a little} milk for breakfast.~~some
214~Ela tem alguns livros em inglês.~She has some books in English.~Use some.~some
215~Alguma dessas maçãs está verde?~{Are any of these apples|Is any of these apples} green?~~any
216~Algum dos seus amigos é professor?~{Are any of your friends teachers|Is any of your friends a teacher}?~~any
217~Algum dos livros é seu?~{Are any of the books|Is any of the books} yours?~~any
`);
add("c6",`
1~Meu avô ama música brasileira.~My grandfather loves Brazilian music.
2~Você entende o que ela escreve?~Do you understand what she writes?
3~Minha mãe me liga às quartas de manhã.~My mom calls me on Wednesday mornings.
4~Eu compro pão para o café da manhã.~I buy bread for breakfast.
5~Quem compra o leite na sua casa?~Who buys the milk {in|at} your house?
6~Não compramos ovos aqui.~We do not buy eggs here.
7~Meu irmão paga o almoço aos sábados.~My brother pays for lunch on Saturdays.
8~Nós jogamos futebol na terça à noite.~We play {soccer|football} on Tuesday {night|evening}.
9~Minha filha joga futebol na escola.~My daughter plays {soccer|football} at school.
10~Tenho uma luva na bolsa.~I have {one|a} glove in {my|the} bag.
11~De quem são as luvas na cadeira?~Whose gloves are on the chair?
12~Este cinto é do meu avô.~This belt is my grandfather's.
13~Preciso de um cinto preto para o trabalho.~I need a black belt for work.
14~O cinto está na cama, embaixo das luvas.~The belt is on the bed under the gloves.
15~A gravata dele é vermelha também?~{Is his tie red too|Is his tie also red}?
16~Meu pai não gosta de gravatas azuis.~My father does not like blue ties.
17~Por que essa sandália está na cozinha?~Why is {this|that} sandal in the kitchen?
18~Ela quer comprar sandálias para a filha.~She wants to buy sandals for her daughter.
19~Meu gato dorme em cima das minhas pantufas.~My cat sleeps on my slippers.
20~Uma das pantufas está embaixo do sofá.~One of the slippers is under the sofa.
21~Minha bolsa tem dois zíperes.~My bag has two zippers.
22~O zíper da sua bolsa é verde?~{Is the zipper on your bag|Is the zipper of your bag|Is your bag's zipper} green?
23~Preciso de um zíper para esta bolsa.~I need a zipper for this bag.
24~O maiô da Ana é verde.~Ana's {swimsuit|bathing suit} is green.
25~O seu maiô está no banheiro?~Is your {swimsuit|bathing suit} in the bathroom?
26~Esta coroa é para a minha irmã.~This crown is for my sister.
27~A menina quer uma coroa para o carnaval.~The girl wants a crown for Carnival.
28~Por que o cachorro está com uma coroa?~{Why does the dog have a crown|Why is the dog wearing a crown}?
29~O colete da minha mãe tem zíper?~Does my mother's vest have a zipper?
30~Esse colete preto é meu.~{That|This} black vest is mine.
31~Minha irmã não gosta de saltos.~My sister does not like {heels|high heels}.
32~A sandália dela tem salto?~Does her sandal have a heel?
33~O salto é preto, mas a sandália é branca.~The heel is black but the sandal is white.
34~Meu filho quer um boné de futebol.~My son wants a soccer cap.
35~Aquele boné verde é seu?~Is that green cap yours?
36~O boné do motorista está no carro.~The driver's cap is in the car.
37~A gola do meu colete está suja.~{The collar of my vest|My vest collar} is dirty.
38~A gola é branca ou cinza?~Is the collar white or gray?
39~Meu colete não tem gola.~My vest has no collar.
40~Meu roupão está no banheiro.~My {robe|bathrobe} is in the bathroom.
41~A vovó precisa de um roupão novo.~Grandma needs a new {robe|bathrobe}.
42~O roupão rosa é seu, o branco é meu.~The pink robe is yours and the white one is mine.
43~A bolsa de mão está no carro?~Is the purse in the car?
44~A bolsa da minha avó não tem zíper.~My grandmother's purse has no zipper.
45~Você precisa de duas malas?~Do you need two suitcases?
46~O maiô está na mala grande.~The {swimsuit|bathing suit} is in the big suitcase.
47~Minha tia compra perfume para a minha mãe.~My aunt buys perfume for my mother.
48~Este perfume é da França?~Is this perfume from France?
49~O batom dela está na minha bolsa.~Her lipstick is in my purse.
50~Quero um batom vermelho, por favor.~I want {a|} red lipstick, please.
51~É batom no colarinho dele?~Is {that|it} lipstick on his collar?
52~Sua escova de cabelo está na mala?~Is your hairbrush in the suitcase?
53~Por que sua escova de cabelo está na cozinha?~Why is your hairbrush in the kitchen?
54~Este barbeador é do meu irmão.~This {razor|shaver} is my brother's.
55~O seu barbeador está no banheiro?~Is your {razor|razor blade} in the bathroom?
56~Meu pai precisa comprar um barbeador.~My father needs to buy a {razor|shaver}.
57~O avental do meu tio é de Londres.~My uncle's apron is from London.
58~Quem precisa de um avental para cozinhar?~Who needs an apron {to cook|for cooking}?
59~Meu pai quer um avental verde.~My father wants a green apron.
60~Meu moletom tem zíper.~My hoodie has a zipper.
61~Você quer o moletom cinza?~Do you want the gray hoodie?
62~O smoking dele está no armário.~His tuxedo is in the wardrobe.
63~O cantor precisa de um smoking preto.~The singer needs a black tuxedo.
64~O bebê tem um laço rosa no cabelo.~The baby has a pink bow in {her|his|its} hair.
65~O laço é para a caixa de chocolate.~The bow is for the {box of chocolates|box of chocolate|chocolate box}.
66~Minha filha gosta de laços grandes.~My daughter likes big bows.
67~As roupas do bebê estão na cama.~The baby's clothes are on the bed.
68~Quem compra suas roupas?~Who buys your clothes?
69~Os dois cadarços são brancos?~Are {the two|both} shoelaces white?
70~Meu gato brinca com o cadarço.~My cat plays with the shoelace.
71~Preciso de cadarços para o meu filho.~I need shoelaces for my son.
`);
add("c6",`
72~A pizza de espinafre tem queijo?~{Does the spinach pizza have cheese|Is there cheese on the spinach pizza}?
73~Meu filho não come espinafre de manhã.~My son does not eat spinach in the morning.
74~Temos aipo para a salada?~Do we have celery for the salad?
75~O aipo está embaixo da alface.~The celery is under the lettuce.
76~Ela come aipo com sal.~She eats celery with salt.
77~O rabanete no seu prato é para mim?~Is the radish on your plate for me?
78~Você gosta de rabanetes na salada?~Do you like radishes in your salad?
79~O suco de beterraba é vermelho.~{Beet juice|The beet juice|Beetroot juice} is red.
80~Preciso de uma beterraba para a salada.~I need {one|a} beet for the salad.
81~Meu avô cozinha abobrinha com arroz.~My grandpa cooks zucchini with rice.
82~Ela não compra abobrinha em janeiro.~She does not buy zucchini in January.
83~Meu pai e eu gostamos de alcachofra na pizza.~My father and I like {artichoke|artichokes} on pizza.
84~O que é uma alcachofra?~What is an artichoke?
85~Quero frango com aspargos.~I want chicken with asparagus.
86~O aspargo é para o jantar de hoje.~The asparagus is for {dinner today|today's dinner}.
87~Nossa salada tem couve-flor e ovo.~Our salad has cauliflower and {|an }egg.
88~Você gosta de brócolis com couve-flor?~Do you like broccoli with cauliflower?
89~A couve-flor não está na panela.~The cauliflower is not in the pot.
90~Você gosta de ervilha no arroz?~Do you like peas in {your|the|} rice?
91~O bebê come ervilhas com os dedos.~The baby eats peas with {his|her|its} fingers.
92~Nós comemos lentilhas no Ano-Novo.~We eat lentils {on New Year's Day|on New Year's|at New Year's|at New Year}.
93~Você quer arroz com lentilhas?~Do you want rice with lentils?
94~Os grãos-de-bico estão na panela?~Are the chickpeas in the pot?
95~Ela cozinha o grão-de-bico de manhã.~She cooks the chickpeas in the morning.
96~Tomo chá de gengibre com mel.~I drink ginger tea with honey.
97~Você gosta de gengibre no suco?~Do you like ginger in {your|the|} juice?
98~Um ovo com salsa, por favor.~An egg with parsley, please.
99~A salsa está na varanda com as plantas.~The parsley is on the balcony with the plants.
100~O arroz do meu pai tem salsa.~{My father's rice has parsley in it|My father's rice has parsley|There is parsley in my father's rice}.
101~É salsa ou manjericão?~Is it parsley or basil?
102~Gosto de manjericão na pizza.~I like basil on {pizza|my pizza|the pizza}.
103~A planta de manjericão precisa de água.~The basil plant needs water.
104~O chá de hortelã é para quem?~Who is the mint tea for?
105~Minha mãe tem hortelã na varanda.~My mother has mint on the balcony.
106~O leite de aveia é seu?~Is the oat milk yours?
107~Ele come aveia com morangos?~Does he eat oats with strawberries?
108~O pão tem trigo?~{Does the bread have wheat in it|Does the bread have wheat|Is there wheat in the bread}?
109~Não como trigo.~I do not eat wheat.
110~Nós não compramos trigo aqui.~We do not buy wheat here.
111~A massa da pizza está na mesa.~The pizza dough is on the table.
112~Por que você está com massa no cabelo?~{Why do you have dough in your hair|Why is there dough in your hair}?
113~Ele não come a casca do pão.~He does not eat the bread crust.
114~Eu gosto da borda da pizza.~I like {the pizza crust|pizza crust|the crust of the pizza}.
115~Este ovo tem duas gemas!~This egg has two yolks!
116~A gema está muito amarela.~The yolk is very yellow.
117~Caldo de galinha para nós dois, por favor.~Chicken broth for {the two of us|both of us}, please.
118~Minha avó cozinha o arroz no caldo.~My grandmother cooks the rice in {broth|the broth}.
119~Hoje temos ensopado de carne.~Today we have {meat|beef} stew.
120~O ensopado tem lentilhas e ervilhas?~{Does the stew have lentils and peas|Does the stew have lentils and peas in it|Are there lentils and peas in the stew}?
121~Meu irmão não gosta de ensopado de frango.~My brother does not like chicken stew.
122~Gosto de canela no café.~I like cinnamon in {my coffee|coffee|the coffee}.
123~A canela está com o açúcar.~The cinnamon is with the sugar.
124~Quero panquecas de maçã com canela.~I want apple pancakes with cinnamon.
125~Ela come picles no café da manhã?~Does she eat pickles {for|at} breakfast?
126~Não quero picles na salada.~I do not want pickles {in|on} {my|the} salad.
127~Estes picles são seus?~Are these pickles yours?
128~O que é um nabo?~What is a turnip?
129~Compramos nabos para o ensopado.~We {buy|bought} turnips for the stew.
`);
add("c6",`
130~O que você lê de manhã?~What do you read in the morning?~~what
131~O que tem na sua mala?~{What is in your suitcase|What is there in your suitcase|What do you have in your suitcase}?~~what
132~Quem cozinha o jantar na sua casa?~Who cooks dinner {in|at} your {house|home}?~~who
133~Quem precisa de uma cadeira?~Who needs a chair?~~who
134~Onde está o boné do seu filho?~Where is your son's cap?~~where
135~Onde vocês compram pão?~Where do you buy bread?~~where
136~Quando começa o semestre?~When does the semester start?~~when
137~Quando você liga para a sua mãe?~When do you call your mother?~~when
138~Por que o gato está na minha mala?~Why is the cat in my suitcase?~~why
139~Por que precisamos de açúcar?~Why do we need sugar?~~why
140~Como você cozinha as lentilhas?~How do you cook {|the }lentils?~~how
141~Como seu pai está hoje?~How is your father {|doing }today?~~how
142~Como se escreve o seu sobrenome?~{How do you write your surname|How do you write your last name|How do you spell your surname|How do you spell your last name|How is your surname spelled|How is your last name spelled}?~~how
143~Qual gravata ele quer, a verde ou a azul?~Which tie does he want, {the green one or the blue one|the green or the blue one|the green one or the blue one|green or blue}?~~which
144~Qual é a sua mala?~{Which suitcase is yours|Which is your suitcase|Which one is your suitcase}?~~which
145~De quem é este avental?~Whose apron is this?~~whose
146~De quem são os livros na mesa?~{Whose books are on the table|Whose are the books on the table}?~~whose
147~De quem é o cachorro que dorme aqui?~{Whose dog sleeps here|Whose is the dog that sleeps here}?~~whose
148~Quanto açúcar você quer no suco?~How much sugar do you want in {your|the} juice?
149~Quanto você paga pela aula?~How much do you pay for the class?
150~De quanto sal precisamos?~How much salt do we need?
151~Quantos alunos leem em inglês?~How many students read in English?
152~Quantos minutos temos?~How many minutes do we have?
153~Quantas janelas a cozinha tem?~{How many windows does the kitchen have|How many windows are there in the kitchen}?
154~Com que frequência você cozinha?~How often do you cook?
155~Com que frequência o seu filho joga futebol?~How often does your son play soccer?
156~Com que frequência eles compram leite?~How often do they buy milk?
157~Se precisar de ajuda, me ligue.~If you need help, call me.~~if
158~Se quiser, leia de novo.~If you want{| to}, read {it |}again.~~if
159~Se o bebê estiver doente, ligue para o médico.~If the baby is sick, call the doctor.~~if
160~Minha irmã é mais alta do que eu.~My sister is taller than {me|I am|I}.~Para comparar alturas, use taller than, mais alto do que.~than
161~A cozinha é menor que o quarto.~The kitchen is smaller than the bedroom.~Menor do que se diz smaller than.~than
162~Meu filho acorda mais cedo que eu.~My son wakes up earlier than {I do|me}.~Para comparar os horários, use earlier than, mais cedo que.~than
163~Eu trabalho como motorista.~I work as a driver.~~as
164~Ele é tão alto quanto o irmão?~Is he as tall as his brother?~Para dizer tão alto quanto, use as tall as.~as
165~Minha avó também estuda inglês.~My {grandmother|grandma} {also studies English|studies English too}.
166~Eu também quero um pouco de chá.~{I also want {some|a little|a bit of} tea|I want {some|a little|a bit of} tea too}.
167~Só temos uma hora.~We {only have|have only|just have} {one|an} hour.
168~Temos o mesmo sobrenome.~We have the same {surname|last name}.
169~Elas estudam na mesma escola?~Do they study {at|in} the same school?
170~Minha irmã e eu lemos o mesmo livro.~My sister and I read the same book.
171~Onde está a outra luva?~Where is the other glove?
172~O outro ônibus é verde.~The other bus is green.
173~Quem são os outros alunos?~Who are the other students?
174~Quero outra xícara de café.~I want another cup of coffee.
175~Precisamos de outro livro?~Do we need another book?
176~Cada um dos meninos tem um boné.~{Each boy|Each of the boys} has a cap.
177~Cada aula tem uma hora de duração.~Each class {is one hour long|is an hour long|lasts one hour|lasts an hour}.
178~Tanto minha mãe quanto meu pai leem em inglês.~{Both my mother and {my |}father read|My mother and my father both read} in English.
179~As duas meninas gostam de pizza?~Do {both girls|both of the girls|the two girls} like pizza?
180~Você precisa de mais água?~Do you need more water?
181~A maioria dos alunos mora aqui.~{Most students|Most of the students} live here.
182~A maior parte do leite é para o bebê.~Most of the milk is for the baby.
183~A maioria dos meus amigos não dirige.~Most of my friends do not drive.
`);
add("c7",`
1~Minha tia mora na mesma rua que eu.~My aunt lives {on|in} the same street as {me|I do|I am}.
2~Vocês jogam futebol no parque aos domingos?~Do you play soccer {in|at} the park on Sundays?
3~Este supermercado vende pão?~Does this supermarket sell bread?
4~Minha irmã e eu trabalhamos no mesmo supermercado.~My sister and I work {at|in} the same supermarket.
5~Sua mãe é enfermeira naquele hospital?~Is your mother a nurse {at|in} that hospital?
6~O restaurante só tem quatro mesas.~The restaurant {only has|has only} four tables.
7~Por que este restaurante não vende suco?~{Why does this restaurant not sell juice|Why doesn't this restaurant sell juice}?
8~Eu tomo café da manhã na estação.~I {have|eat} breakfast at the station.
9~Tem hortelã no seu jardim?~{Is there {any |}mint in your garden|Do you have {any |}mint in your garden}?
10~Nossa casa tem um jardim pequeno.~Our house has a small garden.
11~Tem um ninho debaixo da minha janela.~There is a nest under my window.~~under
12~O que tem debaixo do sofá?~What is under the sofa?~~under
13~Minhas sandálias estão debaixo da mesa?~Are my sandals under the table?~~under
14~A biblioteca da escola tem livros em inglês?~Does the school library have {books in English|English books}?~Biblioteca é library. Livraria é onde se compram livros.
15~Às sextas eu estudo na biblioteca.~{On Fridays I study {at|in} the library|I study {at|in} the library on Fridays}.
16~A padaria da esquina vende café.~{The bakery {on|at} the corner|The corner bakery} sells coffee.
17~Tem alguma padaria entre o hotel e a estação?~Is there {a|any} bakery between the hotel and the station?
18~Quantas girafas há no zoológico?~How many giraffes are there {at|in} the zoo?
19~Meu tio trabalha com os pinguins no zoológico.~My uncle works with the penguins {at|in} the zoo.
20~Qual caixa de correio é a sua?~{Which mailbox is yours|Which is your mailbox|Which one is your mailbox}?
21~Nossa caixa de correio fica atrás daquela árvore.~Our mailbox is behind that tree.
22~A escada rolante da estação não funciona.~The {escalator at the station|escalator in the station|station escalator} {does not work|is not working}.
23~Tem uma escada rolante à esquerda?~Is there an escalator {on|to} the left?
24~Quem mora naquele farol?~Who lives in that lighthouse?
25~Daqui, o farol parece pequeno.~From here the lighthouse {seems|looks} small.
26~Há um farol branco entre o hotel e o mar.~There is a white lighthouse between the hotel and the sea.
27~O parquinho está vazio hoje.~The playground is empty today.
28~Os pais estão no banco perto do parquinho.~The parents are on the bench {near|by} the playground.
29~Meu avô trabalha no cemitério.~My {grandfather|grandpa} works {at|in} the cemetery.
30~Há rosas brancas no cemitério?~Are there white roses in the cemetery?
31~Há um banco debaixo da árvore no cemitério.~There is a bench under the tree in the cemetery.
32~Como funciona um moinho de vento?~How does a windmill work?
33~Tem um moinho de vento no morro.~There is a windmill on the hill.
34~Os dois moinhos de vento são do mesmo ano.~{Both windmills are|Both of the windmills are|The two windmills are} from the same year.
35~Por que o celeiro não tem porta?~{Why does the barn not have a door|Why doesn't the barn have a door}?
36~O gato costuma dormir no celeiro.~The cat usually sleeps in the barn.
37~Nosso celeiro é grande, mas a casa é pequena.~Our barn is {big|large}, but the house is small.
38~Quanta água há atrás da barragem?~How much water is there behind the dam?
39~Meu pai trabalha na barragem aos sábados.~My father works at the dam on Saturdays.
40~Não há casas perto da represa.~There are no houses near the dam.
41~De manhã caminhamos até o porto.~{In the morning we walk to the harbor|We walk to the harbor in the morning|In the morning we walk to the harbour|We walk to the harbour in the morning}.
42~Tem algum restaurante perto do porto?~Is there {a|any} restaurant {near|by} the {harbor|harbour}?
43~Aquele farol fica à esquerda do porto.~That lighthouse is {to|on} the left of the {harbor|harbour}.
44~Tem um poste de luz bem ao lado da minha janela.~There is a {streetlight|street light|street lamp} {right |}next to my window.
45~Quantos postes de luz há nesta rua?~How many {streetlights|street lights|street lamps} are there {on|in} this street?
46~O poste de luz da esquina não funciona.~The {streetlight|street light|street lamp} {on|at} the corner {does not work|is not working}.
47~Tem uma placa perto do parque?~Is there a sign near the park?
48~A placa está em inglês e em português.~The sign is in English and {|in }Portuguese.
49~Por que seu rosto está naquele outdoor?~Why is your face on that billboard?
50~Este outdoor é muito grande para esta rua.~This billboard is too big for this street.~Cuidado: outdoor em inglês quer dizer ao ar livre.
51~Qual é o número de telefone no outdoor?~What is the phone number on the billboard?
52~Cada cabana tem duas camas.~Each hut has two beds.
53~Quem mora na cabana ao lado do moinho de vento?~Who lives in the hut next to the windmill?
54~Tem banheiro na cabana?~Is there a bathroom in the hut?
55~Quantos anos tem essa pirâmide?~How old is {this|that} pyramid?
56~A pirâmide pequena fica à direita.~The small pyramid is {on|to} the right.
57~Como é dormir em um iglu?~What is it like to sleep in an igloo?
58~Este iglu tem uma janela?~Does this igloo have a window?
59~Duas pessoas dormem neste iglu.~Two people sleep in this igloo.
60~Meu avô caminha até a mesquita às sextas-feiras.~My {grandfather|grandpa} walks to the mosque on Fridays.
61~O jardim atrás da mesquita é lindo.~The garden behind the mosque is beautiful.
62~Tem alguma mesquita perto do hotel?~Is there {a|any} mosque near the hotel?
63~Meus pais são desta cidadezinha.~My parents are from this small town.
64~Só existe um hospital nesta cidade pequena.~There is only one hospital in this small {town|city}.
65~O hidrante da nossa rua é amarelo.~The {hydrant|fire hydrant} {on|in} our street is yellow.
66~Há um carro vermelho ao lado do hidrante.~There is a red car next to the {hydrant|fire hydrant}.
67~O hidrante fica entre as duas árvores?~Is the {hydrant|fire hydrant} between the two trees?
68~A padaria fica à direita da rotatória.~The bakery is {to|on} the right of the roundabout.
69~Quantas ruas começam nesta rotatória?~How many streets start {at|in} this roundabout?
70~Tem um buraco na minha luva.~{There is a hole in my glove|My glove has a hole{| in it}}.
71~O cachorro dorme num buraco no jardim.~The dog sleeps in a hole in the garden.
72~Minha filha estuda inglês na universidade.~My daughter studies English {at the university|at university|in the university}.
73~A biblioteca da universidade está vazia hoje.~The university library is empty today.
74~Tem tubarões nesse aquário?~Are there {any |}sharks in {this|that} aquarium?
75~Os alunos caminham da escola até o aquário.~The students walk from {the |}school to the aquarium.
76~Nosso aquário tem uma tartaruga e dois caranguejos.~Our aquarium has a turtle and two crabs.
77~Meu avô lê na poltrona à tarde.~My {grandfather|grandpa} reads in the armchair in the afternoon.
78~Por que há duas poltronas na cozinha?~Why are there two armchairs in the kitchen?
79~A poltrona perto da janela é minha.~The armchair {by|near} the window is mine.
80~Não preciso de outra estante de livros.~I do not need another {bookshelf|bookcase}.
81~Tem um livro de inglês na estante?~Is there an English book {on the bookshelf|on the shelf|in the bookcase}?
82~Minha estante de livros está quase vazia.~My {bookshelf|bookcase} is almost empty.
83~Quem limpa o lustre do hotel?~Who cleans the hotel chandelier?
84~Aquele lustre é de 1890.~That chandelier is from 1890.
85~Há três lustres grandes no restaurante.~There are three {big|large} chandeliers in the restaurant.
86~No Natal, lemos perto da lareira.~{At|On} Christmas we read {by|near} the fireplace.
87~Há uma lareira em cada quarto?~Is there a fireplace in each bedroom?
88~Precisamos de um aquecedor novo.~We need a new heater.
89~O aquecedor do quarto não funciona.~{The heater in the bedroom|The bedroom heater} {does not work|is not working}.
90~Por que o aquecedor está ligado em julho?~Why is the heater {on|turned on|switched on} in July?
91~Tem uma gravata na maçaneta.~There is a tie on the {doorknob|door knob|door handle}.
92~A maçaneta do banheiro está suja.~The bathroom {doorknob|door knob|door handle} is dirty.
93~O buraco da fechadura fica debaixo da maçaneta.~The keyhole is under the {doorknob|door knob|door handle}.
94~Tem uma formiga no buraco da fechadura!~There is an ant in the keyhole!
95~Por que essa porta tem dois buracos de fechadura?~Why does {this|that} door have two keyholes?
96~Minhas sandálias estão no capacho.~My sandals are on the doormat.
97~Por que o capacho está na cozinha?~Why is the doormat in the kitchen?
98~O cachorro costuma dormir no capacho.~The dog usually sleeps on the doormat.
99~As persianas da cozinha são brancas.~{The blinds in the kitchen|The kitchen blinds} are white.~Em inglês, use o plural blinds.
100~Este quarto precisa de persianas?~Does this bedroom need blinds?
101~Quem limpa as persianas da escola?~Who cleans the school blinds?
102~Quero uma almofada para a minha poltrona.~I want a cushion for my armchair.
103~Meu telefone está debaixo da almofada azul?~Is my phone under the blue cushion?
104~Essa colcha é da minha avó.~{This|That} quilt is my {grandmother's|grandma's}.
105~O gato adora dormir na colcha.~The cat loves {sleeping|to sleep} on the quilt.
106~Tem uma fronha limpa no quarto.~There is a clean pillowcase in the bedroom.
107~Estas duas fronhas são suas?~Are these two pillowcases yours?
108~Precisamos de mais duas fronhas.~We need {two more|another two} pillowcases.
109~O berço fica entre a cama e a janela.~The crib is between the bed and the window.
110~Vocês já têm um berço para o bebê?~Do you already have a crib for the baby?
111~Meus dois meninos querem um beliche.~My two boys want {a bunk bed|bunk beds}.
112~Onde fica o beliche do seu irmão?~Where is your brother's bunk bed?
113~O beliche é alto demais para este quarto.~The bunk bed is too {tall|high} for this bedroom.
114~De quem é o livro na mesa de cabeceira?~Whose book is on the {nightstand|bedside table}?
115~Minha mesa de cabeceira fica do lado esquerdo da cama.~My {nightstand|bedside table} is {on the left of|on the left side of|to the left of} the bed.
116~Minhas gravatas estão no armário ou na mala?~Are my ties in the {closet|wardrobe} or in the suitcase?
117~O que há atrás da porta do armário?~What is behind the closet door?
118~A escadaria do hotel é linda.~The hotel staircase is beautiful.
119~Há um armário debaixo da escada?~Is there a {closet|cupboard|wardrobe} under the {staircase|stairs}?
120~O corredor da escola é muito longo.~The school {hallway|corridor} is {very|really} long.
121~Tem duas portas à esquerda no corredor.~There are two doors on the left in the {hallway|corridor}.
122~Por que os alunos estão no corredor?~Why are the students in the {hallway|corridor}?
123~Tomamos café na varanda aos domingos.~We {drink|have} coffee on the {porch|balcony} on Sundays.
124~O cachorro está debaixo da varanda da frente.~The dog is under the {porch|front porch}.
125~Os meninos jogam futebol no gramado.~The boys play soccer on the lawn.
126~O gramado precisa de água?~Does the lawn need water?
127~Em agosto nosso gramado fica marrom.~In August our lawn {becomes|turns} brown.
128~Tem um ninho na cerca viva.~There is a nest in the hedge.
129~A cerca viva entre as casas é muito alta.~The hedge between the houses is very {tall|high}.
130~O que tem atrás da cerca viva?~What is behind the hedge?
131~Meu pai costuma ler na rede.~My father usually reads in the hammock.
132~Quanto custa uma rede?~{How much is a hammock|How much does a hammock cost}?
133~Quem limpa a churrasqueira aos domingos?~Who cleans the grill on Sundays?
134~Tem frango na churrasqueira?~Is there {any |}chicken on the grill?
135~A lixeira da cozinha está vazia.~{The trash can in the kitchen|The kitchen trash can|The trash bin in the kitchen|The kitchen trash bin} is empty.
136~Precisamos de uma lixeira no banheiro?~Do we need a {trash can|trash bin} in the bathroom?
137~O que tem debaixo do vaso de planta?~What is under the {flowerpot|flower pot|plant pot}?
138~Tem hortelã naquele vaso de planta.~There is {some |}mint in that {flowerpot|flower pot|plant pot}.
139~Este vaso é pequeno demais para a planta.~This {flowerpot|flower pot|plant pot} is too small for the plant.
`);
add("c8",`
1~Nós corremos no parque aos sábados.~We run {in|at} the park on Saturdays.
2~Seu cachorro corre com você?~Does your dog run with you?
3~Você sabe desenhar um gato?~Can you draw a cat?
4~Ela gosta de andar de ônibus.~She likes {to ride|riding|to ride on|riding on} the bus.
5~Meu avô anda de camelo.~My grandfather rides a camel.
6~Posso ir de carona com você?~{Can I ride with you|Can I go with you by car|Can I ride in your car}?~Use o verbo ride.
7~Os pinguins não sabem voar.~{|The }penguins {cannot|can not} fly.
8~As águias voam sobre o mar.~{|The }eagles fly over the sea.
9~Daqui dá para ver o porto.~{You can see the {harbor|harbour} from here|From here you can see the {harbor|harbour}|I can see the {harbor|harbour} from here}.
10~Não consigo encontrar a outra luva.~I {cannot|can not} find the other glove.
11~Você se lembra da nossa primeira aula?~Do you remember our first {class|lesson}?
12~Eu me lembro do rosto dele.~I remember his face.
13~Meu irmão sabe pilotar um avião.~My brother can {fly|pilot} a plane.
14~Consigo ouvir um helicóptero, mas não consigo vê-lo.~I can hear a helicopter, but I {cannot|can not} see it.
15~O hospital tem um helicóptero?~Does the hospital have a helicopter?
16~De quem é aquela moto preta?~{Whose black {motorcycle|motorbike} is that|Whose is that black {motorcycle|motorbike}}?
17~Meu tio conserta carros e motos.~My uncle {fixes|repairs} cars and {motorcycles|motorbikes}.
18~O trator fica atrás do celeiro.~The tractor is behind the barn.
19~Quem sabe consertar este trator?~Who can fix this tractor?
20~Você sabe desenhar um foguete?~Can you draw a rocket?
21~O menino quer um livro sobre foguetes.~The boy wants a book about rockets.
22~Daqui dá para ver o foguete no céu.~{From here you can see the rocket in the sky|You can see the rocket in the sky from here|I can see the rocket in the sky from here}.
23~Esse submarino é amarelo?~Is {this|that} submarine yellow?
24~Quantas pessoas trabalham no submarino?~How many people work {on|in} the submarine?
25~Por que tem água na canoa?~Why is there water in the canoe?
26~Você consegue carregar esta canoa?~Can you carry this canoe?
27~A canoa do meu pai é verde.~My father's canoe is green.
28~O veleiro branco é nosso.~The white sailboat is ours.
29~Onde posso comprar um veleiro pequeno?~Where can I buy a small sailboat?
30~Minha filha vai de bonde para a escola.~My daughter {rides the tram to school|takes the tram to school|goes to school by tram}.
31~O primeiro bonde está aqui às seis.~The first tram is here at six.
32~Posso pagar no bonde?~Can I pay on the tram?
33~O cavalo e a carroça estão perto da árvore.~The horse and the {wagon|cart} are near the tree.
34~Por que a carroça está vazia?~Why is the {wagon|cart} empty?
35~O que há na carroça debaixo da colcha?~What is in the {wagon|cart} under the quilt?
36~O veleiro tem uma âncora nova.~The sailboat has a new anchor.
37~Dá para ver a âncora debaixo da água?~Can you see the anchor {under the water|underwater}?
38~Ele desenha uma âncora no braço.~He draws an anchor on his arm.
39~Esse paraquedas é seu?~Is {this|that} parachute yours?
40~Cada aluno tem um paraquedas.~Each student has a parachute.
41~Minha filha quer um balão rosa.~My daughter wants a pink balloon.
42~Quantos balões você consegue carregar?~How many balloons can you carry?
43~Tem um balão na árvore.~There is a balloon {in|on} the tree.
44~Posso andar de patinete no parque?~Can I ride {a|my} scooter {in|at} the park?
45~Este patinete é do seu filho?~Is this your son's scooter?
46~A van da escola já está aqui.~The school van is already here.
47~Cabem oito pessoas nesta van?~{Can this van carry eight people|Can eight people fit in this van|Can this van fit eight people|Does this van fit eight people}?
48~Meu pai dirige a van aos sábados.~My father drives the van on Saturdays.
49~Tem três pessoas na jangada.~There are three people on the raft.
50~A jangada não tem âncora.~The raft {has no anchor|does not have an anchor}.
51~Eles conseguem ver a jangada do helicóptero.~They can see the raft from the helicopter.
52~Precisamos de um reboque para a canoa.~We need a trailer for the canoe.
53~O reboque já está atrás do carro?~Is the trailer already behind the car?
54~O que há debaixo do reboque?~What is under the trailer?
55~O que tem na balsa?~What is on the ferry?
56~A primeira balsa está quase vazia.~The first ferry is almost empty.
57~Podemos pagar na balsa?~Can we pay on the ferry?
58~Meu irmão trabalha num navio.~My brother works on a ship.
59~Há dois navios no porto hoje.~There are two ships {in|at} the {harbor|harbour} today.
60~Um dos faróis do meu carro não funciona.~One of {my headlights|the car headlights} {does not work|is not working}.
61~Por que os faróis do carro estão ligados?~Why are the {headlights|car headlights} {on|turned on}?
62~Este cinto de segurança é curto demais.~This seatbelt is too short.~~@m52:seatbelt
63~O cinto de segurança do motorista está sujo.~The driver's seatbelt is dirty.~~@m52:seatbelt
64~Quem pode consertar meu cinto de segurança?~Who can fix my seatbelt?~~@m52:seatbelt
65~Tem uma árvore nos trilhos.~There is a tree on the tracks.
66~Os trilhos passam atrás da escola.~The tracks {run|go|pass} behind the school.
67~O trenó está no celeiro.~The {sled|sleigh} is in the barn.
68~Quantas pessoas cabem nesse trenó?~How many people {can ride|can fit|fit} {on|in} {this|that} sled?
69~Minha irmã e eu pintamos o trenó de vermelho.~My sister and I {paint|painted} the sled red.
70~Você pode chamar um táxi para mim?~Can you {call a taxi for me|call me a taxi}?
71~Meu avô dirige um táxi em Recife.~My {grandfather|grandpa} drives a taxi in Recife.
72~O táxi amarelo é para o hotel?~Is the yellow taxi for the hotel?
73~Meu irmão pisca o olho para mim.~{My brother winks at me|My brother winks at me with one eye}.
74~Você consegue piscar só o olho esquerdo?~Can you wink {with ||only |only with |with only }your left eye?
75~Por que piscamos?~Why do we blink?
76~O bebê quase nunca pisca.~The baby {almost never|hardly ever} blinks.
77~Você sabe dar um soco?~Can you {punch|throw a punch}?
78~Você consegue dar um soco no saco com a mão esquerda?~Can you punch the bag with your left hand?
79~O menino dá um soco na almofada.~The boy punches the cushion.
80~O bebê dá um tapinha na água.~The baby slaps the water.
81~Por que ele bate na mesa com a mão aberta?~Why does he slap the table{| with his open hand| with an open hand}?
82~Estas sandálias apertam meus pés.~These sandals pinch my feet.
83~Não belisque o bebê.~Do not pinch the baby.
84~Por que você me cutuca com o dedo?~Why {do you poke|are you poking} me with your finger?
85~O bebê cutuca meu nariz.~The baby pokes my nose.
86~Seu cabelo faz cócegas no meu rosto.~Your hair tickles my face.
87~Meu pai faz cócegas no bebê.~My father tickles the baby.
88~Meu filho consegue pular no pé esquerdo.~My son can hop on his left foot.
89~Os sapos pulam do banco para a água.~The frogs hop from the bench into the water.
90~O cavalo consegue saltar sobre a cerca viva?~Can the horse leap over the hedge?
91~O gato salta da cama para a poltrona.~The cat leaps from the bed to the armchair.
92~Vejo um golfinho saltar para fora da água.~I see a dolphin leap out of the water.
93~Eu me agacho para brincar com meu filho.~I {squat|squat down|crouch|crouch down} to play with my son.
94~Você consegue se agachar e tocar os pés?~Can you {squat|squat down|crouch|crouch down} and touch your feet?
95~O gato se agacha debaixo do banco.~The cat {crouches|crouches down} under the bench.
96~Eu me abaixo atrás da porta.~I {crouch|crouch down} behind the door.
97~Andamos na ponta dos pés até o berço.~We {tiptoe|tiptoed|walk on tiptoe|walked on tiptoe} to the crib.
98~Por que você anda na ponta dos pés na cozinha?~Why {do you tiptoe|are you tiptoeing|do you walk on tiptoe|are you walking on tiptoe} in the kitchen?
99~Consigo ouvir as meninas dando risadinhas.~I can hear the girls {giggle|giggling}.
100~O bebê dá risadinhas quando eu canto.~The baby giggles when I sing.
101~Por que você franze a testa quando lê?~Why do you frown when you read?
102~Eu franzo a testa quando estou bravo.~I frown when I am angry.
103~O menino abre um sorriso para mim.~The boy {grins|smiles} at me.
104~Ela sempre abre um sorriso quando vê o cachorro.~She always {grins|smiles} when she sees the dog.
105~Ele começa a soluçar de tanto chorar.~He starts to sob.
106~Dá para ouvir o bebê soluçar de tanto chorar?~Can you hear the baby {sob|sobbing}?
107~Meu filho quase nunca arrota.~My son {almost never|hardly ever} burps.
108~Por que arrotamos?~Why do we burp?
109~Por que ela desmaia na aula?~Why does she faint in class?
110~Por que as pessoas desmaiam?~Why do people faint?
111~Às vezes eu desmaio no hospital.~{I sometimes faint|Sometimes I faint} {at|in} the hospital.
112~O menino bate continência para o avô.~The boy salutes his grandfather.
113~Por que eles batem continência?~Why do they salute?
114~Com que mão você bate continência?~{Which hand do you salute with|With which hand do you salute}?
115~Não consigo destrancar meu carro.~I cannot unlock my car.
116~Quem destranca a biblioteca de manhã?~Who unlocks the library in the morning?
117~Você pode desamarrar meu avental?~Can you untie my apron?
118~Meu filho já sabe desamarrar os cadarços.~My son can already untie his shoelaces.
119~Desamarre a canoa, por favor.~Please untie the canoe.
120~Você consegue abrir o zíper da mala?~Can you unzip the suitcase?
121~Eu abro o zíper do moletom.~I unzip my {hoodie|sweatshirt}.
122~Não consigo abrir o zíper desta bolsa com uma mão só.~I cannot unzip this bag with {one|only one} hand.
123~Eu polvilho canela na maçã.~I sprinkle cinnamon on the apple.
124~Você pode salpicar salsa no frango?~Can you sprinkle parsley on the chicken?
125~Ele sempre polvilha açúcar nas panquecas.~He always sprinkles sugar on {his|the} pancakes.
126~Quem esfrega a banheira?~Who scrubs the bathtub?
127~Eu esfrego as panelas com uma esponja.~I scrub the {pots|pans} with a sponge.
128~Meu pai esfrega a churrasqueira aos domingos.~My father scrubs the grill on Sundays.
129~Você enxágua o arroz?~Do you rinse the rice?
130~Eu enxáguo a esponja com água.~I rinse the sponge with water.
131~Por favor, enxágue os pratos.~Please rinse the plates.
132~A gente sobe a rua a pé.~{We walk up the street|We go up the street on foot}.~~up
133~O gato consegue subir correndo a escada?~Can the cat run up the {staircase|stairs}?~~up
134~Meus braços estão para cima.~My arms are up.~~up
135~Consigo descer a escada a pé.~I can {walk|go} down the {staircase|stairs}.~~down
136~Minhas mãos estão abaixadas.~My hands are down.~~down
137~O cachorro corre rua abaixo.~The dog runs down the street.~~down
138~O aquecedor está desligado?~Is the heater {off|turned off|switched off}?~~off
139~O gato pula do sofá.~The cat jumps {off|from} the sofa.~~off
140~Meus faróis estão desligados.~My headlights are {off|turned off|switched off}.~~off
141~O avião voa por cima da cidade.~The plane flies over the city.~~over
142~Você consegue pular por cima deste banco?~Can you jump over this bench?~~over
143~Tem um lustre sobre a mesa.~There is a chandelier {over|above} the table.~~over
144~Os meninos pulam na canoa.~The boys jump into the canoe.~~into
145~O cachorro corre para dentro da casa.~The dog runs into the house.~~into
146~Eles caminham pelo parque até a estação.~They walk through the park to the station.~~through
147~Consigo ver o jardim pela janela.~I can see the garden through the window.~~through
148~Eu acordo antes das seis.~I wake up before six.
149~A escola fica a dez minutos daqui.~The school is ten minutes {away|from here|away from here}.
150~A águia voa para longe.~The eagle flies away.
151~A biblioteca fica a uma rua daqui.~The library is {one|a} street {away|from here|away from here}.
152~Eles correm em volta do parque aos domingos.~They run around the park on Sundays.
153~Há uma cerca viva em volta do jardim.~There is a hedge around the garden.
154~O avião voa em direção ao aeroporto.~The plane flies {toward|towards} the airport.
155~Meu filho corre em direção ao ônibus.~My son runs {toward|towards} the bus.
156~O táxi está na frente do hotel.~The taxi is in front of the hotel.
157~Tem um jardim na frente da biblioteca.~There is a garden in front of the library.
158~Quem está no alto do farol?~Who is {at the top|on top|on the top} of the lighthouse?
159~O que tem em cima do armário?~What is on top of the closet?
160~Do alto do morro dá para ver o mar.~{From the top of the hill you can see the sea|You can see the sea from the top of the hill|I can see the sea from the top of the hill}.
161~Tem água no fundo da bolsa.~There is water {at|in} the bottom of the bag.
162~O açúcar está no fundo da xícara.~The sugar is {at|in} the bottom of the cup.
163~O que há no pé da escada?~What is at the bottom of the {staircase|stairs}?
164~Até onde você consegue correr?~How far can you run?
165~O zoológico não fica longe do hotel.~The zoo is not far from the hotel.
166~A escola fica no meio da cidade.~The school is in the middle of {town|the town|the city}.
167~Quem é a menina do meio?~Who is the girl in the middle?
168~No meio do jardim há um banco.~{There is a bench in the middle of the garden|In the middle of the garden there is a bench}.
169~Tem um gato entre as flores.~There is a cat among the flowers.
170~Consigo ver meu filho entre os alunos.~I can see my son among the students.
171~Não tem muito café na xícara.~There is not {much|a lot of} coffee in the cup.
172~Nós não bebemos muito leite.~We do not drink {much|a lot of} milk.
173~Você não precisa de muito açúcar.~You do not need {much|a lot of} sugar.
174~Há muitas árvores neste jardim?~Are there many trees in this garden?
175~Preciso de um pouco de água.~I need {a little|a bit of} water.
176~Tem pouco leite na garrafa.~There is {little|very little|not much} milk in the bottle.
177~Minha irmã lê muito.~My sister reads a lot.
178~Todos os meus amigos sabem cantar.~All my friends can sing.
179~Todos os quartos têm janelas.~{All the bedrooms|All bedrooms|All of the bedrooms} have windows.
180~Ela é uma professora tão jovem!~She is such a young teacher!
181~Por que você quer um carro tão grande?~Why do you want such a big car?
182~Você mesmo conserta sua bicicleta?~Do you fix your bike yourself?
183~Você consegue carregar isso sozinho?~Can you carry this by yourself?
184~Eu mesmo preparo o jantar.~I cook dinner myself.
185~Eu consigo abrir a porta sozinho.~I can open the door by myself.
186~Eu mesmo conserto meu carro.~I fix my car myself.
`);
add("c9",`
1~Ele está lavando o carro do pai.~He is washing his father's car.
2~Estou lavando minhas mãos.~I am washing my hands.
3~Quem está procurando o cachorro?~Who is looking for the dog?
4~Está chovendo no parque?~Is it raining in the park?
5~Meu filho sempre ri quando eu canto.~My son always laughs when I sing.
6~Ela está sorrindo para o bebê.~She is smiling at the baby.
7~Posso pegar sua borracha?~Can I {have|borrow|take|get} your eraser?
8~A borracha está embaixo do seu livro.~The eraser is under your book.
9~Minha régua é curta demais.~My ruler is too short.
10~Você está procurando uma régua?~Are you looking for a ruler?
11~A régua está debaixo do livro de inglês.~The ruler is under the English book.
12~Este caderno é para a aula de inglês.~This notebook is for {|the }English class.~Um notebook de papel é um caderno. Para o computador, diga laptop.
13~O que você está escrevendo no seu caderno?~What are you writing in your notebook?
14~Minha calculadora não está funcionando.~My calculator {is not working|does not work}.
15~Podemos comprar uma calculadora aqui?~Can we buy a calculator here?
16~Quanto custa esta calculadora?~{How much is this calculator|How much does this calculator cost}?
17~Por favor, abra a pasta verde.~Please open the green folder.
18~Meu caderno está dentro da pasta.~My notebook is in the folder.
19~Você consegue achar o Brasil no globo?~Can you find Brazil on the globe?
20~A professora está carregando um globo terrestre.~The teacher is carrying a globe.
21~Quem está com o globo da escola?~Who has the school globe?
22~A impressora fica ao lado do computador.~The printer is next to the computer.
23~Precisamos de outra impressora?~Do we need another printer?
24~Não consigo ver a lousa daqui.~I cannot see the {blackboard|board} from here.
25~O professor está escrevendo uma pergunta na lousa.~The teacher is writing a question on the {blackboard|board}.
26~Você pode consertar o meu grampeador?~Can you fix my stapler?
27~Você está procurando um grampeador?~Are you looking for a stapler?
28~Aquele grampeador vermelho é meu.~That red stapler is mine.
29~Minha irmã adora ímãs.~My sister loves magnets.
30~Este ímã é forte?~Is this magnet strong?
31~Precisamos de dois ímãs para este jogo.~We need two magnets for this game.
32~Qual canetão você quer?~Which marker do you want?
33~O canetão preto não funciona.~The black marker does not work.
34~Ela está desenhando o sol com giz de cera amarelo.~She is drawing the sun with a yellow crayon.
35~Quantos gizes de cera há na caixa?~How many crayons are there in the box?
36~A escrivaninha fica entre as janelas?~Is the desk between the windows?
37~O que tem embaixo da escrivaninha do professor?~What is under the teacher's desk?
38~Esse mouse funciona com meu computador?~Does {this|that} mouse work with my computer?
39~O mouse está à esquerda do computador.~The mouse is {to|on} the left of the computer.
40~Posso pegar um clipe de papel?~Can I {have|take|get|borrow} a {paperclip|paper clip}?
41~Tem um clipe de papel na sua pasta.~There is a {paperclip|paper clip} in your folder.
42~Quantos clipes de papel você precisa?~How many {paperclips|paper clips} do you need?
43~O que você consegue ver pelo microscópio?~What can you see through the microscope?
44~Nossa escola tem dois microscópios.~Our school has two microscopes.
45~O microscópio do professor está na escrivaninha.~The teacher's microscope is on the desk.
46~Abra o livro na página dez, por favor.~Please open the book {to|at|on} page ten.
47~O que tem no alto da página?~What is {at the top|on the top|on top} of the page?
48~O teste rápido tem cinco perguntas.~The {quiz|quick test} has five questions.
49~Temos um teste rápido às sextas.~We have a {quiz|quick test} on Fridays.
50~Quanto tempo dura o teste rápido?~{How long is the {quiz|quick test}|How long does the {quiz|quick test} last}?
51~Sublinhe a resposta, por favor.~Please underline the answer.
52~Por que ela está sublinhando meu sobrenome?~Why is she underlining my {surname|last name}?
53~Posso sublinhar com um canetão?~Can I underline {|it }with a marker?
54~Qual dessas respostas está correta?~Which of {these|those} answers is correct?
55~As duas estão corretas.~{Both are|Both of them are} correct.
56~A prova de inglês é amanhã de manhã.~The English exam is tomorrow morning.
57~O que você está estudando para a prova?~What are you studying for the exam?
58~Este livro de gramática é seu?~Is this grammar book yours?
59~Eu leio em inglês para estudar gramática.~I read in English to study grammar.
60~“House” é um substantivo.~House is a noun.
61~Quantos substantivos você consegue encontrar?~How many nouns can you find?
62~Por favor, sublinhe os substantivos.~Please underline the nouns.
63~O primeiro parágrafo é muito longo.~The first paragraph is very long.
64~Você pode ler esse parágrafo de novo?~Can you read {that|this} paragraph again?
65~Minha tia ensina inglês no hospital.~My aunt teaches English at the hospital.
66~Quem está ensinando gramática neste semestre?~Who is teaching grammar this semester?
67~Você pode me ensinar a tocar violão?~Can you teach me {to|how to} play {the |}guitar?
68~Quem está guiando a canoa?~Who is steering the canoe?
69~Consigo guiar o barco com uma mão só.~I can steer the boat with {one|only one} hand.
70~A sua van consegue rebocar o meu carro?~Can your van tow my car?
71~Por que eles estão rebocando o táxi?~Why are they towing the taxi?
72~Estamos descarregando a van na padaria.~We are unloading the van at the bakery.
73~Quem descarrega os navios no porto?~Who unloads the ships {at|in} the {harbor|harbour}?
74~Você pode me ajudar a descarregar o carro?~Can you help me unload the car?
75~Meus pais estão desfazendo as malas no hotel.~My parents are {unpacking|unpacking their bags|unpacking their suitcases} {at|in} the hotel.
76~Por que você está desfazendo a mala agora?~Why are you unpacking your suitcase now?
77~Role a página para cima, por favor.~Please {scroll up|scroll the page up|scroll up the page}.
78~Como eu rolo a página para baixo no celular?~How do I {scroll down|scroll the page down|scroll down the page} on {my|the} phone?
79~Ela digita com dois dedos.~She types with two fingers.
80~Você consegue digitar rápido?~Can you type fast?
81~Estou digitando meu sobrenome.~I am typing my {surname|last name}.
82~Que número você está discando?~{What|Which} number are you {dialing|dialling}?
83~Disque nove primeiro.~Dial nine first.
84~Não apague minha resposta!~Do not {erase|delete} my answer!
85~Ela está apagando os números.~She is {erasing|deleting} the numbers.
86~Os alunos estão fazendo um esboço da escola.~The students are {sketching|making a sketch of|drawing a sketch of} the school.
87~Você pode fazer um esboço do jardim?~Can you {sketch|make a sketch of|draw a sketch of} the garden?
88~Grampeie as duas páginas, por favor.~Please staple {the two|both} pages.
89~Estou grampeando a primeira página.~I am stapling the first page.
90~Preciso grampear o teste?~Do I need to staple the {quiz|test}?
91~Estamos assando abobrinhas para o jantar.~We are {roasting|baking} {zucchini|zucchinis} for dinner.
92~Como você assa as castanhas?~How do you roast {|the }chestnuts?
93~Minha irmã está passando o aspirador no quarto.~My sister is vacuuming the bedroom.
94~Pode passar o aspirador embaixo do sofá?~Can you vacuum under the sofa?
95~Aos sábados passo o aspirador no carro.~I vacuum the car on Saturdays.
96~Quando vocês colhem o trigo?~When do you harvest the wheat?
97~Eles estão colhendo maçãs em setembro.~They are {harvesting|picking} apples in September.
98~Meu tio colhe o arroz em março.~My uncle harvests rice in March.
99~Meu filho já sabe pedalar.~My son can already pedal.
100~Por que você está pedalando tão rápido?~Why are you {pedaling|pedalling} so fast?
101~Ela pedala até a escola de manhã.~She pedals to school in the morning.
102~Um cachorro pode se afogar?~Can a dog drown?
103~Ligue para pedir ajuda! A menina está se afogando!~Call for help! The girl is drowning!
104~O menino escorrega na lama.~The boy slips {in|on} the mud.
105~Não escorregue na escada.~Do not slip on the {staircase|stairs}.
106~Minhas sandálias escapam dos meus pés.~My sandals slip off my feet.
107~Eu sempre bato o joelho na mesa.~I always bump my knee {on|against} the table.
108~Não bata a cabeça!~Do not bump your head!
109~O menino está espiando pelo buraco da fechadura.~The boy is peeking through the keyhole.
110~Não espie!~Do not peek!
111~Nós passeamos a pé pelo jardim de manhã.~We stroll {through|around|in} the garden in the morning.
112~Quem está passeando perto do porto?~Who is strolling near the {harbor|harbour}?
113~Meu pai faz uma corrida leve antes do café da manhã.~My father {jogs|goes jogging} before breakfast.
114~Estamos fazendo uma corrida leve no parque.~We are jogging {in|at} the park.
115~Com que frequência você faz uma corrida leve?~How often do you {jog|go jogging}?
116~Os meninos estão correndo a toda velocidade em direção à escola.~The boys are {sprinting|running at full speed} toward the school.
117~Eu consigo correr a toda velocidade por um minuto.~I can {sprint|run at full speed} for {a|one} minute.
118~Por que ele está correndo a toda velocidade?~Why is he {sprinting|running at full speed}?
119~Você consegue quicar a bola com uma mão só?~Can you bounce the ball with {one|only one} hand?
120~A bola está quicando no gramado.~The ball is bouncing on the lawn.
121~Meu irmão está cortando a grama.~My brother is {mowing the lawn|mowing the grass|cutting the grass}.
122~Quem corta a grama do parque?~Who {mows the lawn|mows the grass|cuts the grass} in the park?
123~Não posso cortar a grama porque está chovendo.~I cannot {mow the lawn|mow the grass|cut the grass} because it is raining.
124~Eu medito por dez minutos à noite.~I meditate for ten minutes at night.
125~Minha avó está meditando no jardim.~My grandmother is meditating in the garden.
126~Você gosta de meditar de manhã?~Do you like to meditate in the morning?
127~Minha filha sabe dar uma cambalhota.~My daughter can {somersault|do a somersault}.
128~Os meninos estão dando cambalhotas no gramado.~The boys are {somersaulting|doing somersaults} on the lawn.
129~Você sabe dar uma cambalhota na água?~Can you {somersault|do a somersault} in the water?
130~Você pode me ouvir agora?~Can you hear me now?~~can
131~Eu consigo digitar com uma mão só.~I can type with {one|only one} hand.~~can
132~Você poderia abrir a pasta, por favor?~Could you open the folder, please?~Em um pedido gentil, o inglês usa o passado de can.~could
133~Você poderia ler o primeiro parágrafo?~Could you read the first paragraph?~~could
134~Eu poderia falar com a professora?~Could I speak to the teacher?~~could
135~É só uma pergunta.~It is {just|only} a question.
136~Só estou esperando o ônibus.~I am {just|only} waiting for the bus.
137~Quero só um pouco de leite.~I {just|only} want {a little|a bit of} milk.
138~Primeiro eu leio, depois escrevo.~First I read, then I write.
139~A gente almoça e depois caminha até a biblioteca.~We have lunch and then {|we }walk to the library.
140~Ele estuda de manhã. Depois trabalha no hospital.~He studies in the morning. Then he works at the hospital.
141~Daqui as flores parecem brancas.~The flowers {look|seem} white from here.
142~Até meu avô está jogando!~Even my grandfather is playing!
143~Ele nem sabe ler.~He {cannot even read|does not even know how to read}.
144~Sua irmã ainda mora aqui?~Does your sister still live here?
145~Ainda não entendo a pergunta.~I still do not understand the question.
146~Meu irmão trabalha numa empresa pequena.~My brother works {for|at|in} a small company.
147~O que essa empresa vende?~What does {this|that} company sell?
148~Você consegue apontar para o Brasil no globo?~Can you point {to|at} Brazil on the globe?
149~A menina está apontando para a lua.~The girl is pointing {at|to} the moon.
150~Ele tem interesse em música.~He {has an interest|is interested} in music.
151~Meu filho não tem interesse em futebol.~My son {has no interest|is not interested|does not have an interest} in soccer.
152~O que te interessa?~{What interests you|What are you interested in}?
153~Quando começa o curso de inglês?~When does the English course start?
154~Meu relatório tem cinco páginas.~My report {is five pages long|has five pages}.
155~Você está lendo o relatório da escola?~Are you reading the school report?
156~Você pode pôr a mesa para seis pessoas?~Can you set the table for six people?
157~Eu ponho a mesa e meu irmão cozinha.~I set the table and my brother cooks.
158~Por que isso é importante para você?~Why is {this|that} important {to|for} you?
159~Amanhã é um dia importante para nós.~Tomorrow is an important day for us.
160~Em que estado você mora?~{Which state do you live in|What state do you live in|In which state do you live|In what state do you live}?
161~Meus avós moram no mesmo estado.~My grandparents live in the same state.
162~Quantos estados há no Brasil?~How many states are there in Brazil?
163~Conheço bem esta região.~I know this {area|region} well.
164~Tem um hospital nesta região?~Is there a hospital in this {area|region}?
165~Não temos água nesta área.~We {have no|do not have|do not have any} water in this area.
166~Eles querem uma pizza grande.~They want a large pizza.
167~Este hotel tem um jardim grande?~Does this hotel have a large garden?
168~Você gosta do atendimento aqui?~Do you like the service here?
169~Quanto você paga por esse serviço?~How much do you pay for {this|that} service?
170~O serviço começa às seis.~The service starts at six.
171~Você acredita em mim agora?~Do you believe me now?
172~Eu acredito na minha filha.~I {believe|believe in} my daughter.
173~De qual fruta você menos gosta?~{Which|What} fruit do you like {least|the least}?~No fim de like least, least indica do que você menos gosta.
174~Quem bebe menos café?~Who drinks the least coffee?~Para a menor quantidade, use o superlativo de little.
175~Meu irmão é quem menos fala.~My brother {talks the least|is the one who talks the least|is the one who talks least}.~The least aqui indica que ninguém fala menos do que ele.
176~Eles têm a mesma idade?~Are they the same age?
177~A idade dele não é importante.~His age is not important.
178~A vista daqui é linda.~The view from here is beautiful.
179~Adoro a vista da varanda.~I love the view from the {porch|balcony}.
180~De que tipo de música você gosta?~What {sort|kind|type} of music do you like?
181~Estamos separando os livros.~We are {sorting|separating} the books.
182~Você precisa de alguma coisa?~Do you need {anything|something}?
183~Não consigo ouvir nada.~{I cannot hear anything|I can hear nothing}.
184~Tem alguma coisa debaixo da cama?~Is there {anything|something} under the bed?
`);
add("c10",`
1~Vocês viajaram de ônibus ou de avião?~Did you travel by bus or {by |}plane?
2~Por que você pediu ajuda?~Why did you ask for help?
3~Ela fez três perguntas na aula.~She asked three questions in class.~Em inglês, uma pergunta não se faz com make.
4~O teste de inglês foi ontem à tarde.~The English test was yesterday afternoon.
5~Quantas perguntas havia no teste?~How many questions were there {on|in} the test?
6~Nós terminamos a lição de casa antes do jantar.~We finished {our |the |}homework before dinner.~Homework não tem plural.
7~Você gostou da história sobre o farol?~Did you like the story about the lighthouse?
8~Os preços eram os mesmos nas duas lojas?~Were the prices the same {in|at} {both|the two} stores?
`);
add("c10",`
9~Meu irmão joga basquete depois da aula.~My brother plays basketball after {class|school}.
10~O jogo de basquete foi no domingo?~Was the basketball game on Sunday?
11~Elas gostam de vôlei, mas eu gosto mais de basquete.~They like volleyball, but {I like basketball more|I like basketball better|I prefer basketball}.
12~Quem jogou vôlei com você ontem?~Who played volleyball with you yesterday?
13~A bola de vôlei está atrás do sofá.~The {volleyball|volleyball ball} is behind the {sofa|couch}.
14~Minha aula de natação começa às oito.~My swimming {class|lesson} starts at eight.
15~O que você faz depois da natação?~What do you do after swimming?
16~Não teve aula de natação ontem.~There was no swimming {class|lesson} yesterday.
17~O esqui é caro no Canadá?~Is skiing expensive in Canada?
18~Ela gosta de esqui e de natação.~She likes skiing and swimming.
19~A aula de esqui foi difícil para mim.~The {skiing|ski} {class|lesson} was difficult for me.
20~Minha primeira aula de surfe foi no Brasil.~My first {surfing|surf} {class|lesson} was in Brazil.
21~Por que você gosta de surfe?~Why do you like surfing?
22~O professor de surfe está no mar.~The {surfing|surf} {teacher|instructor} is in the sea.
23~Você assiste a boxe com seu pai?~Do you watch boxing with your {dad|father}?
24~De quem são estas luvas de boxe?~{Whose boxing gloves are these|Whose are these boxing gloves}?
25~Meu avô nunca joga golfe aos domingos.~My {grandfather|grandpa} never plays golf on Sundays.
26~Tem uma bola de golfe no jardim.~There is a golf ball in the garden.
27~Onde vocês jogaram golfe nas férias?~Where did you play golf {on|during} {|your }vacation?
28~Meu primo gosta de futebol americano, mas não de futebol.~My cousin likes {football|American football} but not soccer.
29~A que horas começou o jogo de futebol americano?~What time did the {football|American football} game start?
30~A boneca da menina só tem um sapato.~The girl's doll {only has|has only} one shoe.
31~O vestido da boneca era azul.~The doll's dress was blue.
32~Os dados estão debaixo da mesa.~The dice are under the table.
33~De quantos dados precisamos para este jogo?~How many dice do we need for this game?
34~Eu sei tocar flauta, mas não piano.~I can play {the |}flute but not {the |}piano.
35~A flauta dela está na bolsa?~Is her flute in {her|the} bag?
36~O troféu de basquete é nosso!~The basketball trophy is ours!
37~O troféu está na estante ou na mesa?~Is the trophy on the {bookshelf|shelf|bookcase} or {on |}the table?
38~Quem está com o troféu agora?~Who has the trophy now?
39~Esta raquete é grande demais para mim.~This {racket|racquet} is too big for me.
40~Não consegui encontrar minha raquete ontem.~I could not find my {racket|racquet} yesterday.
41~Meu filho quer um skate novo.~My son wants a new skateboard.
42~Quem está andando de skate na rua?~Who is {riding a skateboard|skateboarding} {in|on} the street?
43~As crianças estão esperando perto do escorregador.~The {kids|children} are waiting {near|by} the slide.
44~O escorregador amarelo não estava no parque ontem.~The yellow slide was not {in|at} the park yesterday.
45~O fantoche tem olhos verdes e cabelo azul.~The puppet has green eyes and blue hair.
46~Você consegue falar como esse fantoche?~Can you talk like {that|this} puppet?
47~Uma das minhas baquetas está debaixo da cama.~One of my drumsticks is under the bed.
48~São suas essas baquetas?~Are {these|those} drumsticks yours?
49~O menino usa duas canetas como baquetas.~The boy uses two pens as drumsticks.
50~A harpa não estava na escola ontem.~The harp was not at school yesterday.
51~Quem toca harpa na sua família?~Who plays {the |}harp in your family?
52~A harpa está entre os dois pianos.~The harp is between the two pianos.
53~Ela toca saxofone muito bem.~She plays {the |}saxophone very well.
54~Você consegue ouvir o saxofone?~Can you hear the saxophone?
55~Meu tio toca sanfona em casa.~My uncle plays {the |}accordion at home.
56~Quanto custa aquela sanfona vermelha?~{How much is that red accordion|How much does that red accordion cost}?
57~Era uma sanfona ou um saxofone?~Was it an accordion or a saxophone?
58~A seta verde está à esquerda.~The green arrow is {on|to} the left.
59~Ela está desenhando uma flecha ao lado da árvore.~She is drawing an arrow next to the tree.
60~O microfone não estava na mesa.~The microphone was not on the table.
61~Você consegue me ouvir com este microfone?~Can you hear me with this microphone?
62~Meus fones de ouvido estão na sua mesa?~Are my {headphones|earphones} on your desk?
63~Ele usa fones de ouvido no trabalho.~He {uses|wears} {headphones|earphones} at work.
64~Estes fones de ouvido são caros demais.~These {headphones|earphones} are too expensive.
65~O árbitro estava perto da bola.~The referee was near the ball.
66~Por que o árbitro está falando com as crianças?~Why is the referee talking to the {kids|children}?
67~Meu pai foi o árbitro ontem.~My {dad|father} was the referee yesterday.
68~Minha avó adora jogar cartas.~My grandmother loves to play cards.
69~Quantas cartas você tem na mão?~How many cards do you have in your hand?
`);
add("c10",`
70~Você quer queijo no seu hambúrguer?~Do you want cheese {on|in} your {burger|hamburger}?
71~O hambúrguer de frango estava delicioso.~The chicken {burger|hamburger} was delicious.
72~Quanto custa um cachorro-quente aqui?~{How much is a hot dog here|How much does a hot dog cost here}?
73~Pedi um cachorro-quente para meu filho.~I {asked for|ordered} a hot dog for my son.
74~Este cachorro-quente tem picles?~Does this hot dog have pickles?
75~Posso pedir batata frita com o hambúrguer?~Can I {ask for|order} fries with the {burger|hamburger}?
76~Não quero sal na minha batata frita.~I do not want salt on my fries.
77~As batatas fritas são para nós dois.~The fries are for {both of us|the two of us}.
78~O que tem neste taco?~What is in this taco?
79~Meu irmão só gosta de tacos de frango.~My brother {only likes|likes only} chicken tacos.
80~Aquele restaurante vende tacos à noite?~Does that restaurant sell tacos at night?
81~Onde vocês comem sushi na cidade?~Where do you eat sushi in the city?
82~Ontem o sushi estava caro demais.~The sushi was too expensive yesterday.
83~Quem cozinhou o espaguete?~Who cooked the spaghetti?
84~Tem espaguete no meu prato, mas não tem queijo.~There is spaghetti on my plate but there is no cheese.
85~Quanto espaguete precisamos para quatro pessoas?~How much spaghetti do we need for four people?
86~A lasanha da minha tia estava deliciosa.~My aunt's lasagna was delicious.
87~Tem carne nesta lasanha?~Is there meat in this lasagna?
88~Ela está fazendo lasanha para o jantar.~She is {cooking|making} lasagna for dinner.
89~Quantas almôndegas tem no seu prato?~How many meatballs {are|are there} on your plate?
90~Você gosta de espaguete com almôndegas?~Do you like spaghetti {with|and} meatballs?
91~Posso fazer uma omelete com dois ovos?~Can I {cook|make} an {omelet|omelette} with two eggs?
92~A omelete de queijo é para mim.~The cheese {omelet|omelette} is for me.
93~O que você quer na sua omelete?~What do you want in your {omelet|omelette}?
94~Minhas filhas gostam de waffles com mel.~My daughters like waffles with honey.
95~Há um waffle na torradeira.~There is a waffle in the toaster.
96~Vocês vendem waffles no café da manhã?~Do you sell waffles {for|at} breakfast?
97~Este muffin tem nozes?~Does this muffin have {walnuts|nuts}?
98~Minha irmã quer um muffin de mirtilo.~My sister wants a blueberry muffin.
99~Os muffins estavam ao lado do pão.~The muffins were next to the bread.
100~Quantos cupcakes há na caixa rosa?~How many cupcakes are {there in|in} the pink box?
101~O cupcake de chocolate é seu.~The chocolate cupcake is yours.
102~As crianças estão comendo cupcakes no jardim.~The {kids|children} are eating cupcakes in the garden.
103~De quem é esta rosquinha?~Whose {donut|doughnut} is this?
104~A padaria vende rosquinhas aos domingos?~Does the bakery sell {donuts|doughnuts} on Sundays?
105~Meu pai pediu uma rosquinha e um café.~My father {asked for|ordered} a {donut|doughnut} and {a |}coffee.
106~O croissant está no prato branco.~The croissant is on the white plate.
107~Quanto custam dois croissants?~{How much are two croissants|How much do two croissants cost}?
108~Você costuma comer croissant com queijo?~Do you usually eat {a croissant|croissants|croissant} with cheese?
109~Tem muito sal neste pretzel.~There is a lot of salt {on|in} this pretzel.
110~O menino come metade de um pretzel no café da manhã.~The boy eats {half a|half of a} pretzel {for|at} breakfast.
111~Onde você comprou estes pretzels?~Where did you buy these pretzels?
112~Ainda há biscoitos salgados na caixa?~Are there still crackers in the box?
113~Ela gosta de biscoitos salgados com queijo.~She likes crackers with cheese.
114~Por que tem um pirulito na minha bolsa?~Why is there a lollipop in my bag?
115~A menina quer um pirulito de morango.~The girl wants a strawberry lollipop.
116~Minha filha quer mais um marshmallow.~My daughter wants {another|one more} marshmallow.
117~Os marshmallows estão no pote?~Are the marshmallows in the {pot|jar}?
118~Ontem nós assamos marshmallows no jardim.~We {roasted|toasted} marshmallows in the garden yesterday.
119~O cheesecake de limão estava delicioso.~The {lime|lemon} cheesecake was delicious.
120~Você quer cheesecake ou um muffin?~Do you want cheesecake or a muffin?
121~Metade do cheesecake ainda está aqui.~Half {of |}the cheesecake is still here.
122~Quem está comendo meu brownie?~Who is eating my brownie?
123~Estes brownies têm amendoim?~Do these brownies have peanuts?
124~Este pudim é para o meu avô.~This pudding is for my {grandfather|grandpa}.
125~Eu não gosto de pudim de arroz.~I do not like rice pudding.
126~Você quer mais pudim de chocolate?~Do you want more chocolate pudding?
127~Quero um milk-shake de morango, por favor.~I want a strawberry {milkshake|milk shake}, please.
128~Não tem canudo no meu milk-shake.~There is no straw in my {milkshake|milk shake}.
129~Vocês têm milk-shake de chocolate?~Do you have chocolate {milkshakes|milkshake|milk shakes|milk shake}?
130~Ela usa leite na vitamina de frutas?~Does she use milk in {her|the} {|fruit }smoothie?
131~Esta vitamina de manga não tem açúcar.~{There is no sugar in this mango smoothie|This mango smoothie has no sugar|This mango smoothie does not have sugar}.
132~Minha mãe toma uma vitamina de manhã.~My mother drinks a smoothie in the morning.
133~Tem açúcar demais na limonada.~There is too much sugar in the lemonade.
134~Quantos copos de limonada há na mesa?~How many {cups|glasses} of lemonade are there on the table?
135~A limonada é para as crianças.~The lemonade is for the {kids|children}.
136~Tinha vinho na toalha de mesa.~There was wine on the tablecloth.
137~A garrafa de vinho está vazia.~The {wine bottle|bottle of wine} is empty.
138~A garrafa de vinho vazia estava ao lado da caixa?~Was the empty {wine bottle|bottle of wine} next to the box?
`);
add("c10",`
139~Não havia nada na minha bolsa.~{There was nothing in my bag|There was not anything in my bag}.
140~Nada aconteceu ontem.~Nothing happened yesterday.
141~Não temos nada para comer.~We have nothing to eat.~Comece com We have.
142~Você não pode forçar o bebê a comer.~You cannot force the baby to eat.
143~Por que eles forçaram a porta para abri-la?~Why did they {force the door open|force open the door|force the door to open it}?
144~Ele usou força para abrir a janela.~He used {force|strength} to open the window.
145~O teste foi um pouco difícil.~The test was {a bit|a little|a little bit} difficult.
146~Posso esperar mais um pouquinho.~I can wait {a little bit more|a little more|a bit more|a bit longer|a little longer|a little bit longer}.
147~A camisa está um pouco suja.~The shirt is {a bit|a little|a little bit} dirty.
148~Tudo estava no carro.~Everything was in the car.
149~Você entende tudo em inglês?~Do you understand everything in English?
150~Está tudo bem com o bebê?~Is everything {okay|all right|alright|fine} with the baby?
151~São três livros por aluno.~There are three books {per|for each} student.
152~Quantas aulas você tem por semana?~How many classes do you have {per|a|each} week?
153~Quanto de água você bebe por dia?~How much water do you drink {per|a|each} day?
154~Tem um bilhete para você na porta.~There is a note for you on the door.
155~Ela está escrevendo um bilhete para o pai.~She is writing a note {to|for} her father.
156~Consigo tocar três notas na flauta.~I can play three notes on the flute.
157~Você consegue ouvir esse som?~Can you hear {that|this} sound?
158~Isso parece engraçado.~{That|This} {sounds|seems|looks} {funny|fun}.
159~O som do mar me ajuda a dormir.~The sound of the sea helps me sleep.
160~Nunca falamos de questões políticas em casa.~We never talk about political {questions|issues|matters} at home.
161~Era um filme político?~Was it a political movie?
162~O professor fez uma pergunta política.~The teacher asked a political question.
163~Pode esperar um momento, por favor?~Can you wait {a|one} moment, please?
164~Ela está estudando no momento.~She is studying at the moment.
165~Aquele foi um momento importante para nós.~That was an important moment for us.
166~A capa deste livro é vermelha.~{The cover of this book|This book's cover} is red.
167~Por que você cobriu a mesa?~Why did you cover the table?
168~Ela cobriu o rosto com as mãos.~She covered her face with her hands.
169~Preciso de papel para a impressora.~I need paper for the printer.
170~O que você está desenhando nesse papel?~What are you drawing on {that|this} paper?
171~A posição da cadeira está errada.~The position of the chair is wrong.
172~Qual é a sua posição na empresa?~What is your position {in|at} the company?
173~Há dois cargos na escola.~There are two positions at the school.
174~Minha avó era jovem quando a guerra começou.~My grandmother was young when the war started.
175~Quando a guerra começou?~When did the war start?
176~Este livro é sobre a guerra?~Is this book about the war?
177~Preciso de uma conta para usar o serviço?~Do I need an account to use the service?
178~Não consigo abrir a minha conta.~I cannot open my account.
179~Por que você fechou a conta?~Why did you close {the|your} account?
180~Aquela é uma cidade importante no Canadá.~That is {a major|an important} city in Canada.
181~Tem um aeroporto de grande porte perto daqui?~Is there a {major|big|large} airport near here?
182~Meu tio trabalha para uma grande empresa.~My uncle works {for|at} a {major|big|large} company.~Pense em uma empresa de grande importância.
183~Você tem certeza do preço?~Are you {certain|sure} {of|about} the price?
184~Eu não tinha certeza de nada.~I was not {certain|sure} {of|about} anything.
185~Quem está desenhando esta figura?~Who is drawing this {picture|figure}?
186~Na foto há duas crianças.~There are two {kids|children} in the picture.
187~Este quadro é do meu avô.~This {picture|painting} is my grandfather's.
188~Onde o helicóptero pousou?~Where did the helicopter land?
189~Eles querem comprar um terreno perto da cidade.~They want to buy {land|some land|a piece of land} near the city.
190~Quanto eles cobram por hora?~How much do they charge {per|an} hour?
191~Posso carregar meu telefone aqui?~Can I charge my {phone|cell phone} here?
192~O hotel cobrou pelo café da manhã?~Did the hotel charge for breakfast?
193~Água demais pode matar esta planta.~Too much water can kill this plant.
194~O que matou a árvore?~What killed the tree?
195~Muito sal pode matar uma planta?~Can {too much|a lot of} salt kill a plant?
196~Os gatos estão brigando de novo?~Are the cats fighting again?
197~Por que vocês brigam tanto?~Why do you fight so much?
198~O teste foi bem longo.~The test was {pretty|very|quite} long.~Aqui pretty indica intensidade.
199~Que vestido bonito!~What a {pretty|beautiful|lovely|nice} dress!
200~Precisamos de uma pausa.~We need {a pause|a break}.
201~Houve uma pausa na música.~There was a pause in the music.
202~Você pode pausar o filme?~Can you pause the movie?
203~O teste de ciências foi fácil?~Was the science test easy?
204~Eu gosto de ciências porque adoro fazer perguntas.~I like science because I love to ask questions.
`);
add("c11",`
1~A que horas você chegou em casa ontem?~What time did you {get|arrive} home yesterday?~Para chegar em casa, use get home.
2~Minha irmã trouxe o violão para a aula.~My sister brought {her|the} guitar to {|the }class.
3~O que ela disse sobre o seu desenho?~What did she say about your {picture|drawing}?
4~Você sempre deixa as luvas no ônibus?~Do you always leave {your|the} gloves on the bus?
5~Por que vocês saíram antes do jantar?~Why did you leave before dinner?
6~Esqueci a resposta no meio da prova.~I forgot the answer in the middle of the test.
7~Você esqueceu de ligar para a sua mãe?~Did you forget to call your {mother|mom}?
`);
add("c11",`
8~O bombeiro tirou o gato da árvore.~The firefighter {got the cat out of|got the cat down from|took the cat out of|took the cat down from} the tree.
9~Quando sua irmã virou bombeira?~When did your sister become a firefighter?
10~Os bombeiros chegaram antes de nós.~The firefighters arrived before us.
11~Foi o carpinteiro que fez esta mesa?~{Did the carpenter make this table|Was it the carpenter who made this table|Was it the carpenter that made this table}?
12~O carpinteiro precisa de mais duas horas.~The carpenter needs two more hours.
13~O pescador me deu dois peixes.~The fisherman gave me two fish.
14~O barco do pescador era azul.~The fisherman's boat was blue.
15~Onde o pescador vende o peixe?~Where does the fisherman sell {the|his} fish?
16~O pintor usou azul e branco.~The painter used blue and white.
17~Por que o pintor está na cozinha?~Why is the painter in the kitchen?
18~O palhaço me deu um balão vermelho.~The clown gave me a red balloon.
19~As crianças riram quando o palhaço caiu.~The {kids|children} laughed when the clown fell.
20~O mago morava sozinho numa casa no morro.~The wizard {lived|used to live} alone in a house on the hill.
21~Quem fez o chapéu do mago?~Who made the wizard's hat?
22~No livro, o mago consegue voar.~In the book, the wizard can fly.
23~A bruxa levou o sapo para casa.~The witch took the frog home.
24~Você se lembra da história da bruxa?~Do you remember the story {about|of} the witch?
25~A bruxa era irmã do mago.~The witch was the wizard's sister.
26~O pirata só tinha um olho.~The pirate {only had|had only} one eye.
27~O que o pirata deixou no navio?~What did the pirate leave on the ship?
28~Meu filho desenhou um pirata com um papagaio.~My son drew a pirate with a parrot.
29~A sereia cantou para os peixes.~The mermaid sang {to|for} the fish.
30~Quem viu a sereia perto do barco?~Who saw the mermaid near the boat?
31~Na história, a sereia ajudou o pirata.~In the story, the mermaid helped the pirate.
32~De quem é aquele chapéu de caubói?~{Whose cowboy hat is that|Whose is that cowboy hat}?
33~O caubói trouxe dois cavalos.~The cowboy brought two horses.
34~O padeiro começa a trabalhar às quatro.~The baker starts work at four.
35~Quanto pão o padeiro fez hoje?~How much bread did the baker {make|bake} today?
36~O açougueiro trabalha perto da padaria.~The butcher works near the bakery.
37~Perguntei ao açougueiro o preço da carne.~I asked the butcher the price of the meat.
38~O açougueiro vende frango também?~{Does the butcher sell chicken too|Does the butcher also sell chicken}?
39~As crianças fizeram perguntas à astronauta.~The {kids|children} asked the astronaut questions.
40~O que os astronautas comem?~What do {|the }astronauts eat?
41~A chef colocou sal demais na sopa.~The chef put too much salt in the soup.
42~Você conhece o chef deste restaurante?~Do you know the chef {at|of|in} this restaurant?
43~A chef me ensinou a fazer lasanha.~The chef taught me {how |}to make lasagna.
44~O alfaiate fez este casaco para meu pai.~The tailor made this coat for my {father|dad}.
45~Levei o vestido ao alfaiate ontem.~I took the dress to the tailor yesterday.
46~O alfaiate já terminou a camisa?~{Did the tailor finish the shirt already|Did the tailor already finish the shirt|Has the tailor already finished the shirt|Has the tailor finished the shirt yet}?
47~O jardineiro plantou três árvores.~The gardener planted three trees.
48~Quem ajudou o jardineiro ontem?~Who helped the gardener yesterday?
49~Seu irmão trabalha como salva-vidas?~Does your brother work as a lifeguard?
50~O salva-vidas pulou na água.~The lifeguard jumped into the water.
51~A fotógrafa tirou uma foto da minha família.~The photographer took a picture of my family.
52~Os fotógrafos esperaram do lado de fora.~The photographers waited outside.
53~O rei deu a coroa ao filho.~The king gave the crown to {his|the} son.
54~Onde o rei morava?~Where did the king {live|use to live}?
55~O filho dela se tornou rei.~Her son became {|a }king.
56~O rei e a rainha chegaram juntos.~The king and {the |}queen arrived together.
57~A rainha não gostou da música.~The queen did not like the music.
58~O cavaleiro caiu do cavalo.~The knight fell {off|from} {his|the} horse.
59~O que a rainha disse ao cavaleiro?~What did the queen say to the knight?
60~O cavaleiro está procurando o rei.~The knight is looking for the king.
61~O vestido da noiva era rosa.~The bride's dress was pink.
62~A noiva chegou com a mãe.~The bride arrived with her mother.
63~Quem deu as flores à noiva?~Who gave the flowers to the bride?
64~O noivo esqueceu a gravata em casa.~The groom {left|forgot} {his|the} tie at home.
65~O irmão do noivo é fotógrafo.~The groom's brother is a photographer.
66~A noiva e o noivo sorriram para a foto.~The bride and {|the }groom smiled for the picture.
67~Meu avô foi marinheiro por dez anos.~My grandfather was a sailor for ten years.
68~Quantos marinheiros havia no navio?~How many sailors were {there on|on} the ship?
69~O mergulhador viu um tubarão?~Did the diver see a shark?
70~Os mergulhadores encontraram o barco.~The divers found the boat.
`);
add("c11",`
71~Um pombo entrou pela janela.~A pigeon {came in|entered|got in|flew in} through the window.
72~Por que há tantos pombos aqui?~Why are there so many pigeons here?
73~A gaivota pegou uma das minhas batatas fritas.~The seagull {took|grabbed|got} one of my fries.
74~Vimos três gaivotas perto do porto.~We saw three seagulls near the {harbor|harbour}.
75~Tem uma gaivota no barco do pescador.~There is a seagull {on|in} the fisherman's boat.
76~O cisne preto estava sozinho.~The black swan was alone.
77~Os dois cisnes estão nadando juntos.~{The two|Both} swans are swimming together.
78~O que os cisnes comem?~What do {|the }swans eat?
79~Aquilo era um ganso ou um cisne?~Was that a goose or a swan?
80~Há um ganso no nosso jardim.~There is a goose in our garden.
81~Minha avó assou um peru no Natal.~My grandmother {roasted|baked} a turkey {for|at|on} Christmas.
82~Quem trouxe o peru para o jantar?~Who brought the turkey for dinner?
83~Aquele pavão é do zoológico?~Is that peacock from the zoo?
84~A foto do pavão ficou linda.~The picture of the peacock {was|looks|turned out|came out} beautiful.
85~Quem tirou esta foto do pavão?~Who took this picture of the peacock?
86~Um avestruz consegue correr muito rápido.~An ostrich can run very fast.
87~Você sabia que o avestruz não voa?~Did you know {|that }{an ostrich|the ostrich} {cannot|does not} fly?
88~As crianças desenharam um flamingo rosa.~The {kids|children} drew a pink flamingo.
89~Quantos flamingos você viu?~How many flamingos did you see?
90~O pelicano está comendo um peixe grande.~The pelican is eating a big fish.
91~Tem um pelicano entre os dois barcos.~There is a pelican between the two boats.
92~Os pelicanos voaram sobre a nossa casa.~The pelicans flew over our house.
93~O gavião pousou na árvore.~The hawk landed {in|on} the tree.
94~O que o gavião está carregando?~What is the hawk carrying?
95~Vimos um gavião do carro.~We saw a hawk from the car.
96~O urubu voou sobre a árvore.~The vulture flew over the tree.
97~Havia dois urubus no alto do morro.~There were two vultures {at the top|on top|on the top} of the hill.
98~Aquilo é um gavião ou um urubu?~Is that a hawk or a vulture?
99~Um corvo pegou minha caneta.~A crow took my pen.
100~O corvo não estava no ninho.~The crow was not in the nest.
101~Você ouviu os corvos hoje cedo?~Did you hear the crows {early today|earlier today|this morning}?
102~Há um pardal na minha varanda.~There is a sparrow on my balcony.
103~O pardal encontrou pão no jardim.~The sparrow found bread in the garden.
104~Consigo ouvir um pica-pau lá fora.~I can hear a woodpecker outside.
105~Onde o pica-pau fez o buraco?~Where did the woodpecker make the hole?
106~Minha mãe viu um beija-flor perto das rosas.~My mother saw a hummingbird near the roses.
107~É difícil fotografar um beija-flor.~It is difficult to {take a picture of|photograph} a hummingbird.
108~A galinha está debaixo da mesa.~The {hen|chicken} is under the table.
109~Quem abriu a porta para as galinhas?~Who opened the door for the {hens|chickens}?
110~A galinha está em cima dos ovos.~The {hen|chicken} is {sitting on|on|on top of} the eggs.
111~Os pintinhos estão perto da galinha.~The chicks are near the {hen|chicken}.
112~Um dos pintinhos caiu na caixa.~One of the chicks fell into the box.
113~Onde você viu o tucano?~Where did you see the toucan?
114~Meu filho está pintando um tucano.~My son is painting a toucan.
115~A cegonha fez um ninho na chaminé.~The stork {made|built} a nest {on|in} the chimney.
116~Você consegue ver a cegonha daqui?~Can you see the stork from here?
117~As cegonhas chegaram no começo da primavera.~The storks arrived {early in the spring|early in spring|in early spring|at the beginning of spring|at the start of spring}.
118~Meu canário canta de manhã.~My canary sings in the morning.
119~O canário voou pela janela aberta.~The canary flew through the open window.
120~Encontrei uma pena no meu chapéu.~I found a feather {in|on} my hat.
121~Estas penas são de um pavão?~{Are these feathers from a peacock|Are these feathers of a peacock|Are these peacock feathers}?
122~O bico do tucano é muito grande.~The toucan's beak is very big.
123~O corvo tinha algo no bico.~The crow had something in {its|the} beak.
124~Por que o pelicano está de bico aberto?~{Why is the pelican's beak open|Why does the pelican have its beak open}?
125~A porta da gaiola está aberta.~The cage door is open.
126~Quem limpou a gaiola do canário?~Who cleaned the canary's cage?
127~O papagaio não quer entrar na gaiola.~The parrot does not want to {go into|go in|get into|enter} the cage.
128~Um bando de pombos voou sobre o parque.~A flock of pigeons flew over the park.
129~Você viu aquele bando de gaivotas?~Did you see that flock of seagulls?
130~O bando pousou perto da água.~The flock landed near the water.
131~Qual é a envergadura de uma águia?~{What is the wingspan of an eagle|What is an eagle's wingspan}?
132~A envergadura do pelicano é grande.~The pelican has a large wingspan.
133~O professor perguntou sobre a envergadura do gavião.~The teacher asked about the hawk's wingspan.
`);
add("c11",`
134~Tenho duas coisas para te contar.~I have two things to tell you.
135~Qual é a primeira coisa que você faz de manhã?~What is the first thing you do in the morning?
136~Encontramos as coisas dela no carro.~We found her things in the car.
137~Este é o caminho para a estação?~Is this the way to the station?
138~Ela encontrou outro jeito de estudar.~She found another way to study.
139~Não tive tempo de tomar café da manhã.~I {did not have|had no} time to {eat|have} breakfast.
140~Quantas vezes você ligou para ele?~How many times did you call him?
141~Conheço um lugar perto do porto.~I know a place {near|close to} the {harbor|port}.
142~Este lugar era uma escola.~This place {was|used to be} a school.
143~Tem um lugar para colocar esta cadeira?~Is there a place to put this chair?
144~Ele morou aqui a vida toda.~He lived here {all his life|his whole life}.
145~Como era a vida na cidade?~{What was life like|How was life} in the city?
146~Só li parte do livro.~{I only read|I read only|I have only read} {part|a part} of the book.
147~Qual é a parte mais difícil do teste?~What is the {most difficult|hardest} part of the test?
148~Eu não estava lá na primeira parte da aula.~I was not there {for|in|during} the first part of the {class|lesson}.
149~Qual era o problema com o carro?~What was the problem with the car?
150~Tivemos um problema no aeroporto.~We had a problem at the airport.
151~Pode me ajudar com este problema?~Can you help me with this problem?
152~Só uma pessoa sabia a resposta.~{Only|Just} one person knew the answer.
153~Quem foi a última pessoa a sair?~Who was the last person to leave?
154~Fiquei até o fim do jogo.~I stayed until the end of the game.
155~Não entendi o fim da história.~I did not understand the {end|ending} of the story.
156~A biblioteca fica no fim da rua.~The library is at the end of the street.
157~Quanto custa esse estojo de flauta?~{How much is that flute case|How much is this flute case|How much does that flute case cost|How much does this flute case cost}?
158~Neste caso, precisamos de ajuda.~In this case, we need help.
159~O estojo do violão é seu?~Is the guitar case yours?
160~Não conheço essa palavra em inglês.~I do not know {that|this} word in English.
161~A comida do hotel estava deliciosa.~{The food at the hotel|The food in the hotel|The hotel food|The hotel's food} was delicious.
162~Quem trouxe a comida para os gatos?~Who brought the food for the cats?
163~Ainda tem comida para todo mundo?~Is there still food for everybody?
164~Não tem ar na bola.~There is no air in the ball.
165~Quanto ar há na garrafa?~How much air {is there|is} in the bottle?
166~A bola ainda estava no ar.~The ball was still in the air.
167~Em que lado da rua você mora?~{Which side of the street do you live on|What side of the street do you live on|On which side of the street do you live}?
168~Ela se sentou ao meu lado.~{She sat by my side|She sat at my side|She sat next to me|She sat beside me}.
169~Onde posso encontrar o formulário?~Where can I find the form?
170~Deixei o formulário na sua mesa.~I left the form on your {desk|table}.
171~Você escreveu seu nome no formulário?~Did you write your name {on|in} the form?
172~O sistema ficou fora do ar ontem.~The system {was down|went down|was offline} yesterday.
173~Como funciona o novo sistema?~How does the new system work?
174~Ela me deu um pedaço de papel.~She gave me a piece of paper.
175~Você gosta dessa matéria?~Do you like {that|this} subject?
176~Nós estudamos seis matérias na escola.~We study six subjects at school.
177~Não quero falar desse assunto.~I do not want to talk about {that|this} subject.
178~Minha filha adora praticar esportes.~My daughter loves {to play|playing|to do|doing} sports.
179~O esqui é um esporte caro?~Is skiing an expensive sport?
180~Ouvi a voz dele no corredor.~I heard his voice in the {hallway|corridor|hall}.
181~De quem é essa voz?~Whose voice is {that|this}?
182~De que cor era o carro?~{What color was the car|What was the color of the car}?
183~As duas bolsas são da mesma cor?~{Are the two|Are both} {bags|purses|handbags} {the same color|of the same color}?
184~Quantos animais você viu no zoológico?~How many animals did you see {at|in} the zoo?
185~Que animal fez esse barulho?~What animal made {that|this} sound?
186~Nós esperamos na base do morro.~We waited at the base of the hill.
187~A base da mesa é muito pequena.~{The base of the table|The table base} is {too|very} small.
188~O que tem na base da pirâmide?~What is at the base of the pyramid?
`);
add("c12",`
1~Quero mudar a cor da cozinha.~I want to change {the color of the kitchen|the kitchen color|the kitchen's color}.
2~Eles vão mudar o nome da escola?~{Are they going to change|Will they change} {the name of the school|the school's name|the school name}?
3~Você pode me mandar a foto?~Can you send me the picture?
4~Ele me enviou uma mensagem ontem à noite.~He sent me a message last night.
5~Para quem você vai mandar este livro?~{Who are you going to send this book to|Who will you send this book to|Who are you sending this book to|To whom are you going to send this book|To whom will you send this book}?
6~Preciso desligar o computador agora?~{Do I need to|Do I have to} {turn off|shut down} the computer now?
7~Você se lembrou de desligar o celular?~Did you remember to turn off {your|the} {phone|cell phone}?
8~Ela quer desligar o microfone.~She wants to turn off the microphone.
9~Podemos falar sobre isso mais tarde?~Can we talk about {this|it|that} later?
`);
add("c12",`
10~Achei um parafuso debaixo da mesa.~I found a screw under the table.
11~Quantos parafusos você usou?~How many screws did you use?
12~O carpinteiro me ensinou a usar o serrote.~The carpenter taught me {how to use|to use} the saw.~~@m56:saw
13~Preciso de uma serra para cortar isto?~Do I need a saw to cut this?~~@m56:saw
14~O jardineiro trouxe uma pá pequena.~The gardener brought a small shovel.
15~Quem deixou a pá no jardim?~Who left the shovel in the garden?
16~Ele usou o machado para cortar a árvore.~He used the {axe|ax} to {cut|cut down|chop down} the tree.
17~Você viu onde ele guardou o machado?~Did you see where he {put|put away|kept|stored} the {axe|ax}?
18~Posso usar sua furadeira?~Can I use your drill?
19~A furadeira parou de funcionar ontem.~The drill stopped working yesterday.
20~De que cor é a linha de costura?~{What color is the thread|What is the color of the thread|What color is the sewing thread}?
21~Minha mãe precisa de mais linha preta.~My mother needs more black thread.
22~Este casaco é de lã?~{Is this coat made of wool|Is this coat wool|Is this a wool coat}?
23~Ela comprou lã para fazer um gorro.~She bought wool to make a {hat|beanie}.
24~A mangueira do jardim é curta demais.~The garden hose is too short.
25~Tem um furo na mangueira.~There is a hole in the hose.
26~O rastelo está junto da árvore.~The rake is {by|next to|beside|near} the tree.
27~Você vai usar o rastelo hoje?~{Are you going to use|Will you use} the rake today?
28~O que tem no carrinho de mão?~What is in the wheelbarrow?
29~O menino ajudou o pai a empurrar o carrinho de mão.~The boy helped his father {push|to push} the wheelbarrow.
30~Essa chave inglesa é grande demais.~{This|That} wrench is too big.
31~Você se lembra de onde colocou a chave inglesa?~Do you remember where you put the wrench?
32~O alicate está na cozinha?~Are the pliers in the kitchen?~Em inglês, o nome desta ferramenta fica sempre no plural.
33~Você pode me trazer o alicate?~Can you bring me the pliers?
34~Não consigo fechar a caixa de ferramentas.~I cannot close the toolbox.
35~O alicate estava dentro da caixa de ferramentas.~The pliers were in the toolbox.
36~Este parafuso de porca é muito curto.~This bolt is {too|very} short.
37~A chave inglesa é para este parafuso de porca?~Is the wrench for this bolt?
38~A bomba de água ainda funciona?~{Does the water pump still work|Is the water pump still working}?
39~Ele consertou a bomba de água antes do almoço.~He {fixed|repaired} the water pump before lunch.
40~Onde posso comprar uma bomba de bicicleta?~Where can I buy a bike pump?
41~Ela quer azulejos azuis na cozinha.~She wants blue tiles in the kitchen.
42~Um azulejo caiu na banheira.~A tile fell into the bathtub.
43~De quanto cimento precisamos?~How much cement do we need?
44~Eles compraram cimento para a casa nova.~They bought cement for the new house.
45~Vimos a Lua pelo telescópio.~We saw the moon through the telescope.
46~Onde você aprendeu a usar o telescópio?~Where did you learn {to use|how to use} the telescope?
47~Precisamos trocar a lâmpada do quarto.~We need to {change|replace} the {lightbulb|light bulb} in the bedroom.
48~Essa lâmpada funciona?~Does {this|that} {lightbulb|light bulb} work?
49~Há um problema com o plugue.~There is a problem with the plug.
50~Ele trocou o plugue do ferro de passar.~He {changed|replaced} {the plug on the iron|the plug of the iron|the iron's plug|the iron plug}.
51~A tomada fica atrás da cama.~The {outlet|socket|power outlet} is behind the bed.
52~Existe outra tomada perto da janela?~Is there another {outlet|socket|power outlet} {near|close to} the window?
53~Deixei o carregador no trem.~I left {my|the} charger on the train.
54~O carregador do seu celular funciona aqui?~Does {your phone charger|your cell phone charger|your phone's charger|the charger for your phone} work here?
55~Tem óleo demais na panela.~There is too much oil in the {pan|pot}.
56~Quando você trocou o óleo do carro?~When did you change {the oil in the car|the oil in your car|the car's oil|the car oil|the oil of the car}?
57~Ela cortou um pedaço de barbante.~She cut a piece of string.
58~O gato está brincando com o barbante.~The cat is playing with the string.
59~Para que você precisa de tanto barbante?~{Why do you need so much string|What do you need so much string for}?
60~Minha filha ficou em pé no banquinho.~My daughter {stood|stood up|was standing} on the stool.
61~Ele puxou um banquinho e se sentou.~He {pulled up|pulled|pulled out} a stool and {sat down|sat}.
`);
add("c12",`
62~Esta livraria vende livros em inglês?~Does this bookstore sell {books in English|English books}?
63~Comprei um livro de histórias na livraria.~I bought a {story book|storybook} {at|in} the bookstore.
64~A livraria fecha ao meio-dia aos sábados.~The bookstore closes at noon on Saturdays.
65~Você pode ir à farmácia depois da aula?~{Can|Could} you go to the {drugstore|pharmacy} after {class|school}?
66~Qual das duas farmácias está aberta?~Which of the two {drugstores|pharmacies} is open?
67~Minha tia trabalha em um salão de cabeleireiro.~My aunt works {at|in} a {hair salon|beauty salon}.
68~A que horas abre o salão de cabeleireiro?~What time does the {hair salon|beauty salon|hairdresser's} open?
69~Encontramos nossos primos no shopping.~We met our cousins {at|in} the {shopping mall|mall}.
70~É longe daqui até o shopping?~{Is it far from here to the shopping mall|Is it far from here to the mall|Is the shopping mall far from here|Is the mall far from here}?
71~Vou comprar um casaco na loja de departamentos.~{I am going to buy|I will buy} a coat {at|in} the department store.
72~A loja de departamentos fechou no ano passado.~The department store closed last year.
73~O cinema fica no shopping?~Is the {movie theater|cinema} in the {shopping mall|mall}?
74~Vamos nos encontrar na frente do cinema.~{We are going to meet|Let's meet|We will meet} in front of the {movie theater|cinema}.
75~O parque de diversões estava vazio por causa da chuva.~The amusement park was empty because of the rain.
76~Quando vocês vão visitar o parque de diversões?~{When are you going to visit|When will you visit} the amusement park?
77~Minha filha quer andar na montanha-russa de novo.~My daughter wants to {ride|ride on|go on} the roller coaster again.
78~Você foi na montanha-russa com a sua irmã?~Did you {ride|ride on|go on} the roller coaster with your sister?
79~Conseguimos ver o mar da roda-gigante.~We {could see|were able to see|managed to see|can see} the {sea|ocean} from the Ferris wheel.
80~A roda-gigante parou por um momento.~The Ferris wheel stopped for a moment.
81~Quero o cavalo branco do carrossel.~I want the white horse {on|from|of} the {merry-go-round|carousel}.
82~O bebê sorriu quando viu o carrossel.~The baby smiled when {he|she|it} saw the {merry-go-round|carousel}.
83~As crianças estão brincando na gangorra.~The kids are playing on the seesaw.
84~Você consegue consertar a gangorra?~Can you fix the seesaw?
85~O menino esqueceu a pá na caixa de areia.~The boy {left|forgot} {his|the} shovel in the sandbox.
86~Não há espaço na caixa de areia para todos.~There is {no room|no space|not enough room|not enough space} in the sandbox for {everybody|everyone}.
87~A que distância fica o ponto de ônibus?~How far is the bus stop?
88~Esperei no ponto de ônibus por meia hora.~I waited at the bus stop for half an hour.
89~Como chego à estação de trem?~{How do I get|How can I get} to the train station?
90~O táxi nos levou até a estação de trem.~The taxi took us to the train station.
91~O semáforo ainda estava vermelho.~The traffic light was still red.
92~Há um semáforo perto da escola?~Is there a traffic light near the school?
93~Houve um engarrafamento depois do jogo.~There was a traffic jam after the game.
94~Por que há um engarrafamento aqui todo dia?~Why is there a traffic jam here every day?
95~Você consegue ver o engarrafamento da janela?~Can you see the traffic jam from the window?
96~Como funciona este parquímetro?~How does this parking meter work?
97~O parquímetro não está funcionando.~The parking meter is not working.
98~Você pagou no parquímetro?~Did you pay at the parking meter?
99~O gato correu para o beco.~The cat ran {into|to} the alley.
100~Havia uma bicicleta no fim do beco.~There was a bike at the end of the alley.
101~Preciso ir ao correio antes do almoço.~I need to go to the post office before lunch.
102~O correio fecha antes da farmácia?~Does the post office close before the {drugstore|pharmacy}?
103~Quem levou o menino à delegacia?~Who took the boy to the police station?
104~Você sabe onde fica a delegacia?~Do you know where the police station is?
105~Visitamos o quartel dos bombeiros com a turma.~We visited the fire station with {our|the} class.
106~O quartel dos bombeiros fica do outro lado da rua.~The fire station is {on the other side of the street|across the street}.
107~Minha irmã trabalha no fórum.~My sister works {at|in} the courthouse.
108~Os fotógrafos esperaram na frente do fórum.~The photographers waited in front of the courthouse.
109~A que horas abre o fórum?~What time does the courthouse open?
110~A embaixada me mandou um e-mail.~The embassy sent me an email.
111~É preciso ligar para a embaixada primeiro?~{Do we need to|Do I need to|Do you need to|Is it necessary to} call the embassy first?
112~A boate está fechada hoje.~The {nightclub|night club|club} is closed today.
113~Havia uma boate ao lado do hotel.~There was a {nightclub|night club|club} {next to|beside} the hotel.
114~Você deixou a roupa na lavanderia?~Did you leave your clothes at the {laundromat|laundry}?
115~Há uma lavanderia perto do hotel?~Is there a {laundromat|laundry} {near|close to} the hotel?
`);
add("c12",`
116~É uma ótima ideia para o domingo.~{It|That|This} is a great idea for Sunday.
117~O preço ainda está baixo?~Is the price still low?
118~A mesa é baixa demais para esta cadeira.~The table is too low for this chair.
119~O café do hotel estava ruim.~{The coffee at the hotel|The coffee in the hotel|The hotel coffee|The hotel's coffee} was bad.
120~As duas respostas são diferentes.~{The two|Both} answers are different.
121~Ela quer tentar um jeito diferente.~She wants to try a different way.
122~Ele faz o próprio pão.~He makes his own bread.
123~Você tem seu próprio quarto?~Do you have your own room?
124~Foi gentil da sua parte me ajudar.~It was {nice|kind} of you to help me.
125~Este computador está muito lento hoje.~This computer is very slow today.
126~Posso fazer uma pergunta rápida?~Can I ask {you a|a} quick question?
127~Paramos para um almoço rápido.~We stopped for a quick lunch.
128~Vamos dar uma olhada rápida no relatório.~{We are going to take|Let's take|We will take} a quick look at the report.
129~A sopa ainda está morna.~The soup is still {warm|lukewarm}.
130~Quero algo quente para beber.~I want something {warm|hot} to drink.
131~A planta perto da janela está morta.~The plant near the window is dead.
132~A bateria do meu telefone acabou.~{My phone is dead|My phone died|My phone battery is dead|My phone's battery is dead|My phone battery died|My phone's battery died}.~Use o adjetivo que também quer dizer morto.
133~Minha avó é muito querida para mim.~My grandmother is very dear to me.
134~Meu querido amigo me mandou uma mensagem.~My dear friend sent me a message.
135~A viagem de ônibus foi terrível.~The {bus ride|bus trip|bus journey} was terrible.
136~O serviço no restaurante foi péssimo.~{The service at the restaurant|The service in the restaurant|The restaurant service} was {terrible|awful}.
137~Você se sente péssimo hoje?~Do you feel {terrible|awful} today?
138~O vestido está perfeito para você.~The dress is perfect for you.
139~Era o dia perfeito para jogar vôlei.~It was the perfect day to play volleyball.
140~Sua resposta foi perfeita.~Your answer was perfect.
141~Isso é normal para um bebê?~Is {this|that} normal for a baby?
142~Foi um dia normal na escola.~It was a normal day at school.
143~Precisamos de uma cadeira extra.~We need an extra chair.
144~Eles cobram a mais pelo café da manhã?~Do they charge extra for breakfast?
145~Esse preço parece justo.~{That|This} price {seems|looks} fair.
146~O árbitro foi justo com você?~Was the referee fair {to|with} you?
147~Isso não é justo com as crianças.~{That|This|It} is not fair {to|with} the {kids|children}.
148~Tivemos uma conversa breve antes da aula.~We had a brief {talk|conversation|chat} before {class|the class}.
149~A pausa foi breve.~The {pause|break} was brief.
150~Qual é a ideia principal da história?~What is the main idea of the story?
151~A porta principal estava fechada.~The main door was closed.
152~O nosso principal problema é o tempo.~Our main problem is time.
153~A história era verdadeira?~Was the story true?
154~É verdade que ela vai viajar?~Is it true {that she is going to travel|she is going to travel|that she will travel|she will travel}?
155~Aquilo era um tubarão de verdade?~Was that a real shark?
156~Qual é o seu nome verdadeiro?~What is your real name?
157~A resposta é bem simples.~The answer is {very|quite|pretty|really} simple.
158~Ela me mostrou um jeito simples de fazer isso.~She showed me a simple way {to do|of doing} {it|this|that}.
159~Este é um café da manhã típico no Canadá.~This is a typical breakfast in Canada.
160~Como é um dia típico no seu trabalho?~What is a typical day like {at work|at your work|at your job|in your job}?
161~Isso é típico do meu irmão.~{That|This|It} is typical of my brother.
162~A janela fica alta demais para mim.~The window is too high for me.
`);
add("1",`
1~O apartamento tem duas janelas grandes.~The apartment has two big windows.
2~Gostamos do apartamento que visitamos ontem.~We {liked|like} the apartment {we visited yesterday|that we visited yesterday|which we visited yesterday}.
3~Quanto de aluguel você paga por mês?~How much rent do you pay {per month|a month|each month|every month}?
4~Conheci a dona do apartamento.~I met {the owner of the apartment|the apartment owner|the apartment's owner}.
5~O dono que ligou ontem está aqui.~The owner {who|that} called yesterday is here.
6~Quanto custam os móveis?~{How much is the furniture|How much does the furniture cost}?~Em inglês, essa palavra coletiva pede verbo no singular.
7~O apartamento que visitamos não tinha móveis.~The apartment {we visited|that we visited|which we visited} {had no|did not have any|did not have} furniture.
8~Eles venderam os móveis que estavam na cozinha.~They sold the furniture {that|which} was in the kitchen.
9~Quem pintou a parede atrás da cama?~Who painted the wall behind the bed?
10~A casa onde moro tem um telhado novo.~The house {where I live|I live in|that I live in} has a new roof.
11~O que há no telhado do prédio?~What is on the roof of the building?
12~O caminhão que você viu era do meu tio.~The truck {you saw|that you saw|which you saw} {was my uncle's|belonged to my uncle}.
13~O caminhão não passou por esta rua.~The truck did not {come down|go down|drive down|pass by|pass through|go through|come through} this street.
14~Qual ferramenta você usou para abrir a caixa?~Which tool did you use to open the box?
15~Estas são as ferramentas que meu pai me deu.~These are the tools {my father gave me|that my father gave me|which my father gave me}.
16~Não encontrei a ferramenta de que eu precisava.~I {could not|did not} find the tool {I needed|that I needed}.
17~Você ouviu o barulho que veio do telhado?~Did you hear the noise {that|which} came from the roof?
18~O caminhão faz muito barulho à noite.~The truck makes a lot of noise at night.
19~Encontramos o vazamento na cozinha.~We found the leak in the kitchen.
20~Posso pegar emprestada a furadeira que você usou ontem?~Can I borrow the drill {you used yesterday|that you used yesterday}?
21~O homem que reclamou do barulho se mudou.~The man {who|that} complained about the noise {moved|has moved|moved away|moved out}.
22~Você concorda com o dono do prédio?~Do you agree with {the owner of the building|the building owner|the building's owner}?
23~Quem vai entregar os móveis que compramos?~{Who is going to deliver|Who will deliver} the furniture {we bought|that we bought|which we bought}?
`);
add("1",`
24~Meu irmão comprou uma banana para o bebê.~My brother bought a banana for the baby.
25~As bananas que você trouxe ainda estão verdes.~The bananas {you brought|that you brought} are still green.
26~Quem colocou esta batata no micro-ondas?~Who put this potato in the microwave?
27~Precisamos de mais duas batatas para a sopa.~We need two more potatoes for the soup.
28~Quanto custam as batatas hoje?~{How much are potatoes|How much are the potatoes|How much do potatoes cost|How much do the potatoes cost} today?
29~Os tomates que você comprou estão verdes.~The tomatoes {you bought|that you bought} are green.
30~Vou fazer uma salada de tomate.~{I am going to make|I will make} a tomato salad.
31~Você quer cebola no hambúrguer?~Do you want {onion|onions} on {your|the} {burger|hamburger}?
32~Ela chorou quando cortou a cebola.~She cried when she cut the onion.
33~A cenoura que o menino pegou era pequena.~The carrot {the boy took|that the boy took|the boy picked up|that the boy picked up} was small.
34~Quantas cenouras vão na sopa?~How many carrots go in the soup?
35~O bolo de cenoura do meu pai é ótimo.~My {father's|dad's} carrot cake is great.
36~Por que você colocou tanto alho na sopa?~Why did you put so much garlic in the soup?
37~Quem trouxe o pão de alho?~Who brought the garlic bread?
38~Você toma chá com limão?~Do you {drink|have|take} tea with lemon?
39~Este é o limão que caiu da árvore.~This is the lemon {that|which} fell from the tree.
40~As uvas estão no prato azul.~The grapes are on the blue plate.
41~O suco de uva que você fez está delicioso.~The grape juice {you made|that you made} is delicious.
42~Cortei um pêssego ao meio.~I cut a peach in half.
43~Quanto custa um pêssego?~{How much is a peach|How much does a peach cost}?
44~Minha tia faz um bolo de pêssego delicioso.~My aunt makes a delicious peach cake.
45~Esta pera está boa para comer?~Is this pear good to eat?
46~Não gosto de pera na salada de frutas.~I do not like {pears|pear} in {fruit salad|the fruit salad|a fruit salad}.
47~As duas peras que comprei são suas.~The two pears {I bought|that I bought} are yours.
48~Tem milho na salada?~Is there corn in the salad?
49~O milho que meu avô plantou está alto.~The corn {my grandfather planted|that my grandfather planted|which my grandfather planted} is {tall|high}.
50~Quem cozinhou o feijão hoje?~Who cooked the beans today?
51~Comemos arroz com feijão no almoço.~We {had|ate|have|eat} rice {and|with} beans {for|at} lunch.
52~Você colocou cogumelos na omelete?~Did you put mushrooms in the {omelet|omelette}?
53~A pizza que meu pai fez tem cogumelos.~The pizza {my father made|that my father made|which my father made} has mushrooms.
54~A pimenta-do-reino está perto do sal.~The {pepper|black pepper} is {near|close to|next to} the salt.
55~Esta sopa precisa de mais pimenta-do-reino.~This soup needs more {pepper|black pepper}.
56~Quanto sal e pimenta você usou?~How much salt and pepper did you use?
57~Este bolo tem castanhas?~{Does this cake have nuts|Are there nuts in this cake}?
58~A menina quebrou a casca da noz.~The girl {broke|cracked} {the shell of the nut|the nut shell|the nutshell|the shell of the walnut|the walnut shell}.
59~Minha mãe fez a geleia.~My mother made the {jam|jelly}.
60~Quer geleia de morango no pão?~{Do you want|Would you like} strawberry {jam|jelly} on {your|the} bread?
61~O bebê me deu metade de um biscoito.~The baby gave me {half a cookie|half of a cookie}.
62~Onde estão os biscoitos que comprei?~Where are the cookies {I bought|that I bought}?
63~A torta de maçã ainda está quente.~The apple pie is still {warm|hot}.
64~Posso pegar outro pedaço de torta?~{Can|May|Could} I {have|take|get} another {piece|slice} of pie?
65~O sanduíche que você deixou na mesa é meu.~The sandwich {you left|that you left} on the table is mine.
66~Ela fez um sanduíche de queijo para mim.~She made {a cheese sandwich for me|me a cheese sandwich}.
67~Quero um bife com batata frita.~I want a steak with fries.
68~O bife que meu irmão fez estava perfeito.~The steak {my brother cooked|that my brother cooked|my brother made|that my brother made} was perfect.
69~A criança come iogurte com mel.~The {kid|child} {eats|is eating} yogurt with honey.
70~Tem açúcar neste iogurte?~Is there sugar in this yogurt?
71~Quem comeu o último iogurte de morango?~Who ate the last strawberry yogurt?
72~O menino deu um doce para cada amigo.~The boy gave {a piece of candy to each friend|each friend a piece of candy|a candy to each friend|each friend a candy}.
73~Não quero doce antes do jantar.~I do not want {candy|sweets} before dinner.
74~A sopa de abóbora estava deliciosa.~The pumpkin soup was delicious.
75~Quem desenhou o rosto na abóbora?~Who drew the face on the pumpkin?
76~O forno quebrou ontem à noite.~The oven {broke|broke down} last night.
77~O garfo caiu debaixo da cadeira.~The fork fell under the chair.
78~Precisamos de mais dois garfos.~We need two more forks.
79~Preciso de um garfo para comer a salada.~I need a fork to eat the salad.
`);
add("1",`
80~O médico que você conheceu é cirurgião.~The doctor {you met|that you met|who you met} is a surgeon.
81~A cirurgiã falou com a família antes do jantar.~The surgeon {spoke|talked} {to|with} the family before dinner.
82~Quantos cirurgiões trabalham aqui?~How many surgeons work here?
83~O veterinário que veio ontem é meu tio.~The {veterinarian|vet} {who|that} came yesterday is my uncle.
84~Por que você levou seu gato ao veterinário?~Why did you take your cat to the {veterinarian|vet}?
85~A veterinária disse que meu cachorro está bem.~The {veterinarian|vet} said {my dog is|that my dog is|my dog was|that my dog was} {okay|fine|well|all right}.
86~O cabeleireiro cortou meu cabelo curto demais.~The hairdresser cut my hair too short.
87~Quem é a cabeleireira que trabalha com sua mãe?~Who is the hairdresser {who|that} works with your mother?
88~A loja do joalheiro fica perto do parque?~Is the jeweler's store near the park?
89~Minha irmã se tornou joalheira.~My sister became a jeweler.
90~Você conhece algum joalheiro na cidade?~Do you know {a|any} jeweler in the city?
91~O zelador abriu a porta da escola.~The janitor opened {the school door|the school's door|the door of the school|the door to the school}.
92~Quem chamou o zelador ontem?~Who called the janitor yesterday?
93~O zelador encontrou o vazamento.~The janitor found the leak.
94~A camareira encontrou meu carregador debaixo da cama.~The maid found my charger under the bed.
95~A camareira que limpou o quarto já foi embora.~The maid {who|that} cleaned the room {already left|has already left|has already gone}.
96~O caixa que me ajudou estava aqui ontem.~The cashier {who|that} helped me was here yesterday.
97~A caixa é minha prima.~The cashier is my cousin.~Aqui é a pessoa que trabalha no caixa.
98~A garçonete trouxe outro garfo.~The waitress brought another fork.
99~Você conhece a garçonete que nos ajudou?~Do you know the waitress {who|that} helped us?
100~O atendente do bar me deu um copo de água.~The bartender gave me a {cup|glass} of water.
101~O atendente do bar está fazendo limonada.~The bartender is making lemonade.
102~Meu avô trabalhou como mineiro por vinte anos.~My grandfather worked as a miner for twenty years.
103~A história que li era sobre um mineiro.~The story I read was about a miner.
104~Os mineiros começaram a trabalhar cedo.~The miners started work early.
105~O lenhador usou o machado que consertei.~The lumberjack used the {axe|ax} {I fixed|that I fixed|which I fixed|I repaired|that I repaired}.
106~Por que o lenhador precisa de um caminhão?~Why does the lumberjack need a truck?
107~Ela aprendeu a trabalhar como soldadora.~She learned to work as a welder.
108~O soldador trouxe as próprias ferramentas.~The welder brought his own tools.
109~O ferreiro fez uma ferramenta para o carpinteiro.~The blacksmith made a tool for the carpenter.
110~Onde fica a loja do ferreiro?~Where is the blacksmith's store?
111~O ferreiro que morava ali era meu avô.~The blacksmith {who|that} lived there was my grandfather.
112~Ele levou os sapatos ao sapateiro.~He took the shoes to the shoemaker.
113~O sapateiro pode consertar esta sandália?~Can the shoemaker fix this sandal?
114~Meu pai aprendeu a fazer sapatos com um sapateiro.~My father learned {to make|how to make} shoes {from|with} a shoemaker.
115~O chaveiro conseguiu abrir a porta?~{Did the locksmith open|Did the locksmith manage to open|Was the locksmith able to open} the door?
116~Liguei para o chaveiro que você conhece.~I called the locksmith {you know|that you know|who you know}.
117~O carteiro deixou uma caixa na varanda.~The {mail carrier|mailman|postman} left a box on the {porch|balcony}.
118~O cachorro correu até a porta quando o carteiro chegou.~The dog ran to the door when the {mail carrier|mailman|postman} arrived.
119~A comissária de bordo me ajudou com a mala.~The flight attendant helped me with {my|the} {suitcase|bag}.
120~Quem chamou o comissário de bordo?~Who called the flight attendant?
121~O segurança pessoal do cantor esperou lá fora.~The singer's {bodyguard|personal bodyguard} waited outside.
122~A pessoa que abriu a porta era o guarda-costas dela.~The person {who|that} opened the door was her bodyguard.
123~Ela viajou com dois guarda-costas.~She traveled with two bodyguards.
124~Os dançarinos entraram juntos.~The dancers {came in|entered|walked in|went in} together.
125~Minha prima quer ser dançarina.~My cousin wants to be a dancer.
126~O dançarino sorriu para a fotógrafa.~The dancer smiled at the photographer.
127~A bailarina tem uma aula às cinco.~The ballerina has a class at five.
128~O que aconteceu com a bailarina?~What happened to the ballerina?
129~As bailarinas usavam sapatos cor-de-rosa.~The ballerinas {wore|were wearing} pink shoes.
130~O mágico tirou uma rosa do chapéu.~The magician {took|pulled} a rose {out of|from} {his|the} hat.
131~Como o mágico fez isso?~How did the magician do {that|it|this}?
132~O mágico pediu ajuda ao menino.~The magician asked the boy for help.
133~A acrobata se equilibrou numa mão só.~The acrobat {stood|balanced|balanced herself} on {one hand|only one hand|just one hand}.
134~O seu filho quer ser acrobata?~Does your son want to be an acrobat?
135~Os dois acrobatas saltaram ao mesmo tempo.~{The two|Both} acrobats jumped at the same time.
136~Os músicos que tocaram ontem eram do Brasil.~The musicians {who|that} played yesterday were from Brazil.
137~Você conhece algum músico que toque harpa?~Do you know {a|any} musician {who|that} plays {the harp|harp}?
138~O baterista esqueceu as baquetas.~The drummer forgot his drumsticks.
139~Quem é o baterista que tocou ontem?~Who is the drummer {who|that} played yesterday?
140~A pianista que conheci ontem também canta.~The pianist {I met yesterday|that I met yesterday|who I met yesterday} also sings.
141~Quem ensinou o pianista a tocar?~Who taught the pianist {to play|how to play}?
`);
add("1",`
142~O policial que nos ajudou estava na estação.~The {officer|police officer|policeman} {who|that} helped us was at the station.
143~Ela quer ser policial como a mãe.~She wants to be {an officer|a police officer|a policewoman} like her mother.
144~O que você disse ao policial?~What did you {say to|tell} the {officer|police officer|policeman}?
145~O gerente que me ligou ontem está de férias.~The manager {who|that} called me yesterday is on vacation.
146~Quantos funcionários trabalham nesta loja?~How many employees work {in|at} this {store|shop}?
147~A funcionária nova me mostrou o caminho.~The new employee showed me the way.
148~Qual jogador fez o primeiro ponto?~Which player {made|scored} the first point?
149~Ela é a jogadora que o meu irmão conhece.~She is the player {my brother knows|that my brother knows|who my brother knows}.
150~Quem foi seu primeiro empregador?~Who was your first employer?
151~Meu empregador pagou pelo curso.~My employer paid for the course.
152~Alguém deixou uma mensagem para você.~{Somebody|Someone} left {a message for you|you a message}.
153~Preciso de alguém que saiba consertar isso.~I need {somebody|someone} {who can|that can|who knows how to|that knows how to} {fix|repair} {this|it|that}.
154~Você conhece alguém que more aqui?~Do you know {anyone|anybody|someone|somebody} {who|that} lives here?
155~Tem alguém na minha cadeira.~{There is someone|There is somebody|Someone is|Somebody is} {in|on} my chair.
156~Ela perguntou se alguém precisava de ajuda.~She asked if {someone|anyone} needed help.
157~Tem alguém em casa?~Is {anybody|anyone|someone|somebody} {home|at home}?
158~Não vi ninguém no corredor.~{I did not see anybody|I did not see anyone|I saw nobody|I saw no one} in the {hallway|corridor}.
159~Ele mesmo fez o bolo.~{He made the cake himself|He himself made the cake|He made the cake by himself}.
160~Ele foi ao médico sozinho.~He went to the doctor by himself.
161~Ela consertou a bicicleta sozinha.~She {fixed|repaired} the {bike|bicycle} {herself|by herself|on her own}.
162~Minha filha aprendeu a ler sozinha.~My daughter learned {to read|how to read} {by herself|on her own|alone}.
163~Ela comprou um livro para si mesma.~She bought {herself a book|a book for herself}.
164~O gato está se lavando.~The cat is washing {itself|himself}.
165~A porta se abriu sozinha.~The door opened {by itself|on its own}.
166~Quem é aquele senhor de chapéu?~Who is that gentleman {with the hat|with a hat|in the hat|in a hat|wearing a hat}?
167~O senhor que mora no andar de baixo é médico.~The gentleman {who|that} lives downstairs is a doctor.
168~Cada aluno recebeu um livro.~Each pupil got a book.
169~A aluna que escreveu esta história tem dez anos.~The pupil {who|that} wrote this story is {ten|ten years old}.
170~O professor da universidade leu o meu trabalho.~{The professor|The university professor|The college professor|The professor at the university|The professor from the university} read my {paper|work}.
171~Qual professor universitário ensina inglês?~{Which|What} {professor|university professor|college professor} teaches English?
172~A jornalista fez uma pergunta difícil.~The journalist asked a difficult question.
173~Ele é o jornalista que escreveu a reportagem.~He is the journalist {who|that} wrote the {report|article|story|news story}.
174~Os jornalistas chegaram antes do jogo.~The journalists arrived before the game.
175~A pesquisadora me mostrou a foto.~The researcher showed me the picture.
176~Onde trabalham os pesquisadores?~Where do the researchers work?
177~Este relatório é de uma pesquisadora do Brasil.~This report is {by|from} {a researcher from Brazil|a Brazilian researcher}.
178~O historiador escreveu um livro sobre a guerra.~The historian wrote a book about the war.
179~Minha tia é historiadora e professora.~My aunt is a historian and a teacher.
180~Você conhece o historiador que deu a aula?~Do you know the historian {who|that} {taught|gave} the class?
181~Que poeta escreveu isto?~Which poet wrote this?
182~O poeta que visitou a escola é meu avô.~The poet {who|that} visited the school is my grandfather.
183~Ela sempre quis ser poeta.~She {always wanted|has always wanted} to be a poet.
184~O bebê dormiu duas horas.~The infant slept {for two hours|two hours}.~Use o termo mais formal para bebê.
185~A enfermeira levou o bebê até a mãe dele.~The nurse {took|carried|brought} the infant to {his|its} mother.~Use o termo mais formal para bebê.
186~Quantas horas um bebê dorme por dia?~How many hours does {an infant|a baby} sleep {per day|a day|each day|every day}?
187~Este lugar é ótimo para os amantes de livros.~This place is great for {book lovers|lovers of books}.
188~Meu pai é um amante da música.~My father is {a music lover|a lover of music}.
189~O rei chamou o criado.~The king called the servant.
190~A criada que abriu a porta conhecia a rainha.~The servant {who|that} opened the door knew the queen.
191~Na história, o criado virou rei.~In the story the servant became {king|a king}.
192~Ele é um bom ouvinte.~He is a good listener.
193~Uma ouvinte enviou esta pergunta.~A listener sent this question.
194~Quantos ouvintes temos hoje?~How many listeners do we have today?
195~Ela aprende com os colegas.~She learns from {her|the} {peers|colleagues|classmates}.
196~Pedi ajuda a um colega.~I asked a {peer|colleague|classmate} for help.
197~O aluno leu o trabalho de um colega.~The pupil read a {peer's|colleague's|classmate's} {paper|work}.
`);
add("2",`
1~Chovia quando entramos na estrada.~It was raining when we {got on|got onto|entered|drove onto} the road.
2~A ponte que você viu é nova.~The bridge {you saw|that you saw} is new.
3~O que havia debaixo da ponte?~What was under the bridge?
4~Estávamos na ponte quando o carro parou.~We were on the bridge when the car stopped.
5~O trânsito estava ruim na volta para casa.~The traffic was bad on the {way home|way back home}.
6~Quem trocou o pneu do caminhão?~Who changed {the tire on the truck|the truck tire|the truck's tire|the tire of the truck}?
7~Os passageiros estavam dormindo quando chegamos.~The passengers were sleeping when we arrived.
8~Você pode me ajudar com a bagagem?~{Can|Could} you help me with {the|my} {luggage|baggage}?
9~A bagagem que você deixou no carro é minha.~The {luggage|baggage} {you left|that you left|which you left} in the car is mine.
10~Quanta bagagem posso levar?~How much {luggage|baggage} {can|may} I {take|bring|carry}?~Em inglês, essa palavra é incontável.
11~O preço da passagem mudou.~{The price of the ticket|The ticket price} {changed|has changed}.
12~Estávamos comprando as passagens quando o trem chegou.~We were buying the tickets when the train arrived.
13~Você se lembra de onde guardou o ingresso?~Do you remember where you {put|kept|put away} the ticket?
14~Foi um atraso de duas horas.~It was {a delay of two hours|a two-hour delay}.
15~Estava no trabalho quando a tempestade começou.~I was at work when the storm started.
16~A ponte ficou fechada depois da tempestade.~The bridge {was|remained|stayed} closed after the storm.
17~Estava olhando o mapa quando ele ligou.~I was looking at the map when he called.
18~Este mapa mostra a estrada até a ponte?~Does this map show the road to the bridge?
19~O posto de gasolina perto da ponte está aberto?~Is the gas station near the bridge open?
20~Deixei cair o telefone quando estava saindo do carro.~I dropped {my|the} phone {when|while|as} I was getting out of the car.
21~O que você deixou cair debaixo da mesa?~What did you drop under the table?
`);
add("2",`
22~Esta escova de dentes é sua?~{Is this toothbrush yours|Is this your toothbrush}?
23~Deixei minha escova de dentes no hotel.~I left my toothbrush at the hotel.
24~Ainda temos pasta de dentes?~Do we still have toothpaste?
25~Essa pasta de dentes é para crianças.~{This|That} toothpaste is for {kids|children}.
26~Meu xampu vazou dentro da mala.~My shampoo leaked {in|inside} {my|the} suitcase.
27~Que xampu você usa?~What shampoo do you use?
28~A garrafa de xampu estava vazia.~{The shampoo bottle|The bottle of shampoo} was empty.
29~Não tinha sabonete no banheiro.~There was no soap in the bathroom.
30~Você lavou as mãos com sabão?~Did you wash your hands with soap?
31~Você pode pentear meu cabelo?~Can you comb my hair?
32~Achei o pente que você perdeu.~I found the comb {you lost|that you lost}.
33~Você trocou os lençóis ontem?~Did you change the sheets yesterday?
34~Preciso de duas folhas de papel.~I need two sheets of paper.
35~O tapete que compramos ficou pequeno demais.~The {rug|carpet} {we bought|that we bought|which we bought} was too small.
36~O gato estava dormindo no tapete.~The cat was sleeping on the {rug|carpet|mat}.
37~A água da chaleira ainda está quente?~Is the water in the kettle still {warm|hot}?
38~Você colocou água na chaleira?~Did you put water in the kettle?
39~Onde você colocou a chaleira nova?~Where did you put the new kettle?
40~Levei uma cesta de frutas para minha mãe.~{I took a basket of fruit to my mother|I brought a basket of fruit to my mother|I took a fruit basket to my mother|I brought a fruit basket to my mother|I took my mother a fruit basket|I brought my mother a fruit basket}.
41~Quantas maçãs havia na cesta?~How many apples {were there|were} in the basket?
42~Eu estava tomando banho de banheira quando ela chegou.~I was taking a bath when she arrived.
43~O bebê adora tomar banho de banheira.~The baby loves taking a bath.
44~Depois do banho de banheira, ele foi dormir.~After {his|the} bath he went to {sleep|bed}.
45~O lápis caiu atrás da escrivaninha.~The pencil fell behind the desk.
46~Posso pegar seu lápis emprestado por um minuto?~{Can|May|Could} I borrow your pencil for {a|one} minute?
47~Ela estava desenhando com um lápis vermelho.~She was drawing with a red pencil.
48~Não encontrei a palavra no dicionário.~I {could not|did not} find the word in the dictionary.
49~De quem é este dicionário?~Whose dictionary is this?
50~Olhei o calendário antes de responder.~I {looked at|checked} the calendar before {I answered|answering|I replied|replying}.
51~Este é o calendário do ano passado.~This is {last year's calendar|the calendar from last year|the calendar of last year}.
52~Há um calendário na parede da cozinha.~There is a calendar on the kitchen wall.
53~O teclado parou de funcionar ontem.~The keyboard stopped working yesterday.
54~O teclado que você consertou funciona bem.~The keyboard {you fixed|that you fixed} works well.
55~Você usa esse teclado para tocar?~Do you use {that|this} keyboard to {play music|play}?
56~Você trouxe o notebook para a aula?~Did you bring {your|the} laptop to {class|the class}?
57~Meu notebook estava desligado.~My laptop was {off|turned off|switched off|shut down}.
58~Quem fez o vídeo que vimos ontem?~Who made the video {we saw|that we saw|we watched|that we watched} yesterday?
59~Quero baixar o vídeo antes de sair.~I want to download the video before {I leave|leaving|I go out|going out}.
60~Você baixou o mapa da cidade?~{Did you download|Have you downloaded} {the map of the city|the city map}?
61~Posso baixar este dicionário no meu celular?~{Can|May} I download this dictionary {on|to|onto} my {phone|cell phone}?
62~Não me lembro do título do filme.~I do not remember {the title of the movie|the movie title|the movie's title|the title of the film|the film title|the film's title}.
63~Que título você deu à história?~{What|Which} title did you give {the story|to the story}?
64~Falta uma palavra na primeira frase.~{A word is missing|There is a word missing} {from|in} the first sentence.
65~Você pode ler a última frase de novo?~{Can|Could} you read the last sentence {again|one more time}?
66~Quem escreveu estas instruções?~Who wrote these instructions?
67~Eu estava lendo as instruções quando você ligou.~I was reading the instructions when you called.
68~Chegou alguma correspondência para mim?~{Was there any mail|Is there any mail|Did any mail arrive|Did any mail come|Has any mail arrived} for me?
69~Meu pai estava lendo a correspondência depois do jantar.~My father was reading the mail after dinner.
70~Ela quebrou o recorde da escola.~She broke the school record.
71~Meu avô ainda tem este disco.~My grandfather still has this record.
72~Que horas o evento terminou?~What time did the event finish?
73~Havia muita gente no evento?~Were there {many|a lot of} people {at|in} the event?
74~Minha prima estuda arte em Paris.~My cousin studies art in Paris.
75~A aula de arte começou às nove.~The art class started at nine.
76~Quem é o seu professor de arte?~Who is your art teacher?
`);
add("2",`
77~O cachorro pulou por cima da poça.~The dog jumped over the puddle.
78~As crianças estavam pulando nas poças.~The {kids|children} were jumping in the puddles.
79~A geada cobriu o jardim.~{Frost|The frost} covered the {garden|yard}.
80~Havia geada no carro de manhã?~Was there frost on the car in the morning?
81~A geada matou as plantas que comprei.~The frost killed the plants {I bought|that I bought}.
82~Um pingente de gelo caiu do telhado.~An icicle fell {from|off} the roof.
83~As crianças viram um pingente de gelo na janela.~The {kids|children} saw an icicle {on|in|at} the window.
84~Ele desenhou um pingente de gelo comprido.~He drew a long icicle.
85~Um floco de neve caiu na minha mão.~A snowflake fell {on|in} my hand.
86~Você consegue desenhar um floco de neve?~Can you draw a snowflake?
87~O primeiro floco de neve caiu ao meio-dia.~The first snowflake fell at noon.
88~Quem fez o boneco de neve no jardim?~Who {made|built} the snowman in the {garden|yard}?
89~Usamos uma cenoura como nariz do boneco de neve.~We used a carrot {for the snowman's nose|as the snowman's nose|as the nose of the snowman|for the nose of the snowman}.
90~Quem fez esta bola de neve?~Who made this snowball?
91~A bola de neve caiu no meu pé.~The snowball fell on my foot.
92~Ela fez uma bola de neve para o filho.~She made {a snowball for her son|her son a snowball}.
93~O granizo quebrou duas janelas.~{The hail|Hail} broke two windows.
94~Era chuva ou granizo?~Was it rain or hail?
95~Estava garoando quando saímos.~It was drizzling when we {left|went out}.
96~A garoa durou uma hora.~The drizzle lasted {an hour|one hour|for an hour|for one hour}.
97~Senti uma brisa quando abri a janela.~I felt a breeze when I opened the window.
98~Havia uma brisa morna no jardim.~There was a warm breeze in the garden.
99~A ponte quebrou quando o furacão chegou.~The bridge {broke|collapsed} when the hurricane {arrived|came|hit}.
100~Onde vocês estavam quando o furacão começou?~Where were you when the hurricane started?
101~Eles saíram da cidade antes do furacão.~They left the city before the hurricane.
102~O tornado estava perto da sua casa?~Was the tornado near your house?
103~Estávamos no carro quando vimos o tornado.~We were in the car when we saw the tornado.
104~Você estava dormindo quando o terremoto começou?~Were you sleeping when the earthquake started?
105~A escola fechou depois do terremoto.~The school closed after the earthquake.
106~Houve uma avalanche perto do hotel.~There was an avalanche near the hotel.
107~A estrada fechou depois da avalanche.~The road {closed|was closed} after the avalanche.
108~A ponte ficou fechada depois do deslizamento de terra.~The bridge {was|remained|stayed} closed after the landslide.
109~O deslizamento de terra aconteceu à noite.~The landslide happened at night.
110~A seca durou três meses.~The drought lasted {three months|for three months}.
111~O que aconteceu com os preços depois da seca?~What happened {to|with} {prices|the prices} after the drought?
112~Não conseguíamos ver o barco na névoa.~We could not see the boat in the mist.
113~Havia névoa sobre a água.~There was mist {over|on|above} the water.
114~A névoa cobriu os morros.~The mist covered the hills.
115~Acordamos antes do nascer do sol.~We {woke up|wake up} before {sunrise|the sunrise}.
116~Ela tirou uma foto do nascer do sol.~She took a picture of the sunrise.
117~Esta planta precisa de muita luz do sol.~This plant needs a lot of sunlight.
118~A luz do sol entrava pela janela.~{Sunlight|The sunlight} {was coming|came|was coming in|came in} through the window.
119~Caminhamos ao luar.~We {walked|walk} {in|by|under} the moonlight.
120~Consegui ver a ponte ao luar.~I {could see|was able to see|managed to see} the bridge {in|by|under} the moonlight.
121~O luar entrava pela janela do quarto.~{Moonlight|The moonlight} {was coming|came|was coming in|came in} through the {bedroom window|window of the bedroom}.
122~Havia orvalho nas rosas.~There was dew on the roses.
123~Vi orvalho nas plantas.~I saw dew on the plants.
124~O orvalho cobria o gramado.~{Dew|The dew} {covered|was covering} the {lawn|grass}.
125~Quando você viu o cometa?~When did you see the comet?
126~Vimos o cometa pelo telescópio.~We saw the comet through the telescope.
127~Aquilo foi um meteoro?~Was that a meteor?
128~Estávamos olhando para o céu quando vimos o meteoro.~We were looking at the sky when we saw the meteor.
129~Quantas estrelas há nesta galáxia?~How many stars {are there|are} in this galaxy?
130~A professora mostrou uma foto da nossa galáxia.~The teacher showed a picture of our galaxy.
131~O eclipse começou às duas da tarde.~The eclipse {started|began} at {two in the afternoon|two p.m.|2 p.m.}.
132~Vocês viram o eclipse ontem à noite?~Did you see the eclipse last night?
133~O asteroide estava perto da Terra?~Was the asteroid {near|close to} {Earth|the Earth}?
134~A pesquisadora nos mostrou uma foto do asteroide.~The researcher showed us a picture of the asteroid.
135~O livro que eu estava lendo era sobre um asteroide.~The book {I was reading|that I was reading} was about an asteroid.
`);
add("2",`
136~Você pode fechar a janela?~Can you {shut|close} the window?
137~Ela fechou a porta quando a tempestade começou.~She {shut|closed} the door when the storm {started|began}.
138~A loja fecha ao meio-dia.~The store shuts at noon.
139~A bola rolou para debaixo do sofá.~The ball rolled under the sofa.
140~Uma maçã estava rolando pelo corredor.~An apple was rolling {down|along|through} the {hallway|corridor|hall}.
141~Pode repetir a última palavra?~Can you repeat the last word?
142~Ele repetiu a pergunta para a turma.~He repeated the question {for|to} the class.
143~Você sentiu o cheiro do pão?~Did you smell the bread?
144~O barulho assustou o bebê.~The noise {frightened|scared|startled} the baby.
145~Por que aquele filme te assustou?~Why did that movie {frighten|scare} you?
146~Não quero assustar o gato.~I do not want to {frighten|scare} the cat.
147~Vamos explorar a cidade amanhã.~{We are going to explore|Let's explore|We will explore} the city tomorrow.
148~Os mergulhadores estavam explorando o navio.~The divers were exploring the ship.
149~Quero explorar a região perto do porto.~I want to explore the {area|region} {near|close to} the {harbor|port}.
150~Quem está investigando o acidente?~Who is investigating the accident?
151~O jornalista investigou o caso.~The journalist investigated the case.
152~Precisamos investigar o que aconteceu.~We need to investigate what happened.
153~O médico examinou meu joelho.~The doctor examined my knee.
154~Você teve tempo para examinar o contrato?~Did you have time to examine the contract?
155~Estavam examinando o motor quando cheguei.~They were examining the engine when I arrived.
156~Vão transmitir o jogo amanhã?~{Are they going to broadcast|Will they broadcast|Are you going to broadcast|Will you broadcast} the {game|match} tomorrow?
157~Eles transmitiram o evento ontem.~They {broadcast|broadcasted} the event yesterday.
158~Que estação transmitiu a partida?~{Which|What} station {broadcast|broadcasted} the {game|match}?
159~Como vocês se comunicam no trabalho?~How do you communicate at work?
160~Ela se comunica com a família por e-mail.~She communicates with her family {by|through|via} email.
161~Você pode me acompanhar até a estação?~Can you accompany me to the station?
162~Quem acompanhou a cantora ao piano?~Who accompanied the singer {on|at} the piano?
163~Ela deu uma olhada rápida no relatório.~{She glanced at the report|She took a quick look at the report|She had a quick look at the report}.
164~Ele olhou de relance para mim e sorriu.~He glanced at me and smiled.
165~Por que você olhou de relance para a porta?~Why did you glance at the door?
166~Eles estavam contemplando as estrelas.~They were {gazing at|contemplating} the stars.
167~Ela ficou olhando fixamente para o mar.~She {gazed|stared|was gazing|was staring|kept staring} at the {sea|ocean}.
168~Ele suspirou quando viu a conta.~He sighed when he saw the {bill|check}.
169~Por que você está suspirando?~Why are you sighing?
170~Você consegue estalar os dedos?~Can you snap your fingers?
171~O barbante arrebentou de repente.~{The string suddenly snapped|The string snapped suddenly|Suddenly the string snapped|The string suddenly broke|The string broke suddenly}.
172~O lápis quebrou de repente na minha mão.~{The pencil suddenly snapped in my hand|The pencil snapped suddenly in my hand|Suddenly the pencil snapped in my hand|The pencil suddenly broke in my hand|The pencil broke suddenly in my hand}.
173~A avó abençoou as crianças.~The grandmother blessed the {kids|children}.
174~Quem abençoou a casa nova?~Who blessed the new house?
175~Ela pediu ao avô que a abençoasse.~She asked her grandfather to bless her.
176~A professora cumprimentou cada aluno.~The teacher greeted each student.
177~Como você cumprimenta seus vizinhos?~How do you greet your neighbors?
178~O gerente nos cumprimentou na porta.~The manager greeted us at the door.
179~O professor elogiou os dois alunos.~The teacher praised {both|the two} students.
180~Ela elogiou meu trabalho na frente de todos.~She praised my work in front of everybody.
181~Os dois amigos se abraçaram.~The two friends {embraced|hugged|embraced each other|hugged each other}.
182~A noiva abraçou a mãe.~The bride {embraced|hugged} her mother.
183~O balão estourou na minha mão.~The balloon {burst|popped} in my hand.
184~Por que o pneu estourou?~Why did the tire {burst|blow out|pop}?
185~A mangueira estourou de novo.~The hose burst again.
186~A cor da camisa desbotou.~{The color of the shirt|The shirt color|The shirt's color} faded.
187~O som foi sumindo.~The sound {faded away|faded|faded out|was fading away}.
188~Ela deu um toque leve na minha mão.~{She tapped my hand|She lightly tapped my hand|She tapped me on the hand|She gave me a light tap on the hand|She gave my hand a light tap}.
189~Ouvi alguém batendo de leve na porta.~I heard {someone|somebody} {tapping|tapping lightly} {on|at} the door.
190~O menino bateu de leve na janela.~The boy {tapped on|tapped at|tapped|tapped lightly on|lightly tapped on} the window.
191~Você pode me dar uma dica?~{Can|Could} you give me a {hint|tip|clue}?
192~A primeira dica estava no título.~The first {hint|clue|tip} was in the title.
193~Ele deu a entender que ia sair.~He hinted {that he was going to leave|that he would leave|that he was leaving|that he was going to go out}.
194~A história dele me impressionou.~His story {amazed|impressed} me.
195~O que mais te impressionou?~What {amazed|impressed} you {most|the most}?
196~Não consigo me lembrar do nome dele.~I cannot recall his name.
197~Você se lembra de onde deixou o carro?~Do you recall where you left the car?
`);
add("3",`
1~Do que você se lembra da sua infância?~What do you remember {about|from|of} your childhood?
2~Ela teve uma infância feliz.~She had a happy childhood.
3~Ele é meu amigo de infância.~{He is a childhood friend of mine|He is my childhood friend}.
4~A vila onde ela morava era pequena.~The village where she {lived|used to live} was small.
5~Visitamos a vila onde meu pai morava.~We visited the village where my father {lived|used to live}.
6~Quem te deu este brinquedo?~Who gave you this toy?
7~Eu costumava levar esse brinquedo para a escola.~I used to {take|bring|carry} {that|this} toy to school.
8~Meus pais cresceram na mesma vila.~My parents grew up in the same village.
9~O que você queria ser quando crescesse?~What did you want to be when you grew up?
10~Quando criança, eu subia naquela árvore todo dia.~{As a kid|As a child|When I was a kid|When I was a child} I {used to climb|would climb|climbed} that tree every day.
11~Quem te ensinou a subir em árvores?~Who taught you {to climb|how to climb} trees?
12~Conheço quase todos no meu bairro.~I know almost everybody in my neighborhood.
13~Havia uma escola na vila?~Was there a school in the village?
`);
add("3",`
14~O corpo precisa de água.~The body needs water.
15~Ela desenhou o corpo do cavalo primeiro.~She drew the body of the horse first.
16~Que parte do corpo você está estudando?~Which part of the body are you studying?
17~Meu irmão me carregava nos ombros.~My brother {used to carry|would carry|carried} me on his shoulders.
18~A menina colocou a cabeça no meu ombro.~The girl put her head on my shoulder.
19~A enfermeira olhou minha garganta.~The nurse looked at my throat.
20~O médico examinou minha garganta.~The doctor examined my throat.
21~Mostre a língua para o médico.~Show the doctor your tongue.
22~A língua do menino estava azul.~The boy's tongue was blue.
23~Você consegue tocar os dedos dos pés?~Can you touch your toes?
24~O bebê está brincando com os dedos dos pés.~The baby is playing with {his|her|its} toes.
25~O bebê pegou meu polegar.~The baby {took|grabbed|got|caught} my thumb.
26~Ela apontou para a porta com o polegar.~She pointed {to|at} the door with her thumb.
27~Toque o polegar com cada dedo.~Touch your thumb with each finger.
28~Ela estava com os cotovelos na mesa.~She had her elbows on the table.
29~Você consegue tocar o cotovelo com a outra mão?~Can you touch your elbow with {your|the} other hand?
30~Ela fez esta saia com uma camisa velha.~She made this skirt {from|with|out of} an old shirt.
31~A saia que comprei era comprida demais.~The skirt {I bought|that I bought} was too long.
32~Ele sempre usava bermuda em casa.~He {always wore|always used to wear|used to always wear} shorts at home.
33~Onde você comprou esse short?~Where did you buy {those|these} shorts?
34~Meu short ainda está sujo.~My shorts are still dirty.
35~Estes jeans são do meu irmão.~These jeans are my brother's.
36~Ela usava jeans na escola?~{Did she use to wear|Did she wear} jeans {to|at|in} school?
37~Comprei jeans para o meu filho.~I bought {jeans for my son|some jeans for my son|a pair of jeans for my son|my son jeans|my son some jeans}.
38~Meu avô costumava usar um suéter azul.~My grandfather used to wear a blue sweater.
39~Este suéter é de lã?~{Is this sweater made of wool|Is this sweater wool|Is this a wool sweater}?
40~O suéter encolheu quando eu o lavei.~The sweater {got smaller|shrank|shrunk} when I washed it.
41~Tem uma pedra na minha bota.~There is a {rock|stone|pebble} in my boot.
42~Esqueci meus óculos de sol no táxi.~I {left|forgot} my sunglasses in the {taxi|cab}.
43~Você me viu de óculos de sol?~Did you see me {with my sunglasses on|with sunglasses on|wearing sunglasses|wearing my sunglasses|with sunglasses|in sunglasses}?
44~O bebê já está de pijama.~The baby is already {in pajamas|wearing pajamas|in his pajamas|in her pajamas}.
45~Eu costumava ler de pijama.~I used to read in {my pajamas|pajamas}.
46~Quantas vacas havia na fazenda?~How many cows {were there|were} {on|at} the farm?
47~Os porcos dormiam perto do celeiro.~The pigs {used to sleep|slept|were sleeping} {near|close to} the barn.
48~O porco abriu o portão com o nariz.~The pig opened the gate with its {nose|snout}.
49~O que os porcos comem de manhã?~What do {pigs|the pigs} eat in the morning?
50~As ovelhas estavam perto da cerca.~The sheep were near the fence.~Em inglês, o nome deste animal não muda no plural.
51~Meu tio criava ovelhas.~My uncle {used to raise|raised} sheep.
52~Uma cabra comeu minhas flores.~A goat ate my flowers.
53~Como a cabra subiu no telhado?~How did the goat {get on|get onto|get up on|climb on|climb onto|climb up on|climb up to} the roof?
54~Dois patos atravessaram a estrada.~Two ducks crossed the road.
55~Você sabe desenhar um pato?~Can you draw a duck?
56~O pato estava nadando no rio.~The duck was swimming in the river.
57~Um macaco subiu na árvore.~A monkey climbed the tree.
58~O macaco pegou meu chapéu.~The monkey {took|grabbed} my hat.
59~Onde os macacos dormem?~Where do {monkeys|the monkeys} sleep?
60~As crianças fingiram que eram leões.~The kids pretended {to be lions|they were lions|that they were lions}.
61~O leão que vimos estava dormindo.~The lion {we saw|that we saw} was sleeping.
62~Foi a primeira vez que vi um elefante.~It was the first time {I saw|that I saw|I had seen|that I had seen} an elephant.
63~Por que os elefantes têm orelhas tão grandes?~Why do elephants have such big ears?
64~O elefante atravessou o rio.~The elephant crossed the river.
65~Uma abelha entrou no carro.~A bee {flew into|got into|came into|entered} the car.
66~Há uma abelha na sua camisa.~There is a bee on your shirt.
67~As abelhas fazem mel.~{Bees|The bees} make honey.
68~Vi uma aranha na parede do banheiro.~I saw a spider on the bathroom wall.
69~Onde a aranha se escondeu?~Where did the spider hide?
`);
add("3",`
70~Eu dormia com meu urso de pelúcia.~I {used to sleep|slept|would sleep} with my teddy bear.
71~Quem deu o urso de pelúcia a ela?~Who gave her the teddy bear?
72~Meu avô fez este cavalinho de balanço.~My grandfather made this rocking horse.
73~O cavalinho de balanço ficava perto da janela.~The rocking horse {used to be|was} {near|close to|by} the window.
74~Onde você aprendeu a brincar com um ioiô?~Where did you learn {to play|how to play} with a yo-yo?
75~O barbante do ioiô arrebentou.~{The string of the yo-yo|The yo-yo string} {snapped|broke}.
76~Meu pião era vermelho e branco.~My spinning top was red and white.
77~O pião caiu da mesa.~The spinning top fell {off|from} the table.
78~Você se lembra de como se brinca com um pião?~Do you remember how to play with a spinning top?
79~Perdi uma bolinha de gude no jardim.~I lost a marble in the garden.
80~As crianças costumavam jogar bolinha de gude depois da aula.~The {kids|children} used to play marbles after {school|class}.
81~Quantas bolinhas de gude há na caixa?~How many marbles {are there|are} in the box?
82~O menino escondeu o estilingue atrás da árvore.~The boy hid the slingshot behind the tree.
83~Encontrei um estilingue velho no celeiro.~I found an old slingshot in the barn.
84~Esta corda de pular é curta demais para mim.~This {jump rope|skipping rope} is too short for me.
85~Quem trouxe a corda de pular?~Who brought the {jump rope|skipping rope}?
86~Meu irmão me ensinou a fazer um avião de papel.~My brother taught me {how to make|to make} a paper {plane|airplane}.
87~O avião de papel voou pela janela.~The paper {plane|airplane} flew {through|out of|out} the window.
88~Ela fez um catavento de papel.~She made {a pinwheel out of paper|a paper pinwheel|a pinwheel from paper|a pinwheel of paper}.
89~O catavento parou de girar.~The pinwheel stopped {turning|spinning}.
90~O bebê riu quando a bolha estourou.~The baby laughed when the bubble {burst|popped}.
91~Você consegue fazer bolhas de sabão?~Can you {make|blow} soap bubbles?
92~O chocalho caiu do berço.~The rattle fell {out of|from} the crib.
93~O bebê está brincando com o chocalho.~The baby is playing with the rattle.
94~Onde está a chupeta que acabei de lavar?~Where is the pacifier {I just washed|that I just washed|I have just washed|that I have just washed}?
95~Ela não queria a chupeta.~She did not want the pacifier.
96~Você já lavou a mamadeira?~{Did you wash the baby bottle already|Did you already wash the baby bottle|Have you washed the baby bottle yet|Have you already washed the baby bottle|Have you washed the baby bottle already}?
97~Havia leite na mamadeira.~There was milk in the baby bottle.
98~Preciso trocar a fralda do bebê.~I need to change the baby's diaper.
99~Há mais duas fraldas na bolsa.~There are two more diapers in the bag.
100~O babador ficou bem sujo.~The bib got {very|really|quite} dirty.
101~Minha mãe fez este babador para o bebê.~My mother made this bib for the baby.
102~A criança estava sentada no cadeirão.~The {kid|child} was sitting {in|on} the high chair.
103~Quem colocou o cadeirão perto da mesa?~Who put the high chair near the table?
104~Falta uma peça do dominó.~{One domino is missing|A domino is missing|One domino piece is missing|A domino piece is missing}.
105~As peças de dominó caíram juntas.~The {dominoes|domino pieces} fell together.
106~Aprendi a jogar damas com meu avô.~I learned {to play|how to play} checkers {with|from} my grandfather.
107~Jogávamos damas na varanda.~We {used to play|played|would play} checkers on the {porch|balcony}.
108~Este quebra-cabeça tem muitas peças.~This {jigsaw puzzle|puzzle} has {many|a lot of|lots of} pieces.
109~Terminamos o quebra-cabeça ontem à noite.~We finished the jigsaw puzzle last night.
110~Quem me deu este quebra-cabeça?~Who gave me this jigsaw puzzle?
111~Os dardos estão na caixa azul.~The darts are in the blue box.
112~Achei um dardo atrás da porta.~I found a dart behind the door.
113~O alvo de dardos ficava na parede.~The dartboard {was|used to be} on the wall.
114~Quem comprou o alvo de dardos?~Who bought the dartboard?
115~Onde vocês brincavam de esconde-esconde?~{Where did you use to play|Where did you play} {hide-and-seek|hide and seek}?
116~Vamos brincar de esconde-esconde no jardim.~{We are going to play|Let's play|We will play} {hide-and-seek|hide and seek} in the {garden|yard}.
117~As crianças fizeram uma casa na árvore.~The {kids|children} {made|built} a {treehouse|tree house}.
118~Eu lia livros na casa da árvore.~I {used to read|read|would read} books in the {treehouse|tree house}.
119~A casa de bonecas tinha três quartos.~The {dollhouse|doll house|doll's house} had three {bedrooms|rooms}.
120~Minha tia pintou a casa de bonecas de rosa.~My aunt painted the dollhouse pink.
121~O cofrinho estava vazio.~The piggy bank was empty.
122~Quando criança, eu tinha um cofrinho verde.~{As a kid|As a child|When I was a kid|When I was a child} I had a green piggy bank.
123~O que você colocou no cofrinho?~What did you put in the piggy bank?
`);
add("3",`
124~Este presente é para a minha avó.~This {present|gift} is for my grandmother.
125~Precisamos falar sobre o presente, não só sobre o passado.~We need to talk about the present, not {just|only} the past.
126~O barco se afastava cada vez mais.~The boat was {going|getting|moving} {further and further|farther and farther} away.
127~Podemos caminhar um pouco mais longe?~Can we walk {a little|a bit} {further|farther}?
128~Havia um carro mais à frente.~There was a car {up ahead|ahead|further ahead|farther ahead}.
129~Ela caminhava à minha frente.~She {was walking|walked} {ahead of|in front of} me.
130~Ficamos lá até as seis.~We stayed there {till|until} six.
131~A loja não abre até o meio-dia.~The store does not open {till|until} noon.
132~Esperei até o jogo terminar.~I waited {till|until} the {game|match} {was over|ended|finished}.
133~Você leu o relatório anterior?~Did you read the {prior|previous} report?
134~O contrato anterior era diferente.~The {prior|previous} contract was different.
135~A semana anterior foi difícil.~The {prior|previous} week was {difficult|hard}.
136~Meu tio mora no norte do Brasil.~My uncle lives in {the north of Brazil|northern Brazil}.
137~O carro estava indo para o norte.~The car was {going|heading} {north|to the north}.
138~Eles viajaram para o sul em junho.~They traveled south in June.
139~A fazenda fica ao sul da vila.~The farm is south of the village.
140~O sul do país é bonito.~The south of the country is beautiful.
141~A fazenda fica a oeste do rio.~The farm is {west of|to the west of} the river.
142~A tempestade vinha do oeste.~The storm {was coming|came} from the west.
143~Fomos para o leste depois de atravessar a ponte.~We went {east|to the east} after {we crossed|crossing} the bridge.
144~O aeroporto fica a leste da cidade.~The airport is {east of|to the east of} the city.
145~Costumávamos acampar perto do rio.~We used to camp near the river.
146~As crianças chegaram ao acampamento ontem.~The {kids|children} arrived at {camp|the camp} yesterday.
147~Quem ficou no acampamento?~Who stayed at {the camp|camp}?
148~Eu brincava com meu cachorro no quintal.~I {used to play|played|would play} with my dog in the {yard|backyard}.
149~Há uma mangueira no quintal.~There is a hose in the yard.
150~A que horas o navio deixou o porto?~What time did the ship leave the {port|harbor}?
151~Havia seis navios no porto.~There were six ships {in the port|in port|at the port|in the harbor}.
152~Eles estavam esperando no corredor.~They were waiting in the {hall|hallway|corridor}.
153~O salão era pequeno demais para todos.~The hall was too small for everybody.
154~O pub ficava ao lado da estação.~The pub {used to be|was} {next to|beside} the station.
155~O prédio onde ficava o pub agora é uma livraria.~The building where the pub {used to be|was} is now a bookstore.
156~O filme que vimos era em inglês.~The {film|movie} {we saw|that we saw|we watched|that we watched} was in English.
157~Quem fez este filme?~Who made this film?
158~Este é o primeiro filme dela.~This is her first film.
159~Li mais um capítulo antes de dormir.~I read {another|one more} chapter before {I went to sleep|going to sleep|I went to bed|going to bed|bed|sleeping}.
160~Você terminou o último capítulo?~{Did you finish|Have you finished} the last chapter?
161~Foi o fim de uma era.~It was the end of an era.
162~Este livro fala de uma era diferente.~This book {is about|talks about} a different era.
163~São palavras do dia a dia.~{These are|They are|Those are} everyday words.
164~É um problema do dia a dia.~{It|This} is an everyday problem.~Em inglês, é uma palavra só quando descreve um substantivo.
165~O preço ficou estável.~The price {was|stayed|remained} {steady|stable}.
166~O barco não estava firme.~The boat was not {steady|stable}.
167~Ela tem a mão firme.~She has a steady hand.
168~Uma senhora idosa me mostrou o caminho.~An elderly woman showed me the way.
169~Os pais dele são idosos.~His parents are elderly.
170~Esse serviço ajuda pessoas idosas.~{This|That} service helps {elderly people|the elderly}.
171~Minha filha parece madura para a idade dela.~My daughter {seems|looks} mature for her age.
172~Ele era muito maduro para um garoto de quinze anos.~He was very mature for {a boy of fifteen|a fifteen-year-old boy|a fifteen year old boy|a 15-year-old boy}.
173~O telefone ficava no corredor.~The {telephone|phone} {used to be|was} in the {hall|hallway|corridor}.
174~Qual é o seu número de telefone?~What is your telephone number?
175~O telefone não estava funcionando.~The telephone was not working.
176~Assistíamos à televisão depois do jantar.~We {used to watch|watched|would watch} {television|TV} after dinner.
177~A televisão estava ligada?~Was the {television|TV} {on|turned on}?
178~Onde você quer colocar a televisão?~Where do you want to put the television?
179~Havia um cigarro no quintal.~There was a cigarette in the yard.
180~Ela recusou o cigarro.~She {said no to|refused|turned down} the cigarette.
181~O cartaz mostrava um cigarro.~The {sign|poster} showed a cigarette.
`);
add("4",`
1~Eu estava com dor de cabeça quando saí do trabalho.~I had a headache when I left work.
2~Quando a febre começou?~When did the fever start?
3~Ela ainda estava com febre de manhã.~She still had a fever in the morning.
4~Não me lembro de onde deixei os comprimidos.~I do not remember where I left the pills.
5~A enfermeira trocou o curativo.~The nurse changed the bandage.
6~A lesão aconteceu durante o jogo de ontem.~The injury happened {in|during} {yesterday's game|the game yesterday}.
7~A que horas é sua consulta amanhã?~What time is your appointment tomorrow?
8~Ler antes de dormir virou um hábito.~Reading before {bed|going to bed|sleeping|going to sleep} {became|has become} a habit.
9~Qual é o peso desta mala?~What is the weight of this suitcase?
10~O peso da caixa está no formulário.~The weight of the box is on the form.
11~Onde você sentiu a dor primeiro?~{Where did you first feel the pain|Where did you feel the pain first}?
12~A dor começou quando eu estava correndo.~The pain started when I was running.
13~Ela estava se alongando quando cheguei.~She was stretching when I arrived.
`);
add("4",`
14~Cada aluno deveria vir com um dos pais.~{Each|Every} student should come with {a parent|one of their parents}.
15~Um dos pais pode assinar aqui.~{A parent|One of the parents|Either parent} {can|may} sign here.
16~Quando eu era adolescente, costumava tocar violão.~When I was a teenager I used to play the guitar.
17~Os adolescentes fizeram muitas perguntas.~The teenagers asked a lot of questions.
18~Estou entediado em casa.~I am bored at home.
19~Você fica entediado quando chove?~Do you get bored when it rains?
20~As crianças pareciam entediadas.~The {kids|children} {looked|seemed} bored.
21~Estou animado com o jogo de amanhã.~I am excited {about|for} {tomorrow's game|the game tomorrow}.
22~Ele estava tão animado que não conseguia dormir.~He was so excited that he could not sleep.
23~Por que todos estão tão animados?~Why is everybody so excited?
24~Você tem interesse em arte?~{Are you interested|Do you have an interest} in art?~~@m44:interested
25~Minha irmã está interessada em aprender inglês.~My sister is interested in learning English.~~@m44:interested
26~Não achei que ele estivesse interessado.~I did not think he was interested.~~@m44:interested
27~A primeira parte foi muito interessante.~The first part was very interesting.~~@m44:interesting
28~Que história interessante!~What an interesting story!~~@m44:interesting
29~Esse rosto parece familiar.~{That|This} face {looks|seems} familiar.
30~Essa parte da cidade é familiar para você?~{Are you familiar with this part of the city|Are you familiar with that part of the city|Is this part of the city familiar to you|Is that part of the city familiar to you}?
31~Ela foi muito delicada com o bebê.~She was very gentle with the baby.
32~É um cachorro grande, mas dócil.~{It is a big but gentle dog|It is a big dog but gentle|It is a big dog but it is gentle|He is a big but gentle dog}.
33~Ele parecia infeliz no emprego novo.~He {seemed|looked} unhappy {at|in|with} his new job.
34~O que deixou você infeliz?~What made you unhappy?
35~Seu cachorro é muito fofo.~Your dog is very cute.
36~Que chapéu fofo!~What a cute hat!
37~O café estava amargo demais para mim.~The coffee was too bitter for me.
38~Por que este chá está amargo?~Why is this tea bitter?
39~O leite azedou.~The milk {went sour|turned sour|soured|got sour}.
40~Compramos pão fresco na padaria.~We {bought|buy} fresh bread at the bakery.
41~Eles só vendem peixe congelado.~They {only sell|sell only} frozen fish.
42~As frutas ainda estão congeladas?~{Is the fruit still frozen|Are the fruits still frozen}?
43~Coloquei as ervilhas congeladas na panela.~I put the frozen peas in the {pan|pot}.
44~Houve uma pausa repentina na música.~There was a sudden pause in the music.
45~Por que essa mudança repentina?~Why {the|this|that} sudden change?
46~É possível chegar lá de trem?~Is it possible to {get|arrive} there by train?
47~Quero começar o mais cedo possível.~I want to {start|begin} as {early|soon} as possible.
48~Minha mãe gosta de arte moderna.~My mother likes modern art.
49~O prédio novo é bem moderno.~The new building is {very|really|quite} modern.
50~A mesa redonda era da minha avó.~The round table {was my grandmother's|belonged to my grandmother}.
51~Estava nublado quando saímos.~It was cloudy when we {left|went out}.
52~O céu ainda está nublado?~Is the sky still cloudy?
53~Minha irmã pintou a porta de roxo.~My sister painted the door purple.
54~Você é sempre bem-vindo aqui.~You are always welcome here.
55~Todos são bem-vindos na nossa escola.~{Everybody|Everyone} is welcome {at|in} our school.
56~Precisamos discutir o preço.~We need to discuss the price.~Em inglês, este verbo vem sem preposição antes do assunto.
57~O que vocês estavam discutindo quando cheguei?~What were you discussing when I arrived?
58~Podemos discutir isso mais tarde?~Can we discuss {this|that|it} later?
59~Como o cachorro escapou?~How did the dog escape?
60~O canário escapou da gaiola.~The canary {escaped from|escaped|escaped out of} the cage.
61~Tentamos escapar da chuva.~We {tried|try} to {escape|escape from} the rain.
62~Minhas mãos começaram a tremer.~My hands started to shake.
63~Ela balançou a cabeça e sorriu.~She shook her head and smiled.
64~Amanhã é feriado aqui.~Tomorrow is a holiday here.
65~O correio abre nos feriados?~{Is the post office open|Does the post office open} on holidays?
66~O livro ficou interessante no terceiro capítulo.~The book got interesting in the third chapter.~~@m44:interesting
`);
add("4",`
67~O bebê tem a testa quente.~{The baby has a warm forehead|The baby has a hot forehead|The baby's forehead is warm|The baby's forehead is hot}.
68~Ela encostou a mão na minha testa.~She put her hand on my forehead.
69~O que aconteceu com sua testa?~What happened to your forehead?
70~Ele ergueu uma sobrancelha.~He raised an eyebrow.
71~As sobrancelhas dela são pretas.~Her eyebrows are black.
72~Esqueci de desenhar as sobrancelhas.~I forgot to draw the eyebrows.
73~Caiu um cílio no meu olho.~An eyelash fell into my eye.
74~Os cílios do bebê são compridos.~The baby's eyelashes are long.
75~Ela pintou as pálpebras de azul.~She painted her eyelids blue.
76~O médico examinou minha pálpebra esquerda.~The doctor examined my left eyelid.
77~O bebê tocou meu rosto com a bochecha.~The baby touched my face with {his|her|its} cheek.
78~As bochechas dela ficaram vermelhas.~Her cheeks {turned|got|became|went} red.
79~O médico examinou as duas narinas.~The doctor examined {both|the two} nostrils.
80~Só consigo respirar por uma narina.~I can only breathe through one nostril.
81~Senti uma dor no maxilar.~I felt {a pain|pain} in my jaw.
82~Seu maxilar ainda dói?~{Does your jaw still hurt|Is your jaw still hurting}?
83~Ele machucou o pescoço no acidente.~He hurt his neck in the accident.
84~Quando a dor no pescoço começou?~When did {the pain in your neck|your neck pain|the neck pain} {start|begin}?
85~A saia está larga demais na cintura.~The skirt is too {big|loose|wide} {at|in|around} the waist.
86~Ela amarrou o suéter na cintura.~She tied {the|her} sweater around her waist.
87~Minha tia machucou o quadril quando caiu.~My aunt {hurt|injured} her hip when she {fell|fell down}.
88~Ela colocou as mãos nos quadris.~She put her hands on her hips.
89~A jogadora machucou a coxa no jogo.~The player hurt her thigh in the game.
90~Ele sentiu uma dor na coxa direita.~He felt {a pain|pain} in his right thigh.
91~O menino machucou a canela no banco.~The boy hurt his shin on the bench.
92~O médico olhou a minha canela.~The doctor looked at my shin.
93~A dor na canela começou ontem.~The pain in my shin started yesterday.
94~Ela cerrou o punho.~{She made a fist|She clenched her fist}.
95~O bebê abriu o punho quando me viu.~{The baby opened his fist when he saw me|The baby opened her fist when she saw me|The baby opened its fist when it saw me}.
96~O que você está escondendo na mão fechada?~What are you hiding in your {fist|closed hand}?
97~O relógio é grande demais para o meu pulso.~The watch is too big for my wrist.
98~Ela machucou o pulso jogando vôlei.~She hurt her wrist playing volleyball.
99~Quebrei uma unha da mão.~I broke a {fingernail|nail}.
100~Ela pintou as unhas das mãos de vermelho.~She painted her {fingernails|nails} red.
101~Por que suas unhas estão roxas?~Why are your {fingernails|nails} purple?
102~O médico examinou minhas costelas.~The doctor examined my ribs.
103~Ela quebrou uma costela quando caiu.~She broke a rib when she fell.
104~Senti uma dor embaixo das costelas.~I felt {a pain|pain} {under|below} my ribs.
105~O professor desenhou a coluna vertebral no quadro.~The teacher drew the spine on the {blackboard|board|whiteboard}.
106~O livro tem uma figura da coluna vertebral.~The book has a picture of the spine.
107~A aula de hoje é sobre a coluna vertebral.~Today's {class|lesson} is about the spine.
108~Este é o crânio de um cavalo.~{This is the skull of a horse|This is a horse's skull|This is a horse skull}.
109~De que animal é este crânio?~{What animal is this skull from|Which animal is this skull from|What animal does this skull belong to|From what animal is this skull}?
110~Estávamos estudando o crânio em sala.~We were studying the skull in {class|the classroom}.
111~Havia um esqueleto na sala de ciências.~There was a skeleton in the {science room|science classroom|science lab}.
112~Quem montou o esqueleto?~Who {put the skeleton together|put together the skeleton|assembled the skeleton}?
113~Onde ficam os rins?~Where are the kidneys?
114~No desenho, os rins estão vermelhos.~In the {picture|drawing} the kidneys are red.
115~A pesquisadora está estudando os rins.~The researcher is studying the kidneys.
116~Você sabe onde fica o fígado?~Do you know where the liver is?
117~A professora mostrou o fígado na figura.~The teacher {showed|showed us} the liver in the {picture|figure}.
118~Li um capítulo sobre o fígado.~I read a chapter about the liver.
119~Consigo ver as veias da minha mão.~I can see the veins {in|on|of} my hand.
120~A enfermeira não encontrou a veia.~The nurse {could not|did not} find the vein.
121~O bebê encontrou o próprio umbigo.~The baby found {his|her|its} own belly button.
122~Onde fica o umbigo no desenho?~Where is the belly button in the {drawing|picture}?
123~Meu pai tinha bigode quando era jovem.~My father {used to have|had} a {mustache|moustache} when he was young.
124~O homem de bigode é meu tio.~The man {with the mustache|with a mustache|with the moustache|with a moustache} is my uncle.
125~Como você ficou com esse hematoma?~How did you get {that|this} bruise?
126~O hematoma no meu braço sumiu.~The bruise on my arm {faded|disappeared|went away}.
127~Ele tinha um hematoma no joelho.~He had a bruise on his knee.
`);
add("4",`
128~Ela estuda medicina na universidade.~She {studies|is studying} medicine {at the university|at university}.
129~Por que ele foi trabalhar doente?~Why did he go to work ill?
130~Minha irmã ficou doente nas férias.~My sister {got|fell|became} ill {on vacation|during the vacation|on her vacation}.
131~O livro fala da doença do pintor.~The book {is about|talks about} the painter's illness.
132~O que você sabe sobre essa doença?~What do you know about {this|that} {illness|disease}?
133~A doença mudou a vida da família.~The {illness|disease} changed {the family's life|the life of the family}.
134~A enfermeira olhou a ferida.~The nurse looked at the wound.
135~Ele tinha um ferimento na perna esquerda.~He had a wound {on|in} his left leg.
136~Os pesquisadores estão estudando um novo medicamento.~The researchers are studying a new {drug|medicine|medication}.
137~Qual era o nome do medicamento?~What was the name of the {drug|medicine|medication}?
138~Ela quer consultar outro médico.~She wants to {consult|consult with|see} another doctor.
139~Consultei o dicionário antes de responder.~I {consulted|checked} the dictionary {before I answered|before answering}.
140~Quem o gerente consultou?~{Who|Whom} did the manager consult?
141~O médico me mostrou o nervo no desenho.~The doctor showed me the nerve in the {picture|drawing|diagram}.
142~A aula sobre nervos começou às nove.~The class {about|on} nerves started at nine.
143~Havia pânico na estação.~There was panic at the station.
144~Ele entrou em pânico quando não conseguiu ver a filha.~He panicked when he could not see his daughter.
145~Quando seu tio teve o AVC?~When did your uncle have {the|a|his} stroke?
146~A pesquisadora escreveu um relatório sobre AVC.~The researcher wrote a report {about|on} {strokes|stroke}.
147~Fiquei ansioso antes do exame.~I {felt|was|got|became} anxious before the exam.
148~Por que você está tão ansiosa hoje?~Why are you so anxious today?
149~Ela parecia ansiosa com a consulta.~She {seemed|looked} anxious about the appointment.
150~Senti a tensão no pescoço.~I felt {the |}tension in my neck.
151~Havia tensão entre os jogadores.~There was tension {between|among} the players.
152~Vimos uma célula pelo microscópio.~We saw a cell {through|under} {the|a} microscope.
153~Quantas células você consegue ver?~How many cells can you see?
154~Você tem um lenço de papel?~Do you have a tissue?
155~Ela me deu uma caixa de lenços de papel.~She gave me a box of tissues.
156~Quem cuidou do bebê?~Who took care of the baby?
157~Qual era a principal preocupação dela?~What was her main {concern|worry}?
158~Entendo sua preocupação.~I understand your concern.
159~A estrada estava perigosa depois da tempestade.~The road was dangerous after the storm.
160~O diagnóstico estava correto?~Was the diagnosis {correct|right}?
161~Quando o médico fez o diagnóstico?~When did the doctor make the diagnosis?
162~Minha tia é professora de nutrição.~My aunt is {a professor of nutrition|a nutrition professor|a nutrition teacher|a teacher of nutrition}.
163~O que vocês aprenderam sobre nutrição?~What did you learn about nutrition?
164~Ela escreveu um livro sobre insônia.~She wrote a book {about|on} insomnia.
165~Quando a insônia começou?~When did {the |}insomnia start?
166~Ele teve gripe na semana passada.~He had {the |}flu last week.
167~O médico perguntou se eu estava com gripe.~The doctor asked if I had {the |}flu.
168~Ela ficou em casa por causa da gripe.~She stayed home because of {the |her |}flu.
169~Quando você sentiu enjoo pela primeira vez?~When did you {first feel nausea|feel nausea for the first time}?
170~O paciente falou sobre o enjoo.~The patient talked about {the |}nausea.
171~Onde está o inchaço?~Where is the swelling?
172~A enfermeira viu o inchaço no braço dele.~The nurse saw the swelling {in|on} his arm.
173~O inchaço começou ontem à noite.~The swelling started last night.
174~Tive uma cãibra na perna depois do jogo.~I {had|got} a cramp in my leg after the {game|match}.
175~A cãibra foi na coxa ou no pé?~Was the cramp in your thigh {or in your foot|or your foot}?
176~Meus dedos ficaram dormentes.~My fingers {went|got|became} numb.
177~Sua mão ainda está dormente?~Is your hand still numb?
178~A doença era contagiosa?~Was the {illness|disease} contagious?
179~Ela perguntou ao médico se era contagioso.~She asked the doctor if it was contagious.
`);
add("5",`
1~Você provou a sopa que eu fiz?~{Did you taste|Did you try|Have you tasted|Have you tried} the soup {I made|that I made}?
2~Essa água tem gosto de limão.~{This|That} water tastes {like|of} lemon.
3~Onde você encontrou a receita desse bolo?~Where did you find the recipe for {this|that} cake?
4~Quem preparou esta refeição?~Who made this meal?
5~O almoço é a principal refeição do dia aqui.~Lunch is the main meal of the day here.
6~A água estava fervendo quando cheguei.~The water was boiling when I arrived.
7~Quer outra fatia de torta?~{Do you want|Would you like} another slice of pie?
8~Deixei a colher perto do prato.~I left the spoon near the plate.
9~Você já pediu a comida?~{Did you order the food already|Did you already order the food|Have you already ordered the food|Have you ordered the food yet}?
10~Esquecemos de deixar uma gorjeta.~We forgot to leave a tip.
11~Queimei a língua com o chá.~I burned my tongue {on|with} the tea.
`);
add("5",`
12~Quando você aprendeu a mergulhar?~When did you learn {to|how to} dive?
13~Vimos um golfinho mergulhar.~We saw a dolphin {dive|diving}.
14~Eles estavam mergulhando perto do barco.~They were diving near the boat.
15~O cachorro cavou um buraco no quintal.~The dog dug a hole in the yard.
16~Por que estão cavando aqui?~Why are {they|you} digging here?
17~Preciso descascar as batatas?~Do I need to peel the potatoes?
18~Quem picou as cebolas?~Who chopped the onions?
19~Você pode picar uma cenoura para a sopa?~Can you chop a carrot for the soup?
20~Ela usou uma colher para mexer o café.~She used a spoon to stir the coffee.
21~Eu estava mexendo a sopa quando ele chegou.~I was stirring the soup when he arrived.
22~Você pode mexer o arroz para mim?~Can you stir the rice for me?
23~O bebê bocejou e fechou os olhos.~The baby yawned and closed {his|her|its} eyes.
24~Por que eu sempre bocejo na aula?~Why do I always yawn {in|during} class?
25~Ela espirrou três vezes.~She sneezed three times.
26~A pimenta me faz espirrar.~{Pepper|The pepper} makes me sneeze.
27~Ele me abraçou antes de sair.~He hugged me {before he left|before leaving}.
28~A menina correu para abraçar a avó.~The girl ran to hug her grandmother.
29~O gato lambeu o prato.~The cat licked the plate.
30~Por que o cachorro está lambendo minha mão?~Why is the dog licking my hand?
31~Esse cachorro costuma morder?~Does {that|this} dog usually bite?
32~Ela costumava roer as unhas.~She used to bite her {fingernails|nails}.
33~O palhaço sabe fazer malabarismo com três maçãs.~The clown can {juggle|juggle with} three apples.
34~Meu irmão está aprendendo a fazer malabarismo.~My brother is learning {to|how to} juggle.
35~Ajudei meu pai a arrastar o sofá.~I helped my father {drag|to drag} the sofa.
36~Quem arrastou a cadeira pelo corredor?~Who dragged the chair {down|along|through} the {hall|hallway|corridor}?
37~Não precisa gritar.~{You do not need to shout|There is no need to shout}.
38~Ouvi alguém gritando meu nome.~I heard someone shouting my name.
39~Onde devo pendurar o casaco?~Where should I {hang|hang up} {my|the} coat?
40~Ela pendurou o quadro atrás da mesa.~She hung the {picture|painting} behind the table.
41~Você pode dobrar os lençóis?~Can you fold the sheets?
42~Dobrei a carta ao meio.~I folded the letter in half.
43~Havia uma bola flutuando na água.~There was a ball floating {in|on} the water.
44~Será que isso flutua?~{Does this float|Does that float|Does it float|Will this float|I wonder if this floats|I wonder if that floats|I wonder if it floats}?
45~Meu avô me ensinou a velejar.~My grandfather taught me {how to|to} sail.
46~Vamos velejar no domingo?~{Are we going to sail|Are we going sailing|Shall we sail|Shall we go sailing|Will we sail} on Sunday?
47~Eles estavam velejando quando a tempestade começou.~They were sailing when the storm started.
48~Minha mãe me deu um beijo na testa.~My mother {kissed me|gave me a kiss} on the forehead.
49~Ela se despediu do filho com um beijo.~She {kissed her son goodbye|said goodbye to her son with a kiss|gave her son a goodbye kiss}.
50~Alguém está batendo na porta?~Is someone knocking {on|at} the door?
51~Esqueci de limpar a mesa.~I forgot to wipe the table.
52~Ela limpou os óculos de sol com a camisa.~She {wiped|cleaned} her sunglasses with her shirt.
53~Quanto pesa esta mala?~How much does this {suitcase|bag} weigh?
54~Precisamos pesar todas as caixas?~Do we need to weigh all the boxes?
55~Você consegue dobrar os joelhos?~Can you bend your knees?
56~A colher entortou quando ele tentou usá-la.~The spoon bent when he tried to use it.
`);
add("5",`
57~A geleira parecia azul na foto.~The glacier {looked|seemed} blue in the picture.
58~Vocês conseguem ver a geleira daqui?~Can you see the glacier from here?
59~A pesquisadora escreveu um artigo sobre a geleira.~The researcher wrote {a paper|an article} {about|on} the glacier.
60~Nunca vi um iceberg tão grande.~{I have never seen such a big iceberg|I have never seen an iceberg so big|I have never seen an iceberg that big|I never saw such a big iceberg}.
61~Quantos icebergs você viu do barco?~How many icebergs did you see from the boat?
62~Vimos um rio no fundo do cânion.~We saw a river at the bottom of the canyon.
63~O mapa mostra um caminho até o cânion.~The map shows a {way|path|route} to the canyon.
64~O que há do outro lado do cânion?~What is on the other side of the canyon?
65~Havia um riacho atrás da fazenda.~There was a {creek|stream} behind the farm.
66~Meu avô me ensinou a pescar naquele riacho.~My grandfather taught me {to|how to} fish in that {creek|stream}.
67~Há uma ponte que atravessa o riacho.~There is a bridge {that crosses|across|over} the {creek|stream}.
68~Dois patos estavam nadando no laguinho.~Two ducks were swimming in the pond.
69~Quem colocou os peixes no laguinho?~Who put the fish in the {pond|small pond}?
70~Eu costumava sentar perto do laguinho.~I used to sit by the pond.
71~O hotel fica entre a lagoa e o mar.~The hotel is between the lagoon and the sea.
72~Os flamingos voaram para a lagoa.~The flamingos flew to the lagoon.
73~Eles moram numa península.~They live {on|in} a peninsula.
74~O que há no sul da península?~What is in the south of the peninsula?
75~Os mergulhadores fotografaram o recife de coral.~The divers took pictures of the coral reef.
76~Nunca vi um recife de coral.~I have never seen a coral reef.
77~A água perto do recife de coral era verde.~The water near the coral reef was green.
78~Havia algas marinhas no barco.~There was seaweed {in|on} the boat.
79~Este prato leva algas marinhas?~{Does this dish have seaweed in it|Does this dish have seaweed|Does this dish contain seaweed|Is there seaweed in this dish}?
80~A menina me deu uma concha do mar.~The girl gave me a {seashell|sea shell}.
81~Quantas conchas do mar você encontrou?~How many {seashells|sea shells} did you find?
82~Subimos até o topo da duna.~We climbed to the top of the dune.
83~O que tem atrás das dunas?~What is behind the dunes?
84~Os dois amigos encontraram um oásis.~The two friends found an oasis.
85~Havia três árvores perto do oásis.~There were three trees near the oasis.
86~O oásis estava no mapa?~Was the oasis on the map?
87~Tirei uma pedrinha do sapato.~I {took a pebble out of|took a pebble from|removed a pebble from} my shoe.
88~As pedrinhas no riacho eram brancas.~The pebbles in the {creek|stream} were white.
89~O menino jogou uma pedrinha na água.~The boy threw a pebble into the water.
90~Uma rocha enorme caiu na estrada.~{A boulder|A huge boulder|A huge rock} fell {on|in} the road.
91~O macaco se escondeu atrás do pedregulho.~The monkey hid behind the boulder.
92~Há um gêiser perto da vila.~There is a geyser near the village.
93~Tirei uma foto do gêiser para minha irmã.~I took a picture of the geyser for my sister.
94~Meu tio trabalhava em um vinhedo.~My uncle {used to work|worked} {in|at|on} a vineyard.
95~O vinhedo fica perto do rio.~The vineyard is near the river.
96~Dava para ver o vinhedo da nossa janela.~{We|You} could see the vineyard from our window.
97~No pomar havia macieiras.~There were apple trees in the orchard.
98~Quem cuida do pomar agora?~Who {takes|is taking} care of the orchard now?
99~As ovelhas atravessaram a campina.~The sheep crossed the meadow.
100~Havia flores amarelas na campina.~There were yellow flowers in the meadow.
101~Costumávamos correr pela campina.~We used to run {through|across|around} the meadow.
102~Que animais vivem na selva?~What animals live in the jungle?
103~A história se passa na selva.~The story {takes place|is set|happens} in the jungle.
104~O filme é sobre uma floresta tropical.~The film is about a {rainforest|tropical forest|tropical rainforest}.
105~Chove muito na floresta tropical?~Does it rain {a lot|much} in the {rainforest|tropical forest|tropical rainforest}?
106~Eles estudam as árvores da floresta tropical.~They study the trees {in|of} the {rainforest|tropical forest|tropical rainforest}.
107~A estrada atravessa o planalto.~The road crosses the plateau.
108~A vila fica num planalto.~The village is on a plateau.
109~Esta trilha vai até o rio?~Does this {footpath|trail|path} {go|lead} to the river?
110~A trilha começa atrás do hotel.~The {footpath|trail|path} starts behind the hotel.
111~Li sobre areia movediça no livro.~I read about quicksand in the book.
112~O aviso dizia que havia areia movediça ali.~The {sign|warning|notice} said {|that }there was quicksand there.
113~Há areia movediça perto da trilha?~Is there quicksand near the {footpath|trail|path}?
114~Encontramos uma canoa na margem do rio.~We found a canoe {on|by|at} the {riverbank|river bank|bank of the river}.
115~Eles estavam sentados na margem do rio.~They were sitting {on|by|at} the {riverbank|river bank|bank of the river}.
116~As ovelhas estavam subindo a encosta.~The sheep were climbing the hillside.
117~Você vê as casas na encosta?~{Can you|Do you} see the houses on the hillside?
118~Flores amarelas cobriam a encosta.~Yellow flowers {covered|were covering} the hillside.
`);
add("5",`
119~Preciso me levantar às seis amanhã.~I need to get up at six tomorrow.
120~A que horas você costuma se levantar?~What time do you usually get up?
121~Não quero me levantar agora.~I do not want to get up now.
122~Podemos nos sentar aqui?~Can we {sit down|sit} here?
123~Ele me pediu para sentar.~He asked me to {sit down|sit}.
124~Vou me deitar um pouco.~{I am going to|I will} lie down {for a bit|for a while|a little|a bit}.
125~Por que você não se deita no sofá?~Why do you not lie down on the sofa?
126~Quero me deitar depois do almoço.~I want to lie down after lunch.
127~Costumávamos sair aos sábados.~We used to go out on Saturdays.
128~Você quer sair com a gente?~Do you want to go out with us?
129~Posso entrar agora?~Can I {come|go} in now?
130~Ela abriu a porta e me pediu para entrar.~She opened the door and asked me to come in.
131~Quero voltar para aquela vila.~I want to go back to that village.
132~Quando temos que voltar?~When do we have to go back?
133~Não precisamos voltar hoje.~We do not need to go back today.
134~Você pode vir aqui em casa depois da aula?~Can you {come over|come over to my house|come to my house} after {school|class}?
135~Ela me convidou para ir à casa dela.~She invited me to {come over|come over to her house|go over to her house|go to her house|come to her house}.
136~Esqueci de levar o lixo para fora.~I forgot to take out the trash.
137~Você pode levar os pratos para fora?~Can you {take out the plates|take the plates outside}?
138~Ela me disse para pôr a caixa no chão.~She told me to {put down the box|put the box down|put the box on the floor}.
139~Onde devo largar as sacolas?~Where should I {put down the bags|put the bags down|put the bags}?
140~Não consigo largar este livro.~I cannot {put down this book|put this book down}.
141~Vou anotar o número do seu telefone.~{I am going to|I will} write down your phone number.
142~Você se lembrou de anotar o preço?~Did you remember to write down the price?
143~Temos tempo para dar uma olhada em volta?~Do we have time to {look around|take a look around}?
144~Quero dar uma olhada antes de comprar.~I want to {look around|take a look around} {before I buy anything|before buying anything|before I buy|before buying|before I buy something}.
145~Posso dar uma olhada na loja?~Can I {look around|take a look around} the store?
146~Precisamos nos arrumar para o jantar?~Do we need to {dress up|get dressed up} for dinner?
147~Meu filho quer se fantasiar de pirata.~My son wants to dress up as a pirate.
148~Com que frequência vocês comem fora?~How often do you eat out?
149~A gente costumava comer fora às sextas.~We used to eat out on Fridays.
150~Não gosto de ficar acordado até tarde.~I do not like to stay up late.
151~Ela quer ficar acordada até meia-noite.~She wants to stay up until midnight.
152~Você vai ficar acordado para ver o jogo?~{Are you going to|Will you} stay up to watch the game?
153~Posso dormir até mais tarde amanhã.~I can {sleep in|sleep late} tomorrow.
154~Costumávamos dormir até mais tarde aos domingos.~We used to {sleep in|sleep late} on Sundays.
155~A que horas precisamos fechar a conta do hotel?~What time do we need to {check out|check out of the hotel}?
156~Você pode dar uma olhada neste livro?~Can you {check out this book|check this book out|take a look at this book}?
157~Quero conhecer aquele restaurante novo.~I want to {check out that new restaurant|check that new restaurant out|try that new restaurant|visit that new restaurant}.
158~Meu irmão gosta de malhar cedo.~My brother likes to work out early.
159~Você gosta de malhar em casa?~Do you like to work out at home?
160~Eu costumava passar pela sua casa todo dia.~I used to {pass by|pass|go by} your house every day.
161~Quantos ônibus passam por aqui?~How many buses {pass by|pass|pass through|go by} here?
162~Você viu o trem passar?~Did you see the train {pass by|pass|go by}?
163~Quando vocês vão se mudar para cá?~When {are you going to|will you} {move in|move here|move in here}?
164~Ela quer se mudar para cá antes do Natal.~She wants to {move in|move here|move in here} before Christmas.
165~Podemos nos mudar para cá amanhã?~Can we {move in|move here|move in here} tomorrow?
166~Os vizinhos vão se mudar de lá.~The neighbors {are going to|will} {move out|move out of there|move away from there}.
167~Por que ele teve que se mudar de lá?~Why did he have to {move out|move out of there|move away from there}?
168~Alguém tentou entrar à força?~Did {someone|anyone} try to break in?
169~Ouvi alguém tentando entrar à força.~I heard someone {try|trying} to break in.
170~Eles não conseguiram entrar à força.~They could not break in.
171~Preciso entrar na minha conta de novo.~I need to {log in|sign in} to my account again.
172~Preciso entrar para ver as fotos?~Do I need to {log in|sign in} to see the pictures?
173~Ela me mostrou como entrar no sistema.~She showed me how to {log in|log in to the system|sign in to the system}.
174~Onde posso me inscrever?~Where can I {sign up|register}?
175~Quero me inscrever no curso de inglês.~I want to {sign up for|register for|enroll in} the English course.
176~Você se esqueceu de se inscrever?~Did you forget to {sign up|register}?
177~Vou passar na padaria a caminho de casa.~{I am going to|I will} {stop by|drop by} the bakery {on my way home|on the way home}.
178~Você pode passar aqui mais tarde?~Can you {stop by|stop by here|drop by|come by} later?
179~A que horas vocês vão voltar?~What time {are you going to get back|will you get back|are you going to be back|will you be back}?
180~Preciso voltar antes do jantar.~I need to {get back|come back|be back} before dinner.
181~Como podemos voltar para o hotel?~How can we get back to the hotel?
`);
add("6",`
1~Onde vai ser a reunião de amanhã?~Where {is tomorrow's meeting going to be|will tomorrow's meeting be|is tomorrow's meeting}?~~@meeting
2~Quanto tempo durou a reunião?~How long {did the meeting last|was the meeting}?~~@meeting
3~Já estive em três reuniões hoje.~I {have been|have already been|was} {in|to|at} three meetings today.
4~Meu salário não muda há três anos.~My salary has not changed {for|in} three years.
5~Qual era o salário do gerente?~What was the manager's salary?
6~Trabalhamos na mesma equipe há seis meses.~We have {worked|been working} {on|in} the same team for six months.
7~Quantas pessoas há na sua equipe?~How many people are {there on|there in|on|in} your team?
8~Já terminei a primeira tarefa.~I {have already finished|already finished|have finished} the first task.
9~Ela começou a carreira como professora.~She started her career as a teacher.
10~Você já pensou em mudar de carreira?~Have you {thought about|thought of} {changing careers|changing career|changing your career}?
11~Aprendi uma habilidade nova neste curso.~I learned a new skill in this course.
12~Como você consegue trabalhar e estudar?~{How do you manage to|How can you} work and study?
13~O gerente está ocupado há duas horas.~The manager has been busy for two hours.
14~A reunião de hoje foi breve.~{Today's meeting|The meeting today} was {brief|short}.~~@meeting
`);
add("6",`
15~Meu filho era loiro quando era bebê.~My son was {blond|blonde} when he was a baby.
16~A mulher de cabelo loiro é a gerente.~The woman with {blond|blonde} hair is the manager.
17~O riacho é raso aqui.~The {creek|stream} is shallow here.
18~A água parecia rasa.~The water {looked|seemed} shallow.
19~O barco é grande demais para a água rasa.~The boat is too big for {the |}shallow water.
20~O cavalo tem pernas musculosas.~The horse has muscular legs.
21~O jogador de camisa preta é muito musculoso.~The player {in the black shirt|in a black shirt|with the black shirt|wearing a black shirt} is very muscular.
22~Senti tontura quando me levantei.~I felt dizzy when I {got|stood} up.
23~Você ainda está tonto?~Are you still dizzy?
24~Estou com sono há duas horas.~I have been sleepy for two hours.
25~Ele parecia sonolento na reunião.~He {looked|seemed} sleepy {in|at|during} the meeting.
26~A criança ficou com medo do barulho.~The kid {was|got|became} scared {of|by} the noise.
27~Ela pareceu surpresa quando me viu.~She {looked|seemed} surprised when she saw me.
28~Por que você ficou tão surpreso?~Why were you so surprised?
29~Fiquei surpreso com a resposta dela.~I was surprised {by|at} her answer.
30~O telhado deste prédio é plano.~The roof of this building is flat.
31~Meu tio não era rico.~My uncle was not rich.
32~O homem rico que comprou a fazenda morava aqui.~The rich man who bought the farm {lived|used to live} here.
33~O paciente parecia pálido.~The patient {looked|seemed} pale.
34~O rosto dele ficou pálido de repente.~His face suddenly {turned|went|got|became} pale.
35~A ponte de madeira atravessa o riacho.~The wooden bridge crosses the {creek|stream}.
36~Quem fez essa caixa de madeira?~Who made {that|this} wooden box?
37~Você conseguiu falar com o gerente?~{Were you able to|Did you manage to|Could you} talk to the manager?
38~Nunca consegui cantar bem.~{I have never been able to sing well|I have never managed to sing well|I was never able to sing well|I could never sing well}.
39~É seguro atravessar a ponte agora?~Is it safe to cross the bridge now?
40~As crianças estão seguras em casa.~The kids are safe at home.
41~A resposta dele foi clara?~Was his answer clear?
42~As instruções não estavam claras.~The instructions were not clear.
43~O que ela queria ficou claro para todos.~What she wanted {was|became} clear to {everybody|everyone|all}.
44~Ele ficou com vergonha do que disse.~He {was|felt|got|became} ashamed of what he {said|had said}.
45~Não tenho vergonha do meu trabalho.~I am not ashamed of my {work|job}.
46~Tivemos uma tarde agradável no parque.~We had a pleasant afternoon {in|at} the park.
47~O hotel era pequeno e agradável.~The hotel was small and pleasant.
48~Ela tem uma voz agradável.~She has a pleasant voice.
49~Aquele cheiro era horrível.~That smell was {awful|horrible|terrible}.
50~Senti-me péssimo depois do jantar.~I felt {awful|terrible|horrible} after dinner.
51~Que lugar lindo!~What a {lovely|beautiful} place!
52~A vista do hotel é linda.~The view from the hotel is {lovely|beautiful}.
53~Como você conseguiu manter a calma?~How did you manage to {stay|keep|remain} calm?
54~Minha avó era uma mulher sábia.~My grandmother was a wise woman.
55~Foi sábio esperar.~It was wise to wait.
`);
add("6",`
56~Posso pegar seu marca-texto amarelo emprestado?~Can I borrow your yellow highlighter?
57~O marca-texto verde é da professora.~The green highlighter is the teacher's.
58~Guardei o contrato no fichário.~I {put|kept|put away} the contract in the binder.
59~O fichário azul é seu?~Is the blue binder yours?
60~Vou comprar um fichário para o curso.~{I am going to|I will} buy a binder for the course.
61~Ele deixou um bilhete autoadesivo no computador.~He left a sticky note on the computer.
62~O bilhete autoadesivo caiu da página.~The sticky note fell {off|from} the page.
63~O que está escrito no bilhete autoadesivo?~{What does the sticky note say|What is written on the sticky note}?
64~O professor escreveu o título no quadro branco.~The teacher wrote the title on the whiteboard.
65~Quem limpou o quadro branco?~Who cleaned the whiteboard?
66~Tem um pedaço de giz na mesa.~There is a piece of chalk on the {desk|table}.
67~Ela desenhou uma casa com giz azul.~She drew a house with blue chalk.
68~Caiu uma tachinha do mapa.~A thumbtack fell {off|from} the map.
69~De quantas tachinhas você precisa?~How many thumbtacks do you need?
70~O menino encontrou uma tachinha no tapete.~The boy found a thumbtack on the {rug|carpet}.
71~O elástico arrebentou.~The rubber band {snapped|broke}.
72~Ela usou um elástico para prender o cabelo.~She used a rubber band to {tie|tie up|tie back|hold} her hair.
73~Preciso de dois elásticos para as pastas.~I need two rubber bands for the folders.
74~A enfermeira me deu uma prancheta.~The nurse gave me a clipboard.
75~Assinei o formulário na prancheta.~I signed the form on the clipboard.
76~Você se lembra de onde deixou a prancheta?~Do you remember where you left the clipboard?
77~Como funciona este furador de papel?~How does this {hole punch|hole puncher|paper punch} work?
78~Preciso de um furador de papel para o fichário.~I need a {hole punch|hole puncher|paper punch} for the binder.
79~O furador de papel quebrou.~The {hole punch|hole puncher|paper punch} broke.
80~Coloquei os papéis no triturador.~I put the papers in the shredder.
81~Por que o triturador de papel não está funcionando?~Why is the {shredder|paper shredder} not working?
82~O arquivo fica atrás da mesa.~The {filing cabinet|file cabinet} is behind the {desk|table}.~Aqui é o móvel.
83~Quem abriu o arquivo?~Who opened the {filing cabinet|file cabinet}?~Aqui é o móvel.
84~A pasta vermelha não está no arquivo.~The red folder is not in the {filing cabinet|file cabinet}.~Aqui é o móvel.
85~Esta caneta ainda tem tinta?~Does this pen still have ink?
86~A impressora precisa de mais tinta preta.~The printer needs more black ink.
87~Perdi meu marcador de página.~I lost my bookmark.
88~Ela usou o ingresso como marcador de página.~She used the ticket as a bookmark.
89~Fiz um marcador de página para você.~I made a bookmark for you.
90~Esqueci meu livro didático em casa.~I {left|forgot} my textbook at home.
91~Este é o livro didático que usamos na escola.~This is the textbook we use at school.
92~Anotei o preço no bloco de notas.~I wrote down the price {in|on} {my|the} notepad.
93~Posso pegar seu bloco de notas emprestado?~Can I borrow your notepad?
94~Onde está o bloco de notas que você comprou?~Where is the notepad you bought?
95~O despertador não tocou hoje.~The alarm clock did not {go off|ring} today.
96~Preciso de um despertador novo.~I need a new alarm clock.
97~Meu despertador está atrasado cinco minutos.~My alarm clock is five minutes {slow|behind}.
98~O professor usou um cronômetro no teste.~The teacher used a stopwatch {for|in|during} the test.
99~Quando devo parar o cronômetro?~When should I stop the stopwatch?
100~Esqueci de ligar o cronômetro.~I forgot to {start|turn on} the stopwatch.
101~A ampulheta ficava na estante do meu avô.~The hourglass {used to be|was} on my grandfather's {bookshelf|shelf|bookcase}.
102~De quem é esta ampulheta?~Whose hourglass is this?
103~Precisamos de um escâner para o escritório?~Do we need a scanner for the office?
104~Usamos um escâner para as fotos antigas.~We {used|use} a scanner for the old pictures.
105~O escâner não funciona há três dias.~The scanner {has not worked|has not been working} {for|in} three days.
106~Minha webcam parou de funcionar.~My webcam stopped working.
107~Você consegue me ver pela webcam?~Can you see me {on|through} the webcam?
108~O roteador está perto da janela.~The router is near the window.
109~Quem desligou o roteador?~Who turned off the router?
110~Compramos um roteador novo para o escritório.~We bought a new router for the office.
111~Eu leio no tablet todos os dias.~I read on {my|the} tablet every day.
112~Você já usou um tablet para desenhar?~{Have you used|Have you already used|Did you ever use} a tablet {to draw|for drawing}?
113~Ela me mostrou a foto no tablet.~She showed me the picture on {her|the} tablet.
114~A antena caiu quando a tempestade começou.~The antenna {fell|fell down|fell off} when the storm started.
115~Tem uma antena no telhado.~There is an antenna on the roof.
116~O controle remoto caiu atrás do sofá.~The {remote control|remote} fell behind the sofa.
117~Você viu o controle remoto da televisão?~{Did you see|Have you seen} {the remote control for the television|the remote control of the television|the television remote control|the television remote}?
118~O arquivo está no pen drive.~The file is {on|in} the {flash drive|pen drive|USB drive}.
119~Perdi o pen drive que você me deu.~I lost the {flash drive|pen drive|USB drive} {|that }you gave me.
120~Você trouxe o pen drive para a reunião?~Did you bring the {flash drive|pen drive|USB drive} to the meeting?~~@meeting
`);
add("6",`
121~Quanto você precisa devolver?~How much do you need to pay back?~É dinheiro emprestado.
122~Eles precisam devolver tudo o que pegaram emprestado.~They need to pay back everything they borrowed.~Use pay back.
123~Ainda tenho que devolver metade.~I still have to pay back half.~É a metade do que recebi emprestado.
124~Quero juntar dinheiro para comprar um carro.~I want to {save up for a car|save up to buy a car|save up money to buy a car|save up money for a car}.
125~Quanto precisamos juntar?~How much do we need to save up?
126~Ela começou a juntar dinheiro para uma bicicleta.~She started to {save up for a bike|save up money for a bike|save up to buy a bike|save up money to buy a bike}.
127~Quis fugir quando vi o cachorro.~I wanted to run away when I saw the dog.
128~Por que o gato tentou fugir?~Why did the cat try to run away?
129~Não consigo pegar no sono cedo.~I cannot fall asleep early.
130~Preciso de um quarto silencioso para pegar no sono.~I need a quiet room to fall asleep.
131~Quanto tempo você leva para pegar no sono?~How long {does it take you|do you take} to fall asleep?
132~Pode esperar um minuto?~Can you hold on {for a minute|a minute}?
133~Ela me pediu para esperar um pouco.~She asked me to hold on {for a bit|a bit|for a while|a little|for a little while}.
134~Você consegue esperar mais um minuto?~Can you hold on {for another minute|another minute|for one more minute|one more minute}?
135~Ele adora se exibir.~He loves to show off.
136~Não precisa se exibir para seus amigos.~You do not need to show off {in front of|to|for} your friends.
137~Por que você quer se exibir?~Why do you want to show off?
138~Ela me pediu que me virasse.~She asked me to turn around.
139~Você pode se virar por um momento?~Can you turn around {for a moment|a moment|for a second}?
140~Quem vai arrumar a cozinha?~{Who is going to|Who will} {clean up|tidy up|clean} the kitchen?
141~Vamos arrumar a sala depois da reunião.~{We are going to|We will|Let us} {clean up|tidy up|clean} the room after the meeting.~~@meeting
142~As crianças ajudaram a arrumar tudo.~The kids {helped clean up|helped to clean up|helped tidy up|helped to tidy up} everything.
143~Eu sempre confundo os nomes deles.~I always {mix up their names|mix their names up|confuse their names}.
144~Não quero confundir os arquivos.~I do not want to {mix up the files|mix the files up|confuse the files}.
145~Como você consegue confundir essas duas cores?~{How do you manage to|How can you} {mix up these two colors|mix these two colors up|confuse these two colors}?
146~Meus sapatos se desgastam depressa.~My shoes wear out fast.
147~Por que estes pneus se desgastam tão rápido?~Why do these tires wear out so fast?
148~Os joelhos da calça jeans se gastam primeiro.~The knees of {my|the} jeans wear out first.
149~Vamos acabar com todo o papel?~{Are we going to|Will we} use up all the paper?
150~Não quero gastar toda a tinta.~I do not want to use up all the {ink|paint}.
151~Você usou todo o leite?~Did you use up all the milk?
152~Eles tiveram de se apressar.~They had to hurry up.
153~Por que tenho que me apressar?~Why do I have to hurry up?
154~O gerente pediu que nos apressássemos.~The manager asked us to hurry up.
155~Você pode diminuir a velocidade perto da escola?~Can you {slow down|reduce your speed} near the school?
156~O motorista começou a reduzir a velocidade.~The driver started to {slow down|reduce speed|reduce his speed}.
157~Precisamos ir mais devagar na chuva.~We need to {slow down|go slower|go more slowly} in the rain.
158~Eles queriam se estabelecer em uma vila pequena.~They wanted to settle down in a small village.
159~Onde você quer criar raízes?~Where do you want to settle down?
160~As crianças começaram a sossegar.~The kids started to {settle down|calm down}.
161~Quando os dois se separaram?~When did {they|the two of them} {split up|separate|break up}?
162~Os pais dele se separaram no ano passado.~His parents {split up|separated|broke up} last year.
163~Os dois vão se separar?~{Are they|Are the two of them} going to {split up|separate|break up}?
164~Posso ligar de volta mais tarde?~Can I call back later?
165~Ele se esqueceu de ligar de volta.~He forgot to call back.
166~A que horas devo ligar de volta?~What time should I call back?
167~Você pode encher estes balões?~Can you {blow up these balloons|blow these balloons up|inflate these balloons|fill these balloons}?
168~Vou encher o balão vermelho primeiro.~{I am going to|I will} {blow up the red balloon|blow the red balloon up|inflate the red balloon} first.
169~É difícil encher esse balão?~Is it hard to {blow up that balloon|blow that balloon up|inflate that balloon|blow up this balloon|blow this balloon up}?
170~Vamos partir antes do nascer do sol.~{We are going to|We will|Let us} set off before sunrise.
171~A que horas vocês partiram?~What time did you set off?
172~Partimos juntos ontem de manhã.~We set off together yesterday morning.
173~Quem vai assumir a empresa?~{Who is going to|Who will} take over the company?
174~Ela vai assumir a equipe?~{Is she going to|Will she} take over the team?
175~Meu irmão quer assumir a loja da família.~My brother wants to take over the family store.
176~Dizem que puxei à minha mãe.~They say I take after my mother.
177~A quem você puxou?~{Who|Whom} do you take after?
178~Os dois filhos puxaram ao pai.~{Both|The two} {sons|children} {take|took} after their father.
179~Não quero ficar para trás no curso.~I do not want to fall behind {in|on} the course.
180~É fácil ficar para trás quando se falta às aulas.~It is easy to fall behind when you {miss|skip} classes.
181~Comecei a ficar para trás no trabalho.~I started to fall behind at work.
182~Preciso fazer uma cópia de segurança dos arquivos.~I need to {back up the files|back the files up|make a backup of the files}.
183~Com que frequência você faz cópias de segurança das fotos?~How often do you {back up your pictures|back your pictures up|back up the pictures|make backups of your pictures}?
184~O motorista precisou dar ré.~The driver had to {back up|reverse}.
185~Ela não queria decepcionar os pais.~She did not want to {let down|disappoint} her parents.
186~Não quero decepcionar a equipe.~I do not want to {let down|disappoint} the team.
187~Você acha que isso vai se realizar?~Do you think {|that }{this|that|it} {is going to|will} come true?
188~Quero que tudo isso se realize.~I want {all of this|all this|all of that|all that} to come true.
189~Uma história dessas pode se tornar realidade?~Can a story like {that|this} {come true|become reality|become true}?
190~Por quanto tempo a reunião deve continuar?~How long should the meeting {go on|continue|last}?~~@meeting
191~Não posso continuar assim.~I cannot {go on|continue|carry on} like this.
192~O jogo deve continuar?~Should the game {go on|continue}?
`);
add("7",`
1~Esta prateleira é maior que a mesa.~This shelf is bigger than the table.
2~O livro que você quer está na prateleira de cima.~The book you want is on the top shelf.
3~A primeira gaveta está vazia.~The {first|top} drawer is empty.
4~Quem deixou a gaveta aberta?~Who left the drawer open?
5~A gaveta de baixo é maior que as outras.~The bottom drawer is bigger than the others.
6~A luminária nova fica perto da cama.~The new lamp is near the bed.
7~Você pode abrir as cortinas?~Can you open the curtains?
8~O travesseiro está debaixo da cama.~The pillow is under the bed.
9~Preciso de outro travesseiro.~I need another pillow.
10~Você costuma dormir com dois travesseiros?~Do you usually sleep with two pillows?
11~Esta toalha é maior que a minha.~This towel is bigger than mine.
12~Qual é o tamanho do seu sapato?~{What is your shoe size|What size is your shoe|What is the size of your shoe}?
13~Vocês têm esta jaqueta em um tamanho maior?~Do you have this jacket in a larger size?
14~Eles pagaram o aluguel em dinheiro?~Did they pay the rent in cash?
15~O caixa só aceita dinheiro.~The cashier {only takes|only accepts|takes only|accepts only} cash.
16~Eu gostaria de experimentar esta jaqueta.~I would like to try on this jacket.
17~Onde posso experimentar estes sapatos?~Where can I try on these shoes?
18~Você quer experimentar a saia antes de comprar?~Do you want to try on the skirt {before you buy it|before buying it|before you buy|before buying}?
`);
add("7",`
19~A não ser que chova, nós vamos ao parque.~{We will go to the park unless it rains|We are going to go to the park unless it rains|We are going to the park unless it rains|Unless it rains, we will go to the park|Unless it rains, we are going to go to the park|Unless it rains, we are going to the park}.
20~Eu não vou sair a não ser que você venha comigo.~I {will not go out|am not going to go out|am not going out} unless you come with me.
21~Você vai perder o ônibus a não ser que saia agora.~You {will|are going to} miss the bus unless you leave now.
22~Meu irmão gosta de café, ao passo que eu gosto de chá.~My brother likes coffee, {whereas|while} I like tea.
23~Ela mora na cidade, ao passo que os pais dela moram numa fazenda.~She lives in the city, {whereas|while} her parents live on a farm.
24~Este quarto é grande, ao passo que o outro é pequeno.~This room is big, {whereas|while} the other one is small.
25~Além de inglês, ela estuda música.~{Besides|In addition to} English, she {studies|is studying} music.
26~O que você gosta de fazer além de ler?~What do you like to do {besides|apart from|in addition to} reading?
27~A casa é pequena e, além disso, é cara.~The house is small and, {moreover|besides|furthermore|in addition}, it is expensive.
28~Está tarde e, além disso, estamos cansados.~It is late and, {moreover|besides|furthermore|in addition}, we are tired.
29~Ele veio apesar do frio.~He came despite the cold.
30~Ele trabalhou apesar da dor de cabeça.~He worked {despite|in spite of} {the|his|a} headache.
31~Nenhum dos dois quer sair hoje.~{Neither of them|Neither one of them|Neither of the two} {wants|want} to go out today.
32~Nenhuma das duas respostas está certa.~{Neither answer is|Neither of the answers is|Neither of the two answers is|Neither of the answers are} {right|correct}.
33~Você pode vir em qualquer um dos dois dias.~You can come {either day|on either day|on either of the two days}.
34~Qualquer um dos dois ônibus vai para a estação.~{Either bus goes|Either of the buses goes|Either of the two buses goes|Either one of the buses goes} to the station.
35~Coloque a cadeira contra a parede.~Put the chair against the wall.
36~Nós vamos jogar contra o time deles.~{We are going to|We will} play against their team.
37~Eu trabalho todos os dias, exceto no domingo.~I work every day {except|except on} {Sunday|Sundays}.
38~Todos vieram, menos o meu primo.~Everyone came except my cousin.
39~A padaria fica do outro lado da rua.~The bakery is {across the street|on the other side of the street}.
40~O parque é do outro lado da ponte.~The park is across the bridge.
41~Minha escola fica do outro lado do rio.~My school is {across|on the other side of} the river.
42~Há casas ao longo do rio.~There are houses along the river.
43~Há muitas árvores ao longo da estrada.~There are many trees along the road.
44~O quadro está acima da cama.~The {picture|painting} is {above|over} the bed.
45~A luz acima da mesa é muito forte.~The light {above|over} the table is very {strong|bright}.
46~Meu quarto fica abaixo da cozinha.~My room is below the kitchen.
47~Escreva o seu nome abaixo da pergunta.~Write your name below the question.
48~Nosso apartamento fica abaixo do apartamento deles.~Our apartment is below their apartment.
49~O telefone está dentro da minha bolsa.~The phone is inside my bag.
50~Sente ao lado do seu irmão.~{Sit|Sit down} beside your brother.
51~A luminária está ao lado da cama.~The lamp is beside the bed.
52~Não fale durante o filme.~Do not talk during the movie.
53~Eu não sei se vou ou não.~I do not know whether {I will go|I am going|I am going to go} or not.
54~Ela perguntou se a loja estava aberta.~She asked whether the store was open.
55~A casa é grande. No entanto, é muito fria.~The house is big. However, it is very cold.
56~Eu quero ir. No entanto, estou doente.~I want to go. However, I am sick.
57~Eu vou com você aonde quer que você vá.~{I will go|I am going to go|I am going|I go} with you wherever you go.
58~Meu cachorro vai aonde quer que eu vá.~My dog goes wherever I go.
59~Aonde quer que ela vá, ela leva um livro.~Wherever she goes, she {takes|carries|brings} a book.
`);
add("7",`
60~O burro está perto do portão.~The donkey is near the gate.
61~Meu avô tem um burro velho.~My grandfather has an old donkey.
62~Este burro não quer andar.~This donkey does not want to walk.
63~A menina quer montar o pônei.~The girl wants to ride the pony.
64~O pônei branco é muito calmo.~The white pony is very calm.
65~O bezerro está perto da mãe.~The calf is near {its|his|her|the} mother.
66~Aquele bezerro é muito pequeno.~That calf is very small.
67~O hipopótamo está dormindo no rio.~The {hippo|hippopotamus} is sleeping in the river.
68~O hipopótamo é muito grande.~The {hippo|hippopotamus} is very big.
69~O rinoceronte é muito pesado.~The {rhino|rhinoceros} is very heavy.
70~Vimos dois rinocerontes no zoológico.~We saw two {rhinos|rhinoceroses} {at|in} the zoo.
71~O bebê panda está comendo.~The baby panda is eating.
72~Minha irmã quer ver um panda.~My sister wants to see a panda.
73~O coala está dormindo na árvore.~The koala is sleeping in the tree.
74~Os coalas dormem muito.~{Koalas|The koalas} sleep a lot.
75~O bicho-preguiça está dormindo.~The sloth is sleeping.
76~Há um bicho-preguiça naquela árvore.~There is a sloth in that tree.
77~Às vezes eu me sinto como um bicho-preguiça.~{Sometimes I feel|I sometimes feel} like a sloth.
78~O gorila é muito forte.~The gorilla is very strong.
79~Aquele gorila está olhando para nós.~That gorilla is looking at us.
80~O chimpanzé é quase como uma pessoa.~The {chimpanzee|chimp} is almost like a person.
81~O chimpanzé pegou a banana.~The {chimpanzee|chimp} {took|grabbed|picked up} the banana.
82~O leopardo subiu na árvore.~The leopard climbed the tree.
83~O leopardo corre muito rápido.~The leopard runs very fast.
84~O guepardo é mais rápido que o leopardo.~The cheetah is faster than the leopard.
85~Ele corre como um guepardo.~He runs like a cheetah.
86~A hiena está com fome.~The hyena is hungry.
87~Ouvimos uma hiena à noite.~We heard a hyena at night.
88~Há um guaxinim no nosso jardim.~There is a raccoon in our garden.
89~O guaxinim abriu o lixo.~The raccoon opened the {trash|trash can|bin}.
90~O gambá tem um cheiro muito forte.~The skunk has a very strong smell.
91~Não toque naquele gambá.~Do not touch that skunk.
92~O castor vive perto do rio.~The beaver lives near the river.
93~O castor tem dentes grandes.~The beaver has big teeth.
94~Você sabe o que um castor come?~Do you know what a beaver eats?
95~A lontra está nadando no rio.~The otter is swimming in the river.
96~As lontras gostam de brincar.~{Otters|The otters} like to play.
97~A foca está dentro da água.~The seal is {in|inside} the water.
98~A foca come muito peixe.~The seal eats a lot of fish.
99~Você consegue ver a foca na água?~Can you see the seal in the water?
100~A morsa tem dentes longos.~The walrus has long teeth.
101~A morsa é maior que a foca.~The walrus is bigger than the seal.
102~O alce é um animal muito grande.~The moose is a very big animal.
103~Vimos um alce perto da estrada.~We saw a moose near the road.
104~A rena vive em lugares frios.~{The reindeer lives|Reindeer live} in cold places.
105~Meu filho desenhou uma rena.~My son drew a reindeer.
106~Há muitos búfalos nesta fazenda.~There are many {buffalo|buffaloes|buffalos} on this farm.
107~O búfalo está bebendo água.~The buffalo is drinking water.
108~A lhama vive no Peru.~The llama lives in Peru.
109~Tirei uma foto com uma lhama.~I took a picture with a llama.
110~O ouriço é muito pequeno.~The hedgehog is very small.
111~Encontramos um ouriço no jardim.~We found a hedgehog in the garden.
112~Os morcegos dormem durante o dia.~{Bats|The bats} sleep during the day.
113~Há um morcego dentro do quarto.~There is a bat inside the bedroom.
114~Vimos um morcego perto da casa.~We saw a bat near the house.
`);
add("7",`
115~Cinquenta por cento dos alunos estudam à noite.~Fifty {percent|per cent} {of the students|of students} study at night.
116~O preço está dez por cento mais alto.~The price is ten {percent|per cent} higher.
117~Qual é o preço total?~What is the total price?
118~O total está certo.~The total is {right|correct}.
119~Precisamos saber o total.~We need to know the total.
120~Essa soma está errada.~{That|This} sum is wrong.
121~É uma soma pequena para uma empresa grande.~It is a small sum for a big company.
122~A massa da Terra é muito grande.~The mass of the Earth is very big.
123~Há uma grande massa de água perto daqui.~There is a large mass of water near here.
124~Compramos uma grande quantidade de água.~We bought a large {quantity|amount} of water.
125~A quantidade não é o mais importante.~{Quantity|Amount|The quantity|The amount} is not the most important thing.
126~Que quantidade você precisa?~What {quantity|amount} do you need?
127~A mesa tem dois metros de comprimento.~The table is two {meters|metres} long.
128~Eu tenho um metro e setenta.~I am {one meter seventy|one metre seventy|one meter seventy tall|one metre seventy tall}.
129~Minha casa fica a dez metros da escola.~My house is ten {meters|metres} {from|away from} the school.
130~A estação fica a uma milha daqui.~The station is {a|one} mile {from here|away from here}.
131~Ele corre três milhas todos os dias.~He runs three miles every day.
132~Quero dez gramas de queijo.~I want ten grams of cheese.
133~Este pão tem cinquenta gramas.~This bread {weighs|is} fifty grams.
134~Só preciso de um grama de sal.~I {only|just} need {one|a} gram of salt.
135~Um quilograma de açúcar não é muito caro.~{One|A} {kilogram|kilo} of sugar is not very expensive.
136~Minha mala pesa um quilograma a mais.~My suitcase weighs {one more kilogram|one kilogram more|a kilogram more|one kilo more|a kilo more|one more kilo}.
137~O bebê pesa três quilogramas.~The baby weighs three {kilograms|kilos}.
138~Há um litro de leite na geladeira.~There is a {liter|litre} of milk in the fridge.
139~Eu bebo dois litros de água por dia.~I drink two {liters|litres} of water {a day|per day|every day}.
140~Um galão é maior que um litro.~A gallon is bigger than a {liter|litre}.
141~Eles compraram um galão de água.~They bought a gallon of water.
142~Qual é a largura da porta?~{What is the width of the door|How wide is the door}?
143~A largura da mesa é de um metro.~{The width of the table is|The table's width is} {one|a} {meter|metre}.
144~Eu não sei a largura deste quarto.~I do not know {the width of this room|how wide this room is}.
145~Há uma pilha de livros na mesa.~There is a {pile|stack} of books on the table.
146~Há uma pilha de roupas na cama.~There is a pile of clothes on the bed.
147~Comprei um cacho de bananas.~I bought a bunch of bananas.
148~Ela me deu um punhado de flores.~She gave me a {bunch|handful} of flowers.
149~Fiquei em casa o dia inteiro.~I stayed at home the entire day.
150~A família inteira veio para o jantar.~The entire family came {for|to} dinner.
151~O elefante é enorme.~The elephant is {enormous|huge}.
152~Eles moram numa casa enorme.~They live in {an enormous|a huge} house.
153~Temos um problema enorme.~We have {an enormous|a huge} problem.
154~Há um leve problema com o carro.~There is a {slight|minor} problem with the car.
155~Estou com uma leve dor de cabeça.~I have a {slight|mild} headache.
156~É um trabalho considerável.~It is {a considerable job|considerable work}.
157~Houve uma mudança considerável na cidade.~There was a considerable change in the city.
158~Ela esperou um tempo considerável.~She waited {|for }a considerable {time|amount of time}.
159~Podemos ver uma cidade distante.~We can see a distant city.
160~Ele vem de um país distante.~He comes from a distant country.
161~A lua é visível hoje.~The moon is visible today.
162~O problema não é visível.~The problem is not visible.
163~Meu chefe é muito flexível.~My boss is very flexible.
164~Esta cadeira é muito flexível.~This chair is very flexible.
165~A mesa é sólida.~The table is solid.
166~Esta cadeira é muito sólida.~This chair is very solid.
167~Esta parede não parece sólida.~This wall does not {look|seem} solid.
168~A água é um líquido.~Water is a liquid.
169~Não coloque líquido perto do computador.~Do not put {liquid|liquids} near the computer.
170~Os ônibus são frequentes aqui.~{Buses|The buses} are frequent here.
171~Ele faz visitas frequentes à mãe.~He {makes|pays} frequent visits to his mother.
172~A chuva é frequente em junho.~{Rain|The rain} is frequent in June.
173~Meu cachorro é muito esperto.~My dog is very {smart|clever}.
`);
add("8",`
1~Vamos acampar no próximo fim de semana.~{We are going to camp|We are going to go camping|We are going camping|We will camp|We will go camping|Let us camp|Let us go camping} next weekend.
2~Ele vai fazer um piquenique no parque.~{He is going to|He will} have a picnic {in|at} the park.
3~Você precisa de protetor solar hoje.~You need sunscreen today.
4~Ela nunca esquece o protetor solar.~She never forgets {the |her |}sunscreen.
5~Eu estou com pressa hoje.~I am in a hurry today.
6~Eu visito meus avós com frequência.~{I often visit my grandparents|I visit my grandparents often|I frequently visit my grandparents|I visit my grandparents frequently}.
7~Você cozinha com frequência?~{Do you cook often|Do you often cook|Do you cook frequently|Do you frequently cook}?
8~Eu estive lá uma vez.~I {was|have been} there {once|one time}.
9~Ele come carne uma vez por semana.~He eats meat {once a week|once per week|one time a week}.
10~Eu quase não conheço essa pessoa.~I {hardly|barely} know {this|that} person.
11~Ela quase não dormiu ontem.~She {hardly|barely} slept yesterday.
12~Recentemente, ele começou um novo emprego.~{He recently started a new job|Recently, he started a new job|He started a new job recently|He has recently started a new job}.
13~Eles se mudaram para cá recentemente.~{They moved here recently|They recently moved here|They have recently moved here|Recently, they moved here}.
14~Eu raramente vejo televisão.~I rarely watch television.
15~Ela raramente chega atrasada.~She rarely arrives late.
16~Está ficando frio aos poucos.~{It is gradually getting cold|It is gradually getting colder|It is getting cold gradually|It is getting cold little by little|Little by little, it is getting cold}.
17~Ele está melhorando aos poucos.~{He is gradually getting better|He is getting better gradually|He is getting better little by little|Little by little, he is getting better}.
18~Aos poucos, ela aprendeu a cozinhar.~{Gradually|Little by little}, she learned {to|how to} cook.
19~De vez em quando nós saímos para jantar.~{We occasionally go out|Occasionally, we go out|From time to time, we go out|Once in a while, we go out} {for|to} dinner.
20~Eu bebo café de vez em quando.~{I occasionally drink coffee|I drink coffee occasionally|I drink coffee from time to time|I drink coffee once in a while}.
21~Hoje em dia, muitas pessoas trabalham em casa.~Nowadays, many people work {at|from} home.
22~Todo mundo tem um celular hoje em dia.~Everyone has a phone nowadays.
23~Finalmente chegamos em casa.~{We finally|Finally, we} {arrived|got} home.
24~Ele finalmente terminou o trabalho.~{He finally|Finally, he} finished {the|his} {work|job}.
25~Ela aprende muito rapidamente.~She learns very quickly.
26~Venha rapidamente, por favor.~Come quickly, please.
27~O filme é bastante longo.~The movie is {quite|pretty} long.
28~Estou bastante cansado hoje.~I am {quite|pretty} tired today.
29~Este quarto é um tanto pequeno.~This room is {rather|quite|somewhat} small.
30~A prova foi um tanto difícil.~The test was {rather|quite|somewhat} difficult.
31~Eu esqueci completamente o nome dele.~{I completely forgot his name|I forgot his name completely|I have completely forgotten his name}.
32~A garrafa está completamente vazia.~The bottle is completely empty.
33~Nenhum dos meus amigos mora aqui.~None of my friends {live|lives} here.
34~Eu não tenho onde ficar.~{I have nowhere to stay|I do not have anywhere to stay}.
35~Ele não tem para onde ir.~{He has nowhere to go|He does not have anywhere to go}.
36~As duas respostas são igualmente boas.~{The two answers|Both answers} are equally good.
37~Estamos igualmente felizes.~We are equally happy.
38~Em parte, você está certo.~{You are partly right|Partly, you are right|You are partly correct}.
39~A loja está fechada, em parte por causa da chuva.~The store is closed, {partly|in part} because of the rain.
40~Nós fazemos uma festa semanal.~We {have|throw} a weekly party.
41~Ela faz uma visita semanal à avó.~She {makes|pays} a weekly visit to her grandmother.
`);
add("8",`
42~Meu tio tem uma minivan azul.~My uncle has a blue minivan.
43~Nós viajamos numa minivan.~We {traveled|travel} in a minivan.
44~A caminhonete está na rua.~The {pickup truck|pickup} is on the street.
45~Ele comprou uma picape nova.~He bought a new {pickup truck|pickup}.
46~Aquele conversível é muito bonito.~That convertible is very beautiful.
47~Eu quero dirigir um conversível.~I want to drive a convertible.
48~Uma limusine parou na nossa rua.~A {limousine|limo} stopped {on|in} our street.
49~Você já andou de limusine?~{Did you ever ride in|Have you ever ridden in|Have you ever been in} a {limousine|limo}?
50~O caminhão de bombeiros é vermelho.~The {fire truck|fire engine} is red.
51~O caminhão de bombeiros chegou rapidamente.~The {fire truck|fire engine} arrived quickly.
52~O caminhão de lixo passa hoje.~The garbage truck {comes|is coming|comes by|passes by} today.
53~Eu ouvi o caminhão de lixo.~I heard the garbage truck.
54~Precisamos chamar um guincho.~We need to call a tow truck.
55~O guincho levou o carro.~The tow truck {took|took away} the car.
56~O trator de esteira está derrubando a casa.~The bulldozer is {knocking down|tearing down|demolishing} the house.
57~Eles usam um trator de esteira.~They use a bulldozer.
58~A escavadeira está abrindo um buraco.~The excavator is {digging|making|opening} a hole.
59~A escavadeira é muito grande.~The excavator is very big.
60~Ele sabe usar uma empilhadeira.~He knows how to use a forklift.
61~A empilhadeira está levando as caixas.~The forklift is {carrying|taking|moving} the boxes.
62~Meu filho ganhou um triciclo.~My son got a tricycle.
63~O triciclo do bebê é amarelo.~The baby's tricycle is yellow.
64~Ela vai para o trabalho de motinha.~{She goes to work by moped|She goes to work on a moped|She goes to work on her moped|She rides a moped to work}.
65~A motinha dele é velha.~His moped is old.
66~Coloque as frutas no carrinho de compras.~Put the {fruit|fruits} in the shopping {cart|trolley}.
67~O carrinho de compras é grande.~The shopping {cart|trolley} is big.
68~O trenó é vermelho.~The {sleigh|sled|sledge} is red.
69~Dois cavalos puxam o trenó.~Two horses pull the {sleigh|sled|sledge}.
70~Eles andaram de moto de neve.~They {rode|rode on} a snowmobile.
71~A moto de neve é muito rápida.~The snowmobile is very fast.
72~Vamos andar de caiaque no rio.~{We are going to|We will|Let us} {kayak|go kayaking} {on|in} the river.
73~Meu caiaque é vermelho.~My kayak is red.
74~O iate está no porto.~The yacht is in the {harbor|harbour|port|marina}.
75~Aquele homem rico tem um iate.~That rich man has a yacht.
76~Há um barco a remo no rio.~There is a {rowboat|rowing boat|row boat} {on|in} the river.
77~O barco a remo é pequeno.~The {rowboat|rowing boat|row boat} is small.
78~Ele perdeu um remo na água.~He lost an oar in the water.
79~Pegue o remo com as duas mãos.~{Take|Grab|Hold} the oar with {both|two} hands.
80~O navio tem muitos botes salva-vidas.~The ship has many {lifeboats|life boats}.
81~Entre no bote salva-vidas.~{Get into|Get on|Enter} the lifeboat.
82~Use o colete salva-vidas.~{Wear|Use|Put on} the {life jacket|lifejacket|life vest}.
83~Onde está o meu colete salva-vidas?~Where is my {life jacket|lifejacket|life vest}?
84~Nunca entre no barco sem um colete salva-vidas.~Never {get in|get on|enter} the boat without a {life jacket|lifejacket|life vest}.
85~O avião vai sair agora.~The airplane {is going to leave|is leaving|will leave} now.
86~Eu dormi no avião.~I slept {on|in} the airplane.
87~Vimos um balão de ar quente no céu.~We saw a hot air balloon in the sky.
88~Ela quer andar de balão.~She wants to {ride in|go up in|fly in|ride} a {hot air balloon|balloon}.
89~A nave espacial vai para a lua.~The spaceship {is going|goes} to the moon.
90~O menino desenhou uma nave espacial.~The boy drew a spaceship.
91~O avião está na pista.~The airplane is on the runway.
92~A pista é muito longa.~The runway is very long.
`);
add("8",`
93~Vão me nomear gerente na semana que vem.~{They are going to|They will} appoint me {manager|as manager} next week.
94~Precisamos recrutar novos jogadores para o time.~We need to recruit new players for the team.
95~A escola quer recrutar mais professores.~The school wants to recruit more teachers.
96~Você precisa entregar o relatório até sexta.~You need to {submit|hand in|turn in} the report by Friday.
97~Vou entregar meu trabalho hoje à noite.~{I will|I am going to} {submit|hand in|turn in} my {work|assignment|paper} tonight.
98~Você acha que eu vou me qualificar para a vaga?~Do you think {|that }I {will|am going to} qualify for the {job|position}?
99~Ela quer se qualificar como enfermeira.~She wants to qualify as a nurse.
100~O professor vai passar uma tarefa para cada aluno.~The teacher {is going to|will} {assign a task to each student|assign each student a task|give each student a task|give a task to each student}.
101~Quem vai distribuir as tarefas amanhã?~Who {is going to|will} {assign|distribute|hand out} the tasks tomorrow?
102~Eles vão me dar um quarto perto do seu.~{They will|They are going to} {assign|give} me a room near yours.
103~O professor vai dispensar a turma mais cedo hoje.~The teacher {is going to|will} dismiss the class {early|earlier} today.
104~Por que vão demitir aquele motorista?~Why {are they going to|will they} {dismiss|fire|sack} that driver?
105~Meu primo trabalha como consultor.~My cousin works as a consultant.
106~Vamos contratar uma consultora no mês que vem.~{We are going to|We will|Let us} hire a consultant next month.
107~Meu pai precisa ver um especialista do coração.~My father needs to see a heart specialist.
108~Ela é especialista em plantas.~She is {a plant specialist|a specialist in plants}.
109~Sou estagiário neste hospital.~I am {a trainee|an intern} {at|in} this hospital.
110~A estagiária começa na segunda.~The {trainee|intern} starts on Monday.
111~Ela conseguiu um estágio em um jornal.~She got an internship {at|in} a newspaper.
112~O trabalho em equipe é muito importante.~Teamwork is very important.
113~Vocês precisam melhorar o trabalho em equipe.~You need to improve {your|the} teamwork.
114~A reunião de amanhã tem uma pauta longa.~{Tomorrow's meeting|The meeting tomorrow} has a long agenda.
115~Meu irmão vai começar um empreendimento novo.~My brother {is going to|will} start a new {venture|enterprise|business}.
116~Este empreendimento pode ser perigoso.~This {venture|enterprise|business} {can|may|could} be dangerous.
117~Eles têm uma pequena empresa de família.~They have a small family {enterprise|business|company}.
118~Não é fácil administrar um empreendimento grande.~It is not easy to manage a large {enterprise|venture|business}.
119~Fale com o seu supervisor antes de sair.~Talk to your supervisor {before you leave|before leaving}.
120~A supervisora vai chegar às nove.~The supervisor {is going to|will} arrive at nine.
121~Tenho um aviso importante para vocês.~I have an important {announcement|notice} for you.
122~Você ouviu o anúncio no aeroporto?~Did you hear the announcement at the airport?
123~O gerente vai fazer um aviso hoje à tarde.~The manager {will|is going to} make an announcement this afternoon.
124~Vi um anúncio no jornal.~I saw {an advertisement|an ad|an advert} in the newspaper.
125~Aquele anúncio de carro é muito engraçado.~That car {advertisement|ad|advert} is very funny.
126~Queremos anunciar nossa casa no jornal.~We want to advertise our house in the newspaper.
127~Eles vão fornecer comida para a festa.~They {are going to|will} {supply|provide} food for the party.
128~A escola tem um bom estoque de livros.~The school has a good {supply|stock} of books.
129~O que eles fabricam ali?~What do they manufacture there?
130~Minha cidade fabrica muitos sapatos.~My city manufactures a lot of shoes.
131~Vou fazer hora extra hoje.~{I am going to|I will} {work|do} overtime today.
132~Você recebe por hora extra?~{Do you get paid for overtime|Do you get paid overtime|Are you paid for overtime}?
133~A freelancer vai enviar as fotos na sexta.~The freelancer {will|is going to} send the pictures on Friday.
134~Vou tirar um dia de folga na semana que vem.~{I am going to|I will} {take|have} a day off next week.
135~Amanhã é meu dia de folga.~Tomorrow is my day off.
136~Ele ainda está na folha de pagamento.~He is still on the payroll.
137~Quantas pessoas há na folha de pagamento?~How many people {are there|are} on the payroll?
138~Ela cuida da folha de pagamento da empresa.~She takes care of the company payroll.
139~Quem eles vão nomear?~{Who|Whom} {are they going to|will they} appoint?
140~Nosso analista está na reunião.~Our analyst is {in|at} the meeting.
141~Contratamos dois analistas novos.~We hired two new analysts.
142~Meu estágio vai terminar em julho.~My internship {is going to|will} end in July.
143~Gosto do trabalho em equipe.~I like teamwork.
144~A pauta está em cima da mesa.~The agenda is on the table.
145~O novo empreendimento é uma loja de sapatos.~The new {venture|enterprise|business} is a shoe store.
146~O anúncio da loja está na parede.~{The store's advertisement|The store's ad|The advertisement for the store|The advertisement of the store} is on the wall.
147~Precisamos anunciar o nosso trabalho.~We need to advertise our work.
148~Onde eles vão fabricar os móveis?~Where {are they going to|will they} manufacture the furniture?
149~Você é freelancer?~Are you a freelancer?
150~Conheço uma freelancer muito boa.~I know a very good freelancer.
151~Quem vai nomear o novo professor?~Who {will|is going to} appoint the new teacher?
152~Ela vai se qualificar no sábado.~She {will|is going to} qualify on Saturday.
153~Minha analista vai viajar amanhã.~My analyst {is going to travel|will travel|is traveling} tomorrow.
154~O empreendimento é do meu tio.~The {enterprise|venture|business} {is my uncle's|belongs to my uncle}.
`);
add("9",`
1~Vou fazer um estágio no verão.~{I am going to|I will} {do|have} an internship in the summer.
2~A temperatura vai subir no fim de semana.~The temperature {is going to|will} {go up|rise} on the weekend.
3~Há muita neblina na estrada esta manhã.~There is a lot of fog on the road this morning.
4~Vamos viajar no inverno.~{We are going to|We will|Let us} travel in the winter.
5~Uma folha caiu na minha cabeça.~A leaf fell on my head.
6~Aquela folha grande é muito bonita.~That big leaf is very beautiful.
7~A neve vai derreter na primavera.~The snow {will|is going to} melt in the spring.
8~A aula vai começar em dez minutos.~The class {is going to|will} begin in ten minutes.
9~Posso segurar o bebê?~Can I hold the baby?
10~Estou considerando mudar de emprego.~I am considering {changing jobs|changing my job|changing job}.
11~O hotel fornece toalhas limpas.~The hotel provides clean towels.
12~Podemos continuar a história depois do jantar?~Can we continue the story after dinner?
13~Ela quer continuar estudando no ano que vem.~She wants to continue studying next year.
14~Os cães exigem cuidado todos os dias.~{Dogs|The dogs} require care every day.
15~Esse lugar não existe mais.~{That|This} place does not exist anymore.
16~Vou preparar o jantar hoje à noite.~{I am going to|I will} prepare dinner tonight.
17~Precisamos nos preparar para a prova.~We need to {prepare|prepare ourselves} for the test.
18~Ela preparou um café para nós.~She prepared {a coffee|coffee|some coffee} for us.
19~Suponho que sim.~I suppose so.
20~Sempre comparo os preços antes de comprar.~I always compare {|the }prices {before I buy|before buying}.
21~A lua vai aparecer às sete.~The moon {is going to|will} appear at seven.
22~Precisamos reduzir o lixo em casa.~We need to reduce {trash|the trash|waste} at home.
23~Tire os sapatos antes de entrar, por favor.~Please {remove|take off} {your|the} shoes before {you come in|coming in|you enter|entering}.
24~Eles vão remover a árvore velha.~They {are going to|will} remove the old tree.
25~Você pode organizar uma reunião para amanhã?~Can you {arrange|organize|set up|schedule} a meeting for tomorrow?
26~Ela gosta de arrumar as flores na sala.~She likes to arrange the flowers in the {living room|room}.
27~Posso contar com você no sábado?~Can I {rely|count} on you on Saturday?
28~Ele é uma pessoa em quem você pode confiar.~He is {a person you can rely on|a person who you can rely on|a person that you can rely on|someone you can rely on|a person you can trust|someone you can trust}.
29~Os preços tendem a subir em dezembro.~{Prices|The prices} tend to {go up|rise} in December.
30~Eu tenho que discordar de você.~I have to disagree with you.
31~Meus pais discordam sobre quase tudo.~My parents disagree {about|on} almost everything.
32~Vou cancelar meu voo amanhã.~{I am going to|I will} cancel my flight tomorrow.
33~Essa resposta não vai satisfazer o cliente.~{That|This} answer {will not|is not going to} satisfy the customer.
34~Ele não quer ferir ninguém.~He does not want to injure anyone.
35~Quando você vai responder à minha mensagem?~When {are you going to|will you} {respond to|reply to|answer} my message?
36~Ela não respondeu à carta.~She did not {respond to|reply to|answer} the letter.
37~Segure o volante com as duas mãos.~Hold the steering wheel with {both|two} hands.
38~Ele tirou as mãos do volante.~He {took his hands off|took his hands from|removed his hands from} the steering wheel.
39~O para-brisa está muito sujo.~The {windshield|windscreen} is very dirty.
40~Uma pedra quebrou o para-brisa.~A {rock|stone} broke the {windshield|windscreen}.
41~Ligue os limpadores de para-brisa, está chovendo.~Turn on the {wipers|windshield wipers|windscreen wipers}, it is raining.
42~O limpador de para-brisa está quebrado.~The {wiper|windshield wiper|windscreen wiper} is broken.
43~O para-choque do meu carro está quebrado.~{My car's bumper|The bumper of my car} is broken.
44~Coloque as malas no porta-malas.~Put the {suitcases|bags} in the {trunk|boot}.
45~Você pode abrir o porta-malas?~Can you open the {trunk|boot}?
46~Qual é a placa do seu carro?~What is {your license plate number|your license plate|your car's license plate|your car's license plate number|the license plate number of your car}?
47~Não consigo ver a placa do caminhão.~I cannot see {the truck's license plate|the license plate of the truck|the truck's number plate}.
48~Ela pendurou uma flor no retrovisor.~She hung a flower {from|on} the rearview mirror.
49~O guidão da minha bicicleta está torto.~{The handlebars on my bike are|The handlebars of my bike are|The handlebar on my bike is|The handlebar of my bike is|My bike's handlebars are} {bent|crooked}.
50~O selim da bicicleta é muito duro.~{The bicycle saddle|The bicycle seat|The saddle of the bicycle} is very hard.
51~Há uma luz vermelha no painel.~There is a red light on the dashboard.
52~Estamos com um pneu furado.~We have a flat tire.
53~Meu pai vai trocar o pneu furado.~My father {is going to|will} change the flat tire.
54~Esta bomba de gasolina não está funcionando.~This gas pump is not working.
55~Precisamos parar no pedágio.~We need to stop at the {tollbooth|toll booth|toll}.
56~A mulher no pedágio foi muito simpática.~The woman at the {tollbooth|toll booth} was very {nice|friendly|kind}.
57~Quanto falta até o próximo pedágio?~How far is it {to|until} the next {tollbooth|toll booth|toll}?
58~Qual é o limite de velocidade aqui?~What is the speed limit here?
59~O limite de velocidade é muito baixo nesta rua.~The speed limit is very low {on|in} this street.
60~Você não viu a placa de pare?~Did you not see the stop sign?
61~Há uma placa de pare na esquina.~There is a stop sign {on|at} the corner.
62~A rua está fechada, vamos pegar um desvio.~The street is closed, {we are going to|we will|let us} take a detour.
63~O desvio levou quase uma hora.~The detour took almost an hour.
64~Eu conheço um atalho para a escola.~I know a shortcut to the school.
65~Vamos pegar o atalho pela floresta?~{Are we going to|Shall we|Will we} take the shortcut through the forest?
66~Há um buraco enorme no meio da rua.~There is a {huge|enormous} pothole in the middle of the street.
67~Vá devagar no quebra-molas.~{Slow down|Go slow|Go slowly} {at|on|for|over} the speed bump.
68~Há uma lombada na frente da escola.~There is a speed bump in front of the school.
69~O pedestre está atravessando a rua.~The pedestrian is crossing the street.
70~Vou levar o carro ao lava-rápido.~{I am going to|I will} take the car to the car wash.
71~O lava-rápido abre aos domingos?~{Does the car wash open|Is the car wash open} on Sundays?
72~Há muitos ciclistas no parque hoje.~There are many cyclists {in|at} the park today.
73~Demos carona a um caroneiro.~We gave {a ride to a hitchhiker|a hitchhiker a ride|a hitchhiker a lift}.
74~O caroneiro queria ir para o sul.~The hitchhiker wanted to go south.
75~Temos um estepe no porta-malas?~Do we have a {spare tire|spare} in the {trunk|boot}?
76~O estepe também está vazio.~The spare tire is {flat too|also flat|empty too|also empty}.
77~As plantas precisam de carbono.~{Plants|The plants} need carbon.
78~Há muito carbono no ar da cidade.~There is a lot of carbon in the city air.
79~O sistema solar é enorme.~The solar system is {huge|enormous}.
80~O fogão a gás está na cozinha.~The gas stove is in the kitchen.
81~Sinto cheiro de gás.~{I smell gas|I can smell gas}.
82~Temos que reduzir as emissões.~We have to reduce emissions.
83~A fábrica vai reduzir a emissão de carbono.~The factory {is going to|will} reduce {carbon emissions|carbon emission|the carbon emissions|the carbon emission|the emission of carbon}.
84~Esse pássaro está em risco de extinção.~{That|This} bird is {endangered|in danger of extinction|at risk of extinction}.
85~Precisamos proteger os animais em risco de extinção.~We need to protect {|the }{endangered animals|animals at risk of extinction|animals in danger of extinction}.
86~A floresta é o habitat desse macaco.~The forest is {that monkey's habitat|this monkey's habitat|the habitat of that monkey|the habitat of this monkey}.
87~O lago tem um ecossistema próprio.~The lake has its own ecosystem.
88~Eles não usam agrotóxicos na fazenda.~They do not use pesticides on the farm.
89~Este pesticida mata as abelhas.~This pesticide kills {|the }bees.
90~Todo esse lixo vai para o aterro sanitário.~All {that|this} trash {goes|is going|will go} to the landfill.
91~Há um aterro sanitário perto da cidade.~There is a landfill near the city.
92~Estes copos são reutilizáveis?~Are these {cups|glasses} reusable?
93~Será que esse modo de viver é sustentável?~{Is this way of living sustainable|Is that way of living sustainable|Is this way of life sustainable|I wonder if this way of living is sustainable|I wonder if this way of life is sustainable}?
94~O reservatório está quase vazio.~The reservoir is almost empty.
95~A água da nossa casa vem daquela represa.~{The water in our house|The water of our house|The water from our house} comes from that {reservoir|dam}.
96~A maré está subindo.~The tide is {coming in|rising|going up}.
97~Vamos caminhar na praia quando a maré estiver baixa.~{We are going to|We will|Let us} walk {on|along} the beach {at low tide|when the tide is low|when the tide is out}.
98~Precisamos acabar com o desmatamento.~We need to {stop|end|put an end to} deforestation.
99~Não jogue lixo no chão.~{Do not litter|Do not throw trash on the ground|Do not throw trash on the floor|Do not litter on the ground}.
100~Há muito lixo espalhado no parque.~There is a lot of {litter|trash} in the park.
101~Temos que poupar água.~We have to {conserve|save} water.
102~Como podemos conservar as florestas?~How can we {conserve|preserve} {the |}forests?
103~A floresta tem uma biodiversidade enorme.~The forest has {|a }{huge|enormous} biodiversity.
104~Temos que proteger a biodiversidade.~We have to protect {|the }biodiversity.
105~O que acontece quando um lugar perde biodiversidade?~What happens when a place loses biodiversity?
106~Há muitas turbinas de vento naquela colina.~There are many wind turbines on that hill.
107~A umidade está muito alta hoje.~{The humidity|Humidity} is very high today.
108~Comprei luvas novas para o inverno.~I bought new gloves for {the |}winter.
109~Eu não quero considerar essa ideia.~I do not want to consider {that|this} idea.
110~A escola fornece os livros.~The school provides the books.
111~O curso exige muito estudo.~The course requires a lot of {study|studying}.
112~O trabalho vai exigir mais tempo.~The {job|work} {will|is going to} require more time.
113~Essa palavra não existe.~{That|This} word does not exist.
114~Esses animais não existem no nosso país.~{Those|These} animals do not exist in our country.
115~Suponho que ele não venha hoje.~{I suppose he is not coming today|I suppose that he is not coming today|I suppose he will not come today|I suppose that he will not come today|I do not suppose he is coming today}.
116~O sol não vai aparecer hoje.~The sun {is not going to|will not} appear today.
117~Você precisa ajustar o volante antes de dirigir.~You need to adjust the steering wheel {before you drive|before driving}.
118~Ela ajustou o retrovisor.~She adjusted the rearview mirror.
119~Eles vão calcular o preço hoje.~They {are going to|will} calculate the price today.
120~Nada vai satisfazer aquele homem.~Nothing {will|is going to} satisfy that man.
121~Ele pode ferir o cachorro com essa pedra.~He {can|could|may|might} injure the dog with {that|this} {rock|stone}.
122~Eu toquei o volante e a buzina tocou.~I touched the steering wheel and the horn {sounded|honked|beeped|went off}.
123~O para-choque caiu na rua.~The bumper {fell off|fell} {in|on} the street.
124~Não lembro a placa do meu carro.~I do not remember {my license plate number|my license plate|my car's license plate|my car's license plate number|the license plate of my car}.
125~O retrovisor está quebrado.~The rearview mirror is broken.
126~O guidão está muito baixo.~{The handlebars are|The handlebar is} very low.
127~A sela do cavalo é nova.~{The horse's saddle|The saddle of the horse} is new.
128~O painel do carro está quente.~The car dashboard is hot.
129~A buzina não funciona.~The horn {does not work|is not working}.
130~Ela tocou a buzina para chamar o filho.~She {used|honked|sounded|blew|beeped} the horn to call her son.
131~A bomba de gasolina é vermelha.~The gas pump is red.
132~Vimos um buraco no asfalto na frente da casa.~We saw a pothole in front of the house.
133~Cuide dos pedestres quando dirigir.~{Watch out for|Watch for|Look out for|Be careful with|Be careful of} {|the }pedestrians when {you drive|driving}.
134~Um ciclista caiu perto da ponte.~A cyclist fell near the bridge.
135~A luz solar é boa para as plantas.~{Sunlight|Solar light} is good for {|the }plants.
136~Não temos eletricidade desde a tarde.~{We have had no electricity|We have not had electricity|We have not had any electricity} since {the|this} afternoon.
137~Não podemos ver as emissões de carbono.~We cannot see {|the }carbon emissions.
138~Há um incêndio florestal perto da cidade.~There is a {wildfire|forest fire} near the city.
139~Eles fugiram do incêndio florestal.~They {ran away|fled|escaped} from the {wildfire|forest fire}.
140~Este peixe está quase extinto.~This fish is almost extinct.
141~Muitos animais vão ficar extintos.~Many animals {are going to|will} {become|go|be} extinct.
142~Esse rio é o habitat de muitos peixes.~{This|That} river is the habitat {of|for} many fish.
143~As abelhas são importantes para o ecossistema.~{Bees|The bees} are important {to|for} the ecosystem.
144~Precisamos cuidar do ecossistema.~We need to take care of the ecosystem.
145~O caminhão vai para o aterro sanitário.~The truck {is going|goes} to the landfill.
146~Eu uso garrafas reutilizáveis.~I use reusable bottles.
147~Queremos uma cidade sustentável.~We want a sustainable city.
148~Isso não é sustentável.~{This|That} is not sustainable.
149~A água é um bem renovável.~{Water|The water} is {renewable|a renewable resource|a renewable good}.
150~Esta floresta é renovável?~Is this forest renewable?
151~A cidade tem um reservatório grande.~The city has a big reservoir.
152~Essas plantas não são nocivas.~{These|Those} plants are not harmful.
153~Ele jogou lixo na rua.~He {littered|threw trash|threw litter} {in|on} the street.
154~Precisamos conservar essas árvores.~We need to {conserve|preserve} {these|those} trees.
155~A erosão é um problema na fazenda.~{Erosion|The erosion} is a problem {on|at|in} the farm.
156~A erosão vem do vento e da água.~{Erosion comes from wind and water|Erosion comes from the wind and water|Erosion comes from the wind and the water|Wind and water cause erosion|The wind and water cause erosion|The wind and the water cause erosion}.
157~Esta pedra mostra sinais de erosão.~This {rock|stone} shows signs of erosion.
158~Vimos uma turbina enorme.~We saw a {huge|enormous} turbine.
159~A umidade da casa é um problema.~The humidity {in|of} the house is a problem.
160~A umidade vai baixar amanhã.~The humidity {will go down|is going to go down|will drop|is going to drop} tomorrow.
161~Essas luvas são suas?~Are {these|those} gloves yours?~~@gloves
162~As luvas estão no porta-malas.~The gloves are in the {trunk|boot}.~~@gloves
163~Ele nunca usa luvas no inverno.~He never wears gloves in the winter.~~@gloves
164~Vamos considerar isso amanhã.~{We are going to|We will|Let us} consider {that|it|that possibility|this possibility} tomorrow.
165~Por que você quer remover a porta?~Why do you want to remove the door?
166~Os cachorros tendem a comer muito rápido.~{Dogs|The dogs} tend to eat very fast.
167~Não consigo ajustar o banco da bicicleta.~I cannot adjust {the bicycle saddle|the bicycle seat|the saddle of the bicycle|the seat of the bicycle}.
168~O habitat do pinguim é muito frio.~{The penguin's habitat|The habitat of the penguin} is very cold.
169~Comer muito açúcar é prejudicial.~Eating {a lot of|too much} sugar is harmful.
170~Perdi minhas luvas no parque.~I lost my gloves {in|at} the park.~~@gloves
171~Você precisa de luvas hoje?~Do you need gloves today?~~@gloves
172~Ajuste o selim antes de pedalar.~Adjust the {saddle|seat} {before you ride|before riding}.
173~Este é um telefone solar.~This is a {solar phone|solar powered phone}.
174~O desmatamento é ruim para os animais.~Deforestation is bad for {|the }animals.
175~O lixo é nocivo para o mar.~{Trash|Garbage} is harmful {to|for} the sea.
176~Vou ajustar o guidão da minha bicicleta.~{I am going to|I will} adjust {the handlebars on my bike|the handlebars of my bike|the handlebar of my bike|my bike's handlebars|my handlebars}.
177~As árvores são renováveis.~Trees are renewable.
178~Posso ajustar a cadeira?~Can I adjust the chair?
179~Você ajustou o horário do voo?~Did you adjust {the flight time|the time of the flight|the flight schedule}?
`);
add("c6",`
184~Onde estão as minhas luvas?~Where are my gloves?
185~Essas luvas são muito pequenas.~{These|Those} gloves are very small.
`);
add("c9",`
185~Você deve usar luvas quando limpar o banheiro.~You {should|must|have to} wear gloves when you clean the bathroom.
`);
add("c8",`
187~Não encontro a minha outra luva.~I cannot find my other glove.
`);
add("10",`
1~Meu pai nunca ganhou na loteria.~My father {has never won|never won} the lottery.
2~Se eu ganhasse na loteria, viajaria pelo mundo.~If I won the lottery, I would {travel around the world|travel the world|travel all over the world}.
3~Ela casou com um milionário.~She {married|got married to} a millionaire.
4~Aquele anel é de ouro.~That ring is {gold|made of gold}.
5~Ele ganhou o primeiro prêmio.~He won {the first prize|first prize}.
6~Qual é o prêmio da loteria?~What is the lottery prize?
7~Meu tio tem um negócio próprio.~My uncle {has his own business|has a business of his own}.
8~Isso é um fato.~{That|This|It} is a fact.
9~Você sabia deste fato?~Did you {know this fact|know about this fact}?
10~Preciso de um conselho seu.~I need {your advice|some advice from you}.
11~Obrigado pelo conselho.~{Thank you|Thanks} for {the|your} advice.
12~Ela tem a capacidade de aprender rápido.~She has the ability to learn fast.
13~Minha capacidade de lembrar nomes é péssima.~My ability to remember names is {terrible|awful}.
14~Ele não sente medo de nada.~He {has no fear of anything|feels no fear of anything|does not feel any fear|does not feel fear of anything}.
15~Meu medo de cachorros é grande.~My fear of dogs is {great|big|huge}.
16~Ela superou o medo de avião.~She {got over|overcame} her fear of {airplanes|flying}.
17~Comer frutas faz bem à saúde.~Eating {fruit|fruits} is good for {your health|health|the health}.
18~Nada é mais importante que a saúde.~Nothing is more important than health.
19~Pedi um favor ao meu vizinho.~I asked my neighbor for a favor.
20~Há uma falta de médicos na cidade.~There is a lack of doctors in the city.
21~A falta de água é um problema.~{The lack|Lack} of water is a problem.
22~Como está o tempo hoje?~{How is the weather|What is the weather like} today?
23~Se o tempo estiver bom, vamos à praia.~If the weather is {good|nice}, {we will go|we are going to go|let's go|we are going} to the beach.
24~O incêndio foi um desastre.~The fire was a disaster.
25~A viagem foi um desastre.~The trip was a disaster.
26~Minha avó é uma mulher de muita sabedoria.~My grandmother is a woman of great wisdom.
27~A sabedoria vem com a idade.~Wisdom comes with age.
28~Cozinhar é o meu ponto fraco.~Cooking is my {weakness|weak point|weak spot}.
29~Bebi água para matar a sede.~I drank water to {satisfy|quench} my thirst.
30~Depois da corrida, ele sentiu muita sede.~{After running|After the run|After the race}, he {felt a terrible thirst|felt a great thirst|felt very thirsty|was very thirsty}.
31~Ouvimos risadas no quarto ao lado.~We heard laughter in {the next room|the room next door}.
32~Minha filha tem medo da escuridão.~My daughter is afraid of {the darkness|the dark|darkness}.
33~Ela quase chorou de empolgação.~She almost cried {with|from|out of} excitement.
34~Não consegui dormir de tanta empolgação.~I could not sleep {because of the excitement|because of all the excitement|from so much excitement|from excitement}.
35~A comemoração foi até a meia-noite.~The celebration {went on|lasted|went} until midnight.
36~Vai haver uma comemoração na escola.~There {is going to be|will be} a celebration at school.
37~O desemprego está alto no país.~Unemployment is high in the country.
38~O desemprego baixou este ano.~Unemployment {went down|has gone down|fell|has fallen|dropped|decreased} this year.
39~Ele vive uma vida de luxo.~He lives a life of luxury.
40~Seu senso de humor é ótimo.~Your sense of humor is great.
41~Hoje ele está de bom humor.~He is in a good {humor|mood} today.
42~Ele fez fortuna vendendo sapatos.~He made a fortune selling shoes.
43~Aquele quadro vale uma fortuna.~That {painting|picture} is worth a fortune.
44~Se eu tivesse uma fortuna, compraria uma ilha.~If I had a fortune, I would buy an island.
45~Meu avô me contou um conto antigo.~My grandfather told me an old {tale|story}.
46~Que surpresa ver você aqui!~What a surprise {to see|seeing} you here!
47~Aquela mansão tem vinte quartos.~That mansion has twenty bedrooms.
48~Eles passam o verão num chalé perto do mar.~They spend the summer in a cottage {by|near} the sea.
49~Nosso chalé é pequeno, mas é confortável.~Our cottage is small, but it is comfortable.
50~Dormimos numa cabana na floresta.~We slept in a {cabin|hut} in the forest.
51~A cabana não tem eletricidade.~The cabin {has no|does not have} electricity.
52~A casa da fazenda é branca.~The farmhouse is white.
53~Meu tio mora numa velha casa de fazenda.~My uncle lives in an old farmhouse.
54~O cachorro está dormindo na casinha.~The dog is sleeping in the {doghouse|dog house}.
55~A casinha do cachorro fica no quintal.~The {doghouse|dog house} is in the yard.
56~Penduramos uma casinha de passarinho na árvore.~We hung a {birdhouse|bird house} {in|on|from} the tree.
57~Há um pássaro azul na casinha.~There is a blue bird in the {birdhouse|bird house}.
58~A estufa é muito quente no verão.~The greenhouse is very hot in the summer.
59~O hotel tem uma piscina.~The hotel has a {swimming pool|pool}.
60~Vamos nadar na piscina depois do almoço.~Let's swim in the {swimming pool|pool} after lunch.
61~A piscina está fechada no inverno.~The {swimming pool|pool} is closed in the winter.
62~Eles têm um ofurô na varanda.~They have a hot tub on the {balcony|porch}.
63~Relaxamos na banheira de hidromassagem.~We relaxed in the {hot tub|jacuzzi}.
64~Vamos tomar café no pátio.~Let's {have|drink} coffee {on|in} the patio.
65~O pátio está cheio de folhas.~{There are many leaves on the patio|There are many leaves in the patio|The patio is full of leaves}.
66~Minha avó adora aquela cadeira de balanço.~My grandmother loves that rocking chair.
67~O cortador de grama está quebrado.~The {lawnmower|lawn mower} is broken.
68~Você pode me emprestar o cortador de grama?~Can you lend me the {lawnmower|lawn mower}?
69~Onde você deixou o regador?~Where did you leave the watering can?
70~As crianças correram pelo irrigador.~The kids ran through the sprinkler.
71~Não mexa na colmeia.~Do not touch the beehive.
72~Há uma colmeia na árvore do quintal.~There is a beehive {in|on} the tree in the yard.
73~O espantalho está usando o meu chapéu.~The scarecrow is wearing my hat.
74~Fizemos um espantalho para a horta.~We made a scarecrow for the {garden|vegetable garden}.
75~O gato está dormindo no monte de feno.~The cat is sleeping {on the haystack|in the haystack|on the pile of hay|on the hay pile}.
76~O barril está vazio.~The barrel is empty.
77~Compramos um caixote de laranjas.~We bought a crate of oranges.
78~Esse engradado é muito pesado.~{This|That} crate is very heavy.
79~Ele limpou a horta com uma enxada.~He cleaned the {garden|vegetable garden} with a hoe.
80~O forcado está ao lado do celeiro.~The pitchfork is next to the barn.
81~Essas mudas precisam de água.~{These|Those} seedlings need water.
82~Plantei uma muda de laranja.~I planted an orange seedling.
83~Ponha as cascas de banana no composto.~Put the banana {peels|skins} in the compost.
84~O composto é bom para as plantas.~{Compost|The compost} is good for {plants|the plants}.
85~A safra foi boa este ano.~The {crop|harvest} was good this year.
86~Há um silo alto na fazenda.~There is a tall silo on the farm.
87~Não tenha medo do meu cachorro.~Do not be afraid of my dog.
88~Ela está muito animada para começar.~She is very {keen|excited|eager} to start.
89~Ele não é muito interessado em esportes.~He is not very {keen on|interested in} sports.
90~Minha mãe ficou brava comigo.~My mother {got|was|became} mad {at|with} me.
91~Você está louco? Está frio!~Are you {mad|crazy}? It is cold!
92~Que cheiro horrível!~What a horrible smell!
93~O filme que vimos era horrível.~The movie we saw was horrible.
94~Temos sorte de ter bons amigos.~We are {fortunate|lucky} to have good friends.
95~Sinto muita satisfação no meu trabalho.~I {get|feel} a lot of satisfaction {from|in} my {work|job}.
96~Ajudar os outros me dá satisfação.~Helping {others|other people} gives me satisfaction.
97~Para meu grande prazer, ela veio.~To my {great delight|delight|great pleasure}, she came.
98~As crianças gritaram de alegria.~The kids shouted {with delight|with joy|for joy}.
99~Não quero envergonhar você.~I do not want to embarrass you.
100~Meu pai gosta de me constranger.~My father likes {to embarrass|embarrassing} me.
101~Os golfinhos me fascinam.~Dolphins fascinate me.
102~As estrelas sempre fascinaram meu avô.~The stars {have always fascinated|always fascinated} my grandfather.
103~Não quero decepcionar meus pais.~I do not want to disappoint my parents.
104~Desculpe decepcioná-lo, mas a loja fechou.~{Sorry|I am sorry} to disappoint you, but the store {is closed|closed|has closed}.
105~Ela parece esperançosa hoje.~She {looks|seems} hopeful today.
106~Ele ficou empolgadíssimo com o presente.~He was {thrilled|very excited|so excited} {with|about} the gift.
107~Meu chefe está furioso.~My boss is furious.
108~Ela ficou furiosa quando viu o carro.~She was furious when she saw the car.
109~Estou frustrado com este computador.~I am frustrated with this computer.
110~Ele parecia frustrado depois do jogo.~He {seemed|looked} frustrated after the game.
111~Meu irmão está apavorado com a prova.~My brother is terrified of the test.
112~Tenho pavor de aranhas.~I am terrified of spiders.
113~O gato ficou apavorado com o barulho.~The cat was terrified {by|of} the noise.
114~Fiquei aliviado quando você ligou.~I {was|felt} relieved when you called.
115~Ela está aliviada porque o exame acabou.~She is relieved that the exam is over.
116~Hoje o céu está sombrio.~The sky is gloomy today.
117~Por que você está tão desanimado?~Why are you so {gloomy|down|discouraged}?
118~A solidão pode fazer mal.~Loneliness can be {bad for you|harmful|bad}.
119~Meu avô sente muita solidão.~My grandfather {feels a lot of loneliness|feels very lonely|feels great loneliness}.
120~Abri a caixa por curiosidade.~I opened the box out of curiosity.
121~A curiosidade matou o gato.~Curiosity killed the cat.
122~Ele olhou para o prato com nojo.~He looked at the plate {with|in} disgust.
123~Que pena que você não pode vir!~What a {pity|shame} you cannot come!
124~Não quero que sintam pena de mim.~{I do not want their pity|I do not want your pity|I do not want them to pity me|I do not want people to pity me}.
125~Fiquei pasmo com a resposta dele.~I was astonished {by|at} his answer.
126~Ela ficou pasma ao saber o preço.~She was astonished {to learn|to hear|to find out|when she learned|when she heard|when she found out} the price.
127~Houve muita confusão no aeroporto.~There was a lot of confusion at the airport.
128~Ele comprou um bilhete de loteria.~He bought a lottery ticket.
129~Há um milhão de pessoas nesta cidade.~There are a million people in this city.
130~Ela encontrou uma caixa de ouro.~She found {a box of gold|a gold box}.
131~Meu cachorro ganhou um prêmio.~My dog won a prize.
132~Seu novo livro é um grande sucesso.~Your new book is a {big|great|huge} success.
133~A fraqueza dele é o futebol.~His {weakness|weak point} is soccer.
134~A fome é um problema no mundo.~Hunger is a problem in the world.
135~Eles sentem fome à noite.~They {feel hunger|feel hungry|are hungry|get hungry} at night.
136~Meu filho não gosta da escuridão.~My son does not like {the darkness|darkness|the dark}.
137~A avó contou o conto para a menina.~The grandmother {told the girl the tale|told the tale to the girl|told the girl the story|told the story to the girl}.
138~Eles vivem em uma mansão antiga.~They live in an old mansion.
139~Meu cachorro não gosta da casinha.~My dog does not like the {doghouse|dog house}.
140~Temos uma estufa atrás da casa.~We have a greenhouse behind the house.
141~Ela se sentou na cadeira de balanço.~She {sat in|sat on|sat down in|sat down on} the rocking chair.
142~Meu regador é amarelo.~My watering can is yellow.
143~O irrigador está no jardim.~The sprinkler is in the garden.
144~Meu gato gosta de dormir no monte de feno.~My cat likes to sleep {on the haystack|in the haystack|on the pile of hay|on the hay pile}.
145~Não abra aquele barril.~Do not open that barrel.
146~A enxada está atrás da porta.~The hoe is behind the door.
147~O forcado é muito pesado.~The pitchfork is very heavy.
148~Este composto orgânico tem um cheiro forte.~This compost has a strong smell.
149~A chuva ajudou a plantação.~The rain helped the {crop|crops|plantation}.
150~A plantação é de arroz.~{The crop is rice|It is a rice crop|It is a rice plantation}.
151~O silo do meu pai é novo.~My father's silo is new.
152~Estou empolgado para viajar.~I am {thrilled|excited} to travel.
153~Há tristeza nos olhos dele.~There is {sorrow|sadness} in his eyes.
154~A tristeza dela era muito grande.~Her {sorrow|sadness} was very {great|deep|big}.
155~Ele fez uma cara de nojo.~He made a {disgusted face|face of disgust}.
156~Ficamos pasmos com o preço.~We were astonished {at|by|with} the price.
157~A confusão começou quando ele chegou.~The confusion began when he arrived.
158~Ninguém nunca ganhou esta loteria.~{Nobody has ever won|Nobody ever won} this lottery.
159~O prêmio é uma viagem.~The prize is a trip.
160~O sucesso não vem de um dia para o outro.~Success does not {come in one day|come overnight|happen overnight}.
161~Preciso de um favor.~I need a favor.
162~Isso não faz o menor sentido.~{That|It|This} {makes no sense|does not make any sense|does not make the slightest sense}.
163~Meu senso de humor não é muito bom.~My sense of humor is not very good.
164~Sua risada é muito engraçada.~Your {laughter|laugh} is very funny.
165~Não consigo ver nada nesta escuridão.~I cannot see anything in this {darkness|dark}.
166~Sou uma pessoa afortunada.~I am a {fortunate|lucky} person.
167~Estamos esperançosos.~We are hopeful.
168~Ela ficou admirada com a paisagem.~She was amazed {by|at|with} the {view|scenery|landscape}.~~@m116:amazed
169~Ficamos admirados com o seu desenho.~We were amazed {by|at|with} your drawing.~~@m116:amazed
170~Ele é bom em vender bilhetes de loteria.~He is good at selling lottery tickets.
171~A minha mãe joga na loteria toda semana.~My mother plays the lottery every week.
172~Essa frase não tem sentido.~{This|That} sentence {makes no sense|does not make sense|does not make any sense|has no meaning}.
173~Este carro é um luxo para mim.~This car is a luxury for me.
`);
add("11",`
1~Meu pai construiu uma casinha de cachorro.~My father built a {doghouse|dog house}.
2~Meu vizinho é um inventor.~My neighbor is an inventor.
3~A máquina não está funcionando.~The machine is not working.
4~A bateria do meu celular acabou.~My cell phone battery {is dead|died|has died|ran out}.
5~Há um botão vermelho na parede.~There is a red button on the wall.
6~Perdi um botão da camisa.~{I lost a button from my shirt|I lost a button off my shirt|I lost a shirt button}.
7~Essa garrafa é de plástico.~{This|That} bottle is {plastic|made of plastic}.
8~Quem vai descobrir a resposta?~Who {is going to|will} discover the answer?
9~O preço inclui o café da manhã?~Does the price include breakfast?
10~Este quadro é um bom exemplo.~This {painting|picture} is a good example.
11~Um grupo de alunos está na biblioteca.~A group of students {is|are} in the library.
12~Você faz parte de algum grupo?~Are you part of {any|a|some} group?
13~Nosso grupo se encontra aos sábados.~Our group meets on Saturdays.
14~A história da cidade é muito interessante.~The history of the city is very interesting.
15~Todo ser humano precisa de água.~Every {human being|human} needs water.
16~A nova temporada começa em março.~The new season starts in March.
17~O time nacional vai jogar hoje.~The national team {is going to play|will play|is playing} today.
18~Meu primo está no serviço militar.~My cousin is {in military service|in the military service|in the military|doing military service}.
19~Há uma base militar perto daqui.~There is a military base near here.
20~O processo leva três dias.~The process takes three days.
21~Aprender uma língua é um processo lento.~Learning a language is a slow process.
22~Minha relação com meu chefe é ótima.~My relationship with my boss is great.
23~A apresentação dos alunos foi ótima.~The students' {performance|presentation} was great.
24~O desempenho do time melhorou.~{The team's performance|The performance of the team} {improved|has improved}.
25~Você tem experiência com crianças?~Do you have experience with kids?
26~Qual é o seu nível de inglês?~What is {your level of English|your English level}?
27~O nível da água está subindo.~The water level is {going up|rising}.
28~Quem tem o controle da televisão?~{Who has control of the television|Who has the TV remote control|Who has the remote control|Who has the TV remote|Who has the television control}?
29~A morte do cachorro nos deixou tristes.~{The dog's death|The death of the dog} made us sad.
30~Ele tinha medo da morte.~He was afraid of death.
31~Cada membro da família ajuda em casa.~{Each member of the family|Each family member} helps at home.
32~Ela é sócia da academia.~She is a member of the gym.
33~Fiz um bolo especial para você.~I {made|baked} a special cake for you.
34~Meu emprego atual é muito bom.~My current job is very good.
35~Coloquei um programa novo no computador.~I {put|installed} a new program on {the|my} computer.
36~Precisamos de ação agora.~We need action now.
37~Gosto de filmes de ação.~I like action movies.
38~Esta é uma questão muito importante.~This is a very important {issue|question|matter}.
39~Temos um problema com o aquecedor.~We have an issue with the heater.
40~Ninguém quer falar sobre essa questão.~Nobody wants to talk about {that|this} {issue|question|matter}.
41~Foi um período difícil para nós.~It was a difficult period for us.
42~Os pombos são muito comuns aqui.~Pigeons are very common here.
43~A estátua é de bronze.~The statue is {bronze|made of bronze}.
44~Os fios são de cobre.~The wires are {copper|made of copper}.
45~Essa panela é de cobre.~{This|That} {pot|pan} is {copper|made of copper}.
46~Esta lata é de alumínio.~{This|That} can is {aluminum|made of aluminum|aluminium|made of aluminium}.
47~A seda é muito macia.~Silk is very soft.
48~O sofá é de veludo azul.~The sofa is {blue velvet|made of blue velvet}.
49~Ela comprou um vestido de veludo.~She bought a velvet dress.
50~Ele sempre usa uma jaqueta jeans.~He always wears a {denim|jean} jacket.
51~Essa saia de brim é bonita.~{That|This} denim skirt is {pretty|beautiful|nice}.
52~Os lençóis de linho são caros.~The linen sheets are expensive.
53~Essas meias são de náilon.~{These|Those} socks are {nylon|made of nylon}.
54~Cuidado com os pratos de porcelana.~{Watch out for|Be careful with|Careful with} the porcelain plates.
55~Ela tem uma boneca de porcelana.~She has a porcelain doll.
56~A mesa é de granito.~The table is {granite|made of granite}.
57~Vamos colocar granito na cozinha.~We {are going to|will} put granite in the kitchen.
58~Essa madeira será usada para construir.~{This|That} {timber|wood} {will|is going to} be used {to build|for building|in construction}.
59~Eles cortaram as árvores para vender a madeira.~They {cut down|cut} the trees to sell the {timber|wood}.
60~A caixa é de compensado.~The box is {plywood|made of plywood}.
61~Precisamos de uma folha de compensado.~We need a {sheet of plywood|plywood sheet}.
62~Guardei os livros numa caixa de papelão.~I {put|kept|stored} the books in a cardboard box.
63~O papelão pode ser reutilizado.~{Cardboard|The cardboard} can be {used again|reused}.
64~O colchão é de espuma.~The mattress is {foam|made of foam}.
65~Há muita espuma na banheira.~There is a lot of foam in the {bathtub|bath|tub}.
66~É proibido vender marfim.~{You cannot sell ivory|It is forbidden to sell ivory|It is illegal to sell ivory|Selling ivory is forbidden|Selling ivory is illegal}.
67~Ela usou um vestido cor de marfim.~She wore an {ivory|ivory colored} dress.
68~Encontrei uma pérola dentro da concha.~I found a pearl inside the shell.
69~O anel tem um rubi.~The ring has a ruby.
70~Ele deu a ela um anel de rubi.~He gave her a ruby ring.
71~A safira é azul.~{A sapphire|The sapphire|Sapphire} is blue.
72~Ela perdeu um anel de safira.~She lost a sapphire ring.
73~A vela deixou cera na mesa.~The candle left wax on the table.
74~As abelhas produzem cera.~Bees {make|produce} wax.
75~O carvão acabou.~{We are out of charcoal|We ran out of charcoal|We have run out of charcoal|The charcoal ran out|The charcoal is gone}.
76~O caminhão trouxe cascalho.~The truck brought gravel.
77~O piche da rua estava quente.~The tar {on|in} the street was hot.
78~Eles estão jogando piche na estrada.~They are {putting|laying|pouring|spreading} tar on the road.
79~Varri a serragem depois do trabalho.~I {swept up|swept} the sawdust after work.
80~Eles vão construir uma ponte aqui.~They {are going to|will} construct a bridge here.
81~Levou um ano para construir o hotel.~It took {a|one} year to construct the hotel.
82~O professor vai distribuir os livros.~The teacher {is going to|will} distribute the books.
83~Ela começou a compor músicas cedo.~She began {to compose|composing} songs early.
84~Quero compor uma canção para meu filho.~I want to compose a song for my son.
85~Quem vai ilustrar o livro?~Who {is going to|will} illustrate the book?
86~Vou usar fotos para ilustrar a ideia.~I {will|am going to} use pictures to illustrate the idea.
87~Ela sonha em publicar um livro.~She dreams {of|about} publishing a book.
88~Meu tio sabe restaurar móveis.~My uncle knows how to restore furniture.
89~Vai custar caro restaurar o quadro.~{It will be expensive|It is going to be expensive|It will cost a lot|It is going to cost a lot} to restore the {painting|picture}.
90~Precisamos preservar a floresta.~We need to preserve the forest.
91~O sal ajuda a conservar a carne.~Salt {helps to preserve|helps preserve} {meat|the meat}.
92~O museu vai preservar essas cartas.~The museum {is going to|will} preserve {these|those} letters.
93~Uma boa pintura pode transformar uma sala.~A good {paint job|painting} can transform a room.
94~A viagem vai transformar a sua vida.~The trip {will|is going to} transform your life.
95~O dentista vai extrair o meu dente.~The dentist {is going to|will} extract my tooth.
96~Eles extraem óleo das sementes.~They extract oil from {the seeds|seeds}.
97~O país precisa importar trigo.~The country needs to import wheat.
98~Eles vão importar carros do Japão.~They {are going to|will} import cars from Japan.
99~O Brasil exporta muito café.~Brazil exports a lot of coffee.
100~Queremos exportar nossas frutas.~We want to export our {fruit|fruits}.
101~A fazenda começou a exportar carne.~The farm began {to export|exporting} meat.
102~A costureira vai ajustar o meu vestido.~The {tailor|seamstress|dressmaker} {is going to|will} {alter|adjust} my dress.
103~Os alunos vão se reunir no pátio.~The students {will|are going to} {assemble|gather|meet} {on the patio|in the patio|in the courtyard|in the schoolyard}.
104~Minha avó aprendeu a tecer quando era menina.~My grandmother learned {to weave|how to weave} when she was a girl.
105~Elas sabem tecer cestas.~They know how to weave baskets.
106~Ele vai esculpir uma estátua.~He {is going to|will} {carve|sculpt} a statue.
107~Vamos esculpir rostos nas abóboras.~{Let's|We are going to|We will} carve faces {into|on|in} the pumpkins.
108~Ela vende artesanato na feira.~She sells {crafts|handicrafts} at the {fair|market}.
109~Ele gosta de fazer brinquedos à mão.~He likes {to craft|to make|crafting|making} toys by hand.
110~O artesanato é uma arte antiga.~{Craft|Handicraft|Craftwork} is an old art.
111~Preciso editar este vídeo.~I need to edit this video.
112~Quem vai editar o livro?~Who {is going to|will} edit the book?
113~Vou mandar gravar o nome dela no anel.~I {am going to|will} {have|get} her name engraved on the ring.
114~Ele sabe gravar em metal.~He knows how to engrave {metal|on metal|in metal}.
115~Eles usam uma máquina para refinar o açúcar.~They use a machine to refine {sugar|the sugar}.
116~Ainda precisamos refinar essa ideia.~We still need to refine {that|this} idea.
117~O maquinário da fábrica é antigo.~The factory machinery is old.
118~A fazenda comprou um maquinário novo.~The farm bought new machinery.
119~Esta é a planta do novo museu.~This is the blueprint {for|of} the new museum.
120~O inventor patenteou a máquina.~{The inventor got a patent on the machine|The inventor patented the machine|The inventor got a patent for the machine}.
121~Ele quer patentear a ideia.~He wants to patent the idea.
122~Este é o primeiro protótipo do carro.~This is the first prototype of the car.
123~O protótipo não funcionou.~The prototype did not work.
124~Ele não tem bom senso.~He {has no|does not have} common sense.
125~Aperte o botão para abrir a porta.~{Push|Press} the button to open the door.~~@button
126~Há um botão azul no rádio.~There is a blue button on the radio.
127~A estátua fica na frente do museu.~The statue is in front of the museum.
128~Vimos uma estátua de um cavalo.~We saw a {statue of a horse|horse statue}.
129~O preço inclui o jantar.~The price includes dinner.
130~Vou incluir o seu nome.~I {am going to|will} include your name.
131~Vou dar um exemplo para vocês.~I {will|am going to} give you an example.
132~Qual estação do ano você mais gosta?~{What season do you like best|Which season do you like best|What is your favorite season|Which is your favorite season|What is your best season}?
133~A temporada de futebol acabou.~The soccer season {is over|ended|has ended|finished}.
134~É um parque nacional.~It is a national park.
135~O presidente chegou de avião.~The president arrived by airplane.
136~Conheci o presidente da empresa.~I met {the president of the company|the company president|the company's president}.
137~O relacionamento deles terminou.~Their relationship {ended|has ended|is over|finished}.
138~Os membros do time estão aqui.~{The members of the team|The team members} are here.
139~Você é um amigo especial.~You are a special friend.
140~O programa começa às nove.~The {program|show} starts at nine.
141~Este programa ensina inglês.~This program teaches English.
142~Foi um período muito feliz.~It was a very happy period.
143~É comum chover em março.~{It is common for it to rain in March|Rain is common in March}.
144~Usamos alumínio para cobrir a comida.~We {use|used} {aluminum|aluminium|aluminum foil|aluminium foil} to cover the food.
145~Aquele anel é de prata.~That ring is {silver|made of silver}.
146~Meu pai tem uma moeda de prata.~My father has a silver coin.
147~Eu gosto de usar linho no verão.~I like to wear linen in the summer.
148~A casa foi feita de madeira boa.~The house was made of good {timber|wood}.
149~O piano tem teclas de marfim.~The piano has ivory keys.
150~A pérola é branca.~The pearl is white.
151~O rubi é vermelho.~{The ruby is red|A ruby is red}.
152~A esmeralda do anel é pequena.~The emerald {in|on} the ring is small.
153~Ela tem uma esmeralda linda.~She has a beautiful emerald.
154~O carvão está no saco.~The charcoal is in the bag.
155~Há cascalho na porta da casa.~There is gravel at the {door of the house|entrance of the house|entrance to the house}.
156~O menino jogou brita na água.~The boy threw gravel into the water.
157~O cachorro está cheio de serragem.~The dog is {covered in|covered with|full of} sawdust.
158~Eles vão distribuir água no parque.~They {are going to|will} distribute water {in|at} the park.
159~Vou ilustrar o meu trabalho com desenhos.~I {will|am going to} illustrate my work with drawings.
160~Ela quer publicar as fotos.~She wants to publish the pictures.
161~Ele vai restaurar aquela mesa antiga.~He {is going to|will} restore that old table.
162~Ele quer converter o vídeo para o celular.~He wants to convert the video {for|to} {his|the} cell phone.
163~Posso alterar o meu pedido?~Can I {alter|change} my order?
164~Precisamos montar a cama nova.~We need to {assemble|put together} the new bed.
165~Ela sabe esculpir em pedra.~She knows how to carve {rock|stone|in stone|in rock}.
166~Onde está a planta da casa?~Where is the blueprint {of|for} the house?
167~O corpo humano precisa de descanso.~The human body {needs to rest|needs rest}.
168~Meu emprego atual é melhor.~My current job is better.
169~A estátua dele é de bronze.~His statue is {bronze|made of bronze}.
170~As meias de náilon são baratas.~{Nylon socks|The nylon socks} are cheap.
171~O sapato dele está sujo de piche.~{His shoe has tar on it|His shoe is dirty with tar|His shoe is covered in tar|There is tar on his shoe}.
172~Como se converte metros em pés?~How do you convert meters {into|to} feet?
173~Ele não inventou essa história.~He did not invent {this|that} story.~~@m117:invent
174~Ele gosta de inventar histórias.~He likes to invent stories.~~@m117:invent
175~Precisamos inventar um nome.~We need to invent a name.~~@m117:invent
176~Ele inventou o telefone?~Did he invent the telephone?~~@m117:invent
177~Quero inventar uma máquina que limpe a casa.~I want to invent a machine {that cleans|which cleans|that will clean|that can clean} the house.~~@m117:invent
178~A máquina de café quebrou.~The coffee machine {broke|has broken|is broken|broke down}.
179~Minha blusa é de seda.~My {shirt|blouse|top} is {silk|made of silk}.
180~Quando vão publicar o livro dele?~When {are they going to|will they} publish his book?
`);
add("7",`
174~Fiquei espantado com o tamanho da árvore.~I {was|got} amazed {at|by} the size of the tree.
`);
add("2",`
198~Fiquei espantado com a sua casa.~I was amazed {by|at|with} your house.
199~Ele ficou admirado.~He was {amazed|astonished|impressed}.
200~Estou espantada com o seu trabalho.~I am amazed {at|by|with} your work.
`);
add("12",`
1~Todo time precisa de uma regra clara.~Every team needs a clear rule.
2~Há uma nova lei contra fumar no carro.~There is a new law against smoking in the car.
3~O alarme tocou às três da manhã.~The alarm {went off|rang|sounded} {at three in the morning|at three a.m.}.
4~Vou te contar um segredo.~I {am going to|will} tell you a secret.
5~A polícia achou uma pista importante.~The police found an important clue.
6~Essa pista não ajuda muito.~{This|That} clue does not help much.
7~A morte dele é um mistério.~His death is a mystery.
8~Gosto de livros de mistério.~I like mystery books.
9~O detetive está fazendo muitas perguntas.~The detective is asking many questions.
10~Havia uma pegada na lama.~There was a footprint in the mud.
11~A polícia está procurando o menino desaparecido.~The police are looking for the missing boy.
12~Ela vai liderar o nosso grupo.~She {is going to|will} lead our group.
13~Esta estrada leva à cidade.~This road leads to the city.
14~Fumar demais pode levar à morte.~Smoking too much can lead to death.
15~O quadro original está no museu.~The original {painting|picture} is in the museum.
16~Sua ideia é muito original.~Your idea is very original.
17~Gosto mais do filme original.~{I like the original movie better|I like the original movie more|I prefer the original movie}.
18~Qual é o seu papel na empresa?~What is your role {in|at} the company?
19~Ela fez o papel da mãe na peça.~She played the role of the mother in the play.
20~Os pais têm um papel importante.~{Parents|The parents} {have|play} an important role.
21~Eles fizeram o bolo eles mesmos.~They made the cake themselves.
22~Os meninos se machucaram.~The boys hurt themselves.
23~Eles falam muito sobre si mesmos.~They talk a lot about themselves.
24~As folhas cobrem o chão no outono.~{Leaves|The leaves} cover the ground in the fall.
25~A taxa de desemprego caiu.~The unemployment rate {went down|has gone down|fell|has fallen|dropped|decreased}.
26~Este banco cobra uma taxa alta.~This bank charges a high {rate|fee}.
27~Nesse ritmo, vamos chegar tarde.~At {this|that} rate, we {are going to|will} {be|arrive} late.
28~Moramos na parte central da cidade.~We live in the central part of the city.
29~O hotel fica numa área central.~The hotel is in a central area.
30~Era uma vez um rei.~Once upon a time there was a king.
31~O trabalho envolve muitas viagens.~The {job|work} involves {a lot of travel|a lot of traveling|a lot of trips}.
32~Não quero envolver minha família.~I do not want to involve my family.
33~O que o plano envolve?~What does the plan involve?
34~A situação está melhorando.~The situation is {getting better|improving}.
35~Estamos numa situação difícil.~We are in a difficult situation.
36~Visite o nosso site.~Visit our {website|site}.
37~Confira o site deste prédio.~{Check the website of this building|Check this building's website|Check the site of this building}.
38~Atualmente, moro com meus pais.~{Currently, I live|I currently live|I am currently living} with my parents.
39~Ela está atualmente sem emprego.~{She is currently without a job|She is currently unemployed|She is currently out of work|She currently has no job|She currently does not have a job}.
40~Eu simplesmente não sei.~I {simply|just} do not know.
41~Você simplesmente tem que pedir.~You {simply|just} have to ask.
42~A vista era simplesmente maravilhosa.~The view was {simply|just} {beautiful|wonderful|amazing}.
43~Essa é uma ideia louca.~{That|This|It} is a crazy idea.
44~Meu cachorro fica louco quando vê um gato.~My dog {goes|gets} crazy when {it|he} sees a cat.
45~Preciso de uma caminhada diária.~I need a daily walk.
46~Este é um jornal diário.~This is a daily newspaper.
47~Essa música é muito popular.~{This|That} song is very popular.
48~O menino correu em direção à mãe.~The boy ran towards his mother.
49~O navio está indo em direção ao porto.~The ship is {heading|going} towards the {harbor|port}.
50~A loja vende muitos produtos de limpeza.~The store sells many cleaning products.
51~A resposta dele me surpreendeu.~His {response|answer|reply} surprised me.
52~Há um limite de tempo para a prova.~There is a time limit for the test.
53~Precisamos limitar o uso do celular.~We need to limit {cell phone use|the use of cell phones|the use of the cell phone}.
54~Vamos viajar para Londres via Paris.~{We are going to|We will|Let's} travel to London via Paris.
55~Enviei as fotos por e-mail.~I sent the pictures {via|by} email.
56~Além do salário, recebo comida de graça.~In addition to {my|the} salary, I get {free food|food for free}.
57~Qual é a diferença entre os dois?~What is the difference between the two?
58~Ele ganha o dobro do meu salário.~He {makes|earns} {double|twice} my salary.
59~Quero um quarto duplo, por favor.~I want a double room, please.
60~Os preços vão dobrar este ano.~{Prices|The prices} {are going to|will} double this year.
61~Certamente vamos ajudar você.~{We will certainly help you|We are certainly going to help you|Certainly we will help you}.
62~Ela certamente sabe a resposta.~She certainly knows the answer.
63~O extintor de incêndio fica ao lado da porta.~The fire extinguisher is next to the door.
64~Aprendemos a usar o extintor.~We {learned how to|learned to} use {a|the} {fire extinguisher|extinguisher}.
65~Toda casa deveria ter um detector de fumaça.~Every house should have a smoke detector.
66~Ouvimos a sirene da polícia.~We heard the police siren.
67~A sirene me acordou.~The siren woke me up.
68~Há uma caixa de primeiros socorros no carro.~There is a first aid kit in the car.
69~Eles o colocaram na maca.~They put him on the stretcher.
70~Os bombeiros trouxeram uma maca.~The {firefighters|firemen} brought a stretcher.
71~Ele está andando de muletas.~He is walking {on|with} crutches.
72~Preciso de uma muleta por um mês.~I need a crutch for a month.
73~A enfermeira preparou a seringa.~The nurse prepared the syringe.
74~Ele tem medo de seringas.~He is afraid of syringes.
75~Coloque o termômetro debaixo do braço.~Put the thermometer under your arm.
76~O médico está com o estetoscópio no pescoço.~The doctor has {a|the} stethoscope around his neck.
77~Ela ouviu meu coração com o estetoscópio.~She listened to my heart with {the|a} stethoscope.
78~Meu braço está no gesso.~My arm is in a cast.
79~Vou tirar o gesso na sexta.~I {will|am going to} {get the cast off|take the cast off|take off the cast|get my cast off|have the cast removed} on Friday.
80~Posso desenhar no seu gesso?~Can I draw on your cast?
81~O ladrão saiu de algemas.~The thief {left|came out|walked out} in handcuffs.
82~O policial pegou as algemas.~The police officer {took out|took|grabbed|got} the handcuffs.
83~Todos os funcionários usam crachá.~{All the employees wear a badge|All employees wear a badge|All the employees wear badges|All employees wear badges}.
84~O policial mostrou o distintivo.~The police officer showed {his|the} badge.
85~Esqueci meu crachá em casa.~I {forgot|left} my badge at home.
86~A polícia achou uma impressão digital na janela.~The police found a fingerprint on the window.
87~O celular abre com a impressão digital.~The phone {opens|unlocks} with {your|the} fingerprint.
88~Um batedor de carteira levou meu dinheiro.~A pickpocket {took|stole} my money.
89~Havia um batedor de carteira na feira.~There was a pickpocket at the {fair|market}.
90~Aquele líquido é veneno.~That liquid is poison.
91~Uma picada de abelha dói muito.~A bee sting hurts a lot.
92~Estou com uma bolha no pé.~I have a blister on my foot.
93~Os sapatos novos me deram uma bolha.~The new shoes gave me a blister.
94~O bebê está com uma irritação na pele.~The baby has a {rash|skin rash}.
95~Esse sabonete me deixa com irritação.~{This|That} soap gives me a {rash|skin rash}.
96~A irritação sumiu depois de um dia.~The rash {went away|disappeared|was gone} after {a|one} day.
97~O exame mostrou uma fratura.~The test showed a fracture.
98~A fratura na perna vai levar meses para sarar.~The {leg fracture|fracture in the leg} {will|is going to} take months to {get better|heal}.
99~Ele levou cinco pontos na mão.~He {got|had} five stitches {in|on} his hand.
100~O médico vai tirar os pontos amanhã.~The doctor {will|is going to} {take out|remove|take off} the stitches tomorrow.
101~Onde fica a saída de emergência?~Where is the emergency exit?
102~Você tem uma pinça?~Do you have {tweezers|a pair of tweezers}?
103~Preciso pingar o colírio duas vezes por dia.~I need to {use the eye drops|use eye drops|put in the eye drops|put in eye drops} {twice|two times} a day.
104~Este colírio arde um pouco.~These eye drops {burn|sting} {a little|a bit}.
105~A cicatriz quase não aparece.~{You can hardly see the scar|You can barely see the scar|The scar is hardly visible|The scar can hardly be seen}.
106~Esse creme tira a coceira.~{This|That} cream {stops|relieves|takes away} the {itch|itching}.
107~Meu nariz está coçando.~My nose {is itching|itches|is itchy}.
108~O que você quer dizer?~What do you mean?
109~Todos o consideram um bom médico.~{Everyone regards him as|Everyone considers him|Everyone sees him as} a good doctor.
110~Eu a considero uma grande amiga.~I {regard her as|consider her} a great friend.
111~Precisamos agir agora.~We need to act now.
112~Ele vai atuar numa peça da escola.~He {is going to|will} act in {a school play|a play at school}.
113~Desejo a você muita saúde.~I wish you {good|great} health.
114~Ele me trata como um filho.~He treats me {like|as} a son.
115~O médico vai tratar o ferimento.~The doctor {is going to|will} treat the wound.
116~Você pode provar isso?~Can you prove {that|this|it}?
117~Os fatos provam que ela está certa.~The facts prove that she is right.
118~Eu quero provar que consigo.~I want to prove that {I can do it|I can}.
119~Preciso encher a garrafa.~I need to {fill|fill up} the bottle.
120~Por favor, encha meu copo.~Please {fill|fill up} my {glass|cup}.
121~Você não pode entrar no prédio sem crachá.~You cannot enter the building without a badge.
122~Não consigo relacionar uma coisa com a outra.~I cannot relate one thing {to|with} {the other|another}.
123~Muita gente se identifica com essa história.~A lot of people {relate to|identify with} {this|that} story.
124~Escolha uma cor.~Pick a color.
125~Vamos colher maçãs amanhã.~{We are going to|We will|Let's} pick apples tomorrow.
126~Ela escolheu o vestido azul.~She picked the blue dress.
127~Ela enfiou um graveto na lama.~She stuck a stick into the mud.
128~Cuidado para não rasgar o papel.~{Be sure not to|Be careful not to|Take care not to} tear the paper.
129~Ele rasgou a calça no parque.~He {tore|ripped} his pants {in|at} the park.
130~A carta está rasgada.~The letter is {torn|ripped}.
131~Nosso time venceu o deles.~Our team beat {theirs|their team}.
132~Meu coração bate muito rápido.~My heart {beats|is beating} very fast.
133~Esse filme vai me entediar.~{This|That} movie {is going to|will} bore me.
134~A lei é igual para todos.~The law is the same for {everyone|all}.
135~Esse é o nosso segredo.~{That|This|It} is our secret.
136~Meu celular está desaparecido.~My phone is missing.~~@missing
137~Há uma cadeira faltando.~{There is a chair missing|There is one chair missing|A chair is missing}.~~@missing
138~Um aluno está faltando hoje.~{One|A} student is {missing|absent} today.~~@missing
139~O avião está em terra.~The airplane is on the ground.
140~Ele subiu sobre a pedra.~He climbed {upon|on|onto|up on} the {rock|stone}.
141~Ela pôs a mão sobre a minha.~She put her hand {upon|on|over} mine.
142~Faço exercício diário.~{I do daily exercise|I do daily exercises|I exercise daily}.
143~Esse produto de limpeza é bom.~{This|That} cleaning product is good.
144~A resposta foi muito rápida.~The {response|answer|reply} was very fast.
145~Ela está aprendendo soma na escola.~She is learning addition at school.
146~O detector de fumaça não está funcionando.~The smoke detector is not working.
147~A sirene tocou a noite toda.~The siren {sounded|rang|went off} all night.
148~A caixa de primeiros socorros está vazia.~The first aid kit is empty.
149~O termômetro está quebrado.~The thermometer is broken.
150~Um batedor de carteira me roubou.~A pickpocket {stole from me|robbed me}.
151~Ele colocou veneno para os ratos.~He {put out|put|put down} poison for {the rats|rats}.
152~A saída de emergência está aberta.~The emergency exit is open.
153~Procure a saída de emergência.~Look for the emergency exit.
154~Uso a pinça para as sobrancelhas.~I use {tweezers|the tweezers} for my eyebrows.
155~A cicatriz dele é grande.~His scar is big.
156~A coceira não passa.~The {itch|itching} {will not go away|is not going away|does not go away}.
157~Vou ser pai.~I {am going to|will} be a father.~~@m104:be
158~Eles podem ser nossos amigos.~They {can|may|could|might} be our friends.~~@m104:be
159~É bom ter um irmão.~It is good to have a brother.~~@m104:have
160~Acho que eles vão gostar.~I think they {will|are going to} like it.~~@m104:will
161~Eu moraria perto do mar.~I would live {by|near} the sea.~~@m104:would
162~Ela gostaria de ir conosco.~She would like to go with us.~~@m104:would
163~Pode ser que eu vá.~I {might|may} go.~~@m104:might
164~Talvez seja verdade.~{It might be true|It may be true|It could be true|Maybe it is true}.~~@m104:might
165~Você deve estudar mais.~You {must|should} study more.~~@m104:must
166~Você deveria ligar para ela.~You should call her.~~@m104:should
167~Eu deveria estar trabalhando.~I should be working.~~@m104:should
168~O que ela quer dizer?~What does she mean?
169~Não enfie o dedo aí.~Do not {stick|put} your finger there.
170~Cole a foto na parede.~{Stick|Glue} the picture on the wall.
171~Ela sempre me vence.~She always beats me.
172~As aulas dele me entediam.~His classes bore me.
173~Todos nós devemos ajudar.~{We all must help|We must all help|We all should help|We should all help|All of us must help}.~~@m104:must
174~Eu não desejo isso a ninguém.~I do not wish {that|this} {on|to} anyone.~~@m104:wish
175~Acho que vai chover.~I think it {will|is going to} rain.~~@m104:will
`);
add("2",`
201~Meu gato está desaparecido.~My cat is missing.
202~Há duas páginas faltando no livro.~{There are two pages missing|Two pages are missing} {from|in} the book.
`);
add("c6",`
186~Quero ser médico.~I want to be a doctor.
187~Ela vai me ligar, não vai?~{She will call me, won't she|She is going to call me, isn't she}?
188~Eu gostaria de um café.~I would like a coffee.
`);
add("6",`
193~É difícil ser o primeiro.~It is hard to be {first|the first}.
`);
add("c11",`
189~Vou ter que sair mais cedo.~{I am going to|I will} have to leave {early|earlier}.
190~O que você faria no meu lugar?~What would you do in my place?
`);
add("c7",`
140~Eu gostaria de ter um jardim.~I would like to have a garden.
`);
add("c8",`
188~Isso vai ajudar muito.~{That|This} {will|is going to} help a lot.
`);
add("c9",`
186~Talvez chova à tarde.~{It might rain|It may rain|Maybe it will rain} {this afternoon|in the afternoon}.
`);
add("c5",`
218~Ele pode estar dormindo.~He {might|may|could} be sleeping.
`);
add("7",`
175~Todos devem usar o cinto de segurança.~Everyone must wear {a|the|their} {seat belt|seatbelt}.
`);
add("8",`
155~Nós não deveríamos gastar tanto.~We should not spend {so much|that much|so much money}.
`);
add("14",`
1~Este selo não gruda.~This stamp {will not stick|does not stick|is not sticking}.
2~Ninguém consegue vencê-la no xadrez.~Nobody can beat her {at|in} chess.
3~Toda fábula tem uma lição.~Every fable has a lesson.
4~Preciso praticar a pronúncia.~I need to practice {my|the} pronunciation.
5~Meu irmão toca tambor.~My brother plays {the drum|the drums|drums|drum}.
6~O som do tambor é muito forte.~The sound of the drum is very {strong|loud}.
7~Comprei um tambor de brinquedo.~I bought a toy drum.
8~Minha mãe sabe costurar.~My mother knows how to sew.
9~Não consigo enfiar a linha na agulha.~{I cannot thread the needle|I cannot put the thread in the needle|I cannot get the thread through the needle}.
10~Meu avô gosta de colecionar moedas.~My grandfather likes to collect coins.
11~Vou recolher os brinquedos.~I {am going to|will} {collect|pick up|gather} the toys.
12~O capitão do time machucou o joelho.~The team captain hurt his knee.
13~O capitão do navio nos cumprimentou.~The captain of the ship greeted us.
14~Ela quer ser capitã.~She wants to be {captain|a captain|the captain}.
15~Este é um bom lugar para acampar.~This is a good {spot|place} {to camp|to go camping|for camping}.
16~Há uma mancha na sua camisa.~There is a {spot|stain} on your shirt.
17~Meu filme favorito ganhou três prêmios.~{The movie I like best|My favorite movie} won three {awards|prizes}.
18~A economia do país está indo bem.~The country's economy is doing well.
19~As viagens ajudam a economia.~{Travel helps|Traveling helps|Tourism helps} the economy.
20~Foi uma noite verdadeiramente especial.~It was a {truly|really} special night.
21~Baixei um aplicativo novo.~I downloaded a new app.
22~Este aplicativo é de graça?~Is this app free?
23~O calor está terrível hoje.~The heat is terrible today.
24~Vou esquentar a comida.~I {am going to|will} {heat up|heat|warm up} the food.
25~Qual é a localização do hotel?~What is the location of the hotel?
26~Envie sua localização.~{Send me your location|Send your location}.
27~Em que canal está o jogo?~{What channel is the game on|Which channel is the game on|On what channel is the game}?
28~Mude de canal, por favor.~{Change the channel|Change channels|Change channel}, please.
29~A escola fica a uma curta distância.~The school is {a short distance away|at a short distance|a short distance from here}.
30~Qual é a distância até a praia?~What is the distance to the beach?
31~Gostaria de trocar esta camisa.~I would like to exchange this shirt.
32~Fizemos uma troca de presentes.~{We had a gift exchange|We did a gift exchange|We exchanged gifts|We exchanged presents}.
33~Meu gato está muito gordo.~My cat is very fat.
34~Qual é o número do seu celular?~What is your mobile number?~~@m4:mobile
35~Que dia maravilhoso!~What a wonderful day!
36~Você fez um trabalho maravilhoso.~You did a wonderful job.
37~Este apartamento é um bom investimento.~This apartment is a good investment.~~@m4:investment
38~O investimento foi muito alto.~The investment was very high.~~@m4:investment
39~Comprei uma câmera digital.~I bought a digital camera.
40~Meu relógio é digital.~My {watch|clock} is digital.
41~O problema continua em aberto.~The problem remains {open|unsolved|unresolved}.
42~Qual foi o placar do jogo?~What was {the score of the game|the game score}?
43~Temos quartos separados.~We have separate rooms.
44~Separe o lixo antes de jogar fora.~{Separate|Sort} the trash {before you throw it out|before throwing it out}.
45~Clique aqui para continuar.~Click here to continue.
46~Ouvi um clique na porta.~I heard a click at the door.
47~Essa cor está na moda.~{That|This} color is {in fashion|in style|fashionable}.
48~Ela quer ganhar peso.~She wants to gain weight.
49~Não temos nada a ganhar com isso.~We have nothing to gain {from|by|with} {that|this|it}.
50~Ele é uma boa alma.~He is a good soul.
51~Não havia uma alma na rua.~There was not a soul in the street.
52~Não espalhe essa mentira.~Do not spread {that|this} lie.
53~O fogo se espalhou rapidamente.~The fire spread quickly.
54~Ela comprou uma blusa branca.~She bought a white blouse.
55~Falta um botão na sua blusa.~{There is a button missing|A button is missing} {from|on} your blouse.
56~Ele usou uma gravata-borboleta no casamento.~He wore a {bow tie|bowtie} {to|at} the wedding.
57~A fivela do cinto é de metal.~{The belt buckle|The buckle of the belt|The buckle on the belt} is {metal|made of metal}.
58~A fivela do meu sapato quebrou.~{The buckle on my shoe|The buckle of my shoe|My shoe buckle} {broke|has broken|is broken}.
59~O punho da camisa está sujo.~The shirt cuff is dirty.
60~Ele dobrou os punhos da camisa.~He {rolled up|folded} {his shirt cuffs|the cuffs of his shirt|the shirt cuffs}.
61~O punho da jaqueta está rasgado.~{The jacket cuff|The cuff of the jacket} is {torn|ripped}.
62~Ponha o capuz, está chovendo.~{Put your hood up|Put up your hood|Put on your hood|Put your hood on}, it is raining.
63~Meu casaco tem um capuz.~My coat has a hood.
64~O menino escondeu o rosto no capuz.~The boy hid his face in {his|the} hood.
65~Minha avó fez este cardigã.~My grandmother made this cardigan.
66~Estou usando um moletom cinza.~I am wearing a gray sweatshirt.
67~Posso pegar seu moletom emprestado?~Can I borrow your sweatshirt?
68~Ela vai à academia de legging.~She goes to the gym {in|wearing} leggings.
69~Comprei uma legging preta.~I bought {black leggings|a pair of black leggings}.
70~O menino está usando um macacão jeans.~The boy is wearing {denim overalls|jean overalls|a pair of denim overalls}.
71~O pintor usa um macacão velho.~The painter {wears|is wearing} {old overalls|an old pair of overalls}.
72~Meu macacão está sujo de tinta.~My overalls {have paint on them|are dirty with paint|are covered in paint|are stained with paint}.
73~Preciso lavar minha roupa de baixo.~I need to wash my underwear.
74~Ela está usando meia-calça preta.~She is wearing black {tights|pantyhose}.
75~Ela usou meias compridas no inverno.~She wore {stockings|long stockings|long socks} in the winter.
76~Há um furo na minha meia comprida.~There is a hole in my {stocking|long sock}.
77~Minha camisola é muito confortável.~My nightgown is very comfortable.
78~A menina dormiu de camisola.~The girl slept {in her nightgown|in a nightgown|wearing her nightgown|wearing a nightgown}.
79~Meu tênis direito sumiu.~My right sneaker {disappeared|has disappeared|is missing|is gone}.
80~Ela não usa salto alto no trabalho.~She does not wear high heels {to|at} work.
81~Ele foi à praia de chinelo.~He went to the beach {in|wearing} flip flops.
82~Perdi um pé do chinelo.~I lost {one flip flop|a flip flop|one of my flip flops}.
83~O bebê está usando luvinhas.~The baby is wearing {mittens|gloves|little gloves}.
84~Perdi uma luva da minha filha.~I lost {one of my daughter's mittens|one of my daughter's gloves|my daughter's mitten|my daughter's glove}.
85~Vou pôr um gorro por causa do frio.~I {am going to|will} {wear|put on} a beanie because of the cold.
86~Aquele gorro vermelho é meu.~That red beanie is mine.
87~Ele nunca tira o gorro.~He never takes off {his|the} beanie.
88~A noiva usou um véu branco.~The bride wore a white veil.
89~O véu dela era muito longo.~Her veil was very long.
90~O cachorro está usando uma bandana.~The dog is wearing a bandana.
91~Amarrei uma bandana no pescoço.~I tied a bandana {around|on} my neck.
92~Minha avó sempre usa um broche.~My grandmother always wears a brooch.
93~Ela perdeu o broche de ouro.~She lost {her|the} gold brooch.
94~Ela usa um pingente em forma de coração.~She {wears|is wearing} a {heart pendant|heart shaped pendant|pendant in the shape of a heart}.
95~O pingente é de prata.~The pendant is {silver|made of silver}.
96~Ele me deu um pingente no meu aniversário.~He gave me a pendant {for|on} my birthday.
97~Meu pai leva uma pasta para o escritório.~My father {takes|carries} a briefcase to the office.
98~Os documentos estão na maleta.~The {papers|documents} are in the briefcase.
99~Uso lentes de contato há dois anos.~{I have worn|I have been wearing|I have used|I have been using} contact lenses for two years.
100~Perdi uma lente de contato.~I lost a contact lens.
101~Ela prendeu o cabelo com um grampo.~{She put a hairpin in her hair|She pinned her hair with a hairpin|She held her hair with a hairpin|She tied her hair with a hairpin}.
102~Há um grampo no banheiro.~There is a hairpin in the bathroom.
103~Preciso ter paciência.~I need to {have patience|be patient}.~~@m104:have
104~Este prêmio é muito importante.~This {award|prize} is very important.
105~Eu realmente amo você.~I {truly|really} love you.
106~O investimento deu certo.~The investment {worked|worked out|paid off|was successful}.~~@m4:investment
107~Devemos permanecer juntos.~We {should|must} {remain|stay} together.
108~O placar está dois a um.~The score is {two to one|two one}.
109~A moda muda todo ano.~Fashion changes every year.
110~Tirei uma nota boa em inglês.~I got a good grade in English.
111~Ela recebeu a nota da prova.~{She got her test grade|She got the test grade|She got the grade for the test|She got her grade on the test}.
112~A história se espalhou pela cidade.~The {story|news} spread {through|around|across|throughout} the city.
113~Essa gravata-borboleta é do meu avô.~{This|That} {bow tie|bowtie} {is my grandfather's|belongs to my grandfather}.
114~O cardigã está na cadeira.~The cardigan is on the chair.
115~Comprei roupa de baixo nova.~I bought new underwear.
116~Comprei um telefone móvel.~I bought a mobile phone.~~@m4:mobile
117~Meu pai comprou um celular.~My father bought a mobile.~~@m4:mobile
`);
add("13",`
1~Vamos ao teatro no sábado.~{We are going|We will go|Let's go} to the theater on Saturday.
2~O cantor subiu ao palco.~The singer {walked onto|walked on|went on|went onto|got on|went up on} the stage.
3~Ela sente medo de ficar no palco.~She is afraid of {being|staying|standing} on the stage.
4~O público bateu palmas.~The audience clapped.
5~Havia muita gente na plateia.~There were a lot of people in the audience.
6~O ator esqueceu as falas.~The actor forgot {his|the} lines.
7~Meu ator favorito está nesse filme.~{The actor I like best|The actor I like the most|My favorite actor} is in {this|that} movie.
8~A última cena me fez chorar.~The last scene made me cry.
9~Quem é o seu personagem preferido?~{Who is the character you like best|Who is your favorite character|Which is your favorite character}?
10~O final do filme é triste.~The ending of the movie is sad.~~@ending
11~Gosto de histórias com final feliz.~I like stories with a happy ending.~~@ending
12~O diretor do filme é francês.~{The director of the movie|The movie's director|The movie director} is French.
13~Ele ficou com todo o crédito pelo trabalho.~He {took|got} all the credit for the {work|job}.
14~Posso comprar a crédito?~Can I {buy|buy it|buy this} on credit?
15~Esta região é muito bonita.~This region is very beautiful.
16~Faz frio nesta região.~It is cold in this region.
17~O trem anda a alta velocidade.~The train {moves|goes|travels|runs} at high speed.
18~Ela é uma pessoa muito positiva.~She is a very positive person.
19~O tour começa às dez.~The tour starts at ten.
20~Não tenho absolutamente nada para fazer.~I have absolutely nothing to do.
21~Há uma praia além daquela colina.~There is a beach beyond that hill.
22~Isso está além da minha capacidade.~{That|This|It} is beyond my {ability|abilities|capacity}.
23~Ele tem uma boa renda.~He has a good income.
24~Com certeza vou à sua festa.~I {will definitely|am definitely going to} {come|go} to your party.
25~Esse é definitivamente o meu favorito.~{This|That} is definitely {the one I like best|my favorite}.
26~Ela definitivamente não sabe cozinhar.~She definitely cannot cook.
27~Gosto de frutas, especialmente de manga.~I like {fruit|fruits}, {particularly|especially} {mango|mangoes}.
28~Não estou particularmente cansado.~I am not {particularly|especially} tired.
29~Geralmente acordo cedo.~{I generally|I usually|Generally, I|Usually, I} wake up early.
30~De modo geral, gostei do hotel.~{Generally|In general|Overall}, I liked the hotel.
31~Uma senhora idosa me pediu ajuda.~An old lady asked me for help.
32~Boa tarde, senhoras.~Good afternoon, ladies.
33~Quem é aquela senhora de chapéu?~Who is that lady {in the hat|in a hat|with the hat|with a hat|wearing a hat}?
34~Que material é este?~What material is this?
35~O professor entregou o material da aula.~The teacher {handed out|gave out|delivered} the {class material|material for the class}.
36~O celular novo tem muitos recursos.~The new phone has many features.
37~Essa é a melhor característica da casa.~{That|This} is the best {feature|characteristic} of the house.
38~Você precisa levar isso a sério.~You need to take {this|that|it} seriously.
39~Ele está seriamente doente.~He is seriously sick.
40~Não seja burro!~Do not be {stupid|dumb}!
41~Fiz uma pergunta idiota.~I asked a stupid question.
42~Que ideia estúpida!~What a stupid idea!
43~Fale devagar e claramente.~Speak slowly and clearly.
44~O comercial passa antes do filme.~The commercial {plays|comes on|is shown|runs} before the movie.
45~Esta é uma área comercial.~This is a commercial area.
46~Meu avô vai fazer uma operação.~My grandfather {is going to|will} have an operation.
47~A operação levou três horas.~The operation took three hours.
48~O casamento deles durou vinte anos.~Their marriage lasted twenty years.
49~O casamento é bom.~{Marriage|The marriage} is good.
50~É necessário chegar cedo.~It is necessary to arrive early.
51~Não é necessário pagar agora.~It is not necessary to pay now.
52~O sol queimou a minha pele.~The sun burned my skin.
53~Fico contente em ver você.~I am {glad|happy} to see you.
54~Estou feliz que você veio.~I am {glad|happy} you came.
55~Só preciso do básico.~I {only|just} need the basics.
56~Este é um curso de inglês básico.~This is a basic English course.
57~Ela se vestiu de fada.~She {dressed up|dressed} as a fairy.
58~O elfo mora na floresta.~The elf lives in the forest.
59~Os duendes ajudam o sapateiro.~The elves help the shoemaker.
60~A Branca de Neve mora com sete anões.~Snow White lives with seven {dwarfs|dwarves}.
61~O vampiro tem medo do sol.~The vampire is afraid of the sun.
62~Ele se fantasiou de vampiro.~He {dressed up|dressed} as a vampire.
63~Vi um filme de zumbis ontem.~I watched a zombie movie yesterday.
64~De manhã, pareço um zumbi.~In the morning, I look like a zombie.
65~A múmia está no museu.~The mummy is in the museum.
66~Ele fez um desenho do diabo.~{He drew a picture of the devil|He made a drawing of the devil|He drew the devil}.
67~Falando no diabo!~{Speak of the devil|Speaking of the devil|Talk of the devil}!
68~O unicórnio só existe nas histórias.~The unicorn {only exists|exists only} in {stories|the stories}.
69~O gênio saiu da lâmpada.~The genie came out of the lamp.
70~O gênio me deu três desejos.~The genie gave me three wishes.
71~Meu filho quer ser um super-herói.~My son wants to be a superhero.
72~Quem é o seu super-herói favorito?~{Who is the superhero you like best|Who is your favorite superhero|Which is your favorite superhero}?
73~O filme é sobre um alienígena.~The movie is about an alien.
74~Você acredita em extraterrestres?~Do you believe in aliens?
75~Os homens das cavernas faziam fogo.~{Cavemen|The cavemen} {made|used to make} fire.
76~Ele se veste como um homem das cavernas.~He dresses like a caveman.
77~O ninja pulou o muro.~The ninja {jumped over|jumped} the wall.
78~O mágico perdeu a varinha.~The magician lost {his|the} {wand|magic wand}.
79~A bruxa voa numa vassoura.~The witch flies on a {broomstick|broom}.
80~A vassoura de bruxa está atrás da porta.~{The witch's broomstick|The witch's broom|The broomstick} is behind the door.
81~A bruxa mexe o caldeirão.~The witch {stirs|is stirring} the cauldron.
82~A sopa está fervendo no caldeirão.~The soup is boiling in the cauldron.
83~A bruxa preparou uma poção.~The witch made a potion.
84~A poção tem um gosto horrível.~The potion {tastes horrible|has a horrible taste}.
85~Dizem que a casa tem uma maldição.~They say the house has a curse.
86~O rei está sentado no trono.~The king is sitting on the throne.
87~O cavaleiro caiu no fosso.~The knight fell into the moat.
88~Baixem a ponte levadiça!~Lower the drawbridge!
89~A ponte levadiça está fechada.~The drawbridge is closed.
90~O vampiro dorme num caixão.~The vampire sleeps in a coffin.
91~O caixão é muito pesado.~The coffin is very heavy.
92~O nome dele está na lápide.~His name is on the tombstone.
93~Colocamos flores na lápide.~We put flowers on the tombstone.
94~A mulher olhou para a bola de cristal.~The woman looked {into|at} the crystal ball.
95~Não tenho uma bola de cristal.~I do not have a crystal ball.
96~Tenho que escrever uma redação.~I have to write an essay.
97~O ensaio dela ganhou um prêmio.~Her essay won a prize.
98~Este poema é muito antigo.~This poem is very old.
99~Ela estuda obras literárias.~She studies literary works.
100~Ele ganhou um prêmio literário.~He won a literary prize.
101~A narrativa do livro é lenta.~The narrative of the book is slow.
102~Essa expressão é muito usada.~{This|That} {phrase|expression} is {used a lot|widely used}.
103~Aprendi uma expressão nova hoje.~I learned a new {phrase|expression} today.
104~Precisamos de mais diálogo na família.~We need more {dialog|dialogue} in the family.
105~Fui a uma palestra sobre o clima.~I went to a lecture {about the weather|about the climate|on the climate}.
106~A aula do professor durou duas horas.~{The professor's lecture|The teacher's lecture|The teacher's class|The professor's class} lasted two hours.
107~Ela fez um comentário engraçado.~She made a funny {remark|comment}.
108~Não gostei daquele comentário.~I did not like that {remark|comment}.
109~A música tem três estrofes.~The song has three verses.
110~Leia o primeiro verso, por favor.~Read the first {verse|line}, please.
111~Estou lendo a biografia de um cantor.~I am reading {a biography of a singer|a singer's biography}.
112~Quem escreveu essa biografia?~Who wrote {this|that} biography?
113~O presidente publicou uma autobiografia.~The president published an autobiography.
114~A autobiografia dele começa na infância.~His autobiography starts {in his childhood|in childhood|with his childhood}.
115~Minha avó sabia muitas fábulas.~My grandmother knew many fables.
116~Isso é um mito.~{That|This|It} is a myth.
117~Quem é o protagonista da história?~Who is the protagonist of the story?
118~Essas duas palavras rimam.~{These|Those} two words rhyme.
119~As crianças gostam de poemas com rimas.~{Kids|The kids} like poems with rhymes.
120~"O tempo é um rio" é uma metáfora.~"Time is a river" is a metaphor.
121~Faça um esboço antes de escrever.~{Make|Do} an outline {before you write|before writing}.
122~Este é o roteiro da minha redação.~This is the outline {of|for} my essay.
123~Você pode resumir o filme?~Can you summarize the movie?
124~Vou resumir a história em cinco linhas.~I {will|am going to} summarize the story in five lines.
125~Li um trecho do livro.~I read an excerpt from the book.
126~Meu pai sempre repete o mesmo provérbio.~My father always repeats the same proverb.
127~Você conhece esse provérbio?~Do you know {this|that} proverb?
128~Os jovens usam muita gíria.~Young people use a lot of slang.
129~Essa gíria é nova para mim.~{This|That} slang is new {to|for} me.
130~Quero aumentar o meu vocabulário.~I want to {improve|increase|expand|build} my vocabulary.
131~Este livro tem um vocabulário fácil.~This book has {easy vocabulary|an easy vocabulary}.
132~Ler ajuda a aprender vocabulário.~Reading {helps you learn|helps to learn|helps learn} vocabulary.
133~Sua pronúncia está ótima.~Your pronunciation is great.
134~Ele fala com um sotaque forte.~He speaks with a strong accent.
135~Gosto do seu sotaque.~I like your accent.
136~A plateia ficou em silêncio.~The audience {was quiet|fell quiet|stayed quiet|remained quiet}.
137~O ator é muito jovem.~The actor is very young.
138~O final é uma surpresa.~The ending is a surprise.~~@ending
139~Gostei do final.~I liked the ending.~~@ending
140~Esqueci o final da história.~I forgot the ending of the story.~~@ending
141~Quer um pouco de pipoca?~Do you want {some|a little|a bit of} popcorn?
142~O crédito é todo dela.~{The credit is all hers|All the credit is hers}.
143~Terminei quase tudo.~I finished nearly everything.
144~A região é famosa pelo vinho.~The region is {known|famous|well known} for its wine.
145~Qual é a velocidade do carro?~What is the speed of the car?
146~Tente ser mais positivo.~Try to be more positive.
147~Fizemos um tour pela cidade.~We {took|did|went on} a tour {of|around} the city.
148~Absolutamente não!~Absolutely not!
149~A renda da família caiu.~{The family's income|The family income|The income of the family} {went down|has gone down|fell|has fallen|dropped|decreased}.
150~Ela disse tudo claramente.~She said everything clearly.
151~Vi um comercial engraçado.~I {saw|watched} a funny commercial.
152~A pele do bebê é macia.~{The baby's skin|The skin of the baby} is soft.
153~Os anões trabalham na mina.~The {dwarfs|dwarves} work in the mine.
154~A múmia é muito antiga.~The mummy is very old.
155~Os diabos têm chifres nos desenhos.~{Devils|The devils} have horns in {drawings|the drawings|cartoons}.
156~Há um unicórnio no desenho dela.~There is a unicorn in her drawing.
157~A varinha é muito antiga.~The wand is very old.
158~A poção está no frasco.~The potion is in the {bottle|flask|jar}.
159~A múmia traz uma maldição.~The mummy brings a curse.
160~O trono é de ouro.~The throne is {made of gold|gold|golden}.
161~O fosso tem muita água.~The moat has a lot of water.
162~A ponte levadiça está aberta.~The drawbridge is open.
163~Há um rato na masmorra.~There is a {rat|mouse} in the dungeon.
164~Ele passou dez anos numa masmorra.~He spent ten years in a dungeon.
165~Minha redação ficou curta.~My essay {is|was|turned out|came out|ended up} short.
166~Ela leu um poema na aula.~She read a poem in class.
167~A narrativa começa no inverno.~The narrative begins in the winter.
168~O diálogo é importante.~{Dialog|Dialogue} is important.
169~Ele fez um comentário sobre o meu cabelo.~He made a {remark|comment} about my hair.
170~Conte uma fábula para as crianças.~{Tell the kids a fable|Tell a fable to the kids}.
171~Essa história é um mito.~{That|This} story is a myth.
172~Que bela metáfora!~What a beautiful metaphor!
173~Onde está o manuscrito?~Where is the manuscript?
174~Ele perdeu o manuscrito no trem.~He lost the manuscript {on|in} the train.
175~O manuscrito dela virou um livro.~Her manuscript {became|turned into} a book.
176~A pronúncia dessa palavra é difícil.~{The pronunciation of this word|The pronunciation of that word|This word's pronunciation} is difficult.
177~Falta quase uma hora.~{There is nearly an hour left|There is nearly one hour left|There is nearly an hour to go}.
178~O tour pelo museu é de graça.~{The museum tour|The tour of the museum|The tour around the museum|The tour through the museum} is free.
179~O ninja usa roupa preta.~The ninja wears {black|black clothes|black clothing}.
180~Ele leu uma fábula antes de dormir.~He read a fable {before bed|before going to bed|before sleeping|before going to sleep}.
181~No fim, a protagonista vai embora.~In the end, the protagonist {goes away|leaves}.
182~O trecho é do primeiro capítulo.~The excerpt is from the first chapter.
183~Escolha um trecho do livro.~Pick an excerpt from the book.
184~A fada tem um vestido azul.~The fairy has a blue dress.
`);
add("9",`
180~Não passe do limite de velocidade.~Do not {go over|exceed|pass|break|go above} the speed limit.
`);
add("15",`
1~Li um artigo sobre abelhas.~I read an article about bees.
2~O artigo dela saiu no jornal.~Her article {came out|was published|appeared} in the newspaper.
3~O repórter fez várias perguntas.~The reporter asked {many|several} questions.
4~A vizinha adora uma fofoca.~The neighbor loves gossip.
5~Pelo visto, ele já foi embora.~Apparently, he {has already left|already left|has already gone}.
6~Ela estava doente, ao que parece.~{She was sick, apparently|Apparently, she was sick}.
7~É claro que eu quero ir.~{Obviously|Of course}, I want to go.
8~Ele obviamente não estudou.~{He obviously did not study|Obviously, he did not study}.
9~Essa é uma boa opção.~{That|This} is a good option.
10~Não temos outra opção.~We {have no other option|do not have another option}.
11~O vencedor ganha uma bicicleta.~The winner {gets|wins} a bicycle.
12~O filme é extremamente longo.~The movie is extremely long.
13~Estou extremamente cansado.~I am extremely tired.
14~Este colchão é bem firme.~This mattress is very firm.
15~Meu primo trabalha num escritório de advocacia.~My cousin works {at|in|for} a law firm.
16~Falar duas línguas é uma vantagem.~Speaking two languages is an advantage.
17~A vantagem deste carro é o preço.~The advantage of this car is the price.
18~Meu professor teve uma grande influência sobre mim.~My teacher had a {great|big|huge} influence {on|over} me.
19~O tempo influencia o meu sono.~The weather influences my sleep.
20~Este é o item mais barato da loja.~This is the cheapest item {in|of} the store.
21~O nascimento do bebê foi em maio.~{The baby's birth|The birth of the baby} was in May.
22~Ela escreve num diário toda noite.~She writes in a {journal|diary} every night.
23~O estudo saiu numa revista científica.~The study {came out|was published} in a {science|scientific} {journal|magazine}.
24~A duração do filme é de duas horas.~{The length of the movie|The duration of the movie|The movie's length} is two hours.
25~Este pássaro é muito raro.~This bird is very rare.
26~Quero a minha carne malpassada.~I want my {meat|steak} rare.
27~Essa moeda é rara.~That coin is rare.
28~A carne está dura.~The meat is tough.
29~A conexão está ruim.~The connection is bad.
30~Há uma ligação entre os dois fatos.~There is a {connection|link} between the two facts.
31~Eles mandaram ajuda para a cidade.~They sent {aid|help} to the city.
32~Os médicos prestaram os primeiros auxílios.~The doctors {gave|provided} {first aid|the first aid}.
33~A conversa foi muito agradável.~The conversation was very {nice|pleasant}.
34~Não deixe o copo na beira da mesa.~Do not leave the glass {on|at} the edge of the table.
35~A casa fica na beira da estrada.~The house is {at|on|by} the edge of the road.
36~A bruxa da história é má.~The witch {in|from|of} the story is {evil|wicked|bad}.
37~O bem sempre vence o mal.~Good always {beats|defeats|wins over} evil.
38~Essa ideia me empolga muito.~{That|This} idea excites me a lot.
39~Vou amar você para sempre.~I {will|am going to} love you forever.
40~Deixei minhas chaves em algum lugar.~I left my keys somewhere.
41~Vamos para algum lugar tranquilo.~Let's go somewhere quiet.
42~O centro da maçã está ruim.~The apple core is {bad|rotten}.
43~O núcleo da Terra é muito quente.~{The Earth's core|The core of the Earth} is very hot.
44~O jantar estava excelente.~{Dinner|The dinner} was excellent.
45~Ela é uma excelente professora.~She is an excellent teacher.
46~O leite está na geladeira.~The milk is in the refrigerator.
47~Nossa geladeira quebrou.~Our refrigerator {broke down|broke|is broken|has broken}.
48~Ponha a carne no congelador.~Put the meat in the freezer.
49~Há sorvete no freezer.~There is ice cream in the freezer.
50~A panela está no fogo.~The {saucepan|pan|pot} is on the {stove|heat|fire}.
51~Esquente o leite numa panela.~{Heat|Heat up|Warm} the milk in a {saucepan|pan|pot}.
52~Fritei os ovos na frigideira.~I fried the eggs in the frying pan.
53~A frigideira ainda está quente.~The frying pan is still hot.
54~Sirva a sopa com a concha.~Serve the soup with {the|a} ladle.
55~Onde está a concha de sopa?~Where is the {ladle|soup ladle}?
56~Use a espátula de madeira.~Use the wooden spatula.
57~Bata os ovos com o batedor.~Beat the eggs with {a|the} whisk.
58~Este batedor é pequeno demais.~This whisk is too small.
59~Passe o queijo no ralador.~{Use the grater on the cheese|Grate the cheese|Grate the cheese with the grater|Grate the cheese on the grater}.
60~Cuidado com o ralador.~{Watch out for|Be careful with|Careful with} the grater.
61~O descascador de batatas sumiu.~The potato peeler {disappeared|has disappeared|is missing|is gone}.
62~Use o descascador para a cenoura.~Use the peeler {on|for} the carrot.
63~Você tem um saca-rolhas?~Do you have a corkscrew?
64~Não encontro o saca-rolhas.~I cannot find the corkscrew.
65~Preciso de um abridor de latas.~I need a can opener.
66~O abridor de latas está na gaveta.~The can opener is in the drawer.
67~Minha avó usa um rolo de massa de madeira.~My grandmother uses a wooden rolling pin.
68~Corte a cebola na tábua.~Cut the onion on the {cutting board|chopping board|board}.
69~O escorredor está na pia.~The colander is in the sink.
70~Use o copo medidor para o leite.~{Use a measuring cup for the milk|Use the measuring cup for the milk}.
71~O copo medidor é de vidro.~The measuring cup is {glass|made of glass}.
72~A batedeira está fazendo barulho.~The mixer is making {a noise|noise}.
73~Faça o bolo na batedeira.~Make the cake {with|in} the mixer.
74~Quero uma colher de chá para o café.~I want a teaspoon for {my|the} coffee.
75~O pires está quebrado.~The saucer is broken.
76~Ponha a xícara no pires.~Put the cup on the saucer.
77~Há um jarro de suco na mesa.~There is a {jug|pitcher} of juice on the table.
78~Encha a jarra com água.~{Fill|Fill up} the {jug|pitcher} with water.
79~Levei café na garrafa térmica.~I {took|brought|carried} coffee in {a|the} thermos.
80~Minha lancheira é azul.~My {lunchbox|lunch box} is blue.
81~Ele esqueceu a marmita em casa.~He {forgot|left} his {lunchbox|lunch box} at home.
82~Você sabe comer com pauzinhos?~Can you eat with chopsticks?
83~Os pauzinhos são de madeira.~The chopsticks are {wooden|made of wood|wood}.
84~Há um palito de dente na mesa.~There is a toothpick on the table.
85~Ele sempre usa palito depois de comer.~He always uses {a toothpick|toothpicks} after {eating|he eats}.
86~Cubra o frango com papel-alumínio.~Cover the chicken with {foil|aluminum foil|aluminium foil|tin foil}.
87~A rolha saiu voando.~The cork flew out.
88~Este chapéu é feito de cortiça.~This hat is made {of|from} cork.
89~Não consigo tirar a rolha da garrafa.~I cannot {get|take|pull} the cork out of the bottle.
90~Ele é o vencedor da corrida.~He is the winner of the race.
91~Há um item faltando.~{There is one item missing|There is an item missing|One item is missing|An item is missing}.
92~O comprimento está certo.~The length is {right|correct}.
93~Meu chefe é um homem duro.~My boss is a tough man.
94~Preciso ter uma conversa com você.~I need to have a conversation with you.
95~Quero morar aqui para sempre.~I want to live here forever.
96~Onde está a espátula?~Where is the spatula?
97~Onde está o rolo de massa?~Where is the rolling pin?
98~A tábua de corte está suja.~The {cutting board|chopping board} is dirty.
99~O escorredor é de metal.~The colander is {metal|made of metal}.
100~A colher de chá está na xícara.~The teaspoon is in the cup.
101~Minha garrafa térmica sumiu.~My thermos {disappeared|has disappeared|is missing|is gone}.
102~O papel-alumínio acabou.~{We are out of|We ran out of|We have run out of} {foil|aluminum foil}
103~Que dia de sorte!~What a lucky day!~~@m5:lucky
104~Ele é um homem de sorte.~He is a lucky man.~~@m5:lucky
105~A notícia vai empolgar a todos.~The {news|story} {is going to|will} excite everyone.
106~O nascimento dela mudou nossa vida.~Her birth changed our {life|lives}.
107~Se a geladeira quebrar, ligue para mim.~If the refrigerator {breaks down|breaks}, call me.
`);
add("10",`
174~Que sortudo!~{Lucky you|Lucky him|What a lucky guy}!
175~Sou uma pessoa sortuda.~I am a lucky person.
`);
add("17",`
1~A garrafa térmica mantém a água quente.~The {thermos|thermos bottle|thermos flask} keeps the water hot.
2~Aproveite a viagem.~Enjoy {your|the} trip.
3~Sugiro que a gente vá cedo.~I suggest {we go|that we go|we should go|that we should go} early.
4~Ele pode recusar a oferta.~He can refuse the offer.
5~Não pinte as unhas agora.~Do not paint your nails now.
6~Ela quebrou a unha.~She broke {a|her} nail.
7~Preciso de um prego e um martelo.~I need a nail and a hammer.
8~Qual é a melhor rota até o aeroporto?~What is the best route to the airport?
9~O ônibus mudou de rota.~The bus changed {its route|route}.
10~Procurei em todo lugar.~I {looked|searched} everywhere.
11~Há flores em todo lugar.~There are flowers everywhere.
12~Estou me sentindo fraco.~I {am feeling|feel} weak.
13~O café está fraco.~The coffee is weak.
14~O sinal do celular aqui é fraco.~The phone signal {here is weak|is weak here}.
15~Não posso me comprometer com isso.~I cannot commit to {that|this|it}.
16~Todos são iguais perante a lei.~{Everyone is|All are|All people are} equal {before|under} the law.
17~O barulho afeta o meu sono.~The noise affects my sleep.
18~Isso não me afeta.~{That|This|It} does not affect me.
19~Precisamos determinar o preço.~We need to determine the price.
20~Sente-se direito.~Sit {properly|down properly}.
21~Ela tem muito talento para a música.~She has a lot of talent for music.
22~Que talento!~What {talent|a talent}!
23~Vamos eleger um novo presidente.~{We are going to|We will|Let's} elect a new president.
24~Eles me elegeram capitão.~They elected me {captain|as captain}.
25~Isso é falso.~{That|This|It} is false.
26~A polícia achou documentos falsos.~The police found {false|fake} {papers|documents}.
27~Que vista incrível!~What an incredible view!
28~Ele é incrível com as crianças.~He is incredible with kids.
29~Ligue quando quiser.~{Call me|Call} whenever you {want|like}.
30~Sempre que venho aqui, chove.~Whenever I come here, it rains.
31~A temperatura caiu para zero.~The temperature {dropped|fell} to zero.
32~Há um gigante na história.~There is a giant in the story.
33~A empresa é uma gigante.~The company is a giant.
34~Só tenho um problema pequeno.~{I only have|I just have|I have only|I have just} a minor problem.
35~Moramos em frente à escola.~We live {opposite|across from|in front of} the school.
36~Meu gosto é o oposto do seu.~My taste is the opposite of yours.
37~Quente é o contrário de frio.~Hot is the opposite of cold.
38~Precisamos cuidar de nós mesmos.~We need to take care of ourselves.
39~O sinal está fraco.~The signal is weak.
40~Ele estava bêbado ontem à noite.~He was drunk last night.
41~Não dirija bêbado.~Do not drive drunk.
42~Dormir bem é essencial.~{Sleeping well is essential|It is essential to sleep well}.
43~A água é essencial para a vida.~Water is essential {to|for} life.
44~Ele não conseguiu dormir.~He was unable to sleep.
45~Não tenho como ir hoje.~I am unable to go today.
46~Ela está chateada comigo.~She is upset {with|at} me.
47~A notícia o deixou chateado.~{The news upset him|The news made him upset|The news made him sad}.
48~O ciclo da água começa no mar.~The water cycle begins in the sea.
49~Gosto de pedalar no parque.~I like to cycle in the park.
50~Estamos em perigo.~We are in danger.
51~Fumar é um perigo para a saúde.~Smoking is a danger {to|for} {your health|health}.
52~Plantei um girassol no jardim.~I planted a sunflower in the garden.
53~Ela colheu uma margarida.~She picked a daisy.
54~Há margaridas perto da cerca.~There are daisies near the fence.
55~Ele me deu uma tulipa vermelha.~He gave me a red tulip.
56~O lírio tem um cheiro forte.~The lily has a strong smell.
57~Há lírios no vaso.~There are lilies in the vase.
58~Minha mãe cuida das orquídeas.~My mother takes care of the orchids.
59~As violetas estão na janela.~The violets are {in|on|at|by} the window.
60~Ganhei um vaso de violetas.~I got a pot of violets.
61~Encontrei um trevo de quatro folhas.~I found a four-leaf clover.
62~O trevo dá sorte.~{A|The} clover brings {luck|good luck}.
63~Há uma samambaia na sala.~There is a fern in the living room.
64~A pedra está coberta de musgo.~The {rock|stone} is covered {in|with} moss.
65~A hera cobre o muro.~{The ivy|Ivy} covers the wall.
66~A casa está cheia de hera.~The house is {covered in|covered with|full of} ivy.
67~Cortei a hera da janela.~I cut the ivy {off|from} the window.
68~O panda come bambu.~{The panda eats|Pandas eat|A panda eats} bamboo.
69~A cadeira é de bambu.~The chair is {|made of|made from} bamboo.
70~Há um carvalho velho no parque.~There is an old {oak|oak tree} in the park.
71~A mesa é de carvalho.~The table is {|made of|made from} oak.
72~O pinheiro está cheio de neve.~{The pine|The pine tree} is {covered in|covered with|full of} snow.
73~Acampamos embaixo de um pinheiro.~We camped under {a pine|a pine tree}.
74~O salgueiro fica perto do rio.~The {willow|willow tree} is near the river.
75~Há uma palmeira na praia.~There is a palm tree {on|at} the beach.
76~O coqueiro é muito alto.~The {palm tree|coconut palm|coconut tree} is very tall.
77~O cachorro trouxe um graveto.~The dog brought {a twig|a stick}.
78~A roseira está cheia de botões.~The {rose plant|rose bush|rosebush} {has many|has a lot of|is full of} buds.
79~Este botão vai abrir amanhã.~This bud {will|is going to} open tomorrow.
80~Uma pétala caiu no chão.~A petal fell {to|on} the {ground|floor}.
81~A rosa perdeu as pétalas.~The rose lost its petals.
82~A rosa tem espinhos.~{The|A} rose has thorns.
83~Um espinho cortou meu dedo.~A thorn cut my finger.
84~O caule da flor quebrou.~{The stem of the flower|The flower stem|The flower's stem} broke.
85~Corte a haste da rosa.~Cut {the stem of the rose|the rose stem|the rose's stem}.
86~O gato se escondeu na moita.~The cat hid in the {bush|bushes}.
87~Há um arbusto na frente da casa.~There is a bush in front of the house.
88~O esquilo pegou uma bolota.~The squirrel {took|picked up|got|grabbed} an acorn.
89~Há bolotas debaixo do carvalho.~There are acorns under the {oak|oak tree}.
90~As crianças juntaram pinhas.~The kids collected {pinecones|pine cones}.
91~Uma pinha caiu na minha cabeça.~A {pinecone|pine cone} fell on my head.
92~Sentei num toco de árvore.~I sat on {a tree stump|a stump}.
93~Eles tiraram o toco do quintal.~They {removed the stump from|took the stump out of} the yard.
94~A trepadeira subiu pelo muro.~The vine climbed up the wall.
95~Ela recusou a oferta.~She {turned down|refused} the offer.
96~Vou recusar o emprego.~{I am going to|I will} refuse the job.
97~O balde está vazio.~The bucket is empty.
98~Vou a todo lugar de bicicleta.~I go everywhere by bicycle.
99~Meu pai está muito fraco.~My father is very weak.
100~Ela não quer se comprometer.~She does not want to {commit|commit herself}.
101~Temos direitos iguais.~We have equal rights.
102~Vamos determinar um dia.~{We are going to|We will|Let us} determine a {day|date}.
103~Faça o trabalho direito.~Do the {job|work} properly.
104~O número começa com zero.~The number starts with {zero|a zero}.
105~Temos um pequeno problema.~We have a minor issue.
106~Fizemos tudo nós mesmos.~We did everything {ourselves|by ourselves}.
107~Os girassóis são amarelos.~{Sunflowers|The sunflowers} are yellow.
108~A tulipa é a flor que ela mais gosta.~{The tulip is the flower she likes most|The tulip is the flower she likes the most|The tulip is her favorite flower}.
109~Comprei uma orquídea branca.~I bought a white orchid.
110~A samambaia é verde.~The fern is green.
111~Há musgo no telhado.~There is moss on the roof.
112~Os gravetos são para o fogo.~The twigs are for the fire.
113~A videira dá uvas.~The {vine|grapevine} {gives|produces|grows} grapes.
114~Ele se comprometeu a ajudar.~He {committed|committed himself} to {helping|help}.
115~Você precisa determinar o horário.~You need to determine the time.
116~O salgueiro é muito bonito.~The {willow|willow tree} is very beautiful.
117~Há um salgueiro no parque.~There is a {willow|willow tree} in the park.
`);
add("12",`
176~Um estranho bateu na porta.~A stranger knocked {on|at} the door.
177~Eu me sinto um estranho aqui.~I feel like a stranger here.
178~Já preenchi todos os documentos.~I {have already filled out|already filled out} all the {papers|documents|forms}.
`);
add("16",`
1~Meu colega de turma me emprestou um lápis.~My classmate lent me a pencil.
2~Ela tem um irmão gêmeo.~She has a twin brother.
3~Meu sobrinho tem cinco anos.~My nephew is {five years old|five}.
4~Minha sobrinha está aprendendo a ler.~My niece is learning {to|how to} read.
5~Levei minha sobrinha ao parque.~I took my niece to the park.
6~Um parente nosso mora no Japão.~{A relative of ours|One of our relatives} lives in Japan.
7~O líder do grupo é muito jovem.~{The leader of the group|The group leader|The group's leader} is very young.
8~Há um guarda na porta do banco.~There is a {guard|security guard} at the {bank door|door of the bank|bank entrance}.
9~Qual foi a reação dele?~What was his reaction?
10~Meu assistente vai ligar para você.~My assistant {will|is going to} call you.
11~Ela trabalha como assistente de um dentista.~She works as {a dentist's assistant|a dental assistant|an assistant to a dentist|an assistant for a dentist}.
12~Minha reação inicial foi rir.~My initial reaction was to laugh.
13~O plano inicial era viajar de trem.~The initial plan was to travel by train.
14~Não chute a porta.~Do not kick the door.
15~Há um navio enorme no porto.~There is a massive ship {in|at} the {harbor|port}.
16~Você precisa de roupas adequadas.~You need proper {clothes|clothing}.
17~Esse não é o jeito certo de fazer.~{That|This} is not the proper way {to do it|of doing it}.
18~Um quarto dos alunos faltou.~{A|One} quarter of the students {were|was} {missing|absent}.
19~Você tem uma moeda de vinte e cinco centavos?~{Do you have|Have you got} {a quarter|a quarter coin|a twenty-five cent coin}?
20~Há um rio no meio do vale.~There is a river in the middle of the valley.
21~Eles moram num vale verde.~They live in a green valley.
22~Você pode se sentar em qualquer lugar.~You can {sit|sit down} anywhere.
23~Vimos um urso na floresta.~We saw a bear in the forest.
24~Não suporto esse barulho.~I cannot bear {that|this} noise.
25~Quero propor uma ideia.~I want to propose an idea.
26~Ele vai pedir a namorada em casamento.~He {is going to|will} propose to his girlfriend.
27~Cruzamos a fronteira de carro.~{We crossed the border by car|We drove across the border}.
28~O que você pretende fazer?~What do you intend to do?
29~Não pretendo voltar lá.~I do not intend to go back there.
30~Nunca vi o oceano.~I have never seen the ocean.
31~Preciso falar com um advogado.~I need to talk to {an attorney|a lawyer}.
32~Minha irmã é advogada.~My sister is {an attorney|a lawyer}.
33~O escritor tem um livro novo.~The writer has a new book.
34~Vamos conectar o computador à televisão.~Let's connect the computer {to|with} the television.
35~Essa estrada liga as duas cidades.~{This|That} road connects the two {cities|towns}.
36~Esta caixa contém ferramentas.~This box contains tools.
37~O suco contém muito açúcar.~The juice contains a lot of sugar.
38~A namorada dele é enfermeira.~His girlfriend is a nurse.
39~Vou levar minha namorada ao cinema.~{I am going to|I will} take my girlfriend to the {movies|cinema|movie theater}.
40~O namorado dela é muito simpático.~Her boyfriend is very {nice|friendly}.
41~Você tem namorado?~Do you have a boyfriend?
42~É ilegal estacionar aqui.~{It is illegal to park here|Parking here is illegal}.
43~Vender esse produto é ilegal.~{Selling this product is illegal|Selling that product is illegal|It is illegal to sell this product|It is illegal to sell that product}.
44~Selecione uma opção.~Select an option.
45~O time selecionou dois novos jogadores.~The team selected two new players.
46~A polícia fez um apelo à população.~The police made an appeal to the {people|public|population}.
47~Essa ideia não me agrada.~{That|This} idea does not appeal to me.
48~Preciso dar comida ao gato.~I need to feed the cat.
49~Não alimente os animais.~Do not feed the animals.
50~Há um besouro na janela.~There is a beetle on the window.
51~O menino achou um besouro verde.~The boy found a green beetle.
52~Uma joaninha pousou na minha mão.~A ladybug landed on my hand.
53~A joaninha é vermelha e preta.~The ladybug is red and black.
54~O gafanhoto pulou longe.~The grasshopper jumped far.
55~Os gafanhotos comeram a plantação.~The grasshoppers ate the {crop|crops|plantation}.
56~O grilo cantou a noite toda.~The cricket {sang|chirped} all night.
57~Ouvi um grilo no quarto.~I heard a cricket in the bedroom.
58~Uma libélula voava sobre o lago.~A dragonfly was flying {over|above} the lake.
59~Olhe que libélula bonita.~{Look at that beautiful dragonfly|Look at this beautiful dragonfly|Look what a beautiful dragonfly}.
60~Uma mariposa entrou pela janela.~A moth {came in through|flew in through|got in through|entered through} the window.
61~Um pernilongo me picou.~A mosquito bit me.
62~Cuidado, há uma vespa perto de você.~{Watch out|Be careful|Careful|Look out}, there is a wasp near you.
63~A picada de vespa dói muito.~{A|The} wasp sting hurts a lot.
64~A lagarta está comendo a folha.~The caterpillar is eating the leaf.
65~A lagarta vira borboleta.~{The|A} caterpillar {turns into|becomes} a butterfly.
66~Há uma lagarta verde na planta.~There is a green caterpillar on the plant.
67~Vi uma barata na cozinha.~I saw a cockroach in the kitchen.
68~Ela tem pavor de baratas.~She is terrified of cockroaches.
69~Matei a barata com o sapato.~I killed the cockroach with {my|the|a} shoe.
70~O passarinho está comendo uma minhoca.~The bird is eating a worm.
71~Usamos minhocas para pescar.~We use worms {to fish|for fishing}.
72~Há um verme na maçã.~There is a worm in the apple.
73~O escorpião é perigoso.~The scorpion is dangerous.
74~Encontrei um escorpião no sapato.~I found a scorpion in {my|the} shoe.
75~Há uma lagartixa na parede.~There is a {lizard|gecko} on the wall.
76~O lagarto está tomando sol.~The lizard is {lying in the sun|sunbathing|basking in the sun}.
77~O camaleão muda de cor.~The chameleon changes {color|its color|colors}.
78~Você já viu um camaleão?~Have you ever seen a chameleon?
79~Vimos uma naja no zoológico.~We saw a cobra {at|in} the zoo.
80~Uma água-viva me queimou.~A jellyfish stung me.
81~Há muitas águas-vivas na praia hoje.~There are many jellyfish {at|on} the beach today.
82~A menina achou uma estrela-do-mar.~The girl found a starfish.
83~O cavalo-marinho é muito pequeno.~The seahorse is very small.
84~Meu filho quer ver um cavalo-marinho.~My son wants to see a seahorse.
85~Comemos lula frita.~We {ate|eat} fried squid.
86~A lula soltou uma tinta preta.~The squid {let out|released|squirted|shot out} black ink.
87~Cuidado com as arraias nesta praia.~{Watch out for|Be careful with|Careful with|Look out for} stingrays {on|at} this beach.
88~Ele pescou uma enguia.~He caught an eel.
89~A lagosta está muito cara.~{Lobster is|The lobster is} very expensive.
90~Nunca comi lagosta.~I {have never eaten|never ate} lobster.
91~O arroz com camarão está ótimo.~The rice with shrimp is great.
92~Há uma pérola na ostra.~There is a pearl in the oyster.
93~Ele come ostras com limão.~He eats oysters with lemon.
94~Um estranho me perguntou as horas.~A stranger asked me {the time|for the time|what time it was}.~~@stranger
95~Ela falou com um estranho.~She talked to a stranger.~~@stranger
96~Ele é um estranho para mim.~He is a stranger to me.~~@stranger
97~Meu colega de quarto é músico.~My roommate is a musician.
98~A reação foi rápida.~The reaction was quick.
99~Ele deu um chute na bola.~He {gave the ball a kick|kicked the ball}.
100~A baleia é um animal gigantesco.~{The|A} whale is a massive animal.
101~Ele pode estar em qualquer lugar.~He {could|may|might|can} be anywhere.
102~Ela propôs um plano.~She proposed a plan.
103~A cidade fica perto da fronteira.~The city is near the border.
104~Há muitos peixes no oceano.~There are many fish in the ocean.
105~O gafanhoto é verde.~The grasshopper is green.
106~Há mariposas na parede.~There are moths on the wall.
107~A naja é muito perigosa.~The cobra is very dangerous.
108~Cuidado com a naja.~{Watch out for|Be careful with|Careful with|Look out for} the cobra.
109~A estrela-do-mar é laranja.~The starfish is orange.
110~O cavalo-marinho é um peixe.~{The|A} seahorse is a fish.
111~A arraia é enorme.~The stingray is huge.
112~A enguia é muito comprida.~The eel is very long.
113~O camarão está delicioso.~The shrimp is delicious.
114~O marisco está dentro da concha.~The clam is inside the shell.
115~Comi um marisco na praia.~I ate a clam {at|on} the beach.
116~O nascimento dos gêmeos foi um dia feliz.~The twins' birth was a happy day.
117~Esta porta liga a sala à cozinha.~This door connects the living room {to the|with the|and the} kitchen.
118~Preciso conectar o meu celular.~I need to connect my phone.
`);
add("18",`
1~Preciso descobrir a verdade.~I need to find out the truth.
2~Como você ficou sabendo?~How did you find out?
3~Vou descobrir o preço.~{I will|I am going to} find out the price.
4~Vou buscar as crianças às cinco.~{I will|I am going to} pick up the kids at five.
5~Pegue o papel do chão.~Pick up the paper {from|off} the floor.
6~Tire os sapatos.~Take off your shoes.
7~O avião vai decolar.~The airplane {is going to|will} take off.
8~Não jogue fora esta caixa.~Do not throw away this box.
9~Vamos jogar fora o lixo.~{Let's|We are going to|We will} throw away the trash.
10~Minhas chaves vão aparecer.~My keys {will|are going to} {turn up|show up|appear}.
11~Aumente o volume do rádio.~{Turn up the radio|Turn up the radio volume|Turn up the volume on the radio|Turn up the volume of the radio}.
12~Abaixe o som, por favor.~Please turn down the {music|sound|volume}.
13~Preencha o formulário, por favor.~Please fill out the form.
14~Quem vai cuidar do bebê?~Who {is going to|will} look after the baby?
15~Pode olhar minha mala?~Can you {look after|watch} my {suitcase|bag}?
16~Ela desabou em lágrimas.~She {broke down in tears|burst into tears}.
17~Vamos ficar sem leite.~We {are going to|will} run out of milk.
18~Guarde os brinquedos.~Put away {your|the} toys.
19~Já guardei a louça.~{I have already|I already} put away the dishes.
20~Onde você guardou a tesoura?~Where did you put away the scissors?
21~Ligue o carregador na tomada.~{Plug in the charger|Plug the charger in the outlet|Plug the charger in the socket}.
22~Esqueci de ligar a geladeira.~I forgot to plug in the refrigerator.
23~Não desligue na minha cara.~Do not hang up on me.
24~Ele não apareceu.~He did not show up.
25~Vou montar a barraca.~{I will|I am going to} set up the tent.
26~Eles abriram uma empresa nova.~They set up a new company.
27~A entrega chega amanhã.~The delivery {arrives|will arrive|is arriving} tomorrow.
28~Seja razoável.~Be reasonable.
29~Minha resolução é fazer exercício.~My resolution is to exercise.
30~Qual é a sua resolução de ano novo?~What is {your New Year's resolution|your resolution for the new year}?
31~A recuperação dele foi rápida.~His recovery was fast.
32~Desejo uma boa recuperação.~I wish you a good recovery.
33~Normalmente vou a pé.~I normally {walk|go on foot}.
34~Ela normalmente chega cedo.~She normally arrives early.
35~Quando isso ocorreu?~When did {that|this|it} occur?
36~Acidentes ocorrem todos os dias.~Accidents occur every day.
37~Pessoalmente, prefiro o inverno.~Personally, I prefer {the winter|winter}.
38~Quero falar com ele pessoalmente.~I want to talk to him {personally|in person}.
39~Ler é um dos meus prazeres.~Reading is one of my pleasures.
40~Ao contrário de mim, ele gosta de frio.~Unlike me, he likes {cold weather|the cold}.
41~Esse filme é diferente dos outros.~{This|That} movie is {unlike|different from|different than} the others.
42~Deixe o dinheiro no balcão.~Leave the money on the counter.
43~Há um bolo no balcão da cozinha.~There is a cake on the kitchen counter.
44~É difícil definir essa palavra.~It is hard to define {that|this} word.
45~Depende do clima.~It depends on the weather.
46~Meus filhos dependem de mim.~My kids depend on me.
47~Ele é um especialista em carros.~He is an expert {on|in} cars.
48~Pergunte a um especialista.~Ask an expert.
49~Deite o bebê na cama.~Lay the baby {on the bed|in the bed|in bed}.
50~Alguém se opõe?~Does anyone object?
51~Há uma mulher grávida na fila.~There is a pregnant woman in the line.
52~Ela sente uma dor forte.~She {has|feels} {a severe|severe} pain.
53~Foi um inverno muito rigoroso.~It was a very severe winter.
54~Você vai assistir à reunião?~{Are you going to|Will you} attend the meeting?
55~Eles frequentam a mesma escola.~They attend the same school.
56~Há uma proibição de fumar aqui.~There is {a smoking ban|a ban on smoking} here.
57~Que ideia brilhante!~What a brilliant idea!
58~Ela é uma aluna brilhante.~She is a brilliant student.
59~Este é um dicionário eletrônico.~This is an electronic dictionary.
60~Ele conserta aparelhos eletrônicos.~He {fixes|repairs} electronic {things|devices|equipment}.
61~Gosto de música eletrônica.~I like electronic music.
62~Que pena que você vai embora.~{It is a shame|What a shame} {|that} you are {leaving|going away}.
63~Ele ficou vermelho de vergonha.~He {went|turned|got|became} red with shame.
64~Certamente você se lembra de mim.~{Surely you|You surely} remember me.
65~Perdi o navio de vista.~I lost sight of the ship.
66~Minha visão está fraca.~My {sight|eyesight|vision} is weak.
67~Preciso de uma chave de fenda pequena.~I need a small screwdriver.
68~A chave de fenda está na caixa de ferramentas.~The screwdriver is in the {toolbox|tool box}.
69~O carpinteiro usa um formão.~The carpenter uses a chisel.
70~Passe a lixa na madeira.~Use {sandpaper|the sandpaper} on the wood.
71~Preciso de uma lixa fina.~I need fine sandpaper.
72~Abrimos a caixa com um pé de cabra.~We opened the box with a crowbar.
73~O ladrão usou um pé de cabra.~The thief used a crowbar.
74~A picareta é pesada.~The {pickaxe|pickax} is heavy.
75~Plante a muda usando a pazinha.~Plant the seedling {with|using} {a|the} trowel.
76~A pazinha está no balde.~The trowel is in the bucket.
77~Pinte a parede com o rolo.~Paint the wall with {a|the} {paint roller|roller}.
78~O rolo de pintura está sujo.~The paint roller is dirty.
79~Meça a janela com a trena.~Measure the window with {the|a} {tape measure|measuring tape}.
80~Onde está a fita métrica?~Where is the {tape measure|measuring tape}?
81~A trena tem cinco metros.~The {tape measure|measuring tape} is five meters long.
82~O grampo segura a madeira.~The clamp holds the wood.
83~Preciso de outro grampo sargento.~I need another clamp.
84~Deixe as ferramentas na bancada.~Leave the tools on the workbench.
85~A bancada do meu avô é de madeira.~My grandfather's workbench is {made of wood|wooden|made from wood}.
86~Coloquei um cadeado no portão.~I put a padlock on the gate.
87~Perdi a chave do cadeado.~I lost {the key to the padlock|the key of the padlock|the key for the padlock|the padlock key}.
88~Puxe a alavanca para cima.~Pull the lever up.
89~Esta alavanca não funciona.~This lever does not work.
90~A roldana ajuda a levantar peso.~A pulley helps {to|} lift {heavy things|heavy objects|weight|weights}.
91~A corda passa pela polia.~The rope {goes|passes|runs} through the pulley.
92~Use um funil para encher a garrafa.~Use a funnel to fill the bottle.
93~O funil é de plástico.~The funnel is {plastic|made of plastic}.
94~Meu avô lê com uma lupa.~My grandfather reads with a magnifying glass.
95~O menino olhou a formiga com a lupa.~The boy looked at the ant {through|with} {a|the} magnifying glass.
96~Vimos os pássaros com o binóculo.~We {watched|saw} the birds {with|through} {|the} binoculars.
97~Você trouxe o binóculo?~Did you bring the binoculars?
98~Acendemos o lampião na barraca.~We {lit|light} the lantern in the tent.
99~O lampião iluminava o caminho.~The lantern {lit|lit up|was lighting} the way.
100~O velho lampião está no celeiro.~The old lantern is in the barn.
101~A tocha apagou.~The torch went out.
102~Use capacete de obra aqui.~Wear a hard hat here.
103~O capacete de obra é amarelo.~The hard hat is yellow.
104~Sem capacete ninguém entra.~Nobody {comes in|gets in|goes in|enters} without a hard hat.
105~Use óculos de proteção para cortar madeira.~Wear {goggles|safety goggles|protective goggles} {to cut|when cutting} wood.
106~Meus óculos de natação são azuis.~My swimming goggles are blue.
107~A dobradiça da porta está fazendo barulho.~The door hinge is making {a noise|noise}.
108~A dobradiça está quebrada.~The hinge is broken.
109~Precisamos de uma tábua para a prateleira.~We need a plank for the shelf.
110~Atravessamos o rio sobre uma tábua.~We crossed the river {on|over} a plank.
111~Coloque a câmera no tripé.~Put the camera on the tripod.
112~O tripé é muito leve.~The tripod is very light.
113~A lente da câmera está suja.~The camera lens is dirty.
114~Esta lente é muito cara.~This lens is very expensive.
115~Conecte o cabo na televisão.~Connect the cable to the television.
116~Vá buscar o seu irmão.~Go pick up your brother.
117~Jogue fora o papel velho.~Throw away the old paper.
118~Abaixe a televisão.~Turn down the television.
119~Por favor, preencha o seu nome.~Please fill out your name.
120~Eu cuido do jardim.~I look after the garden.
121~Ligue a luminária na tomada.~{Plug in the lamp|Plug the lamp in the outlet|Plug the lamp in the socket}.
122~Cinquenta reais é um preço razoável.~Fifty {|reais} is a reasonable price.
123~Foi um prazer.~It was a pleasure.
124~Vamos definir um dia.~{Let's|We are going to|We will} {define|set} a {day|date}.
125~Ninguém vai se opor.~Nobody {is going to|will} object.
126~Ela está grávida de cinco meses.~She is five months pregnant.
127~Há uma proibição de animais no hotel.~There is a ban on {pets|animals} in the hotel.
128~Que visão linda!~What a beautiful sight!
129~Esqueci o nosso aniversário de casamento.~I forgot our {anniversary|wedding anniversary}.
130~Fizemos uma festa de aniversário de casamento.~We had {a party for our anniversary|a party for our wedding anniversary|a wedding anniversary party|an anniversary party}.
131~Onde está a chave de fenda?~Where is the screwdriver?
132~O formão é do meu pai.~The chisel is my father's.
133~Ele usa a picareta no jardim.~He uses a {pickaxe|pickax} in the garden.
134~A pazinha de jardim está suja.~The garden trowel is dirty.
135~Comprei um pincel novo.~I bought a new {paintbrush|brush}.~~@m92:paintbrush
136~Onde está o pincel?~Where is the {paintbrush|brush}?~~@m92:paintbrush
137~O pincel está dentro da lata.~The {paintbrush|brush} is inside the can.~~@m92:paintbrush
138~Passe o pincel na porta.~Use the {paintbrush|brush} on the door.~~@m92:paintbrush
139~O grampo está quebrado.~The clamp is broken.
140~Ele acendeu uma tocha.~He lit a torch.
141~Coloque uma tábua aqui.~Put a plank here.
142~A lente está quebrada.~The lens is broken.
143~Alguma coisa vai aparecer.~Something {will|is going to} {turn up|show up}.~~@turn-up
144~Meu pai não apareceu na festa.~My father did not show up at the party.~~@show-up
145~Certamente vai chover.~{It will surely|It is surely going to|Surely it will} rain.
146~A tocha ainda está acesa.~The torch is still {lit|burning}.
147~Não abaixe o volume.~Do not turn down the volume.
148~O carro vai quebrar de novo.~The car {is going to|will} break down again.
149~Vou abaixar o rádio.~{I am going to|I will} turn down the radio.
150~A máquina não vai quebrar.~The machine is not going to break down.
151~O micro-ondas vai quebrar.~The microwave {is going to|will} break down.
`);
add("5",`
182~Joguei fora as frutas podres.~I threw away the {bad|rotten} fruit.
`);
add("2",`
203~Ele apareceu duas horas atrasado.~He {turned up|showed up|arrived|appeared} two hours late.
204~Meu carro quebrou na estrada.~My car broke down on the road.
205~Ele sempre aparece na hora do jantar.~He always {turns up|shows up|appears} at {dinner time|dinnertime}.
206~O caminhão quebrou na ponte.~The truck broke down on the bridge.
`);
add("c9",`
187~Ela cuida dos avós.~She looks after her grandparents.
`);
add("1",`
198~O ônibus sempre quebra.~The bus always breaks down.
199~O computador dele quebrou.~His computer {broke|broke down}.
`);
add("3",`
182~A televisão não está ligada na tomada.~The {television|TV} is not {plugged in|plugged into the outlet|plugged into the wall}.
`);
add("c12",`
163~Só dez pessoas apareceram.~{Only|Just} ten people showed up.
164~Ela apareceu na minha casa.~She showed up at my house.
`);
add("14",`
118~Lave o pincel depois de pintar.~Wash the {paintbrush|brush|paint brush} after painting.
`);
add("9",`
181~Meu carro sempre quebra no inverno.~My car always breaks down in the winter.
`);
add("6",`
194~Esse carro nunca quebrou.~{This|That} car {has never broken down|never broke down|has never broken}.
`);
add("19",`
1~Eu me pergunto onde ele está.~I wonder where he is.
2~Atravesse na faixa de pedestres.~Cross {at|on} the crosswalk.
3~A recepcionista foi muito simpática.~The receptionist was very {nice|friendly}.
4~Moramos numa pequena comunidade.~We live in a small community.
5~A comunidade ajudou a família.~The community helped the family.
6~Ele faz parte da comunidade.~He is part of the community.
7~O desenvolvimento do bebê é rápido.~The baby's development is {fast|rapid}.
8~Ela trabalha com desenvolvimento de sites.~She works {in|with} {website|web} development.
9~Qual é o sexo do bebê?~What is the sex of the baby?
10~O formulário pergunta o sexo.~The form {asks|asks for} your sex.
11~Ele mora em outro condado.~He lives in another county.
12~A indústria de carros está mudando.~The car industry is changing.
13~Meu pai trabalha na indústria de alimentos.~My father works in the food industry.
14~Ela precisa de cuidados médicos.~She needs medical care.
15~Ele é estudante de medicina.~He is a medical student.
16~O idioma oficial do país é o português.~{The official language of the country|The country's official language} is Portuguese.
17~Este não é o papel oficial.~This is not the official {paper|document}.
18~Um oficial falou conosco.~An official talked to us.
19~A produção do filme levou um ano.~{The production of the movie|The movie production} took {a|one} year.
20~Ele trabalha num escritório federal.~He works in a federal office.
21~Nosso time joga na liga principal.~Our team plays in the main league.
22~A liga de futebol começa em abril.~The soccer league starts in April.
23~Ela estuda administração.~She studies {management|business management|business administration|administration}.
24~A gerência não gostou da ideia.~{Management|The management} did not like the idea.
25~A loja tem uma grande variedade de preços.~The store has a {wide|big|great} range of prices.
26~Esta faixa de idade é de dez a quinze anos.~This age range is from {ten to fifteen|ten to fifteen years|ten to fifteen years old}.
27~Quer trocar de lugar comigo?~Do you want to trade places with me?
28~Visitamos vários lugares.~We visited various places.
29~O chefe de polícia deu uma entrevista.~The {police chief|chief of police} gave an interview.
30~Esta casa é propriedade da minha avó.~This house is {my grandmother's property|the property of my grandmother}.
31~Isso é propriedade da escola.~{That|This|It} is {school property|the school's property|property of the school}.
32~Há uma placa na propriedade.~There is a sign on the property.
33~Ela se veste com estilo.~She dresses with style.
34~A situação econômica está ruim.~The economic situation is bad.
35~O dia foi um inferno.~The day was hell.
36~O trânsito está um inferno.~{The traffic|Traffic} is hell.
37~O cachorro do vizinho atacou o carteiro.~The neighbor's dog attacked the {mail carrier|mailman|postman}.
38~O ataque aconteceu à noite.~The attack happened at night.
39~Qual é o código da porta?~What is the door code?
40~Digite o código para entrar.~{Type|Enter|Type in} the code to {get in|enter|come in}.
41~Estamos com um problema financeiro.~We {have|are having} a financial problem.
42~O banco dá ajuda financeira.~The bank gives financial {aid|help|assistance}.
43~Você fala alguma língua estrangeira?~Do you speak {a foreign language|any foreign language|any foreign languages}?
44~Muitos estrangeiros visitam a cidade.~Many {foreign people|foreigners} visit the city.
45~A equipe do hotel foi ótima.~The hotel staff {was|were} great.
46~Os funcionários chegam às oito.~{The staff arrives|The staff arrive|The employees arrive} at eight.
47~Meu primo joga hóquei.~My cousin plays hockey.
48~O hóquei é popular no Canadá.~Hockey is popular in Canada.
49~O rúgbi é um esporte duro.~Rugby is a {tough|hard|rough} sport.
50~Você já assistiu a um jogo de rúgbi?~{Have you ever watched|Have you ever seen} a rugby {game|match}?
51~Jogamos badminton no quintal.~We {played|play} badminton in the yard.
52~Preciso de uma raquete de badminton.~I need a badminton {racket|racquet}.
53~Há uma mesa de pingue-pongue no clube.~There is a {table tennis|ping pong} table {in|at} the club.
54~Meu irmão é bom em tênis de mesa.~My brother is good at table tennis.
55~Vamos jogar boliche no sábado?~{Shall we go|Should we go|Are we going to go|Are we going|Will we go} bowling on Saturday?
56~Ela pratica arco e flecha.~She {practices|does} archery.
57~A esgrima é um esporte antigo.~Fencing is an old sport.
58~Meu filho começou a fazer esgrima.~My son {started fencing|started doing fencing|started to do fencing|started to fence}.
59~Meu tio fazia luta greco-romana.~My uncle {used to do|used to practice|did} {|Greco-Roman} wrestling.
60~Ele é faixa preta de judô.~He is a black belt in judo.
61~As aulas de judô são às terças.~{The judo|Judo} classes are on Tuesdays.
62~Quero aprender caratê.~I want to learn karate.
63~Ela faz caratê há dois anos.~She {has done|has been doing|has been practicing} karate for two years.
64~O professor de caratê é japonês.~The karate teacher is Japanese.
65~A ginástica é linda de ver.~Gymnastics is beautiful to {watch|see}.
66~Minha filha faz ginástica.~My daughter does gymnastics.
67~Vimos a ginástica na televisão.~We {watched|saw} gymnastics on {television|TV}.
68~Ele comprou uma prancha de surfe.~He bought a surfboard.
69~A prancha de surfe quebrou.~The surfboard broke.
70~Aluguei um snowboard na montanha.~I rented a snowboard {on|at|in} the mountain.
71~Aquele snowboard é novo.~That snowboard is new.
72~Você sabe esquiar?~Can you ski?
73~Perdi um dos meus esquis.~I lost one of my skis.
74~Meu pai levanta halteres.~My father lifts dumbbells.
75~Este haltere é pesado demais.~This dumbbell is too heavy.
76~Corro na esteira toda manhã.~I run on the treadmill every morning.
77~A esteira da academia quebrou.~{The treadmill at the gym|The gym treadmill|The gym's treadmill} broke.
78~Minha mãe faz ioga.~My mother does yoga.
79~A aula de ioga é relaxante.~The yoga class is relaxing.
80~Faço vinte flexões por dia.~I do twenty push ups a day.
81~Uma flexão é difícil para mim.~{One|A} push up is hard for me.
82~Ele faz muitos abdominais.~He does a lot of {sit ups|situps}.
83~Não consigo fazer um abdominal.~I cannot do {one|a|a single} sit up.
84~Fizemos abdominais na aula.~We did sit ups {in class|in the class}.
85~Olhe o placar.~Look at the scoreboard.
86~O placar não está funcionando.~The scoreboard is not working.
87~Ela cruzou a linha de chegada primeiro.~She crossed the finish line first.
88~A linha de chegada fica na praça.~The finish line is {in|at} the square.
89~O vencedor subiu ao pódio.~The {winner|champion} went up on the podium.
90~Ela quer chegar ao pódio.~She wants to {get on|get to|reach|make it to} the podium.
91~Três atletas estão no pódio.~There are three {players|athletes} on the podium.
92~Minha irmã é líder de torcida.~My sister is a cheerleader.
93~As líderes de torcida dançaram.~The cheerleaders danced.
94~O goleiro pegou a bola.~The goalkeeper {caught|grabbed|got} the ball.
95~Quem é a goleira do time?~Who is the goalkeeper of the team?
96~O nosso goleiro é muito alto.~Our goalkeeper is very tall.
97~Ela mora no mesmo condado que eu.~She lives in the same county {as me|as I do}.
98~A produção parou ontem.~{Production|The production} stopped yesterday.
99~O sistema federal é muito grande.~The federal system is very big.
100~Eles fizeram uma troca.~They made a trade.
101~Há vários tipos de peixe.~There are various {types|kinds} of fish.
102~Ele é o chefe do grupo.~He is the chief of the group.
103~Esse estilo não combina com você.~{That|This} style {does not look good on|does not suit} you.
104~É um bom plano econômico.~It is a good economic plan.
105~Vamos jogar boliche.~Let's {go|play} bowling.
106~Você sabe atirar com arco e flecha?~Can you do archery?
107~A luta livre é um esporte difícil.~{Wrestling|Freestyle wrestling} is a hard sport.
`);
add("20",`
1~O condado tem poucos hospitais.~The county has few hospitals.
2~Passe manteiga no pão.~{Put|Spread} butter on the bread.
3~Esta calça está apertada.~These pants are tight.~~@tight
4~A tampa está muito apertada.~The lid is very tight.~~@tight
5~Meus sapatos estão apertados.~My shoes are tight.~~@tight
6~O sindicato pediu um aumento.~The union asked for a raise.
7~Ele é membro do sindicato.~He is {a member of the union|a union member}.
8~Esta é a versão antiga.~This is the old version.
9~O meu primo entrou no exército.~My cousin {joined|entered} the army.
10~Você pode acessar o site?~Can you access the {website|site}?
11~Precisamos de um profissional.~We need a professional.
12~Ela é muito profissional.~She is very professional.
13~Em que bairro você mora?~{What|Which} {district|neighborhood} do you live in?
14~Este distrito é calmo.~This district is quiet.
15~Vi uma foto recente dele.~I saw a recent picture of him.
16~Esse é um fato recente.~{That|This} is a recent fact.
17~A cultura do Japão é muito rica.~{The culture of Japan|Japanese culture} is very rich.
18~Gosto de aprender sobre outras culturas.~I like to learn about other cultures.
19~Sou um grande fã dessa banda.~I am a big fan of {that|this} band.
20~Ligue o ventilador, por favor.~Turn on the fan, please.
21~Você procura algo específico?~Are you looking for something specific?
22~Preciso de uma data específica.~I need a specific {day|date}.
23~Este é o tamanho padrão.~This is the standard size.
24~A rede caiu hoje de manhã.~The network went down this morning.
25~Ela tem uma boa rede de amigos.~She has a good network of friends.
26~Ele preside a associação de moradores.~He {runs|chairs|presides over} the {neighborhood|residents} association.
27~A associação se encontra toda semana.~The association meets every week.
28~Entramos para a associação.~We joined the association.
29~Qual é a capital do Brasil?~What is the capital of Brazil?
30~Comece a frase com letra maiúscula.~Start the sentence with {a capital|a capital letter}.
31~Ela foi a uma conferência em Londres.~She went to a conference in London.
32~A conferência dura três dias.~The conference lasts three days.
33~A ideia tem potencial.~The idea has potential.
34~Moramos na parte oeste da cidade.~We live in the {western|west} part of the city.
35~É um filme de um país ocidental.~{It is|This is} a movie from a western country.
36~O conteúdo do curso é bom.~The course content is good.
37~Qual é o conteúdo da caixa?~{What is the content|What are the contents} of the box?
38~Você pode descrever o ladrão?~Can you describe the thief?
39~Ela descreveu a casa em detalhes.~She described the house in detail.
40~A equipe feminina venceu.~The {female|women's} team won.
41~O cachorro é macho.~The dog is male.
42~Preciso focar no trabalho.~I need to focus on {my|the|} work.
43~O foco da reunião é o preço.~The focus of the meeting is the price.
44~Fizemos aulas individuais.~We {had|took} individual lessons.
45~O dono anterior pintou a casa.~The previous owner painted the house.
46~Onde você morava no emprego anterior?~Where {did you live|did you use to live} {in|at} your previous job?
47~Esta seção do livro é difícil.~This section of the book is hard.
48~Fica na seção de brinquedos.~It is in the {toy|toys} section.
49~Meu vizinho toca trombone.~My neighbor plays {the|} trombone.
50~O som do trombone é forte.~The sound of the trombone is {loud|strong}.
51~Ela toca clarinete numa banda.~She plays {the|} clarinet in a band.
52~O clarinete está na caixa.~The clarinet is in the box.
53~Quero aprender violoncelo.~I want {to learn|to learn to play|to learn how to play} {the|} cello.
54~Ele toca banjo na varanda.~He plays {the|} banjo on the {balcony|porch}.
55~O banjo tem cinco cordas.~The banjo has five strings.
56~Minha filha ganhou um ukulele.~My daughter got a ukulele.
57~Toque uma música no ukulele.~Play a song on the ukulele.
58~Ela toca pandeiro muito bem.~She plays {the|} tambourine very well.
59~O pandeiro é do meu avô.~The tambourine is my grandfather's.
60~As crianças tocaram maracas.~The kids played {the|} maracas.
61~Comprei um par de maracas.~I bought a pair of maracas.
62~O xilofone é colorido.~The xylophone {has many colors|is colorful}.
63~O sino da igreja tocou.~The church bell rang.
64~Toque a campainha.~Ring the {bell|doorbell}.
65~O som do gongo é alto.~The sound of the gong is {loud|big}.
66~A gaita de foles vem da Escócia.~{The bagpipes|Bagpipes} come from Scotland.
67~Nunca ouvi uma gaita de foles.~I have never heard {bagpipes|a bagpipe|the bagpipes}.
68~A orquestra vai tocar hoje.~The orchestra {is going to|will} play today.
69~Ela toca violino numa orquestra.~She plays {the|} violin in an orchestra.
70~A orquestra tem sessenta músicos.~The orchestra has sixty musicians.
71~Canto no coral da escola.~I sing in the school choir.
72~O coral cantou uma bela canção.~The choir sang a beautiful song.
73~Fomos à ópera em Paris.~We went to the opera in Paris.
74~Você gosta de ópera?~Do you like opera?
75~A cantora de ópera tem uma voz linda.~The opera singer has a beautiful voice.
76~Minha sobrinha faz balé.~My niece does ballet.
77~Vimos um balé no teatro.~We {saw|watched} a ballet {at|in} the theater.
78~A banda tem um álbum novo.~The band has a new album.
79~Este é o meu álbum favorito.~{This is the album I like best|This is my favorite album|This is the album I like the most}.
80~Conheço essa música.~I know {that|this} {tune|song}.
81~A melodia é muito triste.~The melody is very sad.
82~Não consigo esquecer essa melodia.~I cannot forget {that|this} melody.
83~Ela canta a melodia, e eu toco.~She sings the melody, and I play.
84~Esta música tem um bom ritmo.~This {song|music} has a good rhythm.
85~Ele não tem ritmo para dançar.~{He has no rhythm to dance|He does not have rhythm to dance|He has no rhythm for dancing}.
86~O maestro começou o concerto.~The conductor started the concert.
87~A orquestra olha para o regente.~The orchestra {looks at|is looking at} the conductor.
88~Meu avô ainda usa um toca-discos.~My grandfather still uses a record player.
89~O toca-discos está quebrado.~The record player is broken.
90~O holofote está no cantor.~The spotlight is on the singer.
91~Ela gosta de estar sob os holofotes.~She likes {to be|being} in the spotlight.
92~Apague o holofote.~Turn off the spotlight.
93~Os músicos esperam nos bastidores.~The musicians {are waiting|wait} backstage.
94~Pude ir aos bastidores.~I was able to go backstage.
95~Eles cantaram um dueto.~They sang a duet.
96~Este dueto é muito famoso.~This duet is very {well known|famous}.
97~Todos cantaram o refrão.~Everyone sang the chorus.
98~O refrão é fácil de lembrar.~The chorus is easy to remember.
99~Ele trabalha bem sob pressão.~He works well under pressure.
100~Estamos sob pressão para terminar.~We are under pressure to finish.
101~Desculpe, não fiz de propósito.~{Sorry|I am sorry}, I did not do it on purpose.
102~Acho que ele fez isso de propósito.~I think he did it on purpose.
103~Quebrei o copo sem querer.~{I broke the glass by accident|I accidentally broke the glass}.
104~A propósito, onde está o Pedro?~By the way, where is Pedro?
105~Aliás, ela ligou para você.~By the way, she called you.
106~Precisa reservar com antecedência.~You need to {book|reserve} in advance.
107~O ônibus chegou na hora.~The bus arrived on time.
108~Espere pelo menos uma hora.~{Wait|Wait for} at least {an|one} hour.
109~Pelo menos tentamos.~At least we tried.
110~Até que enfim você chegou!~{At last you are here|You are here at last|At last you arrived|At last you have arrived}!
111~Finalmente estamos em casa.~{We are home at last|At last we are home|We are finally home|Finally we are home}.
112~Por exemplo, você pode ir de trem.~{For instance|For example}, you can go by train.
113~Gosto de esportes, por exemplo, judô.~I like sports, {for instance|for example}, judo.
114~Na verdade, eu não gosto de café.~{In fact|Actually}, I do not like coffee.
115~Ele é, de fato, o melhor.~{He is, in fact, the best|In fact, he is the best|He is actually the best}.
116~Até agora, está tudo bem.~{So far, everything is fine|Everything is fine so far|So far, everything is okay|So far, so good}.
117~Ela fala inglês e francês também.~She speaks English and French as well.
118~Posso ir também?~Can I {come|go} as well?
119~Vou de bicicleta em vez de ônibus.~{I will|I am going to} go by bicycle instead of {by bus|the bus|bus}.
120~Coma frutas em vez de doces.~Eat {fruit|fruits} instead of {candy|sweets}.
121~Segundo o jornal, vai chover.~According to the newspaper, it {is going to|will} rain.
122~De acordo com meu pai, é verdade.~According to my father, it is true.
123~Fomos à praia apesar da chuva.~We went to the beach in spite of the rain.
124~Apesar do preço, comprei.~In spite of the price, I bought it.
125~No começo, eu não gostei.~{At first|In the beginning|At the beginning}, I did not like it.
126~Não importa o que aconteça.~No matter what happens.
127~Não importa quanto custa.~No matter how much it {is|costs}.
128~Ligue assim que chegar.~{Call|Call me} as soon as you {arrive|get there}.
129~Saí assim que ele entrou.~I left as soon as he {came in|entered|got in}.
130~Leve um guarda-chuva caso chova.~{Take|Bring} an umbrella in case it rains.
131~Anote o número, por via das dúvidas.~Write down the number, just in case.
132~Preciso disso agora mesmo.~I need {it|this|that} {right away|right now}.
133~Vou ligar para ela na hora.~{I will|I am going to} call her right away.
134~Venha aqui já.~Come here {right away|right now}.
135~De agora em diante, vou estudar.~From now on, {I am going to|I will} study.
136~De agora em diante, não fume aqui.~From now on, do not smoke here.
137~Quem está no comando?~Who is in charge?
138~Ela é responsável pela cozinha.~She is {in charge of|responsible for} the kitchen.
139~Por acaso você viu minhas chaves?~{Have you seen my keys by chance|Did you see my keys by chance|By chance, have you seen my keys|By chance, did you see my keys}?
140~Por outro lado, o hotel é caro.~On the other hand, the hotel is expensive.
141~Ela é rica, mas por outro lado está sozinha.~She is rich, but on the other hand she is alone.
142~Não estou nada cansado.~I am not tired at all.
143~O pote está vazio.~The jar is empty.
144~Guardei as moedas num pote.~I {put|kept|saved|stored} the coins in a jar.
145~O exército está na cidade.~The army is in the city.
146~Preciso de acesso ao prédio.~I need access to the building.
147~É o jeito padrão.~It is the standard {way|procedure}.
148~Ele tem potencial para ser um bom médico.~He has the potential to be a good doctor.
149~Este é o símbolo do sexo feminino.~This is the female {sign|symbol}.
150~Ela é um indivíduo muito especial.~She is a very special individual.
151~Meu primo estuda violoncelo.~My cousin studies {the|} cello.
152~O xilofone é de brinquedo.~{The xylophone is a toy|It is a toy xylophone}.
153~O gongo fica na entrada do restaurante.~The gong is at the {restaurant entrance|entrance of the restaurant|entrance to the restaurant|restaurant door}.
154~Que música gostosa!~What a nice tune!
155~Peguei o ônibus errado sem querer.~I {got on|took|caught} the wrong bus by accident.
156~Compre o ingresso com antecedência.~Buy {your|the} ticket in advance.
157~Não estou com fome nenhuma.~I am not hungry at all.
`);
add("21",`
1~O exército ajudou na enchente.~The army helped {in|during|with} the flood.
2~Siga o caminho até o rio.~Follow the path to the river.
3~O museu fica aberto durante o ano todo.~The museum is open {throughout the year|all year|all year round|all year long|during the whole year}.
4~Precisamos de informação adicional.~We need additional information.
5~Há um custo adicional.~There is an additional {charge|cost|fee}.
6~Amo a natureza.~I love nature.
7~É da natureza dele.~It is {his nature|in his nature|part of his nature}.
8~Houve uma mudança significativa.~There was a significant change.
9~Este é um dia significativo para nós.~This is a significant day for us.
10~Vi um movimento atrás da árvore.~I saw {a movement|movement} behind the tree.
11~Use o cinto para sua segurança.~Wear {the|your} {seat belt|belt} for your safety.
12~A segurança das crianças vem primeiro.~{The kids' safety|Children's safety|The safety of the children} comes first.
13~A polícia fez uma declaração.~The police made a statement.
14~Essa afirmação é falsa.~{That|This} statement is false.
15~Ele tem uma coleção de selos.~He has {a stamp collection|a collection of stamps}.
16~O museu tem uma bela coleção.~The museum has a beautiful collection.
17~É ilegal carregar uma arma.~It is illegal to carry a {gun|weapon}.
18~O policial pegou a arma.~The {officer|police officer|policeman} took the {gun|weapon}.
19~Ela tem um grande conhecimento de plantas.~She has {a great|great} knowledge {of|about} plants.
20~O conhecimento é importante.~Knowledge is important.
21~Meu conhecimento de inglês melhorou.~{My knowledge of English|My English knowledge|My English} {improved|has improved}.
22~Eles querem desenvolver um novo produto.~They want to develop a new product.
23~É uma empresa global.~It is a global company.
24~Dois mais dois são quatro.~Two plus two {is|are|equals|makes} four.
25~Sou um cliente regular.~I am a regular customer.
26~Quero um café comum.~I want a regular coffee.
27~Meu pai era secretário na escola.~My father was a secretary at the school.
28~Foi uma batalha difícil.~It was a hard battle.
29~A imagem na televisão está ruim.~The image on the television is bad.
30~A empresa quer melhorar sua imagem.~The company wants to improve its image.
31~Meu avô ainda é muito ativo.~My grandfather is still very active.
32~Ela trabalha na administração do hospital.~She works in the hospital administration.
33~Meu tio teve câncer.~My uncle had cancer.
34~Fumar pode causar câncer.~Smoking can {lead to|cause} cancer.
35~Todos têm direitos civis.~Everyone has civil rights.
36~O time tem uma boa defesa.~The team has a good defense.
37~Ele falou em minha defesa.~He spoke in my defense.
38~Ele é um mestre do xadrez.~He is {a chess master|a master of chess|a master at chess}.
39~Quero dominar o inglês.~I want to master English.
40~A loja está sem estoque.~The store is out of stock.
41~As ações da empresa caíram.~The company's {stock|stocks|shares} {went down|fell|dropped}.
42~Ele toca trompete.~He plays {the|} trumpet.
43~O trompete faz muito barulho.~The trumpet makes a lot of noise.
44~Ela não usa maquiagem.~She does not {wear|use} {makeup|make up}.
45~Vou passar rímel.~{I am going to|I will} {put on|apply|wear} mascara.
46~Ela passou um pouco de blush.~She {put on|applied} {a little|some|a bit of} blush.
47~O blush é rosa.~The blush is pink.
48~O esmalte dela é vermelho.~Her nail polish is red.
49~Comprei um esmalte novo.~I bought {a new|new} nail polish.
50~Onde está o cortador de unha?~Where {is the nail clipper|are the nail clippers}?
51~Use o cortador de unha.~Use the {nail clipper|nail clippers}.
52~Não coloque cotonete no ouvido.~Do not put a cotton swab in your {ear|ears}.
53~Preciso de um cotonete.~I need a cotton swab.
54~Passe a loção depois do banho.~{Put on|Apply} lotion after {your|the|a} {bath|shower}.
55~Esta loção cheira bem.~This lotion smells {good|nice}.
56~Esqueci o desodorante.~I forgot {my|the} deodorant.
57~Este desodorante não funciona.~This deodorant does not work.
58~Ela usa o secador de cabelo de manhã.~She uses {the|a} {hair dryer|hairdryer} in the morning.
59~O secador de cabelo queimou.~The {hair dryer|hairdryer} burned out.
60~Aquele ator usa peruca.~That actor wears a wig.
61~A peruca dele é engraçada.~His wig is funny.
62~Ela comprou uma peruca loira.~She bought a {blond|blonde} wig.
63~Passe o condicionador no cabelo.~{Put|Apply} {|the} conditioner on {your|the} hair.
64~O condicionador acabou.~{We are out of conditioner|We ran out of conditioner|We have run out of conditioner|The conditioner ran out}.
65~Ele estava de roupão de banho.~He {was wearing|was in} a bathrobe.
66~Meu roupão está molhado.~My bathrobe is wet.
67~Ela fez um rabo de cavalo.~{She put her hair in a ponytail|She tied her hair in a ponytail|She made a ponytail|She did a ponytail}.
68~Gosto do seu rabo de cavalo.~I like your ponytail.
69~Minha mãe fez uma trança no meu cabelo.~My mother {made|put|did} a braid in my hair.
70~A trança dela é muito longa.~Her braid is very long.
71~Ela cortou a franja.~She cut her bangs.
72~Minha franja está nos olhos.~My bangs are in my eyes.
73~Ela prendeu o cabelo num coque.~She {put|tied|pulled} her hair {in|up in} a bun.
74~Comi um pãozinho no café da manhã.~I {had|ate} a bun for breakfast.
75~Meu pai está de cavanhaque agora.~My father {has a goatee now|grew a goatee}.
76~Esse cavanhaque fica bem em você.~{That|This} goatee {looks good on|suits} you.
77~Ela tem sardas no nariz.~She has freckles on her nose.
78~Essa sarda é nova.~{That|This} freckle is new.
79~Meu avô tem muitas rugas.~My grandfather has many wrinkles.
80~Há um amassado na minha camisa.~There is a wrinkle {in|on} my shirt.
81~O bebê tem covinhas.~The baby has dimples.
82~Ele fica com uma covinha quando sorri.~He has a dimple when he smiles.
83~Apareceu uma espinha no meu nariz.~{I got a pimple|A pimple appeared|A pimple showed up|A pimple popped up} on my nose.
84~Não toque na espinha.~Do not touch the pimple.
85~Seu bronzeado está bonito.~Your tan {looks|is} {nice|good|great|beautiful}.
86~Fiz uma manicure ontem.~I {got|had} a manicure yesterday.
87~Uma manicure custa caro aqui.~A manicure {is expensive|costs a lot} here.
88~Passe fio dental todo dia.~{You should floss|Floss|Use floss|Use dental floss} every day.
89~O fio dental acabou.~{We are out of floss|We are out of dental floss|We ran out of floss|We ran out of dental floss|The dental floss ran out}.
90~Use enxaguante bucal depois de escovar.~Use mouthwash {after you brush|after brushing|after brushing your teeth|after you brush your teeth}.
91~Este enxaguante tem gosto de menta.~This mouthwash tastes {like|of} mint.
92~Comprei enxaguante bucal.~I bought mouthwash.
93~O aspirador de pó faz muito barulho.~The vacuum cleaner makes a lot of noise.
94~Passei o aspirador no tapete.~{I used the vacuum cleaner on|I ran the vacuum cleaner over|I vacuumed} the {rug|carpet}.
95~Pegue a vassoura e a pá de lixo.~{Get|Grab|Take|Pick up} the broom and the dustpan.
96~A pá de lixo está atrás da porta.~The dustpan is behind the door.
97~A água sanitária caiu na minha roupa.~The bleach got on my clothes.
98~Cuidado com a água sanitária.~{Watch out for|Be careful with|Careful with} the bleach.
99~Coloque o sabão na máquina.~Put the {detergent|soap} in the machine.
100~Acabou o detergente.~{We are out of detergent|We ran out of detergent|We have run out of detergent|The detergent ran out}.
101~A máquina de lavar está cheia.~The washing machine is full.
102~Ponha a roupa na máquina de lavar.~Put the clothes in the washing machine.
103~A secadora não esquenta.~The dryer does not {heat up|heat|get hot}.
104~Tire as toalhas da secadora.~{Take the towels out of|Take the towels from|Remove the towels from|Get the towels out of} the dryer.
105~A tábua de passar está no quarto.~The ironing board is in the bedroom.
106~Preciso de uma tábua de passar nova.~I need a new ironing board.
107~Pendure a roupa no varal.~{Hang|Hang up} the clothes on the clothesline.
108~O varal arrebentou.~The clothesline {broke|snapped}.
109~Preciso de mais um pregador de roupa.~I need {one more|another} clothespin.
110~Os pregadores estão na cesta.~The clothespins are in the basket.
111~Ponha as meias no cesto de roupa suja.~Put {your|the} socks in the laundry basket.
112~O cesto de roupa suja está cheio.~The laundry basket is full.
113~Leve o lixo para fora.~Take the garbage out.
114~Este lixo cheira mal.~This garbage smells bad.
115~Não há cinzeiro nesta casa.~There is no ashtray in this house.
116~O cinzeiro está cheio.~The ashtray is full.
117~Acenda a vela com um fósforo.~Light the candle with a match.
118~Há um castiçal na mesa.~There is a candlestick on the table.
119~O castiçal é de prata.~The candlestick is {silver|made of silver}.
120~Ligue o ar-condicionado.~Turn on the {air conditioner|air conditioning|AC}.
121~O ar-condicionado está quebrado.~The {air conditioner|air conditioning|AC} is broken.
122~Suba na escadinha para pegar a caixa.~{Get on|Climb|Climb on|Step up on} the stepladder to {reach|get|grab} the box.
123~O cabo de força está solto.~The power cord is loose.
124~Não puxe o cabo de força.~Do not pull the power cord.
125~Preciso de uma extensão.~I need an extension cord.
126~A extensão é muito curta.~The extension {cord|cable} is {very|too} short.
127~A tomada não funciona.~The {socket|outlet} does not work.
128~Não ponha o dedo na tomada.~Do not put your finger in the {socket|outlet}.
129~A cúpula do abajur está torta.~The lampshade is {not straight|crooked}.
130~Comprei uma cúpula nova.~I bought a new lampshade.
131~Ganhei um porta-retratos.~I got a picture frame.
132~O cabideiro fica perto da porta.~The coat rack is near the door.
133~Há cabelo no ralo.~There is hair in the drain.
134~Precisamos de uma ratoeira.~We need a {mousetrap|mouse trap}.
135~O rato não caiu na ratoeira.~The {mouse|rat} did not fall into the {mousetrap|mouse trap|trap}.
136~A enchente chegou à nossa rua.~The flood reached our street.
137~O caminho é estreito.~The path is narrow.
138~Ele trabalhou durante todo o inverno.~He worked {throughout the winter|all winter|during the whole winter}.
139~O movimento da dança é lindo.~{The movement of the dance|The movement in the dance|The dance movement} is beautiful.
140~É difícil desenvolver uma nova ideia.~It is hard to develop a new idea.
141~Três mais três são seis.~Three plus three {is|are|equals|makes} six.
142~Ela trabalha como secretária.~She works as a secretary.
143~Eles venceram a batalha.~They won the battle.
144~Ela tem uma vida muito ativa.~She has a very active life.
145~A nova administração começou hoje.~The new administration started today.
146~Ela usa pouca maquiagem.~She {uses|wears} {little|very little|only a little} makeup.
147~O rímel dela acabou.~{She is out of mascara|She ran out of mascara|She has run out of mascara|Her mascara ran out}.
148~Ele está com um bronzeado bonito.~He has a {nice|beautiful|good} tan.
149~Onde estão os fósforos?~Where {are the matches|is the box of matches}?
150~Use a escadinha com cuidado.~Use the stepladder {with care|carefully}.
151~Comprei um porta-retratos para a minha mãe.~I bought {a picture frame for my mother|my mother a picture frame}.
152~O cabideiro está cheio.~The coat rack is full.
153~O ralo está cheio de cabelo.~The drain is full of hair.
154~A enchente destruiu a ponte.~The flood {destroyed|took out|washed away} the bridge.
155~O mercado global está mudando.~The global market is changing.
156~É um direito civil.~It is a civil right.
`);
add("22",`
1~Gostei do seu corte de cabelo.~I {like|liked|love|loved} your haircut.
2~Ele tem uma barba comprida.~He has a long beard.
3~Preciso fazer a barba.~I need to shave.
4~Apare um pouco o meu cabelo.~{Just|} trim my hair a {little|bit}.
5~Vou engraxar os sapatos.~{I am going to|I will} polish {my|the} shoes.
6~Você pode embrulhar o presente?~Can you wrap the gift?
`);
add("23",`
1~O impacto da batida foi forte.~The impact of the crash was strong.
2~Ele bateu o carro várias vezes.~He crashed his car {multiple|several|many} times.
3~Ligue em caso de emergência.~Call in case of {|an} emergency.
4~Os bombeiros vieram resgatar o gato.~The {firefighters|firemen} came to rescue the cat.
5~A enchente causou muito estrago.~The flood {did|caused} a lot of damage.
6~O aviso está na porta.~The warning is on the door.~~@warning
7~Ninguém ouviu o meu aviso.~Nobody {listened to|heard} my warning.~~@warning
8~Há um aviso de tempestade.~There is a storm warning.~~@warning
9~Eles têm status na cidade.~They have status in the city.
10~Enviei a minha inscrição para o curso.~I sent my application for the course.
11~O problema é muito complexo.~The problem is very complex.
12~É um sistema complexo.~It is a complex system.
13~A divisão de trabalho é justa.~{The division of work|The division of labor|The work division} is fair.
14~Ele trabalha na divisão de vendas.~He works in the sales division.
15~A polícia não consegue localizar o carro.~The police cannot locate the car.
16~Você consegue localizar o hotel no mapa?~Can you locate the hotel on the map?
17~Houve um assassinato no bairro.~There was a murder in the {district|neighborhood}.
18~Faz frio na parte norte.~It is cold in the northern part.
19~Ela tem um sotaque do norte.~She has a northern accent.
20~O lado sul da casa é quente.~The {southern|south} side of the house is {hot|warm}.
21~Eles moram na costa sul.~They live on the {southern|south} coast.
22~A praia fica na parte leste.~The beach is in the {eastern|east} part.
23~Gosto da culinária oriental.~I like {eastern|Asian|Oriental} {food|cuisine}.
24~Ele é um homem muito poderoso.~He is a very powerful man.
25~Este motor é muito forte.~This engine is very {powerful|strong}.
26~Precisamos de proteção contra o sol.~We need protection {from|against} the sun.
27~O capacete dá proteção.~The helmet {gives|provides|offers} protection.
28~Minha avó é muito religiosa.~My grandmother is very religious.
29~É um feriado religioso.~It is a religious holiday.
30~Qual é a sua religião?~What is your religion?
31~Não falamos sobre religião.~We {do not|did not} talk about religion.
32~A família real visitou o museu.~The royal family visited the museum.
33~O casamento real foi na televisão.~The royal wedding was on television.
34~Esta espécie de sapo é rara.~This species of frog is rare.
35~Muitas espécies estão em perigo.~Many species are in danger.
36~Meu parceiro de dança não veio.~My dance partner did not come.
37~Ele é meu sócio na loja.~He is my partner in the store.
38~A estrutura do prédio é de metal.~The structure of the building is {metal|made of metal}.
39~A estrutura do curso é simples.~The structure of the course is simple.
40~Comemos um prato tradicional.~We {ate|eat} a traditional dish.
41~Ela usou um vestido tradicional.~She wore a traditional dress.
42~Qual é a marca do seu celular?~{What brand is your phone|What is the brand of your phone}?
43~Não conheço essa marca.~I do not know {this|that} brand.
44~Não tenho um centavo.~I do not have a cent.
45~Ele é muito crítico com os filhos.~He is very critical of his kids.
46~Comemos principalmente arroz.~We {mostly|mainly} {eat|ate} rice.
47~O público era, na maior parte, de crianças.~The audience was {mostly|mainly} kids.
48~Nós nos encontramos antes.~We {met|have met} {previously|before}.
49~Precisamos pesar a fruta na balança.~We need to weigh the fruit on the {scale|scales}.
50~Numa escala de um a dez, ele é sete.~On a scale {of|from} one to ten, he is {a seven|seven}.
51~O coelho é muito fofo.~The rabbit is very {fluffy|cute}.
52~Esta toalha é macia e fofa.~This towel is {fluffy|soft and fluffy|fluffy and soft}.
53~Meu cachorro é muito peludo.~My dog is very {furry|hairy}.
54~Ganhei um brinquedo peludo.~I got a {furry|fluffy} toy.
55~Meu tio tem braços peludos.~My uncle has hairy arms.
56~A aranha é grande e peluda.~The spider is big and hairy.
57~Esta planta é espinhosa.~This plant is {prickly|thorny}.
58~Meu suéter pinica.~My sweater {is prickly|is itchy|is scratchy|itches}.
59~Minhas mãos estão grudentas.~My hands are sticky.
60~O mel é pegajoso.~{Honey|The honey} is sticky.
61~O chão está escorregadio.~The floor is slippery.
62~Cuidado, a calçada está escorregadia.~{Watch out|Careful|Be careful}, the sidewalk is slippery.
63~O prego está enferrujado.~The nail is rusty.
64~Os livros estão empoeirados.~The books are dusty.
65~O carro novo está brilhante.~The new car is shiny.
66~Ele usa sapatos lustrosos.~He {wears|is wearing} shiny shoes.
67~O plástico é transparente.~The plastic is {transparent|clear}.
68~A garrafa é transparente.~The bottle is {transparent|clear}.
69~A manhã está com neblina.~The morning is foggy.~~@m97:foggy
70~Não dirija quando há neblina.~Do not drive when {it is foggy|there is fog}.~~@m97:foggy
71~Está ventando muito hoje.~It is very windy today.
72~Foi um fim de semana chuvoso.~It was a rainy weekend.
73~Gosto de ler em dias chuvosos.~I like reading on rainy days.
74~A cidade fica bonita com neve.~The city looks beautiful {when it is snowy|when it snows|in the snow|with snow}.
75~Foi um inverno com muita neve.~{It was a very snowy winter|It was a winter with a lot of snow}.
76~Foi uma noite tempestuosa.~It was a stormy night.
77~O mar está tempestuoso.~The sea is stormy.
78~Está um friozinho lá fora.~It is {chilly|a bit chilly} outside.
79~A manhã estava meio fria.~The morning was {a bit|a little|kind of} {chilly|cold}.
80~A água está congelante.~The water is freezing.~~@m97:freezing
81~Estou morrendo de frio.~I am {freezing|freezing to death}.~~@m97:freezing
82~A banana ainda não está madura.~The banana is not ripe yet.
83~Este tomate está podre.~This tomato is rotten.
84~Há um cheiro de ovo podre.~{There is a rotten egg smell|There is a smell of rotten egg|There is a smell of rotten eggs}.
85~O pão está mofado.~The bread is moldy.
86~Não coma o queijo mofado.~Do not eat the moldy cheese.
87~O bolo ficou queimado.~The cake {got|was} burnt.~~@m97:burnt
88~Essa laranja está suculenta.~{This|That} orange is juicy.
89~A carne ficou bem suculenta.~The meat {is|was|turned out} very juicy.
90~A salada está crocante.~The salad is {crunchy|crispy|crisp}.
91~A sopa está muito cremosa.~The soup is very creamy.
92~Este sorvete é cremoso.~This ice cream is creamy.
93~A comida estava gordurosa.~The food was greasy.
94~Minha mão está gordurosa.~My hand is greasy.
95~Meu status mudou.~My status changed.
96~Preencha o formulário de inscrição.~Fill out the {application|registration} form.
97~Foi um assassinato horrível.~It was a {horrible|terrible|awful} murder.
98~Não tenho nem um centavo.~I do not even have {one|a} cent.
99~Antes ela morava no Japão.~{She previously lived in Japan|She lived in Japan previously|She lived in Japan before|She used to live in Japan}.
100~O portão velho está enferrujado.~The old gate is rusty.
101~Minha mesa está empoeirada.~My table is dusty.
102~O biscoito está crocante.~The {cookie|biscuit} is {crunchy|crispy}.
103~O custo real foi maior.~The {actual|real} cost was higher.~~@m13:actual
104~O nome verdadeiro dele é outro.~His {actual|real} name is different.~~@m13:actual
105~O pão queimado está no lixo.~The burnt bread is in the {trash|trash can|bin}.~~@m97:burnt
106~A situação é crítica.~The situation is critical.
`);
add("22",`
7~A nova lei terá um grande impacto.~The new law {will|is going to} have a {great|big|huge} impact.
8~Há múltiplas opções.~There are multiple options.
9~Ela trabalha numa organização que ajuda crianças.~She works {for|at|in} an organization that helps {kids|children}.
10~A organização da festa foi ótima.~The organization of the party was great.
11~Ele é um funcionário sênior.~He is {a senior member of the staff|a senior employee|a senior staff member}.
12~As crianças gostaram da atividade.~The kids enjoyed the activity.
13~Caminhar é uma boa atividade.~Walking is a good activity.
14~Precisamos fazer uma análise da situação.~We need to {make|do|carry out} an analysis of the situation.
15~A comissão vai decidir amanhã.~The commission {is going to|will} decide tomorrow.
16~Ele ganha uma comissão por cada venda.~He {gets|earns|receives} a commission {on|for} {each|every} sale.
17~Há uma competição de natação no sábado.~There is a swimming competition on Saturday.
18~A competição entre as lojas é grande.~The competition {between|among} the stores is {great|strong|big|high}.
19~Seja direto comigo.~Be direct with me.
20~Quem vai dirigir o filme?~Who {is going to|will} direct the movie?
21~Ela aprende idiomas facilmente.~She learns languages easily.
22~O vidro quebra facilmente.~{Glass|The glass} breaks easily.
23~Eu literalmente não dormi.~I literally did not sleep.
24~Ele literalmente correu até aqui.~He literally ran here.
25~O trem atrasou e, portanto, perdemos a reunião.~The train {was late|was delayed}, and thus we missed the meeting.
26~Fomos diretamente para casa.~We went directly home.
27~Eles querem fundar uma escola.~They want to {establish|found} a school.
28~A empresa foi fundada em 1950.~The company was {established|founded} in 1950.
29~Muitos associam o verão à praia.~{Many people|Many} associate summer with the beach.
30~Ele é um associado da empresa.~He is an associate {at|of} the company.
31~O sonho virou realidade.~The dream became {reality|a reality}.
32~Aprender a nadar foi um desafio.~Learning {to|how to} swim was a challenge.
33~Quero desafiar você para uma corrida.~I want to challenge you to a race.
34~O equipamento do hospital é novo.~The hospital equipment is new.
35~Precisamos de equipamento para acampar.~We need {camping equipment|equipment for camping|equipment to camp|equipment to go camping}.
36~Este é um lugar sagrado.~This is a {holy|sacred} place.
37~A água benta é sagrada para eles.~Holy water is {holy|sacred} to them.
38~É uma nação pequena.~It is a small nation.
39~Ela ensina na escola primária.~She teaches {in|at} {|a|the} {primary|elementary} school.
40~Minha principal preocupação é a saúde.~My {primary|main} concern is health.
41~Trabalho numa agência de viagens.~I work {at|in|for} a travel agency.
42~A agência vai ligar amanhã.~The agency {is going to|will} call tomorrow.
43~Passamos as férias no litoral.~We spent our vacation {on|at|by} the coast.
44~Ele é um executivo do banco.~He is {a bank executive|an executive at the bank|an executive of the bank}.
45~A executiva chegou cedo.~The executive arrived early.
46~A missão foi um sucesso total.~The mission was a total success.
47~Minha missão é ajudar você.~My mission is to help you.
48~Desenhe um triângulo.~Draw a triangle.
49~A mesa é um retângulo.~The table is a rectangle.
50~A piscina é um grande retângulo.~The {swimming pool|pool} is a big rectangle.
51~Recorte um retângulo de papel.~{Cut out|Cut} {a paper rectangle|a rectangle of paper|a rectangle out of paper}.
52~O espelho é oval.~The mirror is oval.
53~Ela tem o rosto oval.~She has an oval face.
54~Quero um cubo de gelo.~I want an ice cube.
55~A bola é uma esfera.~{A|The} ball is a sphere.
56~Quero uma casquinha de sorvete.~I want an ice cream cone.
57~Há um cone na rua.~There is a cone in the street.
58~O cilindro é feito de metal.~The cylinder is made of metal.
59~Desenhe um cilindro no papel.~Draw a cylinder on {the|} paper.
60~Um hexágono tem seis lados.~A hexagon has six sides.
61~As abelhas fazem um hexágono perfeito.~{Bees|The bees} make a perfect hexagon.
62~Desenhei uma espiral no caderno.~I drew a spiral in {my|the} notebook.
63~O caracol tem uma concha em espiral.~The snail has a spiral shell.
64~A estrada faz um zigue-zague.~The road makes a {zigzag|zig zag}.
65~A menina desenhou um zigue-zague.~The girl drew a {zigzag|zig zag}.
66~Falta um pontinho na letra.~{There is a dot missing on the letter|There is a dot missing from the letter|The letter is missing a dot|A dot is missing from the letter}.
67~Coloque um ponto vermelho no mapa.~Put a red dot on the map.
68~Cuidado com a curva.~{Watch out for|Be careful with|Careful with} the curve.
69~A estrada tem muitas curvas.~The road has many curves.
70~Minha camisa tem listras azuis.~My shirt has blue stripes.
71~A zebra tem listras.~{Zebras have|The zebra has|A zebra has} stripes.
72~A água é turquesa.~The water is turquoise.
73~As paredes são bege.~The walls are beige.
74~Comprei um sofá bege.~I bought a beige sofa.
75~Ele usa um moletom bordô.~He {wears|is wearing} a maroon sweatshirt.
76~Aquela cor é bordô.~That color is {maroon|burgundy}.
77~O uniforme é azul-marinho.~The uniform is navy blue.
78~Ela vestia uma saia azul-marinho.~She {was wearing|wore} a navy blue skirt.
79~Corte o sanduíche na diagonal.~Cut the sandwich {on the diagonal|diagonally}.
80~Desenhe uma linha diagonal.~Draw a diagonal line.
81~A toalha de mesa é xadrez.~The tablecloth is {checkered|checked|plaid}.
82~Ele está usando uma camisa quadriculada.~He is wearing a {checkered|checked|plaid} shirt.
83~Meu cachorro é malhado.~My dog is spotted.~~@m96:spotted
84~O tronco da árvore está oco.~The tree trunk is hollow.
85~A bola é oca.~The ball is hollow.
86~Este chocolate é oco por dentro.~This chocolate is hollow inside.
87~O prédio é simétrico.~The building is {symmetrical|symmetric}.
88~A borboleta é simétrica.~The butterfly is {symmetrical|symmetric}.
89~Trace uma linha vertical.~Draw a vertical line.
90~Segure o celular na posição vertical.~Hold {your|the} phone {in a vertical position|vertically|upright}.
91~Coloque o quadro na horizontal.~Put the {painting|picture} {in a horizontal position|horizontally}.
92~A linha é horizontal.~The line is horizontal.
93~O quadro está de cabeça para baixo.~The {painting|picture} is upside down.
94~Ele virou o copo de cabeça para baixo.~He turned the glass upside down.
95~Ele fez várias coisas.~He did multiple things.
96~A análise está pronta.~The analysis is ready.
97~Choveu muito, e assim o jogo foi cancelado.~It rained a lot, and thus the game was canceled.
98~Esta porta dá diretamente para o jardim.~This door {goes|leads|opens} directly to the garden.
99~Na realidade, ele não quer ir.~In reality, he does not want to go.
100~A nação está em festa.~The nation is celebrating.
101~O ensino primário é de graça.~{Primary school|Primary education|Elementary school} is free.
102~O sinal de trânsito é um triângulo.~The traffic sign is a triangle.
103~Este brinquedo tem a forma de um cubo.~{This toy is a cube|This toy is shaped like a cube|This toy has the shape of a cube|This toy is in the shape of a cube}.
104~O menino desenhou uma esfera.~The boy drew a sphere.
105~O copo tem a forma de um cilindro.~{The glass is a cylinder|The glass is shaped like a cylinder|The glass has the shape of a cylinder|The glass is in the shape of a cylinder}.
106~Ela pintou a porta de turquesa.~She painted the door turquoise.
107~O impacto foi enorme.~The impact was {huge|enormous}.
108~Ela é a médica sênior daqui.~She is the senior doctor here.
109~Desenhei uma espiral no papel.~I drew a spiral on {the|} paper.
110~O cachorro malhado é meu.~The spotted dog is mine.~~@m96:spotted
`);
add("24",`
1~Você precisa aceitar a realidade.~You need to accept reality.
2~A candidatura dela foi aceita.~Her application was accepted.
3~A temperatura é de trinta graus.~The temperature is thirty degrees.
4~Ele é de uma família rica.~He is from a wealthy family.
5~Os pais dela pediram o divórcio.~Her parents {asked for|filed for} a divorce.
6~Limpe a superfície da mesa.~Clean the surface of the table.
7~Ele perdeu a fé nas pessoas.~He lost faith in people.
8~Eles criaram um fundo para a escola.~They {set up|created|started} a fund for the school.
9~Quem vai financiar o projeto?~Who {is going to|will} {fund|finance} the project?
10~O fundo ajuda famílias pobres.~The fund helps poor families.
11~Vamos viajar em meados de julho.~We {are going to|will} travel in {mid|the middle of} July.
12~Choveu no meio da tarde.~It rained {in the mid afternoon|mid afternoon|in mid afternoon|in the middle of the afternoon}.
13~Mude o seu perfil.~Change your profile.
14~O perfil dele não tem foto.~His profile has no picture.
15~Nossa meta é vender mais.~Our {target|goal} is to sell more.
16~Ele alcançou o alvo.~He {reached|hit} the target.
17~O agente vai ligar para o ator.~The agent {will|is going to} call the actor.
18~Meu primo é agente de viagens.~My cousin is a travel agent.
19~Ele não tem autoridade para isso.~He {has no|does not have the|does not have} authority {to do that|for that}.
20~As autoridades fecharam a ponte.~The authorities closed the bridge.
21~Essa é a base do plano.~{That|This} is the basis of the plan.
22~A fundação da casa é forte.~The foundation of the house is strong.
23~Ela criou uma fundação para ajudar crianças.~She {started|created|set up|founded} a foundation to help kids.
24~Este é um exemplo perfeito.~This is a {prime|perfect} example.
25~A loja fica num lugar de primeira.~The store is in a prime {location|spot|place}.
26~Comemos carne de primeira.~We {ate|eat} prime {meat|beef}.
27~Ele já é um adulto.~He is already an adult.
28~Adultos pagam mais.~Adults pay more.
29~Ele foi presidente da comissão.~He was {chairman|the chairman|president|the president} of the {commission|committee}.
30~Comprei a nova edição do livro.~I bought the new edition of the book.
31~Esta é uma edição antiga.~This is an old edition.
32~Ela estuda num instituto de arte.~She {studies|is studying} {at|in} an art institute.
33~O instituto publicou um estudo.~The institute published a study.
34~Este método é muito fácil.~This method is very easy.
35~Há vários métodos para aprender.~There are {various|several|many} methods {of learning|to learn|for learning}.
36~Não tenho força para levantar isso.~I do not have {the strength|strength} to lift {this|that}.
37~O usuário precisa digitar a senha.~The user needs to {type|enter} the password.
38~Este site tem muitos usuários.~This {website|site} has many users.
39~Vimos animais selvagens.~We saw wild animals.
40~O gato ficou selvagem.~The cat {went|got|became|turned} wild.
41~De fato, ele estava certo.~{Indeed|In fact}, he was right.
42~Foi um dia muito bom, de fato.~It was a very good day {indeed|in fact}.
43~Não seja tão negativo.~Do not be so negative.
44~Ela tem um espírito forte.~She has a strong spirit.
45~Dizem que há um espírito na casa.~They say there is a spirit in the house.
46~Vão filmar o filme no Brasil.~They {are going to|will} {shoot|film} the movie in Brazil.
47~O céu é o fundo da foto.~The sky is the background {of|in} the picture.
48~Qual é a sua formação?~What is your background?
49~Ele era um menino magrelo.~He was a skinny boy.
50~Meu primo é muito magrelo.~My cousin is very skinny.
51~Ela é alta e esbelta.~She is tall and slim.
52~Agora ele está esbelto.~He is slim now.
53~O bebê é gordinho.~The baby is chubby.
54~Que bochechas gordinhas!~What chubby cheeks!
55~Gosto de andar descalço.~I like to walk barefoot.
56~Não saia descalço.~Do not go {out|outside} barefoot.
57~As crianças correram descalças na praia.~The kids ran barefoot on the beach.
58~Meu irmão é canhoto.~My brother is left handed.
59~Tesouras para canhotos são difíceis de achar.~{Left handed scissors|Scissors for left handed people} are hard to find.
60~Sou destro.~I am right handed.
61~A maioria das pessoas é destra.~{Most people|The majority of people} are right handed.
62~Há um homem barbudo na porta.~There is a bearded man at the door.
63~Meu professor é barbudo.~My teacher {is bearded|has a beard}.
64~Cheguei encharcado da chuva.~I arrived soaked from the rain.
65~Minhas meias estão encharcadas.~My socks are soaked.
66~Estou com saudade de casa.~I {am homesick|miss home}.
67~Ela ficou com saudade de casa no acampamento.~She {got|was|became|felt} homesick at {camp|the camp}.
68~Ele tem um sorriso alegre.~He has a cheerful smile.
69~A sala tem cores alegres.~The {room|living room} has cheerful colors.
70~Meu filho é muito levado.~My son is very naughty.
71~O cachorro foi travesso hoje.~The dog was naughty today.
72~Sou muito desastrado.~I am very clumsy.
73~Ela é desastrada e derruba tudo.~She is clumsy and {drops everything|knocks everything over}.
74~Ele é muito exigente.~He is very {picky|demanding}.
75~Minha irmã é mandona.~My sister is bossy.
76~Não seja tão mandão.~Do not be so bossy.
77~Ele é muito temperamental.~He is very {moody|temperamental}.
78~Ela está de mau humor hoje.~She is {moody|in a bad mood} today.
79~Adolescentes podem ter humor instável.~Teenagers can be moody.
80~Que menino dissimulado!~What a sneaky boy!
81~Minha vizinha é muito tagarela.~My neighbor is very {chatty|talkative}.
82~Ele fica falante quando bebe.~He {gets|becomes} {chatty|talkative} when he drinks.
83~Meu tio é pão-duro.~My uncle is {stingy|cheap}.
84~Não seja pão-duro, pague o café.~Do not be {stingy|cheap}, {buy|pay for} the coffee.
85~Meu avô é muito distraído.~My grandfather is very {absent minded|distracted|forgetful}.
86~Sou distraído e esqueço as chaves.~I am absent minded and {forget|I forget} {my|the} keys.
87~Ele é muito tranquilo.~He is very {easygoing|calm|laid back}.
88~Nosso chefe é fácil de lidar.~Our boss is {easygoing|easy to deal with|easy to get along with}.
89~Ela é muito franca.~She is very {outspoken|frank|direct}.
90~Ele sempre fala o que pensa.~{He is always outspoken|He always says what he thinks|He always speaks his mind}.
91~Minha tia é franca demais.~My aunt is too {outspoken|frank|direct}.
92~Ele é um homem humilde.~He is a humble man.
93~Ela vem de uma casa humilde.~She {comes|is} from a humble {home|house}.
94~Ele é arrogante demais.~He is too arrogant.
95~Não gosto de gente arrogante.~I do not like arrogant people.
96~Fugir foi um ato covarde.~{Running away was cowardly|Running away was a cowardly act}.
97~Não seja covarde.~Do not be {cowardly|a coward}.
98~Precisamos de gente de mente aberta.~{We need open minded people|We need people with an open mind}.
99~Meus pais têm a mente aberta.~My parents {are open minded|have an open mind}.
100~Ela quer ser cientista.~She wants to be a scientist.
101~Meu pai é arquiteto.~My father is an architect.
102~Há folhas na superfície da água.~There are leaves on the surface of the water.
103~A fé ajuda muita gente.~Faith helps many people.
104~Qual é a base desta ideia?~What is the basis {of|for} this idea?
105~Quem é o presidente da comissão?~Who is the {chairman|president} of the {commission|committee}?
106~A resposta dele foi negativa.~His answer was negative.
107~Não seja enjoado.~Do not be {picky|so picky|fussy}.
108~Ele tem um sorriso maroto.~He has a sneaky smile.
109~Tivemos uma aula sobre saúde sexual.~We had a class about sexual health.~~@m14:sexual
110~O médico respondeu perguntas sobre saúde sexual.~The doctor answered questions about sexual health.~~@m14:sexual
111~Falamos sobre saúde sexual.~We {talked|talk} about sexual health.~~@m14:sexual
`);
add("26",`
1~O telhado tem a forma de um triângulo.~The roof {is shaped like|has the shape of|is in the shape of} a triangle.
2~A lata tem forma de cilindro.~The can {is shaped like|has the shape of|is in the shape of} a cylinder.
3~O governo tem um programa de habitação.~The government has a housing program.
4~Todo cidadão tem direitos.~Every citizen has rights.
5~Os moradores reclamaram do barulho.~The residents complained about the noise.
6~Sou morador deste bairro.~I am a resident of this {district|neighborhood}.
7~Este é um parque público.~This is a public park.
8~O público adorou o show.~The {public|audience} loved the show.
9~Ela me deu uma boa referência.~She gave me a good reference.
10~Fiz referência ao seu livro.~I made {a reference|reference} to your book.
11~A estratégia do time funcionou.~The team's strategy worked.
12~A aranha faz uma teia.~The spider {makes|is making|spins} a web.
13~Achei a receita na web.~I found the recipe on the web.
14~O barco está na baía.~The boat is in the bay.
15~A cidade fica numa baía linda.~The city is {on|in} a beautiful bay.
16~Li isso num blog.~I read {that|this|it} {on|in} a blog.
17~É um país democrático.~It is a democratic country.
18~O processo foi democrático.~The process was democratic.
19~Dê uma descrição do homem.~Give a description of the man.
20~A descrição do hotel era falsa.~The hotel description was false.
21~A energia nuclear é um assunto difícil.~Nuclear power is a hard subject.
22~Há uma usina nuclear perto daqui.~There is a {nuclear plant|nuclear power plant} near here.
23~Ninguém quer uma guerra nuclear.~Nobody wants a nuclear war.
24~A presença dele me acalma.~His presence {calms me|calms me down}.
25~A vitória do time foi incrível.~The team's victory was {incredible|amazing}.
26~Comemoramos a vitória.~We celebrated the victory.
27~Este é um filme clássico.~This is a classic movie.
28~É um erro clássico.~It is a classic mistake.
29~Você está totalmente certo.~You are {entirely|totally|completely|absolutely} {right|correct}.
30~A casa foi inteiramente destruída.~The house was {entirely|completely|totally} destroyed.
31~Há um festival de música no parque.~There is a music festival in the park.
32~O festival começa amanhã.~The festival starts tomorrow.
33~O carro está sem combustível.~The car {is out of fuel|has no fuel|is without fuel|ran out of fuel}.
34~O preço do combustível subiu.~{The price of fuel|The fuel price} {went up|rose|has gone up}.
35~Quero apresentar você ao meu pai.~I want to introduce you to my father.
36~O príncipe vai casar.~The prince {is going to|will} {get married|marry}.
37~É um jornal regional.~It is a regional newspaper.
38~Comemos um prato regional.~We {ate|eat} a regional dish.
39~A sessão começa às oito.~The session starts at eight.
40~Perdi a primeira sessão do curso.~I missed the first session of the course.
41~Vou transferir o dinheiro hoje.~I {am going to|will} transfer the money today.
42~Ele pediu transferência para outra cidade.~He asked for a transfer to another city.
43~Moramos no andar de cima.~{We live on the upper floor|We live upstairs}.
44~Ele machucou a parte superior do braço.~He hurt {his upper arm|the upper part of his arm|the upper part of the arm}.
45~Esta é uma zona de perigo.~This is a {danger|dangerous} zone.
46~É proibido estacionar nesta zona.~{Parking is not allowed|Parking is forbidden|It is forbidden to park|You cannot park} in this zone.
47~Houve um grande avanço na medicina.~There was a {great|big|major|huge} advance in medicine.
48~Vamos avançar para o próximo tema.~{Let's|We are going to|We will} advance to the next subject.
49~A garrafa tem dois litros de capacidade.~The bottle has a capacity of two {liters|litres}.
50~É o meu dever ajudar.~It is my duty to help.
51~A enfermeira está de plantão.~The nurse is on duty.
52~Qual é o nosso roteiro de viagem?~What is our {itinerary|travel itinerary|trip itinerary}?
53~O roteiro inclui três cidades.~The itinerary includes three cities.
54~Temos uma escala de três horas.~We have {a three hour layover|a layover of three hours}.
55~A escala foi em Lima.~The layover was in Lima.
56~Estou cansado por causa do fuso horário.~{I have jet lag|I am jet lagged|I am tired because of jet lag|I am tired because of the jet lag}.
57~O cansaço do fuso dura uns dias.~{Jet lag|The jet lag} lasts {a few|some} days.
58~Onde está o seu cartão de embarque?~Where is your boarding pass?
59~Mostre o cartão de embarque.~Show {your|the} boarding pass.
60~Passamos pela alfândega.~We {went through|passed through} customs.
61~A alfândega abriu minha mala.~{Customs|The customs} opened my {suitcase|bag}.
62~Esta é a minha mala de mão.~This is my {carry on|carry on bag|hand luggage}.
63~Só posso levar uma mala de mão.~I can only {take|bring|carry} {one carry on|one carry on bag|one piece of hand luggage}.
64~Fizemos um passeio turístico.~We {went sightseeing|did some sightseeing}.
65~O passeio turístico leva duas horas.~{The sightseeing tour|The sightseeing trip|The sightseeing} takes two hours.
66~Comprei uma lembrancinha para você.~I bought you a souvenir.
67~Essa lembrancinha é de Paris.~{This|That} souvenir is from Paris.
68~O mochileiro dormiu no banco.~The backpacker slept on {a|the} bench.
69~Meu irmão é mochileiro.~My brother is a backpacker.
70~Conheci um mochileiro da Austrália.~I met a backpacker from Australia.
71~O albergue é barato.~The hostel is cheap.
72~Ficamos numa pousada na praia.~We stayed {at|in} an inn {on|at} the beach.
73~A pousada é muito tranquila.~The inn is very quiet.
74~Dormimos num hotel de estrada.~We slept {at|in} a motel.
75~O hotel de estrada fica perto do posto.~The motel is near the gas station.
76~Há uma área de acampamento no vale.~There is a {campsite|camping area} in the valley.
77~O acampamento está cheio.~The {campsite|camp} is full.
78~Levei meu saco de dormir.~I {took|brought|carried} my sleeping bag.
79~O saco de dormir é quente.~The sleeping bag is warm.
80~Nosso guia de turismo fala inglês.~Our {tour|tourist} guide speaks English.
81~A guia de turismo foi simpática.~The {tour|tourist} guide was {nice|friendly}.
82~Visitamos todos os pontos turísticos.~We visited all the {landmarks|tourist attractions|sights|tourist spots}.
83~A igreja é um marco da cidade.~The church is {a landmark of the city|a landmark in the city|a city landmark}.
84~Precisamos de uma escapada no fim de semana.~We need {a weekend getaway|a getaway on the weekend|a getaway this weekend}.
85~Foi uma ótima escapada.~It was a great getaway.
86~A lua de mel deles foi na Itália.~Their honeymoon was in Italy.
87~Para onde vocês vão na lua de mel?~Where {are you going|will you go} {on|for} your honeymoon?
88~Preciso de um visto para viajar.~I need a visa to travel.
89~O visto vale por um ano.~The visa is {good|valid} for {a|one} year.
90~Meu visto foi recusado.~My visa was {turned down|denied|refused|rejected}.
91~Meu filho estuda no exterior.~My son studies overseas.
92~Ela quer trabalhar no exterior.~She wants to work overseas.
93~Fomos para a esteira de bagagem.~We went to {baggage claim|the baggage claim|the baggage carousel}.
94~A esteira de bagagem está vazia.~The baggage {claim|claim belt|carousel} is empty.
95~Prefiro a poltrona no corredor.~I prefer {an|the} aisle seat.
96~O leite fica no corredor três.~{The milk|Milk} is in aisle three.
97~Houve muita turbulência no voo.~There was a lot of turbulence {on|during|in} the flight.
98~A turbulência me dá medo.~{Turbulence makes me afraid|Turbulence scares me|Turbulence makes me scared|The turbulence scares me}.
99~Quero uma passagem de ida e volta.~I want a {round trip|return} ticket.
100~A viagem de ida e volta custa caro.~The round trip {is expensive|costs a lot}.
101~Comprei uma passagem só de ida.~I bought a one way ticket.
102~Esta rua é de mão única.~{This street is one way|This is a one way street}.
103~Quem é o prefeito desta cidade?~Who is the mayor of this city?
104~A poluição do rio é grande.~The river pollution is {bad|high|serious}.
105~Qual é a sua estratégia?~What is your strategy?
106~O meu blog é sobre comida.~My blog is about food.
107~Vivemos num país democrático.~We live in a democratic country.
108~Sinto a sua presença.~I feel your presence.
109~Qual é a capacidade?~What is the capacity?
110~Aquele prédio é um marco.~That building is a landmark.
`);
add("25",`
1~A escada é em espiral.~{The stairs are spiral|The stairs are in a spiral|It is a spiral staircase}.
2~Custa dez dólares e cinquenta centavos.~It costs ten dollars and fifty cents.
3~Há uma bicicleta enferrujada na garagem.~There is a rusty bicycle in the garage.
4~O sótão está muito empoeirado.~The attic is very dusty.
5~Não há provas contra ele.~There is no {evidence|proof} against him.
6~Um ladrão entrou na casa.~A {burglar|thief} {got into|entered|broke into} the house.
7~O ladrão fugiu pela janela.~The {burglar|thief} {ran away|escaped|fled} {through|out} the window.
8~A polícia prendeu o ladrão.~The police {caught|arrested} the {burglar|thief}.
9~Há um arranhão no meu carro.~There is a scratch on my car.
10~Há uma rachadura na parede.~There is a crack {in|on} the wall.
11~Ouvi passos no corredor.~I heard footsteps in the {hall|hallway|corridor}.
12~Guardamos caixas no porão.~We {keep|store|kept|stored} boxes in the basement.
13~O porão é escuro.~The basement is dark.
14~A ideia é um conceito novo.~The idea is a new concept.
15~Não entendo esse conceito.~I do not understand {this|that} concept.
16~Nosso anfitrião foi muito gentil.~Our host was very kind.
17~O apresentador do programa é famoso.~{The host of the program|The host of the show|The show host} is famous.
18~A moradia é muito cara aqui.~{Housing|The housing} is very expensive here.
19~O custo da mão de obra subiu.~{The cost of labor went up|The cost of labor rose|Labor costs went up}.
20~Foi um trabalho duro.~It was hard {labor|work}.
21~Ela mostrou grande liderança.~She showed great leadership.
22~Precisamos de uma nova liderança.~We need {new|a new} leadership.
23~Perdi o equilíbrio e caí.~I lost my balance and {fell|fell down}.
24~Qual é o meu saldo?~What is my balance?
25~Ele ajudou um companheiro de time.~He helped a {fellow player|teammate}.
26~Ele fez uma mágica.~He did {magic|a magic trick}.
27~Foi uma noite mágica.~It was a {magic|magical} night.
28~Jogaram a rede no mar.~They threw the net into the sea.
29~Qual é o peso líquido?~What is the net weight?
30~Este veículo é muito grande.~This vehicle is very big.
31~É proibido estacionar veículos aqui.~{You cannot park vehicles here|It is forbidden to park vehicles here|It is not allowed to park vehicles here|Parking vehicles here is not allowed}.
32~A beleza do lugar é incrível.~The beauty of the place is {incredible|amazing}.
33~O país tem um bilhão de árvores.~The country has {a|one} billion trees.
34~A empresa vale um bilhão.~The company is worth {a|one} billion.
35~Ele tem uma ficha criminal.~He has a criminal record.
36~A polícia procura o criminoso.~The police are looking for the criminal.
37~Há muitas diferenças culturais.~There are many cultural differences.
38~O evento cultural é de graça.~The cultural event is free.
39~A investigação ainda não terminou.~The investigation {is not over|is not finished|has not finished|has not ended} yet.
40~A polícia abriu uma investigação.~The police {started|opened|launched} an investigation.
41~Ele sabe operar a máquina.~He knows how to operate the machine.
42~Cuidar dos filhos é minha responsabilidade.~{Looking after|To look after} {the|my} kids is my responsibility.
43~Ele tem muita responsabilidade no trabalho.~He has a lot of responsibility at work.
44~Hoje está um pouco mais frio.~It is {slightly|a little|a bit} colder today.
45~Ele está levemente doente.~He is {slightly|a little|a bit} sick.
46~Ela tem um conhecimento técnico.~She has technical knowledge.
47~Cada pessoa é única.~Every person is unique.
48~Este anel é único.~This ring is unique.
49~A loja tem uma grande variedade.~The store has a {great|wide|big|huge} variety.
50~Plantamos uma variedade de flores.~We planted a variety of flowers.
51~Não gosto de filmes com violência.~I do not like movies with violence.
52~A arma foi encontrada no rio.~The weapon was found in the river.
53~O conhecimento é uma arma.~Knowledge is a weapon.
54~Ele passou a juventude na fazenda.~He spent his youth {on|at} the farm.
55~A juventude de hoje é diferente.~{The youth of today is|The youth of today are|The youth today is|Today's youth is} different.
56~O parlamento aprovou a lei.~{Parliament|The parliament} {passed|approved} the law.
57~Visitamos o parlamento em Londres.~We visited {parliament|the parliament} in London.
58~Achei uma nota de dinheiro no chão.~I found a {banknote|bill|note} on the {ground|floor}.
59~Essa cédula é falsa.~{This|That} banknote is {false|fake|counterfeit}.
60~Guarde as notas na carteira.~{Put|Keep} the {banknotes|bills|notes} in {your|the} wallet.
61~O dinheiro está na caixa registradora.~The money is in the cash register.
62~Ela abriu a caixa registradora.~She opened the cash register.
63~Olhe a etiqueta de preço.~Look at the price tag.
64~A camisa não tem etiqueta de preço.~The shirt has no price tag.
65~Trouxe uma sacola de compras.~I brought a shopping bag.
66~A sacola de compras está pesada.~The shopping bag is heavy.
67~Fiz uma lista de compras.~I made a shopping list.
68~O leite está na lista de compras.~{Milk|The milk} is on the shopping list.
69~Estes sapatos foram uma pechincha.~These shoes were a bargain.
70~Gosto de pechinchar na feira.~I like to bargain {at|in} the {fair|market|street market}.
71~Tenho um cupom de desconto.~I have a {coupon|discount coupon}.
72~Ela guarda cupons numa caixa.~She keeps coupons in a box.
73~Recebo meu salário na sexta.~I get my {paycheck|salary|pay} on Friday.
74~Ele gastou o salário todo.~He spent {his whole|all his|his entire} {paycheck|salary}.
75~Meu filho recebe mesada.~My son gets {an allowance|pocket money}.
76~Vou gastar minha mesada.~I {am going to|will} spend my {allowance|pocket money}.
77~Falta pagar uma prestação.~{There is one installment left to pay|There is still one installment to pay|There is one more installment to pay|I still have to pay one installment}.
78~Pago o carro em prestações.~I {pay|am paying} for the car in installments.
79~O quadro foi vendido num leilão.~The painting was sold at {an auction|auction}.
80~Fomos a um leilão de carros.~We went to a car auction.
81~A barraca vende frutas.~The {stall|stand} sells {fruit|fruits}.
82~Ele tem uma barraca na feira.~He has a {stall|stand} at the {fair|market|street market}.
83~A loja está cheia de clientes.~The store is full of {shoppers|customers}.
84~Um comprador perdeu a carteira.~A {shopper|customer|buyer} lost {his|the} wallet.
85~O código de barras não funciona.~The barcode {does not work|is not working}.
86~Essa nota é falsificada.~{This|That} {bill|banknote|note} is {counterfeit|fake}.
87~Ele vende bolsas falsificadas.~He sells {counterfeit|fake} bags.
88~A polícia achou dinheiro falsificado.~The police found {counterfeit|fake} money.
89~Há uma fila no caixa.~There is a line at the {checkout|cashier|cash register}.
90~Pague no caixa.~Pay at the {checkout|cashier|cash register}.
91~Ganhei um vale-presente.~I {got|won} a {gift card|gift certificate|gift voucher}.
92~O vale-presente vale cinquenta.~The gift card is worth fifty.
93~O ouro está no cofre-forte.~The gold is in the {vault|safe}.
94~O banco tem um cofre-forte enorme.~The bank has a {huge|enormous} {vault|safe}.
95~A empresa está falida.~The company is bankrupt.
96~Ele ficou falido no ano passado.~He {went|became} bankrupt last year.
97~O comerciante abriu a loja cedo.~The merchant opened {his|the} store early.
98~Meu avô era comerciante.~My grandfather was a merchant.
99~Os comerciantes pediram ajuda.~The merchants asked for help.
100~Ele é vendedor de carros.~He is a car {dealer|salesman|seller}.
101~Falamos com um negociante de arte.~We {talked|talk} to an art dealer.
102~Ainda não achamos um comprador.~We have not found a buyer yet.
103~O comprador pagou em dinheiro.~The buyer paid in cash.
104~Ela usa o cartão de crédito para tudo.~She uses {her|the} credit card for everything.
105~Minha avó vive da aposentadoria.~My grandmother lives {on|off} {her|a|the} pension.
106~Ele recebe uma pensão pequena.~He gets a small pension.
107~A aposentadoria não é suficiente.~The pension is not enough.
108~O preço da moradia subiu.~{The price of housing|Housing prices} {went up|rose|has gone up}.
109~A beleza não é tudo.~Beauty is not everything.
110~Ele não é um criminoso.~He is not a criminal.
111~Preciso de ajuda técnica.~I need technical help.
112~A violência é um problema.~Violence is a problem.
113~Use o cupom para pagar menos.~Use the coupon to pay {a lower price|less}.
114~O código de barras está na caixa.~The barcode is on the box.
115~Somos companheiros de equipe.~We are {fellow team members|teammates|fellow members of the team}.
`);
add("27",`
1~Meu filho insistiu em ir.~My son insisted on going.
2~Que ideia fantástica!~What a fantastic idea!
3~O governador visitou a cidade.~The governor visited the city.
4~Ela quer ser governadora.~She wants to be {governor|a governor}.
5~Esta é uma área industrial.~This is an industrial area.
6~O país teve um avanço industrial.~The country had an industrial {advance|advancement}.
7~Fizemos um projeto conjunto.~We {did|made} a joint project.
8~Minhas articulações doem no inverno.~My joints {hurt|ache} in the winter.
9~Esta faca é de aço.~This knife is {steel|made of steel}.
10~Uma cerveja gelada, por favor.~A cold beer, please.
11~Meu pai não bebe cerveja.~My father does not drink beer.
12~O capitão deu um comando.~The captain gave a command.
13~Ele comanda o navio.~He {is in command of|commands} the ship.
14~A tripulação do avião foi gentil.~The {airplane|flight} crew {was|were} kind.
15~A equipe de filmagem chegou.~The movie crew arrived.
16~A água é um elemento essencial.~Water is an essential element.
17~Este é um elemento importante do plano.~This is an important element of the plan.
18~Ele é meu inimigo.~He is my enemy.
19~O leão é o inimigo da zebra.~The lion is the zebra's enemy.
20~Precisamos garantir a segurança.~We need to ensure {safety|security}.
21~Quero garantir que todos comam.~I want to ensure {that everyone|everyone} eats.
22~É um problema ambiental.~It is an environmental problem.
23~Ela estuda ciências ambientais.~She studies environmental {science|sciences}.
24~Ele tem uma grande inteligência.~He has great intelligence.
25~A inteligência dos golfinhos é incrível.~{The intelligence of dolphins|The intelligence of the dolphins|Dolphin intelligence|The dolphins' intelligence} is {incredible|amazing}.
26~A inteligência não é tudo.~Intelligence is not everything.
27~Meu bisavô foi soldado.~My great grandfather was a soldier.
28~A aparência não é importante.~{Appearance|The appearance} is not important.
29~Ele se preocupa muito com a aparência.~He {cares|worries} a lot about his appearance.
30~Sua aparição surpreendeu a todos.~{His|Her|Your} appearance surprised everyone.
31~Eles fazem trabalhos domésticos.~They do domestic {work|chores|tasks|jobs}.
32~Este é um lugar histórico.~This is a {historical|historic} place.
33~Hoje vamos homenagear os professores.~Today we {will|are going to} honor the teachers.
34~O preço mínimo é dez reais.~The minimum price is {ten|ten reais}.
35~Você precisa de no mínimo oito horas de sono.~You need {a minimum of|at least} eight hours of sleep.
36~A velocidade máxima é oitenta.~The maximum speed is eighty.
37~Ela é uma falante nativa de inglês.~She is {a native English speaker|a native speaker of English}.
38~Originalmente, sou de Recife.~{I am originally from Recife|Originally I am from Recife}.
39~A casa era originalmente uma escola.~The house was originally a school.
40~Ela ganhou o prêmio supremo.~She won the supreme {award|prize}.
41~É um esforço supremo.~It is a supreme effort.
42~Combine o leite com os ovos.~Combine the milk with the eggs.
43~As duas cores combinam bem.~The two colors {combine well|match well|go well together}.
44~A comunicação é essencial.~Communication is essential.
45~Trabalho na área de comunicação.~I work in {communication|communications|the communication area|the communications field}.
46~Isso é só uma suposição.~{That|This} is {just|only} {an assumption|a supposition}.
47~Sua suposição está errada.~Your assumption is wrong.
48~Vamos levar isso em consideração.~{We will|We are going to|Let us} take {that|this|it} into consideration.
49~Obrigado pela sua consideração.~Thank you for your consideration.
50~Ele tem um bom julgamento.~He has {good|a good} {judgment|judgement}.
51~Não faça um juízo tão rápido.~Do not make such a {quick|fast} {judgment|judgement}.
52~Essa é a minha hipótese.~{That|This} is my hypothesis.
53~A hipótese estava errada.~The hypothesis was wrong.
54~Precisamos testar a hipótese.~We need to test the hypothesis.
55~O médico vai avaliar o paciente.~The doctor {is going to|will} evaluate the patient.
56~Vamos avaliar os resultados.~{Let us|We are going to|We will} evaluate the results.
57~Como o professor avalia os alunos?~How does the teacher evaluate the students?
58~Como você interpreta este poema?~How do you interpret this poem?
59~Não interprete mal as minhas palavras.~{Do not interpret my words in a bad way|Do not misinterpret my words|Do not interpret my words the wrong way|Do not interpret my words wrongly}.
60~Os cães percebem os sons melhor que nós.~{Dogs|The dogs} perceive sounds better than {we do|us|we}.
61~Eu percebo as coisas de outro modo.~I perceive things {in a different way|in another way|differently}.
62~Como você enxerga o mundo?~How do you {perceive|see} the world?
63~Não consigo distinguir as duas.~I cannot {distinguish the two|distinguish between the two|tell the two apart}.
64~Você distingue o azul do verde?~{Can|Do} you distinguish {blue from green|between blue and green}?
65~Eu acho que ele vem.~I {reckon|think} he {is coming|will come|comes}.
66~Calculo que sejam dez milhas.~I reckon it is ten miles.
67~Muitas palavras derivam do latim.~Many words {derive|are derived|come} from Latin.
68~Ele tira prazer do trabalho.~He derives pleasure from his {work|job}.
69~O que você quer dar a entender?~What {are you implying|do you imply|do you want to imply}?
70~Ele insinuou que eu menti.~He {implied|insinuated} {that I|I} {lied|had lied}.
71~O professor deu ênfase à pronúncia.~The teacher {put emphasis on|gave emphasis to|placed emphasis on} pronunciation.
72~A ênfase está na primeira parte.~The emphasis is on the first part.
73~Qual é o objetivo da reunião?~What is the objective of the meeting?
74~Tente ser objetivo.~Try to be objective.
75~Quais são os critérios?~What are the criteria?
76~Ele não atende aos critérios.~He does not {meet|fulfill} the criteria.
77~Essa é uma característica dele.~{That|This} is {a characteristic of his|one of his characteristics|his characteristic}.
78~A paciência é uma característica importante.~Patience is an important characteristic.
79~Não há distinção entre eles.~There is no distinction between them.
80~Há uma distinção clara entre as ideias.~There is a clear distinction between the ideas.
81~O livro dá uma boa visão do problema.~The book {gives|provides} a good insight {into|on|of} the problem.
82~Ela tem uma compreensão profunda das pessoas.~She has {a lot of insight into|a deep insight into|deep insight into} people.
83~A percepção dele mudou.~His perception changed.
84~É uma questão de percepção.~It is a {question|matter} of perception.
85~Vi o meu reflexo na água.~I saw my reflection in the water.
86~Depois de muita reflexão, aceitei.~After {a lot of|much} reflection, I accepted.
87~Qual é a sua interpretação?~What is your interpretation?
88~A interpretação do ator foi ótima.~The actor's {interpretation|performance} was great.
89~Quais são as implicações disso?~What are the implications of {this|that|it}?
90~Essa escolha tem uma implicação importante.~{That|This} {choice|decision} has an important implication.
91~Ele não pensou na implicação.~He did not think about the implication.
92~A probabilidade de chover é alta.~The probability {of rain|of raining|that it will rain} is high.
93~Qual é a probabilidade de ganhar?~What is the probability of winning?
94~A incerteza me preocupa.~{Uncertainty|The uncertainty} worries me.
95~Preciso de uma medida precisa.~I need a precise {measure|measurement}.
96~Seja mais preciso.~Be more precise.
97~Qual é a hora exata?~What is the exact time?
98~Não lembro o número exato.~I do not remember the exact number.
99~Foi um dia fantástico.~It was a fantastic day.
100~O navio é de aço.~The ship is {steel|made of steel}.
101~O soldado está cansado.~The soldier is tired.
102~Qual é o mercado doméstico?~What is the domestic market?
103~É um momento histórico.~It is a {historical|historic} moment.
104~É uma grande honra para mim.~It is a great honor for me.
105~Qual é o preço máximo?~What is the maximum price?
106~Este pássaro é nativo do Brasil.~This bird is native {to|of|from} Brazil.
107~Ele é o líder supremo.~He is the supreme leader.
108~Vou interpretar para eles.~I {will|am going to} interpret for them.
109~A incerteza é difícil.~{Uncertainty|The uncertainty} is {hard|difficult}.
`);
add("29",`
1~Lemos um romance histórico.~We read a historical novel.
2~Meu avô usa cadeira de rodas.~My grandfather uses a wheelchair.
3~O carrinho de bebê é vermelho.~The {stroller|baby stroller|pram} is red.
4~Meu pai está ficando careca.~My father is {going|getting|becoming} bald.
5~Vim especificamente para ver você.~I came specifically to see you.
6~O remédio é especificamente para crianças.~The medicine is specifically for kids.
7~Moro numa área urbana.~I live in an urban area.
8~A vida urbana é corrida.~Urban life is {busy|hectic|rushed}.
9~É uma aeronave militar.~It is a military aircraft.
10~Há um conflito entre os dois países.~There is a conflict between the two countries.
11~Não quero conflito com ninguém.~I do not want {a conflict|conflict} with anyone.
12~O mundo corporativo é duro.~The corporate world is hard.
13~A distribuição de comida começa hoje.~{The food distribution|The distribution of food} starts today.
14~A distribuição não foi justa.~The distribution was not fair.
15~Vamos prolongar a nossa estada.~{We are going to|We will|Let us} extend our stay.
16~Eles vão estender a estrada.~They {are going to|will} extend the road.
17~Ela é muito simpática.~She is very {friendly|nice}.
18~Temos um cachorro amigável.~We have a friendly dog.
19~Esta é a primeira fase do projeto.~This is the first phase of the project.
20~Meu filho está numa fase difícil.~My son {is going through|is in} a difficult phase.
21~O ar aqui é puro.~The air here is pure.
22~Foi pura sorte.~It was pure luck.
23~O portão deixa a casa segura.~The gate {makes|keeps} the house {secure|safe}.
24~Precisamos garantir um lugar.~We need to {secure|guarantee} a {place|spot}.
25~Basicamente, é isso.~{That is basically it|Basically, that is it|Basically, this is it}.
26~Os dois são basicamente iguais.~{The two|Both} are basically the same.
27~Entendi a palavra pelo contexto.~I {got|understood} the word {from|through|by} the context.
28~O meu seguro tem boa cobertura.~My insurance has good coverage.
29~A cobertura do jogo foi ótima.~The coverage of the game was great.
30~Há uma exposição de flores na praça.~There is a flower display in the {square|plaza}.
31~A tela do aparelho está quebrada.~{The display on the device|The display of the device|The device display|The screen of the device|The device screen} is broken.
32~Você consegue identificar o ladrão?~Can you identify the thief?
33~Não consigo identificar esse som.~I cannot identify {that|this} sound.
34~Ele trabalha no ministério.~He works {at|in} the ministry.
35~O ministério da saúde fez um aviso.~The {health ministry|ministry of health} {made an announcement|issued a warning|gave a warning}.
36~O ministério está fechado hoje.~The ministry is closed today.
37~Mude o modo da câmera.~Change the camera mode.~~@m19:mode
38~Este é o meu modo preferido.~This is {the mode I like best|my favorite mode|my preferred mode}.~~@m19:mode
39~Estou lendo um romance policial.~I am reading a {detective|crime|police} novel.
40~Ela escreveu o primeiro romance.~She wrote {her|the} first novel.
41~Ele tem uma visão para o futuro.~He has a vision for the future.
42~Os óculos melhoram a visão.~{Glasses|The glasses} improve {your|the} {vision|sight}.
43~Nosso time é o campeão.~Our team is {the champion|the champions|champion}.
44~Os preços subiram, por isso a reclamação.~{Prices|The prices} {went up|rose}, hence the complaint.
45~O público era em grande parte jovem.~The audience was {largely|mostly} young.
46~A culpa é em grande parte minha.~{The fault is largely mine|It is largely my fault|The blame is largely mine}.
47~A loja vende principalmente roupas.~The store {primarily|mainly|mostly} sells clothes.
48~Somos primariamente uma escola.~We are primarily a school.
49~O jogo está praticamente ganho.~The game is {virtually|practically|almost} won.
50~A cidade estava praticamente vazia.~The city was {virtually|practically|almost} empty.
51~Foi precisamente isso que eu disse.~{That|This} {is|was} {precisely|exactly} what I said.
52~Chegamos precisamente às oito.~We arrived {at precisely eight|precisely at eight|at exactly eight|exactly at eight}.
53~Os irmãos se vestem de modo parecido.~The {brothers|siblings} dress {similarly|in a similar way}.
54~Meu pai gosta de café e, igualmente, de chá.~My father likes coffee and, similarly, tea.
55~Ele não estudou e, consequentemente, reprovou.~He did not study and {consequently failed|consequently he failed|he consequently failed}.
56~Choveu muito e, consequentemente, o rio subiu.~It rained a lot, and consequently the river {went up|rose}.
57~Posteriormente, ele mudou de ideia.~{He subsequently changed his mind|Subsequently, he changed his mind|He changed his mind subsequently}.
58~Em primeiro lugar, quero agradecer.~{Firstly|First|First of all|In the first place}, I want to {thank you|say thank you}.
59~Em primeiro lugar, não temos dinheiro.~{Firstly|First|First of all|In the first place}, we have no money.
60~Em segundo lugar, está tarde.~{Secondly|Second|In the second place}, it is late.
61~Em segundo lugar, preciso dormir.~{Secondly|Second|In the second place}, I need to sleep.
62~Ele provavelmente esqueceu.~He {presumably|probably} forgot.
63~Ao que tudo indica, ela já sabe.~{Presumably|Apparently}, she already knows.
64~Ao todo, somos dez.~{Altogether|In total}, {there are ten of us|we are ten}.
65~Isso é totalmente diferente.~{That|This} is {altogether|totally|completely} different.
66~A prova foi surpreendentemente fácil.~The test was surprisingly easy.
67~Ele cozinha surpreendentemente bem.~He cooks surprisingly well.
68~O preço é razoavelmente bom.~The price is reasonably good.
69~Ele fala inglês razoavelmente bem.~He speaks English reasonably well.
70~Ela disse não com firmeza.~{She said no firmly|She firmly said no}.
71~Segure a corda firmemente.~Hold the rope firmly.
72~Pegue o bebê delicadamente.~{Pick up|Take} the baby {gently|delicately}.
73~Ela fechou a porta delicadamente.~{She closed the door gently|She gently closed the door|She closed the door softly}.
74~Choveu muito forte.~It rained {heavily|very heavily|very hard|really hard}.
75~Ele bebe muito.~He drinks {heavily|a lot}.
76~Os preços caíram drasticamente.~{Prices|The prices} {dropped|fell} {dramatically|drastically}.
77~O clima mudou drasticamente.~The {weather|climate} {changed|has changed} {dramatically|drastically}.
78~Esse fio é potencialmente perigoso.~{That|This} wire is potentially dangerous.
79~Ele é potencialmente um cliente.~He is {potentially a customer|a potential customer}.
80~Terminamos o projeto com sucesso.~{We successfully finished the project|We finished the project successfully}.
81~Ele atravessou o rio com sucesso.~{He successfully crossed the river|He crossed the river successfully}.
82~Eu faria de outro jeito.~I would do it {differently|another way|in another way|in a different way}.
83~Não quero café nem chá.~{I want neither coffee nor tea|I do not want coffee or tea}.
84~O gato está debaixo da cama.~The cat is beneath the bed.
85~Há água debaixo do chão.~There is water {beneath the ground|underground}.
86~Ele escondeu a carta debaixo do livro.~He hid the letter beneath the book.
87~Encontrei um brinco no sofá.~I found an earring on the sofa.
88~Ele tem inúmeros amigos.~He has numerous friends.
89~A aeronave é nova.~The aircraft is new.
90~Custa aproximadamente vinte reais.~It costs approximately {twenty|twenty reais}.
91~Ele trabalha no setor corporativo.~He works in the corporate sector.
92~A tropa chegou à cidade.~The {troops|troop} arrived in the city.
93~Ele mentiu, por isso o problema.~He lied, hence the problem.
94~Ela é praticamente da família.~She is {virtually|practically|almost} {family|part of the family}.
95~Ele saiu e, posteriormente, voltou.~He left and subsequently returned.
96~Nem eu nem ele sabemos.~{Neither he nor I know|Neither I nor he knows|Neither of us knows}.
97~Fizemos numerosas perguntas.~We asked numerous questions.
98~Há aproximadamente vinte alunos.~There are approximately twenty students.
99~Uma tropa passou pela rua.~A troop {passed along|passed through|passed down|went down} the street.
100~Entendo o contexto da história.~I understand the context of the story.
101~A escola não tem verba.~The school {has no|does not have} {funding|funds}.~~@m19:funding
102~O computador está no modo avião.~The computer is in airplane mode.~~@m19:mode
103~Cortaram o financiamento da escola.~They cut the school's funding.~~@m19:funding
`);
add("28",`
1~Há muita incerteza sobre o futuro.~There is a lot of uncertainty about the future.
2~Ninguém conhece o futuro.~Nobody knows the future.
3~Ela pensa no futuro.~She {thinks|is thinking} {about|of} the future.
4~Morei lá por uma década.~I lived there for a decade.
5~Faz uma década que não o vejo.~{I have not seen him in a decade|I have not seen him for a decade|It has been a decade since I saw him}.
6~A última década trouxe muitas mudanças.~The {last|past} decade {brought|has brought} many changes.
7~Coloquei um software novo no meu computador.~{I put some new software on my computer|I installed some new software on my computer|I installed new software on my computer}.
8~Este software é de graça.~This software is free.
9~Ninguém consegue prever o tempo.~Nobody can predict the weather.
10~É difícil prever o resultado.~It is hard to predict the result.
11~Os preços vão diminuir.~{Prices|The prices} {are going to|will} {decrease|go down}.
12~Houve uma queda no número de alunos.~There was a {decrease|drop|fall} in the number of students.
13~O fluxo de carros está grande.~{The flow of cars|The car flow} is {heavy|big|high|intense}.
14~A água corre do rio para o lago.~{The water|Water} flows from the river {to|into} the lake.
15~O transporte público é ruim aqui.~{Public transport|Public transportation|The public transport|The public transportation} is bad here.
16~Vão transportar os móveis amanhã.~They {are going to|will} transport the furniture tomorrow.
17~Isso é assunto meu.~{That|This|It} is my {affair|business}.
18~Foi um caso muito estranho.~It was a very strange {affair|case}.
19~Essa roupa não é apropriada.~{Those|These} clothes are not appropriate.
20~Escolha o momento apropriado.~Choose the appropriate {time|moment}.
21~Ela estuda teatro.~She studies {drama|theater}.
22~Não faça tanto drama.~Do not make {such a drama|so much drama}.
23~A entrada do parque é de graça.~{Entry|The entry|Entrance|The entrance} {to|of} the park is free.
24~Proibida a entrada.~{No entry|Entry is forbidden|Entry prohibited|Entry is not allowed}.
25~A menina tem cabelos dourados.~The girl has golden hair.
26~O sol deixou o céu dourado.~The sun {turned|made|left} the sky golden.
27~Que oportunidade de ouro!~What a golden opportunity!
28~Ganhei uma bolsa para estudar.~I {got|won} a {grant|scholarship} to study.
29~O governo vai conceder a verba.~The government {is going to|will} grant the {money|funding|funds}.
30~Qual é a relação entre os dois?~What is the {relation|relationship|connection} between the two?
31~Ele é um parente distante.~He is a distant {relation|relative}.
32~Precisamos de um método científico.~We need a scientific method.
33~Ninguém deve abusar dos animais.~Nobody should abuse animals.
34~Foi um momento emocional.~It was an emotional moment.
35~Ela ficou muito emocionada.~She {got|was|became} very {emotional|moved|touched}.
36~A escola tem boas instalações.~The school has good facilities.
37~O clube abriu um espaço novo.~The club opened a new {facility|space}.
38~A raposa correu pela neve.~The fox ran {through|across|in} the snow.
39~Há uma raposa perto das galinhas.~There is a fox near the {chickens|hens}.
40~Há um problema interno na empresa.~There is an internal problem {at|in} the company.
41~A parede interna é branca.~The {internal|interior|inside} wall is white.
42~A parede externa é amarela.~The {external|exterior|outside} wall is yellow.
43~Precisamos de ajuda externa.~We need external help.
44~A casa é relativamente nova.~The house is relatively new.
45~Ela trabalha no setor privado.~She works in the private sector.
46~O setor de viagens foi bem.~The {travel|tourism} sector did well.
47~O artista trabalha no estúdio.~The artist works {in|at} the studio.
48~A corrente da bicicleta saiu.~The bicycle chain {came off|fell off|came out}.
49~É uma rede de lojas famosa.~It is a {well known|famous} {chain of stores|store chain}.
50~Você precisa ter confiança em você.~You need to have confidence in yourself.
51~Ele falou com muita confiança.~He spoke with a lot of confidence.
52~Esse relógio é falso.~{That|This} watch is fake.
53~Li uma notícia falsa.~I read {some fake news|fake news|a fake news story|a piece of fake news}.
54~Roubaram a identidade dele.~They stole his identity.
55~Qual é a identidade do autor?~What is the identity of the author?
56~Precisamos manter a casa limpa.~{We need to maintain a clean house|We need to keep the house clean}.
57~É caro manter um carro.~It is expensive to {maintain|keep} a car.
58~Temos que conservar o jardim.~We have to {maintain|preserve|keep up} the garden.
59~Pela lei, isso não é legal.~{That|This|It} is not legal.
60~Você precisa de ajuda jurídica.~You need legal help.
61~Meu pai é muito rígido.~My father is very strict.
62~A escola tem regras rigorosas.~The school has {strict|rigorous} rules.
63~Ele passou um ano na cadeia.~He spent a year in jail.
64~O ladrão foi para a cadeia.~The thief went to jail.
65~Vão suspender o jogo por causa da chuva.~They {are going to|will} suspend the game because of {rain|the rain}.
66~A escola decidiu suspender o aluno.~The school decided to suspend the student.
67~Leia a cláusula do contrato.~Read the clause {in|of} the contract.
68~Esta cláusula não é justa.~This clause is not fair.
69~Eles querem uma emenda à lei.~They want an amendment to the law.
70~Vou processar a empresa.~I {am going to|will} sue the company.
71~Ele ameaçou me processar.~He threatened to sue me.
72~O processo na justiça levou dois anos.~The lawsuit {lasted|took} two years.
73~Ele pagou a fiança.~He paid {the bail|bail}.
74~Estamos esperando o veredito.~We are waiting for the verdict.
75~O depoimento dele foi importante.~His {testimony|statement} was important.
76~Ela ouviu o testemunho do vizinho.~She heard the neighbor's testimony.
77~Tentaram contrabandear animais.~They tried to smuggle animals.
78~Tenho hora para voltar para casa.~I have a curfew.
79~A cidade impôs um toque de recolher.~The city {set|imposed} a curfew.
80~A guarda das crianças ficou com a mãe.~{The mother got custody of the kids|The mother kept custody of the kids|The custody of the kids went to the mother}.
81~Ele está sob custódia da polícia.~He is {in|under} police custody.
82~Estacionar aqui é uma infração.~Parking here is an {offense|infraction|violation}.
83~Não quis causar ofensa.~I did not {want|mean} to {give|cause} offense.
84~A polícia abriu um inquérito.~The police opened an inquiry.
85~O inquérito levou um mês.~The inquiry took a month.
86~Ele vai confessar a verdade.~He {is going to|will} confess the truth.
87~Tenho que confessar uma coisa.~I have to confess {something|one thing}.
88~Eles alegam que não sabiam.~They allege that they did not know.
89~Os vizinhos alegam que ele mentiu.~The neighbors allege that he lied.
90~Quem vai governar o país?~Who {is going to|will} govern the country?
91~É difícil governar uma cidade grande.~It is hard to govern a big city.
92~A polícia vai fazer cumprir a lei.~The police {are going to|will} enforce the law.
93~É difícil fazer cumprir essa regra.~It is hard to enforce {that|this} rule.
94~Não viole as regras.~Do not violate the rules.
95~Isso viola os meus direitos.~{That|This|It} violates my rights.
96~Ninguém quis testemunhar.~Nobody wanted to testify.
97~A lei proíbe fumar aqui.~The law prohibits smoking here.
98~Vão proibir a venda de armas.~They {are going to|will} prohibit the sale of {guns|weapons}.
99~O hotel proíbe animais.~The hotel prohibits {pets|animals}.
100~O bilhete dá direito a uma bebida.~The ticket {will entitle|entitles} you to a drink.
101~Isso não me dá direito a nada.~{That|This|It} does not entitle me to anything.
102~A nova geração é diferente.~The new generation is different.
103~Ele lê uma revista científica.~He reads a scientific {journal|magazine}.
104~Foi um abuso de poder.~It was an abuse of power.
105~Estou relativamente feliz.~I am relatively happy.
106~Este é o meu estúdio.~This is my studio.
107~A emenda passou.~The amendment {passed|was passed|was approved}.
108~O processo na justiça ainda não terminou.~The lawsuit {is not over|is not finished|has not finished|has not ended} yet.
109~A fiança é alta.~The bail is high.
110~O veredito sai amanhã.~The verdict {comes out|will come out|is coming out} tomorrow.
111~Isso é vandalismo.~{That|This|It} is vandalism.
112~Chega de vandalismo na escola.~{No more|Enough} vandalism {at|in the} school.
113~Eles contrabandeiam armas.~They smuggle {weapons|guns}.
114~Ela não quer depor.~She does not want to testify.
`);
add("30",`
1~O abuso de álcool faz mal.~{Alcohol abuse|The abuse of alcohol} is {harmful|bad for you|bad for your health}.
2~O senado aprovou a emenda.~The senate {passed|approved} the amendment.
3~Há numerosos motivos.~There are numerous reasons.
4~A frase muda de sentido fora do contexto.~The sentence changes {its meaning|meaning} out of context.~~@meaning
5~Todos querem liberdade.~Everyone wants freedom.
6~Queremos justiça.~We want justice.
7~Obrigado pela sua gentileza.~Thank you for your kindness.
8~Qual é o propósito disso?~What is the purpose of {this|that|it}?
9~O propósito da viagem é descansar.~The purpose of the trip is to rest.
10~Meu nome tem um significado bonito.~My name has a beautiful meaning.~~@meaning
11~A vida tem um sentido.~Life has {meaning|a meaning}.~~@meaning
12~O país passa por uma crise.~The country is going through a crisis.
13~A crise afetou muitas famílias.~The crisis affected many families.
14~Ela é editora de um jornal.~She is {a newspaper editor|an editor of a newspaper|the editor of a newspaper}.
15~O rei governa o reino.~The king {rules|governs} the kingdom.
16~Era uma vez um reino distante.~{Once|Once upon a time} there was a {distant|faraway} kingdom.
17~Ela estuda literatura.~She studies literature.
18~A literatura brasileira é rica.~Brazilian literature is rich.
19~A loja tem uma boa seleção de vinhos.~The store has a good selection of wines.
20~Ele fez a seleção.~He made the selection.
21~Atravessamos um riacho.~We crossed a {stream|creek}.
22~Vou transmitir o jogo ao vivo.~I {am going to|will} stream the game live.
23~Eles lutam para pagar o aluguel.~They struggle to pay the rent.
24~Foi uma luta difícil.~It was a hard {struggle|fight}.
25~Qual é o tema da festa?~What is the theme of the party?
26~O tema do livro é a amizade.~The theme of the book is friendship.
27~O apartamento é minúsculo.~The apartment is tiny.
28~Geralmente almoço ao meio-dia.~I {typically|usually|generally} have lunch at noon.
29~É um prato tipicamente brasileiro.~It is a {typically|typical} Brazilian dish.
30~Sentei no meu lugar de costume.~I sat {in|at} my usual {place|spot|seat}.
31~Vou pedir o de costume.~{I will have|I am going to have|I will order|I am going to order} the usual.
32~A assembleia vai votar hoje.~The assembly {is going to|will} vote today.
33~A montagem é na garagem.~The assembly is in the garage.
34~Ela é capaz de tudo.~She is capable of {anything|everything}.
35~Sou capaz de fazer isso sozinho.~I am capable of doing {this|that|it} {alone|by myself|on my own}.
36~É uma ótima combinação.~It is a great combination.
37~Qual é a combinação do cofre?~What is the combination of the {vault|safe}?
38~Não tenho desejo de voltar.~I have no desire to go back.
39~A que você se refere?~{What do you refer to|What are you referring to|To what do you refer}?
40~O livro se refere a um fato real.~The book refers to a real {fact|event}.
41~Essa informação não é relevante.~{That|This} {information|fact} is not relevant.
42~É uma pergunta relevante.~It is a relevant question.
43~Vamos procurar ajuda.~{We are going to|We will|Let us} seek help.
44~Muitos buscam uma vida melhor.~{Many people|Many} seek a better life.
45~Ele fez um voo solo.~He {did|made} a solo flight.
46~Ela viajou sozinha pela primeira vez.~She traveled {solo|alone|by herself|on her own} for the first time.
47~A polícia achou uma bomba.~The police found a bomb.
48~A bomba destruiu o prédio.~The bomb destroyed the building.
49~Ela é muito criativa.~She is very creative.
50~Preciso de uma ideia criativa.~I need a creative idea.
51~O programa é educativo.~The program is educational.
52~A cidade tem pouco entretenimento.~The city {has little|has very little|does not have much} entertainment.
53~Ele trabalha com entretenimento.~He works {in|with} entertainment.
54~Este é um caso extremo.~This is an extreme case.
55~A câmara municipal vai votar.~The city council {is going to|will} vote.
56~Ele faz parte do conselho.~He {is on|is part of|is a member of} the council.
57~O ministro renunciou.~The minister {left his job|resigned|has resigned}.
58~O governo quer uma reforma.~The government wants a reform.
59~Eles vão reformar a lei.~They {are going to|will} reform the law.
60~A reforma vai levar anos.~The reform {will|is going to} take years.
61~Meu avô é muito conservador.~My grandfather is very conservative.
62~É um partido conservador.~It is a conservative party.
63~Meus pais são liberais.~My parents are liberal.
64~Ele votou no partido liberal.~He voted for the liberal party.
65~A oposição criticou o plano.~The opposition {criticized|criticised} the plan.
66~Ela lidera a oposição.~She leads the opposition.
67~A eleição presidencial é este ano.~The presidential election is this year.
68~Não gosto de política.~I do not like politics.
69~O senado vai votar amanhã.~The senate {is going to|will} vote tomorrow.
70~Ela foi eleita para o senado.~She was elected to the senate.
71~Os dois países assinaram um tratado.~The two countries signed a treaty.
72~O tratado trouxe paz.~The treaty brought peace.
73~Eles são nossos aliados.~They are our allies.
74~Ele é um aliado fiel.~He is a {true|loyal|faithful} ally.
75~Ela é uma defensora dos animais.~She is {an advocate for animals|an advocate of animals|an animal advocate}.
76~O país sofreu uma sanção.~The country {got|suffered} a sanction.
77~A sanção afetou o comércio.~The sanction affected trade.
78~A intervenção do governo ajudou.~{The government's intervention|Government intervention|The government intervention} helped.
79~Precisamos de uma intervenção médica.~We need a medical intervention.
80~Coloque a cédula na urna.~Put the ballot in the {box|ballot box}.
81~A votação é secreta.~The {ballot|vote|voting} is secret.
82~O país vai fazer um referendo.~The country {is going to|will} {have|hold} a referendum.
83~O povo votou no referendo.~The people voted in the referendum.
84~Muitos civis fugiram da guerra.~Many civilians {ran away from|fled|fled from|escaped from} the war.
85~Ele é um civil, não um soldado.~He is a civilian, not a soldier.
86~O ditador deixou o país.~The dictator left the country.
87~Ela era uma ditadora em casa.~She was a dictator at home.
88~O país é uma monarquia.~The country is a monarchy.
89~A monarquia acabou há muito tempo.~The monarchy ended {long ago|a long time ago}.
90~Houve um tumulto na praça.~There was a riot in the square.
91~A polícia controlou o motim.~The police controlled the riot.
92~A cidadania traz direitos e deveres.~Citizenship brings rights and duties.
93~Isso é pura propaganda.~{That|This|It} is pure propaganda.
94~A propaganda do governo está em todo lugar.~{Government propaganda|The government propaganda|The government's propaganda} is everywhere.
95~O porta-voz falou com os repórteres.~The {spokesperson|spokesman} talked to the reporters.
96~Ela é porta-voz do hospital.~She is {the hospital spokesperson|the hospital's spokesperson|a spokesperson for the hospital|the spokesperson of the hospital|the hospital spokeswoman}.
97~Meu tio é diplomata.~My uncle is a diplomat.
98~O golpe mudou o país.~The coup changed the country.
99~Respeite a minha privacidade.~Respect my privacy.
100~Meus pais me dão apoio.~My parents {give me support|support me}.
101~O editor está ocupado.~The editor is busy.
102~Um peixe minúsculo nadava ali.~A tiny fish was swimming there.
103~Meu maior desejo é ver você.~My {biggest|greatest} desire is to see you.
104~A visita ao museu foi educativa.~{The museum visit|The visit to the museum} was educational.
105~Faz um frio extremo.~{The cold is extreme|It is extremely cold}.
106~Ela é defensora da paz.~She is {an advocate for peace|an advocate of peace|a peace advocate}.
107~Tenho dupla cidadania.~I have {double|dual} citizenship.
108~Ela quer ser diplomata.~She wants to be a diplomat.
109~Houve um golpe no país.~There was a coup in the country.
110~O avião presidencial é branco.~The presidential airplane is white.
`);
add("24",`
112~A escola perdeu a verba.~The school lost {its|the} funding.
113~O projeto não tem financiamento.~The project {has no|does not have} funding.
114~A verba acabou.~The {funding|funds} {ran|has run} out.
`);
add("31",`
1~Ela teve que inventar uma desculpa.~She had to {come up with|make up|invent} an excuse.
2~Quem vai bolar um plano?~{Who is going to|Who will} come up with {a|the} plan?
3~Mal posso esperar para ver você.~{I look forward to seeing you|I am looking forward to seeing you|I can not wait to see you}.
4~Estou ansioso pelas férias.~{I look forward to|I am looking forward to} {my|the} vacation.
5~Não vejo a hora de viajar.~{I look forward to traveling|I am looking forward to traveling|I can not wait to travel}.
6~Preciso me livrar deste sofá velho.~I need to get rid of this old sofa.
7~Não consigo me livrar da tosse.~I cannot get rid of {this|the|my} cough.
8~Tenho que diminuir o açúcar.~I have to cut down on sugar.
9~Ele precisa beber menos cerveja.~He needs to {cut down on beer|drink less beer}.
10~Ele não vai escapar impune.~He {will not|is not going to} get away with it.
11~Você não pode fazer isso e ficar por isso mesmo.~{You cannot get away with that|You cannot do that and get away with it}.
12~Defenda os seus direitos.~{Stand up for|Defend} your rights.
13~Ela defendeu o irmão.~She {stood up for|defended} her brother.
14~Meu tio largou a faculdade.~My uncle {dropped out of|quit} college.
15~Não largue o curso.~Do not {drop out of|quit|drop} the course.
16~Trabalhei mais para compensar o atraso.~I {worked more|worked harder} to {make up for|compensate for} the delay.
17~Não despreze os outros.~Do not {look down on|despise} others.
18~Esta fruta tem poucas calorias.~This fruit has few calories.
19~Comemos principalmente verduras.~We {eat mainly|mainly eat|mainly ate|mostly eat} vegetables.
20~O problema é principalmente o preço.~The problem is {mainly|mostly} the price.
21~Visitamos a praça da república.~We visited {Republic Square|the Republic Square}.
22~Este é um território novo para mim.~This is new territory for me.
23~A poluição é uma ameaça.~Pollution is a threat.
24~Ele fez uma ameaça.~He made a threat.
25~Ela guardou um pouco de dinheiro à parte.~She {set|put} some money aside.
26~Deixe o medo de lado.~{Put|Set|Leave} {your|the} fear aside.
27~Ele trabalha numa grande corporação.~He works {for|at|in} a big corporation.
28~A corporação abriu novas lojas.~The corporation opened new stores.
29~O formulário pede o gênero.~The form asks for {your|the} gender.
30~Neste caso, ela está certa.~In this {instance|case}, she is right.
31~Foi um raro exemplo de sorte.~It was a rare {instance|example} of luck.
32~O movimento do barco me deixou enjoado.~The {motion|movement} of the boat made me {sick|seasick|nauseous}.
33~A luz acende com o movimento.~The light {turns|comes|switches} on with {motion|movement}.
34~O vídeo está em câmera lenta.~The video is in slow motion.
35~Você precisa se registrar no site.~You need to register {on|at} the {website|site}.
36~Vou me inscrever no curso.~I {am going to|will} {register for|sign up for|register in|enroll in} the course.
37~Moro numa área rural.~I live in a rural area.
38~A vida rural é tranquila.~Rural life is quiet.
39~Ninguém conhece todo o universo.~Nobody knows the entire universe.
40~Vou dedicar este livro à minha mãe.~I {am going to|will} dedicate this book to my mother.
41~Ela dedica tempo aos filhos.~She dedicates time to her kids.
42~Qual é a definição de sucesso?~What is the definition of success?
43~Procure a definição no dicionário.~{Look up|Look for} the definition in the dictionary.
44~A bandeira do Brasil é verde e amarela.~{The flag of Brazil|Brazil's flag|The Brazilian flag} is green and yellow.
45~Este lugar é um paraíso.~This place is {heaven|a paradise|paradise}.
46~A criança acha que o avô está no céu.~The kid thinks {grandpa|the grandfather|his grandpa|her grandpa} is in heaven.
47~Comemoramos o dia da independência.~We {celebrate|celebrated} {Independence Day|the Independence Day}.
48~Ele quer mais independência.~He wants more independence.
49~Peça permissão aos seus pais.~{Ask your parents for permission|Ask for permission from your parents|Ask your parents' permission}.
50~Não tenho licença para entrar.~I do not have permission to {come in|enter|go in|get in}.
51~É uma instituição muito antiga.~It is a very old institution.
52~A instituição ajuda crianças.~The institution helps kids.
53~A carga do caminhão é pesada.~The truck's load is heavy.
54~Vamos carregar as caixas no carro.~{We are going to|We will|Let us} load the boxes into the car.
55~Eles tramam contra o rei.~They {plot|are plotting} against the king.
56~Há uma possibilidade de chuva.~There is a possibility of rain.
57~Não vejo outra possibilidade.~{I see no other possibility|I do not see another possibility|I do not see any other possibility}.
58~Foi um encontro aleatório.~It was a random meeting.
59~Quem vai representar a escola?~Who {is going to|will} represent the school?
60~O advogado vai representar o homem.~The {attorney|lawyer} {is going to|will} represent the man.
61~Ela estuda finanças.~She studies {finance|finances}.
62~O banco vai financiar o carro.~The bank {is going to|will} finance the car.
63~Temos que reduzir as despesas.~We have to reduce {our|the} {expenditure|expenses|spending}.
64~O país tem um déficit enorme.~The country has {a huge|an enormous|a big} deficit.
65~A inflação está alta.~{Inflation|The inflation} is high.
66~A inflação aumenta os preços.~Inflation {raises|increases} prices.
67~A aquisição da empresa foi rápida.~{The acquisition of the company|The company acquisition} was fast.
68~Mostrei minha nova aquisição.~I showed my new acquisition.
69~Eles precisam de um incentivo.~They need an incentive.
70~O governo dá um incentivo.~The government gives an incentive.
71~Sou acionista da empresa.~I am a shareholder {in|of} the company.
72~Os acionistas votaram ontem.~The shareholders voted yesterday.
73~Ele tem participação na loja.~He has a stake in the store.
74~Há muito em jogo.~There is {a lot|much} at stake.
75~Escreva na margem da página.~Write in the margin of the page.
76~Ganhamos por uma pequena margem.~We won by a small margin.
77~Ele estuda comércio exterior.~He studies {foreign|international} {commerce|trade}.
78~O empreendedor abriu três empresas.~The entrepreneur {started|opened|set up} three companies.
79~Trabalho numa startup.~I work {at|in|for} a startup.
80~O país está em recessão.~The country is {in a|in} recession.
81~A recessão causou desemprego.~The recession {led to|caused} unemployment.
82~A empresa tem um monopólio.~The company has a monopoly.
83~O monopólio deixa os preços altos.~{A|The} monopoly keeps prices high.
84~A tarifa sobre os carros subiu.~The tariff on cars {went up|rose|increased}.
85~O subsídio acabou.~The subsidy {ended|has ended|is over}.
86~O faturamento da loja dobrou.~{The store's turnover|The turnover of the store} doubled.
87~A rotatividade de funcionários é alta.~{|The }{staff|employee} turnover is high.
88~A varejista abriu uma loja nova.~The retailer opened a new store.
89~Ele é um grande varejista.~He is a big retailer.
90~Compramos direto do atacadista.~We {buy|bought} {straight|directly} from the wholesaler.
91~O atacadista vende mais barato.~The wholesaler sells {at a lower price|cheaper|for less}.
92~Ele abriu uma franquia de café.~He opened a coffee franchise.
93~Ela superou todos os concorrentes.~She {beat|outperformed|surpassed} {every competitor|all the competitors|all competitors}.
94~O mercado é muito competitivo.~The market is very competitive.
95~Meu irmão é competitivo.~My brother is competitive.
96~A empresa passou por uma auditoria.~The company {had an audit|went through an audit|underwent an audit|was audited}.
97~Eles vão auditar as contas.~They {are going to|will} audit the accounts.
98~O ano fiscal termina em dezembro.~The fiscal year ends in December.
99~O café é uma mercadoria importante.~Coffee is an important commodity.
100~O preço das commodities subiu.~Commodity prices went up.
101~O ouro é uma mercadoria cara.~Gold is an expensive commodity.
102~Fiz isso para compensar o erro.~I did {it|this|that} to {make up for|compensate for} {my|the} mistake.
103~A tentação era grande.~The temptation was {great|big|strong}.
104~O país dela é uma república.~Her country is a republic.
105~Qual é o gênero do bebê?~What is the baby's gender?
106~Nosso universo está crescendo.~Our universe is {getting bigger|growing|expanding}.
107~A história tem um bom enredo.~The story has a good plot.
108~Foi uma escolha aleatória.~It was a random choice.
109~A despesa é alta demais.~The {expenditure|expense} is too high.
110~O país quer reduzir o déficit.~The country wants to reduce the deficit.
111~Qual é o incentivo para estudar?~What is the incentive {to study|for studying}?
112~Cada acionista tem um voto.~Each shareholder has one vote.
113~A margem é muito pequena.~The margin is very small.
114~O comércio está fraco.~{Commerce|Trade} is weak.
115~Meu avô era um empreendedor.~My grandfather was an entrepreneur.
116~A startup dele é nova.~His startup is new.
117~A tarifa é muito alta.~The tariff is very high.
118~O subsídio ajuda os pobres.~The subsidy helps {the poor|poor people}.
119~Esta loja é uma franquia.~This store is a franchise.
120~Temos um novo concorrente.~We have a new competitor.
121~Vai haver uma auditoria.~There {is going to|will} be an audit.
122~O calendário fiscal mudou.~The fiscal calendar changed.
123~Este é o território do cachorro.~This is the dog's territory.
`);
add("32",`
1~Tenho um pedido a fazer.~I have a request to make.
2~Eles não aceitaram o meu pedido de ajuda.~They did not accept my request for help.
3~Escrevo a respeito do seu pedido.~I am writing regarding your request.~~@regarding
4~Infelizmente, não posso ir.~Unfortunately, I cannot go.
5~Vamos trocar de fornecedor.~We {are going to|will} change {our supplier|suppliers}.
6~O fornecedor atrasou a entrega.~The supplier delayed the delivery.
7~O chefe precisa aprovar o plano.~The boss needs to approve the plan.
8~O senador deu uma entrevista.~The senator gave an interview.
9~Ela foi eleita senadora.~She was elected {senator|a senator|as a senator}.
10~O ano acadêmico começa em março.~The academic year starts in March.
11~Ela estuda numa academia militar.~She studies {at|in} a military academy.
12~A academia militar abre no próximo mês.~The military academy {opens|will open} next month.
13~Em que categoria você está?~What category are you in?
14~Há três categorias de prêmios.~There are {three award categories|three prize categories|three categories of awards|three categories of prizes}.
15~Este produto químico é perigoso.~This {chemical|chemical product} is dangerous.
16~Houve uma reação química.~There was a chemical reaction.
17~Veja o índice do livro.~{Look at|See|Check} {the index of the book|the book's index|the book index}.
18~O índice de preços caiu.~The price index {went down|fell|dropped}.
19~Fique na sua faixa.~{Stay|Keep} in your lane.
20~Há uma faixa para bicicletas.~There is {a lane for bicycles|a bicycle lane|a lane for bikes|a bike lane}.
21~Meu avô serviu na marinha.~My grandfather served in the navy.
22~O navio da marinha chegou.~The navy ship arrived.
23~Ele quer um emprego permanente.~He wants a permanent job.
24~O dano não é permanente.~The damage is not permanent.
25~Ele tem um esquema para ganhar dinheiro.~He has a scheme to {make|earn} money.
26~O esquema não funcionou.~The scheme did not work.
27~Precisamos de mais espaço de armazenamento.~We need more storage space.
28~O armazenamento do celular está cheio.~The phone storage is full.
29~O tanque do carro está vazio.~{The car's tank|The tank of the car|The car tank} is empty.
30~A saúde é o maior bem.~Health is the {greatest|biggest} asset.
31~Ela é um trunfo para o time.~She is an asset {to|for} the team.
32~O soldado morreu em combate.~The soldier {was killed|died} in combat.
33~A constituição protege os cidadãos.~The constitution protects {citizens|the citizens}.
34~Isso é contra a constituição.~{That|This} is against the constitution.
35~A criação de empregos é importante.~{The creation of jobs|Job creation} is important.
36~Esta é a minha nova criação.~This is my new creation.
37~Ele teve depressão no ano passado.~He had depression last year.~~@m22:depression
38~O emprego na indústria caiu.~{Employment in industry|Employment in the industry|Industrial employment} {went down|fell|dropped}.
39~Temos um contrato de emprego.~We have an employment contract.
40~Este clube é exclusivo.~This club is exclusive.
41~Ela deu uma entrevista exclusiva.~She gave an exclusive interview.
42~Ele viaja frequentemente.~He {travels frequently|frequently travels}.
43~Frequentemente chego atrasado.~I {am frequently late|frequently am late|frequently arrive late|arrive late frequently}.
44~Ela dança com muita graça.~She dances with {great|such|so much|a lot of} grace.
45~A bailarina se move com graça.~The {dancer|ballerina} moves with grace.
46~Ele entende a importância do estudo.~He understands the importance of {study|studying}.
47~Qual é a importância disso?~What is the importance of {this|that|it}?
48~A fabricação de carros parou.~{Car manufacturing|The manufacturing of cars} stopped.~~@m22:manufacturing
49~Ele trabalha na fabricação de móveis.~He works in {furniture manufacturing|the manufacturing of furniture|the furniture manufacturing industry}.~~@m22:manufacturing
50~A mineração é importante aqui.~Mining is important here.
51~É o pai biológico dele.~{He|It} is his biological father.
52~Este é um fato biológico.~This is a biological fact.
53~É um filme experimental.~It is an experimental movie.
54~A nave é experimental.~The spaceship is experimental.
55~O relógio tem um mecanismo simples.~The {clock|watch} has a simple mechanism.
56~O mecanismo da porta quebrou.~The door mechanism broke.
57~O clima é uma variável importante.~{The weather|The climate|Weather|Climate} is an important variable.
58~O preço é variável.~The price is variable.
59~Há uma variação de temperatura.~There is {a variation in temperature|a temperature variation|a variation of temperature}.
60~Essa é uma variação da receita.~{That|This} is a variation {of|on} the recipe.
61~A água é um composto.~Water is a compound.
62~Este composto químico é novo.~This chemical compound is new.
63~Resolva a equação.~Solve the equation.
64~A equação é muito difícil.~The equation is very hard.
65~Estudamos geometria na escola.~We {study|studied} geometry at school.
66~A geometria usa formas.~Geometry uses shapes.
67~Meu filho odeia álgebra.~My son hates algebra.
68~A álgebra não é fácil.~Algebra is not easy.
69~Uma metade é uma fração.~{A|One} half is a fraction.
70~Aprendi a somar frações.~I learned {to|how to} add fractions.
71~A água é uma molécula simples.~Water is a simple molecule.
72~Uma molécula tem átomos.~A molecule has atoms.
73~Os cientistas estudam a molécula.~Scientists study the molecule.
74~O átomo é muito pequeno.~The atom is very small.
75~Há bactérias na água.~There are bacteria in the water.
76~A gravidade puxa as coisas para baixo.~Gravity pulls things down.
77~Há pouca gravidade na Lua.~{There is little gravity on the Moon|The Moon has little gravity}.
78~O atrito gera calor.~Friction {creates|produces|generates|makes} heat.
79~O médico usou um laser.~The doctor used a laser.
80~A luz do laser é forte.~The laser light is strong.
81~Uma partícula é muito pequena.~A particle is very small.
82~Há partículas de poeira no ar.~There are {dust particles|particles of dust} in the air.
83~Achei um fóssil na praia.~I found a fossil on the beach.
84~O vapor saiu da panela.~{Vapor|The vapor|Steam|The steam} came out of the {pot|pan}.
85~O vapor de água sobe.~{Water vapor|The water vapor} {goes up|rises}.
86~Faça uma observação do céu.~Make an observation of the sky.
87~Ela fez uma observação interessante.~She made an interesting observation.
88~É um curso teórico.~It is a theoretical course.
89~Isso é apenas teórico.~{That|This} is {only|just} theoretical.
90~Meu irmão estuda matemática.~My brother studies {mathematics|math|maths}.
91~A matemática é a minha matéria favorita.~{Mathematics|Math|Maths} is {the subject I like best|my favorite subject}.
92~Gosto de física.~I like physics.
93~A física explica o movimento.~Physics explains {movement|motion}.
94~A biologia estuda os seres vivos.~Biology studies {living things|living beings|living organisms}.
95~Tenho aula de biologia hoje.~I have {a biology class|biology class} today.
96~Ela estuda geologia.~She studies geology.
97~A geologia estuda as pedras.~Geology studies {rocks|stones|the rocks}.
98~Falei com ele a respeito do trabalho.~I talked to him regarding the {job|work}.~~@regarding
99~Tenho uma pergunta a respeito do preço.~I have a question regarding the price.~~@regarding
100~Alguma novidade a respeito do meu pedido?~{Is there any|Any} news regarding my request?~~@regarding
101~Anexe uma foto ao seu pedido.~Attach a picture to your request.
102~Eles fazem estudos acadêmicos.~They do academic studies.
103~O combate durou dois dias.~The combat lasted two days.
104~Ela luta contra a depressão.~She {is fighting|fights|is fighting against|fights against} depression.~~@m22:depression
105~A mineração trouxe empregos.~Mining brought jobs.
106~É uma técnica experimental.~It is an experimental {method|technique}.
107~As bactérias são muito pequenas.~{Bacteria are|The bacteria are} very small.
108~O atrito gasta o pneu.~Friction {wears down|wears out|wears} the tire.
109~Encontraram um fóssil antigo.~They found an old fossil.
110~Eu conheço alguém com depressão.~I know someone with depression.~~@m22:depression
111~Desenhe a molécula de água.~Draw {the water molecule|the molecule of water}.
`);
add("34",`
1~É um texto acadêmico.~It is an academic text.
2~Que coisa esquisita!~What a weird thing!
3~Isso é incrível!~{That|This} is awesome!
4~Quanta coisa nesta sala!~{There is so|So} much stuff in this room!
5~Minhas coisas estão na mala.~My stuff is in the suitcase.
6~Essa jaqueta é muito legal.~{That|This} jacket is very cool.
7~Fiquei com vergonha.~I {was|got|felt} embarrassed.~~@embarrassed
8~Ela parecia envergonhada.~She {looked|seemed} embarrassed.~~@embarrassed
9~Não precisa ficar com vergonha.~{There is no need to be|You do not need to be|No need to be} embarrassed.~~@embarrassed
10~Não surte por causa disso.~Do not freak out {about|over} {it|this|that}.
11~Vamos animar o Pedro.~Let's {cheer up Pedro|cheer Pedro up}.
12~O império romano caiu.~The Roman empire fell.
13~Ele construiu um império de lojas.~He built an empire of stores.
14~A expansão da cidade é rápida.~{The expansion of the city|The city's expansion} is {fast|rapid}.
15~A empresa planeja uma expansão.~The company {is planning|plans} an expansion.
16~Houve um incidente no aeroporto.~There was an incident at the airport.
17~Foi um incidente pequeno.~It was a small incident.
18~Os preços subiram significativamente.~{Prices|The prices} {went up|rose|increased} significantly.
19~Ele melhorou significativamente.~He {has |}improved significantly.
20~A marca é famosa no mundo todo.~The brand is {famous|popular} worldwide.
21~Vendem o produto no mundo todo.~They sell the product worldwide.
22~Ela é muito atraente.~She is very attractive.
23~O preço é atraente.~The price is attractive.
24~Há um concurso de música hoje.~There is a music contest today.
25~O museu abriu oficialmente.~The museum {officially opened|opened officially|was officially opened}.
26~Eles são oficialmente casados.~They are officially married.
27~Chegamos ao pico da montanha.~We reached the mountain peak.
28~Ele está no auge da carreira.~He is at the peak of his career.
29~Quero uma porção de batatas.~I want a portion of potatoes.
30~Parte do dinheiro é minha.~{A portion|Part|A part} of the money is mine.
31~Custa uma libra.~It costs {one|a} pound.
32~A princesa mora no palácio.~The princess lives in the palace.
33~Minha filha quer ser princesa.~My daughter wants to be a princess.
34~Meu pai planeja a aposentadoria.~My father {is planning|plans} {his|the} retirement.
35~A aposentadoria chegou cedo.~{Retirement|The retirement} came early.
36~Temos visitantes hoje.~We have visitors today.
37~Ela estuda numa escola secundária.~She {studies at|studies in|goes to} a secondary school.
38~Isso é um problema secundário.~{That|This} is a secondary issue.
39~De algum jeito, ele conseguiu.~{Somehow, he|He somehow} {did it|managed|managed it|made it}.
40~Vamos resolver isso de algum jeito.~We {will|are going to} {fix|solve} {it|this} somehow.
41~Este é o objetivo final.~This is the {ultimate|final} {goal|objective}.
42~O poder supremo é do povo.~{Ultimate|The ultimate} power {belongs to the people|lies with the people|rests with the people|is the people's}.
43~O autor é desconhecido.~The author is unknown.
44~A porta abre automaticamente.~The door opens automatically.
45~O computador salva automaticamente.~The computer saves automatically.
46~Ele sente dor no peito.~He {has|feels} {chest pain|pain in his chest|a pain in his chest|pain in the chest}.
47~O tesouro está no baú.~The treasure is in the chest.
48~Queremos engajar todos.~We want to engage everyone.
49~Ele não quer se envolver na conversa.~He does not want to {engage|get involved} in the conversation.
50~É um filme de fantasia.~It is a fantasy movie.
51~Isso é pura fantasia.~{That|This} is pure fantasy.
52~Precisamos de ação imediata.~We need immediate action.
53~A resposta imediata foi não.~The immediate answer was no.
54~Leia a introdução do livro.~Read {the introduction to the book|the introduction of the book|the book's introduction}.
55~A introdução é muito longa.~The introduction is very long.
56~Vamos lidar com o problema.~{We will|We are going to|Let's} deal with the problem.
57~Não consigo lidar com ele.~I cannot deal with him.
58~Não passo sem café.~I cannot do without coffee.
59~Podemos ficar sem o carro.~We can do without the car.
60~Ele se apaixonou por ela.~He {fell for her|fell in love with her}.
61~Como você aguentou o inverno?~How did you get through {the |}winter?
62~Vamos atravessar essa fase juntos.~{We will|We are going to|Let's} get through {this|that} phase together.
63~No fim, ele cedeu.~In the end, he gave in.
64~Não vou ceder.~{I will not|I am not going to} give in.
65~Ele deixou de fora o meu nome.~He {left out my name|left my name out}.
66~Quero corresponder à confiança deles.~I want to live up to their {confidence|trust}.
67~É difícil corresponder a isso.~It is hard to live up to {that|this|it}.
68~Cuidado! Vem um carro.~Look out! {A car is coming|There is a car coming}.
69~Vamos montar o quebra-cabeça.~Let's {put together the puzzle|put the puzzle together}.
70~Ele ajudou a montar a mesa.~He helped {|to }{put together the table|put the table together}.
71~Não descartamos essa hipótese.~We {do not|did not} {rule out that hypothesis|rule out this hypothesis|rule that hypothesis out|rule this hypothesis out}.
72~A cor vermelha se destaca.~{The color red|The red color|Red} stands out.
73~Ela se destaca na turma.~She stands out in {her|the} class.
74~O que significa essa sigla?~What does {this|that|this acronym|that acronym} stand for?
75~Ele teve que intervir.~He had to step in.
76~A água vira gelo.~{Water|The water} {turns into|turns to|becomes} ice.
77~O incêndio varreu a floresta do mapa.~The fire {wiped out the forest|wiped the forest out|wiped the forest off the map}.
78~Vamos pôr a conversa em dia.~Let's catch up.
79~Corra para alcançar o grupo.~Run to catch up {with|to} the group.
80~Não dou conta de tanto trabalho.~I cannot cope with so much work.
81~O que vai provocar a mudança?~What will bring about {the|a} change?
82~Ele vai provocar uma crise.~He {is going to|will} bring about a crisis.
83~Fiquei muito envergonhado ontem.~I {was|got|felt} very embarrassed yesterday.~~@embarrassed
84~Ele ficou com vergonha de cantar.~He {was|got|felt} {too |}embarrassed to sing.~~@embarrassed
85~Ele é um homem desconhecido.~He is an unknown man.
86~É fácil cair nesse golpe.~It is easy to fall for {that|this|that scam|this scam|that trick|this trick}.
87~Ela vai superar isso.~She {will|is going to} get over {it|this|that}.
88~Você vai superar essa tristeza.~You {will|are going to} get over {this|that} {sorrow|sadness}.
89~Você pode deixar de fora a cebola?~Can you {leave out the onion|leave the onion out|leave out the onions|leave the onions out}?
90~Ele não corresponde ao nome que tem.~He does not live up to his name.
91~Cuidado!~Look out!
92~Vou desmaiar de fome.~I {am going to|will} pass out {from|of|with} hunger.
93~Ele pode falecer a qualquer momento.~He {may|might|could|can} pass away at any {time|moment}.
94~Alguém precisa intervir.~Someone needs to step in.
95~Vou pensar bem na sua oferta.~I {will|am going to} {think over your offer|think your offer over}.
96~Uma bomba pode acabar com a cidade.~A bomb {can|could|may} {wipe out the city|wipe the city out}.
97~Como você dá conta de tudo?~How do you cope with everything?
98~Ele perdeu o concurso.~He lost the contest.
99~Não quero passar por isso de novo.~I do not want to go through {that|this|it} again.
100~Ele vai desmaiar.~He {is going to|will} pass out.
101~Ela não quer que o avô faleça.~She does not want her grandfather to pass away.
102~Não podemos descartar essa ideia.~We cannot {rule out that idea|rule out this idea|rule that idea out|rule this idea out}.
103~O que significam as letras do nome do clube?~What do the letters in the name of the club stand for?
104~É difícil convencê-lo a fazer qualquer coisa.~He is hard to talk into anything.
105~É fácil convencer o meu pai.~{My father is easy to talk into things|It is easy to talk my father into things}.
106~Não consigo distinguir os dois irmãos.~I cannot {tell apart the two brothers|tell the two brothers apart}.
107~É fácil distinguir as duas cores.~It is easy to {tell apart the two colors|tell the two colors apart}.
108~Pense bem na minha proposta.~Think {over my offer|my offer over|over my proposal|my proposal over}.
`);
add("33",`
1~Ele tem uma doença rara.~He has a rare disease.
2~A doença se espalha rápido.~The disease spreads fast.
3~O vírus é perigoso.~The virus is dangerous.
4~O ferimento virou uma infecção.~The wound {turned into|became} an infection.
5~Ela está com uma infecção no ouvido.~She has {an ear infection|an infection in her ear|an infection in the ear}.
6~Tome vitamina todo dia.~Take {a vitamin|vitamins|your vitamin} every day.
7~Faça atividade física.~Do physical activity.
8~Há um padrão nas respostas.~There is a pattern in the answers.
9~O pessoal do hotel é simpático.~{The hotel personnel|The personnel of the hotel|The personnel at the hotel} are {friendly|nice}.
10~Todo o pessoal deve usar crachá.~{All personnel|All the personnel} must wear {a badge|badges}.
11~Há um torneio de xadrez.~There is a chess tournament.
12~Ganhamos o torneio.~We won the tournament.
13~Desenhe um círculo.~Draw a circle.
14~Sentamos em círculo.~We {sat|sit|sat down} in a circle.
15~Quero declarar uma coisa.~I want to declare something.
16~Eles vão declarar o fim da guerra.~They {are going to|will} declare the end of the war.
17~Qual é a profundidade do lago?~What is the depth of the lake?
18~Não sei a profundidade da piscina.~I do not know the depth of the pool.
19~A existência desse animal é um mistério.~The existence of {that|this} animal is a mystery.
20~A expressão no rosto dele mudou.~The expression on his face changed.
21~A liberdade de expressão é importante.~Freedom of expression is important.
22~O bebê trouxe muita alegria.~The baby brought {a lot of|so much|much} joy.
23~Ela pulou de alegria.~She jumped {for|with} joy.
24~A nova legislação começa amanhã.~The new legislation {starts|will start} tomorrow.
25~Precisamos de legislação melhor.~We need better legislation.
26~O carro precisa de manutenção.~The car needs maintenance.
27~Ele é um bom companheiro.~He is a good {mate|companion}.
28~Qual é a origem deste nome?~What is the origin of this name?
29~Ele é de origem italiana.~He is of Italian origin.
30~Há um painel na parede.~There is a panel on the wall.
31~Ela é membro do painel.~She is {a member of the panel|a panel member}.
32~O painel solar está no telhado.~The solar panel is on the roof.
33~O plano encontrou resistência.~The plan {met|met with|faced|encountered|ran into} resistance.
34~Ele tem pouca resistência a doenças.~He has {little|low} resistance to {disease|diseases|illness}.
35~Ele trabalha no varejo.~He works in retail.
36~O preço no varejo é mais alto.~The retail price is higher.
37~Estou um tanto cansado.~I am somewhat tired.
38~O filme foi um tanto chato.~The movie was somewhat boring.
39~Isso é um tanto estranho.~{This|That} is somewhat strange.
40~É um silêncio absoluto.~It is absolute silence.
41~Tenho confiança absoluta.~I have absolute confidence.
42~Ela trabalha com publicidade.~She works {in|with} advertising.~~@m23:advertising
43~A publicidade é muito cara.~Advertising is very expensive.~~@m23:advertising
44~Meu primo joga beisebol.~My cousin plays baseball.
45~O beisebol é popular no Japão.~Baseball is popular in Japan.
46~Nosso time ganhou o campeonato.~Our team won the championship.
47~O campeonato começa em maio.~The championship starts in May.
48~Há um barulho constante.~There is a constant noise.
49~Ele vive em constante movimento.~He is in constant {motion|movement}.
50~Não seja burro.~Do not be dumb.
51~Que pergunta boba!~What a dumb question!
52~O banco de dados caiu.~The database {went down|crashed|is down}.
53~O servidor está fora do ar.~The server is {down|offline}.
54~O nosso garçom é o melhor.~Our {server|waiter} is the best.
55~Estudo on-line à noite.~I study online at night.
56~Comprei o ingresso on-line.~I bought the ticket online.
57~O computador tem um chip novo.~The computer has a new chip.
58~Comi um saco de batatinhas.~I ate a {bag|packet|pack} of chips.
59~Salve no disco.~Save {it |}{to|on} {the |}disk.
60~O disco está cheio.~The disk is full.
61~O curso tem cinco módulos.~The course has five modules.
62~Terminei o primeiro módulo.~I finished the first module.
63~Abra a planilha.~Open the spreadsheet.
64~Mova o cursor para cima.~Move the cursor up.
65~O cursor não se move.~The cursor {does not move|is not moving|will not move}.
66~Clique no ícone.~Click {on |}the icon.
67~O ícone sumiu da tela.~The icon disappeared from the screen.
68~Qual navegador você usa?~Which browser do you use?
69~O navegador está lento.~The browser is slow.
70~Digite o nome de usuário.~{Type|Enter} {your|the} username.
71~Esqueci o meu nome de usuário.~I forgot my username.
72~Este aplicativo usa criptografia.~This {app|application} uses encryption.
73~O firewall vai bloquear o site.~The firewall {will|is going to} block the {website|site}.
74~Ligue o firewall.~Turn on the firewall.
75~Um hacker roubou a senha.~A hacker stole the password.
76~O hacker entrou no sistema.~The hacker {got into|entered|broke into} the system.
77~O sistema está off-line.~The system is offline.
78~Posso ler o livro off-line.~I can read the book offline.
79~Abra o anexo do e-mail.~Open the email attachment.
80~O anexo é muito grande.~The attachment is very large.
81~Minha caixa de entrada está cheia.~My inbox is full.
82~Olhe sua caixa de entrada.~{Check|Look at|Look in} your inbox.
83~Esse e-mail é spam.~{That|This} email is spam.
84~Recebo muito spam.~I get a lot of spam.
85~A tela tem muitos pixels.~The screen has many pixels.
86~Um pixel não funciona.~{One|A} pixel {does not work|is not working}.
87~Use a hashtag certa.~Use the {right|correct} hashtag.
88~A hashtag ficou famosa.~The hashtag {became|got} {famous|popular}.
89~Ela mandou um emoji feliz.~She sent a happy emoji.
90~Há um emoji para tudo.~There is an emoji for everything.
91~O celular tem tela sensível ao toque.~The phone has a {touchscreen|touch screen}.
92~A tela sensível ao toque quebrou.~The {touchscreen|touch screen} broke.
93~O problema é no hardware.~The problem is {in|with} the hardware.
94~O hardware é antigo.~The hardware is old.
95~Digite uma palavra-chave.~Type a keyword.
96~A palavra-chave é útil.~The keyword is useful.
97~Digite no prompt de comando.~Type {at|in} the {prompt|command prompt}.
98~A resposta foi imediata.~The {response|answer} was {prompt|immediate}.
99~A doença acabou com a plantação.~The disease {wiped out|destroyed} the {crop|crops|plantation}.
100~Isso é bom para o estado mental.~{That|This|It} is good for {your|the} mental state.
101~Foi uma revolução na medicina.~It was a revolution in medicine.
102~Eles declararam guerra.~They declared war.
103~A existência dele é um segredo.~His existence is a secret.
104~A manutenção da casa é cara.~{House maintenance|The maintenance of the house|The house maintenance} is expensive.
105~Ele é meu parceiro no trabalho.~He is my mate at work.
106~Precisamos de um banco de dados.~We need a database.
107~Salve a planilha.~Save the spreadsheet.
108~A criptografia é segura.~{The encryption|Encryption} is {secure|safe}.
109~Esse padrão se repete.~{That|This} pattern {repeats itself|repeats|is repeated}.
110~A revolução começou em Paris.~The revolution started in Paris.
111~O módulo de inglês acabou.~The English module {is over|is finished|has ended|ended}.
112~A planilha está errada.~The spreadsheet is wrong.
`);
add("4",`
180~Já superei a gripe.~I {have got|got|have already got|already got} over the flu.
`);
add("c11",`
191~Ela passou por muita coisa.~She {has gone|went|has been} through a lot.
192~Não me deixe de fora.~Do not leave me out.
193~Ela me convenceu a ir.~She {talked me into going|convinced me to go|persuaded me to go}.
194~Preciso pensar bem nisso.~I need to {think this over|think it over|think that over|think over this}.
195~Ela quer pensar bem antes.~She wants to think it over {first|before|beforehand}.
196~Você vai pensar bem?~{Will you|Are you going to} think it over?
`);
add("21",`
157~Ela desmaiou de calor.~She {passed out|fainted} {from|because of} the heat.
158~Ele quase desmaiou.~He nearly {passed out|fainted}.
159~Meu avô faleceu no ano passado.~My grandfather {passed away|died} last year.
`);
add("22",`
111~Ela faleceu em paz.~She {passed away|died} {in peace|peacefully}.
`);
add("8",`
156~Ninguém vai me convencer a comprar isso.~Nobody {will|is going to} {talk me into buying|convince me to buy} {that|this|it}.
`);
add("29",`
104~Ele está passando por uma fase ruim.~He is going through a bad phase.
`);
add("c12",`
165~Não tente me convencer a ir.~Do not try to {talk me into going|convince me to go|persuade me to go}.
166~Eles tentaram me convencer a ficar.~They tried to {talk me into staying|convince me to stay|persuade me to stay}.
`);
add("c9",`
188~Vou convencer meu pai a comprar um cachorro.~{I will talk my father into buying a dog|I will convince my father to buy a dog|I am going to talk my father into buying a dog|I am going to convince my father to buy a dog}.
`);
add("35",`
1~O julgamento começa amanhã.~The trial starts tomorrow.
2~A campanha durou um mês.~The campaign lasted {a|one} month.
3~Fizemos uma campanha para ajudar os animais.~We {ran|did|made|held} a campaign to help {animals|the animals}.
4~O júri ainda não decidiu.~The jury {has not decided yet|still has not decided|has not yet decided}.
5~Ele foi considerado culpado.~He was {found|considered} guilty.
6~Houve um protesto na praça.~There was a protest {in|on} the square.
7~Faço exercícios regularmente.~I {exercise regularly|regularly exercise|do exercises regularly}.
8~Visito meus avós regularmente.~I {visit my grandparents regularly|regularly visit my grandparents}.
9~O ferro usa vapor.~The iron uses steam.
10~A torre é muito alta.~The tower is very tall.
11~Eles querem adotar um cachorro.~They want to adopt a dog.
12~Vamos adotar uma nova estratégia.~{We are going to|We will|Let's} adopt a new strategy.
13~Meu objetivo é falar bem.~My {aim|goal|objective} is to speak well.
14~Ele mirou no alvo.~He {took aim at|aimed at} the target.
15~O campus é enorme.~The campus is {huge|enormous}.
16~Ela mora perto do campus.~She lives near the campus.
17~É um estudo clínico.~It is a clinical study.
18~Ele faz um trabalho clínico.~He does clinical work.
19~Assistimos a uma comédia.~We {watched|saw} a comedy.
20~A comédia foi muito engraçada.~The comedy was very funny.
21~Meu tio era comandante.~My uncle was a commander.
22~Faça uma comparação entre os dois.~Make a comparison between the two.
23~Foi uma derrota difícil.~It was a hard defeat.
24~Precisamos derrotar o outro time.~We need to defeat the other team.
25~A democracia é importante.~Democracy is important.
26~O país é uma democracia.~The country is a democracy.
27~Preciso de um plano detalhado.~I need a detailed plan.
28~Ele fez um relatório detalhado.~He {made|wrote|did} a detailed report.
29~Não exponha a pele ao sol.~Do not expose {your|the} skin to the sun.
30~O jornal vai expor a verdade.~The newspaper {is going to|will} expose the truth.
31~Fomos a um musical.~We went to a musical.
32~Ela tem talento musical.~She has musical talent.
33~Ele tem uma boa técnica.~He has {a good|good} technique.
34~Aprendi uma técnica nova.~I learned a new technique.
35~Este anel é valioso.~This ring is valuable.
36~Ele acumulou muita riqueza.~He {built|accumulated|amassed} {great wealth|a lot of wealth}.
37~Este é um aspecto importante.~This is an important aspect.
38~Vejamos cada aspecto do problema.~Let's look at every aspect of the problem.
39~Há uma convenção de médicos.~There is {a doctors' convention|a convention of doctors|a medical convention}.
40~Uma hora é o equivalente a sessenta minutos.~One hour is {the equivalent of|equivalent to} sixty minutes.
41~Não há um termo equivalente.~There is no equivalent {word|term}.
42~A polícia prendeu a gangue.~The police {caught|arrested} the gang.
43~Saí com a turma.~I went out with the gang.
44~Precisamos de paz interior.~We need inner peace.
45~Temos uma reunião mensal.~We have a monthly meeting.
46~É um aluno notável.~He is an outstanding student.
47~Posso assegurar a você que é verdade.~I can assure you that it is true.
48~Ela me assegurou que viria.~She assured me she would come.
49~Vamos enfrentar o problema.~{Let's|We will|We are going to} tackle the problem.
50~Ele vai atacar a tarefa agora.~He {is going to|will} tackle the task now.
51~A música realça a cena.~The music enhances the scene.
52~Não exceda o limite de velocidade.~Do not exceed the speed limit.
53~Ela quer realizar o sonho dela.~She wants to fulfill her dream.
54~Ele cumpriu a promessa.~He fulfilled {his|the} promise.
55~Ele possui três casas.~He possesses three houses.
56~Ela possui um grande talento.~She possesses {a great|great} talent.
57~Precisamos resolver o conflito.~We need to resolve the conflict.
58~Vamos resolver isso conversando.~{We will|We are going to|Let's} resolve {this|that} by talking.
59~A toalha retém a água.~The towel retains {water|the water}.
60~Quero manter os melhores funcionários.~I want to retain the best {staff|employees}.
61~É difícil reter tanta informação.~It is hard to retain so much information.
62~Não queremos excluir ninguém.~We do not want to exclude anyone.
63~Eles decidiram excluir o meu nome.~They decided to exclude my name.
64~Vamos eliminar o açúcar.~{We are going to|We will|Let's} eliminate {|the }sugar.
65~Nosso time eliminou o deles.~Our team eliminated {theirs|their team}.
66~O médico vai restringir a minha dieta.~The doctor {is going to|will} restrict my diet.
67~A escola quer restringir o uso de celulares.~The school wants to restrict {cell phone use|the use of cell phones}.
68~O governo vai impor uma nova regra.~The government {is going to|will} impose a new rule.
69~Não quero impor minha opinião.~I do not want to impose my opinion.
70~Vamos empreender essa tarefa juntos.~{We will|We are going to|Let's} undertake {this|that} task together.
71~Ele decidiu assumir o projeto.~He decided to undertake the project.
72~Preciso sacar dinheiro.~I need to withdraw money.
73~Ele vai se retirar da competição.~He {is going to|will} withdraw from the competition.
74~Precisamos negociar o preço.~We need to negotiate the price.
75~Ela sabe negociar.~She knows how to negotiate.
76~Há uma disputa entre os vizinhos.~There is a dispute between the neighbors.
77~Nosso time dominou o jogo.~Our team dominated the game.
78~Ele quer dominar a conversa.~He wants to dominate the conversation.
79~Ela vai competir no sábado.~She {is going to|will} compete on Saturday.
80~Não quero competir com você.~I do not want to compete with you.
81~Ele tentou se defender.~He tried to defend himself.
82~Precisamos cooperar.~We need to cooperate.
83~Os dois países vão cooperar.~The two countries {are going to|will} cooperate.
84~Você precisa citar a fonte.~You need to cite the source.
85~Ele citou um estudo.~He cited a study.
86~Especifique o tamanho.~Specify the size.
87~Não posso prever todos os problemas.~I cannot anticipate {every problem|all the problems|all problems}.
88~Tente antecipar os problemas.~Try to anticipate {problems|the problems}.
89~É difícil se adaptar a um novo país.~It is hard to adapt to a new country.
90~Os animais se adaptam ao frio.~{Animals|The animals} adapt to the cold.
91~O vapor está quente.~The steam is hot.
92~O comandante falou com a tripulação.~The commander talked to the crew.
93~A comparação não é justa.~The comparison is not fair.
94~A riqueza dele é enorme.~His wealth is {huge|enormous}.
95~É a convenção do nosso país.~It is {the convention in our country|the convention of our country|our country's convention}.
96~Sinto uma paz interior.~I feel {an inner peace|inner peace|an inner calm|inner calm}.
97~A conta é mensal.~The bill is monthly.
98~O desempenho dele foi excepcional.~His performance was {outstanding|exceptional}.
99~Isso vai me permitir viajar.~{That|This} {will|is going to} enable me to travel.
100~A nova câmera vai permitir isso.~The new camera will enable that.~~@m127:enable
101~Ela usa maquiagem para realçar os olhos.~She {uses|wears} {makeup|make-up} to enhance her eyes.
102~O número não pode exceder dez.~The number cannot exceed ten.
103~É uma disputa antiga.~It is an old dispute.
104~Quero especificar uma coisa.~I want to specify {one thing|something}.
`);
add("38",`
1~O ouvido interno é sensível.~The inner ear is sensitive.
2~O explorador atravessou o deserto.~The explorer crossed the desert.
3~Ela quer ser exploradora.~She wants to be an explorer.
4~Não chegue perto do penhasco.~Do not {go|get} near the cliff.
5~A casa fica num penhasco.~The house is on a cliff.
6~Chegamos ao cume.~We reached the summit.
7~Levamos suprimentos para uma semana.~We {took|brought} supplies for a week.~~@supplies
8~Os suprimentos acabaram.~The supplies ran out.~~@supplies
9~A loja vende material de escritório.~The store sells office supplies.~~@supplies
10~O carro atolou no pântano.~The car got stuck in the swamp.
11~A polícia procura o assassino.~The police are looking for the {killer|murderer}.
12~O assassino foi preso.~The {killer|murderer} was {caught|arrested}.
13~O título de sócio é caro.~The membership is expensive.
14~Ela montou o cavalo.~She mounted the horse.
15~Fixe a prateleira na parede.~Mount the shelf on the wall.
16~Ela é de outra província.~She is from another province.
17~A província fica no norte.~The province is in the north.
18~Ele recebeu pouco reconhecimento.~He got little recognition.
19~Ela merece reconhecimento.~She deserves recognition.
20~A loja tem boa reputação.~The store has a good reputation.
21~Ele tem fama de ser duro.~He has a reputation {for|of} being {tough|hard|strict}.
22~Ela chegou logo depois.~She arrived shortly {after|afterwards|afterward}.
23~Gosto de filmes de aventura.~I like adventure movies.
24~A avaliação foi positiva.~The {assessment|evaluation} was positive.
25~Precisamos fazer uma avaliação.~We need to {do|make} an {assessment|evaluation}.
26~O restaurante tem um clima agradável.~The restaurant has a {nice|pleasant} atmosphere.
27~A atmosfera está suja.~The atmosphere is dirty.
28~Respeito a sua crença.~I respect your belief.
29~É uma crença antiga.~It is an old belief.
30~O contraste entre as cores é bonito.~The contrast between the colors is beautiful.
31~Ele é calmo, em contraste com o irmão.~He is calm, in contrast {with|to} his brother.
32~Procure em outro lugar.~{Look|Search} elsewhere.
33~Eles moram em outro lugar agora.~They live elsewhere now.
34~Pedi uma extensão do prazo.~I asked for {a deadline extension|an extension of the deadline|an extension}.
35~Ele ligou para o meu ramal.~He called my extension.
36~O fundador da escola morreu.~{The founder of the school|The school's founder} {passed away|died}.
37~Ela é a fundadora da empresa.~She is the founder of the company.
38~Mude de marcha.~{Change|Shift} {gear|gears}.
39~Levamos o equipamento de acampar.~We {took|brought} {our|the} camping {gear|equipment}.
40~O país precisa de infraestrutura.~The country needs infrastructure.
41~A infraestrutura é ruim.~The infrastructure is bad.
42~Ele não tem senso moral.~He has no moral sense.
43~A piada foi ofensiva.~The joke was offensive.
44~Não diga nada ofensivo.~Do not say anything offensive.
45~A ferrovia passa pela cidade.~The {railway|railroad} {goes|runs|passes} through the city.
46~Trabalhei numa ferrovia.~I worked {on|for|at} a {railway|railroad}.
47~Ela é muito sensível.~She is very sensitive.
48~Ele é torcedor do nosso time.~He is {a supporter|a fan} of our team.
49~Ela é uma grande apoiadora.~She is a {great|big} supporter.
50~O caminhão pesa uma tonelada.~The truck weighs {a|one} ton.
51~Tenho uma tonelada de coisas para fazer.~I have {a ton|tons} of things to do.
52~A transição foi lenta.~The transition was slow.
53~Estamos num período de transição.~We are in {a transition period|a period of transition}.
54~É um privilégio trabalhar aqui.~It is a privilege to work here.
55~Isso é um privilégio para poucos.~{That|This} is a privilege for {the few|a few|few people}.
56~A perspectiva de emprego é boa.~{The job prospect is|The job prospects are|The employment prospects are|The employment prospect is} good.
57~Não há perspectiva de chuva.~There is no prospect of rain.
58~Qual é a proporção de água e arroz?~What is the proportion of water {to|and} rice?
59~Desenhe o corpo na proporção certa.~Draw the body in the {right|correct} proportion.
60~Ele não tem a qualificação necessária.~He does not have the necessary {qualification|qualifications}.
61~Qual é a sua patente?~What is your rank?
62~Ele ocupa a primeira posição.~{He ranks first|He is ranked first|He holds the top rank|He holds the first rank}.
63~Obrigado pela recomendação.~Thank you for the recommendation.
64~Fiz a reserva por recomendação dele.~I {booked it|booked|made the reservation} on his recommendation.
65~As inscrições estão abertas.~{Registration is|Registrations are|The registration is|The registrations are} open.
66~Faça o seu registro aqui.~{Complete your registration|Do your registration|Make your registration|Register} here.
67~É uma representação da cidade.~It is a representation of the city.
68~A representação dele foi boa.~His representation was good.
69~Falei com um representante.~I talked to a representative.
70~Ela é a representante da turma.~She is the class representative.
71~Há uma restrição de idade.~There is an age restriction.
72~A restrição acaba amanhã.~The restriction ends tomorrow.
73~Li uma resenha do filme.~I read {a review of the movie|a movie review}.
74~Preciso revisar a matéria.~I need to {review|revise} the {lesson|material|subject}.
75~Estou vendo uma série nova.~I am watching a new series.
76~Houve uma série de problemas.~There {was|were} a series of problems.
77~Qual é o significado disso para você?~What is the {significance|meaning} of {this|that|it} {for|to} you?
78~É um fato de grande importância.~It is a fact of great {significance|importance}.
79~O país precisa de estabilidade.~The country needs stability.
80~A estabilidade no emprego é rara.~Job stability is rare.
81~O trabalho me causa muita tensão.~{The job|The work|Work} {puts a lot of strain on me|causes me a lot of strain}.~~@m130:strain
82~Ele tem tendência a engordar.~He has a tendency to {gain|put on} weight.
83~Ele tem uma tendência a falar muito.~He has a tendency to talk a lot.
84~O transporte da cidade é ruim.~{The city's transportation|The city transportation|The transportation in the city|Transportation in the city} is bad.
85~Não há vestígio do ladrão.~There is no trace of the thief.
86~Vão rastrear a ligação.~They {are going to|will} trace the call.
87~Há um cacho de uvas na mesa.~There is a {cluster|bunch} of grapes on the table.
88~É um aglomerado de casas.~It is a cluster of houses.
89~Achei um fragmento de vidro.~I found {a fragment of glass|a glass fragment}.
90~Ouvi um fragmento da conversa.~I heard a fragment of the conversation.
91~Ele fez um gesto com a mão.~He made a gesture with {his|the} hand.
92~Foi um belo gesto.~It was a beautiful gesture.
93~A cidade tem muito charme.~The city has a lot of charm.
94~A língua é uma barreira.~{Language|The language} is a barrier.
95~O lançamento do filme é hoje.~The movie release is today.
96~Ele não tem noção do tempo.~He has no notion of time.
97~Essa noção está errada.~{That|This} notion is wrong.
98~O explorador voltou.~The explorer returned.
99~Precisamos de suprimentos.~We need supplies.~~@supplies
100~Os suprimentos estão no caminhão.~The supplies are {in|on} the truck.~~@supplies
101~Ele trouxe os suprimentos.~He brought the supplies.~~@supplies
102~A adesão ao clube é gratuita.~{Club membership|The club membership|Membership in the club} is free.
103~Ele vai chegar logo.~He {will|is going to} arrive shortly.
104~Que aventura!~What an adventure!
105~A moral da história é: seja bom.~The moral of the story is: be good.
106~Ele não tem a qualificação certa.~He does not have the right {qualification|qualifications}.
107~A tensão é grande.~The {strain|tension} is {great|huge|high}.~~@m130:strain
108~O transporte é de graça.~{Transportation|The transportation|Transport|The transport} is free.
109~Ela tem charme.~She has charm.
110~Precisamos quebrar essa barreira.~We need to {break down that barrier|break that barrier|break that barrier down|break down this barrier|break this barrier}.
111~A banda vai lançar um disco.~The band {is going to|will} release {a record|an album}.
`);
add("36",`
1~A mãe vai dar uma bronca no menino.~{The mother|His mother} {is going to|will} scold the boy.
2~Não me dê bronca.~Do not scold me.
3~Não vou tolerar isso.~{I will not|I am not going to} tolerate {that|this|it}.
4~Arrume o seu quarto.~{Tidy your room|Tidy up your room|Tidy your room up}.
5~Estou com um problema com o carro.~I {am having|have} trouble with {the|my} car.
6~Ele está emburrado no quarto.~He is sulking in {his|the} room.
7~Meu avô é muito rabugento.~My grandfather is very grumpy.
8~O regulamento proíbe isso.~{The regulation prohibits|The regulations prohibit} {that|this|it}.
9~Há uma nova norma de segurança.~There is a new safety regulation.
10~Ela estuda arte visual.~She studies visual {art|arts}.
11~Eu mal consigo ouvir.~I can {barely|hardly} hear.
12~Chegamos a tempo por pouco.~We barely {arrived|made it} {on|in} time.
13~Os copos estão no armário.~The glasses are in the cabinet.
14~O gabinete do presidente se reuniu.~The president's cabinet met.
15~A fábrica queima carvão.~The factory burns coal.
16~O carvão é sujo.~{Coal|The coal} is dirty.
17~Gosto de arte contemporânea.~I like contemporary art.
18~É um autor contemporâneo.~He is a contemporary author.
19~Ele não aceita críticas.~He does not accept criticism.
20~Trabalhamos de forma eficaz.~We work effectively.
21~Houve um dano extenso.~There was extensive damage.
22~A casa tem um jardim extenso.~The house has an extensive garden.
23~Tenho orgulho de você.~I {feel|take|have} pride in you.
24~O orgulho dele é grande.~His pride is {great|big|huge}.
25~Os pássaros voavam em formação.~The birds {were flying|flew} in formation.
26~O time mudou a formação.~The team changed {its formation|the formation|formation}.
27~Fomos a uma galeria de arte.~We went to an art gallery.
28~A galeria está fechada.~The gallery is closed.
29~A rodovia está fechada.~The highway is closed.
30~Moramos perto da rodovia.~We live near the highway.
31~Foi um dia histórico.~It was a historic day.
32~Este é um lugar histórico.~This is a historic place.
33~O leão caça à noite.~The lion hunts at night.
34~Meu avô gostava de caça.~My grandfather {liked to hunt|liked hunting|liked the hunt}.
35~A tela tem seis polegadas.~The screen is six inches.
36~Resta uma polegada.~There is one inch left.
37~Inicialmente, ele não queria ir.~{Initially, he|He initially} did not want to go.
38~Inicialmente éramos três.~Initially, there were three of us.
39~Como posso obter um visto?~How can I obtain a visa?
40~É difícil obter essa informação.~It is hard to obtain {that|this} information.
41~Qual é a sua filosofia de vida?~What is your philosophy of life?
42~A pele dele é áspera.~His skin is rough.
43~O mar está agitado.~The sea is rough.
44~Me dê uma ideia aproximada.~Give me a rough idea.
45~Eles chegaram a um acordo.~They reached {a settlement|an agreement}.
46~Há um povoado perto do rio.~There is a {settlement|village} near the river.
47~Precisamos resolver isso.~We need to {settle|solve|resolve} {this|that|it}.
48~Muros cercam a cidade antiga.~Walls surround the old city.
49~É um problema universal.~It is a universal problem.
50~Ele tem um vasto conhecimento.~He has vast knowledge.~~@m26:vast
51~Qual é o principal atributo dele?~What is his main attribute?
52~Eles atribuem o sucesso à sorte.~They attribute the success to luck.
53~O curso consiste em dez aulas.~The course consists of ten lessons.
54~Em que consiste o trabalho?~What does the {job|work} consist of?
55~Isso não constitui um crime.~{That|This} does not constitute a crime.
56~O time compreende onze jogadores.~The team comprises eleven players.
57~A prova compreende três partes.~The test comprises three parts.
58~Este carro consome muito combustível.~This car consumes a lot of fuel.
59~Consumimos muita água.~We consume a lot of water.
60~Os números não correspondem.~The numbers do not correspond.
61~A foto não corresponde à descrição.~The picture does not correspond to the description.
62~O alarme vai detectar a fumaça.~The alarm {will|is going to} detect {smoke|the smoke}.
63~Ela quer dedicar a vida à ciência.~She wants to {devote|dedicate} her life to science.
64~Vou dedicar mais tempo ao estudo.~I {am going to|will} {devote|dedicate} more time to {study|studying|my studies}.
65~Os pais devem educar os filhos.~{Parents|The parents} {should|must} educate their kids.
66~O objetivo é educar o público.~The {aim|goal|objective} is to educate the public.
67~O palhaço vai entreter as crianças.~The clown {is going to|will} entertain the kids.
68~É difícil entreter o bebê.~It is hard to entertain the baby.
69~Os animais evoluem lentamente.~{Animals|The animals} evolve slowly.
70~A língua continua a evoluir.~{Language|The language} continues to evolve.
71~Vamos incorporar a sua ideia.~{We are going to|We will|Let's} incorporate your idea.
72~Incorpore exercício à sua rotina.~Incorporate exercise into your routine.
73~A escola quer integrar os novos alunos.~The school wants to integrate the new students.
74~Precisamos integrar os dois sistemas.~We need to integrate the two systems.
75~Tivemos que isolar o cachorro doente.~We had to isolate the sick dog.
76~A neve pode isolar a cidade.~{Snow|The snow} {can|could|may} isolate the town.
77~Ela vai moderar o debate.~She {is going to|will} moderate the debate.
78~O que motiva você?~What motivates you?
79~Um bom professor sabe motivar.~A good teacher knows how to motivate.
80~Não descuide da sua saúde.~Do not neglect your health.
81~Ele costuma negligenciar os estudos.~He {tends to neglect|usually neglects} his studies.
82~O governo vai regular o mercado.~The government {is going to|will} regulate the market.
83~O corpo regula a temperatura.~The body regulates {its|the} temperature.
84~Quero reservar uma mesa.~I want to reserve a table.
85~Reservei um quarto no hotel.~I reserved a room at the hotel.
86~O plano vai estimular a economia.~The plan {is going to|will} stimulate the economy.~~@m128:stimulate
87~O exercício fortalece o coração.~Exercise strengthens the heart.
88~Queremos fortalecer o time.~We want to strengthen the team.
89~Posso substituir o leite por água?~Can I {substitute water for milk|substitute milk with water|substitute the milk with water|substitute water for the milk}?
90~O professor substituto chegou.~The substitute teacher arrived.
91~Tomo um suplemento de vitaminas.~I take a vitamin supplement.
92~Ele trabalha à noite para complementar o salário.~He works at night to supplement his salary.
93~O barulho pode desencadear dor de cabeça.~{Noise|The noise} can trigger {a headache|headaches}.
94~Ele puxou o gatilho.~He pulled the trigger.
95~Torça a tampa para abrir.~Twist the lid to open {it|}.
96~Ele torceu o tornozelo.~He twisted his ankle.
97~É um problema visual.~It is a visual problem.
98~Aceito críticas.~I accept criticism.
99~Ela estuda filosofia na faculdade.~She studies philosophy {in|at} college.
100~O muro vai cercar o jardim.~The wall {will|is going to} surround the garden.
101~Esse é um direito universal.~{That|This} is a universal right.
102~O mar é vasto.~The sea is vast.
103~Isso constitui um problema.~{That|This} constitutes a problem.
104~Quero estimular a curiosidade do meu filho.~I want to stimulate my son's curiosity.~~@m128:stimulate
105~A música pode estimular o bebê.~Music can stimulate the baby.~~@m128:stimulate
106~Ele usa o tempo de forma eficaz.~He uses his time effectively.
107~É uma área vasta.~It is a vast area.
108~A temperatura aqui é moderada.~The temperature here is moderate.
109~Fizemos uma viagem extensa pela Europa.~We {took|made} an extensive trip {through|around|across} Europe.
`);
add("37",`
1~É um efeito visual lindo.~It is a beautiful visual effect.
2~Ele fez uma pesquisa extensa.~He did extensive research.
3~A vasta maioria concorda.~The vast majority {agrees|agree}.~~@m26:vast
4~As mulheres constituem a maioria.~{Women|The women} constitute the majority.
5~O café pode estimular o cérebro.~Coffee can stimulate the brain.~~@m128:stimulate
6~A pesquisa levou anos.~The research took years.
7~Respondi a uma enquete.~I answered a survey.
8~Os dados estão no computador.~The data {is|are} {on|in} the computer.
9~Pegamos uma amostra de água.~We {took|got|collected} {a water sample|a sample of water}.
10~Ele citou uma frase famosa.~He {used|cited} a famous {quote|quotation}.
11~Tenho dúvidas sobre o plano.~I have doubts about the plan.
12~Ele é muito consistente no trabalho.~He is very consistent at work.
13~Ela sorriu naturalmente.~She smiled naturally.
14~Ele é naturalmente tímido.~He is naturally shy.
15~Isso não é necessariamente verdade.~{That|This} is not necessarily true.
16~Caro não é necessariamente melhor.~Expensive is not necessarily better.
17~Temos uma parceria com a escola.~We have a partnership with the school.
18~A parceria durou dois anos.~The partnership lasted two years.
19~Qual é a porcentagem?~What is the percentage?
20~Uma grande porcentagem votou.~A large percentage voted.
21~Seja prático.~Be practical.
22~Vou, independentemente do tempo.~I {am going|will go} regardless of the weather.
23~Todos são bem-vindos, independentemente da idade.~{Everyone is|All are} welcome regardless of age.
24~A mesa não está estável.~The table is not stable.
25~O cavalo está no estábulo.~The horse is in the stable.
26~É um truque de mágica.~It is a magic trick.
27~Não tente me enganar.~Do not try to trick me.
28~O áudio está ruim.~The audio is bad.
29~Ela mandou um áudio.~She sent an audio message.
30~O cachorro está roendo um osso.~The dog is {chewing on|chewing|gnawing on|gnawing} a bone.
31~Ele quebrou um osso.~He broke a bone.
32~O cachorro vai enterrar o osso.~The dog {is going to|will} bury the bone.
33~A câmara votou a lei.~The chamber voted on the law.
34~É uma câmara secreta.~It is a secret chamber.
35~Ele tocou numa orquestra de câmara.~He played in a chamber orchestra.
36~Veja o gráfico.~{Look at|See|Check} the {chart|graph}.
37~O gráfico mostra os preços.~The {chart|graph} shows the prices.
38~O circuito elétrico queimou.~The {electric|electrical} circuit {burned out|burned}.
39~Os carros correm no circuito.~The cars {race|run} {on|around} the circuit.
40~Não quero complicar as coisas.~I do not want to complicate things.
41~Isso só vai complicar a situação.~{That|This} {will only|is only going to} complicate the situation.
42~Essa regra me confunde.~{That|This} rule confuses me.
43~Sempre confundo os gêmeos.~I always confuse the twins.
44~Qual é a extensão do dano?~What is the extent of the damage?
45~Até certo ponto, ele tem razão.~{To some extent, he is right|To a certain extent, he is right|He is right to some extent|He is right to a certain extent}.
46~Meu pai gosta de pesca.~My father likes fishing.
47~Qual é o formato do arquivo?~What is the file format?
48~O programa tem um novo formato.~The program has a new format.
49~Há um espaço entre os dentes dela.~There is a {gap|space} between her teeth.
50~A diferença entre ricos e pobres cresceu.~The {gap|difference} between {rich and poor|the rich and the poor} {got bigger|grew|has grown|increased}.
51~A assistência médica é cara.~{Healthcare|Health care} is expensive.
52~Ele trabalha na área da saúde.~He works in {healthcare|health care}.
53~A minha casa tem quatro pessoas.~{My household has four people|There are four people in my household|My house has four people|There are four people in my house}.
54~É um produto de uso doméstico.~It is {a household product|a product for household use}.
55~A imigração mudou o país.~Immigration changed the country.
56~Passamos pela imigração no aeroporto.~We {went|passed} through immigration at the airport.
57~A vista é impressionante.~The view is impressive.
58~O trabalho dele é impressionante.~His work is impressive.
59~A ausência dela foi notada.~Her absence was {felt|noticed|noted}.
60~Ele justificou a ausência.~He {explained|justified} his absence.
61~A acomodação está incluída.~{Accommodation is|The accommodation is|Accommodations are|The accommodations are} included.
62~Procuramos hospedagem barata.~We {are looking for|look for|looked for} cheap {accommodation|accommodations}.
63~Fiz um pequeno ajuste.~I made a small adjustment.
64~O ajuste foi difícil.~The adjustment was hard.
65~Ela fez um belo arranjo de flores.~She made a beautiful {flower arrangement|arrangement of flowers}.
66~Há uma atração entre eles.~There is an attraction between them.
67~Isso está além da minha capacidade.~{That|This} is beyond my {capability|ability|capacity}.
68~O time tem capacidade para vencer.~The team has the {capability|ability|capacity} to win.
69~Nestas circunstâncias, não posso ir.~{In|Under} these circumstances, I cannot go.
70~Foi uma circunstância especial.~It was a special circumstance.
71~O prédio quase desabou.~The building nearly collapsed.
72~O desabamento feriu três pessoas.~The collapse injured three people.
73~A complexidade do problema é grande.~The complexity of the problem is {great|big|high}.
74~Não entendo a complexidade disso.~I do not understand the complexity of {this|that|it}.
75~O dinheiro é uma restrição.~Money is a {constraint|restriction}.
76~Temos restrições de tempo.~We have time {constraints|restrictions}.
77~Obrigado pela cooperação.~{Thank you|Thanks} for {your|the} cooperation.
78~A cooperação entre os países melhorou.~{Cooperation|The cooperation} between the countries got better.
79~A determinação dela é incrível.~Her determination is {incredible|amazing}.
80~Ele mostrou muita determinação.~He showed a lot of determination.
81~Quais são as dimensões da sala?~What are the {dimensions of the room|room's dimensions}?
82~O filme tem outra dimensão.~The movie has another dimension.
83~A eficiência da máquina melhorou.~{The machine's efficiency|The efficiency of the machine} improved.
84~Queremos mais eficiência.~We want more efficiency.
85~Há um erro no texto.~There is {an error|a mistake} in the text.
86~A avaliação é amanhã.~The {evaluation|assessment} {is|will be} tomorrow.
87~O médico fez uma avaliação.~The doctor {did|made|performed} an {evaluation|assessment}.
88~O excesso de açúcar faz mal.~{Excess sugar|Excess of sugar|An excess of sugar|Too much sugar} is bad for {you|your health}.
89~Esta é a estrutura do plano.~This is the {framework|structure} of the plan.
90~A lei criou uma nova estrutura.~The law created a new {framework|structure}.
91~A implementação do plano começa hoje.~The implementation of the plan starts today.
92~A implementação foi mais difícil.~The implementation was harder.
93~A interação entre os alunos é boa.~The interaction between the students is good.
94~O bebê precisa de interação.~The baby needs interaction.
95~Ele negou o envolvimento no crime.~He denied {his involvement|involvement|being involved} in the crime.
96~O envolvimento dos pais é importante.~{Parents' involvement|The parents' involvement|The involvement of parents|The involvement of the parents} is important.
97~Todos temos limitações.~{We all|All of us} have limitations.
98~A maior limitação é o dinheiro.~The {biggest|greatest} limitation is money.
99~Anote a medida da janela.~Write down {the window's measurement|the measurement of the window|the window measurement|the window's measurements|the measurements of the window}.
100~As medidas estão erradas.~The measurements are wrong.
101~O fenômeno é raro.~The phenomenon is rare.
102~A preparação da festa levou dias.~{The preparation|The preparations} {for|of} the party took days.
103~O preparo da comida é fácil.~{The food preparation|Food preparation|The preparation of the food} is easy.
104~Ele é um atleta consistente.~He is a consistent athlete.
105~Este curso é muito prático.~This course is very practical.
106~Este osso é do braço.~This bone is {from|in} the arm.
107~O arranjo está na mesa.~The arrangement is on the table.
108~O parque é uma atração.~The park is an attraction.
109~O excesso de trabalho faz mal.~{Excess work|Excess of work|An excess of work|Too much work|Overwork} is bad for {you|your health}.
110~Há um fenômeno estranho no céu.~There is a strange phenomenon in the sky.
`);
add("39",`
1~Os preços deram um mergulho.~{Prices|The prices} {took a plunge|plunged}.
2~Precisamos da aprovação do chefe.~We need the boss's approval.
3~O projeto teve a aprovação de todos.~The project {had|got|received} {everyone's approval|the approval of everyone}.
4~Foi uma grande perda para a família.~It was a {great|big} loss {for|to} the family.
5~A nova política começa hoje.~The new policy starts today.
6~A comissão tem um comitê só para isso.~The commission has a committee {just|only} for {that|this}.
7~O comitê vai se reunir amanhã.~The committee {is going to|will} meet tomorrow.
8~Temos uma reunião anual.~We have an annual meeting.
9~Ele ficou violento depois de beber.~He got violent after drinking.
10~Cada eleitor tem um voto.~Each voter has {one|a} vote.
11~Os eleitores querem mudança.~{Voters|The voters} want {change|a change}.
12~O limão tem ácido.~{Lemons have|Lemon has|The lemon has} acid.
13~Este ácido é perigoso.~This acid is dangerous.
14~Ela caminhou ao lado do pai.~She walked alongside her father.
15~Trabalho junto com ele.~I work {alongside|together with} him.
16~A menina parece um anjo.~The girl looks like an angel.
17~Há um anjo na pintura.~There is an angel in the painting.
18~Recebi um bônus no fim do ano.~I got a bonus at the end of the year.
19~Ela ajuda uma instituição de caridade.~She helps {a charity|a charitable institution|a charity institution|a charity organization}.
20~Ele doou o dinheiro para a caridade.~He {gave|donated} the money to charity.
21~Foi uma grande descoberta.~It was a great discovery.
22~A descoberta mudou a ciência.~The discovery changed science.
23~Vi um clarão no céu.~I saw a flash in the sky.
24~A luz piscou.~The light {flashed|blinked|flickered}.
25~Qual é a fórmula da água?~What is the formula {for|of} water?
26~Não existe fórmula para o sucesso.~There is no formula for success.
27~Ele pagou uma multa.~He paid a {penalty|fine}.
28~Ela estuda fotografia.~She studies photography.
29~A fotografia é uma arte.~Photography is an art.
30~O filme tem uma boa avaliação.~The movie has {a good rating|good ratings}.~~@m29:rating
31~Qual é a nota do restaurante?~What is the rating of the restaurant?~~@m29:rating
32~Pedro e Lia têm oito e dez anos, respectivamente.~Pedro and Lia are {eight and ten|eight and ten years old}, respectively.
33~Visitamos um templo antigo.~We visited an old temple.
34~Está um calor fora do comum.~{The heat is unusual|This heat is unusual|It is unusually hot}.
35~É um nome incomum.~It is an unusual name.
36~A chegada do bebê mudou tudo.~The arrival of the baby changed everything.
37~Qual é o horário de chegada?~What is the {time of arrival|arrival time}?
38~Houve um ataque na rua.~There was {an assault|an attack} {in|on} the street.
39~Precisamos aumentar a consciência sobre isso.~We need to {raise|increase} awareness {about|of} {this|that|it}.
40~Ela tem pouca consciência do perigo.~She has little awareness of the danger.
41~A polícia vai capturar o ladrão.~The police {are going to|will} capture the thief.
42~Quero capturar este momento.~I want to capture this moment.
43~Falta um componente no motor.~{There is a component missing in the engine|There is a missing component in the engine|A component is missing from the engine}.
44~Cada componente é importante.~Each component is important.
45~A parede é de concreto.~The wall is {|made of }concrete.
46~Dê um exemplo concreto.~Give a concrete example.
47~O resultado superou a expectativa.~The result exceeded {the expectation|expectations|the expectations}.
48~Muita exposição ao sol faz mal.~{Too much sun exposure|Too much exposure to the sun} is bad.
49~A foto teve muita exposição.~The picture {got|had} a lot of exposure.
50~Prefiro ficção a fatos reais.~I prefer fiction {to|over} {real facts|facts}.
51~Este livro é pura ficção.~This book is pure fiction.
52~É uma pintura abstrata.~It is an abstract painting.
53~O amor é uma ideia abstrata.~Love is an abstract idea.
54~A arte abstrata me confunde.~Abstract art confuses me.
55~A comida é adequada?~Is the food adequate?
56~O salário não é adequado.~The salary is not adequate.
57~Gosto de música clássica.~I like classical music.
58~Ela estuda dança clássica.~She studies classical dance.
59~Houve um barulho contínuo.~There was a continuous noise.
60~A chuva foi contínua.~The rain was continuous.
61~Prefiro o método convencional.~I prefer the conventional method.
62~Ele leva uma vida convencional.~He {leads|lives} a conventional life.
63~Ela ainda é dependente dos pais.~She is still dependent on her parents.
64~Os preços são dependentes do mercado.~The prices are dependent on the market.
65~Há um cheiro distinto no ar.~There is a distinct smell in the air.
66~São duas ideias distintas.~{Those|These|They} are two distinct ideas.
67~O remédio foi eficaz.~The medicine was effective.
68~É um método eficaz.~It is an effective method.
69~A cozinha é pequena, mas funcional.~The kitchen is small but functional.
70~O celular ainda está funcional.~The phone is still functional.
71~É um debate intelectual.~It is an intellectual {discussion|debate}.
72~Ele é um homem intelectual.~He is an intellectual man.
73~Foi uma semana intensa.~It was an intense week.
74~A dor era intensa.~The pain was intense.
75~É um voo internacional.~It is an international flight.
76~Ela trabalha numa empresa internacional.~She works {for|at|in} an international company.
77~Ele é um mero funcionário.~He is a mere employee.
78~Temos um respeito mútuo.~We have mutual respect.
79~Foi uma decisão mútua.~It was a mutual {choice|decision}.
80~Este suco é natural.~This juice is natural.
81~É natural ficar nervoso.~It is natural to {be|get|feel} nervous.
82~Não temos dinheiro suficiente.~We do not have {sufficient|enough} money.
83~Uma semana é suficiente.~{One|A} week is {sufficient|enough}.
84~A casa tem um problema estrutural.~The house has a structural problem.
85~Foi um dano estrutural.~It was structural damage.
86~A resposta está pouco clara.~The answer is unclear.
87~Não está claro se ele vem.~It is unclear whether he {is coming|will come}.
88~A doação é voluntária.~The donation is voluntary.
89~É um trabalho voluntário.~It is {voluntary|volunteer} work.
90~A operação foi bem-sucedida.~The {operation|surgery} was successful.
91~Quero um café médio.~I want a medium coffee.
92~Ele é de tamanho médio.~{He|It} is {medium size|medium sized|of medium size}.
93~Ela é uma pessoa dinâmica.~She is a dynamic person.
94~O mercado é muito dinâmico.~The market is very dynamic.
95~Há cenas violentas no filme.~There are violent scenes in the movie.
96~Que nota você dá para isso?~What rating do you give {it|this|that|to it|to this|to that}?~~@m29:rating
97~Eles são médico e enfermeira, respectivamente.~They are a doctor and a nurse, respectively.
98~Ele responde por agressão.~He {is in trouble for|is charged with|is facing a charge of} assault.
99~Isso é um mero detalhe.~{That|This} is a mere detail.
100~O curso é voluntário.~The course is voluntary.
101~Ela é muito bem-sucedida.~She is very successful.
`);
add("40",`
1~Precisamos resolver os últimos detalhes.~We need to iron out the last details.
2~Vou acompanhar o assunto.~I {will|am going to} follow up on the {matter|subject|issue}.
3~Quero dar seguimento à conversa.~I want to follow up on the conversation.
4~No fim, o negócio não deu certo.~In the end, the deal {fell through|did not work out}.
5~Nossos planos podem dar errado.~Our plans {may|might|could|can} fall through.
6~A venda da casa não deu certo.~{The house sale|The sale of the house} {fell through|did not work out|did not go through}.
7~Vamos resolver o problema hoje.~Let's sort out {the|this} problem today.
8~Precisamos organizar os documentos.~We need to sort out the {papers|documents}.
9~Quem vai executar o plano?~Who {is going to|will} carry out the plan?
10~Eles vão realizar uma pesquisa.~They {are going to|will} carry out {a survey|research|a study}.
11~O soldado cumpriu a ordem.~The soldier {carried out|followed|obeyed|fulfilled} the order.
12~O advogado vai redigir o contrato.~The {attorney|lawyer} {is going to|will} draw up the contract.
13~Ela fez um plano no papel.~She {drew up|made} a plan on paper.
14~Eles vão cancelar o jogo.~They {are going to|will} call off the game.
15~Tivemos que cancelar a festa.~We had to call off the party.
16~Ele desistiu na última hora.~He backed out at the last {minute|moment}.
17~O presidente vai deixar o cargo.~The president {is going to|will} step down.
18~Ela decidiu renunciar.~She decided to step down.
19~Não traga esse assunto à tona.~Do not bring up {that|this} subject.
20~Ela apontou um erro.~She pointed out {an error|a mistake}.
21~Quero destacar um fato.~I want to point out a fact.
22~Não consigo entender o problema.~I cannot figure out the problem.
23~No fim, deu tudo certo.~{In the end, everything turned out well|Everything turned out well in the end|In the end, it all turned out well|It all turned out well in the end}.
24~Acontece que ele estava certo.~It {turned|turns} out {that he was right|he was right}.
25~A festa dela acabou sendo ótima.~Her party {turned out great|turned out to be great|ended up being great}.
26~Posso esbarrar com ela na rua.~I {may|might|can|could} run into her on the street.
27~Ele vai entregar o cargo.~He {is going to|will} {hand over the job|hand the job over}.
28~Foi um grande revés.~It was a {big|major} setback.
29~O que é a felicidade?~What is happiness?
30~Desejo a você muita felicidade.~I wish you {a lot of|much} happiness.
31~Este é o lugar ideal.~This is the ideal place.
32~Ele tem um belo ideal.~He has a beautiful ideal.
33~Há uma lenda sobre este lago.~There is a legend about this lake.
34~Ele é uma lenda do futebol.~He is a soccer legend.
35~Senti uma dor no músculo.~I felt {a pain|pain} in {my|the} muscle.
36~Ela quer ganhar músculo.~She wants to {build|gain} muscle.
37~Qual é o procedimento?~What is the procedure?
38~O médico explicou o procedimento.~The doctor explained the procedure.
39~Ele é produtor de filmes.~He is a movie producer.
40~O país é um grande produtor de café.~The country is a {big|major} coffee producer.
41~Precisamos de um substituto.~We need a {replacement|substitute}.
42~Pedi a troca da peça.~I asked for a {replacement part|replacement for the part}.
43~O filme tem um monstro verde.~The movie has a green monster.
44~Corte a etiqueta da camisa.~{Cut the tag off the shirt|Cut the tag from the shirt|Cut off the shirt tag}.
45~Preciso de fita adesiva.~{I need some tape|I need tape|I need some adhesive tape|I need adhesive tape}.
46~Ele gravou tudo na fita.~He {put|recorded|taped} everything on {tape|the tape}.
47~Moro na avenida principal.~I live on the main avenue.
48~É uma avenida muito larga.~It is a very wide avenue.
49~Ele usa um terno sob medida.~He wears a {custom|custom-made|tailored} suit.
50~Ela foi muito prestativa.~She was very helpful.
51~Essa informação é útil.~{That|This} information is {helpful|useful}.
52~Não gosto de filmes de terror.~I do not like horror movies.
53~Ela olhou com horror.~She {looked on|looked|watched} {in|with} horror.
54~O bebê está pelado.~The baby is naked.
55~Não saia pelado.~Do not go out naked.
56~A produção da fábrica aumentou.~{The factory output|The factory's output|The output of the factory} {went up|increased|has increased|has gone up}.
57~Qual é a produção diária?~What is the daily {output|production}?
58~O campo está molhado.~The {pitch|field} is wet.
59~Ele fez uma proposta de venda.~He made a sales pitch.
60~Gosto de iogurte puro.~I like {plain|natural} {yogurt|yoghurt}.
61~A camisa é lisa, sem estampa.~The shirt is {plain|plain with no pattern|plain without a print}.
62~O pneu traseiro furou.~The {rear|back} tire {is|went} flat.
63~Sente-se na parte de trás.~Sit in the {rear|back}.
64~É um jantar romântico.~It is a romantic dinner.
65~Ele não é nada romântico.~He is not romantic at all.
66~É uma decisão estratégica.~It is a strategic decision.
67~O porto tem uma posição estratégica.~The {harbor|port|harbour} has a strategic {location|position}.
68~O bem-estar dos animais é importante.~{Animal welfare|The welfare of animals|Animal well-being|The well-being of animals} is important.
69~Ele recebe assistência social.~He gets welfare.
70~Falamos sobre isso depois.~{We will|We are going to} talk about {it|that|this} {afterwards|afterward|later}.
71~Jantamos e, em seguida, saímos.~We had dinner and {left|went out} {afterwards|afterward|then}.
72~Ela estuda arquitetura.~She studies architecture.
73~A publicação do livro foi adiada.~{The publication of the book|The book's publication} was {delayed|postponed}.
74~É uma publicação mensal.~It is a monthly publication.
75~Assino o boletim do museu.~I {get|subscribe to} the museum newsletter.
76~O informativo chega por e-mail.~The newsletter {comes|arrives} by email.
77~Vimos um documentário sobre baleias.~We watched a documentary about whales.
78~O documentário é muito bom.~The documentary is very good.
79~Ligue as legendas, por favor.~Please turn on the subtitles.
80~A legenda está errada.~{The subtitle is|The subtitles are} wrong.
81~Sem spoiler, por favor.~{No|Without} spoilers, please.
82~Ele me deu um spoiler do final.~He gave me a spoiler {about|of|for} the {ending|end}.
83~Vejo séries em streaming.~{I watch series on streaming|I watch shows on streaming|I stream series|I stream shows}.~~@m132:streaming
84~Este serviço de streaming é caro.~This streaming service is expensive.~~@m132:streaming
85~Ela é colunista de um jornal.~{She is a newspaper columnist|She is a columnist for a newspaper|She is a columnist at a newspaper}.
86~O colunista escreve sobre política.~The columnist writes about politics.
87~Li o editorial do jornal.~I read the newspaper editorial.
88~O editorial foi duro.~The editorial was {tough|harsh}.
89~Houve censura na época.~There was censorship {at that time|at the time|back then}.
90~A censura proibiu o filme.~{Censorship|The censorship|The censors} banned the movie.
91~Qual é o slogan da empresa?~What is {the company slogan|the company's slogan|the slogan of the company}?
92~O slogan é fácil de lembrar.~The slogan is easy to remember.
93~O programa tem muitos espectadores.~The {program|show} has many viewers.
94~Um telespectador ligou para o canal.~A viewer called the channel.
95~Leia a legenda da foto.~{Read the caption of the picture|Read the picture caption|Read the caption on the picture|Read the caption under the picture}.
96~A legenda diz o nome dele.~The caption says his name.
97~Li isso num tabloide.~I read {that|this|it} in a tabloid.
98~O tabloide inventou tudo.~The tabloid {invented everything|made everything up|made up everything}.
99~O comentarista falou sobre o jogo.~The commentator talked about the {game|match}.
100~Meu tio é comentarista de futebol.~My uncle is a soccer commentator.
101~Ela é correspondente em Londres.~She is a correspondent in London.
102~O correspondente enviou a notícia.~The correspondent sent the {story|news|report}.
103~Peguei um folheto no museu.~I {took|picked up|got} a leaflet {at|from} the museum.
104~Ele entrega folhetos na rua.~He {hands out|gives out|distributes} leaflets in the street.
105~Veja o catálogo do hotel.~Look at {the hotel brochure|the hotel catalog|the brochure of the hotel}.
106~O folheto tem várias páginas.~The brochure has {many|several} pages.
107~A informação falsa se espalha rápido.~{Misinformation|False information} spreads fast.
108~A desinformação é um perigo.~{Misinformation|Disinformation} is a danger.
109~O vídeo ficou viral.~The video {went|became} viral.
110~É uma foto viral.~It is a viral picture.
111~O programa é uma sátira.~The {program|show} is a satire.
112~Ele escreve sátira política.~He writes political satire.
113~Meu filho vê desenho animado.~My son watches cartoons.
114~Há uma charge no jornal.~There is a cartoon in the newspaper.
115~Ele lê gibi.~He reads {comic books|comics}.
116~Tenho uma revista em quadrinhos antiga.~I have an old {comic book|comic}.
117~A animação do filme é ótima.~{The animation in the movie|The animation of the movie|The movie's animation|The movie animation} is great.
118~Ela trabalha com animação.~She works {in|with} animation.
119~A continuação do filme sai este ano.~{The sequel to the movie|The sequel of the movie|The movie sequel} {comes out|is coming out|will come out} this year.
120~A continuação é melhor que o primeiro.~The sequel is better than the first one.
121~Preciso redigir uma carta.~I need to {draw up|draft} a letter.
122~Meu filho tem medo de monstros.~My son is afraid of monsters.
123~A etiqueta está na mala.~The tag is {on|in} the suitcase.
124~Esse costume vem do Japão.~{That|This} custom comes from Japan.
125~Gosto de arquitetura moderna.~I like modern architecture.
`);
add("30",`
111~O streaming mudou o cinema.~Streaming {changed|has changed} {movies|cinema|the movies}.
`);
add("41",`
1~Ouço um podcast no ônibus.~I listen to a podcast on the bus.
2~Sinto nostalgia daquele tempo.~I feel {nostalgia for|nostalgic for|nostalgic about} that time.
3~Ele tem obsessão por limpeza.~He has an obsession with {cleaning|cleanliness}.
4~O celular é uma distração.~The phone is a distraction.
5~O horário é conveniente.~The {time|schedule} is convenient.
6~Ele falou em nome da família.~He spoke on behalf of the family.
7~Agradeço em meu nome.~I thank you on {my own|my} behalf.
8~A cerimônia começa às seis.~The ceremony starts at six.
9~Foi uma bela cerimônia.~It was a beautiful ceremony.
10~Ela é designer de moda.~She is a fashion designer.
11~O estilista fez o vestido.~The {designer|fashion designer} made the dress.
12~Ela ganhou um anel de diamante.~She got a diamond ring.
13~O diamante é muito caro.~The diamond is very expensive.
14~Ele estuda economia.~He studies economics.~~@m31:economics
15~A aula de economia é difícil.~The economics class is hard.~~@m31:economics
16~O motor novo é mais eficiente.~The new engine is more efficient.
17~Ela é muito eficiente no trabalho.~She is very efficient at work.
18~A empresa vai empregar vinte pessoas.~The company {is going to|will} employ twenty people.
19~Eles empregam muitos jovens.~They employ many young people.
20~O estabelecimento está fechado.~The establishment is closed.
21~É um estabelecimento comercial.~It is a commercial establishment.
22~Trouxe um kit de ferramentas.~I brought a {tool kit|toolkit|kit of tools}.
23~Há um kit no carro.~There is a kit in {the|my} car.
24~Os cientistas trabalham no laboratório.~The scientists work {in|at} the {lab|laboratory}.
25~O exame foi para o laboratório.~The test {went|was sent} to the {lab|laboratory}.
26~O casal é recém-casado.~{The couple is newly married|The couple is just married|The couple is newlywed|The couple are newlyweds}.
27~A casa foi recém-pintada.~The house {is|was|has been} {newly|freshly|recently|just} painted.
28~Quero participar do curso.~I want to {participate in|take part in|join} the course.
29~Todos podem participar.~Everyone can {participate|take part|join}.
30~Ela fez uma oração.~She said a prayer.
31~Há uma reza antes do jantar.~There is a prayer before dinner.
32~Minha avó reza toda noite.~My grandmother prays every night.
33~Vamos rezar por eles.~{Let's pray for them|We are going to pray for them|We will pray for them}.
34~Ele tem princípios fortes.~He has strong principles.
35~O racismo é um crime.~Racism is a crime.
36~Precisamos combater o racismo.~We need to {fight|combat|fight against} racism.
37~Ele disse que o vestido é sensual.~He said the dress {is|was} {sexy|sensual}.
38~Ela estava muito sexy.~She {looked|was} very sexy.
39~O bebê ainda chupa o dedo.~The baby still sucks {his|its|her} thumb.
40~Isso é péssimo.~{This|That} {sucks|is terrible|is awful}.
41~Ele é um caminhante.~He is a walker.
42~O avô usa um andador.~{Grandpa|The grandfather} uses a walker.
43~A vitória deu um impulso ao time.~The {victory|win} {gave the team a boost|gave a boost to the team}.
44~Precisamos aumentar as vendas.~We need to {boost|increase} sales.
45~Ele trabalha na agência do governo.~He works {at|in} the government {bureau|agency|office}.
46~Ligue para o órgão responsável.~Call the {responsible|right} {bureau|agency|office}.
47~O dragão cospe fogo.~The dragon {breathes|spits} fire.
48~Foi uma mudança dramática.~It was a dramatic change.
49~Ele fez uma saída dramática.~He made a dramatic exit.
50~A escultura está no jardim.~The sculpture is in the garden.
51~Ela faz escultura em pedra.~{She makes sculptures out of rock|She makes sculptures out of stone|She makes sculptures from stone|She makes sculptures in stone|She makes stone sculptures}.
52~Pintei em uma tela.~I painted on {a canvas|canvas}.
53~A barraca é de lona.~The tent is made of canvas.
54~A pintora pôs a tela no cavalete.~The painter put the canvas on the easel.
55~O cavalete é de madeira.~The easel is {made of wood|wooden}.
56~Ela faz cerâmica.~She {does|makes} pottery.
57~Compramos cerâmica na feira.~We bought pottery at the {fair|market}.
58~O chão tem um mosaico.~The floor has a mosaic.
59~O mosaico tem muitas cores.~The mosaic has many colors.
60~Há um mural na escola.~There is a mural at the school.
61~Eles pintaram um mural na parede.~They painted a mural on the wall.
62~É a obra-prima dele.~It is his masterpiece.
63~Aquela pintura é uma obra-prima.~That painting is a masterpiece.
64~O museu vai expor as fotos.~The museum {is going to|will} {exhibit|display} the pictures.
65~A exposição abre amanhã.~The {exhibit|exhibition} {opens|will open} tomorrow.
66~Estudamos o folclore brasileiro.~We {study|studied} Brazilian folklore.
67~O saci faz parte do folclore.~{Saci|The Saci} is part of {folklore|the folklore}.
68~Ela usa uma paleta de tintas.~She uses {a paint palette|a palette of paints|a palette of paint}.
69~A paleta de cores é linda.~The {color palette|palette of colors} is beautiful.
70~Minha filha aprendeu origami.~My daughter learned origami.
71~O origami é uma arte japonesa.~{Origami|The origami} is a Japanese art.
72~Ela estuda caligrafia.~She studies calligraphy.
73~A caligrafia dele é linda.~His {calligraphy|handwriting} is beautiful.
74~Fiz uma colagem com fotos.~I made a collage {with|of} pictures.
75~A colagem está na parede.~The collage is on the wall.
76~O bordado é lindo.~The embroidery is beautiful.
77~Minha avó faz bordado.~My grandmother {does|makes} embroidery.
78~É um ritual antigo.~It is an old ritual.
79~Tomar café é o meu ritual.~{Having|Drinking} coffee is my ritual.
80~Vimos o desfile na avenida.~We {watched|saw} the parade on the avenue.
81~O desfile dura duas horas.~The parade {lasts|lasts for} two hours.
82~Os fogos de artifício foram lindos.~The fireworks were beautiful.
83~Há grafite no muro.~There is graffiti on the wall.
84~A polícia parou a pichação.~The police stopped the graffiti.
85~Este vaso é de cerâmica.~This vase is {ceramic|made of ceramic|made of ceramics}.
86~Uso um prato de cerâmica.~I use a ceramic plate.
87~Os espectadores aplaudiram.~The spectators clapped.
88~Um espectador caiu.~{One|A} spectator fell.
89~O escultor está trabalhando.~The sculptor is working.
90~Ela é uma escultora famosa.~She is a famous sculptor.
91~Meu avô coleciona antiguidades.~My grandfather collects antiques.
92~É uma mesa antiga e valiosa.~{It is a valuable antique table|It is an antique and valuable table|It is an old and valuable table}.
93~Esta é uma réplica.~This is a replica.
94~O museu fez uma réplica da nave.~The museum made a replica of the {spaceship|spacecraft}.
95~Vi a silhueta dele na janela.~I saw his silhouette {in|at} the window.
96~A silhueta do morro é bonita.~The silhouette of the hill is beautiful.
97~O vestido tem renda.~The dress has lace.
98~A cortina é de renda.~The curtain is {made of lace|lace}.
99~Um dos meus princípios é não mentir.~One of my principles is not to lie.
100~Meu estômago está vazio.~My stomach is empty.~~@m31:stomach
101~Que fogos lindos!~What beautiful fireworks!
102~O bebê dormiu de barriga para baixo.~The baby slept on {his|its|her} stomach.~~@m31:stomach
`);
add("42",`
1~Este livro é altamente recomendado.~This book is highly recommended.
2~Ela está totalmente preparada.~She is {fully|totally|completely} prepared.
3~Ele é muito qualificado.~He is very qualified.~~@qualified
4~Ela não é qualificada para isso.~She is not qualified for that.~~@qualified
5~Quero uma pessoa qualificada.~I want a qualified person.~~@qualified
6~Fiquei decepcionado.~I {was|got} disappointed.~~@disappointed
7~Ela parecia decepcionada.~She {looked|seemed} disappointed.~~@disappointed
8~Não fique decepcionado.~Do not {be|get|feel} disappointed.~~@disappointed
9~Estou preocupado com você.~I am {concerned|worried} about you.~~@concerned
10~Os pais estão preocupados.~The parents are {concerned|worried}.~~@concerned
11~Ele parece preocupado.~He {looks|seems} {concerned|worried}.~~@concerned
12~A evolução da tecnologia é rápida.~The evolution of {technology|the technology} is fast.
13~Estudamos a evolução humana.~We {study|studied} human evolution.
14~A música me dá inspiração.~{Music|The music} gives me inspiration.
15~Há um memorial no parque.~There is a memorial in the park.
16~Visitamos o memorial da guerra.~We visited the war memorial.
17~Ele faz parte de uma minoria.~He is part of a minority.
18~A minoria votou contra.~The minority voted {against it|against}.
19~Estou com muita pressa.~{I am in a rush|I am in a hurry|I am in a big rush|I am in a big hurry|I am in a real hurry}.
20~Não se apresse.~Do not {rush|hurry}.
21~Espero uma promoção este ano.~I {hope for|expect|am expecting} a promotion this year.
22~O trem saiu dos trilhos.~The train {went|came} off the rails.
23~Segure no corrimão.~{Hold on to|Hold onto|Hold} the {rail|handrail}.
24~O leitor gostou do livro.~The reader liked the book.
25~Eles moram numa área remota.~They live in a remote area.
26~É um lugar remoto.~It is a remote place.
27~Ele é considerado um santo.~He is {regarded as|considered|considered as} a saint.
28~Há um santo na igreja.~There is a saint in the church.
29~Ele quer adquirir a empresa.~He wants to acquire the company.
30~Adquirimos um novo hábito.~We acquired a new habit.
31~Os países fizeram uma aliança.~The countries made an alliance.
32~A aliança é importante.~The alliance is important.
33~Fiz um lance no leilão.~I {made|placed} a bid at the auction.
34~Ela ofereceu um lance alto.~She {made|offered|placed} a high bid.
35~Ele é meu camarada.~He is my {buddy|pal|comrade}.
36~A taça é de cristal.~The glass is {crystal|made of crystal}.
37~O cristal brilha ao sol.~The crystal shines in the sun.
38~Ele ganha um salário decente.~He earns a decent salary.
39~Foi um jantar razoável.~It was a {decent|reasonable} dinner.
40~A elite da cidade mora aqui.~{The city's elite|The elite of the city} {lives|live} here.
41~Ele faz parte da elite.~He is part of the elite.
42~Daquele dia em diante, ele mudou.~From that day {forth|on|forward}, {he|she} changed.
43~Isso é insano.~{That|This} is insane.
44~Ele deve estar louco.~He must be {insane|crazy}.
45~Vista uma camada a mais.~{Put on|Wear} {another|one more|an extra} layer.
46~Comemos só comida orgânica.~We {only eat|eat only} organic food.
47~É um adubo orgânico.~It is {organic compost|an organic fertilizer}.
48~A posse da terra é disputada.~{The ownership of the land|Land ownership} is disputed.
49~Ele provou a propriedade do carro.~He proved {ownership|the ownership|his ownership} of the car.
50~Ela escreve poesia.~She writes poetry.
51~A poesia dele é triste.~His poetry is sad.
52~Faça isso pelo bem dos seus filhos.~Do {it|this|that} for the sake of your kids.
53~Ele fez isso por amor à arte.~He did {it|this|that} for the {sake|love} of art.
54~A pele dela é muito lisa.~Her skin is very smooth.
55~A música é suave.~The music is {smooth|soft|gentle}.
56~O míssil foi lançado.~The missile was launched.
57~É um míssil militar.~It is a military missile.
58~A granada explodiu.~The grenade {went off|exploded|blew up}.
59~O soldado carregava uma granada.~The soldier {was carrying|carried} a grenade.
60~O soldado tem um fuzil.~The soldier has a rifle.
61~Ele limpou o rifle.~He cleaned the rifle.
62~O cavaleiro carrega um escudo.~The knight carries a shield.
63~A polícia usa escudos.~The police use shields.
64~O cavaleiro usa uma armadura.~The knight wears {armor|armour}.
65~A armadura é muito pesada.~The {armor|armour} is very heavy.
66~O canhão está no museu.~The cannon is in the museum.
67~O navio disparou o canhão.~The ship fired the cannon.
68~Os dois lados fizeram uma trégua.~{The two sides|Both sides} {made|agreed to|called} a truce.
69~A trégua durou um dia.~The truce lasted {a day|one day|for a day}.
70~O inimigo se rendeu.~The enemy surrendered.
71~Não vamos nos render.~We {will not|are not going to} surrender.
72~Foi uma emboscada.~It was an ambush.
73~Os soldados caíram numa emboscada.~The soldiers {walked into|fell into} an ambush.
74~Há um refém no banco.~There is a hostage in the bank.
75~O refém foi solto.~The hostage was {set free|released|freed}.
76~A cidade estava sob cerco.~The city was under siege.
77~O cerco durou meses.~The siege lasted {months|for months}.
78~Os soldados cavaram uma trincheira.~The soldiers dug a trench.
79~Há uma vala na estrada.~There is a {trench|ditch} in the road.
80~Eles se esconderam num bunker.~They hid in a bunker.
81~O bunker fica debaixo da terra.~The bunker is {beneath the ground|underground}.
82~O radar detectou o avião.~The radar detected the airplane.
83~O radar do carro está ligado.~The car radar is on.
84~Houve muitas vítimas na guerra.~There were many {casualties|victims} in the war.
85~Não houve baixas.~There were no casualties.
86~A guerra moderna usa tecnologia.~Modern {warfare|war} uses technology.
87~Ele estuda a arte da guerra.~He studies {warfare|the art of war|the art of warfare}.
88~Ele morreu no campo de batalha.~He {was killed|died} {on|in} the battlefield.
89~O campo de batalha ficou vazio.~The battlefield was empty.
90~Ele quer vingança.~He wants revenge.
91~A vingança não resolve nada.~{Revenge does not fix anything|Revenge does not solve anything|Revenge solves nothing}.
92~Os rebeldes tomaram a cidade.~The rebels took the city.
93~Ela era uma jovem rebelde.~She was {a young rebel|a rebellious young woman|a rebellious girl}.
94~O exército vai invadir o país.~The army {is going to|will} invade the country.
95~Não invada a minha privacidade.~Do not invade my privacy.
96~Eles querem conquistar a cidade.~They want to conquer the city.
97~Ela venceu o medo.~She {conquered|overcame} her fear.
98~O povo ocupou a praça.~The people occupied the square.
99~Os livros ocupam muito espaço.~The books {occupy|take up} a lot of space.
100~O exército teve que recuar.~The army had to retreat.
101~Foi uma retirada lenta.~It was a slow retreat.
102~A polícia faz patrulha à noite.~The police {are on patrol|patrol} at night.
103~O soldado vai patrulhar a fronteira.~The soldier {is going to|will} patrol the border.
104~Os dois países assinaram um cessar-fogo.~The two countries signed a {ceasefire|cease-fire}.
105~O cessar-fogo começa hoje.~The {ceasefire|cease-fire} starts today.
106~Essa música me serviu de inspiração.~{That|This} song was an inspiration {to|for} me.
107~Ele recebeu uma promoção no trabalho.~He got a promotion at work.
108~Você é um bom camarada.~You are a good {buddy|pal|comrade}.
109~De hoje em diante, vou estudar todos os dias.~From this day forth, I will study every day.
110~Há várias camadas de tinta.~There are {many|several} layers of paint.
`);
add("43",`
1~Fiz um depósito no banco.~I made a deposit {at|in} the bank.
2~A taxa de inscrição é baixa.~The {registration|enrollment} fee is low.
3~Preciso de uma licença para construir.~I need a {permit|license} to build.
4~Eles não permitem cães aqui.~They do not {permit|allow} dogs here.
5~Preciso da sua assinatura.~I need your signature.
6~O local do show mudou.~{The show venue|The venue of the show|The venue for the show} {changed|has changed}.
7~Recebi um convite.~I got an invitation.
8~Tome essa precaução.~Take {this|that} precaution.
9~Tenho muita papelada para resolver.~I have a lot of paperwork to {do|deal with|sort out|take care of}.
10~Siga a orientação do médico.~Follow the doctor's {guideline|guidelines|guidance}.
11~Há novas diretrizes na empresa.~There are new guidelines {at|in} the company.
12~A mudança é inevitável.~{Change|The change} is inevitable.
13~Muitos animais sofrem no inverno.~Many animals suffer in the winter.
14~O homem é cego.~The man is blind.~~@m33:blind
15~Meu cachorro está ficando cego.~My dog is {going|getting} blind.~~@m33:blind
16~A prova foi bastante difícil.~The test was {fairly|quite|pretty} hard.
17~Divida o bolo de forma justa.~Divide the cake fairly.
18~Vou organizar a festa.~I {will|am going to} organize the party.
19~Muitas pessoas se opõem ao plano.~Many people {oppose|are opposed to|are against} the plan.
20~Não sou contra a ideia.~I {do not oppose|am not against|am not opposed to} the idea.
21~A loja tem uma ampla variedade.~The store has a broad {range|variety}.
22~Ele reclama constantemente.~{He complains constantly|He constantly complains|He is always complaining}.
23~O preço muda constantemente.~The price {changes constantly|constantly changes}.
24~Enquanto isso, ela esperava.~Meanwhile, she {was waiting|waited}.
25~Vá cozinhar; enquanto isso, eu limpo.~{You cook|Go cook|Go and cook}; meanwhile, {I will clean|I clean}.
26~A faca está afiada.~The knife is sharp.
27~Chegue às nove em ponto.~Arrive at nine sharp.
28~É um emprego temporário.~It is a temporary job.
29~A solução é apenas temporária.~The solution is {only|just} temporary.
30~A loja vende roupas.~The store sells {clothing|clothes}.
31~Precisamos de roupa de inverno.~We need winter {clothing|clothes}.
32~Divida o dinheiro em três.~Divide the money {into three parts|into three}.
33~Temos vagas limitadas.~We have limited {space|spaces|spots|places}.~~@m33:limited
34~O tempo é limitado.~Time is limited.~~@m33:limited
35~Leia o contrato com cuidado.~Read the contract carefully.
36~Este é um produto de qualidade superior.~This is {a superior product|a superior quality product|a product of superior quality}.
37~Ele se acha superior aos outros.~He thinks he is superior to {others|the others}.
38~O gato é muito curioso.~The cat is very curious.
39~Estou curioso para saber.~I am curious to know.
40~Não posso garantir nada.~I cannot guarantee anything.
41~O relógio tem um ano de garantia.~The {watch|clock} has a one year {guarantee|warranty}.
42~Ela tem paixão por música.~She has a passion for music.
43~O salário mínimo é baixo.~The minimum wage is low.
44~Eles pedem um salário melhor.~They {are asking for|ask for|want} a better {wage|salary}.
45~Tenho um compromisso às cinco.~I have {a commitment|an appointment} at five.
46~Obrigado pelo seu compromisso.~Thank you for your commitment.
47~Leia o rótulo do produto.~Read the product label.
48~Ele falou com raiva.~He spoke {in|with} anger.
49~A raiva dele passou.~His anger {went away|passed|is gone}.
50~Você já viu um fantasma?~Have you ever seen a ghost?
51~Ele leva uma vida comum.~He {lives|leads} an ordinary life.
52~Quem quer que ligue, diga que saí.~Whoever calls, {say|tell them} I {went out|am out|left}.
53~Precisamos instalar o programa.~We need to install the program.
54~Aconteceu algo inesperado.~Something unexpected happened.
55~O pneu é feito de borracha.~The tire is made of rubber.
56~O banco é o patrocinador do time.~The bank is the team's sponsor.
57~Quem vai patrocinar o evento?~Who {is going to|will} sponsor the event?
58~Esta substância é perigosa.~This substance is dangerous.
59~Há uma substância estranha na água.~There is a strange substance in the water.
60~O preço é acessível.~The price is affordable.
61~Precisamos de casas acessíveis.~We need affordable {homes|houses|housing}.
62~Ele falou brevemente sobre o plano.~He {spoke briefly|briefly spoke} about the plan.
63~Passei lá brevemente.~{I stopped by briefly|I stopped by there briefly|I briefly stopped by|I dropped by briefly}.
64~A conclusão da obra leva um ano.~The completion of the {work|construction|project} {takes|will take} {a|one} year.
65~A data de término é em maio.~The {completion|end} date is in May.
66~A partida do voo atrasou.~The flight departure was delayed.
67~Ele é desenvolvedor de aplicativos.~He is an {app|application} developer.
68~Contratamos um desenvolvedor.~We hired a developer.
69~Ouvimos uma explosão.~We heard an explosion.
70~A explosão quebrou as janelas.~The explosion broke the windows.
71~Essa criança tem muita imaginação.~{That|This} kid has a lot of imagination.
72~Ele é um homem de integridade.~He is a man of integrity.
73~A integridade é importante.~Integrity is important.
74~Qual é a sua motivação?~What is your motivation?
75~Gostei da sua roupa.~I {like|liked} your outfit.
76~Ela comprou um conjunto novo.~She bought a new outfit.
77~Isso não é aceitável.~{That|This} is not acceptable.
78~O preço é aceitável.~The price is acceptable.
79~A cidade ficou um caos.~The city {was chaos|was in chaos|became chaos|turned into chaos}.
80~Minha casa está um caos.~My house is {in chaos|chaos}.
81~Perdi a concentração.~I lost {my|the} concentration.
82~Não consigo me concentrar.~I cannot concentrate.
83~Concentre-se no trabalho.~Concentrate on {your work|your job|the work}.
84~Vamos reunir a família.~{Let's gather the family|Let's get the family together|We are going to gather the family}.
85~Ela juntou as folhas do chão.~She {gathered|picked up} the leaves {from|off} the {ground|floor}.
86~Os alunos estão na sala de aula.~The students are in the classroom.
87~Minha filha está no jardim de infância.~My daughter is in {kindergarten|the kindergarten}.
88~O jardim de infância fica perto daqui.~The kindergarten is near here.
89~A creche abre às sete.~The {nursery|daycare|day care} opens at seven.
90~Compramos plantas num viveiro.~We bought plants at a {nursery|plant nursery}.
91~Tenho um professor particular de inglês.~I have {an English tutor|a private English teacher|a private English tutor}.
92~Ela trabalha como professora particular.~She works as {a tutor|a private teacher|a private tutor}.
93~A mensalidade da faculdade é alta.~{College tuition|The college tuition} is high.
94~Ele paga a própria mensalidade.~He pays his own tuition.
95~Ela ganhou o diploma.~She got {her|the} diploma.
96~O diploma está na parede.~The diploma is on the wall.
97~Meu boletim está bom.~My report card is good.
98~Ele escondeu o boletim.~He hid {his|the} report card.
99~As crianças brincam no recreio.~The kids play {at|during} recess.
100~Ela está escrevendo a tese.~She is writing her thesis.
101~A tese é sobre abelhas.~The thesis is about bees.
102~Leia o programa da matéria.~Read {the course syllabus|the syllabus of the course|the subject syllabus}.
103~A prova não está no programa.~The test is not {on|in} the syllabus.
104~Quero me matricular no curso.~I want to {enroll in|enrol in|sign up for|register for} the course.
105~Ela vai matricular o filho na escola.~She {is going to|will} enroll her son {in|at} {school|the school}.
106~A frequência às aulas é obrigatória.~{Class attendance|Attendance in class|Attendance at classes} is {required|mandatory|compulsory}.
107~A presença na reunião foi baixa.~{Attendance|The attendance} {at|in} the meeting was low.
108~O corpo docente é excelente.~The faculty is excellent.
109~Ele estuda na faculdade de direito.~He studies {at the law faculty|at law school|at the law school}.
110~Ele largou os estudos.~{He is a dropout|He dropped out of school|He dropped out}.
111~A taxa de evasão caiu.~The dropout rate {went down|fell|dropped|decreased}.
112~A alfabetização é importante.~Literacy is important.
113~Há um programa de alfabetização.~There is a literacy program.
114~Minha filha é bilíngue.~My daughter is bilingual.
115~É uma escola bilíngue.~It is a bilingual school.
116~Ele mora no alojamento.~He lives in the {dormitory|dorm}.
117~O alojamento é perto do campus.~The {dormitory|dorm} is near the campus.
118~Sou calouro na faculdade.~I am a freshman {in|at} college.
119~Ela é caloura este ano.~She is a freshman this year.
120~Minha formatura é em julho.~My graduation is in July.
121~Fomos à formatura do meu primo.~We went to {my cousin's graduation|the graduation of my cousin}.
122~É difícil memorizar nomes.~It is hard to memorize names.
123~Preciso revisar o meu texto.~I need to {revise|review|proofread} my text.
124~Ele vai corrigir a redação.~He {is going to|will} {revise|correct|grade} the essay.
125~Quero destacar este ponto.~I want to highlight this point.
126~O ponto alto da viagem foi a praia.~The highlight of the trip was the beach.
127~Uso cartões de memorização.~I use {flashcards|flash cards|memory cards}.
128~Fiz um cartão para cada palavra.~I made a {flashcard|flash card} for every word.
129~Este curso é para iniciantes.~This course is for beginners.
130~Sou um iniciante.~I am a beginner.
131~Ela vai recitar um poema.~She {is going to|will} recite a poem.
132~O menino sabe declamar a poesia.~The boy knows how to recite the poem.
133~O cachorro cego dorme muito.~The blind dog sleeps a lot.~~@m33:blind
134~Meu tempo é limitado hoje.~My time is limited today.~~@m33:limited
135~O rio é muito largo ali.~The river is very broad there.
136~Ela tem paixão pelo trabalho.~She has a passion for {her work|her job|the work}.
137~É um nome comum.~It is {an ordinary|a common} name.
138~Tivemos um problema inesperado.~We had an unexpected problem.
139~Luvas de borracha protegem as mãos.~Rubber gloves protect {your|the|our} hands.
140~A partida do trem é às oito.~{The train departure|The departure of the train} is at eight.
141~O livro estimula a imaginação.~The book stimulates {the imagination|imagination}.
142~Falta motivação ao time.~The team lacks motivation.
143~Este trabalho requer concentração.~This {work|job} {requires|needs} concentration.
144~Não consigo memorizar a senha.~I cannot memorize the password.
145~O preço é bastante bom.~The price is {fairly|quite|pretty} good.
`);
add("44",`
1~Meu antigo chefe ligou.~My {former|old|ex} boss called.
2~Ele vai herdar a casa.~He {is going to|will} inherit the house.
3~A paciência é um traço dele.~Patience is {a trait of his|one of his traits}.
4~Ela tem uma personalidade forte.~She has a strong personality.
5~Ele é um homem reservado.~He is a reserved man.~~@reserved
6~Ela é muito reservada.~She is very reserved.~~@reserved
7~Meu pai é reservado.~My father is reserved.~~@reserved
8~A piada foi hilária.~The joke was hilarious.
9~Ela conseguiu superar o medo.~She {was able to|managed to} overcome {her|the} fear.
10~Temos que superar este problema.~We have to overcome this problem.
11~É só uma conspiração.~It is {just|only} a conspiracy.
12~Ele acredita em toda teoria de conspiração.~He {believes|believes in} every conspiracy theory.
13~O refugiado pediu ajuda.~The refugee asked for help.
14~A família é de refugiados.~{The family are refugees|It is a family of refugees|They are a family of refugees}.
15~Isso está fora do escopo do projeto.~{That|This|It} is {beyond|outside|out of} the scope of the project.
16~Qual é o alcance da lei?~What is the {scope|reach} of the law?
17~Não tiveram misericórdia.~They had no mercy.
18~Precisamos de oxigênio para viver.~We need oxygen to live.
19~O paciente está no oxigênio.~The patient is on oxygen.
20~Há pó em toda parte.~There is {powder|dust} everywhere.
21~Compre leite em pó.~Buy {milk powder|powdered milk}.
22~Ela respondeu com precisão.~She answered {with accuracy|accurately|with precision}.
23~A exatidão dos dados importa.~{The accuracy of the data|Data accuracy} {matters|is important}.
24~A festa atrai muita gente.~The party attracts many people.
25~Esta flor é artificial.~This flower is artificial.
26~Qual é o seu destino?~What is your destination?
27~Chegamos ao destino.~We arrived at {our|the} destination.
28~Acredito no destino.~I believe in {fate|destiny}.
29~Há sujeira no chão.~There is dirt on the floor.
30~Minhas unhas estão com terra.~{I have dirt under my nails|I have dirt under my fingernails|There is dirt under my nails}.
31~A cidade é muito diversa.~The city is very diverse.
32~O grupo é diversificado.~The group is {diverse|diversified}.
33~A diversidade é importante.~Diversity is important.
34~O país tem muita diversidade.~The country has a lot of diversity.
35~Preciso atualizar o computador.~I need to {upgrade|update} {my|the} computer.
36~A atualização é de graça.~The {upgrade|update} is free.
37~A cena é muito explícita.~The scene is very {graphic|explicit}.
38~Ela é designer gráfica.~She is a graphic designer.
39~A resposta chega na hora.~The {answer|response} {comes|arrives} instantly.
40~A invasão aconteceu à noite.~The invasion happened at night.
41~Houve uma invasão de formigas.~There was {an ant invasion|an invasion of ants}.
42~A aranha está na palma da minha mão.~The spider is in the palm of my hand.
43~Ele leu a palma da minha mão.~{He read my palm|He read the palm of my hand}.
44~O ladrão subiu no poste.~The thief climbed the pole.
45~O Polo Norte é muito frio.~The North Pole is very cold.
46~Meu pai construiu um barracão.~My father built a shed.
47~Fizemos um cruzeiro.~We {went on|took} a cruise.
48~O cruzeiro dura uma semana.~The cruise {lasts|lasts for} {a|one} week.
49~Podemos modificar o plano.~We can modify the plan.
50~Ele quer modificar o carro.~He wants to modify {his|the} car.
51~Prefiro uma cor neutra.~I prefer a neutral color.
52~O país ficou neutro.~The country {remained|stayed|was} neutral.
53~Ela vem de uma família nobre.~She comes from a noble family.
54~A vaca é sagrada naquele país.~The cow is sacred in that country.
55~É um lugar sagrado.~It is a {sacred|holy} place.
56~O espião fugiu.~The spy {ran away|escaped|fled}.
57~Não espie os vizinhos.~Do not spy on the neighbors.
58~Posso fazer uma sugestão?~Can I make a suggestion?
59~Obrigado pela sugestão.~Thank you for the suggestion.
60~Este produto é tóxico.~This product is toxic.
61~É uma amizade tóxica.~It is a toxic friendship.
62~Não quero ser um peso para você.~I do not want to be a burden {to|for|on} you.
63~A dívida é um fardo.~{Debt|The debt} is a burden.
64~Foi um encontro casual.~It was a {casual|chance} meeting.
65~Falta disciplina a ele.~He lacks discipline.
66~A disciplina é importante.~Discipline is important.
67~Ele é o macho dominante.~He is the dominant male.
68~Nosso time foi dominante.~Our team was dominant.
69~A música é universalmente amada.~Music is universally loved.
70~É uma verdade universalmente aceita.~It is a universally accepted truth.
71~Meu avô trabalhou na agricultura.~My grandfather worked in agriculture.
72~A agricultura é importante no país.~Agriculture is important in the country.
73~Veja de outro ângulo.~{Look|See|Look at it|See it} from another angle.
74~O ângulo da foto é bom.~The angle of the picture is good.
75~O bispo visitou a igreja.~The bishop visited the church.
76~Mova o bispo.~Move the bishop.
77~Ele fica na defensiva.~He {gets defensive|is on the defensive|gets on the defensive|stays on the defensive}.
78~É uma jogada defensiva.~It is a defensive {move|play}.
79~Está cada vez mais caro.~{It is increasingly expensive|It is getting more and more expensive|It is more and more expensive|It is getting increasingly expensive}.
80~Ele está cada vez mais nervoso.~He is {increasingly|getting increasingly|more and more|getting more and more} nervous.
81~Ela é incrivelmente rápida.~She is incredibly fast.
82~A vista é incrivelmente bela.~The view is incredibly beautiful.
83~É uma ocasião especial.~It is a special occasion.
84~Ela usa o vestido nessa ocasião.~She wears the dress {for|on} {that|this} occasion.
85~Ele foi preso por posse de armas.~He was arrested for {possession of guns|possession of weapons|gun possession}.
86~É o meu bem mais importante.~It is my most important possession.
87~A roda gira rápido.~The wheel spins {fast|quickly}.
88~Ele fez a moeda girar.~He {made the coin spin|spun the coin}.
89~Este filme não é adequado para crianças.~This movie is not {suitable|appropriate} for kids.
90~A roupa é apropriada para a festa.~The outfit is {suitable|appropriate} for the party.
91~A água é vital.~Water is vital.
92~Seu apoio foi vital.~Your support was vital.
93~A moeda do país perdeu valor.~{The country's currency|The currency of the country} lost value.
94~Ela falou com emoção.~She spoke with emotion.
95~Não consigo esconder a emoção.~I cannot hide {my emotion|my emotions|the emotion}.
96~Há uma exposição de arte no museu.~There is an art {exhibition|exhibit} at the museum.
97~A exposição termina amanhã.~The {exhibition|exhibit} {ends|will end} tomorrow.
98~Ele é só um conhecido.~He is {just|only} an acquaintance.
99~Encontrei um conhecido na rua.~I {met|ran into|saw} an acquaintance in the street.
100~Meu cachorro é meu companheiro.~My dog is my companion.
101~Ela precisa de um companheiro de viagem.~She needs a {travel companion|traveling companion|travel partner}.
102~Ela é a minha alma gêmea.~She is my {soulmate|soul mate}.
103~Ele achou a alma gêmea.~He found his {soulmate|soul mate}.
104~Ele gosta de paquerar.~He likes to flirt.
105~Não paquere a minha irmã.~Do not flirt with my sister.
106~A separação deles foi difícil.~Their {breakup|break up|separation} was hard.
107~Ela chorou depois do término.~She cried after the {breakup|break up}.
108~O noivado durou um ano.~The engagement lasted {a|one} year.
109~Vamos festejar o noivado deles.~{We are going to|We will|Let's} celebrate their engagement.
110~Ele teve uma boa criação.~He had a good upbringing.
111~A criação dela foi rígida.~Her upbringing was strict.
112~A adolescência pode ser difícil.~Adolescence can be hard.
113~Passei a adolescência no interior.~I spent {my|the} adolescence in the {country|countryside}.
114~A vida adulta é cheia de contas.~{Adulthood|Adult life} {has a lot of bills|is full of bills}.
115~Ele chegou à vida adulta.~He reached {adulthood|adult life}.
116~A babá cuida das crianças.~The {babysitter|nanny} looks after the kids.
117~Precisamos de uma babá hoje.~We need a {babysitter|nanny} today.
118~Ela é a responsável legal dele.~She is his {guardian|legal guardian}.
119~O cachorro é o guardião da casa.~The dog is the guardian of the house.
120~A adoção levou dois anos.~The adoption took two years.
121~A adoção de um cão é linda.~{The adoption of a dog|Adopting a dog} is {beautiful|a beautiful thing}.
122~Ele é o herdeiro da fazenda.~He is the heir {to|of} the farm.
123~Ela é a única herdeira.~She is the {only|sole} {heir|heiress}.
124~Ele recebeu uma herança.~He got an inheritance.
125~A herança causou brigas.~The inheritance {led to|caused} fights.
126~Obrigado pela hospitalidade.~Thank you for your hospitality.
127~A hospitalidade do povo é famosa.~{The hospitality of the people|The people's hospitality} is famous.
128~Fizemos uma festa de despedida.~We {had|threw} a farewell party.
129~Foi um adeus triste.~It was a sad {farewell|goodbye}.
130~A reunião de família foi ótima.~The family reunion was great.
131~O reencontro foi emocionante.~The reunion was {emotional|very emotional|moving|exciting}.
132~Ele é confiável.~He is {trustworthy|reliable}.
133~Preciso de alguém digno de confiança.~I need someone {trustworthy|reliable|I can trust}.
134~A lealdade dele é rara.~His loyalty is rare.
135~Valorizo a lealdade.~I value loyalty.
136~A traição dele doeu muito.~His betrayal hurt a lot.
137~Foi uma traição de confiança.~It was a betrayal of trust.
138~Ela sente inveja da irmã.~{She feels jealousy toward her sister|She is jealous of her sister|She feels envy toward her sister|She envies her sister}.
139~Quero mostrar minha gratidão.~I want to show my gratitude.
140~Sinto muita gratidão.~I feel {a lot of|much} gratitude.
141~Ele tratou o animal com compaixão.~He treated the animal with compassion.
142~A compaixão é uma virtude.~Compassion is {a good trait|a virtue}.
143~A empatia ajuda nas relações.~Empathy {helps in|helps with|helps} relationships.
144~Falta empatia a ele.~He lacks empathy.
145~Ela pediu perdão.~She asked for forgiveness.
146~O perdão leva tempo.~Forgiveness takes time.
147~Ele é calmo e reservado.~He is calm and reserved.~~@reserved
148~Seja reservado com essa informação.~Be reserved {about|with} {that|this} information.~~@reserved
149~Ele é um homem sério e reservado.~He is a {serious, reserved|serious and reserved} man.~~@reserved
150~Sou otimista sobre o futuro.~I am optimistic about the future.
151~A história dele é hilária.~His story is hilarious.
152~Ela pediu misericórdia.~She asked for mercy.
153~Cada um faz o próprio destino.~{Everyone|Each person|Each one} makes {their|his} own {fate|destiny}.
154~A mensagem chega instantaneamente.~The message {arrives|gets there} instantly.
155~O barracão está cheio de lenha.~The shed is full of {wood|firewood}.
156~Ele tem um coração nobre.~He has a noble heart.
157~É um jantar casual.~It is a casual dinner.
158~O ciúme dele é um problema.~His jealousy is a problem.
159~A libra é uma moeda cara.~The pound is an expensive currency.
`);
add("19",`
108~Este celular custa os olhos da cara.~This phone costs an arm and a leg.
`);
add("45",`
1~Vai custar uma fortuna.~It {is going to|will} {cost an arm and a leg|cost a fortune}.
2~Não conte o segredo!~{Do not spill the beans|Do not tell the secret}!
3~Quem vai dar com a língua nos dentes?~Who will spill the beans?
4~Ele sempre dá com a língua nos dentes.~He always spills the beans.
5~Contei uma piada para quebrar o gelo.~I {told|made} a joke to break the ice.
6~É difícil quebrar o gelo numa reunião.~It is hard to break the ice {at|in} a meeting.
7~Vamos encarar e terminar logo.~Let's bite the bullet and {finish it|finish it soon|get it over with}.
8~Tive que engolir o sapo e pedir desculpa.~I had to bite the bullet and {say sorry|apologize}.
9~Ele gosta de dar voltas antes de falar.~He likes to beat around the bush.
10~Você está tentando me zoar?~Are you trying to pull my leg?
11~Não me venha com brincadeira.~{Do not pull my leg|Stop pulling my leg}.
12~Ele gosta de pregar peças em mim.~He likes to {pull my leg|play tricks on me|play pranks on me}.
13~Acho que ele vai amarelar.~I think he {is going to|will} get cold feet.
14~Ela sempre vai fazer além do esperado.~She will always go the extra mile.
15~Temos que dar o máximo.~We have to {go the extra mile|do our best|give it our all}.
16~Ele vai se esforçar além da conta por nós.~He will go the extra mile for us.
17~Pense duas vezes antes de falar.~Think twice before {you speak|speaking}.
18~Fui vítima de uma fraude.~I was {a victim|the victim} of {fraud|a fraud}.
19~A polícia investiga a fraude.~The police {are looking into|are investigating|investigate} the fraud.
20~Fui ao funeral do meu tio.~I went to my uncle's funeral.
21~O enterro é amanhã.~The funeral is tomorrow.
22~É um interesse genuíno.~It is a genuine interest.
23~O diamante é verdadeiro.~The diamond is {genuine|real}.
24~O anzol está preso.~The hook is stuck.
25~Meu avô era caçador.~My grandfather was a hunter.
26~O caçador viu um veado.~The hunter saw a deer.
27~Ele é um imigrante italiano.~He is an Italian immigrant.
28~Muitos imigrantes chegaram aqui.~Many immigrants arrived here.
29~Ele deixou um grande legado.~He left a {great|big} legacy.
30~O legado dele continua.~His legacy {remains|continues|lives on|goes on}.
31~Ele é apenas um menino.~He is {merely|just|only} a boy.
32~Foi meramente um erro.~{It was merely a mistake|It was just a mistake|It was only a mistake|It was a mere mistake}.
33~Comprei um monitor novo.~I bought a new monitor.
34~Os médicos vão monitorar o paciente.~The doctors {will|are going to} monitor the patient.
35~O prisioneiro escapou.~The prisoner {ran away|escaped|got away}.
36~Ele foi um preso político.~He was a political prisoner.
37~Ela estuda programação.~She studies programming.
38~Gosto de programação.~I like programming.
39~Qual é a proporção de alunos e professores?~What is {the ratio of students to teachers|the ratio between students and teachers|the student-teacher ratio|the proportion of students to teachers}?
40~A proporção é de dois para um.~The {ratio|proportion} is two to one.
41~Ficamos num resort.~We stayed {at|in} a resort.
42~O resort fica na praia.~The resort is {on|at|by} the beach.
43~Dê a ré com cuidado.~{Put the car in reverse carefully|Reverse carefully|Back up carefully|Carefully put the car in reverse|Carefully back up}.
44~Ele inverteu a ordem.~He {reversed|inverted} the order.
45~O filme é assustador.~The movie is {scary|frightening}.
46~Que barulho assustador!~What a scary noise!
47~A bruxa fez um feitiço.~The witch {cast|did} a spell.
48~A sobrevivência é difícil aqui.~Survival is hard here.
49~É um curso de sobrevivência.~It is a survival course.
50~O cavaleiro tem uma espada.~The knight has a sword.
51~Foi uma grande conquista.~It was a {great|big} achievement.
52~Estou orgulhoso das suas conquistas.~I am proud of your achievements.
53~É um relatório completo.~It is a {comprehensive|complete|full} report.
54~O curso é muito abrangente.~The course is very comprehensive.
55~Precisamos do seu consentimento.~We need your consent.
56~Ele não consentiu.~He did not {give consent|consent|give his consent}.
57~A destruição foi enorme.~The destruction was {huge|enormous}.
58~A guerra trouxe destruição.~{War|The war} brought destruction.
59~Ela tem um talento extraordinário.~She has an extraordinary talent.
60~Foi um dia extraordinário.~It was an extraordinary day.
61~Qual é a frequência do rádio?~What is the radio frequency?
62~A frequência de chuvas mudou.~The frequency of {rain|rainfall|the rains} {has changed|changed}.
63~Este gene passa de pai para filho.~This gene {passes|is passed|is passed down|passes down} from father to son.
64~Os cientistas estudam o gene.~{Scientists|The scientists} study the gene.
65~Ele buscava a glória.~He {was looking for|was seeking|sought|was searching for|looked for} glory.
66~Foi um momento de glória.~It was a moment of glory.
67~A sede da empresa fica em Londres.~{The company headquarters|The company's headquarters|The headquarters of the company} {is|are} in London.
68~Trabalho na sede.~I work {at|in} {headquarters|the headquarters}.
69~É a herança cultural do povo.~It is the cultural heritage of the people.
70~A cidade é patrimônio histórico.~The city is {a historic heritage site|a historical heritage site|a heritage site}.
71~Ela mostrou muita iniciativa.~She showed a lot of initiative.
72~A iniciativa foi dele.~{The initiative was his|It was his initiative}.
73~A paisagem é linda.~The landscape is beautiful.
74~Pintei uma paisagem.~I painted a landscape.
75~Não vejo lógica nisso.~{I see no logic in that|I see no logic in this|I do not see any logic in that|I do not see any logic in this|I do not see logic in that}.
76~A lógica dele é clara.~His logic is clear.
77~Esta é a minha residência.~This is my residence.
78~São mais ou menos dez horas.~It is {roughly|about|around} ten.
79~Ele escreveu o roteiro do filme.~He wrote {the script for the movie|the script of the movie|the movie script|the movie's script}.
80~O roteiro é ótimo.~The script is great.
81~O embaixador visitou a escola.~The ambassador visited the school.
82~Ela é embaixadora do Brasil.~She is {the Brazilian ambassador|the ambassador of Brazil|Brazil's ambassador|the ambassador from Brazil}.
83~Ela cozinhou peito de frango.~She cooked {chicken breast|a chicken breast}.
84~O bebê mamou no seio da mãe.~The baby {fed|nursed|suckled} at {his|her|its|the} mother's breast.
85~Ela estuda química.~She studies chemistry.
86~A química entre eles é ótima.~The chemistry between them is great.
87~O consumo de energia subiu.~{Power|Energy} consumption {went up|has gone up|rose|increased}.
88~Temos que reduzir o consumo.~We have to reduce {consumption|the consumption}.
89~A camisa é de algodão.~The shirt is {cotton|made of cotton|made from cotton}.
90~O algodão é macio.~Cotton is soft.
91~Há uma exceção à regra.~There is an exception to the rule.
92~Todos vieram, sem exceção.~Everyone came, without exception.
93~É um restaurante chique.~It is a {fancy|chic|posh} restaurant.
94~Você quer um sorvete?~{Do you fancy an ice cream|Do you want an ice cream|Do you want ice cream|Would you like an ice cream|Would you like some ice cream}?
95~Tive uma boa impressão dele.~I had a good impression of him.
96~A primeira impressão conta.~{The first impression counts|First impressions count|The first impression matters|First impressions matter}.
97~Precisamos da opinião de todos.~We need {everyone's input|everyone's opinion|the opinion of everyone|input from everyone}.
98~Ela mordeu o lábio.~She bit her lip.
99~Meu lábio está seco.~My lip is dry.
100~Não entendo a letra da música.~I do not understand {the lyrics|the song lyrics|the lyrics of the song|the lyrics to the song}.
101~O fabricante trocou o produto.~The manufacturer {replaced|exchanged} the product.
102~É um fabricante de carros.~It is a car manufacturer.
103~A pesquisa de opinião saiu hoje.~{The poll|The opinion poll} {came out|was released} today.
104~Fizemos uma enquete na turma.~We {did|took|ran|conducted} a poll in {the class|class|our class}.
105~A remoção do lixo é lenta.~{Trash removal|The trash removal|The removal of the trash|The removal of trash} is slow.
106~A retirada das tropas começou.~{The removal of the troops|The withdrawal of the troops|The troop withdrawal} {started|has started}.
107~A sequência dos fatos é clara.~The sequence of {events|the events|facts|the facts} is clear.
108~Fizemos uma limpeza completa.~We did a {thorough|complete|full|deep} cleaning.
109~Ele fez um exame minucioso.~He {did|performed|carried out} a thorough {exam|examination}.
110~A diferença é sutil.~The difference is subtle.
111~Ele deu um sinal sutil.~He gave a subtle {sign|signal}.
112~Foi um efeito profundo.~It was a {profound|deep} effect.
113~O livro teve uma influência profunda.~The book had a {profound|deep} influence.
114~Ele estava relutante em ir.~He was reluctant to go.
115~Ela parece relutante.~She {looks|seems} reluctant.
116~Estou ansioso para começar.~I am {eager|anxious|excited} to start.
117~Ele é um aluno com muita vontade de aprender.~{He is an eager student|He is a student eager to learn|He is a very eager student}.
118~Foi um ato proposital.~It was {a deliberate|an intentional} act.
119~A mentira foi intencional.~The lie was {deliberate|intentional}.
120~A resposta foi ambígua.~The answer was ambiguous.
121~A frase é ambígua.~The sentence is ambiguous.
122~O texto está coerente.~The text is coherent.
123~Ele não disse nada coerente.~{He said nothing coherent|He did not say anything coherent}.
124~O plano é viável.~The plan is {feasible|viable}.
125~Isso não é viável.~{That|This} is not {feasible|viable}.
126~A história é plausível.~The story is plausible.
127~Essa desculpa não é plausível.~{That|This} excuse is not plausible.
128~Esta palavra é redundante.~This word is redundant.
129~A informação é redundante.~The information is redundant.
130~A máquina é muito robusta.~The machine is very robust.
131~O sistema é robusto.~The system is robust.
132~O horário é muito rígido.~The schedule is very {rigid|strict}.
133~Ele tem ideias rígidas.~He has rigid ideas.
134~A resposta foi vaga.~The answer was vague.
135~Tenho uma lembrança vaga.~I have a vague memory.
136~Tive um sonho muito vívido.~I had a very vivid dream.
137~As cores são vivas.~The colors are {vivid|bright}.
138~A água é escassa aqui.~Water is scarce here.
139~Os empregos estão escassos.~Jobs are scarce.
140~A comida é abundante.~{Food|The food} is {abundant|plentiful}.
141~Há frutas em abundância.~{Fruit is abundant|There is abundant fruit|There is an abundance of fruit|There is fruit in abundance}.
142~Este móvel é versátil.~This {piece of furniture|furniture} is versatile.
143~O trabalho é muito tedioso.~The {work|job} is very tedious.
144~Que reunião maçante!~What a {tedious|boring|dull} meeting!
145~Há um cheiro esquisito.~There is a {peculiar|strange} smell.
146~Ele tem um jeito peculiar.~He has {a peculiar way about him|a peculiar manner|a peculiar way}.
147~Todo esporte tem um perigo inerente.~Every sport has an inherent danger.
148~Ele deu ordens explícitas.~He gave explicit orders.
149~Foi muito explícito.~{It|He} was very explicit.
150~Há uma crítica implícita nisso.~{There is an implicit criticism|There is implicit criticism} in {that|this|it}.
151~O acordo era implícito.~The agreement was implicit.
152~A decisão parece arbitrária.~The decision {seems|looks} arbitrary.
153~É uma regra arbitrária.~It is an arbitrary rule.
154~O celular ficou obsoleto.~The phone became obsolete.
155~Essa tecnologia é obsoleta.~{That|This} technology is obsolete.
156~Não fique dando voltas, diga a verdade.~{Do not beat around the bush, tell me the truth|Don't beat around the bush, tell me the truth|Stop beating around the bush and tell me the truth}.
157~Ela começou a amarelar antes do casamento.~She started to get cold feet before the wedding.
158~O nome dele me lembra alguma coisa.~His name rings a bell.
159~O peixe mordeu o anzol.~The fish bit the hook.
160~Ela sabe soletrar qualquer palavra.~She can spell any word.
161~A residência do presidente é grande.~{The president's residence|The residence of the president} is big.
162~Há cerca de vinte pessoas.~There are {roughly|about|around|approximately} twenty people.
163~Sua contribuição é boa.~Your input is good.
164~A sequência do código está errada.~The code sequence is wrong.
165~Sou uma pessoa versátil.~I am a versatile person.
166~Esse problema é inerente ao sistema.~{That|This} problem is inherent {in|to} the system.
`);
add("46",`
1~Qual é o seu ponto de vista?~What is your {viewpoint|point of view}?
2~Faça um resumo do texto.~{Write|Do|Make} a summary of the text.
3~Ele é o meu adversário.~He is my {opponent|adversary}.
4~Não consigo refutar o argumento.~I cannot refute the argument.
5~No geral, foi um bom ano.~Overall, it was a good year.~~@overall
6~O resultado geral foi bom.~The overall result was good.~~@overall
7~Além disso, é caro.~{Furthermore|Moreover|Besides|In addition|Also}, it is expensive.
8~Em última análise, ele decide.~{Ultimately, he decides|He ultimately decides|In the end, he decides|In the final analysis, he decides}.
9~A desigualdade é um problema.~Inequality is a problem.
10~Muitos vivem na pobreza.~{Many people|Many} live in poverty.
11~Jogo tênis aos sábados.~I play tennis on Saturdays.
12~O tênis é o melhor esporte dela.~Tennis is her best sport.
13~O terrorista foi preso.~The terrorist was {caught|arrested}.
14~A polícia parou o terrorista.~The police stopped the terrorist.
15~Os produtos agrícolas são baratos.~Agricultural products are cheap.
16~O touro correu atrás dele.~The bull {ran after|chased} him.
17~Há um touro no campo.~There is a bull in the field.
18~Obrigado pela sua contribuição.~Thank you for your contribution.
19~Cada contribuição conta.~Every contribution counts.
20~Quero contribuir com o grupo.~I want to contribute to the group.
21~Ele vai contribuir com dinheiro.~He {is going to|will} contribute money.
22~Ele faz tudo com facilidade.~He does everything {with ease|easily}.
23~O remédio alivia a dor.~The medicine {eases|relieves} the pain.
24~A fama chegou cedo.~Fame came early.
25~Ele não quer fama.~He does not want fame.
26~O vento pode gerar energia.~{Wind|The wind} can generate {power|energy}.
27~O plano vai gerar empregos.~The plan {will|is going to} generate jobs.
28~É uma doença genética.~It is a genetic {disease|disorder|illness}.
29~Os cientistas fizeram um teste genético.~The scientists {did|ran|performed|conducted|carried out} a genetic test.
30~Gosto de café instantâneo.~I like instant coffee.
31~Num instante, tudo mudou.~In an instant, everything changed.
32~A liberdade é um direito.~{Liberty|Freedom} is a right.
33~Eles lutaram pela liberdade.~They fought for {liberty|freedom}.
34~É uma doença progressiva.~It is a progressive disease.
35~Ela é muito progressista.~She is very progressive.
36~O castigo foi duro.~The punishment was {tough|hard|harsh|severe}.
37~A cidade cresceu rapidamente.~{The city rapidly got bigger|The city grew rapidly|The city rapidly grew|The city grew quickly|The city quickly grew|The city got bigger rapidly}.
38~A notícia se espalhou rapidamente.~{The story|The news} spread {rapidly|quickly}.
39~Há um balanço no jardim.~There is a swing in the garden.
40~Balance os braços.~Swing your arms.
41~O gato tem uma cauda longa.~The cat has a long tail.
42~Qual é o próximo evento?~What is the {upcoming|next} event?
43~As próximas férias são em julho.~{The upcoming vacation is|The next vacation is|The upcoming holidays are|The next holidays are} in July.
44~Meu avô é um veterano de guerra.~My grandfather is a war veteran.
45~Ele é um jogador veterano.~He is a veteran player.
46~A polícia está em alerta.~The police are on alert.
47~O show será na arena.~The show {will be|is going to be} {at|in} the arena.
48~A arena está cheia.~The arena is full.
49~Leia a primeira coluna.~Read the first column.
50~A coluna do prédio está rachada.~{The building column|The building's column|The column of the building} {has a crack|is cracked}.
51~Recebi uma indenização.~I got compensation.
52~A compensação foi justa.~The compensation was fair.
53~A composição da música é linda.~{The composition of the song|The composition of the music|The song's composition} is beautiful.
54~Ele estuda a composição do solo.~He studies {the composition of the soil|the soil composition|the composition of the ground}.
55~A densidade da água é menor.~{The density of water|The density of the water|Water density} is {lower|smaller|less}.
56~A densidade de carros é alta.~{The density of cars|The car density|Car density} is high.
57~Tive dificuldade para dormir.~I had {difficulty|trouble} sleeping.
58~Qual é a maior dificuldade?~What is the {biggest|greatest} difficulty?
59~Ele ensina em escola primária.~He teaches {at|in} {an elementary school|elementary school|a primary school|primary school}.
60~É uma questão elementar.~It is an elementary question.
61~É um grupo étnico pequeno.~It is a small ethnic group.
62~A comida étnica é popular.~Ethnic food is popular.
63~A frota de ônibus é nova.~{The bus fleet|The fleet of buses} is new.
64~Ele tem uma frota de táxis.~He has a fleet of taxis.
65~Ajudou muito.~{It|He|She|That} helped greatly.
66~Fiquei muito surpreso.~I was {greatly|very|so} surprised.
67~Preciso de orientação.~I need guidance.
68~A orientação do professor ajudou.~{The teacher's guidance|The guidance of the teacher|The guidance from the teacher} helped.
69~Qual é a sua intenção?~What is your intention?
70~É um problema mecânico.~It is a mechanical problem.
71~Ele tem um braço mecânico.~He has a mechanical arm.
72~Obrigado pela sua participação.~Thank you for your participation.
73~A gravidez dela é tranquila.~Her pregnancy is {calm|easy|smooth|going well|going smoothly}.
74~A gravidez dura nove meses.~Pregnancy lasts nine months.
75~O padre fez uma oração.~The priest said a prayer.
76~Ele é um médico proeminente.~He is a prominent doctor.
77~Ele tem ideias radicais.~He has radical ideas.
78~Moro numa área residencial.~I live in a residential area.
79~É um bairro residencial.~It is a residential {district|neighborhood|area}.
80~Há uma recompensa pelo cachorro.~There is a reward for the dog.
81~O trabalho vai te recompensar.~The {job|work} {will|is going to} reward you.
82~O satélite gira em torno da Terra.~The satellite {goes around|moves around} {the Earth|Earth}.
83~A imagem vem de um satélite.~The image comes from a satellite.
84~Caminhamos pela margem do lago.~We walked along {the shore of the lake|the lake shore|the lakeshore}.
85~Foi um aumento considerável.~It was a {substantial|considerable} {raise|increase}.
86~Ele pagou uma quantia substancial.~He paid a substantial amount.
87~A transmissão da doença é rápida.~The transmission of the disease is {fast|quick}.
88~A transmissão do carro quebrou.~{The car transmission|The car's transmission|The transmission of the car} broke.
89~Há uma armadilha na floresta.~There is a trap in the forest.
90~Vamos prender o rato.~{We are going to|We will|Let's} trap the {mouse|rat}.
91~O parque protege a vida selvagem.~The park protects wildlife.
92~A fauna do Brasil é rica.~{The wildlife of Brazil|Brazil's wildlife|Brazilian wildlife|The fauna of Brazil} is rich.
93~Meu cachorro é agressivo.~My dog is aggressive.
94~Não seja agressivo.~Do not be aggressive.
95~O motivo aparente é o dinheiro.~The apparent {cause|reason|motive} is money.
96~Era um problema aparente.~It was an apparent problem.
97~Ele está desesperado.~He is desperate.
98~Estou desesperada por um café.~I am desperate for a coffee.
99~Quero um retorno sobre o meu trabalho.~I want {feedback|some feedback} {on|about} my {work|job}.
100~O retorno foi bom.~The feedback was good.
101~Vão destinar dinheiro à escola.~They {will|are going to} allocate money {to|for} the school.
102~Precisamos alocar mais tempo.~We need to allocate more time.
103~As férias coincidem com o meu aniversário.~{The vacation coincides|The vacations coincide|The holidays coincide} with my birthday.
104~Nossos planos não coincidem.~Our plans do not coincide.
105~A lei obriga a usar cinto.~The law {compels|obliges|forces} {you|people} to {wear|use} a {seat belt|seatbelt}.
106~Nada vai me forçar a ir.~Nothing {will|is going to} {compel|force} me to go.
107~Ele admitiu a derrota.~He {conceded|admitted} defeat.
108~Tenho que admitir que você ganhou.~I {must|have to} {concede|admit} {that you|you} won.
109~O prefeito vai condenar o crime.~The mayor {will|is going to} condemn the crime.
110~Todos condenam a violência.~Everyone condemns violence.
111~Os fatos contradizem a história.~The facts contradict the story.
112~Não me contradiga.~Do not contradict me.
113~A música transmite alegria.~The {music|song} {conveys|transmits} {joy|happiness}.
114~É difícil transmitir a ideia.~It is hard to {convey|transmit} the idea.
115~Ele tentou me enganar.~He tried to {deceive|fool|trick} me.
116~Não se deixe enganar.~{Do not let anyone deceive you|Do not be deceived|Do not let yourself be deceived|Do not be fooled}.
117~A pintura retrata uma família.~The painting {depicts|portrays} a family.
118~O livro retrata a guerra.~The book {depicts|portrays} the war.
119~A guerra vai privar muitos de casa.~{War|The war} {will|is going to} deprive {many|many people} of {their homes|a home|home}.
120~A dor vai diminuir.~The pain {will|is going to} diminish.
121~O tempo não diminui o amor.~Time does not diminish love.
122~Descarte as cartas velhas.~{Discard|Throw away} the old letters.
123~Vou jogar fora essa ideia.~{I will discard|I am going to discard|I will throw away|I am going to throw away} {that|this} idea.
124~Muitos artistas apoiam a campanha.~Many artists {endorse|support|back} the campaign.
125~Não posso apoiar isso.~I cannot endorse that.
126~Não aguento mais essa dor.~I cannot {endure|stand|bear|take} {this|that} pain any more.
127~Tivemos que suportar o frio.~We had to {endure|bear|stand|put up with} the cold.
128~Você pode me esclarecer?~Can you enlighten me?
129~Este livro vai te esclarecer.~This book will enlighten you.
130~A chuva vai atrapalhar o jogo.~The rain {will|is going to} {hinder|disrupt|disturb} the game.
131~O medo pode dificultar o aprendizado.~{Fear can hinder learning|Fear can make learning difficult|Fear can make learning harder}.
132~Aquilo acendeu a discussão.~That {ignited|sparked} the {discussion|argument|debate}.
133~O remédio pode provocar sono.~The medicine can {induce sleep|cause sleep|cause drowsiness|make you sleepy}.
134~O que você deduz disso?~What do you {infer|deduce} from {that|this}?
135~Podemos inferir a resposta.~We can infer the answer.
136~O cheiro persiste na sala.~The smell {lingers|persists} in the room.
137~Não se demore muito.~{Do not linger too long|Do not take too long|Do not be too long}.
138~Não quero provocar uma briga.~I do not want to provoke a fight.
139~Ele gosta de provocar o irmão.~He likes to {provoke|tease} his brother.
140~Eles vão se reconciliar.~They {are going to|will} reconcile.
141~Ela quer reconciliar os pais.~She wants to reconcile her parents.
142~A ponte vai resistir à enchente.~The bridge {will|is going to} {withstand|resist} the flood.
143~Essas plantas aguentam o frio.~{These|Those} plants {can withstand|withstand|can endure|can stand|can take} the cold.
144~A fazenda produz bons frutos.~The farm {yields|produces} good {fruit|fruits}.
145~Ele não vai ceder.~He {will not|is not going to} {yield|give in|back down}.
146~Isso pode minar a confiança dele.~{That|This} can undermine his confidence.
147~As mentiras enfraquecem a relação.~{Lies|The lies} {undermine|weaken} the relationship.
148~O resultado geral é positivo.~The overall result is positive.~~@overall
149~No geral, a festa foi ótima.~Overall, the party was great.~~@overall
150~O preço geral subiu.~The overall price went up.~~@overall
151~No fim, ela vai decidir.~{She will ultimately decide|Ultimately, she will decide|In the end, she will decide|She will decide in the end|In the end, she is going to decide|She is going to decide in the end}.
152~Os métodos agrícolas mudaram.~Agricultural methods {have changed|changed}.
153~O cavalo balança a cauda.~The horse {swings|is swinging|swishes|is swishing|shakes|is shaking|wags|is wagging} {its|the} tail.
154~Fique alerta na estrada.~{Be|Stay} alert on the road.
155~Ele fez isso com boa intenção.~He did {it|this|that} with {good intentions|a good intention}.
156~Ele é um escritor de destaque.~He is {a prominent|a leading|a notable|an outstanding} writer.
157~Ela propôs uma solução radical.~She proposed a radical solution.
158~Havia conchas na praia.~There were {shells|seashells} on the {shore|beach}.
159~A doença pode privar a pessoa da visão.~{The disease|The illness} can deprive {a person|the person} of {sight|vision|their sight}.
160~O calor pode incendiar o papel.~{Heat|The heat} can {ignite|set fire to} {paper|the paper}.
161~O calor pode induzir o sono.~{Heat|The heat} can induce sleep.
162~Qual foi a punição dele?~What was his punishment?
`);
add("28",`
115~Essa energia é renovável.~{That|This} energy is renewable.
`);
add("19",`
109~O cachorro pode atacar o gato.~The dog {can|may|might|could} attack the cat.
`);
add("26",`
111~Qual é a capacidade do carro?~What is the capacity of the car?
`);
add("31",`
124~Você precisa defender o seu irmão.~You need to {stand up for|defend} your brother.
125~Não quero largar a escola.~I do not want to {drop out of|quit|leave} school.
`);
add("34",`
109~Não vá cair nessa.~Do not fall for {that|it|this}.
110~Ela quer se destacar.~She wants to stand out.
111~A lagarta vai virar borboleta.~The caterpillar {will|is going to} turn into a butterfly.
112~O incêndio pode acabar com a floresta.~The fire {can|could|may} {wipe out the forest|wipe the forest out}.
113~Ele nunca vai ceder.~{He will never|He is never going to} give in.
114~Você vai se destacar na turma.~You {will|are going to} stand out in {the class|class}.
`);
add("43",`
146~Essa roupa vai se destacar.~{That|This} outfit {will|is going to} stand out.
`);
add("40",`
126~O negócio pode não dar certo.~The deal {may|might|could|can} fall through.
127~Não deixe o plano dar errado.~Do not let the plan fall through.
128~Vou cumprir a sua ordem.~I {will|am going to} carry out your order.
129~Preciso elaborar um plano.~I need to draw up a plan.
130~Posso apontar um erro?~Can I point out {an error|a mistake}?
131~Vai dar tudo certo.~Everything {will|is going to} turn out {well|fine|all right|okay}.
132~Como vai ficar o bolo?~{How will the cake|How is the cake going to} turn out?
133~A festa vai ficar ótima.~The party {will|is going to} turn out great.
`);
add("45",`
167~Esse nome vai lembrar alguma coisa a você.~That name will ring a bell.
`);
add("9",`
182~A água é renovável e limpa.~{The water|Water} is renewable and clean.
`);
add("45",`
168~Alguém vai contar o segredo.~Someone {is going to|will} spill the beans.
`);
add("9",`
183~Este é um carro solar.~This is a {solar car|solar powered car|solar-powered car}.
`);
root.EnglishPractice=list;
})(globalThis);
