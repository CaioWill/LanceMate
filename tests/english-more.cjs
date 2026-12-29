// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Palavras mais usadas: nomes sem repetir, a palavra em toda resposta aceita, e o corretor aceita o gabarito inteiro,
// tanto com uma unidade só aberta quanto com o curso todo (o corretor aprende regras com cada unidade que abre).
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const Gloss=require(path.join(raw,"english-gloss.js"));
globalThis.EnglishMoreSets=new Function(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8")+";return EnglishMoreSets;")();
const M=require("../app/core/english-more.js"),SETS=globalThis.EnglishMoreSets;
const files=fs.readdirSync(raw).filter(f=>/^english-more-\d+\.js$/.test(f));
assert.equal(files.length,SETS.length,"um arquivo para cada conjunto do índice");
SETS.forEach((_,i)=>new Function("EnglishMore",fs.readFileSync(path.join(raw,`english-more-${i+1}.js`),"utf8"))(M));
const words=M.words(),S=M.sentences(),bare=s=>s.toLowerCase();
assert.equal(words.length,3550);SETS.forEach(([n],i)=>assert.equal(M.add("m"+(i+1)).words.length,n));
assert.equal(new Set(words.map(w=>w.en)).size,words.length,"palavra repetida entre os conjuntos");
/* os do dia a dia têm título, e vêm no fim da numeração para não mudar o nome de nenhum cartão guardado */
assert.deepEqual(SETS.map((x,i)=>x[2]&&i+1).filter(Boolean),Array.from({length:102},(_,i)=>i+41));
{const titles=SETS.map(x=>x[2]).filter(Boolean),units=new Set([...fs.readFileSync(path.join(raw,"english-index.js"),"utf8").matchAll(/"?title"?:"([^"]+)"/g)].map(m=>m[1]));
 assert(units.size>=50,"nomes das unidades não lidos");assert.equal(new Set(titles).size,titles.length,"tema com nome repetido");assert.deepEqual(titles.filter(t=>units.has(t)),[],"tema com o nome de uma unidade");}
/* todo conjunto pertence a uma unidade que existe, e toda unidade tem o seu: nenhuma palavra fica fora do alcance do tutor */
{const own=SETS.map(x=>x[3]),all=[...Array.from({length:12},(_,i)=>"c"+(i+1)),...Array.from({length:46},(_,i)=>String(i+1))];assert(own.every(u=>all.includes(u)),"unidade que não existe");assert.deepEqual(all.filter(u=>!own.includes(u)),[],"unidade sem conjunto");
 for(const u of all)assert(own.filter(x=>x===u).length<=3,"conjuntos demais em "+u);}
/* o que não dá para mostrar em imagem: o cartão traz a palavra em português no lugar do desenho */
const ALL_TEXT=[59,60,61,62,102,120,121,123,127,131,135,138,139],WORDS_ONLY=Object.entries({46:"again almost because already until although instead usually perhaps happen become seem worth probably sometimes",
  53:"quiz underline correct exam grammar noun paragraph teach",
  58:"able safe clear ashamed pleasant awful lovely calm wise",
  63:"hello hi please sorry and or but not very too so me you he she we they it sir okay",
  65:"tuesday wednesday thursday friday saturday january february march april may june july august september october november december weekday noon eve semester",
  98:"slim moody absent-minded easygoing outspoken humble arrogant open-minded",
  99:"installment merchant dealer buyer pension",
  100:"inn getaway overseas",
  101:"the at to from with for of by about this that these those there my your his her our their some any",
  103:"before after away toward far among much many little a-lot all such yourself myself",
  104:"be have do will would might must should mean regard act wish serve treat prove check enter relate pick stick beat bore",
  105:"thing way time place life part problem person end name case word room air side system subject voice color base",
  106:"great bad good different own nice quick dead dear terrible perfect normal extra fair brief main true real simple typical",
  107:"manager employee employer somebody anyone someone anybody himself herself itself pupil professor researcher historian poet lover peer",
  108:"repeat frighten investigate examine broadcast communicate accompany glance gaze sigh snap bless praise fade tap hint amaze recall",
  109:"past present further ahead till prior hall pub chapter era everyday steady mature",
  110:"ill illness drug consult nerve panic stroke anxious tension care concern diagnosis nutrition swelling cramp numb contagious",
  111:"go-out go-back come-over take-out put-down look-around stay-up sleep-in check-out pass-by move-in move-out sign-up stop-by get-back",
  112:"pay-back hold-on show-off turn-around mix-up wear-out use-up hurry-up settle-down split-up call-back set-off take-over take-after fall-behind back-up let-down come-true go-on",
  113:"total sum mass quantity meter mile gram gallon entire enormous slight considerable distant visible flexible solid frequent smart",
  114:"appoint recruit submit qualify assign dismiss consultant analyst specialist trainee internship agenda venture enterprise supervisor advertise supply overtime freelancer day-off payroll",
  115:"carbon emission endangered extinct habitat ecosystem pesticide reusable sustainable renewable tide harmful conserve erosion biodiversity humidity",
  116:"afraid keen mad horrible fortunate satisfaction delight embarrass fascinate disappoint hopeful thrilled frustrated amazed relieved gloomy sorrow curiosity pity astonished confusion",
  117:"invent distribute compose illustrate publish restore preserve transform extract import export convert alter assemble craft edit engrave refine patent prototype",
  118:"legal strict suspend clause amendment sue lawsuit bail verdict testimony vandalism smuggle curfew custody offense inquiry confess allege govern enforce violate testify prohibit entitle",
  119:"essay poem literary narrative phrase dialog remark verse biography autobiography fable myth protagonist rhyme metaphor outline summarize excerpt proverb slang vocabulary pronunciation accent",
  122:"council minister reform conservative liberal opposition presidential politics senate treaty ally advocate sanction intervention referendum civilian dictator monarchy citizenship propaganda spokesperson diplomat coup",
  124:"biological experimental mechanism variable variation compound algebra friction particle observation theoretical physics biology geology",
  125:"database server online module browser username encryption firewall spam hardware keyword prompt",
  126:"deal-with do-without fall-for get-over get-through give-in go-through leave-out live-up-to look-out pass-out pass-away rule-out stand-for step-in talk-into tell-apart think-over turn-into wipe-out catch-up cope-with bring-about",
  128:"attribute consist constitute comprise consume correspond detect devote educate entertain evolve incorporate integrate isolate moderate motivate neglect regulate reserve stimulate strengthen substitute supplement trigger",
  129:"absence accommodation adjustment arrangement attraction capability circumstance complexity constraint cooperation determination dimension efficiency error evaluation excess framework implementation interaction involvement limitation measurement phenomenon preparation",
  130:"privilege prospect proportion qualification rank recommendation registration representation representative restriction review series significance stability strain tendency transportation trace cluster charm release notion",
  132:"press publication newsletter documentary spoiler columnist editorial censorship slogan viewer caption tabloid commentator correspondent brochure misinformation viral satire animation sequel",
  133:"masterpiece folklore ritual antique replica",
  134:"truce ambush hostage siege casualty warfare battlefield revenge rebel invade conquer occupy retreat patrol ceasefire",
  136:"tutor tuition thesis syllabus enroll attendance faculty dropout literacy bilingual freshman memorize revise beginner recite",
  137:"acquaintance companion soulmate flirt breakup engagement upbringing adolescence adulthood guardian adoption heir inheritance hospitality reunion trustworthy loyalty betrayal jealousy gratitude compassion empathy forgiveness",
  141:"can could just then look even still company point interest course report every set important state area large service believe least age sort anything",
  142:"force bit everything per political moment cover position war account major certain land charge kill pretty science"}).flatMap(([n,l])=>l.split(" ").map(x=>`m${n}:${x}`)),only=w=>WORDS_ONLY.includes(w.id)||ALL_TEXT.includes(+w.unit.slice(1));
/* cada outra palavra dos temas tem o seu desenho, sem a própria palavra escrita nele; nos conjuntos 1 a 40, os que dá para mostrar */
{const Art=require("../app/raw/english-art.js"),arts=fs.readdirSync(raw).filter(f=>/^english-more-art-\d+\.js$/.test(f));
 for(const f of arts){const n=+f.match(/\d+/)[0],was=new Set(Art.ids);require(path.join(raw,f));for(const id of Art.ids)if(!was.has(id)){assert(id.startsWith(`m${n}:`),f+": desenho de outro conjunto, "+id);assert(words.some(w=>w.id===id),"desenho sem palavra: "+id);}
  assert.equal(M.art("m"+n),f,"o app não abre "+f);}
 SETS.forEach((_,i)=>{const f=M.art("m"+(i+1));assert(!f||arts.includes(f),"o app pede um desenho que não existe: "+f);});
 const own=words.filter(w=>+w.unit.slice(1)>40&&!only(w));assert.equal(own.length,1535);assert(WORDS_ONLY.every(id=>words.some(w=>w.id===id)));
 for(const w of own)assert(Art.has(w.id),"sem desenho: "+w.id);
 for(const w of words)if(Art.has(w.id)){assert(!only(w),"tem desenho e está na lista sem imagem: "+w.id);const svg=Art.svg(w.id,"");assert(!/undefined|NaN/.test(svg),w.id);
  assert(!(svg.match(/<text[^>]*>[^<]*/g)||[]).some(t=>new RegExp(w.re.source,"i").test(t.replace(/<text[^>]*>/,""))),"o desenho entrega a palavra: "+w.id);}
 assert.equal(Art.ids.filter(id=>/^m\d+:/.test(id)).length,+(process.env.LANCE_ARTS||1652));}
// O autoteste do aparelho usa a frase original, inclusive a maiúscula no início.
const click=words.find(w=>w.id==="m4:click");
assert.match(click.s.model,/^Click\b/);
assert.match(click.s.model,click.re);
assert.doesNotMatch("Press the green button.",click.re);
assert.doesNotMatch("Clickbait",click.re);
const bad=[];
for(const w of words){
  assert.match(w.s.model,w.re,w.id);
  const all=T.expand(w.s.en);
  for(const p of all)if(!w.re.test(bare(p)))bad.push(`${w.id}: a palavra não está em "${p}"`);
  if(!w.s.model.match(new RegExp(w.re.source,"i")))bad.push(`${w.id}: sem lacuna`);
  for(const p of all){const o=T.odd(p);if(o)bad.push(`${w.id}: combinação que não existe, "${o}" em "${p}"`);}
  if(/[—]/.test([w.pt,w.care,w.s.pt,w.s.nota].join("")))bad.push(`${w.id}: travessão`);
}
/* quatro opções de sentido: sobram pelo menos três do mesmo conjunto que não querem dizer o mesmo */
const sense=w=>[w.pt,...w.alt].join(",").toLowerCase().replace(/\([^)]*\)/g,"").split(/[,;]/).map(x=>x.trim());
for(const w of words)assert(words.filter(x=>x!==w&&x.unit===w.unit&&!sense(x).some(t=>sense(w).includes(t))).length>=3,w.id);
const lesson=f=>require(path.join(raw,f)),units=fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f));
const short=s=>s.replace(/\b(do|does|did|is|are|was|were|has|have|should|would) not\b/gi,"$1n't").replace(/\b(?:cannot|can not)\b/g,"can't").replace(/\bI am\b(?! *[.?!])/g,"I'm").replace(/\b(he|she|it|that|there) is\b(?! *[.?!])/gi,"$1's").replace(/\b(I|he|she|we|they|you) will\b(?! *[.?!])/g,"$1'll");
let n=0;
function pass(name){
  T.setup([...B.words,...words],[...B.units.flatMap(B.sentences),...B.R,...S],Gloss);
  for(const s of S)for(const p of T.expand(s.en))for(const v of new Set([p,short(p),bare(p).replace(/[.,?!]/g,"")])){
    n++;const r=T.analyze(v,s);
    if(r.state!=="certa")bad.push(`${name}: ${s.w[0]}: "${v}" saiu ${r.state} ${r.causes?.map(c=>c.p+" "+c.msg).join("; ")||""}`);
    else if(!M.words().find(w=>w.id===s.w[0]).re.test(bare(r.right)))bad.push(`${name}: ${s.w[0]}: a resposta mostrada não tem a palavra: ${r.right}`);
  }
}
lesson("english-lesson-1.js");pass("unidade 1");
for(const f of units)lesson(f);
const course=new Set(B.words.map(w=>w.en));for(const w of words)if(course.has(w.en))bad.push(`${w.id}: já é palavra do curso`);
pass("curso inteiro");
if(bad.length){console.error(bad.slice(0,+process.env.LANCE_MAX||40).join("\n"));console.error(bad.length,"problemas");process.exit(1);}
/* e o que está errado continua errado: sem a palavra, com ela no lugar de outra, ou com o verbo quebrado */
let seen=0;for(const s of S){const w=words.find(x=>x.id===s.w[0]),wrong=s.model.replace(new RegExp(w.re.source,"i"),"banana");if(T.analyze(wrong,s).state!=="certa")seen++;}
assert.equal(seen,S.length,"palavra trocada por banana passou");
/* a busca: o índice tem as 5.000 e está em dia com as unidades e os conjuntos */
{const F=require("../app/core/english-find.js"),text=fs.readFileSync(path.join(raw,"english-find-index.js"),"utf8"),list=F.read(new Function(text+";return EnglishFindIndex;")());
const sets=Object.fromEntries(files.map(f=>[f,fs.readFileSync(path.join(raw,f),"utf8")]).sort((a,b)=>parseInt(a[0].slice(13))-parseInt(b[0].slice(13))));
assert.equal(text,require("../tools/english-more.cjs").index(sets),"índice da busca fora de dia: rode tools/english-more.cjs");
assert.equal(list.length,B.words.length+words.length);assert.equal(new Set(list.map(x=>x.id)).size,list.length);
const first=q=>F.search(list,q)[0]?.en;
for(const x of list){assert(F.search(list,x.en).some(y=>y.en===x.en),x.id+" não se acha pelo inglês");}
assert.deepEqual([first("incluir"),first("INCLUDE"),first("orçamento"),first("orcamento"),first("to run"),first("segunda-feira"),first("casa")],["include","include","budget","budget","run","monday","home"]);
assert.deepEqual(F.search(list,"a"),[]);assert.deepEqual(F.search(list,"xyzw"),[]);assert(F.search(list,"co").length===8);}
console.log(`Palavras mais usadas: ${words.length} palavras em ${SETS.length} conjuntos, ${n} respostas do gabarito aceitas.`);
