/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 22: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu queria ser mais alto.|queria, aqui = I wish; alto = tall|I wish {|that }I {were|was} taller.
A|Eu queria ter asas.|asa = wing|I wish {|that }I had wings.
A|Eu mandei consertar os freios.|mandar consertar = have … fixed; freio = brake|I {had|got} {the|my} brakes {fixed|repaired}.
A|Eu preciso cortar o cabelo.|outra pessoa corta = have my hair cut|I need to {{have|get} my hair cut|{get|have} a haircut}.
A|Eu queria saber a resposta.|queria, aqui = I wish|I wish {|that }I knew the answer.
A|Ela queria poder voar.|queria, aqui = she wishes|She wishes {|that }she could fly.
A|Nós mandamos traduzir a carta.|traduzir = translate|We {had|got} the letter translated.
A|Eu queria ter estudado mais.|desejo sobre o passado|I wish {|that }I had studied {more|harder}.
A|Ele mandou inspecionar a casa.|inspecionar = inspect|He {had|got} {the|his} house inspected.
A|Eu queria que você estivesse aqui.||I wish {|that }you were here.
A|Onde você mandou fazer esse terno?|terno = suit; fazer = make|Where did you {have|get} {that|this} suit made?
A|Eu queria não precisar de óculos.|óculos = glasses|I wish {|that }I did not need glasses.
A|Ela mandou tingir o vestido.|tingir = dye|She {had|got} {the|her} dress dyed.
A|Eu queria ter cabelo cacheado.|cacheado = curly|I wish {|that }I had curly hair.
A|Nós precisamos mandar aparar a grama.|aparar = trim; grama = grass|We need to {have|get} the grass {trimmed|cut}.
A|Eu queria que houvesse paz.|paz = peace; houvesse vem de there is|I wish {|that }there {were|was} peace.
A|Ele mandou afiar as facas.|afiar = sharpen|He {had|got} the knives sharpened.
A|Eu queria ter mais lembranças dela.|lembrança = memory|I wish {|that }I had more memories of her.
A|Você pode mandar embrulhar o presente?|embrulhar = wrap|{Can|Could} you {have|get} the {gift|present} wrapped?
A|Eu queria ter uma memória melhor.|memória = memory|I wish {|that }I had a better memory.
B|Os freios não funcionam.||The brakes {do not work|are not working}.
B|O mecânico está ocupado?|mecânico = mechanic|Is the mechanic busy?
B|O meu pai tem barba.|barba = beard, com a|My {father|dad} has a beard.
B|Ele se barbeia todo dia.|se barbear = shave|He shaves {every day|daily}.
B|O barbeiro é bom?|barbeiro = barber|Is the barber {|any }good?
B|O eletricista não veio.|eletricista = electrician|The electrician {did not come|has not come}.
B|Tem um cano quebrado na cozinha.|cano = pipe|There is a broken pipe in the kitchen.
B|A moldura é de madeira.|moldura = frame|The frame is {made of wood|wooden|wood}.
B|Não ande na grama.||{Do not walk on|Keep off} the grass.
B|Eu sou muito grato.|grato = grateful|I am very {grateful|thankful}.
B|Você se arrepende disso?|se arrepender de = regret; disso, aqui = it|Do you regret {it|that|this}?
B|Que belo corte de cabelo!|corte de cabelo = haircut; belo, aqui = nice|{What a {nice|great|beautiful} haircut|{Nice|Great} haircut}!
B|Este pássaro tem uma asa quebrada.||This bird has a broken wing.
B|Onde estão os meus óculos?||Where are my glasses?
B|Lustre os sapatos.|lustrar = polish|{Polish|Shine} {the|your} shoes.
B|Você pode traduzir isto?||{Can|Could} you translate {this|it}?
B|Eles inspecionaram os canos.||They {inspected|have inspected|checked} the pipes.
B|Eu afiei a faca.||I {sharpened|have sharpened} the knife.
B|Eu só quero paz.||I {just|only} want peace.
B|O terno é caro demais?||Is the suit too expensive?
C|O barbeiro aparou a minha barba.||The barber trimmed my beard.
C|Eu me arrependo deste corte de cabelo.||I regret this haircut.
C|O mecânico inspecionou os freios.||The mechanic {inspected|checked} the brakes.
C|Ela mandou tingir o cabelo cacheado.||She {had|got} her curly hair dyed.
C|Nós mandamos lustrar a moldura.||We {had|got} the frame polished.
C|Eu queria que o mecânico estivesse aqui.||I wish {|that }the mechanic {were|was} here.
C|Ele se barbeou e vestiu um terno.|vestir = put on|He shaved and put on a suit.
C|Eu sou grato por estas lembranças.|grato por = grateful for|I am {grateful|thankful} for these memories.
C|Ela embrulhou os óculos em papel.||She wrapped {the|her} glasses in paper.
C|Eu não deveria ter me barbeado. Eu me arrependo disso.|disso, aqui = it|I should not have shaved. I regret {it|that|this}.
C|O eletricista quebrou um cano.||The electrician {broke|has broken} a pipe.
C|Eu queria não ter tingido o meu cabelo cacheado.||I wish {|that }I had not dyed my curly hair.
C|Ele aparou a grama em paz.||He {trimmed|cut} the grass in peace.
C|Este barbeiro faz um bom corte de cabelo.|fazer, aqui = give|This barber {gives|does} {a good haircut|good haircuts}.
C|Eu queria ter chamado um eletricista.|chamar = call|I wish {|that }I had called an electrician.
C|Nós mandamos embrulhar a moldura.||We {had|got} the frame wrapped.
C|O pássaro machucou a asa.|a asa do pássaro = its wing|The bird {hurt|injured} its wing.
C|Eu lustrei a mesa e afiei as facas.||I polished the table and sharpened the knives.
C|Eu tingi a minha barba.||I {dyed|have dyed} my beard.
C|Nós somos gratos por você ter traduzido a carta.|por você ter, aqui = that you|We are {grateful|thankful} {that|because} you translated the letter.
D|Embora o terno fosse caro, ele o comprou.||{Although|Even though|Though} the suit was expensive, he bought it.
D|Você sabe onde eu posso mandar consertar os meus óculos?||Do you know where I can {have|get} my glasses {fixed|repaired}?
D|Ela disse que o mecânico era honesto.||She said {that |}the mechanic was honest.
D|Se eu tivesse asas, eu voaria até você.|até você = to you|If I had wings, I would fly to you.
D|O homem cuja barba era branca sorriu.||The man whose beard was white smiled.
D|Os canos já tinham sido inspecionados.||The pipes had already been {inspected|checked}.
D|Você se arrepende de ter tingido o cabelo?|ter tingido, aqui = dyeing|Do you regret {dyeing|having dyed} your hair?
D|O barbeiro está trabalhando desde as oito.||The barber has been working since eight{| o'clock}.
D|Não tem grama suficiente para os cavalos.||There is not enough grass for the horses.
D|Eu tive que traduzir a carta inteira.||I had to translate the {whole|entire} letter.
D|Você se importaria de embrulhar isto?||Would you mind wrapping {this|it}?
D|Os freios pararam de funcionar de repente.||The brakes {suddenly stopped working|stopped working suddenly}.
D|Ele não sabe afiar uma faca.|saber fazer = know how to|He does not know how to sharpen a knife.
D|O eletricista vai aparecer às dez?|aparecer = show up|{Will the electrician show up|Is the electrician {going to show|showing} up} at ten?
D|A moldura foi feita à mão.|à mão = by hand|The frame was made by hand.
D|O cabelo dela é mais cacheado que o meu.|cacheado = curly|Her hair is {curlier|more curly} than mine.
D|Ele não se barbeia há duas semanas.||He has not shaved {for|in} two weeks.
D|Se acalme. Eu preciso de paz.||Calm down. I need {|some }peace.
D|Ela me pediu para lustrar a mesa.||She asked me to polish the table.
D|Este é o pior corte de cabelo da minha vida.||This is the worst haircut {of|in} my life.
E|Eu queria poder dormir mais.||I wish {|that }I could sleep {more|longer}.
E|Você precisa mandar trocar a bateria.|trocar = replace|You need to {have|get} the battery {replaced|changed}.
E|Eu queria que hoje fosse sexta-feira.||I wish {|that }{today|it} {were|was} Friday.
E|Eu sou grato pela sua ajuda.||I am {grateful|thankful} for your help.
E|Onde você corta o cabelo?|outra pessoa corta|Where do you {{have|get} your hair cut|{get|have} your hair done|get your {haircut|haircuts}}?
E|Eu queria não ter comido tanto.|tanto = so much|I wish {|that }I had not eaten {so|that} much.
E|Ela tem boa memória.||She has a {good|great} memory.
E|Quanto custa aparar a barba?|a barba, aqui = a beard|How much does it cost to {trim {a|my|the} beard|have {a|my} beard trimmed|get {a|my} beard trimmed}?
E|Nós vamos mandar pintar a casa em maio.||We {are going to|will} {have|get} the house painted in May.
E|Eu queria falar inglês melhor.|melhor, no fim|I wish {|that }I {spoke|could speak} {English better|better English}.
E|Eu mandei consertar o meu celular ontem.||I {had|got} my {phone|cell phone} {fixed|repaired} yesterday.
E|Você gostaria de um café?||Would you like {a|some|a cup of} coffee?
E|Eu queria que você não fumasse.||I wish {|that }you did not smoke.
E|Não se preocupe com isso.||Do not worry about {it|that|this}.
E|A que horas a loja fecha?||{What time|When} does the {store|shop} close?
E|Eu queria que nós tivéssemos mais tempo.||I wish {|that }we had more time.
E|Eles mandaram entregar o sofá.|entregar = deliver|They {had|got} the {sofa|couch} delivered.
E|Que pena! Eu queria poder ficar.|que pena = what a pity|What a {pity|shame}! I wish {|that }I could stay.
E|Eu não cortei o cabelo este mês.|outra pessoa corta; este mês ainda não acabou|I {have not {had|gotten} {my hair cut|a haircut}|did not {have|get} {my hair cut|a haircut}} this month.
E|Obrigado por tudo. Boa sorte!||{Thank you|Thanks} for everything. Good luck!
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["haircut","corte de cabelo","a new haircut",/\bhaircuts?\b/],
["barber","barbeiro","go to the barber",/\bbarbers?\b/],
["mechanic","mecânico","a good mechanic",/\bmechanics?\b/,"O *ch* soa “k”: “mecÉnic”."],
["electrician","eletricista","call an electrician",/\belectricians?\b/,"Soa “iléctríxan”."],
["brake","freio","check the brakes",/\bbrakes?\b/,"Soa igual a *break*, quebrar."],
["pipe","cano","a broken pipe",/\bpipes?\b/],
["beard","barba","a long beard",/\bbeards?\b/,"Com *a*: *he has a beard*."],
["shave","barbear-se, raspar","shave every day",/\bshav(e|es|ed|ing)\b/,"Sem *yourself*: *he shaves*."],
["trim","aparar","trim my beard",/\btrim(s|med|ming)?\b/],
["dye","tingir","dye my hair",/\bdy(e|es|ed|eing)\b/,"Soa igual a *die*, morrer."],
["polish","lustrar, polir","polish the shoes",/\bpolish(es|ed|ing)?\b/],
["wrap","embrulhar","wrap a gift",/\bwrap(s|ped|ping)?\b/,"O *w* não soa: “rép”."],
["frame","moldura","a picture frame",/\bframes?\b/],
["sharpen","afiar, apontar","sharpen a knife",/\bsharpen(s|ed|ing)?\b/],
["translate","traduzir","translate a letter",/\btranslat(e|es|ed|ing)\b/],
["inspect","inspecionar","inspect the house",/\binspect(s|ed|ing)?\b/],
["suit","terno","a dark suit",/\bsuits?\b/,"Soa “sut”, com o *u* comprido."],
["glasses","óculos","a pair of glasses",/\bglasses\b/,"Sempre no plural: *my glasses **are** here*."],
["grass","grama","cut the grass",/\bgrass\b/],
["regret","arrepender-se de","regret a choice",/\bregret(s|ted|ting)?\b/,"Vai direto, sem *of*: *I regret it*."],
["memory","memória, lembrança","good memories",/\bmemor(y|ies)\b/],
["grateful","grato","grateful for your help",/\bgrateful\b/],
["wing","asa","a broken wing",/\bwings?\b/],
["peace","paz","live in peace",/\bpeace\b/,"Soa igual a *piece*, pedaço."],
["curly","cacheado","curly hair",/\bcurl(y|ier|iest)\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu queria ter um carro.” É só um desejo, você não tem. Como diria?",["I wish I have a car.","I wish I had a car.","I wish to have had a car."],1,"Depois de *I wish*, o verbo volta um passo para o passado: *have* vira *had*. Errar neste passo não conta."]}],
[{r:[["*I **wish** I **had** wings.*","Eu queria ter asas. Mas não tenho."],["*I **wish** I **had studied**.*","Eu queria ter estudado. Mas não estudei."],["*I **had** my car **fixed**.*","Eu mandei consertar o carro. Outra pessoa consertou."]]},
 {q:["d1","*I wish you were here.* A pessoa está aqui?",["Sim","Não"],1,"*I wish* fala do contrário da realidade."]},
 {q:["d2","*I had my hair cut.* Quem cortou?",["Eu mesmo","Outra pessoa"],1,"*Have* + a coisa + o verbo: alguém faz por você."]}],
[{t:"**Desejo:** depois de *I wish*, volte um passo no tempo."},
 {t:"Pode pôr *that* depois de *wish*, mas quase ninguém põe na conversa."},
 {r:[["agora","I wish I **knew**."],["poder","I wish I **could** stay."],["ser, estar","I wish I **were** taller."],["não","I wish I **did not** need glasses."],["passado","I wish I **had studied**."]]},
 {h:"Mandar fazer"},{t:"A ordem é: **have + a coisa + o verbo na terceira forma**."},
 {r:[["ontem","I **had** the car **fixed**."],["preciso","I need to **have** my hair **cut**."],["vou","I will **have** the house **painted**."]]},
 {t:"Na conversa, *get* faz o mesmo papel: *I got my car fixed*."}],
[{r:[["*I wish I **knew**.*","Não *I wish I know*.","O verbo volta um passo: *know*, *knew*."],["*I wish I **could** go.*","Não *I wish I can go*.","*Can* vira *could*."],["*I **had** my hair **cut**.*","*I cut my hair* quer dizer que você mesmo cortou.","Se foi outra pessoa, use *have* ou *get*."],["*I had the car **fixed**.*","Não *I had fixed the car*, que é “eu tinha consertado”.","A coisa fica no meio."]]}],
[],
[{r:[["Desejo de agora","*I wish I **had** time. I wish I **could** stay.*"],["Desejo sobre o passado","*I wish I **had called** you.*"],["Mandar fazer","*I **had** the roof **fixed**.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"wish",q:"“Eu queria ter mais tempo.” Complete:",f:"I wish I ___ more time.",o:["have","had","will have"],a:1,why:"Depois de *I wish*, *have* vira *had*."},
{p:"wish",q:"“Eu queria poder ficar.” Complete:",f:"I wish I ___ stay.",o:["could","can","will"],a:0,why:"Depois de *I wish*, *can* vira *could*."},
{p:"wishhad",q:"“Eu queria ter ligado para ela.” Já passou. Complete:",f:"I wish I ___ her.",o:["called","call","had called"],a:2,why:"Desejo sobre o passado: *had* e a terceira forma."},
{p:"havedone",q:"Outra pessoa pintou a sua casa. O que você diz?",f:"",o:["I painted my house.","I had painted my house.","I had my house painted."],a:2,why:"*Have*, a coisa no meio e o verbo no fim."},
{p:"havedone",q:"“Eu preciso mandar consertar o relógio.” Complete:",f:"I need to have the clock ___.",o:["fixed","fix","fixing"],a:0,why:"No fim vai a terceira forma: *fixed*."},
{p:"w:regret",q:"“Ela se arrepende disso.” Qual está certa?",f:"",o:["She regrets of it.","She regrets it.","She regrets herself."],a:1,why:"*Regret* vai direto: *regret it*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
wish|Eu queria ter um cachorro.|queria, aqui = I wish|I wish {|that }I had a dog.
wish|Eu queria poder te ajudar.|queria, aqui = I wish|I wish {|that }I could help you.
wish|Eu queria que fosse verão.||I wish {|that }it {were|was} summer.
wish|Eu queria que ela morasse perto.|perto = nearby|I wish {|that }she lived {nearby|close|near here}.
wishhad|Eu queria ter ido com você.|já passou|I wish {|that }I had gone with you.
wishhad|Eu queria ter visto o jogo.|já passou|I wish {|that }I had {seen|watched} the {game|match}.
wishhad|Eu queria não ter dito isso.|já passou|I wish {|that }I had not said {that|this|it}.
wishhad|Ela queria ter comprado a casa.|queria, aqui = she wishes|She wishes {|that }she had bought the house.
havedone|Eu mandei lavar o carro.|mandar lavar = have … washed|I {had|got} {the|my} car washed.
havedone|Ela mandou consertar o telhado.|telhado = roof|She {had|got} {the|her} roof {fixed|repaired}.
havedone|Nós precisamos mandar limpar os tapetes.|tapete = carpet ou rug|We need to {have|get} the {carpets|rugs} cleaned.
havedone|Ele vai mandar pintar o quarto.||He {is going to|will} {have|get} {the|his} {room|bedroom} painted.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|wish|Eu queria poder ir.|I wish I could go.|I think I could go.|I wish I had gone.|*Could go* soa “cudgôu”, com o *l* mudo.
L|Eu queria ter um irmão.|queria, aqui = I wish|I wish I had a brother.#*Wish I* se junta: “uíxai”.
L|Eu mandei consertar o carro.|o carro, aqui = my car|I had my car fixed.#O *-ed* de *fixed* soa como um *t*: “fikst”.
H|havedone|Ela mandou cortar o cabelo.|She had her hair cut.|She had her hat cut.|She has her own hair.|*Hair* termina com o som enrolado de *r*.
L|Eu queria que você me ligasse mais.|mais, aqui = more often|I wish you {called|would call} me more {often|}.#*Wish you* se junta: “uíxiu”.
L|Nós somos gratos por tudo.|grato = grateful|We are grateful for everything.#*Grateful* soa “grêitfol”.
H|w:brake|Confira os freios.|Check the brakes.|Check the breaks in the wall.|Check the bricks.|*Brakes* e *breaks* soam iguais. *Bricks*, tijolos, tem o “i” curto.
L|Eu perdi os meus óculos.||I lost my glasses.#*Glasses* tem duas partes: “glés-iz”.
H|w:peace|Nós queremos paz.|We want peace.|We want peas.|We want pizza.|*Peace* termina em *s* forte. *Peas*, ervilhas, termina em som de *z*.
L|Ela se arrepende disso.|disso, aqui = it|She regrets it.#*Regrets it* se junta: “rigrétsit”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"I Wish You Could See It",art:"wallletter",news:[["dear","querida"],["filled","enchia"],["memories","lembranças"],["folded","dobrou"],["just","só"]],
G:{alba:["Alba","nome da senhora que cuida do teatro"],ivo:["Ivo","nome do pianista"],clara:["Clara","nome da repórter"],dear:["dear","querida"],grandma:["grandma","vovó"],theater:["theater","teatro"],opened:["open","abrir"],doors:["door","porta"],roof:["roof","telhado"],seats:["seat","poltrona"],picture:["picture","foto"],frame:["frame","moldura"],nobody:["nobody","ninguém"],left:["leave","ir embora; deixar"],sang:["sing","cantar"],song:["song","música"],filled:["fill","encher"],voice:["voice","voz"],just:["just","só"],wrong:["wrong","errado"],folded:["fold","dobrar"],letter:["letter","carta"],number:["number","número"],wall:["wall","parede"],brought:["bring","trazer"],used:["used to","costumava"],wish:["wish","queria (desejo)"],fixed:["fix","consertar"],power:["power","energia elétrica"],however:["however","porém"],whole:["whole","inteiro"],seat:["seat","poltrona"],promise:["promise","prometer"],care:["take care of","cuidar de"],met:["meet","conhecer"],love:["love","com amor"]},
text:[
[["Dear Grandma, I never met you, and I wish I had.","Querida vovó, eu nunca conheci você, e queria ter conhecido."],["Last week, your old theater opened its doors again.","Na semana passada, o seu velho teatro abriu as portas de novo."],["We had the roof fixed, and we had your picture put in a beautiful frame.","Nós mandamos consertar o telhado e mandamos pôr a sua foto numa moldura bonita."]],
[["I wish you could see it!","Eu queria que você pudesse ver!"],["It rained, and the power went out. However, nobody left.","Choveu, e a energia acabou. Porém, ninguém foi embora."],["Alba sang your song in the dark. She says that your voice filled the whole street.","Alba cantou a sua música no escuro. Ela diz que a sua voz enchia a rua inteira."]],
[["I used to think that a theater was just a building.","Eu achava que um teatro era só um prédio."],["I was wrong. It is a place where memories do not get old.","Eu estava errada. É um lugar onde as lembranças não envelhecem."]],
[["I am grateful for your name on that wall. It brought me here.","Eu sou grata pelo seu nome naquela parede. Ele me trouxe até aqui."],["I promise to take care of your theater. Love, Clara.","Eu prometo cuidar do seu teatro. Com amor, Clara."]],
[["Clara folded the letter and left it on seat number one.","Clara dobrou a carta e a deixou na poltrona número um."]]],
ask:[
{q:"Who is the letter for?",o:["Clara’s grandmother.","The mayor.","Alba."],p:"wishhad",why:"A carta começa com *Dear Grandma*, e Clara diz: *I never met you, and I wish I had.*"},
{q:"What did they have fixed?",o:["The roof.","The piano.","The street."],p:"havedone",why:"*We had the roof fixed.*"},
{q:"Where did Clara leave the letter?",o:["On a seat.","On the wall.","In a frame."],p:"wish",why:"*Clara folded the letter and left it on seat number one.*"}],
write:{q:"What does Clara wish?",start:"She wishes",pt:"Ela queria que a avó pudesse ver o teatro.",nota:"queria, aqui = she wishes",en:"{She|Clara} wishes {|that }{her grandmother|her grandma|Elena} could see {the theater|it}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"22",title:"Eu queria… e mandar fazer",sub:"I wish, have it fixed",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
