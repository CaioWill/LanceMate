/* SPDX-License-Identifier: AGPL-3.0-only */
/* Grava app/raw/english-senses-more.js: a tradução das palavras que são cartão (a unidade delas pode não estar aberta) e, para cada sentido,
   até duas frases do próprio curso em que ele aparece. Rodar depois de mudar as frases ou o raw/english-senses.js:
   node tools/english-senses.cjs          node tools/english-senses.cjs --confere (só compara, sem gravar) */
"use strict";
const fs=require("fs"),path=require("path"),raw=path.join(__dirname,"../app/raw"),core=path.join(__dirname,"../app/core"),out=path.join(raw,"english-senses-more.js");
require(path.join(raw,"english-skills.js"));
const T=require(path.join(core,"english-tutor.js")),B=require(path.join(raw,"english-points.js")),IDX=require(path.join(raw,"english-index.js")),G=require(path.join(raw,"english-gloss.js"));
const units=fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)).map(f=>require(path.join(raw,f)));
const all=[...units.flatMap(B.sentences),...B.R];T.setup(B.words,all);
const order=new Map((Array.isArray(IDX)?IDX:globalThis.EnglishIndex).map((u,i)=>[String(u.id),i]));
/* a mesma palavra em duas unidades: os dois sentidos valem */
const cards={};for(const u of order.keys())for(const w of B.words.filter(w=>String(w.unit)===u)){const pt=w.pt;cards[w.en]=!cards[w.en]||cards[w.en]===pt?pt:cards[w.en]+"; "+pt;}
for(const w in cards)if(cards[w]===G[w])delete cards[w];
const senses=require(path.join(raw,"english-senses.js")),M=require(path.join(core,"english-words.js")).make({senses,words:w=>cards[w]||G[w]||""});
/* frase boa de exemplo: curta e das primeiras unidades */
const cost=s=>Math.abs(M.tokens(s.model).length-6)*4+(order.get(s.id.split(".")[0])??order.size);
const by={};for(const s of [...all].sort((a,b)=>cost(a)-cost(b)))M.tokens(s.model).forEach((t,i)=>{const r=M.at(s,i);if(!r?.sure||r.name)return;const l=by[r.key]=by[r.key]||[];if(l.length<2&&!l.some(x=>x.id===s.id||x.model===s.model))l.push(s);});
const text=`/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Gerado por tools/english-senses.cjs. CARDS: a tradução das palavras que são cartão. EX: palavra|sentido=frases do curso em que ele aparece. */\n(function(root){\n"use strict";\nconst list=t=>Object.fromEntries(t.split("\\n").map(l=>{const i=l.lastIndexOf("=");return [l.slice(0,i),l.slice(i+1)];}));\nroot.EnglishSensesMore={CARDS:list(\`${Object.entries(cards).sort().map(([w,p])=>w+"="+p).join("\n")}\`),EX:list(\`${Object.entries(by).sort(([a],[b])=>a<b?-1:1).map(([k,l])=>k+"="+l.map(s=>s.id).join(" ")).join("\n")}\`)};\nif(typeof module!=="undefined")module.exports=root.EnglishSensesMore;\n})(typeof window!=="undefined"?window:globalThis);\n`;
if(process.argv.includes("--confere")){if(fs.readFileSync(out,"utf8")!==text){console.error("english-senses-more.js está velho: rode node tools/english-senses.cjs");process.exit(1);}console.log("english-senses-more.js está em dia");}
else{fs.writeFileSync(out,text);console.log(`${Object.keys(cards).length} traduções de cartão, ${Object.keys(by).length} sentidos com frase, ${Math.round(text.length/1024)} KB`);}
