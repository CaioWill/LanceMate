/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 39: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Houve uma queda nas vendas.|queda, pequena ou lenta = decline; comece com There|There {was|has been} a {decline|drop|fall} in sales.
A|A decisão de fechar a loja foi difícil.||The decision to close the {store|shop} was {hard|difficult|tough}.
A|O voo foi cancelado devido à neve.|devido a = due to|The flight was {canceled|cancelled} due to {the |}snow.
A|Houve uma alta nos preços.|alta = rise; comece com There|There {was|has been} {a rise|an increase} in prices.
A|A proposta de cortar salários foi rejeitada.|proposta = proposal; rejeitar = reject|The proposal to {cut|reduce} {salaries|wages} was {rejected|turned down}.
A|A escassez de água se deve à falta de chuva.|se dever a = be due to; falta de = lack of|{The water shortage|The shortage of water} is due to {a |the |}lack of rain.
A|O fracasso do projeto foi devido à má organização.|fracasso = failure; má organização = poor planning|The failure of the project was due to {poor|bad} planning.
A|O comitê tomou a decisão de aumentar o orçamento.|tomar uma decisão = make a decision; aumentar = increase|The committee {made|took} the decision to {increase|raise} the budget.
A|A queda brusca no lucro surpreendeu a todos.|queda brusca = plunge; lucro = profit|The plunge in {profit|profits} surprised {everybody|everyone}.
A|Houve uma melhora no serviço?|melhora = improvement|{Has there been|Was there} {an|any} improvement in {the |}service?
A|A exigência de usar gravata foi retirada.|exigência = requirement; retirar, aqui = remove|The requirement to wear a tie was {removed|dropped}.
A|Devido à alta procura, os ingressos acabaram.|comece com Due; procura = demand; acabar, aqui = sell out|Due to {|the }high demand, {the |}tickets {sold out|have sold out|are sold out}.
A|Uma redução de dez por cento não é suficiente.|redução = reduction; por cento = percent|A {ten} percent {reduction|cut} is not enough.
A|O acordo de juntar as duas empresas foi anunciado hoje.|comece com The agreement; juntar empresas = merge|The agreement to merge {the two|both|the} companies was announced today.
A|As perdas são consequência de uma decisão ruim.|perda = loss|{|The }losses are {the|a} {consequence|result} of a bad decision.
A|A receita cresceu devido às exportações.|receita, de dinheiro = revenue; crescer, aqui = rise; exportação = export|Revenue {rose|grew|increased|has risen|has grown|has increased} due to exports.
A|A tentativa de implantar a nova política falhou.|implantar = implement|The attempt to implement {the|a} new policy {failed|was unsuccessful|was a failure}.
A|Não houve melhora devido à falta de dinheiro.|melhora = improvement; falta de = lack of|There {was|has been} no improvement due to {a |the |}lack of money.
A|Qual foi o motivo da alta no gasto anual?|motivo = reason; gasto = expense|What was the reason for the {rise|increase} in annual {expense|expenses|spending}?
A|A escolha de adiar a fusão foi sábia.|adiar = delay; fusão de empresas = merger; sábio = wise|The {choice|decision} to {delay|postpone|put off} the merger was wise.
B|A política da empresa é clara.|política, de regras = policy|{The {company|company's} policy|The policy of the company|Company policy} is clear.
B|Ela trabalha no departamento de vendas.||She works {in|at} {the sales department|sales}.
B|O comitê se reúne às sextas-feiras.||The committee meets on Fridays.
B|A fusão criou um gigante.|fusão de empresas = merger; gigante = giant|The merger created a giant.
B|Nós precisamos da sua aprovação.||We {need|require} your approval.
B|Quando sai o relatório anual?|sair, aqui = come out|When {does the annual report come out|is the annual report published|will the annual report come out|is the annual report coming out}?
B|Não havia exigência de idade.|comece com There; exigência = requirement|There {was no|was not an|were no} age {requirement|requirements}.
B|A oferta e a procura definem o preço.|oferta = supply; definir = set|Supply and demand {set|determine|define} {the price|prices|the prices}.
B|O que vocês fizeram com o excedente?|excedente = surplus|What did you do with {the|your} surplus?
B|Toda ação tem uma consequência.||{Every action has|All actions have} {a consequence|consequences}.
B|O fracasso ensina mais do que o sucesso.||Failure teaches more than success{| does}.
B|Quem escreveu esta proposta?||Who wrote this proposal?
B|A empresa teve lucro no ano passado?|ter lucro = make a profit|Did the company make a profit last year{| or not}?
B|Qual é a sua maior despesa?|despesa = expense|What is your {biggest|largest|greatest} expense?
B|O preço do ouro vai despencar.|despencar = plunge|The price of gold {will|is going to} plunge.
B|Penso, logo existo.|existir, aqui = be; logo = therefore|I think, therefore I {am|exist}.
B|Quando vocês vão implantar o sistema novo?|implantar = implement|When {will you|are you going to} implement the new system?
B|A receita não cobre os custos.|receita, de dinheiro = revenue|{|The }revenue does not cover the costs.
B|O sol nasce no leste, mas os preços sobem em todo lugar.|nascer e subir = rise; leste = east|The sun rises in the east, but prices {rise|are rising|go up} {everywhere|all over the place}.
B|O interesse por rádio está em declínio.|declínio = decline|Interest in {|the }radio is {in decline|declining|on the decline}.
C|Existe uma escassez de médicos nesta região.|escassez = shortage; região = area|There is a shortage of doctors in this {area|region}.
C|Nós não aprovamos a fusão, portanto votamos não.|portanto = therefore; fusão de empresas = merger|We did not {approve|approve of} the merger; therefore, we voted no.
C|O governo prometeu uma redução nos impostos.|imposto = tax|The government promised a {reduction|cut|decrease} in taxes.
C|O excedente de comida foi doado.|excedente = surplus|The {surplus food|food surplus|surplus of food} was donated.
C|Qual departamento cuida das férias?|cuidar de, aqui = deal with|Which department {deals with|handles|takes care of} {vacations|holidays|vacation}?
C|O comitê vai anunciar a decisão amanhã.||The committee {will|is going to} announce {the|its|their} decision tomorrow.
C|Eles implantaram a política sem aviso.|implantar = implement; aviso = notice|They implemented the policy without {|any }{notice|warning}.
C|A empresa teve uma perda enorme.|perda = loss|The company {had|suffered} a {huge|big|massive|enormous} loss.
C|Houve uma escassez de papel durante a guerra.|escassez = shortage; guerra = war|There was {a paper shortage|a shortage of paper} during the war.
C|O departamento já deu a aprovação?||Has the department given {its|their|the} approval{| yet}?
C|A redução do ruído foi uma grande melhora.|ruído = noise; melhora = improvement|The noise reduction was a {big|great|huge} improvement.
C|O lucro é a receita menos as despesas.|receita, de dinheiro = revenue; menos = minus; despesa = expense|Profit is revenue minus expenses.
C|O excedente fez o preço despencar.|excedente = surplus; despencar = plunge|The surplus {made|caused} {the price|prices|the prices} {|to }plunge.
C|A receita anual dobrou.|dobrar = double|{|The }annual revenue {doubled|has doubled}.
C|Nós aceitamos a perda e seguimos em frente.|seguir em frente = move on|We accepted {the|our} loss and moved on.
C|O declínio do bairro começou nos anos oitenta.|declínio = decline|The decline of the {neighborhood|area} {began|started} in the {eighties|80s|1980s}.
C|O conselho deu aprovação à proposta?|conselho, de empresa = board|Did the board give {its|their} approval to the proposal?
C|A consequência foi um fracasso total.||The consequence was {a total|a complete|total} failure.
C|Existe muita procura por este curso?|procura = demand|Is there {a lot of|much|high|great} demand for this course?
C|O curso é grátis; portanto, não há exigências.|portanto = therefore; exigência = requirement|The course is free; therefore, there are no requirements.
D|Se as despesas não tivessem subido, nós teríamos tido lucro.|despesa = expense; subir = rise|If {|the |our }expenses had not {risen|gone up|increased}, we would have {made a profit|had a profit}.
D|A política está sendo implantada em todos os departamentos.|implantar = implement|The policy is being implemented in {all departments|all the departments|every department|all of the departments}.
D|Sem saber da escassez, eles venderam tudo.|comece com Not; escassez = shortage|Not knowing about the shortage, they sold {everything|it all}.
D|A receita parece ter caído.|receita, de dinheiro = revenue|{|The }revenue {seems|appears} to have {fallen|dropped|gone down|declined}.
D|O comitê sugeriu cortar as despesas.|despesa = expense|The committee suggested {cutting|reducing} {|the }expenses.
D|É provável que os preços despenquem.|comece com Prices; despencar = plunge|{Prices|The prices} are likely to plunge.
D|A proposta que você escreveu precisa de aprovação.||The proposal {that |which |}you wrote needs {{|an }approval|to be approved}.
D|Nunca o lucro foi tão alto.|comece com Never|Never {has|have} {|the }{profit|profits} been so high.
D|A fusão terá sido concluída até junho.|concluir = complete; fusão de empresas = merger|The merger will have been {completed|finished|concluded} by June.
D|Quanto maior a procura, mais alto o preço.|procura = demand; quanto maior = the greater|The {greater|higher|bigger} the demand, the higher the price.
D|Eles deveriam ter previsto as consequências.|prever = foresee|They should have {foreseen|predicted} the consequences.
D|Dado o declínio, a decisão faz sentido.|dado = given; declínio = decline|Given the decline, the decision makes sense.
D|O excedente é vendido para outros países.|excedente = surplus|The surplus is {sold|being sold} to other countries.
D|Embora houvesse uma melhora, o fracasso era inevitável.|embora = although; inevitável = unavoidable|{Although|Even though|Though} there was an improvement, {|the }failure was {unavoidable|inevitable}.
D|Foi a redução que salvou a empresa.|comece com It|It was the reduction that saved the company.
D|O relatório anual, que é público, mostra uma perda.||The annual report, which is public, shows a loss.
D|Eu perguntei qual era a exigência.|exigência = requirement|I asked what the {requirement was|requirements were}.
D|Ele não foi contratado; portanto, nós não temos chefe.|portanto = therefore|He was not hired; therefore, we {have no|do not have a} boss.
D|Uma alta como esta nunca tinha acontecido antes.|alta = rise|A rise like this had never happened before.
D|O que nós precisamos é de uma política justa.|justo = fair|What we need is a fair policy.
E|Atenciosamente, Ana.|no fim de um e-mail formal; atenciosamente = sincerely|{Yours sincerely|Sincerely|Kind regards|Best regards}, Ana.
E|Prezado senhor Lima, obrigado pela sua carta.|no começo de uma carta: Dear|Dear Mr. Lima, {thank you|thanks} for your letter.
E|Segue em anexo o relatório.|comece com Please; em anexo = attached|Please find {attached the report|the report attached|the attached report|attached {my|our} report}.
E|Fico à sua disposição para qualquer dúvida.|comece com Please; dúvida, aqui = question|Please {do not hesitate to contact|feel free to contact} me {if you have any questions|with any questions}.
E|Aguardo a sua resposta.|aguardar, aqui = look forward to|I look forward to {your reply|hearing from you|your answer|your response}.
E|Obrigado pelo seu tempo.||{Thank you|Thanks} for {your time|taking the time}.
E|Eu escrevo a respeito do seu anúncio.|a respeito de = about; tempo: agora|I am writing {about|regarding} your {ad|advertisement}.
E|Eu gostaria de fazer uma reclamação.|reclamação = complaint|I would like to {make|file|lodge} a complaint.
E|Pedimos desculpas pelo atraso.|atraso = delay|We apologize for the delay.
E|Quem está no comando aqui?|no comando = in charge|Who is in charge here?
E|Pode me mandar por escrito?|por escrito = in writing|{Can|Could} you send it to me in writing?
E|Nós entraremos em contato.|entrar em contato = be in touch|We {will be|will get|are going to be} in touch.
E|Isso não é da minha área.|área, de trabalho = department|{That|This|It} is not my department.
E|Vamos direto ao assunto.|ir direto ao assunto = get to the point|Let us get {straight |}to the point.
E|Leia as letras miúdas.|letras miúdas = the fine print|Read the {fine|small} print.
E|Eu preciso pensar no assunto.|assunto: diga só it|I {need|have} to think {about it|it over|it through}.
E|Fechado!|quando os dois concordam|{Deal|It is a deal}!
E|Quem vai pagar a conta?|conta = bill|Who {is going to|will} pay the bill?
E|Ninguém me avisou.|avisar = tell|{Nobody|No one} told me.
E|São negócios, nada pessoal.|comece com It|It is {just |only }business, {nothing|it is not} personal.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["rise","alta, subir","a rise in prices",/\b(rise|rises|rising|rose|risen)\b/,"*Rise* sobe sozinho. *Raise* é alguém que aumenta.","aumento|aumentar|elevação".split("|")],
["plunge","queda brusca, despencar","a plunge in prices",/\bplung(e|es|ed|ing)\b/,"","despencar|cair muito|queda forte".split("|")],
["decline","declínio, queda lenta","a decline in sales",/\bdeclin(e|es|ed|ing)\b/,"É a queda aos poucos.","queda|diminuição|baixa".split("|")],
["surplus","excedente, sobra","a surplus of food",/\bsurplus(es)?\b/,"O contrário de *shortage*.","excesso".split("|")],
["merger","fusão (de empresas)","a merger between two banks",/\bmergers?\b/,"O verbo é *merge*.","união de empresas".split("|")],
["approval","aprovação","ask for approval",/\bapprovals?\b/],
["reduction","redução","a reduction in taxes",/\breductions?\b/,"","corte|diminuição".split("|")],
["requirement","exigência, requisito","meet the requirements",/\brequirements?\b/],
["shortage","escassez","a shortage of water",/\bshortages?\b/,"","falta|carência".split("|")],
["demand","procura, demanda","supply and demand",/\bdemands?\b/,"","exigência".split("|")],
["profit","lucro","make a profit",/\bprofits?\b/,"Ter lucro é ***make** a profit*.","ganho".split("|")],
["loss","perda, prejuízo","a big loss",/\bloss(es)?\b/,"O verbo perder é *lose*."],
["policy","política (regras)","company policy",/\bpolic(y|ies)\b/,"São as regras de um lugar. A política dos partidos é *politics*.","norma|diretriz".split("|")],
["department","departamento, setor","the sales department",/\bdepartments?\b/],
["committee","comitê","a member of the committee",/\bcommittees?\b/,"Tem tudo dobrado: *mm*, *tt*, *ee*.","comissão".split("|")],
["proposal","proposta","accept a proposal",/\bproposals?\b/],
["decision","decisão","make a decision",/\bdecisions?\b/,"Tomar uma decisão é ***make** a decision*."],
["annual","anual","the annual report",/\bannual\b/],
["expense","despesa","travel expenses",/\bexpenses?\b/,"","gasto|custo".split("|")],
["revenue","receita (dinheiro)","annual revenue",/\brevenues?\b/,"É o dinheiro que entra. A receita de bolo é *recipe*.","faturamento|renda".split("|")],
["consequence","consequência","face the consequences",/\bconsequences?\b/],
["failure","fracasso","a total failure",/\bfailures?\b/,"O verbo é *fail*.","falha|insucesso".split("|")],
["improvement","melhora","an improvement in quality",/\bimprovements?\b/,"O verbo é *improve*.","melhoria|aperfeiçoamento".split("|")],
["implement","implantar","implement a new policy",/\bimplement(s|ed|ing)?\b/,"É pôr em prática.","pôr em prática|colocar em prática|implementar".split("|")],
["therefore","portanto","and therefore",/\btherefore\b/,"É formal. Na conversa, use *so*.","logo|por isso|sendo assim".split("|")]
];
/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","Qual frase você esperaria ler num relatório da empresa?",["We sold less because it rained a lot.","There was a decline in sales due to heavy rain.","Sales went down, you know, the rain!"],1,"As três dizem a mesma coisa. O texto formal troca verbo por nome: *sold less* vira *a decline in sales*. Errar neste passo não conta."]}],
[{r:[["*Prices **rose**.*","Os preços subiram. É o jeito da conversa."],["***There was a rise in** prices.*","Houve uma alta nos preços. É o jeito do relatório."],["*They **decided** to close.*","Eles decidiram fechar."],["***The decision to close** was hard.*","A decisão de fechar foi difícil. Agora dá para falar da decisão."],["*It failed **due to** the rain.*","Fracassou devido à chuva."]]},
 {q:["d1","*The decision to sell the house surprised me.* O que me surpreendeu?",["A casa","A decisão"],1,"*The decision to sell the house* é uma peça só, e quem manda nela é *decision*."]},
 {q:["d2","*due to the strike* é igual a…",["because of the strike","in spite of the strike"],0,"*Due to* é o *because of* dos textos formais."]}],
[{h:"Subiu, caiu"},{r:[["nome + in","a rise **in** prices, a decline **in** sales"],["sem número","There was **a rise** in prices."],["com número","a ten percent **reduction**"]]},
 {h:"Nome + to + verbo"},{r:[["a decisão de","the decision **to close**"],["a proposta de","the proposal **to cut** salaries"],["a tentativa de","the attempt **to change** the rules"]]},
 {h:"Devido a"},{r:[["+ nome","**due to** the snow, **due to** high demand"]]},
 {t:"Depois de *due to* vem uma coisa, não uma frase inteira. Para uma frase, use *because*."}],
[{r:[["*a rise **in** prices*","Não *a rise of prices* nem *of the prices*.","O que sobe ou desce pede ***in***."],["*the decision **to** close*","Não *the decision of close*.","“Decisão de fazer” é *decision **to** do*."],["***due to** the rain*","Não *due the rain* nem *due to it rained*.","O *to* não some, e depois vem um nome."],["***There was** a decline.*","Não *Had a decline*.","“Houve” é *there was*, como sempre."]]}],
[],
[{r:[["Houve uma alta em…","***There was a rise in**…*"],["A decisão de…","***The decision to**…*"],["Devido a…","***Due to**…*"],["Portanto…","***Therefore**, …*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"risein",q:"“Houve uma queda nos preços.” Complete:",f:"There was a decline ___ prices.",o:["of the","in","from"],a:1,why:"O que sobe ou desce pede *in*: *a decline in prices*."},
{p:"risein",q:"Qual é a forma de relatório?",f:"",o:["There was a rise in costs.","Had a rise of the costs.","There was risen the costs."],a:0,why:"*There was a rise in* + a coisa."},
{p:"decisionto",q:"“A decisão de vender a casa foi dela.” Complete:",f:"The decision ___ the house was hers.",o:["of sell","for selling","to sell"],a:2,why:"*Decision* pede *to* + o verbo puro."},
{p:"decisionto",q:"“A tentativa de fugir falhou.” Complete:",f:"The attempt ___ failed.",o:["to escape","of escape","escaping"],a:0,why:"*Attempt* também pede *to* + o verbo puro."},
{p:"dueto",q:"“Devido à greve, não há ônibus.” Complete:",f:"___ the strike, there are no buses.",o:["Due","Due of","Due to"],a:2,why:"*Due to* anda sempre com o *to*."},
{p:"w:policy",q:"“Isso é contra a política da empresa.” Complete:",f:"That is against company ___.",o:["politics","policy","police"],a:1,why:"As regras de um lugar são *policy*. *Politics* é a dos partidos."}
];

/* ---------- reforço dos pontos novos: ponto | português | nota | respostas aceitas ---------- */
const REF=`
risein|Houve uma alta no número de turistas.|alta = rise; comece com There|There {was|has been} {a rise|an increase} in the number of tourists.
risein|Uma redução no trânsito ajudaria a todos.|redução = reduction|A {reduction|decrease} in traffic would help {everybody|everyone}.
risein|Nós vimos uma melhora na sua saúde.|melhora = improvement|We {saw|have seen} an improvement in your health.
risein|Houve um declínio no interesse?|declínio = decline|{Was there|Has there been} a decline in interest?
decisionto|A decisão de se mudar foi minha.|se mudar, de casa = move|The decision to move was mine.
decisionto|A tentativa de salvar o barco falhou.|tentativa = attempt|The attempt to save the boat failed.
decisionto|Ela tem o direito de saber.|direito = right|She has {the|a} right to know.
decisionto|A promessa de baixar os preços foi quebrada.|promessa = promise; baixar = lower|The promise to {lower|reduce|cut} {|the }prices was broken.
dueto|A escola está fechada devido à tempestade.|devido a = due to|The school is closed due to the storm.
dueto|Devido a um erro, nós pagamos duas vezes.|comece com Due|Due to {a mistake|an error}, we paid twice.
dueto|O atraso foi devido a um acidente.|atraso = delay|The delay was due to an accident.
dueto|O sucesso dela se deve ao trabalho duro.|se dever a = be due to|Her success is due to hard work.
`;

/* ---------- ouvir: L = ditado; H = o que foi dito; T = trecho com pergunta sobre o sentido (a primeira é a certa) ---------- */
const LISTEN=`
H|w:rise|Houve uma alta nos preços.|There was a rise in prices.|There was a prize in rice.|There were rising prices.|*A rise in* sai junto, com o *s* soando como *z*: “â-ráizin”.
L|O trem está atrasado devido à neve.|devido a = due to; atrasado = late|The train is late due to the snow.#*Due to* corre: “dú-tâ”.
T|w:policy|Obrigada por ligar para o Banco Central. Devido à alta procura, o seu tempo de espera é de quarenta minutos. A sua ligação é muito importante para nós. Se for assim tão importante, o senhor deve estar pensando, por que não contratamos mais gente? É uma boa pergunta. Eu fiz a mesma pergunta na minha entrevista de saída. Por favor, continue na linha.|Thank you for calling Central Bank. Due to high demand, your waiting time is forty minutes. Your call is very important to us. If it is so important, you may be thinking, why do we not hire more people? That is a good question. I asked the same thing in my last meeting with my boss. This is also my last day. Please stay on the line.|Why can the speaker be so honest?|She is leaving the job.|She is new at the bank.|She owns the bank.|*This is also my last day*: ela não tem mais nada a perder.
L|A decisão de fechar foi minha.|A decisão de fechar|The decision to close was mine.#*To* vira “tâ” antes de *close*.
T|w:surplus|Todo ano, nós plantamos tomate demais. No começo, eu dava o excedente para os vizinhos. Depois, eles começaram a se esconder quando me viam com uma sacola. No ano passado, deixei uma mesa na calçada com uma placa: “Tomates, um dólar cada. Só um por pessoa.” Acabaram em vinte minutos. As pessoas não querem o que sobra. Elas querem o que está acabando.|Every year, we grow too many tomatoes. At first, I gave the surplus to our neighbors. Then they started to hide when they saw me with a bag. Last year, I put a table on the sidewalk with a sign: “Tomatoes, one dollar each. Only one per person.” They were gone in twenty minutes. People do not want what is left over. They want what is running out.|What made people want the tomatoes?|They thought that there were few.|They were free that day.|They were better than the year before.|A placa dizia *only one per person*. A pressa veio da ideia de falta.
L|Houve uma melhora no serviço.|comece com There; melhora = improvement|There was an improvement in the service.#A força de *improvement* é no meio: “imprúvment”.
H|w:profit|Eles tiveram lucro este ano.|They made a profit this year.|They made a prophet this year.|They made a promise this year.|*Profit* termina em “fit”, curto.
T|w:committee|Nós formamos um comitê para decidir a cor da porta da frente. Isso foi em janeiro. Em março, o comitê pediu um relatório sobre portas. Em maio, houve uma votação, e deu empate. Em julho, criamos um segundo comitê para estudar o primeiro. Ontem à noite, alguém pintou a porta de verde e não deixou nome. Ficou linda, e ninguém está procurando o culpado.|We formed a committee to choose the color of our front door. That was in January. In March, the committee asked for a report about doors. In May, there was a vote, and nobody won. In July, we created a second committee to study the first one. Last night, somebody painted the door green and did not leave a name. It looks lovely, and nobody is looking for the person.|How do people feel about the green door?|They are happy that somebody acted.|They want to vote again.|They are angry with the painter.|*It looks lovely, and nobody is looking for the person*: alguém resolveu, e ficou bom.
L|Portanto, nós dissemos não.|portanto = therefore|Therefore, we said no.#A força de *therefore* é no começo: “dérfór”.
T|w:decision|Eu pedi demissão num domingo, no banho. Quando contei, todos perguntaram se eu tinha pensado bem. Pensei durante nove anos. O que me faltou, naquele tempo todo, não foi pensar. A minha mesa ainda está lá, vazia. Eu abri uma padaria pequena, ganho a metade e acordo às quatro. Faz três anos que não tenho dor de cabeça.|I quit my job on a Sunday, in the shower. When I told people, they asked if I had really thought about it. I had thought about it for nine years. Thinking was not what I needed. I opened a small bakery, I make half the money, and I get up at four. I have not had a headache in three years.|How does the speaker feel about the decision now?|It was right, but it came late.|It was made too fast.|It was bad because of the money.|A pessoa pensou por nove anos, e hoje não tem mais dor de cabeça.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Third Annual Report",art:"s39",news:[["factory","fábrica"],["chairs","cadeiras"],["board","diretoria"],["owner","dono"],["wood","madeira"],["leg","perna"],["hammer","martelo"],["repair","consertar"]],
G:`hugo=nome de quem escreve os relatórios|vera=nome da diretora|mendes=sobrenome|report=relatório|reports=report:relatório|alma=nome de uma funcionária|company=empresa|1920=ano de 1920|meant=mean:querer dizer|past=além de|due=due to: devido a|weather=clima, tempo|director=diretora|positive=positivo|temporary=temporário|created=create:criar|became=become:virar|midnight=meia-noite|copy=cópia|front=frente (in front of: na frente de)|member=membro|anymore=mais (not anymore: não mais)|blame=culpar (be to blame: ter culpa)|crack=estalo|disappeared=disappear:sumir|finally=finalmente|spring=primavera|line=linha|deleted=delete:apagar|own=próprio|anywhere=em lugar nenhum|computer=computador|thirty-one=trinta e um`,
text:[
[["Hugo wrote the reports at Mendes and Company, a factory that had made chairs since 1920.","Hugo escrevia os relatórios da Mendes e Companhia, uma fábrica que fazia cadeiras desde 1920."],["He was good at his job, which meant that nobody ever read past the first page.","Ele era bom no que fazia, o que queria dizer que ninguém passava da primeira página."]],
[["In his first annual report, he wrote: “There was a small decline in sales due to the weather.”","No primeiro relatório anual, ele escreveu: “Houve um pequeno declínio nas vendas devido ao clima.”"],["The weather had been perfect.","O clima tinha sido perfeito."],["But Vera, the director, had asked him to be positive, and the committee was very pleased.","Mas Vera, a diretora, tinha pedido que ele fosse positivo, e o comitê ficou muito satisfeito."]],
[["In the second one, he wrote: “A temporary reduction in demand has created a surplus of chairs.”","No segundo, ele escreveu: “Uma redução temporária na procura gerou um excedente de cadeiras.”"],["This meant that nine thousand chairs were sitting in the dark, with nobody sitting on them.","Isso queria dizer que nove mil cadeiras estavam sentadas no escuro, sem ninguém sentado nelas."],["The room where they were kept was so full that the door did not close.","O depósito onde elas ficavam estava tão cheio que a porta não fechava."],["The committee gave its approval in six minutes and went to lunch.","O comitê deu a aprovação em seis minutos e foi almoçar."]],
[["That winter, forty people lost their jobs.","Naquele inverno, quarenta pessoas perderam o emprego."],["In the report, they became “a reduction in annual expenses”.","No relatório, elas viraram “uma redução nas despesas anuais”."],["One of them was Alma, who had taught Hugo how to repair a chair on his first day.","Uma delas era Alma, que tinha ensinado Hugo a consertar uma cadeira no primeiro dia dele."],["She left him her small hammer, and she did not say goodbye.","Ela deixou para ele o seu martelinho e não se despediu."],["She had worked there for thirty-one years.","Ela tinha trabalhado lá por trinta e um anos."],["That evening, Hugo read his own words again, and he could not find her anywhere in them.","Naquela noite, Hugo releu as próprias palavras e não conseguiu achar Alma em lugar nenhum delas."]],
[["So, for the third report, Hugo made a decision.","Então, para o terceiro relatório, Hugo tomou uma decisão."],["He put the hammer on his desk, next to the computer.","Ele pôs o martelo na mesa, ao lado do computador."],["He deleted “decline”, “reduction” and “due to”.","Apagou “declínio”, “redução” e “devido a”."],["He stayed until midnight, and he wrote only one page.","Ele ficou até a meia-noite e escreveu uma página só."],["The next morning, he put a copy in front of every member of the board, and he sat down.","Na manhã seguinte, ele pôs uma cópia na frente de cada membro da diretoria e se sentou."]],
[["“Our chairs are not good anymore,” it said.","“As nossas cadeiras não são mais boas”, dizia."],["“We started to buy cheap wood six years ago to make more profit. The legs break.","“Começamos a comprar madeira barata há seis anos para ter mais lucro. As pernas quebram."],["People do not buy a second chair from a company when they have fallen off the first one.","Ninguém compra a segunda cadeira de uma empresa depois de cair da primeira."],["The weather is not to blame. We are.”","A culpa não é do clima. É nossa.”"]],
[["Nobody spoke. Somebody’s phone rang, and nobody answered it.","Ninguém falou. O telefone de alguém tocou, e ninguém atendeu."],["Vera read the page twice. Then she took off her glasses.","Vera leu a página duas vezes. Depois tirou os óculos."],["“Hugo,” she said slowly, “this is not how we write reports.”","“Hugo”, ela disse devagar, “não é assim que nós escrevemos relatórios.”"],["“No,” said Hugo. “It is not.”","“Não”, disse Hugo. “Não é.”"]],
[["At the end of the table, old Mr. Mendes, the owner, who had not said a word in a meeting for years, tried to stand up.","Na ponta da mesa, o velho senhor Mendes, o dono, que não dizia uma palavra em reunião havia anos, tentou se levantar."],["Like everybody in that room, he was sitting on one of the nine thousand.","Como todo mundo naquela sala, ele estava sentado numa das nove mil."],["There was a loud crack, and he disappeared.","Ouviu-se um estalo alto, e ele sumiu."],["Everybody ran to help him, but he was laughing on the floor, with a chair leg in his hand.","Todos correram para ajudar, mas ele estava rindo no chão, com uma perna de cadeira na mão."],["“Finally,” he said, “a report that I can understand.”","“Até que enfim”, ele disse, “um relatório que eu consigo entender.”"]],
[["The company is smaller now, and the wood is good.","A empresa é menor agora, e a madeira é boa."],["Alma came back in the spring to run a new department, which repairs every chair that they ever sold, for free.","Alma voltou na primavera para cuidar de um departamento novo, que conserta de graça toda cadeira que eles já venderam."],["Vera keeps a broken chair leg on her desk.","Vera guarda uma perna de cadeira quebrada na mesa dela."],["When new people ask her what it is, she says, “That is the best report that I have ever read.”","Quando gente nova pergunta o que é aquilo, ela diz: “É o melhor relatório que eu já li.”"],["Hugo still writes the annual report.","Hugo ainda escreve o relatório anual."],["Last year it was one line long: “We made fewer chairs, and nobody fell.”","No ano passado, tinha uma linha só: “Fizemos menos cadeiras, e ninguém caiu.”"]]],
ask:[
{q:"What was wrong with Hugo’s first two reports?",o:["They hid the truth with nice words.","They had mistakes in the numbers.","They were too short."],p:"dueto",why:"*Due to the weather*, mas o clima tinha sido perfeito. As palavras bonitas escondiam o problema."},
{q:"Why did sales really go down?",o:["The company had started to use bad wood.","People wanted cheaper chairs.","There were not enough workers."],p:"w:profit",why:"*We started to buy cheap wood to make more profit. The legs break.*"},
{q:"Why did the owner’s fall help Hugo?",o:["It proved that the report was true.","It made Vera feel sorry for him.","It ended the meeting early."],p:"w:failure",why:"A perna da cadeira quebrou na hora: era exatamente o que a página dizia."}],
write:{q:"What did Alma leave for Hugo?",start:"She",pt:"Ela deixou o martelinho dela.",nota:"",en:"{She|Alma} left {|him |Hugo }{her|a|her small|a small} hammer{| for him| for Hugo}."},
free:{pt:"Escreva um e-mail formal curto para o seu chefe: conte um problema e proponha uma solução.",min:3,max:6,points:[["*due to*"," due to ","The delay was due to a problem with the computers."],["*a … in* ou *the decision to*"," (?:(?:rise|decline|reduction|improvement|increase|decrease|drop|plunge) in|(?:decision|proposal|attempt|plan|right|need) to) ","There was a decline in sales."],["uma palavra da unidade: *policy*, *expense*, *therefore*, *proposal*…"," (?:polic(?:y|ies)|expenses?|therefore|proposals?|approval|departments?|committee|shortage|demand|profits?|loss(?:es)?|decisions?|improvements?|consequences?) ","I would like to make a proposal."]],model:"Dear Ms. Reis, there has been a rise in complaints due to the long lines. Therefore, I would like to make a proposal: we could open one hour earlier. The decision is yours, of course. Kind regards, Leo."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={
verbs:"foresee/foresaw/foreseen/foreseeing rise/rose/risen plunge decline implement reject merge double donate announce",
find:{risein:/ (?:rise|decline|plunge|reduction|improvement|drop|increase|decrease|cut|fall) in (?!the evening|the morning)/,decisionto:/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) to /,dueto:/ due to /},
rules:[
[/ due (?!to )\w+ /,"dueto","Faltou o *to*: *due **to** the snow*.",/ due to /],
[/ due to (?:it|he|she|they|we|i|you|there) \w+ /,"dueto","Depois de *due to* vem uma coisa, não uma frase: *due to **the snow***.",/ due to /],
[/ (?:because|owing|thanks|devid|for cause|by cause) /,"dueto","A frase existe assim. Aqui o treino é *due to*, “devido a”.",/ due to /],
[/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) (?:of|for|in|about|from) /,"decisionto","Aqui é *to* + o verbo puro: *the decision **to** close*.",/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) to /],
[/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) to \w+ing /,"decisionto","Depois do *to*, o verbo fica puro: *the decision to **close***.",/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) to /],
[/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) (?:close|closing|cut|cutting|increase|increasing|raise|wear|wearing|merge|merging|implement|implementing|delay|delaying|move|moving|save|saving|know|lower|lowering) /,"decisionto","Faltou o *to*: *the decision **to** close*.",/ (?:decision|proposal|requirement|attempt|agreement|choice|right|promise) to /],
[/ (?:rise|decline|plunge|reduction|improvement|drop|increase|decrease|fall) (?:of|on|at|for|from|to) /,"risein","O que sobe, desce ou melhora pede *in*: *a rise **in** prices*.",/ (?:rise|decline|plunge|reduction|improvement|drop|increase|decrease|fall) in /],
[/^ (?:had|have|has|it had|it was|was|were|existed|happened) /,"risein","“Houve” é *there was* ou *there has been*.",/^ (?:there|was there|has there) /],
[/ (?:prices|sales|taxes|traffic|tourists|service|interest|health) (?:rise|decline|reduction|improvement) /,"risein","Aqui o treino é a ordem com *in*: *a rise **in** prices*.",/ (?:rise|decline|plunge|reduction|improvement) in /],
[/ (?:did|do|does|had|have|has|get|got) (?:a |the )?decision /,"w:decision","Tomar uma decisão é ***make** a decision*.",/ (?:made|make|makes|took) /],
[/ (?:have|has|had|get|got|win|won|gain) (?:a )?profits? /,"w:profit","Ter lucro é ***make** a profit*.",/ make /],
[/ politics? /,"w:policy","As regras de uma empresa ou de um governo são *policy*. *Politics* é a política dos partidos.",/ polic(?:y|ies) /],
[/ (?:raise|raised|raises) (?:in|of) /,"w:rise","A alta de preços é *rise*. *Raise* é o aumento de salário.",/ rise in /],
[/ prices (?:raise|raised) /,"w:rise","O preço sobe sozinho: *prices **rise***.",/ prices rise /],
[/ (?:falta|lack) of (?:doctors|paper|water) /,"w:shortage","A escassez é *shortage*.",/ shortage /]
],
friend:`revenue|recipe|*Recipe* é a receita de cozinha. O dinheiro que entra é *revenue*.
revenue|prescription|*Prescription* é a receita do médico. O dinheiro que entra é *revenue*.
policy|police|*Police* é a polícia. As regras são *policy*.
loss|lost|*Lost* é perdido. A perda é *loss*.
losses|losts|A perda é *loss*, e no plural *losses*.
failure|fail|*Fail* é o verbo fracassar. O fracasso é *failure*.
approval|approve|*Approve* é o verbo aprovar. A aprovação é *approval*.
improvement|improve|*Improve* é o verbo melhorar. A melhora é *improvement*.
reduction|reduce|*Reduce* é o verbo reduzir. A redução é *reduction*.
merger|fusion|*Fusion* é a mistura de estilos ou de átomos. A fusão de empresas é *merger*.
expense|expensive|*Expensive* é caro. A despesa é *expense*.
annual|anual|Em inglês tem dois *n*: *annual*.
committee|comity|Comitê é *committee*.
demand|search|*Search* é procurar algo. A procura do mercado é *demand*.
requirement|exigence|A exigência é *requirement*.
shortage|absence|*Absence* é a ausência de alguém. A escassez é *shortage*.
profit|lucre|O lucro é *profit*.
implement|implant|*Implant* é o implante do dentista. Pôr em prática é *implement*.
implemented|implanted|*Implant* é o implante do dentista. Pôr em prática é *implement*.`,
same:`we have no boss => we do not have a boss
every person was surprised => everybody was surprised`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"39",title:"Escrita formal",sub:"a rise in, a decision to, due to",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
