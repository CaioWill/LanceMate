/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 12: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu vou viajar amanhã.|plano|I am going to travel tomorrow.
A|Ela quer aprender inglês.||She wants to learn English.
A|Nós precisamos pagar a conta.|conta de pagar = bill|We need to pay the {bill|check}.
A|Ele vai mudar de emprego.|plano; mudar de = change|He is going to change {jobs|his job}.
A|Eu quero ir à academia.||I want to go to the gym.
A|Nina precisa ir ao dentista.||Nina needs to go to the dentist.
A|Eu vou mandar um e-mail.|plano|I am going to send an email.
A|Você precisa apagar a luz.|apagar a luz = turn off the light|You need to turn {off the light|the light off|off the lights}.
A|Nós vamos sair mais tarde.|plano; sair, partir = leave|We are going to {leave|go out} later.
A|Eles querem ver o mundo.||They want to see the world.
A|Eu preciso tomar banho.|tomar banho = take a shower|I need to {take|have} a shower.
A|Ele vai lavar a roupa.|plano; lavar a roupa = do the laundry|He is going to {do the laundry|do laundry|wash the clothes}.
A|Talvez amanhã.||Maybe tomorrow.
A|O bebê tem dois dentes.|dentes = teeth|The baby has two teeth.
A|O lixo está lá fora.||The {trash|garbage} is outside.
A|Eu quero cortar o cabelo.||I want to {cut my hair|get a haircut}.
A|Este país é grande.||This country is {big|large}.
A|Ela vai chegar em breve.|plano; em breve = soon|She is going to arrive soon.
A|Ele quer te mostrar alguma coisa.||He wants to show you something.
A|Nós vamos tentar amanhã.|plano|We are going to try tomorrow.
B|Você vai viajar nas férias?|plano; nas férias = on vacation|Are you going to travel on vacation?
B|Ela não quer mudar de emprego.|mudar de = change|She does not want to change {jobs|her job}.
B|O que você vai fazer amanhã?|plano|What are you going to do tomorrow?
B|Quem precisa ir ao dentista?||Who needs to go to the dentist?
B|Quem vai pagar esta conta?|plano; conta de pagar = bill|Who is going to pay this {bill|check}?
B|Eles querem aprender a língua?||Do they want to learn the language?
B|Quem vai mandar o e-mail?|plano|Who is going to send the email?
B|Nós não precisamos sair agora.|sair, partir = leave|We do not need to {leave|go out} now.
B|Você quer tentar?||Do you want to try {|it}?
B|Ele não vai se exercitar hoje.|plano|He is not going to exercise today.
B|Quantas línguas você fala?|quantas = how many|How many languages do you speak?
B|Por que você quer este emprego?||Why do you want this job?
B|Eu não quero te mostrar.||I do not want to show {you|it to you}.
B|Quem apagou a luz?|apagar a luz = turn off the light|Who turned {off the light|the light off|off the lights}?
B|Ela vai cortar o bolo?|plano|Is she going to cut the cake?
B|Eu não gosto desta academia.||I do not like this gym.
B|Você precisa tomar banho?|tomar banho = take a shower|Do you need to {take|have} a shower?
B|De que país você é?|de = from, no fim da frase|What country are you from?
B|O lixo não está na cozinha.||The {trash|garbage} is not in the kitchen.
B|Quando você lava a roupa?|quando = when; lavar a roupa = do the laundry|When do you {do {the|your|} laundry|wash {the|your} clothes}?
C|Nós vamos viajar no ano que vem.|plano; ano que vem = next year|We are going to travel next year.
C|Talvez eu precise mudar de academia.|mudar de = change|Maybe I need to change gyms.
C|Eu quero aprender uma nova língua.||I want to learn a new language.
C|Você precisa mandar o e-mail em breve.|em breve = soon|You need to send the email soon.
C|Eu quero te mostrar o meu país.||I want to show you my country.
C|Ele nunca apaga a luz.|apagar a luz = turn off the light|He never turns {off the light|the light off|off the lights}.
C|Nós nos exercitamos depois do trabalho.|depois de = after|We exercise after work.
C|Eu quero me exercitar na próxima semana.|próxima semana = next week|I want to exercise next week.
C|Ela cortou a mão.||She cut her hand.
C|Talvez mais tarde.||Maybe later.
C|O dentista precisa ver os seus dentes.|dentes = teeth|The dentist needs to see your teeth.
C|Meus dentes estão limpos.|dentes = teeth|My teeth are clean.
C|Eu vou tentar na próxima aula.|plano; próxima aula = next class|I am going to try next {class|lesson}.
C|Há muitos países no mundo.|muitos = many|There are {many|a lot of|lots of} countries in the world.
C|O mundo é muito pequeno.||The world is very small.
C|As contas chegam todo mês.|conta de pagar = bill; todo mês = every month|The bills {arrive|come} every month.
C|Eu tomo banho de manhã.|tomar banho = take a shower|I {take|have} a shower in the morning.
C|O lixo está ao lado da porta.||The {trash|garbage} is {next to|beside|by} the door.
C|Nós precisamos lavar a roupa mais tarde.|lavar a roupa = do the laundry|We need to {do {the|} laundry|wash the clothes} later.
C|O trem vai sair em breve.|plano; sair, partir = leave|The train is going to leave soon.
D|Eu preciso comprar um casaco.||I need to buy a {coat|jacket}.
D|Eu vou ficar em casa.|plano|I am going to stay {at|} home.
D|O que você quer comer?||What do you want to eat?
D|Meu primo trabalha na academia.||My cousin works at the gym.
D|Nós fomos ao dentista ontem.||We went to the dentist yesterday.
D|Você pode apagar a luz do quarto?|apagar a luz = turn off the light|Can you turn off the bedroom light?
D|Eu não vou correr hoje.|plano|I am not going to run today.
D|Quem precisa de um emprego?||Who needs a job?
D|Ela recebeu o meu e-mail?|receber = get|Did she {get|receive} my email?
D|Eles vão vender a casa.|plano|They are going to sell the house.
D|O cachorro tem dentes grandes.|dentes = teeth|The dog has {big|large} teeth.
D|Nós queremos falar com o médico.|falar com = talk to|We want to {talk|speak} {to|with} the doctor.
D|Talvez ele esteja em casa.||Maybe he is {at|} home.
D|Você se exercita todo dia?|todo dia = every day|Do you exercise every day?
D|A luz da cozinha é nova.||The kitchen light is new.
D|Eu estou tentando dormir.||I am trying to sleep.
D|O próximo ônibus é às nove.|próximo = next|The next bus is at nine {|o'clock}.
D|Nós mudamos o número do telefone.|já aconteceu|We changed {our|the} phone number.
D|Você precisa me ajudar.||You need to help me.
D|Quando o filme vai começar?|plano; quando = when|When is the {movie|film} going to {start|begin}?
E|Eu quero ver o seu país.||I want to see your country.
E|Ela vai cozinhar peixe hoje.|plano|She is going to cook fish today.
E|Você não precisa pagar.||You do not need to pay.
E|Nós vamos aprender esta música.|plano; música cantada = song|We are going to learn this song.
E|Meu irmão quer mudar o mundo.||My brother wants to change the world.
E|Eu vou te ligar mais tarde.|plano|I am going to call you later.
E|Quem cortou o pão?||Who cut the bread?
E|Esta conta está errada.|conta de pagar = bill|This {bill|check} is wrong.
E|Eles falam a minha língua.||They speak my language.
E|Eu não quero ir sozinho.||I do not want to go alone.
E|Quem pode levar o lixo para fora?|levar para fora = take out|Who can take {out the trash|the trash out|out the garbage}?
E|Você pode me mostrar o jardim?||Can you show me the {garden|yard}?
E|Ele precisa tomar banho agora.|tomar banho = take a shower|He needs to {take|have} a shower now.
E|Eu lavo a roupa no domingo.|lavar a roupa = do the laundry|I {do {the|my|} laundry|wash {the|my} clothes} on {Sunday|Sundays}.
E|O médico vai chegar em breve?|plano; em breve = soon|Is the doctor going to arrive soon?
E|Nós mandamos um e-mail ontem.||We sent an email yesterday.
E|Talvez no ano que vem.|ano que vem = next year|Maybe next year.
E|A academia abre às seis.||The gym opens at six {|o'clock}.
E|O dentista não está aqui hoje.||The dentist is not here today.
E|Sim, eu vou.|resposta curta para “Are you going to try?”|Yes, I am.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["learn","aprender","learn English",/\blearn(s|ed|ing)?\b/],
["change","mudar, trocar","change jobs",/\bchang(e|es|ed|ing)\b/],
["show","mostrar","show me the house",/\b(show|shows|showed|showing)\b/],
["send","mandar, enviar","send an email",/\b(send|sends|sent|sending)\b/,"Passado: *sent*."],
["try","tentar","try again",/\b(try|tries|tried|trying)\b/],
["turn-off","apagar, desligar","turn off the light",/\bturn(s|ed|ing)? (off|the lights? off)\b/,"O contrário é *turn on*."],
["exercise","fazer exercício","exercise every day",/\bexercis(e|es|ed|ing)\b/],
["cut","cortar","cut the bread",/\b(cut|cuts|cutting)\b/,"Passado: também *cut*."],
["next","próximo, que vem","next week",/\bnext\b/,"Sem *the* em *next week*, *next year*."],
["later","mais tarde","see you later",/\blater\b/],
["soon","em breve, logo","see you soon",/\bsoon\b/],
["maybe","talvez","maybe tomorrow",/\bmaybe\b/i,"Vem no começo da frase."],
["country","país","a big country",/\bcountr(y|ies)\b/,"Fale “kântri”."],
["language","língua, idioma","a new language",/\blanguages?\b/],
["world","mundo","around the world",/\bworlds?\b/],
["gym","academia","go to the gym",/\bgyms?\b/,"Fale “djim”."],
["email","e-mail","send an email",/\bemails?\b/],
["bill","conta (de pagar)","pay the bill",/\bbills?\b/],
["shower","banho, chuveiro","take a shower",/\bshowers?\b/],
["tooth","dente","a white tooth",/\b(tooth|teeth)\b/,"Mais de um: *teeth*."],
["trash","lixo","take out the trash",/\btrash\b/],
["laundry","roupa para lavar","do the laundry",/\blaundry\b/],
["dentist","dentista","go to the dentist",/\bdentists?\b/],
["light","luz","turn off the light",/\blights?\b/],
["job","emprego","a new job",/\bjobs?\b/,"*Job* é o emprego. *Work* é trabalho em geral."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Eu vou viajar amanhã.” Qual você escolheria?",["I going travel tomorrow.","I am going to travel tomorrow.","I go to travel tomorrow."],1,"Para um plano: *am, is* ou *are*, depois *going to*, depois a ação. Errar neste passo não conta."]}],
[{r:[["*I am going to travel.*","Eu vou viajar."],["*I want to travel.*","Eu quero viajar."],["*I need to travel.*","Eu preciso viajar."],["*I can travel.*","Eu posso viajar."]]},
 {q:["d1","O que aparece entre as duas ações nas três primeiras?",["*to*","*for*"],0,"*Going **to**, want **to**, need **to**.* Só depois de *can* não entra."]},
 {q:["d2","Depois de *to*, a ação muda?",["Não, fica simples","Sim, ganha *-ing*"],0,"Sempre a forma simples: *to travel*, *to eat*, *to go*."]}],
[{h:"Um plano: *going to*"},
 {r:[["Sim","*She **is going to** travel.*"],["Não","*She **is not going to** travel.*"],["Pergunta","***Is** she **going to** travel?*"]]},
 {h:"Querer e precisar"},
 {r:[["Sim","*She **wants to** travel.*"],["Não","*She **does not want to** travel.*"],["Pergunta","***Does** she **need to** travel?*"]]},
 {t:"*Want* e *need* seguem a regra de sempre: *do*, *does* e o *-s* com *she*."}],
[{r:[["*I want to go.*","Não *I want go*.","O *to* não pode faltar."],["*I am going to go.*","Eu vou.","Parece repetido, mas em inglês é certo. *I am going to the gym* também vale."],["*I need help.*","Sem *to*.","O *to* só entra antes de uma ação. *Help* aqui é uma coisa."],["*next week*","A semana que vem.","Sem *in* e sem *the*, como em *last week*."],["*Maybe he is at home.*","Talvez ele esteja em casa.","*Maybe* vem no começo, e o resto da frase não muda."]]}],
[],
[{r:[["Plano","*I am going to try.*"],["Querer","*I want to try.* *She wants to try.*"],["Precisar","*I need to try.* *She needs to try.*"],["Quando","*later*, *soon*, *next week*"],["Curta","*Are you going to try? Yes, I am.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"goingto",q:"“Ela vai pagar a conta.” Complete:",f:"She ___ pay the bill.",o:["going to","is going","is going to"],a:2,why:"São três partes: *is*, *going* e *to*."},
{p:"to",q:"“Eu quero aprender.” Complete:",f:"I want ___.",o:["learn","to learn","learning"],a:1,why:"Depois de *want* e antes da ação, entra *to*."},
{p:"to",q:"“Ele precisa sair.” Complete:",f:"He ___ leave.",o:["needs to","need to","needs"],a:0,why:"Com *he*, *needs*. E antes da ação, *to*."},
{p:"quest",q:"“Você vai tentar?” Qual está certa?",f:"",o:["Do you going to try?","You going to try?","Are you going to try?"],a:2,why:"*Going to* pergunta com *am, is, are*."},
{p:"neg",q:"“Eu não quero ir.” Qual está certa?",f:"",o:["I don’t want to go.","I not want to go.","I am not want to go."],a:0,why:"*Want* diz que não com *don’t*."},
{p:"prep",q:"“Na semana que vem”:",f:"",o:["in the next week","next week","on next week"],a:1,why:"Só *next week*, sem nada antes."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
goingto|Eu vou comprar um telefone.|plano|I am going to buy a {phone|cell phone}.
goingto|Eles vão visitar a avó.|plano|They are going to visit their {grandmother|grandma}.
goingto|Nina vai cantar hoje.|plano|Nina is going to sing today.
goingto|Nós não vamos esperar.|plano|We are not going to wait.
goingto|Você vai cozinhar?|plano|Are you going to cook?
goingto|Vai chover amanhã.|plano, previsão|It is going to rain tomorrow.
to|Eu quero dormir.||I want to sleep.
to|Minha tia precisa trabalhar.||My aunt needs to work.
to|Nós queremos comer agora.||We want to eat now.
to|Ele quer ser médico.|ser = be|He wants to be a doctor.
to|Você precisa estudar mais tarde.||You need to study later.
neg|Eu não quero comprar sapatos.||I do not want to buy {|any} shoes.
neg|Ela não precisa ir.||She does not need to go.
quest|Você quer jogar?||Do you want to play?
quest|O que ela precisa comprar?||What does she need to buy?
quest|Onde eles vão ficar?|plano; ficar em um lugar = stay|Where are they going to stay?
s3|Meu filho quer um cachorro.||My son wants a dog.
s3|Theo precisa de um emprego novo.||Theo needs a new job.
prep|Eu vou à academia na segunda.|sempre: go|I go to the gym on {Monday|Mondays}.
prep|Nós vamos viajar no mês que vem.|plano; mês que vem = next month|We are going to travel next month.
tense|Ela mandou o e-mail ontem.||She sent the email yesterday.
plur|O bebê tem quatro dentes.|dentes = teeth|The baby has four teeth.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|goingto|Eu vou tentar.|I’m going to try.|I’m going to cry.|I’m trying to go.|Falando rápido, *going to* vira “gâna”.
L|Ela quer mandar uma mensagem.||She wants to send a message.#*Wants to* sai como “uóntstu”.
L|O que você vai fazer?|plano|What are you going to do?#Sai “uârioo gâna du”.
H|to|Eu quero ir.|I want to go.|I went to go.|I don’t want to go.|*Want to* vira “uâna” na fala rápida.
L|Nós precisamos apagar a luz.|apagar a luz = turn off the light|We need to turn off the light.#*Turn off* sai junto: “târnóf”.
L|Ele não vai viajar.|plano|He is not going to travel.#*Isn’t* e *going* seguidos: “íznt gâna”.
H|w:later|Talvez mais tarde.|Maybe later.|Maybe lately.|Maybe a letter.|*Later* tem um “r” rápido no lugar do *t*: “lêirer”.
L|Você precisa pagar a conta?|conta de pagar = bill|Do you need to pay the bill?#O *d* de *need* e o *t* de *to* se juntam: “nítu”.
H|w:country|É um país bonito.|It’s a beautiful country.|It’s a beautiful corner.|It’s a beautiful kitchen.|*Country* é “kântri”.
L|Eu vou tomar banho.|plano; tomar banho = take a shower|I am going to take a shower.#*Take a* sai colado: “têika”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"Hugo’s Big Plan",art:"gymplan",news:[["plan","plano"],["tired","cansado"],["life","vida"]],
G:{for:["for","para"],like:["like","gostar de"],left:["left","saiu"]},
text:[
[["“I am going to change my life!” says Hugo.","“Eu vou mudar a minha vida!”, diz Hugo."],["“Next week, I am going to wake up at five and go to the gym.”","“Na semana que vem, eu vou acordar às cinco e ir à academia.”"],["Laura smiles. “Do you want to start tomorrow?”","Laura sorri. “Você quer começar amanhã?”"]],
[["“Maybe,” says Hugo.","“Talvez”, diz Hugo."],["“It is a good plan, but I need to buy new shoes.","“É um bom plano, mas eu preciso comprar sapatos novos."],["And I need to do the laundry.”","E eu preciso lavar a roupa.”"]],
[["On Monday, Hugo buys the shoes.","Na segunda-feira, Hugo compra os sapatos."],["He wants to exercise, but he is tired.","Ele quer se exercitar, mas está cansado."],["“I am going to try later,” he says.","“Eu vou tentar mais tarde”, ele diz."]],
[["At five in the morning, Alice turns off the light in the gym.","Às cinco da manhã, Alice apaga a luz da academia."],["She works there every night.","Ela trabalha lá toda noite."],["“Where is Hugo?” she asks. Hugo is in bed, with his new shoes on!","“Cadê o Hugo?”, ela pergunta. Hugo está na cama, com os sapatos novos nos pés!"]]],
ask:[
{q:"What does Hugo want to change?",pt:"O que Hugo quer mudar?",o:["His life.","His job.","His country."],p:"w:change",why:"*“I am going to change my life!” says Hugo.*"},
{q:"What does Hugo need to buy?",pt:"O que Hugo precisa comprar?",o:["New shoes.","A coat.","A phone."],p:"to",why:"*But I need to buy new shoes.*"},
{q:"Did Hugo go to the gym?",pt:"Hugo foi à academia?",o:["No, he is in bed.","Yes, on Monday.","Yes, at five."],p:"did",why:"*Hugo is in bed, with his new shoes on!*"}],
write:{q:"Where does Alice work?",qpt:"Onde Alice trabalha?",start:"She works",pt:"Ela trabalha na academia.",nota:"",en:"{She|Alice} works {at|in} the gym {|every night}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c12",title:"O que eu vou fazer",sub:"going to, want to, need to",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
