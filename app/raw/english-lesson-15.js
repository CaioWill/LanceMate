/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 15: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Ela disse que estava cansada.||She said {that|} she was tired.
A|Ele me disse que o boato não era verdade.|boato = rumor; verdade, aqui = true|He {told me|said} {that|} the rumor {was not true|was untrue|was false}.
A|O repórter perguntou se eu tinha visto o acidente.|repórter = reporter|The reporter asked {|me }{if|whether} I {had seen|saw} the accident.
A|Ela me perguntou quando eles iam anunciar o prêmio.|anunciar = announce; iam = would|She asked {me |}when they {would|were going to} announce the {prize|award}.
A|Ele disse que ia explicar tudo.|ia = would|He said {that|} he {would|was going to} explain everything.
A|Meu chefe me disse para avisar os clientes.|avisar de um perigo = warn|My boss told me to warn the {customers|clients}.
A|A Nina disse que não gostava de fofoca.|fofoca = gossip|Nina said {that|} she did not like {gossip|gossiping}.
A|Eles disseram que tinham lido os comentários.||They said {that|} they {had read|read} the comments.
A|Ele perguntou se a notícia era verdadeira.|notícia = news; verdadeira = true|He asked {if|whether} the news was true.
A|Ela perguntou por que eu não tinha respondido.|responder = reply|She asked {|me }why I {had not {replied|answered|responded}|did not {reply|answer|respond}}.
A|O médico me aconselhou a beber mais água.|aconselhar = advise|The doctor {advised|told} me to drink more water.
A|Eles me disseram que não podiam confirmar a data.|data = date|They {told me|said} {that|} they {could not|were not able to} confirm the date.
A|Eu disse que a opinião dela era importante.|importante = important|I said {that|} her opinion was important.
A|Ele admitiu que não confiava em mim.|confiar em = trust|He admitted {that|} he did not trust me.
A|Ela negou que tinha quebrado o espelho.||She denied {that she {had broken|broke}|she {had broken|broke}|breaking|having broken} the mirror.
A|O repórter perguntou qual era o assunto da reunião.|qual = what; assunto = topic|The reporter asked what the {{topic|subject} of the meeting|meeting topic} was.
A|A professora nos disse para não interromper.||The teacher told us not to interrupt{| her}.
A|Eu perguntei por que ela estava rindo da piada.|rir de = laugh at|I asked {|her }why she was laughing at the joke.
A|Ele me avisou que a estrada estava fechada.|avisar, aqui = warn|He warned me {that|} the road was closed.
A|Ela me contou que tinha convencido o chefe.|contar, aqui = tell|She told me {that|} she {had |}{convinced|persuaded} {the|her} boss.
B|Eu li a manchete, mas não li o artigo.||I read the headline, but I did not read the article.
B|Você confia no seu vizinho?|confiar em = trust|Do you trust your neighbor?
B|Na minha opinião, isso é só fofoca.|só = just|In my opinion, {this|that|it} is {just|only} gossip.
B|Não me interrompa!||Do not interrupt me!
B|Ninguém admite que começou o boato.|comece com Nobody; ele ou ela, aqui = they|{Nobody|No one} admits {{that|} {they|he} started|starting|to starting} the rumor.
B|Ele contou uma piada durante a reunião.|contar, aqui = tell|He told a joke {during|in|at} the meeting.
B|Eles sempre discutem por causa de dinheiro.|discutir = argue; por causa de, aqui = about|They always argue {about|over|because of} money.
B|Por que você negou tudo?||Why did you deny {everything|it all}?
B|Você pode me explicar a regra?||{Can|Could} you explain the rule {to me|}?
B|Ela não respondeu à minha mensagem.|responder = reply|She did not {{reply|respond} to|answer} my message.
B|A repórter confirmou a notícia ontem.|repórter = reporter|The reporter confirmed the news yesterday.
B|Eu preciso de mais detalhes.||I need more {details|detail}.
B|Eles vão anunciar o nome da nova diretora amanhã.|já está decidido|They {are going to|will} announce the name of the new director tomorrow.
B|Vamos mudar de assunto.|mudar de assunto = change the topic|{Let us|Let's} change the {topic|subject}.
B|Ela me convenceu a comprar a revista.||She {convinced|persuaded} me to buy the magazine.
B|Muita gente comentou o artigo.|comentar = comment on|{Many people|A lot of people|Lots of people} commented on the article.
B|As notícias de hoje são boas.|em inglês, um só: is|{Today's news is|The news today is} good.
B|Quem mencionou o meu nome?||Who mentioned my name?
B|Eu não gosto de discutir com você.|discutir = argue|I do not like {arguing|to argue} with you.
B|O que você me aconselha a fazer?|aconselhar = advise|What do you advise me to do?
C|Ela admitiu que gostava de fofoca.||She admitted {that|} she liked {gossip|gossiping|to gossip}.
C|Ele me aconselhou a não assinar o contrato.||He advised me not to sign the contract.
C|A empresa negou que ia fechar.|ia = was going to|The company denied {that|} it {was going to|would} {close|shut down|close down}.
C|A manchete dizia que o banco tinha fechado.|dizer, aqui = say|The headline said {that|} the bank {had closed|closed}.
C|Você acredita em tudo o que lê nas revistas?||Do you believe everything {that|} you read in magazines?
C|Eu respondi que não tinha opinião.|responder = reply|I {replied|answered|responded|said} {that|} I {had no|did not have {an|any}} opinion.
C|Ela perguntou se eu tinha lido a manchete.||She asked {|me }{if|whether} I {had read|read} the headline.
C|Ela explicou por que tinha se atrasado.|atrasar-se = be late|She explained why she {had been|was} late.
C|Ele nunca menciona o irmão dele.||He never mentions his brother.
C|Meu tio me avisou para não confiar naquele homem.|avisar = warn; confiar em = trust|My uncle {warned|told} me not to trust that man.
C|A empresa anunciou que ia contratar dez pessoas.|contratar = hire; ia = would|The company announced {that|} it {would|was going to} hire ten people.
C|Ninguém riu da minha piada.|rir de = laugh at|{Nobody|No one} laughed at my joke.
C|Qual é o assunto do artigo?|assunto = topic|{What is the {topic|subject} of the article|What is the article about}?
C|Eu não consigo convencer ninguém se você me interrompe.||I {can not|am not able to} {convince|persuade} {anyone|anybody} if you {interrupt|keep interrupting} me.
C|O diretor disse que ainda não podia confirmar os detalhes.|ainda não = not … yet|The director said {that|} he {could not confirm the details {yet|}|{still could not|could not yet} confirm the details}.
C|O comentário dela me deixou triste.|deixar, aqui = make|Her comment made me sad.
C|Eu perguntei à Rosa se ela confiava em mim.||I asked Rosa {if|whether} she trusted me.
C|Este boato começou em uma revista?||Did this rumor {start|begin} in a magazine?
C|Ele disse que ninguém tinha mencionado os detalhes.||He said {that|} {nobody|no one} {had mentioned|mentioned} the details.
C|Eles discutiram sobre política a noite toda.|discutir = argue; política = politics|They argued about politics all {night|evening}{| long}.
D|Quando eu liguei a televisão, o jornal já tinha acabado.|ligar, aqui = turn on; jornal, aqui = the news|When I turned on the {TV|television}, the news {had already {ended|finished}|was already over}.
D|Há quanto tempo vocês estão discutindo?|discutir = argue|How long have you been arguing?
D|Eu leio esta revista desde 2015.|e continuo|I have {been reading|read} this magazine since 2015.
D|Se eu fosse você, eu não mencionaria o salário.||If I were you, I would not mention the salary.
D|O artigo foi escrito por uma repórter muito jovem.||The article was written by a very young reporter.
D|Você não precisa me explicar todos os detalhes.|não é necessário|You do not {have|need} to explain {every detail|all {|of }the details} {to me|}.
D|A notícia pode ser falsa.|talvez seja; falsa = false|The news {might|may|could} be false.
D|Esta é a melhor revista que eu já li.||This is the best magazine {that|} I have ever read.
D|O homem que negou tudo era o ladrão.|ladrão = thief|The man {who|that} denied everything was the thief.
D|Se você contar a piada de novo, ninguém vai rir.||If you tell the joke again, {nobody|no one} {will|is going to} laugh.
D|Ela é tão engraçada quanto a mãe dela?||Is she as funny as her {mother|mom}?
D|Eu costumava ler todos os comentários.|antes, não mais|I used to read {all {|of }the comments|every comment}.
D|Você deveria ter me avisado!|avisar = warn|You should have {warned|told} me!
D|O chefe já confirmou a reunião?||{Has the boss {confirmed the meeting {|yet|already}|already confirmed the meeting}|Did the boss {confirm the meeting {|yet|already}|already confirm the meeting}}?
D|As manchetes são impressas à noite?|todos os dias; imprimir = print|Are the headlines printed at night?
D|Eu estava explicando o problema quando ele me interrompeu.||I was explaining the problem when he interrupted me.
D|Eu vou anunciar isso agora mesmo.|decidi agora; agora mesmo = right now|I will announce {it|this|that} right {now|away}.
D|Eles devem estar discutindo. Eu ouço vozes altas.|tenho quase certeza; alta, aqui = loud|They must be arguing. I {|can }hear loud voices.
D|Quem você está tentando convencer?|tentar = try|Who are you trying to {convince|persuade}?
D|Minha opinião é diferente da sua.|diferente de = different from|My opinion is different {from|than} yours.
E|Ela disse que me amava.||She said {that|} she loved me.
E|Meu pai sempre dizia que dinheiro não compra amor.|sempre dizia = always said|My {father|dad} {always said|used to say|always used to say|would always say} {that|} money {does not|cannot|can not|did not} buy love.
E|A garçonete perguntou se nós estávamos prontos.|garçonete = waitress|The waitress asked {|us }{if|whether} we were ready.
E|O bilhete dizia para não confiar em ninguém.|bilhete = note; dizer, aqui = say|The note said {not to trust|do not trust} {anyone|anybody}.
E|Ele me pediu para fechar a janela.|pedir = ask|He asked me to {close|shut} the window.
E|Eu nunca disse isso!||I never said {that|this|it}!
E|Ela me disse que tinha vendido o carro.||She {told me|said} {that|} she {had sold|sold} {the|her} car.
E|Você contou para a sua mãe que perdeu o emprego?|contar = tell|{Did you tell|Have you told} your {mother|mom} {that|} you {lost|had lost|have lost} your job?
E|Eles perguntaram onde ficava o banheiro.|ficar, aqui = be|They asked where the {bathroom|restroom|toilet} was.
E|O policial me perguntou o que tinha acontecido.|acontecer = happen|The police officer asked me what {had happened|happened}.
E|O meu colega ainda não respondeu ao meu e-mail.|colega = coworker; responder = reply|My {coworker|colleague} {has not {{replied|responded} to|answered} my email {yet|}|still has not {{replied|responded} to|answered} my email}.
E|Diga para ele que eu já saí.||Tell him {that|} I {have {already|} left|already left|left already}.
E|O tempo é um assunto fácil.|tempo, aqui = weather|{The weather|Weather} is an easy {topic|subject}.
E|Não acredite em todo boato que você ouve.||Do not believe every rumor {that|} you hear.
E|Ele me perguntou quantos anos eu tinha.||He asked {me |}how old I was.
E|A minha avó sempre me aconselhou a economizar dinheiro.|economizar = save|My {grandmother|grandma} {always advised|has always advised} me to save money.
E|O ladrão admitiu tudo para a polícia.|ladrão = thief|The {thief|burglar|robber} admitted everything to the police.
E|Eu te falei que ia chover!|ia = was going to|I told you {that|} it {was going to|would} rain!
E|Eu não tenho tempo para fofoca.||I {do not have {|any }time|have no time} for {gossip|gossiping}.
E|O que ele te disse ontem?||What did he {tell|say to} you yesterday?
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["news","notícia, notícias","watch the news",/\bnews\b/,"Tem *-s*, mas vale como um só: *the news is good*. “Uma notícia” é *a piece of news*."],
["article","artigo","read an article",/\barticles?\b/],
["headline","manchete","the headline says…",/\bheadlines?\b/],
["magazine","revista","a fashion magazine",/\bmagazines?\b/,"Não é loja. Loja é *store*."],
["reporter","repórter","a TV reporter",/\breporters?\b/],
["rumor","boato, rumor","start a rumor",/\brumors?\b/],
["gossip","fofoca","office gossip",/\bgossip(s|ed|ing)?\b/],
["opinion","opinião","in my opinion",/\bopinions?\b/],
["argue","discutir, brigar com palavras","argue about money",/\bargu(e|es|ed|ing)\b/,"*Discuss* é conversar sobre um assunto, sem briga."],
["admit","admitir","admit a mistake",/\badmit(s|ted|ting)?\b/],
["deny","negar","deny everything",/\bden(y|ies|ied|ying)\b/],
["reply","responder, resposta","reply to a message",/\brepl(y|ies|ied|ying)\b/,"Vem com *to*: *reply to an email*."],
["mention","mencionar","mention a name",/\bmention(s|ed|ing)?\b/],
["explain","explicar","explain the problem to me",/\bexplain(s|ed|ing)?\b/,"Não se diz *explain me*. É *explain it to me*."],
["advise","aconselhar","advise him to wait",/\badvis(e|es|ed|ing)\b/,"*Advise*, com *s*, é o verbo. *Advice*, com *c*, é o conselho."],
["convince","convencer","convince her to come",/\bconvinc(e|es|ed|ing)\b/],
["warn","avisar de um perigo","warn the driver",/\bwarn(s|ed|ing)?\b/],
["comment","comentário, comentar","leave a comment",/\bcomment(s|ed|ing)?\b/],
["topic","assunto, tema","change the topic",/\btopics?\b/],
["detail","detalhe","every detail",/\bdetails?\b/],
["confirm","confirmar","confirm the date",/\bconfirm(s|ed|ing)?\b/],
["interrupt","interromper","interrupt a meeting",/\binterrupt(s|ed|ing)?\b/],
["joke","piada","tell a joke",/\bjokes?\b/,"Contar piada é *tell a joke*, não *count*."],
["trust","confiar em, confiança","trust a friend",/\btrust(s|ed|ing)?\b/,"Vem sem preposição: *I trust you*."],
["announce","anunciar","announce the winner",/\bannounc(e|es|ed|ing)\b/]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","A Ana falou: “I am tired”. Como você conta isso para outra pessoa?",["Ana said me that is tired.","Ana said she was tired.","Ana told that she was tired."],1,"Quem conta depois volta um passo no tempo: *am* vira *was*. Errar neste passo não conta."]}],
[{r:[["*“I am tired.”*","A Ana falando, na hora."],["*Ana said she was tired.*","Você contando depois."],["*Ana told me she was tired.*","Você contando para quem ela falou."]]},
 {q:["d1","O que aconteceu com *am*?",["Virou *was*","Ficou igual"],0,"O português também volta um passo: “estou” vira “estava”."]},
 {q:["d2","Qual dos dois verbos vem com a pessoa logo depois?",["*said*","*told*"],1,"*Told me*, *told her*, *told Ana*. Com *said*, a pessoa não aparece."]}],
[{t:"Para contar o que alguém falou, o verbo **volta um passo no tempo**, igual ao português: “estou” vira “estava”."},
 {h:"Afirmar"},{r:[["“I live here.”","*He said he **lived** here.*"],["“I have lost my key.” / “I lost my key.”","*He said he **had lost** his key.*"],["“I will call.”","*He said he **would** call.*"]]},
 {h:"Perguntar"},{r:[["“Are you ready?”","*She asked **if** I **was** ready.*"],["“Where do you live?”","*She asked where I **lived**.*"]]},
 {h:"Pedir"},{r:[["“Wait here.”","*She told me **to wait**.*"],["“Don't wait.”","*She told me **not to wait**.*"]]},
 {t:"A palavra *that* pode aparecer ou não: *She said **that** she was tired* e *She said she was tired* são iguais."}],
[{r:[["*She **told me** a secret.*","Não *She said me a secret*.","*Say* não leva a pessoa logo depois. *Tell* leva."],["*He asked where I **lived**.*","Não *He asked where did I live*.","A pergunta contada não é mais pergunta: sem *did* e sem trocar a ordem."],["*He asked **if** I was ready.*","Não *He asked that I was ready*.","“Perguntou se” é *asked if*."],["*She told me **to** wait.*","Não *She told me that I wait*.","“Disse para esperar” é *told me to wait*."]]}],
[],
[{r:[["Ela disse que…","*She said she **was**… / She told me she **was**…*"],["Ela perguntou se…","*She asked **if** I **was**…*"],["Ela perguntou onde…","*She asked where I **lived***, na ordem comum"],["Ela me disse para…","*She told me **to** wait / **not to** wait*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"reported",q:"O Leo falou: “I am hungry.” Conte isso:",f:"Leo said he ___ hungry.",o:["is being","be","was"],a:2,why:"O verbo volta um passo: *am* vira *was*."},
{p:"reported",q:"A Rosa falou: “I will help you.” Conte isso:",f:"Rosa said she ___ help me.",o:["would","will to","helped"],a:0,why:"*Will* vira *would*."},
{p:"askedif",q:"“Ela perguntou se eu estava pronto.” Complete:",f:"She asked ___ I was ready.",o:["that","if","do"],a:1,why:"“Perguntou se” é *asked if*."},
{p:"askedif",q:"Qual está certa?",f:"",o:["He asked where I worked.","He asked where did I work.","He asked where do I worked."],a:0,why:"Pergunta contada fica na ordem comum, sem *did*."},
{p:"w:say",q:"Complete:",f:"My sister ___ me a secret.",o:["said","told","spoke"],a:1,why:"Com a pessoa logo depois, use *told*."},
{p:"reported",q:"“Ele me disse para esperar.” Complete:",f:"He told me ___.",o:["that wait","waiting","to wait"],a:2,why:"Pedido contado: *told me to wait*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
reported|Ele disse que estava com fome.||He said {that|} he was hungry.
reported|Ela me disse que tinha um cachorro.||She {told me|said} {that|} she had a dog.
reported|Eles disseram que iam ajudar.|iam = would|They said {that|} they {would|were going to} help{| us}.
reported|A Rosa disse que sabia cozinhar.||Rosa said {that|} she {could|knew how to} cook.
reported|Meu pai me disse para dormir cedo.|dormir, aqui = go to bed|My {father|dad} told me to {go to bed|go to sleep|sleep} early.
reported|Ela nos disse para não correr.||She told us not to run.
askedif|Ele perguntou se eu estava bem.|bem, aqui = okay|He asked {|me }{if|whether} I was {okay|all right|alright|well|fine}.
askedif|Ela me perguntou onde eu morava.||She asked {me |}where I lived.
askedif|Eles perguntaram se nós tínhamos filhos.|filhos = children|They asked {|us }{if|whether} we had {|any }{children|kids}.
askedif|Eu perguntei por que ele estava triste.||I asked {|him }why he was {sad|upset}.
askedif|Ela perguntou quem eu era.||She asked {|me }who I was.
askedif|O homem perguntou quando o trem saía.|sair, aqui = leave|The man asked {|me }when the train {left|was leaving|would leave}.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|reported|Ela disse que estava em casa.|She said she was at home.|She says she is at home.|She said she would go home.|*Said* soa “séd”, bem curto. Em *says* o som final é de “z”.
L|Ele me disse para esperar aqui.|aqui = here|He told me to wait here.#*Told me*: o *d* quase some, “tôlmi”.
L|Ela perguntou se eu estava pronto.||She asked if I was ready.#*Asked if I* se junta: “éstifái”.
H|askedif|Ele perguntou onde eu morava.|He asked where I lived.|He asked where I live.|He asked where I leave.|O *-d* de *lived* é leve. *Leave* tem o “i” comprido.
L|A notícia não era verdadeira.|verdadeira = true|The news was not true.#*News* soa “nuz”, com som de “z” no fim.
L|Nós discutimos por causa de um filme.|discutir = argue|We argued about a movie.#*Argued about a* se junta: “árguiudabáuta”.
H|w:warn|Eu avisei o motorista.|I warned the driver.|I want the driver.|I wanted the driver.|*Warned* tem som de “ó” e termina em “nd”: “uórnd”.
L|Ela não mencionou o seu nome.||She did not mention your name.#*Mention* tem a força no começo: “MÉNchan”.
H|w:trust|Você confia nele?|Do you trust him?|Do you test him?|Do you taste him?|*Trust* tem o som de “â”: “trâst”. *Him* perde o *h* e cola: “trâstim”.
L|Ele explicou todos os detalhes.||He explained every detail.#*Every* tem só duas sílabas: “évri”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"What Alba Said",art:"albanews",news:[["town","cidade, prefeitura"],["mayor","prefeito, prefeita"],["save","salvar"],["write about","escrever sobre"],["for years","há anos"],["forever","para sempre"]],
G:{just:["just","acabar de: have just"],safe:["safe","seguro"],costumes:["costume","figurino"],actors:["actor","ator, atriz"],stage:["stage","palco"],newspaper:["newspaper","jornal"],writes:["write","escrever"],listen:["listen","escutar"],alba:["Alba","nome de mulher"],theater:["theater","teatro"],mayor:["mayor","prefeita"],town:["town","cidade"],sat:["sit","sentar"],told:["tell","contar"],said:["say","dizer"],asked:["ask","perguntar"],replied:["reply","responder"],wanted:["want","querer"],closed:["close","fechar"],worked:["work","trabalhar"],made:["make","fazer"],used:["used to","costumava"],there:["there","lá"],heard:["hear","ouvir"],read:["read","ler"],months:["month","mês"],only:["only","só"],been:["be","estar"],headline:["headline","manchete"]},
text:[
[["Alba told them that she had made costumes for the actors.","Alba contou para eles que tinha feito os figurinos dos atores."],["She said the theater had closed because the town had no money.","Ela disse que o teatro tinha fechado porque a cidade não tinha dinheiro."],["“But why do you still come here?” asked Theo.","“Mas por que a senhora ainda vem aqui?”, perguntou Theo."]],
[["Alba replied that somebody had to clean the stage.","Alba respondeu que alguém tinha que limpar o palco."],["Then she showed them a newspaper.","Então ela mostrou um jornal para eles."],["The headline said that the town was going to close the theater forever.","A manchete dizia que a cidade ia fechar o teatro para sempre."],["“But I have just bought it!” said Mr.\u00a0Duarte.","“Mas eu acabei de comprar!”, disse o senhor Duarte."]],
[["Rosa asked if it was only a rumor.","Rosa perguntou se era só um boato."],["Alba said that the mayor had confirmed it.","Alba disse que a prefeita tinha confirmado."],["The building was not safe, and they had only three months to save it.","O prédio não era seguro, e eles tinham só três meses para salvar o teatro."]],
[["Mr.\u00a0Duarte asked Alba what she needed.","O senhor Duarte perguntou a Alba do que ela precisava."],["“People,” she said. “Nobody has come here for years.”","“Gente”, ela disse. “Faz anos que ninguém vem aqui.”"],["Nina smiled and said she knew a good reporter.","Nina sorriu e disse que conhecia uma boa repórter."],["“She can write about the theater,” Nina said. “People will listen!”","“Ela pode escrever sobre o teatro”, disse Nina. “As pessoas vão ouvir!”"]]],
ask:[
{q:"What did Alba say about her old job?",o:["She had made costumes.","She had been an actor.","She had sold tickets."],p:"reported",why:"*Alba told them that she had made costumes for the actors.*"},
{q:"What did the headline say?",o:["The town was going to close the theater.","The theater was going to open again.","Alba had lost her job."],p:"w:headline",why:"*The headline said that the town was going to close the theater forever.*"},
{q:"What did Rosa ask?",o:["If it was only a rumor.","Where the mayor lived.","How old the theater was."],p:"askedif",why:"*Rosa asked if it was only a rumor.*"}],
write:{q:"What did Nina say at the end?",start:"She said",pt:"Ela disse que conhecia uma repórter.",nota:"",en:"{She|Nina} said {that|} she knew a {|good }reporter."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"15",title:"Ela disse que…",sub:"she said, he told me, they asked if",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
