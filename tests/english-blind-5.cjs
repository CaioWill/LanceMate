// SPDX-License-Identifier: AGPL-3.0-only
// Prova às cegas das unidades 13 em diante: as respostas foram escritas por quem só viu o português e a nota.
// english-blind-5-N.txt: "+" = certa, "-" = errada. Nenhuma errada pode passar, e menos de 2% das certas podem ser chamadas de erro.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
for(const f of fs.readdirSync(__dirname).filter(f=>/^english-blind-5-\d+\.txt$/.test(f)).sort()){
  const n=f.match(/-(\d+)\.txt/)[1],F={"+":{},"-":{}},ruim=[];
  for(const l of fs.readFileSync(path.join(__dirname,f),"utf8").trim().split("\n")){
    const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);
    const r=T.analyze(x,s).state;F[k][r]=(F[k][r]||0)+1;if(k==="-"&&r==="certa"||k==="+"&&/errada|nao/.test(r))ruim.push(`${k} ${id} ${r}: ${x}`);
  }
  console.log(`unidade ${n}, às cegas: certas ${JSON.stringify(F["+"])} erradas ${JSON.stringify(F["-"])}`);if(process.argv[2])console.log(ruim.join("\n"));
  const c=Object.values(F["+"]).reduce((a,b)=>a+b,0);
  assert(!F["-"].certa,"resposta errada aceita na unidade "+n+"\n"+ruim.join("\n"));assert((F["+"].errada||0)<c*.02,"certas demais chamadas de erro na unidade "+n+"\n"+ruim.join("\n"));
}
