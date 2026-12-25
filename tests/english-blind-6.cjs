// SPDX-License-Identifier: AGPL-3.0-only
// Provas às cegas da fase 6 (até a unidade 34) e da 7 (35 a 58, cinco amostras): respostas escritas por quem só viu o português e a nota.
// "+" = certa, "-" = errada. Nenhuma errada passa; "pode estar certa" e recusas injustas não podem voltar a crescer.
"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert"),raw=path.join(__dirname,"../app/raw");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
const all=[...B.units.flatMap(B.sentences),...B.R,...require("./english-old.cjs")],by=new Map(all.map(s=>[s.id,s]));T.setup(B.words,all,require(path.join(raw,"english-gloss.js")));
const MAX={a:.10,b:.055,c:.10,"7-a":.14,"7-b":.10,"7-c":.12,"7-d":.11,"7-e":.13};let slow=0;
for(const f of fs.readdirSync(__dirname).filter(f=>/^english-blind-[67]-\w\.txt$/.test(f)).sort()){
  const n=f.match(/-(\d-\w)\.txt/)[1].replace("6-",""),F={"+":{},"-":{}},ruim=[];
  for(const l of fs.readFileSync(path.join(__dirname,f),"utf8").trim().split("\n")){
    const [k,id,x]=l.split("|"),s=by.get(id);assert(s,"frase sumiu: "+id);
    const r=T.analyze(x,s).state;F[k][r]=(F[k][r]||0)+1;if(k==="-"&&r==="certa"||k==="+"&&/errada|nao/.test(r))ruim.push(`${k} ${id} ${r}: ${x}`);
  }
  const c=Object.values(F["+"]).reduce((a,b)=>a+b,0);console.log(`prova ${n}: certas ${JSON.stringify(F["+"])} erradas ${JSON.stringify(F["-"])}`);
  assert(!F["-"].certa,"resposta errada aceita\n"+ruim.join("\n"));assert(((F["+"].errada||0)+(F["+"]["nao-reconhecida"]||0))<c*.02,"certas demais recusadas\n"+ruim.join("\n"));assert((F["+"].talvez||0)<=c*MAX[n],"“pode estar certa” demais na prova "+n);
}
