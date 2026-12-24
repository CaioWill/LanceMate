// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The names of the moves, read from saved numbers: a missed chance is neither a lost game nor a small slip.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const html=fs.readFileSync(path.join(__dirname,"../app/index.html"),"utf8");
const start=html.indexOf("const CL="),end=html.indexOf("\n",html.indexOf("const moveClass=")),context=vm.createContext({});
assert.ok(start>0&&end>start);vm.runInContext(html.slice(start,end).replace(/^const /gm,"var "),context);
const name=row=>row.cls===null?null:context.CL[context.moveClass({provisional:false,theme:"position",...row})][1];
assert.deepEqual(Array.from(context.CL,item=>item[1]),["Brilhante","Melhor lance","Bom","Teoria","Imprecisão","Erro","Capivarada","Oportunidade perdida"]);
// Saved rows from before this name existed: same fields, new name only where it fits.
assert.equal(name({cls:6,before:461,after:67,theme:"material"}),"Oportunidade perdida");
assert.equal(name({cls:5,before:9980,after:794,theme:"missed"}),"Oportunidade perdida");
assert.equal(name({cls:6,before:300,after:-50}),"Oportunidade perdida");
assert.equal(name({cls:6,before:299,after:0}),"Capivarada");
assert.equal(name({cls:6,before:500,after:-51}),"Capivarada");
assert.equal(name({cls:6,before:500,after:-9990,theme:"mate"}),"Capivarada");
assert.equal(name({cls:4,before:900,after:600}),"Imprecisão");
for(let cls=0;cls<5;cls++)assert.equal(context.moveClass({cls,before:900,after:900,theme:"position"}),cls);
console.log("Classificação dos lances: nomes salvos preservados e oportunidade perdida só com ganho claro que não virou derrota.");
