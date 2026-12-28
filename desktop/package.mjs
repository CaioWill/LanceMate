/* SPDX-License-Identifier: AGPL-3.0-only */
import {cp, mkdtemp, readFile, rm} from "node:fs/promises";
import {registerHooks} from "node:module";
import {tmpdir} from "node:os";
import path from "node:path";

// @electron/packager 20 imports the default export of plist 3, which has a known recursion flaw
// (GHSA-rwwr-mcmf-whxp). package.json pins a fixed release, which only has named exports, so the
// import goes through an adapter. Remove both when the packager depends on plist 5 or newer.
const adapter=new URL("plist-default.mjs",import.meta.url).href;
registerHooks({resolve:(name,context,next)=>
  name==="plist"&&context.parentURL!==adapter?{url:adapter,format:"module",shortCircuit:true}:next(name,context)});
const {packager}=await import("@electron/packager");

const platform=process.argv[2]??process.platform;
if (!["linux","win32"].includes(platform)) throw new Error("Escolha linux ou win32.");
const root=path.resolve(import.meta.dirname,"..");
const metadata=JSON.parse(await readFile(path.join(import.meta.dirname,"package.json"),"utf8"));
const stage=await mkdtemp(path.join(tmpdir(),"lance-desktop-"));
try {
  for (const name of ["main.cjs","preload.cjs","stockfish-package.cjs","stockfish-native.cjs","update-check.cjs","packs.cjs","outside-search.cjs","lan-host.cjs","package.json"]) {
    await cp(path.join(import.meta.dirname,name),path.join(stage,name));
  }
  for (const [name,from=name] of [["app"],["legal"],["LICENSE"],["THIRD_PARTY_NOTICES.md","docs/creditos.md"],["CONTENT_SOURCES.md","docs/fontes.md"]]) {
    await cp(path.join(root,from),path.join(stage,name),{recursive:true});
  }
  // The server of a game in the house, with the rules it needs. chess.js stays beside it, where the packager does not prune.
  for (const name of ["lan.mjs","lan-assets.mjs","package.json","supabase/functions/rooms/game.mjs","node_modules/chess.js"]) {
    await cp(path.join(root,"online",name),path.join(stage,"online",name),{recursive:true,dereference:true});
  }
  const out=path.join(root,"release","desktop");
  await rm(path.join(out,"Lance Certo-"+platform+"-x64"),{recursive:true,force:true});
  const outputs=await packager({
    dir:stage,out,name:"Lance Certo",executableName:"lance-certo",
    platform,arch:"x64",electronVersion:metadata.devDependencies.electron,asar:true,overwrite:false
  });
  for (const output of outputs) console.log(output);
} finally {
  await rm(stage,{recursive:true,force:true});
}
