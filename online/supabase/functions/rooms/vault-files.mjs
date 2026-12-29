/* SPDX-License-Identifier: AGPL-3.0-only */
/* Files of the vault (053) that no longer count leave the Storage by its own service: by SQL they would stay there, lost and taking space.
 * First the list, then the files, and only then their lines: whatever falls in the middle is in the list again the next time. */
const BATCH=200, TURNS=10;

/* actor: everything of one account, which is leaving. Without it: what is due, of everybody. Answers how many went, or null without the vault. */
export async function emptyFiles(admin,actor=null) {
  let gone=0;
  for (let turn=0;turn<TURNS;turn++) {
    const {data:paths,error}=await admin.rpc("lance_vault_sweep",{actor,most:BATCH});
    if (error?.code==="PGRST202"||error?.code==="42883") return null;       // this server does not have the vault
    if (error||!Array.isArray(paths)) throw new Error("vault list");
    if (!paths.length) return gone;
    const files=await admin.storage.from("progresso").remove(paths);
    if (files.error) throw new Error("vault files");
    const lines=await admin.rpc("lance_vault_swept",{paths});
    if (lines.error) throw new Error("vault lines");
    gone+=paths.length;
  }
  return gone;
}

/* The call of every hour, from the database itself (ops/schedule-vault.sql). Only it knows the key. */
export async function handleSweep(admin,key) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(key??"")) return {status:403,data:{error:"Sem permissão."}};
  const {data,error}=await admin.rpc("lance_vault_sweep_ok",{key});
  if (error||data!==true) return {status:403,data:{error:"Sem permissão."}};
  try {return {status:200,data:{gone:await emptyFiles(admin)}};}
  catch {return {status:503,data:{error:"Limpeza indisponível."}};}
}
