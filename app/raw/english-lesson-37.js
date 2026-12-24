/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 37: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Não parece haver ligação entre os dois casos.|comece com There does not seem; ligação = link; caso = case|There {does not seem to be {a |any |}{link|connection}|seems to be no {link|connection}} between the two cases.
A|Esta teoria parece estar certa.||This theory {seems|appears} to be {right|correct}.
A|As pessoas tendem a confiar em estatísticas.|tender a = tend to|People tend to trust statistics.
A|É provável que a maioria concorde.|comece com The majority; é provável = be likely to|The majority {is|are} likely to agree.
A|É provável que esta tendência continue.|comece com This trend|This trend is likely to {continue|keep going|go on}.
A|O cérebro tende a esquecer o que não usa.||{The brain|Brains|Our brain} tends to forget what it does not use.
A|O estudo parece indicar o contrário.|estudo, aqui = research; o contrário = the opposite|The {research|study} {seems|appears} to {indicate|suggest|show} the opposite.
A|Os consumidores tendem a escolher o mais barato.||Consumers tend to choose the cheapest {|one|option}.
A|Ele tende a citar números que não existem.|citar = quote|He tends to {quote|cite|mention} numbers {that|which} do not exist.
A|Parece haver um erro nos dados.|comece com There seems; dados = data|There {seems|appears} to be {a mistake|an error} in the data.
A|Você tende a supor o pior?|supor = assume; o pior = the worst|Do you {tend|have a tendency} to assume the worst?
A|Qual fator tem mais chance de mudar o resultado?|ter mais chance = be more likely to|Which factor is more likely to change the {result|outcome}?
A|Este remédio não parece ter nenhum efeito.||This {medicine|medication|drug} {does not seem to have any effect|seems to have no effect}.
A|A maioria parece ter aceitado a ideia.|já aconteceu|The majority {seems|seem|appears|appear} to have accepted the idea.
A|As pesquisas tendem a indicar a mesma coisa.|pesquisa, com perguntas = survey|{|The }surveys tend to {indicate|show} the same thing.
A|É provável que a média esteja errada.|comece com The average|The average is likely to be {wrong|incorrect}.
A|O experimento parece ter funcionado.|já aconteceu|The experiment {seems|appears} to have worked.
A|Um cérebro cansado tem mais chance de errar.|ter mais chance = be more likely to; errar = make mistakes|A tired brain is more likely to make {mistakes|a mistake}.
A|As estatísticas tendem a esconder as pessoas.||Statistics tend to hide {people|the people}.
A|Ninguém parece ter lido a pesquisa.|já aconteceu; pesquisa, com perguntas = survey|{Nobody|No one} {seems|appears} to have read the survey.
B|Em média, nós dormimos sete horas.|em média = on average|On average, we sleep {|for }seven hours.
B|Qual é a causa do problema?||What is {the cause of|causing} the problem?
B|Eu duvido.|duvidar disso|I doubt {it|that}.
B|Nunca suponha nada.|supor = assume|Never assume anything.
B|Cite uma fonte confiável.|citar = quote; fonte = source|{Quote|Cite} a {reliable|trustworthy} source.
B|Você tem alguma prova?|prova, aqui = proof|Do you have any {proof|evidence}?
B|O título é enganoso.|título de jornal = headline|The headline is {misleading|deceptive}.
B|Existe uma ligação entre os dois crimes.|ligação = link|There is a {link|connection} between the two crimes.
B|O preço é só um dos fatores.||{|The }price is {only|just} one of the factors.
B|A amostra era pequena demais.||The sample was {too|very} small.
B|Os números não são exatos.|exato = accurate|The numbers are not {accurate|exact|precise}.
B|A empresa afirma que os testes são exatos.|afirmar = claim; exato = accurate|The company claims {{|that }{the|its} tests are|the tests to be} {accurate|exact|precise}.
B|O que você concluiu do experimento?|concluir de = conclude from|What did you conclude from the experiment?
B|É só uma teoria.||It is {just|only} a theory.
B|De onde vieram os dados?||Where {did the data come|does the data come|is the data} from?
B|Esta tendência não vai durar.|durar = last|This trend {will not|is not going to} last.
B|Eles fizeram uma pesquisa com mil pessoas.|pesquisa, com perguntas = survey|They {did|conducted|carried out} a survey {of|with} {a|one} thousand people.
B|A maioria votou contra a ideia.||The majority voted against {the|that|this} idea.
B|O café tem algum efeito em você?||Does coffee have {any|an} effect on you?
B|O consumidor sempre tem razão?|ter razão = be right|{Is the {consumer|customer}|Are {consumers|customers}} always right?
C|Os cientistas repetiram o experimento três vezes.||{The scientists|Scientists} {repeated|have repeated} the experiment three times.
C|O preço tem um efeito enorme nos consumidores.|enorme = huge|{|The }price has a {huge|big|enormous} effect on consumers.
C|O que causou o acidente?||What caused the accident?
C|Estes dados não são confiáveis.||{This data is|These data are} not {reliable|trustworthy}.
C|Eu duvido que ele tenha provas.|provas, aqui = proof|I doubt {|that }he has {|any }{proof|evidence}.
C|A sua teoria explica tudo, menos isto.|menos, aqui = except|Your theory explains everything {except {this|for this}|but this}.
C|Ele citou uma pesquisa, mas sem provas.|citar = quote; pesquisa, com perguntas = survey; provas, aqui = proof|He {quoted|cited|mentioned} a survey, but without {|any }{proof|evidence}.
C|A idade é um fator importante?||Is age an important factor?
C|O cérebro usa vinte por cento da nossa energia.|por cento = percent|The brain uses {twenty} percent of our energy.
C|O estudo indica uma nova tendência.|estudo, aqui = research|The {research|study} {indicates|shows|suggests} a new trend.
C|Os anúncios não podem ser enganosos.|anúncio = ad|{Ads|Advertisements} cannot be {misleading|deceptive}.
C|Eu supus que você soubesse.|supor = assume|I assumed {|that }you knew.
C|Nós concluímos que a amostra não era boa.||We concluded {|that }the sample was not good.
C|O meu relógio não é muito exato.|exato = accurate|My {watch|clock} is not very {accurate|exact|precise}.
C|A média da turma foi seis.|turma = class|{The class average|The average of the class|The average for the class} was {six}.
C|Estatísticas enganosas vendem jornais.||{Misleading|Deceptive} statistics sell newspapers.
C|Existe uma ligação, mas qual é a causa?|ligação = link|There is a {link|connection}, but what is the cause?
C|Sem dúvida, ela é a melhor.|sem dúvida = without a doubt|{Without a doubt|No doubt|Without doubt}, she is the best.
C|O estudo concluiu que o chocolate não faz mal.|estudo, aqui = research; fazer mal = be bad for you|The {research|study} concluded {|that }chocolate is not bad for you.
C|Uma amostra pequena não é confiável.||A small sample is not {reliable|trustworthy}.
D|Se a amostra fosse maior, os dados seriam mais confiáveis.||If the sample {were|was} {bigger|larger}, the data would be more {reliable|trustworthy}.
D|O experimento que mudou a ciência custou cem dólares.|ciência = science|The experiment {that|which} changed science cost {a|one} hundred dollars.
D|Dizem que o cérebro nunca para.|comece com The brain is said|The brain is said {to never|never to} stop.
D|Eu não deveria ter suposto isso.||I should not have assumed {that|this|it}.
D|Quanto maior a amostra, melhor.|quanto maior = the bigger|The {bigger|larger} the sample, the better.
D|Ele foi acusado de inventar estatísticas.|acusado de = accused of|He was accused of {making up|inventing} statistics.
D|Embora a teoria seja famosa, ninguém tem provas.|provas, aqui = proof|{Although|Even though|Though} the theory is famous, {nobody|no one} has {|any }{proof|evidence}.
D|A pesquisa foi feita por consumidores.|pesquisa, com perguntas = survey|The survey was {done|conducted|carried out|made} by consumers.
D|Você sabe qual foi a causa?||Do you know what {the cause was|caused it|the cause is}?
D|Nós temos dormido menos do que a média.||We have been sleeping less than {|the }average.
D|Eu teria acreditado nele se ele tivesse citado a fonte.|citar = quote; fonte = source|I would have believed him if he had {quoted|cited|mentioned} {the|his} source.
D|Se eu tivesse lido o estudo, não teria comprado o produto.|estudo, aqui = research|If I had read the {research|study}, I would not have bought the product.
D|O efeito não durou tanto quanto eles esperavam.|durar = last|The effect did not last as long as they {expected|had expected|hoped}.
D|O jornal teve que corrigir o título enganoso.|título de jornal = headline|The newspaper {had to|was forced to} correct the {misleading|deceptive} headline.
D|A ligação entre os dois fatores não está clara.|claro, aqui = clear|The {link|connection} between the two factors is {not clear|unclear}.
D|Eles concluíram que ninguém teve culpa.|ter culpa = be to blame|They concluded {|that }{{nobody|no one} was to blame|it was {nobody's|no one's} fault}.
D|É raro uma tendência durar tanto.|raro = rare; tanto, aqui = so long|It is rare for a trend to last {so|that|this} long.
D|Ele perguntou se os números eram exatos.|exato = accurate|He asked {|me }{if|whether} the numbers were {accurate|exact|precise}.
D|Eu duvido que a maioria saiba disso.||I doubt {|that }{the majority {knows|know}|most people know} {that|this|about that|about this|about it}.
D|O que a pesquisa indica é simples.|pesquisa, com perguntas = survey|What the survey {indicates|shows} is simple.
E|Eu tendo a esquecer nomes.||I tend to forget {names|people's names}.
E|É pouco provável que ele ligue hoje.|comece com He; pouco provável = not likely|He is {not likely|unlikely} to call today.
E|Pelo que eu sei, ela ainda mora lá.|pelo que eu sei = as far as I know|As far as I know, she still lives there.
E|De onde você tirou essa ideia?||Where did you get {that|this} idea{| from}?
E|Você acredita em tudo o que lê?||Do you believe everything {|that }you read?
E|Isso faz sentido.|fazer sentido = make sense|{That|It|This} makes sense.
E|Eu não tenho tanta certeza.||I am not {so|that|really} sure.
E|Isso depende.|depender = depend|{It|That} depends.
E|Quais são as chances?||What are the {chances|odds}?
E|Não tire conclusões apressadas.|tirar conclusões apressadas = jump to conclusions|Do not jump to conclusions.
E|Eu li isso em algum lugar.|em algum lugar = somewhere|I read {that|it|this} somewhere.
E|Não me leve a mal, mas você parece cansado.|não me leve a mal = do not take this the wrong way|Do not take {this|it} the wrong way, but you {look|seem} tired.
E|Eu estou errado?||Am I {wrong|mistaken}?
E|Provavelmente não é nada.||{It is probably|It probably is} nothing.
E|Na maioria das vezes, eu durmo bem.|na maioria das vezes = most of the time|{Most of the time, I sleep well|I sleep well most of the time}.
E|O que te faz pensar isso?||What makes you {think|say} {that|so}?
E|Vamos esperar para ver.||{Let us|We will} wait and see.
E|Que eu me lembre, a porta estava trancada.|que eu me lembre = as far as I remember|As far as I {remember|can remember|recall}, the door was locked.
E|Parece fácil, mas não é.|parecer, de olhar = look|It {looks|seems} easy, but it is not.
E|Mais cedo ou mais tarde, eles vão descobrir.|descobrir, aqui = find out|Sooner or later, they {will|are going to} find out.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["research","pesquisa, estudo","do research",/\bresearch\b/,"Sem plural: *a lot of research*.","estudos|pesquisas|investigação".split("|")],
["survey","pesquisa, com perguntas","answer a survey",/\bsurveys?\b/,"É a que faz perguntas às pessoas.","enquete|levantamento".split("|")],
["data","dados","collect data",/\bdata\b/,"Já é plural. *Datas* não existe."],
["average","média","on average",/\baverages?\b/,"Em média é ***on** average*.","médio|em média".split("|")],
["theory","teoria","an interesting theory",/\btheor(y|ies)\b/],
["experiment","experimento","do an experiment",/\bexperiments?\b/,"","experiência científica|experiência".split("|")],
["sample","amostra","a small sample",/\bsamples?\b/],
["trend","tendência, moda","a new trend",/\btrends?\b/],
["quote","citar","quote a famous person",/\bquot(e|es|ed|ing)\b/,"É repetir as palavras de alguém, com o nome.","mencionar".split("|")],
["assume","supor","assume the worst",/\bassum(e|es|ed|ing)\b/,"Não é “assumir”. É achar sem ter certeza.","presumir|imaginar".split("|")],
["indicate","indicar","indicate a problem",/\bindicat(e|es|ed|ing)\b/,"","mostrar|apontar".split("|")],
["cause","causa, causar","the cause of the fire",/\bcaus(e|es|ed|ing)\b/],
["effect","efeito","have an effect on",/\beffects?\b/,"Efeito em alguém: *an effect **on** me*."],
["link","ligação","a link between them",/\blinks?\b/,"","relação|conexão|vínculo".split("|")],
["factor","fator","an important factor",/\bfactors?\b/],
["statistic","estatística","misleading statistics",/\bstatistics?\b/],
["doubt","duvidar, dúvida","without a doubt",/\bdoubt(s|ed|ing)?\b/,"O *b* não soa: “daut”. Para tirar uma dúvida, diga *question*."],
["accurate","exato, preciso","an accurate clock",/\baccurate\b/,"","correto|certeiro".split("|")],
["reliable","confiável","a reliable car",/\breliable\b/],
["proof","prova","proof of payment",/\bproof\b/,"O verbo provar é *prove*.","comprovante".split("|")],
["conclude","concluir","conclude that he lied",/\bconclud(e|es|ed|ing)\b/,"É chegar a uma conclusão. Terminar algo é *finish*."],
["majority","maioria","the majority agrees",/\bmajorit(y|ies)\b/],
["misleading","enganoso","a misleading headline",/\bmisleading\b/,"É o que leva a pessoa a entender errado.","enganador|que engana".split("|")],
["consumer","consumidor","protect the consumer",/\bconsumers?\b/],
["brain","cérebro","the human brain",/\bbrains?\b/]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Você leu um estudo pequeno sobre café e memória. Qual frase é a mais honesta?",["Coffee improves memory.","Coffee seems to improve memory.","Coffee will improve your memory."],1,"*Seems to* deixa espaço para a dúvida. É assim que se escreve e se fala quando não dá para jurar. Errar neste passo não conta."]}],
[{r:[["*He **seems to** know.*","Ele parece saber. Eu vejo sinais, mas não garanto."],["*People **tend to** forget.*","As pessoas tendem a esquecer. Acontece muito, mas não sempre."],["*Prices **are likely to** rise.*","É provável que os preços subam."],["*It is **arguably** the best.*","Dá para defender que é o melhor. Nem todos concordam."]]},
 {q:["d1","*Cats tend to sleep all day.* Todo gato, todo dia?",["Sim, sem exceção","Não, mas é o comum"],1,"*Tend to* fala do que costuma acontecer."]},
 {q:["d2","*She is likely to win.* Já está decidido?",["Não, mas é provável","Sim, ela venceu"],0,"*Likely* é “provável”. Ainda pode dar errado."]}],
[{t:"As três formas levam *to* + o verbo puro."},
 {r:[["parece","It **seems to be** true."],["parece não","It **does not seem to be** true."],["tende a","He **tends to arrive** late."],["é provável","She **is likely to call**."],["há","There **seems to be** a problem."]]},
 {h:"Já aconteceu"},{t:"Para o que veio antes, use *to have* + a terceira forma: *He seems **to have forgotten***. Ele parece ter esquecido."},
 {t:"*Appears to* é igual a *seems to*, um pouco mais formal."}],
[{r:[["*He seems **to know**.*","Não *He seems know* nem *He seems knows*.","Sempre *to* + o verbo puro."],["*She **is likely to** win.*","Não *She is probable to win*.","Também existe *It is likely that she will win*."],["*They **tend to** agree.*","Não *They have tendency to agree*.","“Tender a” é o verbo *tend*."],["***There** seems to be an error.*","Não *It seems to have an error*, para “parece haver”.","“Haver” continua sendo *there … be*."]]}],
[],
[{r:[["Parece…","*It **seems to**…*"],["Tende a…","*They **tend to**…*"],["É provável que…","*It **is likely to**…*"],["Parece ter…","*He seems **to have**…*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"seemsto",q:"“Ela parece entender.” Complete:",f:"She seems ___.",o:["understands","to understand","understand"],a:1,why:"*Seems to* + o verbo puro."},
{p:"seemsto",q:"“Ele parece ter esquecido.” Já aconteceu. Complete:",f:"He seems ___.",o:["to forget","forgot","to have forgotten"],a:2,why:"O que veio antes pede *to have* + a terceira forma."},
{p:"seemsto",q:"“Parece haver um problema.” Complete:",f:"___ a problem.",o:["There seems to be","It seems to have","Seems have"],a:0,why:"“Haver” é *there … be*, com *seems to* no meio."},
{p:"tendsto",q:"“O meu irmão tende a exagerar.” Complete:",f:"My brother ___ exaggerate.",o:["has tendency to","tends to","is tending"],a:1,why:"“Tender a” é o verbo *tend to*."},
{p:"likelyto",q:"“É provável que ela aceite.” Complete:",f:"She ___ accept.",o:["is likely to","is probable to","likes to"],a:0,why:"*Be likely to* + o verbo puro."},
{p:"w:assume",q:"“Eu supus que você estava em casa.” Complete:",f:"I ___ you were home.",o:["took over","resumed","assumed"],a:2,why:"Supor é *assume*. Assumir um cargo é *take over*."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
seemsto|Você parece conhecer todo mundo.||You {seem|appear} to know {everybody|everyone}.
seemsto|O bebê parece estar dormindo.||The baby {seems|appears} to be {sleeping|asleep}.
seemsto|Ela parece ter gostado do presente.|já aconteceu|She {seems|appears} to have {liked|enjoyed|loved} the {gift|present}.
seemsto|Parece haver muita gente lá fora.|comece com There|There {seem|seems|appear|appears} to be {a lot of|many|lots of} people outside.
tendsto|O meu pai tende a dirigir devagar.||My {father|dad} tends to drive slowly.
tendsto|As crianças tendem a copiar os pais.|copiar = copy|{Children|Kids} tend to copy their parents.
tendsto|Eu tendo a comer mais no inverno.||I tend to eat more in {the |}winter.
tendsto|Os gatos tendem a dormir de dia.|de dia = during the day|Cats tend to sleep {during the day|in the daytime}.
likelyto|É provável que o voo atrase.|comece com The flight; atrasar = be late|The flight is likely to be {late|delayed}.
likelyto|É provável que eles ganhem.|comece com They|They are likely to win.
likelyto|Quem tem mais chance de ganhar?|ter mais chance = be more likely to|Who is {more|most} likely to win?
likelyto|É pouco provável que ela volte.|comece com She; pouco provável = not likely|She is {not likely|unlikely} to {come back|return}.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|seemsto|Ele parece ter esquecido.|He seems to have forgotten.|He seems to forget them.|He seemed to have forgotten them.|*To have* encolhe: “tu-âv”. É o que mostra que já aconteceu.
L|É provável que ela diga não.|comece com She|She is likely to say no.#*Likely to* corre: “láikli-tâ”.
T|w:survey|Cuidado com perguntas de pesquisa. No ano passado, um hotel perguntou aos hóspedes: “O senhor ficou satisfeito ou muito satisfeito?” Noventa e oito por cento ficaram contentes, é claro. Não havia outra resposta. O hotel colocou o número na porta. Eu dormi lá em março. O chuveiro estava frio, a janela não fechava, e eu também marquei “satisfeito”, porque queria ir para casa.|Be careful with survey questions. Last year, a hotel asked its guests, “Were you satisfied or very satisfied?” Ninety-eight percent were happy, of course. There was no other answer. The hotel put the number on its front door. I slept there in March. The shower was cold, the window did not close, and I marked “satisfied” too, because I wanted to go home.|What was wrong with the survey?|It did not allow a bad answer.|Too few people answered it.|The hotel changed the numbers.|As únicas opções eram *satisfied* e *very satisfied*. Ninguém podia reclamar.
L|As pessoas tendem a lembrar o final.||People tend to remember the ending.#*Tend to* perde o *d*: “ten-tâ”.
T|w:cause|Na minha cidade, toda vez que as vendas de sorvete sobem, mais gente se afoga. É verdade, eu vi os números. Então, devemos proibir o sorvete? Claro que não. As duas coisas sobem no verão, porque faz calor. As pessoas compram sorvete, e as pessoas vão nadar. Uma ligação não é uma causa. Lembre-se disso da próxima vez que um título te assustar.|In my city, every time ice cream sales go up, more people drown. It is true, I have seen the numbers. So, should we ban ice cream? Of course not. Both things go up in the summer because it is hot. People buy ice cream, and people go swimming. A link is not a cause. Remember that the next time a headline scares you.|What explains both numbers?|The warm weather.|The price of ice cream.|A mistake in the data.|As vendas e os afogamentos sobem juntos porque é verão: *because it is hot*.
L|Não parece haver problema.|comece com There does not seem|There does not seem to be a problem.#*Seem to be a* sai junto: “sim-tâ-bi-â”.
H|w:effect|Teve um efeito enorme.|It had a huge effect.|It had a huge defect.|It has a huge fact.|*Effect* tem a força no fim: “iféct”.
T|w:brain|O cérebro é preguiçoso, e isso é bom. Ele pesa menos de um quilo e meio e usa um quinto de toda a sua energia, então economiza sempre que pode. É por isso que você não lembra se trancou a porta. Você faz isso todo dia, e o cérebro nem se dá ao trabalho de guardar. Quer lembrar? Diga em voz alta: “Eu estou trancando a porta.” Parece bobo, mas funciona.|The brain is lazy, and that is a good thing. It weighs less than a kilo and a half and uses a fifth of all your energy, so it saves whenever it can. That is why you cannot remember if you locked the door. You do it every day, and the brain does not even bother to keep it. Do you want to remember? Say it out loud: “I am locking the door.” It seems silly, but it works.|Why do we forget whether we locked the door?|It is too ordinary to be saved.|We are usually too tired.|The brain is too small.|A gente faz isso todo dia, e o cérebro economiza: *does not even bother to keep it*.
L|Ninguém parece ter notado.||Nobody seems to have noticed.#*Seems to have* vira “sims-tu-âv”.
T|w:reliable|Eu comparo antes de comprar, mas não leio mais as notas. Muita nota cinco é escrita por gente que ganhou o produto de graça, e muita nota um é de quem recebeu a caixa amassada. As mais honestas costumam ficar no meio. Quem dá três estrelas geralmente explica o que funciona e o que não funciona. É ali que eu passo o meu tempo.|I compare before I buy, but I do not look at the scores anymore. Many five-star reviews are written by people who got the product for free, and many one-star reviews come from people who got a damaged box. The most honest ones tend to be in the middle. People who give three stars usually explain what works and what does not. That is where I spend my time.|Which reviews does the speaker trust most?|The ones that say good and bad things.|The ones with the highest score.|The ones that are very short.|As notas do meio explicam *what works and what does not*.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Coffee Study",art:"s37",news:[["study","estudo"],["headline","título (de jornal)"],["everywhere","em todo lugar"],["group","grupo"],["cards","cartas, baralho"],["tea","chá"],["fisherman","pescador"],["noon","meio-dia"],["missing","faltando"]],
G:`lena=nome da cientista|ortiz=sobrenome de Lena|rosa=nome de uma das pessoas do café|tito=nome de uma das pessoas do café|dr=doutora|eleven=onze|café=café, cafeteria|cup=xícara|cups=cup:xícara|eighties=casa dos oitenta anos|ninety-two=noventa e dois|nineteen=dezenove|eighty-one=oitenta e um|front=da frente|page=página|pages=page:página|paulo=nome de um homem do café|followed=follow:acompanhar|result=resultado|surprised=surprise:surpreender|company=empresa|adds=add:acrescentar|scientist=cientista|scientists=scientist:cientista|tend=costumar, tender|bothering=bother:incomodar|large=grande|sense=sentido (make sense: fazer sentido)|main=principal|government=governo|lists=list:lista|died=die:morrer|terrible=horrível|mistake=erro|article=artigo|newspaper=jornal|line=linha|dad=pai|trust=confiar em|healthy=saudável|neighbor=vizinho|chairs=chair:cadeira|called=chamado; ligou|photograph=foto|smiling=smile:sorrir|wall=parede|claims=claim:afirmar|claimed=claim:afirmar`,
text:[
[["Dr. Lena Ortiz had worked on the same study for eleven years.","A doutora Lena Ortiz trabalhava no mesmo estudo havia onze anos."],["She had followed four hundred old people in a small town by the sea.","Ela tinha acompanhado quatrocentos idosos numa cidade pequena à beira-mar."],["Every winter, she asked them the same questions: what they ate, how they slept, and how many cups of coffee they drank.","Todo inverno, ela fazia as mesmas perguntas: o que comiam, como dormiam e quantas xícaras de café bebiam."]],
[["The result surprised everybody.","O resultado surpreendeu todo mundo."],["People who drank three cups a day seemed to live four years longer than average.","Quem bebia três xícaras por dia parecia viver quatro anos a mais que a média."],["A coffee company heard about it and called her the same week.","Uma empresa de café ficou sabendo e ligou para ela na mesma semana."],["“People do not trust us, but they trust scientists,” said the man on the phone.","“As pessoas não confiam em nós, mas confiam em cientistas”, disse o homem ao telefone."],["“We would like to pay for your next study,” he went on, “and we would love to use your name.”","“Nós gostaríamos de pagar o seu próximo estudo”, ele continuou, “e adoraríamos usar o seu nome.”"]],
[["The next morning, the headline was everywhere: “Coffee adds four years to your life, scientist claims.”","Na manhã seguinte, o título estava em todo lugar: “Café acrescenta quatro anos à vida, afirma cientista.”"],["There was a photograph of her under it, smiling.","Havia uma foto dela embaixo, sorrindo."],["Lena had never claimed that.","Lena nunca tinha afirmado aquilo."],["She had written that there was a link, and a link is not a cause.","Ela tinha escrito que havia uma ligação, e uma ligação não é uma causa."],["But people tend to stop reading after the headline.","Mas as pessoas tendem a parar de ler depois do título."],["By Friday, her neighbor was drinking six cups a day and could not sleep.","Na sexta-feira, a vizinha dela já bebia seis xícaras por dia e não conseguia dormir."]],
[["Something else was bothering her.","Outra coisa a incomodava."],["The data was accurate, and the sample was large, but one group made no sense.","Os dados eram exatos, e a amostra era grande, mas um grupo não fazia sentido."],["Ninety-two people drank their three cups at home, alone, and they did not live any longer than people who drank tea.","Noventa e duas pessoas bebiam as três xícaras em casa, sozinhas, e não viviam nem um pouco mais do que quem bebia chá."],["If coffee was the cause, why did it not work for them?","Se o café era a causa, por que não funcionava com elas?"],["They seemed to be healthy, but something was missing.","Elas pareciam ter saúde, mas faltava alguma coisa."]],
[["So she got on a train and went to the town.","Então ela pegou um trem e foi até a cidade."],["At ten in the morning, she walked into the only café on the main street, and it was full.","Às dez da manhã, ela entrou no único café da rua principal, e estava cheio."],["At every table, there were people in their eighties, talking loudly, playing cards and complaining about the government.","Em cada mesa, havia gente na casa dos oitenta anos, falando alto, jogando cartas e reclamando do governo."],["She knew all their names from her lists.","Ela conhecia todos os nomes das suas listas."]],
[["“How long have you been coming here?” she asked an old fisherman.","“Há quanto tempo o senhor vem aqui?”, ela perguntou a um velho pescador."],["“Since my wife died,” he said. “Nineteen years. Every day, at ten.”","“Desde que a minha mulher morreu”, ele disse. “Dezenove anos. Todo dia, às dez.”"],["“You must love the coffee.”","“O senhor deve adorar o café.”"],["He laughed so hard that he had to put his cup down.","Ele riu tanto que teve que pousar a xícara."],["“The coffee here is terrible,” he said.","“O café daqui é horrível”, ele disse."],["“But if I do not come, Rosa calls my house. And if I do not answer, Tito comes and knocks on my door.”","“Mas, se eu não venho, a Rosa liga para a minha casa. E, se eu não atendo, o Tito vem e bate na minha porta.”"]],
[["Two chairs away, somebody was already looking at the door, because a man called Paulo was ten minutes late.","A duas cadeiras dali, alguém já olhava para a porta, porque um homem chamado Paulo estava dez minutos atrasado."],["Lena sat with them until noon, and she did not write anything down.","Lena ficou sentada com eles até o meio-dia e não anotou nada."],["On the train home, she understood her mistake.","No trem de volta, ela entendeu o próprio erro."],["For eleven years, she had asked how many cups they drank.","Durante onze anos, ela tinha perguntado quantas xícaras eles bebiam."],["Never had she asked who they drank them with.","Nunca ela tinha perguntado com quem eles bebiam."]],
[["Her new article was four pages long, and no newspaper put it on the front page.","O novo artigo dela tinha quatro páginas, e nenhum jornal o pôs na primeira página."],["The coffee company stopped calling.","A empresa de café parou de ligar."],["But the people in the small town read every word and put it on the wall of the café.","Mas as pessoas da cidade pequena leram cada palavra e puseram o artigo na parede do café."],["The last line of the article was short: “It was never the coffee.”","A última linha do artigo era curta: “Nunca foi o café.”"]],
[["That Sunday, Lena called her father, who was eighty-one and lived alone in the city.","Naquele domingo, Lena ligou para o pai, que tinha oitenta e um anos e morava sozinho na cidade."],["“Dad,” she said, “are you busy tomorrow at ten?”","“Pai”, ela disse, “o senhor está ocupado amanhã às dez?”"]]],
ask:[
{q:"What was wrong with the headline?",o:["It turned a link into a cause.","It used an old photograph.","It said the coffee was terrible."],p:"w:misleading",why:"Lena tinha escrito que havia uma ligação, *and a link is not a cause*."},
{q:"What really seemed to help people live longer?",o:["Having friends who notice them.","Drinking exactly three cups.","Living near the sea."],p:"seemsto",why:"Se o pescador falta, alguém liga ou bate na porta. Quem bebia sozinho não vivia mais."},
{q:"Why does Lena call her father at the end?",o:["She wants to have coffee with him.","She needs him for her next study.","She wants to know how he slept."],p:"w:conclude",why:"*Are you busy tomorrow at ten?* É a hora do café na cidade pequena."}],
write:{q:"What was the coffee like in that café?",start:"The coffee",pt:"O café era horrível.",nota:"",en:"{The coffee|It|The coffee there|The coffee in that café} was {terrible|awful|horrible|very bad|really bad}."},
free:{pt:"Escreva sobre um hábito das pessoas da sua cidade, sem afirmar demais.",min:3,max:6,points:[["*tend to* + verbo"," tend to \\w+ ","People here tend to have dinner late."],["*seem to* ou *be likely to*"," (?:seems? to|(?:is|are) (?:more |not |most )?likely to) \\w+ ","It seems to help them sleep."],["uma palavra da unidade: *average*, *factor*, *trend*, *majority*…"," (?:average|factors?|trends?|majority|effects?|cause|causes|doubt|brain|data) ","The weather is an important factor."]],model:"People in my city tend to eat dinner very late. The heat is probably an important factor, because nobody wants to cook at six. Families seem to enjoy it, but we are likely to be tired in the morning."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={
verbs:"quote cite assume indicate cause conclude doubt tend appear drown ban",
find:{seemsto:/ (?:seems?|appears?) to (?:be|have|\w+) /,tendsto:/ tends? to /,likelyto:/ (?:likely|unlikely) to /},
rules:[
[/ (?:seems?|appears?) to (?:knows|has|is|are|indicates|understands|was|were|had|worked|accepted|read) /,"seemsto","Depois de *seems to*, o verbo fica puro: *seems to **know***.",/ (?:seems?|appears?) to /],
[/ (?:seems?|appears?) (?:be|have|know|indicate|understand|like|knows|has|is|knowing|being|having) /,"seemsto","Faltou o *to*: *seems **to** know*, *seems **to** be*.",/ (?:seems?|appears?) to /],
[/ (?:seems?|appears?) (?:that|like|as) /,"seemsto","A frase existe com *that*. Aqui o treino é a pessoa ou a coisa + *seems to* + o verbo puro.",/ (?:seems?|appears?) to /],
[/ (?:seems?|appears?) to (?:accept|work|like|read|forget) /,"seemsto","Já aconteceu, então use *to have* + a terceira forma: *seems **to have worked***.",/ (?:seems?|appears?) to have \w+/],
[/^ (?:it )?(?:seems?|appears?) (?:to )?(?:have|has|exist|there) /,"seemsto","“Parece haver” é ***There** seems to be*.",/^ there (?:seems?|appears?) /],
[/ (?:looks?|parece) to /,"seemsto","“Parece”, com verbo depois, é *seems to*.",/ (?:seems?|appears?) to /],
[/ tends? (?!to )\w+ /,"tendsto","Faltou o *to*: *tend **to** forget*.",/ tends? to /],
[/ tends? to (?:\w+s|\w+ing) /,"tendsto","Depois de *tend to*, o verbo fica puro: *tends to **forget***.",/^(?!.* tends? to (?:discuss|pass|miss|guess|bring|sing) ).* tends? to /],
[/ (?:have|has|having) (?:a |the )?tendenc(?:y|ies) /,"tendsto","“Tender a” é o verbo *tend to*, sem *have*.",/ tends? to /],
[/ (?:is|are|am) (?:tending|tended|used) to /,"tendsto","Aqui é *tend to*, sem *be*: *they **tend to** forget*.",/ tends? to /],
[/ (?:usually|normally|often) /,"tendsto","“Tender a” é o verbo *tend to*.",/ tends? to /],
[/ (?:it is )(?:likely|probable|possible) (?:that|the|this|to|it) /,"likelyto","A frase com *that* existe. Aqui o treino é: a pessoa ou a coisa + *is likely to* + o verbo puro.",/^(?! it is ).* likely to /],
[/ (?:probable|probably|possible) (?:to )?/,"likelyto","“É provável que” é *is **likely to*** + o verbo puro.",/ likely to /],
[/ (?:likely|unlikely) (?!to )\w+ /,"likelyto","Faltou o *to*: *is likely **to** win*.",/ likely to /],
[/ (?:likely|unlikely) to (?:will |\w+s |\w+ing )/,"likelyto","Depois de *likely to*, o verbo fica puro: *is likely to **rise***.",/ likely to /],
[/ (?:has|have) (?:more|most|bigger|a bigger|a better|the most|better) (?:chances?|probability)(?: of| to)? /,"likelyto","“Ter mais chance de” é ***be more likely to***.",/ likely to /],
[/^ (?!.* (?:is|are|am) (?:not )?(?:more |most )?(?:likely|unlikely)).* (?:likely|unlikely) to /,"likelyto","*Likely* pede o verbo *be*: *She **is** likely to win*.",/ (?:is|are|am) .*likely to /],
[/ (?:researches|datas|proofs|evidences) /,"w:research","Esta palavra não tem plural com *s*: *research*, *data*, *proof*."],
[/ in average /,"w:average","Em média é ***on** average*."],
[/ (?:make|makes|made|making) (?:a |an |some )?(?:\w+ )?(?:survey|research|experiment) /,"w:research","Pesquisa e experimento a gente *do*: *do a survey*, *do an experiment*.",/ (?:did|do|done|conducted) /],
[/ effect (?:in|over|at) /,"w:effect","Efeito em alguém é *an effect **on** you*."],
[/ (?:the )?most (?:accepted|voted|agree|seems?|is|knows?) /,"w:majority","“A maioria” é *the majority*.",/ majority /],
[/ (?:doubt|doubts|doubted) (?:of|about) (?:that|it) /,"w:doubt","*Doubt* vai direto na coisa: *I doubt it*."]
],
friend:`assume|suppose|*Suppose* também é supor, mas soa como palpite. O verbo desta unidade é *assume*.
assumed|supposed|*Supposed* também é supor, mas soa como palpite. O verbo desta unidade é *assume*.
assumed|took|*Take over* é assumir um cargo. Supor é *assume*.
research|search|*Search* é procurar. O estudo é *research*.
survey|search|*Search* é procurar. A pesquisa com perguntas é *survey*.
survey|research|*Research* é o estudo. A pesquisa com perguntas é *survey*.
effect|affect|*Affect* é o verbo afetar. O efeito é *effect*.
effect|efect|O efeito é *effect*, com dois *f*.
average|medium|*Medium* é tamanho médio. A média é *average*.
average|media|*Media* é a imprensa. A média é *average*.
trend|tendency|*Tendency* é inclinação de alguém. A moda, o rumo, é *trend*.
source|fountain|*Fountain* é a fonte de água. De onde vem a informação é *source*.
quoted|told|*Tell* é contar. Citar alguém é *quote*.
proof|prove|*Prove* é o verbo provar. A prova é *proof*.
proof|test|*Test* é a prova da escola. A prova de um fato é *proof*.
reliable|trustable|Não se usa *trustable*. É *reliable*.
reliable|confident|*Confident* é quem confia em si. Confiável é *reliable*.
headline|title|*Title* é o título de livro ou filme. No jornal, é *headline*.
conclude|finish|*Finish* é terminar. Chegar a uma conclusão é *conclude*.
concluded|finished|*Finish* é terminar. Chegar a uma conclusão é *conclude*.
statistics|statics|A estatística é *statistics*, com *tis* no meio.`,
same:`a thousand persons => a thousand people
is probably going to => is likely to
i have doubts about it => i doubt it`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"37",title:"Dizer sem afirmar demais",sub:"seems to, tends to, is likely to",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
