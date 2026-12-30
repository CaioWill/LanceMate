// SPDX-License-Identifier: AGPL-3.0-only
// node tools/caneta/pack.cjs grape-3.0.bin pasta-de-pacotes
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const model=fs.readFileSync(process.argv[2]);
if(model.length!==5689784||sha(model)!=="43db407cee241db9ec009a0469e370c5cc68f37568352d6739f46ccf02701692")throw Error("Grape 3.0 incorreto");
const pack=Buffer.concat([model,...["NOTICE","LICENSE"].flatMap(file=>[
 Buffer.from("\n\n--- Grape 3.0 · "+file+" ---\n"),fs.readFileSync(path.join(__dirname,"grape",file))
])]);
const id="escrita-en-1",dir=path.join(process.argv[3],id);
const item={site:"escrita/en-1",files:[["caneta.bin",pack.length,sha(pack)]]};
require("../../app/core/packs-list.js");
if(JSON.stringify(globalThis.LancePackList[id])!==JSON.stringify(item))throw Error(JSON.stringify(item));
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,"caneta.bin"),pack);
