/* SPDX-License-Identifier: AGPL-3.0-only */
import {execFileSync} from "node:child_process";
import {constants} from "node:fs";
import {copyFile,mkdtemp,readFile,readdir,rm,stat,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";

const directory=import.meta.dirname;
const release=path.resolve(directory,"../release/desktop");
const payload=path.join(release,"Lance Certo-win32-x64");
const {version}=JSON.parse(await readFile(path.join(directory,"package.json"),"utf8"));
const releaseName=version.replace(/\.0-beta\.(\d+)$/,"-beta$1");
const output=path.join(release,"Lance_Certo_Desktop_"+releaseName+"_Windows_x64_Setup.exe");
for (const file of ["lance-certo.exe","resources/app.asar","LICENSES.chromium.html"]) {
  if (!(await stat(path.join(payload,file))).isFile()) throw new Error("Arquivo esperado no pacote: "+file);
}
const temp=await mkdtemp(path.join(tmpdir(),"lance-windows-"));
try {
  const removals=[];
  const directories=[];
  for (const entry of await readdir(payload,{recursive:true,withFileTypes:true})) {
    const name=path.relative(payload,path.join(entry.parentPath,entry.name));
    const parts=name.split(path.sep);
    if (!parts.every(part=>/^[a-zA-Z0-9_. -]+$/.test(part)&&part!=="."&&part!=="..")||
        (!entry.isDirectory()&&!entry.isFile())) throw new Error("Entrada incompatível no pacote: "+name);
    const target='"$INSTDIR\\'+parts.join("\\")+'"';
    if (entry.isDirectory()) directories.push(target);
    else removals.push("Delete "+target);
  }
  // Only remove files shipped by this installer. Leave other files and app data in place.
  const removeFile=path.join(temp,"remove.nsh");
  await writeFile(removeFile,[...removals.sort(),"IfErrors remove_failed",...directories.sort().reverse().map(name=>"RMDir "+name),""].join("\n"));
  const compiled=path.join(temp,path.basename(output));
  execFileSync(process.env.LANCE_MAKENSIS||"makensis",[
    "-V3","-DOUTPUT="+compiled,"-DPAYLOAD="+payload,"-DVERSION="+version,"-DREMOVE_FILES="+removeFile,
    path.join(directory,"windows.nsi")
  ],{stdio:"inherit"});
  await copyFile(compiled,output,constants.COPYFILE_EXCL);
  console.log(output);
} finally {
  await rm(temp,{recursive:true,force:true});
}
