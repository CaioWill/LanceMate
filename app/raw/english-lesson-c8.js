/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Começo 8: 25 palavras, teoria, 100 frases, reforço, ditados e história. */
(function(root){
"use strict";
// série | português | nota | respostas aceitas
const RAW=`
A|Eu sei cantar.|saber fazer = can|I can sing.
A|Ela sabe desenhar.|saber fazer = can|She can draw.
A|Meu filho sabe andar de bicicleta.|andar de bicicleta = ride a bike|My son can ride a {bike|bicycle}.
A|Os pássaros sabem voar.|pássaro = bird|{|The} birds can fly.
A|Eu consigo ver a casa.|consigo = can|I can see the house.
A|Você pode abrir a janela.||You can open the window.
A|Ele corre rápido.||He runs fast.
A|Nós podemos fechar a porta.||We can close the door.
A|Eu sei tocar piano.|tocar = play|I can play {|the} piano.
A|Ela não sabe tocar violão.|tocar = play|She can not play {|the} guitar.
A|O cavalo é rápido.||The horse is fast.
A|Meu tio sabe consertar carros.||My uncle can fix cars.
A|Eu não consigo carregar esta caixa.||I can not carry this box.
A|O menino sabe pular.||The boy can jump.
A|Ela pinta muito bem.|muito bem = very well|She paints very well.
A|Eu não me lembro do nome dele.|lembrar = remember|I {do not|can not} remember his name.
A|Ele não consegue achar o barco.||He can not find the boat.
A|A bola está embaixo do carro.||The ball is under the car.
A|Minha mão está suja.||My hand is dirty.
A|Eu consigo ouvir a música.||I can hear the music.
B|Você sabe cantar?|saber fazer = can|Can you sing?
B|O seu irmão sabe tocar violão?|tocar = play|Can your brother play {|the} guitar?
B|Eu não sei desenhar.|saber fazer = can|I can not draw.
B|Você consegue ouvir o telefone?||Can you hear the {phone|telephone}?
B|Ela não consegue ver o barco.||She can not see the boat.
B|Você pode consertar esta cadeira?||Can you fix this chair?
B|Quem sabe andar a cavalo?|andar a cavalo = ride a horse|Who can ride {a horse|horses}?
B|Os cachorros não sabem voar.||{|The} dogs can not fly.
B|Onde eu posso achar uma bola?||Where can I find a ball?
B|Você pode carregar a minha bolsa?||Can you carry my {bag|purse}?
B|O bebê não consegue abrir a caixa.||The baby can not open the box.
B|Você se lembra de mim?|de mim = me|Do you remember me?
B|O seu cavalo consegue pular?||Can your horse jump?
B|Eu não posso correr. Minha perna está ruim.|ruim = bad|I can not run. My leg is bad.
B|Eu posso tocar nas flores?|tocar com a mão = touch|Can I touch the flowers?
B|Quem pode fechar as janelas?||Who can close the windows?
B|Você não pode tocar no bebê.|tocar com a mão = touch|You can not touch the baby.
B|O piano é velho?||Is the piano old?
B|O que ela sabe pintar?||What can she paint?
B|Você consegue correr rápido?||Can you run fast?
C|Sim, eu sei.|resposta curta para “Can you sing?”|Yes, I can.
C|A perna do cavalo está ruim.|ruim = bad|The horse's leg is bad.
C|Meu avô canta muito bem.|muito bem = very well|My {grandfather|grandpa} sings very well.
C|Os aviões voam rápido.|avião = plane|{|The} {planes|airplanes} fly fast.
C|Minha filha desenha cavalos.||My daughter draws horses.
C|Você pode pintar a porta?||Can you paint the door?
C|Ele não consegue carregar o filho.||He can not carry his son.
C|Há um barco na água.|na água = on the water|There is a boat {on|in} the water.
C|O gato pula na mesa.|na = on|The cat jumps on the table.
C|Eu não consigo achar o meu violão.||I can not find my guitar.
C|Minha irmã anda a cavalo no domingo.|andar a cavalo = ride a horse|My sister rides {a horse|horses} on {Sunday|Sundays}.
C|Nós não podemos abrir esta porta.||We can not open this door.
C|Eu me lembro bem da sua mãe.|bem = well|I remember your {mother|mom} well.
C|A loja fecha às seis.||The {store|shop} closes at six {|o'clock}.
C|O livro está na minha mão.|na = in|The book is in my hand.
C|Ele conserta o carro com as mãos.|com as mãos = with his hands|He fixes the car with his hands.
C|A bola está atrás do piano.||The ball is behind the piano.
C|Eu consigo ver e ouvir você.||I can see and hear you.
C|Não toque no meu violão.|não faça = do not; tocar com a mão = touch|Do not touch my guitar.
C|As pernas dele são compridas.||His legs are long.
D|Eu não sei cozinhar.||I can not cook.
D|Há um piano no hotel?||Is there a piano {in|at} the hotel?
D|A enfermeira não consegue achar a caneta.||The nurse can not find {the|her} pen.
D|Você sabe dirigir um ônibus?||Can you drive a bus?
D|Meu pai corre no parque.||My {father|dad} runs in the park.
D|Ela tem mãos pequenas.||She has small hands.
D|Que horas a loja abre?||What time does the {store|shop} open?
D|O barco do meu primo é azul.||My cousin's boat is blue.
D|Eu sempre me lembro do seu nome.||I always remember your name.
D|Theo não sabe falar inglês muito bem.|muito bem = very well|Theo can not speak English very well.
D|Você ouve aquela música?||{Do|Can} you hear that music?
D|O cavalo preto é muito rápido.||The black horse is very fast.
D|Meu irmão pinta casas.||My brother paints houses.
D|Nós podemos comer agora?|agora = now|Can we eat now?
D|Há duas bolas embaixo da cama.||There are two balls under the bed.
D|O bebê não sabe andar.|andar = walk|The baby can not walk.
D|Quem canta na sua família?||Who sings in your family?
D|Eu vejo minha avó todo domingo.|todo = every|I see my {grandmother|grandma} every Sunday.
D|Você pode me ajudar?||Can you help me?
D|A perna da mesa é curta.||The table leg is short.
E|Meu cachorro sabe abrir a porta.||My dog can open the door.
E|Eu não posso ligar para você hoje.||I can not call you today.
E|Os meninos pulam na cama.|em cima = on|The boys jump on the bed.
E|Ela sabe andar de bicicleta?|andar de bicicleta = ride a bike|Can she ride a {bike|bicycle}?
E|Eu carrego os livros para a professora.|para = for|I carry the books for the teacher.
E|Os pássaros voam para a árvore.|pássaro = bird; para = to|The birds fly to the tree.
E|Você consegue consertar o meu telefone?||Can you fix my {phone|cell phone}?
E|Minhas pernas são curtas.||My legs are short.
E|Eu não consigo dormir aqui.||I can not sleep here.
E|Ele desenha um barco para o filho.|para = for|He draws a boat for his son.
E|Nós não podemos tocar na água.|tocar com a mão = touch|We can not touch the water.
E|Você pode fechar os olhos?||Can you close your eyes?
E|Minha tia pinta flores bonitas.||My aunt paints beautiful flowers.
E|O que você consegue ver?||What can you see?
E|O hotel não fecha à noite.|à noite = at night|The hotel does not close at night.
E|Meu filho não corre muito rápido.||My son does not run very fast.
E|Você sabe tocar este violão?|tocar = play|Can you play this guitar?
E|A menina não acha a mãe dela.||The girl can not find her {mother|mom}.
E|Nós não ouvimos o telefone.||We {do not|can not} hear the {phone|telephone}.
E|Sim, nós podemos.|resposta curta para “Can we eat here?”|Yes, we can.
`;

/* ---------- palavras: id, português, combinação, forma na frase, cuidado, sinônimos aceitos no cartão ---------- */
const W=[
["run","correr","run in the park",/\b(run|runs|ran|running)\b/],
["jump","pular","jump on the bed",/\bjump(s|ed|ing)?\b/],
["sing","cantar","sing a song",/\b(sing|sings|sang|singing)\b/],
["draw","desenhar","draw a horse",/\b(draw|draws|drew|drawing)\b/],
["paint","pintar","paint the door",/\bpaint(s|ed|ing)?\b/],
["ride","andar de (bicicleta, a cavalo)","ride a bike",/\b(ride|rides|rode|riding)\b/,"Andar a pé é *walk*."],
["fly","voar","fly to Brazil",/\b(fly|flies|flew|flying)\b/],
["see","ver","see the house",/\b(see|sees|saw|seeing)\b/],
["hear","ouvir","hear the music",/\b(hear|hears|heard|hearing)\b/],
["carry","carregar","carry a heavy box",/\bcarr(y|ies|ied|ying)\b/],
["find","achar, encontrar","find my phone",/\b(find|finds|found|finding)\b/],
["open","abrir, aberto","open the door",/\bopen(s|ed|ing)?\b/],
["close","fechar","close the window",/\bclos(e|es|ed|ing)\b/,"Fale “klouz”, com som de “z”."],
["fix","consertar","fix the car",/\bfix(es|ed|ing)?\b/],
["remember","lembrar-se de","remember her name",/\bremember(s|ed|ing)?\b/,"Sem *of*: *I remember you*."],
["guitar","violão, guitarra","play the guitar",/\bguitars?\b/],
["piano","piano","play the piano",/\bpianos?\b/],
["ball","bola","play ball",/\bballs?\b/],
["horse","cavalo","ride a horse",/\bhorses?\b/],
["boat","barco","a small boat",/\bboats?\b/],
["hand","mão","wash your hands",/\bhands?\b/],
["leg","perna","a short leg",/\blegs?\b/],
["fast","rápido, depressa","run fast",/\bfast\b/],
["well","bem","sing well",/\bwell\b/,"*Good* é bom. *Well* é bem: *She sings well*."],
["touch","tocar com a mão","don’t touch it",/\btouch(es|ed|ing)?\b/,"Tocar música é *play*."]
];

/* ---------- teoria em seis passos: t = texto, h = subtítulo, r = linhas, q = pergunta ---------- */
const TH=[
[{q:["g","“Ela sabe nadar.” Qual você escolheria?",["She can swim.","She cans swim.","She can to swim."],0,"*Can* nunca muda, e a ação vem logo depois. Errar neste passo não conta."]}],
[{r:[["*I can sing.*","Eu sei cantar."],["*She can sing.*","Ela sabe cantar."],["*Can you see the boat?*","Você consegue ver o barco?"],["*Can I open the window?*","Posso abrir a janela?"]]},
 {q:["d1","*Can* traduz quais palavras do português?",["Sei, consigo e posso","Só “posso”"],0,"Uma palavra só para as três ideias."]},
 {q:["d2","O que muda em *can* quando a pessoa é *she*?",["Nada","Ganha *-s*"],0,"*Can* é igual para todo mundo, e a ação depois dele também não muda."]}],
[{t:"Para dizer o que alguém sabe, consegue ou pode fazer: ***can*** e a ação."},
 {r:[["Sim","*I **can** draw.*"],["Não","*I **can not** draw.* Falando: *can’t*"],["Pergunta","***Can** you draw?*"],["Curta","*Yes, I **can**.* / *No, I **can’t**.*"]]},
 {h:"Saber fazer e saber uma coisa"},{t:"Saber fazer é *can*: *I can cook*. Saber uma informação é *know*: *I know the answer*."}],
[{r:[["*She can sing.*","Não *She can to sing*.","Depois de *can*, nada de *to*."],["*He can run.*","Não *He can runs*.","O *-s* some depois de *can*."],["*Can you help me?*","Não *Do you can help me?*","*Can* faz a pergunta sozinho, sem *do*."],["*play the guitar*","Tocar violão.","Com instrumento é *play*. *Touch* é encostar a mão."],["*She sings well.*","Não *She sings good*.","Bem é *well*."]]}],
[],
[{r:[["Sei, consigo, posso","*I can*, *she can*, *they can*"],["Não","*I can’t draw.*"],["Pergunta","*Can he swim?*"],["Depois de *can*","a ação simples, sem *to* e sem *-s*"],["Saber informação","*I know his name.*"]]}]
];

/* ---------- passo 5: confira ---------- */
const CHECK=[
{p:"modal",q:"“Ela sabe dirigir.” Complete:",f:"She can ___.",o:["drives","to drive","drive"],a:2,why:"Depois de *can*, a ação fica simples."},
{p:"modal",q:"“Você sabe desenhar?” Qual está certa?",f:"",o:["Do you can draw?","Can you draw?","You can to draw?"],a:1,why:"*Can* faz a pergunta sozinho."},
{p:"neg",q:"“Eu não consigo ver.” Complete:",f:"I ___ see.",o:["can’t","don’t can","not can"],a:0,why:"O “não” gruda em *can*: *can’t*."},
{p:"modal",q:"“Meu irmão sabe cozinhar.” Complete:",f:"My brother ___ cook.",o:["cans","can","is can"],a:1,why:"*Can* nunca ganha *-s*."},
{p:"w:play",q:"“Tocar piano”:",f:"___ the piano",o:["touch","ring","play"],a:2,why:"Com instrumento, é *play*."},
{p:"quest",q:"“O que você consegue ouvir?” Complete:",f:"What ___ hear?",o:["can you","you can","do you can"],a:0,why:"Na pergunta, *can* vem antes de *you*."}
];

/* ---------- reforço: ponto | português | nota | respostas aceitas ---------- */
const REF=`
modal|Minha mãe sabe dirigir.|saber fazer = can|My {mother|mom} can drive.
modal|Eu consigo carregar a mesa.||I can carry the table.
modal|Ele sabe consertar o piano.|saber fazer = can|He can fix the piano.
modal|Você pode correr no parque.||You can run in the park.
modal|Theo sabe cantar e desenhar.|saber fazer = can|Theo can sing and draw.
modal|Eles não podem abrir a caixa.||They can not open the box.
neg|Eu não consigo ouvir você.||I can not hear you.
neg|Ela não sabe andar a cavalo.|andar a cavalo = ride a horse|She can not ride a horse.
neg|Meu avô não vê bem.|bem = well|My {grandfather|grandpa} {does not|can not} see well.
quest|Você pode fechar a porta?||{Can you|Could you} close the door?
quest|Eu posso pintar a cadeira?||Can I paint the chair?
quest|Ela consegue achar a rua?||Can she find the street?
quest|O bebê sabe andar?|andar = walk|Can the baby walk?
s3|Ela corre rápido.||She runs fast.
s3|Meu pai conserta barcos.||My {father|dad} fixes boats.
s3|O cavalo pula muito bem.|muito bem = very well|The horse jumps very well.
order|Ela canta muito bem.|muito bem = very well|She sings very well.
order|Ele tem um cavalo rápido.||He has a fast horse.
pron|Eu me lembro dela.|dela, aqui = her|I remember her.
pron|Você consegue nos ver?|nos = us|Can you see us?
prep|O gato pula na cadeira.|em cima = on|The cat jumps on the chair.
prep|Eu carrego a bola para ele.|para = for; ele, aqui = him|I carry the ball for him.
`;

/* ---------- ouvir: L = ditado, com a dica de som depois de "#"; H = o que foi dito (a primeira é a certa) ---------- */
const LISTEN=`
H|modal|Eu sei desenhar.|I can draw.|I can’t draw.|I can’t drive.|*Can* sai fraquinho: “kên”. *Can’t* sai forte e aberto: “kênt”.
L|Você consegue me ouvir?||Can you hear me?#*Can you* sai como “kênio”.
L|Ela não sabe nadar.|nadar = swim|She can not swim.#*Can’t* tem um som forte. O *t* final quase some.
H|w:fly|Ele sabe voar.|He can fly.|He can fry.|He can find.|*Fly* tem “l”. *Fry*, que é fritar, tem “r”.
L|Eu posso abrir a janela?||Can I open the window?#*Can I open* sai tudo junto: “kênaioupen”.
L|Meu irmão toca violão.||My brother plays the guitar.#Em *guitar*, a força fica no fim: “gui-TÁR”.
H|neg|Nós não podemos correr.|We can’t run.|We can run.|We can’t read.|Preste atenção na força: *can’t* é forte, *can* é fraco.
L|Os cavalos são muito rápidos.||The horses are very fast.#O final de *horses* é “siz”: “hórsiz”.
H|w:hand|Minha mão está suja.|My hand’s dirty.|My hat’s dirty.|My hands are dirty.|*Hand* tem um “n” antes do “d”. *Hat* é chapéu.
L|Você se lembra do meu nome?||Do you remember my name?#A força de *remember* fica no meio: “ri-MÉM-bar”.
`;

/* ---------- ler: cada frase vem com a tradução; news = palavras novas; G = sentido desta história ---------- */
const STORY={title:"The Guitar",art:"guitarnight",news:[["party","festa"],["tonight","hoje à noite"],["broken","quebrado"],["everybody","todo mundo"],["something","alguma coisa"]],
G:{midnight:["midnight","meia-noite"],ask:["ask","perguntar"],can:["can","poder, saber, conseguir"],"can't":["can’t","não poder, não saber"],well:["well","bem"]},
text:[
[["There is a party at Alice’s house tonight.","Tem uma festa na casa da Alice hoje à noite."],["Everybody can do something.","Todo mundo sabe fazer alguma coisa."],["Laura can sing, and Hugo can draw.","Laura sabe cantar, e Hugo sabe desenhar."]],
[["Alice finds an old guitar behind the door.","Alice acha um violão velho atrás da porta."],["“Can you play it?” she asks Mr. Costa.","“O senhor sabe tocar?”, ela pergunta ao senhor Costa."],["“No, I can’t,” he says. “It is broken.”","“Não, não sei”, ele diz. “Está quebrado.”"]],
[["But Mr. Costa can fix guitars.","Mas o senhor Costa sabe consertar violões."],["He works fast, and his hands are very good.","Ele trabalha rápido, e as mãos dele são muito boas."],["Now the guitar is open on the table.","Agora o violão está aberto na mesa."]],
[["At midnight, Mr. Costa closes the guitar and plays music.","À meia-noite, o senhor Costa fecha o violão e toca música."],["He plays very well!","Ele toca muito bem!"],["“I remember now,” he says. “I can play!”","“Agora eu me lembro”, ele diz. “Eu sei tocar!”"]]],
ask:[
{q:"What can Laura do?",pt:"O que Laura sabe fazer?",o:["She can sing.","She can draw.","She can fix guitars."],p:"modal",why:"*Laura can sing, and Hugo can draw.*"},
{q:"Where is the guitar?",pt:"Onde está o violão?",o:["Behind the door.","Under the table.","In the garden."],p:"w:guitar",why:"*Alice finds an old guitar behind the door.*"},
{q:"Can Mr. Costa play the guitar?",pt:"O senhor Costa sabe tocar violão?",o:["Yes, he can.","No, he can’t.","No, but he can sing."],p:"modal",why:"No fim, ele diz: *I can play!*"}],
write:{q:"What can Hugo do?",qpt:"O que Hugo sabe fazer?",start:"He can",pt:"Ele sabe desenhar.",nota:"",en:"{He|Hugo} can draw {|well|very well|horses}."}};
const unit=(root.EnglishPoints||require("./english-points.js")).add({id:"c8",title:"Eu sei nadar",sub:"can, can’t, can you",RAW,W,TH,CHECK,REF,LISTEN,STORY});
if(typeof module!=="undefined")module.exports=unit;
})(typeof window!=="undefined"?window:globalThis);
