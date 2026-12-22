/* SPDX-License-Identifier: AGPL-3.0-only */
// Asks GitHub which release is the latest, only when the player asks for it. Nothing is downloaded or
// run: the app compares numbers and offers the releases page, whose address is fixed here.
const RELEASES="https://github.com/CaioWill/LanceMate/releases/latest";
const LATEST="https://api.github.com/repos/CaioWill/LanceMate/releases/latest";
const LIMIT=256*1024;

const parts=text=>/^v?(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.exec(text)?.slice(1).map(Number)??null;

function newerRelease(release,current) {
  if (release?.draft!==false||release?.prerelease!==false||!/^v/.test(release.tag_name)) return null;
  const next=parts(release.tag_name), now=parts(current);
  if (!next||!now) return null;
  const difference=next.map((value,index)=>value-now[index]).find(Boolean)??0;
  return difference>0?release.tag_name.slice(1):null;
}

async function checkRelease(current,request=fetch) {
  const response=await request(LATEST,{
    headers:{Accept:"application/vnd.github+json","User-Agent":"LanceMate"},
    redirect:"error",cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(12000)
  });
  if (response.status!==200) throw new Error("Consulta indisponível.");
  const text=await response.text();
  if (text.length>LIMIT) throw new Error("Resposta grande demais.");
  const release=JSON.parse(text);
  if (release?.draft!==false||release?.prerelease!==false||!parts(release.tag_name)||!/^v/.test(release.tag_name))
    throw new Error("Versão desconhecida.");
  return newerRelease(release,current);
}

module.exports={RELEASES,checkRelease,newerRelease};
