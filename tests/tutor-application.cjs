// SPDX-License-Identifier: AGPL-3.0-only
// Only the interrupted local practice and its eligibility for a first application.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const records=new Map(),opened=[];
const context=vm.createContext({
  uiLanguage:"pt-BR",UI_MESSAGES:{},playerStudy:{curriculum:id=>records.get(id)||{}},
  contextualDirectActivity:go=>go(),openLearn:()=>{}
});
for(const f of ["raw/curriculum.js","raw/lessons.js","core/lessons.js","core/tutor.js","core/curriculum.js"]){
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../app",f),"utf8"),context,{filename:f});
}
const now=2000,opposition="king-pawn-opposition",lucena="lucena-bridge";
context.openCurriculumStage=(id,stage)=>opened.push([id,stage]);
const next=(map=new Map(),linked=null)=>context.pendingCurriculumApplication(map,linked,now);
for(const p of [{},{practiceAt:-1},{practiceAt:0},{practiceAt:100.5},{practiceAt:"100"},{practiceAt:now+1},
  ...[{transfer:false},{transfer:true},{transfer:null},{recalledAt:1400},{due:2500},{due:1500}].map(s=>({practiceAt:900,...s}))]){
  records.set(opposition,p);assert.equal(next(),null);
}
records.set(opposition,{practiceAt:900});
records.set(lucena,{practiceAt:1300});
const current=next();
assert.equal(current.id,lucena);
assert.equal(next(new Map([[lucena,{stage:"transfer"}]])).id,opposition);
assert.equal(next(new Map(),{lesson:lucena}).id,opposition);
assert.equal(next(new Map([[lucena,{stage:"transfer"}]]),{lesson:opposition}),null);
context.openCurriculumApplication(current);
assert.deepEqual(opened,[[lucena,"transfer"]]);
records.set(lucena,{practiceAt:1300,transfer:false,due:2100});
context.openCurriculumApplication(current);
records.set(lucena,{practiceAt:1500});
context.openCurriculumApplication(current);
assert.equal(opened.length,1);
console.log("PASS interrupted practice, exclusions, competing suggestions, stale actions");
