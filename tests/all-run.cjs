// SPDX-License-Identifier: AGPL-3.0-only
/* A test that nobody runs protects nothing: every file of tests/ is run by GitHub, by the list of screens, or used by another test. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8"),files=fs.readdirSync(__dirname).filter(name=>name.endsWith(".cjs"));
// By hand, with the reason.
const HAND={"desktop-course.cjs":"needs the program for computers open","desktop-links.cjs":"needs the program for computers open","desktop-local.cjs":"needs the program for computers open"};
const runs=read(".github/workflows/ci.yml"),listed=[...runs.matchAll(/for suite in ([a-z0-9 -]+); do node "tests\/([a-z]+-)\$suite/g)].flatMap(m=>m[1].split(" ").map(name=>m[2]+name+".cjs"));
const screens=read("tools/test-browser.sh"),others=files.map(name=>[name,read("tests/"+name)]),tools=fs.readdirSync(path.join(root,"tools")).filter(name=>/\.(cjs|sh)$/.test(name)&&name!=="test-browser.sh").map(name=>read("tools/"+name)).join("\n");
const used=name=>{const id=name.slice(0,-4);
  return runs.includes("tests/"+name)||listed.includes(name)||new RegExp("[ (]"+id+"[ )]").test(screens)||tools.includes(name)||others.some(([other,text])=>other!==name&&(text.includes("./"+id)||text.includes(name)||/^english-errors/.test(id)&&text.includes("english-errors")));};
assert.deepEqual(files.filter(name=>!used(name)&&!HAND[name]),[],"tests that nobody runs");
assert.deepEqual(Object.keys(HAND).filter(name=>!files.includes(name)),[],"the list by hand names a test that is gone");
console.log("Testes: "+files.length+" arquivos, todos rodados por alguém; "+Object.keys(HAND).length+" só à mão.");
