/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 6: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu trabalho neste escritório há dois anos.|e continuo|I have {been working|worked} {in|at} this office for two years.
A|Ela é a minha chefe desde março.|e continua; março = March|She has been my boss since March.
A|Nós estamos nesta reunião há três horas.|e continuamos|We have been in this meeting for three hours.
A|Há quanto tempo você trabalha na fábrica?|e continua|How long have you {been working|worked} {at|in} the factory?
A|Ele gerencia a equipe desde 2020.|e continua|He has {managed|been managing} the team since 2020.
A|Eu não ganho um bom salário há muito tempo.|ganhar trabalhando = earn|I have not {earned|made|had} a good salary {for|in} {a long time|ages}.
A|Eu trabalhei naquela fábrica por cinco anos.|já acabou|I worked {at|in} that factory for five years.
A|Ela conhece este cliente desde a infância.|e continua; infância = childhood|She has known this customer since {{|her} childhood|she was a {child|kid}}.
A|O chefe está ocupado desde hoje de manhã.|hoje de manhã = this morning|{The|My|Our} boss has been busy since {this|the|} morning.
A|Há quanto tempo a sua equipe está nesta tarefa?|estar em = be on|How long has your team been {on|doing|working on} this task?
A|Meu avô se aposentou há dez anos.|quando foi|My {grandfather|grandpa} retired ten years ago.
A|Eu tenho este emprego de meio período desde janeiro.|janeiro = January|I have had this part-time job since January.
A|Eles não contratam ninguém desde o ano passado.|ano passado = last year|They have not hired {anyone|anybody} since last year.
A|Nós moramos perto do escritório há seis meses.|e continuamos|We have {lived|been living} {near|close to} the office for six months.
A|Ela melhorou muito desde a primeira entrevista.|primeira = first|She has {improved {a lot|so much|very much}|gotten {a lot|much} better} since {the|her} first interview.
A|O turno dele começou há uma hora.|quando foi|His shift started {an|one} hour ago.
A|Você está nesta carreira há muito tempo?||Have you been in this career for {a long time|long}?
A|Eu não vejo o meu currículo desde ontem.|ver = see|I have not seen my resume since yesterday.
A|O arquivo está na mesa dele há semanas.|na mesa de trabalho = on his desk|The file has been on his {desk|table} for weeks.
A|Eles a demitiram há dois meses.|quando foi|They fired her two months ago.
B|Eu tenho uma entrevista de emprego amanhã.|emprego = job|I have a job interview tomorrow.
B|O prazo é sexta-feira.||The deadline is {on|} Friday.
B|Quem gerencia este escritório?||Who manages this office?
B|Eu não posso falar. Estou em uma reunião.||I {can not|am not able to} {talk|speak}. I am in a meeting.
B|Ela tem orgulho da carreira dela.|ter orgulho = be proud|She is proud of her career.
B|Quanto você ganha por mês?|ganhar trabalhando = earn; por mês = a month|How much do you {earn|make} {a|per|every|each} month?
B|Meu pai trabalha no turno da noite.||My {father|dad} works {|on} the night shift.
B|Eles não contrataram mais ninguém para a equipe.|mais ninguém = anyone else|They did not hire {anyone|anybody} else for the team.
B|Você já mandou o seu currículo?||{{Have you already sent|Did you already send} {|in} your resume|{Have you sent|Did you send} {|in} your resume {|yet}}?
B|O cliente está esperando na porta.||The {customer|client} is waiting at the door.
B|Esta tarefa não é difícil.||This task is not {hard|difficult}.
B|Eu quero melhorar o meu inglês.||I {want to|would like to} improve my English.
B|Por que o chefe demitiu o gerente?|gerente = manager|Why did the boss fire the manager?
B|Ela trabalha meio período em uma loja.||She works part-time {in|at} a {store|shop}.
B|A empresa promoveu a minha irmã.|empresa = company|The company promoted my sister.
B|Nós não achamos o arquivo.|passado|We {did not|could not} find the file.
B|Ele quer se aposentar cedo.|cedo = early|He wants to retire early.
B|Que habilidades você tem?||{What|Which} skills do you have?
B|O salário é bom, mas o turno é longo.||The {salary|pay} is good, but the shift is long.
B|Meu chefe está ocupado hoje.||My boss is busy today.
C|Eu tenho orgulho das minhas habilidades.|ter orgulho = be proud|I am proud of my skills.
C|A equipe perdeu o prazo.|perder prazo = miss|The team missed the deadline.
C|Eles vão promover alguém este ano?|plano|{Are they {going to promote|promoting}|Will they promote} {someone|somebody|anyone|anybody} this year?
C|Você tem orgulho da sua equipe?||Are you proud of your team?
C|Ela aprendeu esta habilidade no primeiro emprego.|primeiro = first|She learned this skill {in|at|on} her first job.
C|Eles me promoveram, mas o salário é o mesmo.|mesmo = same|They promoted me, but {the|my} {salary|pay} is the same.
C|Eu ganho mais do que antes.|ganhar trabalhando = earn|I {earn|make} more than {before|I {did|used to|used to {earn|make}|{earned|made}} {before|}}.
C|Não ponha o seu salário no currículo.|conselho direto|Do not put your salary {on|in} your resume.
C|A fábrica contratou cem pessoas em março.|cem = a hundred|The factory hired {a|one} hundred people in March.
C|Os clientes não gostaram da mudança.|mudança = change|The {customers|clients} did not like the change.
C|Quantas tarefas você terminou hoje?|terminar = finish|How many tasks {did you finish|have you finished} today?
C|Ele não se aposentou. Ele mudou de carreira.|mudar de = change|He did not retire. He changed {careers|{his|} career}.
C|O arquivo que você mandou não abre.|mandar = send|The file {that|which|} you sent {does|will} not open.
C|Ela sabe gerenciar uma equipe grande.|saber fazer = know how to|She {knows how to|can} manage a {big|large} team.
C|Eu estava ocupado quando você ligou.||I was busy when you called.
C|A entrevista foi curta, mas boa.|curta = short|The interview was short, but {|it was} good.
C|Meu prazo é mais curto que o seu.||My deadline is {shorter|tighter} than yours.
C|Eles demitiram dez pessoas na semana passada.||They fired {ten|10} people last week.
C|O trabalho de meio período paga menos.|menos = less|Part-time work pays less.
C|A empresa quer melhorar as reuniões.||The company wants to improve {the|its|their|} meetings.
D|O chefe que me contratou já se aposentou.|já = already|The boss {who|that} hired me {{has|} already retired|has retired {|already}|is already retired}.
D|Eu deveria ter mandado o currículo antes do prazo.|arrependimento|I should have sent {the|my} resume before the deadline.
D|Nós estávamos em uma reunião quando a luz acabou.|a luz acabou = the lights went out|We were in a meeting when the {{lights|light} went out|power went out}.
D|Meu tio trabalhava no turno da noite.|antes, não mais|My uncle {used to work|worked} {|on} the night shift.
D|Você já pediu um aumento ao seu chefe?|alguma vez; aumento = raise|Have you ever asked your boss for a raise?
D|O garçom trabalha neste restaurante há vinte anos.|e continua|The {waiter|server} has {worked|been working} {at|in} this restaurant for twenty years.
D|Você não deveria responder ao cliente assim.|responder = answer; assim = like that|You should not {answer|talk to|speak to|reply to} the {customer|client} {like that|like this|that way|this way}.
D|A fábrica onde meu avô trabalhava fechou.|antes; fechar = close|The factory where my {grandfather|grandpa} {used to work|worked} {closed|has closed|closed down|shut down}.
D|Ela não come nada desde o café da manhã.|café da manhã = breakfast|She has not eaten anything since breakfast.
D|Enquanto eu dirigia, minha equipe terminava a tarefa.|as duas ao mesmo tempo|{While|As} I was driving, my team was finishing the task.
D|Esta é a melhor equipe que eu já tive.||This is the best team {that|} I have ever had.
D|O vizinho que mora lá embaixo está aposentado há anos.|aposentado = retired|The neighbor {who|that} lives downstairs has been retired for {|many} years.
D|Ele foi ao escritório. Ele volta às cinco.|ainda não voltou; às cinco = at five|He {has gone|went} to the office. He {will be|is coming|will come|comes} back at five.
D|Eu estou com dor de cabeça desde a reunião.||I have had a headache since the meeting.
D|Quem deixou estes arquivos no fogão?||Who left these files on the {stove|cooker}?
D|Eu era tímido, mas melhorei muito.|antes, não mais|I {used to be|was} shy, but I have improved {a lot|so much}.
D|Minha chefe não demite ninguém há dez anos.|e continua assim|My boss has not fired {anyone|anybody} {for|in} ten years.
D|Nós deveríamos ter contratado a mulher que ligou ontem.|arrependimento|We should have hired the woman {who|that} called yesterday.
D|O dono gerencia esta loja desde 2015.|e continua|The owner has {managed|been managing|run|been running} this {store|shop} since 2015.
D|Ela não ganhava muito, mas gostava do trabalho.|antes; ganhar trabalhando = earn; muito = much|She {did not {use to|} {earn|make} much|{used to {earn|make}|earned|made} {very|} little}, but she liked {the|her} {job|work}.
E|Não chove aqui há três semanas.|chover = rain|It has not rained here {for|in} three weeks.
E|Há quanto tempo vocês se conhecem?|se = each other|How long have you known {each other|one another}?
E|Eu morei no exterior por um ano, mas voltei.|já acabou; voltar = come back|I lived abroad for {a|one} year, but I {came|went} back.
E|Quais habilidades eu deveria melhorar nesta carreira?||{What|Which} skills should I improve {in|for} this career?
E|Quando eles promoveram você?||When did they promote you?
E|Ela tem orgulho do filho, que é enfermeiro.|filho = son|She is proud of her son, who is a nurse.
E|Eu estou procurando um trabalho de meio período que pague melhor.|procurar = look for|I am looking for a part-time job {that|which} pays {better|more}.
E|Há quanto tempo você está doente?|doente = sick|{How long|Since when} have you been {sick|ill}?
E|Eles estão casados há trinta anos.|casado = married|They have been married for thirty years.
E|O avião está atrasado. Nós estamos esperando há horas.|e continuamos|The {plane|flight} is late. We have {been waiting|waited} for hours.
E|Eu não durmo bem desde sábado.||I have not {slept|been sleeping} well since Saturday.
E|O salário dela é melhor do que o meu.||Her {salary|pay} is {better|higher} than mine.
E|Você ainda tem a ferramenta que eu te emprestei?|emprestar = lend|Do you still have the tool {that|which|} I lent you?
E|Ninguém me contou sobre o prazo novo.|contar = tell|{Nobody|No one} {told me|has told me} about the new deadline.
E|Nós estamos muito ocupados desde segunda-feira.|segunda-feira = Monday|We have been {very|really|so} busy since Monday.
E|Ela saiu há cinco minutos.|sair = leave|She left five minutes ago.
E|O chefe pediu para nós chegarmos cedo.||{The|Our} boss asked us to {arrive|be here|come|get here|be} early.
E|Eu uso estes sapatos desde a faculdade.|faculdade = college|I have {worn|been wearing|had} these shoes since college.
E|Quantas entrevistas você fez este mês?|fazer entrevista = have; o mês não acabou|How many interviews {have you {had|done}|did you {have|do}} this month?
E|Nós não nos vemos desde o Natal.|Natal = Christmas; nos = each other|We have not seen {each other|one another} since Christmas.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["boss","chefe","my new boss",/\bboss(es)?\b/],
["meeting","reunião","in a meeting",/\bmeetings?\b/,"Vem de *meet*, encontrar."],
["salary","salário","a good salary",/\bsalar(y|ies)\b/,"Fale “sá-la-ri”. O aumento é *raise*."],
["interview","entrevista","a job interview",/\binterviews?\b/],
["customer","cliente (de loja)","help a customer",/\bcustomers?\b/,"*Costume* é fantasia. De serviço, também se diz *client*.",["client"]],
["factory","fábrica","a car factory",/\bfactor(y|ies)\b/,"*Fabric* é tecido, não é fábrica."],
["office","escritório","at the office",/\boffices?\b/],
["team","equipe, time","a good team",/\bteams?\b/],
["task","tarefa","finish a task",/\btasks?\b/,"A lição de casa é *homework*."],
["deadline","prazo final","miss the deadline",/\bdeadlines?\b/,"Perder o prazo é *miss*, não *lose*."],
["shift","turno","the night shift",/\bshifts?\b/],
["career","carreira","change careers",/\bcareers?\b/,"A força fica no fim: ca-REER."],
["skill","habilidade","a new skill",/\bskills?\b/],
["resume","currículo","send your resume",/\bresumes?\b/,"Fale “ré-zu-mei”. Na Inglaterra é *CV*. O verbo *resume* é retomar.",["cv"]],
["file","arquivo","open the file",/\bfiles?\b/,"Vale para o papel e para o computador."],
["hire","contratar","hire a person",/\bhir(e|es|ed|ing)\b/],
["fire","demitir","fire someone",/\bfir(e|es|ed|ing)\b/,"É o mesmo *fire* de fogo."],
["earn","ganhar (trabalhando)","earn money",/\bearn(s|ed|ing)?\b/,"Ganhar um jogo é *win*. Ganhar dinheiro é *earn* ou *make*."],
["retire","aposentar-se","retire early",/\bretir(e|es|ed|ing)\b/,"Não é retirar. Retirar é *remove*."],
["manage","gerenciar","manage a team",/\bmanag(e|es|ed|ing)\b/],
["improve","melhorar","improve your English",/\bimprov(e|es|ed|ing)\b/],
["promote","promover","promote a worker",/\bpromot(e|es|ed|ing)\b/,"Dar um cargo melhor. Promoção de loja é *sale*."],
["busy","ocupado","a busy day",/\bbus(y|ier|iest)\b/,"Fale “bízi”. O *u* tem som de “i”."],
["proud","orgulhoso","proud of you",/\bproud(er|est)?\b/,"Ter orgulho de é *be proud **of***."],
["part-time","meio período","a part-time job",/\bpart[- ]time\b/,"O dia inteiro é *full-time*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Moro aqui há dois anos”, e continuo morando. Como você diria?",["I live here for two years.","I have lived here for two years.","I live here since two years."],1,"Começou antes e ainda vale: *have* + terceira forma, mesmo que o português use o presente. Errar neste passo não conta."]}],
[{r:[["*I have worked here for two years.*","Eu trabalho aqui há dois anos. (e continuo)"],["*I have worked here since 2020.*","Eu trabalho aqui desde 2020. (e continuo)"],["*I worked there for two years.*","Eu trabalhei lá por dois anos. (acabou)"]]},
 {q:["d1","Qual frase conta algo que já acabou?",["*I have worked here for two years.*","*I worked there for two years.*"],1,"Sem *have*, o assunto está fechado: a pessoa não trabalha mais lá."]},
 {q:["d2","O que vem depois de *since*?",["Um ponto no calendário: 2020, março, ontem","Uma quantidade: dois anos, três horas"],0,"*Since* marca quando começou. A quantidade de tempo vai com *for*."]}],
[{t:"Começou antes e **ainda vale**: *have* ou *has* + terceira forma, com *for* ou *since*."},
 {r:[["*For* + quanto tempo","*for two years, for a long time*"],["*Since* + quando começou","*since 2020, since Monday*"],["Pergunta: *How long*","*How long have you worked here?*"]]},
 {h:"Já acabou"},{r:[["Passado simples com *for*","*I lived there for a year.*"],["Quando foi, com *ago*","*I started two years ago.*"]]}],
[{r:[["*I have lived here for two years.*","Não *I live here for two years*.","O português usa o presente (“moro”). O inglês usa *have lived*."],["*I have been here for an hour.*","Não *I am here since one hour*.","*One hour* é quantidade, então é *for*."],["*I have known her since 2015.*","Não *I know her since 2015*.","Também com *know*, *have* e *be*: *I have had this car since May*."],["*I have not slept since Saturday.*","Não *I do not sleep since Saturday*.","Na negativa é igual: *have not* + terceira forma."]]}],
[],
[{r:[["Ainda vale, quanto tempo","*have* + terceira forma + *for*: *I have worked here for a year.*"],["Ainda vale, desde quando","*have* + terceira forma + *since*: *I have worked here since May.*"],["Já acabou","passado comum: *I worked there for a year.*"],["Há quanto tempo foi","passado comum + *ago*: *I started a year ago.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"forsince",q:"Complete:",f:"She has been my boss ___ March.",o:["for","since","ago"],a:1,why:"Março é quando começou, um ponto no calendário: *since*."},
{p:"forsince",q:"Complete:",f:"We have waited ___ three hours.",o:["for","since","from"],a:0,why:"Três horas é quantidade de tempo: *for*."},
{p:"perfnow",q:"“Eu tenho este carro há um ano.” Qual está certa?",f:"",o:["I have this car for a year.","I had this car for a year.","I have had this car for a year."],a:2,why:"Ainda tem o carro: *have* + terceira forma de *have*, que é *had*."},
{p:"perfnow",q:"“Eles moram aqui desde 2019.” Complete:",f:"They ___ here since 2019.",o:["have lived","live","lived"],a:0,why:"Começou em 2019 e continua: *have lived*."},
{p:"perfnow",q:"Ele não trabalha mais lá. Qual está certa?",f:"",o:["He has worked there for a year.","He worked there for a year."],a:1,why:"Acabou, então passado comum, sem *has*."},
{p:"w:deadline",q:"“Nós perdemos o prazo.” Complete:",f:"We ___ the deadline.",o:["lost","missed","forgot"],a:1,why:"Perder prazo, ônibus ou voo é *miss*. *Lose* é para objetos."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
forsince|Ela está no hospital desde domingo.|domingo = Sunday|She has been in {the|} hospital since Sunday.
forsince|Eu espero o ônibus há vinte minutos.|e continuo|I have {been waiting|waited} for the bus for twenty minutes.
forsince|Eles são amigos desde a escola.||They have been friends since school.
forsince|Nós temos este cachorro há quatro anos.||We have had this dog for four years.
forsince|Ela está cansada desde a viagem.||She has been tired since the trip.
forsince|Meu pai dirige ônibus há muito tempo.|e continua|My {father|dad} has {driven|been driving} {a bus|buses} for {a long time|ages}.
perfnow|Eu conheço o seu irmão há anos.||I have known your brother for {|many} years.
perfnow|Ela tem esta bicicleta desde maio.|maio = May|She has had this {bicycle|bike} since May.
perfnow|Há quanto tempo você mora aqui?||How long have you {lived|been living} here?
perfnow|Ele está doente há uma semana.|doente = sick|He has been {sick|ill} for {a|one} week.
perfnow|Eu não vejo a minha tia desde 2018.||I have not seen my aunt since 2018.
perfnow|Nós moramos lá por dois anos.|já acabou|We lived there for two years.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|perfnow|Ele trabalha aqui há anos.|He has worked here for years.|He worked here for years.|He was working here for years.|O *has* vira só um “z” grudado: *he’s worked*. Sem ele, a pessoa já saiu do emprego.
L|Eu a conheço desde a escola.||I have known her since school.#O *k* de *known* não tem som, e *I’ve* soa como “aiv”.
L|A reunião começou há dez minutos.|quando foi|The meeting started ten minutes ago.#Em *minutes ago*, o “s” gruda no “a”: “minitsâgou”.
H|w:fire|Eles o demitiram na sexta-feira.|They fired him on Friday.|They hired him on Friday.|They find him on Friday.|*Fired* começa com “f” e *hired*, com o sopro do “h”. O sentido é o contrário.
L|Há quanto tempo você está esperando?|e continua|How long have you been waiting?#*Have you been* sai rápido: “hâviu bin”.
L|O salário é melhor na fábrica.||The salary is better at the factory.#Em *factory*, o “o” some: “féc-tri”.
H|forsince|Ela está fora há quatro dias.|She has been away for four days.|She has been away for five days.|She has been away since Friday.|*For four* são dois sons parecidos seguidos. O primeiro é fraquinho: “fâr fór”.
L|Nós perdemos o prazo de novo.|de novo = again|We missed the deadline again.#*Missed the* soa como “mist the”.
H|w:busy|Meu chefe está ocupado.|My boss is busy.|My bus is busy.|My boss was busy.|*Boss* tem um “ó” aberto. *Bus* tem um “â” curto.
L|Ela tem orgulho da equipe dela.|ter orgulho = be proud|She is proud of her team.#*Proud of her* sai junto: “praudâvâr”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Interview",art:"interview",news:[["nervous","nervoso"],["sun","sol"],["future","futuro"]],
G:{shift:["shift","turno"],first:["first","primeiro, primeira"],wrong:["wrong","errado, errada"],true:["true","verdade"],laughed:["laugh","rir"],right:["right","certo"],since:["since","desde"],for:["for","por; há (tempo); para"]},
text:[
[["Nina has worked at the hospital for six years.","Nina trabalha no hospital há seis anos."],["She likes her team, but she has been on the night shift since the first day.","Ela gosta da equipe, mas está no turno da noite desde o primeiro dia."],["Last week, she saw a job for a manager on the day shift.","Na semana passada, ela viu uma vaga de gerente no turno do dia."],["The deadline was Friday, so she sent her resume on Thursday night.","O prazo era sexta-feira, então ela mandou o currículo na quinta à noite."]],
[["“I have not had an interview for a long time,” she told Mr.\u00a0Duarte. “I am nervous.”","“Faz muito tempo que eu não faço uma entrevista”, ela contou ao senhor Duarte. “Estou nervosa.”"],["“I drove a bus for forty years,” he said. “I only had one interview.","“Eu dirigi ônibus por quarenta anos”, disse ele. “Só fiz uma entrevista."],["The boss asked me one question: Are you always late?","O chefe me fez uma pergunta: o senhor sempre se atrasa?"],["I said: No, but the buses are.”","Eu disse: não, mas os ônibus, sim.”"]],
[["On Monday, Nina went to the office.","Na segunda-feira, Nina foi ao escritório."],["The boss was an old woman with a kind face.","A chefe era uma senhora de rosto gentil."],["“Why do you want this job?” she asked.","“Por que você quer este emprego?”, ela perguntou."],["Nina wanted to talk about her skills and her future.","Nina queria falar das habilidades e do futuro dela."],["But she was tired, and she said, “Because I have not seen the sun since March.”","Mas ela estava cansada, e disse: “Porque eu não vejo o sol desde março.”"]],
[["The boss laughed for a long time.","A chefe riu por muito tempo."],["“I worked at night for ten years,” she said. “I know.”","“Eu trabalhei à noite por dez anos”, disse ela. “Eu sei.”"],["Two days later, the phone rang. Nina got the job!","Dois dias depois, o telefone tocou. Nina conseguiu o emprego!"],["Theo was proud of his sister. “Now you can help me with my resume,” he said.","Theo ficou orgulhoso da irmã. “Agora você pode me ajudar com o meu currículo”, disse ele."]]],
ask:[
{q:"How long has Nina worked at the hospital?",o:["For six years","Since last week","For ten years"],p:"forsince",why:"O texto diz: *Nina has worked at the hospital for six years.* E ela continua lá."},
{q:"Does Mr.\u00a0Duarte still drive a bus?",o:["No, he drove one for forty years, but he stopped.","Yes, he has driven one since March.","No, he has never driven a bus."],p:"perfnow",why:"*I drove a bus for forty years*: passado comum, porque já acabou."},
{q:"Why did the boss laugh?",o:["Nina gave a funny and true answer.","Nina arrived late.","Nina forgot her resume."],p:"w:interview",why:"Nina disse que não via o sol desde março, e a chefe também já tinha trabalhado à noite."}],
write:{q:"Why was Nina tired of her shift?",start:"She has",pt:"Ela não vê o sol desde março.",nota:"sol = sun",en:"She {has not seen the sun since March|has {worked|been working} {at night|{|on} the night shift} for {six|a lot of|many} years|has been on the night shift {for six years|since the first day}}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"6",title:"Trabalho: desde quando?",sub:"for, since, ago, how long",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
