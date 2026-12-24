/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 11: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu fui ao parque ontem.|ir a = go to|I went to the park yesterday.
A|Ela veio sozinha.||She came alone.
A|Nós fizemos um bolo.||We {made|baked} a cake.
A|Ele me deu um livro.||He gave me a book.
A|O menino caiu na rua.||The boy fell {in|on} the street.
A|Eu esqueci o seu nome.||I forgot your name.
A|Eles pegaram o trem.|pegar o trem = take the train|They {took|caught|got} the train.
A|Minha tia trouxe sopa.||My aunt brought {|some} soup.
A|Eu me senti doente ontem.|sentir-se = feel|I felt {sick|ill} yesterday.
A|Nina disse alguma coisa.||Nina said something.
A|Todo mundo veio ao jantar.|ao = to|{Everybody|Everyone} came to {|the} dinner.
A|Eu recebi a sua mensagem.|receber = get|I {got|received} your message.
A|Ele colocou o peixe na mesa.||He put the fish on the table.
A|O trem saiu às seis.|sair, partir = leave|The train left at six {|o'clock}.
A|Nós conhecemos a esposa dele ontem.|pela primeira vez = meet|We met his wife yesterday.
A|Ela me contou a história.|contar = tell|She told me the story.
A|Eu tive uma ideia.||I had an idea.
A|As crianças querem sorvete.||The {kids|children} want {|some} ice cream.
A|Eu pensei em você.|pensar em = think about|I thought {about|of} you.
A|Theo saiu de casa cedo.|sair de casa = leave home|Theo left {home|the house} early.
B|Você foi à escola ontem?|ir à = go to|Did you go to school yesterday?
B|Ela não veio.||She did not come.
B|Eu não esqueci o bolo.||I did not forget the cake.
B|Quem trouxe o sorvete?||Who brought the ice cream?
B|O que ele disse?||What did he say?
B|Eles não pegaram o trem.|pegar o trem = take the train|They did not {take|catch|get} the train.
B|Você recebeu a minha mensagem?|receber = get|Did you {get|receive} my message?
B|Onde você colocou o peixe?||Where did you put the fish?
B|Nós não fizemos o jantar.|fazer = make|We did not {make|cook} {|the} dinner.
B|O bebê caiu?||Did the baby fall {|down}?
B|Por que todo mundo saiu?|sair, ir embora = leave|Why did {everybody|everyone} leave?
B|Ela não me contou.|contar = tell|She did not tell me.
B|Quem teve esta ideia?||Who had this idea?
B|Eu não me senti bem ontem.|sentir-se bem = feel well|I did not feel {well|good} yesterday.
B|Onde vocês se conheceram?|conhecer-se = meet|Where did you meet?
B|Você quer alguma coisa?||Do you want {something|anything}?
B|Ele não me deu a resposta.||He did not give me the answer.
B|O que você acha?|achar, pensar = think|What do you think?
B|Quem fez esta sopa?||Who made this soup?
B|Eu não disse isso.|isso = that|I did not say {that|it|this}.
C|Meu pai foi ao supermercado.|ir a = go to|My {father|dad} went to the supermarket.
C|O médico não recebeu a mensagem.|receber = get|The doctor did not {get|receive} the message.
C|Minha avó me deu um gato.||My {grandmother|grandma} gave me a cat.
C|Nós pegamos o trem para a cidade.|já aconteceu; pegar o trem = take the train|We {took|caught} the train to the city.
C|Você trouxe alguma coisa para mim?|para mim = for me|Did you bring {something|anything} for me?
C|Quem te contou isso?|contar = tell; isso = that|Who told you {that|this}?
C|Ela teve uma boa ideia.|boa = good|She had a good idea.
C|Eu conheci a minha esposa no trem.|pela primeira vez = meet; no trem = on the train|I met my wife on {the|a} train.
C|O livro caiu atrás do sofá.||The book fell behind the {sofa|couch}.
C|Todo mundo se sentiu feliz.|sentir-se = feel|{Everybody|Everyone} felt happy.
C|Theo esqueceu o bolo no ônibus.||Theo {forgot|left} the cake on the bus.
C|Onde eu coloquei o meu chapéu?||Where did I put my hat?
C|Esta sopa está deliciosa.||This soup is delicious.
C|Meu marido não come peixe.||My husband does not eat fish.
C|O sorvete caiu na minha camisa.|em cima = on|The ice cream fell on my shirt.
C|Vocês foram ao parque juntos?|ir a = go to|Did you go to the park together?
C|Eu saí do trabalho às cinco.|sair do trabalho = leave work|I left work at five {|o'clock}.
C|Ela pensou na mãe dela.|já aconteceu; pensar em = think about|She thought {about|of} her {mother|mom}.
C|A enfermeira veio hoje?||Did the nurse come today?
C|Sim, eu fui.|resposta curta para “Did you go?”|Yes, I did.
D|Nós fomos ao hospital ontem.|ir a = go to|We went to the hospital yesterday.
D|Quem colocou açúcar na sopa?||Who {put sugar in|added sugar to} the soup?
D|Meu trem chegou cedo.||My train arrived early.
D|Eu sempre esqueço o número da casa.||I always forget the {house number|number of the house}.
D|Eles não foram ao restaurante.|ir a = go to|They did not go to the restaurant.
D|O bolo está na cozinha.||The cake is in the kitchen.
D|Você pode me trazer água?||Can you bring me {|some} water?
D|Minha irmã está fazendo um bolo.||My sister is {making|baking} a cake.
D|O que você fez ontem?||What did you do yesterday?
D|Nós não temos sorvete.||We do not have {|any} ice cream.
D|Todo mundo gosta da minha sopa.||{Everybody|Everyone} likes my soup.
D|Por que ele foi embora?|ir embora = leave|Why did he {leave|go away}?
D|Eu conheci o seu professor ontem.|pela primeira vez = meet|I met your teacher yesterday.
D|A loja não tinha peixe.||The {store|shop} did not have {|any} fish.
D|O cavalo preto caiu.||The black horse fell {|down}.
D|Nina está pensando na prova.|pensar em = think about|Nina is thinking about the {test|exam}.
D|Eu te dei dois livros.||I gave you two books.
D|Esta foi uma boa ideia?|boa = good|Was this a good idea?
D|O motorista nos contou uma história.|contar = tell; nos = us|The driver told us a story.
D|Alguma coisa está errada.||Something is wrong.
E|Eu não peguei o seu casaco.|pegar, levar = take|I did not take your {coat|jacket}.
E|Você esqueceu alguma coisa?||Did you forget {something|anything}?
E|Meus pais vieram no domingo.||My parents came on Sunday.
E|Ela colocou o bebê na cama.||She put the baby {in the bed|in bed|on the bed|to bed}.
E|Onde você conheceu o Theo?|pela primeira vez = meet|Where did you meet Theo?
E|Eu não me sinto bem hoje.|sentir-se bem = feel well|I do not feel {well|good} today.
E|Nós fizemos peixe com arroz.|com = with|We {made|cooked} fish {with|and} rice.
E|O professor disse o meu nome.||The teacher said my name.
E|O trem da manhã é rápido.||The morning train is fast.
E|Ele não trouxe os livros.||He did not bring the books.
E|O que eles acham da ideia?|achar de = think about|What do they think {about|of} the idea?
E|Minha filha ganhou um cachorro.|ganhar, receber = get|My daughter got a dog.
E|Todo mundo saiu cedo.|sair, ir embora = leave|{Everybody|Everyone} left early.
E|Você me deu o número errado.||You gave me the wrong number.
E|Há uma mensagem para você.|para = for|There is a message for you.
E|Minha avó caiu ontem.||My {grandmother|grandma} fell {|down} yesterday.
E|Eu vou à escola todo dia.|todo dia = every day; ir à = go to|I go to school every day.
E|Rosa não quis bolo.||Rosa did not want {|any} cake.
E|Por que você pegou o meu livro?|pegar, levar = take|Why did you take my book?
E|Não, ela não veio.|resposta curta para “Did she come?”|No, she did not.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["go","ir","go to school",/\b(go|goes|went|going)\b/,"Passado: *went*. Ir para casa é *go home*, sem *to*."],
["come","vir","come here",/\b(come|comes|came|coming)\b/,"Passado: *came*."],
["get","receber, conseguir, pegar","get a message",/\b(get|gets|got|getting)\b/,"Passado: *got*. É uma das palavras mais usadas."],
["give","dar","give me a pen",/\b(give|gives|gave|giving)\b/,"Passado: *gave*."],
["make","fazer (criar)","make a cake",/\b(make|makes|made|making)\b/,"Passado: *made*. Fazer uma tarefa é *do*."],
["take","pegar, levar","take the train",/\b(take|takes|took|taking)\b/,"Passado: *took*."],
["bring","trazer","bring some water",/\b(bring|brings|brought|bringing)\b/,"Passado: *brought*, “brót”."],
["tell","contar, dizer a alguém","tell me a story",/\b(tell|tells|told|telling)\b/,"Passado: *told*. Vem com a pessoa: *tell **me***."],
["say","dizer","say something",/\b(say|says|said|saying)\b/,"Passado: *said*, “séd”."],
["think","pensar, achar","think about it",/\b(think|thinks|thought|thinking)\b/,"Passado: *thought*, “thót”."],
["leave","sair, ir embora","leave home early",/\b(leave|leaves|left|leaving)\b/,"Passado: *left*. *Left* também é esquerda."],
["meet","conhecer, encontrar","meet a friend",/\b(meet|meets|met|meeting)\b/,"Passado: *met*. Já conhecer alguém é *know*."],
["fall","cair","fall on the street",/\b(fall|falls|fell|falling)\b/,"Passado: *fell*."],
["feel","sentir-se","feel sick",/\b(feel|feels|felt|feeling)\b/,"Passado: *felt*. Sem *me*: *I feel sick*."],
["forget","esquecer","forget a name",/\b(forget|forgets|forgot|forgetting)\b/,"Passado: *forgot*."],
["put","colocar, pôr","put it on the table",/\b(put|puts|putting)\b/,"Passado: também *put*. Não muda."],
["cake","bolo","a chocolate cake",/\bcakes?\b/],
["soup","sopa","hot soup",/\bsoups?\b/],
["fish","peixe","fish and rice",/\bfish\b/,"No plural também é *fish*."],
["message","mensagem","send a message",/\bmessages?\b/],
["idea","ideia","a good idea",/\bideas?\b/,"Fale “ai-DÍ-a”."],
["train","trem","take the train",/\btrains?\b/],
["ice-cream","sorvete","chocolate ice cream",/\bice creams?\b/],
["something","alguma coisa","something new",/\bsomething\b/],
["everybody","todo mundo","everybody is here",/\beverybody\b/,"Conta como uma pessoa só: *everybody **is***."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu fui ao parque.” Qual você escolheria?",["I goed to the park.","I went to the park.","I was go to the park."],1,"*Go* não aceita *-ed*. Ele muda inteiro: *went*. Errar neste passo não conta."]}],
[{r:[["*I work. I worked.*","Eu trabalho. Eu trabalhei."],["*I go. I went.*","Eu vou. Eu fui."],["*She comes. She came.*","Ela vem. Ela veio."],["***Did** you **go**?*","Você foi?"]]},
 {q:["d1","Todas as ações ganham *-ed* no passado?",["Não, algumas têm forma própria","Sim"],0,"As mais usadas mudam do jeito delas, como “ir” e “fui” em português."]},
 {q:["d2","Em *Did you go?*, por que não é *went*?",["Porque *did* já mostra o passado","Porque é uma pergunta de hoje"],0,"O passado aparece uma vez só."]}],
[{t:"Estas são as que mais aparecem. Leia os pares em voz alta:"},
 {r:[["*go* → ***went***","*come* → ***came***"],["*give* → ***gave***","*make* → ***made***"],["*take* → ***took***","*bring* → ***brought***"],["*say* → ***said***","*tell* → ***told***"],["*get* → ***got***","*forget* → ***forgot***"],["*fall* → ***fell***","*feel* → ***felt***"],["*leave* → ***left***","*meet* → ***met***"],["*think* → ***thought***","*have* → ***had***"]]},
 {h:"Perguntar e dizer que não"},{t:"Entra *did*, e a ação volta à forma simples: *Did she **come**?* *She did not **come**.*"}],
[{r:[["*I didn’t go.*","Não *I didn’t went*.","Depois de *did*, sempre a forma simples."],["*Who came?*","Não *Who did come?*","Com “quem fez”, nada de *did*."],["*say* e *tell*","*He **said** something.* *He **told** me.*","Se a pessoa que ouve vem logo depois, é *tell*."],["*put*","Hoje *put*, ontem *put*.","Esta não muda."],["*What did you do?*","O que você fez?","Aqui há dois: *did* é o sinal do passado, *do* é “fazer”."]]}],
[],
[{r:[["Passado próprio","*went, came, got, gave, made, took*"],["Mais","*brought, thought, said, told, left, met, fell, felt*"],["Pergunta","*Did you go?*"],["Não","*I did not go.*"],["Quem?","*Who went?*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"tense",q:"“Ela veio ontem.” Complete:",f:"She ___ yesterday.",o:["comed","come","came"],a:2,why:"*Come* vira *came*."},
{p:"did",q:"“Você foi à escola?” Complete:",f:"Did you ___ to school?",o:["go","went","goed"],a:0,why:"Depois de *did*, a forma simples: *go*."},
{p:"did",q:"“Eles não trouxeram o bolo.” Complete:",f:"They did not ___ the cake.",o:["brought","bring","bringed"],a:1,why:"*Did not* já mostra o passado."},
{p:"w:tell",q:"“Ele me contou.” Complete:",f:"He ___ me.",o:["told","said","telled"],a:0,why:"A pessoa vem logo depois (*me*), então é *tell*, no passado *told*."},
{p:"tense",q:"“Eu esqueci a mensagem.” Complete:",f:"I ___ the message.",o:["forget","forgot","forgetted"],a:1,why:"*Forget* vira *forgot*."},
{p:"quest",q:"“Quem fez este bolo?” Qual está certa?",f:"",o:["Who did made this cake?","Who make this cake?","Who made this cake?"],a:2,why:"Com “quem fez”, não entra *did*: só *made*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
tense|Ele foi ao hotel.|ir a = go to|He went to the hotel.
tense|Minha mãe fez sopa.||My {mother|mom} made {|some} soup.
tense|Eu peguei o último trem.|último = last|I {took|caught|got} the last train.
tense|Eles me deram um computador.||They gave me a computer.
tense|Rosa trouxe flores.||Rosa brought {|some} flowers.
tense|A menina caiu no parque.||The girl fell in the park.
tense|Nós tivemos uma aula ontem.||We had a {class|lesson} yesterday.
did|Você contou ao seu pai?|contar a = tell|Did you tell your {father|dad}?
did|Ele não disse o preço.||He did not say the price.
did|O trem saiu?|sair, partir = leave|Did the train leave?
did|Nós não esquecemos você.||We did not forget you.
did|Ela não me deu o livro.||She did not give me the book.
did|Onde vocês colocaram as cadeiras?||Where did you put the chairs?
quest|Quem veio com você?|com = with|Who came with you?
quest|O que eles trouxeram?||What did they bring?
quest|Por que você saiu cedo?|sair, ir embora = leave|Why did you leave early?
prep|Nós fomos à loja.|ir a = go to|We went to the {store|shop}.
prep|Eu penso em você todo dia.|pensar em = think about; todo dia = every day|I think {about|of} you every day.
pron|Ela me contou uma história engraçada.||She told me a funny story.
pron|Eu dei o bolo para eles.|para eles = to them|I gave {the cake to them|them the cake}.
s3|Todo mundo gosta de sorvete.||{Everybody|Everyone} likes ice cream.
art|Eu tenho uma ideia.||I have an idea.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|tense|Eles vieram ontem.|They came yesterday.|They come yesterday.|They called yesterday.|*Came* é “kêim”. *Come* é “kâm”.
L|Eu fui ao supermercado.|ir a = go to|I went to the supermarket.#*Went to* junta os dois sons de *t*: “uêntu”.
L|O que ela disse?||What did she say?#*Did she* sai rápido: “ditchi”.
H|w:leave|Theo saiu às oito.|Theo left at eight.|Theo leaves at eight.|Theo laughed at eight.|*Left* é “léft”. *Laughed* é parecido, mas mais aberto: “léft” com a boca bem aberta.
L|Quem trouxe o peixe?||Who brought the fish?#*Brought* é “brót”: o *gh* não tem som.
L|Eu esqueci a sua mensagem.||I forgot your message.#*Forgot your* sai como “forgótchor”.
H|did|Nós não pegamos o trem.|We didn’t take the train.|We did take the train.|We don’t take the train.|Procure o “nt” no fim de *didn’t*.
L|Ela me deu uma ideia.||She gave me an idea.#*Me an idea* sai colado: “mienaidía”.
H|w:tell|Ele me contou tudo.|He told me everything.|He called me every day.|He told her everything.|*Told* é “tould”. *Called* é “cóld”.
L|Todo mundo veio juntos.|juntos = together|Everybody came together.#Em *everybody*, o *d* vira um “r” rápido: “évribóri”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Cake",art:"cakefall",news:[["birthday","aniversário"],["different","diferente"],["then","então, depois"]],
G:{for:["for","para"],left:["left","saiu; também esquerda"],last:["last","passado, último"]},
text:[
[["Yesterday was Alice’s birthday.","Ontem foi o aniversário da Alice."],["Laura made a big cake.","Laura fez um bolo grande."],["She put it on the table and went to the store.","Ela o colocou na mesa e foi à loja."]],
[["Hugo came to the house early.","Hugo veio à casa cedo."],["He took the cake to the garden.","Ele levou o bolo para o jardim."],["“This is a good idea,” he thought.","“Esta é uma boa ideia”, ele pensou."]],
[["But Toby ran to him, and Hugo fell.","Mas Toby correu até ele, e Hugo caiu."],["The cake fell too.","O bolo caiu também."],["Toby felt very happy!","Toby ficou muito feliz!"]],
[["Then everybody arrived.","Então todo mundo chegou."],["“I forgot the cake,” said Hugo.","“Eu esqueci o bolo”, disse Hugo."],["Alice saw the dog and laughed: “Toby told me something different!”","Alice viu o cachorro e riu: “O Toby me contou outra coisa!”"]]],
ask:[
{q:"Who made the cake?",pt:"Quem fez o bolo?",o:["Laura.","Alice.","Hugo."],p:"tense",why:"*Laura made a big cake.*"},
{q:"Where did Hugo take the cake?",pt:"Para onde Hugo levou o bolo?",o:["To the garden.","To the store.","To school."],p:"did",why:"*He took the cake to the garden.*"},
{q:"Did Hugo forget the cake?",pt:"Hugo esqueceu o bolo?",o:["No, it fell.","Yes, he did.","Yes, on the bus."],p:"did",why:"Hugo disse que esqueceu, mas *Hugo fell* e *the cake fell too*."}],
write:{q:"What did Laura make?",qpt:"O que Laura fez?",start:"She made",pt:"Ela fez um bolo grande.",nota:"",en:"{She|Laura} made a {big|large|birthday|big birthday|} cake."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c11",title:"O que aconteceu",sub:"went, came, did you go",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
