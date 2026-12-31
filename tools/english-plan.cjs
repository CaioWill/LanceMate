// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const fs=require("node:fs"),path=require("node:path"),raw=path.resolve(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js"),idx=require("../app/raw/english-index.js");
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const sets=global.EnglishMoreSets=JSON.parse(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8").split("var EnglishMoreSets=")[1].trim().slice(0,-1));
const MW=require("../app/core/english-more.js");
for(const u of idx)require(path.join(raw,"english-lesson-"+u.id+".js"));
sets.forEach((s,i)=>require(path.join(raw,"english-more-"+(i+1)+".js")));
require("../app/raw/english-practice.js");
const words=[...B.words,...MW.words()],sentences=[...B.units.flatMap(B.sentences),...B.R,...MW.sentences(),...EnglishPractice];
const more=sets.map((s,i)=>({id:"m"+(i+1),theme:s[2],u:s[3]}));
const taken=new Set(),groups=[];
function add(id,u){
 const ids=words.filter(w=>w.unit===id).map(w=>w.id);
 if(!ids.length||taken.has(id))throw new Error(id);
 groups.push([id,u,ids]);taken.add(id);
}
for(const u of idx){add(u.id,u.id);for(const m of more)if(m.u===u.id)add(m.id,u.id);}
for(const m of more.filter(m=>!m.u).sort((a,b)=>!!b.theme-!!a.theme))add(m.id,idx.at(-1).id);
const order=groups.flatMap(g=>g[2]),rank=new Map(order.map((id,i)=>[id,i]));
if(rank.size!==5000)throw new Error("Fila "+rank.size);
T.setup(words,sentences);
const audio=B.units.flatMap(u=>u.H.map(s=>({...s,model:s.say||s.o[s.a],en:s.say||s.o[s.a]})));
const all=[...sentences,...audio];
const tokens=s=>T.tokens(s.model).map(x=>x.replace(/'s$/,""));
const vocab=[...new Set([...all.flatMap(tokens),...words.map(w=>w.en)])].join("\n");
// Apoio apresentado pela teoria. A palavra continua contando quando for o alvo do próprio cartão.
const support={
 subjects:"i you he she it we they me him her us them my your his its our their mine yours hers ours theirs",
 determiners:"a an the this that these those some any",
 links:"and or but if as than for to of in on at with from by about into out up down off through over under",
 auxiliaries:"be am is are was were been being do does did have has had can could will would should shall may might must not",
 questions:"who whom whose where when what which why how there",
 // Pessoas, lugares e línguas identificados pelo nome, anos e abreviações de tratamento.
 names:"theo nina brazil ana rosa japan canada paris london lima chile alba italy rita lisbon mrs mr marta kevin leo pedro salvador manaus lia walter scotland owen carl duarte recife peru france fuji quebec caribbean switzerland mexico paulo laura costa portugal africa china lucia holland york eiffel santos dublin germany saci europe minas boston rex clara australia alaska tom prado reis bruno bia santa egypt english portuguese spanish french brazilian italian japanese mexican german cuban latin egyptians romans roman",
 years:"2020 1990 2015 2010 2019 1940 2018 1950 1935 1890 1889 1945 1998 1987",
 // Flexões e variantes com cartão de origem declarado abaixo não são palavras de apoio.
};
const simple=new Set(Object.values(support).join(" ").split(" "));
const bridge=Object.fromEntries(fs.readFileSync(path.join(__dirname,"english-plan-glossary.txt"),"utf8").trim().split("\n").filter(x=>!x.startsWith("#")).map(x=>x.split("|")));
// Flexões revistas nas frases originais. Expressões flexionadas mantêm o cartão inteiro.
const verbPhrases={"grew up":"grow-up","grows up":"grow-up","growing up":"grow-up","grown up":"grow-up","turned off":"turn-off","turning off":"turn-off","turns off":"turn-off","left out":"m126:leave-out","looks for":"look-for","looked for":"look-for","looking for":"look-for","seat belts":"seat-belt","wakes up":"wake-up","woke up":"wake-up","waking up":"wake-up","backed out":"back-out","backing out":"back-out","backed up":"m112:back-up","dressed up":"m111:dress-up","calmed down":"calm-down","flip flops":"m88:flip-flop"};
const alt={cleaner:"clean",delayed:"delay",dried:"dry",dries:"dry",tested:"test",demanded:"demand",bigger:"big",biggest:"big",better:"good",best:"good",worse:"bad",worst:"bad",longer:"long",longest:"long",earlier:"early",easier:"easy",easiest:"easy",taller:"tall",tallest:"tall",smaller:"small",smallest:"small",shorter:"short",shortest:"short",younger:"young",older:"old",oldest:"old",faster:"fast",fastest:"fast",stronger:"strong",weaker:"weak",happier:"happy",fatter:"fat",poorest:"poor",sooner:"soon"};
// Uma expressão só vale inteira. Não associar "a" a "a lot" nem "board" a "boarding pass".
const singles=new Map(),chunks=new Map(),known=new Set(vocab.split("\n")),singleRules=[];
for(const w of [...words].sort((a,b)=>rank.get(a.id)-rank.get(b.id))){
 if(w.en.includes(" ")){
  const key=w.en.split(" ")[0];if(!chunks.has(key))chunks.set(key,[]);
  chunks.get(key).push(w);
  // Considere somente plurais declarados na própria ficha. Não divida
  // "hot dogs" em um adjetivo novo e um animal já conhecido.
  const forms=new RegExp("^(?:"+w.re.source+")$","i");
  const variants=[w.en+"s",w.en+"es"];
  if(w.en.endsWith("y"))variants.push(w.en.slice(0,-1)+"ies");
  for(const en of variants)if(forms.test(en))chunks.get(key).push({id:w.id,en});
  continue;
 }
 singleRules.push([w.id,new RegExp("^(?:"+w.re.source+")$")]);
 for(const [v] of vocab.matchAll(new RegExp("^(?:"+w.re.source+")$","gm")))if(!singles.has(v))singles.set(v,w.id);
}
// Distingue o verbo com complemento de lugar/tempo da expressão do cartão.
// “Sleep in” sozinho é dormir até tarde, mas “sleep in the afternoon” é dormir à tarde.
function literal(t,i,w){
 const next=t[i+2];
 if(w.id==="m111:sleep-in")return ["the","my","a","an","this","that","your","our","their","his","her","it"].includes(next);
 return w.id==="m111:come-in"&&next==="the"&&t[i+3]==="mail";
}
// Algumas formas também são palavras distintas (saw = serrote ou vi).
// O cartão do conjunto ou o sentido marcado pelo autor vale só onde o
// modelo contém exatamente o termo. Nunca se dá crédito só pela marca.
const byId=new Map(words.map(w=>[w.id,w]));
function sense(s,t){
 const explicit=s.focus?.startsWith("@"),id=explicit?s.focus.slice(1):s.serie==="M"?s.w[0]:null;
 if(!id)return;
 const w=byId.get(id);
 if(!w)throw new Error("Cartão inexistente em "+s.id+": "+id);
 if(!explicit&&w.en.includes(" "))return;
 const form=T.tokens(w.en),hits=[];
 for(let i=0;i<t.length;i++)if(form.every((v,k)=>t[i+k]===v))hits.push(i);
 if(hits.length===1){
  const at=hits[0];
  // Conserve a expressão já ensinada em bloco, por exemplo log in e palm tree.
  if(!explicit&&form.length===1&&chunks.get(t[at])?.some(x=>t.slice(at,at+x.en.split(" ").length).join(" ")===x.en))return;
  return {id,at,length:form.length};
 }
 if(explicit)throw new Error("Sentido sem ocorrência única em "+s.id+": "+id);
}
function analyze(s){
 const t=tokens(s),needed=new Set(),missing=new Set(),mark=sense(s,t);
 for(let i=0;i<t.length;i++){
  if(i===mark?.at){needed.add(rank.get(mark.id));i+=mark.length-1;continue;}
  const pair=verbPhrases[t[i]+" "+t[i+1]];
  if(pair&&rank.has(pair)){needed.add(rank.get(pair));i++;continue;}
  const v=t[i],piece=chunks.get(v)?.find(w=>t.slice(i,i+w.en.split(" ").length).join(" ")===w.en);
  if(piece&&!literal(t,i,piece)){needed.add(rank.get(piece.id));i+=piece.en.split(" ").length-1;continue;}
  // O cartão de direção não serve para o passado de leave. Expressões
  // inteiras como left-handed e left out já foram resolvidas acima.
  if(v==="left"&&!["the","my","your","our","his","her","its","their","turn","turning","turned","go","look","looked","on","to"].includes(t[i-1])&&!["hand","eye","arm","foot","leg","side","knee","ear"].includes(t[i+1])){
   needed.add(rank.get("leave"));continue;
  }
  if(simple.has(v)){
   if(s.focus===v&&singles.has(v))needed.add(rank.get(singles.get(v)));
   continue;
  }
  if(!singles.has(v)&&!known.has(v)){
   known.add(v);
   const match=singleRules.find(([,re])=>re.test(v));
   if(match)singles.set(v,match[0]);
  }
  const id=singles.get(v)||singles.get(alt[v]||T.baseOf(v));
  if(id)needed.add(rank.get(id));else missing.add(v);
 }
 if(s.focus?.startsWith("@")&&!needed.has(rank.get(mark.id)))throw new Error("Sentido encoberto em "+s.id);
 if(s.serie==="M")needed.add(rank.get(s.w[0]));
 const tests=T.tests({...s,en:s.model});
 const rule=Math.max(1,...Object.keys(tests).map(k=>T.rank(EnglishSkills.K[k].u)),s.unit&&!MW.has(s.unit)?T.rank(s.unit):1);
 return {row:[rule,...needed],missing:[...missing]};
}
function build(){
 const data={},before={},blocked={},seen=new Set();
 for(const s of all){
  if(seen.has(s.id))throw new Error("ID repetido "+s.id);
  seen.add(s.id);
  const {row,missing}=analyze(s);
  const unresolved=missing.filter(w=>!Object.hasOwn(bridge,w)||!bridge[w]?.trim());
  if(unresolved.length){blocked[s.id]=unresolved;continue;}
  if(missing.length)before[s.id]=missing;
  data[s.id]=row;
 }
 // O mesmo texto em duas unidades conta como uma frase só no plano do dia.
 const texts=new Map(),same={};
 for(const s of all){
  if(!data[s.id])continue;
  const k=T.tokens(s.model).join(" ");
  if(texts.has(k))same[s.id]=texts.get(k);else texts.set(k,s.id);
 }
 const js="// SPDX-License-Identifier: CC-BY-SA-4.0\n// Gerado por tools/english-plan.cjs\nglobalThis.EnglishPlanIndex="+JSON.stringify({groups,data,bridge,before,same})+";\n";
 const file=path.join(raw,"english-plan-index.js"),report=path.resolve(__dirname,"../tests/english-plan-pending.json");
 if(process.argv.includes("--write")){
  fs.writeFileSync(file,js);fs.writeFileSync(report,JSON.stringify(blocked,null,1)+"\n");
 }else if(fs.readFileSync(file,"utf8")!==js||JSON.stringify(require(report))!==JSON.stringify(blocked))throw new Error("Revise o vocabulário e gere o índice novamente");

 const principal=[...B.units.flatMap(u=>u.S),...MW.sentences(),...EnglishPractice];
 const unlock=groups.flatMap(([g,u,l])=>l.map(()=>T.rank(u)));
 const counts=order.map(()=>new Set()),first=order.map(()=>new Set());
 for(const s of principal){
  const row=data[s.id];if(!row)continue;
  for(const n of row.slice(1)){counts[n].add(s.model);if(row[0]<=unlock[n]&&Math.max(...row.slice(1))<=n)first[n].add(s.model);}
 }
 console.log({words:order.length,total:all.length,previews:Object.keys(before).length,indexed:Object.keys(data).length,pending:Object.keys(blocked).length,three:counts.filter(v=>v.size>=3).length,immediate:first.filter(v=>v.size>=3).length});
 for(const n of [10,20,30,40,100,500,1000,2500,5000])console.log(n,principal.filter(s=>data[s.id]&&data[s.id][0]<=unlock[n-1]&&data[s.id].slice(1).every(i=>i<n)).length);
 const short=first.filter(v=>v.size<3).length;
 if(process.argv.includes("--gaps")){
  // Índice da fila, cartão, unidade e total disponível, para planejar o próximo lote.
  for(const [i,id] of order.entries())if(first[i].size<3)
   console.log([i+1,id,unlock[i],first[i].size,counts[i].size].join("\t"));
 }
 if(process.argv.includes("--release")&&(short||Object.keys(blocked).length))throw new Error("Publicação suspensa. Frases sem mapeamento: "+Object.keys(blocked).length+". Palavras sem três modelos imediatos: "+short);
 return {data,blocked};
}
module.exports={build,analyze,order,all};
if(require.main===module)build();
