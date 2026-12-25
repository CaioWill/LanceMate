/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Unidade 43: 25 palavras, teoria, 100 frases, reforço, ouvir, história e as regras dela no corretor. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Você não precisava ter trazido comida; nós temos sobras.|trouxe à toa = need not have; sobras = leftovers|You {need not have|did not need to have} brought {|any }food; we have leftovers.
A|Nós não precisávamos ter pago a taxa; era grátis.|pagamos à toa = need not have; taxa = fee|We {need not have|did not need to have} paid the fee; it was free.
A|Ela não precisava ter renovado o passaporte.|renovou à toa = need not have|She {need not have|did not need to have} renewed {her|the} passport.
A|Eu não precisava ter corrido; o ensaio atrasou.|corri à toa = need not have; atrasar, começar tarde = start late|I {need not have|did not need to have} {run|hurried|rushed}; the rehearsal {started|began|was} late.
A|Vocês não precisavam ter impresso o documento.|imprimiram à toa = need not have|You {need not have|did not need to have} printed the document.
A|Era para eu assinar aqui?|era para = was supposed to|Was I supposed to sign here?
A|Era para o convite chegar ontem.|era para = was supposed to|The invitation was supposed to {arrive|come|get here} yesterday.
A|Não era para você contar a ela.|era para = was supposed to|You were not supposed to tell her.
A|Era para eles devolverem o depósito.|era para = was supposed to|They were supposed to {return|give back|pay back|refund} the deposit.
A|Era para a recepção ser no jardim?|era para = was supposed to; recepção, festa depois do casamento|Was the reception supposed to be in the garden?
A|Com certeza vai chover.|com certeza vai = is bound to|{It is bound to rain|It is bound to be raining}.
A|Com certeza você vai perder a hora.|com certeza vai = is bound to; perder a hora, dormir demais = oversleep|You are bound to oversleep.
A|Com certeza a licença vai vencer antes da festa.|com certeza vai = is bound to; licença, autorização = permit|The permit is bound to expire before the party.
A|Com certeza alguém vai esquecer o brinde.|com certeza vai = is bound to|{Somebody|Someone} is bound to forget the toast.
A|Com certeza a papelada vai atrasar tudo.|com certeza vai = is bound to|The paperwork is bound to delay everything.
A|Nós já pagamos, então vamos aproveitar e ficar.|vamos aproveitar e = might as well|We {have |}already paid, so we {might|may} as well stay.
A|O ônibus já foi embora, então é melhor irmos a pé.|já que não tem jeito, é melhor = might as well|The bus {has {already |}{left|gone}|is {already |}gone|already left}, so we {might|may} as well {walk|go on foot}.
A|Eu estou acordada, então vou aproveitar e trabalhar.|vou aproveitar e = might as well|I am awake, so I {might|may} as well work.
A|Você tem um ingresso sobrando? Então eu vou aproveitar e ir.|sobrando = spare; vou aproveitar e = might as well|Do you have a spare ticket? {Then|So} I {might|may} as well go.
A|É inevitável, então é melhor você aceitar.|já que não tem jeito, é melhor = might as well|It is inevitable, so you {might|may} as well accept it.
B|Eu quero um reembolso.||I want a refund.
B|Qual é a taxa?|taxa de um serviço|{What is|How much is} the fee?
B|Falta uma assinatura.|falta = is missing|{{A|One} signature is missing|There is a signature missing}.
B|O lugar da festa é lindo.|lugar de um evento, em uma palavra|The venue is {beautiful|lovely|gorgeous}.
B|Tem sobras na geladeira.|sobras de comida|There are {|some }leftovers in the {fridge|refrigerator}.
B|Obrigada pelo convite.||{Thank you|Thanks} for {the invitation|inviting me}.
B|É só uma precaução.||It is {just|only} a precaution.
B|Você tem uma caneta sobrando?|sobrando, a mais = spare|{Do you have|Have you got} {a spare pen|any spare pens|a pen to spare}?
B|O seu passaporte venceu?|perdeu a validade|{{Has|Is} your passport expired|Did your passport expire}?
B|Este cartão não é válido.||This card is {not valid|invalid}.
B|Leia as orientações.|orientações, regras por escrito|Read the guidelines.
B|Eu não tenho nenhuma obrigação.||I {{have no|do not have any} {obligation|obligations}|am under no obligation}.
B|Isso foi desnecessário.||{That|This|It} was unnecessary.
B|Discutir é inútil.|inútil, sem sentido = pointless|{Arguing is pointless|It is pointless to argue|There is no point in arguing}.
B|Eu perdi a hora hoje.|dormi demais, em uma palavra|I overslept {today|this morning}.
B|O ensaio é às oito?|ensaio de um show ou de uma festa|Is the rehearsal at eight?
B|Eu odeio burocracia.||I hate bureaucracy.
B|Vamos fazer um brinde.|vamos, convite = let us|Let us {make|have|propose} a toast.
B|Quanto é o depósito?|depósito, sinal que se paga antes|{How much|What} is the deposit?
B|Nós renovamos o contrato.||We {|have }renewed the contract.
C|Sem a assinatura, o documento não é válido.||{Without {the|a} signature, the document is {not valid|invalid}|The document is {not valid|invalid} without {the|a} signature}.
C|Você não vai receber um reembolso do depósito.||You {will not|are not going to} {get|receive} a refund {of|on|for} the deposit.
C|Eles cobraram uma taxa pela licença?|cobrar = charge; licença, autorização = permit|Did they charge {|you |us }a fee for the permit?
C|O lugar é pequeno demais para a recepção.|lugar de um evento, em uma palavra|The venue is too small for the reception.
C|Toda esta papelada é desnecessária.||All {|of }this paperwork is unnecessary.
C|A burocracia é inevitável.||Bureaucracy is inevitable.
C|Como precaução, leve uma bateria reserva.|reserva, a mais = spare|As a precaution, {take|bring} a spare battery.
C|O convite diz que a recepção começa às sete.||The invitation says {|that }the reception {starts|begins} at seven.
C|Eu perdi a hora e não fui ao ensaio.|perdi a hora, em uma palavra; não ir, perder = miss|I overslept and {missed|did not go to} the rehearsal.
C|As orientações são claras: não há obrigação de pagar.|orientações, regras por escrito|The guidelines are clear: there is no obligation to pay.
C|É inútil renovar um documento que ainda é válido.|inútil, sem sentido = pointless|{It is pointless to renew|There is no point {in |}renewing} a document that is still valid.
C|Depois do brinde, nós comemos as sobras.||After the toast, we ate the leftovers.
C|A minha licença venceu, e a papelada não acaba nunca.|licença, autorização = permit; não acaba nunca = never ends|My permit {|has }expired, and the paperwork never ends.
C|O lugar tem a obrigação de oferecer um reembolso?|lugar de um evento, em uma palavra|{Does the venue have an obligation|Is the venue under an obligation|Is the venue under obligation} to offer {|you |us }a refund?
C|Esta precaução é desnecessária.||This precaution is unnecessary.
C|Com tanta burocracia, um erro era inevitável.||With so much bureaucracy, {a mistake|an error} was inevitable.
C|Sem orientações, qualquer treino é inútil.|orientações, regras por escrito; inútil, sem sentido = pointless|Without guidelines, any training is pointless.
C|Por que a sua assinatura não está na última página?||Why {is your signature not|is not your signature} on the last page?
C|Vocês não precisavam ter perguntado; eu ia contar.|perguntaram à toa = need not have|You {need not have|did not need to have} asked; I was going to tell you.
C|Nós podemos servir as sobras no ensaio.||We can serve the leftovers at the rehearsal.
D|Se eu não tivesse perdido a hora, eu não estaria correndo agora.|perder a hora, em uma palavra|If I had not overslept, I would not be {running|rushing|hurrying} now.
D|Eu queria que eles me dessem um reembolso.|queria, aqui = I wish|I wish {|that }they {would give|gave} me a refund.
D|Nunca eu vi tanta papelada.|comece com Never|Never have I seen so much paperwork.
D|Por causa da burocracia, nós ainda estamos esperando.||{Because of|Due to} {{|the }bureaucracy|{|the }red tape}, we are still waiting.
D|O lugar onde nós nos casamos virou um banco.|lugar de um evento, em uma palavra; virar = turn into|The venue where we got married {turned into|became} a bank.
D|Eles disseram que o convite não era válido.||They said {|that }the invitation was not valid.
D|Eles pediram a minha assinatura em três documentos.||They asked {|me }for my signature on three documents.
D|Embora a taxa seja alta, ela é inevitável.||{Although|Even though|Though} the fee is high, it is inevitable.
D|Em vez de renovar a licença, ele vendeu o barco.|licença, autorização = permit; em vez de = instead of|Instead of renewing {the|his} permit, he sold {the|his} boat.
D|Nós não vamos assinar, a menos que haja um reembolso.|a menos que = unless|We {will not|are not going to} sign unless there is a refund.
D|O ensaio que nós perdemos era o último.||The rehearsal {|that |which }we missed was the last {|one}.
D|Quando você acordar, as sobras já vão ter acabado.|quando, até lá = by the time|By the time you wake up, the leftovers will {|already }{be gone|have run out}.
D|O depósito foi devolvido sem nenhuma explicação.|explicação = explanation|The deposit was {returned|given back|refunded} {without any|with no} explanation.
D|Você poderia me dizer quando a minha licença vence?|pergunta dentro de pergunta; licença, autorização = permit|{Could|Can|Would} you {|please }tell me when my permit expires?
D|Ele fez um brinde que fez todo mundo chorar.||He {made|gave} a toast that made {everybody|everyone} cry.
D|Foi essa precaução que salvou o prédio.|comece com It|It was {that|this} precaution {that|which} saved the building.
D|A recepção deve ter custado uma fortuna.|certeza sobre o passado: must|The reception must have cost {a fortune|a lot}.
D|Não só é desnecessário, mas também é perigoso.|comece com Not only|Not only is it unnecessary, {but |}it is {also dangerous|dangerous too|dangerous as well}.
D|Se não houvesse nenhuma obrigação, você iria?||If there {were|was} no obligation, would you go?
D|Tendo lido as orientações, ela percebeu que a reunião era inútil.|comece com Having; orientações, regras por escrito; inútil = pointless|Having read the guidelines, she realized {|that }the meeting was pointless.
E|Não precisava!|ao ganhar um presente; diga você não deveria ter|You should not have!
E|Você tem um minuto sobrando?|diga um minuto para = a minute to spare|{Do you have|Have you got} a minute to spare?
E|É melhor prevenir do que remediar.|diga melhor seguro do que arrependido|Better {|to be }safe than sorry.
E|Regras são regras.||Rules are rules.
E|Preencha este formulário, por favor.|formulário = form; preencher = fill out|{Please fill {out|in} this form|Fill {out|in} this form, please}.
E|Assine na linha pontilhada.|pontilhada = dotted|Sign on the dotted line.
E|Volte amanhã com o original.|original = original|Come back {tomorrow with the original|with the original tomorrow}.
E|É só uma formalidade.|formalidade = formality|It is {just|only} a formality.
E|Isso não fazia parte do combinado.|o combinado, o trato = the deal|{That|This|It} was not part of the deal.
E|Um brinde aos noivos!|noivos, recém-casados = newlyweds|{A toast|Here is} to the {newlyweds|bride and groom|happy couple}!
E|Eu preciso disto para ontem!|diga eu precisava disto ontem|I needed this yesterday!
E|Eu fiz o que pude.||I did {what I could|all I could|my best}.
E|Que perda de tempo!|perda, desperdício = waste|What a waste of time!
E|O que eu tenho de assinar?||What do I {have|need} to sign?
E|Não custa tentar.|diga não machuca tentar|{It does not hurt|It can not hurt|It never hurts} to try.
E|O prazo é sexta.|prazo = deadline|The deadline is {|on }Friday.
E|Onde eu entrego isto?|entregar um papel = hand in|Where do I {hand this in|hand in this|turn this in|submit this}?
E|Era para ser surpresa!||It was supposed to be a surprise!
E|Já que é assim, vamos embora.|já que é assim, em duas palavras = in that case|In that case, let us {go|leave}.
E|Eu avisei!|diga eu te disse|I told you {|so}!
`;

/* ---------- palavras ---------- */
const W=[
["deposit","depósito, sinal","pay a deposit",/\bdeposits?\b/,"O dinheiro que garante a reserva.","sinal|caução".split("|")],
["refund","reembolso","ask for a refund",/\brefund(s|ed|ing)?\b/,"","devolução do dinheiro|dinheiro de volta".split("|")],
["fee","taxa (de um serviço)","There’s a small fee.",/\bfees?\b/,"*Tax* é imposto; *fee* é o preço de um serviço.","taxa|tarifa".split("|")],
["permit","licença, autorização","a building permit",/\bpermits?\b/,"O papel que autoriza. A carteira de motorista é *license*.","autorização|alvará".split("|")],
["signature","assinatura","Your signature, please.",/\bsignatures?\b/,"Assinar é *sign*."],
["document","documento","an important document",/\bdocuments?\b/,""],
["venue","lugar de um evento","The venue is beautiful.",/\bvenues?\b/,"Onde acontece a festa, o show, o casamento.","local do evento|local da festa|espaço".split("|")],
["leftover","sobra (de comida)","eat the leftovers",/\bleftovers?\b/,"Quase sempre no plural: *leftover**s***.","sobras|resto".split("|")],
["invitation","convite","a wedding invitation",/\binvitations?\b/,"Convidar é *invite*."],
["precaution","precaução","as a precaution",/\bprecautions?\b/,"","cuidado".split("|")],
["spare","sobrando, reserva","a spare key",/\bspare\b/,"","extra|a mais|sobressalente|reserva".split("|")],
["paperwork","papelada","fill out the paperwork",/\bpaperwork\b/,"Não tem plural: *a lot of paperwork*."],
["reception","recepção (festa de casamento)","a wedding reception",/\breceptions?\b/,"Também é a recepção de um hotel.","recepção|festa de casamento".split("|")],
["expire","vencer (perder a validade)","My passport expired.",/\bexpir(e|es|ed|ing)\b/,"*Win* é vencer um jogo; um documento *expires*.","vencer|perder a validade|caducar".split("|")],
["renew","renovar","renew a contract",/\brenew(s|ed|ing)?\b/,""],
["valid","válido","a valid passport",/\bvalid\b/,"","válida".split("|")],
["guideline","orientação (regra por escrito)","follow the guidelines",/\bguidelines?\b/,"Quase sempre no plural.","orientação|diretriz|orientações".split("|")],
["obligation","obrigação","no obligation to pay",/\bobligations?\b/,"","dever".split("|")],
["unnecessary","desnecessário","That’s unnecessary.",/\bunnecessary\b/,"","desnecessária".split("|")],
["pointless","inútil, sem sentido","It’s pointless to argue.",/\bpointless\b/,"*Point* é o sentido; *pointless* é sem sentido.","sem sentido|inútil".split("|")],
["inevitable","inevitável","an inevitable mistake",/\binevitable\b/,""],
["oversleep","perder a hora, dormir demais","I overslept today.",/\bover(sleep(s|ing)?|slept)\b/,"Dormir além da conta sem querer: *oversleep, **overslept***.","dormir demais|acordar atrasado".split("|")],
["rehearsal","ensaio","a wedding rehearsal",/\brehearsals?\b/,"*Essay* é redação."],
["toast","brinde","make a toast",/\btoasts?\b/,"Também é torrada: *a slice of toast*.","torrada".split("|")],
["bureaucracy","burocracia","I hate bureaucracy.",/\bbureaucracy\b/,""]
];

/* ---------- teoria em seis passos ---------- */
const TH=[
[{q:["g","*You needn’t have cooked. We ordered pizza.* Você cozinhou?",["Não cozinhou.","Cozinhou, mas à toa."],1,"*Needn’t have* fala de algo que foi feito sem precisar. Errar neste passo não conta."]}],
[{t:"Quatro jeitos finos de julgar uma ação:"},{r:[["foi à toa","*You **needn’t have** called.*"],["era para ser","*I **was supposed to** call.*"],["com certeza vai","*He **is bound to** call.*"],["já que é assim, vamos logo","*We **might as well** call.*"]]},
 {q:["d1","*The bus was supposed to leave at six.* O ônibus saiu às seis?",["Não, ou ainda não se sabe.","Sim, com certeza."],0,"*Was supposed to* conta o combinado, e quase sempre deu errado."]}],
[{h:"Foi à toa"},{r:[["*needn’t have* + terceira forma","*I **needn’t have paid**.* (paguei sem precisar)"],["*didn’t need to* + verbo","*I **didn’t need to pay**.* (não foi preciso, e talvez eu não tenha pago)"]]},
 {h:"Era para"},{r:[["combinado ou dever","*You **were supposed to** be here at two.*"],["proibido","*You **weren’t supposed to** see that.*"]]},
 {h:"Com certeza vai, e já que é assim"},{r:[["*be bound to* + verbo","*It **is bound to** happen.*"],["*might as well* + verbo puro","*We **might as well go**.* Não há nada melhor a fazer."]]}],
[{r:[["*You **needn’t have brought** food.*","Não *You didn’t need have brought*.","A peça é *need not have*, e depois a terceira forma."],["*I **was supposed to** sign.*","Não *It was for me to sign*.","“Era para eu” começa com a pessoa: *I was supposed to*."],["*It **is bound to** rain.*","Não *It bounds to rain*.","*Bound* vem com *is*, *are* ou *was*."],["*We **might as well stay**.*","Não *might as well to stay*.","Depois de *might as well*, o verbo fica puro."]]}],
[],
[{r:[["fiz à toa","***needn’t have** done*"],["era para","***was supposed to** do*"],["com certeza vai","***is bound to** do*"],["já que é assim","***might as well** do*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"neednothave",q:"“Você não precisava ter esperado.” (esperou à toa) Complete:",f:"You ___.",o:["did not need wait","needn’t have waited","needn’t waited"],a:1,why:"Feito à toa: ***needn’t have** waited*."},
{p:"supposedto",q:"“Era para ela ligar.” Complete:",f:"She ___.",o:["was supposed to call","supposed to call","was supposing call"],a:0,why:"A peça inteira é *was supposed to*."},
{p:"supposedto",q:"“Não era para você ver isso.” Complete:",f:"You ___ see that.",o:["were supposed not","did not suppose to","weren’t supposed to"],a:2,why:"O *not* fica no *be*: *you **weren’t** supposed to*."},
{p:"boundto",q:"“Com certeza ele vai descobrir.” Complete:",f:"He ___ find out.",o:["is bound to","bounds to","is bound"],a:0,why:"*Is bound to*, e depois o verbo puro."},
{p:"mightaswell",q:"“Já estamos aqui, então vamos aproveitar e comer.” Complete:",f:"We’re already here, so we ___.",o:["might as well to eat","as well might eat","might as well eat"],a:2,why:"*Might as well* e o verbo puro."},
{p:"neednothave",q:"*I didn’t need to pay.* O que dá para saber?",f:"",o:["Não foi preciso pagar.","Paguei à toa, com certeza.","Eu era obrigado a pagar."],a:0,why:"*Didn’t need to* só diz que não foi preciso. Para “paguei à toa”, use *needn’t have paid*."}
];

/* ---------- reforço dos pontos novos ---------- */
const REF=`
neednothave|Você não precisava ter cozinhado; nós pedimos pizza.|cozinhou à toa = need not have; pedir comida = order|You {need not have|did not need to have} cooked; we ordered {|a }pizza.
neednothave|Ele não precisava ter pedido desculpas.|pediu à toa = need not have; pedir desculpas = apologize|He {need not have|did not need to have} apologized.
neednothave|Eu não precisava ter me preocupado.|me preocupei à toa = need not have|I {need not have|did not need to have} worried.
neednothave|Eles não precisavam ter vindo tão cedo.|vieram à toa = need not have|They {need not have|did not need to have} come so early.
supposedto|Era para o voo sair ao meio-dia.|era para = was supposed to|The flight was supposed to {leave|depart|take off} at noon.
supposedto|Era para você estar na cama!|era para = was supposed to|You {were|are} supposed to be in bed!
supposedto|Não era para nós entrarmos aqui.|era para = was supposed to|We {were|are} not supposed to {come|go|get} in here.
supposedto|Era para ela trazer o bolo?|era para = was supposed to|Was she supposed to bring the cake?
boundto|Com certeza eles vão notar.|com certeza vai = is bound to|They are bound to notice.
boundto|Com certeza ela vai ganhar.|com certeza vai = is bound to|She is bound to win.
boundto|Com certeza os preços vão subir.|com certeza vai = is bound to; subir = go up|{|The }prices are bound to {go up|rise|increase}.
boundto|Com certeza você vai encontrar alguém.|com certeza vai = is bound to; encontrar por acaso ou conhecer = meet|You are bound to {meet|find} {somebody|someone}.
mightaswell|A loja está fechada, então é melhor irmos para casa.|já que não tem jeito, é melhor = might as well|The {store|shop} is closed, so we {might|may} as well go home.
mightaswell|Ninguém vai ler isto, então é melhor eu parar.|já que não tem jeito, é melhor = might as well|{Nobody|No one} {is going to|will} read this, so I {might|may} as well stop.
mightaswell|Você já sabe, então eu vou aproveitar e contar tudo.|vou aproveitar e = might as well|You already know, so I {might|may} as well tell you everything.
mightaswell|Está chovendo, então vamos aproveitar e ver um filme.|vamos aproveitar e = might as well|It is raining, so we {might|may} as well {watch|see} a {movie|film}.
`;

/* ---------- ouvir ---------- */
const LISTEN=`
H|boundto|Com certeza vai chover.|It’s bound to rain.|It’s bound to train.|It’s about to rain.|O “d” de *bound* quase some antes de *to*: “báun tə rêin”.
L|Você não precisava ter esperado por mim.|esperou à toa = need not have|You {need not have|did not need to have} waited for me.#*Needn’t have* sai em bloco: “níidnt əv”.
T|supposedto|Oi, é a Bia. Era para eu estar no aeroporto agora, mas você não vai acreditar. Eu perdi a hora, peguei um táxi, e o motorista me levou para o aeroporto errado. O voo sai em trinta minutos, do outro lado da cidade. Então eu sentei, pedi um café e aqui estou. Já que é assim, vou aproveitar e visitar você. Eu chego em vinte minutos. Espero que você tenha sobras.|Hi, it is Bia. I was supposed to be at the airport now, but you will not believe this. I overslept, I took a taxi, and the driver took me to the wrong airport. The flight leaves in thirty minutes, on the other side of the city. So I sat down, I ordered a coffee, and here I am. I might as well come and visit you. I will be there in twenty minutes. I hope you have leftovers.|What is Bia going to do?|Go to her friend’s house.|Take a later flight today.|Wait at the airport.|Já que perdeu o voo, ela resolve aproveitar: *I might as well come and visit you*.
L|Era para nós nos encontrarmos aqui?|era para = was supposed to; nos encontrarmos = meet|Were we supposed to meet here?#*Supposed to* sai “sepôustə”, com um “t” só.
T|w:refund|Obrigada por esperar. Eu verifiquei o seu caso. O senhor comprou a cadeira em março, e ela quebrou em abril. As nossas orientações dizem que o reembolso é possível em até sessenta dias, com o recibo. O senhor me mandou uma foto de um recibo, e ela é muito bonita, mas é de um restaurante. Mesmo assim, eu posso ajudar. Procure um e-mail nosso com o número do pedido. Se o senhor achar, o dinheiro volta em uma semana.|Thank you for waiting. I have checked your case. You bought the chair in March, and it broke in April. Our guidelines say that a refund is possible within sixty days, with the receipt. You sent me a photo of a receipt, and it is a very nice photo, but it is from a restaurant. Even so, I can help. Look for an email from us with the order number. If you find it, you will have your money back in a week.|What does the customer need to do now?|Find an email with the order number.|Send the broken chair back.|Pay for the restaurant.|O recibo era de outro lugar; o e-mail com o número do pedido resolve.
H|mightaswell|É melhor a gente ir.|We might as well go.|We might swell and go.|We must well go.|*As well* se junta a *might*: “máitəzuél gôu”.
T|w:rehearsal|Isto é só um ensaio, então ninguém precisa chorar ainda. O noivo entra por aqui. A noiva entra por ali, e não pelo banheiro, como da última vez. A vovó segura as alianças, e não o cachorro. O tio Leo faz um brinde de dois minutos. Leo, eu disse dois. Quando a música parar, todos sorriem. Se alguma coisa der errado amanhã, e alguma coisa vai dar errado, continuem sorrindo. É isso que as pessoas lembram.|This is only a rehearsal, so nobody needs to cry yet. The groom comes in here. The bride comes in over there, and not through the bathroom, like last time. Grandma holds the rings, and the dog does not. Uncle Leo makes a two-minute toast. Leo, I said two. When the music stops, everybody smiles. If something goes wrong tomorrow, and something is bound to go wrong, keep smiling. That is what people remember.|What does the speaker expect to happen tomorrow?|Some small problem.|A perfect wedding.|A very long toast from Grandma.|*Something is bound to go wrong*: com certeza alguma coisa vai dar errado.
L|Já que é assim, vamos aproveitar e jantar.|vamos aproveitar e = might as well|{In that case|So}, we {might|may} as well have dinner.#*Might as well have* sai corrido: “máitəzuél hév”.
T|neednothave|Eu passei três dias limpando a casa para a visita da minha sogra. Lavei as janelas, arrumei os armários e até comprei flores. Ela chegou, me deu um abraço, tirou os sapatos e dormiu no sofá por quatro horas. Quando acordou, ela pediu um sanduíche e contou que a casa dela está uma bagunça desde 1998. Foi a melhor visita da minha vida. As janelas nem apareceram na conversa.|I spent three days cleaning the house for a visit from my mother-in-law. I washed the windows, I organized the closets, and I even bought flowers. She arrived, gave me a hug, took off her shoes, and slept on the sofa for four hours. When she woke up, she asked for a sandwich and told me that her house has been a mess since 1998. It was the best visit of my life. Nobody said a word about the windows.|What does the speaker probably think now?|I needn’t have cleaned so much.|I should have bought more flowers.|She was not supposed to sleep.|Três dias de limpeza, e a sogra nem notou: foi à toa.
L|A licença vence amanhã.|licença, autorização = permit|The permit expires tomorrow.#*Permit*, o papel, tem força no começo: “PÉRmit”.
`;

/* ---------- ler ---------- */
const STORY={title:"Form Twenty-Nine",art:"s43",news:[["bench","banco (de sentar)"],["clerk","funcionário (de balcão)"],["counter","balcão"],["installed","instalado"],["furniture","mobília"],["illegal","ilegal"],["breeze","brisa"]],
G:`dora=nome da funcionária|abel=sobrenome do senhor|mr=senhor|rosa=nome da esposa dele|twenty-nine=vinte e nove|nineteen=dezenove|fourteen=catorze|eighty=oitenta|forms=form:formulário|form=formulário|hall=prefeitura (city hall)|city=cidade|counter=balcão|bench=banco|benches=bench:banco|sea=mar|street=rua|hill=ladeira|halfway=no meio do caminho|wife=esposa|knees=knee:joelho|walked=walk:andar|breath=fôlego|returned=return:devolver|stamp=carimbo|stamped=stamp:carimbar|size=tamanho|color=cor|drawing=desenho|weeks=week:semana|months=month:mês|public=público|month=mês|yellow=amarelo|hat=chapéu|lunch=almoço|sandwich=sanduíche|lemon=limão|fighting=fight:brigar|monster=monstro|poor=pobre, coitado|shared=share:dividir|died=die:morrer|april=abril|night=noite|nights=night:noite|screws=screw:parafuso|carried=carry:carregar|nephew=sobrinho|remove=retirar|removed=remove:retirar|legal=legal, dentro da lei|proper=direito, como se deve|properly=direito, como se deve|silent=calado|pen=caneta|wood=madeira|metal=metal|plate=plaquinha|words=word:palavra|supposed=dever, combinado|sat=sit:sentar|sit=sentar|beside=ao lado de|sun=sol|noon=meio-dia|coat=casaco|empty=vazio|hands=hand:mão|spoke=speak:falar|whole=inteiro|city's=da cidade|missing=faltando|minute=minuto|reads=read:dizer (um texto)|laughed=laugh:rir|quietly=baixinho|eighty-one=oitenta e um|sixth=sexto|enjoy=gostar de|bound=certo de|pieces=piece:pedaço|finally=finalmente|herself=ela mesma|congratulations=parabéns|within=dentro de|oh=ah|needn't=não precisava|thirteen=treze|notice=notar|stared=stare:olhar fixo|computer=computador|mistake=erro|card=cartão|lonely=sozinho, solitário|rude=grosseiro|although=embora|line=fila|check=conferir`,
text:[
[["The permit was supposed to take six weeks. It took fourteen months.","Era para a licença levar seis semanas. Levou catorze meses."],["Every first Monday, Mr. Abel came to the counter at City Hall with his hat in one hand and Form Twenty-Nine in the other. And every first Monday, Dora, the clerk, found something wrong with it.","Toda primeira segunda-feira do mês, o senhor Abel vinha ao balcão da prefeitura com o chapéu numa mão e o formulário vinte e nove na outra. E toda primeira segunda-feira, Dora, a funcionária, achava alguma coisa errada nele."],["He wanted to put a bench on Hill Street, halfway between his house and the sea. He was eighty-one, and his wife’s knees were older than she was.","Ele queria pôr um banco na rua Hill, no meio do caminho entre a casa dele e o mar. Ele tinha oitenta e um anos, e os joelhos da esposa eram mais velhos do que ela."]],
[["In the first month, a signature was missing. In the third, the fee had gone up. In the sixth, there were new guidelines about public furniture, and the drawing was the wrong size.","No primeiro mês, faltava uma assinatura. No terceiro, a taxa tinha subido. No sexto, havia novas orientações sobre mobília pública, e o desenho era do tamanho errado."],["Dora did not enjoy it, but rules were rules. If she let one bench go, there was bound to be another.","Dora não gostava daquilo, mas regras eram regras. Se deixasse passar um banco, com certeza viria outro."],["Mr. Abel never got angry. “Then I will see you next month,” he said, and he put on his hat.","O senhor Abel nunca ficava bravo. “Então até o mês que vem”, ele dizia, e punha o chapéu."]],
[["The only good part of Dora’s day was lunch. At noon, she walked down Hill Street with a sandwich and sat in the sun, beside a small woman in a yellow hat.","A única parte boa do dia de Dora era o almoço. Ao meio-dia, ela descia a rua Hill com um sanduíche e se sentava ao sol, ao lado de uma mulher pequena de chapéu amarelo."],["They never asked each other’s names. They shared lemon cake, and they talked about the breeze, about knees, and about husbands.","Elas nunca perguntaram o nome uma da outra. Dividiam bolo de limão e falavam da brisa, de joelhos e de maridos."],["“Mine is fighting with a monster at City Hall,” the woman told her once, and she laughed until she had no breath left.","“O meu está brigando com um monstro na prefeitura”, a mulher contou uma vez, e riu até ficar sem fôlego."],["“Poor man,” said Dora. “I know what that place is like.”","“Coitado”, disse Dora. “Eu sei como é aquele lugar.”"]],
[["In April, the woman stopped coming. Dora took two pieces of cake for a week, and then only one.","Em abril, a mulher parou de vir. Dora levou dois pedaços de bolo por uma semana, e depois só um."],["In May, Form Twenty-Nine was finally perfect. She stamped it herself. “Congratulations, Mr. Abel,” she said. “The bench must be installed within thirty days, or the permit will expire.”","Em maio, o formulário vinte e nove estava finalmente perfeito. Ela mesma carimbou. “Parabéns, senhor Abel”, ela disse. “O banco tem de ser instalado em trinta dias, ou a licença vence.”"],["He looked at the paper for a long time. “My wife died in April,” he said.","Ele olhou para o papel por muito tempo. “A minha esposa morreu em abril”, ele disse."]],
[["Dora felt her face go cold. Fourteen months. “I am so sorry,” she said. “She was supposed to sit there. And she never did.”","Dora sentiu o rosto gelar. Catorze meses. “Eu sinto muito”, ela disse. “Era para ela sentar lá. E ela nunca sentou.”"],["“Oh, she did,” said Mr. Abel. “Every day.”","“Ah, sentou, sim”, disse o senhor Abel. “Todo dia.”"],["He looked behind him, and then he spoke very quietly. “I put it there the night after I first came here. My nephew carried it, and I brought the screws. It has been illegal for fourteen months.”","Ele olhou para trás e então falou bem baixinho. “Eu pus o banco lá na noite depois da minha primeira vez aqui. O meu sobrinho carregou, e eu levei os parafusos. Ele é ilegal há catorze meses.”"]],
[["“Then you needn’t have come back!” said Dora. “Thirteen times! Why did you do all this paperwork?”","“Então o senhor não precisava ter voltado!”, disse Dora. “Treze vezes! Por que fez toda essa papelada?”"],["“Because somebody was bound to notice, and they would have removed it. I wanted it to be done properly, so that it could stay after us.”","“Porque com certeza alguém ia notar, e iam retirar o banco. Eu queria tudo feito direito, para que ele pudesse ficar depois de nós.”"],["He smiled a little. “Besides, she wanted to hear about it. Every month, she asked me what the monster had said this time.”","Ele sorriu um pouco. “Além disso, ela queria ouvir a história. Todo mês, ela me perguntava o que o monstro tinha dito desta vez.”"]],
[["Dora did not move. “Did she have a yellow hat?” she asked at last.","Dora não se mexeu. “Ela tinha um chapéu amarelo?”, ela perguntou, por fim."],["Mr. Abel stared at her. Then he looked at the lemon cake beside her computer, and for once, he was the one who found the mistake.","O senhor Abel olhou bem para ela. Depois olhou para o bolo de limão ao lado do computador e, por uma vez, foi ele quem achou o erro."],["“She knew,” said Dora. “I had my City Hall card on my coat. She knew the whole time.”","“Ela sabia”, disse Dora. “Eu usava o cartão da prefeitura no casaco. Ela sabia o tempo todo.”"],["“That was Rosa,” he said. “She told me that the monster was lonely, and that I was not supposed to be rude to her.”","“Essa era a Rosa”, ele disse. “Ela me disse que o monstro era sozinho, e que não era para eu ser grosseiro com ele.”"]],
[["It was almost noon. Dora closed her window, although there were four people in line.","Era quase meio-dia. Dora fechou o guichê, embora houvesse quatro pessoas na fila."],["“I have two pieces of cake,” she said. “We might as well go and check the city’s new bench.”","“Eu tenho dois pedaços de bolo”, ela disse. “Já que é assim, vamos lá ver o novo banco da cidade.”"],["There is a small metal plate on it now. It needed a signature, a fee and a different form, and Dora did it all in one morning. It reads: “For Rosa, who did not wait.”","Hoje há uma plaquinha de metal nele. Ela precisou de uma assinatura, de uma taxa e de outro formulário, e Dora fez tudo numa manhã. Está escrito: “Para Rosa, que não esperou.”"]]],
ask:[
{q:"Why did Mr. Abel keep coming back with the form?",o:["He wanted the bench to stay there legally.","He did not have a bench yet.","He wanted a refund of the fee."],p:"neednothave",why:"*I wanted it to be done properly, so that it could stay after us.* O banco já estava lá."},
{q:"Who was the “monster at City Hall”?",o:["Dora herself.","Mr. Abel’s nephew.","A man in a yellow hat."],p:"supposedto",why:"Dora fez Abel voltar treze vezes, e Rosa sabia quem ela era."},
{q:"What does the plate mean by “who did not wait”?",o:["Rosa used the bench before it was legal.","Rosa left her husband.","Rosa was angry with Dora."],p:"boundto",why:"O banco foi posto na primeira noite, sem esperar a licença."}],
write:{q:"The permit took fourteen months. What was the plan?",start:"The permit was",pt:"Era para a licença levar seis semanas.",nota:"era para = was supposed to; levar tempo = take",en:"{The permit|It} was supposed to {take {|only |just }|be ready in }{six|6} weeks."},
free:{pt:"Conte um plano que não saiu como devia: uma viagem, uma festa, um documento. O que era para acontecer? O que você fez à toa?",min:3,max:6,points:[["*was supposed to*, para contar o plano"," (?:was|were) (?:not )?supposed to ","The party was supposed to start at eight."],["*need not have*, *bound to* ou *might as well*"," (?:need not have|did not need to|bound to|might as well|may as well) ","I need not have cooked so much."],["o que aconteceu de verdade"," (?:but|however|instead|in the end|so) ","but nobody came"]],model:"Our trip was supposed to be simple. We had a map, two spare tires and a lot of sandwiches. However, the bridge was closed, so we needn’t have bought the tickets. It was late, and we might as well have fun, so we ate everything in the parking lot. It was the best picnic of the year."}};

/* ---------- regras desta unidade no corretor ---------- */
const PP="(?:brought|paid|renewed|run|hurried|printed|asked|cooked|apologized|worried|come|waited|bring|pay|renew|hurry|print|ask|cook|apologize|worry|wait|ran|came)";
const TUTOR={verbs:"renew expire oversleep/overslept/overslept/oversleeping print order cook apologize",
find:{neednothave:/ (?:need not have|did not need to have) /,supposedto:/ supposed to /,boundto:/ bound to /,mightaswell:/ (?:might|may) as well /},
rules:[
[new RegExp(" (?:did not|do not|does not) (?:need|have|needed|had)(?: to)? "+PP+" "),"neednothave","*Did not need to* só diz que não foi preciso. “Fiz à toa” é ***need not have*** e a terceira forma.",/ need (?:not|to) have /],
[new RegExp(" (?:need not|needed not) (?:have to |to have |to |had |has )?"+PP+" "),"neednothave","A peça inteira é ***need not have*** e a terceira forma: *need not **have paid***.",/ need (?:not|to) have /],
[new RegExp(" (?:need not have|not need to have) (?:bring|pay|renew|hurry|print|ask|cook|apologize|worry|wait|ran|came|broughten|payed) "),"neednothave","Depois de *have* vem a terceira forma: *need not have **paid***.",/ need (?:not|to) have /],
[/ (?:should|must|could|would|had|have|has) not (?:have |to have |to )?(?:brought|paid|renewed|run|hurried|printed|asked|cooked|apologized|worried|come|waited) /,"neednothave","“Não precisava ter” é ***need not have***: foi feito à toa.",/ need (?:not|to) have /],
[/ (?:was|were|is) not (?:necessary|needed|need) /,"neednothave","Serve, mas aqui o treino é ***need not have***.",/ need (?:not|to) have /],
[/^ (?:it )?(?:was|is|were) (?:not )?(?:for|to|supposed for|supposed that) | it was (?:not )?supposed (?:for|to|that) (?:me|i|the|you|they|she|he) /,"supposedto","“Era para” começa com a pessoa ou a coisa: *I **was supposed to** sign*.",/ supposed to /],
[/ (?:did|do|does)(?: not)?(?: i| you| she| the \w+)? suppos\w* /,"supposedto","A peça vem com *be*: *you **were** supposed to*.",/ supposed to /],
[/ (?:suppose|supposing|supposes|support|supported|suposed|supose) (?:to )?/,"supposedto","A peça inteira é *was **supposed to***, com *d*.",/ supposed to /],
[/ supposed (?!to )/,"supposedto","Depois de *supposed* vem *to* e o verbo puro.",/ supposed to /],
[/ supposed not to /,"supposedto","O *not* fica no *be*: *you were **not** supposed to*.",/ not supposed to /],
[/ supposed to (?:have |be )?(?:signed|arrived|told|returned|telling|signing|arriving|returning|left|leaving|brought|bringing) /,"supposedto","Depois de *supposed to*, o verbo fica puro.",/ supposed to /],
[/ (?:i|you|they|we|it|he|she|invitation|reception|flight) supposed to /,"supposedto","Faltou o *be*: *I **was** supposed to*.",/ (?:was|were) (?:not )?supposed to /],
[/ (?:should|had to|must)(?: have)? /,"supposedto","Existe, mas aqui o treino é o combinado: ***was supposed to***.",/ supposed to /],
[/ (?:bounds|is bounding|bounded|does bound|will bound) to /,"boundto","A peça é *is **bound to***, com *be*.",/(?: am| is| are) bound to /],
[/ (?:bond|bounded|bounding|bind|binded) /,"boundto","A peça é *is **bound to***.",/ bound to /],
[/ bound (?:for |that |will |of |in )/,"boundto","Depois de *bound* vem *to* e o verbo puro.",/ bound to /],
[/ bound (?!to )/,"boundto","Faltou *to*: *is bound **to***.",/ bound to /],
[/ bound to (?:\w+ing|will|be \w+ing|rains|forgets|expires|delays) /,"boundto","Depois de *bound to*, o verbo fica puro.",/ bound to /],
[/ (?:certainly|surely|definitely|sure|for sure|certain|with certainty|with certain|undoubtedly) /,"boundto","Serve, mas aqui o treino é ***is bound to***.",/ bound to /],
[/ (?:will|going to) /,"boundto","Faltou dizer a certeza: ***is bound to***.",/ bound to /],
[/ (?:might|may) as well (?:to|\w+ing|we|i|will|be to) /,"mightaswell","Depois de *might as well*, o verbo fica puro: *might as well **stay***."],
[/ (?:might|may) (?:as good|well as|also|so well|well|as better|too|as well as|as much|better) /,"mightaswell","A peça inteira é ***might as well***.",/ as well /],
[/ (?:must|can|could|should|will|would) as well /,"mightaswell","A peça é com *might*: ***might** as well*."],
[/ (?:had better|better|is better|the best) /,"mightaswell","*Better* é conselho. “Já que é assim, vamos logo” é ***might as well***.",/ as well /],
[/ (?:enjoy|enjoying|take advantage|take the opportunity|profit|seize|let us|lets) /,"mightaswell","“Aproveitar e fazer” é ***might as well***, sem outro verbo.",/ as well /],
[/ so (?:we|i|you) (?:will|can|should|could|are going to|am going to|must) /,"mightaswell","Falta o “já que é assim”: ***might as well***.",/ as well /],
[/^ (?:discuss|argue|to argue|to discuss|discussion) (?:is|are) /,"gerund","A ação que abre a frase vai com *-ing*: ***Arguing** is pointless*.",/^ arguing is /],
[/ document who /,"relwho","*Who* é só para gente. Para coisa, use ***that***.",/ document that /],
[/ (?:tax|taxes|rate|toll|tariff) /,"w:fee","*Tax* é imposto. O preço de um serviço é ***fee***.",/ fee /],
[/ (?:license|licence|permission|authorization) /,"w:permit","O papel que autoriza é ***permit***.",/ permit /],
[/ (?:local|place|space|location|site) /,"w:venue","Lugar de um evento é ***venue***.",/ venue /],
[/ (?:rests?|remains|surplus|overs|left overs|remainders?) /,"w:leftover","Sobra de comida é ***leftovers***.",/ leftovers /],
[/ (?:won|win|wins|win over|overdue|beat|winning) /,"w:expire","*Win* é vencer um jogo. Um documento ***expires***.",/ expire/],
[/ (?:orientations?|instructions|directions) /,"w:guideline","Regra por escrito é ***guideline***.",/ guidelines /],
[/ (?:useless|inutile|unuseful|worthless) /,"w:pointless","*Useless* é o que não funciona. Sem sentido é ***pointless***.",/ pointless /],
[/ (?:lost|missed|lose|miss) the (?:hour|time) | (?:slept|sleep) (?:too much|too late|late|in|over) | woke up late /,"w:oversleep","“Perder a hora” é uma palavra só: ***oversleep***.",/ over(?:sleep|slept) /],
[/ oversleeped /,"w:oversleep","O passado é ***overslept***."],
[/ (?:essay|essays|trial|practice|training|test) /,"w:rehearsal","*Essay* é redação. Ensaio é ***rehearsal***.",/ rehearsal /],
[/ (?:papers|paper work|paperworks|papelwork|documents) /,"w:paperwork","“Papelada” é ***paperwork***, sem plural.",/ paperwork /],
[/ (?:brind|brinde|cheers|a gift|a cheer) /,"w:toast","“Brinde” com copos é ***a toast***.",/ toast /],
[/ (?:invite|invites|convite) /,"w:invitation","*Invite* é convidar. O convite é ***invitation***.",/ invitation /],
[/ (?:remaining|leftover|extra|sobrando|left) /,"w:spare","“Sobrando”, aqui, é ***spare***.",/ spare /],
[/ (?:reimbursement|repayment|money back|devolution|return) /,"w:refund","Dinheiro de volta é ***refund***.",/ refund /]
],
friend:`expire|win|*Win* é vencer um jogo; um documento *expires*.
fee|tax|*Tax* é imposto; o preço de um serviço é *fee*.
rehearsal|essay|*Essay* é redação; ensaio é *rehearsal*.
invitation|invite|*Invite* é convidar; o convite é *invitation*.
pointless|useless|*Useless* não funciona; *pointless* não faz sentido.`,
same:``
};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"43",title:"À toa, era para, com certeza",sub:"needn’t have, was supposed to, might as well",RAW,W,TH,CHECK,REF,LISTEN,STORY,TUTOR});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
