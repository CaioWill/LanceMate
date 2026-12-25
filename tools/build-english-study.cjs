// SPDX-License-Identifier: AGPL-3.0-only
/* Confere e monta o estudo com séries e músicas: node tools/build-english-study.cjs [--conferir]
   Escreve-se em tools/english-study/ID.js, um arquivo por obra. Daqui saem app/raw/english-study-index.js e um arquivo por obra, sem as fontes.
   Cada linha separa os campos com |. A resposta certa vem primeiro; a tela muda a ordem.
   palavras: "inglês|português|nossa frase|tradução|cuidado". Se a palavra muda dentro da frase, a forma vai depois de =: "be ready=ready". */
"use strict";
const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),from=path.join(__dirname,"english-study"),to=path.join(root,"app/raw");
const T=require(path.join(root,"app/core/english-tutor.js")),A=require(path.join(root,"app/raw/english-art.js"));
const LEVELS=[1,2,3],AGES=[0,10,12,14,16,18];
/* em que arquivo do curso mora cada desenho */
function drawings(){
  const at=Object.fromEntries(A.ids.map(id=>[id,""]));
  for(const file of fs.readdirSync(to).filter(f=>/^english-art-.+\.js$/.test(f))){globalThis.EnglishArt=A;require(path.join(to,file));for(const id of A.ids)at[id]??=file;}
  return at;
}
const rows=(text,n,where)=>String(text??"").trim().split("\n").filter(Boolean).map(line=>{const f=line.split("|").map(x=>x.trim());if(f.length!==n)throw Error(`${where}: esperava ${n} campos e vieram ${f.length}: ${line}`);return f;});
const bare=s=>s.toLowerCase().replace(/[^a-z' ]+/g," ").replace(/\s+/g," ").trim();
const regular=b=>{const e=b.replace(/e$/,""),y=b.replace(/([^aeiou])y$/,"$1i"),d=/^[^aeiou]*[aeiou][bdgklmnprt]$/.test(b)?b+b.at(-1):b;return [b+"s",y+"es",b.replace(/fe?$/,"ves"),e+"ed",y+"ed",d+"ed",e+"ing",b+"ing",d+"ing"];};
/* o pedaço da frase em que a palavra aparece: igual, ou só com a forma do verbo e o plural */
function shown(en,sentence){
  const want=bare(en).split(" "),words=sentence.match(/[A-Za-z']+/g)||[],same=(a,b)=>{const l=a.toLowerCase();return l===b||T.form(l)?.b===b||regular(b).includes(l);};
  for(let i=0;i+want.length<=words.length;i++)if(want.every((w,k)=>same(words[i+k],w))){const hit=new RegExp(words.slice(i,i+want.length).join("[^A-Za-z']+")).exec(sentence)?.[0];if(hit&&!/[^\w' -]/.test(hit))return hit;}
  return "";
}
function words(text,where,min=8,max=15){
  const list=rows(text,5,where).map(([head,pt,ex,expt,care])=>{
    const [en,given]=head.split("=").map(x=>x.trim()),form=given||shown(en,ex);
    if(!en||!pt||!ex||!expt)throw Error(where+": campo vazio em "+head);
    if(!form||!ex.includes(form))throw Error(`${where}: "${en}" não aparece em "${ex}". Escreva a forma depois de =`);
    if(!/[.?!]$/.test(ex)||!/[.?!]$/.test(expt))throw Error(where+": frase sem ponto final: "+ex);
    return [en,pt,ex,expt,care,...(form===en?[]:[form])];
  });
  if(list.length<min||list.length>max)throw Error(`${where}: de ${min} a ${max} palavras, tem ${list.length}`);
  if(new Set(list.map(w=>w[0].toLowerCase())).size!==list.length)throw Error(where+": palavra repetida");
  return list;
}
function asks(text,where){
  const list=rows(text,5,where).map(([q,a,b,c,why])=>{if(!q.endsWith("?")||!a||!b||!c||!why||new Set([a,b,c]).size<3)throw Error(where+": pergunta incompleta: "+q);return [q,[a,b,c],why];});
  if(list.length<4||list.length>6)throw Error(`${where}: de 4 a 6 perguntas, tem ${list.length}`);return list;
}
const tasks=(list,where)=>{if(!Array.isArray(list)||list.length<1||list.length>2||list.some(t=>!t))throw Error(where+": uma ou duas tarefas");return list;};
function build(o,art){
  const at=o.id;if(!/^[a-z0-9-]{2,40}$/.test(at||""))throw Error("id ruim: "+at);
  if(o.tipo==="metodo"){const steps=rows(o.passos,3,at);if(steps.length<4||steps.length>8)throw Error(at+": de 4 a 8 passos");return {id:at,tipo:o.tipo,titulo:o.titulo,passos:steps};}
  if(!["serie","musica"].includes(o.tipo))throw Error(at+": tipo ruim");
  for(const k of ["titulo","quem","ano","busca"])if(typeof o[k]!=="string"||!o[k])throw Error(`${at}: falta ${k}`);
  for(const k of ["sotaque","ritmo","porque"])if(!o.sobre?.[k])throw Error(`${at}: falta sobre.${k}`);
  if(!LEVELS.includes(o.nivel)||!AGES.includes(o.idade))throw Error(at+": nível ou idade ruim");
  if(o.busca.length>80||/[\u0000-\u001f]/.test(o.busca))throw Error(at+": busca comprida demais");
  if(!(o.desenho in art))throw Error(`${at}: não existe o desenho "${o.desenho}" no curso`);
  if(!Array.isArray(o.fontes)||!o.fontes.length||o.fontes.some(f=>!/^https:\/\//.test(f)))throw Error(at+": falta a fonte");
  const p=o.ponto;if(!p?.titulo||!p.texto)throw Error(at+": falta o ponto");
  const out={id:at,tipo:o.tipo,titulo:o.titulo,quem:o.quem,ano:o.ano,nivel:o.nivel,idade:o.idade,sobre:[o.sobre.sotaque,o.sobre.ritmo,o.sobre.porque],busca:o.busca,
    partes:[{palavras:words(o.palavras,at),durante:tasks(o.durante,at),perguntas:asks(o.perguntas,at),ponto:[p.titulo,p.texto,rows(p.exemplos,2,at)]}]};
  if(o.tipo==="musica"&&o.episodios)throw Error(at+": música não tem episódio");
  if(o.tipo==="serie"){
    if(o.episodios?.length!==3)throw Error(at+": são 3 episódios");
    for(const e of o.episodios){const where=`${at} ${e.t}x${e.e}`;if(!(e.t>0&&e.e>0&&e.titulo&&e.sobre))throw Error(where+": episódio incompleto");
      out.partes.push({t:e.t,e:e.e,titulo:e.titulo,sobre:e.sobre,palavras:words(e.palavras,where),durante:tasks(e.durante,where),perguntas:asks(e.perguntas,where)});}
  }
  return out;
}
function all(){
  const list=[],bad=[],art=drawings();globalThis.EnglishStudy={add:o=>list.push(o)};
  for(const file of fs.readdirSync(from).filter(f=>f.endsWith(".js")).sort()){const n=list.length;require(path.join(from,file));if(list.length!==n+1||list.at(-1).id+".js"!==file)bad.push(file+": o id precisa ser o nome do arquivo");}
  const made=[];for(const o of list)try{made.push([o,build(o,art)]);}catch(e){bad.push(e.message);}
  const files={},head="/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Montado por tools/build-english-study.cjs. Não escreva aqui. */\n";
  for(const [,x] of made)files[`english-study-${x.id}.js`]=head+`(window.EnglishStudyData??={})[${JSON.stringify(x.id)}]=${JSON.stringify(x)};\n`;
  const rowsOf=t=>made.filter(([o])=>o.tipo===t).sort(([a],[b])=>a.nivel-b.nivel||a.titulo.localeCompare(b.titulo,"en")).map(([o,x])=>({id:o.id,tipo:o.tipo,titulo:o.titulo,quem:o.quem,nivel:o.nivel,idade:o.idade,arte:[o.desenho,art[o.desenho]],n:x.partes.length}));
  files["english-study-index.js"]=head+`window.EnglishStudyIndex=${JSON.stringify([...rowsOf("serie"),...rowsOf("musica")]).replace(/\},\{/g,"},\n{")};\n`;
  return {files,bad,made};
}
/* As duas listas de arquivos do app recebem os nomes entre as marcas. */
const LISTS=[["app/sw.js",names=>"  "+names.map(f=>`"./raw/${f}",`).join("")+"\n"],["online/lan-assets.mjs",names=>names.map(f=>`  "/raw/${f}",\n`).join("")]];
const listed=(text,write,names)=>text.replace(/(\/\* estudo \*\/\n)[\s\S]*?(  \/\* fim do estudo \*\/)/,(_,a,b)=>a+write(names)+b);
module.exports={all,shown,LISTS,listed};
if(require.main===module){
  const {files,bad,made}=all();for(const b of bad)console.log("ERRO "+b);if(bad.length){process.exitCode=1;}
  else if(!process.argv.includes("--conferir")){for(const f of fs.readdirSync(to).filter(f=>/^english-study-/.test(f)&&!files[f]))fs.unlinkSync(path.join(to,f));for(const [f,t] of Object.entries(files))fs.writeFileSync(path.join(to,f),t);
    for(const [f,write] of LISTS){const at=path.join(root,f);fs.writeFileSync(at,listed(fs.readFileSync(at,"utf8"),write,Object.keys(files).sort()));}
    console.log(made.length+" arquivos do estudo montados");}
}
