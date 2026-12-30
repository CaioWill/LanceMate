#!/usr/bin/env node
/* SPDX-License-Identifier: AGPL-3.0-only */
/* Palavras mais usadas do inglês: lê os conjuntos em texto (01.txt, 02.txt…) e escreve app/raw/english-more-N.js, o índice deles e o da busca.
   Uma linha por palavra: id | português | pedaço | formas | nota | outros sentidos ; | frase em português | dica | respostas aceitas
   Um conjunto por tema começa com a linha “# título: Comida”; “# unidade: c2” diz em que unidade o tutor o oferece. O app só abre desenhos do conjunto que tem english-more-art-N.js: depois de criar um, rode este gerador. Para refazer os textos a partir do app: node tools/english-more.cjs --textos PASTA
   Linha opcional # cena: [texto,pergunta,resposta,distrator,explicação,título opcional] em JSON. As duas opções são palavras do conjunto.
   Uso: node tools/english-more.cjs PASTA [SAIDA] */
"use strict";
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
/* formas regulares; a irregular vem escrita no texto, com espaço no meio */
function forms(id){
  const [w,...rest]=id.replace(/-/g," ").split(" "),end=rest.length?" "+rest.join(" "):"",y=/[^aeiou]y$/.test(w),e=/e$/.test(w),out=[w,y?w.slice(0,-1)+"ies":/(s|x|z|ch|sh|[^aeiou]o)$/.test(w)?w+"es":w+"s",y?w.slice(0,-1)+"ied":e?w+"d":w+"ed",/ie$/.test(w)?w.slice(0,-2)+"ying":e&&!/ee$/.test(w)?w.slice(0,-1)+"ing":w+"ing"];
  if(/^[^aeiou]*[aeiou][bdgklmnprt]$/.test(w))out.push(w+w.at(-1)+"ed",w+w.at(-1)+"ing");
  if(end)return out.map(x=>x+end);
  return /[^aeiou]o$/.test(w)?[...out,w+"s"]:out;
}
function read(text,file){
  const bad=[],lines=[],words=[];
  text.split("\n").map(x=>x.trim()).filter(x=>x&&x[0]!=="#").forEach((line,i)=>{
    const [id,pt,col,own,care,alt,say,hint,...en]=line.split("|").map(x=>x.trim()),at=`${file}, linha ${i+1} (${id})`;
    /* as respostas também usam |, dentro de { } */
    const answers=line.split("|").slice(8).join("|").trim();
    if(!en.length||!answers)return bad.push(`${at}: faltam partes`);
    if(!/^[a-z][a-z'-]*$/.test(id))bad.push(`${at}: nome da palavra`);
    for(const [n,x] of Object.entries({"português":pt,"pedaço":col,"frase":say}))if(!x)bad.push(`${at}: falta ${n}`);
    const re=own?own.split(own.includes("/")?"/":/\s+/):forms(id),all=[...new Set(own&&!re.includes(id.replace(/-/g," "))?[id.replace(/-/g," "),...re]:re)];
    if(all.some(x=>!/^[a-z' -]+$/i.test(x)))bad.push(`${at}: formas`);
    words.push(id);lines.push([id,pt,col,all.sort((a,b)=>b.length-a.length).join("/"),care,alt,say,hint,answers].join("|"));
  });
  return {bad,lines,words};
}
/* o índice da busca: as palavras das unidades e as mais usadas, com todos os sentidos */
function index(sets){
  const raw=path.join(root,"app/raw"),B=require(path.join(raw,"english-points.js"));
  for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
  const lines=B.words.map(w=>`${w.id}=${w.pt}`);
  for(const [name,text] of Object.entries(sets)){const n=/^english-more-(\d+)\.js$/.exec(name)?.[1];if(n)for(const l of text.split("`")[1].trim().split("\n")){const [id,pt,,,,alt]=l.split("|");lines.push(`m${n}:${id}=${pt}${alt?"#"+alt:""}`);}}
  return `/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Todas as palavras dos cartões, para procurar. Gerado por tools/english-more.cjs. */\nvar EnglishFindIndex=${"`"}\n${lines.join("\n")}\n${"`"};\n`;
}
function build(from,to=path.join(root,"app/raw")){
  const files=fs.readdirSync(from).filter(x=>/^\d+\.txt$/.test(x)).sort((a,b)=>parseInt(a)-parseInt(b)),bad=[],sets=[],out={};
  files.forEach((file,i)=>{
    if(parseInt(file)!==i+1)bad.push(`${file}: os conjuntos vão de 1 em diante, sem pular`);
    const one=read(fs.readFileSync(path.join(from,file),"utf8"),file);bad.push(...one.bad);
    if(/[`\\]|\$\{/.test(one.lines.join("")))bad.push(`${file}: sinal que não cabe no arquivo`);
    const title=/^# título: (.+)$/m.exec(fs.readFileSync(path.join(from,file),"utf8"))?.[1];
    const unit=/^# unidade: (c?\d+)$/m.exec(fs.readFileSync(path.join(from,file),"utf8"))?.[1];
    const story=/^# cena: (.+)$/m.exec(fs.readFileSync(path.join(from,file),"utf8"))?.[1];
    const scene=story?JSON.parse(story):null;
    if(story&&(!Array.isArray(scene)||![5,6].includes(scene.length)||scene.some(s=>typeof s!=="string"||!s.trim()||s.includes("`"))||
        scene[2]===scene[3]||scene.slice(2,4).some(w=>!one.words.includes(w.replace(/ /g,"-"))||!new RegExp("\\b"+w+"\\b","i").test(scene[0]))))
      bad.push(`${file}: confira a leitura e as duas palavras`);
    const art=fs.existsSync(path.join(to,`english-more-art-${i+1}.js`));
    sets.push([one.lines.length,one.words.slice(0,title?3:2).map(x=>x.replace(/-/g," ")).join(", "),...(title||unit||art?[title||""]:[]),...(unit||art?[unit||""]:[]),...(art||scene?[art?1:0]:[]),...(scene?[scene[5]||1]:[])]);
    out[`english-more-${i+1}.js`]=`/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Palavras mais usadas, conjunto ${i+1}. Gerado por tools/english-more.cjs. */\nEnglishMore.add("m${i+1}",\`\n${one.lines.join("\n")}\n\`${scene?","+JSON.stringify(scene):""});\n`;
  });
  if(bad.length)throw new Error(bad.join("\n"));
  out["english-more-index.js"]=`/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Palavras mais usadas: quantas há em cada conjunto, as primeiras, o tema, a unidade e as indicações de desenho e leitura (título ou 1). Gerado por tools/english-more.cjs. */\nvar EnglishMoreSets=${JSON.stringify(sets)};\n`;
  out["english-find-index.js"]=index(out);
  for(const old of fs.readdirSync(to))if(/^english-more-\d+\.js$/.test(old)&&!out[old])fs.unlinkSync(path.join(to,old));
  for(const [name,text] of Object.entries(out))fs.writeFileSync(path.join(to,name),text);
  return sets;
}
/* o caminho de volta: os conjuntos do app viram textos, para acrescentar outros sem perder nenhum */
function texts(to,raw=path.join(root,"app/raw")){
  fs.mkdirSync(to,{recursive:true});const sets=new Function(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8")+";return EnglishMoreSets;")();
  sets.forEach(([,,title,unit],i)=>{
    const [,lines,tail]=fs.readFileSync(path.join(raw,`english-more-${i+1}.js`),"utf8").split("`");
    const scene=/^,(\[.*\])\);/.exec(tail)?.[1];
    fs.writeFileSync(path.join(to,`${i+1}.txt`),(title?`# título: ${title}\n`:"")+(unit?`# unidade: ${unit}\n`:"")+
      (scene?`# cena: ${scene}\n`:"")+lines.trim()+"\n");
  });
  return sets.length;
}
module.exports={forms,read,build,index,texts};
if(require.main===module){
  if(process.argv[2]==="--textos"){console.log(texts(path.resolve(process.argv[3]))+" conjuntos em texto.");process.exit();}
  try{const sets=build(path.resolve(process.argv[2]||"."),process.argv[3]);console.log(`${sets.length} conjuntos, ${sets.reduce((n,[x])=>n+x,0)} palavras.`);}
  catch(error){console.error(error.message);process.exitCode=1;}
}
