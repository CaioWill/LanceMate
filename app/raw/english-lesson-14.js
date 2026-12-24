/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 14: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Há quanto tempo você está esperando na fila?|fila = line|How long have you been {waiting|standing} in line?
A|Eu estou aprendendo violino há dois anos.|e continua|I have been {{learning|studying|practicing} {|the }violin|learning {|how }to play {|the }violin|taking violin lessons} for two years.
A|Ela está tricotando desde o almoço.|tricotar = knit|She has been knitting since {lunch|lunchtime}.
A|A banda está ensaiando há três horas.|ensaiar = rehearse|The band has been {rehearsing|practicing} for three hours.
A|Você tem praticado ultimamente?|ultimamente = lately|Have you {been practicing|practiced} {lately|recently}?
A|Eu não tenho dormido bem.|nos últimos dias|I have not {been sleeping|slept} well {|lately|recently}.
A|Ele está montando este quebra-cabeça há uma semana.|montar, aqui = do|He has been {doing|working on|putting together|assembling|building} this puzzle for {a|one} week.
A|Elas jogam xadrez desde as duas horas.|e continuam|They have been playing chess since two {|o'clock}.
A|Minha avó escreve no diário há quarenta anos.|e continua; no diário = in her diary|My {grandmother|grandma} has {been {writing in|keeping|writing}|written in|kept} {her|a} {diary|journal} for forty years.
A|Eu estou suando porque estava correndo.|suar = sweat; parou agora há pouco: have been|I am {sweating|sweaty} because I {have been|was} running.
A|Há quanto tempo vocês colecionam selos?|e continuam; colecionar = collect|How long have you {been collecting|collected} stamps?
A|Ela vem trabalhando neste projeto desde março.||She has {been working|worked} on this project since March.
A|O treinador está gritando há vinte minutos.|gritar = shout|The coach has been {shouting|yelling|screaming} for twenty minutes.
A|Nós estamos procurando a agulha há meia hora.|procurar = look for|We have been {looking|searching} for the needle for {half an hour|thirty minutes}.
A|Eles têm treinado para a maratona.|treinar = train|They have been {training|practicing} for the marathon.
A|Há quanto tempo você usa este pincel?|e continua|How long have you {been using|used|had} this {brush|paintbrush}?
A|Nós temos feito muito progresso com a banda.||We have {been making|made} {a lot of|much|great|good|lots of} progress with the band.
A|Ela não tem tocado bateria ultimamente.|bateria = drums|She has not {been playing|played} {|the }drums {lately|recently}.
A|Eu estou costurando esta fantasia desde terça-feira.|costurar = sew; fantasia = costume|I have been sewing this costume since Tuesday.
A|Está chovendo desde ontem.|e continua|It has been raining since yesterday.
B|Qual é o seu hobby preferido?|preferido = favorite|What is your favorite hobby?
B|Eu tenho aula de violino às quintas-feiras.||I have {{a|my} violin {lesson|class}|violin {lessons|classes}} {on Thursdays|every Thursday}.
B|Ele não tem paciência para quebra-cabeças.||He {does not have {|the |any |much }patience|has no patience|is not patient enough} for puzzles.
B|Você sabe jogar xadrez?||{Do you know how to|Can you} play chess?
B|A corrida começa às sete.|corrida = race|The race {starts|begins} at seven {|o'clock}.
B|Ela já correu duas maratonas este ano.|já terminou as duas|She has {already run two marathons|run two marathons {|already}} this year.
B|O barro ainda está molhado.|ainda = still; molhado = wet|The clay is still wet.
B|Quem quebrou o meu pincel?||Who broke my {brush|paintbrush}?
B|Ela ganhou a corrida?|passado|Did she win the race?
B|Nós não fizemos nenhum progresso hoje.|fazer progresso = make progress|We {did not make any|made no|have not made any|have made no} progress today.
B|Quem colecionava estes selos?|antes, não mais|Who {used to collect|collected} these stamps?
B|Pratique todos os dias!||Practice every day!
B|O clube de xadrez tem um projeto novo.||The chess club has a new project.
B|Ela tricotou este cobertor para o bebê.|passado|She {knitted|knit} this blanket for the baby.
B|Por que você não entra em uma banda?|entrar em = join|Why {don't you|do you not|not} join a band?
B|Eu não consigo costurar sem agulha.||I can not sew without a needle.
B|Quantas maratonas você já correu?|na vida, até hoje|How many marathons have you {|already|ever} {run|done|run in|completed}?
B|O treinador tem muita paciência com as crianças.||The coach {has {a lot of|lots of|much|great} patience|is very patient} with {the {children|kids}|children|kids}.
B|Alguém está lendo o meu diário!||Someone is reading my {diary|journal}!
B|As minhas mãos estão suando.||My hands are {sweating|sweaty}.
C|Há quanto tempo você toca violino?|e continua|How long have you {been playing|played} {|the }violin?
C|Eu estou tentando ligar para você a manhã toda!|tentar = try|I have been trying to {call|phone|reach|ring} you {all morning {|long}|the whole morning}!
C|Ela tem feito progresso nas aulas de bateria.|bateria = drums|She has {been making|made} progress {in|with} {{her|the} drum {lessons|classes}|drum class}.
C|O que vocês têm feito ultimamente?||What have you {been {doing|up to}|done} {lately|recently}?
C|Os pincéis dele estão sujos porque ele estava pintando.|sujo = dirty; parou agora há pouco: has been|His {brushes|paintbrushes} are dirty because he {has been|was} painting.
C|Ela faz tigelas de barro.|tigela = bowl|She makes {clay bowls|bowls {out of|of|from|with} clay}.
C|Você já terminou o quebra-cabeça?||{Have you {finished the puzzle {|yet|already}|already finished the puzzle}|Did you {already finish the puzzle|finish the puzzle {|yet|already}}|Are you done with the puzzle {|yet|already}}?
C|Cuidado com a agulha!|cuidado = be careful|{Be careful with|Careful with|Watch out for|Mind|Watch} the needle!
C|O clube abre aos sábados?||{Does the club open|Is the club open} on {Saturdays|Saturday}?
C|A corrida do clube foi cancelada por causa da chuva.|por causa de = because of|The {club|club's} race was canceled because of the rain.
C|Ele coleciona selos desde criança.|e continua; desde criança = since he was a child|He has {been collecting|collected} stamps since {he was {a {child|kid|boy}|little|young}|childhood}.
C|Costurar pede paciência.|pedir, aqui = take|Sewing {takes|requires|needs|demands} patience.
C|Quanto custa uma aula de bateria?|bateria = drums|How much {does {a|one} drum {lesson|class} cost|is {a|one} drum {lesson|class}|do drum {lessons|classes} cost|are drum {lessons|classes}}?
C|Faz três dias que ela não pratica.|e continua|{She has not {practiced|been practicing} {for|in} three days|It has been three days since she {last |}practiced}.
C|Que hobby você começou este ano?||{Which|What} hobby did you {start|begin|take up} this year?
C|O projeto de barro está quase pronto.|quase = almost; pronto = ready|The clay project is {almost|nearly} {ready|done|finished|complete}.
C|Você ainda escreve no seu diário?|ainda = still|{Do you still write|Are you still writing} in your {diary|journal}?
C|Tricotar é um hobby caro?||Is knitting an expensive hobby?
C|Quem é o treinador do seu time?||Who is {your team's coach|the coach of your team|the coach {on|for} your team}?
C|Por que ele está suando tanto?|tanto = so much|Why is he sweating {so much|that much|so hard|like that}?
D|Se você praticar todos os dias, vai tocar na banda.||If you practice every day, you {will|are going to} play in the band.
D|Quando eu cheguei, a corrida já tinha terminado.||When I {arrived|got {there|here}}, the race {had already {finished|ended}|was already over}.
D|O homem que ganhou a maratona é meu vizinho.||The man {who|that} won the marathon is my neighbor.
D|Ela tricotava enquanto o bebê dormia.|antes, não mais|She {used to knit|knitted|would knit|was knitting} while the baby {was {sleeping|asleep}|slept}.
D|Este é o quebra-cabeça mais difícil que eu já fiz.|fazer = do|This is the {hardest|most difficult} puzzle {that|} I have ever {done|made|put together}.
D|Você não deveria ler o diário dela.||You should not {read|be reading} her {diary|journal}.
D|Se eu tivesse mais paciência, aprenderia a costurar.||If I {had more patience|were more patient|was more patient}, I would learn {|how }to sew.
D|Os selos foram roubados ontem à noite.||The stamps were stolen last night.
D|O treinador deve estar bravo. Nós perdemos!|tenho quase certeza; bravo = angry|The coach must be {angry|mad}. We lost!
D|A bateria faz mais barulho que o violino.|bateria = drums; barulho = noise|The drums {make more noise|are {louder|noisier}} than the violin.
D|Você não precisa comprar um pincel novo.|não é necessário|You do not {have|need} to buy a new {brush|paintbrush}.
D|Nós vamos entrar no clube de xadrez.|plano; entrar em = join|We are {going to join|joining} the chess club.
D|Eu estava procurando a agulha quando achei um selo.|procurar = look for|I was {looking|searching} for the needle when I found a stamp.
D|Ela nunca perdeu uma aula.|a vida toda; perder, aqui = miss|She has never missed a {lesson|class}.
D|Esta xícara foi feita de barro.|xícara = cup|This {cup|mug} was made {of|from|out of|with} clay.
D|O projeto é tão importante quanto o salário.||The project is as important as the salary.
D|Talvez o clube feche no verão.|talvez, aqui = might|{The club {might|may} {close|be closed}|Maybe the club {will {close|be closed}|closes}} {in|during|for} {|the }summer.
D|Ela começou a suar antes da entrevista.||She {started|began} {sweating|to sweat} before the interview.
D|O meu hobby é mais barato que o seu.||My hobby is cheaper than yours.
D|Os meus amigos colecionam cartazes de filmes.|cartaz = poster|My friends collect {movie|film} posters.
E|Eu tenho pensado em você.|pensar em = think about|I have been thinking {about|of} you.
E|Quem está usando o meu computador?||Who is using my computer?
E|Ela não tem se sentido bem ultimamente.|sentir-se = feel|She has not {been feeling|felt} {well|good} {lately|recently}.
E|Vocês estão esperando há muito tempo?|e continuam|Have you been waiting {|for} {long|a long time}?
E|Eu não fiz muito progresso hoje.||I {did not make|have not made} {much|a lot of} progress today.
E|Eu conheço o treinador há dez anos.|e continua|I have known the coach for ten years.
E|Por que os seus olhos estão vermelhos? Você estava chorando?|vermelho = red; até agora há pouco: have been|Why are your eyes red? {Have you been|Were you} crying?
E|Nós pintamos três paredes hoje.|até agora; parede = wall|We {have painted|painted} three walls today.
E|Eu não como desde o café da manhã.|e continua|I have not {eaten {|anything }|had {anything|food} }since breakfast.
E|O vizinho está tocando violino desde a meia-noite!||{The|My|Our} neighbor has been playing {|the }violin since midnight!
E|Não toque no barro! Ele está molhado.|tocar em = touch|Do not touch the clay! It is wet.
E|Você aprendeu alguma coisa nova este ano?|até agora|{Have you learned|Did you learn} {anything|something} new this year?
E|Está frio há três dias.|e continua|It has been cold for three days.
E|As crianças estão quietas. O que elas estão fazendo?|quieto = quiet|The {children|kids} are quiet. What are they doing?
E|Se a corrida for cancelada, nós vamos ficar em casa.||If the race {is|gets} canceled, we {will|are going to} stay {at |}home.
E|Eu prometo que não vou contar para ninguém.|contar = tell|I promise {that|} I {will not tell {anyone|a soul}|will tell {no one|nobody}|am not going to tell anyone}.
E|Ela cozinha bem porque tem praticado.||She cooks well because she has {been practicing|practiced}.
E|Nós não nos falamos desde o casamento.|e continua; falar-se = talk|We have not {talked|spoken|been talking|been speaking} {|to each other} since the wedding.
E|Onde você estava? Eu estou te procurando há uma hora!||Where {were you|have you been}? I have been {looking|searching} for you for {an|one} hour!
E|Esta banda é a melhor do clube.||This {band is the best {|one|band}|is the best band} {in|at|of} the club.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["hobby","hobby, passatempo","my favorite hobby",/\bhobb(y|ies)\b/],
["project","projeto","work on a project",/\bprojects?\b/],
["chess","xadrez","play chess",/\bchess\b/,"Camisa xadrez é outra coisa: *plaid shirt*."],
["puzzle","quebra-cabeça","do a puzzle",/\bpuzzles?\b/],
["band","banda","play in a band",/\bbands?\b/],
["drum","tambor, bateria","play the drums",/\bdrums?\b/,"A bateria de música é *drums*, com *s*. A do celular é *battery*."],
["violin","violino","play the violin",/\bviolins?\b/,"Não é violão. Violão é *guitar*."],
["lesson","aula, lição","a violin lesson",/\blessons?\b/],
["practice","praticar, treino","practice every day",/\bpractic(e|es|ed|ing)\b/],
["knit","tricotar","knit a sweater",/\bknit(s|ted|ting)?\b/,"O *k* não tem som: “nit”."],
["sew","costurar","sew a button",/\bsew(s|ed|n|ing)?\b/,"Soa “sôu”, igual a *so*."],
["needle","agulha","needle and thread",/\bneedles?\b/],
["collect","colecionar, juntar","collect coins",/\bcollect(s|ed|ing)?\b/],
["stamp","selo","a letter with a stamp",/\bstamps?\b/],
["clay","barro, argila","a clay pot",/\bclay\b/],
["brush","pincel, escova","paint with a brush",/\b(paint)?brush(es)?\b/],
["marathon","maratona","run a marathon",/\bmarathons?\b/],
["race","corrida","win the race",/\braces?\b/,"É a competição. O exercício de correr é *running*."],
["coach","treinador, técnico","a soccer coach",/\bcoach(es)?\b/],
["sweat","suar, suor","sweat a lot",/\bsweat(s|ed|ing|y)?\b/,"Soa “suét”. *Sweet*, doce, soa “suít”."],
["diary","diário","write in my diary",/\bdiar(y|ies)\b/],
["patience","paciência","have patience",/\bpatience\b/,"*Patient* é a pessoa paciente, e também o paciente do hospital."],
["lately","ultimamente","lately I've been tired",/\blately\b/,"*Late* é tarde. *Lately* é nos últimos tempos."],
["progress","progresso","make progress",/\bprogress\b/,"Não vai para o plural, e se “faz” com *make*."],
["club","clube","join a club",/\bclubs?\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Há quanto tempo você está esperando?” Como você diria?",["How long are you waiting?","How long have you been waiting?","How long time you wait?"],1,"Começou antes e continua: *have been waiting*. Errar neste passo não conta."]}],
[{r:[["*I am waiting.*","Estou esperando, agora."],["*I have been waiting for an hour.*","Estou esperando há uma hora."],["*It has been raining since Monday.*","Está chovendo desde segunda."]]},
 {q:["d1","O que muda da primeira para a segunda frase?",["A segunda conta desde quando ou há quanto tempo","A segunda já acabou"],0,"A espera começou uma hora atrás e ainda não terminou."]},
 {q:["d2","Na segunda frase, quais peças vêm antes de *an hour*?",["*am* e *waiting*","*have*, *been*, *waiting* e *for*"],1,"São três peças do verbo, e *for* conta o tempo."]}],
[{t:"Para uma ação que começou antes e **ainda não parou**, use *have been* ou *has been* + verbo com *-ing*."},
 {h:"Afirmar"},{r:[["Estou esperando há uma hora","*I **have been waiting** for an hour.*"],["Ela está dormindo desde as nove","*She **has been sleeping** since nine.*"]]},
 {h:"Perguntar e negar"},{r:[["Há quanto tempo você está aqui esperando?","***How long have** you **been waiting** here?*"],["Eu não tenho dormido bem","*I **have not been sleeping** well.*"]]},
 {t:"“Tenho dormido mal”, “tenho pensado nisso”: esse “tenho” do português é o mesmo *have been*. Com ele combina *lately*, ultimamente."},{t:"Serve também para o que parou agora há pouco e deixou sinal: *Your eyes are red. **Have** you **been crying**?*"}],
[{r:[["*I **have been** waiting for an hour.*","Não *I am waiting for an hour*.","O português usa o presente. O inglês precisa mostrar o começo: *have been*."],["*She has been working.*","Não *She has been work*.","Depois de *been*, a ação leva *-ing*."],["*I have **known** her for years.*","Não *I have been knowing her*.","*Know*, *want* e *like* não levam *-ing*."],["*I have read two books.*","Não *I have been reading two books*.","Contou quantos e terminou? Então é *have* + a terceira forma."]]}],
[],
[{r:[["Ainda está acontecendo","*have been* + *-ing*"],["Há quanto tempo?","*How long have you been* + *-ing*"],["Quantos já terminou","*have* + terceira forma: *I have read two books*"],["Know, want, like","sem *-ing*: *I have known her for years*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"perfcont",q:"Complete:",f:"She ___ for two hours. She is still in her room.",o:["has been studying","is studying","has been study"],a:0,why:"Começou há duas horas e continua: *has been studying*."},
{p:"perfcont",q:"“Há quanto tempo está chovendo?” Qual está certa?",f:"",o:["How long is it raining?","How long does it rain?","How long has it been raining?"],a:2,why:"A chuva começou antes e ainda não parou: *has it been raining*."},
{p:"perfcont",q:"Complete:",f:"I have not ___ well lately.",o:["sleep","been sleeping","be sleeping"],a:1,why:"As três peças são *have*, *been* e *sleeping*."},
{p:"perfcount",q:"Você terminou três cartas. Qual está certa?",f:"",o:["I have written three letters.","I have been writing three letters.","I am writing three letters."],a:0,why:"Contou quantas terminou: *have written*."},
{p:"perfcount",q:"“Eu conheço a Nina há dois anos.” Complete:",f:"I ___ Nina for two years.",o:["have been knowing","have known","know"],a:1,why:"*Know* não leva *-ing*: *have known*."},
{p:"w:lately",q:"Complete com “ultimamente”:",f:"What have you been doing ___?",o:["later","late","lately"],a:2,why:"*Lately* é ultimamente. *Later* é mais tarde."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
perfcont|Eles estão conversando há uma hora.|conversar = talk|They have been {talking|chatting} for {an|one} hour.
perfcont|Há quanto tempo o bebê está chorando?||How long has the baby been crying?
perfcont|Ela está estudando desde as oito.||She has been studying since eight {|o'clock}.
perfcont|Eu tenho trabalhado demais.|demais = too much|I have been working too {much|hard}.
perfcont|Nós não temos viajado ultimamente.||We have not {been traveling|traveled} {lately|recently}.
perfcont|Você está correndo há muito tempo?|e continua|Have you been running {for a long time|a long time|long|for long}?
perfcount|Eu já escrevi cinco páginas.|já terminei; página = page|I have {already written five pages|written five pages {|already}}.
perfcount|Nós conhecemos a Rosa há anos.|e continua|We have known Rosa for {|many }years.
perfcount|Ele tem este relógio desde 2010.|e continua; é de pulso|He has had this {watch|clock} since 2010.
perfcount|Ela já ligou três vezes hoje.|já aconteceu; vez = time|She has {already called three times|called three times {|already}} today.
perfcount|Eu sempre quis um cachorro.|a vida toda|I have always wanted a dog.
perfcount|Quantas xícaras de café você tomou hoje?|até agora; xícara = cup|How many cups of coffee {have you {had|drunk}|did you {have|drink}} today?
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|perfcont|Eu estou esperando há uma hora.|I’ve been waiting for an hour.|I’m waiting for an hour.|I was waiting for an hour.|*I’ve been* sai rápido, “áivbin”, e *been* é fraco. Em *I’m* a boca fecha no “m”.
L|Ela está dormindo desde as nove.||She has been sleeping since nine.#*Been* falado rápido soa “bin”.
L|Há quanto tempo você está aqui esperando?|aqui = here|How long have you been waiting here?#*Have you been* se junta: “rêviubin”.
H|perfcount|Eu li dois livros este mês.|I’ve read two books this month.|I’ve been reading two books this month.|I read two books a month.|Se houvesse *been reading*, você ouviria mais duas sílabas antes de *two*.
L|Eles estão treinando há um ano.|treinar = train|They have been training for a year.#*For a year* sai colado: “forâíar”.
H|w:sweat|Esta camisa está coberta de suor.|This shirt is covered in sweat.|This shirt is covered in sweets.|This shirt is covered in sweaters.|*Sweat* tem “é” aberto: “suét”. *Sweet* tem “i” comprido.
L|Eu não tenho praticado ultimamente.|praticar = practice|I have not been practicing lately.#*Lately*: o *t* quase some, “leitli”.
L|A banda tem feito progresso.||The band has been making progress.#*Progress* tem a força no começo: “PRÓgres”.
H|w:sew|Ela sabe costurar.|She can sew.|She can sue.|She can see.|*Sew* soa igual a *so*. *Sue* tem som de “u”.
L|Onde está a minha agulha?||Where is my needle?#*Needle* termina com “dol” bem curto: “nídol”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Woman in the Last Row",art:"alba",news:[["take care of","cuidar de"],["place","lugar"],["somebody","alguém"],["move","mexer-se"],["quietly","baixinho"]],
G:{theater:["theater","teatro"],row:["row","fileira"],stage:["stage","palco"],costumes:["costume","figurino"],alba:["Alba","nome de mulher"],has:["have","ter"],hid:["hide","esconder-se"],stood:["stand","ficar de pé"],sang:["sing","cantar"],sat:["sit","sentar"],started:["start","começar"],moved:["move","mexer-se"],answered:["answer","responder"],smiled:["smile","sorrir"],back:["back","de volta"],night:["night","noite"],only:["only","só"],taking:["take care of","cuidar de"],care:["take care of","cuidar de"],piano:["piano","piano"],ran:["run","correr"],down:["down","para baixo; sit down: sentar"],behind:["behind","atrás de"],light:["light","luz"]},
text:[
[["The next Saturday, they went back to the theater at night.","No sábado seguinte, eles voltaram ao teatro à noite."],["“Somebody has been using this place,” said Nina.","“Alguém tem usado este lugar”, disse Nina."],["“And somebody has been playing the piano,” said Mr.\u00a0Duarte.","“E alguém tem tocado o piano”, disse o senhor Duarte."]],
[["They hid behind the last row and waited.","Eles se esconderam atrás da última fileira e esperaram."],["“How long have we been sitting here?” Theo whispered.","“Há quanto tempo a gente está sentado aqui?”, cochichou Theo."],["“Only ten minutes,” said Rosa. “You have no patience!”","“Só dez minutos”, disse Rosa. “Você não tem paciência!”"]],
[["Suddenly, a small light moved on the stage.","De repente, uma luz pequena se mexeu no palco."],["An old woman came in with a brush and a bag of costumes.","Uma senhora entrou com uma escova e um saco de figurinos."],["She sat down, found her needle, and started to sew.","Ela se sentou, achou a agulha e começou a costurar."],["Then she sang quietly.","Então ela cantou baixinho."]],
[["Biscuit ran to her, and she smiled.","Biscuit correu até ela, e ela sorriu."],["Nina stood up. “How long have you been living here?” she asked.","Nina se levantou. “Há quanto tempo a senhora mora aqui?”, ela perguntou."],["“I do not live here,” the woman answered. “My name is Alba.","“Eu não moro aqui”, respondeu a mulher. “Meu nome é Alba."],["I have been taking care of this theater for thirty years.”","Eu cuido deste teatro há trinta anos.”"]]],
ask:[
{q:"Why did they go back to the theater?",o:["Somebody had been using the place.","Theo had lost his key.","They wanted to see a play."],p:"perfcont",why:"Nina diz: *Somebody has been using this place.*"},
{q:"What did Alba do on the stage?",o:["She sewed and sang.","She played the drums.","She cleaned the seats."],p:"w:sew",why:"*She sat down, found her needle, and started to sew. Then she sang quietly.*"},
{q:"Is Alba still taking care of the theater?",o:["Yes, she started thirty years ago.","No, she stopped thirty years ago.","No, she lives in another city."],p:"perfcont",why:"*I have been taking care of this theater*: começou há trinta anos e continua."}],
write:{q:"What has Alba been doing for thirty years?",start:"She has",pt:"Ela tem cuidado do teatro.",nota:"",en:"{She|Alba} has been {taking care of|looking after|caring for|cleaning|protecting} {the|this} {theater|place|old theater} {|for thirty years}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"14",title:"Há quanto tempo você está…?",sub:"have been waiting, how long",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
