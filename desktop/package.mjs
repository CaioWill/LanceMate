/* SPDX-License-Identifier: AGPL-3.0-only */
import {packager} from "@electron/packager";
import {cp, mkdtemp, readFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";

const platform=process.argv[2]??process.platform;
if (!["linux","win32"].includes(platform)) throw new Error("Escolha linux ou win32.");
const root=path.resolve(import.meta.dirname,"..");
const metadata=JSON.parse(await readFile(path.join(import.meta.dirname,"package.json"),"utf8"));
const stage=await mkdtemp(path.join(tmpdir(),"lance-desktop-"));
try {
  for (const name of ["main.cjs","preload.cjs","stockfish-package.cjs","stockfish-native.cjs","package.json"]) {
    await cp(path.join(import.meta.dirname,name),path.join(stage,name));
  }
  for (const name of ["app","legal","LICENSE","THIRD_PARTY_NOTICES.md","CONTENT_SOURCES.md"]) {
    await cp(path.join(root,name),path.join(stage,name),{recursive:true});
  }
  const outputs=await packager({
    dir:stage,out:path.join(root,"release","desktop"),name:"Lance Certo",executableName:"lance-certo",
    platform,arch:"x64",electronVersion:metadata.devDependencies.electron,asar:true,overwrite:false
  });
  for (const output of outputs) console.log(output);
} finally {
  await rm(stage,{recursive:true,force:true});
}
