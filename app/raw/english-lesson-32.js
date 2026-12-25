/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 32: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu gostaria de pedir um desconto.|formal: gostaria de = would like to; pedir = request|I would like to {request|ask for} a discount.
A|Escrevo para perguntar sobre o meu pedido.|formal: escrevo para = I am writing to; pedido de compra = order|I am writing to {ask|inquire} about my order.
A|O senhor poderia me enviar a nota fiscal?|formal: poderia = could; nota fiscal = invoice|Could you {|please }send me the invoice{|, please}?
A|Você me manda a nota fiscal?|para um colega próximo: use can|Can you send {me the invoice|the invoice to me|the invoice over}?
A|Nós pedimos desculpas pelo transtorno.|formal: pedir desculpas = apologize; transtorno = inconvenience|We apologize for the inconvenience.
A|Foi mal pelo atraso!|para um amigo: foi mal = sorry|Sorry {I am late|for being late|for the delay|about the delay}!
A|Infelizmente, nós não podemos aprovar o pagamento.||Unfortunately, we {can not|are unable to|are not able to} approve the payment.
A|Segue em anexo o rascunho.|formal: segue em anexo = please find attached|Please find {attached the draft|the draft attached}.
A|Fico no aguardo da sua resposta.|formal: não vejo a hora de receber notícias suas = I look forward to hearing from you|I look forward to {hearing from you|your {reply|answer|response}}.
A|Me avisa se tiver novidade!|para um amigo: avisar = let me know; novidade = update|Let me know if {there is an update|there are any updates|you have any updates|you have an update|you have {|any }news|there is {|any }news|you hear anything}!
A|Por favor, informe-nos sobre qualquer mudança.|formal: informar sobre = inform … of|Please inform us {of|about} any {change|changes}.
A|O senhor se importaria de remarcar a reunião?|formal: se importaria de = would you mind; remarcar = reschedule|Would you mind {rescheduling|moving} the meeting?
A|Dá para mudar a reunião?|para um colega próximo: dá para = can we|Can we {move|change|reschedule} the meeting?
A|Eu gostaria de entrar em contato com o fornecedor.|formal: gostaria de = would like to; fornecedor = supplier|I would like to {contact|get in touch with} the supplier.
A|Escrevo a respeito da garantia.|formal: a respeito de = regarding; garantia = warranty|I am writing {regarding|about} the warranty.
A|Nós agradeceríamos a sua ajuda.|formal: agradeceríamos = would appreciate; ajuda = assistance|We would appreciate your {assistance|help}.
A|Valeu pela ajuda!|para um amigo: valeu = thanks|{Thanks|Thank you} for {the|your} help!
A|O senhor recebeu a minha mensagem?|formal: receber = receive|{Did you {receive|get}|Have you {received|gotten}} my message?
A|Caso precise de ajuda, entre em contato conosco.|formal: caso = if; ajuda = assistance; diga please|If you need {|any }{assistance|help}, please contact us.
A|Precisa de ajuda? Me liga!|para um amigo: a pergunta pode começar pelo verbo need|{Need|Do you need} {|any |some }help? {Call me|Give me a call}!
B|O nosso fornecedor fechou.||Our supplier {has closed|closed|is closed}{| down}.
B|Esta compra foi cara.|compra, uma só, formal = purchase|This purchase was expensive.
B|É urgente?||Is {it|this} urgent?
B|Eu estou escrevendo um rascunho.||I am {writing|working on} a draft.
B|O cliente tem sempre razão.|cliente de um escritório = client|The {client|customer} is always right.
B|Nós temos alguma novidade?|novidade, atualização = update|Do we have {any {updates|update|news}|an update}?
B|A garantia acabou.||The warranty {has expired|expired|is over|has ended|ended|has run out|ran out}.
B|O pagamento não chegou.||The payment {has not arrived|did not arrive|has not come}{| yet}.
B|Esta festa é formal?||Is this {party formal|a formal party}?
B|Eu aceito as suas desculpas.|desculpas, no nome = apology|I accept your {apology|apologies}.
B|Combinado!|combinado, fechado = deal|{Deal|It is a deal}!
B|Eu anexei a foto.||I {attached|have attached} the {photo|picture}.
B|Eu te encaminho a mensagem.|encaminhar = forward|I will forward {you the message|the message to you|the message}.
B|O chefe aprovou a ideia.||The boss {approved|has approved} the idea.
B|Qual é a sua solicitação?|solicitação = request|What is your request?
B|Eles nos informaram ontem.||They {informed|notified} us yesterday.
B|Nós recebemos muitas reclamações.||We {receive|received|get|got|have received|have gotten} {many|a lot of|lots of} complaints.
B|Tem desconto para estudantes?||{Is there|Do you have} a {discount for students|student discount}?
B|Infelizmente, não.||Unfortunately{, no| not}.
B|Atualize a lista.|atualizar = update|Update the list.
C|Nós recebemos um pedido urgente.|pedido, solicitação = request|We {received|have received|got|have gotten} an urgent request.
C|O cliente quer um pedido de desculpas formal.|cliente de um escritório = client; pedido de desculpas = apology|The {client|customer} wants a formal apology.
C|O fornecedor cancelou o negócio.|negócio fechado = deal|The supplier {canceled|has canceled} the deal.
C|Encaminhe a nota fiscal para o cliente.|encaminhar = forward|Forward {the invoice to the {client|customer}|the {client|customer} the invoice}.
C|Eu tenho uma pergunta a respeito da sua compra.|formal: a respeito de = regarding; compra = purchase|I have a question {regarding|about} your purchase.
C|A garantia cobre esta compra?|cobrir = cover|Does the warranty cover this purchase?
C|Eles aprovaram o rascunho.||They {approved|have approved} the draft.
C|Nós tivemos de remarcar por causa de um problema urgente.||We had to reschedule {because of|due to} an urgent {problem|issue|matter}.
C|Infelizmente, o desconto acabou.||Unfortunately, the discount {is over|has ended|ended|has expired|expired|is gone}.
C|O formulário de pagamento está em anexo.|formulário = form; em anexo = attached|The payment form is {attached|enclosed}.
C|Quem vai entrar em contato com o banco?||Who {is going to|will} contact the bank?
C|A respeito da reunião, ela foi remarcada.|formal: a respeito de = regarding|Regarding the meeting, it {was|has been} rescheduled.
C|O transtorno foi pequeno.||The inconvenience was {small|minor}.
C|Nós sentimos muito por qualquer transtorno.||We are {|very |so }sorry for any inconvenience.
C|Isto é um bom negócio.|bom negócio, boa compra = good deal|{This|It|That} is a good deal.
C|Por que você encaminhou a minha mensagem?||Why {did you forward|have you forwarded} my message?
C|Ele escreveu um longo pedido de desculpas.|pedido de desculpas = apology|He {wrote|has written} {|me |us }a {long|lengthy} apology.
C|Você precisa de uma roupa formal.||You need formal {clothes|clothing}.
C|Ninguém informou os clientes.|clientes de um escritório = clients|{Nobody|No one} informed the {clients|customers}.
C|Eles oferecem assistência por telefone.||They {offer|provide|give} assistance {by|over the|on the} phone.
D|Se o fornecedor não responder, nós vamos cancelar o negócio.|negócio fechado = deal|If the supplier does not {answer|reply|respond}, we {will|are going to} cancel the deal.
D|A nota fiscal deveria ter sido enviada ontem.||The invoice should have been sent {|out }yesterday.
D|Embora seja urgente, ninguém respondeu.||{Although|Even though|Though} it is urgent, {nobody|no one} {has {answered|replied|responded}|answered|replied|responded}.
D|Ela sugeriu remarcar a consulta.||She suggested {rescheduling|that we reschedule|we reschedule} the appointment.
D|O pagamento ainda está sendo aprovado.||The payment {is still|still is} being approved.
D|O cliente cujo pedido foi recusado ficou bravo.|pedido, solicitação = request|The {client|customer} whose request was {refused|rejected|denied} {was|got} {angry|mad}.
D|Se você tivesse lido o rascunho, teria visto o erro.||If you had read the draft, you would have {seen|noticed} the {mistake|error}.
D|Eu não me lembro de ter recebido essa mensagem.|lembrar de ter feito = remember doing|I do not remember {receiving|getting} {that|this} message.
D|Você sabe se a garantia ainda vale?|valer, estar valendo = be good|Do you know {if|whether} the warranty is still {good|valid}?
D|Eles nunca pediram desculpas pelo transtorno.||They {never apologized|have never apologized} for the inconvenience.
D|Eu não fui informado da mudança.||I was not informed {of|about} the change.
D|O que eu quero é um pedido de desculpas.|pedido de desculpas = apology|What I want is an apology.
D|Infelizmente, o voo tinha sido cancelado.||{Unfortunately, the flight had been canceled|The flight had been canceled, unfortunately}.
D|O desconto é bom demais para ser verdade.||The discount is too good to be true.
D|Até sexta, nós vamos ter atualizado todos os preços.||{By Friday, we will have updated all {|of }the prices|We will have updated all {|of }the prices by Friday}.
D|Foi ela que encaminhou a foto.||{It was {she|her}|She was the one|She is the one} who forwarded the {photo|picture}.
D|A compra não pode ser cancelada.|compra, uma só = purchase|The purchase can not be canceled.
D|Eu queria que o jantar não fosse tão formal.|queria, aqui = I wish|I wish {|that }{the |}dinner {were|was} not so formal.
D|Não se esqueça de anexar o arquivo.||Do not forget to attach the file.
D|Quem precisa de assistência deve ligar para este número.|quem, em geral = anyone who|{Anyone who needs|Anybody who needs|People who need|Those who need} assistance should call this number.
E|Como eu posso entrar em contato com você?||How can I {contact|reach|get in touch with} you?
E|Eu não tenho nada a dizer a respeito disso.|formal: a respeito de = regarding|I {have nothing|do not have anything} to say {regarding|about} {that|this|it}.
E|Até mais!|até mais = see you later|See you {later|soon|around}!
E|Me liga quando chegar.||Call me when you {arrive|get {there|here|home}}.
E|Como foi a entrevista?||{How was {the|your} interview|How did {the|your} interview go}?
E|Não se preocupe, eu faço.||Do not worry, {I will|I can|let me} do it.
E|Que tal um café?|que tal = how about|How about {a coffee|a cup of coffee|some coffee|coffee}?
E|Eu te ligo mais tarde.||I will {call|phone|ring} you {later|back later|later on}.
E|Desculpe a demora para responder.|demorar tanto para = take so long to|Sorry {for taking|it took me|I took} so long to {answer|reply|respond}.
E|O senhor poderia repetir, por favor?||Could you {{|please }{repeat {that|it}|say that again}|{repeat {that|it}|say that again}, please}?
E|Com quem eu estou falando?||Who am I {speaking|talking} {to|with}?
E|Só um minuto.||{Just|Only} {one|a} {minute|moment|second}.
E|Eu não mudei de ideia.|mudar de ideia = change my mind|I {have not changed|did not change} my mind.
E|Nós não aceitamos cartão.||We do not {accept|take} {cards|credit cards|credit card}.
E|Fique à vontade.|ficar à vontade = make yourself at home|Make yourself {at home|comfortable}.
E|Está tudo bem com você?||{Is everything {okay|ok|all right|alright|fine} with you|Are you {okay|ok|all right|alright}}?
E|Eu mando uma mensagem.||I will send {|you }a message.
E|Posso falar com o gerente?||{Can|May|Could} I {speak|talk} {to|with} the manager?
E|A loja abre aos domingos?||{Is the {store|shop} open|Does the {store|shop} open} on {Sundays|Sunday}?
E|Obrigado pela atenção.||{Thank you|Thanks} for your attention.
`;

/* ---------- palavras ---------- */
const W=[
["request","pedir (formal), pedido, solicitação","make a request",/\brequest(s|ed|ing)?\b/,"Sem *for*: *request **a** refund*. No dia a dia, *ask for*.","solicitar".split("|")],
["inform","informar","inform the police",/\binform(s|ed|ing)?\b/,"Informar algo a alguém: *inform us **of** the change*. No dia a dia, *tell*."],
["attach","anexar, prender","attach a file",/\battach(es|ed|ing)?\b/],
["regarding","a respeito de","regarding your order",/\bregarding\b/,"No dia a dia, *about*.","sobre|quanto a".split("|")],
["assistance","ajuda, assistência","need assistance",/\bassistance\b/,"No dia a dia, *help*."],
["receive","receber","receive a letter",/\breceiv(e|es|ed|ing)\b/,"Depois do *c*, *ei*. No dia a dia, *get*."],
["purchase","compra, comprar (formal)","an expensive purchase",/\bpurchas(e|es|ed|ing)\b/,"Soa “PÉRtchəs”. No dia a dia, *buy*."],
["inconvenience","transtorno, incômodo","sorry for the inconvenience",/\binconveniences?\b/],
["unfortunately","infelizmente","Unfortunately, it's closed.",/\bunfortunately\b/],
["urgent","urgente","an urgent message",/\burgent\b/],
["invoice","nota fiscal, fatura","send the invoice",/\binvoices?\b/,"","fatura".split("|")],
["client","cliente de um serviço","meet a client",/\bclients?\b/,"De loja, é *customer*."],
["supplier","fornecedor","call the supplier",/\bsuppliers?\b/],
["contact","entrar em contato com, contato","contact the bank",/\bcontact(s|ed|ing)?\b/,"Vai direto: *contact **us***, sem *with*.","contatar".split("|")],
["draft","rascunho","write a draft",/\bdraft(s|ed|ing)?\b/],
["approve","aprovar","approve the plan",/\bapprov(e|es|ed|ing)\b/,"Passar na prova é *pass*."],
["update","atualizar, novidade","update the app",/\bupdat(e|es|ed|ing)\b/,"","atualização".split("|")],
["formal","formal","a formal letter",/\bformal\b/],
["reschedule","remarcar","reschedule the meeting",/\breschedul(e|es|ed|ing)\b/],
["forward","encaminhar","forward an email",/\bforward(s|ed|ing)?\b/,"Também é “para a frente”.","para a frente|repassar".split("|")],
["payment","pagamento","a late payment",/\bpayments?\b/],
["discount","desconto","get a discount",/\bdiscounts?\b/],
["warranty","garantia","a two-year warranty",/\bwarrant(y|ies)\b/],
["apology","pedido de desculpas","accept an apology",/\bapolog(y|ies)\b/,"O verbo é *apologize*.","desculpas|desculpa".split("|")],
["deal","negócio, trato","make a deal",/\bdeals?\b/,"*Deal!* sozinho é “combinado!”.","acordo|combinado".split("|")]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","Você escreve a uma empresa que não conhece. Qual começo combina?",["Hey! Send me the invoice.","Could you please send me the invoice?","I want the invoice."],1,"As três estão certas no papel, mas só uma soa bem para um desconhecido. Errar neste passo não conta."]}],
[{t:"O mesmo recado, para duas pessoas:"},{r:[["Para a cliente","*I **am writing to** ask about the meeting. **Could you please** call me?*"],["Para a amiga","***Hey!** What about the meeting? **Can you** call me?*"]]},
 {q:["d1","*Sorry I’m late!* Para quem é?",["Um amigo","Um juiz"],0,"Para o juiz: *I **apologize for** the delay*."]}],
[{h:"Pedir"},{r:[["formal","***Could you please** send it?*"],["mais formal","***Would you mind** send**ing** it?*"],["eu gostaria","*I **would like to** request a discount.*"],["amigo","***Can you** send it?*"]]},
 {h:"Frases prontas do e-mail"},{r:[["começar","*I **am writing to** ask…*"],["anexo","***Please find attached** the draft.*"],["fechar","*I **look forward to hearing** from you.*"]]},
 {h:"A palavra muda também"},{r:[["*help*","*assistance*"],["*get, buy*","*receive, purchase*"],["*tell, about*","*inform, regarding*"]]}],
[{r:[["*I **am writing to** ask…*","Não *I write for ask*.","É a frase pronta do e-mail, com *-ing*."],["*Would you mind **sending** it?*","Não *Would you mind to send it?*","*Mind* pede *-ing*."],["*Please **contact us**.*","Não *contact with us*, nem *enter in contact*.","*Contact* vai direto na pessoa."],["***Please find attached** the draft.*","Não *Follows in attach*.","“Segue em anexo” não se traduz ao pé da letra."]]}],
[],
[{r:[["Formal","*Could you please…? I would like to…*"],["Entre amigos","*Can you…? Let me know. Thanks!*"],["Fechar o e-mail","*I look forward to hearing from you.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"politeask",q:"Num e-mail formal: “O senhor poderia confirmar a data?” Complete:",f:"___ confirm the date?",o:["Do you can","Could you please","You will"],a:1,why:"*Could you please* é o pedido educado."},
{p:"politeask",q:"“A senhora se importaria de esperar?” Complete:",f:"Would you mind ___?",o:["waiting","to wait","wait"],a:0,why:"*Mind* pede *-ing*: *Would you mind waiting?*"},
{p:"mailset",q:"“Escrevo para pedir uma informação.” Complete:",f:"I ___ to ask for some information.",o:["write you","writes","am writing"],a:2,why:"O começo pronto é *I **am writing** to*."},
{p:"mailset",q:"“Aguardo notícias suas.” Complete:",f:"I look forward to ___ from you.",o:["hear","hearing","listen"],a:1,why:"Depois de *look forward to*, *-ing*: *hearing from you*."},
{p:"plainway",q:"Para uma amiga: “Me avisa!” Complete:",f:"___ know!",o:["Let me","Please inform","Advise me"],a:0,why:"Entre amigos: *Let me know!*"},
{p:"w:contact",q:"“Entre em contato com o banco.” Complete:",f:"___ the bank.",o:["Contact with","Enter in contact","Contact"],a:2,why:"*Contact* vai direto, sem *with*."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
politeask|Eu gostaria de falar com a diretora.|formal: gostaria de = would like to; diretora = director|I would like to {speak|talk} {to|with} the {director|principal}.
politeask|A senhora poderia confirmar o endereço?|formal: poderia = could; endereço = address|Could you {|please }confirm {the|your} address{|, please}?
politeask|O senhor se importaria de esperar?|formal: se importaria de = would you mind|Would you mind waiting?
politeask|Nós gostaríamos de cancelar o pedido.|formal: gostaria de = would like to; pedido de compra = order|We would like to cancel {the|our} order.
mailset|Escrevo para confirmar a reunião.|formal: escrevo para = I am writing to|I am writing to confirm {the|our} meeting.
mailset|Segue em anexo a lista.|formal: segue em anexo = please find attached|Please find {attached the list|the list attached}.
mailset|Escrevo para pedir ajuda.|formal: escrevo para = I am writing to|I am writing to {ask for|request} {help|assistance}.
mailset|Nós aguardamos notícias suas.|formal: não vemos a hora de receber notícias suas = We look forward to hearing from you|We look forward to hearing from you.
plainway|Me avisa se você precisar de alguma coisa!|para um amigo: avisar = let me know|Let me know if you need {anything|something}!
plainway|Desculpa, não vi a sua mensagem!|para um amigo: desculpa = sorry|Sorry, I {did not see|have not seen|missed} your message!
plainway|Você me ajuda com isto?|para um amigo: use can|Can you {help me|give me a hand} with this?
plainway|Valeu por tudo!|para um amigo: valeu = thanks|{Thanks|Thank you} for everything!
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|politeask|A senhora poderia esperar?|Could you wait?|Can you wait?|Would you wait?|*Could you* soa “cúdjə”; *would you*, “uúdjə”; *can you*, “kêniu”.
L|Eu gostaria de fazer uma pergunta.|fazer uma pergunta = ask a question|I would like to ask a question.#*I would like to* vira “aidlaiktə”.
T|mailset|Prezada senhora Reis, obrigado pela sua mensagem de ontem. Infelizmente, o quarto azul já está reservado. Podemos oferecer o quarto verde pelo mesmo preço, com vista para o mar. Por favor, responda até sexta. Aguardo a sua resposta.|Dear Mrs. Reis, thank you for your message of yesterday. Unfortunately, the blue room has already been booked. We can offer you the green room for the same price, with a view of the sea. Please answer by Friday. I look forward to hearing from you.|What is the hotel offering?|A different room.|A lower price.|A free night.|O quarto azul está reservado, então oferecem o verde: outro quarto, pelo mesmo preço.
L|Nós pedimos desculpas pela demora.|formal; demora = delay|We apologize for the delay.#*Apologize for* se junta: “apólədjaizfər”.
T|plainway|Oi, sumido! Eu achei a sua jaqueta no meu carro. Também achei metade de um sanduíche no bolso, mas esse eu joguei fora. Passa aqui no sábado? Eu faço café. Traz a escada que eu te emprestei em março. Beijo!|Hey, stranger! I found your jacket in my car. I also found half of a sandwich in the pocket, but I threw that away. Can you come over on Saturday? I will make coffee. Bring the ladder that I lent you in March. See you!|What does the speaker want back?|The ladder.|The jacket.|The sandwich.|A jaqueta é do amigo. O que a pessoa emprestou e quer de volta é a escada.
H|plainway|Me avisa.|Let me know.|Let me go.|Let me in.|*Know* começa com “n”; o *k* não soa.
T|w:apology|Prezado cliente, na semana passada nós enviamos trezentos e-mails com o assunto errado. Ele dizia: “Você ganhou um carro.” Ninguém ganhou um carro. Nós sentimos muito, principalmente pelas pessoas que já venderam o antigo. Em anexo, um desconto de vinte por cento.|Dear client, last week we sent three hundred emails with the wrong title. It said, “You have won a car.” Nobody has won a car. We are very sorry, especially for the people who have already sold their old one. Attached is a discount of twenty percent.|Why is the company writing?|To say sorry for a mistake.|To give somebody a car.|To buy old cars.|Avisaram por engano que todos tinham ganhado um carro. O e-mail é um pedido de desculpas.
L|Em caso de dúvida, entre em contato conosco.|formal: em caso de dúvida = if you have any questions|If you have any questions, please contact us.#*Contact us* se junta: “cóntactâs”.
T|politeask|Eu sei que é o seu dia de folga e eu peço desculpas. A senhora se importaria de vir por uma hora? O computador está pedindo uma senha que só a senhora sabe. Nós tentamos o nome do seu gato. Tentamos os três gatos.|I know that it is your day off, and I apologize. Would you mind coming in for an hour? The computer is asking for a password that only you know. We tried the name of your cat. We tried all three cats.|What does the office need?|A password.|A new computer.|A cat.|Só ela sabe a senha, e eles já tentaram os nomes dos três gatos.
L|Você pode me dar uma mão?|para um amigo; dar uma mão = give me a hand|Can you give me a hand?#*Give me a hand* vira “guímiərrénd”.
`;

/* ---------- ler ---------- */
const STORY={title:"A Very Polite No",art:"s32",news:[["paragraph","parágrafo"],["thief","ladrão"],["genius","gênio"],["speakers","pessoas que vão falar"],["below","abaixo"],["polite","educado"]],
G:`stamp=selo|middle=meio|honest=honesto|apologize=pedir desculpas|message=mensagem|mistake=erro|sixty=sessenta|sentence=frase|careful=cuidadoso|friend=amigo|sister=irmã|uncle=tio|walter=nome do tio|tess=nome da sobrinha|tess's=de Tess|marco=nome do irmão de Tess|helen=nome da engenheira|moore=sobrenome de Helen|ms=senhora (sem dizer se é casada)|mrs=senhora|okafor=sobrenome da vizinha|dale=sobrenome do homem da prefeitura|cole=sobrenome do prefeito|rosa=nome da colega de Tess|hill=morro (aqui, nome da rua)|mayor=prefeito|typed=type:digitar|letter=carta|three=três|times=time:vez|days=day:dia|before=antes de|vote=votação|dear=prezado, querido|tunnel=túnel|street=rua|documents=document:documento|drawing=desenho|forty=quarenta|years=year:ano|modern=moderno|minutes=minute:minuto|speak=falar|friday=sexta-feira|polite=educado|almost=quase|fell=fall:cair|asleep=dormindo|thief=ladrão|paragraph=parágrafo|hospital=hospital|hey=oi|believe=acreditar|river=rio|under=embaixo de|uncle's=do tio|brother=irmão|genius=gênio|owe=dever|two=dois|luck=sorte|city=cidade, prefeitura|answer=resposta|evening=fim da tarde|thank=agradecer|speakers=speaker:quem vai falar|list=lista|complete=completo|already=já|twice=duas vezes|way=jeito|afraid=com medo|noticed=notice:notar|messages=message:mensagem|below=abaixo|office=escritório|wrong=errado|whole=inteiro|conversation=conversa|old=velho|woman=mulher|move=mudar|tomorrow=amanhã|eight=oito|morning=manhã|residents=resident:morador|clock=relógio|clocks=clock:relógio|wall=parede|nine=nove|night=noite|eleven=onze|hours=hour:hora|coat=casaco|knocking=knock:bater na porta|doors=door:porta|left=esquerdo|side=lado|someone=alguém|bottom=parte de baixo|start=começar`,
text:[
[["Helen typed the letter three times before she was happy with it.","Helen digitou a carta três vezes até ficar contente com ela."],["“Dear Mayor Cole: I am writing regarding the tunnel under Hill Street.","“Prezado prefeito Cole: Escrevo a respeito do túnel embaixo da Hill Street."],["Please find attached two documents, a drawing from forty years ago and a new plan.","Seguem em anexo dois documentos, um desenho de quarenta anos atrás e um plano novo."],["I would like to request ten minutes to speak before the vote on Friday.","Eu gostaria de solicitar dez minutos para falar antes da votação de sexta."],["I look forward to hearing from you. Helen Moore.”","Aguardo a sua resposta. Helen Moore.”"]],
[["“It is so polite that I almost fell asleep,” said Mrs. Okafor. “Can we not just call him a thief?”","“Está tão educada que eu quase dormi”, disse a senhora Okafor. “Não dá para chamar logo ele de ladrão?”"],["“We can,” said Helen, “but not in the first paragraph.”","“Dá”, disse Helen, “mas não no primeiro parágrafo.”"],["Walter had left the hospital that morning. He changed one word and gave her an old stamp with a clock on it.","Walter tinha saído do hospital naquela manhã. Ele mudou uma palavra e deu a ela um selo antigo com um relógio."]],
[["That night, Tess wrote to her friend Rosa at the hospital.","Naquela noite, Tess escreveu para a amiga Rosa, do hospital."],["“Hey! Sorry I did not call. You will not believe this.","“Oi! Desculpa não ter ligado. Você não vai acreditar."],["There is a river under my uncle’s street, and my brother is a genius. Can you work for me on Friday? Let me know!”","Tem um rio embaixo da rua do meu tio, e o meu irmão é um gênio. Você trabalha para mim na sexta? Me avisa!”"],["The answer came in ten seconds.","A resposta chegou em dez segundos."],["“Deal. You owe me two. Good luck!”","“Combinado. Você me deve duas. Boa sorte!”"]],
[["The city took two days.","A prefeitura levou dois dias."],["“Dear Ms. Moore: Thank you for contacting us.","“Prezada senhora Moore: Obrigado por entrar em contato conosco."],["Unfortunately, your request can not be approved, because the list of speakers for Friday is already complete.","Infelizmente, a sua solicitação não pode ser aprovada, porque a lista de quem vai falar na sexta já está completa."],["We apologize for any inconvenience.”","Pedimos desculpas por qualquer transtorno.”"],["Marco read it twice, slowly, as if there were a yes hidden in the middle.","Marco leu duas vezes, devagar, como se houvesse um sim escondido no meio."],["“That is a very polite no,” he said.","“Esse é um não muito educado”, ele disse."]],
[["But Tess noticed that the message did not end there.","Mas Tess notou que a mensagem não acabava ali."],["Someone in the office had made a mistake and forwarded the whole conversation.","Alguém no escritório tinha se enganado e encaminhado a conversa inteira."],["Below the answer, there was a short message to Mr. Dale.","Abaixo da resposta, havia uma mensagem curta para o senhor Dale."],["“The old woman has the drawing. Move the vote to tomorrow at eight in the morning, and do not inform the residents.”","“A velha tem o desenho. Mude a votação para amanhã às oito da manhã e não informe os moradores.”"]],
[["Nobody spoke. It was not polite at all, and it was the first honest thing that the city had written.","Ninguém falou. Não era nada educado, e era a primeira coisa honesta que a prefeitura tinha escrito."],["Everybody looked at the clocks on the wall. Sixty of them said the same thing.","Todos olharam para os relógios na parede. Sessenta deles diziam a mesma coisa."],["It was nine at night.","Eram nove da noite."],["“Eleven hours,” said Tess.","“Onze horas”, disse Tess."],["Mrs. Okafor already had her coat on.","A senhora Okafor já estava de casaco."],["“Then start knocking on doors,” she said. “I will take the left side.”","“Então comecem a bater nas portas”, ela disse. “Eu fico com o lado esquerdo.”"]]],
ask:[
{q:"What did Helen ask the mayor for?",o:["Time to speak","Money for the street","A copy of the drawing"],p:"mailset",why:"*I would like to request ten minutes to speak before the vote.*"},
{q:"How did they discover the secret?",o:["The city sent them a private message by mistake.","Rosa heard it at the hospital.","Mr. Dale told the residents."],p:"politeask",why:"*Someone in the office had made a mistake and forwarded the whole conversation.*"},
{q:"Why do they need to knock on doors that night?",o:["The vote is the next morning.","Friday is a holiday.","The neighbors have lost their keys."],p:"plainway",why:"A votação mudou para amanhã às oito, e ninguém avisou os moradores."}],
write:{q:"Write the end of a formal letter: say that you are waiting for an answer.",start:"We look forward",pt:"Nós ficamos no aguardo da sua resposta.",nota:"",en:"{I|We} look forward to {hearing from you|your {reply|answer|response}|receiving your {reply|answer|response}}{| soon}."},
free:{pt:"Escreva um e-mail curto e formal para uma loja: o produto chegou com defeito, e você quer uma solução.",min:2,max:4,points:[["o começo pronto, *I am writing*"," (?:i am|i'm|we are) writing (?:to|about|regarding) ","I am writing about my order."],["um pedido educado, com *could you*, *would you mind* ou *I would like to*"," (?:could you|would you mind|(?:i|we) would like to|i'd like to) ","Could you please send a new one?"],["*warranty*, *purchase*, *payment*, *invoice* ou *attached*"," (?:warranty|purchase|payment|invoice|attached) ","The invoice is attached."],["o fecho, com *look forward to* ou *thank you for*"," (?:look(?:ing)? forward to|thank you for) ","Thank you for your attention."]],model:"I am writing regarding a lamp that arrived broken. The invoice is attached. Could you please send me a new one? I look forward to hearing from you."}};

/* ---------- regras desta unidade no corretor ---------- */
const TUTOR={verbs:"request inform attach receive/received/received/receiving purchase contact approve update reschedule forward confirm cancel/canceled/canceled/canceling",
find:{politeask:/ (?:would like to|could you|would you mind|would appreciate) /,mailset:/ (?:i am writing|please find|forward to (?:hearing|your)|we look forward) /,plainway:/ (?:let me know|sorry|thanks|can you|can we|need help) /},
rules:[
[/^ (?:i|we) (?:want|wants) (?:to )?/,"politeask","Certo entre amigos. Num pedido formal, use ***I would like to***.",/ would like to /],
[/ would like (?:of |that |for |request|ask|contact|speak|talk|cancel|requesting|asking|speaking|contacting|canceling)/,"politeask","Faltou o *to*: *I would like **to*** + verbo."],
[/^ (?:i|we) (?:like|liked) to /,"politeask","“Gostaria” pede *would*: *I **would** like to*. *I like to* é “eu gosto de”.",/ would like to /],
[/^ (?:can|will|do) you (?:mind )?/,"politeask","Entre amigos está ótimo. Com um desconhecido ou por escrito, peça com ***Could you***.",/^ could you /],
[/^ (?:can|will|do) you mind /,"politeask","No recado formal, é ***Would** you mind*.",/ would you mind /],
[/^ (?:you )?(?:would|could) (?:the |sir|mister|lord|mr )/,"politeask","“O senhor” e “a senhora” viram só *you*.",/ (?:would|could) you /],
[/ would you mind (?:to |of |in |if you )/,"politeask","*Mind* pede *-ing*, sem *to*: *Would you mind **waiting**?*"],
[/ would you mind (?:reschedule|wait|send|call)(?: |$)/,"politeask","*Mind* pede *-ing*: *Would you mind **waiting**?*"],
[/^ would you (?:important|care|matter) /,"politeask","“Se importaria de” é *Would you **mind*** + *-ing*.",/ would you mind /],
[/^ (?:i|we) (?:appreciate|thank|will appreciate) /,"politeask","“Agradeceríamos” pede *would*: *we **would** appreciate*.",/ would appreciate /],
[/^ i (?:write|wrote|will write|would write) /,"mailset","O começo pronto do e-mail é *I **am writing** to*.",/ i am writing /],
[/ (?:am )?writing for (?:ask|confirm|request|asking|confirming|requesting)(?= |$)/,"mailset","“Escrevo para” é *I am writing **to*** + verbo."],
[/ writing to (?:asking|confirming|requesting) /,"mailset","Depois de *writing to*, o verbo fica puro: *writing to **ask***."],
[/ writing (?:about of|regarding of|regarding to|respect|in respect|a respect|with respect of) /,"mailset","“A respeito de” é *regarding* ou só *about*, sem *of* nem *to* depois."],
[/^ i writing /,"mailset","Faltou o *am*: *I **am** writing*."],
[/^ (?:it )?(?:follow|follows|following|goes|go|is) (?:in |the |an |as )?(?:attach\w*|annex\w*|draft|list) /,"mailset","“Segue em anexo” não se traduz ao pé da letra. A frase pronta é ***Please find attached***.",/ please find /],
[/ (?:in attach|in annex|in attached|in attachment|annexed|on attach) /,"mailset","“Em anexo” é uma palavra só: *attached*.",/ attached /],
[/^ find attached /,"mailset","A frase pronta leva *please*: ***Please** find attached*.",/ please find /],
[/ forward (?:to )?(?:hear|receive) |(?: forward to) (?:hearing|listening) (?:of|about|to|by) /,"mailset","A frase pronta é *I look forward to **hearing from** you*."],
[/^ (?:i|we) (?:am |are )?(?:wait|waiting|expect|expecting) (?:for )?(?:your |news)/,"mailset","Assim parece cobrança. O fecho educado é *I **look forward to** hearing from you*.",/ forward to /],
[/^ (?:advise|warn|inform|notify|avise|tell) me /,"plainway","Entre amigos, “me avisa” é ***Let me know***.",/ let me know /],
[/ let (?:me to|to me|i) know |^ let know | make me know /,"plainway","A frase pronta é ***Let me know***."],
[/^ (?:i apologize|we apologize|i am writing|my apologies) /,"plainway","Certo, mas soa como carta. Para um amigo, basta *Sorry*.",/^ sorry /],
[/^ (?:could|would) you /,"plainway","Certo, e bem educado. Entre amigos, basta *Can you*.",/^ can you /],
[/^ (?:could|would) (?:it be possible|we) /,"plainway","Certo, e bem educado. Entre colegas, basta *Can we*.",/^ can we /],
[/^ (?:gives|give|does|do) to (?:move|change) /,"plainway","“Dá para” é *Can we*.",/^ can we /],
[/^ sorry (?:by|because|of|from) /,"plainway","*Sorry* anda com ***for***, ou direto com a frase: *Sorry I am late*."],
[/^ thanks (?:by|of|the|your|to) /,"plainway","*Thanks* anda com ***for***."],
[/ (?:enter|get|make|be|stay) (?:in |into )?contact(?: |$)/,"w:contact","“Entrar em contato com” é um verbo só: *contact*."],
[/ contact (?:with|to) /,"w:contact","*Contact* vai direto, sem *with*: *contact **us***."],
[/ inform (?:to|for) /,"w:inform","*Inform* vai direto na pessoa: *inform **us***."],
[/ inform us (?:any|the|on|for) /,"w:inform","Informar alguém **sobre** algo é *inform us **of***."],
[/ (?:request|requested) (?:for|by|of) /,"w:request","*Request* vai direto, sem *for*. Com *for*, o verbo é *ask*."],
[/ (?:an? )?inconvenient(?:s)? /,"w:inconvenience","*Inconvenient* descreve. O transtorno é *inconvenience*."],
[/ apologize (?:by|of|about) /,"repprep","Desculpar-se **por** é *apologize **for***."],
[/ remark(?:ing)? (?:the|our) /,"w:reschedule","*Remark* é comentar. Remarcar é *reschedule*."],
[/ (?:actualize|actualized|actualizing) /,"w:update","Atualizar é *update*."],
[/ still been /,"beingdone","“Está sendo” é *is **being***, e não *been*."],
[/ always reason /,"be","“Ter razão” é ***be right***."],
[/ (?:the lord|the sir|mister|the lady) /,"politeask","“O senhor” e “a senhora” viram só *you*."]
],
friend:`invoice|note|*Note* é um bilhete. A nota fiscal é *invoice*.
invoice|receipt|*Receipt* é o recibo de quem já pagou. A nota que cobra é *invoice*.
invoice|bill|*Bill* é a conta de luz ou do restaurante. Entre empresas é *invoice*.
supplier|provider|*Provider* é quem presta um serviço, como a internet. Quem fornece produtos é *supplier*.
warranty|guarantee|*Guarantee* também é garantia, em geral. A do produto, no papel, é *warranty*.
draft|sketch|*Sketch* é um desenho rápido. O rascunho de texto é *draft*.
client|costumer|*Costumer* faz fantasias. O cliente é *client* ou *customer*.
apology|excuse|*Excuse* é o pretexto. O pedido de desculpas é *apology*.
unfortunately|unhappily|*Unhappily* é “com tristeza”. “Infelizmente” é *unfortunately*.
unfortunately|infelizmente|Em inglês é *unfortunately*.
inconvenience|disturbance|O transtorno de um aviso é *inconvenience*.
assistance|assistant|*Assistant* é a pessoa que ajuda. A ajuda é *assistance*.
receive|recieve|Depois do *c* vem *ei*: *receive*.
payment|pay|*Pay* é o verbo. O pagamento é *payment*.
deal|business|*Business* é a empresa, os negócios. Um negócio fechado é *deal*.
request|require|*Require* é exigir. Pedir é *request*.
attach|annex|O arquivo do e-mail a gente *attaches*.
purchase|shopping|*Shopping* é o passeio de compras. Uma compra é *purchase*.
discount|descount|Escreve-se *discount*, com *i*.
regarding|about|*About* está certo. Num texto formal, *regarding* soa melhor.
urgent|urgency|*Urgency* é a urgência. “Urgente” é *urgent*.`,
same:`do not hesitate to contact => please contact`
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"32",title:"O mesmo recado, para o chefe e para o amigo",sub:"formal and informal",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
