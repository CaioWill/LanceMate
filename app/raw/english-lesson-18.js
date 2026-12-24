/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 18: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Não desista!|desistir = give up|{Do not {give up|quit}|Never give up}!
A|Ligue o cabo na tomada.|ligar na tomada = plug in|{Plug the cable in|Plug in the cable}.
A|A música está alta. Abaixe!|alta, aqui = loud; abaixar = turn down|The music is loud. Turn it down!
A|Desçam do ônibus aqui.|descer de = get off|Get off the bus here.
A|Tire os sapatos.|tirar, aqui = take off|{Take your shoes off|Take off your shoes}.
A|Esta caixa está vazia. Jogue fora.|vazia = empty; jogar fora = throw away|This box is empty. Throw it {away|out}.
A|Eu preciso preencher este formulário.|preencher = fill out; formulário = form|I {need|have} to {fill out this form|fill this form out|fill in this form|fill this form in}.
A|Onde está a minha jaqueta? Eu quero vestir.|vestir = put on|Where is my jacket? I want to put it on.
A|Ela cuida dos sobrinhos.|cuidar de = look after|She {looks after|takes care of} her {nephews|nieces and nephews}.
A|Eles são pequenos, e ela cuida deles.|cuidar de = look after|They are {small|young|little}, and she {looks after|takes care of} them.
A|Nós descobrimos a verdade.|descobrir = find out|We {found out|discovered} the truth.
A|Eu vou te buscar às oito.|buscar = pick up|I {will|am going to} pick you up at eight{| o'clock}.
A|Guarde os brinquedos.|guardar = put away|{Put the toys away|Put away the toys}.
A|Nós ficamos sem leite.|ficar sem = run out of|We {ran|have run} out of milk.
A|Eles instalaram a caixa de som.|instalar = set up; caixa de som = speaker|They {set up the speaker|set the speaker up|installed the speaker}.
A|Aumente o volume, por favor.|aumentar, aqui = turn up|{Please turn {up the volume|the volume up}|Turn {up the volume|the volume up}, please}.
A|Nós descemos do trem.|passado; descer de = get off|We got off the train.
A|O carro quebrou.|quebrar, aqui = break down|The car {broke|has broken} down.
A|Quando você vai voltar?|voltar = come back|When {{will you|are you going to} {come back|be back|return}|are you coming back}?
A|Acalme-se!|acalmar-se = calm down|{Calm down|Take it easy}!
B|Onde fica o interruptor?|interruptor = switch|Where is the {switch|light switch}?
B|Guarde a lanterna, por favor.|guardar = put away; lanterna = flashlight|{Please put {the flashlight away|away the flashlight}|Put {the flashlight away|away the flashlight}, please}.
B|Ela se acalmou.||She {calmed|has calmed} {|herself }down.
B|Abaixe a caixa de som!|abaixar = turn down|Turn {the speaker down|down the speaker}!
B|O volume está baixo. Aumente!|baixo = low|The volume is low. Turn it up!
B|Ela desligou o telefone.|desligar o telefone = hang up|She hung up{| the phone}.
B|Não desligue!|o telefone|Do not hang up{| the phone}!
B|Ele nunca aparece na hora.|aparecer, aqui = show up; na hora = on time|He never {shows up|arrives|comes} on time.
B|Quem jogou fora a minha caneta?||Who threw {away my pen|my pen away|out my pen|my pen out}?
B|O elevador quebrou de novo.|elevador = elevator|The elevator broke down again.
B|Ele pegou a lanterna do chão.|pegar do chão = pick up|He picked {the flashlight up|up the flashlight}{| {from|off} the floor}.
B|Você pode preencher isto?||{Can|Could} you fill this {out|in}?
B|Não ligue este cabo na tomada!||Do not {plug this cable in|plug in this cable}!
B|Quem montou isto?|montar = set up|Who set this up?
B|O tempo acabou.|acabar, aqui = run out|{Time ran out|Time has run out|Time is up}.
B|Ela vestiu o casaco.||She put {her coat on|on her coat|on the coat|the coat on}.
B|O avião decolou às seis.|decolar = take off|The {plane|airplane} took off at six{| o'clock}.
B|Ninguém apareceu.|aparecer, aqui = show up|{Nobody|No one} {showed up|came|appeared}.
B|Ele voltou ontem.||He {came back|returned|got back} yesterday.
B|Eu desisto!||I {give up|quit}!
C|Eu não consegui achar o interruptor no escuro, então usei a lanterna.|não consegui = could not; no escuro = in the dark|I {could not|did not} find the {switch|light switch} in the dark, so I used the flashlight.
C|Ela desistiu de procurar a chave.||She {gave up|stopped|quit} looking for the key.
C|Ligue a caixa de som na tomada e aumente o volume.||Plug {the speaker in|in the speaker} and turn {the volume up|up the volume}.
C|Os cabos estão no chão. Guarde!|guardar = put away|The cables are on the floor. Put them away!
C|Acalme-se e me conte tudo.||Calm down and tell me everything.
C|Você descobriu quem quebrou o interruptor?||{Did you find out|Have you found out} who broke the {switch|light switch}?
C|Nós descobrimos que o trem estava atrasado.|atrasado = late|We {found out|discovered} {that |}the train was {late|delayed}.
C|Você pode me buscar no aeroporto?||{Can|Could} you pick me up {at|from} the airport?
C|Desça do ônibus depois da ponte.||Get off the bus after the bridge.
C|Nós ficamos sem café ontem.||We ran out of coffee yesterday.
C|Ela jogou fora o cabo velho.||She threw {away the old cable|the old cable away|out the old cable|the old cable out}.
C|Não tire o capacete!||Do not take {off your helmet|your helmet off|off the helmet|the helmet off}!
C|Eles montaram a barraca no escuro.|barraca = tent|They {set|put} {up the tent|the tent up} in the dark.
C|A minha avó cuidou de mim quando eu estava doente.||My {grandmother|grandma} {looked after|took care of} me when I was sick.
C|Por que você desligou?|o telefone|Why did you hang up{| the phone}?
C|O meu chefe apareceu sem avisar ninguém.|avisar, aqui = tell|My boss {showed|turned} up without telling {anyone|anybody}.
C|Está frio. Coloque as luvas.|colocar, aqui = put on|It is cold. Put {on your gloves|your gloves on|on the gloves|the gloves on}.
C|Eu preenchi o formulário, mas esqueci de assinar.|assinar = sign; formulário = form|I filled {out the form|the form out|in the form|the form in}, but {I |}forgot to sign it.
C|O ônibus quebrou, e nós voltamos a pé.|a pé = on foot|The bus broke down, and we {came back|went back|returned} on foot.
C|Abaixe o volume. O bebê está dormindo.||Turn {down the volume|the volume down}. The baby is {sleeping|asleep}.
D|Quando nós chegamos, o avião já tinha decolado.||When we {arrived|got {there|here}}, the {plane|airplane} had already taken off.
D|Ela está procurando a lanterna há uma hora.||She has been looking for the flashlight for {an|one} hour.
D|Ele disse que voltaria.||He said {that |}he would {come back|be back|return}.
D|A mulher que cuida do meu filho é muito gentil.||The woman {who|that} {looks after|takes care of|cares for} my son is very {kind|nice}.
D|Eu odeio preencher formulários.|formulário = form|I hate {filling {out|in} forms|to fill {out|in} forms}.
D|Se o carro quebrar, me ligue.||If the car breaks down, {call|phone} me.
D|O cabo foi cortado.||The cable was cut.
D|Você deveria tirar esse casaco molhado.||You should take {off that wet coat|that wet coat off|off this wet coat|this wet coat off}.
D|Nós nunca descobrimos quem ligou.||We never found out who called.
D|Este interruptor não funciona mais.|não … mais = not … anymore|This {switch|light switch} {does not work anymore|no longer works}.
D|Ela nos pediu para abaixar o volume.||She asked us to turn {down the volume|the volume down}.
D|Eu estava descendo do ônibus quando você ligou.||I was getting off the bus when you called.
D|As caixas de som são mais caras que a televisão.||The speakers are more expensive than the {television|TV}.
D|Ele não apareceu, o que me deixou triste.|deixar, aqui = make|He did not {show up|come|turn up}, which made me sad.
D|Se eu fosse você, eu não desistiria.||If I were you, I would not {give up|quit}.
D|Nós não podemos ficar sem água.||We can not run out of water.
D|Quem vai te buscar na estação?|você|Who {is going to|will} pick you up {at|from} the station?
D|Não se esqueça de guardar os pratos.|prato = plate|Do not forget to put {the plates away|away the plates|the dishes away|away the dishes}.
D|Ela desligou sem dizer tchau.|tchau = goodbye|She hung up {|the phone }without saying {goodbye|bye}.
D|Eu tenho que ligar o cabo na tomada primeiro?||Do I {have|need} to plug {the cable in|in the cable} first?
E|Talvez ela volte amanhã.|comece com She; talvez = might|She {might|may} {come back|be back|return} tomorrow.
E|Acorde! Nós estamos atrasados.|atrasado = late|Wake up! We are late.
E|Eu preciso me acalmar antes da entrevista.||I need to calm {|myself }down before the interview.
E|Você pode aumentar o volume um pouco?|um pouco = a little|{Can|Could} you turn {the volume up|up the volume} a {little|bit|little bit}?
E|Jogue tudo fora, menos as fotos.|menos, aqui = except|Throw everything {away|out} except the {photos|pictures|photographs}.
E|Ela cresceu numa cidade pequena.||She grew up in a small {town|city}.
E|Posso experimentar esta camisa?|experimentar = try on|{Can|May|Could} I try {this shirt on|on this shirt}?
E|Eu vesti a camisa errada hoje.||I put {on the wrong shirt|the wrong shirt on} today.
E|Quanto tempo você levou para montar a barraca?|levar, aqui = take|How long did {it take you|you take} to {set|put} {up the tent|the tent up}?
E|Apague a luz quando sair.|sair = leave|Turn {off the light|the light off|off the lights|the lights off} when you leave.
E|Você desceu na estação errada?||Did you get off at the wrong station?
E|Você quer sair hoje à noite?|sair, aqui = go out|Do you want to go out tonight?
E|Sente-se e me conte a verdade.||Sit down and tell me the truth.
E|Ela olhou para cima e sorriu.||She looked up and smiled.
E|Apresse-se, ou nós vamos perder o trem!|apressar-se = hurry up|Hurry up, or we will miss the train!
E|Eu não aguento mais este barulho!|aguentar = stand; não … mais = not … anymore|I can not {stand|take} this noise anymore!
E|Me ligue de volta mais tarde.|ligar de volta = call back|Call me back later.
E|Ela não se importa de cuidar do cachorro.||She does not mind {looking after|taking care of} the dog.
E|Eu me dou bem com a minha irmã.|dar-se bem = get along|I get {along {|well }|on well }with my sister.
E|Volte quando quiser!|quando quiser = anytime|Come back {anytime|any time|whenever you {want|like}}!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["give-up","desistir","never give up",/\b(give|gives|gave|given|giving)\b.*\bup\b/,"Desistir de fazer é *give up* e *-ing*: *give up smoking*."],
["find-out","descobrir","find out the truth",/\b(find|finds|found|finding)\b.*\bout\b/,"É descobrir uma informação. Achar um objeto é só *find*."],
["pick-up","buscar, pegar do chão","pick me up at eight",/\bpick(s|ed|ing)?\b.*\bup\b/],
["put-on","vestir, colocar","put on a coat",/\b(put|puts|putting)\b.*\bon\b/,"*Put on* é a ação de vestir. Já estar vestido é *wear*."],
["take-off","tirar, decolar","take off your shoes",/\b(take|takes|took|taken|taking)\b.*\boff\b/,"Tira roupa e sapato. Com avião, é decolar."],
["throw-away","jogar fora","throw away the trash",/\b(throw|throws|threw|thrown|throwing)\b.*\baway\b/],
["turn-up","aumentar o som","turn up the volume",/\bturn(s|ed|ing)?\b.*\bup\b/],
["turn-down","abaixar o som","turn down the music",/\bturn(s|ed|ing)?\b.*\bdown\b/],
["fill-out","preencher","fill out a form",/\bfill(s|ed|ing)?\b.*\bout\b/],
["look-after","cuidar de","look after the kids",/\blook(s|ed|ing)?\b.*\bafter\b/,"*Look for* é procurar. *Look after* é cuidar."],
["break-down","quebrar, parar de funcionar","the car broke down",/\b(break|breaks|broke|broken|breaking)\b.*\bdown\b/,"Só para máquinas e carros. Copo e braço quebram com *break*."],
["run-out","acabar, ficar sem","run out of time",/\b(run|runs|ran|running)\b.*\bout\b/,"Para dizer o que acabou, junte *of*: *run out of milk*."],
["come-back","voltar","come back soon",/\b(come|comes|came|coming)\b.*\bback\b/],
["put-away","guardar no lugar","put away the dishes",/\b(put|puts|putting)\b.*\baway\b/],
["plug-in","ligar na tomada","plug in the phone",/\bplug(s|ged|ging)?\b.*\bin\b/],
["calm-down","acalmar-se","please calm down",/\bcalm(s|ed|ing)?\b.*\bdown\b/],
["hang-up","desligar o telefone","hang up the phone",/\b(hang|hangs|hung|hanging)\b.*\bup\b/,"Só para encerrar a ligação. Desligar o aparelho é *turn off*."],
["show-up","aparecer, dar as caras","show up late",/\bshow(s|ed|n|ing)?\b.*\bup\b/],
["get-off","descer do ônibus ou do trem","get off the bus",/\b(get|gets|got|getting)\b.*\boff\b/],
["set-up","montar, instalar","set up a tent",/\b(set|sets|setting)\b.*\bup\b/],
["volume","volume do som","turn down the volume",/\bvolume\b/,"A força está no começo: “VÓLium”."],
["cable","cabo, fio","a long cable",/\bcables?\b/],
["speaker","caixa de som","a loud speaker",/\bspeakers?\b/,"Também é a pessoa que fala: *an English speaker*."],
["switch","interruptor","a light switch",/\bswitch(es)?\b/],
["flashlight","lanterna","a small flashlight",/\bflashlights?\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“A luz está acesa. Apague!” Como você diria?",["The light is on. Turn off it!","The light is on. Turn it off!","The light is on. Turn it!"],1,"São duas peças, e *it* fica no meio delas. Errar neste passo não conta."]}],
[{r:[["***Turn off** the light.*","Certo."],["***Turn** the light **off**.*","Certo também."],["***Turn** it **off**.*","Certo. *Turn off it* não existe."]]},
 {q:["d1","Quando a coisa vira *it*, onde ela fica?",["Entre as duas peças","No fim"],0,"*It*, *them*, *me* e *you* ficam no meio: *turn it off, pick me up*."]},
 {q:["d2","*Give* é dar. *Give up* é…",["dar para cima","desistir"],1,"A palavrinha muda o sentido. Aprenda as duas peças como uma palavra só."]}],
[{t:"Alguns verbos do inglês têm **duas peças**: *give up*, *turn off*, *look for*. Trocar a segunda peça muda tudo."},
 {r:[["procurar, cuidar, olhar para cima","look ***for***, look ***after***, look ***up***"],["vestir, guardar","put ***on***, put ***away***"],["aumentar, abaixar, apagar","turn ***up***, turn ***down***, turn ***off***"]]},
 {h:"Onde vai a coisa"},{r:[["Com nome: no fim ou no meio","*turn off **the light**, turn **the light** off*"],["Com *it, them, me, you*: só no meio","*turn **it** off, pick **me** up*"]]},
 {h:"Os que não se separam"},{r:[["cuidar, procurar, descer, ficar sem","*look after **him**, look for **it**, get off **the bus**, run out of **it***"]]}],
[{r:[["*I will pick **you up**.*","Não *pick up you*.","*You*, *me*, *it* e *them* ficam no meio."],["*She looks after **him**.*","Não *She looks him after*.","*Look after* não se separa."],["*We ran **out of** milk.*","Não *We ran out milk*.","Para dizer o que acabou, use *of*."],["*Put **on** your coat.*","Não *Put your coat*.","Sem a segunda peça, a frase diz “ponha o seu casaco”, e fica faltando onde."]]}],
[],
[{r:[["Duas peças, um sentido novo","*give up, find out*"],["Com nome, no fim ou no meio","*turn off the TV, turn the TV off*"],["Com *it* ou *them*, no meio","*turn it off, throw them away*"],["Não se separam","*look after, look for, get off, run out of*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"phrasal",q:"“Não desista!” Complete:",f:"Don’t give ___!",o:["off","up","away"],a:1,why:"Desistir é *give up*."},
{p:"phrorder",q:"“Os brinquedos estão no chão. Guarde!” Qual está certa?",f:"",o:["The toys are on the floor. Put them away!","The toys are on the floor. Put away them!","The toys are on the floor. Put them!"],a:0,why:"*Them* fica entre as duas peças: *put them away*."},
{p:"phrkeep",q:"“Ela cuida dele.” Qual está certa?",f:"",o:["She looks him after.","She looks him.","She looks after him."],a:2,why:"*Look after* não se separa."},
{p:"phrasal",q:"“Abaixe o som.” Complete:",f:"Turn ___ the music.",o:["down","up","off"],a:0,why:"*Turn down* abaixa, *turn up* aumenta e *turn off* desliga."},
{p:"phrkeep",q:"“Ficamos sem pão.” Complete:",f:"We ran out ___ bread.",o:["from","of","with"],a:1,why:"Ficar sem alguma coisa é *run out of*."},
{p:"w:hang-up",q:"“Ela desligou”, no telefone. Complete:",f:"She ___.",o:["turned off","took off","hung up"],a:2,why:"Encerrar a ligação é *hang up*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
phrasal|Eu estou procurando os meus óculos.|procurar = look for; óculos = glasses|I am looking for my glasses.
phrasal|O nosso carro quebrou ontem.|quebrar, aqui = break down|Our car broke down yesterday.
phrasal|Você descobriu o nome dela?|descobrir = find out|{Did you find out|Have you found out} her name?
phrasal|Vista a jaqueta!|vestir = put on|Put {on your jacket|your jacket on|on the jacket|the jacket on}!
phrorder|O rádio está alto. Abaixe!|alto, aqui = loud; abaixar = turn down|The radio is loud. Turn it down!
phrorder|Você pode me buscar?|buscar = pick up|{Can|Could} you pick me up?
phrorder|Estes sapatos são velhos. Jogue fora.|jogar fora = throw away|These shoes are old. Throw them {away|out}.
phrorder|A luz está acesa. Apague!|acesa = on|The light is on. Turn it off!
phrkeep|Quem vai cuidar de nós?|cuidar de = look after|Who {will|is going to} {look after|take care of} us?
phrkeep|Eu perdi a chave e estou procurando por ela.|a chave = it|I {lost|have lost} {my|the} key, and I am looking for it.
phrkeep|Nós ficamos sem arroz.|ficar sem = run out of|We {ran|have run} out of rice.
phrkeep|Desça do ônibus!|descer de = get off|Get off the bus!
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|phrasal|Não desista!|Don't give up!|Don't get up!|Don't grow up!|*Give up* soa “guívâp”, com som de *v*. *Get up* soa “guérâp”.
L|Apague a luz, por favor.|comece com Please|Please turn off the light.#*Turn off* se junta: “târnóf”.
L|Eu vou te buscar às nove.||I will pick you up at nine.#*Pick you up* sai de uma vez: “píkiuâp”.
H|w:turn-down|Abaixe!|Turn it down!|Turn it on!|Turn it around!|Escute o fim: *down* termina em “áun”, *on* é curto, “ón”, e *around* tem um pedaço a mais, “aráund”.
L|Nós ficamos sem tempo.||We ran out of time.#*Out of* vira “áurâv”: o *t* fica fraquinho.
L|Quem cuida dos seus filhos?|cuidar de = look after; filhos = children|Who looks after your children?#*Looks after* se junta: “lúksáfter”.
H|w:put-on|Ela vestiu a camisa.|She put on the shirt.|She put away the shirt.|She cut the shirt.|*Put on* soa “púrón”: o *t* vira um “r” fraco entre as vogais.
L|O voo decolou às dez.||The flight took off at ten.#*Took off* se junta: “tukóf”.
H|phrorder|Jogue fora!|Throw it away!|Throw it a ball!|Show me the way!|*Throw it away* sai num fôlego só, com a força em *way*: “thrôuirâuêi”.
L|Volte amanhã.|voltar = come back|Come back tomorrow.#*Come back*: a boca fecha no *m* e abre direto no *b*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Turn It On",art:"projector",news:[["projector","projetor de cinema"],["film","filme, no rolo"],["power","energia elétrica"],["went out","caiu, apagou"],["plugged in","ligou na tomada"],["voice","voz"],["dark","escuro"]],
G:{alba:["Alba","nome da senhora que cuida do teatro"],throw:["throw away","jogar fora"],plugged:["plug in","ligar na tomada"],ladders:["ladder","escada"],calm:["calm down","acalmar-se"],clara:["Clara","nome da repórter"],"clara's":["Clara's","de Clara"],elena:["Elena Reis","nome da atriz"],reis:["Elena Reis","nome da atriz"],mayor:["mayor","prefeita"],theater:["theater","teatro"],machine:["machine","máquina"],said:["say","dizer"],asked:["ask","perguntar"],nothing:["nothing","nada"],happened:["happen","acontecer"],lights:["light","luz"],out:["out","apagado, fora"],went:["go","ir; go out: apagar"],appeared:["appear","aparecer"],young:["young","jovem"],wall:["wall","parede"],voice:["voice","voz"],heard:["hear","ouvir"],never:["never","nunca"],before:["before","antes"],everybody:["everybody","todo mundo"],away:["away","fora, longe"],crying:["cry","chorar"],film:["film","filme, no rolo"],dark:["dark","escuro"]},
text:[
[["Theo was putting away the ladders when he saw an old machine.","Theo estava guardando as escadas quando viu uma máquina velha."],["“Should I throw it away?” he asked.","“Eu devo jogar fora?”, ele perguntou."],["“No! It is a projector,” said Alba. “It broke down twenty years ago.”","“Não! É um projetor”, disse Alba. “Ele quebrou há vinte anos.”"]],
[["Duarte cleaned it for two days, and he did not give up.","Duarte limpou o projetor por dois dias, e não desistiu."],["Nina plugged it in, but the power went out.","Nina ligou o projetor na tomada, mas a energia caiu."],["“Calm down, everybody,” said Rosa in the dark. “I have a flashlight.”","“Calma, gente”, disse Rosa no escuro. “Eu tenho uma lanterna.”"]],
[["When the lights came back, Alba put on an old film.","Quando a luz voltou, Alba colocou um filme antigo."],["“Turn it on,” she said, “and turn up the volume.”","“Ligue”, disse ela, “e aumente o volume.”"],["A young woman appeared on the wall, and everybody heard her voice.","Uma jovem apareceu na parede, e todo mundo ouviu a voz dela."]],
[["“That is Elena Reis!” said Theo.","“É a Elena Reis!”, disse Theo."],["Clara was crying. She had never heard her grandmother’s voice before.","Clara estava chorando. Ela nunca tinha ouvido a voz da avó."],["The mayor took off her hat and sat down.","A prefeita tirou o chapéu e se sentou."],["“We cannot close this place,” she said.","“Nós não podemos fechar este lugar”, disse ela."]]],
ask:[
{q:"What did Theo want to know?",o:["If he should throw the machine away.","If the machine was Alba’s.","If the machine was expensive."],p:"phrorder",why:"*“Should I throw it away?” he asked.*"},
{q:"What happened when Nina plugged it in?",o:["The power went out.","The film started.","The projector broke."],p:"phrasal",why:"*Nina plugged it in, but the power went out.*"},
{q:"Why was Clara crying?",o:["She heard her grandmother’s voice.","The projector broke down.","The mayor wanted to close the theater."],p:"pastperf",why:"*She had never heard her grandmother’s voice before.*"}],
write:{q:"What did the mayor take off?",start:"She took",pt:"Ela tirou o chapéu.",nota:"",en:"{She|The mayor|The mayor of the city} {took|has taken} {off her hat|her hat off}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"18",title:"Verbos de duas peças",sub:"give up, look for, turn it off",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
