/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 17: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu gosto de trabalhar com madeira.|gostar, aqui = enjoy|I {{enjoy|like|love} working|like to work} with wood.
A|Ela se recusa a subir na escada.|recusar-se = refuse; subir em = climb|She refuses to {climb|climb up|go up|get on} the ladder.
A|Você se importa de segurar o balde?|importar-se = mind; segurar = hold|{Do|Would} you mind holding the bucket?
A|Ele se ofereceu para varrer o chão.|oferecer-se = offer|He {offered|volunteered} to sweep the floor.
A|Nós esperamos terminar o teto amanhã.|esperar, aqui = hope; teto = ceiling|We hope to finish the {ceiling|roof} tomorrow.
A|O meu tio sugeriu usar cola.||My uncle suggested {using|we use|that we use|that we should use} glue.
A|Ela continua procurando a tesoura.|continuar = keep|She {keeps {|on }looking for|is still looking for} the scissors.
A|Eu odeio varrer a poeira.|odiar = hate; varrer = sweep up|I hate {sweeping|to sweep} {|up }{|the }dust.
A|Eles esperam encontrar voluntários.|esperar, aqui = expect|They {expect|hope|are {expecting|hoping}} to find {volunteers|some volunteers}.
A|Eu prefiro usar tijolos.||I prefer {using|to use} bricks.
A|Meça a madeira antes de cortar.|medir = measure|Measure the wood before {cutting{| it}|you cut{| it}}.
A|Ela é boa em medir paredes.|boa em = good at|She is good at measuring walls.
A|Nós decidimos pintar o teto de azul.||We decided to paint the {ceiling|roof} blue.
A|Obrigado por trazer a vassoura.|obrigado = thank you|{Thank you|Thanks} for bringing the broom.
A|Não saia sem amarrar a corda.|amarrar = tie|Do not leave without tying the rope.
A|Eu não me importo de esperar.||I do not mind {waiting|having to wait}.
A|Ela aprendeu a usar o martelo com o avô.|com, aqui = from|She learned {|how }to use {the|a} hammer from her {grandfather|grandpa}.
A|Parem de brincar com os pregos!||Stop playing with the nails!
A|Trabalhar como voluntário é divertido.|comece com Working; divertido = fun|{Working as a volunteer|Volunteering|Being a volunteer} is fun.
A|Nós precisamos comprar pregos e cola.||We need to {buy|get} {|some }nails and glue.
B|Cuidado! A escada não é segura.|cuidado = be careful; segura = safe|{Be careful|Careful|Watch out}! The ladder is not safe.
B|Quem deixou a tesoura no chão?|deixar, aqui = leave|Who left the scissors on the floor?
B|O balde está cheio de poeira.|cheio de = full of|The bucket is {full of|filled with} dust.
B|Esta casa é feita de tijolos.||This house is {made|built} {of|with|from|out of} {bricks|brick}.
B|Eu odeio este barulho!|barulho = noise|I hate {this|that} noise!
B|Você prefere café ou chá?||Do you prefer coffee or tea?
B|Eles ofereceram ajuda, mas ela recusou.||They offered {help|to help}, but she {refused|said no}{| it}.
B|Quantos voluntários vocês esperam?|esperar, aqui = expect|How many volunteers {do you expect|are you expecting}?
B|A corda arrebentou.||The rope {broke|snapped}.
B|Onde está a vassoura?||Where is the broom?
B|Espero que sim.|esperar, aqui = hope|I hope so.
B|Aproveitem a festa!|aproveitar = enjoy|Enjoy the party!
B|Este martelo não é pesado.||This hammer is not heavy.
B|Guarde a tesoura na gaveta.|guardar, aqui = keep|{Keep|Put} the scissors in the drawer.
B|O que o médico sugeriu?||What did the doctor suggest?
B|Você já mediu o chão?||{Have you {measured the floor {|yet|already}|already measured the floor}|Did you {measure the floor {|yet|already}|already measure the floor}}?
B|Tem um buraco no teto.|buraco = hole|There is a hole in the {ceiling|roof}.
B|Não toque na cola!||Do not touch the glue!
B|As cadeiras são de madeira ou de plástico?|de, aqui = made of|Are the chairs {made of|} {wood|wooden} or plastic?
B|Ela se recusou a responder.|responder = answer|She refused to {answer|reply|respond}.
C|Os voluntários gostam de trabalhar aos sábados.|gostar, aqui = enjoy|{The volunteers|Volunteers} {{enjoy|like|love} working|like to work} on Saturdays.
C|Você se importa se eu abrir a janela?||{Do you mind if I open|Would you mind if I opened} the window?
C|Eu me ofereci para segurar a escada.|segurar = hold|I {offered|volunteered} to hold the ladder.
C|Nós esperamos vender a casa no verão.|esperar, aqui = hope|We {hope|are hoping} to sell the house in {the |}summer.
C|Ele sugeriu jogar os tijolos fora.|jogar fora = throw away|He suggested {throwing {the bricks away|away the bricks|out the bricks|the bricks out}|we throw the bricks away|that we throw the bricks away}.
C|O meu gato continua subindo na mesa.|continuar = keep; subir em = climb on|My cat keeps {|on }{climbing|getting|jumping} {on|onto|up on} the table.
C|Ela odeia carregar baldes de água.|carregar = carry|She hates {carrying|to carry} buckets of water.
C|Ninguém esperava encontrar uma corda lá.|esperar, aqui = expect|{Nobody|No one} {expected|was expecting} to find a rope there.
C|Eu prefiro ficar em casa hoje à noite.||I prefer {to stay|staying} {|at }home tonight.
C|Ele machucou a mão usando o martelo.|machucar = hurt|He {hurt|injured} his hand {|while }using {the|a} hammer.
C|Tire os pregos da madeira.|tirar = take … out|{Take the nails out of|Take out the nails from|Remove the nails from|Pull the nails out of} the wood.
C|Use a vassoura antes de pintar.||Use the broom before {painting|you paint}.
C|A poeira me faz tossir.|fazer, aqui = make; tossir = cough|{Dust|The dust} makes me cough.
C|Eu estou cansada de medir tudo duas vezes.|duas vezes = twice|I am tired of measuring everything {twice|two times}.
C|Você se lembrou de trancar a porta?|passado; trancar = lock|Did you remember to lock the door?
C|Eles terminaram de pintar às seis.|passado|They finished painting at six{| o'clock}.
C|Ela tem medo de cair da escada.|ter medo = be afraid; cair de = fall off|She is {afraid|scared} of falling {off|from|down} the ladder.
C|Nós evitamos dirigir à noite.|evitar = avoid|We avoid driving at night.
C|Ele prometeu consertar o telhado.||He promised to {fix|repair} the roof.
C|É impossível dormir com este barulho.|impossível = impossible; barulho = noise|{It is impossible to sleep|Sleeping is impossible} with {this|all this} noise.
D|Quando eu cheguei, eles já tinham pintado o teto.||When I {arrived|got {there|here}}, they had already painted the {ceiling|roof}.
D|Há quanto tempo você está segurando essa escada?|segurar = hold|How long have you been holding {that|this} ladder?
D|Ela disse que odiava poeira.||She said {that|} she hated dust.
D|O homem cujo martelo eu usei é meu vizinho.||The man whose hammer I used is my neighbor.
D|Se nós tivéssemos uma corda, sairíamos daqui.|sair daqui = get out of here|If we had a rope, we {would|could} {get out of|leave} here.
D|O chão foi lavado pelos voluntários.||The floor was {washed|cleaned} by {the|} volunteers.
D|Esta cola é mais forte que pregos.||This glue is stronger than nails.
D|Você não precisa trazer a sua própria tesoura.|não é necessário; própria = own|You do not {have|need} to bring your own scissors.
D|Eu estava varrendo a poeira quando o balde caiu.||I was sweeping {|up }the dust when the bucket fell{| over| down}.
D|Eles deveriam ter medido a madeira.||They should have measured the wood.
D|Quem sugeriu esta cor horrível?|horrível = horrible|Who suggested this {horrible|awful|terrible|ugly} color?
D|Eu odiava cozinhar.|antes, não mais|I used to hate {cooking|to cook}.
D|Esta é a casa de tijolos mais antiga da rua.||This is the oldest brick house {on|in} the street.
D|Talvez ela não se importe.|comece com She; talvez = might|She {might|may} not {mind|care}.
D|A vassoura está atrás da porta.||The broom is behind the door.
D|Você já se recusou a pagar uma conta?|alguma vez na vida; conta = bill|Have you ever refused to pay a bill?
D|Eu vou oferecer um café para eles.|decidi agora|I will offer {them {a|some|} coffee|{a|some|} coffee to them}.
D|Ele perguntou se nós estávamos gostando da festa.|gostar, aqui = enjoy|He asked {|us }{if|whether} we were {enjoying|liking} the party.
D|Espero que você melhore logo!|esperar, aqui = hope; melhorar = get better|I hope {that|} you {get|feel|will get|are} better soon!
D|Qual lugar você prefere, a praia ou a montanha?||Which place do you prefer, the beach or the {mountains|mountain}?
E|Nós não esperávamos tanta gente.|esperar, aqui = expect; tanta gente = so many people|We {did not expect|were not expecting} so many people.
E|Continue andando até a ponte.|até, aqui = to|{Keep {|on }walking|Continue walking|Continue to walk} {to|until|until you {reach|get to}|as far as} the bridge.
E|Obrigada por me avisar.|avisar, aqui = let … know|{Thank you|Thanks} for {letting me know|telling me|warning me}.
E|Ele foi embora sem dizer tchau.|ir embora = leave; tchau = goodbye|He {left|went away} without saying {goodbye|bye}.
E|Eu quero aprender a nadar.||I want to learn {|how }to swim.
E|Ela é muito boa em contar histórias.||She is {very|really} good at telling stories.
E|Nadar neste rio é perigoso.|comece com Swimming; perigoso = dangerous|{Swimming in this river is dangerous|It is dangerous to swim in this river}.
E|Nós estamos pensando em mudar de casa.|mudar de casa = move|We are thinking {about|of} moving{| house| to a new house}.
E|O bebê não para de chorar.|parar = stop|The baby {will not|does not} stop crying.
E|Você esqueceu de comprar leite de novo!||You forgot to {buy|get} milk again!
E|Que tal comer fora hoje?|que tal = how about; comer fora = eat out|{How|What} about {eating out|having dinner out|going out for dinner|dining out} {today|tonight|this evening}?
E|Eu escovo os dentes antes de ir para a cama.|escovar = brush|I brush my teeth before {going|I go} to bed.
E|Eles conseguiram abrir a porta.|conseguir, aqui = manage|They {managed|were able} to open the door.
E|Ela passou a manhã limpando a cozinha.|passar = spend|She spent the morning cleaning the kitchen.
E|Eu mal posso esperar para te ver!|mal posso esperar = can't wait|I can not wait to see you!
E|Vocês concordaram em dividir a conta?|concordar = agree; dividir a conta = split the bill|Did you agree to {split|share} the bill?
E|Fumar não é permitido aqui.|permitir = allow|{Smoking is not {allowed|permitted}|You are not allowed to smoke|It is not allowed to smoke} here.
E|Ela fingiu não me ver.|fingir = pretend|She pretended {not to see me|she did not see me|that she did not see me|not to have seen me}.
E|Depois de almoçar, eu durmo vinte minutos.|almoçar = have lunch|{After {having lunch|eating lunch|lunch|I have lunch|I eat lunch}, I {sleep {for |}|nap for |take a nap for }twenty minutes|I {sleep {for |}|nap for |take a nap for }twenty minutes after {lunch|having lunch|I have lunch}|I take a twenty-minute nap after lunch}.
E|Nós adoramos morar perto do mar.|adorar = love; mar = sea|We love {living|to live} {near|close to|by} the {sea|ocean|beach}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["enjoy","gostar de, aproveitar","enjoy the weekend",/\benjoy(s|ed|ing)?\b/,"Depois dele, a ação leva *-ing*: *I enjoy cooking*."],
["mind","importar-se","I don’t mind",/\bmind(s|ed|ing)?\b/,"Aparece em perguntas e em frases com *not*: *Do you mind waiting?*"],
["suggest","sugerir","suggest a movie",/\bsuggest(s|ed|ing)?\b/,"Não se diz *suggest me*. É *suggest a movie to me*."],
["refuse","recusar, recusar-se","refuse to pay",/\brefus(e|es|ed|ing)\b/],
["offer","oferecer, oferecer-se","offer to help",/\boffer(s|ed|ing)?\b/],
["expect","esperar, contar com","expect good news",/\bexpect(s|ed|ing)?\b/,"É achar que vai acontecer. Esperar o ônibus é *wait for*."],
["prefer","preferir","prefer tea to coffee",/\bprefer(s|red|ring)?\b/],
["hope","esperar, ter esperança","I hope so",/\bhop(e|es|ed|ing)\b/,"É querer que aconteça. *Expect* é contar com aquilo."],
["keep","continuar, guardar","keep trying",/\b(keep|keeps|kept|keeping)\b/,"*Keep* + *-ing* é continuar fazendo: *keep walking*."],
["hate","odiar","hate getting up early",/\bhat(e|es|ed|ing)\b/],
["ladder","escada de mão","climb a ladder",/\bladders?\b/,"A escada de casa, com degraus fixos, é *stairs*."],
["hammer","martelo","a heavy hammer",/\bhammers?\b/],
["nail","prego, unha","a box of nails",/\bnails?\b/],
["floor","chão, andar","sweep the floor",/\bfloors?\b/,"É o chão de dentro. O chão da rua é *ground*."],
["ceiling","teto","a high ceiling",/\bceilings?\b/,"*Ceiling* é o teto visto de dentro. O telhado é *roof*."],
["brick","tijolo","a brick wall",/\bbricks?\b/],
["wood","madeira","a piece of wood",/\bwood(en)?\b/],
["glue","cola","strong glue",/\bglue\b/],
["bucket","balde","a bucket of water",/\bbuckets?\b/],
["rope","corda","a long rope",/\bropes?\b/],
["dust","poeira, pó","full of dust",/\bdust\b/],
["broom","vassoura","a new broom",/\bbrooms?\b/],
["measure","medir","measure the wall",/\bmeasur(e|es|ed|ing)\b/],
["volunteer","voluntário, voluntária","work as a volunteer",/\bvolunteer(s|ed|ing)?\b/],
["scissors","tesoura","a pair of scissors",/\bscissors\b/,"É sempre plural: *The scissors are here*. O *c* não tem som: “sízors”."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu gosto de cozinhar, mas quero descansar.” Como você diria?",["I enjoy to cook, but I want resting.","I enjoy cooking, but I want to rest.","I enjoy cook, but I want rest."],1,"Cada verbo pede um final para a ação seguinte. Errar neste passo não conta."]}],
[{r:[["*I **enjoy cooking**.*","*Enjoy* pede *-ing*."],["*I **want to cook**.*","*Want* pede *to*."],["*I am good **at cooking**.*","Depois de *at*, *-ing*."]]},
 {q:["d1","Em português, a ação muda de forma nas três frases?",["Sim","Não, é sempre “cozinhar”"],1,"Por isso dá trabalho: aqui o português usa uma forma só, e o inglês usa duas."]},
 {q:["d2","Quem decide se é *to cook* ou *cooking*?",["O verbo ou a palavrinha que vem antes","A ação, no caso *cook*"],0,"Então aprenda em par: *enjoy doing*, *want to do*."]}],
[{t:"Quando uma ação vem depois de outra, quem manda é a palavra **de antes**."},
 {h:"Pedem -ing"},{r:[["gostar, importar-se, continuar, sugerir","*enjoy, mind, keep, suggest* + ***doing***"],["terminar, evitar, parar de","*finish, avoid, stop* + ***doing***"],["antes de, sem, por, bom em","*before, without, for, good at* + ***doing***"]]},
 {h:"Pedem to"},{r:[["querer, esperar, decidir, prometer","*want, hope, expect, decide, promise* + ***to do***"],["recusar-se, oferecer-se, aprender","*refuse, offer, learn* + ***to do***"]]},
 {h:"Aceitam os dois"},{r:[["adorar, odiar, preferir, começar","*love, hate, prefer, start* + *doing* ou *to do*"]]},
 {t:"Quando a ação é o assunto da frase, ela leva *-ing*: ***Smoking** is not allowed*."}],
[{r:[["*I enjoy **working** here.*","Não *I enjoy to work here*.","*Enjoy* só aceita *-ing*."],["*She left **without saying** goodbye.*","Não *without say* nem *without to say*.","Depois de *without, before, for, at*, use *-ing*."],["*He refused **to help**.*","Não *He refused helping*.","*Refuse, offer, hope* e *expect* pedem *to*."],["*I stopped **smoking**.*","Não *I stopped to smoke*, se você parou.","*Stopped to smoke* é parar para fumar."]]}],
[],
[{r:[["enjoy, mind, keep, suggest, finish, avoid, stop","*-ing*"],["want, hope, expect, decide, promise, refuse, offer, learn","*to*"],["before, after, without, for, at, of, about","*-ing*"],["love, hate, prefer, start","os dois"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"gerund",q:"Complete:",f:"I enjoy ___ to music.",o:["to listen","listening","listen"],a:1,why:"*Enjoy* pede *-ing*."},
{p:"infin",q:"Complete:",f:"They refused ___ the bill.",o:["paying","pay","to pay"],a:2,why:"*Refuse* pede *to*."},
{p:"ingprep",q:"“Ele saiu sem dizer nada.” Complete:",f:"He left without ___ anything.",o:["saying","to say","say"],a:0,why:"Depois de *without*, a ação leva *-ing*."},
{p:"gerund",q:"“Parei de comer açúcar.” Qual está certa?",f:"",o:["I stopped to eat sugar.","I stopped eating sugar.","I stopped eat sugar."],a:1,why:"Parar de fazer é *stop* + *-ing*. *Stopped to eat* é parar para comer."},
{p:"ingprep",q:"Complete:",f:"She is good at ___ problems.",o:["solve","to solve","solving"],a:2,why:"Depois de *at*, use *-ing*."},
{p:"w:expect",q:"“Não esperávamos chuva hoje.” Complete:",f:"We did not ___ rain today.",o:["expect","wait","hope"],a:0,why:"Contar que algo vai acontecer é *expect*. *Wait* é ficar esperando."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
gerund|Eu gosto de ler à noite.|gostar, aqui = enjoy|I {{enjoy|like|love} reading|like to read} at night.
gerund|Ela parou de beber café.||She {stopped|quit|has stopped} drinking coffee.
gerund|Você se importa de abrir a porta?|importar-se = mind|{Do|Would} you mind opening the door?
gerund|Continue tentando!|continuar = keep|{Keep {|on }trying|Continue trying|Continue to try}!
infin|Eles se recusaram a ajudar.||They refused to help.
infin|Eu espero ver você amanhã.|esperar, aqui = hope|I {{hope|am hoping} to see you|hope {that |}I {will |}see you} tomorrow.
infin|Ele se ofereceu para lavar a louça.||He offered to {wash|do} the dishes.
infin|Nós decidimos ficar.||We {decided|have decided} to stay.
ingprep|Obrigado por me ajudar.||{Thank you|Thanks} for helping me.
ingprep|Ela é boa em desenhar.||She is good at drawing.
ingprep|Lave as mãos antes de comer.||Wash your hands before {eating|you eat}.
ingprep|Ele tem medo de voar.|voar = fly|He is {afraid|scared} of flying.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|gerund|Eu parei de comprar pão.|I stopped buying bread.|I stopped to buy bread.|I stopped by the bed.|*Stopped buying* é parar de comprar. *Stopped to buy* é parar para comprar.
L|Você se importa de esperar aqui?|aqui = here|Do you mind waiting here?#*Mind* termina em “nd”, e o *d* quase some antes de *waiting*.
L|Ela se ofereceu para ajudar.||She offered to help.#*Offered to*: os dois sons se juntam, “ófertu”.
H|infin|Nós esperamos ver vocês.|We hope to see you.|We used to see you.|We have to see you.|*Hope to* soa “rôup tu”. Em *have to* o som é “réf tu”.
L|Obrigado por vir.|vir = come|Thank you for coming.#*For coming*: o *for* é fraco, “fârcâmin”.
L|Ele continua fazendo a mesma pergunta.|continuar = keep; fazer, aqui = ask; mesma = same|He keeps asking the same question.#*Keeps asking* se junta: “kípsésking”.
H|w:floor|O chão está molhado.|The floor is wet.|The flower is wet.|The flour is wet.|*Floor* soa “flór”. *Flower* e *flour* soam “fláuer”.
L|Não saia sem me avisar.|avisar, aqui = tell|Do not leave without telling me.#*Without* tem a força no fim: “uiDHÁUT”.
H|w:rope|Eu preciso de uma corda.|I need a rope.|I need a robe.|I need hope.|*Rope* termina com “p”, de boca fechada. *Hope* começa com um sopro.
L|Ela odeia acordar cedo.||She hates waking up early.#*Hates waking*: o *s* encosta no *w*, sem pausa.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Everybody Came",art:"volunteers",news:[["front page","primeira página"],["on time","na hora"],["others","outros"],["minded","se importou"],["work hard","trabalhar duro"],["anybody","alguém"]],
G:{clara:["Clara","nome da repórter"],"clara's":["Clara's","de Clara"],article:["article","artigo"],mayor:["mayor","prefeita"],everyone:["everyone","todo mundo"],theater:["theater","teatro"],hands:["hand","mão"],brought:["bring","trazer"],said:["say","dizer"],asked:["ask","perguntar"],looked:["look","olhar"],came:["come","vir"],down:["down","para baixo; sit down: sentar"],new:["new","novo"],waiting:["wait","esperar"],arrive:["arrive","chegar"],promised:["promise","prometer"],fixed:["fix","consertar"],roof:["roof","telhado"],another:["another","outro"],brush:["brush","pincel"],front:["front page","primeira página"],minded:["mind","importar-se"],sweeping:["sweep","varrer"],painting:["paint","pintar"]},
text:[
[["On Monday, Clara’s article was on the front page.","Na segunda-feira, o artigo de Clara estava na primeira página."],["“If you enjoy working with your hands, come and help us,” it said.","“Se você gosta de trabalhar com as mãos, venha nos ajudar”, dizia."],["“I do not expect to see many people,” said Mr.\u00a0Duarte.","“Eu não espero ver muita gente”, disse o senhor Duarte."]],
[["On Saturday, forty volunteers were waiting at the door.","No sábado, quarenta voluntários estavam esperando na porta."],["They had brought ladders, hammers, and buckets.","Eles tinham trazido escadas, martelos e baldes."],["Rosa offered to cook for everyone, and Theo promised to arrive on time.","Rosa se ofereceu para cozinhar para todos, e Theo prometeu chegar na hora."]],
[["Nobody minded working hard.","Ninguém se importou de trabalhar duro."],["Some people fixed the roof, and others kept sweeping the dust.","Algumas pessoas consertaram o telhado, e outras continuaram varrendo a poeira."],["“I am afraid of falling!” said Theo on the ladder.","“Eu tenho medo de cair!”, disse Theo na escada."],["“Then avoid looking down,” said Nina.","“Então evite olhar para baixo”, disse Nina."]],
[["That night, they finished painting the ceiling blue.","Naquela noite, eles terminaram de pintar o teto de azul."],["Suddenly, the mayor came in, and she refused to sit down.","De repente, a prefeita entrou, e ela se recusou a sentar."],["She looked at the new floor and asked, “Does anybody have another brush?”","Ela olhou para o chão novo e perguntou: “Alguém tem outro pincel?”"]]],
ask:[
{q:"What did Mr.\u00a0Duarte think?",o:["Not many people would come.","Many people would come.","The article was wrong."],p:"infin",why:"*I do not expect to see many people.*"},
{q:"Why did Nina say “avoid looking down”?",o:["Theo was afraid of falling.","The floor was dirty.","The ladder was broken."],p:"ingprep",why:"*“I am afraid of falling!” said Theo on the ladder.*"},
{q:"What did the mayor want to do?",o:["Help them paint.","Close the theater that night.","Sit in the first row."],p:"w:hope",why:"Ela pede outro pincel: *Does anybody have another brush?*"}],
write:{q:"What did Rosa offer to do?",start:"She offered",pt:"Ela se ofereceu para cozinhar.",nota:"",en:"{She|Rosa} offered to cook{| for {everyone|everybody|them|the volunteers}}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"17",title:"Gosto de fazer, quero fazer",sub:"enjoy doing, want to do",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
