/* SPDX-License-Identifier: AGPL-3.0-only */
/* The vault: a big progress lives in the account as files that never change, and the database only says which ones count.
 *   base   everything, in one file
 *   delta  only what changed since the revision before
 * To write: a ticket for each file, the file itself, and then the commit, which only happens if nobody wrote in between. Whatever falls in the
 * middle leaves nothing half done: a file without a commit counts for nobody, and the server throws it away later.
 * When there are too many deltas, the next writing brings two files of the same revision: its delta, for the devices that are up to date, and a new
 * base, for everyone else. After a file is damaged only a base goes: each device joins it with what it has, and what was lost comes back. The base before it and its deltas stay in reserve: together with the deltas of now they make everything again.
 *
 *   road     how to reach the server: rpc(name,data), upload(path,bytes), download(path)
 *   content  what is kept (vault-format.js): encode, decode, changes(before,now), apply(before,delta), alike(a,b)
 * It knows nothing of the course, of the screen or of the account: account-sync.js decides when, and joins what comes with what is here. */
(function(root){
"use strict";
const PILE=20,SHARE=.25;      // so many deltas, or so much of the size of the base, ask for a new base
const error=(code,message)=>Object.assign(new Error(message),{vault:code});
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const digest=async bytes=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
const whole=Number.isSafeInteger;

function createVault({area,road,content}){
  const damaged=file=>error("damaged",`Arquivo do progresso estragado: ${file.kind}.`);
  async function fetchFile(file){
    if(file.format>content.FORMAT)throw content.newer();
    // A file that is not there is as good as damaged: the reserve makes it again.
    const bytes=await road.download(file.path).catch(e=>{throw e.gone||e.status===404?damaged(file):e;});
    if(!(bytes instanceof Uint8Array)||bytes.length!==file.bytes||await digest(bytes)!==file.sha256)throw damaged(file);
    return content.decode(bytes);
  }
  async function ask(known,reserve=false){
    const answer=await road.rpc("lance_vault_read",{area,known,reserve});
    if(!whole(answer?.revision)||answer.revision<0||!Array.isArray(answer.files))throw error("answer","O serviço retornou uma cópia inválida.");
    return {revision:answer.revision,pile:answer.pile??null,files:answer.files.toSorted((a,b)=>a.revision-b.revision||(a.kind==="base"?-1:1))};
  }
  /* Puts the changes in place, in order. A delta that cannot be read is left out and counted: the device that made it still has what it says. */
  async function build(start,from,files,upTo){
    let progress=start,at=from,lost=0;
    for(const file of files){
      if(file.kind!=="delta"||file.revision<=from)continue;
      if(file.revision!==at+1)lost++;
      at=file.revision;
      try{progress=content.apply(progress,await fetchFile(file));}catch(e){if(e.vault!=="damaged")throw e;lost++;}
    }
    return {progress,lost:lost+(at===upTo?0:1)};
  }
  /* What the account has. mine: the last thing this device knew of it, {revision, copy}, so that only what is missing comes. */
  async function read(mine=null){
    const known=mine?.copy&&whole(mine.revision)?mine.revision:0, {revision,files,pile}=await ask(known), done=(progress,heal=false)=>({revision,progress,pile:pile&&{...pile,heal}});
    if(known&&revision===known)return done(mine.copy);
    const base=files.findLast(file=>file.kind==="base");
    // The delta of the same revision as the base says all that is new in it: whoever had the revision before does not need the base.
    // Looked at before anything is brought: with one missing, the base has it all and the others would come in vain.
    const next=files.filter(file=>file.kind==="delta");
    if(known&&next.length===revision-known&&next.every((file,i)=>file.revision===known+1+i)){
      const near=await build(mine.copy,known,next,revision);
      if(!near.lost)return done(near.progress);
    }
    if(!base){
      if(!known)return files.length?Promise.reject(damaged({kind:"base"})):done(null);
      return read();       // what is missing here is older than what was asked: once more, from the beginning
    }
    try{const all=await build(await fetchFile(base),base.revision,files,revision);return done(all.progress,all.lost>0);}
    catch(e){if(e.vault!=="damaged")throw e;}
    // The base is damaged: the one before, its deltas and the deltas of now make everything again, and a good base goes in its place.
    const kept=(await ask(0,true)).files, old=kept.find(file=>file.kind==="base"&&file.revision<base.revision);
    if(!old)throw damaged(base);
    const all=await build(await fetchFile(old),old.revision,kept,revision);
    return done(all.progress,true);
  }
  const full=pile=>!pile?.base||pile.heal||pile.deltas>=PILE||pile.bytes>pile.base*SHARE;
  /* now: everything the account must have. mine: what it has, as read() said, {revision, copy, pile}. Answers the same three, as they became. */
  async function write(now,mine){
    // To mend, only the base goes. With a delta beside it, whoever is up to date would take the delta alone, and never see that something was lost.
    const heal=mine?.pile?.heal, before=mine?.copy??null, delta=before&&!heal?content.changes(before,now):null, files=[];
    const enough=delta&&content.alike(content.apply(before,delta),now);     // proved each time: if the delta does not make it all, the base goes
    if(enough)files.push(["delta",delta]);
    if(!enough||full(mine.pile))files.push(["base",now]);
    const paths=[];
    for(const [kind,part] of files){
      const bytes=await content.encode(part);
      if(!content.alike(await content.decode(bytes),part))throw error("format","O progresso não coube no formato.");  // read again before anything old leaves
      const path=await road.rpc("lance_vault_ticket",{area,kind,format:content.FORMAT,bytes:bytes.length,sha256:await digest(bytes)});
      await road.upload(path,bytes);paths.push(path);
    }
    let answer;
    try{answer=await road.rpc("lance_vault_commit",{area,expected:mine?.revision??0,paths});}
    catch(e){
      // The account has no base any more (its deletion stopped in the middle, for one): this device has it all, and sends it all.
      if(e.code==="P0410"&&!files.some(([kind])=>kind==="base"))return write(now,{...mine,pile:null});
      throw e;
    }
    if(!whole(answer?.revision))throw error("answer","O serviço retornou uma cópia inválida.");
    return {revision:answer.revision,copy:now,pile:answer.pile??null};
  }
  return Object.freeze({read,write});
}
root.createVault=createVault;
if(typeof module!=="undefined")module.exports={createVault,digest,PILE};
})(typeof window!=="undefined"?window:globalThis);
