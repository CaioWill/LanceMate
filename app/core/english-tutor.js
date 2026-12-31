/* SPDX-License-Identifier: AGPL-3.0-only */
// Não usa IA: compara a resposta com as respostas aceitas e procura a causa de cada diferença.
(function(root){
"use strict";
const DAY=864e5, STEPS=[1,3,7,14];           // mesmos intervalos da revisão do xadrez
const set=s=>new Set(s.split(" "));

/* ---------- 1. Preparar o texto ---------- */
const SPELL={neighbour:"neighbor",neighbours:"neighbors",colour:"color",favourite:"favorite",cheque:"check",grey:"gray",tyre:"tire",tyres:"tires",neighbourhood:"neighborhood",neighbourhoods:"neighborhoods",travelling:"traveling",traveller:"traveler",cosy:"cozy",theatre:"theater",rumour:"rumor",rumours:"rumors",mum:"mom",humour:"humor",honour:"honor",behaviour:"behavior",centre:"center",programme:"program",practise:"practice",ok:"okay",travelled:"traveled",cancelled:"canceled",cancelling:"canceling",jewellery:"jewelry",pyjamas:"pajamas"};
const NUM={"1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve","20":"twenty"};
const SMALL=set("who what that there here it he she where how when");
function tokens(text){
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/n't've\b/g,"n't have").replace(/'s been\b/g," has been").replace(/\bought (not )?to\b/g,(m,n)=>n?"should not":"should").replace(/\bcheck[- ]up(s?)\b/g,"checkup$1").replace(/\bdrug store\b/g,"drugstore").replace(/[^a-z0-9' ]/g," ").trim().split(/\s+/).filter(Boolean).flatMap(w=>{
    w=w.replace(/^'+|'+$/g,"");
    if(!w)return [];
    if(w==="cannot")return ["can","not"];
    if(w==="gonna")return ["going","to"];
    if(w==="wanna")return ["want","to"];
    if(w==="gotta")return ["got","to"];
    if(w==="kinda"||w==="sorta")return [w.slice(0,-1),"of"];
    if(w==="seatbelt"||w==="seatbelts")return ["seat",w.slice(4)];
    if(w==="won't")return ["will","not"];
    if(w==="can't")return ["can","not"];
    if(w==="i'm")return ["i","am"];
    let m;
    if(m=w.match(/^(.+)n't$/))return [m[1],"not"];
    if(m=w.match(/^(.+)'(ve|re|ll|d)$/))return [m[1],{ve:"have",re:"are",ll:"will",d:"would"}[m[2]]];
    if((m=w.match(/^(.+)'s$/))&&SMALL.has(m[1]))return [m[1],"is"];
    if(/^(dont|doesnt|didnt|isnt|arent|wasnt|werent|hasnt|havent|shouldnt|wouldnt|couldnt)$/.test(w))return [w.slice(0,-2),"not"];
    if(w==="cant")return ["can","not"];
    if(w==="im")return ["i","am"];
    return [SPELL[w]||NUM[w]||w.replace(/^((?:recogn|real|organ|apolog|memor|econom)i)s(e[sd]?|ing)$/,"$1z$2").replace(/^practis(ed|ing|es)$/,"practic$1")];
  });
}
function expand(p){
  const m=p.match(/\{([^{}]*)\}/);
  if(!m)return [p.replace(/\s+/g," ").replace(/ ([.?!,])/g,"$1").trim()];
  return m[1].split("|").flatMap(o=>expand(p.replace(m[0],()=>o)));
}
const TIME=/^(yesterday|today|tomorrow|suddenly|now|nowadays|sometimes|usually|last (night|week|month|year)|every (night|day|week|year|morning|saturday|sunday|weekend)|this (morning|month|week|year)|on (sundays|friday|monday|saturdays|weekends)|at (night|school)|in (march|summer|winter)|in the (morning|evening|afternoon)|these days|in the past|back then|before|years ago|long ago|before (breakfast|bed|lunch))$/;
/* mesma coisa com outra palavra: só pares que servem em qualquer frase */
const SAME={perhaps:"maybe",mom:"mother",mum:"mother",dad:"father",kid:"child",kids:"children",grandma:"grandmother",grandpa:"grandfather",large:"big",larger:"bigger",largest:"biggest",somebody:"someone",everybody:"everyone",anybody:"anyone",nobody:"noone",begin:"start",begins:"starts",began:"started",movie:"film",movies:"films",telephone:"phone",cellphone:"phone",bike:"bicycle",till:"until",tv:"television",gotten:"got",burnt:"burned",spilt:"spilled",dreamt:"dreamed",queue:"line",queues:"lines",learnt:"learned",refrigerator:"fridge",supermarket:"market",really:"very",plane:"airplane",planes:"airplanes",cab:"taxi",quickly:"fast",although:"though",towards:"toward",photo:"picture",photograph:"picture",photos:"pictures",photographs:"pictures"};
const canon=(k,ev)=>{let s=(" "+k+" ").replace(/ to not /g," not to ").replace(/(?<! fall| falls| fell| fallen| falling) asleep /g," sleeping ").replace(/ (had|have|has) (?!i |you |he |she |it |we |they |not |the |my )(\w+) already /g," $1 already $2 ").replace(/ (had|have|has) (already |not |never |just |i |you |he |she |we |they |it )?began /g," $1 $2 x-began ").replace(/ no one /g," noone ").replace(/ you (guys|all) /g," you ").replace(/ cell phone /g," phone ").replace(/ grocery store /g," market ").replace(/ right back /g," back soon ").replace(/ (have|has) got to /g," $1 to ").replace(/ as well $/," too ").replace(/ each /g," every ").replace(/ right now /g," ").replace(/ clients /g," customers ").replace(/ client /g," customer ").replace(/ a lot better /g," much better ").replace(/ (well|so|oh|actually) /,(m,w,i)=>i?m:" ");
  s=s.replace(/ on (?=(mon|tues|wednes|thurs|fri|satur|sun)days? )/g," ").replace(/ put (it |them )?away (?=in |there |this money )/g," put $1");
  if(ev)s=s.replace(/ before $/," ").replace(/ in my (whole |entire )?life $/," ");
  return s.trim().split(" ").map(w=>SAME[w]||(/'s$/.test(w)&&SAME[w.slice(0,-2)]?SAME[w.slice(0,-2)]+"'s":w)).join(" ");};
/* "Is cloudy today" não é "Today is cloudy": sem dizer quem, a palavra de tempo não muda de lugar */
const noOne=(u,i)=>BE.has(u[i])&&!PRON.has(u[i+1])&&!DET.has(u[i+1])&&/(y|ed|ing|ful|ous|hot|cold|late|open|free|bad|good)$/.test(u[i+1]||"");
function variants(u){                          // "Yesterday I…" = "I… yesterday"; "X if Y" = "If Y, X"
  const out=[u],h=u.indexOf("though");
  if(h>=0&&h<u.length-1&&u[h-1]!=="as")out.push(u=[...u.slice(0,u[h-1]==="even"?h-1:h),"although",...u.slice(h+1)]);
  for(const n of [1,2,3]){
    if(u.length>n+1&&TIME.test(u.slice(0,n).join(" "))&&!noOne(u,n))out.push([...u.slice(n),...u.slice(0,n)]);
    if(u.length>n+1&&!noOne(u,0)&&TIME.test(u.slice(-n).join(" ")))out.push([...u.slice(-n),...u.slice(0,-n)]);
  }
  if(u[u.length-1]==="however")for(let i=2;i<u.length-2&&i<12;i++)out.push([...u.slice(0,i),"however",...u.slice(i,-1)]);
  for(const k of ["if","when","because","although","while","before","after","as","since","once","during"]){
    const i=u.indexOf(k);
    if(i>1&&out.length<9)out.push([...u.slice(i),...u.slice(0,i)]);
    if(i===0&&out.length<9)for(let c=3;c<u.length-1;c++)out.push([...u.slice(c),...u.slice(0,c)]);
  }
  // "In the summer, the sun…" = "The sun… in the summer"
  if(/^(in|on|at|from|near|behind)$/.test(u[0])&&u.length>4)for(const c of [2,3,4])if(out.length<9)out.push([...u.slice(c),...u.slice(0,c)]);
  return out;
}

/* ---------- 2. O que o tutor sabe sobre as palavras ---------- */
const BE=set("am is are was were be been being"), ART=set("a an the some any"), REL=set("who which that where");
const PREP=set("of for to in on at by with from about into behind under next near over out after before inside");
const MODAL=set("can could will would should must may might"), AUX=set("do does did");
const PRON=set("i you he she it we they me him her us them"), POSS=set("my your his her its our their mine yours ours theirs hers");
const DET=set("the a an some any this that these those my your his her our their many two three no of for"), HAVE=set("have has had");
const VERB={},IRREG={};
function verb(b,past,pp,ing){
  const s=b==="have"?"has":/(s|sh|ch|x|o)$/.test(b)?b+"es":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ies":b+"s";
  const reg=/e$/.test(b)?b+"d":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ied":b+"ed";
  const g=ing||(/[^e]e$/.test(b)?b.slice(0,-1)+"ing":b+"ing");
  past=past||reg; pp=pp||past;
  const add=(w,t)=>{(VERB[w]=VERB[w]||[]).push({b,t});};
  add(b,"base");add(s,"s");for(const p of past.split("/"))add(p,"past");for(const p of pp.split("/"))add(p,"pp");add(g,"ing");
  const twice=b+b.slice(-1)+"ed";                // runned, quitted
  if(reg!==past.split("/")[0]){if(!VERB[reg])IRREG[reg]={b,past};if(g===b+b.slice(-1)+"ing"&&!VERB[twice])IRREG[twice]={b,past};}
}
("live work rent repair fix complain deliver borrow belong sign paint arrive move agree look call need want help like open start clean ask use stay learn park own happen love enjoy phone request return expect discover believe hate watch talk walk wait finish visit answer change close travel try carry study separate remember hang_up").split(" ").forEach(b=>verb(b));
"turn cross miss announce happen last check notice pay_attention rain cry pass continue change use walk cook enter occur depart approach reach listen climb share pretend jump play remind raise escape fetch board intend create fill search smoke cycle brush thank rest avoid breathe recover worry stretch injure ignore lift cancel cough guess relax sound seem exercise obey solve follow destroy discover produce design recycle print invent replace weigh snow scare climb plant wash smell sound seem sail bark sweep cheer replace order deliver doubt promote resign type print reach raise reply refuse reduce increase sort throw fold polish smile shout laugh save invite order taste boil bake fry mix peel pour serve add slice burn melt hire retire earn manage train apply manage interview improve prefer compare measure decorate promise book pack join relax camp hike wonder suppose dream spend lock allow park paint invent produce design discover record print deserve borrow guess prove steal knock whisper nod kiss hug marry please welcome owe donate afford imagine celebrate disappear appear land seem notice point touch pull push warn trust lie float freeze shine protect recycle collect press charge connect repair".split(" ").forEach(b=>verb(b));
verb("stop","stopped","stopped","stopping");if(!VERB.plug)verb("plug","plugged","plugged","plugging");if(!VERB.sting)verb("sting","stung","stung","stinging");if(!VERB.tie)verb("tie","tied","tied","tying");verb("clap","clapped","clapped","clapping");verb("admit","admitted","admitted","admitting");verb("knit","knitted/knit","knitted/knit","knitting");verb("sweat","sweated","sweated","sweating");verb("spill","spilled/spilt","spilled/spilt","spilling");"rehearse applaud practice notice purchase reserve argue deny reply mention explain advise convince warn comment confirm interrupt trust announce persuade admire behave respect mind offer refuse sweep measure hope decide volunteer hammer glue nail".split(" ").forEach(b=>verb(b));verb("drop","dropped","dropped","dropping");verb("grab","grabbed","grabbed","grabbing");verb("plan","planned","planned","planning");
[["break","broke","broken"],["have","had","had","having"],["do","did","done"],["go","went","gone"],["come","came","come","coming"],["buy","bought"],["send","sent"],["speak","spoke","spoken"],["hear","heard"],["pay","paid"],["see","saw","seen"],["meet","met","met","meeting"],["read","read","read"],["say","said"],["tell","told"],["think","thought"],["find","found"],["cost","cost"],["fit","fit/fitted","fit/fitted","fitting"],["wake","woke","woken","waking"],["hang","hung"],["give","gave","given","giving"],["take","took","taken","taking"],["teach","taught"],["know","knew","known"],["drive","drove","driven","driving"],["get","got","gotten/got","getting"],["make","made","made","making"],["show","showed","shown/showed"],["sleep","slept"],["lose","lost","lost","losing"],["leak"],["sell","sold"],["lend","lent"],["bring","brought"],["leave","left"],["begin","began","begun","beginning"],["write","wrote","written","writing"],["eat","ate","eaten"],["rain"],["let","let","let","letting"],["put","put","put","putting"],["want"],["keep","kept"],["feel","felt"],["catch","caught"],["wear","wore","worn"],["run","ran","run","running"],["ring","rang","rung"],["sing","sang","sung"],["fall","fell","fallen"],["forget","forgot","forgotten","forgetting"],["stand","stood"],["sit","sat","sat","sitting"],["blow","blew","blown"],["become","became","become","becoming"],["hide","hid","hidden","hiding"],["grow","grew","grown"],["quit","quit","quit","quitting"],["fly","flew","flown"],["ride","rode","ridden","riding"],["light","lit","lit"],["drink","drank","drunk"],["win","won","won","winning"],["hurt","hurt","hurt","hurting"],["throw","threw","thrown"],["skip","skipped","skipped","skipping"],["choose","chose","chosen","choosing"],["swim","swam","swum","swimming"],["build","built"],["steal","stole","stolen"],["spend","spent"],["burn","burned/burnt","burned/burnt"],["freeze","froze","frozen","freezing"],["shine","shone","shone","shining"],["bake","baked","baked","baking"],["hit","hit","hit","hitting"],["cut","cut","cut","cutting"],["hug","hugged","hugged","hugging"],["nod","nodded","nodded","nodding"],["chat","chatted","chatted","chatting"],["jog","jogged","jogged","jogging"],["grab","grabbed","grabbed","grabbing"],["admit","admitted","admitted","admitting"],["shut","shut","shut","shutting"],["draw","drew","drawn"],["hold","held"],["feed","fed"],["bite","bit","bitten","biting"],["shake","shook","shaken","shaking"],["understand","understood"],["mean","meant"],["set","set","set","setting"],["lie","lay/lied","lain/lied","lying"],["rise","rose","risen","rising"]].forEach(a=>verb(...a));
"roast devolve receive explain describe suggest mention repeat prefer accept apologize behave deny encourage examine fail include introduce obtain perform prepare prevent provide realize recognize recommend rely rescue suffer surprise waste unlock experiment hurry exist mark impress economize pick select opt leap commence conceal mend employ sack moan reckon purchase handle resolve sort figure switch construct manufacture chase post loan nick complete revise relocate chill gamble vanish attend assist collect hire run draw head fold stretch".split(" ").filter(b=>!VERB[b]).forEach(b=>verb(b));
[["deal","dealt"],["rob","robbed","robbed","robbing"],["sow","sowed","sown"],["spot","spotted","spotted","spotting"],["draw","drew","drawn"]].filter(a=>!VERB[a[0]]).forEach(a=>verb(...a));
for(const b of "roll shave dye sharpen translate inspect polish wish postpone count".split(" "))if(!VERB[b])verb(b,"","",b==="dye"?"dyeing":"");
for(const [b,p] of [["trim","trimmed"],["wrap","wrapped"],["regret","regretted"]])if(!VERB[b])verb(b,p,p,p.replace(/ed$/,"ing"));
for(const l of Object.keys(VERB))for(const f of [...VERB[l]])if(/ed$/.test(l)&&VERB[l].length&&["steal","throw","fly","rise","freeze"].includes(f.b)){VERB[l]=VERB[l].filter(x=>x!==f);IRREG[l]={b:f.b,past:{steal:"stole",throw:"threw",fly:"flew",rise:"rose",freeze:"froze"}[f.b]};if(!VERB[l].length)delete VERB[l];}
const NOUNV=set("rest cough rent repair leak call need look work move walk talk plan visit answer");
const STATE=set("know want need like love hate believe understand remember belong own have");
const irregularNoun={person:"people",peoples:"people",persons:"people",child:"children",childs:"children",childrens:"children",kid:"kids"};
const UNCOUNT={luggages:"luggage",baggages:"baggage",traffics:"traffic",furnitures:"furniture",advices:"advice",noises:"noise",musics:"music",works:"work",informations:"information"};
// pares que brasileiros trocam
/* falsos amigos e traduções ao pé da letra: a palavra existe, mas nunca é a que a frase pede. Vale em qualquer lugar da frase. */
const FRIEND={};for(const l of `tall|high|Gente e árvore são *tall*. *High* é para o que está no alto.
tall|hight|A palavra é *tall*, com dois *l*.
short|low|Gente é *short*. *Low* é para o que está perto do chão.
short|small|Pessoa de pouca altura é *short*. *Small* é pequeno no tamanho.
song|music|*Music* é a música em geral. Uma música para cantar é *song*.
why|because|*Because* responde. Para perguntar “por que”, use *why*.
folder|paste|*Paste* é pasta de dente ou cola. A pasta de papéis é *folder*.
design|project|*Project* é o projeto. Projetar um objeto é *design*.
fine|mulct|A multa é *fine*.
fault|guilty|*Guilty* é “culpado”. “Culpa de alguém” é *fault*.
room|quarter|*Quarter* é um quarto de alguma coisa (1/4). O cômodo é *room*.
ticket|passage|A passagem de viagem é *ticket*.
exciting|excited|Quem sente fica *excited*. A coisa que emociona é *exciting*.
realize|perceive|*Perceive* é captar com os sentidos. “Perceber”, dar-se conta, é *realize*.
realize|accomplish|*Accomplish* é realizar, cumprir. “Perceber” é *realize*.
audience|public|*The public* é o povo em geral. Quem assiste ao show é *the audience*.
seat|place|*Place* é um lugar no mapa. Onde a gente senta é *seat*.
play|piece|*Piece* é pedaço. Peça de teatro é *play*.
childhood|childish|*Childish* é infantil. Infância é *childhood*.
childhood|infancy|*Infancy* é só a fase de bebê. Infância é *childhood*.
bandage|curative|O curativo é *bandage*.
job|employ|*Employ* é o verbo “empregar”. O emprego é *job*.
bake|roast|Bolo e pão se assam com *bake*. *Roast* é para carne.
boss|chef|*Chef* é quem comanda a cozinha. O chefe do trabalho é *boss*.
return|devolve|Devolver é *return* ou *take back*. *Devolve* é outra coisa.
wedding|marriage|*Marriage* é a vida de casado. A festa é *wedding*.
sign|assign|*Assign* é dar uma tarefa. Assinar é *sign*.
library|bookstore|*Bookstore* é livraria. Biblioteca é *library*.
bookstore|library|*Library* é biblioteca. Livraria é *bookstore*.
abroad|exterior|*Exterior* é o lado de fora. “No exterior”, em outro país, é *abroad*.
owner|own|*Own* é “próprio” ou “possuir”. O dono é *owner*.
parents|relatives|*Relatives* são os parentes. Pai e mãe são *parents*.
relative|parent|*Parents* são pai e mãe. Parente é *relative*.
attend|assist|*Assist* é ajudar. Assistir a uma aula é *attend*.
watch|assist|*Assist* é ajudar. Assistir a algo é *watch*.
pretend|intend|*Intend* é ter intenção. Fingir é *pretend*.
actually|currently|*Currently* é atualmente. Na verdade é *actually*.
push|pull|*Pull* é puxar. Empurrar é *push*.
pull|push|*Push* é empurrar. Puxar é *pull*.
dinner|janta|Jantar é *dinner*.
shy|ashamed|*Ashamed* é envergonhado de algo que fez. Tímido é *shy*.
notice|new|Notícia é *news*.
vacation|vacancy|*Vacancy* é uma vaga. Férias são *vacation*.
lunch|snack|*Snack* é lanche. Almoço é *lunch*.
snack|lunch|*Lunch* é almoço. Lanche é *snack*.
expensive|costly|
taste|prove|*Prove* é provar que algo é verdade. Provar comida é *taste* ou *try*.
scholarship|bag|Bolsa de estudos é *scholarship*.
because|why|*Why* serve para perguntar. “Porque”, para dar o motivo, é *because*.
remind|remember|*Remember* é lembrar sozinho. Fazer alguém lembrar é *remind*.
traffic|transit|O trânsito de carros é *traffic*.
station|post|Posto de gasolina é *gas station*.
ending|final|*Final* é “último”. O final da história é *ending*.
end|final|*Final* é “último”. O fim é *the end*.
audience|assistance|*Assistance* é ajuda. A plateia é *audience*.
character|personage|Personagem de história é *character*.
costume|fantasy|*Fantasy* é a imaginação. A roupa de fantasia é *costume*.
costume|custom|*Custom* é hábito de um povo. A roupa de fantasia é *costume*.
team|time|*Time* é tempo. O time que joga é *team*.
ticket|entrance|*Entrance* é a porta de entrada. O ingresso é *ticket*.
remember|remind|*Remind* é lembrar outra pessoa. Lembrar-se é *remember*.
perform|present|*Present* é mostrar alguma coisa. Apresentar-se em um palco é *perform*.
except|less|*Less* é “menos” de quantidade. “Todos menos um” é *except*.
scene|scenery|*Scenery* é a paisagem. A cena é *scene*.
seat|sit|*Sit* é sentar. O lugar é *seat*.
print|press|*Press* é apertar. Imprimir é *print*.
empty|vacation|*Vacation* é férias. Vazio é *empty*.
hope|wait|*Wait* é ficar parado esperando. Ter esperança é *hope*.
expect|wait|*Wait* é ficar parado esperando. Contar que algo vai acontecer é *expect*.
scissors|scissor|A tesoura é sempre plural em inglês: *scissors*.
mind|import|*Import* é trazer produtos de outro país. Importar-se é *mind*.
carry|charge|*Charge* é cobrar, ou carregar a bateria. Levar nos braços é *carry*.
drive|direct|*Direct* é dirigir um filme. Dirigir um carro é *drive*.
save|keep|*Save* é economizar ou salvar. Deixar uma coisa guardada num lugar é *keep*.
keep|guard|*Guard* é vigiar. Guardar numa gaveta é *keep*.
bill|account|*Account* é a conta do banco. A conta para pagar é *bill*.
ladder|stair|*Stairs* é a escada fixa da casa. A que a gente carrega é *ladder*.
safe|sure|*Sure* é ter certeza. O que não tem perigo é *safe*.
fun|funny|*Funny* é o que faz rir. O que é gostoso de fazer é *fun*.
own|proper|*Proper* é “adequado”. “Próprio”, de ser seu, é *own*.
touch|play|*Play* é brincar ou jogar. Tocar com a mão é *touch*.
nail|screw|*Screw* é parafuso. Prego é *nail*.
brick|tile|*Tile* é telha ou azulejo. Tijolo é *brick*.
put-on|dress|*Dress* é vestir alguém, ou “vestido”. Vestir uma roupa é *put on*.
pick-up|search|*Search* é procurar. Buscar alguém é *pick up*.
loud|high|*High* é alto de altura ou de preço. Som alto é *loud*.
low|short|*Short* é curto ou baixinho. Som baixo é *low*.
truth|true|*True* é “verdadeiro”. “A verdade” é *the truth*.
flashlight|lantern|*Lantern* é um lampião. A lanterna de pilha é *flashlight*.
tent|barrack|*Barrack* é alojamento de soldado. Barraca de acampar é *tent*.
station|season|*Season* é estação do ano. A do trem é *station*.
stand|support|*Support* é apoiar. Aguentar é *stand*.
mind|matter|*Matter* é ter importância. Uma pessoa se importar é *mind*.
schedule|hour|*Hour* é uma hora de sessenta minutos. A lista de horários é *schedule*.
directions|indication|*Indication* é um sinal de alguma coisa. Indicações do caminho são *directions*.
block|quarter|*Quarter* é um quarto, a quarta parte. Quarteirão é *block*.
speakers|boxes|A caixa que toca som é *speaker*.
owner|donor|*Donor* é quem faz doação. “Dono” é *owner*.
sugar|salt|*Salt* é sal. “Açúcar” é *sugar*.
amount|account|*Account* é conta, como a do banco. “Quantia” é *amount*.
thick|fat|*Fat* é gordo. Uma coisa grossa é *thick*.
sneakers|tennis|*Tennis* é o esporte. O calçado é *sneakers*.
less|minus|*Minus* é o sinal de menos. “Menos” aqui é *less*.
second|two|*Two* é o número. “Segundo” é *second*.
brave|angry|*Angry* é zangado. “Corajoso” é *brave*.
dark|black|*Black* é a cor preta. “Escuro” é *dark*.
power|energy|*Energy* é disposição. A luz que vem pelo fio é *power*.
ankle|heel|*Heel* é o calcanhar. O tornozelo é *ankle*.
bright|clear|*Clear* é claro de entender. Com muita luz é *bright*.
signs|plates|*Plate* é prato. A placa da rua é *sign*.
driving|direction|*Direction* é para onde se vai. Dirigir é *driving*.
thunder|thunders|*Thunder* não tem plural.
peace|piece|*Piece* é pedaço. “Paz” é *peace*.
glasses|glass|*Glass* é copo ou vidro. “Óculos” é *glasses*, sempre no plural.
mechanic|mechanical|*Mechanical* é a qualidade. A pessoa é *mechanic*.
barber|butcher|*Butcher* é açougueiro. “Barbeiro” é *barber*.
electrician|electricity|*Electricity* é a energia. A pessoa é *electrician*.
memories|souvenirs|*Souvenir* é o presente de viagem. O que fica na cabeça é *memory*.
dress|skirt|*Skirt* é saia. “Vestido” é *dress*.
knives|forks|*Fork* é garfo. “Faca” é *knife*.
count|tell|*Tell* é contar uma história. Contar dinheiro é *count*.
polite|educated|*Educated* é quem estudou muito. Quem tem bons modos é *polite*.
stranger|foreigner|*Foreigner* é quem vem de outro país. Quem você não conhece é *stranger*.
argue|discuss|*Discuss* é conversar sobre um assunto. Brigar com palavras é *argue*.
children|son|*Sons* são só os filhos homens. Filhos em geral são *children*.
confident|reliable|*Reliable* é alguém em quem se pode confiar. Seguro de si é *confident*.
relative|parent|*Parents* são pai e mãe. Parente é *relative*.
date|data|*Data* são dados, informações. A data é *date*.
meeting|reunion|*Reunion* é um reencontro de família ou de amigos. A do trabalho é *meeting*.
name|surname|*Surname* é o sobrenome. O nome é *name*.
topic|theme|*Theme* é o tema de uma festa ou de um livro. O assunto é *topic*.
politics|politicians|*Politicians* são os políticos. A política é *politics*.
note|ticket|*Ticket* é ingresso ou passagem. O bilhete escrito é *note*.
lately|ultimately|*Ultimately* é “no fim das contas”. Ultimamente é *lately*.
stamp|seal|*Seal* é um lacre, ou uma foca. O selo de carta é *stamp*.
brush|pencil|*Pencil* é lápis. O pincel é *brush*.
diary|daily|*Daily* é “todo dia”. O caderno é *diary*.
needle|nail|*Nail* é prego ou unha. A agulha é *needle*.
ready|prompt|*Prompt* é “sem demora”. Pronto é *ready*.
neighbor|neighborhood|*Neighborhood* é o bairro. A pessoa é *neighbor*.
poster|postcard|*Postcard* é cartão-postal. O cartaz é *poster*.
line|row|*Row* é uma fileira de lugares. A fila de espera é *line*.
lock|block|*Block* é bloquear a passagem. Trancar é *lock*.
actor|author|*Author* é quem escreve. O ator é *actor*.`.split("\n")){const [b,a,m]=l.split("|");if(m)FRIEND[a+"|"+b]=m;}
const CONFUSE={
  "lend|borrow":"*Borrow* é pegar emprestado. *Lend* é emprestar para alguém.","borrow|lend":"*Lend* é emprestar para alguém. *Borrow* é pegar emprestado.",
  "rug|carpet":"*Rug* é o tapete solto. *Carpet* cobre o chão todo.","tell|say":"*Tell* pede a pessoa: *tell me*. Sem a pessoa, use *say*.","say|tell":"*Say* não leva a pessoa logo depois. Com a pessoa, use *tell*.",
  "good|well":"*Good* descreve uma coisa: *a good cook*. *Well* diz como se faz: *cook well*.","well|good":"*Good* descreve uma coisa. *Well* diz como se faz.","request|order":"No restaurante, o pedido é *order*.","ask|order":"No restaurante, pedir é *order*. *Ask* é perguntar ou pedir um favor.","receipt|recipe":"*Recipe* é a receita de cozinha. *Receipt* é o recibo.","salt|salty":"*Salt* é o sal. O sabor é *salty*.",
  "learn|teach":"*Teach* é ensinar. *Learn* é aprender.","make|do":"*Do* é realizar uma tarefa, *make* é criar ou produzir.","do|make":"*Make* é criar ou produzir, *do* é realizar uma tarefa.",
  "hear|listen":"*Listen* é prestar atenção no som. *Hear* é perceber o som.","listen|hear":"*Hear* é perceber o som. *Listen* é prestar atenção nele.",
  "lose|miss":"*Miss* é perder um ônibus ou sentir falta. *Lose* é perder um objeto.","miss|lose":"*Lose* é perder um objeto. *Miss* é perder um ônibus ou sentir falta.",
  "wear|use":"*Use* é usar uma coisa. Para roupa ou cinto no corpo, é *wear*.","use|wear":"Para roupa, óculos ou cinto, “usar” é *wear*. *Use* é para ferramentas e outras coisas.",
  "lately|late":"*Late* é atrasado ou tarde. *Lately* é “ultimamente”.","travel|trip":"*Trip* é a viagem. *Travel* é viajar.","fly|flight":"*Fly* é voar. O voo é *flight*.","push|pull":"*Pull* é puxar. *Push* é empurrar.",
  "create|raise":"Criar filhos ou animais é *raise*. *Create* é inventar algo novo.","grow|raise":"*Grow* é crescer ou plantar. Criar filhos ou animais é *raise*.","stay|get":"“Ficar” com sentido de mudar é *get*. *Stay* é permanecer.","leave|let":"“Deixar” com sentido de permitir é *let*. *Leave* é deixar em um lugar ou sair.","let|leave":"Deixar em um lugar é *leave*. *Let* é permitir.",
  "pretend|intend":"*Pretend* é fingir. Pretender é *intend*.","intend|pretend":"*Intend* é pretender. Fingir é *pretend*.","neighbor|neighborhood":"*Neighbor* é o vizinho. *Neighborhood* é o bairro.","full|crowded":"Cheio de gente é *crowded*. *Full* é cheio até o limite.",
  "breath|breathe":"*Breathe*, com *e*, é respirar. *Breath* é a respiração.","breathe|breath":"*Breath*, sem *e*, é a respiração. *Breathe* é respirar.","jump|skip":"Pular uma parte ou uma aula é *skip*. *Jump* é pular do chão.","drink|take":"Tomar comprimido é *take*. *Drink* é beber.",
  "health|healthy":"*Health* é a saúde. *Healthy* é saudável.","mark|make":"Marcar consulta é *make an appointment*.","pain|hurt":"*Pain* é a dor. Doer é *hurt*.","hurt|pain":"*Hurt* é doer ou machucar. A dor é *pain*.","say|told":"*Say* não leva a pessoa logo depois.",
  "know|meet":"Encontrar alguém pela primeira vez é *meet*. *Know* é já conhecer.","house|building":"*House* é casa. *Building* é prédio.","home|building":"*Home* é o seu lar. *Building* é prédio.",
  "ceiling|roof":"*Ceiling* é o teto por dentro. *Roof* é o telhado, por fora.","floor|carpet":"*Floor* é o chão. *Carpet* é o carpete que cobre o chão.","parking|lot":"O lugar se chama *parking lot*.","price|prize":"*Price* é preço. Prêmio é *prize*.","prize|price":"*Prize* é prêmio. Preço é *price*.","fabric|factory":"*Fabric* é tecido. Fábrica é *factory*.","impress|print":"*Impress* é impressionar. Imprimir é *print*.","oven|stove":"*Oven* é o forno. O fogão, onde fica a panela, é *stove*.",
  "prove|taste":"*Prove* é provar que algo é verdade. Provar comida é *taste* ou *try*.","economize|save":"Guardar dinheiro é *save*. *Economize* é gastar menos.","ray|lightning":"O raio da tempestade é *lightning*.","experiment|try":"Experimentar roupa ou comida é *try*.","stay|be":"“Ficar” cansado ou doente é *be* ou *get*. *Stay* é permanecer.","serve|fit":"Roupa que serve é *fit*. *Serve* é servir comida.",
  "watch|clock":"*Watch* é o relógio de pulso. O de parede é *clock*.","clock|watch":"*Clock* é o relógio de parede. O de pulso é *watch*.","anniversary|birthday":"*Anniversary* é data de casamento ou de empresa. Aniversário de pessoa é *birthday*.","rob|steal":"*Rob* é assaltar uma pessoa ou um banco. Levar uma coisa é *steal*.","curriculum|resume":"*Curriculum* é a grade de um curso. O currículo de emprego é *resume* ou *CV*.",
  "lucky|luck":"*Luck* é a sorte. *Lucky* é sortudo.","any|no":"*Any* é “qualquer”. “Nenhum” aqui é *no*.","make|take":"Aqui o verbo é *take*: *take a picture*, *take a shower*.",
  "change|move":"Mudar de casa é *move*. *Change* é trocar ou modificar."};
const baseOf=w=>VERB[w]?VERB[w][0].b:IRREG[w]?IRREG[w].b:w.replace(/'s$/,"").replace(/([^s])s$/,"$1");
function lev(a,b){
  const D=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i?j?0:i:j));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    D[i][j]=Math.min(D[i-1][j-1]+(a[i-1]===b[j-1]?0:1),D[i-1][j]+1,D[i][j-1]+1);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])D[i][j]=Math.min(D[i][j],D[i-2][j-2]+1);
  }
  return D[a.length][b.length];
}
const close=(a,b)=>b.length>3&&a!==b&&lev(a,b)<=(b.length>6?2:1);
const shared=(a,b)=>{const x=VERB[a]||(IRREG[a]?[{b:IRREG[a].b,t:"reg"}]:[]),y=VERB[b]||[];for(const p of x)for(const q of y)if(p.b===q.b)return [p,q];return null;};
const same=(a,b,...s)=>s.some(k=>k.has(a)&&k.has(b));

/* ---------- 2b. Equivalências do curso inteiro ----------
   Cada linha vale para todas as frases: o que o aluno pode escrever => a forma comum. <verbo> cobre todas as formas do verbo,
   ^ e $ são o começo e o fim da frase, e (?= …) é o contexto que o par exige. A resposta do aluno e as aceitas passam pelas
   mesmas linhas, então só entra par que mantém o sentido. Frase com erro reconhecido nunca passa por aqui (ver flaw). */
const EQ=String.raw`
wish (you|he|she|it|they|people|(?:the|my|your|his|her) \w+) would not(?= \w) => wish $1 did not
(enough|much|plenty of|more|any) room(?! (service|number)) => $1 space
(had|have|has|was|were|is|are) shut => $1 closed
couch(es)? => sofa
works nights => works at night
work nights => work at night
put away the shopping => put away the groceries
put the shopping away => put the groceries away
sofas => sofa
flat(?! tires?) => apartment
flats => apartments
an apartment => a apartment
an elevator => a elevator
an umbrella => a umbrella
(a|the) lift => $1 elevator
lifts => elevators
lorry => truck
lorries => trucks
coach => bus
coaches => buses
chemist's|chemists|chemist => pharmacy
(tablet|medication) => pill
tablets => pills
plaster|band aid => bandage
plasters|band aids => bandages
(a|the) temperature(?= (and|\$)) => $1 fever
town => village
towns => villages
guy => man
guys => men
lady => woman
ladies => women
pupil => student
pupils => students
aunty|auntie => aunt
granny|gran|nan|nana|grandma => grandmother
grandad|granddad|grandpa => grandfather
sis => sister
(mom|mum|mother) and (dad|father) => parents
shop => store
shops => stores
inexpensive => cheap
less expensive => cheaper
least expensive => cheapest
pricey|dear => expensive
dearer|pricier => more expensive
dearest|priciest => most expensive
comfy|cosy|cozy => comfortable
comfier => more comfortable
comfiest => most comfortable
handy => useful
handier => more useful
handiest => most useful
broad => wide
broader => wider
broadest => widest
tiniest => smallest
lovely => nice
quicker => faster
quickest => fastest
veg|veggies => vegetables
rucksack => backpack
rucksacks => backpacks
(your|my|this|that|the|his|her|heaviest) case(?! of) => $1 suitcase
two cases => two suitcases
sun cream|suncream|sunblock => sunscreen
(the|a|this|that|great|good) (show|gig) => $1 concert
sitting room|lounge => living room
car park => parking lot
car parks => parking lots
basin => sink
cooker|hob => stove
cupboard => cabinet
wardrobe => closet
jumper => sweater
trousers => pants
trainers => sneakers
rubbish|garbage => trash
petrol|gasoline => gas
motorway|freeway => highway
pavement => sidewalk
mobile phone|mobile|smartphone => phone
telly => television
french fries|chips => fries
pudding => dessert
colleague|co worker => coworker
colleagues|co workers => coworkers
railway station => train station
journey => trip
racket|sound => noise
sounds => noises
cv => resume
pay rise|pay raise|rise => raise
parcel => package
aeroplane => airplane
torch => flashlight
backyard|yard => garden
brolly => umbrella
the woods => the forest
driving licen[cs]e|(driver's|drivers|driver) licen[cs]e|licence => license
licences => licenses
washing up => dishes
uni|university => college
midday => noon
(the|a) (loo|toilet|restroom|washroom) => $1 bathroom
footsteps => footprints
motorists => drivers
abilities => skills
ability => skill
crash|collision => accident
a puncture => a flat tire
exam => test
exams => tests
(handcrafted|hand made|made by hand) => handmade
lotto => lottery
antique|ancient => old
one million => a million
a million (pounds|dollars|reais) => a million
weird|odd => strange
weirder|odder => stranger
weirdest|oddest => strangest
certain(?= (that|it|you|he|she|we|they|the|about|\$)) => sure
difficult => hard
more difficult => harder
most difficult => hardest
ill => sick
elderly => old
silent => quiet
peaceful => quiet
(frightened|scared|terrified) of => afraid of
frightened => scared
shattered|knackered|worn out|exhausted => tired
(fed up with|sick of) => tired of
packed|jammed|really busy => crowded
crowded with|filled with => full of
wealthy => rich
starving => hungry
overseas|in another country|in a foreign country => abroad
all set => ready
(are you|i am|i will be) available => $1 free
permitted => allowed
friendly => kind
extremely => very
(way|far|much) too => too
nearly => almost
whereabouts => where
(all of a sudden|all at once) => suddenly
shortly => soon
(these days|nowadays|at the moment|at present|currently) => now
(in the old days|back in the day|back then) => in the past
(right away|straight away|at once) => immediately
monthly => every month
weekly => every week
yearly|annually => every year
every single => every
on a (monday|tuesday|wednesday|thursday|friday|saturday|sunday) => $1
(on|at) (the )?weekends? => at weekend
at (night time|nighttime) => at night
in (summer|winter|spring|autumn|fall) => in the $1
autumn => fall
the (whole|entire) (night|day|week|year|month) => all $2
all of(?= (the|these|those|my|your|our|their|his|her)) => all
all (night|day|week|year) long => all $1
o'clock => 
an hour's time => an hour
(years|months|days|weeks|hours) back(?= \$) => $1 ago
(years|months|weeks|days|hours) now => $1
(for|in) (ages|a long time|long|many years|a long while) => for long
married(?= (two|three|five|ten|twenty|thirty) years) => married for
ever since => since
once (more|again) => again
(\w+ )no longer => $1not anymore
any longer|any more => anymore
not necessarily => not always
(close to|near to|nearby(?! \\$)) => near
beside => next to
(at the back of|in back of) => behind
(round|around) here => here
on top of => on
inside of => in
(apart from|aside from|except for|other than) => except
(due to|owing to|on account of) => because of
(in order to|so as to) => to
so that => so
amongst => among
whilst => while
even though => though
across the bridge => on the other side of the bridge
in (the )?(town|city) (centre|center) => downtown
in town => downtown
shopping (center|mall) => mall
(tons|loads|lots|heaps|plenty|a great deal|a good deal) of => a lot of
(?<!how |too |so |as |very |not )many => a lot of
(greatly|a great deal|a good deal|very much|loads|heaps)(?= \$) => a lot
(very|so) much(?= \$) => a lot
how much money(?= (did|do|does|have|has)) => how much
a lot of money => a lot
(save|saved|saving) money => $1
how many times => how often
for how long => how long
how much time(?= (did|do|does)) => how long
(how long .*) for(?= \$) => $1
what time(?= (is|are|do|does|did)) => when
\^ which => ^ what
what (is|are) the (price|cost) of => how much $1
(come|go) and(?= (see|look|get|buy|help|talk|join|pack|check|celebrate|dance|open|answer)) => $1
let us => let's
please => 
just as(?= \w+ as) => as
even(?= (\w+er|better|worse|more|less)) => 
any(?= (\w+er|better|worse|more) (\w+ )?than) => 
for longer => longer
(cheapest|best|worst|oldest|newest|biggest|smallest|softest|other|new|old|blue|green|red|white|first|last|next|wrong|right|expensive|bottom|top) ones? => $1
my one => mine
(this \w+) is the (\w+est|best|worst|most \w+)(?= (of|in|on|i)) => $1 is the $2
in the (whole|entire) (world|house|family|class) => in the $2
very first => first
(on|in|for) the (team|side|squad) => on the team
(from|since) my childhood => $1 childhood
(on|in|at) the (street|road)(?= \$) => on the street
road => street
roads => streets
(at|in) the (museum|hotel|station|airport|office|hospital|factory|farm|school) => at the $2
(at|by|near) the door => at the door
at home => home
(into|onto|in to|on to) => in
(have|has|had) got(?= (a|an|the|any|no|some|my|your|his|her|our|their|two|three|four|five|ten|only|just|long|enough|time|money|plans)) => $1
have not got => do not have
has not got => does not have
have (you|they|we|i) (still )?got to => do $1 have to
has (he|she|it) got to => does $1 have to
have (you|they|we|i) (still )?got => do $1 $2have
has (he|she|it|your \w+) (still )?got => does $1 $2have
do not have (any|a) => have no
does not have (any|a) => has no
did not have (any|a) => had no
(have|has|had) not (any|a) => $1 no
(is|are|was|were) not (any|a) => $1 no
(would like|would love|want) to => want to
would like(?= (a|the|this|some)) => want
would (you|he|she|they) like to => do $1 want to
do you fancy joining => do you want to join
do you fancy => do you want
(do|does|did) not need to => $1 not have to
need not => do not have to
settee => sofa
e mail(s)? => email$1
mate => friend
mates => friends
(mad|cross)(?! (the|a|an|at)) => angry
(gran|granny|nan|nana|nanny) => grandmother
(grandad|granddad|gramps) => grandfather
physician => doctor
(unwell|poorly) => sick
lads => boys
recall => remember
(house|box|bag|dog|cat|room|bedroom|bathroom|town|city|table|bottle|kitchen|window|computer) are little => $1 are small
(a|the|my|your|his|her|our|this|that|is|are|very) little(?= (house|box|bag|dog|cat|room|bedroom|bathroom|town|city|table|bottle|kitchen|window|computer|orange|chair|car|door|\$)) => $1 small
(is|are|was|were) (located|situated) => $1
(lovely|gorgeous) => beautiful
(is|are|was|were|very|a|the|so|really) pretty(?= (at|park|garden|flower|flowers|city|street|dress|\$)) => $1 beautiful
(this|that|the|a|dirty|clean) dish => $1 plate
(these|those|two|three|new|old) dishes => $1 plates
dirty dishes => dirty plates
mug => cup
mugs => cups
(purse|handbag) => bag
(do|does) not know how to => can not
(do|does) (i|you|he|she|it|we|they|your \w+|the \w+|my \w+) know how to => can $2
(know|knows) how to => can
how come (you|they|we) are => why are $1
how come (he|she|it) is => why is $1
(underneath|below|beneath) => under
inside(?= (the|a|my|your|this|that)) => in
in between => between
(morning|afternoon|evening)s => $1
in school => at school
what age (am|are|is) => how old $1
what is your age => how old are you
what is his age => how old is he
what is her age => how old is she
what are their ages => how old are they
do(es|ing)? (the )?washing(?! up) => do$1 the laundry
(wait|waits|waiting|waited) on => $1 for
(pull|pulls|pulling|pulled|push|pushes|pushing|pushed) (on|at)(?= (the|a|my|your|his|her)) => $1
(talking|talk|talks|speaking|speak) with => $1 to
<see> (the|a) (dentist|doctor) => <go> to $1 $2
(at|in) a gym => at the gym
in the gym => at the gym
to a gym => to the gym
to hospital => to the hospital
<play> (guitar|piano) => <play> the $1
a friend of mine => my friend
(\w+)'s got => $1 has
has (he|she|it|your \w+|the \w+|his \w+|her \w+) got => does $1 have
have (you|they|we|i|your \w+|the \w+) got => do $1 have
has not got => does not have
have not got => do not have
(has|have) got(?= (a|an|the|no|two|three|four|brown|blue|black|big|long|short|small|my|your|his|her)) => $1
half past (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) => $1 thirty
2 => two
3 => three
5 => five
7 => seven
8 => eight
9 => nine
10 => ten
12 => twelve
15 => fifteen
20 => twenty
30 => thirty
60 => sixty
(nearby|near by|close by|around here) => near here
next door to => next to
on the (left|right) hand side => on the $1
at the school => at school
at lunch(?= \$) => for lunch
<make> (the )?(dinner|lunch) => <cook> $1$2
<cook> (this|the) soup => <make> $1 soup
<see> (a|this|that) (\w+ )?(movie|film) => <watch> $1 $2$3
<bake> (a|the|this) (big )?cake => <make> $1 $2cake
<come> early => <arrive> early
<forget> about => <forget>
(a \w+) or (teacher|student|doctor|nurse) => $1 or a $2
studies from home => studies at home
own a(n)? => have a$1
(yeah|yep) => yes
outside playing => playing outside
told you about that => told you that
need to => have to
\^ class(?= (is|are|was|does|starts|start|begins|ends|finishes)) => ^ the class
(is|was|does) class(?= (at|in|on|so|after|before|start|end|begin|finish|not|early|late|today|tomorrow|\$)) => $1 the class
needs to => has to
needed to => had to
has to => have to
(he|she|it) do not have to => $1 does not have to
(am|is|are) not (allowed|able) to => can not
(am|is|are) able to => can
(are|is|am) (i|you|he|she|we|they) able to => can $2
(is|am|are) unable to => can not
(was|were) able to => could
(was|were) (not able|unable) to => could not
would be able to => could
(am|is|are) (i|you|he|she|we|they|the \w+) supposed to => should $2
(am|is|are) supposed to => should
had better => should
should never => should not
(do not ever|never ever) => never
\^ (may|could) (i|we) => ^ can $2
(could|would|will) you(?= (give|show|help|tell|open|close|call|bring|pass|lend|print|send|teach|turn)) => can you
(was once|once was) => was
(were once|once were) => were
there (was|were) once => there $1
used to be once => used to be
once was => was
(was|were) (raised|brought up)(?= (in|on|by|near|there|\$)) => grew up
<bring> (me|him|her|us|them) up => <raise> $1
<choose> => <pick>
<select> => <pick>
<opt> for => <pick>
<go> for the(?= (\w+est|most|best)) => <pick> the
<make> up (my|your|his|her|our|their) mind => <decide>
<leap> => <jump>
<shut> => <close>
<draw> the curtain => <close> the curtain
<finish>(?= (on|at|in|after|before|\$)) => <end>
<begin> => <start>
<commence> => <start>
<talk>(?= (to|with|about|first|at)) => <speak>
<conceal> => <hide>
<mend> => <repair>
<fix> => <repair>
<build> => <build>
(needs|need) (repairing|repairs|to be repaired) => $1 repair
<bring> back => <return>
<take> back => <return>
<give> back => <return>
<come> back => <return>
<go> back => <return>
<get> back(?= (to|from|home|\$)) => <return>
<return> again => <return>
<return> to work => <return> to work
<give> (me|you|him|her|us|them) a hand => <help> $1
<help> (me|you|him|her|us|them) out => <help> $1
<take> on(?= (more|a|new|one|two|ten|three|some|people|staff)) => <hire>
<employ> => <hire>
<sack> => <fire>
<let> (ten people|the \w+|him|her|them) go => <fire> $1
<ring>(?= (me|you|him|her|us|them|the (?!bell|doorbell)\w+|my|a \w+|if|when|\$)) => <call>
(?<=(when i|the \w+ we|who|when you|woman who)) rang => called
the called => the call
doorbell called => doorbell rang
bell called => bell rang
phone called => phone rang
(doorbell|bell) went => $1 rang
<phone> => <call>
the called => the phone
<call> up => <call>
<give> (me|you|him|her|us|them|the \w+) a (call|ring) => <call> $1
<get> over => <recover> from
<quit>(?= \w+ing) => <stop>
<give> up(?= \w+ing) => <stop>
<give> up => <quit>
<pack> in(?= (my|your|his|her|the|their) job) => <quit>
<leave>(?= (my|your|his|her|the|their) job) => <quit>
(stop|stopped) drinking coffee => quit coffee
<stay> (away from|out of) => <avoid>
<keep> away from => <avoid>
<enjoy> => <like>
<moan> => <complain>
<make> out(?= (you|she|he|i|they)) => <pretend>
<reckon> => <think>
<discuss> => <speak> about
<purchase> => <buy>
<resolve> => <solve>
<handle>(?= (this|the|that) (problem|issue)) => <solve>
<take> care of(?= (this|the|that) (problem|issue)) => <solve>
<deal> with(?= (this|the|that) (problem|issue)) => <solve>
<sort>( out)?(?= (this|the|that) (problem|issue)) => <solve>
<find> out(?! what) => <discover>
<get> off of => <get> off
<take> care of => <look> after
whether(?! or) => if
(even though|though|despite the fact that|in spite of the fact that)(?! \$) => although
(nevertheless|nonetheless) => however
<put> off => <postpone>
the electricity => the power
power (went|goes|is going) off => power $1 out
injured (his|her|my|your|its|their) => hurt $1
<keep> on(?= \w+ing) => <keep>
in order that => so that
if only(?= (i|you|he|she|it|we|they|the|my) ) => i wish
(wish|wishes) (i|you|he|she|we|they) (were|was) able to => $1 $2 could
been at work since => been working since
lawn => grass
maybe (i|you|he|she|it|we|they) will => $1 might
wait for (a few|a couple of|two|three|five|ten|some) (minutes|seconds|hours) => wait $1 $2
underground(?! (parking|garage|river|tunnel)) => subway
subway station(?= (is|are)) => subway 
timetable(s?) => schedule$1
(foyer|entrance hall) => lobby
(zebra|pedestrian) crossing(s?) => crosswalk$2
booking(s?) => reservation$1
the way out => the exit
a way out => an exit
the way in(?= (is|\$)) => the entrance
information on(?= (the|a|this|my|how)) => information about
(tell|show) me the way(?= \$) => give me directions
straight on(?= (and|\$|for|until)) => straight
(am|was) wondering => wonder
<depart>(?= from) => <leave>
know the time(?= \$) => know what time it is
tell me the time(?= \$) => tell me what time it is
<get> on well => <get> along
<get> along well => <get> along
<occur> => <happen>
<throw> out => <throw> away
<get> rid of => <throw> away
<switch>(?= (on|off)) => <turn>
<switch>(?= (career|careers|jobs|job)) => <change>
<construct> => <build>
<put> up(?= (a|the) (house|school|building|bridge|wall)) => <build>
<manufacture> => <produce>
<climb> (up onto|up on|onto|on|up) => <climb>
<walk> across => <cross>
<save> (the|a|your|my|this|that) (receipt|bill|box) => <keep> $1 $2
<keep> (something|this|that|it|things|anything) from => <hide> $1 from
<go> across => <cross>
<fold> up => <fold>
<stretch> out => <stretch>
<print> out => <print>
<eat> up => <eat>
<open> up => <open>
<close> down => <close>
<wake> up => <wake>
<freeze> over => <freeze>
<chase> after => <chase>
<skip> (over|past) => <skip>
<miss> out(?= the) => <skip>
<set> off => <leave>
<go> off(?= \$) => <go> out
<head> home => <go> home
in the line(?= \$) => in line
jigsaws?( puzzles?)? => puzzle
by the time => when
flatmate(s?) => roommate$1
writer(s?) => author$1
(shave|shaved|shaves) (myself|himself|yourself) => $1
(behave|behaved|behaves) (himself|herself|themselves|yourself|yourselves|myself|ourselves) => $1
(the )?family members => $1relatives
<call> off => <cancel>
final (scene|class|lesson|page|day|train|bus) => last $1
thrilling => exciting
which (\w+) (is|are) your favorite => what $2 your favorite $1
who is your favorite (character|actor|singer) => what is your favorite $1
the most (\w+) one(?= \$) => the most $1
from the start => from the beginning
<search> for => <look> for
<turn> up(?= (late|early|on|at|without|again|yesterday|today|here|there|\$)) => <arrive>
<show> up => <arrive>
<get> here => <arrive>
<become>(?! (a|an|the)) => <get>
<go> quiet => <get> quiet
if (i|he|she|it) was => if $1 were
<hire> a car => <rent> a car
(in|with|by) cash => cash
than it (was|is) => than
((than|as) (\w+ )?\w+) (is|are|was|were|do|does|did)(?= \$) => $1
<sow> => <plant>
<nick> => <steal>
<move> house => <move>
<chill>( out)? => <relax>
<post>(?= (the|a|you|it|my)) => <send>
(letter i) posted => $1 sent
<loan> => <lend>
<complete> => <finish>
<cycle> to => <ride> a bicycle to
<photograph> => <take> pictures of
<gamble> => <bet>
<run>(?= (this|the) (team|office|store)) => <manage>
<vanish> => <disappear>
<go> missing => <disappear>
<spot> => <see>
<rent> out => <rent>
<assist> => <help>
(help|helps|helped) (me|you|him|her|us|them|the \w+) to => $1 $2
<have> a (little |quick |short |good )?(rest|break|nap|look|shower|bath|walk|swim|seat) => <take> a $2
<take> a (right|left)( turn)? => <turn> $1
<make> a (right|left)( turn)? => <turn> $1
<take> place => <be>
<have> (the )?(breakfast|lunch|dinner|dessert|pizza|cake|soup) => <eat> $1$2
that(?= (i|you|he|she|we|they|it) ) => 
(which|whom)(?= (i|you|he|she|we|they|it) ) => 
(think|thinks|thought|know|knows|knew|say|says|said|promise|promises|promised|sure|believe|believes|hope|hopes|agree|agrees|decided) that => $1
downstairs (apartment|neighbor|neighbors|door) => $1 downstairs
(in|to) the direction of => toward
final => last
upper => top
lower(?= (drawer|shelf)) => bottom
one another => each other
(on my own|by myself|alone) => alone
(on|by) (his|her|their|our|your) own => alone
by (himself|herself|themselves|ourselves|yourself) => alone
this issue => this problem
(a|the) lot better => much better
<improve> a lot => <get> much better
going to go(?= (to|home|hiking|swimming)) => going
text message => message
<spill> (\w+) all over => <spill> $1 on
<shut> => <close>
already shut => already closed
patience for puzzle => patience for puzzles
costly => expensive
(is|are|was|were) (a|an) (\w+) of mine => $1 my $3
just as(?= \w+ as) => as
(the|my|your|his|her) pay(?= (is|was|and|but|\$)) => $1 salary
a decade => ten years
for the (past|last)(?= (two|three|four|five|six|seven|eight|nine|ten|few)) => for
what (are|is) (\w+) up to => what $1 $2 doing
i promise not to => i promise i will not
i promise to => i promise i will
not (\w+) anyone => $1 noone
not to (\w+) anyone => to $1 noone
(have|has) owned => $1 had
phoned => called
times( today)? already => times$1
<want> to have(?! to) => <want>
mattered => was important
some more => more
\^ who was it that => \^ who
(made|makes|make) (me|him|her|us|them|you) feel => $1 $2
you two => you
policeman|cop => police officer
policemen|cops => police officers
<confess> => <admit>
<discover> => <find> out
(asked|know|knows|remember|tell me) what time => $1 when
(with|about) (?:whom |which )?(we|i|he|she|they) (told you|told him|told her|\w+) => $2 $3 $1
journalist => reporter
journalists => reporters
writer => author
writers => authors
first met => met
(is|was) in my class => $1 my classmate
held a job => had a job
<act>(?= like) => <behave>
(need|needs|needed|want|wants) some => $1
<behave> (yourself|himself|herself|themselves|myself|yourselves) => <behave>
(an|some) ice cream => ice cream
(am|is|are|was|were) feeling(?= (sick|sad|happy|jealous|nervous|tired|better|worse|lonely)) => $1
<come> to an end => <end>
on holiday => on vacation
grandad|granddad => grandfather
granny|nan|gran => grandmother
(i|we|you|they|he|she) got married => $1 married
(\^|that) all (i|you|he|she|we|they)(?= \w+ (is|was|were)) => $1 everything $2
comes from(?= (brazil|peru|\w+land|the|another|a)) => is from
running late => late
(am|are) hoping => hope
is hoping => hopes
volunteered to => offered to
a pair of scissors => scissors
the pair of scissors => the scissors
(i|you|we|they) can not stand => $1 hate
(he|she) can not stand => $1 hates
would you rather have => do you prefer
\^ have fun at => \^ like
<put> away (the \w+|my \w+|your \w+)(?= in) => <put> $1
<recommend> => <suggest>
<like> (\w+|the \w+) better(?! than) => <prefer> $1
do you like better => do you prefer
(is|are) not safe => $1 dangerous
the (whole|entire) (morning|afternoon|day|night) => all $2
can hardly wait => can not wait
<put> (?:the (?:phone|call) down|down the (?:phone|call)) => <hang> up the call
cord => cable
cords => cables
just (after|before) => $1
<let> (me|you|him|her|us|them|anyone|everyone|noone|people) know => <tell> $1
(was|were) just(?= \w+ing) => $1
costs more than => is more expensive than
cost more than => are more expensive than
costs less => is cheaper
cost less => are cheaper
\^ remember to => \^ do not forget to
take a seat => sit down
gave (me |him |her |us )?a smile => smiled
<try> to find => <look> for
(know|remember|found out|find out|forgot|forget|tell me|asked) what (my|your|his|her|their|the \w+'s) name (is|was) => $1 $2 name
what the name of (the \w+|\w+ \w+) (is|was) => the name of $1
come get (me|him|her|us|them) => pick up $1
say (the \w+|that|it) again => repeat $1
straight (on|ahead) => straight
(go|drive) (one|two|three|four|five|six) (block|blocks) => walk $2 $3
far end => end
<depart> => <leave>
tube => subway
<get> the (bus|train|subway|taxi) => <take> the $1
(i|you|we|they) can not remember => $1 do not remember
(he|she) can not remember => $1 does not remember
ask you something => ask you a question
about to => going to
(i|we|they|you) have no idea => $1 do not know
(he|she) has no idea => $1 does not know
(know|knows) how to => can
loudspeaker => speaker
loudspeakers => speakers
<help> out => <help>
(am|is|are) in need of => need
<mix> (it|them|everything|the \w+|the \w+ and (?:the )?\w+) together => <mix> $1
<mix> (it|them) all( together)? => <mix> everything
<mix> everything together => <mix> everything
crowd of people => crowd
(is|are|was|were|be) sufficient => $1 enough
plaza => square
can not get to sleep => can not sleep
sum of money => amount of money
have got(?= \$) => have
(i|you|we|they) have got(?! to) => $1 have
(he|she|it) has got(?! to) => $1 has
ought to => should
is there left => is left
(did|do|does) not train => $1 not practice
all (wet|dark|dirty) => $1
entire => whole
the electricity went (out|off) => the power went out
the power went off => the power went out
went on for => lasted for
<injure> => <hurt>
football => soccer
have the money => have money
it (stopped|started) raining => the rain $1
<give> (me|him|her|us|them|you) a reminder => <remind> $1
<have> a shave => <shave>
not (show|turn) up => not come
a burst => a broken
bursts => breaks
spectacles => glasses
all i want is => i just want
does (the \w+|this \w+|it) cost too much => is $1 too expensive
<wrap> (\w+ \w+|\w+) up => <wrap> $1
<wrap> up => <wrap>
all of a sudden => suddenly
suddenly ([^|]*?)(?= \$) => $1 suddenly
peace and quiet => peace
asked (me|him|her|us|them) if (i|he|she|we|they) could => asked $1 to
i have ever had => of my life
get more sleep => sleep more
how much is it to => how much does it cost to
best of luck => good luck
the driver of the (bus|taxi|truck) => the $1 driver
<say> thank you to => <thank>
quick(?! (rest|break|look|nap|shower|walk|snack)) => fast
<switch>(?= (gyms|jobs|seats|places|schools|rooms)) => <change>
is owned by => belongs to
are owned by => belong to
<run>(?= a (big|small) (team|company|store)) => <manage>
changing room => fitting room
once(?= (the|i|you|we|they|he|she|it|my) ) => when
free for a chat => free to chat
(what|how much) (do|does|did) ([^|?]*?) cost => how much $2 $3 cost
(know|tell me|remember|knows) what ([^|?]*?) (cost|costs) => $1 how much $2 $3
(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (00|p m|a m|pm|am) => $1
(year|day|month|week) (when|that|in which|on which)(?= (i|you|we|he|she|they) ) => $1
(i|we|they) (hope|expect) \1 (can|will) => $1 $2 to
(hopes|expects) (he|she) (can|will) => $1 to
(neighbor|neighbors) (who|that) (lives|live|is|are) downstairs => $1 downstairs
who is it that => who
when is it that => when
what is it that => what
(is|are) used to be => used to be
paid no attention => did not pay attention
pay any attention => pay attention
paying any attention => paying attention
(send|sent|gave|give|show|showed|sold|lent) to (me|us|you|him|her|them)(?= (\$|yesterday|today|last)) => $1 $2
<start> working => <start> work
<finish> working => <finish> work
(is|are|was|were) no good(?= \$) => $1 not good
<change> (topics|subjects) => <change> the topic
the name of (my|your|his|her|our|their) (\w+) => $1 $2's name
(is|are|was|were) ((?:the |my |your |his |her )?\w+ )feeling => $1 $2
are you in need of => do you need
(am|is|are) done with => finished
(was|were) not familiar with => did not know
(am|are) not familiar with => do not know
still (have|has) not ([^|]*?)(?= \$) => $1 not $2 yet
have begun => have started
has begun => has started
had begun => had started
(gets|get|goes|go) to (work|school) on foot => $1 to $2 walking
(walks) to (work|school) => goes to $2 walking
(walk) to (work|school) => go to $2 walking
what (are|is|am) ([^|]*?) (laughing|crying) about => why $1 $2 $3
in ((?:january|february|march|april|may|june|july|august|september|october|november|december)) => in $1
you may => you can
(was|were|did|have|has|had) (\\w+) first (\\w+) => $1 $2 $3
have to be (angry|tired|sick|happy|late|right|wrong|lost) => must be $1
has to be (angry|tired|sick|happy|late|right|wrong|lost) => must be $1
i felt (jealous|sad|happy|nervous|sick|tired|better|afraid|lonely) => i was $1
up on the => on the
in the year => in
how (i|you|we) can => how to
(know|tell me|knows) what the (fare|price|cost|rent) is => $1 how much the $2 is
(\w+ \w+) however(?= (is|was|are|were|will|did|does|has|had|can)) => however $1
become a => be a
admits (to )?being => admits he is
yes i do => i do yes
(for|in) the last(?= \w+ (minutes|hours|days|weeks|months|years)) => for
an => a
already(?! (?:i|you|he|she|it|we|they) ) ([^|]*)(?= \$) => $1 already
`;
/* verbo que anda com uma palavrinha: "turn the light off" = "turn off the light" */
const PAIR={};for(const l of "turn:on off up down;switch:on off;try:on;put:on away;take:off back out away;pick:up;throw:away out;give:back away up;bring:back up;call:up off;pay:back off;fill:up in out;tidy:up;roll:up;iron:out;hang:up;write:down;wake:up;clean:up;sort:out;fold:up;send:back;print:out;find:out;figure:out;blow:out;eat:up;shut:down;close:down;lock:up;set:up;stretch:out;work:out;let:out;keep:on;point:out;carry:out;look:up;drop:off;let:down;let:in;cut:off;cut:down;put:up;pull:down;knock:down;burn:down;tear:up;use:up;put:out".split(";")){const [v,p]=l.split(":");PAIR[v]=(PAIR[v]||[]).concat(p.split(" "));}
const particle=u=>{                            // leva a palavrinha para perto do verbo
  for(let i=0;i<u.length-2;i++){const P=PAIR[baseOf(u[i])];if(!P||!VERB[u[i]]||P.includes(u[i+1]))continue;
    for(let j=i+2;j<Math.min(u.length,i+7);j++){if(VERB[u[j]]&&!DET.has(u[j-1])&&j>i+2||/^(and|but|because|when|while|if|that|who|to|or|straight)$/.test(u[j]))break;if(P.includes(u[j])&&!/^(the|a|my|your|his|her|this|that)$/.test(u[j+1]||"")){if(j===i+2&&/^(this|that|these|those)$/.test(u[i+1]))break;return [...u.slice(0,i+1),u[j],...u.slice(i+1,j),...u.slice(j+1)];}}}
  return u;};
/* “hates to wake” e “hates waking” são o mesmo: vale para estes verbos. Com would, só o to: “would like to go” */
let ING;const bothWays=u=>{
  for(let i=0;i<u.length-2;i++)if(u[i+1]==="to"&&/^(love|hate|prefer|like|start|begin|continue)$/.test(baseOf(u[i]))&&VERB[u[i+2]]?.some(f=>f.t==="base")&&!u.slice(Math.max(0,i-3),i).includes("would")){
    if(!ING){ING={};for(const w in VERB)for(const f of VERB[w])if(f.t==="ing"&&!ING[f.b])ING[f.b]=w;}
    if(ING[u[i+2]])return [...u.slice(0,i+1),ING[u[i+2]],...u.slice(i+3)];}
  return u;};
/* Da unidade 23 em diante, cada unidade traz as próprias regras (campo TUTOR do arquivo dela):
   verbs: verbos novos, "swallow sneak/snuck/snuck" (passado, terceira forma e -ing só quando fogem da regra); friend: "certa|trocada|explicação"; same: "um jeito => outro jeito";
   find: habilidade e onde ela aparece na frase certa; rules: [erro na resposta, habilidade, explicação, frase certa em que vale].
   Regra sem a última parte vale para qualquer frase, e também na escrita livre. */
const MORE={same:"",find:[],rules:[],units:new Set()};
function learn(id,x){
  if(!x||MORE.units.has(id))return;MORE.units.add(id);
  for(const v of (x.verbs||"").split(" ").filter(Boolean)){const [b,...f]=v.split("/");if(!VERB[b])verb(b,...f);}
  for(const l of (x.friend||"").split("\n")){const [b,a,m]=l.trim().split("|");if(m)FRIEND[a+"|"+b]=m;}
  if(x.same){MORE.same+="\n"+x.same.trim();eqRules=null;}
  for(const [p,re] of Object.entries(x.find||{}))MORE.find.push([p,re,+id]);
  for(const [re,p,msg,on] of x.rules||[])MORE.rules.push({re,p,msg,on,u:+id});
  MORE.rules.sort((a,b)=>b.u-a.u);                  // a regra da própria unidade fala antes das mais antigas
}
const T_FIND=s=>s.p||MORE.find.find(([,re,u])=>u<=unitNo(s)&&re.test(" "+tokens(s.model||"").join(" ")+" "))?.[0]||"order";
// da 35 em diante e nas palavras mais usadas, sinônimo certo não é erro
const late=s=>unitNo(s)>22||s.serie==="M";
const unitNo=s=>+s.unit||(MORE.find.find(([p])=>s.p===p)?.[2]||0);
/* a primeira regra que serve. ts vazio: escrita livre, só o que é erro em qualquer frase */
function ruled(us,ts,opts,u){
  for(const r of MORE.rules){if(r.u>u||!ts&&r.on||r.on&&!r.on.test(ts))continue;const m=r.re.exec(us);if(m&&!opts.some(o=>r.re.test(" "+o.k+" ")))return {i:us.slice(0,m.index+1).split(" ").length-2,p:r.p,msg:r.msg.replace(/\$(\d)/g,(_,k)=>m[k]||"")};}
  return null;
}
let eqRules=null,verbForms=null;const eqVerb={},F={};
function eqSetup(){
  const T4=["base","s","past","pp","ing"],reg=b=>{const c=/e$/.test(b)?b.slice(0,-1):/[^aeiou]y$/.test(b)?b.slice(0,-1)+"i":b;return {base:[b],s:[/(s|sh|ch|x)$/.test(b)?b+"es":/[^aeiou]y$/.test(b)?c+"es":b+"s"],past:[c+"ed"],pp:[c+"ed"],ing:[(/e$/.test(b)?c:b)+"ing"]};},
    forms=b=>F[b]=F[b]||(!Object.values(VERB).some(l=>l.some(f=>f.b===b))&&b!=="be"?reg(b):b==="be"?{base:["be"],s:["is","are","am"],past:["was","were"],pp:["been"],ing:["being"]}:Object.fromEntries(T4.map(t=>[t,Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===b&&f.t===t))])));
  verbForms=forms;
  const rx=a=>new RegExp("(?<= )(?:"+a.replace(/\\\$/g,"\\|").replace(/\\\^ /g,"\\| ")+")(?= )","g");
  eqRules=[];
  for(const l of (EQ+"\n"+MORE.same).split("\n")){
    const c=l.indexOf(" =>");if(c<0)continue;
    const a=l.slice(0,c),z=l.slice(c+3).trim().replace(/^\^ /,"| "),v=a.match(/<(\w+)>/);if(a===z)continue;
    if(!v){eqRules.push([rx(a),z]);continue;}
    const w=z.match(/<(\w+)>/)?.[1],X=forms(v[1]),Y=forms(w);
    for(const t of T4){                        // picked, chose e chosen têm a mesma forma comum
      const from=(X[t]||[]).filter(x=>t!=="pp"||!X.past.includes(x)),to=Y[t==="pp"?"past":t];
      if(from.length&&to?.length)eqRules.push([rx(a.replace(v[0],"(?:"+from.join("|")+")")),z.replace(/<\w+>/,to[0])]);
    }
    for(const p of Y.pp||[])if(w!=="be"&&!Y.past.includes(p))eqVerb[p]=Y.past[0];
    for(const p of Y.past.slice(1))if(w!=="be")eqVerb[p]=Y.past[0];
  }
}
function common(list){                         // forma comum de várias respostas de uma vez
  if(!eqRules)eqSetup();
  let s=" | "+list.map(k=>bothWays(particle(k.split(" "))).join(" ")).join(" | ")+" | ";
  for(const [re,to] of eqRules)s=s.replace(re,to).replace(/ {2,}/g," ");
  return s.slice(3,-3).split(" | ").map(k=>k.trim().split(" ").map(w=>eqVerb[w]||w).join(" "));
}

/* Sinônimos das palavras do curso: o que o aluno pode escrever = a palavra da resposta aceita. Só vale quando a frase aceita usa a
   palavra da direita e não usa a da esquerda em nenhuma resposta; assim, onde o curso ensina a diferença, ela continua valendo.
   Falso amigo e par que o curso compara (say e tell, borrow e lend, tall e high) não entram. */
const SYN_N="cost=expense|impact=effect|a hundred years,one hundred years,100 years=a century|option=choice|choice=option|red tape=bureaucracy|kid,lad,little boy,young boy=boy|little girl,young girl=girl|guy,gentleman=man|lady=woman|buddy,pal,mate=friend|pupil=student|physician=doctor|restroom,toilet,washroom=bathroom|bathroom,toilet,washroom=restroom|room=bedroom|bedroom=room|pc=computer|purse,handbag,sack=bag|mug=cup|dish=plate|desk=table|lesson=class|class=lesson|auntie,aunty=aunt|automobile=car|town=city|street,highway,route=road|road,avenue=street|yard,backyard=garden|paper=newspaper|overcoat,jacket=coat|coat=jacket|holiday,break=vacation|exam=test|tune,track=song|tale=story|cost=price|text,text message=message|nation=country|fitness center,health club,fitness club=gym|invoice=bill|position,occupation=job|proprietor,landlord,landlady=owner|rooftop=roof|agreement=contract|motor=engine|crash,collision=accident|thunderstorm=storm|petrol station,filling station,service station=gas station|area,district=neighborhood|ranch=farm|meadow,pasture=field|tablet=pill|wound=injury|drugstore=pharmacy|physical,medical exam=checkup|ache=pain|veggie=vegetable|break=rest|piece=slice|cooker=stove|server=waiter|visitor=guest|supervisor,manager=boss|pay,wage=salary|client,shopper=customer|plant=factory|squad=team|chore,job=task|due date=deadline|profession=career|ability=skill|cv=resume|light=lamp|drape=curtain|basin=sink|celebration=party|present=gift|show,gig=concert|journey=trip|weather forecast,weather report=forecast|breeze=wind|mist=fog|purse=wallet|award,reward=prize|company,firm=business|business,firm=company|robber,burglar,crook=thief|fortune=luck|device=machine|display=screen|cable,cord=wire|wire,cord,lead=cable|ticket,penalty=fine|passcode=password|hint=clue|investigator=detective|footstep,track,print=footprint|place,chair=seat|seat=chair|end,conclusion=ending|outfit=costume|queue=line|pastime=hobby|jigsaw=puzzle|group=band|trainer=coach|journal=diary|paintbrush=brush|story=article|view=opinion|remark=comment|subject,theme=topic|flatmate,housemate=roommate|family member=relative|writer=author|ground=floor|timber,lumber=wood|adhesive=glue|pail=bucket|cord=rope|plaza=square|pedestrian crossing,zebra crossing=crosswalk|pavement=sidewalk|metro,underground=subway|timetable=schedule|entry=entrance|foyer,entrance hall,hall=lobby|booking=reservation|tour guide=guide|pot=jar|quantity,sum=amount|contribution=donation|room=space|trail,track=path|flooding=flood|refuge=shelter|spectacles,eyeglasses=glasses|lawn=grass|picture frame=frame|recollection=memory|loudspeaker=speaker|light switch=switch|torch=flashlight|sound=volume|issue=problem|problem=issue|error=mistake|clue=tip|staff member=employee|worker=employee|kid=child|noise=sound|bit=piece|photo=picture|snap=picture|professor=teacher|topic=subject|holiday=vacation|teacup=cup|home=house|hometown=city|flat=apartment|mum=mother|girl=daughter|child=son|wiring=wire|load=weight|chauffeur=driver",
  SYN_V="cheat on=betray|reside=live|have=eat|have=drink|begin,commence=start|end,complete=finish|finish=end|clean up=clean|prepare=cook|like=enjoy|get,comprehend=understand|require=need|assist=help|phone,ring,telephone=call|purchase,get=buy|leap=jump|locate=find|get=find|shut=close|repair,mend=fix|fix,mend=repair|recall=remember|search for,seek,hunt for=look for|weep=cry|speak,chat=talk|talk=speak|shove=push|remain=stay|get=arrive|depart=leave|place=put|attempt=try|mail=send|switch off,shut off=turn off|turn on=switch on|switch on=turn on|work out,train=exercise|switch=change|relocate,move house=move|moan=complain|smash=break|go across,walk across=cross|go up,climb up=climb|split=share|conceal=hide|bring up=raise|give up,stop=quit|quit=give up|relax,take a rest=rest|rest,chill=relax|injure=hurt|get better,get well=recover|ask for=order|employ,take on=hire|sack,dismiss=fire|make=earn|run=manage|get better=improve|work on=improve|pick,select=choose|give back,take back,bring back=return|go swimming=swim|go hiking=hike|rush=hurry|hurry up=hurry|shield=protect|glow=shine|picture=imagine|give,give away=donate|construct=build|find,find out=discover|make,manufacture=produce|wreck,ruin=destroy|print out=print|sort out,fix,resolve,work out=solve|follow=obey|permit=allow|applaud=clap|practice=rehearse|rehearse,train=practice|notice=realize|vanish,go missing=disappear|gather=collect|stitch=sew|fight,quarrel=argue|confess,acknowledge=admit|answer,respond=reply|respond,reply=answer|bring up,talk about=mention|persuade=convince|act=behave|look up to=admire|propose,recommend=suggest|decline=refuse|detest,loathe=hate|discover=find out|collect,fetch,get=pick up|remove=take off|throw out,toss,get rid of=throw away|lower=turn down|fill in,complete=fill out|take care of,care for=look after|stop working=break down|return,get back=come back|turn up,appear=show up|assemble,install,put up=set up|come=show up|show up,turn up=come|put in=add|stir,blend,combine=mix|flunk=fail|delay,reschedule,put off=postpone|get to=reach|color=dye|wrap up=wrap|check,examine=inspect|observe=watch|own=have|consider=think about|attend=study at|stop by,drop by=visit|come to visit,pay a visit to,go to see=visit|get exercise,do exercise=exercise|pull over=stop|manage to get=get|scare,frighten=scare|frighten=scare|yell,scream=shout|shout=yell|let=allow|carry on,go on,continue=keep|taste=be|put on=wear|book=reserve|cook,prepare=make|speak to=talk to|fall over=fall|come=arrive|occur=happen|take place=happen|be fond of=like|amend=change|tug=pull|receive=get|mend=repair|go missing=disappear|weigh more than=be heavier than|disagree=do not agree|lift=raise|do the cooking=cook|do the cleaning=clean|do the shopping=shop|make deliveries=deliver|have respect for=respect|tell a lie=lie|prevent=avoid|reach=arrive at",
  SYN_A="out of nowhere,from nowhere=out of the blue|glad,joyful,cheerful=happy|upset,unhappy=sad|mad,furious,annoyed=angry|ill,unwell=sick|large,huge=big|little,tiny=small|brand new=new|filthy=dirty|pretty,lovely,gorgeous=beautiful|lovely=nice|quick,quickly,rapidly=fast|close to,by=near|beside,by=next to|underneath,below,beneath=under|final=last|outdoors=outside|simple=easy|hard,tough,tricky=difficult|dull=boring|amusing=funny|tasty,yummy=delicious|pricey,costly=expensive|incorrect=wrong|shortly=soon|perhaps=maybe|free=available|timid=shy|silent=quiet|packed,full=crowded|exhausted,worn out=tired|hot=spicy|sugary=sweet|starving=hungry|inexpensive=cheap|broad=wide|comfy=comfortable|handy,helpful=useful|weird,odd=strange|certain,positive=sure|well known=famous|thrilling=exciting|sleeping=asleep|recently=lately|sincere=honest|courteous,well mannered=polite|impolite=rude|envious=jealous|smart,bright,intelligent=clever|self confident=confident|nice,friendly=kind|close by,near here,around here=nearby|a number of,quite a few=several|slim,skinny=thin|baggy,wobbly=loose|noisy=loud|soaked=wet|anxious=nervous|courageous=brave|entire=whole|thankful=grateful|unsafe=dangerous|really,extremely=very|right now,at the moment=now|right here,around,in=here|info=information|nope=no|yeah,yep=yes|gorgeous,pretty=beautiful|would like=want|would like=wants|do you mind=would you mind|how about we,why do not we=let us|is it ok if i,is it okay if i,may i,could i=can i|can i,could i=may i|would you be able to,can you=could you|would you mind telling me=could you tell me|each other,with each other=together|due to=because of|owing to=because of|almost nobody=almost noone|hardly anyone,hardly anybody=almost noone|monthly=every month|weekly=every week|daily=every day|during the=in the|within=in|at once=immediately|straight away=right away|because of this=so|a couple of=two|cute=beautiful|dangerous=not safe|dirty=not clean|everything=it all|to the south=south|to the north=north|considering=thinking about|one=this|recently=these days|deserted=empty|elderly=old|peaceful,calm=quiet|less expensive=cheaper|narrower=more narrow|more narrow=narrower|nowadays=today|greatly=a lot|a little help,a hand=some help|out there=outside|on foot=walking|in tears=crying|at home=in|half seven=half past seven|half six=half past six|half eight=half past eight|a quarter past=fifteen past|would you=will you|could you=can you|lots of=many|overnight=during the night";
let SYN=null;
function synSetup(){
  SYN=new Map();const put=(a,b)=>{if(a!==b)(SYN.get(a)||SYN.set(a,new Set()).get(a)).add(b);},each=(l,f)=>l.split("|").forEach(x=>{const [a,b]=x.split("=");a.split(",").forEach(y=>f(y,b));}),
    many=w=>w.replace(/(\w+)$/,x=>irregularNoun[x]||(/[^aeiou]y$/.test(x)?x.slice(0,-1)+"ies":/(s|sh|ch|x)$/.test(x)?x+"es":/shelf|leaf|thief/.test(x)?x.replace(/f$/,"ves"):x+"s"));
  each(SYN_N,(a,b)=>{put(a,b);put(many(a),many(b));put(a+"'s",b+"'s");});each(SYN_A,put);
  each(SYN_V,(a,b)=>{const [x,...p]=a.split(" "),[y,...q]=b.split(" ");for(const t of ["base","s","past","pp","ing"])for(const v of verbForms(x)[t]||[])for(const w of verbForms(y)[t]||[])put([v,...p].join(" "),[w,...q].join(" "));});
}
const DROP="over there|located|in color|possibly|so far|just|any|some|little|please|actually|really|at all|entire|seem to|ever|two|over here".split("|");
function synonyms(u,opts){                      // troca pelo que a frase aceita usa
  if(!SYN)synSetup();let k=` ${u.join(" ")} `;const has=x=>opts.some(o=>` ${o.k} `.includes(` ${x} `)),out=[];
  for(let n=5;n>0;n--)for(let i=0;i+n<=u.length;i++){const a=u.slice(i,i+n).join(" "),T=SYN.get(a);if(!T||has(a))continue;
    const f=VERB[u[i]];if(f&&f.every(x=>x.t==="pp")&&!/^(have|has|had|is|are|was|were|be|been|being|get|got|not|never|just|already|ever|always|i|you|he|she|we|they|it)$/.test(u[i-1]||""))continue;   // "it begun" está errado, e o sinônimo não conserta
    for(const b of T)if(has(b)){k=k.replace(` ${a} `,` ${b} `);break;}}
  if(k!==` ${u.join(" ")} `)out.push(k.trim().split(" "));
  return out;
}
/* A mesma ideia com outra montagem. Devolve outras formas da resposta do aluno, e só vale se uma delas for uma resposta aceita. */
const PAST=b=>Object.keys(VERB).find(w=>VERB[w].some(f=>f.b===b&&f.t==="past")),SOONER=set("because although if when while so");
function others(all,opts){
  if(!eqRules)eqSetup();
  // na fala, "got delayed" vale por "was delayed"
  const g=all[0].findIndex((w,k,l)=>/^(got|gets|get)$/.test(w)&&l[k+1]!=="born"&&VERB[l[k+1]]?.some(f=>f.t==="pp"));if(g>0)all=[...all,...["is","are","was","were"].map(b=>all[0].map((w,k)=>k===g?b:w))];
  const more=synonyms(all[0],opts);if(g>0)["was","were"].forEach(b=>more.push(...synonyms(all[0].map((w,k)=>k===g?b:w),opts)));more.push(...synonyms(all.find(v=>/ has /.test(` ${v.join(" ")} `))||all[0],opts));all=[...all,...more.flatMap(variants)];
  const res=[...more.flatMap(variants)],seen=new Set();
  for(const v of [all[0],...more])res.push(...rebuilt(all,v,opts));
  const small=res.concat(all).flatMap(v=>{const k=` ${v.join(" ")} `;return DROP.filter(d=>k.includes(` ${d} `)&&!opts.some(o=>` ${o.k} `.includes(` ${d} `))).map(d=>k.replace(` ${d} `," ").trim().split(" "));});
  return res.concat(small).filter(v=>{const k=v.join(" ");return !seen.has(k)&&seen.add(k);}).slice(0,160);
}
const HUMAN=/^(man|men|woman|women|boy|boys|girl|girls|child|children|kid|kids|person|people|friend|friends|student|students|teacher|teachers|doctor|doctors|nurse|driver|neighbor|neighbors|brother|sister|cousin|uncle|aunt|singer|actor|author|artist|waiter|guest|customer|coach|boss|thief|tourist|guide|passenger|patient|baby|player|worker|reporter|director|plumber|owner)$/;
const POSSN={mine:"my",yours:"your",his:"his",hers:"her",ours:"our",theirs:"their"};
function rebuilt(all,u,opts){
  const out=[],us=" "+u.join(" ")+" ",ks=opts.map(o=>` ${o.k} `),put=l=>{if(l.length>2)out.push(l);};
  // "turn the TV on" no começo da frase: a palavrinha volta para o verbo antes de trocar as partes de lugar
  const p=bothWays(particle(u));if(p!==u)variants(p).forEach(put);
  for(let i=0;i<u.length-2;i++){const P=PAIR[baseOf(u[i])];if(P&&VERB[u[i]])for(let j=i+2;j<Math.min(u.length,i+6);j++)if(P.includes(u[j])){const v=[...u.slice(0,i+1),u[j],...u.slice(i+1,j),...u.slice(j+1)];put(v);variants(v).forEach(put);}}
  // "the chair that is between the windows" = "the chair between the windows"
  {const m=us.match(/ (\w+) (that|who) (?:is|are|was|were) (?=(\w+) )/);if(m&&(m[2]==="that"||HUMAN.test(m[1]))&&(PREP.has(m[3])||/ing$/.test(m[3])))put(us.replace(m[0],` ${m[1]} `).trim().split(" "));}
  // "he called while I was sleeping" = "I was sleeping when he called"
  for(const v of [...all,...(p!==u?variants(p):[])]){const i=v.indexOf("while"),b=v.slice(i+1);if(i>1&&b.some((w,k)=>/^(was|were)$/.test(w)&&/ing$/.test(b[k+1]||""))){put([...b,"when",...v.slice(0,i)]);put(["when",...v.slice(0,i),...b]);}}
  // a pessoa ou a coisa e o pronome trocam de parte: "the car runs well although it is old" = "although the car is old, it runs well"
  for(const v of all){
    if(!SOONER.has(v[0]))continue;const m=v.slice(1).join(" ").match(/^(it|he|she|they) (.+?) ((?:the|my|your|his|her|our|their|this|that) (?:\w+ )?\w+) ((?:is|are|was|were|has|have|had|can|will|did|does|do|\w+s|\w+ed)\b.*)$/);
    if(m)put([v[0],...`${m[3]} ${m[2]} ${m[1]} ${m[4]}`.split(" ")]);
    // o nome pode ser o objeto da outra parte: "although it was expensive, he bought the suit"
    const o=v.slice(1).join(" ").match(/^(it|he|she|they) (.+)$/);
    if(o)for(const n of o[2].matchAll(/\b(?:the|my|your|his|her|our|their|this|that) (?:\w+ )?\w+/g))for(const np of [n[0],n[0].split(" ").slice(0,2).join(" ")])put([v[0],...`${np} ${o[2].slice(0,n.index)}${{it:"it",he:"him",she:"her",they:"them"}[o[1]]}${o[2].slice(n.index+np.length)}`.trim().split(" ")]);
  }
  // sem data, "I have lost" e "I lost" dizem o mesmo que o português "perdi". O contrário não vale: onde o curso pede have, ele conta
  const hs=all.map(v=>` ${v.join(" ")} `).find(k=>/ (have|has) /.test(k));
  if(hs&&!ks.some(k=>/ (have|has) (not |never |just |already |always |ever |i |you |he |she |we |they )?\w+(ed|en|wn|ne|t|de|ld|nd|en|un|um|id|ad|ood|ung|uck|ome) /.test(k))&&!/ (yesterday|ago|last|since|for|yet|ever|always|how long|when) /.test(us))for(const v of all){
    const i=v.findIndex(w=>w==="have"||w==="has"),inv=/^(i|you|he|she|we|they|it)$/.test(v[i+1]||"")&&(i===0||/^(what|who|where|why|how|which|much|many|\w+s?)$/.test(v[i-1]))&&!/^(i|you|he|she|we|they|it)$/.test(v[i-1]||""),j=[1,2,3].map(n=>i+n).find(k=>v[k]==="been"||VERB[v[k]]?.some(f=>f.t==="pp"));
    if(i<0||!j||v[j]==="got"||v.some((w,k,l)=>(k<i||k>j&&(/^(was|were|did|had)$/.test(w)||/^(i|you|he|she|it|we|they|who|that)$/.test(l[k-1])))&&(/^(was|were|did|had)$/.test(w)||VERB[w]?.some(f=>f.t==="past")&&!VERB[w].some(f=>f.t==="base")&&!/^(is|are|am|be|been|the|a)$/.test(l[k-1]||""))))continue;   // com outro passado na frase, o have está errado mesmo
    const mid=v.slice(i+1,j),b=v[j]==="been"?"be":VERB[v[j]].find(f=>f.t==="pp").b,no=mid.includes("not");
    if(!mid.every(w=>/^(not|never|just|already|i|you|he|she|we|they|it)$/.test(w)))continue;
    if(b==="be"&&VERB[v[j+1]]?.some(f=>f.t==="pp"))["was","were"].forEach(x=>put([...v.slice(0,i),x,...mid,...v.slice(j+1)]));
    else if(b!=="be"&&(inv||no))put([...v.slice(0,i),"did",...mid,b,...v.slice(j+1)]);
    else if(b!=="be"&&PAST(b))put([...v.slice(0,i),...mid.filter(w=>w!=="just"),PAST(b),...v.slice(j+1)]);
  }
  const say=(re,f)=>{const m=us.trim().match(re);if(m)[].concat(f(m)).forEach(x=>x&&put(x.trim().split(/ +/)));},A1="((?:very )?\\w+)",cut=(x,f)=>{const w=x.split(" ");for(let i=1;i<=w.length;i++)f(w.slice(0,i).join(" "),w.slice(i).join(" "));};
  // "this is a short month" = "this month is short" = "this month is a short one"
  say(new RegExp(`^(this|that|it) (is|was) an? ${A1} (\\w+)$`),m=>[`${m[1]} ${m[4]} ${m[2]} ${m[3]}`,`the ${m[4]} ${m[2]} ${m[3]}`,`this ${m[2]} a ${m[3]} ${m[4]}`]);
  say(new RegExp(`^(these|those|they) (are|were) ${A1} (\\w+)$`),m=>[`${m[1]} ${m[4]} ${m[2]} ${m[3]}`,`the ${m[4]} ${m[2]} ${m[3]}`]);
  say(new RegExp(`^(this|that) (is|was) not an? ${A1} (\\w+)$`),m=>`${m[1]} ${m[4]} ${m[2]} not ${m[3]}`);say(new RegExp(`^(this|that) (is|was) not ${A1} (cheese|coffee|tea|water|milk|juice|bread|meat|rice|food|music|furniture|news|advice|information|luck|wood|glue|flour|butter|soup)$`),m=>`${m[1]} ${m[4]} ${m[2]} not ${m[3]}`);
  say(new RegExp(`^(is|was) (it|this|that) an? ${A1} (\\w+)$`),m=>["the","this","that"].map(d=>`${m[1]} ${d} ${m[4]} ${m[3]}`));
  say(/^(.+) an? ((?:very )?\w+) one$/,m=>`${m[1]} ${m[2]}`);
  say(/^(this|that|these|those) one (.+)$/,m=>`${m[1]} ${m[2]}`);
  // "that book is not mine" = "that is not my book"; "is that computer yours" = "is that your computer"
  say(/^(this|that|these|those) (\w+) (is|are) (not )?(mine|yours|his|hers|ours|theirs)$/,m=>`${m[1]} ${m[3]} ${m[4]||""}${POSSN[m[5]]} ${m[2]}`);
  say(/^(is|are) (this|that|these|those) (\w+) (mine|yours|his|hers|ours|theirs)$/,m=>`${m[1]} ${m[2]} ${POSSN[m[4]]} ${m[3]}`);
  say(/^(.*(?:is|are|was|were)(?: he| she| it)?) an? (\w+) of (mine|yours|his|hers|ours|theirs)$/,m=>`${m[1]} ${POSSN[m[3]]} ${m[2]}`);
  // "the girl who is sick" = "the sick girl"
  {const m=us.match(/ (the|a|an) (\w+) (who|that) (?:is|are|was|were) (\w+) /);if(m&&(m[3]==="that"||HUMAN.test(m[2])))put(us.replace(m[0],` ${m[1]} ${m[4]} ${m[2]} `).trim().split(" "));}
  // "the hospital has two doors" = "there are two doors in the hospital"
  say(/^there (is|are|was|were) (.+) (?:in|at|to|on) ((?:the|my|our|this|that|your|his|her) \w+)$/,m=>`${m[3]} ${/^(is|are)$/.test(m[1])?"has":"had"} ${m[2]}`);
  say(/^((?:the|my|our|this|that|your|his|her) \w+) (has|had) (.+)$/,m=>(m[2]==="has"?["is","are"]:["was","were"]).map(b=>`there ${b} ${m[3]} in ${m[1]}`));
  say(/^do(?:es)? ((?:the|my|our|this|that|your|his|her) \w+) have (.+?)(?: in it)?$/,m=>["is","are"].map(b=>`${b} there ${m[2]} in ${m[1]}`));
  // "the leg of the table", "the table's leg" = "the table leg"
  for(const re of [/ the (\w+) (?:of|in|on) the (\w+) /])if(re.test(us))put(us.replace(re," the $2 $1 ").trim().split(" "));
  if(/ the \w+'s \w+ /.test(us))put(us.replace(/ the (\w+)'s (\w+) /," the $1 $2 ").trim().split(" "));
  // quem faz e quem recebe: "the dog was scared by the noise" = "the noise scared the dog"; "they changed the law" = "the law was changed"
  say(/^(.+?) (is|are|was|were) (\w+) (up |down |away |out |off )?by (.+)$/,m=>{const v=VERB[m[3]]?.find(f=>f.t==="pp");if(!v)return [];return (/^w/.test(m[2])?[PAST(v.b)]:[v.b,...Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===v.b&&f.t==="s"))]).map(x=>`${m[5]} ${x} ${m[4]||""}${m[1]}`);});
  say(/^(?:they|someone|somebody|people) (\w+) (.+)$/,m=>{const v=(VERB[m[1]]||[]).find(f=>/^(past|base)$/.test(f.t)),l=[];if(v){const pp=Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===v.b&&f.t==="pp"));cut(m[2],(a,b)=>pp.forEach(q=>(v.t==="past"?["was","were"]:["is","are"]).forEach(x=>l.push(`${a} ${x} ${q} ${b}`))));}return l;});
  say(/^they did not (\w+) (.+)$/,m=>{const l=[];Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===m[1]&&f.t==="pp")).forEach(q=>cut(m[2],(a,b)=>["was","were"].forEach(x=>l.push(`${a} ${x} not ${q} ${b}`))));return l;});
  say(/^(where|when|how|why) do they (\w+) (.+)$/,m=>{const l=[];Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===m[2]&&f.t==="pp")).forEach(q=>cut(m[3],(a,b)=>["is","are"].forEach(x=>l.push(`${m[1]} ${x} ${a} ${q} ${b}`))));return l;});
  say(/^(.+?) (was|were) (\w+)( .+)?$/,m=>{const v=VERB[m[3]]?.find(f=>f.t==="pp");return v&&PAST(v.b)?["they","someone"].map(z=>`${z} ${PAST(v.b)} ${({he:"him",she:"her",they:"them",we:"us",i:"me"})[m[1]]||m[1]}${m[4]||""}`):[];});
  say(/^(?:we|they|you) (have|had) (.+) (in the \w+)$/,m=>(m[1]==="have"?["is","are"]:["was","were"]).map(b=>`there ${b} ${m[2]} ${m[3]}`));
  say(/^do they (\w+) (.+)$/,m=>{const l=[];Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===m[1]&&f.t==="pp")).forEach(q=>cut(m[2],(a,b)=>["is","are"].forEach(x=>l.push(`${x} ${a} ${q} ${b}`))));return l;});
  // nos Estados Unidos, "did you ever go" vale por "have you ever gone"
  say(/^did (i|you|he|she|we|they) ever (\w+) (.+)$/,m=>Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===m[2]&&f.t==="pp")).map(q=>`${/^(he|she)$/.test(m[1])?"has":"have"} ${m[1]} ever ${q} ${m[3]}`));
  // "she is refusing to go" = "she refuses to go"
  say(/^(i|you|he|she|we|they|it|\w+ \w+) (am|is|are) (always )?(\w+ing) (.+)$/,m=>{const v=VERB[m[4]]?.find(f=>f.t==="ing"),b=v&&v.b;return !b||!m[3]&&!/^(refuse|hope|expect|give|plan|feel|consider|be|wait)$/.test(b)?[]:`${m[1]} ${m[3]||""}${m[2]==="is"?Object.keys(VERB).find(w=>VERB[w].some(f=>f.b===b&&f.t==="s")):b} ${m[5]}`;});
  if(/ (is|are) being \w+ /.test(us))put(us.replace(/ (is|are) being /," $1 ").trim().split(" "));
  // "I saw her cross the street" = "I saw her crossing the street"
  {const m=us.match(/ (see|saw|seen|hear|heard|watched|noticed) ((?:the |my |your |his |her |a )?\w+) (\w+) /),v=m&&VERB[m[3]]?.find(f=>f.t==="base");if(v){const g=Object.keys(VERB).find(w=>VERB[w].some(f=>f.b===v.b&&f.t==="ing"));if(g)put(us.replace(m[0],` ${m[1]} ${m[2]} ${g} `).trim().split(" "));}}
  // "gave a book to me" = "gave me a book"
  for(const re of [/ (give|gives|gave|given|send|sends|sent|show|shows|showed|lend|lent|sell|sold|bring|brought|offer|offered|teach|taught|write|wrote) (.+?) to (me|you|him|her|us|them|(?:the|my|your|his|her|our|their) \w+) /,/ (buy|buys|bought|make|makes|made|cook|cooked|get|got) (.+?) for (me|you|him|her|us|them|(?:the|my|your|his|her|our|their) \w+) /]){const m=us.match(re);if(m)put(us.replace(m[0],` ${m[1]} ${m[3]} ${m[2]} `).trim().split(" "));}
  // "how come you are late" = "why are you late"
  say(/^how come (.+?) (is|are|was|were|can) (.+)$/,m=>`why ${m[2]} ${m[1]} ${m[3]}`);
  say(/^(he|she|it|i|you|we|they) (?:do|does) not ever (\w+)( .+)?$/,m=>Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===m[2]&&/^(s|base)$/.test(f.t))).map(w=>`${m[1]} never ${w}${m[3]||""}`));
  // "the stolen statue" = "the statue that was stolen"
  {const m=us.match(/ the (\w+) (\w+) /);if(m)for(const k of ks){const q=k.match(new RegExp(` the ${m[2]} (?:that|who|which) (?:is|are|was|were) ${m[1]} (?!yesterday |by |last |in )`));if(q){put(us.replace(m[0],q[0]).trim().split(" "));break;}}}
  // "this bird has a broken wing" = "this bird's wing is broken"
  const OWN={i:"my",you:"your",he:"his",she:"her",we:"our",they:"their",it:"its"},HAS={my:"i have",your:"you have",his:"he has",her:"she has",our:"we have",their:"they have"},NOT={my:"i do",your:"you do",his:"he does",her:"she does",our:"we do",their:"they do"};
  say(/^(.+?) (?:has|have|(?:do|does) (not) have) (an? )?((?:very )?\w+) (\w+)$/,m=>["is","are"].map(b=>`${OWN[m[1]]||m[1]+"'s"} ${m[5]} ${b} ${m[2]||""} ${m[4]}`));
  say(/^(?:(my|your|his|her|our|their)|(.+)'s) (\w+) (?:is|are) (not )?((?:very )?\w+)$/,m=>["","a "].map(a=>m[4]?`${m[1]?NOT[m[1]]:m[2]+" does"} not have ${a}${m[5]} ${m[3]}`:`${m[1]?HAS[m[1]]:m[2]+" has"} ${a}${m[5]} ${m[3]}`));
  // "the tool is my uncle's" = "the tool belongs to my uncle"
  say(/^(.+) (is|are) (.+)'s$/,m=>`${m[1]} ${m[2]==="is"?"belongs":"belong"} to ${m[3]}`);say(/^(.+) (belongs|belong) to (.+)$/,m=>`${m[1]} ${m[2]==="belongs"?"is":"are"} ${m[3]}'s`);
  // a clínica "que eu trabalho" com a preposição no lugar: "the clinic my cousin works at" = "the clinic where my cousin works"
  {const m=us.match(/^( .*?(?:the|a) \w+) (?:that |which )?((?:i|you|he|she|we|they|(?:my|your|his|her|our|their) \w+) \w+) (?:at|in) /);if(m)put(us.replace(m[0],`${m[1]} where ${m[2]} `).trim().split(" "));}
  say(/^it is (not )?(.+) (today|tomorrow)$/,m=>`${m[3]} is ${m[1]||""}${m[2]}`);
  say(/^how many (\w+) (?:does|do) (.+) have$/,m=>[`how many ${m[1]} are in ${m[2]}`,`how many ${m[1]} are there in ${m[2]}`]);
  // "a famous author wrote the book" = "the book was written by a famous author"
  for(let i=1;i<Math.min(6,u.length-1);i++){const v=VERB[u[i]]?.find(f=>f.t==="past"||f.t==="base"||f.t==="s");if(v&&ks.some(k=>k.includes(" by ")))for(const q of Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===v.b&&f.t==="pp")))for(const x of v.t==="past"?["was","were"]:["is","are"])put([...u.slice(i+1),x,q,"by",...u.slice(0,i)]);}
  // plano com data: "we are leaving later" = "we are going to leave later"
  {const m=us.match(/ (am|is|are) (not )?(\w+ing) /),v=m&&VERB[m[3]]?.find(f=>f.t==="ing");if(v&&/ (later|soon|tomorrow|tonight|next|this (weekend|week|month|year|summer|winter|afternoon|evening)) /.test(us))put(us.replace(m[0],` ${m[1]} ${m[2]||""}going to ${v.b} `).trim().split(" "));}
  // “na viagem” pode ser "on the trip" ou "on his trip", quando a pessoa já está na frase
  for(const [d,re] of [["his",/ (he|brother|father|grandfather|uncle|son|husband|boy|man|nephew) /],["her",/ (she|sister|mother|grandmother|aunt|daughter|wife|girl|woman|niece) /],["their",/ (they|parents|kids|children|neighbors|friends) /],["my",/ (i|me) /]])if(us.includes(` ${d} `)&&re.test(us)&&!ks.some(k=>k.includes(` ${d} `)))put(us.replace(` ${d} `," the ").trim().split(" "));
  // quando: no começo, no meio ou no fim
  {const m=us.match(/ (every (?:morning|afternoon|evening|night|day|week|month|year|summer|winter|\w+day)|tomorrow (?:morning|night|afternoon|evening)|yesterday (?:morning|afternoon)|after (?:school|work|lunch|dinner|class|breakfast)|before (?:school|work|lunch|dinner|class|breakfast)|at night|for me) /);if(m&&m.index+m[0].length<us.length)put((us.replace(m[0]," ").trim()+" "+m[1]).split(" "));}
  // costume no passado: "we would play" = "we used to play", menos com estado (live, be, know)
  {const m=us.match(/ would (\w+) /);if(m&&!STATE.has(m[1])&&!/^(live|be|not|you|like|feel)$/.test(m[1])&&ks.some(k=>/ used to /.test(k)))put(us.replace(" would "," used to ").trim().split(" "));}
  // "the name of the director" = "the director's name"
  const g=us.match(/ the (\w+) of the ((?:\w+ )?\w+) /),h=us.match(/ the ((?:\w+ )?\w+)'s (\w+) /);
  if(g)put(us.replace(g[0],` the ${g[2]}'s ${g[1]} `).trim().split(" "));
  if(h)put(us.replace(h[0],` the ${h[2]} of the ${h[1]} `).trim().split(" "));
  // put e shut são iguais no presente e no passado: a troca olha o tempo da frase aceita
  for(const [re,a,b] of [[/ put off /,"postpone","postponed"],[/ shut /,"close","closed"]])if(re.test(us))for(const x of [a,b])if(ks.some(k=>k.includes(` ${x} `)))all.forEach(v=>put((" "+v.join(" ")+" ").replace(re,` ${x} `).trim().split(" ")));
  return out;
}

/* ---------- 3. Alinhar palavra por palavra ---------- */
const memo=new Map();
function cost(a,b){
  if(a===b)return 0;
  const k=a+"|"+b;let c=memo.get(k);
  if(c===undefined){if(memo.size>2e5)memo.clear();memo.set(k,c=rawCost(a,b));}
  return c;
}
function rawCost(a,b){
  if(shared(a,b)||irregularNoun[a]===b||UNCOUNT[a]===b)return .45;
  if(a+"s"===b||a===b+"s"||a+"'s"===b||a===b+"'s"||a+"er"===b)return .45;
  if(close(a,b))return .5;
  if((a==="what"&&REL.has(b))||(REL.has(a)&&REL.has(b)))return .5;
  if(same(a,b,BE,ART,MODAL,AUX,PRON,POSS)||(PRON.has(a)&&POSS.has(b))||same(a,b,PREP))return .6;
  if(/^(then|that)$/.test(a)&&b==="than")return .5;
  if(CONFUSE[baseOf(a)+"|"+baseOf(b)])return .6;
  const f=w=>BE.has(w)||ART.has(w)||PREP.has(w)||MODAL.has(w)||AUX.has(w)||PRON.has(w)||REL.has(w)||w==="not";
  return f(a)!==f(b)?1.7:1.2;
}
function align(u,t){
  const n=u.length,m=t.length,D=Array.from({length:n+1},()=>new Float64Array(m+1)),G=.9;
  for(let i=1;i<=n;i++)D[i][0]=i*G;for(let j=1;j<=m;j++)D[0][j]=j*G;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j-1]+cost(u[i-1],t[j-1]),D[i-1][j]+G,D[i][j-1]+G);
  const e=[];let i=n,j=m;const eq=(x,y)=>Math.abs(x-y)<1e-9;
  while(i||j){
    if(i&&j&&eq(D[i][j],D[i-1][j-1]+cost(u[i-1],t[j-1]))){if(u[i-1]!==t[j-1])e.unshift({k:"sub",a:u[i-1],b:t[j-1],i:i-1,j:j-1});i--;j--;}
    else if(i&&eq(D[i][j],D[i-1][j]+G)){i--;e.unshift({k:"extra",a:u[i],b:"",i,j});}
    else{j--;e.unshift({k:"miss",a:"",b:t[j],i,j});}
  }
  return {d:D[n][m],e};
}

/* ---------- 3b. Erro que existe na própria frase ----------
   Não compara com nada: procura combinações que o inglês não permite. É o que separa "está errado" de "não conheço esta forma".
   Devolve {i, p} (onde e de que tipo) ou null. */
const NOUNISH=set("cross rest cough work look call help need want visit answer change plan move walk talk repair rent leak drink sleep run swim hike dance smile laugh climb order request promise dream wish lock park fish water plant paint print design land taste mix slice snack fall ring love hope book pack cook fire light cover offer test snow rain ride drive sign turn stop start finish break record order hand clean dry open close empty warm cool free welcome train manage play study race smoke picture post spot sort deal file sale travel return trust fear damage cost cut hit put set let shut read hurt quit bet spread burst own like").add("like"),
  SHORT=set("tall big small old new short long cheap fast slow cold hot warm hard soft rich poor strong weak high low heavy easy happy early late dark wide deep thick thin young nice safe large bad good light"),
  NOM=set("i we they he she"),UNC=/^(money|time|water|food|furniture|luggage|baggage|traffic|noise|music|advice|information|bread|rice|salt|sugar|coffee|stress|homework|weather|news|lightning)$/,PLU=/^(people|children|men|women|tickets|keys|friends|tools|things|books|questions|times|years|days|hours|eggs|chairs|stores|cars|dogs|photos|pictures|tourists|birds)$/;
const FEEL=/^(happy|sad|angry|sick|ill|married|tired|hungry|thirsty|busy|afraid|wrong|alone|beautiful|expensive|difficult|boring|funny|delicious|empty|dirty)$/,WHO=/^(student|teacher|doctor|nurse|driver|singer|friend|boy|girl|man|woman|brother|sister|mother|father|son|daughter|uncle|aunt|cousin|wife|husband)$/;
function flaw(u,ask,raw=""){
  const f=(w,...k)=>VERB[w]?.some(x=>k.includes(x.t)),only=(w,...k)=>Boolean(VERB[w])&&VERB[w].every(x=>k.includes(x.t)),
    had=/'d\b/i.test(raw),n=u.length,AD=/^(not|always|never|also|just|still|really|already|probably|ever|usually|often|only|even|now|finally|almost)$/,
    aux=w=>AUX.has(w)||MODAL.has(w)||BE.has(w)||HAVE.has(w),comp=w=>/^(worse|better|less)$/.test(w)||/er$/.test(w)&&(SHORT.has(w.slice(0,-2))||SHORT.has(w.slice(0,-1))||SHORT.has(w.slice(0,-3))||SHORT.has(w.slice(0,-3)+"y")),
    N=/^(two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|many|several)$/,hit=(i,p)=>({i,p});
  if(!n||/ want is sleep$/.test(" "+u.join(" ")))return null;      // aqui *sleep* é “sono”: "All I want is sleep"
  {const k=u.findIndex((w,i)=>/^(have|has|had)$/.test(w)&&u[i+2]==="years"&&u[i+3]==="old");if(k>=0)return hit(k,"be");}
  // pergunta sem trocar a ordem
  if(ask){
    const w=/^(where|why|when|what|how|who)$/.test(u[0]),k=u[0]==="how"&&/^(long|often|much|many|far|old)$/.test(u[1]||"")?2:1;
    if(w&&!(u[1]==="come")&&NOM.has(u[k])||w&&/^(you|it)$/.test(u[k]||"")&&u[0]!=="who"||/^(where|why)$/.test(u[0])&&/^(the|this|that|my|your|his|her|our|their|these|those)$/.test(u[1]||""))return hit(0,"quest");
    if(!w&&!aux(u[0])&&BE.has(u[1])&&!/^(whereabouts|which|whose|whom|and|but|so|if|when|in|on|at|there|here)$/.test(u[0])&&!/[.!,;].*\w.*\?/.test(raw))return hit(0,"quest");
    if(u[0]==="you"&&(/^(sure|ready|okay|ok)$/.test(u[1]||"")||u[1]==="want"&&u[2]==="to"))return null;   // “You sure?” e “Want to…?” são fala comum
    if((NOM.has(u[0])||/^(you|it|the|this|that|my|your|his|her|our|their)$/.test(u[0]))&&!u.some((x,i)=>i>2&&/^(who|what|where|when|why|how)$/.test(u[i-1])&&aux(x))&&!/[.!,;].*\w.*\?/.test(raw))return hit(0,"quest");
  }else if((/^(is|was|were|has|does|did)$/.test(u[0])||/, (will|is|was|has|can) (?!you|i|he|she|we|they|it)/i.test(raw))&&!/\?/.test(raw))return hit(0,"pron");
  if(ask&&/^(which|what|where|who|when)$/.test(u[0])&&n>2&&!u.some(z=>VERB[z]||aux(z)))return hit(0,"be");
  if(ask&&/^(is|are|was|were)$/.test(u[0]))for(const k of [2,3])if(only(u[k]||"","past")&&!u.slice(1,k).some(z=>/^(who|that|which|you|he|she|it|they|we)$/.test(z)))return hit(k,"passive");
  for(let i=0;i<n;i++){
    const w=u[i],p=u[i-1]||"",x=u[i+1]||"";if(x==="need"&&u[i+2]==="not"||w==="need"&&x==="not"||p==="need"&&w==="not")continue;let j=i+1;while(AD.test(u[j]||""))j++;const v=u[j]||"";
    if(IRREG[w]&&!VERB[w]&&!/^(seed|lighted|singed)$/.test(w))return hit(i,"tense");
    if(/^(furnitures|advices|informations|luggages|baggages|traffics|musics|homeworks|childs|childrens|peoples|mans|womans|mens|womens|foots|tooths|leafs|knifes|shelfs|wifes|thiefs|sheeps|fishs|hisself|theirselves|badder|gooder|worser|bestest)$/.test(w))return hit(i,"plur");
    if(MODAL.has(w)&&!(w==="can"&&ART.has(p))){
      if(v==="to")return hit(j,"modal");
      if(v==="of"&&w!=="can"&&w!=="may"&&w!=="might")return hit(j,"shouldhave");
      if(!(w==="would"&&had)&&(only(v,"ing")||only(v,"s")||only(v,"past")||only(v,"pp")||only(v,"past","pp")&&v!=="found"&&v!=="left"||/^(am|is|are|was|were|been|being|has|had|does|did|can|will|would|should|could)$/.test(v)))return hit(j,"modal");
      if((NOM.has(v)||v==="you")&&(only(u[j+1]||"","past","pp")||only(u[j+1]||"","past")||only(u[j+1]||"","s")||only(u[j+1]||"","ing")||u[j+1]==="to"))return hit(j+1,"modal");
    }
    if(AUX.has(w)&&(x==="not"&&(only(u[j]||"","past","pp")||only(v,"past")||only(v,"s")||only(v,"ing")||only(v,"pp")||/^(am|is|are|was|were|can|will|would|should|could|must|has|had)$/.test(v))))return hit(j,"did");
    if(AUX.has(w)&&(i===0||/^(where|why|when|what|who|how|long|often|time|and|but|much|many)$/.test(p)))for(let k=i+1;k<Math.min(n,i+6);k++){if(/^(who|that|which|and|but|because|if)$/.test(u[k]))break;if(/^(is|are|was|were|am|has|had)$/.test(u[k]))return hit(k,"did");if(MODAL.has(u[k]))return hit(k,"quest");if(VERB[u[k]]&&!DET.has(u[k-1])){if(only(u[k],"past","pp")||only(u[k],"past")||only(u[k],"s")||only(u[k],"pp"))return hit(k,"did");break;}}
    if(/^(have|has)$/.test(w)||w==="had"){
      const k=(NOM.has(v)||v==="you"||v==="it")&&(i===0||/^(where|why|what|how|long|often|many|much)$/.test(p))?(()=>{let k=j+1;while(AD.test(u[k]||""))k++;return k;})():j,y=u[k]||"";
      if((only(y,"base")||only(y,"past")||only(y,"ing")&&y!=="building"&&(k>j||x==="not")||only(y,"s")&&k>j)&&!NOUNISH.has(y)&&p!=="to")return hit(k,"perf");
      if(/^(hungry|thirsty|afraid|sure|scared|jealous|sleepy|tired|hunger|wrong|careful|proud|lucky|ready)$/.test(/^(so|very|too)$/.test(v)?u[j+1]||"":v))return hit(i,"be");
      if(f(y,"pp")&&w!=="had"&&!MODAL.has(p)&&!(p==="not"&&MODAL.has(u[i-2]||""))&&/ (yesterday|ago|last (week|night|month|year))( |$)/.test(" "+u.slice(k,k+7).join(" "))&&!/ (since|who|that|which|when|because|if|says?|said) /.test(" "+u.slice(k,k+7).join(" ")+" "))return hit(i,"perf");
    }
    if(/^(am|is|are|was|were)$/.test(w)){
      if((only(v,"base")||only(v,"past")||only(v,"base","past"))&&!NOUNISH.has(v)&&v!=="last"&&p!=="what"&&!/^(what|who|where|how)$/.test(u[0]))return hit(j,"be");
      if(/^(is|are|am)$/.test(v)||/^(do|does|did|can|will)$/.test(v))return hit(j,"be");
    }
    // quem faz a ação e o verbo
    const free=!aux(p)&&!(p==="not"&&aux(u[i-2]||""))&&!/^(let|make|made|makes|help|helped|see|saw|hear|heard|watch|watched|and|or|let's)$/.test(p);
    if(/^(he|she)$/.test(w)||w==="it"&&(i===0||/^(if|when|because|but|while|and|before|after)$/.test(p))){
      if(free&&(only(v,"base")&&!(v==="like"&&w==="it")||/^(do|have)$/.test(v)||/^(are|am)$/.test(v)))return hit(j,"s3");
      if(v==="were"&&!u.slice(0,i).some(z=>/^(if|wish(es)?)$/.test(z)))return hit(j,"be");
      if(p===""||free)if(v==="not"&&VERB[u[j+1]])return hit(j,"neg");
    }
    if(/^(i|we|they)$/.test(w)&&free||w==="you"&&i===0){
      if(only(v,"s")&&v!=="needs"||/^(is|has|does)$/.test(v)||v==="was"&&w!=="i"||v==="am"&&w!=="i"||v==="are"&&w==="i"||v==="were"&&w==="i"&&!u.slice(0,i).some(z=>/^(if|wish(es)?)$/.test(z)))return hit(j,"s3");
    }
    if((NOM.has(w)||w==="you"&&i===0)&&/^(not|no)$/.test(x)&&free&&(VERB[u[i+2]]||aux(u[i+2]||"")))return hit(i+1,"neg");
    if(/^(people|children|men|women)$/.test(w)&&/^(is|was|has|does)$/.test(v)&&u[i-2]!=="of")return hit(j,"be");
    if(w==="not"&&/^(am|is|are|was|were|can|will|would|should|could|do|does|did|has)$/.test(x)&&!/^(or|if|why|do|did|does|know)$/.test(p)&&!MODAL.has(p))return hit(i,"neg");
    if(w==="not"&&!aux(p)&&!NOM.has(p)&&p!=="you"&&!/^(why|to|better|or|if|but|and|please|just|still|also|it|he|she|let's|probably|really)$/.test(p)&&i>0&&(only(x,"past")||only(x,"past","pp")&&x!=="found"))return hit(i,"neg");
    if(/^(not|never)$/.test(w)){for(let k=i+1;k<Math.min(n,i+6);k++){if(/^(because|but|and|if|when|that|who|so)$/.test(u[k]))break;if(/^(nothing|nobody|noone|none|nowhere)$/.test(u[k])||w==="not"&&u[k]==="never"&&k===i+1&&false)return hit(k,"neg");}}
    if(/^(nobody|nothing)$/.test(w)&&u[i+2]==="not"&&aux(x))return hit(i+2,"neg");
    if(w==="have"&&/^(every|each)$/.test(u[i-2]||"")&&!u.slice(0,i-2).some(aux))return hit(i,"s3");
    if(/^(the|my|your|his|our|their|these|those)$/.test(u[i-2]||"")&&/^(has|is|was|does)$/.test(w)&&/[^su]s$/.test(p)&&KNOWN.has(p.slice(0,-1))&&!VERB[p]&&!VERB[u[i-3]]&&!/^(of|to|in|on|with|for|about|from|by|and|than|at|near|between)$/.test(u[i-3]||"")&&!aux(u[i-3]||""))return hit(i,w==="is"||w==="was"?"be":"s3");
    if(PAIR[baseOf(w)]?.includes(x)&&VERB[w]&&/^(me|him|it|them|us)$/.test(u[i+2]||"")&&!/^(in|up)$/.test(x)||baseOf(w)==="wake"&&x==="up"&&/^(me|him|them|us)$/.test(u[i+2]||""))return hit(i+2,"order");
    if(BE.has(p)&&SHORT.has(w)&&x==="one"&&!u[i+2])return hit(i,"art");
    // to + verbo
    if(w==="to"&&(only(x,"past","pp")&&x!=="left"||only(x,"past")||only(x,"s")&&/^(want|wants|wanted|need|needs|have|has|had|going|used|like|likes|decided)$/.test(p))&&!NOUNISH.has(baseOf(x)))return hit(i+1,"to");
    if(/^(want|wants|wanted|need|needs|decide|decided|decides|hope|hopes|hoped|promised)$/.test(w)&&only(x,"base")&&!NOUNISH.has(x))return hit(i+1,"to");
    if(/^(want|wants|wanted|decided|going)$/.test(w)&&x==="to"&&only(u[i+2]||"","ing"))return hit(i+2,"to");
    if(/^(let|make|makes|made)$/.test(w)&&/^(me|you|him|her|us|them)$/.test(x)&&u[i+2]==="to")return hit(i+2,"to");
    if(/^(before|after|without|by|for|of|about|from|at)$/.test(w)&&(only(x,"base")||only(x,"s"))&&!NOUNISH.has(baseOf(x))&&!AUX.has(x)&&!/^(who|that|which)$/.test(u[i-2]||""))return hit(i+1,"ing");
    if(/^(enjoy|enjoys|enjoyed|avoid|avoids|avoided|finish|finished|stopped)$/.test(w)&&x==="to"&&VERB[u[i+2]]&&w!=="stopped")return hit(i+1,"ing");
    if(w==="used"&&x==="to"&&NOM.has(p)&&(only(u[i+2]||"","past")||only(u[i+2]||"","past","pp")||only(u[i+2]||"","ing")||only(u[i+2]||"","s")))return hit(i+2,"usedto");
    if(w==="use"&&x==="to"&&!u.slice(0,i).some(z=>AUX.has(z)))return hit(i,"usedto");
    // artigo, plural e quantidade
    if(w==="a"&&(/^[aeiou]/.test(x)&&!/^(uni|use|usu|eu|one|once|ur)/.test(x)||/^honou?r/.test(x)))return hit(i,"art");
    if(w==="an"&&!/^([aeiou]|hour|honest|honou?r|heir|x$|mri)/.test(x||"a"))return hit(i,"art");
    if(/^(a|an|the|my|your|his|our|their)$/.test(w)&&/^(a|an|the|my|your|his|our|their)$/.test(x))return hit(i,"art");
    if(/^(a|an|every|each|this|that|another)$/.test(w)&&x!=="his"&&/[^su]s$/.test(x)&&KNOWN.has(x.slice(0,-1))&&!VERB[x]&&!/^(this|has|is|was|always|news|sometimes)$/.test(x))return hit(i,"plur");
    if(w==="many"&&UNC.test(x)||w==="much"&&PLU.test(x))return hit(i,"plur");
    if(N.test(w)&&KNOWN.has(x+"s")&&!VERB[x]&&!UNC.test(x)&&!/^(a|the|another|one|old|big|small|new|other|more|hundred|million|thousand|at|in|on|by|of|hour|year|day|week|month|minute|clock)$/.test(x)&&!/^(a|an|the|at|by|in|until|before|after|since|number|room)$/.test(p)&&(!u[i+2]||PREP.has(u[i+2])||aux(u[i+2])||/^(and|but|for|yesterday|today)$/.test(u[i+2])))return hit(i+1,"plur");
    // comparação
    if(/^(more|most)$/.test(w)&&(comp(x)||/^(best|worst)$/.test(x)||SHORT.has(x)&&!/^(good|bad|light|new|cold|hot|warm|old|young)$/.test(x)||SHORT.has(x)&&u.includes("than")))return hit(i,"comp");
    if(comp(w)&&/^(that|then|as|what)$/.test(x)&&u[i+2])return hit(i+1,"comp");
    if(/^(as|so)$/.test(w)&&u[i+2]==="than")return hit(i,"asas");
    // if + will
    if(w==="if"&&!/^(know|ask|asked|see|wonder|sure|tell|as)$/.test(p))for(let k=i+1;k<Math.min(n,i+5);k++){if(/^(will)$/.test(u[k])||u[k]==="would"&&!had&&u[k+1]!=="like")return hit(k,"iff");if(k>i+1&&NOM.has(u[k])||VERB[u[k]]&&!DET.has(u[k-1])||BE.has(u[k])||AUX.has(u[k])||MODAL.has(u[k]))break;}
    if(ask&&i===0&&w==="who"&&AUX.has(x)&&f(u[2]||"","base")&&!NOM.has(u[2]))return hit(1,"quest");
    if(ask&&i===0&&BE.has(w)&&u[2]==="with"&&/^(headache|fever|cough|a)$/.test(u[3]||"")&&/ (headache|fever|cough)/.test(u.join(" ")))return hit(2,"ache");
    if(ask&&i===0&&w==="have"&&(NOM.has(x)||x==="you")&&u[2]==="to")return hit(0,"haveto");
    if((NOM.has(w)||w==="it")&&only(x,"ing")&&(!p||/^(and|but|because|if|when|so)$/.test(p)))return hit(i+1,"ing");
    if(BE.has(w)&&v==="with"&&/^(headache|fever|cough|fear|hunger|hungry|thirst|cold|pain)$/.test(ART.has(u[j+1])?u[j+2]||"":u[j+1]||""))return hit(j,/^(headache|fever|cough|pain)$/.test(ART.has(u[j+1])?u[j+2]:u[j+1])?"ache":"be");
    if(/^(if|because)$/.test(w)&&/^(have|has|had|is|was|will)$/.test(x)&&!(x==="is"&&ask))return hit(i+1,"pron");
    if(/^(i|we|you)$/.test(w)&&VERB[x]&&u[i+2]==={i:"me",we:"us",you:"you"}[w]&&!/^(let|see)/.test(x)&&!ask||/^(worry|worried|recover|recovered|retire|retired|relax|rest|move|moved)$/.test(w)&&/^(me|you|us|myself|yourself|himself|herself|themselves|ourselves)$/.test(x)&&!/^(let|make|made)$/.test(p))return hit(i+(NOM.has(w)||w==="you"?2:1),"pron");
    if(w==="so"&&u[i+2]==="as"&&!u.includes("not")&&!/^(much|many|long|far)$/.test(x)||w==="as"&&/^(like|how|that|than)$/.test(u[i+2]||"")&&SHORT.has(x)||/^(as|so)$/.test(w)&&/^(like|how)$/.test(u[i+2]||"")&&KNOWN.has(x)&&/^(useful|comfortable|expensive|generous|important|interesting|beautiful|narrow)$/.test(x))return hit(i,"asas");
    if(w==="most"&&SHORT.has(x)&&/^(the|my|his|her|our|their)$/.test(p))return hit(i,"superl");
    if(/^(goes|went)$/.test(w)&&f(x,"base"))return hit(i+1,"to");
    if(/^(know|knows|knew)$/.test(w)&&only(x,"base")&&!NOUNISH.has(x)&&!aux(x))return {i:i+1,p:"modal",msg:`“Saber fazer” é *can*, e o verbo vem logo depois: *can ${x}*.`};
    if(/^(look|looks|looked)$/.test(w)&&/^(a|an|the)$/.test(x)&&/^(cloud|it|that|this|he|she)$/.test(p))return hit(i,"prep");
    if(w==="during"&&(N.test(x)||/^(years|months|weeks|hours)$/.test(x)))return hit(i,"forsince");
    if(w==="how"&&x==="long"&&u[i+2]==="time")return hit(i+2,"extra");
    if(w==="too"&&x==="much"&&(SHORT.has(u[i+2])||/^(expensive|difficult|sweet|salty|spicy|narrow|tired)$/.test(u[i+2]||"")))return hit(i+1,"extra");
    if(w==="never"&&/^(have|has)$/.test(x)&&NOM.has(p)&&VERB[u[i+2]])return hit(i,"order");
    if(/^(have|has)$/.test(w)&&/^(\w+ ){1,3}years$/.test(u.slice(i+1).join(" "))&&(N.test(x)||x==="a"))return hit(i,"be");
    if(/^(marry|marries|married|join|joined)$/.test(w)&&x==="with"&&/^(me|you|him|her|us|them|my|the)$/.test(u[i+2]||""))return hit(i+1,"prep");
    if(w==="because"&&/^(the|this|that|my)$/.test(x)&&i===n-3)return hit(i,"prep");
    if(w==="if"&&x&&u[i+2]==="can"&&u.slice(i+3).includes("would"))return hit(i+2,"cond2");
    if(/^(dream|goal|plan|job|idea)$/.test(w)&&/^(is|was)$/.test(x)&&f(u[i+2]||"","base")&&!DET.has(u[i+3]==="is"?"the":""))return hit(i+2,"to");
    if(/^(what|where|that)$/.test(w)&&i===n-2&&/^(have|has|want|need|am|is|are)$/.test(x)&&VERB[p])return hit(i+1,"pron");
    if(w==="since"&&u.some(z=>/^(am|is|are)$/.test(z))&&!u.some(z=>HAVE.has(z)||z==="it")&&/^(two|three|four|five|six|seven|eight|nine|ten|eleven|monday|yesterday|last|march|may|june)$/.test(x))return hit(i,"forsince");
    if(/^(lightnings|advices|informations|furnitures|luggages|homeworks|baggages)$/.test(w))return hit(i,"plur");
    if(/^(of|in)$/.test(w)&&/^(down|top|bottom|up|under)$/.test(x)&&KNOWN.has(p)&&!/^(up|down|out|because|upside)$/.test(p)&&(!u[i+2]||aux(u[i+2])||/^(and|but)$/.test(u[i+2])))return hit(i,"order");
    if(/^(with|for|to|of|about|by|from|at|after|before|than)$/.test(w)&&NOM.has(x)&&w!=="than"&&!u[i+2])return hit(i+1,"pron");
    if(w==="all"&&/^(the|this)$/.test(x)&&/^(nights|mornings|days|weeks|months|years)$/.test(u[i+2]||""))return hit(i,"w:every");
    if(N.test(w)&&w!=="many"&&/^(son|daughter|child|kid|brother|sister|friend|dog|cat|house|car)$/.test(x))return hit(i+1,"plur");
    if(MODAL.has(p)&&/^(use|eat|drink|wear|check|read|do|make|take|keep|lock|bring|wash)$/.test(w)&&/^(always|never|often)$/.test(x))return hit(i+1,"order");
    if(/^(have|has)$/.test(w)&&x==="not"&&u[i+2]==="to")return hit(i,"neg");
    if(w==="do"&&(NOM.has(x)||x==="you")&&/^(has|does|is|are)$/.test(u[i+2]||""))return hit(i+2,"did");
    if(w==="a"&&/^(so|such)$/.test(x)&&(u[i+2]&&u[i+3]))return hit(i,"order");
    if(w==="to"&&x==="fell"&&p==="going")return hit(i+1,"to");
    if(w==="less"&&/^(stressed|tired)$/.test(x)&&/^(has|have|had)$/.test(p))return hit(i+1,"w:stress");
    if(w==="this"&&x==="night")return hit(i,"w:tonight");
    if(/er$/.test(w)&&comp(w)&&/^(the|which)$/.test(p)&&u.slice(i+1).join(" ").match(/^\w+ of all$|^\w+ in the (world|city|family|house)$/))return hit(i,"superl");
    if(/^(woman|man|boy|girl|people|person|friend|boss|doctor|teacher|mechanic|driver|neighbor|neighbors|child|children)$/.test(w)&&x==="which"&&VERB[u[i+2]])return hit(i+1,"relwho");
    if(w==="have"&&x==="you"&&f(u[i+2]||"","base")&&!f(u[i+2],"pp")&&!NOUNISH.has(u[i+2])||w==="time"&&x==="have"&&u[i+2]==="you"&&/^(work|live|study|know)$/.test(u[i+3]||""))return hit(i+(w==="time"?3:2),"perf");
    if(w==="ever"&&/^(see|eat|visit|hear|read|meet|have|try|taste|drink)$/.test(x)&&NOM.has(p)&&!u.slice(0,i).some(z=>aux(z)&&!BE.has(z)))return hit(i+1,"perf");
    if(w==="when"&&u.slice(0,i).some(z=>/^(was|were)$/.test(z))&&u.slice(i+1).some((z,k)=>/^(has|have)$/.test(z)&&f(u[i+2+k]||"","pp")))return hit(i+1+u.slice(i+1).findIndex(z=>/^(has|have)$/.test(z)),"perf");
    if(/^(woman|man|boy|girl|boss|owner|mother|father|brother|sister|restaurant|dog|house|car|company)$/.test(w)&&/^(he|she|it)$/.test(x)&&(aux(u[i+2]||"")||only(u[i+2]||"","s"))&&/^(the|my|your|his|her|our|this)$/.test(p)&&!/^(that|if|when|because|which|than|,)$/.test(u[i-2]||"")&&!/\b(when|if|because|before|after|than|that|while)\b/.test(raw.toLowerCase())&&!/,/.test(raw)&&!/[.!?].*\w/.test(raw)&&!u.slice(0,i-1).some(z=>VERB[z]&&!NOUNISH.has(z)))return hit(i+1,"pron");
    if(/^(to|and)$/.test(w)&&x==="make"&&/^(the|my|your|our|their)$/.test(u[i+2]||"")&&/^(bags|suitcase|suitcases|luggage)$/.test(u[i+3]||""))return hit(i+1,"w:pack");
    if(/^(would|will|can|have|must|should|need)$/.test(w)&&i>2&&/^(have|has|must|need|will|can)$/.test(w)&&/,\s*(have to|has|must|will|can)\b(?! (you|we|i|he|she|they|it|the|my))/i.test(raw)&&!ask)return hit(i,"pron");
    if(/^(is|was|are|were)$/.test(w)&&/^(project|design|print|build|paint)$/.test(x)&&u[i+2]==="by")return hit(i+1,"passive");
    // combinações que não existem
    if(/^(go|goes|going|went|come|comes|came|get|got|arrive|arrived|return|returned)$/.test(w)&&/^(to|at|in)$/.test(x)&&u[i+2]==="home")return hit(i+1,"prep");
    if(/^(after|before|near|behind|inside|under|outside)$/.test(w)&&/^(of|to)$/.test(x)&&!(w==="near"&&x==="to")&&!/^(inside|outside)$/.test(w))return hit(i+1,"prep");
    if(/^(like|likes|liked|need|needs|needed|enjoy|want|wants|wanted)$/.test(w)&&x==="of"&&p!=="in")return hit(i+1,"prep");
    if(/^(said|say|says)$/.test(w)&&/^(me|him|us|them|you)$/.test(x))return hit(i,"w:say");
    if(/^(listen|listens|listened|listening)$/.test(w)&&/^(the|music|my|this|that|me|him|her)$/.test(x))return hit(i,"prep");
    if(/^(depends?|married|discuss|discussed|arrived?|interested|belongs?)$/.test(w)&&(/^depend/.test(w)&&x==="of"||w==="married"&&x==="with"||/^discuss/.test(w)&&x==="about"||/^arrive/.test(w)&&x==="to"||w==="interested"&&x==="on"||/^belong/.test(w)&&DET.has(x)))return hit(i+1,"prep");
    if(w==="since"&&/^(a|an|one|two|three|four|five|six|ten|twenty|thirty|many)$/.test(x)&&/^(years?|months?|weeks?|days?|hours?|minutes?|long)$/.test(u[i+2]||"")&&u[i+3]!=="ago")return hit(i,"forsince");
    if(/^(is|are|has|have|makes)$/.test(w)&&/^(two|three|four|five|six|ten|twenty|thirty|many)$/.test(x)&&/^(years|months|weeks|days|hours|minutes)$/.test(u[i+2]||"")&&!u[i+3]&&i>2)return hit(i,"forsince");
    if(/^(in|at)$/.test(w)&&/^(mon|tues|wednes|thurs|fri|satur|sun)day/.test(x))return hit(i,"prep");
    if(NOM.has(w)&&(x==="born"||x==="borned"))return hit(i+1,"bornbe");
    if(w==="what"&&i>1&&/^(the|a|an)$/.test(u[i-2])&&!VERB[p]&&!u.includes("if")&&!MODAL.has(x)&&!AUX.has(x))return hit(i,"relwhat");
    if(/^(very)$/.test(w)&&(!x||/^(since|and|but|because|last)$/.test(x))&&VERB[p]&&!aux(p))return hit(i,"w:very");
    if(/^(in|to|at)$/.test(w)&&x==="abroad")return hit(i,"prep");
    if(/^(grew|grow)$/.test(w)&&/^(in|on)$/.test(x))return hit(i,"w:grow-up");
    if(/^(the|a|an)$/.test(w)&&/^(my|your|his|its|our|their)$/.test(x)||w==="the"&&x==="her"&&KNOWN.has(u[i+2]))return hit(i,"art");
    if(i===0&&/^(i|you|we|they)$/.test(w)&&x==="thanks"&&/^(the|you|my|your|him|her|them)$/.test(u[2]||""))return hit(1,"s3");
    if(/^(man|woman|child)$/.test(w)&&x==="are"&&!u.slice(0,i).some(z=>/^(and|or)$/.test(z)))return hit(i,"plur");
    if(/^(do|does|did)$/.test(w)&&x==="not"&&/^(for|in|at|on|from|the|a|an)$/.test(u[i+2]||""))return hit(i,"neg");
    if(w==="never"&&i>3&&/^(i|you|we|they|he|she|have|has)$/.test(p)&&u.slice(0,i).some(z=>/^(best|worst|most)$|[^r]est$/.test(z))&&!u.slice(0,i).some(z=>/^(is|was)$/.test(z)&&u[i-1]===z))return hit(i,"w:ever");
    if(ask&&w==="much"&&p==="how"&&/^costs?$/.test(x))return hit(i+1,"quest");
    if(ask&&w==="what"&&x==="hours")return hit(i,"w:time");
    if(w==="ago"&&/^(a|one|two|three|four|five|six|ten|twenty|thirty|many)$/.test(x))return hit(i,"forsince");
    if(/^(fall|falls|fell|falling)$/.test(w)&&x==="sleep")return hit(i+1,"w:sleep");
    if(w==="been"&&/^(knowing|wanting|liking|needing|believing|owning|having)$/.test(x)&&u[i+2]!=="to"&&!(x==="having"&&!/^(a|this|that|my|the)$/.test(u[i+2]||""))&&!(x==="having"&&/ (lunch|dinner|breakfast|problems?|trouble|party|time|headaches?|lessons?|dreams?) /.test(" "+u.join(" ")+" ")))return hit(i+1,"perfcount");
    if(w==="been"&&/ing$/.test(x)&&u[n-1]==="ago")return hit(n-1,"forsince");
    if(w==="not"&&/^(do|does)$/.test(p)&&x==="have"&&only(u[i+2],"ing"))return hit(i-1,"perfcont");
    if(w==="many"&&/^(progress|patience|money|water|homework|furniture|traffic|luggage|bread|noise|rain|snow|advice|information|coffee|rice|sugar|electricity)$/.test(x))return hit(i,"w:much");
    if(/^(do|does)$/.test(w)&&!DET.has(p)){let k=i+1;while(k<i+4&&(u[k]==="not"||NOM.has(u[k])||/^(you|it|already|ever|never)$/.test(u[k]||"")))k++;if(/^(have|has)$/.test(u[k]||"")&&(u[k+1]==="been"||f(u[k+1],"pp")&&!f(u[k+1],"base")&&!NOUNISH.has(u[k+1])&&!/^(lost|used|broken|left|frozen|hidden)$/.test(u[k+1])))return hit(i,"perf");}
    if(w==="there"&&/^(has|have|is|was)$/.test(x)&&/^(raining|snowing)$/.test(u[i+2]==="been"?u[i+3]:u[i+2]))return hit(i,"pron");
    if(baseOf(w)==="know"&&/^(play|swim|drive|cook|speak|read|write|sing|dance|ride|use|make|sew|knit|fix|paint|draw)$/.test(x))return hit(i+1,"w:know");
    if(/^(at|since)$/.test(w)&&x==="the"&&/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/.test(u[i+2]||"")&&(!u[i+3]||/^(hours|o'clock)$/.test(u[i+3])))return hit(i+1,"art");
    if(w==="all"&&x==="the"&&/^(days|nights|weeks|months|years|mornings|weekends)$/.test(u[i+2]||"")&&!/^(of|that|we|i|in)$/.test(u[i+3]||""))return hit(i,"w:every");
    if((baseOf(w)==="join"&&x==="in"||baseOf(w)==="touch"&&/^(in|on)$/.test(x))&&DET.has(u[i+2]||""))return hit(i+1,"prep");
    if(baseOf(w)==="touch"&&DET.has(x)&&/^(violin|piano|guitar|drums?)$/.test(u[i+2]||"")&&/ (for|since|well|every|lately) /.test(" "+u.join(" ")+" "))return hit(i,"w:play");
    if(/^(dirties|beautifuls|importants|youngs|olds|bigs|smalls|expensives|differents|interestings|talls|tireds|happies|richs|cheaps|difficults|easies|closeds)$/.test(w)&&!(w==="olds"&&/year/.test(p)))return hit(i,"plur");
    if(w==="used"&&x==="to"&&only(u[i+2],"ing")&&!BE.has(p)&&!/^(get|got|not|getting|gets|never|been)$/.test(p))return hit(i,"usedto");
    if(baseOf(w)==="feel"&&/sel(f|ves)$/.test(x)&&/^(well|good|bad|tired|sick|better|happy|sad)$/.test(u[i+2]||""))return hit(i+1,"pron");
    if(/^(am|is|are)$/.test(w)&&x==="yet"&&u[i+2]&&u[i+2]!=="to")return hit(i+1,"w:still");
    if(/^(do|does)$/.test(w)&&/^(you|we|they|he|she|i)$/.test(x)&&u[i+2]==="yet")return hit(i+2,"w:still");
    if(i===0&&/^makes?$/.test(w)&&/^(days|years|months|weeks|hours)$/.test(u[2]||""))return hit(0,"forsince");
    if(/^(a|an)$/.test(w)&&i===n-3&&KNOWN.has(x)&&!VERB[x]&&/^(clever|rude|honest|polite|selfish|jealous|confident|expensive|beautiful|important|interesting|difficult|famous|exciting|dangerous|modern|cheap|delicious)$/.test(u[i+2])&&!/ (make|made|find|found|call|consider) /.test(" "+u.join(" ")+" "))return hit(i+1,"order");
    if(baseOf(w)==="explain"&&/^(me|him|us|them|you)$/.test(x))return hit(i,"w:explain");
    if(baseOf(w)==="trust"&&/^(in|on)$/.test(x)&&/^(me|him|her|us|them|you)$/.test(u[i+2]||""))return hit(i+1,"prep");
    if(w==="how"&&x==="many"&&u[i+2]==="years"&&(/^(have|has|had)$/.test(u[i+4]||"")&&!u[i+5]||/^(do|does|did)$/.test(u[i+3]||"")&&u[i+5]==="have"&&!u[i+6]))return hit(i,"w:age");
    if(baseOf(w)==="change"&&x==="of"&&!/^(clothes|heart|plans?|mind)$/.test(u[i+2]||""))return hit(i+1,"prep");
    if(w==="now"&&x==="same")return hit(i,"w:rightnow");
    if(/^(couple|woman|man|boy|girl|someone|somebody|person|people|doctor|teacher|friend|stranger|neighbor|coworker|colleague|leader|artist|author|uncle|aunt|nephew|niece|student|waiter|sister|brother)$/.test(w)&&x==="which"&&!/^(one|is|are)$/.test(u[i+2]||""))return hit(i+1,"relwho");
    if(/^(day|year|summer|winter|night|week|month)$/.test(w)&&x==="which"&&NOM.has(u[i+2]||""))return hit(i+1,"w:when");
    if(w==="whose"&&(NOM.has(x)||x==="you"))return hit(i,"relwho");
    if(ask&&i===0&&/^(who|what|where|when)$/.test(w)&&/^(my|your|his|her|our|their|the)$/.test(x)&&u[3]&&!u[4]&&/^(is|are|was|were)$/.test(u[3])||ask&&i===0&&w==="whose"&&/^(this|that|these|those)$/.test(u[2]||"")&&/^(is|are|was|were)$/.test(u[3]||""))return hit(i,"quest");
    if(/^(did|do|does)$/.test(w)&&x==="not"&&(NOM.has(u[i+2]||"")||u[i+2]==="you")&&u[i+3]==="be"&&i>0)return hit(i,"be");
    if(/^want(s|ed)?$/.test(w)&&x==="be")return hit(i+1,"to");
    if(/^(do|does|did)$/.test(w)&&x==="not"&&/^(heavy|hungry|happy|sad|tired|late|ready|safe|sure|easy|difficult|expensive|cheap|open|sick|afraid|angry|busy|true|old|new|big|small|cold|hot|far|good|bad|here|there)$/.test(u[i+2]||"")&&(!u[i+3]||/^(yet|now|today|enough)$/.test(u[i+3]))&&!(u[i+2]==="open"))return hit(i,"be");
    if(!i){const m=raw.toLowerCase().match(/\b(pick(?:ed|s|ing)? up|turn(?:ed|s|ing)? (?:up|down|on|off)|tak(?:e|es|ing) off|took off|thr(?:ow|ew|owing) (?:away|out)|fill(?:ed|s|ing)? out|plug(?:ged)? in|set up|put away|hang up|tr(?:y|ied) on|call(?:ed)? back|wake up|woke up) (it|me|him|us|them)\b/);if(m)return {i:Math.max(0,u.findIndex(w=>w===m[2])),p:"phrorder",msg:`*${cap(m[2])}* fica entre as duas peças: *${m[1].replace(/ (\w+)$/," "+m[2]+" $1")}*.`};
      const d=raw.toLowerCase().match(/\b(turn|put|throw|pick|fill|plug|set)(?:ed|s)? (it|them) (up|down|on|off|away|out|in) (the|my|your|his|her) (\w+)/);if(d&&!/^(table|drawer|kitchen|way|bed|box|door|wall|floor|garage|car|room|house|corner|fridge|shelf|end|morning|trash|bag)$/.test(d[5]))return {i:Math.max(0,u.indexOf(d[2])),p:"phrorder",msg:`Ou *${d[2]}*, ou *${d[4]} ${d[5]}*. Os dois juntos sobram.`};
      const m2=raw.toLowerCase().match(/^calm (you|me|us)\b|\bi .*calm me\b|\bbe calm down\b/);if(m2)return {i:Math.max(0,u.indexOf("calm")),p:"phrasal",msg:"“Acalmar-se” é só *calm down*, sem *me*, *you* nem *be*."};
      if(/ today (at )?night\b/i.test(raw))return hit(Math.max(0,u.indexOf("today")),"w:tonight");
      if(/ at (two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) hours[.!?]?$/i.test(raw))return hit(Math.max(0,u.indexOf("at")),"w:hour");
      if(/\bhow (much time|long) (you|they|we|he|she|i) (took|take|takes|spent|waited|worked|lived)\b/i.test(raw))return hit(0,"quest");
      if(!ask&&/^(anybody|anyone) \w+ed\b/i.test(raw))return {i:0,p:"neg",msg:"*Anybody* sozinho não nega. “Ninguém” é *nobody*."};
      if(!ask&&/\bhad\b.*\byet[.!]?$/i.test(raw)&&!/n[o']t\b|never/i.test(raw))return hit(Math.max(0,u.lastIndexOf("yet")),"w:already");}
    if(!i){
      const y=raw.toLowerCase().match(/\b(pick(?:ed|s)?) up you\b/);if(y)return {i:Math.max(0,u.indexOf("you")),p:"phrorder",msg:`*You* fica entre as duas peças: *${y[1]} you up*.`};}
    if((NOM.has(w)||w==="you"||w==="who")&&x==="going"&&u[i+2]==="to"&&!BE.has(u[i-1]||"")&&!(ask&&w!=="who")&&!/^(see|saw|watch|watched|hear|heard)$/.test(u[i-1]||""))return hit(i+1,"goingto");
    if(w==="not"&&x==="never")return hit(i+1,"neg");
    if(/^(when|if|because)$/.test(w)&&/^(want|wants|need|needs|arrive|arrived|leave|left|wanted)$/.test(x)&&!/^(to)$/.test(u[i+2]||""))return hit(i+1,"pron");
    if(!i){const L=raw.toLowerCase(),at=w=>Math.max(0,u.indexOf(w));
      if(/\b(in|at) (the )?downtown[.?!]?$/.test(L))return hit(at("downtown")-1<0?0:at("downtown")-1,"prep");
      if(/\bthe downtown[.?!]?$|\bthe platform (one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b/.test(L))return {i:at("the"),p:"art",msg:/downtown/.test(L)?"*Downtown* não leva *the*: *get downtown*, *live downtown*.":"Com o número depois, não vai *the*: *platform three*."};
      if(/\b(take|takes|took|taking|taken) care (the|my|your|his|her|our|their|him|them|me|us|you|it)\b/.test(L))return {i:at("care"),p:"prep",msg:"“Cuidar de” são três peças: *take care of*."};
      if(/\bmany (space|money|time|water|milk|food|flour|butter|sugar|noise|bread|coffee|room|information|traffic|luggage|homework|rice|salt)\b/.test(L))return {i:at("many"),p:"plur",msg:"Para o que não se conta, use *much*."};
      if(/^how (many|much) (?!do |does |did |have |has |can |could |will |would |should |are |is |was |were )\w+ (you|we|they|he|she|i) (?!can|will|could|should|would|have|has|had|are|were|is|was|am)\w+/.test(L)||/^how (many|much) \w+ there (is|are|was|were)\b/.test(L))return {i:0,p:"quest",msg:/there/.test(L)?"Na pergunta, *is* e *are* vêm antes de *there*: *is there*, *are there*.":"A pergunta precisa de *do*, *does* ou *did* antes da pessoa."};
      if(/^how (many|much) \w+ (have|has) (in|on|at)\b/.test(L))return {i:at("have"),p:"therebe",msg:"“Ter”, no sentido de existir, é *there is* ou *there are*: *is there*, *are there*."};
      if(/\bthis (pants|scissors|glasses|jeans|shorts)\b|\b(pants|scissors|jeans|shorts) (is|was)\b/.test(L))return {i:0,p:"be",msg:"*Pants*, *jeans* e *scissors* são sempre plural: *these pants are*."};
      {const m=L.match(/\bseveral (\w+)\b/);if(m&&!/(s|people|children|men|women|feet|teeth|mice|sheep|fish|of|dozen|hundred|thousand|million|different|new|old|good|big|small|other|large|more|long|beautiful|young)$/.test(m[1]))return {i:at("several"),p:"plur",msg:`*Several* é “vários”, então o nome vai no plural: *several ${m[1]}s*.`};}
      {const m=L.match(/\b(have|has|had) (?:not |never |already |just )?(?:(?:i|you|we|they|he|she|it) )?(?:ever |already |never |not )?(saw|went|did|ate|drank|wrote|spoke|broke|took|gave|drove|knew|began|sang|swam|forgot|chose|fell|flew|grew|threw|wore|came|became|ran|rang|stole|woke)\b/);if(m)return {i:at(m[2]),p:"perf",msg:`Depois de *${m[1]}*, use a terceira forma do verbo, não *${m[2]}*.`};}
      {const m=L.match(/\b(have|has|had) not (count|walk|open|close|clean|arrive|finish|start|ask|call|help|fix|use|watch|cook|wash|visit|want|need|try|look|work|live|talk|play|travel)$|\b(?:have|has|had) not (count|finish|clean|wash|fix|open|close|start|call|visit|watch) (the|my|your|his|her|our|their|it|them)\b/);if(m)return {i:at("not")+1,p:"perf",msg:"Depois de *have* ou *had*, o verbo vai na terceira forma: *counted*, *finished*, *seen*."};}
      {const m=L.match(/\bspended\b/);if(m)return {i:at(m[0]),p:"past",msg:{spended:"O passado de *spend* é *spent*.",}[m[0]]};}
      {const m=L.match(/^(is|are|was|were) (deep|full|empty|big|small|cold|hot|far|open|closed|expensive|cheap|loud|heavy|thick|thin) (the|this|that|your|my|his|her)\b/);if(m)return {i:1,p:"quest",msg:`Na pergunta, a pessoa ou coisa vem logo depois de *${m[1]}*, e a qualidade vai para o fim.`};}
      {const m=L.match(/^(?:the|my|your|his|our|their) (\w+) (it|he|she|they) (is|are|was|were)\b/);if(m&&!/^(time|day|way|place|thing|moment|year|first|last|reason|book|person)$/.test(m[1]))return {i:2,p:"pron",msg:`*${m[1]}* já é quem faz a ação, então não repita com *${m[2]}*.`};}
      if(/\btoo fastly\b|\bfastly\b/.test(L))return {i:at("fastly"),p:"w:fast",msg:"*Fast* não muda: *she speaks fast*. *Fastly* não existe."};
      if(/\bmore (loud|fast|slow|tight|thick|thin|deep|high)\b(?! (music|food|people))/.test(L))return {i:at("more"),p:"comp",msg:"Palavra curta ganha *-er*: *louder*, *faster*, *deeper*."};
      if(/\balmost any(body|one)\b/.test(L))return {i:at("almost"),p:"indef",msg:"“Quase ninguém” é *almost nobody*. *Anybody* precisa de *not*."};
      if(/\b(all the world|everyone world)\b/.test(L)&&!/\b(in|of|over|around) all the world\b/.test(L))return {i:at("world"),p:"indef",msg:"“Todo mundo”, as pessoas, é *everyone* ou *everybody*."};
      if(/\ba plenty\b/.test(L))return {i:at("a"),p:"art",msg:"*Plenty of* vai sem *a*: *plenty of food*."};
      if(/^(not have|no have|only (has|have)|just (has|have)|have (many|much|a lot|enough|not))\b/.test(L)&&!/\?/.test(raw))return {i:0,p:"therebe",msg:"“Ter”, no sentido de existir, é *there is* ou *there are*. A frase precisa de *there* no começo."};
      if(/\b(my|your|his|her) (teeth|feet) (is|was)\b/.test(L))return {i:at("teeth")<0?at("feet"):at("teeth"),p:"be",msg:"*Teeth* e *feet* são plural. Um só é *tooth* e *foot*."};
      if(/\blow the (music|tv|television|volume)\b/.test(L))return {i:at("low"),p:"phr",msg:"“Abaixar o som” é *turn down*."};
      if(/\b(speak|talk) (higher|high|taller)\b/.test(L))return {i:at("speak"),p:"w:loud",msg:"Som alto é *loud*. “Falar mais alto” é *speak louder*."};
      if(/\bcosts? fewer\b/.test(L))return {i:at("fewer"),p:"w:less",msg:"Preço não se conta em unidades: *costs less*."};
      if(/\b(time|money) lacks\b/.test(L))return {i:at("lacks"),p:"w:left",msg:"“Faltar” ou “restar” é *be left*: *how much time is left*."};
      if(/\bknow how (much|many) \w+ (do|does|did) \w+ \w+/.test(L)&&!/\bnot know\b.*\?/.test(L))return {i:at("how"),p:"askedif",msg:"A pergunta já está em *do you know*. Depois, não use *do*: *how much space we have*."};
      if(/\bfail(s|ed)? (in|on|at) (the|a|an|his|her|my|your) (test|exam)\b/.test(L))return {i:at("in"),p:"prep",msg:"*Fail* vai direto para a prova, sem *in*: *fail the test*."};
      if(/\bpass(es|ed)? (in|on|at) (the|a|an|all|his|her|my|your) (the |his |her |my )?(tests?|exams?|driving)\b/.test(L))return {i:at("in"),p:"prep",msg:"*Pass* vai direto para a prova, sem *in*: *pass the test*."};
      if(/\breach(es|ed)? (in|on|at|to) (the|my|your|a)\b/.test(L)&&!/\breach(es|ed)? (in|on|at|to) \w+ (night|end|morning)\b/.test(L))return {i:at("the")-1,p:"prep",msg:"*Reach* já vem com o “a”: *reach the lake*, sem outra palavrinha."};
      if(/\b(have|has|had) (so much |much |a lot of )?fear of\b/.test(L))return {i:at("fear"),p:"be",msg:"“Ter medo” é *be afraid*: *I am afraid of*…, *I am not afraid of*…"};
      {const m=L.match(/\b(do|does|did) not (afraid|scared|hungry|tired|nervous|sure|ready|happy|angry|thirsty|sad)\b/)||L.match(/\b(does) not (dry) yet\b/);if(m)return {i:at("not"),p:"be",msg:`*${m[2]}* não é ação. O “estar” é *am*, *is* ou *are*: *is not ${m[2]}*.`};}
      {const m=L.match(/\b(has|have) too (steep|loud|big|small|tall|heavy|expensive|cold|hot|tired|late|dark|bright|tight|deep)\b/);if(m)return {i:at(m[1]),p:"be",msg:`Uma qualidade pede *is* ou *are*: *is too ${m[2]}*.`};}
      if(/\bwhole the\b/.test(L))return {i:at("whole"),p:"order",msg:"O *the* vem antes: *the whole book*."};
      if(/(^|although .* )any(body|one) (was|were|came|got|complained)\b/.test(L)&&!/\b(if|not|than|never|before|without|does|did)\b/.test(L)&&!/\?/.test(raw))return {i:u.findIndex(w=>/^any(body|one)$/.test(w)),p:"indef",msg:"“Ninguém” é *nobody* ou *no one*. *Anybody* precisa de *not*."};
      {const m=L.match(/\b(is|was|are|were) as ((?!early|friendly|lovely|ugly|lonely|silly|likely|family|only)\w+)ly as\b/);if(m)return {i:at(m[2]+"ly"),p:"form",msg:`Depois de *${m[1]}*, use a qualidade: *as ${m[2]} as*, sem *-ly*.`};}
      if(/\bso much (nervous|tired|angry|happy|sad|big|expensive|loud|late|difficult)\b/.test(L))return {i:at("much"),p:"extra",msg:"Antes de uma qualidade, “tão” é só *so*: *so nervous*."};
      if(/^(i|we|they) (live|work|study) (here |there )?(for (\w+ )?years|since)\b/.test(L))return {i:1,p:"perf",msg:"Começou antes e continua: use *have lived* ou *have worked*."};
      if(/^(what time|when) (do|does|did) (get|start|close|open|leave|arrive)\b/.test(L))return {i:u[0]==="when"?1:2,p:"quest",msg:"Falta quem faz a ação depois de *does*: *What time does **it** get dark?*"};
      if(/\blet the (door|window|light|gate) (open|on)\b/.test(L))return {i:at("let"),p:"w:leave",msg:"*Let* é permitir. “Deixar aberto” é *leave open*."};
      if(/\bplay(s|ed|ing)? the (soccer|football|tennis|basketball|volleyball|chess|cards)\b/.test(L))return {i:at("the"),p:"art",msg:"Jogo vai sem *the*: *play soccer*."};
      if(/\bwhere (the|my|your) \w+ stays\b/.test(L))return {i:at("stays"),p:"be",msg:"“Ficar”, de lugar, é *is*: *where the shelter is*."};
      if(/\bcoffee of the morning\b/.test(L))return {i:at("coffee"),p:"w:breakfast",msg:"“Café da manhã” é uma palavra só: *breakfast*."};
      if(/\bregret(s|ted)? to (?!say|inform|tell)\w+/.test(L))return {i:at("to"),p:"ing",msg:"*Regret* pede *-ing*: *regret dyeing*, *regret saying*."};
      if(/\bregret(s|ted)? (yourself|myself|himself|herself|me|you)\b/.test(L))return {i:u.findIndex(w=>/^regret/.test(w)),p:"w:regret",msg:"*Regret* pede a coisa de que a pessoa se arrepende: *regret it*. O “se” não aparece."};
      {const m=L.match(/(?:^|\. |although |that |because |but )(i|we|they|you) (needs|wants|likes|has|goes|knows|works|lives|thinks|makes|does)\b/);if(m)return {i:at(m[2]),p:"s3",msg:`O *-s* no verbo é só para *he*, *she* e *it*. Com *${m[1]}*, vai sem.`};}
      {const m=L.match(/\b(have|has|had) (grateful|proud|honest|busy|nervous|brave)\b(?! \w)/)||L.match(/\b(have|has) (grateful|proud) (for|of)\b/);if(m)return {i:at(m[1]),p:"be",msg:`Uma qualidade pede o verbo *to be*: *am ${m[2]}*, *is ${m[2]}*.`};}
      {const m=L.match(/^(do|does|did) (?:the|my|your|this|that) (\w+) ((?:too |very )?(busy|good|bad|expensive|cheap|big|small|deep|full|ready|honest|nervous|bright|dark))$/);if(m)return {i:0,p:"be",msg:`Com uma qualidade, a pergunta abre com *is* ou *are*: *Is the ${m[2]} ${m[3]}?*`};}
      {const m=L.match(/^(is|are|was|were) (busy|good|ready|honest|nervous|dry|wet) (the|this|that|your|my|his|her)\b/);if(m)return {i:1,p:"quest",msg:`Na pergunta, a pessoa ou coisa vem logo depois de *${m[1]}*, e a qualidade vai para o fim.`};}
      if(/^no (walk|run|touch|open|close|smoke|worry|give|forget|cry|pour|turn|use|eat|drink)\b/.test(L))return {i:0,p:"neg",msg:"Para pedir que alguém não faça, comece com *Do not*: *Do not walk*."};
      if(/\bno (came|went|worked|arrived|saw|did|called|stopped)\b/.test(L))return {i:at("no"),p:"neg",msg:"Antes de uma ação, *no* não funciona. No passado, use *did not*: *did not come*."};
      if(/^how an? \w+/.test(L))return {i:0,p:"w:what",msg:"“Que…!” com uma coisa é *What a*: *What a nice day!*"};
      if(/\b(a|an) peace\b/.test(L))return {i:at("peace")-1,p:"art",msg:"*Peace* vai sem *a*: *I want peace*."};
      if(/\bmade by the hand\b/.test(L))return {i:at("the"),p:"art",msg:"“Feito à mão” é *made by hand*, sem *the*."};
      if(/\b(am|is|are) much (grateful|happy|tired|sad|good|big)\b/.test(L))return {i:at("much"),p:"w:very",msg:"Antes de uma qualidade, “muito” é *very*: *very grateful*."};
      if(/\bhair curly\b(?! than)/.test(L)&&!/\b(is|was|were|looks?) \w* ?curly\b|\bhair (is|was) /.test(L))return {i:at("curly"),p:"order",msg:"A qualidade vem antes do nome: *curly hair*."};
      if(/\bin \w+ o'clock\b/.test(raw.toLowerCase()))return {i:u.lastIndexOf("in"),p:"prep",msg:"Com a hora do relógio, use *at*: *at ten o’clock*."};
      if(/\breproved\b/.test(L))return {i:at("reproved"),p:"w:fail",msg:"“Ser reprovado” é *fail*: *he failed the test*."};
      if(/\bapplauses\b/.test(L))return {i:at("applauses"),p:"w:applause",msg:"*Applause* não tem plural: *the applause was loud*."};
      if(/\ball the (book|day|night|house|garden|movie|cake|street)\b(?! \w+s\b)/.test(L)&&!/\bwith all the\b/.test(L))return {i:at("all"),p:"w:whole",msg:"“Inteiro” é *whole*: *the whole book*, *the whole day*."};
      if(/^what time (gets?|is getting) dark\b/.test(L))return {i:2,p:"quest",msg:"A pergunta precisa de *does it*: *What time does it get dark?*"};
      if(/\bcount until\b/.test(L))return {i:at("until"),p:"prep",msg:"“Contar até dez” é *count to ten*."};
      if(/\b(go|going|went|walk) to straight\b/.test(L))return {i:at("to"),p:"prep",msg:"“Seguir reto” é *go straight*, sem *to*."};
      if(/\bthe (hotel|exit|restroom|bathroom|toilet|entrance|bank|school|station|subway|museum|pharmacy|hospital|airport|store|theater|elevator|office|market|supermarket|house|city|town|platform) stays?\b(?! (open|closed|empty|full|busy|quiet|clean))/.test(L))return {i:at("stay")||at("stays"),p:"be",msg:"“Ficar”, para dizer onde um lugar está, é *is*. *Stay* é permanecer."};
      if(/\b(make|made|do) (you |him |her |me |us |them )?(a|some|two|the) questions?\b/.test(L))return {i:at("make"),p:"w:ask",msg:"“Fazer uma pergunta” é *ask a question*."};
      if(/\b(don't|do not|doesn't|does not|didn't) have idea\b/.test(L))return {i:at("idea"),p:"art",msg:"“Não faço ideia” é *I have no idea* ou *I don’t have any idea*."};
      if(/\bhow much (did|does|do) cost\b/.test(L))return {i:at("cost"),p:"quest",msg:"A coisa fica entre *did* e *cost*: *how much did it cost?*"};
      if(/^(could|can|would) (speak|help|tell|open|repeat|give|bring|take|say|lend|show|close|wait) /.test(L))return {i:0,p:"pron",msg:`Falta dizer quem: *${cap(L.split(" ")[0])} you*…`};
      if(/\bwhere (the|my|your|his|her) \w+ (it|he|she) is\b/.test(L))return {i:at("it"),p:"pron",msg:"A pessoa ou a coisa já foi dita. *It* sobra."};}
    if(/^(hope|think)$/.test(w)&&/^(yes|not|no)$/.test(x)&&!u[i+2]&&i<2&&x==="yes")return hit(i+1,"w:so");
    if(ask&&i===0&&/^(do|does|did)$/.test(w)&&u[2]==="have"&&(u[3]==="already"||u[3]==="ever"||u[3]==="never")&&VERB[u[4]]?.some(f=>f.t==="pp"))return hit(0,"quest");
    if(w==="to"&&/^(do|does|did)$/.test(x)&&u[i+2]==="not"&&VERB[u[i+3]])return hit(i+1,"neg");
    if(w==="in"&&x==="the"&&/^(table|roof|ladder)$/.test(u[i+2]||"")&&/^(climb|jump|get)$/.test(baseOf(u[i-1]||""))&&/ in the (table|roof|ladder)/i.test(raw))return hit(i,"prep");
    if(i===0&&w==="no"&&VERB[x]?.some(f=>f.t==="base")&&!NOUNV.has(x)&&u[2]&&!/^(problem|help|love|work|smoke|play)$/.test(x))return hit(0,"neg");
    if(ask&&i===0&&w==="where"&&x==="place")return hit(0,"w:which");
    if(BE.has(w)&&x==="danger"&&!u[i+2])return hit(i+1,"w:dangerous");
    if(w==="of"&&x==="new"&&!u[i+2])return hit(i,"w:again");
    if(w==="about"&&x==="we"&&/ing$/.test(u[i+2]||""))return hit(i+2,"ing");
    if(/^(hate|love|enjoy|prefer)s?$/.test(w)&&/^(clean|eat|drink|read|write|watch|cook|sweep|use|wash|buy|sell|speak|go|carry|take|make|wear|do|sing|learn|wait)$/.test(x)&&u[i+2]&&!/^(and|water|clothes|food)$/.test(u[i+2])&&i>0&&!ask)return hit(i+1,"ing");
    if(w==="whose"&&NOM.has(u[i+2]||"")&&/ed$/.test(u[i+3]||"")&&u[i+4]==="it"&&BE.has(u[i+5]||""))return hit(i+4,"reldouble");
    if(/^(refuse|offer|decide|agree)$/.test(baseOf(w))&&/sel(f|ves)$/.test(x))return hit(i+1,"pron");
    if(i===1&&/^(hope|wait|expect|think)$/.test(w)&&x==="that"&&/^(yes|no)$/.test(u[i+2]||"")&&!u[i+3])return hit(i+1,w==="wait"?"w:hope":"w:so");
    if(w==="told"&&(NOM.has(x)||x==="that"))return hit(i,"w:tell");
    if(w==="such"&&/^(rude|happy|sad|tired|angry|big|small|late|easy|difficult|expensive|beautiful|confident|kind|polite|selfish|lazy)$/.test(x)&&!u[i+2])return hit(i,"w:so");
    if(BE.has(w)&&x==="with"&&/^(jealous|hungry|hunger|thirst|thirsty|fear|afraid|hurry|cold|hot|heat)$/.test(u[i+2]||"")&&!u[i+4]?.match(/^(water|coffee|milk|food)$/))return hit(i+1,"be");
    if(w==="not"&&/^(exist|live|work|love|smoke|play|speak|talk|see)$/.test(x)&&u[n-1]==="more")return hit(n-1,"w:anymore");
    if(/^(all|everything)$/.test(w)&&x==="what")return hit(i+1,"relwhat");
    if(baseOf(w)==="marry"&&/sel(f|ves)$/.test(x))return hit(i+1,"pron");
    if(w==="let"&&/^(me|him|her|us|them|you)$/.test(x)&&/^(happy|sad|angry|nervous|tired|worried|sick|hungry|surprised|sadness|happiness)$/.test(u[i+2]||""))return hit(i,"w:make");
    if(w==="of"&&/^(my|your|his|her|our|their)$/.test(x)&&u[i+2]==="part")return hit(i+1,"prep");
    if(w==="the"&&u[i+2]==="most"&&x!=="one"&&x!=="two"&&/^(honest|beautiful|important|expensive|interesting|exciting|famous|polite|selfish|confident|generous|difficult|dangerous|comfortable)$/.test(u[i+3]||"")&&(!u[i+4]||NOM.has(u[i+4])||/^(in|of|that)$/.test(u[i+4])))return hit(i+1,"superl");
    if(w==="reason"&&x==="because")return hit(i+1,"w:why");
    if(/^(make|makes|made)$/.test(w)&&/^(me|him|her|us|them|you)$/.test(x)&&u[i+2]==="to"&&VERB[u[i+3]])return hit(i+2,"to");
    if(w==="fallen"&&x==="sleep")return hit(i+1,"w:sleep");
    if(w==="did"&&x!=="not"&&f(x,"past")&&!f(x,"base")&&!/^(found|left|felt|cut|put)$/.test(x))return hit(i+1,"did");
    if(w==="so"&&SHORT.has(x.replace(/i?er$/,"").replace(/(.)\1$/,"$1"))&&/er$/.test(x)||w==="so"&&x==="later"&&!u[i+2])return hit(i,"comp");
    if(/^(do|does)$/.test(w)&&/^(i|you|we|they|he|she)$/.test(x)&&/^(ever|already|never)$/.test(u[i+2]||"")&&/^(have|has)$/.test(u[i+3]||"")&&f(u[i+4],"pp"))return hit(i,"perfever");
    if(/^(have|has|had)$/.test(w)&&x==="reason"&&!u[i+2])return hit(i,"w:right");
    if(/^(have|has|had)$/.test(w)&&x==="more"&&/^(years|age)$/.test(u[i+2]||"")&&u[i+3]==="than")return hit(i,"be");
    if(w==="allowed"&&only(x,"base"))return hit(i+1,"to");
    if(w==="in"&&x==="last"&&/^(night|week|month|year)$/.test(u[i+2]||""))return hit(i,"prep");
    if(/^arriv(e|es|ed|ing)$/.test(w)&&x==="in"&&/^(the|my|your|his|her|our)$/.test(u[i+2]||"")&&/^(station|airport|school|hotel|theater|party|store|office|hospital|restaurant|museum|house|club|beach)$/.test(u[i+3]||""))return hit(i+1,"prep");
    if(w==="while"&&DET.has(x)&&u.length===i+3)return hit(i,"w:during");
    if(BE.has(w)&&x==="with"&&u[i+2]==="sleep")return hit(i+1,"w:asleep");
    if(BE.has(w)&&x==="fall"&&u[i+2]==="asleep")return hit(i+1,"be");
    if(w==="with"&&/^(hungry|thirsty|tired|sad|happy|angry)$/.test(x)&&!u[i+2])return hit(i,"prep");
    if(w==="a"&&/^(food|furniture|luggage|advice|information|homework|bread|rice|music|water|milk|meat|traffic|money|sugar)$/.test(x)&&(!u[i+2]||aux(u[i+2])||PREP.has(u[i+2])||u[i+2]==="so"||u[i+2]==="that"))return hit(i,"art");
    if(w==="ago"&&u.some(z=>/^(am|is|are)$/.test(z))&&!u.some(z=>f(z,"past","pp")||z==="was"||z==="were"))return hit(i,"forsince");
    if(/^(like|likes)$/.test(w)&&x==="more"&&DET.has(u[i+2])&&u[i+2]!=="of")return hit(i+1,"order");
    if(w==="of"&&x==="who")return hit(i,"w:whose");
    if(w==="parking"&&/^(a|the)$/.test(p)&&!/^(lot|space|spot|garage|ticket|area|place)$/.test(x))return hit(i,"w:parking-lot");
    if(/^(where|what|who)$/.test(w)&&/^(me|know|remember|understand|see)$/.test(p)&&BE.has(x)&&/^(the|my|your|his|her|this|that|it)$/.test(u[i+2]||"")&&n===i+4)return hit(i+1,"order");
    if(/^(nobody|noone|never)$/.test(w)&&u.slice(i+1,i+6).some(z=>/^(nothing|nobody|noone)$/.test(z)))return hit(i+u.slice(i).findIndex(z=>/^(nothing|noone)$/.test(z)),"neg");
    if(/^(a|an|the)$/.test(w)&&KNOWN.has(x)&&!VERB[x]&&/^(blue|red|green|white|black|big|small|old|new|heavy|narrow|expensive|cheap|salty|spicy)$/.test(u[i+2]||"")&&(!u[i+3]||PREP.has(u[i+3]))&&!SHORT.has(x)&&!/^(very|more|most|too|less|paint|painted)$/.test(x)&&!u.slice(0,i).some(z=>/^(paint|painted|make|makes|made|keep|find|found|is|was|are|were)$/.test(z)))return hit(i+2,"order");
    // frases curtas do Começo
    if(BE.has(w)&&v==="no"&&(/^(a|an)$/.test(u[j+1]||"")||SHORT.has(u[j+1])||FEEL.test(u[j+1]||"")||/^(here|home|at)$/.test(u[j+1]||"")))return hit(j,"neg");
    if(BE.has(w)&&v==="one"&&WHO.test(SHORT.has(u[j+1])||FEEL.test(u[j+1]||"")?u[j+2]||"":u[j+1]||""))return hit(j,"art");
    if(BE.has(w)&&(SHORT.has(v)||FEEL.test(v))&&/^an?$/.test(u[j+1]||"")&&WHO.test(u[j+2]||"")&&!/^(good|early|late)$/.test(v))return hit(j,"order");
    if(/^(we|they)$/.test(w)&&BE.has(x)){let k=i+2;while(AD.test(u[k]||"")||SHORT.has(u[k])||FEEL.test(u[k]||"")||/^very$/.test(u[k]||""))k++;if(WHO.test(u[k]||"")&&(k===n-1||/^(and|but|here|today|now)$/.test(u[k+1])))return hit(k,"plur");}
    if(/^(have|has)$/.test(w)&&(FEEL.test(v)||/^(tall|old|short|young|strong)$/.test(v))&&(j===n-1||/^(and|but|today|now)$/.test(u[j+1]))&&!ask)return hit(i,"be");
    if((w==="you"||w==="he"||w==="she"&&!ask)&&i>0&&(BE.has(p)||p==="with"||p==="of")&&WHO.test(x)&&!/^(nurse|doctor)$/.test(x)&&(p!=="is"||w==="you"))return hit(i,"poss");
  }
  {const m=(" "+u.join(" ")+" ").match(/(?:^| and| but| because) (?:nina|theo|rosa|who|(?:the|my|your|his|her|our|this|that) (?!people|children|men|women|police)\w*[^s ]) need to /);if(m&&!u.slice(0,3).some(z=>AUX.has(z)||MODAL.has(z))&&(!ask||u[0]==="who"))return hit(u.indexOf("need"),"s3");if(/^you needs /.test(u.join(" ")))return hit(1,"s3");}
  if((NOM.has(u[0])||/^(you|it)$/.test(u[0]))&&n<6&&!ask&&!/'/.test(raw)&&!u.some(z=>aux(z)||VERB[z]||!KNOWN.has(z)||/(ed|ing)$/.test(z)))return hit(0,"be");
  if(ask&&BE.has(u[0])&&(FEEL.test(u[1]||"")||/^(here|home)$/.test(u[1]||"")||SHORT.has(u[1])&&n===2)&&n<4)return hit(0,"pron");
  return null;
}

const bagOf=t=>[...t].sort().join(" ");
/* ações que pedem mesmo a palavrinha; nas outras ela vem do lugar ou da hora, e o comentário não culpa a ação */
const PAIRS=new Set("wait for|look for|look at|listen to|talk to|talk about|speak to|think about|laugh at|smile at|belong to|agree with|agree about|pay for|ask for|complain about|worry about|depend on|recover from|believe in|invite to|spend on|forget about|make of|write to|read to|lie to|go to|come to|come from|walk to|drive to|run to|fly to|move to|try on|live in|arrive at|arrive in|save for|want to|need to|have to|like to|try to".split("|"));
const ODD_PLURAL={mans:"men|“Homens”",mens:"men|“Homens”",womans:"women|“Mulheres”",womens:"women|“Mulheres”",childs:"children|“Crianças”",childrens:"children|“Crianças”",foots:"feet|“Pés”",feets:"feet|“Pés”",tooths:"teeth|“Dentes”",teeths:"teeth|“Dentes”",mouses:"mice|“Ratos”",persons:"people|“Pessoas”"};
const oddPlural=(u,i)=>{const w=u.slice(Math.max(0,i-1),i+2).find(w=>ODD_PLURAL[w]);if(!w)return "";const [en,pt]=ODD_PLURAL[w].split("|");return `${pt} é *${en}*, sem *-s*. *${cap(w)}* não existe.`;};
const FLAWS={"w:hour":()=>"*Hours* conta quanto tempo passou. A hora do relógio é só *at six* ou *at six o’clock*.","w:already":()=>"“Já” numa afirmação é *already*. *Yet* fica para perguntas e negativas.",goingto:()=>"“Vou fazer” são três partes: *am, is* ou *are*, *going to* e a ação.",phrorder:()=>"*It*, *them*, *me* e *you* ficam entre as duas peças: *turn it off*.","w:which":()=>"“Qual lugar” é *which place*. *Where* já é “em que lugar”.","w:dangerous":()=>"*Danger* é “perigo”. “Perigoso” é *dangerous*.","w:again":()=>"“De novo” é *again*.","w:when":()=>"“O dia em que” é *the day when* ou *the day that*, não *which*.","w:tell":()=>"*Tell* precisa da pessoa: *she told me*. Sem a pessoa, use *say*: *she said*.","w:hope":()=>"“Espero que sim” é *I hope so*. *Wait* é ficar parado esperando.","w:so":(o)=>/hope|think/.test(JSON.stringify(o||""))?"“Que sim” vira *so*: *I hope so*, *I think so*.":"Antes de uma qualidade sozinha, “tão” é *so*: *so rude*. *Such* pede um nome: *such a rude man*.","w:anymore":()=>"“Não … mais” é *not … anymore*, no fim.","w:make":()=>"“Me deixou feliz” é *made me happy*. *Let* é permitir.","w:why":()=>"“O motivo pelo qual” é *the reason why*, não *because*.","w:age":()=>"Idade em inglês é com *be* e *old*: *how old I was*, não *how many years I had*.","w:rightnow":()=>"“Agora mesmo” é *right now*.","w:explain":()=>"*Explain* não leva a pessoa logo depois: *explain it to me*, *explain the rule to me*.","w:much":()=>"Isso não se conta um por um, então é *much*, não *many*.","w:know":()=>"“Saber fazer” é *know how to*: *I know how to swim*.","w:play":()=>"Instrumento se toca com *play*. *Touch* é encostar a mão.","w:still":()=>"“Ainda” que continua é *still*. *Yet* fica para o que ainda não aconteceu.",perfcont:()=>"O *not* fica dentro do *have*: *I have not been sleeping*.",perfcount:(u,i)=>`*${cap(baseOf(u[i]))}* não leva *-ing* aqui: *have ${VERB[baseOf(u[i])]?(Object.keys(VERB).find(w=>VERB[w].some(f=>f.t==="pp"&&f.b===baseOf(u[i])))||"known"):"known"}*.`,"w:right":()=>"“Ter razão” é *be right*, com *was*, *is* ou *are*.","w:during":()=>"*While* pede uma frase com ação. Antes de uma coisa, use *during*: *during the movie*.","w:ever":()=>"“O mais… que eu já vi” é com *ever*. *Never* é “nunca”.","w:time":()=>"“Que horas” é *what time*.","w:asleep":()=>"“Dormindo” é *asleep*, com *was*: *he was asleep*. *With sleep* não se diz.","w:sleep":()=>"“Pegar no sono” é *fall asleep*, com *a* no começo.","w:stress":()=>"*Stressed* é como a pessoa fica. A coisa é *stress*.","w:every":()=>"“Todas as noites” é *every night*, no singular.","w:tonight":()=>"“Hoje à noite” é *tonight*, uma palavra só.","w:pack":()=>"“Fazer as malas” é *pack*.",relwho:()=>"Para pessoas, use *who* ou *that*.",cond2:()=>"Com *would* no resultado, a parte do *if* vai no passado: *if I could*.",passive:(u,i)=>`Depois de *be* vem a terceira forma. *${cap(u[i])}* é o passado comum.`,haveto:()=>"*Have to* é verbo comum, então a pergunta usa *do*: *do I have to…?*",ache:()=>"“Estar com” dor, febre ou tosse é *have*: *I have a headache*.",superl:(u,i)=>`Palavra curta ganha *-est*, sem *most*. Olhe *${u.slice(i,i+2).join(" ")}*.`,quest:(u,i,t)=>`Na pergunta, a ordem muda: primeiro *${t.find(w=>AUX.has(w)||MODAL.has(w)||BE.has(w)||HAVE.has(w))||"do"}*, depois quem faz a ação. Começa com *${nice(t.slice(0,3).join(" "))}*…`,pron:(u,i)=>NOM.has(u[i])?`Depois de *${u[i-1]}*, use *${{i:"me",we:"us",they:"them",he:"him",she:"her"}[u[i]]}*, não *${u[i]}*.`:/^(me|us|you|\w+sel(f|ves))$/.test(u[i])?`O “se” do português não aparece aqui em inglês. Tire o *${u[i]}*.`:"Falta dizer quem ou o quê. O inglês precisa de *it*, *he*, *she*…",tense:(u,i)=>`*${cap(u[i])}* não existe: o passado é *${IRREG[u[i]]?.past}*.`,plur:(u,i)=>oddPlural(u,i)||`Confira singular e plural em *${u.slice(Math.max(0,i-1),i+2).join(" ")}*.`,
  modal:(u,i)=>`Depois de *can*, *should*, *will* e parecidos, o verbo vem puro e sem *to*. Olhe *${u.slice(Math.max(0,i-1),i+1).join(" ")}*.`,shouldhave:()=>"*Should of* não existe. O certo é *should have*.",did:(u,i)=>`O tempo já está marcado antes, então o verbo volta a ser puro. Olhe *${u[i]}*.`,perf:(u,i)=>`Confira a parte com *have*: olhe *${u.slice(Math.max(0,i-1),i+2).join(" ")}*.`,be:(u,i)=>`Confira o verbo *to be*: olhe *${u.slice(Math.max(0,i-1),i+2).join(" ")}*.`,
  s3:(u,i)=>`O verbo não combina com quem faz a ação: *${u.slice(Math.max(0,i-1),i+1).join(" ")}*. *He*, *she* e *it* pedem *-s*; os outros, não.`,neg:(u,i)=>u.some((w,k)=>w==="no"&&VERB[u[k+1]])?"Antes de uma ação, *no* não funciona. Use *do not*, *does not* ou *did not*.":!u.some(w=>AUX.has(w)||BE.has(w)||MODAL.has(w)||HAVE.has(w))&&u.includes("not")?"O *not* precisa de ajuda para negar uma ação: *do not*, *does not* ou *did not*.":`Confira a negação em *${u.slice(Math.max(0,i-1),i+2).join(" ")}*. O inglês nega uma vez só, com *not* ou com *never*.`,to:(u,i)=>`Confira o *to* em *${u.slice(Math.max(0,i-1),i+1).join(" ")}*. Depois de *to*, o verbo fica puro.`,ing:(u,i)=>`Aqui o verbo vai com *-ing*. Olhe *${u.slice(Math.max(0,i-1),i+1).join(" ")}*.`,
  usedto:()=>"O que era e não é mais é *used to* + verbo puro.",art:(u,i)=>`Confira o artigo em *${u.slice(i,i+2).join(" ")}*.`,comp:(u,i)=>`Palavra curta ganha *-er* ou *-est*, sem *more* nem *most*, e “do que” é *than*. Olhe *${u.slice(i,i+2).join(" ")}*.`,asas:()=>"“Tão… quanto” é *as … as*. Com *than*, use *-er* ou *more*.",iff:()=>"Na parte do *if* não vai *will* nem *would*.",prep:(u,i)=>`Confira a preposição em *${u.slice(Math.max(0,i-1),i+2).join(" ")}*.`,
  "w:say":()=>"*Say* não leva a pessoa logo depois. Com a pessoa, use *tell*.",forsince:()=>"“Há” é *ago* para dizer quando foi, *for* para quanto tempo durou e *since* para quando começou.",bornbe:()=>"“Nascer” em inglês é *be born*: *I was born*.",relwhat:()=>"*What* quer dizer “o que” e não liga duas ideias. Use *that* ou *who*.","w:very":()=>"No fim da frase, “muito” é *a lot* ou *very much*.","w:grow-up":()=>"Crescer, para pessoas, é *grow up*: *I grew up in…*","w:whose":()=>"“De quem” é *whose*.","w:parking-lot":()=>"*Parking* sozinho é o ato de estacionar. O lugar é *parking lot*.",extra:(u,i)=>`Sobrou *${u[i]}*. Olhe *${u.slice(Math.max(0,i-1),i+2).join(" ")}*.`,order:(u,i)=>`Confira a ordem em *${u.slice(Math.max(0,i-2),i+1).join(" ")}*.`};
// o que mostrar primeiro: a estrutura da frase antes dos detalhes
const OWN_PT=/\b(meus?|minhas?|teus?|tuas?|seus?|suas?|noss[oa]s?|del[ea]s?)\b/i,OWN_EN=/^(hands?|arms?|legs?|head|hair|eyes?|face|teeth|tooth|foot|feet|mouth|nose|ears?|neck|back|fingers?|toes?|knees?|stomach|heart|skin|paws?|mind|breath|shoulders?|coat|shirts?|sleeves?|shoes?|boots|socks|pants|dress|skirt|hat|jacket|gloves|tie|belt|glasses|clothes|uniform|mother|father|parents|mom|dad|son|sons|daughters?|wife|husband|brothers?|sisters?|children|kids|uncle|aunt|cousins?|grandmother|grandfather|family|friends?|boyfriend|girlfriend|temper|job|life|way)$/;
const RANK="quest neg bornbe passive iff cond2 ifwere cond1 perfever perfnow perf shouldhave didused usedto therebe mustnt mustbe haveto goingto willnow relwhat relwhere relmiss relwho reldouble did modal cont be state ing tense forsince ache superl asas comp beengone whenw ifwhen order to s3 pron poss plur prep art".split(" ");
const rank=(c,bad)=>(bad&&c.p===bad.p?-1:0)+(RANK.includes(c.p)?RANK.indexOf(c.p):/^w:/.test(c.p)?30.5:99);
/* ---------- 3c. Erros de quem está começando ----------
   Só nas frases do Começo, que são curtas: aqui dá para comparar com todas as respostas aceitas e ter certeza.
   Corre depois das equivalências, então frase certa dita de outro jeito já saiu antes. Devolve {i, p, msg} ou null. */
const ADJ="(?:happy|sad|angry|sick|ill|married|tired|hungry|thirsty|busy|wrong|alone|beautiful|expensive|difficult|easy|boring|funny|delicious|empty|dirty|clean|tall|short|old|young|strong|new|small|big|large|long|brown|black|blue|white|good|bad|early|late|heavy|sunny|fast|ready|brave|great|green|red)",ISADJ=new RegExp("^"+ADJ+"$"),
  SO="(?:he|she|it|they|you|we|i|nina|theo|rosa|(?:the|my|your|his|her|our|their|this|that|these|those) (?:\\w+ ){0,1}?\\w+)",NUMS=set("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty"),
  CLASSES=[NUMS,set("who what where when why how"),set("here there"),set("monday tuesday wednesday thursday friday saturday sunday"),set("he she they we i"),set("and or but"),set("midnight midday noon"),set("blue green red black white brown yellow"),set("morning afternoon evening night"),set("on off"),set("some many")];
// o que a pessoa escreveu > o que a frase pede: sentido do que ela escreveu
const NEARLY=set("right>straight longer>wider meet>find place>square grandfather>grandmother grandmother>grandfather few>little ask>answer answer>ask taking>bringing bringing>taking playing>throwing wait>hope wait>expect waited>hoped waited>expected waiting>expecting wife>husband husband>wife happily>happy sadly>sad door>window window>door bedroom>bathroom bathroom>bedroom window>mirror newspaper>headline time>weather weather>time already>ready tall>loud parents>father chicken>kitchen kitchen>chicken full>empty empty>full tomorrow>yesterday yesterday>tomorrow cold>hot hot>cold cheap>expensive expensive>cheap heavy>light early>late late>early above>under before>after after>before skirt>shirt three>tree tree>three mouth>month word>world world>word straight>street soap>soup plane>train");
const MIXUP="wife>husband:esposa;husband>wife:marido;door>window:porta;window>door:janela;bedroom>bathroom:quarto de dormir;bathroom>bedroom:banheiro;window>mirror:janela;newspaper>headline:jornal;time>weather:o tempo do relógio;weather>time:o tempo de chuva e sol;already>ready:já;tall>loud:alto de altura;parents>father:pai e mãe;full>empty:cheio;empty>full:vazio;cold>hot:frio;hot>cold:quente;cheap>expensive:barato;expensive>cheap:caro;heavy>light:pesado;early>late:cedo;late>early:tarde;before>after:antes;after>before:depois;brave>angry:corajoso;medicine>doctor:remédio;medicines>doctors:remédios;port>door:porto;ports>doors:portos;library>book:biblioteca;libraries>books:bibliotecas;pocket>bag:bolso;pencil>pen:lápis;pencils>pens:lápis;great>big:ótimo;bath>bathroom:banho;pineapple>apple:abacaxi;glasses>cups:copos ou óculos;history>story:a matéria História;academy>gym:academia de estudos;proof>test:prova de um fato;count>bill:contar;account>bill:conta de banco;beer>bill:cerveja;tongue>language:a língua da boca;hope>wait:ter esperança;hoping>waiting:ter esperança;tree>three:árvore;three>tree:três;flour>flowers:farinha;flour>flower:farinha;soap>soup:sabão;word>world:palavra;world>word:mundo;mouth>month:boca;skirt>shirt:saia;skirts>shirts:saias;straight>street:reto;dressing>wearing:se vestir;lonely>alone:quem sente solidão;bored>boring:quem está entediado;lately>late:ultimamente;lately>early:ultimamente;easily>easy:facilmente;happily>happy:com alegria;sadly>sad:tristemente;sadness>sad:a tristeza;strength>strong:a força;marriage>married:o casamento;dirt>dirty:a sujeira;sunshine>sunny:a luz do sol;beauty>beautiful:a beleza;difficulty>difficult:a dificuldade;wrongly>wrong:de modo errado;badly>bad:mal;expansive>expensive:que se expande;salt>sugar:sal;plane>train:avião;relatives>parents:parentes;notebook>book:caderno;rise>rice:subir;foot>hand:pé;charge>carry:cobrar ou dar carga;chicken>kitchen:frango;kitchen>chicken:cozinha;erase>turn:apagar com borracha;good>well:bom;second>monday:segundo;jokes>play:piadas;after>now:depois;spoke>said:falou;tomorrow>yesterday:amanhã;yesterday>tomorrow:ontem;anything>something:qualquer coisa;nothing>something:nada;smelling>smiling:cheirando;prove>try:provar um fato;look>see:olhar;directs>drives:dirigir um filme;conductor>driver:o cobrador;england>english:o país;fourth>bedroom:quarto lugar;enter>between:entrar;back>behind:de volta;stays>is:ficar hospedado;boot>boat:bota;only>alone:somente;question>answer:pergunta;answer>question:resposta;grandfathers>grandparents:só os avôs homens;joking>playing:contar piada;cats>dogs:gatos;bad>bed:ruim;lunch>dinner:almoço;today>tomorrow:hoje;tomorrow>today:amanhã".split(";").map(l=>l.split(/[>:]/));
// no Começo, trocas que podem estar certas: aí fica a dúvida, não a certeza
const SOFT=set("get|understand get|buy get|find get|bring see|watch see|visit visit|see make|cook cook|make song|music borrow|use leave|put drop|fall finish|leave come|arrive call|say learn|study slice|cut free|empty kid|boy girl|daughter home|house small|short professor|teacher take|want cafe|coffee cafe|coffe talk|speak speak|talk");
const SUBJ={her:"she",him:"he",them:"they",us:"we",me:"I"};
function easyFlaw(u,ask,raw,s,opts){
  const aux=w=>BE.has(w)||AUX.has(w)||MODAL.has(w)||HAVE.has(w),us=" "+u.join(" ")+" ",n=u.length,pt=(s.pt||"").toLowerCase(),T=opts.map(o=>o.t),every=w=>T.every(t=>t.includes(w)),some=w=>T.some(t=>t.includes(w)),keys=new Set(opts.map(o=>o.k));
  const R=(x)=>new RegExp(x.replace(/ADJ/g,ADJ).replace(/SO/g,SO)),is=x=>R(x).test(us),hit=(p,msg)=>({i:0,p,msg}),be=T.every(t=>t.some(w=>BE.has(w))),noDo=!T.some(t=>t.some(w=>AUX.has(w))),q0=opts[0].p,start="*"+opts[0].t.slice(0,3).join(" ").replace(/^./,c=>c.toUpperCase()).replace(/\bi\b/g,"I")+"*";let m;
  // "he no works", "i no have": no não nega uma ação
  if((m=us.match(/ (i|you|we|they|he|she|nina|theo|rosa) no (\w+) /))&&VERB[m[2]]&&!BE.has(m[2])&&!every("no"))return hit("neg",`Antes de uma ação, *no* não funciona. Use *${opts.map(o=>o.t.find((w,i)=>AUX.has(w)&&o.t[i+1]==="not")).find(Boolean)||(/^(i|you|we|they)$/.test(m[1])?"do":"does")} not*.`);
  // a, an, the soltos no fim
  if(/^(a|an|the)$/.test(u[n-1]))return hit("art",`*${cap(u[n-1])}* vem antes do nome da coisa, nunca no fim da frase.`);
  // resposta curta
  if(/^(sim|não), \S+ ?\S+ ?\S*\.$/.test(pt)&&/^(yes|no)$/.test(u[0])&&n>=3&&n<=4&&(NOM.has(u[1])||/^(it|you)$/.test(u[1]))&&T.every(t=>t[0]===u[0]&&t[2]!==u[2])&&(aux(u[2])||n===3&&/^(like|liked|want|know)$/.test(u[2])))return hit(some("did")?"did":be?"be":"modal",`A resposta curta repete a palavra que abriu a pergunta: *${q0}*`);
  // quem está ou faz: she, não her
  if(m=us.match(/^ (her|him|them|us|me) (?:is|are|am|was|were|has|have|does|do|not) /))return hit("pron",`Antes do verbo é *${SUBJ[m[1]]}*. *${cap(m[1])}* vem depois do verbo.`);
  if(ask&&!/ (that|this|it) (is|was) | (is|was) (that|this|it) /.test(us)&&(m=us.match(R(" (?:is|are|was|were|am) (her|him|them|us|me)(?: ADJ)?(?: here| today| now| home| at \\w+)? $"))))return hit("pron",`Quem está ou é de um jeito é *${SUBJ[m[1]]}*, não *${m[1]}*.`);
  if(m=us.match(/ (she|he|i|they|we|you) (me|him|them|us) (\w+) /))if(VERB[m[3]])return hit("order",`*${cap(m[2])}* vem depois do verbo: *${m[3]} ${m[2]}*.`);
  if(m=us.match(/ (?:with|for|to|see|hear|you|and) (?:hear )?(your|my|their|our) $/))return hit("pron",`*${cap(m[1])}* precisa de uma coisa depois. Aqui é *${{your:"you",my:"me",their:"them",our:"us"}[m[1]]}*.`);
  // idade
  if(/ years /.test(us)&&be&&!T.some(t=>t.some(w=>HAVE.has(w)))&&/ (have|has|had) /.test(us)&&/anos/.test(pt))return hit("be","Idade em inglês é com *be*: *I am twenty*, não *I have twenty years*.");
  // pergunta e negação: be não anda com do
  const d=u.findIndex(w=>/^(do|does|did)$/.test(w)),after=u.slice(d+1),act=after.some((w,k)=>VERB[w]?.some(x=>x.t==="base")&&!BE.has(w)&&!DET.has(after[k-1]||"")&&!ISADJ.test(w)&&!(k===0&&w!=="not"&&false));
  if(d>=0&&ask&&d<=2){
    if(noDo&&/^ (do|does|did) (is|are|was|were|am) /.test(us)||R("^ (?:\\w+ ){0,2}(?:do|does|did) SO (?:is|are|was|were|am) ").test(us)||/^(is|are|was|were)$/.test(after[1]||"")&&/^(that|this|it|he|she|they|you)$/.test(after[0]))return hit("quest",`Com *is* e *are* a pergunta não leva *do*: ${start}…`);
    if(/ (?!going|morning|evening)\w+ing /.test(" "+after.join(" ")+" ")&&!act&&T.every(t=>t.some(w=>BE.has(w)))||/ going /.test(" "+after.join(" ")+" ")&&noDo)return hit("quest",`Com o verbo em *-ing*, a pergunta abre com *am*, *is* ou *are*: ${start}…`);
    if(be&&noDo&&!act)return hit("quest",`Aqui a pergunta é com *be*, sem *do*: ${start}…`);
  }
  if(m=us.match(R(" (do|does|did) not (?:a |an |the |very |much |near |here |together |ADJ )")))if(be)return hit("neg",`Aqui a negação é com *be*, sem *do*: *is not*, *was not*.`);
  if(!ask&&(m=us.match(R(" did (ADJ) "))))return hit("be",`*Did* não quer dizer “era” ou “estava”. Aqui é *${opts[0].t.find(w=>BE.has(w))||"was"}*.`);
  if(!ask&&d>0&&u[d]==="did"&&u[d+1]!=="not"&&VERB[u[d+1]]?.some(x=>x.t==="past")&&!VERB[u[d+1]].some(x=>x.t==="base"))return hit("did",`Em frase afirmativa, o passado vai sozinho, sem *did*: *${u[d+1]}*.`);
  if(m=us.match(/ no (can|is|are|am|was|were|do|does|did|came|went|has|have|like|likes|want|wants|know|knows) /))return hit("neg",`Quem nega é *not*, depois de *${/^(can|is|are|am|was|were)$/.test(m[1])?m[1]:"do, does ou did"}*. *No* não faz esse papel.`);
  // ordem da pergunta
  if(ask&&/^(who|what|where|when|why|how)$/.test(u[0])&&n>2&&n<8&&/^(is|are|was|were)$/.test(u[n-1])&&T.some(t=>BE.has(t[1])||BE.has(t[2])))return hit("quest",`Na pergunta, *${u[n-1]}* vem antes da pessoa ou da coisa: ${start}…`);
  if(ask&&/^(is|was)$/.test(u[0])&&T.every(t=>t[1]==="it")&&u[1]!=="it"&&!DET.has(u[1]))return hit("pron","Falta o *it* depois de *is*. Hora, dia e tempo sempre levam *it*.");
  if(ask&&is("^ (?:is|are|was|were) (?:ADJ|here) (?:the|your|my|his|her|this|that|these|those) "))return hit("quest",`Primeiro *is*, depois a coisa, e só então como ela é: ${start}…`);
  // there is, there are
  if(/(^|[^\p{L}])há([^\p{L}]|$)/u.test(pt)){
    if(!/how many \w+ (do|does) /.test(us)&&/ (do|does) (?:it |they )?have | there (is|are) (no |not )?have |^ (?:have|has) | how many \w+ have | what have /.test(us)||/ (have|has) (?:in|on|under|there) /.test(us))return hit("therebe","“Há” e “tem” no sentido de existir é *there is* para um e *there are* para vários.");
    if(m=us.match(/ (?:there is|is there) (?:some |many |two |three |any |a lot of |lots of |beautiful )?(people|persons|men|women|children|kids|\w+[^su]s) /))if(!/^(this|bus)$/.test(m[1]))return hit("therebe",`*${cap(m[1])}* são vários, então é *there are*.`);
    if(ask&&/^ there (is|are) /.test(us))return hit("quest","Na pergunta, troque a ordem: *Is there…?*, *Are there…?*");
  }
  // sujeito repetido
  if(!/[,;.!?].*\w/.test(raw)&&(m=us.match(/^ (?:the|my|your|his|her|our|this|that|rosa|nina|theo) (?:\w+ ){1,3}?(it|he|she|they) (?:is|are|was|were|has|does|did|not|\w+s|\w+ed) /))&&!T.some(t=>t.includes(m[1]))&&!/ (that|when|because|if|who) /.test(us))return hit("pron",`Já disse quem é. Não repita com *${m[1]}*.`);
  // a + como a coisa é
  if((m=us.match(R(" (?:am|is|are|was|were|not) (?:very )?(an?) (?:very )?(ADJ) (?=$|and |but |today |now |in |at |because )")))&&!some(m[1]+" "))return hit("art",`*${cap(m[2])}* sozinho não leva *a*. O *a* só entra com uma coisa depois: *${/^[aeiou]/.test(m[2])?"an":"a"} ${m[2]} ${/^(black|white|red|blue|green|yellow|brown|new|cheap|expensive|big|small|good|bad|clean|dirty|fast|slow|cold|hot|warm|long|heavy|light|empty|full|wet|dry|dark|orange|gray)$/.test(m[2])?"car":"man"}*.`);
  // tamanho, cor e jeito antes da coisa; não vão para o plural
  for(let i=1;i<n;i++)if(ISADJ.test(u[i])&&!ISADJ.test(u[i-1])&&T.some(t=>t.some((w,k)=>w===u[i]&&t[k+1]===u[i-1]))&&!T.some(t=>t.some((w,k)=>w===u[i-1]&&t[k+1]===u[i]))&&!DET.has(u[i-1])&&!BE.has(u[i-1])&&!PRON.has(u[i-1])&&!(be&&!u.some(w=>BE.has(w)))&&!/^(and|but|or|very)$/.test(u[i-1]))return hit("order",`Como a coisa é vem antes dela: *${u[i]} ${u[i-1]}*.`);
  if(m=us.match(/ (dirties|happies|braves|bigs|beautifuls|olds|talls|empties|sads|expensives|difficults|youngs|strongs|smalls|blacks|longs|shorts|brokens|easies|funnies) /))return hit("plur","A palavra que diz como a coisa é nunca vai para o plural em inglês.");
  if((m=us.match(R(" much (ADJ) ")))&&!/ (too|so|how|not) much /.test(us))return hit("w:"+wordKey("very",s),`“Muito” antes de *${m[1]}* é *very*. *Much* é para quantidade.`);
  // singular e plural
  if(m=us.match(/ (a|an|this|that|one) (?:\w+ )?(men|women|people|children|feet|teeth) /))if(!(m[1]==="that"&&/ (know|say|think) that /.test(us)))return hit("plur",`*${cap(m[2])}* são vários. Um só é *${{men:"man",women:"woman",people:"person",children:"child",feet:"foot",teeth:"tooth"}[m[2]]}*.`);
  {const many=T.every(t=>t.some(w=>/^(these|those)$/.test(w))&&!t.some(w=>/^(this|that)$/.test(w))),one=T.every(t=>t.some(w=>/^(this|that)$/.test(w))&&!t.some(w=>/^(these|those)$/.test(w))),x=u.find(w=>/^(this|that|these|those)$/.test(w));
    if(x&&many&&/^th(is|at)$/.test(x)&&!u.some(w=>/^th[eo]se$/.test(w))||x&&one&&/^th[eo]se$/.test(x))return hit("plur","*This* e *that* são para um. *These* e *those* são para vários.");
    if(many&&/ (?:these|those) (?:is|was) /.test(us))return hit("be","*These* e *those* andam com *are*.");}
  if(/^ (people|children|men|women|kids) (is|was|has) | (people|children|men|women|kids) (is|was) /.test(us))return hit("be","São várias pessoas, então é *are*.");
  // dele e dela
  if(/\bdele\b/.test(pt)&&!/\bdela\b/.test(pt)&&u.includes("her")&&!u.includes("his")&&some("his")&&!some("her"))return hit("poss","“Dele” é *his*. *Her* é “dela”.");
  if(/\bdela\b/.test(pt)&&!/\bdele\b/.test(pt)&&u.includes("his")&&!u.includes("her")&&some("her")&&!some("his"))return hit("poss","“Dela” é *her*. *His* é “dele”.");
  // ontem com verbo no presente
  if(/ (yesterday|last (?:week|month|year|night|monday|sunday)) /.test(us)&&T.every(t=>t.some(w=>w==="did"||BE.has(w)&&/^w/.test(w)||VERB[w]?.some(x=>x.t==="past")))&&!u.some(w=>/^(did|was|were|had)$/.test(w)||VERB[w]?.some(x=>x.t==="past")))return hit("tense",`Já passou, então o verbo muda: *${opts[0].t.find(w=>VERB[w]?.some(x=>x.t==="past")||/^(was|were|did)$/.test(w))||"did"}*.`);
  // going to sem am, is, are
  if(/ (who|i|he|she|we|they|you) (not )?going /.test(us)&&!u.some(w=>BE.has(w)))return hit("goingto","Falta o *am*, *is* ou *are* antes de *going*.");
  // saber fazer
  if(some("can")&&(m=us.match(/ (know|knows) (?:to )?(\w+) /))&&VERB[m[2]]?.some(x=>x.t==="base")&&m[2]!=="how")return hit("modal",`Saber fazer é *can*: *can ${m[2]}*.`);
  // hora, dia e frequência
  if(/ (and|e) half /.test(us)&&!some("and"))return hit("w:half","“E meia” é *thirty* depois da hora, *seven thirty*, ou *half past* antes dela, *half past seven*.");
  if(!some("hours")&&!some("hour")&&(m=us.match(/(?<! in) (\w+) hours? /))&&NUMS.has(m[1]))return hit("w:"+wordKey("hour",s),"*Hours* conta quanto tempo dura. Para dizer que horas são, é *o'clock*, ou só o número.");
  if(ask&&/^ what hours? /.test(us)&&every("time"))return hit("w:"+wordKey("time",s),"Para perguntar a hora, é *What time…?*");
  if((m=us.match(/ at the (\w+) \$?/))&&NUMS.has(m[1])&&!T.some(t=>t.join(" ").includes("at the ")))return hit("art","Antes da hora não vai *the*: *at "+m[1]+"*.");
  if((m=us.match(/ the (monday|tuesday|wednesday|thursday|friday|saturday|sunday) /))&&!some("the"))return hit("art","Dia da semana vai sem *the*.");
  if((m=us.match(/ (?:there are|there were) many (\w+) in /))&&T.some(t=>t.includes(m[1].replace(/y$/,"ies"))&&!t.includes(m[1])))return hit("plur","Depois de *many*, a palavra vai no plural.");
  if(/ middle night /.test(us))return hit("w:midnight","“Meia-noite” é uma palavra só: *midnight*.");
  if(!some("the")&&/ (on|in|at) the night /.test(us)||/ on the night /.test(us)&&!T.some(t=>t.join(" ").includes("on the night")))return hit("prep","“À noite” é *at night*, sem *the*.");
  if(/tod[oa]s? /.test(pt)&&every("every")&&(m=us.match(/ all (?:the )?(days?|years?|nights?|months?|mornings?|sundays?|weeks?|afternoons?) /)))return hit("w:every","“Todo dia” e “toda noite” são *every day*, *every night*. *All day* é “o dia inteiro”.");
  if(!u.some(w=>AUX.has(w)||HAVE.has(w)||MODAL.has(w))&&(m=us.match(/ (\w+) (never|always) /))&&VERB[m[1]]&&!BE.has(m[1])&&T.some(t=>/ (never|always) (?!am|is|are)\w+ /.test(" "+t.join(" ")+" ")))return hit("order",`*${cap(m[2])}* vem antes do verbo: *${m[2]} ${m[1]}*.`);
  if(/ never (do|does|did) not | (do|does|did) not never /.test(us))return hit("neg","*Never* já nega sozinho, sem *don't* e sem *doesn't*.");
  if((m=us.match(/ (?!is|are|have|has|do|does)\w+ no (\w+) /))&&VERB[m[1]]&&!some("no")&&!DET.has(m[1]))return hit("neg","Quem nega é *do not*, *does not* ou *did not*. *No* não faz esse papel.");
  if(ask&&/^ (what|where|who) there (is|are) /.test(us))return hit("quest",`Na pergunta, *is* vem antes: ${start}…`);
  if((m=us.match(/ of (her|him|them|me|you|us) /))&&some({her:"her",him:"his",them:"their",me:"my",you:"your",us:"our"}[m[1]])&&!some("of"))return hit("poss",`O dono vem antes da coisa: *${{her:"her",him:"his",them:"their",me:"my",you:"your",us:"our"}[m[1]]}*, e depois a coisa.`);
  if(m=us.match(/ the (nina|theo|rosa)('s)? /))return hit("art","Nome de gente não leva *the*.");
  if((m=us.match(/ the (english|soccer) /))&&!some("the"))return hit("art",`*${cap(m[1])}* aqui vai sem *the*.`);
  if(/ an? (\w+ )?hair /.test(us))return hit("art","*Hair* não leva *a*: é o cabelo todo.");
  if(m=us.match(/^ (?!it |there ).* and (i|he|she) (am|is) /))if(be&&!ask&&!u.slice(0,u.indexOf("and")).some(w=>BE.has(w)||VERB[w]))return hit("be","Duas pessoas juntas valem por “nós” ou “eles”: *are*.");
  if(m=us.match(/ very (\w+(?:er|est)) /))if(ISADJ.test(m[1].replace(/(gg|i)?e(r|st)$/,x=>x[0]==="g"?"g":x[0]==="i"?"y":""))||ISADJ.test(m[1].replace(/e(r|st)$/,"")))return hit("comp",`Com *very*, a palavra fica simples, sem *-er* nem *-est*.`);
  // palavrinhas que o português empurra
  if(m=us.match(/ (?:touch|touches|touched) (in|on) /))return hit("prep",`*Touch* não leva *${m[1]}*: *touch the water*.`);
  if(m=us.match(/ (?:remember|remembers|remembered) (?:well )?of /))return hit("prep","*Remember* não leva *of*: *remember your name*.");
  if(/ (?:walk|walks|walked|go|went) until /.test(us))return hit("prep","Andar “até” um lugar é *to*: *walk to the station*. *Until* é para tempo.");
  if(every("for")&&!u.includes("for")&&/ look(s|ing|ed)? (?:my|your|his|her|the|a|this|$)/.test(us))return hit("prep","Procurar é *look for*, com as duas palavras.");
  if(every("for")&&!u.includes("for")&&/ wait(s|ing|ed)? (?:me|you|him|her|us|them|my|your|the|a)( |$)/.test(us))return hit("prep","Esperar alguém ou algo é *wait for*.");
  if(m=us.match(/ in (?:the )?(soon|outside|later|(?:last|next)(?= (?:week|month|year|night|monday|sunday)))/))if(!some("in")||!/^(last|next)$/.test(m[1])||!T.some(t=>t.some((w,k)=>w==="in"&&(t[k+1]===m[1]||t[k+2]===m[1]))))return hit("prep",`*${cap(m[1])}* vem sem *in*.`);
  if(!some("for")&&(m=us.match(/ (give|gives|gave|show|shows|showed|bring|smile|smiles|smiled) .*for (me|you|him|her|us|them) $/)))return hit("prep",`Com *${m[1]}*, “para” é *to*: *${m[1]} … to ${m[2]}*.`);
  if(/ (?:by|on|in|at) (?:the )?side of /.test(us))return hit("prep","“Ao lado de” é *next to*.");
  if(/ (?:feel|feels|felt) (?:me|myself|himself|herself) | exercise (?:himself|herself|myself|me) /.test(us))return hit("pron","O “se” e o “me” do português não aparecem aqui em inglês.");
  if((m=us.match(/ (?:leg|legs|light|number|driver|door|price|train|homework) of (\w+) /))&&KNOWN.has(m[1])&&!DET.has(m[1])&&!/^(my|your|his|her|our|their|this|that|nina|theo|rosa|today|mine|two|three|cars|houses)$/.test(m[1]))return hit("art",`Falta o *the* antes de *${m[1]}*.`);
  if(/ (fastly|goodly) /.test(us))return hit("w:"+wordKey("fast",s),"*Fastly* não existe. *Fast* já quer dizer “rápido” e “rapidamente”.");
  if(some("but")&&!u.includes("but")&&/ more (?:i|it|he|she|we|they|is|am|the) /.test(us))return hit("w:but","“Mas” é *but*. *More* é “mais”.");
  // palavra parecida, de outro sentido
  for(const [a,b,z] of MIXUP)if(u.includes(a)&&!u.includes(b)&&some(b)&&!some(a))return hit("w:"+wordKey(b,s),`*${cap(a)}* é “${z}”. Aqui é *${dayCap(b)}*.`);
  // uma palavra só trocada por outra do mesmo grupo: número, dia, pergunta, aqui e ali
  for(let i=0;i<n;i++)for(const c of CLASSES)if(c.has(u[i]))for(const w of c)if(w!==u[i]&&keys.has([...u.slice(0,i),w,...u.slice(i+1)].join(" ")))return hit(/^(who|what|where|when|why|how)$/.test(w)?"quest":NOM.has(w)?"pron":"w:"+wordKey(w,s),`Aqui não é *${u[i]==="i"?"I":u[i]}*, é *${w==="i"?"I":w}*.`);
  // só falta um a, an ou the
  for(const o of opts)if(o.t.length===n+1){const k=o.t.findIndex((w,j)=>w!==u[j]);if(/^(a|an|the)$/.test(o.t[k])&&!(k===0&&/s$/.test(u[0]))&&o.t.slice(k+1).join(" ")===u.slice(k).join(" "))return hit("art",`Falta *${o.t[k]}* antes de *${o.t[k+1]}*.`);}
  return null;
}
/* ---------- 4. Achar a causa ---------- */
const cache=new Map();
function accepted(s){                          // respostas aceitas já abertas, sem repetir
  if(!cache.has(s.en)){const seen=new Set();cache.set(s.en,expand(s.en).map(p=>{const t=tokens(p);return {p:(p[0].toUpperCase()+p.slice(1)).replace(/ +([.,!?])/g,"$1").replace(/\bcan not\b/g,"cannot").replace(/\bCan not\b/g,"Cannot"),t,k:t.join(" ")};}).filter(o=>!seen.has(o.k)&&seen.add(o.k)));}
  return cache.get(s.en);
}
const hasRel=p=>/\{(who|that|which)\|/.test(p)||/\{(who|that|which) (is|was|are|were)\|/.test(p)||/\bwhere (I|we|she|he|there|they|you)\b/.test(p)&&!/show me where|\?$/.test(p)||/everything \{that/.test(p);
/* pares em que o inglês aceita os dois naquela frase: vira "talvez", com a diferença, e não erro */
const RIDE="bus|buses|train|trains|plane|taxi|taxis|cab|cabs|subway|metro|tram|ferry|flight|flights|elevator",KIN=(l,k)=>x=>l.split(" ").includes(x)?k+(/ing$/.test(x)?"G":/(s|es)$/.test(x)?"S":/^(took|taken|caught|got|gotten|won|saw|seen|looked|changed|moved)$/.test(x)?"D":"B"):null;
const EITHER=[
  [new RegExp(` (\\w+) (?=(?:(?:the|a|an|my|your|his|her|our|their|this|that|another) )?(?:\\w+ )?(?:${RIDE}) )`,"g"),KIN("take takes taking took taken catch catches catching caught","T"),()=>"*Catch* e *take* servem para ônibus, trem e avião. O curso treina a outra."],
  [/ (?:(see)|(look) at)(?<=(?:to|come|and|us) (?:see|look at)) (?=\w)(?!me |you |him |her |us |them |it |(?:the |a |my |your )?(?:\w+ )?(?:movie|film|show|play|doctor|dentist|friends?|family|mother|father) )/g,()=>"V",()=>"*Look at* é olhar com atenção, e *see* é ver. Aqui os dois servem."],
  [/ (\w+) (?=(?:(?:the|a|an|my|your|his|her|this|that) )?(?:\w+ )?(?:scholarships?|prizes?|awards?|grant|medals?) )/g,KIN("get gets getting got gotten win wins winning won","W"),()=>"*Win* também serve para bolsa e prêmio. O curso treina a outra."],
  [/ (\w+) (?=(?:(?:my|your|his|her|their|our) )?(?:careers?|jobs?|professions?) )/g,KIN("change changes changing changed move moves moving moved","C"),()=>"*Move* é mais para lugar. De profissão ou de carreira, o comum é *change*."],
  [/(?<= (?:the|this|that|big)) (move|change) (?=$)/g,()=>"M",()=>"*The move* é a mudança de casa ou de lugar. Uma mudança qualquer é *the change*."]];
function eitherWay(r,s){
  const us=" "+(r.u||[]).join(" ")+" ",K=(x,re,to)=>x.replace(re,(m,...g)=>{const w=g.find(v=>typeof v==="string"&&v&&!/ /.test(v)),k=w&&to(w);return k?` ${k} `:m;});
  if(!r.u)return "";
  for(const [re,to,tip] of EITHER){const a=K(us,re,to);if(a!==us&&accepted(s).some(o=>{const x=" "+o.t.join(" ")+" ";return x!==us&&K(x,re,to)===a;}))return tip();}
  return "";
}
function analyze(resp,s){                      // "the car of my father" → my father's car
  const m=resp.toLowerCase().match(/\bthe (\w+) of (my|your|his|her|our|their) (\w+)\b/);
  if(m&&m[1]!=="name"){
    const right=accepted(s).find(o=>o.t.join(" ").includes(`${m[2]} ${m[3]}'s ${m[1]}`));
    if(right&&!accepted(s).some(o=>o.k.includes(`the ${m[1]} of ${m[2]}`))){
      const r=compare(resp.toLowerCase().replace(m[0],`${m[2]} ${m[3]}'s ${m[1]}`),s);
      if(r.state==="certa"||r.causes?.length||r.state==="detalhe")return {...r,state:"errada",alt:"",u:tokens(resp),e:null,causes:[{p:"poss",msg:`O dono vem antes, com *'s*: *${m[2]} ${m[3]}'s ${m[1]}*.`},...r.causes.filter(c=>c.p!=="poss")]};
    }
  }
  let r=compare(resp,s);
  if(r.state==="nao-reconhecida"){const x=/\bexplain(?:s|ed|ing)? (me|us|him|them)\b/i.exec(resp);if(x&&accepted(s).some(o=>/\bexplain/.test(o.k)))r={...r,state:"errada",causes:[{p:"w:explain",own:true,msg:`*Explain* não leva a pessoa logo depois. A pessoa vem no fim, com *to*: *explain it to ${x[1].toLowerCase()}*.`}]};}
  if(!/^(vazia|certa|detalhe)$/.test(r.state)){const o=turnedAround(resp,s);if(o)r={state:"certa",right:o.p,causes:[],spell:[],u:tokens(resp),t:o.t,e:[]};}
  if(/^(certa|detalhe|talvez)$/.test(r.state)||r.state==="errada"&&r.causes?.every(c=>SOFT_MSG.test(c.msg))){const c=alwaysWrong(resp,s);if(c)return {...r,state:"errada",tip:undefined,alt:"",causes:[c]};}
  if(r.state==="errada")r=clearer(r,s);
  if(r.state==="talvez"&&!r.tip&&r.e)r={...r,tip:doubtTip(r)};
  // "Yes, I'm." e "I know where they're.": no fim da frase, o verbo não se encurta
  if(/^(certa|detalhe)$/.test(r.state)&&/\b(i['’]m|(you|we|they)['’](re|ve)|(he|she|it|there|that)['’]s|(i|you|he|she|it|we|they)['’](ll|d))[\s.!?]*$/i.test(resp))return {...r,state:"errada",alt:"",causes:[{p:"be",msg:`No fim da frase, o verbo não se encurta: *${r.right}*`}]};
  /* "comece com Had": a frase certa por outro caminho não treina o que foi pedido */
  const cue=unitNo(s)>22&&/^(certa|detalhe|talvez)$/.test(r.state)&&/comece com ([A-Z][\w' ]*)/.exec(s.nota||"");
  if(cue){const u=tokens(resp),opts=accepted(s);if(!opts.some(o=>o.t[0]===u[0])){const own=ruled(" "+u.join(" ")+" "," "+opts[0].k+" ",opts,unitNo(s));
    return {...r,state:"errada",alt:"",u,e:null,causes:[{p:own?own.p:T_FIND(s),msg:own?own.msg:`A frase existe, mas aqui o pedido é começar com *${cue[1]}*.`}]};}}
  /* a resposta serve em inglês, só não é a palavra da unidade: vai como "pode estar certa", com o aviso. Quando o pedido dizia qual usar, continua sendo erro */
  if(r.state==="errada"&&!r.spell?.length){const w=eitherWay(r,s);if(w)return {...r,state:"talvez",causes:[],tip:w};}
  if(r.state==="errada"&&late(s)&&!s.exact&&!(s.serie==="M"&&r.causes?.some(c=>c.p==="w:"+s.w[0].split(":")[1]))&&r.causes?.length&&r.causes.every(c=>SOFT_MSG.test(c.msg))&&!r.spell?.length&&(r.causes.every(c=>/^A frase existe\. /.test(c.msg))||!/comece com|expressão|\buse\b|diga|uma palavra|respondendo|amig|colega|formal|= and|= …/.test(s.nota||"")&&!(r.e||[]).some(x=>x.b&&(x.b.length>2||x.b==="so")&&(s.nota||"").toLowerCase().includes(x.b))))return {...r,state:"talvez",tip:r.causes[0].msg,causes:[]};
  return r;
}
const SOFT_MSG=/^(Serve|Certo), mas|^A frase existe\. |^\*[^*]+\* também (serve|é|existe)\b(?!.*soa como)/;
function compare(resp,s){
  // "I'd finished" só pode ser "I had finished": depois de would vem o verbo simples
  resp=resp.replace(/(\w)['’‘`´]d (?=(?:(?:not|never|already|just|always|only|really) )?([a-z]+))/gi,(m,c,w)=>(VERB[w.toLowerCase()]||[]).some(f=>f.t==="pp")&&!VERB[w.toLowerCase()].some(f=>f.t==="base")?c+" had ":m);
  const u0=tokens(resp);
  if(!u0.length)return {state:"vazia"};
  // "she's" pode ser "she is" ou "she has"; "my father's working" é "my father is working"
  const opts=accepted(s),raw=resp.replace(/[’‘`´]/g,"'"),has=/\b(he|she|it|who|what|that|there|where)'s\b/i,all=variants(u0);
  if(has.test(raw))all.splice(1,0,...variants(tokens(raw.replace(new RegExp(has.source,"gi"),"$1 has"))));
  // "Who is picking you up?" também fala do futuro, igual a "is going to pick"
  if(/ (am|is|are) going to | will /.test(" "+opts.map(o=>o.k).join(" ")+" "))for(let i=1;i<u0.length&&i<7;i++){const g=(VERB[u0[i]]||[]).find(f=>f.t==="ing"),be=u0.slice(Math.max(0,i-2),i).find(w=>/^(am|is|are)$/.test(w));
    if(g&&be&&g.b!=="go"&&(TIME.test(u0.slice(-1)[0])||/^(who|when|what|where)$/.test(u0[0]))){all.push([...u0.slice(0,i),"going","to",g.b,...u0.slice(i+1)]);break;}}
  const ask=/^[^.!?]*\?/.test(s.en);let bad=flaw(u0,ask,raw);
  // "our friendship begun": a terceira forma sozinha não faz passado
  if(!bad){const i=u0.findIndex((w,k)=>/^(begun|sung|swum|rung|sunk)$/.test(w)&&!u0.slice(Math.max(0,k-4),k).some(x=>HAVE.has(x)||BE.has(x)||x==="get"||x==="got"));if(i>0){const v=VERB[u0[i]]?.find(f=>f.t==="pp"),p=v&&PAST(v.b);if(p)bad={i,p:"tense",msg:`*${cap(u0[i])}* só anda com *have* ou *be*. O passado sozinho é *${p}*.`};}}
  let best=null;
  for(const u of all){const k=u.join(" "),hit=opts.find(o=>o.k===k);if(hit){best={d:0,e:[],u,t:hit.t,p:hit.p};break;}}
  // erro conhecido da unidade: nenhuma equivalência geral pode dar a frase por certa ("the car stole yesterday")
  if(!best&&!bad&&unitNo(s)>22)bad=ruled(" "+u0.join(" ")+" "," "+opts[0].k+" ",opts,unitNo(s));
  if(!best&&/\w's\b/.test(raw))for(const v of [" is"," has"])for(const u of variants(tokens(raw.replace(/(\w)'s\b/g,"$1"+v)))){const k=u.join(" "),hit=opts.find(o=>o.k===k);if(hit&&!best)best={d:0,e:[],u,t:hit.t,p:hit.p};}
  if(!best&&/'d\b/i.test(raw)&&opts.some(o=>o.t.includes("had"))){const n=raw.match(/\w'd\b/gi).length;all.splice(1,0,...Array.from({length:Math.min(8,2**n)-1},(_,m)=>{let k=0;return variants(tokens(raw.replace(/(\w)'d\b/gi,(x,a)=>(m+1)>>k++&1?a+" had":x)));}).flat());for(const u of all){const k=u.join(" "),hit=opts.find(o=>o.k===k);if(hit){best={d:0,e:[],u,t:hit.t,p:hit.p};break;}}}   // "she'd left" é "she had left"
  if(!best&&!s.exact){                          // outra palavra que vale o mesmo (no ditado, não: ali vale o que foi ouvido)
    const ev=/\b(ever|never)\b/.test(s.en),mine=new Set((/\w's\b/.test(raw)?[...all,tokens(raw.replace(/(\w)'s\b/g,"$1 is"))]:all).flatMap(u=>{           // na fala, "got stolen" vale "was stolen"
      const g=u.findIndex((w,k)=>/^(got|gets|get)$/.test(w)&&u[k+1]!=="born"&&VERB[u[k+1]]?.some(f=>f.t==="pp"));
      const d=u.indexOf("did"),k=u.indexOf("get");if(d>=0&&k>d&&u[k+1]!=="born"&&VERB[u[k+1]]?.some(f=>f.t==="pp"))return [u,...["was","were"].map(b=>u.map((w,i)=>i===d?b:w).filter((w,i)=>i!==k))];
      return g<0?[u]:[u,...(u[g]==="got"?["was","were"]:u[g]==="gets"?["is"]:["are"]).map(b=>u.map((w,k)=>k===g?b:w))];
    }).flatMap(u=>{const k=canon(u.join(" "),ev);return / (i|we|me|us) /.test(" "+k+" ")?[k,k.replace(/\b(my|our)\b/g,"the"),k.replace(/\b(my|our)\b/,"the")]:[k];})),hit=opts.find(o=>mine.has(o.c||(o.c=canon(o.k,ev))));
    if(hit)best={d:0,e:[],u:u0,t:hit.t,p:hit.p};
    if(!best&&!bad&&!/\ba (?=[aeio](?!ne\b|nce\b|uro)|hour|hon(?:est|ou?r)|u(?!ni|s[eu]))|\ban (?=[^aeiouh\W]|uni|one\b|h(?!our|onest|onou?r))/.test(all[0].join(" "))){                           // equivalências do curso inteiro, só para frase sem erro reconhecido
      if(!opts.all){opts.all=new Map();common(opts.map(o=>o.c)).forEach((k,i)=>opts.all.has(k)||opts.all.set(k,opts[i]));}
      const o=common([...mine,...others(all,opts).map(u=>canon(u.join(" "),ev))]).map(k=>opts.all.get(k)).find(Boolean);
      if(o)best={d:0,e:[],u:u0,t:o.t,p:o.p};
    }
  }
  if(!best&&!bad&&/^c/.test(s.id))bad=easyFlaw(u0,ask,raw,s,opts);
  // opostos e palavras parecidas nas frases do Seguinte
  if(!best&&!bad&&!/^c/.test(s.id))for(const [a,b,z] of MIXUP)if(NEARLY.has(a+">"+b)&&u0.includes(a)&&!u0.includes(b)&&opts.some(o=>o.t.includes(b))&&!opts.some(o=>o.t.includes(a))){bad={i:u0.indexOf(a),p:"w:"+wordKey(b,s),msg:`*${cap(a)}* é “${z}”. Aqui é *${dayCap(b)}*.`};break;}
  // “it's ready”: sem particípio depois, *'s* é *is*, e não *has*
  if(!best)for(const u of [...(/\w's (?!\w+(?:ed|en)\b|been\b|gone\b|got\b)/.test(raw)&&has.test(raw)?variants(tokens(raw.replace(/\b(he|she|it|who|what|that|there|where)'s\b/gi,"$1 is"))).slice(0,4):[]),...all.slice(0,4),...(/\w's (?:\w+ing|been|gone|\w+(?:ed|en))\b/.test(raw)?[tokens(raw.replace(/(\w)'s\b/g,"$1 is"))]:[])])for(const {p,t} of opts){
    const r=align(u,t),n=r.d-(r.d&&bagOf(u)===bagOf(t)?.6:0);      // as mesmas palavras fora de ordem: é desta frase que o aluno está perto
    if(!best||n<best.n-1e-9)best={...r,u,t,p,n};
  }
  if(best.d===0&&+s.unit>17&&/^come back/i.test(s.model)&&/^go back/i.test(raw))return {state:"errada",right:best.p,alt:"",causes:[{p:"phrasal",msg:"*Go back* é voltar para lá. Voltar para perto de quem fala é *come back*.",sure:true}],u:best.u,t:best.t,e:best.e};
  const {u,t,e}=best;
  if(best.d===0){
    const alt=opts.find(o=>o.k!==best.t.join(" "));
    return {state:"certa",right:best.p,alt:alt?alt.p:"",causes:[],u,t,e};
  }
  const causes=[],spell=[],q=/\?$/.test(s.en),rel=hasRel(s.en);
  const add=(p,msg,...ed)=>{ed.forEach(x=>{x.done=true;x.p=p});const had=causes.find(c=>c.p===p);if(had)had.ed.push(...ed);if(!causes.some(c=>c.p===p))causes.push({p,msg:msg.replace(/\*[^*]*\*/g,nice),ed:[...ed]});};
  const left=k=>e.filter(x=>!x.done&&(!k||x.k===k));
  const before=(j,S,n=4)=>{for(let k=j-1;k>=Math.max(0,j-n);k--)if(S.has(t[k]))return t[k];return "";};
  const us=" "+u.join(" ")+" ",ts=" "+t.join(" ")+" ";
  const phrase=(j,a=1,b=1)=>{let z=j+b+1;while(z<t.length&&/^(the|a|an|my|your|his|her|our|their|this|these|not)$/.test(t[z-1]))z++;return "*"+nice(t.slice(Math.max(0,j-a),z).join(" "))+"*";};

  // é feito, foi feito: be + terceira forma
  const P2=w=>PPS(w)||/^(broken|hurt|closed)$/.test(w)&&t.includes("by");
  for(const bp of t.map((w,j)=>j).filter(j=>/^(am|is|are|was|were)$/.test(t[j])&&[1,2,3,4].some(k=>P2(t[j+k])&&(k===1||q||k===2&&/^(not|never|also|always)$/.test(t[j+1]))))){
  const vp=t.findIndex((w,j)=>j>bp&&P2(w));
  // estar acostumado: be used to + -ing ou nome, que não é "ser usado"
  if(t[vp]==="used"&&t[vp+1]==="to"&&/ing$|^(it|this|that|the|my|your|his|her|being|cold|heat)$/.test(t[vp+2]||"")){
    const w=left("sub").find(x=>x.j===vp&&/^(use|uses|using|accustom|costumed|customed)$/.test(x.a));
    if(w)add("usedto",`“Estar acostumado” é *be **used** to*, com *d*: *${t[bp]} used to ${t[vp+2]}*.`,w);
    continue;
  }
  if(vp>0&&!t.slice(bp+1,vp).some(w=>/ing$/.test(w)&&VERB[w])){
    const v=t[vp],born=v==="born",b=baseOf(v),point=born?"bornbe":"passive",part=vp===bp+1?`*${t[bp]} ${v}*`:t[bp+1]==="not"?`*${t[bp]} not ${v}*`:`*${t[bp]}* … *${v}*`;
    const same=x=>x.k==="sub"&&x.j===vp&&x.a!==v&&(born?/^born/.test(x.a):baseOf(x.a)===b||IRREG[x.a]?.b===b||shared(x.a,v)||x.a===v+"ed"),
      verb=left("sub").filter(same),gone=left().filter(x=>x.b===t[bp]&&x.j===bp&&!u.includes(x.b)&&(x.k==="miss"||AUX.has(x.a)||HAVE.has(x.a)||/^(is|are)$/.test(x.a)&&/^(was|were)$/.test(x.b)&&(x.a==="is")===(x.b==="was"||t.includes("i"))||x.a==="are"&&t.includes("you")));
    const moved=q&&left("miss").find(x=>x.j===vp)&&left("extra").find(x=>x.a===v);
    if(moved)add("quest",`Na pergunta, a coisa fica no meio: ${phrase(bp,0,vp-bp)}.`,...left("miss").filter(x=>x.j===vp),moved);
    if(verb.length||gone.length){
      const now=gone.find(x=>/^(is|are)$/.test(x.a)),did=gone.find(x=>AUX.has(x.a)||HAVE.has(x.a));
      add(point,now&&!verb.length?`Já passou, então o *be* vai para o passado: ${part}.`:born?`“Nascer” em inglês é *be born*, com as duas peças: ${part}.`:did?`A coisa não faz nada, ela recebe a ação. Por isso não é *${did.a}*: ${part}.`:gone.length?`Falta o *${t[bp]}*. “É feito” e “foi feito” têm sempre duas peças: ${part}.`:`Depois de *${t[bp]}* vem a terceira forma de *${b}*: ${part}.`,...verb,...gone);
    }
  }}
  // "not" antes do auxiliar
  if(/ not (am|is|are|was|were|can|will|would|should|could|do|does|did|have|has) /.test(us)&&!/ not (am|is|are|was|were|can|will|would|should|could|do|does|did|have|has) /.test(ts)){
    const z=t.indexOf("not"),n=left().filter(x=>x.a==="not"||x.b==="not"||x.a===t[z-1]||x.b===t[z-1]);
    if(n.length&&z>0){const aux=(BE.has(t[z-1])||HAVE.has(t[z-1]))&&u.find(w=>/^(do|does|did)$/.test(w));add("neg",aux?`Com *${t[z-1]}* não entra *${aux}*, só *not*: ${phrase(z,1,1)}.`:`O *not* vem depois de *${t[z-1]}*: ${phrase(z,1,1)}.`,...n);}
  }
  // pergunta com as mesmas palavras, mas sem trocar a ordem
  if(q&&!rel)for(const x of left("miss"))if(MODAL.has(x.b)||BE.has(x.b)||AUX.has(x.b)||HAVE.has(x.b)){
    const y=left().find(y=>y.a===x.b&&y.k!=="miss"&&y.j>x.j&&y.j-x.j<6&&!t.slice(x.j,y.j).includes("if"));
    if(y&&!t.slice(0,x.j).some(w=>PRON.has(w)))add("quest",`Na pergunta, *${x.b}* vem antes ${BE.has(x.b)?"da pessoa ou da coisa":"de quem faz a ação"}: ${phrase(x.j,0,2)}.`,x,y);
  }
  // regra e conclusão: proibido × não precisa, deve ser × deveria, ter que
  const FREE=/ (do|does|did) not (have|need) to /,BAN=/ (must|can|may) not | (am|is|are) not allowed to /,PIECE=/^(do|does|did|not|no|have|has|need|to|must|can|may|should|am|is|are|allowed)$/,
    concl=/certeza|impossível/.test(s.nota||"")||/^talvez\b/i.test(s.pt||"")||/\{might\|may|\bmight\b/.test(s.en),mj=t.findIndex(w=>/^(must|might|may|can|could)$/.test(w)),
    take=()=>{const a=t.findIndex(w=>/^(do|does|did|must|can|may|am|is|are|have|has|had)$/.test(w)),z=t.findIndex((w,j)=>j>a&&VERB[w]&&!PIECE.test(w));return left().filter(x=>x.j>=a&&x.j<=(z<0?a+4:z)&&(!x.a||PIECE.test(x.a))&&(!x.b||PIECE.test(x.b)));};
  if(FREE.test(ts)&&BAN.test(us)&&!FREE.test(us))add("mustnt",`*${/ can not /.test(us)?"Can't":/ allowed /.test(us)?"Not allowed":"Must not"}* proíbe. “Não precisa” deixa a pessoa escolher: *${ts.match(FREE)[0].trim()}*.`,...take());
  else if(!concl&&BAN.test(ts)&&FREE.test(us))add("mustnt",`*${us.match(FREE)[0].trim()}* é “não precisa”. Aqui é proibido: *${ts.match(BAN)[0].trim()}*.`,...take());
  if(/ (do|does|did) (not |\w+ ){1,2}must /.test(us)&&!/ must /.test(ts.replace(/ must /,/ (do|does|did) /.test(ts)?" must ":"  ")))add("haveto",FREE.test(ts)||q?`*Must* não anda com *do*. Use *have to*: ${phrase(0,0,3)}.`:`*Must* vai sozinho, sem *do*: ${phrase(mj<0?0:mj,1,1)}.`,...take());
  if(/ (have|has|had) not to | (have|has) (i|you|we|they|he|she|it) to /.test(us)&&/ (do|does|did) /.test(ts))add("haveto",`*Have to* é verbo comum, então ${q?"a pergunta":"a negativa"} usa *${t.find(w=>AUX.has(w))}*: ${phrase(t.findIndex(w=>AUX.has(w)),q?0:1,q?3:2)}.`,...take());
  for(const x of left())if(/^(have|has|had)$/.test(t[x.j-1]||"")&&x.k==="miss"&&x.b==="to"&&VERB[t[x.j+1]])add("haveto",`“Ter que” tem três peças: ${phrase(x.j,1,1)}.`,x);
  if(/ had to /.test(ts)&&/ (must|should) /.test(us)){const h=t.findIndex((w,j)=>w==="had"&&t[j+1]==="to");add("haveto",`*Must* não tem passado. “Teve que” é *had to* + verbo puro: ${phrase(h,0,2)}.`,...left().filter(x=>x.j>=h&&x.j<=h+2&&(!x.a||/^(must|should|to|have|had)$/.test(x.a)||shared(x.a,x.b||""))));}
  if(concl&&mj>=0){
    const w=t[mj],g=left().filter(x=>x.j>=mj-1&&x.j<=mj+1&&(x.b===w||x.k==="extra")&&/^(should|must|might|may|can|could|will|would|has|have|to|do|does)$/.test(x.a||""));
    if(g.some(x=>x.b===w))add("mustbe",w==="must"?`Você está concluindo, com quase certeza: *must*. ${/ should /.test(us)?"*Should* é o que seria certo fazer.":"*Might* é só talvez."} ${phrase(mj,1,1)}.`:w==="can"?`“Não pode ser”, impossível, é *can't be*: ${phrase(mj,1,2)}.`:`“Talvez” é *${w}* + verbo: ${phrase(mj,1,1)}. *Must* é quase certeza.`,...g);
  }
  for(const x of left())if(x.b==="be"&&(MODAL.has(t[x.j-1])||t[x.j-1]==="not"&&MODAL.has(t[x.j-2]))&&(x.k==="miss"||/^(is|are|am|was|were|been|being)$/.test(x.a))&&!left("extra").some(y=>y.a==="be")&&!(x.k==="miss"&&left().some(y=>HAVE.has(y.a))))
    add("modal",x.k==="miss"?`Falta o *be*: ${phrase(x.j,t[x.j-1]==="not"?2:1,1)}.`:`Depois de *${t[x.j-1]==="not"?t[x.j-2]:t[x.j-1]}*, o verbo fica puro: *be*, não *${x.a}*.`,x);
  // modal + to / modal com -s
  for(const x of left("extra"))if(x.a==="to"&&x.i>0&&(MODAL.has(u[x.i-1])||/^(always|never|really)$/.test(u[x.i-1])&&MODAL.has(u[x.i-2])||u[x.i-1]==="not"&&MODAL.has(u[x.i-2])||MODAL.has(before(x.j,MODAL,3))&&PRON.has(u[x.i-1])))
    add("modal",`Depois de *${before(x.j,MODAL,3)||u[x.i-1]}*, o verbo vem direto, sem *to*: ${phrase(x.j,t[x.j-1]==="not"||NOM.has(t[x.j-1])||/^(you|it|always|never)$/.test(t[x.j-1]||"")?2:1,0)}.`,x);
  for(const x of left("sub"))if(MODAL.has(x.b)&&x.a===x.b+"s")add("modal",`*${cap(x.b)}* não muda com *he* ou *she*. É sempre *${x.b}*.`,x);

  // should have + terceira forma
  const sj=t.indexOf("should"),hj=sj<0?-1:t.findIndex((w,j)=>w==="have"&&j>sj&&j<sj+5&&VERB[t[j+1]]?.some(f=>f.t==="pp"));
  if(hj>0){
    const v=t[hj+1],full=`*should ${t.includes("not")&&t.indexOf("not")===hj-1?"not ":""}have ${v}*`;
    const aux=left().filter(x=>x.b==="have"&&x.j===hj),pp=left("sub").filter(x=>x.j===hj+1&&(shared(x.a,v)||IRREG[x.a]?.b===baseOf(v)));
    if(aux.some(x=>x.a==="of"))add("shouldhave",`*Should of* não existe, é só o som de *should've*. O certo é ${full}.`,...aux,...pp);
    else if(aux.some(x=>x.k==="miss"))add("shouldhave",`Já passou, então “deveria ter” é ${full}.`,...aux,...pp);
    else if(aux.length)add("shouldhave",`Depois de *should*, é sempre *have*, nunca *${aux[0].a}*: ${full}.`,...aux,...pp);
    else if(pp.length)add("shouldhave",`Depois de *should have* vem a terceira forma: *${v}*.`,...pp);
  }
  // estar com dor, febre ou tosse = have
  const ILL=/^(headache|fever|cough)$/,ij=t.findIndex(w=>ILL.test(w));
  if(ij>0&&/ with (a |an |the )?(headache|fever|cough) /.test(us)&&!/ with (a |the )?(headache|fever|cough) /.test(ts)){
    const lastAt=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))return i;return -1;},from=lastAt(t.slice(0,ij),w=>HAVE.has(w)),h=from<0?0:from-(q?2:0);
    const near=left().filter(x=>x.j>=h&&x.j<=lastAt(t,w=>ILL.test(w)));
    if(from>=0&&near.length)add("ache",`“Estar com” dor, febre ou tosse é *have*: *${t.slice(from,ij+1).join(" ")}*.`,...near);
  }
  for(const x of left("miss"))if(x.b==="a"&&ILL.test(t[x.j+1]||""))add("ache",`Falta o *a*: em inglês é uma dor, uma febre, uma tosse. *A ${t[x.j+1]}*.`,x);
  // Does … should: should já faz a pergunta
  if(q)for(const x of left("sub"))if(AUX.has(x.a)&&MODAL.has(x.b)&&u.includes(x.b))add("quest",`*${cap(x.b)}* já faz a pergunta, sem *${x.a}*: ${phrase(x.j,0,2)}.`,x,...left("extra").filter(y=>y.a===x.b));

  // for, since e ago; presente no lugar de have + terceira forma
  for(const x of left())if(x.k!=="miss"&&/^(for|since)$/.test(x.b||"")&&/^(for|since|from|there|at|in|during|has|makes)$/.test(x.a)&&/ (have|has|worked|lived|retired|lasted) /.test(ts))
    add("forsince",x.b==="for"?`${/^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|many|weeks|hours|years|months|days|ages)$/.test(t[x.j+1]||"")?"É quanto tempo durou":"É uma quantidade de tempo"}, então é *for*: ${phrase(x.j,0,2)}.`:`É quando começou, um ponto no calendário, então é *since*: ${phrase(x.j,0,1)}.`,x);
  const gj=t.indexOf("ago");
  if(gj>0){
    const g=left().filter(x=>x.b==="ago"||x.k==="extra"&&/^(for|since|there|is|are|has|makes|behind|before|have)$/.test(x.a)&&x.j>=gj-3&&x.j<=gj+1&&!VERB[t[x.j]]);
    if(g.some(x=>x.b==="ago"))add("forsince",`“Há” para contar quando foi é *ago*, depois do tempo: *${t.slice(Math.max(0,gj-2),gj+1).join(" ")}*.`,...g);
  }
  const isPP=w=>w==="been"||VERB[w]?.some(f=>f.t==="pp"),pj=t.findIndex((w,j)=>HAVE.has(w)&&[1,2,3,4,5].some(k=>isPP(t[j+k])));
  if(pj>=0&&/ (for|since|how long) /.test(ts)){
    const vj=t.findIndex((w,j)=>j>pj&&isPP(w)),end=t[vj]==="been"&&/ing$/.test(t[vj+1]||"")?vj+1:vj,g=left().filter(x=>x.b&&(x.j===pj||x.j===vj||x.j===end));
    if(!left("extra").some(x=>HAVE.has(x.a))&&g.some(x=>x.j===pj&&!HAVE.has(x.a))||g.some(x=>x.k==="miss"&&x.b==="had"))add("perfnow",`Começou antes e ainda vale, então é ${q?"*"+t.slice(pj,end+1).join(" ")+"*":`*${t[pj]} ${t.slice(pj+1,end+1).join(" ")}*`}, mesmo que o português use o presente.`,...g,...left("extra").filter(x=>(AUX.has(x.a)||BE.has(x.a))&&Math.abs(x.j-pj)<2));
  }
  if(pj<0)for(const x of left("extra"))if(/^(have|has)$/.test(x.a)&&isPP(u[x.i+1])&&/ (for|ago|yesterday|last) /.test(ts))
    add("perfnow",`Já acabou ou tem data, então basta o passado comum, sem *${x.a}*.`,x,...left("sub").filter(y=>y.i===x.i+1&&shared(y.a,y.b)));

  // already por ever; been e gone; tenho fome
  const evj=t.findIndex((w,j)=>/^(ever|never)$/.test(w)&&t.some((h,k)=>HAVE.has(h)&&Math.abs(j-k)<5));
  if(evj>=0&&!u.includes(t[evj])&&/ (already|yet|once|some time|sometime|any time) /.test(us)||evj>=0&&q&&AUX.has(u[0])&&u.includes("ever")){
    const g=left().filter(x=>/^(ever|never)$/.test(x.b||"")||/^(already|yet|once)$/.test(x.a||"")||AUX.has(x.a)||HAVE.has(x.b)||x.k==="sub"&&x.j>evj&&x.j<evj+3&&shared(x.a,x.b));
    if(g.length)add("perfever",`“Já” de experiência na vida é *have* + *${t[evj]}* + terceira forma: ${phrase(evj,q?2:1,1)}.${/ already /.test(us)?" *Already* é “já, antes do esperado”.":""}`,...g);
  }
  if(evj<0&&q&&/^did$/.test(u[0])&&u.includes("already")&&HAVE.has(t[0])&&/\bever\b/.test(s.en)){const g=left().filter(x=>HAVE.has(x.b)||x.a==="already"||x.k==="sub"&&shared(x.a,x.b));if(g.length)add("perfever","“Já” de experiência na vida é *have you ever* + terceira forma. *Did* pede uma data, e *already* é “já, antes do esperado”.",...g);}
  if(evj>0&&/(?<! (?:have|has|had)) (never|ever) (have|has) \w/.test(us)&&HAVE.has(t[evj-1])){const g=left().filter(x=>HAVE.has(x.a)||HAVE.has(x.b)||x.a===t[evj]||x.b===t[evj]);if(g.length)add("order",`*${cap(t[evj])}* fica no meio, depois de *${t[evj-1]}*: ${phrase(evj,1,1)}.`,...g);}
  if(evj>=0&&u.includes(t[evj]))for(const x of left("miss"))if(HAVE.has(x.b)&&Math.abs(evj-x.j)<3&&t.slice(evj+1,evj+3).some(w=>VERB[w]?.some(f=>f.t==="pp"))&&!left("extra").some(y=>HAVE.has(y.a)||AUX.has(y.a)))
    add("perfever",`A vida toda, até hoje, é *${x.b}* + *${t[evj]}* + terceira forma: ${phrase(evj,1,1)}.`,x,...left("sub").filter(y=>y.j>evj&&y.j<evj+3&&shared(y.a,y.b)));
  for(const x of left("sub"))if(HAVE.has(before(x.j,HAVE,4))&&/^(been|gone)$/.test(x.b)&&/^(been|gone)$/.test(x.a))add("beengone",x.b==="gone"?"Foi e ainda não voltou, então é *gone*. *Been* é foi e voltou.":"Foi e voltou, então é *been*. *Gone* diz que ainda está lá.",x);
  for(const x of left("sub"))if(HAVE.has(before(x.j,HAVE,4))&&x.b==="been"&&/^(went|go)$/.test(x.a)&&/^(to|there)$/.test(t[x.j+1]||""))add("beengone","Contar que já esteve em um lugar é *have been to*. *Went* precisa de data.",x);
  const FEEL=/^(hungry|thirsty|hot|cold|afraid|scared|sleepy|right|wrong|lucky|careful|late|sure)$/,fj=t.findIndex(w=>FEEL.test(w));
  if(fj>0){
    const g=left().filter(x=>x.j>=fj-4&&x.j<=fj&&(HAVE.has(x.a)&&!HAVE.has(x.b)||AUX.has(x.a)&&BE.has(x.b)||x.a==="had"&&x.b==="been"||x.a==="with"||x.k==="miss"&&BE.has(x.b)&&left().some(y=>y.a==="have"||y.a==="had")));
    if(g.some(x=>HAVE.has(x.a)&&!u.slice(x.i+1,x.i+3).some(w=>VERB[w]&&w!=="tired"&&w!=="worried")||x.a==="with"&&t.slice(Math.max(0,fj-3),fj).some(w=>BE.has(w))))add("be",`Em inglês a gente **é** ou **está** *${t[fj]}*, não tem: use *to be* + *${t[fj]}*, sem *have* nem *with*.`,...g);
  }

  // used to: era assim e não é mais
  const uj=t.findIndex((w,j)=>/^used?$/.test(w)&&t[j+1]==="to"),HAVEV=/^(have|has|had|exist|existed)$/;
  if(uj>=0){
    const v=t[uj+2]||"",full=`*used to ${v}*`;
    if(/ there (did not |never )?used? to be | did there use to be /.test(ts)){
      const g=left().filter(x=>x.b==="there"||x.b==="be"&&HAVEV.test(x.a)||x.k==="extra"&&(x.a==="it"||HAVEV.test(x.a))||x.b==="be"&&x.k==="miss");
      if(g.length)add("therebe","“Havia” fala de existir, então é *there used to be*. *Have* é ter.",...g);
    }
    for(const x of left()){
      if(x.k==="sub"&&x.j===uj&&t[uj]==="use"&&x.a==="used")add("didused","O *did* já mostra o passado, então o *d* de *used* sai: *use to*.",x);
      else if(x.k==="sub"&&x.j===uj&&t[uj]==="used"&&/^(use|uses|usually|costum\w*|custom\w*|accustomed)$/.test(x.a))add("usedto",x.a==="usually"?`*Usually* é costume de hoje. O que acabou é ${full}.`:/^c|^a/.test(x.a)?`“Costumava” é *used to*: ${full}.`:`Falta o *d*: o que era e não é mais é ${full}.`,x,...left("miss").filter(y=>y.j===uj+1));
      else if(x.k==="miss"&&x.j===uj+1)add("usedto",`A peça inteira é *${t[uj]} to*: *${t[uj]} to ${v}*.`,x);
      else if(x.k==="extra"&&/^(was|were|am|is|are|had)$/.test(x.a)&&x.j===uj)add("usedto",`*Used to* vai sozinho, sem *${x.a}*: ${full}.`,x);
      else if(x.k==="sub"&&x.j===uj+2&&(shared(x.a,x.b)||BE.has(x.a)&&x.b==="be"))add("usedto",/ing$/.test(v)?`“Estar acostumado a” é *be used to* com *-ing*: *used to ${v}*.`:`Depois de *${t[uj]} to*, o verbo fica puro: *${t[uj]} to ${v}*.`,x);
    }
  }else if(/ used? to /.test(us)&&/ (usually|normally|generally) /.test(ts)){
    const g=left().filter(x=>/^(use|used|to)$/.test(x.a)||/^(usually|normally|generally)$/.test(x.b));
    if(g.length)add("usedto","É costume de hoje, então use *usually*. *Used to* só fala do que acabou.",...g);
  }
  for(const x of left("extra"))if(x.a==="usually"&&/\{used to /.test(s.en))add("usedto","*Usually* é costume de hoje. O que era assim e acabou pede *used to*.",x);
  // to a mais: stop working, let me play; when + will
  for(const x of left("extra")){
    if(x.a==="to"&&/^(stop|quit|enjoy|avoid)$/.test(baseOf(t[x.j-1]||""))){const y=left("sub").find(y=>y.j===x.j&&/ing$/.test(y.b)&&shared(y.a,y.b));if(y)add("ing",`Depois de *${baseOf(t[x.j-1])}*, o verbo vai com *-ing*, sem *to*: *${t[x.j-1]} ${y.b}*.`,x,y);}
    else if(x.a==="to"&&t.slice(Math.max(0,x.j-3),x.j).some(w=>/^(let|let's|make|made)$/.test(w))&&VERB[t[x.j]])add("to",`Depois de *let*, o verbo vem direto, sem *to*: ${phrase(x.j,2,0)}.`,x);
    else if(x.a==="will"&&t.lastIndexOf("when",x.j)>=0&&!t.includes("if"))add("tense","Depois de *when*, o futuro fica no presente, sem *will*.",x);
  }

  // if e when trocados
  for(const x of left("sub"))if(/^(if|when)$/.test(x.a)&&/^(if|when)$/.test(x.b)&&!/ (was|were) \w+ing /.test(ts))add("ifwhen",x.b==="when"?"Isso vai acontecer com certeza, só falta a hora: *when*. *If* é talvez.":"Isso pode ou não acontecer: *if*. *When* é para o que é certo.",x);
  // if + will
  const fi=t.indexOf("if"),ifEnd=t.findIndex((w,k)=>k>fi+1&&(BE.has(w)||VERB[w]&&!DET.has(t[k-1])));
  const ifPart="*"+nice(t.slice(fi,ifEnd+(BE.has(t[ifEnd])?2:1)).join(" "))+"*";
  // imaginação: if + passado, would no resultado
  const wd=t.findIndex((w,k)=>/^(would|could)$/.test(w)&&!(fi>=0&&k>fi&&k<=ifEnd+1&&t.some((z,m)=>/^(would|could)$/.test(z)&&m!==k)));
  if(wd>=0&&fi>=0){
    const inv=y=>left("extra").some(z=>z.a===y.b),past=w=>/^(was|were)$/.test(w)||VERB[w]?.some(f=>f.t==="past"),fv=t.findIndex((w,k)=>k>fi&&k!==wd&&(k<wd||fi>wd)&&(past(w)||w==="could")&&!DET.has(t[k-1]));
    for(const x of left())if(fv>0&&x.k==="sub"&&x.j===fv&&!/^(will|would)$/.test(x.a)&&(x.a==="can"||BE.has(x.a)||VERB[x.a])&&!past(x.a))BE.has(x.a)&&/^(were|was)$/.test(x.b)
      ?add("ifwere",`“Se fosse” é imaginação: ${ifPart}, não *${x.a}*.`,x)
      :add("cond2",`“Se eu tivesse”, “se eu pudesse”: depois de *if*, a imaginação vai no passado, *${x.b}*.`,x);
    for(const x of left())if(x.j===wd&&x.b&&!inv(x)&&(x.k==="miss"||/^(will|can|do|does|did)$/.test(x.a)||VERB[x.a]))
      add("cond2",`O “-ria” do português é *${t[wd]}* + verbo: ${phrase(wd,1,1)}.`,x,...left().filter(y=>y!==x&&(y.k==="extra"&&/^(will|do|does|did|to)$/.test(y.a)&&Math.abs(y.j-wd)<3||y.k==="sub"&&y.j>wd&&y.j<wd+4&&shared(y.a,y.b))));
  }else if(wd>=0)for(const x of left("sub"))if(x.j===wd&&x.b==="would"&&x.a==="will")add("cond2",`O “-ria” do português é *would*, não *will*: ${phrase(wd,1,1)}.`,x);
  if(fi>=0)for(const x of left()){
    const inIf=x.j>=fi&&x.j<=ifEnd+1&&/^(will|would)$/.test(x.a)&&!/ (wonder|know|knows|ask|asks|asked|sure|doubt) (\w+ )?if /.test(ts);   // “I wonder if” é pergunta, e aí o will cabe
    if(inIf){const near=left().filter(y=>y!==x&&Math.abs(y.j-x.j)<=1&&y.k!=="miss");add("iff",x.a==="would"||before(x.j+3,set("were was"),4)?"Na parte do *if*, a hipótese usa o passado: "+ifPart+".":"Na parte do *if*, o verbo fica no presente, sem *will*: "+ifPart+".",x,...near);}
    else if(x.k==="sub"&&/^(is|are|be)$/.test(x.a)&&/^(were|was)$/.test(x.b)&&x.j>t.indexOf("if"))add("iff",`Para imaginar uma situação, a parte do *if* usa o passado: ${ifPart}.`,x);
  }

  // futuro: decidido agora (will) ou já planejado (be going to)
  const stay=x=>x.k==="miss"&&left("extra").some(y=>y.a===x.b),wj=t.indexOf("will");
  if(wj>=0&&!u.includes("will")&&!u.includes("would")){
    const g=left().filter(x=>x.b==="will"||x.a&&/^(am|is|are|going|to|do|does|go|be)$/.test(x.a)&&Math.abs(x.j-wj)<=3&&x.b!=="not");
    if(g.some(x=>x.b==="will"))add(/ (if|when|unless|until) /.test(ts)?"cond1":"willnow",/ (if|when|unless|until) /.test(ts)?`O resultado leva *will*: ${phrase(wj,1,1)}. O presente fica só na parte do *${t.find(w=>/^(if|when|unless|until)$/.test(w))}*.`:/ going to /.test(us)?`Decisão na hora, oferta e promessa usam *will*, não *going to*: ${phrase(wj,1,1)}.`:`Para oferecer, prometer ou decidir na hora, o português diz “eu ajudo”, “eu vou”. O inglês põe *will* antes do verbo: ${phrase(wj,1,1)}.`,...g,...left("sub").filter(x=>x.j>wj&&x.j<wj+3&&shared(x.a,x.b)));
  }
  const ij2=t.findIndex((w,j)=>/ing$/.test(w)&&VERB[w]?.some(f=>f.t==="ing")&&[1,2,3].some(k=>/^(am|is|are)$/.test(t[j-k]||"")));
  if(ij2>0&&(/plano|combinado|dá para ver/.test(s.nota||"")||/ (am|is|are) (\w+ ){0,2}going to \w/.test(ts)&&VERB[t[ij2+2]])){
    const bj=[1,2,3].map(k=>ij2-k).find(j=>/^(am|is|are)$/.test(t[j]||"")),long=t[ij2]==="going"&&t[ij2+1]==="to"&&VERB[t[ij2+2]],end=long?ij2+2:ij2;
    const g=left().filter(x=>x.b&&!stay(x)&&(x.j===bj||x.j===ij2||long&&(x.j===ij2+1||x.j===end&&shared(x.a,x.b)))||x.k==="extra"&&/^(will|do|does|go|goes|to)$/.test(x.a)&&x.j>=bj-1&&x.j<=end+1);
    if(g.some(x=>x.b&&!(BE.has(x.a)&&BE.has(x.b))&&!(g.length===1&&x.b==="to")))add("goingto",u.includes("will")?`Já é plano, ou dá para ver que vai acontecer, então é *${t[bj]} ${t[ij2]}${long?" to "+t[end]:""}*. *Will* é para o que se decide na hora.`:!/\b(vou|vai|vamos|vão)\b/i.test(s.pt||"")&&!long?`Já está combinado, então vai *be* + verbo com *-ing*: *${[t[bj],...t.slice(ij2,end+1)].join(" ")}*.`:`O “vou” do plano tem as peças *${[t[bj],...t.slice(ij2,end+1)].join(" ")}*: ${long?"*be* + *going to* + verbo":"*be* + verbo com *-ing*"}.`,...g);
  }

  // tão … quanto: as … as
  const as1=t.findIndex((w,j)=>/^(as|so)$/.test(w)&&(t[j+2]==="as"||t[j+3]==="as"));
  if(as1>=0&&!t.includes("such")){
    const as2=t.indexOf("as",as1+1),g=left().filter(x=>/^(as|so)$/.test(x.b||"")&&(x.j===as1||x.j===as2)||x.k==="extra"&&/^(more|so|like|how|than|that|quite)$/.test(x.a)&&x.j>=as1&&x.j<=as2+1);
    if(g.some(x=>x.b==="as"))add("asas",`“Tão… quanto” leva *as* dos dois lados: *as ${t.slice(as1+1,as2+1).join(" ")}*.`,...g);
  }
  // o mais de todos: the + -est, the most
  const supj=t.findIndex((w,j)=>j>0&&/^(the|my|his|her|our|their|your)$/.test(t[j-1])&&(/^(best|worst|most|least)$/.test(w)||/est$/.test(w)&&!/^(guest|rest|forest|test|west|interest|request|chest|nest)$/.test(w)));
  if(supj>0){
    const w=t[supj],long=w==="most"||w==="least",word=long?t[supj+1]:w,g=left().filter(x=>(x.j===supj||long&&x.j===supj+1)&&x.k!=="extra"||x.k==="extra"&&/^(more|most|the)$/.test(x.a)&&x.j>=supj-1&&x.j<=supj+1);
    const moved=left("extra").some(x=>x.a===w);
    if(!moved&&g.some(x=>x.b===w||/^(more|most)$/.test(x.a)||long&&/est$/.test(x.a)))add("superl",long?`“O mais” de todos, com palavra longa, é *the most ${word}*.`:/^(best|worst)$/.test(w)?`“O ${w==="best"?"melhor":"pior"}” de todos é uma forma especial: *the ${w}*.`:`“O mais” de todos, com palavra curta, é *the ${w}*: ganha *-est* e não leva *more* nem *most*.`,...g);
  }
  // verbo que anda com uma palavrinha: try on, turn off
  for(const x of left("miss"))if(/^(on|off|up|out|down|in|for|over|back|away)$/.test(x.b)){const w=WORDS.find(w=>w.id.endsWith("-"+x.b)&&(!/^c/.test(w.unit)||/^c/.test(s.id))&&t.slice(0,x.j).some(v=>baseOf(v)===w.id.split("-")[0]));if(w)add("w:"+w.id,`Aqui o verbo é *${w.en}*, com as duas partes: ${phrase(x.j,2,0)}.`,x);}

  // comparação
  for(const x of left()){
    if(x.k==="sub"&&/^(more|most)$/.test(t[x.j-1]||"")&&/^(more|most)$/.test(u[x.i-1]||"")&&opts.some(o=>o.t.includes(x.a+"er")||o.t.includes(x.a.replace(/y$/,"ier")))){add("comp",`Palavra curta não leva *more*: *${x.a.replace(/y$/,"i")}er*. Com palavra comprida, *more ${x.b}*.`,x);continue;}
    if(x.k==="extra"&&/^(more|most)$/.test(x.a)&&t.some(w=>/(er|est|worse|better)$/.test(w)&&!/^(her|over|under|after|owner|plumber|teacher|sister|brother|mother|father|dinner|never|ever|another|manager|folder|charger|neighbor|computer)$/.test(w))){const y=left("sub").find(y=>y.b.startsWith(y.a.slice(0,3))&&/(er|est)$/.test(y.b));add("comp",y&&/est$/.test(y.b)?`Palavra curta ganha *-est*, sem *most*: *${y.b}*.`:y&&!/er$/.test(y.a)?`Palavra curta ganha *-er*, sem *more*: *${y.b}*.`:`Ou *more*, ou *-er*, nunca os dois juntos: ${phrase(x.j,1,1)}.`,...[x,y].filter(Boolean));}
    else if(x.b==="than"&&/^(that|then|of|what)$/.test(x.a))add("comp","Na comparação, “do que” é *than*.",x);
    else if(x.b==="than"&&x.k==="miss")add("comp","Faltou o “do que” da comparação: *than*.",x);
    else if(x.k==="sub"&&x.a!=="own"&&x.a!=="you"&&(x.b===x.a+"er"||x.b===x.a+"r"||x.b===x.a.replace(/y$/,"ier")||x.b===x.a+x.a.slice(-1)+"er"||x.b===x.a+"est"||x.b===x.a+"st"||x.b===x.a.replace(/er$/,"est"))){const y=left("extra").find(y=>y.a==="more");add("comp",/est$/.test(x.b)?`Para dizer “a mais de todas”, palavra curta ganha *-est*: *${x.b}*.`:`Palavra curta ganha *-er* para comparar: *${x.b}*.`,...[x,y].filter(Boolean));}
    else if(x.k==="sub"&&/^(bad|good|badder|gooder|bader|worst|best|worser)$/.test(x.a)&&/^(worse|better)$/.test(x.b)){const y=left("extra").find(y=>y.a==="more");add("comp",`*${cap(x.b)}* é uma forma especial: *bad, worse* e *good, better*.`,...[x,y].filter(Boolean));}
    else if(x.k==="sub"&&/^(more|most)$/.test(x.a)&&/^(more|most)$/.test(x.b))add("comp",x.b==="most"?`“O mais de todos” é *the most*. *More* compara só dois: ${phrase(x.j,1,1)}.`:`Para comparar dois, use *more*: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="miss"&&/^(more|most)$/.test(x.b)&&!left("extra").some(y=>y.a===x.b))add("comp",`Palavra longa pede *more* para comparar: ${phrase(x.j,0,1)}.`,x);
  }

  // who, that, which, where
  if(rel||/\bwhat you said/.test(s.en)){
    for(const x of left()){
      if(x.a==="what"&&(REL.has(x.b)||x.k==="extra"))add("relwhat",x.b?`Aqui o “que” liga duas ideias, então é *${x.b}*. *What* quer dizer “o que”.`:"*What* quer dizer “o que” e não liga duas ideias. Aqui ele sai ou vira *that*.",x);
      else if(x.k==="sub"&&/^(that|which)$/.test(x.a)&&x.b==="what")add("relwhat","Aqui é “o que” (aquilo que), então o certo é *what*.",x);
      else if(x.a==="where"&&/^(that|which|who)$/.test(x.b)&&/^(in|at)$/.test(u[u.length-1])&&NOM.has(u[x.i+1]||""))add("relwhere",`*Where* já diz “em que lugar”. Tire o *${u[u.length-1]}* do fim.`,x);
      else if(x.a==="where"&&/^(that|which|who)$/.test(x.b))add("relwhere",`Depois vem o verbo (${phrase(x.j,-1,1)}), então é o próprio lugar que faz a ação. Use *that*.`,x);
      else if(x.k==="sub"&&/^(that|which|who)$/.test(x.a)&&x.b==="where")add("relwhere","É o lugar onde algo acontece, então use *where*.",x);
      else if(x.k==="miss"&&x.b==="where")add("relwhere","Faltou *where*, que liga o lugar ao que acontece nele.",x);
      else if(x.a==="which"&&x.b==="that"&&unitNo(s)>22&&!opts.some(o=>o.t.includes("who")));   // coisa: *which* também liga
      else if(x.k==="sub"&&REL.has(x.a)&&REL.has(x.b))add("relwho",/who/.test(x.a)?"*Who* é só para pessoas. Para coisas, use *that* ou *which*.":"*Which* é só para coisas. Para pessoas, use *who* ou *that*.",x);
      else if(x.k==="miss"&&/^(who|that|which)$/.test(x.b))add("relmiss",`Depois vem o verbo, então a palavra que liga não pode sumir: ${phrase(x.j,1,1)}.`,x);
      else if(x.k==="extra"&&/^(he|she|it|they|him|her|them|we)$/.test(x.a)&&!left("miss").some(y=>y.b===x.a)){const w=u.slice(0,x.i).filter(w=>/^(who|that|which)$/.test(w)).pop();add("reldouble",w?`*${cap(w)}* já ocupa o lugar de *${x.a}*, então não use os dois.`:`Sobrou *${x.a}*. A pessoa ou coisa já está na frase, então não repita.`,x);}
    }
  }

  // ordem: a mesma palavra sobra em um lugar e falta em outro
  for(const x of left("extra")){
    if(/^(to|the|a|an|of|in|on|not)$/.test(x.a))continue;
    const y=left("miss").find(y=>y.b===x.a);
    if(!y)continue;
    if(/where the|where is/.test(ts)&&/show me where/.test(ts))add("order","Pergunta dentro de outra frase fica na ordem normal: *where the exit is*.",x,y);
    else if(q&&(MODAL.has(x.a)||BE.has(x.a)||AUX.has(x.a)||HAVE.has(x.a)))add("quest",`Na pergunta, *${x.a}* vem antes ${BE.has(x.a)?"da pessoa ou da coisa":"de quem faz a ação"}: ${phrase(y.j,0,2)}.`,x,y);
    else add("order",`As palavras estão certas, mas a ordem é ${phrase(y.j,1,2)}.`,x,y);
  }

  // negação
  for(const x of left()){
    if((x.a==="no"||x.a==="don")&&/^(not|do|does|did)$/.test(x.b)||x.k==="extra"&&x.a==="no"&&t.includes("not")){const y=left("miss").filter(y=>AUX.has(y.b)||y.b==="not");add("neg",`Para negar um verbo, use *${t.find(w=>AUX.has(w))||"do"} not*: *no* sozinho não funciona aqui.`,x,...y);}
    else if(x.k==="sub"&&/^(nothing|nobody|no|none)$/.test(x.a)&&/^(anything|anybody|anyone|any)$/.test(x.b))add("neg",`O inglês usa uma negação só. A frase já tem uma, então é *${x.b}*.`,x);
    else if(x.k==="miss"&&x.b==="not"){const y=left("miss").filter(y=>AUX.has(y.b));add("neg","Faltou a negação: "+phrase(x.j,1,1)+".",x,...y);}
    else if(x.k==="extra"&&x.a==="not"){const y=left("extra").filter(y=>AUX.has(y.a));add("neg",negates(t)||u.some((w,i)=>i!==x.i&&NEGATIVE.test(w))?"O inglês usa uma negação só, e a frase já tem uma. Tire o *not*.":"A frase em português não nega. Tire o *not*.",x,...y);}
  }

  // passado contínuo: was ou were + -ing
  const isIng=w=>/ing$/.test(w||"")&&VERB[w]?.some(f=>f.t==="ing"),WAS=/^(was|were)$/,ingAt=j=>[1,2,3,4].map(k=>t[j+k]).find(isIng)||"";
  for(const x of left()){
    if(!WAS.test(x.b||"")||!ingAt(x.j))continue;
    const v=ingAt(x.j);
    if(x.k==="sub"&&HAVE.has(x.a))add("cont",`“Estava” é *was* ou *were*. *${cap(x.a)}* é de “ter”: *${x.b} ${v}*.`,x);
    else if(x.k==="sub"&&AUX.has(x.a))add("cont",`Com *-ing*, use *${x.b}*, não *${x.a}*: ${phrase(x.j,q?0:1,2)}.`,x);
    else if(x.k==="sub"&&/^(is|are|am|be|been)$/.test(x.a))add("cont",`Aconteceu no passado: “estava” é *${x.b}*, não *${x.a}*.`,x);
    else if(x.k==="miss"){const y=left("sub").find(y=>y.b===v&&shared(y.a,y.b));add("cont",y?`A ação estava em andamento, então use *${x.b} ${v}*, não só *${y.a}*.`:`Faltou a parte do “estava”: *${x.b} ${v}*.`,x,...(y?[y]:[]));}
  }
  for(const x of left("extra"))if(x.a==="had"){
    const y=left("sub").find(y=>y.i-x.i>0&&y.i-x.i<3&&isIng(y.a)&&shared(y.a,y.b));
    if(y&&opts.some(o=>/ (was|were) /.test(" "+o.k)&&o.t.includes(y.a)))add("cont",`“Estava” é *was* ou *were*. *Had* é de “ter”: *was ${y.a}*.`,x,y);
  }
  for(const x of left("extra"))if(WAS.test(x.a)){
    const y=left("sub").find(y=>y.i>x.i&&y.i-x.i<3&&isIng(y.a)&&shared(y.a,y.b)),n=left("extra").find(n=>n.a==="not");if(!y)continue;
    if(STATE.has(baseOf(y.b)))add("state",`*${cap(baseOf(y.b))}* não fala de ação em andamento, então não vai com *-ing*: *${y.b}*.`,x,y);
    else add("tense",`Aconteceu de uma vez, então basta o passado comum: *${y.b}*.`,x,y);
  }
  for(const x of left("sub"))if(WAS.test(x.a)&&x.b==="did"){const y=left("sub").find(y=>y.j>x.j&&isIng(y.a)&&shared(y.a,y.b));if(y&&STATE.has(baseOf(y.b)))add("state",`*${cap(baseOf(y.b))}* não vai com *-ing*. Use *did*: *did not ${y.b}*.`,x,y);}
  for(const x of left())if(x.k!=="miss"&&/^(when|while|during|for)$/.test(x.a)&&/^(when|while|as)$/.test(x.b||"")){
    const long=isIng(t[x.j+2])||isIng(t[x.j+3])||isIng(t[x.j+1]);
    add("whenw",x.a==="during"||x.a==="for"?`Antes de uma frase inteira, “enquanto” é *while*. *During* só vai antes de um nome: *during the trip*.`:long?"Antes da ação longa, use *while*.":"Antes da ação curta, que acontece de uma vez, use *when*. *While* pede a ação longa.",x);
  }

  // auxiliares de pergunta
  for(const x of left()){
    if((x.k==="extra"||MODAL.has(x.b)&&u.includes(x.b))&&AUX.has(x.a)&&t.some(w=>MODAL.has(w))&&us.includes(" not ")){const y=left().filter(y=>MODAL.has(y.a)||MODAL.has(y.b)||y.a==="not");add("neg",`*${cap(t.find(w=>MODAL.has(w)))}* nega sozinho, sem *${x.a}*: *${t.find(w=>MODAL.has(w))} not*.`,x,...y);continue;}
    if(x.k==="miss"&&AUX.has(x.b)&&t[x.j+1]==="not"&&!q){add("neg",`Para negar, use *${x.b} not* antes do verbo: ${phrase(x.j,1,2)}.`,x);continue;}
    if(x.k==="sub"&&BE.has(x.a)&&AUX.has(x.b)){const v=t.slice(x.j+1).find(w=>VERB[w]&&!AUX.has(w)&&!BE.has(w));add("be",v?`*${cap(baseOf(v))}* já é um verbo, então não use *${x.a}*. Aqui vai *${x.b}*.`:`Aqui vai *${x.b}*.`,x);continue;}
    if(x.k==="extra"&&HAVE.has(x.a)&&/ never have /.test(us)){add("order","*Never* fica depois de *have*: *I have never*.",x);continue;}
    if(x.k==="miss"&&AUX.has(x.b)&&q&&t[x.j+1]!=="not"){const y=left("sub").filter(y=>shared(y.a,y.b)&&y.j>x.j&&y.j-x.j<5);add("quest",`A pergunta precisa de *${x.b}* antes de quem faz a ação: ${phrase(x.j,0,2)}.${y[0]&&x.b!=="do"?` E *${y[0].a}* vira *${y[0].b}*.`:""}`,x,...y);}
    else if(x.k==="extra"&&AUX.has(x.a)&&/^(who|how|which|what)$/.test(t[0])){const y=left("sub").filter(y=>shared(y.a,y.b));add("quest",`*${cap(t[0]==="how"?t.slice(0,2).join(" "):t[0])}* já é quem faz a ação, então não use *${x.a}*.`,x,...y);}
    else if(x.k==="extra"&&AUX.has(x.a)&&!q)add("tense",`Sobrou *${x.a}*. Em frase afirmativa, o verbo vai sozinho.`,x);
  }

  // "is belong", "am agree": um erro só
  for(const x of left("extra"))if(BE.has(x.a)){
    const y=left("sub").find(y=>y.i===x.i+1&&VERB[y.a]?.some(f=>f.t==="base")&&shared(y.a,y.b)&&!VERB[y.b].some(f=>f.t==="ing"));
    if(y)add("be",`*${cap(baseOf(y.b))}* já é o verbo, então não use *${x.a}*: *${y.b}*.`,x,y);
  }
  // verbos
  for(const x of left("sub")){
    if(BE.has(x.a)&&BE.has(x.b)){
      const past=w=>/^(was|were)$/.test(w);
      if(past(x.a)!==past(x.b)&&!/^be/.test(x.b))add("tense",`O tempo aqui pede *${x.b}*, não *${x.a}*.`,x);
      else if(x.b==="be"&&x.j===0)add("be","Ordem e pedido usam a forma simples: *be*.",x);
      else add("be",t[x.j-1]==="furniture"||ts.includes(" furniture ")&&x.b==="is"&&x.a==="are"?"*Furniture* conta como uma coisa só, então o verbo é *is*.":q&&!PRON.has(t[x.j-1])&&(PRON.has(t[x.j+1])||/^(it|you)$/.test(t[x.j+1]||""))?`Com *${t[x.j+1]==="i"?"I":t[x.j+1]}*, o verbo é *${x.b}*.`:PRON.has(t[x.j-1])||/^(this|these|that|those)$/.test(t[x.j-1])&&!rel?`Com ${phrase(x.j,1,-1)}, o verbo é *${x.b}*.`:/^(are|were)$/.test(x.b)?`Aqui se fala de mais de um, então o verbo é *${x.b}*.`:`Aqui se fala de um só, então o verbo é *${x.b}*.`,x);
      continue;
    }
    if(same(x.a,x.b,AUX)){
      if(x.b==="did"||x.a==="did")add("tense",`Aqui é ${x.b==="did"?"passado":"presente"}: *${x.b}*.`,x);
      else add("s3",x.b==="does"?"Com *he*, *she*, *it* ou uma pessoa só, use *does*.":"*Does* é só para *he*, *she* e *it*. Aqui é *do*.",x);
      continue;
    }
    if(IRREG[x.a]&&/(.)\1ed$/.test(x.b)&&x.b.replace(/(.)\1ed$/,"$1ed")===x.a){spell.push({a:x.a,b:x.b});x.done=true;x.p="spell";continue;}
    if(IRREG[x.a]&&VERB[x.b]&&IRREG[x.a].b===VERB[x.b][0].b){add("tense",`*${cap(IRREG[x.a].b)}* não segue a regra do *-ed*: o passado é *${IRREG[x.a].past}*.`,x);continue;}
    if(/ed$/.test(x.a)&&!VERB[x.a]&&shared(x.a.replace(/t?ed$/,m=>m[0]==="t"?"t":""),x.b)){const b=baseOf(x.b);add("tense",`O passado de *${b}* é *${IRREG[b+"ed"]?.past||VERB[x.b]&&x.b}*, sem *-ed*.`,x);continue;}
    const v=shared(x.a,x.b);
    if(!v||x.b==="building"&&DET.has(t[x.j-1]))continue;
    // nome, não verbo: some repairs, the rent
    if((DET.has(t[x.j-1])&&NOUNV.has(baseOf(x.b))||/^(many|two|three|four|five|six|ten|these|those)$/.test(t[x.j-1]||""))&&(x.a===x.b+"s"||x.b===x.a+"s")&&!/^(who|that)$/.test(t[x.j-1])){add("plur",x.b===x.a+"s"?`Aqui é plural: *${x.b}*.`:`Aqui é singular: *${x.b}*.`,x);continue;}
    const tag=(w,b)=>new Set((VERB[w]||[]).filter(f=>f.b===b).map(f=>f.t)),A=tag(x.a,v[1].b),B=tag(x.b,v[1].b);
    const md=before(x.j,MODAL,3),dd=before(x.j,AUX,4),hv=before(x.j,HAVE,4),be=before(x.j,BE,3);
    if(B.has("ing")&&BE.has(t[x.j-1]||"")&&opts.some(o=>o.k.includes(` to ${x.a} `))){add("to",`Entre *${t[x.j-1]}* e o verbo entra *to*: *${t[x.j-1]} to ${x.a}*.`,x);continue;}
    if(B.has("ing")&&/^(go|goes|going|went)$/.test(t[x.j-1]||""))add("ing",`Depois de *go*, o passeio vai com *-ing*: *${t[x.j-1]} ${x.b}*.`,x);
    else if(B.has("ing"))add("ing",be?`Ação acontecendo pede *${be}* + verbo com *-ing*: *${be} ${x.b}*.`:`Aqui o verbo vai com *-ing*: *${x.b}*.`,x);
    else if(B.has("pp")&&hv&&left("miss").some(y=>HAVE.has(y.b))&&x.j-t.lastIndexOf(hv,x.j-1)<=3)add("perf",`Começou no passado e tem ligação com hoje, então use *${hv}* + terceira forma: *${hv} ${x.b}*.`,x,...left("miss").filter(y=>HAVE.has(y.b)));
    else if(B.has("pp")&&hv&&x.j-t.lastIndexOf(hv,x.j-1)<=3&&!HAVE.has(x.b)){const by=t[x.j-1]==="been"?"been":hv;add("perf",`Depois de *${by}*, use a terceira forma: *${by} ${x.b}*.`,x);}
    else if(HAVE.has(x.b)&&x.b==="had"&&hv)add("perf",`Depois de *${hv}*, use a terceira forma: *${hv} had*.`,x);
    else if(B.has("base")&&md)add("modal",`Depois de *${md}*, o verbo fica puro: *${md} ${x.b}*.`,x);
    else if(x.a==="exercises"&&x.b==="exercise"&&/^(more|enough|some|any|much)$/.test(t[x.j-1]||""))add("plur","*Exercise*, quando é atividade física em geral, fica sem *-s*. *Exercises* são os da lição.",x);
    else if(B.has("base")&&dd&&!A.has("ing"))add("did",dd==="did"?`O *did* já mostra o passado, então o verbo volta a ser puro: *${x.b}*.`:`O *${dd}* já fez o trabalho, então o verbo fica puro: *${x.b}*.`,x);
    else if(B.has("base")&&t[x.j-1]==="to")add("to",`Depois de *to*, o verbo fica puro: *to ${x.b}*.`,x);
    else if((/^(the|a|an|my|your|his|our|their)$/.test(t[x.j-1]||"")||/^(the|a|an|my|your|his|our|their)$/.test(t[x.j-2]||"")&&ISADJ.test(t[x.j-1]))&&(x.b===x.a+"s"||x.b===x.a+"es"||x.a===x.b+"s"||x.a===x.b+"es"))continue;   // "the book are": é a coisa, não a ação
    else if(t[x.j-1]==="whose"&&x.b===x.a+"s")add("plur",`Aqui é mais de um: ${phrase(x.j,1,1)}.`,x);
    else if(B.has("s")&&A.has("base")&&!/^(many|much|two|three|four|five|six|ten|these|those|some)$/.test(t[x.j-1]||""))add("s3",HAVE.has(x.b)?"Com *he*, *she*, *it* ou uma pessoa só, *have* vira *has*.":`Uma pessoa ou coisa só (*he*, *she*, *it*) pede *-s* no verbo: *${x.b}*.`,x);
    else if(B.has("base")&&A.has("s"))add("s3",HAVE.has(x.b)?"*Has* é só para *he*, *she* e *it*. Aqui é *have*.":`Quem faz a ação está no plural, ou é *I* ou *you*, então o verbo não leva *-s*: *${x.b}*.`,x);
    else if(A.has("ing")){const y=left("extra").find(y=>BE.has(y.a)&&Math.abs(y.j-x.j)<2);add("tense",`Aqui o verbo não vai com *-ing*: *${x.b}*.`,...[x,y].filter(Boolean));}
    else if(B.has("past")&&x.b==="married"&&BE.has(t[x.j-1]||""))add("w:married","“Casado” é *married*, com o final. *Marry* é a ação de casar.",{...x,sure:true});
    else if(B.has("past"))add("tense",`A ação já terminou, então use o passado: *${x.b}*.`,x);
    else add("tense",`O tempo do verbo aqui pede *${x.b}*.`,x);
  }
  // present perfect a mais ou a menos
  for(const x of left("extra"))if(HAVE.has(x.a)&&/(yesterday|last|ago) /.test(ts))add("perf","Com data no passado (*yesterday*), use o passado comum, sem *have*.",x);
  for(const x of left("miss"))if(HAVE.has(x.b)&&VERB[t[x.j+1]]?.some(f=>f.t==="pp")||x.b==="have"&&/\?$/.test(s.en)&&x.j<3||x.b==="has"&&/ (yet|since|just|long) /.test(ts))add("perf",`Faltou *${x.b}*: ${phrase(x.j,1,1)}. Ele liga o passado ao presente.`,x);
  for(const x of left("sub"))if(HAVE.has(x.b)&&(BE.has(x.a)||AUX.has(x.a)))add("perf",`Começou no passado e continua até hoje, então vai *${x.b}*: ${phrase(x.j,0,3)}.`,x,...left("miss").filter(y=>y.b==="been"));

  // to be a mais ou a menos
  for(const x of left()){
    if(x.k==="miss"&&BE.has(x.b))add(ISING(t[x.j+1])?"ing":"be",ISING(t[x.j+1])?`O *-ing* precisa do verbo *to be* antes: *${x.b} ${t[x.j+1]}*.`:u.filter(w=>BE.has(w)).length>=t.filter(w=>BE.has(w)).length?`Aqui o verbo é *${x.b}*, não *${u.find(w=>BE.has(w))}*: ${phrase(x.j,1,1)}.`:`Faltou o verbo *${x.b}*: ${phrase(x.j,1,1)}.`,x);
    else if(x.k==="extra"&&BE.has(x.a)&&/^(do|does|did)$/.test(u[0])&&BE.has(t[0]))add("quest",`Com *${t[0]}* a pergunta não leva *${u[0]}*: *${cap(t.slice(0,3).join(" "))}*…`,x,...left().filter(y=>y.a===u[0]||BE.has(y.b||"")));
    else if(x.k==="extra"&&BE.has(x.a))add("be",`Sobrou *${x.a}*. ${VERB[t[x.j]]?`*${cap(baseOf(t[x.j]))}* já é o verbo da frase.`:"A frase já tem verbo."}`,x);
    else if(x.k==="sub"&&/^(have|has|had|exist|exists)$/.test(x.a)&&(BE.has(x.b)||x.b==="there"))add("be",t.includes("there")?"Para dizer que algo existe, use *there is* ou *there was*. *Have* é ter.":`${/(^| )(tem|têm|tenho|temos|tinham?|est\S+ com|com|faz|há|existem?) /i.test(s.pt||"")?"O português diz “tem” ou “está com”, mas aqui o verbo é *to be*":`*${cap(x.a)}* é “ter”. Aqui o verbo é *to be*`}: ${phrase(x.j,1,1)}.`,x,...left("miss").filter(y=>y.b==="there"||BE.has(y.b)),...left("sub").filter(y=>y.a==="it"),...left("extra").filter(y=>y.a==="it"));
    else if(x.k==="miss"&&x.b==="there")add("be","Para dizer que algo existe, comece com *there is*, *there are* ou *there was*.",x,...left("extra").filter(y=>y.a==="it"||HAVE.has(y.a)),...left("sub").filter(y=>BE.has(y.b)));
    else if(x.k==="sub"&&x.a==="it"&&x.b==="there")add("be","Para dizer que algo existe, use *there*, não *it*.",x,...left("extra").filter(y=>HAVE.has(y.a)),...left("sub").filter(y=>HAVE.has(y.a)&&BE.has(y.b)));
  }
  // to + verbo
  for(const x of left("miss"))if(x.b==="to"&&(VERB[t[x.j+1]]?.some(f=>f.t==="base")||t[x.j+1]==="be")&&!/^(belongs?|listen)$/.test(t[x.j-1])&&!GOTO.test((t[x.j-1]||"")+" "+t[x.j+1]))add("to",`Faltou *to* entre os verbos: ${phrase(x.j,1,1)}.`,x);
  for(const x of left("sub"))if(x.b==="to"&&x.a==="for"&&t[x.j-1]==="used")add("usedto",`A peça inteira é *used to*: ${phrase(x.j,1,1)}.`,x);
  for(const x of left("sub"))if(x.b==="to"&&/^(for|of|that)$/.test(x.a)&&!GOTO.test((t[x.j-1]||"")+" "+t[x.j+1])&&VERB[t[x.j+1]]?.some(f=>f.t==="base"))add("to",`${VERB[t[x.j-1]]?"Entre os verbos":"Antes do verbo"} vai *to*: ${phrase(x.j,1,1)}.`,x);

  // posse e pronomes
  for(const x of left()){
    if(x.k==="sub"&&(x.b===x.a+"'s"||x.b===x.a.replace(/s$/,"")+"'s"&&/'s$/.test(x.b)))add("poss",`Para dizer de quem é, use *'s*: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="sub"&&x.b==="her"&&x.a==="she"&&(!t[x.j+1]||PREP.has(t[x.j+1])||/^(two|three|yesterday|last|again|now)$/.test(t[x.j+1])))add("pron","Quem recebe a ação é *her*. *She* é quem faz.",x);
    else if(x.k==="sub"&&x.b==="her"&&x.a==="she"&&(!t[x.j+1]||PREP.has(t[x.j+1])||/^(since|for|and|but|when|if|because)$/.test(t[x.j+1])))add("pron","Depois do verbo ou da preposição, use *her*, não *she*.",x);
    else if(x.k==="sub"&&x.b==="her"&&/^(him|he)$/.test(x.a)&&(x.j===t.length-1||PREP.has(t[x.j+1])||/^(and|but|because|so|when|if)$/.test(t[x.j+1])))add("pron",`*${cap(x.a)}* é “ele”. “Ela”, depois da ação, é *her*: ${phrase(x.j,1,0)}.`,x);
    else if(x.k==="sub"&&POSS.has(x.b)&&(PRON.has(x.a)||POSS.has(x.a)||ART.has(x.a)))add("poss",/^(mine|yours|ours|theirs|hers)$/.test(x.b)?`Sem o nome depois, use *${x.b}*.`:OWNER[x.a]&&OWNER[x.b]?`*${cap(x.a)}* é “${OWNER[x.a]}”. Aqui é *${x.b}*, “${OWNER[x.b]}”.`:`Antes de um nome, use *${x.b}*: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="sub"&&PRON.has(x.b)&&(PRON.has(x.a)||POSS.has(x.a)))add("pron",/^(me|him|her|us|them)$/.test(x.b)?`Depois do verbo ou da preposição, use *${x.b}*, não *${x.a}*.`:`Quem faz a ação aqui é *${x.b}*.`,x);
    else if(x.k==="miss"&&PRON.has(x.b))add("pron",x.b==="it"?"O inglês precisa dizer *it*, mesmo quando o português não diz nada.":`Faltou dizer a pessoa: *${x.b}*.`,x);
    else if(x.k==="miss"&&POSS.has(x.b))add("poss",`Faltou *${x.b}* para dizer de quem é: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="extra"&&/^(myself|ourselves|himself|herself|themselves|me|us)$/.test(x.a)&&/ mov(e|ed|ing) /.test(ts))add("w:move","O “se” de mudar-se não aparece: "+phrase(x.j,1,-1)+".",x);
    else if(x.k==="extra"&&(/sel(f|ves)$/.test(x.a)||/^(me|you|us)$/.test(x.a))&&(/ (worr|recover|relax|rest|stretch)/.test(ts)||/^(him|her|my|your|them|our)sel/.test(x.a)))add("pron","O “se” do português não aparece aqui em inglês. Tire o *"+x.a+"*.",x);
    else if(x.k==="extra"&&PRON.has(x.a))add("pron",`Sobrou *${x.a}*. A pessoa ou coisa já foi dita.`,x);
  }

  // plural e incontáveis
  for(const x of left("sub")){
    // "wear uniform": dá para dizer uniforms, mas o que faltou foi o artigo
    if((x.b===x.a+"s"||x.b===x.a+"es")&&!DET.has(u[x.i-1]||"")){const o=opts.map(o=>o.k.match(new RegExp("\\b(an?) (\\w+ )?"+x.a+"\\b"))).find(Boolean);if(o){add("art",`Uma coisa só, no singular, pede *a* ou *an*: *${o[0]}*.`,x);continue;}}
    if(x.a==="lot"&&x.b==="lots")add("art","“Muito” é *a lot of* ou *lots of*. Faltou o *a*.",x);
    else if(UNCOUNT[x.a]===x.b)add("plur",`*${cap(x.b)}* não tem plural em inglês.`,x);
    else if(irregularNoun[x.a]===x.b)add("plur",`O plural aqui é *${x.b}*.`,x);
    else if(x.b===x.a+"s"&&/^(end|start|close|cost|taste|land|fit|hurt|matter)s$/.test(x.b)&&DET.has(t[x.j-2]||"")&&!/s$/.test(t[x.j-1]))add("s3",`Uma pessoa ou coisa só (*he*, *she*, *it*) pede *-s* no verbo: *${x.b}*.`,x);
    else if(x.b===x.a+"s"||x.b===x.a+"es")add("plur",`Aqui é mais de um, então vai no plural: *${x.b}*.`,x);
    else if((x.a===x.b+"s"||x.a===x.b+"es")&&VERB[x.b]&&(AUX.has(t[x.j-1]||"")||t[x.j-1]==="not"&&AUX.has(t[x.j-2]||"")))add("did",`O *${AUX.has(t[x.j-1])?t[x.j-1]:t[x.j-2]}* já fez o trabalho, então o verbo fica puro: *${x.b}*.`,x);
    else if((x.a===x.b+"s"||x.a===x.b+"es")&&MODAL.has(u[x.i-1]||""))add("modal",`Depois de *${u[x.i-1]}*, o verbo fica puro: *${x.b}*.`,x);
    else if((x.a===x.b+"s"||x.a===x.b+"es")&&/^(plenty of|lot of|lots of)$/.test(t.slice(Math.max(0,x.j-2),x.j).join(" ")))add("plur",`Aqui *${x.b}* não se conta, então vai sem *-s*.`,x);
    else if(/^(sheep|fish|deer)$/.test(x.b)&&(x.a===x.b+"s"||x.a===x.b+"es"))add("plur",`*${cap(x.b)}* não muda no plural: um ou vinte, é sempre *${x.b}*.`,x);
    else if(x.a===x.b+"s"||x.a===x.b+"es")add("plur",`Aqui é um só, sem *-s*: *${x.b}*.`,x);
    else if(/^(this|these|that|those)$/.test(x.a)&&/^(this|these|that|those)$/.test(x.b))add("plur",/^(these|those)$/.test(x.b)?`Com plural, use *${x.b}*.`:`Com singular, use *${x.b}*.`,x);
    else if(/^(much|many)$/.test(x.a)&&/^(much|many)$/.test(x.b))add("plur",x.b==="many"?"Para o que dá para contar, use *many*.":"Para o que não se conta, use *much*.",x);
  }

  // artigos
  for(const x of left()){
    const adv=x.b&&ART.has(x.b)||x.a&&ART.has(x.a);
    if(!adv)continue;
    if(x.k==="sub"&&ART.has(x.a)&&ART.has(x.b))add("art",x.b==="an"?`Antes de som de vogal, *a* vira *an*: *an ${t[x.j+1]}*.`:x.a==="an"&&x.b==="a"?`Antes de som de consoante, use *a*: *a ${t[x.j+1]}*.`:x.b==="some"?`*${cap(t[x.j+1])}* não se conta, então use *some*.`:x.b==="the"?`Já se sabe qual é, então use *the*: ${phrase(x.j,0,1)}.`:`É um qualquer, então use *${x.b}*: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="miss")add("art",`Faltou o artigo: ${phrase(x.j,0,1)}.`,x);
    else if(x.k==="extra")add("art",`Aqui não vai artigo. Tire o *${x.a}*.`,x);
  }
  // preposições
  for(const x of left()){
    const w=j=>t[j-1]==="left"&&/^(turn|turned|turning|the|on|keep|right)$/.test(t[j-2]||"")?"":t[j-1]||"";   // left também é esquerda
    if(x.k==="sub"&&PREP.has(x.b)&&(PREP.has(x.a)||x.a==="than"))add("prep",x.b==="at"&&/^(home|work|school)$/.test(w(x.j+2))?`Com *${w(x.j+2)}*, use *at*: ${phrase(x.j,1,1)}.`:VERB[w(x.j)]&&PAIRS.has(baseOf(w(x.j))+" "+x.b)?`*${cap(baseOf(w(x.j)))}* combina com *${x.b}*: ${phrase(x.j,1,1)}.`:`Aqui a preposição é *${x.b}*: ${phrase(x.j,1,1)}.`,x);
    else if(x.k==="miss"&&PREP.has(x.b))add("prep",`Faltou *${x.b}*: ${phrase(x.j,1,1)}.`,x);
    else if(x.k==="extra"&&PREP.has(x.a))add("prep",VERB[w(x.j)]?`*${cap(baseOf(w(x.j)))}* não leva *${x.a}* aqui: ${phrase(x.j,1,1)}.`:`Sobrou *${x.a}*: ${phrase(x.j,1,1)}.`,x);
  }

  // vocabulário e grafia
  let spellOnly=causes.length===0;
  for(const x of left("sub")){
    const known=VERB[x.a]||KNOWN.has(x.a);
    if(!known&&!FRIEND[x.a+"|"+x.b]&&!FAMILY[x.a+"|"+x.b]&&!(/ly$/.test(x.a)&&!/ly$/.test(x.b)&&BE.has(u[x.i-1]||""))&&close(x.a,x.b)&&!/^(stranger|childish|guilty|assign|resign|costume|fell|sing|tall|then|desert|quite|diary|dairy|lose|loose|quiet|advise|sick|sink|ship|sheep|beach|peach|bitch|sheet|paste|taste|pray|prey|pipe|stressed|wander|weather|leaving|living|life|live)$/.test(x.a)){spell.push({a:x.a,b:x.b});x.done=true;x.p="spell";}
    else{
      spellOnly=false;const A=baseOf(x.a),B=baseOf(x.b),c=CONFUSE[A+"|"+B];
      if(x.a==="what"&&/^(that|this|who)$/.test(x.b)){x.sure=true;add("relwhat",`*What* quer dizer “o que”. Aqui é *${x.b}*.`,x);continue;}
      const g=glossOf(x.a,s),h=glossOf(x.b,s);
      x.sure=!(/^c/.test(s.id)&&SOFT.has(A+"|"+B))&&Boolean(c&&!(A==="tell"&&PRON.has(u[x.i+1]))||!c&&g&&h&&g!==h&&!(late(s)&&g.pt.split(", ").some(p=>h.pt.split(", ").includes(p)))&&!/^(decide\|choose|choose\|decide|.+\|exciting)$/.test(g.id+"|"+h.id));x.conf=Boolean(c);
      const same=!c&&x.sure&&sameIdea(x.a,x.b,s);
      add("w:"+wordKey(x.b,s),c||(same?`*${cap(x.a)}* também existe para “${same}”. Aqui o curso treina *${dayCap(x.b)}*.`:x.sure?`*${cap(x.a)}* é “${g.pt}”. Aqui é *${dayCap(x.b)}*, “${h.pt}”.`:`O curso esperava *${dayCap(x.b)}* no lugar de *${x.a}*.`),x);
    }
  }
  for(const x of left()){spellOnly=false;
    if(x.k==="miss")add("w:"+wordKey(x.b==="up"&&baseOf(t[x.j-1]||"")==="grow"?"grow up":x.b,s),`Faltou a palavra *${x.b}*: ${phrase(x.j,1,1)}.`,x);
    else add("extra",`Sobrou *${x.a}*. Compare com ${phrase(x.j,1,1)}.`,x);
  }
  // frase pela metade: não vira vários erros
  if(e.filter(x=>x.k==="miss").length>=3){
    for(let k=causes.length-1;k>=0;k--)if(causes[k].ed.every(x=>x.k==="miss"))causes.splice(k,1);
    causes.push({p:"extra",half:true,msg:"Faltaram palavras. O sinal ▲ mostra onde."});
  }else if(causes.length>1&&causes.some(c=>c.p==="extra"))causes.splice(causes.findIndex(c=>c.p==="extra"),1);
  // certeza: só é erro o que está na lista de erros conhecidos. Palavra ou construção desconhecida pode estar certa.
  const strange=e.filter(x=>/^w:|^extra/.test(x.p||"")&&!x.sure),near=(x,i)=>Math.abs(x.i-i)<=1,ratio=best.d/t.length,tight=ratio<=.36&&strange.length===0,
    FUT=/ (will|going to|planning to|off to|about to) /,TEAM=/ (team|family|company|staff|police|group|class|audience|band|club) (?:who |that )?(were|live|are|have|want|need|work|play) |^ (?:\w+ )?(?:are|were|have|do) the (?:team|family|company|staff|audience|band|club|crowd) /,PART=/^(up|out|in|on|over|off|down|along|around|before|after|with|by|at)$/;
  // a mesma ação dita de outro jeito: voz passiva, "it was … that", present perfect, -ing
  const voice=/ (was|were|is|are|been|be|got|get) (not )?\w+(ed|en|wn|ught|ung|ade|old|nt|ound|orn) /,turned=voice.test(us)!==voice.test(ts)&&u[0]!==t[0]||/^(it (was|is|took)|who was it|when was it|where was it|was it) /.test(us.trim()+" ")&&!/^it |was it /.test(ts.trim());
  const pp=w=>VERB[w]?.some(f=>f.t==="pp"),perf=(HAVE.has(u.find(w=>HAVE.has(w))||"")||/'s\b/.test(raw)&&u.some((w,i)=>w==="is"&&(pp(u[i+1])||u[i+1]==="been")))&&!t.some(w=>HAVE.has(w)),prog=u.some((w,i)=>/ing$/.test(w)&&VERB[w]&&(BE.has(u[i-1]||"")||u[i-1]==="not"||BE.has(u[i-2]||"")))&&!t.some((w,i)=>/ing$/.test(w)&&VERB[w]&&!u.includes(w))&&u.some(w=>/ing$/.test(w)&&VERB[w]&&!t.includes(w))||/ (will|should) (not )?be \w+ing /.test(us)&&!/ (will|should) (not )?be \w+ing /.test(ts);
  const aux1=w=>AUX.has(w)||BE.has(w)||HAVE.has(w)||MODAL.has(w);
  const firm=c=>{
    const ed=c.ed||[],p=c.p,x=ed[0]||{};
    if(!c.ed)return u.length<Math.min(...opts.map(o=>o.t.length))*.62;
    if(/^extra/.test(p))return false;
    if(/^w:/.test(p))return ed.some(y=>y.sure)&&(e.length===ed.length||ed.some(y=>y.conf)&&e.length<=ed.length+1)&&!turned;
    if(/ there /.test(ts)&&!u.includes("there")&&/^(be|therebe|pron)$/.test(p)&&(/[.?!] have \w+ (in|on|at) /i.test(raw)||/^ (it )?((do|did|does) not )?(used to )?(have|has|had) | (because|if|and) (it )?(have|has|had) /.test(us.replace(/^ (?:in|on|at|near|here|behind|under|next|from)(?: \w+){1,}? (?=(have|has|had) (a|an|water) )/," "))))return !/ because of /.test(us);
    if(p==="goingto"&&/ (go|goes) (to )?\w+/.test(us)&&!FUT.test(us)&&ratio<.55&&/ (tomorrow|tonight|next) /.test(ts))return true;
    if(bad&&(bad.p===p||ed.some(y=>near(y,bad.i))))return true;
    if(p==="mustnt")return true;
    if(p==="perfever"&&/ already /.test(us)&&/^did$/.test(u[0]))return true;
    if(p==="perfnow"&&q&&/^how (long|much time) (is|are|do|does|did) /.test(us.trim()+" ")&&/ (have|has) /.test(ts))return true;
    if(!tight||turned)return false;
    const gone=c2=>causes.some(o=>o.p===c2);
    if(p==="be"&&(ed.some(y=>y.k==="extra"&&(y.a==="being"||NOM.has(u[y.i+1]||"")||u[y.i+1]==="you"))||/ because of /.test(us)||/^ (do|does|did) (this|that|the|your|his|her) \w+ have /.test(us)))return false;
    if(/^(be|plur)$/.test(p)&&gone("be")&&gone("plur")&&ed.every(y=>y.k==="sub"))return false;   // trocou o número dos dois: combina
    if(p==="be"&&ed.some(y=>y.k!=="miss"&&/^(but|and|because|so)$/.test(u[y.i-2]||"")&&(NOM.has(u[y.i-1]||"")||u[y.i-1]==="it")))return false;
    if(p==="neg"&&(u.some((w,i)=>w==="no"&&!/^(i|you|he|she|we|they|it)$/.test(u[i-1]||"")&&!MODAL.has(u[i-1]||"")&&!aux1(u[i+1]||"")&&!AUX.has(u[i-1]||""))&&!/ not /.test(us)||/ un(comfortable|happy|able|fair|safe|healthy|clear|kind|lucky|usual) /.test(us)))return false;
    if(p==="art"&&[0,1].some(k=>/^(furniture|police|luggage|traffic|water|food|plastic|glass|paper|noise|electricity)$/.test(u[x.i+k]||"")))return false;
    if(p==="tense"&&/ing$/.test(x.a||"")&&/ (that|who) /.test(ts)&&!/ (that|who) /.test(us))return false;
    if(/^(be|quest|did)$/.test(p)&&/^ you (sure|ready|okay|ok|want to) /.test(us))return false;
    if(p==="forsince"&&!ed.some(y=>/^(for|since|ago|there|has|have|is|from)$/.test(y.a||"")||/^(for|since|ago)$/.test(y.b||"")))return false;
    if(p==="prep"&&x.k==="extra"&&u[x.i+1]==="the"&&t[x.j]!=="the")return false;
    if(perf&&!/ (yesterday|ago|last|when) /.test(ts)&&/^(be|tense|did|perf|perfever|passive|neg|ing)$/.test(p))return false;
    if(prog&&/^(be|tense|modal|to|ing|did|perf|cond2|shouldhave|goingto)$/.test(p))return false;
    if(/ have been \w+ing /.test(us)&&!/ (for|since|how long) /.test(ts)&&/^(perfnow|cont)$/.test(p))return false;
    if(/^(goingto|willnow|cond1)$/.test(p))return !FUT.test(us)&&!/ promise to /.test(us)&&!u.some((w,i)=>/ing$/.test(w)&&VERB[w]&&!t.includes(w));
    if(p==="tense"&&x.k==="extra"&&AUX.has(x.a))return false;
    if(p==="neg"&&/ (nothing|nobody|noone|nowhere|not even) /.test(us))return false;
    if(p==="comp"&&/ more (narrow|quiet|simple|clever|polite|friendly|shy|gentle|common) /.test(us))return false;
    if(p==="to"&&/^an?$/.test(u[x.i+1]||""))return false;
    if(p==="plur"&&ed.every(y=>/^(this|that)$/.test(y.a)&&/^(this|that)$/.test(y.b)||/^(these|those)$/.test(y.a)&&/^(these|those)$/.test(y.b)))return false;
    if(p==="ing"&&NOM.has(u[x.i-1]||"")&&!NOM.has(t[x.j-1]||"")&&!BE.has(t[x.j-1]||""))return false;
    if(p==="ing"&&/ (have|has) /.test(us)&&/ been \w+ing /.test(ts)&&u.some((w,i)=>pp(w)&&u[i-1]!=="been"&&t.some(z=>/ing$/.test(z)&&baseOf(z)===baseOf(w))))return false;   // "have you practiced lately": outro jeito possível
    if(p==="relmiss"&&u.some(w=>/ing$/.test(w)&&VERB[w]&&!t.includes(w)))return false;
    if(p==="ifwhen")return / (will|would) /.test(ts);
    if(p==="pron")return ed.some(y=>y.k==="sub"&&(/^(i|he|she|we|they)$/.test(y.a)&&/^(me|him|her|us|them)$/.test(y.b)||/^(me|him|us|them)$/.test(y.a)&&/^(i|he|she|we|they)$/.test(y.b))||y.k==="miss"&&(y.j===0||/^(and|but|because|if|when|that|so|while)$/.test(t[y.j-1])||BE.has(t[y.j+1])||t[y.j+1]==="had"&&u[y.i]==="had")||y.k==="extra"&&/^(who|that|which)$/.test(u[y.i-1]||""));
    if(p==="prep"&&x.k==="extra"&&x.a==="for"&&e.some(y=>y.k==="extra"&&y.i===x.i+1&&/^(me|you|him|her|us|them)$/.test(y.a)))return false;   // "wrap this for me": a mais, mas certo
    if(p==="art"&&x.k==="sub"&&/^an?$/.test(x.a)&&/^an?$/.test(x.b)&&u[x.i+1]!==t[x.j+1])return false;   // o artigo combina com a palavra da pessoa
    if(p==="art"&&t[x.j+1]==="lot"&&!u.includes("lot"))return false;   // “muito” não é falta de artigo
    if(p==="art"&&[0,1,2].some(k=>/^(life|work|rent|fire|treasure|cake|pizza|dessert|money|cash)$/.test(u[x.i+k]||"")))return false;
    if(p==="art")return ed.every(y=>y.k==="miss"&&/^an?$/.test(y.b)&&!/[^su]s$/.test(t[y.j+1]||"")||y.k==="miss"&&y.b==="the"&&(KNOWN.has((t[y.j+1]||"")+"s")||opts.every(o=>o.t.includes("the")&&!o.k.includes(` ${t[y.j-1]} ${t[y.j+1]} `)))&&!/s$/.test(t[y.j+1]||"")||y.k==="sub"&&/^an?$/.test(y.a)&&/^an?$/.test(y.b)||y.k==="sub"&&y.b==="some"||y.k==="sub"&&!/^(some|any)$/.test(y.a));
    if(p==="prep"&&/^c/.test(s.id)&&/ in work /.test(us))return false;   // no inglês britânico, *in work* é “no serviço”
    if(p==="prep")return ed.every(y=>y.k!=="extra"||!PART.test(y.a)||e.length===1&&y.i<u.length-1&&!/^(before|after|with|by|up|out|off|over|down)$/.test(y.a)&&!(y.a==="in"&&VERB[u[y.i-1]]));
    if(p==="order")return e.length<=2&&ed.length===2&&Math.abs(ed[0].i-ed[1].i)<=2&&!/ly$/.test(x.a||x.b)&&!(ed.some(y=>y.j===0)||ed.some(y=>y.i===0));
    if(/^(be|s3)$/.test(p)&&(TEAM.test(us)||/ have (\w+ )?(team|family|company|staff) /.test(us)))return false;
    if(p==="be")return !(x.a==="been"&&pp(u[x.i+1]));
    if(p==="poss"&&/^\d/.test(s.unit||"")){const z=(s.pt||"").toLowerCase(),a=/ dela[s]?\b/.test(z)&&!/ dele/.test(z)&&/ his /.test(us)&&!/ his /.test(ts),b=/ dele\b/.test(z)&&!/ dela/.test(z)&&/ her /.test(us)&&!/ her /.test(ts);if(a||b)return true;}
    if(p==="poss")return !ed.some(y=>y.k==="sub"&&POSS.has(y.a)&&POSS.has(y.b)&&/^(his|her|their|its)$/.test(y.a));
    if(p==="mustbe")return !/ (has|have) to be /.test(us);
    if(p==="passive")return !/ (get|got|gets|getting) /.test(us);
    if(p==="perfever")return !/ (never|ever) /.test(us)||/ (have|has) /.test(us);
    if(p==="whenw")return !/^(while|as)$/.test(x.a)||!/ing$/.test(u.slice(u.indexOf(x.a)+1,u.indexOf(x.a)+5).join(" ").match(/\w+ing\b/)?.[0]||"")&&/ (was|were) /.test(ts);
    return true;
  };
  for(const c of causes)c.sure=Boolean(firm(c));
  pastPerfect({t,u,us,q,opts,causes});
  if((+s.unit>14||/^r-(reported|askedif)/.test(s.id))&&reportedSpeech({t,u,us,ts,opts,causes}))bad=null;
  if((+s.unit>15||/^r-(whose|whichcomma|prepend)/.test(s.id))&&linkWords({t,u,us,ts,opts,causes,s}))bad=null;
  const own=unitNo(s)>22&&ruled(us,ts,opts,unitNo(s));if(own){causes.splice(0,9,{p:own.p,msg:own.msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});bad=null;}
  else if((+s.unit>21||/^r-(wish|wishhad|havedone)/.test(s.id))&&wishHave({t,us,opts,causes}))bad=null;
  else if((+s.unit>20||/^r-(although|however|sothat)/.test(s.id))&&contrast({raw,s,t,us,opts,causes}))bad=null;
  else if((+s.unit>19||/^r-(muchmany|fewlittle|tooenough)/.test(s.id))&&howMuch({raw,s,t,u,us,ts,causes}))bad=null;
  else if((+s.unit>18||/^r-(indirect|indif|couldyou)/.test(s.id))&&politeAsk({raw,t,us,ts,opts,causes}))bad=null;
  else if((+s.unit>17||/^r-phr/.test(s.id))&&twoPieces({raw,s,us,causes}))bad=null;
  else if((+s.unit>16||/^r-(gerund|infin|ingprep)/.test(s.id))&&[t,...opts.map(o=>o.t)].some(x=>verbAfter({t:x,u,us,opts,causes})))bad=null;
  if(+s.unit>13||/^r-perfcont/.test(s.id))perfectCont({u,us,opts,causes});
  const wild=e.filter(x=>/^w:|extra/.test(x.p||"")||x.p==="art"&&x.k==="miss").length;
  causes.forEach(c=>delete c.ed);
  const lost=!own&&(wild>Math.max(2,t.length*.45)||best.d/t.length>.72);   // se a regra da unidade reconheceu o erro, a frase não está perdida
  const kept=e.filter(x=>x.k==="miss"||x.k==="sub").length,share=(t.length-kept)/Math.max(u.length,t.length);
  const pt=u.find(w=>w.length>3&&!/^\d/.test(w)&&!t.includes(w)&&!KNOWN.has(w)&&!VERB[w]&&tokens(s.pt||"").includes(w));
  if(spellOnly&&spell.length&&!bad?.msg)return {state:"detalhe",right:best.p,causes,spell,u,t,e};
  // outra construção com as mesmas palavras de conteúdo (ativa e passiva, por exemplo) e sem erro dentro dela
  const meat=l=>new Set(l.filter(w=>w.length>2&&!AUX.has(w)&&!BE.has(w)&&!HAVE.has(w)&&!MODAL.has(w)&&!PREP.has(w)&&!DET.has(w)&&!/^(and|but|because|than|not|there|who|that|which|what|very)$/.test(w)).map(baseOf)),mu=meat(u),mt=meat(t),both=[...mt].filter(w=>mu.has(w)).length;
  const offTopic=()=>{const l=s.exact?[]:offSense(u,opts,s,e,t);return l.length?{state:lost&&share<.4||l.length>2?"nao-reconhecida":"errada",right:best.p,causes:lost&&share<.4||l.length>2?[]:l.slice(0,2).map(m=>({p:"w:"+wordKey(m.z,s),msg:`*${cap(m.en)}* é “${m.pt}”, e a frase não fala disso.`})),spell,u,t,e}:null;};
  if(lost&&!bad&&!pt&&!s.exact&&share<.4&&!otherSense({s,raw,u,us,t,e,opts})&&both>=2&&both>=mt.size*.6&&!offSense(u,opts,s,e,t).length)return {state:"talvez",right:best.p,causes:[],spell,u,t,e};
  if(e.length<=3&&!bad&&!s.exact&&/ may be /.test(us)){const m=lastCheck({u,t,us,ts,e,s,opts,raw});if(m)return {state:"errada",right:best.p,causes:[m],spell,u,t,e};}
  if((lost&&share<.4||pt&&share<.4)&&!(bad&&/^w:(hope|so)$/.test(bad.p)))return {state:"nao-reconhecida",right:best.p,causes:[],u,t,e,spell};
  if(/^ (do|does|did) (am|is|are|was|were) /.test(us)&&BE.has(t[0]))bad={i:0,p:"quest",msg:`Com *${t[0]}* a pergunta não leva *${u[0]}*: *${cap(t.slice(0,3).join(" "))}*…`};
  const sure=causes.filter(c=>c.sure);
  if(bad?.msg){for(let i=sure.length-1;i>=0;i--)if(sure[i].p===bad.p)sure.splice(i,1);sure.unshift({p:bad.p,msg:bad.msg,sure:true});}
  else if(bad&&!sure.some(c=>c.p===bad.p||c.p!=="w:"&&FLAWS[bad.p]===undefined))if(!sure.length||/^(quest|w:.+)$/.test(bad.p))sure.unshift({p:bad.p,msg:FLAWS[bad.p]?FLAWS[bad.p](u,bad.i,t):"Confira a ordem desta parte da frase.",sure:true});
  // um erro só não vira duas mensagens
  if(bad&&bad.p==="order"&&sure.length===1&&sure[0].p==="art"&&u.length===t.length)sure[0]={p:"order",msg:FLAWS.order(u,bad.i,t),sure:true};
  if(bad&&/ (am|is|are) marry /.test(us)&&t.includes("married"))sure.splice(0,9,{p:"w:married",msg:"“Casado” é *married*, com o final. *Marry* é a ação de casar.",sure:true});
  const got=p=>sure.some(c=>c.p===p),drop=(...ps)=>{for(let i=sure.length-1;i>=0;i--)if(ps.includes(sure[i].p))sure.splice(i,1);};
  if(bad?.p==="phrasal")drop("pron","extra","order","be");
  if(bad?.p==="perfcount"){drop("perf","be","ing","tense","perfnow","perfcont","perfcount");sure.unshift({p:"perfcount",msg:FLAWS.perfcount(u,bad.i,t),sure:true});}
  if(got("quest"))drop("pron","order","w:have","w:do","did");
  if(got("superl"))drop("comp");
  if(got("order"))for(let i=sure.length-1;i>=0;i--)if(sure[i].p==="prep"&&/^Sobrou/.test(sure[i].msg))sure.splice(i,1);
  if(u.includes("will")&&u.includes("be")&&got("tense"))drop("be");
  if(got("iff"))drop("cond2","ifwere","goingto","willnow");
  if(got("perfever")||got("perfnow"))drop("perf");
  // falso amigo: a palavra que a frase pede não está em nenhuma parte da resposta
  if(!sure.some(c=>/^w:/.test(c.p)))for(const a of new Set(u.flatMap(w=>/s$/.test(w)?[baseOf(w),w]:stems(w))))for(const y of t){const m=stems(y).map(b=>FRIEND[a+"|"+b]).find(Boolean);if(m&&!(/^c/.test(s.id)&&SOFT.has(a+"|"+baseOf(y)))&&!u.includes(y)&&!opts.some(o=>o.t.map(baseOf).includes(a))){sure.unshift({p:"w:"+wordKey(y,s),msg:m,sure:true});break;}}
  if(pt&&!/^(solar|exterior|interior|natural|total|final|regular|local|popular|material|normal|control|director|motor|error|favor|vapor|horror|social|personal|original|special|hospital|hotel|radio|animal|animals|sofa|piano|video|menu|taxi|euro|real|oral|legal|ideal|central|rural|capital|digital|similar|terror|humor|rumor|tumor|sensor|doctor|professor|actor|radar|bar|chocolate|banana|zebra|camera|drama|era|diploma)$/.test(pt))sure.unshift({p:"w:"+wordKey(pt,s),msg:`*${cap(pt)}* é português. O curso esperava *${best.p}*`,sure:true});
  // no "montar" as palavras já estão dadas: só a ordem pode errar. Trocar as duas partes da frase de lugar ou mudar um advérbio continua valendo
  if(s.tiles&&!sure.length&&u.length===t.length&&[...u].sort().join()===[...t].sort().join()){
    const a=u.join(" "),swap=/^(if|when|while|because|before|after|on|in|at|last|next|every)$/,turn=t.some((w,i)=>i&&(swap.test(w)||swap.test(t[0]))&&[...t.slice(i),...t.slice(0,i)].join(" ")===a),
      moved=t.some((w,i)=>/(ly|always|also|often|never|now|today|yesterday|tomorrow|soon|again|sometimes|please|just|still|already)$/.test(w)&&t.filter((_,j)=>j!==i).join(" ")===(k=>u.filter((_,j)=>j!==k).join(" "))(u.indexOf(w)));
    if(!turn&&!moved){const j=t.findIndex((w,i)=>w!==u[i]);sure.push({p:"order",msg:`As palavras estão certas, mas a ordem é outra. A frase começa a mudar em ${phrase(j,1,2)}.`,sure:true});}
  }
  // ele no lugar de ela, ou o contrário
  for(const [a,b,m] of [["he","she","*He* é “ele”. “Ela” é *she*."],["she","he","*She* é “ela”. “Ele” é *he*."]])if(u.includes(a)&&!u.includes(b)&&opts.every(o=>o.t.includes(b)&&!o.t.includes(a))&&!got("pron"))sure.push({p:"pron",msg:m,sure:true});
  if(!sure.length&&!s.exact&&!offTopic()){const m=otherSense({s,raw,u,us,t,e,opts});if(m)sure.push({...m,sure:true});}
  // “nós terminamos” pode ser hoje ou ontem: sem data nem aviso na frase, o outro tempo não é erro
  const nos=!s.exact&&e.length===1&&e[0].k==="sub"&&!bad&&VERB[e[0].a]?.some(v=>v.t==="base"||v.t==="past")&&!/quando|enquanto|porque|estava| e |(?<! do) que /i.test(s.pt)&&baseOf(e[0].a)===baseOf(e[0].b)&&/^we$/.test(t[e[0].j-1]||"")&&/\bnós (?:não )?(\w+[aei]mos)\b/i.exec(s.pt||"");
  if(nos&&!/^(estamos|somos|vamos|temos|fazemos|fizemos|tivemos|vimos|fomos|queremos|podemos|sabemos|sejamos)$|(aremos|eremos|iremos|[áêí]\w+mos|íamos)$/i.test(nos[1])&&!/ontem|sempre|nunca|tod[ao]|já|passad|costume|aconteceu|agora|hoje/i.test(s.pt+" "+(s.nota||"")))
    return {state:"talvez",right:best.p,causes:[],tip:`Em português, “${nos[1]}” pode ser costume ou coisa que já passou. Aqui o curso ${VERB[e[0].b]?.some(v=>v.t==="base")?"fala do costume":"fala do que já passou"}.`,spell:[],u,t,e};
  // duas mensagens para o mesmo erro: fica uma
  if(sure.length>1){sure.sort((a,b)=>rank(a,bad)-rank(b,bad));const say=sure.some(c=>/^w:(say|explain|tell)$/.test(c.p));if(say)for(let i=sure.length-1;i>=0;i--)if(sure[i].p==="pron"&&/^Sobrou/.test(sure[i].msg)||sure[i].p===(/^c/.test(s.unit)?"w:tell":"w:say")&&sure.some(c=>c.p===(/^c/.test(s.unit)?"w:say":"w:tell")))sure.splice(i,1);}
  if(sure.length>1&&sure.some(c=>/^w:/.test(c.p))){const i=sure.findIndex(c=>/^Confira o verbo \*to be\*/.test(c.msg));if(i>=0)sure.splice(i,1);}   // a palavra trocada já explica: “confira” só confunde
  if(sure.length>1)for(const c of sure)c.msg=c.msg.replace(/^As palavras estão certas, mas a ordem é/,"A ordem certa é");   // com outro erro ao lado, as palavras não estão todas certas
  // "renovado o passaporte": o português não diz de quem é, então *the passport* também serve. Corpo, roupa e família pedem o dono em inglês
  if(!s.exact&&unitNo(s)>22&&!bad&&e.length===1&&e[0].k==="sub"&&sure.length&&sure.every(c=>c.p==="poss")&&(e[0].a==="the"&&/^(my|your|his|her|our|their)$/.test(e[0].b)||e[0].b==="the"&&/^(his|her|their)$/.test(e[0].a))&&!OWN_PT.test(s.pt)&&!t.slice(e[0].j+1,e[0].j+3).some(w=>OWN_EN.test(w)))return {state:"talvez",right:best.p,causes:[],spell:[],u,t,e};
  if(sure.length)return {state:"errada",right:best.p,causes:sure.sort((a,b)=>rank(a,bad)-rank(b,bad)).slice(0,2),spell,u,t,e};
  const late1=!s.exact&&lastCheck({u,t,us,ts,e,s,opts,raw});if(late1)return {state:"errada",right:best.p,causes:[late1],spell,u,t,e};
  if(s.exact)return {state:"errada",right:best.p,causes:causes.slice(0,2).map(c=>({p:c.p,msg:c.msg})),spell,u,t,e};
  const off=offTopic();if(off)return off;
  if(!s.exact&&mt.size&&(both?unrelated(mu,s,opts)>Math.max(1,both):unrelated(mu,s,opts)===mu.size&&mu.size))return {state:"nao-reconhecida",right:best.p,causes:[],u,t,e,spell};
  const fut=causes.find(c=>/^(goingto|willnow|cond1)$/.test(c.p));
  return {state:"talvez",right:best.p,causes:[],tip:fut?`*Will* e *going to* às vezes se trocam. Aqui o curso treina *${/ will /.test(ts)?"will":"going to"}*.`:doubtTip({u,t,e}),spell:[],u,t,e};
}
/* ---------- 4b. O sentido ----------
   Uma frase curta pode estar bem escrita e dizer outra coisa: quem faz, se nega, de quem é, quantos são.
   Isso o português já responde, então não é dúvida. */
const NEGATIVE=/^(not|never|no|nobody|noone|nothing|none|nowhere|neither|nor|cannot)$/,ALMOST=/^(without|against|remember\w*|prevent\w*|hardly|barely|rarely|seldom|few|little|only|until|unless|too|fail\w*|refus\w*|avoid\w*|stop\w*|quit|miss\w*|lack\w*|forg[eo]t\w*|un\w{3,}|im\w{4,}|in\w{5,}|dis\w{4,}|ir\w{4,}|\w+less|bad|wrong|single|empty|closed|free|off|alone|late|last|anymore)$/;
const negates=t=>t.some(w=>NEGATIVE.test(w));
const SUBJECT={eu:"i","você":"you","vocês":"you",ele:"he",ela:"she","nós":"we",eles:"they",elas:"they"},SAYS={i:"eu",you:"você",he:"ele",she:"ela",we:"nós",they:"eles"},SELF={i:/^(i|me|my|mine|myself)$/,you:/^you/,he:/^(he|him|his|himself)$/,she:/^(she|her|hers|herself)$/,we:/^(we|us|our|ours|ourselves|let)$/,they:/^(they|them|their|theirs|themselves)$/};
function otherSense({s,raw,u,us,t,opts}){
  const pt=(s.pt||"").toLowerCase(),nota=(s.nota||"").toLowerCase();
  // quem faz
  const first=pt.match(/^(?:[“"]?)(eu|vocês|você|eles|elas|ele|ela|nós)(?= )(?! (?:mesm|própri|e (?:eu|você|ele|ela|o|a|os|as|meu|minha|seu|sua) ))/),want=first&&SUBJECT[first[1]],who=u[0];
  if(want&&SELF[who]&&who!==want&&!u.some(w=>SELF[want].test(w))&&opts.every(o=>o.t.some(w=>SELF[want].test(w))&&!o.t.some(w=>SELF[who].test(w))))
    return {p:"pron",msg:`*${cap(who)}* é “${SAYS[who]}”. “${cap(first[1])}” é *${want==="i"?"I":want}*.`};
  // quem recebe
  for(const [a,b,m] of [["him","her","“Ela”, depois da ação, é *her*. *Him* é “ele”."],["her","him","“Ele”, depois da ação, é *him*. *Her* é “ela”."]])
    if(u.includes(a)&&!u.includes(b)&&!u.includes(a==="him"?"she":"he")&&opts.every(o=>o.t.includes(b)&&!o.t.some(w=>SELF[a==="him"?"he":"she"].test(w))))return {p:"pron",msg:m};
  // a frase afirma, e a resposta pergunta
  if(!/\?/.test(pt)&&(first||/^(os?|as?|uma?|meus?|minhas?|est[ea]s?|ess[ea]s?|aquel[ea]s?|há) /.test(pt))&&/\?\s*$/.test(raw)&&(BE.has(who)||AUX.has(who)||MODAL.has(who)||HAVE.has(who)||/^(what|where|when|why|how|who)$/.test(who))&&!opts.some(o=>o.t[0]===who))
    return {p:"quest",msg:"A sua é uma pergunta, e a frase em português não pergunta nada."};
  // nega ou não nega
  if(/(^|[ ,])(não|nunca|jamais|ninguém|nada|nenhuma?)(?=[ ,.?!]|$)/.test(pt.replace(/,? não (é|foi|está|acha|tem|vai)\?$/,""))&&opts.every(o=>negates(o.t))&&!u.some(w=>NEGATIVE.test(w)||ALMOST.test(w))&&!/ (instead of|rather than|not) /.test(us))
    return {p:"neg",msg:"A frase em português nega, e a sua não. Falta o *not*."};
  // um, e não o meu
  const i=u.findIndex(w=>/^(my|your|his|her|our|their)$/.test(w));
  if(i>=0&&BE.has(u[i-1]||"")&&!/\b(meus?|minhas?|teus?|tuas?|seus?|suas?|noss[oa]s?|del[ea]s?|de você)\b/.test(pt+" "+nota)&&opts.every(o=>!o.t.some(w=>w===u[i])&&o.t.some((w,k)=>/^an?$/.test(w)&&BE.has(o.t[k-1]||""))))
    return {p:"art",msg:`*${cap(u[i])}* é “${OWNER[u[i]]}”, e a frase não diz de quem é. Use *a* ou *an*.`};
  // who's no lugar de whose
  const m=raw.match(/\bwho['’]s (\w+) (is|are|was|were|has|have|can|will|works?|lives?)\b/i);
  if(m&&opts.some(o=>o.t.includes("whose"))&&!opts.some(o=>/^who is /.test(o.k)))return {p:"whose",msg:"*Who’s* é “who is”. “Cujo” se escreve *whose*."};
  // dez países, e não dez país
  const k=u.findIndex((w,j)=>/^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|many|several|these|those)$/.test(w)&&u[j+1]&&!/s$/.test(u[j+1])&&t.some((x,l)=>t[l-1]===w&&x!==u[j+1]&&(x===u[j+1]+"s"||x===u[j+1]+"es"||x===u[j+1].replace(/y$/,"ies"))));
  if(k>=0){const word=t.find((x,l)=>t[l-1]===u[k]&&x.startsWith(u[k+1].replace(/y$/,"")));return {p:"plur",msg:`Com *${u[k]}* é mais de um: *${u[k]} ${word}*.`};}
  // foi e ainda não voltou
  if(/ (has|have) been (to|in|at) /.test(us)&&!/ (should|could|would|must|might|may) have /.test(us)&&opts.every(o=>o.t.includes("gone")&&!o.t.includes("been")))return {p:"beengone",msg:"Foi e ainda não voltou, então é *gone*. *Been* é foi e voltou."};
  return null;
}
/* Quantas palavras da resposta têm sentido conhecido que a frase não traz. */
function unrelated(mu,s,opts){
  const said=new Set(roots(`${s.pt||""} ${s.nota||""}`)),own=new Set(opts.flatMap(o=>o.t).flatMap(w=>[w,baseOf(w)]));let n=0;
  for(const w of own)for(const r of (meansOf(w)?.all||[]).flatMap(roots))said.add(r);
  for(const w of mu){const m=meansOf(w);if(!own.has(w)&&!own.has(baseOf(w))&&!LOOSE_WORD.has(w)&&!LOOSE_WORD.has(baseOf(w))&&!PREP.has(w)&&m&&![w,m.en].some(x=>[...(TWIN[x]||[])].some(y=>own.has(y)))&&!m.all.flatMap(roots).some(r=>said.has(r)||r.length>3&&[...said].some(q=>q.length>3&&(q.startsWith(r)||r.startsWith(q)))))n++;}
  return n;
}
/* I wish e have it fixed. Devolve se achou erro. */
const doneModel=o=>(" "+o.k+" ").match(/ (have|had|has|get|got) ((?:the|my|her|his|that|this|your|our|its|not my|a) (?:\w+ )?\w+?) (\w+ed|cut|made|done|put) /);
function wishHave({t,us,opts,causes}){
  const say=(p,msg)=>{causes.splice(0,9,{p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},pp=w=>VERB[w]?.some(f=>f.t==="pp"),ts=" "+t.join(" ")+" ";
  let m;
  if(/ wish(es)? /.test(ts)){
    const cl=ts.split(/ wish(?:es)? (?:that )?/)[1]||"",show="*"+cl.trim().split(" ").slice(0,4).join(" ")+"*",W=cl.match(/ had (?:not )?(\w+) /),past=Boolean(W&&pp(W[1])&&!/^(more|better)$/.test(W[1]));
    if(!/ wish(es|ed)? /.test(us)&&/ (want|wants|wanted|hope|hopes|hoped) /.test(us))return say("wish","Desejo do que não é real é *I wish*. *I wanted* conta uma vontade de verdade, e *I hope* fala do que ainda pode acontecer.");
    const r=(us.split(/ wish(?:es)? (?:that )?/)[1]||"");
    if(r){
      if(/^(be|had|could|were|was|have|can|did|know|knew) /.test(r))return say("wish",`Falta a pessoa depois de *wish*: *I wish* ${show}.`);
      const SU="(?:i|you|he|she|it|we|they|there|today|(?:the|my|her|his|your|our) \\w+)";
      if(past){
        if(new RegExp("^"+SU+" (would have|have|has|did not|do not|was|were|could have) ").test(r)&&!/ had /.test(" "+r)||(m=r.match(new RegExp("^"+SU+" (\\w+) ")))&&m[1]!=="had"&&VERB[m[1]])return say("wishhad",`Já passou, então o desejo leva *had* e a terceira forma: ${show}.`);
      }else{
        if(m=r.match(new RegExp("^"+SU+" (am|is|are|have|has|can|will|be|do|does) ")))return say("wish",`Depois de *I wish*, o verbo volta um passo para o passado: ${show}.`);
        if(/^i would /.test(r)&&/^i /.test(cl))return say("wish",`Para você mesmo, não use *would* depois de *I wish*: ${show}.`);
        if((m=r.match(new RegExp("^"+SU+" (\\w+) ")))&&VERB[m[1]]&&VERB[m[1]].every(f=>f.t==="base"||f.t==="s"))return say("wish",`Depois de *I wish*, o verbo volta um passo para o passado: ${show}.`);
      }
    }
  }
  const D=opts.map(doneModel).find(Boolean);
  if(D&&opts.every(o=>doneModel(o)||/ haircuts? /.test(" "+o.k+" "))){
    const [,H,thing,done]=D,b=VERB[done]?.find(f=>f.t==="pp")?.b,last=thing.split(" ").pop(),forms=Object.keys(VERB).filter(w=>VERB[w].some(f=>f.b===b)),alt=forms.join("|"),show=`*${H} ${thing} ${done}*`;
    if(b&&us.includes(" "+last+" ")){
      if(m=us.match(new RegExp(` (have|had|has|get|got) (?:${alt}) (?:\\w+ ){0,2}${last} `)))return say("havedone",`A coisa fica no meio: ${show}. *Had ${done}* junto quer dizer que a pessoa mesma fez.`);
      if((m=us.match(new RegExp(` (?:have|had|has|get|got) (?:\\w+ ){0,2}${last} (?:to )?(${alt}|${b}ed|${b}ted) `)))&&!pp(m[1]))return say("havedone",`No fim vai a terceira forma: ${show}.`);
      if(new RegExp(` (?:${alt}) (?:\\w+ ){0,2}${last} `).test(us)&&!new RegExp(` (have|had|has|get|got) (?:\\w+ ){0,2}${last} `).test(us))return say("havedone",/ (order|ordered|sent|asked|made|told|send|make|order) /.test(us)?`“Mandar fazer” não se traduz peça por peça. Use *have*: ${show}.`:`Assim a própria pessoa faz o serviço. Para “mandar fazer”, use *have*: ${show}.`);
    }
  }
  return false;
}
/* although, however e so that. Devolve se achou erro. */
function contrast({raw,s,t,us,opts,causes}){
  const say=(p,msg)=>{causes.splice(0,9,{p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},has=w=>opts.some(o=>(" "+o.k+" ").includes(" "+w+" ")),low=raw.toLowerCase();
  const al=has("although"),ho=has("however"),so=opts.some(o=>/ so (that|i|you|he|she|it|we|they|the|her|people) /.test(" "+o.k+" "))&&/ so \{that \|\}|\{so[^}]*\} \{that/i.test(s.en);
  let m;
  if(al){
    if(/ although /.test(us)&&/ but /.test(us))return say("although","*Although* já é “embora”. Não ponha *but* na outra parte.");
    if(/ however /.test(us)&&!/ although /.test(us))return say("although","“Embora” é *although*. *However* é “porém” e começa uma frase nova.");
    if(/ (despite|in spite of|in spite) (of )?(it|he|she|they|we|i|you|(?:the|my|her|his) \w+ (?:is|was|are|were|has|had|do|does|did)) /.test(us)||/\b(despite|in spite) (of )?(it|he|she|they|we|i) /.test(low))return say("although","*Despite* pede só um nome: *despite the rain*. Com uma frase inteira, use *although*.");
    if(/\b(although|even though|though) (of )?(the|my|his|her) \w+,/.test(low))return say("although","Depois de *although* vem uma frase inteira, com verbo: *although it was cold*.");
  }
  if(ho){
    if(/ but however | however but /.test(us))return say("however","Escolha uma: *but* ou *However*. As duas juntas repetem a ideia.");
    if(/[.;!] *(although|even though)\b/.test(low))return say("however","Para começar uma frase nova, “porém” é *However*. *Although* junta duas partes na mesma frase.");
    if(/ (therefore|thus) /.test(us))return say("however","*Therefore* é “portanto”. “Porém” é *However*.");
  }
  if(so){
    if(!/ so /.test(us)&&(/ (for|to|in|by) that (i|you|he|she|it|we|they|the|her|his|my|people|not) /.test(us)||/ for (i|he|she|we|they) /.test(us)||/ for (you|it) (do|does|did|will|would|can|could|not (?!to )|gets?|is|are|stays?|understands?) ?/.test(us)||/ for (the|my|her|his) \w+ (do|does|did|will|would|can|could|stays?|stayed|gets?) /.test(us)||/ for people (do|will|would|can|could|stay|stayed) /.test(us)||/ for not (get|be|forget|worry|miss|lose|wake) /.test(us)))return say("sothat","“Para que” é *so that*. *For* não abre uma frase com verbo.");
    if(opts.every(o=>/ (would|could|did) /.test(" "+o.k+" "))&&(m=us.match(/ so (?:that )?(?:\w+ ){1,2}(will|can|do not|does not) /)))return say("sothat",`A história está no passado, então depois de *so that* use ${m[1]==="can"?"*could*":m[1]==="will"?"*would* ou *could*":"*would not*"}.`);
  }
  return false;
}
/* quanto, poucos, demais, o bastante. Devolve se achou erro. */
function howMuch({raw,s,t,u,us,ts,causes}){
  const say=(p,msg)=>{causes.splice(0,9,{p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},xs=expand(s.en).slice(0,80).map(x=>" "+words(x).join(" ")+" "),R=" "+words(raw).join(" ")+" ",any=re=>xs.some(x=>re.test(x));
  let m;
  if(any(/ enough /)&&/ (enoughs?|sufficient) /.test(R)){
    if(any(/ old enough /)&&/ (enough|sufficient) age | age (enough|sufficient) /.test(R))return say("tooenough","“Ter idade suficiente” é *be old enough*: a idade usa *be*, e *enough* vem depois de *old*.");
    if((m=R.match(/ (enough|sufficient) (\w+) /))&&any(new RegExp(` ${m[2]} enough `)))return say("tooenough",`*Enough* vem depois da qualidade: *${m[2]} enough*.`);
    if((m=R.match(/ (\w+) (enoughs?|sufficient) /))&&any(new RegExp(` enough ${m[1]} `)))return say("tooenough",`*Enough* vem antes do nome: *enough ${m[1]}*.`);
    if((m=R.match(/ (\w+) sufficient /))&&!/^(is|are|was|were|be)$/.test(m[1])&&any(new RegExp(` ${m[1]} enough `)))return say("tooenough",`Depois de uma qualidade, “o bastante” é *enough*: *${m[1]} enough*.`);
  }
  if((m=R.match(/ too (?:much|many) (\w+) /))&&any(new RegExp(` too ${m[1]} `)))return say("tooenough",`Antes de uma qualidade, *too* vai sozinho: *too ${m[1]}*.`);
  if((m=R.match(/ (\w+) (?:too much|too many|too) /))&&any(new RegExp(` too (much |many )?${m[1]} `))&&!any(new RegExp(` ${m[1]} too `)))return say("tooenough",`“Demais” vem antes em inglês: *too ${any(new RegExp(` too much ${m[1]} `))?"much ":any(new RegExp(` too many ${m[1]} `))?"many ":""}${m[1]}*.`);
  if((m=R.match(/ too (\w+) /))&&!/^(much|many)$/.test(m[1])&&any(new RegExp(` too (much|many) ${m[1]} `)))return say("tooenough",`Antes de um nome, “demais” é *${any(new RegExp(` too many ${m[1]} `))?"too many":"too much"} ${m[1]}*.`);
  if((m=R.match(/ (?:very|so) (\w+) (to|for) /))&&any(new RegExp(` too ${m[1]} ${m[2]} `)))return say("tooenough",`“Demais para” é *too*: *too ${m[1]} ${m[2]}*. *Very* é só “muito”.`);
  if(any(/ (few|little) /)&&(m=R.match(/ (a few|few|a little|little) (\w+) /))&&!any(new RegExp("(?<! a)"+m[0].replace(" little "," little (?:bit of )?")))){
    const n=m[2],x=xs.find(x=>new RegExp(` (a few|few|a little|little) ${n} `).test(x)),w=x&&x.match(new RegExp(` (a few|few|a little|little) ${n} `))[1];
    if(w&&/few/.test(w)!==/few/.test(m[1]))return say("fewlittle",/few/.test(w)?`Isso dá para contar, então é *${w} ${n}*.`:`Isso não se conta, então é *${w} ${n}*.`);
    if(w)return say("fewlittle",/^a /.test(w)?`“${/few/.test(w)?"Alguns”":"Um pouco”"} é *${w}*. Sem o *a*, vira “${/few/.test(w)?"poucos":"pouco"}”, quase nada.`:`“${/few/.test(w)?"Poucos”":"Pouco”"} é só *${w}*. Com *a*, vira “${/few/.test(w)?"alguns":"um pouco"}”.`);
  }
  const c=causes.find(c=>c.p==="plur"&&/use \*(much|many)\*/i.test(c.msg));
  if(c)return say("muchmany",c.msg);
  if((m=R.match(/ (much|many) (\w+) /))&&any(new RegExp(` ${m[1]==="much"?"many":"much"} ${m[2]} `)))return say("muchmany",m[1]==="much"?`Dá para contar, então é *many ${m[2]}*.`:`Não se conta, então é *much ${m[2]}*.`);
  return false;
}
/* perguntas educadas: Do you know where it is?, Could you help me? Devolve se achou erro. */
const LEAD="know|knows|knew|me|us|wonder|wonders|wondering|remember|idea|idea of|forget|forgot|sure|understand|understands|explain|say|asked",ASKW="where|what time|what|who|whom|why|how much|how many \\w+|how long|how often|how|which \\w+|what \\w+|when|whose \\w+|whose",
  INVERT=new RegExp(` (${LEAD}) (?:from |to |in |at )?(${ASKW}) (is|are|was|were|do|does|did|will|can|could|would|should|has|have) (?=(\\w+) )`);
function politeAsk({raw,t,us,ts,opts,causes}){
  const say=(p,msg)=>{causes.splice(0,9,{p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},has=x=>opts.some(o=>(" "+o.k+" ").includes(x)),k=t.findIndex((w,j)=>j>0&&/^(if|whether|what|where|when|why|who|how|which|whose)$/.test(w)),
    show="*"+t.slice(k,k+6).join(" ").replace(/ (the|a|an|my|in|to|on|at|of|for)$/,"")+"*",yes=opts.every(o=>/ (if|whether) /.test(o.k)||/ (hear|hope) /.test(o.k))&&k>0;
  let m;
  if(k>0){
    if(yes){
      if(m=us.match(/ (if|whether) (is|are|was|were|do|does|did|will|can|has|have) (i|you|he|she|it|we|they|the|there|this|that|my|your) /))if(!has(m[0]))return say("indirect",`Depois de *if*, a ordem é comum${/^(do|does|did)$/.test(m[2])?`, sem *${m[2]}*`:""}: ${show}.`);
      if(!/ (if|whether) /.test(us)&&(m=us.match(new RegExp(` (${LEAD}) (that )?(is|are|was|were|do|does|did|will|can|has|have|i|you|he|she|it|we|they|the|there|this|my|your|in|here) `)))&&!(m[1]==="sure"))return say("indif",`“Se” não pode faltar: ${show}.${m[2]?" *That* é “que”.":""}`);
    }
    if((m=us.match(INVERT))&&!has(m[0].slice(m[1].length+1))&&!(m[2]==="who"&&!/^(do|does|did)$/.test(m[3])&&/^(coming|going|in|here|there)$/.test(m[4]))&&!(m[2]==="what"&&/ what there (is|was) /i.test(raw)))return say("indirect",`A pergunta já está no começo da frase. Depois, a ordem é comum${/^(do|does|did)$/.test(m[3])?`, sem *${m[3]}*`:""}: ${show}.`);
    if((m=us.match(new RegExp(` (${LEAD}) (where|how much|what time|when|why) (stays?|costs?|arrives?|leaves?|goes|lives?|lies|comes?|closes?|opens?|stopped) (the|a|my|this|that|he|she|it) `)))&&!has(m[0]))return say("indirect",`Primeiro a pessoa ou a coisa, depois o verbo: ${show}.`);
  }
  if(m=us.match(/ (could|can|would) you (please )?to (\w+) /))return say("couldyou",`Depois de *${m[1]} you*, o verbo vem puro, sem *to*: *${m[1]} you ${m[3]}*.`);
  if((m=us.match(/ (could|can) you (please )?(\w+ing) /))&&VERB[m[3]])return say("couldyou",`Depois de *${m[1]} you*, o verbo vem puro: *${m[1]} you ${baseOf(m[3])}*.`);
  if((m=us.match(/ would you mind (?:to )?(\w+) /))&&VERB[m[1]]&&!/ing$/.test(m[1]))return say("couldyou",`*Would you mind* pede *-ing*: *would you mind ${VERB_ING(baseOf(m[1]))}*.`);
  if((m=us.match(/ would like (of |for )?(\w+) /))&&/ would like to /.test(ts)&&m[2]!=="to"&&VERB[m[2]])return say("couldyou",`“Gostaria de” é *would like to* e o verbo puro: *would like to ${ts.match(/ would like to (\w+) /)[1]}*.`);
  return false;
}
/* verbos de duas peças: turn it off, look after him. Olha o texto como o aluno escreveu. Devolve se achou erro. */
const PIECE=set("up down on off away in out back after for along"),PHR={"give up":"desistir","find out":"descobrir","pick up":"buscar, pegar","put on":"vestir","take off":"tirar, decolar","throw away":"jogar fora","throw out":"jogar fora","turn up":"aumentar","turn down":"abaixar","turn on":"ligar","turn off":"desligar, apagar","fill out":"preencher","fill in":"preencher","look after":"cuidar de","look for":"procurar","look up":"olhar para cima","break down":"quebrar, parar de funcionar","run out":"acabar, ficar sem","come back":"voltar","put away":"guardar","plug in":"ligar na tomada","calm down":"acalmar-se","hang up":"desligar o telefone","show up":"aparecer","get off":"descer","get on":"subir no ônibus ou no trem","get up":"levantar-se da cama","set up":"montar, instalar","grow up":"crescer","go out":"sair","hurry up":"apressar-se","call back":"ligar de volta","get along":"dar-se bem","try on":"experimentar","wake up":"acordar","sit down":"sentar-se","take out":"levar para fora","turn back":"dar meia-volta","put back":"pôr de volta","get out":"sair de dentro","get in":"entrar","give back":"devolver","come in":"entrar","put down":"pôr no chão","go down":"descer","get down":"abaixar-se","go up":"subir","come up":"subir","take up":"começar","call up":"telefonar"},
  STUCK=/^(look after|look for|get off|run out|get along|come back|show up|calm down|break down|grow up|go out|hurry up|give up|look up)$/,WEAK=/^(find out|try on|show up|calm down|wake up|call back|hurry up|come back|grow up|sit down)$/,
  words=x=>x.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z' ]+/g," ").trim().split(/\s+/),MEUS=/^(me|you|him|her|us|them|it|this|that)$/;
const SWAP=[["give up",/ (desist|cease)(ed|s)? /,"*Desist* quase não se usa. “Desistir” é *give up*."],["put on",/ dress(ed|es)? /,"*Dress* é vestir outra pessoa, ou “vestido”. Vestir uma roupa é *put on*."],
  ["pick up",/ search(ed)? /,"*Search* é procurar. Buscar alguém é *pick up*."],["pick up",/ (catch|caught) /,"*Catch* é agarrar no ar. Pegar do chão é *pick up*."],["throw away",/ play(ed)? /,"*Play* é jogar bola ou um jogo. Jogar fora é *throw away*."],["look after",/(?<! take| takes| took| taking) cares? of /,"“Cuidar de” é *look after* ou *take care of*."],
  ["put away",/ guard(ed)? /,"*Guard* é vigiar. Guardar no lugar é *put away*."],["fill out",/ (fulfill|fulfil)(ed)? /,"*Fulfill* é cumprir. Preencher é *fill out*."],["fill out",/ (preench|formulary) /,"“Formulário” é *form*: *fill out a form*."],["plug in",/ (turn|connect) on /,"*Turn on* é ligar o aparelho. Ligar na tomada é *plug in*."],
  ["hang up",/ turn(ed)? off /,"*Turn off* desliga o aparelho. Encerrar a ligação é *hang up*."],["get off",/ (descend(ed)?|go down|went down) /,"Descer do ônibus ou do trem é *get off*."],["run out",/ stay(ed)? without /,"“Ficar sem” é *run out of*. *Stay* é permanecer num lugar."],["come back",/ (turn back|backed) /,"*Voltar* é *come back*."]];
function twoPieces({raw,s,us,causes}){
  const R=words(raw),say=(p,msg,all)=>{for(let i=causes.length-1;i>=0;i--)if(all||/^(order|prep|extra|phr\w+|w:.+-.+)$/.test(causes[i].p)||p!=="phrasal"&&causes[i].p==="art")causes.splice(i,1);causes.unshift({p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;};
  const seen=new Set(),fine=new Set(),xs=expand(s.en).slice(0,60).map(words);let miss=null;
  for(const [id,re,msg] of SWAP){const [v,p]=id.split(" ");if(re.test(" "+R.join(" ")+" ")&&!R.some(w=>VERB[w]&&baseOf(w)===v&&!re.test(" "+w+" "))&&xs.some(X=>X.some((w,i)=>VERB[w]&&baseOf(w)===v&&X.slice(i+1,i+6).includes(p)))&&!xs.some(X=>re.test(" "+X.join(" ")+" ")))return say("phrasal",msg,true);}
  for(const X of xs)for(let i=0;i<X.length;i++){
    if(!VERB[X[i]])continue;const v=baseOf(X[i]);let k=-1;for(let j=i+1;j<Math.min(X.length,i+7);j++)if(PHR[v+" "+X[j]]){k=j;break;}
    if(k<0)continue;const p=X[k],id=v+" "+p,obj=X.slice(i+1,k).join(" "),key=id+"|"+obj+"|"+X[k+1];if(seen.has(key))continue;seen.add(key);
    const a=R.findIndex(w=>VERB[w]&&baseOf(w)===v);if(a<0)continue;
    const span=R.slice(a+1,a+7),b=span.indexOf(p);
    if(b>=0){
      const mid=span.slice(0,b),next=span[b+1]||"";
      if(mid.length===1&&mid[0]==="it"&&obj==="them")return say("pron","São várias coisas, então é *them*, não *it*.",true);
      if(!STUCK.test(id)&&!mid.length&&/^(it|me|him|us|them|you)$/.test(next)&&obj===next)return say("phrorder",`*${cap(next)}* fica entre as duas peças: *${X[i]} ${next} ${p}*.`);
      if(STUCK.test(id)&&mid.length&&!obj&&(MEUS.test(mid[0])||/^(the|my|your|his|her|our|their)$/.test(mid[0]))&&id!=="calm down"&&!(mid.length===1&&mid[0]===X[k-1]))return say("phrkeep",`*${cap(id)}* não se separa: *${X.slice(i,k+(X[k+1]==="of"?3:2)+(/^(the|my|her|his)$/.test(X[k+1]||"")?1:0)).join(" ")}*.`,true);
      if(id==="run out"&&X[k+1]==="of"&&next&&next!=="of")return say("phrkeep","Para dizer o que acabou, são três peças: *run out of*.");
      if(/^(of|to|from)$/.test(next)&&!xs.some(Y=>Y.some((w,z)=>w===p&&(Y[z+1]===next||Y[z-1]===next)))&&(X[k+1]||obj)&&!STUCK.test(id)||id==="give up"&&next==="of")return say("phrasal",`Depois de *${id}* não vai *${next}*.`);
      fine.add(v);continue;
    }
    if(/^(give|get|come|go|put|take|turn|look|run|call)$/.test(v)&&xs.some(Y=>Y.filter(w=>VERB[w]&&baseOf(w)===v).length>1))continue;
    const q=span.slice(0,5).find(w=>PIECE.has(w)&&PHR[v+" "+w]&&!X.includes(w));
    if(fine.has(v)||miss&&miss[2]!==v)continue;
    if(q&&!miss)miss=[id,`*${cap(v+" "+q)}* é “${PHR[v+" "+q]}”. “${cap(PHR[id].split(",")[0])}” é *${id}*.`,v];
    else if(!q&&!WEAK.test(id)&&!miss)miss=[id,p==="off"&&span.includes("of")?`Aqui o verbo tem duas peças, e a segunda é *off*, com dois *f*: *${X[i]} off*. *Of* é “de”.`:`Faltou a segunda peça do verbo: aqui é *${X[i]} ${p}*.`,v];
  }
  return miss&&!fine.has(miss[2])?say("phrasal",miss[1]):false;
}
/* a ação que vem depois de outra: enjoy doing, want to do, without saying. Devolve se achou erro. */
const GERV=set("enjoy mind keep suggest finish avoid stop spend"),BOTHV=set("love hate prefer like start begin"),INFV=set("hope expect refuse offer decide promise learn want need agree forget remember manage pretend try plan"),
  INGP=set("before after without for at of about by from in");
function verbAfter({t,u,us,opts,causes}){
  const say=(p,msg)=>{const junk=["prep","ing","to","ingprep","infin","gerund","extra","order","art","be","cont","pron","tense","did"];for(let i=causes.length-1;i>=0;i--)if(junk.includes(causes[i].p))causes.splice(i,1);causes.push({p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},
    form=(w,k)=>VERB[w]?.find(f=>k.includes(f.t)),ok=(j,h)=>opts.some(o=>(" "+o.k+" ").includes(" "+u.slice(j,Math.max(j+3,h+1)).join(" ")+" "));
  // o assunto da frase é uma ação
  const g0=form(t[0],["ing"]);
  if(g0&&u[0]==="to"&&form(u[1],["base"])?.b===g0.b)return say("gerund",`Quando a ação é o assunto da frase, use *-ing*: *${t[0]}*. *To ${g0.b}* no começo quase não se usa.`);
  if(g0&&/^(base)$/.test(form(u[0],["base"])?.t||"")&&form(u[0],["base"]).b===g0.b)return say("gerund",`Quando a ação é o assunto da frase, ela leva *-ing*: *${t[0]}*.`);
  for(let i=0;i<t.length-1;i++){
    const b=baseOf(t[i]),g=form(t[i+1],["ing"])||(b==="keep"&&t[i+1]==="on"||b==="spend")&&t.slice(i+2,i+5).map(w=>form(w,["ing"])).find(Boolean);
    let kind=null,v=null;
    if(VERB[t[i]]&&(GERV.has(b)||BOTHV.has(b))&&g){kind="gerund";v=g.b;}
    else if(VERB[t[i]]&&INFV.has(b)&&t[i+1]==="to"&&form(t[i+2],["base"])){kind="infin";v=form(t[i+2],["base"]).b;}
    else if(INGP.has(t[i])&&form(t[i+1],["ing"])){kind="ingprep";v=form(t[i+1],["ing"]).b;}
    if(!kind)continue;
    const j=u.findIndex(w=>kind==="ingprep"?w===t[i]||t[i]==="at"&&w==="in"||t[i]==="about"&&w==="of":VERB[w]&&baseOf(w)===b);if(j<0)continue;
    let h=-1;for(let q=j+1;q<Math.min(u.length,j+(b==="spend"?6:4));q++)if(VERB[u[q]]?.some(f=>f.b===v)){h=q;break;}
    if(h<0||ok(j,h)||/^(i|we|they|he|she|you|that)$/.test(u[j+1]||"")||u.slice(j+1,h).some(w=>form(w,["ing"])))continue;
    const ing=form(u[h],["ing"]),to=u[h-1]==="to",past=!ing&&!form(u[h],["base"]);
    if(kind==="infin"){if(to&&!ing&&!past)continue;
      return say("infin",ing?`*${cap(b)}* pede *to* e o verbo puro: *${t[i]} to ${v}*, sem *-ing*.`:past?`Depois de *to*, o verbo fica puro: *to ${v}*.`:`Faltou o *to* entre as duas ações: *${t[i]} to ${v}*.`);}
    const I=VERB_ING(v);
    if(ing&&!to)continue;
    if(kind==="gerund"){if(BOTHV.has(b)&&to&&!ing)continue;
      return say("gerund",BOTHV.has(b)?`Depois de *${b}*, use *-ing* ou *to*: *${t[i]} ${I}*, *${t[i]} to ${v}*.`:b==="stop"&&to?`Parar de fazer é *stop* e *-ing*: *${t[i]} ${I}*. *${cap(t[i])} to ${v}* é parar para fazer isso.`:b==="spend"?`Passar o tempo fazendo é *spend* e *-ing*: *${I}*.`:`*${cap(b)}* pede *-ing*: *${t[i]} ${I}*${to?", sem *to*":""}.`);}
    return say("ingprep",`Depois de *${t[i]}*, a ação leva *-ing*: *${t[i]} ${I}*${to?", sem *to*":""}.`);
  }
  return false;
}
const VERB_ING=b=>Object.keys(VERB).find(w=>VERB[w].some(f=>f.b===b&&f.t==="ing"))||b+"ing";
/* whose, vírgula + which e a palavrinha no fim. Devolve se achou erro. */
function linkWords({t,u,us,ts,opts,causes,s}){
  const say=(p,msg,...out)=>{for(let i=causes.length-1;i>=0;i--)if(out.includes(causes[i].p)||causes[i].p===p)causes.splice(i,1);causes.push({p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},junk=["prep","relwhat","reldouble","plur","pron","art","w:whose","w:who","w:that","order","extra","poss","be","quest","relmiss","relwho"];
  let m;
  if(opts.some(o=>o.t.includes("whose"))&&opts.every(o=>o.t.includes("whose")||/ belongs? to /.test(" "+o.k+" "))){
    if(!t.includes("whose"))t=opts.find(o=>o.t.includes("whose")).t;
    const inv=us.match(/ (?:know|remember|tell me|wonder|ask) whose (\w+ )?(is|are|was|were) (this|that|these|those|the|my) /);if(inv)return say("askedif",`A pergunta já está no começo da frase. Depois, a ordem é comum: *${t.slice(t.indexOf("whose")).join(" ")}*.`,...junk);
    const w=t.indexOf("whose"),show="*"+(w?t.slice(Math.max(0,w-1),w+2):t.slice(0,4)).join(" ")+"*";
    if(m=us.match(/ whose (the|his|her|their|my|your) /))return say("whose",`Depois de *whose* o nome vem direto, sem *${m[1]}*: ${show}.`,...junk);
    if(!u.includes("whose")&&(/ (who|that|which) (his|her|their|the) /.test(us)||/ of (who|whom|what) /.test(us)||w&&/^(who|that|which)$/.test(u[w]||"")&&u[w+1]===t[w+1]||!w&&u[0]==="who"))return say("whose",w?`“Cujo” e “cuja” são *whose*, que já diz de quem é: ${show}.`:`“De quem” é *whose*, e vem primeiro: ${show}.`,...junk);
  }
  if(/, which /.test(s.en)&&/ what /.test(us)&&!/ which /.test(us))return say("whichcomma","Depois da vírgula, “o que” é *which*, porque fala de tudo o que veio antes.",...junk);
  if(/, who /.test(s.en)&&/^[^,]+, que /.test(s.pt||"")&&!/ who /.test(us)&&(m=us.match(/ (that|which) (is|was|has|had|lives|hates|\w+s) /)))return say("relwho",m[1]==="that"?"Entre vírgulas não se usa *that*. Para gente, é *who*.":"*Which* é só para coisas. Para gente, é *who*.",...junk);
  // com quem, de que: a palavrinha vai para o fim
  const E=t.findIndex((w,j)=>/^(to|with|about|in|on|for|from)$/.test(w)&&j>3&&(!t[j+1]||/^(is|was|were|are)$/.test(t[j+1])||VERB[t[j+1]]?.some(f=>f.t==="s"))&&(j<t.length-1||/^(this|what|which)$/.test(t[0]))),P=t[E],
    M=E>0?[P,"*"+t.slice(Math.max(0,E-2),E+1).join(" ")+"*"]:[/ i trust /.test(ts)?"in":/ (trust|have lunch with) /.test(ts)?"with":"",""];
  if(m=us.match(/ (of|about|with|to|in|on|for|from) (who|that) /))if(E>0)return say("prepend",`O português põe “com quem” antes. Em inglês, *${P}* fica no fim: ${M[1]}.`,...junk);
    else if(/ (someone|somebody|doctor|leader) .*trust /.test(ts))return say("prepend","*Trust* não leva palavrinha nenhuma: *the doctor I trust*.",...junk);
    else if((m=ts.match(new RegExp(` (\\w+) (\\w+) with (?:is|are|was) `)))||/ with (is|are|was) /.test(ts))return say("prepend","O português põe “com quem” antes. Em inglês, *with* fica no fim.",...junk);
    else if(/ everyone needs /.test(ts))return say("prepend","*Need* não leva palavrinha: *something everyone needs*.",...junk);
  if(E>0&&!u.includes(P)&&(m=causes.find(c=>c.p==="prep"))&&!(P==="to"&&u.includes("with")))return say("prepend",`Faltou a palavrinha do fim: ${M[1]}.`,"prep");
  return false;
}
/* contar o que alguém falou: o verbo volta um passo, e a pergunta perde a cara de pergunta. Devolve se achou erro. */
const TOLD=/^(said|told|asked|admitted|denied|replied|answered|warned|explained|announced|knew|thought|heard|realized|saw|confirmed)$/,WHQ="(?:if|whether|what|where|when|why|who|how(?: old| many \\w+| much \\w+| long| far)?|what time)",
  WHO3="(?:i|you|he|she|it|we|they|there|nina|theo|rosa|alba|(?:the|my|your|his|her|our|their|this|that) \\w+)",BACK={is:"was",am:"was",are:"were",has:"had",have:"had",do:"did",does:"did",will:"would",can:"could"};
function reportedSpeech({t,u,us,ts,opts,causes}){
  const ri=t.findIndex(w=>TOLD.test(w)),ru=u.findIndex(w=>TOLD.test(w)||/^(say|says|tell|tells|ask|asks)$/.test(w));if(ri<0||ru<0||/^(did|do|does)$/.test(t[0]))return false;
  const say=(p,msg,...out)=>{for(let i=causes.length-1;i>=0;i--)if(out.includes(causes[i].p)||causes[i].p===p)causes.splice(i,1);causes.push({p,msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:[]});return true;},tail=ts.trim().split(" ").slice(ri+1);
  let m,hit=false;
  const wh=ts.match(new RegExp(` (${WHQ}) (${WHO3}) `)),was=new RegExp(` (${WHQ}) (is|are|was|were|am|do|does|did|has|have|had|would|will|can|could) (?:not )?(${WHO3}) `);
  if(wh&&ts.indexOf(wh[0])>=ts.indexOf(" "+t[ri]+" ")||/ (asked|explained) (\w+ )?(what|who|where) (the|was) /.test(ts)){
    const i=us.indexOf(" "+u[ru]+" "),rest=us.slice(i+u[ru].length+1),k=t.findIndex((w,j)=>j>ri&&/^(if|whether|what|where|when|why|who|how)$/.test(w)),show="*"+t.slice(k,k+5).join(" ").replace(/ (the|a|my|in|to|on|at)$/,"")+"*";
    if((m=rest.match(was))&&!opts.some(o=>was.test(" "+o.k+" "))){hit=say("askedif",`Aqui a pergunta foi só contada, então a ordem é a comum${/^(do|does|did)$/.test(m[2])?`, sem *${m[2]}*`:""}: ${show}.`,"order","be","pron","quest","did","tense","cont","iff","extra","neg","s3");}
    else if(/ (if|whether) /.test(ts)&&/^ (?:me |us |her |him |rosa )?that /.test(rest))hit=say("askedif",`“Perguntou se” é *asked if*, não *asked that*: ${show}.`,"iff","relwhat","extra");
    else if(/ (if|whether) /.test(ts)&&/^ (?:me |us |her |him )?(do|does|did|is|are|was|were|has|have|had) /.test(rest))hit=say("askedif",`Depois de *asked*, junte com *if* e use a ordem comum: ${show}.`,"iff","order","quest","did","tense","pastperf","perf","be","cont","extra");
  }
  // pedido contado: told me to wait
  const v=ts.match(/ (told|asked|advised|warned|convinced) (me|us|him|her|them|you|my \w+) (not )?to (\w+) /);
  if(v&&!hit){const V=v[4],show=`*${v[0].trim()}*`;
    if(new RegExp(` (me|us|him|her|them|you|my \\w+) (to |that )?(do|does|did) not (to )?${V} `).test(us))hit=say("reported",`Pedido contado não leva *don't*. O *not* vem antes do *to*: ${show}.`,"neg","prep","to","order","extra");
    else if(new RegExp(` (me|us|him|her|them|you|my \\w+) (for |for to )?(not )?${V} `).test(us))hit=say("reported",`Para contar um pedido, use *to* antes do verbo: ${show}.`,"to","prep","order","extra");
  }
  // o verbo volta um passo
  if(!hit||/ (is|are|has|have|does|do|will) /.test(us.slice(us.indexOf(" "+u[ru]+" ")))){
    const past=tail.filter(w=>/^(was|were|had|did|would|could)$/.test(w)||VERB[w]?.some(f=>f.t==="past"));
    for(let i=ru+1;i<u.length&&past.length;i++){const w=u[i];if(opts.some(o=>o.t.includes(w)))continue;
      const to=BACK[w]&&past.find(x=>x===BACK[w]||/^wa|^we/.test(x)&&/^wa|^we/.test(BACK[w])||w==="will"&&/^wa|^we/.test(x)||/^(do|does)$/.test(w)&&x==="had")||!BACK[w]&&VERB[w]?.some(f=>f.t==="base"||f.t==="s")&&u[i-1]!=="to"&&!AUX.has(u[i-1])&&u[i-1]!=="not"&&past.find(x=>baseOf(x)===baseOf(w));
      if(to){hit=say("reported",`Quem conta depois volta um passo no tempo: *${w}* vira *${to}*.`,"tense","cont","iff","cond2","willnow","goingto","perf","perfnow","pastperf","w:"+to,"w:could","s3");break;}
    }
  }
  return hit;
}
/* have been + -ing: o que começou antes e não parou */
function perfectCont({u,us,opts,causes}){
  const o=opts.find(o=>/ been (not )?\w+ing /.test(" "+o.k+" ")&&/ (have|has) /.test(" "+o.k+" "));if(!o)return;
  const j=o.t.findIndex(w=>w==="have"||w==="has"),k=o.t.findIndex((w,i)=>i>j&&/ing$/.test(w)&&VERB[w]),show="*"+nice(o.t.slice(j,k+1).join(" "))+"*",now=causes.find(c=>c.p==="perfnow");
  if(now){now.p="perfcont";if(/ since /.test(us))now.sure=true;}
  else if(!/ (have|has|had|was|were|did) /.test(us)&&/ (since|lately|all (morning|day|night|week)) /.test(us)&&u.some(w=>VERB[w]||/^(rains|snows)$/.test(w))||/ (rains|snows) since /.test(us)&&!causes.some(c=>c.sure))causes.push({p:"perfcont",msg:`Começou antes e ainda não parou: ${show}.`,sure:true,ed:[]});
  const im=causes.find(c=>c.p==="ing"&&/ (have|has) (not )?\w+ing /.test(us));if(im){im.p="perfcont";im.msg=`Faltou o *been*: ${show}.`;im.sure=true;}
}
function pastPerfect({t,u,us,q,opts,causes}){
  // had + terceira forma: o que veio antes de outro momento do passado
  const hj=t.findIndex((w,j)=>w==="had"&&t[j+1]!=="to"&&[1,2,3,4,5].some(k=>VERB[t[j+k]]?.some(f=>f.t==="pp")||t[j+k]==="been")&&!t.slice(0,j).includes("if"));
  if(hj<0||u.some(w=>/^(has|have)$/.test(w))&&opts.some(o=>o.t.some(w=>/^(has|have)$/.test(w))))return;
  {
    const vj=t.findIndex((w,j)=>j>hj&&(w==="been"||VERB[w]?.some(f=>f.t==="pp")&&!/^(ever|never|already)$/.test(w))),had="*"+nice(t.slice(q&&hj<2?hj:Math.max(0,hj),vj+1).join(" "))+"*",in2=c=>(c.ed||[]).some(x=>x.j>=hj&&x.j<=vj),
      hit=causes.filter(c=>/^(perf|tense|perfnow|perfever|be|ing|did)$/.test(c.p)&&in2(c)),hx=u.findIndex(w=>/^(has|have)$/.test(w)),pp1=k=>[1,2,3,4,5,6].map(n=>u[k+n]).find(w=>w==="been"||VERB[w]&&(baseOf(w)===baseOf(t[vj])||VERB[w].some(f=>f.t==="pp")));
    const say=(msg,l=hit)=>{for(const c of l)causes.splice(causes.indexOf(c),1);causes.push({p:"pastperf",msg:msg.replace(/\*[^*]*\*/g,nice),sure:true,ed:l.flatMap(c=>c.ed||[])});};
    const w2=u.findIndex(w=>w==="had"),after=/^(when|after|while)$/;
    if(/ (do|does|did) (\w+ ){0,3}had /.test(us)||/ did (\w+ ){0,3}have /.test(us)&&hit.length)say(`*Had* já pergunta e já nega sozinho, sem *did*: ${had}.`);
    else if(!u.includes("had")&&hx>=0&&pp1(hx)&&(VERB[pp1(hx)]?.some(f=>f.t==="pp")||pp1(hx)==="been"))say(`*${cap(u[hx])}* é “tem”, de agora. O que já tinha acontecido antes pede *had*: ${had}.`);
    else if(w2>=0&&u[w2+1]&&(()=>{const v=pp1(w2);return v&&v!==t[vj]&&baseOf(v)===baseOf(t[vj])&&!VERB[v]?.some(f=>f.t==="pp");})())say(`Depois de *had* vem a terceira forma do verbo: ${had}.`,hit.concat(causes.filter(c=>!hit.includes(c)&&in2(c))));
    else if(!u.includes("had")&&hit.length&&/ (was|were) /.test(us)&&hit.some(c=>c.ed.some(x=>BE.has(x.a)&&x.b==="had")))say(`“Tinha” aqui é *had*, não *was* nem *were*: ${had}.`);
    else if(!u.includes("had")&&u.some(w=>baseOf(w)===baseOf(t[vj])&&VERB[w]?.some(f=>f.t==="past")))for(const c of hit)c.sure=false;   // "because she lost it": muita gente fala assim
    else if(!u.includes("had")&&hit.some(c=>c.sure)&&hit.some(c=>/^(perf|perfnow)$/.test(c.p)))say(`Isso aconteceu antes do outro momento, então leva *had*: ${had}.`);
    else if(hit.some(c=>c.sure))for(const c of hit)if(/^(perf|perfnow|perfever)$/.test(c.p))c.p="pastperf";
    if(w2>0&&u.filter(w=>w==="had").length===1&&after.test(u[0]+"")&&after.test(t[0])&&hj>4&&w2<5&&u[w2+1]===t.slice(0,hj).find(w=>VERB[w])&&!causes.some(c=>c.p==="pastperf"))causes.push({p:"hadwhen",msg:`O *had* vai no que aconteceu primeiro: ${had}. O outro fica no passado comum.`,sure:true,ed:[]});
  }
}
const nice=x=>x.replace(/\bi\b/g,"I").replace(/\b(english|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|brazil|january|february|march|april|june|july|august|september|october|november|december|christmas|japan|alba|nina|theo|rosa)\b/g,w=>cap(w));
const OWNER={my:"meu, minha",your:"seu, de você",his:"dele",her:"dela",our:"nosso, nossa",their:"deles, delas"},GOTO=/^(go|goes|going|went|gone|walk|walks|walked|walking|drive|drives|drove|driving|ride|rides|rode|run|come|comes|came|get|gets|got|return|returned|travel|been|went) (work|lunch|dinner|bed|school|camp|walk)$/,ISING=w=>/ing$/.test(w||"")&&!ISADJ.test(w)&&!/thing$|^(boring|interesting|exciting|tiring|charming|surprising|morning|evening|king|ring|spring|during|building|wedding|ceiling|string|wing)$/.test(w);
const dayCap=w=>/^(mon|tues|wednes|thurs|fri|satur|sun)day$|^english$/.test(w||"")?cap(w):w;
const cap=w=>w?w[0].toUpperCase()+w.slice(1):w;
/* Ditado: cada palavra da frase ouvida, com ok = o aluno escreveu. Contração e forma inteira valem igual. */
function heard(resp,model){
  const words=model.split(" "),own=[],t=words.flatMap((w,i)=>tokens(w).map(x=>{own.push(i);return x;})),lost=new Set(align(tokens(resp),t).e.filter(x=>x.k!=="extra").map(x=>own[x.j]));
  return words.map((w,i)=>({w,ok:!lost.has(i)}));
}
/* como a frase soa na conversa: com as contrações que todo mundo usa */
const natural=s=>s.replace(/\b(do|does|did|is|are|was|were|has|have|had|should|would|could|must) not\b/gi,"$1n't").replace(/\bcannot\b/g,"can't").replace(/\bCannot\b/g,"Can't").replace(/\bwill not\b/g,"won't").replace(/\bI am\b(?! *[.,!?]| *$)/g,"I'm").replace(/\b(it|that|there|he|she|what|where) is (?!\w+['?.,])/gi,"$1's ").replace(/\b(we|they|you) are\b(?! *[.,!?]| *$)/gi,"$1're").replace(/\b(I|we|they|you) have (?=(never|ever|already|just|always|been|had|known|lived|worked|seen|lost|\w+ed)\b)/gi,"$1've ").replace(/\b(I|you|he|she|it|we|they) will\b/gi,"$1'll");
const PPS=w=>w==="born"||Boolean(w)&&!/^(been|gone|tired|scared|worried|married|excited|crowded|closed|lost|broken|hurt|interested|open)$/.test(w)&&VERB[w]?.some(f=>f.t==="pp");   // particípio de ação
/* conferência das respostas aceitas: aponta combinação que o inglês não permite (usada só nos testes) */
function odd(text){
  const t=tokens(text),is=(w,...k)=>VERB[w]?.some(f=>k.includes(f.t)),only=(w,...k)=>VERB[w]&&VERB[w].every(f=>k.includes(f.t));
  const skip=j=>{while(/^(not|always|never|also|just|still|really|already|probably|ever)$/.test(t[j]||""))j++;return j;};
  for(let i=0;i<t.length;i++){
    const w=t[i],n=skip(i+1),v=t[n]||"";
    if(/^(will|would|can|could|should|must|may|might)$/.test(w)&&(only(v,"ing")||only(v,"s")||only(v,"past")||/^(am|is|are|was|were|been|being|has|had)$/.test(v)))return w+" "+t.slice(i+1,n+1).join(" ");
    if(/^(am|is|are|was|were)$/.test(w)&&t[n-1]!==undefined&&!(v==="sleep"&&t[i-1]==="want")&&!(v==="sort"&&t[n+1]==="of")&&(only(v,"base")||only(v,"base","past"))&&!/^(open|clean|dry|empty|free|welcome|close|love|snack|rest|cook|plan|present|like|last|light|cross|hurt|water|sign|hike|dance|work|rain|snow|ice|fire|file|order|book|milk|fish|fly|call|visit|party|store|stop|walk|answer|question|cost|cut|shut|set|put|hit|repair|leak|ring|fall|play|plant|lower|back)$/.test(v)&&!/^(what|who|where|how|why|when)$/.test(t[0])&&i>0)return w+" "+t.slice(i+1,n+1).join(" ");
    if(/^(do|does|did)$/.test(w)&&t[i+1]==="not"&&(only(v,"past")||only(v,"ing")||only(v,"s")||only(v,"pp")))return w+" "+t.slice(i+1,n+1).join(" ");
    if(/^(have|has)$/.test(w)&&(only(v,"base")||only(v,"ing")||only(v,"past"))&&!/^(plan|rest|cough|work|snack|fun|dinner|lunch|call|visit|water|plant|leak|milk|fish|cook)$/.test(v))return w+" "+t.slice(i+1,n+1).join(" ");
    if(w==="a"&&/^(apple|egg|hour|old|umbrella|island|empty|important|interview|idea|expensive|easy|elevator|office|english|accident|appointment|injury|owner|engine|uncle|aunt|ice|ugly|interesting|open|elegant|honest|example|animal|apartment|answer|exam|email)$/.test(t[i+1]||""))return "a "+t[i+1];
    if(w==="an"&&!/^([aeiou]|hour|honest|honou?r)/.test(t[i+1]||"a"))return "an "+t[i+1];
    if(w==="to"&&t[i-1]==="going"&&only(v,"ing"))return "going to "+v;
    if(/^(the|a|an)$/.test(w)&&/^(the|a|an|my|your|his|her|our|their|this|that)$/.test(t[i+1]||""))return w+" "+t[i+1];
    if(/^(my|your|our|their|no)$/.test(w)&&/^(the|a|an)$/.test(t[i+1]||"")||w==="this"&&t[i+1]==="the"&&t[i-1]!=="is"&&t[i-1]!=="take"&&!/^(less|more)$/.test(t[i+2]||""))return w+" "+t[i+1];
    if(/^(a|an|every|each)$/.test(w)&&/^\w+[^s]s$/.test(t[i+1]||"")&&KNOWN.has(t[i+1].slice(0,-1))&&!/^(this|has|is|was|his)$/.test(t[i+1]))return w+" "+t[i+1];
    if(w==="hundred"&&!/^(a|one|two|three|four|five|six|seven|eight|nine|several|few|the)$/.test(t[i-1]||""))return (t[i-1]||"")+" hundred";
    if(w==="on"&&t[i+1]==="weekend"||w==="already"&&t.slice(i+1).includes("yet"))return w+" … "+(t[i+1]==="weekend"?"weekend":"yet");
    if(w==="relax"&&t[i+1]==="home")return "relax home";
  }
  return "";
}
const form=w=>VERB[w]?.[0];
let KNOWN=new Set(),WORDS=[],READ=new Set();
// palavra do Começo só vira “certeza de palavra trocada” nas frases do Começo: *get* no lugar de *buy* pode estar certo mais adiante
const glossOf=(w,s)=>w==="left"&&/esquerd/.test(s.pt||"")&&WORDS.find(x=>x.id==="left")||WORDS.find(x=>(!/^c/.test(x.unit)||/^c/.test(s.id))&&(x.id===w||x.re&&new RegExp("^(?:"+x.re.source+")$","i").test(w)));
function wordKey(w,s){
  // O plano distingue a expressão completa de cada palavra solta. Se a
  // mesma palavra também ocorre sozinha, conserve o diagnóstico normal.
  const ids=globalThis.EnglishPlan?.words(s.id)||[];
  if(ids.length){
    const b=baseOf(w);
    if(w==="left"&&ids.includes("leave")&&!ids.includes("left"))return "leave";
    const parts=id=>id.replace(/^m[0-9]+:/,"").split("-").map(baseOf);
    if(!ids.some(id=>parts(id).length===1&&parts(id)[0]===b)){
      const targets=ids.filter(id=>parts(id).length>1&&parts(id).includes(b));
      if(targets.length===1&&!/^(?:in|of|on|to|at|by|for|a|the|up|out|off|and)$/.test(w))return targets[0];
    }
  }
  if(w==="left"&&/esquerd/.test(s.pt||""))return "left";
  const b=baseOf(w);
  const all=" "+tokens(s.en.replace(/[{}|]/g," ")).map(baseOf).join(" ")+" ";   // "lot" só é parking lot se a frase tem as duas palavras
  const hit=WORDS.find(x=>x.id===b||w!=="up"&&x.id.includes("-")&&x.id.split("-").includes(w)&&x.id.split("-").every(y=>all.includes(" "+baseOf(y)+" "))||new RegExp("^(?:"+x.re.source+")$").test(w));
  return hit?hit.id:b;
}
function setup(words,sentences,gloss){               // chamada a cada unidade que abre: só lê as frases novas
  WORDS=words;if(gloss)GLOSS=gloss;if(!KNOWN.size)KNOWN=new Set("lend rug house home change hire landlord tenant pipe flat table chair door big small bed bus work job walk talk hello yes no nothing somebody because very".split(" "));"breath health mark quite costume create stay grow full pretend intend".split(" ").forEach(w=>KNOWN.add(w));
  for(const s of sentences)if(!READ.has(s.id)){READ.add(s.id);for(const w of tokens(s.en.replace(/[{}|]/g," ")))KNOWN.add(w);
    // {big|large}: palavras que o próprio curso troca uma pela outra
    for(const g of s.en.match(/\{[^{}]*\}/g)||[]){const l=g.slice(1,-1).split("|").filter(x=>/^[a-z]+$/i.test(x)).map(x=>baseOf(x.toLowerCase()));l.forEach(a=>l.forEach(b=>twin(a,b)));}}
}

/* o sentido da resposta: palavra que quer dizer outra coisa não deixa a frase "pode estar certa".
   Só fala do que tem certeza: a palavra tem significado no curso e nada parecido está no português nem nas respostas aceitas. */
let GLOSS={};const TWIN={};
const twin=(a,b)=>{if(a!==b){(TWIN[a]||(TWIN[a]=new Set())).add(b);(TWIN[b]||(TWIN[b]=new Set())).add(a);}};
// palavra de muitos sentidos, ou que muda com a palavra do lado
const LOOSE_WORD=set("less get take make have go do put come give keep let look set turn run work like want need know think see say tell feel seem call leave find use try start stop help thing one all also so too very really just only still even much many more most lot well back up down out off over away here there now then later again always never ever often sometimes already yet almost quite maybe please about around as if because but and or not no yes who what which that where when how why than while until since during before after with without everything something anything nothing everyone someone anyone nobody everybody somebody anybody other another each every own few little long right left good bad nice great big small old new first next same kind way time day bit");
// outros sentidos e jeitos de dizer das palavras comuns, além do que o cartão ensina
const ALSO={};for(const x of `light=luminária, lâmpada, claro, leve, acender|place=colocar, pôr, guardar, acontecer, celebrar, casa, vaga|book=reservar, comprar, marcar|change=troco, moeda, trocar, roupa|picture=imaginar, imagem, quadro, retrato|girl=filha, moça, garota|boy=filho, garoto, rapaz|kid=filho, criança|child=filho, filha|children=filhos|hand=ajuda, entregar|free=vazio, vaga, grátis, solto|home=casa, embora, sair, lar|school=estudar, estudante, aula, colégio|finish=sair, acabar, concluir|visit=ver, ir, conhecer|buy=pagar|pay=comprar, gastar|spend=pagar, comprar, passar|love=querer, gostar, adorar|enjoy=gostar, divertir, aproveitar|prefer=gostar, querer|money=salário, pagar, caro|manager=chefe, patrão|boss=gerente, patrão|ask=convidar, pedir, chamar|invite=chamar|bring=entregar, levar, buscar|carry=levar, segurar|deliver=trazer, levar|imagine=pensar, achar|believe=achar, pensar|guess=achar, pensar|suppose=achar|hope=esperar, querer|side=time, equipe, beira|team=equipe, jogadores|temperature=febre, frio, calor|better=recuperar, melhorar, bem, preferir|pull=parar, arrancar|car=motor, carona, dirigir|drive=carro, motorista, levar|across=atravessar, cruzar, frente|cross=bravo, passar|walk=trilha, caminhada, passeio, ir, pé, passear|follow=vir, acompanhar|listen=obedecer, ouvir, prestar|hear=escutar, saber|arrive=aqui, vir, entrar, voltar|borrow=usar, emprestar|lend=emprestar, dar|idea=imaginar, saber, pensar|sick=doente, enjoado, mal|ill=doente, mal|health=doente, saúde|speak=falar, conversar|talk=falar, conversar, mencionar|chat=falar, conversar|tell=dizer, contar, falar|shout=falar, gritar|choose=pegar, querer|pick=escolher, buscar, pegar|decide=escolher, resolver|need=precisar, dever|must=dever, precisar|close=perto, fechar|near=perto, lado|next=próximo, lado, vizinho|beside=lado|repair=consertar, arrumar|fix=consertar, arrumar|mend=consertar, arrumar|clean=limpar, lavar, arrumar, varrer|wash=limpar, louça|tidy=arrumar, limpar|hurt=doer, machucar, dor|pain=dor, doer|ache=dor, doer|job=trabalho, emprego|work=emprego, serviço, funcionar|office=escritório, trabalho|company=empresa, firma|business=empresa, negócio, loja|seat=cadeira, sentar, vaga, banco|best=boa, melhor, preferir|class=classe, turma, sala|dress=fantasia, roupa|audience=pessoas, público|author=escritor, livro|writer=autor, escritor|sweep=limpar, varrer|mention=falar|discuss=falar|train=treinar|shop=loja, comprar, mercado|store=loja, guardar, mercado|market=feira, mercado, loja|supermarket=mercado|street=rua, estrada|road=rua, estrada|path=trilha, caminho|town=cidade|city=cidade|village=vila, cidade|hotel=hotel|house=casa|room=quarto, sala, espaço, lugar|bedroom=quarto|kitchen=cozinha|flat=apartamento|apartment=apartamento|building=prédio|movie=filme, cinema|film=filme|fast=rápido, depressa|quick=rápido, depressa|quickly=rápido, depressa|slowly=devagar, lento|hurry=depressa, rápido, pressa|loud=alto, barulho|noise=barulho|quiet=silêncio, quieto, calmo|calm=calmo, tranquilo|beautiful=lindo, bonito|pretty=bonito, lindo|lovely=lindo, delicioso, gostoso|tasty=delicioso, gostoso|delicious=gostoso, bom|awful=horrível, péssimo, ruim|terrible=horrível, péssimo, ruim|large=grande|huge=enorme, grande|tiny=pequeno|expensive=caro|cheap=barato|smart=inteligente, esperto|clever=inteligente, esperto|glad=feliz, contente|happy=feliz, contente, gostar|angry=bravo, raiva|mad=bravo, raiva, louco|scared=medo, assustado|afraid=medo|worried=preocupado|tired=cansado|sleepy=sono|ready=pronto|full=cheio, lotado|empty=vazio|end=fim, acabar, terminar|begin=começar|return=voltar, devolver|remain=ficar, sobrar|stay=ficar|continue=continuar, seguir|allow=deixar, poder|permit=deixar, poder|let=deixar|refuse=recusar, negar, querer|receive=ganhar, receber|earn=ganhar|win=ganhar, vencer|beat=ganhar, vencer|lose=perder|miss=perder, saudade, faltar|catch=pegar|grab=pegar|hold=segurar|throw=jogar|toss=jogar|answer=responder, resposta, atender|reply=responder, resposta|question=pergunta, dúvida|problem=problema, defeito|trouble=problema|mistake=erro, errar|wrong=errado, erro|right=certo, direita, direito|correct=certo|true=verdade|real=verdade|story=história, andar|floor=andar, chão|ground=chão, terra|meal=refeição, comida, almoço, jantar|food=comida, refeição|eat=comer, almoçar, jantar|drink=beber, tomar, bebida|lunch=almoço, almoçar|dinner=jantar|breakfast=café|cook=cozinhar, fazer, preparar|prepare=fazer, preparar, treinar|trip=viagem, viajar, passeio|travel=viajar, viagem|journey=viagem|holiday=férias, feriado|vacation=férias|married=esposa, marido, casado|wife=esposa, mulher|husband=marido|friend=amigo, colega|colleague=colega|classmate=colega|neighbor=vizinho|people=pessoas, gente, todos|person=pessoa, gente|man=homem, senhor|woman=mulher, senhora|guy=homem, cara|lady=mulher, senhora|dad=pai|father=pai|mom=mãe|mother=mãe|grandma=avó, vó|grandpa=avô, vô|doctor=médico|nurse=enfermeira|teacher=professor|student=aluno, estudante|driver=motorista|worker=trabalhador, funcionário|staff=funcionários, equipe|letter=carta, letra|message=mensagem, recado|note=bilhete, recado, anotar|paper=papel, jornal, documento|phone=telefone, celular, ligar|ring=anel, tocar|bill=conta|cost=custar, preço, caro|price=preço, custar|sell=vender|rent=aluguel, alugar|hire=contratar, alugar|repeat=repetir, novo|promise=prometer|warn=avisar|remind=lembrar, avisar|remember=lembrar|forget=esquecer, lembrar|notice=perceber, reparar, aviso|realize=perceber|understand=entender|learn=aprender, estudar|study=estudar|practice=treinar, praticar|train=trem, treinar|disappear=sumir, desaparecer|vanish=sumir|appear=aparecer, parecer|happen=acontecer|occur=acontecer|break=quebrar, intervalo, parar|rest=descansar, resto|sleep=dormir, sono|asleep=dormir|wake=acordar|awake=acordado|rain=chover, chuva|snow=nevar, neve|weather=tempo|hour=hora|minute=minuto|moment=momento, instante|week=semana|month=mês|year=ano|morning=manhã|afternoon=tarde|evening=noite|night=noite|early=cedo|physician=médico|medic=médico|pupil=aluno|chauffeur=motorista|search=procurar, buscar|seek=procurar, buscar|late=tarde, atrasado|today=hoje, dia|yesterday=ontem, passado|tomorrow=amanhã|tonight=hoje, noite|soon=logo, breve, cedo, pouco|last=passado, passada, último, durar, ontem|banana=banana, fruta|potato=batata|tomato=tomate|orange=laranja|lemon=limão|fruit=fruta|egg=ovo|cheese=queijo|chicken=frango, galinha|pizza=pizza|burger=hambúrguer|sugar=açúcar|salt=sal|soup=sopa|salad=salada|juice=suco|beer=cerveja|wine=vinho|glass=copo, vidro|fork=garfo|spoon=colher|elephant=elefante|monkey=macaco|lion=leão|horse=cavalo|cow=vaca|pig=porco|bird=pássaro|mouse=rato|snake=cobra|rabbit=coelho|duck=pato|bear=urso|dragon=dragão|robot=robô|king=rei|queen=rainha|ghost=fantasma|clown=palhaço|soldier=soldado|thief=ladrão|police=polícia|kill=matar|murder=matar, assassinar|die=morrer|dead=morto, morrer|death=morte|hate=odiar, detestar|kiss=beijar, beijo|hug=abraçar, abraço|fight=brigar, lutar, luta|dance=dançar|sing=cantar|laugh=rir|smile=sorrir|cry=chorar|jump=pular|swim=nadar|fly=voar, mosca|climb=subir, escalar|steal=roubar|lie=mentir, mentira, deitar|blood=sangue|gun=arma|knife=faca|war=guerra|god=deus|heaven=céu|sky=céu|moon=lua|star=estrela|sun=sol, solar|sea=mar|ocean=mar, oceano|island=ilha|mountain=montanha|river=rio|lake=lago|garden=jardim|flower=flor|grass=grama|leaf=folha|stone=pedra|rock=pedra|sand=areia|gold=ouro|silver=prata|iron=ferro|wood=madeira|plastic=plástico|shoe=sapato|shirt=camisa|dress=vestido, vestir|pants=calça|hat=chapéu|sock=meia|coat=casaco|jacket=jaqueta|computer=computador|television=televisão|radio=rádio|camera=câmera|music=música|song=música, canção|guitar=violão, guitarra|football=futebol|soccer=futebol|ball=bola|game=jogo, partida|toy=brinquedo|doll=boneca|plane=avião|airplane=avião|boat=barco, navio|ship=navio, barco|truck=caminhão|bike=bicicleta|motorcycle=moto|stupid=burro, bobo|ugly=feio|fat=gordo|thin=magro|poor=pobre|rich=rico|hungry=fome|thirsty=sede|crazy=louco|lazy=preguiçoso|dirty=sujo|wet=molhado|dry=seco|hot=quente, calor|cold=frio, resfriado|blue=azul|green=verde|red=vermelho|yellow=amarelo|black=preto, negro|white=branco|brown=marrom|pink=rosa|purple=roxo|gray=cinza|grey=cinza|president=presidente|language=língua, idioma|english=inglês|country=país, campo|world=mundo|birthday=aniversário|party=festa|gift=presente|present=presente|head=cabeça|eye=olho|nose=nariz|mouth=boca|ear=orelha, ouvido|hair=cabelo|arm=braço|leg=perna|foot=pé|feet=pés, pé|finger=dedo|tooth=dente|teeth=dentes|heart=coração|suddenly=repente|finally=finalmente, fim|maybe=talvez|perhaps=talvez|together=juntos|alone=sozinho|almost=quase|nearly=quase|enough=suficiente, bastante, pequeno|half=meio, metade`.split("|")){const i=x.indexOf("=");ALSO[x.slice(0,i)]=x.slice(i+1);}
const bare=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
// verbos do português que mudam por dentro: a mesma raiz para todas as formas
const ROOTS=[[/^(ir|vou|vai|vao|vamos|foi|fui|foram|fomos|ia|iam|iamos|indo|fosse|for)$/,"@ir"],[/^(faz|fac|fiz|fez|feit|far[aei])/,"@fazer"],[/^(diz|dig|disse|dit[oa]|dir[aei])/,"@dizer"],[/^(ver|vejo|ve|veja|viu|vi|viram|vimos|visto|vista|via|vendo)$/,"@ver"],[/^(ter|tenho|tem|temos|tinha|teve|tive|tiver|tera|teria|tido)/,"@ter"],[/^(sab|soub|sei$)/,"@saber"],[/^(traz|trag|troux)/,"@trazer"],[/^(quer|quis|queir)/,"@querer"],[/^(pod|pud|poss[aoi])/,"@poder"],[/^(per[dc])/,"@perder"],[/^(pe[dc]|pedi)/,"@pedir"],[/^(ouv|ouc)/,"@ouvir"],[/^(dorm|durm)/,"@dormir"],[/^(sent|sint)/,"@sentir"],[/^(segu|sig[ao])/,"@seguir"],[/^(vest|vist)/,"@vestir"],[/^(serv|sirv)/,"@servir"],[/^(sub|sob[ei])/,"@subir"],[/^(caber|cabe|coub|caib)/,"@caber"],[/^(le|leu|li|ler|leio|lendo|lido|lia|leia|leram|lemos)$/,"@ler"],[/^(cri|crei)/,"@crer"],[/^(sai|saem|saiu|sair|saia)/,"@sair"],[/^(cai|caiu|caem|cair)/,"@cair"],[/^(da|dar|dou|deu|deram|dei|dava|dando|dado|de)$/,"@dar"],[/^(vir|vem|venho|veio|vieram|vim|vinha|vindo)$/,"@vir"],[/^(jog|jogu)/,"@jogar"],[/^(menti|mint)/,"@mentir"],[/^(prefer|prefir)/,"@preferir"],[/^(consegu|consig)/,"@conseguir"]];
const ptRoot=x=>{for(const [re,r] of ROOTS)if(re.test(x))return r;return x.length>5?x.slice(0,5):x.length>4?x.slice(0,4):x.length>3?x.slice(0,3):x;};
const roots=pt=>bare(pt||"").replace(/\([^)]*\)/g," ").split(/[^a-z]+/).filter(x=>x.length>1&&!/^(um|uma|uns|umas|os|as|de|do|da|dos|das|em|no|na|nos|nas|com|por|para|ao|que|se|sem|mais|muito|coisa|alguma|algum|alguem|ficar|estar|ser|ter)$/.test(x)).map(ptRoot);
const FORMS=[[/$/,""],[/'s$/,""],[/ies$/,"y"],[/ied$/,"y"],[/ier$/,"y"],[/iest$/,"y"],[/ily$/,"y"],[/es$/,""],[/s$/,""],[/(.)\1(ed|ing|er|est)$/,"$1"],[/(ed|ing|est)$/,""],[/(ed|ing|est)$/,"e"]];
function meansOf(w){
  const l=[...new Set([w,baseOf(w),...FORMS.filter(([re])=>re.test(w)).map(([re,to])=>w.replace(re,to))])],out=[];let en="",pt="";
  for(const b of l){const c=WORDS.find(x=>x.en===b),g=GLOSS[b];for(const m of [c?.pt,c?.alt?.join(", "),g])if(m){out.push(m);if(!pt){en=b;pt=m;}}if(ALSO[b]){out.push(ALSO[b]);if(!pt){en=b;pt=ALSO[b].split(", ")[0];}}}
  return pt?{en,pt,all:out}:null;
}
// uma palavra do português, duas ideias: "fonte" é source e fountain, "banco" é bank e bench
const TWO_IDEAS=/^(fontes?|bancos?|mangas?|letras?|penas?|notas?|pontos?|contas?|velas?|planta|cabos?|linhas?|folhas?|peças?|pecas?|partes?|correntes?|direitos?|direita|justo|justa|legal|tempo|vezes?|gosto|marcas?|passagem|passagens|placas?|sinal|sinais|taxas?|trabalho|vista|acordo|falta|graça|graca|programas?|raiz|recursos?|cartas?|cadeiras?|criticas?|educacao|historias?|interesses?|medidas?|quadros?|secretaria|series?|volta)$/;
/* duas palavras inglesas que o glossário traduz igual, e é esse o sentido da frase: "operation" e "surgery" para cirurgia.
   Devolve a palavra do português, ou "". A forma também tem de combinar: tempo do verbo e singular ou plural. */
function sameIdea(a,b,s){
  if(!late(s)||s.exact||LOOSE_WORD.has(baseOf(a))||LOOSE_WORD.has(baseOf(b)))return "";
  const fa=VERB[a],fb=VERB[b];if(!fa!==!fb||(fa?!fa.some(x=>fb.some(y=>x.t===y.t)):/s$/.test(a)!==/s$/.test(b)||/(ed|ing)$/.test(a)!==/(ed|ing)$/.test(b)))return "";
  if(familyOf(a,b)||family(a,b))return "";                     // comfort e comfortable: a mesma raiz em outro papel não serve
  const A=meansOf(a),B=meansOf(b);if(!A||!B)return "";
  const mine=new Set(A.all.flatMap(roots)),his=new Set(B.all.flatMap(roots));
  return (s.pt||"").split(/[^\p{L}]+/u).find(w=>w.length>3&&!TWO_IDEAS.test(bare(w))&&roots(w).some(r=>mine.has(r)&&his.has(r)))?.toLowerCase()||"";
}
// outra palavra inglesa para a mesma ideia: no cartão, não é erro
function alike(w,pt){
  const m=meansOf(w);if(!m||w.length<3)return false;const first=l=>bare(l).replace(/\([^)]*\)/g,"").split(/[,;]/).map(x=>x.trim()).filter(Boolean),a=first(pt),mine=[m.pt,ALSO[m.en]||""].flatMap(first);
  return a.some(x=>first(m.pt)[0]===x||ONLY.has(m.en)&&mine.includes(x));
}
const ONLY=set("physician medic pupil chauffeur search seek hope");
function offSense(u,opts,s,e,t){
  // jeito diferente de dizer muda várias partes; aqui só entra a palavra posta no lugar de outra, com o resto igual
  const put=new Map();for(const x of e)if(x.k==="sub")put.set(u[x.i],t[x.j]);
  if(!s.pt||e.length>(t.length>7?3:2))return [];
  const own=new Set(opts.flatMap(o=>o.t).flatMap(w=>[w,baseOf(w)])),said=new Set(roots(`${s.pt||""} ${s.nota||""}`)),out=[];
  for(const [w,z] of put){
    const b=baseOf(w);if(/ing$/.test(w)!==/ing$/.test(z)&&/ing$/.test(w))continue;   // “moving” é emocionante, não é só mudar-se
    if(w.length<3||own.has(w)||own.has(b)||LOOSE_WORD.has(w)||LOOSE_WORD.has(b)||DET.has(w)||PREP.has(w)||MODAL.has(w)||AUX.has(w)||HAVE.has(w)||BE.has(w)||PRON.has(w)||POSS.has(w)||/\d|'/.test(w))continue;
    if(DET.has(z)||PREP.has(z)||AUX.has(z)||HAVE.has(z)||BE.has(z)||PRON.has(z)||POSS.has(z)||MODAL.has(z))continue;
    if([w,b].some(x=>[...(TWIN[x]||[])].some(y=>own.has(y))))continue;
    const m=meansOf(w);if(!m||LOOSE_WORD.has(m.en)||own.has(m.en))continue;
    const near=new Set([...said,...(meansOf(z)?.all||[]).flatMap(roots)]);if(m.all.flatMap(roots).some(r=>near.has(r)||r.length>3&&[...near].some(q=>q.length>3&&(q.startsWith(r)||r.startsWith(q)))))continue;
    if(/^(room|line|park|card)$/.test(u[u.indexOf(w)+1]||""))continue;   // sitting room, changing room
    out.push({...m,z});
  }
  return e.length>2&&out.length<2?[]:out;   // três mudanças e uma palavra só diferente costuma ser outro jeito de dizer
}

/* ---------- 4c. A última conferência ----------
   Antes de dizer "pode estar certa". Aqui só entra o que não existe em inglês ou diz outra coisa, seja qual for a frase do curso:
   uma forma impossível, duas palavras que se confundem, a tradução ao pé da letra. O resto continua sendo dúvida, e é dito assim. */
for(const l of `week|weak|*Weak* é “fraco”. “Semana” é *week*.
sleep|slip|*Slip* é “escorregar”. “Dormir” é *sleep*.
weight|weigh|*Weigh* é a ação de pesar. “O peso” é *weight*.
doctor|medic|*Medic* é o socorrista do exército. “Médico” é *doctor*.
fall|feel|*Felt* vem de *feel*, “sentir”. “Caiu” é *fell*.
nosy|noisy|*Noisy* é “barulhento”. “Intrometido” é *nosy*.
newspaper|journal|*Journal* é revista científica ou diário. “Jornal” é *newspaper*.
forecast|prevision|“Previsão” do tempo é *forecast*. *Prevision* quase não se usa.
volunteer|voluntary|*Voluntary* é “voluntário” como descrição. A pessoa é *volunteer*.
volunteer|voluntaries|A pessoa que ajuda é *volunteer*, e mais de uma, *volunteers*.
rescue|ransom|*Ransom* é o dinheiro que se paga a um sequestrador. O resgate que salva é *rescue*.
ring|touch|*Touch* é “encostar”. Campainha, telefone e alarme *ring*.
play|touch|*Touch* é “encostar”. Tocar música ou instrumento é *play*.
class|classroom|*Classroom* é a sala. A aula é *class*.
breakfast|coffee|“Café da manhã” é *breakfast*. *Coffee* é só a bebida.
friend|girlfriend|*Girlfriend* é “namorada”. “Amigo” e “amiga” são *friend*.
friend|boyfriend|*Boyfriend* é “namorado”. “Amigo” é *friend*.
stay|become|*Become* é “tornar-se”. “Ficar” em um lugar ou com alguém é *stay*.
become|stay|*Stay* é “permanecer”. “Ficar”, no sentido de virar, é *become* ou *get*.
pen|pan|*Pan* é “panela”. “Caneta” é *pen*.
pan|pen|*Pen* é “caneta”. “Panela” é *pan*.
take|pick|*Pick* é “escolher” ou “colher”. Pegar ônibus, trem ou táxi é *take*.
take|catch|*Catch* é “agarrar” ou “alcançar”. Aqui é *take*.
phone|cellular|“Celular” é *cell phone* ou só *phone*.
phone|celular|“Celular” é *cell phone* ou só *phone*.
worry|preoccupy|“Preocupar-se” é *worry*. *Preoccupy* quase não se usa.
worried|preoccupied|“Preocupado” é *worried*.
behave|comport|“Comportar-se” é *behave*.
design|draw|*Draw* é desenhar no papel. “Projetar” é *design*.
draw|design|*Design* é projetar. Desenhar no papel é *draw*.
field|camp|*Camp* é “acampamento”. “Campo” é *field*.
injury|lesion|“Lesão” de quem se machuca é *injury*.
letter|card|*Card* é “cartão”. A carta que se envia é *letter*.
card|letter|*Letter* é “carta” ou “letra”. “Cartão” é *card*.
delicious|delight|*Delight* é “prazer”. O que é gostoso é *delicious*.
sleep|asleep|*Asleep* é “dormindo”, como alguém está. A ação é *sleep*.
asleep|sleep|*Sleep* é a ação. Como alguém está, “dormindo”, é *asleep*.
fountain|font|*Font* é o tipo de letra. A fonte de água é *fountain*.
approach|approximate|*Approximate* é “aproximado”. “Aproximar-se” é *approach*.
live|leave|*Leave* é “ir embora” ou “deixar”. “Morar” e “viver” é *live*.
leave|live|*Live* é “morar” ou “viver”. “Ir embora” é *leave*.
living|leaving|*Leaving* vem de *leave*, “ir embora”. “Morando” é *living*.
leaving|living|*Living* vem de *live*, “morar”. “Indo embora” é *leaving*.
deny|negate|“Negar” o que alguém disse é *deny*. *Negate* é anular.
cheer|animate|*Animate* é fazer desenho animado. “Animar” alguém é *cheer up*.
rise|raise|*Raise* é levantar alguma coisa. O que sobe sozinho, *rise*.
raise|rise|*Rise* é subir sozinho. Levantar alguma coisa é *raise*.
support|suport|“Apoiar” é *support*, com dois *p*.
bear|support|*Support* é “apoiar”. “Aguentar” é *stand* ou *bear*.
college|colleague|*Colleague* é “colega”. “Faculdade” é *college*.
colleague|college|*College* é “faculdade”. “Colega” é *colleague* ou *coworker*.
school|college|*College* é “faculdade”. “Colégio” é *school*.
large|wide|*Wide* é “largo”. “Grande” é *large* ou *big*.
wide|large|*Large* é “grande”. “Largo” é *wide*.
fabric|factory|*Factory* é “fábrica”. “Tecido” é *fabric*.
factory|fabric|*Fabric* é “tecido”. “Fábrica” é *factory*.
subtitles|legend|*Legend* é “lenda”. A legenda do filme é *subtitles*.
cigarette|cigar|*Cigar* é “charuto”. “Cigarro” é *cigarette*.
exquisite|weird|*Weird* é “esquisito”. *Exquisite* é “refinado”.
weird|exquisite|*Exquisite* é “refinado”. “Esquisito” é *weird* ou *strange*.
sensitive|sensible|*Sensible* é “sensato”. “Sensível” é *sensitive*.
sensible|sensitive|*Sensitive* é “sensível”. “Sensato” é *sensible*.
nice|sympathetic|*Sympathetic* é “solidário”. “Simpático” é *nice* ou *friendly*.
friendly|sympathetic|*Sympathetic* é “solidário”. “Simpático” é *friendly* ou *nice*.
eventually|occasionally|*Occasionally* é “de vez em quando”. “No fim das contas” é *eventually*.
occasionally|eventually|*Eventually* é “no fim das contas”. “Eventualmente” é *occasionally*.
lawyer|advocate|*Advocate* é “defensor”. “Advogado” é *lawyer*.
apply|aplicate|“Candidatar-se” e “aplicar” são *apply*.
enroll|matriculate|“Matricular-se” é *enroll* ou *sign up*.
move|change|*Change* é “trocar” ou “mudar” uma coisa. Mudar de casa ou de lugar é *move*.
change|move|*Move* é mudar de lugar. Mudar como algo é, ou trocar, é *change*.
earn|win|*Win* é ganhar um jogo ou prêmio. Ganhar dinheiro com trabalho é *earn*.
win|earn|*Earn* é ganhar dinheiro com trabalho. Ganhar um jogo é *win*.
win|gain|*Gain* é “aumentar”, como peso. Ganhar um jogo é *win*.
beat|win|*Win* é ganhar o jogo. Ganhar de alguém é *beat*.
get|win|*Win* é ganhar um jogo. Ganhar um presente é *get*.
hear|listen|*Listen* é prestar atenção no som. O som que chega até você, *hear*.
listen|hear|*Hear* é o som que chega sozinho. Prestar atenção é *listen to*.
look|see|*See* é “ver”. “Olhar” é *look*.
see|look|*Look* é “olhar”. “Ver” é *see*.
say|speak|*Speak* é “falar”, uma língua ou com alguém. “Dizer” é *say*.
speak|say|*Say* é “dizer”. “Falar”, uma língua ou com alguém, é *speak*.
do|make|*Make* é fabricar, criar. Fazer uma tarefa é *do*.
make|do|*Do* é fazer uma tarefa. Fabricar ou criar é *make*.
borrow|lend|*Lend* é emprestar para alguém. Pegar emprestado é *borrow*.
lend|borrow|*Borrow* é pegar emprestado. Emprestar para alguém é *lend*.
job|work|*Work* é o trabalho em geral e não se conta. Um emprego é *a job*.
trip|travel|*Travel* é a ação de viajar. Uma viagem é *a trip*.
travel|trip|*Trip* é a viagem. A ação de viajar é *travel*.
journey|travel|*Travel* é a ação de viajar. Uma viagem é *a trip* ou *a journey*.
house|home|*Home* é o lar, sem *the*. A construção é *house*.
history|story|*Story* é a história que se conta. A História é *history*.
story|history|*History* é a matéria, o passado. A história que se conta é *story*.
advice|advise|*Advise*, com *s*, é a ação. O conselho é *advice*.
advise|advice|*Advice*, com *c*, é o conselho. A ação é *advise*.
lose|loose|*Loose*, com dois *o*, é “solto”. “Perder” é *lose*.
loose|lose|*Lose* é “perder”. “Solto” é *loose*, com dois *o*.
breathe|breath|*Breath* é “a respiração”. A ação é *breathe*, com *e*.
breath|breathe|*Breathe* é a ação. “A respiração” é *breath*.
than|then|*Then* é “então” ou “depois”. Na comparação é *than*.
then|than|*Than* é da comparação. “Então” ou “depois” é *then*.
too|to|*To* é “para”. “Também” ou “demais” é *too*.
where|were|*Were* é “eram” ou “estavam”. “Onde” é *where*.
were|where|*Where* é “onde”. “Eram” ou “estavam” é *were*.
their|there|*There* é “lá”. “Deles” é *their*.
there|their|*Their* é “deles”. “Lá” é *there*.
its|it's|*It’s* é “it is”. “Dele”, de coisa ou bicho, é *its*.
bored|boring|*Boring* é a coisa que entedia. A pessoa fica *bored*.
boring|bored|*Bored* é como a pessoa fica. A coisa que entedia é *boring*.
tired|tiring|*Tiring* é a coisa que cansa. A pessoa fica *tired*.
tiring|tired|*Tired* é como a pessoa fica. A coisa que cansa é *tiring*.
interesting|interested|*Interested* é a pessoa. A coisa é *interesting*.
interested|interesting|*Interesting* é a coisa. A pessoa fica *interested*.
steal|rob|*Rob* é roubar uma pessoa ou um lugar. Roubar uma coisa é *steal*.
rob|steal|*Steal* é roubar uma coisa. Roubar uma pessoa ou lugar é *rob*.
floor|ground|*Ground* é o chão lá fora. Dentro de casa é *floor*.
sky|heaven|*Heaven* é o céu da religião. O que se vê lá em cima é *sky*.
finger|toe|*Toe* é o dedo do pé. O da mão é *finger*.
toe|finger|*Finger* é o dedo da mão. O do pé é *toe*.
foreigner|stranger|*Stranger* é “desconhecido”. “Estrangeiro” é *foreigner*.
strange|stranger|*Stranger* é “desconhecido”. “Estranho” é *strange*.
sheep|ship|*Ship* é “navio”. “Ovelha” é *sheep*.
ship|sheep|*Sheep* é “ovelha”. “Navio” é *ship*.
bed|bad|*Bad* é “ruim”. “Cama” é *bed*.
bad|bed|*Bed* é “cama”. “Ruim” é *bad*.
man|men|*Men* são vários. Um só é *man*.
men|man|*Man* é um só. Vários são *men*.
woman|women|*Women* são várias. Uma só é *woman*.
women|woman|*Woman* é uma só. Várias são *women*.
hair|hear|*Hear* é “ouvir”. “Cabelo” é *hair*.
here|her|*Her* é “dela” ou “ela”. “Aqui” é *here*.
her|here|*Here* é “aqui”. “Dela” é *her*.
bedroom|quarter|*Quarter* é um quarto de alguma coisa (1/4). O cômodo é *bedroom* ou *room*.
bleed|blood|*Blood* é o sangue. A ação de sangrar é *bleed*.
downstairs|upstairs|*Upstairs* é “lá em cima”. “Lá embaixo” é *downstairs*.
upstairs|downstairs|*Downstairs* é “lá embaixo”. “Lá em cima” é *upstairs*.
outside|inside|*Inside* é “dentro”. “Fora” é *outside*.
inside|outside|*Outside* é “fora”. “Dentro” é *inside*.
expensive|expansive|*Expansive* é “amplo”. “Caro” é *expensive*.
terrible|terrific|*Terrific* é “ótimo”. “Terrível” é *terrible*.
something|someone|*Someone* é “alguém”. “Alguma coisa” é *something*.
someone|something|*Something* é “alguma coisa”. “Alguém” é *someone*.
nothing|nobody|*Nobody* é “ninguém”. “Nada” é *nothing*.
nobody|nothing|*Nothing* é “nada”. “Ninguém” é *nobody*.
destroy|destructed|O verbo é *destroy*: *destroyed*. *Destruct* não se usa assim.
aunt|ant|*Ant* é “formiga”. “Tia” é *aunt*.
quiet|quite|*Quite* é “bastante”. “Quieto” é *quiet*.
kitchen|chicken|*Chicken* é “frango”. “Cozinha” é *kitchen*.
chicken|kitchen|*Kitchen* é “cozinha”. “Frango” é *chicken*.
thirsty|thirty|*Thirty* é “trinta”. “Com sede” é *thirsty*.
Tuesday|Thursday|*Thursday* é “quinta-feira”. “Terça-feira” é *Tuesday*.
Thursday|Tuesday|*Tuesday* é “terça-feira”. “Quinta-feira” é *Thursday*.
angry|hungry|*Hungry* é “com fome”. “Bravo” é *angry*.
hungry|angry|*Angry* é “bravo”. “Com fome” é *hungry*.
beach|bitch|*Beach*, com *ea*, é “praia”.
soup|soap|*Soap* é “sabão”. “Sopa” é *soup*.
soap|soup|*Soup* é “sopa”. “Sabão” é *soap*.
desert|dessert|*Dessert* é “sobremesa”. “Deserto” é *desert*.
dessert|desert|*Desert* é “deserto”. “Sobremesa” é *dessert*.
receipt|recipe|*Recipe* é a receita de cozinha. O recibo é *receipt*.
recipe|receipt|*Receipt* é o recibo. A receita de cozinha é *recipe*.
library|bookstore|*Bookstore* vende livros. “Biblioteca” é *library*.
bookstore|library|*Library* é “biblioteca”. “Livraria” é *bookstore*.
success|successful|*Successful* é “bem-sucedido”. “O sucesso” é *success*.
true|truth|*Truth* é “a verdade”. “Verdadeiro”, “verdade” depois de *be*, é *true*.
truth|true|*True* é “verdadeiro”. “A verdade” é *the truth*.
check|account|*Account* é conta de banco ou de site. A conta do restaurante é *check* ou *bill*.
spare|sparing|“Sobrando”, para uma coisa a mais, é *spare*: *a spare pen*.`.split("\n")){const [b,a,m]=l.split("|"),k=a.toLowerCase()+"|"+b.toLowerCase();if(!FRIEND[k])FRIEND[k]=m;}
/* a mesma família em papéis diferentes: a coisa, como algo é, o jeito de fazer, a ação */
const FAMILY={};for(const l of `felicidade happiness,feliz happy,felizmente happily;tristeza sadness,triste sad;honestidade honesty,honesto honest,honestamente honestly;crença belief,acreditar believe;ganância greed,ganancioso greedy;viés bias,tendencioso biased;otimista (a pessoa) optimist,otimista optimistic,otimismo optimism;pessimista (a pessoa) pessimist,pessimista pessimistic;perigo danger,perigoso dangerous,perigosamente dangerously;sucesso success,bem-sucedido successful,ter sucesso succeed,com sucesso successfully;beleza beauty,bonito beautiful;saúde health,saudável healthy;raiva anger,bravo angry;fome hunger,com fome hungry;sede thirst,com sede thirsty;verdade truth,verdadeiro true,de verdade truly;força strength,forte strong,fortemente strongly;fraqueza weakness,fraco weak;altura height,alto high;largura width,largo wide;comprimento length,comprido long;profundidade depth,fundo deep;peso weight,pesar weigh;calor heat,quente hot;segurança safety,seguro safe,com segurança safely;silêncio silence,silencioso silent;barulho noise,barulhento noisy;ciúme jealousy,ciumento jealous;orgulho pride,orgulhoso proud;coragem courage,corajoso courageous;paciência patience,paciente patient,com paciência patiently;confiança confidence,confiante confident;importância importance,importante important;diferença difference,diferente different;dificuldade difficulty,difícil difficult;facilidade ease,fácil easy,facilmente easily;liberdade freedom,livre free;morte death,morto dead,morrer die;vida life,vivo alive;nascimento birth,nascido born;escolha choice,escolher choose;perda loss,perder lose,perdido lost;conselho advice,aconselhar advise;respiração breath,respirar breathe;venda sale,vender sell;voo flight,voar fly;pensamento thought,pensar think;discurso speech,falar speak;crescimento growth,crescer grow;chegada arrival,chegar arrive;recusa refusal,recusar refuse;recuperação recovery,recuperar-se recover;descoberta discovery,descobrir discover;explicação explanation,explicar explain;decisão decision,decidir decide;invenção invention,inventar invent;inventor inventor,inventar invent;melhora improvement,melhorar improve;pagamento payment,pagar pay;tratamento treatment,tratar treat;comportamento behavior,comportar-se behave;ênfase emphasis,enfatizar emphasize;crítica criticism,criticar criticize,crítico critical;analise analysis,analisar analyze;reclamação complaint,reclamar complain;prova proof,provar prove;hábito habit,habitual usual,normalmente usually;cuidado care,cuidadoso careful,com cuidado carefully;exatidão accuracy,exato accurate,com exatidão accurately;rapidez speed,rápido quick,rapidamente quickly;silencioso quiet,em silêncio quietly;horrível horrible,horrivelmente horribly;terrível terrible,terrivelmente terribly;recente recent,recentemente recently;final final,finalmente finally;real real,realmente really;claro clear,claramente clearly;triste sad,tristemente sadly;educado polite,com educação politely;perfeito perfect,perfeitamente perfectly;sério serious,seriamente seriously;normal normal,normalmente normally;completo complete,completamente completely;especial special,especialmente especially;inveja envy,invejoso envious;fama fame,famoso famous;riqueza wealth,rico wealthy;pobreza poverty,pobre poor;justiça justice,justo fair;loucura madness,louco mad;preguiça laziness,preguiçoso lazy;gentileza kindness,gentil kind,gentilmente kindly;solidão loneliness,sozinho lonely;medo fear,com medo afraid;sorte luck,sortudo lucky,por sorte luckily;chuva rain,chuvoso rainy;sol sun,ensolarado sunny;vento wind,com vento windy;gosto taste,gostoso tasty;sujeira dirt,sujo dirty;necessidade need,necessário necessary;surpresa surprise,surpreso surprised,surpreendente surprising`.split(";")){const g=l.split(",").map(x=>{const i=x.lastIndexOf(" ");return [x.slice(i+1),x.slice(0,i)];});for(const [a,p] of g)for(const [b,q] of g)if(a!==b&&!FAMILY[a+"|"+b])FAMILY[a+"|"+b]=[p,q];}
const familyOf=(a,b)=>FAMILY[a+"|"+b]||FAMILY[baseOf(a)+"|"+baseOf(b)];
/* a palavra e as formas simples dela, mesmo quando o curso não a conhece: approximated → approximate */
const stems=w=>[...new Set([baseOf(w),w,...(/ed$/.test(w)?[w.slice(0,-2),w.slice(0,-1)]:/ing$/.test(w)?[w.slice(0,-3),w.slice(0,-3)+"e"]:/s$/.test(w)?[w.slice(0,-1)]:[])])];
const DESCRIBE=set("happy sad angry sick ill tired hungry thirsty busy wrong alone beautiful expensive difficult easy boring funny delicious empty dirty clean tall short old young strong new small big large long bad good late early sunny fast ready brave great different important useful comfortable cheap narrow wide soft dark light sweet salty spicy nice safe heavy hot cold warm loud quiet noisy nosy lazy shy proud jealous serious successful famous rich poor weak high low deep thick thin polite rude kind smart clever crazy strange weird terrible horrible awful wonderful amazing awesome boring interesting dangerous healthy bossy stubborn confident reliable grumpy generous honest calm nervous worried afraid scared excited sleepy lucky friendly pretty ugly true false possible impossible necessary modern ancient fresh sour bitter bright");
const ALONE="happen(?:ed)?|arrived|died|appeared|disappeared|existed|occurred|came|went|slept|laughed|cried|smiled|agreed|seemed|belonged";
/* ao pé da letra: o que o português diz e o inglês não diz assim */
const LITERAL=[
[/ chang(e|es|ed|ing) (the |of |my |your |his |her |our |their )?ideas? /,/ mind /,"w:mind","“Mudar de ideia” é *change your mind*, e não *idea*."],
[/ (feel|feels|felt|feeling) (the |a )?(lack|fault|miss|absence) (of|from) /,/ miss(es|ed|ing)? /,"w:miss","“Sentir falta” é uma palavra só: *miss*."],
[/ lives? (always )?\w+ing /,/ always /,"w:always","“Vive fazendo” é *is always doing*. *Live* é só morar ou estar vivo."],
[/ (make|makes|made|making) fun (with|from|about|on|to) /,/ fun of /,"prep","“Zombar de” é *make fun of*."],
[/ may be /,/ maybe /,"w:maybe","“Talvez” é uma palavra só: *maybe*."],
[/ presented? (myself|himself|herself|themselves|ourselves) /,/ perform(s|ed)? /,"w:perform","“Se apresentar” num palco é *perform*. *Present* é entregar ou mostrar."],
[/ (half night|middle night|mid night) /,/ midnight /,"w:midnight","“Meia-noite” é uma palavra só: *midnight*."],
[/ at the (midnight|noon|night) /,/ at (midnight|noon|night) /,"art","*At midnight*, *at noon* e *at night* vão sem *the*."],
[/ (half|mid|medium|middle) (period|time|turn|shift) /,/ part time | part-time /,"w:part-time","“Meio período” é *part-time*."],
[/ in part[ -]time /,/ part[ -]time /,"prep","*Part-time* vai sozinho, sem *in*."],
[/ for (day|week|month|year) /,/ (a|every|per) (day|week|month|year) /,"prep","“Por ano”, “por semana” é *a year*, *a week*, ou *every year*."],
[/ morning coffee | coffee of (the )?morning /,/ breakfast /,"w:breakfast","“Café da manhã” é uma palavra só: *breakfast*."],
[/ giv(e|es|ing) (yourself|himself|herself|myself|themselves) (well )?with | gave (himself|herself|myself|themselves) (well )?with /,/ along /,"w:get along","“Dar-se bem com” alguém é *get along with*."],
[/ (be|am|is|are|was|were) (?:\w+ )?agree /,/ agree /,"be","*Agree* já é a ação “concordar”. Vai sem *be*: *I agree*."],
[/ how long time /,/ how long /,"w:time","*How long* já é “quanto tempo”. Tire o *time*."],
[/ (say|says|said|saying|speak|speaking|talk|talking) (the )?truth /,/ (tell|tells|told|telling) /,"w:tell","“Dizer a verdade” é *tell the truth*."],
[/ (will|do|does|did|can|could|would) not more \w+ /,/ (anymore|any more|any longer) /,"order","“Não… mais” é *not … anymore*, com o *anymore* no fim."],
[/ (do|does|did) not to \w+ /,/ not \w+ /,"did","Depois de *don’t*, *doesn’t* e *didn’t*, a ação vem sem *to*."],
[/ (stays|stay) (near|next|on|in|at|behind|between|far) /,/ (is|are) (near|next|on|in|at|behind|between|far) /,"w:stay","“Ficar”, para dizer onde é, vira *is* ou *are*. *Stay* é permanecer."],
[/ at the (work|home) /,/ at (work|home) /,"prep","“No trabalho” e “em casa” são *at work* e *at home*, sem *the*."],
[/ the (yesterday|today|tomorrow|tonight)'s /,/ (yesterday|today|tomorrow|tonight)'s /,"art","Antes de *yesterday’s*, *today’s* e *tomorrow’s* não vai *the*."],
[/ which (the|my|your|his|her|our|their) /,/ what (the|my|your|his|her|our|their) /,"quest","“Qual é”, sem uma coisa logo depois, é *what*. *Which* vem colado na coisa: *which book*."],
[/ (am|is|are|was|were) \w+ years $/,/ years old /,"be","Idade é *twenty years old*, ou só o número: *twenty*. *Years* sozinho não basta."],
[/ (go|goes|went|gone|going) out /,/ (come|comes|came|coming) out /,"w:come","“Sair”, de mancha, de filme ou do sol, é *come out*. *Go out* é sair de casa ou apagar."]
];
/* errado em qualquer frase do curso, mesmo quando o resto da resposta é outro caminho possível */
const ALWAYS=[
  [/ (have|has|had) had (\w+) /,"pastperf",m=>VERB[m[2]]?.some(f=>f.t==="pp")&&!VERB[m[2]].some(f=>f.t==="base")&&!/^(lost|broken|left|fun|given|made|done)$/.test(m[2])&&`Sobrou um *have*: “tinha feito” é só *had* e a terceira forma, *had ${m[2]}*.`],
  [/ (?:i|you|he|she|it|we|they) (have|has) (\w+ing) (?:for|since|here|there|all|too|a lot) /,"perfnow",m=>VERB[m[2]]?.some(f=>f.t==="ing")&&!/^(meeting|training|building|painting|drawing|parking|feeling|recording|warning)$/.test(m[2])&&`Faltou o *been*: *${m[1]} been ${m[2]}*.`],
  [/ (book|movie|film|song|car|house|phone|story|letter|picture|photo|ticket|place|city|job|word|thing|dress|shirt|bag|key|keys|cake|train|bus|game|gift|present) who (?:i|you|he|she|it|we|they) /,"relwho",()=>"*Who* é só para pessoas. Para coisas, use *that* ou *which*."],
  [/ going (be|do|have|make|take|see|get|eat|buy|work|study|travel|stay|meet|call|sleep|help|need) /,"goingto",m=>`Faltou o *to*: *going to ${m[1]}*.`],
  [/ let (me|him|her|us|them) waiting /,"w:keep",m=>`Deixar alguém esperando é com *keep*: *keep ${m[1]} waiting*.`],
[/ alarms? (?:\w+ )?(go|goes|went|gone|going) out /,"w:go off",()=>"Alarme que toca é *go off*. *Go out* é apagar ou sair."],
[/ mak(e|es|ing) fun (with|from|about|to) | made fun (with|from|about|to) /,"prep",()=>"“Zombar de” é *make fun of*."],
[/ get (straight )?(in|on|at) the point /,"prep",()=>"“Ir ao ponto” é *get to the point*."],
[/ (claims?|wants?|needs?|likes?|loves?|hopes?|seems?|tries|try|going|has|have) to (has|does|goes|makes|gets) /,"to",m=>`Depois de *to*, o verbo fica puro: *to ${{has:"have",does:"do",goes:"go",makes:"make",gets:"get"}[m[2]]}*.`],
[/ (guy|man|woman|person|people|boy|girl|friend|teacher|doctor|neighbor|men|women) which (\w+) /,"relwho",m=>!/ (ask|tell|told|show|know|knew)\w* /.test(m.input.slice(0,m.index+1))&&(/^(i|you|he|she|we|they)$/.test(m[2])||VERB[m[2]]?.some(f=>f.t!=="base"&&f.t!=="ing"))&&`Para pessoas, use *who* ou *that*: *the ${m[1]} who*…`],
[/ please you $/,"pron",()=>"O pedido termina em *please*. O “você” não entra."],
[/ grab(?:s|bed)? (in|on|at|of) (my|your|his|her|the) /,"prep",m=>`*Grab* vai direto, sem *${m[1]}*: *grab ${m[2]}*…`],
[/ if (?:\w+ ){1,3}(?:had|were) .*(?<! if) (i|you|he|she|we|they) will /,"cond2",m=>`Com *if* e o passado, a outra parte é imaginada: *${m[1]} would*, não *${m[1]} will*.`],
[/^ is not (time|necessary|possible|important|easy|late|early) (for|to|that) /,"pron",()=>"Faltou o *it*: *it is not*, e na pergunta *is it not*. O inglês sempre põe um sujeito."],
[/ (time for|caus(?:e|es|ed)|encourag(?:e|es|ed)|expect(?:s|ed)?|want(?:s|ed)?|allow(?:s|ed)?) (me|you|him|her|us|them) (\w+) /,"to",m=>VERB[m[3]]?.every(f=>f.t==="base")&&!NOUNISH.has(m[3])||/^(change|visit|play|work|study|help|set|put)$/.test(m[3])?`Antes da outra ação falta o *to*: *${m[1]} ${m[2]} to ${m[3]}*.`:""],
/* do que o brasileiro traduz palavra por palavra (prova 16) */
[/ today (morning|afternoon|evening) /,"w:this",m=>`“Hoje de ${{morning:"manhã",afternoon:"tarde",evening:"noite"}[m[1]]}” é *this ${m[1]}*.`],
[/ (so|too) much (\w+) (?=$|for |to |and |but )/,"order",m=>(ISADJ.test(m[2])||/^(cute|bitter|sour|gentle|modern|ugly|pretty|smart|clever|kind|rude|polite|loud|quiet|narrow|wide|heavy|thick|thin|cheap|unhappy|lovely|nervous|jealous|proud|shy)$/.test(m[2]))&&!NOUNISH.has(m[2])&&!/^(cold|good|light|open|fun|noise|salt|sweet)$/.test(m[2])&&`Antes de como a coisa é, vai só *${m[1]}*: *${m[1]} ${m[2]}*. *Much* é para quantidade.`],
[/^ there (had|have|has) (a|an|some|no|many|two|three|lots) /,"therebe",m=>m[1]==="had"?"“Havia” é *there was* para um e *there were* para vários.":"“Há” é *there is* para um e *there are* para vários."],
[/ (soup|pie|cake|juice|jam|salad|sandwich|milkshake) of (\w+) /,"order",m=>!DET.has(m[2])&&!/^(it|them|mine|yours|day)$/.test(m[2])&&`O sabor vem antes: *${m[2]} ${m[1]}*.`],
[/ look (the|this|that|these|those|a) words? (?!up )/,"prep",m=>`Procurar no dicionário é *look up*: *look up ${m[1]} word*.`],
[/ (has|have|had) (allergic|sour|hungry|thirsty|sleepy|afraid|tired|angry) (?=$|to |of |and |but |because |today |now )/,"be",m=>`*${cap(m[2])}* diz como alguém ou algo está, então vai com *be*: *${{has:"is",have:"am, are",had:"was, were"}[m[1]]} ${m[2]}*.`],
[/^ everything it (is|was) /,"pron",m=>`*Everything* já é o assunto da frase. Tire o *it*: *everything ${m[1]}*.`],
[/^ the (monday|tuesday|wednesday|thursday|friday|saturday|sunday) (is|was) /,"art",m=>`Dia da semana vai sem *the*: *${cap(m[1])} ${m[2]}*.`],
[/^ the (math|science|biology|chemistry|geography|soccer) is (my|very|so|hard|easy|difficult|boring|fun) /,"art",m=>`Falando da matéria ou do esporte em geral, vai sem *the*: *${m[1]} is*.`],
[/ (make|do|makes|does|made|did) (a |the )?download /,"w:download",()=>"“Baixar” é uma palavra só: *download*."],
[/ favorite (school )?matter /,"w:subject",()=>"Matéria da escola é *subject*. *Matter* é assunto ou problema."],
[/^ (came|went|arrived|happened) (anything|anyone|something|someone|you|he|she|they|we|it) /,"quest",m=>`No passado, a pergunta abre com *did*: *did ${m[2]} ${baseOf(m[1])}*…`],
[/ (my|your|his|her|the|our|their) (body|day|family|house|world|week|night|book|cake|class|city) whole /,"order",m=>`*Whole* vem antes: *${m[1]} whole ${m[2]}*.`],
[/ (me|him|her|you|us|them) (on|in) (arm|leg|head|hand|back|face|nose|shoulder|knee|foot) /,"art",m=>`Aqui a parte do corpo leva *the*: *${m[1]} on the ${m[3]}*.`],
[/ (air|bread|fish|fruit|milk|water|food) fresh $/,"order",m=>`Como a coisa é vem antes dela: *fresh ${m[1]}*.`],
[/^ why (is|are|was|were) (so|very|too|always|still) (?!much |many |few |little )/,"pron",m=>`Faltou dizer quem, logo depois de *${m[1]}*: *why ${m[1]} he*, *she*, *it*…`]
];
function alwaysWrong(resp,s){
  if(s.exact)return null;
  const us=" "+tokens(resp).join(" ")+" ",opts=accepted(s);if(opts.some(o=>" "+o.k+" "===us))return null;
  // Um numeral não aponta o objeto de que o enunciado está falando.
  // Preserve alternativas declaradas e o uso de "this one" sem substantivo.
  if(us.startsWith(" one ")&&/^(?:este|esta|esse|essa) /i.test(s.pt||"")&&opts.length&&opts.every(o=>o.t[0]==="this"&&o.t[1]!=="one")){
    const match=opts.find(o=>" one "+o.t.slice(1).join(" ")+" "===us);
    if(match)return {p:"plur.this",msg:"*One* indica quantidade. Para apontar este item, comece com *this "+match.t[1]+"*."};
  }
  const l=resp.trim().match(/^let['’‘`´]?s (not )?(?:(to) (\w+)|(\w+ing)\b)/i);
  if(l&&(l[2]||VERB[l[4].toLowerCase()]))return {p:"to",msg:l[2]?`Depois de *let’s* a ação vem sem *to*: *let’s ${l[3]}*.`:`Depois de *let’s* a ação vem na forma simples: *let’s ${VERB[l[4].toLowerCase()][0].b}*.`};
  for(const [re,p,f] of ALWAYS){const m=re.exec(us);if(!m||opts.some(o=>re.test(" "+o.k+" ")&&f(re.exec(" "+o.k+" "))))continue;const msg=f(m);if(msg)return {p,msg};}
  return null;
}
/* "Without a needle, I can’t sew": as duas partes trocadas de lugar dizem o mesmo */
const FRONT=/^[\w ]+ ago$|^(if|when|while|because|although|though|despite|in spite|without|with|before|after|on|in|at|here|today|tomorrow|yesterday|now|tonight|since|until|once|as|last|next|every|dude|man|bro|sometimes|usually)\b/i;
function turnedAround(resp,s){
  if(s.exact||s.tiles)return null;
  const flip=x=>{const m=/^([^,]+), ([^,]+?)([.!?]*)$/.exec(x.trim());return m&&(FRONT.test(m[1])||FRONT.test(m[2]))&&!/^(yes|no)$/i.test(m[1])?tokens(m[2]+" "+m[1]).join(" "):"";},mine=flip(resp),k=tokens(resp).join(" ");
  return accepted(s).find(o=>o.k===mine||flip(o.p)===k)||null;
}
const OBJ_OF={my:"me",your:"you",our:"us",their:"them"},THAT_PT=/\baquel[ea]s?\b|\baquilo\b/,NEAR_PT=/\b(est|ess)[ea]s?\b|\bis[st]o\b/;
const plainOf=w=>[w.replace(/ing$/,""),w.replace(/ing$/,"e"),w.replace(/(.)\1ing$/,"$1")];
/* true e truth, recover e recovery: a mesma família no mesmo lugar da frase não se troca */
function family(a,b){
  if(a===b||baseOf(a)===baseOf(b)||VERB[a]&&VERB[b]&&VERB[a].some(x=>VERB[b].some(y=>x.b===y.b)))return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  const end=/^(|e|y|t|th|s|ed|d|ing|ful|less|ly|ness|ment|ion|tion|ation|is|ize|ze|ity|ous|ive|al|ant|ent|ance|ence|able|ible|ian|ed)$/,x=a.slice(i),y=b.slice(i);
  return i>=4&&!(x+y).match(i<6?/^[tye]$/:/^[te]$/)&&end.test(x)&&end.test(y)&&x!==y&&!/^(s||e)$/.test(x+y)&&!/^(ic|ical)$/.test(x+y)&&!/ly$/.test(a+b)&&!/^(toward|beside|sometime|grand|lone|alone)/.test(a);
}
function lastCheck({u,t,us,ts,e,s,opts,raw}){
  const ask=/\?/.test(raw),pt=(s.pt||"").toLowerCase(),has=w=>opts.some(o=>o.t.includes(w)),is=(w,...k)=>VERB[w]?.some(f=>k.includes(f.t)),only=(w,...k)=>Boolean(VERB[w])&&VERB[w].every(f=>k.includes(f.t)),any=re=>opts.some(o=>re.test(" "+o.k+" ")),
    helps=w=>AUX.has(w)||MODAL.has(w)||BE.has(w)||HAVE.has(w),one=e.length===1?e[0]:null,show=x=>x.replace(/\bi\b/g,"I"),near=(j,a,b)=>show(t.slice(Math.max(0,j-a),j+b).join(" "));
  let m;
  for(const [bad,good,p,msg] of LITERAL)if(bad.test(us+(us.endsWith(" ")?"":" "))&&any(good)&&!any(bad))return {p,msg};
  if(THAT_PT.test(pt)&&!NEAR_PT.test(pt)&&/ (this|these) /.test(us)&&!/ (that|those) /.test(us)&&opts.every(o=>o.t.some(w=>/^(that|those)$/.test(w))&&!o.t.some(w=>/^(this|these)$/.test(w))))
    return {p:"plur",msg:/ these /.test(us)?"“Aqueles” e “aquelas” são *those*. *These* é para o que está perto.":"“Aquele”, “aquela” e “aquilo” são *that*. *This* é para o que está perto."};
  if(m=us.match(/ (he|she|they) (is|was|are|were) (raining|snowing) /))return {p:"pron",msg:`Chuva e neve não são *${m[1]}*. O tempo usa *it*: *it ${/^(was|were)$/.test(m[2])?"was":"is"} ${m[3]}*.`};
  if((m=us.match(/ (i|you|he|she|we|they) (me|him|them|us) (\w+) /))&&(VERB[m[3]]||/ed$/.test(m[3]))&&any(new RegExp(` ${m[1]} ${m[3]} ${m[2]} `)))return {p:"order",msg:`*${cap(m[2])}* vem depois da ação: *${m[1]==="i"?"I":m[1]} ${m[3]} ${m[2]}*.`};
  if(/^(yes|no)$/.test(u[0])&&helps(u[1]||"")&&(u.length===2||u.length===3&&u[2]==="not")&&t.length>2&&t[0]===u[0])return {p:"pron",msg:`Faltou dizer quem: *${show(t.join(" "))}*.`};
  for(let i=0;i<u.length;i++){
    const w=u[i],p=u[i-1]||"",x=u[i+1]||"",y=x==="not"?u[i+2]||"":x;
    if(w==="going"&&(BE.has(p)||p==="not"&&BE.has(u[i-2]||""))&&is(x,"base")&&any(new RegExp(` going to ${x} `)))return {p:"to",msg:`Faltou o *to*: *going to ${x}*.`};
    if(w==="us"&&p==="let"&&any(/ let us /)){
      if(x==="to"&&is(u[i+2]||"","base"))return {p:"to",msg:`Depois de *let’s* a ação vem sem *to*: *let’s ${u[i+2]}*.`};
      if(only(x,"ing"))return {p:"to",msg:`Depois de *let’s* a ação vem na forma simples: *let’s ${VERB[x][0].b}*.`};
    }
    if(OBJ_OF[w]&&!x)return {p:"poss",msg:t[t.length-1]===OBJ_OF[w]?`*${cap(w)}* pede uma coisa depois: *${w} house*. Aqui é só *${OBJ_OF[w]}*.`:`*${cap(w)}* pede uma coisa depois: *${w} house*.`};
    if(MODAL.has(w)&&/ing$/.test(y)&&!(w==="can"&&ART.has(p))){const z=plainOf(y).find(z=>t.includes(z));if(z)return {p:"modal",msg:`Depois de *${w}* a ação vem na forma simples: *${w} ${x==="not"?"not ":""}${z}*.`};}
    if(w==="did"&&/[^e]ed$/.test(y)&&(only(y,"past","pp")||t.includes(y)))return {p:"did",msg:t.includes("did")?`*Did* já mostra o passado. A ação volta à forma simples: *${VERB[y]?.[0].b||y.replace(/ed$/,"")}*.`:`A frase só afirma: *${y}* já mostra o passado. Tire o *did*.`};
    if(BE.has(w)&&!(w==="is"&&/'s\b/.test(raw.replace(/[’‘`´]/g,"'")))&&(m=new RegExp("^(?:"+ALONE+")$").exec(y))&&!any(new RegExp(` ${w} ${y} `)))return {p:"be",msg:`*${cap(y)}* já mostra o passado sozinho. Tire o *${w}*.`};
    if(x==="than"&&(SHORT.has(w)||DESCRIBE.has(w))&&!/^(more|less)$/.test(p)&&!u.slice(0,i).some(z=>/^(more|less|rather|better|worse|other)$|\w{3}er$/.test(z))){const z=t.find((q,j)=>t[j+1]==="than"&&/er$|^(worse|better)$/.test(q));return {p:"comp",msg:z&&z.slice(0,3)===w.slice(0,3)?`Para comparar, *${w}* vira *${z}*: *${z} than*.`:SHORT.has(w)?`Para comparar, a palavra curta ganha *-er*: *taller than*. *${cap(w)} than* não existe.`:`Para comparar, falta *more* antes: *more ${w} than*.`};}
    if(/^an?$/.test(w)&&DESCRIBE.has(x)&&(!u[i+2]||/^(and|but|because)$/.test(u[i+2])&&!DESCRIBE.has(u[i+3]||""))&&!has(x+"s")&&!any(new RegExp(` an? ${x}(?: (?:and|but|because) .*)?$`)))return {p:"art",msg:`*${cap(w)}* pede uma coisa depois: *${w} ${x} person*. Com *${x}* sozinho, tire o *${w}*.`};
    if(w==="such"&&DESCRIBE.has(x)&&u[i+2]==="that")return {p:"w:such",msg:`Com *${x}* sozinho é *so ${x} that*. *Such* pede uma coisa: *such a ${x} day that*.`};
    if(w==="other"&&!/^(the|my|your|his|her|its|our|their|any|some|no|each|every|this|that|one|many|two|three)$/.test(p)&&any(new RegExp(` another ${x} `)))return {p:"w:another",msg:`“Outro”, para mais um só, é *another ${x}*. *Other* sozinho pede mais de um.`};
    if(/^(caus|allow|ask|tell|told|want|expect|advis|encourag|forc|invit|teach|taught|permit|persuad|convinc|for$)/.test(w)&&/^(me|you|him|her|us|them)$/.test(x)&&is(u[i+2]||"","base")&&any(new RegExp(` ${x} to ${u[i+2]} `))&&!any(new RegExp(` ${w} ${x} ${u[i+2]} `)))return {p:"to",msg:`Depois de *${w} ${x}*, a outra ação vem com *to*: *${w} ${x} to ${u[i+2]}*.`};
    if(/^(on|for|of|help|helps|helped|to)$/.test(w)&&/^(poor|rich|homeless|elderly|unemployed|blind|deaf)$/.test(x)&&(!u[i+2]||/^(and|but|in|who)$/.test(u[i+2])))return {p:"art",msg:`Para falar das pessoas todas, vai *the*: *the ${x}*.`};
  }
  {const k=t.indexOf("ones"),w=k>0&&u.find(x=>x===t[k-1]+"s"||x===t[k-1]+"es");if(w)return {p:"plur",msg:`*${cap(t[k-1])}* sozinho não vira nome nem leva *-s*. Diga *${t[k-1]} ones*.`};}
  if(one?.k==="extra"&&one.a==="the"){const z=u[one.i+1]||"";
    if(/^(mine|yours|hers|ours|theirs)$/.test(z))return {p:"poss",msg:`*${cap(z)}* já quer dizer “${{mine:"o meu",yours:"o seu",hers:"o dela",ours:"o nosso",theirs:"o deles"}[z]}”. Vai sem *the*.`};
    if(/^(canada|brazil|japan|england|italy|france|spain|portugal|mexico|china|india|argentina|germany|africa|europe|australia|ireland|scotland|korea|chile|peru|egypt|america)$/.test(z))return {p:"art",msg:`Nome de país como *${cap(z)}* vai sem *the*.`};}
  if(ask){
    if(/^(do|does|did)$/.test(u[0])&&one?.k==="sub"&&one.i===0&&BE.has(one.b)&&opts.every(o=>BE.has(o.t[0])))return {p:"quest",msg:`*${cap(u[0])}* é para ações. Aqui a pergunta começa com *${t[0]}*: *${cap(near(0,0,3))}*…`};
    if(m=us.match(/^ (how|what|where|when|why|who) (the|my|your|his|her|our|their|this|that) (\w+) (is|are|was|were) $/))if(!/^(hell|heck)$/.test(m[3]))return {p:"quest",msg:`Na pergunta, *${m[4]}* vem antes: *${m[1]} ${m[4]} ${m[2]} ${m[3]}?*`};
    if(BE.has(u[0])&&DESCRIBE.has(u[1]||"")&&/^(the|my|your|his|her|our|their|this|that|he|she|it)$/.test(u[2]||"")&&!DESCRIBE.has(t[1]))return {p:"order",msg:`Na pergunta vem primeiro quem, depois como é: *${cap(show(t.join(" ")))}?*`};
  }
  if(one?.k==="miss"&&(NOM.has(one.b)||/^(it|you)$/.test(one.b))){const a=t[one.j-1]||"",z=t[one.j+1]||"";
    if(helps(a)&&(is(z,"base","ing","pp")||z==="not")&&(ask||/^(only|never|not|rarely|hardly|seldom)$/.test(t[0])))return {p:"pron",msg:`Faltou dizer quem: *${near(one.j,1,2)}*.`};
    if(/[.!?;,]\s/.test(raw)&&one.j>0&&!/^(and|but|or|that|who|which|then|as|than|so)$/.test(a)&&(helps(z)||VERB[z]?.some(f=>f.t!=="ing"))&&opts.every(o=>o.t.includes(one.b))&&new RegExp("[.!?;,]\\s+"+(one.b==="i"?"I":one.b)+"\\b","i").test(s.model||opts[0].p))return {p:"pron",msg:`Faltou dizer quem na segunda parte: *${near(one.j,0,3)}*.`};
    if((MODAL.has(z)||BE.has(z)||HAVE.has(z))&&one.j>2&&!/^(and|but|or|that|who|which|then|as|than)$/.test(a)&&/,/.test(raw))return {p:"pron",msg:`Faltou dizer quem na segunda parte: *${near(one.j,0,3)}*.`};}
  if(one?.k==="extra"&&/^(he|she|it|they)$/.test(one.a)&&one.i>1&&DET.has(u[0])&&!u.slice(0,one.i).some(w=>helps(w)||/^(that|who|which|when|if|and|but|because)$/.test(w)||only(w,"s","past"))&&helps(u[one.i+1]||""))return {p:"pron",msg:`*${cap(u.slice(0,one.i).join(" "))}* já diz quem é. Tire o *${one.a}*.`};
  if(one?.k==="extra"&&(NOM.has(one.a)||one.a==="it")&&one.i>1&&DET.has(u[one.i-2]||"")&&!VERB[u[one.i-1]]?.every(f=>f.t!=="s")&&(helps(u[one.i+1]||"")||is(u[one.i+1]||"","s","past")))return {p:"pron",msg:`*${cap(u.slice(one.i-2,one.i).join(" "))}* já diz quem é. Tire o *${show(one.a)}*.`};
  if(one?.k==="extra"&&/^(me|you|him|her|us|them|yourself|myself|himself|herself|themselves)$/.test(one.a)&&/(^|[ -])(se|me|nos)([ .!?,]|$)/.test(pt)&&(VERB[u[one.i-1]]||/ed$/.test(u[one.i-1]||"")))return {p:"pron",msg:`Em inglês esse “se” não aparece: *${near(one.j,2,1)}*. Com *${one.a}*, a ação seria em outra pessoa.`};
  if(one?.k==="miss"&&(NOM.has(one.b)||/^(it|you)$/.test(one.b))&&(one.j===1&&ask&&helps(t[0])||/^(than|because|when|if|while|but|before|after)$/.test(t[one.j-1]||"")&&VERB[t[one.j+1]||""]&&!/ing$/.test(t[one.j+1])))return {p:"pron",msg:one.j===1?`Faltou dizer quem: *${cap(near(1,1,2))}*… O inglês sempre põe uma pessoa ou *it*.`:`Depois de *${t[one.j-1]}*, diga quem: *${near(one.j,1,2)}*.`};
  if(one?.k==="miss"&&one.b==="it"&&t[one.j+1]==="all")return {p:"w:everything",msg:"“Tudo” sozinho é *everything* ou *it all*. *All* pede uma coisa depois: *all the food*."};
  if(one?.k==="extra"&&one.a==="already"&&/ainda não/.test(pt))return {p:"w:yet",msg:"“Ainda não” é *not … yet*, com o *yet* no fim. *Already* é “já”."};
  if(one?.k==="miss"&&one.b==="too"&&/demais|além da conta/.test(pt))return {p:"w:too",msg:`“Demais” é *too*: *${near(one.j,0,3)}*. Sem *too*, é só “muito”.`};
  if(one?.k==="sub"){const {a,b}=one;
    if(/ed$/.test(a)){const g=[a.replace(/ed$/,"ing"),a.replace(/ed$/,"e")+"ing"].find(g=>opts.some(o=>o.t[one.i]===g&&o.t.length===u.length));if(g&&BE.has(u[one.i-1]||""))return {p:"ing",msg:`*${cap(a)}* é como a pessoa se sente. A coisa que causa isso é *${g}*.`};}
    if(a===b.replace(/e$/,"")+"y"&&/le$/.test(b)||a===b+"ly"||a===b.replace(/y$/,"i")+"ly")if((BE.has(u[one.i-1]||"")||/^(not|so|very|too|more|it|he|she|you|they)$/.test(u[one.i-1]||"")&&u.slice(0,one.i).some(w=>BE.has(w)))&&(!u[one.i+1]||/^(and|but)$/.test(u[one.i+1])))return {p:"w:"+wordKey(b,s),msg:`Para dizer como algo é, a palavra vai sem *-ly*: *${b}*. *${cap(a)}* diz o jeito de fazer.`};
    const fam=familyOf(a,b);if(fam&&!opts.some(o=>o.t[one.i]===a&&o.t.length===u.length))return {p:"w:"+wordKey(b,s),msg:`*${cap(a)}* é “${fam[0]}”. Aqui é *${b}*, “${fam[1]}”.`};
    if(AUX.has(a)&&BE.has(b)&&!ask===!/^(do|does|did)$/.test(u[0]))return {p:"be",msg:`*${cap(a)}* ajuda uma ação. ${/ing$/.test(t[one.j+1]||"")||/ing$/.test(t[one.j+2]||"")?"Com *-ing*, a ajuda":"Aqui se diz como algo é, então"} é *${b}*: *${near(one.j,0,3)}*.`};
    if(/^(went|goes|go)$/.test(a)&&BE.has(b)&&/(^| )(foi|fui|foram|fomos)( |$)/.test(pt))return {p:"be",msg:`“Foi”, do verbo ser, é *${b}*. *${cap(a)}* é do verbo ir.`};
    if(a==="as"&&b==="like"&&/^(this|that|these|those|me|you|him|her|us|them|mine|yours)$/.test(t[one.j+1]||""))return {p:"w:like",msg:"“Como”, para dizer que é parecido, é *like*. *As* é “na função de”."};
    if(a==="much"&&b==="very")return {p:"w:very",msg:`Antes de como algo é, “muito” é *very*: *very ${t[one.j+1]}*. *Much* é para quantidade.`};
    if(a==="all"&&b==="everything")return {p:"w:everything",msg:"“Tudo” sozinho é *everything*. *All* pede uma coisa depois: *all the food*."};
    if(a==="they"&&b==="there")return {p:"be",msg:"*They* é “eles”. Para dizer que existe ou há, é *there*: *there are*."};
    if(a==="after"&&b==="later"&&!u[one.i+1])return {p:"w:later",msg:"“Mais tarde” é *later*. *After* pede uma coisa depois: *after lunch*."};
    if(a==="will"&&b==="would"&&/ if (\w+ ){1,3}(had|was|were) | wish /.test(ts))return {p:"cond2",msg:"A história é imaginada: depois de *if* no passado, a outra parte usa *would*, não *will*."};
    if(a==="his"&&b==="her"&&/\bdelas?\b/.test(pt)&&!/\bdeles?\b/.test(pt)||a==="her"&&b==="his"&&/\bdeles?\b/.test(pt)&&!/\bdelas?\b/.test(pt))return {p:"poss",msg:a==="his"?"“Dela” é *her*. *His* é “dele”.":"“Dele” é *his*. *Her* é “dela”."};
    if(BE.has(u[one.i-1]||"")||BE.has(u[one.i-2]||""))if(b===a+"ed"||b===a+"d"||b===a.replace(/y$/,"ied"))return {p:"passive",msg:`Com *${u.slice(0,one.i).reverse().find(w=>BE.has(w))}*, para dizer como está, a palavra leva o final: *${b}*. *${cap(a)}* é a ação.`};
    if(/^(his|her)$/.test(a)&&b==="their"&&/\bdel[ea]s\b/.test(pt))return {p:"poss",msg:`“Deles” e “delas” é *their*. *${cap(a)}* é de uma pessoa só.`};
    if(a===b+"ed"&&!u[one.i+1]&&!VERB[b]?.length&&!helps(u[one.i-1]||""))return {p:"w:"+wordKey(b,s),msg:`*${cap(a)}* diz como algo é. A coisa é *${b}*.`};
    if(a.replace(/ing$/,"")===b.replace(/ed$/,"")&&/ing$/.test(a)&&/ed$/.test(b)&&u.slice(0,one.i).some(w=>BE.has(w)||/^(feel|felt|feels|get|got)$/.test(w))&&!VERB[a])return {p:"ing",msg:`*${cap(a)}* é a coisa que causa isso. A pessoa que sente é *${b}*.`};
    if(a===b+"ly"&&u.slice(0,one.i).some(w=>BE.has(w)))return {p:"w:"+wordKey(b,s),msg:`Para dizer como algo é, a palavra vai sem *-ly*: *${b}*. *${cap(a)}* diz o jeito de fazer.`};
    if(family(a,b)&&!has(a)){const A=meansOf(a),B=meansOf(b),both=A&&B&&A.en===a&&B.en===b&&A.pt!==B.pt;
      return {p:"w:"+wordKey(b,s),msg:both?`*${cap(a)}* é “${A.pt}”. Aqui a palavra é *${b}*, “${B.pt}”.`:`*${cap(a)}* e *${b}* são parecidas, mas não se trocam. Nesta parte da frase vai *${b}*: *${near(one.j,1,1)}*.`};}
  }
  return null;
}
/* continua em dúvida: diz o que é cada palavra trocada, para a pessoa comparar sozinha */
function doubtTip({u,t,e}){
  const nice1=x=>x.replace(/\*[^*]*\*/g,nice);
  if(!e?.length||e.length>3)return "";
  const x=e.find(y=>y.k==="sub"&&y.a.length>2&&y.b.length>2),A=x&&meansOf(x.a),B=x&&meansOf(x.b),at=y=>t.slice(Math.max(0,y.j-1),y.j+2).join(" ");
  if(A&&B&&e.filter(y=>y.k==="sub").length===1&&A.pt!==B.pt&&!LOOSE_WORD.has(A.en)&&!LOOSE_WORD.has(B.en))return nice1(`Não tenho certeza. *${cap(x.a)}* costuma ser “${A.pt}”, e o curso usou *${x.b}*, “${B.pt}”.`);
  if(e.length>2||u.length<3)return "";
  const y=e[0],z=e[1];
  if(z&&e.every(x=>x.k==="extra"&&x.a==="the"))return nice1(`A diferença é o *the*: com ele, parece um caso já conhecido. Para falar em geral, o curso diz sem: *${at(y)}*.`);
  if(!z){
    if(y.k==="sub"&&/^(that|those)$/.test(y.a)&&/^(this|these)$/.test(y.b))return nice1(`A diferença é a distância: *${y.b}* é para o que está perto, *${y.a}* para o que está mais longe.`);
    if(y.k==="extra"&&y.a==="the")return nice1(`A diferença é o *the*: com ele, parece uma coisa já conhecida. Em geral, o curso diz sem: *${at(y)}*.`);
    if(y.k==="miss"&&y.b==="the")return nice1(`A diferença é o *the*: o curso fala de uma coisa já conhecida: *${at(y)}*.`);
    if(y.k==="sub"&&y.a==="the"&&OWNERS.test(y.b)&&BODY.test(t[y.j+1]||""))return nice1(`Parte do corpo costuma levar o dono em inglês: *${y.b} ${t[y.j+1]}*.`);
    return nice1(y.k==="extra"?`Não tenho certeza sobre o seu *${y.a}*. O curso diz sem: *${at(y)}*.`:y.k==="miss"?`Não tenho certeza se dá para ficar sem *${y.b}*. O curso diz: *${at(y)}*.`:`A diferença é uma palavra: você usou *${y.a}*, e o curso, *${y.b}*.`);
  }
  if(z.j-y.j<4)return nice1(`Não tenho certeza sobre *${u.slice(y.i,z.i+(z.k==="miss"?0:1)).join(" ")||y.b}*. Nesta parte o curso diz *${t.slice(Math.max(0,y.j-1),z.j+(z.k==="extra"?1:2)).join(" ")}*.`);
  return "";
}

/* ---------- 4d. A explicação ----------
   O erro já foi achado. Aqui a mensagem ganha o motivo que faltava, e a que culpava a parte errada é trocada.
   Cada regra olha a troca de verdade (e), não só o tipo do erro. */
const MEANS={who:"quem",what:"o que",where:"onde",when:"quando",why:"por que",how:"como",he:"ele",she:"ela",we:"nós",they:"eles",i:"eu",you:"você",here:"aqui",there:"ali",one:"um",two:"dois",three:"três",four:"quatro",five:"cinco",six:"seis",seven:"sete",eight:"oito",nine:"nove",ten:"dez",eleven:"onze",twelve:"doze",thirteen:"treze",fourteen:"catorze",fifteen:"quinze",sixteen:"dezesseis",seventeen:"dezessete",eighteen:"dezoito",nineteen:"dezenove",twenty:"vinte",thirty:"trinta",forty:"quarenta",fifty:"cinquenta",sixty:"sessenta",seventy:"setenta",eighty:"oitenta",ninety:"noventa",monday:"segunda-feira",tuesday:"terça-feira",wednesday:"quarta-feira",thursday:"quinta-feira",friday:"sexta-feira",saturday:"sábado",sunday:"domingo"},
  MONTH=/^(january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|winter|fall|(19|20)\d\d)$/,WEEKDAY=/^(mon|tues|wednes|thurs|fri|satur|sun)days?$/,
  ROOM=/^(kitchen|bathroom|bedroom|room|house|garden|yard|car|box|bag|basket|drawer|fridge|closet|garage|office|city|country|park|pool|bottle|cup|pocket|suitcase|building|elevator|hospital|backyard|bowl|glass|envelope|oven|sink|cage|forest|sky|mirror|picture|photo|hand|hands|mouth)$/,TOPSIDE=/^(table|wall|floor|roof|shelf|desk|stage|ceiling|ground|sidewalk|bench|counter|door|sofa|chair|bed|plate|screen|page|board|island|beach|farm|bike|horse|grass)$/,
  BODY=/^(hand|hands|foot|feet|leg|legs|arm|arms|ankle|head|hair|eye|eyes|nose|mouth|ear|ears|finger|fingers|back|knee|knees|shoulder|shoulders|neck|face|tooth|teeth|wrist|elbow|chest|stomach)$/,OWNERS=/^(my|your|his|her|its|our|their)$/;
const SPOT={under:"embaixo de",behind:"atrás de",over:"por cima de",near:"perto de",before:"antes de",after:"depois de",inside:"dentro de",outside:"fora de",between:"entre",with:"com",without:"sem",from:"de, desde",about:"sobre",against:"contra",beside:"ao lado de",until:"até"};
function whyPrep(a,b,t,j){
  let k=j+1;while(/^(the|a|an|my|your|his|her|its|our|their|this|that|these|those)$/.test(t[k]||""))k++;
  const n=t[k]||"",v=baseOf(t[j-1]||"");
  if(/^(minutes?|hours?|days?|weeks?|months?|years?)$/.test(t[j+2]||"")&&b==="in"&&NUMS.has(n))return "“Daqui a” ou “em” tantos minutos ou dias é *in*:";
  if(b==="at"&&n==="end")return "“No fim de” é *at the end of*:";
  if(b==="for"&&/^(breakfast|lunch|dinner|dessert)$/.test(n))return `O que se come na refeição vai com *for*, sem *the*:`;
  if(b==="by"&&n==="hand")return "“À mão” é *by hand*:";
  if(b==="by"&&(VERB[t[j-1]]?.some(f=>f.t==="pp")||/ed$/.test(t[j-1]||""))&&t.slice(0,j).some(w=>BE.has(w)))return "“Por” quem fez, ou pelo que causou, é *by*:";
  if(b==="from"&&t.slice(0,j).some(w=>/^(hide|steal|escape|protect|borrow|remove|separate|prevent|stop|suffer)$/.test(baseOf(w))))return "Esconder, roubar, proteger “de” alguém é com *from*:";
  if(SPOT[a]&&SPOT[b])return `*${cap(a)}* é “${SPOT[a]}”. “${cap(SPOT[b])}” é *${b}*:`;
  if(b==="to"&&n===t[j+1]&&(VERB[n]?.some(f=>f.t==="base")||n==="be")&&!/^(work|bed|school)$/.test(n))return `Antes de uma ação, “para” é *to*, não *${a}*:`;
  if(b==="after"&&a==="behind")return "*After* é atrás para alcançar. *Behind* é só a posição:";
  if(b==="on"){
    if(WEEKDAY.test(n))return "Dia da semana leva *on*:";
    if(n==="time")return "“Na hora certa” é *on time*:";
    if(n==="top")return "“Em cima de” é *on top of*:";
    if(TOPSIDE.test(n)&&/^(in|at)$/.test(a))return a==="in"?"*On* é na superfície. *In* é dentro:":"*On* é em cima, na superfície:";
    if(/^(mask|coat|hat|shirt|shoes|glasses|jacket|gloves|helmet|sweater|clothes)$/.test(t[j-1]||""))return "O que está vestido no corpo está *on*:";
  }
  if(b==="in"){
    if(MONTH.test(n))return "Mês, estação e ano levam *in*:";
    if(/^(morning|afternoon|evening)$/.test(n))return "Parte do dia leva *in*, menos *at night*:";
    if(ROOM.test(n)&&/^(on|at)$/.test(a))return a==="on"?"*In* é dentro. *On* é em cima:":"*In* é dentro:";
  }
  if(b==="at"){
    if((NUMS.has(n)||/^\d/.test(n)||/^(noon|midnight)$/.test(n))&&/^(in|on|to)$/.test(a))return a==="in"&&/^(back|here|there|ready)$/.test(t[j-1]||"")?`Hora do relógio leva *at*. *In ${n}* é “daqui a ${MEANS[n]||n}”:`:"Hora do relógio leva *at*:";
    if(n==="night")return "Com *night*, é *at*:";
  }
  if(b==="for"&&a==="to"&&!/^(wait|look|pay|ask|care|leave)$/.test(v))return "*For* é para quem, ou para que serve. *To* é na direção de:";
  return "";
}
/* frase que não existe em inglês, mesmo que a unidade treine outra coisa */
function broken(u){
  const only=(w,...k)=>Boolean(VERB[w])&&VERB[w].every(f=>k.includes(f.t));
  for(let i=0;i<u.length;i++){
    if(BE.has(u[i])){const v=u[i+1]==="not"||/ly$/.test(u[i+1]||"")?u[i+2]:u[i+1];if(only(v||"","past")){const pp=Object.keys(VERB).find(w=>VERB[w].some(f=>f.t==="pp"&&f.b===VERB[v][0].b));if(pp)return {p:"passive",msg:`Depois de *${u[i]}* vem a terceira forma: *${pp}*, não *${v}*.`};}}
    if(HAVE.has(u[i])){let k=i+1;while(/^(not|never|always|already|just|ever|i|you|he|she|we|they)$/.test(u[k]||""))k++;const v=u[k]||"";if(only(v,"past")){const pp=Object.keys(VERB).find(w=>VERB[w].some(f=>f.t==="pp"&&f.b===VERB[v][0].b));if(pp)return {p:"perf",msg:`Depois de *${u[i]}* vem a terceira forma: *${pp}*, não *${v}*.`};}}
    if(u[i]==="never"){const k=u.findIndex((w,k)=>k>i&&k<i+5&&/^(nothing|nobody|nowhere|none)$/.test(w));if(k>0)return {p:"neg",msg:`O inglês usa uma negação só. Com *never*, é *${{nothing:"anything",nobody:"anybody",nowhere:"anywhere",none:"any"}[u[k]]}*.`};}
    if(u[i]==="did"&&u[i+1]!=="not"){let k=i+1;while(k<i+4&&(DET.has(u[k])||PRON.has(u[k])))k++;for(const z of [k,k+1])if(only(u[z]||"","past")&&!/^(who|that|which|when|if|and)$/.test(u[z-1]))return {p:"did",msg:`O *did* já mostra o passado, então *${u[z]}* volta a *${VERB[u[z]][0].b}*.`};}
  }
  return null;
}
/* a regra própria da unidade já explica melhor: só sai quando a mensagem dela fala de outra coisa */
const GENERIC=/^(tense|ing|prep|art|be|order|plur|neg|quest|did|perf|s3|pron|poss|comp|modal|to|passive|extra|goingto|therebe|w:.*)$/,ASIDE=/^(A frase existe|Depois de \*(could you|let)\*|Na pergunta, a ordem muda|Diga quem|Não entra \*for\*|Aqui a frase não usa|Faltou a última peça|Aqui vai|“Dito isso”|Faltou uma peça|“Houve” é|Depois de \*(has\* e \*have|Not only)\*)| vai direto, sem /;
function clearer(r,s){const c=r.causes?.[0],x=clearest(r,s);return x!==r&&c&&!GENERIC.test(c.p)&&!ASIDE.test(c.msg)?r:x;}
function clearest(r,s){
  const {u,t,e}=r;if(!u||!e||!t||!r.causes?.length||s.exact)return r;
  const us=" "+u.join(" ")+" ",pt=(s.pt||"").toLowerCase(),one=e.length===1?e[0]:null,ask=/\?/.test(s.en),only=(p,msg)=>({...r,state:"errada",tip:undefined,causes:[{p,own:true,msg:msg.replace(/\*[^*]*\*/g,nice)}]}),part=(j,a,b)=>t.slice(Math.max(0,j-a),j+b+1).join(" "),opts=accepted(s),A=one?.a||"",B=one?.b||"",J=one?.j??0,I=one?.i??0,pv=t[J-1]||"",nx=t[J+1]||"";
  let m;
  const no=broken(u);if(no&&!opts.some(o=>o.k===u.join(" "))&&r.causes.every(c=>/^(A frase existe|Aqui a frase não usa|Na pergunta, a ordem muda)/.test(c.msg)||no.p==="passive"&&/^Faltou o verbo|^O tempo do verbo/.test(c.msg)))return only(no.p,no.msg);
  if((m=us.match(/ (i|he|she|we|they|you) (not )?going to /))&&!new RegExp(` (am|is|are|was|were) ${m[1]} `).test(us))return only("goingto",`Falta o *${{i:"am",he:"is",she:"is"}[m[1]]||"are"}* antes de *going*: *${m[1]} ${{i:"am",he:"is",she:"is"}[m[1]]||"are"} ${m[2]||""}going to*.`);
  const msg0=r.causes[0].msg;
  // faltou o verbo da frase (we dinner → we have dinner): a frase nem usa "to be"
  if(/^Confira o verbo \*to be\*/.test(msg0)&&!t.some(w=>BE.has(w))&&!u.some(w=>BE.has(w))){const j=t.findIndex((w,k)=>k>0&&k<t.length-1&&VERB[w]&&!u.includes(w)&&u.some((x,i)=>x===t[k-1]&&u[i+1]===t[k+1]));
    if(j>0)return only("order",`Faltou o verbo *${t[j]}*: *${t.slice(j-1,j+2).join(" ")}*.`);}
  if((m=us.match(/ your (a|an|not|the|\w+ing) /))&&/ you are /.test(" "+t.join(" ")+" ")&&!u.some((w,i)=>w==="you"&&BE.has(u[i+1])))return only("be",`*Your* é “seu”. “Você é” ou “você está” é *you’re*, a forma curta de *you are*.`);
  if((m=us.match(/^ (how much|what|how many) (costs?) (the|a|an|my|your|this|that|these|those|his|her) (\w+) /))&&ask)return only("quest",`A pergunta precisa de *does* ou *do*, e *cost* vai para o fim: *how much ${/^(these|those)$/.test(m[3])||/[^s]s$/.test(m[4])?"do":"does"} ${m[3]} ${m[4]} cost?*`);
  if(/ how many (?:\w+ ){1,4}costs? /.test(us)&&t.includes("much"))return only("w:much","Preço se pergunta com *how much*, mesmo de várias coisas. *How many* conta quantas são.");
  if((m=us.match(/ (has|have|had) (the )?(blame|guilt|fault) /))&&/ to blame /.test(" "+t.join(" ")+" "))return only("w:blame",`“Ter culpa” é *be to blame*, com *is*, *are* ou *was*, e não com *${m[1]}*.`);
  if((m=us.match(/ in the (breakfast|lunch|dinner) /))&&t.some((w,k)=>w==="for"&&t[k+1]===m[1]))return only("prep",`O que se come na refeição vai com *for*, sem *the*: *for ${m[1]}*.`);
  if((m=us.match(/ remember to (\w+) /))&&t.some((w,k)=>w==="remember"&&/ing$/.test(t[k+1]||"")))return only(r.causes[0].p,`Lembrar do que já fez é *remember* com *-ing*: *remember ${t[t.indexOf("remember")+1]}*. Com *to*, é lembrar de fazer.`);
  if(/ today (at )?night /.test(us)&&opts.some(o=>o.t.includes("tonight"))&&!t.includes("tonight"))return {...r,right:opts.find(o=>o.t.includes("tonight")).p};
  if(/ have being /.test(us))return only("be","Depois de *have*, a forma de *be* é *been*, não *being*.");
  if(/^ (have|has) /.test(us)&&/(^|[^\p{L}])(tem|há)([^\p{L}]|$)/iu.test(pt)&&/^there (is|are)$/.test(t.slice(0,2).join(" "))&&/there was/.test(msg0))return only("be",`Para dizer que existe, “tem” é *there ${t[1]}*. *Have* é ter.`);
  if(/ (say|says|said|saying|speak|speaking|talk|talking) (the )?truth /.test(us)&&t.includes("truth"))return only("w:tell","“Dizer a verdade” é *tell the truth*.");
  if((m=us.match(/ (?:am|is|are|was|were) (an?) (\w+) $/))&&(DESCRIBE.has(m[2])||ISADJ.test(m[2])||m[2]==="single")&&t[t.length-1]===m[2]&&!ART.has(t[t.length-2]))return only("art",`*${cap(m[2])}* diz como a pessoa ou a coisa é, e aí vai sem *${m[1]}*.`);
  if((m=us.match(/ (will|would|can|could|should|must|may|might) (can|will|must|should|could) /)))return only("modal",/^(can|could)$/.test(m[2])?`*${cap(m[1])}* e *${m[2]}* não andam juntos. Fique com um só, ou use *${m[1]} be able to*.`:`*${cap(m[1])}* e *${m[2]}* não andam juntos. Fique com um só.`);
  if((m=us.match(/ (do|does|did) not to (\w+) /))||(m=us.match(/^ (to) (?:not )?(\w+) /))&&!ask&&t[0]===m[2]&&VERB[m[2]])return only("did",m[1]==="to"?`Ordem e pedido começam com a ação, sem *to*: *${t.slice(0,3).join(" ")}*.`:`Depois de *${m[1]} not*, a ação vem sem *to*: *${m[1]} not ${m[2]}*.`);
  {const j=t.findIndex((w,k)=>MODAL.has(w)&&!HAVE.has(t[k+1])&&t[k+2]!=="have"),k=j<0?-1:u.indexOf(t[j]),a=u[k+1]==="not"?u[k+2]:u[k+1],b=t[j+1]==="not"?t[j+2]:t[j+1];
    if(k>=0&&a!==b&&VERB[b]?.some(f=>f.t==="base")&&(VERB[a]?.some(f=>/past|pp/.test(f.t)&&f.b===b)&&!VERB[a].some(f=>f.t==="base")||a===b+"ed"||a===b+"d"))return only("modal",`Depois de *${t[j]}* a ação vem na forma simples: *${t[j]} ${t[j+1]==="not"?"not ":""}${b}*.`);}
  if((m=us.match(/^ not only (\w+) (is|was|are|were|can|will|has|have) /))&&t[0]==="not"&&t[2]===m[2])return only(r.causes[0].p,`Depois de *Not only* no começo, a frase fica com ordem de pergunta: *not only ${m[2]} ${m[1]}*.`);
  if(BE.has(u[0])&&!ask&&!BE.has(t[0])&&/a ordem é/.test(msg0)&&t.findIndex(w=>w===u[0])>0&&[...u].sort().join()===[...(opts.find(o=>o.t.length===u.length&&[...o.t].sort().join()===[...u].sort().join())?.t||[])].sort().join())return only("order",`Em inglês a frase começa por quem ou pelo que se fala, e só depois vem *${u[0]}*.`);
  if(/ by the heart /.test(us))return only(r.causes[0].p,"“De cor” é *by heart*, sem *the*.");
  if(r.causes.length>1&&/^A ação já terminou/.test(msg0)&&/^O passado de /.test(r.causes[1].msg))return {...r,causes:[{...r.causes[1],own:true,msg:`*${cap(e.find(x=>x.k==="sub")?.a||"")}* não existe. ${r.causes[1].msg}`}]};
  if((m=us.match(/ (an? so|so an?) (\w+) (\w+) /))&&t.includes("such"))return only("w:such",`“Um… tão…” é com *such*, e o *a* vem depois dele: *such ${/^[aeiou]/.test(m[2])?"an":"a"} ${m[2]} ${m[3]}*.`);
  if((m=us.match(/ (in|to|at|on) abroad /))&&t.includes("abroad"))return only("prep",`*Abroad* já é “no exterior”: vai sozinho, sem *${m[1]}*.`);
  if((m=us.match(/ (?:do|does|did) not can /)))return only("neg","*Can* nega sozinho, sem *do*: *cannot*.");
  if(/ (do|does|did) not never /.test(us)&&t.includes("never"))return only("neg","*Never* já nega sozinho. Tire o *don’t*, *doesn’t* ou *didn’t* inteiro.");
  if((m=us.match(/ time (of|to) (me|you|him|her|us|them) to (\w+) /)))return only("prep",`“Hora de alguém fazer” é com *for*: *time for ${m[2]} to ${m[3]}*.`);
  if((m=us.match(/ (?:in |on |at )?(?:the )?(class|week|month|year|time|night|weekend) (next|last) /))&&t.some((w,i)=>w===m[2]&&t[i+1]===m[1]))return only("order",`*${cap(m[2])}* vem antes, sem *in* nem *the*: *${m[2]} ${m[1]}*.`);
  if(/ all the world /.test(us)&&t.some(w=>/^every(one|body)$/.test(w)))return only("w:everyone","“Todo mundo”, as pessoas, é *everyone* ou *everybody*.");
  if(/ (have|has) /.test(us)&&r.causes.length>1&&r.causes[0].p!=="therebe"){const c=r.causes.find(c=>/^Para dizer que algo existe/.test(c.msg));if(c)return {...r,causes:[{...c,own:true,msg:"Para dizer que algo existe, comece com *there is*, *there are* ou *there was*. *Have* é ter."}]};}
  if((m=us.match(/ (do|does|did) not (a|an|the) /))&&r.causes.some(c=>/^O \*not\* vem/.test(c.msg))){const b=t.find(w=>BE.has(w));if(b)return only("be",`Aqui a ação é ser, então é *${b} not*, sem *${m[1]}*.`);}
  if((m=us.match(/ (have|has) (\w+) /))&&one===null&&e.length===2&&e.some(x=>x.k==="extra"&&x.a===m[1])){const y=e.find(x=>x.k==="sub"&&x.a===m[2]&&VERB[x.b]?.some(f=>f.t==="pp"));if(y&&VERB[y.a]?.every(f=>f.t==="base"))return only("perf",`Depois de *${m[1]}* a ação muda de forma: *${m[1]} ${y.b}*. Aqui também serve só *${y.b}*.`);}
  {const y=e.find(x=>x.k==="sub"&&/ing$/.test(x.a)&&VERB[x.a]&&!BE.has(u[x.i-1]||"")&&u[x.i-1]!=="not");
    if(y&&e.length<=2&&r.causes[0].msg.startsWith("Aqui o verbo não vai com")){const o=opts.find(o=>o.t.some((w,k)=>w===y.a&&/^(am|is|are|was|were)$/.test(o.t[k-1]||"")));if(o){const b=o.t[o.t.indexOf(y.a)-1];return {...only("ing",`O *-ing* precisa do verbo *to be* antes: *${b} ${y.a}*.`),right:o.p};}}}
  if(one){
    if(one.k==="extra"){
      if(A==="to"&&/^(me|you|him|her|us|them)$/.test(t[J]||"")&&!(t[J]==="her"&&nx&&!PREP.has(nx)&&!/^(not|a|the|that|to|yesterday|today)$/.test(nx))&&VERB[pv]&&!/^(listen|talk|speak|go|belong|happen)$/.test(baseOf(pv)))return only("prep",`Com a pessoa logo depois, *${baseOf(pv)}* não leva *to*: *${part(J,1,0)}*.`);
      if(A==="it"&&/^(what|who)$/.test(t[0])&&I===1)return only("pron",`*${cap(t[0])}* já é quem faz a ação. Tire o *it*: *${part(1,1,0)}*.`);
      if(A==="the"&&/^(english|portuguese|spanish|french|german|italian|japanese|chinese)$/.test(t[J]||""))return only("art",`Nome de língua vai sem *the*: *${cap(t[J])}*.`);
      if(ART.has(A)&&OWNERS.test(t[J]||""))return only("art",`*${cap(t[J])}* já ocupa o lugar do *${A}*. Os dois não andam juntos: *${part(J,0,1)}*.`);
      if(A==="for"&&baseOf(pv)==="ask")return only("prep","*Ask for* é “pedir”. “Perguntar” é só *ask*.");
      if(PREP.has(A)&&/ vai direto, sem /.test(r.causes[0].msg))return only(r.causes[0].p,`*${cap(baseOf(pv))}* vai direto, sem *${A}*: *${part(J,1,1)}*.`);
      if(A==="to"&&/^Depois de \*let\*/.test(r.causes[0].msg)){const v=t.slice(0,J).reverse().find(w=>/^(let|lets|make|makes|made)$/.test(w));if(v)return only(r.causes[0].p,`Depois de *${v}* e da pessoa, a ação vem sem *to*: *${part(J,2,0)}*.`);}
      if(A==="of"&&baseOf(pv)==="remember")return only("prep",`*Remember* não leva *of*: *${part(J,1,1)}*.`);
    }
    if(one.k==="miss"){
      if(B==="it"&&/^(how|what|where|when)$/.test(t[J-2]||t[J-1]||""))return only("pron",`Faltou o *it*: *${part(J,2,1)}*. O inglês sempre diz quem é ou custa.`.replace("quem é ou custa","de que se fala"));
      if(/^an?$/.test(B)&&/^(am|is|are|was|were|not)$/.test(pv)&&!/(^| )uma? /.test(pt)&&/^Falta \*|^Faltou o artigo/.test(r.causes[0].msg)&&!DESCRIBE.has(nx))return only("art",`O português diz sem artigo, mas o inglês pede *${B}*: *${B} ${nx}*.`);
    }
    if(one.k==="sub"){
      const msg=r.causes[0].msg;
      if(AUX.has(A)&&BE.has(B)&&/^(O tempo já está marcado|Aqui vai)/.test(msg)){const g=t.slice(J+1).find(w=>VERB[w]?.some(f=>f.t==="ing"||f.t==="pp"&&!VERB[w].some(z=>z.t==="base")));return only("be",g?`Com *${g}*, a ajuda é *${B}*, não *${A}*.`:`*${cap(A)}* ajuda uma ação na forma simples. Aqui é *${B}*: *${part(J,0,2)}*.`);}
      if(/s$/.test(A)&&A===B+"s"&&VERB[B]?.some(f=>f.t==="past")&&/^Quem faz a ação está no plural/.test(msg)&&u.some((w,i)=>i!==I&&VERB[w]?.some(f=>f.t==="past")))return only("tense",`Já passou, como a outra ação: *${B}*, sem *-s*.`);
      if(A==="marry"&&B==="married")return only("w:married","“Casado” e “casada” é *married*. *Marry* é a ação de casar.");
      if(B==="missing"&&/^(missed|lost|miss)$/.test(A))return only("w:missing","“Sumido” é *missing*. *Missed* é a falta que alguém sentiu.");
      if(BE.has(A)&&/^(have|has)$/.test(B)&&/(^| )(tem|têm|tenho|temos) /.test(pt)&&!VERB[nx]?.some(f=>f.t==="pp"))return only("w:have",`“Ter” alguma coisa é *${B}*. *${cap(A)}* é “ser” ou “estar”.`);
      if(/^(is|are|am)$/.test(A)&&/^(was|were)$/.test(B)&&/^O tempo aqui/.test(msg))return only("tense",`Já passou, então é *${B}*. *${cap(A)}* é de agora.`);
      if(/^(was|were)$/.test(A)&&/^(is|are|am)$/.test(B)&&/^O tempo aqui/.test(msg))return only("tense",`É de agora, então é *${B}*. *${cap(A)}* é do passado.`);
      if(J===0&&!ask&&VERB[B]?.some(f=>f.t==="base")&&VERB[A]&&baseOf(A)===B)return only("tense",`Ordem e pedido usam a forma simples: *${B}*.`);
      if(/ing$/.test(B)&&VERB[B]&&baseOf(A)===baseOf(B)&&J===1&&BE.has(t[0])&&ask&&/^(a|an|the|your|my)$/.test(nx))return only("ing",`Aqui a ação é o assunto da pergunta, e aí ela vai com *-ing*: *${t[0]} ${B} ${nx}*…`);
      if(/ing$/.test(B)&&u[I-1]==="to"&&/\w+ndo\b/.test(pt))return only("ing",`*To ${A}* diz o objetivo, “para…”. O que acontece ao mesmo tempo é *${B}*.`);
      if(/ed$/.test(B)&&(B===A+"d"||B===A+"ed")&&BE.has(pv)&&/^(A ação já terminou|Quem conta depois)/.test(msg))return only("passive",`Depois de *${pv}*, para dizer como está ou ficou, é *${B}*. *${cap(A)}* é a ação.`);
      if(/^Confira o verbo \*to be\*/.test(msg)&&(VERB[B]?.some(f=>f.t==="past")&&baseOf(A)===baseOf(B)||B===A+"ed"||B===A+"d"))return only("tense",`Já passou, então *${A}* vira *${B}*.`);
      if(/^Confira a preposição/.test(msg)&&PREP.has(A)&&VERB[pv])return only("prep",`*${cap(baseOf(pv))}* não leva *${A}* aqui: *${part(J,1,1)}*.`);
      if(/^(scissors|pants|glasses|jeans|shorts|pajamas|sunglasses|clothes|stairs)$/.test(B)&&A===B.slice(0,-1))return only(/^w:/.test(r.causes[0].p)?r.causes[0].p:"plur",`*${cap(B)}* sempre leva *-s*, mesmo quando é uma coisa só.`);
      if((A===B+"s"||A===B.replace(/y$/,"ies"))&&/^(happy|busy|easy|dirty|empty|heavy|hungry|angry|lazy|pretty|together|here|there|very|too|also|alone|again|well|away)$/.test(B))return only("plur",/^(together|here|there|very|too|also|again|well|away)$/.test(B)?`*${cap(B)}* nunca muda nem leva *-s*, mesmo falando de várias pessoas.`:`*${cap(B)}* diz como a pessoa ou a coisa é, e isso não vai para o plural em inglês.`);
      if(B==="is"&&/^(everything|everyone|everybody|nobody|nothing|somebody|someone|something)$/.test(pv))return only("be",`*${cap(pv)}* vale por um em inglês: *${pv} is*.`);
      if(/^O passado de|não segue a regra do/.test(msg)&&u.slice(0,I).includes("did")&&VERB[B]?.some(f=>f.t==="base"))return only("did",`O *did* já mostra o passado, então a ação volta à forma simples: *${B}*.`);
      if(/^Confira singular e plural/.test(msg)&&A!==B&&A[0]===B[0])return only("plur",`O plural aqui é diferente: *${B}*, não *${A}*.`);
      if((A===B+"s"||A===B+"es")&&/^(Aqui é um só|A palavra que diz como)/.test(msg)){
        if(A==="news")return only("plur","“Novo” é *new*, sem *-s*. *News* é “notícia”.");
        if(pv==="the"&&/^(poor|rich|homeless|elderly|unemployed|blind|deaf)$/.test(B))return only("plur",`*The ${B}* já quer dizer todas as pessoas assim. Não leva *-s*.`);
        if(ISADJ.test(B)||DESCRIBE.has(B)||/^(are|were|as|so|very|too)$/.test(pv))return only("plur",`*${cap(B)}* diz como a pessoa ou a coisa é, e isso não vai para o plural em inglês. Tire o *-s*.`);
        if(/s$/.test(nx)&&!VERB[nx]&&!PREP.has(nx))return only("plur",`A palavra que descreve outra fica sem *-s*: *${B} ${nx}*.`);
      }
      if((A===B+"s"||A===B+"es")&&/não se cont/.test(msg))return only("plur",`*${cap(B)}* não se conta em inglês: fica sem *-s*.`);
      if(/^(worst|best)$/.test(A)&&/^(worse|better)$/.test(B))return only("comp",`“${B==="worse"?"Pior":"Melhor"} do que” é *${B} than*. *${cap(A)}* é “o ${B==="worse"?"pior":"melhor"} de todos”.`);
      if(A==="house"&&B==="home"&&pv==="at")return only("w:home","“Em casa” é a expressão *at home*. *House* é a construção.");
      if(A==="was"&&B==="did"&&/\b(fui|foi|fomos|foram)\b/.test(pt))return only("did","“Fui” e “foi”, do verbo ir, respondem com *did*. *Was* é de “ser” ou “estar”.");
      if(/^(neither|so)$/.test(pv)&&(AUX.has(B)||BE.has(B)||MODAL.has(B)||HAVE.has(B)))return only(r.causes[0].p,`Depois de *${pv}* se repete a ajuda da primeira parte: *${pv} ${B}*.`);
      if(ART.has(A)&&OWNERS.test(B)&&/^Antes de um nome/.test(msg))return only("poss",BODY.test(nx)?`Parte do corpo leva o dono em inglês: *${B} ${nx}*, e não *the ${nx}*.`:`Aqui o inglês diz de quem é: *${B} ${nx}*.`);
      if(/^(are|were)$/.test(A)&&/^(is|was)$/.test(B)&&/^Aqui se fala de um só/.test(msg)&&(m=(" "+t.join(" ")+" ").match(/ (?:is|was) (?:not )?(?:enough|much|some|any|no|little) (\w+) /)))return only("be",`*${cap(m[1])}* não se conta em inglês, então vale por um: *${B}*.`);
      if(m=/^Faltou a última peça: \*([\w ]+?) \*\*(\w+)/.exec(msg))if(PREP.has(A))return only(r.causes[0].p,`A última peça é outra: *${m[1]} **${m[2]}***, e não *${A}*.`);
      if(/^Aqui não é \*/.test(msg)&&MEANS[A]&&MEANS[B])return only(r.causes.find(c=>c.p==="relwhat")?.p||r.causes[0].p,`*${cap(A)}* é “${MEANS[A]}”. “${cap(MEANS[B])}” é *${B}*.`);
      if(/e a frase não fala disso\.$/.test(msg))return only(r.causes[0].p,msg.replace(/e a frase não fala disso\.$/,`e a frase não fala disso. Aqui é *${B}*.`));
      if(/^Depois de \*could you\*|^Na pergunta, a ordem muda/.test(msg)){const f=FRIEND[baseOf(A)+"|"+baseOf(B)],g=meansOf(A),h=meansOf(B);if(f)return only("w:"+wordKey(B,s),f);if(g&&h&&g.pt!==h.pt)return only("w:"+wordKey(B,s),`*${cap(A)}* é “${g.pt}”. Aqui é *${B}*, “${h.pt}”.`);}
      if(PREP.has(B)&&PREP.has(A)&&/^Aqui a (preposição|palavrinha) é/.test(msg)){const why=whyPrep(A,B,t,J);if(why)return only(r.causes[0].p,`${why} *${B==="on"&&!nx?part(J,1,0):/ \*(on time|on top of)\*:$/.test(why)?part(J,1,B==="on"&&nx==="top"?3:1):part(J,B==="to"&&VERB[nx]?1:0,OWNERS.test(nx)||DET.has(nx)?2:1)}*.`);}
    }
  }
  {const x=e.find(y=>y.k==="extra"&&y.a==="to"),y=e.find(z=>z.k==="sub"&&/ing$/.test(z.b)&&baseOf(z.a)===baseOf(z.b));
    if(e.length===2&&x&&y&&y.i===x.i+1&&/\w+ndo\b/.test(pt))return only("ing",`*To ${y.a}* diz o objetivo, “para…”. O que acontece ao mesmo tempo é *${y.b}*.`);}
  // a mesma palavra em outro lugar
  if(/^(As palavras estão certas, mas a ordem é|A ordem certa é) /.test(r.causes[0].msg)&&r.causes.length===1){
    const x=e.find(y=>y.k==="extra"),y=e.find(z=>z.k==="miss"&&z.b===x?.a),w=x?.a;
    if(y&&/^(never|always|often|usually|sometimes|rarely)$/.test(w)&&VERB[t[y.j+1]])return only("order",`*${cap(w)}* vem antes da ação: *${part(y.j,1,1)}*.`);
    for(let i=1;i<u.length;i++){const k=t.findIndex((z,k)=>z===u[i]&&t[k+1]===u[i-1]);if(k>=0&&e.length===2&&!PREP.has(u[i])&&!PREP.has(u[i-1])&&!/ly$/.test(u[i])&&!VERB[u[i-1]]&&(ISADJ.test(u[i])||DESCRIBE.has(u[i])||DET.has(u[i-2]||"")))return only("order",ISADJ.test(u[i])||DESCRIBE.has(u[i])||/(ed|ful|ous|ive|al|ic|able|less|est|er)$/.test(u[i])?`Como a coisa é vem antes dela: *${u[i]} ${u[i-1]}*.`:`Com duas coisas juntas, a principal vem por último: *${u[i]} ${u[i-1]}*.`);}
  }
  if(/\*that said\*/i.test(r.causes[0].msg.replace(/\*+/g,"*"))){const o=opts.find(o=>/^that said/.test(o.k));if(o)return {...r,right:o.p};}
  return r;
}

/* ---------- 5. O que cada frase treina ---------- */
const TELL=/ (said|told \w+|asked|admitted|denied|replied|answered|warned \w+|explained|announced) /;
function features(s){
  const f=new Set(),p=s.en,t=tokens(expand(p)[0]),ts=" "+t.join(" ")+" ",q=/\?$/.test(p);
  if(/\{(who|that|which)\|(that|which|who)/.test(p)||/\{(who|that|which) (is|was|are|were)\|/.test(p)){["relwhat","reldouble","relwho"].forEach(x=>f.add(x));if(/\{(who|that|which)\|(that|which|who)\}/.test(p))f.add("relmiss");}
  if(/where (I|we|she|he|they|there)/.test(p)&&!/show me/.test(p))f.add("relwhere");
  if(/\b(building|apartment|house) \{that\|which\} (has|is|belongs)/.test(p))f.add("relwhere");
  if(t.some(w=>MODAL.has(w)&&w!=="will"&&w!=="would"))f.add("modal");
  if(t.includes("did"))f.add("did");
  if(t.some((w,i)=>HAVE.has(w)&&t.slice(i+1,i+5).some(x=>VERB[x]?.some(k=>k.t==="pp"))&&/ (yet|since|ever|long|never|just|already|for) /.test(ts)))f.add("perf");
  if(f.has("perf")&&/ (ever|never) /.test(ts))f.add("perfever");
  if(f.has("perf")&&/ (for|since|how long) /.test(ts))f.add("perfnow");
  if(/ (since|ago) | for (a|an|two|three|four|five|six|ten|twenty|thirty|many|weeks|hours|years|months) /.test(ts))f.add("forsince");
  if(/ (have|has) (\w+ ){0,3}(been to|gone (to|home|out)) /.test(ts))f.add("beengone");
  if(t.some((w,i)=>BE.has(w)&&t.slice(i+1,i+4).some(x=>VERB[x]?.some(k=>k.t==="ing"))))f.add("ing");
  if(t.some((w,i)=>/^(does|has)$/.test(w)||VERB[w]?.some(k=>k.t==="s")&&!DET.has(t[i-1])))f.add("s3");
  if(t.some(w=>VERB[w]?.some(k=>k.t==="past")&&!BE.has(w)&&!/^(read|cost|fit)$/.test(w)))f.add("tense");
  if(t.some(w=>BE.has(w)))f.add("be");
  if(t.some((w,i)=>/^(was|were)$/.test(w)&&t.slice(i+1,i+5).some(x=>VERB[x]?.some(k=>k.t==="ing"))))f.add("cont");
  if(/\{?\b(when|while)\b/i.test(p)&&f.has("cont"))f.add("whenw");
  if(t.some((w,i)=>/^(knew|wanted|needed)$/.test(w)||/^(know|want|need)$/.test(w)&&t.slice(Math.max(0,i-4),i).includes("did")))f.add("state");
  if(/ should (not )?(\w+ )?have \w+/.test(ts))f.add("shouldhave");
  if(/ (have|has|had) (got )?a (headache|fever|cough) /.test(ts))f.add("ache");
  if(/ used to /.test(ts))f.add("usedto");
  if(/ did (not )?(\w+ ){0,3}use to /.test(ts))f.add("didused");
  if(/ there (did not |never )?used? to be | did there use to be /.test(ts))f.add("therebe");
  if(t.includes("will"))f.add(/ (if|when) /.test(ts)?"cond1":"willnow");
  if(/ (if|when) \w+/.test(ts)&&t.includes("will"))f.add("ifwhen");
  if(/ (am|is|are) (\w+ ){0,2}going to /.test(ts)&&t.some((w,i)=>w==="to"&&t[i-1]==="going"&&VERB[t[i+1]])||/plano|combinado/.test(s.nota||"")&&f.has("ing"))f.add("goingto");
  if(t.includes("than"))f.add("comp");
  if(/ the (best|worst|most \w+|(?!guest|rest|forest|test|west)\w+est) /.test(ts))f.add("superl");
  if(/ as \w+ (\w+ )?as /.test(ts))f.add("asas");
  if(/ (am|is|are|was|were) (not )?\w+ /.test(ts)&&t.some((w,j)=>PPS(w)&&/^(am|is|are|was|were|not)$/.test(t[j-1]||"")))f.add(t.includes("born")?"bornbe":"passive");
  if(/ (was|were) \w+ born | born /.test(ts))f.add("bornbe");
  if(/ (do|does|did) not (have|need) to | must not | not allowed to /.test(ts)||/é proibido/.test(s.nota||""))f.add("mustnt");
  if(/certeza|impossível/.test(s.nota||"")&&/ (must|can) /.test(ts)||/ (might|may) /.test(ts))f.add("mustbe");
  if(+s.unit>15||/^r-(whose|whichcomma|prepend)/.test(s.id)){if(t.includes("whose"))f.add("whose");if(/, which /.test(p))f.add("whichcomma");
    if(/ (the|this|that) (\w+ ){1,8}(i|you|he|she|we|they) (\w+ ){1,5}(to|with|about|in|on|for|from) (is|was|were|are) /.test(ts)||/^ (this|what|which) (is|are) (the|this) (\w+ ){3,9}(to|with|about|in|on|for|from) $/.test(ts))f.add("prepend");}
  if(+s.unit>16||/^r-(gerund|infin|ingprep)/.test(s.id))for(let i=0;i<t.length-1;i++){const b=baseOf(t[i]),I=w=>VERB[w]?.some(f=>f.t==="ing");
    if(VERB[t[i]]&&(GERV.has(b)||b==="hate"||b==="prefer")&&(I(t[i+1])||b==="keep"&&t[i+1]==="on"||b==="spend"&&I(t[i+3]))||!i&&I(t[0]))f.add("gerund");
    if(VERB[t[i]]&&INFV.has(b)&&t[i+1]==="to"&&VERB[t[i+2]])f.add("infin");
    if(INGP.has(t[i])&&I(t[i+1]))f.add("ingprep");}
  if(+s.unit>17||/^r-phr/.test(s.id)){const X=words(s.model||"");for(let i=0;i<X.length;i++)if(VERB[X[i]]){const v=baseOf(X[i]);for(let j=i+1;j<Math.min(X.length,i+6);j++)if(PHR[v+" "+X[j]]){f.add(STUCK.test(v+" "+X[j])&&/^(look after|look for|get off|run out)$/.test(v+" "+X[j])?"phrkeep":j===i+2&&/^(it|me|him|her|us|them|you)$/.test(X[i+1])?"phrorder":"phrasal");break;}}}
  if(+s.unit>18||/^r-(indirect|indif|couldyou)/.test(s.id)){const L=" (do you know|could you tell me|tell me|do not know|does not know|did not tell me|i wonder|no idea of|no idea|remember|forgot|show me|to know|not sure|nobody knows|noone knows|knew) ";
    if(new RegExp(L+"(if|whether) ").test(ts))f.add("indif");else if(new RegExp(L+"(where|what|who|why|how|which|when|whose) (?!to )").test(ts))f.add("indirect");
    if(/ could you (?!tell me)/.test(ts)||/ would (you mind|like to) /.test(ts))f.add("couldyou");}
  if(unitNo(s)>22){const x=" "+tokens(s.model||"").join(" ")+" ";for(const [p,re,u] of MORE.find)if(u<=unitNo(s)&&re.test(x))f.add(p);}
  if(+s.unit>21||/^r-(wish|wishhad|havedone)/.test(s.id)){const x=" "+words(s.model||"").join(" ")+" ",W=x.match(/ wish(?:es)? .* had (?:not )?(\w+) /);if(/ wish(es)? /.test(x))f.add(W&&VERB[W[1]]?.some(v=>v.t==="pp")?"wishhad":"wish");if(doneModel({k:x.trim()}))f.add("havedone");}
  if(+s.unit>20||/^r-(although|however|sothat)/.test(s.id)){const x=" "+words(s.model||"").join(" ")+" ";if(/ although /.test(x))f.add("although");if(/ however /.test(x))f.add("however");if(/ so (that )?(i|you|he|she|it|we|they|people|the \w+|her \w+) (can|could|would|will|do|does|did|gets|stays) /.test(x))f.add("sothat");}
  if(+s.unit>19||/^r-(muchmany|fewlittle|tooenough)/.test(s.id)){const x=" "+words(s.model||"").join(" ")+" ";
    if(/ (how|not|too|so|do|have|there) (.* )?(much|many) /.test(x)||/ many people /.test(x))f.add("muchmany");if(/ (few|little) /.test(x))f.add("fewlittle");if(/ (too (?!to )\w+|enough) /.test(x))f.add("tooenough");}
  if(!q&&TELL.test(ts)&&/^(1[5-9]|2\d)/.test(s.unit||/^r-(reported|askedif)/.test(s.id)&&"15"||"")){if(/ (asked|explained) (\w+ )?(if|whether|what|where|when|why|who|how) /.test(ts)){f.delete("iff");f.add("askedif");f.add("reported");}else if(/ (said|told \w+|admitted|denied|replied|warned \w+|announced) (that |not to |to |\w+ (was|were|had|did|would|could|\w+ed) )/.test(ts))f.add("reported");}
  if(/ (have|has) .*\bbeen \w+ing /.test(ts)){for(const x of ["perf","perfever","cont","perfnow"])f.delete(x);f.add("perfcont");}
  else if(/ (have|has) /.test(ts)&&(/ (known|had|wanted|liked|loved) .*(for|since) | have always wanted /.test(ts)||/ (how many|two|three|four|five|six|ten|times) /.test(ts)&&t.some((w,j)=>/^(have|has)$/.test(w)&&[1,2,3,4].some(k=>VERB[t[j+k]]?.some(f=>f.t==="pp")))))f.add("perfcount");
  if(!t.includes("if")&&t.some((w,j)=>w==="had"&&t[j+1]!=="to"&&[1,2,3,4,5].some(k=>VERB[t[j+k]]?.some(f=>f.t==="pp")||t[j+k]==="been"))){f.delete("perf");f.delete("perfever");f.delete("perfnow");f.add("pastperf");if(/ (when|because|before|after|realized|saw|that|so|told|where) /.test(ts))f.add("hadwhen");}
  if(/ (have|has|had) to /.test(ts))f.add("haveto");
  if(t.includes("if"))f.add("iff");
  if(/ (would|could) /.test(ts)&&t.includes("if"))f.add("cond2");
  if(/ if (\w+ ){1,3}(were|was) /.test(ts)&&/ (would|could) /.test(ts))f.add("ifwere");
  if(q)f.add("quest");
  if(t.some(w=>/^(not|nobody|never|none|nothing)$/.test(w)))f.add("neg");
  if(t.some(w=>/'s$/.test(w)||POSS.has(w)))f.add("poss");
  if(t.some(w=>/^(a|an|the)$/.test(w)))f.add("art");
  if(t.some(w=>PREP.has(w)&&w!=="to")||/ belongs? to /.test(ts))f.add("prep");
  if(t.some((w,i)=>w==="to"&&VERB[t[i+1]]?.some(k=>k.t==="base")))f.add("to");
  return [...f];
}

/* A memória do tutor (evidência, foco e revisão) fica em english-coach.js. */
root.EnglishTutor={learn,ruled:text=>ruled(" "+tokens(text).join(" ")+" ","",[],999),where:p=>MORE.find.find(x=>x[0]===p)?.[1],DAY,STEPS,tokens,expand,analyze,features,setup,heard,natural,form,cap,baseOf,close,known:w=>KNOWN.has(w)||Boolean(VERB[w]),odd,flaw,common,alike,kinds:w=>VERB[w]||[],roots};
if(typeof module!=="undefined")module.exports=root.EnglishTutor;
})(typeof window!=="undefined"?window:globalThis);
