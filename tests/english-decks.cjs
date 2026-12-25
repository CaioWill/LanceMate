// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Baralhos por assunto: só palavras do curso, com desenho, sem repetir dentro do baralho, e a sessão na ordem certa.
const assert=require("node:assert/strict"),{app}=require("./english-taught.cjs");
app("raw/english-subjects.js");const art=app("raw/english-art.js"),A=global.EnglishArt||art,M=app("core/english-decks.js");
const all=EnglishIndex.flatMap(u=>u.words),course=new Set(all),L=EnglishSubjects;
for(const u of EnglishIndex)app("raw/english-art-"+u.id+".js");
assert.equal(new Set(L.map(s=>s.id)).size,L.length);assert.equal(new Set(L.map(s=>s.t)).size,L.length);
for(const s of L){
  assert.match(s.id,/^[a-z]+$/);assert(s.t.length<=30,s.t);assert(s.w.length>=25&&s.w.length<=70,s.id+": "+s.w.length);
  assert.deepEqual(s.w.filter(w=>!course.has(w)),[],s.id+": não é do curso");assert.deepEqual(s.w.filter((w,i)=>s.w.indexOf(w)!==i),[],s.id+": repetida");
  assert.deepEqual(s.w.filter(w=>!(global.EnglishArt||A).has(w)),[],s.id+": sem desenho");
}
/* a sessão: cinco novas, no máximo três que venceram, sem repetir, e nunca vazia enquanto houver o que fazer */
const w=[..."abcdefghij"],lv=l=>id=>l[id]||0,due=l=>x=>x.filter(id=>l.includes(id));
assert.deepEqual(M.pick(w,lv({}),due([])),[..."abcde"]);
assert.deepEqual(M.pick(w,lv({a:1,b:2,c:1,d:4}),due([..."abcd"])),[..."efghi","a","b","c"]);
assert.deepEqual(M.pick(w,lv(Object.fromEntries(w.map(x=>[x,2]))),due(["j"])),["j"]);
assert.deepEqual(M.pick(w,lv(Object.fromEntries(w.map(x=>[x,2]))),due([])),[]);
console.log(`ok ${L.length} baralhos por assunto, ${new Set(L.flatMap(s=>s.w)).size} palavras do curso, todas com desenho`);
