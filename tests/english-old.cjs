// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Frases que saíram do curso na 1.2.4. As respostas escritas às cegas para elas continuam provando o corretor: "c1.A9v" é a frase antiga de c1.A9.
const fs=require("node:fs"),path=require("node:path"),T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js");
module.exports=fs.readFileSync(path.join(__dirname,"english-old.txt"),"utf8").trim().split("\n").map(l=>{
  const [id,...rest]=l.split("|"),unit=id.split(".")[0],serie=id.split(".")[1][0],p=serie==="R"?rest.shift():undefined,[pt,nota,...en]=rest,u=B.units.find(u=>u.id===unit),s={id,unit,serie,n:+id.match(/\d+(?=v)/),pt,nota,en:en.join("|"),w:[]};
  s.model=T.expand(s.en)[0];if(p){s.p=p;s.lv="c";}
  s.w=u.W.filter(w=>w.re.test(s.model)).map(w=>w.id);return s;});
