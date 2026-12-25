/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 21: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Embora estivesse frio, nós fomos à praia.|embora = although|{Although|Even though|Though} it was cold, we went to the beach.
A|Estava chovendo. Porém, nós saímos.|porém = however; sair = go out|It was raining. However, we went out.
A|Fale devagar para que eu possa entender.|para que = so that; devagar = slowly|{Speak|Talk} slowly so {that |}I can understand.
A|Embora ela estivesse nervosa, ela cantou bem.|nervosa = nervous|{Although|Even though|Though} she was nervous, she sang well.
A|Leve uma capa de chuva para que você não se molhe.|capa de chuva = raincoat; se molhar = get wet|Take a raincoat so {that |}you {do not|will not} get wet.
A|Ele estudou muito. Porém, foi reprovado na prova.|ser reprovado = fail, sem to be|He studied {hard|a lot}. However, he failed the {test|exam}.
A|Embora o caminho seja íngreme, ele é bonito.|caminho = path; íngreme = steep|{Although|Even though|Though} the path is steep, it is beautiful.
A|Eu vou te lembrar para que você não esqueça.|lembrar alguém = remind|I {will|am going to} remind you so {that |}you {do not|will not} forget.
A|O jogo foi adiado. Porém, ninguém reclamou.|adiar = postpone|The {game|match} was postponed. However, {nobody|no one} complained.
A|Embora esteja escuro, eu consigo te ver.|escuro = dark|{Although|Even though|Though} it is dark, I can see you.
A|Coloque gelo no tornozelo para que ele melhore.|tornozelo = ankle; melhorar = get better|Put {|some }ice on {your|the} ankle so {that |}it {gets|will get|can get} better.
A|O quarto é pequeno. Porém, é muito claro.|claro, aqui = bright|The {room|bedroom} is small. However, it is very bright.
A|Embora o meu tornozelo doa, eu vou jogar.|doer = hurt|{Although|Even though|Though} my ankle hurts, I {will|am going to} play.
A|Ela ganhou uma medalha, embora não treinasse muito.|medalha = medal; treinar = practice|She won a medal {although|even though|though} she did not practice {much|a lot}.
A|Eles construíram um abrigo para que as pessoas ficassem secas.|abrigo = shelter; ficar seco = stay dry|They built a shelter so {that |}people {would|could} stay dry.
A|Embora o vento estivesse soprando, nós chegamos ao lago.|soprar = blow; chegar a, aqui = reach|{Although|Even though|Though} the wind was blowing, we {reached|got to|arrived at} the lake.
A|Ele fez um grande esforço. Porém, não passou na prova.|esforço = effort; passar = pass|He made a {big|great} effort. However, he did not pass the {test|exam}.
A|Embora a enchente fosse grande, ninguém se feriu.|enchente = flood; se ferir = be hurt|{Although|Even though|Though} the flood was big, {nobody|no one} {was|got} hurt.
A|Feche a janela para que o quarto fique seco.||Close the window so {that |}the {room|bedroom} {stays|will stay} dry.
A|Eu a segui para que ela não se perdesse.|seguir = follow; se perder = get lost|I followed her so {that |}she {would|did} not get lost.
B|Os meus sapatos estão molhados.|molhado = wet|My shoes are wet.
B|A luz está clara demais?|claro = bright|Is the light too bright?
B|Você ouviu o trovão?|trovão = thunder|{Did you hear|Have you heard} {the|that} thunder?
B|Eu esqueci a minha capa de chuva.||I forgot my raincoat.
B|Eu não tenho medo de trovão.|ter medo de = be afraid of|I am not {afraid|scared} of thunder.
B|Que criança corajosa!|corajoso = brave|What a brave {child|kid}!
B|Você está nervosa?||Are you nervous?
B|Siga este caminho.||Follow this path.
B|Esta rua é íngreme demais.||This street is too steep.
B|Eu li o livro inteiro.|inteiro = whole|I {read|have read} the {whole|entire} book.
B|Ela passou na prova?||{Did she pass|Has she passed} the {test|exam}?
B|Não desista. Faça um esforço.||Do not give up. Make an effort.
B|Os aplausos foram altos.|aplausos = applause, sempre no singular|The applause was loud.
B|Nós ficamos sem energia a noite inteira.|energia = power; ficar sem, aqui = have no|We {{had no|did not have} power|were without power} {the whole night|all night}.
B|Não tem abrigo aqui.||There is {no|not any} shelter here.
B|Me lembre amanhã.||Remind me tomorrow.
B|Você quer adiar a reunião?||{Do you want|Would you like} to postpone the meeting?
B|O vento está soprando.||The wind is blowing.
B|Quem ganhou a medalha?||Who won the medal?
B|Eu não consigo alcançar a prateleira.|alcançar = reach|I can not reach the shelf.
C|Embora ele seja corajoso, ele tem medo do escuro.|o escuro = the dark|{Although|Even though|Though} he is brave, he is {afraid|scared} of the dark.
C|O trovão foi alto. Porém, o bebê não acordou.||The thunder was loud. However, the baby did not wake up.
C|Ela me lembrou para que eu não perdesse o trem.|perder, aqui = miss|She reminded me so {that |}I {would|did} not miss the train.
C|Um homem corajoso salvou o cachorro da enchente.|de, aqui = from|A brave man {saved|rescued} the dog from the flood.
C|Embora o caminho esteja molhado, ele não é perigoso.||{Although|Even though|Though} the path is wet, it is not dangerous.
C|Os jogadores estavam nervosos. Porém, eles ganharam a medalha.||The players were nervous. However, they won the medal.
C|Fique no abrigo para que você não se molhe.||Stay in the shelter so {that |}you {do not|will not} get wet.
C|A energia acabou, e a casa inteira ficou escura.|acabar, aqui = go out; ficar = get|The power went out, and the whole house {got|went|became|was} dark.
C|Embora eu tenha feito um esforço, eu fui reprovado.||{Although|Even though|Though} I made an effort, I failed.
C|O vento levou o meu chapéu embora.|levar embora, aqui = blow away|The wind {blew my hat away|blew away my hat}.
C|Ele machucou o tornozelo. Porém, não parou.||He hurt his ankle. However, he did not stop.
C|Os aplausos duraram cinco minutos.|durar = last|The applause lasted {|for }five minutes.
C|Siga as placas para que você não se perca.|placa = sign|Follow the signs so {that |}you {do not|will not} get lost.
C|Nós adiamos a viagem por causa da enchente.||We postponed the trip because of the flood.
C|Embora a escada fosse íngreme, ela chegou ao topo.|escada, aqui = stairs; topo = top; chegar a = reach|{Although|Even though|Though} the stairs were steep, she {reached|got to|made it to} the top.
C|A cozinha é clara, mas a sala é escura.|sala = living room|The kitchen is bright, but the living room is dark.
C|Ela usou uma capa de chuva para que o vestido ficasse seco.||She wore a raincoat so {that |}{her|the} dress would stay dry.
C|Se você for reprovado, tente de novo.||If you fail, try again.
C|Embora a energia tenha acabado, os aplausos não pararam.||{Although|Even though|Though} the power went out, the applause did not stop.
C|Ele passou em todas as provas.||He passed all {the|his|of the|of his} {tests|exams}.
D|Embora estivesse muito cansada, ela continuou trabalhando.|continuar = keep|{Although|Even though|Though} she was very tired, she {kept|continued} working.
D|Eu me pergunto por que a energia acabou.|me pergunto = I wonder|I wonder why the power went out.
D|O jogador cujo tornozelo estava machucado ganhou a medalha.|machucado = hurt|The player whose ankle was {hurt|injured} won the medal.
D|Ela disse que estava nervosa.||She said {that |}she was nervous.
D|Nós estávamos esperando havia uma hora quando a chuva parou.|havia uma hora = for an hour|We had been waiting {for|} {an|one} hour when the rain stopped.
D|Se eu fosse corajoso, eu falaria com ela.||If I {were|was} brave, I would {talk|speak} to her.
D|A reunião foi adiada de novo.||The meeting {was|has been} postponed again.
D|Você sabe onde fica o abrigo?||Do you know where the shelter is?
D|A enchente tinha destruído o jardim inteiro.||The flood had destroyed the {whole|entire} garden.
D|Não tem luz suficiente. Está escuro demais.||There is not enough light. It is too dark.
D|Ele evitou olhar para baixo porque o caminho era íngreme.|olhar para baixo = look down|He avoided looking down because the path was steep.
D|Você se importaria de me lembrar amanhã?||Would you mind reminding me tomorrow?
D|Você já foi reprovado numa prova?||Have you ever failed {a test|an exam}?
D|O cachorro que nos seguiu está molhado.||The dog {that|which} followed us is wet.
D|Vista a sua capa de chuva, porque está chovendo.|vestir = put on|{Put on your raincoat|Put your raincoat on} because it is raining.
D|Ela me pediu para fazer um esforço.||She asked me to make an effort.
D|Nós temos que chegar ao abrigo antes da tempestade.||We {have to|must|need to} {reach|get to} the shelter before the storm.
D|Este é o quarto mais claro da casa.||This is the brightest {room|bedroom} in the house.
D|Quando nós chegamos, o vento estava soprando.||When we {arrived|got {there|here}}, the wind was blowing.
D|Os aplausos foram tão altos quanto um trovão.|trovão, aqui, vai sem a|The applause was as loud as thunder.
E|Embora eu goste de café, eu prefiro chá.||{Although|Even though|Though} I like coffee, I prefer tea.
E|O hotel é caro. Porém, o café da manhã é ótimo.||The hotel is expensive. However, {the |}breakfast is {great|excellent|very good}.
E|Eu vou te ligar para que você não se preocupe.|se preocupar = worry|I {will|am going to} call you so {that |}you {do not|will not} worry.
E|Você passou no exame de direção?|exame de direção = driving test|Did you pass {your|the} driving test?
E|A minha camisa ainda não está seca.||My shirt {is not dry yet|is still not dry|still is not dry}.
E|Por que você está tão nervoso?||Why are you so nervous?
E|Nós podemos adiar o jantar?||{Can|Could|May} we postpone {the |}dinner?
E|Eu moro aqui há anos. Porém, não conheço os vizinhos.||I have {lived|been living} here for years. However, I do not know the neighbors.
E|Ele machucou o tornozelo jogando futebol.||He {hurt|injured} his ankle {|while }playing soccer.
E|Eu passei o dia inteiro limpando.|passar o tempo = spend|I spent {the whole|the entire|all} day cleaning.
E|Fale baixo para que o bebê não acorde.|falar baixo = speak quietly|{Speak|Talk} quietly so {that |}the baby {does not|will not} wake up.
E|Embora o carro seja velho, ele anda bem.|andar, aqui = run|{Although|Even though|Though} the car is old, it {runs|works|drives} well.
E|A que horas escurece?|escurecer = get dark|{What time|When} does it get dark?
E|Escreva o endereço para que você não o esqueça.|escrever num papel = write down|Write {down |}the address so {that |}you {do not|will not} forget it.
E|Eu não gosto de dirigir no escuro.||I do not like {driving|to drive} in the dark.
E|Quem te ensinou a nadar?||Who taught you {|how }to swim?
E|Eu posso te seguir no meu carro?||{Can|May|Could} I follow you in my car?
E|Embora sejam irmãs, elas são muito diferentes.||{Although|Even though|Though} they are sisters, they are very different.
E|Deixe a porta aberta para que o gato possa entrar.|deixar = leave|{Leave|Keep} the door open so {that |}the cat can {come|get|go} in.
E|Vai dar tudo certo.|dar certo, aqui = be fine|Everything {will|is going to} be {fine|all right|okay}.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["wet","molhado","wet shoes",/\bwet\b/,"“Se molhar” é *get wet*."],
["dry","seco","a dry towel",/\bdr(y|ier|iest)\b/],
["thunder","trovão","loud thunder",/\bthunder\b/,"Sem *a* e sem *-s*. O raio que a gente vê é *lightning*."],
["raincoat","capa de chuva","a yellow raincoat",/\braincoats?\b/],
["flood","enchente","a big flood",/\bfloods?\b/],
["nervous","nervoso, ansioso","get nervous",/\bnervous\b/,"É o frio na barriga. Bravo é *angry*."],
["brave","corajoso","a brave girl",/\bbrave(r|st)?\b/,"Não é “bravo” de zangado, que é *angry*."],
["fail","ser reprovado, falhar","fail a test",/\bfail(s|ed|ing)?\b/],
["pass","passar (na prova)","pass a test",/\bpass(es|ed|ing)?\b/,"Sem *in*: *pass the test*."],
["effort","esforço","make an effort",/\befforts?\b/],
["ankle","tornozelo","hurt my ankle",/\bankles?\b/],
["remind","lembrar (alguém)","remind me",/\bremind(s|ed|ing)?\b/,"Fazer alguém lembrar é *remind*. Eu lembro sozinho é *remember*."],
["whole","inteiro","the whole day",/\bwhole\b/,"O *w* não soa: “rôul”, igual a *hole*."],
["path","caminho, trilha","a narrow path",/\bpaths?\b/],
["postpone","adiar","postpone a trip",/\bpostpon(e|es|ed|ing)\b/],
["blow","soprar","the wind blows",/\b(blow(s|ing|n)?|blew)\b/,"O passado é *blew*."],
["shelter","abrigo","find shelter",/\bshelters?\b/],
["reach","alcançar, chegar a","reach the top",/\breach(es|ed|ing)?\b/,"Já vem com o “a”: *reach the lake*, sem *to*."],
["follow","seguir","follow me",/\bfollow(s|ed|ing)?\b/],
["steep","íngreme","a steep street",/\bsteep(er|est)?\b/],
["medal","medalha","a gold medal",/\bmedals?\b/,"Soa quase igual a *metal*."],
["dark","escuro","a dark room",/\bdark(er|est)?\b/],
["bright","claro, brilhante","a bright light",/\bbright(er|est)?\b/],
["applause","aplausos","loud applause",/\bapplause\b/,"Não tem plural: *the applause was loud*."],
["power","energia elétrica, força","the power went out",/\bpower\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Embora estivesse chovendo, nós saímos.” Como você diria?",["Although it was raining, but we went out.","Although it was raining, we went out.","However it was raining, we went out."],1,"*Although* já traz a ideia de “mas”, então não precisa de *but*. Errar neste passo não conta."]}],
[{r:[["***Although** it was cold, we swam.*","Embora estivesse frio, nós nadamos."],["*It was cold. **However**, we swam.*","Estava frio. Porém, nós nadamos."],["*Take a towel **so that** you can dry off.*","Leve uma toalha para que você possa se secar."]]},
 {q:["d1","Qual destas quer dizer “porém” e fica sozinha antes da vírgula?",["Although","However"],1,"*However, we swam.* Já *although* precisa de uma frase inteira logo depois."]},
 {q:["d2","*So that* responde a qual pergunta?",["Para quê?","Quando?"],0,"*So that* mostra o objetivo: “para que”."]}],
[{t:"As duas primeiras mostram uma **surpresa**. A terceira mostra um **objetivo**."},
 {r:[["embora","**Although** she was nervous, she sang."],["embora, no meio","She sang **although** she was nervous."],["porém","She was nervous. **However**, she sang."],["para que","Speak slowly **so that** I can understand."]]},
 {h:"Depois de *so that*"},{r:[["agora","*so that you **can** see*"],["antes","*so that she **could** see*"],["para que não","*so that you **do not** forget*"]]},
 {t:"*Even though* é *although* com mais força."}],
[{r:[["*Although it rained, we went out.*","Não *Although it rained, but we went out*.","Escolha uma: *although* ou *but*."],["*Although it was cold…*","Não *Although the cold*.","Depois de *although* vem uma frase inteira, com verbo."],["*It rained. However, we went out.*","Não *It rained. Although, we went out*.","Para começar a frase nova, use *however*."],["*so that he can hear*","Não *for he can hear* nem *for that*.","“Para que” é *so that*."]]}],
[],
[{r:[["Embora","***Although** it was late, we stayed.*"],["Porém","*It was late. **However**, we stayed.*"],["Para que","*We stayed **so that** you could rest.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"although",q:"“Embora seja caro, eu vou comprar.” Complete:",f:"___ it is expensive, I will buy it.",o:["However","So that","Although"],a:2,why:"“Embora” é *although*, e junta as duas partes."},
{p:"although",q:"“Embora chovesse, eles jogaram.” Qual está certa?",f:"",o:["Although it rained, they played.","Although it rained, but they played.","Although the rain, they played."],a:0,why:"Sem *but*, e com uma frase inteira depois de *although*."},
{p:"however",q:"“A casa é velha. Porém, é bonita.” Complete:",f:"The house is old. ___, it is beautiful.",o:["Although","However","So that"],a:1,why:"Depois do ponto, “porém” é *However*, com vírgula."},
{p:"sothat",q:"“Fale alto para que todos ouçam.” Complete:",f:"Speak up ___ everyone can hear.",o:["for that","so that","for"],a:1,why:"“Para que” é *so that*."},
{p:"sothat",q:"“Eu corri para que eu não me molhasse.” Complete:",f:"I ran so that I ___ get wet.",o:["would not","will not","not"],a:0,why:"A história é no passado (*ran*), então é *would not*."},
{p:"w:remind",q:"“Me lembre de ligar.” Complete:",f:"___ me to call.",o:["Remember","Remind","Repeat"],a:1,why:"Fazer outra pessoa lembrar é *remind*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
although|Embora fosse tarde, nós ficamos.|embora = although|{Although|Even though|Though} it was late, we stayed.
although|Embora seja jovem, ela é muito sábia.|sábio = wise|{Although|Even though|Though} she is young, she is very wise.
although|Eu gosto dele, embora ele fale demais.||I like him {although|even though|though} he talks too much.
although|Embora eu tenha dinheiro, eu não vou comprar isso.||{Although|Even though|Though} I have money, I {will not|am not going to} buy {that|this|it}.
however|O filme é longo. Porém, é muito bom.|porém = however|The {movie|film} is long. However, it is very good.
however|Ela estava doente. Porém, foi trabalhar.||She was sick. However, she went to work.
however|Eu gosto da camisa. Porém, ela é cara demais.||I like the shirt. However, it is too expensive.
however|Nós chegamos cedo. Porém, a loja estava fechada.||We {arrived|got there|got here} early. However, the {store|shop} was closed.
sothat|Abra a janela para que o ar possa entrar.|para que = so that; ar = air|Open the window so {that |}the air can {come|get} in.
sothat|Eu falei devagar para que ele entendesse.||I {spoke|talked} slowly so {that |}he {would|could} understand.
sothat|Leve um mapa para que você não se perca.||Take a map so {that |}you {do not|will not} get lost.
sothat|Ela abriu a porta para que eu pudesse entrar.||She opened the door so {that |}I could {come|get|go} in.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|although|Embora chovesse, nós saímos.|Although it rained, we went out.|It rained, so we went out.|All the rain went out.|*Although* soa “ólDÔU”, com a força no fim.
L|Estava frio. Porém, nós nadamos.|porém = however|It was cold. However, we swam.#*However* soa “rauÉver”, com uma pausa depois.
L|Embora esteja escuro, eu consigo ver.|embora = although|Although it is dark, I can see.#*It is dark* se junta: “ítizdárk”.
H|w:remind|Me lembre de ligar.|Remind me to call.|Remember me, call.|He did not call.|*Remind* soa “rimáind”. *Remember* tem três partes.
L|Fale devagar para que eu possa ouvir.|para que = so that|Speak slowly so that I can hear.#*So that* vira “sôudet”, bem rápido.
L|O caminho está molhado.||The path is wet.#*Path* termina com a língua entre os dentes.
H|w:blow|O vento soprou.|The wind blew.|The wind is blue.|The window was blue.|*Blew* e *blue* soam iguais. O lugar na frase diz qual é.
L|Eu passei na prova!|prova, aqui = test|I passed the test!#*Passed the* se junta: o *-ed* soa como um *t* rápido.
H|w:whole|Ela dormiu o dia inteiro.|She slept the whole day.|She slept in a hole.|She slept on Holiday Street.|*Whole* soa “rôul”. O *w* não aparece.
L|Não fique nervoso.|ficar, aqui = be|Do not be nervous.#*Nervous* soa “nârvâs”, com a força no começo.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Although It Rained",art:"phonelights",news:[["opening","estreia"],["backstage","atrás do palco"],["completely","completamente"],["words","letra da música"],["phones","celulares"]],
G:{although:["although","embora"],however:["however","porém"],piano:["piano","piano"],alba:["Alba","nome da senhora que cuida do teatro"],ivo:["Ivo","nome do pianista"],theater:["theater","teatro"],opening:["opening","estreia"],backstage:["backstage","atrás do palco"],completely:["completely","completamente"],words:["words","letra da música"],phones:["phone","celular"],stage:["stage","palco"],said:["say","dizer"],asked:["ask","perguntar"],forget:["forget","esquecer"],started:["start","começar"],sing:["sing","cantar"],suddenly:["suddenly","de repente"],loud:["loud","alto"],louder:["loud","alto"],stop:["stop","parar"],song:["song","música"],ended:["end","terminar"],full:["full","cheio"],slowly:["slowly","devagar"],went:["go","ir"],own:["own","próprio"],turned:["turn","virar"],bright:["bright","claro"],same:["same","mesmo"]},
text:[
[["It was opening night.","Era a noite de estreia."],["Although it was raining, the whole street was full of people.","Embora estivesse chovendo, a rua inteira estava cheia de gente."],["They were wet and cold. However, nobody went home.","Eles estavam molhados e com frio. Porém, ninguém foi para casa."]],
[["Backstage, Alba was very nervous.","Atrás do palco, Alba estava muito nervosa."],["“What if I forget the words?” she asked.","“E se eu esquecer a letra?”, ela perguntou."],["“I will play slowly so that you can follow me,” said Ivo.","“Eu vou tocar devagar para que você possa me seguir”, disse Ivo."]],
[["Alba started to sing.","Alba começou a cantar."],["Suddenly, there was loud thunder, and the power went out. The theater was completely dark.","De repente, houve um trovão alto, e a energia acabou. O teatro ficou completamente escuro."],["Although Ivo could not see the piano, he did not stop.","Embora Ivo não conseguisse ver o piano, ele não parou."]],
[["Then Nina turned on the light on her phone, and Theo did the same.","Então Nina acendeu a luz do celular dela, e Theo fez o mesmo."],["Soon, everyone was holding a light so that Alba could see.","Logo, todo mundo estava segurando uma luz para que Alba pudesse ver."],["The theater had never been so bright.","O teatro nunca tinha ficado tão claro."],["When the song ended, the applause was louder than the thunder.","Quando a música terminou, os aplausos foram mais altos que o trovão."]]],
ask:[
{q:"What did people do in the rain?",o:["They stayed on the street.","They went home.","They danced."],p:"however",why:"*They were wet and cold. However, nobody went home.*"},
{q:"What happened when the power went out?",o:["Ivo kept playing.","Alba left the stage.","Everybody went home."],p:"although",why:"*Although Ivo could not see the piano, he did not stop.*"},
{q:"What was louder than the thunder?",o:["The applause.","The piano.","The rain."],p:"w:applause",why:"*The applause was louder than the thunder.*"}],
write:{q:"Why did people hold a light?",start:"So that",pt:"Para que Alba pudesse ver.",nota:"para que = so that",en:"{So|They held a light so|They did it so|It was so} {that |}Alba {could|was able to} see{| the stage| better}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"21",title:"Embora, porém, para que",sub:"although, however, so that",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
